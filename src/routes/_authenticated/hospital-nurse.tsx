// @ts-nocheck
import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useHospital } from "@/hooks/use-hospital";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { HeartPulse, Clock3, Users, ClipboardCheck, Activity, SendHorizontal, RefreshCw, ArrowLeft, BedDouble, Wind, Droplets, Baby, Syringe, Bandage, Heart, ShieldCheck, Eye, Sparkles, ChevronRight } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import StaffSessionBanner from "@/components/StaffSessionBanner";
import { pageMeta } from "@/lib/page-meta";

export const Route = createFileRoute("/_authenticated/hospital-nurse")({
  head: () => pageMeta("Hospital Nurse Workstation", "Record hospital patient vitals and manage the triage queue."),
  component: NurseStation,
});

type Row = {
  id: string;
  created_at: string;
  hospital_patient_id?: string;
  patient: { id?: string; mrn: string; full_name: string; gender: string | null; date_of_birth: string | null; phone?: string | null; hospital_file_number?: string } | null;
};

/* Vitals: label + placeholder only. No option chips, no datalist — clean boxes, each with its own colour. */
const VITAL_SEED: Record<string, { label: string; placeholder: string; color: string }> = {
  temperature_c: { label: "Temperature (°C)", placeholder: "e.g. 37.2", color: "border-[#FF8A00] bg-[#FFF7ED]" },
  pulse_bpm: { label: "Pulse (bpm)", placeholder: "e.g. 80", color: "border-[#E11D48] bg-[#FFF1F2]" },
  respiratory_rate: { label: "Respiratory rate", placeholder: "e.g. 20", color: "border-[#00A69C] bg-[#ECFDF5]" },
  systolic_bp: { label: "Systolic BP", placeholder: "e.g. 120", color: "border-[#0056D2] bg-[#EFF6FF]" },
  diastolic_bp: { label: "Diastolic BP", placeholder: "e.g. 80", color: "border-[#7C3AED] bg-[#F5F3FF]" },
  spo2_percent: { label: "SpO₂ (%)", placeholder: "e.g. 98", color: "border-[#0891B2] bg-[#ECFEFF]" },
  weight_kg: { label: "Weight (kg)", placeholder: "e.g. 70", color: "border-[#16A34A] bg-[#F0FDF4]" },
  height_cm: { label: "Height (cm)", placeholder: "e.g. 165", color: "border-[#EA580C] bg-[#FFF7ED]" },
  blood_glucose_mmol: { label: "Glucose (mmol/L)", placeholder: "e.g. 5.4", color: "border-[#DB2777] bg-[#FDF2F8]" },
  pain_score: { label: "Pain score (0-10)", placeholder: "0-10", color: "border-[#DC2626] bg-[#FEF2F2]" },
  muac_cm: { label: "MUAC (cm)", placeholder: "e.g. 23", color: "border-[#65A30D] bg-[#F7FEE7]" },
};

const VACCINES = [{n:"BCG",d:42},{n:"Hepatitis B (Birth Dose)",d:42},{n:"OPV 0",d:42},{n:"OPV 1",d:28},{n:"OPV 2",d:28},{n:"OPV 3",d:28},{n:"Pentavalent 1",d:28},{n:"Pentavalent 2",d:28},{n:"Pentavalent 3",d:28},{n:"PCV 1",d:28},{n:"PCV 2",d:28},{n:"PCV 3",d:28},{n:"IPV",d:180},{n:"Measles 1",d:180},{n:"Measles 2",d:365},{n:"Yellow Fever",d:3650},{n:"Meningitis A",d:3650},{n:"Tetanus Toxoid (TT)",d:28},{n:"HPV",d:180},{n:"COVID-19",d:180},{n:"Influenza",d:365},{n:"Vitamin A",d:180}];

