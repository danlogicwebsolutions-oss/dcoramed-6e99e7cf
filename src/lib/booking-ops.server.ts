/**
 * Server-only booking reliability operations:
 *  - availability conflict checking (working hours, blackouts, double-booking)
 *  - automatic appointment status transitions
 *  - auto-expiry of pending unpaid bookings
 *  - Paystack refund handling for cancelled paid consultations
 *
 * All writes go through the service-role client, which is the only caller the
 * `protect_booking_financials` trigger allows to change payment state.
 */
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { getPaystackSecret } from "./paystack-key";
import { writeBookingEvent, notifyUsers, sendLifecycleEmail, formatWhen, loadBookingParties, announceConsultStart } from "./booking-lifecycle.server";

/** Minutes a booking may sit unpaid before it is released back to the calendar. */
export const UNPAID_TTL_MINUTES = 45;

const PAID = ["paid", "successful"];

export type ConflictResult = { ok: boolean; reason?: string };

/**
 * True source of truth for "can this provider be booked at this instant".
 * Checks: future time, published working hours, blackout windows, and an
 * existing live booking on the same slot.
 */
export async function checkSlotConflict(opts: {
  providerId: string;
  scheduledAt: string;
  durationMinutes?: number;
  ignoreBookingId?: string | null;
}): Promise<ConflictResult> {
  const start = new Date(opts.scheduledAt);
  if (Number.isNaN(start.getTime())) return { ok: false, reason: "That date and time is not valid." };
  if (start.getTime() < Date.now()) return { ok: false, reason: "Pick a time in the future." };

  const duration = opts.durationMinutes ?? 30;
  const end = new Date(start.getTime() + duration * 60_000);

  // 1. Working hours (provider_availability is stored per weekday, local time).
  const { data: windows } = await supabaseAdmin
    .from("provider_availability")
    .select("day_of_week, start_time, end_time")
    .eq("provider_id", opts.providerId)
    .eq("active", true);

  if (windows && windows.length > 0) {
    const dow = start.getUTCDay();
    const minutes = start.getUTCHours() * 60 + start.getUTCMinutes();
    const inHours = windows.some((w) => {
      if (w.day_of_week !== dow) return false;
      const [sh, sm] = String(w.start_time).split(":").map(Number);
      const [eh, em] = String(w.end_time).split(":").map(Number);
      return minutes >= sh * 60 + sm && minutes < eh * 60 + em;
    });
    if (!inHours) return { ok: false, reason: "The provider does not publish availability at that time." };
  }

  // 2. Blackout windows.
  const { data: blackouts } = await supabaseAdmin
    .from("provider_blackouts")
    .select("starts_at, ends_at")
    .eq("provider_id", opts.providerId)
    .lt("starts_at", end.toISOString())
    .gt("ends_at", start.toISOString())
    .limit(1);
  if (blackouts && blackouts.length > 0) {
    return { ok: false, reason: "The provider has marked that period as unavailable." };
  }

  // 3. Existing live booking on the same slot.
  let q = supabaseAdmin
    .from("bookings")
    .select("id")
    .eq("provider_id", opts.providerId)
    .eq("scheduled_at", start.toISOString())
    .not("status", "in", '("cancelled","completed")')
    .limit(1);
  if (opts.ignoreBookingId) q = q.neq("id", opts.ignoreBookingId);
  const { data: clash } = await q;
  if (clash && clash.length > 0) {
    return { ok: false, reason: "That slot has just been taken. Please choose another time." };
  }

  return { ok: true };
}

/**
 * Refund a settled Paystack transaction for a cancelled booking.
 * Returns the resulting payment_status so the caller can persist it.
 */
export async function refundBookingPayment(bookingId: string): Promise<{
  status: "refund_processing" | "refund_pending";
  detail: string;
}> {
  const { data: booking } = await supabaseAdmin
    .from("bookings")
    .select("id, paystack_reference, session_fee_kobo, payment_status")
    .eq("id", bookingId)
    .maybeSingle();

  const secret = getPaystackSecret();
  const reference = booking?.paystack_reference;

  async function audit(eventType: string, detail: string) {
    await supabaseAdmin.from("payment_audit_log").insert({
      booking_id: bookingId,
      paystack_reference: reference ?? null,
      event_type: eventType,
      previous_status: booking?.payment_status ?? null,
      new_status: "refund_pending",
      amount_kobo: booking?.session_fee_kobo ?? null,
      actor: "system:refund_handler",
      metadata: { detail },
    });
  }

  if (!reference || !secret) {
    await audit("refund.queued", !reference ? "no_paystack_reference" : "paystack_key_missing");
    return { status: "refund_pending", detail: "Queued for manual refund review." };
  }

  try {
    const r = await fetch("https://api.paystack.co/refund", {
      method: "POST",
      headers: { Authorization: `Bearer ${secret}`, "Content-Type": "application/json" },
      body: JSON.stringify({ transaction: reference }),
    });
    const body = await r.text();
    if (!r.ok) {
      await audit("refund.failed", `paystack_${r.status}: ${body.slice(0, 300)}`);
      return { status: "refund_pending", detail: "Refund queued — Paystack rejected the automatic request." };
    }
    await audit("refund.initiated", body.slice(0, 300));
    return { status: "refund_processing", detail: "Refund submitted to Paystack." };
  } catch (e: any) {
    await audit("refund.failed", String(e?.message ?? e).slice(0, 300));
    return { status: "refund_pending", detail: "Refund queued — Paystack could not be reached." };
  }
}

