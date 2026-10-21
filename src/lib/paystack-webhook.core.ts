/**
 * Pure, transport-free Paystack webhook processing.
 *
 * Kept separate from the route handler so idempotency can be unit-tested
 * against a fake Supabase client without spinning up HTTP or the database.
 */
import { validHospitalPayment } from "./payment-verification";

export type PaystackEvent = {
  event: string;
  id?: string | number;
  data: {
    id?: string | number;
    reference: string;
    status?: string;
    channel?: string;
    paid_at?: string;
    amount?: number;
    currency?: string;
    metadata?: { hospital_invoice_id?: string; scope?: string; hospital_id?: string; user_id?: string };
    /** Refund events reference the original charge here. */
    transaction_reference?: string;
    /** Transfer (payout) events carry their own reference + recipient. */
    transfer_code?: string;
    reason?: string;
  };
};

export type ProcessOutcome =
  | { kind: "duplicate" }
  | { kind: "stale"; reason: string }
  | { kind: "db_error"; error: unknown }
  | { kind: "ignored"; eventType: string }
  | { kind: "processed"; eventType: string; newStatus: "successful" | "failed"; bookingId?: string | null }
  | { kind: "refund"; eventType: string; newStatus: "refunded" | "refund_failed" }
  | { kind: "transfer"; eventType: string; status: string };

const REFUND_EVENTS: Record<string, "refunded" | "refund_failed"> = {
  "refund.processed": "refunded",
  "refund.failed": "refund_failed",
};

const TRANSFER_EVENTS = new Set(["transfer.success", "transfer.failed", "transfer.reversed"]);

/**
 * Stable dedupe key for a Paystack delivery.
 *
 * Paystack retries the SAME event (same `id`) when our endpoint does not ack
 * quickly. The key prefers the immutable event id and only falls back to
 * `event:reference` when Paystack omits one — that pair is still stable
 * across retries of the same charge outcome.
 */
export function webhookEventId(event: PaystackEvent): string {
  return String(event.id ?? event.data?.id ?? `${event.event}:${event.data?.reference}`);
}

/** Deliveries older than this are treated as replays and never mutate state. */
export const MAX_EVENT_AGE_MS = 24 * 60 * 60 * 1000;

/** Minimal structural type of the pieces of the Supabase client we use. */
export type WebhookDb = {
  from: (table: string) => any;
  rpc?: (name: string, args: Record<string, unknown>) => PromiseLike<{ error: unknown }>;
};

