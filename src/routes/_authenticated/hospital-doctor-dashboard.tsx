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
import {
  Loader2, Stethoscope, Search, Play, Eye, Pill, FlaskConical, Scan, Plus, Trash2, X, Mic,
  ClipboardList, Users, BarChart3, CheckCircle, EyeIcon, Send, Bell, Video, Globe, PhoneCall,
  HeartPulse, Sparkles, Lock, BedDouble, Wind, Droplets, Baby, Syringe, Bandage, Heart,
  ShieldCheck, Zap, HandHeart, Scissors, Activity, ChevronRight
} from "lucide-react";
import { toast } from "sonner";

const MED_TYPE_OPTIONS: [string, string][] = [
  ["oral", "Oral tablet/capsule"],
  ["syrup", "Oral syrup/suspension"],
  ["iv", "IV injection"],
  ["im", "IM injection"],
  ["sc", "Subcutaneous (SC)"],
  ["id", "Intradermal (ID)"],
  ["infusion", "IV infusion/drip"],
  ["sublingual", "Sublingual"],
  ["topical", "Topical cream/ointment"],
  ["inhalation", "Inhaler/Nebuliser"],
  ["eye", "Eye drops"],
  ["ear", "Ear drops"],
  ["nasal", "Nasal spray/drops"],
  ["rectal", "Rectal/Suppository"],
  ["vaginal", "Vaginal pessary"],
  ["transdermal", "Transdermal patch"]
];

export function parseLabReportClean(result_notes?: string | null) {
  if (!result_notes) return [];
  const text = String(result_notes);
  const blocks = text.split(/=== TEST:\s*/).filter((b) => b.trim());
  const out: any[] = [];
  for (const b of blocks) {
    const end = b.indexOf(" ===");
    const testName = end > -1 ? b.slice(0, end).trim() : "Lab Result";
    const body = end > -1 ? b.slice(end + 4) : b;
    const lines = body.split("\n");
    const params: any[] = [];
    let remarks = "";
    for (const raw of lines) {
      const l = raw.trim();
      if (!l) continue;
      if (l.toLowerCase().includes("pathologist remarks")) continue;
      if (l.toLowerCase().includes("clinical interpretation")) continue;
      if (l.toLowerCase().includes("remarks:") && !l.includes("|")) {
        const v = l.replace(/remarks:/i, "").trim();
        if (v && v.toLowerCase() !== "seen" && v.length > 3) remarks += v + " ";
        continue;
      }
      if (l.includes("|")) {
        const parts = l.split("|").map((p) => p.trim()).filter(Boolean);
        if (parts.length < 2) continue;
        if (parts[0].toLowerCase().includes("parameter")) continue;
        if (/^-+$/.test(parts[0])) continue;
        const param = parts[0];
        const value = parts[1] || "";
        const ref = parts[2] || "";
        const flagRaw = parts[3] || "";
        const v = String(value).trim();
        if (!v || v.toLowerCase() === "not specified" || v.toLowerCase() === "not done" || v === "-") continue;
        if (v.toLowerCase() === "seen" && !param.toLowerCase().includes("parasite") && !param.toLowerCase().includes("microfilaria") && !param.toLowerCase().includes("ova")) continue;
        let flag = "Normal";
        const f = String(flagRaw || v || "").toLowerCase();
        if (f.includes("high") || f.includes("abnormal") || f.includes("positive") || f.includes("seen")) flag = "High / Abnormal";
        if (f.includes("low")) flag = "Low";
        const cleanValue = v.replace(/Flag:\s*(High|Low|Abnormal)/i, "").trim();
        params.push({ name: param, value: cleanValue, ref: ref && ref.toLowerCase() !== "not specified" ? ref : "-", flag });
      }
    }
    const rm = body.match(/Remarks:\s*(.+)/i);
    if (rm && rm[1] && rm[1].toLowerCase() !== "seen" && rm[1].trim().length > 3) remarks = rm[1].trim();
    if (params.length || remarks) out.push({ test: testName, params, remarks });
  }
  return out;
}
export const parseLabReport = parseLabReportClean;
export const Route = createFileRoute("/_authenticated/hospital-doctor-dashboard")({ component: DoctorBeautifulDashboard });

type PrescriptionRow = {
  id: string; drug_code: string; drug_description: string; price: number; percentage?: number;
  source: string; hmo: string; qty_once: string; time_freq: string; freq_period: string;
  presc_period: string; total_qty: string; remarks: string; route: string;
};
type AiSug = { drug: string; dose: string; freq: string; days: string; total: string; route: string; price: number; reason: string; note: string };

const TIME_FREQ_OPTIONS = ["OD", "BD", "TDS", "QID", "QDS", "PRN", "STAT", "Nocte", "Mane"];
const FREQ_PERIOD_OPTIONS = ["Hour", "Day", "Week"];
const PRESC_PERIOD_OPTIONS = ["1", "3", "5", "7", "10", "14", "21", "30", "60", "90"];
const QTY_ONCE_OPTIONS = ["0.5", "1", "2", "1 tab", "2 tabs", "5ml", "10ml"];
const ALL_VACCINES = [
  { name: "BCG", nextDays: 42 },
  { name: "Hepatitis B (Birth Dose)", nextDays: 42 },
  { name: "OPV 0", nextDays: 42 },
  { name: "OPV 1", nextDays: 28 },
  { name: "OPV 2", nextDays: 28 },
  { name: "OPV 3", nextDays: 28 },
  { name: "Pentavalent 1", nextDays: 28 },
  { name: "Pentavalent 2", nextDays: 28 },
  { name: "Pentavalent 3", nextDays: 28 },
  { name: "PCV 1", nextDays: 28 },
  { name: "PCV 2", nextDays: 28 },
  { name: "PCV 3", nextDays: 28 },
  { name: "IPV", nextDays: 180 },
  { name: "Measles 1", nextDays: 180 },
  { name: "Measles 2", nextDays: 365 },
  { name: "Yellow Fever", nextDays: 3650 },
  { name: "Meningitis A", nextDays: 3650 },
  { name: "Tetanus Toxoid (TT)", nextDays: 28 },
  { name: "HPV", nextDays: 180 },
  { name: "COVID-19", nextDays: 180 },
  { name: "Influenza", nextDays: 365 },
  { name: "Vitamin A", nextDays: 180 }
];

const AI_RX_KB: Record<string, { warning: string; meds: AiSug[] }> = {
  malaria: { warning: "Confirm with malaria test.", meds: [
    { drug: "Artemether / Lumefantrine 80/480mg", dose: "1 tab", freq: "BD", days: "3", total: "6", route: "oral", price: 0, reason: "First-line malaria", note: "Review" },
    { drug: "Paracetamol 500mg", dose: "1 tab", freq: "TDS", days: "3", total: "9", route: "oral", price: 0, reason: "Fever", note: "Review" }
  ]},
  typhoid: { warning: "Confirm Widal/culture.", meds: [
    { drug: "Ciprofloxacin 500mg", dose: "1 tab", freq: "BD", days: "7", total: "14", route: "oral", price: 0, reason: "Typhoid", note: "Review" }
  ]},
  respiratory: { warning: "Check SpO2.", meds: [
    { drug: "Amoxicillin 500mg", dose: "1 tab", freq: "TDS", days: "5", total: "15", route: "oral", price: 0, reason: "Bacterial", note: "Review" },
    { drug: "Cetirizine 10mg", dose: "1 tab", freq: "OD", days: "5", total: "5", route: "oral", price: 0, reason: "Catarrh", note: "Review" }
  ]},
  diarrhoea: { warning: "ORS first.", meds: [
    { drug: "Oral Rehydration Salts (ORS)", dose: "1 sachet", freq: "PRN", days: "3", total: "6", route: "oral", price: 0, reason: "Rehydration", note: "Review" },
    { drug: "Zinc Sulphate 20mg", dose: "1 tab", freq: "OD", days: "10", total: "10", route: "oral", price: 0, reason: "Diarrhoea", note: "Review" }
  ]},
  hypertension: { warning: "Check BP twice.", meds: [
    { drug: "Amlodipine 5mg", dose: "1 tab", freq: "OD", days: "30", total: "30", route: "oral", price: 0, reason: "BP", note: "Review" }
  ]},
  diabetes: { warning: "Check sugar.", meds: [
    { drug: "Metformin 500mg", dose: "1 tab", freq: "BD", days: "30", total: "60", route: "oral", price: 0, reason: "Sugar", note: "Review" }
  ]},
  pain: { warning: "Check cause.", meds: [
    { drug: "Paracetamol 500mg", dose: "1 tab", freq: "TDS", days: "3", total: "9", route: "oral", price: 0, reason: "Pain", note: "Review" }
  ]}
};

