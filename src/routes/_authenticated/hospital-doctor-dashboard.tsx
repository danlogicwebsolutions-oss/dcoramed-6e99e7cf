// @ts-nocheck
import { createFileRoute } from "@tanstack/react-router";
import { PatientProfilePremium } from "@/components/hospital/patient-profile-premium";
import { useCallback, useEffect, useState, useRef } from "react";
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
import { Loader2, Stethoscope, Search, Play, Eye, Pill, FlaskConical, Scan, Plus, Trash2, X, Mic, ClipboardList, BarChart3, EyeIcon, Send, Video, PhoneCall, HeartPulse, Sparkles, Lock, BedDouble, Wind, Droplets, Baby, Syringe, Bandage, Heart, ShieldCheck, Zap, HandHeart, Scissors, Activity, ChevronRight } from "lucide-react";
import { toast } from "sonner";
export function parseLabReportClean(result_notes?: string | null) {
  if (!result_notes) return [];
  const blocks = String(result_notes).split(/=== TEST:\s*/).filter((b) => b.trim());
  const out: any[] = [];
  for (const b of blocks) {
    const end = b.indexOf(" ===");
    const testName = end > -1 ? b.slice(0, end).trim() : "Lab Result";
    const body = end > -1 ? b.slice(end + 4) : b;
    const params: any[] = [];
    let remarks = "";
    for (const raw of body.split("\n")) {
      const l = raw.trim();
      if (!l) continue;
      if (l.toLowerCase().includes("remarks:") && !l.includes("|")) { const v = l.replace(/remarks:/i, "").trim(); if (v.length > 3) remarks += v + " "; continue; }
      if (l.includes("|")) {
        const p = l.split("|").map((x) => x.trim()).filter(Boolean);
        if (p.length < 2 || p[0].toLowerCase().includes("parameter")) continue;
        const v = String(p[1] || "").trim();
        if (!v || v === "-") continue;
        let flag = "Normal";
        const f = String(p[3] || v).toLowerCase();
        if (f.includes("high") || f.includes("abnormal") || f.includes("positive") || f.includes("seen")) flag = "High / Abnormal";
        if (f.includes("low")) flag = "Low";
        params.push({ name: p[0], value: v, ref: p[2] || "-", flag });
      }
    }
    if (params.length || remarks) out.push({ test: testName, params, remarks });
  }
  return out;
}
export const parseLabReport = parseLabReportClean;
export const Route = createFileRoute("/_authenticated/hospital-doctor-dashboard")({ component: DoctorBeautifulDashboard });
type RxRow = { id: string; drug_code: string; drug_description: string; price: number; qty_once: string; time_freq: string; freq_period: string; presc_period: string; total_qty: string; remarks: string; route: string };
type AiSug = { drug: string; dose: string; freq: string; days: string; total: string; route: string; price: number; reason: string };
const MED_TYPES: [string, string][] = [["oral", "Oral tablet/capsule"], ["syrup", "Oral syrup/suspension"], ["iv", "IV injection"], ["im", "IM injection"], ["sc", "Subcutaneous"], ["infusion", "IV infusion/drip"], ["sublingual", "Sublingual"], ["topical", "Topical"], ["inhalation", "Inhaler/Nebuliser"], ["eye", "Eye drops"], ["ear", "Ear drops"], ["nasal", "Nasal spray"], ["rectal", "Rectal/Suppository"], ["vaginal", "Vaginal pessary"], ["transdermal", "Patch"]];
const ALL_VACCINES = [{ name: "BCG", nextDays: 42 }, { name: "Hepatitis B (Birth Dose)", nextDays: 42 }, { name: "OPV 0", nextDays: 42 }, { name: "OPV 1", nextDays: 28 }, { name: "OPV 2", nextDays: 28 }, { name: "OPV 3", nextDays: 28 }, { name: "Pentavalent 1", nextDays: 28 }, { name: "Pentavalent 2", nextDays: 28 }, { name: "Pentavalent 3", nextDays: 28 }, { name: "PCV 1", nextDays: 28 }, { name: "PCV 2", nextDays: 28 }, { name: "PCV 3", nextDays: 28 }, { name: "IPV", nextDays: 180 }, { name: "Measles 1", nextDays: 180 }, { name: "Measles 2", nextDays: 365 }, { name: "Yellow Fever", nextDays: 3650 }, { name: "Meningitis A", nextDays: 3650 }, { name: "Tetanus Toxoid (TT)", nextDays: 28 }, { name: "HPV", nextDays: 180 }, { name: "COVID-19", nextDays: 180 }, { name: "Influenza", nextDays: 365 }, { name: "Vitamin A", nextDays: 180 }];
function calcAge(p: any) { if (p?.age) return Number(p.age); if (p?.date_of_birth) { const d = new Date(p.date_of_birth); if (!isNaN(d.getTime())) return Math.floor((Date.now() - d.getTime()) / (365.25 * 24 * 3600 * 1000)); } return null; }
function isSyrup(name: string, route: string) { const s = (name + " " + route).toLowerCase(); return s.includes("syrup") || s.includes("suspension") || s.includes("mixture") || s.includes("drops") || route === "syrup"; }
function calcTotal(r: RxRow) { if (isSyrup(r.drug_description, r.route)) return "1"; const q = parseFloat(r.qty_once) || 1; const m: any = { OD: 1, BD: 2, TDS: 3, QID: 4, QDS: 4 }; return Math.ceil(q * (m[r.time_freq] || 2) * (parseInt(r.presc_period) || 5)).toString(); }
function LabClean({ result_notes }: { result_notes: string }) {
  const tests = parseLabReportClean(result_notes);
  if (!tests.length) return <p className="text-[11px] text-slate-500 mt-1">No result yet.</p>;
  return (
    <div className="space-y-3 mt-1.5">
      {tests.map((t: any, i: number) => (
        <div key={i} className="bg-white rounded-2xl border overflow-hidden">
          <div className="bg-[#0056D2] text-white px-3 py-2 flex justify-between">
            <p className="font-black text-[13px]">{t.test}</p>
            <span className="bg-white text-[#0056D2] text-[10px] font-black px-2 py-0.5 rounded-full">RESULT READY</span>
          </div>
          <table className="w-full text-[12px]">
            <thead className="bg-slate-50"><tr><th className="text-left p-2.5">Parameter</th><th className="text-left p-2.5">Result</th><th className="text-left p-2.5">Reference</th><th className="text-left p-2.5">Status</th></tr></thead>
            <tbody>
              {t.params.map((p: any, j: number) => (
                <tr key={j} className="border-t">
                  <td className="p-2.5 font-bold">{p.name}</td>
                  <td className="p-2.5 font-black">{p.value}</td>
                  <td className="p-2.5 text-slate-500">{p.ref}</td>
                  <td className="p-2.5">{p.flag === "Normal" ? <span className="bg-green-100 text-green-700 text-[10px] font-black px-2 py-1 rounded-full">NORMAL</span> : <span className="bg-red-100 text-red-700 text-[10px] font-black px-2 py-1 rounded-full">{p.flag.toUpperCase()}</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {t.remarks && <div className="bg-amber-50 px-3 py-2.5 text-[12px] border-t"><b>Doctor Note:</b> {t.remarks}</div>}
        </div>
      ))}
    </div>
  );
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
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [savingRx, setSavingRx] = useState(false);
  const [icdSearch, setIcdSearch] = useState("");
  const [icdResults, setIcdResults] = useState<any[]>([]);
  const [diagnoses, setDiagnoses] = useState<any[]>([]);
  const [drugSearch, setDrugSearch] = useState("");
  const [drugResults, setDrugResults] = useState<any[]>([]);
  const [rxRows, setRxRows] = useState<RxRow[]>([]);
  const [labSearch, setLabSearch] = useState("");
  const [labResults, setLabResults] = useState<any[]>([]);
  const [labs, setLabs] = useState<any[]>([]);
  const [scanSearch, setScanSearch] = useState("");
  const [scanResults, setScanResults] = useState<any[]>([]);
  const [scans, setScans] = useState<any[]>([]);
  const [procSearch, setProcSearch] = useState("");
  const [procResults, setProcResults] = useState<any[]>([]);
  const [procedures, setProcedures] = useState<any[]>([]);
  const [listening, setListening] = useState(false);
  const [rxSent, setRxSent] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [aiOn, setAiOn] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiSugs, setAiSugs] = useState<AiSug[]>([]);
  const [aiWarning, setAiWarning] = useState("");
  const [prevDx, setPrevDx] = useState<any[]>([]);
  const [prevOrders, setPrevOrders] = useState<any[]>([]);
  const [prevNotes, setPrevNotes] = useState<any[]>([]);
  const [resultsReady, setResultsReady] = useState<any[]>([]);
  const [resultsNames, setResultsNames] = useState<string[]>([]);
  const [vitals, setVitals] = useState({ bp: "", temp: "", pulse: "", spo2: "", weight: "", height: "", resp: "" });
  const [vitalsFromNurse, setVitalsFromNurse] = useState(false);
  const [vitalsAt, setVitalsAt] = useState("");
  const [voiceField, setVoiceField] = useState("note");
  const [sentRx, setSentRx] = useState<any[]>([]);
  const [sentDiag, setSentDiag] = useState<any[]>([]);
  const [finished, setFinished] = useState(false);
  const [reviewRx, setReviewRx] = useState<any[]>([]);
  const [reviewOrders, setReviewOrders] = useState<any[]>([]);
  const [onlineQueue, setOnlineQueue] = useState<any[]>([]);
  const [onlineFilter, setOnlineFilter] = useState<"all" | "online_consult" | "hospital_visit">("all");
  const [serviceModal, setServiceModal] = useState<string | null>(null);
  const [serviceNote, setServiceNote] = useState("");
  const [serviceSaving, setServiceSaving] = useState(false);
  const [admType, setAdmType] = useState("General Ward");
  const [admBed, setAdmBed] = useState("");
  const [admOxygen, setAdmOxygen] = useState("No");
  const [admReason, setAdmReason] = useState("");
  const [oxygenFlow, setOxygenFlow] = useState("2 L/min");
  const [oxygenMode, setOxygenMode] = useState("Nasal Cannula");
  const [ivFluid, setIvFluid] = useState("Normal Saline 0.9%");
  const [ivRate, setIvRate] = useState("100 ml/hr");
  const [immList, setImmList] = useState<any[]>([]);
  const [immVaccine, setImmVaccine] = useState("BCG");
  const [immDose, setImmDose] = useState("Dose 1");
  const [immDate, setImmDate] = useState(new Date().toISOString().slice(0, 10));
  const [immNext, setImmNext] = useState("");
  const [immBatch, setImmBatch] = useState("");
  const [immSite, setImmSite] = useState("Left Deltoid");
  const [ancList, setAncList] = useState<any[]>([]);
  const [ancGA, setAncGA] = useState("");
  const [ancBP, setAncBP] = useState("");
  const [ancWeight, setAncWeight] = useState("");
  const [ancHb, setAncHb] = useState("");
  const [ancUrine, setAncUrine] = useState("Nil");
  const [ancFHR, setAncFHR] = useState("");
  const [ancNext, setAncNext] = useState("");
  const [ancDate, setAncDate] = useState(new Date().toISOString().slice(0, 10));
  const [nebDrug, setNebDrug] = useState("Salbutamol");
  const [nebDose, setNebDose] = useState("2.5mg");
  const [woundSite, setWoundSite] = useState("");
  const [woundType, setWoundType] = useState("Clean Wound");
  const [woundDressing, setWoundDressing] = useState("Gauze Dressing");
  const [woundNext, setWoundNext] = useState("");
  const [analytics, setAnalytics] = useState({ queue: 0, todaySeen: 0, diagnoses: 0, online: 0, onlineConsult: 0, onlineVisit: 0 });
  const [icdLoading, setIcdLoading] = useState(false);
  const [chief, setChief] = useState("");
  const [duration, setDuration] = useState("");
  const [severity, setSeverity] = useState("Moderate");
  const [onset, setOnset] = useState("Acute");
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [historyText, setHistoryText] = useState("");
  const [examText, setExamText] = useState("");
  const [addDiag, setAddDiag] = useState("");
  const [planText, setPlanText] = useState("");
  const [followup, setFollowup] = useState("");
  const [diagSent, setDiagSent] = useState(false);
  const [sendingDiag, setSendingDiag] = useState<string | null>(null);
  const voiceRef = useRef<any>(null);
  const getTariff = () => {
    const pat: any = selected?.patient || {};
    const raw = pat.hmo_name || pat.hmo_label || pat.hmo || "";
    const pay = String(pat.payment_type || pat.payer_type || "").toLowerCase();
    const isNhis = pay === "nhis" || String(raw).toLowerCase().includes("nhis");
    const isPrivate = !raw || ["private", "cash", "self"].includes(pay);
    const hmo = isNhis ? "NHIS" : String(raw).trim();
    return { hmo, isPrivate, isNhis, displayType: isPrivate ? "Private" : isNhis ? "NHIS" : hmo || "Private" };
  };
  const diagText = () => {
    const d = diagnoses.map((x: any) => `${x.code ? x.code + " " : ""}${x.description || ""}`).join(", ");
    return (d + (addDiag ? ` | ${addDiag}` : "")).trim();
  };
  const resetConsult = () => {
    setRxSent(false); setFinished(false); setServiceModal(null); setRxRows([]); setLabs([]); setScans([]); setProcedures([]); setDiagnoses([]); setNote("");
    setAiSugs([]); setAiWarning(""); setDuration(""); setSymptoms([]); setHistoryText(""); setExamText(""); setAddDiag(""); setPlanText(""); setFollowup("");
    setPrevDx([]); setPrevOrders([]); setPrevNotes([]); setSentRx([]); setSentDiag([]);
  };
  const loadVitals = useCallback(async (encId: string, patId: string) => {
    setVitalsFromNurse(false); setVitalsAt(""); setVitals({ bp: "", temp: "", pulse: "", spo2: "", weight: "", height: "", resp: "" });
    if (!encId) return;
    try {
      let { data } = await supabase.from("hospital_vitals").select("*").eq("encounter_id", encId).order("created_at", { ascending: false }).limit(1);
      if (!data?.length && patId) { const r2 = await supabase.from("hospital_vitals").select("*").eq("hospital_patient_id", patId).order("created_at", { ascending: false }).limit(1); data = r2.data || []; }
      const v = data?.[0]; if (!v) return;
      const bp = v.systolic_bp ? `${v.systolic_bp}/${v.diastolic_bp ?? ""}` : (v.bp || v.blood_pressure || "");
      setVitals({ bp: String(bp), temp: String(v.temperature_c ?? v.temperature ?? ""), pulse: String(v.pulse_bpm ?? v.pulse ?? ""), spo2: String(v.spo2 ?? v.oxygen_saturation ?? ""), weight: String(v.weight_kg ?? v.weight ?? ""), height: String(v.height_cm ?? v.height ?? ""), resp: String(v.respiratory_rate ?? v.resp_rate ?? v.resp ?? "") });
      setVitalsFromNurse(true); setVitalsAt(v.created_at ? new Date(v.created_at).toLocaleString() : "");
    } catch {}
  }, []);
  const loadSent = useCallback(async (encId: string) => {
    if (!encId) { setSentRx([]); setSentDiag([]); return; }
    const { data: rx } = await supabase.from("hospital_prescriptions").select("*").eq("encounter_id", encId).order("created_at", { ascending: false });
    setSentRx(rx || []); if ((rx || []).length) setRxSent(true);
    const { data: dg } = await supabase.from("hospital_diagnostic_orders").select("*").eq("encounter_id", encId).order("created_at", { ascending: false });
    setSentDiag(dg || []);
  }, []);
  const loadServiceHistory = useCallback(async (patId: string) => {
    if (!patId) { setImmList([]); setAncList([]); return; }
    const { data: im } = await supabase.from("hospital_immunizations").select("*").eq("hospital_patient_id", patId).order("date_given", { ascending: false }).limit(100);
    setImmList(im || []);
    const { data: an } = await supabase.from("hospital_antenatal_visits").select("*").eq("hospital_patient_id", patId).order("visit_date", { ascending: false }).limit(100);
    setAncList(an || []);
  }, []);
  const loadPrev = useCallback(async (encId: string, patId: string) => {
    if (!encId || !patId) return;
    const { data: dx } = await supabase.from("hospital_diagnoses").select("*").eq("encounter_id", encId).order("created_at", { ascending: false });
    const dxList = dx?.length ? dx : (await supabase.from("hospital_diagnoses").select("*").eq("hospital_patient_id", patId).eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(10)).data || [];
    setPrevDx(dxList);
    if (dxList.length) setDiagnoses((prev) => { const seen = new Set(prev.map((x: any) => x.code + "|" + x.description)); return [...prev, ...dxList.map((d: any) => ({ code: d.icd10_code || "", description: d.diagnosis_name || d.description || "" })).filter((m: any) => !seen.has(m.code + "|" + m.description))]; });
    const { data: ord } = await supabase.from("hospital_diagnostic_orders").select("*").eq("encounter_id", encId).order("created_at", { ascending: false });
    setPrevOrders(ord || []);
    const { data: nt } = await supabase.from("hospital_clinical_notes").select("*").eq("encounter_id", encId).order("created_at", { ascending: false }).limit(5);
    const notes = nt?.length ? nt : (await supabase.from("hospital_clinical_notes").select("*").eq("hospital_patient_id", patId).order("created_at", { ascending: false }).limit(5)).data || [];
    setPrevNotes(notes);
    if (notes[0]) { if (notes[0].presenting_complaint) setChief(notes[0].presenting_complaint); if (notes[0].history) setHistoryText(notes[0].history); if (notes[0].examination_findings) setExamText(notes[0].examination_findings); if (notes[0].plan) setPlanText(notes[0].plan); if (notes[0].assessment) setNote(notes[0].assessment); }
  }, [hospitalId]);
  const loadOnline = useCallback(async () => {
    if (!hospitalId) return [];
    let data: any[] = [];
    const { data: appts, error } = await supabase.from("hospital_appointments").select("*").eq("hospital_id", hospitalId).eq("payment_status", "paid").in("status", ["booked", "waiting_vitals", "waiting_doctor", "confirmed"]).order("created_at", { ascending: true }).limit(100);
    if (!error && appts?.length) data = appts;
    else { const { data: ob } = await supabase.from("hospital_online_bookings").select("*").eq("hospital_id", hospitalId).eq("payment_status", "paid").in("status", ["booked", "waiting_vitals", "waiting_doctor"]).order("created_at", { ascending: true }).limit(100); if (ob?.length) data = ob; }
    if (!data.length) { setOnlineQueue([]); return []; }
    const patIds = [...new Set(data.map((d: any) => d.hospital_patient_id || d.patient_id).filter(Boolean))];
    const { data: pats } = await supabase.from("hospital_patients").select("*").in("id", patIds);
    const byP = new Map((pats || []).map((p: any) => [p.id, p]));
    const enriched = data.map((d: any) => {
      const pid = d.hospital_patient_id || d.patient_id;
      const pat = byP.get(pid) || { full_name: d.patient_name || "Online Patient", phone: d.patient_phone || "", hmo_name: d.hmo_name || "Online Paid" };
      const isConsult = d.booking_type === "online_consult" || d.consultation_type === "online" || d.is_online === true;
      const isVisit = d.booking_type === "hospital_visit" || d.visit_type === "hospital";
      return { ...d, patient: pat, hospital_patient_id: pid, chief_complaint: d.reason || d.complaint || d.chief_complaint || "Online Consultation", is_online_booking: true, is_online_consult: isConsult, is_hospital_visit: isVisit, waiting_stage: d.status === "waiting_vitals" ? "Waiting Vitals (Nurse)" : "Waiting Doctor", payment_ref: d.payment_reference || d.paystack_ref || "", amount_paid: d.amount_paid || d.amount || 0, appointment_date: d.appointment_date || d.preferred_date || d.created_at, appointment_time: d.appointment_time || d.preferred_time || "" };
    });
    setOnlineQueue(enriched); return enriched;
  }, [hospitalId]);
  const load = useCallback(async () => {
    if (!hospitalId) { setLoading(false); return; }
    setLoading(true);
    try {
      const today = new Date().toISOString().slice(0, 10);
      const online = await loadOnline();
      const { data: encs } = await supabase.from("hospital_encounters").select("id, hospital_patient_id, stage, status, chief_complaint, created_at").eq("hospital_id", hospitalId).eq("stage", "doctor").neq("status", "completed").order("created_at", { ascending: true }).limit(100);
      let enriched: any[] = [];
      if (encs?.length) {
        const pIds = [...new Set(encs.map((e: any) => e.hospital_patient_id))].filter(Boolean);
        const { data: pats } = await supabase.from("hospital_patients").select("*").in("id", pIds);
        const byP = new Map((pats || []).map((p: any) => [p.id, p]));
        enriched = encs.map((e: any) => ({ ...e, patient: byP.get(e.hospital_patient_id), is_online_booking: false }));
      }
      setQueue(enriched);
      const { data: revEnc } = await supabase.from("hospital_encounters").select("id, hospital_patient_id, stage, status, chief_complaint, created_at").eq("hospital_id", hospitalId).or("stage.eq.review,status.eq.waiting_for_review,status.eq.awaiting_lab_result,status.eq.awaiting_scan_result,status.eq.pending_review").order("created_at", { ascending: false }).limit(100);
      let rev: any[] = [];
      if (revEnc?.length) {
        const pIds = [...new Set(revEnc.map((e: any) => e.hospital_patient_id))].filter(Boolean);
        const { data: rp } = await supabase.from("hospital_patients").select("*").in("id", pIds);
        const byP = new Map((rp || []).map((p: any) => [p.id, p]));
        rev = revEnc.map((e: any) => ({ ...e, patient: byP.get(e.hospital_patient_id) }));
      }
      setReviewQueue(rev);
      if (rev.length) {
        const ids = rev.map((e: any) => e.id);
        const [{ data: rRx }, { data: rOrd }] = await Promise.all([supabase.from("hospital_prescriptions").select("*").in("encounter_id", ids).order("created_at", { ascending: false }).limit(200), supabase.from("hospital_diagnostic_orders").select("*").in("encounter_id", ids).order("created_at", { ascending: false }).limit(200)]);
        setReviewRx(rRx || []); setReviewOrders(rOrd || []);
      } else { setReviewRx([]); setReviewOrders([]); }
      const { data: ready } = await supabase.from("hospital_diagnostic_orders").select("id, encounter_id, status, result_notes").eq("hospital_id", hospitalId).in("status", ["completed", "result_ready", "ready", "result_published", "published", "verified"]).order("updated_at", { ascending: false }).limit(100);
      setResultsReady(ready || []);
      if ((ready || []).length) {
        const encIds = [...new Set((ready || []).map((r: any) => r.encounter_id))].filter(Boolean);
        const { data: e2 } = await supabase.from("hospital_encounters").select("id, hospital_patient_id").in("id", encIds);
        const patIds = [...new Set((e2 || []).map((e: any) => e.hospital_patient_id))].filter(Boolean);
        if (patIds.length) {
          const { data: pn } = await supabase.from("hospital_patients").select("id, full_name").in("id", patIds);
          const byId = new Map((pn || []).map((p: any) => [p.id, p.full_name]));
          const encToPat = new Map((e2 || []).map((e: any) => [e.id, e.hospital_patient_id]));
          setResultsNames([...new Set((ready || []).map((r: any) => byId.get(encToPat.get(r.encounter_id)) || "Patient"))]);
        }
      } else setResultsNames([]);
      const { data: pr } = await supabase.from("hospital_prescriptions").select("*").eq("hospital_id", hospitalId).eq("status", "requires_doctor_review").order("created_at", { ascending: true }).limit(100);
      let prE: any[] = pr || [];
      if (prE.length) {
        const pIds = [...new Set(prE.map((x: any) => x.hospital_patient_id))].filter(Boolean);
        const { data: pp } = await supabase.from("hospital_patients").select("*").in("id", pIds);
        const byP = new Map((pp || []).map((x: any) => [x.id, x]));
        prE = prE.map((x: any) => ({ ...x, patient: byP.get(x.hospital_patient_id) }));
      }
      setPharmacyReview(prE);
      const [todayEnc, diagCount] = await Promise.all([
        supabase.from("hospital_encounters").select("id", { count: "exact" }).eq("hospital_id", hospitalId).eq("status", "completed").gte("closed_at", today + "T00:00:00").lte("closed_at", today + "T23:59:59").eq("assigned_doctor_staff_id", myStaffId),
        supabase.from("hospital_diagnoses").select("id", { count: "exact" }).eq("hospital_id", hospitalId).gte("created_at", today + "T00:00:00")
      ]);
      setAnalytics({ queue: enriched.length, todaySeen: todayEnc.count || 0, diagnoses: diagCount.count || 0, online: online.length, onlineConsult: online.filter((o: any) => o.is_online_consult).length, onlineVisit: online.filter((o: any) => o.is_hospital_visit).length });
    } catch (e: any) { toast.error(e.message); } finally { setLoading(false); }
  }, [hospitalId, loadOnline, myStaffId]);
  useEffect(() => { void load(); }, [load]);
  const openPatient = async (item: any) => {
    if (myStaffId && !item.assigned_doctor_staff_id && item.id && !item.is_online_booking) { await supabase.from("hospital_encounters").update({ assigned_doctor_staff_id: myStaffId } as never).eq("id", item.id); item = { ...item, assigned_doctor_staff_id: myStaffId }; }
    setSelected(item); setShowProfile(false); setView("consult"); resetConsult(); setChief(item.chief_complaint || "");
    await loadVitals(item.id, item.patient?.id || item.hospital_patient_id);
    await loadServiceHistory(item.patient?.id || item.hospital_patient_id);
    if (item.id) { await loadPrev(item.id, item.patient?.id || item.hospital_patient_id); await loadSent(item.id); }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const openOnline = async (booking: any) => {
    if (booking.is_hospital_visit && booking.status === "waiting_vitals") { toast.error("Hospital Visit - Nurse must take Vitals first."); return; }
    try {
      let enc: any = null;
      if (booking.encounter_id) { const { data } = await supabase.from("hospital_encounters").select("*").eq("id", booking.encounter_id).single(); enc = data; }
      if (!enc) {
        const { data: found } = await supabase.from("hospital_encounters").select("*").eq("hospital_id", hospitalId).eq("hospital_patient_id", booking.hospital_patient_id).eq("stage", "doctor").neq("status", "completed").order("created_at", { ascending: false }).limit(1);
        if (found?.length) enc = found[0];
      }
      if (!enc) {
        const { data: created, error } = await supabase.from("hospital_encounters").insert({ hospital_id: hospitalId, hospital_patient_id: booking.hospital_patient_id, stage: "doctor", status: "in_progress", chief_complaint: booking.chief_complaint || "Online Consultation", assigned_doctor_staff_id: myStaffId || null, booking_id: booking.id, is_online: true, consultation_type: booking.is_online_consult ? "online" : "hospital_visit", payment_status: "paid", payment_reference: booking.payment_ref || "" } as never).select().single();
        if (error) throw error; enc = created;
      }
      const item = { ...enc, patient: booking.patient, chief_complaint: booking.chief_complaint, is_online_booking: true, is_online_consult: booking.is_online_consult, is_hospital_visit: booking.is_hospital_visit, booking_id: booking.id, payment_ref: booking.payment_ref, amount_paid: booking.amount_paid, appointment_date: booking.appointment_date, appointment_time: booking.appointment_time, online_booking: booking };
      setSelected(item); setShowProfile(false); setView("consult"); resetConsult(); setChief(booking.chief_complaint || "");
      await loadVitals(enc.id, booking.hospital_patient_id); await loadServiceHistory(booking.hospital_patient_id);
      await loadPrev(enc.id, booking.hospital_patient_id); await loadSent(enc.id);
      toast.success("Online opened - " + (booking.patient?.full_name || ""));
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e: any) { toast.error(e.message); }
  };
  const backToQueue = () => { setShowProfile(false); setSelected(null); setView("queue"); load(); };
  const pharmacyAccept = async (rx: any) => { setPharmacyBusy(rx.id); try { const { error } = await supabase.rpc("doctor_accept_pharmacy_review", { p_rx_id: rx.id }); if (error) throw error; toast.success("Accepted - " + rx.medication); await load(); } catch (e: any) { toast.error(e.message); } finally { setPharmacyBusy(null); } };
  const pharmacyCancel = async (rx: any) => { if (!confirm("Cancel " + rx.medication + "?")) return; setPharmacyBusy(rx.id); try { const { error } = await supabase.rpc("doctor_cancel_pharmacy_review", { p_rx_id: rx.id }); if (error) throw error; toast.success("Cancelled"); await load(); } catch (e: any) { toast.error(e.message); } finally { setPharmacyBusy(null); } };
  const searchICD = async (q: string) => {
    setIcdSearch(q); if (q.length < 1) { setIcdResults([]); return; }
    setIcdLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("who-icd-search", { body: { query: q, limit: 30 } });
      if (error) throw error;
      if (data?.results?.length) {
        const mapped = data.results.map((d: any) => ({ code: d.code || d.id?.split("/").pop() || "", description: (d.title || d.description || "").replace(/<[^>]*>/g, ""), source: "WHO ICD-10" })).filter((r: any) => r.code);
        setIcdResults(Array.from(new Map(mapped.map((r: any) => [r.code, r])).values()).slice(0, 30));
      } else setIcdResults([]);
    } catch { toast.error("WHO ICD API failed"); setIcdResults([]); } finally { setIcdLoading(false); }
  };
  const tariffSearch = async (kind: "drug" | "lab" | "scan" | "procedure", q: string) => {
    if (!selected || !hospitalId) return [];
    const { hmo, isPrivate } = getTariff(); const term = q.trim(); const low = term.toLowerCase();
    const cats: any = { drug: ["DRUGS"], lab: ["LABORATORY"], scan: ["RADIOLOGY"], procedure: ["PROCEDURE", "GENERAL"] };
    if (!isPrivate && hmo) {
      const { data } = await (supabase as any).from("hmo_tariffs").select("id, hmo, hmo_name, code, name, category, price, price_kobo").eq("hospital_id", hospitalId).ilike("hmo", `%${hmo}%`).in("category", cats[kind]).order("name").limit(1000);
      if (data?.length) {
        let out = data; if (term) out = out.filter((r: any) => String(r.name || "").toLowerCase().includes(low));
        return out.slice(0, 60).map((d: any) => ({ name: d.name, code: d.code, price: Number(d.price_kobo ? d.price_kobo / 100 : d.price || 0), source: hmo + " tariff" }));
      }
    }
    if (kind === "drug") {
      let q1 = supabase.from("hospital_drugs").select("name,code,strength,unit_price_kobo").eq("hospital_id", hospitalId).eq("is_active", true).order("name").limit(60);
      if (term) q1 = q1.ilike("name", `%${term}%`);
      const { data } = await q1;
      return (data || []).map((d: any) => ({ name: [d.name, d.strength].filter(Boolean).join(" "), code: d.code || "", price: Math.round((d.unit_price_kobo || 0) / 100), source: "Hospital tariff" }));
    }
    const catMap: any = { lab: "LAB", scan: "IMAGING", procedure: "PROCEDURE" };
    const { data } = await (supabase as any).from("hospital_catalog_items").select("custom_name,custom_code,price,master_medical_items(name,code)").eq("hospital_id", hospitalId).eq("category", catMap[kind]).eq("is_active", true).limit(500);
    let out = (data || []).map((d: any) => ({ name: d.custom_name || d.master_medical_items?.name || "", code: d.custom_code || "", price: Number(d.price || 0), source: "Hospital tariff" })).filter((d: any) => d.name && (!low || d.name.toLowerCase().includes(low)));
    if (!out.length) {
      const { data: pl } = await (supabase as any).from("hospital_price_list").select("*").eq("hospital_id", hospitalId).eq("is_active", true).limit(1000);
      const want = kind === "lab" ? ["lab"] : kind === "scan" ? ["radio", "scan", "imaging"] : ["procedure", "general"];
      out = (pl || []).filter((p: any) => want.some((c) => String(p.category || "").toLowerCase().includes(c))).map((p: any) => ({ name: p.name, code: p.code || "", price: Number(p.price_kobo ? p.price_kobo / 100 : p.price || 0), source: "Price list" })).filter((d: any) => !low || d.name.toLowerCase().includes(low));
    }
    return out.sort((a: any, b: any) => a.name.localeCompare(b.name)).slice(0, 60);
  };
  const searchDrugs = async (q: string) => { setDrugSearch(q); setDrugResults(await tariffSearch("drug", q)); };
  const searchLabs = async (q: string) => { setLabSearch(q); setLabResults(await tariffSearch("lab", q)); };
  const searchScans = async (q: string) => { setScanSearch(q); setScanResults(await tariffSearch("scan", q)); };
  const searchProcs = async (q: string) => { setProcSearch(q); setProcResults(await tariffSearch("procedure", q)); };
  const addRx = (drug: any) => {
    const tmp: RxRow = { id: Math.random().toString(36).slice(2), drug_code: drug.code || "", drug_description: drug.name, price: drug.price || 0, qty_once: "1", time_freq: "BD", freq_period: "Day", presc_period: "5", total_qty: "10", remarks: "", route: "oral" };
    tmp.total_qty = calcTotal(tmp);
    setRxRows([...rxRows, tmp]); setDrugSearch(""); setDrugResults([]);
  };
  const updateRx = (id: string, field: keyof RxRow, value: string) => {
    setRxRows((rows) => rows.map((r) => {
      if (r.id !== id) return r;
      const u = { ...r, [field]: value };
      if (field !== "total_qty" && ["qty_once", "time_freq", "presc_period", "route", "drug_description"].includes(field)) u.total_qty = calcTotal(u);
      return u;
    }));
  };
  const toggleVoice = () => {
    if (listening) { try { voiceRef.current?.stop(); } catch {} setListening(false); return; }
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { toast.error("Voice needs Chrome / Edge"); return; }
    const rec = new SR(); rec.continuous = true; rec.interimResults = false; rec.lang = "en-NG";
    rec.onstart = () => setListening(true); rec.onend = () => setListening(false); rec.onerror = () => setListening(false);
    rec.onresult = (e: any) => { let txt = ""; for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) txt += e.results[i][0].transcript + " "; txt = txt.trim(); if (!txt) return; const join = (p: string) => p ? p + " " + txt : txt; if (voiceField === "chiefComplaint") setChief(join); else if (voiceField === "history") setHistoryText(join); else if (voiceField === "exam") setExamText(join); else if (voiceField === "plan") setPlanText(join); else if (voiceField === "addDiag") setAddDiag(join); else if (voiceField === "followup") setFollowup(join); else if (voiceField === "serviceNote") setServiceNote(join); else setNote(join); };
    voiceRef.current = rec; try { rec.start(); } catch { setListening(false); }
  };
  const runAiSuggest = async () => {
    const c = (chief + " " + symptoms.join(" ") + " " + historyText + " " + examText).toLowerCase();
    const out: any[] = []; let drugQ = ""; let plan = "";
    if (c.includes("fever") || c.includes("chills")) { out.push({ code: "B54", description: "Malaria" }); drugQ = "artemether"; plan += "Consider MP test. "; }
    if (c.includes("cough") || c.includes("catarrh")) { out.push({ code: "J06.9", description: "Acute upper respiratory infection" }); if (!drugQ) drugQ = "paracetamol"; }
    if (c.includes("headache")) out.push({ code: "R51", description: "Headache" });
    if (c.includes("abdominal") || c.includes("diarrh") || c.includes("vomit")) { out.push({ code: "A09", description: "Infectious gastroenteritis" }); if (!drugQ) drugQ = "ORS"; }
    if (c.includes("hypertension") || c.includes("high bp")) out.push({ code: "I10", description: "Essential hypertension" });
    if (c.includes("diabetes")) out.push({ code: "E11", description: "Type 2 diabetes mellitus" });
    if (!out.length) { toast.error("AI: add complaint first"); return; }
    setDiagnoses((prev) => { const s = new Set(prev.map((d: any) => d.code)); return [...prev, ...out.filter((d) => !s.has(d.code))]; });
    if (drugQ) await searchDrugs(drugQ);
    if (plan) setPlanText((p) => p ? p + "\nAI: " + plan : "AI: " + plan);
    toast.success("AI: " + out.map((d) => d.description).join(", "));
  };
  const runAiRx = async () => {
    if (!aiOn) { toast.error("Turn AI ON first"); return; }
    setAiLoading(true);
    try {
      const text = (diagnoses.map((d: any) => d.description + " " + d.code).join(" ") + " " + chief + " " + historyText).toLowerCase();
      const sugs: AiSug[] = [];
      const add = (a: AiSug) => { if (!sugs.find((x) => x.drug === a.drug)) sugs.push(a); };
      if (text.includes("malaria") || text.includes("b54")) { add({ drug: "Artemether / Lumefantrine 80/480mg", dose: "1 tab", freq: "BD", days: "3", total: "6", route: "oral", price: 0, reason: "Malaria" }); add({ drug: "Paracetamol 500mg", dose: "1 tab", freq: "TDS", days: "3", total: "9", route: "oral", price: 0, reason: "Fever" }); }
      if (text.includes("typhoid") || text.includes("a01")) add({ drug: "Ciprofloxacin 500mg", dose: "1 tab", freq: "BD", days: "7", total: "14", route: "oral", price: 0, reason: "Typhoid" });
      if (text.includes("cough") || text.includes("respiratory") || text.includes("j06")) { add({ drug: "Amoxicillin 500mg", dose: "1 tab", freq: "TDS", days: "5", total: "15", route: "oral", price: 0, reason: "Bacterial" }); add({ drug: "Cetirizine 10mg", dose: "1 tab", freq: "OD", days: "5", total: "5", route: "oral", price: 0, reason: "Catarrh" }); }
      if (text.includes("diarr") || text.includes("gastro")) { add({ drug: "Oral Rehydration Salts (ORS)", dose: "1 sachet", freq: "PRN", days: "3", total: "6", route: "oral", price: 0, reason: "Rehydration" }); add({ drug: "Zinc Sulphate 20mg", dose: "1 tab", freq: "OD", days: "10", total: "10", route: "oral", price: 0, reason: "Diarrhoea" }); }
      if (text.includes("hypertension") || text.includes("i10")) add({ drug: "Amlodipine 5mg", dose: "1 tab", freq: "OD", days: "30", total: "30", route: "oral", price: 0, reason: "BP" });
      if (text.includes("diabet") || text.includes("e11")) add({ drug: "Metformin 500mg", dose: "1 tab", freq: "BD", days: "30", total: "60", route: "oral", price: 0, reason: "Sugar" });
      if (!sugs.length) add({ drug: "Paracetamol 500mg", dose: "1 tab", freq: "TDS", days: "3", total: "9", route: "oral", price: 0, reason: "Pain / Fever" });
      setAiSugs(sugs); setAiWarning("Confirm with test. Review before sending.");
      toast.success(sugs.length + " AI suggestion(s)");
    } finally { setAiLoading(false); }
  };
  const addAi = (s: AiSug) => {
    if (rxRows.find((r) => r.drug_description === s.drug)) { toast.error("Already added"); return; }
    const t: RxRow = { id: Math.random().toString(36).slice(2), drug_code: s.drug.slice(0, 6).toUpperCase(), drug_description: s.drug, price: 0, qty_once: s.dose, time_freq: s.freq, freq_period: "Day", presc_period: s.days, total_qty: s.total, remarks: "AI - " + s.reason, route: s.route };
    if (isSyrup(t.drug_description, t.route)) t.total_qty = "1";
    setRxRows((p) => [...p, t]);
  };
  const pushService = async (name: string, details: string) => {
    const { data: auth } = await supabase.auth.getUser();
    const { data, error } = await supabase.from("hospital_diagnostic_orders").insert({ hospital_id: hospitalId, encounter_id: selected.id, order_kind: "service", tests: [name], test_name: name, status: "requested", ordered_by: auth.user?.id ?? null, payer_type: getTariff().isNhis ? "nhis" : getTariff().isPrivate ? "private" : "hmo", diagnosis: diagText(), service_details: details } as any).select("*").single();
    if (error) throw error; if (data) setSentDiag((p) => [data, ...p]); return data;
  };
  const saveGeneric = async (name: string, details: string, table?: string, payload?: any) => {
    if (!selected) return; setServiceSaving(true);
    try { if (table && payload) { const { error } = await supabase.from(table).insert(payload); if (error) throw error; } await pushService(name, details); toast.success(name + " ordered"); setServiceModal(null); setServiceNote(""); } catch (e: any) { toast.error(e.message); } finally { setServiceSaving(false); }
  };
  const saveAdmission = async () => {
    setServiceSaving(true);
    try {
      const { data: auth } = await supabase.auth.getUser();
      const { error } = await supabase.from("hospital_admissions").insert({ hospital_id: hospitalId, hospital_patient_id: selected.patient?.id, encounter_id: selected.id, admission_type: admType, ward_type: admType, bed_number: admBed || null, oxygen_required: admOxygen, reason: admReason || chief || diagText(), diagnosis: diagText(), status: "admitted", admitted_at: new Date().toISOString(), admitted_by: auth.user?.id ?? null, notes: `Admission: ${admType} | Bed: ${admBed || "To assign"} | Oxygen: ${admOxygen}` } as any);
      if (error) throw error;
      await supabase.from("hospital_encounters").update({ stage: "admission", status: "admitted" } as any).eq("id", selected.id);
      toast.success("Patient admitted - " + admType); setServiceModal(null);
    } catch (e: any) { toast.error(e.message); } finally { setServiceSaving(false); }
  };
  const saveImm = async () => {
    setServiceSaving(true);
    try {
      const next = immNext || new Date(new Date(immDate).getTime() + 28 * 24 * 3600 * 1000).toISOString().slice(0, 10);
      const { data, error } = await supabase.from("hospital_immunizations").insert({ hospital_id: hospitalId, hospital_patient_id: selected.patient?.id, encounter_id: selected.id, vaccine_name: immVaccine, vaccine: immVaccine, dose_number: immDose, dose: immDose, date_given: immDate, next_dose_date: next, next_due_date: next, batch_number: immBatch || null, site: immSite, status: "given", given_by: myStaffId, notes: serviceNote } as any).select("*").single();
      if (error) throw error; if (data) setImmList((p) => [data, ...p]);
      await pushService(`Immunization - ${immVaccine} ${immDose}`, `Given ${immDate} | Next: ${next}`);
      toast.success(immVaccine + " saved - Next: " + next); setImmNext(""); setImmBatch("");
    } catch (e: any) { toast.error(e.message); } finally { setServiceSaving(false); }
  };
  const saveAnc = async () => {
    setServiceSaving(true);
    try {
      const next = ancNext || new Date(new Date(ancDate).getTime() + 28 * 24 * 3600 * 1000).toISOString().slice(0, 10);
      const { data, error } = await supabase.from("hospital_antenatal_visits").insert({ hospital_id: hospitalId, hospital_patient_id: selected.patient?.id, encounter_id: selected.id, visit_date: ancDate, gestational_age: ancGA, bp: ancBP, blood_pressure: ancBP, weight_kg: Number(ancWeight) || null, hb: ancHb, haemoglobin: ancHb, urine: ancUrine, fetal_heart_rate: ancFHR, next_visit_date: next, next_appointment: next, status: "completed", notes: serviceNote } as any).select("*").single();
      if (error) throw error; if (data) setAncList((p) => [data, ...p]);
      await pushService("Antenatal Visit", `GA ${ancGA} | BP ${ancBP} | Next ${next}`);
      toast.success("ANC saved - Next: " + next); setServiceNote("");
    } catch (e: any) { toast.error(e.message); } finally { setServiceSaving(false); }
  };
  const openService = (key: string) => {
    setServiceNote("");
    if (key === "Immunization") { const f = ALL_VACCINES.find((x) => x.name === immVaccine); setImmNext(new Date(Date.now() + (f?.nextDays || 28) * 24 * 3600 * 1000).toISOString().slice(0, 10)); }
    if (key === "Antenatal") { setAncNext(new Date(Date.now() + 28 * 24 * 3600 * 1000).toISOString().slice(0, 10)); setAncBP(vitals.bp || ""); setAncWeight(vitals.weight || ""); }
    if (key === "Wound Dressing") setWoundNext(new Date(Date.now() + 3 * 24 * 3600 * 1000).toISOString().slice(0, 10));
    setServiceModal(key);
  };
  const sendRx = async () => {
    if (!rxRows.length) { toast.error("Add drugs first"); return; }
    setSavingRx(true);
    try {
      const tariff = getTariff(); const { data: auth } = await supabase.auth.getUser();
      const batch = `RX-${Date.now().toString(36).toUpperCase()}`; const payer = tariff.isNhis ? "nhis" : tariff.isPrivate ? "private" : "hmo"; const diag = diagText();
      const bulk = rxRows.map((r) => { const unit = Math.round((Number(r.price) || 0) * 100); const qty = Number(r.total_qty) || 1; const pct = tariff.isNhis ? 10 : 0; return { encounter_id: selected.id, hospital_id: hospitalId, hospital_patient_id: selected.patient?.id, prescribed_by: auth.user?.id ?? null, medication: r.drug_description, dosage: r.qty_once, frequency: `${r.time_freq} / ${r.freq_period}`, duration: `${r.presc_period} days`, quantity: qty, route: r.route || "oral", instructions: r.remarks || null, batch_number: batch, unit_price_kobo: unit, payer_type: payer, copay_percent: pct, amount_due_kobo: tariff.isNhis ? Math.round(unit * qty * pct / 100) : unit * qty, amount_paid_kobo: 0, status: "pending_vetting", release_status: "awaiting_vetting", ai_suggested: aiOn, ai_diagnosis: diag, diagnosis: diag, diagnosis_name: diag } as any; });
      const { data: inserted, error } = await supabase.from("hospital_prescriptions").insert(bulk as any).select("*");
      if (error) throw error; if (inserted?.length) setSentRx((p) => [...inserted, ...p]);
      await supabase.from("hospital_encounters").update({ stage: "pharmacy" } as never).eq("id", selected.id).eq("hospital_id", hospitalId);
      toast.success(rxRows.length + " drugs sent to Pharmacy"); setRxSent(true); setDrugSearch(""); setDrugResults([]);
    } catch (e: any) { toast.error(e.message); } finally { setSavingRx(false); }
  };
  const sendDiag = async (kind: "lab" | "radiology" | "procedure", items: any[]) => {
    if (!selected || !items.length) return false;
    const { data: auth } = await supabase.auth.getUser(); const tariff = getTariff();
    const total = Math.round(items.reduce((s: number, i: any) => s + (Number(i.price) || 0), 0) * 100);
    const { data: inserted, error } = await supabase.from("hospital_diagnostic_orders").insert({ hospital_id: hospitalId, encounter_id: selected.id, order_kind: kind, tests: items.map((i: any) => i.name), status: "requested", ordered_by: auth.user?.id ?? null, price_kobo: total, payer_type: tariff.isNhis ? "nhis" : tariff.isPrivate ? "private" : "hmo", release_status: tariff.isPrivate ? "awaiting_payment" : "awaiting_vetting", diagnosis: diagText() } as any).select("*");
    if (error) throw error; if (inserted) setSentDiag((p) => [inserted, ...p]); return true;
  };
  const sendLabsNow = async (kind: "lab" | "radiology") => {
    const items = kind === "lab" ? [...labs, ...procedures] : scans;
    if (!items.length) { toast.error("Add tests first"); return; }
    setSendingDiag(kind);
    try { await sendDiag(kind, items); await supabase.from("hospital_encounters").update({ stage: "diagnostics" } as never).eq("id", selected.id).eq("hospital_id", hospitalId); toast.success(items.length + " sent"); if (kind === "lab") { setLabs([]); setProcedures([]); } else setScans([]); setDiagSent(true); } catch (e: any) { toast.error(e.message); } finally { setSendingDiag(null); }
  };
  const sendProcsNow = async () => {
    if (!procedures.length) { toast.error("Add procedure first"); return; }
    setSendingDiag("procedure");
    try { await sendDiag("procedure", procedures); toast.success("Procedure(s) sent"); setProcedures([]); setDiagSent(true); } catch (e: any) { toast.error(e.message); } finally { setSendingDiag(null); }
  };
  const finish = async () => {
    if (!selected) return;
    if (rxRows.length > 0 && !rxSent) await sendRx();
    if (!diagnoses.length && !note.trim() && !chief.trim()) { toast.error("Add diagnosis or notes"); return; }
    setSaving(true);
    try {
      const patient = selected.patient;
      if (labs.length || procedures.length) await sendDiag("lab", [...labs, ...procedures]);
      if (scans.length) await sendDiag("radiology", scans);
      const hasLab = diagSent || labs.length > 0 || scans.length > 0 || procedures.length > 0 || sentDiag.length > 0;
      const nextStage = hasLab ? "diagnostics" : rxSent || sentRx.length > 0 ? "pharmacy" : "completed";
      const diagTxt = diagnoses.map((d: any) => `${d.code} ${d.description}`).join(", ") + (addDiag ? ` | Add: ${addDiag}` : "");
      const fullNote = `CC: ${chief || selected.chief_complaint} | DUR: ${duration} | ONSET: ${onset} | SEV: ${severity} | SYMPT: ${symptoms.join(", ")} | FU: ${followup} | NOTES: ${note}`.trim();
      const { data: auth } = await supabase.auth.getUser();
      const { error: noteErr } = await supabase.from("hospital_clinical_notes").insert({ encounter_id: selected.id, hospital_id: hospitalId, author_user_id: auth.user?.id ?? null, presenting_complaint: chief || selected.chief_complaint || null, history: historyText || null, examination_findings: examText || null, assessment: fullNote, diagnosis: diagTxt || null, plan: planText || null, diagnoses: diagnoses, finalized_at: new Date().toISOString() } as any);
      if (noteErr) throw noteErr;
      await supabase.from("hospital_prescriptions").update({ diagnosis: diagTxt, diagnosis_name: diagTxt } as any).eq("encounter_id", selected.id).catch(() => {});
      await supabase.from("hospital_diagnostic_orders").update({ diagnosis: diagTxt } as any).eq("encounter_id", selected.id).catch(() => {});
      if (diagnoses.length) {
        const age = calcAge(patient); const gender = String(patient?.gender || patient?.sex || "unknown").toLowerCase();
        const { data: ex } = await supabase.from("hospital_diagnoses").select("icd10_code,diagnosis_name").eq("encounter_id", selected.id);
        const keys = new Set((ex || []).map((d: any) => (d.icd10_code || "") + "|" + (d.diagnosis_name || "")));
        const rows = diagnoses.filter((d: any) => !keys.has((d.code || "") + "|" + (d.description || ""))).map((d: any) => ({ hospital_id: hospitalId, hospital_patient_id: patient?.id, encounter_id: selected.id, diagnosis_name: d.description, description: d.description, icd10_code: d.code, category: d.description, severity: severity || "Moderate", notes: addDiag || null, patient_age: age, patient_gender: gender, age_group: age === null ? "unknown" : age < 18 ? "child" : "adult", gender_group: gender.startsWith("f") ? "female" : gender.startsWith("m") ? "male" : "unknown", diagnosed_by: auth.user?.id ?? null }));
        if (rows.length) { const { error: dxErr } = await supabase.from("hospital_diagnoses").insert(rows as any); if (dxErr) toast.error("Diagnosis stats failed: " + dxErr.message); else toast.success("Diagnosis saved - " + rows.length + " recorded"); }
      }
      const upd: any = { stage: nextStage, updated_at: new Date().toISOString(), assigned_doctor_staff_id: myStaffId || selected.assigned_doctor_staff_id || null };
      if (nextStage === "diagnostics") upd.status = "awaiting_lab_result";
      if (nextStage === "completed") { upd.status = "completed"; upd.closed_at = new Date().toISOString(); }
      const { error: encErr } = await supabase.from("hospital_encounters").update(upd).eq("id", selected.id).eq("hospital_id", hospitalId);
      if (encErr) throw encErr;
      if (selected.is_online_booking && selected.booking_id) {
        await supabase.from("hospital_appointments").update({ status: "completed" } as never).eq("id", selected.booking_id).catch(() => {});
        await supabase.from("hospital_online_bookings").update({ status: "completed" } as never).eq("id", selected.booking_id).catch(() => {});
      }
      toast.success(hasLab ? "Consultation saved - tests sent" : "Consultation completed: " + patient.full_name);
      setFinished(true); setSelected(null); setView("queue"); resetConsult(); setChief(""); setDuration(""); setSymptoms([]); setHistoryText(""); setExamText(""); setAddDiag(""); setPlanText(""); setFollowup("");
      await load();
    } catch (e: any) { console.error(e); toast.error(e.message || "Failed"); } finally { setSaving(false); }
  };
  if (loading) return <HospitalPortalShell ctx={ctx} title="Doctor Work Station" allowed={["hospital_admin", "doctor"]}><div className="flex min-h-[50vh] items-center justify-center"><Loader2 className="h-6 w-6 animate-spin" /></div></HospitalPortalShell>;
  const filteredQueue = queue.filter((q: any) => (q.patient?.full_name || "").toLowerCase().includes(search.toLowerCase()));
  const filteredReview = reviewQueue.filter((q: any) => (q.patient?.full_name || "").toLowerCase().includes(search.toLowerCase()));
  const filteredOnline = onlineQueue.filter((o: any) => (onlineFilter === "all" || (onlineFilter === "online_consult" && o.is_online_consult) || (onlineFilter === "hospital_visit" && o.is_hospital_visit)) && (o.patient?.full_name || "").toLowerCase().includes(search.toLowerCase()));
  const pat = selected?.patient || {};
  const patAge = calcAge(pat);
  const patHmo = pat.hmo_name || pat.hmo_label || pat.hmo || (selected?.is_online_booking ? "Online Paid" : "Private");
  const patMRN = pat.mrn || pat.patient_code || pat.file_number || pat.id?.slice(0, 8) || "";
  const patPhone = pat.phone || pat.phone_number || "";
  const patGender = pat.gender || pat.sex || "";
  const patHeader = selected ? `${pat.full_name || "Patient"} - ${patHmo}` : "";
  const isFemale = String(patGender || "").toLowerCase().startsWith("f");
  const SERVICES = [
    { key: "Admission", label: "Admission", desc: "Admit to ward", icon: BedDouble, bg: "bg-red-50 border-red-200 text-red-700", iconBg: "bg-red-500" },
    { key: "Oxygen", label: "Oxygen", desc: "O2 therapy", icon: Wind, bg: "bg-sky-50 border-sky-200 text-sky-700", iconBg: "bg-sky-500" },
    { key: "IV Fluids", label: "IV Fluids", desc: "Drip / infusion", icon: Droplets, bg: "bg-blue-50 border-blue-200 text-blue-700", iconBg: "bg-blue-600" },
    ...(isFemale ? [{ key: "Antenatal", label: "Antenatal", desc: "ANC visit", icon: Baby, bg: "bg-pink-50 border-pink-200 text-pink-700", iconBg: "bg-pink-500" }] : []),
    { key: "Immunization", label: "Immunization", desc: "Vaccines", icon: Syringe, bg: "bg-emerald-50 border-emerald-200 text-emerald-700", iconBg: "bg-emerald-500" },
    { key: "Nebulization", label: "Nebulization", desc: "Nebuliser", icon: Wind, bg: "bg-cyan-50 border-cyan-200 text-cyan-700", iconBg: "bg-cyan-500" },
    { key: "Wound Dressing", label: "Wound Dressing", desc: "Dressing", icon: Bandage, bg: "bg-amber-50 border-amber-200 text-amber-700", iconBg: "bg-amber-500" },
    { key: "Catheterization", label: "Catheter", desc: "Urinary catheter", icon: Droplets, bg: "bg-orange-50 border-orange-200 text-orange-700", iconBg: "bg-orange-500" },
    { key: "Blood Transfusion", label: "Blood Transfusion", desc: "Blood / pint", icon: Heart, bg: "bg-rose-50 border-rose-200 text-rose-700", iconBg: "bg-rose-600" },
    { key: "Observation", label: "Observation", desc: "Observe 4-24h", icon: Eye, bg: "bg-indigo-50 border-indigo-200 text-indigo-700", iconBg: "bg-indigo-500" },
    { key: "Isolation", label: "Isolation", desc: "Isolate patient", icon: ShieldCheck, bg: "bg-yellow-50 border-yellow-200 text-yellow-700", iconBg: "bg-yellow-500" },
    { key: "ECG", label: "ECG", desc: "Heart tracing", icon: Activity, bg: "bg-teal-50 border-teal-200 text-teal-700", iconBg: "bg-teal-500" },
    { key: "Physiotherapy", label: "Physiotherapy", desc: "Physio session", icon: Activity, bg: "bg-lime-50 border-lime-200 text-lime-700", iconBg: "bg-lime-500" },
    { key: "Counselling", label: "Counselling", desc: "Counsel patient", icon: HandHeart, bg: "bg-violet-50 border-violet-200 text-violet-700", iconBg: "bg-violet-500" },
    { key: "Surgery Referral", label: "Surgery Referral", desc: "Refer to theatre", icon: Scissors, bg: "bg-slate-50 border-slate-200 text-slate-700", iconBg: "bg-slate-600" },
    { key: "Dialysis", label: "Dialysis", desc: "Dialysis session", icon: Zap, bg: "bg-fuchsia-50 border-fuchsia-200 text-fuchsia-700", iconBg: "bg-fuchsia-500" },
    { key: "Blood Sugar Check", label: "Blood Sugar", desc: "RBS / FBS", icon: Droplets, bg: "bg-green-50 border-green-200 text-green-700", iconBg: "bg-green-500" }
  ];
  return (
    <HospitalPortalShell ctx={ctx} title="Doctor Dashboard" description="Clinical consultations and patient care" allowed={["hospital_admin", "hospital_it", "doctor", "hospital_doctor"]}>
      <div className="min-h-[70vh]">
        <div className="bg-white min-w-0 rounded-[26px]">
          <div className="p-4 lg:p-5 space-y-5">
            <div className="flex justify-end">
              <button onClick={() => { window.location.href = `/hospital-diagnosis-records?scope=hospital&filter=all`; }} className="flex items-center gap-2 bg-[#0056D2] hover:bg-[#0046B0] text-white font-black text-[13px] px-5 py-2.5 rounded-full shadow-lg"><BarChart3 className="w-4 h-4" /> Diagnosis Statistics and AI Health Predict</button>
            </div>
            {view !== "consult" && (
              <div className="rounded-[22px] p-[1.5px] bg-gradient-to-r from-blue-600 via-blue-600 to-cyan-600 shadow-xl">
                <div className="rounded-[20px] bg-[#0056D2] p-5 text-white">
                  <div className="flex flex-col md:flex-row justify-between gap-3">
                    <div>
                      <div className="text-blue-100 text-[11px] font-black uppercase flex items-center gap-2"><BarChart3 className="w-4 h-4" /> Doctor Analytics</div>
                      <h1 className="text-[20px] font-black mt-1 flex items-center gap-2"><Stethoscope className="w-5 h-5 text-yellow-300" /> {view === "review" ? "Waiting for Review" : "Doctor Dashboard"}</h1>
                    </div>
                    <Button onClick={load} size="sm" className="rounded-full bg-white text-[#0056D2] font-black h-9 text-xs"><BarChart3 className="w-3 h-3 mr-1" /> Refresh</Button>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mt-5">
                    <div onClick={() => { setView("queue"); setSelected(null); }} className="rounded-2xl bg-white/10 border border-white/20 p-4 cursor-pointer"><p className="text-[11px] text-blue-100 font-bold uppercase">Live Queue</p><p className="text-[32px] font-black mt-1">{analytics.queue}</p><p className="text-[10px] text-blue-100">Walk-in</p></div>
                    <div onClick={() => { setView("queue"); setSelected(null); }} className="rounded-2xl bg-green-500/20 border border-green-300/40 p-4 cursor-pointer"><p className="text-[11px] text-green-100 font-bold uppercase">Online Booked</p><p className="text-[32px] font-black mt-1">{analytics.online}</p><p className="text-[10px] text-green-100">{analytics.onlineConsult} Virtual - {analytics.onlineVisit} Visit</p></div>
                    <div onClick={() => { setView("review"); setSelected(null); }} className="rounded-2xl bg-white/10 border border-white/20 p-4 cursor-pointer"><p className="text-[11px] text-green-100 font-bold uppercase">Results Ready</p><p className="text-[32px] font-black mt-1">{resultsReady.length}</p><p className="text-[10px] text-green-100">{resultsReady.length > 0 ? resultsNames.slice(0, 2).join(", ") : "No result ready"}</p></div>
                    <div onClick={() => { setView("review"); setSelected(null); }} className="rounded-2xl bg-amber-500/20 border border-amber-300/30 p-4 cursor-pointer"><p className="text-[11px] text-amber-200 font-bold uppercase">Waiting Review</p><p className="text-[32px] font-black mt-1">{reviewQueue.length}</p></div>
                    <div className="rounded-2xl bg-white/10 border border-white/20 p-4"><p className="text-[11px] text-blue-100 font-bold uppercase">Today Seen</p><p className="text-[32px] font-black mt-1">{analytics.todaySeen}</p></div>
                    <div className="rounded-2xl bg-white/10 border border-white/20 p-4"><p className="text-[11px] text-blue-100 font-bold uppercase">Diagnoses Today</p><p className="text-[32px] font-black mt-1">{analytics.diagnoses}</p></div>
                  </div>
                  {resultsReady.length > 0 && <div className="mt-3 bg-white text-slate-800 rounded-xl px-3 py-2 text-[12px] font-bold flex flex-wrap gap-2 items-center"><span className="text-green-700">Result Ready:</span>{resultsNames.slice(0, 5).map((n: string, i: number) => (<span key={i} className="bg-green-100 text-green-800 px-2 py-0.5 rounded-full text-[11px]">{n}</span>))}<button onClick={() => setView("review")} className="ml-auto bg-[#0056D2] text-white px-3 py-1 rounded-full text-[11px] font-black">Go to Review</button></div>}
                </div>
              </div>
            )}
            {pharmacyReview.length > 0 && view === "queue" && (
              <div className="m-3 p-3 rounded-xl border-2 border-amber-400 bg-amber-50">
                <div className="flex justify-between items-center"><p className="font-black text-sm text-amber-900">Pharmacy Review - {pharmacyReview.length} drug(s) sent back</p><Badge className="bg-amber-500 text-white">{pharmacyReview.length}</Badge></div>
                <div className="mt-2 space-y-2">
                  {pharmacyReview.map((rx: any) => (
                    <div key={rx.id} className="bg-white rounded-lg border p-2 flex flex-col md:flex-row md:items-center gap-2 justify-between">
                      <div className="text-[12px]"><p className="font-bold">{rx.patient?.full_name || "Patient"} - {rx.patient?.mrn || ""}</p><p><b>{rx.medication}</b> - {rx.dosage} {rx.frequency} x {rx.quantity}</p>{rx.pharmacy_note && <p className="text-amber-700 italic text-[11px]">Pharmacy: {rx.pharmacy_note}</p>}</div>
                      <div className="flex gap-1 shrink-0"><Button size="sm" className="h-9 px-3 text-xs font-black bg-blue-600 text-white" disabled={pharmacyBusy === rx.id} onClick={() => pharmacyAccept(rx)}>Accept to Pharmacy</Button><Button size="sm" variant="destructive" className="h-9 px-3 text-xs font-black" disabled={pharmacyBusy === rx.id} onClick={() => pharmacyCancel(rx)}>Cancel</Button></div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {view === "queue" && !selected && (
              <>
                <Card className="rounded-[22px] border-green-200 shadow-xl overflow-hidden">
                  <CardHeader className="bg-green-50 border-b flex flex-row justify-between py-3">
                    <CardTitle className="text-sm font-black flex items-center gap-2"><Video className="w-4 h-4 text-green-600" /> Online / Virtual - Paid ({filteredOnline.length})</CardTitle>
                    <div className="flex gap-1.5 items-center">
                      <div className="flex bg-white rounded-full border p-0.5 text-[11px] font-black">
                        <button onClick={() => setOnlineFilter("all")} className={`px-2.5 py-1 rounded-full ${onlineFilter === "all" ? "bg-[#0056D2] text-white" : "text-slate-600"}`}>All ({onlineQueue.length})</button>
                        <button onClick={() => setOnlineFilter("online_consult")} className={`px-2.5 py-1 rounded-full ${onlineFilter === "online_consult" ? "bg-green-600 text-white" : "text-slate-600"}`}>Virtual ({analytics.onlineConsult})</button>
                        <button onClick={() => setOnlineFilter("hospital_visit")} className={`px-2.5 py-1 rounded-full ${onlineFilter === "hospital_visit" ? "bg-blue-600 text-white" : "text-slate-600"}`}>Visit ({analytics.onlineVisit})</button>
                      </div>
                      <div className="relative"><Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search..." className="h-8 w-36 rounded-full pl-8 text-xs" /></div>
                    </div>
                  </CardHeader>
                  <CardContent className="p-0 max-h-[420px] overflow-auto">
                    {filteredOnline.length === 0 ? <div className="p-10 text-center"><Video className="w-10 h-10 mx-auto text-green-300 mb-3" /><p className="text-sm text-slate-500 font-bold">No online booked consultation yet</p></div> : (
                      <div className="divide-y">
                        {filteredOnline.map((item: any) => {
                          const name = item.patient?.full_name || "Online Patient";
                          const isVisit = item.is_hospital_visit;
                          const waiting = isVisit && item.status === "waiting_vitals";
                          return (
                            <div key={item.id} className="p-4 flex justify-between items-center hover:bg-green-50/50">
                              <div className="flex gap-3 items-center">
                                <div className={`h-11 w-11 rounded-xl grid place-items-center font-bold text-xs text-white ${isVisit ? "bg-blue-600" : "bg-green-600"}`}>{name.charAt(0)}</div>
                                <div>
                                  <p className="text-sm font-black">{name} {isVisit ? <Badge className="bg-blue-600 text-white text-[9px]">HOSPITAL VISIT - PAID</Badge> : <Badge className="bg-green-600 text-white text-[9px]">ONLINE / VIRTUAL - PAID</Badge>} {waiting && <Badge className="bg-amber-500 text-white text-[9px]">AT NURSE</Badge>}</p>
                                  <p className="text-[11px] text-slate-500">{item.chief_complaint} - Paid: N{Number(item.amount_paid || 0).toLocaleString()}</p>
                                  <p className="text-[11px] text-slate-500">{item.waiting_stage} - {item.patient?.phone || ""}</p>
                                </div>
                              </div>
                              {waiting ? <Button size="sm" disabled className="rounded-full bg-slate-200 text-slate-500 text-xs font-black h-9 px-4">At Nurse</Button> : <Button size="sm" className={`rounded-full text-white text-xs font-black h-9 px-5 ${isVisit ? "bg-blue-600" : "bg-green-600"}`} onClick={() => openOnline(item)}><Video className="w-3.5 h-3.5 mr-1.5" />{isVisit ? "OPEN VISIT" : "START VIRTUAL"}</Button>}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </CardContent>
                </Card>
                <Card className="rounded-[22px] border-slate-200 shadow-xl">
                  <CardHeader className="bg-slate-50 border-b flex flex-row justify-between py-3">
                    <CardTitle className="text-sm font-black flex items-center gap-2"><Play className="w-4 h-4 fill-blue-600" /> Live Queue - Walk-in ({filteredQueue.length})</CardTitle>
                    <div className="relative"><Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search..." className="h-8 w-40 rounded-full pl-8 text-xs" /></div>
                  </CardHeader>
                  <CardContent className="p-0 max-h-[600px] overflow-auto">
                    {filteredQueue.length === 0 ? <div className="p-16 text-center"><Stethoscope className="w-10 h-10 mx-auto text-slate-300 mb-3" /><p className="text-sm text-slate-500 font-bold">No walk-in patients in queue</p></div> : (
                      <div className="divide-y">
                        {filteredQueue.map((item: any) => {
                          const name = item.patient?.full_name || "Patient";
                          return (
                            <div key={item.id} className="p-4 flex justify-between items-center hover:bg-[#00A69C]/50">
                              <div className="flex gap-3 items-center">
                                <div className="h-10 w-10 rounded-xl bg-[#00A69C] text-white grid place-items-center font-bold text-xs">{name.charAt(0)}</div>
                                <div><p className="text-sm font-black">{name} <Badge variant="outline" className="text-[9px]">WALK-IN - {item.patient?.hmo_name || "Private"}</Badge></p><p className="text-[11px] text-slate-500">{item.chief_complaint || "Consult"}</p></div>
                              </div>
                              <Button size="sm" className="rounded-full bg-[#00A69C] text-white text-xs font-black h-9 px-5" onClick={() => openPatient(item)}><Eye className="w-3.5 h-3.5 mr-1.5" /> OPEN</Button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </>
            )}
            {view === "review" && !selected && (
              <Card className="rounded-[22px] border-amber-200 shadow-xl">
                <CardHeader className="bg-amber-50 border-b flex flex-row justify-between py-3">
                  <CardTitle className="text-sm font-black flex items-center gap-2"><EyeIcon className="w-4 h-4 text-amber-600" /> Waiting for Review ({filteredReview.length})</CardTitle>
                  <Button size="sm" variant="outline" className="rounded-full h-8 text-xs" onClick={() => setView("queue")}>Back to Queue</Button>
                </CardHeader>
                <CardContent className="p-0 max-h-[900px] overflow-auto">
                  {filteredReview.length === 0 ? <div className="p-16 text-center"><ClipboardList className="w-10 h-10 mx-auto text-amber-300 mb-3" /><p className="text-sm text-slate-600 font-bold">No patients waiting for review</p></div> : (
                    <div className="divide-y">
                      {filteredReview.map((item: any) => {
                        const name = item.patient?.full_name || "Patient";
                        const isReady = resultsReady.some((r: any) => r.encounter_id === item.id);
                        const myRx = reviewRx.filter((r: any) => r.encounter_id === item.id);
                        const myOrd = reviewOrders.filter((o: any) => o.encounter_id === item.id);
                        return (
                          <div key={item.id} className="p-4 space-y-3">
                            <div className="flex justify-between items-center">
                              <div className="flex gap-3 items-center">
                                <div className="h-10 w-10 rounded-xl bg-amber-500 text-white grid place-items-center font-bold text-xs">{name.charAt(0)}</div>
                                <div><p className="text-sm font-black">{name} {isReady && <span className="bg-green-600 text-white text-[9px] px-1.5 py-0.5 rounded-full">RESULT READY</span>}</p><p className="text-[11px] text-slate-500">{item.chief_complaint || "Review"}</p></div>
                              </div>
                              <Button size="sm" className="rounded-full bg-amber-600 text-white text-xs font-black h-9 px-5" onClick={() => openPatient(item)}><EyeIcon className="w-3.5 h-3.5 mr-1.5" /> REVIEW</Button>
                            </div>
                            <div className="grid md:grid-cols-2 gap-3">
                              <div className="rounded-xl border bg-white p-3">
                                <p className="text-[11px] font-black">Prescriptions ({myRx.length})</p>
                                {myRx.length === 0 ? <p className="text-[11px] text-slate-400 mt-1">No drug yet.</p> : myRx.map((r: any) => (<div key={r.id} className="flex justify-between text-[12px] border-b py-1.5"><span><b>{r.medication}</b> - {r.dosage} {r.frequency} x {r.quantity}</span><Badge className="bg-emerald-600 text-white text-[10px]">{(r.status || "SENT").toUpperCase()}</Badge></div>))}
                                <Button size="sm" className="mt-2 rounded-full bg-blue-600 text-white text-[11px] font-black h-8" onClick={() => openPatient(item)}>+ Add Prescription</Button>
                              </div>
                              <div className="rounded-xl border bg-white p-3">
                                <p className="text-[11px] font-black">Orders ({myOrd.length})</p>
                                {myOrd.length === 0 ? <p className="text-[11px] text-slate-400 mt-1">No order yet.</p> : myOrd.map((o: any) => { const ready = ["completed", "result_ready", "ready", "result_published", "published", "verified"].includes(String(o.status || "").toLowerCase()); return (<div key={o.id} className="text-[12px] border-b py-1.5"><div className="flex justify-between"><span><b>{(o.tests || []).join(", ") || o.test_name || o.order_kind}</b></span>{ready ? <Badge className="bg-green-600 text-white text-[10px]">RESULT READY</Badge> : <Badge className="bg-amber-500 text-white text-[10px]">{(o.status || "SENT").toUpperCase()}</Badge>}</div>{o.result_notes && <LabClean result_notes={o.result_notes} />}</div>); })}
                                <Button size="sm" className="mt-2 rounded-full bg-teal-600 text-white text-[11px] font-black h-8" onClick={() => openPatient(item)}>+ Add Order</Button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
            {view === "consult" && selected && (
              <Card className="rounded-[22px] border-blue-200 shadow-2xl bg-white border-2 overflow-hidden">
                <CardHeader className="bg-blue-50 border-b py-3 flex flex-row justify-between">
                  <div className="flex gap-3 items-center">
                    <Button size="sm" variant="outline" className="rounded-full h-8 px-3 text-xs font-bold" onClick={backToQueue}>Go Back</Button>
                    <div className="h-14 w-14 rounded-2xl bg-blue-600 text-white grid place-items-center font-black text-lg">{selected.patient?.full_name?.charAt(0)}</div>
                    <div><CardTitle className="text-[15px] font-black">{patHeader}</CardTitle><p className="text-[11px] text-slate-600">MRN: {patMRN} - Age: {patAge ?? "-"} - Gender: {patGender || "-"} - Phone: {patPhone || "-"} - HMO: {patHmo}</p><p className="text-[11px] text-slate-600">Complaint: {chief || selected.chief_complaint || "General"}</p></div>
                  </div>
                  <div className="flex gap-2 items-center">
                    <Button size="sm" variant="outline" className="rounded-full h-8 px-3 text-xs font-bold border-blue-300" onClick={() => setShowProfile(true)}>View Patient Profile</Button>
                    <Button size="icon" variant="ghost" className="rounded-full" onClick={backToQueue}><X className="w-4 h-4" /></Button>
                  </div>
                </CardHeader>
                <CardContent className="p-0 space-y-0">
                  <div className="p-4 pb-0">
                    <p className="text-[12px] font-black flex items-center gap-2 mb-2"><Sparkles className="w-4 h-4 text-violet-600" /> Other Services - Click any service for this patient</p>
                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-9 gap-2">
                      {SERVICES.map((s: any) => { const Icon = s.icon; return (<button key={s.key} onClick={() => openService(s.key)} className={`rounded-2xl border-2 ${s.bg} p-3 text-left hover:shadow-lg transition cursor-pointer`}><div className={`w-9 h-9 rounded-xl ${s.iconBg} text-white grid place-items-center mb-2`}><Icon className="w-5 h-5" /></div><p className="font-black text-[11px] leading-tight">{s.label}</p><p className="text-[10px] opacity-70 font-bold">{s.desc}</p><p className="text-[10px] font-black mt-1 flex items-center gap-0.5">Open <ChevronRight className="w-3 h-3" /></p></button>); })}
                    </div>
                  </div>
                  {serviceModal && (
                    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setServiceModal(null)}>
                      <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-auto p-5 shadow-2xl" onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-between items-center mb-3"><h3 className="font-black text-lg">{serviceModal} - {pat.full_name}</h3><Button size="icon" variant="ghost" onClick={() => setServiceModal(null)}><X className="w-4 h-4" /></Button></div>
                        {serviceModal === "Admission" && (
                          <div className="space-y-3">
                            <div className="grid grid-cols-2 gap-3">
                              <div><Label className="text-xs font-black">Type of Admission</Label><Select value={admType} onValueChange={setAdmType}><SelectTrigger className="h-10 bg-white border-2 font-bold"><SelectValue /></SelectTrigger><SelectContent>{["General Ward", "Private Ward", "Female Ward", "Male Ward", "Children Ward", "Paediatric Ward", "ICU", "HDU", "Emergency", "Isolation", "Maternity Ward", "Surgical Ward"].map((t) => (<SelectItem key={t} value={t}>{t}</SelectItem>))}</SelectContent></Select></div>
                              <div><Label className="text-xs font-black">Bed No</Label><Input value={admBed} onChange={(e) => setAdmBed(e.target.value)} placeholder="e.g. Bed 12" className="h-10 bg-slate-50 font-bold" /></div>
                              <div><Label className="text-xs font-black">Oxygen Needed?</Label><Select value={admOxygen} onValueChange={setAdmOxygen}><SelectTrigger className="h-10 bg-white font-bold"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="No">No</SelectItem><SelectItem value="Yes - Nasal Cannula">Yes - Nasal Cannula</SelectItem><SelectItem value="Yes - Face Mask">Yes - Face Mask</SelectItem><SelectItem value="Yes - Ventilator">Yes - Ventilator</SelectItem></SelectContent></Select></div>
                              <div><Label className="text-xs font-black">Reason</Label><Input value={admReason} onChange={(e) => setAdmReason(e.target.value)} placeholder="e.g. Severe malaria" className="h-10 bg-slate-50 font-bold" /></div>
                            </div>
                            <Button disabled={serviceSaving} onClick={saveAdmission} className="w-full bg-red-600 text-white font-black rounded-xl h-11">{serviceSaving ? "Admitting..." : "Admit Patient"}</Button>
                            <Button variant="outline" onClick={() => window.location.href = "/hospital-admissions"} className="w-full rounded-xl font-black">View Admission Menu</Button>
                          </div>
                        )}
                        {serviceModal === "Oxygen" && (
                          <div className="space-y-3">
                            <div className="grid grid-cols-2 gap-3">
                              <div><Label className="text-xs font-black">Mode</Label><Select value={oxygenMode} onValueChange={setOxygenMode}><SelectTrigger className="h-10 bg-white font-bold"><SelectValue /></SelectTrigger><SelectContent>{["Nasal Cannula", "Face Mask", "Non-Rebreather", "Ventilator"].map((t) => (<SelectItem key={t} value={t}>{t}</SelectItem>))}</SelectContent></Select></div>
                              <div><Label className="text-xs font-black">Flow</Label><Select value={oxygenFlow} onValueChange={setOxygenFlow}><SelectTrigger className="h-10 bg-white font-bold"><SelectValue /></SelectTrigger><SelectContent>{["1 L/min", "2 L/min", "3 L/min", "5 L/min", "10 L/min", "15 L/min"].map((t) => (<SelectItem key={t} value={t}>{t}</SelectItem>))}</SelectContent></Select></div>
                            </div>
                            <Textarea value={serviceNote} onFocus={() => setVoiceField("serviceNote")} onChange={(e) => setServiceNote(e.target.value)} placeholder="Notes..." className="bg-slate-50 font-bold min-h-[100px]" />
                            <Button disabled={serviceSaving} onClick={() => saveGeneric("Oxygen Therapy", `${oxygenMode} | ${oxygenFlow} | ${serviceNote}`, "hospital_oxygen_orders", { hospital_id: hospitalId, hospital_patient_id: selected.patient?.id, encounter_id: selected.id, mode: oxygenMode, flow_rate: oxygenFlow, notes: serviceNote, status: "active" })} className="w-full bg-sky-600 text-white font-black rounded-xl h-11">{serviceSaving ? "Saving..." : "Start Oxygen"}</Button>
                          </div>
                        )}
                        {serviceModal === "IV Fluids" && (
                          <div className="space-y-3">
                            <div className="grid grid-cols-2 gap-3">
                              <div><Label className="text-xs font-black">Fluid</Label><Select value={ivFluid} onValueChange={setIvFluid}><SelectTrigger className="h-10 bg-white font-bold"><SelectValue /></SelectTrigger><SelectContent>{["Normal Saline 0.9%", "Ringer's Lactate", "Dextrose 5%", "Dextrose Saline", "Plasma"].map((t) => (<SelectItem key={t} value={t}>{t}</SelectItem>))}</SelectContent></Select></div>
                              <div><Label className="text-xs font-black">Rate</Label><Select value={ivRate} onValueChange={setIvRate}><SelectTrigger className="h-10 bg-white font-bold"><SelectValue /></SelectTrigger><SelectContent>{["50 ml/hr", "100 ml/hr", "150 ml/hr", "200 ml/hr", "Bolus"].map((t) => (<SelectItem key={t} value={t}>{t}</SelectItem>))}</SelectContent></Select></div>
                            </div>
                            <Textarea value={serviceNote} onFocus={() => setVoiceField("serviceNote")} onChange={(e) => setServiceNote(e.target.value)} placeholder="Volume, notes..." className="bg-slate-50 font-bold min-h-[100px]" />
                            <Button disabled={serviceSaving} onClick={() => saveGeneric("IV Fluids", `${ivFluid} | ${ivRate} | ${serviceNote}`, "hospital_iv_fluids", { hospital_id: hospitalId, hospital_patient_id: selected.patient?.id, encounter_id: selected.id, fluid: ivFluid, rate: ivRate, notes: serviceNote, status: "running" })} className="w-full bg-blue-600 text-white font-black rounded-xl h-11">{serviceSaving ? "Saving..." : "Start IV Fluids"}</Button>
                          </div>
                        )}
                        {serviceModal === "Immunization" && (
                          <div className="space-y-3">
                            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3"><p className="font-black text-[13px] text-emerald-800">Immunization - {pat.full_name}</p><p className="text-[11px] text-emerald-700 font-bold mt-1">Next dose date is auto-calculated.</p></div>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                              <div><Label className="text-xs font-black">Vaccine</Label><Select value={immVaccine} onValueChange={(v) => { setImmVaccine(v); const f = ALL_VACCINES.find((x) => x.name === v); if (f) setImmNext(new Date(new Date(immDate).getTime() + f.nextDays * 24 * 3600 * 1000).toISOString().slice(0, 10)); }}><SelectTrigger className="h-10 bg-white font-bold"><SelectValue /></SelectTrigger><SelectContent>{ALL_VACCINES.map((t: any) => (<SelectItem key={t.name} value={t.name}>{t.name}</SelectItem>))}</SelectContent></Select></div>
                              <div><Label className="text-xs font-black">Dose No</Label><Select value={immDose} onValueChange={setImmDose}><SelectTrigger className="h-10 bg-white font-bold"><SelectValue /></SelectTrigger><SelectContent>{["Dose 1", "Dose 2", "Dose 3", "Booster 1", "Booster 2"].map((t) => (<SelectItem key={t} value={t}>{t}</SelectItem>))}</SelectContent></Select></div>
                              <div><Label className="text-xs font-black">Date Given</Label><Input type="date" value={immDate} onChange={(e) => setImmDate(e.target.value)} className="h-10 bg-slate-50 font-bold" /></div>
                              <div><Label className="text-xs font-black">Next Dose Date</Label><Input type="date" value={immNext} onChange={(e) => setImmNext(e.target.value)} className="h-10 bg-amber-50 border-amber-300 font-black" /></div>
                              <div><Label className="text-xs font-black">Batch No</Label><Input value={immBatch} onChange={(e) => setImmBatch(e.target.value)} className="h-10 bg-slate-50 font-bold" /></div>
                              <div><Label className="text-xs font-black">Site</Label><Select value={immSite} onValueChange={setImmSite}><SelectTrigger className="h-10 bg-white font-bold"><SelectValue /></SelectTrigger><SelectContent>{["Left Deltoid", "Right Deltoid", "Left Thigh", "Right Thigh", "Left Arm", "Right Arm"].map((t) => (<SelectItem key={t} value={t}>{t}</SelectItem>))}</SelectContent></Select></div>
                            </div>
                            <Button disabled={serviceSaving} onClick={saveImm} className="w-full bg-emerald-600 text-white font-black rounded-xl h-11">{serviceSaving ? "Saving..." : "Record Dose Given"}</Button>
                            <div className="rounded-xl border overflow-hidden">
                              <p className="bg-slate-50 px-3 py-2 text-[11px] font-black">Immunization History ({immList.length})</p>
                              {immList.length === 0 ? <p className="p-3 text-[12px] text-slate-500">No immunization yet.</p> : (
                                <div className="overflow-x-auto">
                                  <table className="w-full text-[11px]">
                                    <thead className="bg-slate-50"><tr><th className="text-left p-2">Vaccine</th><th className="text-left p-2">Dose</th><th className="text-left p-2">Date Given</th><th className="text-left p-2">Next Dose</th><th className="text-left p-2">Status</th></tr></thead>
                                    <tbody>
                                      {immList.map((r: any, i: number) => { const nxt = r.next_dose_date || r.next_due_date || ""; const over = nxt && new Date(nxt) < new Date(); return (<tr key={r.id || i} className="border-t"><td className="p-2 font-bold">{r.vaccine_name || r.vaccine}</td><td className="p-2">{r.dose_number || r.dose}</td><td className="p-2">{r.date_given ? new Date(r.date_given).toLocaleDateString() : "-"}</td><td className="p-2 font-black text-amber-700">{nxt ? new Date(nxt).toLocaleDateString() : "-"}</td><td className="p-2">{over ? <Badge className="bg-red-600 text-white text-[10px]">OVERDUE</Badge> : <Badge className="bg-emerald-600 text-white text-[10px]">GIVEN</Badge>}</td></tr>); })}
                                    </tbody>
                                  </table>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                        {serviceModal === "Antenatal" && (
                          <div className="space-y-3">
                            <div className="bg-pink-50 border border-pink-200 rounded-xl p-3"><p className="font-black text-[13px] text-pink-800">Antenatal - {pat.full_name}</p></div>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                              <div><Label className="text-xs font-black">Visit Date</Label><Input type="date" value={ancDate} onChange={(e) => setAncDate(e.target.value)} className="h-10 bg-slate-50 font-bold" /></div>
                              <div><Label className="text-xs font-black">Gestational Age</Label><Input value={ancGA} onChange={(e) => setAncGA(e.target.value)} placeholder="e.g. 28 weeks" className="h-10 bg-slate-50 font-bold" /></div>
                              <div><Label className="text-xs font-black">BP</Label><Input value={ancBP} onChange={(e) => setAncBP(e.target.value)} placeholder="120/80" className="h-10 bg-slate-50 font-bold" /></div>
                              <div><Label className="text-xs font-black">Weight kg</Label><Input value={ancWeight} onChange={(e) => setAncWeight(e.target.value)} className="h-10 bg-slate-50 font-bold" /></div>
                              <div><Label className="text-xs font-black">Hb</Label><Input value={ancHb} onChange={(e) => setAncHb(e.target.value)} className="h-10 bg-slate-50 font-bold" /></div>
                              <div><Label className="text-xs font-black">Urine</Label><Select value={ancUrine} onValueChange={setAncUrine}><SelectTrigger className="h-10 bg-white font-bold"><SelectValue /></SelectTrigger><SelectContent>{["Nil", "Protein +", "Protein ++", "Glucose +", "Blood +"].map((t) => (<SelectItem key={t} value={t}>{t}</SelectItem>))}</SelectContent></Select></div>
                              <div><Label className="text-xs font-black">Fetal Heart Rate</Label><Input value={ancFHR} onChange={(e) => setAncFHR(e.target.value)} placeholder="140 bpm" className="h-10 bg-slate-50 font-bold" /></div>
                              <div><Label className="text-xs font-black">Next Visit</Label><Input type="date" value={ancNext} onChange={(e) => setAncNext(e.target.value)} className="h-10 bg-amber-50 border-amber-300 font-black" /></div>
                            </div>
                            <Textarea value={serviceNote} onFocus={() => setVoiceField("serviceNote")} onChange={(e) => setServiceNote(e.target.value)} placeholder="ANC notes - click then Voice Fill" className="min-h-[120px] bg-white border-2 border-pink-200 rounded-2xl p-3" />
                            <Button disabled={serviceSaving} onClick={saveAnc} className="w-full bg-pink-600 text-white font-black rounded-xl h-11">{serviceSaving ? "Saving..." : "Save ANC Visit"}</Button>
                            <div className="rounded-xl border overflow-hidden">
                              <p className="bg-slate-50 px-3 py-2 text-[11px] font-black">ANC Visits ({ancList.length})</p>
                              {ancList.length === 0 ? <p className="p-3 text-[12px] text-slate-500">No ANC visit yet.</p> : (
                                <div className="overflow-x-auto">
                                  <table className="w-full text-[11px]">
                                    <thead className="bg-slate-50"><tr><th className="text-left p-2">Date</th><th className="text-left p-2">GA</th><th className="text-left p-2">BP</th><th className="text-left p-2">Weight</th><th className="text-left p-2">Hb</th><th className="text-left p-2">Next Visit</th></tr></thead>
                                    <tbody>{ancList.map((r: any, i: number) => (<tr key={r.id || i} className="border-t"><td className="p-2">{r.visit_date ? new Date(r.visit_date).toLocaleDateString() : "-"}</td><td className="p-2">{r.gestational_age || "-"}</td><td className="p-2">{r.bp || r.blood_pressure || "-"}</td><td className="p-2">{r.weight_kg || r.weight || "-"}</td><td className="p-2">{r.hb || r.haemoglobin || "-"}</td><td className="p-2 font-black text-amber-700">{r.next_visit_date ? new Date(r.next_visit_date).toLocaleDateString() : "-"}</td></tr>))}</tbody>
                                  </table>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                        {serviceModal === "Nebulization" && (
                          <div className="space-y-3">
                            <div className="grid grid-cols-2 gap-3">
                              <div><Label className="text-xs font-black">Drug</Label><Select value={nebDrug} onValueChange={setNebDrug}><SelectTrigger className="h-10 bg-white font-bold"><SelectValue /></SelectTrigger><SelectContent>{["Salbutamol", "Budesonide", "Salbutamol + Ipratropium", "Normal Saline"].map((t) => (<SelectItem key={t} value={t}>{t}</SelectItem>))}</SelectContent></Select></div>
                              <div><Label className="text-xs font-black">Dose</Label><Select value={nebDose} onValueChange={setNebDose}><SelectTrigger className="h-10 bg-white font-bold"><SelectValue /></SelectTrigger><SelectContent>{["2.5mg", "5mg", "0.5mg", "1mg"].map((t) => (<SelectItem key={t} value={t}>{t}</SelectItem>))}</SelectContent></Select></div>
                            </div>
                            <Textarea value={serviceNote} onFocus={() => setVoiceField("serviceNote")} onChange={(e) => setServiceNote(e.target.value)} placeholder="Duration, response..." className="bg-slate-50 font-bold min-h-[100px]" />
                            <Button disabled={serviceSaving} onClick={() => saveGeneric("Nebulization", `${nebDrug} ${nebDose} | ${serviceNote}`, "hospital_nebulization_orders", { hospital_id: hospitalId, hospital_patient_id: selected.patient?.id, encounter_id: selected.id, drug: nebDrug, dose: nebDose, notes: serviceNote, status: "given" })} className="w-full bg-cyan-600 text-white font-black rounded-xl h-11">{serviceSaving ? "Saving..." : "Give Nebulization"}</Button>
                          </div>
                        )}
                        {serviceModal === "Wound Dressing" && (
                          <div className="space-y-3">
                            <div className="grid grid-cols-2 gap-3">
                              <div><Label className="text-xs font-black">Wound Site</Label><Input value={woundSite} onChange={(e) => setWoundSite(e.target.value)} placeholder="e.g. Left leg" className="h-10 bg-slate-50 font-bold" /></div>
                              <div><Label className="text-xs font-black">Wound Type</Label><Select value={woundType} onValueChange={setWoundType}><SelectTrigger className="h-10 bg-white font-bold"><SelectValue /></SelectTrigger><SelectContent>{["Clean Wound", "Infected Wound", "Surgical Wound", "Burn", "Ulcer", "Laceration"].map((t) => (<SelectItem key={t} value={t}>{t}</SelectItem>))}</SelectContent></Select></div>
                              <div><Label className="text-xs font-black">Dressing</Label><Select value={woundDressing} onValueChange={setWoundDressing}><SelectTrigger className="h-10 bg-white font-bold"><SelectValue /></SelectTrigger><SelectContent>{["Gauze Dressing", "Hydrocolloid", "Foam Dressing", "Honey Dressing", "Silver Dressing"].map((t) => (<SelectItem key={t} value={t}>{t}</SelectItem>))}</SelectContent></Select></div>
                              <div><Label className="text-xs font-black">Next Dressing</Label><Input type="date" value={woundNext} onChange={(e) => setWoundNext(e.target.value)} className="h-10 bg-amber-50 border-amber-300 font-black" /></div>
                            </div>
                            <Textarea value={serviceNote} onFocus={() => setVoiceField("serviceNote")} onChange={(e) => setServiceNote(e.target.value)} placeholder="Cleaning, condition..." className="bg-slate-50 font-bold min-h-[100px]" />
                            <Button disabled={serviceSaving} onClick={() => saveGeneric("Wound Dressing", `${woundSite} | ${woundType} | ${woundDressing} | Next: ${woundNext} | ${serviceNote}`, "hospital_wound_dressing", { hospital_id: hospitalId, hospital_patient_id: selected.patient?.id, encounter_id: selected.id, wound_site: woundSite, wound_type: woundType, dressing_type: woundDressing, next_dressing_date: woundNext || null, notes: serviceNote, status: "done" })} className="w-full bg-amber-600 text-white font-black rounded-xl h-11">{serviceSaving ? "Saving..." : "Save Wound Dressing"}</Button>
                          </div>
                        )}
                        {serviceModal && !["Admission", "Oxygen", "IV Fluids", "Immunization", "Antenatal", "Nebulization", "Wound Dressing"].includes(serviceModal) && (
                          <div className="space-y-3">
                            <p className="text-[12px] font-bold text-slate-600">Order <b>{serviceModal}</b> for {pat.full_name}</p>
                            <Textarea value={serviceNote} onFocus={() => setVoiceField("serviceNote")} onChange={(e) => setServiceNote(e.target.value)} placeholder="Details..." className="bg-slate-50 font-bold min-h-[120px]" />
                            <Button disabled={serviceSaving} onClick={() => saveGeneric(serviceModal, serviceNote || serviceModal)} className="w-full bg-violet-600 text-white font-black rounded-xl h-11">{serviceSaving ? "Saving..." : `Order ${serviceModal}`}</Button>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                  <div className="m-4 rounded-3xl border-2 border-violet-300 shadow-lg overflow-hidden">
                    <div className="bg-gradient-to-r from-violet-600 via-fuchsia-500 to-amber-400 p-3 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2 text-white"><HeartPulse className="w-6 h-6" /><div><p className="font-black text-base leading-none">PATIENT VITALS - FROM NURSING STATION ONLY</p><p className="text-[11px] font-bold opacity-90">{pat.full_name} - {patMRN} - {patHmo} - {vitalsFromNurse ? `Taken by Nurse - ${vitalsAt}` : "No vitals from Nursing yet"}</p></div></div>
                      <div className="flex gap-2"><Button size="sm" onClick={toggleVoice} className={`${listening ? "bg-red-600 animate-pulse text-white" : "bg-white text-violet-700"} font-black rounded-xl h-9 px-4`}><Mic className="w-4 h-4 mr-1" />{listening ? "Listening... Stop" : "Voice Fill"}</Button><Button size="sm" onClick={runAiSuggest} disabled={aiLoading} className="bg-slate-900 text-white font-black rounded-xl h-9 px-4"><Sparkles className="w-4 h-4 mr-1" />AI Assist</Button></div>
                    </div>
                    <div className="p-4 bg-gradient-to-br from-violet-50 via-pink-50 to-amber-50">
                      {!vitalsFromNurse ? <p className="text-[12px] font-bold text-amber-700 bg-amber-100 rounded-xl p-3">No vitals from Nursing Station yet. Doctor cannot type vitals - Nurse must take them.</p> : (
                        <div className="grid grid-cols-2 md:grid-cols-7 gap-3">
                          {[{ k: "bp", label: "BP", color: "bg-red-100 border-red-300", ph: "120/80" }, { k: "temp", label: "Temp C", color: "bg-orange-100 border-orange-300", ph: "37.0" }, { k: "pulse", label: "Pulse", color: "bg-pink-100 border-pink-300", ph: "72" }, { k: "spo2", label: "SpO2 %", color: "bg-sky-100 border-sky-300", ph: "98" }, { k: "weight", label: "Weight kg", color: "bg-emerald-100 border-emerald-300", ph: "70" }, { k: "height", label: "Height cm", color: "bg-teal-100 border-teal-300", ph: "170" }, { k: "resp", label: "Resp Rate", color: "bg-indigo-100 border-indigo-300", ph: "16" }].map((f: any) => (
                            <div key={f.k} className={`rounded-2xl border-2 ${f.color} p-3`}><Label className="font-black text-[11px]">{f.label}</Label><Input value={(vitals as any)[f.k]} readOnly disabled placeholder={f.ph} className="h-10 mt-1 bg-white font-black text-center rounded-xl opacity-100" /></div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  {(sentRx.length > 0 || sentDiag.length > 0) && (
                    <div className="mx-4 mb-4 p-3 rounded-2xl border-2 border-amber-300 bg-amber-50">
                      <p className="font-black text-[13px] text-amber-900 flex items-center gap-2"><Send className="w-4 h-4" /> SENT - Saved as SENT until consultation finished ({sentRx.length + sentDiag.length}) {finished && <Badge className="bg-emerald-600 text-white"><Lock className="w-3 h-3 mr-1" /> FINISHED</Badge>}</p>
                      <div className="mt-2 space-y-1.5">
                        {sentRx.map((r: any) => (<div key={r.id} className="bg-white rounded-lg border p-2 flex justify-between text-[12px]"><span><b>{r.medication}</b> - {r.dosage} {r.frequency} - Dx: {r.diagnosis || diagText() || "-"}</span><Badge className="bg-amber-500 text-white font-black">{(r.status || "SENT").toUpperCase()}</Badge></div>))}
                        {sentDiag.map((d: any) => (<div key={d.id} className="bg-white rounded-lg border p-2 flex justify-between text-[12px]"><span><b>{(d.tests || []).join(", ") || d.test_name || d.order_kind}</b> - {d.order_kind}</span><Badge className="bg-sky-600 text-white font-black">{(d.status || "SENT").toUpperCase()}</Badge></div>))}
                      </div>
                    </div>
                  )}
                  {selected.is_online_booking && (
                    <div className="p-4 bg-green-50 border-b border-green-200 flex flex-wrap justify-between gap-2 items-center">
                      <div><p className="font-black text-[13px] text-green-800 flex items-center gap-2"><Video className="w-4 h-4" /> {selected.is_online_consult ? "ONLINE / VIRTUAL CONSULTATION" : "HOSPITAL VISIT"} - PAID - {selected.patient?.full_name}</p><p className="text-[11px] text-green-700 mt-1">Ref: {selected.payment_ref || "-"} - Paid: N{Number(selected.amount_paid || 0).toLocaleString()} - {selected.appointment_date ? new Date(selected.appointment_date).toLocaleDateString() : ""} {selected.appointment_time || ""}</p></div>
                      <div className="flex gap-1.5"><Button size="sm" className="rounded-full bg-green-600 text-white h-8 text-[11px] font-black"><PhoneCall className="w-3.5 h-3.5 mr-1" /> Call Patient</Button><Button size="sm" className="rounded-full bg-[#0056D2] text-white h-8 text-[11px] font-black"><Video className="w-3.5 h-3.5 mr-1" /> Start Video</Button></div>
                    </div>
                  )}
                  {(prevDx.length > 0 || prevOrders.length > 0) && (
                    <div className="p-4 bg-blue-50 border-b border-blue-100 space-y-3">
                      {prevDx.length > 0 && (<div className="bg-white rounded-xl border border-blue-200 p-3"><p className="text-[11px] font-black text-blue-800">Previous Diagnosis:</p><div className="flex flex-wrap gap-1.5 mt-1.5">{prevDx.map((d: any, i: number) => (<Badge key={i} className="bg-[#0056D2] text-white text-[11px]">{d.icd10_code} {d.diagnosis_name || d.description} - {new Date(d.created_at).toLocaleDateString()}</Badge>))}</div></div>)}
                      {prevOrders.length > 0 && (
                        <div className="bg-white rounded-xl border p-3 space-y-2">
                          <p className="text-[11px] font-black">Previous Tests + Results:</p>
                          {prevOrders.map((o: any, i: number) => { const ready = ["completed", "result_ready", "ready", "result_published", "published", "verified"].includes(String(o.status || "").toLowerCase()); return (<div key={o.id || i} className="rounded-lg border p-2.5 text-[12px] bg-slate-50"><div className="flex justify-between gap-2"><p className="font-bold">{(o.tests || []).join(", ") || o.test_name || o.order_kind} - {o.status}</p>{ready ? <span className="bg-green-600 text-white text-[10px] px-2 py-0.5 rounded-full">RESULT READY</span> : <span className="bg-amber-100 text-amber-800 text-[10px] px-2 py-0.5 rounded-full">Awaiting Result</span>}</div>{o.result_notes ? <LabClean result_notes={o.result_notes} /> : <p className="text-[11px] text-slate-500 mt-1">No result yet.</p>}</div>); })}
                        </div>
                      )}
                      {prevNotes.length > 0 && (<div className="bg-white rounded-xl border p-3"><p className="text-[11px] font-black">Previous Note:</p><p className="text-[11px] text-slate-600 mt-1 whitespace-pre-wrap">{prevNotes[0].assessment || prevNotes[0].diagnosis || ""}</p></div>)}
                    </div>
                  )}
                  <div className="p-4 space-y-2 border-b bg-blue-50/30 border-blue-100">
                    <Label className="text-[11px] font-black flex items-center gap-2"><ClipboardList className="w-4 h-4 text-[#0056D2]" /> Diagnosis - WHO ICD-10 {icdLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}</Label>
                    <div className="relative"><Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><Input value={icdSearch} onFocus={() => setVoiceField("icd")} onChange={(e) => searchICD(e.target.value)} placeholder="Search WHO ICD-10 - e.g. Typhoid A01.0, Malaria B54" className="pl-10 h-10 text-sm rounded-xl bg-white border-blue-200 border-2 shadow-sm" /></div>
                    {icdResults.length > 0 && (
                      <div className="border-2 border-blue-200 rounded-xl max-h-[240px] overflow-auto bg-white shadow-xl text-sm">
                        <div className="p-2 bg-blue-50 text-[11px] font-black text-[#0056D2] border-b sticky top-0">{icdResults.length} WHO results</div>
                        {icdResults.map((icd: any) => (<div key={icd.code} className="p-3 hover:bg-blue-50 flex justify-between border-b cursor-pointer" onClick={() => { if (!diagnoses.find((d) => d.code === icd.code)) setDiagnoses([...diagnoses, icd]); setIcdSearch(""); setIcdResults([]); }}><span><b className="text-[#0056D2]">{icd.code}</b> {icd.description}</span><Plus className="w-4 h-4 text-blue-600" /></div>))}
                      </div>
                    )}
                    <div className="flex flex-wrap gap-2 pt-1">
                      {diagnoses.map((d, i) => (<Badge key={i} className="bg-[#0056D2] text-white text-[11px] gap-1.5 pr-1 py-1 px-2.5 rounded-full">{d.code} {d.description} <Button size="icon" variant="ghost" className="h-4 w-4 rounded-full hover:bg-white/20" onClick={() => setDiagnoses(diagnoses.filter((_, idx) => idx !== i))}><X className="w-3 h-3" /></Button></Badge>))}
                      {diagnoses.length === 0 && <span className="text-[11px] text-slate-500 italic py-1">Type to search WHO ICD-10</span>}
                    </div>
                  </div>
                  <div className="p-4 space-y-4">
                    <div className="grid md:grid-cols-12 gap-3">
                      <div className="md:col-span-7">
                        <Label className="text-[10px] font-bold uppercase text-slate-600">Chief Complaint - Click here then Voice Fill</Label>
                        <Textarea value={chief} onFocus={() => setVoiceField("chiefComplaint")} onChange={(e) => setChief(e.target.value)} placeholder="e.g. Fever, headache..." className="min-h-[80px] text-[12px] mt-1 bg-slate-50 border-slate-200 rounded-xl" />
                      </div>
                      <div className="md:col-span-5 grid grid-cols-2 gap-3">
                        <div className="space-y-2">
                          <Label className="text-[10px] font-bold uppercase text-slate-600">Duration</Label>
                          <Input value={duration} onChange={(e) => setDuration(e.target.value)} placeholder="e.g. 3 days" className="h-9 text-xs rounded-lg bg-slate-50" />
                          <Label className="text-[10px] font-bold uppercase text-slate-600">Onset</Label>
                          <Select value={onset} onValueChange={setOnset}><SelectTrigger className="h-8 text-xs rounded-lg bg-slate-50"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Acute">Acute</SelectItem><SelectItem value="Chronic">Chronic</SelectItem><SelectItem value="Recurrent">Recurrent</SelectItem><SelectItem value="Sudden">Sudden</SelectItem></SelectContent></Select>
                        </div>
                        <div className="space-y-2">
                          <Label className="text-[10px] font-bold uppercase text-slate-600">Severity</Label>
                          <Select value={severity} onValuePaste this **after** the last line you got - it completes the file. Do not re-paste from the top.

```tsx
Change={setSeverity}><SelectTrigger className="h-9 text-xs rounded-lg bg-slate-50"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Mild">Mild</SelectItem><SelectItem value="Moderate">Moderate</SelectItem><SelectItem value="Severe">Severe</SelectItem><SelectItem value="Critical">Critical</SelectItem></SelectContent></Select>
                          <Label className="text-[10px] font-bold uppercase text-slate-600">Symptoms</Label>
                          <div className="flex flex-wrap gap-1">{["Fever", "Cough", "Vomiting", "Diarrhea", "Chest pain", "Headache", "Fatigue", "Dizziness"].map((s) => (<Badge key={s} variant="outline" onClick={() => setSymptoms((p) => p.includes(s) ? p.filter((x) => x !== s) : [...p, s])} className={`text-[9px] cursor-pointer px-2 py-0.5 rounded-full ${symptoms.includes(s) ? "bg-blue-600 text-white border-blue-600" : "hover:bg-slate-100"}`}>{s} {symptoms.includes(s) ? "Yes" : "+"}</Badge>))}</div>
                        </div>
                      </div>
                    </div>
                    <div className="grid md:grid-cols-3 gap-3">
                      <div className="rounded-xl border p-3 bg-slate-50/50">
                        <Label className="text-[10px] font-black uppercase">History and Symptoms - Click then Voice Fill</Label>
                        <Textarea value={historyText} onFocus={() => setVoiceField("history")} onChange={(e) => setHistoryText(e.target.value)} placeholder="HPI, PMH, Allergies..." className="min-h-[110px] text-[11px] mt-2 bg-white rounded-lg" />
                      </div>
                      <div className="rounded-xl border p-3 bg-white">
                        <Label className="text-[10px] font-black uppercase">Physical Examination - Click then Voice Fill</Label>
                        <Textarea value={examText} onFocus={() => setVoiceField("exam")} onChange={(e) => setExamText(e.target.value)} placeholder="O/E: Chest clear... - click then Voice Fill" className="min-h-[110px] text-[11px] mt-2 bg-slate-50 rounded-lg" />
                        <div className="grid grid-cols-3 gap-1 mt-2">
                          <Input placeholder="BP" className="h-7 text-[10px]" readOnly value={vitals.bp || ""} />
                          <Input placeholder="Temp" className="h-7 text-[10px]" readOnly value={vitals.temp || ""} />
                          <Input placeholder="Pulse" className="h-7 text-[10px]" readOnly value={vitals.pulse || ""} />
                        </div>
                      </div>
                      <div className="rounded-xl border border-blue-100 p-3 bg-blue-50">
                        <Label className="text-[10px] font-black uppercase">Additional Diagnosis / Plan - Click then Voice Fill</Label>
                        <Textarea value={addDiag} onFocus={() => setVoiceField("addDiag")} onChange={(e) => setAddDiag(e.target.value)} placeholder="Additional impression..." className="min-h-[60px] text-[11px] mt-2 bg-white rounded-lg" />
                        <Textarea value={planText} onFocus={() => setVoiceField("plan")} onChange={(e) => setPlanText(e.target.value)} placeholder="Plan..." className="min-h-[50px] text-[11px] mt-2 bg-white rounded-lg" />
                        <Textarea value={followup} onFocus={() => setVoiceField("followup")} onChange={(e) => setFollowup(e.target.value)} placeholder="Follow-up..." className="min-h-[40px] text-[11px] mt-2 bg-white rounded-lg" />
                      </div>
                    </div>
                  </div>
                  <div className="p-4 border-t bg-white space-y-3">
                    <div className="flex flex-wrap justify-between items-center gap-2">
                      <Label className="text-[11px] font-black flex items-center gap-2"><Pill className="w-4 h-4 text-[#0056D2]" /> Prescriptions - {aiOn ? "AI Prescription" : "Manual Prescription"}</Label>
                      <div className="flex items-center gap-2"><span className="text-[11px] font-bold">Manual</span><button onClick={() => { setAiOn(!aiOn); if (aiOn) setAiSugs([]); }} className={`px-3 py-1 rounded-full text-[11px] font-black ${aiOn ? "bg-violet-600 text-white" : "bg-slate-200 text-slate-600"}`}>{aiOn ? "AI ON" : "AI OFF"}</button><span className="text-[11px] font-bold">AI</span>{aiOn && <Button size="sm" className="rounded-full h-8 text-[11px] bg-violet-600" disabled={aiLoading} onClick={runAiRx}>{aiLoading ? "Thinking..." : "Suggest with AI"}</Button>}</div>
                    </div>
                    {!aiOn && (
                      <>
                        <div className="relative"><Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><Input value={drugSearch} onChange={(e) => searchDrugs(e.target.value)} placeholder={`Search drug - ${getTariff().displayType} tariff`} className="pl-10 h-10 text-sm rounded-xl bg-slate-50 border-slate-200" /></div>
                        {drugResults.length > 0 && <div className="border rounded-xl max-h-[220px] overflow-auto bg-white shadow text-sm">{drugResults.map((d: any, i: number) => (<div key={i} className="p-2.5 hover:bg-blue-50 flex justify-between border-b cursor-pointer" onClick={() => addRx(d)}><span><b>{d.name}</b> <span className="text-[10px] text-slate-400">{d.code} - {d.source}</span></span><Plus className="w-4 h-4 text-blue-600" /></div>))}</div>}
                      </>
                    )}
                    {aiOn && aiSugs.length > 0 && (
                      <div className="rounded-xl border border-violet-200 overflow-hidden">
                        <div className="flex justify-between items-center bg-violet-50 px-3 py-2"><p className="text-[11px] font-black text-violet-800">{aiSugs.length} suggestion(s) - tap Add</p><Button size="sm" className="h-7 text-[11px] bg-violet-600" onClick={() => aiSugs.forEach((s) => addAi(s))}>Add All</Button></div>
                        {aiWarning && <p className="px-3 py-1.5 text-[11px] text-amber-700 bg-amber-50">{aiWarning}</p>}
                        <div className="overflow-x-auto"><table className="w-full text-[11px]"><thead className="bg-slate-50"><tr><th className="text-left p-2">Drug</th><th className="text-left p-2">Dose</th><th className="text-left p-2">Freq</th><th className="text-left p-2">Days</th><th className="text-left p-2">Total</th><th className="text-left p-2">Type</th><th className="text-left p-2"></th></tr></thead><tbody>{aiSugs.map((s, i) => (<tr key={i} className="border-t"><td className="p-2 font-bold">{s.drug}<p className="font-normal text-slate-500 text-[10px]">{s.reason}</p></td><td className="p-2">{s.dose}</td><td className="p-2">{s.freq}</td><td className="p-2">{s.days}</td><td className="p-2">{s.total}</td><td className="p-2">{s.route}</td><td className="p-2"><Button size="sm" className="h-7 text-[11px] bg-violet-600" onClick={() => addAi(s)}>Add</Button></td></tr>))}</tbody></table></div>
                      </div>
                    )}
                    <div className="rounded-xl border overflow-hidden">
                      <p className="bg-slate-50 px-3 py-2 text-[11px] font-black">Selected Prescriptions ({rxRows.length}) - Syrups / Suspensions = Total 1</p>
                      {rxRows.length === 0 ? <p className="p-3 text-[12px] text-slate-500">No drugs selected yet.</p> : (
                        <div className="overflow-x-auto"><table className="w-full text-[11px]"><thead className="bg-slate-50"><tr><th className="text-left p-2">Drug Code</th><th className="text-left p-2">Drug Description</th><th className="text-left p-2">Type</th><th className="text-left p-2">Qty Once</th><th className="text-left p-2">Time Freq</th><th className="text-left p-2">Freq Period</th><th className="text-left p-2">Presc Period (days)</th><th className="text-left p-2">Total Qty</th><th className="text-left p-2"></th></tr></thead>
                        <tbody>{rxRows.map((row) => (
                          <tr key={row.id} className="border-t align-top">
                            <td className="p-1.5 font-mono">{row.drug_code}</td>
                            <td className="p-1.5 font-bold min-w-[140px]">{row.drug_description}</td>
                            <td className="p-1.5"><div className="flex gap-1 min-w-[150px]"><select value={MED_TYPES.some(([v]) => v === row.route) ? row.route : ""} onChange={(e) => { if (e.target.value) updateRx(row.id, "route", e.target.value); }} className="h-8 flex-1 rounded-md border bg-white px-1 text-[11px]"><option value="">Select type...</option>{MED_TYPES.map(([v, label]) => (<option key={v} value={v}>{label}</option>))}</select><input value={row.route} onChange={(e) => updateRx(row.id, "route", e.target.value)} placeholder="Or type: IV, IM..." className="h-8 w-[90px] rounded-md border bg-white px-2 text-[11px]" /></div></td>
                            <td className="p-1.5"><select value={row.qty_once} onChange={(e) => updateRx(row.id, "qty_once", e.target.value)} className="h-8 w-[70px] border rounded-md bg-white px-1 text-[11px]"><option value="">Qty</option>{["0.5", "1", "2", "1 tab", "2 tabs", "5ml", "10ml"].map((o) => (<option key={o} value={o}>{o}</option>))}</select><Input value={row.qty_once} onChange={(e) => updateRx(row.id, "qty_once", e.target.value)} className="h-8 w-[70px] mt-1 text-[11px]" placeholder="Type qty" /></td>
                            <td className="p-1.5"><select value={row.time_freq} onChange={(e) => updateRx(row.id, "time_freq", e.target.value)} className="h-8 w-[70px] border rounded-md bg-white px-1 text-[11px]">{["OD", "BD", "TDS", "QID", "QDS", "PRN", "STAT", "Nocte", "Mane"].map((o) => (<option key={o} value={o}>{o}</option>))}</select></td>
                            <td className="p-1.5"><select value={row.freq_period} onChange={(e) => updateRx(row.id, "freq_period", e.target.value)} className="h-8 w-[70px] border rounded-md bg-white px-1 text-[11px]">{["Hour", "Day", "Week"].map((o) => (<option key={o} value={o}>{o}</option>))}</select></td>
                            <td className="p-1.5"><select value={row.presc_period} onChange={(e) => updateRx(row.id, "presc_period", e.target.value)} className="h-8 w-[70px] border rounded-md bg-white px-1 text-[11px]">{["1", "3", "5", "7", "10", "14", "21", "30", "60", "90"].map((o) => (<option key={o} value={o}>{o}</option>))}</select></td>
                            <td className="p-1.5"><Input value={row.total_qty} onChange={(e) => updateRx(row.id, "total_qty", e.target.value)} className="h-8 w-[70px] font-black text-[11px]" /><span className="text-[10px] text-slate-400">{isSyrup(row.drug_description, row.route) ? "Syrup = 1" : ""}</span></td>
                            <td className="p-1.5"><Button size="icon" variant="ghost" className="h-7 w-7 text-red-500" onClick={() => setRxRows(rxRows.filter((r) => r.id !== row.id))}><Trash2 className="w-3.5 h-3.5" /></Button></td>
                          </tr>
                        ))}</tbody></table></div>
                      )}
                    </div>
                    <div className="flex gap-2"><Button className="flex-1 rounded-full bg-[#0056D2] h-10 text-xs font-black text-white" disabled={savingRx || !rxRows.length} onClick={sendRx}>{savingRx ? "Sending..." : `Send ${rxRows.length} Drug(s) to Pharmacy`}</Button></div>
                    {rxSent && <p className="text-[11px] text-green-700 font-bold">Sent to Pharmacy - saved as SENT until consultation finished</p>}
                  </div>
                  <div className="p-4 border-t bg-white space-y-3">
                    <Label className="text-[11px] font-black flex items-center gap-2"><FlaskConical className="w-4 h-4 text-[#0056D2]" /> Lab Tests - {getTariff().displayType}</Label>
                    <div className="relative"><Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><Input value={labSearch} onChange={(e) => searchLabs(e.target.value)} placeholder="Search lab test..." className="pl-10 h-10 text-sm rounded-xl bg-slate-50" /></div>
                    {labResults.length > 0 && <div className="border rounded-xl max-h-[180px] overflow-auto bg-white shadow text-sm">{labResults.map((d: any, i: number) => (<div key={i} className="p-2.5 hover:bg-blue-50 flex justify-between border-b cursor-pointer" onClick={() => { if (!labs.find((x: any) => x.name === d.name)) setLabs([...labs, d]); setLabSearch(""); setLabResults([]); }}><span><b>{d.name}</b> <span className="text-[10px] text-slate-400">{d.code}</span></span><Plus className="w-4 h-4 text-blue-600" /></div>))}</div>}
                    <div className="flex flex-wrap gap-2">{labs.map((l: any, i: number) => (<Badge key={i} className="bg-blue-600 text-white gap-1">{l.name} <X className="w-3 h-3 cursor-pointer" onClick={() => setLabs(labs.filter((_, idx) => idx !== i))} /></Badge>))}</div>
                    {labs.length > 0 && <Button size="sm" className="rounded-full bg-blue-600 h-9 text-xs font-black text-white" disabled={sendingDiag === "lab"} onClick={() => sendLabsNow("lab")}>{sendingDiag === "lab" ? "Sending..." : `Send ${labs.length} Lab Test(s)`}</Button>}
                  </div>
                  <div className="p-4 border-t bg-white space-y-3">
                    <Label className="text-[11px] font-black flex items-center gap-2"><Scan className="w-4 h-4 text-[#0056D2]" /> Scans / Radiology - {getTariff().displayType}</Label>
                    <div className="relative"><Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><Input value={scanSearch} onChange={(e) => searchScans(e.target.value)} placeholder="Search scan..." className="pl-10 h-10 text-sm rounded-xl bg-slate-50" /></div>
                    {scanResults.length > 0 && <div className="border rounded-xl max-h-[180px] overflow-auto bg-white shadow text-sm">{scanResults.map((d: any, i: number) => (<div key={i} className="p-2.5 hover:bg-blue-50 flex justify-between border-b cursor-pointer" onClick={() => { if (!scans.find((x: any) => x.name === d.name)) setScans([...scans, d]); setScanSearch(""); setScanResults([]); }}><span><b>{d.name}</b> <span className="text-[10px] text-slate-400">{d.code}</span></span><Plus className="w-4 h-4 text-blue-600" /></div>))}</div>}
                    <div className="flex flex-wrap gap-2">{scans.map((l: any, i: number) => (<Badge key={i} className="bg-teal-600 text-white gap-1">{l.name} <X className="w-3 h-3 cursor-pointer" onClick={() => setScans(scans.filter((_, idx) => idx !== i))} /></Badge>))}</div>
                    {scans.length > 0 && <Button size="sm" className="rounded-full bg-teal-600 h-9 text-xs font-black text-white" disabled={sendingDiag === "radiology"} onClick={() => sendLabsNow("radiology")}>{sendingDiag === "radiology" ? "Sending..." : `Send ${scans.length} Scan(s)`}</Button>}
                  </div>
                  <div className="p-4 border-t bg-white space-y-3">
                    <Label className="text-[11px] font-black flex items-center gap-2"><ClipboardList className="w-4 h-4 text-[#0056D2]" /> Procedures - {getTariff().displayType} Tariff</Label>
                    <p className="text-[11px] text-slate-500">Search and add a procedure for this patient.</p>
                    <div className="relative"><Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><Input value={procSearch} onChange={(e) => searchProcs(e.target.value)} placeholder={`Search procedure - ${getTariff().displayType} e.g. Wound dressing...`} className="pl-10 h-10 text-sm rounded-xl bg-slate-50" /></div>
                    {procResults.length > 0 && <div className="border rounded-xl max-h-[220px] overflow-auto bg-white shadow text-sm">{procResults.map((d: any, i: number) => (<div key={i} className="p-2.5 hover:bg-blue-50 flex justify-between border-b cursor-pointer" onClick={() => { if (!procedures.find((x: any) => x.name === d.name)) setProcedures([...procedures, d]); setProcSearch(""); setProcResults([]); toast.success(`${d.name} added`); }}><span><b>{d.name}</b> <span className="text-[10px] text-slate-400">{d.code} - {d.source}</span></span><Plus className="w-4 h-4 text-blue-600" /></div>))}</div>}
                    {procResults.length === 0 && procSearch.trim().length > 1 && <p className="text-[11px] text-slate-400">No procedure found for "{procSearch}" - try shorter word.</p>}
                    <div className="flex flex-wrap gap-2">{procedures.map((l: any, i: number) => (<Badge key={i} className="bg-violet-600 text-white gap-1">{l.name} <X className="w-3 h-3 cursor-pointer" onClick={() => setProcedures(procedures.filter((_, idx) => idx !== i))} /></Badge>))}{procedures.length === 0 && <span className="text-[11px] text-slate-400 italic">No procedure selected yet.</span>}</div>
                    {procedures.length > 0 && <Button size="sm" className="rounded-full bg-violet-600 h-9 text-xs font-black text-white" disabled={sendingDiag === "procedure"} onClick={sendProcsNow}>{sendingDiag === "procedure" ? "Sending..." : `Send ${procedures.length} Procedure(s)`}</Button>}
                  </div>
                  <div className="p-4 border-t bg-white space-y-2">
                    <Label className="text-[11px] font-black">Clinical Notes - Click here then Voice Fill</Label>
                    <Textarea value={note} onFocus={() => setVoiceField("note")} onChange={(e) => setNote(e.target.value)} placeholder="Click here, then press Voice Fill in the vitals box to dictate..." className="min-h-[80px] text-[12px] bg-slate-50 rounded-xl" />
                  </div>
                  <div className="p-4 border-t bg-gradient-to-r from-emerald-50 via-blue-50 to-violet-50 flex flex-col md:flex-row gap-2 justify-end items-center">
                    <Button className="rounded-full bg-gradient-to-r from-emerald-500 via-blue-600 to-violet-600 hover:from-emerald-600 hover:via-blue-700 hover:to-violet-700 text-white h-12 px-8 text-[15px] font-black w-full md:w-auto shadow-xl shadow-blue-500/30 border-2 border-white ring-2 ring-emerald-300" disabled={saving} onClick={finish}>{saving ? "Saving..." : "Finish Consultation"}</Button>
                  </div>
                </CardContent>
              </Card>
            )}
            {showProfile && selected && <PatientProfilePremium patient={selected.patient} onClose={() => setShowProfile(false)} />}
          </div>
        </div>
      </div>
    </HospitalPortalShell>
  );
}
