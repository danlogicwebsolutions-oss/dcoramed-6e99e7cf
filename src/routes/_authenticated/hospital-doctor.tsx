import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useHospital } from "@/hooks/use-hospital";
import StaffSessionBanner from "@/components/StaffSessionBanner";
import { toast } from "sonner";
import {
  Activity, AlertTriangle, BarChart3, Bell, CheckCircle2, ClipboardList,
  Clock, FileText, FlaskConical, History, Loader2, Pill, Plus,
  RefreshCw, Search, Send, Settings, ShieldCheck, Star, Stethoscope, X, Sparkles, Baby, Users, Building2, Globe,
} from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/_authenticated/hospital-doctor")({
  component: HospitalDoctor,
});

type Any = any;
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const DOSE_AMOUNTS = ["250", "500", "1", "5", "10"];
const DOSE_UNITS = ["mg", "g", "ml", "capsule", "tablet", "ampoule", "vial"];
const FREQUENCIES = ["Once daily", "Twice daily", "Three times daily", "Every 6 hours", "Every 8 hours", "As needed"];
const DURATIONS = ["3 days", "5 days", "7 days", "10 days", "14 days", "30 days"];
const QUANTITY_OPTIONS = ["1", "2", "3", "5", "10", "14", "20", "30"];
const DIAGNOSIS_CATEGORIES = ["Infection", "Respiratory", "Cardiovascular", "Gastrointestinal", "Malaria / Fever", "Diabetes / Metabolic", "Paediatric", "Obstetric / Gynaecology", "Dermatology", "Neurology", "Orthopaedic / Injury", "Other"];
const ICD10_PRESETS: { code: string; name: string; category: string }[] = [
  { code: "B54", name: "Malaria, unspecified", category: "Malaria / Fever" },
  { code: "J06.9", name: "Acute upper respiratory infection", category: "Respiratory" },
  { code: "J02.9", name: "Acute pharyngitis", category: "Respiratory" },
  { code: "A09.9", name: "Gastroenteritis / Diarrhoea", category: "Gastrointestinal" },
  { code: "A01.0", name: "Typhoid fever", category: "Infection" },
  { code: "R50.9", name: "Fever, unspecified", category: "Malaria / Fever" },
  { code: "I10", name: "Hypertension", category: "Cardiovascular" },
  { code: "E11.9", name: "Type 2 Diabetes", category: "Diabetes / Metabolic" },
  { code: "J45.9", name: "Asthma", category: "Respiratory" },
  { code: "L30.9", name: "Dermatitis / Skin infection", category: "Dermatology" },
  { code: "M79.1", name: "Myalgia / Body pain", category: "Orthopaedic / Injury" },
  { code: "N39.0", name: "Urinary tract infection", category: "Infection" },
];

