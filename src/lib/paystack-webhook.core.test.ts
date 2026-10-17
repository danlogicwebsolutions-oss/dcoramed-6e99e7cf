import { describe, expect, it } from "vitest";
import { processPaystackEvent, webhookEventId, type PaystackEvent } from "./paystack-webhook.core";

/**
 * In-memory stand-in for the Supabase admin client.
 *
 * Enforces the real UNIQUE (provider, event_id) constraint on `webhook_events`
 * so retries are rejected the same way Postgres rejects them (error 23505).
 */
function makeFakeDb(bookings: Array<{
  id: string;
  paystack_reference: string;
  payment_status: string;
  platform_commission_kobo?: number;
  provider_share_kobo?: number;
}> = []) {
  const tables: Record<string, any[]> = {
    webhook_events: [],
    payment_audit_log: [],
    payments: [],
    payment_attempts: [],
    bookings: [...bookings],
  };
  const updates: Array<{ table: string; patch: any; where: [string, any] }> = [];

  function from(table: string) {
    const api: any = {
      insert(row: any) {
        if (table === "webhook_events") {
          const clash = tables.webhook_events.some(
            (r) => r.provider === row.provider && r.event_id === row.event_id,
          );
          if (clash) {
            return Promise.resolve({
              data: null,
              error: { code: "23505", message: "duplicate key value violates unique constraint" },
            });
          }
        }
        tables[table] = tables[table] ?? [];
        tables[table].push(row);
        return Promise.resolve({ data: [row], error: null });
      },
      select() {
        const chain: any = {
          eq(col: string, val: any) {
            chain._rows = (tables[table] ?? []).filter((r) => r[col] === val);
            return chain;
          },
          maybeSingle() {
            // PostgREST returns a detached snapshot, not a live row reference.
            const row = chain._rows?.[0];
            return Promise.resolve({ data: row ? { ...row } : null, error: null });
          },
        };
        chain._rows = tables[table] ?? [];
        return chain;
      },
      update(patch: any) {
        return {
          eq(col: string, val: any) {
            updates.push({ table, patch, where: [col, val] });
            for (const row of tables[table] ?? []) {
              if (row[col] === val) Object.assign(row, patch);
            }
            return Promise.resolve({ data: null, error: null });
          },
        };
      },
    };
    return api;
  }

  const settlements: Array<Record<string, unknown>> = [];
  async function rpc(name: string, args: Record<string, unknown>) {
    if (name !== "hms_settle_verified_invoice") return { error: "Unexpected settlement" };
    settlements.push(args);
    const invoice = (tables.hospital_invoices ?? []).find((i) => i.id === args._invoice_id);
    if (invoice) invoice.status = "paid";
    return { error: null };
  }
  return { from, rpc, tables, updates, settlements };
}

const successEvent: PaystackEvent = {
  event: "charge.success",
  id: 4021398765,
  data: {
    id: 3099887,
    reference: "DCM-REF-0001",
    status: "success",
    channel: "card",
    paid_at: new Date().toISOString(),
    amount: 1500000,
  },
};

describe("webhookEventId", () => {
  it("prefers the top-level Paystack event id", () => {
    expect(webhookEventId(successEvent)).toBe("4021398765");
  });

  it("falls back to the transaction id when the event id is absent", () => {
    const { id, ...rest } = successEvent;
    void id;
    expect(webhookEventId(rest as PaystackEvent)).toBe("3099887");
  });

  it("falls back to event:reference when both ids are absent", () => {
    const e: PaystackEvent = { event: "charge.success", data: { reference: "DCM-REF-0001" } };
    expect(webhookEventId(e)).toBe("charge.success:DCM-REF-0001");
  });

  it("is stable across identical retries", () => {
    expect(webhookEventId(successEvent)).toBe(webhookEventId(JSON.parse(JSON.stringify(successEvent))));
  });
});

