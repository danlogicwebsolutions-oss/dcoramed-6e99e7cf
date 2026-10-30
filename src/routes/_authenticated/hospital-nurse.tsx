import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useHospital } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { HeartPulse, Clock3, Users, ClipboardCheck, Activity, SendHorizontal, RefreshCw, ArrowLeft, User } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DepartmentDashboard } from "@/components/hospital/department-dashboard";

export const Route = createFileRoute("/_authenticated/hospital-nurse")({
  head: () => ({
    meta: [
      { title: "Hospital Triage & Vitals — D-Coramed" },
      { name: "description", content: "Nurse triage station: record patient vitals, capture triage notes and move patients to the doctor's queue." },
    ],
  }),
  component: NurseStation,
});

type Row = {
  id: string;
  chief_complaint: string | null;
  created_at: string;
  hospital_patient_id?: string;
  patient: { id?: string; mrn: string; full_name: string; gender: string | null; date_of_birth: string | null; phone?: string | null; hospital_file_number?: string } | null;
};

const VITAL_FIELDS = [
  { key: "temperature_c", label: "Temperature (°C)" },
  { key: "pulse_bpm", label: "Pulse (bpm)" },
  { key: "respiratory_rate", label: "Respiratory rate" },
  { key: "systolic_bp", label: "Systolic BP" },
  { key: "diastolic_bp", label: "Diastolic BP" },
  { key: "spo2_percent", label: "SpO₂ (%)" },
  { key: "weight_kg", label: "Weight (kg)" },
  { key: "height_cm", label: "Height (cm)" },
  { key: "blood_glucose_mmol", label: "Glucose (mmol/L)" },
  { key: "pain_score", label: "Pain score (0-10)" },
  { key: "muac_cm", label: "MUAC (cm)" },
] as const;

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
    if (error) { setLoadError("Could not load the triage queue: " + error.message); return; }
    setLoadError(null);
    setRows((data ?? []) as unknown as Row[]);
    // If selected patient was sent to doctor, clear selection and go back to dashboard
    if (selectedId && !(data as any)?.find((r: any) => r.id === selectedId)) {
      setSelectedId(null);
      setTab("dashboard");
    }
  }, [hospitalId, selectedId]);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    if (!hospitalId) return;
    const channel = supabase.channel(`nurse-dashboard-${hospitalId}`).on("postgres_changes", { event: "*", schema: "public", table: "hospital_encounters", filter: `hospital_id=eq.${hospitalId}` }, () => void load()).subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [hospitalId, load]);

  const pickPatient = (id: string) => {
    setSelectedId(id);
    setTab("triage");
    setTimeout(() => document.getElementById(`triage-${id}`)?.scrollIntoView({ behavior: "start" }), 100);
  };

  const selectedRow = rows.find(r => r.id === selectedId) || null;
  const displayRows = selectedId ? rows.filter(r => r.id === selectedId) : [];

  return (
    <HospitalPortalShell
      module="private_emr"
      ctx={ctx}
      title="Triage & Vitals"
      description="Take vitals for every waiting patient, then send them into the doctor's queue."
      allowed={["nurse", "hospital_admin", "receptionist", "hospital_nurse"]}
    >
      <div className="space-y-6">
        <div className="bg-[#0f766e] text-white rounded-3xl p-6 shadow-sm border border-teal-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-teal-200 text-xs font-bold uppercase tracking-wider mb-1">
              <Activity className="w-4 h-4" /> {hospitalName} • Nursing Station {selectedRow ? `• ${selectedRow.patient?.full_name}` : ""}
            </div>
            <h1 className="text-2xl font-black tracking-tight">{selectedRow ? `Vitals: ${selectedRow.patient?.full_name}` : "Patient Triage & Vital Signs Matrix"}</h1>
            <p className="text-teal-100 text-xs mt-1">{selectedRow ? `File: ${selectedRow.patient?.mrn || selectedRow.patient?.hospital_file_number} • Complaint: ${selectedRow.chief_complaint || "No complaint"}` : "Record comprehensive clinical vitals, capture observations, and advance patients to the physician consultation queue."}</p>
          </div>
          <Button onClick={load} variant="outline" className="bg-teal-800 hover:bg-teal-900 text-white border-teal-600 text-xs font-bold gap-2">
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh Queue ({rows.length})
          </Button>
        </div>

        <Tabs value={tab} onValueChange={setTab} className="space-y-6">
          <TabsList className="bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm flex gap-1 h-auto">
            <TabsTrigger value="dashboard" className="rounded-xl text-xs font-bold data-[state=active]:bg-[#0f766e] data-[state=active]:text-white">Dashboard - Pending Work</TabsTrigger>
            <TabsTrigger value="triage" className="rounded-xl text-xs font-bold data-[state=active]:bg-[#0f766e] data-[state=active]:text-white">
              {selectedRow ? `Vitals: ${selectedRow.patient?.full_name?.split(" ")[0]}` : `Triage Queue (${rows.length})`}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="mt-5">
            <DepartmentDashboard 
              title="Nursing Triage Dashboard" 
              loading={loading} 
              error={loadError} 
              onRetry={() => void load()} 
              metrics={[
                { label: "Awaiting Triage", count: rows.length, detail: "Open patients in the nurse queue", icon: HeartPulse, onOpen: () => setTab("dashboard") },
                { label: "Today's Waiting Visits", count: rows.filter((r) => new Date(r.created_at).toDateString() === new Date().toDateString()).length, detail: "Opened today and awaiting triage", icon: Clock3, onOpen: () => setTab("dashboard") },
                { label: "Patients Waiting", count: rows.length, detail: "Current triage worklist", icon: Users, onOpen: () => setTab("dashboard") },
                { label: "Complaints to Assess", count: rows.filter((r) => Boolean(r.chief_complaint)).length, detail: "Waiting visits with a recorded complaint", icon: ClipboardCheck, onOpen: () => setTab("dashboard") },
              ]} 
              tasks={rows.map((r) => ({ 
                id: r.id, 
                title: `${r.patient?.full_name ?? "Patient"} · ${r.patient?.mrn ?? r.patient?.hospital_file_number ?? ""}`, 
                detail: r.chief_complaint ?? "Vitals and triage pending", 
                onOpen: () => pickPatient(r.id)
              }))} 
            />
            <div className="mt-4 bg-white rounded-2xl border p-4">
              <h3 className="text-sm font-black flex items-center gap-2 mb-3"><User className="w-4 h-4"/> Pending work - Click to open patient</h3>
              <div className="space-y-2">
                {rows.length === 0 ? <p className="text-xs text-slate-400">No pending work</p> : rows.map(r => (
                  <div key={r.id} onClick={() => pickPatient(r.id)} className="p-3 rounded-xl border hover:bg-teal-50 hover:border-teal-200 cursor-pointer flex justify-between items-center">
                    <div><p className="text-sm font-bold">{r.patient?.full_name} · {r.patient?.mrn || r.patient?.hospital_file_number}</p><p className="text-[11px] text-slate-500">{r.chief_complaint || "Vitals and triage pending"}</p></div>
                    <Badge className="bg-teal-600 text-white text-[10px]">OPEN</Badge>
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="triage" className="mt-5 space-y-4">
            {selectedRow ? (
              <>
                <Button size="sm" variant="outline" className="rounded-full text-xs gap-2" onClick={() => { setSelectedId(null); setTab("dashboard"); }}>
                  <ArrowLeft className="w-3.5 h-3.5"/> Back to Pending Work ({rows.length})
                </Button>
                <TriageCard key={selectedRow.id} row={selectedRow} hospitalId={hospitalId!} userId={user?.id ?? null} onDone={async () => { setSelectedId(null); setTab("dashboard"); await load(); }} />
              </>
            ) : displayRows.length === 0 ? (
              <Card className="rounded-2xl border-slate-200 shadow-sm"><CardContent className="p-12 text-center"><p className="text-sm font-bold">No patient selected</p><p className="text-xs text-slate-400 mt-1">Go to Dashboard → Pending work → Click a patient to open vitals</p><Button size="sm" className="mt-4 rounded-full bg-[#0f766e]" onClick={() => setTab("dashboard")}>Go to Pending Work</Button></CardContent></Card>
            ) : null}
          </TabsContent>
        </Tabs>
      </div>
    </HospitalPortalShell>
  );
}

function TriageCard({ row, hospitalId, userId, onDone }: { row: Row; hospitalId: string; userId: string | null; onDone: () => Promise<void> }) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);

  async function save(advance: boolean) {
    setBusy(true);
    try {
      const payload: any = { hospital_id: hospitalId, encounter_id: row.id, notes: notes.trim() || null };
      for (const f of VITAL_FIELDS) {
        const raw = values[f.key];
        if (raw !== undefined && raw !== "" && raw !== "-") {
          const num = Number(raw);
          if (!isNaN(num)) payload[f.key] = num;
        }
      }
      const { error } = await supabase.from("hospital_vitals").insert(payload);
      if (error) throw error;
      
      if (advance) {
        const { error: e2 } = await supabase.from("hospital_encounters").update({ stage: "doctor", status: "open" }).eq("id", row.id).eq("hospital_id", hospitalId);
        if (e2) throw e2;
      }
      toast.success(advance ? `✅ ${row.patient?.full_name} → Doctor queue` : "Vitals saved");
      setValues({}); setNotes(""); await onDone();
    } catch (err: any) {
      toast.error("Vitals save failed: " + err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card id={`triage-${row.id}`} className="rounded-2xl border-slate-200 shadow-sm overflow-hidden border-2 border-teal-200">
      <CardHeader className="border-b border-slate-100 bg-teal-50/50 pb-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2 text-base font-extrabold text-slate-900">
            <HeartPulse className="h-5 w-5 text-[#0f766e]" />
            {row.patient?.full_name ?? "Patient"} · <span className="font-mono text-teal-800 text-sm">{row.patient?.mrn ?? row.patient?.hospital_file_number ?? ""}</span>
            <Badge className="bg-[#0f766e] text-white text-[10px] ml-2">Single Patient Mode</Badge>
          </CardTitle>
          <Badge variant="outline" className="bg-white text-teal-800 border-teal-200 w-fit text-[10px] font-bold">Awaiting Triage</Badge>
        </div>
        <p className="text-xs text-slate-500 mt-1 font-medium">Chief Complaint: <span className="text-slate-800">{row.chief_complaint ?? "No complaint recorded at reception."}</span> • Phone: {row.patient?.phone || "—"}</p>
      </CardHeader>
      <CardContent className="p-6 space-y-5">
        <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {VITAL_FIELDS.map((f) => (
            <div key={f.key} className="space-y-1.5">
              <Label className="text-xs font-bold text-slate-700" htmlFor={`${row.id}-${f.key}`}>{f.label}</Label>
              <Input id={`${row.id}-${f.key}`} inputMode="decimal" className="bg-slate-50 font-mono text-sm rounded-xl h-11" value={values[f.key] ?? ""} onChange={(e) => setValues({ ...values, [f.key]: e.target.value })} placeholder="—" />
            </div>
          ))}
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs font-bold text-slate-700" htmlFor={`${row.id}-notes`}>Triage Observations & Notes</Label>
          <Textarea id={`${row.id}-notes`} rows={3} className="bg-slate-50 text-sm rounded-xl" placeholder="Enter clinical notes or observations..." value={notes} onChange={(e) => setNotes(e.target.value)} />
        </div>
        <div className="flex flex-wrap gap-3 pt-2">
          <Button size="sm" variant="outline" className="rounded-xl text-xs font-bold border-slate-200 h-10" disabled={busy} onClick={() => save(false)}>Save Vitals Only</Button>
          <Button size="sm" className="bg-[#0f766e] hover:bg-teal-800 text-white rounded-xl text-sm font-bold shadow-md h-11 px-6" disabled={busy} onClick={() => save(true)}>
            <SendHorizontal className="w-4 h-4 mr-2" /> {busy ? "Sending..." : "Save & Send to Doctor → Back to List"}
          </Button>
        </div>
        <p className="text-[11px] text-slate-400">After sending, you will automatically go back to Pending Work to pick next patient</p>
      </CardContent>
    </Card>
  );
}
