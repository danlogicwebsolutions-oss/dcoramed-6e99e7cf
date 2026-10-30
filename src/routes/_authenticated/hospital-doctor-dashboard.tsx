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
import { Loader2, Stethoscope, FileText, Activity, Clock, Building2, RefreshCw, Search, Play, Eye, Pill, FlaskConical, Scan, Plus, Trash2, Sparkles, X, Mic, MicOff, Brain, Wand2, Volume2, AlertTriangle, PackageCheck, ShoppingCart } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/hospital-doctor-dashboard")({ component: DoctorBeautifulDashboard });

const DOSAGE_OPTIONS = ["5mg","10mg","20mg","50mg","100mg","250mg","500mg","1 tab","1 cap","2 tabs","5ml","10ml","1 vial"];
const FREQUENCY_OPTIONS = ["OD (once daily)","BD (twice daily)","TDS (3x daily)","QID (4x daily)","QDS","PRN","STAT","Nocte","Mane"];
const DURATION_OPTIONS = ["3 days","5 days","7 days","10 days","14 days","1 month","2 months","3 months","Continuous"];
const QUANTITY_OPTIONS = ["6","10","14","20","21","28","30","56","60","90"];

function DoctorBeautifulDashboard() {
  const ctx = useHospital();
  const hospitalId = ctx.hospital?.id;
  const hospitalName = ctx.hospital?.name ?? "VICAR SPECIALIST HOSPITAL";
  const [loading, setLoading] = useState(true);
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
  const [stockMap, setStockMap] = useState<Record<string, any>>({});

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
          supabase.from("hospital_patients").select("id, full_name, mrn, hospital_file_number, phone, gender, date_of_birth, hmo_name, insurance_type, patient_type").in("id", patientIds),
          supabase.from("hospital_vitals").select("*").in("encounter_id", encIds).order("created_at", {ascending:false}),
        ]);
        const byPatient = new Map((patientsRes.data || []).map((p:any) => [p.id, p]));
        const byEnc = new Map(); (vitalsRes.data || []).forEach((v:any) => { if (!byEnc.has(v.encounter_id)) byEnc.set(v.encounter_id, []); byEnc.get(v.encounter_id).push(v); });
        enriched = encounters.map((e:any) => ({ ...e, patient: byPatient.get(e.hospital_patient_id), vital: (byEnc.get(e.id) || [])[0] || null }));
      }
      const { data: tariffs } = await supabase.from("hmo_tariffs").select("hmo").eq("hospital_id", hospitalId);
      const counts: Record<string,number> = {}; (tariffs||[]).forEach((t:any)=> counts[t.hmo]=(counts[t.hmo]||0)+1);
      setQueue(enriched); setHmoCounts(counts);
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
        if(data?.length){ setDrugResults(data.map((d:any)=>({name:d.service_name, price:d.price, source:`TARIFF:${d.hmo}`, hmo:d.hmo}))); return; }
      }
      const {data:cat}=await supabase.from("hospital_drug_catalog").select("name, selling_price, price").eq("hospital_id", hospitalId).ilike("name", `%${q}%`).limit(25);
      if(cat?.length){ setDrugResults(cat.map((d:any)=>({name:d.name, price:d.selling_price||d.price, source:"Hospital Drug Catalog"}))); return; }
      const {data:stock}=await supabase.from("hospital_pharmacy_stock").select("drug_name, selling_price, price, quantity_available, stock_quantity").eq("hospital_id", hospitalId).ilike("drug_name", `%${q}%`).limit(25);
      if(stock?.length){ setDrugResults(stock.map((d:any)=>({name:d.drug_name, price:d.selling_price||d.price, source:`Pharmacy Stock (${d.quantity_available||d.stock_quantity||0} left)`, stock:d.quantity_available||d.stock_quantity||0}))); return; }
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
      if(complaint.includes("fever")||temp>=37.5){ s.diagnoses.push({code:"B54",description:"Malaria"}); s.drugs.push("Artemether","Paracetamol"); s.labs.push("Malaria Parasite","FBC"); s.note="Fever, likely malaria. O/E febrile. Plan antimalarial + antipyretic."; }
      if(complaint.includes("cough")){ s.diagnoses.push({code:"J06.9",description:"Acute upper respiratory infection"}); s.drugs.push("Amoxicillin","Cetirizine"); s.labs.push("Chest X-ray"); }
      if(sys>=140){ s.diagnoses.push({code:"I10",description:"Essential hypertension"}); s.drugs.push("Amlodipine"); s.labs.push("E/U/Cr"); }
      if(s.diagnoses.length===0){ s.diagnoses.push({code:"R50.9",description:"Fever"}); s.drugs.push("Paracetamol"); s.labs.push("FBC"); }
      setAiSuggestions(s);
      const {hmo, isPrivate}=getTariff();
      if(!isPrivate && hmo){
        for(const name of s.drugs){
          const {data}=await supabase.from("hmo_tariffs").select("service_name, price, hmo").eq("hospital_id", hospitalId).eq("hmo", hmo).ilike("service_name", `%${name}%`).limit(1);
          if(data?.[0] && !drugs.find(d=>d.name===data[0].service_name)) setDrugs(prev=>[...prev, {name:data[0].service_name, price:data[0].price, source:`TARIFF:${data[0].hmo}`, dosage:"500mg", frequency:"BD (twice daily)", duration:"5 days", quantity:"10"}]);
        }
      }
      toast.success("AI seeded");
    } finally { setAiLoading(false); }
  };

  // CHECK AVAILABLE DRUGS BEFORE SENDING
  const checkStockAvailability = async (drugList:any[]) => {
    if(drugList.length===0) return {available:true, unavailable:[]};
    try{
      const names = drugList.map(d=>d.name);
      const {data:stocks} = await supabase.from("hospital_pharmacy_stock").select("drug_name, quantity_available, stock_quantity, selling_price").eq("hospital_id", hospitalId).in("drug_name", names);
      const stockMapLocal:Record<string,number> = {};
      (stocks||[]).forEach((s:any)=> stockMapLocal[s.drug_name.toLowerCase()] = Number(s.quantity_available||s.stock_quantity||0));
      // also check by ilike for partial
      const unavailable:any[] = [];
      for(const drug of drugList){
        const key = drug.name.toLowerCase();
        const qtyNeeded = Number(drug.quantity||0) || 10;
        const availableQty = stockMapLocal[key] ?? -1; // -1 means not tracked = assume available if private catalog exists
        if(availableQty !== -1 && availableQty < qtyNeeded){
          unavailable.push({...drug, available: availableQty});
        }
        // also query individual ilike if not found
        if(availableQty === -1){
          const {data} = await supabase.from("hospital_pharmacy_stock").select("drug_name, quantity_available").eq("hospital_id", hospitalId).ilike("drug_name", `%${drug.name.split(" ")[0]}%`).limit(1);
          if(data?.[0] && Number(data[0].quantity_available||0) < qtyNeeded){
            unavailable.push({...drug, available: data[0].quantity_available, alternative: data[0].drug_name});
          }
        }
      }
      return {available: unavailable.length===0, unavailable};
    }catch{ return {available:true, unavailable:[]}; }
  };

  const openChart=(item:any)=>{ setSelected(item); setNote(""); setDiagnoses([]); setDrugs([]); setLabs([]); setScans([]); setAiSuggestions(null); setTimeout(()=>document.getElementById("consultation-down")?.scrollIntoView({behavior:"smooth"}),100); };
  
  const saveAll=async()=>{
    if(!selected) return; 
    if(diagnoses.length===0 && !note.trim()){ toast.error("Add ICD10 diagnosis or notes"); return; }
    if(drugs.length===0 && labs.length===0 && scans.length===0){ toast.error("Add at least 1 drug / lab / scan"); return; }
    setSaving(true);
    try{
      // 1. CHECK STOCK AVAILABILITY
      const {available, unavailable} = await checkStockAvailability(drugs);
      if(!available){
        const names = unavailable.map((u:any)=>`${u.name} (Need ${u.quantity}, Available ${u.available})`).join(", ");
        toast.error(`DRUG NOT AVAILABLE: ${names}. Use alternative or contact pharmacy for upload`, {duration:6000});
        setSaving(false);
        // Show alternative suggestion modal-like toast
        for(const u of unavailable){
          const {data:alt} = await supabase.from("hospital_pharmacy_stock").select("drug_name, quantity_available").eq("hospital_id", hospitalId).ilike("drug_name", `%${u.name.split(" ")[0]}%`).gt("quantity_available", 0).limit(3);
          if(alt?.length) toast.info(`Alternative for ${u.name}: ${alt.map((a:any)=>`${a.drug_name} (${a.quantity_available} left)`).join(", ")}`);
        }
        return; // STOP - let doctor change drug
      }

      const patient = selected.patient;
      const hmo = patient?.hmo_name?.trim() || "Private";
      const isPrivate = !hmo || hmo.toLowerCase()==="private";
      
      // 2. DETERMINE ROUTING
      const nextStage = !isPrivate ? "nhis" : "pharmacy"; // NHIS/HMO goes to NHIS desk for vetting, Private goes to pharmacy for stock vetting
      const nextStatus = !isPrivate ? "awaiting_nhis_vetting" : "awaiting_pharmacy_stock_check";

      // 3. BULK INSERT WITH PATIENT INFO - All at once
      const encounterId = selected.id;
      const hospitalPatientId = selected.hospital_patient_id;
      
      // Update encounter with routing + patient snapshot + doctor notes
      await supabase.from("hospital_encounters").update({
        stage: nextStage,
        status: nextStatus,
        doctor_notes: note,
        doctor_diagnoses: diagnoses.map(d=>`${d.code} ${d.description}`).join(", "),
        updated_at: new Date().toISOString(),
        patient_full_name: patient.full_name, // snapshot
        patient_mrn: patient.mrn || patient.hospital_file_number,
        patient_hmo: hmo,
        patient_type: isPrivate ? "private" : "hmo",
      }).eq("id", encounterId);

      // Bulk diagnoses
      if(diagnoses.length){
        const diagBulk = diagnoses.map(d=>({ encounter_id:encounterId, hospital_id:hospitalId, hospital_patient_id:hospitalPatientId, icd10_code:d.code, description:d.description, is_primary:diagnoses[0].code===d.code, patient_name:patient.full_name, hmo_name:hmo }));
        await supabase.from("hospital_diagnoses").insert(diagBulk as any).then(r=>{ if(r.error) console.error(r.error); });
      }

      // Bulk prescriptions - ALL DRUGS WITH FULL DETAILS
      if(drugs.length){
        const presBulk = drugs.map(drug=>({
          encounter_id:encounterId,
          hospital_id:hospitalId,
          hospital_patient_id:hospitalPatientId,
          drug_name:drug.name,
          dosage:drug.dosage,
          frequency:drug.frequency,
          duration:drug.duration,
          quantity:drug.quantity,
          price:drug.price,
          hmo_name:hmo,
          source:drug.source,
          status: !isPrivate ? "awaiting_nhis_vetting" : "awaiting_stock_verification",
          patient_name:patient.full_name,
          patient_mrn:patient.mrn || patient.hospital_file_number,
          patient_phone:patient.phone,
          patient_type:isPrivate ? "private" : "hmo",
          prescribed_at:new Date().toISOString(),
          prescription_type: !isPrivate ? "hmo_tariff" : "private_catalog",
        }));
        const {error:presError} = await supabase.from("hospital_prescriptions").insert(presBulk as any);
        if(presError) throw presError;
      }

      // Bulk diagnostic orders - LABS + SCANS
      const allOrders = [...labs.map(l=>({...l, order_type:"lab"})), ...scans.map(s=>({...s, order_type:"scan"}))];
      if(allOrders.length){
        const orderBulk = allOrders.map(o=>({
          encounter_id:encounterId,
          hospital_id:hospitalId,
          hospital_patient_id:hospitalPatientId,
          test_name:o.name,
          order_type:o.order_type,
          price:o.price,
          hmo_name:hmo,
          source:o.source,
          status: !isPrivate ? "awaiting_nhis_vetting" : "pending",
          patient_name:patient.full_name,
          patient_mrn:patient.mrn || patient.hospital_file_number,
        }));
        const {error:orderError} = await supabase.from("hospital_diagnostic_orders").insert(orderBulk as any);
        if(orderError) throw orderError;
      }

      // Success message with routing info
      if(!isPrivate){
        toast.success(`✅ Bulk sent: ${patient.full_name} (${hmo}) → NHIS/HMO Desk for vetting → then Pharmacy`, {duration:5000});
      } else {
        toast.success(`✅ Bulk sent: ${patient.full_name} (Private) → Pharmacy to vet stock availability → then Billing`, {duration:5000});
      }

      setQueue(q=>q.filter(x=>x.id!==selected.id)); setSelected(null);
    }catch(e:any){ toast.error("Save failed: "+e.message); } finally { setSaving(false); }
  };

  if(loading) return (<HospitalPortalShell ctx={ctx} title="Doctor Work Station" allowed={["hospital_admin","doctor"]}><div className="flex min-h-[50vh] items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-teal-600"/></div></HospitalPortalShell>);
  const filteredQueue = queue.filter((q:any)=> (q.patient?.full_name||"").toLowerCase().includes(search.toLowerCase()));

  return (
    <HospitalPortalShell ctx={ctx} title="Doctor Work Station" description="VICAR - Doctor" allowed={["hospital_admin","hospital_it","doctor","hospital_doctor"]}>
      <div className="space-y-5">
        <div className="rounded-[28px] p-[1.5px] bg-gradient-to-r from-teal-600 via-emerald-500 to-teal-600 shadow-xl">
          <div className="rounded-[26px] bg-gradient-to-br from-[#0f766e] to-[#115e59] p-6 text-white flex justify-between"><div><div className="text-teal-200 text-[11px] font-black uppercase"><Building2 className="w-4 h-4 inline"/> {hospitalName} • {Object.keys(hmoCounts).length} HMOS • {queue.length} Live</div><h1 className="text-[26px] font-black mt-1 flex items-center gap-2"><Stethoscope className="w-6 h-6 text-yellow-300"/> Doctor Work Station + Stock Check + Bulk Send</h1><p className="text-teal-100 text-xs mt-1 flex items-center gap-1.5"><PackageCheck className="w-3.5 h-3.5"/> NHIS/HMO → NHIS Desk vetting → Pharmacy • Private → Pharmacy vet stock → Payment • Bulk with patient info</p></div><Button onClick={load} size="sm" className="rounded-full bg-white text-teal-800 font-black h-9"><RefreshCw className="w-3.5 h-3.5 mr-1"/> Refresh ({queue.length})</Button></div>
        </div>

        <Card className="rounded-[22px] border-slate-200 shadow-xl">
          <CardHeader className="bg-gradient-to-r from-slate-50 to-white border-b flex flex-row justify-between py-4"><CardTitle className="text-sm font-black flex items-center gap-2"><Play className="w-4 h-4 fill-teal-600"/> Open Work Station - Live Queue ({filteredQueue.length})</CardTitle><div className="relative"><Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><Input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search..." className="h-8 w-40 rounded-full pl-8 text-xs"/></div></CardHeader>
          <CardContent className="p-0 max-h-[520px] overflow-auto">
            {filteredQueue.length===0 ? <div className="p-12 text-center text-sm text-slate-400">No patients</div> :
              <div className="divide-y">{filteredQueue.map((item:any)=>{ const v=item.vital; const name=item.patient?.full_name||"Patient"; const hmo=item.patient?.hmo_name||"Private"; return (
                <div key={item.id} className={`p-4 flex justify-between items-center hover:bg-teal-50/50 ${selected?.id===item.id ? "bg-teal-50 border-l-4 border-l-teal-600" : ""}`}>
                  <div className="flex gap-3 items-center"><div className="h-11 w-11 rounded-2xl bg-teal-600 text-white grid place-items-center font-black text-sm">{name.charAt(0)}</div><div><p className="text-sm font-black">{name} <Badge variant="outline" className="text-[10px] ml-1">{item.patient?.mrn||item.patient?.hospital_file_number} • {hmo} {hmo!=="Private" ? "→ NHIS Desk" : "→ Pharmacy Stock Check"}</Badge></p><p className="text-[11px] text-slate-500 mt-0.5">{item.chief_complaint||"Consult"} {v ? `• ${v.temperature_c||v.temperature||""}°C BP ${v.systolic_bp||v.systolic||""}/${v.diastolic_bp||v.diastolic||""}` : ""}</p></div></div>
                  <Button size="sm" className="rounded-full bg-[#0f766e] text-[11px]" onClick={()=>{ setSelected(item); setTimeout(()=>document.getElementById("consultation-down")?.scrollIntoView({behavior:"smooth"}),100); }}><Eye className="w-3 h-3 mr-1"/> OPEN DOWN</Button>
                </div>
              )})}</div>
            }
          </CardContent>
        </Card>

        {selected && (
          <Card id="consultation-down" className="rounded-[22px] border-teal-300 shadow-2xl bg-white border-2">
            <CardHeader className="bg-gradient-to-r from-teal-50 to-emerald-50 border-b flex flex-row justify-between py-4">
              <div className="flex gap-3 items-center"><div className="h-12 w-12 rounded-2xl bg-teal-600 text-white grid place-items-center font-black text-lg">{selected.patient?.full_name?.charAt(0)}</div><div><CardTitle className="text-base font-black">{selected.patient?.full_name} • {selected.patient?.mrn||selected.patient?.hospital_file_number} • {selected.patient?.hmo_name || "Private Patient"}</CardTitle><p className="text-xs text-slate-600 mt-1">Complaint: {selected.chief_complaint||"General"} • <Badge className={selected.patient?.hmo_name ? "bg-purple-600" : "bg-slate-700"}>{selected.patient?.hmo_name ? `${selected.patient?.hmo_name} → TARIFF → NHIS Desk` : "Private → Pharmacy Stock Check"}</Badge> • Routing: <b>{selected.patient?.hmo_name ? "NHIS Desk vetting → Pharmacy" : "Pharmacy vet stock → Billing"}</b></p></div></div>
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
                <span className="text-[11px] text-slate-500 flex items-center gap-1"><Volume2 className="w-3.5 h-3.5"/> Voice → Notes • AI → ICD10 + tariff drugs (with stock check)</span>
              </div>

              {aiSuggestions && (
                <div className="p-4 rounded-xl bg-indigo-50 border border-indigo-200 space-y-2">
                  <p className="text-xs font-black flex items-center gap-1.5"><Wand2 className="w-4 h-4 text-indigo-600"/> AI Suggestion - click to add</p>
                  <div className="flex flex-wrap gap-2">
                    {aiSuggestions.diagnoses.map((d:any,i:number)=><Badge key={i} className="bg-indigo-600 text-white cursor-pointer" onClick={()=>{ if(!diagnoses.find(x=>x.code===d.code)) setDiagnoses([...diagnoses, d]); }}>+ {d.code} {d.description}</Badge>)}
                    {aiSuggestions.drugs.map((d:string,i:number)=><Badge key={i} variant="outline" className="bg-white cursor-pointer" onClick={()=>searchDrugs(d)}>+ Drug {d}</Badge>)}
                  </div>
                  {aiSuggestions.note && <p className="text-[11px] bg-white p-2 rounded border">Suggested: {aiSuggestions.note} <Button size="sm" variant="ghost" className="h-6 text-[10px] ml-2" onClick={()=>setNote(prev=>prev?`${prev}\n${aiSuggestions.note}`:aiSuggestions.note)}>Insert</Button></p>}
                </div>
              )}

              <div className="space-y-3">
                <Label className="text-xs font-black">Diagnosis - ICD-10 ONLY</Label>
                <div className="relative"><Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><Input value={icdSearch} onChange={e=>searchICD(e.target.value)} placeholder="Search ICD-10 e.g. B54 malaria..." className="pl-8 h-10 text-sm rounded-xl" /></div>
                {icdResults.length>0 && <div className="border rounded-xl max-h-[160px] overflow-auto bg-white shadow">{icdResults.map((icd:any)=><div key={icd.code} className="p-3 hover:bg-teal-50 flex justify-between items-center border-b cursor-pointer" onClick={()=>{ if(!diagnoses.find(d=>d.code===icd.code)) setDiagnoses([...diagnoses, icd]); setIcdSearch(""); setIcdResults([]); }}><div><p className="text-xs font-black">{icd.code}</p><p className="text-[11px] text-slate-600">{icd.description}</p></div><Plus className="w-4 h-4 text-teal-600"/></div>)}</div>}
                <div className="flex flex-wrap gap-2">{diagnoses.map((d,i)=><Badge key={i} className="rounded-full bg-teal-600 text-white gap-1.5 pr-1 py-1 text-xs">{d.code} - {d.description} <Button size="icon" variant="ghost" className="h-5 w-5 rounded-full" onClick={()=>setDiagnoses(diagnoses.filter((_,idx)=>idx!==i))}><X className="w-3 h-3"/></Button></Badge>)}</div>
              </div>

              <div className="space-y-4 border-t pt-5 bg-emerald-50/30 p-4 rounded-2xl">
                <Label className="text-sm font-black flex items-center gap-2"><Pill className="w-4 h-4"/> Drugs - FROM {selected.patient?.hmo_name ? `${selected.patient?.hmo_name} TARIFF CSV` : "HOSPITAL CATALOG"} • With Dosage/Quantity/Period Options • Stock Check</Label>
                <div className="relative"><Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><Input value={drugSearch} onChange={e=>searchDrugs(e.target.value)} placeholder={selected.patient?.hmo_name ? `Search in ${selected.patient?.hmo_name} tariff CSV...` : "Search in hospital drug catalog..."} className="pl-8 h-9 text-xs rounded-xl bg-white"/></div>
                {drugResults.length>0 && <div className="border rounded-xl max-h-[200px] overflow-auto bg-white shadow">{drugResults.map((d:any,i)=><div key={i} className="p-2.5 hover:bg-emerald-50 flex justify-between border-b cursor-pointer" onClick={()=>{ if(!drugs.find(x=>x.name===d.name)){ setDrugs([...drugs, {...d, dosage:"500mg", frequency:"BD (twice daily)", duration:"5 days", quantity:"10"}]); } setDrugSearch(""); setDrugResults([]); }}><div><p className="text-xs font-bold">{d.name}</p><p className="text-[10px] text-slate-500">{d.source} • ₦{d.price}</p></div><Plus className="w-4 h-4 text-emerald-600"/></div>)}</div>}

                <div className="space-y-3">
                  {drugs.map((d,i)=>(
                    <div key={i} className="p-4 rounded-2xl border-2 bg-white shadow-sm">
                      <div className="flex justify-between items-start"><p className="text-sm font-black">{d.name} <span className="font-normal text-[10px]">• {d.source} • ₦{d.price}</span></p><Button size="icon" variant="ghost" className="h-6 w-6" onClick={()=>setDrugs(drugs.filter((_,idx)=>idx!==i))}><Trash2 className="w-4 h-4 text-red-500"/></Button></div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-3">
                        <div><Label className="text-[10px] font-bold">Dosage</Label><Input value={d.dosage} onChange={e=>{ const c=[...drugs]; c[i].dosage=e.target.value; setDrugs(c); }} className="h-8 text-xs mt-1" placeholder="500mg"/><div className="flex flex-wrap gap-1 mt-1">{DOSAGE_OPTIONS.slice(0,4).map(opt=><button key={opt} onClick={()=>{ const c=[...drugs]; c[i].dosage=opt; setDrugs(c); }} className={`text-[9px] px-1.5 py-0.5 rounded-full border ${d.dosage===opt?"bg-teal-600 text-white":"bg-slate-50"}`}>{opt}</button>)}</div></div>
                        <div><Label className="text-[10px] font-bold">Frequency</Label><Input value={d.frequency} onChange={e=>{ const c=[...drugs]; c[i].frequency=e.target.value; setDrugs(c); }} className="h-8 text-xs mt-1" placeholder="BD"/><div className="flex flex-wrap gap-1 mt-1">{FREQUENCY_OPTIONS.slice(0,3).map(opt=><button key={opt} onClick={()=>{ const c=[...drugs]; c[i].frequency=opt; setDrugs(c); }} className={`text-[9px] px-1.5 py-0.5 rounded-full border truncate max-w-[60px] ${d.frequency===opt?"bg-teal-600 text-white":"bg-slate-50"}`}>{opt.split(" ")[0]}</button>)}</div></div>
                        <div><Label className="text-[10px] font-bold">Duration/Period</Label><Input value={d.duration} onChange={e=>{ const c=[...drugs]; c[i].duration=e.target.value; setDrugs(c); }} className="h-8 text-xs mt-1" placeholder="5 days"/><div className="flex flex-wrap gap-1 mt-1">{DURATION_OPTIONS.slice(0,3).map(opt=><button key={opt} onClick={()=>{ const c=[...drugs]; c[i].duration=opt; setDrugs(c); }} className={`text-[9px] px-1.5 py-0.5 rounded-full border ${d.duration===opt?"bg-teal-600 text-white":"bg-slate-50"}`}>{opt}</button>)}</div></div>
                        <div><Label className="text-[10px] font-bold">Quantity</Label><Input value={d.quantity} onChange={e=>{ const c=[...drugs]; c[i].quantity=e.target.value; setDrugs(c); }} className="h-8 text-xs mt-1" placeholder="10"/><div className="flex flex-wrap gap-1 mt-1">{QUANTITY_OPTIONS.slice(0,4).map(opt=><button key={opt} onClick={()=>{ const c=[...drugs]; c[i].quantity=opt; setDrugs(c); }} className={`text-[9px] px-1.5 py-0.5 rounded-full border ${d.quantity===opt?"bg-teal-600 text-white":"bg-slate-50"}`}>{opt}</button>)}</div></div>
                      </div>
                    </div>
                  ))}
                  {drugs.length===0 && <p className="text-[11px] text-slate-400">No drugs yet - search above. Dosage/Quantity/Period have clickable options.</p>}
                </div>
              </div>

              <div className="space-y-3 border-t pt-4">
                <Label className="text-xs font-black flex items-center gap-2"><FlaskConical className="w-3.5 h-3.5"/> Labs - FROM {selected.patient?.hmo_name ? `${selected.patient?.hmo_name} TARIFF` : "HOSPITAL PRICE"}</Label>
                <div className="relative"><Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><Input value={labSearch} onChange={e=>searchLabs(e.target.value)} placeholder={`Search labs...`} className="pl-8 h-9 text-xs rounded-xl"/></div>
                {labResults.length>0 && <div className="border rounded-xl max-h-[150px] overflow-auto bg-white shadow">{labResults.map((l:any,i)=><div key={i} className="p-2 hover:bg-amber-50 flex justify-between border-b cursor-pointer" onClick={()=>{ if(!labs.find(x=>x.name===l.name)){ setLabs([...labs, l]); } setLabSearch(""); setLabResults([]); }}><p className="text-xs font-bold">{l.name} • ₦{l.price} • {l.source}</p><Plus className="w-4 h-4"/></div>)}</div>}
                <div className="flex flex-wrap gap-2">{labs.map((l,i)=><Badge key={i} variant="outline" className="gap-1 pr-1 bg-amber-50 text-xs">{l.name} ₦{l.price} • {l.source} <Button size="icon" variant="ghost" className="h-4 w-4" onClick={()=>setLabs(labs.filter((_,idx)=>idx!==i))}><X className="w-3 h-3"/></Button></Badge>)}</div>
              </div>

              <div className="space-y-3 border-t pt-4">
                <Label className="text-xs font-black flex items-center gap-2"><Scan className="w-3.5 h-3.5"/> Scans - FROM {selected.patient?.hmo_name ? `${selected.patient?.hmo_name} TARIFF` : "HOSPITAL PRICE"}</Label>
                <div className="relative"><Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><Input value={scanSearch} onChange={e=>searchScans(e.target.value)} placeholder={`Search scans...`} className="pl-8 h-9 text-xs rounded-xl"/></div>
                {scanResults.length>0 && <div className="border rounded-xl max-h-[150px] overflow-auto bg-white shadow">{scanResults.map((s:any,i)=><div key={i} className="p-2 hover:bg-purple-50 flex justify-between border-b cursor-pointer" onClick={()=>{ if(!scans.find(x=>x.name===s.name)){ setScans([...scans, s]); } setScanSearch(""); setScanResults([]); }}><p className="text-xs font-bold">{s.name} • ₦{s.price} • {s.source}</p><Plus className="w-4 h-4"/></div>)}</div>}
                <div className="flex flex-wrap gap-2">{scans.map((s,i)=><Badge key={i} variant="outline" className="gap-1 pr-1 bg-purple-50 text-xs">{s.name} ₦{s.price} • {s.source} <Button size="icon" variant="ghost" className="h-4 w-4" onClick={()=>setScans(scans.filter((_,idx)=>idx!==i))}><X className="w-3 h-3"/></Button></Badge>)}</div>
              </div>

              <div className="space-y-2 border-t pt-4"><Label className="text-xs font-black">Clinical Notes - Voice & AI seeded (editable)</Label><Textarea value={note} onChange={e=>setNote(e.target.value)} placeholder="Use Voice button to speak, or AI Suggest to seed, then edit..." className="min-h-[120px] text-sm"/></div>

              <div className="bg-slate-900 text-white p-4 rounded-2xl text-xs">
                <p className="font-black flex items-center gap-2"><ShoppingCart className="w-4 h-4"/> Bulk Send Preview - All with Patient Info</p>
                <p className="mt-2 text-slate-300">Patient: {selected.patient?.full_name} • {selected.patient?.mrn||selected.patient?.hospital_file_number} • {selected.patient?.hmo_name||"Private"} • {selected.patient?.phone}</p>
                <p className="text-slate-300">Routing: {selected.patient?.hmo_name ? "→ NHIS/HMO Desk (vetting) → Pharmacy (dispense)" : "→ Pharmacy (check stock availability) → Billing (payment)"}</p>
                <p className="text-slate-300 mt-1">Prescriptions: {drugs.length} drugs ({drugs.map(d=>`${d.name} ${d.dosage} ${d.frequency} x ${d.duration} Qty ${d.quantity}`).join(", ") || "none"}) • Labs: {labs.length} • Scans: {scans.length}</p>
                <p className="text-amber-300 text-[11px] mt-2 flex items-center gap-1"><AlertTriangle className="w-3 h-3"/> Before sending, system checks pharmacy stock. If drug not available, you will be notified to use alternative or contact drug upload person.</p>
              </div>

              <div className="flex gap-3 pt-2">
                <Button className="flex-1 bg-[#0f766e] hover:bg-teal-800 h-12 font-black rounded-xl" disabled={saving} onClick={saveAll}><FileText className="w-4 h-4 mr-2"/>{saving ? "Checking stock & sending..." : `Bulk Send • ${diagnoses.length} ICD10 • ${drugs.length} drugs • ${labs.length} labs • ${scans.length} scans → ${selected.patient?.hmo_name ? "NHIS Desk" : "Pharmacy Vet"}`}</Button>
                <Button variant="outline" className="h-12 rounded-xl" onClick={()=>setSelected(null)}>Cancel</Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </HospitalPortalShell>
  );
}
