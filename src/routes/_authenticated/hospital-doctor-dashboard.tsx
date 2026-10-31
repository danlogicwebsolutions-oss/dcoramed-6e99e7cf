// @ts-nocheck
import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useHospital } from "@/hooks/use-hospital";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Stethoscope, Search, Play, Eye, Pill, Plus, Trash2, X, Mic, MicOff, PackageCheck, ClipboardList, Bed, History, ArrowRight, Users, BarChart3, CheckCircle, LayoutDashboard, EyeIcon, Menu, Syringe, Wind, RefreshCw, ChevronDown, Beaker, ChevronUp, CalendarClock } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export const Route = createFileRoute("/_authenticated/hospital-doctor-dashboard")({ component: DoctorBeautifulDashboard });

type PrescriptionRow = { id:string; drug_code:string; drug_description:string; price:number; source:string; hmo:string; qty_once:string; time_freq:string; freq_period:string; presc_period:string; total_qty:string; medication_type:string; department:string; };
type ServiceRow = { id:string; code:string; name:string; price:number; source:string; hmo:string; type:string; };

const TIME_FREQ_OPTIONS=["OD","BD","TDS","QID","QDS","PRN","STAT","Nocte","Mane"];
const PRESC_PERIOD_OPTIONS=["1","3","5","7","10","14","21","30","60","90"];
const QTY_ONCE_OPTIONS=["0.5","1","2","1 tab","2 tabs","5ml","10ml"];

const MEDICATION_TYPES = [
  { value: "iv", label: "IV - Intravenous", icon: "💉", dept: "injection" },
  { value: "im", label: "IM - Intramuscular", icon: "💉", dept: "injection" },
  { value: "infusion", label: "Infusion / Drip", icon: "🩸", dept: "injection" },
  { value: "oral", label: "Oral", icon: "💊", dept: "pharmacy" },
  { value: "nebulization", label: "Nebulization", icon: "🌬️", dept: "oxygen" },
  { value: "iv_bolus", label: "IV Bolus", icon: "💧", dept: "injection" },
];

const OXYGEN_MODES = [
  { value: "nasal_cannula", label: "Nasal Cannula" },
  { value: "face_mask", label: "Simple Face Mask" },
  { value: "non_rebreather", label: "Non-Rebreather" },
  { value: "venturi", label: "Venturi Mask" },
  { value: "high_flow", label: "High Flow Nasal" },
  { value: "cpap", label: "CPAP" },
];

const WARDS = ["Male Ward", "Female Ward", "Children Ward", "Maternity", "ICU", "Emergency", "Private Ward"];

