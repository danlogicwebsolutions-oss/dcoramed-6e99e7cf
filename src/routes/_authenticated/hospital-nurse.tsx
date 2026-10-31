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
import { HeartPulse, Clock3, Users, ClipboardCheck, Activity, SendHorizontal, RefreshCw, ArrowLeft, Heart, Syringe, Wind, BedDouble, Building2, Droplets, FlaskConical, LayoutDashboard, LogOut } from "lucide-react";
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

function NurseStation() {
  const ctx = useHospital();
  const { user } = useAuth();
  const hospitalId = ctx.hospital?.id ?? null;
  const hospitalName = ctx.hospital?.name ?? "D-CoRaMed Hospital";
  const [rows, setRows] = useState<Row[]>([]);
  const [tab, setTab] = useState("dashboard");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeSide, setActiveSide] = useState("triage");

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

  // --- SIDEBAR UPDATED AS YOU ASKED ---
  // REMOVED: Hospital + dropdown
  // ADDED: Injection & IV, Oxygen, Admissions under Current workspace
  const mainMenu = [
    { id: "triage", label: "Triage / Vitals", icon: Heart, active: true },
    { id: "injection", label: "Injection & IV", icon: Syringe },
    { id: "oxygen", label: "Oxygen", icon: Wind },
    { id: "admissions", label: "Admissions", icon: BedDouble },
    { id: "wards", label: "Wards", icon: Building2 },
    { id: "icu", label: "ICU", icon: HeartPulse },
    { id: "bloodbank", label: "Blood Bank", icon: Droplets },
    { id: "lab", label: "Lab", icon: FlaskConical },
  ];

  return (
    <div className="flex min-h-screen bg-[#eef6f3]">
      {/* LEFT SIDEBAR - NO HOSPITAL DROPDOWN */}
      <div className="w-[260px] bg-[#0f4c3f] text-white flex flex-col shrink-0">
        <div className="p-4 border-b border-white/10">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-white rounded flex items-center justify-center text-[#0f4c3f] font-bold text-xs">V</div>
            <div className="leading-tight">
              <div className="text-[13px] font-black truncate max-w-[170px]">VICAR SPECIALIST H...</div>
              <div className="text-[10px] opacity-60">NURSE</div>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-6">
          {/* MAIN MENU - NO HOSPITAL HEADER */}
          <div className="space-y-1">
            {mainMenu.map(m => (
              <button key={m.id} onClick={() => { setActiveSide(m.id); if(m.id==="triage") setTab("dashboard"); }} 
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition ${activeSide===m.id ? "bg-white/20 text-white font-bold" : "text-white/80 hover:bg-white/10"}`}>
                <m.icon size={18} /> {m.label}
              </button>
            ))}
          </div>

          {/* CURRENT WORKSPACE - NOW HAS Injection, Oxygen, Admissions */}
          <div className="border-t border-white/10 pt-4">
            <div className="px-3 mb-2 flex items-center justify-between">
              <span className="text-[11px] font-bold opacity-50 uppercase tracking-wider">Current workspace</span>
            </div>
            <div className="space-y-1">
              <button onClick={() => setTab("dashboard")} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm bg-white/10 text-white">
                <LayoutDashboard size={16}/> Dashboard - Pending Work ({rows.length})
              </button>
              <div className="pl-2 space-y-1 mt-2 border-l border-white/10 ml-3">
                <button onClick={() => setActiveSide("injection")} className="w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-[13px] text-white/70 hover:bg-white/10"><Syringe size={14}/> Injection & IV</button>
                <button onClick={() => setActiveSide("oxygen")} className="w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-[13px] text-white/70 hover:bg-white/10"><Wind size={14}/> Oxygen</button>
                <button onClick={() => setActiveSide("admissions")} className="w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-[13px] text-white/70 hover:bg-white/10"><BedDouble size={14}/> Admissions</button>
              </div>
              <div className="px-3 py-2 text-[11px] opacity-40 mt-2">COMFORT EKO RUBEN<br/>DCM-001099</div>
            </div>
          </div>
        </div>

        <div className="p-3 border-t border-white/10">
          <button className="flex items-center gap-2 text-sm opacity-70 hover:opacity-100"><LogOut size={16}/> Sign out</button>
        </div>
      </div>

      {/* MAIN CONTENT - YOUR ORIGINAL TRIAGE LOGIC KEPT 100% */}
      <div className="flex-1 overflow-auto">
        <div className="p-6 space-y-6">
          <div className="bg-[#0f766e] text-white rounded-3xl p-6 flex justify-between gap-4">
            <div><div className="text-teal-200 text-xs font-bold uppercase flex items-center gap-2"><Activity className="w-4 h-4"/>{hospitalName} • NURSING {selectedRow ? `• ${selectedRow.patient?.full_name}` : ""}</div>
            <h1 className="text-2xl font-black">{selectedRow ? `Vitals: ${selectedRow.patient?.full_name}` : "Patient Triage & Vitals"}</h1>
            <p className="text-teal-100 text-xs mt-1">{selectedRow ? `File: ${selectedRow.patient?.mrn || selectedRow.patient?.hospital_file_number} • Phone: ${selectedRow.patient?.phone || "—"} • ${selectedRow.chief_complaint || "No complaint at reception"}` : "Click patient in pending work → open single vitals page with seeded options"}</p></div>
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
              <Card className="mt-4 rounded-2xl"><CardHeader className="pb-2"><CardTitle className="text-sm font-black">Pending work - Click to open single patient</CardTitle></CardHeader><CardContent className="space-y-2">{rows.length===0?<p className="text-xs text-slate-400">No pending work</p>:rows.map(r=><div key={r.id} onClick={()=>pickPatient(r.id)} className="p-3 rounded-xl border hover:bg-teal-50 hover:border-teal-200 cursor-pointer flex justify-between"><div><p className="text-sm font-bold">{r.patient?.full_name} · {r.patient?.mrn || r.patient?.hospital_file_number}</p><p className="text-[11px] text-slate-500">{r.chief_complaint || "Vitals and triage pending"}</p></div><Badge className="bg-teal-600 text-white text-[10px] h-fit">OPEN</Badge></div>)}</CardContent></Card>
            </TabsContent>

            <TabsContent value="triage" className="space-y-4">
              {selectedRow ? <><Button size="sm" variant="outline" className="rounded-full text-xs gap-2" onClick={()=>{ setSelectedId(null); setTab("dashboard"); }}><ArrowLeft className="w-3.5 h-3.5"/>Back to Pending Work ({rows.length})</Button><TriageCard key={selectedRow.id} row={selectedRow} hospitalId={hospitalId!} onDone={async()=>{ setSelectedId(null); setTab("dashboard"); await load(); }} /></> :
              <Card className="rounded-2xl"><CardContent className="p-12 text-center"><p className="text-sm font-bold">No patient selected</p><p className="text-xs text-slate-400">Go to Dashboard → Pending work → Click patient</p><Button size="sm" className="mt-4 rounded-full bg-[#0f766e]" onClick={()=>setTab("dashboard")}>Go to Pending Work</Button></CardContent></Card>}
            </TabsContent>
          </Tabs>
        </div>
      </div>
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
      <CardHeader className="bg-teal-50/70 border-b pb-4"><CardTitle className="text-base font-black flex items-center gap-2"><HeartPulse className="h-5 w-5 text-[#0f766e]"/>{row.patient?.full_name} · {row.patient?.mrn || row.patient?.hospital_file_number} <Badge className="bg-[#0f766e] text-white text-[10px] ml-2">Single Patient Mode - Seeded Options</Badge></CardTitle><p className="text-xs text-slate-500">Chief Complaint: <span className="text-slate-800">{row.chief_complaint || "No complaint recorded"}</span> • Phone: {row.patient?.phone || "—"} • Select chip or type to edit</p></CardHeader>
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
          <Textarea rows={3} className="bg-white text-sm rounded-xl" placeholder="Enter clinical notes or observations... or click chips above to seed, then edit" value={notes} onChange={(e) => setNotes(e.target.value)} />
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <Button size="sm" variant="outline" className="rounded-xl text-xs font-bold border-slate-200 h-11" disabled={busy} onClick={() => save(false)}>Save Vitals Only</Button>
          <Button size="sm" className="bg-[#0f766e] hover:bg-teal-800 text-white rounded-xl text-sm font-bold shadow-md h-11 px-6" disabled={busy} onClick={() => save(true)}><SendHorizontal className="w-4 h-4 mr-2"/>{busy ? "Sending..." : "Save & Send to Doctor → Back to List"}</Button>
        </div>
        <p className="text-[11px] text-slate-400">Seeded options are selectable chips - click to fill, then you can edit the box. Datalist also allows typing.</p>
      </CardContent>
    </Card>
  );
}
