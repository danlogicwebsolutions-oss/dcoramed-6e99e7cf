import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

const schema = z.object({
  providerId: z.string().uuid(),
  event: z.enum([
    "upload_received",
    "documents_submitted",
    "document_viewed",
    "approved",
    "rejected",
    "availability_required",
    "account_active",
    "deactivated",
  ]),
  detail: z.string().max(400).optional(),
  reason: z.string().max(500).optional(),
  missingItems: z.array(z.string().max(120)).max(20).optional(),
});

/** In-app notification copy for each onboarding step. */
const INAPP: Record<string, { title: string; body: string }> = {
  upload_received: { title: "Document received", body: "We received your credential upload. Keep going until every required document is attached." },
  documents_submitted: { title: "Submitted for verification", body: "Your application is now in the D-Coramed admin verification queue. We'll email you as soon as it's reviewed." },
  document_viewed: { title: "An admin opened your file", body: "A D-Coramed verification officer is reviewing your credentials." },
  approved: { title: "Credentials approved", body: "Your credentials have been verified. Next step: publish your weekly availability and consultation fee." },
  rejected: { title: "Action required on your application", body: "A verification officer needs changes before your account can be approved." },
  availability_required: { title: "Set your availability", body: "You're verified. Patients can only book once you publish weekly consulting hours and your session price." },
  account_active: { title: "Your account is live", body: "Your practitioner profile is active and visible to patients on D-Coramed." },
  deactivated: { title: "Your profile is hidden from patients", body: "An administrator has deactivated your profile. Contact support@dcoramed.com for details." },
};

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
    const adminOnly = ["document_viewed", "approved", "rejected", "availability_required", "account_active", "deactivated"]
      .includes(data.event);
    if (adminOnly ? !isAdmin : !(isOwner || isAdmin)) throw new Error("Forbidden");

    // In-app notification so the provider sees the next step inside the portal.
    if (prov.user_id) {
      const copy = INAPP[data.event];
      if (copy) {
        await supabaseAdmin.from("notifications").insert({
          user_id: prov.user_id,
          kind: `credential_${data.event}`,
          title: copy.title,
          body: data.reason ? `${copy.body} Note: ${data.reason}` : copy.body,
        });
      }
    }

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