import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteHeader, SiteFooter } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Mic, ShieldAlert, Signal, Lock } from "lucide-react";
import { ConsultChat } from "@/components/consult-chat";
import { useAuth } from "@/hooks/use-auth";
import { useServerFn } from "@tanstack/react-start";
import { verifyPaystackTransaction, initPaystackTransaction } from "@/lib/paystack.functions";
import { sendBookingReminder } from "@/lib/notifications.functions";
import { WebRTCConsult } from "@/components/webrtc-consult";
import { ConsultNotes } from "@/components/consult-notes";
import { logMedicalAccess } from "@/lib/access-log.functions";
import { ErxPad } from "@/components/erx-pad";
import { getConsultSessionState } from "@/lib/consult-session.functions";
import { BookingVitals } from "@/components/booking-vitals";
import { completeOnlineConsultation } from "@/lib/hospital-online-consultations.functions";

export const Route = createFileRoute("/consult/$bookingId")({
  head: () => ({
    meta: [
      { title: "Secure Consulting Room — D-Coramed" },
      { name: "description", content: "Encrypted peer-to-peer video consultation room with e-prescription pad, controlled-drug interceptor, and cryptographically signed prescription output." },
    ],
  }),
  validateSearch: (s: Record<string, unknown>) => ({ reference: typeof s.reference === "string" ? s.reference : undefined, trxref: typeof s.trxref === "string" ? s.trxref : undefined }),
  component: Consult,
});