/**
 * Releases bookings that were never paid for, freeing the slot.
 */
export async function expireUnpaidBookings() {
  const cutoff = new Date(Date.now() - UNPAID_TTL_MINUTES * 60_000).toISOString();
  const { data: stale } = await supabaseAdmin
    .from("bookings")
    .select("id, status, payment_status")
    .eq("status", "pending_payment")
    .not("payment_status", "in", '("paid","successful")')
    .lt("created_at", cutoff)
    .limit(100);

  const expired: string[] = [];
  for (const b of stale ?? []) {
    const { error } = await supabaseAdmin
      .from("bookings")
      .update({ status: "cancelled", payment_status: "expired" })
      .eq("id", b.id);
    if (error) continue;

    await writeBookingEvent({
      booking_id: b.id,
      actor_user_id: null,
      actor_role: "system",
      action: "expired",
      from_status: b.status,
      to_status: "cancelled",
      from_payment_status: b.payment_status,
      to_payment_status: "expired",
      note: `Released automatically after ${UNPAID_TTL_MINUTES} minutes without payment.`,
    });

    try {
      const parties = await loadBookingParties(b.id);
      await notifyUsers([parties.patientUserId], {
        bookingId: b.id,
        kind: "booking_expired",
        title: "Consult request expired",
        body: `Your request with ${parties.providerName} for ${formatWhen(parties.booking.scheduled_at)} expired because payment was not completed. The slot is available again.`,
      });
      await sendLifecycleEmail({
        bookingId: b.id,
        to: parties.patientEmail,
        recipientUserId: parties.patientUserId,
        template: "booking_expired",
        subject: "Your D-Coramed consult request expired",
        text: `Hi ${parties.patientName}, your consult request with ${parties.providerName} for ${formatWhen(parties.booking.scheduled_at)} expired because payment was not completed within ${UNPAID_TTL_MINUTES} minutes. You can request a new time from your patient portal. No clinical details are shared in this message (NDPA 2023).`,
      });
    } catch { /* notification failures must not block the sweep */ }

    expired.push(b.id);
  }
  return expired;
}

/**
 * Moves paid consultations through in_progress → completed as their scheduled
 * window opens and closes.
 */
export async function advanceAppointmentStatuses() {
  const now = Date.now();
  const started: string[] = [];
  const completed: string[] = [];

  const { data: live } = await supabaseAdmin
    .from("bookings")
    .select("id, status, payment_status, scheduled_at, duration_minutes")
    .in("status", ["pending_payment", "scheduled", "in_progress"])
    .in("payment_status", PAID)
    .not("scheduled_at", "is", null)
    .lte("scheduled_at", new Date(now).toISOString())
    .limit(200);

  for (const b of live ?? []) {
    const start = new Date(b.scheduled_at as string).getTime();
    const end = start + (b.duration_minutes ?? 30) * 60_000;
    const next = now >= end ? "completed" : "in_progress";
    if (next === b.status) continue;

    const { error } = await supabaseAdmin.from("bookings").update({ status: next }).eq("id", b.id);
    if (error) continue;

    await writeBookingEvent({
      booking_id: b.id,
      actor_user_id: null,
      actor_role: "system",
      action: next === "completed" ? "auto_completed" : "auto_started",
      from_status: b.status,
      to_status: next,
      note: "Automatic appointment status update.",
    });
    if (next === "in_progress") {
      try { await announceConsultStart(b.id); } catch { /* never block the sweep */ }
    }
    (next === "completed" ? completed : started).push(b.id);
  }

  return { started, completed };
}

export async function runBookingMaintenance() {
  const expired = await expireUnpaidBookings();
  const advanced = await advanceAppointmentStatuses();
  return { expired: expired.length, ...advanced, ranAt: new Date().toISOString() };
}