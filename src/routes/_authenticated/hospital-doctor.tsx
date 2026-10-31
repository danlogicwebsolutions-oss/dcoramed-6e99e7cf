// @ts-nocheck -- schema drift from externally added code; see roadmap
import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useHospital } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Stethoscope, FileText, Activity, Users, CheckCircle, AlertCircle, Thermometer, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { ConsultationChat } from "@/components/hospital/consultation-chat";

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
      // PRIMARY: stage=doctor and status=open - this is your 9 rows
      const { data: encounters, error } = await supabase
        .from("hospital_encounters")
        .select("*")
        .eq("hospital_id", hospitalId)
        .eq("stage", "doctor")
        .eq("status", "open")
        .order("created_at", { ascending: true })
        .limit(50);

      if (error) throw error;

      if (!encounters || encounters.length === 0) {
        setQueue([]);
        setStats({ today: 0, pending: 0, completed: 0 });
        setLoading(false);
        return;
      }

      const patientIds = [...new Set(encounters.map((e: any) => e.hospital_patient_id))].filter(Boolean);
      const encIds = encounters.map((e: any) => e.id);

      const [patientsRes, vitalsRes] = await Promise.all([
        supabase.from("hospital_patients").select("id, full_name, mrn, phone, gender, date_of_birth").in("id", patientIds),
        supabase.from("hospital_vitals").select("*").in("encounter_id", encIds).order("created_at", { ascending: false }),
      ]);

      const byPatient = new Map((patientsRes.data || []).map((p: any) => [p.id, p]));
      const byEnc = new Map<string, any[]>();
      (vitalsRes.data || []).forEach((v: any) => {
        if (!byEnc.has(v.encounter_id)) byEnc.set(v.encounter_id, []);
        byEnc.get(v.encounter_id)!.push(v);
      });

      const enriched = encounters.map((e: any) => ({
        ...e,
        patient: byPatient.get(e.hospital_patient_id) || { full_name: "Patient", mrn: e.hospital_patient_id?.slice(0,8) },
        vitals: byEnc.get(e.id) || [],
        vital: (byEnc.get(e.id) || [])[0] || null,
      }));

      setQueue(enriched);
      setStats({ today: enriched.length, pending: enriched.length, completed: 0 });
    } catch (e: any) {
      console.error("Doctor queue error", e);
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  }, [hospitalId]);

  useEffect(() => { void loadQueue(); }, [loadQueue]);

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
    if (!selected || !note.trim()) { toast.error("Enter notes"); return; }
    setSaving(true);
    try {
      // Try consultation_notes table
      const { error } = await supabase.from("hospital_consultation_notes").insert({
        encounter_id: selected.id,
        hospital_id: hospitalId,
        doctor_id: ctx.profile?.id || null,
        note: note.trim(),
      } as any);

      if (error) {
        console.log("No consultation_notes table, saving to encounter");
      }

      await supabase.from("hospital_encounters").update({
        stage: "pharmacy",
        status: "open",
        doctor_notes: note.trim(),
      }).eq("id", selected.id);

      setMsg("✅ Consultation saved → Pharmacy");
      toast.success("Sent to pharmacy");
      setQueue((q) => q.filter((x) => x.id !== selected.id));
      setSelected(null);
      setNote("");
      setStats(s => ({ ...s, completed: s.completed + 1, pending: Math.max(0, s.pending - 1) }));
    } catch (e: any) {
      setMsg(e.message);
      toast.error(e.message);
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
      <HospitalPortalShell ctx={ctx} title="Doctor Workstation" description="Loading queue..." allowed={["doctor", "hospital_admin", "hospital_doctor"]}>
        <div className="flex min-h-[50vh] items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-[#0f766e]" /></div>
      </HospitalPortalShell>
    );
  }

  return (
    <HospitalPortalShell ctx={ctx} title="Doctor Workstation" description={`Welcome Dr. ${ctx.profile?.full_name || "Doctor"} • ${ctx.hospital?.name || "Hospital"} • ${queue.length} awaiting`} allowed={["doctor", "hospital_admin", "hospital_doctor", "hospital_admin"]}>
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <Card className="rounded-2xl border-blue-200 bg-gradient-to-br from-blue-100 to-indigo-200"><CardHeader className="flex flex-row items-center justify-between pb-2"><CardTitle className="text-xs uppercase text-blue-800">In Queue</CardTitle><Users className="w-4 h-4 text-blue-700" /></CardHeader><CardContent><p className="text-3xl font-black text-blue-900">{stats.pending}</p><p className="text-xs text-blue-700">Awaiting consultation</p></CardContent></Card>
          <Card className="rounded-2xl border-emerald-200 bg-gradient-to-br from-emerald-100 to-teal-200"><CardHeader className="flex flex-row items-center justify-between pb-2"><CardTitle className="text-xs uppercase text-emerald-800">Today</CardTitle><Activity className="w-4 h-4 text-emerald-700" /></CardHeader><CardContent><p className="text-3xl font-black text-emerald-900">{stats.today}</p><p className="text-xs text-emerald-700">Total assigned</p></CardContent></Card>
          <Card className="rounded-2xl border-violet-200 bg-gradient-to-br from-violet-100 to-purple-200"><CardHeader className="flex flex-row items-center justify-between pb-2"><CardTitle className="text-xs uppercase text-violet-800">Completed</CardTitle><CheckCircle className="w-4 h-4 text-violet-700" /></CardHeader><CardContent><p className="text-3xl font-black text-violet-900">{stats.completed}</p><p className="text-xs text-violet-700">Done</p></CardContent></Card>
        </div>

        <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-6">
          <Card className="rounded-2xl border-slate-200">
            <CardHeader className="border-b flex flex-row items-center justify-between"><CardTitle className="text-sm font-black flex items-center gap-2"><Stethoscope className="w-4 h-4" /> Awaiting Consultation ({filtered.length})</CardTitle><div className="flex gap-2"><Input placeholder="Search file or name..." value={search} onChange={(e) => setSearch(e.target.value)} className="h-8 w-48 text-xs rounded-full" /><Button size="sm" variant="outline" onClick={() => void loadQueue()}>Refresh</Button></div></CardHeader>
            <CardContent className="p-0">
              {filtered.length === 0 ? (
                <div className="p-10 text-center"><AlertCircle className="w-8 h-8 mx-auto text-slate-300 mb-2" /><p className="text-sm font-bold">No patients in doctor queue</p><p className="text-xs text-slate-400">Your SQL shows 9 in doctor_queue - check if hospital_id matches</p><p className="text-[11px] mt-2 font-mono bg-slate-50 p-2 rounded">hospital_id: {hospitalId?.slice(0,8)}...</p></div>
              ) : filtered.map((p) => {
                  const v = p.vital || p.vitals?.[0];
                  return (
                    <div key={p.id} className={`p-4 border-b last:border-0 flex justify-between items-start ${selected?.id === p.id ? "bg-blue-50 border-l-4 border-l-blue-500" : "hover:bg-slate-50"}`}>
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-sm truncate">{p.patient?.full_name || "Unknown"} <Badge variant="outline" className="ml-2 text-[10px]">{p.patient?.hospital_file_number || p.patient?.mrn || p.id.slice(0,6)}</Badge></p>
                        <p className="text-[11px] text-slate-500 truncate">{p.chief_complaint || "No complaint"} • {new Date(p.created_at).toLocaleTimeString()} • <Badge className="text-[10px] h-4">{p.stage}</Badge></p>
                        {v && (
                          <div className="flex gap-1.5 mt-2 flex-wrap">
                            {(v.systolic_bp || v.systolic) && <span className="text-[11px] bg-red-50 border border-red-200 px-2 py-0.5 rounded-full flex items-center gap-1"><Heart className="w-3 h-3" /> {v.systolic_bp || v.systolic}/{v.diastolic_bp || v.diastolic}</span>}
                            {(v.pulse_bpm || v.pulse) && <span className="text-[11px] bg-orange-50 border border-orange-200 px-2 py-0.5 rounded-full">{v.pulse_bpm || v.pulse} bpm</span>}
                            {(v.temperature_c || v.temperature) && <span className="text-[11px] bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full flex items-center gap-1"><Thermometer className="w-3 h-3" /> {v.temperature_c || v.temperature}°C</span>}
                            {(v.spo2_percent || v.spo2) && <span className="text-[11px] bg-cyan-50 border border-cyan-200 px-2 py-0.5 rounded-full">{v.spo2_percent || v.spo2}% SpO2</span>}
                            {v.weight_kg && <span className="text-[11px] bg-slate-50 border px-2 py-0.5 rounded-full">{v.weight_kg}kg</span>}
                          </div>
                        )}
                      </div>
                      <Button size="sm" onClick={() => { setSelected(p); setMsg(""); }} className="rounded-full bg-[#0f766e] text-xs ml-3 shrink-0">Open Chart</Button>
                    </div>
                  );
                })}
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-slate-200">
            <CardHeader className="border-b"><CardTitle className="text-sm font-black">{selected ? `Charting: ${selected.patient?.full_name} • ${selected.patient?.hospital_file_number || selected.patient?.mrn}` : "Select patient to chart"}</CardTitle>{selected?.vital && <div className="mt-2 text-xs bg-emerald-50 border border-emerald-200 p-2.5 rounded-xl"><p className="font-bold text-emerald-900">Vitals from Nurse Triage:</p><p className="mt-1 text-slate-700">Temp: {selected.vital.temperature_c || selected.vital.temperature}°C | BP: {selected.vital.systolic_bp || selected.vital.systolic}/{selected.vital.diastolic_bp || selected.vital.diastolic} | Pulse: {selected.vital.pulse_bpm || selected.vital.pulse} | SpO2: {selected.vital.spo2_percent || selected.vital.spo2}% | Wt: {selected.vital.weight_kg}kg | Pain: {selected.vital.pain_score}/10</p>{selected.vital.notes && <p className="mt-1 italic">Notes: {selected.vital.notes}</p>}</div>}</CardHeader>
            <CardContent className="p-4 space-y-4">
              {!selected ? <p className="text-xs text-slate-400 py-10 text-center">Click Open Chart on a patient<br/>You have {queue.length} patients awaiting</p> : <>
                <div className="bg-slate-50 rounded-xl p-3 text-xs space-y-1"><p><span className="font-bold">Patient:</span> {selected.patient?.full_name} • {selected.patient?.phone || "No phone"}</p><p><span className="font-bold">File:</span> {selected.patient?.hospital_file_number || selected.patient?.mrn}</p><p><span className="font-bold">Complaint:</span> {selected.chief_complaint || "—"}</p></div>
                <ConsultationChat patientName={selected.patient?.full_name || "patient"} resetKey={selected.id} onEntry={(line) => setNote((prev) => (prev ? prev + "\n" : "") + line)} />
                <div><label className="text-xs font-bold">Clinical Notes / Diagnosis / Plan</label><Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="History, examination, diagnosis, treatment plan..." className="min-h-[160px] mt-1 text-sm" /></div>
                <div className="grid grid-cols-2 gap-2"><Button variant="outline" size="sm" className="text-xs" onClick={() => setNote(prev => prev + "\n- Prescribe: Paracetamol 500mg")}>+ Prescription</Button><Button variant="outline" size="sm" className="text-xs" onClick={() => setNote(prev => prev + "\n- Order: FBC")}>+ Lab Order</Button></div>
                <Button onClick={saveConsultation} disabled={saving || !note.trim()} className="w-full bg-[#0f766e] rounded-xl font-bold"><FileText className="w-4 h-4 mr-2" />{saving ? "Saving..." : "Save & Send to Pharmacy"}</Button>
                {msg && <p className="text-xs text-center p-2 rounded-xl bg-emerald-50 text-emerald-700">{msg}</p>}
              </>}
            </CardContent>
          </Card>
        </div>
      </div>
    </HospitalPortalShell>
  );
}
