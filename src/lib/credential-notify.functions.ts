import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

const schema = z.object({
  providerId: z.string().uuid(),
  event: z.enum(["upload_received", "documents_submitted", "document_viewed", "approved", "rejected"]),
  detail: z.string().max(400).optional(),
  reason: z.string().max(500).optional(),
  missingItems: z.array(z.string().max(120)).max(20).optional(),
});

const STATUS_LABEL: Record<string, string> = {
  pending: "Under review",
  submitted: "Under review",
  active: "Verified",
  verified: "Verified",
  rejected: "Action required",
};

/**
 * Emails the provider whenever their credential file moves: a document lands,
 * the file is submitted, an admin opens a document, or a decision is made.
 * Callers must either be the provider themselves (uploads/submissions) or a
 * platform admin (views/decisions).
 */
export const notifyCredentialEvent = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => schema.parse(d))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { sendServerEmail } = await import("@/lib/email/enqueue.server");

    const { data: prov } = await supabaseAdmin
      .from("providers")
      .select("id, user_id, full_name, email, verification_status")
      .eq("id", data.providerId)
      .maybeSingle();
    if (!prov?.email) return { ok: false, reason: "provider_email_missing" };

    const isOwner = prov.user_id === context.userId;
    let isAdmin = false;
    if (!isOwner) {
      const { data: role } = await context.supabase
        .from("user_roles").select("role")
        .eq("user_id", context.userId).eq("role", "platform_admin").maybeSingle();
      isAdmin = !!role;
    }
    const adminOnly = data.event === "document_viewed" || data.event === "approved" || data.event === "rejected";
    if (adminOnly ? !isAdmin : !(isOwner || isAdmin)) throw new Error("Forbidden");

    const status = (prov.verification_status ?? "pending").toLowerCase();
    const res = await sendServerEmail({
      templateName: "credential-status",
      recipientEmail: prov.email,
      recipientUserId: prov.user_id ?? null,
      category: data.event === "approved" || data.event === "rejected" ? "account_security" : "clinical_updates",
      idempotencyKey: `credential-${data.event}-${prov.id}-${Date.now()}`,
      templateData: {
        providerName: prov.full_name ?? "Provider",
        event: data.event,
        statusLabel: STATUS_LABEL[status] ?? "Under review",
        detail: data.detail ?? null,
        reason: data.reason ?? null,
        occurredAt: new Date().toLocaleString("en-GB", { timeZone: "Africa/Lagos" }),
        missingItems: data.missingItems ?? [],
      },
    });

    return res;
  });