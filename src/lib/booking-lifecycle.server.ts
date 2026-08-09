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
  /** Optional deep link rendered as the email's primary button. */
  ctaUrl?: string;
  ctaLabel?: string;
}) {
  if (!opts.to) return;

  async function log(status: string, error?: string, messageId?: string | null) {
    await supabaseAdmin.from("notification_log").insert({
      booking_id: opts.bookingId,
      recipient_user_id: opts.recipientUserId,
      channel: "email",
      provider: "lovable_emails",
      template: opts.template,
      recipient: opts.to as string,
      status,
      provider_message_id: messageId ?? null,
      error: error ?? null,
    });
  }

  // Delivered through the platform email queue on notify.dcoramed.com, so
  // retries, suppression and the send log all apply.
  try {
    const { sendServerEmail } = await import("@/lib/email/enqueue.server");
    const result = await sendServerEmail({
      templateName: "lifecycle-notice",
      recipientEmail: opts.to,
      recipientUserId: opts.recipientUserId,
      category: "appointment_reminders",
      idempotencyKey: `${opts.template}-${opts.bookingId}`,
      templateData: {
        subject: opts.subject,
        heading: opts.subject,
        bodyText: opts.text,
        ctaUrl: opts.ctaUrl,
        ctaLabel: opts.ctaLabel ?? "Open D-Coramed",
      },
    });
    await log(result.ok ? "queued" : "skipped", result.ok ? undefined : result.reason);
  } catch (e: any) {
    await log("exception", String(e?.message ?? e).slice(0, 500));
  }
}

export function formatWhen(iso: string | null) {
  return iso
    ? new Date(iso).toLocaleString("en-NG", { timeZone: "Africa/Lagos" })
    : "your scheduled time";
}

/**
 * Notifies both parties that a consultation has auto-started, and sends the
 * next patient waiting in that provider's queue an NDPA-safe "you are next"
 * reminder. Idempotent per booking via the `auto_started_notified` event.
 */
export async function announceConsultStart(bookingId: string) {
  const { data: already } = await supabaseAdmin
    .from("booking_events")
    .select("id")
    .eq("booking_id", bookingId)
    .eq("action", "auto_started_notified")
    .limit(1);
  if (already && already.length > 0) return false;

  await writeBookingEvent({
    booking_id: bookingId,
    actor_user_id: null,
    actor_role: "system",
    action: "auto_started_notified",
    note: "Consultation opened automatically at its scheduled time.",
  });

  const parties = await loadBookingParties(bookingId);
  const joinUrl = `https://dcoramed.com/consult/${bookingId}`;
  const when = formatWhen(parties.booking.scheduled_at);

  await notifyUsers([parties.patientUserId, parties.providerUserId], {
    bookingId,
    kind: "consult_started",
    title: "Your consultation has started",
    body: `The consulting room for ${when} is now open. Join here: ${joinUrl}`,
  });
  await sendLifecycleEmail({
    bookingId,
    to: parties.patientEmail,
    recipientUserId: parties.patientUserId,
    template: "consult_started",
    subject: "Your D-Coramed consultation room is open",
    text: `Hi ${parties.patientName}, your consultation with ${parties.providerName} (${when}) has started automatically. Join the secure consulting room: ${joinUrl}\n\nNo clinical details are shared in this message (NDPA 2023).\n— D-Coramed`,
    ctaUrl: joinUrl,
    ctaLabel: "Join the consulting room",
  });
  await sendLifecycleEmail({
    bookingId,
    to: parties.providerEmail,
    recipientUserId: parties.providerUserId,
    template: "consult_started_provider",
    subject: "A D-Coramed consultation has started",
    text: `Your consultation scheduled for ${when} has started automatically. Join the secure consulting room: ${joinUrl}\n— D-Coramed`,
    ctaUrl: joinUrl,
    ctaLabel: "Join the consulting room",
  });

  await notifyNextInQueue(parties.booking.provider_id, bookingId);
  return true;
}

/** Tells the provider's next upcoming paid patient that they are next in line. */
export async function notifyNextInQueue(providerId: string, currentBookingId: string) {
  const { data: next } = await supabaseAdmin
    .from("bookings")
    .select("id, scheduled_at")
    .eq("provider_id", providerId)
    .neq("id", currentBookingId)
    .in("status", ["scheduled", "pending_payment"])
    .in("payment_status", ["paid", "successful"])
    .gte("scheduled_at", new Date().toISOString())
    .order("scheduled_at", { ascending: true })
    .limit(1);

  const upcoming = next?.[0];
  if (!upcoming) return null;

  const { data: told } = await supabaseAdmin
    .from("booking_events")
    .select("id")
    .eq("booking_id", upcoming.id)
    .eq("action", "queue_next_notified")
    .limit(1);
  if (told && told.length > 0) return null;

  await writeBookingEvent({
    booking_id: upcoming.id,
    actor_user_id: null,
    actor_role: "system",
    action: "queue_next_notified",
    note: "Patient informed they are next in the provider's queue.",
  });

  const parties = await loadBookingParties(upcoming.id);
  const when = formatWhen(parties.booking.scheduled_at);
  const joinUrl = `https://dcoramed.com/consult/${upcoming.id}`;

  await notifyUsers([parties.patientUserId], {
    bookingId: upcoming.id,
    kind: "queue_next",
    title: "You are next in the queue",
    body: `${parties.providerName} is now with the patient ahead of you. Your consultation starts at ${when} — the room opens automatically.`,
  });
  await sendLifecycleEmail({
    bookingId: upcoming.id,
    to: parties.patientEmail,
    recipientUserId: parties.patientUserId,
    template: "queue_next",
    subject: "You are next — D-Coramed consultation reminder",
    text: `Hi ${parties.patientName}, you are next in ${parties.providerName}'s queue. Your consultation begins at ${when} and the room opens automatically — no need to press start.\n\nJoin here when it opens: ${joinUrl}\n\nNo clinical details are shared in this message (NDPA 2023).\n— D-Coramed`,
    ctaUrl: joinUrl,
    ctaLabel: "Open my consultation",
  });
  return upcoming.id;
}
