import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

async function assertAdmin(context: { supabase: any; userId: string }) {
  const { data } = await context.supabase
    .from("user_roles").select("role")
    .eq("user_id", context.userId).eq("role", "platform_admin").maybeSingle();
  if (!data) throw new Error("Forbidden");
}

/** Aggregate Go-Live readiness: webhook, payout accounts, smoke tests. */
export const getGoLiveStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context as never);
    const { providerPayoutStatuses, webhookUrl } = await import("@/lib/go-live.server");
    const { getPaystackSecret } = await import("@/lib/paystack-key");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const secret = getPaystackSecret();
    const keyMode = secret ? (secret.startsWith("sk_live_") ? "live" : "test") : "missing";

    const since = new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString();
    const [{ data: recentEvents }, { data: lastHealth }, { data: smokeRows }, { data: openAlerts }, providers] =
      await Promise.all([
        supabaseAdmin.from("webhook_events")
          .select("event_id, event_type, processed_at, reference")
          .gte("processed_at", since).order("processed_at", { ascending: false }).limit(10),
        supabaseAdmin.from("webhook_events")
          .select("event_id, processed_at").eq("event_type", "healthcheck.ping")
          .order("processed_at", { ascending: false }).limit(1).maybeSingle(),
        supabaseAdmin.from("payment_audit_log")
          .select("id, booking_id, paystack_reference, event_type, new_status, amount_kobo, created_at, metadata")
          .eq("actor", "smoke_test").order("created_at", { ascending: false }).limit(5),
        supabaseAdmin.from("admin_alerts")
          .select("id, kind, severity, title, created_at, occurrences")
          .in("kind", ["paystack_webhook", "payment_failure"])
          .is("acknowledged_at", null).order("created_at", { ascending: false }).limit(10),
        providerPayoutStatuses(40),
      ]);

    const { count: paidCount } = await supabaseAdmin
      .from("payments").select("id", { count: "exact", head: true }).eq("status", "successful");

    return {
      webhook: {
        url: webhookUrl(),
        keyMode,
        lastHealthCheckAt: lastHealth?.processed_at ?? null,
        lastEventAt: recentEvents?.[0]?.processed_at ?? null,
        recentEvents: (recentEvents ?? []).map((e) => ({
          eventId: e.event_id, eventType: e.event_type, at: e.processed_at, reference: e.reference,
        })),
      },
      providers,
      payoutSummary: {
        total: providers.length,
        ready: providers.filter((p) => p.verificationStatus === "active" && p.subaccountLive === true).length,
        blocked: providers.filter((p) => p.issue).length,
      },
      smokeTests: smokeRows ?? [],
      successfulPayments: paidCount ?? 0,
      openAlerts: openAlerts ?? [],
    };
  });

/** Sends a signed synthetic event to our own webhook and confirms processing. */
export const runWebhookHealthCheckFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context as never);
    const { runWebhookHealthCheck } = await import("@/lib/go-live.server");
    const result = await runWebhookHealthCheck();
    if (!result.ok) {
      const { logAdminAlert } = await import("@/lib/admin-alerts.server");
      await logAdminAlert({
        kind: "paystack_webhook",
        severity: "critical",
        title: "Paystack webhook health check failed",
        message: result.error ?? `HTTP ${result.httpStatus ?? "?"} · persisted=${result.persisted}`,
        actorUserId: context.userId,
        fingerprint: "webhook-healthcheck-failed",
        context: { url: result.url, http_status: result.httpStatus, persisted: result.persisted, body: result.responseBody },
      });
    }
    return result;
  });

/** Re-verifies a single provider's payout subaccount against live Paystack. */
export const verifyProviderPayout = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ providerId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context as never);
    const { subaccountExists } = await import("@/lib/go-live.server");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: p } = await supabaseAdmin
      .from("providers").select("id, paystack_subaccount_code").eq("id", data.providerId).maybeSingle();
    if (!p) throw new Error("Provider not found");
    if (!p.paystack_subaccount_code) return { live: false, cleared: false, code: null };
    const live = await subaccountExists(p.paystack_subaccount_code);
    // A code that no longer resolves is worse than none: clearing it forces the
    // provider through payout setup again instead of failing at checkout.
    if (live === false) {
      await supabaseAdmin.from("providers").update({ paystack_subaccount_code: null }).eq("id", p.id);
      return { live: false, cleared: true, code: p.paystack_subaccount_code };
    }
    return { live, cleared: false, code: p.paystack_subaccount_code };
  });

/**
 * Production smoke test: creates a real booking against a chosen provider and
 * a real Paystack checkout so the full live money path can be exercised.
 */