/* Services - same list as Doctor. Vitals is first, so Vitals is also a box in the list. */
const NURSE_SERVICES = [
  { key: "Vitals", label: "Vitals", desc: "Record vitals", icon: HeartPulse, bg: "bg-blue-50 border-blue-200 text-blue-700", iconBg: "bg-[#0056D2]" },
  { key: "Admission", label: "Admission", desc: "Admit to ward", icon: BedDouble, bg: "bg-red-50 border-red-200 text-red-700", iconBg: "bg-red-500" },
  { key: "Oxygen", label: "Oxygen", desc: "O2 therapy", icon: Wind, bg: "bg-sky-50 border-sky-200 text-sky-700", iconBg: "bg-sky-500" },
  { key: "IV Fluids", label: "IV Fluids", desc: "Drip / infusion", icon: Droplets, bg: "bg-blue-50 border-blue-200 text-blue-700", iconBg: "bg-blue-600" },
  { key: "Antenatal", label: "Antenatal", desc: "ANC visit", icon: Baby, bg: "bg-pink-50 border-pink-200 text-pink-700", iconBg: "bg-pink-500" },
  { key: "Immunization", label: "Immunization", desc: "Vaccines", icon: Syringe, bg: "bg-emerald-50 border-emerald-200 text-emerald-700", iconBg: "bg-emerald-500" },
  { key: "Nebulization", label: "Nebulization", desc: "Nebuliser", icon: Wind, bg: "bg-cyan-50 border-cyan-200 text-cyan-700", iconBg: "bg-cyan-500" },
  { key: "Wound Dressing", label: "Wound Dressing", desc: "Dressing", icon: Bandage, bg: "bg-amber-50 border-amber-200 text-amber-700", iconBg: "bg-amber-500" },
  { key: "Catheterization", label: "Catheter", desc: "Urinary catheter", icon: Droplets, bg: "bg-orange-50 border-orange-200 text-orange-700", iconBg: "bg-orange-500" },
  { key: "Blood Transfusion", label: "Blood Transfusion", desc: "Blood / pint", icon: Heart, bg: "bg-rose-50 border-rose-200 text-rose-700", iconBg: "bg-rose-600" },
  { key: "Observation", label: "Observation", desc: "Observe 4-24h", icon: Eye, bg: "bg-indigo-50 border-indigo-200 text-indigo-700", iconBg: "bg-indigo-500" },
  { key: "Isolation", label: "Isolation", desc: "Isolate patient", icon: ShieldCheck, bg: "bg-yellow-50 border-yellow-200 text-yellow-700", iconBg: "bg-yellow-500" },
  { key: "ECG", label: "ECG", desc: "Heart tracing", icon: Activity, bg: "bg-teal-50 border-teal-200 text-teal-700", iconBg: "bg-teal-500" },
  { key: "Physiotherapy", label: "Physiotherapy", desc: "Physio session", icon: Activity, bg: "bg-lime-50 border-lime-200 text-lime-700", iconBg: "bg-lime-500" },
  { key: "Counselling", label: "Counselling", desc: "Counsel patient", icon: Heart, bg: "bg-violet-50 border-violet-200 text-violet-700", iconBg: "bg-violet-500" },
  { key: "Surgery Referral", label: "Surgery Referral", desc: "Refer to theatre", icon: Activity, bg: "bg-slate-50 border-slate-200 text-slate-700", iconBg: "bg-slate-600" },
  { key: "Dialysis", label: "Dialysis", desc: "Dialysis session", icon: Activity, bg: "bg-fuchsia-50 border-fuchsia-200 text-fuchsia-700", iconBg: "bg-fuchsia-500" },
  { key: "Blood Sugar", label: "Blood Sugar", desc: "RBS / FBS", icon: Droplets, bg: "bg-green-50 border-green-200 text-green-700", iconBg: "bg-green-500" },
];

const ROW_COLORS = [
  "bg-[#EFF6FF] border-[#0056D2]",
  "bg-[#ECFDF5] border-[#00A69C]",
  "bg-[#FEF3C7] border-[#FF8A00]",
  "bg-[#F5F3FF] border-[#7C3AED]",
  "bg-[#FDF2F8] border-[#DB2777]",
  "bg-[#FFF7ED] border-[#EA580C]",
];

