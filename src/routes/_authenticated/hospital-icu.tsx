// @ts-nocheck
// ============================================================================
// hospital-icu.tsx — INTENSIVE CARE DEPARTMENT — PRODUCTION, COLORFUL
// Repo path: src/routes/_authenticated/hospital-icu.tsx
// Big-hospital ICU standard, fully integrated with D-CoRaMed:
//  BED NUMBERS: different per unit, one range across the department -
//  Adult ICU 1-8, HDU 9-14, PICU 15-18, NICU 19-24, CCU 25-28, Neuro 29-32,
//  Burns 33-34, Isolation 35-36. ALL beds are listed and selectable on Admit
//  and on Move Bed, grouped by unit, with live status beside each bed.
//  UNITS: Adult ICU, HDU / Step-Down, PICU, NICU, Cardiac ICU (CCU),
//         Neuro ICU, Burns ICU, Isolation ICU — live bed board per unit
//  FLOW:  Emergency / OT / Ward / HDU / External -> Admit to ICU bed ->
//         encounter stage "icu" + admission ward mirror "ICU" (Admissions
//         page counts it) -> hourly observation chart (NEWS2 + GCS auto) ->
//         ventilator + ABG (P/F ratio auto) -> infusions / inotropes ->
//         fluid balance -> lines & devices (days-in-situ infection alerts) ->
//         consultant rounds, code status, APACHE II / SOFA / RASS / CAM-ICU /
//         Braden, FAST-HUGS-BID daily bundle -> ICU orders -> equipment
//         register -> staff roster + nurse:patient ratio -> step-down to
//         HDU/Ward, discharge to Billing, transfer out, death register ->
//         reports, mortality, ventilator days, CSV export, SBAR handover print
//  TABLES: hospital_icu_beds, hospital_icu_admissions,
//          hospital_icu_observations, hospital_icu_ventilator,
//          hospital_icu_infusions, hospital_icu_fluid_balance,
//          hospital_icu_devices, hospital_icu_notes, hospital_icu_scores,
//          hospital_icu_orders, hospital_icu_equipment, hospital_icu_roster
//          + reads/writes hospital_patients, hospital_encounters,
//            hospital_admissions, hospital_vitals, hospital_prescriptions,
//            hospital_diagnostic_orders, hospital_staff
//  Run hospital-icu.sql ONCE in Supabase SQL Editor before first use.
//  Solid colors only. No gradients. No oklch. No alert()/prompt()/confirm().
//  Error boundary included: one bad row can never blank the whole page.
//  ROUTING: add "/hospital-icu" to ROLE_ALLOW in _authenticated.tsx for
//  doctor, nurse, icu_nurse, hospital_admin, hospital_staff (same as
//  /hospital-admissions) if it is not already there.
// ============================================================================
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState, Component as ReactComponent, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useHospital } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { toast } from "sonner";
import { Activity, AlertTriangle, BedDouble, ClipboardList, Download, HeartPulse, Plus, Printer, RefreshCw, Search, ShieldCheck, Stethoscope, Users, Wind, X } from "lucide-react";

export const Route = createFileRoute("/_authenticated/hospital-icu")({
  head: () => ({ meta: [
    { title: "Intensive Care Unit — D-Coramed" },
    { name: "description", content: "ICU, HDU, PICU, NICU, CCU, Neuro, Burns and Isolation critical care: bed board, observation charts, ventilators, infusions, rounds, scores and outcomes." },
  ] }),
  component: IcuWithBoundary,
});
class IcuErrorBoundary extends ReactComponent<{ children: ReactNode }, { error: any }> {
  state = { error: null as any };
  static getDerivedStateFromError(error: any) { return { error }; }
  componentDidCatch() {}
  render() {
    if (this.state.error) return (
      <div className="w-full min-h-screen bg-[#FFF1F2] p-4"><div className="max-w-2xl mx-auto bg-white rounded-2xl border border-[#FECDD3] p-6 mt-10 text-center">
        <div className="font-black text-[#0F2A44] text-lg">🚨 ICU had a problem loading</div>
        <p className="text-xs text-gray-500 mt-2">The page did not crash. Tap Try Again to reload the unit.</p>
        <p className="text-[11px] text-[#DC2626] mt-2 break-words">{String(this.state.error?.message || this.state.error || "Unknown error")}</p>
        <button onClick={() => { this.setState({ error: null }); window.location.reload(); }} className="bg-[#DC2626] text-white px-6 py-2.5 rounded-full text-sm font-bold mt-4">Try Again</button>
      </div></div>
    );
    return this.props.children;
  }
}
function IcuWithBoundary() { return (<IcuErrorBoundary><ICUPage /></IcuErrorBoundary>); }

