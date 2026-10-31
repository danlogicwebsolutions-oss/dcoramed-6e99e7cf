// @ts-nocheck
import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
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
import { Loader2, Stethoscope, FileText, Activity, Clock, Building2, RefreshCw, Search, Play, Eye, Pill, FlaskConical, Scan, Plus, Trash2, X, Mic, MicOff, Brain, PackageCheck, ClipboardList, ImageIcon, ClipboardCheck, Droplets, Syringe, Bed, History, Calendar, Heart, Baby, User, Phone, AlertTriangle, ArrowRight, LogOut, TrendingUp, Users, BarChart3, PieChart, Timer, CheckCircle, Award, LayoutDashboard, List, EyeIcon, Menu, ChevronDown, Beaker, HeartPulse, Receipt } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export const Route = createFileRoute("/_authenticated/hospital-doctor-dashboard")({ component: DoctorBeautifulDashboard });

type PrescriptionRow = { id:string; drug_code:string; drug_description:string; price:number; source:string; hmo:string; qty_once:string; time_freq:string; freq_period:string; presc_period:string; total_qty:string; remarks:string; };

const TIME_FREQ_OPTIONS=["OD","BD","TDS","QID","QDS","PRN","STAT","Nocte","Mane"];
const FREQ_PERIOD_OPTIONS=["Hour","Day","Week"];
const PRESC_PERIOD_OPTIONS=["1","3","5","7","10","14","21","30","60","90"];
const QTY_ONCE_OPTIONS=["0.5","1","2","1 tab","2 tabs","5ml","10ml"];