function getAiSuggestionsForDx(text: string) {
  const t = String(text || "").toLowerCase();
  const out: AiSug[] = [];
  const matched: string[] = [];
  const warnings: string[] = [];
  const push = (key: keyof typeof AI_RX_KB, label: string) => {
    if (matched.includes(label)) return;
    matched.push(label);
    warnings.push(AI_RX_KB[key].warning);
    AI_RX_KB[key].meds.forEach((m) => { if (!out.find((x) => x.drug === m.drug)) out.push(m); });
  };
  if (t.includes("malaria") || t.includes("b54")) push("malaria", "Malaria");
  if (t.includes("typhoid") || t.includes("a01")) push("typhoid", "Typhoid");
  if (t.includes("diarr") || t.includes("gastro") || t.includes("a09")) push("diarrhoea", "Gastroenteritis");
  if (t.includes("cough") || t.includes("cold") || t.includes("catarrh") || t.includes("respiratory") || t.includes("j06")) push("respiratory", "Respiratory");
  if (t.includes("hypertension") || t.includes("high bp") || t.includes("i10")) push("hypertension", "Hypertension");
  if (t.includes("diabet") || t.includes("e11")) push("diabetes", "Diabetes");
  if (t.includes("pain") || t.includes("headache")) push("pain", "Pain");
  if (!out.length && t.includes("fever")) push("pain", "Fever");
  return { meds: out, warning: warnings.join(" | "), matched };
}
function calcAge(p: any) {
  if (p?.age) return Number(p.age);
  if (p?.date_of_birth) {
    const dob = new Date(p.date_of_birth);
    if (!isNaN(dob.getTime())) return Math.floor((Date.now() - dob.getTime()) / (365.25 * 24 * 3600 * 1000));
  }
  return null;
}
function ageGroup(age: any) { if (age === null || age === undefined) return "unknown"; return age < 18 ? "child" : "adult"; }
function genderGroup(g: any) {
  const s = String(g || "").toLowerCase();
  if (s.startsWith("f")) return "female";
  if (s.startsWith("m")) return "male";
  return "unknown";
}
function isSyrupLike(name: string, route: string) {
  const s = `${name} ${route}`.toLowerCase();
  return s.includes("syrup") || s.includes("suspension") || s.includes("mixture") || s.includes("drops") || s.includes("elixir") || route === "syrup";
}
function calcTotalQty(row: PrescriptionRow) {
  if (isSyrupLike(row.drug_description, row.route)) return "1";
  const qty = parseFloat(row.qty_once) || 1;
  const freqMap: Record<string, number> = { OD: 1, BD: 2, TDS: 3, QID: 4, QDS: 4 };
  const freq = freqMap[row.time_freq] || 2;
  const days = parseInt(row.presc_period) || 5;
  return Math.ceil(qty * freq * days).toString();
}
function RouteSelectOrCustom({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const isPreset = MED_TYPE_OPTIONS.some(([v]) => v === value);
  return (
    <div className="flex gap-1 min-w-[150px]">
      <select value={isPreset ? value : ""} onChange={(e) => { if (e.target.value) onChange(e.target.value); }} className="h-8 flex-1 rounded-md border bg-white px-1 text-[11px]">
        <option value="">Select type...</option>
        {MED_TYPE_OPTIONS.map(([v, label]) => (<option key={v} value={v}>{label}</option>))}
      </select>
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder="Or type: IV, IM..." className="h-8 w-[90px] rounded-md border bg-white px-2 text-[11px]" />
    </div>
  );
}
function LabResultClean({ result_notes }: { result_notes: string }) {
  const tests = parseLabReportClean(result_notes);
  if (!tests.length) return <p className="text-[11px] text-slate-500 mt-1">No result yet - lab / radiology has not published back.</p>;
  return (
    <div className="space-y-3 mt-1.5">
      {tests.map((t: any, ti: number) => (
        <div key={ti} className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="bg-[#0056D2] text-white px-3 py-2 flex justify-between items-center">
            <p className="font-black text-[13px]">{t.test}</p>
            <span className="bg-white text-[#0056D2] text-[10px] font-black px-2 py-0.5 rounded-full">RESULT READY</span>
          </div>
          <table className="w-full text-[12px]">
            <thead className="bg-slate-50">
              <tr><th className="text-left p-2.5 font-black">Parameter</th><th className="text-left p-2.5 font-black">Result</th><th className="text-left p-2.5 font-black">Reference</th><th className="text-left p-2.5 font-black">Status</th></tr>
            </thead>
            <tbody>
              {t.params.map((p: any, pi: number) => (
                <tr key={pi} className="border-t">
                  <td className="p-2.5 font-bold">{p.name}</td>
                  <td className="p-2.5 font-black text-[13px]">{p.value}</td>
                  <td className="p-2.5 text-slate-500">{p.ref}</td>
                  <td className="p-2.5">{p.flag === "Normal" ? <span className="bg-green-100 text-green-700 text-[10px] font-black px-2 py-1 rounded-full">NORMAL</span> : <span className="bg-red-100 text-red-700 text-[10px] font-black px-2 py-1 rounded-full">{p.flag.toUpperCase()}</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {t.remarks && <div className="bg-amber-50 px-3 py-2.5 text-[12px] border-t"><b>Doctor Note / Interpretation:</b> {t.remarks}</div>}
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
  const [prescriptionRows, setPrescriptionRows] = useState<PrescriptionRow[]>([]);
  const [labSearch, setLabSearch] = useState("");
  const [labResults, setLabResults] = useState<any[]>([]);
  const [labs, setLabs] = useState<any[]>([]);
  const [scanSearch, setScanSearch] = useState("");
  const [scanResults, setScanResults] = useState<any[]>([]);
  const [scans, setScans] = useState<any[]>([]);
  const [procedureSearch, setProcedureSearch] = useState("");
  const [procedureResults, setProcedureResults] = useState<any[]>([]);
  const [procedures, setProcedures] = useState<any[]>([]);
  const [listening, setListening] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [rxSent, setRxSent] = useState(false);
  const [fullProfile, setFullProfile] = useState<any>(null);
  const [showProfile, setShowProfile] = useState(false);
  const [statsTab, setStatsTab] = useState<"patient" | "hospital" | "dcoramed">("hospital");
  const [diagStats, setDiagStats] = useState({ patient: 0, hospital: 0, dcoramed: 0, male: 0, female: 0, children: 0, boys: 0, girls: 0 });
  const [trendingDx, setTrendingDx] = useState<any[]>([]);
  const [aiRxEnabled, setAiRxEnabled] = useState(false);
  const [aiRxLoading, setAiRxLoading] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<AiSug[]>([]);
  const [aiWarning, setAiWarning] = useState("");
  const [prevDiagnoses, setPrevDiagnoses] = useState<any[]>([]);
  const [prevOrders, setPrevOrders] = useState<any[]>([]);
  const [prevNotes, setPrevNotes] = useState<any[]>([]);
  const [resultsReady, setResultsReady] = useState<any[]>([]);
  const [resultsReadyNames, setResultsReadyNames] = useState<string[]>([]);
  const [vitalsForm, setVitalsForm] = useState({ bp: "", temp: "", pulse: "", spo2: "", weight: "", height: "", resp: "" });
  const [vitalsFromNursing, setVitalsFromNursing] = useState(false);
  const [vitalsAt, setVitalsAt] = useState("");
  const [voiceField, setVoiceField] = useState("note");
  const [sentRxList, setSentRxList] = useState<any[]>([]);
  const [sentDiagList, setSentDiagList] = useState<any[]>([]);
  const [consultationFinished, setConsultationFinished] = useState(false);
  const [diagTextForSave, setDiagTextForSave] = useState("");
  const [reviewRx, setReviewRx] = useState<any[]>([]);
  const [reviewOrders, setReviewOrders] = useState<any[]>([]);
  const [onlineQueue, setOnlineQueue] = useState<any[]>([]);
  const [onlineFilter, setOnlineFilter] = useState<"all" | "online_consult" | "hospital_visit">("all");
  const [onlineLoading, setOnlineLoading] = useState(false);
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
  const [genericServiceName, setGenericServiceName] = useState("");
  const [analytics, setAnalytics] = useState({ queue: 0, todaySeen: 0, totalSeen: 0, diagnoses: 0, prescriptions: 0, labs: 0, scans: 0, procedures: 0, privateQueue: 0, hmoQueue: 0, nhisQueue: 0, avgWait: 0, topDiagnosis: "-", review: 0, resultsReady: 0, online: 0, onlineConsult: 0, onlineVisit: 0 });
  const [icdLoading, setIcdLoading] = useState(false);
  const [chiefComplaint, setChiefComplaint] = useState("");
  const [duration, setDuration] = useState("");
  const [severity, setSeverity] = useState("Moderate");
  const [onset, setOnset] = useState("Acute");
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [historyText, setHistoryText] = useState("");
  const [examText, setExamText] = useState("");
  const [addDiagText, setAddDiagText] = useState("");
  const [planText, setPlanText] = useState("");
  const [followupText, setFollowupText] = useState("");
  const [diagSent, setDiagSent] = useState(false);
  const [sendingDiag, setSendingDiag] = useState<string | null>(null);

  useEffect(() => {
    if (!selected) { setFullProfile(null); setShowProfile(false); setPrevDiagnoses([]); setPrevOrders([]); setPrevNotes([]); }
  }, [selected]);

  const toggleSymptom = (s: string) => { setSymptoms((prev) => prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]); };
  const applyVoiceText = (txt: string) => {
    const join = (prev: string) => prev ? (prev.endsWith(" ") || prev.endsWith("\n") ? prev + txt : prev + " " + txt) : txt;
    if (voiceField === "chiefComplaint") setChiefComplaint(join);
    else if (voiceField === "history") setHistoryText(join);
    else if (voiceField === "exam") setExamText(join);
    else if (voiceField === "plan") setPlanText(join);
    else if (voiceField === "addDiag") setAddDiagText(join);
    else if (voiceField === "followup") setFollowupText(join);
    else if (voiceField === "icd") setIcdSearch(txt);
    else if (voiceField === "ancNotes") setServiceNote(join);
    else if (voiceField === "immNotes") setServiceNote(join);
    else if (voiceField === "serviceNote") setServiceNote(join);
    else setNote(join);
  };

  const loadDiagStats = useCallback(async (patientId?: string) => {
    try {
      const { data: hosp } = await supabase.from("hospital_diagnoses").select("patient_gender,gender_group,age_group,patient_age,hospital_patient_id,diagnosis_name,description,category").eq("hospital_id", hospitalId).limit(2000);
      const { data: all } = await supabase.from("hospital_diagnoses").select("patient_gender,gender_group,age_group,patient_age,hospital_patient_id,diagnosis_name,description,category").limit(5000);
      const calc = (rows: any[]) => {
        const male = rows.filter((r) => (r.gender_group || r.patient_gender || "").toLowerCase().startsWith("m")).length;
        const female = rows.filter((r) => (r.gender_group || r.patient_gender || "").toLowerCase().startsWith("f")).length;
        const children = rows.filter((r) => r.age_group === "child" || (r.patient_age !== null && r.patient_age !== undefined && Number(r.patient_age) < 18)).length;
        const boys = rows.filter((r) => r.age_group === "child" && (r.gender_group || "").toLowerCase().startsWith("m")).length;
        const girls = rows.filter((r) => r.age_group === "child" && (r.gender_group || "").toLowerCase().startsWith("f")).length;
        return { male, female, children, boys, girls };
      };
      const h = calc(hosp || []);
      const a = calc(all || []);
      const patientCount = patientId ? (hosp || []).filter((r) => r.hospital_patient_id === patientId).length : 0;
      setDiagStats({ patient: patientCount, hospital: (hosp || []).length, dcoramed: (all || []).length, male: statsTab === "dcoramed" ? a.male : h.male, female: statsTab === "dcoramed" ? a.female : h.female, children: statsTab === "dcoramed" ? a.children : h.children, boys: statsTab === "dcoramed" ? a.boys : h.boys, girls: statsTab === "dcoramed" ? a.girls : h.girls });
      const counts: Record<string, number> = {};
      (hosp || []).forEach((r: any) => { const k = r.diagnosis_name || r.description || "Unknown"; counts[k] = (counts[k] || 0) + 1; });
      setTrendingDx(Object.entries(counts).sort((x, y) => y[1] - x[1]).slice(0, 5).map(([name, count]) => ({ name, count })));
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
          const waitingStage = d.status === "waiting_vitals" ? "Waiting Vitals (Nurse)" : d.status === "waiting_doctor" ? "Waiting Doctor" : isHospitalVisit ? "Waiting Vitals (Nurse)" : "Waiting Doctor";
          return { ...d, patient: pat, hospital_patient_id: pid, chief_complaint: d.reason || d.complaint || d.chief_complaint || d.notes || "Online Consultation", is_online_booking: true, is_online_consult: isOnlineConsult, is_hospital_visit: isHospitalVisit, routed_to: d.routed_to || (isHospitalVisit ? "nurse_vitals" : "doctor"), waiting_stage: waitingStage, payment_ref: d.payment_reference || d.paystack_ref || d.reference || d.payment_ref || "", amount_paid: d.amount_paid || d.amount || d.consultation_fee || 0, appointment_date: d.appointment_date || d.preferred_date || d.created_at, appointment_time: d.appointment_time || d.preferred_time || "" };
        });
      }
      setOnlineQueue(enriched);
      return enriched;
    } catch (e) { console.error("online bookings", e); return []; }
    finally { setOnlineLoading(false); }
  }, [hospitalId]);

  const loadNursingVitals = useCallback(async (encounterId: string, patientId: string) => {
    setVitalsFromNursing(false); setVitalsAt(""); setVitalsForm({ bp: "", temp: "", pulse: "", spo2: "", weight: "", height: "", resp: "" });
    if (!encounterId) return;
    try {
      let { data } = await supabase.from("hospital_vitals").select("*").eq("encounter_id", encounterId).order("created_at", { ascending: false }).limit(1);
      if (!data?.length && patientId) {
        const r2 = await supabase.from("hospital_vitals").select("*").eq("hospital_patient_id", patientId).order("created_at", { ascending: false }).limit(1);
        data = r2.data || [];
      }
      const v = data?.[0];
      if (!v) return;
      const bp = v.systolic_bp ? `${v.systolic_bp}/${v.diastolic_bp ?? ""}` : (v.bp || v.blood_pressure || "");
      setVitalsForm({ bp: String(bp), temp: String(v.temperature_c ?? v.temperature ?? ""), pulse: String(v.pulse_bpm ?? v.pulse ?? ""), spo2: String(v.spo2 ?? v.oxygen_saturation ?? ""), weight: String(v.weight_kg ?? v.weight ?? ""), height: String(v.height_cm ?? v.height ?? ""), resp: String(v.respiratory_rate ?? v.resp_rate ?? v.resp ?? "") });
      setVitalsFromNursing(true);
      setVitalsAt(v.created_at ? new Date(v.created_at).toLocaleString() : "");
    } catch {}
  }, []);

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

  const loadServiceHistory = useCallback(async (patientId: string) => {
    if (!patientId) { setImmList([]); setAncList([]); return; }
    try { const { data: im } = await supabase.from("hospital_immunizations").select("*").eq("hospital_patient_id", patientId).order("date_given", { ascending: false }).limit(100); setImmList(im || []); } catch { setImmList([]); }
    try { const { data: an } = await supabase.from("hospital_antenatal_visits").select("*").eq("hospital_patient_id", patientId).order("visit_date", { ascending: false }).limit(100); setAncList(an || []); } catch { setAncList([]); }
  }, []);

  const loadPreviousForReview = useCallback(async (encounterId: string, patientId: string) => {
    if (!encounterId || !patientId) { setPrevDiagnoses([]); setPrevOrders([]); setPrevNotes([]); return; }
    try {
      const { data: dxByEnc } = await supabase.from("hospital_diagnoses").select("*").eq("encounter_id", encounterId).order("created_at", { ascending: false });
      let dx = dxByEnc || [];
      if (!dx.length) {
        const { data: dxByPat } = await supabase.from("hospital_diagnoses").select("*").eq("hospital_patient_id", patientId).eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(10);
        dx = dxByPat || [];
      }
      setPrevDiagnoses(dx);
      if (dx.length) {
        const mapped = dx.map((d: any) => ({ code: d.icd10_code || "", description: d.diagnosis_name || d.description || "", source: "Previous" }));
        setDiagnoses((prev) => {
          const seen = new Set(prev.map((x: any) => x.code + "|" + x.description));
          const add = mapped.filter((m: any) => !seen.has(m.code + "|" + m.description));
          return [...prev, ...add];
        });
      }
      const { data: ordByEnc } = await supabase.from("hospital_diagnostic_orders").select("*").eq("encounter_id", encounterId).order("created_at", { ascending: false });
      let orders = ordByEnc || [];
      if (!orders.length) {
        const { data: encs } = await supabase.from("hospital_encounters").select("id").eq("hospital_patient_id", patientId).eq("hospital_id", hospitalId);
        const ids = (encs || []).map((e: any) => e.id);
        if (ids.length) {
          const { data: ordByPat } = await supabase.from("hospital_diagnostic_orders").select("*").in("encounter_id", ids).order("created_at", { ascending: false }).limit(50);
          orders = ordByPat || [];
        }
      }
      setPrevOrders(orders);
      const labNames = new Set<string>();
      const scanNames = new Set<string>();
      const procNames = new Set<string>();
      orders.forEach((o: any) => {
        (o.tests || []).forEach((t: string) => {
          if (o.order_kind === "lab") labNames.add(t);
          if (o.order_kind === "scan" || o.order_kind === "radiology" || o.order_kind === "imaging") scanNames.add(t);
          if (o.order_kind === "procedure") procNames.add(t);
        });
        if (o.test_name) labNames.add(o.test_name);
        if (o.scan_type) scanNames.add(o.scan_type);
      });
      if (labNames.size) setLabs((prev) => { const seen = new Set(prev.map((x: any) => x.name)); return [...prev, ...[...labNames].filter((n) => !seen.has(n)).map((n) => ({ name: n, source: "Previous" }))]; });
      if (scanNames.size) setScans((prev) => { const seen = new Set(prev.map((x: any) => x.name)); return [...prev, ...[...scanNames].filter((n) => !seen.has(n)).map((n) => ({ name: n, source: "Previous" }))]; });
      if (procNames.size) setProcedures((prev) => { const seen = new Set(prev.map((x: any) => x.name)); return [...prev, ...[...procNames].filter((n) => !seen.has(n)).map((n) => ({ name: n, source: "Previous" }))]; });
      const { data: notesByEnc } = await supabase.from("hospital_clinical_notes").select("*").eq("encounter_id", encounterId).order("created_at", { ascending: false }).limit(5);
      let notes = notesByEnc || [];
      if (!notes.length) {
        const { data: notesByPat } = await supabase.from("hospital_clinical_notes").select("*").eq("hospital_patient_id", patientId).order("created_at", { ascending: false }).limit(5);
        notes = notesByPat || [];
      }
      setPrevNotes(notes);
      if (notes[0]) {
        if (notes[0].presenting_complaint) setChiefComplaint(notes[0].presenting_complaint);
        if (notes[0].history) setHistoryText(notes[0].history);
        if (notes[0].examination_findings) setExamText(notes[0].examination_findings);
        if (notes[0].plan) setPlanText(notes[0].plan);
        if (notes[0].assessment) setNote(notes[0].assessment);
      }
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
        const [patientsRes, vitalsRes] = await Promise.all([
          supabase.from("hospital_patients").select("*").in("id", patientIds),
          supabase.from("hospital_vitals").select("*").in("encounter_id", encIds).order("created_at", { ascending: false })
        ]);
        const byPatient = new Map((patientsRes.data || []).map((p: any) => [p.id, p]));
        const byEnc = new Map();
        (vitalsRes.data || []).forEach((v: any) => { if (!byEnc.has(v.encounter_id)) byEnc.set(v.encounter_id, []); byEnc.get(v.encounter_id).push(v); });
        enriched = encounters.map((e: any) => ({ ...e, patient: byPatient.get(e.hospital_patient_id), vital: (byEnc.get(e.id) || [])[0] || null, is_online_booking: false }));
      }
      setQueue(enriched);
      try {
        const { data: reviewEnc } = await supabase.from("hospital_encounters").select("id, hospital_patient_id, stage, status, chief_complaint, created_at").eq("hospital_id", hospitalId).or("stage.eq.review,status.eq.waiting_for_review,status.eq.awaiting_lab_result,status.eq.awaiting_scan_result,status.eq.pending_review").order("created_at", { ascending: false }).limit(100);
        let reviewEnriched: any[] = [];
        if (reviewEnc?.length) {
          const pIds = [...new Set(reviewEnc.map((e: any) => e.hospital_patient_id))].filter(Boolean);
          const { data: reviewPatients } = await supabase.from("hospital_patients").select("*").in("id", pIds);
          const byP = new Map((reviewPatients || []).map((p: any) => [p.id, p]));
          reviewEnriched = reviewEnc.map((e: any) => ({ ...e, patient: byP.get(e.hospital_patient_id) }));
        }
        setReviewQueue(reviewEnriched);
        if (reviewEnriched.length) {
          const rEncIds = reviewEnriched.map((e: any) => e.id);
          const [{ data: rRx }, { data: rOrd }] = await Promise.all([
            supabase.from("hospital_prescriptions").select("*").in("encounter_id", rEncIds).order("created_at", { ascending: false }).limit(200),
            supabase.from("hospital_diagnostic_orders").select("*").in("encounter_id", rEncIds).order("created_at", { ascending: false }).limit(200)
          ]);
          setReviewRx(rRx || []);
          setReviewOrders(rOrd || []);
        } else { setReviewRx([]); setReviewOrders([]); }
      } catch {}
      try {
        const { data: readyOrders } = await supabase.from("hospital_diagnostic_orders").select("id, encounter_id, order_kind, tests, test_name, scan_type, status, result_notes, created_at, updated_at").eq("hospital_id", hospitalId).in("status", ["completed", "result_ready", "ready", "result_published", "published", "verified"]).order("updated_at", { ascending: false }).limit(100);
        const ready = readyOrders || [];
        setResultsReady(ready);
        if (ready.length) {
          const encIds = [...new Set(ready.map((r: any) => r.encounter_id))].filter(Boolean);
          const { data: encsForReady } = await supabase.from("hospital_encounters").select("id, hospital_patient_id").in("id", encIds);
          const patIds = [...new Set((encsForReady || []).map((e: any) => e.hospital_patient_id))].filter(Boolean);
          if (patIds.length) {
            const { data: pats } = await supabase.from("hospital_patients").select("id, full_name").in("id", patIds);
            const byId = new Map((pats || []).map((p: any) => [p.id, p.full_name]));
            const encToPat = new Map((encsForReady || []).map((e: any) => [e.id, e.hospital_patient_id]));
            const names = ready.map((r: any) => byId.get(encToPat.get(r.encounter_id)) || "Patient").filter(Boolean);
            setResultsReadyNames([...new Set(names)]);
          } else setResultsReadyNames([]);
        } else setResultsReadyNames([]);
      } catch (e) { console.error("results ready", e); }
      try {
        const { data: pr } = await supabase.from("hospital_prescriptions").select("*").eq("hospital_id", hospitalId).eq("status", "requires_doctor_review").order("created_at", { ascending: true }).limit(100);
        let prEnriched: any[] = pr || [];
        if (prEnriched.length) {
          const pIds = [...new Set(prEnriched.map((x: any) => x.hospital_patient_id))].filter(Boolean);
          const { data: prPatients } = await supabase.from("hospital_patients").select("*").in("id", pIds);
          const byP = new Map((prPatients || []).map((x: any) => [x.id, x]));
          prEnriched = prEnriched.map((x: any) => ({ ...x, patient: byP.get(x.hospital_patient_id) }));
        }
        setPharmacyReview(prEnriched);
      } catch {}
      try {
        const [todayEncounters, allDoctorEncounters, diagnosesCount, prescriptionsCount, labsCount] = await Promise.all([
          supabase.from("hospital_encounters").select("id", { count: "exact" }).eq("hospital_id", hospitalId).eq("status", "completed").gte("closed_at", today + "T00:00:00").lte("closed_at", today + "T23:59:59").eq("assigned_doctor_staff_id", myStaffId),
          supabase.from("hospital_encounters").select("id", { count: "exact" }).eq("hospital_id", hospitalId).eq("stage", "doctor").eq("status", "completed"),
          supabase.from("hospital_diagnoses").select("id", { count: "exact" }).eq("hospital_id", hospitalId).gte("created_at", today + "T00:00:00"),
          supabase.from("hospital_prescriptions").select("id", { count: "exact" }).eq("hospital_id", hospitalId).gte("created_at", today + "T00:00:00"),
          supabase.from("hospital_diagnostic_orders").select("id, order_kind", { count: "exact" }).eq("hospital_id", hospitalId).gte("created_at", today + "T00:00:00")
        ]);
        const privateQueue = enriched.filter((e: any) => !e.patient?.hmo_name || e.patient.hmo_name.toLowerCase() === "private").length;
        const nhisQueue = enriched.filter((e: any) => e.patient?.hmo_name?.toLowerCase().includes("nhis")).length;
        const hmoQueue = enriched.length - privateQueue - nhisQueue;
        const labsToday = (labsCount.data as any)?.filter((x: any) => x.order_kind === "lab").length || 0;
        const scansToday = (labsCount.data as any)?.filter((x: any) => x.order_kind === "scan").length || 0;
        const procToday = (labsCount.data as any)?.filter((x: any) => x.order_kind === "procedure").length || 0;
        let topDiag = "-";
        try {
          const { data: diagData } = await supabase.from("hospital_diagnoses").select("diagnosis_name,description").eq("hospital_id", hospitalId).gte("created_at", today + "T00:00:00").limit(50);
          if (diagData?.length) {
            const counts: Record<string, number> = {};
            diagData.forEach((d: any) => { const key = d.diagnosis_name || d.description || "Unknown"; counts[key] = (counts[key] || 0) + 1; });
            topDiag = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0]?.substring(0, 20) || "-";
          }
        } catch {}
        const onlineConsultCount = online.filter((o: any) => o.is_online_consult).length;
        const onlineVisitCount = online.filter((o: any) => o.is_hospital_visit).length;
        setAnalytics({ queue: enriched.length, todaySeen: todayEncounters.count || 0, totalSeen: allDoctorEncounters.count || 0, diagnoses: diagnosesCount.count || 0, prescriptions: prescriptionsCount.count || 0, labs: labsToday, scans: scansToday, procedures: procToday, privateQueue, hmoQueue, nhisQueue, avgWait: enriched.length > 0 ? Math.round(enriched.reduce((acc: any, e: any) => acc + (Date.now() - new Date(e.created_at).getTime()) / 60000, 0) / enriched.length) : 0, topDiagnosis: topDiag, review: reviewQueue.length, resultsReady: resultsReady.length, online: online.length, onlineConsult: onlineConsultCount, onlineVisit: onlineVisitCount });
      } catch (e) { console.error("analytics error", e); }
      await loadDiagStats(selected?.patient?.id);
    } catch (e: any) { toast.error(e.message); }
    finally { setLoading(false); }
  }, [hospitalId, reviewQueue.length, loadDiagStats, selected?.patient?.id, resultsReady.length, loadOnlineBookings]);

  useEffect(() => { void load(); }, [load]);

  const getTariff = () => {
    const pat: any = (selected as any)?.patient || selected || {};
    const rawHmo = pat.hmo_name || pat.hmo_label || pat.hmo_provider || pat.hmo_company || pat.hmo || (selected as any)?.hmo_name || "";
    const pay = String(pat.payment_type || pat.payer_type || pat.payerType || "").toLowerCase();
    const isNhis = pay === "nhis" || String(rawHmo).toLowerCase().includes("nhis");
    const isPrivate = !rawHmo || pay === "private" || pay === "cash" || pay === "self" || pay === "out-of-pocket" || pay === "out_of_pocket";
    const hmo = isNhis ? "NHIS" : String(rawHmo).trim();
    const displayType = isPrivate ? "Private" : isNhis ? "NHIS" : hmo || "Private";
    return { hmo, isPrivate, isNhis, payerType: isNhis ? "nhis" : pay, displayType };
  };
  const currentDiagText = () => {
    const d = diagnoses.map((x: any) => `${x.code ? x.code + " " : ""}${x.description || ""}`).join(", ");
    const extra = addDiagText ? ` | ${addDiagText}` : "";
    return (d + extra).trim() || diagTextForSave;
  };
  const handleOpenPatient = async (item: any) => {
    if (myStaffId && !item.assigned_doctor_staff_id && item.id && !item.is_online_booking) {
      await supabase.from("hospital_encounters").update({ assigned_doctor_staff_id: myStaffId } as never).eq("id", item.id);
      item = { ...item, assigned_doctor_staff_id: myStaffId };
    }
    setSelected(item); setShowProfile(false); setView("consult"); setRxSent(false); setConsultationFinished(false); setServiceModal(null);
    setPrescriptionRows([]); setLabs([]); setScans([]); setProcedures([]); setDiagnoses([]); setNote("");
    setAiSuggestions([]); setAiWarning(""); setChiefComplaint(item.chief_complaint || "");
    setDuration(""); setSymptoms([]); setHistoryText(""); setExamText(""); setAddDiagText(""); setPlanText(""); setFollowupText("");
    setPrevDiagnoses([]); setPrevOrders([]); setPrevNotes([]); setSentRxList([]); setSentDiagList([]);
    await loadNursingVitals(item.id, item.patient?.id || item.hospital_patient_id);
    await loadFullProfile(item.patient, item.id);
    await loadServiceHistory(item.patient?.id || item.hospital_patient_id);
    if (item.id && !item.is_online_booking) await loadPreviousForReview(item.id, item.patient?.id || item.hospital_patient_id);
    if (item.id) await loadSentItems(item.id);
    await loadDiagStats(item.patient?.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const handleOpenOnlinePatient = async (booking: any) => {
    if (booking.is_hospital_visit && booking.status === "waiting_vitals") { toast.error("This patient paid for Hospital Visit - Nurse must take Vitals first. It is at Nurse now."); return; }
    setSelected(null);
    try {
      let encounterId = booking.encounter_id;
      let encounter: any = null;
      if (encounterId) { const { data: ex } = await supabase.from("hospital_encounters").select("*").eq("id", encounterId).single(); encounter = ex; }
      if (!encounter) {
        const { data: found } = await supabase.from("hospital_encounters").select("*").eq("hospital_id", hospitalId).eq("hospital_patient_id", booking.hospital_patient_id).eq("stage", "doctor").neq("status", "completed").order("created_at", { ascending: false }).limit(1);
        if (found?.length) encounter = found[0];
      }
      if (!encounter) {
        const { data: created, error: createErr } = await supabase.from("hospital_encounters").insert({ hospital_id: hospitalId, hospital_patient_id: booking.hospital_patient_id, stage: "doctor", status: "in_progress", chief_complaint: booking.chief_complaint || booking.reason || "Online Consultation", assigned_doctor_staff_id: myStaffId || null, booking_id: booking.id, is_online: true, consultation_type: booking.is_online_consult ? "online" : "hospital_visit", payment_status: "paid", payment_reference: booking.payment_ref || booking.payment_reference || "" } as never).select().single();
        if (createErr) throw createErr;
        encounter = created;
        await supabase.from("hospital_appointments").update({ status: "waiting_doctor", encounter_id: encounter.id } as never).eq("id", booking.id).catch(() => {});
        await supabase.from("hospital_online_bookings").update({ status: "waiting_doctor", encounter_id: encounter.id } as never).eq("id", booking.id).catch(() => {});
      }
      const item = { ...encounter, patient: booking.patient, chief_complaint: booking.chief_complaint, is_online_booking: true, is_online_consult: booking.is_online_consult, is_hospital_visit: booking.is_hospital_visit, booking_id: booking.id, payment_ref: booking.payment_ref, amount_paid: booking.amount_paid, appointment_date: booking.appointment_date, appointment_time: booking.appointment_time, online_booking: booking };
      setSelected(item); setShowProfile(false); setView("consult"); setRxSent(false); setConsultationFinished(false); setServiceModal(null);
      setPrescriptionRows([]); setLabs([]); setScans([]); setProcedures([]); setDiagnoses([]); setNote("");
      setAiSuggestions([]); setAiWarning(""); setChiefComplaint(booking.chief_complaint || "");
      setDuration(""); setSymptoms([]); setHistoryText(""); setExamText(""); setAddDiagText(""); setPlanText(""); setFollowupText("");
      setPrevDiagnoses([]); setPrevOrders([]); setPrevNotes([]); setSentRxList([]); setSentDiagList([]);
      await loadNursingVitals(encounter.id, booking.hospital_patient_id);
      await loadFullProfile(booking.patient, encounter.id);
      await loadServiceHistory(booking.hospital_patient_id);
      if (encounter.id) { await loadPreviousForReview(encounter.id, booking.hospital_patient_id); await loadSentItems(encounter.id); }
      await loadDiagStats(booking.hospital_patient_id);
      toast.success(`Online ${booking.is_online_consult ? "Consultation" : "Visit"} opened - ${booking.patient?.full_name} - Paid`);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e: any) { console.error(e); toast.error(e.message || "Could not open online booking"); }
  };
  const handleBackToQueue = () => { setShowProfile(false); setSelected(null); setView("queue"); load(); };
  const pharmacyAccept = async (rx: any) => {
    setPharmacyBusy(rx.id);
    try { const { error } = await supabase.rpc("doctor_accept_pharmacy_review", { p_rx_id: rx.id }); if (error) throw error; toast.success(`Accepted - ${rx.medication} back to Pharmacy`); await load(); } catch (e: any) { toast.error(e.message); } finally { setPharmacyBusy(null); }
  };
  const pharmacyCancel = async (rx: any) => {
    if (!confirm(`Cancel ${rx.medication}?`)) return;
    setPharmacyBusy(rx.id);
    try { const { error } = await supabase.rpc("doctor_cancel_pharmacy_review", { p_rx_id: rx.id }); if (error) throw error; toast.success(`Cancelled - ${rx.medication}`); await load(); } catch (e: any) { toast.error(e.message); } finally { setPharmacyBusy(null); }
  };
  const pharmacyOpenPatient = async (rx: any) => {
    const enc = queue.find((e: any) => e.id === rx.encounter_id) || reviewQueue.find((e: any) => e.id === rx.encounter_id);
    if (enc) { await handleOpenPatient(enc); return; }
    const { data: e2 } = await supabase.from("hospital_encounters").select("*").eq("id", rx.encounter_id).single();
    if (e2) await handleOpenPatient({ ...e2, patient: rx.patient }); else toast.error("Encounter not found");
  };
  const loadFullProfile = async (patient: any, encounterId?: string) => {
    try {
      const pid = patient.id;
      const [patientFull, vitals, encounters, pres, notes, admissions] = await Promise.all([
        supabase.from("hospital_patients").select("*").eq("id", pid).single().then((r) => r.data || patient).catch(() => patient),
        supabase.from("hospital_vitals").select("*").eq("hospital_patient_id", pid).order("created_at", { ascending: false }).limit(20).then((r) => r.data || []),
        supabase.from("hospital_encounters").select("*").eq("hospital_patient_id", pid).order("created_at", { ascending: false }).limit(50).then((r) => r.data || []),
        supabase.from("hospital_prescriptions").select("*").eq("hospital_patient_id", pid).order("created_at", { ascending: false }).limit(50).then((r) => r.data || []),
        supabase.from("hospital_clinical_notes").select("*").eq("hospital_patient_id", pid).order("created_at", { ascending: false }).limit(100).then((r) => r.data || []),
        supabase.from("hospital_admissions").select("*").eq("hospital_patient_id", pid).order("created_at", { ascending: false }).limit(20).then((r) => r.data || [])
      ]);
      const encIds = (encounters || []).map((e: any) => e.id).filter(Boolean);
      let diagnosticOrders: any[] = [];
      if (encIds.length) {
        const { data } = await supabase.from("hospital_diagnostic_orders").select("*").in("encounter_id", encIds).order("created_at", { ascending: false }).limit(100);
        diagnosticOrders = data || [];
      }
      const labResults = diagnosticOrders.filter((d: any) => d.order_kind === "lab").map((d: any) => ({ ...d, parsed: parseLabReportClean(d.result_notes) }));
      const scanResults = diagnosticOrders.filter((d: any) => d.order_kind === "scan" || d.order_kind === "radiology" || d.order_kind === "imaging");
      setFullProfile({ patient: patientFull, vitals, encounters, prescriptions: pres, labs: diagnosticOrders, diagnosticOrders, labResults, scanResults, scanOrders: scanResults, notes, admissions });
    } catch (e) { console.error("loadFullProfile failed", e); }
  };
  const searchICD = async (q: string) => {
    setIcdSearch(q);
    if (q.length < 1) { setIcdResults([]); return; }
    setIcdLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("who-icd-search", { body: { query: q, limit: 30 } });
      if (error) throw error;
      if (data?.results?.length) {
        const mapped = data.results.map((d: any) => ({ code: d.code || d.id?.split("/").pop() || "", description: (d.title || d.description || "").replace(/<[^>]*>/g, ""), source: "WHO ICD-10" })).filter((r: any) => r.code);
        const unique = Array.from(new Map(mapped.map((r: any) => [r.code, r])).values());
        setIcdResults(unique.slice(0, 30));
      } else setIcdResults([]);
    } catch (e: any) { toast.error("WHO ICD API failed"); setIcdResults([]); }
    finally { setIcdLoading(false); }
  };
  const tariffSearch = async (kind: "drug" | "lab" | "scan" | "procedure", q: string) => {
    if (!selected || !hospitalId) return [] as any[];
    const { hmo, isPrivate } = getTariff();
    const term = q.trim();
    const low = term.toLowerCase();
    const tariffCats: Record<string, string[]> = { drug: ["DRUGS"], lab: ["LABORATORY"], scan: ["RADIOLOGY"], procedure: ["PROCEDURE", "GENERAL", "CONSULTATIONS", "CONSULTATION"] };
    const norm = (s: string) => String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (!isPrivate && hmo) {
      try {
        let rows: any[] = [];
        const { data, error } = await (supabase as any).from("hmo_tariffs").select("id, hmo, hmo_name, code, name, category, price, price_kobo").eq("hospital_id", hospitalId).ilike("hmo", `%${hmo}%`).in("category", tariffCats[kind]).order("name").limit(1000);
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
    try {
      if (kind === "drug") {
        let q1 = supabase.from("hospital_drugs").select("name,code,strength,form,unit_price_kobo,stock_on_hand").eq("hospital_id", hospitalId).eq("is_active", true).order("name").limit(60);
        if (term) q1 = q1.ilike("name", `%${term}%`);
        const { data } = await q1;
        let list = (data || []).map((d: any) => ({ name: [d.name, d.strength].filter(Boolean).join(" "), code: d.code || d.name.substring(0, 6).toUpperCase(), price: Math.round((d.unit_price_kobo || 0) / 100), source: "Hospital tariff" }));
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
        if (!out.length) {
          const { data: pl } = await (supabase as any).from("hospital_price_list").select("*").eq("hospital_id", hospitalId).eq("is_active", true).limit(1000);
          const wantCat = kind === "lab" ? ["lab", "laboratory"] : kind === "scan" ? ["radio", "scan", "imaging", "x-ray", "ultrasound"] : ["procedure", "general"];
          out = (pl || []).filter((p: any) => wantCat.some((c) => String(p.category || "").toLowerCase().includes(c))).map((p: any) => ({ name: p.name, code: p.code || "", price: Number(p.price_kobo ? p.price_kobo / 100 : p.price || 0), source: "Hospital price list" })).filter((d: any) => !low || d.name.toLowerCase().includes(low));
        }
        return out.sort((a: any, b: any) => a.name.localeCompare(b.name)).slice(0, 60);
      }
    } catch (e) { console.error(e); return []; }
  };
  const searchDrugs = async (q: string) => { setDrugSearch(q); setDrugResults(await tariffSearch("drug", q)); };
  const searchLabs = async (q: string) => { setLabSearch(q); setLabResults(await tariffSearch("lab", q)); };
  const searchScans = async (q: string) => { setScanSearch(q); setScanResults(await tariffSearch("scan", q)); };
  const searchProcedures = async (q: string) => { setProcedureSearch(q); setProcedureResults(await tariffSearch("procedure", q)); };
  const addPrescriptionRow = (drug: any) => {
    const tmp: PrescriptionRow = { id: Math.random().toString(36).substring(2), drug_code: drug.code || drug.name.substring(0, 6).toUpperCase(), drug_description: drug.name, price: drug.price, percentage: (drug as any).percentage ?? 10, source: drug.source, hmo: drug.hmo || "", qty_once: "1", time_freq: "BD", freq_period: "Day", presc_period: "5", total_qty: "10", remarks: "", route: "oral" };
    tmp.total_qty = calcTotalQty(tmp);
    setPrescriptionRows([...prescriptionRows, tmp]);
    setDrugSearch(""); setDrugResults([]);
    toast.success(`${drug.name} added${isSyrupLike(drug.name, tmp.route) ? " - Syrup: Total Qty = 1" : ""}`);
  };
  const updateRow = (id: string, field: keyof PrescriptionRow, value: string) => {
    setPrescriptionRows((rows) => rows.map((r) => {
      if (r.id !== id) return r;
      const updated = { ...r, [field]: value };
      if (field === "total_qty") return updated;
      if (["qty_once", "time_freq", "presc_period", "route", "drug_description"].includes(field)) { updated.total_qty = calcTotalQty(updated); }
      return updated;
    }));
  };
  const voiceRef = useRef<any>(null);
  const toggleVoice = () => {
    if (listening) { try { voiceRef.current?.stop(); } catch {} setListening(false); return; }
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { toast.error("Voice typing needs Chrome / Edge"); return; }
    const rec = new SR();
    rec.continuous = true; rec.interimResults = false; rec.lang = "en-NG";
    rec.onstart = () => setListening(true);
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    rec.onresult = (e: any) => {
      let txt = "";
      for (let i = e.resultIndex; i < e.results.length; i++) { if (e.results[i].isFinal) txt += e.results[i][0].transcript + " "; }
      txt = txt.trim();
      if (!txt) return;
      applyVoiceText(txt);
    };
    voiceRef.current = rec;
    try { rec.start(); } catch { setListening(false); }
  };
  const runAiSuggest = async () => {
    if (!selected) return;
    setAiLoading(true);
    try {
      const c = ((chiefComplaint || selected.chief_complaint || "") + " " + symptoms.join(" ") + " " + historyText + " " + examText).toLowerCase();
      const temp = Number(vitalsForm.temp || selected?.vital?.temperature_c || 0);
      const sys = Number(String(vitalsForm.bp || "").split("/")[0] || selected?.vital?.systolic_bp || 0);
      const out: { code: string; description: string; source: string }[] = [];
      let drugQ = ""; let plan = "";
      if (c.includes("fever") || c.includes("chills") || temp >= 37.5) { out.push({ code: "B54", description: "Malaria", source: "WHO ICD-10" }); drugQ = "artemether"; plan += "Consider MP test. "; }
      if (c.includes("cough") || c.includes("catarrh") || c.includes("sore throat")) { out.push({ code: "J06.9", description: "Acute upper respiratory infection", source: "WHO ICD-10" }); if (!drugQ) drugQ = "paracetamol"; plan += "Check chest. "; }
      if (c.includes("headache") || c.includes("dizziness")) { out.push({ code: "R51", description: "Headache", source: "WHO ICD-10" }); plan += "Check BP + sugar. "; }
      if (c.includes("abdominal") || c.includes("stomach pain") || c.includes("diarrh") || c.includes("vomit")) { out.push({ code: "A09", description: "Infectious gastroenteritis", source: "WHO ICD-10" }); if (!drugQ) drugQ = "ORS"; }
      if (sys >= 140 || c.includes("hypertension") || c.includes("high bp")) { out.push({ code: "I10", description: "Essential hypertension", source: "WHO ICD-10" }); if (!drugQ) drugQ = "amlodipine"; }
      if (c.includes("diabetes") || c.includes("high sugar")) { out.push({ code: "E11", description: "Type 2 diabetes mellitus", source: "WHO ICD-10" }); }
      if (!out.length) { toast.error("AI: add complaint first"); return; }
      setDiagnoses((prev) => { const seen = new Set(prev.map((d: any) => d.code)); return [...prev, ...out.filter((d) => !seen.has(d.code))]; });
      if (drugQ) await searchDrugs(drugQ);
      if (plan) setPlanText((prev) => prev ? prev + "\nAI: " + plan : "AI: " + plan);
      toast.success(`AI: ${out.map((d) => d.description).join(", ")}`);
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
      setAiSuggestions(res.meds); setAiWarning(res.warning);
      toast.success(`${res.meds.length} AI suggestion(s)`);
    } finally { setAiRxLoading(false); }
  };
  const addAiDrug = (s: AiSug) => {
    if (prescriptionRows.find((r) => r.drug_description === s.drug)) { toast.error(`${s.drug} already added`); return; }
    const tmp: PrescriptionRow = { id: Math.random().toString(36).slice(2), drug_code: s.drug.slice(0, 6).toUpperCase(), drug_description: s.drug, price: s.price || 0, percentage: 10, source: "AI", hmo: "", qty_once: s.dose, time_freq: s.freq, freq_period: "Day", presc_period: s.days, total_qty: s.total, remarks: "AI approved - " + s.reason, route: s.route || "oral" };
    if (isSyrupLike(tmp.drug_description, tmp.route)) tmp.total_qty = "1";
    setPrescriptionRows((prev) => [...prev, tmp]);
    toast.success(`${s.drug} added${tmp.total_qty === "1" && isSyrupLike(tmp.drug_description, tmp.route) ? " - Syrup: 1" : ""}`);
  };
  const addAllAi = () => {
    let added = 0;
    setPrescriptionRows((prev) => {
      const existing = new Set(prev.map((r) => r.drug_description));
      const next = [...prev];
      aiSuggestions.forEach((s) => {
        if (!existing.has(s.drug)) {
          const t: PrescriptionRow = { id: Math.random().toString(36).slice(2), drug_code: s.drug.slice(0, 6).toUpperCase(), drug_description: s.drug, price: s.price || 0, percentage: 10, source: "AI", hmo: "", qty_once: s.dose, time_freq: s.freq, freq_period: "Day", presc_period: s.days, total_qty: s.total, remarks: "AI approved - " + s.reason, route: s.route || "oral" };
          if (isSyrupLike(t.drug_description, t.route)) t.total_qty = "1";
          next.push(t); added++;
        }
      });
      return next;
    });
    toast.success(`${added} AI drug(s) added`);
  };
  const checkStock = async () => {
    if (prescriptionRows.length === 0) return true;
    try {
      for (const row of prescriptionRows) {
        const { data } = await supabase.from("hospital_pharmacy_stock").select("drug_name, quantity_available").ilike("drug_name", `%${row.drug_description.split(" ")[0]}%`).limit(1);
        if (data?.[0] && Number(data[0].quantity_available) < Number(row.total_qty)) { toast.error(`NOT AVAILABLE: ${row.drug_description} - Need ${row.total_qty}, Available ${data[0].quantity_available}`); return false; }
      }
      return true;
    } catch { return true; }
  };
  const pushServiceOrder = async (name: string, details: string) => {
    const { data: auth } = await supabase.auth.getUser();
    const { data, error } = await supabase.from("hospital_diagnostic_orders").insert({ hospital_id: hospitalId, encounter_id: selected.id, order_kind: "service", tests: [name], test_name: name, status: "requested", ordered_by: auth.user?.id ?? null, payer_type: getTariff().isNhis ? "nhis" : getTariff().isPrivate ? "private" : "hmo", diagnosis: currentDiagText(), service_details: details } as any).select("*").single();
    if (error) throw error;
    if (data) setSentDiagList((prev) => [data, ...prev]);
    return data;
  };
  const saveGenericService = async (name: string, details: string, table?: string, payload?: any) => {
    if (!selected) return;
    setServiceSaving(true);
    try {
      if (table && payload) { const { error } = await supabase.from(table).insert(payload); if (error) throw error; }
      await pushServiceOrder(name, details);
      toast.success(`${name} ordered - ${details}`);
      setServiceModal(null); setServiceNote("");
    } catch (e: any) { toast.error(e.message); }
    finally { setServiceSaving(false); }
  };
  const saveAdmission = async () => {
    if (!selected) return;
    setServiceSaving(true);
    try {
      const { data: auth } = await supabase.auth.getUser();
      const payload: any = { hospital_id: hospitalId, hospital_patient_id: selected.patient?.id, encounter_id: selected.id, admission_type: admType, ward_type: admType, bed_number: admBed || null, bed: admBed || null, oxygen_required: admOxygen, oxygen: admOxygen, reason: admReason || chiefComplaint || currentDiagText(), diagnosis: currentDiagText(), status: "admitted", admitted_at: new Date().toISOString(), admitted_by: auth.user?.id ?? null, notes: `Admission: ${admType} | Bed: ${admBed || "To assign"} | Oxygen: ${admOxygen} | Reason: ${admReason}` };
      const { error } = await supabase.from("hospital_admissions").insert(payload);
      if (error) throw error;
      await supabase.from("hospital_encounters").update({ stage: "admission", status: "admitted" } as any).eq("id", selected.id);
      toast.success(`Patient admitted - ${admType} - now in Admission Menu`);
      setServiceModal(null);
    } catch (e: any) { toast.error(e.message); }
    finally { setServiceSaving(false); }
  };
  const saveImmunization = async () => {
    if (!selected) return;
    setServiceSaving(true);
    try {
      const next = immNext || new Date(new Date(immDate).getTime() + 28 * 24 * 3600 * 1000).toISOString().slice(0, 10);
      const payload: any = { hospital_id: hospitalId, hospital_patient_id: selected.patient?.id, encounter_id: selected.id, vaccine_name: immVaccine, vaccine: immVaccine, dose_number: immDose, dose: immDose, date_given: immDate, next_dose_date: next, next_due_date: next, batch_number: immBatch || null, site: immSite, status: "given", given_by: myStaffId, notes: serviceNote };
      const { data, error } = await supabase.from("hospital_immunizations").insert(payload).select("*").single();
      if (error) throw error;
      if (data) setImmList((prev) => [data, ...prev]);
      await pushServiceOrder(`Immunization - ${immVaccine} ${immDose}`, `Given ${immDate} | Next: ${next} | Batch ${immBatch} | Site ${immSite}`);
      toast.success(`${immVaccine} ${immDose} saved - Next dose: ${next} - collect then`);
      setImmNext(""); setImmBatch("");
    } catch (e: any) { toast.error(e.message); }
    finally { setServiceSaving(false); }
  };
  const saveAntenatal = async () => {
    if (!selected) return;
    setServiceSaving(true);
    try {
      const next = ancNext || new Date(new Date(ancDate).getTime() + 28 * 24 * 3600 * 1000).toISOString().slice(0, 10);
      const payload: any = { hospital_id: hospitalId, hospital_patient_id: selected.patient?.id, encounter_id: selected.id, visit_date: ancDate, gestational_age: ancGA, bp: ancBP, blood_pressure: ancBP, weight_kg: Number(ancWeight) || null, weight: ancWeight, hb: ancHb, haemoglobin: ancHb, urine: ancUrine, fetal_heart_rate: ancFHR, fetal_heart: ancFHR, next_visit_date: next, next_appointment: next, status: "completed", notes: serviceNote };
      const { data, error } = await supabase.from("hospital_antenatal_visits").insert(payload).select("*").single();
      if (error) throw error;
      if (data) setAncList((prev) => [data, ...prev]);
      await pushServiceOrder(`Antenatal Visit`, `GA ${ancGA} | BP ${ancBP} | Next ${next} | Notes: ${serviceNote}`);
      toast.success(`Antenatal visit saved - Next visit: ${next}`);
      setServiceNote("");
    } catch (e: any) { toast.error(e.message); }
    finally { setServiceSaving(false); }
  };
  const openService = (key: string) => {
    setServiceNote(""); setGenericServiceName(key);
    if (key === "Immunization") {
      const f = ALL_VACCINES.find((x) => x.name === immVaccine);
      setImmNext(new Date(new Date().getTime() + (f?.nextDays || 28) * 24 * 3600 * 1000).toISOString().slice(0, 10));
    }
    if (key === "Antenatal") {
      setAncNext(new Date(new Date().getTime() + 28 * 24 * 3600 * 1000).toISOString().slice(0, 10));
      setAncBP(vitalsForm.bp || ""); setAncWeight(vitalsForm.weight || "");
    }
    if (key === "Wound Dressing") { setWoundNext(new Date(new Date().getTime() + 3 * 24 * 3600 * 1000).toISOString().slice(0, 10)); }
    setServiceModal(key);
  };
  const onVaccineChange = (v: string) => {
    setImmVaccine(v);
    const f = ALL_VACCINES.find((x) => x.name === v);
    if (f) setImmNext(new Date(new Date(immDate).getTime() + f.nextDays * 24 * 3600 * 1000).toISOString().slice(0, 10));
  };
  const sendPrescriptionsToPharmacy = async () => {
    if (prescriptionRows.length === 0) { toast.error("Add drugs first"); return; }
    setSavingRx(true);
    try {
      const ok = await checkStock();
      if (!ok) { setSavingRx(false); return; }
      const tariff = getTariff();
      const isPrivate = tariff.isPrivate;
      const { data: authData } = await supabase.auth.getUser();
      const batch = `RX-${Date.now().toString(36).toUpperCase()}`;
      const payerType = tariff.isNhis ? "nhis" : isPrivate ? "private" : "hmo";
      const diag = currentDiagText();
      const bulk = prescriptionRows.map((r) => {
        const unitKobo = Math.round((Number(r.price) || 0) * 100);
        const qty = Number(r.total_qty) || 1;
        const isNhis = tariff.isNhis;
        const copayPct = isNhis ? Number((r as any).percentage ?? 10) : 0;
        const due = isNhis ? Math.round(unitKobo * qty * (copayPct / 100)) : unitKobo * qty;
        return { encounter_id: selected.id, hospital_id: hospitalId, hospital_patient_id: selected.patient?.id, prescribed_by: authData.user?.id ?? null, medication: r.drug_description, dosage: r.qty_once, frequency: `${r.time_freq} / ${r.freq_period}`, duration: `${r.presc_period} days`, quantity: qty, route: r.route || "oral", instructions: r.remarks || null, batch_number: batch, unit_price_kobo: unitKobo, payer_type: payerType, copay_percent: copayPct, amount_due_kobo: due, amount_paid_kobo: 0, status: "pending_vetting", release_status: "awaiting_vetting", pharmacy_vetted_at: null, ai_suggested: aiRxEnabled, ai_diagnosis: diag, diagnosis: diag, diagnosis_name: diag } as any;
      });
      const { data: inserted, error } = await supabase.from("hospital_prescriptions").insert(bulk as any).select("*");
      if (error) throw error;
      if (inserted?.length) setSentRxList((prev) => [...inserted, ...prev]);
      await supabase.from("hospital_encounters").update({ stage: "pharmacy" } as never).eq("id", selected.id).eq("hospital_id", hospitalId);
      toast.success(` ${prescriptionRows.length} drugs sent to Pharmacy - saved as SENT until consultation finished`);
      setRxSent(true); setDrugSearch(""); setDrugResults([]);
    } catch (e: any) { toast.error(e.message); }
    finally { setSavingRx(false); }
  };
  const sendDiagnostics = async (kind: "lab" | "radiology" | "procedure", items: any[]) => {
    if (!selected || items.length === 0) return false;
    const { data: authData } = await supabase.auth.getUser();
    const tariff = getTariff();
    const totalKobo = Math.round(items.reduce((s: number, i: any) => s + (Number(i.price) || 0), 0) * 100);
    const payer = tariff.isNhis ? "nhis" : tariff.isPrivate ? "private" : "hmo";
    const diag = currentDiagText();
    const { data: inserted, error } = await supabase.from("hospital_diagnostic_orders").insert({ hospital_id: hospitalId, encounter_id: selected.id, order_kind: kind, tests: items.map((i: any) => i.name), status: "requested", ordered_by: authData.user?.id ?? null, price_kobo: totalKobo, payer_type: payer, release_status: tariff.isPrivate ? "awaiting_payment" : "awaiting_vetting", diagnosis: diag } as any).select("*");
    if (error) throw error;
    if (inserted) setSentDiagList((prev) => [inserted, ...prev]);
    return true;
  };
  const sendLabsNow = async (kind: "lab" | "radiology") => {
    const items = kind === "lab" ? [...labs, ...procedures] : scans;
    if (items.length === 0) { toast.error("Add tests first"); return; }
    setSendingDiag(kind);
    try {
      await sendDiagnostics(kind, items);
      await supabase.from("hospital_encounters").update({ stage: "diagnostics" } as never).eq("id", selected.id).eq("hospital_id", hospitalId);
      toast.success(`${items.length} sent - saved as SENT until consultation finished`);
      if (kind === "lab") { setLabs([]); setProcedures([]); } else setScans([]);
      setDiagSent(true);
    } catch (e: any) { toast.error(e.message); }
    finally { setSendingDiag(null); }
  };
  const sendProceduresNow = async () => {
    if (!procedures.length) { toast.error("Add procedure first"); return; }
    setSendingDiag("procedure");
    try { await sendDiagnostics("procedure", procedures); toast.success(`${procedures.length} procedure(s) sent - saved as SENT`); setProcedures([]); setDiagSent(true); } catch (e: any) { toast.error(e.message); } finally { setSendingDiag(null); }
  };
  const finishConsultation = async () => {
    if (!selected) return;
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
      try {
        await supabase.from("hospital_prescriptions").update({ diagnosis: diagText, diagnosis_name: diagText, ai_diagnosis: diagText } as any).eq("encounter_id", selected.id);
        await supabase.from("hospital_diagnostic_orders").update({ diagnosis: diagText } as any).eq("encounter_id", selected.id);
        const { data: medEx } = await supabase.from("hospital_medical_records").select("id").eq("encounter_id", selected.id).maybeSingle();
        if (medEx) await supabase.from("hospital_medical_records").update({ diagnosis: diagText, notes: fullClinicalNote, vitals: vitalsForm, updated_at: new Date().toISOString() } as any).eq("id", medEx.id);
        else await supabase.from("hospital_medical_records").insert({ hospital_id: hospitalId, hospital_patient_id: patient?.id, patient_id: patient?.id, encounter_id: selected.id, diagnosis: diagText, notes: fullClinicalNote, vitals: vitalsForm } as any).catch(() => {});
        await supabase.from("hospital_encounters").update({ diagnosis: diagText, vitals: vitalsForm } as any).eq("id", selected.id);
      } catch (e) { console.error("diagnosis backfill", e); }
      if (diagnoses.length) {
        const age = calcAge(patient);
        const gender = patient?.gender || patient?.sex || "unknown";
        const { data: existingDx } = await supabase.from("hospital_diagnoses").select("icd10_code,diagnosis_name").eq("encounter_id", selected.id);
        const existingKeys = new Set((existingDx || []).map((d: any) => (d.icd10_code || "") + "|" + (d.diagnosis_name || "")));
        const newRows = diagnoses.filter((d: any) => !existingKeys.has((d.code || "") + "|" + (d.description || ""))).map((d: any) => ({ hospital_id: hospitalId, hospital_patient_id: patient?.id, encounter_id: selected.id, diagnosis_name: d.description, description: d.description, icd10_code: d.code, category: d.description, severity: severity || "Moderate", notes: addDiagText || null, patient_age: age, patient_gender: String(gender).toLowerCase(), age_group: ageGroup(age), gender_group: genderGroup(gender), diagnosed_by: authData.user?.id ?? null, ai_assisted: false }));
        if (newRows.length) {
          const { error: dxErr } = await supabase.from("hospital_diagnoses").insert(newRows as any);
          if (dxErr) toast.error("Note saved but diagnosis stats failed: " + dxErr.message);
          else toast.success(`Diagnosis saved - ${newRows.length} recorded to prescriptions + medicals`);
        }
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
      toast.success(hasLabServices ? "Consultation saved - tests sent, diagnosis saved to prescriptions + medicals" : `Consultation completed: ${patient.full_name}`);
      setConsultationFinished(true); setSelected(null); setView("queue"); setFullProfile(null);
      setPrescriptionRows([]); setLabs([]); setScans([]); setProcedures([]); setDiagnoses([]); setNote("");
      setChiefComplaint(""); setDuration(""); setSymptoms([]); setHistoryText(""); setExamText(""); setAddDiagText(""); setPlanText(""); setFollowupText("");
      setRxSent(false); setDiagSent(false); setAiSuggestions([]); setPrevDiagnoses([]); setPrevOrders([]); setPrevNotes([]); setSentRxList([]); setSentDiagList([]);
      await load(); await loadDiagStats();
    } catch (e: any) { console.error(e); toast.error(e.message || "Failed"); }
    finally { setSaving(false); }
  };

  if (loading) return (<HospitalPortalShell ctx={ctx} title="Doctor Work Station" allowed={["hospital_admin", "doctor"]}><div className="flex min-h-[50vh] items-center justify-center"><Loader2 className="h-6 w-6 animate-spin" /></div></HospitalPortalShell>);

  const filteredQueue = queue.filter((q: any) => (q.patient?.full_name || "").toLowerCase().includes(search.toLowerCase()));
  const filteredReview = reviewQueue.filter((q: any) => (q.patient?.full_name || "").toLowerCase().includes(search.toLowerCase()));
  const filteredOnline = onlineQueue.filter((o: any) => (onlineFilter === "all" || (onlineFilter === "online_consult" && o.is_online_consult) || (onlineFilter === "hospital_visit" && o.is_hospital_visit)) && (o.patient?.full_name || "").toLowerCase().includes(search.toLowerCase()));
  const pat = selected?.patient || {};
  const patAge = calcAge(pat);
  const patHmo = pat.hmo_name || pat.hmo_label || pat.hmo_provider || pat.hmo_company || pat.hmo || (selected?.is_online_booking ? "Online Paid" : "Private");
  const patMRN = pat.mrn || pat.patient_code || pat.file_number || pat.id?.slice(0, 8) || "";
  const patPhone = pat.phone || pat.phone_number || pat.contact || "";
  const patGender = pat.gender || pat.sex || "";
  const patHeader = selected ? `${pat.full_name || "Patient"} - ${patHmo}` : "";
  const isFemale = String(patGender || "").toLowerCase().startsWith("f");
  const openDiagnosisRecords = () => {
    const scope = statsTab;
    const patientId = scope === "patient" ? (selected?.patient?.id || "") : "";
    window.location.href = `/hospital-diagnosis-records?scope=${scope}&filter=all${patientId ? `&patient=${patientId}` : ""}`;
  };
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
        <div className="bg-[#FFFFFF] min-w-0 rounded-[26px]">
          <div className="p-4 lg:p-5 space-y-5">
            <div className="flex justify-end">
              <button onClick={openDiagnosisRecords} className="flex items-center gap-2 bg-[#0056D2] hover:bg-[#0046B0] text-white font-black text-[13px] px-5 py-2.5 rounded-full shadow-lg">
                <BarChart3 className="w-4 h-4" /> Diagnosis Statistics and AI Health Predict
              </button>
            </div>

            {view !== "consult" && (
              <div className="rounded-[22px] p-[1.5px] bg-gradient-to-r from-blue-600 via-blue-600 to-cyan-600 shadow-xl">
                <div className="rounded-[20px] bg-gradient-to-br from-[#0056D2] via-[#0056D2] to-[#0056D2] p-5 text-white">
                  <div className="flex flex-col md:flex-row justify-between gap-3">
                    <div>
                      <div className="text-blue-100 text-[11px] font-black uppercase flex items-center gap-2"><BarChart3 className="w-4 h-4" /> Doctor Analytics</div>
                      <h1 className="text-[20px] font-black mt-1 flex items-center gap-2"><Stethoscope className="w-5 h-5 text-yellow-300" /> {view === "review" ? "Waiting for Review" : "Doctor Dashboard"}</h1>
                    </div>
                    <Button onClick={load} size="sm" className="rounded-full bg-white text-[#0056D2] font-black h-9 text-xs"><BarChart3 className="w-3 h-3 mr-1" /> Refresh</Button>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mt-5">
                    <div onClick={() => { setView("queue"); setSelected(null); }} className="rounded-2xl bg-white/10 backdrop-blur border border-white/20 p-4 cursor-pointer hover:bg-white/20 transition">
                      <div className="flex justify-between"><p className="text-[11px] text-blue-100 font-bold uppercase">Live Queue</p><Users className="w-4 h-4 text-yellow-300" /></div>
                      <p className="text-[32px] font-black mt-1">{analytics.queue}</p><p className="text-[10px] text-blue-100">Walk-in</p>
                    </div>
                    <div onClick={() => { setView("queue"); setSelected(null); }} className="rounded-2xl bg-green-500/20 backdrop-blur border border-green-300/40 p-4 cursor-pointer hover:bg-green-500/30 transition">
                      <div className="flex justify-between"><p className="text-[11px] text-green-100 font-bold uppercase flex items-center gap-1"><Globe className="w-3.5 h-3.5" /> Online Booked</p><Video className="w-4 h-4 text-green-300" /></div>
                      <p className="text-[32px] font-black mt-1">{analytics.online}</p><p className="text-[10px] text-green-100">{analytics.onlineConsult} Virtual - {analytics.onlineVisit} Visit</p>
                    </div>
                    <div onClick={() => { setView("review"); setSelected(null); }} className={`rounded-2xl backdrop-blur border p-4 cursor-pointer transition ${resultsReady.length > 0 ? "bg-green-500/30 border-green-300/50 hover:bg-green-500/40 animate-pulse" : "bg-white/10 border-white/20 hover:bg-white/20"}`}>
                      <div className="flex justify-between"><p className="text-[11px] text-green-100 font-bold uppercase flex items-center gap-1"><Bell className="w-3.5 h-3.5" /> Results Ready</p><CheckCircle className="w-4 h-4 text-green-300" /></div>
                      <p className="text-[32px] font-black mt-1">{resultsReady.length}</p>
                      <p className="text-[10px] text-green-100 mt-1 leading-tight">{resultsReady.length > 0 ? `${resultsReadyNames.slice(0, 2).join(", ")}` : "No result ready"}</p>
                    </div>
                    <div onClick={() => { setView("review"); setSelected(null); }} className="rounded-2xl bg-amber-500/20 backdrop-blur border border-amber-300/30 p-4 cursor-pointer hover:bg-amber-500/30 transition">
                      <div className="flex justify-between"><p className="text-[11px] text-amber-200 font-bold uppercase">Waiting Review</p><EyeIcon className="w-4 h-4 text-amber-300" /></div>
                      <p className="text-[32px] font-black mt-1">{reviewQueue.length}</p>
                    </div>
                    <div className="rounded-2xl bg-white/10 backdrop-blur border border-white/20 p-4">
                      <div className="flex justify-between"><p className="text-[11px] text-blue-100 font-bold uppercase">Today Seen</p><CheckCircle className="w-4 h-4 text-blue-200" /></div>
                      <p className="text-[32px] font-black mt-1">{analytics.todaySeen}</p>
                    </div>
                    <div className="rounded-2xl bg-white/10 backdrop-blur border border-white/20 p-4">
                      <div className="flex justify-between"><p className="text-[11px] text-blue-100 font-bold uppercase">Diagnoses Today</p><ClipboardList className="w-4 h-4 text-cyan-300" /></div>
                      <p className="text-[32px] font-black mt-1">{analytics.diagnoses}</p>
                    </div>
                  </div>
                  {resultsReady.length > 0 && (
                    <div className="mt-3 bg-white text-slate-800 rounded-xl px-3 py-2 text-[12px] font-bold flex flex-wrap gap-2 items-center">
                      <span className="text-green-700">Result Ready:</span>
                      {resultsReadyNames.slice(0, 5).map((n: string, i: number) => (<span key={i} className="bg-green-100 text-green-800 px-2 py-0.5 rounded-full text-[11px]">{n} - result ready</span>))}
                      <button onClick={() => setView("review")} className="ml-auto bg-[#0056D2] text-white px-3 py-1 rounded-full text-[11px] font-black">Go to Review</button>
                    </div>
                  )}
                  {analytics.online > 0 && (
                    <div className="mt-3 bg-white text-slate-800 rounded-xl px-3 py-2 text-[12px] font-bold flex flex-wrap gap-2 items-center">
                      <span className="text-green-700">Online Booked Paid:</span>
                      <span className="bg-green-100 px-2 py-0.5 rounded-full text-[11px]">{analytics.onlineConsult} Speak with Doctor (Direct)</span>
                      <span className="bg-blue-100 px-2 py-0.5 rounded-full text-[11px]">{analytics.onlineVisit} Hospital Visit (Nurse Vitals First)</span>
                      <span className="text-[11px] text-slate-500">- shows in Live Queue below</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {pharmacyReview.length > 0 && view === "queue" && (
              <div className="m-3 p-3 rounded-xl border-2 border-amber-400 bg-amber-50">
                <div className="flex justify-between items-center"><p className="font-black text-sm text-amber-900">Pharmacy Review - {pharmacyReview.length} drug(s) sent back</p><Badge className="bg-amber-500 text-white">{pharmacyReview.length}</Badge></div>
                <div className="mt-2 space-y-2">
                  {pharmacyReview.map((rx: any) => (
                    <div key={rx.id} className="bg-white rounded-lg border p-2 flex flex-col md:flex-row md:items-center gap-2 justify-between">
                      <div className="text-[12px]">
                        <p className="font-bold">{rx.patient?.full_name || "Patient"} - {rx.patient?.mrn || ""} - <span className="uppercase">{rx.payer_type}</span></p>
                        <p><b>{rx.medication}</b> - {rx.dosage} {rx.frequency} x {rx.quantity}</p>
                        {rx.pharmacy_note && <p className="text-amber-700 italic text-[11px]">Pharmacy: {rx.pharmacy_note}</p>}
                      </div>
                      <div className="flex gap-1 shrink-0">
                        <Button size="sm" className="h-9 px-3 text-xs font-black bg-blue-600 hover:bg-[#0056D2] text-white shadow" disabled={pharmacyBusy === rx.id} onClick={() => pharmacyAccept(rx)}>Accept to Pharmacy</Button>
                        <Button size="sm" variant="outline" className="h-9 px-3 text-xs font-black bg-blue-600 hover:bg-blue-700 text-white shadow" onClick={() => pharmacyOpenPatient(rx)}>Replace</Button>
                        <Button size="sm" variant="destructive" className="h-9 px-3 text-xs font-black bg-blue-600 hover:bg-blue-700 text-white shadow" disabled={pharmacyBusy === rx.id} onClick={() => pharmacyCancel(rx)}>Cancel</Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {view === "queue" && !selected && (
              <>
                <Card className="rounded-[22px] border-green-200 shadow-xl overflow-hidden">
                  <CardHeader className="bg-green-50 border-b flex flex-row justify-between py-3">
                    <CardTitle className="text-sm font-black flex items-center gap-2"><Video className="w-4 h-4 text-green-600" /> Online / Virtual Consultations - Paid and Waiting in Live Queue ({filteredOnline.length}) {onlineLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}</CardTitle>
                    <div className="flex gap-1.5 items-center">
                      <div className="flex bg-white rounded-full border p-0.5 text-[11px] font-black">
                        <button onClick={() => setOnlineFilter("all")} className={`px-2.5 py-1 rounded-full ${onlineFilter === "all" ? "bg-[#0056D2] text-white" : "text-slate-600"}`}>All ({onlineQueue.length})</button>
                        <button onClick={() => setOnlineFilter("online_consult")} className={`px-2.5 py-1 rounded-full ${onlineFilter === "online_consult" ? "bg-green-600 text-white" : "text-slate-600"}`}>Virtual ({analytics.onlineConsult})</button>
                        <button onClick={() => setOnlineFilter("hospital_visit")} className={`px-2.5 py-1 rounded-full ${onlineFilter === "hospital_visit" ? "bg-blue-600 text-white" : "text-slate-600"}`}>Visit ({analytics.onlineVisit})</button>
                      </div>
                      <div className="relative"><Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search online..." className="h-8 w-36 rounded-full pl-8 text-xs" /></div>
                    </div>
                  </CardHeader>
                  <CardContent className="p-0 max-h-[420px] overflow-auto">
                    {filteredOnline.length === 0 ? (
                      <div className="p-10 text-center"><Video className="w-10 h-10 mx-auto text-green-300 mb-3" /><p className="text-sm text-slate-500 font-bold">No online booked consultation yet</p><p className="text-[11px] text-slate-400 mt-1">When a patient pays online, it will drop here automatically. Virtual = direct to doctor. Hospital Visit = nurse vitals first.</p></div>
                    ) : (
                      <div className="divide-y">
                        {filteredOnline.map((item: any) => {
                          const name = item.patient?.full_name || "Online Patient";
                          const isVisit = item.is_hospital_visit;
                          const waitingVitals = isVisit && item.status === "waiting_vitals";
                          return (
                            <div key={item.id} className={`p-4 flex justify-between items-center ${isVisit ? "hover:bg-blue-50/50" : "hover:bg-green-50/50"}`}>
                              <div className="flex gap-3 items-center">
                                <div className={`h-11 w-11 rounded-xl grid place-items-center font-bold text-xs text-white ${isVisit ? "bg-blue-600" : "bg-green-600"}`}>{name.charAt(0)}</div>
                                <div>
                                  <p className="text-sm font-black flex flex-wrap gap-1.5 items-center">{name}{isVisit ? <Badge className="bg-blue-600 text-white text-[9px]">HOSPITAL VISIT - PAID</Badge> : <Badge className="bg-green-600 text-white text-[9px]">ONLINE / VIRTUAL - PAID</Badge>}{waitingVitals && <Badge className="bg-amber-500 text-white text-[9px]">AT NURSE - VITALS</Badge>}{!waitingVitals && !isVisit && <Badge className="bg-emerald-100 text-emerald-800 text-[9px]">DIRECT TO DOCTOR</Badge>}</p>
                                  <p className="text-[11px] text-slate-500">{item.chief_complaint || "Online Consultation"} - {item.appointment_date ? new Date(item.appointment_date).toLocaleDateString() : ""} {item.appointment_time || ""} - Paid: N{Number(item.amount_paid || 0).toLocaleString()} {item.payment_ref ? `- Ref: ${String(item.payment_ref).slice(0, 12)}` : ""}</p>
                                  <p className="text-[11px] text-slate-500">{item.waiting_stage} - {item.patient?.phone || ""} - {item.patient?.hmo_name || "Online Paid"}</p>
                                </div>
                              </div>
                              <div className="flex gap-1.5 shrink-0">
                                {waitingVitals ? <Button size="sm" disabled className="rounded-full bg-slate-200 text-slate-500 text-xs font-black h-9 px-4">At Nurse</Button> : <Button size="sm" className={`rounded-full text-white text-xs font-black h-9 px-5 shadow ${isVisit ? "bg-blue-600 hover:bg-blue-700" : "bg-green-600 hover:bg-green-700"}`} onClick={() => handleOpenOnlinePatient(item)}><Video className="w-3.5 h-3.5 mr-1.5" /> {isVisit ? "OPEN VISIT" : "START VIRTUAL"}</Button>}
                              </div>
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
                    {filteredQueue.length === 0 ? (
                      <div className="p-16 text-center"><Stethoscope className="w-10 h-10 mx-auto text-slate-300 mb-3" /><p className="text-sm text-slate-500 font-bold">No walk-in patients in queue</p></div>
                    ) : (
                      <div className="divide-y">
                        {filteredQueue.map((item: any) => {
                          const name = item.patient?.full_name || "Patient";
                          const hmo = item.patient?.hmo_name || "Private";
                          return (
                            <div key={item.id} className="p-4 flex justify-between items-center hover:bg-[#00A69C]/50 transition">
                              <div className="flex gap-3 items-center">
                                <div className="h-10 w-10 rounded-xl overflow-hidden bg-[#00A69C] text-white grid place-items-center font-bold text-xs">{name.charAt(0)}</div>
                                <div><p className="text-sm font-black">{name} <Badge variant="outline" className="text-[9px]">WALK-IN - {hmo}</Badge></p><p className="text-[11px] text-slate-500">{item.chief_complaint || "Consult"}</p></div>
                              </div>
                              <Button size="sm" className="rounded-full bg-[#00A69C] hover:bg-[#00857D] text-white text-xs font-black h-9 px-5 shadow" onClick={() => handleOpenPatient(item)}><Eye className="w-3.5 h-3.5 mr-1.5" /> OPEN</Button>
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
                  <CardTitle className="text-sm font-black flex items-center gap-2"><EyeIcon className="w-4 h-4 text-amber-600" /> Waiting for Review ({filteredReview.length}) {resultsReady.length > 0 && <span className="bg-green-600 text-white text-[10px] px-2 py-0.5 rounded-full">{resultsReady.length} Result(s) Ready</span>}</CardTitle>
                  <Button size="sm" variant="outline" className="rounded-full h-8 text-xs" onClick={() => setView("queue")}>Back to Queue</Button>
                </CardHeader>
                <CardContent className="p-0 max-h-[900px] overflow-auto">
                  {filteredReview.length === 0 ? (
                    <div className="p-16 text-center"><ClipboardList className="w-10 h-10 mx-auto text-amber-300 mb-3" /><p className="text-sm text-slate-600 font-bold">No patients waiting for review</p></div>
                  ) : (
                    <div className="divide-y">
                      {filteredReview.map((item: any) => {
                        const name = item.patient?.full_name || "Patient";
                        const isReady = resultsReady.some((r: any) => r.encounter_id === item.id);
                        const isOnline = (item as any).is_online || (item as any).consultation_type === "online";
                        const myRx = reviewRx.filter((r: any) => r.encounter_id === item.id);
                        const myOrd = reviewOrders.filter((o: any) => o.encounter_id === item.id);
                        return (
                          <div key={item.id} className="p-4 space-y-3 hover:bg-amber-50/50">
                            <div className="flex justify-between items-center">
                              <div className="flex gap-3 items-center">
                                <div className="h-10 w-10 rounded-xl bg-amber-500 text-white grid place-items-center font-bold text-xs">{name.charAt(0)}</div>
                                <div><p className="text-sm font-black">{name} {isOnline && <span className="bg-green-600 text-white text-[9px] px-1.5 py-0.5 rounded-full">ONLINE</span>} {isReady && <span className="bg-green-600 text-white text-[9px] px-1.5 py-0.5 rounded-full">RESULT READY</span>}</p><p className="text-[11px] text-slate-500">{item.chief_complaint || "Review"} {isReady && "- Lab / Scan result published"}</p></div>
                              </div>
                              <div className="flex gap-1.5">
                                <Button size="sm" className="rounded-full bg-amber-600 hover:bg-amber-700 text-white text-xs font-black h-9 px-5 shadow" onClick={() => handleOpenPatient(item)}><EyeIcon className="w-3.5 h-3.5 mr-1.5" /> REVIEW</Button>
                                <Button size="sm" variant="outline" className="rounded-full text-[11px] h-8 px-4 font-bold" onClick={() => window.location.href = `/hospital-patients?patient=${item.hospital_patient_id || item.patient?.id}`}>View Patient Profile</Button>
                              </div>
                            </div>
                            <div className="grid md:grid-cols-2 gap-3">
                              <div className="rounded-xl border bg-white p-3">
                                <p className="text-[11px] font-black">Prescriptions - Drugs Prescribed ({myRx.length})</p>
                                {myRx.length === 0 ? <p className="text-[11px] text-slate-400 mt-1">No drug prescribed yet - open review to add.</p> : myRx.map((r: any) => (<div key={r.id} className="flex justify-between text-[12px] border-b py-1.5"><span><b>{r.medication}</b> - {r.dosage} {r.frequency} x {r.quantity} - Dx: {r.diagnosis || "-"}</span><Badge className="bg-emerald-600 text-white text-[10px]">{(r.status || "SENT").toUpperCase()}</Badge></div>))}
                                <Button size="sm" className="mt-2 rounded-full bg-blue-600 text-white text-[11px] font-black h-8" onClick={() => handleOpenPatient(item)}>+ Add Prescription</Button>
                              </div>
                              <div className="rounded-xl border bg-white p-3">
                                <p className="text-[11px] font-black">Orders Sent - Lab / Scan / Procedure ({myOrd.length})</p>
                                {myOrd.length === 0 ? <p className```tsx
                                {myOrd.length === 0 ? <p className="text-[11px] text-slate-400 mt-1">No order sent yet - open review to add.</p> : myOrd.map((o: any) => {
                                  const ready = ["completed", "result_ready", "ready", "result_published", "published", "verified"].includes(String(o.status || "").toLowerCase());
                                  return (
                                    <div key={o.id} className="text-[12px] border-b py-1.5">
                                      <div className="flex justify-between"><span><b>{(o.tests || []).join(", ") || o.test_name || o.scan_type || o.order_kind}</b> - {o.order_kind}</span>{ready ? <Badge className="bg-green-600 text-white text-[10px]">RESULT READY</Badge> : <Badge className="bg-amber-500 text-white text-[10px]">{(o.status || "SENT").toUpperCase()}</Badge>}</div>
                                      {o.result_notes && <LabResultClean result_notes={o.result_notes} />}
                                      {o.image_url && <a href={o.image_url} target="_blank" rel="noreferrer" className="text-[11px] text-blue-600 font-bold underline">View Scan Image</a>}
                                    </div>
                                  );
                                })}
                                <Button size="sm" className="mt-2 rounded-full bg-teal-600 text-white text-[11px] font-black h-8" onClick={() => handleOpenPatient(item)}>+ Add Order</Button>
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
                <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-50 border-b py-3 flex flex-row justify-between">
                  <div className="flex gap-3 items-center">
                    <Button size="sm" variant="outline" className="rounded-full h-8 px-3 text-xs font-bold mr-1" onClick={handleBackToQueue}>Go Back</Button>
                    <div className="h-14 w-14 rounded-2xl overflow-hidden bg-blue-600 text-white grid place-items-center font-black text-lg border-2 border-white shadow">{selected.patient?.full_name?.charAt(0)}</div>
                    <div>
                      <CardTitle className="text-[15px] font-black">{patHeader}</CardTitle>
                      <p className="text-[11px] text-slate-600 mt-0.5">MRN: {patMRN} - Age: {patAge ?? "-"} - Gender: {patGender || "-"} - Phone: {patPhone || "-"} - HMO: {patHmo} - {pat.blood_group ? `Blood: ${pat.blood_group} - ` : ""}Visit: {selected.id?.slice(0, 8)}</p>
                      <p className="text-[11px] text-slate-600">Complaint: {chiefComplaint || selected.chief_complaint || "General"}</p>
                    </div>
                  </div>
                  <div className="flex gap-2 items-center">
                    <Button size="sm" variant="outline" className="rounded-full h-8 px-3 text-xs font-bold border-blue-300" onClick={() => setShowProfile(true)}>View Patient Profile</Button>
                    <Button size="icon" variant="ghost" className="rounded-full" onClick={handleBackToQueue}><X className="w-4 h-4" /></Button>
                  </div>
                </CardHeader>
                <CardContent className="p-0 space-y-0">
                  <div className="p-4 pb-0">
                    <p className="text-[12px] font-black flex items-center gap-2 mb-2"><Sparkles className="w-4 h-4 text-violet-600" /> Other Services - Click any service for this patient</p>
                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-9 gap-2">
                      {SERVICES.map((s: any) => {
                        const Icon = s.icon;
                        return (
                          <button key={s.key} onClick={() => openService(s.key)} className={`rounded-2xl border-2 ${s.bg} p-3 text-left hover:shadow-lg hover:scale-[1.03] transition cursor-pointer`}>
                            <div className={`w-9 h-9 rounded-xl ${s.iconBg} text-white grid place-items-center mb-2`}><Icon className="w-5 h-5" /></div>
                            <p className="font-black text-[11px] leading-tight">{s.label}</p>
                            <p className="text-[10px] opacity-70 font-bold">{s.desc}</p>
                            <p className="text-[10px] font-black mt-1 flex items-center gap-0.5">Open <ChevronRight className="w-3 h-3" /></p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {serviceModal && (
                    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setServiceModal(null)}>
                      <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-auto p-5 shadow-2xl" onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-between items-center mb-3">
                          <h3 className="font-black text-lg">{serviceModal} - {pat.full_name}</h3>
                          <Button size="icon" variant="ghost" onClick={() => setServiceModal(null)}><X className="w-4 h-4" /></Button>
                        </div>

                        {serviceModal === "Admission" && (
                          <div className="space-y-3">
                            <p className="text-[12px] text-slate-500 font-bold">Admit this patient - it will drop in Admission Menu.</p>
                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <Label className="text-xs font-black">Type of Admission *</Label>
                                <Select value={admType} onValueChange={setAdmType}>
                                  <SelectTrigger className="h-10 bg-white border-2 font-bold"><SelectValue /></SelectTrigger>
                                  <SelectContent>
                                    {["General Ward", "Private Ward", "Female Ward", "Male Ward", "Children Ward", "Paediatric Ward", "ICU", "HDU", "Emergency", "Isolation", "Maternity Ward", "Surgical Ward"].map((t) => (<SelectItem key={t} value={t}>{t}</SelectItem>))}
                                  </SelectContent>
                                </Select>
                              </div>
                              <div>
                                <Label className="text-xs font-black">Bed No / Ward Bed</Label>
                                <Input value={admBed} onChange={(e) => setAdmBed(e.target.value)} placeholder="e.g. Bed 12, Ward B" className="h-10 bg-slate-50 font-bold" />
                              </div>
                              <div>
                                <Label className="text-xs font-black">Oxygen Needed?</Label>
                                <Select value={admOxygen} onValueChange={setAdmOxygen}>
                                  <SelectTrigger className="h-10 bg-white font-bold"><SelectValue /></SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="No">No</SelectItem>
                                    <SelectItem value="Yes - Nasal Cannula">Yes - Nasal Cannula</SelectItem>
                                    <SelectItem value="Yes - Face Mask">Yes - Face Mask</SelectItem>
                                    <SelectItem value="Yes - Ventilator">Yes - Ventilator</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                              <div>
                                <Label className="text-xs font-black">Reason for Admission</Label>
                                <Input value={admReason} onChange={(e) => setAdmReason(e.target.value)} placeholder="e.g. Severe malaria, needs observation" className="h-10 bg-slate-50 font-bold" />
                              </div>
                            </div>
                            <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-[12px] font-bold text-red-800">Patient: {pat.full_name} - {patMRN} - Diagnosis: {currentDiagText() || "-"} - Vitals BP: {vitalsForm.bp || "-"} - SpO2: {vitalsForm.spo2 || "-"}</div>
                            <Button disabled={serviceSaving} onClick={saveAdmission} className="w-full bg-red-600 text-white font-black rounded-xl h-11">{serviceSaving ? "Admitting..." : "Admit Patient to Admission Menu"}</Button>
                            <Button variant="outline" onClick={() => window.location.href = "/hospital-admissions"} className="w-full rounded-xl font-black">View Admission Menu</Button>
                          </div>
                        )}

                        {serviceModal === "Oxygen" && (
                          <div className="space-y-3">
                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <Label className="text-xs font-black">Oxygen Mode</Label>
                                <Select value={oxygenMode} onValueChange={setOxygenMode}>
                                  <SelectTrigger className="h-10 bg-white font-bold"><SelectValue /></SelectTrigger>
                                  <SelectContent>{["Nasal Cannula", "Face Mask", "Non-Rebreather", "Ventilator"].map((t) => (<SelectItem key={t} value={t}>{t}</SelectItem>))}</SelectContent>
                                </Select>
                              </div>
                              <div>
                                <Label className="text-xs font-black">Flow Rate</Label>
                                <Select value={oxygenFlow} onValueChange={setOxygenFlow}>
                                  <SelectTrigger className="h-10 bg-white font-bold"><SelectValue /></SelectTrigger>
                                  <SelectContent>{["1 L/min", "2 L/min", "3 L/min", "5 L/min", "10 L/min", "15 L/min"].map((t) => (<SelectItem key={t} value={t}>{t}</SelectItem>))}</SelectContent>
                                </Select>
                              </div>
                            </div>
                            <Textarea value={serviceNote} onFocus={() => setVoiceField("serviceNote")} onChange={(e) => setServiceNote(e.target.value)} placeholder="Notes: SpO2 before, duration... - click here then Voice Fill" className="bg-slate-50 font-bold min-h-[100px]" />
                            <Button disabled={serviceSaving} onClick={() => saveGenericService("Oxygen Therapy", `${oxygenMode} | ${oxygenFlow} | ${serviceNote}`, "hospital_oxygen_orders", { hospital_id: hospitalId, hospital_patient_id: selected.patient?.id, encounter_id: selected.id, mode: oxygenMode, flow_rate: oxygenFlow, notes: serviceNote, status: "active" })} className="w-full bg-sky-600 text-white font-black rounded-xl h-11">{serviceSaving ? "Saving..." : "Start Oxygen"}</Button>
                            <Button variant="outline" onClick={() => window.location.href = "/hospital-admissions"} className="w-full rounded-xl font-black">View Oxygen / Admission Menu</Button>
                          </div>
                        )}

                        {serviceModal === "IV Fluids" && (
                          <div className="space-y-3">
                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <Label className="text-xs font-black">Fluid</Label>
                                <Select value={ivFluid} onValueChange={setIvFluid}>
                                  <SelectTrigger className="h-10 bg-white font-bold"><SelectValue /></SelectTrigger>
                                  <SelectContent>{["Normal Saline 0.9%", "Ringer's Lactate", "Dextrose 5%", "Dextrose Saline", "Plasma"].map((t) => (<SelectItem key={t} value={t}>{t}</SelectItem>))}</SelectContent>
                                </Select>
                              </div>
                              <div>
                                <Label className="text-xs font-black">Rate</Label>
                                <Select value={ivRate} onValueChange={setIvRate}>
                                  <SelectTrigger className="h-10 bg-white font-bold"><SelectValue /></SelectTrigger>
                                  <SelectContent>{["50 ml/hr", "100 ml/hr", "150 ml/hr", "200 ml/hr", "Bolus"].map((t) => (<SelectItem key={t} value={t}>{t}</SelectItem>))}</SelectContent>
                                </Select>
                              </div>
                            </div>
                            <Textarea value={serviceNote} onFocus={() => setVoiceField("serviceNote")} onChange={(e) => setServiceNote(e.target.value)} placeholder="Volume, notes... - click here then Voice Fill" className="bg-slate-50 font-bold min-h-[100px]" />
                            <Button disabled={serviceSaving} onClick={() => saveGenericService("IV Fluids", `${ivFluid} | ${ivRate} | ${serviceNote}`, "hospital_iv_fluids", { hospital_id: hospitalId, hospital_patient_id: selected.patient?.id, encounter_id: selected.id, fluid: ivFluid, rate: ivRate, notes: serviceNote, status: "running" })} className="w-full bg-blue-600 text-white font-black rounded-xl h-11">{serviceSaving ? "Saving..." : "Start IV Fluids"}</Button>
                          </div>
                        )}

                        {serviceModal === "Immunization" && (
                          <div className="space-y-3">
                            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3">
                              <p className="font-black text-[13px] text-emerald-800 flex items-center gap-2"><Syringe className="w-4 h-4" /> Immunization Workflow - {pat.full_name}</p>
                              <p className="text-[11px] text-emerald-700 font-bold mt-1">Give dose - Next dose date is auto-calculated - Patient collects next dose on that date. Table below shows full history.</p>
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                              <div><Label className="text-xs font-black">Vaccine *</Label><Select value={immVaccine} onValueChange={onVaccineChange}><SelectTrigger className="h-10 bg-white font-bold"><SelectValue /></SelectTrigger><SelectContent>{ALL_VACCINES.map((t: any) => (<SelectItem key={t.name} value={t.name}>{t.name}</SelectItem>))}</SelectContent></Select></div>
                              <div><Label className="text-xs font-black">Dose No</Label><Select value={immDose} onValueChange={setImmDose}><SelectTrigger className="h-10 bg-white font-bold"><SelectValue /></SelectTrigger><SelectContent>{["Dose 1", "Dose 2", "Dose 3", "Booster 1", "Booster 2"].map((t) => (<SelectItem key={t} value={t}>{t}</SelectItem>))}</SelectContent></Select></div>
                              <div><Label className="text-xs font-black">Date Given</Label><Input type="date" value={immDate} onChange={(e) => setImmDate(e.target.value)} className="h-10 bg-slate-50 font-bold" /></div>
                              <div><Label className="text-xs font-black">Next Dose Date - When to Collect Next</Label><Input type="date" value={immNext} onChange={(e) => setImmNext(e.target.value)} className="h-10 bg-amber-50 border-amber-300 font-black" /></div>
                              <div><Label className="text-xs font-black">Batch No</Label><Input value={immBatch} onChange={(e) => setImmBatch(e.target.value)} placeholder="Batch" className="h-10 bg-slate-50 font-bold" /></div>
                              <div><Label className="text-xs font-black">Site</Label><Select value={immSite} onValueChange={setImmSite}><SelectTrigger className="h-10 bg-white font-bold"><SelectValue /></SelectTrigger><SelectContent>{["Left Deltoid", "Right Deltoid", "Left Thigh", "Right Thigh", "Left Arm", "Right Arm"].map((t) => (<SelectItem key={t} value={t}>{t}</SelectItem>))}</SelectContent></Select></div>
                            </div>
                            <Button disabled={serviceSaving} onClick={saveImmunization} className="w-full bg-emerald-600 text-white font-black rounded-xl h-11"><Syringe className="w-4 h-4 mr-1" />{serviceSaving ? "Saving..." : "Record Dose Given"}</Button>
                            <div className="rounded-xl border overflow-hidden">
                              <p className="bg-slate-50 px-3 py-2 text-[11px] font-black">Immunization History - Complete Table ({immList.length})</p>
                              {immList.length === 0 ? <p className="p-3 text-[12px] text-slate-500">No immunization yet for this patient.</p> : (
                                <div className="overflow-x-auto">
                                  <table className="w-full text-[11px]">
                                    <thead className="bg-slate-50"><tr><th className="text-left p-2">Vaccine</th><th className="text-left p-2">Dose</th><th className="text-left p-2">Date Given</th><th className="text-left p-2">Next Dose / Collect On</th><th className="text-left p-2">Status</th><th className="text-left p-2">Batch / Site</th></tr></thead>
                                    <tbody>
                                      {immList.map((r: any, i: number) => {
                                        const nxt = r.next_dose_date || r.next_due_date || "";
                                        const overdue = nxt && new Date(nxt) < new Date();
                                        const dueSoon = nxt && !overdue && new Date(nxt).getTime() - Date.now() < 7 * 24 * 3600 * 1000;
                                        return (<tr key={r.id || i} className="border-t"><td className="p-2 font-bold">{r.vaccine_name || r.vaccine}</td><td className="p-2">{r.dose_number || r.dose}</td><td className="p-2">{r.date_given ? new Date(r.date_given).toLocaleDateString() : "-"}</td><td className="p-2 font-black text-amber-700">{nxt ? new Date(nxt).toLocaleDateString() : "-"}</td><td className="p-2">{overdue ? <Badge className="bg-red-600 text-white text-[10px]">OVERDUE</Badge> : dueSoon ? <Badge className="bg-amber-500 text-white text-[10px]">DUE SOON</Badge> : <Badge className="bg-emerald-600 text-white text-[10px]">GIVEN - NEXT DUE</Badge>}</td><td className="p-2">{r.batch_number || "-"} / {r.site || "-"}</td></tr>);
                                      })}
                                    </tbody>
                                  </table>
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        {serviceModal === "Antenatal" && (
                          <div className="space-y-3">
                            <div className="bg-pink-50 border border-pink-200 rounded-xl p-3">
                              <p className="font-black text-[13px] text-pink-800 flex items-center gap-2"><Baby className="w-4 h-4" /> Antenatal Workflow - {pat.full_name}</p>
                              <p className="text-[11px] text-pink-700 font-bold mt-1">Full ANC table below. Next visit is auto-set.</p>
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                              <div><Label className="text-xs font-black">Visit Date</Label><Input type="date" value={ancDate} onChange={(e) => setAncDate(e.target.value)} className="h-10 bg-slate-50 font-bold" /></div>
                              <div><Label className="text-xs font-black">Gestational Age</Label><Input value={ancGA} onChange={(e) => setAncGA(e.target.value)} placeholder="e.g. 28 weeks" className="h-10 bg-slate-50 font-bold" /></div>
                              <div><Label className="text-xs font-black">BP (from Nursing Vitals)</Label><Input value={ancBP} onChange={(e) => setAncBP(e.target.value)} placeholder="120/80" className="h-10 bg-slate-50 font-bold" /></div>
                              <div><Label className="text-xs font-black">Weight kg</Label><Input value={ancWeight} onChange={(e) => setAncWeight(e.target.value)} placeholder="kg" className="h-10 bg-slate-50 font-bold" /></div>
                              <div><Label className="text-xs font-black">Hb</Label><Input value={ancHb} onChange={(e) => setAncHb(e.target.value)} placeholder="e.g. 11.2" className="h-10 bg-slate-50 font-bold" /></div>
                              <div><Label className="text-xs font-black">Urine</Label><Select value={ancUrine} onValueChange={setAncUrine}><SelectTrigger className="h-10 bg-white font-bold"><SelectValue /></SelectTrigger><SelectContent>{["Nil", "Protein +", "Protein ++", "Glucose +", "Blood +"].map((t) => (<SelectItem key={t} value={t}>{t}</SelectItem>))}</SelectContent></Select></div>
                              <div><Label className="text-xs font-black">Fetal Heart Rate</Label><Input value={ancFHR} onChange={(e) => setAncFHR(e.target.value)} placeholder="e.g. 140 bpm" className="h-10 bg-slate-50 font-bold" /></div>
                              <div><Label className="text-xs font-black">Next Visit Date</Label><Input type="date" value={ancNext} onChange={(e) => setAncNext(e.target.value)} className="h-10 bg-amber-50 border-amber-300 font-black" /></div>
                            </div>
                            <div>
                              <Label className="text-xs font-black flex justify-between">Antenatal Notes - Click here, then Voice Fill <button type="button" onClick={toggleVoice} className="bg-violet-600 text-white text-[10px] font-black px-2 py-1 rounded-full">{listening ? "Listening..." : "Voice Fill This Box"}</button></Label>
                              <Textarea value={serviceNote} onFocus={() => setVoiceField("ancNotes")} onChange={(e) => setServiceNote(e.target.value)} placeholder="Type or dictate here... e.g. Patient is 28 weeks, BP normal, baby moving well, advised on diet, next visit..." className="min-h-[180px] text-[13px] mt-2 bg-white border-2 border-pink-200 rounded-2xl p-3 leading-relaxed" />
                              <p className="text-[11px] text-slate-400 mt-1">Big box - you can see everything you write clearly.</p>
                            </div>
                            <Button disabled={serviceSaving} onClick={saveAntenatal} className="w-full bg-pink-600 text-white font-black rounded-xl h-11"><Baby className="w-4 h-4 mr-1" />{serviceSaving ? "Saving..." : "Save ANC Visit"}</Button>
                            <div className="rounded-xl border overflow-hidden">
                              <p className="bg-slate-50 px-3 py-2 text-[11px] font-black">Antenatal Visits - Complete Table ({ancList.length})</p>
                              {ancList.length === 0 ? <p className="p-3 text-[12px] text-slate-500">No ANC visit yet.</p> : (
                                <div className="overflow-x-auto">
                                  <table className="w-full text-[11px]">
                                    <thead className="bg-slate-50"><tr><th className="text-left p-2">Visit Date</th><th className="text-left p-2">GA</th><th className="text-left p-2">BP</th><th className="text-left p-2">Weight</th><th className="text-left p-2">Hb</th><th className="text-left p-2">Urine</th><th className="text-left p-2">FHR</th><th className="text-left p-2">Next Visit</th></tr></thead>
                                    <tbody>
                                      {ancList.map((r: any, i: number) => (<tr key={r.id || i} className="border-t"><td className="p-2 font-bold">{r.visit_date ? new Date(r.visit_date).toLocaleDateString() : "-"}</td><td className="p-2">{r.gestational_age || "-"}</td><td className="p-2">{r.bp || r.blood_pressure || "-"}</td><td className="p-2">{r.weight_kg || r.weight || "-"}</td><td className="p-2">{r.hb || r.haemoglobin || "-"}</td><td className="p-2">{r.urine || "-"}</td><td className="p-2">{r.fetal_heart_rate || r.fetal_heart || "-"}</td><td className="p-2 font-black text-amber-700">{r.next_visit_date || r.next_appointment ? new Date(r.next_visit_date || r.next_appointment).toLocaleDateString() : "-"}</td></tr>))}
                                    </tbody>
                                  </table>
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        {serviceModal === "Nebulization" && (
                          <div className="space-y-3">
                            <div className="grid grid-cols-2 gap-3">
                              <div><Label className="text-xs font-black">Nebuliser Drug</Label><Select value={nebDrug} onValueChange={setNebDrug}><SelectTrigger className="h-10 bg-white font-bold"><SelectValue /></SelectTrigger><SelectContent>{["Salbutamol", "Budesonide", "Salbutamol + Ipratropium", "Normal Saline"].map((t) => (<SelectItem key={t} value={t}>{t}</SelectItem>))}</SelectContent></Select></div>
                              <div><Label className="text-xs font-black">Dose</Label><Select value={nebDose} onValueChange={setNebDose}><SelectTrigger className="h-10 bg-white font-bold"><SelectValue /></SelectTrigger><SelectContent>{["2.5mg", "5mg", "0.5mg", "1mg"].map((t) => (<SelectItem key={t} value={t}>{t}</SelectItem>))}</SelectContent></Select></div>
                            </div>
                            <Textarea value={serviceNote} onFocus={() => setVoiceField("serviceNote")} onChange={(e) => setServiceNote(e.target.value)} placeholder="Duration, response, SpO2 after... - click here then Voice Fill" className="bg-slate-50 font-bold min-h-[100px]" />
                            <Button disabled={serviceSaving} onClick={() => saveGenericService("Nebulization", `${nebDrug} ${nebDose} | ${serviceNote}`, "hospital_nebulization_orders", { hospital_id: hospitalId, hospital_patient_id: selected.patient?.id, encounter_id: selected.id, drug: nebDrug, dose: nebDose, notes: serviceNote, status: "given" })} className="w-full bg-cyan-600 text-white font-black rounded-xl h-11">{serviceSaving ? "Saving..." : "Give Nebulization"}</Button>
                          </div>
                        )}

                        {serviceModal === "Wound Dressing" && (
                          <div className="space-y-3">
                            <div className="grid grid-cols-2 gap-3">
                              <div><Label className="text-xs font-black">Wound Site</Label><Input value={woundSite} onChange={(e) => setWoundSite(e.target.value)} placeholder="e.g. Left leg" className="h-10 bg-slate-50 font-bold" /></div>
                              <div><Label className="text-xs font-black">Wound Type</Label><Select value={woundType} onValueChange={setWoundType}><SelectTrigger className="h-10 bg-white font-bold"><SelectValue /></SelectTrigger><SelectContent>{["Clean Wound", "Infected Wound", "Surgical Wound", "Burn", "Ulcer", "Laceration"].map((t) => (<SelectItem key={t} value={t}>{t}</SelectItem>))}</SelectContent></Select></div>
                              <div><Label className="text-xs font-black">Dressing Type</Label><Select value={woundDressing} onValueChange={setWoundDressing}><SelectTrigger className="h-10 bg-white font-bold"><SelectValue /></SelectTrigger><SelectContent>{["Gauze Dressing", "Hydrocolloid", "Foam Dressing", "Honey Dressing", "Silver Dressing"].map((t) => (<SelectItem key={t} value={t}>{t}</SelectItem>))}</SelectContent></Select></div>
                              <div><Label className="text-xs font-black">Next Dressing Date</Label><Input type="date" value={woundNext} onChange={(e) => setWoundNext(e.target.value)} className="h-10 bg-amber-50 border-amber-300 font-black" /></div>
                            </div>
                            <Textarea value={serviceNote} onFocus={() => setVoiceField("serviceNote")} onChange={(e) => setServiceNote(e.target.value)} placeholder="Cleaning, condition, notes... - click here then Voice Fill" className="bg-slate-50 font-bold min-h-[100px]" />
                            <Button disabled={serviceSaving} onClick={() => saveGenericService("Wound Dressing", `${woundSite} | ${woundType} | ${woundDressing} | Next: ${woundNext} | ${serviceNote}`, "hospital_wound_dressing", { hospital_id: hospitalId, hospital_patient_id: selected.patient?.id, encounter_id: selected.id, wound_site: woundSite, wound_type: woundType, dressing_type: woundDressing, next_dressing_date: woundNext || null, notes: serviceNote, status: "done" })} className="w-full bg-amber-600 text-white font-black rounded-xl h-11">{serviceSaving ? "Saving..." : "Save Wound Dressing"}</Button>
                          </div>
                        )}

                        {serviceModal && !["Admission", "Oxygen", "IV Fluids", "Immunization", "Antenatal", "Nebulization", "Wound Dressing"].includes(serviceModal) && (
                          <div className="space-y-3">
                            <p className="text-[12px] font-bold text-slate-600">Order <b>{serviceModal}</b> for {pat.full_name} - it will show in Review + Sent.</p>
                            <Textarea value={serviceNote} onFocus={() => setVoiceField("serviceNote")} onChange={(e) => setServiceNote(e.target.value)} placeholder="Details: e.g. duration, notes, instructions... - click here then Voice Fill" className="bg-slate-50 font-bold min-h-[120px]" />
                            <Button disabled={serviceSaving} onClick={() => saveGenericService(serviceModal, serviceNote || genericServiceName)} className="w-full bg-violet-600 text-white font-black rounded-xl h-11">{serviceSaving ? "Saving..." : `Order ${serviceModal}`}</Button>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="m-4 rounded-3xl border-2 border-violet-300 shadow-lg overflow-hidden">
                    <div className="bg-gradient-to-r from-violet-600 via-fuchsia-500 to-amber-400 p-3 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2 text-white"><HeartPulse className="w-6 h-6" /><div><p className="font-black text-base leading-none">PATIENT VITALS - FROM NURSING STATION ONLY</p><p className="text-[11px] font-bold opacity-90">{pat.full_name} - {patMRN} - {patHmo} - {vitalsFromNursing ? `Taken by Nurse - ${vitalsAt}` : "No vitals from Nursing yet - send patient to Nurse"}</p></div></div>
                      <div className="flex gap-2">
                        <Button size="sm" onClick={toggleVoice} className={`${listening ? "bg-red-600 animate-pulse text-white" : "bg-white text-violet-700"} font-black rounded-xl h-9 px-4`}><Mic className="w-4 h-4 mr-1" />{listening ? "Listening... Stop" : "Voice Fill"}</Button>
                        <Button size="sm" onClick={runAiSuggest} disabled={aiLoading} className="bg-slate-900 text-white font-black rounded-xl h-9 px-4"><Sparkles className="w-4 h-4 mr-1" />AI Assist</Button>
                      </div>
                    </div>
                    <div className="p-4 bg-gradient-to-br from-violet-50 via-pink-50 to-amber-50">
                      {!vitalsFromNursing ? <p className="text-[12px] font-bold text-amber-700 bg-amber-100 rounded-xl p-3">No vitals from Nursing Station yet for this visit. Doctor cannot type vitals - Nurse must take them.</p> : (
                        <div className="grid grid-cols-2 md:grid-cols-7 gap-3">
                          {[{ k: "bp", label: "BP", color: "bg-red-100 border-red-300 text-red-800", ph: "120/80" }, { k: "temp", label: "Temp C", color: "bg-orange-100 border-orange-300 text-orange-800", ph: "37.0" }, { k: "pulse", label: "Pulse", color: "bg-pink-100 border-pink-300 text-pink-800", ph: "72" }, { k: "spo2", label: "SpO2 %", color: "bg-sky-100 border-sky-300 text-sky-800", ph: "98" }, { k: "weight", label: "Weight kg", color: "bg-emerald-100 border-emerald-300 text-emerald-800", ph: "70" }, { k: "height", label: "Height cm", color: "bg-teal-100 border-teal-300 text-teal-800", ph: "170" }, { k: "resp", label: "Resp Rate", color: "bg-indigo-100 border-indigo-300 text-indigo-800", ph: "16" }].map((f: any) => (
                            <div key={f.k} className={`rounded-2xl border-2 ${f.color} p-3`}><Label className="font-black text-[11px]">{f.label}</Label><Input value={(vitalsForm as any)[f.k]} readOnly disabled placeholder={f.ph} className="h-10 mt-1 bg-white font-black text-center rounded-xl opacity-100" /></div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {(sentRxList.length > 0 || sentDiagList.length > 0) && (
                    <div className="mx-4 mb-4 p-3 rounded-2xl border-2 border-amber-300 bg-amber-50">
                      <p className="font-black text-[13px] text-amber-900 flex items-center gap-2"><Send className="w-4 h-4" /> SENT - Saved as SENT until consultation finished ({sentRxList.length + sentDiagList.length}) {consultationFinished && <Badge className="bg-emerald-600 text-white"><Lock className="w-3 h-3 mr-1" /> FINISHED</Badge>}</p>
                      <div className="mt-2 space-y-1.5">
                        {sentRxList.map((r: any) => (<div key={r.id} className="bg-white rounded-lg border p-2 flex justify-between text-[12px]"><span><b>{r.medication}</b> - {r.dosage} {r.frequency} - Dx: {r.diagnosis || currentDiagText() || "-"}</span><Badge className="bg-amber-500 text-white font-black">{(r.status || "SENT").toUpperCase()}</Badge></div>))}
                        {sentDiagList.map((d: any) => (<div key={d.id} className="bg-white rounded-lg border p-2 flex justify-between text-[12px]"><span><b>{(d.tests || []).join(", ") || d.test_name || d.scan_type || d.order_kind}</b> - {d.order_kind} - Dx: {d.diagnosis || currentDiagText() || "-"}</span><Badge className="bg-sky-600 text-white font-black">{(d.status || "SENT").toUpperCase()}</Badge></div>))}
                      </div>
                    </div>
                  )}

                  {selected.is_online_booking && (
                    <div className="p-4 bg-green-50 border-b border-green-200 flex flex-wrap justify-between gap-2 items-center">
                      <div><p className="font-black text-[13px] text-green-800 flex items-center gap-2"><Video className="w-4 h-4" /> {selected.is_online_consult ? "ONLINE / VIRTUAL CONSULTATION" : "HOSPITAL VISIT (Booked Online)"} - PAID - {selected.patient?.full_name}</p><p className="text-[11px] text-green-700 mt-1">Payment Ref: {selected.payment_ref || selected.online_booking?.payment_ref || "-"} - Amount Paid: N{Number(selected.amount_paid || selected.online_booking?.amount_paid || 0).toLocaleString()} - Date: {selected.appointment_date ? new Date(selected.appointment_date).toLocaleDateString() : ""} {selected.appointment_time || ""}</p></div>
                      <div className="flex gap-1.5"><Button size="sm" className="rounded-full bg-green-600 text-white h-8 text-[11px] font-black"><PhoneCall className="w-3.5 h-3.5 mr-1" /> Call Patient</Button><Button size="sm" className="rounded-full bg-[#0056D2] text-white h-8 text-[11px] font-black"><Video className="w-3.5 h-3.5 mr-1" /> Start Video</Button></div>
                    </div>
                  )}

                  {(prevDiagnoses.length > 0 || prevOrders.length > 0) && (
                    <div className="p-4 bg-blue-50 border-b border-blue-100 space-y-3">
                      {prevDiagnoses.length > 0 && (<div className="bg-white rounded-xl border border-blue-200 p-3"><p className="text-[11px] font-black text-blue-800">Previous Diagnosis:</p><div className="flex flex-wrap gap-1.5 mt-1.5">{prevDiagnoses.map((d: any, i: number) => (<Badge key={i} className="bg-[#0056D2] text-white text-[11px]">{d.icd10_code} {d.diagnosis_name || d.description} - {new Date(d.created_at).toLocaleDateString()}</Badge>))}</div></div>)}
                      {prevOrders.length > 0 && (
                        <div className="bg-white rounded-xl border p-3 space-y-2">
                          <p className="text-[11px] font-black">Previous Tests + Results:</p>
                          {prevOrders.map((o: any, i: number) => {
                            const isReady = ["completed", "result_ready", "ready", "result_published", "published", "verified"].includes(String(o.status || "").toLowerCase());
                            return (
                              <div key={o.id || i} className={`rounded-lg border p-2.5 text-[12px] ${isReady ? "border-green-300 bg-green-50" : "border-slate-200 bg-slate-50"}`}>
                                <div className="flex justify-between gap-2"><p className="font-bold">{(o.tests || []).join(", ") || o.test_name || o.scan_type || o.order_kind} <span className="font-normal text-slate-500">- {o.order_kind} - {o.status}</span></p>{isReady ? <span className="bg-green-600 text-white text-[10px] px-2 py-0.5 rounded-full shrink-0">RESULT READY</span> : <span className="bg-amber-100 text-amber-800 text-[10px] px-2 py-0.5 rounded-full shrink-0">Awaiting Result</span>}</div>
                                {o.result_notes ? <LabResultClean result_notes={o.result_notes} /> : <p className="text-[11px] text-slate-500 mt-1">No result yet - lab / radiology has not published back.</p>}
                                {o.image_url && <a href={o.image_url} target="_blank" rel="noreferrer" className="text-[11px] text-[#0056D2] font-bold underline">View Scan Image</a>}
                              </div>
                            );
                          })}
                        </div>
                      )}
                      {prevNotes.length > 0 && (<div className="bg-white rounded-xl border p-3"><p className="text-[11px] font-black">Previous Note:</p><p className="text-[11px] text-slate-600 mt-1 whitespace-pre-wrap">{prevNotes[0].assessment || prevNotes[0].diagnosis || ""}</p>{prevNotes[0].plan && <p className="text-[11px] mt-1"><b>Plan:</b> {prevNotes[0].plan}</p>}</div>)}
                    </div>
                  )}

                  <div className="p-4 space-y-2 border-b bg-blue-50/30 border-blue-100">
                    <Label className="text-[11px] font-black flex items-center gap-2"><ClipboardList className="w-4 h-4 text-[#0056D2]" /> Diagnosis - WHO ICD-10 {icdLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}</Label>
                    <div className="relative"><Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><Input value={icdSearch} onFocus={() => setVoiceField("icd")} onChange={(e) => searchICD(e.target.value)} placeholder="Search WHO ICD-10 - e.g. Typhoid A01.0, Malaria B54 - click here then Voice Fill" className="pl-10 h-10 text-sm rounded-xl bg-white border-blue-200 border-2 shadow-sm" /></div>
                    {icdResults.length > 0 && (
                      <div className="border-2 border-blue-200 rounded-xl max-h-[240px] overflow-auto bg-white shadow-xl text-sm">
                        <div className="p-2 bg-blue-50 text-[11px] font-black text-[#0056D2] border-b sticky top-0">{icdResults.length} WHO results</div>
                        {icdResults.map((icd: any) => (<div key={icd.code} className="p-3 hover:bg-blue-50 flex justify-between border-b cursor-pointer group" onClick={() => { if (!diagnoses.find((d) => d.code === icd.code)) setDiagnoses([...diagnoses, icd]); setIcdSearch(""); setIcdResults([]); }}><span className="font-medium"><b className="text-[#0056D2]">{icd.code}</b> {icd.description}</span><Plus className="w-4 h-4 text-blue-600" /></div>))}
                      </div>
                    )}
                    <div className="flex flex-wrap gap-2 pt-1">
                      {diagnoses.map((d, i) => (<Badge key={i} className="bg-[#0056D2] text-white text-[11px] gap-1.5 pr-1 py-1 px-2.5 rounded-full">{d.code} {d.description} <Button size="icon" variant="ghost" className="h-4 w-4 rounded-full hover:bg-white/20" onClick={() => setDiagnoses(diagnoses.filter((_, idx) => idx !== i))}><X className="w-3 h-3" /></Button></Badge>))}
                      {diagnoses.length === 0 && <span className="text-[11px] text-slate-500 italic py-1">Type to search WHO ICD-10</span>}
                    </div>
                  </div>

                  <div className="p-4 space-y-4">
                    <div className="grid md:grid-cols-12 gap-3">
                      <div className="md:col-span-7"><Label className="text-[10px] font-bold uppercase text-slate-600">Chief Complaint * - Click here then Voice Fill</Label><Textarea value={chiefComplaint} onFocus={() => setVoiceField("chiefComplaint")} onChange={(e) => setChiefComplaint(e.target.value)} placeholder="e.g. Fever, headache... - click here then press Voice Fill in vitals box" className="min-h-[80px] text-[12px] mt-1 bg-slate-50 border-slate-200 rounded-xl" /></div>
                      <div className="md:col-span-5 grid grid-cols-2 gap-3">
                        <div className="space-y-2"><Label className="text-[10px] font-bold uppercase text-slate-600">Duration</Label><Input value={duration} onChange={(e) => setDuration(e.target.value)} placeholder="e.g. 3 days" className="h-9 text-xs rounded-lg bg-slate-50" /><Label className="text-[10px] font-bold uppercase text-slate-600">Onset</Label><Select value={onset} onValueChange={setOnset}><SelectTrigger className="h-8 text-xs rounded-lg bg-slate-50"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Acute">Acute</SelectItem><SelectItem value="Chronic">Chronic</SelectItem><SelectItem value="Recurrent">Recurrent</SelectItem><SelectItem value="Sudden">Sudden</SelectItem></SelectContent></Select></div>
                        <div className="space-y-2"><Label className="text-[10px] font-bold uppercase text-slate-600">Severity</Label><Select value={severity} onValueChange={setSeverity}><SelectTrigger className="h-9 text-xs rounded-lg bg-slate-50"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Mild">Mild</SelectItem><SelectItem value="Moderate">Moderate</SelectItem><SelectItem value="Severe">Severe</SelectItem><SelectItem value="Critical">Critical</SelectItem></SelectContent></Select><Label className="text-[10px] font-bold uppercase text-slate-600">Symptoms</Label><div className="flex flex-wrap gap-1">{["Fever", "Cough", "Vomiting", "Diarrhea", "Chest pain", "Headache", "Fatigue", "Dizziness"].map((s) => (<Badge key={s} variant="outline" onClick={() => toggleSymptom(s)} className={`text-[9px] cursor-pointer px-2 py-0.5 rounded-full ${symptoms.includes(s) ? "bg-blue-600 text-white border-blue-600" : "hover:bg-slate-100"}`}>{s} {symptoms.includes(s) ? "Yes" : "+"}</Badge>))}</div></div>
                      </div>
                    </div>
                    <div className="grid md:grid-cols-3 gap-3">
                      <div className="rounded-xl border p-3 bg-slate-50/50"><Label className="text-[10px] font-black uppercase">History and Symptoms - Click then Voice Fill</Label><Textarea value={historyText} onFocus={() => setVoiceField("history")} onChange={(e) => setHistoryText(e.target.value)} placeholder="HPI, PMH, Allergies... - click then Voice Fill" className="min-h-[110px] text-[11px] mt-2 bg-white rounded-lg" /></div>
                      <div className="rounded-xl border p-3 bg-white"><Label className="text-[10px] font-black uppercase">Physical Examination - Click then Voice Fill</Label><Textarea value={examText} onFocus={() => setVoiceField("exam")} onChange={(e) => setExamText(e.target.value)} placeholder="O/E: Chest clear... - click then Voice Fill" className="min-h-[110px] text-[11px] mt-2 bg-slate-50 rounded-lg" /><div className="grid grid-cols-3 gap-1 mt-2"><Input placeholder="BP" className="h-7 text-[10px]" readOnly value={vitalsForm.bp || ""} /><Input placeholder="Temp" className="h-7 text-[10px]" readOnly value={vitalsForm.temp || ""} /><Input placeholder="Pulse" className="h-7 text-[10px]" readOnly value={vitalsForm.pulse || ""} /></div></div>
                      <div className="rounded-xl border border-blue-100 p-3 bg-blue-50"><Label className="text-[10px] font-black uppercase">Additional Diagnosis / Plan - Click then Voice Fill</Label><Textarea value={addDiagText} onFocus={() => setVoiceField("addDiag")} onChange={(e) => setAddDiagText(e.target.value)} placeholder="Additional impression..." className="min-h-[60px] text-[11px] mt-2 bg-white rounded-lg" /><Textarea value={planText} onFocus={() => setVoiceField("plan")} onChange={(e) => setPlanText(e.target.value)} placeholder="Plan..." className="min-h-[50px] text-[11px] mt-2 bg-white rounded-lg" /><Textarea value={followupText} onFocus={() => setVoiceField("followup")} onChange={(e) => setFollowupText(e.target.value)} placeholder="Follow-up..." className="min-h-[40px] text-[11px] mt-2 bg-white rounded-lg" /></div>
                    </div>
                  </div>

                  <div className="p-4 border-t bg-white space-y-3">
                    <div className="flex flex-wrap justify-between items-center gap-2">
                      <Label className="text-[11px] font-black flex items-center gap-2"><Pill className="w-4 h-4 text-[#0056D2]" /> Prescriptions - {aiRxEnabled ? "AI Prescription" : "Manual Prescription"}</Label>
                      <div className="flex items-center gap-2"><span className="text-[11px] font-bold">Manual</span><button onClick={() => { setAiRxEnabled(!aiRxEnabled); if (aiRxEnabled) { setAiSuggestions([]); } }} className={`px-3 py-1 rounded-full text-[11px] font-black ${aiRxEnabled ? "bg-violet-600 text-white" : "bg-slate-200 text-slate-600"}`}>{aiRxEnabled ? "AI ON" : "AI OFF"}</button><span className="text-[11px] font-bold">AI</span>{aiRxEnabled && <Button size="sm" className="rounded-full h-8 text-[11px] bg-violet-600" disabled={aiRxLoading} onClick={runAiPrescription}>{aiRxLoading ? "Thinking..." : "Suggest with AI"}</Button>}</div>
                    </div>
                    {!aiRxEnabled && (
                      <>
                        <div className="relative"><Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><Input value={drugSearch} onChange={(e) => searchDrugs(e.target.value)} placeholder={`Search drug - ${getTariff().displayType} tariff`} className="pl-10 h-10 text-sm rounded-xl bg-slate-50 border-slate-200" /></div>
                        {drugResults.length > 0 && <div className="border rounded-xl max-h-[220px] overflow-auto bg-white shadow text-sm">{drugResults.map((d: any, i: number) => (<div key={i} className="p-2.5 hover:bg-blue-50 flex justify-between border-b cursor-pointer" onClick={() => addPrescriptionRow(d)}><span><b>{d.name}</b> <span className="text-[10px] text-slate-400">{d.code} - {d.source}</span></span><Plus className="w-4 h-4 text-blue-600" /></div>))}</div>}
                      </>
                    )}
                    {aiRxEnabled && aiSuggestions.length > 0 && (
                      <div className="rounded-xl border border-violet-200 overflow-hidden">
                        <div className="flex justify-between items-center bg-violet-50 px-3 py-2"><p className="text-[11px] font-black text-violet-800">{aiSuggestions.length} suggestion(s) - tap Add</p><Button size="sm" className="h-7 text-[11px] bg-violet-600" onClick={addAllAi}>Add All</Button></div>
                        {aiWarning && <p className="px-3 py-1.5 text-[11px] text-amber-700 bg-amber-50">{aiWarning}</p>}
                        <div className="overflow-x-auto">
                          <table className="w-full text-[11px]">
                            <thead className="bg-slate-50"><tr><th className="text-left p-2">Drug</th><th className="text-left p-2">Dose</th><th className="text-left p-2">Freq</th><th className="text-left p-2">Days</th><th className="text-left p-2">Total</th><th className="text-left p-2">Type</th><th className="text-left p-2"></th></tr></thead>
                            <tbody>{aiSuggestions.map((s, i) => (<tr key={i} className="border-t"><td className="p-2 font-bold">{s.drug}<p className="font-normal text-slate-500 text-[10px]">{s.reason}</p></td><td className="p-2">{s.dose}</td><td className="p-2">{s.freq}</td><td className="p-2">{s.days}</td><td className="p-2">{s.total}</td><td className="p-2">{s.route}</td><td className="p-2"><Button size="sm" className="h-7 text-[11px] bg-violet-600" onClick={() => addAiDrug(s)}>Add</Button></td></tr>))}</tbody>
                          </table>
                        </div>
                      </div>
                    )}
                    <div className="rounded-xl border overflow-hidden">
                      <p className="bg-slate-50 px-3 py-2 text-[11px] font-black">Selected Prescriptions ({prescriptionRows.length}) - Syrups / Suspensions = Total 1</p>
                      {prescriptionRows.length === 0 ? <p className="p-3 text-[12px] text-slate-500">No drugs selected yet.</p> : (
                        <div className="overflow-x-auto">
                          <table className="w-full text-[11px]">
                            <thead className="bg-slate-50"><tr><th className="text-left p-2">Drug Code</th><th className="text-left p-2">Drug Description</th><th className="text-left p-2">Type</th><th className="text-left p-2">Qty Once</th><th className="text-left p-2">Time Freq</th><th className="text-left p-2">Freq Period</th><th className="text-left p-2">Presc Period (days)</th><th className="text-left p-2">Total Qty</th><th className="text-left p-2"></th></tr></thead>
                            <tbody>
                              {prescriptionRows.map((row) => (
                                <tr key={row.id} className="border-t align-top">
                                  <td className="p-1.5 font-mono">{row.drug_code}</td>
                                  <td className="p-1.5 font-bold min-w-[140px]">{row.drug_description}</td>
                                  <td className="p-1.5"><RouteSelectOrCustom value={row.route} onChange={(v) => updateRow(row.id, "route", v)} /></td>
                                  <td className="p-1.5"><select value={row.qty_once} onChange={(e) => updateRow(row.id, "qty_once", e.target.value)} className="h-8 w-[70px] border rounded-md bg-white px-1 text-[11px]"><option value="">Qty</option>{QTY_ONCE_OPTIONS.map((o) => (<option key={o} value={o}>{o}</option>))}</select><Input value={row.qty_once} onChange={(e) => updateRow(row.id, "qty_once", e.target.value)} className="h-8 w-[70px] mt-1 text-[11px]" placeholder="Type qty" /></td>
                                  <td className="p-1.5"><select value={row.time_freq} onChange={(e) => updateRow(row.id, "time_freq", e.target.value)} className="h-8 w-[70px] border rounded-md bg-white px-1 text-[11px]">{TIME_FREQ_OPTIONS.map((o) => (<option key={o} value={o}>{o}</option>))}</select></td>
                                  <td className="p-1.5"><select value={row.freq_period} onChange={(e) => updateRow(row.id, "freq_period", e.target.value)} className="h-8 w-[70px] border rounded-md bg-white px-1 text-[11px]">{FREQ_PERIOD_OPTIONS.map((o) => (<option key={o} value={o}>{o}</option>))}</select></td>
                                  <td className="p-1.5"><select value={row.presc_period} onChange={(e) => updateRow(row.id, "presc_period", e.target.value)} className="h-8 w-[70px] border rounded-md bg-white px-1 text-[11px]">{PRESC_PERIOD_OPTIONS.map((o) => (<option key={o} value={o}>{o}</option>))}</select></td>
                                  <td className="p-1.5"><Input value={row.total_qty} onChange={(e) => updateRow(row.id, "total_qty", e.target.value)} className="h-8 w-[70px] font-black text-[11px]" /><span className="text-[10px] text-slate-400">{isSyrupLike(row.drug_description, row.route) ? "Syrup = 1" : ""}</span></td>
                                  <td className="p-1.5"><Button size="icon" variant="ghost" className="h-7 w-7 text-red-500" onClick={() => setPrescriptionRows(prescriptionRows.filter((r) => r.id !== row.id))}><Trash2 className="w-3.5 h-3.5" /></Button></td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2"><Button className="flex-1 rounded-full bg-[#0056D2] h-10 text-xs font-black text-white" disabled={savingRx || !prescriptionRows.length} onClick={sendPrescriptionsToPharmacy}>{savingRx ? "Sending..." : `Send ${prescriptionRows.length} Drug(s) to Pharmacy`}</Button></div>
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
                    <div className="relative"><Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><Input value={procedureSearch} onChange={(e) => searchProcedures(e.target.value)} placeholder={`Search procedure - ${getTariff().displayType} e.g. Wound dressing...`} className="pl-10 h-10 text-sm rounded-xl bg-slate-50" /></div>
                    {procedureResults.length > 0 && <div className="border rounded-xl max-h-[220px] overflow-auto bg-white shadow text-sm">{procedureResults.map((d: any, i: number) => (<div key={i} className="p-2.5 hover:bg-blue-50 flex justify-between border-b cursor-pointer" onClick={() => { if (!procedures.find((x: any) => x.name === d.name)) setProcedures([...procedures, d]); setProcedureSearch(""); setProcedureResults([]); toast.success(`${d.name} added`); }}><span><b>{d.name}</b> <span className="text-[10px] text-slate-400">{d.code} - {d.source}</span></span><Plus className="w-4 h-4 text-blue-600" /></div>))}</div>}
                    {procedureResults.length === 0 && procedureSearch.trim().length > 1 && <p className="text-[11px] text-slate-400">No procedure found for "{procedureSearch}" - try shorter word.</p>}
                    <div className="flex flex-wrap gap-2">{procedures.map((l: any, i: number) => (<Badge key={i} className="bg-violet-600 text-white gap-1">{l.name} <X className="w-3 h-3 cursor-pointer" onClick={() => setProcedures(procedures.filter((_, idx) => idx !== i))} /></Badge>))}{procedures.length === 0 && <span className="text-[11px] text-slate-400 italic">No procedure selected yet.</span>}</div>
                    {procedures.length > 0 && <Button size="sm" className="rounded-full bg-violet-600 h-9 text-xs font-black text-white" disabled={sendingDiag === "procedure"} onClick={sendProceduresNow}>{sendingDiag === "procedure" ? "Sending..." : `Send ${procedures.length} Procedure(s)`}</Button>}
                  </div>

                  <div className="p-4 border-t bg-white space-y-2">
                    <Label className="text-[11px] font-black">Clinical Notes - Click here then Voice Fill</Label>
                    <Textarea value={note} onFocus={() => setVoiceField("note")} onChange={(e) => setNote(e.target.value)} placeholder="Click here, then press Voice Fill in the vitals box to dictate..." className="min-h-[80px] text-[12px] bg-slate-50 rounded-xl" />
                  </div>

                  <div className="p-4 border-t bg-gradient-to-r from-emerald-50 via-blue-50 to-violet-50 flex flex-col md:flex-row gap-2 justify-end items-center">
                    <Button className="rounded-full bg-gradient-to-r from-emerald-500 via-blue-600 to-violet-600 hover:from-emerald-600 hover:via-blue-700 hover:to-violet-700 text-white h-12 px-8 text-[15px] font-black w-full md:w-auto shadow-xl shadow-blue-500/30 border-2 border-white ring-2 ring-emerald-300" disabled={saving} onClick={finishConsultation}>{saving ? "Saving..." : "Finish Consultation"}</Button>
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
