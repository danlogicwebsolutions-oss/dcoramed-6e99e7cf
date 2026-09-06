import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { PageShell } from "@/components/page-shell";
import { HEALTH_SPECIALTIES } from "@/lib/specialties";
import { ProfileAvatar } from "@/components/profile-avatar";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { CalendarDays, CreditCard, ShieldCheck, Stethoscope, Clock, CalendarX2, HeartPulse, UserRoundPlus } from "lucide-react";
import { findNextAvailable, weeklyDays, type AvailabilityRow, type NextAvailable } from "@/lib/next-available";
import { useAuth } from "@/hooks/use-auth";
import { useServerFn } from "@tanstack/react-start";
import { initPaystackTransaction } from "@/lib/paystack.functions";
import { checkProviderSlot } from "@/lib/booking-ops.functions";
import { sendBookingReminder } from "@/lib/notifications.functions";
import { recordBookingRequested } from "@/lib/booking-lifecycle.functions";
import { getProviderBusyWindows } from "@/lib/availability.functions";
import { calculateBookingFee } from "@/lib/booking-fee.functions";
import { TriageChat } from "@/components/triage-chat";
import { attachTriageToBooking } from "@/lib/triage.functions";
import { reportTriageGateBlock } from "@/lib/admin-alerts.functions";
import { sendBookingEmails } from "@/lib/booking-emails.functions";

export const Route = createFileRoute("/_authenticated/book-consult")({
  head: () => ({
    meta: [
      { title: "Request a Consultation — D-Coramed Patient Portal" },
      { name: "description", content: "Choose a verified D-Coramed doctor, pick an available time slot and request your consultation from inside your patient portal." },
      { property: "og:title", content: "Request a Consultation — D-Coramed Patient Portal" },
      { property: "og:description", content: "Choose a verified doctor and schedule your consult from your patient dashboard." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: BookConsult,
});

const NGN = new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 });

type Slot = { iso: string; label: string; taken: boolean };

function buildSlots(dateStr: string, availability: any[], taken: Set<string>, blackouts: any[] = []): Slot[] {
  const d = new Date(dateStr + "T00:00:00");
  const dow = d.getDay();
  const out: Slot[] = [];
  const blocked = blackouts.map((b) => [new Date(b.starts_at).getTime(), new Date(b.ends_at).getTime()] as const);
  for (const b of availability.filter((a) => a.day_of_week === dow)) {
    const [sh, sm] = b.start_time.split(":").map(Number);
    const [eh, em] = b.end_time.split(":").map(Number);
    const start = new Date(d); start.setHours(sh, sm, 0, 0);
    const end = new Date(d); end.setHours(eh, em, 0, 0);
    for (let t = new Date(start); t < end; t = new Date(t.getTime() + b.slot_minutes * 60000)) {
      const iso = t.toISOString();
      const slotEnd = t.getTime() + b.slot_minutes * 60000;
      const isBlackedOut = blocked.some(([s, e]) => t.getTime() < e && slotEnd > s);
      if (isBlackedOut) continue;
      out.push({ iso, label: t.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }), taken: taken.has(iso) || t < new Date() });
    }
  }
  return out;
}

