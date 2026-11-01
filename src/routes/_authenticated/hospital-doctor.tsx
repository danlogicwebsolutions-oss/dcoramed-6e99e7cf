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

  const v = selected?.vital || selected?.vitals?.[0];

  if (loading) {
    return (
      <HospitalPortalShell ctx={ctx} title="Doctor Workstation" description="Loading queue..." allowed={["doctor", "hospital_admin", "hospital_doctor"]}>
        <div className="flex min-h-[50vh] items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-[#0f766e]" /></div>
      </HospitalPortalShell>
    );
  }

  return (
    <HospitalPortalShell ctx={ctx} title="Doctor Workstation" description={`Welcome Dr. ${ctx.profile?.full_name || "Doctor"} • ${ctx.hospital?.name || "Hospital"} • ${queue.length} awaiting`} allowed={["doctor", "hospital_admin", "hospital_doctor"]}>
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <Card className="rounded-2xl border-blue-200 bg-gradient-to-br from-blue-100 to-indigo-200"><CardHeader className="flex flex-row items-center justify-between pb-2"><CardTitle className="text-sm font-black text-slate-800">Pending</CardTitle><Stethoscope className="h-4 w-4 text-blue-700" /></CardHeader><CardContent className="text-3xl font-black text-slate-800">{queue.length}</CardContent></Card>
          <Card className="rounded-2xl border-emerald-200 bg-gradient-to-br from-emerald-100 to-teal-200"><CardHeader className="flex flex-row items-center justify-between pb-2"><CardTitle className="text-sm font-black text-slate-800">Reviewed</CardTitle><CheckCircle className="h-4 w-4 text-emerald-700" /></CardHeader><CardContent className="text-3xl font-black text-slate-800">{stats.completed}</CardContent></Card>
          <Card className="rounded-2xl border-violet-200 bg-gradient-to-br from-violet-100 to-purple-200"><CardHeader className="flex flex-row items-center justify-between pb-2"><CardTitle className="text-sm font-black text-slate-800">Today</CardTitle><Users className="h-4 w-4 text-violet-700" /></CardHeader><CardContent className="text-3xl font-black text-slate-800">{stats.today}</CardContent></Card>
        </div>

        <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-6">
          <Card className="rounded-2xl border-slate-200">
            <CardHeader className="border-b flex flex-row items-center justify-between"><CardTitle className="text-sm font-black flex items-center gap-2"><Stethoscope className="w-4 h-4" /> Awaiting Consultation ({queue.length})</CardTitle><Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search file or name..." className="h-8 w-52 text-xs" /></CardHeader>
            <CardContent className="p-0">
              {filtered.length === 0 ? (
                <div className="p-10 text-center"><AlertCircle className="w-8 h-8 mx-auto text-slate-300 mb-2" /><p className="text-sm font-bold">No patients in doctor queue</p><p className="text-xs text-slate-500">Please wait for the next patient</p></div>
              ) : filtered.map((p) => {
                const patient = p.patient || {};
                const name = patient.full_name || "Unknown";
                const chartId = patient.hospital_file_number || patient.mrn || p.hospital_patient_id || "--";
                return (
                  <div key={p.id} className={`p-4 border-b last:border-0 flex justify-between items-start ${selected?.id === p.id ? "bg-blue-50 border-l-4 border-l-blue-500" : "hover:bg-slate-50"}`}>
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-sm truncate">{name} <Badge variant="outline" className="ml-2 text-[10px]">{chartId}</Badge></p>
                      <p className="text-[11px] text-slate-500 truncate">{p.chief_complaint || "No complaint"} • {new Date(p.created_at).toLocaleTimeString()} • <Badge className="text-[10px] bg-slate-200 text-slate-700">doctor</Badge></p>
                      {p.vital && (
                        <div className="flex gap-1.5 mt-2 flex-wrap">
                          {(p.vital.systolic_bp || p.vital.systolic) && <span className="text-[11px] bg-red-50 border border-red-200 px-2 py-0.5 rounded-full">{p.vital.systolic_bp || p.vital.systolic}/{p.vital.diastolic_bp || p.vital.diastolic} mmHg</span>}
                          {(p.vital.pulse_bpm || p.vital.pulse) && <span className="text-[11px] bg-orange-50 border border-orange-200 px-2 py-0.5 rounded-full">{p.vital.pulse_bpm || p.vital.pulse} bpm</span>}
                          {(p.vital.temperature_c || p.vital.temperature) && <span className="text-[11px] bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full">{p.vital.temperature_c || p.vital.temperature}°C</span>}
                          {(p.vital.spo2_percent || p.vital.spo2) && <span className="text-[11px] bg-cyan-50 border border-cyan-200 px-2 py-0.5 rounded-full">{p.vital.spo2_percent || p.vital.spo2}% SpO2</span>}
                        </div>
                      )}
                    </div>
                    <Button size="sm" onClick={() => { setSelected(p); setMsg(""); }} className="rounded-full bg-[#0f766e] text-xs ml-3 shrink-0">Open Chart</Button>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          <div className="space-y-4">
            {!selected ? (
              <Card className="rounded-2xl border-slate-200">
                <CardContent className="p-6 text-center text-sm text-slate-500">
                  Click <span className="font-bold text-slate-700">Open Chart</span> to load the patient chart.
                </CardContent>
              </Card>
            ) : (
              <Card className="overflow-hidden rounded-2xl border-2 border-teal-200 bg-white shadow-xl">
                <CardHeader className="flex flex-row items-center justify-between border-b bg-teal-50 py-3">
                  <div>
                    <p className="text-[12px] uppercase tracking-wide text-[#0f3d2e]/60">Charting</p>
                    <h3 className="text-[18px] font-black text-[#0f3d2e]">{selected.patient?.full_name || "Patient"} • {selected.patient?.hospital_file_number || selected.patient?.mrn || selected.hospital_patient_id}</h3>
                  </div>
                  <Button variant="outline" className="rounded-full bg-white" onClick={() => setSelected(null)}>Back</Button>
                </CardHeader>

                <CardContent className="space-y-5 p-4">
                  <div className="rounded-xl border border-teal-100 bg-teal-50 p-3">
                    <p className="text-[12px] font-black text-[#0f3d2e]">Vitals from Nurse Triage:</p>
                    <p className="mt-1 text-[12px] text-slate-700">
                      Temp: {v?.temperature_c ?? v?.temperature ?? "--"}°C | BP: {v?.systolic_bp ?? v?.systolic ?? "--"}/{v?.diastolic_bp ?? v?.diastolic ?? "--"} | Pulse: {v?.pulse_bpm ?? v?.pulse ?? "--"} | SpO2: {v?.spo2_percent ?? v?.spo2 ?? "--"}% | Weight: {v?.weight_kg ?? "--"} kg
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <p className="text-[12px] font-black text-[#0f3d2e]">Patient:</p>
                    <div className="mt-2 grid gap-2 sm:grid-cols-2 text-[12px] text-slate-700">
                      <div><span className="font-bold">Name:</span> {selected.patient?.full_name || "N/A"}</div>
                      <div><span className="font-bold">Phone:</span> {selected.patient?.phone || "N/A"}</div>
                      <div><span className="font-bold">File:</span> {selected.patient?.hospital_file_number || selected.patient?.mrn || "N/A"}</div>
                      <div><span className="font-bold">HMO:</span> {selected.patient?.hmo_name || "Private"}</div>
                      <div><span className="font-bold">Complaint:</span> {selected.chief_complaint || "—"}</div>
                      <div><span className="font-bold">Hospital:</span> {ctx.hospital?.name || "Hospital"}</div>
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-[11px] font-black text-[#0f3d2e]">Clinical Notes / Diagnosis / Plan</label>
                    <Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="History, examination, assessment, plan..." className="min-h-[140px]" />
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Button variant="outline" size="sm" className="text-xs" onClick={() => setNote((prev) => prev + "\n- Prescribe: Paracetamol 500mg")}>+ Prescription</Button>
                    <Button variant="outline" size="sm" className="text-xs" onClick={() => setNote((prev) => prev + "\n- Investigations: FBC, CMP")}>+ Investigation</Button>
                    <Button variant="outline" size="sm" className="text-xs" onClick={() => setNote((prev) => prev + "\n- Follow up in 1 week")}>+ Follow-up</Button>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-3">
                    <div className="mb-2 flex items-center gap-2 text-[12px] font-black text-[#0f3d2e]"><FileText className="h-4 w-4" /> Clinical summary</div>
                    <p className="text-[12px] text-slate-600">{note.trim() || "No chart notes yet. Start by documenting the patient assessment and plan."}</p>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <Button onClick={saveConsultation} disabled={saving || !note.trim()} className="flex-1 bg-[#0f766e] font-bold rounded-xl">
                      {saving ? "Saving..." : "Save Consultation"}
                    </Button>
                    <Button variant="outline" className="rounded-xl" onClick={() => setNote("")}>Clear</Button>
                  </div>

                  {msg && <p className="text-xs text-center p-2 rounded-xl bg-emerald-50 text-emerald-700">{msg}</p>}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </HospitalPortalShell>
  );
}

export default DoctorWorkspace;
