/**
 * Server-only credential expiry sweep.
 *
 * Runs on a schedule: finds providers whose practising licence expires within
 * 60 days (or has already lapsed), prompts them by email + in-app notification
 * to re-upload, and raises an admin alert so the verification team can chase
 * the renewal before approval lapses.
 */
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { expiryStatus, type ExpiryTier } from "./credential-expiry";

const SITE = "https://dcoramed.com";
/** Don't re-nag the same provider more often than this. */
const RESEND_AFTER_DAYS = 14;

const ACTIVE_STATUSES = ["active", "verified", "pending", "submitted"];

export async function runCredentialExpirySweep() {
  const now = new Date();
  const horizon = new Date(now.getTime() + 60 * 86_400_000).toISOString().slice(0, 10);

  const { data: providers, error } = await supabaseAdmin
    .from("providers")
    .select("id, user_id, full_name, email, provider_type, verification_status, license_expiry_date, license_expiry_reminder_sent_at")
    .not("license_expiry_date", "is", null)
    .lte("license_expiry_date", horizon)
    .in("verification_status", ACTIVE_STATUSES)
    .limit(200);

  if (error) return { ok: false, error: error.message, flagged: 0, notified: 0 };

  const flagged: Array<{ providerId: string; tier: ExpiryTier; daysLeft: number | null }> = [];
  let notified = 0;

  for (const p of providers ?? []) {
    const status = expiryStatus(p.license_expiry_date, now);
    if (status.tier === "ok" || status.tier === "unknown") continue;
    flagged.push({ providerId: p.id, tier: status.tier, daysLeft: status.daysLeft });

    const last = p.license_expiry_reminder_sent_at ? new Date(p.license_expiry_reminder_sent_at).getTime() : 0;
    const dueAgain = now.getTime() - last > RESEND_AFTER_DAYS * 86_400_000;
    // Expired licences are chased every sweep-day cycle; upcoming ones respect
    // the cooldown so providers get a nudge per tier, not per cron tick.
    const shouldSend = status.tier === "expired"
      ? now.getTime() - last > 3 * 86_400_000
      : dueAgain;
    if (!shouldSend) continue;

    try {
      if (p.user_id) {
        await supabaseAdmin.from("notifications").insert({
          user_id: p.user_id,
          kind: status.tier === "expired" ? "licence_expired" : "licence_expiring",
          title: status.tier === "expired" ? "Practising licence expired" : `Practising licence ${status.label.toLowerCase()}`,
          body: `${status.message} Open your credential file to upload the renewed document.`,
        });
      }

      if (p.email) {
        const { sendServerEmail } = await import("./email/enqueue.server");
        await sendServerEmail({
          templateName: "credential-status",
          recipientEmail: p.email,
          recipientUserId: p.user_id ?? null,
          category: "account_security",
          idempotencyKey: `licence-${status.tier}-${p.id}-${(p.license_expiry_date ?? "").slice(0, 10)}-${Math.floor(now.getTime() / 86_400_000)}`,
          templateData: {
            providerName: p.full_name ?? "Provider",
            event: status.tier === "expired" ? "licence_expired" : "licence_expiring",
            statusLabel: status.label,
            detail: `Recorded licence expiry: ${status.date}`,
            occurredAt: now.toLocaleString("en-GB", { timeZone: "Africa/Lagos" }),
            missingItems: ["Renewed practising licence (PDF or clear photo)"],
            portalUrl: `${SITE}/credentials`,
          },
        });
      }

      await supabaseAdmin.rpc("record_admin_alert", {
        _kind: "credential_expiry",
        _severity: status.tier === "expired" ? "critical" : status.tier === "expiring_60" ? "info" : "warning",
        _title: `${p.full_name ?? "Provider"} — licence ${status.label.toLowerCase()}`,
        _message: `${status.message} Provider verification status: ${p.verification_status}.`,
        _context: { provider_id: p.id, expiry: status.date, tier: status.tier, days_left: status.daysLeft },
        _fingerprint: `credential_expiry:${p.id}:${status.tier}`,
        _actor_user_id: null,
        _booking_id: null,
      });

      await supabaseAdmin
        .from("providers")
        .update({ license_expiry_reminder_sent_at: now.toISOString() })
        .eq("id", p.id);

      await supabaseAdmin.from("provider_verification_audit").insert({
        provider_id: p.id,
        actor_user_id: null,
        action: status.tier === "expired" ? "licence_expired_flagged" : "licence_expiry_warning",
        note: `${status.label} — re-upload prompt sent (expiry ${status.date}).`,
        previous_status: p.verification_status,
        new_status: p.verification_status,
      });

      notified += 1;
    } catch (e) {
      console.error("credential expiry sweep failed for provider", p.id, e);
    }
  }

  return { ok: true, scanned: providers?.length ?? 0, flagged: flagged.length, notified, details: flagged };
}
