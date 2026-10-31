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
import { HeartPulse, Clock3, Users, ClipboardCheck, Activity, SendHorizontal, RefreshCw, ArrowLeft, User, Phone, Calendar, Hash, FileText, Mars, Venus } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DepartmentDashboard } from "@/components/hospital/department-dashboard";

export const Route = createFileRoute("/_authenticated/hospital-nurse")({
  component: NurseStation,
});

type Row = {
  id: string;
  chief_complaint: string | null;
  created_at: string;
  hospital_patient_id?: string;
  patient: { id?: string; mrn: string; full_name: string; gender: string | null; date_of_birth: string | null; phone?: string | null; hospital_file_number?: string } | null;
};

const VITAL_SEED: Record<string, { label: string; unit: string; options: string[]; placeholder: string }> = {
  temperature_c: { label: "Temperature (°C)", unit: "°C", placeholder: "e.g. 37.2", options: ["36.0","36.5","37.0","37.2","37.5","38.0","38.5","39.0","39.5"] },
  pulse_bpm: { label: "Pulse (bpm)", unit: "bpm", placeholder: "e.g. 80", options: ["60","68","72","78","80","88","90","100","110","120"] },
  respiratory_rate: { label: "Respiratory rate", unit: "/min", placeholder: "e.g. 20", options: ["12","16","18","20","22","24","28","32"] },
  systolic_bp: { label: "Systolic BP", unit: "mmHg", placeholder: "e.g. 120", options: ["90","100","110","120","130","140","150","160","180"] },
  diastolic_bp: { label: "Diastolic BP", unit: "mmHg", placeholder: "e.g. 80", options: ["60","70","80","85","90","95","100","110"] },
  spo2_percent: { label: "SpO₂ (%)", unit: "%", placeholder: "e.g. 98", options: ["92","94","95","96","97","98","99","100"] },
  weight_kg: { label: "Weight (kg)", unit: "kg", placeholder: "e.g. 70", options: ["3.2","10","25","45","55","65","70","80","90","100"] },
  height_cm: { label: "Height (cm)", unit: "cm", placeholder: "e.g. 165", options: ["50","90","150","160","165","170","175","180"] },
  blood_glucose_mmol: { label: "Glucose (mmol/L)", unit: "mmol/L", placeholder: "e.g. 5.4", options: ["3.5","4.5","5.0","5.4","6.0","7.8","10.0","12.5"] },
  pain_score: { label: "Pain score (0-10)", unit: "/10", placeholder: "0-10", options: ["0","1","2","3","4","5","6","7","8","9","10"] },
  muac_cm: { label: "MUAC (cm)", unit: "cm", placeholder: "e.g. 23", options: ["11.5","12.5","13.5","22","23","24","26","28"] },
};

const TRIAGE_NOTES_SEED = [
  "Patient alert, oriented, not in distress",
  "Febrile, hydrated, anicteric",
  "Pallor +, mild dehydration",
  "Chest clear, S1 S2 heard",
  "Abdomen soft, non-tender",
  "No pedal edema, no lymphadenopathy",
  "Known hypertensive / diabetic",
  "History of fever + headache + weakness",
  "Cough + catarrh, sore throat",
  "Vomiting + diarrhea",
];

function calcAge(dob: string | null) {
  if (!dob) return "—";
  try {
    const birth = new Date(dob);
    const now = new Date();
    let age = now.getFullYear() - birth.getFullYear();
    const m = now.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) age--;
    return `${age} yrs`;
  } catch { return "—"; }
}

function formatDOB(dob: string | null) {
  if (!dob) return "—";
  try { return new Date(dob).toLocaleDateString(); } catch { return dob; }
}

