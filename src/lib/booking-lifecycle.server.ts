/**
 * Server-only helpers for the booking lifecycle (request → confirm → pay →
 * reschedule → cancel). Every state change writes an immutable
 * `booking_events` row plus in-app notifications for both parties, and an
 * NDPA-safe email (no clinical detail) where an address is on file.
 */
import { supabaseAdmin } from "@/integrations/supabase/client.server";

export type BookingParties = {
  booking: {
    id: string;
    patient_id: string;
    provider_id: string;
    scheduled_at: string | null;
    status: string;
    payment_status: string;
  };
  patientUserId: string | null;
  providerUserId: string | null;
  patientName: string;
  patientEmail: string | null;
  providerName: string;
  providerEmail: string | null;
};

export async function loadBookingParties(bookingId: string): Promise<BookingParties> {
  const { data: booking } = await supabaseAdmin
    .from("bookings")
    .select("id, patient_id, provider_id, scheduled_at, status, payment_status")
    .eq("id", bookingId)
    .maybeSingle();
  if (!booking) throw new Error("Booking not found");

  const [{ data: patient }, { data: provider }] = await Promise.all([
    supabaseAdmin.from("patients").select("user_id, full_name, email").eq("id", booking.patient_id).maybeSingle(),
    supabaseAdmin.from("providers").select("user_id, full_name, email").eq("id", booking.provider_id).maybeSingle(),
  ]);

  return {
    booking,
    patientUserId: patient?.user_id ?? null,
    providerUserId: provider?.user_id ?? null,
    patientName: patient?.full_name ?? "Patient",
    patientEmail: patient?.email ?? null,
    providerName: provider?.full_name ?? "your D-Coramed provider",
    providerEmail: provider?.email ?? null,
  };
}

/** Throws unless the caller is the booking's patient, its provider, or an admin. */
export async function assertBookingParty(
  parties: BookingParties,
  userId: string,
  allow: "patient" | "provider" | "any",
) {
  const { data: isAdmin } = await supabaseAdmin.rpc("has_role", {
    _user_id: userId,
    _role: "platform_admin",
  });
  if (isAdmin === true) return "admin" as const;

  const isPatient = parties.patientUserId === userId;
  const isProvider = parties.providerUserId === userId;
  if (allow === "patient" && !isPatient) throw new Error("Forbidden");
  if (allow === "provider" && !isProvider) throw new Error("Forbidden");
  if (allow === "any" && !isPatient && !isProvider) throw new Error("Forbidden");
  return isPatient ? ("patient" as const) : ("provider" as const);
}

export async function writeBookingEvent(row: {
  booking_id: string;
  actor_user_id: string | null;
  actor_role: string | null;
  action: string;
  from_status?: string | null;
  to_status?: string | null;
  from_payment_status?: string | null;
  to_payment_status?: string | null;
  note?: string | null;
  metadata?: Record<string, unknown> | null;
}) {
  await supabaseAdmin.from("booking_events").insert(row as never);
}

export async function notifyUsers(
  userIds: Array<string | null>,
  n: { bookingId: string; kind: string; title: string; body: string },
) {
  const rows = userIds
    .filter((u): u is string => Boolean(u))
    .map((user_id) => ({
      user_id,
      booking_id: n.bookingId,
      kind: n.kind,
      title: n.title,
      body: n.body,
    }));
  if (rows.length) await supabaseAdmin.from("notifications").insert(rows);
}

/**
 * NDPA-safe transactional email. Body may reference appointment time and
 * provider display name only — never diagnosis, symptoms or prescriptions.
 */
export async function sendLifecycleEmail(opts: {
  bookingId: string;
  to: string | null;
  recipientUserId: string | null;
  template: string;
  subject: string;
  text: string;
}) {
  if (!opts.to) return;
  const lovableKey = process.env["LOVABLE_API_KEY"];
  const resendKey = process.env["RESEND_API_KEY"];

  async function log(status: string, error?: string, messageId?: string | null) {
    await supabaseAdmin.from("notification_log").insert({
      booking_id: opts.bookingId,
      recipient_user_id: opts.recipientUserId,
      channel: "email",
      provider: "resend",
      template: opts.template,
      recipient: opts.to as string,
      status,
      provider_message_id: messageId ?? null,
      error: error ?? null,
    });
  }

  if (!lovableKey || !resendKey) {
    await log("skipped", "connector_not_linked");
    return;
  }
  try {
    const r = await fetch("https://connector-gateway.lovable.dev/resend/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${lovableKey}`,
        "X-Connection-Api-Key": resendKey,
      },
      body: JSON.stringify({
        from: "D-Coramed <notify@dcoramed.com>",
        to: [opts.to],
        subject: opts.subject,
        text: opts.text,
      }),
    });
    const body = await r.text();
    if (!r.ok) {
      await log(`error_${r.status}`, body.slice(0, 500));
      return;
    }
    let id: string | null = null;
    try { id = JSON.parse(body)?.id ?? null; } catch { /* ignore */ }
    await log("sent", undefined, id);
  } catch (e: any) {
    await log("exception", String(e?.message ?? e).slice(0, 500));
  }
}

export function formatWhen(iso: string | null) {
  return iso
    ? new Date(iso).toLocaleString("en-NG", { timeZone: "Africa/Lagos" })
    : "your scheduled time";
}