function NurseStation() {
  const ctx = useHospital();
  const { user } = useAuth();
  const hospitalId = ctx.hospital?.id ?? null;
  const hospitalName = ctx.hospital?.name ?? "Hospital";
  const [rows, setRows] = useState<Row[]>([]);
  const [tab, setTab] = useState("dashboard");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!hospitalId) return;
    setLoading(true);
    const { data, error } = await supabase
      .from("hospital_encounters")
      .select("id, hospital_patient_id, created_at, patient:hospital_patients(id, mrn, full_name, gender, date_of_birth, phone)")
      .eq("hospital_id", hospitalId)
      .eq("status", "open")
      .eq("stage", "triage")
      .order("created_at");
    setLoading(false);
    if (error) { setLoadError(error.message); return; }
    setLoadError(null);
    setRows((data ?? []) as unknown as Row[]);
    if (selectedId && !(data as any)?.find((r: any) => r.id === selectedId)) {
      setSelectedId(null); setTab("dashboard");
    }
  }, [hospitalId, selectedId]);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    if (!hospitalId) return;
    const ch = supabase.channel(`nurse-${hospitalId}`).on("postgres_changes", { event: "*", schema: "public", table: "hospital_encounters", filter: `hospital_id=eq.${hospitalId}` }, () => void load()).subscribe();
    return () => { void supabase.removeChannel(ch); };
  }, [hospitalId, load]);

  const pickPatient = (id: string) => { setSelectedId(id); setTab("triage"); };
  const selectedRow = rows.find(r => r.id === selectedId) || null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#eef6ff] via-[#e0f2ff] to-[#d1fae5]">
      <StaffSessionBanner />
      <div className="flex-1 overflow-auto">
        <div className="p-6 space-y-6">
          <div className="bg-gradient-to-r from-[#0056D2] via-[#00A69C] to-[#0f4c5c] text-white rounded-3xl p-6 flex justify-between gap-4">
            <div><div className="text-blue-100 text-xs font-bold uppercase flex items-center gap-2"><Activity className="w-4 h-4"/>{hospitalName} • NURSING {selectedRow ? `• ${selectedRow.patient?.full_name}` : ""}</div>
            <h1 className="text-2xl font-black">{selectedRow ? `Vitals: ${selectedRow.patient?.full_name}` : "Patient Triage & Vitals"}</h1>
            <p className="text-blue-50 text-xs mt-1">{selectedRow ? `File: ${selectedRow.patient?.mrn || selectedRow.patient?.hospital_file_number} • Phone: ${selectedRow.patient?.phone || "—"}` : "Tap a patient below to open their vitals."}</p></div>
            <Button onClick={load} variant="outline" className="bg-[#0056D2] text-white border-blue-600 text-xs font-bold gap-2"><RefreshCw className={`w-3.5 h-3.5 ${loading?'animate-spin':''}`}/>Refresh ({rows.length})</Button>
          </div>

          <Tabs value={tab} onValueChange={setTab} className="space-y-6">
            <TabsList className="bg-white p-1.5 rounded-2xl border flex gap-1 h-auto"><TabsTrigger value="dashboard" className="rounded-xl text-xs font-bold data-[state=active]:bg-[#0056D2] data-[state=active]:text-white">Waiting List ({rows.length})</TabsTrigger><TabsTrigger value="triage" className="rounded-xl text-xs font-bold data-[state=active]:bg-[#0056D2] data-[state=active]:text-white">{selectedRow ? `Vitals: ${selectedRow.patient?.full_name?.split(" ")[0]}` : "Triage"}</TabsTrigger></TabsList>

            <TabsContent value="dashboard">
              {loadError ? <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 flex items-center justify-between gap-3"><span>{loadError}</span><Button size="sm" variant="outline" className="rounded-full shrink-0" onClick={() => void load()}>Retry</Button></div> : null}
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <div className="rounded-2xl border bg-white p-4 shadow-sm"><div className="flex items-center gap-2 text-xs font-bold text-slate-500"><HeartPulse className="w-4 h-4 text-[#0056D2]" />Awaiting Triage</div><div className="mt-1 text-2xl font-black">{rows.length}</div><div className="text-xs text-slate-500">Open</div></div>
                <div className="rounded-2xl border bg-white p-4 shadow-sm"><div className="flex items-center gap-2 text-xs font-bold text-slate-500"><Clock3 className="w-4 h-4 text-[#00A69C]" />Today</div><div className="mt-1 text-2xl font-black">{rows.filter((r) => new Date(r.created_at).toDateString() === new Date().toDateString()).length}</div><div className="text-xs text-slate-500">Today</div></div>
                <div className="rounded-2xl border bg-white p-4 shadow-sm"><div className="flex items-center gap-2 text-xs font-bold text-slate-500"><Users className="w-4 h-4 text-[#7C3AED]" />Patients Waiting</div><div className="mt-1 text-2xl font-black">{rows.length}</div><div className="text-xs text-slate-500">Worklist</div></div>
              </div>
              <Card className="mt-4 rounded-2xl"><CardHeader className="pb-2"><CardTitle className="text-sm font-black">Patients Waiting</CardTitle></CardHeader><CardContent className="space-y-2">{rows.length===0?<p className="text-xs text-slate-400">No patients waiting</p>:rows.map((r, idx)=><div key={r.id} onClick={()=>pickPatient(r.id)} className={`p-3 rounded-xl border-l-4 border shadow-sm cursor-pointer hover:opacity-90 ${ROW_COLORS[idx % ROW_COLORS.length]}`}><div className="flex justify-between gap-2"><div><p className="text-sm font-bold text-slate-900">{r.patient?.full_name} · {r.patient?.mrn || r.patient?.hospital_file_number}</p><p className="text-[11px] text-slate-600">Vitals and triage pending - tap to open services + vitals</p></div><Badge className="bg-[#00A69C] text-white text-[10px] h-fit">OPEN</Badge></div></div>)}</CardContent></Card>
            </TabsContent>

            <TabsContent value="triage" className="space-y-4">
              {selectedRow ? <><Button size="sm" variant="outline" className="rounded-full text-xs gap-2" onClick={()=>{ setSelectedId(null); setTab("dashboard"); }}><ArrowLeft className="w-3.5 h-3.5"/>Back to Waiting List ({rows.length})</Button><TriageCard key={selectedRow.id} row={selectedRow} hospitalId={hospitalId!} onDone={async()=>{ setSelectedId(null); setTab("dashboard"); await load(); }} /></> :
              <Card className="rounded-2xl"><CardContent className="p-12 text-center"><p className="text-sm font-bold">No patient selected</p><p className="text-xs text-slate-400">Go to Waiting List and tap a patient</p><Button size="sm" className="mt-4 rounded-full bg-[#0056D2]" onClick={()=>setTab("dashboard")}>Go to Waiting List</Button></CardContent></Card>}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}

