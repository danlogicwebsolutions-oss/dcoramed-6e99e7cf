import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { SiteHeader, SiteFooter } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  Lock,
  Search,
  ShieldCheck,
  Stethoscope,
  User,
  Zap,
} from "lucide-react";
import { useNavigate } from "@tanstack/react-router";
import { useAuth } from "@/hooks/use-auth";
import { initPaystackTransaction } from "@/lib/paystack.functions";
import { startHospitalOnlineBookingPayment } from "@/lib/hospital-wallet.functions";
import { sendBookingReminder } from "@/lib/notifications.functions";
import { getOrCreatePatient } from "@/lib/patient-record.functions";
import { createGuestBooking, getProviderDaySlots, listBookableNurses, listBookableProviders } from "@/lib/guest-booking.functions";
import { useServerFn } from "@tanstack/react-start";

export const Route = createFileRoute("/booking")({
  validateSearch: (search: Record<string, unknown>): { provider?: string; hospital?: string } => ({
    provider: typeof search.provider === "string" && search.provider.trim() ? search.provider.trim() : undefined,
    hospital: typeof search.hospital === "string" && search.hospital.trim() ? search.hospital.trim() : undefined,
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

type ProviderRow = {
  id: string;
  full_name: string;
  provider_type: string;
  account_role: string;
  specialty: string;
  consultation_fee_kobo: number;
  bookable: boolean;
  hospitalId: string | null;
  isHospitalOnlineDoctor?: boolean;
  hospitalOnlineDoctorId?: string | null;
  doctorUserId?: string | null;
};

type NurseRow = { id: string; fullName: string; specialty: string; feeKobo: number };

function getLocalDateString(d: Date = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function formatLongDate(dateStr: string) {
  if (!dateStr) return "";
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  return dt.toLocaleDateString("en-NG", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

function isValidEmail(v: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
}

function isValidNigerianPhone(v: string) {
  const digits = v.replace(/\D/g, "");
  const cleaned = digits.startsWith("234") ? digits.slice(3) : digits.startsWith("0") ? digits.slice(1) : digits;
  return cleaned.length === 10;
}

function Booking() {
  const { provider: providerFromLink, hospital: hospitalFromLink } = Route.useSearch();
  const [commissionPct, setCommissionPct] = useState(20);
  const [providers, setProviders] = useState<ProviderRow[]>([]);
  const [providersLoading, setProvidersLoading] = useState(true);
  const [providersError, setProvidersError] = useState("");
  const [providerSearch, setProviderSearch] = useState("");
  const [selectedProvider, setSelectedProvider] = useState<string>(providerFromLink ?? "");
  const [patient, setPatient] = useState({ full_name: "", email: "", phone: "" });
  const [fieldErrors, setFieldErrors] = useState<{ full_name?: string; email?: string; phone?: string; provider?: string; slot?: string }>({});
  const [consentOpen, setConsentOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [mode, setMode] = useState<"online" | "physical">("online");
  const [date, setDate] = useState<string>(() => getLocalDateString());
  const [availability, setAvailability] = useState<any[]>([]);
  const [taken, setTaken] = useState<Set<string>>(new Set());
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slotsError, setSlotsError] = useState("");
  const [slot, setSlot] = useState<string>("");
  const { user, profile } = useAuth();
  const [quickPn, setQuickPn] = useState("");
  const [quickBusy, setQuickBusy] = useState(false);
  const [nurses, setNurses] = useState<NurseRow[]>([]);
  const [selectedNurse, setSelectedNurse] = useState<string>("");

  const activeProvider = providers.find((p) => p.id === selectedProvider);
  const fee = activeProvider ? Math.round((activeProvider.consultation_fee_kobo ?? 1500000) / 100) : 0;
  const activeNurse = nurses.find((n) => n.id === selectedNurse);
  const nurseFee = activeNurse ? Math.round(activeNurse.feeKobo / 100) : 0;
  const total = fee + nurseFee;
  const todayStr = getLocalDateString();

  const filteredProviders = useMemo(() => {
    const q = providerSearch.trim().toLowerCase();
    if (!q) return providers;
    return providers.filter((p) => `${p.full_name} ${p.specialty} ${p.provider_type}`.toLowerCase().includes(q));
  }, [providers, providerSearch]);

  useEffect(() => {
    if (user) {
      setPatient((p) => ({
        full_name: p.full_name || (profile as any)?.full_name || "",
        email: p.email || user.email || "",
        phone: p.phone || (profile as any)?.phone || "",
      }));
    }
  }, [user?.id, (profile as any)?.full_name]);

  async function loadProviders() {
    setProvidersLoading(true);
    setProvidersError("");
    try {
      const { data: settings } = await supabase.from("system_settings").select("platform_commission_percent").limit(1).maybeSingle();
      if (settings && typeof (settings as any).platform_commission_percent === "number") {
        setCommissionPct((settings as any).platform_commission_percent);
      }
      const [provs, nrs, hospDocsRes] = await Promise.all([
        listBookableProviders(),
        listBookableNurses(),
        (async () => {
          let q = supabase.from("hospital_online_doctors").select("*").eq("is_online", true).eq("is_active", true).order("full_name");
          if (hospitalFromLink) q = q.eq("hospital_id", hospitalFromLink);
          const r = await q;
          return r.data ?? [];
        })(),
      ]);
      const mapped: ProviderRow[] = (provs ?? []).map((p: any) => ({
        id: p.id,
        full_name: p.fullName ?? p.full_name ?? "Provider",
        provider_type: p.providerType ?? p.provider_type ?? "",
        account_role: p.accountRole ?? p.account_role ?? "",
        specialty: p.specialty ?? "",
        consultation_fee_kobo: typeof p.feeKobo === "number" ? p.feeKobo : typeof p.consultation_fee_kobo === "number" ? p.consultation_fee_kobo : 1500000,
        bookable: p.bookable !== false,
        hospitalId: p.hospitalId ?? p.hospital_id ?? p.hospital ?? null,
      }));
      // Merge Hospital Admin online doctors: they show on public page with Admin fee.
      const merged = [...mapped];
      for (const d of (hospDocsRes as any[])) {
        const doctorUserId = d.user_id ?? null;
        const feeKobo = Number(d.fee_kobo ?? d.consultation_fee_kobo ?? 0) || 0;
        const idx = doctorUserId ? merged.findIndex((x) => x.id === doctorUserId) : -1;
        const row: ProviderRow = {
          id: doctorUserId ?? `hospital-doctor:${d.id}`,
          full_name: d.full_name ?? "Hospital Doctor",
          provider_type: "hospital_doctor",
          account_role: "doctor",
          specialty: d.specialty ?? "General Practice",
          consultation_fee_kobo: feeKobo,
          bookable: !!doctorUserId && feeKobo > 0,
          hospitalId: d.hospital_id ?? null,
          isHospitalOnlineDoctor: true,
          hospitalOnlineDoctorId: d.id,
          doctorUserId,
        };
        if (idx >= 0) merged[idx] = { ...merged[idx], ...row, id: merged[idx].id };
        else merged.unshift(row);
      }
      setProviders(merged);
      setNurses((nrs ?? []) as NurseRow[]);
      if (hospitalFromLink && !providerFromLink) {
        const match = merged.find((x) => x.hospitalId === hospitalFromLink && x.bookable) ?? merged.find((x) => x.hospitalId === hospitalFromLink);
        if (match) setSelectedProvider(match.id);
      }
      if (providerFromLink && !merged.some((x) => x.id === providerFromLink)) {
        setFieldErrors((e) => ({ ...e, provider: "That provider link is no longer available. Please choose another verified provider." }));
      }
    } catch (e: any) {
      setProvidersError(e?.message ?? "Could not load providers. Please check your connection and retry.");
    } finally {
      setProvidersLoading(false);
    }
  }

  useEffect(() => {
    loadProviders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setSlot("");
    if (!selectedProvider) {
      setAvailability([]);
      setTaken(new Set());
      setSlotsError("");
      return;
    }
    let cancelled = false;
    setSlotsLoading(true);
    setSlotsError("");
    (async () => {
      try {
        const res: any = await getProviderDaySlots({ data: { providerId: selectedProvider, date } });
        if (cancelled) return;
        setAvailability(res?.availability ?? []);
        setTaken(new Set((res?.taken ?? []) as string[]));
      } catch (e: any) {
        if (cancelled) return;
        setAvailability([]);
        setTaken(new Set());
        setSlotsError("Could not load slots for this day. Try another date or retry.");
      } finally {
        if (!cancelled) setSlotsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [selectedProvider, date]);

  const slots = useMemo(() => buildSlots(date, availability, taken, !!activeProvider?.isHospitalOnlineDoctor), [date, availability, taken, activeProvider?.isHospitalOnlineDoctor]);
  const slotMinutes = slots.find((s) => s.iso === slot)?.minutes ?? 30;
  const selectedSlotLabel = slots.find((s) => s.iso === slot)?.label ?? "";

  const commission = Math.round(fee * (commissionPct / 100));
  const payout = fee - commission;

  function validateForm(showToast = true) {
    const errs: typeof fieldErrors = {};
    if (!patient.full_name.trim()) errs.full_name = "Enter your full name.";
    if (!isValidEmail(patient.email)) errs.email = "Enter a valid email — we send your consultation link there.";
    if (!isValidNigerianPhone(patient.phone)) errs.phone = "Enter a valid Nigerian phone number, e.g. 0803 123 4567.";
    if (!selectedProvider) errs.provider = "Choose a verified provider.";
    if (selectedProvider && !slot) errs.slot = "Pick an available time slot.";
    if (selectedProvider && activeProvider && activeProvider.bookable === false) errs.provider = "This provider has not published hours yet. Choose another provider.";
    setFieldErrors(errs);
    if (Object.keys(errs).length && showToast) {
      const first = errs.full_name || errs.email || errs.phone || errs.provider || errs.slot;
      if (first) toast.error(first);
    }
    return Object.keys(errs).length === 0;
  }

  function openCheckout() {
    if (!validateForm(true)) return;
    if (total <= 0) {
      toast.error("This provider has no consultation fee set. Please choose another provider.");
      return;
    }
    setConsentOpen(true);
  }

  async function quickBookByProfile() {
    const pn = quickPn.trim().toUpperCase();
    if (!pn) return toast.error("Enter your profile number, e.g. DCM-001234");
    if (!/^DCM-\d{4,}$/.test(pn)) return toast.error("Profile number looks like DCM-001234. Check and try again.");
    if (!user) return toast.error("Please sign in first to use quick booking.");
    setQuickBusy(true);
    try {
      const { data: prof, error } = await supabase.from("profiles").select("id,full_name,phone,profile_number").eq("profile_number", pn).maybeSingle();
      if (error) throw error;
      if (!prof) return toast.error("No profile found for that number.");
      if ((prof as any).id !== user.id) return toast.error("That profile number belongs to a different account.");
      setPatient({ full_name: (prof as any).full_name ?? "", email: user.email ?? "", phone: (prof as any).phone ?? "" });
      setFieldErrors((e) => ({ ...e, full_name: undefined, phone: undefined }));
      toast.success(`Profile ${(prof as any).profile_number} loaded — pick a provider to continue.`);
    } catch (e: any) {
      toast.error(e?.message ?? "Could not load that profile. Try again.");
    } finally {
      setQuickBusy(false);
    }
  }

  const canProceed = Boolean(selectedProvider && slot && patient.full_name.trim() && isValidEmail(patient.email) && isValidNigerianPhone(patient.phone) && total > 0);

  return (
    <div className="min-h-screen bg-[#F0FDF9]">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-8 md:py-10 space-y-6">
        {/* Header */}
        <div className="text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#99F6E4] bg-white px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[#0F766E] shadow-sm">
            <ShieldCheck className="h-3 w-3" /> Verified providers · Split-payment secure
          </div>
          <h1 className="mt-4 text-4xl md:text-6xl font-extrabold tracking-tight text-[#0F172A]">Book your consultation</h1>
          <p className="text-[#475569] mt-3 text-base md:text-lg max-w-2xl mx-auto">Transparent, real-time pricing. NDPA-compliant. MDCN-verified providers only.</p>
          {(profile as any)?.profile_number && (
            <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#CCFBF1] text-[#0F766E] text-xs font-semibold px-3 py-1.5">
              <ShieldCheck className="h-3 w-3" /> Your profile number: <strong>{(profile as any).profile_number}</strong>
            </div>
          )}
          {hospitalFromLink && (
            <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#DBEAFE] text-[#1E40AF] text-xs font-semibold px-3 py-1.5">
              <Stethoscope className="h-3 w-3" /> Booking for a hospital provider — we pre-selected one for you. You can change it below.
            </div>
          )}
        </div>

        {/* Steps */}
        <div className="grid grid-cols-3 gap-2 md:gap-3">
          {[
            { n: "1", label: "Your details", color: "bg-[#0F766E]", active: true },
            { n: "2", label: "Provider & time", color: "bg-[#2563EB]", active: Boolean(selectedProvider) },
            { n: "3", label: "Consent & pay", color: "bg-[#F59E0B]", active: Boolean(slot) },
          ].map((s) => (
            <div key={s.n} className="flex items-center gap-2 rounded-2xl bg-white border border-[#E2E8F0] px-3 py-2.5 shadow-sm">
              <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white text-sm font-bold ${s.color}`}>{s.n}</span>
              <span className="text-xs md:text-sm font-bold text-[#0F172A]">{s.label}</span>
              {s.active && <CheckCircle2 className="h-4 w-4 text-[#16A34A] ml-auto hidden md:block" />}
            </div>
          ))}
        </div>

        {/* Emergency banner */}
        <div className="flex gap-3 rounded-2xl border border-[#FCA5A5] bg-[#FEF2F2] p-4">
          <AlertTriangle className="h-5 w-5 text-[#DC2626] shrink-0 mt-0.5" />
          <p className="text-sm text-[#7F1D1D] leading-relaxed"><strong>Not for emergencies.</strong> For chest pain, heavy bleeding, breathing difficulty, or any life-threatening condition, go straight to the nearest hospital emergency department. Do not book here.</p>
        </div>

        {/* Quick profile */}
        <div className="rounded-3xl border border-[#FDE68A] bg-[#FFFBEB] p-5 md:p-6 flex flex-col md:flex-row md:items-end gap-3 shadow-sm">
          <div className="flex-1">
            <Label htmlFor="quick-profile-number" className="text-[#92400E] font-bold flex items-center gap-2"><Zap className="h-4 w-4" /> Quick consultation by profile number</Label>
            <p className="text-xs text-[#78350F] mt-1">Enter your D-Coramed profile number to pre-fill your details and drop into a doctor&apos;s waiting room instantly.</p>
            <Input id="quick-profile-number" name="profile_number" value={quickPn} onChange={(e) => setQuickPn(e.target.value.toUpperCase())} placeholder="DCM-001234" className="mt-2 uppercase bg-white border-[#FDE68A] text-[#0F172A]" />
          </div>
          <Button onClick={quickBookByProfile} disabled={quickBusy} className="bg-[#F59E0B] hover:bg-[#D97706] text-white font-bold rounded-xl h-11 px-5">
            {quickBusy ? "Loading…" : "Load my profile"}
          </Button>
        </div>

        <div className="grid lg:grid-cols-5 gap-6 items-start">
          {/* Left: form */}
          <div className="lg:col-span-3 rounded-3xl bg-white border border-[#E2E8F0] p-5 md:p-6 space-y-5 shadow-sm">
            <h2 className="font-bold text-lg text-[#0F172A] flex items-center gap-2"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#CCFBF1] text-[#0F766E]"><User className="h-4 w-4" /></span> Patient details</h2>
            <div>
              <Label htmlFor="patient-full-name" className="text-[#334155] font-semibold">Full Name *</Label>
              <Input id="patient-full-name" name="full_name" autoComplete="name" value={patient.full_name} onChange={(e) => { setPatient({ ...patient, full_name: e.target.value }); setFieldErrors((x) => ({ ...x, full_name: undefined })); }} placeholder="e.g. Adaeze Okonkwo" className="mt-1 bg-white border-[#CBD5E1] text-[#0F172A]" />
              {fieldErrors.full_name && <p className="text-xs text-[#DC2626] mt-1">{fieldErrors.full_name}</p>}
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="patient-email" className="text-[#334155] font-semibold">Email *</Label>
                <Input id="patient-email" name="email" type="email" autoComplete="email" value={patient.email} onChange={(e) => { setPatient({ ...patient, email: e.target.value }); setFieldErrors((x) => ({ ...x, email: undefined })); }} placeholder="you@example.com" className="mt-1 bg-white border-[#CBD5E1] text-[#0F172A]" />
                {fieldErrors.email && <p className="text-xs text-[#DC2626] mt-1">{fieldErrors.email}</p>}
              </div>
              <div>
                <Label htmlFor="patient-phone" className="text-[#334155] font-semibold">Phone *</Label>
                <Input id="patient-phone" name="phone" type="tel" autoComplete="tel" value={patient.phone} onChange={(e) => { setPatient({ ...patient, phone: e.target.value }); setFieldErrors((x) => ({ ...x, phone: undefined })); }} placeholder="0803 123 4567" className="mt-1 bg-white border-[#CBD5E1] text-[#0F172A]" />
                {fieldErrors.phone && <p className="text-xs text-[#DC2626] mt-1">{fieldErrors.phone}</p>}
              </div>
            </div>

            <div className="border-t border-[#F1F5F9] pt-5 space-y-5">
              <h3 className="font-bold text-[#0F172A] flex items-center gap-2"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#DBEAFE] text-[#2563EB]"><Stethoscope className="h-4 w-4" /></span> Choose provider & time</h3>
              <div>
                <Label htmlFor="provider-search" className="text-[#334155] font-semibold">Search providers</Label>
                <div className="relative mt-1">
                  <Search className="h-4 w-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
                  <Input id="provider-search" value={providerSearch} onChange={(e) => setProviderSearch(e.target.value)} placeholder="Search by name or specialty…" className="pl-9 bg-white border-[#CBD5E1] text-[#0F172A]" />
                </div>
              </div>
              {providers.some((p) => p.isHospitalOnlineDoctor) && (
                <div>
                  <Label className="text-[#334155] font-semibold">Hospital doctors online now ({providers.filter((p) => p.isHospitalOnlineDoctor).length})</Label>
                  <div className="mt-2 grid sm:grid-cols-2 gap-2">
                    {providers.filter((p) => p.isHospitalOnlineDoctor).map((p) => (
                      <button key={p.hospitalOnlineDoctorId ?? p.id} type="button" disabled={!p.bookable}
                        onClick={() => { setSelectedProvider(p.id); setMode("online"); setFieldErrors((x) => ({ ...x, provider: undefined, slot: undefined })); }}
                        className="text-left rounded-2xl p-3 border-2 disabled:opacity-60"
                        style={{ backgroundColor: selectedProvider === p.id ? "#7C3AED" : "#EDE9FE", borderColor: "#7C3AED", color: selectedProvider === p.id ? "#FFFFFF" : "#0F172A" }}>
                        <div className="font-black text-sm">🟢 {p.full_name}</div>
                        <div className="text-xs font-bold opacity-80">{p.specialty} · Online consultation</div>
                        <div className="text-sm font-black mt-1">{NGN.format(Math.round((p.consultation_fee_kobo ?? 0) / 100))}</div>
                        {!p.bookable && <div className="text-[11px] font-bold mt-1">Not bookable yet: doctor login or fee missing in Hospital Admin</div>}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <div>
                <Label htmlFor="provider-select" className="text-[#334155] font-semibold">Choose a verified provider *</Label>
                <Select
                  value={selectedProvider}
                  onValueChange={(v) => {
                    setSelectedProvider(v);
                    setFieldErrors((x) => ({ ...x, provider: undefined, slot: undefined }));
                  }}
                >
                  <SelectTrigger id="provider-select" aria-label="Choose a verified provider" className="mt-1 bg-white border-[#CBD5E1] text-[#0F172A]">
                    <SelectValue placeholder={providersLoading ? "Loading providers…" : providers.length ? "Select a provider" : "No active providers yet — approve one in Admin Console"} />
                  </SelectTrigger>
                  <SelectContent className="bg-white">
                    {filteredProviders.map((p) => (
                      <SelectItem key={p.id} value={p.id} disabled={p.bookable === false} className="text-[#0F172A]">
                        {p.isHospitalOnlineDoctor ? "🟢 " : ""}{p.full_name} · {p.specialty || (p.provider_type === "independent_doctor" ? "Doctor" : "Hospital")} · {NGN.format(Math.round((p.consultation_fee_kobo ?? 1500000) / 100))}
                        {p.bookable === false ? " · hours not published yet" : ""}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {providersLoading && <p className="text-xs text-[#64748B] mt-1">Loading verified providers…</p>}
                {providersError && (
                  <div className="mt-2 flex items-center gap-2">
                    <p className="text-xs text-[#DC2626]">{providersError}</p>
                    <button type="button" onClick={loadProviders} className="text-xs font-bold text-[#2563EB] underline">Retry</button>
                  </div>
                )}
                {!providersLoading && !providersError && filteredProviders.length === 0 && <p className="text-xs text-[#64748B] mt-1">No provider matches that search. Clear the search to see all providers.</p>}
                {fieldErrors.provider && <p className="text-xs text-[#DC2626] mt-1">{fieldErrors.provider}</p>}
              </div>

              <div>
                <Label htmlFor="nurse-select" className="text-[#334155] font-semibold">Add a nurse for vitals (optional)</Label>
                <Select value={selectedNurse || "none"} onValueChange={(v) => setSelectedNurse(v === "none" ? "" : v)}>
                  <SelectTrigger id="nurse-select" aria-label="Add a nurse for vitals" className="mt-1 bg-white border-[#CBD5E1] text-[#0F172A]">
                    <SelectValue placeholder="No nurse" />
                  </SelectTrigger>
                  <SelectContent className="bg-white">
                    <SelectItem value="none" className="text-[#0F172A]">No nurse</SelectItem>
                    {nurses.map((n) => (
                      <SelectItem key={n.id} value={n.id} className="text-[#0F172A]">
                        {n.fullName} · {n.specialty} · {NGN.format(Math.round(n.feeKobo / 100))}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {activeNurse && <p className="text-xs text-[#0F766E] mt-1 font-medium">Nurse {activeNurse.fullName} will take vitals before your consultation.</p>}
              </div>

              <div>
                <Label className="text-[#334155] font-semibold">Visit type *</Label>
                <div className="mt-1 grid grid-cols-2 gap-2" role="radiogroup" aria-label="Visit type">
                  {([["physical", "Physical In-Person Visit"], ["online", "Online Virtual Consultation"]] as const).map(([v, l]) => (
                    <Button key={v} type="button" role="radio" aria-checked={mode === v} variant={mode === v ? "default" : "outline"} onClick={() => setMode(v)} className={mode === v ? "bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold border-[#2563EB]" : "bg-white text-[#334155] border-[#CBD5E1] hover:bg-[#F8FAFC] font-semibold"}>
                      {l}
                    </Button>
                  ))}
                </div>
                <p className="text-xs text-[#64748B] mt-1">{mode === "online" ? "You get a secure consultation link by email after payment." : "You visit the provider in person at the booked time."}</p>
              </div>

              <div>
                <Label htmlFor="consult-reason" className="text-[#334155] font-semibold">Reason for consult</Label>
                <Input id="consult-reason" name="reason" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. persistent cough, follow-up" className="mt-1 bg-white border-[#CBD5E1] text-[#0F172A]" />
              </div>

              <div>
                <Label htmlFor="consult-date" className="text-[#334155] font-semibold flex items-center gap-1.5"><Calendar className="h-4 w-4 text-[#0F766E]" /> Date *</Label>
                <Input id="consult-date" name="date" type="date" value={date} min={todayStr} onChange={(e) => { if (e.target.value) setDate(e.target.value); }} className="mt-1 bg-white border-[#CBD5E1] text-[#0F172A]" />
                <p className="text-xs text-[#64748B] mt-1">{formatLongDate(date)}</p>
              </div>

              {selectedProvider && (
                <div>
                  <div id="slots-label" className="text-sm font-bold text-[#0F172A] flex items-center gap-1.5"><Clock className="h-4 w-4 text-[#0F766E]" /> Available time slots *</div>
                  {slotsLoading ? (
                    <div className="text-xs text-[#64748B] mt-2">Loading slots for {formatLongDate(date)}…</div>
                  ) : slotsError ? (
                    <div className="mt-2 flex items-center gap-2"><p className="text-xs text-[#DC2626]">{slotsError}</p><button type="button" onClick={() => setDate((d) => d)} className="text-xs font-bold text-[#2563EB] underline">Retry</button></div>
                  ) : slots.length === 0 ? (
                    <div className="text-xs text-[#64748B] mt-1 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3">No availability on this day. Try another date.</div>
                  ) : (
                    <div role="group" aria-labelledby="slots-label" className="grid grid-cols-3 sm:grid-cols-4 gap-2 mt-2">
                      {slots.map((s) => (
                        <Button
                          key={s.iso}
                          type="button"
                          size="sm"
                          variant={slot === s.iso ? "default" : "outline"}
                          disabled={s.taken}
                          onClick={() => { setSlot(s.iso); setFieldErrors((x) => ({ ...x, slot: undefined })); }}
                          aria-pressed={slot === s.iso}
                          aria-label={`Book the ${s.label} slot`}
                          className={slot === s.iso ? "h-9 text-xs font-bold bg-[#0F766E] hover:bg-[#0D5C56] text-white border-[#0F766E]" : s.taken ? "h-9 text-xs bg-[#F1F5F9] text-[#94A3B8] border-[#E2E8F0] line-through" : "h-9 text-xs bg-white text-[#0F172A] border-[#CBD5E1] hover:bg-[#F0FDF9] hover:border-[#0F766E] font-semibold"}
                        >
                          {s.label}
                        </Button>
                      ))}
                    </div>
                  )}
                  {fieldErrors.slot && <p className="text-xs text-[#DC2626] mt-1">{fieldErrors.slot}</p>}
                  {slot && <p className="text-xs text-[#0F766E] font-semibold mt-2">Selected: {formatLongDate(date)} at {selectedSlotLabel} · {slotMinutes} mins · {mode === "online" ? "Online" : "Physical"}</p>}
                </div>
              )}
            </div>
          </div>

          {/* Right: summary */}
          <div className="lg:col-span-2 space-y-4 lg:sticky lg:top-4">
            <div className="rounded-3xl overflow-hidden bg-white border border-[#E2E8F0] shadow-sm">
              <div className="bg-[#0F766E] px-5 py-4">
                <h2 className="font-bold text-white text-base">Provider consultation fee</h2>
                <p className="text-xs text-[#CCFBF1] mt-0.5">What you pay — no hidden charges.</p>
              </div>
              {!activeProvider ? (
                <div className="m-5 text-center text-sm text-[#64748B] py-8 border-2 border-dashed border-[#E2E8F0] rounded-2xl">
                  Select a verified provider to see their consultation fee.
                </div>
              ) : (
                <div className="p-5">
                  <div className="text-center">
                    <div className="flex items-center justify-center gap-1.5 text-[11px] uppercase tracking-widest text-[#64748B] font-bold"><ShieldCheck className="h-3 w-3 text-[#16A34A]" /> Fee set by {activeProvider.full_name}</div>
                    <div className="text-4xl font-extrabold text-[#0F172A] mt-1">{NGN.format(fee)}</div>
                    <div className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#F0FDF9] border border-[#CCFBF1] text-[#0F766E] text-xs font-semibold px-2.5 py-1">{activeProvider.specialty || "General Consultation"} · {mode === "online" ? "Online" : "Physical"}</div>
                  </div>
                  <div className="mt-5 space-y-2 text-sm">
                    <SplitRow label="Consultation fee" amount={fee} tone="muted" />
                    {activeNurse && <SplitRow label={`Nurse vitals · ${activeNurse.fullName}`} amount={nurseFee} tone="muted" />}
                    <div className="border-t border-[#E2E8F0] pt-2 flex justify-between font-bold text-[#0F172A]">
                      <span>You Pay</span><span>{NGN.format(total)}</span>
                    </div>
                  </div>
                  <div className="mt-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-3 text-xs text-[#475569] space-y-1">
                    <p><strong className="text-[#0F172A]">When:</strong> {slot ? `${formatLongDate(date)} · ${selectedSlotLabel}` : "Pick a date and time"}</p>
                    <p><strong className="text-[#0F172A]">Where:</strong> {mode === "online" ? "Online — link sent by email" : "In person at provider location"}</p>
                    {reason && <p><strong className="text-[#0F172A]">Reason:</strong> {reason}</p>}
                  </div>
                </div>
              )}
            </div>

            <div className="rounded-3xl bg-white border border-[#E2E8F0] p-5 shadow-sm">
              <h3 className="font-bold text-[#0F172A] flex items-center gap-2"><Lock className="h-4 w-4 text-[#16A34A]" /> Secure checkout</h3>
              <ul className="mt-2 text-xs text-[#475569] space-y-1.5">
                <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-[#16A34A] shrink-0" /> Payment via Paystack — card, transfer, or USSD.</li>
                <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-[#16A34A] shrink-0" /> Split payment: provider is paid after your consultation.</li>
                <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-[#16A34A] shrink-0" /> NDPA-compliant. Only you and your provider see clinical details.</li>
              </ul>
              <Button size="lg" onClick={openCheckout} disabled={!canProceed} className="w-full mt-4 bg-[#0F766E] hover:bg-[#0D5C56] text-white font-bold rounded-2xl h-12 px-6 disabled:bg-[#CBD5E1] disabled:text-[#64748B]">
                <CreditCard className="h-5 w-5" /> {canProceed ? `Proceed to Checkout · ${NGN.format(total)}` : "Complete details to continue"}
              </Button>
              {!canProceed && <p className="text-xs text-[#64748B] text-center mt-2">Fill name, valid email, phone, provider and a time slot to unlock checkout.</p>}
            </div>

            {!user && (
              <p className="text-center text-sm text-[#64748B] bg-white border border-[#E2E8F0] rounded-2xl p-4">
                No account needed — just fill in your details and pay. We email your consultation link to you.
              </p>
            )}
          </div>
        </div>
      </main>
      <SiteFooter />
      <ConsentModal
        open={consentOpen}
        onOpenChange={setConsentOpen}
        fee={fee}
        nurseFee={nurseFee}
        total={total}
        commission={commission}
        payout={payout}
        patient={patient}
        providerId={selectedProvider}
        nurseProviderId={selectedNurse || null}
        scheduledAt={slot}
        durationMinutes={slotMinutes}
        reason={reason}
        mode={mode}
        userId={user?.id ?? null}
        hospitalId={activeProvider?.hospitalId ?? null}
        hospitalOnlineDoctorId={activeProvider?.hospitalOnlineDoctorId ?? null}
        doctorUserId={activeProvider?.doctorUserId ?? null}
      />
    </div>
  );
}

function buildSlots(dateStr: string, availability: any[], taken: Set<string>, hospitalOnlineDoctor = false) {
  if (hospitalOnlineDoctor && (!availability || availability.length === 0)) {
    availability = [0,1,2,3,4,5,6].map((d) => ({ day_of_week: d, start_time: "08:00", end_time: "20:00", slot_minutes: 30 }));
  }
  const d = new Date(dateStr + "T00:00:00");
  if (Number.isNaN(d.getTime())) return [];
  const dow = d.getDay();
  const blocks = (availability ?? []).filter((a) => a?.day_of_week === dow);
  const out: { iso: string; label: string; taken: boolean; minutes: number }[] = [];
  const now = new Date();
  const takenNormalized = new Set<string>();
  taken.forEach((t) => {
    takenNormalized.add(t);
    try {
      const dt = new Date(t);
      if (!Number.isNaN(dt.getTime())) takenNormalized.add(dt.toISOString());
    } catch { /* ignore */ }
  });
  for (const b of blocks) {
    const slotMinutes = Number(b.slot_minutes) > 0 ? Number(b.slot_minutes) : 30;
    const [sh, sm] = String(b.start_time ?? "09:00").split(":").map(Number);
    const [eh, em] = String(b.end_time ?? "17:00").split(":").map(Number);
    if ([sh, sm, eh, em].some((n) => Number.isNaN(n))) continue;
    const start = new Date(d); start.setHours(sh, sm || 0, 0, 0);
    const end = new Date(d); end.setHours(eh, em || 0, 0, 0);
    if (end <= start) continue;
    for (let t = new Date(start); t < end; t = new Date(t.getTime() + slotMinutes * 60000)) {
      const iso = t.toISOString();
      const localKey = `${dateStr}T${String(t.getHours()).padStart(2, "0")}:${String(t.getMinutes()).padStart(2, "0")}:00`;
      out.push({
        iso,
        label: t.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        taken: takenNormalized.has(iso) || takenNormalized.has(localKey) || t < now,
        minutes: slotMinutes,
      });
    }
  }
  return out.sort((a, b) => a.iso.localeCompare(b.iso));
}

function SplitRow({ label, amount, tone }: { label: string; amount: number; tone: "muted" | "accent" }) {
  return (
    <div className="flex justify-between">
      <span className={tone === "accent" ? "text-[#0F766E]" : "text-[#64748B]"}>{label}</span>
      <span className="font-semibold text-[#0F172A]">{NGN.format(amount)}</span>
    </div>
  );
}

function ConsentModal({ open, onOpenChange, fee, nurseFee, total, commission, payout, patient, providerId, nurseProviderId, scheduledAt, durationMinutes, reason, mode, userId, hospitalId, hospitalOnlineDoctorId, doctorUserId }: {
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
  hospitalId?: string | null;
  hospitalOnlineDoctorId?: string | null;
  doctorUserId?: string | null;
}) {
  const [scrolledToEnd, setScrolledToEnd] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const initPaystack = useServerFn(initPaystackTransaction);
  const startHospitalOnlinePay = useServerFn(startHospitalOnlineBookingPayment);
  const notify = useServerFn(sendBookingReminder);
  const ensurePatient = useServerFn(getOrCreatePatient);
  const guestBook = useServerFn(createGuestBooking);

  useEffect(() => {
    if (!open) { setScrolledToEnd(false); setAgreed(false); setSubmitting(false); return; }
    // If the consent fits without scrolling (large screens), unlock immediately.
    const t = window.setTimeout(() => {
      const el = scrollRef.current;
      if (el && el.scrollHeight <= el.clientHeight + 4) setScrolledToEnd(true);
    }, 50);
    return () => window.clearTimeout(t);
  }, [open]);

  function onScroll() {
    const el = scrollRef.current;
    if (!el) return;
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 4) setScrolledToEnd(true);
  }

  async function authorize() {
    if (!agreed || submitting) return;
    if (!providerId) return toast.error("Choose a provider first.");
    if (!scheduledAt) return toast.error("Pick a time slot first.");
    if (!patient.full_name.trim() || !isValidEmail(patient.email) || !isValidNigerianPhone(patient.phone)) {
      return toast.error("Check your name, email and phone before paying.");
    }
    if (!(total > 0)) return toast.error("This booking has no valid fee. Please choose another provider.");
    setSubmitting(true);
    // FIX 2026-12-18 v2: resolve hospital online doctor FRESH at payment time.
    // If hospitalOnlineDoctorId arrived empty (merge/link issue), the old code
    // fell through to createGuestBooking -> "Provider not found or no fee set".
    let hospDocId: string | null = hospitalOnlineDoctorId ?? null;
    let hospId: string | null = hospitalId ?? null;
    let docUserId: string | null = doctorUserId ?? null;
    if (!hospDocId) {
      try {
        const rawId = providerId.startsWith("hospital-doctor:") ? providerId.slice("hospital-doctor:".length) : providerId;
        const { data: hd } = await supabase
          .from("hospital_online_doctors")
          .select("*")
          .eq("is_online", true)
          .eq("is_active", true)
          .or(`user_id.eq.${rawId},id.eq.${rawId},staff_id.eq.${rawId}`)
          .limit(1)
          .maybeSingle();
        if (hd) {
          hospDocId = (hd as any).id ?? null;
          hospId = (hd as any).hospital_id ?? hospId;
          docUserId = (hd as any).user_id ?? docUserId;
        }
      } catch {}
    }
    // FIX 2026-12-18: guest + hospital online doctor must NOT go through
    // createGuestBooking - that server function only knows independent
    // providers and throws "Provider not found" for a hospital doctor.
    // Use the same hospital booking + hospital wallet payment path as the
    // signed-in flow below. Booking id is made here so no anon SELECT on
    // bookings is needed after insert.
    if (!userId && hospDocId) {
      try {
        if (!docUserId) throw new Error("This doctor is not linked yet. Please choose another online doctor.");
        const bookingId = crypto.randomUUID();
        const { error: bErr } = await supabase.from("bookings").insert({
          id: bookingId,
          provider_id: docUserId,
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
          hospital_id: hospId,
          hospital_online_doctor_id: hospDocId,
          doctor_user_id: docUserId,
          patient_name: patient.full_name.trim(),
          patient_email: patient.email.trim(),
          patient_phone: patient.phone.trim(),
        });
        if (bErr) throw bErr;
        const { authorizationUrl } = await startHospitalOnlinePay({
          data: {
            bookingId,
            email: patient.email.trim(),
            callbackUrl: `${window.location.origin}/consult/${bookingId}`,
          },
        });
        if (!authorizationUrl) throw new Error("Paystack did not return a checkout link.");
        window.location.href = authorizationUrl;
      } catch (e: any) {
        setSubmitting(false);
        toast.error(e?.message ?? "We couldn't start your booking. Please try again.");
      }
      return;
    }
    if (!userId) {
      try {
        const res: any = await guestBook({
          data: {
            providerId,
            nurseProviderId,
            fullName: patient.full_name.trim(),
            email: patient.email.trim(),
            phone: patient.phone.trim(),
            reason: reason || undefined,
            consultationMode: mode,
            scheduledAt,
            durationMinutes,
            consent: true as const,
            callbackOrigin: window.location.origin,
          },
        });
        if (!res?.authorizationUrl) throw new Error("Paystack did not return a checkout link.");
        window.location.href = res.authorizationUrl;
      } catch (e: any) {
        setSubmitting(false);
        toast.error(e?.message ?? "We couldn't start your booking. Please try again.");
      }
      return;
    }
    let patientId: string;
    try {
      const res: any = await ensurePatient({ data: { fullName: patient.full_name.trim(), phone: patient.phone.trim() } });
      if (!res?.id) throw new Error("Could not open your patient record");
      patientId = res.id;
    } catch (e: any) {
      setSubmitting(false);
      return toast.error(e?.message ?? "Could not create patient record");
    }
    let booking: { id: string } | null = null;
    try {
      const { data, error: bErr } = await supabase.from("bookings").insert({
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
        hospital_id: hospId,
        hospital_online_doctor_id: hospDocId,
        doctor_user_id: docUserId ?? providerId,
        patient_name: patient.full_name.trim(),
        patient_email: patient.email.trim(),
        patient_phone: patient.phone.trim(),
      }).select("id").single();
      if (bErr) throw bErr;
      booking = data as { id: string } | null;
      if (!booking?.id) throw new Error("Booking failed");
    } catch (e: any) {
      setSubmitting(false);
      toast.error(e?.message ?? "Booking failed. Please try again.");
      return;
    }
    notify({ data: { bookingId: booking.id, kind: "booking_confirmed" } }).catch(() => {});
    try {
      const payFn = hospDocId ? startHospitalOnlinePay : initPaystack;
      const { authorizationUrl, reference } = await payFn({
        data: {
          bookingId: booking.id,
          email: patient.email.trim(),
          callbackUrl: `${window.location.origin}/consult/${booking.id}`,
        },
      });
      if (!authorizationUrl) throw new Error("Paystack did not return a checkout link.");
      await supabase.from("payment_attempts").insert({
        booking_id: booking.id, patient_user_id: userId,
        reference,
        amount_kobo: total * 100, status: "initialized",
      });
      window.location.href = authorizationUrl;
    } catch (e: any) {
      setSubmitting(false);
      const reasonMsg = e?.message ?? "Paystack init failed";
      await supabase.from("payment_attempts").insert({
        booking_id: booking.id, patient_user_id: userId,
        reference: `failed-${Date.now()}`, amount_kobo: total * 100,
        status: "failed", failure_reason: reasonMsg,
      });
      toast.error(`${reasonMsg}. You can retry from your appointments list.`, { duration: 8000 });
      navigate({ to: "/payment-success", search: { booking: booking.id, reference: undefined } });
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl bg-white text-[#0F172A] border-[#E2E8F0]">
        <DialogHeader>
          <DialogTitle className="text-[#0F172A] flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-[#0F766E]" /> D-Coramed Telehealth Informed Consent
          </DialogTitle>
        </DialogHeader>

        <div className="rounded-2xl bg-[#F0FDF9] border border-[#CCFBF1] p-3 text-sm text-[#0F172A] flex justify-between">
          <span>You pay <strong>{NGN.format(total)}</strong></span>
          <span className="text-[#475569]">{mode === "online" ? "Online" : "Physical"} · {durationMinutes} mins</span>
        </div>

        <div ref={scrollRef} onScroll={onScroll}
             className="h-64 overflow-y-auto rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-sm leading-relaxed space-y-3 text-[#334155]">
          <p><strong className="text-[#0F172A]">1. Nature of Service.</strong> D-Coramed, operated by Dan Logic Web Solutions, is a technology marketplace connecting patients with independently licensed medical practitioners registered with the Medical and Dental Council of Nigeria (MDCN). Dan Logic Web Solutions is a pure IT intermediary and assumes zero clinical liability.</p>
          <p><strong className="text-[#0F172A]">2. Limitations of Telemedicine.</strong> Remote consultations cannot replace physical examination. Diagnoses may be limited. If your symptoms worsen or become severe, seek in-person care immediately.</p>
          <p><strong className="text-[#0F172A]">3. Emergency Disclaimer.</strong> D-Coramed is <strong>not</strong> an emergency service. Do not use this platform for chest pain, heavy bleeding, breathing difficulty, or any life-threatening condition. Proceed directly to the nearest hospital emergency department.</p>
          <p><strong className="text-[#0F172A]">4. Controlled Substances.</strong> Controlled narcotics (including tramadol, codeine, diazepam, fentanyl, morphine) will <strong>not</strong> be prescribed via this platform. You will be referred to a physical clinic for supervised evaluation.</p>
          <p><strong className="text-[#0F172A]">5. NDPA Data Processing.</strong> Your data is processed under the Nigeria Data Protection Act 2023. Clinical logs are protected by row-level security — only you and your assigned provider may view them; Dan Logic administrators cannot access clinical dialogue.</p>
          <p><strong className="text-[#0F172A]">6. Payment.</strong> You authorise a single secure Paystack transaction of {NGN.format(total)} for this consultation. No other charge is made for this booking.</p>
          <p><strong className="text-[#0F172A]">7. Consent to Record.</strong> The consultation may be logged (chat, clinical notes, prescriptions) for regulatory and continuity-of-care purposes, protected by NDPA safeguards.</p>
          <p><strong className="text-[#0F172A]">8. Right to Withdraw.</strong> You may terminate the consultation at any time. Refund policy follows the provider&apos;s discretion and MDCN telemedicine guidelines.</p>
          <p className="text-[#0F766E] font-bold">You must scroll to the very bottom of this notice before you can agree.</p>
        </div>

        <div className={`rounded-xl border p-4 transition ${scrolledToEnd ? "border-[#0F766E] bg-[#F0FDF9]" : "border-[#E2E8F0] bg-[#F8FAFC] opacity-70"}`}>
          <div className="flex items-start gap-3">
            <Checkbox id="agree" disabled={!scrolledToEnd} checked={agreed} onCheckedChange={(v) => setAgreed(v === true)} className="border-[#94A3B8]" />
            <label htmlFor="agree" className={`text-sm ${scrolledToEnd ? "text-[#0F172A]" : "text-[#64748B]"}`}>
              I have read and understood the D-Coramed Telehealth Informed Consent and Emergency Disclaimer, and I agree to proceed.
            </label>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          {!scrolledToEnd && (
            <div className="flex items-center gap-2 text-xs text-[#64748B]">
              <Lock className="h-3.5 w-3.5" /> Controls unlock after you scroll through the full consent text.
            </div>
          )}
          <Button size="lg" onClick={authorize} disabled={!agreed || submitting} className="w-full bg-[#0F766E] hover:bg-[#0D5C56] text-white font-bold disabled:bg-[#CBD5E1] disabled:text-[#64748B]">
            <CreditCard className="h-5 w-5" />
            {submitting ? "Authorizing..." : `Authorize Secure Paystack Transaction · ${NGN.format(total)}`}
          </Button>
          <p className="text-center text-xs text-[#64748B]">Secure via Paystack · You will be redirected to complete payment · Then to your consultation page. · v18.2</p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
