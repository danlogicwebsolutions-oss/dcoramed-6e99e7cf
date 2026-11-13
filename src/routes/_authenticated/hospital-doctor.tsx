import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity, AlertTriangle, BarChart3, Bell, CheckCircle2, ClipboardList, Clock, FileText,
  FlaskConical, History, Loader2, Pill, Plus, RefreshCw, Search, Send, Settings, ShieldCheck,
  Star, Stethoscope, X,
} from "lucide-react";
import { CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useHospital } from "@/hooks/use-hospital";
import { useHospitalLogo } from "@/hooks/use-hospital-logo";
import { DoctorDiagnosisPanel, QuickLabRequest } from "@/components/hospital/doctor-dashboard-panels";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SelectOrCustom } from "@/components/select-or-custom";
import StaffSessionBanner from "@/components/StaffSessionBanner";
import {
  DOSE_AMOUNTS, DOSE_UNITS, DURATIONS, FREQUENCIES, MedicationSearch, QUANTITY_OPTIONS,
} from "@/components/clinical-search";

export const Route = createFileRoute("/_authenticated/hospital-doctor")({
  head: () => ({
    meta: [
      { title: "Doctor Dashboard" },
      { name: "description", content: "Doctor dashboard with patient queue, vitals, labs, prescriptions and analytics." },
      { property: "og:title", content: "Doctor Dashboard" },
      { property: "og:description", content: "Doctor dashboard with patient queue, vitals, labs, prescriptions and analytics." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: DoctorWorkstation,
});

type Any = Record<string, any>;
const db = supabase as any;
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function initials(name?: string | null) {
  return (name || "?").split(" ").filter(Boolean).slice(0, 2).map((s) => s[0]?.toUpperCase()).join("");
}
function age(dob?: string | null) {
  if (!dob) return null;
  const d = new Date(dob);
  return Math.floor((Date.now() - d.getTime()) / (365.25 * 86400000));
}
function hhmm(iso: string) {
  return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
}

function DoctorWorkstation() {
  const ctx = useHospital();
  const { user } = useAuth();
  const navigate = useNavigate();
  const hospitalId = ctx.hospital?.id ?? null;
  const logoUrl = useHospitalLogo(ctx.hospital?.logo_path ?? null);

  const [loading, setLoading] = useState(true);
  const [staff, setStaff] = useState<Any | null>(null);
  const [department, setDepartment] = useState<string | null>(null);
  const [queue, setQueue] = useState<Any[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [vital, setVital] = useState<Any | null>(null);
  const [labs, setLabs] = useState<Any[]>([]);
  const [rx, setRx] = useState<Any[]>([]);
  const [note, setNote] = useState("");
  const [noteId, setNoteId] = useState<string | null>(null);
  const [savingNote, setSavingNote] = useState(false);
  const [search, setSearch] = useState("");
  const [reviewOnly, setReviewOnly] = useState(false);
  const [history, setHistory] = useState<Any[]>([]);
  const [casesCount, setCasesCount] = useState(0);
  const [rxForm, setRxForm] = useState<Any | null>(null);
  const [nhisDrugs, setNhisDrugs] = useState<any[]>([]);
  const [showAllDrugs, setShowAllDrugs] = useState(false);
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => { void db.from("nhis_drugs").select("id, code, name, strength, price_nhis, is_approved").eq("is_approved", true).order("name").then(({data}) => setNhisDrugs(data ?? [])); }, [hospitalId]);
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(t);
  }, []);

  const loadAll = useCallback(async () => {
    if (!hospitalId || !user) { setLoading(false); return; }
    setLoading(true);
    try {
      const since = new Date(Date.now() - 30 * 86400000).toISOString();
      const [staffRes, queueRes, histRes] = await Promise.all([
        db.from("hospital_staff").select("id, full_name, job_role, license_number, staff_code, department_id, created_at")
          .eq("hospital_id", hospitalId).eq("user_id", user.id).maybeSingle(),
        db.from("hospital_encounters").select("id, created_at, chief_complaint, stage, status, hospital_patient_id, encounter_number, assigned_doctor_staff_id")
          .eq("hospital_id", hospitalId).in("stage", ["doctor", "review"]).eq("status", "open")
          .order("created_at", { ascending: true }).limit(60),
        db.from("hospital_encounters").select("id, created_at, closed_at, stage, status, assigned_doctor_staff_id")
          .eq("hospital_id", hospitalId).gte("created_at", since).limit(2000),
      ]);
      if (queueRes.error) throw queueRes.error;
      const st = staffRes.data ?? null;
      setStaff(st);
      if (st?.department_id) {
        const { data: dep } = await db.from("hospital_departments").select("name").eq("id", st.department_id).maybeSingle();
        setDepartment(dep?.name ?? null);
      }
      if (st?.id) {
        const { count } = await db.from("hospital_encounters").select("id", { count: "exact", head: true })
          .eq("hospital_id", hospitalId).eq("assigned_doctor_staff_id", st.id);
        setCasesCount(count ?? 0);
      }
      const enc: Any[] = queueRes.data ?? [];
      const ids = [...new Set(enc.map((e) => e.hospital_patient_id).filter(Boolean))];
      const { data: pts } = ids.length
        ? await db.from("hospital_patients").select("id, full_name, mrn, gender, date_of_birth, allergies, payer_type, hmo_name, hmo_enrollee_id, nhis_id").in("id", ids)
        : { data: [] };
      const byId = new Map((pts ?? []).map((p: Any) => [p.id, p]));
      const rows: Any[] = enc.map((e) => ({ ...e, patient: byId.get(e.hospital_patient_id) ?? null }));
      setQueue(rows);
      setHistory(histRes.data ?? []);
      const firstId: string | null = (rows[0] as Any | undefined)?.id ?? null;
      setSelectedId((cur) => (cur && rows.some((r: Any) => r.id === cur) ? cur : firstId));
    } catch (e: any) {
      toast.error(e.message ?? "Could not load the doctor queue");
    } finally {
      setLoading(false);
    }
  }, [hospitalId, user]);

  useEffect(() => { void loadAll(); }, [loadAll]);

  useEffect(() => {
    if (!hospitalId) return;
    const ch = supabase.channel(`doctor-ws-${hospitalId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "hospital_encounters", filter: `hospital_id=eq.${hospitalId}` }, () => void loadAll())
      .subscribe();
    return () => { void supabase.removeChannel(ch); };
  }, [hospitalId, loadAll]);

  const selected = queue.find((q) => q.id === selectedId) ?? null;

  const loadSelected = useCallback(async () => {
    if (!selectedId || !hospitalId) { setVital(null); setLabs([]); setRx([]); setNote(""); setNoteId(null); return; }
    const [v, l, p, n] = await Promise.all([
      db.from("hospital_vitals").select("*").eq("hospital_id", hospitalId).eq("encounter_id", selectedId).order("created_at", { ascending: false }).limit(1).maybeSingle(),
      db.from("hospital_diagnostic_orders").select("id, order_kind, tests, status, result_notes, result_uploaded_at, created_at").eq("hospital_id", hospitalId).eq("encounter_id", selectedId).order("created_at", { ascending: false }).limit(5),
      db.from("hospital_prescriptions").select("id, medication, dosage, frequency, duration, quantity, route, status, created_at").eq("hospital_id", hospitalId).eq("encounter_id", selectedId).order("created_at", { ascending: false }),
      db.from("hospital_clinical_notes").select("id, plan, finalized_at").eq("hospital_id", hospitalId).eq("encounter_id", selectedId).is("finalized_at", null).order("created_at", { ascending: false }).limit(1).maybeSingle(),
    ]);
    setVital(v.data ?? null);
    setLabs(l.data ?? []);
    setRx(p.data ?? []);
    setNote(n.data?.plan ?? "");
    setNoteId(n.data?.id ?? null);
  }, [selectedId, hospitalId]);

  useEffect(() => { void loadSelected(); }, [loadSelected]);

  const saveNote = async (finalize: boolean) => {
    if (!selected || !hospitalId || !user) return toast.error("Select a patient from the queue first");
    if (!note.trim()) return toast.error("Write the consultation note first");
    setSavingNote(true);
    const payload: Any = {
      hospital_id: hospitalId, encounter_id: selected.id, author_user_id: user.id,
      presenting_complaint: selected.chief_complaint ?? null, plan: note.trim(),
      finalized_at: finalize ? new Date().toISOString() : null,
    };
    const res = noteId
      ? await db.from("hospital_clinical_notes").update(payload).eq("id", noteId).select("id").single()
      : await db.from("hospital_clinical_notes").insert(payload).select("id").single();
    setSavingNote(false);
    if (res.error) return toast.error(res.error.message);
    if (finalize) { setNote(""); setNoteId(null); toast.success("Note added to the patient's chart"); }
    else { setNoteId(res.data.id); toast.success("Draft saved"); }
  };

  /** Joins the dose amount + unit dropdowns into the single dosage text the chart stores. */
  const buildRxItem = (form: Any): Any => {
    const dose = [String(form.doseValue ?? "").trim(), String(form.doseUnit ?? "").trim()].filter(Boolean).join(" ");
    return { ...form, dosage: form.dosage || dose || null };
  };

  const addPrescription = async (item: Any) => {
    if (!selected || !hospitalId || !user) return toast.error("Select a patient first");
    if (!item.medication?.trim()) return toast.error("Enter the medicine name");
    setBusy(true);
    const _selPatient: any = (typeof selectedPatient !== "undefined" ? selectedPatient : null) ?? (patients as any[])?.find((pp: any) => pp.id === selected?.hospital_patient_id);
      const _payer = String(_selPatient?.payer_type || "").toLowerCase();
      const _isInsurance = ["nhis","hmo"].includes(_payer);
      if (_isInsurance && !showAllDrugs && rxForm?.medication) {
        const _ok = nhisDrugs.some((d: any) => d.name.toLowerCase() === String(rxForm.medication).toLowerCase() || String(rxForm.medication).toLowerCase().includes(d.name.toLowerCase()));
        if (!_ok) { toast.error(`"${rxForm.medication}" is NOT on NHIS drug list. Use NHIS drug or enable "Show all drugs" override.`); return; }
      }
      const { error } = await db.from("hospital_prescriptions").insert({
      hospital_id: hospitalId, encounter_id: selected.id, prescribed_by: user.id,
      medication: item.medication.trim(), dosage: item.dosage || null, frequency: item.frequency || null,
      duration: item.duration || null, quantity: item.quantity ? Number(item.quantity) : null, route: item.route || "oral",
    });
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success("Prescription added");
    setRxForm(null);
    void loadSelected();
  };

  const renewRx = () => {
    const last = rx[0];
    if (!last) return toast.error("No previous prescription to renew for this patient");
    void addPrescription({ ...last });
  };

  const interactionCheck = () => {
    if (!selected) return toast.error("Select a patient first");
    const allergies = String(selected.patient?.allergies ?? "").toLowerCase();
    const meds = rx.map((r) => String(r.medication).toLowerCase());
    const allergyHits = allergies ? meds.filter((m) => allergies.split(/[,;\s]+/).some((a) => a.length > 2 && m.includes(a))) : [];
    const dupes = meds.filter((m, i) => meds.indexOf(m) !== i);
    if (allergyHits.length) toast.error(`Allergy warning: ${allergyHits.join(", ")}`);
    else if (dupes.length) toast.warning(`Duplicate medicine: ${[...new Set(dupes)].join(", ")}`);
    else toast.success(meds.length ? "No allergy or duplicate conflicts found" : "No medicines prescribed yet");
  };

  const sendToPharmacy = async () => {
    if (!selected) return toast.error("Select a patient first");
    if (!rx.length) return toast.error("Add at least one prescription first");
    setBusy(true);
    const { error } = await db.from("hospital_encounters").update({ stage: "pharmacy" }).eq("id", selected.id).eq("hospital_id", hospitalId);
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success("Sent to pharmacy");
    void loadAll();
  };

  const logout = async () => {
    await supabase.auth.signOut();
    navigate({ to: "/auth" });
  };

  // Analytics
  const weekly = useMemo(() => {
    const out: { day: string; all: number; mine: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - i);
      const next = new Date(d); next.setDate(d.getDate() + 1);
      const inDay = history.filter((h) => { const t = new Date(h.created_at); return t >= d && t < next; });
      out.push({ day: DAYS[d.getDay()], all: inDay.length, mine: staff?.id ? inDay.filter((h) => h.assigned_doctor_staff_id === staff.id).length : 0 });
    }
    return out;
  }, [history, staff]);

  const outcomes = useMemo(() => {
    const total = history.length || 1;
    const completed = history.filter((h) => h.status !== "open" || h.stage === "completed").length;
    const review = history.filter((h) => h.status === "open" && h.stage === "review").length;
    const follow = Math.max(0, history.length - completed - review);
    return [
      { name: "Completed", value: completed, pct: Math.round((completed / total) * 100), color: "var(--primary)" },
      { name: "Pending Review", value: review, pct: Math.round((review / total) * 100), color: "var(--accent)" },
      { name: "Follow-up", value: follow, pct: Math.round((follow / total) * 100), color: "var(--muted-foreground)" },
    ];
  }, [history]);

  const avgMinutes = useMemo(() => {
    const closed = history.filter((h) => h.closed_at);
    if (!closed.length) return null;
    const sum = closed.reduce((s, h) => s + (new Date(h.closed_at).getTime() - new Date(h.created_at).getTime()), 0);
    return Math.round(sum / closed.length / 60000);
  }, [history]);

  const reviewCount = queue.filter((q) => q.stage === "review").length;
  const criticalVital = vital && ((vital.spo != null && vital.spo < 92) || (vital.temperature_c != null && vital.temperature_c >= 38.5) || (vital.systolic_bp != null && vital.systolic_bp >= 180));
  const years = staff?.created_at ? Math.max(0, Math.floor((Date.now() - new Date(staff.created_at).getTime()) / (365.25 * 86400000))) : 0;

  const visible = queue.filter((q) => {
    if (reviewOnly && q.stage !== "review") return false;
    if (!search.trim()) return true;
    const s = search.toLowerCase();
    return [q.patient?.full_name, q.patient?.mrn, q.chief_complaint, q.encounter_number].some((v) => String(v ?? "").toLowerCase().includes(s));
  });

  if (ctx.loading || (loading && !queue.length && hospitalId)) {
    return <div className="flex min-h-screen items-center justify-center bg-background"><Loader2 className="h-7 w-7 animate-spin text-primary" /></div>;
  }
  if (!hospitalId) {
    return <div className="flex min-h-screen items-center justify-center bg-background p-6 text-center text-muted-foreground">Your account isn't linked to a hospital yet. Ask your hospital administrator to add you as staff.</div>;
  }
  if (!ctx.isOwner && ctx.jobRole !== "doctor" && ctx.jobRole !== "hospital_admin") {
    return <div className="flex min-h-screen items-center justify-center bg-background p-6 text-center text-muted-foreground">The Doctor Workstation is only available to doctors and the hospital administrator.</div>;
  }

  const p = selected?.patient;
  const doctorName = staff?.full_name || user?.user_metadata?.full_name || user?.email || "Doctor";
  // LAYOUT ONLY: min-w-0 + overflow-hidden so cards can shrink instead of scattering
  const card = "rounded-2xl border border-border bg-card/80 shadow-sm min-w-0 overflow-hidden";

  return (
    <div className="min-h-screen bg-muted overflow-x-hidden">
      <StaffSessionBanner />
      {/* LAYOUT ONLY: full width on small screens, centered max width on large */}
      <div className="mx-auto w-full max-w-[1400px] px-2 sm:px-4 lg:px-6 py-3 sm:py-6">
        <div className="overflow-hidden rounded-3xl bg-background shadow-xl">
        {/* Header - LAYOUT ONLY: stacks on mobile */}
        <header className="flex flex-col gap-3 bg-gradient-to-r from-primary to-primary-bright px-4 py-4 text-primary-foreground sm:px-6 lg:flex-row lg:flex-wrap lg:items-center">
          <div className="flex min-w-0 items-center gap-3">
            {logoUrl
              ? <img src={logoUrl} alt={ctx.hospital?.name ?? "Hospital logo"} className="h-11 w-11 shrink-0 rounded-lg bg-card object-contain p-1" />
              : <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary-foreground/15"><Stethoscope className="h-6 w-6 text-accent" /></div>}
            <span className="min-w-0 truncate text-xl font-semibold uppercase tracking-wide text-accent sm:text-2xl">{ctx.hospital?.name || "Hospital"}</span>
          </div>
          <div className="flex w-full min-w-0 flex-wrap items-center gap-3 lg:ml-auto lg:w-auto lg:flex-1 lg:justify-end">
            <label className="flex min-w-0 w-full max-w-sm flex-1 items-center gap-2 rounded-lg bg-accent/70 px-3 py-2 text-accent-foreground sm:min-w-[200px]">
              <Search className="h-4 w-4 shrink-0" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search patient, record, lab..." className="w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-accent-foreground/70" />
              {search && <button onClick={() => setSearch("")} aria-label="Clear search"><X className="h-4 w-4 shrink-0" /></button>}
            </label>
            <button onClick={() => { setReviewOnly(true); document.getElementById("doctor-queue")?.scrollIntoView({ behavior: "smooth" }); }} className="relative shrink-0" aria-label="Patients waiting for review">
              <Bell className="h-6 w-6 text-accent" />
              {reviewCount > 0 && <span className="absolute -right-1 -top-1 rounded-full bg-accent px-1.5 text-[10px] font-bold text-accent-foreground">{reviewCount}</span>}
            </button>
            <Link to="/workflow-guide" aria-label="Settings and guide" className="shrink-0"><Settings className="h-6 w-6 text-primary-foreground/90" /></Link>
            <span className="hidden items-center gap-1.5 border-l border-primary-foreground/30 pl-3 text-sm md:flex"><span className="h-2 w-2 shrink-0 rounded-full bg-accent" />Online • Secure</span>
            <button onClick={logout} className="shrink-0 rounded-lg border border-primary-foreground/50 px-4 py-1.5 text-sm font-semibold hover:bg-primary-foreground/10">Logout</button>
          </div>
        </header>

        {/* LAYOUT ONLY: 1 col phone, 2 cols tablet, 3 cols desktop. items-start stops cards stretching / scattering */}
        <div className="grid grid-cols-1 gap-4 p-3 sm:p-5 lg:p-6 xl:grid-cols-3 xl:gap-5 items-start">
          {/* Left column */}
          <div className="min-w-0 space-y-4 sm:space-y-5">
            <section className={`${card} relative p-5 sm:p-6 text-center`}>
              <span className="absolute left-0 top-0 rounded-br-xl bg-primary px-4 py-1 text-xs font-bold uppercase tracking-wide text-primary-foreground">Doctor Profile</span>
              <div className="mx-auto mt-4 flex h-28 w-28 sm:h-32 sm:w-32 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary-bright text-3xl sm:text-4xl font-bold text-primary-foreground ring-4 ring-accent/40">{initials(doctorName)}</div>
              <h2 className="mt-4 break-words text-xl sm:text-2xl font-semibold text-primary">Dr. {doctorName.replace(/^dr\.?\s*/i, "")}</h2>
              <p className="break-words text-sm text-muted-foreground">{department || "General Medicine"} • Staff No. {staff?.staff_code || "—"}</p>
              <div className="mt-4 grid grid-cols-3 divide-x divide-border text-left">
                <Stat icon={<Stethoscope className="h-6 w-6" />} label="Years:" value={`${years}${years ? "+" : ""}`} />
                <Stat icon={<ClipboardList className="h-6 w-6" />} label="Cases:" value={casesCount.toLocaleString()} />
                <Stat icon={<FileText className="h-6 w-6 text-accent" />} label="Today:" value={<span className="flex items-center gap-1">{queue.length}<Star className="h-4 w-4 fill-accent text-accent" /></span>} />
              </div>
              <Link to="/my-profile" className="mt-5 inline-block rounded-full bg-primary px-8 sm:px-10 py-2 font-semibold text-primary-foreground hover:bg-primary-bright">View Profile</Link>
            </section>

            <section className={`${card} p-4 sm:p-5`}>
              <div className="flex min-w-0 gap-3">
                <FileText className="mt-1 h-6 w-6 shrink-0 text-muted-foreground" />
                <div className="min-w-0">
                  <h3 className="text-base sm:text-lg font-semibold uppercase tracking-wide">Patient Vitals</h3>
                  {p ? <>
                    <p className="break-words text-sm">{p.full_name}{age(p.date_of_birth) != null ? `, ${age(p.date_of_birth)}${(p.gender || "")[0]?.toUpperCase() ?? ""}` : ""} • MRN #{p.mrn}</p>
                    <p className="text-xs text-muted-foreground">{selected?.stage === "review" ? "Doctor review" : "In Consultation"} • Vitals {vital ? <span className="text-primary">● Live</span> : "not recorded"}</p>
                  </> : <p className="text-sm text-muted-foreground">Select a patient from today's queue</p>}
                </div>
              </div>
              <svg viewBox="0 0 400 60" className="my-3 h-14 w-full text-primary" preserveAspectRatio="none">
                <polyline fill="none" stroke="currentColor" strokeWidth="1.6" points="0,40 30,40 40,35 48,40 60,40 66,5 72,55 78,40 100,40 110,35 118,40 130,40 136,5 142,55 148,40 170,40 180,35 188,40 200,40 206,5 212,55 218,40 240,40 250,35 258,40 270,40 276,5 282,55 288,40 310,40 320,35 328,40 340,40 346,5 352,55 358,40 400,40" />
              </svg>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                <Vital label="Heart Rate" value={vital?.pulse_bpm} unit="BPM" status={vital?.pulse_bpm ? (vital.pulse_bpm > 100 || vital.pulse_bpm < 60 ? "Check" : "Normal") : "—"} />
                <Vital label="Blood Pressure" value={vital?.systolic_bp ? `${vital.systolic_bp}/${vital.diastolic_bp ?? "–"}` : null} unit="mmHg" status={vital?.systolic_bp ? (vital.systolic_bp >= 140 ? "High" : "Stable") : "—"} />
                <Vital label="SpO2" value={vital?.spo} unit="%" status={vital?.spo ? (vital.spo < 94 ? "Low" : "Normal") : "—"} />
                <Vital label="Temperature" value={vital?.temperature_c} unit="°C" status={vital?.temperature_c ? (vital.temperature_c >= 37.5 ? "Fever" : "Normal") : "—"} />
              </div>
            </section>

            <section className={`${card} p-4 sm:p-5`}>
              <h3 className="flex min-w-0 items-center gap-3 text-base sm:text-lg font-semibold uppercase tracking-wide"><ClipboardList className="h-6 w-6 shrink-0 text-muted-foreground" /><span className="min-w-0 truncate">Consultation Notes</span></h3>
              <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={6} disabled={!selected}
                placeholder={selected ? "History, examination, assessment and plan…" : "Select a patient to write notes"}
                className="mt-3 w-full resize-none rounded-lg bg-transparent text-sm leading-relaxed outline-none placeholder:text-muted-foreground" />
              <div className="mt-3 grid grid-cols-2 gap-3">
                <button disabled={savingNote} onClick={() => saveNote(false)} className="rounded-lg border border-border py-2 font-medium hover:bg-muted disabled:opacity-50">Save Draft</button>
                <button disabled={savingNote} onClick={() => saveNote(true)} className="rounded-lg bg-primary py-2 font-semibold text-primary-foreground hover:bg-primary-bright disabled:opacity-50">{savingNote ? "Saving…" : "Add Note"}</button>
              </div>
            </section>
          </div>

          {/* Middle + right - LAYOUT ONLY: spans 2 cols only on desktop, stacks below on mobile */}
          <div className="min-w-0 space-y-4 sm:space-y-5 xl:col-span-2">
            {/* LAYOUT ONLY: 1 col on phone, 2 cols on tablet+ */}
            <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2 items-start">
              <section id="doctor-queue" className={`${card} p-4 sm:p-5`}>
                <div className="flex min-w-0 items-start gap-3">
                  <Clock className="mt-0.5 h-6 w-6 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <h3 className="text-base sm:text-lg font-semibold uppercase tracking-wide">Today's Patient Queue</h3>
                    <p className="break-words text-sm text-muted-foreground">{now.toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" })} • {queue.length} Patients • {now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</p>
                  </div>
                  <button onClick={() => void loadAll()} aria-label="Refresh queue" className="shrink-0"><RefreshCw className="h-4 w-4 text-muted-foreground" /></button>
                </div>
                <div className="mt-4 max-h-[440px] overflow-y-auto overflow-x-hidden rounded-xl border border-border/60 bg-background/60">
                  {visible.length === 0 && <p className="p-8 text-center text-sm text-muted-foreground">{reviewOnly ? "No patients waiting for review" : "No patients waiting for the doctor"}</p>}
                  {visible.map((q) => {
                    const isSel = q.id === selectedId;
                    const badge = isSel ? "Now" : q.stage === "review" ? "Review" : "Waiting";
                    return (
                      <button key={q.id} onClick={() => setSelectedId(q.id)} className={`flex w-full min-w-0 items-center gap-3 border-b border-border/60 px-3 py-3 text-left last:border-0 hover:bg-muted/60 ${isSel ? "bg-muted/70" : ""}`}>
                        <span className="w-11 shrink-0 text-sm text-muted-foreground">{hhmm(q.created_at)}</span>
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">{initials(q.patient?.full_name)}</span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-medium">{q.patient?.full_name || "Patient"}</span>
                          <span className="block truncate text-sm">{q.chief_complaint || "No complaint recorded"}</span>
                          <span className="block text-xs text-muted-foreground">{q.stage === "review" ? "Results ready" : isSel ? "In Consultation" : "Checked In"}</span>
                        </span>
                        <span className={`shrink-0 rounded-full px-3 py-0.5 text-xs font-semibold ${isSel ? "bg-primary text-primary-foreground" : "border border-accent bg-accent/20 text-accent-foreground"}`}>{badge}</span>
                      </button>
                    );
                  })}
                </div>
                {/* LAYOUT ONLY: was button-inside-button (invalid HTML = scattering). Now div + 2 buttons */}
                <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
                  <button onClick={() => setReviewOnly((v) => !v)} className="font-medium text-primary underline">
                    {reviewOnly ? "Show all patients" : `${reviewCount} waiting for review`} →
                  </button>
                  <button onClick={()=>window.location.href="/hospital-patients"} className="bg-[#0056D2] text-white px-3 py-1.5 rounded-full text-[11px] font-bold">👤 View Patient Profile →</button>
                </div>
              </section>

              <div className="min-w-0 space-y-4 sm:space-y-5">
                <section className={`${card} p-4 sm:p-5`}>
                  <h3 className="flex min-w-0 items-center gap-3 text-base sm:text-lg font-semibold uppercase tracking-wide"><FlaskConical className="h-6 w-6 shrink-0" /><span className="min-w-0 truncate">Lab Results Preview</span></h3>
                  <div className="mt-3 space-y-3">
                    {!selected && <p className="text-sm text-muted-foreground">Select a patient to see results.</p>}
                    {selected && labs.length === 0 && <p className="text-sm text-muted-foreground">No lab or scan requests for this visit.</p>}
                    {labs.slice(0, 3).map((l) => {
                      const done = !!l.result_uploaded_at || l.status === "completed" || l.status === "reviewed";
                      const tests = Array.isArray(l.tests) ? l.tests.map((t: any) => (typeof t === "string" ? t : t?.name)).filter(Boolean).join(", ") : String(l.tests ?? l.order_kind);
                      return (
                        <div key={l.id} className="flex min-w-0 gap-3">
                          {done ? <CheckCircle2 className="h-6 w-6 shrink-0 fill-primary text-primary-foreground" /> : <AlertTriangle className="h-6 w-6 shrink-0 text-accent" />}
                          <div className="min-w-0">
                            <p className="truncate font-medium">{tests || l.order_kind}</p>
                            <p className="truncate text-sm">{l.result_notes || (done ? "Result ready" : `Status: ${l.status}`)}</p>
                            <p className="break-words text-xs text-muted-foreground">{new Date(l.result_uploaded_at || l.created_at).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <Link to="/hospital-patients" search={{ patient: selected?.hospital_patient_id ?? undefined, tab: "results" }} className="mt-4 block rounded-full bg-primary py-2 text-center font-semibold text-primary-foreground hover:bg-primary-bright">View Full Labs →</Link>
                </section>

                <section className={`${card} p-4 sm:p-5`}>
                  <h3 className="flex min-w-0 items-center gap-3 text-base sm:text-lg font-semibold uppercase tracking-wide"><Pill className="h-6 w-6 shrink-0" /><span className="min-w-0 truncate">Prescription Quick Actions</span></h3>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <QA onClick={renewRx} disabled={busy}><RefreshCw className="h-4 w-4" />Renew Rx</QA>
                    <QA onClick={() => selected ? navigate({ to: "/hospital-patients", search: { patient: selected.hospital_patient_id, tab: undefined } }) : toast.error("Select a patient first")}><History className="h-4 w-4" />History</QA>
                    <QA onClick={() => setRxForm({ route: "oral", doseUnit: "mg" })}><Plus className="h-4 w-4 rounded-full bg-accent" />New Prescription</QA>
                    <QA onClick={interactionCheck}><ShieldCheck className="h-4 w-4" />Drug Interaction Check</QA>
                    <QA onClick={sendToPharmacy} disabled={busy}><Send className="h-4 w-4" />Send to Pharmacy</QA>
                    <QA onClick={() => document.getElementById("doctor-diagnosis")?.scrollIntoView({ behavior: "smooth", block: "center" })}><FileText className="h-4 w-4" />Diagnosis (ICD-10)</QA>
                    <QA onClick={() => document.getElementById("quick-lab")?.scrollIntoView({ behavior: "smooth", block: "center" })}><FlaskConical className="h-4 w-4" />Lab Request</QA>
                  </div>
                  {rxForm && (
                    <div className="mt-3 min-w-0 space-y-3 rounded-lg border border-border p-3 text-sm">
                      <div className="min-w-0">
                        <label className="mb-1 block text-xs font-medium text-muted-foreground">Medication</label>
                        {(() => { const _pp: any = (patients as any[])?.find((pp: any) => pp.id === selected?.hospital_patient_id); const _pay = String(_pp?.payer_type || "").toLowerCase(); const _ins = ["nhis","hmo"].includes(_pay); if (!_ins) return null; return (<div className="rounded-lg border-2 border-blue-300 bg-blue-50 p-3 space-y-2"><p className="text-xs font-bold text-blue-900">🏥 {_pay.toUpperCase()} Patient — NHIS Drug List Only ({nhisDrugs.length} drugs)</p><p className="text-[11px] text-blue-800">HMO: {_pp?.hmo_name || "—"} · Enrollee: {_pp?.hmo_enrollee_id || _pp?.nhis_id || "—"}</p><div className="flex flex-wrap gap-1">{nhisDrugs.map((d: any) => (<button key={d.id} type="button" onClick={() => setRxForm({ ...rxForm, medication: d.name, generic: `${d.name} ${d.strength}` })} className={`rounded-full border px-2 py-1 text-[11px] ${String(rxForm.medication||"").toLowerCase()===d.name.toLowerCase() ? "bg-blue-600 text-white border-blue-600" : "bg-white border-blue-200"}`}>{d.name} {d.strength} · ₦{d.price_nhis} ✅</button>))}</div><label className="flex items-center gap-2 text-[11px]"><input type="checkbox" checked={showAllDrugs} onChange={(e) => setShowAllDrugs(e.target.checked)} /> Show all drugs (override — patient may pay out of pocket)</label>{showAllDrugs && <p className="text-[11px] text-amber-700">⚠️ Override ON — non-NHIS drug will NOT be covered by HMO/NHIS</p>}</div>); })()}
                        <MedicationSearch
                          value={rxForm.medication ?? ""}
                          onSelect={(m) => setRxForm({ ...rxForm, medication: m.drugName, generic: m.genericName })}
                        />
                        {rxForm.generic && <p className="mt-1 break-words text-[11px] text-muted-foreground">{rxForm.generic}</p>}
                      </div>
                      <div className="grid min-w-0 gap-3">
                        <div className="min-w-0">
                          <label className="mb-1 block text-xs font-medium text-muted-foreground">Dosage</label>
                          <div className="flex min-w-0 gap-2">
                            <SelectOrCustom
                              ariaLabel="Dose amount"
                              inputMode="decimal"
                              placeholder="Dose"
                              className="min-w-0 flex-1"
                              value={rxForm.doseValue ?? ""}
                              onChange={(v) => setRxForm({ ...rxForm, doseValue: v.replace(/[^\d.]/g, "") })}
                              items={DOSE_AMOUNTS.map((a) => ({ value: a, label: `${a} ${rxForm.doseUnit ?? "mg"}` }))}
                            />
                            <Select value={rxForm.doseUnit ?? "mg"} onValueChange={(v) => setRxForm({ ...rxForm, doseUnit: v })}>
                              <SelectTrigger aria-label="Dose unit" className="w-24 shrink-0"><SelectValue placeholder="Unit" /></SelectTrigger>
                              <SelectContent>{DOSE_UNITS.map((u) => <SelectItem key={u} value={u}>{u}</SelectItem>)}</SelectContent>
                            </Select>
                          </div>
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-medium text-muted-foreground">Frequency</label>
                          <SelectOrCustom
                            ariaLabel="Frequency"
                            placeholder="Select frequency"
                            value={rxForm.frequency ?? ""}
                            onChange={(v) => setRxForm({ ...rxForm, frequency: v })}
                            items={FREQUENCIES.map((f) => ({ value: f, label: f }))}
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-medium text-muted-foreground">Duration</label>
                          <SelectOrCustom
                            ariaLabel="Duration"
                            placeholder="Select duration"
                            value={rxForm.duration ?? ""}
                            onChange={(v) => setRxForm({ ...rxForm, duration: v })}
                            items={DURATIONS.map((d) => ({ value: d, label: d }))}
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-medium text-muted-foreground">Quantity</label>
                          <SelectOrCustom
                            ariaLabel="Quantity"
                            inputMode="numeric"
                            placeholder="Select quantity"
                            value={rxForm.quantity ?? ""}
                            onChange={(v) => setRxForm({ ...rxForm, quantity: v.replace(/[^\d]/g, "") })}
                            items={QUANTITY_OPTIONS.map((q) => ({ value: q, label: `${q} unit(s)` }))}
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-medium text-muted-foreground">Medication type</label>
                          <Select value={rxForm.route ?? "oral"} onValueChange={(v) => setRxForm({ ...rxForm, route: v })}>
                            <SelectTrigger aria-label="Medication type"><SelectValue placeholder="Select type" /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="oral">Drugs (oral)</SelectItem>
                              <SelectItem value="iv">IV injection</SelectItem>
                              <SelectItem value="infusion">Infusion</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => setRxForm(null)} className="flex-1 rounded-md border border-border py-1.5">Cancel</button>
                        <button disabled={busy} onClick={() => addPrescription(buildRxItem(rxForm))} className="flex-1 rounded-md bg-primary py-1.5 font-semibold text-primary-foreground">Add</button>
                      </div>
                    </div>
                  )}
                  <div className="mt-3 min-w-0 rounded-lg border border-border bg-background/70 px-3 py-2 text-sm break-words">
                    {rx.length > 1 ? <div className="space-y-0.5">{rx.map((r) => <p key={r.id}><b>{r.medication}</b> {r.dosage ?? ""} <span className="text-xs text-muted-foreground">{r.frequency ?? ""} {r.quantity ? `· ${r.quantity} units` : ""}</span></p>)}</div> : rx[0] ? <>Active Prescription: <b>{rx[0].medication} {rx[0].dosage ?? ""}</b> <span className="text-xs text-muted-foreground">{rx[0].quantity ? `${rx[0].quantity} units` : ""} | {rx[0].frequency ?? ""}</span>{rx.length > 1 && <span className="text-xs text-muted-foreground"> +{rx.length - 1} more</span>}</> : <span className="text-muted-foreground">No active prescription for this visit</span>}
                  </div>
                  <DoctorDiagnosisPanel hospitalId={hospitalId} encounterId={selected?.id ?? null} userId={user?.id ?? null} />
                </section>
                <QuickLabRequest hospitalId={hospitalId} encounterId={selected?.id ?? null} userId={user?.id ?? null} payer={null} onSent={() => void loadSelected()} />
              </div>
            </div>

            <section className={`${card} p-4 sm:p-5`}>
              <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                <h3 className="flex min-w-0 items-center gap-3 text-base sm:text-lg font-semibold uppercase tracking-wide"><BarChart3 className="h-6 w-6 shrink-0 text-primary" /><span className="min-w-0 truncate">Analytics & Trends</span></h3>
                <button onClick={() => setReviewOnly(true)} className="flex shrink-0 items-center gap-1 rounded-lg bg-accent px-3 py-1 text-sm font-semibold text-accent-foreground">Waiting Review: {reviewCount}<Bell className="h-4 w-4" /></button>
              </div>
              {/* LAYOUT ONLY: chart stacks on mobile, side-by-side on desktop */}
              <div className="mt-4 grid min-w-0 gap-6 md:grid-cols-[1.6fr_1fr]">
                <div className="min-w-0">
                  <p className="mb-2 font-medium">Weekly Consultations</p>
                  <div className="h-48 min-w-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={weekly} margin={{ left: -20, right: 10, top: 5 }}>
                        <CartesianGrid stroke="var(--border)" vertical={false} />
                        <XAxis dataKey="day" tickLine={false} axisLine={false} fontSize={12} />
                        <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={11} />
                        <Tooltip />
                        <Line type="monotone" dataKey="all" name="Hospital" stroke="var(--primary)" strokeWidth={2} dot={{ r: 3 }} />
                        <Line type="monotone" dataKey="mine" name="Mine" stroke="var(--accent)" strokeWidth={2} dot={{ r: 3 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                <div className="min-w-0 border-border md:border-l md:pl-6">
                  <p className="mb-2 text-center font-medium">Case Outcomes</p>
                  <div className="flex flex-wrap items-center gap-4">
                    <div className="h-36 w-36 shrink-0">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie data={outcomes.some((o) => o.value) ? outcomes : [{ name: "None", value: 1, color: "var(--border)" }]} dataKey="value" innerRadius={30} outerRadius={64} stroke="none">
                            {(outcomes.some((o) => o.value) ? outcomes : [{ color: "var(--border)" }]).map((o: any, i) => <Cell key={i} fill={o.color} />)}
                          </Pie>
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <ul className="min-w-0 space-y-2 text-sm">
                      {outcomes.map((o) => <li key={o.name} className="flex items-center gap-2"><span className="h-3 w-3 shrink-0 rounded-full" style={{ background: o.color }} />{o.name} {o.pct}%</li>)}
                    </ul>
                  </div>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 border-t border-border pt-4 text-sm">
                <span className="flex items-center gap-1"><Activity className="h-4 w-4" />Avg Visit Time: <b>{avgMinutes != null ? `${avgMinutes}min` : "—"}</b></span>•
                <span>Last 30 days: <b>{history.length} visits</b></span>•
                <span className="flex items-center gap-1"><Bell className="h-4 w-4" />{criticalVital ? <b className="text-destructive">Critical vitals for current patient</b> : "No Critical Alerts"}</span>
              </div>
            </section>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: React.ReactNode }) {
  return (
    <div className="flex min-w-0 items-center justify-center gap-2 px-2">
      <span className="shrink-0 text-muted-foreground">{icon}</span>
      <div className="min-w-0"><p className="truncate text-sm">{label}</p><p className="truncate text-xl font-semibold">{value}</p></div>
    </div>
  );
}
function Vital({ label, value, unit, status }: { label: string; value: any; unit: string; status: string }) {
  return (
    <div className="min-w-0">
      <p className="truncate text-xs sm:text-sm">{label}</p>
      <p className="truncate text-lg font-semibold sm:text-2xl">{value ?? "—"}<span className="text-xs font-normal"> {value != null ? unit : ""}</span></p>
      <p className="truncate text-xs">{status}</p>
    </div>
  );
}
function QA({ children, onClick, disabled }: { children: React.ReactNode; onClick: () => void; disabled?: boolean }) {
  return <button onClick={onClick} disabled={disabled} className="flex min-w-0 items-center gap-2 rounded-lg border border-border bg-background/70 px-3 py-1.5 text-sm font-medium hover:bg-muted disabled:opacity-50">{children}</button>;
}
