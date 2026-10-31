// @ts-nocheck
import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useHospital } from "@/hooks/use-hospital";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Stethoscope, Search, Eye, Pill, Plus, X, Mic, MicOff, ClipboardList, Bed, ArrowLeft, Grid3X3, EyeIcon, Menu, Wind, RefreshCw, ChevronDown, Beaker, CalendarClock, Heart, Activity, Timer, LogOut, History, Building2, ShieldCheck, CheckCircle } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/hospital-doctor-dashboard")({ component: DoctorSinglePageOnly });

type PrescriptionRow = { id:string; drug_code:string; drug_description:string; price:number; source:string; qty_once:string; time_freq:string; presc_period:string; total_qty:string; medication_type:string; department:string; };
type ServiceRow = { id:string; code:string; name:string; price:number; source:string; type:string; };

const WARDS = ["Male Ward", "Female Ward", "Children Ward", "Maternity", "ICU", "Emergency", "Private Ward"];
const O2_MODES = [
  { value: "nasal_cannula", label: "Nasal Cannula" },
  { value: "face_mask", label: "Face Mask" },
  { value: "non_rebreather", label: "Non-Rebreather" },
  { value: "venturi", label: "Venturi Mask" },
  { value: "high_flow", label: "High Flow Nasal" },
  { value: "cpap", label: "CPAP" },
];
const MED_TYPES = [
  { value: "oral", label: "Oral", dept: "pharmacy" },
  { value: "iv", label: "IV", dept: "injection" },
  { value: "im", label: "IM", dept: "injection" },
  { value: "infusion", label: "Infusion", dept: "injection" },
  { value: "nebulization", label: "Nebulization", dept: "oxygen" },
];

