import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

const schema = z.object({
  providerId: z.string().uuid(),
  decision: z.enum(["approved", "rejected"]),
  reason: z.string().max(500).optional(),
});

/**
 * Admin-only. Sends a branded provider approval / rejection email via the
 * project's Lovable Emails queue. Also writes an audit row so admins can
 * see the notification lifecycle.
 */
export const sendProviderApprovalEmail = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => schema.parse(d))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: adminRow } = await context.supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", context.userId)
      .eq("role", "platform_admin")
      .maybeSingle();
    if (!adminRow) throw new Error("Forbidden");

    const { data: prov } = await supabaseAdmin
      .from("providers")
      .select("id, full_name, email, verification_status, paystack_subaccount_code")
      .eq("id", data.providerId)
      .maybeSingle();
    if (!prov?.email) throw new Error("Provider email missing");

    // Branded, queued delivery on notify.dcoramed.com. The previous hand-rolled
    // payload used a sender address the provider rejects, so every approval and
    // rejection notice dead-lettered.
    const { sendServerEmail } = await import("@/lib/email/enqueue.server");
    const result = await sendServerEmail({
      templateName: "provider-decision",
      recipientEmail: prov.email,
      category: "account_security",
      idempotencyKey: `provider-${data.decision}-${prov.id}`,
      templateData: {
        providerName: prov.full_name ?? "Provider",
        decision: data.decision,
        reason: data.reason ?? "",
        portalUrl: "https://dcoramed.com/dashboard",
      },
    });

    await supabaseAdmin.from("notification_log").insert({
      recipient_user_id: null,
      channel: "email",
      provider: "lovable_emails",
      template: `provider_${data.decision}`,
      recipient: prov.email,
      status: result.ok ? "queued" : "failed",
      error: result.ok ? null : result.reason ?? null,
    });

    if (!result.ok) throw new Error("We couldn't queue the decision email. Please retry.");
    return { ok: true };
  });