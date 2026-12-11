// @ts-nocheck
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle, Bell, BedDouble, CheckSquare, Clock, FileText, Flag, Heart, HeartPulse, LayoutGrid, ListChecks, Loader2, Pill, Plus, RefreshCw,
  Search, SendHorizontal, Stethoscope, Syringe, UserRound, Users, X, MessagesSquare, MoveHorizontal, ChevronDown, ChevronRight,
} from "lucide-react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useHospital } from "@/hooks/use-hospital";
import { useMyAvatar } from "@/hooks/use-my-avatar";
import { useHospitalLogo } from "@/hooks/use-hospital-logo";

export const Route = createFileRoute("/_authenticated/hospital-nurse-dashboard")({
  head: () => ({
    meta: [
      { title: "Nurse Dashboard" },
      { name: "description", content: "Nurse dashboard with triage queue, vitals entry, ward occupancy, medications and monitoring." },
      { property: "og:title", content: "Nurse Dashboard" },
      { property: "og:description", content: "Nurse dashboard with triage queue, vitals entry, ward occupancy, medications and monitoring." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: NurseDashboard,
});

type Any = Record<string, any>;
const db = supabase as any;
const STAGE_MAP: Record<string, string> = {
  "Admission": "reception", "Reception": "reception", "Triage": "triage", "Doctor": "doctor", "Diagnostics": "diagnostics", "Review": "review", "Pharmacy": "pharmacy", "Billing": "billing", "Completed": "completed", "Discharged": "completed",
  "admission": "reception", "Admitted": "reception", "admitted": "reception", "reception": "reception", "triage": "triage", "doctor": "doctor", "Consultation": "doctor", "consultation": "doctor", "Consult": "doctor", "consult": "doctor",
  "Lab": "diagnostics", "lab": "diagnostics", "Laboratory": "diagnostics", "laboratory": "diagnostics", "diagnostics": "diagnostics", "review": "review", "pharmacy": "pharmacy", "billing": "billing",
  "completed": "completed", "discharged": "completed", "Discharge": "completed", "discharge": "completed", "Checkout": "billing", "checkout": "billing", "Waiting": "reception", "waiting": "reception",
};

function initials(name?: string | null) {
  return (name || "?").split(" ").filter(Boolean).slice(0, 2).map((s) => s[0]?.toUpperCase()).join("");
}
function hhmm(iso?: string | null) {
  return iso ? new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "—";
}
function age(dob?: string | null) {
  return dob ? Math.floor((Date.now() - new Date(dob).getTime()) / (365.25 * 86400000)) : null;
}
function waitMin(iso: string) { return Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000)); }
function priority(waited: number) {
  if (waited >= 45) return { label: "HIGH", cls: "bg-destructive text-destructive-foreground" };
  if (waited >= 20) return { label: "MEDIUM", cls: "bg-accent text-accent-foreground" };
  return { label: "LOW", cls: "bg-primary text-primary-foreground" };
}

type VitalField = { key: string; label: string; placeholder: string; unit: string; options: string[]; inputMode?: "decimal" | "numeric" | "text" };
const VITAL_FIELDS: VitalField[] = [
  { key: "temperature_c", label: "Temperature (°C)", placeholder: "e.g. 37.2", unit: "°C", options: ["36.0", "36.5", "37.0", "37.2", "37.5", "38.0"], inputMode: "decimal" },
  { key: "pulse_bpm", label: "Pulse (bpm)", placeholder: "e.g. 80", unit: "bpm", options: ["60", "68", "72", "78", "80", "88"], inputMode: "numeric" },
  { key: "respiratory_rate", label: "Respiratory rate", placeholder: "e.g. 20", unit: "/min", options: ["12", "16", "18", "20", "22", "24"], inputMode: "numeric" },
  { key: "systolic_bp", label: "Systolic BP", placeholder: "e.g. 120", unit: "mmHg", options: ["90", "100", "110", "120", "130", "140"], inputMode: "numeric" },
  { key: "diastolic_bp", label: "Diastolic BP", placeholder: "e.g. 80", unit: "mmHg", options: ["60", "70", "80", "85", "90", "95"], inputMode: "numeric" },
  { key: "spo2_percent", label: "SpO₂ (%)", placeholder: "e.g. 98", unit: "%", options: ["92", "94", "95", "96", "97", "98"], inputMode: "numeric" },
  { key: "weight_kg", label: "Weight (kg)", placeholder: "e.g. 70", unit: "kg", options: ["3.2", "10", "25", "45", "55", "65"], inputMode: "decimal" },
  { key: "height_cm", label: "Height (cm)", placeholder: "e.g. 165", unit: "cm", options: ["50", "90", "150", "160", "165", "170"], inputMode: "numeric" },
  { key: "glucose_mmol", label: "Glucose (mmol/L)", placeholder: "e.g. 5.4", unit: "mmol/L", options: ["3.5", "4.5", "5.0", "5.4", "6.0", "7.8"], inputMode: "decimal" },
  { key: "pain_score", label: "Pain score (0-10)", placeholder: "0-10", unit: "/10", options: ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10"], inputMode: "numeric" },
  { key: "muac_cm", label: "MUAC (cm)", placeholder: "e.g. 23", unit: "cm", options: ["11.5", "12.5", "13.5", "22", "23", "24"], inputMode: "decimal" },
];
const EMPTY = {
  patient: "", temperature_c: "", pulse_bpm: "", respiratory_rate: "",
  systolic_bp: "", diastolic_bp: "", bp: "", spo2_percent: "",
  weight_kg: "", height_cm: "", glucose_mmol: "", pain_score: "", muac_cm: "", notes: "",
};

const FIELD_COLORS: Record<string, string> = {
  temperature_c: "border-[#FF8A00] bg-[#FFF7ED]",
  pulse_bpm: "border-[#E11D48] bg-[#FFF1F2]",
  respiratory_rate: "border-[#00A69C] bg-[#ECFDF5]",
  systolic_bp: "border-[#0056D2] bg-[#EFF6FF]",
  diastolic_bp: "border-[#7C3AED] bg-[#F5F3FF]",
  spo2_percent: "border-[#0891B2] bg-[#ECFEFF]",
  weight_kg: "border-[#16A34A] bg-[#F0FDF4]",
  height_cm: "border-[#EA580C] bg-[#FFF7ED]",
  glucose_mmol: "border-[#DB2777] bg-[#FDF2F8]",
  pain_score: "border-[#DC2626] bg-[#FEF2F2]",
  muac_cm: "border-[#65A30D] bg-[#F7FEE7]",
};
function VitalField({ field, value, onChange, onClear }: { field: VitalField; value: string; onChange: (v: string) => void; onClear: () => void }) {
  const color = FIELD_COLORS[field.key] || "border-border bg-white";
  return (
    <div className={`rounded-xl border-2 p-3 shadow-sm ${color}`}>
      <div className="flex items-center justify-between gap-2">
        <label className="text-sm font-bold text-slate-800">{field.label}</label>
        <button type="button" onClick={onClear} className="rounded-full border border-white bg-white/80 px-2 py-0.5 text-[11px] font-semibold text-muted-foreground hover:bg-white">Clear</button>
      </div>
      <input
        className="mt-2 w-full rounded-lg border-2 border-white bg-white px-3 py-2.5 text-base font-semibold shadow-sm outline-none focus:border-primary"
        inputMode={field.inputMode || "decimal"} placeholder={field.placeholder} value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

function NurseDashboard() {
  const ctx = useHospital();
  const { url: avatarUrl } = useMyAvatar();
  const { user } = useAuth();
  const navigate = useNavigate();
  const hospitalId = ctx.hospital?.id ?? null;
  const logoUrl = useHospitalLogo(ctx.hospital?.logo_path ?? null);

  const [loading, setLoading] = useState(true);
  const [staff, setStaff] = useState<Any | null>(null);
  const [department, setDepartment] = useState<string | null>(null);
  const [triage, setTriage] = useState<Any[]>([]);
  const [openCount, setOpenCount] = useState(0);
  const [admittedToday, setAdmittedToday] = useState(0);
  const [wards, setWards] = useState<Any[]>([]);
  const [meds, setMeds] = useState<Any[]>([]);
  const [completedCount, setCompletedCount] = useState(0);
  const [vitals, setVitals] = useState<Any[]>([]);
  const [form, setForm] = useState({ ...EMPTY });
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState("");
  const [updatedAt, setUpdatedAt] = useState(new Date());
  const [showWaiting, setShowWaiting] = useState(false);
  const [showInjections, setShowInjections] = useState(false);
  const [expandedInjectionPatient, setExpandedInjectionPatient] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef({ down: false, startX: 0, startScroll: 0, moved: false });
  const [isDragging, setIsDragging] = useState(false);
  const onDragStart = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    if (!el) return;
    const target = e.target as HTMLElement;
    if (target.closest("input, textarea, select")) return;
    dragRef.current = { down: true, startX: e.clientX, startScroll: el.scrollLeft, moved: false };
    setIsDragging(true);
    try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); } catch (err) {}
  };
  const onDragMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    if (!el || !dragRef.current.down) return;
    const dx = e.clientX - dragRef.current.startX;
    if (Math.abs(dx) > 6) dragRef.current.moved = true;
    if (dragRef.current.moved) el.scrollLeft = dragRef.current.startScroll - dx;
  };
  const onDragEnd = () => {
    dragRef.current.down = false;
    setIsDragging(false);
    setTimeout(() => { dragRef.current.moved = false; }, 0);
  };
  const onDragClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (dragRef.current.moved) { e.preventDefault(); e.stopPropagation(); }
  };

  const load = useCallback(async () => {
    if (!hospitalId || !user) { setLoading(false); return; }
    setLoading(true);
    const today = new Date(); today.setHours(0, 0, 0, 0);
    try {
      const [st, tri, open, adm, wd, md, vt, comp] = await Promise.all([
        db.from("hospital_staff").select("id, full_name, staff_code, department_id").eq("hospital_id", hospitalId).eq("user_id", user.id).maybeSingle(),
        db.from("hospital_encounters").select("id, created_at, chief_complaint, patient:hospital_patients(id, full_name, mrn, date_of_birth)")
          .eq("hospital_id", hospitalId).eq("status", "open").eq("stage", STAGE_MAP["Triage"] || "triage").order("created_at"),
        db.from("hospital_encounters").select("id", { count: "exact", head: true }).eq("hospital_id", hospitalId).eq("status", "open"),
        db.from("hospital_admissions").select("id", { count: "exact", head: true }).eq("hospital_id", hospitalId).gte("admitted_at", today.toISOString()),
        db.from("hospital_wards").select("id, ward_name, total_beds, occupied_beds").eq("hospital_id", hospitalId).order("ward_name"),
        db.from("hospital_prescriptions").select("id, medication, dosage, route, frequency, created_at, injection_status, encounter:hospital_encounters(id, chief_complaint, diagnosis, patient:hospital_patients(id, full_name, mrn))")
          .eq("hospital_id", hospitalId).eq("injection_status", "pending").order("created_at").limit(500),
        db.from("hospital_vitals").select("id, created_at, pulse_bpm, spo2_percent, temperature_c, weight_kg, height_cm, systolic_bp, diastolic_bp, respiratory_rate, pain_score, glucose_mmol, muac_cm, notes").eq("hospital_id", hospitalId)
          .gte("created_at", new Date(Date.now() - 4 * 3600000).toISOString()).order("created_at"),
        db.from("hospital_prescriptions").select("id", { count: "exact", head: true }).eq("hospital_id", hospitalId).in("injection_status", ["completed", "given", "administered", "done"]),
      ]);
      if (tri.error) throw tri.error;
      setStaff(st.data ?? null);
      if (st.data?.department_id) {
        const { data } = await db.from("hospital_departments").select("name").eq("id", st.data.department_id).maybeSingle();
        setDepartment(data?.name ?? null);
      }
      setTriage(tri.data ?? []);
      setOpenCount(open.count ?? 0);
      setAdmittedToday(adm.count ?? 0);
      setWards(wd.data ?? []);
      setMeds(md.data ?? []);
      setVitals(vt.data ?? []);
      setCompletedCount(comp.count ?? 0);
      setUpdatedAt(new Date());
    } catch (e: any) {
      toast.error(e.message ?? "Could not load the nurse dashboard");
    } finally { setLoading(false); }
  }, [hospitalId, user]);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    if (!hospitalId) return;
    const ch = supabase.channel(`nurse-dash-${hospitalId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "hospital_encounters", filter: `hospital_id=eq.${hospitalId}` }, () => void load())
      .subscribe();
    return () => { void supabase.removeChannel(ch); };
  }, [hospitalId, load]);

  const occupancy = useMemo(() => {
    const total = wards.reduce((s, w) => s + (w.total_beds ?? 0), 0);
    const used = wards.reduce((s, w) => s + (w.occupied_beds ?? 0), 0);
    return { total, used, pct: total ? Math.round((used / total) * 100) : 0 };
  }, [wards]);

  const latest = vitals[vitals.length - 1] ?? null;
  const trend = vitals.filter((v) => v.pulse_bpm != null).map((v) => ({ t: hhmm(v.created_at), hr: Number(v.pulse_bpm) }));
  const critical = triage.filter((r) => waitMin(r.created_at) >= 45).length + wards.filter((w) => w.total_beds && w.occupied_beds >= w.total_beds).length;
  const visible = triage.filter((r) => !search.trim() || [r.patient?.full_name, r.patient?.mrn, r.chief_complaint].some((v) => String(v ?? "").toLowerCase().includes(search.toLowerCase())));

  // Injections grouped by patient - list shows ONLY names first, click a name to see that patient's injections.
  const medsByPatient = useMemo(() => {
    const map = new Map<string, { key: string; name: string; mrn: string; meds: Any[] }>();
    (meds || []).forEach((m: Any) => {
      const name = m.encounter?.patient?.full_name || "Patient";
      const mrn = m.encounter?.patient?.mrn || "";
      const key = `${name}||${mrn}`;
      if (!map.has(key)) map.set(key, { key, name, mrn, meds: [] });
      map.get(key)!.meds.push(m);
    });
    return [...map.values()];
  }, [meds]);

  const setField = (key: string, v: string) => setForm((f) => ({ ...f, [key]: v }));
  const submitVitals = async (sendToDoctor: boolean) => {
    if (!hospitalId) return;
    if (!form.patient) return toast.error("Choose a patient from the triage queue");
    const payload: Any = { hospital_id: hospitalId, encounter_id: form.patient, notes: form.notes.trim() || null };
    for (const k of ["temperature_c", "pulse_bpm", "spo2_percent", "respiratory_rate", "pain_score", "weight_kg", "height_cm", "glucose_mmol", "muac_cm", "systolic_bp", "diastolic_bp"] as const) {
      const v = (form as Any)[k]; if (v !== "" && v != null && !isNaN(Number(v))) payload[k] = Number(v);
    }
    if ((!payload.systolic_bp || !payload.diastolic_bp) && form.bp) {
      const [s, d] = String(form.bp).split("/").map((x) => Number(String(x).trim()));
      if (!payload.systolic_bp && !isNaN(s)) payload.systolic_bp = s;
      if (!payload.diastolic_bp && !isNaN(d)) payload.diastolic_bp = d;
    }
    if (payload.systolic_bp && payload.diastolic_bp) payload.bp = `${payload.systolic_bp}/${payload.diastolic_bp}`;
    setBusy(true);
    try {
      const { error } = await db.from("hospital_vitals").insert(payload);
      if (error) throw error;
      if (sendToDoctor) {
        const { error: e2 } = await db.from("hospital_encounters").update({ stage: STAGE_MAP["Doctor"] || "doctor", status: "open" }).eq("id", form.patient).eq("hospital_id", hospitalId);
        if (e2) throw e2;
      }
      toast.success(sendToDoctor ? "Vitals saved and patient sent to doctor" : "Vitals saved");
      setForm({ ...EMPTY });
      void load();
    } catch (e: any) { toast.error(e.message); } finally { setBusy(false); }
  };

  if (ctx.loading || (loading && hospitalId && !triage.length && !wards.length)) {
    return <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#eef6ff] via-[#e0f2ff] to-[#d1fae5]"><Loader2 className="h-7 w-7 animate-spin text-primary" /></div>;
  }
  if (!hospitalId) {
    return <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#eef6ff] via-[#e0f2ff] to-[#d1fae5] p-6 text-center text-muted-foreground">Your account isn&apos;t linked to a hospital yet. Ask your hospital administrator to add you as staff.</div>;
  }

  const nurseName = staff?.full_name || user?.user_metadata?.full_name || user?.email || "Nurse";
  const card = "rounded-2xl border border-border bg-white shadow-sm";
  const field = "w-full rounded-lg border border-border bg-muted/50 px-3 py-2 text-sm outline-none focus:border-primary";
  const go = (to: string) => navigate({ to: to as never });

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#eef6ff] via-[#e0f2ff] to-[#d1fae5] p-3 sm:p-6">
      <div className="mx-auto max-w-[1400px] overflow-hidden rounded-3xl bg-white/95 shadow-xl backdrop-blur">
        <header className="flex flex-wrap items-center gap-4 bg-gradient-to-r from-[#0056D2] via-[#00A69C] to-[#0f4c5c] px-5 py-5 text-white sm:px-8">
          <div className="flex items-center gap-3">
            {logoUrl
              ? <img src={logoUrl} alt={ctx.hospital?.name ?? "Hospital logo"} className="h-12 w-12 rounded-lg bg-white object-contain p-1" />
              : <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-white/15"><HeartPulse className="h-6 w-6 text-white" /></div>}
            <div>
              <div className="text-xl font-bold uppercase tracking-wide sm:text-2xl">{ctx.hospital?.name || "Hospital"}</div>
              <div className="text-xs font-medium uppercase tracking-[0.2em] text-white/80">Nurse Dashboard</div>
            </div>
          </div>
          <div className="ml-auto flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2">
              <Search className="h-4 w-4" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search patient..." className="w-40 bg-transparent text-sm text-white outline-none placeholder:text-white/60" />
              {search && <button onClick={() => setSearch("")} aria-label="Clear search"><X className="h-4 w-4" /></button>}
            </label>
            <button onClick={() => document.getElementById("triage-queue")?.scrollIntoView({ behavior: "smooth" })} className="relative" aria-label="Patients waiting">
              <Bell className="h-6 w-6" />
              {triage.length > 0 && <span className="absolute -right-2 -top-2 rounded-full bg-destructive px-1.5 text-[10px] font-bold text-destructive-foreground">{triage.length}</span>}
            </button>
            <button onClick={() => go("/hospital-staff-chat")} className="flex items-center gap-2 rounded-full bg-white px-3 py-2 text-xs font-bold text-[#0056D2] shadow hover:bg-[#EFF6FF]" aria-label="Open Staff Chat">
              <MessagesSquare className="h-4 w-4" /> Staff Chat
            </button>
            <div className="text-right">
              <div className="font-semibold">{nurseName}</div>
              <div className="text-xs text-white/80">On Duty • Staff No. {staff?.staff_code || "—"}</div>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-accent font-bold text-accent-foreground">{initials(nurseName)}</div>
          </div>
        </header>

        <div className="flex items-center gap-2 border-b border-border bg-[#EFF6FF] px-4 py-2 text-[12px] font-bold text-[#0056D2] sm:px-6">
          <MoveHorizontal className="h-4 w-4 shrink-0" />
          <span>Drag left / right on the dashboard below to see all of it</span>
          <span className="ml-auto hidden rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-500 sm:inline">Tip: press and hold, then drag</span>
        </div>

        <div ref={scrollRef} onPointerDown={onDragStart} onPointerMove={onDragMove} onPointerUp={onDragEnd} onPointerLeave={onDragEnd} onClickCapture={onDragClickCapture} className={`overflow-x-auto bg-gradient-to-br from-[#eef6ff] via-[#e0f2ff] to-[#d1fae5] ${isDragging ? "cursor-grabbing select-none" : "cursor-grab"}`} style={{ touchAction: "pan-y" }}>
        <div className="grid min-w-[1080px] gap-5 p-4 sm:p-6 lg:grid-cols-[1fr_1.4fr_1.2fr]">
          <div className="space-y-5">
            <div className={`${card} p-5`}>
              <div className="mb-3 text-sm font-medium uppercase tracking-wide text-muted-foreground">Navigation</div>
              <div className="space-y-1">
                {[
                  { label: "Dashboard", icon: LayoutGrid, go: () => window.scrollTo({ top: 0, behavior: "smooth" }), active: true },
                  { label: "Triage", icon: Flag, go: () => go("/hospital-nurse") },
                  { label: "Vitals Entry", icon: HeartPulse, go: () => document.getElementById("vitals-form")?.scrollIntoView({ behavior: "smooth" }) },
                  { label: "Staff Chat", icon: MessagesSquare, go: () => go("/hospital-staff-chat") },
                  { label: "Medications", icon: Pill, go: () => go("/hospital-injections") },
                  { label: "Ward Management", icon: BedDouble, go: () => go("/hospital-wards") },
                  { label: "Patient Monitoring", icon: Heart, go: () => go("/hospital-icu") },
                  { label: "Tasks", icon: ListChecks, go: () => document.getElementById("nurse-tasks")?.scrollIntoView({ behavior: "smooth" }) },
                  { label: "Reports", icon: FileText, go: () => go("/hospital-injections") },
                ].map((l) => (
                  <button key={l.label} onClick={l.go} className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium ${l.active ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-muted"}`}>
                    <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${l.active ? "bg-white/20" : ["bg-vivid-teal", "bg-vivid-amber", "bg-vivid-violet", "bg-vivid-rose", "bg-vivid-sky"][l.label.length % 5]}`}><l.icon className="h-4 w-4" /></span>{l.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="rounded-2xl bg-gradient-to-br from-[#00A69C] to-[#0056D2] p-5 text-white shadow-lg">
              <div className="flex items-center gap-3">
                <button onClick={() => go("/my-profile")} aria-label="Change profile photo">{avatarUrl ? <img src={avatarUrl} alt="" className="h-14 w-14 rounded-full object-cover ring-4 ring-white/30" /> : <div className="flex h-14 w-14 items-center justify-center rounded-full bg-accent text-lg font-bold text-accent-foreground ring-4 ring-white/30">{initials(nurseName)}</div>}</button>
                <div>
                  <div className="text-xs opacity-80">My Shift</div>
                  <div className="font-semibold">{nurseName}</div>
                  <div className="text-xs opacity-80">{department || "Nursing"}</div>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-2 text-xs">
                <span className="rounded-md bg-white/20 px-2 py-1">Staff No: {staff?.staff_code || "—"}</span>
                <span className="rounded-md bg-white/20 px-2 py-1">Dept: {department || "Nursing"}</span>
              </div>
              <button onClick={() => go("/my-profile")} className="mt-4 block w-full rounded-lg bg-accent py-2 text-center text-sm font-semibold text-accent-foreground hover:opacity-90">View Profile</button>
            </div>
          </div>

          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {[
                { label: "Pending Vitals", value: triage.length, sub: "In triage", cls: "bg-gradient-to-br from-[#FF8A00] to-[#FF6B00] text-white", icon: HeartPulse, to: "/hospital-nurse" },
                { label: "Meds Due", value: meds.length, sub: meds[0] ? `Next: ${meds[0].medication}` : "None pending", cls: "bg-gradient-to-br from-[#7C3AED] to-[#5B21B6] text-white", icon: Syringe, to: "/hospital-injections" },
                { label: "Critical Alerts", value: critical, sub: "High priority", cls: "bg-gradient-to-br from-[#E11D48] to-[#9F1239] text-white", icon: AlertTriangle, to: "/hospital-nurse" },
              ].map((m) => (
                <button key={m.label} onClick={() => go(m.to)} className={`relative block w-full overflow-hidden rounded-2xl p-4 text-left shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl ${m.cls}`}>
                  <m.icon className="absolute -right-2 -top-2 h-14 w-14 opacity-20" />
                  <div className="text-xs font-semibold opacity-90">{m.label}</div>
                  <div className="text-3xl font-extrabold">{m.value}</div>
                  <div className="mt-1 flex items-center gap-1 truncate text-[11px] opacity-90"><m.icon className="h-3 w-3 shrink-0" />{m.sub}</div>
                </button>
              ))}
            </div>

            <div id="triage-queue" className={`${card} bg-gradient-to-br from-white to-[#eef6ff] p-5`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="flex items-center gap-2 text-lg font-bold"><span className="h-6 w-1.5 rounded-full bg-vivid-rose" />Triage Queue</h2>
                  <p className="text-xs text-muted-foreground">Updated {hhmm(updatedAt.toISOString())} • Tap a patient to load them below</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => void load()} className="rounded-lg border border-border p-2 hover:bg-muted" aria-label="Refresh"><RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /></button>
                </div>
              </div>
              <div className="mt-3 divide-y divide-border">
                {visible.length === 0 && <p className="py-6 text-center text-sm text-muted-foreground">No patients waiting for triage.</p>}
                {visible.map((r, idx) => {
                  const w = waitMin(r.created_at); const pr = priority(w); const a = age(r.patient?.date_of_birth);
                  const rowColors = ["bg-[#EFF6FF] border-[#0056D2]", "bg-[#ECFDF5] border-[#00A69C]", "bg-[#FEF3C7] border-[#FF8A00]", "bg-[#F5F3FF] border-[#7C3AED]", "bg-[#FDF2F8] border-[#DB2777]", "bg-[#FFF7ED] border-[#EA580C]"];
                  const rowColor = rowColors[idx % rowColors.length];
                  return (
                    <button key={r.id} onClick={() => setForm((f) => ({ ...f, patient: r.id }))} className={`mb-2 flex w-full items-center gap-3 rounded-xl border-l-4 px-3 py-3 text-left shadow-sm ${rowColor} ${form.patient === r.id ? "ring-2 ring-primary" : ""}`}>
                      <span className={`rounded px-2 py-0.5 text-[10px] font-bold ${pr.cls}`}>{pr.label}</span>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-semibold">{r.patient?.full_name} — {r.chief_complaint || "No complaint"}</div>
                        <div className="text-xs text-muted-foreground">{r.patient?.mrn}{a != null ? ` • Age ${a}` : ""} • Wait: {w}m</div>
                      </div>
                      <span className="text-xs text-muted-foreground">{hhmm(r.created_at)}</span>
                    </button>
                  );
                })}
              </div>

              <div id="vitals-form" className="mt-5 border-t border-border pt-4">
                <h3 className="flex items-center gap-2 text-lg font-bold"><span className="h-6 w-1.5 rounded-full bg-vivid-sky" />Vitals Entry Form</h3>
                <p className="mb-3 text-xs text-muted-foreground">Type the value for each vital.</p>
                <div className="mb-3">
                  <label className="text-sm font-semibold">Patient</label>
                  <select className={`${field} mt-1`} value={form.patient} onChange={(e) => setForm({ ...form, patient: e.target.value })}>
                    <option value="">Select from triage queue</option>
                    {triage.map((r) => <option key={r.id} value={r.id}>{r.patient?.full_name} ({r.patient?.mrn})</option>)}
                  </select>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  {VITAL_FIELDS.map((vf) => (
                    <VitalField key={vf.key} field={vf} value={(form as Any)[vf.key] || ""} onChange={(v) => setField(vf.key, v)} onClear={() => setField(vf.key, "")} />
                  ))}
                </div>
                <div className="mt-4 rounded-xl border-2 border-[#00A69C] bg-[#ECFDF5] p-3 shadow-sm">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-sm font-bold text-slate-800">Triage Observations &amp; Notes</label>
                    <button type="button" onClick={() => setField("notes", "")} className="rounded-full border border-white bg-white px-2 py-0.5 text-[11px] font-semibold text-muted-foreground hover:bg-white">Clear</button>
                  </div>
                  <textarea rows={3} className="mt-2 w-full rounded-lg border-2 border-white bg-white px-3 py-2 text-sm shadow-sm outline-none focus:border-primary" placeholder="Enter clinical notes or observations..." value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button onClick={() => setForm({ ...EMPTY })} className="rounded-lg bg-muted py-2.5 text-sm font-semibold">Clear</button>
                  <button disabled={busy} onClick={() => void submitVitals(true)} className="flex items-center justify-center gap-1 rounded-lg bg-primary py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-60"><SendHorizontal className="h-4 w-4" />Save &amp; Send to Doctor →</button>
                </div>
              </div>
            </div>
          </div>

          <div className={`${card} space-y-6 bg-gradient-to-br from-white to-[#e0f2ff] p-5`}>
            <section>
              <h2 className="flex items-center gap-2 text-lg font-bold"><span className="h-6 w-1.5 rounded-full bg-vivid-teal" />Ward Management</h2>
              <p className="text-xs text-muted-foreground">Occupancy Overview</p>
              <div className="mt-3 flex justify-between text-sm font-semibold"><span>Total Occupancy</span><span>{occupancy.used}/{occupancy.total} Beds • {occupancy.pct}%</span></div>
              <div className="mt-1 h-2.5 rounded-full bg-muted"><div className="h-2.5 rounded-full bg-vivid-teal" style={{ width: `${occupancy.pct}%` }} /></div>
              <div className="mt-3 space-y-2">
                {wards.length === 0 && <p className="text-sm text-muted-foreground">No wards set up yet.</p>}
                {wards.map((w) => {
                  const full = w.total_beds && w.occupied_beds >= w.total_beds;
                  const tight = !full && w.total_beds && w.occupied_beds / w.total_beds >= 0.8;
                  return (
                    <button key={w.id} onClick={() => go("/hospital-wards")} className="flex w-full items-center justify-between text-left text-sm hover:underline">
                      <span>{w.ward_name} – {w.occupied_beds ?? 0}/{w.total_beds ?? 0} Beds</span>
                      <span className={`rounded px-2 py-0.5 text-[11px] font-semibold ${full ? "bg-destructive text-destructive-foreground" : tight ? "bg-accent text-accent-foreground" : "bg-primary/15 text-primary"}`}>{full ? "Full" : tight ? "Critical" : "Available"}</span>
                    </button>
                  );
                })}
              </div>
            </section>

            <section>
              <h2 className="flex items-center gap-2 text-lg font-bold"><span className="h-6 w-1.5 rounded-full bg-vivid-violet" />Medication Administration</h2>
              <p className="text-xs text-muted-foreground">Patients waiting + injections / IV still to give</p>

              <button onClick={() => setShowWaiting((v) => !v)} className="mt-3 flex w-full items-center justify-between rounded-xl border-2 border-[#FF8A00] bg-[#FFF7ED] px-3 py-3 text-left">
                <span><span className="block text-xs font-semibold text-slate-500">Patients Waiting</span><span className="block text-2xl font-extrabold text-slate-800">{triage.length}</span></span>
                <span className="flex items-center gap-1 text-xs font-bold text-[#EA580C]">Tap to view {showWaiting ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}</span>
              </button>
              {showWaiting && (
                <div className="mt-2 space-y-1 rounded-xl border bg-white p-2">
                  {visible.length === 0 && <p className="p-2 text-sm text-muted-foreground">No patients waiting.</p>}
                  {visible.map((r) => (
                    <button key={r.id} onClick={() => setForm((f) => ({ ...f, patient: r.id }))} className="flex w-full items-center justify-between rounded-lg px-2 py-2 text-left text-sm font-semibold hover:bg-muted">
                      <span className="truncate">{r.patient?.full_name || "Patient"}</span>
                      <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
                    </button>
                  ))}
                </div>
              )}

              <button onClick={() => setShowInjections((v) => !v)} className="mt-3 flex w-full items-center justify-between rounded-xl border-2 border-[#7C3AED] bg-[#F5F3FF] px-3 py-3 text-left">
                <span><span className="block text-xs font-semibold text-slate-500">Injections / IV remaining</span><span className="block text-2xl font-extrabold text-slate-800">{meds.length}</span></span>
                <span className="flex items-center gap-1 text-xs font-bold text-[#7C3AED]">Tap to view {showInjections ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}</span>
              </button>
              {showInjections && (
                <div className="mt-2 space-y-1 rounded-xl border bg-white p-2">
                  {medsByPatient.length === 0 && <p className="p-2 text-sm text-muted-foreground">No injections or IV medicines due.</p>}
                  {medsByPatient.map((g) => {
                    const open = expandedInjectionPatient === g.key;
                    return (
                      <div key={g.key} className="rounded-lg border border-slate-100">
                        <button onClick={() => setExpandedInjectionPatient(open ? null : g.key)} className="flex w-full items-center justify-between px-2 py-2 text-left text-sm font-semibold hover:bg-muted">
                          <span className="truncate">{g.name}</span>
                          <span className="flex shrink-0 items-center gap-2"><span className="rounded-full bg-[#7C3AED] px-2 py-0.5 text-[11px] font-bold text-white">{g.meds.length} injection{g.meds.length === 1 ? "" : "s"}</span>{open ? <ChevronDown className="h-4 w-4 text-slate-400" /> : <ChevronRight className="h-4 w-4 text-slate-400" />}</span>
                        </button>
                        {open && (
                          <div className="space-y-2 border-t px-2 py-2">
                            {g.meds.map((m) => (
                              <div key={m.id} className="rounded-lg bg-[#F5F3FF] p-2">
                                <div className="text-sm font-bold">{m.medication}{m.dosage ? ` — ${m.dosage}` : ""}</div>
                                <div className="text-xs text-slate-600">{m.route || "—"} • {m.frequency || ""}{m.encounter?.chief_complaint ? ` • Why: ${m.encounter.chief_complaint}` : ""}{m.encounter?.diagnosis && m.encounter.diagnosis !== m.encounter.chief_complaint ? ` • Dx: ${m.encounter.diagnosis}` : ""}</div>
                                <button onClick={() => go("/hospital-injections")} className="mt-1 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground">Give Injection</button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              <button onClick={() => go("/hospital-injections-completed")} className="mt-3 flex w-full items-center justify-between rounded-xl border border-[#00A69C] bg-[#ECFDF5] px-3 py-2.5 text-left text-sm font-bold text-[#0a5c5c] hover:bg-[#D1FAE5]">
                <span>View completed injections{completedCount > 0 ? ` (${completedCount})` : ""}</span>
                <ChevronRight className="h-4 w-4" />
              </button>
              <button onClick={() => go("/hospital-injections")} className="mt-2 w-full rounded-xl border border-primary px-3 py-2.5 text-sm font-semibold text-primary">Open full Injections page</button>
            </section>

            <section>
              <h2 className="flex items-center gap-2 text-lg font-bold"><span className="h-6 w-1.5 rounded-full bg-vivid-sky" />Patient Monitoring</h2>
              <p className="text-xs text-primary">Latest recorded vitals • last 4 hours</p>
              <div className="mt-2 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                <div className="rounded-xl border border-border bg-white p-2"><div className="text-xs text-muted-foreground">Heart Rate</div><div className="font-semibold">{latest?.pulse_bpm ?? "—"} bpm</div></div>
                <div className="rounded-xl border border-border bg-white p-2"><div className="text-xs text-muted-foreground">SpO₂</div><div className="font-semibold">{latest?.spo2_percent ?? "—"}%</div></div>
                <div className="rounded-xl border border-border bg-white p-2"><div className="text-xs text-muted-foreground">Temp</div><div className="font-semibold">{latest?.temperature_c ?? "—"}°C</div></div>
                <div className="rounded-xl border-2 border-[#00A69C] bg-[#e0f2ff] p-2"><div className="text-xs font-semibold text-[#0a5c5c]">Weight</div><div className="font-bold text-[#0a5c5c]">{latest?.weight_kg != null ? `${latest.weight_kg} kg` : "—"}</div></div>
              </div>
              <div className="mt-2 grid grid-cols-3 gap-2 text-xs text-muted-foreground">
                <span>BP: {latest?.systolic_bp && latest?.diastolic_bp ? `${latest.systolic_bp}/${latest.diastolic_bp} mmHg` : "—"}</span>
                <span>Resp: {latest?.respiratory_rate ?? "—"}/min</span>
                <span>Height: {latest?.height_cm != null ? `${latest.height_cm} cm` : "—"}</span>
              </div>
              <div className="mt-2 h-20">
                {trend.length > 1 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={trend}><XAxis dataKey="t" hide /><Tooltip /><Area type="monotone" dataKey="hr" stroke="var(--primary)" fill="var(--primary)" fillOpacity={0.15} /></AreaChart>
                  </ResponsiveContainer>
                ) : <p className="pt-6 text-center text-xs text-muted-foreground">Not enough readings for a trend yet.</p>}
              </div>
              <div className="text-xs text-muted-foreground">HR Trend — Last 4h</div>
            </section>

            <section id="nurse-tasks">
              <h2 className="flex items-center gap-2 text-lg font-bold"><span className="h-6 w-1.5 rounded-full bg-vivid-amber" />Upcoming Tasks</h2>
              <div className="mt-2 space-y-2">
                {triage.length === 0 && meds.length === 0 && <p className="text-sm text-muted-foreground">No pending tasks.</p>}
                {triage.slice(0, 3).map((r) => (
                  <button key={r.id} onClick={() => setForm((f) => ({ ...f, patient: r.id }))} className="flex w-full items-start gap-2 text-left text-sm">
                    <CheckSquare className="mt-0.5 h-4 w-4 text-primary" />
                    <div><div className="font-semibold">Record vitals — {r.patient?.full_name}</div><div className="text-xs text-muted-foreground">Waiting {waitMin(r.created_at)} min</div></div>
                  </button>
                ))}
                {meds.slice(0, 2).map((m) => (
                  <button key={m.id} onClick={() => go("/hospital-injections")} className="flex items-start gap-2 text-left text-sm">
                    <CheckSquare className="mt-0.5 h-4 w-4 text-primary" />
                    <div><div className="font-semibold">Give {m.medication}</div><div className="text-xs text-muted-foreground">{m.encounter?.patient?.full_name ?? "Patient"}</div></div>
                  </button>
                ))}
              </div>
            </section>
          </div>
        </div>
        </div>

        <footer className="border-t border-border bg-muted/50 py-3 text-center text-xs text-muted-foreground">
          {ctx.hospital?.name || "Hospital"} Nurse Station • Last sync {hhmm(updatedAt.toISOString())}
        </footer>
      </div>
    </div>
  );
}
