// @ts-nocheck
import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useHospital } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Loader2, Stethoscope, FileText, Activity, Clock, Building2, RefreshCw, CheckCircle2, AlertTriangle, Search, User, Heart, Thermometer, Play, Eye, Pill, FlaskConical, Sparkles, X } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/hospital-doctor-dashboard")({
  component: DoctorBeautifulDashboard,
});

function DoctorBeautifulDashboard() {
  const ctx = useHospital();
  const hospitalId = ctx.hospital?.id;
  const hospitalName = ctx.hospital?.name ?? "VICAR SPECIALIST HOSPITAL";
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ today:0, month:0, pres:0, labs:0, avg:0 });
  const [hmoCounts, setHmoCounts] = useState<Record<string, number>>({});
  const [alerts, setAlerts] = useState<any[]>([]);
  const [queue, setQueue] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<any>(null);
  const [note, setNote] = useState("");
  const [diagnosis, setDiagnosis] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    if (!hospitalId) { setLoading(false); return; }
    setLoading(true);
    try {
      const thirty = new Date(); thirty.setDate(thirty.getDate()-30);
      
      const { data: encounters } = await supabase
        .from("hospital_encounters")
        .select("id, hospital_patient_id, stage, status, chief_complaint, created_at, updated_at")
        .eq("hospital_id", hospitalId)
        .eq("stage", "doctor")
        .neq("status", "completed")
        .order("created_at", {ascending:true})
        .limit(100);

      let enriched: any[] = [];
      if (encounters && encounters.length > 0) {
        const patientIds = [...new Set(encounters.map((e:any) => e.hospital_patient_id))].filter(Boolean);
        const encIds = encounters.map((e:any) => e.id);

        const [patientsRes, vitalsRes] = await Promise.all([
          supabase.from("hospital_patients").select("id, full_name, mrn, hospital_file_number, phone, gender, date_of_birth").in("id", patientIds),
          supabase.from("hospital_vitals").select("*").in("encounter_id", encIds).order("created_at", {ascending:false}),
        ]);

        const byPatient = new Map((patientsRes.data || []).map((p:any) => [p.id, p]));
        const byEnc = new Map();
        (vitalsRes.data || []).forEach((v:any) => {
          if (!byEnc.has(v.encounter_id)) byEnc.set(v.encounter_id, []);
          byEnc.get(v.encounter_id).push(v);
        });

        enriched = encounters.map((e:any) => ({
          ...e,
          patient: byPatient.get(e.hospital_patient_id),
          patients: byPatient.get(e.hospital_patient_id),
          vitals: byEnc.get(e.id) || [],
          triage_vitals: byEnc.get(e.id) || [],
          vital: (byEnc.get(e.id) || [])[0] || null,
        }));
      }

      const { data: monthEnc } = await supabase.from("hospital_encounters").select("id, created_at, updated_at").eq("hospital_id", hospitalId).gte("created_at", thirty.toISOString());
      const { data: pres } = await supabase.from("hospital_prescriptions").select("id").eq("hospital_id", hospitalId).gte("created_at", thirty.toISOString());
      const { data: tariffs } = await supabase.from("hmo_tariffs").select("hmo").eq("hospital_id", hospitalId);
      const { data: alertData } = await supabase.from("hmo_unavailable_service_requests").select("*").eq("hospital_id", hospitalId).order("created_at", {ascending:false}).limit(10);

      const counts: Record<string,number> = {};
      (tariffs||[]).forEach((t:any)=> counts[t.hmo]=(counts[t.hmo]||0)+1);
      
      let totalTime=0, valid=0;
      (monthEnc||[]).forEach((e:any)=> { 
        if (e.updated_at && e.created_at) {
          const diff = (new Date(e.updated_at).getTime()-new Date(e.created_at).getTime())/60000;
          if (diff > 0 && diff < 1440) { totalTime+=diff; valid++; }
        }
      });
      
      setQueue(enriched);
      setHmoCounts(counts);
      setAlerts(alertData||[]);
      setStats({ today: enriched.length, month: monthEnc?.length||0, pres: pres?.length||0, labs: 0, avg: valid ? Math.round(totalTime/valid) : 0 });
    } catch(e:any){ console.error(e); toast.error(e.message); } finally { setLoading(false); }
  }, [hospitalId]);

  useEffect(()=>{ void load(); }, [load]);

  useEffect(() => {
    if (!hospitalId) return;
    const channel = supabase.channel(`doctor-dashboard-${hospitalId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "hospital_encounters", filter: `hospital_id=eq.${hospitalId}` }, () => void load())
      .on("postgres_changes", { event: "*", schema: "public", table: "hospital_vitals", filter: `hospital_id=eq.${hospitalId}` }, () => void load())
      .subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [hospitalId, load]);

  const openChart = (item:any) => {
    setSelected(item);
    setNote(item.chief_complaint || "");
    setDiagnosis("");
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const saveConsultation = async () => {
    if (!selected) return;
    if (!note.trim() && !diagnosis.trim()) { toast.error("Enter diagnosis or notes"); return; }
    setSaving(true);
    try {
      // Save consultation
      await supabase.from("hospital_encounters").update({
        stage: "pharmacy",
        status: "open",
        doctor_notes: `Dx: ${diagnosis}\n\nPlan: ${note}`.trim(),
        updated_at: new Date().toISOString(),
      }).eq("id", selected.id);

      // Try save to consultation_notes if table exists
      try {
        await supabase.from("hospital_consultation_notes").insert({
          encounter_id: selected.id,
          hospital_id: hospitalId,
          doctor_id: ctx.profile?.id || null,
          diagnosis: diagnosis,
          note: note,
        } as any);
      } catch {}

      toast.success(`${selected.patient?.full_name} → Sent to Pharmacy`);
      setQueue(q => q.filter(x => x.id !== selected.id));
      setSelected(null);
      setNote("");
      setDiagnosis("");
    } catch(e:any) {
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (<HospitalPortalShell ctx={ctx} title="Doctor Work Station" allowed={["hospital_admin","hospital_it","doctor"]}><div className="flex min-h-[50vh] items-center justify-center gap-2"><Loader2 className="h-6 w-6 animate-spin text-teal-600"/> Loading...</div></HospitalPortalShell>);

  const totalServices = Object.values(hmoCounts).reduce((a,b)=>a+b,0);
  const filteredQueue = queue.filter((q:any)=> {
    const name = (q.patient?.full_name || "").toLowerCase();
    const mrn = (q.patient?.mrn || q.patient?.hospital_file_number || "").toLowerCase();
    return name.includes(search.toLowerCase()) || mrn.includes(search.toLowerCase());
  });

  return (
    <HospitalPortalShell ctx={ctx} title="Doctor Work Station" description="Beautiful Analytic + Open Work Station - VICAR" allowed={["hospital_admin","hospital_it","doctor","hospital_doctor"]}>
      <div className="space-y-5">
        <div className="rounded-[28px] p-[1.5px] bg-gradient-to-r from-teal-600 via-emerald-500 to-teal-600 shadow-xl">
          <div className="rounded-[26px] bg-gradient-to-br from-[#0f766e] via-[#0f766e] to-[#115e59] p-6 text-white relative overflow-hidden">
            <div className="relative flex flex-col md:flex-row justify-between gap-4">
              <div><div className="flex items-center gap-2 text-teal-200 text-[11px] font-black tracking-widest uppercase"><Building2 className="w-4 h-4"/> {hospitalName} • DOCTOR • {Object.keys(hmoCounts).length} HMOS • {totalServices} SERVICES COVERED</div><h1 className="text-[28px] font-black mt-1 flex items-center gap-2"><Stethoscope className="w-7 h-7 text-yellow-300"/> Doctor Work Station + Analytics</h1><p className="text-teal-100 text-xs mt-1 flex items-center gap-1.5"><Sparkles className="w-3.5 h-3.5"/> Live queue: {queue.length} • Vitals from nurse visible</p></div>
              <Button onClick={load} size="sm" className="rounded-full bg-white text-teal-800 hover:bg-teal-50 font-black text-xs h-9 px-4 gap-1.5"><RefreshCw className="w-3.5 h-3.5"/> Refresh ({queue.length})</Button>
            </div>
          </div>
        </div>

        {/* CONSULTATION DRAWER - THIS WAS MISSING */}
        {selected && (
          <Card className="rounded-[22px] border-teal-300 shadow-2xl bg-white border-2 animate-in slide-in-from-top-4">
            <CardHeader className="bg-gradient-to-r from-teal-50 to-emerald-50 border-b flex flex-row justify-between py-4">
              <div className="flex gap-3 items-center">
                <div className="h-12 w-12 rounded-2xl bg-teal-600 text-white grid place-items-center font-black text-lg">{selected.patient?.full_name?.charAt(0) || "P"}</div>
                <div>
                  <CardTitle className="text-base font-black">{selected.patient?.full_name} • {selected.patient?.mrn || selected.patient?.hospital_file_number}</CardTitle>
                  <p className="text-xs text-slate-600 mt-0.5">Complaint: {selected.chief_complaint || "General consultation"} • {selected.patient?.phone || ""} • {selected.patient?.gender || ""} {selected.patient?.date_of_birth ? `• ${new Date().getFullYear() - new Date(selected.patient.date_of_birth).getFullYear()}y` : ""}</p>
                </div>
              </div>
              <Button size="icon" variant="ghost" className="rounded-full" onClick={() => setSelected(null)}><X className="w-4 h-4" /></Button>
            </CardHeader>
            <CardContent className="p-5 space-y-4">
              {/* VITALS FROM NURSE - FIXED NULL ISSUE */}
              {(() => {
                const v = selected.vital || selected.vitals?.[0];
                if (!v) return <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">⚠️ No vitals yet - nurse hasn't taken vitals for this encounter</div>;
                const temp = v.temperature_c ?? v.temperature ?? null;
                const sys = v.systolic_bp ?? v.systolic ?? null;
                const dia = v.diastolic_bp ?? v.diastolic ?? null;
                const pulse = v.pulse_bpm ?? v.pulse ?? null;
                const spo2 = v.spo2_percent ?? v.spo2 ?? null;
                return (
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
                    <div className="p-3 rounded-xl bg-blue-50 border border-blue-200"><p className="text-[10px] font-bold text-blue-700 uppercase">Temp</p><p className="font-black text-sm">{temp ? `${temp}°C` : "—"}</p></div>
                    <div className="p-3 rounded-xl bg-red-50 border border-red-200"><p className="text-[10px] font-bold text-red-700 uppercase">BP</p><p className="font-black text-sm">{sys && dia ? `${sys}/${dia}` : sys ? `${sys}/—` : "—"}</p></div>
                    <div className="p-3 rounded-xl bg-orange-50 border border-orange-200"><p className="text-[10px] font-bold text-orange-700 uppercase">Pulse</p><p className="font-black text-sm">{pulse ? `${pulse} bpm` : "—"}</p></div>
                    <div className="p-3 rounded-xl bg-cyan-50 border border-cyan-200"><p className="text-[10px] font-bold text-cyan-700 uppercase">SpO2</p><p className="font-black text-sm">{spo2 ? `${spo2}%` : "—"}</p></div>
                    <div className="p-3 rounded-xl bg-slate-50 border"><p className="text-[10px] font-bold text-slate-600 uppercase">Weight / Pain</p><p className="font-black text-sm">{v.weight_kg ? `${v.weight_kg}kg` : ""} {v.pain_score ? `Pain ${v.pain_score}/10` : ""}{!v.weight_kg && !v.pain_score ? "—" : ""}</p></div>
                    {v.notes && <div className="col-span-2 md:col-span-5 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs"><b>Nurse Notes:</b> {v.notes}</div>}
                  </div>
                );
              })()}

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-1.5"><Label className="text-xs font-bold">Diagnosis</Label><Input value={diagnosis} onChange={e=>setDiagnosis(e.target.value)} placeholder="e.g. Malaria, Hypertension" className="text-sm h-10" /></div>
                <div className="space-y-1.5"><Label className="text-xs font-bold">Chief Complaint (from reception)</Label><Input value={selected.chief_complaint || ""} disabled className="text-sm h-10 bg-slate-50" /></div>
              </div>

              <div className="space-y-1.5"><Label className="text-xs font-bold">Clinical Notes / History / Examination / Plan</Label><Textarea value={note} onChange={e=>setNote(e.target.value)} placeholder="History, O/E, Investigations, Treatment plan..." className="min-h-[140px] text-sm" /></div>

              <div className="flex gap-2">
                <Button size="sm" variant="outline" className="text-xs h-8" onClick={()=>setNote(p=>p+"\n- Prescribe: Artemether 80mg\n- Labs: MP, FBC")}>+ Quick Prescription</Button>
                <Button size="sm" variant="outline" className="text-xs h-8" onClick={()=>setNote(p=>p+"\n- Order Lab: FBC, U/E, Malaria Parasite")}>+ Lab Order</Button>
              </div>

              <div className="flex gap-3 pt-2">
                <Button className="flex-1 bg-[#0f766e] hover:bg-teal-800 h-11 font-black rounded-xl" disabled={saving} onClick={saveConsultation}><FileText className="w-4 h-4 mr-2" />{saving ? "Saving..." : "Save Consultation & Send to Pharmacy"}</Button>
                <Button variant="outline" className="h-11 rounded-xl" onClick={()=>setSelected(null)}>Cancel</Button>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="rounded-[20px] border-0 shadow-[0_8px_30px_rgba(0,0,0,0.06)] overflow-hidden"><div className="h-1 bg-teal-500"/><CardHeader className="flex flex-row justify-between pb-2"><CardTitle className="text-[11px] font-black text-slate-500 uppercase tracking-wider">Today Active</CardTitle><div className="h-10 w-10 grid place-items-center rounded-2xl bg-teal-50 border border-teal-100"><Clock className="h-5 w-5 text-teal-700"/></div></CardHeader><CardContent><p className="text-[32px] font-black leading-none">{stats.today}</p><p className="text-[11px] text-slate-500 mt-2">Live queue now</p></CardContent></Card>
          <Card className="rounded-[20px] border-0 shadow-[0_8px_30px_rgba(0,0,0,0.06)] overflow-hidden"><div className="h-1 bg-emerald-500"/><CardHeader className="flex flex-row justify-between pb-2"><CardTitle className="text-[11px] font-black text-slate-500 uppercase tracking-wider">30D Consults</CardTitle><div className="h-10 w-10 grid place-items-center rounded-2xl bg-emerald-50 border border-emerald-100"><Stethoscope className="h-5 w-5 text-emerald-700"/></div></CardHeader><CardContent><p className="text-[32px] font-black leading-none">{stats.month}</p><p className="text-[11px] text-slate-500 mt-2">{stats.avg}m avg</p></CardContent></Card>
          <Card className="rounded-[20px] border-0 shadow-[0_8px_30px_rgba(0,0,0,0.06)] overflow-hidden"><div className="h-1 bg-amber-500"/><CardHeader className="flex flex-row justify-between pb-2"><CardTitle className="text-[11px] font-black text-slate-500 uppercase tracking-wider">Prescriptions</CardTitle><div className="h-10 w-10 grid place-items-center rounded-2xl bg-amber-50 border border-amber-100"><FileText className="h-5 w-5 text-amber-700"/></div></CardHeader><CardContent><p className="text-[32px] font-black leading-none">{stats.pres}</p><p className="text-[11px] text-slate-500 mt-2">30 days</p></CardContent></Card>
          <Card className="rounded-[20px] border-0 shadow-[0_8px_30px_rgba(0,0,0,0.06)] overflow-hidden"><div className="h-1 bg-purple-500"/><CardHeader className="flex flex-row justify-between pb-2"><CardTitle className="text-[11px] font-black text-slate-500 uppercase tracking-wider">Avg Time</CardTitle><div className="h-10 w-10 grid place-items-center rounded-2xl bg-purple-50 border border-purple-100"><Activity className="h-5 w-5 text-purple-700"/></div></CardHeader><CardContent><p className="text-[32px] font-black leading-none">{stats.avg}m</p><p className="text-[11px] text-slate-500 mt-2">Consult duration</p></CardContent></Card>
        </div>

        <div className="grid lg:grid-cols-3 gap-5">
          <Card className="lg:col-span-2 rounded-[22px] border-slate-200 shadow-xl overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-slate-50 to-white border-b flex flex-row items-center justify-between py-4"><div><CardTitle className="text-sm font-black flex items-center gap-2"><div className="h-7 w-7 grid place-items-center rounded-xl bg-teal-600 text-white"><Play className="w-3.5 h-3.5 fill-white"/></div> Open Work Station - Live Queue ({filteredQueue.length})</CardTitle><p className="text-[11px] text-slate-500 mt-1 ml-9">Click OPEN to chart - vitals from nurse will show in top form</p></div><div className="relative"><Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><Input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search patient..." className="h-8 w-40 rounded-full pl-8 text-xs"/></div></CardHeader>
            <CardContent className="p-0 max-h-[520px] overflow-auto">
              {filteredQueue.length===0 ? <div className="p-12 text-center"><div className="h-12 w-12 rounded-2xl bg-slate-100 grid place-items-center mx-auto mb-3"><User className="w-6 h-6 text-slate-400"/></div><p className="text-sm font-bold text-slate-600">No patients in queue</p><p className="text-xs text-slate-400 mt-1">Patients appear after triage at reception</p></div> :
                <div className="divide-y divide-slate-100">{filteredQueue.map((item:any)=>{
                  const v = item.vital || item.vitals?.[0];
                  const name = item.patient?.full_name || "Patient";
                  const temp = v?.temperature_c ?? v?.temperature;
                  const sys = v?.systolic_bp ?? v?.systolic;
                  const dia = v?.diastolic_bp ?? v?.diastolic;
                  return (
                  <div key={item.id} className={`p-4 hover:bg-teal-50/50 transition-colors flex items-center justify-between gap-3 ${selected?.id===item.id ? "bg-teal-50 border-l-4 border-l-teal-600" : ""}`}>
                    <div className="flex gap-3 items-center flex-1 min-w-0"><div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-teal-600 to-emerald-600 text-white grid place-items-center font-black text-sm shrink-0">{name.charAt(0)||"P"}</div><div className="min-w-0"><p className="text-sm font-black text-slate-900 truncate">{name} <span className="font-normal text-[11px] text-slate-500">{item.patient?.mrn || item.patient?.hospital_file_number || ""}</span></p><div className="flex gap-2 mt-1 flex-wrap"><Badge variant="outline" className="text-[10px] h-5 rounded-full bg-teal-50 border-teal-200 text-teal-800">DOCTOR • {item.chief_complaint?.slice(0,15) || "Consult"}</Badge>{v ? <span className="text-[11px] text-slate-600 flex items-center gap-1"><Thermometer className="w-3 h-3"/> {temp ? `${temp}°C` : ""} {sys ? ` BP ${sys}/${dia || "?"}` : ""} {v.pulse_bpm ? ` P ${v.pulse_bpm}` : ""}</span> : <span className="text-[11px] text-slate-400 flex items-center gap-1"><Clock className="w-3 h-3"/> {item.patient?.phone || "No vitals"}</span>}</div></div></div>
                    <div className="flex gap-1.5 shrink-0"><Button size="sm" className="h-8 rounded-full bg-[#0f766e] hover:bg-teal-800 text-white font-black text-[11px] gap-1" onClick={()=>openChart(item)}><Eye className="w-3 h-3"/> OPEN</Button></div>
                  </div>
                )})}</div>
              }
            </CardContent>
          </Card>

          <div className="space-y-5">
            <Card className="rounded-[22px] border-purple-200 shadow-lg overflow-hidden"><div className="h-1 bg-gradient-to-r from-purple-600 to-indigo-600"/><CardHeader className="pb-3"><CardTitle className="text-xs font-black flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-purple-600"/> HMO Service Coverage - Doctor View</CardTitle></CardHeader><CardContent className="space-y-2 max-h-[240px] overflow-auto">{Object.entries(hmoCounts).length===0 ? <p className="text-xs text-slate-400 py-4 text-center">No tariffs yet.</p> : Object.entries(hmoCounts).sort((a,b)=>b[1]-a[1]).map(([hmo,c])=> <div key={hmo} className="p-2.5 rounded-xl border bg-gradient-to-r from-purple-50 to-indigo-50 border-purple-100 flex justify-between items-center"><div><p className="text-xs font-black text-purple-900">{hmo}</p><p className="text-[10px] text-slate-500">{c} services</p></div><Badge className="bg-emerald-600 text-white text-[10px] rounded-full">COVERED</Badge></div>)}</CardContent></Card>
            <Card className="rounded-[22px] border-amber-200 shadow-lg overflow-hidden"><div className="h-1 bg-gradient-to-r from-amber-500 to-orange-500"/><CardHeader className="pb-3"><CardTitle className="text-xs font-black flex items-center gap-2 text-amber-800"><AlertTriangle className="w-4 h-4"/> Unavailable Alerts ({alerts.length})</CardTitle></CardHeader><CardContent className="space-y-2 max-h-[260px] overflow-auto">{alerts.length===0 ? <div className="text-center py-6"><div className="h-10 w-10 rounded-full bg-amber-100 grid place-items-center mx-auto mb-2"><Heart className="w-5 h-5 text-amber-600"/></div><p className="text-xs text-slate-500">No alerts - All HMO services covered</p></div> : alerts.map((a:any)=><div key={a.id} className="p-2.5 rounded-xl border border-amber-200 bg-amber-50/70"><p className="text-xs font-bold">{a.service_name}</p><p className="text-[10px] text-slate-500 mt-1">{a.reason}</p></div>)}</CardContent></Card>
          </div>
        </div>
      </div>
    </HospitalPortalShell>
  );
}
