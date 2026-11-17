import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { SiteHeader, SiteFooter } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { CreditCard, Lock, ShieldCheck, Zap } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";
import { useAuth } from "@/hooks/use-auth";
import { initPaystackTransaction } from "@/lib/paystack.functions";
import { sendBookingReminder } from "@/lib/notifications.functions";
import { getOrCreatePatient } from "@/lib/patient-record.functions";
import { createGuestBooking, getProviderDaySlots, listBookableNurses, listBookableProviders } from "@/lib/guest-booking.functions";
import { useServerFn } from "@tanstack/react-start";

export const Route = createFileRoute("/booking")({
  validateSearch: (search: Record<string, unknown>): { provider?: string; hospital?: string } => ({
    provider: typeof search.provider === "string" ? search.provider : undefined,
    hospital: typeof search.hospital === "string" ? search.hospital : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Book a Consultation — D-Coramed" },
      { name: "description", content: "Schedule an online consultation with a verified Nigerian doctor. Transparent pricing and secure payment." },
      { property: "og:title", content: "Book a Consultation — D-Coramed" },
      { property: "og:description", content: "Schedule an online consultation with a verified Nigerian doctor. Transparent pricing and secure payment." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://www.dcoramed.com/booking" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Book a Consultation — D-Coramed" },
      { name: "twitter:description", content: "Schedule an online consultation with a verified Nigerian doctor. Transparent pricing and secure payment." },
    ],
    links: [{ rel: "canonical", href: "https://www.dcoramed.com/booking" }],
  }),
  component: Booking,
});

const NGN = new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 });