function DoctorBeautifulDashboard() {
  const ctx = useHospital();
  const hospitalId = ctx.hospital?.id;
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [queue, setQueue] = useState<any[]>([]);
  const [reviewQueue, setReviewQueue] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<any>(null);
  const [view, setView] = useState<"queue" | "consult" | "review">("queue");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [serviceDropdown, setServiceDropdown] = useState(false);
  
  const [note, setNote] = useState(""); const [saving, setSaving]=useState(false); const [savingRx, setSavingRx]=useState(false);
  const [icdSearch, setIcdSearch]=useState(""); const [icdResults, setIcdResults]=useState<any[]>([]); const [diagnoses, setDiagnoses]=useState<any[]>([]);
  const [diagCatalogSearch, setDiagCatalogSearch]=useState(""); const [diagCatalogResults, setDiagCatalogResults]=useState<any[]>([]);
  const [drugSearch, setDrugSearch]=useState(""); const [drugResults, setDrugResults]=useState<any[]>([]); const [prescriptionRows, setPrescriptionRows]=useState<PrescriptionRow[]>([]);
  const [labSearch, setLabSearch]=useState(""); const [labResults, setLabResults]=useState<any[]>([]); const [labs, setLabs]=useState<any[]>([]);
  const [scanSearch, setScanSearch]=useState(""); const [scanResults, setScanResults]=useState<any[]>([]); const [scans, setScans]=useState<any[]>([]);
  const [procedureSearch, setProcedureSearch]=useState(""); const [procedureResults, setProcedureResults]=useState<any[]>([]); const [procedures, setProcedures]=useState<any[]>([]);
  const [listening, setListening]=useState(false); const [aiLoading, setAiLoading]=useState(false);
  const [rxSent, setRxSent]=useState(false);
  const [fullProfile, setFullProfile]=useState<any>(null); const [historyOpen, setHistoryOpen]=useState(false); const [historyType, setHistoryType]=useState("all"); const [historyData, setHistoryData]=useState<any[]>([]);
  const [analytics, setAnalytics]=useState({queue:0, todaySeen:0, totalSeen:0, diagnoses:0, prescriptions:0, labs:0, scans:0, procedures:0, privateQueue:0, hmoQueue:0, nhisQueue:0, avgWait:0, topDiagnosis:"-", review:0});
  const [icdLoading, setIcdLoading]=useState(false);

  // Clinical Table States
  const [chiefComplaint, setChiefComplaint]=useState("");
  const [duration, setDuration]=useState("");
  const [severity, setSeverity]=useState("Moderate");
  const [onset, setOnset]=useState("Acute");
  const [symptoms, setSymptoms]=useState<string[]>([]);
  const [historyText, setHistoryText]=useState("");
  const [examText, setExamText]=useState("");
  const [addDiagText, setAddDiagText]=useState("");
  const [planText, setPlanText]=useState("");
  const [followupText, setFollowupText]=useState("");

  const toggleSymptom = (s:string) => {
    setSymptoms(prev => prev.includes(s) ? prev.filter(x=>x!==s) : [...prev, s]);
  };

  const load = useCallback(async () => {
    if (!hospitalId) { setLoading(false); return; }
    setLoading(true);
    try {
      const today = new Date().toISOString().slice(0,10);
      const { data: encounters } = await supabase.from("hospital_encounters").select("id, hospital_patient_id, stage, status, chief_complaint, created_at").eq("hospital_id", hospitalId).eq("stage", "doctor").neq("status", "completed").order("created_at", {ascending:true}).limit(100);
      let enriched:any[]=[];
      if(encounters?.length){
        const patientIds=[...new Set(encounters.map((e:any)=>e.hospital_patient_id))].filter(Boolean);
        const encIds=encounters.map((e:any)=>e.id);
        const [patientsRes, vitalsRes]=await Promise.all([
          supabase.from("hospital_patients").select("*").in("id", patientIds),
          supabase.from("hospital_vitals").select("*").in("encounter_id", encIds).order("created_at", {ascending:false}),
        ]);
        const byPatient=new Map((patientsRes.data||[]).map((p:any)=>[p.id,p]));
        const byEnc=new Map(); (vitalsRes.data||[]).forEach((v:any)=>{ if(!byEnc.has(v.encounter_id)) byEnc.set(v.encounter_id,[]); byEnc.get(v.encounter_id).push(v); });
        enriched=encounters.map((e:any)=>({ ...e, patient: byPatient.get(e.hospital_patient_id), vital: (byEnc.get(e.id)||[])[0]||null }));
      }
      setQueue(enriched);

      // Load Waiting for Review (lab / scan / procedure pending results)
      try{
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
        const [todayEncounters, allDoctorEncounters, diagnosesCount, prescriptionsCount, labsCount] = await Promise.all([
          supabase.from("hospital_encounters").select("id", {count:"exact"}).eq("hospital_id", hospitalId).gte("created_at", today+"T00:00:00").lte("created_at", today+"T23:59:59"),
          supabase.from("hospital_encounters").select("id", {count:"exact"}).eq("hospital_id", hospitalId).eq("stage", "doctor").eq("status", "completed"),
          supabase.from("hospital_diagnoses").select("id", {count:"exact"}).eq("hospital_id", hospitalId).gte("created_at", today+"T00:00:00"),
          supabase.from("hospital_prescriptions").select("id", {count:"exact"}).eq("hospital_id", hospitalId).gte("created_at", today+"T00:00:00"),
          supabase.from("hospital_diagnostic_orders").select("id, order_type", {count:"exact"}).eq("hospital_id", hospitalId).gte("created_at", today+"T00:00:00"),
        ]);
        const privateQueue = enriched.filter((e:any)=> !e.patient?.hmo_name || e.patient.hmo_name.toLowerCase()==="private").length;
        const nhisQueue = enriched.filter((e:any)=> e.patient?.hmo_name?.toLowerCase().includes("nhis")).length;
        const hmoQueue = enriched.length - privateQueue - nhisQueue;
        const labsToday = (labsCount.data as any)?.filter((x:any)=> x.order_type==="lab").length || 0;
        const scansToday = (labsCount.data as any)?.filter((x:any)=> x.order_type==="scan").length || 0;
        const procToday = (labsCount.data as any)?.filter((x:any)=> x.order_type==="procedure").length || 0;
        let topDiag="-";
        try{
          const {data:diagData}=await supabase.from("hospital_diagnoses").select("description").eq("hospital_id", hospitalId).gte("created_at", today+"T00:00:00").limit(50);
          if(diagData?.length){
            const counts:Record<string,number>={};
            diagData.forEach((d:any)=>{ const key=d.description||"Unknown"; counts[key]=(counts[key]||0)+1; });
            topDiag=Object.entries(counts).sort((a,b)=>b[1]-a[1])[0]?.[0]?.substring(0,20) || "-";
          }
        }catch{}
        setAnalytics({
          queue: enriched.length,
          todaySeen: todayEncounters.count||0,
          totalSeen: allDoctorEncounters.count||0,
          diagnoses: diagnosesCount.count||0,
          prescriptions: prescriptionsCount.count||0,
          labs: labsToday,
          scans: scansToday,
          procedures: procToday,
          privateQueue,
          hmoQueue,
          nhisQueue,
          avgWait: enriched.length>0 ? Math.round(enriched.reduce((acc:any, e:any)=> acc + (Date.now() - new Date(e.created_at).getTime())/60000, 0)/enriched.length) : 0,
          topDiagnosis: topDiag,
          review: reviewQueue.length
        });
      }catch(e){ console.error("analytics error", e); }
    } catch(e:any){ toast.error(e.message); } finally { setLoading(false); }
  }, [hospitalId, reviewQueue.length]);
  useEffect(()=>{ void load(); }, [load]);

  const getTariff = () => { 
    const hmo=(selected?.patient?.hmo_name?.trim()||""); 
    const isPrivate=!hmo || hmo.toLowerCase()==="private" || hmo==="" || selected?.patient?.patient_type==="private"; 
    const isNHIS = hmo.toLowerCase().includes("nhis");
    return { hmo, isPrivate, isNHIS, displayType: isPrivate ? "Private" : hmo.replace(/\(Admin\)/gi,"").replace(/HMO Tariff CSV/gi,"").replace(/Tariff CSV/gi,"").trim() || "HMO" }; 
  };

  const handleOpenPatient = async (item:any) => {
    setSelected(item);
    setView("consult");
    setRxSent(false); 
    setPrescriptionRows([]); setLabs([]); setScans([]); setProcedures([]); setDiagnoses([]); setNote("");
    setChiefComplaint(item.chief_complaint||""); setDuration(""); setSymptoms([]); setHistoryText(""); setExamText(""); setAddDiagText(""); setPlanText(""); setFollowupText("");
    await loadFullProfile(item.patient);
    window.scrollTo({top:0, behavior:"smooth"});
  };

  const handleBackToQueue = () => {
    setSelected(null);
    setView("queue");
    load();
  };

  const loadFullProfile = async (patient:any) => {
    try{
      const pid=patient.id;
      const [patientFull, vitals, encounters, pres, labs, notes, admissions] = await Promise.all([
        supabase.from("hospital_patients").select("*").eq("id", pid).single().then(r=>r.data||patient).catch(()=>patient),
        supabase.from("hospital_vitals").select("*").eq("hospital_patient_id", pid).order("created_at", {ascending:false}).limit(20).then(r=>r.data||[]).catch(()=>[]),
        supabase.from("hospital_encounters").select("*").eq("hospital_patient_id", pid).order("created_at", {ascending:false}).limit(50).then(r=>r.data||[]).catch(()=>[]),
        supabase.from("hospital_prescriptions").select("*").eq("hospital_patient_id", pid).order("created_at", {ascending:false}).limit(50).then(r=>r.data||[]).catch(()=>[]),
        supabase.from("hospital_diagnostic_orders").select("*").eq("hospital_patient_id", pid).order("created_at", {ascending:false}).limit(50).then(r=>r.data||[]).catch(()=>[]),
        supabase.from("hospital_clinical_notes").select("*").eq("hospital_patient_id", pid).order("created_at", {ascending:false}).limit(100).then(r=>r.data||[]).catch(()=>[]),
        supabase.from("hospital_admissions").select("*").eq("hospital_patient_id", pid).order("created_at", {ascending:false}).limit(20).then(r=>r.data||[]).catch(()=>[]),
      ]);
      setFullProfile({patient: patientFull, vitals, encounters, prescriptions: pres, labs, notes, admissions});
    }catch{}
  };
  const openHistory = async (type:string) => {
    if(!fullProfile) return; setHistoryType(type);
    let data:any[]=[];
    if(type==="all") data=[...fullProfile.encounters.map((e:any)=>({date:e.created_at, title:`${e.stage} ${e.status}`, note:e.chief_complaint||e.doctor_notes||e.doctor_diagnoses, type:"encounter"})), ...fullProfile.notes.map((n:any)=>({date:n.created_at, title:n.title||n.category, note:n.note||n.content, type:n.category})), ...fullProfile.prescriptions.map((p:any)=>({date:p.created_at, title:p.drug_name, note:`${p.dosage} ${p.frequency} Qty ${p.quantity} ₦${p.price}`, type:"prescription"})), ...fullProfile.labs.map((l:any)=>({date:l.created_at, title:l.test_name, note:`${l.order_type} ₦${l.price}`, type:l.order_type})), ...fullProfile.vitals.map((v:any)=>({date:v.created_at, title:`Vitals BP ${v.systolic_bp}/${v.diastolic_bp}`, note:`Temp ${v.temperature_c} Pulse ${v.pulse_bpm}`, type:"vitals"}))];
    else if(type==="vitals") data=fullProfile.vitals.map((v:any)=>({date:v.created_at, title:`Vitals`, note:`BP ${v.systolic_bp}/${v.diastolic_bp} Temp ${v.temperature_c} Pulse ${v.pulse_bpm}`, type:"vitals"}));
    else if(type==="prescription") data=fullProfile.prescriptions.map((p:any)=>({date:p.created_at, title:p.drug_name, note:`${p.dosage} ${p.frequency} Qty ${p.quantity} ₦${p.price}`, type:"prescription"}));
    else if(type==="lab") data=fullProfile.labs.filter((l:any)=>l.order_type==="lab").map((l:any)=>({date:l.created_at, title:l.test_name, note:`Lab ₦${l.price}`, type:"lab"}));
    else if(type==="radiology") data=fullProfile.labs.filter((l:any)=>l.order_type==="scan").map((l:any)=>({date:l.created_at, title:l.test_name, note:`Scan ₦${l.price}`, type:"radiology"}));
    else if(type==="procedure") data=fullProfile.labs.filter((l:any)=>l.order_type==="procedure").map((l:any)=>({date:l.created_at, title:l.test_name, note:`Procedure ₦${l.price}`, type:"procedure"}));
    else if(type==="nurse_note") data=fullProfile.notes.map((n:any)=>({date:n.created_at, title:n.title||"Nurse Note", note:n.note||n.content, type:"nurse_note"}));
    else data=fullProfile.notes.filter((n:any)=>n.category===type).map((n:any)=>({date:n.created_at, title:n.title||type, note:n.note||n.content, type}));
    data.sort((a,b)=> new Date(b.date).getTime() - new Date(a.date).getTime()); setHistoryData(data); setHistoryOpen(true);
  };

  const searchICD = async (q:string) => { 
    setIcdSearch(q); 
    if(q.length<1){ setIcdResults([]); return; }
    setIcdLoading(true);
    let results:any[]=[];
    try{
      const { data, error } = await supabase.functions.invoke('who-icd-search', { body: { query: q, limit: 30 } });
      if(!error && data?.results?.length){
        results=[...results, ...data.results.map((d:any)=>({ code: d.code || d.id?.split('/').pop(), description: d.title || d.description || d.label || "", source: "WHO ICD-10" }))];
      }
    }catch(e){}
    if(results.length===0){
      try{
        const {data}=await supabase.from("icd10_codes").select("code, description").or(`code.ilike.%${q}%,description.ilike.%${q}%`).limit(30);
        if(data?.length) results=[...results, ...data.map((d:any)=>({code:d.code, description:d.description, source:"WHO ICD-10"}))];
      }catch{}
    }
    if(results.length===0){
      const common=[ {code:"B54", description:"Malaria"}, {code:"I10", description:"Essential hypertension"}, {code:"E11", description:"Type 2 diabetes mellitus"}, {code:"J06", description:"Acute upper respiratory infection"}, {code:"R50", description:"Fever"}, {code:"A09", description:"Diarrhea and gastroenteritis"}, {code:"J18", description:"Pneumonia"}, {code:"N39", description:"Urinary tract infection"}, {code:"K29", description:"Gastritis"}, {code:"M54", description:"Back pain"}, {code:"R51", description:"Headache"}, ].filter(x=> x.code.toLowerCase().includes(q.toLowerCase()) || x.description.toLowerCase().includes(q.toLowerCase()));
      results=[...results, ...common.map(c=>({...c, source:"WHO ICD-10"}))];
    }
    const unique = Array.from(new Map(results.map((r:any)=>[r.code, r])).values());
    setIcdResults(unique.slice(0,30));
    setIcdLoading(false);
  };

  const searchDiagCatalog = async (q:string) => { 
    setDiagCatalogSearch(q); 
    if(q.length<1){ setDiagCatalogResults([]); return; }
    let results:any[]=[];
    try{
      const { data, error } = await supabase.functions.invoke('who-icd-search', { body: { query: q, limit: 30 } });
      if(!error && data?.results?.length){ results=data.results.map((d:any)=>({ code: d.code || d.id?.split('/').pop(), description: d.title || d.description || "", source: "WHO ICD-10" })); }
    }catch{}
    if(results.length===0){
      try{ const {data}=await supabase.from("icd10_codes").select("code, description").or(`code.ilike.%${q}%,description.ilike.%${q}%`).limit(30); if(data?.length) results=data.map((d:any)=>({code:d.code, description:d.description, source:"WHO ICD-10"})); }catch{}
    }
    setDiagCatalogResults(results.slice(0,30));
  };

  const searchDrugs = async (q:string) => { setDrugSearch(q); if(q.length<1||!selected){ setDrugResults([]); return; } const {hmo, isPrivate, displayType}=getTariff(); let results:any[]=[]; try{ if(!isPrivate && hmo){ const {data}=await supabase.from("hmo_tariffs").select("service_name, price, hmo, service_type").ilike("hmo", `%${hmo}%`).ilike("service_name", `%${q}%`).limit(30); if(data?.length) results=data.map((d:any)=>({name:d.service_name, code:d.service_name.substring(0,8).toUpperCase(), price:d.price, source:`${d.hmo}`, hmo:d.hmo})); if(results.length===0){ const {data:globalTariff}=await supabase.from("hmo_tariffs").select("service_name, price, hmo").ilike("service_name", `%${q}%`).limit(20); if(globalTariff?.length) results=globalTariff.map((d:any)=>({name:d.service_name, code:d.service_name.substring(0,8).toUpperCase(), price:d.price, source:`${d.hmo}`, hmo:d.hmo})); } } else { try{ const {data:cat}=await supabase.from("hospital_drug_catalog").select("name, selling_price, price, code").ilike("name", `%${q}%`).limit(25); if(cat?.length) results=cat.map((d:any)=>({name:d.name, code:d.code||d.name.substring(0,6).toUpperCase(), price:d.selling_price||d.price, source:"Hospital Formulary"})); }catch{} if(results.length===0){ try{ const {data:cat2}=await supabase.from("hospital_drug_catalog").select("name, selling_price, price, code").eq("hospital_id", hospitalId).ilike("name", `%${q}%`).limit(25); if(cat2?.length) results=cat2.map((d:any)=>({name:d.name, code:d.code||d.name.substring(0,6).toUpperCase(), price:d.selling_price||d.price, source:"Hospital Formulary"})); }catch{} } if(results.length===0){ try{ const {data:stock}=await supabase.from("hospital_pharmacy_stock").select("drug_name, selling_price, price, quantity_available, drug_code").ilike("drug_name", `%${q}%`).limit(25); if(stock?.length) results=stock.map((d:any)=>({name:d.drug_name, code:d.drug_code||d.drug_name.substring(0,6).toUpperCase(), price:d.selling_price||d.price, source:`Stock - ${d.quantity_available} available`})); }catch{} } } }catch(e){ console.error(e); } if(results.length===0){ try{ const {data:priceList}=await supabase.from("hospital_price_list").select("service_name, price").ilike("service_name", `%${q}%`).limit(10); if(priceList?.length) results=priceList.map((d:any)=>({name:d.service_name, code:d.service_name.substring(0,6).toUpperCase(), price:d.price, source:`${displayType}`})); }catch{} } setDrugResults(results.slice(0,30)); };
  const searchLabs = async (q:string) => { setLabSearch(q); if(q.length<1||!selected){ setLabResults([]); return; } const {hmo, isPrivate}=getTariff(); let results:any[]=[]; try{ if(!isPrivate && hmo){ const {data}=await supabase.from("hmo_tariffs").select("service_name, price, hmo").ilike("hmo", `%${hmo}%`).ilike("service_name", `%${q}%`).limit(25); if(data?.length) results=data.map((d:any)=>({name:d.service_name, price:d.price, source:`${d.hmo}`})); } else { const {data}=await supabase.from("hospital_lab_catalog").select("name, price, code").ilike("name", `%${q}%`).limit(25); if(data?.length) results=data.map((d:any)=>({name:d.name, price:d.price, code:d.code, source:"Hospital Lab"})); } }catch{} if(results.length===0){ try{ const {data:fallback}=await supabase.from("hmo_tariffs").select("service_name, price, hmo").ilike("service_name", `%${q}%`).limit(10); if(fallback?.length) results=fallback.map((d:any)=>({name:d.service_name, price:d.price, source:`${d.hmo}`})); }catch{} } setLabResults(results); };
  const searchScans = async (q:string) => { setScanSearch(q); if(q.length<1||!selected){ setScanResults([]); return; } const {hmo, isPrivate}=getTariff(); let results:any[]=[]; try{ if(!isPrivate && hmo){ const {data}=await supabase.from("hmo_tariffs").select("service_name, price, hmo").ilike("hmo", `%${hmo}%`).ilike("service_name", `%${q}%`).limit(25); if(data?.length) results=data.map((d:any)=>({name:d.service_name, price:d.price, source:`${d.hmo}`})); } else { const {data}=await supabase.from("hospital_scan_catalog").select("name, price, code").ilike("name", `%${q}%`).limit(25); if(data?.length) results=data.map((d:any)=>({name:d.name, price:d.price, code:d.code, source:"Hospital Radiology"})); else { const {data:img}=await supabase.from("hospital_imaging_catalog").select("name, price").ilike("name", `%${q}%`).limit(20); if(img?.length) results=img.map((d:any)=>({name:d.name, price:d.price, source:"Imaging"})); } } }catch{} if(results.length===0){ try{ const {data:fallback}=await supabase.from("hmo_tariffs").select("service_name, price, hmo").ilike("service_name", `%${q}%`).limit(10); if(fallback?.length) results=fallback.map((d:any)=>({name:d.service_name, price:d.price, source:`${d.hmo}`})); }catch{} } setScanResults(results); };
  const searchProcedures = async (q:string) => { setProcedureSearch(q); if(q.length<1||!selected){ setProcedureResults([]); return; } const {hmo, isPrivate}=getTariff(); let results:any[]=[]; try{ if(!isPrivate && hmo){ const {data}=await supabase.from("hmo_tariffs").select("service_name, price, hmo, service_type").ilike("hmo", `%${hmo}%`).ilike("service_name", `%${q}%`).limit(25); if(data?.length) results=data.map((d:any)=>({name:d.service_name, price:d.price, source:`${d.hmo}`})); } else { const {data}=await supabase.from("hospital_procedure_catalog").select("name, price, code").ilike("name", `%${q}%`).limit(25); if(data?.length) results=data.map((d:any)=>({name:d.name, price:d.price, code:d.code, source:"Hospital Procedures"})); } }catch{} if(results.length===0){ try{ const {data:fallback}=await supabase.from("hmo_tariffs").select("service_name, price, hmo").ilike("service_name", `%${q}%`).limit(10); if(fallback?.length) results=fallback.map((d:any)=>({name:d.service_name, price:d.price, source:`${d.hmo}`})); }catch{} } setProcedureResults(results); };

  const addPrescriptionRow = (drug:any) => { const newRow:PrescriptionRow={ id:Math.random().toString(36).substring(2), drug_code:drug.code||drug.name.substring(0,6).toUpperCase(), drug_description:drug.name, price:drug.price, source:drug.source, hmo:drug.hmo||"", qty_once:"1", time_freq:"BD", freq_period:"Day", presc_period:"5", total_qty:"10", remarks:"" }; setPrescriptionRows([...prescriptionRows, newRow]); setDrugSearch(""); setDrugResults([]); toast.success(`${drug.name} added`); };
  const updateRow = (id:string, field:keyof PrescriptionRow, value:string) => { setPrescriptionRows(rows=>rows.map(r=>{ if(r.id!==id) return r; const updated={...r, [field]:value}; if(["qty_once","time_freq","presc_period"].includes(field)){ const qty=parseFloat(updated.qty_once)||1; const freqMap:Record<string,number>={OD:1,BD:2,TDS:3,QID:4,QDS:4}; const freq=freqMap[updated.time_freq]||2; const days=parseInt(updated.presc_period)||5; updated.total_qty=Math.ceil(qty*freq*days).toString(); } return updated; })); };
  const toggleVoice = () => { if(listening){ setListening(false); return; } const SR=(window as any).SpeechRecognition||(window as any).webkitSpeechRecognition; if(!SR){ toast.error("Use Chrome"); return; } const rec=new SR(); rec.continuous=true; rec.interimResults=true; rec.lang="en-US"; rec.onstart=()=>setListening(true); rec.onend=()=>setListening(false); rec.onresult=(e:any)=>{ let t=""; for(let i=0;i<e.results.length;i++) t+=e.results[i][0].transcript+" "; setNote(prev=>prev?`${prev} ${t}`:t); }; rec.start(); };
  const runAiSuggest = async () => { if(!selected) return; setAiLoading(true); try{ const c=(selected.chief_complaint||"").toLowerCase(); if(c.includes("fever")){ setDiagnoses([{code:"B54", description:"Malaria", source:"WHO ICD-10"}]); await searchDrugs("artemether"); } toast.success("AI suggestions added"); } finally { setAiLoading(false); } };
  const checkStock = async () => { if(prescriptionRows.length===0) return true; try{ for(const row of prescriptionRows){ const {data}=await supabase.from("hospital_pharmacy_stock").select("drug_name, quantity_available").ilike("drug_name", `%${row.drug_description.split(" ")[0]}%`).limit(1); if(data?.[0] && Number(data[0].quantity_available) < Number(row.total_qty)){ toast.error(`NOT AVAILABLE: ${row.drug_description} - Need ${row.total_qty}, Available ${data[0].quantity_available}`, {duration:6000}); return false; } } return true; }catch{ return true; } };
  const sendPrescriptionsToPharmacy = async () => { if(prescriptionRows.length===0){ toast.error("Add drugs first"); return; } setSavingRx(true); try{ const ok=await checkStock(); if(!ok){ setSavingRx(false); return; } const patient=selected.patient; const hmo=patient?.hmo_name||"Private"; const isPrivate=!hmo||hmo.toLowerCase()==="private"; const bulk=prescriptionRows.map(r=>({ encounter_id:selected.id, hospital_id:hospitalId, hospital_patient_id:selected.hospital_patient_id, drug_name:r.drug_description, drug_code:r.drug_code, dosage:r.qty_once, frequency:r.time_freq, freq_period:r.freq_period, duration:`${r.presc_period} days`, quantity:r.total_qty, price:r.price, hmo_name:hmo, source:r.source, status: isPrivate ? "awaiting_pharmacy_stock_check" : "awaiting_nhis_vetting", patient_name:patient.full_name, patient_mrn:patient.mrn||patient.hospital_file_number, patient_phone:patient.phone, patient_type:isPrivate?"private":"hmo", qty_taken_once:r.qty_once, time_freq:r.time_freq, presc_period:r.presc_period, total_quantity:r.total_qty, remarks:r.remarks })); const {error}=await supabase.from("hospital_prescriptions").insert(bulk as any); if(error) throw error; toast.success(`✅ ${prescriptionRows.length} drugs sent to ${isPrivate ? "Pharmacy" : "HMO Desk"}`); setRxSent(true); }catch(e:any){ toast.error(e.message); } finally { setSavingRx(false); } };

  const finishConsultation = async () => {
    if(!selected) return; 
    if(!rxSent && prescriptionRows.length>0){ toast.error("Send prescriptions first"); return; } 
    if(diagnoses.length===0 && !note.trim() && !chiefComplaint.trim()){ toast.error("Add diagnosis or notes"); return; } 
    setSaving(true);
    try{
      const patient=selected.patient; 
      const hmo=patient?.hmo_name||"Private"; 
      const isPrivate=!hmo||hmo.toLowerCase()==="private"; 
      const hasLabServices = labs.length>0 || scans.length>0 || procedures.length>0;
      const nextStage = hasLabServices ? "lab" : isPrivate ? "pharmacy" : "nhis";
      const nextStatus = hasLabServices ? "waiting_for_review" : isPrivate ? "awaiting_pharmacy_stock_check" : "awaiting_nhis_vetting";
      const fullClinicalNote = `CC: ${chiefComplaint || selected.chief_complaint} | DUR: ${duration} | ONSET: ${onset} | SEV: ${severity} | SYMPT: ${symptoms.join(", ")} | HX: ${historyText} | EXAM: ${examText} | ADD_DX: ${addDiagText} | PLAN: ${planText} | FU: ${followupText} | NOTES: ${note}`.trim();
      
      const {error: encError} = await supabase.from("hospital_encounters").update({ 
        stage:nextStage, status:nextStatus, doctor_notes: fullClinicalNote, 
        doctor_diagnoses: diagnoses.map((d:any)=>`${d.code} ${d.description}`).join(", ") + (addDiagText ? ` | Add: ${addDiagText}` : ""), 
        updated_at:new Date().toISOString(), patient_full_name:patient.full_name, patient_mrn:patient.mrn||patient.hospital_file_number, patient_hmo:hmo 
      }).eq("id", selected.id);
      if(encError) throw encError;

      if(diagnoses.length){
        try{
          const diagBulk=diagnoses.map((d:any)=>({ encounter_id:selected.id, hospital_id:hospitalId, hospital_patient_id:selected.hospital_patient_id, icd10_code:d.code, description:d.description, is_primary:diagnoses[0].code===d.code, patient_name:patient.full_name, hmo_name:hmo, source:"WHO ICD-10" }));
          await supabase.from("hospital_diagnoses").insert(diagBulk as any);
        }catch{}
      }
      try{
        await supabase.from("hospital_clinical_notes").insert({ encounter_id: selected.id, hospital_id:hospitalId, hospital_patient_id:selected.hospital_patient_id, category: "doctor_assessment", title: "Clinical Assessment", note: fullClinicalNote, chief_complaint: chiefComplaint, history: historyText, examination: examText, additional_diagnosis: addDiagText, plan: planText, symptoms: symptoms.join(", "), duration: duration, severity: severity } as any);
      }catch{}

      if(labs.length||scans.length||procedures.length){
        try{
          const all=[...labs.map((l:any)=>({...l, order_type:"lab"})), ...scans.map((s:any)=>({...s, order_type:"scan"})), ...procedures.map((p:any)=>({...p, order_type:"procedure"}))];
          const bulk=all.map((o:any)=>({ encounter_id:selected.id, hospital_id:hospitalId, hospital_patient_id:selected.hospital_patient_id, test_name:o.name, order_type:o.order_type, price:o.price, hmo_name:hmo, source:o.source, status: hasLabServices ? "pending_result" : isPrivate?"pending":"awaiting_nhis_vetting", patient_name:patient.full_name, patient_mrn:patient.mrn||patient.hospital_file_number }));
          await supabase.from("hospital_diagnostic_orders").insert(bulk as any);
        }catch{}
      }

      toast.success(hasLabServices ? `Sent for ${labs.length+scans.length+procedures.length} services - Waiting for review` : `Consultation completed: ${patient.full_name}`);
      // BACK TO QUEUE VIEW
      setSelected(null);
      setView("queue");
      setFullProfile(null); setPrescriptionRows([]); setLabs([]); setScans([]); setProcedures([]); setDiagnoses([]); setNote(""); setChiefComplaint(""); setDuration(""); setSymptoms([]); setHistoryText(""); setExamText(""); setAddDiagText(""); setPlanText(""); setFollowupText(""); setRxSent(false);
      await load();
    }catch(e:any){ console.error(e); toast.error(e.message || "Failed to finish consultation"); } finally { setSaving(false); }
  };

  if(loading) return (<HospitalPortalShell ctx={ctx} title="Doctor Work Station" allowed={["hospital_admin","doctor"]}><div className="flex min-h-[50vh] items-center justify-center"><Loader2 className="h-6 w-6 animate-spin"/></div></HospitalPortalShell>);
  const filteredQueue=queue.filter((q:any)=> (q.patient?.full_name||"").toLowerCase().includes(search.toLowerCase()));
  const filteredReview=reviewQueue.filter((q:any)=> (q.patient?.full_name||"").toLowerCase().includes(search.toLowerCase()));

  // ===== SIDEBAR COMPONENT =====
  const DoctorSidebar = () => (
    <div className={`fixed inset-y-0 left-0 z-40 w-64 bg-slate-900 text-white transform transition-transform duration-300 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0 lg:static lg:w-60 flex flex-col`}>
      <div className="p-4 border-b border-slate-700 flex justify-between items-center">
        <div className="flex items-center gap-2"><Stethoscope className="w-5 h-5 text-teal-400"/><span className="font-black text-sm">Doctor Portal</span></div>
        <Button size="icon" variant="ghost" className="lg:hidden h-6 w-6" onClick={()=>setSidebarOpen(false)}><X className="w-4 h-4"/></Button>
      </div>
      <div className="flex-1 overflow-auto p-3 space-y-1">
        <button onClick={()=>{ setView("queue"); setSelected(null); setSidebarOpen(false); }} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold ${view==="queue" && !selected ? "bg-teal-600 text-white" : "text-slate-300 hover:bg-slate-800"}`}><LayoutDashboard className="w-4 h-4"/> Dashboard & Queue <Badge className="ml-auto bg-white text-slate-900 text-[9px]">{analytics.queue}</Badge></button>
        <button onClick={()=>{ setView("review"); setSelected(null); setSidebarOpen(false); load(); }} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold ${view==="review" ? "bg-amber-600 text-white" : "text-slate-300 hover:bg-slate-800"}`}><EyeIcon className="w-4 h-4"/> Waiting Review <Badge className="ml-auto bg-amber-400 text-slate-900 text-[9px]">{reviewQueue.length}</Badge></button>
        <button onClick={()=>{ setView("queue"); setSidebarOpen(false); }} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs text-slate-300 hover:bg-slate-800"><CheckCircle className="w-4 h-4"/> My Consultations <Badge className="ml-auto bg-slate-700 text-[9px]">{analytics.todaySeen}</Badge></button>
        
        <div className="pt-3 mt-3 border-t border-slate-700">
          <button onClick={()=>setServiceDropdown(!serviceDropdown)} className="w-full flex items-center justify-between px-3 py-2 text-[11px] font-black uppercase tracking-wider text-slate-400 hover:text-white"><span className="flex items-center gap-2"><Building2 className="w-4 h-4"/> Services</span><ChevronDown className={`w-3 h-3 transition ${serviceDropdown ? "rotate-180" : ""}`}/></button>
          {serviceDropdown && (
            <div className="mt-1 space-y-1 pl-2">
              <button onClick={()=>navigate({to:"/hospital-diagnostics" as any})} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-slate-300 hover:bg-slate-800"><Beaker className="w-3.5 h-3.5"/> Lab Orders</button>
              <button onClick={()=>navigate({to:"/hospital-diagnostics" as any, search:{type:"scan"} as any})} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-slate-300 hover:bg-slate-800"><Scan className="w-3.5 h-3.5"/> Radiology</button>
              <button onClick={()=>navigate({to:"/hospital-pharmacy" as any})} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-slate-300 hover:bg-slate-800"><Pill className="w-3.5 h-3.5"/> Pharmacy</button>
              <button onClick={()=>navigate({to:"/hospital-boarding" as any})} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-slate-300 hover:bg-slate-800"><Bed className="w-3.5 h-3.5"/> Wards / Admissions</button>
              <button onClick={()=>navigate({to:"/hospital-billing-dashboard" as any})} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-slate-300 hover:bg-slate-800"><Receipt className="w-3.5 h-3.5"/> Billing</button>
            </div>
          )}
        </div>

        <div className="pt-3 mt-3 border-t border-slate-700 space-y-1">
          <button onClick={()=>setHistoryOpen(true)} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-slate-300 hover:bg-slate-800"><History className="w-3.5 h-3.5"/> Patient History</button>
          <button onClick={()=>load()} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-slate-300 hover:bg-slate-800"><RefreshCw className="w-3.5 h-3.5"/> Refresh Queue</button>
        </div>
      </div>
      <div className="p-3 border-t border-slate-700"><div className="bg-slate-800 rounded-xl p-3"><p className="text-[11px] font-bold">Doctor On Duty</p><p className="text-[10px] text-slate-400 mt-1">{ctx.hospital?.name || "Hospital"}</p><p className="text-[10px] text-teal-400 mt-1">{queue.length} in queue • {reviewQueue.length} review</p></div></div>
    </div>
  );

  return (
    <HospitalPortalShell ctx={ctx} title="Doctor Dashboard" description="Clinical consultations and patient care" allowed={["hospital_admin","hospital_it","doctor","hospital_doctor"]}>
      <div className="flex -m-4 lg:-m-6 min-h-[85vh]">
        <DoctorSidebar />
        <div className="flex-1 bg-[#fcfdf9] min-w-0">
          {/* Mobile top bar */}
          <div className="lg:hidden flex items-center justify-between p-3 bg-white border-b sticky top-0 z-20">
            <Button size="icon" variant="ghost" onClick={()=>setSidebarOpen(true)}><Menu className="w-5 h-5"/></Button>
            <span className="font-black text-sm flex items-center gap-2"><Stethoscope className="w-4 h-4 text-teal-600"/> Doctor</span>
            <Badge className="bg-teal-600 text-white text-[10px]">{view==="queue" ? `${analytics.queue} queue` : view==="review" ? `${reviewQueue.length} review` : "Consult"}</Badge>
          </div>

          <div className="p-4 lg:p-5 space-y-5">
            {/* ANALYTICS - CLICKABLE */}
            {view!=="consult" && (
              <div className="rounded-[22px] p-[1.5px] bg-gradient-to-r from-teal-600 via-emerald-500 to-cyan-600 shadow-xl">
                <div className="rounded-[20px] bg-gradient-to-br from-[#0f766e] via-[#115e59] to-[#0f766e] p-5 text-white">
                  <div className="flex flex-col md:flex-row justify-between gap-3">
                    <div><div className="text-teal-200 text-[11px] font-black uppercase flex items-center gap-2"><BarChart3 className="w-4 h-4"/> Doctor Analytics - Click to Filter</div><h1 className="text-[20px] font-black mt-1 flex items-center gap-2"><Stethoscope className="w-5 h-5 text-yellow-300"/> {view==="review" ? "Waiting for Review" : "Doctor Dashboard"}</h1><p className="text-teal-100 text-[11px] mt-1">Click cards to navigate • Queue and review management</p></div>
                    <Button onClick={load} size="sm" className="rounded-full bg-white text-teal-800 font-black h-9 text-xs"><RefreshCw className="w-3 h-3 mr-1"/> Refresh</Button>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-5">
                    <div onClick={()=>{ setView("queue"); setSelected(null); }} className="rounded-2xl bg-white/10 backdrop-blur border border-white/20 p-4 cursor-pointer hover:bg-white/20 transition hover:scale-[1.02]"><div className="flex justify-between"><p className="text-[11px] text-teal-200 font-bold uppercase">Live Queue</p><Users className="w-4 h-4 text-yellow-300"/></div><p className="text-[32px] font-black mt-1">{analytics.queue}</p><p className="text-[11px] text-teal-100 mt-1">Click to view queue • Private {analytics.privateQueue}</p></div>
                    <div onClick={()=>{ setView("review"); setSelected(null); }} className="rounded-2xl bg-amber-500/20 backdrop-blur border border-amber-300/30 p-4 cursor-pointer hover:bg-amber-500/30 transition hover:scale-[1.02]"><div className="flex justify-between"><p className="text-[11px] text-amber-200 font-bold uppercase">Waiting Review</p><EyeIcon className="w-4 h-4 text-amber-300"/></div><p className="text-[32px] font-black mt-1">{reviewQueue.length}</p><p className="text-[11px] text-amber-100 mt-1">Click to review • Labs & Scans</p></div>
                    <div onClick={()=>setView("queue")} className="rounded-2xl bg-white/10 backdrop-blur border border-white/20 p-4 cursor-pointer hover:bg-white/20 transition"><div className="flex justify-between"><p className="text-[11px] text-teal-200 font-bold uppercase">Today Seen</p><CheckCircle className="w-4 h-4 text-emerald-300"/></div><p className="text-[32px] font-black mt-1">{analytics.todaySeen}</p><p className="text-[11px] text-teal-100 mt-1">Total {analytics.totalSeen} • Avg {analytics.avgWait}m</p></div>
                    <div className="rounded-2xl bg-white/10 backdrop-blur border border-white/20 p-4"><div className="flex justify-between"><p className="text-[11px] text-teal-200 font-bold uppercase">Diagnoses Today</p><ClipboardList className="w-4 h-4 text-cyan-300"/></div><p className="text-[32px] font-black mt-1">{analytics.diagnoses}</p><p className="text-[11px] text-teal-100 mt-1">Top: {analytics.topDiagnosis}</p></div>
                  </div>
                </div>
              </div>
            )}

            {/* QUEUE VIEW - ONLY QUEUE LIST */}
            {view==="queue" && !selected && (
              <Card id="queue-top" className="rounded-[22px] border-slate-200 shadow-xl">
                <CardHeader className="bg-slate-50 border-b flex flex-row justify-between py-3"><CardTitle className="text-sm font-black flex items-center gap-2"><Play className="w-4 h-4 fill-teal-600"/> Live Queue ({filteredQueue.length}) - Click OPEN to consult</CardTitle><div className="relative"><Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><Input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search..." className="h-8 w-40 rounded-full pl-8 text-xs"/></div></CardHeader>
                <CardContent className="p-0 max-h-[600px] overflow-auto">
                  {filteredQueue.length===0?<div className="p-16 text-center"><Stethoscope className="w-10 h-10 mx-auto text-slate-300 mb-3"/><p className="text-sm text-slate-500 font-bold">No patients in queue</p><p className="text-xs text-slate-400 mt-1">Waiting for new consultations</p><Button size="sm" className="mt-4 rounded-full" onClick={load}><RefreshCw className="w-3 h-3 mr-1"/> Refresh</Button></div>:<div className="divide-y">{filteredQueue.map((item:any)=>{ const name=item.patient?.full_name||"Patient"; const hmo=item.patient?.hmo_name||"Private"; return (<div key={item.id} className="p-4 flex justify-between items-center hover:bg-teal-50/50 transition"><div className="flex gap-3 items-center"><div className="h-10 w-10 rounded-xl overflow-hidden bg-teal-600 text-white grid place-items-center font-bold text-xs">{item.patient?.photo_url ? <img src={item.patient.photo_url} className="h-10 w-10 object-cover"/> : name.charAt(0)}</div><div><p className="text-sm font-black flex items-center gap-2">{name} <Badge variant="outline" className="text-[9px]">{item.patient?.mrn||item.patient?.hospital_file_number} • {hmo}</Badge></p><p className="text-[11px] text-slate-500 mt-0.5">{item.chief_complaint||"Consult"} • Blood {item.patient?.blood_group||"—"} • {new Date(item.created_at).toLocaleTimeString()}</p></div></div><Button size="sm" className="rounded-full bg-[#0f766e] hover:bg-teal-800 text-[11px] h-8 px-5 font-black" onClick={()=>handleOpenPatient(item)}><Eye className="w-3.5 h-3.5 mr-1.5"/> OPEN</Button></div>); })}</div>}
                </CardContent>
              </Card>
            )}

            {/* REVIEW VIEW - WAITING FOR REVIEW LIST */}
            {view==="review" && !selected && (
              <Card className="rounded-[22px] border-amber-200 shadow-xl">
                <CardHeader className="bg-amber-50 border-b flex flex-row justify-between py-3"><CardTitle className="text-sm font-black flex items-center gap-2"><EyeIcon className="w-4 h-4 text-amber-600"/> Waiting for Review ({filteredReview.length}) - Labs & Scans Results</CardTitle><div className="flex gap-2"><div className="relative"><Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><Input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search..." className="h-8 w-40 rounded-full pl-8 text-xs"/></div><Button size="sm" variant="outline" className="rounded-full h-8 text-xs" onClick={()=>setView("queue")}>Back to Queue</Button></div></CardHeader>
                <CardContent className="p-0 max-h-[600px] overflow-auto">
                  {filteredReview.length===0?<div className="p-16 text-center"><Beaker className="w-10 h-10 mx-auto text-amber-300 mb-3"/><p className="text-sm text-slate-600 font-bold">No patients waiting for review</p><p className="text-xs text-slate-400 mt-1">Lab and imaging results will appear here</p></div>:<div className="divide-y">{filteredReview.map((item:any)=>{ const name=item.patient?.full_name||"Patient"; const hmo=item.patient?.hmo_name||"Private"; return (<div key={item.id} className="p-4 flex justify-between items-center hover:bg-amber-50/50 transition"><div className="flex gap-3 items-center"><div className="h-10 w-10 rounded-xl bg-amber-500 text-white grid place-items-center font-bold text-xs">{name.charAt(0)}</div><div><p className="text-sm font-black flex items-center gap-2">{name} <Badge className="bg-amber-100 text-amber-800 border-amber-200 text-[9px]">Waiting Review</Badge><Badge variant="outline" className="text-[9px]">{hmo}</Badge></p><p className="text-[11px] text-slate-500 mt-0.5">{item.chief_complaint||"Review lab results"} • {new Date(item.created_at).toLocaleDateString()} {new Date(item.created_at).toLocaleTimeString()}</p></div></div><Button size="sm" className="rounded-full bg-amber-600 hover:bg-amber-700 text-[11px] h-8 px-5 font-black" onClick={()=>handleOpenPatient(item)}><EyeIcon className="w-3.5 h-3.5 mr-1.5"/> REVIEW</Button></div>); })}</div>}
                </CardContent>
              </Card>
            )}

            {/* CONSULT VIEW - ONLY PATIENT PROFILE - FULL PAGE */}
            {view==="consult" && selected && (
              <Card id="consultation-down" className="rounded-[22px] border-teal-300 shadow-2xl bg-white border-2 overflow-hidden">
                <CardHeader className="bg-gradient-to-r from-teal-50 to-emerald-50 border-b py-3 flex flex-row justify-between">
                  <div className="flex gap-3 items-center">
                    <Button size="icon" variant="outline" className="rounded-full h-8 w-8 mr-1" onClick={handleBackToQueue}><ArrowRight className="w-4 h-4 rotate-180"/></Button>
                    <div className="h-14 w-14 rounded-2xl overflow-hidden bg-teal-600 text-white grid place-items-center font-black text-lg border-2 border-white shadow">{selected.patient?.photo_url ? <img src={selected.patient.photo_url} className="h-14 w-14 object-cover"/> : selected.patient?.full_name?.charAt(0)}</div>
                    <div>
                      <CardTitle className="text-sm font-black flex items-center gap-2">{selected.patient?.full_name} • {selected.patient?.mrn||selected.patient?.hospital_file_number} • {getTariff().displayType} • Blood {selected.patient?.blood_group||"—"} <Badge className={getTariff().isPrivate?"bg-slate-700":"bg-purple-600"}>{getTariff().displayType}</Badge></CardTitle>
                      <p className="text-[11px] text-slate-600 mt-1">Complaint: {chiefComplaint || selected.chief_complaint||"General"} • Phone {selected.patient?.phone} • Duration: {duration || "—"} • {severity}</p>
                    </div>
                  </div>
                  <Button size="icon" variant="ghost" className="rounded-full" onClick={handleBackToQueue}><X className="w-4 h-4"/></Button>
                </CardHeader>
                <CardContent className="p-0 space-y-0">
                  <div className="p-4 bg-slate-50 border-b">
                    <Label className="text-xs font-black mb-2">Full Patient Profile - Click to View History</Label>
                    <div className="grid md:grid-cols-4 gap-2 mt-2">
                      <Card className="rounded-xl border hover:shadow-md cursor-pointer bg-white" onClick={()=>openHistory("vitals")}><CardContent className="p-3 flex justify-between"><div><p className="text-[11px] font-black">Vitals History</p><p className="text-[10px] text-slate-600 mt-1">{selected.vital?`BP ${selected.vital.systolic_bp}/${selected.vital.diastolic_bp}`:"No vitals"}</p></div><ArrowRight className="w-4 h-4 text-slate-400"/></CardContent></Card>
                      <Card className="rounded-xl border hover:shadow-md cursor-pointer bg-white" onClick={()=>openHistory("prescription")}><CardContent className="p-3 flex justify-between"><div><p className="text-[11px] font-black">Current Medications</p><p className="text-[10px] text-slate-600 mt-1">{fullProfile?.prescriptions?.length? `${fullProfile.prescriptions[0]?.drug_name}`:"None"}</p></div><ArrowRight className="w-4 h-4 text-slate-400"/></CardContent></Card>
                      <Card className="rounded-xl border hover:shadow-md cursor-pointer bg-white" onClick={()=>openHistory("all")}><CardContent className="p-3 flex justify-between"><div><p className="text-[11px] font-black">Allergies & Blood</p><p className="text-[10px] text-slate-600 mt-1">{selected.patient?.allergies||"No Allergies"} • {selected.patient?.blood_group||"—"}</p></div><ArrowRight className="w-4 h-4 text-slate-400"/></CardContent></Card>
                      <Card className="rounded-xl border hover:shadow-md cursor-pointer bg-white" onClick={()=>openHistory("lab")}><CardContent className="p-3 flex justify-between"><div><p className="text-[11px] font-black">Recent Labs</p><p className="text-[10px] text-slate-600 mt-1">{fullProfile?.labs?.length? fullProfile.labs[0]?.test_name:"No labs"}</p></div><ArrowRight className="w-4 h-4 text-slate-400"/></CardContent></Card>
                    </div>
                  </div>
                  <div className="p-4 grid grid-cols-5 gap-2 bg-white border-b">
                    {(()=>{ const v=selected.vital; if(!v) return <div className="col-span-5 text-[11px]">No vitals - Add at triage</div>; return (<><div className="p-2 rounded bg-slate-50 border text-center"><p className="text-[9px] font-bold">TEMP</p><p className="font-black text-xs">{v.temperature_c||"—"}°C</p></div><div className="p-2 rounded bg-slate-50 border text-center"><p className="text-[9px] font-bold">BP</p><p className="font-black text-xs">{v.systolic_bp||"—"}/{v.diastolic_bp||"—"}</p></div><div className="p-2 rounded bg-slate-50 border text-center"><p className="text-[9px] font-bold">PULSE</p><p className="font-black text-xs">{v.pulse_bpm||"—"}</p></div><div className="p-2 rounded bg-slate-50 border text-center"><p className="text-[9px] font-bold">SPO2</p><p className="font-black text-xs">{v.spo2_percent||"—"}%</p></div><div className="p-2 rounded bg-slate-50 border text-center"><p className="text-[9px] font-bold">WT</p><p className="font-black text-xs">{v.weight_kg||"—"}kg</p></div></> )})()}
                  </div>
                  <div className="p-3 flex flex-wrap gap-2 bg-gradient-to-r from-indigo-50 to-purple-50 border-b">
                    <Button size="sm" className={`rounded-full h-7 text-[11px] gap-1 ${listening?"bg-red-600 text-white":"bg-slate-900 text-white"}`} onClick={toggleVoice}>{listening?<><MicOff className="w-3 h-3"/> Stop</>:<><Mic className="w-3 h-3"/> Voice Fill</>}</Button>
                    <Button size="sm" variant="outline" className="rounded-full h-7 text-[11px] gap-1 bg-white" disabled={aiLoading} onClick={runAiSuggest}><Brain className="w-3 h-3"/> AI Assist</Button>
                  </div>

                  <div className="p-4 space-y-2 border-b bg-emerald-50/30 border-teal-200">
                    <Label className="text-[11px] font-black flex items-center gap-1"><ClipboardList className="w-4 h-4"/> Diagnosis - WHO ICD-10 {icdLoading && <Loader2 className="w-3 h-3 animate-spin ml-2"/>}</Label>
                    <div className="grid md:grid-cols-2 gap-2">
                      <div className="relative"><Search className="w-3 h-3 absolute left-2 top-1/2 -translate-y-1/2 text-slate-400"/><Input value={icdSearch} onChange={e=>searchICD(e.target.value)} placeholder="Search diagnosis e.g. Malaria B54, Hypertension I10" className="pl-7 h-8 text-xs rounded-lg bg-white border-teal-300"/></div>
                      <div className="relative"><Search className="w-3 h-3 absolute left-2 top-1/2 -translate-y-1/2 text-slate-400"/><Input value={diagCatalogSearch} onChange={e=>searchDiagCatalog(e.target.value)} placeholder="Search diagnosis e.g. Typhoid, Diabetes" className="pl-7 h-8 text-xs rounded-lg bg-white border-teal-300"/></div>
                    </div>
                    {(icdResults.length>0||diagCatalogResults.length>0) && <div className="border-2 border-teal-200 rounded-lg max-h-[180px] overflow-auto bg-white shadow text-xs"><div className="p-1 bg-teal-50 text-[10px] font-bold text-teal-800">{icdResults.length+diagCatalogResults.length} results</div>{icdResults.map((icd:any)=><div key={icd.code} className="p-2 hover:bg-teal-50 flex justify-between border-b cursor-pointer" onClick={()=>{ if(!diagnoses.find(d=>d.code===icd.code)) setDiagnoses([...diagnoses, icd]); setIcdSearch(""); setIcdResults([]); }}><span><b>{icd.code}</b> {icd.description}</span><Plus className="w-3 h-3"/></div>)}{diagCatalogResults.map((d:any,i)=><div key={i} className="p-2 hover:bg-emerald-50 flex justify-between border-b cursor-pointer" onClick={()=>{ if(!diagnoses.find(x=>x.code===d.code)) setDiagnoses([...diagnoses, d]); setDiagCatalogSearch(""); setDiagCatalogResults([]); }}><span><b>{d.code}</b> {d.description}</span><Plus className="w-3 h-3 text-emerald-600"/></div>)}</div>}
                    <div className="flex flex-wrap gap-1">{diagnoses.map((d,i)=><Badge key={i} className="bg-teal-600 text-white text-[10px] gap-1 pr-1">{d.code} {d.description} <Button size="icon" variant="ghost" className="h-3 w-3" onClick={()=>setDiagnoses(diagnoses.filter((_,idx)=>idx!==i))}><X className="w-2 h-2"/></Button></Badge>)}{diagnoses.length===0 && <span className="text-[11px] text-slate-400">Search WHO ICD-10 e.g. Malaria B54, Hypertension I10</span>}</div>
                  </div>

                  {/* CLINICAL TABLE */}
                  <div className="p-0 border-y bg-white">
                    <div className="bg-[#f8fafc] border-b px-4 py-3 flex justify-between items-center">
                      <div className="flex items-center gap-2"><div className="h-8 w-8 rounded-xl bg-[#0f766e] text-white grid place-items-center shadow"><ClipboardList className="w-4 h-4"/></div><div><p className="text-[12px] font-black text-slate-800">Clinical Assessment & Patient Complaint</p><p className="text-[10px] text-slate-500">Complete history and physical findings</p></div></div><Badge className="bg-white border text-slate-600 text-[10px]">SOAP NOTE</Badge>
                    </div>
                    <div className="p-4 space-y-4">
                      <div className="grid md:grid-cols-12 gap-3">
                        <div className="md:col-span-7"><Label className="text-[10px] font-bold uppercase text-slate-600 flex items-center gap-1"><FileText className="w-3 h-3"/> Chief Complaint *</Label><Textarea value={chiefComplaint} onChange={e=>setChiefComplaint(e.target.value)} placeholder="e.g. Fever, headache and body weakness for 3 days..." className="min-h-[80px] text-[12px] mt-1 bg-slate-50 border-slate-200 rounded-xl focus:bg-white"/></div>
                        <div className="md:col-span-5 grid grid-cols-2 gap-3">
                          <div className="space-y-2"><Label className="text-[10px] font-bold uppercase text-slate-600">Duration</Label><Input value={duration} onChange={e=>setDuration(e.target.value)} placeholder="e.g. 3 days" className="h-9 text-xs rounded-lg bg-slate-50" /><Label className="text-[10px] font-bold uppercase text-slate-600">Onset</Label><Select value={onset} onValueChange={setOnset}><SelectTrigger className="h-8 text-xs rounded-lg bg-slate-50"><SelectValue/></SelectTrigger><SelectContent><SelectItem value="Acute">Acute</SelectItem><SelectItem value="Chronic">Chronic</SelectItem><SelectItem value="Recurrent">Recurrent</SelectItem><SelectItem value="Sudden">Sudden</SelectItem></SelectContent></Select></div>
                          <div className="space-y-2"><Label className="text-[10px] font-bold uppercase text-slate-600">Severity</Label><Select value={severity} onValueChange={setSeverity}><SelectTrigger className="h-9 text-xs rounded-lg bg-slate-50"><SelectValue/></SelectTrigger><SelectContent><SelectItem value="Mild">Mild</SelectItem><SelectItem value="Moderate">Moderate</SelectItem><SelectItem value="Severe">Severe</SelectItem><SelectItem value="Critical">Critical</SelectItem></SelectContent></Select><Label className="text-[10px] font-bold uppercase text-slate-600">Symptoms</Label><div className="flex flex-wrap gap-1">{["Fever","Cough","Vomiting","Diarrhea","Chest pain","Headache","Fatigue","Dizziness"].map(s=>(<Badge key={s} variant="outline" onClick={()=>toggleSymptom(s)} className={`text-[9px] cursor-pointer px-2 py-0.5 rounded-full ${symptoms.includes(s) ? "bg-teal-600 text-white border-teal-600" : "hover:bg-slate-100"}`}>{s} {symptoms.includes(s) ? "✓" : "+"}</Badge>))}</div></div>
                        </div>
                      </div>
                      <div className="grid md:grid-cols-3 gap-3">
                        <div className="rounded-xl border p-3 bg-slate-50/50 shadow-sm"><Label className="text-[10px] font-black uppercase flex items-center gap-1"><History className="w-3 h-3 text-teal-600"/> History & Symptoms</Label><Textarea value={historyText} onChange={e=>setHistoryText(e.target.value)} placeholder="HPI, PMH, Allergies, Social..." className="min-h-[110px] text-[11px] mt-2 bg-white rounded-lg" /></div>
                        <div className="rounded-xl border p-3 bg-white shadow-sm"><Label className="text-[10px] font-black uppercase flex items-center gap-1"><Activity className="w-3 h-3 text-blue-600"/> Physical Examination</Label><Textarea value={examText} onChange={e=>setExamText(e.target.value)} placeholder="O/E: Chest clear, Abd soft..." className="min-h-[110px] text-[11px] mt-2 bg-slate-50 rounded-lg" /><div className="grid grid-cols-3 gap-1 mt-2"><Input placeholder="BP" className="h-7 text-[10px]" defaultValue={selected?.vital?.systolic_bp ? `${selected.vital.systolic_bp}/${selected.vital.diastolic_bp}` : ""} /><Input placeholder="Temp" className="h-7 text-[10px]" defaultValue={selected?.vital?.temperature_c || ""} /><Input placeholder="Pulse" className="h-7 text-[10px]" defaultValue={selected?.vital?.pulse_bpm || ""} /></div></div>
                        <div className="rounded-xl border border-teal-200 p-3 bg-gradient-to-br from-teal-50 to-emerald-50 shadow-sm"><Label className="text-[10px] font-black uppercase flex items-center gap-1"><Stethoscope className="w-3 h-3 text-teal-700"/> Additional Diagnosis</Label><Textarea value={addDiagText} onChange={e=>setAddDiagText(e.target.value)} placeholder="Additional impression, differential..." className="min-h-[110px] text-[11px] mt-2 bg-white rounded-lg border-teal-200" /><div className="mt-2 flex flex-wrap gap-1">{diagnoses.map((d:any,i:number)=>(<Badge key={i} className="bg-teal-700 text-white text-[8px] rounded-full">{d.code}</Badge>))}</div></div>
                      </div>
                      <div className="rounded-xl border border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 p-3 shadow-sm"><div className="flex items-center gap-2 mb-2"><ClipboardCheck className="w-4 h-4 text-amber-600"/><Label className="text-[10px] font-black uppercase text-amber-900">Doctor's Plan & Follow-up</Label></div><div className="grid md:grid-cols-2 gap-3"><Input value={planText} onChange={e=>setPlanText(e.target.value)} placeholder="Admit / Observe / Discharge..." className="h-8 text-xs bg-white rounded-lg border-amber-200" /><Input value={followupText} onChange={e=>setFollowupText(e.target.value)} placeholder="Return in 3 days, rest, diet..." className="h-8 text-xs bg-white rounded-lg border-amber-200" /></div></div>
                    </div>
                  </div>

                  <div className="p-4 space-y-2 border-b">
                    <Label className="text-[11px] font-black flex items-center gap-1"><Stethoscope className="w-4 h-4"/> Procedure</Label>
                    <div className="relative"><Search className="w-3 h-3 absolute left-2 top-1/2 -translate-y-1/2 text-slate-400"/><Input value={procedureSearch} onChange={e=>searchProcedures(e.target.value)} placeholder="Search procedures" className="pl-7 h-8 text-xs rounded-lg bg-white border-blue-200"/></div>
                    {procedureResults.length>0 && <div className="border rounded-lg max-h-[120px] overflow-auto bg-white shadow text-xs">{procedureResults.map((p:any,i)=><div key={i} className="p-2 hover:bg-blue-50 flex justify-between border-b cursor-pointer" onClick={()=>{ if(!procedures.find(x=>x.name===p.name)){ setProcedures([...procedures, p]); } setProcedureSearch(""); setProcedureResults([]); }}><span>{p.name} • ₦{p.price}</span><Plus className="w-3 h-3"/></div>)}</div>}
                    <div className="flex flex-wrap gap-1">{procedures.map((p,i)=><Badge key={i} variant="outline" className="text-[10px] bg-blue-50 gap-1 pr-1">{p.name} ₦{p.price} <Button size="icon" variant="ghost" className="h-3 w-3" onClick={()=>setProcedures(procedures.filter((_,idx)=>idx!==i))}><X className="w-2 h-2"/></Button></Badge>)}</div>
                  </div>

                  <div className="bg-white">
                    <div className="bg-[#0f3d1f] text-white px-4 py-2 font-black text-sm flex justify-between items-center"><span>Drugs Prescribed</span><Badge className="bg-white text-[#0f3d1f] text-[10px]">{prescriptionRows.length} drugs</Badge></div>
                    <div className="p-3 bg-slate-50 border-b flex gap-2 items-center"><div className="flex-1 relative"><Search className="w-3 h-3 absolute left-2 top-1/2 -translate-y-1/2 text-slate-400"/><Input value={drugSearch} onChange={e=>searchDrugs(e.target.value)} placeholder={getTariff().isPrivate ? "Search drugs" : `Search drugs - ${getTariff().hmo}`} className="pl-7 h-9 text-xs rounded-lg bg-white border-emerald-200"/></div></div>
                    {drugResults.length>0 && <div className="mx-3 border rounded-xl max-h-[180px] overflow-auto bg-white shadow-xl text-xs">{drugResults.map((d:any,i:number)=><div key={i} className="p-2 hover:bg-emerald-50 flex justify-between border-b cursor-pointer" onClick={()=>addPrescriptionRow(d)}><div><p className="font-bold">{d.name}</p><p className="text-[10px] text-slate-500">{d.code} • ₦{d.price}</p></div><Plus className="w-4 h-4 text-emerald-600"/></div>)}</div>}
                    <div className="overflow-x-auto"><table className="w-full text-[11px]"><thead className="bg-[#e8f5e9] text-[#0f3d1f] font-bold"><tr><th className="p-2 text-left border">Drug Code</th><th className="p-2 text-left border min-w-[180px]">Drug Description</th><th className="p-2 text-center border">Qty Once</th><th className="p-2 text-center border">Time Freq</th><th className="p-2 text-center border">Freq Period</th><th className="p-2 text-center border">Presc Period</th><th className="p-2 text-center border">Total Qty</th><th className="p-2 border">Action</th></tr></thead><tbody>{prescriptionRows.length===0?<tr><td colSpan={8} className="p-6 text-center text-slate-400 text-xs">No drugs yet</td></tr>:prescriptionRows.map((row)=><tr key={row.id} className="hover:bg-yellow-50/50"><td className="p-1 border"><Input value={row.drug_code} onChange={e=>updateRow(row.id,"drug_code",e.target.value)} className="h-7 text-[11px] w-[70px]"/></td><td className="p-1 border"><div className="font-bold text-xs">{row.drug_description}</div><div className="text-[9px] text-slate-500">₦{row.price}</div></td><td className="p-1 border"><Select value={row.qty_once} onValueChange={v=>updateRow(row.id,"qty_once",v)}><SelectTrigger className="h-7 text-[11px] w-[70px]"><SelectValue/></SelectTrigger><SelectContent>{QTY_ONCE_OPTIONS.map(o=><SelectItem key={o} value={o} className="text-[11px]">{o}</SelectItem>)}</SelectContent></Select></td><td className="p-1 border"><Select value={row.time_freq} onValueChange={v=>updateRow(row.id,"time_freq",v)}><SelectTrigger className="h-7 text-[11px] w-[70px]"><SelectValue/></SelectTrigger><SelectContent>{TIME_FREQ_OPTIONS.map(o=><SelectItem key={o} value={o} className="text-[11px]">{o}</SelectItem>)}</SelectContent></Select></td><td className="p-1 border"><Select value={row.freq_period} onValueChange={v=>updateRow(row.id,"freq_period",v)}><SelectTrigger className="h-7 text-[11px] w-[60px]"><SelectValue/></SelectTrigger><SelectContent>{FREQ_PERIOD_OPTIONS.map(o=><SelectItem key={o} value={o} className="text-[11px]">{o}</SelectItem>)}</SelectContent></Select></td><td className="p-1 border"><div className="flex items-center gap-1"><Select value={row.presc_period} onValueChange={v=>updateRow(row.id,"presc_period",v)}><SelectTrigger className="h-7 text-[11px] w-[60px]"><SelectValue/></SelectTrigger><SelectContent>{PRESC_PERIOD_OPTIONS.map(o=><SelectItem key={o} value={o} className="text-[11px]">{o}</SelectItem>)}</SelectContent></Select><span className="text-[10px]">Day</span></div></td><td className="p-1 border"><Input value={row.total_qty} onChange={e=>updateRow(row.id,"total_qty",e.target.value)} className="h-7 text-[11px] w-[50px] font-bold"/></td><td className="p-1 border"><Button size="icon" variant="ghost" className="h-6 w-6" onClick={()=>setPrescriptionRows(prescriptionRows.filter(r=>r.id!==row.id))}><Trash2 className="w-3 h-3 text-red-500"/></Button></td></tr>)}</tbody></table></div>
                    {prescriptionRows.length>0 && <div className="p-3 bg-amber-50 border-t flex flex-col md:flex-row gap-2 justify-between items-center"><div className="text-[11px]"><p className="font-bold">Selected: {prescriptionRows.length} drugs</p><p className="text-slate-600">Patient: {selected.patient?.full_name}</p></div><Button disabled={savingRx||rxSent} onClick={sendPrescriptionsToPharmacy} className={`rounded-full h-9 text-xs font-black px-6 ${rxSent?"bg-green-600":"bg-[#0f3d1f] hover:bg-green-900"} text-white`}>{savingRx?<><Loader2 className="w-4 h-4 mr-2 animate-spin"/> Sending...</>:rxSent?<><PackageCheck className="w-4 h-4 mr-2"/> ✓ Sent</>:<><Pill className="w-4 h-4 mr-2"/> Send {prescriptionRows.length} Drugs</>}</Button></div>}
                  </div>

                  <div className="grid md:grid-cols-2 gap-0 border-t">
                    <div className="p-4 space-y-2 border-r"><Label className="text-xs font-black flex items-center gap-2"><FlaskConical className="w-4 h-4"/> Lab Tests</Label><div className="relative"><Search className="w-3 h-3 absolute left-2 top-1/2 -translate-y-1/2 text-slate-400"/><Input value={labSearch} onChange={e=>searchLabs(e.target.value)} placeholder="Search labs" className="pl-7 h-8 text-xs bg-white rounded-lg"/></div>{labResults.length>0 && <div className="border rounded-lg max-h-[120px] overflow-auto bg-white shadow text-xs">{labResults.map((l:any,i:number)=><div key={i} className="p-2 hover:bg-amber-50 flex justify-between border-b cursor-pointer" onClick={()=>{ if(!labs.find((x:any)=>x.name===l.name)){ setLabs([...labs, l]); } setLabSearch(""); setLabResults([]); }}><span>{l.name} • ₦{l.price}</span><Plus className="w-3 h-3"/></div>)}</div>}<div className="flex flex-wrap gap-1">{labs.map((l:any,i:number)=><Badge key={i} variant="outline" className="text-[11px] bg-amber-50 gap-1 pr-1">{l.name} ₦{l.price} <Button size="icon" variant="ghost" className="h-3 w-3" onClick={()=>setLabs(labs.filter((_,idx)=>idx!==i))}><X className="w-2 h-2"/></Button></Badge>)}</div></div>
                    <div className="p-4 space-y-2"><Label className="text-xs font-black flex items-center gap-2"><ImageIcon className="w-4 h-4"/> Imaging / Radiology</Label><div className="relative"><Search className="w-3 h-3 absolute left-2 top-1/2 -translate-y-1/2 text-slate-400"/><Input value={scanSearch} onChange={e=>searchScans(e.target.value)} placeholder="Search imaging" className="pl-7 h-8 text-xs bg-white rounded-lg"/></div>{scanResults.length>0 && <div className="border rounded-lg max-h-[120px] overflow-auto bg-white shadow text-xs">{scanResults.map((s:any,i:number)=><div key={i} className="p-2 hover:bg-purple-50 flex justify-between border-b cursor-pointer" onClick={()=>{ if(!scans.find((x:any)=>x.name===s.name)){ setScans([...scans, s]); } setScanSearch(""); setScanResults([]); }}><span>{s.name} • ₦{s.price}</span><Plus className="w-3 h-3"/></div>)}</div>}<div className="flex flex-wrap gap-1">{scans.map((s:any,i:number)=><Badge key={i} variant="outline" className="text-[11px] bg-purple-50 gap-1 pr-1">{s.name} ₦{s.price} <Button size="icon" variant="ghost" className="h-3 w-3" onClick={()=>setScans(scans.filter((_,idx)=>idx!==i))}><X className="w-2 h-2"/></Button></Badge>)}</div></div>
                  </div>

                  <div className="p-4 border-t"><Label className="text-xs font-black">Additional Clinical Notes {diagnoses.length?`• ${diagnoses.map(d=>d.code).join(", ")}`:""}</Label><Textarea value={note} onChange={e=>setNote(e.target.value)} placeholder="Extra notes..." className="min-h-[60px] text-xs mt-2"/></div>

                  <div className="p-4 bg-slate-900 text-white flex flex-col md:flex-row gap-3 justify-between items-center sticky bottom-0">
                    <div className="text-xs"><p className="font-black">Finish - {labs.length+scans.length+procedures.length>0 ? `Will go to Waiting for Review (${labs.length+scans.length+procedures.length} orders)` : "Will go to Pharmacy"} - Queue {analytics.queue} • Review {reviewQueue.length}</p><p className="text-slate-300 text-[11px]">Patient: {selected.patient?.full_name} • Dx: {diagnoses.map(d=>d.code).join(",")} {addDiagText ? `+ ${addDiagText}` : ""} • Drugs: {prescriptionRows.length}</p></div>
                    <div className="flex gap-2"><Button variant="outline" className="rounded-full h-10 text-xs bg-white text-slate-900" onClick={handleBackToQueue}>Back to Queue</Button><Button disabled={saving} onClick={finishConsultation} className="rounded-full h-10 text-xs font-black px-6 bg-[#0f766e] hover:bg-teal-800 text-white">{saving?<><Loader2 className="w-4 h-4 mr-2 animate-spin"/> Finishing...</>:<><FileText className="w-4 h-4 mr-2"/> {labs.length+scans.length+procedures.length>0 ? "Finish → Waiting Review" : "Finish → Pharmacy"}</>}</Button></div>
                  </div>
                </CardContent>
              </Card>
            )}

            <Dialog open={historyOpen} onOpenChange={setHistoryOpen}>
              <DialogContent className="rounded-2xl max-w-2xl max-h-[80vh] overflow-auto">
                <DialogHeader><DialogTitle className="text-sm font-black">Past History - {historyType.replace("_"," ")} - {selected?.patient?.full_name}</DialogTitle></DialogHeader>
                <div className="space-y-2 mt-2">
                  <div className="flex gap-2 flex-wrap">{["all","vitals","prescription","lab","radiology","procedure","nurse_note","admission"].map(t=><Button key={t} size="sm" variant={historyType===t?"default":"outline"} className={`rounded-full h-7 text-[11px] ${historyType===t?"bg-[#0f766e]":""}`} onClick={()=>{ setHistoryType(t); openHistory(t); }}>{t.replace("_"," ")}</Button>)}</div>
                  <div className="space-y-2 max-h-[400px] overflow-auto">{historyData.length===0 ? <div className="p-10 text-center text-sm text-slate-400 border-2 border-dashed rounded-xl">No {historyType} history yet</div> : historyData.map((h:any,i:number)=><Card key={i} className="rounded-xl border"><CardContent className="p-3"><div className="flex justify-between"><div><Badge className="text-[10px] bg-teal-600">{new Date(h.date).toLocaleDateString()} {new Date(h.date).toLocaleTimeString()}</Badge><span className="ml-2 text-xs font-bold">{h.title}</span><Badge variant="outline" className="ml-2 text-[9px]">{h.type}</Badge></div></div><p className="text-[11px] mt-2 whitespace-pre-wrap">{h.note}</p></CardContent></Card>)}</div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>
    </HospitalPortalShell>
  );
}
