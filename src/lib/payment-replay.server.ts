/**
 * Server-only "replay the Paystack webhook" operation.
 *
 * Paystack callbacks can be missed (network blip, deploy window, signature
 * mismatch). Rather than waiting for the next callback, a platform admin can
 * re-pull the authoritative transaction from Paystack and re-apply exactly the
 * same state transitions the webhook would have applied. Every replay is
 * recorded in `payment_audit_log` and `booking_events`.
 */
import { getPaystackSecret } from "@/lib/paystack-key";

export type ReplayResult = {
  bookingId: string;
  reference: string;
  paystackStatus: string;
  amountKobo: number | null;
  expectedKobo: number | null;
  previousPaymentStatus: string | null;
  newPaymentStatus: string;
  previousStatus: string | null;
  newStatus: string;
  changed: boolean;
  detail: string;
};

const PAID = ["paid", "successful"];

export async function replayPaystackForBooking(opts: {
  actorUserId: string;
  bookingId?: string;
  reference?: string;
}): Promise<ReplayResult> {
  const secret = getPaystackSecret();
  if (!secret) throw new Error("Paystack is not configured for this environment.");

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

  const query = supabaseAdmin
    .from("bookings")
    .select("id, status, payment_status, paystack_reference, session_fee_kobo, platform_commission_kobo, provider_share_kobo");
  const { data: booking } = opts.bookingId
    ? await query.eq("id", opts.bookingId).maybeSingle()
    : await query.eq("paystack_reference", opts.reference ?? "").maybeSingle();

  if (!booking) throw new Error("No booking found for that booking ID or payment reference.");

  const reference = opts.reference?.trim() || booking.paystack_reference;
  if (!reference) {
    throw new Error("This booking has no Paystack reference yet — there is nothing to replay.");
  }

  const res = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
    headers: { Authorization: `Bearer ${secret}` },
  });
  const body = (await res.json().catch(() => ({}))) as {
    status?: boolean;
    message?: string;
    data?: { status?: string; channel?: string; paid_at?: string; amount?: number };
  };
  if (!res.ok || !body?.status || !body.data) {
    throw new Error(body?.message || `Paystack verification failed (${res.status}).`);
  }

  const paystackStatus = String(body.data.status ?? "unknown");
  const amountKobo = typeof body.data.amount === "number" ? body.data.amount : null;
  const expectedKobo = booking.session_fee_kobo ?? null;
  const amountOk = expectedKobo == null || amountKobo == null || amountKobo >= expectedKobo;
  const success = paystackStatus === "success" && amountOk;

  const previousPaymentStatus = booking.payment_status ?? null;
  const previousStatus = booking.status ?? null;
  const newPaymentStatus = success ? "successful" : paystackStatus === "failed" ? "failed" : previousPaymentStatus ?? "pending";
  const newStatus = success && previousStatus === "pending_payment" ? "scheduled" : previousStatus ?? "pending_payment";

  // Never downgrade a payment that already settled.
  const wouldDowngrade = PAID.includes(String(previousPaymentStatus).toLowerCase()) && !success;

  let detail: string;
  let changed = false;

  if (wouldDowngrade) {
    detail = "Skipped: this booking is already settled and the replay would have downgraded it.";
  } else if (newPaymentStatus === previousPaymentStatus && newStatus === previousStatus) {
    detail = `No change — Paystack reports "${paystackStatus}" and the booking already matches.`;
  } else {
    await supabaseAdmin
      .from("payments")
      .update({
        status: newPaymentStatus,
        ...(success ? { channel: body.data.channel ?? null, paid_at: body.data.paid_at ?? null } : {}),
        ...(success ? {
          platform_amount_ngn: Number(booking.platform_commission_kobo ?? 0) / 100,
          provider_amount_ngn: Number(booking.provider_share_kobo ?? 0) / 100,
        } : {}),
        raw_event: body.data as never,
      })
      .eq("paystack_reference", reference);

    await supabaseAdmin
      .from("payment_attempts")
      .update({
        status: newPaymentStatus,
        failure_reason: success ? null : `Paystack status: ${paystackStatus}`,
      })
      .eq("reference", reference);

    const { error: updErr } = await supabaseAdmin
      .from("bookings")
      .update({ payment_status: newPaymentStatus, status: newStatus })
      .eq("id", booking.id);
    if (updErr) throw new Error(updErr.message);

    changed = true;
    detail = `Applied Paystack state "${paystackStatus}".`;
  }

  if (paystackStatus === "success" && !amountOk) {
    detail += ` Captured ${amountKobo} kobo but the booking fee is ${expectedKobo} kobo — flagged for review.`;
  }

  await supabaseAdmin.from("payment_audit_log").insert({
    booking_id: booking.id,
    paystack_reference: reference,
    event_type: "webhook.replayed",
    previous_status: previousPaymentStatus,
    new_status: changed ? newPaymentStatus : previousPaymentStatus,
    amount_kobo: amountKobo,
    actor: `admin:${opts.actorUserId}`,
    metadata: { paystack_status: paystackStatus, changed, detail, expected_kobo: expectedKobo },
  });

  if (changed) {
    await supabaseAdmin.from("booking_events").insert({
      booking_id: booking.id,
      actor_user_id: opts.actorUserId,
      actor_role: "admin",
      action: "webhook_replay",
      from_status: previousStatus,
      to_status: newStatus,
      from_payment_status: previousPaymentStatus,
      to_payment_status: newPaymentStatus,
      note: detail,
      metadata: { reference, paystack_status: paystackStatus },
    } as never);
  }

  return {
    bookingId: booking.id,
    reference,
    paystackStatus,
    amountKobo,
    expectedKobo,
    previousPaymentStatus,
    newPaymentStatus: changed ? newPaymentStatus : previousPaymentStatus ?? newPaymentStatus,
    previousStatus,
    newStatus: changed ? newStatus : previousStatus ?? newStatus,
    changed,
    detail,
  };
}
