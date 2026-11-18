// @ts-nocheck
import { createFileRoute } from "@tanstack/react-router";
import { PatientProfilePremium } from "@/components/hospital/patient-profile-premium";
import { useCallback, useEffect, useState, useMemo, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useHospital } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Stethoscope, FileText, Activity, Search, Play, Eye, Pill, FlaskConical, Scan, Plus, Trash2, X, Mic, MicOff, Brain, PackageCheck, ClipboardList, ImageIcon, ClipboardCheck, History, ArrowRight, Users, BarChart3, CheckCircle, Award, LayoutDashboard, EyeIcon, Send, Bell, Video, Globe, Wifi, PhoneCall, HeartPulse, Sparkles, Lock } from "lucide-react";
import { toast } from "sonner";

const MED_TYPE_OPTIONS: [string, string][] = [["oral", "Oral tablet/capsule"], ["syrup", "Oral syrup/suspension"], ["iv", "IV injection"], ["im", "IM injection"], ["sc", "Subcutaneous (SC)"], ["id", "Intradermal (ID)"], ["infusion", "IV infusion/drip"], ["sublingual", "Sublingual"], ["topical", "Topical cream/ointment"], ["inhalation", "Inhaler/Nebuliser"], ["eye", "Eye drops"], ["ear", "Ear drops"], ["nasal", "Nasal spray/drops"], ["rectal", "Rectal/Suppository"], ["vaginal", "Vaginal pessary"], ["transdermal", "Transdermal patch"]];

export function parseLabReport(result_notes?: string | null) {
  if (!result_notes) return [];
  const out: any[] = [];
  const parts = String(result_notes).split(/=== TEST:\s*/);
  for (const part of parts) {
    if (!part.trim()) continue;
    const end = part.indexOf(" ===");
    if (end === -1) continue;
    const test = part.slice(0, end).trim();
    const body = part.slice(end + 4);
    const paramSec = body.split(/REMARKS_SECTION|REMARKS/i);
    const paramLines = (paramSec[0] || "").split("\n").map((l: string) => l.trim()).filter((l: string) => l && !/PARAMETER/i.test(l) && l.includes(":"));
    const params = paramLines.map((l: string) => { const i = l.indexOf(":"); return { name: l.slice(0, i).trim(), value: l.slice(i + 1).trim() }; });
    const remarks = (paramSec[1] || "").replace(/^[:\s]+/, "").trim();
    out.push({ test, params, remarks });
  }
  return out;
}

export const Route = createFileRoute("/_authenticated/hospital-doctor-dashboard")({ component: DoctorBeautifulDashboard });

type PrescriptionRow = { id: string; drug_code: string; drug_description: string; price: number; percentage?: number; source: string; hmo: string; qty_once: string; time_freq: string; freq_period: string; presc_period: string; total_qty: string; remarks: string; route: string; };
type AiSug = { drug: string; dose: string; freq: string; days: string; total: string; route: string; price: number; reason: string; note: string };

const TIME_FREQ_OPTIONS = ["OD", "BD", "TDS", "QID", "QDS", "PRN", "STAT", "Nocte", "Mane"];
const FREQ_PERIOD_OPTIONS = ["Hour", "Day", "Week"];
const PRESC_PERIOD_OPTIONS = ["1", "3", "5", "7", "10", "14", "21", "30", "60", "90"];
const QTY_ONCE_OPTIONS = ["0.5", "1", "2", "1 tab", "2 tabs", "5ml", "10ml"];

const AI_RX_KB: Record<string, { warning: string; meds: AiSug[] }> = {
  malaria: { warning: "Confirm with malaria test.", meds: [{ drug: "Artemether / Lumefantrine 80/480mg", dose: "1 tab", freq: "BD", days: "3", total: "6", route: "oral", price: 0, reason: "First-line malaria", note: "Review" }, { drug: "Paracetamol 500mg", dose: "1 tab", freq: "TDS", days: "3", total: "9", route: "oral", price: 0, reason: "Fever", note: "Review" }, { drug: "Folic Acid 5mg", dose: "1 tab", freq: "OD", days: "14", total: "14", route: "oral", price: 0, reason: "Anaemia", note: "Review" }] },
  typhoid: { warning: "Confirm Widal/culture.", meds: [{ drug: "Ciprofloxacin 500mg", dose: "1 tab", freq: "BD", days: "7", total: "14", route: "oral", price: 0, reason: "Typhoid", note: "Review" }, { drug: "Paracetamol 500mg", dose: "1 tab", freq: "TDS", days: "5", total: "15", route: "oral", price: 0, reason: "Fever", note: "Review" }] },
  respiratory: { warning: "Check SpO2.", meds: [{ drug: "Amoxicillin 500mg", dose: "1 tab", freq: "TDS", days: "5", total: "15", route: "oral", price: 0, reason: "Bacterial", note: "Review" }, { drug: "Cetirizine 10mg", dose: "1 tab", freq: "OD", days: "5", total: "5", route: "oral", price: 0, reason: "Catarrh", note: "Review" }] },
  diarrhoea: { warning: "ORS first.", meds: [{ drug: "Oral Rehydration Salts (ORS)", dose: "1 sachet", freq: "PRN", days: "3", total: "6", route: "oral", price: 0, reason: "Rehydration", note: "Review" }, { drug: "Zinc Sulphate 20mg", dose: "1 tab", freq: "OD", days: "10", total: "10", route: "oral", price: 0, reason: "Diarrhoea", note: "Review" }] },
  hypertension: { warning: "Check BP twice.", meds: [{ drug: "Amlodipine 5mg", dose: "1 tab", freq: "OD", days: "30", total: "30", route: "oral", price: 0, reason: "BP", note: "Review" }] },
  diabetes: { warning: "Check sugar.", meds: [{ drug: "Metformin 500mg", dose: "1 tab", freq: "BD", days: "30", total: "60", route: "oral", price: 0, reason: "Sugar", note: "Review" }] },
  asthma: { warning: "Check SpO2.", meds: [{ drug: "Salbutamol Inhaler 100mcg", dose: "2 puffs", freq: "PRN", days: "30", total: "1", route: "inhalation", price: 0, reason: "Reliever", note: "Review" }] },
  uti: { warning: "Check pregnancy.", meds: [{ drug: "Nitrofurantoin 100mg", dose: "1 tab", freq: "BD", days: "5", total: "10", route: "oral", price: 0, reason: "UTI", note: "Review" }] },
  skin: { warning: "Check allergy.", meds: [{ drug: "Cetirizine 10mg", dose: "1 tab", freq: "OD", days: "5", total: "5", route: "oral", price: 0, reason: "Itch", note: "Review" }] },
  pain: { warning: "Check cause.", meds: [{ drug: "Paracetamol 500mg", dose: "1 tab", freq: "TDS", days: "3", total: "9", route: "oral", price: 0, reason: "Pain", note: "Review" }, { drug: "Ibuprofen 400mg", dose: "1 tab", freq: "TDS", days: "3", total: "9", route: "oral", price: 0, reason: "Pain", note: "Review" }] },
  antenatal: { warning: "Antenatal - check BP, urine, Hb.", meds: [{ drug: "Folic Acid 5mg", dose: "1 tab", freq: "OD", days: "30", total: "30", route: "oral", price: 0, reason: "ANC", note: "Review" }, { drug: "Ferrous Sulphate 200mg + Folic Acid", dose: "1 tab", freq: "OD", days: "30", total: "30", route: "oral", price: 0, reason: "Anaemia", note: "Review" }] },
};

function getAiSuggestionsForDx(text: string): { meds: AiSug[]; warning: string; matched: string[] } {
  const t = String(text || "").toLowerCase();
  const out: AiSug[] = []; const matched: string[] = []; const warnings: string[] = [];
  const push = (key: keyof typeof AI_RX_KB, label: string) => { if (matched.includes(label)) return; matched.push(label); warnings.push(AI_RX_KB[key].warning); AI_RX_KB[key].meds.forEach(m => { if (!out.find(x => x.drug === m.drug)) out.push(m); }); };
  if (t.includes("malaria") || t.includes("b54")) push("malaria", "Malaria");
  if (t.includes("typhoid") || t.includes("a01")) push("typhoid", "Typhoid");
  if (t.includes("diarr") || t.includes("gastro") || t.includes("a09")) push("diarrhoea", "Gastroenteritis");
  if (t.includes("cough") || t.includes("cold") || t.includes("catarrh") || t.includes("respiratory") || t.includes("j06")) push("respiratory", "Respiratory");
  if (t.includes("hypertension") || t.includes("high bp") || t.includes("i10")) push("hypertension", "Hypertension");
  if (t.includes("diabet") || t.includes("e11")) push("diabetes", "Diabetes");
  if (t.includes("asthma") || t.includes("j45")) push("asthma", "Asthma");
  if (t.includes("uti") || t.includes("urinary") || t.includes("n39")) push("uti", "UTI");
  if (t.includes("skin") || t.includes("rash") || t.includes("l30")) push("skin", "Skin");
  if (t.includes("antenatal") || t.includes("pregnan") || t.includes("anc")) push("antenatal", "Antenatal");
  if (t.includes("pain") || t.includes("headache") || t.includes("m79") || t.includes("r51")) push("pain", "Pain");
  if (!out.length && t.includes("fever")) push("pain", "Fever");
  return { meds: out, warning: warnings.join(" | "), matched };
}

function calcAge(p: any) { if (p?.age) return Number(p.age); if (p?.date_of_birth) { const dob = new Date(p.date_of_birth); if (!isNaN(dob.getTime())) return Math.floor((Date.now() - dob.getTime()) / (365.25 * 24 * 3600 * 1000)); } return null; }
function ageGroup(age: any) { if (age === null || age === undefined) return "unknown"; return age < 18 ? "child" : "adult"; }
function genderGroup(g: any) { const s = String(g || "").toLowerCase(); if (s.startsWith("f")) return "female"; if (s.startsWith("m")) return "male"; return "unknown"; }