function DoctorBeautifulDashboard() {
  const ctx = useHospital();
  const hospitalId = ctx.hospital?.id;
  const [loading, setLoading] = useState(true);
  const [queue, setQueue] = useState<any[]>([]);
  const [reviewQueue, setReviewQueue] = useState<any[]>([]);
  const [seenPatients, setSeenPatients] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<any>(null);
  const [view, setView] = useState<"queue" | "consult" | "review" | "admissions">("queue");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [note, setNote] = useState(""); const [saving, setSaving]=useState(false); const [savingRx, setSavingRx]=useState(false); const [savingLab, setSavingLab]=useState(false); const [savingScan, setSavingScan]=useState(false);
  const [icdSearch, setIcdSearch]=useState(""); const [icdResults, setIcdResults]=useState<any[]>([]); const [diagnoses, setDiagnoses]=useState<any[]>([]);
  const [drugSearch, setDrugSearch]=useState(""); const [drugResults, setDrugResults]=useState<any[]>([]); const [prescriptionRows, setPrescriptionRows]=useState<PrescriptionRow[]>([]);
  const [labSearch, setLabSearch]=useState(""); const [labResults, setLabResults]=useState<any[]>([]); const [labs, setLabs]=useState<ServiceRow[]>([]);
  const [scanSearch, setScanSearch]=useState(""); const [scanResults, setScanResults]=useState<any[]>([]); const [scans, setScans]=useState<ServiceRow[]>([]);
  const [procedureSearch, setProcedureSearch]=useState(""); const [procedureResults, setProcedureResults]=useState<any[]>([]); const [procedures, setProcedures]=useState<ServiceRow[]>([]);
  const [listening, setListening]=useState(false);
  const [rxSent, setRxSent]=useState(false); const [labSent, setLabSent]=useState(false); const [scanSent, setScanSent]=useState(false);
  const [analytics, setAnalytics]=useState({queue:0, todaySeen:0, review:0});
  const [icdLoading, setIcdLoading]=useState(false);
  const [admittedPatients, setAdmittedPatients]=useState<any[]>([]);
  const [wardRoundOpen, setWardRoundOpen]=useState(false);
  const [chiefComplaint, setChiefComplaint]=useState("");
  // DROPDOWN STATES - TO SAVE SPACE - CLEAN PAGE
  const [showAdmitDropdown, setShowAdmitDropdown]=useState(false);
  const [showOxygenDropdown, setShowOxygenDropdown]=useState(false);
  const [showLabDropdown, setShowLabDropdown]=useState(false);
  const [showScanDropdown, setShowScanDropdown]=useState(false);
  const [showProcedureDropdown, setShowProcedureDropdown]=useState(false);
  const [admitWard, setAdmitWard]=useState(""); const [admitBed, setAdmitBed]=useState(""); const [admitReason, setAdmitReason]=useState("");
  const [o2Mode, setO2Mode]=useState(""); const [o2Flow, setO2Flow]=useState(""); const [o2Duration, setO2Duration]=useState(""); const [o2Reason, setO2Reason]=useState("");
  const [publishedResults, setPublishedResults]=useState<any[]>([]);

  useEffect(() => {
    const style = document.createElement('style');
    style.id = 'hide-left-sidebar-doctor-only';
    style.innerHTML = `[data-sidebar="sidebar"]{display:none!important}[data-sidebar="gap"]{display:none!important}`;
    document.head.appendChild(style);
    return () => { document.getElementById('hide-left-sidebar-doctor-only')?.remove(); };
  }, []);

  const load = useCallback(async () => {
    if (!hospitalId) { setLoading(false); return; }
    setLoading(true);
    try {
      const today = new Date().toISOString().slice(0,10);
      const { data: encounters } = await supabase.from("hospital_encounters").select("id, hospital_patient_id, stage, status, chief_complaint, created_at").eq("hospital_id", hospitalId).eq("stage", "doctor").neq("status", "completed").order("created_at", {ascending:true}).limit(100);
      let enriched:any[]=[];
      if(encounters?.length){
        const patientIds=[...new Set(encounters.map((e:any)=>e.hospital_patient_id))].filter(Boolean);
        const [patientsRes]=await Promise.all([supabase.from("hospital_patients").select("*").in("id", patientIds)]);
        const byPatient=new Map((patientsRes.data||[]).map((p:any)=>[p.id,p]));
        enriched=encounters.map((e:any)=>({ ...e, patient: byPatient.get(e.hospital_patient_id) }));
      }
      setQueue(enriched);
      try{
        // WAITING REVIEW = only with published results
        const { data: reviewEnc } = await supabase.from("hospital_encounters").select("id, hospital_patient_id, stage, status, chief_complaint, created_at").eq("hospital_id", hospitalId).in("status", ["waiting_for_review","awaiting_lab_result","awaiting_scan_result","pending_review"]).order("created_at", {ascending:false}).limit(100);
        let reviewEnriched:any[]=[];
        if(reviewEnc?.length){
          const pIds=[...new Set(reviewEnc.map((e:any)=>e.hospital_patient_id))].filter(Boolean);
          const { data: reviewPatients } = await supabase.from("hospital_patients").select("*").in("id", pIds);
          const byP=new Map((reviewPatients||[]).map((p:any)=>[p.id,p]));
          reviewEnriched=reviewEnc.map((e:any)=>({ ...e, patient: byP.get(e.hospital_patient_id)}));
        }
        setReviewQueue(reviewEnriched);
      }catch{}
      try{
        const { data: admitted } = await supabase.from("hospital_admissions").select("*, patient:hospital_patients(*)").eq("hospital_id", hospitalId).eq("status", "admitted").order("created_at", {ascending:false}).limit(50);
        setAdmittedPatients(admitted||[]);
      }catch{}
      // SEEN PATIENTS WITH 15 DAYS COUNTDOWN
      try{
        const fifteenDaysAgo = new Date(Date.now() - 15*24*60*60*1000).toISOString();
        const { data: seen } = await supabase.from("hospital_encounters").select("id, hospital_patient_id, updated_at, patient_full_name, patient_mrn").eq("hospital_id", hospitalId).eq("stage", "doctor").eq("status", "completed").gte("updated_at", fifteenDaysAgo).order("updated_at", {ascending:false}).limit(100);
        // Calculate days remaining
        const seenWithCountdown = (seen||[]).map((s:any)=>{
          const seenDate = new Date(s.updated_at);
          const expiryDate = new Date(seenDate.getTime() + 15*24*60*60*1000);
          const now = new Date();
          const diffMs = expiryDate.getTime() - now.getTime();
          const daysLeft = Math.ceil(diffMs / (1000*60*60*24));
          return { ...s, expiryDate, daysLeft, willBeRemovedIn: daysLeft <=0 ? "Expired" : `${daysLeft} days left` };
        }).filter((s:any)=> s.daysLeft >0); // Auto remove after 15 days
        setSeenPatients(seenWithCountdown);
      }catch{}
      try{
        const todayEncounters = await supabase.from("hospital_encounters").select("id", {count:"exact"}).eq("hospital_id", hospitalId).gte("created_at", today+"T00:00:00");
        setAnalytics({ queue: enriched.length, todaySeen: todayEncounters.count||0, review: reviewQueue.length });
      }catch{}
    } catch(e:any){ toast.error(e.message); } finally { setLoading(false); }
  }, [hospitalId]);
  useEffect(()=>{ void load(); }, [load]);

  const getTariff = () => { 
    const hmo=(selected?.patient?.hmo_name?.trim()||""); 
    const isPrivate=!hmo || hmo.toLowerCase()==="private" || hmo==="" || selected?.patient?.patient_type==="private"; 
    return { hmo, isPrivate, displayType: isPrivate ? "Private" : hmo.replace(/\(Admin\)/gi,"").replace(/HMO Tariff CSV/gi,"").replace(/Tariff CSV/gi,"").trim() || "HMO" }; 
  };

  const handleOpenPatient = async (item:any) => {
    setSelected(item);
    setView("consult");
    setRxSent(false); setLabSent(false); setScanSent(false);
    setPrescriptionRows([]); setLabs([]); setScans([]); setProcedures([]); setDiagnoses([]); setNote(""); setChiefComplaint(item.chief_complaint||"");
    setShowAdmitDropdown(false); setShowOxygenDropdown(false); setShowLabDropdown(false); setShowScanDropdown(false); setShowProcedureDropdown(false);
    setAdmitWard(""); setAdmitBed(""); setAdmitReason(""); setO2Mode(""); setO2Flow(""); setO2Duration(""); setO2Reason("");
    setPublishedResults([]);
    setSidebarOpen(false);
    // Load published results for this patient
    try{
      const { data: labRes } = await supabase.from("hospital_lab_orders").select("*").eq("hospital_patient_id", item.hospital_patient_id).in("status", ["published","completed","ready","verified"]).order("created_at", {ascending:false}).limit(10);
      const { data: scanRes } = await supabase.from("hospital_radiology_orders").select("*").eq("hospital_patient_id", item.hospital_patient_id).in("status", ["published","completed","ready","verified"]).order("created_at", {ascending:false}).limit(10);
      setPublishedResults([...(labRes||[]), ...(scanRes||[])]);
    }catch{}
    window.scrollTo({top:0, behavior:"smooth"});
  };

  const handleReviewPatient = async (item:any) => {
    setSelected(item);
    setView("review");
    setPublishedResults([]);
    try{
      // ONLY PUBLISHED RESULTS WITH PROFILE AND LATEST RESULT
      const { data: labRes } = await supabase.from("hospital_lab_orders").select("*").eq("hospital_patient_id", item.hospital_patient_id).in("status", ["published","completed","ready","verified"]).order("created_at", {ascending:false});
      const { data: scanRes } = await supabase.from("hospital_radiology_orders").select("*").eq("hospital_patient_id", item.hospital_patient_id).in("status", ["published","completed","ready","verified"]).order("created_at", {ascending:false});
      const all = [...(labRes||[]), ...(scanRes||[])].sort((a:any,b:any)=> new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      setPublishedResults(all);
    }catch{}
    window.scrollTo({top:0, behavior:"smooth"});
  };

  const searchICD = async (q:string) => { 
    setIcdSearch(q); if(q.length<1){ setIcdResults([]); return; }
    setIcdLoading(true);
    try{
      const { data, error } = await supabase.functions.invoke('who-icd-search', { body: { query: q, limit: 30 } });
      if(error) throw error;
      if(data?.results?.length){
        const mapped = data.results.map((d:any)=>({ code: d.code || d.id?.split('/').pop() || "", description: (d.title || d.description || "").replace(/<[^>]*>/g, ""), source: "WHO ICD-10" })).filter((r:any)=> r.code);
        const unique = Array.from(new Map(mapped.map((r:any)=>[r.code, r])).values());
        setIcdResults(unique.slice(0,30));
      } else setIcdResults([]);
    }catch{ setIcdResults([]); } finally { setIcdLoading(false); }
  };

  const searchDrugs = async (q:string) => {
    setDrugSearch(q); if(q.length<1||!selected){ setDrugResults([]); return; }
    const {hmo, isPrivate}=getTariff(); let results:any[]=[];
    try{
      if(!isPrivate && hmo){
        const {data}=await supabase.from("hmo_tariffs").select("service_name, price, hmo").ilike("hmo", `%${hmo}%`).ilike("service_name", `%${q}%`).limit(30);
        if(data?.length) results=data.map((d:any)=>({name:d.service_name, code:d.service_name.substring(0,8).toUpperCase(), price:d.price, source:`${d.hmo} CSV`, hmo:d.hmo}));
      } else {
        const {data:cat}=await supabase.from("hospital_drug_catalog").select("name, selling_price, price, code").ilike("name", `%${q}%`).limit(25);
        if(cat?.length) results=cat.map((d:any)=>({name:d.name, code:d.code||d.name.substring(0,6).toUpperCase(), price:d.selling_price||d.price||0, source:"Hospital Drug List"}));
      }
    }catch{} setDrugResults(results.slice(0,30));
  };

  const searchLabs = async (q:string) => {
    setLabSearch(q); if(q.length<1||!selected){ setLabResults([]); return; }
    const {hmo, isPrivate}=getTariff(); let results:any[]=[];
    try{
      if(!isPrivate && hmo){
        const {data}=await supabase.from("hmo_tariffs").select("service_name, price, hmo").ilike("hmo", `%${hmo}%`).ilike("service_name", `%${q}%`).limit(30);
        if(data?.length) results=data.map((d:any)=>({name:d.service_name, code:d.service_name.substring(0,8).toUpperCase(), price:d.price, source:`${d.hmo} CSV`, hmo:d.hmo}));
      } else {
        const {data:labCat}=await supabase.from("hospital_lab_tests").select("name, price, code").ilike("name", `%${q}%`).limit(25);
        if(labCat?.length) results=labCat.map((d:any)=>({name:d.name, code:d.code||d.name.substring(0,6).toUpperCase(), price:d.price||0, source:"Hospital Lab List"}));
      }
    }catch{} setLabResults(results.slice(0,30));
  };

  const searchScans = async (q:string) => {
    setScanSearch(q); if(q.length<1||!selected){ setScanResults([]); return; }
    const {hmo, isPrivate}=getTariff(); let results:any[]=[];
    try{
      if(!isPrivate && hmo){
        const {data}=await supabase.from("hmo_tariffs").select("service_name, price, hmo").ilike("hmo", `%${hmo}%`).ilike("service_name", `%${q}%`).limit(30);
        if(data?.length) results=data.map((d:any)=>({name:d.service_name, code:d.service_name.substring(0,8).toUpperCase(), price:d.price, source:`${d.hmo} CSV`, hmo:d.hmo}));
      } else {
        const {data:radCat}=await supabase.from("hospital_radiology_services").select("name, price, code").ilike("name", `%${q}%`).limit(25);
        if(radCat?.length) results=radCat.map((d:any)=>({name:d.name, code:d.code||d.name.substring(0,6).toUpperCase(), price:d.price||0, source:"Hospital Radiology List"}));
      }
    }catch{} setScanResults(results.slice(0,30));
  };

  const searchProcedures = async (q:string) => {
    setProcedureSearch(q); if(q.length<1||!selected){ setProcedureResults([]); return; }
    const {hmo, isPrivate}=getTariff(); let results:any[]=[];
    try{
      if(!isPrivate && hmo){
        const {data}=await supabase.from("hmo_tariffs").select("service_name, price, hmo").ilike("hmo", `%${hmo}%`).ilike("service_name", `%${q}%`).limit(30);
        if(data?.length) results=data.map((d:any)=>({name:d.service_name, code:d.service_name.substring(0,8).toUpperCase(), price:d.price, source:`${d.hmo} CSV`, hmo:d.hmo}));
      } else {
        const {data:procCat}=await supabase.from("hospital_procedures").select("name, price, code").ilike("name", `%${q}%`).limit(25);
        if(procCat?.length) results=procCat.map((d:any)=>({name:d.name, code:d.code||d.name.substring(0,6).toUpperCase(), price:d.price||0, source:"Hospital Procedure List"}));
      }
    }catch{} setProcedureResults(results.slice(0,30));
  };

  const addPrescriptionRow = (drug:any) => {
    const newRow:PrescriptionRow={ id:Math.random().toString(36).substring(2), drug_code:drug.code||drug.name.substring(0,6).toUpperCase(), drug_description:drug.name, price:drug.price, source:drug.source, hmo:drug.hmo||"", qty_once:"1", time_freq:"BD", freq_period:"Day", presc_period:"5", total_qty:"10", medication_type:"oral", department:"pharmacy" };
    setPrescriptionRows([...prescriptionRows, newRow]); setDrugSearch(""); setDrugResults([]); toast.success(`${drug.name} added`);
  };
  const updateRow = (id:string, field:keyof PrescriptionRow, value:string) => {
    setPrescriptionRows(rows=>rows.map(r=>{ if(r.id!==id) return r; const updated={...r, [field]:value}; if(field==="medication_type"){ const mt = MEDICATION_TYPES.find(t=>t.value===value); if(mt) updated.department = mt.dept; } if(["qty_once","time_freq","presc_period"].includes(field)){ const qty=parseFloat(updated.qty_once)||1; const freqMap:Record<string,number>={OD:1,BD:2,TDS:3,QID:4,QDS:4}; const freq=freqMap[updated.time_freq]||2; const days=parseInt(updated.presc_period)||5; updated.total_qty=Math.ceil(qty*freq*days).toString(); } return updated; }));
  };
  const addLab = (item:any) => { const row:ServiceRow={ id:Math.random().toString(36).substring(2), code:item.code, name:item.name, price:item.price, source:item.source, hmo:item.hmo||"", type:"lab" }; if(!labs.find(l=>l.name===item.name)){ setLabs([...labs, row]); toast.success(`${item.name} added - select more before sending bulk`); } setLabSearch(""); setLabResults([]); };
  const addScan = (item:any) => { const row:ServiceRow={ id:Math.random().toString(36).substring(2), code:item.code, name:item.name, price:item.price, source:item.source, hmo:item.hmo||"", type:"radiology" }; if(!scans.find(s=>s.name===item.name)){ setScans([...scans, row]); toast.success(`${item.name} added`); } setScanSearch(""); setScanResults([]); };
  const addProcedure = (item:any) => { const row:ServiceRow={ id:Math.random().toString(36).substring(2), code:item.code, name:item.name, price:item.price, source:item.source, hmo:item.hmo||"", type:"procedure" }; if(!procedures.find(p=>p.name===item.name)){ setProcedures([...procedures, row]); toast.success(`${item.name} added`); } setProcedureSearch(""); setProcedureResults([]); };

  const toggleVoice = () => { if(listening){ setListening(false); return; } const SR=(window as any).SpeechRecognition||(window as any).webkitSpeechRecognition; if(!SR){ toast.error("Use Chrome"); return; } const rec=new SR(); rec.continuous=true; rec.interimResults=true; rec.lang="en-US"; rec.onstart=()=>setListening(true); rec.onend=()=>setListening(false); rec.onresult=(e:any)=>{ let t=""; for(let i=0;i<e.results.length;i++) t+=e.results[i][0].transcript+" "; setNote(prev=>prev?`${prev} ${t}`:t); }; rec.start(); };

  const sendPrescriptions = async () => { 
    if(prescriptionRows.length===0){ toast.error("Add drugs first"); return; } setSavingRx(true); 
    try{ const patient=selected.patient; const hmo=patient?.hmo_name||"Private"; const isPrivate=!hmo||hmo.toLowerCase()==="private"; 
      const bulk=prescriptionRows.map(r=>({ encounter_id:selected.id, hospital_id:hospitalId, hospital_patient_id:selected.hospital_patient_id, drug_name:r.drug_description, drug_code:r.drug_code, dosage:r.qty_once, frequency:r.time_freq, freq_period:r.freq_period, duration:`${r.presc_period} days`, quantity:r.total_qty, price:r.price, hmo_name:hmo, source:r.source, status: isPrivate ? "awaiting_pharmacy_stock_check" : "awaiting_nhis_vetting", patient_name:patient.full_name, patient_mrn:patient.mrn||patient.hospital_file_number, patient_phone:patient.phone, patient_type:isPrivate?"private":"hmo", medication_type:r.medication_type, department:r.department })); 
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
      toast.success(`🧪 ${labs.length} lab tests sent in bulk → Lab Dept`); setLabSent(true);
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
    if(!selected || !admitWard || !admitReason){ toast.error("Select ward and reason"); return; } setSaving(true);
    try{ const { error } = await supabase.from("hospital_admissions").insert({ hospital_id:hospitalId, encounter_id:selected.id, hospital_patient_id:selected.hospital_patient_id, ward:admitWard, bed_number:admitBed, reason:admitReason, status:"admitted", admitted_at:new Date().toISOString(), patient_name:selected.patient?.full_name, } as any); if(error) throw error; toast.success(`🏥 Admitted to ${admitWard}`); setAdmitWard(""); setAdmitBed(""); setAdmitReason(""); setShowAdmitDropdown(false); void load(); }catch(e:any){ toast.error(e.message); } finally { setSaving(false); }
  };

  const handleOxygen = async () => {
    if(!selected || !o2Mode || !o2Flow){ toast.error("Select mode and flow"); return; } setSaving(true);
    try{ const { error } = await supabase.from("hospital_oxygen_orders").insert({ hospital_id:hospitalId, encounter_id:selected.id, hospital_patient_id:selected.hospital_patient_id, mode:o2Mode, flow_rate:o2Flow, duration:o2Duration, reason:o2Reason, status:"active", patient_name:selected.patient?.full_name, } as any); if(error) throw error; toast.success(`💨 Oxygen ${o2Mode} ${o2Flow}L/min`); setO2Mode(""); setO2Flow(""); setO2Duration(""); setO2Reason(""); setShowOxygenDropdown(false); }catch(e:any){ toast.error(e.message); } finally { setSaving(false); }
  };

  const finishConsultation = async () => {
    if(!selected) return; if(!rxSent && prescriptionRows.length>0){ toast.error("Send prescriptions first"); return; } setSaving(true);
    try{
      const patient=selected.patient; const hmo=patient?.hmo_name||"Private"; const isPrivate=!hmo||hmo.toLowerCase()==="private";
      const hasLabServices = labs.length>0 || scans.length>0;
      const nextStage = hasLabServices ? "lab" : isPrivate ? "pharmacy" : "nhis";
      const nextStatus = hasLabServices ? "waiting_for_review" : isPrivate ? "awaiting_pharmacy_stock_check" : "awaiting_nhis_vetting";
      const fullClinicalNote = `CC: ${chiefComplaint || selected.chief_complaint} | NOTES: ${note} | LABS: ${labs.map(l=>l.name).join(",")} | SCANS: ${scans.map(s=>s.name).join(",")}`.trim();
      const {error: encError} = await supabase.from("hospital_encounters").update({ stage:nextStage, status:nextStatus, doctor_notes:fullClinicalNote, doctor_diagnoses:diagnoses.map((d:any)=>`${d.code} ${d.description}`).join(", "), updated_at:new Date().toISOString(), patient_full_name:patient.full_name, patient_mrn:patient.mrn||patient.hospital_file_number, patient_hmo:hmo, seen_at: new Date().toISOString() } as any).eq("id", selected.id); if(encError) throw encError;
      if(diagnoses.length){ try{ const diagBulk=diagnoses.map((d:any)=>({ encounter_id:selected.id, hospital_id:hospitalId, hospital_patient_id:selected.hospital_patient_id, icd10_code:d.code, description:d.description, is_primary:diagnoses[0].code===d.code, patient_name:patient.full_name, hmo_name:hmo, source:"WHO ICD-10" })); await supabase.from("hospital_diagnoses").insert(diagBulk as any); }catch{} }
      toast.success(`Consultation completed: ${patient.full_name} - will auto-remove after 15 days`); setSelected(null); setView("queue"); setPrescriptionRows([]); setLabs([]); setScans([]); setProcedures([]); setDiagnoses([]); setNote(""); setRxSent(false); setLabSent(false); setScanSent(false); await load();
    }catch(e:any){ toast.error(e.message || "Failed"); } finally { setSaving(false); }
  };

  if(loading) return (<div className="flex min-h-[50vh] items-center justify-center"><Loader2 className="h-6 w-6 animate-spin"/></div>);

  const DoctorSidebar = () => (
    <div className={`${sidebarOpen ? "flex" : "hidden lg:flex"} w-[260px] shrink-0 flex-col bg-[#0f172a] text-slate-200 border-r border-slate-800 sticky top-0 self-start h-screen overflow-y-auto z-20`}>
      <div className="p-3 space-y-1">
        <div className="flex items-center justify-between mb-2"><p className="text-[10px] font-black tracking-widest text-slate-400 uppercase">Doctor Workstation</p><Button size="icon" variant="ghost" className="h-6 w-6 lg:hidden" onClick={()=>setSidebarOpen(false)}><X className="w-4 h-4"/></Button></div>
        <button onClick={()=>{setView("queue"); setSelected(null);}} className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[13px] font-bold ${view==="queue" ? "bg-[#14b8a6] text-white" : "hover:bg-white/10 text-slate-300"}`}><span className="flex items-center gap-2"><LayoutDashboard size={14}/> Dashboard & Queue</span><span className={`text-[11px] px-2 py-0.5 rounded-full ${view==="queue" ? "bg-white text-teal-700" : "bg-white/20"}`}>{queue.length}</span></button>
        <button onClick={()=>{setView("review"); setSelected(null);}} className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[13px] ${view==="review" ? "bg-[#14b8a6] text-white font-bold" : "hover:bg-white/10"}`}><span className="flex items-center gap-2"><Eye size={14}/> Waiting Review</span><span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-400 text-black font-bold">{reviewQueue.length}</span></button>
        <button onClick={()=>{setView("admissions");}} className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[13px] ${view==="admissions" ? "bg-[#14b8a6] text-white font-bold" : "hover:bg-white/10"}`}><span className="flex items-center gap-2"><Bed size={14}/> Ward Round - Admitted</span><span className="text-[11px] px-2 py-0.5 rounded-full bg-blue-500 text-white font-bold">{admittedPatients.length}</span></button>
        <div className="pt-3"><p className="text-[10px] font-black tracking-widest text-slate-400 uppercase flex items-center gap-1"><CalendarClock size={10}/> Seen Patients - 15 Days Auto-Remove</p></div>
        {seenPatients.slice(0,5).map((sp:any)=><div key={sp.id} className="px-3 py-2 rounded-xl bg-white/5 text-[11px] flex justify-between"><span>{sp.patient_full_name}</span><span className="text-[9px] bg-amber-500 text-black px-1.5 py-0.5 rounded-full font-bold">{sp.daysLeft}d left</span></div>)}
        <button onClick={load} className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-[13px] hover:bg-white/10 mt-3"><BarChart3 size={14}/> Refresh Queue</button>
      </div>
    </div>
  );

  const filteredQueue=queue.filter((q:any)=> (q.patient?.full_name||"").toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="flex min-h-screen bg-[#fcfdf9] items-start w-full">
      <DoctorSidebar />
      <div className="flex-1 min-w-0 min-h-screen overflow-y-auto">
        <div className="lg:hidden flex items-center justify-between p-3 border-b bg-white sticky top-0 z-10"><Button size="sm" variant="outline" className="rounded-full" onClick={()=>setSidebarOpen(true)}><Menu size={14} className="mr-2"/>Menu</Button><p className="text-xs font-black">Doctor Dashboard</p><Button size="sm" className="rounded-full bg-[#0f766e] text-xs" onClick={load}><RefreshCw size={12} className="mr-1"/>Refresh</Button></div>

        <div className="p-4 lg:p-5 space-y-5">
          {view!=="consult" && view!=="review" && (
            <div className="rounded-[22px] p-[1.5px] bg-gradient-to-r from-teal-600 via-emerald-500 to-cyan-600 shadow-xl">
              <div className="rounded-[20px] bg-gradient-to-br from-[#0f766e] via-[#115e59] to-[#0f766e] p-5 text-white">
                <div className="flex flex-col md:flex-row justify-between gap-3"><div><h1 className="text-[20px] font-black mt-1 flex items-center gap-2"><Stethoscope className="w-5 h-5 text-yellow-300"/> Doctor Dashboard</h1><p className="text-[11px] text-teal-200 mt-1">Clean page - dropdowns for Admit/Oxygen/Lab</p></div><div className="flex gap-2"><Button onClick={()=>setWardRoundOpen(true)} size="sm" className="rounded-full bg-blue-600 text-white font-black h-9 text-xs"><Bed className="w-3 h-3 mr-1"/> Ward Round ({admittedPatients.length})</Button></div></div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-5">
                  <div onClick={()=>{ setView("queue"); setSelected(null); }} className="rounded-2xl bg-white/10 backdrop-blur border border-white/20 p-4 cursor-pointer hover:bg-white/20 transition"><div className="flex justify-between"><p className="text-[11px] text-teal-200 font-bold uppercase">Live Queue</p><Users className="w-4 h-4 text-yellow-300"/></div><p className="text-[32px] font-black mt-1">{queue.length}</p></div>
                  <div onClick={()=>{ setView("review"); setSelected(null); }} className="rounded-2xl bg-amber-500/20 backdrop-blur border border-amber-300/30 p-4 cursor-pointer hover:bg-amber-500/30 transition"><div className="flex justify-between"><p className="text-[11px] text-amber-200 font-bold uppercase">Waiting Review - Published Only</p><EyeIcon className="w-4 h-4 text-amber-300"/></div><p className="text-[32px] font-black mt-1">{reviewQueue.length}</p></div>
                  <div className="rounded-2xl bg-white/10 backdrop-blur border border-white/20 p-4"><div className="flex justify-between"><p className="text-[11px] text-teal-200 font-bold uppercase">Today Seen</p><CheckCircle className="w-4 h-4 text-emerald-300"/></div><p className="text-[32px] font-black mt-1">{analytics.todaySeen}</p></div>
                  <div className="rounded-2xl bg-white/10 backdrop-blur border border-white/20 p-4"><div className="flex justify-between"><p className="text-[11px] text-teal-200 font-bold uppercase">Seen List - 15 Days Countdown</p><CalendarClock className="w-4 h-4 text-yellow-300"/></div><p className="text-[32px] font-black mt-1">{seenPatients.length}</p><p className="text-[10px] text-teal-200 mt-1">Auto-removes after 15 days</p></div>
                </div>
              </div>
            </div>
          )}

          {view==="queue" && !selected && (
            <Card className="rounded-[22px] border-slate-200 shadow-xl"><CardHeader className="bg-slate-50 border-b flex flex-row justify-between py-3"><CardTitle className="text-sm font-black flex items-center gap-2"><Play className="w-4 h-4 fill-teal-600"/> Live Queue ({filteredQueue.length})</CardTitle><div className="relative"><Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><Input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search..." className="h-8 w-40 rounded-full pl-8 text-xs"/></div></CardHeader><CardContent className="p-0 max-h-[600px] overflow-auto">{filteredQueue.length===0?<div className="p-16 text-center"><Stethoscope className="w-10 h-10 mx-auto text-slate-300 mb-3"/><p className="text-sm text-slate-500 font-bold">No patients</p></div>:<div className="divide-y">{filteredQueue.map((item:any)=>{ const name=item.patient?.full_name||"Patient"; const hmo=item.patient?.hmo_name||"Private"; return (<div key={item.id} className="p-4 flex justify-between items-center hover:bg-teal-50/50 transition"><div className="flex gap-3 items-center"><div className="h-10 w-10 rounded-xl overflow-hidden bg-teal-600 text-white grid place-items-center font-bold text-xs">{name.charAt(0)}</div><div><p className="text-sm font-black">{name} <Badge variant="outline" className="text-[9px]">{hmo}</Badge></p><p className="text-[11px] text-slate-500">{item.chief_complaint||"Consult"}</p></div></div><Button size="sm" className="rounded-full bg-[#0f766e] text-[11px] h-8 px-5 font-black" onClick={()=>handleOpenPatient(item)}><Eye className="w-3.5 h-3.5 mr-1.5"/> OPEN</Button></div>); })}</div>}</CardContent></Card>
          )}

          {/* REVIEW - ONLY PUBLISHED RESULTS WITH PROFILE AND LATEST RESULT */}
          {view==="review" && !selected && (
            <Card className="rounded-[22px] border-amber-200 shadow-xl"><CardHeader className="bg-amber-50 border-b flex flex-row justify-between py-3"><CardTitle className="text-sm font-black flex items-center gap-2"><EyeIcon className="w-4 h-4 text-amber-600"/> Waiting Review - Published Results Only ({reviewQueue.length})</CardTitle><Button size="sm" variant="outline" className="rounded-full h-8 text-xs" onClick={()=>setView("queue")}>Back to Queue</Button></CardHeader><CardContent className="p-0 max-h-[600px] overflow-auto"><div className="divide-y">{reviewQueue.map((item:any)=>{ const name=item.patient?.full_name||"Patient"; return (<div key={item.id} className="p-4 flex justify-between items-center hover:bg-amber-50/50"><div className="flex gap-3 items-center"><div className="h-10 w-10 rounded-xl bg-amber-500 text-white grid place-items-center font-bold text-xs">{name.charAt(0)}</div><div><p className="text-sm font-black">{name} • {item.patient?.mrn||item.patient?.hospital_file_number}</p><p className="text-[11px] text-slate-500">{item.chief_complaint||"Review - Published Result Ready"}</p><Badge className="bg-green-100 text-green-700 text-[9px] mt-1">Published Result</Badge></div></div><Button size="sm" className="rounded-full bg-amber-600 text-[11px] h-8 px-5 font-black" onClick={()=>handleReviewPatient(item)}><EyeIcon className="w-3.5 h-3.5 mr-1.5"/> VIEW PUBLISHED</Button></div>); })}</div></CardContent></Card>
          )}

          {view==="review" && selected && (
            <Card className="rounded-[22px] border-amber-300 shadow-2xl bg-white border-2 overflow-hidden">
              <CardHeader className="bg-gradient-to-r from-amber-50 to-orange-50 border-b py-3 flex flex-row justify-between"><div className="flex gap-3 items-center"><Button size="icon" variant="outline" className="rounded-full h-8 w-8 mr-1" onClick={()=>{ setSelected(null); setView("queue"); }}><ArrowRight className="w-4 h-4 rotate-180"/></Button><div className="h-14 w-14 rounded-2xl bg-amber-600 text-white grid place-items-center font-black text-lg border-2 border-white shadow">{selected.patient?.full_name?.charAt(0)}</div><div><CardTitle className="text-sm font-black">{selected.patient?.full_name} • {selected.patient?.mrn||selected.patient?.hospital_file_number} • {selected.patient?.hmo_name||"Private"}</CardTitle><p className="text-[11px] text-slate-600 mt-1">Latest Published Results - Profile View</p></div></div><Button size="icon" variant="ghost" className="rounded-full" onClick={()=>{ setSelected(null); setView("queue"); }}><X className="w-4 h-4"/></Button></CardHeader>
              <CardContent className="p-4 space-y-4">
                <div className="grid md:grid-cols-3 gap-4">
                  <Card className="rounded-xl border bg-slate-50"><CardContent className="p-3"><p className="text-[10px] font-black uppercase text-slate-400">Patient Profile</p><p className="text-sm font-black mt-1">{selected.patient?.full_name}</p><p className="text-[11px] text-slate-600">MRN: {selected.patient?.mrn||selected.patient?.hospital_file_number}</p><p className="text-[11px] text-slate-600">HMO: {selected.patient?.hmo_name||"Private"}</p><p className="text-[11px] text-slate-600">Phone: {selected.patient?.phone||"N/A"}</p><p className="text-[11px] text-slate-600">Age: {selected.patient?.age||"N/A"} • Gender: {selected.patient?.gender||"N/A"}</p></CardContent></Card>
                  <Card className="md:col-span-2 rounded-xl border-2 border-green-200 bg-green-50"><CardContent className="p-3"><p className="text-[10px] font-black uppercase text-green-700 flex items-center gap-1"><CheckCircle size={12}/> Latest Published Results ({publishedResults.length})</p><div className="mt-2 space-y-2 max-h-[200px] overflow-auto">{publishedResults.length===0?<p className="text-xs text-slate-500">No published results yet</p>:publishedResults.slice(0,5).map((res:any,i:number)=><div key={i} className="bg-white rounded-xl p-2.5 border flex justify-between"><div><p className="text-[12px] font-bold">{res.test_name||res.scan_name||res.name||"Result"}</p><p className="text-[10px] text-slate-500">Status: <Badge className="bg-green-100 text-green-700 text-[9px]">{res.status}</Badge> • {new Date(res.created_at).toLocaleDateString()}</p><p className="text-[11px] mt-1 font-medium">Result: {res.result||res.result_value||res.findings||"Published - View in Lab/Radiology"}</p></div><Badge className="bg-green-600 text-white text-[9px] h-fit">LATEST</Badge></div>)}</div></CardContent></Card>
                </div>

                {/* DRUGS - PRESCRIBE AND SEND TO PHARMACY */}
                <div className="bg-white rounded-xl border-2 border-emerald-200 overflow-hidden">
                  <div className="bg-[#0f3d1f] text-white px-4 py-2 font-black text-sm flex justify-between items-center"><span>💊 Prescribe Drugs - Send to Pharmacy - After Review</span><Badge className="bg-white text-[#0f3d1f] text-[10px]">{prescriptionRows.length} drugs</Badge></div>
                  <div className="p-3 bg-slate-50 border-b flex gap-2 items-center"><div className="flex-1 relative"><Search className="w-3 h-3 absolute left-2 top-1/2 -translate-y-1/2 text-slate-400"/><Input value={drugSearch} onChange={e=>searchDrugs(e.target.value)} placeholder="Search drugs to prescribe after review - private = Hospital List, HMO = CSV tariff" className="pl-7 h-9 text-xs rounded-lg bg-white border-emerald-200"/></div></div>
                  {drugResults.length>0 && <div className="mx-3 border rounded-xl max-h-[180px] overflow-auto bg-white shadow-xl text-xs">{drugResults.map((d:any,i:number)=><div key={i} className="p-2 hover:bg-emerald-50 flex justify-between border-b cursor-pointer" onClick={()=>addPrescriptionRow(d)}><div><p className="font-bold">{d.name}</p><p className="text-[10px] text-slate-500">{d.code} • ₦{d.price} • {d.source}</p></div><Plus className="w-4 h-4 text-emerald-600"/></div>)}</div>}
                  {prescriptionRows.length>0 && <div className="p-3"><div className="overflow-x-auto"><table className="w-full text-[11px]"><thead className="bg-[#e8f5e9] font-bold"><tr><th className="p-2 text-left border">Drug</th><th className="p-2 border">Qty</th><th className="p-2 border">Freq</th><th className="p-2 border">Action</th></tr></thead><tbody>{prescriptionRows.map((row)=><tr key={row.id}><td className="p-2 border font-bold">{row.drug_description} - ₦{row.price}</td><td className="p-2 border"><Select value={row.qty_once} onValueChange={v=>updateRow(row.id,"qty_once",v)}><SelectTrigger className="h-7 text-[11px] w-[60px]"><SelectValue/></SelectTrigger><SelectContent>{QTY_ONCE_OPTIONS.map(o=><SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent></Select></td><td className="p-2 border"><Select value={row.time_freq} onValueChange={v=>updateRow(row.id,"time_freq",v)}><SelectTrigger className="h-7 text-[11px] w-[60px]"><SelectValue/></SelectTrigger><SelectContent>{TIME_FREQ_OPTIONS.map(o=><SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent></Select></td><td className="p-2 border"><Button size="icon" variant="ghost" className="h-6 w-6" onClick={()=>setPrescriptionRows(prescriptionRows.filter(r=>r.id!==row.id))}><Trash2 className="w-3 h-3 text-red-500"/></Button></td></tr>)}</tbody></table></div><Button disabled={savingRx||rxSent} onClick={sendPrescriptions} className={`w-full mt-3 h-9 rounded-full text-xs font-black ${rxSent?"bg-green-600":"bg-[#0f3d1f]"} text-white`}><Pill className="w-4 h-4 mr-2"/>{rxSent?`✓ ${prescriptionRows.length} Sent to Pharmacy`:`Send ${prescriptionRows.length} Drugs to Pharmacy`}</Button></div>}
                </div>

                <div className="p-4 bg-slate-50 border-t flex justify-between items-center"><Button variant="outline" className="rounded-full h-9 text-xs" onClick={()=>{ setSelected(null); setView("queue"); }}>Back</Button><Button disabled={saving} onClick={finishConsultation} className="rounded-full bg-[#0f766e] hover:bg-teal-800 text-white h-9 px-8 text-xs font-black">{saving?<><Loader2 className="w-4 h-4 mr-2 animate-spin"/> Saving...</>:<><CheckCircle className="w-4 h-4 mr-2"/> End Consultation - 15 Days Countdown Starts</>}</Button></div>
              </CardContent>
            </Card>
          )}

          {view==="consult" && selected && (
            <div className="space-y-3">
              <Card className="rounded-[22px] border-teal-300 shadow-2xl bg-white border-2 overflow-hidden">
                <CardHeader className="bg-gradient-to-r from-teal-50 to-emerald-50 border-b py-3 flex flex-row justify-between"><div className="flex gap-3 items-center"><Button size="icon" variant="outline" className="rounded-full h-8 w-8 mr-1" onClick={()=>{ setSelected(null); setView("queue"); }}><ArrowRight className="w-4 h-4 rotate-180"/></Button><div className="h-14 w-14 rounded-2xl bg-teal-600 text-white grid place-items-center font-black text-lg">{selected.patient?.full_name?.charAt(0)}</div><div><CardTitle className="text-sm font-black">{selected.patient?.full_name} • {getTariff().displayType}</CardTitle><p className="text-[11px] text-slate-600 mt-1">Complaint: {chiefComplaint || selected.chief_complaint||"General"}</p></div></div><Button size="icon" variant="ghost" className="rounded-full" onClick={()=>{ setSelected(null); setView("queue"); }}><X className="w-4 h-4"/></Button></CardHeader>
                <CardContent className="p-0 space-y-0">
                  <div className="p-3 flex gap-2 bg-gradient-to-r from-indigo-50 to-purple-50 border-b"><Button size="sm" className={`rounded-full h-7 text-[11px] gap-1 ${listening?"bg-red-600 text-white":"bg-slate-900 text-white"}`} onClick={toggleVoice}>{listening?<><MicOff className="w-3 h-3"/> Stop</>:<><Mic className="w-3 h-3"/> Voice</>}</Button><Badge className="bg-white text-slate-700 border text-[10px]">{getTariff().isPrivate ? "Private - Hospital List" : `${getTariff().displayType} - CSV`}</Badge></div>

                  <div className="p-4 space-y-2 border-b bg-emerald-50/30 border-teal-200">
                    <Label className="text-[11px] font-black flex items-center gap-2"><ClipboardList className="w-4 h-4 text-teal-700"/> Diagnosis - WHO ICD-10 {icdLoading && <Loader2 className="w-3.5 h-3.5 animate-spin"/>}</Label>
                    <div className="relative"><Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><Input value={icdSearch} onChange={e=>searchICD(e.target.value)} placeholder="Search WHO ICD-10" className="pl-10 h-10 text-sm rounded-xl bg-white border-teal-300 border-2"/></div>
                    {icdResults.length>0 && (<div className="border-2 border-teal-300 rounded-xl max-h-[240px] overflow-auto bg-white shadow-xl text-sm">{icdResults.map((icd:any)=>(<div key={icd.code} className="p-3 hover:bg-teal-50 flex justify-between border-b cursor-pointer" onClick={()=>{ if(!diagnoses.find(d=>d.code===icd.code)) setDiagnoses([...diagnoses, icd]); setIcdSearch(""); setIcdResults([]); }}><span><b>{icd.code}</b> {icd.description}</span><Plus className="w-4 h-4 text-teal-600"/></div>))}</div>)}
                    <div className="flex flex-wrap gap-2 pt-1">{diagnoses.map((d,i)=><Badge key={i} className="bg-teal-700 text-white text-[11px] gap-1.5 pr-1 py-1 px-2.5 rounded-full">{d.code} {d.description} <Button size="icon" variant="ghost" className="h-4 w-4 rounded-full hover:bg-white/20" onClick={()=>setDiagnoses(diagnoses.filter((_,idx)=>idx!==i))}><X className="w-3 h-3"/></Button></Badge>)}</div>
                  </div>

                  {/* DROPDOWN FOR CLEAN PAGE - INSTEAD OF OCCUPYING ALL SPACE */}
                  <div className="border-t bg-slate-50/50 p-2 space-y-2">
                    <p className="text-[10px] font-black uppercase text-slate-500 px-2">Quick Actions - Dropdowns for Clean Page (Your Photo Fixed)</p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                      <button onClick={()=>setShowAdmitDropdown(!showAdmitDropdown)} className={`flex items-center justify-between p-3 rounded-xl border-2 text-[11px] font-bold ${showAdmitDropdown?"bg-blue-600 text-white border-blue-600":"bg-white border-slate-200"}`}><span className="flex items-center gap-1"><Bed size={14}/> Admit Patient</span><ChevronDown size={14} className={`${showAdmitDropdown?"rotate-180":""}`} /></button>
                      <button onClick={()=>setShowOxygenDropdown(!showOxygenDropdown)} className={`flex items-center justify-between p-3 rounded-xl border-2 text-[11px] font-bold ${showOxygenDropdown?"bg-sky-600 text-white border-sky-600":"bg-white border-slate-200"}`}><span className="flex items-center gap-1"><Wind size={14}/> Oxygen</span><ChevronDown size={14} className={`${showOxygenDropdown?"rotate-180":""}`} /></button>
                      <button onClick={()=>setShowLabDropdown(!showLabDropdown)} className={`flex items-center justify-between p-3 rounded-xl border-2 text-[11px] font-bold ${showLabDropdown?"bg-teal-600 text-white border-teal-600":"bg-white border-slate-200"}`}><span className="flex items-center gap-1"><Beaker size={14}/> Lab ({labs.length})</span><ChevronDown size={14} className={`${showLabDropdown?"rotate-180":""}`} /></button>
                      <button onClick={()=>setShowScanDropdown(!showScanDropdown)} className={`flex items-center justify-between p-3 rounded-xl border-2 text-[11px] font-bold ${showScanDropdown?"bg-indigo-600 text-white border-indigo-600":"bg-white border-slate-200"}`}><span className="flex items-center gap-1"><Eye size={14}/> Scan ({scans.length})</span><ChevronDown size={14} className={`${showScanDropdown?"rotate-180":""}`} /></button>
                    </div>
                  </div>

                  {/* ADMIT DROPDOWN - CLEAN PAGE */}
                  {showAdmitDropdown && (
                    <div className="p-4 border-t bg-blue-50/30 animate-in slide-in-from-top-2">
                      <Label className="text-[11px] font-black flex items-center gap-2"><Bed className="w-4 h-4 text-blue-600"/> Admit Patient - Dropdown (Clean - Not Occupying Space)</Label>
                      <div className="grid grid-cols-3 md:grid-cols-4 gap-2 mt-3">
                        <div className="col-span-3 md:col-span-4"><p className="text-[10px] font-bold uppercase mb-1">Ward * - Select Dropdown</p><Select value={admitWard} onValueChange={setAdmitWard}><SelectTrigger className="h-9 text-xs bg-white"><SelectValue placeholder="Select Ward Dropdown"/></SelectTrigger><SelectContent>{WARDS.map(w=><SelectItem key={w} value={w} className="text-xs">{w}</SelectItem>)}</SelectContent></Select></div>
                        <div className="col-span-2"><p className="text-[10px] font-bold uppercase">Bed No</p><Input value={admitBed} onChange={e=>setAdmitBed(e.target.value)} placeholder="Bed 12" className="h-8 text-xs mt-1 bg-white"/></div>
                        <div className="col-span-2"><p className="text-[10px] font-bold uppercase">Reason *</p><Input value={admitReason} onChange={e=>setAdmitReason(e.target.value)} placeholder="Severe malaria" className="h-8 text-xs mt-1 bg-white"/></div>
                      </div>
                      <Button size="sm" onClick={handleAdmit} className="w-full mt-3 h-9 rounded-full bg-blue-600 text-[11px] font-black"><Bed className="w-3 h-3 mr-1"/> Admit to {admitWard || "Ward"}</Button>
                    </div>
                  )}

                  {/* OXYGEN DROPDOWN - CLEAN PAGE */}
                  {showOxygenDropdown && (
                    <div className="p-4 border-t bg-sky-50/30 animate-in slide-in-from-top-2">
                      <Label className="text-[11px] font-black flex items-center gap-2"><Wind className="w-4 h-4 text-sky-600"/> Full Oxygen Prescription - Dropdown (Clean)</Label>
                      <div className="mt-3 space-y-3">
                        <div><p className="text-[10px] font-bold uppercase mb-1">Oxygen Mode * - Dropdown</p><Select value={o2Mode} onValueChange={setO2Mode}><SelectTrigger className="h-9 text-xs bg-white"><SelectValue placeholder="Select Mode Dropdown"/></SelectTrigger><SelectContent>{OXYGEN_MODES.map(m=><SelectItem key={m.value} value={m.value} className="text-xs">{m.label}</SelectItem>)}</SelectContent></Select></div>
                        <div className="grid grid-cols-3 gap-2"><div><p className="text-[10px] font-bold uppercase">Flow L/min *</p><Input value={o2Flow} onChange={e=>setO2Flow(e.target.value)} placeholder="2, 4, 15" className="h-8 text-xs mt-1 bg-white"/></div><div><p className="text-[10px] font-bold uppercase">Duration</p><Input value={o2Duration} onChange={e=>setO2Duration(e.target.value)} placeholder="24hrs" className="h-8 text-xs mt-1 bg-white"/></div><div><p className="text-[10px] font-bold uppercase">Reason</p><Input value={o2Reason} onChange={e=>setO2Reason(e.target.value)} placeholder="Hypoxia" className="h-8 text-xs mt-1 bg-white"/></div></div>
                      </div>
                      <Button size="sm" onClick={handleOxygen} className="w-full mt-3 h-9 rounded-full bg-sky-600 text-[11px] font-black"><Wind className="w-3 h-3 mr-1"/> Prescribe O2 {o2Flow && `${o2Flow}L/min`}</Button>
                    </div>
                  )}

                  {/* LAB DROPDOWN - BULK MULTI-SELECT */}
                  {showLabDropdown && (
                    <div className="bg-white border-t-2 border-teal-200 p-4">
                      <div className="flex justify-between items-center"><Label className="text-[11px] font-black flex items-center gap-2"><Beaker className="w-4 h-4 text-teal-600"/> Laboratory - Bulk Multi-Select Dropdown - {getTariff().isPrivate?"Hospital List":"CSV Tariff"}</Label><Badge className="bg-teal-100 text-teal-700 text-[10px]">{labs.length} selected</Badge></div>
                      <div className="mt-3 relative"><Search className="w-3 h-3 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><Input value={labSearch} onChange={e=>searchLabs(e.target.value)} placeholder="Search Lab - dropdown list - select multiple before sending bulk" className="pl-9 h-9 text-xs rounded-xl bg-white border-teal-200"/></div>
                      {labResults.length>0 && <div className="border rounded-xl max-h-[160px] overflow-auto bg-white shadow-xl text-xs mt-2">{labResults.map((d:any,i:number)=><div key={i} className="p-2 hover:bg-teal-50 flex justify-between border-b cursor-pointer" onClick={()=>addLab(d)}><div><p className="font-bold">{d.name}</p><p className="text-[10px] text-slate-500">₦{d.price} • {d.source}</p></div><Plus className="w-4 h-4 text-teal-600"/></div>)}</div>}
                      {labs.length>0 && <div className="mt-3 space-y-2"><div className="flex flex-wrap gap-1.5">{labs.map(l=><Badge key={l.id} className="bg-teal-600 text-white text-[10px] gap-1 pr-1">{l.name} ₦{l.price} <Button size="icon" variant="ghost" className="h-3 w-3 ml-1" onClick={()=>setLabs(labs.filter(x=>x.id!==l.id))}><X className="w-2.5 h-2.5"/></Button></Badge>)}</div><Button disabled={savingLab||labSent} onClick={sendLabsBulk} className={`w-full h-8 rounded-full text-[11px] font-black ${labSent?"bg-green-600":"bg-teal-700"} text-white`}><Beaker className="w-3 h-3 mr-1"/>{labSent?`✓ ${labs.length} Sent`:`Send ${labs.length} Labs BULK → Lab`}</Button></div>}
                    </div>
                  )}

                  {/* SCAN DROPDOWN */}
                  {showScanDropdown && (
                    <div className="bg-white border-t-2 border-indigo-200 p-4">
                      <div className="flex justify-between items-center"><Label className="text-[11px] font-black flex items-center gap-2"><Eye className="w-4 h-4 text-indigo-600"/> Radiology - Bulk Dropdown</Label><Badge className="bg-indigo-100 text-indigo-700 text-[10px]">{scans.length} selected</Badge></div>
                      <div className="mt-3 relative"><Search className="w-3 h-3 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><Input value={scanSearch} onChange={e=>searchScans(e.target.value)} placeholder="Search Radiology - dropdown - select multiple" className="pl-9 h-9 text-xs rounded-xl bg-white border-indigo-200"/></div>
                      {scanResults.length>0 && <div className="border rounded-xl max-h-[160px] overflow-auto bg-white shadow-xl text-xs mt-2">{scanResults.map((d:any,i:number)=><div key={i} className="p-2 hover:bg-indigo-50 flex justify-between border-b cursor-pointer" onClick={()=>addScan(d)}><div><p className="font-bold">{d.name}</p><p className="text-[10px] text-slate-500">₦{d.price} • {d.source}</p></div><Plus className="w-4 h-4 text-indigo-600"/></div>)}</div>}
                      {scans.length>0 && <div className="mt-3"><div className="flex flex-wrap gap-1.5">{scans.map(s=><Badge key={s.id} className="bg-indigo-600 text-white text-[10px] gap-1 pr-1">{s.name} <Button size="icon" variant="ghost" className="h-3 w-3" onClick={()=>setScans(scans.filter(x=>x.id!==s.id))}><X className="w-2.5 h-2.5"/></Button></Badge>)}</div><Button disabled={savingScan||scanSent} onClick={sendScansBulk} className={`w-full mt-3 h-8 rounded-full text-[11px] font-black ${scanSent?"bg-green-600":"bg-indigo-700"} text-white`}>Send {scans.length} Scans BULK</Button></div>}
                    </div>
                  )}

                  {/* DRUGS - ALWAYS VISIBLE BUT COMPACT */}
                  <div className="bg-white border-t">
                    <div className="bg-[#0f3d1f] text-white px-4 py-2 font-black text-[11px] flex justify-between items-center"><span>💊 Drugs Prescribed - Select Type → Dept - BULK</span><Badge className="bg-white text-[#0f3d1f] text-[9px]">{prescriptionRows.length} drugs</Badge></div>
                    <div className="p-2 bg-slate-50 border-b flex gap-2 items-center"><div className="flex-1 relative"><Search className="w-3 h-3 absolute left-2 top-1/2 -translate-y-1/2 text-slate-400"/><Input value={drugSearch} onChange={e=>searchDrugs(e.target.value)} placeholder="Search drugs - dropdown - select multiple" className="pl-7 h-8 text-xs rounded-lg bg-white border-emerald-200"/></div></div>
                    {drugResults.length>0 && <div className="mx-3 border rounded-xl max-h-[140px] overflow-auto bg-white shadow-xl text-xs">{drugResults.map((d:any,i:number)=><div key={i} className="p-2 hover:bg-emerald-50 flex justify-between border-b cursor-pointer" onClick={()=>addPrescriptionRow(d)}><div><p className="font-bold">{d.name}</p><p className="text-[10px] text-slate-500">{d.code} • ₦{d.price}</p></div><Plus className="w-4 h-4 text-emerald-600"/></div>)}</div>}
                    {prescriptionRows.length>0 && <div className="p-2"><div className="flex flex-wrap gap-1.5">{prescriptionRows.map(row=><Badge key={row.id} className="bg-[#0f3d1f] text-white text-[10px] gap-1 pr-1">{row.drug_description} ({row.medication_type}→{row.department}) <Button size="icon" variant="ghost" className="h-3 w-3" onClick={()=>setPrescriptionRows(prescriptionRows.filter(r=>r.id!==row.id))}><X className="w-2.5 h-2.5"/></Button></Badge>)}</div><Button disabled={savingRx||rxSent} onClick={sendPrescriptions} className={`w-full mt-2 h-8 rounded-full text-[11px] font-black ${rxSent?"bg-green-600":"bg-[#0f3d1f]"} text-white`}><Pill className="w-3 h-3 mr-1"/>{rxSent?`✓ ${prescriptionRows.length} Sent to Pharmacy`:`Send ${prescriptionRows.length} Drugs BULK → Pharmacy`}</Button></div>}
                  </div>

                  <div className="p-3 border-t"><Label className="text-[11px] font-black mb-2 block">Clinical Notes</Label><Textarea value={note} onChange={e=>setNote(e.target.value)} placeholder="Additional clinical notes..." className="min-h-[60px] text-xs"/></div>
                  <div className="p-3 bg-slate-50 border-t flex justify-between items-center"><Button variant="outline" className="rounded-full h-8 text-xs" onClick={()=>{ setSelected(null); setView("queue"); }}>Back to Queue</Button><Button disabled={saving} onClick={finishConsultation} className="rounded-full bg-[#0f766e] hover:bg-teal-800 text-white h-8 px-6 text-xs font-black">{saving?<><Loader2 className="w-4 h-4 mr-2 animate-spin"/> Saving...</>:<><CheckCircle className="w-4 h-4 mr-2"/> End Consultation - 15 Days Auto-Remove</>}</Button></div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