function TriageCard({ row, hospitalId, onDone }: { row: Row; hospitalId: string; onDone: () => Promise<void> }) {
  const { user } = useAuth();
  const [values, setValues] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [selectedService, setSelectedService] = useState("Vitals");
  const [serviceNote, setServiceNote] = useState("");
  const [serviceBusy, setServiceBusy] = useState(false);
  const today = new Date().toISOString().slice(0, 10);
  const [admType, setAdmType] = useState("General Ward");
  const [admBed, setAdmBed] = useState("");
  const [admOxygen, setAdmOxygen] = useState("No");
  const [admReason, setAdmReason] = useState("");
  const [oxygenMode, setOxygenMode] = useState("Nasal Cannula");
  const [oxygenFlow, setOxygenFlow] = useState("2 L/min");
  const [ivFluid, setIvFluid] = useState("Normal Saline 0.9%");
  const [ivRate, setIvRate] = useState("100 ml/hr");
  const [immVaccine, setImmVaccine] = useState("BCG");
  const [immDose, setImmDose] = useState("Dose 1");
  const [immSite, setImmSite] = useState("Left Deltoid");
  const [immBatch, setImmBatch] = useState("");
  const [immDate, setImmDate] = useState(today);
  const [nebDrug, setNebDrug] = useState("Salbutamol");
  const [nebDose, setNebDose] = useState("2.5mg");
  const [woundSite, setWoundSite] = useState("");
  const [woundType, setWoundType] = useState("Clean Wound");
  const [woundDressing, setWoundDressing] = useState("Gauze Dressing");
  const [woundNext, setWoundNext] = useState(new Date(Date.now() + 3 * 24 * 3600 * 1000).toISOString().slice(0, 10));
  const [ancLMP, setAncLMP] = useState("");
  const [ancGravida, setAncGravida] = useState("");
  const [ancPara, setAncPara] = useState("");
  const [ancBP, setAncBP] = useState("");
  const [ancWeight, setAncWeight] = useState("");
  const [ancHb, setAncHb] = useState("");
  const [ancFHR, setAncFHR] = useState("");
  const [ancFundal, setAncFundal] = useState("");
  const [ancNext, setAncNext] = useState(new Date(Date.now() + 28 * 24 * 3600 * 1000).toISOString().slice(0, 10));

  const patientId = (row as any).hospital_patient_id || row.patient?.id || null;
  const selectClass = "h-10 w-full rounded-xl border-2 border-slate-200 bg-white font-bold text-sm px-2";
  const inputClass = "h-10 w-full rounded-xl border-2 border-slate-200 bg-white font-bold text-sm px-2";

  async function saveVitals(advance: boolean) {
    setBusy(true);
    try {
      const payload: any = { hospital_id: hospitalId, encounter_id: row.id, notes: notes.trim() || null };
      for (const k in VITAL_SEED) {
        const raw = values[k];
        if (raw !== undefined && raw !== "" && raw !== "-") {
          const n = Number(raw); if (!isNaN(n)) payload[k] = n;
        }
      }
      const { error } = await supabase.from("hospital_vitals").insert(payload);
      if (error) throw error;
      if (advance) {
        const { error: e2 } = await supabase.from("hospital_encounters").update({ stage: "doctor", status: "open" }).eq("id", row.id).eq("hospital_id", hospitalId);
        if (e2) throw e2;
      }
      toast.success(advance ? `✅ ${row.patient?.full_name} → Doctor` : "Vitals saved");
      setValues({}); setNotes(""); await onDone();
    } catch (err: any) { toast.error(err.message); } finally { setBusy(false); }
  }

  async function pushServiceOrder(name: string, details: string) {
    const { error } = await supabase.from("hospital_diagnostic_orders").insert({ hospital_id: hospitalId, encounter_id: row.id, hospital_patient_id: patientId, order_kind: "service", tests: [name], test_name: name, status: "requested", ordered_by: user?.id || null, service_details: details });
    if (error) throw error;
  }

  async function saveService() {
    if (!selectedService || selectedService === "Vitals") return;
    setServiceBusy(true);
    try {
      const base: any = { hospital_id: hospitalId, hospital_patient_id: patientId, encounter_id: row.id, notes: serviceNote || null, service_details: serviceNote || null, status: "requested" };
      let details = serviceNote || selectedService; // FIXED: was const, but Admission branch reassigns it below (details = payload.notes) -> Rolldown ILLEGAL_REASSIGNMENT
      let table = "";
      let payload: any = null;
      if (selectedService === "Admission") {
        table = "hospital_admissions";
        payload = { ...base, admission_type: admType, ward_type: admType, bed_number: admBed || null, bed: admBed || null, oxygen_required: admOxygen, oxygen: admOxygen, reason: admReason || serviceNote || null, status: "admitted", admitted_at: new Date().toISOString(), admitted_by: user?.id || null, notes: "Admission: " + admType + " | Bed: " + (admBed || "To assign") + " | Oxygen: " + admOxygen + " | Reason: " + (admReason || serviceNote || "") };
        details = payload.notes;
      } else if (selectedService === "Oxygen") {
        table = "hospital_oxygen_orders"; payload = { ...base, mode: oxygenMode, flow_rate: oxygenFlow, status: "active" };
      } else if (selectedService === "IV Fluids") {
        table = "hospital_iv_fluids"; payload = { ...base, fluid: ivFluid, rate: ivRate, status: "running" };
      } else if (selectedService === "Antenatal") {
        table = "hospital_antenatal_visits";
        const edd = ancLMP ? new Date(new Date(ancLMP).getTime() + 280 * 24 * 3600 * 1000).toISOString().slice(0, 10) : null;
        payload = { ...base, visit_date: today, lmp: ancLMP || null, edd, gravida: ancGravida ? Number(ancGravida) : null, para: ancPara ? Number(ancPara) : null, bp: ancBP || null, blood_pressure: ancBP || null, weight_kg: ancWeight ? Number(ancWeight) : null, hb: ancHb ? Number(ancHb) : null, haemoglobin: ancHb ? Number(ancHb) : null, fetal_heart_rate: ancFHR || null, fundal_height: ancFundal || null, next_visit_date: ancNext || null, next_appointment: ancNext || null, status: "done" };
      } else if (selectedService === "Immunization") {
        table = "hospital_immunizations";
        const f = VACCINES.find((x: any) => x.n === immVaccine);
        const next = new Date(new Date(immDate).getTime() + ((f as any)?.d || 28) * 24 * 3600 * 1000).toISOString().slice(0, 10);
        payload = { ...base, vaccine_name: immVaccine, vaccine: immVaccine, dose_number: immDose, dose: immDose, date_given: immDate, next_dose_date: next, next_due_date: next, batch_number: immBatch || null, site: immSite, status: "given", given_by: user?.id || null };
      } else if (selectedService === "Nebulization") {
        table = "hospital_nebulization_orders"; payload = { ...base, drug: nebDrug, dose: nebDose, status: "given" };
      } else if (selectedService === "Wound Dressing") {
        table = "hospital_wound_dressing"; payload = { ...base, wound_site: woundSite || null, wound_type: woundType, dressing_type: woundDressing, next_dressing_date: woundNext || null, status: "done" };
      } else if (selectedService === "Catheterization") {
        table = "hospital_catheterizations"; payload = { ...base, service_name: "Catheter", indication: serviceNote || null, details: serviceNote || null };
      } else if (selectedService === "Blood Transfusion") {
        table = "hospital_blood_transfusions"; payload = { ...base, service_name: "Blood Transfusion", indication: serviceNote || null, details: serviceNote || null };
      } else if (selectedService === "Observation") {
        table = "hospital_observations"; payload = { ...base, service_name: "Observation", observation_type: "General Observation", details: serviceNote || null };
      } else if (selectedService === "Isolation") {
        table = "hospital_isolations"; payload = { ...base, service_name: "Isolation", reason: serviceNote || null, isolation_type: "Standard", details: serviceNote || null };
      } else if (selectedService === "ECG") {
        table = "hospital_ecg_orders"; payload = { ...base, service_name: "ECG", indication: serviceNote || null, details: serviceNote || null };
      } else if (selectedService === "Physiotherapy") {
        table = "hospital_physiotherapy_sessions"; payload = { ...base, service_name: "Physiotherapy", session_type: "General", details: serviceNote || null };
      } else if (selectedService === "Counselling") {
        table = "hospital_counselling_sessions"; payload = { ...base, service_name: "Counselling", topic: serviceNote || null, counselling_type: "General", details: serviceNote || null };
      } else if (selectedService === "Surgery Referral") {
        table = "hospital_surgery_referrals"; payload = { ...base, service_name: "Surgery Referral", surgery_type: serviceNote || null, reason: serviceNote || null, details: serviceNote || null };
      } else if (selectedService === "Dialysis") {
        table = "hospital_dialysis_sessions"; payload = { ...base, service_name: "Dialysis", session_type: "Haemodialysis", details: serviceNote || null };
      } else if (selectedService === "Blood Sugar") {
        table = "hospital_blood_sugar_tests"; payload = { ...base, service_name: "Blood Sugar", test_type: "RBS", result_unit: "mg/dL", details: serviceNote || null };
      }
      if (table && payload) {
        const { error } = await supabase.from(table).insert(payload);
        if (error) throw error;
      }
      await pushServiceOrder(selectedService, typeof details === "string" ? details : serviceNote || selectedService);
      toast.success(selectedService + " saved for " + (row.patient?.full_name || "patient"));
      setServiceNote("");
    } catch (err: any) { toast.error(err.message); } finally { setServiceBusy(false); }
  }

  const serviceTitle = NURSE_SERVICES.find((s) => s.key === selectedService)?.label || selectedService;

  return (
    <Card id={`triage-${row.id}`} className="rounded-2xl border-2 border-blue-100 shadow-sm overflow-hidden">
      <CardHeader className="bg-blue-50/70 border-b pb-4"><CardTitle className="text-base font-black flex items-center gap-2"><HeartPulse className="h-5 w-5 text-[#0056D2]"/>{row.patient?.full_name} · {row.patient?.mrn || row.patient?.hospital_file_number}</CardTitle><p className="text-xs text-slate-500">Phone: {row.patient?.phone || "—"}</p></CardHeader>
      <CardContent className="p-6 space-y-6">
        <div>
          <p className="text-sm font-black flex items-center gap-2 mb-2"><Sparkles className="w-4 h-4 text-violet-600" /> Other Services - Click any service</p>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
            {NURSE_SERVICES.map((s) => {
              const Icon = s.icon as any;
              const active = selectedService === s.key;
              return (
                <button key={s.key} onClick={() => setSelectedService(s.key)} className={"rounded-2xl border-2 p-3 text-left " + s.bg + (active ? " ring-2 ring-[#0056D2] ring-offset-1" : "")}>
                  <div className={"w-9 h-9 rounded-xl " + s.iconBg + " text-white grid place-items-center mb-2"}><Icon className="w-5 h-5" /></div>
                  <p className="font-black text-sm">{s.label}</p>
                  <p className="text-xs opacity-70 font-bold">{s.desc}</p>
                  <p className="text-xs font-black mt-1 flex items-center gap-0.5">{active ? "Selected ✓" : "Open"} <ChevronRight className="w-3 h-3" /></p>
                </button>
              );
            })}
          </div>
        </div>

        {selectedService === "Vitals" ? (
          <div className="space-y-6">
            <div><p className="text-sm font-black mb-2">Vitals - {row.patient?.full_name}</p>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {Object.entries(VITAL_SEED).map(([key, cfg]) => (
                  <div key={key} className={`space-y-2 p-3 rounded-2xl border-2 shadow-sm ${cfg.color}`}>
                    <Label className="text-xs font-black text-slate-800">{cfg.label}</Label>
                    <Input inputMode="decimal" className="bg-white font-semibold text-base h-12 rounded-xl border-2 border-white shadow-sm" value={values[key] ?? ""} onChange={(e) => setValues({ ...values, [key]: e.target.value })} placeholder={cfg.placeholder} />
                  </div>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-black">Triage Observations &amp; Notes</Label>
              <Textarea rows={3} className="bg-white text-sm rounded-xl border-2 border-[#00A69C] bg-[#ECFDF5]" placeholder="Enter clinical notes or observations..." value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <Button size="sm" className="bg-[#0056D2] hover:bg-[#0056D2] text-white rounded-xl text-sm font-bold shadow-md h-11 px-6" disabled={busy} onClick={() => saveVitals(true)}><SendHorizontal className="w-4 h-4 mr-2"/>{busy ? "Sending..." : "Save & Send to Doctor → Back to List"}</Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4 rounded-2xl border-2 border-violet-100 bg-violet-50/50 p-4">
            <p className="text-sm font-black">{serviceTitle} - {row.patient?.full_name}</p>
            {selectedService === "Admission" ? (
              <div className="grid gap-3 sm:grid-cols-2"><div><Label className="text-xs font-black">Ward Type</Label><select value={admType} onChange={(e) => setAdmType(e.target.value)} className={selectClass}>{["General Ward","Private Ward","Female Ward","Male Ward","Children Ward","Paediatric Ward","ICU","HDU","Emergency","Isolation","Maternity Ward","Surgical Ward"].map((t) => (<option key={t} value={t}>{t}</option>))}</select></div><div><Label className="text-xs font-black">Bed No</Label><Input value={admBed} onChange={(e) => setAdmBed(e.target.value)} placeholder="e.g. Bed 4" className={inputClass} /></div><div><Label className="text-xs font-black">Oxygen Required</Label><select value={admOxygen} onChange={(e) => setAdmOxygen(e.target.value)} className={selectClass}>{["No","Yes"].map((t) => (<option key={t} value={t}>{t}</option>))}</select></div><div><Label className="text-xs font-black">Reason</Label><Input value={admReason} onChange={(e) => setAdmReason(e.target.value)} placeholder="Reason for admission" className={inputClass} /></div></div>
            ) : null}
            {selectedService === "Oxygen" ? (
              <div className="grid gap-3 sm:grid-cols-2"><div><Label className="text-xs font-black">Oxygen Mode</Label><select value={oxygenMode} onChange={(e) => setOxygenMode(e.target.value)} className={selectClass}>{["Nasal Cannula","Face Mask","Non-Rebreather","Ventilator"].map((t) => (<option key={t} value={t}>{t}</option>))}</select></div><div><Label className="text-xs font-black">Flow Rate</Label><select value={oxygenFlow} onChange={(e) => setOxygenFlow(e.target.value)} className={selectClass}>{["1 L/min","2 L/min","3 L/min","5 L/min","10 L/min","15 L/min"].map((t) => (<option key={t} value={t}>{t}</option>))}</select></div></div>
            ) : null}
            {selectedService === "IV Fluids" ? (
              <div className="grid gap-3 sm:grid-cols-2"><div><Label className="text-xs font-black">Fluid</Label><select value={ivFluid} onChange={(e) => setIvFluid(e.target.value)} className={selectClass}>{["Normal Saline 0.9%","Ringer's Lactate","Dextrose 5%","Dextrose Saline","Plasma"].map((t) => (<option key={t} value={t}>{t}</option>))}</select></div><div><Label className="text-xs font-black">Rate</Label><select value={ivRate} onChange={(e) => setIvRate(e.target.value)} className={selectClass}>{["50 ml/hr","100 ml/hr","150 ml/hr","200 ml/hr","Bolus"].map((t) => (<option key={t} value={t}>{t}</option>))}</select></div></div>
            ) : null}
            {selectedService === "Antenatal" ? (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"><div><Label className="text-xs font-black">LMP</Label><Input type="date" value={ancLMP} onChange={(e) => setAncLMP(e.target.value)} className={inputClass} /></div><div><Label className="text-xs font-black">Gravida</Label><Input inputMode="numeric" value={ancGravida} onChange={(e) => setAncGravida(e.target.value)} placeholder="e.g. 2" className={inputClass} /></div><div><Label className="text-xs font-black">Para</Label><Input inputMode="numeric" value={ancPara} onChange={(e) => setAncPara(e.target.value)} placeholder="e.g. 1" className={inputClass} /></div><div><Label className="text-xs font-black">BP</Label><Input value={ancBP} onChange={(e) => setAncBP(e.target.value)} placeholder="e.g. 120/80" className={inputClass} /></div><div><Label className="text-xs font-black">Weight (kg)</Label><Input inputMode="decimal" value={ancWeight} onChange={(e) => setAncWeight(e.target.value)} placeholder="e.g. 68" className={inputClass} /></div><div><Label className="text-xs font-black">Hb</Label><Input inputMode="decimal" value={ancHb} onChange={(e) => setAncHb(e.target.value)} placeholder="e.g. 11.5" className={inputClass} /></div><div><Label className="text-xs font-black">Fetal Heart Rate</Label><Input value={ancFHR} onChange={(e) => setAncFHR(e.target.value)} placeholder="e.g. 140" className={inputClass} /></div><div><Label className="text-xs font-black">Fundal Height</Label><Input value={ancFundal} onChange={(e) => setAncFundal(e.target.value)} placeholder="e.g. 28cm" className={inputClass} /></div><div><Label className="text-xs font-black">Next Visit</Label><Input type="date" value={ancNext} onChange={(e) => setAncNext(e.target.value)} className={inputClass} /></div></div>
            ) : null}
            {selectedService === "Immunization" ? (
              <div className="grid gap-3 sm:grid-cols-2"><div><Label className="text-xs font-black">Vaccine</Label><select value={immVaccine} onChange={(e) => setImmVaccine(e.target.value)} className={selectClass}>{VACCINES.map((v: any) => (<option key={v.n} value={v.n}>{v.n}</option>))}</select></div><div><Label className="text-xs font-black">Dose</Label><select value={immDose} onChange={(e) => setImmDose(e.target.value)} className={selectClass}>{["Dose 1","Dose 2","Dose 3","Booster 1","Booster 2"].map((t) => (<option key={t} value={t}>{t}</option>))}</select></div><div><Label className="text-xs font-black">Site</Label><select value={immSite} onChange={(e) => setImmSite(e.target.value)} className={selectClass}>{["Left Deltoid","Right Deltoid","Left Thigh","Right Thigh","Left Arm","Right Arm"].map((t) => (<option key={t} value={t}>{t}</option>))}</select></div><div><Label className="text-xs font-black">Batch No</Label><Input value={immBatch} onChange={(e) => setImmBatch(e.target.value)} placeholder="Batch" className={inputClass} /></div><div><Label className="text-xs font-black">Date Given</Label><Input type="date" value={immDate} onChange={(e) => setImmDate(e.target.value)} className={inputClass} /></div></div>
            ) : null}
            {selectedService === "Nebulization" ? (
              <div className="grid gap-3 sm:grid-cols-2"><div><Label className="text-xs font-black">Nebuliser Drug</Label><select value={nebDrug} onChange={(e) => setNebDrug(e.target.value)} className={selectClass}>{["Salbutamol","Budesonide","Salbutamol + Ipratropium","Normal Saline"].map((t) => (<option key={t} value={t}>{t}</option>))}</select></div><div><Label className="text-xs font-black">Dose</Label><select value={nebDose} onChange={(e) => setNebDose(e.target.value)} className={selectClass}>{["2.5mg","5mg","0.5mg","1mg"].map((t) => (<option key={t} value={t}>{t}</option>))}</select></div></div>
            ) : null}
            {selectedService === "Wound Dressing" ? (
              <div className="grid gap-3 sm:grid-cols-2"><div><Label className="text-xs font-black">Wound Site</Label><Input value={woundSite} onChange={(e) => setWoundSite(e.target.value)} placeholder="e.g. Left leg" className={inputClass} /></div><div><Label className="text-xs font-black">Wound Type</Label><select value={woundType} onChange={(e) => setWoundType(e.target.value)} className={selectClass}>{["Clean Wound","Infected Wound","Surgical Wound","Burn","Ulcer","Laceration"].map((t) => (<option key={t} value={t}>{t}</option>))}</select></div><div><Label className="text-xs font-black">Dressing Type</Label><select value={woundDressing} onChange={(e) => setWoundDressing(e.target.value)} className={selectClass}>{["Gauze Dressing","Hydrocolloid","Foam Dressing","Honey Dressing","Silver Dressing"].map((t) => (<option key={t} value={t}>{t}</option>))}</select></div><div><Label className="text-xs font-black">Next Dressing Date</Label><Input type="date" value={woundNext} onChange={(e) => setWoundNext(e.target.value)} className={inputClass} /></div></div>
            ) : null}
            <div className="space-y-2">
              <Label className="text-xs font-black">Details / Notes for {serviceTitle}</Label>
              <Textarea rows={3} className="bg-white text-sm rounded-xl border-2 border-violet-200" placeholder={"Enter details for " + serviceTitle + "..."} value={serviceNote} onChange={(e) => setServiceNote(e.target.value)} />
            </div>
            <div className="flex flex-wrap gap-3">
              <Button size="sm" className="bg-[#7C3AED] hover:bg-[#7C3AED] text-white rounded-xl text-sm font-bold shadow-md h-11 px-6" disabled={serviceBusy} onClick={() => saveService()}>{serviceBusy ? "Saving..." : "Save " + serviceTitle + " - Stay on Patient"}</Button>
              <Button size="sm" variant="outline" className="rounded-xl text-sm font-bold h-11 px-4" onClick={() => setSelectedService("Vitals")}>Back to Vitals</Button>
            </div>
            <p className="text-xs text-slate-500">Saving a service does not send the patient to Doctor. Use Vitals - Save &amp; Send to Doctor when vitals are done.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
