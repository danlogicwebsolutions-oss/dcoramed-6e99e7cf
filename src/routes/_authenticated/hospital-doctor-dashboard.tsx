// @ts-nocheck -- schema drift from externally added code; see roadmap
import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useHospital } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Loader2, Stethoscope, FileText, Activity, Clock, Building2, RefreshCw, CheckCircle2, AlertTriangle, Search, User, Heart, Thermometer, Play, Eye, Pill, FlaskConical, Sparkles } from "lucide-react";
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

  const load = useCallback(async () => {
    if (!hospitalId) { setLoading(false); return; }
    setLoading(true);
    try {
      const thirty = new Date(); thirty.setDate(thirty.getDate()-30);
      const today = new Date(); today.setHours(0,0,0,0);
      
      // FIXED: Use correct columns - hospital_patient_id, hospital_patients, and REAL vitals columns
      const { data: encounters, error: qError } = await supabase
        .from("hospital_encounters")
        .select("id, hospital_patient_id, stage, status, chief_complaint, created_at, updated_at")
        .eq("hospital_id", hospitalId)
        .eq("stage", "doctor")
        .neq("status", "completed")
        .order("created_at", {ascending:true})
        .limit(100);

      if (qError) throw qError;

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
          patients: byPatient.get(e.hospital_patient_id), // for old UI compatibility
          vitals: byEnc.get(e.id) || [],
          triage_vitals: byEnc.get(e.id) || [], // for old UI compatibility
          vital: (byEnc.get(e.id) || [])[0] || null,
        }));
      }

      const { data: monthEnc } = await supabase.from("hospital_encounters").select("id, created_at, updated_at").eq("hospital_id", hospitalId).gte("created_at", thirty.toISOString());
      const { data: todayEnc } = await supabase.from("hospital_encounters").select("id").eq("hospital_id", hospitalId).gte("created_at", today.toISOString());
      const { data: pres } = await supabase.from("hospital_prescriptions").select("id").eq("hospital_id", hospitalId).gte("created_at", thirty.toISOString());
      const { data: labs } = await supabase.from("hospital_diagnostic_orders").select("id").eq("hospital_id", hospitalId).gte("created_at", thirty.toISOString());
      const { data: tariffs } = await supabase.from("hmo_tariffs").select("hmo").eq("hospital_id", hospitalId);
      const { data: alertData } = await supabase.from("hmo_unavailable_service_requests").select("*").eq("hospital_id", hospitalId).order("created_at", {ascending:false}).limit(10);

      const counts: Record<string,number> = {};
      (tariffs||[]).forEach((t:any)=> counts[t.hmo]=(counts[t.hmo]||0)+1);
      
      let totalTime=0;
      let validCount=0;
      (monthEnc||[]).forEach((e:any)=> { 
        if (e.updated_at && e.created_at) {
          const diff = (new Date(e.updated_at).getTime()-new Date(e.created_at).getTime())/60000;
          if (diff > 0 && diff < 1440) { totalTime+=diff; validCount++; }
        }
      });
      
      setQueue(enriched);
      setHmoCounts(counts);
      setAlerts(alertData||[]);
      setStats({ 
        today: enriched.length, // Show actual live queue count here
        month: monthEnc?.length||0, 
        pres: pres?.length||0, 
        labs: labs?.length||0, 
        avg: validCount ? Math.round(totalTime/validCount) : 0 
      });
    } catch(e:any){ console.error(e); toast.error("Load error: " + e.message); } finally { setLoading(false); }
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

  if (loading) return (<HospitalPortalShell ctx={ctx} title="Doctor Work Station" allowed={["hospital_admin","hospital_it","doctor"]}><div className="flex min-h-[50vh] items-center justify-center gap-2"><Loader2 className="h-6 w-6 animate-spin text-teal-600"/> Loading beautiful dashboard...</div></HospitalPortalShell>);

  const totalServices = Object.values(hmoCounts).reduce((a,b)=>a+b,0);
  const filteredQueue = queue.filter((q:any)=> {
    const name = (q.patient?.full_name || q.patients?.full_name || "").toLowerCase();
    const mrn = (q.patient?.mrn || q.patient?.hospital_file_number || "").toLowerCase();
    const s = search.toLowerCase();
    return name.includes(s) || mrn.includes(s);
  });

  return (
    <HospitalPortalShell ctx={ctx} title="Doctor Work Station" description="Beautiful Analytic + Open Work Station - VICAR" allowed={["hospital_admin","hospital_it","doctor","hospital_doctor","nurse"]}>
      <div className="space-y-5">
        {/* BEAUTIFUL HEADER - ORIGINAL */}
        <div className="rounded-[28px] p-[1.5px] bg-gradient-to-r from-teal-600 via-emerald-500 to-teal-600 shadow-xl">
          <div className="rounded-[26px] bg-gradient-to-br from-[#0f766e] via-[#0f766e] to-[#115e59] p-6 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -mr-20 -mt-20"/>
            <div className="relative flex flex-col md:flex-row justify-between gap-4">
              <div><div className="flex items-center gap-2 text-teal-200 text-[11px] font-black tracking-widest uppercase"><Building2 className="w-4 h-4"/> {hospitalName} • DOCTOR • {Object.keys(hmoCounts).length} HMOS • {totalServices} SERVICES COVERED</div><h1 className="text-[28px] font-black mt-1 flex items-center gap-2"><Stethoscope className="w-7 h-7 text-yellow-300"/> Doctor Work Station + Analytics</h1><p className="text-teal-100 text-xs mt-1 flex items-center gap-1.5"><Sparkles className="w-3.5 h-3.5"/> Beautiful analytic dashboard • Open work station • Live queue • VICAR data restored • {queue.length} in queue</p></div>
              <div className="flex gap-2 self-start md:self-center"><Button onClick={load} size="sm" className="rounded-full bg-white text-teal-800 hover:bg-teal-50 font-black text-xs h-9 px-4 gap-1.5"><RefreshCw className="w-3.5 h-3.5"/> Refresh VICAR ({queue.length})</Button></div>
            </div>
          </div>
        </div>

        {/* BEAUTIFUL STAT CARDS - ORIGINAL COLORS */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="rounded-[20px] border-0 shadow-[0_8px_30px_rgba(0,0,0,0.06)] overflow-hidden"><div className="h-1 bg-teal-500"/><CardHeader className="flex flex-row justify-between pb-2"><CardTitle className="text-[11px] font-black text-slate-500 uppercase tracking-wider">Today Active</CardTitle><div className="h-10 w-10 grid place-items-center rounded-2xl bg-teal-50 border border-teal-100"><Clock className="h-5 w-5 text-teal-700"/></div></CardHeader><CardContent><p className="text-[32px] font-black leading-none">{stats.today}</p><p className="text-[11px] text-slate-500 mt-2 flex items-center gap-1"><span className="h-1.5 w-1.5 bg-emerald-500 rounded-full animate-pulse"/> Live queue now - {queue.length} patients</p></CardContent></Card>
          <Card className="rounded-[20px] border-0 shadow-[0_8px_30px_rgba(0,0,0,0.06)] overflow-hidden"><div className="h-1 bg-emerald-500"/><CardHeader className="flex flex-row justify-between pb-2"><CardTitle className="text-[11px] font-black text-slate-500 uppercase tracking-wider">30D Consults</CardTitle><div className="h-10 w-10 grid place-items-center rounded-2xl bg-emerald-50 border border-emerald-100"><Stethoscope className="h-5 w-5 text-emerald-700"/></div></CardHeader><CardContent><p className="text-[32px] font-black leading-none">{stats.month}</p><p className="text-[11px] text-slate-500 mt-2">{stats.avg}m avg time</p></CardContent></Card>
          <Card className="rounded-[20px] border-0 shadow-[0_8px_30px_rgba(0,0,0,0.06)] overflow-hidden"><div className="h-1 bg-amber-500"/><CardHeader className="flex flex-row justify-between pb-2"><CardTitle className="text-[11px] font-black text-slate-500 uppercase tracking-wider">Prescriptions</CardTitle><div className="h-10 w-10 grid place-items-center rounded-2xl bg-amber-50 border border-amber-100"><FileText className="h-5 w-5 text-amber-700"/></div></CardHeader><CardContent><p className="text-[32px] font-black leading-none">{stats.pres}</p><p className="text-[11px] text-slate-500 mt-2">30 days</p></CardContent></Card>
          <Card className="rounded-[20px] border-0 shadow-[0_8px_30px_rgba(0,0,0,0.06)] overflow-hidden"><div className="h-1 bg-purple-500"/><CardHeader className="flex flex-row justify-between pb-2"><CardTitle className="text-[11px] font-black text-slate-500 uppercase tracking-wider">Avg Time</CardTitle><div className="h-10 w-10 grid place-items-center rounded-2xl bg-purple-50 border border-purple-100"><Activity className="h-5 w-5 text-purple-700"/></div></CardHeader><CardContent><p className="text-[32px] font-black leading-none">{stats.avg}m</p><p className="text-[11px] text-slate-500 mt-2">Consult duration</p></CardContent></Card>
        </div>

        <div className="grid lg:grid-cols-3 gap-5">
          {/* OPEN WORK STATION - FIXED TO SHOW VITALS */}
          <Card className="lg:col-span-2 rounded-[22px] border-slate-200 shadow-xl overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-slate-50 to-white border-b flex flex-row items-center justify-between py-4"><div><CardTitle className="text-sm font-black flex items-center gap-2"><div className="h-7 w-7 grid place-items-center rounded-xl bg-teal-600 text-white"><Play className="w-3.5 h-3.5 fill-white"/></div> Open Work Station - Live Queue ({filteredQueue.length})</CardTitle><p className="text-[11px] text-slate-500 mt-1 ml-9">Click OPEN to start consultation - VICAR patients - Vitals from nurse</p></div><div className="relative"><Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><Input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search patient..." className="h-8 w-40 rounded-full pl-8 text-xs"/></div></CardHeader>
            <CardContent className="p-0 max-h-[520px] overflow-auto">
              {filteredQueue.length===0 ? <div className="p-12 text-center"><div className="h-12 w-12 rounded-2xl bg-slate-100 grid place-items-center mx-auto mb-3"><User className="w-6 h-6 text-slate-400"/></div><p className="text-sm font-bold text-slate-600">No patients in queue ({queue.length} total)</p><p className="text-xs text-slate-400 mt-1">Patients appear after triage - {hospitalId?.slice(0,8)}</p><Button size="sm" className="mt-3" onClick={() => void load()}>Force Refresh</Button></div> :
                <div className="divide-y divide-slate-100">{filteredQueue.map((item:any)=>{
                  const v = item.vital || item.vitals?.[0] || item.triage_vitals?.[0];
                  const name = item.patient?.full_name || item.patients?.full_name || "Patient";
                  return (
                  <div key={item.id} className="p-4 hover:bg-teal-50/50 transition-colors flex items-center justify-between gap-3">
                    <div className="flex gap-3 items-center flex-1 min-w-0"><div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-teal-600 to-emerald-600 text-white grid place-items-center font-black text-sm shrink-0">{name.charAt(0)||"P"}</div><div className="min-w-0"><p className="text-sm font-black text-slate-900 truncate">{name} <span className="font-normal text-[11px] text-slate-500">{item.patient?.mrn || item.patient?.hospital_file_number || ""}</span></p><div className="flex gap-2 mt-1 flex-wrap"><Badge variant="outline" className="text-[10px] h-5 rounded-full bg-teal-50 border-teal-200 text-teal-800">{item.stage.toUpperCase()} • {item.chief_complaint?.slice(0,20) || "Consult"}</Badge>{v ? <span className="text-[11px] text-slate-600 flex items-center gap-1 flex-wrap"><Thermometer className="w-3 h-3"/> {v.temperature_c ? `${v.temperature_c}°C` : ""} {v.systolic_bp ? ` BP ${v.systolic_bp}/${v.diastolic_bp}` : ""} {v.pulse_bpm ? ` P ${v.pulse_bpm}` : ""} {v.spo2_percent ? ` SpO2 ${v.spo2_percent}%` : ""}</span> : <span className="text-[11px] text-slate-400">{item.patient?.phone || "No vitals yet"}</span>}</div></div></div>
                    <div className="flex gap-1.5 shrink-0"><Button size="sm" className="h-8 rounded-full bg-[#0f766e] hover:bg-teal-800 text-white font-black text-[11px] gap-1" onClick={()=>toast.success(`Opening ${name} - vitals: ${v ? `Temp ${v.temperature_c}°C, BP ${v.systolic_bp}/${v.diastolic_bp}` : 'no vitals'}`)}><Eye className="w-3 h-3"/> OPEN</Button><Button size="sm" variant="outline" className="h-8 w-8 rounded-full p-0"><Pill className="w-3.5 h-3.5"/></Button><Button size="sm" variant="outline" className="h-8 w-8 rounded-full p-0"><FlaskConical className="w-3.5 h-3.5"/></Button></div>
                  </div>
                )})}</div>
              }
            </CardContent>
          </Card>

          {/* RIGHT COLUMN - HMO + ALERTS */}
          <div className="space-y-5">
            <Card className="rounded-[22px] border-purple-200 shadow-lg overflow-hidden"><div className="h-1 bg-gradient-to-r from-purple-600 to-indigo-600"/><CardHeader className="pb-3"><CardTitle className="text-xs font-black flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-purple-600"/> HMO Service Coverage - Doctor View</CardTitle></CardHeader><CardContent className="space-y-2 max-h-[240px] overflow-auto">{Object.entries(hmoCounts).length===0 ? <p className="text-xs text-slate-400 py-4 text-center">No tariffs yet.<br/>Upload in HMO Tariffs page - VICAR</p> : Object.entries(hmoCounts).sort((a,b)=>b[1]-a[1]).map(([hmo,c])=> <div key={hmo} className="p-2.5 rounded-xl border bg-gradient-to-r from-purple-50 to-indigo-50 border-purple-100 flex justify-between items-center"><div><p className="text-xs font-black text-purple-900">{hmo}</p><p className="text-[10px] text-slate-500">{c} services</p></div><Badge className="bg-emerald-600 text-white text-[10px] rounded-full">COVERED</Badge></div>)}</CardContent></Card>

            <Card className="rounded-[22px] border-amber-200 shadow-lg overflow-hidden"><div className="h-1 bg-gradient-to-r from-amber-500 to-orange-500"/><CardHeader className="pb-3"><CardTitle className="text-xs font-black flex items-center gap-2 text-amber-800"><AlertTriangle className="w-4 h-4"/> Unavailable Alerts ({alerts.length})</CardTitle></CardHeader><CardContent className="space-y-2 max-h-[260px] overflow-auto">{alerts.length===0 ? <div className="text-center py-6"><div className="h-10 w-10 rounded-full bg-amber-100 grid place-items-center mx-auto mb-2"><Heart className="w-5 h-5 text-amber-600"/></div><p className="text-xs text-slate-500">No alerts - All HMO services covered</p></div> : alerts.map((a:any)=><div key={a.id} className="p-2.5 rounded-xl border border-amber-200 bg-amber-50/70"><p className="text-xs font-bold">{a.service_name} <span className="font-normal text-slate-600">• {a.hmo_name}</span></p><p className="text-[10px] text-slate-500 mt-1">{a.reason}</p><Badge className={`mt-1.5 text-[9px] h-4 ${a.status==='pending' ? 'bg-amber-600' : 'bg-emerald-600'} text-white`}>{a.status.toUpperCase()}</Badge></div>)}</CardContent></Card>
          </div>
        </div>
      </div>
    </HospitalPortalShell>
  );
}