function RouteSelectOrCustom({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const isPreset = MED_TYPE_OPTIONS.some(([v]) => v === value);
  return (<div className="flex gap-1 min-w-[150px]"><select value={isPreset ? value : ""} onChange={e => { if (e.target.value) onChange(e.target.value); }} className="h-8 flex-1 rounded-md border bg-white px-1 text-[11px]"><option value="">Select type…</option>{MED_TYPE_OPTIONS.map(([v, label]) => <option key={v} value={v}>{label}</option>)}</select><input value={value} onChange={e => onChange(e.target.value)} placeholder="Or type: IV, IM…" className="h-8 w-[90px] rounded-md border bg-white px-2 text-[11px]" /></div>);
}

function DoctorBeautifulDashboard() {
  const ctx = useHospital();
  const hospitalId = ctx.hospital?.id;
  const myStaffId = (ctx as any).staffId || null;
  const [loading, setLoading] = useState(true);
  const [queue, setQueue] = useState<any[]>([]);
  const [reviewQueue, setReviewQueue] = useState<any[]>([]);
  const [pharmacyReview, setPharmacyReview] = useState<any[]>([]);
  const [pharmacyBusy, setPharmacyBusy] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<any>(null);
  const [view, setView] = useState<"queue" | "consult" | "review">("queue");
  const [note, setNote] = useState(""); const [saving, setSaving] = useState(false); const [savingRx, setSavingRx] = useState(false);
  const [icdSearch, setIcdSearch] = useState(""); const [icdResults, setIcdResults] = useState<any[]>([]); const [diagnoses, setDiagnoses] = useState<any[]>([]);
  const [drugSearch, setDrugSearch] = useState(""); const [drugResults, setDrugResults] = useState<any[]>([]); const [prescriptionRows, setPrescriptionRows] = useState<PrescriptionRow[]>([]);
  const [labSearch, setLabSearch] = useState(""); const [labResults, setLabResults] = useState<any[]>([]); const [labs, setLabs] = useState<any[]>([]);
  const [scanSearch, setScanSearch] = useState(""); const [scanResults, setScanResults] = useState<any[]>([]); const [scans, setScans] = useState<any[]>([]);
  const [procedureSearch, setProcedureSearch] = useState(""); const [procedureResults, setProcedureResults] = useState<any[]>([]); const [procedures, setProcedures] = useState<any[]>([]);
  const [listening, setListening] = useState(false); const [aiLoading, setAiLoading] = useState(false);
  const [rxSent, setRxSent] = useState(false);
  const [fullProfile, setFullProfile] = useState<any>(null);
  const [showProfile, setShowProfile] = useState(false);
  const [statsTab, setStatsTab] = useState<"patient" | "hospital" | "dcoramed">("hospital");
  const [diagStats, setDiagStats] = useState({ patient: 0, hospital: 0, dcoramed: 0, male: 0, female: 0, children: 0, boys: 0, girls: 0 });
  const [trendingDx, setTrendingDx] = useState<any[]>([]);
  const [aiRxEnabled, setAiRxEnabled] = useState(false); const [aiRxLoading, setAiRxLoading] = useState(false); const [aiRxSuggestion, setAiRxSuggestion] = useState<any>(null); const [aiSuggestions, setAiSuggestions] = useState<AiSug[]>([]); const [aiWarning, setAiWarning] = useState("");
  const [prevDiagnoses, setPrevDiagnoses] = useState<any[]>([]); const [prevOrders, setPrevOrders] = useState<any[]>([]); const [prevNotes, setPrevNotes] = useState<any[]>([]);
  const [resultsReady, setResultsReady] = useState<any[]>([]); const [resultsReadyNames, setResultsReadyNames] = useState<string[]>([]);
  // ===== FIX: VITALS + SENT LISTS (persist until finish) =====
  const [vitalsForm, setVitalsForm] = useState({ bp: "", temp: "", pulse: "", spo2: "", weight: "", height: "", resp: "" });
  const [vitalsSaving, setVitalsSaving] = useState(false);
  const [sentRxList, setSentRxList] = useState<any[]>([]);
  const [sentDiagList, setSentDiagList] = useState<any[]>([]);
  const [consultationFinished, setConsultationFinished] = useState(false);
  const [diagTextForSave, setDiagTextForSave] = useState("");

  // ===== ONLINE BOOKING =====
  const [onlineQueue, setOnlineQueue] = useState<any[]>([]);
  const [onlineFilter, setOnlineFilter] = useState<"all" | "online_consult" | "hospital_visit">("all");
  const [onlineLoading, setOnlineLoading] = useState(false);

  useEffect(() => { if (!selected) { setFullProfile(null); setShowProfile(false); setPrevDiagnoses([]); setPrevOrders([]); setPrevNotes([]); } }, [selected]);
  const [analytics, setAnalytics] = useState({ queue: 0, todaySeen: 0, totalSeen: 0, diagnoses: 0, prescriptions: 0, labs: 0, scans: 0, procedures: 0, privateQueue: 0, hmoQueue: 0, nhisQueue: 0, avgWait: 0, topDiagnosis: "-", review: 0, resultsReady: 0, online: 0, onlineConsult: 0, onlineVisit: 0 });
  const [icdLoading, setIcdLoading] = useState(false);
  const [chiefComplaint, setChiefComplaint] = useState(""); const [duration, setDuration] = useState(""); const [severity, setSeverity] = useState("Moderate"); const [onset, setOnset] = useState("Acute"); const [symptoms, setSymptoms] = useState<string[]>([]); const [historyText, setHistoryText] = useState(""); const [examText, setExamText] = useState(""); const [addDiagText, setAddDiagText] = useState(""); const [planText, setPlanText] = useState(""); const [followupText, setFollowupText] = useState("");
  const toggleSymptom = (s: string) => { setSymptoms(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]); };

  const attachedResults = useMemo(() => { if (!fullProfile) return { labs: [], scans: [], all: [] }; const diag = fullProfile.diagnosticOrders || fullProfile.labs || []; const labRes = fullProfile.labResults || []; const scanRes = fullProfile.scanResults || []; const scanOrd = fullProfile.scanOrders || []; const all = [...diag, ...labRes, ...scanRes, ...scanOrd]; const labsOnly = all.filter((o: any) => o.order_kind === 'lab' || o.tests || o.lab_name || o.test_name); const scansOnly = all.filter((o: any) => o.order_kind === 'scan' || o.scan_type || o.image_url); return { labs: labsOnly.length ? labsOnly : diag, scans: scansOnly, all: all.length ? all : diag }; }, [fullProfile]);

  const loadDiagStats = useCallback(async (patientId?: string) => {
    try {
      const { data: hosp } = await supabase.from("hospital_diagnoses").select("patient_gender,gender_group,age_group,patient_age,hospital_patient_id,diagnosis_name,description,category").eq("hospital_id", hospitalId).limit(2000);
      const { data: all } = await supabase.from("hospital_diagnoses").select("patient_gender,gender_group,age_group,patient_age,hospital_patient_id,diagnosis_name,description,category").limit(5000);
      const calc = (rows: any[]) => { const male = rows.filter(r => (r.gender_group || r.patient_gender || "").toLowerCase().startsWith("m")).length; const female = rows.filter(r => (r.gender_group || r.patient_gender || "").toLowerCase().startsWith("f")).length; const children = rows.filter(r => r.age_group === "child" || (r.patient_age !== null && r.patient_age !== undefined && Number(r.patient_age) < 18)).length; const boys = rows.filter(r => r.age_group === "child" && (r.gender_group || "").toLowerCase().startsWith("m")).length; const girls = rows.filter(r => r.age_group === "child" && (r.gender_group || "").toLowerCase().startsWith("f")).length; return { male, female, children, boys, girls }; };
      const h = calc(hosp || []); const a = calc(all || []);
      const patientCount = patientId ? (hosp || []).filter(r => r.hospital_patient_id === patientId).length : 0;
      setDiagStats({ patient: patientCount, hospital: (hosp || []).length, dcoramed: (all || []).length, male: statsTab === "dcoramed" ? a.male : h.male, female: statsTab === "dcoramed" ? a.female : h.female, children: statsTab === "dcoramed" ? a.children : h.children, boys: statsTab === "dcoramed" ? a.boys : h.boys, girls: statsTab === "dcoramed" ? a.girls : h.girls });
      const counts: Record<string, number> = {}; (hosp || []).forEach((r: any) => { const k = r.diagnosis_name || r.description || "Unknown"; counts[k] = (counts[k] || 0) + 1; }); setTrendingDx(Object.entries(counts).sort((x, y) => y[1] - x[1]).slice(0, 5).map(([name, count]) => ({ name, count })));
    } catch {}
  }, [hospitalId, statsTab]);
  useEffect(() => { if (hospitalId) loadDiagStats(selected?.patient?.id); }, [hospitalId, statsTab, selected?.patient?.id]);

  const loadOnlineBookings = useCallback(async () => {
    if (!hospitalId) return [];
    setOnlineLoading(true);
    try {
      let data: any[] = [];
      const { data: appts, error: apptErr } = await supabase.from("hospital_appointments").select("*").eq("hospital_id", hospitalId).eq("payment_status", "paid").in("status", ["booked", "waiting_vitals", "waiting_doctor", "confirmed"]).order("appointment_date", { ascending: true }).order("created_at", { ascending: true }).limit(100);
      if (!apptErr && appts?.length) data = appts;
      else {
        const { data: ob } = await supabase.from("hospital_online_bookings").select("*").eq("hospital_id", hospitalId).eq("payment_status", "paid").in("status", ["booked", "waiting_vitals", "waiting_doctor"]).order("created_at", { ascending: true }).limit(100);
        if (ob?.length) data = ob;
      }
      let enriched: any[] = data;
      if (data.length) {
        const patIds = [...new Set(data.map((d: any) => d.hospital_patient_id || d.patient_id).filter(Boolean))];
        let byP = new Map();
        if (patIds.length) {
          const { data: pats } = await supabase.from("hospital_patients").select("*").in("id", patIds);
          byP = new Map((pats || []).map((p: any) => [p.id, p]));
        }
        enriched = data.map((d: any) => {
          const pid = d.hospital_patient_id || d.patient_id;
          const pat = byP.get(pid) || { full_name: d.patient_name || d.full_name || "Online Patient", phone: d.patient_phone || d.phone || "", hmo_name: d.hmo_name || "Online Paid" };
          const isOnlineConsult = (d.booking_type === "online_consult" || d.booking_type === "consultation" || d.consultation_type === "online" || d.is_online === true || d.visit_type === "online");
          const isHospitalVisit = (d.booking_type === "hospital_visit" || d.booking_type === "visit" || d.visit_type === "hospital");
          const routedTo = d.routed_to || (isHospitalVisit ? "nurse_vitals" : "doctor");
          const waitingStage = d.status === "waiting_vitals" ? "Waiting Vitals (Nurse)" : d.status === "waiting_doctor" ? "Waiting Doctor" : isHospitalVisit ? "Waiting Vitals (Nurse)" : "Waiting Doctor";
          return { ...d, patient: pat, hospital_patient_id: pid, chief_complaint: d.reason || d.complaint || d.chief_complaint || d.notes || "Online Consultation", is_online_booking: true, is_online_consult: isOnlineConsult, is_hospital_visit: isHospitalVisit, routed_to: routedTo, waiting_stage: waitingStage, payment_ref: d.payment_reference || d.paystack_ref || d.reference || d.payment_ref || "", amount_paid: d.amount_paid || d.amount || d.consultation_fee || 0, appointment_date: d.appointment_date || d.preferred_date || d.created_at, appointment_time: d.appointment_time || d.preferred_time || "" };
        });
      }
      setOnlineQueue(enriched);
      return enriched;
    } catch (e) { console.error("online bookings", e); return []; } finally { setOnlineLoading(false); }
  }, [hospitalId]);

  // FIX: load sent items for this encounter - they stay SENT until finish
  const loadSentItems = useCallback(async (encounterId: string) => {
    if (!encounterId) { setSentRxList([]); setSentDiagList([]); return; }
    try {
      const { data: rx } = await supabase.from("hospital_prescriptions").select("*").eq("encounter_id", encounterId).order("created_at", { ascending: false });
      setSentRxList(rx || []);
      if ((rx || []).length) setRxSent(true);
      const { data: dg } = await supabase.from("hospital_diagnostic_orders").select("*").eq("encounter_id", encounterId).order("created_at", { ascending: false });
      setSentDiagList(dg || []);
    } catch {}
  }, []);

  const loadPreviousForReview = useCallback(async (encounterId: string, patientId: string) => {
    if (!encounterId || !patientId) { setPrevDiagnoses([]); setPrevOrders([]); setPrevNotes([]); return; }
    try {
      const { data: dxByEnc } = await supabase.from("hospital_diagnoses").select("*").eq("encounter_id", encounterId).order("created_at", { ascending: false });
      let dx = dxByEnc || [];
      if (!dx.length) { const { data: dxByPat } = await supabase.from("hospital_diagnoses").select("*").eq("hospital_patient_id", patientId).eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(10); dx = dxByPat || []; }
      setPrevDiagnoses(dx);
      if (dx.length) { const mapped = dx.map((d: any) => ({ code: d.icd10_code || "", description: d.diagnosis_name || d.description || "", source: "Previous" })); setDiagnoses((prev) => { const seen = new Set(prev.map((x: any) => x.code + "|" + x.description)); const add = mapped.filter((m: any) => !seen.has(m.code + "|" + m.description)); return [...prev, ...add]; }); }
      const { data: ordByEnc } = await supabase.from("hospital_diagnostic_orders").select("*").eq("encounter_id", encounterId).order("created_at", { ascending: false });
      let orders = ordByEnc || [];
      if (!orders.length) { const { data: encs } = await supabase.from("hospital_encounters").select("id").eq("hospital_patient_id", patientId).eq("hospital_id", hospitalId); const ids = (encs || []).map((e: any) => e.id); if (ids.length) { const { data: ordByPat } = await supabase.from("hospital_diagnostic_orders").select("*").in("encounter_id", ids).order("created_at", { ascending: false }).limit(50); orders = ordByPat || []; } }
      setPrevOrders(orders);
      const labNames = new Set<string>(); const scanNames = new Set<string>(); const procNames = new Set<string>();
      orders.forEach((o: any) => { (o.tests || []).forEach((t: string) => { if (o.order_kind === "lab") labNames.add(t); if (o.order_kind === "scan" || o.order_kind === "radiology" || o.order_kind === "imaging") scanNames.add(t); if (o.order_kind === "procedure") procNames.add(t); }); if (o.test_name) labNames.add(o.test_name); if (o.scan_type) scanNames.add(o.scan_type); });
      if (labNames.size) setLabs((prev) => { const seen = new Set(prev.map((x: any) => x.name)); return [...prev, ...[...labNames].filter(n => !seen.has(n)).map(n => ({ name: n, source: "Previous" }))]; });
      if (scanNames.size) setScans((prev) => { const seen = new Set(prev.map((x: any) => x.name)); return [...prev, ...[...scanNames].filter(n => !seen.has(n)).map(n => ({ name: n, source: "Previous" }))]; });
      if (procNames.size) setProcedures((prev) => { const seen = new Set(prev.map((x: any) => x.name)); return [...prev, ...[...procNames].filter(n => !seen.has(n)).map(n => ({ name: n, source: "Previous" }))]; });
      const { data: notesByEnc } = await supabase.from("hospital_clinical_notes").select("*").eq("encounter_id", encounterId).order("created_at", { ascending: false }).limit(5);
      let notes = notesByEnc || [];
      if (!notes.length) { const { data: notesByPat } = await supabase.from("hospital_clinical_notes").select("*").eq("hospital_patient_id", patientId).order("created_at", { ascending: false }).limit(5); notes = notesByPat || []; }
      setPrevNotes(notes);
      if (notes[0]) { if (notes[0].presenting_complaint) setChiefComplaint(notes[0].presenting_complaint); if (notes[0].history) setHistoryText(notes[0].history); if (notes[0].examination_findings) setExamText(notes[0].examination_findings); if (notes[0].plan) setPlanText(notes[0].plan); if (notes[0].assessment) setNote(notes[0].assessment); }
    } catch (e) { console.error("loadPreviousForReview", e); }
  }, [hospitalId]);

  const load = useCallback(async () => {
    if (!hospitalId) { setLoading(false); return; }
    setLoading(true);
    try {
      const today = new Date().toISOString().slice(0, 10);
      const online = await loadOnlineBookings();
      const { data: encounters } = await supabase.from("hospital_encounters").select("id, hospital_patient_id, stage, status, chief_complaint, created_at").eq("hospital_id", hospitalId).eq("stage", "doctor").neq("status", "completed").order("created_at", { ascending: true }).limit(100);
      let enriched: any[] = [];
      if (encounters?.length) {
        const patientIds = [...new Set(encounters.map((e: any) => e.hospital_patient_id))].filter(Boolean);
        const encIds = encounters.map((e: any) => e.id);
        const [patientsRes, vitalsRes] = await Promise.all([supabase.from("hospital_patients").select("*").in("id", patientIds), supabase.from("hospital_vitals").select("*").in("encounter_id", encIds).order("created_at", { ascending: false })]);
        const byPatient = new Map((patientsRes.data || []).map((p: any) => [p.id, p])); const byEnc = new Map(); (vitalsRes.data || []).forEach((v: any) => { if (!byEnc.has(v.encounter_id)) byEnc.set(v.encounter_id, []); byEnc.get(v.encounter_id).push(v); });
        enriched = encounters.map((e: any) => ({ ...e, patient: byPatient.get(e.hospital_patient_id), vital: (byEnc.get(e.id) || [])[0] || null, is_online_booking: false }));
      }
      setQueue(enriched);
      try { const { data: reviewEnc } = await supabase.from("hospital_encounters").select("id, hospital_patient_id, stage, status, chief_complaint, created_at").eq("hospital_id", hospitalId).or("stage.eq.review,status.eq.waiting_for_review,status.eq.awaiting_lab_result,status.eq.awaiting_scan_result,status.eq.pending_review").order("created_at", { ascending: false }).limit(100); let reviewEnriched: any[] = []; if (reviewEnc?.length) { const pIds = [...new Set(reviewEnc.map((e: any) => e.hospital_patient_id))].filter(Boolean); const { data: reviewPatients } = await supabase.from("hospital_patients").select("*").in("id", pIds); const byP = new Map((reviewPatients || []).map((p: any) => [p.id, p])); reviewEnriched = reviewEnc.map((e: any) => ({ ...e, patient: byP.get(e.hospital_patient_id) })); } setReviewQueue(reviewEnriched); } catch {}
      try { const { data: readyOrders } = await supabase.from("hospital_diagnostic_orders").select("id, encounter_id, order_kind, tests, test_name, scan_type, status, result_notes, created_at, updated_at").eq("hospital_id", hospitalId).in("status", ["completed", "result_ready", "ready", "result_published", "published", "verified"]).order("updated_at", { ascending: false }).limit(100); const ready = readyOrders || []; setResultsReady(ready); if (ready.length) { const encIds = [...new Set(ready.map((r: any) => r.encounter_id))].filter(Boolean); const { data: encsForReady } = await supabase.from("hospital_encounters").select("id, hospital_patient_id").in("id", encIds); const patIds = [...new Set((encsForReady || []).map((e: any) => e.hospital_patient_id))].filter(Boolean); if (patIds.length) { const { data: pats } = await supabase.from("hospital_patients").select("id, full_name").in("id", patIds); const byId = new Map((pats || []).map((p: any) => [p.id, p.full_name])); const encToPat = new Map((encsForReady || []).map((e: any) => [e.id, e.hospital_patient_id])); const names = ready.map((r: any) => byId.get(encToPat.get(r.encounter_id)) || "Patient").filter(Boolean); setResultsReadyNames([...new Set(names)]); } else setResultsReadyNames([]); } else setResultsReadyNames([]); } catch (e) { console.error("results ready", e); }
      try { const { data: pr } = await supabase.from("hospital_prescriptions").select("*").eq("hospital_id", hospitalId).eq("status", "requires_doctor_review").order("created_at", { ascending: true }).limit(100); let prEnriched: any[] = pr || []; if (prEnriched.length) { const pIds = [...new Set(prEnriched.map((x: any) => x.hospital_patient_id))].filter(Boolean); const { data: prPatients } = await supabase.from("hospital_patients").select("*").in("id", pIds); const byP = new Map((prPatients || []).map((x: any) => [x.id, x])); prEnriched = prEnriched.map((x: any) => ({ ...x, patient: byP.get(x.hospital_patient_id) })); } setPharmacyReview(prEnriched); } catch {}
      try {
        const [todayEncounters, allDoctorEncounters, diagnosesCount, prescriptionsCount, labsCount] = await Promise.all([supabase.from("hospital_encounters").select("id", { count: "exact" }).eq("hospital_id", hospitalId).eq("status", "completed").gte("closed_at", today + "T00:00:00").lte("closed_at", today + "T23:59:59").eq("assigned_doctor_staff_id", myStaffId), supabase.from("hospital_encounters").select("id", { count: "exact" }).eq("hospital_id", hospitalId).eq("stage", "doctor").eq("status", "completed"), supabase.from("hospital_diagnoses").select("id", { count: "exact" }).eq("hospital_id", hospitalId).gte("created_at", today + "T00:00:00"), supabase.from("hospital_prescriptions").select("id", { count: "exact" }).eq("hospital_id", hospitalId).gte("created_at", today + "T00:00:00"), supabase.from("hospital_diagnostic_orders").select("id, order_kind", { count: "exact" }).eq("hospital_id", hospitalId).gte("created_at", today + "T00:00:00")]);
        const privateQueue = enriched.filter((e: any) => !e.patient?.hmo_name || e.patient.hmo_name.toLowerCase() === "private").length; const nhisQueue = enriched.filter((e: any) => e.patient?.hmo_name?.toLowerCase().includes("nhis")).length; const hmoQueue = enriched.length - privateQueue - nhisQueue;
        const labsToday = (labsCount.data as any)?.filter((x: any) => x.order_kind === "lab").length || 0; const scansToday = (labsCount.data as any)?.filter((x: any) => x.order_kind === "scan").length || 0; const procToday = (labsCount.data as any) ?.filter((x: any) => x.order_kind === "procedure").length || 0;
        let topDiag = "-"; try { const { data: diagData } = await supabase.from("hospital_diagnoses").select("diagnosis_name,description").eq("hospital_id", hospitalId).gte("created_at", today + "T00:00:00").limit(50); if (diagData?.length) { const counts: Record<string, number> = {}; diagData.forEach((d: any) => { const key = d.diagnosis_name || d.description || "Unknown"; counts[key] = (counts[key] || 0) + 1; }); topDiag = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0]?.substring(0, 20) || "-"; } } catch {}
        const onlineConsultCount = online.filter((o: any) => o.is_online_consult).length; const onlineVisitCount = online.filter((o: any) => o.is_hospital_visit).length;
        setAnalytics({ queue: enriched.length, todaySeen: todayEncounters.count || 0, totalSeen: allDoctorEncounters.count || 0, diagnoses: diagnosesCount.count || 0, prescriptions: prescriptionsCount.count || 0, labs: labsToday, scans: scansToday, procedures: procToday, privateQueue, hmoQueue, nhisQueue, avgWait: enriched.length > 0 ? Math.round(enriched.reduce((acc: any, e: any) => acc + (Date.now() - new Date(e.created_at).getTime()) / 60000, 0) / enriched.length) : 0, topDiagnosis: topDiag, review: reviewQueue.length, resultsReady: resultsReady.length, online: online.length, onlineConsult: onlineConsultCount, onlineVisit: onlineVisitCount });
      } catch (e) { console.error("analytics error", e); }
      await loadDiagStats(selected?.patient?.id);
    } catch (e: any) { toast.error(e.message); } finally { setLoading(false); }
  }, [hospitalId, reviewQueue.length, loadDiagStats, selected?.patient?.id, resultsReady.length, loadOnlineBookings]);
  useEffect(() => { void load(); }, [load]);

  const getTariff = () => { const pat: any = (selected as any)?.patient || selected || {}; const rawHmo = pat.hmo_name || pat.hmo_label || pat.hmo_provider || pat.hmo_company || pat.hmo || (selected as any)?.hmo_name || ""; const pay = String(pat.payment_type || pat.payer_type || pat.payerType || "").toLowerCase(); const isNhis = pay === "nhis" || String(rawHmo).toLowerCase().includes("nhis"); const isPrivate = !rawHmo || pay === "private" || pay === "cash" || pay === "self" || pay === "out-of-pocket" || pay === "out_of_pocket"; const hmo = isNhis ? "NHIS" : String(rawHmo).trim(); const displayType = isPrivate ? "Private" : isNhis ? "NHIS" : hmo || "Private"; return { hmo, isPrivate, isNhis, payerType: isNhis ? 'nhis' : pay, displayType }; };
  const currentDiagText = () => { const d = diagnoses.map((x: any) => `${x.code ? x.code + " " : ""}${x.description || ""}`).join(", "); const extra = addDiagText ? ` | ${addDiagText}` : ""; return (d + extra).trim() || diagTextForSave; };

  const handleOpenPatient = async (item: any) => {
    if (myStaffId && !item.assigned_doctor_staff_id && item.id && !item.is_online_booking) { await supabase.from('hospital_encounters').update({ assigned_doctor_staff_id: myStaffId } as never).eq('id', item.id); item = { ...item, assigned_doctor_staff_id: myStaffId }; }
    setSelected(item); setShowProfile(false); setView("consult"); setRxSent(false); setConsultationFinished(false);
    setPrescriptionRows([]); setLabs([]); setScans([]); setProcedures([]); setDiagnoses([]); setNote(""); setAiRxSuggestion(null); setAiSuggestions([]); setAiWarning("");
    setChiefComplaint(item.chief_complaint || ""); setDuration(""); setSymptoms([]); setHistoryText(""); setExamText(""); setAddDiagText(""); setPlanText(""); setFollowupText("");
    setPrevDiagnoses([]); setPrevOrders([]); setPrevNotes([]); setSentRxList([]); setSentDiagList([]);
    // Vitals from nurse (if any) -> colourful box
    const v = item.vital || item.vitals || null;
    setVitalsForm({ bp: v ? `${v.systolic_bp || ""}/${v.diastolic_bp || ""}`.replace("/", v.diastolic_bp ? "/" : "") : "", temp: String(v?.temperature_c ?? v?.temperature ?? ""), pulse: String(v?.pulse_bpm ?? v?.pulse ?? ""), spo2: String(v?.spo2 ?? v?.oxygen_saturation ?? ""), weight: String(v?.weight_kg ?? v?.weight ?? ""), height: String(v?.height_cm ?? v?.height ?? ""), resp: String(v?.respiratory_rate ?? v?.resp_rate ?? "") });
    await loadFullProfile(item.patient, item.id);
    if (item.id && !item.is_online_booking) await loadPreviousForReview(item.id, item.patient?.id || item.hospital_patient_id);
    if (item.id) await loadSentItems(item.id);
    await loadDiagStats(item.patient?.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleOpenOnlinePatient = async (booking: any) => {
    if (booking.is_hospital_visit && booking.status === "waiting_vitals") { toast.error("This patient paid for Hospital Visit — Nurse must take Vitals first. It is at Nurse now."); return; }
    setSelected(null);
    try {
      let encounterId = booking.encounter_id; let encounter: any = null;
      if (encounterId) { const { data: ex } = await supabase.from("hospital_encounters").select("*").eq("id", encounterId).single(); encounter = ex; }
      if (!encounter) { const { data: found } = await supabase.from("hospital_encounters").select("*").eq("hospital_id", hospitalId).eq("hospital_patient_id", booking.hospital_patient_id).eq("stage", "doctor").neq("status", "completed").order("created_at", { ascending: false }).limit(1); if (found?.length) encounter = found[0]; }
      if (!encounter) {
        const { data: created, error: createErr } = await supabase.from("hospital_encounters").insert({ hospital_id: hospitalId, hospital_patient_id: booking.hospital_patient_id, stage: "doctor", status: "in_progress", chief_complaint: booking.chief_complaint || booking.reason || "Online Consultation", assigned_doctor_staff_id: myStaffId || null, booking_id: booking.id, is_online: true, consultation_type: booking.is_online_consult ? "online" : "hospital_visit", payment_status: "paid", payment_reference: booking.payment_ref || booking.payment_reference || "" } as never).select().single();
        if (createErr) throw createErr; encounter = created;
        await supabase.from("hospital_appointments").update({ status: "waiting_doctor", encounter_id: encounter.id } as never).eq("id", booking.id).catch(() => {});
        await supabase.from("hospital_online_bookings").update({ status: "waiting_doctor", encounter_id: encounter.id } as never).eq("id", booking.id).catch(() => {});
      }
      const item = { ...encounter, patient: booking.patient, chief_complaint: booking.chief_complaint, is_online_booking: true, is_online_consult: booking.is_online_consult, is_hospital_visit: booking.is_hospital_visit, booking_id: booking.id, payment_ref: booking.payment_ref, amount_paid: booking.amount_paid, appointment_date: booking.appointment_date, appointment_time: booking.appointment_time, online_booking: booking };
      setSelected(item); setShowProfile(false); setView("consult"); setRxSent(false); setConsultationFinished(false);
      setPrescriptionRows([]); setLabs([]); setScans([]); setProcedures([]); setDiagnoses([]); setNote(""); setAiRxSuggestion(null); setAiSuggestions([]); setAiWarning("");
      setChiefComplaint(booking.chief_complaint || ""); setDuration(""); setSymptoms([]); setHistoryText(""); setExamText(""); setAddDiagText(""); setPlanText(""); setFollowupText("");
      setPrevDiagnoses([]); setPrevOrders([]); setPrevNotes([]); setSentRxList([]); setSentDiagList([]); setVitalsForm({ bp: "", temp: "", pulse: "", spo2: "", weight: "", height: "", resp: "" });
      await loadFullProfile(booking.patient, encounter.id);
      if (encounter.id) { await loadPreviousForReview(encounter.id, booking.hospital_patient_id); await loadSentItems(encounter.id); }
      await loadDiagStats(booking.hospital_patient_id);
      toast.success(` Online ${booking.is_online_consult ? "Consultation" : "Visit"} opened — ${booking.patient?.full_name} • Paid`);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e: any) { console.error(e); toast.error(e.message || "Could not open online booking"); }
  };

  const handleBackToQueue = () => { setShowProfile(false); setSelected(null); setView("queue"); load(); };
  const pharmacyAccept = async (rx: any) => { setPharmacyBusy(rx.id); try { const { error } = await supabase.rpc("doctor_accept_pharmacy_review", { p_rx_id: rx.id }); if (error) throw error; toast.success(`Accepted — ${rx.medication} back to Pharmacy`); await load(); } catch (e: any) { toast.error(e.message); } finally { setPharmacyBusy(null); } };
  const pharmacyCancel = async (rx: any) => { if (!confirm(`Cancel ${rx.medication}?`)) return; setPharmacyBusy(rx.id); try { const { error } = await supabase.rpc("doctor_cancel_pharmacy_review", { p_rx_id: rx.id }); if (error) throw error; toast.success(`Cancelled — ${rx.medication}`); await load(); } catch (e: any) { toast.error(e.message); } finally { setPharmacyBusy(null); } };
  const pharmacyOpenPatient = async (rx: any) => { const enc = queue.find((e: any) => e.id === rx.encounter_id) || reviewQueue.find((e: any) => e.id === rx.encounter_id); if (enc) { await handleOpenPatient(enc); return; } const { data: e2 } = await supabase.from("hospital_encounters").select("*").eq("id", rx.encounter_id).single(); if (e2) await handleOpenPatient({ ...e2, patient: rx.patient }); else toast.error("Encounter not found"); };

  const loadFullProfile = async (patient: any, encounterId?: string) => {
    try {
      const pid = patient.id;
      const [patientFull, vitals, encounters, pres, notes, admissions] = await Promise.all([
        supabase.from("hospital_patients").select("*").eq("id", pid).single().then(r => r.data || patient).catch(() => patient),
        supabase.from("hospital_vitals").select("*").eq("hospital_patient_id", pid).order("created_at", { ascending: false }).limit(20).then(r => r.data || []),
        supabase.from("hospital_encounters").select("*").eq("hospital_patient_id", pid).order("created_at", { ascending: false }).limit(50).then(r => r.data || []),
        supabase.from("hospital_prescriptions").select("*").eq("hospital_patient_id", pid).order("created_at", { ascending: false }).limit(50).then(r => r.data || []),
        supabase.from("hospital_clinical_notes").select("*").eq("hospital_patient_id", pid).order("created_at", { ascending: false }).limit(100).then(r => r.data || []),
        supabase.from("hospital_admissions").select("*").eq("hospital_patient_id", pid).order("created_at", { ascending: false }).limit(20).then(r => r.data || []),
      ]);
      const encIds = (encounters || []).map((e: any) => e.id).filter(Boolean);
      let diagnosticOrders: any[] = [];
      if (encIds.length) { const { data, error } = await supabase.from("hospital_diagnostic_orders").select("*").in("encounter_id", encIds).order("created_at", { ascending: false }).limit(100); diagnosticOrders = data || []; }
      const labResults = diagnosticOrders.filter((d: any) => d.order_kind === "lab").map((d: any) => ({ ...d, parsed: parseLabReport(d.result_notes) }));
      const scanResults = diagnosticOrders.filter((d: any) => d.order_kind === "scan" || d.order_kind === "radiology" || d.order_kind === "imaging");
      setFullProfile({ patient: patientFull, vitals, encounters, prescriptions: pres, labs: diagnosticOrders, diagnosticOrders, labResults, scanResults, scanOrders: scanResults, notes, admissions });
    } catch (e) { console.error("loadFullProfile failed", e); }
  };

  const searchICD = async (q: string) => { setIcdSearch(q); if (q.length < 1) { setIcdResults([]); return; } setIcdLoading(true); try { const { data, error } = await supabase.functions.invoke('who-icd-search', { body: { query: q, limit: 30 } }); if (error) throw error; if (data?.results?.length) { const mapped = data.results.map((d: any) => ({ code: d.code || d.id?.split('/').pop() || "", description: (d.title || d.description || "").replace(/<[^>]*>/g, ""), source: "WHO ICD-10" })).filter((r: any) => r.code); const unique = Array.from(new Map(mapped.map((r: any) => [r.code, r])).values()); setIcdResults(unique.slice(0, 30)); } else setIcdResults([]); } catch (e: any) { toast.error("WHO ICD API failed"); setIcdResults([]); } finally { setIcdLoading(false); } };

  // ===== FIXED TARIFF SEARCH - HMO / NHIS / PRIVATE, never empty because of exact-name mismatch =====
  const tariffSearch = async (kind: "drug" | "lab" | "scan" | "procedure", q: string) => {
    if (!selected || !hospitalId) return [] as any[];
    const { hmo, isPrivate } = getTariff(); const term = q.trim(); const low = term.toLowerCase();
    const tariffCats: Record<string, string[]> = { drug: ["DRUGS"], lab: ["LABORATORY"], scan: ["RADIOLOGY"], procedure: ["PROCEDURE", "GENERAL", "CONSULTATIONS", "CONSULTATION"] };
    const norm = (s: string) => String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    // 1. HMO / NHIS tariff - try ilike first, then all + filter in JS (handles AVON vs AVON HMO vs Avon Healthcare)
    if (!isPrivate && hmo) {
      try {
        let rows: any[] = [];
        let { data, error } = await (supabase as any).from("hmo_tariffs").select("id, hmo, hmo_name, code, name, category, price, price_kobo").eq("hospital_id", hospitalId).ilike("hmo", `%${hmo}%`).in("category", tariffCats[kind]).order("name").limit(1000);
        if (!error && data?.length) rows = data;
        if (!rows.length) {
          const r2 = await (supabase as any).from("hmo_tariffs").select("id, hmo, hmo_name, code, name, category, price, price_kobo").eq("hospital_id", hospitalId).ilike("hmo_name", `%${hmo}%`).in("category", tariffCats[kind]).order("name").limit(1000);
          if (r2.data?.length) rows = r2.data;
        }
        if (!rows.length) {
          const r3 = await (supabase as any).from("hmo_tariffs").select("id, hmo, hmo_name, code, name, category, price, price_kobo").eq("hospital_id", hospitalId).in("category", tariffCats[kind]).order("name").limit(2000);
          const want = norm(hmo);
          rows = (r3.data || []).filter((r: any) => { const rh = norm(r.hmo || r.hmo_name || ""); return rh && (rh === want || rh.includes(want) || want.includes(rh)); });
        }
        if (rows.length) {
          let out = rows;
          if (term) out = out.filter((r: any) => String(r.name || "").toLowerCase().includes(low) || String(r.code || "").toLowerCase().includes(low));
          return out.slice(0, 60).map((d: any) => ({ name: d.name, code: d.code, price: Number(d.price_kobo ? d.price_kobo / 100 : d.price || 0), percentage: 10, source: `${d.hmo || d.hmo_name || hmo} tariff`, hmo: d.hmo || d.hmo_name || hmo }));
        }
      } catch (e) { console.error("hmo tariff", e); }
    }
    // 2. Private / fallback - hospital_drugs for drugs (ilike IN query, not limit-then-filter), catalog + price_list for others
    try {
      if (kind === "drug") {
        let q1 = supabase.from("hospital_drugs").select("name,code,strength,form,unit_price_kobo,stock_on_hand").eq("hospital_id", hospitalId).eq("is_active", true).order("name").limit(60);
        if (term) q1 = q1.ilike("name", `%${term}%`);
        const { data } = await q1;
        let list = (data || []).map((d: any) => ({ name: [d.name, d.strength].filter(Boolean).join(" "), code: d.code || d.name.substring(0, 6).toUpperCase(), price: Math.round((d.unit_price_kobo || 0) / 100), source: "Hospital tariff" }));
        // If drugs table empty, try catalog
        if (!list.length) {
          const { data: cat } = await (supabase as any).from("hospital_catalog_items").select("custom_name,custom_code,price,master_medical_items(name,code)").eq("hospital_id", hospitalId).eq("is_active", true).limit(100);
          list = (cat || []).map((d: any) => ({ name: d.custom_name || d.master_medical_items?.name || "", code: d.custom_code || d.master_medical_items?.code || "", price: Number(d.price || 0), source: "Hospital tariff" })).filter((d: any) => d.name && (!low || d.name.toLowerCase().includes(low)));
        }
        return list;
      } else {
        const catMap: any = { lab: "LAB", scan: "IMAGING", procedure: "PROCEDURE" };
        let out: any[] = [];
        const { data } = await (supabase as any).from("hospital_catalog_items").select("custom_name,custom_code,price,master_medical_items(name,code)").eq("hospital_id", hospitalId).eq("category", catMap[kind]).eq("is_active", true).limit(500);
        out = (data || []).map((d: any) => ({ name: d.custom_name || d.master_medical_items?.name || "", code: d.custom_code || d.master_medical_items?.code || "", price: Number(d.price || 0), source: "Hospital tariff" })).filter((d: any) => d.name && (!low || d.name.toLowerCase().includes(low) || String(d.code).toLowerCase().includes(low)));
        // Fallback to hospital_price_list if catalog empty
        if (!out.length) {
          const { data: pl } = await (supabase as any).from("hospital_price_list").select("*").eq("hospital_id", hospitalId).eq("is_active", true).limit(1000);
          const wantCat = kind === "lab" ? ["lab", "laboratory"] : kind === "scan" ? ["radio", "scan", "imaging", "x-ray", "ultrasound"] : ["procedure", "general"];
          out = (pl || []).filter((p: any) => wantCat.some(c => String(p.category || "").toLowerCase().includes(c))).map((p: any) => ({ name: p.name, code: p.code || "", price: Number(p.price_kobo ? p.price_kobo / 100 : p.price || 0), source: "Hospital price list" })).filter((d: any) => !low || d.name.toLowerCase().includes(low));
        }
        return out.sort((a: any, b: any) => a.name.localeCompare(b.name)).slice(0, 60);
      }
    } catch (e) { console.error(e); return []; }
  };
  const searchDrugs = async (q: string) => { setDrugSearch(q); setDrugResults(await tariffSearch("drug", q)); };
  const searchLabs = async (q: string) => { setLabSearch(q); setLabResults(await tariffSearch("lab", q)); };
  const searchScans = async (q: string) => { setScanSearch(q); setScanResults(await tariffSearch("scan", q)); };
  const searchProcedures = async (q: string) => { setProcedureSearch(q); setProcedureResults(await tariffSearch("procedure", q)); };
  const addPrescriptionRow = (drug: any) => { const newRow: PrescriptionRow = { id: Math.random().toString(36).substring(2), drug_code: drug.code || drug.name.substring(0, 6).toUpperCase(), drug_description: drug.name, price: drug.price, percentage: (drug as any).percentage ?? 10, source: drug.source, hmo: drug.hmo || "", qty_once: "1", time_freq: "BD", freq_period: "Day", presc_period: "5", total_qty: "10", remarks: "", route: "oral" }; setPrescriptionRows([...prescriptionRows, newRow]); setDrugSearch(""); setDrugResults([]); toast.success(`${drug.name} added`); };
  const updateRow = (id: string, field: keyof PrescriptionRow, value: string) => { setPrescriptionRows(rows => rows.map(r => { if (r.id !== id) return r; const updated = { ...r, [field]: value }; if (["qty_once", "time_freq", "presc_period"].includes(field)) { const qty = parseFloat(updated.qty_once) || 1; const freqMap: Record<string, number> = { OD: 1, BD: 2, TDS: 3, QID: 4, QDS: 4 }; const freq = freqMap[updated.time_freq] || 2; const days = parseInt(updated.presc_period) || 5; updated.total_qty = Math.ceil(qty * freq * days).toString(); } return updated; })); };
  const voiceRef = useRef<any>(null);
  const toggleVoice = () => { if (listening) { try { voiceRef.current?.stop(); } catch {} setListening(false); return; } const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition; if (!SR) { toast.error("Voice typing needs Chrome / Edge"); return; } const rec = new SR(); rec.continuous = true; rec.interimResults = false; rec.lang = "en-NG"; rec.onstart = () => setListening(true); rec.onend = () => setListening(false); rec.onerror = () => setListening(false); rec.onresult = (e: any) => { let txt = ""; for (let i = e.resultIndex; i < e.results.length; i++) { if (e.results[i].isFinal) txt += e.results[i][0].transcript + " "; } txt = txt.trim(); if (!txt) return; setNote(prev => prev ? (prev.endsWith(" ") || prev.endsWith("\n") ? prev + txt : prev + " " + txt) : txt); }; voiceRef.current = rec; try { rec.start(); } catch { setListening(false); } };

  const runAiSuggest = async () => {
    if (!selected) return; setAiLoading(true);
    try {
      const c = ((chiefComplaint || selected.chief_complaint || "") + " " + symptoms.join(" ") + " " + historyText + " " + examText).toLowerCase();
      const temp = Number(vitalsForm.temp || selected?.vital?.temperature_c || 0); const sys = Number(String(vitalsForm.bp || "").split("/")[0] || selected?.vital?.systolic_bp || 0);
      const out: { code: string; description: string; source: string }[] = []; let drugQ = ""; let plan = "";
      if (c.includes("fever") || c.includes("chills") || temp >= 37.5) { out.push({ code: "B54", description: "Malaria", source: "WHO ICD-10" }); drugQ = "artemether"; plan += "Consider MP test. "; }
      if (c.includes("cough") || c.includes("catarrh") || c.includes("sore throat")) { out.push({ code: "J06.9", description: "Acute upper respiratory infection", source: "WHO ICD-10" }); if (!drugQ) drugQ = "paracetamol"; plan += "Check chest. "; }
      if (c.includes("headache") || c.includes("dizziness")) { out.push({ code: "R51", description: "Headache", source: "WHO ICD-10" }); plan += "Check BP + sugar. "; }
      if (c.includes("abdominal") || c.includes("stomach pain") || c.includes("diarrh") || c.includes("vomit")) { out.push({ code: "A09", description: "Infectious gastroenteritis", source: "WHO ICD-10" }); if (!drugQ) drugQ = "ORS"; }
      if (sys >= 140 || c.includes("hypertension") || c.includes("high bp")) { out.push({ code: "I10", description: "Essential hypertension", source: "WHO ICD-10" }); if (!drugQ) drugQ = "amlodipine"; }
      if (c.includes("diabetes") || c.includes("high sugar")) { out.push({ code: "E11", description: "Type 2 diabetes mellitus", source: "WHO ICD-10" }); }
      if (!out.length) { toast.error("AI: add complaint first"); return; }
      setDiagnoses(prev => { const seen = new Set(prev.map((d: any) => d.code)); return [...prev, ...out.filter(d => !seen.has(d.code))]; });
      if (drugQ) await searchDrugs(drugQ);
      if (plan) setPlanText(prev => prev ? prev + "\nAI: " + plan : "AI: " + plan);
      toast.success(`AI: ${out.map(d => d.description).join(", ")}`);
    } finally { setAiLoading(false); }
  };

  const runAiPrescription = async () => {
    if (!aiRxEnabled) { toast.error("Turn AI ON first"); return; }
    if (!diagnoses.length && !chiefComplaint.trim() && !selected?.chief_complaint) { toast.error("Add diagnosis first"); return; }
    setAiRxLoading(true);
    try {
      const text = diagnoses.map((d: any) => (d.description || "") + " " + (d.code || "")).join(" ") + " " + (chiefComplaint || "") + " " + (selected?.chief_complaint || "") + " " + symptoms.join(" ") + " " + historyText;
      const res = getAiSuggestionsForDx(text);
      if (!res.meds.length) { toast.error("No AI suggestion"); setAiSuggestions([]); return; }
      setAiSuggestions(res.meds); setAiWarning(res.warning); setAiRxSuggestion(res.meds[0]);
      toast.success(`${res.meds.length} AI suggestion(s)`);
    } finally { setAiRxLoading(false); }
  };
  const addAiDrug = (s: AiSug) => {
    if (prescriptionRows.find(r => r.drug_description === s.drug)) { toast.error(`${s.drug} already added`); return; }
    setPrescriptionRows(prev => [...prev, { id: Math.random().toString(36).slice(2), drug_code: s.drug.slice(0, 6).toUpperCase(), drug_description: s.drug, price: s.price || 0, percentage: 10, source: "AI", hmo: "", qty_once: s.dose, time_freq: s.freq, freq_period: "Day", presc_period: s.days, total_qty: s.total, remarks: "AI approved — " + s.reason, route: s.route || "oral" }]);
    toast.success(`${s.drug} added`);
  };
  const addAllAi = () => { let added = 0; setPrescriptionRows(prev => { const existing = new Set(prev.map(r => r.drug_description)); const next = [...prev]; aiSuggestions.forEach(s => { if (!existing.has(s.drug)) { next.push({ id: Math.random().toString(36).slice(2), drug_code: s.drug.slice(0, 6).toUpperCase(), drug_description: s.drug, price: s.price || 0, percentage: 10, source: "AI", hmo: "", qty_once: s.dose, time_freq: s.freq, freq_period: "Day", presc_period: s.days, total_qty: s.total, remarks: "AI approved — " + s.reason, route: s.route || "oral" }); added++; } }); return next; }); toast.success(`${added} AI drug(s) added`); };
  const checkStock = async () => { if (prescriptionRows.length === 0) return true; try { for (const row of prescriptionRows) { const { data } = await supabase.from("hospital_pharmacy_stock").select("drug_name, quantity_available").ilike("drug_name", `%${row.drug_description.split(" ")[0]}%`).limit(1); if (data?.[0] && Number(data[0].quantity_available) < Number(row.total_qty)) { toast.error(`NOT AVAILABLE: ${row.drug_description} - Need ${row.total_qty}, Available ${data[0].quantity_available}`); return false; } } return true; } catch { return true; } };

  // FIX: save vitals from colourful box
  const saveVitals = async () => {
    if (!selected) return; setVitalsSaving(true);
    try {
      const [sys, dia] = String(vitalsForm.bp || "").split("/").map(s => Number(s.trim()) || null);
      const payload: any = { hospital_id: hospitalId, hospital_patient_id: selected.patient?.id, encounter_id: selected.id, systolic_bp: sys, diastolic_bp: dia, temperature_c: Number(vitalsForm.temp) || null, pulse_bpm: Number(vitalsForm.pulse) || null, spo2: Number(vitalsForm.spo2) || null, weight_kg: Number(vitalsForm.weight) || null, height_cm: Number(vitalsForm.height) || null, respiratory_rate: Number(vitalsForm.resp) || null, recorded_at: new Date().toISOString() };
      await supabase.from("hospital_vitals").insert(payload).then(r => { if (r.error) throw r.error; }).catch(() => {});
      await supabase.from("hospital_encounters").update({ vitals: vitalsForm } as any).eq("id", selected.id);
      toast.success("Vitals saved");
    } catch (e: any) { toast.error(e.message); } finally { setVitalsSaving(false); }
  };

  const sendPrescriptionsToPharmacy = async () => {
    if (prescriptionRows.length === 0) { toast.error("Add drugs first"); return; } setSavingRx(true);
    try {
      const ok = await checkStock(); if (!ok) { setSavingRx(false); return; }
      const tariff = getTariff(); const isPrivate = tariff.isPrivate;
      const { data: authData } = await supabase.auth.getUser(); const batch = `RX-${Date.now().toString(36).toUpperCase()}`; const payerType = tariff.isNhis ? "nhis" : isPrivate ? "private" : "hmo";
      const diag = currentDiagText();
      const bulk = prescriptionRows.map(r => { const unitKobo = Math.round((Number(r.price) || 0) * 100); const qty = Number(r.total_qty) || 1; const isNhis = tariff.isNhis; const copayPct = isNhis ? Number((r as any).percentage ?? 10) : 0; const due = isNhis ? Math.round(unitKobo * qty * (copayPct / 100)) : unitKobo * qty; return { encounter_id: selected.id, hospital_id: hospitalId, hospital_patient_id: selected.patient?.id, prescribed_by: authData.user?.id ?? null, medication: r.drug_description, dosage: r.qty_once, frequency: `${r.time_freq} / ${r.freq_period}`, duration: `${r.presc_period} days`, quantity: qty, route: r.route || "oral", instructions: r.remarks || null, batch_number: batch, unit_price_kobo: unitKobo, payer_type: payerType, copay_percent: copayPct, amount_due_kobo: due, amount_paid_kobo: 0, status: "pending_vetting", release_status: "awaiting_vetting", pharmacy_vetted_at: null, ai_suggested: aiRxEnabled, ai_diagnosis: diag, diagnosis: diag, diagnosis_name: diag } as any; });
      const { data: inserted, error } = await supabase.from("hospital_prescriptions").insert(bulk as any).select("*"); if (error) throw error;
      if (inserted?.length) setSentRxList(prev => [...inserted, ...prev]);
      await supabase.from("hospital_encounters").update({ stage: "pharmacy" } as never).eq("id", selected.id).eq("hospital_id", hospitalId);
      toast.success(` ${prescriptionRows.length} drugs sent to Pharmacy - saved as SENT until consultation finished`); setRxSent(true);
      // Keep rows visible in SENT box - do NOT clear prescriptionRows here, doctor can still see them. Clear only the search.
      setDrugSearch(""); setDrugResults([]);
    } catch (e: any) { toast.error(e.message); } finally { setSavingRx(false); }
  };

  const [diagSent, setDiagSent] = useState(false); const [sendingDiag, setSendingDiag] = useState<string | null>(null);
  const sendDiagnostics = async (kind: "lab" | "radiology" | "procedure", items: any[]) => {
    if (!selected || items.length === 0) return false;
    const { data: authData } = await supabase.auth.getUser(); const tariff = getTariff(); const totalKobo = Math.round(items.reduce((s: number, i: any) => s + (Number(i.price) || 0), 0) * 100); const payer = tariff.isNhis ? 'nhis' : tariff.isPrivate ? 'private' : 'hmo';
    const diag = currentDiagText();
    const { data: inserted, error } = await supabase.from("hospital_diagnostic_orders").insert({ hospital_id: hospitalId, encounter_id: selected.id, order_kind: kind, tests: items.map((i: any) => i.name), status: "requested", ordered_by: authData.user?.id ?? null, price_kobo: totalKobo, payer_type: payer, release_status: tariff.isPrivate ? "awaiting_payment" : "awaiting_vetting", diagnosis: diag } as any).select("*");
    if (error) throw error;
    if (inserted) setSentDiagList(prev => [inserted, ...prev]);
    return true;
  };
  const sendLabsNow = async (kind: "lab" | "radiology") => {
    const items = kind === "lab" ? [...labs, ...procedures] : scans; if (items.length === 0) { toast.error("Add tests first"); return; } setSendingDiag(kind);
    try { await sendDiagnostics(kind, items); await supabase.from("hospital_encounters").update({ stage: "diagnostics" } as never).eq("id", selected.id).eq("hospital_id", hospitalId); toast.success(`${items.length} sent - saved as SENT until consultation finished`); if (kind === "lab") { setLabs([]); setProcedures([]); } else setScans([]); setDiagSent(true); } catch (e: any) { toast.error(e.message); } finally { setSendingDiag(null); }
  };
  const sendProceduresNow = async () => {
    if (!procedures.length) { toast.error("Add procedure first"); return; } setSendingDiag("procedure");
    try { await sendDiagnostics("procedure", procedures); toast.success(`${procedures.length} procedure(s) sent - saved as SENT`); setProcedures([]); setDiagSent(true); } catch (e: any) { toast.error(e.message); } finally { setSendingDiag(null); }
  };

  const finishConsultation = async () => {
    if (!selected) return;
    // FIX: do NOT block if prescriptions not sent - auto-send them so nothing is lost
    if (prescriptionRows.length > 0 && !rxSent) { await sendPrescriptionsToPharmacy(); }
    if (diagnoses.length === 0 && !note.trim() && !chiefComplaint.trim()) { toast.error("Add diagnosis or notes"); return; }
    setSaving(true);
    try {
      const patient = selected.patient;
      if (labs.length || procedures.length) await sendDiagnostics("lab", [...labs, ...procedures]);
      if (scans.length) await sendDiagnostics("radiology", scans);
      const hasLabServices = diagSent || labs.length > 0 || scans.length > 0 || procedures.length > 0 || sentDiagList.length > 0;
      const nextStage = hasLabServices ? "diagnostics" : rxSent || sentRxList.length > 0 ? "pharmacy" : "completed";
      const diagText = diagnoses.map((d: any) => `${d.code} ${d.description}`).join(", ") + (addDiagText ? ` | Add: ${addDiagText}` : "");
      setDiagTextForSave(diagText);
      const fullClinicalNote = `CC: ${chiefComplaint || selected.chief_complaint} | DUR: ${duration} | ONSET: ${onset} | SEV: ${severity} | SYMPT: ${symptoms.join(", ")} | FU: ${followupText} | NOTES: ${note}`.trim();
      const { data: authData } = await supabase.auth.getUser();
      const { error: noteErr } = await supabase.from("hospital_clinical_notes").insert({ encounter_id: selected.id, hospital_id: hospitalId, author_user_id: authData.user?.id ?? null, presenting_complaint: chiefComplaint || selected.chief_complaint || null, history: historyText || null, examination_findings: examText || null, assessment: fullClinicalNote, diagnosis: diagText || null, plan: planText || null, diagnoses: diagnoses, finalized_at: new Date().toISOString() } as any);
      if (noteErr) throw noteErr;
      // FIX: diagnosis -> prescriptions + medicals + encounters (all 3)
      try {
        await supabase.from("hospital_prescriptions").update({ diagnosis: diagText, diagnosis_name: diagText, ai_diagnosis: diagText } as any).eq("encounter_id", selected.id);
        await supabase.from("hospital_diagnostic_orders").update({ diagnosis: diagText } as any).eq("encounter_id", selected.id);
        const { data: medEx } = await supabase.from("hospital_medical_records").select("id").eq("encounter_id", selected.id).maybeSingle();
        if (medEx) await supabase.from("hospital_medical_records").update({ diagnosis: diagText, notes: fullClinicalNote, vitals: vitalsForm, updated_at: new Date().toISOString() } as any).eq("id", medEx.id);
        else await supabase.from("hospital_medical_records").insert({ hospital_id: hospitalId, hospital_patient_id: patient?.id, patient_id: patient?.id, encounter_id: selected.id, diagnosis: diagText, notes: fullClinicalNote, vitals: vitalsForm } as any).catch(() => {});
        await supabase.from("hospital_encounters").update({ diagnosis: diagText, vitals: vitalsForm } as any).eq("id", selected.id);
      } catch (e) { console.error("diagnosis backfill", e); }
      if (diagnoses.length) {
        const age = calcAge(patient); const gender = patient?.gender || patient?.sex || "unknown";
        const { data: existingDx } = await supabase.from("hospital_diagnoses").select("icd10_code,diagnosis_name").eq("encounter_id", selected.id);
        const existingKeys = new Set((existingDx || []).map((d: any) => (d.icd10_code || "") + "|" + (d.diagnosis_name || "")));
        const newRows = diagnoses.filter((d: any) => !existingKeys.has((d.code || "") + "|" + (d.description || ""))).map((d: any) => ({ hospital_id: hospitalId, hospital_patient_id: patient?.id, encounter_id: selected.id, diagnosis_name: d.description, description: d.description, icd10_code: d.code, category: d.description, severity: severity || "Moderate", notes: addDiagText || null, patient_age: age, patient_gender: String(gender).toLowerCase(), age_group: ageGroup(age), gender_group: genderGroup(gender), diagnosed_by: authData.user?.id ?? null, ai_assisted: false }));
        if (newRows.length) { const { error: dxErr } = await supabase.from("hospital_diagnoses").insert(newRows as any); if (dxErr) toast.error("Note saved but diagnosis stats failed: " + dxErr.message); else toast.success(`Diagnosis saved — ${newRows.length} recorded to prescriptions + medicals`); }
      }
      const upd: any = { stage: nextStage, updated_at: new Date().toISOString(), assigned_doctor_staff_id: myStaffId || selected.assigned_doctor_staff_id || null };
      if (nextStage === "diagnostics") { upd.status = "awaiting_lab_result"; }
      if (nextStage === "completed") { upd.status = "completed"; upd.closed_at = new Date().toISOString(); }
      const { error: encError } = await supabase.from("hospital_encounters").update(upd).eq("id", selected.id).eq("hospital_id", hospitalId);
      if (encError) throw encError;
      if (selected.is_online_booking && selected.booking_id) {
        await supabase.from("hospital_appointments").update({ status: "completed" } as never).eq("id", selected.booking_id).catch(() => {});
        await supabase.from("hospital_online_bookings").update({ status: "completed" } as never).eq("id", selected.booking_id).catch(() => {});
      }
      toast.success(hasLabServices ? "Consultation saved — tests sent, diagnosis saved to prescriptions + medicals" : `Consultation completed: ${patient.full_name}`);
      setConsultationFinished(true);
      setSelected(null); setView("queue"); setFullProfile(null); setPrescriptionRows([]); setLabs([]); setScans([]); setProcedures([]); setDiagnoses([]); setNote(""); setChiefComplaint(""); setDuration(""); setSymptoms([]); setHistoryText(""); setExamText(""); setAddDiagText(""); setPlanText(""); setFollowupText(""); setRxSent(false); setDiagSent(false); setAiRxSuggestion(null); setAiSuggestions([]); setPrevDiagnoses([]); setPrevOrders([]); setPrevNotes([]); setSentRxList([]); setSentDiagList([]);
      await load(); await loadDiagStats();
    } catch (e: any) { console.error(e); toast.error(e.message || "Failed"); } finally { setSaving(false); }
  };

  if (loading) return (<HospitalPortalShell ctx={ctx} title="Doctor Work Station" allowed={["hospital_admin", "doctor"]}><div className="flex min-h-[50vh] items-center justify-center"><Loader2 className="h-6 w-6 animate-spin" /></div></HospitalPortalShell>);
  const filteredQueue = queue.filter((q: any) => (q.patient?.full_name || "").toLowerCase().includes(search.toLowerCase()));
  const filteredReview = reviewQueue.filter((q: any) => (q.patient?.full_name || "").toLowerCase().includes(search.toLowerCase()));
  const filteredOnline = onlineQueue.filter((o: any) => (onlineFilter === "all" || (onlineFilter === "online_consult" && o.is_online_consult) || (onlineFilter === "hospital_visit" && o.is_hospital_visit)) && (o.patient?.full_name || "").toLowerCase().includes(search.toLowerCase()));
  const pat = selected?.patient || {}; const patAge = calcAge(pat); const patHmo = pat.hmo_name || pat.hmo_label || pat.hmo_provider || pat.hmo_company || pat.hmo || (selected?.is_online_booking ? "Online Paid" : "Private"); const patMRN = pat.mrn || pat.patient_code || pat.file_number || pat.id?.slice(0, 8) || ""; const patPhone = pat.phone || pat.phone_number || pat.contact || ""; const patGender = pat.gender || pat.sex || ""; const patHeader = selected ? `${pat.full_name || "Patient"} • ${patHmo}` : "";
  const openDiagnosisRecords = () => { const scope = statsTab; const patientId = scope === "patient" ? (selected?.patient?.id || "") : ""; window.location.href = `/hospital-diagnosis-records?scope=${scope}&filter=all${patientId ? `&patient=${patientId}` : ""}`; };

  return (
    <HospitalPortalShell ctx={ctx} title="Doctor Dashboard" description="Clinical consultations and patient care" allowed={["hospital_admin", "hospital_it", "doctor", "hospital_doctor"]}>
      <div className="min-h-[70vh]"><div className="bg-[#FFFFFF] min-w-0 rounded-[26px]"><div className="p-4 lg:p-5 space-y-5">
        <div className="flex justify-end"><button onClick={openDiagnosisRecords} className="flex items-center gap-2 bg-[#0056D2] hover:bg-[#0046B0] text-white font-black text-[13px] px-5 py-2.5 rounded-full shadow-lg"><BarChart3 className="w-4 h-4" /> Diagnosis Statistics & AI Health Predict →</button></div>
        {view !== "consult" && (
          <div className="rounded-[22px] p-[1.5px] bg-gradient-to-r from-blue-600 via-blue-600 to-cyan-600 shadow-xl"><div className="rounded-[20px] bg-gradient-to-br from-[#0056D2] via-[#0056D2] to-[#0056D2] p-5 text-white">
            <div className="flex flex-col md:flex-row justify-between gap-3"><div><div className="text-blue-100 text-[11px] font-black uppercase flex items-center gap-2"><BarChart3 className="w-4 h-4" /> Doctor Analytics</div><h1 className="text-[20px] font-black mt-1 flex items-center gap-2"><Stethoscope className="w-5 h-5 text-yellow-300" /> {view === "review" ? "Waiting for Review" : "Doctor Dashboard"}</h1></div><Button onClick={load} size="sm" className="rounded-full bg-white text-[#0056D2] font-black h-9 text-xs"><BarChart3 className="w-3 h-3 mr-1" /> Refresh</Button></div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mt-5">
              <div onClick={() => { setView("queue"); setSelected(null); }} className="rounded-2xl bg-white/10 backdrop-blur border border-white/20 p-4 cursor-pointer hover:bg-white/20 transition"><div className="flex justify-between"><p className="text-[11px] text-blue-100 font-bold uppercase">Live Queue</p><Users className="w-4 h-4 text-yellow-300" /></div><p className="text-[32px] font-black mt-1">{analytics.queue}</p><p className="text-[10px] text-blue-100">Walk-in</p></div>
              <div onClick={() => { setView("queue"); setSelected(null); }} className="rounded-2xl bg-green-500/20 backdrop-blur border border-green-300/40 p-4 cursor-pointer hover:bg-green-500/30 transition"><div className="flex justify-between"><p className="text-[11px] text-green-100 font-bold uppercase flex items-center gap-1"><Globe className="w-3.5 h-3.5" /> Online Booked</p><Video className="w-4 h-4 text-green-300" /></div><p className="text-[32px] font-black mt-1">{analytics.online}</p><p className="text-[10px] text-green-100">{analytics.onlineConsult} Virtual • {analytics.onlineVisit} Visit</p></div>
              <div onClick={() => { setView("review"); setSelected(null); }} className={`rounded-2xl backdrop-blur border p-4 cursor-pointer transition ${resultsReady.length > 0 ? "bg-green-500/30 border-green-300/50 hover:bg-green-500/40 animate-pulse" : "bg-white/10 border-white/20 hover:bg-white/20"}`}><div className="flex justify-between"><p className="text-[11px] text-green-100 font-bold uppercase flex items-center gap-1"><Bell className="w-3.5 h-3.5" /> Results Ready</p><CheckCircle className="w-4 h-4 text-green-300" /></div><p className="text-[32px] font-black mt-1">{resultsReady.length}</p><p className="text-[10px] text-green-100 mt-1 leading-tight">{resultsReady.length > 0 ? ` ${resultsReadyNames.slice(0, 2).join(", ")}` : "No result ready"}</p></div>
              <div onClick={() => { setView("review"); setSelected(null); }} className="rounded-2xl bg-amber-500/20 backdrop-blur border border-amber-300/30 p-4 cursor-pointer hover:bg-amber-500/30 transition"><div className="flex justify-between"><p className="text-[11px] text-amber-200 font-bold uppercase">Waiting Review</p><EyeIcon className="w-4 h-4 text-amber-300" /></div><p className="text-[32px] font-black mt-1">{reviewQueue.length}</p></div>
              <div className="rounded-2xl bg-white/10 backdrop-blur border border-white/20 p-4"><div className="flex justify-between"><p className="text-[11px] text-blue-100 font-bold uppercase">Today Seen</p><CheckCircle className="w-4 h-4 text-blue-200" /></div><p className="text-[32px] font-black mt-1">{analytics.todaySeen}</p></div>
              <div className="rounded-2xl bg-white/10 backdrop-blur border border-white/20 p-4"><div className="flex justify-between"><p className="text-[11px] text-blue-100 font-bold uppercase">Diagnoses Today</p><ClipboardList className="w-4 h-4 text-cyan-300" /></div><p className="text-[32px] font-black mt-1">{analytics.diagnoses}</p></div>
            </div>
            {resultsReady.length > 0 && (<div className="mt-3 bg-white text-slate-800 rounded-xl px-3 py-2 text-[12px] font-bold flex flex-wrap gap-2 items-center"><span className="text-green-700"> Result Ready:</span>{resultsReadyNames.slice(0, 5).map((n: string, i: number) => (<span key={i} className="bg-green-100 text-green-800 px-2 py-0.5 rounded-full text-[11px]">{n} — result ready</span>))}<button onClick={() => setView("review")} className="ml-auto bg-[#0056D2] text-white px-3 py-1 rounded-full text-[11px] font-black">Go to Review →</button></div>)}
            {analytics.online > 0 && (<div className="mt-3 bg-white text-slate-800 rounded-xl px-3 py-2 text-[12px] font-bold flex flex-wrap gap-2 items-center"><span className="text-green-700"> Online Booked Paid:</span><span className="bg-green-100 px-2 py-0.5 rounded-full text-[11px]">{analytics.onlineConsult} Speak with Doctor (Direct)</span><span className="bg-blue-100 px-2 py-0.5 rounded-full text-[11px]">{analytics.onlineVisit} Hospital Visit (Nurse Vitals First)</span><span className="text-[11px] text-slate-500">— shows in Live Queue below</span></div>)}
          </div></div>
        )}
        {pharmacyReview.length > 0 && view === "queue" && (<div className="m-3 p-3 rounded-xl border-2 border-amber-400 bg-amber-50"><div className="flex justify-between items-center"><p className="font-black text-sm text-amber-900"> Pharmacy Review — {pharmacyReview.length} drug(s) sent back</p><Badge className="bg-amber-500 text-white">{pharmacyReview.length}</Badge></div><div className="mt-2 space-y-2">{pharmacyReview.map((rx: any) => (<div key={rx.id} className="bg-white rounded-lg border p-2 flex flex-col md:flex-row md:items-center gap-2 justify-between"><div className="text-[12px]"><p className="font-bold">{rx.patient?.full_name || "Patient"} · {rx.patient?.mrn || ""} · <span className="uppercase">{rx.payer_type}</span></p><p><b>{rx.medication}</b> — {rx.dosage} {rx.frequency} × {rx.quantity}</p>{rx.pharmacy_note && <p className="text-amber-700 italic text-[11px]">Pharmacy: {rx.pharmacy_note}</p>}</div><div className="flex gap-1 shrink-0"><Button size="sm" className="h-9 px-3 text-xs font-black bg-blue-600 hover:bg-[#0056D2] text-white shadow" disabled={pharmacyBusy === rx.id} onClick={() => pharmacyAccept(rx)}>✓ Accept → Pharmacy</Button><Button size="sm" variant="outline" className="h-9 px-3 text-xs font-black bg-blue-600 hover:bg-blue-700 text-white shadow" onClick={() => pharmacyOpenPatient(rx)}> Replace</Button><Button size="sm" variant="destructive" className="h-9 px-3 text-xs font-black bg-blue-600 hover:bg-blue-700 text-white shadow" disabled={pharmacyBusy === rx.id} onClick={() => pharmacyCancel(rx)}>✕ Cancel</Button></div></div>))}</div></div>)}

        {view === "queue" && !selected && (
          <>
            <Card className="rounded-[22px] border-green-200 shadow-xl overflow-hidden">
              <CardHeader className="bg-green-50 border-b flex flex-row justify-between py-3">
                <CardTitle className="text-sm font-black flex items-center gap-2"><Video className="w-4 h-4 text-green-600" /> Online / Virtual Consultations — Paid & Waiting in Live Queue ({filteredOnline.length}) {onlineLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}</CardTitle>
                <div className="flex gap-1.5 items-center">
                  <div className="flex bg-white rounded-full border p-0.5 text-[11px] font-black">
                    <button onClick={() => setOnlineFilter("all")} className={`px-2.5 py-1 rounded-full ${onlineFilter === "all" ? "bg-[#0056D2] text-white" : "text-slate-600"}`}>All ({onlineQueue.length})</button>
                    <button onClick={() => setOnlineFilter("online_consult")} className={`px-2.5 py-1 rounded-full ${onlineFilter === "online_consult" ? "bg-green-600 text-white" : "text-slate-600"}`}> Virtual ({analytics.onlineConsult})</button>
                    <button onClick={() => setOnlineFilter("hospital_visit")} className={`px-2.5 py-1 rounded-full ${onlineFilter === "hospital_visit" ? "bg-blue-600 text-white" : "text-slate-600"}`}> Visit ({analytics.onlineVisit})</button>
                  </div>
                  <div className="relative"><Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search online..." className="h-8 w-36 rounded-full pl-8 text-xs" /></div>
                </div>
              </CardHeader>
              <CardContent className="p-0 max-h-[420px] overflow-auto">
                {filteredOnline.length === 0 ? <div className="p-10 text-center"><Video className="w-10 h-10 mx-auto text-green-300 mb-3" /><p className="text-sm text-slate-500 font-bold">No online booked consultation yet</p><p className="text-[11px] text-slate-400 mt-1">When a patient pays online, it will drop here automatically. Virtual = direct to doctor. Hospital Visit = nurse vitals first.</p></div> :
                  <div className="divide-y">{filteredOnline.map((item: any) => {
                    const name = item.patient?.full_name || "Online Patient"; const isVisit = item.is_hospital_visit; const waitingVitals = isVisit && item.status === "waiting_vitals";
                    return (
                      <div key={item.id} className={`p-4 flex justify-between items-center ${isVisit ? "hover:bg-blue-50/50" : "hover:bg-green-50/50"}`}>
                        <div className="flex gap-3 items-center">
                          <div className={`h-11 w-11 rounded-xl grid place-items-center font-bold text-xs text-white ${isVisit ? "bg-blue-600" : "bg-green-600"}`}>{name.charAt(0)}</div>
                          <div>
                            <p className="text-sm font-black flex flex-wrap gap-1.5 items-center">{name}
                              {isVisit ? <Badge className="bg-blue-600 text-white text-[9px]"> HOSPITAL VISIT • PAID</Badge> : <Badge className="bg-green-600 text-white text-[9px]"> ONLINE / VIRTUAL • PAID</Badge>}
                              {waitingVitals && <Badge className="bg-amber-500 text-white text-[9px]"> AT NURSE — VITALS</Badge>}
                              {!waitingVitals && !isVisit && <Badge className="bg-emerald-100 text-emerald-800 text-[9px]">✓ DIRECT TO DOCTOR</Badge>}
                            </p>
                            <p className="text-[11px] text-slate-500">{item.chief_complaint || "Online Consultation"} • {item.appointment_date ? new Date(item.appointment_date).toLocaleDateString() : ""} {item.appointment_time || ""} • Paid: ₦{Number(item.amount_paid || 0).toLocaleString()} {item.payment_ref ? `• Ref: ${String(item.payment_ref).slice(0, 12)}` : ""}</p>
                            <p className="text-[11px] text-slate-500">{item.waiting_stage} • {item.patient?.phone || ""} • {item.patient?.hmo_name || "Online Paid"}</p>
                          </div>
                        </div>
                        <div className="flex gap-1.5 shrink-0">
                          {waitingVitals ? <Button size="sm" disabled className="rounded-full bg-slate-200 text-slate-500 text-xs font-black h-9 px-4"> At Nurse</Button> : <Button size="sm" className={`rounded-full text-white text-xs font-black h-9 px-5 shadow ${isVisit ? "bg-blue-600 hover:bg-blue-700" : "bg-green-600 hover:bg-green-700"}`} onClick={() => handleOpenOnlinePatient(item)}><Video className="w-3.5 h-3.5 mr-1.5" /> {isVisit ? "OPEN VISIT" : "START VIRTUAL"}</Button>}
                        </div>
                      </div>);
                  })}</div>}
              </CardContent>
            </Card>
            <Card className="rounded-[22px] border-slate-200 shadow-xl"><CardHeader className="bg-slate-50 border-b flex flex-row justify-between py-3"><CardTitle className="text-sm font-black flex items-center gap-2"><Play className="w-4 h-4 fill-blue-600" /> Live Queue — Walk-in ({filteredQueue.length})</CardTitle><div className="relative"><Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search..." className="h-8 w-40 rounded-full pl-8 text-xs" /></div></CardHeader><CardContent className="p-0 max-h-[600px] overflow-auto">{filteredQueue.length === 0 ? <div className="p-16 text-center"><Stethoscope className="w-10 h-10 mx-auto text-slate-300 mb-3" /><p className="text-sm text-slate-500 font-bold">No walk-in patients in queue</p></div> : <div className="divide-y">{filteredQueue.map((item: any) => { const name = item.patient?.full_name || "Patient"; const hmo = item.patient?.hmo_name || "Private"; return (<div key={item.id} className="p-4 flex justify-between items-center hover:bg-[#00A69C]/50 transition"><div className="flex gap-3 items-center"><div className="h-10 w-10 rounded-xl overflow-hidden bg-[#00A69C] text-white grid place-items-center font-bold text-xs">{name.charAt(0)}</div><div><p className="text-sm font-black">{name} <Badge variant="outline" className="text-[9px]"> WALK-IN • {hmo}</Badge></p><p className="text-[11px] text-slate-500">{item.chief_complaint || "Consult"}</p></div></div><Button size="sm" className="rounded-full bg-[#00A69C] hover:bg-[#00857D] text-white text-xs font-black h-9 px-5 shadow" onClick={() => handleOpenPatient(item)}><Eye className="w-3.5 h-3.5 mr-1.5" /> OPEN</Button></div>); })}</div>}</CardContent></Card>
          </>
        )}
        {view === "review" && !selected && (
          <Card className="rounded-[22px] border-amber-200 shadow-xl"><CardHeader className="bg-amber-50 border-b flex flex-row justify-between py-3"><CardTitle className="text-sm font-black flex items-center gap-2"><EyeIcon className="w-4 h-4 text-amber-600" /> Waiting for Review ({filteredReview.length}) {resultsReady.length > 0 && <span className="bg-green-600 text-white text-[10px] px-2 py-0.5 rounded-full"> {resultsReady.length} Result(s) Ready</span>}</CardTitle><Button size="sm" variant="outline" className="rounded-full h-8 text-xs" onClick={() => setView("queue")}>Back to Queue</Button></CardHeader><CardContent className="p-0 max-h-[600px] overflow-auto">{filteredReview.length === 0 ? <div className="p-16 text-center"><ClipboardList className="w-10 h-10 mx-auto text-amber-300 mb-3" /><p className="text-sm text-slate-600 font-bold">No patients waiting for review</p></div> : <div className="divide-y">{filteredReview.map((item: any) => { const name = item.patient?.full_name || "Patient"; const isReady = resultsReady.some((r: any) => r.encounter_id === item.id); const isOnline = (item as any).is_online || (item as any).consultation_type === "online"; return (<div key={item.id} className="p-4 flex justify-between items-center hover:bg-amber-50/50"><div className="flex gap-3 items-center"><div className="h-10 w-10 rounded-xl bg-amber-500 text-white grid place-items-center font-bold text-xs">{name.charAt(0)}</div><div><p className="text-sm font-black">{name} {isOnline && <span className="bg-green-600 text-white text-[9px] px-1.5 py-0.5 rounded-full"> ONLINE</span>} {isReady && <span className="bg-green-600 text-white text-[9px] px-1.5 py-0.5 rounded-full"> RESULT READY</span>}</p><p className="text-[11px] text-slate-500">{item.chief_complaint || "Review"} {isReady && "• Lab / Scan result published"}</p></div></div><div className="flex gap-1.5"><Button size="sm" className="rounded-full bg-amber-600 hover:bg-amber-700 text-white text-xs font-black h-9 px-5 shadow" onClick={() => handleOpenPatient(item)}><EyeIcon className="w-3.5 h-3.5 mr-1.5" /> REVIEW</Button><Button size="sm" variant="outline" className="rounded-full text-[11px] h-8 px-4 font-bold" onClick={() => window.location.href = `/hospital-patients?patient=${item.hospital_patient_id || item.patient?.id}`}> View Patient Profile</Button></div></div>); })}</div>}</CardContent></Card>
        )}
        {view === "consult" && selected && (
          <Card className="rounded-[22px] border-blue-200 shadow-2xl bg-white border-2 overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-50 border-b py-3 flex flex-row justify-between">
              <div className="flex gap-3 items-center"><Button size="sm" variant="outline" className="rounded-full h-8 px-3 text-xs font-bold mr-1" onClick={handleBackToQueue}>← Go Back</Button><div className="h-14 w-14 rounded-2xl overflow-hidden bg-blue-600 text-white grid place-items-center font-black text-lg border-2 border-white shadow">{selected.patient?.full_name?.charAt(0)}</div>
                <div><CardTitle className="text-[15px] font-black">{patHeader}</CardTitle><p className="text-[11px] text-slate-600 mt-0.5">MRN: {patMRN} • Age: {patAge ?? "—"} • Gender: {patGender || "—"} • Phone: {patPhone || "—"} • HMO: {patHmo} • {pat.blood_group ? `Blood: ${pat.blood_group} • ` : ""}Visit: {selected.id?.slice(0, 8)}</p><p className="text-[11px] text-slate-600">Complaint: {chiefComplaint || selected.chief_complaint || "General"} {selected?.vital ? `• BP: ${selected.vital.systolic_bp || "—"}/${selected.vital.diastolic_bp || "—"} • Temp: ${selected.vital.temperature_c || "—"}°C • Pulse: ${selected.vital.pulse_bpm || "—"}` : ""}</p></div></div>
              <div className="flex gap-2 items-center"><Button size="sm" variant="outline" className="rounded-full h-8 px-3 text-xs font-bold border-blue-300" onClick={() => setShowProfile(true)}> View Patient Profile</Button><Button size="icon" variant="ghost" className="rounded-full" onClick={handleBackToQueue}><X className="w-4 h-4" /></Button></div>
            </CardHeader>
            <CardContent className="p-0 space-y-0">
              {/* ===== FIX: COLOURFUL VITALS BOX - FIRST THING DOCTOR SEES - VOICE + AI ON SAME ROW ===== */}
              <div className="m-4 rounded-3xl border-2 border-violet-300 shadow-lg overflow-hidden">
                <div className="bg-gradient-to-r from-violet-600 via-fuchsia-500 to-amber-400 p-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-white"><HeartPulse className="w-6 h-6" /><div><p className="font-black text-base leading-none">PATIENT VITALS</p><p className="text-[11px] font-bold opacity-90">{pat.full_name} • {patMRN} • {patHmo} • {getTariff().displayType} Tariff</p></div></div>
                  <div className="flex gap-2">
                    <Button size="sm" onClick={toggleVoice} className={`${listening ? "bg-red-600 animate-pulse text-white" : "bg-white text-violet-700"} font-black rounded-xl h-9 px-4`}><Mic className="w-4 h-4 mr-1" />{listening ? "Listening... Stop" : "🎤 Voice Fill"}</Button>
                    <Button size="sm" onClick={runAiSuggest} disabled={aiLoading} className="bg-slate-900 text-white font-black rounded-xl h-9 px-4"><Sparkles className="w-4 h-4 mr-1" />✨ AI Assist</Button>
                  </div>
                </div>
                <div className="p-4 bg-gradient-to-br from-violet-50 via-pink-50 to-amber-50">
                  <div className="grid grid-cols-2 md:grid-cols-7 gap-3">
                    {[
                      { k: "bp", label: "BP", color: "bg-red-100 border-red-300 text-red-800", ph: "120/80" },
                      { k: "temp", label: "Temp °C", color: "bg-orange-100 border-orange-300 text-orange-800", ph: "37.0" },
                      { k: "pulse", label: "Pulse", color: "bg-pink-100 border-pink-300 text-pink-800", ph: "72" },
                      { k: "spo2", label: "SpO2 %", color: "bg-sky-100 border-sky-300 text-sky-800", ph: "98" },
                      { k: "weight", label: "Weight kg", color: "bg-emerald-100 border-emerald-300 text-emerald-800", ph: "70" },
                      { k: "height", label: "Height cm", color: "bg-teal-100 border-teal-300 text-teal-800", ph: "170" },
                      { k: "resp", label: "Resp Rate", color: "bg-indigo-100 border-indigo-300 text-indigo-800", ph: "16" },
                    ].map((f: any) => (
                      <div key={f.k} className={`rounded-2xl border-2 ${f.color} p-3`}><Label className="font-black text-[11px]">{f.label}</Label><Input value={(vitalsForm as any)[f.k]} onChange={e => setVitalsForm({ ...vitalsForm, [f.k]: e.target.value })} placeholder={f.ph} className="h-10 mt-1 bg-white font-black text-center rounded-xl" /></div>
                    ))}
                  </div>
                  <Button size="sm" onClick={saveVitals} disabled={vitalsSaving} className="mt-3 bg-violet-600 hover:bg-violet-700 text-white font-black rounded-xl">{vitalsSaving ? "Saving..." : "Save Vitals"}</Button>
                </div>
              </div>

              {/* ===== FIX: SENT BOX - stays SENT until Finish Consultation ===== */}
              {(sentRxList.length > 0 || sentDiagList.length > 0) && (
                <div className="mx-4 mb-4 p-3 rounded-2xl border-2 border-amber-300 bg-amber-50">
                  <p className="font-black text-[13px] text-amber-900 flex items-center gap-2"><Send className="w-4 h-4" /> SENT — Saved as SENT until consultation finished ({sentRxList.length + sentDiagList.length}) {consultationFinished && <Badge className="bg-emerald-600 text-white"><Lock className="w-3 h-3 mr-1" /> FINISHED</Badge>}</p>
                  <div className="mt-2 space-y-1.5">
                    {sentRxList.map((r: any) => (<div key={r.id} className="bg-white rounded-lg border p-2 flex justify-between text-[12px]"><span><b>{r.medication}</b> — {r.dosage} {r.frequency} • Dx: {r.diagnosis || currentDiagText() || "-"}</span><Badge className="bg-amber-500 text-white font-black">{(r.status || "SENT").toUpperCase()}</Badge></div>))}
                    {sentDiagList.map((d: any) => (<div key={d.id} className="bg-white rounded-lg border p-2 flex justify-between text-[12px]"><span><b>{(d.tests || []).join(", ") || d.test_name || d.scan_type || d.order_kind}</b> — {d.order_kind} • Dx: {d.diagnosis || currentDiagText() || "-"}</span><Badge className="bg-sky-600 text-white font-black">{(d.status || "SENT").toUpperCase()}</Badge></div>))}
                  </div>
                </div>
              )}

              {selected.is_online_booking && (
                <div className="p-4 bg-green-50 border-b border-green-200 flex flex-wrap justify-between gap-2 items-center">
                  <div><p className="font-black text-[13px] text-green-800 flex items-center gap-2"><Video className="w-4 h-4" /> {selected.is_online_consult ? "ONLINE / VIRTUAL CONSULTATION" : "HOSPITAL VISIT (Booked Online)"} • PAID • {selected.patient?.full_name}</p><p className="text-[11px] text-green-700 mt-1">Payment Ref: {selected.payment_ref || selected.online_booking?.payment_ref || "—"} • Amount Paid: ₦{Number(selected.amount_paid || selected.online_booking?.amount_paid || 0).toLocaleString()} • Date: {selected.appointment_date ? new Date(selected.appointment_date).toLocaleDateString() : ""} {selected.appointment_time || ""} • {selected.is_online_consult ? "Patient is online now — consult via video / phone / chat. No vitals needed." : "Patient came from online booking — vitals already taken by Nurse."}</p></div>
                  <div className="flex gap-1.5"><Button size="sm" className="rounded-full bg-green-600 text-white h-8 text-[11px] font-black"><PhoneCall className="w-3.5 h-3.5 mr-1" /> Call Patient</Button><Button size="sm" className="rounded-full bg-[#0056D2] text-white h-8 text-[11px] font-black"><Video className="w-3.5 h-3.5 mr-1" /> Start Video</Button></div>
                </div>
              )}
              {(prevDiagnoses.length > 0 || prevOrders.length > 0) && (
                <div className="p-4 bg-blue-50 border-b border-blue-100 space-y-3">
                  <p className="font-black text-[13px] text-[#0056D2]"> Review — This Patient ({pat.full_name}) — What you did in Live Queue + Results Published Back</p>
                  {prevDiagnoses.length > 0 && (<div className="bg-white rounded-xl border border-blue-200 p-3"><p className="text-[11px] font-black text-blue-800">Previous Diagnosis from Live Queue (still here):</p><div className="flex flex-wrap gap-1.5 mt-1.5">{prevDiagnoses.map((d: any, i: number) => (<Badge key={i} className="bg-[#0056D2] text-white text-[11px]">{d.icd10_code} {d.diagnosis_name || d.description} • {new Date(d.created_at).toLocaleDateString()}</Badge>))}</div></div>)}
                  {prevOrders.length > 0 && (<div className="bg-white rounded-xl border p-3 space-y-2"><p className="text-[11px] font-black">Tests You Requested + Results Published Back — ONLY for {pat.full_name}:</p>{prevOrders.map((o: any, i: number) => { const isReady = ["completed", "result_ready", "ready", "result_published", "published", "verified"].includes(String(o.status || "").toLowerCase()); return (<div key={o.id || i} className={`rounded-lg border p-2.5 text-[12px] ${isReady ? "border-green-300 bg-green-50" : "border-slate-200 bg-slate-50"}`}><div className="flex justify-between gap-2"><p className="font-bold">{(o.tests || []).join(", ") || o.test_name || o.scan_type || o.order_kind} <span className="font-normal text-slate-500">• {o.order_kind} • {o.status}</span></p>{isReady ? <span className="bg-green-600 text-white text-[10px] px-2 py-0.5 rounded-full shrink-0"> RESULT READY</span> : <span className="bg-amber-100 text-amber-800 text-[10px] px-2 py-0.5 rounded-full shrink-0"> Awaiting Result</span>}</div>{o.result_notes ? (<div className="mt-1.5 bg-white rounded-lg border p-2"><p className="text-[10px] font-black text-green-700">Lab / Radiology Result:</p><p className="text-[11px] whitespace-pre-wrap">{o.result_notes}</p>{parseLabReport(o.result_notes).map((t: any, ti: number) => (<div key={ti} className="mt-1"><p className="font-bold text-[11px]">{t.test}</p>{t.params.map((p: any, pi: number) => (<p key={pi} className="text-[11px] ml-2">• {p.name}: <b>{p.value}</b></p>))}{t.remarks && <p className="text-[11px] italic text-slate-600 ml-2">Remarks: {t.remarks}</p>}</div>))}</div>) : <p className="text-[11px] text-slate-500 mt-1">No result yet — lab / radiology has not published back.</p>}{o.image_url && <a href={o.image_url} target="_blank" rel="noreferrer" className="text-[11px] text-[#0056D2] font-bold underline">View Scan Image →</a>}</div>); })}</div>)}
                  {prevNotes.length > 0 && (<div className="bg-white rounded-xl border p-3"><p className="text-[11px] font-black">Previous Note from Live Queue:</p><p className="text-[11px] text-slate-600 mt-1 whitespace-pre-wrap">{prevNotes[0].assessment || prevNotes[0].diagnosis || ""}</p>{prevNotes[0].plan && <p className="text-[11px] mt-1"><b>Plan:</b> {prevNotes[0].plan}</p>}</div>)}
                </div>
              )}
              <div className="p-3 flex flex-wrap gap-2 bg-gradient-to-r from-indigo-50 to-blue-50 border-b"><Button size="sm" className={`rounded-full h-9 px-4 text-xs font-black gap-1 shadow ${listening ? "bg-red-600 text-white" : "bg-[#0056D2] hover:bg-[#0056D2] text-white"}`} onClick={toggleVoice}>{listening ? <><MicOff className="w-3 h-3" /> Stop</> : <><Mic className="w-3 h-3" /> Voice Fill</>}</Button><Button size="sm" variant="outline" className="rounded-full h-9 px-4 text-xs font-black gap-1 bg-violet-600 hover:bg-violet-700 text-white shadow" disabled={aiLoading} onClick={runAiSuggest}><Brain className="w-3 h-3" /> AI Assist</Button></div>
              <div className="p-4 space-y-2 border-b bg-blue-50/30 border-blue-100"><Label className="text-[11px] font-black flex items-center gap-2"><ClipboardList className="w-4 h-4 text-[#0056D2]" /> Diagnosis - WHO ICD-10 {icdLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}</Label><div className="relative"><Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><Input value={icdSearch} onChange={e => searchICD(e.target.value)} placeholder="Search WHO ICD-10 - e.g. Typhoid A01.0, Malaria B54" className="pl-10 h-10 text-sm rounded-xl bg-white border-blue-200 border-2 shadow-sm" /></div>{icdResults.length > 0 && (<div className="border-2 border-blue-200 rounded-xl max-h-[240px] overflow-auto bg-white shadow-xl text-sm"><div className="p-2 bg-blue-50 text-[11px] font-black text-[#0056D2] border-b sticky top-0">{icdResults.length} WHO results</div>{icdResults.map((icd: any) => (<div key={icd.code} className="p-3 hover:bg-blue-50 flex justify-between border-b cursor-pointer group" onClick={() => { if (!diagnoses.find(d => d.code === icd.code)) setDiagnoses([...diagnoses, icd]); setIcdSearch(""); setIcdResults([]); }}><span className="font-medium"><b className="text-[#0056D2]">{icd.code}</b> {icd.description}</span><Plus className="w-4 h-4 text-blue-600" /></div>))}</div>)}<div className="flex flex-wrap gap-2 pt-1">{diagnoses.map((d, i) => <Badge key={i} className="bg-[#0056D2] text-white text-[11px] gap-1.5 pr-1 py-1 px-2.5 rounded-full">{d.code} {d.description} <Button size="icon" variant="ghost" className="h-4 w-4 rounded-full hover:bg-white/20" onClick={() => setDiagnoses(diagnoses.filter((_, idx) => idx !== i))}><X className="w-3 h-3" /></Button></Badge>)}{diagnoses.length === 0 && <span className="text-[11px] text-slate-500 italic py-1">Type to search WHO ICD-10</span>}</div></div>
              <div className="p-4 space-y-4"><div className="grid md:grid-cols-12 gap-3"><div className="md:col-span-7"><Label className="text-[10px] font-bold uppercase text-slate-600">Chief Complaint *</Label><Textarea value={chiefComplaint} onChange={e => setChiefComplaint(e.target.value)} placeholder="e.g. Fever, headache..." className="min-h-[80px] text-[12px] mt-1 bg-slate-50 border-slate-200 rounded-xl" /></div><div className="md:col-span-5 grid grid-cols-2 gap-3"><div className="space-y-2"><Label className="text-[10px] font-bold uppercase text-slate-600">Duration</Label><Input value={duration} onChange={e => setDuration(e.target.value)} placeholder="e.g. 3 days" className="h-9 text-xs rounded-lg bg-slate-50" /><Label className="text-[10px] font-bold uppercase text-slate-600">Onset</Label><Select value={onset} onValueChange={setOnset}><SelectTrigger className="h-8 text-xs rounded-lg bg-slate-50"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Acute">Acute</SelectItem><SelectItem value="Chronic">Chronic</SelectItem><SelectItem value="Recurrent">Recurrent</SelectItem><SelectItem value="Sudden">Sudden</SelectItem></SelectContent></Select></div><div className="space-y-2"><Label className="text-[10px] font-bold uppercase text-slate-600">Severity</Label><Select value={severity} onValueChange={setSeverity}><SelectTrigger className="h-9 text-xs rounded-lg bg-slate-50"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Mild">Mild</SelectItem><SelectItem value="Moderate">Moderate</SelectItem><SelectItem value="Severe">Severe</SelectItem><SelectItem value="Critical">Critical</SelectItem></SelectContent></Select><Label className="text-[10px] font-bold uppercase text-slate-600">Symptoms</Label><div className="flex flex-wrap gap-1">{["Fever", "Cough", "Vomiting", "Diarrhea", "Chest pain", "Headache", "Fatigue", "Dizziness"].map(s => (<Badge key={s} variant="outline" onClick={() => toggleSymptom(s)} className={`text-[9px] cursor-pointer px-2 py-0.5 rounded-full ${symptoms.includes(s) ? "bg-blue-600 text-white border-blue-600" : "hover:bg-slate-100"}`}>{s} {symptoms.includes(s) ? "✓" : "+"}</Badge>))}</div></div></div></div><div className="grid md:grid-cols-3 gap-3"><div className="rounded-xl border p-3 bg-slate-50/50"><Label className="text-[10px] font-black uppercase">History & Symptoms</Label><Textarea value={historyText} onChange={e => setHistoryText(e.target.value)} placeholder="HPI, PMH, Allergies..." className="min-h-[110px] text-[11px] mt-2 bg-white rounded-lg" /></div><div className="rounded-xl border p-3 bg-white"><Label className="text-[10px] font-black uppercase">Physical Examination</Label><Textarea value={examText} onChange={e => setExamText(e.target.value)} placeholder="O/E: Chest clear..." className="min-h-[110px] text-[11px] mt-2 bg-slate-50 rounded-lg" /><div className="grid grid-cols-3 gap-1 mt-2"><Input placeholder="BP" className="h-7 text-[10pxContinuing from where it cut off — paste this **after** the last line you received, it completes the file:

```tsx
" defaultValue={vitalsForm.bp || ""} /><Input placeholder="Temp" className="h-7 text-[10px]" defaultValue={vitalsForm.temp || ""} /><Input placeholder="Pulse" className="h-7 text-[10px]" defaultValue={vitalsForm.pulse || ""} /></div></div><div className="rounded-xl border border-blue-100 p-3 bg-blue-50"><Label className="text-[10px] font-black uppercase">Additional Diagnosis / Plan</Label><Textarea value={addDiagText} onChange={e => setAddDiagText(e.target.value)} placeholder="Additional impression..." className="min-h-[60px] text-[11px] mt-2 bg-white rounded-lg" /><Textarea value={planText} onChange={e => setPlanText(e.target.value)} placeholder="Plan..." className="min-h-[50px] text-[11px] mt-2 bg-white rounded-lg" /><Textarea value={followupText} onChange={e => setFollowupText(e.target.value)} placeholder="Follow-up..." className="min-h-[40px] text-[11px] mt-2 bg-white rounded-lg" /></div></div></div>
              <div className="p-4 border-t bg-white space-y-3"><div className="flex flex-wrap justify-between items-center gap-2"><Label className="text-[11px] font-black flex items-center gap-2"><Pill className="w-4 h-4 text-[#0056D2]" /> Prescriptions — {aiRxEnabled ? "AI Prescription" : "Manual Prescription"}</Label><div className="flex items-center gap-2"><span className="text-[11px] font-bold">Manual</span><button onClick={() => { setAiRxEnabled(!aiRxEnabled); if (aiRxEnabled) { setAiSuggestions([]); } }} className={`px-3 py-1 rounded-full text-[11px] font-black ${aiRxEnabled ? "bg-violet-600 text-white" : "bg-slate-200 text-slate-600"}`}>{aiRxEnabled ? "AI ON" : "AI OFF"}</button><span className="text-[11px] font-bold">AI</span>{aiRxEnabled && <Button size="sm" className="rounded-full h-8 text-[11px] bg-violet-600" disabled={aiRxLoading} onClick={runAiPrescription}>{aiRxLoading ? "Thinking..." : "Suggest with AI"}</Button>}</div></div>{!aiRxEnabled && (<><div className="relative"><Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><Input value={drugSearch} onChange={e => searchDrugs(e.target.value)} placeholder={`Search drug — ${getTariff().displayType} tariff`} className="pl-10 h-10 text-sm rounded-xl bg-slate-50 border-slate-200" /></div>{drugResults.length > 0 && <div className="border rounded-xl max-h-[220px] overflow-auto bg-white shadow text-sm">{drugResults.map((d: any, i: number) => (<div key={i} className="p-2.5 hover:bg-blue-50 flex justify-between border-b cursor-pointer" onClick={() => addPrescriptionRow(d)}><span><b>{d.name}</b> <span className="text-[10px] text-slate-400">{d.code} • {d.source}</span></span><Plus className="w-4 h-4 text-blue-600" /></div>))}</div>}</>)}{aiRxEnabled && aiSuggestions.length > 0 && (<div className="rounded-xl border border-violet-200 overflow-hidden"><div className="flex justify-between items-center bg-violet-50 px-3 py-2"><p className="text-[11px] font-black text-violet-800">{aiSuggestions.length} suggestion(s) — tap Add</p><Button size="sm" className="h-7 text-[11px] bg-violet-600" onClick={addAllAi}>Add All</Button></div>{aiWarning && <p className="px-3 py-1.5 text-[11px] text-amber-700 bg-amber-50"> {aiWarning}</p>}<div className="overflow-x-auto"><table className="w-full text-[11px]"><thead className="bg-slate-50"><tr><th className="text-left p-2">Drug</th><th className="text-left p-2">Dose</th><th className="text-left p-2">Freq</th><th className="text-left p-2">Days</th><th className="text-left p-2">Total</th><th className="text-left p-2">Type</th><th className="text-left p-2"></th></tr></thead><tbody>{aiSuggestions.map((s, i) => (<tr key={i} className="border-t"><td className="p-2 font-bold">{s.drug}<p className="font-normal text-slate-500 text-[10px]">{s.reason}</p></td><td className="p-2">{s.dose}</td><td className="p-2">{s.freq}</td><td className="p-2">{s.days}</td><td className="p-2">{s.total}</td><td className="p-2">{s.route}</td><td className="p-2"><Button size="sm" className="h-7 text-[11px] bg-violet-600" onClick={() => addAiDrug(s)}>Add</Button></td></tr>))}</tbody></table></div></div>)}<div className="rounded-xl border overflow-hidden"><p className="bg-slate-50 px-3 py-2 text-[11px] font-black">Selected Prescriptions ({prescriptionRows.length})</p>{prescriptionRows.length === 0 ? <p className="p-3 text-[12px] text-slate-500">No drugs selected yet.</p> : (<div className="overflow-x-auto"><table className="w-full text-[11px]"><thead className="bg-slate-50"><tr><th className="text-left p-2">Drug Code</th><th className="text-left p-2">Drug Description</th><th className="text-left p-2">Type</th><th className="text-left p-2">Qty Once</th><th className="text-left p-2">Time Freq</th><th className="text-left p-2">Freq Period</th><th className="text-left p-2">Presc Period (days)</th><th className="text-left p-2">Total Qty</th><th className="text-left p-2"></th></tr></thead><tbody>{prescriptionRows.map(row => (<tr key={row.id} className="border-t align-top"><td className="p-1.5 font-mono">{row.drug_code}</td><td className="p-1.5 font-bold min-w-[140px]">{row.drug_description}</td><td className="p-1.5"><RouteSelectOrCustom value={row.route} onChange={v => updateRow(row.id, "route", v)} /></td><td className="p-1.5"><select value={row.qty_once} onChange={e => updateRow(row.id, "qty_once", e.target.value)} className="h-8 w-[70px] border rounded-md bg-white px-1 text-[11px]"><option value="">Qty</option>{QTY_ONCE_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}</select><Input value={row.qty_once} onChange={e => updateRow(row.id, "qty_once", e.target.value)} className="h-8 w-[70px] mt-1 text-[11px]" placeholder="Type qty" /></td><td className="p-1.5"><select value={row.time_freq} onChange={e => updateRow(row.id, "time_freq", e.target.value)} className="h-8 w-[70px] border rounded-md bg-white px-1 text-[11px]">{TIME_FREQ_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}</select></td><td className="p-1.5"><select value={row.freq_period} onChange={e => updateRow(row.id, "freq_period", e.target.value)} className="h-8 w-[70px] border rounded-md bg-white px-1 text-[11px]">{FREQ_PERIOD_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}</select></td><td className="p-1.5"><select value={row.presc_period} onChange={e => updateRow(row.id, "presc_period", e.target.value)} className="h-8 w-[70px] border rounded-md bg-white px-1 text-[11px]">{PRESC_PERIOD_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}</select></td><td className="p-1.5 font-black">{row.total_qty}</td><td className="p-1.5"><Button size="icon" variant="ghost" className="h-7 w-7 text-red-500" onClick={() => setPrescriptionRows(prescriptionRows.filter(r => r.id !== row.id))}><Trash2 className="w-3.5 h-3.5" /></Button></td></tr>))}</tbody></table></div>)}</div><div className="flex gap-2"><Button className="flex-1 rounded-full bg-[#0056D2] h-10 text-xs font-black text-white" disabled={savingRx || !prescriptionRows.length} onClick={sendPrescriptionsToPharmacy}>{savingRx ? "Sending..." : `Send ${prescriptionRows.length} Drug(s) to Pharmacy →`}</Button></div>{rxSent && <p className="text-[11px] text-green-700 font-bold">✓ Sent to Pharmacy — saved as SENT until consultation finished</p>}</div>
              <div className="p-4 border-t bg-white space-y-3"><Label className="text-[11px] font-black flex items-center gap-2"><FlaskConical className="w-4 h-4 text-[#0056D2]" /> Lab Tests — {getTariff().displayType}</Label><div className="relative"><Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><Input value={labSearch} onChange={e => searchLabs(e.target.value)} placeholder="Search lab test…" className="pl-10 h-10 text-sm rounded-xl bg-slate-50" /></div>{labResults.length > 0 && <div className="border rounded-xl max-h-[180px] overflow-auto bg-white shadow text-sm">{labResults.map((d: any, i: number) => (<div key={i} className="p-2.5 hover:bg-blue-50 flex justify-between border-b cursor-pointer" onClick={() => { if (!labs.find((x: any) => x.name === d.name)) setLabs([...labs, d]); setLabSearch(""); setLabResults([]); }}><span><b>{d.name}</b> <span className="text-[10px] text-slate-400">{d.code}</span></span><Plus className="w-4 h-4 text-blue-600" /></div>))}</div>}<div className="flex flex-wrap gap-2">{labs.map((l: any, i: number) => (<Badge key={i} className="bg-blue-600 text-white gap-1">{l.name} <X className="w-3 h-3 cursor-pointer" onClick={() => setLabs(labs.filter((_, idx) => idx !== i))} /></Badge>))}</div>{labs.length > 0 && <Button size="sm" className="rounded-full bg-blue-600 h-9 text-xs font-black text-white" disabled={sendingDiag === "lab"} onClick={() => sendLabsNow("lab")}>{sendingDiag === "lab" ? "Sending..." : `Send ${labs.length} Lab Test(s)`}</Button>}</div>
              <div className="p-4 border-t bg-white space-y-3"><Label className="text-[11px] font-black flex items-center gap-2"><Scan className="w-4 h-4 text-[#0056D2]" /> Scans / Radiology — {getTariff().displayType}</Label><div className="relative"><Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><Input value={scanSearch} onChange={e => searchScans(e.target.value)} placeholder="Search scan…" className="pl-10 h-10 text-sm rounded-xl bg-slate-50" /></div>{scanResults.length > 0 && <div className="border rounded-xl max-h-[180px] overflow-auto bg-white shadow text-sm">{scanResults.map((d: any, i: number) => (<div key={i} className="p-2.5 hover:bg-blue-50 flex justify-between border-b cursor-pointer" onClick={() => { if (!scans.find((x: any) => x.name === d.name)) setScans([...scans, d]); setScanSearch(""); setScanResults([]); }}><span><b>{d.name}</b> <span className="text-[10px] text-slate-400">{d.code}</span></span><Plus className="w-4 h-4 text-blue-600" /></div>))}</div>}<div className="flex flex-wrap gap-2">{scans.map((l: any, i: number) => (<Badge key={i} className="bg-teal-600 text-white gap-1">{l.name} <X className="w-3 h-3 cursor-pointer" onClick={() => setScans(scans.filter((_, idx) => idx !== i))} /></Badge>))}</div>{scans.length > 0 && <Button size="sm" className="rounded-full bg-teal-600 h-9 text-xs font-black text-white" disabled={sendingDiag === "radiology"} onClick={() => sendLabsNow("radiology")}>{sendingDiag === "radiology" ? "Sending..." : `Send ${scans.length} Scan(s)`}</Button>}</div>
              <div className="p-4 border-t bg-white space-y-3"><Label className="text-[11px] font-black flex items-center gap-2"><ClipboardList className="w-4 h-4 text-[#0056D2]" /> Procedures — {getTariff().displayType} Tariff</Label><p className="text-[11px] text-slate-500">Search and add a procedure for this patient.</p><div className="relative"><Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><Input value={procedureSearch} onChange={e => searchProcedures(e.target.value)} placeholder={`Search procedure — ${getTariff().displayType} e.g. Wound dressing…`} className="pl-10 h-10 text-sm rounded-xl bg-slate-50" /></div>{procedureResults.length > 0 && <div className="border rounded-xl max-h-[220px] overflow-auto bg-white shadow text-sm">{procedureResults.map((d: any, i: number) => (<div key={i} className="p-2.5 hover:bg-blue-50 flex justify-between border-b cursor-pointer" onClick={() => { if (!procedures.find((x: any) => x.name === d.name)) setProcedures([...procedures, d]); setProcedureSearch(""); setProcedureResults([]); toast.success(`${d.name} added`); }}><span><b>{d.name}</b> <span className="text-[10px] text-slate-400">{d.code} • {d.source}</span></span><Plus className="w-4 h-4 text-blue-600" /></div>))}</div>}{procedureResults.length === 0 && procedureSearch.trim().length > 1 && <p className="text-[11px] text-slate-400">No procedure found for “{procedureSearch}” — try shorter word.</p>}<div className="flex flex-wrap gap-2">{procedures.map((l: any, i: number) => (<Badge key={i} className="bg-violet-600 text-white gap-1">{l.name} <X className="w-3 h-3 cursor-pointer" onClick={() => setProcedures(procedures.filter((_, idx) => idx !== i))} /></Badge>))}{procedures.length === 0 && <span className="text-[11px] text-slate-400 italic">No procedure selected yet.</span>}</div>{procedures.length > 0 && <Button size="sm" className="rounded-full bg-violet-600 h-9 text-xs font-black text-white" disabled={sendingDiag === "procedure"} onClick={sendProceduresNow}>{sendingDiag === "procedure" ? "Sending..." : `Send ${procedures.length} Procedure(s)`}</Button>}</div>
              <div className="p-4 border-t bg-slate-50 flex flex-col md:flex-row gap-2 justify-end items-center"><Button className="rounded-full bg-[#0056D2] hover:bg-[#0046B0] text-white h-11 px-6 text-sm font-black w-full md:w-auto shadow-lg" disabled={saving} onClick={finishConsultation}>{saving ? "Saving..." : "✓ Finish Consultation"}</Button></div>
            </CardContent>
          </Card>
        )}
        {showProfile && selected && <PatientProfilePremium patient={selected.patient} onClose={() => setShowProfile(false)} />}
      </div></div></div>
    </HospitalPortalShell>
  );
}