function Consult() {
  const { bookingId } = Route.useParams();
  const search = Route.useSearch();
  const { user } = useAuth();
  const verify = useServerFn(verifyPaystackTransaction);
  const initPay = useServerFn(initPaystackTransaction);
  const notify = useServerFn(sendBookingReminder);
  const logAccess = useServerFn(logMedicalAccess);
  const getSessionState = useServerFn(getConsultSessionState);
  const completeConsult = useServerFn(completeOnlineConsultation);
  const [completing, setCompleting] = useState(false);
  async function finishConsultation() {
    setCompleting(true);
    try {
      await completeConsult({ data: { bookingId } });
      setBooking((b: any) => (b ? { ...b, status: "completed" } : b));
      toast.success("Consultation marked as completed");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not complete consultation");
    } finally { setCompleting(false); }
  }
  const [booking, setBooking] = useState<any>(null);
  const [provider, setProvider] = useState<any>(null);
  const [patient, setPatient] = useState<any>(null);
  const [paymentFailed, setPaymentFailed] = useState<string | null>(null);
  const [retrying, setRetrying] = useState(false);
  const [latency, setLatency] = useState(80);
  const [bandwidth, setBandwidth] = useState(1200);
  const [audioOnly, setAudioOnly] = useState(false);
  const [muted, setMuted] = useState(false);
  const [labTests, setLabTests] = useState("");
  const [remaining, setRemaining] = useState<number | null>(null);
  const [sessionEnded, setSessionEnded] = useState(false);
  const [endsAtMs, setEndsAtMs] = useState<number | null>(null);
  const [clockOffsetMs, setClockOffsetMs] = useState(0);

  useEffect(() => {
    const ref = search.reference || search.trxref;
    if (!ref) return;
    verify({ data: { reference: ref } }).then((r) => {
      if (r.paid) { toast.success("Payment confirmed"); setPaymentFailed(null); }
      else {
        setPaymentFailed(r.status ?? "not paid");
        toast.warning(`Payment status: ${r.status}. You can retry below.`);
      }
    }).catch(() => {});
  }, [search.reference, search.trxref]);

  async function retryPayment() {
    if (!booking || !patient?.email || !user) return;
    setRetrying(true);
    try {
      const { authorizationUrl, reference } = await initPay({
        data: {
          bookingId,
          email: patient.email,
          callbackUrl: `${window.location.origin}/consult/${bookingId}`,
        },
      });
      await supabase.from("payment_attempts").insert({
        booking_id: bookingId, patient_user_id: user.id,
        reference,
        amount_kobo: booking.session_fee_kobo ?? 0,
        status: "initialized",
      });
      window.location.href = authorizationUrl;
    } catch (e: any) {
      setRetrying(false);
      toast.error(e?.message ?? "Retry failed");
    }
  }

  useEffect(() => {
    (async () => {
      const { data: b } = await supabase.from("bookings").select("*").eq("id", bookingId).maybeSingle();
      setBooking(b);
      if (b) {
        const { data: pr } = await supabase.from("providers").select("*").eq("id", b.provider_id).maybeSingle();
        setProvider(pr);
        const { data: pt } = await supabase.from("patients").select("*").eq("id", b.patient_id).maybeSingle();
        setPatient(pt);
        // Fire the consult-starting reminder once; failures land in notification_log.
        notify({ data: { bookingId, kind: "consult_starting" } }).catch(() => {});
        logAccess({
          data: { resource: "consult_chat", bookingId, patientId: b.patient_id, purpose: "Entered secure consulting room" },
        }).catch(() => {});
      }
    })();
  }, [bookingId]);

  // Simulate network conditions
  useEffect(() => {
    const t = setInterval(() => {
      setLatency(50 + Math.round(Math.random() * 200));
      setBandwidth(100 + Math.round(Math.random() * 1500));
    }, 3500);
    return () => clearInterval(t);
  }, []);

  // The backend is the authoritative clock. Re-sync on mount, reconnect,
  // visibility changes, and periodically so refreshes and sleeping tabs cannot
  // reset or drift the paid consultation window.
  useEffect(() => {
    let cancelled = false;
    const sync = async () => {
      try {
        const state = await getSessionState({ data: { bookingId } });
        if (cancelled) return;
        setEndsAtMs(Date.parse(state.endsAt));
        setClockOffsetMs(Date.parse(state.serverNow) - Date.now());
        setRemaining(state.remainingSeconds);
        setSessionEnded(state.ended);
      } catch {
        // Keep the last authoritative state during a brief reconnect.
      }
    };
    void sync();
    const resync = setInterval(sync, 15_000);
    const onVisible = () => { if (document.visibilityState === "visible") void sync(); };
    window.addEventListener("online", sync);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      cancelled = true;
      clearInterval(resync);
      window.removeEventListener("online", sync);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [bookingId]);

  useEffect(() => {
    if (endsAtMs === null) return;
    const tick = () => {
      const ms = endsAtMs - (Date.now() + clockOffsetMs);
      setRemaining(Math.max(0, Math.floor(ms / 1000)));
      if (ms <= 0) setSessionEnded(true);
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [endsAtMs, clockOffsetMs]);

  useEffect(() => {
    if (sessionEnded) toast.info("This consultation window has ended.");
  }, [sessionEnded]);

  // One-shot warnings so neither party is surprised by the room closing.
  const [warned, setWarned] = useState<Record<number, boolean>>({});
  useEffect(() => {
    if (remaining === null || sessionEnded) return;
    for (const mark of [300, 120, 60]) {
      if (remaining <= mark && remaining > mark - 5 && !warned[mark]) {
        setWarned((w) => ({ ...w, [mark]: true }));
        toast.warning(`${mark / 60} minute${mark > 60 ? "s" : ""} left in this consultation.`);
      }
    }
  }, [remaining, sessionEnded, warned]);

  useEffect(() => {
    if (bandwidth < 150 && !audioOnly) {
      setAudioOnly(true);
      toast.warning("Network unstable: dropping video resolution. Transitioning to encrypted, high-clarity audio-only VoIP stream.");
    }
  }, [bandwidth, audioOnly]);

  async function orderLabs() {
    if (!user || !booking || !labTests.trim()) return;
    const tests = labTests.split(",").map((s) => s.trim()).filter(Boolean);
    const { error } = await supabase.from("lab_orders").insert({
      booking_id: bookingId,
      patient_user_id: patient?.user_id ?? null,
      provider_user_id: user.id,
      tests, clinical_notes: null,
    });
    if (error) toast.error(error.message);
    else { toast.success("Lab order sent"); setLabTests(""); }
  }

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-8 space-y-6">
        {paymentFailed && (
          <div className="rounded-2xl border-2 border-destructive/40 bg-destructive/5 p-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="font-semibold text-destructive flex items-center gap-2">
                <ShieldAlert className="h-4 w-4" /> Payment not confirmed
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                Paystack reported status: <strong>{paymentFailed}</strong>. Your consultation will unlock once payment succeeds.
              </div>
            </div>
            <Button onClick={retryPayment} disabled={retrying}>
              {retrying ? "Redirecting…" : "Retry payment"}
            </Button>
          </div>
        )}
        <div className="flex flex-wrap justify-between items-end gap-3">
          <div>
            <h1 className="text-3xl font-bold text-primary">Secure Consulting Room</h1>
            <p className="text-muted-foreground text-sm">Booking #{bookingId.slice(0,8)} · {patient?.full_name ?? "…"} ↔ {provider?.full_name ?? "…"}</p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="border-accent/40 text-accent gap-1"><Lock className="h-3 w-3" /> P2P TLS</Badge>
            {remaining !== null && (
              <Badge variant={sessionEnded ? "destructive" : remaining < 120 ? "destructive" : "outline"} className="gap-1">
                {sessionEnded
                  ? "Session ended"
                  : `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, "0")} left`}
              </Badge>
            )}
            <Badge variant="outline" className="gap-1"><Signal className="h-3 w-3" /> {latency}ms · {bandwidth}kbps</Badge>
          </div>
        </div>

        {/* Video — real WebRTC via Supabase Realtime signalling */}
        {endsAtMs !== null && remaining !== null && (
          <div
            className={`rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-3 ${
              sessionEnded
                ? "border-destructive/40 bg-destructive/5"
                : remaining <= 120
                  ? "border-destructive/40 bg-destructive/5"
                  : "border-accent/40 bg-accent/5"
            }`}
            aria-live="polite"
          >
            <div>
              <div className="text-sm font-semibold text-primary">
                {sessionEnded
                  ? "Room closed — consultation window has ended"
                  : `Consultation in progress · ${Math.floor(remaining / 60)}m ${String(remaining % 60).padStart(2, "0")}s remaining`}
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                {booking?.duration_minutes ?? 30}-minute session · closes automatically at{" "}
                {new Date(endsAtMs).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </div>
            </div>
            <div className="w-full sm:w-64">
              <div className="h-2 rounded-full bg-muted overflow-hidden">
                <div
                  className={`h-full transition-all duration-1000 ${sessionEnded || remaining <= 120 ? "bg-destructive" : "bg-accent"}`}
                  style={{
                    width: `${Math.max(0, Math.min(100, (remaining / (((booking?.duration_minutes ?? 30) * 60) || 1)) * 100))}%`,
                  }}
                />
              </div>
            </div>
          </div>
        )}

        <div className="bg-card rounded-2xl border border-border shadow-soft p-6">
          {sessionEnded ? (
            <div className="text-center py-10 space-y-2">
              <div className="font-semibold text-primary">Consultation window closed</div>
              <p className="text-sm text-muted-foreground">
                The {booking?.duration_minutes ?? 30}-minute session you booked has ended. Notes and prescriptions remain available below.
              </p>
            </div>
          ) : (
            <WebRTCConsult
              bookingId={bookingId}
              sessionOpen={!sessionEnded}
              role={user?.id === provider?.user_id ? "provider" : "patient"}
              peerName={user?.id === provider?.user_id ? (patient?.full_name ?? "Patient") : (provider?.full_name ?? "Provider")}
            />
          )}
        </div>

        {booking?.consultation_mode === "online" && user?.id && provider?.user_id === user.id && (
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4">
            <p className="text-sm text-muted-foreground">
              {booking.status === "completed" ? "This consultation is marked as completed." : "When the call is over, mark this consultation as completed."}
            </p>
            {booking.status !== "completed" && (
              <Button onClick={() => void finishConsultation()} disabled={completing}>
                {completing ? "Completing…" : "End & complete consultation"}
              </Button>
            )}
          </div>
        )}

        <ConsultChat bookingId={bookingId} />

        {booking && (
          <BookingVitals
            bookingId={bookingId}
            patientId={booking.patient_id ?? null}
            hasAssignedNurse={Boolean(booking.nurse_provider_id)}
          />
        )}

        <ConsultNotes
          bookingId={bookingId}
          isProvider={Boolean(user?.id && provider?.user_id && user.id === provider.user_id)}
          providerUserId={provider?.user_id ?? null}
          patientUserId={patient?.user_id ?? null}
          patientName={patient?.full_name ?? "Patient"}
          providerName={provider?.full_name ?? "Provider"}
          scheduledAt={booking?.scheduled_at ?? null}
        />

        <ErxPad
          bookingId={bookingId}
          booking={booking}
          patient={patient}
          provider={provider}
          providerUserId={provider?.user_id ?? null}
          currentUserId={user?.id ?? null}
          isProvider={Boolean(user?.id && provider?.user_id && user.id === provider.user_id)}
        />

        <div className="bg-card rounded-2xl border border-border shadow-soft p-6 space-y-3">
          <h2 className="font-semibold text-primary">Lab Order</h2>
          <div className="flex gap-2">
            <Input value={labTests} onChange={(e) => setLabTests(e.target.value)} placeholder="e.g. FBC, U&E, Malaria RDT (comma separated)" />
            <Button onClick={orderLabs} disabled={!labTests.trim()}>Send to Lab</Button>
          </div>
        </div>

      </main>
      <SiteFooter />
    </div>
  );
}

function VideoTile({ label, name, audioOnly }: { label: string; name: string; audioOnly: boolean }) {
  return (
    <div className="relative aspect-video rounded-2xl overflow-hidden bg-primary text-primary-foreground shadow-clinical">
      <div className="absolute inset-0 gradient-hero-bg opacity-90" />
      <div className="relative h-full w-full flex flex-col items-center justify-center gap-2">
        {audioOnly ? (
          <>
            <div className="h-20 w-20 rounded-full bg-white/10 flex items-center justify-center backdrop-blur">
              <Mic className="h-10 w-10" />
            </div>
            <div className="text-sm opacity-80">Audio-only stream (encrypted)</div>
          </>
        ) : (
          <>
            <div className="h-20 w-20 rounded-full bg-white/10 flex items-center justify-center text-2xl font-bold backdrop-blur">
              {name.split(" ").map(s => s[0]).slice(0,2).join("")}
            </div>
            <div className="text-sm opacity-80">Live video</div>
          </>
        )}
      </div>
      <div className="absolute top-3 left-3 text-xs px-2 py-1 rounded-md bg-black/40">{label}</div>
      <div className="absolute bottom-3 right-3 text-xs px-2 py-1 rounded-md bg-black/40">{name}</div>
    </div>
  );
}
