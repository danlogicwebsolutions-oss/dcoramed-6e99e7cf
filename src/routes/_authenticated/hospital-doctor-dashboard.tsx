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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Stethoscope, FileText, Activity, Clock, Building2, RefreshCw, Search, Play, Eye, Pill, FlaskConical, Scan, Plus, Trash2, Sparkles, X, Mic, MicOff, Brain, Volume2, PackageCheck } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/hospital-doctor-dashboard")({ component: DoctorBeautifulDashboard });

type PrescriptionRow = {
  id: string;
  drug_code: string;
  drug_description: string;
  price: number;
  source: string;
  hmo: string;
  qty_once: string;
  time_freq: string;
  freq_period: string;
  presc_period: string;
  total_qty: string;
  remarks: string;
};

const TIME_FREQ_OPTIONS = ["OD","BD","TDS","QID","QDS","PRN","STAT","Nocte","Mane"];
const FREQ_PERIOD_OPTIONS = ["Hour","Day","Week"];
const PRESC_PERIOD_OPTIONS = ["1","3","5","7","10","14","21","30","60","90"];
const QTY_ONCE_OPTIONS = ["0.5","1","2","1 tab","2 tabs","5ml","10ml"];

function DoctorBeautifulDashboard() {
  const ctx = useHospital();
  const hospitalId = ctx.hospital?.id;
  const hospitalName = ctx.hospital?.name ?? "VICAR SPECIALIST HOSPITAL";
  const [loading, setLoading] = useState(true);
  const [queue, setQueue] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<any>(null);
  const [note, setNote] = useState(""); const [saving, setSaving] = useState(false);
  const [savingRx, setSavingRx] = useState(false);
  const [savingOrders, setSavingOrders] = useState(false);
  const [icdSearch, setIcdSearch] = useState(""); const [icdResults, setIcdResults] = useState<any[]>([]); const [diagnoses, setDiagnoses] = useState<any[]>([]);
  const [drugSearch, setDrugSearch] = useState(""); const [drugResults, setDrugResults] = useState<any[]>([]);
  const [prescriptionRows, setPrescriptionRows] = useState<PrescriptionRow[]>([]);
  const [labSearch, setLabSearch] = useState(""); const [labResults, setLabResults] = useState<any[]>([]); const [labs, setLabs] = useState<any[]>([]);
  const [scanSearch, setScanSearch] = useState(""); const [scanResults, setScanResults] = useState<any[]>([]); const [scans, setScans] = useState<any[]>([]);
  const [listening, setListening] = useState(false); const [aiLoading, setAiLoading] = useState(false);
  const [rxSent, setRxSent] = useState(false); const [ordersSent, setOrdersSent] = useState(false);

  const load = useCallback(async () => {
    if (!hospitalId) { setLoading(false); return; }
    setLoading(true);
    try {
      const { data: encounters } = await supabase.from("hospital_encounters").select("id, hospital_patient_id, stage, status, chief_complaint, created_at").eq("hospital_id", hospitalId).eq("stage", "doctor").neq("status", "completed").order("created_at", {ascending:true}).limit(100);
      let enriched: any[] = [];
      if (encounters?.length) {
        const patientIds = [...new Set(encounters.map((e:any) => e.hospital_patient_id))].filter(Boolean);
        const encIds = encounters.map((e:any) => e.id);
        const [patientsRes, vitalsRes] = await Promise.all([
          supabase.from("hospital_patients").select("id, full_name, mrn, hospital_file_number, phone, hmo_name, patient_type").in("id", patientIds),
          supabase.from("hospital_vitals").select("*").in("encounter_id", encIds).order("created_at", {ascending:false}),
        ]);
        const byPatient = new Map((patientsRes.data || []).map((p:any) => [p.id, p]));
        const byEnc = new Map(); (vitalsRes.data || []).forEach((v:any) => { if (!byEnc.has(v.encounter_id)) byEnc.set(v.encounter_id, []); byEnc.get(v.encounter_id).push(v); });
        enriched = encounters.map((e:any) => ({ ...e, patient: byPatient.get(e.hospital_patient_id), vital: (byEnc.get(e.id) || [])[0] || null }));
      }
      setQueue(enriched);
    } catch(e:any){ toast.error(e.message); } finally { setLoading(false); }
  }, [hospitalId]);
  useEffect(()=>{ void load(); }, [load]);

  const getTariff = () => { const hmo=selected?.patient?.hmo_name?.trim(); const isPrivate=!hmo||hmo.toLowerCase()==="private"; return {hmo, isPrivate}; };

  const searchICD = async (q:string) => {
    setIcdSearch(q); if(q.length<2){ setIcdResults([]); return; }
    try { const {data}=await supabase.from("icd10_codes").select("code, description").or(`code.ilike.%${q}%,description.ilike.%${q}%`).limit(20); if(data?.length){ setIcdResults(data); return; } } catch{}
    setIcdResults([{code:"B54",description:"Malaria"},{code:"I10",description:"Essential hypertension"}].filter(x=>x.code.includes(q.toUpperCase())||x.description.toLowerCase().includes(q.toLowerCase())));
  };

  const searchDrugs = async (q:string) => {
    setDrugSearch(q); if(q.length<1||!selected){ setDrugResults([]); return; }
    const {hmo, isPrivate}=getTariff();
    try {
      if(!isPrivate && hmo){
        const {data}=await supabase.from("hmo_tariffs").select("service_name, price, hmo, service_type").eq("hospital_id", hospitalId).eq("hmo", hmo).ilike("service_name", `%${q}%`).limit(25);
        if(data?.length){ setDrugResults(data.map((d:any)=>({name:d.service_name, code:d.service_name.substring(0,8).toUpperCase(), price:d.price, source:`TARIFF:${d.hmo}`, hmo:d.hmo}))); return; }
      }
      const {data:cat}=await supabase.from("hospital_drug_catalog").select("name, selling_price, price").eq("hospital_id", hospitalId).ilike("name", `%${q}%`).limit(25);
      if(cat?.length){ setDrugResults(cat.map((d:any)=>({name:d.name, code:d.name.substring(0,6).toUpperCase(), price:d.selling_price||d.price, source:"Hospital Catalog"}))); return; }
      const {data:stock}=await supabase.from("hospital_pharmacy_stock").select("drug_name, selling_price, quantity_available").eq("hospital_id", hospitalId).ilike("drug_name", `%${q}%`).limit(25);
      if(stock?.length) setDrugResults(stock.map((d:any)=>({name:d.drug_name, code:d.drug_name.substring(0,6).toUpperCase(), price:d.selling_price, source:`Stock ${d.quantity_available}`, stock:d.quantity_available})));
    } catch{}
  };

  const addPrescriptionRow = (drug:any) => {
    const newRow:PrescriptionRow = {
      id: Math.random().toString(36).substring(2),
      drug_code: drug.code || drug.name.substring(0,6).toUpperCase(),
      drug_description: drug.name,
      price: drug.price,
      source: drug.source,
      hmo: drug.hmo || "",
      qty_once: "1",
      time_freq: "BD",
      freq_period: "Day",
      presc_period: "5",
      total_qty: "10",
      remarks: "",
    };
    setPrescriptionRows([...prescriptionRows, newRow]);
    setDrugSearch(""); setDrugResults([]);
    toast.success(`${drug.name} added to table`);
  };

  const updateRow = (id:string, field: keyof PrescriptionRow, value:string) => {
    setPrescriptionRows(rows => rows.map(r => {
      if(r.id !== id) return r;
      const updated = {...r, [field]: value};
      // auto calc total qty = qty_once * times per day * presc_period
      if(["qty_once","time_freq","presc_period"].includes(field)){
        const qty = parseFloat(updated.qty_once) || 1;
        const freqMap:Record<string,number> = {OD:1, BD:2, TDS:3, QID:4, QDS:4};
        const freq = freqMap[updated.time_freq] || 2;
        const days = parseInt(updated.presc_period) || 5;
        updated.total_qty = Math.ceil(qty * freq * days).toString();
      }
      return updated;
    }));
  };

  const searchLabs = async (q:string) => { setLabSearch(q); if(q.length<1||!selected){ setLabResults([]); return; } const {hmo, isPrivate}=getTariff(); try{ if(!isPrivate && hmo){ const {data}=await supabase.from("hmo_tariffs").select("service_name, price, hmo").eq("hospital_id", hospitalId).eq("hmo", hmo).ilike("service_name", `%${q}%`).limit(20); if(data?.length){ setLabResults(data.map((d:any)=>({name:d.service_name, price:d.price, source:`TARIFF:${d.hmo}`}))); return; } } const {data}=await supabase.from("hospital_lab_catalog").select("name, price").eq("hospital_id", hospitalId).ilike("name", `%${q}%`).limit(20); if(data?.length) setLabResults(data.map((d:any)=>({name:d.name, price:d.price, source:"Hospital Lab"}))); }catch{} };
  const searchScans = async (q:string) => { setScanSearch(q); if(q.length<1||!selected){ setScanResults([]); return; } const {hmo, isPrivate}=getTariff(); try{ if(!isPrivate && hmo){ const {data}=await supabase.from("hmo_tariffs").select("service_name, price, hmo").eq("hospital_id", hospitalId).eq("hmo", hmo).ilike("service_name", `%${q}%`).limit(20); if(data?.length){ setScanResults(data.map((d:any)=>({name:d.service_name, price:d.price, source:`TARIFF:${d.hmo}`}))); return; } } const {data}=await supabase.from("hospital_scan_catalog").select("name, price").eq("hospital_id", hospitalId).ilike("name", `%${q}%`).limit(20); if(data?.length) setScanResults(data.map((d:any)=>({name:d.name, price:d.price, source:"Hospital Scan"}))); }catch{} };

  const toggleVoice = () => {
    if(listening){ setListening(false); return; }
    const SR=(window as any).SpeechRecognition||(window as any).webkitSpeechRecognition;
    if(!SR){ toast.error("Use Chrome"); return; }
    const rec=new SR(); rec.continuous=true; rec.interimResults=true; rec.lang="en-US";
    rec.onstart=()=>setListening(true); rec.onend=()=>setListening(false);
    rec.onresult=(e:any)=>{ let t=""; for(let i=0;i<e.results.length;i++) t+=e.results[i][0].transcript+" "; setNote(prev=>prev?`${prev} ${t}`:t); };
    rec.start();
  };

  const runAiSuggest = async () => {
    if(!selected) return; setAiLoading(true);
    try{
      const c=(selected.chief_complaint||"").toLowerCase();
      if(c.includes("fever")){ 
        const {data}=await supabase.from("hmo_tariffs").select("service_name, price, hmo").eq("hospital_id", hospitalId).eq("hmo", selected.patient?.hmo_name||"").ilike("service_name","%artemether%").limit(1);
        if(data?.[0]) addPrescriptionRow({name:data[0].service_name, code:"ARTM", price:data[0].price, source:`TARIFF:${data[0].hmo}`, hmo:data[0].hmo});
        else addPrescriptionRow({name:"Artemether/Lumefantrine 80/480mg", code:"ARTM", price:0, source:"AI Suggestion"});
      }
      toast.success("AI added prescription - edit Qty/Freq in table");
    } finally { setAiLoading(false); }
  };

  // CHECK STOCK BEFORE SENDING RX
  const checkStock = async () => {
    if(prescriptionRows.length===0) return true;
    try{
      for(const row of prescriptionRows){
        const {data}=await supabase.from("hospital_pharmacy_stock").select("drug_name, quantity_available").eq("hospital_id", hospitalId).ilike("drug_name", `%${row.drug_description.split(" ")[0]}%`).limit(1);
        if(data?.[0] && Number(data[0].quantity_available) < Number(row.total_qty)){
          toast.error(`NOT AVAILABLE: ${row.drug_description} - Need ${row.total_qty}, Available ${data[0].quantity_available}. Use alternative or contact drug upload person`, {duration:6000});
          return false;
        }
      }
      return true;
    }catch{ return true; }
  };

  // SEND PRESCRIPTIONS SEPARATELY TO PHARMACY
  const sendPrescriptionsToPharmacy = async () => {
    if(prescriptionRows.length===0){ toast.error("Add drugs to table first via dropdown"); return; }
    setSavingRx(true);
    try{
      const ok = await checkStock();
      if(!ok){ setSavingRx(false); return; }
      const patient=selected.patient; const hmo=patient?.hmo_name||"Private"; const isPrivate=!hmo||hmo.toLowerCase()==="private";
      const bulk = prescriptionRows.map(r=>({
        encounter_id:selected.id, hospital_id:hospitalId, hospital_patient_id:selected.hospital_patient_id,
        drug_name:r.drug_description, drug_code:r.drug_code, dosage:r.qty_once, frequency:r.time_freq, freq_period:r.freq_period, duration:`${r.presc_period} days`, quantity:r.total_qty, price:r.price, hmo_name:hmo, source:r.source, status: isPrivate ? "awaiting_pharmacy_stock_check" : "awaiting_nhis_vetting", patient_name:patient.full_name, patient_mrn:patient.mrn||patient.hospital_file_number, patient_phone:patient.phone, patient_type:isPrivate?"private":"hmo", qty_taken_once:r.qty_once, time_freq:r.time_freq, presc_period:r.presc_period, total_quantity:r.total_qty, remarks:r.remarks,
      }));
      const {error}=await supabase.from("hospital_prescriptions").insert(bulk as any);
      if(error) throw error;
      toast.success(`✅ ${prescriptionRows.length} drugs bulk sent to ${isPrivate ? "Pharmacy (vet stock → billing)" : "NHIS Desk (vetting → pharmacy)"} with patient info`);
      setRxSent(true);
    }catch(e:any){ toast.error(e.message); } finally { setSavingRx(false); }
  };

  // SEND LABS/SCANS SEPARATELY
  const sendOrdersSeparately = async () => {
    if(labs.length===0 && scans.length===0){ toast.error("No labs/scans"); return; }
    setSavingOrders(true);
    try{
      const patient=selected.patient; const hmo=patient?.hmo_name||"Private"; const isPrivate=!hmo||hmo.toLowerCase()==="private";
      const all=[...labs.map(l=>({...l, order_type:"lab"})), ...scans.map(s=>({...s, order_type:"scan"}))];
      const bulk=all.map(o=>({ encounter_id:selected.id, hospital_id:hospitalId, hospital_patient_id:selected.hospital_patient_id, test_name:o.name, order_type:o.order_type, price:o.price, hmo_name:hmo, source:o.source, status:isPrivate?"pending":"awaiting_nhis_vetting", patient_name:patient.full_name, patient_mrn:patient.mrn||patient.hospital_file_number }));
      const {error}=await supabase.from("hospital_diagnostic_orders").insert(bulk as any);
      if(error) throw error;
      toast.success(`✅ ${all.length} orders bulk sent to ${isPrivate?"Lab/Radiology":"NHIS Desk → Lab"} separately`);
      setOrdersSent(true);
    }catch(e:any){ toast.error(e.message); } finally { setSavingOrders(false); }
  };

  // FINISH CONSULTATION - GO BACK TO NEXT PATIENT
  const finishConsultation = async () => {
    if(!selected) return;
    if(!rxSent && prescriptionRows.length>0){ toast.error("Send prescriptions to pharmacy first via button under table"); return; }
    if(diagnoses.length===0 && !note.trim()){ toast.error("Add diagnosis or notes"); return; }
    setSaving(true);
    try{
      const patient=selected.patient; const hmo=patient?.hmo_name||"Private"; const isPrivate=!hmo||hmo.toLowerCase()==="private";
      const nextStage = isPrivate ? "pharmacy" : "nhis";
      await supabase.from("hospital_encounters").update({ stage: nextStage, status: isPrivate ? "awaiting_pharmacy_stock_check" : "awaiting_nhis_vetting", doctor_notes:note, doctor_diagnoses:diagnoses.map(d=>`${d.code} ${d.description}`).join(", "), updated_at:new Date().toISOString(), patient_full_name:patient.full_name, patient_mrn:patient.mrn||patient.hospital_file_number, patient_hmo:hmo }).eq("id", selected.id);
      if(diagnoses.length){ const diagBulk=diagnoses.map(d=>({ encounter_id:selected.id, hospital_id:hospitalId, hospital_patient_id:selected.hospital_patient_id, icd10_code:d.code, description:d.description, is_primary:diagnoses[0].code===d.code, patient_name:patient.full_name, hmo_name:hmo })); await supabase.from("hospital_diagnoses").insert(diagBulk as any).catch(()=>{}); }
      toast.success(`Finished: ${patient.full_name} → ${isPrivate ? "Pharmacy" : "NHIS Desk"} - Pick next patient`);
      setQueue(q=>q.filter(x=>x.id!==selected.id));
      setSelected(null); setPrescriptionRows([]); setLabs([]); setScans([]); setDiagnoses([]); setNote(""); setRxSent(false); setOrdersSent(false);
      document.getElementById("queue-top")?.scrollIntoView({behavior:"smooth"});
    }catch(e:any){ toast.error(e.message); } finally { setSaving(false); }
  };

  if(loading) return (<HospitalPortalShell ctx={ctx} title="Doctor Work Station" allowed={["hospital_admin","doctor"]}><div className="flex min-h-[50vh] items-center justify-center"><Loader2 className="h-6 w-6 animate-spin"/></div></HospitalPortalShell>);
  const filteredQueue = queue.filter((q:any)=> (q.patient?.full_name||"").toLowerCase().includes(search.toLowerCase()));

  return (
    <HospitalPortalShell ctx={ctx} title="Doctor Work Station" description="VICAR - Doctor" allowed={["hospital_admin","hospital_it","doctor","hospital_doctor"]}>
      <div className="space-y-5">
        <div id="queue-top" className="rounded-[22px] p-[1.5px] bg-gradient-to-r from-teal-600 via-emerald-500 to-teal-600 shadow-xl">
          <div className="rounded-[20px] bg-gradient-to-br from-[#0f766e] to-[#115e59] p-5 text-white flex justify-between"><div><h1 className="text-[22px] font-black flex items-center gap-2"><Stethoscope className="w-5 h-5 text-yellow-300"/> Doctor Work Station - Prescription Table + Separate Send</h1><p className="text-teal-100 text-[11px] mt-1">NHIS/HMO drugs from tariff CSV • Private from hospital catalog • Drugs table like your screenshot • Send Rx separately → Finish → Next patient</p></div><Button onClick={load} size="sm" className="rounded-full bg-white text-teal-800 font-black h-8 text-xs"><RefreshCw className="w-3 h-3 mr-1"/> Refresh ({queue.length})</Button></div>
        </div>

        <Card className="rounded-[22px] border-slate-200 shadow-xl">
          <CardHeader className="bg-slate-50 border-b flex flex-row justify-between py-3"><CardTitle className="text-sm font-black flex items-center gap-2"><Play className="w-4 h-4 fill-teal-600"/> Live Queue ({filteredQueue.length}) - Pick Next Patient After Finish</CardTitle><div className="relative"><Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><Input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search..." className="h-8 w-36 rounded-full pl-8 text-xs"/></div></CardHeader>
          <CardContent className="p-0 max-h-[400px] overflow-auto">
            {filteredQueue.length===0 ? <div className="p-10 text-center text-sm text-slate-400">No patients - all finished</div> :
              <div className="divide-y">{filteredQueue.map((item:any)=>{ const name=item.patient?.full_name||"Patient"; const hmo=item.patient?.hmo_name||"Private"; return (
                <div key={item.id} className={`p-3 flex justify-between items-center hover:bg-teal-50/50 ${selected?.id===item.id ? "bg-teal-50 border-l-4 border-l-teal-600" : ""}`}>
                  <div className="flex gap-2 items-center"><div className="h-9 w-9 rounded-xl bg-teal-600 text-white grid place-items-center font-bold text-xs">{name.charAt(0)}</div><div><p className="text-xs font-black">{name} <Badge variant="outline" className="text-[9px] ml-1">{item.patient?.mrn||item.patient?.hospital_file_number} • {hmo}</Badge></p><p className="text-[10px] text-slate-500">{item.chief_complaint||"Consult"}</p></div></div>
                  <Button size="sm" className="rounded-full bg-[#0f766e] text-[10px] h-7" onClick={()=>{ setSelected(item); setRxSent(false); setOrdersSent(false); setPrescriptionRows([]); setLabs([]); setScans([]); setDiagnoses([]); setNote(""); setTimeout(()=>document.getElementById("consultation-down")?.scrollIntoView({behavior:"smooth"}),100); }}><Eye className="w-3 h-3 mr-1"/> OPEN DOWN</Button>
                </div>
              )})}</div>
            }
          </CardContent>
        </Card>

        {selected && (
          <Card id="consultation-down" className="rounded-[22px] border-teal-300 shadow-2xl bg-white border-2 overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-teal-50 to-emerald-50 border-b py-3 flex flex-row justify-between">
              <div className="flex gap-2 items-center"><div className="h-10 w-10 rounded-xl bg-teal-600 text-white grid place-items-center font-black">{selected.patient?.full_name?.charAt(0)}</div><div><CardTitle className="text-sm font-black">{selected.patient?.full_name} • {selected.patient?.mrn||selected.patient?.hospital_file_number} • {selected.patient?.hmo_name||"Private"}</CardTitle><p className="text-[11px] text-slate-600">Complaint: {selected.chief_complaint||"General"} • {selected.patient?.hmo_name ? "NHIS/HMO → NHIS Desk vetting → Pharmacy" : "Private → Pharmacy stock check → Payment"}</p></div></div>
              <Button size="icon" variant="ghost" className="rounded-full" onClick={()=>setSelected(null)}><X className="w-4 h-4"/></Button>
            </CardHeader>
            <CardContent className="p-0 space-y-0">

              {/* VITALS */}
              <div className="p-4 grid grid-cols-5 gap-2 bg-slate-50 border-b">
                {(() => { const v=selected.vital; if(!v) return <div className="col-span-5 text-[11px]">No vitals</div>; return (<>
                  <div className="p-2 rounded bg-white border text-center"><p className="text-[9px] font-bold">TEMP</p><p className="font-black text-xs">{v.temperature_c||v.temperature||"—"}°C</p></div>
                  <div className="p-2 rounded bg-white border text-center"><p className="text-[9px] font-bold">BP</p><p className="font-black text-xs">{v.systolic_bp||v.systolic||"—"}/{v.diastolic_bp||v.diastolic||"—"}</p></div>
                  <div className="p-2 rounded bg-white border text-center"><p className="text-[9px] font-bold">PULSE</p><p className="font-black text-xs">{v.pulse_bpm||v.pulse||"—"}</p></div>
                  <div className="p-2 rounded bg-white border text-center"><p className="text-[9px] font-bold">SPO2</p><p className="font-black text-xs">{v.spo2_percent||v.spo2||"—"}%</p></div>
                  <div className="p-2 rounded bg-white border text-center"><p className="text-[9px] font-bold">WT</p><p className="font-black text-xs">{v.weight_kg||"—"}kg</p></div>
                </> )})()}
              </div>

              {/* VOICE + AI BAR */}
              <div className="p-3 flex flex-wrap gap-2 bg-gradient-to-r from-indigo-50 to-purple-50 border-b">
                <Button size="sm" className={`rounded-full h-7 text-[11px] gap-1 ${listening?"bg-red-600 text-white":"bg-slate-900 text-white"}`} onClick={toggleVoice}>{listening?<><MicOff className="w-3 h-3"/> Stop</>:<><Mic className="w-3 h-3"/> Voice Fill</>}</Button>
                <Button size="sm" variant="outline" className="rounded-full h-7 text-[11px] gap-1 bg-white" disabled={aiLoading} onClick={runAiSuggest}><Brain className="w-3 h-3"/> AI Add Drug</Button>
                <span className="text-[10px] text-slate-500">Voice → Notes • AI pulls from {selected.patient?.hmo_name||"catalog"}</span>
              </div>

              {/* ICD10 */}
              <div className="p-4 space-y-2 border-b">
                <Label className="text-[11px] font-black">Diagnosis - ICD-10 ONLY</Label>
                <div className="relative"><Search className="w-3 h-3 absolute left-2 top-1/2 -translate-y-1/2 text-slate-400"/><Input value={icdSearch} onChange={e=>searchICD(e.target.value)} placeholder="Search ICD10 e.g. B54 malaria" className="pl-7 h-8 text-xs rounded-lg"/></div>
                {icdResults.length>0 && <div className="border rounded-lg max-h-[120px] overflow-auto bg-white shadow text-xs">{icdResults.map((icd:any)=><div key={icd.code} className="p-2 hover:bg-teal-50 flex justify-between border-b cursor-pointer" onClick={()=>{ if(!diagnoses.find(d=>d.code===icd.code)) setDiagnoses([...diagnoses, icd]); setIcdSearch(""); setIcdResults([]); }}><span>{icd.code} {icd.description}</span><Plus className="w-3 h-3"/></div>)}</div>}
                <div className="flex flex-wrap gap-1">{diagnoses.map((d,i)=><Badge key={i} className="bg-teal-600 text-white text-[10px] gap-1 pr-1">{d.code} <Button size="icon" variant="ghost" className="h-3 w-3" onClick={()=>setDiagnoses(diagnoses.filter((_,idx)=>idx!==i))}><X className="w-2 h-2"/></Button></Badge>)}</div>
              </div>

              {/* DRUGS PRESCRIBED TABLE - LIKE YOUR SCREENSHOT */}
              <div className="bg-white">
                <div className="bg-[#0f3d1f] text-white px-4 py-2 font-black text-sm flex justify-between items-center"><span>Drugs Prescribed</span><Badge className="bg-white text-[#0f3d1f] text-[10px]">{prescriptionRows.length} drugs • {selected.patient?.hmo_name ? `${selected.patient?.hmo_name} Tariff` : "Private Catalog"}</Badge></div>
                
                {/* DROPDOWN TO ADD ALL PRESCRIBED DRUGS */}
                <div className="p-3 bg-slate-50 border-b flex gap-2 items-center">
                  <div className="flex-1 relative"><Search className="w-3 h-3 absolute left-2 top-1/2 -translate-y-1/2 text-slate-400"/><Input value={drugSearch} onChange={e=>searchDrugs(e.target.value)} placeholder={selected.patient?.hmo_name ? `Dropdown: Search in ${selected.patient?.hmo_name} tariff CSV...` : "Dropdown: Search in hospital drug catalog..."} className="pl-7 h-9 text-xs rounded-lg bg-white"/></div>
                  {drugResults.length>0 && (
                    <div className="absolute z-20 mt-[200px] w-[90%] border rounded-xl max-h-[200px] overflow-auto bg-white shadow-xl">
                      {drugResults.map((d:any,i)=><div key={i} className="p-2 hover:bg-emerald-50 flex justify-between border-b cursor-pointer" onClick={()=>addPrescriptionRow(d)}><div><p className="text-xs font-bold">{d.name}</p><p className="text-[10px] text-slate-500">{d.code} • {d.source} • ₦{d.price}</p></div><Plus className="w-4 h-4 text-emerald-600"/></div>)}
                    </div>
                  )}
                </div>

                {/* TABLE */}
                <div className="overflow-x-auto">
                  <table className="w-full text-[11px]">
                    <thead className="bg-[#e8f5e9] text-[#0f3d1f] font-bold">
                      <tr><th className="p-2 text-left border">Drug Codes</th><th className="p-2 text-left border min-w-[200px]">Drug Description (Provider Drug Description)</th><th className="p-2 text-center border">Qty Taken in Once</th><th className="p-2 text-center border">Time Freq.</th><th className="p-2 text-center border">Freq. Period</th><th className="p-2 text-center border">Presc. Period</th><th className="p-2 text-center border">Total Qty</th><th className="p-2 text-left border">Remarks</th><th className="p-2 border">Action</th></tr>
                    </thead>
                    <tbody>
                      {prescriptionRows.length===0 ? (
                        <tr><td colSpan={9} className="p-6 text-center text-slate-400 text-xs">No drugs yet - Use dropdown above to add all prescribed drugs</td></tr>
                      ) : prescriptionRows.map((row)=>(
                        <tr key={row.id} className="hover:bg-yellow-50/50">
                          <td className="p-1 border"><Input value={row.drug_code} onChange={e=>updateRow(row.id, "drug_code", e.target.value)} className="h-7 text-[11px] w-[70px]"/></td>
                          <td className="p-1 border"><div className="font-bold text-xs">{row.drug_description}</div><div className="text-[9px] text-slate-500">{row.source} • ₦{row.price}</div></td>
                          <td className="p-1 border"><Select value={row.qty_once} onValueChange={v=>updateRow(row.id, "qty_once", v)}><SelectTrigger className="h-7 text-[11px] w-[70px]"><SelectValue/></SelectTrigger><SelectContent>{QTY_ONCE_OPTIONS.map(o=><SelectItem key={o} value={o} className="text-[11px]">{o}</SelectItem>)}</SelectContent></Select></td>
                          <td className="p-1 border"><Select value={row.time_freq} onValueChange={v=>updateRow(row.id, "time_freq", v)}><SelectTrigger className="h-7 text-[11px] w-[70px]"><SelectValue/></SelectTrigger><SelectContent>{TIME_FREQ_OPTIONS.map(o=><SelectItem key={o} value={o} className="text-[11px]">{o}</SelectItem>)}</SelectContent></Select></td>
                          <td className="p-1 border"><Select value={row.freq_period} onValueChange={v=>updateRow(row.id, "freq_period", v)}><SelectTrigger className="h-7 text-[11px] w-[60px]"><SelectValue/></SelectTrigger><SelectContent>{FREQ_PERIOD_OPTIONS.map(o=><SelectItem key={o} value={o} className="text-[11px]">{o}</SelectItem>)}</SelectContent></Select></td>
                          <td className="p-1 border"><div className="flex items-center gap-1"><Select value={row.presc_period} onValueChange={v=>updateRow(row.id, "presc_period", v)}><SelectTrigger className="h-7 text-[11px] w-[60px]"><SelectValue/></SelectTrigger><SelectContent>{PRESC_PERIOD_OPTIONS.map(o=><SelectItem key={o} value={o} className="text-[11px]">{o}</SelectItem>)}</SelectContent></Select><span className="text-[10px]">Day</span></div></td>
                          <td className="p-1 border"><Input value={row.total_qty} onChange={e=>updateRow(row.id, "total_qty", e.target.value)} className="h-7 text-[11px] w-[50px] font-bold"/></td>
                          <td className="p-1 border"><Input value={row.remarks} onChange={e=>updateRow(row.id, "remarks", e.target.value)} placeholder="Remarks" className="h-7 text-[11px] w-[90px]"/></td>
                          <td className="p-1 border"><Button size="icon" variant="ghost" className="h-6 w-6" onClick={()=>setPrescriptionRows(prescriptionRows.filter(r=>r.id!==row.id))}><Trash2 className="w-3 h-3 text-red-500"/></Button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* BUTTON UNDER SELECTED DRUGS TO BE SEND TO PHARMACY SEPARATELY */}
                {prescriptionRows.length>0 && (
                  <div className="p-3 bg-amber-50 border-t flex flex-col md:flex-row gap-2 justify-between items-center">
                    <div className="text-[11px]"><p className="font-bold">Selected: {prescriptionRows.length} drugs with patient info</p><p className="text-slate-600">Patient: {selected.patient?.full_name} • {selected.patient?.hmo_name||"Private"} • {selected.patient?.phone} • Stock will be checked before sending</p></div>
                    <Button disabled={savingRx || rxSent} onClick={sendPrescriptionsToPharmacy} className={`rounded-full h-9 text-xs font-black px-6 ${rxSent ? "bg-green-600" : "bg-[#0f3d1f] hover:bg-green-900"} text-white`}>
                      {savingRx ? <><Loader2 className="w-4 h-4 mr-2 animate-spin"/> Checking Stock & Sending...</> : rxSent ? <><PackageCheck className="w-4 h-4 mr-2"/> ✓ Sent to {selected.patient?.hmo_name ? "NHIS Desk" : "Pharmacy"}</> : <><Pill className="w-4 h-4 mr-2"/> Send Prescriptions to {selected.patient?.hmo_name ? "NHIS Desk (vetting)" : "Pharmacy (vet stock)"} Separately</>}
                    </Button>
                  </div>
                )}
                {prescriptionRows.length===0 && <div className="p-2 bg-slate-50 text-[10px] text-slate-400 text-center">Dropdown above to add all prescribed drugs - each row has Drug Codes, Qty Once, Time Freq, Freq Period, Presc Period, Total Qty</div>}
              </div>

              {/* REMARKS + ATTACH DOCUMENTS + LABS/SCANS SEPARATELY */}
              <div className="border-t">
                <div className="bg-[#0f3d1f] text-white px-4 py-1.5 font-black text-sm">Remarks</div>
                <div className="p-3"><Textarea value={note} onChange={e=>setNote(e.target.value)} placeholder="System Remarks / Clinical Notes..." className="min-h-[80px] text-xs"/></div>
                
                <div className="bg-[#0f3d1f] text-white px-4 py-1.5 font-black text-sm flex justify-between"><span>Labs / Scans - Send Separately from Drugs</span><span className="text-[10px] font-normal">NHIS/HMO → NHIS Desk • Private → Lab directly</span></div>
                <div className="p-3 space-y-3 bg-slate-50">
                  <div className="flex gap-2">
                    <div className="flex-1 relative"><Search className="w-3 h-3 absolute left-2 top-1/2 -translate-y-1/2 text-slate-400"/><Input value={labSearch} onChange={e=>searchLabs(e.target.value)} placeholder="Search labs from tariff..." className="pl-7 h-8 text-xs bg-white"/></div>
                    <div className="flex-1 relative"><Search className="w-3 h-3 absolute left-2 top-1/2 -translate-y-1/2 text-slate-400"/><Input value={scanSearch} onChange={e=>searchScans(e.target.value)} placeholder="Search scans from tariff..." className="pl-7 h-8 text-xs bg-white"/></div>
                  </div>
                  {(labResults.length>0||scanResults.length>0) && (
                    <div className="border rounded-lg max-h-[120px] overflow-auto bg-white shadow text-xs">
                      {labResults.map((l:any,i)=><div key={`l${i}`} className="p-2 hover:bg-amber-50 flex justify-between border-b cursor-pointer" onClick={()=>{ if(!labs.find(x=>x.name===l.name)){ setLabs([...labs, l]); } setLabSearch(""); setLabResults([]); }}><span>{l.name} • ₦{l.price} • {l.source}</span><Plus className="w-3 h-3"/></div>)}
                      {scanResults.map((s:any,i)=><div key={`s${i}`} className="p-2 hover:bg-purple-50 flex justify-between border-b cursor-pointer" onClick={()=>{ if(!scans.find(x=>x.name===s.name)){ setScans([...scans, s]); } setScanSearch(""); setScanResults([]); }}><span>{s.name} • ₦{s.price} • {s.source}</span><Plus className="w-3 h-3"/></div>)}
                    </div>
                  )}
                  <div className="flex flex-wrap gap-1">{labs.map((l,i)=><Badge key={i} variant="outline" className="text-[10px] bg-amber-50 gap-1 pr-1">{l.name} <Button size="icon" variant="ghost" className="h-3 w-3" onClick={()=>setLabs(labs.filter((_,idx)=>idx!==i))}><X className="w-2 h-2"/></Button></Badge>)}{scans.map((s,i)=><Badge key={`s${i}`} variant="outline" className="text-[10px] bg-purple-50 gap-1 pr-1">{s.name} <Button size="icon" variant="ghost" className="h-3 w-3" onClick={()=>setScans(scans.filter((_,idx)=>idx!==i))}><X className="w-2 h-2"/></Button></Badge>)}</div>
                  {(labs.length>0||scans.length>0) && (
                    <Button size="sm" disabled={savingOrders||ordersSent} onClick={async()=>{
                      setSavingOrders(true);
                      try{
                        const patient=selected.patient; const hmo=patient?.hmo_name||"Private"; const isPrivate=!hmo||hmo.toLowerCase()==="private";
                        const all=[...labs.map(l=>({...l, order_type:"lab"})), ...scans.map(s=>({...s, order_type:"scan"}))];
                        const bulk=all.map(o=>({ encounter_id:selected.id, hospital_id:hospitalId, hospital_patient_id:selected.hospital_patient_id, test_name:o.name, order_type:o.order_type, price:o.price, hmo_name:hmo, source:o.source, status:isPrivate?"pending":"awaiting_nhis_vetting", patient_name:patient.full_name, patient_mrn:patient.mrn||patient.hospital_file_number }));
                        const {error}=await supabase.from("hospital_diagnostic_orders").insert(bulk as any);
                        if(error) throw error;
                        toast.success(`✅ ${all.length} orders bulk sent separately to ${isPrivate?"Lab/Radiology":"NHIS Desk"}`);
                        setOrdersSent(true);
                      }catch(e:any){ toast.error(e.message); } finally { setSavingOrders(false); }
                    }} className={`rounded-full h-8 text-[11px] ${ordersSent ? "bg-green-600" : "bg-amber-600 hover:bg-amber-700"} text-white`}>
                      {ordersSent ? "✓ Orders Sent" : `Send ${labs.length+scans.length} Labs/Scans Separately to ${selected.patient?.hmo_name ? "NHIS Desk" : "Lab"}`}
                    </Button>
                  )}
                </div>

                <div className="bg-[#0f3d1f] text-white px-4 py-1.5 font-black text-sm">Attach Documents</div>
                <div className="p-3 text-[11px] text-slate-500">Attach Medical Report - Optional</div>
              </div>

              {/* FINISH CONSULTATION AND GO BACK AND SELECT NEXT PATIENT */}
              <div className="p-4 bg-slate-900 text-white flex flex-col md:flex-row gap-3 justify-between items-center">
                <div className="text-xs">
                  <p className="font-black">Finish Consultation - Bulk with Patient Info</p>
                  <p className="text-slate-300 text-[11px]">Patient: {selected.patient?.full_name} • {selected.patient?.hmo_name||"Private"} • Rx: {prescriptionRows.length} {rxSent?"✓ Sent":"• Not yet sent"} • Orders: {labs.length+scans.length} {ordersSent?"✓ Sent":""} • Dx: {diagnoses.length}</p>
                  <p className="text-amber-300 text-[10px]">1. Send Rx via button under table → 2. Send Orders separately → 3. Click Finish Consultation → Back to queue to pick next patient</p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" className="rounded-full h-10 text-xs bg-white text-slate-900" onClick={()=>setSelected(null)}>Cancel</Button>
                  <Button disabled={saving} onClick={async()=>{
                    if(!rxSent && prescriptionRows.length>0){ toast.error("Send prescriptions to pharmacy first via button under table"); return; }
                    if(diagnoses.length===0 && !note.trim()){ toast.error("Add diagnosis or notes"); return; }
                    setSaving(true);
                    try{
                      const patient=selected.patient; const hmo=patient?.hmo_name||"Private"; const isPrivate=!hmo||hmo.toLowerCase()==="private";
                      await supabase.from("hospital_encounters").update({ stage: isPrivate ? "pharmacy" : "nhis", status: isPrivate ? "awaiting_pharmacy_stock_check" : "awaiting_nhis_vetting", doctor_notes:note, doctor_diagnoses:diagnoses.map(d=>`${d.code} ${d.description}`).join(", "), updated_at:new Date().toISOString(), patient_full_name:patient.full_name, patient_mrn:patient.mrn||patient.hospital_file_number, patient_hmo:hmo }).eq("id", selected.id);
                      if(diagnoses.length){ const diagBulk=diagnoses.map(d=>({ encounter_id:selected.id, hospital_id:hospitalId, hospital_patient_id:selected.hospital_patient_id, icd10_code:d.code, description:d.description, is_primary:diagnoses[0].code===d.code, patient_name:patient.full_name, hmo_name:hmo })); await supabase.from("hospital_diagnoses").insert(diagBulk as any).catch(()=>{}); }
                      toast.success(`Finished: ${patient.full_name} → ${isPrivate ? "Pharmacy" : "NHIS Desk"} - Select next patient`);
                      setQueue(q=>q.filter(x=>x.id!==selected.id)); setSelected(null); setPrescriptionRows([]); setLabs([]); setScans([]); setDiagnoses([]); setNote(""); setRxSent(false); setOrdersSent(false);
                      document.getElementById("queue-top")?.scrollIntoView({behavior:"smooth"});
                    }catch(e:any){ toast.error(e.message); } finally { setSaving(false); }
                  }} className="rounded-full h-10 text-xs font-black px-6 bg-[#0f766e] hover:bg-teal-800 text-white">
                    {saving ? <><Loader2 className="w-4 h-4 mr-2 animate-spin"/> Finishing...</> : <><FileText className="w-4 h-4 mr-2"/> Finish Consultation & Pick Next Patient</>}
                  </Button>
                </div>
              </div>

            </CardContent>
          </Card>
        )}
      </div>
    </HospitalPortalShell>
  );
}