export const startProductionSmokeTest = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ providerId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context as never);
    const { getPaystackSecret } = await import("@/lib/paystack-key");
    const { publicOrigin, subaccountExists } = await import("@/lib/go-live.server");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const secret = getPaystackSecret();
    if (!secret) throw new Error("Paystack is not configured.");

    const { data: prov } = await supabaseAdmin
      .from("providers").select("id, paystack_subaccount_code, consultation_fee_kobo, full_name")
      .eq("id", data.providerId).maybeSingle();
    if (!prov) throw new Error("Provider not found");
    if (!prov.paystack_subaccount_code) throw new Error("This provider has no payout account yet.");
    if ((await subaccountExists(prov.paystack_subaccount_code)) === false) {
      throw new Error("This provider's Paystack subaccount no longer exists. Ask them to redo payout setup.");
    }

    const { data: authUser } = await context.supabase.auth.getUser();
    const email = authUser?.user?.email ?? "enemari2023@gmail.com";

    // Reuse (or create) a patient record for the admin running the test.
    let { data: patient } = await supabaseAdmin
      .from("patients").select("id").eq("user_id", context.userId).maybeSingle();
    if (!patient) {
      const { data: created, error } = await supabaseAdmin
        .from("patients")
        .insert({ user_id: context.userId, email, full_name: "Platform Smoke Test" })
        .select("id").single();
      if (error) throw new Error(error.message);
      patient = created;
    }

    const { data: booking, error: bkErr } = await supabaseAdmin
      .from("bookings")
      .insert({
        patient_id: patient!.id,
        provider_id: prov.id,
        consent_agreed: true,
        // Overwritten server-side by the enforce_booking_amounts trigger.
        session_fee_kobo: 0,
        platform_commission_kobo: 0,
        provider_share_kobo: 0,
        status: "pending_payment",
        payment_status: "pending",
        reason: "Production smoke test",
        scheduled_at: new Date(Date.now() + 24 * 3600 * 1000).toISOString(),
      })
      .select("id, session_fee_kobo").single();
    if (bkErr) throw new Error(`Booking creation failed: ${bkErr.message}`);

    const reference = `SMOKE-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    const callbackUrl = `${publicOrigin()}/go-live?smoke=${reference}`;

    const res = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: { Authorization: `Bearer ${secret}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        email,
        amount: booking.session_fee_kobo,
        reference,
        callback_url: callbackUrl,
        metadata: { booking_id: booking.id, smoke_test: true },
        subaccount: prov.paystack_subaccount_code,
        bearer: "subaccount",
      }),
    });
    const json = (await res.json().catch(() => ({}))) as { status?: boolean; message?: string; data?: { authorization_url?: string } };
    if (!res.ok || !json?.data?.authorization_url) {
      throw new Error(json?.message || `Paystack init failed (${res.status})`);
    }

    await supabaseAdmin.from("payments").insert({
      booking_id: booking.id, patient_user_id: context.userId,
      paystack_reference: reference, amount_ngn: Math.round(booking.session_fee_kobo / 100), status: "pending",
      amount: booking.session_fee_kobo, method: "paystack",
    });
    await supabaseAdmin.from("bookings")
      .update({ paystack_reference: reference, payment_status: "pending" }).eq("id", booking.id);
    await supabaseAdmin.from("payment_audit_log").insert({
      booking_id: booking.id, paystack_reference: reference, event_type: "smoke_test_started",
      previous_status: null, new_status: "pending", amount_kobo: booking.session_fee_kobo,
      actor: "smoke_test", metadata: { provider: prov.full_name },
    });

    return {
      reference,
      bookingId: booking.id,
      amountKobo: booking.session_fee_kobo,
      authorizationUrl: json.data.authorization_url,
    };
  });

/** Confirms a smoke-test payment settled, the webhook fired, and booking activated. */
export const checkProductionSmokeTest = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ reference: z.string().min(4).max(80) }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context as never);
    const { getPaystackSecret } = await import("@/lib/paystack-key");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const secret = getPaystackSecret();
    if (!secret) throw new Error("Paystack is not configured.");

    const res = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(data.reference)}`, {
      headers: { Authorization: `Bearer ${secret}` },
    });
    const json = (await res.json().catch(() => ({}))) as {
      data?: { status?: string; amount?: number; channel?: string; paid_at?: string };
    };
    const paystackStatus = json.data?.status ?? "unknown";
    const capturedKobo = json.data?.amount ?? null;

    const { data: booking } = await supabaseAdmin
      .from("bookings").select("id, status, payment_status, session_fee_kobo")
      .eq("paystack_reference", data.reference).maybeSingle();
    const { data: webhookRow } = await supabaseAdmin
      .from("webhook_events").select("event_id, event_type, processed_at")
      .eq("reference", data.reference).order("processed_at", { ascending: false }).limit(1).maybeSingle();

    const amountMatches = capturedKobo == null || booking == null || capturedKobo >= booking.session_fee_kobo;

    if (paystackStatus === "success" && booking && !amountMatches) {
      const { logAdminAlert } = await import("@/lib/admin-alerts.server");
      await logAdminAlert({
        kind: "payment_failure",
        severity: "critical",
        title: "Smoke test captured amount mismatch",
        message: `Captured ${capturedKobo} kobo but booking fee is ${booking.session_fee_kobo} kobo.`,
        bookingId: booking.id,
        fingerprint: `amount-mismatch-${data.reference}`,
        context: { reference: data.reference, captured_kobo: capturedKobo, expected_kobo: booking.session_fee_kobo },
      });
    }

    if (paystackStatus === "success" && booking) {
      await supabaseAdmin.from("payment_audit_log").insert({
        booking_id: booking.id, paystack_reference: data.reference, event_type: "smoke_test_verified",
        previous_status: booking.payment_status, new_status: amountMatches ? "successful" : "amount_mismatch",
        amount_kobo: capturedKobo, actor: "smoke_test",
        metadata: { channel: json.data?.channel ?? null, paid_at: json.data?.paid_at ?? null },
      });
    }

    return {
      reference: data.reference,
      paystackStatus,
      capturedKobo,
      amountMatches,
      bookingStatus: booking?.status ?? null,
      bookingPaymentStatus: booking?.payment_status ?? null,
      expectedKobo: booking?.session_fee_kobo ?? null,
      webhookReceived: Boolean(webhookRow),
      webhookEventType: webhookRow?.event_type ?? null,
      webhookAt: webhookRow?.processed_at ?? null,
      settled: paystackStatus === "success" && Boolean(webhookRow) &&
        (booking?.payment_status === "successful" || booking?.payment_status === "paid"),
    };
  });
