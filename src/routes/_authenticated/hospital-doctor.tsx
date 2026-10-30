// @ts-nocheck -- schema drift from externally added code; see roadmap
import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useHospital } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Stethoscope, FileText, Activity, Clock, Users, CheckCircle, AlertCircle, Thermometer, Heart, Droplet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/_authenticated/hospital-doctor")({
  component: DoctorWorkspace,
});

function DoctorWorkspace() {
  const ctx = useHospital();
  const hospitalId = ctx.hospital?.id;
  const [loading, setLoading] = useState(true);
  const [queue, setQueue] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [search, setSearch] = useState("");
  const [stats, setStats] = useState({ today: 0, pending: 0, completed: 0 });

  const loadQueue = useCallback(async () => {
    if (!hospitalId) { setLoading(false); return; }
    setLoading(true);
    try {
      // FIXED: Use correct table/columns - hospital_patient_id, status=open, stage=doctor
      const { data: encounters, error } = await supabase
        .from("hospital_encounters")
        .select(`
          id,
          hospital_patient_id,
          stage,
          status,
          chief_complaint,
          created_at,
          patient:hospital_patients!hospital_encounters_hospital_patient_id_fkey(id, full_name, hospital_file_number, mrn, phone, gender, date_of_birth),
          vitals:hospital_vitals(id, temperature, systolic, diastolic, pulse, spo2, weight_kg, height_cm, created_at)
        `)
        .eq("hospital_id", hospitalId)
        .eq("status", "open")
        .in("stage", ["doctor", "triage", "consultation"])
        .order("created_at", { ascending: true })
        .limit(50);

      if (error) {
        console.error("Doctor queue error:", error);
        // Fallback: try simple select without joins
        const { data: fallback } = await supabase
          .from("hospital_encounters")
          .select("*")
          .eq("hospital_id", hospitalId)
          .eq("status", "open")
          .order("created_at", { ascending: true });
        
        // Get patient details manually
        if (fallback && fallback.length > 0) {
          const patientIds = fallback.map((e: any) => e.hospital_patient_id);
          const { data: patients } = await supabase.from("hospital_patients").select("*").in("id", patientIds);
          const { data: vitals } = await supabase.from("hospital_vitals").select("*").in("encounter_id", fallback.map((e: any) => e.id));
          const byPatient = new Map((patients || []).map((p: any) => [p.id, p]));
          const byEncounterVitals = new Map();
          (vitals || []).forEach((v: any) => {
            if (!byEncounterVitals.has(v.encounter_id)) byEncounterVitals.set(v.encounter_id, []);
            byEncounterVitals.get(v.encounter_id).push(v);
          });
          const enriched = fallback.map((e: any) => ({
            ...e,
            patient: byPatient.get(e.hospital_patient_id),
            vitals: byEncounterVitals.get(e.id) || []
          }));
          setQueue(enriched);
          setStats({ today: enriched.length, pending: enriched.length, completed: 0 });
          setLoading(false);
          return;
        }
        setQueue([]);
      } else {
        const list = encounters || [];
        // Only show those that have been triaged (have vitals or stage=doctor)
        const filtered = list.filter((e: any) => e.stage === "doctor" || (e.vitals && e.vitals.length > 0) || e.stage === "triage");
        setQueue(filtered);
        setStats({ today: filtered.length, pending: filtered.length, completed: 0 });
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [hospitalId]);

  useEffect(() => { void loadQueue(); }, [loadQueue]);

  // Realtime - so nurse vitals drop instantly
  useEffect(() => {
    if (!hospitalId) return;
    const channel = supabase
      .channel(`doctor-queue-${hospitalId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "hospital_encounters", filter: `hospital_id=eq.${hospitalId}` }, () => void loadQueue())
      .on("postgres_changes", { event: "*", schema: "public", table: "hospital_vitals", filter: `hospital_id=eq.${hospitalId}` }, () => void loadQueue())
      .subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [hospitalId, loadQueue]);

  const saveConsultation = async () => {
    if (!selected || !note.trim()) return;
    setSaving(true);
    try {
      // Save note - use correct columns
      const { error: noteError } = await supabase.from("hospital_consultation_notes").insert({
        encounter_id: selected.id,
        hospital_id: hospitalId,
        doctor_id: ctx.profile?.id || null,
        note: note.trim(),
      } as any);

      // If consultation_notes table doesn't exist, save to encounters
      if (noteError) {
        console.warn("consultation_notes insert failed, saving to encounter", noteError);
        await supabase.from("hospital_encounters").update({ 
          doctor_notes: note.trim(),
          stage: "pharmacy",
          status: "open"
        }).eq("id", selected.id);
      } else {
        await supabase.from("hospital_encounters").update({ stage: "pharmacy", status: "open" }).eq("id", selected.id);
      }

      setMsg("✅ Consultation saved - sent to pharmacy");
      setQueue((q) => q.filter((x) => x.id !== selected.id));
      setSelected(null);
      setNote("");
      setStats(s => ({ ...s, completed: s.completed + 1, pending: Math.max(0, s.pending - 1) }));
    } catch (e: any) {
      setMsg(e.message);
    } finally {
      setSaving(false);
    }
  };

  const filtered = queue.filter((p) => {
    if (!search) return true;
    const name = (p.patient?.full_name || "").toLowerCase();
    const fileNo = (p.patient?.hospital_file_number || p.patient?.mrn || "").toLowerCase();
    return name.includes(search.toLowerCase()) || fileNo.includes(search.toLowerCase());
  });

  if (loading) {
    return (
      <HospitalPortalShell ctx={ctx} title="Doctor Workstation" description="Loading queue..." allowed={["doctor", "hospital_admin", "hospital_staff", "hospital_doctor"]}>
        <div className="flex min-h-[50vh] items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-[#0f766e]" /></div>
      </HospitalPortalShell>
    );
  }

  return (
    <HospitalPortalShell ctx={ctx} title="Doctor Workstation" description={`Welcome Dr. ${ctx.profile?.full_name || "Doctor"} • ${ctx.hospital?.name || "Hospital"} • ${queue.length} awaiting`} allowed={["doctor", "hospital_admin", "hospital_staff", "hospital_admin", "hospital_doctor"]}>
      <div className="space-y-6">
        {/* Stats - Colorful */}
        <div className="grid gap-4 sm:grid-cols-3">
          <Card className="rounded-2xl border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-100"><CardHeader className="flex flex-row items-center justify-between pb-2"><CardTitle className="text-xs uppercase text-blue-700">In Queue</CardTitle><Users className="w-4 h-4 text-blue-600" /></CardHeader><CardContent><p className="text-3xl font-black text-blue-900">{stats.pending}</p><p className="text-xs text-blue-600">Awaiting consultation</p></CardContent></Card>
          <Card className="rounded-2xl border-emerald-200 bg-gradient-to-br from-emerald-50 to-teal-100"><CardHeader className="flex flex-row items-center justify-between pb-2"><CardTitle className="text-xs uppercase text-emerald-700">Today</CardTitle><Activity className="w-4 h-4 text-emerald-600" /></CardHeader><CardContent><p className="text-3xl font-black text-emerald-900">{stats.today}</p><p className="text-xs text-emerald-600">Total assigned</p></CardContent></Card>
          <Card className="rounded-2xl border-violet-200 bg-gradient-to-br from-violet-50 to-purple-100"><CardHeader className="flex flex-row items-center justify-between pb-2"><CardTitle className="text-xs uppercase text-violet-700">Completed</CardTitle><CheckCircle className="w-4 h-4 text-violet-600" /></CardHeader><CardContent><p className="text-3xl font-black text-violet-900">{stats.completed}</p><p className="text-xs text-violet-600">Done</p></CardContent></Card>
        </div>

        <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-6">
          {/* Queue */}
          <Card className="rounded-2xl border-slate-200">
            <CardHeader className="border-b flex flex-row items-center justify-between"><CardTitle className="text-sm font-black flex items-center gap-2"><Stethoscope className="w-4 h-4" /> Awaiting Consultation ({filtered.length})</CardTitle><Input placeholder="Search VH number or name..." value={search} onChange={(e) => setSearch(e.target.value)} className="h-8 w-56 text-xs rounded-full" /></CardHeader>
            <CardContent className="p-0">
              {filtered.length === 0 ? (
                <div className="p-10 text-center"><AlertCircle className="w-8 h-8 mx-auto text-slate-300 mb-2" /><p className="text-sm text-slate-500 font-bold">No patients in doctor queue</p><p className="text-xs text-slate-400 mt-1">Nurse will send vitals → they will appear here instantly</p><Button size="sm" variant="outline" className="mt-3" onClick={() => void loadQueue()}>Refresh</Button></div>
              ) : (
                filtered.map((p) => {
                  const v = p.vitals?.[0] || p.vitals;
                  return (
                    <div key={p.id} className={`p-4 border-b last:border-0 flex justify-between items-start hover:bg-slate-50 ${selected?.id === p.id ? "bg-blue-50 border-l-4 border-l-blue-500" : ""}`}>
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-sm truncate">{p.patient?.full_name || "Unknown"} <Badge variant="outline" className="ml-2">{p.patient?.hospital_file_number || p.patient?.mrn || "No File"}</Badge></p>
                        <p className="text-[11px] text-slate-500">{p.chief_complaint || "No complaint"} • {new Date(p.created_at).toLocaleTimeString()} • <Badge variant="secondary" className="text-[10px]">{p.stage}</Badge></p>
                        {v && <div className="flex gap-2 mt-2 flex-wrap"><span className="text-[11px] bg-red-50 border border-red-200 px-2 py-0.5 rounded-full flex items-center gap-1"><Heart className="w-3 h-3" /> {v.systolic}/{v.diastolic} mmHg</span><span className="text-[11px] bg-orange-50 border border-orange-200 px-2 py-0.5 rounded-full flex items-center gap-1"><Activity className="w-3 h-3" /> {v.pulse} bpm</span><span className="text-[11px] bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full flex items-center gap-1"><Thermometer className="w-3 h-3" /> {v.temperature}°C</span><span className="text-[11px] bg-cyan-50 border border-cyan-200 px-2 py-0.5 rounded-full">{v.spo2}% SpO2</span></div>}
                      </div>
                      <Button size="sm" onClick={() => { setSelected(p); setMsg(""); }} className="rounded-full bg-[#0f766e] text-xs ml-3 shrink-0">Open Chart</Button>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>

          {/* Charting */}
          <Card className="rounded-2xl border-slate-200">
            <CardHeader className="border-b"><CardTitle className="text-sm font-black">{selected ? `Charting: ${selected.patient?.full_name} • ${selected.patient?.hospital_file_number || selected.patient?.mrn}` : "Select patient to chart"}</CardTitle>{selected?.vitals?.[0] && <div className="mt-2 text-xs bg-slate-50 p-2 rounded-xl"><p className="font-bold">Vitals from Nurse:</p><p>Temp: {selected.vitals[0].temperature}°C | BP: {selected.vitals[0].systolic}/{selected.vitals[0].diastolic} | Pulse: {selected.vitals[0].pulse} | SpO2: {selected.vitals[0].spo2}% | Wt: {selected.vitals[0].weight_kg}kg</p></div>}</CardHeader>
            <CardContent className="p-4 space-y-4">
              {!selected ? (
                <p className="text-xs text-slate-400 py-10 text-center">Click Open Chart on a patient from queue<br/>Vitals from nurse will show here</p>
              ) : (
                <>
                  <div className="bg-slate-50 rounded-xl p-3 text-xs space-y-1">
                    <p><span className="font-bold">Encounter:</span> {selected.id.slice(0,8)}...</p>
                    <p><span className="font-bold">Patient:</span> {selected.patient?.full_name} • {selected.patient?.phone}</p>
                    <p><span className="font-bold">Complaint:</span> {selected.chief_complaint || "—"}</p>
                    <p><span className="font-bold">Time:</span> {new Date(selected.created_at).toLocaleString()}</p>
                  </div>
                  <div>
                    <label className="text-xs font-bold">Clinical Notes / Diagnosis / Plan</label>
                    <Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="History, examination findings, diagnosis, treatment plan..." className="min-h-[160px] mt-1 text-sm" />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Button variant="outline" size="sm" className="text-xs" onClick={() => setNote(prev => prev + "\n- Prescribe: Paracetamol 500mg")}>+ Prescription</Button>
                    <Button variant="outline" size="sm" className="text-xs" onClick={() => setNote(prev => prev + "\n- Order: Full Blood Count")}>+ Lab Order</Button>
                  </div>
                  <Button onClick={saveConsultation} disabled={saving || !note.trim()} className="w-full bg-[#0f766e] rounded-xl font-bold"><FileText className="w-4 h-4 mr-2" />{saving ? "Saving..." : "Save & Send to Pharmacy"}</Button>
                  {msg && <p className="text-xs text-center p-2 rounded-xl bg-emerald-50 text-emerald-700">{msg}</p>}
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </HospitalPortalShell>
  );
}
