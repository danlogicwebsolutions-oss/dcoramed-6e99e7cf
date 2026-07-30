/**
 * Pure, transport-free Paystack webhook processing.
 *
 * Kept separate from the route handler so idempotency can be unit-tested
 * against a fake Supabase client without spinning up HTTP or the database.
 */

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
  };
};

export type ProcessOutcome =
  | { kind: "duplicate" }
  | { kind: "db_error"; error: unknown }
  | { kind: "ignored"; eventType: string }
  | { kind: "processed"; eventType: string; newStatus: "successful" | "failed" };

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

/** Minimal structural type of the pieces of the Supabase client we use. */
export type WebhookDb = {
  from: (table: string) => any;
};

export async function processPaystackEvent(
  db: WebhookDb,
  event: PaystackEvent,
): Promise<ProcessOutcome> {
  const eventId = webhookEventId(event);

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
    return { kind: "ignored", eventType: event.event };
  }

  const success = event.event === "charge.success";
  const newStatus = success ? "successful" : "failed";
  const reference = event.data.reference;

  const { data: prev } = await db
    .from("bookings")
    .select("id, payment_status")
    .eq("paystack_reference", reference)
    .maybeSingle();

  await db
    .from("payments")
    .update({
      status: newStatus,
      ...(success ? { channel: event.data.channel, paid_at: event.data.paid_at } : {}),
      raw_event: event.data as any,
    })
    .eq("paystack_reference", reference);

  await db.from("bookings").update({ payment_status: newStatus }).eq("paystack_reference", reference);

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

  return { kind: "processed", eventType: event.event, newStatus };
}