// --- AI KNOWLEDGE BASE (offline, optional, doctor must approve) ---
// Key = keyword in diagnosis / complaint. Each suggestion is NOT auto-prescribed.
const AI_RX_KB: Record<string, { meds: { medication: string; dosage: string; frequency: string; duration: string; quantity: string; route: string; reason: string }[]; warning: string }> = {
  malaria: { warning: "Confirm with malaria test. Do not give if allergic to artemisinin. Check pregnancy.", meds: [
    { medication: "Artemether / Lumefantrine", dosage: "80mg / 480mg", frequency: "Twice daily", duration: "3 days", quantity: "6", route: "oral", reason: "First-line for uncomplicated malaria" },
    { medication: "Paracetamol", dosage: "500mg", frequency: "Three times daily", duration: "3 days", quantity: "9", route: "oral", reason: "For fever / pain" },
  ]},
  fever: { warning: "Check temperature, malaria test, and cause of fever before antibiotics.", meds: [
    { medication: "Paracetamol", dosage: "500mg", frequency: "Three times daily", duration: "3 days", quantity: "9", route: "oral", reason: "Fever / pain relief" },
  ]},
  respiratory: { warning: "Check SpO2. Antibiotics only if bacterial signs.", meds: [
    { medication: "Amoxicillin", dosage: "500mg", frequency: "Three times daily", duration: "5 days", quantity: "15", route: "oral", reason: "Bacterial respiratory infection" },
    { medication: "Cetirizine", dosage: "10mg", frequency: "Once daily", duration: "5 days", quantity: "5", route: "oral", reason: "Allergic / catarrh symptoms" },
  ]},
  diarrhoea: { warning: "ORS first. Watch dehydration in children.", meds: [
    { medication: "Oral Rehydration Salts (ORS)", dosage: "1 sachet", frequency: "After each stool", duration: "3 days", quantity: "6", route: "oral", reason: "Rehydration" },
    { medication: "Zinc Sulphate", dosage: "20mg", frequency: "Once daily", duration: "10 days", quantity: "10", route: "oral", reason: "For diarrhoea in children/adults" },
  ]},
  typhoid: { warning: "Confirm with Widal / culture. Complete full course.", meds: [
    { medication: "Ciprofloxacin", dosage: "500mg", frequency: "Twice daily", duration: "7 days", quantity: "14", route: "oral", reason: "Typhoid fever" },
    { medication: "Paracetamol", dosage: "500mg", frequency: "Three times daily", duration: "5 days", quantity: "15", route: "oral", reason: "Fever / pain" },
  ]},
  hypertension: { warning: "Check BP twice. Do not stop abruptly. Monitor kidney / side effects.", meds: [
    { medication: "Amlodipine", dosage: "5mg", frequency: "Once daily", duration: "30 days", quantity: "30", route: "oral", reason: "Blood pressure control" },
  ]},
  diabetes: { warning: "Check blood sugar. Watch hypoglycaemia.", meds: [
    { medication: "Metformin", dosage: "500mg", frequency: "Twice daily", duration: "30 days", quantity: "60", route: "oral", reason: "Blood sugar control" },
  ]},
  asthma: { warning: "Check SpO2. Severe attack = emergency / nebuliser.", meds: [
    { medication: "Salbutamol Inhaler", dosage: "100mcg", frequency: "As needed", duration: "30 days", quantity: "1", route: "oral", reason: "Reliever for asthma" },
    { medication: "Prednisolone", dosage: "20mg", frequency: "Once daily", duration: "5 days", quantity: "5", route: "oral", reason: "Short course for exacerbation" },
  ]},
  uti: { warning: "Check pregnancy before fluoroquinolones. Drink fluids.", meds: [
    { medication: "Nitrofurantoin", dosage: "100mg", frequency: "Twice daily", duration: "5 days", quantity: "10", route: "oral", reason: "Urinary tract infection" },
  ]},
  skin: { warning: "Check allergy. Keep area clean.", meds: [
    { medication: "Cetirizine", dosage: "10mg", frequency: "Once daily", duration: "5 days", quantity: "5", route: "oral", reason: "Itching / allergy" },
    { medication: "Flucloxacillin", dosage: "500mg", frequency: "Three times daily", duration: "5 days", quantity: "15", route: "oral", reason: "Bacterial skin infection" },
  ]},
  pain: { warning: "Check cause of pain. Avoid NSAIDs if ulcer / kidney issue.", meds: [
    { medication: "Paracetamol", dosage: "500mg", frequency: "Three times daily", duration: "3 days", quantity: "9", route: "oral", reason: "Pain / fever" },
    { medication: "Ibuprofen", dosage: "400mg", frequency: "Three times daily", duration: "3 days", quantity: "9", route: "oral", reason: "Pain / inflammation" },
  ]},
};
function getAiSuggestions(text: string) {
  const t = String(text || "").toLowerCase();
  const hits: Any[] = [];
  if (t.includes("malaria")) hits.push(...AI_RX_KB.malaria.meds.map((m) => ({ ...m, warning: AI_RX_KB.malaria.warning, matched: "Malaria" })));
  if (t.includes("typhoid")) hits.push(...AI_RX_KB.typhoid.meds.map((m) => ({ ...m, warning: AI_RX_KB.typhoid.warning, matched: "Typhoid" })));
  if (t.includes("diarr") || t.includes("gastro") || t.includes("stool")) hits.push(...AI_RX_KB.diarrhoea.meds.map((m) => ({ ...m, warning: AI_RX_KB.diarrhoea.warning, matched: "Gastroenteritis" })));
  if (t.includes("cough") || t.includes("cold") || t.includes("catarrh") || t.includes("respiratory") || t.includes("throat") || t.includes("pharyng")) hits.push(...AI_RX_KB.respiratory.meds.map((m) => ({ ...m, warning: AI_RX_KB.respiratory.warning, matched: "Respiratory" })));
  if (t.includes("hypertension") || t.includes("high bp") || t.includes("blood pressure")) hits.push(...AI_RX_KB.hypertension.meds.map((m) => ({ ...m, warning: AI_RX_KB.hypertension.warning, matched: "Hypertension" })));
  if (t.includes("diabet") || t.includes("blood sugar")) hits.push(...AI_RX_KB.diabetes.meds.map((m) => ({ ...m, warning: AI_RX_KB.diabetes.warning, matched: "Diabetes" })));
  if (t.includes("asthma") || t.includes("wheeze")) hits.push(...AI_RX_KB.asthma.meds.map((m) => ({ ...m, warning: AI_RX_KB.asthma.warning, matched: "Asthma" })));
  if (t.includes("uti") || t.includes("urinary") || t.includes("urine")) hits.push(...AI_RX_KB.uti.meds.map((m) => ({ ...m, warning: AI_RX_KB.uti.warning, matched: "UTI" })));
  if (t.includes("skin") || t.includes("rash") || t.includes("dermat") || t.includes("itch")) hits.push(...AI_RX_KB.skin.meds.map((m) => ({ ...m, warning: AI_RX_KB.skin.warning, matched: "Skin" })));
  if (t.includes("pain") || t.includes("headache") || t.includes("myalgia") || t.includes("body pain")) hits.push(...AI_RX_KB.pain.meds.map((m) => ({ ...m, warning: AI_RX_KB.pain.warning, matched: "Pain" })));
  if (hits.length === 0 && (t.includes("fever") || t.includes("temperature"))) hits.push(...AI_RX_KB.fever.meds.map((m) => ({ ...m, warning: AI_RX_KB.fever.warning, matched: "Fever" })));
  // De-duplicate by medication
  const seen = new Set<string>(); return hits.filter((h) => { const k = h.medication.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; });
}
function initials(name?: string | null) {
  const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "—";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
function age(dob?: string | null) {
  if (!dob) return null;
  const b = new Date(dob); const n = new Date();
  let a = n.getFullYear() - b.getFullYear();
  const m = n.getMonth() - b.getMonth();
  if (m < 0 || (m === 0 && n.getDate() < b.getDate())) a--;
  return a;
}
function hhmm(iso?: string | null) {
  if (!iso) return "--:--";
  return new Date(iso).toLocaleTimeString("en-NG", { hour: "2-digit", minute: "2-digit", hour12: false });
}
function ageGroupOf(a: number | null) { if (a == null) return "unknown"; return a < 18 ? "child" : "adult"; }
function genderGroupOf(g?: string | null) { const s = String(g || "").toLowerCase(); if (s.startsWith("f")) return "female"; if (s.startsWith("m")) return "male"; return "other"; }
function calcStats(rows: Any[]) {
  const total = rows.length;
  const male = rows.filter((r) => r.gender_group === "male").length;
  const female = rows.filter((r) => r.gender_group === "female").length;
  const children = rows.filter((r) => r.age_group === "child").length;
  const boys = rows.filter((r) => r.age_group === "child" && r.gender_group === "male").length;
  const girls = rows.filter((r) => r.age_group === "child" && r.gender_group === "female").length;
  const adultMale = rows.filter((r) => r.age_group === "adult" && r.gender_group === "male").length;
  const adultFemale = rows.filter((r) => r.age_group === "adult" && r.gender_group === "female").length;
  const byDx: Record<string, number> = {};
  rows.forEach((r) => { const k = r.diagnosis_name || "Unknown"; byDx[k] = (byDx[k] || 0) + 1; });
  const top = Object.entries(byDx).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const pct = (n: number) => total ? Math.round((n / total) * 100) : 0;
  return { total, male, female, children, boys, girls, adultMale, adultFemale, top, pct };
}
function MedicationSearch({ value, onSelect }: { value: string; onSelect: (m: { drugName: string; genericName: string }) => void }) {
  return <input value={value} onChange={(e) => onSelect({ drugName: e.target.value, genericName: e.target.value })} placeholder="Type medicine name…" className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm outline-none" />;
}
function SelectOrCustom({ value, onChange, items, placeholder, ariaLabel, inputMode, className }: Any) {
  return (
    <div className={`flex gap-2 ${className ?? ""}`}>
      <select aria-label={ariaLabel} value={items.some((i: Any) => i.value === value) ? value : ""} onChange={(e) => onChange(e.target.value)} className="min-w-0 flex-1 rounded-md border border-border bg-background px-2 py-2 text-sm">
        <option value="">{placeholder}</option>
        {items.map((i: Any) => <option key={i.value} value={i.value}>{i.label}</option>)}
      </select>
      <input aria-label={ariaLabel} inputMode={inputMode} value={value} onChange={(e) => onChange(e.target.value)} placeholder="Custom" className="min-w-0 w-24 rounded-md border border-border bg-background px-2 py-2 text-sm" />
    </div>
  );
}
function QuickLabRequest({ hospitalId, encounterId, userId, onSent }: Any) {
  return <div id="quick-lab" className="rounded-2xl border border-border bg-card/80 shadow-sm min-w-0 overflow-hidden p-4"><p className="font-semibold uppercase tracking-wide text-sm">Lab Request</p><p className="text-xs text-muted-foreground mt-1">{encounterId ? "Send a lab order for the selected patient." : "Select a patient first."}</p><button onClick={() => { if (!encounterId) return toast.error("Select a patient first"); onSent?.(); toast.success("Lab request opened"); }} className="mt-3 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">New Lab Request</button></div>;
}

function HospitalDoctor() {
  const ctx = useHospital();
  const { user } = useAuth();
  const navigate = useNavigate();
  const hospitalId = ctx.hospital?.id ?? null;
  const db: Any = supabase;
  const [loading, setLoading] = useState(true);
  const [queue, setQueue] = useState<Any[]>([]);
  const [history, setHistory] = useState<Any[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [reviewOnly, setReviewOnly] = useState(false);
  const [now] = useState(new Date());
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [staff, setStaff] = useState<Any>(null);
  const [department, setDepartment] = useState("General Medicine");
  const [casesCount, setCasesCount] = useState(0);
  const [vital, setVital] = useState<Any>(null);
  const [labs, setLabs] = useState<Any[]>([]);
  const [rx, setRx] = useState<Any[]>([]);
  const [note, setNote] = useState("");
  const [noteId, setNoteId] = useState<string | null>(null);
  const [savingNote, setSavingNote] = useState(false);
  const [busy, setBusy] = useState(false);
  const [rxForm, setRxForm] = useState<Any>(null);
  const [nhisDrugs] = useState<Any[]>([]);
  const [showAllDrugs, setShowAllDrugs] = useState(false);
  // --- NEW: AI Prescription (optional) ---
  const [aiEnabled, setAiEnabled] = useState(false);
  const [aiInput, setAiInput] = useState("");
  const [aiSuggestions, setAiSuggestions] = useState<Any[]>([]);
  const [aiLoading, setAiLoading] = useState(false);
  // --- NEW: Diagnosis ---
  const [dxName, setDxName] = useState("");
  const [dxCode, setDxCode] = useState("");
  const [dxCategory, setDxCategory] = useState("Other");
  const [dxSeverity, setDxSeverity] = useState("moderate");
  const [dxNotes, setDxNotes] = useState("");
  const [dxSaving, setDxSaving] = useState(false);
  const [patientDx, setPatientDx] = useState<Any[]>([]);
  const [hospitalDx, setHospitalDx] = useState<Any[]>([]);
  const [allDx, setAllDx] = useState<Any[]>([]);
  const [statsTab, setStatsTab] = useState<"patient" | "hospital" | "dcoramed">("hospital");

  const selected = useMemo(() => queue.find((q) => q.id === selectedId) ?? history.find((h) => h.id === selectedId) ?? null, [queue, history, selectedId]);
  const loadAll = useCallback(async () => {
    if (!hospitalId) { setLoading(false); return; }
    setLoading(true);
    const { data } = await db.from("hospital_encounters").select("*, patient:hospital_patients(*)").eq("hospital_id", hospitalId).eq("status", "open").order("created_at", { ascending: true });
    const all = (data ?? []) as Any[];
    setQueue(all.filter((e) => ["doctor", "triage", "review"].includes(String(e.stage || ""))));
    setHistory(all); setCasesCount(all.length); setLoading(false);
  }, [hospitalId]);
  useEffect(() => { void loadAll(); }, [loadAll]);

  const loadDiagnoses = useCallback(async () => {
    if (!hospitalId) return;
    const [h, a] = await Promise.all([
      db.from("hospital_diagnoses").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(500),
      db.from("hospital_diagnoses").select("*").order("created_at", { ascending: false }).limit(1000),
    ]);
    setHospitalDx(h.data ?? []); setAllDx(a.data ?? []);
    if (selectedId) {
      const { data } = await db.from("hospital_diagnoses").select("*").eq("encounter_id", selectedId).order("created_at", { ascending: false });
      setPatientDx(data ?? []);
    }
  }, [hospitalId, selectedId]);
  useEffect(() => { void loadDiagnoses(); }, [loadDiagnoses]);

  const loadSelected = useCallback(async () => {
    if (!selectedId || !hospitalId) { setVital(null); setLabs([]); setRx([]); setNote(""); setNoteId(null); setPatientDx([]); return; }
    const [v, l, p, n, d] = await Promise.all([
      db.from("hospital_vitals").select("*").eq("hospital_id", hospitalId).eq("encounter_id", selectedId).order("created_at", { ascending: false }).limit(1).maybeSingle(),
      db.from("hospital_diagnostic_orders").select("id, order_kind, tests, status, result_notes, result_uploaded_at, created_at").eq("hospital_id", hospitalId).eq("encounter_id", selectedId).order("created_at", { ascending: false }).limit(5),
      db.from("hospital_prescriptions").select("id, medication, dosage, frequency, duration, quantity, route, status, created_at").eq("hospital_id", hospitalId).eq("encounter_id", selectedId).order("created_at", { ascending: false }),
      db.from("hospital_clinical_notes").select("id, plan, finalized_at").eq("hospital_id", hospitalId).eq("encounter_id", selectedId).is("finalized_at", null).order("created_at", { ascending: false }).limit(1).maybeSingle(),
      db.from("hospital_diagnoses").select("*").eq("encounter_id", selectedId).order("created_at", { ascending: false }),
    ]);
    setVital(v.data ?? null); setLabs(l.data ?? []); setRx(p.data ?? []); setNote(n.data?.plan ?? ""); setNoteId(n.data?.id ?? null); setPatientDx(d.data ?? []);
  }, [selectedId, hospitalId]);
  useEffect(() => { void loadSelected(); }, [loadSelected]);

  const saveNote = async (finalize: boolean) => {
    if (!selected || !hospitalId || !user) return toast.error("Select a patient from the queue first");
    if (!note.trim()) return toast.error("Write the consultation note first");
    setSavingNote(true);
    const payload: Any = { hospital_id: hospitalId, encounter_id: selected.id, author_user_id: user.id, presenting_complaint: selected.chief_complaint ?? null, plan: note.trim(), finalized_at: finalize ? new Date().toISOString() : null };
    const res = noteId ? await db.from("hospital_clinical_notes").update(payload).eq("id", noteId).select("id").single() : await db.from("hospital_clinical_notes").insert(payload).select("id").single();
    setSavingNote(false);
    if (res.error) return toast.error(res.error.message);
    if (finalize) { setNote(""); setNoteId(null); toast.success("Note added to the patient's chart"); } else { setNoteId(res.data.id); toast.success("Draft saved"); }
  };
  const buildRxItem = (form: Any): Any => { const dose = [String(form.doseValue ?? "").trim(), String(form.doseUnit ?? "").trim()].filter(Boolean).join(" "); return { ...form, dosage: form.dosage || dose || null }; };
  const addPrescription = async (item: Any, opts?: { ai?: boolean; aiDiagnosis?: string }) => {
    if (!selected || !hospitalId || !user) return toast.error("Select a patient first");
    if (!item.medication?.trim()) return toast.error("Enter the medicine name");
    setBusy(true);
    const _selPatient: any = selected.patient; const _payer = String(_selPatient?.payer_type || "").toLowerCase(); const _isInsurance = ["nhis", "hmo"].includes(_payer);
    if (_isInsurance && !showAllDrugs && rxForm?.medication) { const _ok = nhisDrugs.some((d: any) => d.name.toLowerCase() === String(rxForm.medication).toLowerCase() || String(rxForm.medication).toLowerCase().includes(d.name.toLowerCase())); if (!_ok) { setBusy(false); toast.error(`"${rxForm.medication}" is NOT on NHIS drug list.`); return; } }
    const { error } = await db.from("hospital_prescriptions").insert({ hospital_id: hospitalId, encounter_id: selected.id, prescribed_by: user.id, medication: item.medication.trim(), dosage: item.dosage || null, frequency: item.frequency || null, duration: item.duration || null, quantity: item.quantity ? Number(item.quantity) : null, route: item.route || "oral", ai_suggested: !!opts?.ai, ai_diagnosis: opts?.aiDiagnosis || null });
    setBusy(false); if (error) return toast.error(error.message); toast.success(opts?.ai ? "AI suggestion added (doctor approved)" : "Prescription added"); setRxForm(null); void loadSelected();
  };
  const runAiSuggest = () => {
    if (!selected) return toast.error("Select a patient first");
    const input = (aiInput || dxName || selected.chief_complaint || "").trim();
    if (!input) return toast.error("Type complaint / diagnosis first (e.g. Malaria, Cough, Diarrhoea)");
    setAiLoading(true);
    setTimeout(() => { const s = getAiSuggestions(input + " " + (selected.chief_complaint || "")); setAiSuggestions(s); setAiLoading(false); if (!s.length) toast.error("No AI suggestion for this — use manual prescription"); else toast.success(`${s.length} AI suggestion(s) — doctor must approve`); }, 400);
  };
  const useAiSuggestion = (s: Any) => { setRxForm({ route: s.route || "oral", medication: s.medication, dosage: s.dosage, frequency: s.frequency, duration: s.duration, quantity: s.quantity, generic: s.reason, doseValue: "", doseUnit: "mg", _ai: true, _aiDiagnosis: aiInput || dxName }); toast.success("Filled from AI — review and click Add"); };
  const renewRx = () => { const last = rx[0]; if (!last) return toast.error("No previous prescription to renew for this patient"); void addPrescription({ ...last }); };
  const interactionCheck = () => {
    if (!selected) return toast.error("Select a patient first");
    const allergies = String(selected.patient?.allergies ?? "").toLowerCase(); const meds = rx.map((r) => String(r.medication).toLowerCase());
    const allergyHits = allergies ? meds.filter((m) => allergies.split(/[,;\s]+/).some((a) => a.length > 2 && m.includes(a))) : []; const dupes = meds.filter((m, i) => meds.indexOf(m) !== i);
    if (allergyHits.length) toast.error(`Allergy warning: ${allergyHits.join(", ")}`); else if (dupes.length) toast.warning(`Duplicate medicine: ${[...new Set(dupes)].join(", ")}`); else toast.success(meds.length ? "No allergy or duplicate conflicts found" : "No medicines prescribed yet");
  };
  const sendToPharmacy = async () => { if (!selected) return toast.error("Select a patient first"); if (!rx.length) return toast.error("Add at least one prescription first"); setBusy(true); const { error } = await db.from("hospital_encounters").update({ stage: "pharmacy" }).eq("id", selected.id).eq("hospital_id", hospitalId); setBusy(false); if (error) return toast.error(error.message); toast.success("Sent to pharmacy"); void loadAll(); };
  const logout = async () => { await supabase.auth.signOut(); navigate({ to: "/auth" }); };

  // --- SAVE DIAGNOSIS — records for Patient + Hospital + Dcoramed ---
  const saveDiagnosis = async () => {
    if (!selected || !hospitalId || !user) return toast.error("Select a patient first");
    if (!dxName.trim()) return toast.error("Enter diagnosis name");
    setDxSaving(true);
    const pAge = age(selected.patient?.date_of_birth);
    const payload: Any = { hospital_id: hospitalId, hospital_patient_id: selected.hospital_patient_id ?? selected.patient?.id ?? null, encounter_id: selected.id, diagnosed_by: user.id, diagnosis_name: dxName.trim(), icd10_code: dxCode.trim() || null, category: dxCategory, severity: dxSeverity, notes: dxNotes.trim() || null, patient_age: pAge, patient_gender: selected.patient?.gender ?? null, age_group: ageGroupOf(pAge), gender_group: genderGroupOf(selected.patient?.gender), ai_assisted: aiEnabled };
    const { error } = await db.from("hospital_diagnoses").insert(payload);
    setDxSaving(false); if (error) return toast.error(error.message);
    toast.success(`Diagnosis saved — ${dxName} (${pAge != null ? pAge + "y, " : ""}${selected.patient?.gender || ""})`);
    setDxName(""); setDxCode(""); setDxNotes(""); void loadDiagnoses(); void loadSelected();
  };

  const weekly = useMemo(() => { const out: { day: string; all: number; mine: number }[] = []; for (let i = 6; i >= 0; i--) { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - i); const next = new Date(d); next.setDate(d.getDate() + 1); const inDay = history.filter((h) => { const t = new Date(h.created_at); return t >= d && t < next; }); out.push({ day: DAYS[d.getDay()], all: inDay.length, mine: staff?.id ? inDay.filter((h) => h.assigned_doctor_staff_id === staff.id).length : 0 }); } return out; }, [history, staff]);
  const outcomes = useMemo(() => { const total = history.length || 1; const completed = history.filter((h) => h.status !== "open" || h.stage === "completed").length; const review = history.filter((h) => h.status === "open" && h.stage === "review").length; const follow = Math.max(0, history.length - completed - review); return [{ name: "Completed", value: completed, pct: Math.round((completed / total) * 100), color: "var(--primary)" }, { name: "Pending Review", value: review, pct: Math.round((review / total) * 100), color: "var(--accent)" }, { name: "Follow-up", value: follow, pct: Math.round((follow / total) * 100), color: "var(--muted-foreground)" }]; }, [history]);
  const avgMinutes = useMemo(() => { const closed = history.filter((h) => h.closed_at); if (!closed.length) return null; const sum = closed.reduce((s, h) => s + (new Date(h.closed_at).getTime() - new Date(h.created_at).getTime()), 0); return Math.round(sum / closed.length / 60000); }, [history]);
  const reviewCount = queue.filter((q) => q.stage === "review").length;
  const criticalVital = vital && ((vital.spo != null && vital.spo < 92) || (vital.temperature_c != null && vital.temperature_c >= 38.5) || (vital.systolic_bp != null && vital.systolic_bp >= 180));
  const years = staff?.created_at ? Math.max(0, Math.floor((Date.now() - new Date(staff.created_at).getTime()) / (365.25 * 86400000))) : 0;
  const visible = queue.filter((q) => { if (reviewOnly && q.stage !== "review") return false; if (!search.trim()) return true; const s = search.toLowerCase(); return [q.patient?.full_name, q.patient?.mrn, q.chief_complaint, q.encounter_number].some((v) => String(v ?? "").toLowerCase().includes(s)); });
  const hospStats = useMemo(() => calcStats(hospitalDx), [hospitalDx]);
  const dcoramedStats = useMemo(() => calcStats(allDx), [allDx]);
  const patientStats = useMemo(() => calcStats(patientDx), [patientDx]);
  const shownStats = statsTab === "patient" ? patientStats : statsTab === "hospital" ? hospStats : dcoramedStats;

  if (ctx.loading || (loading && !queue.length && hospitalId)) return <div className="flex min-h-screen items-center justify-center bg-background"><Loader2 className="h-7 w-7 animate-spin text-primary" /></div>;
  if (!hospitalId) return <div className="flex min-h-screen items-center justify-center bg-background p-6 text-center text-muted-foreground">Your account isn't linked to a hospital yet. Ask your hospital administrator to add you as staff.</div>;
  if (!ctx.isOwner && ctx.jobRole !== "doctor" && ctx.jobRole !== "hospital_admin") return <div className="flex min-h-screen items-center justify-center bg-background p-6 text-center text-muted-foreground">The Doctor Workstation is only available to doctors and the hospital administrator.</div>;
  const p = selected?.patient;
  const doctorName = staff?.full_name || (user as Any)?.user_metadata?.full_name || user?.email || "Doctor";
  const card = "rounded-2xl border border-border bg-card/80 shadow-sm min-w-0 overflow-hidden";

  return (
    <div className="min-h-screen bg-muted overflow-x-hidden">
      <StaffSessionBanner />
      <div className="mx-auto w-full max-w-[1400px] px-2 sm:px-4 lg:px-6 py-3 sm:py-6">
        <div className="overflow-hidden rounded-3xl bg-background shadow-xl">
        <header className="flex flex-col gap-3 bg-gradient-to-r from-primary to-primary-bright px-4 py-4 text-primary-foreground sm:px-6 lg:flex-row lg:flex-wrap lg:items-center">
          <div className="flex min-w-0 items-center gap-3">
            {logoUrl ? <img src={logoUrl} alt={ctx.hospital?.name ?? "Hospital logo"} className="h-11 w-11 shrink-0 rounded-lg bg-card object-contain p-1" /> : <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary-foreground/15"><Stethoscope className="h-6 w-6 text-accent" /></div>}
            <span className="min-w-0 truncate text-xl font-semibold uppercase tracking-wide text-accent sm:text-2xl">{ctx.hospital?.name || "Hospital"}</span>
          </div>
          <div className="flex w-full min-w-0 flex-wrap items-center gap-3 lg:ml-auto lg:w-auto lg:flex-1 lg:justify-end">
            <label className="flex min-w-0 w-full max-w-sm flex-1 items-center gap-2 rounded-lg bg-accent/70 px-3 py-2 text-accent-foreground sm:min-w-[200px]"><Search className="h-4 w-4 shrink-0" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search patient, record, lab..." className="w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-accent-foreground/70" />{search && <button onClick={() => setSearch("")} aria-label="Clear search"><X className="h-4 w-4 shrink-0" /></button>}</label>
            <button onClick={() => { setReviewOnly(true); document.getElementById("doctor-queue")?.scrollIntoView({ behavior: "smooth" }); }} className="relative shrink-0" aria-label="Patients waiting for review"><Bell className="h-6 w-6 text-accent" />{reviewCount > 0 && <span className="absolute -right-1 -top-1 rounded-full bg-accent px-1.5 text-[10px] font-bold text-accent-foreground">{reviewCount}</span>}</button>
            <Link to="/workflow-guide" aria-label="Settings and guide" className="shrink-0"><Settings className="h-6 w-6 text-primary-foreground/90" /></Link>
            <span className="hidden items-center gap-1.5 border-l border-primary-foreground/30 pl-3 text-sm md:flex"><span className="h-2 w-2 shrink-0 rounded-full bg-accent" />Online • Secure</span>
            <button onClick={logout} className="shrink-0 rounded-lg border border-primary-foreground/50 px-4 py-1.5 text-sm font-semibold hover:bg-primary-foreground/10">Logout</button>
          </div>
        </header>

        {/* DIAGNOSIS STATS BAR — Hospital + Dcoramed + Patient */}
        <div className="px-3 sm:px-5 lg:px-6 pt-4">
          <section className={`${card} p-4`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 font-semibold uppercase tracking-wide text-sm"><BarChart3 className="h-5 w-5 text-primary" /> Diagnosis Statistics</h3>
              <div className="flex gap-1 rounded-full bg-muted p-1 text-xs font-semibold">
                <button onClick={() => setStatsTab("patient")} className={`rounded-full px-3 py-1 ${statsTab === "patient" ? "bg-primary text-primary-foreground" : ""}`}>This Patient</button>
                <button onClick={() => setStatsTab("hospital")} className={`rounded-full px-3 py-1 ${statsTab === "hospital" ? "bg-primary text-primary-foreground" : ""}`}>This Hospital</button>
                <button onClick={() => setStatsTab("dcoramed")} className={`rounded-full px-3 py-1 ${statsTab === "dcoramed" ? "bg-primary text-primary-foreground" : ""}`}>Dcoramed Total</button>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2 text-center">
              <div className="rounded-xl bg-muted/60 p-3"><p className="text-2xl font-bold">{shownStats.total}</p><p className="text-[11px] text-muted-foreground">Total Diagnoses</p></div>
              <div className="rounded-xl bg-blue-50 p-3"><p className="text-2xl font-bold text-blue-700">{shownStats.male}</p><p className="text-[11px] text-muted-foreground">Male • {shownStats.pct(shownStats.male)}%</p><p className="text-[10px]">Adult {shownStats.adultMale} • Boy {shownStats.boys}</p></div>
              <div className="rounded-xl bg-pink-50 p-3"><p className="text-2xl font-bold text-pink-700">{shownStats.female}</p><p className="text-[11px] text-muted-foreground">Female • {shownStats.pct(shownStats.female)}%</p><p className="text-[10px]">Adult {shownStats.adultFemale} • Girl {shownStats.girls}</p></div>
              <div className="rounded-xl bg-amber-50 p-3"><p className="text-2xl font-bold text-amber-700">{shownStats.children}</p><p className="text-[11px] text-muted-foreground">Children (&lt;18) • {shownStats.pct(shownStats.children)}%</p><p className="text-[10px]">Boys {shownStats.boys} • Girls {shownStats.girls}</p></div>
              <div className="rounded-xl bg-muted/60 p-3 col-span-2"><p className="text-xs font-semibold text-left">Top Diagnoses</p>{shownStats.top.length === 0 ? <p className="text-xs text-muted-foreground text-left mt-1">No diagnoses yet — save one below.</p> : <ul className="text-left text-xs mt-1 space-y-0.5">{shownStats.top.map(([n, c]) => <li key={n} className="flex justify-between gap-2"><span className="truncate">{n}</span><b>{c}</b></li>)}</ul>}</div>
            </div>
            <p className="mt-2 text-[11px] text-muted-foreground flex flex-wrap gap-3"><span className="flex items-center gap-1"><Users className="h-3 w-3" /> Hospital: {hospStats.total} diagnoses</span><span className="flex items-center gap-1"><Globe className="h-3 w-3" /> Dcoramed Total: {dcoramedStats.total} diagnoses</span><span className="flex items-center gap-1"><Baby className="h-3 w-3" /> Children are age &lt; 18, saved automatically from DOB</span></p>
          </section>
        </div>

        <div className="grid grid-cols-1 gap-4 p-3 sm:p-5 lg:p-6 xl:grid-cols-3 xl:gap-5 items-start">
          <div className="min-w-0 space-y-4 sm:space-y-5">
            <section className={`${card} relative p-5 sm:p-6 text-center`}>
              <span className="absolute left-0 top-0 rounded-br-xl bg-primary px-4 py-1 text-xs font-bold uppercase tracking-wide text-primary-foreground">Doctor Profile</span>
              <div className="mx-auto mt-4 flex h-28 w-28 sm:h-32 sm:w-32 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary-bright text-3xl sm:text-4xl font-bold text-primary-foreground ring-4 ring-accent/40">{initials(doctorName)}</div>
              <h2 className="mt-4 break-words text-xl sm:text-2xl font-semibold text-primary">Dr. {doctorName.replace(/^dr\.?\s*/i, "")}</h2>
              <p className="break-words text-sm text-muted-foreground">{department || "General Medicine"} • Staff No. {staff?.staff_code || "—"}</p>
              <div className="mt-4 grid grid-cols-3 divide-x divide-border text-left"><Stat icon={<Stethoscope className="h-6 w-6" />} label="Years:" value={`${years}${years ? "+" : ""}`} /><Stat icon={<ClipboardList className="h-6 w-6" />} label="Cases:" value={casesCount.toLocaleString()} /><Stat icon={<FileText className="h-6 w-6 text-accent" />} label="Today:" value={<span className="flex items-center gap-1">{queue.length}<Star className="h-4 w-4 fill-accent text-accent" /></span>} /></div>
              <Link to="/my-profile" className="mt-5 inline-block rounded-full bg-primary px-8 sm:px-10 py-2 font-semibold text-primary-foreground hover:bg-primary-bright">View Profile</Link>
            </section>
            <section className={`${card} p-4 sm:p-5`}>
              <div className="flex min-w-0 gap-3"><FileText className="mt-1 h-6 w-6 shrink-0 text-muted-foreground" /><div className="min-w-0"><h3 className="text-base sm:text-lg font-semibold uppercase tracking-wide">Patient Vitals</h3>{p ? <><p className="break-words text-sm">{p.full_name}{age(p.date_of_birth) != null ? `, ${age(p.date_of_birth)}${(p.gender || "")[0]?.toUpperCase() ?? ""}` : ""} • MRN #{p.mrn}</p><p className="text-xs text-muted-foreground">{selected?.stage === "review" ? "Doctor review" : "In Consultation"} • Vitals {vital ? <span className="text-primary">● Live</span> : "not recorded"}</p></> : <p className="text-sm text-muted-foreground">Select a patient from today's queue</p>}</div></div>
              <svg viewBox="0 0 400 60" className="my-3 h-14 w-full text-primary" preserveAspectRatio="none"><polyline fill="none" stroke="currentColor" strokeWidth="1.6" points="0,40 30,40 40,35 48,40 60,40 66,5 72,55 78,40 100,40 110,35 118,40 130,40 136,5 142,55 148,40 170,40 180,35 188,40 200,40 206,5 212,55 218,40 240,40 250,35 258,40 270,40 276,5 282,55 288,40 310,40 320,35 328,40 340,40 346,5 352,55 358,40 400,40" /></svg>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center"><Vital label="Heart Rate" value={vital?.pulse_bpm} unit="BPM" status={vital?.pulse_bpm ? (vital.pulse_bpm > 100 || vital.pulse_bpm < 60 ? "Check" : "Normal") : "—"} /><Vital label="Blood Pressure" value={vital?.systolic_bp ? `${vital.systolic_bp}/${vital.diastolic_bp ?? "–"}` : null} unit="mmHg" status={vital?.systolic_bp ? (vital.systolic_bp >= 140 ? "High" : "Stable") : "—"} /><Vital label="SpO2" value={vital?.spo} unit="%" status={vital?.spo ? (vital.spo < 94 ? "Low" : "Normal") : "—"} /><Vital label="Temperature" value={vital?.temperature_c} unit="°C" status={vital?.temperature_c ? (vital.temperature_c >= 37.5 ? "Fever" : "Normal") : "—"} /></div>
            </section>
            <section className={`${card} p-4 sm:p-5`}>
              <h3 className="flex min-w-0 items-center gap-3 text-base sm:text-lg font-semibold uppercase tracking-wide"><ClipboardList className="h-6 w-6 shrink-0 text-muted-foreground" /><span className="min-w-0 truncate">Consultation Notes</span></h3>
              <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={6} disabled={!selected} placeholder={selected ? "History, examination, assessment and plan…" : "Select a patient to write notes"} className="mt-3 w-full resize-none rounded-lg bg-transparent text-sm leading-relaxed outline-none placeholder:text-muted-foreground" />
              <div className="mt-3 grid grid-cols-2 gap-3"><button disabled={savingNote} onClick={() => saveNote(false)} className="rounded-lg border border-border py-2 font-medium hover:bg-muted disabled:opacity-50">Save Draft</button><button disabled={savingNote} onClick={() => saveNote(true)} className="rounded-lg bg-primary py-2 font-semibold text-primary-foreground hover:bg-primary-bright disabled:opacity-50">{savingNote ? "Saving…" : "Add Note"}</button></div>
            </section>
          </div>

          <div className="min-w-0 space-y-4 sm:space-y-5 xl:col-span-2">
            <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2 items-start">
              <section id="doctor-queue" className={`${card} p-4 sm:p-5`}>
                <div className="flex min-w-0 items-start gap-3"><Clock className="mt-0.5 h-6 w-6 shrink-0" /><div className="min-w-0 flex-1"><h3 className="text-base sm:text-lg font-semibold uppercase tracking-wide">Today's Patient Queue</h3><p className="break-words text-sm text-muted-foreground">{now.toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" })} • {queue.length} Patients • {now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</p></div><button onClick={() => void loadAll()} aria-label="Refresh queue" className="shrink-0"><RefreshCw className="h-4 w-4 text-muted-foreground" /></button></div>
                <div className="mt-4 max-h-[440px] overflow-y-auto overflow-x-hidden rounded-xl border border-border/60 bg-background/60">
                  {visible.length === 0 && <p className="p-8 text-center text-sm text-muted-foreground">{reviewOnly ? "No patients waiting for review" : "No patients waiting for the doctor"}</p>}
                  {visible.map((q) => { const isSel = q.id === selectedId; const badge = isSel ? "Now" : q.stage === "review" ? "Review" : "Waiting"; const fullName = String(q.patient?.full_name || "Patient").trim(); return (<button key={q.id} onClick={() => setSelectedId(q.id)} className={`grid w-full grid-cols-[42px_36px_minmax(0,1fr)_auto] items-center gap-2 border-b border-border/60 px-2 py-2.5 text-left last:border-0 hover:bg-muted/60 ${isSel ? "bg-muted/70" : ""}`}><span className="text-[11px] font-medium text-muted-foreground whitespace-nowrap">{hhmm(q.created_at)}</span><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-bold text-primary">{initials(q.patient?.full_name)}</span><span className="min-w-0 text-left"><span className="block truncate text-[13px] leading-[1.2] font-semibold" title={fullName}>{fullName}</span><span className="block truncate text-[11px] leading-[1.2] text-muted-foreground" title={q.chief_complaint || "No complaint recorded"}>{q.chief_complaint || "No complaint recorded"}</span><span className="block truncate text-[10px] leading-[1.2] text-muted-foreground">{q.stage === "review" ? "Results ready" : isSel ? "In Consultation" : "Checked In"}</span></span><span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ${isSel ? "bg-primary text-primary-foreground" : "border border-accent bg-accent/20 text-accent-foreground"}`}>{badge}</span></button>); })}
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-2 text-sm"><button onClick={() => setReviewOnly((v) => !v)} className="font-medium text-primary underline">{reviewOnly ? "Show all patients" : `${reviewCount} waiting for review`} →</button><button onClick={()=>window.location.href="/hospital-patients"} className="bg-[#0056D2] text-white px-3 py-1.5 rounded-full text-[11px] font-bold">👤 View Patient Profile →</button></div>
              </section>

              <div className="min-w-0 space-y-4 sm:space-y-5">
                <section className={`${card} p-4 sm:p-5`}>
                  <h3 className="flex min-w-0 items-center gap-3 text-base sm:text-lg font-semibold uppercase tracking-wide"><FlaskConical className="h-6 w-6 shrink-0" /><span className="min-w-0 truncate">Lab Results Preview</span></h3>
                  <div className="mt-3 space-y-3">{!selected && <p className="text-sm text-muted-foreground">Select a patient to see results.</p>}{selected && labs.length === 0 && <p className="text-sm text-muted-foreground">No lab or scan requests for this visit.</p>}{labs.slice(0, 3).map((l) => { const done = !!l.result_uploaded_at || l.status === "completed" || l.status === "reviewed"; const tests = Array.isArray(l.tests) ? l.tests.map((t: any) => (typeof t === "string" ? t : t?.name)).filter(Boolean).join(", ") : String(l.tests ?? l.order_kind); return (<div key={l.id} className="flex min-w-0 gap-3">{done ? <CheckCircle2 className="h-6 w-6 shrink-0 fill-primary text-primary-foreground" /> : <AlertTriangle className="h-6 w-6 shrink-0 text-accent" />}<div className="min-w-0"><p className="truncate font-medium">{tests || l.order_kind}</p><p className="truncate text-sm">{l.result_notes || (done ? "Result ready" : `Status: ${l.status}`)}</p><p className="break-words text-xs text-muted-foreground">{new Date(l.result_uploaded_at || l.created_at).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}</p></div></div>); })}</div>
                  <Link to="/hospital-patients" search={{ patient: selected?.hospital_patient_id ?? undefined, tab: "results" }} className="mt-4 block rounded-full bg-primary py-2 text-center font-semibold text-primary-foreground hover:bg-primary-bright">View Full Labs →</Link>
                </section>

                {/* ===== DIAGNOSIS (ICD-10) — records Patient + Hospital + Dcoramed ===== */}
                <section id="doctor-diagnosis" className={`${card} p-4 sm:p-5`}>
                  <h3 className="flex items-center gap-2 font-semibold uppercase tracking-wide"><FileText className="h-5 w-5" /> Diagnosis (ICD-10)</h3>
                  <p className="text-xs text-muted-foreground mt-1">{selected ? `For: ${selected.patient?.full_name} • ${age(selected.patient?.date_of_birth) ?? "?"}y • ${selected.patient?.gender || "—"} • ${age(selected.patient?.date_of_birth) != null && (age(selected.patient?.date_of_birth) || 0) < 18 ? "Child" : "Adult"}` : "Select a patient first"}</p>
                  <div className="mt-3 space-y-2">
                    <label className="text-xs font-medium text-muted-foreground">Quick pick</label>
                    <div className="flex flex-wrap gap-1">{ICD10_PRESETS.map((d) => <button key={d.code} type="button" onClick={() => { setDxName(d.name); setDxCode(d.code); setDxCategory(d.category); }} className={`rounded-full border px-2 py-1 text-[11px] ${dxCode === d.code ? "bg-primary text-primary-foreground border-primary" : "bg-background"}`}>{d.name} ({d.code})</button>)}</div>
                    <input value={dxName} onChange={(e) => setDxName(e.target.value)} placeholder="Diagnosis name e.g. Malaria" className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm" />
                    <div className="grid grid-cols-2 gap-2">
                      <input value={dxCode} onChange={(e) => setDxCode(e.target.value)} placeholder="ICD-10 e.g. B54" className="rounded-md border border-border bg-background px-3 py-2 text-sm" />
                      <select value={dxCategory} onChange={(e) => setDxCategory(e.target.value)} className="rounded-md border border-border bg-background px-2 py-2 text-sm">{DIAGNOSIS_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
                    </div>
                    <select value={dxSeverity} onChange={(e) => setDxSeverity(e.target.value)} className="w-full rounded-md border border-border bg-background px-2 py-2 text-sm"><option value="mild">Mild</option><option value="moderate">Moderate</option><option value="severe">Severe</option><option value="critical">Critical</option></select>
                    <textarea value={dxNotes} onChange={(e) => setDxNotes(e.target.value)} rows={2} placeholder="Diagnosis notes (optional)" className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm" />
                    <button disabled={dxSaving || !selected} onClick={() => void saveDiagnosis()} className="w-full rounded-lg bg-primary py-2 font-semibold text-primary-foreground disabled:opacity-50">{dxSaving ? "Saving…" : "Save Diagnosis"}</button>
                  </div>
                  <div className="mt-3 border-t border-border pt-2">
                    <p className="text-xs font-semibold">This Patient — Diagnoses ({patientDx.length})</p>
                    {patientDx.length === 0 ? <p className="text-xs text-muted-foreground mt-1">No diagnoses for this visit yet.</p> : <ul className="mt-1 space-y-1 text-xs">{patientDx.map((d) => <li key={d.id} className="flex justify-between gap-2 rounded bg-muted/50 px-2 py-1"><span className="truncate"><b>{d.diagnosis_name}</b> {d.icd10_code ? `(${d.icd10_code})` : ""} • {d.age_group} • {d.gender_group}</span><span className="shrink-0 text-muted-foreground">{new Date(d.created_at).toLocaleDateString()}</span></li>)}</ul>}
                  </div>
                </section>

                {/* ===== PRESCRIPTION + AI PRESCRIPTION (OPTIONAL) ===== */}
                <section className={`${card} p-4 sm:p-5`}>
                  <h3 className="flex min-w-0 items-center gap-3 text-base sm:text-lg font-semibold uppercase tracking-wide"><Pill className="h-6 w-6 shrink-0" /><span className="min-w-0 truncate">Prescription Quick Actions</span></h3>
                  <div className="mt-3 flex items-center justify-between gap-2 rounded-lg border border-purple-200 bg-purple-50 px-3 py-2">
                    <span className="flex items-center gap-2 text-sm font-semibold text-purple-900"><Sparkles className="h-4 w-4" /> AI Prescription <span className="text-[10px] font-normal bg-white rounded-full px-2 py-0.5 border">OPTIONAL</span></span>
                    <button onClick={() => { setAiEnabled(!aiEnabled); if (aiEnabled) { setAiSuggestions([]); } }} className={`rounded-full px-3 py-1 text-xs font-bold ${aiEnabled ? "bg-purple-600 text-white" : "bg-white border"}`}>{aiEnabled ? "ON" : "OFF"}</button>
                  </div>
                  {aiEnabled && (
                    <div className="mt-3 rounded-lg border border-purple-200 bg-purple-50/60 p-3 space-y-2">
                      <p className="text-[11px] text-purple-900">AI suggests — doctor must review and approve. Nothing auto-saves.</p>
                      <input value={aiInput} onChange={(e) => setAiInput(e.target.value)} placeholder={selected?.chief_complaint ? `e.g. ${selected.chief_complaint}` : "Type complaint / diagnosis e.g. Malaria, Cough, Diarrhoea"} className="w-full rounded-md border bg-white px-3 py-2 text-sm" />
                      <div className="flex gap-2"><button onClick={runAiSuggest} disabled={aiLoading} className="flex-1 rounded-lg bg-purple-600 py-2 text-sm font-semibold text-white disabled:opacity-50">{aiLoading ? "Thinking…" : "✨ Suggest with AI"}</button><button onClick={() => { setAiInput(dxName || ""); runAiSuggest(); }} className="rounded-lg border bg-white px-3 py-2 text-sm">Use Diagnosis</button></div>
                      {aiSuggestions.map((s, i) => (
                        <div key={i} className="rounded-lg border bg-white p-2 text-xs">
                          <p className="font-semibold">{s.medication} {s.dosage} <span className="font-normal text-muted-foreground">• {s.frequency} • {s.duration} • Qty {s.quantity}</span></p>
                          <p className="text-muted-foreground">{s.reason} • Matched: {s.matched}</p>
                          <p className="text-amber-700">⚠️ {s.warning}</p>
                          <button onClick={() => useAiSuggestion(s)} className="mt-1 rounded-full bg-purple-600 px-3 py-1 text-[11px] font-bold text-white">Use This Suggestion</button>
                        </div>
                      ))}
                      {aiSuggestions.length > 0 && <p className="text-[10px] text-muted-foreground">AI is a helper only. Doctor is responsible for final prescription. Check allergies, pregnancy, age, and dose for children.</p>}
                    </div>
                  )}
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
                      {rxForm._ai && <p className="rounded bg-purple-100 px-2 py-1 text-[11px] font-semibold text-purple-900">✨ Filled from AI suggestion for: {rxForm._aiDiagnosis || "—"} — review dose, then click Add</p>}
                      <div className="min-w-0"><label className="mb-1 block text-xs font-medium text-muted-foreground">Medication</label><MedicationSearch value={rxForm.medication ?? ""} onSelect={(m) => setRxForm({ ...rxForm, medication: m.drugName, generic: m.genericName })} />{rxForm.generic && <p className="mt-1 break-words text-[11px] text-muted-foreground">{rxForm.generic}</p>}</div>
                      <div className="grid min-w-0 gap-3">
                        <div className="min-w-0"><label className="mb-1 block text-xs font-medium text-muted-foreground">Dosage</label><div className="flex min-w-0 gap-2"><SelectOrCustom ariaLabel="Dose amount" inputMode="decimal" placeholder="Dose" className="min-w-0 flex-1" value={rxForm.doseValue ?? ""} onChange={(v: string) => setRxForm({ ...rxForm, doseValue: v.replace(/[^\d.]/g, "") })} items={DOSE_AMOUNTS.map((a) => ({ value: a, label: `${a} ${rxForm.doseUnit ?? "mg"}` }))} /><Select value={rxForm.doseUnit ?? "mg"} onValueChange={(v) => setRxForm({ ...rxForm, doseUnit: v })}><SelectTrigger aria-label="Dose unit" className="w-24 shrink-0"><SelectValue placeholder="Unit" /></SelectTrigger><SelectContent>{DOSE_UNITS.map((u) => <SelectItem key={u} value={u}>{u}</SelectItem>)}</SelectContent></Select></div></div>
                        <div><label className="mb-1 block text-xs font-medium text-muted-foreground">Frequency</label><SelectOrCustom ariaLabel="Frequency" placeholder="Select frequency" value={rxForm.frequency ?? ""} onChange={(v: string) => setRxForm({ ...rxForm, frequency: v })} items={FREQUENCIES.map((f) => ({ value: f, label: f }))} /></div>
                        <div><label className="mb-1 block text-xs font-medium text-muted-foreground">Duration</label><SelectOrCustom ariaLabel="Duration" placeholder="Select duration" value={rxForm.duration ?? ""} onChange={(v: string) => setRxForm({ ...rxForm, duration: v })} items={DURATIONS.map((d) => ({ value: d, label: d }))} /></div>
                        <div><label className="mb-1 block text-xs font-medium text-muted-foreground">Quantity</label><SelectOrCustom ariaLabel="Quantity" inputMode="numeric" placeholder="Select quantity" value={rxForm.quantity ?? ""} onChange={(v: string) => setRxForm({ ...rxForm, quantity: v.replace(/[^\d]/g, "") })} items={QUANTITY_OPTIONS.map((q) => ({ value: q, label: `${q} unit(s)` }))} /></div>
                        <div><label className="mb-1 block text-xs font-medium text-muted-foreground">Medication type</label><Select value={rxForm.route ?? "oral"} onValueChange={(v) => setRxForm({ ...rxForm, route: v })}><SelectTrigger aria-label="Medication type"><SelectValue placeholder="Select type" /></SelectTrigger><SelectContent><SelectItem value="oral">Drugs (oral)</SelectItem><SelectItem value="iv">IV injection</SelectItem><SelectItem value="infusion">Infusion</SelectItem></SelectContent></Select></div>
                      </div>
                      <div className="flex gap-2"><button onClick={() => setRxForm(null)} className="flex-1 rounded-md border border-border py-1.5">Cancel</button><button disabled={busy} onClick={() => addPrescription(buildRxItem(rxForm), { ai: !!rxForm._ai, aiDiagnosis: rxForm._aiDiagnosis })} className="flex-1 rounded-md bg-primary py-1.5 font-semibold text-primary-foreground">Add</button></div>
                    </div>
                  )}
                  <div className="mt-3 min-w-0 rounded-lg border border-border bg-background/70 px-3 py-2 text-sm break-words">{rx.length > 1 ? <div className="space-y-0.5">{rx.map((r) => <p key={r.id}><b>{r.medication}</b> {r.dosage ?? ""} <span className="text-xs text-muted-foreground">{r.frequency ?? ""} {r.quantity ? `· ${r.quantity} units` : ""}</span></p>)}</div> : rx[0] ? <>Active Prescription: <b>{rx[0].medication} {rx[0].dosage ?? ""}</b> <span className="text-xs text-muted-foreground">{rx[0].quantity ? `${rx[0].quantity} units` : ""} | {rx[0].frequency ?? ""}</span></> : <span className="text-muted-foreground">No active prescription for this visit</span>}</div>
                </section>
                <QuickLabRequest hospitalId={hospitalId} encounterId={selected?.id ?? null} userId={user?.id ?? null} payer={null} onSent={() => void loadSelected()} />
              </div>
            </div>
            <section className={`${card} p-4 sm:p-5`}>
              <div className="flex min-w-0 flex-wrap items-center justify-between gap-2"><h3 className="flex min-w-0 items-center gap-3 text-base sm:text-lg font-semibold uppercase tracking-wide"><BarChart3 className="h-6 w-6 shrink-0 text-primary" /><span className="min-w-0 truncate">Analytics & Trends</span></h3><button onClick={() => setReviewOnly(true)} className="flex shrink-0 items-center gap-1 rounded-lg bg-accent px-3 py-1 text-sm font-semibold text-accent-foreground">Waiting Review: {reviewCount}<Bell className="h-4 w-4" /></button></div>
              <div className="mt-4 grid min-w-0 gap-6 md:grid-cols-[1.6fr_1fr]"><div className="min-w-0"><p className="mb-2 font-medium">Weekly Consultations</p><div className="h-48 min-w-0"><ResponsiveContainer width="100%" height="100%"><LineChart data={weekly} margin={{ left: -20, right: 10, top: 5 }}><CartesianGrid stroke="var(--border)" vertical={false} /><XAxis dataKey="day" tickLine={false} axisLine={false} fontSize={12} /><YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={11} /><Tooltip /><Line type="monotone" dataKey="all" name="Hospital" stroke="var(--primary)" strokeWidth={2} dot={{ r: 3 }} /><Line type="monotone" dataKey="mine" name="Mine" stroke="var(--accent)" strokeWidth={2} dot={{ r: 3 }} /></LineChart></ResponsiveContainer></div></div><div className="min-w-0 border-border md:border-l md:pl-6"><p className="mb-2 text-center font-medium">Case Outcomes</p><div className="flex flex-wrap items-center gap-4"><div className="h-36 w-36 shrink-0"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={outcomes.some((o) => o.value) ? outcomes : [{ name: "None", value: 1, color: "var(--border)" }]} dataKey="value" innerRadius={30} outerRadius={64} stroke="none">{(outcomes.some((o) => o.value) ? outcomes : [{ color: "var(--border)" }]).map((o: any, i) => <Cell key={i} fill={o.color} />)}</Pie></PieChart></ResponsiveContainer></div><ul className="min-w-0 space-y-2 text-sm">{outcomes.map((o) => <li key={o.name} className="flex items-center gap-2"><span className="h-3 w-3 shrink-0 rounded-full" style={{ background: o.color }} />{o.name} {o.pct}%</li>)}</ul></div></div></div>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 border-t border-border pt-4 text-sm"><span className="flex items-center gap-1"><Activity className="h-4 w-4" />Avg Visit Time: <b>{avgMinutes != null ? `${avgMinutes}min` : "—"}</b></span>•<span>Last 30 days: <b>{history.length} visits</b></span>•<span className="flex items-center gap-1"><Bell className="h-4 w-4" />{criticalVital ? <b className="text-destructive">Critical vitals for current patient</b> : "No Critical Alerts"}</span></div>
            </section>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
}
function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: React.ReactNode }) { return (<div className="flex min-w-0 items-center justify-center gap-2 px-2"><span className="shrink-0 text-muted-foreground">{icon}</span><div className="min-w-0"><p className="truncate text-sm">{label}</p><p className="truncate text-xl font-semibold">{value}</p></div></div>); }
function Vital({ label, value, unit, status }: { label: string; value: any; unit: string; status: string }) { return (<div className="min-w-0"><p className="truncate text-xs sm:text-sm">{label}</p><p className="truncate text-lg font-semibold sm:text-2xl">{value ?? "—"}<span className="text-xs font-normal"> {value != null ? unit : ""}</span></p><p className="truncate text-xs">{status}</p></div>); }
function QA({ children, onClick, disabled }: { children: React.ReactNode; onClick: () => void; disabled?: boolean }) { return <button onClick={onClick} disabled={disabled} className="flex min-w-0 items-center gap-2 rounded-lg border border-border bg-background/70 px-3 py-1.5 text-sm font-medium hover:bg-muted disabled:opacity-50">{children}</button>; }
