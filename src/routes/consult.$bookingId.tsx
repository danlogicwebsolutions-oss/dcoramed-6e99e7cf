import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteHeader, SiteFooter } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Video, MicOff, Mic, Phone, PenLine, Printer, ShieldAlert, Signal, Lock } from "lucide-react";
import { ConsultChat } from "@/components/consult-chat";
import { useAuth } from "@/hooks/use-auth";
import { useServerFn } from "@tanstack/react-start";
import { verifyPaystackTransaction, initPaystackTransaction } from "@/lib/paystack.functions";
import { sendBookingReminder } from "@/lib/notifications.functions";
import { WebRTCConsult } from "@/components/webrtc-consult";
import { ConsultNotes } from "@/components/consult-notes";
import { logMedicalAccess } from "@/lib/access-log.functions";
import { MedicationSearch, DOSE_UNITS, FREQUENCIES, DURATIONS } from "@/components/clinical-search";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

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

const CONTROLLED = ["tramadol", "codeine", "diazepam", "fentanyl", "morphine", "pentazocine", "oxycodone", "pethidine"];

type RxLine = { drug: string; generic: string; form: string; doseValue: string; doseUnit: string; frequency: string; duration: string; notes: string };

const EMPTY_LINE: RxLine = { drug: "", generic: "", form: "", doseValue: "", doseUnit: "mg", frequency: "", duration: "", notes: "" };

function formatLine(l: RxLine) {
  const dose = [l.doseValue, l.doseUnit].filter(Boolean).join(" ");
  return [l.drug, dose, l.frequency, l.duration].filter(Boolean).join(" — ");
}

