import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, XCircle, Loader2, CreditCard, RefreshCw, ShieldCheck } from "lucide-react";
import { getBookingPaymentStatus } from "@/lib/payment-status.functions";
import { initPaystackTransaction, verifyPaystackTransaction } from "@/lib/paystack.functions";
import { supabase } from "@/integrations/supabase/client";

// PUBLIC ROUTE — works for visitor, hospital-patient, hospital-visit
// NO _authenticated — Paystack callback must land here without login
export const Route = createFileRoute("/payment-success")({
  validateSearch: (search: Record<string, unknown>) => ({
    booking: typeof search.booking === "string" ? search.booking : undefined,
    reference: typeof search.reference === "string" ? search.reference : typeof search.trxref === "string" ? search.trxref : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Payment Status — D-Coramed" },
      { name: "description", content: "Track each step of your D-Coramed consultation payment and retry safely if something failed." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: PaymentStatus,
});

type Status = Awaited<ReturnType<typeof getBookingPaymentStatus>>;

const NGN = new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 });

function PaymentStatus() {
  const { booking: bookingId, reference: referenceFromUrl } = Route.useSearch();
  const navigate = useNavigate();
  const load = useServerFn(getBookingPaymentStatus);
  const initPaystack = useServerFn(initPaystackTransaction);
  const verify = useServerFn(verifyPaystackTransaction);

  const [state, setState] = useState<Status | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [verifyingRef, setVerifyingRef] = useState(false);

  const refresh = useCallback(async () => {
    if (!bookingId) { setLoading(false); return; }
    setLoading(true);
    try {
      const res = await load({ data: { bookingId } });
      setState(res);
      setError(null);
    } catch (e: any) {
      // For public visitors, getBookingPaymentStatus may fail if it requires auth.
      // We still show reference verification below, so don't block the page.
      setError(e?.message ?? "Could not load this payment");
    } finally {
      setLoading(false);
    }
  }, [bookingId]);

  useEffect(() => { refresh(); }, [refresh]);

  // NEW: If Paystack redirected with ?reference= (all 3 payer types),
  // verify it directly — even without bookingId or login.
  useEffect(() => {
    async function verifyFromUrl() {
      if (!referenceFromUrl) return;
      setVerifyingRef(true);
      try {
        const res = await verify({ data: { reference: referenceFromUrl } });
        if (res.paid) {
          toast.success("Payment confirmed.");
          // If verify returned a booking, refresh status for it
          if (bookingId) refresh();
        } else {
          toast.message(`Paystack reports: ${res.status}`);
        }
      } catch (e: any) {
        // Don't block — webhook + re-check button will still confirm
        console.warn("verifyFromUrl failed", e?.message);
      } finally {
        setVerifyingRef(false);
      }
    }
    verifyFromUrl();
  }, [referenceFromUrl]);

  async function recheck() {
    const ref = state?.booking.reference || referenceFromUrl;
    if (!ref) return refresh();
    setBusy(true);
    try {
      const res = await verify({ data: { reference: ref } });
      toast[res.paid ? "success" : "message"](res.paid ? "Payment confirmed." : `Paystack reports: ${res.status}`);
    } catch (e: any) {
      toast.error(e?.message ?? "Could not confirm payment with Paystack");
    } finally {
      setBusy(false);
      refresh();
    }
  }

  async function retry() {
    if (!state || !bookingId) return;
    setBusy(true);
    try {
      const fresh = await load({ data: { bookingId } });
      setState(fresh);
      if (fresh.paid) { toast.success("This booking is already paid — no retry needed."); return; }
      if (!fresh.canRetry) {
        toast.error(fresh.blocker?.detail ?? "Retry is not available for this booking.");
        return;
      }
      const { authorizationUrl } = await initPaystack({
        data: {
          bookingId,
          email: fresh.patientEmail ?? "",
          // FIXED: public callback — works for visitor + patient + hospital-visit
          callbackUrl: `${window.location.origin}/payment-success?booking=${bookingId}`,
        },
      });
      const { data: { user } } = await supabase.auth.getUser();
      await supabase.from("payment_attempts").insert({
        booking_id: bookingId,
        patient_user_id: user?.id ?? null,
        reference: `retry-${Date.now()}`,
        amount_kobo: fresh.booking.feeKobo ?? 0,
        status: "initialized",
      });
      window.location.href = authorizationUrl;
    } catch (e: any) {
      toast.error(e?.message ?? "Could not restart the payment");
      refresh();
    } finally {
      setBusy(false);
    }
  }

  const steps = buildSteps(state);

  return (
    <div className="premium-backdrop min-h-screen">
      <div className="mx-auto max-w-3xl p-6 space-y-6">
        <div className="glass-panel rounded-2xl p-6 flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-primary to-accent text-primary-foreground grid place-items-center shadow-clinical">
            <CreditCard className="h-6 w-6" />
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-[0.25em] text-accent font-semibold">Checkout</div>
            <h1 className="text-2xl md:text-3xl font-bold gradient-text">Payment status</h1>
          </div>
        </div>

        {/* NEW: Show reference from Paystack for ALL payers, even without bookingId */}
        {referenceFromUrl && (
          <Card className="glass-panel border-none">
            <CardContent className="p-6 space-y-1 text-sm">
              <div className="flex items-center gap-2 font-medium text-primary">
                {verifyingRef ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-5 w-5 text-accent" />}
                {verifyingRef ? "Verifying your payment with Paystack..." : "Payment received — verifying..."}
              </div>
              <div className="text-muted-foreground">Reference: <code className="text-xs">{referenceFromUrl}</code></div>
              <div className="text-muted-foreground">Your booking has been saved. The doctor / hospital will see it. Check email / SMS for confirmation.</div>
            </CardContent>
          </Card>
        )}

        {!bookingId && !referenceFromUrl ? (
          <Card className="glass-panel border-none">
            <CardContent className="p-6 text-sm text-muted-foreground">
              Open this page from an appointment to track its payment.{" "}
              <Link to="/appointments" className="text-accent underline">Go to appointments</Link>
            </CardContent>
          </Card>
        ) : loading ? (
          <Card className="glass-panel border-none"><CardContent className="p-6 text-sm text-muted-foreground">Loading payment steps…</CardContent></Card>
        ) : error && !referenceFromUrl ? (
          <Card className="glass-panel border-none">
            <CardContent className="p-6 space-y-3">
              <div className="text-sm text-destructive">{error}</div>
              <Button variant="outline" onClick={refresh}><RefreshCw className="h-4 w-4" /> Try again</Button>
            </CardContent>
          </Card>
        ) : state ? (
          <>
            <Card className="glass-panel border-none">
              <CardHeader className="flex-row items-center justify-between">
                <CardTitle className="text-primary text-lg">
                  Consultation with {state.provider.fullName}
                </CardTitle>
                <Badge variant={state.paid ? "default" : "secondary"}>
                  {state.paid ? "Paid" : state.booking.paymentStatus || "pending"}
                </Badge>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground space-y-1">
                <div>Amount: <strong className="text-primary">{NGN.format(Math.round((state.booking.feeKobo ?? 0) / 100))}</strong></div>
                {state.booking.reference && <div>Reference: <code className="text-xs">{state.booking.reference}</code></div>}
                {state.booking.scheduledAt && <div>Scheduled: {new Date(state.booking.scheduledAt).toLocaleString()}</div>}
              </CardContent>
            </Card>

            <Card className="glass-panel border-none">
              <CardHeader><CardTitle className="text-primary text-lg flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-accent" /> Steps</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                {steps.map((s) => (
                  <div key={s.key} className="flex items-start gap-3">
                    <StepIcon state={s.state} />
                    <div>
                      <div className="text-sm font-medium text-primary">{s.label}</div>
                      <div className="text-xs text-muted-foreground">{s.detail}</div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {state.attempts.length > 0 && (
              <Card className="glass-panel border-none">
                <CardHeader><CardTitle className="text-primary text-base">Attempt history</CardTitle></CardHeader>
                <CardContent className="space-y-2">
                  {state.attempts.map((a: any) => (
                    <div key={a.id} className="flex items-start justify-between gap-3 text-xs border-b border-border/50 pb-2 last:border-0">
                      <div>
                        <div className="font-medium text-primary">{a.status}</div>
                        {a.failure_reason && <div className="text-destructive">{a.failure_reason}</div>}
                        <code className="text-[10px] text-muted-foreground">{a.reference}</code>
                      </div>
                      <div className="text-muted-foreground whitespace-nowrap">{new Date(a.created_at).toLocaleString()}</div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            <div className="flex flex-wrap gap-3">
              <Button variant="outline" onClick={recheck} disabled={busy}>
                <RefreshCw className="h-4 w-4" /> Re-check with Paystack
              </Button>
              {state.paid ? (
                <Button className="btn-gradient" onClick={() => navigate({ to: "/appointments" })}>
                  Go to my appointments
                </Button>
              ) : (
                <Button className="btn-gradient" onClick={retry} disabled={busy || !state.canRetry}>
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <CreditCard className="h-4 w-4" />} Retry payment
                </Button>
              )}
            </div>
            {!state.paid && !state.canRetry && (
              <p className="text-xs text-muted-foreground">
                {state.isPatient
                  ? state.blocker?.detail ?? "Retry is unavailable right now."
                  : "Only the patient who booked can restart this payment."}
              </p>
            )}
          </>
        ) : null}

        {/* Public visitors have no /appointments — give them a home button */}
        <div className="flex flex-wrap gap-3">
          <Button variant="outline" asChild><Link to="/">Go Home</Link></Button>
          <Button variant="outline" asChild><Link to="/hospital-patients">My Bookings</Link></Button>
        </div>
      </div>
    </div>
  );
}

function StepIcon({ state }: { state: "done" | "failed" | "pending" }) {
  if (state === "done") return <CheckCircle2 className="h-5 w-5 text-accent shrink-0" />;
  if (state === "failed") return <XCircle className="h-5 w-5 text-destructive shrink-0" />;
  return <Loader2 className="h-5 w-5 text-muted-foreground shrink-0" />;
}

type Step = { key: string; label: string; detail: string; state: "done" | "failed" | "pending" };

function buildSteps(state: Status | null) {
  if (!state) return [] as Step[];
  const checks: Step[] = state.checks.map((c) => ({
    key: String(c.key),
    label: c.label,
    detail: c.detail,
    state: (c.ok ? "done" : "failed") as "done" | "failed" | "pending",
  }));
  const initialized = Boolean(state.booking.reference);
  const lastFailed = state.attempts.find((a: any) => a.status === "failed");
  checks.push({
    key: "init",
    label: "Paystack initialization",
    detail: initialized
      ? `Transaction opened with reference ${state.booking.reference}.`
      : "No Paystack transaction has been opened for this booking yet.",
    state: initialized ? "done" : lastFailed ? "failed" : "pending",
  });
  checks.push({
    key: "settled",
    label: "Payment confirmed",
    detail: state.paid
      ? "Payment received and split to the provider."
      : lastFailed?.failure_reason ?? "Waiting for Paystack to confirm this payment.",
    state: state.paid ? "done" : lastFailed ? "failed" : "pending",
  });
  return checks;
}
