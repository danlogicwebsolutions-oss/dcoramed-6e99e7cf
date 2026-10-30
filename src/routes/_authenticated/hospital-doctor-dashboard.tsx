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
import { Loader2, Stethoscope, FileText, Activity, Clock, Building2, RefreshCw, CheckCircle2, Search, Thermometer, Play, Eye, Pill, FlaskConical, Scan, Plus, Trash2, Sparkles, X, Mic, MicOff, Brain, Wand2, Volume2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/hospital-doctor-dashboard")({ component: DoctorBeautifulDashboard });

function DoctorBeautifulDashboard() {
  const ctx = useHospital();
  const hospitalId = ctx.hospital?.id;
  const hospitalName = ctx.hospital?.name ?? "VICAR SPECIALIST HOSPITAL";
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ today:0, month:0, pres:0, labs:0, avg:0 });
  const [hmoCounts, setHmoCounts] = useState<Record<string, number>>({});
  const [queue, setQueue] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<any>(null);
  const [note, setNote] = useState(""); const [saving, setSaving] = useState(false);
  const [icdSearch, setIcdSearch] = useState(""); const [icdResults, setIcdResults] = useState<any[]>([]); const [diagnoses, setDiagnoses] = useState<any[]>([]);
  const [drugSearch, setDrugSearch] = useState(""); const [drugResults, setDrugResults] = useState<any[]>([]); const [drugs, setDrugs] = useState<any[]>([]);
  const [labSearch, setLabSearch] = useState(""); const [labResults, setLabResults] = useState<any[]>([]); const [labs, setLabs] = useState<any[]>([]);
  const [scanSearch, setScanSearch] = useState(""); const [scanResults, setScanResults] = useState<any[]>([]); const [scans, setScans] = useState<any[]>([]);
  const [listening, setListening] = useState(false); const [aiLoading, setAiLoading] = useState(false); const [aiSuggestions, setAiSuggestions] = useState<any>(null);

  const load = useCallback(async () => {
    if (!hospitalId) { setLoading(false); return; }
    setLoading(true);
    try {
      const thirty = new Date(); thirty.setDate(thirty.getDate()-30);
      const { data: encounters } = await supabase.from("hospital_encounters").select("id, hospital_patient_id, stage, status, chief_complaint, created_at, updated_at").eq("hospital_id", hospitalId).eq("stage", "doctor").neq("status", "completed").order("created_at", {ascending:true}).limit(100);
      let enriched: any[] = [];
      if (encounters?.length) {
        const patientIds = [...new Set(encounters.map((e:any) => e.hospital_patient_id))].filter(Boolean);
        const encIds = encounters.map((e:any) => e.id);
        const [patientsRes, vitalsRes] = await Promise.all([
          supabase.from("hospital_patients").select("id, full_name, mrn, hospital_file_number, phone, gender, date_of_birth, hmo_name, insurance_type, patient_type").in("id", patientIds),
          supabase.from("hospital_vitals").select("*").in("encounter_id", encIds).order("created_at", {ascending:false}),
        ]);
        const byPatient = new Map((patientsRes.data || []).map((p:any) => [p.id, p]));
        const byEnc = new Map(); (vitalsRes.data || []).forEach((v:any) => { if (!byEnc.has(v.encounter_id)) byEnc.set(v.encounter_id, []); byEnc.get(v.encounter_id).push(v); });
        enriched = encounters.map((e:any) => ({ ...e, patient: byPatient.get(e.hospital_patient_id), vital: (byEnc.get(e.id) || [])[0] || null }));
      }
      const { data: monthEnc } = await supabase.from("hospital_encounters").select("id, created_at, updated_at").eq("hospital_id", hospitalId).gte("created_at", thirty.toISOString());
      const { data: tariffs } = await supabase.from("hmo_tariffs").select("hmo").eq("hospital_id", hospitalId);
      const counts: Record<string,number> = {}; (tariffs||[]).forEach((t:any)=> counts[t.hmo]=(counts[t.hmo]||0)+1);
      let totalTime=0, valid=0; (monthEnc||[]).forEach((e:any)=> { if (e.updated_at && e.created_at) { const diff=(new Date(e.updated_at).getTime()-new Date(e.created_at).getTime())/60000; if(diff>0&&diff<1440){ totalTime+=diff; valid++; } } });
      setQueue(enriched); setHmoCounts(counts); setStats({ today: enriched.length, month: monthEnc?.length||0, pres: 0, labs: 0, avg: valid?Math.round(totalTime/valid):0 });
    } catch(e:any){ toast.error(e.message); } finally { setLoading(false); }
  }, [hospitalId]);
  useEffect(()=>{ void load(); }, [load]);

  const searchICD = async (q:string) => {
    setIcdSearch(q); if(q.length<2){ setIcdResults([]); return; }
    try { const {data}=await supabase.from("icd10_codes").select("code, description").or(`code.ilike.%${q}%,description.ilike.%${q}%`).limit(25); if(data?.length){ setIcdResults(data); return; } } catch{}
    const common=[{code:"B54",description:"Malaria"},{code:"I10",description:"Essential hypertension"},{code:"J06.9",description:"Acute upper respiratory infection"},{code:"N39.0",description:"Urinary tract infection"},{code:"K29.7",description:"Gastritis"},{code:"R50.9",description:"Fever"}].filter(x=>x.code.toLowerCase().includes(q.toLowerCase())||x.description.toLowerCase().includes(q.toLowerCase())); setIcdResults(common);
  };

  const getTariff = () => { const hmo=selected?.patient?.hmo_name?.trim(); const isPrivate=!hmo||hmo.toLowerCase()==="private"||selected?.patient?.patient_type==="private"; return {hmo, isPrivate}; };

  const searchDrugs = async (q:string) => {
    setDrugSearch(q); if(q.length<1||!selected){ setDrugResults([]); return; }
    const {hmo, isPrivate}=getTariff();
    try {
      if(!isPrivate && hmo){
        const {data}=await supabase.from("hmo_tariffs").select("service_name, price, hmo, service_type, category").eq("hospital_id", hospitalId).eq("hmo", hmo).ilike("service_name", `%${q}%`).limit(25);
        if(data?.length){ setDrugResults(data.map((d:any)=>({name:d.service_name, price:d.price, source:`TARIFF:${d.hmo} [${d.service_type||d.category||"drug"}]`, hmo:d.hmo}))); return; }
      }
      const {data:cat}=await supabase.from("hospital_drug_catalog").select("name, selling_price, price").eq("hospital_id", hospitalId).ilike("name", `%${q}%`).limit(25);
      if(cat?.length){ setDrugResults(cat.map((d:any)=>({name:d.name, price:d.selling_price||d.price, source:"Hospital Drug Catalog"}))); return; }
      const {data:stock}=await supabase.from("hospital_pharmacy_stock").select("drug_name, selling_price, price").eq("hospital_id", hospitalId).ilike("drug_name", `%${q}%`).limit(25);
      if(stock?.length){ setDrugResults(stock.map((d:any)=>({name:d.drug_name, price:d.selling_price||d.price, source:"Hospital Pharmacy"}))); return; }
    } catch{}
  };
  const searchLabs = async (q:string) => {
    setLabSearch(q); if(q.length<1||!selected){ setLabResults([]); return; }
    const {hmo, isPrivate}=getTariff();
    try{
      if(!isPrivate && hmo){ const {data}=await supabase.from("hmo_tariffs").select("service_name, price, hmo").eq("hospital_id", hospitalId).eq("hmo", hmo).ilike("service_name", `%${q}%`).limit(25); if(data?.length){ setLabResults(data.map((d:any)=>({name:d.service_name, price:d.price, source:`TARIFF:${d.hmo}`}))); return; } }
      const {data}=await supabase.from("hospital_lab_catalog").select("name, price").eq("hospital_id", hospitalId).ilike("name", `%${q}%`).limit(25); if(data?.length) setLabResults(data.map((d:any)=>({name:d.name, price:d.price, source:"Hospital Lab Price"})));
    }catch{}
  };
  const searchScans = async (q:string) => {
    setScanSearch(q); if(q.length<1||!selected){ setScanResults([]); return; }
    const {hmo, isPrivate}=getTariff();
    try{
      if(!isPrivate && hmo){ const {data}=await supabase.from("hmo_tariffs").select("service_name, price, hmo").eq("hospital_id", hospitalId).eq("hmo", hmo).ilike("service_name", `%${q}%`).limit(25); if(data?.length){ setScanResults(data.map((d:any)=>({name:d.service_name, price:d.price, source:`TARIFF:${d.hmo}`}))); return; } }
      const {data}=await supabase.from("hospital_scan_catalog").select("name, price").eq("hospital_id", hospitalId).ilike("name", `%${q}%`).limit(25); if(data?.length) setScanResults(data.map((d:any)=>({name:d.name, price:d.price, source:"Hospital Scan Price"})));
    }catch{}
  };

  const toggleVoice = () => {
    if(listening){ setListening(false); return; }
    const SR=(window as any).SpeechRecognition||(window as any).webkitSpeechRecognition;
    if(!SR){ toast.error("Use Chrome for voice"); return; }
    const rec=new SR(); rec.continuous=true; rec.interimResults=true; rec.lang="en-US";
    rec.onstart=()=>setListening(true); rec.onend=()=>setListening(false);
    rec.onresult=(e:any)=>{ let t=""; for(let i=0;i<e.results.length;i++) t+=e.results[i][0].transcript+" "; setNote(prev=>prev?`${prev} ${t}`:t); };
    rec.start();
  };

  const runAiSuggest = async () => {
    if(!selected) return; setAiLoading(true);
    try{
      const complaint=(selected.chief_complaint||"").toLowerCase(); const v=selected.vital||{}; const temp=Number(v.temperature_c||v.temperature||0); const sys=Number(v.systolic_bp||v.systolic||0);
      let s:any={diagnoses:[], drugs:[], labs:[], scans:[], note:""};
      if(complaint.includes("fever")||complaint.includes("malaria")||temp>=37.5){ s.diagnoses.push({code:"B54",description:"Malaria"}); s.drugs.push("Artemether","Paracetamol"); s.labs.push("Malaria Parasite","FBC"); s.note="Fever, likely malaria. O/E febrile. Plan antimalarial + antipyretic."; }
      if(complaint.includes("cough")||complaint.includes("catarrh")){ s.diagnoses.push({code:"J06.9",description:"Acute upper respiratory infection"}); s.drugs.push("Amoxicillin","Cetirizine"); s.labs.push("Chest X-ray"); }
      if(complaint.includes("headache")||sys>=140){ s.diagnoses.push({code:"I10",description:"Essential hypertension"}); s.drugs.push("Amlodipine","Lisinopril"); s.labs.push("E/U/Cr","ECG"); }
      if(complaint.includes("stomach")||complaint.includes("abdominal")){ s.diagnoses.push({code:"K29.7",description:"Gastritis"}); s.drugs.push("Omeprazole"); s.labs.push("H. pylori","Abdominal Ultrasound"); }
      if(complaint.includes("urine")){ s.diagnoses.push({code:"N39.0",description:"Urinary tract infection"}); s.drugs.push("Ciprofloxacin"); s.labs.push("Urinalysis"); }
      if(s.diagnoses.length===0){ s.diagnoses.push({code:"R50.9",description:"Fever"}); s.drugs.push("Paracetamol"); s.labs.push("FBC"); s.note="General consultation."; }
      setAiSuggestions(s);
      const {hmo, isPrivate}=getTariff();
      if(!isPrivate && hmo){
        for(const name of s.drugs){
          const {data}=await supabase.from("hmo_tariffs").select("service_name, price, hmo").eq("hospital_id", hospitalId).eq("hmo", hmo).ilike("service_name", `%${name}%`).limit(1);
          if(data?.[0] && !drugs.find(d=>d.name===data[0].service_name)) setDrugs(prev=>[...prev, {name:data[0].service_name, price:data[0].price, source:`TARIFF:${data[0].hmo}`, dosage:"1 tab", frequency:"BD", duration:"5 days", quantity:10}]);
        }
      }
      toast.success("AI seeded from complaint + vitals");
    } finally { setAiLoading(false); }
  };

  const openChart=(item:any)=>{ setSelected(item); setNote(""); setDiagnoses([]); setDrugs([]); setLabs([]); setScans([]); setAiSuggestions(null); setTimeout(()=>document.getElementById("consultation-down")?.scrollIntoView({behavior:"smooth"}),100); };
  const saveAll=async()=>{
    if(!selected) return; if(diagnoses.length===0 && !note.trim()){ toast.error("Add ICD10"); return; }
    setSaving(true);
    try{
      const hmo=selected.patient?.hmo_name||"Private";
      await supabase.from("hospital_encounters").update({stage:"pharmacy", status:"open", doctor_notes:note, updated_at:new Date().toISOString()}).eq("id", selected.id);
      for(const d of diagnoses) await supabase.from("hospital_diagnoses").insert({encounter_id:selected.id, hospital_id:hospitalId, hospital_patient_id:selected.hospital_patient_id, icd10_code:d.code, description:d.description, is_primary:diagnoses[0].code===d.code} as any).catch(()=>{});
      for(const drug of drugs) await supabase.from("hospital_prescriptions").insert({encounter_id:selected.id, hospital_id:hospitalId, hospital_patient_id:selected.hospital_patient_id, drug_name:drug.name, dosage:drug.dosage, frequency:drug.frequency, duration:drug.duration, quantity:drug.quantity, price:drug.price, hmo_name:hmo, source:drug.source, status:"pending"} as any).catch(()=>{});
      for(const lab of labs) await supabase.from("hospital_diagnostic_orders").insert({encounter_id:selected.id, hospital_id:hospitalId, hospital_patient_id:selected.hospital_patient_id, test_name:lab.name, order_type:"lab", price:lab.price, hmo_name:hmo, source:lab.source, status:"pending"} as any).catch(()=>{});
      for(const scan of scans) await supabase.from("hospital_diagnostic_orders").insert({encounter_id:selected.id, hospital_id:hospitalId, hospital_patient_id:selected.hospital_patient_id, test_name:scan.name, order_type:"scan", price:scan.price, hmo_name:hmo, source:scan.source, status:"pending"} as any).catch(()=>{});
      toast.success(`${selected.patient?.full_name} → Pharmacy/Lab`); setQueue(q=>q.filter(x=>x.id!==selected.id)); setSelected(null);
    }catch(e:any){ toast.error(e.message); } finally { setSaving(false); }
  };

  if(loading) return (<HospitalPortalShell ctx={ctx} title="Doctor Work Station" allowed={["hospital_admin","doctor"]}><div className="flex min-h-[50vh] items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-teal-600"/></div></HospitalPortalShell>);
  const filteredQueue = queue.filter((q:any)=> (q.patient?.full_name||"").toLowerCase().includes(search.toLowerCase()) || (q.patient?.mrn||q.patient?.hospital_file_number||"").toLowerCase().includes(search.toLowerCase()));

  return (
    <HospitalPortalShell ctx={ctx} title="Doctor Work Station" description="VICAR - Doctor" allowed={["hospital_admin","hospital_it","doctor","hospital_doctor"]}>
      <div className="space-y-5">
        <div className="rounded-[28px] p-[1.5px] bg-gradient-to-r from-teal-600 via-emerald-500 to-teal-600 shadow-xl">
          <div className="rounded-[26px] bg-gradient-to-br from-[#0f766e] to-[#115e59] p-6 text-white flex justify-between"><div><div className="text-teal-200 text-[11px] font-black uppercase"><Building2 className="w-4 h-4 inline"/> {hospitalName} • {Object.keys(hmoCounts).length} HMOS • {queue.length} Live</div><h1 className="text-[26px] font-black mt-1 flex items-center gap-2"><Stethoscope className="w-6 h-6 text-yellow-300"/> Doctor Work Station + AI + Voice</h1><p className="text-teal-100 text-xs mt-1 flex items-center gap-1.5"><Sparkles className="w-3.5 h-3.5"/> NHIS/HMO → TARIFF CSV uploaded • Private → Hospital Catalog • ICD10 diagnosis only + Voice + AI</p></div><Button onClick={load} size="sm" className="rounded-full bg-white text-teal-800 font-black h-9"><RefreshCw className="w-3.5 h-3.5 mr-1"/> Refresh ({queue.length})</Button></div>
        </div>

        <div className="grid gap-4 sm:grid-cols-4">
          <Card className="rounded-[20px] border-0 shadow"><div className="h-1 bg-teal-500"/><CardHeader className="flex flex-row justify-between pb-2"><CardTitle className="text-[11px] uppercase text-slate-500 font-black">Today Active</CardTitle><Clock className="h-5 w-5 text-teal-700"/></CardHeader><CardContent><p className="text-[30px] font-black">{stats.today}</p></CardContent></Card>
          <Card className="rounded-[20px] border-0 shadow"><div className="h-1 bg-emerald-500"/><CardHeader className="flex flex-row justify-between pb-2"><CardTitle className="text-[11px] uppercase text-slate-500 font-black">30D Consults</CardTitle><Stethoscope className="h-5 w-5 text-emerald-700"/></CardHeader><CardContent><p className="text-[30px] font-black">{stats.month}</p></CardContent></Card>
          <Card className="rounded-[20px] border-0 shadow"><div className="h-1 bg-amber-500"/><CardHeader className="flex flex-row justify-between pb-2"><CardTitle className="text-[11px] uppercase text-slate-500 font-black">Prescriptions</CardTitle><FileText className="h-5 w-5 text-amber-700"/></CardHeader><CardContent><p className="text-[30px] font-black">{stats.pres}</p></CardContent></Card>
          <Card className="rounded-[20px] border-0 shadow"><div className="h-1 bg-purple-500"/><CardHeader className="flex flex-row justify-between pb-2"><CardTitle className="text-[11px] uppercase text-slate-500 font-black">Tariff Types</CardTitle><Activity className="h-5 w-5 text-purple-700"/></CardHeader><CardContent><p className="text-[30px] font-black">{Object.keys(hmoCounts).length}</p><p className="text-[11px]">HMO/NHIS + Private</p></CardContent></Card>
        </div>

        <Card className="rounded-[22px] border-slate-200 shadow-xl">
          <CardHeader className="bg-gradient-to-r from-slate-50 to-white border-b flex flex-row justify-between py-4"><CardTitle className="text-sm font-black flex items-center gap-2"><Play className="w-4 h-4 fill-teal-600"/> Open Work Station - Live Queue ({filteredQueue.length})</CardTitle><div className="relative"><Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><Input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search..." className="h-8 w-40 rounded-full pl-8 text-xs"/></div></CardHeader>
          <CardContent className="p-0 max-h-[520px] overflow-auto">
            {filteredQueue.length===0 ? <div className="p-12 text-center text-sm text-slate-400">No patients</div> :
              <div className="divide-y">{filteredQueue.map((item:any)=>{ const v=item.vital; const name=item.patient?.full_name||"Patient"; const hmo=item.patient?.hmo_name||"Private"; return (
                <div key={item.id} className={`p-4 flex justify-between items-center hover:bg-teal-50/50 ${selected?.id===item.id ? "bg-teal-50 border-l-4 border-l-teal-600" : ""}`}>
                  <div className="flex gap-3 items-center"><div className="h-11 w-11 rounded-2xl bg-teal-600 text-white grid place-items-center font-black text-sm">{name.charAt(0)}</div><div><p className="text-sm font-black">{name} <Badge variant="outline" className="text-[10px] ml-1">{item.patient?.mrn||item.patient?.hospital_file_number} • {hmo} {hmo!=="Private" ? "→ TARIFF CSV" : "→ CATALOG"}</Badge></p><p className="text-[11px] text-slate-500 mt-0.5">{item.chief_complaint||"Consult"} {v ? `• ${v.temperature_c||v.temperature||""}°C BP ${v.systolic_bp||v.systolic||""}/${v.diastolic_bp||v.diastolic||""}` : ""}</p></div></div>
                  <Button size="sm" className="rounded-full bg-[#0f766e] text-[11px]" onClick={()=>openChart(item)}><Eye className="w-3 h-3 mr-1"/> OPEN DOWN</Button>
                </div>
              )})}</div>
            }
          </CardContent>
        </Card>

        {selected && (
          <Card id="consultation-down" className="rounded-[22px] border-teal-300 shadow-2xl bg-white border-2">
            <CardHeader className="bg-gradient-to-r from-teal-50 to-emerald-50 border-b flex flex-row justify-between py-4">
              <div className="flex gap-3 items-center"><div className="h-12 w-12 rounded-2xl bg-teal-600 text-white grid place-items-center font-black text-lg">{selected.patient?.full_name?.charAt(0)}</div><div><CardTitle className="text-base font-black">{selected.patient?.full_name} • {selected.patient?.mrn||selected.patient?.hospital_file_number} • {selected.patient?.hmo_name || "Private Patient"}</CardTitle><p className="text-xs text-slate-600 mt-1">Complaint: {selected.chief_complaint||"General"} • <Badge className={selected.patient?.hmo_name ? "bg-purple-600" : "bg-slate-700"}>{selected.patient?.hmo_name ? `${selected.patient?.hmo_name} → TARIFF CSV` : "Private → Hospital Catalog"}</Badge></p></div></div>
              <Button size="icon" variant="ghost" className="rounded-full" onClick={()=>setSelected(null)}><X className="w-4 h-4"/></Button>
            </CardHeader>
            <CardContent className="p-5 space-y-6">
              <div className="grid grid-cols-5 gap-2">
                {(() => { const v=selected.vital; if(!v) return <div className="col-span-5 p-3 rounded-xl bg-amber-50 border text-xs">⚠️ No vitals</div>; return (<>
                  <div className="p-3 rounded-xl bg-blue-50 border"><p className="text-[10px] font-bold text-blue-700">TEMP</p><p className="font-black text-sm">{v.temperature_c||v.temperature||"—"}°C</p></div>
                  <div className="p-3 rounded-xl bg-red-50 border"><p className="text-[10px] font-bold text-red-700">BP</p><p className="font-black text-sm">{v.systolic_bp||v.systolic||"—"}/{v.diastolic_bp||v.diastolic||"—"}</p></div>
                  <div className="p-3 rounded-xl bg-orange-50 border"><p className="text-[10px] font-bold text-orange-700">PULSE</p><p className="font-black text-sm">{v.pulse_bpm||v.pulse||"—"}</p></div>
                  <div className="p-3 rounded-xl bg-cyan-50 border"><p className="text-[10px] font-bold text-cyan-700">SPO2</p><p className="font-black text-sm">{v.spo2_percent||v.spo2||"—"}%</p></div>
                  <div className="p-3 rounded-xl bg-slate-50 border"><p className="text-[10px] font-bold">WT/PAIN</p><p className="font-black text-sm">{v.weight_kg?`${v.weight_kg}kg`:"—"} {v.pain_score?`P${v.pain_score}`:""}</p></div>
                </> )})()}
              </div>

              <div className="flex flex-wrap gap-2 p-3 rounded-xl bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-200">
                <Button size="sm" className={`rounded-full h-9 text-xs font-bold gap-1.5 ${listening ? "bg-red-600 text-white" : "bg-slate-900 text-white"}`} onClick={toggleVoice}>{listening ? <><MicOff className="w-4 h-4"/> Stop Voice</> : <><Mic className="w-4 h-4"/> Voice to Fill Notes</>}</Button>
                <Button size="sm" variant="outline" className="rounded-full h-9 text-xs font-bold gap-1.5 border-indigo-300 bg-white" disabled={aiLoading} onClick={runAiSuggest}>{aiLoading ? <Loader2 className="w-4 h-4 animate-spin"/> : <Brain className="w-4 h-4"/>} AI Suggest Dx + Drugs + Labs from Complaint</Button>
                <span className="text-[11px] text-slate-500 flex items-center gap-1"><Volume2 className="w-3.5 h-3.5"/> Voice → Notes • AI → ICD10 + tariff drugs/labs/scans (editable)</span>
              </div>

              {aiSuggestions && (
                <div className="p-4 rounded-xl bg-indigo-50 border border-indigo-200 space-y-2">
                  <p className="text-xs font-black flex items-center gap-1.5"><Wand2 className="w-4 h-4 text-indigo-600"/> AI Suggestion - click to add</p>
                  <div className="flex flex-wrap gap-2">
                    {aiSuggestions.diagnoses.map((d:any,i:number)=><Badge key={i} className="bg-indigo-600 text-white cursor-pointer" onClick={()=>{ if(!diagnoses.find(x=>x.code===d.code)) setDiagnoses([...diagnoses, d]); }}>+ {d.code} {d.description}</Badge>)}
                    {aiSuggestions.drugs.map((d:string,i:number)=><Badge key={i} variant="outline" className="bg-white cursor-pointer" onClick={()=>searchDrugs(d)}>+ Drug {d}</Badge>)}
                    {aiSuggestions.labs.map((l:string,i:number)=><Badge key={i} variant="outline" className="bg-amber-50 cursor-pointer" onClick={()=>searchLabs(l)}>+ Lab {l}</Badge>)}
                  </div>
                  {aiSuggestions.note && <p className="text-[11px] bg-white p-2 rounded border">Suggested: {aiSuggestions.note} <Button size="sm" variant="ghost" className="h-6 text-[10px] ml-2" onClick={()=>setNote(prev=>prev?`${prev}\n${aiSuggestions.note}`:aiSuggestions.note)}>Insert</Button></p>}
                </div>
              )}

              <div className="space-y-3">
                <Label className="text-xs font-black flex items-center gap-2"><FileText className="w-3.5 h-3.5"/> Diagnosis - ICD-10 ONLY (not for drugs/labs/scans)</Label>
                <div className="relative"><Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><Input value={icdSearch} onChange={e=>searchICD(e.target.value)} placeholder="Search ICD-10 e.g. B54 malaria, I10 hypertension..." className="pl-8 h-10 text-sm rounded-xl" /></div>
                {icdResults.length>0 && <div className="border rounded-xl max-h-[160px] overflow-auto bg-white shadow">{icdResults.map((icd:any)=><div key={icd.code} className="p-3 hover:bg-teal-50 flex justify-between items-center border-b cursor-pointer" onClick={()=>{ if(!diagnoses.find(d=>d.code===icd.code)) setDiagnoses([...diagnoses, icd]); setIcdSearch(""); setIcdResults([]); }}><div><p className="text-xs font-black">{icd.code}</p><p className="text-[11px] text-slate-600">{icd.description}</p></div><Plus className="w-4 h-4 text-teal-600"/></div>)}</div>}
                <div className="flex flex-wrap gap-2">{diagnoses.map((d,i)=><Badge key={i} className="rounded-full bg-teal-600 text-white gap-1.5 pr-1 py-1 text-xs">{d.code} - {d.description} <Button size="icon" variant="ghost" className="h-5 w-5 rounded-full" onClick={()=>setDiagnoses(diagnoses.filter((_,idx)=>idx!==i))}><X className="w-3 h-3"/></Button></Badge>)}{diagnoses.length===0 && <p className="text-[11px] text-slate-400">No ICD-10 selected - search above (diagnosis only)</p>}</div>
              </div>

              <div className="space-y-3 border-t pt-4">
                <Label className="text-xs font-black flex items-center gap-2"><Pill className="w-3.5 h-3.5"/> Drugs - FROM {selected.patient?.hmo_name ? `${selected.patient?.hmo_name} TARIFF CSV` : "HOSPITAL CATALOG"}</Label>
                <div className="relative"><Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><Input value={drugSearch} onChange={e=>searchDrugs(e.target.value)} placeholder={selected.patient?.hmo_name ? `Search in ${selected.patient?.hmo_name} tariff CSV... e.g. Artemether` : "Search in hospital drug catalog..."} className="pl-8 h-9 text-xs rounded-xl"/></div>
                {drugResults.length>0 && <div className="border rounded-xl max-h-[200px] overflow-auto bg-white shadow">{drugResults.map((d:any,i)=><div key={i} className="p-2.5 hover:bg-emerald-50 flex justify-between border-b cursor-pointer" onClick={()=>{ if(!drugs.find(x=>x.name===d.name)){ setDrugs([...drugs, {...d, dosage:"1 tab", frequency:"BD", duration:"5 days", quantity:10}]); } setDrugSearch(""); setDrugResults([]); }}><div><p className="text-xs font-bold">{d.name}</p><p className="text-[10px] text-slate-500">{d.source} • ₦{d.price} {Number(d.price)===0 ? "(Covered)" : ""}</p></div><Plus className="w-4 h-4 text-emerald-600"/></div>)}</div>}
                <div className="space-y-2">{drugs.map((d,i)=><div key={i} className="p-3 rounded-xl border bg-emerald-50/50 flex gap-2 items-center"><div className="flex-1"><p className="text-xs font-black">{d.name} <span className="font-normal text-[10px]">• {d.source} • ₦{d.price}</span></p><div className="flex gap-1 mt-1"><Input value={d.dosage} onChange={e=>{ const c=[...drugs]; c[i].dosage=e.target.value; setDrugs(c); }} className="h-7 text-[11px] w-20"/><Input value={d.frequency} onChange={e=>{ const c=[...drugs]; c[i].frequency=e.target.value; setDrugs(c); }} className="h-7 text-[11px] w-16"/><Input value={d.duration} onChange={e=>{ const c=[...drugs]; c[i].duration=e.target.value; setDrugs(c); }} className="h-7 text-[11px] w-20"/></div></div><Button size="icon" variant="ghost" onClick={()=>setDrugs(drugs.filter((_,idx)=>idx!==i))}><Trash2 className="w-4 h-4 text-red-500"/></Button></div>)}</div>
              </div>

              <div className="space-y-3 border-t pt-4">
                <Label className="text-xs font-black flex items-center gap-2"><FlaskConical className="w-3.5 h-3.5"/> Labs - FROM {selected.patient?.hmo_name ? `${selected.patient?.hmo_name} TARIFF` : "HOSPITAL PRICE"}</Label>
                <div className="relative"><Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><Input value={labSearch} onChange={e=>searchLabs(e.target.value)} placeholder={`Search labs from ${selected.patient?.hmo_name ? "tariff CSV" : "hospital price"}...`} className="pl-8 h-9 text-xs rounded-xl"/></div>
                {labResults.length>0 && <div className="border rounded-xl max-h-[150px] overflow-auto bg-white shadow">{labResults.map((l:any,i)=><div key={i} className="p-2 hover:bg-amber-50 flex justify-between border-b cursor-pointer" onClick={()=>{ if(!labs.find(x=>x.name===l.name)){ setLabs([...labs, l]); } setLabSearch(""); setLabResults([]); }}><p className="text-xs font-bold">{l.name} • ₦{l.price} • {l.source}</p><Plus className="w-4 h-4"/></div>)}</div>}
                <div className="flex flex-wrap gap-2">{labs.map((l,i)=><Badge key={i} variant="outline" className="gap-1 pr-1 bg-amber-50 text-xs">{l.name} ₦{l.price} • {l.source} <Button size="icon" variant="ghost" className="h-4 w-4" onClick={()=>setLabs(labs.filter((_,idx)=>idx!==i))}><X className="w-3 h-3"/></Button></Badge>)}</div>
              </div>

              <div className="space-y-3 border-t pt-4">
                <Label className="text-xs font-black flex items-center gap-2"><Scan className="w-3.5 h-3.5"/> Scans - FROM {selected.patient?.hmo_name ? `${selected.patient?.hmo_name} TARIFF` : "HOSPITAL PRICE"}</Label>
                <div className="relative"><Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><Input value={scanSearch} onChange={e=>searchScans(e.target.value)} placeholder={`Search scans from ${selected.patient?.hmo_name ? "tariff CSV" : "hospital price"}...`} className="pl-8 h-9 text-xs rounded-xl"/></div>
                {scanResults.length>0 && <div className="border rounded-xl max-h-[150px] overflow-auto bg-white shadow">{scanResults.map((s:any,i)=><div key={i} className="p-2 hover:bg-purple-50 flex justify-between border-b cursor-pointer" onClick={()=>{ if(!scans.find(x=>x.name===s.name)){ setScans([...scans, s]); } setScanSearch(""); setScanResults([]); }}><p className="text-xs font-bold">{s.name} • ₦{s.price} • {s.source}</p><Plus className="w-4 h-4"/></div>)}</div>}
                <div className="flex flex-wrap gap-2">{scans.map((s,i)=><Badge key={i} variant="outline" className="gap-1 pr-1 bg-purple-50 text-xs">{s.name} ₦{s.price} • {s.source} <Button size="icon" variant="ghost" className="h-4 w-4" onClick={()=>setScans(scans.filter((_,idx)=>idx!==i))}><X className="w-3 h-3"/></Button></Badge>)}</div>
              </div>

              <div className="space-y-2 border-t pt-4"><Label className="text-xs font-black">Clinical Notes - Voice & AI seeded (editable)</Label><Textarea value={note} onChange={e=>setNote(e.target.value)} placeholder="Use Voice button to speak, or AI Suggest to seed, then edit..." className="min-h-[120px] text-sm"/></div>
              <div className="flex gap-3 pt-2"><Button className="flex-1 bg-[#0f766e] hover:bg-teal-800 h-12 font-black rounded-xl" disabled={saving} onClick={saveAll}><FileText className="w-4 h-4 mr-2"/>{saving ? "Saving..." : `Save • ${diagnoses.length} ICD10 • ${drugs.length} drugs • ${labs.length} labs • ${scans.length} scans → Pharmacy`}</Button><Button variant="outline" className="h-12 rounded-xl" onClick={()=>setSelected(null)}>Cancel</Button></div>
            </CardContent>
          </Card>
        )}
      </div>
    </HospitalPortalShell>
  );
}