// ---------------- Units (big-hospital standard) ----------------
const UNITS = [
  // BED NUMBERS ARE DIFFERENT PER UNIT - one continuous range across the whole
  // department, so no two beds anywhere share a number:
  // Adult ICU 1-8, HDU 9-14, PICU 15-18, NICU 19-24, CCU 25-28,
  // Neuro ICU 29-32, Burns ICU 33-34, Isolation ICU 35-36.
  { id: "adult_icu", name: "Adult ICU", short: "ICU", beds: 8, bedStart: 1, color: "#DC2626", bg: "#FEF2F2", icon: "🚨", hint: "Medical + Surgical intensive care • Beds 1–8" },
  { id: "hdu", name: "HDU / Step-Down", short: "HDU", beds: 6, bedStart: 9, color: "#EA580C", bg: "#FFF7ED", icon: "💓", hint: "High dependency, step-down from ICU • Beds 9–14" },
  { id: "picu", name: "Paediatric ICU", short: "PICU", beds: 4, bedStart: 15, color: "#D97706", bg: "#FFFBEB", icon: "🧒", hint: "Children 1 month – 16 years • Beds 15–18" },
  { id: "nicu", name: "Neonatal ICU", short: "NICU", beds: 6, bedStart: 19, color: "#DB2777", bg: "#FDF2F8", icon: "👶", hint: "Newborn intensive care + incubators • Beds 19–24" },
  { id: "ccu", name: "Cardiac ICU", short: "CCU", beds: 4, bedStart: 25, color: "#7C3AED", bg: "#F5F3FF", icon: "🫀", hint: "MI, arrhythmia, post-cath / cardiac surgery • Beds 25–28" },
  { id: "neuro", name: "Neuro ICU", short: "NEURO", beds: 4, bedStart: 29, color: "#0056D2", bg: "#EFF6FF", icon: "🧠", hint: "Stroke, head injury, neurosurgery • Beds 29–32" },
  { id: "burns", name: "Burns ICU", short: "BICU", beds: 2, bedStart: 33, color: "#B45309", bg: "#FEF3C7", icon: "🔥", hint: "Major burns, inhalation injury • Beds 33–34" },
  { id: "isolation", name: "Isolation ICU", short: "ISO", beds: 2, bedStart: 35, color: "#475569", bg: "#F1F5F9", icon: "😷", hint: "Airborne / contact isolation, negative pressure • Beds 35–36" },
];
const SOURCES = ["Emergency / A&E", "Theatre / OT Recovery", "General Ward", "Male Ward", "Female Ward", "Maternity Ward", "Paediatric Ward", "HDU", "External Referral", "Direct Admission"];
const ACUITY = [
  { id: "critical", label: "🔴 CRITICAL", color: "#DC2626", bg: "#FEF2F2" },
  { id: "high", label: "🟠 HIGH", color: "#EA580C", bg: "#FFF7ED" },
  { id: "moderate", label: "🟡 MODERATE", color: "#D97706", bg: "#FFFBEB" },
  { id: "stable", label: "🟢 STABLE", color: "#059669", bg: "#ECFDF5" },
];
const VENT_MODES = ["SIMV", "AC / CMV", "PSV / CPAP", "BiPAP / NIV", "HFNC", "T-Piece / Weaning", "Room Air"];
const INFUSIONS = ["Noradrenaline", "Adrenaline", "Dopamine", "Dobutamine", "Vasopressin", "Insulin", "Morphine", "Fentanyl", "Midazolam", "Propofol", "Ketamine", "Dexmedetomidine", "Amiodarone", "Magnesium Sulphate", "Potassium Chloride", "Heparin", "Other"];
const DEVICES = ["Endotracheal Tube (ETT)", "Tracheostomy", "Central Venous Catheter (CVC)", "Arterial Line", "Urinary Catheter (Foley)", "Nasogastric Tube (NG)", "Chest Drain", "Dialysis Catheter", "Peripheral IV Line", "ICP Monitor", "EVD / Ventricular Drain", "Wound Drain", "Other"];
const EQUIP_TYPES = ["Ventilator", "Patient Monitor", "Infusion Pump", "Syringe Driver", "Defibrillator", "Suction Machine", "Dialysis / CRRT Machine", "Incubator", "Radiant Warmer", "ECG Machine", "Blood Gas Analyser", "ICU Bed (Electric)", "Patient Warmer", "Other"];
const BUNDLE = ["F — Feeding started / reviewed", "A — Analgesia adequate", "S — Sedation hold / RASS target", "T — Thromboprophylaxis (VTE) given", "H — Head of bed 30–45°", "U — Ulcer prophylaxis (PPI)", "G — Glucose control checked", "S — Spontaneous breathing trial", "B — Bowel care / chart", "I — Indwelling lines reviewed", "D — De-escalation of antibiotics"];
const num = (v: any) => { const n = Number(v); return Number.isFinite(n) ? n : 0; };
const nn = (v: any) => { const n = Number(v); return v === "" || v === null || v === undefined || !Number.isFinite(n) ? null : n; };
const fmtDT = (iso?: any) => { if (!iso) return "—"; try { return new Date(iso).toLocaleString("en-NG", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }); } catch { return String(iso); } };
const fmtD = (iso?: any) => { if (!iso) return "—"; try { return new Date(iso).toLocaleDateString("en-NG", { day: "2-digit", month: "short", year: "numeric" }); } catch { return String(iso).slice(0, 10); } };
const ageOf = (dob?: any) => { if (!dob) return "—"; const d = new Date(dob); if (isNaN(d.getTime())) return "—"; const now = new Date(); let a = now.getFullYear() - d.getFullYear(); const m = now.getMonth() - d.getMonth(); if (m < 0 || (m === 0 && now.getDate() < d.getDate())) a--; return a < 1 ? `${Math.max(0, Math.round((now.getTime() - d.getTime()) / 86400000))} days` : `${a} yrs`; };
const daysSince = (iso?: any) => iso ? Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 86400000)) : 0;
const hoursSince = (iso?: any) => iso ? Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 3600000)) : 0;
const unitOf = (id: string) => UNITS.find(u => u.id === id) || UNITS[0];
const acuityOf = (id: string) => ACUITY.find(a => a.id === id) || ACUITY[2];
function news2(o: any): { score: number; band: string; color: string; bg: string } {
  let s = 0; const rr = nn(o.respiratory_rate), spo2 = nn(o.spo2_percent), sbp = nn(o.systolic_bp), hr = nn(o.pulse_bpm), temp = nn(o.temperature_c);
  if (rr !== null) s += rr <= 8 || rr >= 25 ? 3 : rr >= 21 ? 2 : rr <= 11 ? 1 : 0;
  if (spo2 !== null) s += spo2 <= 91 ? 3 : spo2 <= 93 ? 2 : spo2 <= 95 ? 1 : 0;
  if (o.on_oxygen) s += 2;
  if (sbp !== null) s += sbp <= 90 || sbp >= 220 ? 3 : sbp <= 100 ? 2 : sbp <= 110 ? 1 : 0;
  if (hr !== null) s += hr <= 40 || hr >= 131 ? 3 : hr >= 111 ? 2 : hr <= 50 || hr >= 91 ? 1 : 0;
  if (temp !== null) s += temp <= 35 ? 3 : temp >= 39.1 ? 2 : temp <= 36 || temp >= 38.1 ? 1 : 0;
  const avpu = String(o.consciousness || "Alert");
  if (avpu !== "Alert") s += 3;
  if (s >= 7) return { score: s, band: "HIGH — Emergency response", color: "#DC2626", bg: "#FEF2F2" };
  if (s >= 5) return { score: s, band: "MEDIUM — Urgent review", color: "#EA580C", bg: "#FFF7ED" };
  if (s >= 1) return { score: s, band: "LOW-MEDIUM — Ward review", color: "#D97706", bg: "#FFFBEB" };
  return { score: s, band: "LOW — Routine", color: "#059669", bg: "#ECFDF5" };
}
function exportCsv(filename: string, rows: any[][], headers: string[]) {
  try {
    const esc = (v: any) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const blob = new Blob([[headers.map(esc).join(","), ...rows.map(r => r.map(esc).join(","))].join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = filename; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch { toast.error("Could not export CSV"); }
}
const inp = "w-full border border-[#CBD5E1] rounded-lg px-2.5 py-2 text-xs bg-white outline-none focus:border-[#DC2626]";
const lbl = "block text-[11px] font-bold text-[#334155] mb-1";
function F({ label, children }: any) { return (<div><label className={lbl}>{label}</label>{children}</div>); }
function KPI({ icon, label, value, sub, color, bg, onClick }: any) {
  return (<button onClick={onClick} className="text-left rounded-2xl border p-3.5 w-full" style={{ background: bg, borderColor: color + "55" }}>
    <div className="text-[11px] font-black uppercase tracking-wide" style={{ color }}>{icon} {label}</div>
    <div className="text-2xl font-black text-[#0F2A44] mt-1">{value}</div>
    <div className="text-[11px] text-gray-600 mt-0.5">{sub}</div>
  </button>);
}
function Section({ title, color, children, right }: any) {
  return (<div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 mt-3">
    <div className="flex justify-between items-center flex-wrap gap-2"><div className="font-black text-[#0F2A44] text-sm" style={{ color: color || "#0F2A44" }}>{title}</div>{right}</div>
    <div className="mt-3">{children}</div>
  </div>);
}

function ICUPage() {
  const navigate = useNavigate();
  const ctx: any = useHospital() || {};
  const hospitalId = ctx.hospital?.id ?? null;
  const staffName = ctx?.staff?.full_name || ctx?.staff?.name || ctx?.profile?.full_name || ctx?.user?.email || "ICU Team";
  const [tab, setTab] = useState("dashboard");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [sqlMissing, setSqlMissing] = useState(false);
  const [search, setSearch] = useState("");
  const [unitFilter, setUnitFilter] = useState("ALL");
  const [bedsDb, setBedsDb] = useState<any[]>([]);
  const [icuAdm, setIcuAdm] = useState<any[]>([]);
  const [history, setHistory] = useState<any[]>([]);
  const [patMap, setPatMap] = useState<Record<string, any>>({});
  const [encMap, setEncMap] = useState<Record<string, any>>({});
  const [obs, setObs] = useState<any[]>([]);
  const [vents, setVents] = useState<any[]>([]);
  const [infusions, setInfusions] = useState<any[]>([]);
  const [fluids, setFluids] = useState<any[]>([]);
  const [devices, setDevices] = useState<any[]>([]);
  const [notes, setNotes] = useState<any[]>([]);
  const [scores, setScores] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [equipment, setEquipment] = useState<any[]>([]);
  const [roster, setRoster] = useState<any[]>([]);
  const [staff, setStaff] = useState<any[]>([]);
  const [waiting, setWaiting] = useState<any[]>([]);
  const [rxList, setRxList] = useState<any[]>([]);
  const [diagList, setDiagList] = useState<any[]>([]);
  const [selId, setSelId] = useState<string | null>(null);
  const todayStr = new Date().toISOString().slice(0, 10);

  const load = useCallback(async () => {
    if (!hospitalId) { setLoading(false); return; }
    setLoading(true);
    try {
      const q = (t: string, cols = "*") => (supabase as any).from(t).select(cols).eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(500);
      const [b, a, h, o, v, inf, fl, dv, nt, sc, od, eq, ro] = await Promise.all([
        q("hospital_icu_beds"), (supabase as any).from("hospital_icu_admissions").select("*").eq("hospital_id", hospitalId).eq("status", "active").order("admitted_at", { ascending: true }),
        (supabase as any).from("hospital_icu_admissions").select("*").eq("hospital_id", hospitalId).neq("status", "active").order("discharged_at", { ascending: false }).limit(200),
        q("hospital_icu_observations"), q("hospital_icu_ventilator"), q("hospital_icu_infusions"), q("hospital_icu_fluid_balance"),
        q("hospital_icu_devices"), q("hospital_icu_notes"), q("hospital_icu_scores"), q("hospital_icu_orders"), q("hospital_icu_equipment"), q("hospital_icu_roster"),
      ]);
      if (a?.error && String(a.error.message || "").toLowerCase().includes("does not exist")) setSqlMissing(true); else setSqlMissing(false);
      setBedsDb(b?.data || []); setIcuAdm(a?.data || []); setHistory(h?.data || []);
      setObs(o?.data || []); setVents(v?.data || []); setInfusions(inf?.data || []); setFluids(fl?.data || []);
      setDevices(dv?.data || []); setNotes(nt?.data || []); setScores(sc?.data || []); setOrders(od?.data || []);
      setEquipment(eq?.data || []); setRoster(ro?.data || []);
      const [pats, encs, st, wait] = await Promise.all([
        (supabase as any).from("hospital_patients").select("id,full_name,mrn,phone,date_of_birth,gender,payer_type,hmo_name,hmo_provider,nhis_id,hmo_enrollee_id,address,next_of_kin_name,next_of_kin_phone").eq("hospital_id", hospitalId).limit(2000),
        (supabase as any).from("hospital_encounters").select("id,diagnosis,diagnosis_code,chief_complaint,stage,hospital_patient_id,created_at,payer_type").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(1000),
        (supabase as any).from("hospital_staff").select("id,full_name,staff_code,department_id,role,job_role").eq("hospital_id", hospitalId).limit(500).then((r: any) => r).catch(() => ({ data: [] })),
        (supabase as any).from("hospital_admissions").select("*").eq("hospital_id", hospitalId).in("status", ["admitted", "observation"]).order("admitted_at", { ascending: false }).limit(200),
      ]);
      const pm: Record<string, any> = {}; (pats?.data || []).forEach((p: any) => { pm[p.id] = p; }); setPatMap(pm);
      const em: Record<string, any> = {}; (encs?.data || []).forEach((e: any) => { em[e.id] = e; }); setEncMap(em);
      setStaff(st?.data || []);
      const icuPatIds = new Set((a?.data || []).map((x: any) => x.hospital_patient_id));
      setWaiting((wait?.data || []).filter((w: any) => !icuPatIds.has(w.hospital_patient_id || w.patient_id)));
    } catch (e: any) { toast.error(e?.message || "Could not load ICU"); }
    setLoading(false);
  }, [hospitalId]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    if (!hospitalId) return;
    const ch = (supabase as any).channel("icu-live")
      .on("postgres_changes", { event: "*", schema: "public", table: "hospital_icu_admissions", filter: `hospital_id=eq.${hospitalId}` }, () => load())
      .on("postgres_changes", { event: "*", schema: "public", table: "hospital_icu_observations", filter: `hospital_id=eq.${hospitalId}` }, () => load())
      .subscribe();
    const iv = setInterval(load, 30000);
    return () => { try { (supabase as any).removeChannel(ch); } catch {} clearInterval(iv); };
  }, [hospitalId, load]);

  // Bed board = unit config merged with DB bed rows + active admissions
  const bedBoard = useMemo(() => UNITS.flatMap(u => Array.from({ length: u.beds }, (_, i) => {
    const bedNumber = u.bedStart + i;
    const label = `${u.short}-${String(bedNumber).padStart(2, "0")}`;
    const db = bedsDb.find((x: any) => x.unit === u.id && String(x.bed_label).toUpperCase() === label.toUpperCase());
    const adm = icuAdm.find((x: any) => x.unit === u.id && String(x.bed_label || "").toUpperCase() === label.toUpperCase());
    const status = adm ? "occupied" : (db?.status || "free");
    return { unit: u.id, unitName: u.name, short: u.short, color: u.color, bg: u.bg, icon: u.icon, label, bedNumber, dbId: db?.id || null, status, adm: adm || null, pat: adm ? patMap[adm.hospital_patient_id] : null, notes: db?.notes || "" };
  })), [bedsDb, icuAdm, patMap]);
  const sel = useMemo(() => icuAdm.find((x: any) => x.id === selId) || null, [icuAdm, selId]);
  const selPat = sel ? patMap[sel.hospital_patient_id] : null;
  const latestObs = (admId: string) => obs.find((x: any) => x.icu_admission_id === admId) || null;
  const latestVent = (admId: string) => vents.find((x: any) => x.icu_admission_id === admId) || null;
  const activeInf = (admId: string) => infusions.filter((x: any) => x.icu_admission_id === admId && x.status === "running");
  const kpi = useMemo(() => {
    const total = bedBoard.length, occ = bedBoard.filter(b => b.status === "occupied").length;
    const free = bedBoard.filter(b => b.status !== "occupied").length;
    const vent = icuAdm.filter((a: any) => a.ventilated).length;
    const crit = icuAdm.filter((a: any) => a.acuity === "critical").length;
    const newsHigh = icuAdm.filter((a: any) => { const o = latestObs(a.id); return o && num(o.news2_score) >= 7; }).length;
    const admToday = [...icuAdm, ...history].filter((a: any) => String(a.admitted_at || "").slice(0, 10) === todayStr).length;
    const deathsToday = history.filter((a: any) => a.status === "dead" && String(a.discharged_at || "").slice(0, 10) === todayStr).length;
    const iso = icuAdm.filter((a: any) => a.isolation_type && a.isolation_type !== "None").length;
    return { total, occ, free, vent, crit, newsHigh, admToday, deathsToday, iso, pct: total ? Math.round(occ / total * 100) : 0 };
  }, [bedBoard, icuAdm, history, obs, todayStr]);
  const filteredPatients = useMemo(() => icuAdm.filter((a: any) => {
    if (unitFilter !== "ALL" && a.unit !== unitFilter) return false;
    if (!search) return true;
    const p = patMap[a.hospital_patient_id];
    return `${p?.full_name || ""} ${p?.mrn || ""} ${a.bed_label || ""} ${a.diagnosis || ""}`.toLowerCase().includes(search.toLowerCase());
  }), [icuAdm, unitFilter, search, patMap]);

  async function insertRow(table: string, row: any, okMsg: string) {
    setBusy(table);
    try {
      const { error } = await (supabase as any).from(table).insert({ hospital_id: hospitalId, created_by_name: staffName, ...row });
      if (error) throw error;
      toast.success(okMsg); await load(); return true;
    } catch (e: any) {
      if (String(e?.message || "").toLowerCase().includes("does not exist")) { setSqlMissing(true); toast.error("ICU tables missing — run hospital-icu.sql in Supabase first"); }
      else toast.error(e?.message || "Save failed");
      return false;
    } finally { setBusy(""); }
  }
  async function updateRow(table: string, id: string, patch: any, okMsg: string) {
    setBusy(table + id);
    try {
      const { error } = await (supabase as any).from(table).update({ ...patch, updated_at: new Date().toISOString() }).eq("id", id);
      if (error) throw error;
      toast.success(okMsg); await load(); return true;
    } catch (e: any) { toast.error(e?.message || "Update failed"); return false; } finally { setBusy(""); }
  }

  // ---------------- Admit / outcome ----------------
  const [admit, setAdmit] = useState<any>({ patient_id: "", encounter_id: "", admission_id: "", unit: "adult_icu", bed_label: "", source: "Emergency / A&E", indication: "", diagnosis: "", consultant: "", acuity: "critical", code_status: "Full Code", ventilated: false, isolation_type: "None", referring_doctor: "", notes: "" });
  const [patSearch, setPatSearch] = useState("");
  const patResults = useMemo(() => {
    const q = patSearch.trim().toLowerCase(); if (q.length < 2) return [];
    return Object.values(patMap).filter((p: any) => `${p.full_name || ""} ${p.mrn || ""} ${p.phone || ""}`.toLowerCase().includes(q)).slice(0, 12);
  }, [patSearch, patMap]);
  const freeBeds = bedBoard.filter(b => b.status !== "occupied");
  const bedStatusText = (b: any) => b.status === "occupied" ? `Occupied — ${b.pat?.full_name || "patient"}` : b.status === "free" ? "Available" : `${b.status} — available to select`;
  async function admitToIcu() {
    if (!admit.patient_id) { toast.error("Select a patient first"); return; }
    if (!admit.bed_label) { toast.error("Select a bed"); return; }
    const chosenBed = bedBoard.find(b => b.label === admit.bed_label);
    if (chosenBed?.status === "occupied") { toast.error(`Bed ${chosenBed.bedNumber} (${chosenBed.label}) is occupied by ${chosenBed.pat?.full_name || "another patient"} — select an available bed`); return; }
    if (icuAdm.some((a: any) => a.hospital_patient_id === admit.patient_id)) { toast.error("Patient is already in ICU"); return; }
    setBusy("admit");
    try {
      const { data, error } = await (supabase as any).from("hospital_icu_admissions").insert({
        hospital_id: hospitalId, hospital_patient_id: admit.patient_id, encounter_id: admit.encounter_id || null,
        admission_id: admit.admission_id || null, unit: admit.unit, bed_label: admit.bed_label, source: admit.source,
        indication: admit.indication, diagnosis: admit.diagnosis, consultant: admit.consultant, acuity: admit.acuity,
        code_status: admit.code_status, ventilated: !!admit.ventilated, isolation_type: admit.isolation_type,
        referring_doctor: admit.referring_doctor, notes: admit.notes, status: "active",
        admitted_at: new Date().toISOString(), admitted_by_name: staffName,
      }).select("id").single();
      if (error) throw error;
      // Sync encounter + ward admission so Doctor / Admissions / Billing stay in step
      if (admit.encounter_id) try { await (supabase as any).from("hospital_encounters").update({ stage: "icu" }).eq("id", admit.encounter_id); } catch {}
      if (admit.admission_id) try { await (supabase as any).from("hospital_admissions").update({ ward_name: unitOf(admit.unit).name, ward_type: unitOf(admit.unit).name, bed_number: admit.bed_label, bed: admit.bed_label, status: "admitted" }).eq("id", admit.admission_id); } catch {}
      try { await (supabase as any).from("hospital_icu_beds").upsert({ hospital_id: hospitalId, unit: admit.unit, bed_label: admit.bed_label, status: "occupied", hospital_patient_id: admit.patient_id, icu_admission_id: data.id }, { onConflict: "hospital_id,unit,bed_label" }); } catch {}
      toast.success(`Admitted to ${unitOf(admit.unit).name} bed ${admit.bed_label}`);
      setAdmit({ ...admit, patient_id: "", encounter_id: "", admission_id: "", bed_label: "", indication: "", diagnosis: "" }); setPatSearch("");
      await load(); setSelId(data.id); setTab("chart");
    } catch (e: any) {
      if (String(e?.message || "").toLowerCase().includes("does not exist")) { setSqlMissing(true); toast.error("ICU tables missing — run hospital-icu.sql first"); }
      else toast.error(e?.message || "Admission failed");
    } finally { setBusy(""); }
  }
  const [outcome, setOutcome] = useState<any>({ status: "stepdown", destination: "HDU / Step-Down", notes: "", cause_of_death: "" });
  async function dischargeFromIcu() {
    if (!sel) return;
    const st = outcome.status;
    const ok = await updateRow("hospital_icu_admissions", sel.id, {
      status: st, outcome: st, discharge_destination: outcome.destination, discharge_notes: outcome.notes,
      cause_of_death: st === "dead" ? outcome.cause_of_death : null, discharged_at: new Date().toISOString(), discharged_by_name: staffName,
    }, st === "dead" ? "Death recorded in ICU mortality register" : `Patient ${st} — bed ${sel.bed_label} freed`);
    if (!ok) return;
    try { await (supabase as any).from("hospital_icu_beds").upsert({ hospital_id: hospitalId, unit: sel.unit, bed_label: sel.bed_label, status: "free", hospital_patient_id: null, icu_admission_id: null }, { onConflict: "hospital_id,unit,bed_label" }); } catch {}
    if (sel.encounter_id) try {
      const stage = st === "dead" ? "deceased" : st === "discharged" ? "billing" : "admission";
      await (supabase as any).from("hospital_encounters").update({ stage }).eq("id", sel.encounter_id);
    } catch {}
    if (sel.admission_id) try {
      await (supabase as any).from("hospital_admissions").update(
        st === "stepdown" || st === "transferred"
          ? { ward_name: outcome.destination, ward_type: outcome.destination, bed_number: "To assign", bed: "To assign", status: "admitted" }
          : { status: st === "dead" ? "deceased" : "discharged", discharged_at: new Date().toISOString(), discharge_notes: outcome.notes }
      ).eq("id", sel.admission_id);
    } catch {}
    setSelId(null); setTab("outcomes"); await load();
  }
  async function setBedStatus(bed: any, status: string) {
    try {
      const { error } = await (supabase as any).from("hospital_icu_beds").upsert(
        { hospital_id: hospitalId, unit: bed.unit, bed_label: bed.label, status }, { onConflict: "hospital_id,unit,bed_label" });
      if (error) throw error;
      toast.success(`Bed ${bed.label} marked ${status}`); await load();
    } catch (e: any) { toast.error(e?.message || "Run hospital-icu.sql first"); }
  }
  async function moveBed(newBed: string) {
    if (!sel || !newBed) return;
    const target = bedBoard.find(b => b.label === newBed);
    if (target?.status === "occupied") { toast.error(`Bed ${target.bedNumber} (${target.label}) is occupied by ${target.pat?.full_name || "another patient"} — select an available bed`); return; }
    const old = sel.bed_label; const oldUnit = sel.unit; const newUnit = target ? target.unit : sel.unit;
    if (await updateRow("hospital_icu_admissions", sel.id, { bed_label: newBed, unit: newUnit }, `Moved ${old} → ${newBed}${newUnit !== oldUnit ? " (" + unitOf(newUnit).name + ")" : ""}`)) {
      try {
        await (supabase as any).from("hospital_icu_beds").upsert({ hospital_id: hospitalId, unit: oldUnit, bed_label: old, status: "free", hospital_patient_id: null, icu_admission_id: null }, { onConflict: "hospital_id,unit,bed_label" });
        await (supabase as any).from("hospital_icu_beds").upsert({ hospital_id: hospitalId, unit: newUnit, bed_label: newBed, status: "occupied", hospital_patient_id: sel.hospital_patient_id, icu_admission_id: sel.id }, { onConflict: "hospital_id,unit,bed_label" });
        if (sel.admission_id) await (supabase as any).from("hospital_admissions").update({ ward_name: unitOf(newUnit).name, ward_type: unitOf(newUnit).name, bed_number: newBed, bed: newBed }).eq("id", sel.admission_id);
      } catch {}
    }
  }


  // ---------------- Chart forms ----------------
  const [obsForm, setObsForm] = useState<any>({ pulse_bpm: "", systolic_bp: "", diastolic_bp: "", respiratory_rate: "", spo2_percent: "", temperature_c: "", glucose_mmol: "", pain_score: "", urine_output_ml: "", gcs_eye: 4, gcs_verbal: 5, gcs_motor: 6, pupils: "Equal + Reactive", consciousness: "Alert", on_oxygen: true, oxygen_device: "Ventilator", fio2_percent: "", notes: "" });
  const obsNews = news2(obsForm);
  const obsMap = nn(obsForm.systolic_bp) !== null && nn(obsForm.diastolic_bp) !== null ? Math.round((num(obsForm.systolic_bp) + 2 * num(obsForm.diastolic_bp)) / 3) : null;
  const obsGcs = num(obsForm.gcs_eye) + num(obsForm.gcs_verbal) + num(obsForm.gcs_motor);
  async function saveObs() {
    if (!sel) { toast.error("Select an ICU patient first"); return; }
    const row = { icu_admission_id: sel.id, hospital_patient_id: sel.hospital_patient_id, encounter_id: sel.encounter_id,
      pulse_bpm: nn(obsForm.pulse_bpm), systolic_bp: nn(obsForm.systolic_bp), diastolic_bp: nn(obsForm.diastolic_bp), map_mmhg: obsMap,
      respiratory_rate: nn(obsForm.respiratory_rate), spo2_percent: nn(obsForm.spo2_percent), temperature_c: nn(obsForm.temperature_c),
      glucose_mmol: nn(obsForm.glucose_mmol), pain_score: nn(obsForm.pain_score), urine_output_ml: nn(obsForm.urine_output_ml),
      gcs_eye: num(obsForm.gcs_eye), gcs_verbal: num(obsForm.gcs_verbal), gcs_motor: num(obsForm.gcs_motor), gcs_total: obsGcs,
      pupils: obsForm.pupils, consciousness: obsForm.consciousness, on_oxygen: !!obsForm.on_oxygen,
      oxygen_device: obsForm.oxygen_device, fio2_percent: nn(obsForm.fio2_percent), news2_score: obsNews.score, news2_band: obsNews.band, notes: obsForm.notes };
    if (await insertRow("hospital_icu_observations", row, `Observation charted — NEWS2 ${obsNews.score} (${obsNews.band}), GCS ${obsGcs}/15`)) {
      // Mirror into hospital_vitals so Doctor / Nurse pages see the same vitals
      try { await (supabase as any).from("hospital_vitals").insert({ hospital_id: hospitalId, hospital_patient_id: sel.hospital_patient_id, encounter_id: sel.encounter_id,
        pulse_bpm: row.pulse_bpm, systolic_bp: row.systolic_bp, diastolic_bp: row.diastolic_bp, respiratory_rate: row.respiratory_rate,
        spo2_percent: row.spo2_percent, temperature_c: row.temperature_c, glucose_mmol: row.glucose_mmol, pain_score: row.pain_score,
        notes: `ICU ${sel.bed_label} NEWS2 ${obsNews.score} GCS ${obsGcs}` }); } catch {}
    }
  }
  const [ventForm, setVentForm] = useState<any>({ mode: "SIMV", fio2_percent: 40, peep_cmh2o: 5, tidal_volume_ml: "", set_rate: "", plateau_pressure: "", spo2_percent: "", etco2_mmhg: "", ph: "", paco2_mmhg: "", pao2_mmhg: "", hco3_mmol: "", lactate_mmol: "", base_excess: "", notes: "" });
  const pfRatio = nn(ventForm.pao2_mmhg) !== null && num(ventForm.fio2_percent) > 0 ? Math.round(num(ventForm.pao2_mmhg) / (num(ventForm.fio2_percent) / 100)) : null;
  async function saveVent() {
    if (!sel) return;
    await insertRow("hospital_icu_ventilator", { icu_admission_id: sel.id, hospital_patient_id: sel.hospital_patient_id, mode: ventForm.mode,
      fio2_percent: nn(ventForm.fio2_percent), peep_cmh2o: nn(ventForm.peep_cmh2o), tidal_volume_ml: nn(ventForm.tidal_volume_ml),
      set_rate: nn(ventForm.set_rate), plateau_pressure: nn(ventForm.plateau_pressure), spo2_percent: nn(ventForm.spo2_percent),
      etco2_mmhg: nn(ventForm.etco2_mmhg), ph: nn(ventForm.ph), paco2_mmhg: nn(ventForm.paco2_mmhg), pao2_mmhg: nn(ventForm.pao2_mmhg),
      hco3_mmol: nn(ventForm.hco3_mmol), lactate_mmol: nn(ventForm.lactate_mmol), base_excess: nn(ventForm.base_excess), pf_ratio: pfRatio, notes: ventForm.notes },
      `Ventilator + ABG charted${pfRatio ? ` — P/F ratio ${pfRatio}` : ""}`);
    if (!sel.ventilated && ventForm.mode !== "Room Air") updateRow("hospital_icu_admissions", sel.id, { ventilated: true }, "Marked as ventilated");
  }
  const [infForm, setInfForm] = useState<any>({ drug: "Noradrenaline", dose: "", dose_unit: "mcg/kg/min", rate_ml_hr: "", concentration: "", route: "CVC", notes: "" });
  const [fluidForm, setFluidForm] = useState<any>({ input_type: "IV Crystalloid", input_ml: "", output_type: "Urine", output_ml: "", notes: "" });
  const [deviceForm, setDeviceForm] = useState<any>({ device: DEVICES[0], site: "", size: "", inserted_by: "", notes: "" });
  const [noteForm, setNoteForm] = useState<any>({ note_type: "Consultant Round", title: "", body: "", plan: "", family_update: "" });
  const [scoreForm, setScoreForm] = useState<any>({ apache2: "", sofa_respiration: 0, sofa_coagulation: 0, sofa_liver: 0, sofa_cardiovascular: 0, sofa_cns: 0, sofa_renal: 0, rass: 0, cam_icu: "Negative", braden: "", vte_prophylaxis: "Enoxaparin given", bundle: {} });
  const sofaTotal = ["sofa_respiration","sofa_coagulation","sofa_liver","sofa_cardiovascular","sofa_cns","sofa_renal"].reduce((t, k) => t + num(scoreForm[k]), 0);
  const [orderForm, setOrderForm] = useState<any>({ order_type: "ABG / VBG", details: "", priority: "urgent", department: "Lab" });
  const [equipForm, setEquipForm] = useState<any>({ equipment_type: "Ventilator", name: "", serial: "", status: "free", location: "Adult ICU", notes: "" });
  const [rosterForm, setRosterForm] = useState<any>({ staff_name: "", role: "ICU Nurse", unit: "adult_icu", shift: "Morning (7am–7pm)", duty_date: todayStr, bed_assignment: "" });

  useEffect(() => {
    if (!sel?.encounter_id) { setRxList([]); setDiagList([]); return; }
    (async () => {
      try {
        const [rx, dg] = await Promise.all([
          (supabase as any).from("hospital_prescriptions").select("*").eq("encounter_id", sel.encounter_id).order("created_at", { ascending: false }).limit(50),
          (supabase as any).from("hospital_diagnostic_orders").select("*").eq("encounter_id", sel.encounter_id).order("created_at", { ascending: false }).limit(50),
        ]);
        setRxList(rx?.data || []); setDiagList(dg?.data || []);
      } catch { setRxList([]); setDiagList([]); }
    })();
  }, [selId]);

  const tabs = [
    ["dashboard", "🚨 Bed Board"], ["patients", `🛏 Patients (${kpi.occ})`], ["admit", "➕ Admit to ICU"],
    ["chart", "📈 Observation Chart"], ["ventilator", "🫁 Ventilator + ABG"], ["infusions", "💉 Infusions / Fluids / Lines"],
    ["rounds", "🩺 Rounds + Scores"], ["orders", "🧪 Orders"], ["equipment", "🔧 Equipment"],
    ["roster", "👩‍⚕️ Staff Roster"], ["outcomes", "🚪 Transfers + Outcomes"], ["reports", "📊 Reports"],
  ];
  const openPatient = (adm: any, goTab = "chart") => { setSelId(adm.id); setTab(goTab); };

  return (
    <HospitalPortalShell ctx={ctx} title="Intensive Care Unit" description="Critical care — ICU, HDU, PICU, NICU, CCU, Neuro, Burns and Isolation units."
      allowed={["hospital_admin", "platform_admin", "doctor", "nurse", "icu_nurse", "cashier", "reception_cashier", "billing_officer", "receptionist", "front_desk", "hospital_staff", "nhis_officer", "hospital_it"]}>
      <div className="w-full bg-[#FFF7F7] rounded-2xl p-2 sm:p-3">
        {/* Header */}
        <div className="bg-[#7F1D1D] rounded-2xl px-4 py-4 text-white">
          <div className="flex flex-wrap justify-between gap-3 items-center">
            <div>
              <div className="text-[11px] font-black uppercase tracking-widest text-[#FECACA]"><HeartPulse className="inline w-4 h-4 mr-1" />{ctx.hospital?.name || "Hospital"} • Critical Care Department</div>
              <h1 className="text-2xl font-black mt-1">🚨 Intensive Care Unit</h1>
              <p className="text-xs text-[#FEE2E2] mt-1">Adult ICU • HDU • PICU • NICU • CCU • Neuro • Burns • Isolation — {kpi.occ}/{kpi.total} beds occupied ({kpi.pct}%)</p>
            </div>
            <div className="flex gap-2 flex-wrap">
              <div className="relative"><Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search patient, MRN, bed…" className="pl-9 pr-3 py-2 rounded-full text-xs w-56 text-[#0F2A44] outline-none" /></div>
              <button onClick={load} className="bg-white text-[#7F1D1D] px-4 py-2 rounded-full text-xs font-black flex items-center gap-1"><RefreshCw className="w-3.5 h-3.5" /> Sync</button>
              <button onClick={() => setTab("admit")} className="bg-[#F59E0B] text-white px-4 py-2 rounded-full text-xs font-black flex items-center gap-1"><Plus className="w-3.5 h-3.5" /> Admit to ICU</button>
            </div>
          </div>
          <div className="flex gap-1.5 mt-4 overflow-x-auto pb-1">
            {tabs.map(([id, label]) => (
              <button key={id} onClick={() => setTab(id)} className={`shrink-0 px-3.5 py-2 rounded-full text-xs font-black border ${tab === id ? "bg-white text-[#7F1D1D] border-white" : "bg-[#991B1B] text-white border-[#B91C1C]"}`}>{label}</button>
            ))}
          </div>
        </div>

        {sqlMissing && (
          <div className="bg-[#FEF3C7] border-2 border-[#F59E0B] rounded-2xl p-4 mt-3 text-xs text-[#92400E]">
            <b>⚠ ICU tables not found in Supabase yet.</b> Open Supabase → SQL Editor → New query → paste all of <b>hospital-icu.sql</b> → Run.
            The bed board below still shows, but admissions and charts will only save after the SQL runs.
          </div>
        )}
        {loading && <div className="bg-white rounded-2xl border p-8 text-center text-sm text-gray-500 mt-3">Loading ICU units, beds and patients…</div>}

        {/* Selected patient banner */}
        {sel && tab !== "dashboard" && tab !== "admit" && (
          <div className="rounded-2xl border-2 p-3.5 mt-3 flex flex-wrap justify-between gap-2 items-center" style={{ background: unitOf(sel.unit).bg, borderColor: unitOf(sel.unit).color }}>
            <div className="text-xs">
              <span className="font-black text-[#0F2A44] text-sm">{unitOf(sel.unit).icon} {selPat?.full_name || "Patient"}</span>
              <span className="ml-2 font-bold" style={{ color: unitOf(sel.unit).color }}>{unitOf(sel.unit).name} • Bed {sel.bed_label}</span>
              <span className="ml-2 px-2 py-0.5 rounded-full font-black" style={{ background: acuityOf(sel.acuity).bg, color: acuityOf(sel.acuity).color }}>{acuityOf(sel.acuity).label}</span>
              {sel.ventilated && <span className="ml-1 bg-[#0056D2] text-white px-2 py-0.5 rounded-full font-black">🫁 VENTILATED</span>}
              {sel.isolation_type && sel.isolation_type !== "None" && <span className="ml-1 bg-[#475569] text-white px-2 py-0.5 rounded-full font-black">😷 {sel.isolation_type}</span>}
              <div className="text-gray-600 mt-1">MRN {selPat?.mrn || "—"} • {ageOf(selPat?.date_of_birth)} • {selPat?.gender || "—"} • {sel.diagnosis || sel.indication || "—"} • Day {daysSince(sel.admitted_at) + 1} in ICU ({hoursSince(sel.admitted_at)}h) • Consultant: {sel.consultant || "—"} • {sel.code_status || "Full Code"}</div>
            </div>
            <button onClick={() => setSelId(null)} className="bg-white border rounded-full px-3 py-1.5 text-xs font-bold flex items-center gap-1"><X className="w-3.5 h-3.5" /> Close patient</button>
          </div>
        )}

        {tab === "dashboard" && (<>
          <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-8 gap-2.5 mt-3">
            <KPI icon="🛏" label="Occupied" value={`${kpi.occ}/${kpi.total}`} sub={`${kpi.pct}% occupancy`} color="#DC2626" bg="#FEF2F2" onClick={() => setTab("patients")} />
            <KPI icon="✅" label="Free Beds" value={kpi.free} sub="Ready to admit" color="#059669" bg="#ECFDF5" onClick={() => setTab("admit")} />
            <KPI icon="🫁" label="Ventilated" value={kpi.vent} sub="On ventilator / NIV" color="#0056D2" bg="#EFF6FF" onClick={() => setTab("ventilator")} />
            <KPI icon="🔴" label="Critical" value={kpi.crit} sub="Highest acuity" color="#991B1B" bg="#FEE2E2" onClick={() => setTab("patients")} />
            <KPI icon="⚠" label="NEWS2 ≥ 7" value={kpi.newsHigh} sub="Emergency response" color="#EA580C" bg="#FFF7ED" onClick={() => setTab("chart")} />
            <KPI icon="😷" label="Isolation" value={kpi.iso} sub="Infection control" color="#475569" bg="#F1F5F9" onClick={() => setTab("patients")} />
            <KPI icon="➕" label="Admitted Today" value={kpi.admToday} sub={fmtD(todayStr)} color="#7C3AED" bg="#F5F3FF" onClick={() => setTab("admit")} />
            <KPI icon="🕊" label="Deaths Today" value={kpi.deathsToday} sub="Mortality register" color="#334155" bg="#E2E8F0" onClick={() => setTab("outcomes")} />
          </div>
          {UNITS.map(u => {
            const beds = bedBoard.filter(b => b.unit === u.id);
            const occ = beds.filter(b => b.status === "occupied").length;
            return (
              <Section key={u.id} title={`${u.icon} ${u.name} — ${occ}/${u.beds} occupied`} color={u.color}
                right={<span className="text-[11px] text-gray-500 font-bold">{u.hint}</span>}>
                <div className="h-2.5 rounded-full bg-[#E2E8F0] overflow-hidden"><div className="h-full rounded-full" style={{ width: `${u.beds ? occ / u.beds * 100 : 0}%`, background: u.color }} /></div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-8 gap-2 mt-3">
                  {beds.map(b => {
                    const o = b.adm ? latestObs(b.adm.id) : null;
                    const n = o ? news2(o) : null;
                    return (
                      <div key={b.label} className="rounded-xl border-2 p-2.5 text-xs" style={{
                        borderColor: b.status === "occupied" ? u.color : b.status === "free" ? "#A7F3D0" : "#FDE68A",
                        background: b.status === "occupied" ? u.bg : b.status === "free" ? "#ECFDF5" : "#FFFBEB",
                      }}>
                        <div className="flex justify-between items-center"><b className="text-[#0F2A44]">Bed {b.bedNumber} <span className="text-gray-500 font-bold">• {b.label}</span></b>
                          <span className="px-1.5 py-0.5 rounded-full text-[10px] font-black text-white" style={{ background: b.status === "occupied" ? u.color : b.status === "free" ? "#059669" : "#D97706" }}>{b.status.toUpperCase()}</span></div>
                        {b.adm ? (<>
                          <button onClick={() => openPatient(b.adm)} className="text-left w-full mt-1.5">
                            <div className="font-black text-[#0F2A44] leading-tight">{b.pat?.full_name || "Patient"}</div>
                            <div className="text-gray-600">{b.pat?.mrn || ""} • {ageOf(b.pat?.date_of_birth)}</div>
                            <div className="mt-1 flex flex-wrap gap-1">
                              <span className="px-1.5 py-0.5 rounded-full font-black text-[10px]" style={{ background: acuityOf(b.adm.acuity).bg, color: acuityOf(b.adm.acuity).color }}>{acuityOf(b.adm.acuity).label}</span>
                              {b.adm.ventilated && <span className="bg-[#0056D2] text-white px-1.5 py-0.5 rounded-full font-black text-[10px]">🫁 VENT</span>}
                              {n && <span className="px-1.5 py-0.5 rounded-full font-black text-[10px]" style={{ background: n.bg, color: n.color }}>NEWS2 {n.score}</span>}
                            </div>
                            {o && <div className="text-gray-600 mt-1">HR {o.pulse_bpm ?? "—"} • SpO₂ {o.spo2_percent ?? "—"}% • BP {o.systolic_bp ?? "—"}/{o.diastolic_bp ?? "—"}</div>}
                            <div className="text-gray-500">Day {daysSince(b.adm.admitted_at) + 1} • {b.adm.diagnosis || b.adm.indication || ""}</div>
                          </button>
                        </>) : (<>
                          <div className="text-gray-500 mt-1.5">{b.status === "free" ? "✅ Available — ready for admission" : b.status === "cleaning" ? "🧹 Cleaning — still selectable" : b.status === "maintenance" ? "🔧 Maintenance — still selectable" : "📌 Reserved — still selectable"}</div>
                          <div className="flex gap-1 mt-2 flex-wrap">
                            {<button onClick={() => { setAdmit({ ...admit, unit: u.id, bed_label: b.label }); setTab("admit"); }} className="bg-[#059669] text-white px-2 py-1 rounded-full font-black text-[10px]">ADMIT HERE</button>}
                            {b.status !== "free" && <button onClick={() => setBedStatus(b, "free")} className="bg-white border border-[#059669] text-[#059669] px-2 py-1 rounded-full font-black text-[10px]">MARK FREE</button>}
                            {b.status === "free" && <button onClick={() => setBedStatus(b, "maintenance")} className="bg-white border px-2 py-1 rounded-full font-bold text-[10px]">Maintenance</button>}
                            {b.status === "free" && <button onClick={() => setBedStatus(b, "reserved")} className="bg-white border px-2 py-1 rounded-full font-bold text-[10px]">Reserve</button>}
                          </div>
                        </>)}
                      </div>
                    );
                  })}
                </div>
              </Section>
            );
          })}
        </>)}

        {tab === "patients" && (
          <Section title={`🛏 ICU Patients — ${filteredPatients.length} in unit`} color="#DC2626"
            right={<div className="flex gap-1 flex-wrap">{["ALL", ...UNITS.map(u => u.id)].map(id => (
              <button key={id} onClick={() => setUnitFilter(id)} className={`px-2.5 py-1.5 rounded-full text-[11px] font-black border ${unitFilter === id ? "bg-[#DC2626] text-white border-[#DC2626]" : "bg-white"}`}>{id === "ALL" ? "All Units" : unitOf(id).short}</button>))}</div>}>
            {filteredPatients.length === 0 && <p className="text-xs text-gray-500">No patient in this unit yet. Use <b>Admit to ICU</b> to bring a patient from Emergency, Theatre or Ward.</p>}
            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-2.5">
              {filteredPatients.map((a: any) => {
                const p = patMap[a.hospital_patient_id]; const o = latestObs(a.id); const n = o ? news2(o) : null; const u = unitOf(a.unit);
                return (
                  <div key={a.id} className="rounded-2xl border-2 p-3.5 text-xs" style={{ borderColor: u.color, background: u.bg }}>
                    <div className="flex justify-between gap-2"><b className="text-sm text-[#0F2A44]">{p?.full_name || "Patient"}</b>
                      <span className="px-2 py-0.5 rounded-full font-black h-fit" style={{ background: acuityOf(a.acuity).bg, color: acuityOf(a.acuity).color }}>{acuityOf(a.acuity).label}</span></div>
                    <div className="text-gray-600 mt-1">{u.icon} {u.name} • Bed <b>{a.bed_label}</b> • MRN {p?.mrn || "—"} • {ageOf(p?.date_of_birth)} • {p?.gender || "—"}</div>
                    <div className="mt-1"><b>Diagnosis:</b> {a.diagnosis || "—"}<br /><b>Indication:</b> {a.indication || "—"}<br /><b>From:</b> {a.source || "—"} • <b>Consultant:</b> {a.consultant || "—"} • Day {daysSince(a.admitted_at) + 1}</div>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {a.ventilated && <span className="bg-[#0056D2] text-white px-2 py-0.5 rounded-full font-black">🫁 VENTILATED</span>}
                      {activeInf(a.id).length > 0 && <span className="bg-[#7C3AED] text-white px-2 py-0.5 rounded-full font-black">💉 {activeInf(a.id).length} INFUSION(S)</span>}
                      {n && <span className="px-2 py-0.5 rounded-full font-black" style={{ background: n.bg, color: n.color }}>NEWS2 {n.score} — {n.band}</span>}
                      {o?.gcs_total !== null && o?.gcs_total !== undefined && <span className="bg-white border px-2 py-0.5 rounded-full font-black">GCS {o.gcs_total}/15</span>}
                    </div>
                    {o ? <div className="grid grid-cols-4 gap-1 mt-2 text-center">
                      {[["HR", o.pulse_bpm], ["SpO₂", o.spo2_percent ? o.spo2_percent + "%" : null], ["BP", o.systolic_bp ? `${o.systolic_bp}/${o.diastolic_bp || "—"}` : null], ["RR", o.respiratory_rate]].map(([k, v]: any) => (
                        <div key={k} className="bg-white rounded-lg border py-1.5"><div className="text-[10px] font-black text-gray-500">{k}</div><div className="font-black text-[#0F2A44]">{v ?? "—"}</div></div>))}
                    </div> : <div className="bg-[#FEF3C7] border border-[#FDE68A] rounded-lg p-2 mt-2 font-bold text-[#92400E]">⚠ No observation charted yet</div>}
                    <div className="flex gap-1.5 mt-3 flex-wrap">
                      <button onClick={() => openPatient(a, "chart")} className="bg-[#DC2626] text-white px-3 py-1.5 rounded-full font-black">📈 Chart</button>
                      <button onClick={() => openPatient(a, "ventilator")} className="bg-[#0056D2] text-white px-3 py-1.5 rounded-full font-black">🫁 Vent</button>
                      <button onClick={() => openPatient(a, "rounds")} className="bg-[#059669] text-white px-3 py-1.5 rounded-full font-black">🩺 Round</button>
                      <button onClick={() => openPatient(a, "outcomes")} className="bg-white border px-3 py-1.5 rounded-full font-black">🚪 Transfer</button>
                    </div>
                  </div>
                );
              })}
            </div>
          </Section>
        )}

        {tab === "admit" && (<>
          <Section title="➕ Admit / Refer Patient to ICU" color="#059669">
            <div className="grid lg:grid-cols-2 gap-4">
              <div>
                <F label="1. Search patient by name, MRN or phone (min 2 letters)">
                  <input value={patSearch} onChange={e => setPatSearch(e.target.value)} placeholder="e.g. Adaeze, VH/000123…" className={inp} /></F>
                <div className="space-y-1.5 mt-2 max-h-64 overflow-y-auto">
                  {patResults.map((p: any) => (
                    <button key={p.id} onClick={() => {
                      const enc = Object.values(encMap).find((e: any) => e.hospital_patient_id === p.id && !["billing", "deceased", "discharged"].includes(String(e.stage || "")));
                      setAdmit({ ...admit, patient_id: p.id, encounter_id: enc?.id || "", diagnosis: admit.diagnosis || enc?.diagnosis || "" });
                    }} className={`w-full text-left border rounded-xl p-2.5 text-xs ${admit.patient_id === p.id ? "border-[#059669] bg-[#ECFDF5] border-2" : "bg-white"}`}>
                      <b>{p.full_name}</b> • {p.mrn || "—"} • {ageOf(p.date_of_birth)} • {p.gender || "—"}<br />
                      <span className="text-gray-500">{p.phone || ""} • {p.payer_type || "private"} {p.hmo_name || p.hmo_provider || ""}</span>
                    </button>))}
                  {patSearch.trim().length >= 2 && patResults.length === 0 && <p className="text-xs text-gray-500">No patient found. Register the patient first at Reception / NHIA Desk, then come back here.</p>}
                </div>
                <div className="mt-4">
                  <div className="text-xs font-black text-[#7C3AED]">Or pick from Ward / Admissions waiting list ({waiting.length})</div>
                  <div className="space-y-1.5 mt-2 max-h-56 overflow-y-auto">
                    {waiting.slice(0, 30).map((w: any) => {
                      const pid = w.hospital_patient_id || w.patient_id; const p = patMap[pid];
                      return (<button key={w.id} onClick={() => setAdmit({ ...admit, patient_id: pid, encounter_id: w.encounter_id || "", admission_id: w.id, diagnosis: w.diagnosis || w.reason || admit.diagnosis, source: w.ward_name || w.ward_type || "General Ward" })}
                        className={`w-full text-left border rounded-xl p-2.5 text-xs ${admit.admission_id === w.id ? "border-[#7C3AED] bg-[#F5F3FF] border-2" : "bg-white"}`}>
                        <b>{p?.full_name || "Patient"}</b> • {w.ward_name || w.ward_type || "Ward"} Bed {w.bed_number || w.bed || "—"}<br />
                        <span className="text-gray-500">{w.diagnosis || w.admission_reason || w.reason || ""} • {w.status}</span>
                      </button>);
                    })}
                    {waiting.length === 0 && <p className="text-xs text-gray-500">No ward admission waiting.</p>}
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <F label="2. ICU Unit"><select value={admit.unit} onChange={e => setAdmit({ ...admit, unit: e.target.value, bed_label: "" })} className={inp}>
                  {UNITS.map(u => <option key={u.id} value={u.id}>{u.icon} {u.name} — Beds {u.bedStart}–{u.bedStart + u.beds - 1}</option>)}</select></F>
                <F label={`3. Bed — all ${bedBoard.length} beds, ${freeBeds.length} available`}><select value={admit.bed_label} onChange={e => { const b = bedBoard.find(x => x.label === e.target.value); setAdmit({ ...admit, bed_label: e.target.value, unit: b ? b.unit : admit.unit }); }} className={inp}>
                  <option value="">— Select any bed —</option>
                  {UNITS.map(u => (<optgroup key={u.id} label={`${u.icon} ${u.name} — Beds ${u.bedStart}–${u.bedStart + u.beds - 1}`}>
                    {bedBoard.filter(b => b.unit === u.id).map(b => <option key={b.label} value={b.label}>Bed {b.bedNumber} • {b.label} — {bedStatusText(b)}</option>)}
                  </optgroup>))}
                </select></F>
                <F label="Source / Referred From"><select value={admit.source} onChange={e => setAdmit({ ...admit, source: e.target.value })} className={inp}>
                  {SOURCES.map(s => <option key={s}>{s}</option>)}</select></F>
                <F label="Acuity"><select value={admit.acuity} onChange={e => setAdmit({ ...admit, acuity: e.target.value })} className={inp}>
                  {ACUITY.map(a => <option key={a.id} value={a.id}>{a.label}</option>)}</select></F>
                <div className="col-span-2"><F label="Indication for ICU (why ICU?)"><input value={admit.indication} onChange={e => setAdmit({ ...admit, indication: e.target.value })} placeholder="e.g. Respiratory failure, septic shock, post-op ventilation" className={inp} /></F></div>
                <div className="col-span-2"><F label="Working Diagnosis"><input value={admit.diagnosis} onChange={e => setAdmit({ ...admit, diagnosis: e.target.value })} placeholder="e.g. Severe pneumonia with ARDS" className={inp} /></F></div>
                <F label="ICU Consultant / Intensivist"><input value={admit.consultant} onChange={e => setAdmit({ ...admit, consultant: e.target.value })} className={inp} /></F>
                <F label="Referring Doctor"><input value={admit.referring_doctor} onChange={e => setAdmit({ ...admit, referring_doctor: e.target.value })} className={inp} /></F>
                <F label="Code Status"><select value={admit.code_status} onChange={e => setAdmit({ ...admit, code_status: e.target.value })} className={inp}>
                  {["Full Code", "DNAR — Do Not Resuscitate", "Limited Escalation", "For Ward-Based Ceiling"].map(s => <option key={s}>{s}</option>)}</select></F>
                <F label="Isolation"><select value={admit.isolation_type} onChange={e => setAdmit({ ...admit, isolation_type: e.target.value })} className={inp}>
                  {["None", "Contact", "Droplet", "Airborne", "Protective / Neutropenic"].map(s => <option key={s}>{s}</option>)}</select></F>
                <label className="flex items-center gap-2 text-xs font-bold col-span-2 bg-[#EFF6FF] border border-[#BFDBFE] rounded-xl px-3 py-2.5">
                  <input type="checkbox" checked={!!admit.ventilated} onChange={e => setAdmit({ ...admit, ventilated: e.target.checked })} /> 🫁 Patient is ventilated / on NIV on arrival</label>
                <div className="col-span-2"><F label="Admission Notes"><textarea value={admit.notes} onChange={e => setAdmit({ ...admit, notes: e.target.value })} rows={2} className={inp} /></F></div>
                <button disabled={busy === "admit"} onClick={admitToIcu} className="col-span-2 bg-[#059669] text-white py-3 rounded-full font-black text-sm disabled:opacity-50">
                  {busy === "admit" ? "ADMITTING…" : `✓ ADMIT TO ${unitOf(admit.unit).name.toUpperCase()}${admit.bed_label ? " • BED " + admit.bed_label : ""}`}</button>
                <p className="col-span-2 text-[11px] text-gray-500">This sets the encounter stage to <b>icu</b> and mirrors the ward admission to <b>{unitOf(admit.unit).name}</b>, so Doctor, Admissions and Billing all stay in sync.</p>
              </div>
            </div>
          </Section>
        </>)}

        {(tab === "chart" || tab === "ventilator" || tab === "infusions" || tab === "rounds" || tab === "orders" || tab === "outcomes") && !sel && (
          <Section title="Select an ICU patient first" color="#DC2626">
            <p className="text-xs text-gray-500 mb-3">Pick a patient from the bed board:</p>
            <div className="flex gap-2 flex-wrap">{icuAdm.map((a: any) => (
              <button key={a.id} onClick={() => setSelId(a.id)} className="border-2 rounded-full px-3.5 py-2 text-xs font-black" style={{ borderColor: unitOf(a.unit).color, background: unitOf(a.unit).bg }}>
                {unitOf(a.unit).icon} {a.bed_label} — {patMap[a.hospital_patient_id]?.full_name || "Patient"}</button>))}
              {icuAdm.length === 0 && <span className="text-xs text-gray-500">No patient in ICU yet.</span>}</div>
          </Section>
        )}

        {tab === "chart" && sel && (<>
          <Section title="📈 Hourly Observation Chart — NEWS2 + GCS auto-calculated" color="#DC2626"
            right={<span className="px-3 py-1.5 rounded-full text-xs font-black" style={{ background: obsNews.bg, color: obsNews.color }}>NEWS2 {obsNews.score} — {obsNews.band} • GCS {obsGcs}/15{obsMap ? ` • MAP ${obsMap}` : ""}</span>}>
            <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-6 gap-2.5">
              {[["pulse_bpm", "Heart Rate (bpm)"], ["systolic_bp", "Systolic BP"], ["diastolic_bp", "Diastolic BP"], ["respiratory_rate", "Respiratory Rate"], ["spo2_percent", "SpO₂ %"], ["temperature_c", "Temp °C"],
                ["glucose_mmol", "Glucose mmol/L"], ["pain_score", "Pain Score 0–10"], ["urine_output_ml", "Urine Output mL/hr"], ["fio2_percent", "FiO₂ % (if on O₂)"]].map(([k, label]) => (
                <F key={k} label={label}><input type="number" step="any" value={obsForm[k]} onChange={e => setObsForm({ ...obsForm, [k]: e.target.value })} className={inp} /></F>))}
              <F label="Consciousness (AVPU)"><select value={obsForm.consciousness} onChange={e => setObsForm({ ...obsForm, consciousness: e.target.value })} className={inp}>
                {["Alert", "Confusion (new)", "Voice", "Pain", "Unresponsive"].map(s => <option key={s}>{s}</option>)}</select></F>
              <F label="Oxygen Device"><select value={obsForm.oxygen_device} onChange={e => setObsForm({ ...obsForm, oxygen_device: e.target.value })} className={inp}>
                {["Room Air", "Nasal Cannula", "Face Mask", "Non-Rebreather", "HFNC", "BiPAP / NIV", "Ventilator"].map(s => <option key={s}>{s}</option>)}</select></F>
              <F label="GCS Eye (1–4)"><select value={obsForm.gcs_eye} onChange={e => setObsForm({ ...obsForm, gcs_eye: num(e.target.value) })} className={inp}>{[4,3,2,1].map(n => <option key={n} value={n}>{n}</option>)}</select></F>
              <F label="GCS Verbal (1–5)"><select value={obsForm.gcs_verbal} onChange={e => setObsForm({ ...obsForm, gcs_verbal: num(e.target.value) })} className={inp}>{[5,4,3,2,1].map(n => <option key={n} value={n}>{n}</option>)}</select></F>
              <F label="GCS Motor (1–6)"><select value={obsForm.gcs_motor} onChange={e => setObsForm({ ...obsForm, gcs_motor: num(e.target.value) })} className={inp}>{[6,5,4,3,2,1].map(n => <option key={n} value={n}>{n}</option>)}</select></F>
              <F label="Pupils"><select value={obsForm.pupils} onChange={e => setObsForm({ ...obsForm, pupils: e.target.value })} className={inp}>
                {["Equal + Reactive", "Equal, Sluggish", "Unequal", "Pinpoint", "Dilated", "Fixed / Non-Reactive"].map(s => <option key={s}>{s}</option>)}</select></F>
              <label className="flex items-center gap-2 text-xs font-bold bg-[#EFF6FF] border border-[#BFDBFE] rounded-xl px-3 py-2.5">
                <input type="checkbox" checked={!!obsForm.on_oxygen} onChange={e => setObsForm({ ...obsForm, on_oxygen: e.target.checked })} /> On supplemental oxygen (+2 NEWS2)</label>
              <div className="md:col-span-2"><F label="Notes"><input value={obsForm.notes} onChange={e => setObsForm({ ...obsForm, notes: e.target.value })} className={inp} /></F></div>
            </div>
            <button onClick={saveObs} className="bg-[#DC2626] text-white px-6 py-2.5 rounded-full font-black text-xs mt-3">✓ CHART OBSERVATION (also mirrors to Doctor / Nurse vitals)</button>
          </Section>
          <Section title={`Observation Trend — ${obs.filter((x: any) => x.icu_admission_id === sel.id).length} charted`} color="#0F2A44">
            <div className="overflow-x-auto"><table className="w-full text-[11px] min-w-[980px]">
              <thead><tr className="bg-[#F1F5F9] text-left">{["Time", "HR", "BP (MAP)", "RR", "SpO₂", "Temp", "Glucose", "Urine", "GCS", "NEWS2", "By"].map(h => <th key={h} className="p-2">{h}</th>)}</tr></thead>
              <tbody>{obs.filter((x: any) => x.icu_admission_id === sel.id).slice(0, 48).map((o: any) => { const n = news2(o); return (
                <tr key={o.id} className="border-t"><td className="p-2 font-bold">{fmtDT(o.created_at)}</td><td className="p-2">{o.pulse_bpm ?? "—"}</td>
                  <td className="p-2">{o.systolic_bp ?? "—"}/{o.diastolic_bp ?? "—"} ({o.map_mmhg ?? "—"})</td><td className="p-2">{o.respiratory_rate ?? "—"}</td>
                  <td className="p-2">{o.spo2_percent ?? "—"}%</td><td className="p-2">{o.temperature_c ?? "—"}</td><td className="p-2">{o.glucose_mmol ?? "—"}</td>
                  <td className="p-2">{o.urine_output_ml ?? "—"} mL</td><td className="p-2 font-black">{o.gcs_total ?? "—"}/15</td>
                  <td className="p-2"><span className="px-2 py-0.5 rounded-full font-black" style={{ background: n.bg, color: n.color }}>{o.news2_score ?? n.score}</span></td>
                  <td className="p-2 text-gray-500">{o.created_by_name || "—"}</td></tr>); })}
              </tbody></table></div>
          </Section>
        </>)}

        {tab === "ventilator" && sel && (<>
          <Section title="🫁 Ventilator Settings + Arterial Blood Gas" color="#0056D2"
            right={pfRatio ? <span className={`px-3 py-1.5 rounded-full text-xs font-black ${pfRatio < 100 ? "bg-[#FEE2E2] text-[#991B1B]" : pfRatio < 200 ? "bg-[#FFEDD5] text-[#9A3412]" : pfRatio < 300 ? "bg-[#FEF3C7] text-[#92400E]" : "bg-[#D1FAE5] text-[#065F46]"}`}>P/F Ratio {pfRatio} {pfRatio < 100 ? "— Severe ARDS" : pfRatio < 200 ? "— Moderate ARDS" : pfRatio < 300 ? "— Mild ARDS" : "— Normal"}</span> : null}>
            <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-6 gap-2.5">
              <F label="Mode"><select value={ventForm.mode} onChange={e => setVentForm({ ...ventForm, mode: e.target.value })} className={inp}>{VENT_MODES.map(m => <option key={m}>{m}</option>)}</select></F>
              {[["fio2_percent", "FiO₂ %"], ["peep_cmh2o", "PEEP cmH₂O"], ["tidal_volume_ml", "Tidal Volume mL"], ["set_rate", "Set Rate /min"], ["plateau_pressure", "Plateau Pressure"], ["spo2_percent", "SpO₂ %"], ["etco2_mmhg", "EtCO₂ mmHg"]].map(([k, label]) => (
                <F key={k} label={label}><input type="number" step="any" value={ventForm[k]} onChange={e => setVentForm({ ...ventForm, [k]: e.target.value })} className={inp} /></F>))}
            </div>
            <div className="text-xs font-black text-[#7C3AED] mt-4 mb-2">🧪 ABG</div>
            <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-7 gap-2.5">
              {[["ph", "pH"], ["paco2_mmhg", "PaCO₂ mmHg"], ["pao2_mmhg", "PaO₂ mmHg"], ["hco3_mmol", "HCO₃ mmol/L"], ["lactate_mmol", "Lactate mmol/L"], ["base_excess", "Base Excess"]].map(([k, label]) => (
                <F key={k} label={label}><input type="number" step="any" value={ventForm[k]} onChange={e => setVentForm({ ...ventForm, [k]: e.target.value })} className={inp} /></F>))}
              <F label="Notes"><input value={ventForm.notes} onChange={e => setVentForm({ ...ventForm, notes: e.target.value })} className={inp} /></F>
            </div>
            <button onClick={saveVent} className="bg-[#0056D2] text-white px-6 py-2.5 rounded-full font-black text-xs mt-3">✓ CHART VENTILATOR + ABG</button>
          </Section>
          <Section title="Ventilator / ABG Trend" color="#0F2A44">
            <div className="overflow-x-auto"><table className="w-full text-[11px] min-w-[900px]">
              <thead><tr className="bg-[#EFF6FF] text-left">{["Time", "Mode", "FiO₂", "PEEP", "Vt", "Rate", "SpO₂", "pH", "PaCO₂", "PaO₂", "HCO₃", "Lactate", "P/F"].map(h => <th key={h} className="p-2">{h}</th>)}</tr></thead>
              <tbody>{vents.filter((x: any) => x.icu_admission_id === sel.id).slice(0, 48).map((v: any) => (
                <tr key={v.id} className="border-t"><td className="p-2 font-bold">{fmtDT(v.created_at)}</td><td className="p-2">{v.mode}</td><td className="p-2">{v.fio2_percent ?? "—"}%</td>
                  <td className="p-2">{v.peep_cmh2o ?? "—"}</td><td className="p-2">{v.tidal_volume_ml ?? "—"}</td><td className="p-2">{v.set_rate ?? "—"}</td><td className="p-2">{v.spo2_percent ?? "—"}%</td>
                  <td className="p-2">{v.ph ?? "—"}</td><td className="p-2">{v.paco2_mmhg ?? "—"}</td><td className="p-2">{v.pao2_mmhg ?? "—"}</td><td className="p-2">{v.hco3_mmol ?? "—"}</td>
                  <td className="p-2">{v.lactate_mmol ?? "—"}</td><td className="p-2 font-black">{v.pf_ratio ?? "—"}</td></tr>))}
              </tbody></table></div>
            {vents.filter((x: any) => x.icu_admission_id === sel.id).length === 0 && <p className="text-xs text-gray-500 mt-2">No ventilator chart yet for this patient.</p>}
          </Section>
        </>)}

        {tab === "infusions" && sel && (<>
          <div className="grid lg:grid-cols-3 gap-3">
            <Section title="💉 Infusions / Inotropes / Sedation" color="#7C3AED">
              <div className="grid grid-cols-2 gap-2.5">
                <F label="Drug"><select value={infForm.drug} onChange={e => setInfForm({ ...infForm, drug: e.target.value })} className={inp}>{INFUSIONS.map(d => <option key={d}>{d}</option>)}</select></F>
                <F label="Route"><select value={infForm.route} onChange={e => setInfForm({ ...infForm, route: e.target.value })} className={inp}>{["CVC", "Peripheral IV", "Arterial Line"].map(s => <option key={s}>{s}</option>)}</select></F>
                <F label="Dose"><input value={infForm.dose} onChange={e => setInfForm({ ...infForm, dose: e.target.value })} placeholder="e.g. 0.08" className={inp} /></F>
                <F label="Dose Unit"><select value={infForm.dose_unit} onChange={e => setInfForm({ ...infForm, dose_unit: e.target.value })} className={inp}>
                  {["mcg/kg/min", "mcg/min", "mg/hr", "units/hr", "mcg/kg/hr", "mL/hr"].map(s => <option key={s}>{s}</option>)}</select></F>
                <F label="Rate mL/hr"><input type="number" step="any" value={infForm.rate_ml_hr} onChange={e => setInfForm({ ...infForm, rate_ml_hr: e.target.value })} className={inp} /></F>
                <F label="Concentration"><input value={infForm.concentration} onChange={e => setInfForm({ ...infForm, concentration: e.target.value })} placeholder="e.g. 4mg in 50mL" className={inp} /></F>
              </div>
              <button onClick={() => insertRow("hospital_icu_infusions", { icu_admission_id: sel.id, hospital_patient_id: sel.hospital_patient_id, ...infForm, rate_ml_hr: nn(infForm.rate_ml_hr), status: "running", started_at: new Date().toISOString() }, `${infForm.drug} infusion started`)}
                className="bg-[#7C3AED] text-white px-5 py-2.5 rounded-full font-black text-xs mt-3">▶ START INFUSION</button>
              <div className="space-y-2 mt-3">
                {infusions.filter((x: any) => x.icu_admission_id === sel.id).slice(0, 20).map((x: any) => (
                  <div key={x.id} className={`border rounded-xl p-2.5 text-xs flex justify-between gap-2 ${x.status === "running" ? "bg-[#F5F3FF] border-[#DDD6FE]" : "bg-[#F8FAFC] text-gray-500"}`}>
                    <div><b>{x.drug}</b> {x.dose} {x.dose_unit} • {x.rate_ml_hr ?? "—"} mL/hr • {x.route}<br /><span className="text-gray-500">{x.concentration || ""} • {fmtDT(x.started_at || x.created_at)} • {x.status.toUpperCase()}</span></div>
                    {x.status === "running" && <button onClick={() => updateRow("hospital_icu_infusions", x.id, { status: "stopped", stopped_at: new Date().toISOString() }, `${x.drug} stopped`)} className="bg-[#DC2626] text-white px-2.5 py-1 rounded-full font-black h-fit">STOP</button>}
                  </div>))}
              </div>
            </Section>
            <Section title="💧 Fluid Balance" color="#0056D2">
              <div className="grid grid-cols-2 gap-2.5">
                <F label="Input Type"><select value={fluidForm.input_type} onChange={e => setFluidForm({ ...fluidForm, input_type: e.target.value })} className={inp}>
                  {["IV Crystalloid", "IV Colloid", "Blood / Blood Products", "NG Feed", "Oral", "Drug Infusions"].map(s => <option key={s}>{s}</option>)}</select></F>
                <F label="Input mL"><input type="number" value={fluidForm.input_ml} onChange={e => setFluidForm({ ...fluidForm, input_ml: e.target.value })} className={inp} /></F>
                <F label="Output Type"><select value={fluidForm.output_type} onChange={e => setFluidForm({ ...fluidForm, output_type: e.target.value })} className={inp}>
                  {["Urine", "NG Aspirate", "Drain", "Stool", "Vomit", "Blood Loss", "Dialysis UF"].map(s => <option key={s}>{s}</option>)}</select></F>
                <F label="Output mL"><input type="number" value={fluidForm.output_ml} onChange={e => setFluidForm({ ...fluidForm, output_ml: e.target.value })} className={inp} /></F>
              </div>
              <button onClick={() => insertRow("hospital_icu_fluid_balance", { icu_admission_id: sel.id, hospital_patient_id: sel.hospital_patient_id, ...fluidForm, input_ml: num(fluidForm.input_ml), output_ml: num(fluidForm.output_ml), balance_ml: num(fluidForm.input_ml) - num(fluidForm.output_ml) }, "Fluid balance charted")}
                className="bg-[#0056D2] text-white px-5 py-2.5 rounded-full font-black text-xs mt-3">✓ CHART FLUIDS</button>
              {(() => { const rows = fluids.filter((x: any) => x.icu_admission_id === sel.id);
                const tin = rows.reduce((t: number, x: any) => t + num(x.input_ml), 0), tout = rows.reduce((t: number, x: any) => t + num(x.output_ml), 0);
                return (<>
                  <div className="grid grid-cols-3 gap-2 mt-3 text-center text-xs">
                    <div className="bg-[#EFF6FF] border border-[#BFDBFE] rounded-xl py-2"><div className="font-black text-gray-500">TOTAL IN</div><div className="font-black text-[#0056D2]">{tin.toLocaleString()} mL</div></div>
                    <div className="bg-[#FEF2F2] border border-[#FECACA] rounded-xl py-2"><div className="font-black text-gray-500">TOTAL OUT</div><div className="font-black text-[#DC2626]">{tout.toLocaleString()} mL</div></div>
                    <div className={`border rounded-xl py-2 ${tin - tout > 0 ? "bg-[#FFFBEB] border-[#FDE68A]" : "bg-[#ECFDF5] border-[#A7F3D0]"}`}><div className="font-black text-gray-500">BALANCE</div><div className="font-black">{tin - tout > 0 ? "+" : ""}{(tin - tout).toLocaleString()} mL</div></div>
                  </div>
                  <div className="space-y-1.5 mt-3 max-h-64 overflow-y-auto">{rows.slice(0, 24).map((x: any) => (
                    <div key={x.id} className="border rounded-lg p-2 text-[11px] flex justify-between"><span>{fmtDT(x.created_at)} • {x.input_type} / {x.output_type}</span><b>+{num(x.input_ml)} / −{num(x.output_ml)} mL</b></div>))}</div>
                </>); })()}
            </Section>
            <Section title="🩹 Lines & Devices — infection watch" color="#EA580C">
              <div className="grid grid-cols-2 gap-2.5">
                <div className="col-span-2"><F label="Device"><select value={deviceForm.device} onChange={e => setDeviceForm({ ...deviceForm, device: e.target.value })} className={inp}>{DEVICES.map(d => <option key={d}>{d}</option>)}</select></F></div>
                <F label="Site"><input value={deviceForm.site} onChange={e => setDeviceForm({ ...deviceForm, site: e.target.value })} placeholder="e.g. Right IJV" className={inp} /></F>
                <F label="Size"><input value={deviceForm.size} onChange={e => setDeviceForm({ ...deviceForm, size: e.target.value })} placeholder="e.g. 7.5 / 16Fr" className={inp} /></F>
                <div className="col-span-2"><F label="Inserted By"><input value={deviceForm.inserted_by} onChange={e => setDeviceForm({ ...deviceForm, inserted_by: e.target.value })} className={inp} /></F></div>
              </div>
              <button onClick={() => insertRow("hospital_icu_devices", { icu_admission_id: sel.id, hospital_patient_id: sel.hospital_patient_id, ...deviceForm, status: "in_situ", inserted_at: new Date().toISOString() }, `${deviceForm.device} recorded`)}
                className="bg-[#EA580C] text-white px-5 py-2.5 rounded-full font-black text-xs mt-3">➕ RECORD DEVICE</button>
              <div className="space-y-2 mt-3">
                {devices.filter((x: any) => x.icu_admission_id === sel.id).map((x: any) => { const d = daysSince(x.inserted_at || x.created_at); return (
                  <div key={x.id} className={`border rounded-xl p-2.5 text-xs flex justify-between gap-2 ${x.status === "in_situ" && d >= 3 ? "bg-[#FEF2F2] border-[#FECACA]" : x.status === "in_situ" ? "bg-[#FFF7ED] border-[#FED7AA]" : "bg-[#F8FAFC] text-gray-500"}`}>
                    <div><b>{x.device}</b> {x.site} {x.size}<br /><span className="text-gray-500">Inserted {fmtDT(x.inserted_at || x.created_at)} • {x.status === "in_situ" ? `Day ${d + 1} in situ${d >= 3 ? " ⚠ review / change" : ""}` : "Removed"}</span></div>
                    {x.status === "in_situ" && <button onClick={() => updateRow("hospital_icu_devices", x.id, { status: "removed", removed_at: new Date().toISOString() }, `${x.device} removed`)} className="bg-white border px-2.5 py-1 rounded-full font-black h-fit">REMOVE</button>}
                  </div>); })}
              </div>
            </Section>
          </div>
        </>)}

        {tab === "rounds" && sel && (<>
          <div className="grid lg:grid-cols-2 gap-3">
            <Section title="🩺 Consultant Round / Daily Plan" color="#059669">
              <div className="grid grid-cols-2 gap-2.5">
                <F label="Note Type"><select value={noteForm.note_type} onChange={e => setNoteForm({ ...noteForm, note_type: e.target.value })} className={inp}>
                  {["Consultant Round", "Registrar Review", "Nurse Handover (SBAR)", "Family Update", "Procedure Note", "Escalation / Code Status"].map(s => <option key={s}>{s}</option>)}</select></F>
                <F label="Title"><input value={noteForm.title} onChange={e => setNoteForm({ ...noteForm, title: e.target.value })} placeholder="e.g. Day 3 round — improving" className={inp} /></F>
                <div className="col-span-2"><F label="Review / Findings"><textarea value={noteForm.body} onChange={e => setNoteForm({ ...noteForm, body: e.target.value })} rows={4} className={inp} /></F></div>
                <div className="col-span-2"><F label="Plan for Next 24 Hours"><textarea value={noteForm.plan} onChange={e => setNoteForm({ ...noteForm, plan: e.target.value })} rows={3} className={inp} /></F></div>
                <div className="col-span-2"><F label="Family Update Given"><input value={noteForm.family_update} onChange={e => setNoteForm({ ...noteForm, family_update: e.target.value })} placeholder="e.g. Wife updated at 14:00, understands plan" className={inp} /></F></div>
              </div>
              <button onClick={async () => { if (await insertRow("hospital_icu_notes", { icu_admission_id: sel.id, hospital_patient_id: sel.hospital_patient_id, ...noteForm }, "Round note saved")) setNoteForm({ ...noteForm, title: "", body: "", plan: "", family_update: "" }); }}
                className="bg-[#059669] text-white px-6 py-2.5 rounded-full font-black text-xs mt-3">✓ SAVE ROUND NOTE</button>
              <div className="space-y-2 mt-3 max-h-96 overflow-y-auto">
                {notes.filter((x: any) => x.icu_admission_id === sel.id).map((x: any) => (
                  <div key={x.id} className="border rounded-xl p-3 text-xs bg-[#F0FDF9]">
                    <div className="flex justify-between gap-2"><b>{x.note_type} — {x.title || ""}</b><span className="text-gray-500">{fmtDT(x.created_at)}</span></div>
                    <p className="mt-1 whitespace-pre-wrap">{x.body}</p>
                    {x.plan && <p className="mt-1"><b>Plan:</b> {x.plan}</p>}
                    {x.family_update && <p className="mt-1 text-gray-600"><b>Family:</b> {x.family_update}</p>}
                    <div className="text-gray-500 mt-1">— {x.created_by_name || "ICU Team"}</div>
                  </div>))}
              </div>
            </Section>
            <Section title="📊 Severity Scores + FAST-HUGS-BID Bundle" color="#7C3AED"
              right={<span className="bg-[#F5F3FF] border border-[#DDD6FE] text-[#7C3AED] px-3 py-1.5 rounded-full text-xs font-black">SOFA {sofaTotal}/24</span>}>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5">
                <F label="APACHE II (0–71)"><input type="number" value={scoreForm.apache2} onChange={e => setScoreForm({ ...scoreForm, apache2: e.target.value })} className={inp} /></F>
                <F label="RASS (−5 to +4)"><select value={scoreForm.rass} onChange={e => setScoreForm({ ...scoreForm, rass: num(e.target.value) })} className={inp}>{[-5,-4,-3,-2,-1,0,1,2,3,4].map(n => <option key={n} value={n}>{n}</option>)}</select></F>
                <F label="CAM-ICU Delirium"><select value={scoreForm.cam_icu} onChange={e => setScoreForm({ ...scoreForm, cam_icu: e.target.value })} className={inp}>{["Negative", "Positive", "Unable to Assess"].map(s => <option key={s}>{s}</option>)}</select></F>
                <F label="Braden (pressure ulcer)"><input type="number" value={scoreForm.braden} onChange={e => setScoreForm({ ...scoreForm, braden: e.target.value })} className={inp} /></F>
                <div className="md:col-span-2"><F label="VTE Prophylaxis"><select value={scoreForm.vte_prophylaxis} onChange={e => setScoreForm({ ...scoreForm, vte_prophylaxis: e.target.value })} className={inp}>
                  {["Enoxaparin given", "Heparin given", "Mechanical (stockings)", "Contraindicated — bleeding", "Not yet prescribed"].map(s => <option key={s}>{s}</option>)}</select></F></div>
              </div>
              <div className="text-xs font-black text-[#334155] mt-3 mb-1.5">SOFA — score each organ 0–4</div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5">
                {[["sofa_respiration", "Respiration"], ["sofa_coagulation", "Coagulation"], ["sofa_liver", "Liver"], ["sofa_cardiovascular", "Cardiovascular"], ["sofa_cns", "CNS (GCS)"], ["sofa_renal", "Renal"]].map(([k, label]) => (
                  <F key={k} label={label}><select value={scoreForm[k]} onChange={e => setScoreForm({ ...scoreForm, [k]: num(e.target.value) })} className={inp}>{[0,1,2,3,4].map(n => <option key={n} value={n}>{n}</option>)}</select></F>))}
              </div>
              <div className="text-xs font-black text-[#059669] mt-4 mb-1.5">✅ FAST-HUGS-BID Daily Bundle — {Object.values(scoreForm.bundle).filter(Boolean).length}/{BUNDLE.length} done</div>
              <div className="grid sm:grid-cols-2 gap-1.5">
                {BUNDLE.map(item => (
                  <label key={item} className={`flex items-center gap-2 text-[11px] font-bold border rounded-lg px-2.5 py-2 ${scoreForm.bundle[item] ? "bg-[#ECFDF5] border-[#A7F3D0]" : "bg-white"}`}>
                    <input type="checkbox" checked={!!scoreForm.bundle[item]} onChange={e => setScoreForm({ ...scoreForm, bundle: { ...scoreForm.bundle, [item]: e.target.checked } })} /> {item}</label>))}
              </div>
              <button onClick={() => insertRow("hospital_icu_scores", { icu_admission_id: sel.id, hospital_patient_id: sel.hospital_patient_id,
                apache2: nn(scoreForm.apache2), sofa_total: sofaTotal, sofa_respiration: scoreForm.sofa_respiration, sofa_coagulation: scoreForm.sofa_coagulation,
                sofa_liver: scoreForm.sofa_liver, sofa_cardiovascular: scoreForm.sofa_cardiovascular, sofa_cns: scoreForm.sofa_cns, sofa_renal: scoreForm.sofa_renal,
                rass: scoreForm.rass, cam_icu: scoreForm.cam_icu, braden: nn(scoreForm.braden), vte_prophylaxis: scoreForm.vte_prophylaxis, bundle: scoreForm.bundle },
                `Scores saved — SOFA ${sofaTotal}, bundle ${Object.values(scoreForm.bundle).filter(Boolean).length}/${BUNDLE.length}`)}
                className="bg-[#7C3AED] text-white px-6 py-2.5 rounded-full font-black text-xs mt-3">✓ SAVE SCORES + BUNDLE</button>
              <div className="space-y-1.5 mt-3">{scores.filter((x: any) => x.icu_admission_id === sel.id).slice(0, 10).map((x: any) => (
                <div key={x.id} className="border rounded-lg p-2 text-[11px] flex justify-between flex-wrap gap-1">
                  <span className="font-bold">{fmtDT(x.created_at)}</span><span>APACHE II {x.apache2 ?? "—"}</span><span>SOFA {x.sofa_total ?? "—"}</span>
                  <span>RASS {x.rass ?? "—"}</span><span>CAM-ICU {x.cam_icu || "—"}</span><span>Braden {x.braden ?? "—"}</span></div>))}</div>
            </Section>
          </div>
        </>)}

        {tab === "orders" && sel && (<>
          <div className="grid lg:grid-cols-2 gap-3">
            <Section title="🧪 ICU Orders" color="#D97706">
              <div className="grid grid-cols-2 gap-2.5">
                <F label="Order"><select value={orderForm.order_type} onChange={e => setOrderForm({ ...orderForm, order_type: e.target.value })} className={inp}>
                  {["ABG / VBG", "FBC", "U&E / Creatinine", "LFT", "Blood Culture", "Sputum Culture", "Urine Culture", "Chest X-Ray", "ECG", "Echocardiogram", "CT Scan", "Ultrasound", "Blood Transfusion", "Dialysis / CRRT", "Physiotherapy", "Dietitian Review", "Other"].map(s => <option key={s}>{s}</option>)}</select></F>
                <F label="Department"><select value={orderForm.department} onChange={e => setOrderForm({ ...orderForm, department: e.target.value })} className={inp}>
                  {["Lab", "Radiology", "Blood Bank", "Cardiology", "Physiotherapy", "Dietetics", "Pharmacy"].map(s => <option key={s}>{s}</option>)}</select></F>
                <F label="Priority"><select value={orderForm.priority} onChange={e => setOrderForm({ ...orderForm, priority: e.target.value })} className={inp}>
                  {["stat", "urgent", "routine"].map(s => <option key={s}>{s.toUpperCase()}</option>)}</select></F>
                <F label="Details"><input value={orderForm.details} onChange={e => setOrderForm({ ...orderForm, details: e.target.value })} className={inp} /></F>
              </div>
              <button onClick={() => insertRow("hospital_icu_orders", { icu_admission_id: sel.id, hospital_patient_id: sel.hospital_patient_id, encounter_id: sel.encounter_id, ...orderForm, status: "requested" }, `${orderForm.order_type} ordered → ${orderForm.department}`)}
                className="bg-[#D97706] text-white px-6 py-2.5 rounded-full font-black text-xs mt-3">➕ PLACE ORDER</button>
              <div className="space-y-2 mt-3">
                {orders.filter((x: any) => x.icu_admission_id === sel.id).map((x: any) => (
                  <div key={x.id} className="border rounded-xl p-2.5 text-xs flex justify-between gap-2 bg-[#FFFBEB]">
                    <div><b>{x.order_type}</b> → {x.department} <span className={`px-1.5 py-0.5 rounded-full font-black text-[10px] text-white ${x.priority === "stat" ? "bg-[#DC2626]" : x.priority === "urgent" ? "bg-[#EA580C]" : "bg-[#059669]"}`}>{String(x.priority || "").toUpperCase()}</span>
                      <br /><span className="text-gray-600">{x.details || ""} • {fmtDT(x.created_at)} • {x.status}</span></div>
                    {x.status === "requested" && <div className="flex gap-1 h-fit">
                      <button onClick={() => updateRow("hospital_icu_orders", x.id, { status: "done", completed_at: new Date().toISOString() }, "Order marked done")} className="bg-[#059669] text-white px-2.5 py-1 rounded-full font-black">DONE</button>
                      <button onClick={() => updateRow("hospital_icu_orders", x.id, { status: "cancelled" }, "Order cancelled")} className="bg-white border px-2.5 py-1 rounded-full font-black">Cancel</button></div>}
                  </div>))}
              </div>
            </Section>
            <div>
              <Section title={`💊 Doctor Prescriptions on this Encounter (${rxList.length})`} color="#7C3AED"
                right={<button onClick={() => navigate({ to: "/hospital-doctor-dashboard" as never })} className="bg-[#7C3AED] text-white px-3 py-1.5 rounded-full text-[11px] font-black">Open Doctor Page</button>}>
                <div className="space-y-1.5 max-h-64 overflow-y-auto">
                  {rxList.map((r: any) => (<div key={r.id} className="border rounded-lg p-2 text-[11px] flex justify-between gap-2">
                    <span><b>{r.medication || r.drug_description || r.drug_name || "Drug"}</b> {r.dosage || r.dose || ""} {r.route || ""} {r.frequency || ""}</span>
                    <span className="font-black text-gray-500">{String(r.status || r.release_status || "").toUpperCase()}</span></div>))}
                  {rxList.length === 0 && <p className="text-xs text-gray-500">No prescription on this encounter yet — prescribe from the Doctor page.</p>}
                </div>
              </Section>
              <Section title={`🔬 Lab / Scan Orders on this Encounter (${diagList.length})`} color="#0056D2">
                <div className="space-y-1.5 max-h-64 overflow-y-auto">
                  {diagList.map((d: any) => (<div key={d.id} className="border rounded-lg p-2 text-[11px] flex justify-between gap-2">
                    <span><b>{Array.isArray(d.tests) ? d.tests.join(", ") : d.tests || d.test_name || d.service || "Test"}</b></span>
                    <span className="font-black text-gray-500">{String(d.status || "").toUpperCase()}</span></div>))}
                  {diagList.length === 0 && <p className="text-xs text-gray-500">No lab / scan order on this encounter yet.</p>}
                </div>
              </Section>
            </div>
          </div>
        </>)}

        {tab === "equipment" && (<>
          <Section title={`🔧 ICU Equipment Register — ${equipment.filter((e: any) => e.status === "in_use").length} in use, ${equipment.filter((e: any) => e.status === "free").length} free, ${equipment.filter((e: any) => e.status === "maintenance").length} in maintenance`} color="#475569">
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-2.5">
              <F label="Type"><select value={equipForm.equipment_type} onChange={e => setEquipForm({ ...equipForm, equipment_type: e.target.value })} className={inp}>{EQUIP_TYPES.map(t => <option key={t}>{t}</option>)}</select></F>
              <F label="Name / Model"><input value={equipForm.name} onChange={e => setEquipForm({ ...equipForm, name: e.target.value })} placeholder="e.g. Mindray SV300" className={inp} /></F>
              <F label="Serial / Asset No"><input value={equipForm.serial} onChange={e => setEquipForm({ ...equipForm, serial: e.target.value })} className={inp} /></F>
              <F label="Location"><select value={equipForm.location} onChange={e => setEquipForm({ ...equipForm, location: e.target.value })} className={inp}>{UNITS.map(u => <option key={u.id}>{u.name}</option>)}<option>Equipment Store</option></select></F>
              <F label="Status"><select value={equipForm.status} onChange={e => setEquipForm({ ...equipForm, status: e.target.value })} className={inp}>
                <option value="free">Free</option><option value="in_use">In Use</option><option value="maintenance">Maintenance</option><option value="faulty">Faulty</option></select></F>
              <div className="flex items-end"><button onClick={() => insertRow("hospital_icu_equipment", { ...equipForm }, `${equipForm.equipment_type} added to register`)} className="bg-[#475569] text-white px-5 py-2.5 rounded-full font-black text-xs w-full">➕ ADD EQUIPMENT</button></div>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5 mt-4">
              {equipment.map((e: any) => (
                <div key={e.id} className={`border-2 rounded-2xl p-3 text-xs ${e.status === "in_use" ? "bg-[#EFF6FF] border-[#93C5FD]" : e.status === "free" ? "bg-[#ECFDF5] border-[#A7F3D0]" : "bg-[#FEF2F2] border-[#FECACA]"}`}>
                  <div className="flex justify-between gap-2"><b className="text-[#0F2A44]">{e.equipment_type}</b>
                    <span className={`px-2 py-0.5 rounded-full font-black text-[10px] text-white ${e.status === "in_use" ? "bg-[#0056D2]" : e.status === "free" ? "bg-[#059669]" : "bg-[#DC2626]"}`}>{String(e.status).replace("_", " ").toUpperCase()}</span></div>
                  <div className="text-gray-600 mt-1">{e.name || ""} {e.serial ? `• S/N ${e.serial}` : ""}<br />📍 {e.location || "—"}{e.assigned_bed ? ` • Bed ${e.assigned_bed}` : ""}</div>
                  <div className="flex gap-1 mt-2 flex-wrap">
                    {["free", "in_use", "maintenance", "faulty"].filter(s => s !== e.status).map(s => (
                      <button key={s} onClick={() => updateRow("hospital_icu_equipment", e.id, { status: s }, `${e.equipment_type} → ${s.replace("_", " ")}`)} className="bg-white border px-2 py-1 rounded-full font-bold text-[10px]">{s.replace("_", " ")}</button>))}
                  </div>
                </div>))}
              {equipment.length === 0 && <p className="text-xs text-gray-500">No equipment registered yet. Add your ventilators, monitors, pumps, incubators and dialysis machines above.</p>}
            </div>
          </Section>
        </>)}

        {tab === "roster" && (<>
          <Section title="👩‍⚕️ ICU Staff Roster + Nurse : Patient Ratio" color="#DB2777"
            right={<span className="text-[11px] font-black bg-[#FDF2F8] border border-[#FBCFE8] text-[#DB2777] px-3 py-1.5 rounded-full">
              {kpi.occ} patients • {roster.filter((r: any) => String(r.duty_date).slice(0, 10) === todayStr && /nurse/i.test(r.role || "")).length} nurses on duty today
              {roster.filter((r: any) => String(r.duty_date).slice(0, 10) === todayStr && /nurse/i.test(r.role || "")).length > 0 ? ` • 1 : ${(kpi.occ / Math.max(1, roster.filter((r: any) => String(r.duty_date).slice(0, 10) === todayStr && /nurse/i.test(r.role || "")).length)).toFixed(1)}` : ""}</span>}>
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-2.5">
              <F label="Staff Name"><input value={rosterForm.staff_name} onChange={e => setRosterForm({ ...rosterForm, staff_name: e.target.value })} list="icu-staff" placeholder="Type or pick staff" className={inp} />
                <datalist id="icu-staff">{staff.map((s: any) => <option key={s.id} value={s.full_name} />)}</datalist></F>
              <F label="Role"><select value={rosterForm.role} onChange={e => setRosterForm({ ...rosterForm, role: e.target.value })} className={inp}>
                {["Intensivist / Consultant", "ICU Registrar", "ICU Nurse", "Nurse In-Charge", "Respiratory Therapist", "Physiotherapist", "Pharmacist", "Dietitian", "Biomedical Engineer", "Ward Attendant"].map(s => <option key={s}>{s}</option>)}</select></F>
              <F label="Unit"><select value={rosterForm.unit} onChange={e => setRosterForm({ ...rosterForm, unit: e.target.value })} className={inp}>{UNITS.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}</select></F>
              <F label="Shift"><select value={rosterForm.shift} onChange={e => setRosterForm({ ...rosterForm, shift: e.target.value })} className={inp}>
                {["Morning (7am–7pm)", "Night (7pm–7am)", "Morning (7am–2pm)", "Afternoon (2pm–9pm)", "Night (9pm–7am)", "On Call"].map(s => <option key={s}>{s}</option>)}</select></F>
              <F label="Duty Date"><input type="date" value={rosterForm.duty_date} onChange={e => setRosterForm({ ...rosterForm, duty_date: e.target.value })} className={inp} /></F>
              <F label="Bed Assignment"><input value={rosterForm.bed_assignment} onChange={e => setRosterForm({ ...rosterForm, bed_assignment: e.target.value })} placeholder="e.g. ICU-01, ICU-02" className={inp} /></F>
            </div>
            <button onClick={() => { if (!rosterForm.staff_name.trim()) { toast.error("Enter staff name"); return; } insertRow("hospital_icu_roster", { ...rosterForm }, `${rosterForm.staff_name} rostered — ${rosterForm.shift}`); }}
              className="bg-[#DB2777] text-white px-6 py-2.5 rounded-full font-black text-xs mt-3">➕ ADD TO ROSTER</button>
            <div className="overflow-x-auto mt-4"><table className="w-full text-[11px] min-w-[760px]">
              <thead><tr className="bg-[#FDF2F8] text-left">{["Date", "Staff", "Role", "Unit", "Shift", "Beds", ""].map(h => <th key={h} className="p-2">{h}</th>)}</tr></thead>
              <tbody>{roster.slice(0, 60).map((r: any) => (
                <tr key={r.id} className={`border-t ${String(r.duty_date).slice(0, 10) === todayStr ? "bg-[#FDF2F8] font-bold" : ""}`}>
                  <td className="p-2">{fmtD(r.duty_date)}</td><td className="p-2">{r.staff_name}</td><td className="p-2">{r.role}</td>
                  <td className="p-2">{unitOf(r.unit).name}</td><td className="p-2">{r.shift}</td><td className="p-2">{r.bed_assignment || "—"}</td>
                  <td className="p-2"><button onClick={async () => { try { await (supabase as any).from("hospital_icu_roster").delete().eq("id", r.id); toast.success("Removed from roster"); load(); } catch { toast.error("Could not remove"); } }} className="text-[#DC2626] font-black">Remove</button></td></tr>))}
              </tbody></table></div>
          </Section>
        </>)}

        {tab === "outcomes" && (<>
          {sel && (
            <Section title={`🚪 Transfer / Discharge — ${selPat?.full_name || "Patient"} (${sel.bed_label})`} color="#EA580C">
              <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-2.5">
                <F label="Outcome"><select value={outcome.status} onChange={e => setOutcome({ ...outcome, status: e.target.value })} className={inp}>
                  <option value="stepdown">Step-Down to HDU / Ward</option><option value="discharged">Discharge Home (→ Billing)</option>
                  <option value="transferred">Transfer to Another Hospital</option><option value="lama">LAMA — Left Against Medical Advice</option>
                  <option value="dead">Death</option></select></F>
                <F label="Destination"><select value={outcome.destination} onChange={e => setOutcome({ ...outcome, destination: e.target.value })} className={inp}>
                  {["HDU / Step-Down", "General Ward", "Male Ward", "Female Ward", "Paediatric Ward", "Maternity Ward", "Private Ward", "Home", "Another Hospital", "Mortuary"].map(s => <option key={s}>{s}</option>)}</select></F>
                <F label="Move to Another Bed (any unit)"><select defaultValue="" onChange={e => moveBed(e.target.value)} className={inp}>
                  <option value="">— Select any bed —</option>
                  {UNITS.map(u => (<optgroup key={u.id} label={`${u.icon} ${u.name} — Beds ${u.bedStart}–${u.bedStart + u.beds - 1}`}>
                    {bedBoard.filter(b => b.unit === u.id && b.label !== sel.bed_label).map(b => <option key={b.label} value={b.label}>Bed {b.bedNumber} • {b.label} — {bedStatusText(b)}</option>)}
                  </optgroup>))}
                </select></F>
                {outcome.status === "dead" && <F label="Cause of Death"><input value={outcome.cause_of_death} onChange={e => setOutcome({ ...outcome, cause_of_death: e.target.value })} placeholder="e.g. Septic shock with multi-organ failure" className={inp} /></F>}
                <div className="md:col-span-2 xl:col-span-4"><F label="Handover / Discharge Summary"><textarea value={outcome.notes} onChange={e => setOutcome({ ...outcome, notes: e.target.value })} rows={3} placeholder="Condition on transfer, lines in situ, infusions running, pending results, follow-up plan…" className={inp} /></F></div>
              </div>
              <button onClick={dischargeFromIcu} className={`px-6 py-2.5 rounded-full font-black text-xs mt-3 text-white ${outcome.status === "dead" ? "bg-[#334155]" : "bg-[#EA580C]"}`}>
                {outcome.status === "dead" ? "🕊 RECORD DEATH + FREE BED" : "✓ COMPLETE TRANSFER / DISCHARGE + FREE BED"}</button>
              <p className="text-[11px] text-gray-500 mt-2">Bed becomes <b>available</b> again immediately. Step-down sends the ward admission to the destination ward. Discharge home sends the encounter to <b>Billing</b>.</p>
            </Section>
          )}
          <Section title={`📋 ICU Outcomes Register — ${history.length} completed`} color="#334155"
            right={<button onClick={() => exportCsv(`icu-outcomes-${todayStr}.csv`, history.map((a: any) => [patMap[a.hospital_patient_id]?.full_name || "", patMap[a.hospital_patient_id]?.mrn || "", unitOf(a.unit).name, a.bed_label, a.diagnosis, a.admitted_at, a.discharged_at, a.status, a.discharge_destination, a.cause_of_death || ""]),
              ["Patient", "MRN", "Unit", "Bed", "Diagnosis", "Admitted", "Out", "Outcome", "Destination", "Cause of Death"])}
              className="bg-[#334155] text-white px-3 py-1.5 rounded-full text-[11px] font-black flex items-center gap-1"><Download className="w-3.5 h-3.5" /> Export CSV</button>}>
            <div className="overflow-x-auto"><table className="w-full text-[11px] min-w-[900px]">
              <thead><tr className="bg-[#F1F5F9] text-left">{["Patient", "Unit / Bed", "Diagnosis", "Admitted", "Out", "LOS", "Outcome", "Destination"].map(h => <th key={h} className="p-2">{h}</th>)}</tr></thead>
              <tbody>{history.slice(0, 100).map((a: any) => (
                <tr key={a.id} className="border-t"><td className="p-2 font-bold">{patMap[a.hospital_patient_id]?.full_name || "Patient"}<div className="text-gray-500 font-normal">{patMap[a.hospital_patient_id]?.mrn || ""}</div></td>
                  <td className="p-2">{unitOf(a.unit).name} • {a.bed_label}</td><td className="p-2">{a.diagnosis || a.indication || "—"}</td>
                  <td className="p-2">{fmtDT(a.admitted_at)}</td><td className="p-2">{fmtDT(a.discharged_at)}</td>
                  <td className="p-2">{a.admitted_at && a.discharged_at ? `${Math.max(0, Math.round((new Date(a.discharged_at).getTime() - new Date(a.admitted_at).getTime()) / 3600000))}h` : "—"}</td>
                  <td className="p-2"><span className={`px-2 py-0.5 rounded-full font-black text-white ${a.status === "dead" ? "bg-[#334155]" : a.status === "discharged" ? "bg-[#059669]" : a.status === "lama" ? "bg-[#D97706]" : "bg-[#0056D2]"}`}>{String(a.status).toUpperCase()}</span>
                    {a.cause_of_death && <div className="text-gray-500 mt-0.5">{a.cause_of_death}</div>}</td>
                  <td className="p-2">{a.discharge_destination || "—"}</td></tr>))}
              </tbody></table></div>
            {history.length === 0 && <p className="text-xs text-gray-500">No completed ICU stay yet.</p>}
          </Section>
        </>)}

        {tab === "reports" && (() => {
          const all = [...icuAdm, ...history];
          const deaths = history.filter((a: any) => a.status === "dead").length;
          const mortality = history.length ? Math.round(deaths / history.length * 100) : 0;
          const losH = history.filter((a: any) => a.admitted_at && a.discharged_at).map((a: any) => (new Date(a.discharged_at).getTime() - new Date(a.admitted_at).getTime()) / 3600000);
          const avgLos = losH.length ? (losH.reduce((t: number, x: number) => t + x, 0) / losH.length / 24).toFixed(1) : "—";
          const ventDays = all.filter((a: any) => a.ventilated).reduce((t: number, a: any) => t + Math.max(1, daysSince(a.admitted_at) + 1), 0);
          return (<>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 mt-3">
              <KPI icon="🚨" label="Total ICU Admissions" value={all.length} sub={`${kpi.occ} currently in unit`} color="#DC2626" bg="#FEF2F2" />
              <KPI icon="🕊" label="ICU Mortality" value={`${mortality}%`} sub={`${deaths} death(s) of ${history.length} completed`} color="#334155" bg="#E2E8F0" />
              <KPI icon="🕐" label="Average Length of Stay" value={`${avgLos} days`} sub="Completed stays" color="#0056D2" bg="#EFF6FF" />
              <KPI icon="🫁" label="Ventilator Days" value={ventDays} sub={`${kpi.vent} ventilated now`} color="#7C3AED" bg="#F5F3FF" />
            </div>
            <div className="grid lg:grid-cols-2 gap-3">
              <Section title="Occupancy by Unit" color="#DC2626">
                {UNITS.map(u => { const beds = bedBoard.filter(b => b.unit === u.id); const occ = beds.filter(b => b.status === "occupied").length; return (
                  <div key={u.id} className="mb-2.5 text-xs"><div className="flex justify-between font-bold"><span>{u.icon} {u.name}</span><span>{occ}/{u.beds} ({Math.round(occ / u.beds * 100)}%)</span></div>
                    <div className="h-3 rounded-full bg-[#E2E8F0] mt-1 overflow-hidden"><div className="h-full" style={{ width: `${occ / u.beds * 100}%`, background: u.color }} /></div></div>); })}
              </Section>
              <Section title="Admissions by Source + Outcome" color="#059669">
                <div className="text-xs font-black text-gray-500 mb-1.5">SOURCE</div>
                {SOURCES.map(s => { const n = all.filter((a: any) => a.source === s).length; if (!n) return null; return (
                  <div key={s} className="flex justify-between border-b py-1.5 text-xs"><span>{s}</span><b>{n}</b></div>); })}
                <div className="text-xs font-black text-gray-500 mt-3 mb-1.5">OUTCOME</div>
                {[["stepdown", "Step-Down to HDU/Ward"], ["discharged", "Discharged Home"], ["transferred", "Transferred Out"], ["lama", "LAMA"], ["dead", "Death"]].map(([id, label]) => (
                  <div key={id} className="flex justify-between border-b py-1.5 text-xs"><span>{label}</span><b>{history.filter((a: any) => a.status === id).length}</b></div>))}
              </Section>
            </div>
            <Section title="🖨 SBAR Handover Sheet — print for shift handover" color="#0F2A44"
              right={<button onClick={() => window.print()} className="bg-[#0F2A44] text-white px-3 py-1.5 rounded-full text-[11px] font-black flex items-center gap-1"><Printer className="w-3.5 h-3.5" /> Print</button>}>
              <div className="overflow-x-auto"><table className="w-full text-[11px] min-w-[980px]">
                <thead><tr className="bg-[#0F2A44] text-white text-left">{["Bed", "Patient", "Diagnosis", "Acuity", "Vent", "Latest Vitals", "NEWS2 / GCS", "Infusions", "Plan"].map(h => <th key={h} className="p-2">{h}</th>)}</tr></thead>
                <tbody>{icuAdm.map((a: any) => { const p = patMap[a.hospital_patient_id]; const o = latestObs(a.id); const n = o ? news2(o) : null;
                  const lastNote = notes.find((x: any) => x.icu_admission_id === a.id);
                  return (<tr key={a.id} className="border-t align-top"><td className="p-2 font-black">{a.bed_label}</td>
                    <td className="p-2"><b>{p?.full_name || "Patient"}</b><div className="text-gray-500">{p?.mrn || ""} • {ageOf(p?.date_of_birth)} • Day {daysSince(a.admitted_at) + 1}</div></td>
                    <td className="p-2">{a.diagnosis || a.indication || "—"}</td><td className="p-2 font-black" style={{ color: acuityOf(a.acuity).color }}>{acuityOf(a.acuity).label}</td>
                    <td className="p-2">{a.ventilated ? "🫁 Yes" : "No"}</td>
                    <td className="p-2">{o ? `HR ${o.pulse_bpm ?? "—"} • BP ${o.systolic_bp ?? "—"}/${o.diastolic_bp ?? "—"} • SpO₂ ${o.spo2_percent ?? "—"}% • RR ${o.respiratory_rate ?? "—"}` : "Not charted"}</td>
                    <td className="p-2">{n ? `NEWS2 ${n.score}` : "—"} / GCS {o?.gcs_total ?? "—"}</td>
                    <td className="p-2">{activeInf(a.id).map((x: any) => x.drug).join(", ") || "—"}</td>
                    <td className="p-2">{lastNote?.plan || "—"}</td></tr>); })}
                </tbody></table></div>
              <div className="flex gap-2 mt-3 flex-wrap">
                <button onClick={() => exportCsv(`icu-patients-${todayStr}.csv`, icuAdm.map((a: any) => [a.bed_label, unitOf(a.unit).name, patMap[a.hospital_patient_id]?.full_name || "", patMap[a.hospital_patient_id]?.mrn || "", a.diagnosis, a.acuity, a.ventilated ? "Yes" : "No", a.admitted_at, a.consultant]),
                  ["Bed", "Unit", "Patient", "MRN", "Diagnosis", "Acuity", "Ventilated", "Admitted", "Consultant"])}
                  className="bg-[#059669] text-white px-4 py-2 rounded-full text-xs font-black flex items-center gap-1"><Download className="w-3.5 h-3.5" /> Export Current Patients CSV</button>
                <button onClick={() => navigate({ to: "/hospital-admissions" as never })} className="bg-white border px-4 py-2 rounded-full text-xs font-black">🛏 Admissions & Wards</button>
                <button onClick={() => navigate({ to: "/hospital-oxygen" as never })} className="bg-white border px-4 py-2 rounded-full text-xs font-black">💨 Oxygen Desk</button>
                <button onClick={() => navigate({ to: "/hospital-surgical-ot" as never })} className="bg-white border px-4 py-2 rounded-full text-xs font-black">🔪 Surgical OT</button>
                <button onClick={() => navigate({ to: "/hospital-billing" as never })} className="bg-white border px-4 py-2 rounded-full text-xs font-black">🧾 Billing</button>
              </div>
            </Section>
          </>);
        })()}

        <div className="text-center text-[11px] text-gray-400 py-4">
          <ShieldCheck className="inline w-3.5 h-3.5 mr-1" /> D-CoRaMed Critical Care • ICU / HDU / PICU / NICU / CCU / Neuro / Burns / Isolation • <Stethoscope className="inline w-3.5 h-3.5" /> <Activity className="inline w-3.5 h-3.5" /> <BedDouble className="inline w-3.5 h-3.5" /> <Users className="inline w-3.5 h-3.5" /> <Wind className="inline w-3.5 h-3.5" /> <ClipboardList className="inline w-3.5 h-3.5" /> <AlertTriangle className="inline w-3.5 h-3.5" />
        </div>
      </div>
    </HospitalPortalShell>
  );
}
