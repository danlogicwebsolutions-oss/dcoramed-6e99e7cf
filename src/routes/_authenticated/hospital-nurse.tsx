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
import { HeartPulse, Clock3, Users, ClipboardCheck, Activity, SendHorizontal, RefreshCw, ArrowLeft } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import StaffSessionBanner from "@/components/StaffSessionBanner";
import { pageMeta } from "@/lib/page-meta";

export const Route = createFileRoute("/_authenticated/hospital-nurse")({
  head: () => pageMeta("Hospital Nurse Workstation", "Record hospital patient vitals and manage the triage queue."),
  component: NurseStation,
});

type Row = {
  id: string;
  chief_complaint: string | null;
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
      .select("id, hospital_patient_id, chief_complaint, created_at, patient:hospital_patients(id, mrn, full_name, gender, date_of_birth, phone)")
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
            <p className="text-blue-50 text-xs mt-1">{selectedRow ? `File: ${selectedRow.patient?.mrn || selectedRow.patient?.hospital_file_number} • Phone: ${selectedRow.patient?.phone || "—"} • ${selectedRow.chief_complaint || "No complaint at reception"}` : "Tap a patient below to open their vitals."}</p></div>
            <Button onClick={load} variant="outline" className="bg-[#0056D2] text-white border-blue-600 text-xs font-bold gap-2"><RefreshCw className={`w-3.5 h-3.5 ${loading?'animate-spin':''}`}/>Refresh ({rows.length})</Button>
          </div>

          <Tabs value={tab} onValueChange={setTab} className="space-y-6">
            <TabsList className="bg-white p-1.5 rounded-2xl border flex gap-1 h-auto"><TabsTrigger value="dashboard" className="rounded-xl text-xs font-bold data-[state=active]:bg-[#0056D2] data-[state=active]:text-white">Waiting List ({rows.length})</TabsTrigger><TabsTrigger value="triage" className="rounded-xl text-xs font-bold data-[state=active]:bg-[#0056D2] data-[state=active]:text-white">{selectedRow ? `Vitals: ${selectedRow.patient?.full_name?.split(" ")[0]}` : "Triage"}</TabsTrigger></TabsList>

            <TabsContent value="dashboard">
              {loadError ? <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 flex items-center justify-between gap-3"><span>{loadError}</span><Button size="sm" variant="outline" className="rounded-full shrink-0" onClick={() => void load()}>Retry</Button></div> : null}
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-2xl border bg-white p-4 shadow-sm"><div className="flex items-center gap-2 text-xs font-bold text-slate-500"><HeartPulse className="w-4 h-4 text-[#0056D2]" />Awaiting Triage</div><div className="mt-1 text-2xl font-black">{rows.length}</div><div className="text-xs text-slate-500">Open</div></div>
                <div className="rounded-2xl border bg-white p-4 shadow-sm"><div className="flex items-center gap-2 text-xs font-bold text-slate-500"><Clock3 className="w-4 h-4 text-[#00A69C]" />Today</div><div className="mt-1 text-2xl font-black">{rows.filter((r) => new Date(r.created_at).toDateString() === new Date().toDateString()).length}</div><div className="text-xs text-slate-500">Today</div></div>
                <div className="rounded-2xl border bg-white p-4 shadow-sm"><div className="flex items-center gap-2 text-xs font-bold text-slate-500"><Users className="w-4 h-4 text-[#7C3AED]" />Patients Waiting</div><div className="mt-1 text-2xl font-black">{rows.length}</div><div className="text-xs text-slate-500">Worklist</div></div>
                <div className="rounded-2xl border bg-white p-4 shadow-sm"><div className="flex items-center gap-2 text-xs font-bold text-slate-500"><ClipboardCheck className="w-4 h-4 text-[#DB2777]" />Complaints</div><div className="mt-1 text-2xl font-black">{rows.filter((r) => Boolean(r.chief_complaint)).length}</div><div className="text-xs text-slate-500">With complaint</div></div>
              </div>
              <Card className="mt-4 rounded-2xl"><CardHeader className="pb-2"><CardTitle className="text-sm font-black">Patients Waiting</CardTitle></CardHeader><CardContent className="space-y-2">{rows.length===0?<p className="text-xs text-slate-400">No patients waiting</p>:rows.map((r, idx)=><div key={r.id} onClick={()=>pickPatient(r.id)} className={`p-3 rounded-xl border-l-4 border shadow-sm cursor-pointer hover:opacity-90 ${ROW_COLORS[idx % ROW_COLORS.length]}`}><div className="flex justify-between gap-2"><div><p className="text-sm font-bold text-slate-900">{r.patient?.full_name} · {r.patient?.mrn || r.patient?.hospital_file_number}</p><p className="text-[11px] text-slate-600">{r.chief_complaint || "Vitals and triage pending"}</p></div><Badge className="bg-[#00A69C] text-white text-[10px] h-fit">OPEN</Badge></div></div>)}</CardContent></Card>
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
    <Card id={`triage-${row.id}`} className="rounded-2xl border-2 border-blue-100 shadow-sm overflow-hidden">
      <CardHeader className="bg-blue-50/70 border-b pb-4"><CardTitle className="text-base font-black flex items-center gap-2"><HeartPulse className="h-5 w-5 text-[#0056D2]"/>{row.patient?.full_name} · {row.patient?.mrn || row.patient?.hospital_file_number}</CardTitle><p className="text-xs text-slate-500">Chief Complaint: <span className="text-slate-800">{row.chief_complaint || "No complaint recorded"}</span> • Phone: {row.patient?.phone || "—"}</p></CardHeader>
      <CardContent className="p-6 space-y-6">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries(VITAL_SEED).map(([key, cfg]) => (
            <div key={key} className={`space-y-2 p-3 rounded-2xl border-2 shadow-sm ${cfg.color}`}>
              <Label className="text-xs font-black text-slate-800">{cfg.label}</Label>
              <Input inputMode="decimal" className="bg-white font-semibold text-base h-12 rounded-xl border-2 border-white shadow-sm" value={values[key] ?? ""} onChange={(e) => setValues({ ...values, [key]: e.target.value })} placeholder={cfg.placeholder} />
            </div>
          ))}
        </div>

        <div className="space-y-2">
          <Label className="text-xs font-black">Triage Observations &amp; Notes</Label>
          <Textarea rows={3} className="bg-white text-sm rounded-xl border-2 border-[#00A69C] bg-[#ECFDF5]" placeholder="Enter clinical notes or observations..." value={notes} onChange={(e) => setNotes(e.target.value)} />
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <Button size="sm" className="bg-[#0056D2] hover:bg-[#0056D2] text-white rounded-xl text-sm font-bold shadow-md h-11 px-6" disabled={busy} onClick={() => save(true)}><SendHorizontal className="w-4 h-4 mr-2"/>{busy ? "Sending..." : "Save & Send to Doctor → Back to List"}</Button>
        </div>
      </CardContent>
    </Card>
  );
}
