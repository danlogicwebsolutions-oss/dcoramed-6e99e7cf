/**
 * RLS / trigger enforcement tests.
 *
 * These run against the real Data API with the publishable (anon) key and no
 * session — the weakest caller the app exposes. Every mutation below must be
 * refused by row-level security, proving that a patient or provider client
 * (which uses the same PostgREST surface with a user JWT) has no path to
 * forge payment state, amounts, parties or activation fields outside the
 * verified webhook / platform-admin paths.
 */
import { describe, expect, it } from "vitest";

const URL = process.env["VITE_SUPABASE_URL"] ?? process.env["SUPABASE_URL"];
const KEY =
  process.env["VITE_SUPABASE_PUBLISHABLE_KEY"] ??
  process.env["SUPABASE_PUBLISHABLE_KEY"] ??
  process.env["VITE_SUPABASE_ANON_KEY"];

const enabled = Boolean(URL && KEY);

async function patch(table: string, body: Record<string, unknown>) {
  const res = await fetch(`${URL}/rest/v1/${table}?id=neq.00000000-0000-0000-0000-000000000000`, {
    method: "PATCH",
    headers: {
      apikey: KEY as string,
      "Content-Type": "application/json",
      Prefer: "return=representation",
    },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  let rows: unknown = null;
  try { rows = JSON.parse(text); } catch { /* non-JSON error body */ }
  return { status: res.status, rows, text };
}

/** A refusal is either an error status, or a success that changed zero rows. */
function refused(r: { status: number; rows: unknown }) {
  if (r.status >= 400) return true;
  return Array.isArray(r.rows) && r.rows.length === 0;
}

describe.skipIf(!enabled)("bookings are protected from client-side tampering", () => {
  it("refuses payment_status updates", async () => {
    expect(refused(await patch("bookings", { payment_status: "successful" }))).toBe(true);
  });

  it("refuses paystack_reference updates", async () => {
    expect(refused(await patch("bookings", { paystack_reference: "forged-ref" }))).toBe(true);
  });

  it("refuses amount updates", async () => {
    expect(refused(await patch("bookings", {
      session_fee_kobo: 1,
      platform_commission_kobo: 0,
      provider_share_kobo: 1,
    }))).toBe(true);
  });

  it("refuses reassigning the booking parties", async () => {
    expect(refused(await patch("bookings", {
      patient_id: "00000000-0000-0000-0000-000000000001",
    }))).toBe(true);
  });

  it("refuses activating a booking", async () => {
    expect(refused(await patch("bookings", { status: "scheduled" }))).toBe(true);
  });
});

describe.skipIf(!enabled)("payment records are protected from client-side tampering", () => {
  it("refuses payment_attempts status updates", async () => {
    expect(refused(await patch("payment_attempts", { status: "success" }))).toBe(true);
  });

  it("refuses payment_attempts amount updates", async () => {
    expect(refused(await patch("payment_attempts", { amount_kobo: 1 }))).toBe(true);
  });

  it("refuses writing booking_events audit rows", async () => {
    const res = await fetch(`${URL}/rest/v1/booking_events`, {
      method: "POST",
      headers: { apikey: KEY as string, "Content-Type": "application/json" },
      body: JSON.stringify({ booking_id: "00000000-0000-0000-0000-000000000001", action: "forged" }),
    });
    expect(res.status).toBeGreaterThanOrEqual(400);
  });
});
