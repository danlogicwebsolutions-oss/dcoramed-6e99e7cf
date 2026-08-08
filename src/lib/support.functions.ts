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

const esc = (s: string) => s.replace(/&/gu, "&amp;").replace(/</gu, "&lt;").replace(/>/gu, "&gt;");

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

    const messageId = crypto.randomUUID();
    const subject = `[D-Coramed support] ${data.topic.replace(/_/gu, " ")} — ${data.fullName}`;
    const html = `<!doctype html><html><body style="font-family:-apple-system,Segoe UI,Roboto,sans-serif;color:#0F172A">
  <div style="max-width:600px;margin:0 auto;padding:24px">
    <h2 style="margin:0 0 4px">New support message</h2>
    <p style="color:#64748b;font-size:12px;margin:0 0 16px">Reference ${row.id}</p>
    <table style="width:100%;font-size:14px;border-collapse:collapse">
      <tr><td style="padding:6px 0;color:#64748b">Name</td><td>${esc(data.fullName)}</td></tr>
      <tr><td style="padding:6px 0;color:#64748b">Email</td><td>${esc(data.email)}</td></tr>
      <tr><td style="padding:6px 0;color:#64748b">Phone</td><td>${esc(data.phone || "—")}</td></tr>
      <tr><td style="padding:6px 0;color:#64748b">Topic</td><td>${esc(data.topic)}</td></tr>
    </table>
    <p style="white-space:pre-wrap;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:14px;font-size:14px">${esc(data.message)}</p>
    <p style="color:#64748b;font-size:11px">Consent captured: ${esc(data.consentText)}</p>
  </div></body></html>`;
    const text = `New support message (${row.id})\n\nName: ${data.fullName}\nEmail: ${data.email}\nPhone: ${data.phone || "-"}\nTopic: ${data.topic}\n\n${data.message}\n\nConsent captured: ${data.consentText}`;

    await supabaseAdmin.from("email_send_log").insert({
      message_id: messageId,
      template_name: "support_message",
      recipient_email: inbox,
      status: "pending",
      metadata: { support_message_id: row.id, topic: data.topic },
    });

    await supabaseAdmin.rpc("enqueue_email", {
      queue_name: "transactional_emails",
      payload: {
        message_id: messageId,
        to: inbox,
        from: "D-Coramed <notify@notify.dcoramed.com>",
        sender_domain: "notify.dcoramed.com",
        reply_to: data.email,
        subject,
        html,
        text,
        purpose: "transactional",
        label: "support_message",
        idempotency_key: messageId,
        queued_at: new Date().toISOString(),
      },
    });

    await supabaseAdmin.from("notification_log").insert({
      channel: "email",
      provider: "lovable_emails",
      template: "support_message",
      recipient: inbox,
      status: "queued",
      provider_message_id: messageId,
    });

    return { ok: true, reference: row.id as string, inbox };
  });