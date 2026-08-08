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

    const subject =
      data.decision === "approved"
        ? "Your D-Coramed provider account is approved"
        : "Update on your D-Coramed provider application";

    const html = data.decision === "approved"
      ? approvedHtml({ name: prov.full_name ?? "Provider", subaccount: prov.paystack_subaccount_code ?? null })
      : rejectedHtml({ name: prov.full_name ?? "Provider", reason: data.reason ?? "" });
    const text = data.decision === "approved"
      ? `Hello ${prov.full_name ?? "Provider"},\n\nYour D-Coramed provider account has been approved. You can now publish availability and receive bookings. Sign in at https://dcoramed.com/dashboard.\n\n— D-Coramed`
      : `Hello ${prov.full_name ?? "Provider"},\n\nYour D-Coramed provider application needs attention.${data.reason ? `\n\nReviewer notes: ${data.reason}` : ""}\n\nPlease contact danlogicwebsolutions@dcoramed.com.\n\n— D-Coramed`;

    const messageId = crypto.randomUUID();
    await supabaseAdmin.from("email_send_log").insert({
      message_id: messageId,
      template_name: `provider_${data.decision}`,
      recipient_email: prov.email,
      status: "pending",
    });

    const { error } = await supabaseAdmin.rpc("enqueue_email", {
      queue_name: "transactional_emails",
      payload: {
        message_id: messageId,
        to: prov.email,
        from: "D-Coramed <notify@notify.dcoramed.com>",
        sender_domain: "notify.dcoramed.com",
        subject,
        html,
        text,
        purpose: "transactional",
        label: `provider_${data.decision}`,
        idempotency_key: messageId,
        queued_at: new Date().toISOString(),
      },
    });
    if (error) throw new Error(error.message);

    await supabaseAdmin.from("notification_log").insert({
      recipient_user_id: null,
      channel: "email",
      provider: "lovable_emails",
      template: `provider_${data.decision}`,
      recipient: prov.email,
      status: "queued",
      provider_message_id: messageId,
    });

    return { ok: true, messageId };
  });

function approvedHtml(p: { name: string; subaccount: string | null }) {
  return `<!doctype html><html><body style="margin:0;background:#f6f8fb;font-family:-apple-system,Segoe UI,Roboto,sans-serif;color:#0F172A">
  <div style="max-width:560px;margin:0 auto;padding:32px 24px">
    <div style="background:linear-gradient(135deg,#0F172A,#134e4a);border-radius:16px;padding:28px;color:#fff">
      <div style="font-size:12px;letter-spacing:.2em;color:#14B8A6;text-transform:uppercase">D-Coramed Telemedicine</div>
      <h1 style="margin:8px 0 0;font-size:24px">You're approved</h1>
    </div>
    <div style="background:#fff;border:1px solid #e5e7eb;border-top:none;border-radius:0 0 16px 16px;padding:28px">
      <p>Hello ${escape(p.name)},</p>
      <p>Your D-Coramed provider account has been verified. You can now publish your availability and start receiving patient bookings.</p>
      ${p.subaccount ? `<p style="background:#f0fdfa;border:1px solid #14B8A6;border-radius:10px;padding:12px;font-size:13px"><strong>Paystack subaccount:</strong> ${escape(p.subaccount)} — payouts will flow to your verified NUBAN automatically.</p>` : ""}
      <p><a href="https://dcoramed.com/dashboard" style="display:inline-block;background:#14B8A6;color:#0F172A;font-weight:600;padding:12px 20px;border-radius:10px;text-decoration:none">Open your dashboard</a></p>
      <p style="color:#64748b;font-size:12px;margin-top:24px">D-Coramed — Dan Logic Web Solutions. NDPA-compliant. MDCN-verified providers only.</p>
    </div>
  </div></body></html>`;
}
function rejectedHtml(p: { name: string; reason: string }) {
  return `<!doctype html><html><body style="margin:0;background:#f6f8fb;font-family:-apple-system,Segoe UI,Roboto,sans-serif;color:#0F172A">
  <div style="max-width:560px;margin:0 auto;padding:32px 24px">
    <div style="background:#0F172A;border-radius:16px;padding:28px;color:#fff">
      <div style="font-size:12px;letter-spacing:.2em;color:#14B8A6;text-transform:uppercase">D-Coramed Telemedicine</div>
      <h1 style="margin:8px 0 0;font-size:22px">Application update</h1>
    </div>
    <div style="background:#fff;border:1px solid #e5e7eb;border-top:none;border-radius:0 0 16px 16px;padding:28px">
      <p>Hello ${escape(p.name)},</p>
      <p>Your provider application needs additional review before we can activate your account.</p>
      ${p.reason ? `<p style="background:#fff7ed;border:1px solid #fdba74;border-radius:10px;padding:12px;font-size:13px"><strong>Reviewer notes:</strong> ${escape(p.reason)}</p>` : ""}
      <p>Please reply to <a href="mailto:danlogicwebsolutions@dcoramed.com">danlogicwebsolutions@dcoramed.com</a> with any updated documentation.</p>
      <p style="color:#64748b;font-size:12px;margin-top:24px">D-Coramed — Dan Logic Web Solutions.</p>
    </div>
  </div></body></html>`;
}
function escape(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
}