/**
 * End-to-end guard test for the "Request & Pay" path.
 *
 * Part 1 unit-tests the shared checkout preconditions.
 * Part 2 exercises the live Data API surface the path actually touches — the
 * provider directory RPC and the RLS helper functions the booking/payment
 * policies call — so a missing GRANT EXECUTE (which previously surfaced only
 * as "permission denied for function" at checkout) fails here, before release.
 */
import { describe, expect, it } from "vitest";
import { evaluateCheckoutReadiness, readinessBlocker } from "./checkout-preflight";

const base = {
  is_active: true,
  verification_status: "verified",
  consultation_fee_kobo: 1_500_000,
  paystack_subaccount_code: "ACCT_test",
};

describe("checkout preconditions", () => {
  it("passes a fully onboarded provider", () => {
    expect(readinessBlocker(evaluateCheckoutReadiness(base, 3))).toBeNull();
  });

  it("blocks an unverified provider", () => {
    expect(readinessBlocker(evaluateCheckoutReadiness({ ...base, verification_status: "pending" }, 3))?.key).toBe("verification");
  });

  it("blocks a deactivated provider", () => {
    expect(readinessBlocker(evaluateCheckoutReadiness({ ...base, is_active: false }, 3))?.key).toBe("active");
  });

  it("blocks a provider with no published availability", () => {
    expect(readinessBlocker(evaluateCheckoutReadiness(base, 0))?.key).toBe("availability");
  });

  it("blocks a provider whose session price is below the floor", () => {
    expect(readinessBlocker(evaluateCheckoutReadiness({ ...base, consultation_fee_kobo: 10_000 }, 3))?.key).toBe("fee");
  });

  it("blocks a provider without a payout subaccount", () => {
    expect(readinessBlocker(evaluateCheckoutReadiness({ ...base, paystack_subaccount_code: null }, 3))?.key).toBe("payout");
  });
});

const URL_ = process.env["VITE_SUPABASE_URL"] ?? process.env["SUPABASE_URL"];
const KEY =
  process.env["VITE_SUPABASE_PUBLISHABLE_KEY"] ??
  process.env["SUPABASE_PUBLISHABLE_KEY"] ??
  process.env["VITE_SUPABASE_ANON_KEY"];
const enabled = Boolean(URL_ && KEY);

async function rpc(fn: string, body: Record<string, unknown>) {
  const res = await fetch(`${URL_}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: { apikey: KEY as string, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return { status: res.status, text: await res.text() };
}

/** The failure we are hunting: the function exists but the caller can't run it. */
const missingExecute = (r: { text: string }) => /permission denied for function/i.test(r.text);
const missingFunction = (r: { text: string }) => /could not find the function|does not exist/i.test(r.text);

const NIL = "00000000-0000-0000-0000-000000000000";

describe.skipIf(!enabled)("Request & Pay path: database surface is callable", () => {
  it("patients can list the provider directory", async () => {
    const r = await rpc("list_provider_directory", {});
    expect(missingFunction(r)).toBe(false);
    expect(missingExecute(r)).toBe(false);
    expect(r.status).toBe(200);
  });

  it("booking RLS helper patient_belongs_to_user is deployed and executable", async () => {
    const r = await rpc("patient_belongs_to_user", { _patient_id: NIL, _user_id: NIL });
    expect(missingFunction(r)).toBe(false);
    expect(missingExecute(r)).toBe(false);
  });

  it("clinical RLS helper provider_cares_for_patient is deployed and executable", async () => {
    const r = await rpc("provider_cares_for_patient", { _patient_id: NIL, _provider_user_id: NIL });
    expect(missingFunction(r)).toBe(false);
    expect(missingExecute(r)).toBe(false);
  });

  it("consult RLS helper provider_owns_consult_booking is deployed and executable", async () => {
    const r = await rpc("provider_owns_consult_booking", { _booking_id: NIL, _provider_user_id: NIL, _patient_user_id: NIL });
    expect(missingFunction(r)).toBe(false);
    expect(missingExecute(r)).toBe(false);
  });

  it("anonymous callers still cannot create a booking", async () => {
    const res = await fetch(`${URL_}/rest/v1/bookings`, {
      method: "POST",
      headers: { apikey: KEY as string, "Content-Type": "application/json", Prefer: "return=representation" },
      body: JSON.stringify({ patient_id: NIL, provider_id: NIL, consent_agreed: true }),
    });
    expect(res.status).toBeGreaterThanOrEqual(400);
  });
});
