import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useAuth } from "@/hooks/use-auth";
import { PageShell } from "@/components/page-shell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PaymentAlertBanner } from "@/components/payment-alert-banner";
import { toast } from "sonner";
import {
  getGoLiveStatus, runWebhookHealthCheckFn, verifyProviderPayout,
  startProductionSmokeTest, checkProductionSmokeTest,
} from "@/lib/go-live.functions";
import { Rocket, Webhook, Wallet, FlaskConical, CheckCircle2, XCircle, RefreshCw, ExternalLink } from "lucide-react";

export const Route = createFileRoute("/_authenticated/go-live")({
  head: () => ({
    meta: [
      { title: "Go-Live Readiness — D-Coramed" },
      { name: "description", content: "Webhook health, doctor payout verification and live payment smoke tests before D-Coramed goes live." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: GoLive,
});

type Status = Awaited<ReturnType<typeof getGoLiveStatus>>;
type Health = Awaited<ReturnType<typeof runWebhookHealthCheckFn>>;
type SmokeCheck = Awaited<ReturnType<typeof checkProductionSmokeTest>>;

function Dot({ ok }: { ok: boolean | null }) {
  if (ok === null) return <span className="inline-block h-2.5 w-2.5 rounded-full bg-muted-foreground/50" />;
  return ok
    ? <CheckCircle2 className="h-4 w-4 text-accent" />
    : <XCircle className="h-4 w-4 text-destructive" />;
}

function GoLive() {
  const { primaryRole, loading: authLoading } = useAuth();
  const nav = useNavigate();
  const fetchStatus = useServerFn(getGoLiveStatus);
  const healthCheck = useServerFn(runWebhookHealthCheckFn);
  const verifyPayout = useServerFn(verifyProviderPayout);
  const startSmoke = useServerFn(startProductionSmokeTest);
  const checkSmoke = useServerFn(checkProductionSmokeTest);

  const [status, setStatus] = useState<Status | null>(null);
  const [health, setHealth] = useState<Health | null>(null);
  const [smoke, setSmoke] = useState<SmokeCheck | null>(null);
  const [reference, setReference] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && primaryRole !== "platform_admin") nav({ to: "/dashboard", replace: true });
  }, [authLoading, primaryRole, nav]);

  const load = useCallback(async () => {
    try { setStatus(await fetchStatus({})); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Could not load readiness status"); }
  }, [fetchStatus]);

  useEffect(() => {
    void load();
    const url = new URL(window.location.href);
    const ref = url.searchParams.get("smoke");
    if (ref) setReference(ref);
  }, [load]);

  async function onHealthCheck() {
    setBusy("health");
    try {
      const r = await healthCheck({});
      setHealth(r);
      r.ok ? toast.success("Signed test event received and processed") : toast.error("Webhook health check failed");
      await load();
    } catch (e) { toast.error(e instanceof Error ? e.message : "Health check failed"); }
    finally { setBusy(null); }
  }

  async function onVerify(providerId: string) {
    setBusy(providerId);
    try {
      const r = await verifyProviderPayout({ data: { providerId } });
      toast[r.live ? "success" : "error"](
        r.live ? "Subaccount verified on live Paystack" : r.cleared ? "Invalid code cleared — provider must redo payout setup" : "No valid payout account",
      );
      await load();
    } catch (e) { toast.error(e instanceof Error ? e.message : "Verification failed"); }
    finally { setBusy(null); }
  }

  async function onStartSmoke(providerId: string) {
    setBusy("smoke");
    try {
      const r = await startSmoke({ data: { providerId } });
      setReference(r.reference);
      window.open(r.authorizationUrl, "_blank", "noopener");
      toast.success(`Live checkout opened for ₦${(r.amountKobo / 100).toLocaleString()}`);
    } catch (e) { toast.error(e instanceof Error ? e.message : "Could not start smoke test"); }
    finally { setBusy(null); }
  }

  async function onCheckSmoke() {
    if (!reference) return;
    setBusy("check");
    try {
      const r = await checkSmoke({ data: { reference } });
      setSmoke(r);
      r.settled ? toast.success("Payment settled and booking activated") : toast.message("Smoke test not settled yet");
      await load();
    } catch (e) { toast.error(e instanceof Error ? e.message : "Could not check smoke test"); }
    finally { setBusy(null); }
  }

  const readyProviders = status?.providers.filter((p) => p.subaccountLive === true && p.verificationStatus === "active") ?? [];
  const webhookOk = health ? health.ok : Boolean(status?.webhook.lastEventAt);

  return (
    <PageShell title="Go-Live Readiness" description="Webhook health, payout verification and live payment smoke tests.">
      <PaymentAlertBanner />

      <div className="mb-6 flex items-center gap-3">
        <Rocket className="h-6 w-6 text-accent" />
        <div className="flex-1">
          <p className="text-sm text-muted-foreground">
            Paystack key mode:{" "}
            <Badge variant={status?.webhook.keyMode === "live" ? "default" : "outline"}>{status?.webhook.keyMode ?? "…"}</Badge>
            {" · "}Successful payments: {status?.successfulPayments ?? 0}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => void load()}>
          <RefreshCw className="mr-2 h-4 w-4" />Refresh
        </Button>
      </div>

      {/* Webhook */}
      <section className="glass-panel mb-6 rounded-2xl p-5">
        <div className="mb-3 flex items-center gap-2">
          <Webhook className="h-5 w-5 text-accent" />
          <h2 className="font-semibold text-primary">Webhook status</h2>
          <span className="ml-auto"><Dot ok={webhookOk} /></span>
        </div>
        <p className="break-all text-xs text-muted-foreground">Endpoint: {status?.webhook.url}</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Last event: {status?.webhook.lastEventAt ? new Date(status.webhook.lastEventAt).toLocaleString() : "none yet"}
          {" · "}Last health check: {status?.webhook.lastHealthCheckAt ? new Date(status.webhook.lastHealthCheckAt).toLocaleString() : "never"}
        </p>
        <Button className="mt-3" size="sm" disabled={busy === "health"} onClick={() => void onHealthCheck()}>
          {busy === "health" ? "Sending signed test event…" : "Run webhook health check"}
        </Button>
        {health && (
          <ul className="mt-3 space-y-1 text-xs">
            <li className="flex items-center gap-2"><Dot ok={health.httpStatus === 200} /> Signed event accepted (HTTP {health.httpStatus ?? "—"})</li>
            <li className="flex items-center gap-2"><Dot ok={health.persisted} /> Event recorded and processed</li>
            <li className="text-muted-foreground">Round trip: {health.latencyMs} ms · id {health.eventId}</li>
            {health.error && <li className="text-destructive">{health.error}</li>}
          </ul>
        )}
        {status && status.webhook.recentEvents.length > 0 && (
          <div className="mt-3 text-xs text-muted-foreground">
            <p className="mb-1 font-medium text-foreground">Recent signed events</p>
            {status.webhook.recentEvents.map((e) => (
              <div key={e.eventId} className="truncate">{new Date(e.at).toLocaleString()} — {e.eventType}{e.reference ? ` (${e.reference})` : ""}</div>
            ))}
          </div>
        )}
      </section>

      {/* Payout */}
      <section className="glass-panel mb-6 rounded-2xl p-5">
        <div className="mb-3 flex items-center gap-2">
          <Wallet className="h-5 w-5 text-accent" />
          <h2 className="font-semibold text-primary">Doctor payout setup</h2>
          <Badge variant="outline" className="ml-auto">
            {status?.payoutSummary.ready ?? 0} ready · {status?.payoutSummary.blocked ?? 0} blocked
          </Badge>
        </div>
        <ul className="space-y-2">
          {(status?.providers ?? []).map((p) => (
            <li key={p.id} className="flex items-start gap-3 rounded-lg border border-border/60 p-3">
              <Dot ok={p.issue ? false : true} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-foreground">{p.fullName} <span className="text-xs text-muted-foreground">({p.providerType})</span></p>
                <p className="truncate text-xs text-muted-foreground">
                  {p.bankName ?? "No bank"} {p.accountMasked ?? ""} · {p.subaccountCode ?? "no subaccount"} · {p.verificationStatus}
                </p>
                {p.issue && <p className="text-xs text-destructive">{p.issue}</p>}
              </div>
              <Button size="sm" variant="outline" disabled={busy === p.id} onClick={() => void onVerify(p.id)}>Verify</Button>
            </li>
          ))}
          {status && status.providers.length === 0 && <li className="text-sm text-muted-foreground">No providers yet.</li>}
        </ul>
      </section>

      {/* Smoke test */}
      <section className="glass-panel rounded-2xl p-5">
        <div className="mb-3 flex items-center gap-2">
          <FlaskConical className="h-5 w-5 text-accent" />
          <h2 className="font-semibold text-primary">Live payment smoke test</h2>
        </div>
        <p className="text-xs text-muted-foreground">
          Creates a real booking with a verified doctor and opens a real Paystack checkout at that doctor's fee.
          Pay it, then confirm settlement here. Refund from Paystack afterwards if needed.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {readyProviders.map((p) => (
            <Button key={p.id} size="sm" variant="outline" disabled={busy === "smoke"} onClick={() => void onStartSmoke(p.id)}>
              Test with {p.fullName}
              <ExternalLink className="ml-2 h-3.5 w-3.5" />
            </Button>
          ))}
          {readyProviders.length === 0 && <p className="text-sm text-muted-foreground">No provider has a verified payout account yet.</p>}
        </div>
        {reference && (
          <div className="mt-4 rounded-lg border border-border/60 p-3">
            <p className="text-xs text-muted-foreground">Reference: {reference}</p>
            <Button className="mt-2" size="sm" disabled={busy === "check"} onClick={() => void onCheckSmoke()}>
              {busy === "check" ? "Checking…" : "Verify settlement"}
            </Button>
            {smoke && (
              <ul className="mt-3 space-y-1 text-xs">
                <li className="flex items-center gap-2"><Dot ok={smoke.paystackStatus === "success"} /> Paystack charge: {smoke.paystackStatus}</li>
                <li className="flex items-center gap-2"><Dot ok={smoke.webhookReceived} /> Signed webhook received {smoke.webhookEventType ? `(${smoke.webhookEventType})` : ""}</li>
                <li className="flex items-center gap-2"><Dot ok={smoke.amountMatches} /> Captured {smoke.capturedKobo ?? "—"} kobo vs fee {smoke.expectedKobo ?? "—"} kobo</li>
                <li className="flex items-center gap-2"><Dot ok={smoke.settled} /> Booking {smoke.bookingStatus ?? "—"} / payment {smoke.bookingPaymentStatus ?? "—"}</li>
              </ul>
            )}
          </div>
        )}
        {status && status.smokeTests.length > 0 && (
          <div className="mt-4 text-xs text-muted-foreground">
            <p className="mb-1 font-medium text-foreground">Previous smoke tests</p>
            {status.smokeTests.map((s: any) => (
              <div key={s.id} className="truncate">
                {new Date(s.created_at).toLocaleString()} — {s.event_type} → {s.new_status} ({s.paystack_reference})
              </div>
            ))}
          </div>
        )}
      </section>
    </PageShell>
  );
}