function NurseStation() {
  const ctx = useHospital();
  const hospitalId = ctx.hospital?.id ?? null;
  const hospitalName = ctx.hospital?.name ?? "D-CoRaMed Hospital";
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
      .select("id, hospital_patient_id, chief_complaint, created_at, patient:hospital_patients(id, mrn, hospital_file_number, full_name, gender, date_of_birth, phone)")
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
    <div className="space-y-6">
      <div className="bg-[#0f766e] text-white rounded-3xl p-6 flex justify-between gap-4">
        <div><div className="text-teal-200 text-xs font-bold uppercase flex items-center gap-2"><Activity className="w-4 h-4"/>{hospitalName} • NURSING {selectedRow ? `• ${selectedRow.patient?.full_name}` : ""}</div>
        <h1 className="text-2xl font-black">{selectedRow ? `Vitals: ${selectedRow.patient?.full_name}` : "Patient Triage & Vitals"}</h1>
        <p className="text-teal-100 text-xs mt-1">{selectedRow ? `File: ${selectedRow.patient?.mrn || selectedRow.patient?.hospital_file_number} • Phone: ${selectedRow.patient?.phone || "—"} • ${selectedRow.chief_complaint || "No complaint"}` : "Click patient in pending work → open single vitals page with full profile"}</p></div>
        <Button onClick={load} variant="outline" className="bg-teal-800 text-white border-teal-600 text-xs font-bold gap-2"><RefreshCw className={`w-3.5 h-3.5 ${loading?'animate-spin':''}`}/>Refresh ({rows.length})</Button>
      </div>

      <Tabs value={tab} onValueChange={setTab} className="space-y-6">
        <TabsList className="bg-white p-1.5 rounded-2xl border flex gap-1 h-auto"><TabsTrigger value="dashboard" className="rounded-xl text-xs font-bold data-[state=active]:bg-[#0f766e] data-[state=active]:text-white">Dashboard - Pending Work ({rows.length})</TabsTrigger><TabsTrigger value="triage" className="rounded-xl text-xs font-bold data-[state=active]:bg-[#0f766e] data-[state=active]:text-white">{selectedRow ? `Vitals: ${selectedRow.patient?.full_name?.split(" ")[0]}` : "Triage"}</TabsTrigger></TabsList>

        <TabsContent value="dashboard">
          <DepartmentDashboard title="Nursing Triage" loading={loading} error={loadError} onRetry={() => void load()} metrics={[
            { label: "Awaiting Triage", count: rows.length, detail: "Open", icon: HeartPulse, onOpen: () => {} },
            { label: "Today", count: rows.filter((r) => new Date(r.created_at).toDateString() === new Date().toDateString()).length, detail: "Today", icon: Clock3, onOpen: () => {} },
            { label: "Patients Waiting", count: rows.length, detail: "Worklist", icon: Users, onOpen: () => {} },
            { label: "Complaints", count: rows.filter((r) => Boolean(r.chief_complaint)).length, detail: "With complaint", icon: ClipboardCheck, onOpen: () => {} },
          ]} tasks={rows.map((r) => ({ id: r.id, title: `${r.patient?.full_name} · ${r.patient?.mrn || r.patient?.hospital_file_number}`, detail: r.chief_complaint ?? "Vitals pending", onOpen: () => pickPatient(r.id) }))} />
          <Card className="mt-4 rounded-2xl"><CardHeader className="pb-2"><CardTitle className="text-sm font-black">Pending work - Click to open full profile + vitals</CardTitle></CardHeader><CardContent className="space-y-2">{rows.length===0?<p className="text-xs text-slate-400">No pending work</p>:rows.map(r=><div key={r.id} onClick={()=>pickPatient(r.id)} className="p-3 rounded-xl border hover:bg-teal-50 hover:border-teal-200 cursor-pointer flex justify-between"><div><p className="text-sm font-bold">{r.patient?.full_name} · {r.patient?.mrn || r.patient?.hospital_file_number}</p><p className="text-[11px] text-slate-500">{r.patient?.gender || "—"} • {calcAge(r.patient?.date_of_birth || null)} • {r.patient?.phone || "No phone"} • {r.chief_complaint || "Vitals and triage pending"}</p></div><Badge className="bg-teal-600 text-white text-[10px] h-fit">OPEN</Badge></div>)}</CardContent></Card>
        </TabsContent>

        <TabsContent value="triage" className="space-y-4">
          {selectedRow ? (
            <>
              <Button size="sm" variant="outline" className="rounded-full text-xs gap-2" onClick={()=>{ setSelectedId(null); setTab("dashboard"); }}><ArrowLeft className="w-3.5 h-3.5"/>Back to Pending Work ({rows.length})</Button>
              
              {/* FULL PATIENT PROFILE - SHOWS WHEN NURSE CLICKS */}
              <Card className="rounded-2xl border-2 border-slate-200 shadow-sm overflow-hidden">
                <CardHeader className="bg-white border-b pb-4">
                  <CardTitle className="text-base font-black flex items-center gap-2"><User className="h-5 w-5 text-[#0f766e]"/>Patient Full Profile</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="flex gap-4 p-5">
                    <div className="w-20 h-20 rounded-2xl bg-teal-100 flex items-center justify-center text-teal-800 font-black text-2xl shrink-0">
                      {selectedRow.patient?.full_name?.charAt(0) || "P"}
                    </div>
                    <div className="flex-1 grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div><p className="text-[11px] font-bold text-slate-400 uppercase flex items-center gap-1"><User size={12}/> Full Name</p><p className="text-sm font-black text-slate-900">{selectedRow.patient?.full_name || "—"}</p></div>
                      <div><p className="text-[11px] font-bold text-slate-400 uppercase flex items-center gap-1"><Hash size={12}/> MRN / File No</p><p className="text-sm font-bold">{selectedRow.patient?.mrn || selectedRow.patient?.hospital_file_number || "—"}</p><p className="text-[11px] text-slate-500">Hosp No: {selectedRow.patient?.hospital_file_number || "—"}</p></div>
                      <div><p className="text-[11px] font-bold text-slate-400 uppercase flex items-center gap-1">{selectedRow.patient?.gender?.toLowerCase() === 'female' ? <Venus size={12}/> : <Mars size={12}/>} Gender / Age</p><p className="text-sm font-bold capitalize">{selectedRow.patient?.gender || "—"} • {calcAge(selectedRow.patient?.date_of_birth || null)}</p><p className="text-[11px] text-slate-500">DOB: {formatDOB(selectedRow.patient?.date_of_birth || null)}</p></div>
                      <div><p className="text-[11px] font-bold text-slate-400 uppercase flex items-center gap-1"><Phone size={12}/> Phone</p><p className="text-sm font-bold">{selectedRow.patient?.phone || "—"}</p><p className="text-[11px] text-slate-500">ID: {selectedRow.patient?.id?.slice(0,8) || "—"}</p></div>
                      <div className="col-span-2 md:col-span-4 pt-2 border-t mt-2"><p className="text-[11px] font-bold text-slate-400 uppercase flex items-center gap-1"><FileText size={12}/> Chief Complaint / Reason for Visit</p><p className="text-sm font-medium text-slate-800 mt-1 bg-amber-50 border border-amber-100 rounded-xl p-3">{selectedRow.chief_complaint || "No complaint recorded at reception"}</p></div>
                      <div><p className="text-[11px] font-bold text-slate-400 uppercase flex items-center gap-1"><Calendar size={12}/> Encounter</p><p className="text-[11px] text-slate-600">{new Date(selectedRow.created_at).toLocaleString()} • ID: {selectedRow.id.slice(0,8)}</p></div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <TriageCard key={selectedRow.id} row={selectedRow} hospitalId={hospitalId!} onDone={async()=>{ setSelectedId(null); setTab("dashboard"); await load(); }} />
            </>
          ) : (
            <Card className="rounded-2xl"><CardContent className="p-12 text-center"><p className="text-sm font-bold">No patient selected</p><p className="text-xs text-slate-400">Go to Dashboard → Pending work → Click patient to see full profile + vitals</p><Button size="sm" className="mt-4 rounded-full bg-[#0f766e]" onClick={()=>setTab("dashboard")}>Go to Pending Work</Button></CardContent></Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function TriageCard({ row, hospitalId, onDone }: { row: Row; hospitalId: string; onDone: () => Promise<void> }) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  async function save(advance: boolean) {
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
  return (
    <Card id={`triage-${row.id}`} className="rounded-2xl border-2 border-teal-200 shadow-sm overflow-hidden">
      <CardHeader className="bg-teal-50/70 border-b pb-4"><CardTitle className="text-base font-black flex items-center gap-2"><HeartPulse className="h-5 w-5 text-[#0f766e]"/>Input Vitals for {row.patient?.full_name} <Badge className="bg-[#0f766e] text-white text-[10px] ml-2">Single Patient Mode</Badge></CardTitle><p className="text-xs text-slate-500">Select chip or type to edit • File: {row.patient?.mrn || row.patient?.hospital_file_number}</p></CardHeader>
      <CardContent className="p-6 space-y-6">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries(VITAL_SEED).map(([key, cfg]) => (
            <div key={key} className="space-y-2 p-3 rounded-2xl border bg-slate-50/50">
              <Label className="text-xs font-black text-slate-700">{cfg.label}</Label>
              <Input inputMode="decimal" className="bg-white font-mono text-sm h-11 rounded-xl border-slate-200" value={values[key] ?? ""} onChange={(e) => setValues({ ...values, [key]: e.target.value })} placeholder={cfg.placeholder} list={`${row.id}-${key}-list`} />
              <datalist id={`${row.id}-${key}-list`}>{cfg.options.map(o => <option key={o} value={o}/>)}</datalist>
              <div className="flex flex-wrap gap-1">
                {cfg.options.slice(0,6).map(opt => (
                  <button key={opt} type="button" onClick={()=>setValues({...values, [key]: opt})} className={`text-[11px] px-2 py-1 rounded-full border transition ${values[key]===opt ? "bg-[#0f766e] text-white border-teal-700" : "bg-white hover:bg-teal-50 border-slate-200 text-slate-600"}`}>{opt}{cfg.unit}</button>
                ))}
                <button type="button" onClick={()=>setValues({...values, [key]: ""})} className="text-[11px] px-2 py-1 rounded-full border bg-white text-slate-400">Clear</button>
              </div>
            </div>
          ))}
        </div>
        <div className="space-y-2">
          <Label className="text-xs font-black">Triage Observations & Notes - click to seed</Label>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {TRIAGE_NOTES_SEED.map(n => (
              <button key={n} type="button" onClick={()=>setNotes(prev => prev ? `${prev} | ${n}` : n)} className="text-[11px] px-2.5 py-1 rounded-full border bg-white hover:bg-amber-50 border-amber-100 text-slate-700 text-left">{n}</button>
            ))}
          </div>
          <Textarea rows={3} className="bg-white text-sm rounded-xl" placeholder="Enter clinical notes..." value={notes} onChange={(e) => setNotes(e.target.value)} />
        </div>
        <div className="flex flex-wrap gap-3 pt-2">
          <Button size="sm" variant="outline" className="rounded-xl text-xs font-bold border-slate-200 h-11" disabled={busy} onClick={() => save(false)}>Save Vitals Only</Button>
          <Button size="sm" className="bg-[#0f766e] hover:bg-teal-800 text-white rounded-xl text-sm font-bold shadow-md h-11 px-6" disabled={busy} onClick={() => save(true)}><SendHorizontal className="w-4 h-4 mr-2"/>{busy ? "Sending..." : `Save & Send ${row.patient?.full_name?.split(" ")[0]} to Doctor`}</Button>
        </div>
      </CardContent>
    </Card>
  );
}
