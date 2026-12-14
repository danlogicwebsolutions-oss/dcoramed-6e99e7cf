// @ts-nocheck
// hospital-admissions.tsx - Admissions & Wards - FULL MODULE (COMPLETE + ROUTED)
// Repo path: src/routes/_authenticated/hospital-admissions.tsx
// FIXES IN THIS VERSION (exact fixes only, everything else kept as-is):
//  (1) Added missing Badge import - the Detail dialog used <Badge> and crashed.
//  (2) Doctor-admitted rows use ward_type / reason / admission_type - this page now
//      reads wardOf() / reasonOf() / doctorOf() fallbacks so those rows show ward,
//      reason and doctor instead of blank.
//  (3) Bed keys normalized ("Bed 12" = "12") and "To assign" no longer blocks a bed.
//  (4) Shell allowed widened to doctor / nurse / hospital_staff / hospital_admin
//      so Reception and Admin can admit too, not only doctor + nurse.
//  (5) Admit / Transfer write ward_type mirror; observation -> admitted also syncs
//      the encounter stage, so Doctor queue <-> Admissions stay in sync.
//  (6) Ward cards + ward filter match on wardOf() so doctor-admitted rows count.
// FLOW: Doctor -> Admit to Ward (doctor page) -> admission row created + encounter
//  stage "admission" -> this page shows it on the ward -> Ward care -> Discharge
//  -> encounter to Billing. Admissions page -> Prescribe / Labs -> back to Doctor.
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useHospital } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { PatientChartLookup } from "@/components/hospital/patient-chart";
import { AdmissionStatusBadge, type AdmissionStatus } from "@/components/hospital/admission-panel";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BedDouble, Eye, LogOut, Activity, Users, Clock, Search, Plus, ArrowRightLeft, FileText, Stethoscope, Phone, CalendarDays, Building2, CheckCircle2, AlertTriangle, X, ChevronRight } from "lucide-react";
export const Route = createFileRoute("/_authenticated/hospital-admissions")({
  head: () => ({
    meta: [
      { title: "Admissions & Wards — D-Coramed" },
      { name: "description", content: "Inpatient dashboard: admitted and observation patients, ward occupancy, discharges and workflow statistics." },
      { property: "og:title", content: "Admissions & Wards — D-Coramed" },
      { property: "og:description", content: "Attend to admitted patients and track ward statistics." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdmissionsPage,
});
type Row = {
  encounter_id?: string | null;
  hospital_patient_id?: string | null;
  patient_id?: string | null;
  id: string;
  ward_name: string;
  ward_type?: string | null;
  admission_type?: string | null;
  bed_number: string;
  admission_reason: string;
  reason?: string | null;
  diagnosis?: string | null;
  attending_doctor: string;
  status: AdmissionStatus;
  admitted_at: string;
  discharged_at: string | null;
  discharge_notes?: string | null;
  notes?: string | null;
  expected_discharge?: string | null;
  payer_type?: string | null;
  patient: { mrn: string; full_name: string; phone?: string | null; date_of_birth?: string | null; payer_type?: string | null; hmo_name?: string | null; nhis_id?: string | null } | null;
  encounter?: { id?: string; diagnosis?: string | null; diagnosis_code?: string | null; chief_complaint?: string | null; stage?: string | null } | null;
};
type AwaitingRow = { id: string; diagnosis?: string | null; diagnosis_code?: string | null; chief_complaint?: string | null; stage?: string | null; hospital_patient_id?: string | null; patient: { mrn: string; full_name: string; phone?: string | null; date_of_birth?: string | null; payer_type?: string | null; hmo_name?: string | null; nhis_id?: string | null } | null; };
const BLUE = "#0056D2";
const TEAL = "#00A69C";
const WARDS = [
  { name: "General Ward", capacity: 20, color: BLUE, icon: "🛏" },
  { name: "Male Ward", capacity: 12, color: "#0E7490", icon: "👨" },
  { name: "Female Ward", capacity: 12, color: "#DB2777", icon: "👩" },
  { name: "Paediatric Ward", capacity: 10, color: "#F59E0B", icon: "👶" },
  { name: "Maternity Ward", capacity: 10, color: "#9333EA", icon: "🤰" },
  { name: "Private Ward", capacity: 6, color: "#059669", icon: "⭐" },
  { name: "ICU", capacity: 4, color: "#DC2626", icon: "🚨" },
  { name: "HDU", capacity: 6, color: "#EA580C", icon: "💓" },
  { name: "Isolation Ward", capacity: 4, color: "#475569", icon: "😷" },
];
function days(from: string, to?: string | null) { return Math.max(0, Math.round(((to ? new Date(to) : new Date()).getTime() - new Date(from).getTime()) / 86400000)); }
function calcAge(dob: string | null | undefined) { if (!dob) return "—"; try { const d = new Date(dob); const now = new Date(); let a = now.getFullYear() - d.getFullYear(); const m = now.getMonth() - d.getMonth(); if (m < 0 || (m === 0 && now.getDate() < d.getDate())) a--; return String(a); } catch { return "—"; } }
function fmtDate(s: string | null | undefined) { if (!s) return "—"; try { return new Date(s).toLocaleDateString("en-NG", { day: "2-digit", month: "short", year: "numeric" }); } catch { return "—"; } }
function fmtTime(s: string | null | undefined) { if (!s) return ""; try { return new Date(s).toLocaleTimeString("en-NG", { hour: "2-digit", minute: "2-digit" }); } catch { return ""; } }
function initials(n?: string | null) { return (n ?? "P").split(new RegExp("\\s+", "g")).filter(Boolean).slice(0, 2).map((x) => x[0]?.toUpperCase()).join(""); }
function payerOf(r: any) { const p = String(r?.payer_type || r?.patient?.payer_type || "").toLowerCase(); if (p.includes("nhis")) return "NHIS"; if (p.includes("hmo")) return "HMO"; if (p) return p.toUpperCase(); if (r?.patient?.hmo_name) return "HMO"; if (r?.patient?.nhis_id) return "NHIS"; return "Private"; }
// Doctor page writes ward_type / reason / admission_type; this page writes ward_name /
// admission_reason. wardOf / reasonOf / doctorOf read both so every row displays fully.
function wardOf(r: any) { return r?.ward_name || r?.ward_type || r?.admission_type || "—"; }
function reasonOf(r: any) { return r?.admission_reason || r?.reason || r?.diagnosis || ""; }
function doctorOf(r: any) { return r?.attending_doctor || "—"; }
// Bed keys: "Bed 12" and "12" are the same bed. "" / "To assign" is NOT a real bed.
function bedKey(b?: string | null) { const s = String(b || "").replace(new RegExp("^bed\\s*", "i"), "").trim(); if (!s || s.toLowerCase() === "to assign" || s.toLowerCase() === "unassigned" || s === "—") return ""; return s; }
function bedList(capacity: number) { const out: string[] = []; for (let i = 1; i <= capacity; i++) out.push(String(i).padStart(2, "0")); return out; }
function AdmissionsPage() {
  const ctx = useHospital();
  const navigate = useNavigate();
  const hospitalId = ctx.hospital?.id ?? null;
  const [rows, setRows] = useState<Row[]>([]);
  const [awaiting, setAwaiting] = useState<AwaitingRow[]>([]);
  const [q, setQ] = useState("");
  const [wardFilter, setWardFilter] = useState("All");
  const [counts, setCounts] = useState({ triage: 0, doctor: 0, diagnostics: 0, pharmacy: 0, billing: 0, completedToday: 0, injections: 0, oxygen: 0 });
  const [loading, setLoading] = useState(true);
  // Admit dialog
  const [admitOpen, setAdmitOpen] = useState(false);
  const [admitSearch, setAdmitSearch] = useState("");
  const [admitResults, setAdmitResults] = useState<any[]>([]);
  const [admitSearching, setAdmitSearching] = useState(false);
  const [admitPatient, setAdmitPatient] = useState<any | null>(null);
  const [admitEncounterId, setAdmitEncounterId] = useState<string | null>(null);
  const [admitForm, setAdmitForm] = useState({ ward_name: "General Ward", bed_number: "", admission_reason: "", diagnosis: "", attending_doctor: "", expected_days: "3", notes: "" });
  const [admitBusy, setAdmitBusy] = useState(false);
  // Transfer + Discharge dialogs
  const [transferRow, setTransferRow] = useState<Row | null>(null);
  const [transferForm, setTransferForm] = useState({ ward_name: "", bed_number: "", reason: "" });
  const [transferBusy, setTransferBusy] = useState(false);
  const [dischargeRow, setDischargeRow] = useState<Row | null>(null);
  const [dischargeForm, setDischargeForm] = useState({ outcome: "Recovered", summary: "", follow_up: "" });
  const [dischargeBusy, setDischargeBusy] = useState(false);
  const [detailRow, setDetailRow] = useState<Row | null>(null);
  const load = useCallback(async () => {
    if (!hospitalId) return;
    setLoading(true);
    const base = "id, encounter_id, ward_name, bed_number, admission_reason, attending_doctor, status, admitted_at, discharged_at";
    const tries = [
      base + ", diagnosis, discharge_notes, notes, expected_discharge, payer_type, ward_type, admission_type, reason, hospital_patient_id, patient:hospital_patients(mrn, full_name, phone, date_of_birth, payer_type, hmo_name, nhis_id), encounter:hospital_encounters(id, diagnosis, diagnosis_code, chief_complaint, stage)",
      base + ", hospital_patient_id, patient:hospital_patients(mrn, full_name, phone, date_of_birth, payer_type, hmo_name, nhis_id), encounter:hospital_encounters(id, diagnosis, diagnosis_code, chief_complaint, stage)",
      base + ", hospital_patient_id, patient:hospital_patients(mrn, full_name), encounter:hospital_encounters(id, diagnosis, chief_complaint)",
      base + ", patient:hospital_patients(mrn, full_name)",
      base,
    ];
    let data: any[] | null = null;
    for (const sel of tries) {
      const res: any = await supabase.from("hospital_admissions").select(sel).eq("hospital_id", hospitalId).order("admitted_at", { ascending: false }).limit(500);
      if (!res.error) { data = res.data; break; }
      const msg = String(res.error?.message || "").toLowerCase();
      if (!msg.includes("column") && !msg.includes("does not exist") && !msg.includes("could not find")) break;
    }
    setRows(((data ?? []) as unknown as Row[]).map((r: any) => ({ ...r, patient: r.patient || null })));
    // Awaiting Admission: encounters Doctor sent to Admit to Ward but not yet admitted
    try {
      const awRes: any = await supabase.from("hospital_encounters").select("id, diagnosis, diagnosis_code, chief_complaint, stage, hospital_patient_id, patient:hospital_patients(mrn, full_name, phone, date_of_birth, payer_type, hmo_name, nhis_id)").eq("hospital_id", hospitalId).eq("status", "open").in("stage", ["admission", "admitted", "observation"] as never).order("created_at", { ascending: true }).limit(200);
      if (!awRes.error) {
        const admittedEncIds = new Set((data ?? []).filter((r: any) => r.status === "admitted" || r.status === "observation").map((r: any) => r.encounter_id));
        setAwaiting((awRes.data || []).filter((e: any) => !admittedEncIds.has(e.id)) as any);
      } else {
        // Fallback: stage = admission only
        const aw2: any = await supabase.from("hospital_encounters").select("id, diagnosis, diagnosis_code, chief_complaint, stage, hospital_patient_id, patient:hospital_patients(mrn, full_name)").eq("hospital_id", hospitalId).eq("stage", "admission" as never).limit(200);
        if (!aw2.error) setAwaiting((aw2.data || []) as any);
        else setAwaiting([]);
      }
    } catch { setAwaiting([]); }
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const enc = (stage: string) => supabase.from("hospital_encounters").select("id", { head: true, count: "exact" }).eq("hospital_id", hospitalId).eq("status", "open").eq("stage", stage as never);
    const [t, d, dx, ph, b, done, inj, oxy] = await Promise.all([
      enc("triage"), enc("doctor"), enc("diagnostics"), enc("pharmacy"), enc("billing"),
      supabase.from("hospital_encounters").select("id", { head: true, count: "exact" }).eq("hospital_id", hospitalId).eq("stage", "completed").gte("updated_at", today.toISOString()),
      supabase.from("hospital_prescriptions").select("id", { head: true, count: "exact" }).eq("hospital_id", hospitalId).eq("injection_status", "pending"),
      supabase.from("hospital_oxygen_orders").select("id", { head: true, count: "exact" }).eq("hospital_id", hospitalId).in("status", ["ordered", "running"]),
    ]);
    setCounts({ triage: t.count ?? 0, doctor: d.count ?? 0, diagnostics: dx.count ?? 0, pharmacy: ph.count ?? 0, billing: b.count ?? 0, completedToday: done.count ?? 0, injections: inj.count ?? 0, oxygen: oxy.count ?? 0 });
    setLoading(false);
  }, [hospitalId]);
  useEffect(() => { void load(); }, [load]);
  useEffect(() => { if (!hospitalId) return; const ch = supabase.channel(`adm-live-${hospitalId}`).on("postgres_changes", { event: "*", schema: "public", table: "hospital_admissions", filter: `hospital_id=eq.${hospitalId}` }, () => void load()).on("postgres_changes", { event: "*", schema: "public", table: "hospital_encounters", filter: `hospital_id=eq.${hospitalId}` }, () => void load()).subscribe(); return () => { void supabase.removeChannel(ch); }; }, [hospitalId, load]);
  const active = rows.filter((r) => r.status === "admitted" || r.status === "observation");
  const discharged = rows.filter((r) => r.status === "discharged");
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const admittedToday = rows.filter((r) => new Date(r.admitted_at) >= today).length;
  const dischargedToday = discharged.filter((r) => r.discharged_at && new Date(r.discharged_at) >= today).length;
  const avgStay = discharged.length ? (discharged.reduce((s, r) => s + days(r.admitted_at, r.discharged_at), 0) / discharged.length).toFixed(1) : "0";
  const totalBeds = WARDS.reduce((s, w) => s + w.capacity, 0);
  const occupiedBeds = active.length;
  const occupancyPct = totalBeds ? Math.round((occupiedBeds / totalBeds) * 100) : 0;
  const wards = useMemo(() => {
    return WARDS.map((w) => {
      const list = active.filter((r) => wardOf(r) === w.name);
      const free = Math.max(0, w.capacity - list.length);
      return { ...w, occupied: list.length, free, pct: w.capacity ? Math.round((list.length / w.capacity) * 100) : 0, patients: list };
    });
  }, [active]);
  const occupiedKey = useMemo(() => { const s = new Set<string>(); for (const r of active) s.add(`${wardOf(r)}||${bedKey(r.bed_number)}`); return s; }, [active]);
  const isBedOccupied = (ward: string, bed: string, excludeId?: string) => {
    const b = bedKey(bed);
    if (!b) return false;
    for (const r of active) { if (excludeId && r.id === excludeId) continue; if (wardOf(r) === ward && bedKey(r.bed_number) === b) return true; }
    return false;
  };
  const filter = (list: Row[]) => {
    const s = q.trim().toLowerCase();
    let out = list;
    if (wardFilter !== "All") out = out.filter((r) => wardOf(r) === wardFilter);
    if (!s) return out;
    return out.filter((r) => `${r.patient?.full_name} ${r.patient?.mrn} ${wardOf(r)} ${r.bed_number} ${reasonOf(r)} ${r.diagnosis} ${r.encounter?.diagnosis}`.toLowerCase().includes(s));
  };
  async function searchPatients(term: string) {
    if (!hospitalId) return;
    setAdmitSearching(true);
    const { data } = await supabase.from("hospital_patients").select("id, mrn, full_name, phone, date_of_birth, payer_type, hmo_name, nhis_id").eq("hospital_id", hospitalId).or(`full_name.ilike.%${term}%,mrn.ilike.%${term}%,phone.ilike.%${term}%`).order("full_name", { ascending: true }).limit(20);
    setAdmitResults((data || []) as any[]);
    setAdmitSearching(false);
  }
  function openAdmitForAwaiting(a: AwaitingRow) {
    setAdmitPatient({ id: a.hospital_patient_id, mrn: a.patient?.mrn, full_name: a.patient?.full_name, phone: a.patient?.phone, date_of_birth: a.patient?.date_of_birth, payer_type: a.patient?.payer_type, hmo_name: a.patient?.hmo_name, nhis_id: a.patient?.nhis_id });
    setAdmitEncounterId(a.id);
    setAdmitForm((f) => ({ ...f, admission_reason: a.diagnosis || a.chief_complaint || "", diagnosis: a.diagnosis || "", bed_number: "" }));
    setAdmitOpen(true);
  }
  function openAdmitNew() { setAdmitPatient(null); setAdmitEncounterId(null); setAdmitSearch(""); setAdmitResults([]); setAdmitForm({ ward_name: "General Ward", bed_number: "", admission_reason: "", diagnosis: "", attending_doctor: "", expected_days: "3", notes: "" }); setAdmitOpen(true); }
  async function submitAdmit() {
    if (!hospitalId) return;
    if (!admitPatient?.id) { toast.error("Select a patient first — search by name / MRN / phone"); return; }
    if (!admitForm.ward_name) { toast.error("Select a ward"); return; }
    if (!admitForm.bed_number) { toast.error("Select a bed"); return; }
    if (isBedOccupied(admitForm.ward_name, admitForm.bed_number)) { toast.error(`Bed ${admitForm.bed_number} in ${admitForm.ward_name} is already occupied. Pick a free bed.`); return; }
    if (!admitForm.admission_reason.trim() && !admitForm.diagnosis.trim()) { toast.error("Enter admission reason / diagnosis"); return; }
    if (!admitForm.attending_doctor.trim()) { toast.error("Enter attending doctor"); return; }
    setAdmitBusy(true);
    try {
      const reason = admitForm.admission_reason.trim() || admitForm.diagnosis.trim();
      const expected = admitForm.expected_days ? new Date(Date.now() + Number(admitForm.expected_days) * 86400000).toISOString() : null;
      const attempts: any[] = [
        { hospital_id: hospitalId, hospital_patient_id: admitPatient.id, encounter_id: admitEncounterId, ward_name: admitForm.ward_name, ward_type: admitForm.ward_name, admission_type: admitForm.ward_name, bed_number: admitForm.bed_number, admission_reason: reason, reason, diagnosis: admitForm.diagnosis.trim() || reason, attending_doctor: admitForm.attending_doctor.trim(), status: "admitted", admitted_at: new Date().toISOString(), notes: admitForm.notes.trim() || null, expected_discharge: expected, payer_type: admitPatient.payer_type || null },
        { hospital_id: hospitalId, patient_id: admitPatient.id, encounter_id: admitEncounterId, ward_name: admitForm.ward_name, bed_number: admitForm.bed_number, admission_reason: reason, attending_doctor: admitForm.attending_doctor.trim(), status: "admitted", admitted_at: new Date().toISOString() },
        { hospital_id: hospitalId, hospital_patient_id: admitPatient.id, ward_name: admitForm.ward_name, bed_number: admitForm.bed_number, admission_reason: reason, attending_doctor: admitForm.attending_doctor.trim(), status: "admitted", admitted_at: new Date().toISOString() },
        { hospital_id: hospitalId, patient_id: admitPatient.id, ward_name: admitForm.ward_name, bed_number: admitForm.bed_number, admission_reason: reason, attending_doctor: admitForm.attending_doctor.trim(), status: "admitted", admitted_at: new Date().toISOString() },
      ];
      let ok = false; let lastErr: any = null;
      for (const payload of attempts) {
        const res: any = await supabase.from("hospital_admissions").insert(payload).select("id").single();
        if (!res.error) { ok = true; break; }
        lastErr = res.error;
        const msg = String(res.error?.message || "").toLowerCase();
        if (!msg.includes("column") && !msg.includes("does not exist") && !msg.includes("could not find") && !msg.includes("violates")) break;
      }
      if (!ok) throw new Error(lastErr?.message || "Could not admit patient");
      if (admitEncounterId) { await supabase.from("hospital_encounters").update({ stage: "admitted", status: "open" } as never).eq("id", admitEncounterId).eq("hospital_id", hospitalId); }
      toast.success(`✓ ${admitPatient.full_name} admitted to ${admitForm.ward_name} — Bed ${admitForm.bed_number}`);
      setAdmitOpen(false); setAdmitPatient(null); setAdmitEncounterId(null);
      await load();
    } catch (e: any) { toast.error(e.message); } finally { setAdmitBusy(false); }
  }
  async function continueCare(encounterId: string) {
    const { error } = await supabase.from("hospital_encounters").update({ stage: "doctor", status: "open" } as never).eq("id", encounterId);
    if (error) { toast.error(error.message); return; }
    void navigate({ to: "/hospital-doctor" });
  }
  async function setStatus(id: string, status: AdmissionStatus) {
    const payload: any = { status, discharged_at: status === "discharged" ? new Date().toISOString() : null };
    const { error } = await supabase.from("hospital_admissions").update(payload).eq("id", id);
    if (error) return toast.error(error.message);
    // Keep the encounter in sync: observation -> admitted moves the encounter too,
    // so the Doctor queue and Admissions never disagree about where the patient is.
    const row = rows.find((r) => r.id === id);
    if (row?.encounter_id && status === "admitted") { await supabase.from("hospital_encounters").update({ stage: "admitted", status: "open" } as never).eq("id", row.encounter_id); }
    toast.success(status === "discharged" ? "Patient discharged — bed is now free" : "Status updated");
    void load();
  }
  async function submitTransfer() {
    if (!transferRow) return;
    if (!transferForm.ward_name || !transferForm.bed_number) { toast.error("Select new ward and bed"); return; }
    if (isBedOccupied(transferForm.ward_name, transferForm.bed_number, transferRow.id)) { toast.error(`Bed ${transferForm.bed_number} in ${transferForm.ward_name} is occupied`); return; }
    setTransferBusy(true);
    const { error } = await supabase.from("hospital_admissions").update({ ward_name: transferForm.ward_name, ward_type: transferForm.ward_name, bed_number: transferForm.bed_number, notes: transferForm.reason ? `Transferred: ${transferForm.reason}` : transferRow.notes } as never).eq("id", transferRow.id);
    setTransferBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success(`✓ Transferred to ${transferForm.ward_name} — Bed ${transferForm.bed_number}`);
    setTransferRow(null); await load();
  }
  async function submitDischarge() {
    if (!dischargeRow) return;
    if (!dischargeForm.summary.trim()) { toast.error("Enter discharge summary"); return; }
    setDischargeBusy(true);
    const payloads: any[] = [
      { status: "discharged", discharged_at: new Date().toISOString(), discharge_notes: `Outcome: ${dischargeForm.outcome}. Summary: ${dischargeForm.summary}. Follow-up: ${dischargeForm.follow_up}` },
      { status: "discharged", discharged_at: new Date().toISOString() },
    ];
    let done = false; let lastErr: any = null;
    for (const p of payloads) { const res: any = await supabase.from("hospital_admissions").update(p).eq("id", dischargeRow.id); if (!res.error) { done = true; break; } lastErr = res.error; const msg = String(res.error?.message || "").toLowerCase(); if (!msg.includes("column") && !msg.includes("does not exist")) break; }
    if (!done) { setDischargeBusy(false); toast.error(lastErr?.message || "Could not discharge"); return; }
    if (dischargeRow.encounter_id) { await supabase.from("hospital_encounters").update({ stage: "billing", status: "open" } as never).eq("id", dischargeRow.encounter_id); }
    setDischargeBusy(false);
    toast.success(`✓ ${dischargeRow.patient?.full_name || "Patient"} discharged — Bed ${dischargeRow.bed_number} free. Sent to Billing for final bill.`);
    setDischargeRow(null); await load();
  }
  const stats = [
    { label: "Currently admitted", value: active.filter((r) => r.status === "admitted").length, icon: BedDouble, color: BLUE, bg: "bg-blue-50", sub: `${occupiedBeds} of ${totalBeds} beds used` },
    { label: "Under observation", value: active.filter((r) => r.status === "observation").length, icon: Eye, color: "#F59E0B", bg: "bg-amber-50", sub: "Observation — not yet admitted" },
    { label: "Awaiting admission", value: awaiting.length, icon: Clock, color: "#7C3AED", bg: "bg-violet-50", sub: "Doctor sent to Admit to Ward" },
    { label: "Admitted today", value: admittedToday, icon: Users, color: TEAL, bg: "bg-teal-50", sub: "New admissions today" },
    { label: "Discharged today", value: dischargedToday, icon: LogOut, color: "#059669", bg: "bg-emerald-50", sub: "Beds freed today" },
    { label: "Average stay (days)", value: avgStay, icon: Clock, color: "#DB2777", bg: "bg-pink-50", sub: `${discharged.length} discharges total` },
  ];
  const flow = [
    { label: "Waiting for vitals", value: counts.triage },
    { label: "With the doctor", value: counts.doctor },
    { label: "Lab & radiology", value: counts.diagnostics },
    { label: "Pharmacy", value: counts.pharmacy },
    { label: "Billing", value: counts.billing },
    { label: "Injections due", value: counts.injections },
    { label: "On oxygen / ordered", value: counts.oxygen },
  ];
  const maxFlow = Math.max(1, ...flow.map((f) => f.value));
  const list = (items: Row[], showActions: boolean) =>
    items.length === 0 ? (<p className="p-6 text-sm text-muted-foreground text-center">No patients here.</p>) : (
      <ul className="divide-y">
        {items.map((r) => {
          const diag = r.diagnosis || r.encounter?.diagnosis || reasonOf(r);
          return (
          <li key={r.id} className="flex flex-wrap items-start justify-between gap-3 p-4 hover:bg-blue-50/50">
            <div className="flex gap-3 min-w-0 flex-1">
              <div className="w-11 h-11 shrink-0 rounded-full flex items-center justify-center text-white font-black" style={{ background: r.status === "admitted" ? BLUE : r.status === "observation" ? "#F59E0B" : "#059669" }}>{initials(r.patient?.full_name)}</div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2"><button type="button" onClick={() => setDetailRow(r)} className="font-black hover:underline cursor-pointer">{r.patient?.full_name ?? "Patient"}</button><span className="text-xs text-muted-foreground">MRN: {r.patient?.mrn || "—"}</span><AdmissionStatusBadge status={r.status} /><span className="text-xs font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">{payerOf(r)}{r.patient?.nhis_id ? ` • ${r.patient.nhis_id}` : ""}{r.patient?.hmo_name ? ` • ${r.patient.hmo_name}` : ""}</span></div>
                <p className="text-xs text-muted-foreground mt-0.5 flex flex-wrap gap-2"><span className="inline-flex items-center gap-1"><Phone className="h-3 w-3" />{r.patient?.phone || "No phone"}</span><span>Age: {calcAge(r.patient?.date_of_birth)}</span><span>• {wardOf(r)} • Bed {r.bed_number}</span><span>• Dr. {doctorOf(r)}</span></p>
                <p className="text-sm mt-1"><span className="font-black flex items-center gap-1"><Stethoscope className="h-3 w-3 text-primary" />Diagnosis:</span> <span className="font-medium">{diag || "—"}</span>{r.encounter?.diagnosis_code ? <span className="ml-2 text-xs bg-blue-600 text-white px-2 py-0.5 rounded-full font-bold">{r.encounter.diagnosis_code}</span> : null}</p>
                <p className="text-xs text-muted-foreground mt-0.5">Admitted {fmtDate(r.admitted_at)} {fmtTime(r.admitted_at)} • {r.discharged_at ? `Stayed ${days(r.admitted_at, r.discharged_at)} day(s) • Discharged ${fmtDate(r.discharged_at)}` : `Day ${days(r.admitted_at) + 1} on ward`}{r.discharge_notes ? ` • ${r.discharge_notes}` : ""}</p>
              </div>
            </div>
            {showActions ? (
              <div className="flex flex-wrap gap-1 shrink-0">
                {r.status === "observation" ? <Button size="sm" variant="outline" className="rounded-full" onClick={() => void setStatus(r.id, "admitted")}>Admit</Button> : null}
                {r.encounter_id ? <Button size="sm" className="rounded-full text-white cursor-pointer" style={{ background: BLUE }} onClick={() => void continueCare(r.encounter_id!)}>Prescribe / Labs</Button> : null}
                <Button size="sm" variant="outline" className="rounded-full cursor-pointer" onClick={() => { setTransferRow(r); setTransferForm({ ward_name: wardOf(r), bed_number: "", reason: "" }); }}>Transfer</Button>
                <Button size="sm" variant="outline" className="rounded-full cursor-pointer" onClick={() => setDetailRow(r)}>View</Button>
                <Button size="sm" variant="outline" className="rounded-full cursor-pointer border-emerald-600 text-emerald-700" onClick={() => { setDischargeRow(r); setDischargeForm({ outcome: "Recovered", summary: "", follow_up: "" }); }}>Discharge</Button>
              </div>
            ) : null}
          </li>
          );
        })}
      </ul>
    );
  return (
    <HospitalPortalShell module="private_emr" ctx={ctx} title="Admissions & wards" description="Admit to ward, manage beds, transfer and discharge — all in one place." allowed={["doctor", "nurse", "hospital_staff", "hospital_admin"]}>
      <div className="space-y-4">
        <div className="rounded-2xl p-5 text-white shadow-lg flex flex-wrap justify-between gap-3 items-center" style={{ background: `linear-gradient(135deg, ${BLUE} 0%, #003A8C 55%, ${TEAL} 100%)` }}>
          <div><h2 className="text-xl font-black">🏥 Admissions & Wards</h2><p className="text-sm text-blue-100 mt-0.5">Admit to Ward • Beds • Transfers • Discharges — {occupiedBeds} patients on wards now • {occupancyPct}% occupancy</p><p className="text-xs text-blue-200 mt-1">Doctor → Admit to Ward → This page → Pick free bed → Admit → Ward care → Discharge → Billing</p></div>
          <div className="flex gap-2 flex-wrap"><Button onClick={openAdmitNew} className="rounded-full bg-white text-black font-black px-5 py-3 hover:bg-blue-50 cursor-pointer"><Plus className="h-4 w-4 mr-1" />+ ADMIT NEW PATIENT</Button><Button onClick={() => void load()} className="rounded-full bg-white/20 text-white font-black px-4 py-3 cursor-pointer">↻ Refresh</Button></div>
        </div>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-6">
          {stats.map((s) => (
            <Card key={s.label} className="rounded-2xl border-2 hover:shadow-md transition overflow-hidden"><CardContent className={`p-4 ${s.bg}`}><div className="flex items-center justify-between text-xs font-bold text-muted-foreground">{s.label}<s.icon className="h-5 w-5" style={{ color: s.color }} /></div><div className="mt-1 text-3xl font-black tabular-nums" style={{ color: s.color }}>{s.value}</div><p className="text-xs text-muted-foreground mt-0.5">{s.sub}</p></CardContent></Card>
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="rounded-2xl border-2"><CardHeader className="pb-2"><CardTitle className="text-base flex items-center gap-2"><Building2 className="h-5 w-5" style={{ color: BLUE }} />Ward Occupancy — {occupiedBeds} / {totalBeds} beds • {occupancyPct}%</CardTitle></CardHeader><CardContent className="space-y-2"><div className="h-3 bg-gray-100 rounded-full overflow-hidden"><div className="h-full rounded-full transition-all" style={{ width: `${occupancyPct}%`, background: occupancyPct > 85 ? "#DC2626" : occupancyPct > 65 ? "#F59E0B" : TEAL }} /></div><div className="grid grid-cols-2 gap-2 mt-1">{wards.map((w) => (<button key={w.name} type="button" onClick={() => setWardFilter(w.name)} className={`text-left rounded-xl border-2 p-3 cursor-pointer hover:shadow ${wardFilter === w.name ? "border-blue-600 bg-blue-50" : "bg-white"}`}><div className="flex justify-between text-xs font-black"><span>{w.icon} {w.name}</span><span style={{ color: w.color }}>{w.occupied}/{w.capacity}</span></div><div className="h-2 bg-gray-100 rounded-full overflow-hidden mt-2"><div className="h-full rounded-full" style={{ width: `${w.pct}%`, background: w.color }} /></div><p className="text-xs text-muted-foreground mt-1">{w.free} free • {w.pct}% full • Click to filter</p></button>))}</div>{wardFilter !== "All" ? <Button size="sm" variant="outline" className="rounded-full w-full mt-1" onClick={() => setWardFilter("All")}>Clear ward filter — Show All</Button> : null}</CardContent></Card>
          <Card className="rounded-2xl border-2"><CardHeader className="pb-2"><CardTitle className="text-base flex items-center gap-2"><Activity className="h-5 w-5" style={{ color: TEAL }} />Hospital workflow right now</CardTitle></CardHeader><CardContent className="space-y-2">{flow.map((f) => (<div key={f.label}><div className="flex justify-between text-sm"><span>{f.label}</span><span className="font-bold tabular-nums">{f.value}</span></div><div className="mt-1 h-2 overflow-hidden rounded-full bg-secondary"><div className="h-full rounded-full bg-primary" style={{ width: `${(f.value / maxFlow) * 100}%` }} /></div></div>))}<Button size="sm" className="w-full rounded-full text-white mt-2 cursor-pointer" style={{ background: BLUE }} onClick={() => navigate({ to: "/hospital-doctor" as never })}>Go to Doctor Workstation →</Button></CardContent></Card>
          <Card className="rounded-2xl border-2 border-violet-300 bg-violet-50/50"><CardHeader className="pb-2"><CardTitle className="text-base flex items-center gap-2">⏳ Awaiting Admission — From Doctor ({awaiting.length})</CardTitle></CardHeader><CardContent className="space-y-2 max-h-[420px] overflow-y-auto">{awaiting.length === 0 ? <p className="text-sm text-muted-foreground bg-white rounded-xl p-3">✓ No one waiting. When Doctor clicks <b>Admit to Ward</b>, the patient appears here.</p> : null}{awaiting.map((a) => (<div key={a.id} className="bg-white rounded-xl border-2 p-3"><div className="flex justify-between gap-2"><div><p className="font-black">{a.patient?.full_name || "Patient"}</p><p className="text-xs text-muted-foreground">MRN: {a.patient?.mrn || "—"} • {a.patient?.phone || "No phone"}</p><p className="text-xs mt-1"><b>Diagnosis:</b> {a.diagnosis || a.chief_complaint || "—"}{a.diagnosis_code ? ` (${a.diagnosis_code})` : ""}</p></div><Button size="sm" className="rounded-full text-white shrink-0 cursor-pointer" style={{ background: BLUE }} onClick={() => openAdmitForAwaiting(a)}>Admit →</Button></div></div>))}</CardContent></Card>
        </div>
        <Card className="rounded-2xl border-2">
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2"><CardTitle className="text-base">Inpatients {wardFilter !== "All" ? `• ${wardFilter}` : ""}</CardTitle><div className="flex gap-2 flex-wrap"><div className="relative"><Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" /><Input className="max-w-xs rounded-full pl-9" placeholder="Search name, MRN, ward, bed, diagnosis" value={q} onChange={(e) => setQ(e.target.value)} /></div><Button onClick={openAdmitNew} className="rounded-full text-white font-black cursor-pointer" style={{ background: BLUE }}><Plus className="h-4 w-4 mr-1" />Admit Patient</Button></div></CardHeader>
          <CardContent className="p-0">
            <Tabs defaultValue="active">
              <TabsList className="mx-4"><TabsTrigger value="active">On the ward ({filter(active).length})</TabsTrigger><TabsTrigger value="awaiting">Awaiting ({awaiting.length})</TabsTrigger><TabsTrigger value="discharged">Discharged ({filter(discharged).length})</TabsTrigger></TabsList>
              <TabsContent value="active">{loading ? <p className="p-6 text-sm text-muted-foreground text-center">Loading admissions...</p> : list(filter(active), true)}</TabsContent>
              <TabsContent value="awaiting"><div className="p-4 space-y-2">{awaiting.length === 0 ? <p className="text-sm text-muted-foreground text-center py-6">No patients awaiting admission.</p> : awaiting.map((a) => (<div key={a.id} className="flex flex-wrap justify-between gap-2 border rounded-xl p-3 bg-violet-50"><div><p className="font-bold">{a.patient?.full_name} <span className="text-xs text-muted-foreground">• {a.patient?.mrn}</span></p><p className="text-xs">Diagnosis: {a.diagnosis || a.chief_complaint || "—"}</p></div><Button size="sm" className="rounded-full text-white cursor-pointer" style={{ background: BLUE }} onClick={() => openAdmitForAwaiting(a)}>Admit to Ward →</Button></div>))}</div></TabsContent>
              <TabsContent value="discharged">{list(filter(discharged), false)}</TabsContent>
            </Tabs>
          </CardContent>
        </Card>
        <p className="text-sm text-muted-foreground">To admit a new patient, click <b>+ ADMIT NEW PATIENT</b> above, or open their record below and click Admit Patient.</p>
        <PatientChartLookup hospitalId={hospitalId} />
      </div>
      {admitOpen ? (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto" onClick={() => !admitBusy && setAdmitOpen(false)}>
          <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden my-4" onClick={(e) => e.stopPropagation()}>
            <div className="p-5 text-white" style={{ background: `linear-gradient(135deg, ${BLUE}, ${TEAL})` }}><div className="flex justify-between gap-2"><div><h3 className="font-black text-lg">🏥 Admit Patient to Ward</h3><p className="text-sm text-blue-100">Pick patient → Pick ward → Pick FREE bed → Admit. Bed is blocked if occupied.</p></div><button onClick={() => !admitBusy && setAdmitOpen(false)} className="bg-white text-black rounded-lg px-3 py-1 font-black h-fit">✕</button></div></div>
            <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
              {!admitPatient ? (<div><label className="text-xs font-black uppercase">1. Search patient by name / MRN / phone *</label><Input value={admitSearch} onChange={(e) => { setAdmitSearch(e.target.value); if (e.target.value.trim().length >= 2) void searchPatients(e.target.value.trim()); }} placeholder="Type at least 2 letters — e.g. John, MRN..." className="mt-1 rounded-xl" /><div className="space-y-1 mt-2 max-h-[180px] overflow-y-auto">{admitSearching ? <p className="text-xs text-muted-foreground">Searching...</p> : null}{admitResults.map((pt: any) => (<button key={pt.id} type="button" onClick={() => { setAdmitPatient(pt); setAdmitResults([]); }} className="w-full text-left border rounded-xl p-3 hover:bg-blue-50 cursor-pointer flex justify-between gap-2"><span><b>{pt.full_name}</b><br /><span className="text-xs text-muted-foreground">MRN: {pt.mrn} • {pt.phone || "No phone"} • {pt.payer_type || ""}</span></span><ChevronRight className="h-4 w-4 mt-1" /></button>))}{admitSearch.trim().length >= 2 && !admitSearching && admitResults.length === 0 ? <p className="text-xs text-muted-foreground bg-amber-50 border rounded-xl p-2">No patient found. Check spelling or register patient at Reception first.</p> : null}</div></div>) : (<div className="rounded-xl bg-blue-50 border-2 border-blue-200 p-3 flex justify-between gap-2"><div><p className="font-black">{admitPatient.full_name}</p><p className="text-xs text-muted-foreground">MRN: {admitPatient.mrn} • Phone: {admitPatient.phone || "—"} • Age: {calcAge(admitPatient.date_of_birth)} • {admitPatient.payer_type || ""}{admitPatient.nhis_id ? ` • NHIS: ${admitPatient.nhis_id}` : ""}{admitPatient.hmo_name ? ` • ${admitPatient.hmo_name}` : ""}</p>{admitEncounterId ? <p className="text-xs font-bold text-blue-700 mt-0.5">From Doctor — Awaiting Admission (Encounter {admitEncounterId.slice(0, 8)})</p> : null}</div><button onClick={() => setAdmitPatient(null)} className="text-xs font-bold underline shrink-0">Change patient</button></div>)}
              <div className="grid md:grid-cols-2 gap-3"><div><label className="text-xs font-black uppercase">2. Ward *</label><select value={admitForm.ward_name} onChange={(e) => setAdmitForm((f) => ({ ...f, ward_name: e.target.value, bed_number: "" }))} className="w-full mt-1 rounded-xl border-2 p-3 font-bold bg-white">{WARDS.map((w) => { const occ = wards.find((x) => x.name === w.name)?.occupied ?? 0; return <option key={w.name} value={w.name}>{w.icon} {w.name} — {occ}/{w.capacity} used, {w.capacity - occ} free</option>; })}</select></div><div><label className="text-xs font-black uppercase">3. Bed — FREE beds only *</label><select value={admitForm.bed_number} onChange={(e) => setAdmitForm((f) => ({ ...f, bed_number: e.target.value }))} className="w-full mt-1 rounded-xl border-2 p-3 font-bold bg-white"><option value="">— Select free bed —</option>{bedList(WARDS.find((w) => w.name === admitForm.ward_name)?.capacity || 20).map((b) => { const occ = isBedOccupied(admitForm.ward_name, b); return <option key={b} value={b} disabled={occ}>{occ ? `Bed ${b} — OCCUPIED ❌` : `Bed ${b} — FREE ✓`}</option>; })}</select></div></div>
              <div><label className="text-xs font-black uppercase">Admission reason / Diagnosis *</label><Input value={admitForm.admission_reason} onChange={(e) => setAdmitForm((f) => ({ ...f, admission_reason: e.target.value }))} placeholder="e.g. Severe malaria, Pneumonia, Post-op observation" className="mt-1 rounded-xl" /></div>
              <div className="grid md:grid-cols-2 gap-3"><div><label className="text-xs font-black uppercase">Diagnosis (if different)</label><Input value={admitForm.diagnosis} onChange={(e) => setAdmitForm((f) => ({ ...f, diagnosis: e.target.value }))} placeholder="Diagnosis code / full diagnosis" className="mt-1 rounded-xl" /></div><div><label className="text-xs font-black uppercase">Attending doctor *</label><Input value={admitForm.attending_doctor} onChange={(e) => setAdmitForm((f) => ({ ...f, attending_doctor: e.target.value }))} placeholder="Dr. Name" className="mt-1 rounded-xl" /></div></div>
              <div className="grid md:grid-cols-2 gap-3"><div><label className="text-xs font-black uppercase">Expected stay (days)</label><Input type="number" min={1} value={admitForm.expected_days} onChange={(e) => setAdmitForm((f) => ({ ...f, expected_days: e.target.value }))} className="mt-1 rounded-xl" /></div><div><label className="text-xs font-black uppercase">Notes (optional)</label><Input value={admitForm.notes} onChange={(e) => setAdmitForm((f) => ({ ...f, notes: e.target.value }))} placeholder="Allergies, special care..." className="mt-1 rounded-xl" /></div></div>
              <div className="flex gap-2"><Button variant="outline" className="flex-1 rounded-full font-black" disabled={admitBusy} onClick={() => setAdmitOpen(false)}>Cancel</Button><Button disabled={admitBusy || !admitPatient} onClick={() => void submitAdmit()} className="flex-[2] rounded-full font-black text-white py-3 cursor-pointer disabled:opacity-50" style={{ background: BLUE }}>{admitBusy ? "ADMITTING..." : `✓ CONFIRM ADMIT — ${admitForm.ward_name} Bed ${admitForm.bed_number || "?"}`}</Button></div>
            </div>
          </div>
        </div>
      ) : null}
      {transferRow ? (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => !transferBusy && setTransferRow(null)}><div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl" onClick={(e) => e.stopPropagation()}><div className="flex justify-between"><h3 className="font-black text-lg flex items-center gap-2"><ArrowRightLeft className="h-5 w-5" style={{ color: BLUE }} />Transfer Patient</h3><button onClick={() => setTransferRow(null)} className="font-black">✕</button></div><p className="text-sm text-muted-foreground mt-1">{transferRow.patient?.full_name} • Now: {wardOf(transferRow)} Bed {transferRow.bed_number}</p><div className="space-y-3 mt-4"><div><label className="text-xs font-black uppercase">New ward</label><select value={transferForm.ward_name} onChange={(e) => setTransferForm((f) => ({ ...f, ward_name: e.target.value, bed_number: "" }))} className="w-full mt-1 rounded-xl border-2 p-3 bg-white font-bold">{WARDS.map((w) => <option key={w.name} value={w.name}>{w.name}</option>)}</select></div><div><label className="text-xs font-black uppercase">New bed — FREE only</label><select value={transferForm.bed_number} onChange={(e) => setTransferForm((f) => ({ ...f, bed_number: e.target.value }))} className="w-full mt-1 rounded-xl border-2 p-3 bg-white font-bold"><option value="">— Select —</option>{bedList(WARDS.find((w) => w.name === transferForm.ward_name)?.capacity || 20).map((b) => { const occ = isBedOccupied(transferForm.ward_name, b, transferRow.id); return <option key={b} value={b} disabled={occ}>{occ ? `Bed ${b} — OCCUPIED` : `Bed ${b} — FREE`}</option>; })}</select></div><div><label className="text-xs font-black uppercase">Reason for transfer</label><Input value={transferForm.reason} onChange={(e) => setTransferForm((f) => ({ ...f, reason: e.target.value }))} placeholder="e.g. Needs closer monitoring" className="mt-1 rounded-xl" /></div><div className="flex gap-2"><Button variant="outline" className="flex-1 rounded-full" onClick={() => setTransferRow(null)}>Cancel</Button><Button disabled={transferBusy} onClick={() => void submitTransfer()} className="flex-1 rounded-full text-white font-black cursor-pointer" style={{ background: BLUE }}>{transferBusy ? "MOVING..." : "Confirm Transfer →"}</Button></div></div></div></div>
      ) : null}
      {dischargeRow ? (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => !dischargeBusy && setDischargeRow(null)}><div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl" onClick={(e) => e.stopPropagation()}><div className="flex justify-between"><h3 className="font-black text-lg flex items-center gap-2"><LogOut className="h-5 w-5 text-emerald-600" />Discharge Patient</h3><button onClick={() => setDischargeRow(null)} className="font-black">✕</button></div><p className="text-sm mt-1">{dischargeRow.patient?.full_name} • {wardOf(dischargeRow)} Bed {dischargeRow.bed_number} • Stayed {days(dischargeRow.admitted_at) + 1} day(s)</p><div className="space-y-3 mt-4"><div><label className="text-xs font-black uppercase">Outcome</label><select value={dischargeForm.outcome} onChange={(e) => setDischargeForm((f) => ({ ...f, outcome: e.target.value }))} className="w-full mt-1 rounded-xl border-2 p-3 bg-white font-bold"><option>Recovered</option><option>Improved — Discharge on medication</option><option>Referred to another facility</option><option>Discharged against medical advice</option><option>Deceased</option></select></div><div><label className="text-xs font-black uppercase">Discharge summary *</label><textarea value={dischargeForm.summary} onChange={(e) => setDischargeForm((f) => ({ ...f, summary: e.target.value }))} placeholder="Condition on discharge, drugs given, home care..." className="w-full mt-1 rounded-xl border-2 p-3 text-sm min-h-[90px]" /></div><div><label className="text-xs font-black uppercase">Follow-up</label><Input value={dischargeForm.follow_up} onChange={(e) => setDischargeForm((f) => ({ ...f, follow_up: e.target.value }))} placeholder="e.g. Review in 7 days at OPD" className="mt-1 rounded-xl" /></div><div className="flex gap-2"><Button variant="outline" className="flex-1 rounded-full" onClick={() => setDischargeRow(null)}>Cancel</Button><Button disabled={dischargeBusy} onClick={() => void submitDischarge()} className="flex-1 rounded-full bg-emerald-600 text-white font-black cursor-pointer">{dischargeBusy ? "DISCHARGING..." : "✓ Confirm Discharge — Free Bed"}</Button></div><p className="text-xs text-muted-foreground">Discharge frees the bed immediately and sends patient to Billing for final bill.</p></div></div></div>
      ) : null}
      {detailRow ? (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setDetailRow(null)}><div className="bg-white rounded-2xl max-w-lg w-full p-5 shadow-2xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}><div className="flex justify-between"><h3 className="font-black text-lg flex items-center gap-2"><FileText className="h-5 w-5" style={{ color: BLUE }} />Admission Detail</h3><button onClick={() => setDetailRow(null)} className="font-black">✕</button></div><div className="mt-3 space-y-2 text-sm"><div className="flex gap-3 items-center"><div className="w-12 h-12 rounded-full flex items-center justify-center text-white font-black" style={{ background: BLUE }}>{initials(detailRow.patient?.full_name)}</div><div><p className="font-black text-base">{detailRow.patient?.full_name}</p><p className="text-xs text-muted-foreground">MRN: {detailRow.patient?.mrn} • Phone: {detailRow.patient?.phone || "—"} • Age: {calcAge(detailRow.patient?.date_of_birth)} • {payerOf(detailRow)}</p></div></div><div className="rounded-xl bg-blue-50 border p-3"><p><b>Diagnosis:</b> {detailRow.diagnosis || detailRow.encounter?.diagnosis || reasonOf(detailRow) || "—"}</p><p className="text-xs text-muted-foreground mt-0.5">Complaint: {detailRow.encounter?.chief_complaint || "—"} • Code: {detailRow.encounter?.diagnosis_code || "—"}</p></div><p><b>Ward:</b> {wardOf(detailRow)} • <b>Bed:</b> {detailRow.bed_number} • <b>Status:</b> {detailRow.status}</p><p><b>Doctor:</b> {doctorOf(detailRow)}</p><p><b>Admitted:</b> {fmtDate(detailRow.admitted_at)} {fmtTime(detailRow.admitted_at)} • <b>Day:</b> {days(detailRow.admitted_at) + 1}</p>{detailRow.discharged_at ? <p><b>Discharged:</b> {fmtDate(detailRow.discharged_at)} {fmtTime(detailRow.discharged_at)} • Stayed {days(detailRow.admitted_at, detailRow.discharged_at)} day(s)</p> : null}{detailRow.notes || detailRow.discharge_notes ? <p><b>Notes:</b> {detailRow.notes || detailRow.discharge_notes}</p> : null}<div className="flex gap-2 pt-2">{detailRow.status !== "discharged" ? (<><Button size="sm" className="rounded-full text-white cursor-pointer" style={{ background: BLUE }} onClick={() => { if (detailRow.encounter_id) void continueCare(detailRow.encounter_id); }}>Prescribe / Labs</Button><Button size="sm" variant="outline" className="rounded-full cursor-pointer" onClick={() => { setDetailRow(null); setDischargeRow(detailRow); setDischargeForm({ outcome: "Recovered", summary: "", follow_up: "" }); }}>Discharge</Button></>) : <Badge className="rounded-full bg-emerald-600">Discharged</Badge>}</div></div></div></div>
      ) : null}
    </HospitalPortalShell>
  );
}