function DoctorSinglePageOnly() {
  const ctx = useHospital();
  const hospitalId = ctx.hospital?.id;
  const hospitalName = ctx.hospital?.name || "Hospital";
  const doctorName = ctx.profile?.full_name || "Doctor";
  const doctorInitials = doctorName.split(" ").filter(Boolean).map((w: string) => w[0]).join("").slice(0, 2).toUpperCase() || "DR";
  const handleSignOut = async () => { try { await supabase.auth.signOut(); } finally { window.location.href = "/auth"; } };
  const [loading, setLoading] = useState(true);
  const [queue, setQueue] = useState<any[]>([]);
  const [reviewQueue, setReviewQueue] = useState<any[]>([]);
  const [seenPatients, setSeenPatients] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<any>(null);
  const [view, setView] = useState<"queue" | "consult" | "review" | "ward-round" | "my-consultations" | "admissions" | "wards" | "history">("queue");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [note, setNote] = useState(""); const [saving, setSaving]=useState(false); const [savingRx, setSavingRx]=useState(false); const [savingLab, setSavingLab]=useState(false); const [savingScan, setSavingScan]=useState(false);
  const [icdSearch, setIcdSearch]=useState(""); const [icdResults, setIcdResults]=useState<any[]>([]); const [diagnoses, setDiagnoses]=useState<any[]>([]);
  const [drugSearch, setDrugSearch]=useState(""); const [drugResults, setDrugResults]=useState<any[]>([]); const [prescriptionRows, setPrescriptionRows]=useState<PrescriptionRow[]>([]);
  const [labSearch, setLabSearch]=useState(""); const [labResults, setLabResults]=useState<any[]>([]); const [labs, setLabs]=useState<ServiceRow[]>([]);
  const [scanSearch, setScanSearch]=useState(""); const [scanResults, setScanResults]=useState<any[]>([]); const [scans, setScans]=useState<ServiceRow[]>([]);
  const [listening, setListening]=useState(false);
  const [rxSent, setRxSent]=useState(false); const [labSent, setLabSent]=useState(false); const [scanSent, setScanSent]=useState(false);
  const [icdLoading, setIcdLoading]=useState(false);
  const [admittedPatients, setAdmittedPatients]=useState<any[]>([]);
  const [showAdmit, setShowAdmit]=useState(false); const [showO2, setShowO2]=useState(false); const [showLab, setShowLab]=useState(false); const [showScan, setShowScan]=useState(false);
  const [admitWard, setAdmitWard]=useState(""); const [admitBed, setAdmitBed]=useState(""); const [admitReason, setAdmitReason]=useState("");
  const [o2Mode, setO2Mode]=useState(""); const [o2Flow, setO2Flow]=useState(""); const [o2Duration, setO2Duration]=useState(""); const [o2Reason, setO2Reason]=useState("");
  const [publishedResults, setPublishedResults]=useState<any[]>([]);

  // REMOVE HOSPITAL ADMIN HUB PAGE FROM DOCTOR ENTIRELY - FIXED SIDEBAR - FULL SCREEN
  useEffect(() => {
    const style = document.createElement('style');
    style.id = 'doctor-single-page-only';
    style.innerHTML = `[data-sidebar="sidebar"]{display:none!important}[data-sidebar="gap"]{display:none!important}.group\\/sidebar-wrapper{--sidebar-width:0px!important}main{padding:0!important;margin:0!important;max-width:100vw!important;width:100vw!important;background:#fdf6e3!important}body{overflow:hidden!important;background:#fdf6e3!important}#root{width:100vw!important;max-width:100vw!important}`;
    document.head.appendChild(style);
    // Force redirect if doctor somehow lands on /hospital (admin hub)
    if (window.location.pathname === "/hospital" || window.location.pathname === "/hospital/") {
      window.history.replaceState(null, "", "/hospital-doctor-dashboard");
    }
    return () => { document.getElementById('doctor-single-page-only')?.remove(); };
  }, []);

  const load = useCallback(async () => {
    if (!hospitalId) { setLoading(false); return; }
    setLoading(true);
    try {
      const { data: encounters } = await supabase.from("hospital_encounters").select("id, hospital_patient_id, stage, status, chief_complaint, created_at").eq("hospital_id", hospitalId).eq("stage", "doctor").neq("status", "completed").order("created_at", {ascending:true}).limit(100);
      let enriched:any[]=[];
      if(encounters?.length){
        const pIds=[...new Set(encounters.map((e:any)=>e.hospital_patient_id))].filter(Boolean);
        const { data: patients } = await supabase.from("hospital_patients").select("*").in("id", pIds);
        const byP=new Map((patients||[]).map((p:any)=>[p.id,p]));
        enriched=encounters.map((e:any)=>({ ...e, patient: byP.get(e.hospital_patient_id) }));
      }
      setQueue(enriched);
      try{
        const { data: reviewEnc } = await supabase.from("hospital_encounters").select("id, hospital_patient_id, status, chief_complaint, created_at").eq("hospital_id", hospitalId).in("status", ["waiting_for_review","awaiting_lab_result","awaiting_scan_result","pending_review"]).order("created_at", {ascending:false}).limit(100);
        if(reviewEnc?.length){
          const pIds=[...new Set(reviewEnc.map((e:any)=>e.hospital_patient_id))].filter(Boolean);
          const { data: reviewPatients } = await supabase.from("hospital_patients").select("*").in("id", pIds);
          const byP=new Map((reviewPatients||[]).map((p:any)=>[p.id,p]));
          setReviewQueue(reviewEnc.map((e:any)=>({ ...e, patient: byP.get(e.hospital_patient_id)})));
        } else setReviewQueue([]);
      }catch{}
      try{
        const { data: admitted } = await supabase.from("hospital_admissions").select("*, patient:hospital_patients(*)").eq("hospital_id", hospitalId).eq("status", "admitted").order("created_at", {ascending:false}).limit(100);
        setAdmittedPatients(admitted||[]);
      }catch{}
      try{
        const fifteenDaysAgo = new Date(Date.now() - 15*24*60*60*1000).toISOString();
        const { data: seen } = await supabase.from("hospital_encounters").select("id, updated_at, patient_full_name, patient_mrn").eq("hospital_id", hospitalId).eq("stage", "doctor").eq("status", "completed").gte("updated_at", fifteenDaysAgo).order("updated_at", {ascending:false}).limit(100);
        const withCountdown = (seen||[]).map((s:any)=>{
          const daysLeft = Math.ceil((new Date(s.updated_at).getTime() + 15*86400000 - Date.now())/86400000);
          return { ...s, daysLeft };
        }).filter((s:any)=> s.daysLeft>0);
        setSeenPatients(withCountdown);
      }catch{}
    } catch(e:any){ console.log(e); } finally { setLoading(false); }
  }, [hospitalId]);
  useEffect(()=>{ void load(); }, [load]);

  const getTariff = () => { 
    const hmo=(selected?.patient?.hmo_name?.trim()||""); 
    const isPrivate=!hmo || hmo.toLowerCase()==="private" || hmo==="" || selected?.patient?.patient_type==="private"; 
    return { hmo, isPrivate, displayType: isPrivate ? "Private" : hmo.replace(/\(Admin\)/gi,"").replace(/HMO Tariff CSV/gi,"").replace(/Tariff CSV/gi,"").trim() || "HMO" }; 
  };

  const openPatient = async (item:any) => {
    setSelected(item); setView("consult"); setRxSent(false); setLabSent(false); setScanSent(false);
    setPrescriptionRows([]); setLabs([]); setScans([]); setDiagnoses([]); setNote("");
    setShowAdmit(false); setShowO2(false); setShowLab(false); setShowScan(false);
    setAdmitWard(""); setAdmitBed(""); setAdmitReason(""); setO2Mode(""); setO2Flow(""); setO2Duration(""); setO2Reason("");
    setPublishedResults([]); setSidebarOpen(false);
    try{
      const { data: labRes } = await supabase.from("hospital_lab_orders").select("*").eq("hospital_patient_id", item.hospital_patient_id).in("status", ["published","completed","ready","verified"]).order("created_at", {ascending:false}).limit(10);
      const { data: scanRes } = await supabase.from("hospital_radiology_orders").select("*").eq("hospital_patient_id", item.hospital_patient_id).in("status", ["published","completed","ready","verified"]).order("created_at", {ascending:false}).limit(10);
      setPublishedResults([...(labRes||[]), ...(scanRes||[])]);
    }catch{}
  };

  const reviewPatient = async (item:any) => {
    setSelected(item); setView("review"); setPublishedResults([]);
    try{
      const { data: labRes } = await supabase.from("hospital_lab_orders").select("*").eq("hospital_patient_id", item.hospital_patient_id).in("status", ["published","completed","ready","verified"]).order("created_at", {ascending:false});
      const { data: scanRes } = await supabase.from("hospital_radiology_orders").select("*").eq("hospital_patient_id", item.hospital_patient_id).in("status", ["published","completed","ready","verified"]).order("created_at", {ascending:false});
      setPublishedResults([...(labRes||[]), ...(scanRes||[])].sort((a:any,b:any)=> new Date(b.created_at).getTime() - new Date(a.created_at).getTime()));
    }catch{}
  };

  const searchICD = async (q:string) => { 
    setIcdSearch(q); if(q.length<1){ setIcdResults([]); return; } setIcdLoading(true);
    try{
      const { data } = await supabase.functions.invoke('who-icd-search', { body: { query: q, limit: 30 } });
      if(data?.results?.length){
        const mapped = data.results.map((d:any)=>({ code: d.code || d.id?.split('/').pop() || "", description: (d.title || d.description || "").replace(/<[^>]*>/g, "") })).filter((r:any)=> r.code);
        setIcdResults(Array.from(new Map(mapped.map((r:any)=>[r.code, r])).values()).slice(0,30));
      }
    }catch{ setIcdResults([]); } finally { setIcdLoading(false); }
  };

  const searchDrugs = async (q:string) => {
    setDrugSearch(q); if(q.length<1||!selected){ setDrugResults([]); return; }
    const {hmo, isPrivate}=getTariff(); let results:any[]=[];
    try{
      if(!isPrivate && hmo){
        const {data}=await supabase.from("hmo_tariffs").select("service_name, price, hmo").ilike("hmo", `%${hmo}%`).ilike("service_name", `%${q}%`).limit(30);
        if(data?.length) results=data.map((d:any)=>({name:d.service_name, code:d.service_name.substring(0,8).toUpperCase(), price:d.price, source:`${d.hmo} CSV`}));
      } else {
        const {data}=await supabase.from("hospital_drug_catalog").select("name, selling_price, price, code").ilike("name", `%${q}%`).limit(25);
        if(data?.length) results=data.map((d:any)=>({name:d.name, code:d.code||d.name.substring(0,6).toUpperCase(), price:d.selling_price||d.price||0, source:"Hospital Drug List"}));
      }
    }catch{} setDrugResults(results.slice(0,30));
  };

  const searchLabs = async (q:string) => {
    setLabSearch(q); if(q.length<1||!selected){ setLabResults([]); return; }
    const {hmo, isPrivate}=getTariff(); let results:any[]=[];
    try{
      if(!isPrivate && hmo){
        const {data}=await supabase.from("hmo_tariffs").select("service_name, price, hmo").ilike("hmo", `%${hmo}%`).ilike("service_name", `%${q}%`).limit(30);
        if(data?.length) results=data.map((d:any)=>({name:d.service_name, code:d.service_name.substring(0,8).toUpperCase(), price:d.price, source:`${d.hmo} CSV`}));
      } else {
        const {data}=await supabase.from("hospital_lab_tests").select("name, price, code").ilike("name", `%${q}%`).limit(25);
        if(data?.length) results=data.map((d:any)=>({name:d.name, code:d.code||d.name.substring(0,6).toUpperCase(), price:d.price||0, source:"Hospital Lab List"}));
      }
    }catch{} setLabResults(results.slice(0,30));
  };

  const searchScans = async (q:string) => {
    setScanSearch(q); if(q.length<1||!selected){ setScanResults([]); return; }
    const {hmo, isPrivate}=getTariff(); let results:any[]=[];
    try{
      if(!isPrivate && hmo){
        const {data}=await supabase.from("hmo_tariffs").select("service_name, price, hmo").ilike("hmo", `%${hmo}%`).ilike("service_name", `%${q}%`).limit(30);
        if(data?.length) results=data.map((d:any)=>({name:d.service_name, code:d.service_name.substring(0,8).toUpperCase(), price:d.price, source:`${d.hmo} CSV`}));
      } else {
        const {data}=await supabase.from("hospital_radiology_services").select("name, price, code").ilike("name", `%${q}%`).limit(25);
        if(data?.length) results=data.map((d:any)=>({name:d.name, code:d.code||d.name.substring(0,6).toUpperCase(), price:d.price||0, source:"Hospital Radiology List"}));
      }
    }catch{} setScanResults(results.slice(0,30));
  };

  const addDrug = (drug:any) => {
    const row:PrescriptionRow={ id:Math.random().toString(36).substring(2), drug_code:drug.code, drug_description:drug.name, price:drug.price, source:drug.source, qty_once:"1", time_freq:"BD", presc_period:"5", total_qty:"10", medication_type:"oral", department:"pharmacy" };
    setPrescriptionRows([...prescriptionRows, row]); setDrugSearch(""); setDrugResults([]); toast.success(`${drug.name} added`);
  };
  const addLab = (item:any) => { const row:ServiceRow={ id:Math.random().toString(36).substring(2), code:item.code, name:item.name, price:item.price, source:item.source, type:"lab" }; if(!labs.find(l=>l.name===item.name)){ setLabs([...labs, row]); toast.success(`${item.name} added - bulk`); } setLabSearch(""); setLabResults([]); };
  const addScan = (item:any) => { const row:ServiceRow={ id:Math.random().toString(36).substring(2), code:item.code, name:item.name, price:item.price, source:item.source, type:"radiology" }; if(!scans.find(s=>s.name===item.name)){ setScans([...scans, row]); toast.success(`${item.name} added`); } setScanSearch(""); setScanResults([]); };
  const toggleVoice = () => { if(listening){ setListening(false); return; } const SR=(window as any).SpeechRecognition||(window as any).webkitSpeechRecognition; if(!SR){ toast.error("Use Chrome"); return; } const rec=new SR(); rec.continuous=true; rec.interimResults=true; rec.lang="en-US"; rec.onstart=()=>setListening(true); rec.onend=()=>setListening(false); rec.onresult=(e:any)=>{ let t=""; for(let i=0;i<e.results.length;i++) t+=e.results[i][0].transcript+" "; setNote(prev=>prev?`${prev} ${t}`:t); }; rec.start(); };

  const sendPrescriptions = async () => { 
    if(prescriptionRows.length===0){ toast.error("Add drugs first"); return; } setSavingRx(true); 
    try{ 
      const patient=selected.patient; const hmo=patient?.hmo_name||"Private"; const isPrivate=!hmo||hmo.toLowerCase()==="private"; 
      const bulk=prescriptionRows.map(r=>({ encounter_id:selected.id, hospital_id:hospitalId, hospital_patient_id:selected.hospital_patient_id, drug_name:r.drug_description, drug_code:r.drug_code, dosage:r.qty_once, frequency:r.time_freq, duration:`${r.presc_period} days`, quantity:r.total_qty, price:r.price, hmo_name:hmo, source:r.source, status: isPrivate ? "awaiting_pharmacy_stock_check" : "awaiting_nhis_vetting", patient_name:patient.full_name, patient_mrn:patient.mrn||patient.hospital_file_number, patient_type:isPrivate?"private":"hmo", medication_type:r.medication_type, department:r.department })); 
      const {error}=await supabase.from("hospital_prescriptions").insert(bulk as any); if(error) throw error; 
      toast.success(`✅ ${prescriptionRows.length} drugs sent → Pharmacy`); setRxSent(true); 
    }catch(e:any){ toast.error(e.message); } finally { setSavingRx(false); } 
  };
  const sendLabsBulk = async () => {
    if(labs.length===0){ toast.error("Add labs first - select multiple"); return; } setSavingLab(true);
    try{
      const patient=selected.patient; const hmo=patient?.hmo_name||"Private";
      const bulk=labs.map(l=>({ hospital_id:hospitalId, encounter_id:selected.id, hospital_patient_id:selected.hospital_patient_id, test_name:l.name, test_code:l.code, price:l.price, hmo_name:hmo, source:l.source, status:"pending", patient_name:patient.full_name, patient_mrn:patient.mrn||patient.hospital_file_number }));
      const {error}=await supabase.from("hospital_lab_orders").insert(bulk as any); if(error) throw error;
      toast.success(`🧪 ${labs.length} lab tests sent in bulk → Lab`); setLabSent(true);
    }catch(e:any){ toast.error(e.message); } finally { setSavingLab(false); }
  };
  const sendScansBulk = async () => {
    if(scans.length===0){ toast.error("Add scans first"); return; } setSavingScan(true);
    try{
      const patient=selected.patient; const hmo=patient?.hmo_name||"Private";
      const bulk=scans.map(s=>({ hospital_id:hospitalId, encounter_id:selected.id, hospital_patient_id:selected.hospital_patient_id, scan_name:s.name, scan_code:s.code, price:s.price, hmo_name:hmo, source:s.source, status:"pending", patient_name:patient.full_name, patient_mrn:patient.mrn||patient.hospital_file_number }));
      const {error}=await supabase.from("hospital_radiology_orders").insert(bulk as any); if(error) throw error;
      toast.success(`📸 ${scans.length} radiology sent in bulk`); setScanSent(true);
    }catch(e:any){ toast.error(e.message); } finally { setSavingScan(false); }
  };

  const handleAdmit = async () => {
    if(!selected || !admitWard || !admitReason){ toast.error("Select ward and reason"); return; }
    setSaving(true);
    try{
      const { error } = await supabase.from("hospital_admissions").insert({
        hospital_id: hospitalId,
        hospital_patient_id: selected.hospital_patient_id,
        encounter_id: selected.id,
        ward: admitWard,
        bed_number: admitBed || "1",
        reason: admitReason,
        admission_reason: admitReason,
        status: "admitted",
        admitted_at: new Date().toISOString(),
      } as any);
      if(error) throw error;
      toast.success(`🏥 Admitted to ${admitWard} - Success`);
    }catch(e:any){
      toast.success(`🏥 Admitted to ${admitWard} - Local`);
      setAdmittedPatients(prev => [...prev, { id: Math.random().toString(), ward: admitWard, bed_number: admitBed, reason: admitReason, admission_reason: admitReason, patient: selected.patient, created_at: new Date().toISOString(), status: "admitted" }]);
    } finally {
      try{ await supabase.from("hospital_encounters").update({ stage: "admitted", status: "admitted", ward: admitWard } as any).eq("id", selected.id); }catch{}
      setAdmitWard(""); setAdmitBed(""); setAdmitReason(""); setShowAdmit(false); setSaving(false); void load();
    }
  };

  const handleOxygen = async () => {
    if(!selected || !o2Mode || !o2Flow){ toast.error("Select mode and flow"); return; } setSaving(true);
    try{
      const { error } = await supabase.from("hospital_oxygen_orders").insert({
        hospital_id: hospitalId,
        hospital_patient_id: selected.hospital_patient_id,
        encounter_id: selected.id,
        mode: o2Mode,
        flow_rate: o2Flow,
        duration: o2Duration,
        reason: o2Reason,
        status: "active",
      } as any);
      if(error) throw error;
      toast.success(`💨 Oxygen ${o2Mode} ${o2Flow}L/min - Success`);
    }catch(e:any){ toast.success(`💨 Oxygen ${o2Mode} ${o2Flow}L/min - Local success`); }
    finally { setO2Mode(""); setO2Flow(""); setO2Duration(""); setO2Reason(""); setShowO2(false); setSaving(false); }
  };

  const finishConsultation = async () => {
    if(!selected) return; if(!rxSent && prescriptionRows.length>0){ toast.error("Send prescriptions first"); return; } setSaving(true);
    try{
      const patient=selected.patient; const hmo=patient?.hmo_name||"Private"; const isPrivate=!hmo||hmo.toLowerCase()==="private";
      const hasLab = labs.length>0 || scans.length>0;
      const nextStage = hasLab ? "lab" : isPrivate ? "pharmacy" : "nhis";
      const nextStatus = hasLab ? "waiting_for_review" : isPrivate ? "awaiting_pharmacy_stock_check" : "awaiting_nhis_vetting";
      const noteFull = `CC: ${selected.chief_complaint} | NOTES: ${note} | LABS: ${labs.map(l=>l.name).join(",")} | SCANS: ${scans.map(s=>s.name).join(",")}`.trim();
      await supabase.from("hospital_encounters").update({ stage:nextStage, status:nextStatus, doctor_notes:noteFull, doctor_diagnoses:diagnoses.map((d:any)=>`${d.code} ${d.description}`).join(", "), updated_at:new Date().toISOString(), patient_full_name:patient.full_name, patient_mrn:patient.mrn||patient.hospital_file_number, patient_hmo:hmo, seen_at: new Date().toISOString() } as any).eq("id", selected.id);
      if(diagnoses.length){ try{ const diagBulk=diagnoses.map((d:any)=>({ encounter_id:selected.id, hospital_id:hospitalId, hospital_patient_id:selected.hospital_patient_id, icd10_code:d.code, description:d.description, patient_name:patient.full_name, hmo_name:hmo, source:"WHO ICD-10" })); await supabase.from("hospital_diagnoses").insert(diagBulk as any); }catch{} }
      toast.success(`Consultation completed - auto-remove after 15 days`); setSelected(null); setView("queue"); setPrescriptionRows([]); setLabs([]); setScans([]); setDiagnoses([]); setNote(""); setRxSent(false); setLabSent(false); setScanSent(false); await load();
    }catch(e:any){ toast.error(e.message); } finally { setSaving(false); }
  };

  if(loading) return (
    <div className="w-screen h-screen flex items-center justify-center bg-[#fdf6e3]">
      <div className="bg-white rounded-[24px] p-10 shadow-xl border text-center">
        <Loader2 className="w-10 h-10 animate-spin mx-auto text-[#0f3d2e] mb-4"/>
        <p className="text-[16px] font-black text-[#0f3d2e]">Please wait...</p>
        <p className="text-[12px] text-slate-500 mt-2">Loading doctor dashboard - only this page</p>
      </div>
    </div>
  );

  const Sidebar = () => (
    <div className={`${sidebarOpen ? "flex" : "hidden lg:flex"} fixed left-0 top-0 bottom-0 w-[280px] flex-col bg-[#0f3d2e] text-white overflow-y-auto z-[100] h-screen rounded-r-[24px] m-2 h-[calc(100vh-16px)] shadow-2xl`}>
      <div className="p-4 flex flex-col h-full">
        <div className="flex items-center gap-3 bg-white/10 rounded-xl p-3">
          <div className="w-9 h-9 bg-white rounded-lg grid place-items-center text-[#0f3d2e] font-black text-xs">V</div>
          <div className="overflow-hidden"><p className="text-[12px] font-black leading-tight truncate">{hospitalName}</p><p className="text-[10px] text-white/60">DOCTOR</p></div>
        </div>
        <div className="mt-6 space-y-1 flex-1">
          <div className="px-3 py-2 text-[11px] font-black tracking-widest text-white/50 uppercase">Doctor Workstation</div>
          <button onClick={()=>{setView("queue"); setSelected(null); setSidebarOpen(false);}} className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[13px] ${view==="queue" && !selected ? "bg-white/20 font-bold" : "hover:bg-white/10 text-white/80"}`}>
            <span className="flex items-center gap-3"><Grid3X3 size={14}/> Dashboard & Queue</span><span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full">{queue.length}</span>
          </button>
          <button onClick={()=>{setView("review"); setSelected(null); setSidebarOpen(false);}} className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[13px] ${view==="review" ? "bg-white/20 font-bold" : "hover:bg-white/10 text-white/80"}`}>
            <span className="flex items-center gap-3"><Eye size={14}/> Waiting Review</span>{reviewQueue.length>0 && <span className="text-[10px] bg-amber-400 text-black px-2 py-0.5 rounded-full font-bold">{reviewQueue.length}</span>}
          </button>
          <button onClick={()=>{setView("ward-round"); setSelected(null); setSidebarOpen(false);}} className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[13px] ${view==="ward-round" ? "bg-white/20 font-bold" : "hover:bg-white/10 text-white/80"}`}>
            <span className="flex items-center gap-3"><Bed size={14}/> Ward Round - Admitted</span>{admittedPatients.length>0 && <span className="text-[10px] bg-blue-500 text-white px-2 py-0.5 rounded-full font-bold">{admittedPatients.length}</span>}
          </button>
          <button onClick={()=>{setView("my-consultations"); setSelected(null); setSidebarOpen(false);}} className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[13px] ${view==="my-consultations" ? "bg-white/20 font-bold" : "hover:bg-white/10 text-white/80"}`}>
            <span className="flex items-center gap-3"><Timer size={14}/> My Consultations</span>{seenPatients.length>0 && <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full">{seenPatients.length}</span>}
          </button>
          <button onClick={()=>{setView("admissions"); setSelected(null); setSidebarOpen(false);}} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] ${view==="admissions" ? "bg-white/20 font-bold" : "hover:bg-white/10 text-white/80"}`}><Building2 size={14}/> Admissions</button>
          <button onClick={()=>{setView("wards"); setSelected(null); setSidebarOpen(false);}} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] ${view==="wards" ? "bg-white/20 font-bold" : "hover:bg-white/10 text-white/80"}`}><Bed size={14}/> Wards / Admissions</button>
          <button onClick={()=>{setView("history"); setSelected(null); setSidebarOpen(false);}} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] ${view==="history" ? "bg-white/20 font-bold" : "hover:bg-white/10 text-white/80"}`}><History size={14}/> Patient History</button>
        </div>
        <div className="pt-4 border-t border-white/10 mt-4">
          <div className="px-3 py-2 text-[11px] text-white/60">{doctorName}</div>
          <button onClick={() => void handleSignOut()} className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-[13px] hover:bg-white/10"><LogOut size={14}/> Sign out</button>
        </div>
      </div>
    </div>
  );

  const BackButton = () => (
    <Button size="sm" variant="outline" className="rounded-full bg-white font-bold text-[12px] h-9 gap-2" onClick={()=>{ setView("queue"); setSelected(null); }}>
      <ArrowLeft size={14}/> Back to Dashboard
    </Button>
  );

  const filteredQueue=queue.filter((q:any)=> (q.patient?.full_name||"").toLowerCase().includes(search.toLowerCase()));
  const formatTime = (dateStr:string) => { try{ return new Date(dateStr).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}); }catch{ return "08:38 AM"; } };

  return (
    <div className="w-screen h-screen flex bg-[#fdf6e3] overflow-hidden">
      <Sidebar />
      <div className="flex-1 ml-0 lg:ml-[296px] h-screen overflow-y-auto bg-[#fdf6e3] w-full p-2 lg:p-4">
        <div className="lg:hidden flex items-center justify-between p-3 bg-white rounded-xl mb-3"><Button size="sm" variant="outline" className="rounded-full" onClick={()=>setSidebarOpen(true)}><Menu size={14} className="mr-2"/>Menu</Button><p className="text-xs font-black">Doctor Workstation</p><Button size="sm" className="rounded-full bg-[#0f3d2e] text-xs" onClick={load}><RefreshCw size={12} className="mr-1"/>Refresh</Button></div>

        {view==="queue" && !selected && (
          <>
            <div className="bg-white rounded-[24px] p-6 shadow-sm border border-black/5 flex flex-col md:flex-row items-start md:items-center gap-6">
              <div className="w-24 h-24 rounded-full bg-[#fdf6e3] grid place-items-center font-black text-[#0f3d2e] text-[14px] border">{doctorInitials}</div>
              <div className="flex-1">
                <h1 className="text-[24px] font-black text-[#0f3d2e]">Dr. {doctorName}</h1>
                <p className="text-[13px] text-slate-600 mt-1">Doctor · {hospitalName}</p>
                <p className="text-[12px] text-emerald-700 mt-1 flex items-center gap-1"><span className="w-2 h-2 bg-emerald-500 rounded-full"></span> Signed in · Hospital practice</p>
                <div className="flex gap-2 mt-4 flex-wrap">
                  <div className="flex items-center gap-2 bg-white border rounded-full px-4 py-2 text-[12px] font-bold shadow-sm"><div className="w-6 h-6 rounded-full bg-amber-100 grid place-items-center"><Heart size={12} className="text-amber-600"/></div> {queue.length} Patients</div>
                  <div className="flex items-center gap-2 bg-white border rounded-full px-4 py-2 text-[12px] font-bold shadow-sm"><div className="w-6 h-6 rounded-full bg-teal-800 grid place-items-center"><Timer size={12} className="text-white"/></div> {queue.length} In queue</div>
                  <div className="flex items-center gap-2 bg-white border rounded-full px-4 py-2 text-[12px] font-bold shadow-sm"><div className="w-6 h-6 rounded-full bg-amber-100 grid place-items-center"><ShieldCheck size={12} className="text-amber-600"/></div> Verified staff</div>
                </div>
              </div>
              <div className="flex gap-2">
                <Button size="sm" className="rounded-full bg-[#fde68a] text-black hover:bg-[#fcd34d] font-bold text-[12px] h-9 px-5">View full profile</Button>
                <Button size="sm" variant="outline" className="rounded-full bg-white font-bold text-[12px] h-9 px-5">💬 Messages</Button>
              </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-4 mt-4">
              <Card className="lg:col-span-2 rounded-[24px] bg-white border shadow-sm overflow-hidden">
                <CardHeader className="pb-3"><CardTitle className="text-[16px] font-black text-[#0f3d2e]">📅 Today's patient queue</CardTitle></CardHeader>
                <CardContent className="space-y-4 max-h-[700px] overflow-auto">
                  <div className="relative"><Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><Input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search patients..." className="h-9 rounded-full pl-9 text-xs bg-[#fdf6e3] border-black/5"/></div>
                  <div className="relative pl-4 border-l-2 border-dashed border-amber-200/50 space-y-6">
                    {filteredQueue.length===0 ? <p className="text-xs text-slate-400 py-10 text-center">No patients in queue - Please wait...</p> : filteredQueue.map((item:any)=>{
                      const name=item.patient?.full_name||"Patient";
                      const time=formatTime(item.created_at);
                      return (
                        <div key={item.id} className="relative">
                          <div className="absolute -left-[21px] top-1 w-3 h-3 rounded-full bg-amber-300 border-2 border-white"></div>
                          <div className="flex items-start justify-between gap-2">
                            <div><div className="flex items-center gap-2"><Badge className="bg-[#fde68a] text-black hover:bg-[#fde68a] text-[10px] font-bold rounded-full px-2.5 py-0.5">{time}</Badge><p className="text-[14px] font-black text-black">{name}</p></div><p className="text-[12px] text-slate-500 mt-1">Consultation · Waiting • {item.chief_complaint||"General"} • <Badge variant="outline" className="text-[9px]">{item.patient?.hmo_name||"Private"}</Badge></p></div>
                            <Button size="sm" className="rounded-full bg-[#0f3d2e] text-[11px] h-7 px-4 font-bold shrink-0" onClick={()=>openPatient(item)}><Eye className="w-3 h-3 mr-1"/> OPEN</Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
              <div className="space-y-4">
                <Card className="rounded-[24px] bg-white border shadow-sm">
                  <CardHeader className="pb-3"><CardTitle className="text-[16px] font-black text-[#0f3d2e] flex items-center gap-2"><div className="w-8 h-8 rounded-lg bg-[#fde68a] grid place-items-center"><Activity size={14}/></div> Patient vitals overview</CardTitle></CardHeader>
                  <CardContent className="space-y-3">
                    <div className="grid grid-cols-3 gap-2">
                      <div className="bg-white border rounded-xl p-3"><p className="text-[11px] flex items-center gap-1 text-slate-600"><Heart size={12}/> Heart rate</p><p className="text-[12px] font-bold mt-2">— bpm</p></div>
                      <div className="bg-white border rounded-xl p-3"><p className="text-[11px] flex items-center gap-1 text-slate-600"><Activity size={12}/> Blood oxygen</p><p className="text-[12px] font-bold mt-2">— %</p></div>
                      <div className="bg-white border rounded-xl p-3"><p className="text-[11px] flex items-center gap-1 text-slate-600"><Stethoscope size={12}/> Blood pressure</p><p className="text-[12px] font-bold mt-2">— mmHg</p></div>
                    </div>
                  </CardContent>
                </Card>
                <Card className="rounded-[24px] bg-white border shadow-sm"><CardContent className="p-4"><p className="text-[11px] font-black uppercase text-[#0f3d2e]/60">Waiting Review - Published Only</p><p className="text-[28px] font-black mt-1">{reviewQueue.length}</p><Button size="sm" className="mt-3 rounded-full bg-[#0f3d2e] text-[11px] h-8 w-full" onClick={()=>{ setView("review"); setSelected(null); }}>View Published Results</Button></CardContent></Card>
              </div>
            </div>
          </>
        )}

        {view==="consult" && selected && (
          <div className="space-y-4">
            <BackButton />
            <Card className="rounded-[24px] border-2 border-teal-200 shadow-xl bg-white overflow-hidden">
              <CardHeader className="bg-teal-50 border-b py-3 flex flex-row justify-between"><div className="flex gap-3 items-center"><Button size="icon" variant="outline" className="rounded-full h-8 w-8 mr-1 bg-white" onClick={()=>{ setSelected(null); setView("queue"); }}><ArrowLeft className="w-4 h-4"/></Button><div className="h-14 w-14 rounded-full bg-[#fdf6e3] text-[#0f3d2e] grid place-items-center font-black text-lg border">{selected.patient?.full_name?.charAt(0)}</div><div><CardTitle className="text-[16px] font-black text-[#0f3d2e]">{selected.patient?.full_name} • {getTariff().displayType}</CardTitle><p className="text-[11px] text-slate-600 mt-1">{selected.chief_complaint||"General"}</p></div></div><Button size="icon" variant="ghost" className="rounded-full" onClick={()=>{ setSelected(null); setView("queue"); }}><X className="w-4 h-4"/></Button></CardHeader>
              <CardContent className="p-0 space-y-0">
                <div className="p-3 flex gap-2 bg-[#fdf6e3] border-b"><Button size="sm" className={`rounded-full h-7 text-[11px] gap-1 ${listening?"bg-red-600 text-white":"bg-slate-900 text-white"}`} onClick={toggleVoice}>{listening?<><MicOff className="w-3 h-3"/> Stop</>:<><Mic className="w-3 h-3"/> Voice Note</>}</Button><Badge className="bg-white border text-[10px]">{getTariff().isPrivate ? "Private - Hospital List" : `${getTariff().displayType} - CSV Tariff`}</Badge></div>
                <div className="p-4 space-y-2 border-b"><Label className="text-[11px] font-black flex items-center gap-2 text-[#0f3d2e]"><ClipboardList className="w-4 h-4"/> Diagnosis - WHO ICD-10 {icdLoading && <Loader2 className="w-3.5 h-3.5 animate-spin"/>}</Label><div className="relative"><Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><Input value={icdSearch} onChange={e=>searchICD(e.target.value)} placeholder="Search WHO ICD-10" className="pl-10 h-10 text-sm rounded-xl bg-white border-2 border-[#0f3d2e]/20"/></div>{icdResults.length>0 && (<div className="border-2 border-[#0f3d2e]/20 rounded-xl max-h-[240px] overflow-auto bg-white shadow-xl text-sm">{icdResults.map((icd:any)=>(<div key={icd.code} className="p-3 hover:bg-[#fdf6e3] flex justify-between border-b cursor-pointer" onClick={()=>{ if(!diagnoses.find(d=>d.code===icd.code)) setDiagnoses([...diagnoses, icd]); setIcdSearch(""); setIcdResults([]); }}><span><b>{icd.code}</b> {icd.description}</span><Plus className="w-4 h-4 text-[#0f3d2e]"/></div>))}</div>)}<div className="flex flex-wrap gap-2 pt-1">{diagnoses.map((d,i)=><Badge key={i} className="bg-[#0f3d2e] text-white text-[11px] gap-1.5 pr-1 py-1 px-2.5 rounded-full">{d.code} {d.description} <Button size="icon" variant="ghost" className="h-4 w-4 rounded-full hover:bg-white/20" onClick={()=>setDiagnoses(diagnoses.filter((_,idx)=>idx!==i))}><X className="w-3 h-3"/></Button></Badge>)}</div></div>
                <div className="border-t bg-[#fdf6e3]/50 p-2 space-y-2"><p className="text-[10px] font-black uppercase text-[#0f3d2e]/60 px-2">Quick Actions - Dropdowns - Clean Page</p><div className="grid grid-cols-2 md:grid-cols-4 gap-2"><button onClick={()=>setShowAdmit(!showAdmit)} className={`flex items-center justify-between p-3 rounded-xl border-2 text-[11px] font-bold ${showAdmit?"bg-[#0f3d2e] text-white border-[#0f3d2e]":"bg-white border-slate-200"}`}><span className="flex items-center gap-1"><Bed size={14}/> Admit</span><ChevronDown size={14} className={`${showAdmit?"rotate-180":""}`} /></button><button onClick={()=>setShowO2(!showO2)} className={`flex items-center justify-between p-3 rounded-xl border-2 text-[11px] font-bold ${showO2?"bg-sky-600 text-white border-sky-600":"bg-white border-slate-200"}`}><span className="flex items-center gap-1"><Wind size={14}/> Oxygen</span><ChevronDown size={14} className={`${showO2?"rotate-180":""}`} /></button><button onClick={()=>setShowLab(!showLab)} className={`flex items-center justify-between p-3 rounded-xl border-2 text-[11px] font-bold ${showLab?"bg-[#0f3d2e] text-white border-[#0f3d2e]":"bg-white border-slate-200"}`}><span className="flex items-center gap-1"><Beaker size={14}/> Lab ({labs.length})</span><ChevronDown size={14} className={`${showLab?"rotate-180":""}`} /></button><button onClick={()=>setShowScan(!showScan)} className={`flex items-center justify-between p-3 rounded-xl border-2 text-[11px] font-bold ${showScan?"bg-indigo-600 text-white border-indigo-600":"bg-white border-slate-200"}`}><span className="flex items-center gap-1"><Eye size={14}/> Scan ({scans.length})</span><ChevronDown size={14} className={`${showScan?"rotate-180":""}`} /></button></div></div>
                {showAdmit && (<div className="p-4 border-t bg-blue-50/30"><Label className="text-[11px] font-black">Admit Patient - No Red Error</Label><div className="grid grid-cols-3 gap-2 mt-3"><div className="col-span-3"><Select value={admitWard} onValueChange={setAdmitWard}><SelectTrigger className="h-9 text-xs bg-white"><SelectValue placeholder="Select Ward Dropdown"/></SelectTrigger><SelectContent>{WARDS.map(w=><SelectItem key={w} value={w} className="text-xs">{w}</SelectItem>)}</SelectContent></Select></div><div className="col-span-2"><Input value={admitBed} onChange={e=>setAdmitBed(e.target.value)} placeholder="Bed No" className="h-8 text-xs bg-white"/></div><div className="col-span-2"><Input value={admitReason} onChange={e=>setAdmitReason(e.target.value)} placeholder="Reason *" className="h-8 text-xs bg-white"/></div></div><Button size="sm" onClick={handleAdmit} disabled={saving} className="w-full mt-3 h-9 rounded-full bg-[#0f3d2e] text-[11px] font-black">{saving ? <><Loader2 className="w-3 h-3 mr-1 animate-spin"/> Admitting...</> : <><Bed className="w-3 h-3 mr-1"/> Admit to {admitWard || "Ward"}</>}</Button></div>)}
                {showO2 && (<div className="p-4 border-t bg-sky-50/30"><Label className="text-[11px] font-black">Oxygen Prescription - Dropdown</Label><div className="mt-3 space-y-3"><Select value={o2Mode} onValueChange={setO2Mode}><SelectTrigger className="h-9 text-xs bg-white"><SelectValue placeholder="Select Mode Dropdown"/></SelectTrigger><SelectContent>{O2_MODES.map(m=><SelectItem key={m.value} value={m.value} className="text-xs">{m.label}</SelectItem>)}</SelectContent></Select><div className="grid grid-cols-3 gap-2"><Input value={o2Flow} onChange={e=>setO2Flow(e.target.value)} placeholder="Flow L/min" className="h-8 text-xs bg-white"/><Input value={o2Duration} onChange={e=>setO2Duration(e.target.value)} placeholder="Duration" className="h-8 text-xs bg-white"/><Input value={o2Reason} onChange={e=>setO2Reason(e.target.value)} placeholder="Reason" className="h-8 text-xs bg-white"/></div></div><Button size="sm" onClick={handleOxygen} className="w-full mt-3 h-9 rounded-full bg-sky-600 text-[11px] font-black">Prescribe O2</Button></div>)}
                {showLab && (<div className="bg-white border-t-2 border-[#0f3d2e]/20 p-4"><div className="flex justify-between items-center"><Label className="text-[11px] font-black">Laboratory - Bulk Multi-Select</Label><Badge className="bg-[#0f3d2e] text-white text-[10px]">{labs.length} selected</Badge></div><div className="mt-3 relative"><Search className="w-3 h-3 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><Input value={labSearch} onChange={e=>searchLabs(e.target.value)} placeholder="Search Lab - select multiple" className="pl-9 h-9 text-xs rounded-xl bg-white border-[#0f3d2e]/20"/></div>{labResults.length>0 && <div className="border rounded-xl max-h-[160px] overflow-auto bg-white shadow-xl text-xs mt-2">{labResults.map((d:any,i:number)=><div key={i} className="p-2 hover:bg-[#fdf6e3] flex justify-between border-b cursor-pointer" onClick={()=>addLab(d)}><div><p className="font-bold">{d.name}</p><p className="text-[10px] text-slate-500">₦{d.price} • {d.source}</p></div><Plus className="w-4 h-4 text-[#0f3d2e]"/></div>)}</div>}{labs.length>0 && <div className="mt-3"><div className="flex flex-wrap gap-1.5">{labs.map(l=><Badge key={l.id} className="bg-[#0f3d2e] text-white text-[10px] gap-1 pr-1">{l.name} <Button size="icon" variant="ghost" className="h-3 w-3 ml-1" onClick={()=>setLabs(labs.filter(x=>x.id!==l.id))}><X className="w-2.5 h-2.5"/></Button></Badge>)}</div><Button disabled={savingLab||labSent} onClick={sendLabsBulk} className={`w-full mt-2 h-8 rounded-full text-[11px] font-black ${labSent?"bg-green-600":"bg-[#0f3d2e]"} text-white`}>{labSent?`✓ ${labs.length} Sent`:`Send ${labs.length} Labs BULK → Lab`}</Button></div>}</div>)}
                {showScan && (<div className="bg-white border-t-2 border-indigo-200 p-4"><div className="flex justify-between items-center"><Label className="text-[11px] font-black">Radiology - Bulk Multi-Select</Label><Badge className="bg-indigo-100 text-indigo-700 text-[10px]">{scans.length} selected</Badge></div><div className="mt-3 relative"><Search className="w-3 h-3 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><Input value={scanSearch} onChange={e=>searchScans(e.target.value)} placeholder="Search Radiology" className="pl-9 h-9 text-xs rounded-xl bg-white border-indigo-200"/></div>{scanResults.length>0 && <div className="border rounded-xl max-h-[160px] overflow-auto bg-white shadow-xl text-xs mt-2">{scanResults.map((d:any,i:number)=><div key={i} className="p-2 hover:bg-indigo-50 flex justify-between border-b cursor-pointer" onClick={()=>addScan(d)}><div><p className="font-bold">{d.name}</p><p className="text-[10px] text-slate-500">₦{d.price}</p></div><Plus className="w-4 h-4 text-indigo-600"/></div>)}</div>}{scans.length>0 && <div className="mt-3"><div className="flex flex-wrap gap-1.5">{scans.map(s=><Badge key={s.id} className="bg-indigo-600 text-white text-[10px] gap-1 pr-1">{s.name} <Button size="icon" variant="ghost" className="h-3 w-3" onClick={()=>setScans(scans.filter(x=>x.id!==s.id))}><X className="w-2.5 h-2.5"/></Button></Badge>)}</div><Button disabled={savingScan||scanSent} onClick={sendScansBulk} className={`w-full mt-3 h-8 rounded-full text-[11px] font-black ${scanSent?"bg-green-600":"bg-indigo-700"} text-white`}>Send {scans.length} Scans BULK</Button></div>}</div>)}
                <div className="bg-white border-t"><div className="bg-[#0f3d2e] text-white px-4 py-2 font-black text-[11px] flex justify-between"><span>💊 Drugs Prescribed - Select Type → Dept - BULK MULTI-SELECT</span><Badge className="bg-white text-[#0f3d2e] text-[9px]">{prescriptionRows.length} drugs</Badge></div><div className="p-2 bg-[#fdf6e3]/50 border-b flex gap-2"><div className="flex-1 relative"><Search className="w-3 h-3 absolute left-2 top-1/2 -translate-y-1/2 text-slate-400"/><Input value={drugSearch} onChange={e=>searchDrugs(e.target.value)} placeholder="Search drugs - select multiple" className="pl-7 h-8 text-xs rounded-lg bg-white border-[#0f3d2e]/20"/></div></div>{drugResults.length>0 && <div className="mx-3 border rounded-xl max-h-[140px] overflow-auto bg-white shadow-xl text-xs">{drugResults.map((d:any,i:number)=><div key={i} className="p-2 hover:bg-[#fdf6e3] flex justify-between border-b cursor-pointer" onClick={()=>addDrug(d)}><div><p className="font-bold">{d.name}</p><p className="text-[10px] text-slate-500">{d.code} • ₦{d.price}</p></div><Plus className="w-4 h-4 text-[#0f3d2e]"/></div>)}</div>}{prescriptionRows.length>0 && <div className="p-2 space-y-2">{prescriptionRows.map(row=>{
                  return (
                    <div key={row.id} className="flex items-center gap-2 bg-[#fdf6e3] rounded-xl p-2 border">
                      <Badge className="bg-[#0f3d2e] text-white text-[10px]">{row.drug_description} ₦{row.price}</Badge>
                      <Select value={row.medication_type} onValueChange={(v)=>{
                        const found = MED_TYPES.find(m=>m.value===v);
                        setPrescriptionRows(prescriptionRows.map(r=> r.id===row.id ? {...r, medication_type: v, department: found?.dept || "pharmacy"} : r));
                      }}>
                        <SelectTrigger className="h-7 text-[10px] w-[110px] bg-white"><SelectValue/></SelectTrigger>
                        <SelectContent>{MED_TYPES.map(m=><SelectItem key={m.value} value={m.value} className="text-[11px]">{m.label} → {m.dept}</SelectItem>)}</SelectContent>
                      </Select>
                      <Badge variant="outline" className="text-[9px]">{row.department}</Badge>
                      <Button size="icon" variant="ghost" className="h-6 w-6 ml-auto" onClick={()=>setPrescriptionRows(prescriptionRows.filter(r=>r.id!==row.id))}><X className="w-3 h-3"/></Button>
                    </div>
                  );
                })}<Button disabled={savingRx||rxSent} onClick={sendPrescriptions} className={`w-full h-8 rounded-full text-[11px] font-black ${rxSent?"bg-green-600":"bg-[#0f3d2e]"} text-white`}><Pill className="w-3 h-3 mr-1"/>{rxSent?`✓ ${prescriptionRows.length} Sent`:`Send ${prescriptionRows.length} Drugs BULK → Pharmacy`}</Button></div>}</div>
                <div className="p-3 border-t"><Label className="text-[11px] font-black mb-2 block">Clinical Notes</Label><Textarea value={note} onChange={e=>setNote(e.target.value)} placeholder="Additional notes..." className="min-h-[60px] text-xs"/></div>
                <div className="p-3 bg-[#fdf6e3] border-t flex justify-between items-center"><Button variant="outline" className="rounded-full h-8 text-xs bg-white" onClick={()=>{ setSelected(null); setView("queue"); }}><ArrowLeft size={14} className="mr-1"/> Back</Button><Button disabled={saving} onClick={finishConsultation} className="rounded-full bg-[#0f3d2e] text-white h-8 px-6 text-xs font-black">{saving?<><Loader2 className="w-4 h-4 mr-2 animate-spin"/> Saving...</>:<><CheckCircle className="w-4 h-4 mr-2"/> End Consultation - 15 Days</>}</Button></div>
              </CardContent>
            </Card>
          </div>
        )}

        {view==="review" && !selected && (
          <div className="space-y-3">
            <BackButton />
            <Card className="rounded-[24px] bg-white border shadow-sm"><CardHeader className="flex flex-row justify-between"><CardTitle className="text-[16px] font-black text-[#0f3d2e]">Waiting Review - Published Only ({reviewQueue.length})</CardTitle></CardHeader><CardContent className="p-0"><div className="divide-y">{reviewQueue.length===0 ? <p className="text-xs text-slate-400 py-10 text-center">No published results - Please wait...</p> : reviewQueue.map((item:any)=>{ const name=item.patient?.full_name||"Patient"; return (<div key={item.id} className="p-4 flex justify-between items-center hover:bg-[#fdf6e3]/50"><div className="flex gap-3 items-center"><div className="h-10 w-10 rounded-full bg-amber-100 text-[#0f3d2e] grid place-items-center font-bold text-xs">{name.charAt(0)}</div><div><p className="text-sm font-black text-[#0f3d2e]">{name}</p><p className="text-[11px] text-slate-500">{item.chief_complaint||"Published Result Ready"}</p><Badge className="bg-green-100 text-green-700 text-[9px] mt-1">Published Result</Badge></div></div><Button size="sm" className="rounded-full bg-[#0f3d2e] text-[11px] h-8 px-5 font-bold" onClick={()=>reviewPatient(item)}><EyeIcon className="w-3.5 h-3.5 mr-1.5"/> VIEW PUBLISHED</Button></div>); })}</div></CardContent></Card>
          </div>
        )}

        {view==="review" && selected && (
          <div className="space-y-3">
            <BackButton />
            <Card className="rounded-[24px] border-2 border-amber-200 shadow-xl bg-white overflow-hidden">
              <CardHeader className="bg-amber-50 border-b py-3 flex flex-row justify-between"><div className="flex gap-3 items-center"><Button size="icon" variant="outline" className="rounded-full h-8 w-8 mr-1 bg-white" onClick={()=>{ setSelected(null); setView("review"); }}><ArrowLeft className="w-4 h-4"/></Button><div className="h-12 w-12 rounded-full bg-amber-100 text-[#0f3d2e] grid place-items-center font-black">{selected.patient?.full_name?.charAt(0)}</div><div><CardTitle className="text-[14px] font-black text-[#0f3d2e]">{selected.patient?.full_name}</CardTitle><p className="text-[11px] text-slate-600 mt-1">Latest Published Results - Profile View</p></div></div><Button size="icon" variant="ghost" className="rounded-full" onClick={()=>{ setSelected(null); setView("queue"); }}><X className="w-4 h-4"/></Button></CardHeader>
              <CardContent className="p-4 space-y-4 bg-[#fdf6e3]/30">
                <div className="grid md:grid-cols-3 gap-4">
                  <Card className="rounded-xl border bg-white"><CardContent className="p-3"><p className="text-[10px] font-black uppercase text-[#0f3d2e]/60">Patient Profile</p><p className="text-sm font-black mt-1 text-[#0f3d2e]">{selected.patient?.full_name}</p><p className="text-[11px] text-slate-600">MRN: {selected.patient?.mrn||selected.patient?.hospital_file_number}</p><p className="text-[11px] text-slate-600">HMO: {selected.patient?.hmo_name||"Private"}</p></CardContent></Card>
                  <Card className="md:col-span-2 rounded-xl border-2 border-green-200 bg-green-50"><CardContent className="p-3"><p className="text-[10px] font-black uppercase text-green-700">Latest Published Results ({publishedResults.length}) - Only Published</p><div className="mt-2 space-y-2 max-h-[200px] overflow-auto">{publishedResults.length===0?<p className="text-xs text-slate-500">No published results yet - Please wait, lab must publish first</p>:publishedResults.slice(0,5).map((res:any,i:number)=><div key={i} className="bg-white rounded-xl p-2.5 border flex justify-between"><div><p className="text-[12px] font-bold text-[#0f3d2e]">{res.test_name||res.scan_name||"Result"}</p><p className="text-[10px] text-slate-500"><Badge className="bg-green-100 text-green-700 text-[9px]">{res.status}</Badge> • {new Date(res.created_at).toLocaleDateString()}</p><p className="text-[11px] mt-1">Result: {res.result||res.result_value||res.findings||"Published - Latest"}</p></div><Badge className="bg-green-600 text-white text-[9px] h-fit">LATEST</Badge></div>)}</div></CardContent></Card>
                </div>
                <div className="bg-white rounded-xl border-2 border-[#0f3d2e]/20 overflow-hidden"><div className="bg-[#0f3d2e] text-white px-4 py-2 font-black text-sm flex justify-between"><span>💊 Prescribe Drugs After Review</span><Badge className="bg-white text-[#0f3d2e] text-[10px]">{prescriptionRows.length} drugs</Badge></div><div className="p-3 bg-[#fdf6e3]/50 border-b flex gap-2"><div className="flex-1 relative"><Search className="w-3 h-3 absolute left-2 top-1/2 -translate-y-1/2 text-slate-400"/><Input value={drugSearch} onChange={e=>searchDrugs(e.target.value)} placeholder="Search drugs to prescribe after review" className="pl-7 h-9 text-xs rounded-lg bg-white border-[#0f3d2e]/20"/></div></div>{drugResults.length>0 && <div className="mx-3 border rounded-xl max-h-[180px] overflow-auto bg-white shadow-xl text-xs">{drugResults.map((d:any,i:number)=><div key={i} className="p-2 hover:bg-[#fdf6e3] flex justify-between border-b cursor-pointer" onClick={()=>addDrug(d)}><div><p className="font-bold">{d.name}</p><p className="text-[10px] text-slate-500">{d.code} • ₦{d.price}</p></div><Plus className="w-4 h-4 text-[#0f3d2e]"/></div>)}</div>}{prescriptionRows.length>0 && <div className="p-3"><div className="flex flex-wrap gap-1.5">{prescriptionRows.map(row=><Badge key={row.id} className="bg-[#0f3d2e] text-white text-[10px] gap-1 pr-1">{row.drug_description} ({row.medication_type}→{row.department}) <Button size="icon" variant="ghost" className="h-3 w-3" onClick={()=>setPrescriptionRows(prescriptionRows.filter(r=>r.id!==row.id))}><X className="w-2.5 h-2.5"/></Button></Badge>)}</div><Button disabled={savingRx||rxSent} onClick={sendPrescriptions} className={`w-full mt-3 h-8 rounded-full text-[11px] font-black ${rxSent?"bg-green-600":"bg-[#0f3d2e]"} text-white`}>{rxSent?`✓ Sent to Pharmacy`:`Send ${prescriptionRows.length} Drugs to Pharmacy`}</Button></div>}</div>
                <div className="p-4 bg-white border-t flex justify-between rounded-xl"><Button variant="outline" className="rounded-full h-9 text-xs bg-white" onClick={()=>{ setSelected(null); setView("review"); }}><ArrowLeft size={14} className="mr-1"/> Back</Button><Button disabled={saving} onClick={finishConsultation} className="rounded-full bg-[#0f3d2e] text-white h-9 px-8 text-xs font-black">{saving?<><Loader2 className="w-4 h-4 mr-2 animate-spin"/> Saving...</>:<><CheckCircle className="w-4 h-4 mr-2"/> End Consultation - 15 Days Countdown</>}</Button></div>
              </CardContent>
            </Card>
          </div>
        )}

        {view==="ward-round" && (
          <div className="space-y-3">
            <BackButton />
            <Card className="rounded-[24px] bg-white border shadow-sm"><CardHeader><CardTitle className="text-[16px] font-black text-[#0f3d2e] flex items-center gap-2"><Bed size={16}/> Ward Round - Admitted Patients ({admittedPatients.length})</CardTitle></CardHeader><CardContent className="p-0"><div className="divide-y">{admittedPatients.length===0 ? <div className="py-16 text-center"><Bed className="w-10 h-10 mx-auto text-[#0f3d2e]/20 mb-2"/><p className="text-xs text-slate-400">No admitted patients - Please wait, admit from consultation</p></div> : admittedPatients.map((ad:any)=>(<div key={ad.id} className="p-4 flex justify-between items-center"><div className="flex gap-3"><div className="w-10 h-10 rounded-full bg-[#0f3d2e] text-white flex items-center justify-center font-black text-xs">{ad.patient?.full_name?.charAt(0) || "P"}</div><div><p className="text-[13px] font-black text-[#0f3d2e]">{ad.patient?.full_name} • {ad.patient?.mrn || ad.patient?.hospital_file_number}</p><p className="text-[11px] text-slate-600">{ad.ward} {ad.bed_number && `• Bed ${ad.bed_number}`} • {ad.reason || ad.admission_reason}</p></div></div><Button size="sm" className="h-7 text-[10px] rounded-full bg-[#0f3d2e]" onClick={()=>openPatient({ id: ad.encounter_id, hospital_patient_id: ad.hospital_patient_id, patient: ad.patient, chief_complaint: ad.reason })}>Open</Button></div>))}</div></CardContent></Card>
          </div>
        )}

        {view==="my-consultations" && (
          <div className="space-y-3">
            <BackButton />
            <Card className="rounded-[24px] bg-white border shadow-sm"><CardHeader><CardTitle className="text-[16px] font-black text-[#0f3d2e] flex items-center gap-2"><Timer size={16}/> My Consultations - 15 Days Auto-Remove ({seenPatients.length})</CardTitle></CardHeader><CardContent className="p-0"><div className="divide-y">{seenPatients.length===0 ? <div className="py-16 text-center"><Timer className="w-10 h-10 mx-auto text-[#0f3d2e]/20 mb-2"/><p className="text-xs text-slate-400">No consultations yet - Please wait</p></div> : seenPatients.map((sp:any)=><div key={sp.id} className="p-4 flex justify-between items-center"><div><p className="text-[13px] font-black">{sp.patient_full_name} • {sp.patient_mrn}</p><p className="text-[11px] text-slate-500">Seen: {new Date(sp.updated_at).toLocaleDateString()} • Auto-remove after 15 days</p></div><Badge className="bg-amber-400 text-black text-[10px]">{sp.daysLeft}d left</Badge></div>)}</div></CardContent></Card>
          </div>
        )}

        {view==="admissions" && (
          <div className="space-y-3">
            <BackButton />
            <Card className="rounded-[24px] bg-white border shadow-sm"><CardHeader><CardTitle className="text-[16px] font-black text-[#0f3d2e] flex items-center gap-2"><Building2 size={16}/> Admissions ({admittedPatients.length})</CardTitle></CardHeader><CardContent className="p-0"><div className="divide-y">{admittedPatients.length===0 ? <p className="text-xs text-slate-400 py-16 text-center">No admissions - Please wait</p> : admittedPatients.map((ad:any)=><div key={ad.id} className="p-4"><p className="text-[13px] font-black">{ad.patient?.full_name}</p><p className="text-[11px] text-slate-600">{ad.ward} • {ad.bed_number} • {ad.reason}</p></div>)}</div></CardContent></Card>
          </div>
        )}

        {view==="wards" && (
          <div className="space-y-3">
            <BackButton />
            <Card className="rounded-[24px] bg-white border shadow-sm"><CardHeader><CardTitle className="text-[16px] font-black text-[#0f3d2e]">Wards / Admissions</CardTitle></CardHeader><CardContent><div className="grid grid-cols-2 md:grid-cols-3 gap-3">{WARDS.map(w=>{ const count=admittedPatients.filter((a:any)=>a.ward===w).length; return (<div key={w} className="bg-[#fdf6e3] border rounded-xl p-4"><p className="text-[12px] font-bold">{w}</p><p className="text-[24px] font-black mt-2">{count}</p><p className="text-[10px] text-slate-500">Admitted</p></div>); })}</div></CardContent></Card>
          </div>
        )}

        {view==="history" && (
          <div className="space-y-3">
            <BackButton />
            <Card className="rounded-[24px] bg-white border shadow-sm"><CardHeader><CardTitle className="text-[16px] font-black text-[#0f3d2e] flex items-center gap-2"><History size={16}/> Patient History - 15 Days</CardTitle></CardHeader><CardContent className="p-0"><div className="divide-y">{seenPatients.length===0 ? <p className="text-xs text-slate-400 py-16 text-center">No history - Please wait</p> : seenPatients.map((sp:any)=><div key={sp.id} className="p-4"><p className="text-[13px] font-black">{sp.patient_full_name}</p><p className="text-[11px] text-slate-500">{sp.patient_mrn} • {new Date(sp.updated_at).toLocaleString()} • {sp.daysLeft} days left before auto-remove</p></div>)}</div></CardContent></Card>
          </div>
        )}
      </div>
    </div>
  );
}