export async function processPaystackEvent(
  db: WebhookDb,
  event: PaystackEvent,
  now: number = Date.now(),
): Promise<ProcessOutcome> {
  const eventId = webhookEventId(event);

  // AI purchases use their own atomic settlement as the retry gate. Process
  // before generic delivery dedupe so a failed settlement can be retried.
  if (event.data?.reference?.startsWith("DCAI-")) {
    if (event.event !== "charge.success") return { kind: "ignored", eventType: event.event };
    try {
      const { settleAiPayment } = await import("./hospital-ai-payment.server");
      await settleAiPayment(db, event.data);
      return { kind: "processed", eventType: event.event, newStatus: "successful", bookingId: null };
    } catch (error) { return { kind: "db_error", error }; }
  }

  // Idempotency gate. `webhook_events` has a UNIQUE (provider, event_id)
  // constraint, so a retry loses this insert race and exits before any
  // state change or audit row is written.
  const { error: dupErr } = await db.from("webhook_events").insert({
    provider: "paystack",
    event_id: eventId,
    reference: event.data?.reference ?? null,
    event_type: event.event,
    raw: event as any,
  });
  if (dupErr) {
    if ((dupErr as any).code === "23505") return { kind: "duplicate" };
    return { kind: "db_error", error: dupErr };
  }

  if (event.event !== "charge.success" && event.event !== "charge.failed") {
    // Refund lifecycle — closes out cancellations that left a booking in
    // `refund_pending` after Paystack finished (or rejected) the refund.
    const refundStatus = REFUND_EVENTS[event.event];
    if (refundStatus) {
      const chargeRef = event.data.transaction_reference ?? event.data.reference;
      const { data: booking } = await db
        .from("bookings")
        .select("id, payment_status")
        .eq("paystack_reference", chargeRef)
        .maybeSingle();

      await db.from("payments").update({ status: refundStatus }).eq("paystack_reference", chargeRef);
      await db.from("bookings").update({ payment_status: refundStatus }).eq("paystack_reference", chargeRef);
      await db.from("payment_audit_log").insert({
        booking_id: booking?.id ?? null,
        paystack_reference: chargeRef,
        event_type: event.event,
        previous_status: booking?.payment_status ?? null,
        new_status: refundStatus,
        amount_kobo: event.data.amount ?? null,
        actor: "paystack_webhook",
        metadata: { reason: event.data.reason ?? null },
      });
      return { kind: "refund", eventType: event.event, newStatus: refundStatus };
    }

    // Payout/settlement lifecycle — no booking state changes, but every
    // transfer outcome is recorded so admins can reconcile provider payouts.
    if (TRANSFER_EVENTS.has(event.event)) {
      await db.from("payment_audit_log").insert({
        booking_id: null,
        paystack_reference: event.data.reference,
        event_type: event.event,
        previous_status: null,
        new_status: event.data.status ?? event.event.split(".")[1] ?? null,
        amount_kobo: event.data.amount ?? null,
        actor: "paystack_webhook",
        metadata: { transfer_code: event.data.transfer_code ?? null, reason: event.data.reason ?? null },
      });
      return { kind: "transfer", eventType: event.event, status: event.data.status ?? "unknown" };
    }

    return { kind: "ignored", eventType: event.event };
  }

  const success = event.event === "charge.success";
  const newStatus = success ? "successful" : "failed";
  const reference = event.data.reference;

  // Replay protection #2: a delivery that is hours/days old must not rewrite
  // current state (Paystack can re-deliver long after the fact).
  const paidAt = event.data.paid_at ? Date.parse(event.data.paid_at) : NaN;
  if (!Number.isNaN(paidAt) && now - paidAt > MAX_EVENT_AGE_MS) {
    return { kind: "stale", reason: "event_too_old" };
  }

  // Hospital billing charges use their own reference prefix and settle into
  // the hospital's own account, so they never touch marketplace bookings.
  if (reference.startsWith("DCH-")) {
    if (success) {
      const { data: inv } = await db
        .from("hospital_invoices")
        .select("id, encounter_id, total_kobo, status, invoice_number, payer_email, hospital_id")
        .eq("paystack_reference", reference)
        .maybeSingle();
      if (inv && inv.status !== "paid") {
        if (!validHospitalPayment(event.data, reference, inv.id, inv.total_kobo)) return { kind: "stale", reason: "hospital_payment_mismatch" };
        const amountKobo = inv.total_kobo;
        if (!db.rpc) return { kind: "db_error", error: "Invoice settlement unavailable" };
        const settled = await db.rpc("hms_settle_verified_invoice", { _invoice_id: inv.id, _reference: reference, _amount_kobo: amountKobo, _method: event.data.channel ?? "online" });
        if (settled.error) return { kind: "db_error", error: settled.error };

        // Receipt to the payer — best effort, never blocks the payment record.
        if (inv.payer_email) {
          try {
            const [{ sendServerEmail }, { data: hospital }] = await Promise.all([
              import("@/lib/email/enqueue.server"),
              db.from("hospitals").select("name").eq("id", inv.hospital_id).maybeSingle(),
            ]);
            const { data: items } = await db
              .from("hospital_invoice_items")
              .select("description, quantity, unit_price_kobo")
              .eq("invoice_id", inv.id);
            const naira = (kobo: number) => `₦${(kobo / 100).toLocaleString("en-NG")}`;
            await sendServerEmail({
              templateName: "hospital-bill-receipt",
              recipientEmail: inv.payer_email,
              idempotencyKey: `hospital-receipt:${inv.id}`,
              category: "booking_updates",
              templateData: {
                hospitalName: hospital?.name ?? "your hospital",
                invoiceNumber: inv.invoice_number ?? undefined,
                amount: naira(amountKobo),
                paidAt: new Date(event.data.paid_at ?? now).toLocaleString("en-NG", {
                  dateStyle: "medium", timeStyle: "short",
                }),
                items: (items ?? []).map((it: any) => ({
                  description: it.description,
                  quantity: it.quantity,
                  amount: naira((it.unit_price_kobo ?? 0) * (it.quantity ?? 1)),
                })),
              },
            });
          } catch (e) {
            console.error("hospital receipt email failed", e);
          }
        }
      }
    }

    await db.from("payment_audit_log").insert({
      booking_id: null,
      paystack_reference: reference,
      event_type: event.event,
      previous_status: null,
      new_status: newStatus,
      amount_kobo: event.data.amount ?? null,
      actor: "paystack_webhook",
      metadata: { scope: "hospital_invoice" },
    });
    return { kind: "processed", eventType: event.event, newStatus, bookingId: null };
  }

  const { data: prev } = await db
    .from("bookings")
    .select("id, payment_status, platform_commission_kobo, provider_share_kobo")
    .eq("paystack_reference", reference)
    .maybeSingle();

  // Replay protection #3: a settled payment is terminal. A late `charge.failed`
  // (or any out-of-order delivery) can never undo a confirmed success.
  if (prev?.payment_status === "successful" && !success) {
    return { kind: "stale", reason: "would_downgrade_successful_payment" };
  }

  await db
    .from("payments")
    .update({
      status: newStatus,
      ...(success ? { channel: event.data.channel, paid_at: event.data.paid_at } : {}),
      ...(success ? {
        platform_amount_ngn: Number(prev?.platform_commission_kobo ?? 0) / 100,
        provider_amount_ngn: Number(prev?.provider_share_kobo ?? 0) / 100,
      } : {}),
      raw_event: event.data as any,
    })
    .eq("paystack_reference", reference);

  await db
    .from("payment_attempts")
    .update({
      status: newStatus,
      failure_reason: success ? null : event.data.reason ?? "Paystack reported a failed charge",
    })
    .eq("reference", reference);

  // A confirmed payment must also activate the appointment; otherwise the
  // booking stays in `pending_payment` forever and never auto-completes.
  await db
    .from("bookings")
    .update({ payment_status: newStatus, ...(success ? { status: "scheduled" } : {}) })
    .eq("paystack_reference", reference);

  await db.from("payment_audit_log").insert({
    booking_id: prev?.id ?? null,
    paystack_reference: reference,
    event_type: event.event,
    previous_status: prev?.payment_status ?? null,
    new_status: newStatus,
    amount_kobo: event.data.amount ?? null,
    actor: "paystack_webhook",
    metadata: success ? { channel: event.data.channel, paid_at: event.data.paid_at } : {},
  });

  return { kind: "processed", eventType: event.event, newStatus, bookingId: prev?.id ?? null };
}