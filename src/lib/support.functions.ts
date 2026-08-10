import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const SUPPORT_TOPICS = [
  { value: "patient_support", label: "Patient support", inbox: "support@dcoramed.com" },
  { value: "provider_onboarding", label: "Doctor / facility onboarding", inbox: "providers@dcoramed.com" },
  { value: "billing", label: "Payments & billing", inbox: "billing@dcoramed.com" },
  { value: "privacy", label: "Privacy / NDPA data request", inbox: "dpo@dcoramed.com" },
  { value: "other", label: "Something else", inbox: "danlogicwebsolutions@dcoramed.com" },
] as const;

const FALLBACK_INBOX = "danlogicwebsolutions@dcoramed.com";

function inboxFor(topic: string) {
  return SUPPORT_TOPICS.find((t) => t.value === topic)?.inbox ?? FALLBACK_INBOX;
}

const schema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  topic: z.enum(["patient_support", "provider_onboarding", "billing", "privacy", "other"]),
  message: z.string().trim().min(10).max(4000),
  consent: z.literal(true),
  consentText: z.string().trim().min(10).max(1000),
  sourcePath: z.string().trim().max(200).optional(),
});

/**
 * Public contact / support intake.
 *
 * Unauthenticated by design (visitors must be able to reach us), but every
 * submission is validated, stored with the exact NDPA consent wording the
 * visitor agreed to, routed to the right admin inbox, and audit-logged in the
 * email send log + notification log so routing and delivery are provable.
 */
export const submitSupportMessage = createServerFn({ method: "POST" })
  .inputValidator((d) => schema.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const inbox = inboxFor(data.topic);

    const { data: row, error } = await supabaseAdmin
      .from("support_messages")
      .insert({
        full_name: data.fullName,
        email: data.email.toLowerCase(),
        phone: data.phone || null,
        topic: data.topic,
        message: data.message,
        consent_given: true,
        consent_text: data.consentText,
        routed_inbox: inbox,
        source_hint: data.sourcePath ?? null,
      })
      .select("id, created_at")
      .single();
    if (error || !row) throw new Error(error?.message ?? "Could not submit your message. Please retry.");

    // Routed through the shared email queue on notify.dcoramed.com so the
    // sender address, retries and delivery log all match the rest of the app.
    const { sendServerEmail } = await import("@/lib/email/enqueue.server");
    const result = await sendServerEmail({
      templateName: "support-message",
      recipientEmail: inbox,
      category: "operational",
      idempotencyKey: `support-message-${row.id}`,
      // So an agent hitting "Reply" answers the customer, not a no-reply mailbox.
      replyTo: data.email.toLowerCase(),
      templateData: {
        reference: row.id,
        fullName: data.fullName,
        fromEmail: data.email,
        phone: data.phone || "",
        topic: data.topic,
        message: data.message,
        consentText: data.consentText,
      },
    });

    await supabaseAdmin.from("notification_log").insert({
      channel: "email",
      provider: "lovable_emails",
      template: "support-message",
      recipient: inbox,
      status: result.ok ? "queued" : "failed",
      error: result.ok ? null : result.reason ?? null,
    });

    return { ok: true, reference: row.id as string, inbox };
  });