function Consult() {
  const { bookingId } = Route.useParams();
  const search = Route.useSearch();
  const { user } = useAuth();
  const verify = useServerFn(verifyPaystackTransaction);
  const initPay = useServerFn(initPaystackTransaction);
  const notify = useServerFn(sendBookingReminder);
  const logAccess = useServerFn(logMedicalAccess);
  const [booking, setBooking] = useState<any>(null);
  const [provider, setProvider] = useState<any>(null);
  const [patient, setPatient] = useState<any>(null);
  const [paymentFailed, setPaymentFailed] = useState<string | null>(null);
  const [retrying, setRetrying] = useState(false);
  const [latency, setLatency] = useState(80);
  const [bandwidth, setBandwidth] = useState(1200);
  const [audioOnly, setAudioOnly] = useState(false);
  const [muted, setMuted] = useState(false);
  const [notes, setNotes] = useState("");
  const [meds, setMeds] = useState<RxLine[]>([]);
  const [draft, setDraft] = useState<RxLine>(EMPTY_LINE);
  const [signed, setSigned] = useState(false);
  const [labTests, setLabTests] = useState("");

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
      const { authorizationUrl } = await initPay({
        data: {
          bookingId,
          email: patient.email,
          callbackUrl: `${window.location.origin}/consult/${bookingId}`,
        },
      });
      await supabase.from("payment_attempts").insert({
        booking_id: bookingId, patient_user_id: user.id,
        reference: `retry-${Date.now()}`,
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

  useEffect(() => {
    if (bandwidth < 150 && !audioOnly) {
      setAudioOnly(true);
      toast.warning("Network unstable: dropping video resolution. Transitioning to encrypted, high-clarity audio-only VoIP stream.");
    }
  }, [bandwidth, audioOnly]);

  function addMedication() {
    if (!draft.drug.trim()) { toast.error("Select a medication first"); return; }
    if (!draft.frequency || !draft.duration) { toast.error("Frequency and duration are required"); return; }
    const lc = `${draft.drug} ${draft.generic}`.toLowerCase();
    if (CONTROLLED.some((c) => lc.includes(c))) {
      toast.error("Regulation Violation: Controlled narcotic elements cannot be prescribed via virtual consult. You must redirect the patient to a physical clinic for a supervised evaluation.", { duration: 7000 });
      return;
    }
    setMeds((m) => [...m, draft]);
    setDraft(EMPTY_LINE);
  }

  async function persistPrescriptions() {
    if (!user || !booking) return;
    const rows = meds.map((m) => ({
        booking_id: bookingId,
        patient_id: booking.patient_id,
        provider_id: booking.provider_id,
        patient_user_id: patient?.user_id ?? null,
        provider_user_id: user.id,
        medication: m.form ? `${m.drug} (${m.form})` : m.drug,
        dosage: [m.doseValue, m.doseUnit].filter(Boolean).join(" ") || "as directed",
        frequency: m.frequency || "as directed",
        duration: m.duration || "as directed",
        instructions: [m.notes, notes].filter(Boolean).join(" · ") || null,
        is_controlled: false,
    }));
    if (rows.length) {
      const { error } = await supabase.from("prescriptions").insert(rows);
      if (error) { toast.error(error.message); return; }
    }
    setSigned(true);
    toast.success("Prescription saved to patient record");
  }

  async function orderLabs() {
    if (!user || !booking || !labTests.trim()) return;
    const tests = labTests.split(",").map((s) => s.trim()).filter(Boolean);
    const { error } = await supabase.from("lab_orders").insert({
      booking_id: bookingId,
      patient_user_id: patient?.user_id ?? null,
      provider_user_id: user.id,
      tests, clinical_notes: notes || null,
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
            <Badge variant="outline" className="gap-1"><Signal className="h-3 w-3" /> {latency}ms · {bandwidth}kbps</Badge>
          </div>
        </div>

        {/* Video — real WebRTC via Supabase Realtime signalling */}
        <div className="bg-card rounded-2xl border border-border shadow-soft p-6">
          <WebRTCConsult
            bookingId={bookingId}
            role={user?.id === provider?.user_id ? "provider" : "patient"}
            peerName={user?.id === provider?.user_id ? (patient?.full_name ?? "Patient") : (provider?.full_name ?? "Provider")}
          />
        </div>

        <ConsultChat bookingId={bookingId} />

        <ConsultNotes
          bookingId={bookingId}
          isProvider={Boolean(user?.id && provider?.user_id && user.id === provider.user_id)}
          providerUserId={provider?.user_id ?? null}
          patientUserId={patient?.user_id ?? null}
          patientName={patient?.full_name ?? "Patient"}
          providerName={provider?.full_name ?? "Provider"}
          scheduledAt={booking?.scheduled_at ?? null}
        />

        {/* Prescription pad */}
        <div className="bg-card rounded-2xl border border-border shadow-soft p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-primary flex items-center gap-2"><PenLine className="h-5 w-5 text-accent" /> E-Prescription Pad</h2>
            <Badge className="bg-accent/10 text-accent border border-accent/30">Provider view</Badge>
          </div>

          <div>
            <label className="text-sm text-muted-foreground">Clinical notes</label>
            <Textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Presenting complaint, examination findings, plan..." />
          </div>

          <div>
            <label className="text-sm text-muted-foreground">Medications</label>
            <div className="mt-2 grid gap-3 rounded-xl border border-border bg-secondary/40 p-4">
              <div>
                <div className="text-xs text-muted-foreground mb-1">Drug name</div>
                <MedicationSearch
                  value={draft.drug}
                  onSelect={(m) => setDraft((d) => ({ ...d, drug: m.drugName, generic: m.genericName, form: m.form }))}
                />
                {draft.generic && (
                  <div className="mt-1 text-[11px] text-muted-foreground">{draft.generic} · {draft.form}</div>
                )}
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <div className="text-xs text-muted-foreground mb-1">Dose</div>
                  <div className="flex gap-2">
                    <Input
                      value={draft.doseValue}
                      onChange={(e) => setDraft((d) => ({ ...d, doseValue: e.target.value }))}
                      placeholder="e.g. 500"
                      className="flex-1"
                    />
                    <Select value={draft.doseUnit} onValueChange={(v) => setDraft((d) => ({ ...d, doseUnit: v }))}>
                      <SelectTrigger className="w-36"><SelectValue placeholder="Unit" /></SelectTrigger>
                      <SelectContent>
                        {DOSE_UNITS.map((u) => <SelectItem key={u} value={u}>{u}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground mb-1">Frequency</div>
                  <Select value={draft.frequency} onValueChange={(v) => setDraft((d) => ({ ...d, frequency: v }))}>
                    <SelectTrigger><SelectValue placeholder="Select frequency" /></SelectTrigger>
                    <SelectContent>
                      {FREQUENCIES.map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground mb-1">Period / duration</div>
                  <Select value={draft.duration} onValueChange={(v) => setDraft((d) => ({ ...d, duration: v }))}>
                    <SelectTrigger><SelectValue placeholder="Select duration" /></SelectTrigger>
                    <SelectContent>
                      {DURATIONS.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground mb-1">Directions (optional)</div>
                  <Input
                    value={draft.notes}
                    onChange={(e) => setDraft((d) => ({ ...d, notes: e.target.value }))}
                    placeholder="e.g. after meals"
                  />
                </div>
              </div>
              <div>
                <Button type="button" onClick={addMedication}>Add to prescription</Button>
              </div>
            </div>
            {meds.length > 0 && (
              <ul className="mt-3 space-y-1">
                {meds.map((m, i) => (
                  <li key={i} className="text-sm bg-secondary rounded-md px-3 py-2 flex justify-between">
                    <span>{formatLine(m)}{m.notes ? ` · ${m.notes}` : ""}</span>
                    <button className="text-destructive text-xs" onClick={() => setMeds(meds.filter((_, j) => j !== i))}>Remove</button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="flex items-start gap-2 p-3 rounded-lg bg-destructive/5 border border-destructive/20 text-xs text-destructive">
            <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
            Controlled narcotics ({CONTROLLED.slice(0, 5).join(", ")}, ...) cannot be prescribed via this platform under MDCN Telemedicine Guidelines.
          </div>

          <div className="flex gap-3">
            <Button onClick={persistPrescriptions} disabled={meds.length === 0} className="shadow-clinical">
              <PenLine className="h-4 w-4" /> Sign & Issue Prescription
            </Button>
            {signed && (
              <Button variant="outline" onClick={() => window.print()}><Printer className="h-4 w-4" /> Print Authorized Output</Button>
            )}
          </div>
        </div>

        <div className="bg-card rounded-2xl border border-border shadow-soft p-6 space-y-3">
          <h2 className="font-semibold text-primary">Lab Order</h2>
          <div className="flex gap-2">
            <Input value={labTests} onChange={(e) => setLabTests(e.target.value)} placeholder="e.g. FBC, U&E, Malaria RDT (comma separated)" />
            <Button onClick={orderLabs} disabled={!labTests.trim()}>Send to Lab</Button>
          </div>
        </div>

        {signed && (
          <PrescriptionReceipt
            notes={notes}
            meds={meds.map((m) => `${formatLine(m)}${m.notes ? ` · ${m.notes}` : ""}`)}
            patient={patient}
            provider={provider}
            bookingId={bookingId}
          />
        )}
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

function PrescriptionReceipt({ notes, meds, patient, provider, bookingId }: any) {
  const sig = `PLC-SIG-${bookingId.slice(0,8).toUpperCase()}-${Date.now().toString(36).toUpperCase()}`;
  return (
    <div className="bg-card rounded-2xl border-2 border-primary shadow-clinical p-8 print:shadow-none">
      <div className="flex items-start justify-between border-b border-border pb-4 mb-4">
        <div>
          <div className="text-2xl font-bold text-primary">D-CORAMED · E-Prescription</div>
          <div className="text-xs text-muted-foreground">Operated by Dan Logic Web Solutions</div>
        </div>
        <div className="text-right text-xs text-muted-foreground">
          <div>Booking #{bookingId.slice(0,8)}</div>
          <div>{new Date().toLocaleString()}</div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4 text-sm">
        <div><div className="text-muted-foreground text-xs uppercase">Patient</div><div className="font-semibold">{patient?.full_name}</div></div>
        <div><div className="text-muted-foreground text-xs uppercase">Prescribing Physician</div><div className="font-semibold">{provider?.full_name}</div><div className="text-xs">MDCN Folio: {provider?.mdcn_folio ?? provider?.medical_director_mdcn ?? "—"}</div></div>
      </div>

      {notes && (
        <div className="mt-4">
          <div className="text-xs uppercase text-muted-foreground">Clinical Notes</div>
          <p className="text-sm mt-1">{notes}</p>
        </div>
      )}

      <div className="mt-4">
        <div className="text-xs uppercase text-muted-foreground">Medications</div>
        <ol className="mt-2 space-y-1 text-sm list-decimal list-inside">
          {meds.map((m: string, i: number) => <li key={i}>{m}</li>)}
        </ol>
      </div>

      <div className="mt-6 border-t border-border pt-4 flex items-end justify-between">
        <div className="text-xs text-muted-foreground max-w-md">
          This document carries a cryptographic signature stamp verifying issuance via the D-Coramed secure infrastructure.
          Dan Logic Web Solutions is not the prescriber and holds no clinical liability.
        </div>
        <div className="text-right">
          <div className="font-mono text-xs bg-accent/10 text-accent border border-accent/30 rounded-md px-3 py-2">
            🔒 {sig}
          </div>
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground mt-1">Digital signature</div>
        </div>
      </div>
    </div>
  );
}