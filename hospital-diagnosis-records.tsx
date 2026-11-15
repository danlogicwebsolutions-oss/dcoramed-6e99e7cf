// @ts-nocheck
import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useHospital } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Loader2, Search, BarChart3, Users, Baby, Globe, ArrowLeft, TrendingUp } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/hospital-diagnosis-records")({ component: DiagnosisRecordsPage });

function DiagnosisRecordsPage(){
  const ctx = useHospital();
  const hospitalId = ctx.hospital?.id;
  const params = new URLSearchParams(window.location.search);
  const initialScope = (params.get("scope") || "hospital") as any;
  const initialFilter = params.get("filter") || "all";
  const initialPatient = params.get("patient") || "";
  const [scope, setScope] = useState(initialScope);
  const [filter, setFilter] = useState(initialFilter);
  const [patientId, setPatientId] = useState(initialPatient);
  const [search, setSearch] = useState("");
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [patients, setPatients] = useState<Record<string, any>>({});

  const load = useCallback(async ()=>{
    setLoading(true);
    try{
      let q = supabase.from("hospital_diagnoses").select("*").order("created_at", { ascending:false }).limit(2000);
      if(scope==="hospital" && hospitalId) q = q.eq("hospital_id", hospitalId);
      if(scope==="patient" && patientId) q = q.eq("hospital_patient_id", patientId);
      const { data, error } = await q;
      if(error) throw error;
      const list = data||[]; setRows(list);
      const pIds = [...new Set(list.map((r:any)=>r.hospital_patient_id).filter(Boolean))];
      if(pIds.length){
        const { data: ps } = await supabase.from("hospital_patients").select("id,full_name,mrn,gender,date_of_birth").in("id", pIds);
        const m: Record<string,any> = {}; (ps||[]).forEach((p:any)=> m[p.id]=p); setPatients(m);
      }
    }catch(e:any){ toast.error(e.message); } finally { setLoading(false); }
  },[scope, hospitalId, patientId]);
  useEffect(()=>{ void load(); },[load]);

  const filtered = useMemo(()=>{
    let list = [...rows];
    if(filter==="male") list = list.filter(r=> String(r.gender_group||r.patient_gender||"").toLowerCase().startsWith("m"));
    if(filter==="female") list = list.filter(r=> String(r.gender_group||r.patient_gender||"").toLowerCase().startsWith("f"));
    if(filter==="children") list = list.filter(r=> r.age_group==="child" || (r.patient_age!=null && Number(r.patient_age)<18));
    if(filter==="boys") list = list.filter(r=> (r.age_group==="child") && String(r.gender_group||"").toLowerCase().startsWith("m"));
    if(filter==="girls") list = list.filter(r=> (r.age_group==="child") && String(r.gender_group||"").toLowerCase().startsWith("f"));
    if(filter==="antenatal") list = list.filter(r=> String(r.diagnosis_name||r.description||r.category||"").toLowerCase().match(/pregnan|antenatal|anc|obstetric|gestation|preeclampsia|eclampsia/));
    if(search.trim()){ const s=search.toLowerCase(); list = list.filter(r=> String(r.diagnosis_name||"").toLowerCase().includes(s) || String(r.icd10_code||"").toLowerCase().includes(s) || String(patients[r.hospital_patient_id]?.full_name||"").toLowerCase().includes(s) || String(r.category||"").toLowerCase().includes(s)); }
    return list;
  },[rows, filter, search, patients]);

  const stats = useMemo(()=>{
    const total = filtered.length;
    const male = filtered.filter(r=> String(r.gender_group||r.patient_gender||"").toLowerCase().startsWith("m")).length;
    const female = filtered.filter(r=> String(r.gender_group||r.patient_gender||"").toLowerCase().startsWith("f")).length;
    const children = filtered.filter(r=> r.age_group==="child" || (r.patient_age!=null && Number(r.patient_age)<18)).length;
    const boys = filtered.filter(r=> r.age_group==="child" && String(r.gender_group||"").toLowerCase().startsWith("m")).length;
    const girls = filtered.filter(r=> r.age_group==="child" && String(r.gender_group||"").toLowerCase().startsWith("f")).length;
    const antenatal = filtered.filter(r=> String(r.diagnosis_name||r.description||r.category||"").toLowerCase().match(/pregnan|antenatal|anc|obstetric/)).length;
    const counts: Record<string,number> = {}; filtered.forEach(r=>{ const k=r.diagnosis_name||r.description||"Unknown"; counts[k]=(counts[k]||0)+1; });
    const trending = Object.entries(counts).sort((a,b)=>b[1]-a[1]).slice(0,8);
    return { total, male, female, children, boys, girls, antenatal, trending };
  },[filtered]);

  if(loading) return <HospitalPortalShell ctx={ctx} title="Diagnosis Records" allowed={["hospital_admin","doctor"]}><div className="flex min-h-[50vh] items-center justify-center"><Loader2 className="h-6 w-6 animate-spin"/></div></HospitalPortalShell>;

  return (
    <HospitalPortalShell ctx={ctx} title="Diagnosis Records" description="Global diagnosis records — Patient, Hospital & Dcoramed" allowed={["hospital_admin","hospital_it","doctor","hospital_doctor"]}>
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2 items-center">
          <Button variant="outline" className="rounded-full" onClick={()=>window.history.back()}>← Back</Button>
          <div className="flex gap-1 bg-slate-100 rounded-full p-1">{(["patient","hospital","dcoramed"] as const).map(s=>(<button key={s} onClick={()=>setScope(s)} className={`px-3 py-1 rounded-full text-[12px] font-black ${scope===s?"bg-[#0056D2] text-white":"text-slate-600"}`}>{s==="patient"?"This Patient":s==="hospital"?"This Hospital":"Dcoramed Total"}</button>))}</div>
          <div className="flex gap-1 flex-wrap">{(["all","male","female","children","boys","girls","antenatal"] as const).map(f=>(<button key={f} onClick={()=>setFilter(f)} className={`px-3 py-1 rounded-full text-[11px] font-black border ${filter===f?"bg-blue-600 text-white":"bg-white"}`}>{f==="all"?"All":f==="antenatal"?"🤰 Antenatal":f.toUpperCase()}</button>))}</div>
          <div className="relative ml-auto"><Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><Input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search diagnosis, ICD, patient..." className="pl-9 h-9 w-64 rounded-full text-xs"/></div>
        </div>

        <div className="grid grid-cols-3 md:grid-cols-7 gap-2 text-center">
          <Card><CardContent className="p-3"><p className="text-[10px] font-bold text-slate-500">TOTAL</p><p className="text-2xl font-black">{stats.total}</p></CardContent></Card>
          <Card><CardContent className="p-3"><p className="text-[10px] font-bold text-slate-500">MALE</p><p className="text-2xl font-black">{stats.male}</p></CardContent></Card>
          <Card><CardContent className="p-3"><p className="text-[10px] font-bold text-slate-500">FEMALE</p><p className="text-2xl font-black">{stats.female}</p></CardContent></Card>
          <Card><CardContent className="p-3"><p className="text-[10px] font-bold text-slate-500">CHILDREN</p><p className="text-2xl font-black">{stats.children}</p></CardContent></Card>
          <Card><CardContent className="p-3"><p className="text-[10px] font-bold text-slate-500">BOYS</p><p className="text-2xl font-black">{stats.boys}</p></CardContent></Card>
          <Card><CardContent className="p-3"><p className="text-[10px] font-bold text-slate-500">GIRLS</p><p className="text-2xl font-black">{stats.girls}</p></CardContent></Card>
          <Card><CardContent className="p-3"><p className="text-[10px] font-bold text-slate-500">🤰 ANTENATAL</p><p className="text-2xl font-black">{stats.antenatal}</p></CardContent></Card>
        </div>

        <Card><CardContent className="p-4">
          <p className="font-black text-sm flex items-center gap-2"><TrendingUp className="w-4 h-4 text-red-500"/> 🔥 Trending Diagnoses — {scope} / {filter}</p>
          <div className="flex flex-wrap gap-2 mt-2">{stats.trending.length===0 && <span className="text-xs text-slate-400">No records yet.</span>}{stats.trending.map(([name,count]:any)=>(<Badge key={name} className="bg-red-50 text-red-700 text-[11px] px-3 py-1">{name} • {count}</Badge>))}</div>
        </CardContent></Card>

        <Card><CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-[12px] min-w-[820px]"><thead><tr className="bg-slate-50 text-left"><th className="p-3">Date</th><th className="p-3">Patient</th><th className="p-3">Diagnosis</th><th className="p-3">ICD-10</th><th className="p-3">Category</th><th className="p-3">Age</th><th className="p-3">Gender</th><th className="p-3">Group</th><th className="p-3">Severity</th></tr></thead><tbody>
            {filtered.map((r:any)=>(<tr key={r.id} className="border-t"><td className="p-3">{new Date(r.created_at).toLocaleDateString()}</td><td className="p-3 font-bold">{patients[r.hospital_patient_id]?.full_name || "—"}<br/><span className="text-[10px] font-normal text-slate-400">{patients[r.hospital_patient_id]?.mrn || ""}</span></td><td className="p-3 font-bold">{r.diagnosis_name||r.description}</td><td className="p-3">{r.icd10_code||"—"}</td><td className="p-3">{r.category||"—"}</td><td className="p-3">{r.patient_age ?? "—"}</td><td className="p-3 capitalize">{r.patient_gender||r.gender_group||"—"}</td><td className="p-3 capitalize">{r.age_group||"—"} • {r.gender_group||"—"}</td><td className="p-3"><Badge variant="outline">{r.severity||"—"}</Badge></td></tr>))}
          </tbody></table>
          {filtered.length===0 && <p className="p-6 text-center text-sm text-slate-500">No records for this filter. Save a diagnosis from the Doctor Dashboard and it will appear here.</p>}
        </CardContent></Card>
        <p className="text-[11px] text-slate-500 flex gap-3 flex-wrap"><span className="flex items-center gap-1"><Users className="w-3 h-3"/> Same hospital_diagnoses table — global across Dcoramed</span><span className="flex items-center gap-1"><Baby className="w-3 h-3"/> Children = age &lt; 18</span><span className="flex items-center gap-1"><Globe className="w-3 h-3"/> Dcoramed Total = all hospitals</span></p>
      </div>
    </HospitalPortalShell>
  );
}
