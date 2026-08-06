/**
 * Server-only helpers behind the Go-Live readiness console.
 *
 * Everything here talks to Paystack or the service-role database directly and
 * must never be imported from client-reachable module scope.
 */
import { createHmac } from "crypto";
import { getPaystackSecret } from "@/lib/paystack-key";

export const WEBHOOK_PATH = "/api/public/paystack-webhook";

/** Public origin used for webhook self-tests and Paystack callbacks. */
export function publicOrigin(): string {
  const raw = process.env['PUBLIC_SITE_URL'] ?? "https://dcoramed.com";
  return raw.trim().replace(/\/+$/u, "");
}

export function webhookUrl(): string {
  return `${publicOrigin()}${WEBHOOK_PATH}`;
}

export type ProviderPayoutStatus = {
  id: string;
  fullName: string;
  email: string;
  providerType: string;
  verificationStatus: string;
  bankName: string | null;
  accountMasked: string | null;
  subaccountCode: string | null;
  subaccountLive: boolean | null;
  issue: string | null;
};

function maskAccount(n: string | null): string | null {
  if (!n) return null;
  return n.length < 4 ? "••••" : `••••${n.slice(-4)}`;
}

/** Confirms a subaccount code actually resolves on the live Paystack account. */
export async function subaccountExists(code: string): Promise<boolean | null> {
  const secret = getPaystackSecret();
  if (!secret) return null;
  try {
    const res = await fetch(`https://api.paystack.co/subaccount/${encodeURIComponent(code)}`, {
      headers: { Authorization: `Bearer ${secret}` },
    });
    if (res.status === 404 || res.status === 400) return false;
    if (!res.ok) return null;
    const json = (await res.json().catch(() => ({}))) as { status?: boolean; data?: { subaccount_code?: string } };
    return Boolean(json?.status && json.data?.subaccount_code);
  } catch {
    return null;
  }
}

/**
 * Keep a provider's Paystack subaccount aligned with the platform commission.
 *
 * Paystack's `percentage_charge` is the share the PLATFORM keeps when
 * receiving on behalf of the subaccount. Older subaccounts were created with
 * a stale value, which silently paid providers the wrong share. We re-sync it
 * right before every checkout so the split can never drift.
 */
export async function syncSubaccountShare(code: string, platformPercent: number): Promise<number | null> {
  const secret = getPaystackSecret();
  if (!secret) return null;
  const target = Math.max(0, Math.min(100, Math.round(platformPercent)));
  try {
    const res = await fetch(`https://api.paystack.co/subaccount/${encodeURIComponent(code)}`, {
      headers: { Authorization: `Bearer ${secret}` },
    });
    if (!res.ok) return null;
    const json = (await res.json().catch(() => ({}))) as { data?: { percentage_charge?: number } };
    const current = Number(json?.data?.percentage_charge);
    if (current === target) return current;
    const put = await fetch(`https://api.paystack.co/subaccount/${encodeURIComponent(code)}`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${secret}`, "Content-Type": "application/json" },
      body: JSON.stringify({ percentage_charge: target }),
    });
    return put.ok ? target : null;
  } catch {
    return null;
  }
}

/** Payout readiness for every provider, with live subaccount verification. */
export async function providerPayoutStatuses(limit = 40): Promise<ProviderPayoutStatus[]> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data } = await supabaseAdmin
    .from("providers")
    .select("id, full_name, email, provider_type, verification_status, bank_name, nuban_account_number, paystack_subaccount_code")
    .order("created_at", { ascending: false })
    .limit(limit);

  const rows = data ?? [];
  return Promise.all(
    rows.map(async (p) => {
      const live = p.paystack_subaccount_code ? await subaccountExists(p.paystack_subaccount_code) : null;
      let issue: string | null = null;
      if (!p.paystack_subaccount_code) issue = "No payout account — checkout is blocked for this provider.";
      else if (!p.nuban_account_number) issue = "Bank account details are missing.";
      else if (live === false) issue = "Subaccount code does not exist on the live Paystack account.";
      else if (live === null) issue = "Could not verify with Paystack right now.";
      if (p.verification_status !== "active" && !issue) issue = "Awaiting admin verification.";
      return {
        id: p.id,
        fullName: p.full_name,
        email: p.email,
        providerType: p.provider_type,
        verificationStatus: p.verification_status,
        bankName: p.bank_name,
        accountMasked: maskAccount(p.nuban_account_number),
        subaccountCode: p.paystack_subaccount_code,
        subaccountLive: live,
        issue,
      };
    }),
  );
}

/**
 * Posts a correctly signed synthetic event at our own public webhook URL and
 * then confirms the event landed in `webhook_events` — proving signature
 * verification, routing and persistence all work end to end.
 */
export async function runWebhookHealthCheck(): Promise<{
  ok: boolean;
  url: string;
  httpStatus: number | null;
  responseBody: string | null;
  persisted: boolean;
  eventId: string;
  latencyMs: number;
  error: string | null;
}> {
  const secret = getPaystackSecret();
  const url = webhookUrl();
  const eventId = `healthcheck-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const started = Date.now();

  if (!secret) {
    return { ok: false, url, httpStatus: null, responseBody: null, persisted: false, eventId, latencyMs: 0, error: "Paystack secret key is not configured." };
  }

  const payload = JSON.stringify({
    event: "healthcheck.ping",
    id: eventId,
    data: { reference: eventId, status: "healthcheck" },
  });
  const signature = createHmac("sha512", secret).update(payload).digest("hex");

  let httpStatus: number | null = null;
  let responseBody: string | null = null;
  let error: string | null = null;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-paystack-signature": signature },
      body: payload,
    });
    httpStatus = res.status;
    responseBody = (await res.text()).slice(0, 200);
  } catch (e) {
    error = e instanceof Error ? e.message : String(e);
  }

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: row } = await supabaseAdmin
    .from("webhook_events")
    .select("id")
    .eq("event_id", eventId)
    .maybeSingle();

  const persisted = Boolean(row);
  return {
    ok: httpStatus === 200 && persisted,
    url,
    httpStatus,
    responseBody,
    persisted,
    eventId,
    latencyMs: Date.now() - started,
    error,
  };
}