function Booking() {
  const { provider: providerFromLink, hospital: hospitalFromLink } = Route.useSearch();
  const [commissionPct, setCommissionPct] = useState(20);
  const [providers, setProviders] = useState<any[]>([]);
  const [selectedProvider, setSelectedProvider] = useState<string>(providerFromLink ?? "");
  const [patient, setPatient] = useState({ full_name: "", email: "", phone: "" });
  const [consentOpen, setConsentOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [mode, setMode] = useState<"online" | "physical">("online");
  const [date, setDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [availability, setAvailability] = useState<any[]>([]);
  const [taken, setTaken] = useState<Set<string>>(new Set());
  const [slot, setSlot] = useState<string>("");
  const { user, profile } = useAuth();
  const [quickPn, setQuickPn] = useState("");
  const [quickBusy, setQuickBusy] = useState(false);

  const [nurses, setNurses] = useState<{ id: string; fullName: string; specialty: string; feeKobo: number }[]>([]);
  const [selectedNurse, setSelectedNurse] = useState<string>("");

  const activeProvider = providers.find((p) => p.id === selectedProvider);
  const fee = activeProvider ? Math.round((activeProvider.consultation_fee_kobo ?? 1500000) / 100) : 0;
  const activeNurse = nurses.find((n) => n.id === selectedNurse);
  const nurseFee = activeNurse ? Math.round(activeNurse.feeKobo / 100) : 0;
  const total = fee + nurseFee;

  useEffect(() => {
    if (user) {
      setPatient((p) => ({
        full_name: p.full_name || profile?.full_name || "",
        email: p.email || user.email || "",
        phone: p.phone || profile?.phone || "",
      }));
    }
  }, [user?.id, profile?.full_name]);

  useEffect(() => {
    (async () => {
      const { data: settings } = await supabase.from("system_settings").select("platform_commission_percent").limit(1).maybeSingle();
      if (settings) setCommissionPct(settings.platform_commission_percent);
      // Public server fn: works for signed-out visitors too.
      const [provs, nrs] = await Promise.all([listBookableProviders(), listBookableNurses()]);
      setProviders(
        (provs ?? []).map((p) => ({
          id: p.id,
          full_name: p.fullName,
          provider_type: p.providerType,
          account_role: p.accountRole,
          specialty: p.specialty,
          consultation_fee_kobo: p.feeKobo,
          bookable: p.bookable,
          hospitalId: (p as any).hospitalId ?? null,
        })),
      );
      setNurses(nrs ?? []);
      // Hospital booking: auto-select first bookable provider from that hospital
      if (hospitalFromLink && !providerFromLink) {
        const list = (provs ?? []) as any[];
        const match = list.find((x: any) => x.hospitalId === hospitalFromLink || x.hospital_id === hospitalFromLink);
        if (match) setSelectedProvider(match.id);
      }
    })();
  }, []);

  useEffect(() => {
    if (!selectedProvider) { setAvailability([]); setTaken(new Set()); return; }
    let cancelled = false;
    (async () => {
      try {
        // Public server fn: availability + taken slots for signed-out visitors too.
        const res = await getProviderDaySlots({ data: { providerId: selectedProvider, date } });
        if (cancelled) return;
        setAvailability(res?.availability ?? []);
        setTaken(new Set((res?.taken ?? []) as string[]));
      } catch {
        if (cancelled) return;
        setAvailability([]);
        setTaken(new Set());
      }
      setSlot("");
    })();
    return () => { cancelled = true; };
  }, [selectedProvider, date]);


  const slots = buildSlots(date, availability, taken);
  const slotMinutes = slots.find((s) => s.iso === slot)?.minutes ?? 30;

  const commission = Math.round(fee * (commissionPct / 100));
  const payout = fee - commission;

  async function quickBookByProfile() {
    const pn = quickPn.trim().toUpperCase();
    if (!pn) return toast.error("Enter your profile number, e.g. DCM-001234");
    if (!user) return toast.error("Please sign in first to use quick booking.");
    setQuickBusy(true);
    const { data: prof } = await supabase.from("profiles").select("id,full_name,phone,profile_number").eq("profile_number", pn).maybeSingle();
    setQuickBusy(false);
    if (!prof) return toast.error("No profile found for that number.");
    if (prof.id !== user.id) return toast.error("That profile number belongs to a different account.");
    setPatient({ full_name: prof.full_name ?? "", email: user.email ?? "", phone: prof.phone ?? "" });
    toast.success(`Profile ${prof.profile_number} loaded — pick a provider to continue.`);
  }

  return (
    <div className="min-h-screen premium-backdrop">
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-4 py-10 space-y-8">
        <div className="text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-accent/40 bg-white/60 backdrop-blur px-3 py-1 text-[11px] uppercase tracking-widest text-primary/80 shadow-soft">
            <ShieldCheck className="h-3 w-3" /> Verified providers · Split-payment secure
          </div>
          <h1 className="mt-4 text-5xl md:text-6xl font-bold tracking-tight gradient-text">Book your consultation</h1>
          <p className="text-muted-foreground mt-3 text-lg">Transparent, real-time pricing. NDPA-compliant. MDCN-verified providers only.</p>
          {profile?.profile_number && (
            <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-accent/10 text-accent text-xs px-3 py-1">
              <ShieldCheck className="h-3 w-3" /> Your profile number: <strong>{profile.profile_number}</strong>
            </div>
          )}
        </div>

        <div className="glass-panel rounded-3xl p-6 flex flex-col md:flex-row md:items-end gap-3">
          <div className="flex-1">
            <Label htmlFor="quick-profile-number" className="text-primary font-semibold flex items-center gap-2"><Zap className="h-4 w-4" /> Quick consultation by profile number</Label>
            <p className="text-xs text-muted-foreground mt-1">Enter your D-Coramed profile number to pre-fill your details and drop into a doctor's waiting room instantly.</p>
            <Input id="quick-profile-number" name="profile_number" value={quickPn} onChange={(e) => setQuickPn(e.target.value)} placeholder="DCM-001234" className="mt-2 uppercase bg-white/70" />
          </div>
          <Button onClick={quickBookByProfile} disabled={quickBusy} className="btn-gradient rounded-xl">
            {quickBusy ? "Loading…" : "Load my profile"}
          </Button>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="glass-panel rounded-3xl p-6 space-y-5">
            <h2 className="font-semibold text-primary">Patient details</h2>
            <div>
              <Label htmlFor="patient-full-name">Full Name</Label>
              <Input id="patient-full-name" name="full_name" autoComplete="name" value={patient.full_name} onChange={(e) => setPatient({ ...patient, full_name: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="patient-email">Email</Label>
              <Input id="patient-email" name="email" type="email" autoComplete="email" value={patient.email} onChange={(e) => setPatient({ ...patient, email: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="patient-phone">Phone</Label>
              <Input id="patient-phone" name="phone" type="tel" autoComplete="tel" value={patient.phone} onChange={(e) => setPatient({ ...patient, phone: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="provider-select">Choose a verified provider</Label>
              <Select value={selectedProvider} onValueChange={setSelectedProvider}>
                <SelectTrigger id="provider-select" aria-label="Choose a verified provider"><SelectValue placeholder={providers.length ? "Select a provider" : "No active providers yet — approve one in Admin Console"} /></SelectTrigger>
                <SelectContent>
                  {providers.map((p) => (
                    <SelectItem key={p.id} value={p.id} disabled={p.bookable === false}>
                      {p.full_name} · {p.specialty || (p.provider_type === "independent_doctor" ? "Doctor" : "Hospital")} · {NGN.format(Math.round((p.consultation_fee_kobo ?? 1500000)/100))}
                      {p.bookable === false ? " · hours not published yet" : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="nurse-select">Add a nurse for vitals (optional)</Label>
              <Select value={selectedNurse || "none"} onValueChange={(v) => setSelectedNurse(v === "none" ? "" : v)}>
                <SelectTrigger id="nurse-select" aria-label="Add a nurse for vitals">
                  <SelectValue placeholder="No nurse" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No nurse</SelectItem>
                  {nurses.map((n) => (
                    <SelectItem key={n.id} value={n.id}>
                      {n.fullName} · {n.specialty} · {NGN.format(Math.round(n.feeKobo / 100))}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Visit type</Label>
              <div className="mt-1 grid grid-cols-2 gap-2" role="radiogroup" aria-label="Visit type">
                {([["physical", "Physical In-Person Visit"], ["online", "Online Virtual Consultation"]] as const).map(([v, l]) => (
                  <Button key={v} type="button" role="radio" aria-checked={mode === v} variant={mode === v ? "default" : "outline"} onClick={() => setMode(v)}>{l}</Button>
                ))}
              </div>
            </div>
            <div>
              <Label htmlFor="consult-reason">Reason for consult</Label>
              <Input id="consult-reason" name="reason" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. persistent cough, follow-up" />
            </div>
            <div>
              <Label htmlFor="consult-date">Date</Label>
              <Input id="consult-date" name="date" type="date" value={date} min={new Date().toISOString().slice(0,10)} onChange={(e) => setDate(e.target.value)} />
            </div>
            {selectedProvider && (
              <div>
                <div id="slots-label" className="text-sm font-medium">Available time slots</div>
                {slots.length === 0 ? (
                  <div className="text-xs text-muted-foreground mt-1">No availability on this day. Try another date.</div>
                ) : (
                  <div role="group" aria-labelledby="slots-label" className="grid grid-cols-4 gap-2 mt-1">
                    {slots.map((s) => (
                      <Button key={s.iso} type="button" size="sm" variant={slot === s.iso ? "default" : "outline"}
                              disabled={s.taken} onClick={() => setSlot(s.iso)}
                              aria-pressed={slot === s.iso}
                              aria-label={`Book the ${s.label} slot`}
                              className="h-8 text-xs">
                        {s.label}
                      </Button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="glass-panel rounded-3xl p-6">
            <h2 className="font-semibold text-primary">Provider consultation fee</h2>
            {!activeProvider ? (
              <div className="mt-8 text-center text-sm text-muted-foreground py-10 border-2 border-dashed border-border rounded-xl">
                Select a verified provider to see their consultation fee.
              </div>
            ) : (
              <div className="mt-6">
                <div className="text-center">
                  <div className="text-[11px] uppercase tracking-widest text-muted-foreground">Fee set by {activeProvider.full_name}</div>
                  <div className="text-4xl font-bold text-primary mt-1">{NGN.format(fee)}</div>
                </div>
                <div className="mt-6 space-y-2 text-sm">
                  <SplitRow label="Consultation fee" amount={fee} tone="muted" />
                  {activeNurse && <SplitRow label={`Nurse vitals · ${activeNurse.fullName}`} amount={nurseFee} tone="muted" />}
                  <div className="border-t border-border pt-2 flex justify-between font-semibold text-primary">
                    <span>You Pay</span><span>{NGN.format(total)}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {!user && (
          <p className="text-center text-sm text-muted-foreground">
            No account needed — just fill in your details and pay. We email your consultation link to you.
          </p>
        )}

        <div className="flex justify-end">
          {selectedProvider && slot && patient.full_name && patient.email && patient.phone && (
            <Button size="lg" onClick={() => setConsentOpen(true)} className="btn-gradient rounded-2xl h-12 px-6">
              <CreditCard className="h-5 w-5" /> Proceed to Checkout · {NGN.format(total)}
            </Button>
          )}
        </div>

        <ConsentModal open={consentOpen} onOpenChange={setConsentOpen} fee={fee} nurseFee={nurseFee} total={total}
                      commission={commission} payout={payout}
                      patient={patient} providerId={selectedProvider} nurseProviderId={selectedNurse || null}
                      scheduledAt={slot} durationMinutes={slotMinutes} reason={reason} mode={mode} userId={user?.id ?? null} />
      </main>
      <SiteFooter />
    </div>
  );
}

function buildSlots(dateStr: string, availability: any[], taken: Set<string>) {
  const d = new Date(dateStr + "T00:00:00");
  const dow = d.getDay();
  const blocks = availability.filter((a) => a.day_of_week === dow);
  const out: { iso: string; label: string; taken: boolean; minutes: number }[] = [];
  for (const b of blocks) {
    const [sh, sm] = b.start_time.split(":").map(Number);
    const [eh, em] = b.end_time.split(":").map(Number);
    const start = new Date(d); start.setHours(sh, sm, 0, 0);
    const end = new Date(d); end.setHours(eh, em, 0, 0);
    for (let t = new Date(start); t < end; t = new Date(t.getTime() + b.slot_minutes * 60000)) {
      const iso = t.toISOString();
      out.push({
        iso,
        label: t.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        taken: taken.has(iso) || t < new Date(),
        minutes: b.slot_minutes,
      });
    }
  }
  return out;
}

function SplitRow({ label, amount, tone }: { label: string; amount: number; tone: "muted" | "accent" }) {
  return (
    <div className="flex justify-between">
      <span className={tone === "accent" ? "text-accent" : "text-muted-foreground"}>{label}</span>
      <span className="font-medium">{NGN.format(amount)}</span>
    </div>
  );
}

function ConsentModal({ open, onOpenChange, fee, nurseFee, total, commission, payout, patient, providerId, nurseProviderId, scheduledAt, durationMinutes, reason, mode, userId }: {
  open: boolean; onOpenChange: (o: boolean) => void;
  fee: number; nurseFee: number; total: number; commission: number; payout: number;
  patient: { full_name: string; email: string; phone: string };
  providerId: string;
  nurseProviderId: string | null;
  scheduledAt: string;
  durationMinutes: number;
  reason: string;
  mode: "online" | "physical";
  userId: string | null;
}) {
  const [scrolledToEnd, setScrolledToEnd] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const initPaystack = useServerFn(initPaystackTransaction);
  const notify = useServerFn(sendBookingReminder);
  const ensurePatient = useServerFn(getOrCreatePatient);
  const guestBook = useServerFn(createGuestBooking);

  useEffect(() => { if (!open) { setScrolledToEnd(false); setAgreed(false); } }, [open]);

  function onScroll() {
    const el = scrollRef.current;
    if (!el) return;
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 4) setScrolledToEnd(true);
  }

  async function authorize() {
    if (!agreed) return;
    setSubmitting(true);
    if (!userId) {
      // Guest checkout — no account required. Everything is validated and
      // priced server-side; we only pass who, when and with whom.
      try {
        const res = await guestBook({
          data: {
            providerId,
            nurseProviderId,
            fullName: patient.full_name,
            email: patient.email,
            phone: patient.phone,
            reason: reason || undefined,
            consultationMode: mode,
            scheduledAt,
            durationMinutes,
            consent: true as const,
            callbackOrigin: window.location.origin,
          },
        });
        window.location.href = res.authorizationUrl;
      } catch (e: any) {
        setSubmitting(false);
        toast.error(e?.message ?? "We couldn't start your booking. Please try again.");
      }
      return;
    }
    // Resolve (or claim) the caller's patient record server-side: patients.email
    // is unique, so guest/legacy rows used to block signed-in patients here.
    let patientId: string;
    try {
      const res = await ensurePatient({ data: { fullName: patient.full_name, phone: patient.phone } });
      if (!res.id) throw new Error("Could not open your patient record");
      patientId = res.id;
    } catch (e: any) {
      setSubmitting(false);
      return toast.error(e?.message ?? "Could not create patient record");
    }
    const { data: booking, error: bErr } = await supabase.from("bookings").insert({
      patient_id: patientId, provider_id: providerId,
      nurse_provider_id: nurseProviderId,
      nurse_fee_kobo: nurseFee * 100,
      session_fee_kobo: fee * 100,
      platform_commission_kobo: commission * 100,
      provider_share_kobo: payout * 100,
      payment_status: "pending",
      consent_agreed: true,
      scheduled_at: scheduledAt || null,
      duration_minutes: durationMinutes,
      reason: reason || null,
      consultation_mode: mode,
      status: "pending_payment",
    }).select("id").single();
    if (bErr || !booking) { setSubmitting(false); toast.error(bErr?.message ?? "Booking failed"); return; }
    if (!userId) { setSubmitting(false); toast.error("Please sign in to complete payment"); return; }
    // Fire NDPA-safe booking-confirmed reminder (email + SMS). Failures are
    // recorded in notification_log; never block checkout on delivery.
    notify({ data: { bookingId: booking.id, kind: "booking_confirmed" } }).catch(() => {});
    try {
      const { authorizationUrl, reference } = await initPaystack({
        data: {
          bookingId: booking.id,
          email: patient.email,
          callbackUrl: `${window.location.origin}/consult/${booking.id}`,
        },
      });
      // Log a payment attempt (best-effort; RLS scoped to patient)
      await supabase.from("payment_attempts").insert({
        booking_id: booking.id, patient_user_id: userId,
        reference,
        amount_kobo: total * 100, status: "initialized",
      });
      window.location.href = authorizationUrl;
    } catch (e: any) {
      setSubmitting(false);
      const reason = e?.message ?? "Paystack init failed";
      await supabase.from("payment_attempts").insert({
        booking_id: booking.id, patient_user_id: userId,
        reference: `failed-${Date.now()}`, amount_kobo: total * 100,
        status: "failed", failure_reason: reason,
      });
      toast.error(`${reason}. You can retry from your appointments list.`, { duration: 8000 });
      navigate({ to: "/payment-success", search: { booking: booking.id, reference: undefined } });
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-primary flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-accent" /> D-Coramed Telehealth Informed Consent
          </DialogTitle>
        </DialogHeader>

        <div ref={scrollRef} onScroll={onScroll}
             className="h-64 overflow-y-auto rounded-xl border border-border bg-secondary/40 p-4 text-sm leading-relaxed space-y-3">
          <p><strong>1. Nature of Service.</strong> D-Coramed, operated by Dan Logic Web Solutions, is a technology marketplace connecting patients with independently licensed medical practitioners registered with the Medical and Dental Council of Nigeria (MDCN). Dan Logic Web Solutions is a pure IT intermediary and assumes zero clinical liability.</p>
          <p><strong>2. Limitations of Telemedicine.</strong> Remote consultations cannot replace physical examination. Diagnoses may be limited. If your symptoms worsen or become severe, seek in-person care immediately.</p>
          <p><strong>3. Emergency Disclaimer.</strong> D-Coramed is <strong>not</strong> an emergency service. Do not use this platform for chest pain, heavy bleeding, breathing difficulty, or any life-threatening condition. Proceed directly to the nearest hospital emergency department.</p>
          <p><strong>4. Controlled Substances.</strong> Controlled narcotics (including tramadol, codeine, diazepam, fentanyl, morphine) will <strong>not</strong> be prescribed via this platform. You will be referred to a physical clinic for supervised evaluation.</p>
          <p><strong>5. NDPA Data Processing.</strong> Your data is processed under the Nigeria Data Protection Act 2023. Clinical logs are protected by row-level security — only you and your assigned provider may view them; Dan Logic administrators cannot access clinical dialogue.</p>
          <p><strong>6. Payment.</strong> You authorise a single secure Paystack transaction of {NGN.format(total)} for this consultation. No other charge is made for this booking.</p>
          <p><strong>7. Consent to Record.</strong> The consultation may be logged (chat, clinical notes, prescriptions) for regulatory and continuity-of-care purposes, protected by NDPA safeguards.</p>
          <p><strong>8. Right to Withdraw.</strong> You may terminate the consultation at any time. Refund policy follows the provider's discretion and MDCN telemedicine guidelines.</p>
          <p className="text-primary font-semibold">You must scroll to the very bottom of this notice before you can agree.</p>
        </div>

        <div className={`rounded-xl border p-4 transition ${scrolledToEnd ? "border-accent/40 bg-accent/5" : "border-border bg-muted opacity-70"}`}>
          <div className="flex items-start gap-3">
            <Checkbox id="agree" disabled={!scrolledToEnd} checked={agreed} onCheckedChange={(v) => setAgreed(v === true)} />
            <label htmlFor="agree" className={`text-sm ${scrolledToEnd ? "text-primary" : "text-muted-foreground"}`}>
              I have read and understood the D-Coramed Telehealth Informed Consent and Emergency Disclaimer, and I agree to proceed.
            </label>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          {!scrolledToEnd && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Lock className="h-3.5 w-3.5" /> Controls unlock after you scroll through the full consent text.
            </div>
          )}
          <Button size="lg" onClick={authorize} disabled={!agreed || submitting} className="w-full shadow-clinical">
            <CreditCard className="h-5 w-5" />
            {submitting ? "Authorizing..." : `Authorize Secure Paystack Transaction · ${NGN.format(total)}`}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}