function BookConsult() {
  const { user, profile } = useAuth();
  const initPaystack = useServerFn(initPaystackTransaction);
  const checkSlot = useServerFn(checkProviderSlot);
  const notify = useServerFn(sendBookingReminder);
  const recordRequested = useServerFn(recordBookingRequested);
  const fetchBusyWindows = useServerFn(getProviderBusyWindows);
  const quoteFee = useServerFn(calculateBookingFee);
  const attachTriage = useServerFn(attachTriageToBooking);
  const bookingEmails = useServerFn(sendBookingEmails);
  const [triageSessionId, setTriageSessionId] = useState<string | null>(null);

  const [providers, setProviders] = useState<any[]>([]);
  const [commissionPct, setCommissionPct] = useState(20);
  const [providerId, setProviderId] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [availability, setAvailability] = useState<any[]>([]);
  const [taken, setTaken] = useState<Set<string>>(new Set());
  const [blackouts, setBlackouts] = useState<any[]>([]);
  const [slot, setSlot] = useState("");
  const [reason, setReason] = useState("");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState("");
  const [specialtyFilter, setSpecialtyFilter] = useState("all");
  const [dirAvailability, setDirAvailability] = useState<AvailabilityRow[] | null>(null);
  // Slot pre-selected from the directory's "Book this time" shortcut; the
  // provider/date effect below reloads slots and must not clear it.
  const pendingSlot = useRef<string | null>(null);
  const [dirTaken, setDirTaken] = useState<Record<string, Set<string>>>({});
  const [dirBlackouts, setDirBlackouts] = useState<Record<string, { starts_at: string; ends_at: string }[]>>({});

  // Next-available preview for every provider in the directory, so patients can
  // see who can see them soonest without opening each profile.
  const nextByProvider: Record<string, { next: NextAvailable | null; days: string[] }> = {};
  if (dirAvailability) {
    for (const p of providers) {
      const rows = dirAvailability.filter((r) => r.provider_id === p.id);
      nextByProvider[p.id] = {
        next: findNextAvailable(rows, dirTaken[p.id] ?? new Set(), dirBlackouts[p.id] ?? []),
        days: weeklyDays(rows),
      };
    }
  }

  const q = search.trim().toLowerCase();
  const visibleProviders = providers.filter((p) => {
    if (specialtyFilter !== "all" && p.specialty !== specialtyFilter) return false;
    if (!q) return true;
    return `${p.full_name ?? ""} ${p.specialty ?? ""} ${p.provider_type ?? ""}`.toLowerCase().includes(q);
  }).sort((a, b) => {
    const an = nextByProvider[a.id]?.next?.iso ?? "";
    const bn = nextByProvider[b.id]?.next?.iso ?? "";
    if (an && bn) return an < bn ? -1 : an > bn ? 1 : 0;
    if (an) return -1;
    if (bn) return 1;
    return 0;
  });

  const activeProvider = providers.find((p) => p.id === providerId);
  const [nurses, setNurses] = useState<any[]>([]);
  const [nurseId, setNurseId] = useState<string>("");
  const activeNurse = nurses.find((n) => n.id === nurseId);
  const [quote, setQuote] = useState<{
    feeNgn: number; commissionPercent: number; platformCommissionKobo: number; providerShareKobo: number;
    nurseFeeKobo: number; totalNgn: number;
  } | null>(null);

  // The displayed price is the server's authoritative quote; the directory
  // value is only a fallback while the quote is in flight.
  const fee = quote?.feeNgn ?? (activeProvider ? Math.round((activeProvider.consultation_fee_kobo ?? 1500000) / 100) : 0);
  const effectivePct = quote?.commissionPercent ?? commissionPct;
  const commission = quote ? Math.round(quote.platformCommissionKobo / 100) : Math.round(fee * (effectivePct / 100));
  const payout = quote ? Math.round(quote.providerShareKobo / 100) : fee - commission;
  const nurseFee = quote
    ? Math.round((quote.nurseFeeKobo ?? 0) / 100)
    : activeNurse ? Math.round((activeNurse.consultation_fee_kobo ?? 500000) / 100) : 0;
  const total = quote?.totalNgn ?? fee + nurseFee;

  useEffect(() => {
    if (!providerId) { setQuote(null); return; }
    let cancelled = false;
    quoteFee({ data: { providerId, nurseProviderId: nurseId || null } })
      .then((q) => { if (!cancelled) setQuote(q as any); })
      .catch(() => { if (!cancelled) setQuote(null); });
    return () => { cancelled = true; };
  }, [providerId, nurseId]);

  // Verified nurses who can attend the patient and record vitals (optional).
  useEffect(() => {
    (async () => {
      const { data } = await supabase.rpc("list_nurse_directory" as any);
      setNurses((data as any[]) ?? []);
    })();
  }, []);


  useEffect(() => {
    (async () => {
      const [{ data: settings }, { data: provs }] = await Promise.all([
        supabase.from("system_settings").select("platform_commission_percent").limit(1).maybeSingle(),
        supabase.rpc("list_provider_directory"),
      ]);
      if (settings) setCommissionPct(settings.platform_commission_percent);
      // Only practitioners with opening hours are bookable.
      setProviders(((provs as any[]) ?? []).filter((p) => p.availability_set !== false));
    })();
  }, []);

  // Directory-wide availability snapshot (next 14 days).
  useEffect(() => {
    (async () => {
      const from = new Date().toISOString();
      const to = new Date(Date.now() + 14 * 86400000).toISOString();
      const [{ data: av }, { data: bk }, { data: bo }] = await Promise.all([
        supabase.from("provider_availability")
          .select("provider_id,day_of_week,start_time,end_time,slot_minutes").eq("active", true),
        supabase.from("bookings").select("provider_id,scheduled_at").gte("scheduled_at", from).lte("scheduled_at", to),
        supabase.from("provider_blackouts").select("provider_id,starts_at,ends_at").gte("ends_at", from),
      ]);
      const takenMap: Record<string, Set<string>> = {};
      for (const b of (bk ?? []) as any[]) {
        if (!b.scheduled_at) continue;
        (takenMap[b.provider_id] ??= new Set()).add(new Date(b.scheduled_at).toISOString());
      }
      const boMap: Record<string, { starts_at: string; ends_at: string }[]> = {};
      for (const b of (bo ?? []) as any[]) {
        (boMap[b.provider_id] ??= []).push({ starts_at: b.starts_at, ends_at: b.ends_at });
      }
      setDirTaken(takenMap);
      setDirBlackouts(boMap);
      setDirAvailability(((av ?? []) as AvailabilityRow[]));
    })();
  }, []);

  useEffect(() => {
    if (!providerId) { setAvailability([]); setTaken(new Set()); setBlackouts([]); return; }
    (async () => {
      const [{ data: av }, { data: bk }, bo] = await Promise.all([
        supabase.from("provider_availability").select("*").eq("provider_id", providerId).eq("active", true),
        supabase.from("bookings").select("scheduled_at")
          .eq("provider_id", providerId)
          .gte("scheduled_at", `${date}T00:00:00Z`)
          .lte("scheduled_at", `${date}T23:59:59Z`),
        fetchBusyWindows({
          data: { providerId, from: `${date}T00:00:00Z`, to: `${date}T23:59:59Z` },
        }).catch(() => []),
      ]);
      setAvailability(av ?? []);
      setTaken(new Set((bk ?? []).map((b: any) => b.scheduled_at)));
      setBlackouts((bo as any[]) ?? []);
      setSlot(pendingSlot.current ?? "");
      pendingSlot.current = null;
    })();
  }, [providerId, date]);

  const slots = buildSlots(date, availability, taken, blackouts);
  // A completed AI triage session is mandatory before a booking can be confirmed.
  const ready = !!providerId && !!slot && consent && !!user && !!triageSessionId;

  async function requestConsult() {
    if (!user || !ready) {
      // Blocked before anything is created — log it for admins with full context.
      const missing = [
        !providerId ? "provider" : null,
        !slot ? "time_slot" : null,
        !consent ? "consent" : null,
        !triageSessionId ? "completed_triage" : null,
      ].filter(Boolean) as string[];
      if (missing.length) {
        reportTriageGateBlock({
          data: {
            reason: missing.includes("completed_triage")
              ? "Patient attempted to book without completing the mandatory AI triage session."
              : `Booking attempt incomplete: missing ${missing.join(", ")}.`,
            providerId: providerId || null,
            scheduledAt: slot || null,
            missing,
          },
        }).catch(() => {});
      }
      return;
    }
    setBusy(true);
    try {
      const conflict = await checkSlot({ data: { providerId, scheduledAt: slot } });
      if (!conflict.ok) throw new Error(conflict.reason ?? "That slot is no longer available.");

      const { data: existing } = await supabase.from("patients").select("id").eq("user_id", user.id).maybeSingle();
      let patientId = existing?.id;
      if (!patientId) {
        const { data: created, error } = await supabase.from("patients").insert({
          user_id: user.id,
          full_name: profile?.full_name ?? user.email ?? "Patient",
          email: user.email ?? "",
          phone: profile?.phone ?? null,
        }).select("id").single();
        if (error || !created) throw new Error(error?.message ?? "Could not create your patient record");
        patientId = created.id;
      }

      const { data: booking, error: bErr } = await supabase.from("bookings").insert({
        patient_id: patientId,
        provider_id: providerId,
        nurse_provider_id: nurseId || null,
        session_fee_kobo: fee * 100,
        platform_commission_kobo: commission * 100,
        provider_share_kobo: payout * 100,
        payment_status: "pending",
        consent_agreed: true,
        scheduled_at: slot,
        reason: reason || null,
        status: "pending_payment",
      }).select("id").single();
      if (bErr || !booking) throw new Error(bErr?.message ?? "Booking request failed");

      recordRequested({ data: { bookingId: booking.id } }).catch(() => {});
      notify({ data: { bookingId: booking.id, kind: "booking_confirmed" } }).catch(() => {});
      bookingEmails({ data: { bookingId: booking.id } }).catch(() => {});
      if (triageSessionId) attachTriage({ data: { sessionId: triageSessionId, bookingId: booking.id } }).catch(() => {});

      const { authorizationUrl } = await initPaystack({
        data: { bookingId: booking.id, email: user.email ?? "", callbackUrl: `${window.location.origin}/appointments` },
      });
      const ref = (() => {
        try { return new URL(authorizationUrl).searchParams.get("reference") ?? authorizationUrl.split("/").pop() ?? ""; }
        catch { return authorizationUrl.split("/").pop() ?? ""; }
      })();
      await supabase.from("payment_attempts").insert({
        booking_id: booking.id, patient_user_id: user.id,
        reference: ref || `attempt-${Date.now()}`, amount_kobo: total * 100, status: "initialized",
      });
      window.location.href = authorizationUrl;
    } catch (e: any) {
      setBusy(false);
      toast.error(e?.message ?? "Could not complete your booking request. Please retry.");
    }
  }

  return (
    <PageShell
      icon={CalendarDays}
      eyebrow="Patient portal"
      title="Request a consultation"
      description="Choose a verified doctor or facility, pick a time that works for you and confirm consent. Payment is split securely between your provider and the platform."
    >
      <div className="grid lg:grid-cols-[1.4fr_1fr] gap-6">
        <div className="glass-panel rounded-3xl p-6 space-y-5">
          <TriageChat
            onComplete={({ summary, specialty, sessionId }) => {
              setTriageSessionId(sessionId);
              setReason((prev) => prev || summary.slice(0, 240));
              if (specialty) toast.info(`Suggested specialty: ${specialty}`);
            }}
          />
          <div className="space-y-3">
            <Label htmlFor="bc-search">Find a verified provider</Label>
            <div className="grid sm:grid-cols-[1fr_auto] gap-2">
              <Input id="bc-search" value={search} onChange={(e) => setSearch(e.target.value)}
                     placeholder="Search by doctor's name or specialty (e.g. Cardiology)" />
              <Select value={specialtyFilter} onValueChange={setSpecialtyFilter}>
                <SelectTrigger className="sm:w-56" aria-label="Filter by specialty">
                  <SelectValue placeholder="All specialties" />
                </SelectTrigger>
                <SelectContent className="max-h-72">
                  <SelectItem value="all">All specialties</SelectItem>
                  {HEALTH_SPECIALTIES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div role="radiogroup" aria-label="Verified providers" className="grid sm:grid-cols-2 gap-2 max-h-80 overflow-y-auto pr-1">
              {visibleProviders.length === 0 && (
                <p className="text-xs text-muted-foreground sm:col-span-2">
                  {providers.length ? "No provider matches that search." : "No verified providers available yet."}
                </p>
              )}
              {visibleProviders.map((p) => {
                const avail = nextByProvider[p.id];
                const next = avail?.next ?? null;
                return (
                  <div key={p.id}
                       className={`rounded-2xl border p-3 transition ${
                         providerId === p.id ? "border-primary bg-primary/5 shadow-soft" : "border-border bg-background/60 hover:border-primary/40"}`}>
                    <button type="button" role="radio" aria-checked={providerId === p.id}
                            onClick={() => setProviderId(p.id)}
                            className="flex w-full items-center gap-3 text-left">
                      <ProfileAvatar path={p.photo_url} name={p.full_name} className="h-11 w-11" />
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold text-primary truncate">{p.full_name}</span>
                        <span className="block text-xs text-muted-foreground truncate">
                          {p.specialty ?? (p.provider_type === "independent_doctor" ? "Doctor" : "Facility")}
                        </span>
                        <span className="block text-xs text-accent font-medium">
                          {NGN.format(Math.round((p.consultation_fee_kobo ?? 1500000) / 100))}
                        </span>
                      </span>
                    </button>
                    <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-border/60 pt-2">
                      {!dirAvailability ? (
                        <span className="text-[11px] text-muted-foreground">Checking availability…</span>
                      ) : next ? (
                        <>
                          <span className="inline-flex items-center gap-1 rounded-full border border-accent/40 bg-accent/10 px-2 py-0.5 text-[11px] font-semibold text-accent">
                            <Clock className="h-3 w-3" aria-hidden="true" /> Next: {next.label}
                          </span>
                          <Button type="button" size="sm" variant="secondary" className="h-7 text-[11px] ml-auto"
                                  aria-label={`Book ${p.full_name} at ${next.label}`}
                                  onClick={() => {
                                    pendingSlot.current = next.iso;
                                    setProviderId(p.id);
                                    setDate(next.date);
                                    setSlot(next.iso);
                                  }}>
                            Book this time
                          </Button>
                        </>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                          <CalendarX2 className="h-3 w-3" aria-hidden="true" /> No open times in the next 14 days
                        </span>
                      )}
                      {avail?.days?.length ? (
                        <span className="text-[11px] text-muted-foreground w-full">Clinic days: {avail.days.join(", ")}</span>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="bc-date">Preferred date</Label>
              <Input id="bc-date" type="date" value={date} min={new Date().toISOString().slice(0, 10)}
                     onChange={(e) => setDate(e.target.value)} />
            </div>
            <div>
              <Label htmlFor="bc-reason">Reason for consult</Label>
              <Input id="bc-reason" value={reason} onChange={(e) => setReason(e.target.value)}
                     placeholder="e.g. persistent cough, follow-up" />
            </div>
          </div>

          {providerId && (
            <div>
              <div id="bc-slots" className="text-sm font-medium text-primary">Available time slots</div>
              {slots.length === 0 ? (
                <p className="text-xs text-muted-foreground mt-1">No availability published for this day. Try another date.</p>
              ) : (
                <div role="group" aria-labelledby="bc-slots" className="grid grid-cols-4 gap-2 mt-2">
                  {slots.map((s) => (
                    <Button key={s.iso} type="button" size="sm" variant={slot === s.iso ? "default" : "outline"}
                            disabled={s.taken} onClick={() => setSlot(s.iso)} aria-pressed={slot === s.iso}
                            aria-label={`Request the ${s.label} slot`} className="h-8 text-xs">
                      {s.label}
                    </Button>
                  ))}
                </div>
              )}
            </div>
          )}

          <section className="space-y-3" aria-labelledby="nurse-addon-title">
            <div>
              <h2 id="nurse-addon-title" className="flex items-center gap-2 text-sm font-semibold text-primary">
                <UserRoundPlus className="h-4 w-4 text-accent" aria-hidden="true" /> Add a nurse for vitals <span className="font-normal text-muted-foreground">(optional)</span>
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">A verified nurse can take and record your measurements for the doctor before the consultation.</p>
            </div>
            {nurses.length === 0 ? (
              <p className="rounded-xl border border-border bg-background/60 p-3 text-xs text-muted-foreground">No verified nurses are currently available. You can continue with the doctor only.</p>
            ) : (
              <div role="radiogroup" aria-label="Optional nurse for vitals" className="grid sm:grid-cols-2 gap-2">
                <button type="button" role="radio" aria-checked={!nurseId} onClick={() => setNurseId("")}
                        className={`rounded-xl border p-3 text-left transition ${!nurseId ? "border-primary bg-primary/5" : "border-border bg-background/60 hover:border-primary/40"}`}>
                  <span className="block text-sm font-semibold text-primary">Doctor only</span>
                  <span className="block text-xs text-muted-foreground">No nurse add-on</span>
                </button>
                {nurses.map((nurse) => (
                  <button key={nurse.id} type="button" role="radio" aria-checked={nurseId === nurse.id} onClick={() => setNurseId(nurse.id)}
                          className={`flex items-center gap-3 rounded-xl border p-3 text-left transition ${nurseId === nurse.id ? "border-primary bg-primary/5" : "border-border bg-background/60 hover:border-primary/40"}`}>
                    <ProfileAvatar path={nurse.photo_url} name={nurse.full_name} className="h-10 w-10" />
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-primary">{nurse.full_name}</span>
                      <span className="block truncate text-xs text-muted-foreground">{nurse.specialty ?? "Registered nurse"}</span>
                      <span className="block text-xs font-medium text-accent">+{NGN.format(Math.round((nurse.consultation_fee_kobo ?? 500000) / 100))}</span>
                    </span>
                  </button>
                ))}
              </div>
            )}
          </section>

          <label htmlFor="bc-consent" className="flex items-start gap-3 rounded-xl border border-accent/30 bg-accent/5 p-4 text-sm cursor-pointer">
            <Checkbox id="bc-consent" checked={consent} onCheckedChange={(v) => setConsent(Boolean(v))} className="mt-0.5" />
            <span className="text-primary">
              I consent to a telemedicine consultation under the NDPA 2023 and MDCN telemedicine code, and I understand
              controlled substances cannot be prescribed remotely.
            </span>
          </label>

          {!triageSessionId && (
            <p role="status" className="rounded-xl border border-accent/30 bg-accent/5 p-3 text-xs text-primary">
              Complete the AI symptom check above before confirming your booking — your doctor uses it to prepare for the consult.
            </p>
          )}
          <Button size="lg" disabled={!ready || busy} onClick={requestConsult}
                  aria-describedby={!triageSessionId ? "bc-triage-gate" : undefined}
                  className="btn-gradient rounded-2xl h-12 w-full">
            <CreditCard className="h-5 w-5" aria-hidden="true" />
            {busy
              ? "Creating your request…"
              : !triageSessionId
                ? "Complete symptom check to continue"
                : providerId ? `Request & pay · ${NGN.format(total)}` : "Select a provider to continue"}
          </Button>
        </div>

        <div className="glass-panel rounded-3xl p-6 h-fit">
          <h2 className="font-semibold text-primary flex items-center gap-2"><Stethoscope className="h-4 w-4" /> Your request</h2>
          {!activeProvider ? (
            <p className="text-sm text-muted-foreground mt-6">Pick a provider to see their consultation fee.</p>
          ) : (
            <div className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Provider</span><span className="font-medium">{activeProvider.full_name}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Time</span><span className="font-medium">{slot ? new Date(slot).toLocaleString() : "—"}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Consultation fee</span><span>{NGN.format(fee)}</span></div>
              {activeNurse && (
                <>
                  <div className="flex justify-between"><span className="text-muted-foreground">Vitals nurse</span><span className="font-medium">{activeNurse.full_name}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Nurse add-on</span><span>{NGN.format(nurseFee)}</span></div>
                </>
              )}
              <div className="border-t border-border pt-2 flex justify-between font-semibold text-primary"><span>You pay</span><span>{NGN.format(total)}</span></div>
            </div>
          )}
          <div className="mt-6 flex items-start gap-2 text-[11px] text-muted-foreground">
            {activeNurse ? <HeartPulse className="h-4 w-4 text-accent shrink-0" /> : <ShieldCheck className="h-4 w-4 text-accent shrink-0" />}
            Payment is processed securely. {activeNurse ? "Your total includes the selected nurse's vitals visit." : "You can add a verified nurse before checkout if you need vitals taken."}
          </div>
        </div>
      </div>
    </PageShell>
  );
}