describe("paystack webhook idempotency on (reference, event_id)", () => {
  it("processes a first delivery and records exactly one audit row", async () => {
    const db = makeFakeDb([{ id: "b1", paystack_reference: "DCM-REF-0001", payment_status: "pending", platform_commission_kobo: 300000, provider_share_kobo: 1200000 }]);

    const out = await processPaystackEvent(db, successEvent);

    expect(out).toEqual({ kind: "processed", eventType: "charge.success", newStatus: "successful", bookingId: "b1" });
    expect(db.tables.webhook_events).toHaveLength(1);
    expect(db.tables.payment_audit_log).toHaveLength(1);
    expect(db.tables.payment_audit_log[0]).toMatchObject({
      paystack_reference: "DCM-REF-0001",
      previous_status: "pending",
      new_status: "successful",
      actor: "paystack_webhook",
      amount_kobo: 1500000,
    });
    expect(db.tables.bookings[0].payment_status).toBe("successful");
    expect(db.updates.find((u) => u.table === "payments")?.patch).toMatchObject({
      platform_amount_ngn: 3000,
      provider_amount_ngn: 12000,
    });
  });

  it("acks a retry of the same event without writing a second audit row", async () => {
    const db = makeFakeDb([{ id: "b1", paystack_reference: "DCM-REF-0001", payment_status: "pending" }]);

    await processPaystackEvent(db, successEvent);
    const retry = await processPaystackEvent(db, JSON.parse(JSON.stringify(successEvent)));

    expect(retry).toEqual({ kind: "duplicate" });
    expect(db.tables.webhook_events).toHaveLength(1);
    expect(db.tables.payment_audit_log).toHaveLength(1);
  });

  it("stays idempotent across five Paystack retry attempts", async () => {
    const db = makeFakeDb([{ id: "b1", paystack_reference: "DCM-REF-0001", payment_status: "pending" }]);

    const outcomes = [];
    for (let i = 0; i < 5; i++) outcomes.push(await processPaystackEvent(db, successEvent));

    expect(outcomes[0].kind).toBe("processed");
    expect(outcomes.slice(1).every((o) => o.kind === "duplicate")).toBe(true);
    expect(db.tables.payment_audit_log).toHaveLength(1);
    // Only the first delivery mutated payments/bookings.
    expect(db.updates.filter((u) => u.table === "bookings")).toHaveLength(1);
    expect(db.updates.filter((u) => u.table === "payments")).toHaveLength(1);
    expect(db.updates.filter((u) => u.table === "payment_attempts")).toHaveLength(1);
  });

  it("does not confuse two different events that share one reference", async () => {
    const db = makeFakeDb([{ id: "b1", paystack_reference: "DCM-REF-0001", payment_status: "pending" }]);

    const failed: PaystackEvent = {
      event: "charge.failed",
      id: 4021398799,
      data: { reference: "DCM-REF-0001", status: "failed", amount: 1500000 },
    };

    const first = await processPaystackEvent(db, failed);
    const second = await processPaystackEvent(db, successEvent);

    expect(first.kind).toBe("processed");
    expect(second.kind).toBe("processed");
    expect(db.tables.webhook_events).toHaveLength(2);
    expect(db.tables.payment_audit_log).toHaveLength(2);
    expect(db.tables.bookings[0].payment_status).toBe("successful");
  });

  it("dedupes id-less retries on the event:reference fallback key", async () => {
    const db = makeFakeDb([{ id: "b1", paystack_reference: "DCM-REF-0002", payment_status: "pending" }]);
    const idless: PaystackEvent = {
      event: "charge.success",
      data: { reference: "DCM-REF-0002", channel: "bank", paid_at: new Date().toISOString(), amount: 500000 },
    };

    expect((await processPaystackEvent(db, idless)).kind).toBe("processed");
    expect((await processPaystackEvent(db, idless)).kind).toBe("duplicate");
    expect(db.tables.payment_audit_log).toHaveLength(1);
  });

  it("surfaces non-unique-violation database errors instead of acking", async () => {
    const db = {
      from: () => ({
        insert: () => Promise.resolve({ data: null, error: { code: "08006", message: "connection failure" } }),
      }),
    };

    const out = await processPaystackEvent(db as any, successEvent);
    expect(out.kind).toBe("db_error");
  });

  it("audits payout transfers without touching booking payment state", async () => {
    const db = makeFakeDb();
    const out = await processPaystackEvent(db, {
      event: "transfer.success",
      id: 991,
      data: { reference: "TRF-1" },
    });

    expect(out).toEqual({ kind: "transfer", eventType: "transfer.success", status: "unknown" });
    expect(db.tables.webhook_events).toHaveLength(1);
    expect(db.tables.payment_audit_log).toHaveLength(1);
    expect(db.tables.bookings ?? []).toHaveLength(0);
  });

  it("records truly unrelated event types for dedupe only", async () => {
    const db = makeFakeDb();
    const out = await processPaystackEvent(db, {
      event: "customeridentification.success",
      id: 992,
      data: { reference: "CUS-1" },
    });

    expect(out).toEqual({ kind: "ignored", eventType: "customeridentification.success" });
    expect(db.tables.payment_audit_log).toHaveLength(0);
  });
});
describe("replay protection", () => {
  const base: PaystackEvent = {
    event: "charge.success",
    id: "evt_replay_1",
    data: { reference: "ref_replay", amount: 1500000, channel: "card" },
  };

  it("ignores a delivery whose paid_at is older than the replay window", async () => {
    const db = makeFakeDb([{ id: "b1", paystack_reference: "ref_replay", payment_status: "pending" }]);
    const stale: PaystackEvent = {
      ...base,
      data: { ...base.data, paid_at: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString() },
    };
    const out = await processPaystackEvent(db, stale);
    expect(out.kind).toBe("stale");
    expect(db.tables.bookings[0].payment_status).toBe("pending");
  });

  it("never downgrades an already successful payment with a late charge.failed", async () => {
    const db = makeFakeDb([{ id: "b1", paystack_reference: "ref_replay", payment_status: "successful" }]);
    const late: PaystackEvent = { event: "charge.failed", id: "evt_late", data: { reference: "ref_replay" } };
    const out = await processPaystackEvent(db, late);
    expect(out.kind).toBe("stale");
    expect(db.tables.bookings[0].payment_status).toBe("successful");
  });
});
describe("verified hospital webhook collection", () => {
  const event: PaystackEvent = { event: "charge.success", id: "hospital-event", data: { reference: "DCH-INVOICE-1", status: "success", currency: "NGN", amount: 7500, metadata: { hospital_invoice_id: "inv-1" } } };
  function hospitalDb() {
    const db = makeFakeDb();
    db.tables.hospital_invoices = [{ id: "inv-1", encounter_id: "visit-1", hospital_id: "hospital-1", paystack_reference: "DCH-INVOICE-1", total_kobo: 7500, status: "pending" }];
    return db;
  }
  it("settles a covered consultation patient share of 75 naira once", async () => {
    const db = hospitalDb();
    expect((await processPaystackEvent(db, event)).kind).toBe("processed");
    expect(db.settlements).toEqual([{ _invoice_id: "inv-1", _reference: "DCH-INVOICE-1", _amount_kobo: 7500, _method: "online" }]);
    expect((await processPaystackEvent(db, event)).kind).toBe("duplicate");
    expect(db.settlements).toHaveLength(1);
  });
  it.each([{ amount: undefined }, { amount: 75000 }, { currency: "USD" }, { metadata: { hospital_invoice_id: "other" } }])("refuses mismatched payment %j", async (patch) => {
    const db = hospitalDb();
    expect((await processPaystackEvent(db, { ...event, data: { ...event.data, ...patch } })).kind).toBe("stale");
    expect(db.settlements).toHaveLength(0);
    expect(db.tables.hospital_invoices[0].status).toBe("pending");
  });
});
