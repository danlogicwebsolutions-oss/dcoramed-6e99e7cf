// @ts-nocheck
import { createFileRoute } from "@tanstack/react-router";
import { PatientProfilePremium } from "@/components/hospital/patient-profile-premium";
import { useCallback, useEffect, useState, useMemo, useRef } from "react";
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
import { Loader2, Stethoscope, FileText, Activity, Search, Play, Eye, Pill, FlaskConical, Scan, Plus, Trash2, X, Mic, MicOff, Brain, PackageCheck, ClipboardList, ImageIcon, ClipboardCheck, History, ArrowRight, Users, BarChart3, CheckCircle, Award, LayoutDashboard, EyeIcon, Send } from "lucide-react";
import { toast } from "sonner";

const MED_TYPE_OPTIONS: [string,string][] = [["oral","Oral tablet/capsule"],["syrup","Oral syrup/suspension"],["iv","IV injection"],["im","IM injection"],["sc","Subcutaneous (SC)"],["id","Intradermal (ID)"],["infusion","IV infusion/drip"],["sublingual","Sublingual"],["topical","Topical cream/ointment"],["inhalation","Inhaler/Nebuliser"],["eye","Eye drops"],["ear","Ear drops"],["nasal","Nasal spray/drops"],["rectal","Rectal/Suppository"],["vaginal","Vaginal pessary"],["transdermal","Transdermal patch"]];

// Parse Lab result_notes: "=== TEST: FBC ===\nPARAMETERS\nHaemoglobin: 12.4 g/dL\n...\nREMARKS\n..."
export function parseLabReport(result_notes?: string|null){
  if(!result_notes) return [];
  const out:any[]=[];
  const parts = String(result_notes).split(/=== TEST:\s*/);
  for(const part of parts){
    if(!part.trim()) continue;
    const end = part.indexOf(" ===");
    if(end===-1) continue;
    const test = part.slice(0,end).trim();
    const body = part.slice(end+4);
    const paramSec = body.split(/REMARKS_SECTION|REMARKS/i);
    const paramLines = (paramSec[0]||"").split("\n").map((l:string)=>l.trim()).filter((l:string)=>l && !/PARAMETER/i.test(l) && l.includes(":"));
    const params = paramLines.map((l:string)=>{ const i=l.indexOf(":"); return { name:l.slice(0,i).trim(), value:l.slice(i+1).trim() }; });
    const remarks = (paramSec[1]||"").replace(/^[:\s]+/,"").trim();
    out.push({ test, params, remarks });
  }
  return out;
}

export const Route = createFileRoute("/_authenticated/hospital-doctor-dashboard")({ component: DoctorBeautifulDashboard });

type PrescriptionRow = { id:string; drug_code:string; drug_description:string; price:number; percentage?:number; source:string; hmo:string; qty_once:string; time_freq:string; freq_period:string; presc_period:string; total_qty:string; remarks:string; route:string; };

const TIME_FREQ_OPTIONS=["OD","BD","TDS","QID","QDS","PRN","STAT","Nocte","Mane"];
const FREQ_PERIOD_OPTIONS=["Hour","Day","Week"];
const PRESC_PERIOD_OPTIONS=["1","3","5","7","10","14","21","30","60","90"];
const QTY_ONCE_OPTIONS=["0.5","1","2","1 tab","2 tabs","5ml","10ml"];

function DoctorBeautifulDashboard() {
  const ctx = useHospital();
  const hospitalId = ctx.hospital?.id;
  const myStaffId = (ctx as any).staffId || null;
  const [loading, setLoading] = useState(true);
  const [queue, setQueue] = useState<any[]>([]);
  const [reviewQueue, setReviewQueue] = useState<any[]>([]);
  const [pharmacyReview, setPharmacyReview] = useState<any[]>([]);
  const [pharmacyBusy, setPharmacyBusy] = useState<string|null>(null);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<any>(null);
  const [view, setView] = useState<"queue" | "consult" | "review">("queue");
  
  const [note, setNote] = useState(""); const [saving, setSaving]=useState(false); const [savingRx, setSavingRx]=useState(false);
  const [icdSearch, setIcdSearch]=useState(""); const [icdResults, setIcdResults]=useState<any[]>([]); const [diagnoses, setDiagnoses]=useState<any[]>([]);
  const [drugSearch, setDrugSearch]=useState(""); const [drugResults, setDrugResults]=useState<any[]>([]); const [prescriptionRows, setPrescriptionRows]=useState<PrescriptionRow[]>([]);
  const [labSearch, setLabSearch]=useState(""); const [labResults, setLabResults]=useState<any[]>([]); const [labs, setLabs]=useState<any[]>([]);
  const [scanSearch, setScanSearch]=useState(""); const [scanResults, setScanResults]=useState<any[]>([]); const [scans, setScans]=useState<any[]>([]);
  const [procedureSearch, setProcedureSearch]=useState(""); const [procedureResults, setProcedureResults]=useState<any[]>([]); const [procedures, setProcedures]=useState<any[]>([]);
  const [listening, setListening]=useState(false); const [aiLoading, setAiLoading]=useState(false);
  const [rxSent, setRxSent]=useState(false);
  const [fullProfile, setFullProfile]=useState<any>(null);
  const [showProfile, setShowProfile]=useState(false); // Profile only opens when doctor clicks button - never auto
  const hospitalName = (fullProfile as any)?.hospital_name || "Dcoramed Hospital";
  const doctorName = (fullProfile as any)?.doctor_name || "Doctor";
  
  useEffect(()=>{
    if (!selected) { setFullProfile(null); setShowProfile(false); }
  }, [selected]);
  const [analytics, setAnalytics]=useState({queue:0, todaySeen:0, totalSeen:0, diagnoses:0, prescriptions:0, labs:0, scans:0, procedures:0, privateQueue:0, hmoQueue:0, nhisQueue:0, avgWait:0, topDiagnosis:"-", review:0});
  const [icdLoading, setIcdLoading]=useState(false);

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

  // ===== PREMIUM ATTACHED RESULTS MEMO - FIXED TO USE ALL TABLES =====
  const attachedResults = useMemo(() => {
    if (!fullProfile) return { labs: [], scans: [], all: [] };
    const diag = fullProfile.diagnosticOrders || fullProfile.labs || [];
    const labRes = fullProfile.labResults || [];
    const scanRes = fullProfile.scanResults || [];
    const scanOrd = fullProfile.scanOrders || [];
    const all = [...diag, ...labRes, ...scanRes, ...scanOrd];
    const labsOnly = all.filter((o:any) => o.order_kind === 'lab' || o.tests || o.lab_name || o.test_name);
    const scansOnly = all.filter((o:any) => o.order_kind === 'scan' || o.scan_type || o.image_url);
    return { labs: labsOnly.length ? labsOnly : diag, scans: scansOnly, all: all.length ? all : diag };
  }, [fullProfile]);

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

      try{
        const { data: reviewEnc } = await supabase.from("hospital_encounters").select("id, hospital_patient_id, stage, status, chief_complaint, created_at").eq("hospital_id", hospitalId).or("stage.eq.review,status.eq.waiting_for_review,status.eq.awaiting_lab_result,status.eq.awaiting_scan_result,status.eq.pending_review").order("created_at", {ascending:false}).limit(100);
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
        const { data: pr } = await supabase.from("hospital_prescriptions").select("*").eq("hospital_id", hospitalId).eq("status", "requires_doctor_review").order("created_at", {ascending:true}).limit(100);
        let prEnriched:any[] = pr||[];
        if(prEnriched.length){
          const pIds=[...new Set(prEnriched.map((x:any)=>x.hospital_patient_id))].filter(Boolean);
          const { data: prPatients } = await supabase.from("hospital_patients").select("*").in("id", pIds);
          const byP=new Map((prPatients||[]).map((x:any)=>[x.id,x]));
          prEnriched=prEnriched.map((x:any)=>({ ...x, patient: byP.get(x.hospital_patient_id) }));
        }
        setPharmacyReview(prEnriched);
      }catch{}

      try{
        const [todayEncounters, allDoctorEncounters, diagnosesCount, prescriptionsCount, labsCount] = await Promise.all([
          supabase.from("hospital_encounters").select("id", {count:"exact"}).eq("hospital_id", hospitalId).eq("status", "completed").gte("closed_at", today+"T00:00:00").lte("closed_at", today+"T23:59:59").eq("assigned_doctor_staff_id", myStaffId),
          supabase.from("hospital_encounters").select("id", {count:"exact"}).eq("hospital_id", hospitalId).eq("stage", "doctor").eq("status", "completed"),
          supabase.from("hospital_diagnoses").select("id", {count:"exact"}).eq("hospital_id", hospitalId).gte("created_at", today+"T00:00:00"),
          supabase.from("hospital_prescriptions").select("id", {count:"exact"}).eq("hospital_id", hospitalId).gte("created_at", today+"T00:00:00"),
          supabase.from("hospital_diagnostic_orders").select("id, order_kind", {count:"exact"}).eq("hospital_id", hospitalId).gte("created_at", today+"T00:00:00"),
        ]);
        const privateQueue = enriched.filter((e:any)=> !e.patient?.hmo_name || e.patient.hmo_name.toLowerCase()==="private").length;
        const nhisQueue = enriched.filter((e:any)=> e.patient?.hmo_name?.toLowerCase().includes("nhis")).length;
        const hmoQueue = enriched.length - privateQueue - nhisQueue;
        const labsToday = (labsCount.data as any)?.filter((x:any)=> x.order_kind==="lab").length || 0;
        const scansToday = (labsCount.data as any)?.filter((x:any)=> x.order_kind==="scan").length || 0;
        const procToday = (labsCount.data as any)?.filter((x:any)=> x.order_kind==="procedure").length || 0;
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
      const pat: any = (selected as any)?.patient || selected || {};
      const rawHmo = pat.hmo_name || pat.hmo || (selected as any)?.hmo_name || "";
      const pay = String(pat.payment_type || pat.payer_type || pat.payerType || "").toLowerCase();
      const isNhis = pay === "nhis" || String(rawHmo).toLowerCase().includes("nhis");
      const isPrivate = pay === "private" || pay === "cash" || pay === "self" || pay === "out-of-pocket";
      return { hmo: isNhis ? "NHIS" : rawHmo, isPrivate, isNhis, payerType: isNhis ? 'nhis' : pay};
    };

  const handleOpenPatient = async (item:any) => {
    if (myStaffId && !item.assigned_doctor_staff_id) { await supabase.from('hospital_encounters').update({ assigned_doctor_staff_id: myStaffId } as never).eq('id', item.id); item = { ...item, assigned_doctor_staff_id: myStaffId }; }
    setSelected(item);
    setShowProfile(false);
    setView("consult");
    setRxSent(false); 
    setPrescriptionRows([]); setLabs([]); setScans([]); setProcedures([]); setDiagnoses([]); setNote("");
    setChiefComplaint(item.chief_complaint||""); setDuration(""); setSymptoms([]); setHistoryText(""); setExamText(""); setAddDiagText(""); setPlanText(""); setFollowupText("");
    await loadFullProfile(item.patient, item.id);
    window.scrollTo({top:0, behavior:"smooth"});
  };

  const handleBackToQueue = () => {
    setShowProfile(false);
    setSelected(null);
    setView("queue");
    load();
  };
  const pharmacyAccept = async (rx:any) => {
    setPharmacyBusy(rx.id);
    try{
      const { error } = await supabase.rpc("doctor_accept_pharmacy_review", { p_rx_id: rx.id });
      if(error) throw error;
      toast.success(`Accepted — ${rx.medication} back to Pharmacy for re-check`);
      await load();
    }catch(e:any){ toast.error(e.message); } finally { setPharmacyBusy(null); }
  };
  const pharmacyCancel = async (rx:any) => {
    if(!confirm(`Cancel ${rx.medication}? Visit will continue without it.`)) return;
    setPharmacyBusy(rx.id);
    try{
      const { error } = await supabase.rpc("doctor_cancel_pharmacy_review", { p_rx_id: rx.id });
      if(error) throw error;
      toast.success(`Cancelled — ${rx.medication}`);
      await load();
    }catch(e:any){ toast.error(e.message); } finally { setPharmacyBusy(null); }
  };
  const pharmacyOpenPatient = async (rx:any) => {
    const enc = queue.find((e:any)=>e.id===rx.encounter_id) || reviewQueue.find((e:any)=>e.id===rx.encounter_id);
    if(enc){ await handleOpenPatient(enc); return; }
    const { data: e2 } = await supabase.from("hospital_encounters").select("*").eq("id", rx.encounter_id).single();
    if(e2) await handleOpenPatient({ ...e2, patient: rx.patient });
    else toast.error("Encounter not found — use Accept / Cancel here");
  };

  const loadFullProfile = async (patient:any, encounterId?:string) => {
  try{
    const pid=patient.id;
    const [patientFull, vitals, encounters, pres, notes, admissions] = await Promise.all([
      supabase.from("hospital_patients").select("*").eq("id", pid).single().then(r=>r.data||patient).catch(()=>patient),
      supabase.from("hospital_vitals").select("*").eq("hospital_patient_id", pid).order("created_at", {ascending:false}).limit(20).then(r=>{ if(r.error) console.error("vitals ERROR:", r.error); return r.data||[] }),
      supabase.from("hospital_encounters").select("*").eq("hospital_patient_id", pid).order("created_at", {ascending:false}).limit(50).then(r=>{ if(r.error) console.error("encounters ERROR:", r.error); return r.data||[] }),
      supabase.from("hospital_prescriptions").select("*").eq("hospital_patient_id", pid).order("created_at", {ascending:false}).limit(50).then(r=>{ if(r.error) console.error("prescriptions ERROR:", r.error); return r.data||[] }),
      supabase.from("hospital_clinical_notes").select("*").eq("hospital_patient_id", pid).order("created_at", {ascending:false}).limit(100).then(r=>{ if(r.error) console.error("notes ERROR:", r.error); return r.data||[] }),
      supabase.from("hospital_admissions").select("*").eq("hospital_patient_id", pid).order("created_at", {ascending:false}).limit(20).then(r=>{ if(r.error) console.error("admissions ERROR:", r.error); return r.data||[] }),
    ]);
    const encIds = (encounters||[]).map((e:any)=>e.id).filter(Boolean); // FIX: all visits, not just one encounterId
    let diagnosticOrders:any[] = [];
    if(encIds.length){
      const { data, error } = await supabase.from("hospital_diagnostic_orders").select("*").in("encounter_id", encIds).order("created_at", {ascending:false}).limit(100);
      if(error) console.error("diagnostic_orders ERROR:", error);
      diagnosticOrders = data||[];
    }
    const labResults = diagnosticOrders.filter((d:any)=> d.order_kind==="lab").map((d:any)=>({ ...d, parsed: parseLabReport(d.result_notes) }));
    const scanResults = diagnosticOrders.filter((d:any)=> d.order_kind==="scan" || d.order_kind==="radiology" || d.order_kind==="imaging");
    const labOrders = labResults;
    const scanOrders = scanResults;
    const allLabs = diagnosticOrders;
    console.log("DEBUG ATTACHED RESULTS:", { pid, diagnosticOrders, labResults, scanResults, allLabs });
    setFullProfile({patient: patientFull, vitals, encounters, prescriptions: pres, labs: allLabs, diagnosticOrders, labResults, scanResults, scanOrders, notes, admissions});
  }catch(e){ console.error("loadFullProfile failed", e); }
};

  // ===== WHO ICD-10 ONLY - ONE BOX - NO LOCAL FALLBACK =====
  const searchICD = async (q:string) => { 
    setIcdSearch(q); 
    if(q.length<1){ setIcdResults([]); return; }
    setIcdLoading(true);
    try{
      const { data, error } = await supabase.functions.invoke('who-icd-search', { body: { query: q, limit: 30 } });
      if(error) throw error;
      if(data?.results?.length){
        const mapped = data.results.map((d:any)=>({ 
          code: d.code || d.id?.split('/').pop() || "", 
          description: (d.title || d.description || "").replace(/<[^>]*>/g, ""),
          source: "WHO ICD-10" 
        })).filter((r:any)=> r.code);
        const unique = Array.from(new Map(mapped.map((r:any)=>[r.code, r])).values());
        setIcdResults(unique.slice(0,30));
      } else {
        setIcdResults([]);
      }
    }catch(e:any){
      console.error("WHO ICD search failed:", e);
      toast.error("WHO ICD API failed - check function logs");
      setIcdResults([]);
    } finally {
      setIcdLoading(false);
    }
  };

  const tariffSearch = async (kind:"drug"|"lab"|"scan"|"procedure", q:string) => {
    if(!selected||!hospitalId) return [] as any[];
    const {hmo, isPrivate}=getTariff();
    const term=q.trim();
    const catPat:Record<string,string[]>={drug:["drug","pharm","medic"],lab:["lab"],scan:["radio","imag","scan","x-ray","xray"],procedure:["proced","surg"]};
    let out:any[]=[];
    const low=term.toLowerCase();
    if(!isPrivate && hmo){
      try{
        const key=(hmo.replace(/hmo/gi,"").trim()||hmo);
        const _isNhis = String((selected as any)?.patient?.payment_type || (selected as any)?.patient?.payer_type || (selected as any)?.payer_type || "").toLowerCase()==="nhis" || String(hmo||"").toLowerCase().includes("nhis") || getTariff().isNhis;
        if (_isNhis) {
          let qb = supabase.from("hospital_nhis_price_list").select("code,service_name,category,nhis_price,private_price,is_nhis_covered").eq("hospital_id",hospitalId).eq("requires_approval",false).order("service_name").limit(200);
          if(term) qb = qb.or(`service_name.ilike.%${term}%,code.ilike.%${term}%`);
          const { data, error } = await qb;
          if(error) throw error;
          out=(data||[]).filter((d)=>catPat[kind].some((x)=>String(d.category||"").toLowerCase().includes(x))).slice(0,60).map((d)=>({
            name:d.service_name,
            code:d.code,
            price:Number(d.is_nhis_covered?d.nhis_price:d.private_price||0),
            percentage:d.is_nhis_covered?10:100,
            source:d.is_nhis_covered?"NHIS tariff · patient 10%":"Not NHIS covered · private price",
            hmo:"NHIS",
          }));
          // NHIS ONLY: never substitute HMO/private prices for an approved NHIS row.
          return out;
        } else {
        let qb=(supabase as any).from("hmo_tariffs").select("code,name,category,price,hmo").eq("hospital_id",hospitalId).ilike("hmo",`%${key}%`).order("name").limit(1000);
        if(term) qb=qb.or(`name.ilike.%${term}%,code.ilike.%${term}%`);
        const {data}=await qb;
        const rows=(data||[]).filter((d:any)=>{const c=(d.category||"").toLowerCase(); return !c || catPat[kind].some(x=>c.includes(x));});
        out=rows.slice(0,60).map((d:any)=>({name:d.name, code:d.code, price:Number(d.price||0), source:`${d.hmo} tariff`, hmo:d.hmo})); }
      }catch(e){ console.error(e); }
    }
    if(!isPrivate && hmo && out.length===0){
      try{
        const key=hmo.replace(/hmo/gi,"").trim()||hmo;
        const {data:hm}=await supabase.from("hmos").select("id,name").ilike("name", `%${key}%`).limit(5);
        const ids=(hm||[]).map((h:any)=>h.id);
        if(ids.length){
          let qb=supabase.from("hospital_hmo_tariffs").select("item_name,category,amount_kobo").eq("hospital_id",hospitalId).in("hmo_id",ids).order("item_name").limit(200);
          if(term) qb=qb.ilike("item_name",`%${term}%`);
          const {data}=await qb;
          const rows=(data||[]).filter((d:any)=>{const c=(d.category||"").toLowerCase(); return !c || catPat[kind].some(x=>c.includes(x));});
          out=rows.slice(0,40).map((d:any)=>({name:d.item_name, code:d.item_name.substring(0,8).toUpperCase(), price:Math.round((d.amount_kobo||0)/100), source:`${hmo} tariff`, hmo}));
        }
      }catch(e){ console.error(e); }
    }
    if(out.length===0){
      try{
        if(kind==="drug"){
          let qb=supabase.from("hospital_drugs").select("name,code,strength,form,unit_price_kobo,stock_on_hand").eq("hospital_id",hospitalId).eq("is_active",true).order("name").limit(40);
          if(term) qb=qb.ilike("name",`%${term}%`);
          const {data}=await qb;
          out=(data||[]).map((d:any)=>({name:[d.name,d.strength].filter(Boolean).join(" "), code:d.code||d.name.substring(0,6).toUpperCase(), price:Math.round((d.unit_price_kobo||0)/100), source:isPrivate?"Hospital tariff":`Hospital list (no ${hmo} price)`}));
        } else {
          const cat={lab:"LAB",scan:"IMAGING",procedure:"PROCEDURE"}[kind];
          const {data}=await (supabase as any).from("hospital_catalog_items").select("custom_name,custom_code,price,master_medical_items(name,code)").eq("hospital_id",hospitalId).eq("category",cat).eq("is_active",true).limit(500);
          out=(data||[]).map((d:any)=>({name:d.custom_name||d.master_medical_items?.name||"", code:d.custom_code||d.master_medical_items?.code||"", price:Number(d.price||0), source:isPrivate?"Hospital tariff":`Hospital list (no ${hmo} price)`}))
            .filter((d:any)=>d.name && (!low || d.name.toLowerCase().includes(low) || String(d.code).toLowerCase().includes(low)))
            .sort((a:any,b:any)=>a.name.localeCompare(b.name)).slice(0,60);
        }
      }catch(e){ console.error(e); }
    }
    return out;
  };
  const searchDrugs = async (q:string) => { setDrugSearch(q); setDrugResults(await tariffSearch("drug",q)); };
  const searchLabs = async (q:string) => { setLabSearch(q); setLabResults(await tariffSearch("lab",q)); };
  const searchScans = async (q:string) => { setScanSearch(q); setScanResults(await tariffSearch("scan",q)); };
  const searchProcedures = async (q:string) => { setProcedureSearch(q); setProcedureResults(await tariffSearch("procedure",q)); };

  const addPrescriptionRow = (drug:any) => { const newRow:PrescriptionRow={ id:Math.random().toString(36).substring(2), drug_code:drug.code||drug.name.substring(0,6).toUpperCase(), drug_description:drug.name, price:drug.price, percentage:(drug as any).percentage ?? 10, source:drug.source, hmo:drug.hmo||"", qty_once:"1", time_freq:"BD", freq_period:"Day", presc_period:"5", total_qty:"10", remarks:"", route:"oral" }; setPrescriptionRows([...prescriptionRows, newRow]); setDrugSearch(""); setDrugResults([]); toast.success(`${drug.name} added`); };
  const updateRow = (id:string, field:keyof PrescriptionRow, value:string) => { setPrescriptionRows(rows=>rows.map(r=>{ if(r.id!==id) return r; const updated={...r, [field]:value}; if(["qty_once","time_freq","presc_period"].includes(field)){ const qty=parseFloat(updated.qty_once)||1; const freqMap:Record<string,number>={OD:1,BD:2,TDS:3,QID:4,QDS:4}; const freq=freqMap[updated.time_freq]||2; const days=parseInt(updated.presc_period)||5; updated.total_qty=Math.ceil(qty*freq*days).toString(); } return updated; })); };
  const voiceRef = useRef<any>(null);
  const toggleVoice = () => {
    if(listening){ try{ voiceRef.current?.stop(); }catch{} setListening(false); return; }
    const SR=(window as any).SpeechRecognition||(window as any).webkitSpeechRecognition;
    if(!SR){ toast.error("Voice typing needs Chrome / Edge"); return; }
    const rec=new SR(); rec.continuous=true; rec.interimResults=false; rec.lang="en-NG";
    rec.onstart=()=>setListening(true); rec.onend=()=>setListening(false); rec.onerror=()=>setListening(false);
    rec.onresult=(e:any)=>{ let txt=""; for(let i=e.resultIndex;i<e.results.length;i++){ if(e.results[i].isFinal) txt+=e.results[i][0].transcript+" "; } txt=txt.trim(); if(!txt) return; setNote(prev=> prev ? (prev.endsWith(" ")||prev.endsWith("\n") ? prev+txt : prev+" "+txt) : txt); };
    voiceRef.current=rec; try{ rec.start(); }catch{ setListening(false); }
  };
  const runAiSuggest = async () => {
    if(!selected) return; setAiLoading(true);
    try{
      const c=((chiefComplaint||selected.chief_complaint||"")+" "+symptoms.join(" ")+" "+historyText+" "+examText).toLowerCase();
      const temp=Number(selected?.vital?.temperature_c||0); const sys=Number(selected?.vital?.systolic_bp||0);
      const out:{code:string,description:string,source:string}[]=[]; let drugQ=""; let plan="";
      if(c.includes("fever")||c.includes("chills")||temp>=37.5){ out.push({code:"B54",description:"Malaria",source:"WHO ICD-10"}); drugQ="artemether"; plan+="Consider MP test. "; }
      if(c.includes("cough")||c.includes("catarrh")||c.includes("sore throat")){ out.push({code:"J06.9",description:"Acute upper respiratory infection",source:"WHO ICD-10"}); if(!drugQ) drugQ="paracetamol"; plan+="Check chest, consider chest X-ray if persistent. "; }
      if(c.includes("headache")||c.includes("dizziness")){ out.push({code:"R51",description:"Headache",source:"WHO ICD-10"}); plan+="Check BP + blood sugar. "; }
      if(c.includes("abdominal")||c.includes("stomach pain")||c.includes("diarrh")||c.includes("vomit")){ out.push({code:"A09",description:"Infectious gastroenteritis",source:"WHO ICD-10"}); if(!drugQ) drugQ="ORS"; plan+="Check hydration, stool test if diarrhoea. "; }
      if(sys>=140||c.includes("hypertension")||c.includes("high bp")){ out.push({code:"I10",description:"Essential hypertension",source:"WHO ICD-10"}); if(!drugQ) drugQ="amlodipine"; }
      if(c.includes("diabetes")||c.includes("high sugar")||c.includes("polyuria")){ out.push({code:"E11",description:"Type 2 diabetes mellitus",source:"WHO ICD-10"}); plan+="Check fasting blood sugar / HbA1c. "; }
      if(!out.length){ toast.error("AI: add complaint / symptoms first - e.g. fever, cough, headache"); return; }
      setDiagnoses(prev=>{ const seen=new Set(prev.map((d:any)=>d.code)); return [...prev, ...out.filter(d=>!seen.has(d.code))]; });
      if(drugQ) await searchDrugs(drugQ);
      if(plan) setPlanText(prev=> prev ? prev+"\nAI suggestion (review before saving): "+plan : "AI suggestion (review before saving): "+plan);
      toast.success(`AI: ${out.map(d=>d.description).join(", ")} - review + approve before saving`);
    } finally { setAiLoading(false); }
  };
  const checkStock = async () => { if(prescriptionRows.length===0) return true; try{ for(const row of prescriptionRows){ const {data}=await supabase.from("hospital_pharmacy_stock").select("drug_name, quantity_available").ilike("drug_name", `%${row.drug_description.split(" ")[0]}%`).limit(1); if(data?.[0] && Number(data[0].quantity_available) < Number(row.total_qty)){ toast.error(`NOT AVAILABLE: ${row.drug_description} - Need ${row.total_qty}, Available ${data[0].quantity_available}`, {duration:6000}); return false; } } return true; }catch{ return true; } };
  const sendPrescriptionsToPharmacy = async () => { if(prescriptionRows.length===0){ toast.error("Add drugs first"); return; } setSavingRx(true); try{ const ok=await checkStock(); if(!ok){ setSavingRx(false); return; } const patient=selected.patient; const hmo=patient?.hmo_name||"Private"; const isPrivate=!hmo||hmo.toLowerCase()==="private"; const { data: authData } = await supabase.auth.getUser(); const batch=`RX-${Date.now().toString(36).toUpperCase()}`; const payerType = isPrivate ? "private" : (String((selected as any)?.patient?.payment_type || (selected as any)?.patient?.payer_type || (selected as any)?.payer_type || "").toLowerCase() === "nhis" || String(hmo||"").toLowerCase().includes("nhis") ? "nhis" : "hmo");
      const bulk=prescriptionRows.map(r=>{ const unitKobo=Math.round((Number(r.price)||0)*100); const qty=Number(r.total_qty)||1; const isNhis=getTariff().isNhis; /* NHIS ONLY */ const copayPct=isNhis?Number((r as any).percentage ?? 10):0; const due=isNhis?Math.round(unitKobo*qty*(copayPct/100)):unitKobo*qty; return { encounter_id:selected.id, hospital_id:hospitalId, prescribed_by:authData.user?.id ?? null, medication:r.drug_description, dosage:r.qty_once, frequency:`${r.time_freq} / ${r.freq_period}`, duration:`${r.presc_period} days`, quantity:qty, route:r.route||"oral", instructions:r.remarks||null, batch_number:batch, unit_price_kobo:unitKobo, payer_type: getTariff().isNhis ? 'nhis' : (getTariff().hmo ? 'hmo' : 'private'), copay_percent:copayPct, amount_due_kobo:due, amount_paid_kobo:0, status: "pending_vetting", release_status: "awaiting_vetting", pharmacy_vetted_at: null }; }); const {error}=await supabase.from("hospital_prescriptions").insert(bulk as any); if(error) throw error; await supabase.from("hospital_encounters").update({ stage: "pharmacy" } as never).eq("id", selected.id).eq("hospital_id", hospitalId); toast.success(isPrivate ? `✅ ${prescriptionRows.length} drugs sent to Pharmacy for vet & check, then Cashier` : `✅ ${prescriptionRows.length} drugs sent to Pharmacy for vet & check, then NHIS desk, then Cashier`); setRxSent(true); }catch(e:any){ toast.error(e.message); } finally { setSavingRx(false); } };

  const [diagSent, setDiagSent] = useState(false);
  const [sendingDiag, setSendingDiag] = useState<string|null>(null);
  const sendDiagnostics = async (kind:"lab"|"radiology", items:any[]) => {
    if(!selected || items.length===0) return false;
    const { data: authData } = await supabase.auth.getUser();
    const { error } = await supabase.from("hospital_diagnostic_orders").insert({ hospital_id: hospitalId, encounter_id: selected.id, order_kind: kind, tests: items.map((i:any)=>i.name), status: "requested", ordered_by: authData.user?.id ?? null } as any);
    if(error) throw error;
    return true;
  };
  const sendLabsNow = async (kind:"lab"|"radiology") => {
    const items = kind==="lab" ? [...labs, ...procedures] : scans;
    if(items.length===0){ toast.error(kind==="lab" ? "Add lab tests first" : "Add scans first"); return; }
    setSendingDiag(kind);
    try{
      await sendDiagnostics(kind, items);
      await supabase.from("hospital_encounters").update({ stage: "diagnostics" } as never).eq("id", selected.id).eq("hospital_id", hospitalId);
      const isPrivate = !selected.patient?.hmo_name || String(selected.patient.hmo_name).toLowerCase()==="private";
      toast.success(`${items.length} ${kind==="lab"?"lab test(s)":"scan(s)"} sent — ${isPrivate ? "awaiting payment at billing" : "awaiting NHIS/HMO vetting"} before ${kind==="lab"?"the lab":"radiology"}`);
      if(kind==="lab"){ setLabs([]); setProcedures([]); } else setScans([]);
      setDiagSent(true);
    }catch(e:any){ toast.error(e.message); } finally { setSendingDiag(null); }
  };

  const finishConsultation = async () => {
    if(!selected) return; 
    if(!rxSent && prescriptionRows.length>0){ toast.error("Send prescriptions first"); return; } 
    if(diagnoses.length===0 && !note.trim() && !chiefComplaint.trim()){ toast.error("Add diagnosis or notes"); return; } 
    setSaving(true);
    try{
      const patient=selected.patient; 
      if(labs.length||procedures.length) await sendDiagnostics("lab", [...labs, ...procedures]);
      if(scans.length) await sendDiagnostics("radiology", scans);
      const hasLabServices = diagSent || labs.length>0 || scans.length>0 || procedures.length>0;
      const nextStage = hasLabServices ? "diagnostics" : rxSent ? "pharmacy" : "completed";
      const diagText = diagnoses.map((d:any)=>`${d.code} ${d.description}`).join(", ") + (addDiagText ? ` | Add: ${addDiagText}` : "");
      const fullClinicalNote = `CC: ${chiefComplaint || selected.chief_complaint} | DUR: ${duration} | ONSET: ${onset} | SEV: ${severity} | SYMPT: ${symptoms.join(", ")} | FU: ${followupText} | NOTES: ${note}`.trim();
      const { data: authData } = await supabase.auth.getUser();
      const { error: noteErr } = await supabase.from("hospital_clinical_notes").insert({ encounter_id: selected.id, hospital_id: hospitalId, author_user_id: authData.user?.id ?? null, presenting_complaint: chiefComplaint || selected.chief_complaint || null, history: historyText || null, examination_findings: examText || null, assessment: fullClinicalNote, diagnosis: diagText || null, plan: planText || null, diagnoses: diagnoses, finalized_at: new Date().toISOString() } as any);
      if(noteErr) throw noteErr;
      const upd:any = { stage: nextStage, updated_at: new Date().toISOString(), assigned_doctor_staff_id: myStaffId || selected.assigned_doctor_staff_id || null };
      if(nextStage==="diagnostics"){ upd.status = "awaiting_lab_result"; }
      if(nextStage==="completed"){ upd.status = "completed"; upd.closed_at = new Date().toISOString(); }
      const {error: encError} = await supabase.from("hospital_encounters").update(upd).eq("id", selected.id).eq("hospital_id", hospitalId);
      if(encError) throw encError;

      toast.success(hasLabServices ? "Consultation saved — tests sent, patient waiting for results" : `Consultation completed: ${patient.full_name}`);
      setSelected(null);
      setView("queue");
      setFullProfile(null); setPrescriptionRows([]); setLabs([]); setScans([]); setProcedures([]); setDiagnoses([]); setNote(""); setChiefComplaint(""); setDuration(""); setSymptoms([]); setHistoryText(""); setExamText(""); setAddDiagText(""); setPlanText(""); setFollowupText(""); setRxSent(false); setDiagSent(false);
      await load();
    }catch(e:any){ console.error(e); toast.error(e.message || "Failed to finish consultation"); } finally { setSaving(false); }
  };

  if(loading) return (<HospitalPortalShell ctx={ctx} title="Doctor Work Station" allowed={["hospital_admin","doctor"]}><div className="flex min-h-[50vh] items-center justify-center"><Loader2 className="h-6 w-6 animate-spin"/></div></HospitalPortalShell>);
  const filteredQueue=queue.filter((q:any)=> (q.patient?.full_name||"").toLowerCase().includes(search.toLowerCase()));
  const filteredReview=reviewQueue.filter((q:any)=> (q.patient?.full_name||"").toLowerCase().includes(search.toLowerCase()));

  return (
    <HospitalPortalShell ctx={ctx} title="Doctor Dashboard" description="Clinical consultations and patient care" allowed={["hospital_admin","hospital_it","doctor","hospital_doctor"]}>
      <div className="min-h-[70vh]">
        <div className="bg-[#FFFFFF] min-w-0 rounded-[26px]">
          <div className="p-4 lg:p-5 space-y-5">
            {view!=="consult" && (
              <div className="rounded-[22px] p-[1.5px] bg-gradient-to-r from-blue-600 via-blue-600 to-cyan-600 shadow-xl">
                <div className="rounded-[20px] bg-gradient-to-br from-[#0056D2] via-[#0056D2] to-[#0056D2] p-5 text-white">
                  <div className="flex flex-col md:flex-row justify-between gap-3">
                    <div><div className="text-blue-100 text-[11px] font-black uppercase flex items-center gap-2"><BarChart3 className="w-4 h-4"/> Doctor Analytics</div><h1 className="text-[20px] font-black mt-1 flex items-center gap-2"><Stethoscope className="w-5 h-5 text-yellow-300"/> {view==="review" ? "Waiting for Review" : "Doctor Dashboard"}</h1></div>
                    <Button onClick={load} size="sm" className="rounded-full bg-white text-[#0056D2] font-black h-9 text-xs"><BarChart3 className="w-3 h-3 mr-1"/> Refresh</Button>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-5">
                    <div onClick={()=>{ setView("queue"); setSelected(null); }} className="rounded-2xl bg-white/10 backdrop-blur border border-white/20 p-4 cursor-pointer hover:bg-white/20 transition"><div className="flex justify-between"><p className="text-[11px] text-blue-100 font-bold uppercase">Live Queue</p><Users className="w-4 h-4 text-yellow-300"/></div><p className="text-[32px] font-black mt-1">{analytics.queue}</p></div>
                    <div onClick={()=>{ setView("review"); setSelected(null); }} className="rounded-2xl bg-amber-500/20 backdrop-blur border border-amber-300/30 p-4 cursor-pointer hover:bg-amber-500/30 transition"><div className="flex justify-between"><p className="text-[11px] text-amber-200 font-bold uppercase">Waiting Review</p><EyeIcon className="w-4 h-4 text-amber-300"/></div><p className="text-[32px] font-black mt-1">{reviewQueue.length}</p></div>
                    <div className="rounded-2xl bg-white/10 backdrop-blur border border-white/20 p-4"><div className="flex justify-between"><p className="text-[11px] text-blue-100 font-bold uppercase">Today Seen</p><CheckCircle className="w-4 h-4 text-blue-200"/></div><p className="text-[32px] font-black mt-1">{analytics.todaySeen}</p></div>
                    <div className="rounded-2xl bg-white/10 backdrop-blur border border-white/20 p-4"><div className="flex justify-between"><p className="text-[11px] text-blue-100 font-bold uppercase">Diagnoses Today</p><ClipboardList className="w-4 h-4 text-cyan-300"/></div><p className="text-[32px] font-black mt-1">{analytics.diagnoses}</p></div>
                  </div>
                </div>
              </div>
            )}

            {pharmacyReview.length>0 && view==="queue" && (
      <div className="m-3 p-3 rounded-xl border-2 border-amber-400 bg-amber-50">
        <div className="flex justify-between items-center"><p className="font-black text-sm text-amber-900">⚠️ Pharmacy Review — {pharmacyReview.length} drug(s) sent back by Pharmacy</p><Badge className="bg-amber-500 text-white">{pharmacyReview.length}</Badge></div>
        <p className="text-[11px] text-amber-800 mt-1">Out of stock / substitute suggested. Accept sends it back to Pharmacy for re-check, Replace opens the patient to prescribe a different drug, Cancel drops it.</p>
        <div className="mt-2 space-y-2">
          {pharmacyReview.map((rx:any)=>(
            <div key={rx.id} className="bg-white rounded-lg border p-2 flex flex-col md:flex-row md:items-center gap-2 justify-between">
              <div className="text-[12px]"><p className="font-bold">{rx.patient?.full_name || "Patient"} · {rx.patient?.mrn || ""} · <span className="uppercase">{rx.payer_type}</span></p><p><b>{rx.medication}</b> — {rx.dosage} {rx.frequency} × {rx.quantity}</p>{rx.pharmacy_note && <p className="text-amber-700 italic text-[11px]">Pharmacy: {rx.pharmacy_note}</p>}</div>
              <div className="flex gap-1 shrink-0">
                <Button size="sm" className="h-9 px-3 text-xs font-black bg-blue-600 hover:bg-[#0056D2] text-white shadow" disabled={pharmacyBusy===rx.id} onClick={()=>pharmacyAccept(rx)}>✓ Accept → Pharmacy</Button>
                <Button size="sm" variant="outline" className="h-9 px-3 text-xs font-black bg-blue-600 hover:bg-blue-700 text-white shadow" onClick={()=>pharmacyOpenPatient(rx)}>✏️ Replace</Button>
                <Button size="sm" variant="destructive" className="h-9 px-3 text-xs font-black bg-blue-600 hover:bg-blue-700 text-white shadow" disabled={pharmacyBusy===rx.id} onClick={()=>pharmacyCancel(rx)}>✕ Cancel</Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    )}
    {view==="queue" && !selected && (
              <Card className="rounded-[22px] border-slate-200 shadow-xl">
                <CardHeader className="bg-slate-50 border-b flex flex-row justify-between py-3"><CardTitle className="text-sm font-black flex items-center gap-2"><Play className="w-4 h-4 fill-blue-600"/> Live Queue ({filteredQueue.length})</CardTitle><div className="relative"><Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><Input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search..." className="h-8 w-40 rounded-full pl-8 text-xs"/></div></CardHeader>
                <CardContent className="p-0 max-h-[600px] overflow-auto">
                  {filteredQueue.length===0?<div className="p-16 text-center"><Stethoscope className="w-10 h-10 mx-auto text-slate-300 mb-3"/><p className="text-sm text-slate-500 font-bold">No patients in queue</p></div>:<div className="divide-y">{filteredQueue.map((item:any)=>{ const name=item.patient?.full_name||"Patient"; const hmo=item.patient?.hmo_name||"Private"; return (<div key={item.id} className="p-4 flex justify-between items-center hover:bg-[#00A69C]/50 transition"><div className="flex gap-3 items-center"><div className="h-10 w-10 rounded-xl overflow-hidden bg-[#00A69C] text-white grid place-items-center font-bold text-xs">{name.charAt(0)}</div><div><p className="text-sm font-black">{name} <Badge variant="outline" className="text-[9px]">{hmo}</Badge></p><p className="text-[11px] text-slate-500">{item.chief_complaint||"Consult"}</p></div></div><Button size="sm" className="rounded-full bg-[#00A69C] hover:bg-[#00857D] text-white text-xs font-black h-9 px-5 shadow" onClick={()=>handleOpenPatient(item)}><Eye className="w-3.5 h-3.5 mr-1.5"/> OPEN</Button></div>); })}</div>}
                </CardContent>
              </Card>
            )}

            
      {/* ===== PATIENT PROFILE - DRAWER, only on button click, never full page ===== */}
      {(view==="review" || view==="consult") && selected && fullProfile && showProfile && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-black/40" onClick={()=>setShowProfile(false)} />
          <div className="relative w-full max-w-[560px] h-full bg-white shadow-2xl overflow-y-auto">
            <div className="sticky top-0 z-10 bg-white border-b px-3 py-2 flex justify-between items-center">
              <button onClick={()=>setShowProfile(false)} className="text-xs font-bold bg-slate-100 px-3 py-2 rounded-full">← Back to Consultation</button>
              <button onClick={()=>setShowProfile(false)} className="text-xs font-bold px-3 py-2 rounded-full border">✕ Close</button>
            </div>
        <PatientProfilePremium
          patient={{ ...(fullProfile as any), ...(selected as any), full_name: (fullProfile as any)?.full_name || (selected as any)?.full_name || (selected as any)?.name, hospital_number: (fullProfile as any)?.hospital_number || (fullProfile as any)?.hospital_no || (selected as any)?.hospital_number, phone: (fullProfile as any)?.phone || (selected as any)?.phone }}
          hospitalName={hospitalName}
          doctorName={doctorName}
          onClose={()=>{ setShowProfile(false); }}
        />
          </div>
        </div>
      )}
      {(view==="review" || view==="consult") && selected && !fullProfile && showProfile && (
        <div className="p-4 bg-amber-50 border rounded-xl text-sm font-bold">Loading patient profile…</div>
      )}
{view==="review" && !selected && (
              <Card className="rounded-[22px] border-amber-200 shadow-xl">
                <CardHeader className="bg-amber-50 border-b flex flex-row justify-between py-3"><CardTitle className="text-sm font-black flex items-center gap-2"><EyeIcon className="w-4 h-4 text-amber-600"/> Waiting for Review ({filteredReview.length})</CardTitle><Button size="sm" variant="outline" className="rounded-full h-8 text-xs" onClick={()=>setView("queue")}>Back to Queue</Button></CardHeader>
                <CardContent className="p-0 max-h-[600px] overflow-auto">
                  {filteredReview.length===0?<div className="p-16 text-center"><ClipboardList className="w-10 h-10 mx-auto text-amber-300 mb-3"/><p className="text-sm text-slate-600 font-bold">No patients waiting for review</p></div>:<div className="divide-y">{filteredReview.map((item:any)=>{ const name=item.patient?.full_name||"Patient"; return (<div key={item.id} className="p-4 flex justify-between items-center hover:bg-amber-50/50"><div className="flex gap-3 items-center"><div className="h-10 w-10 rounded-xl bg-amber-500 text-white grid place-items-center font-bold text-xs">{name.charAt(0)}</div><div><p className="text-sm font-black">{name}</p><p className="text-[11px] text-slate-500">{item.chief_complaint||"Review"}</p></div></div><div className="flex gap-1.5"><Button size="sm" className="rounded-full bg-amber-600 hover:bg-amber-700 text-white text-xs font-black h-9 px-5 shadow" onClick={()=>handleOpenPatient(item)}><EyeIcon className="w-3.5 h-3.5 mr-1.5"/> REVIEW</Button><Button size="sm" variant="outline" className="rounded-full text-[11px] h-8 px-4 font-bold" onClick={()=>window.location.href=`/hospital-patients?patient=${item.hospital_patient_id||item.patient?.id}`}>👤 View Patient Profile</Button></div></div>); })}</div>}
                </CardContent>
              </Card>
            )}

            {view==="consult" && selected && (
              <Card className="rounded-[22px] border-blue-200 shadow-2xl bg-white border-2 overflow-hidden">
                <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-50 border-b py-3 flex flex-row justify-between">
                  <div className="flex gap-3 items-center">
                    <Button size="sm" variant="outline" className="rounded-full h-8 px-3 text-xs font-bold mr-1" onClick={handleBackToQueue}>← Go Back</Button>
                    <div className="h-14 w-14 rounded-2xl overflow-hidden bg-blue-600 text-white grid place-items-center font-black text-lg border-2 border-white shadow">{selected.patient?.full_name?.charAt(0)}</div>
                    <div>
                      <CardTitle className="text-sm font-black">{selected.patient?.full_name} • {getTariff().displayType}</CardTitle>
                      <p className="text-[11px] text-slate-600 mt-1">Complaint: {chiefComplaint || selected.chief_complaint||"General"}</p>
                    </div>
                  </div>
                  <div className="flex gap-2 items-center"><Button size="sm" variant="outline" className="rounded-full h-8 px-3 text-xs font-bold border-blue-300" onClick={()=>setShowProfile(true)}>👤 View Patient Profile</Button><Button size="icon" variant="ghost" className="rounded-full" onClick={handleBackToQueue}><X className="w-4 h-4"/></Button></div>
                </CardHeader>
                <CardContent className="p-0 space-y-0">
                  {/* ===== PREMIUM ATTACHED LAB & SCAN RESULTS - ONLY UI ADDITION ===== */}
                  {(view==="review" && (attachedResults?.all || []).filter((o:any)=>["completed","ready","reported"].includes(String(o.status||"").toLowerCase())).length>0) && (
                    <div className="p-4 bg-[#F4F7F9] border-b border-[#0056D2]/10">
                      <div className="rounded-[16px] border border-[#0056D2]/15 bg-white shadow-sm overflow-hidden">
                        <div className="bg-gradient-to-r from-[#0056D2] to-[#0056D2] p-4 text-white flex justify-between items-center">
                          <div className="flex items-center gap-2">
                            <div className="h-8 w-8 rounded-xl bg-white/20 grid place-items-center"><ClipboardCheck className="w-5 h-5"/></div>
                            <div>
                              <p className="text-[13px] font-black">📋 Attached Lab & Scan Results for Final Consultation</p>
                              <p className="text-[11px] text-blue-50">All sent results automatically linked to reviewed profile</p>
                            </div>
                          </div>
                          <Badge className="bg-white text-[#0056D2] font-black text-[11px] rounded-full px-3">{(attachedResults?.all || []).length} RESULTS</Badge>
                        </div>
                        <div className="p-4 grid md:grid-cols-2 gap-3 max-h-[320px] overflow-auto">
                          {(attachedResults?.all || []).map((order:any, idx:number) => (
                            <div key={idx} onClick={()=>{ const u=(order as any).image_url||(order as any).file_url||(order as any).result_url; if(u) window.open(u,"_blank"); else toast.success("Result: "+(typeof order.result==="string"?order.result:JSON.stringify(order.result||"Ready"))); }} className="rounded-xl border border-slate-200 bg-[#FFFFFF] p-3 shadow-sm hover:shadow-md transition cursor-pointer hover:border-blue-600" title="Click to open result">
                              <div className="flex justify-between items-start">
                                <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${order.order_kind==='scan' ? 'bg-blue-100 text-blue-700' : 'bg-amber-100 text-amber-700'}`}>
                                  {order.order_kind==='scan' ? '🩻 SCAN' : '🧪 LAB'} • {order.status?.toUpperCase()}
                                </span>
                                <span className="text-[10px] text-slate-500">{new Date(order.created_at).toLocaleDateString()} {new Date(order.created_at).toLocaleTimeString()}</span>
                              </div>
                              <p className="text-[12px] font-bold text-[#0056D2] mt-2">{order.tests?.join(', ') || order.test_name || 'Test'}</p>
                              {order.result && <div className="mt-2 text-[11px] bg-white border rounded-lg p-2"><span className="text-slate-500">Result:</span> <span className="font-semibold">{typeof order.result === 'string' ? order.result : JSON.stringify(order.result)}</span></div>}
                              {order.notes && <p className="text-[11px] mt-1 text-slate-600 italic">{order.notes}</p>}
                              {order.image_url && <img src={order.image_url} alt="scan" className="mt-2 rounded-lg w-full h-24 object-cover border"/>}
                              {order.status === 'completed' && <div className="mt-2 flex items-center gap-1 text-[10px] font-bold text-[#0056D2]"><CheckCircle className="w-3 h-3"/> Result Ready for Treatment</div>}
                            </div>
                          ))}
                        </div>
                        <div className="bg-[#0056D2] text-white p-3 flex justify-between items-center text-[11px]">
                          <span className="font-medium">✅ {(attachedResults?.all || []).filter((o:any)=>["completed","ready","reported"].includes(String(o.status||"").toLowerCase())).length} Ready — Click any result to open</span>
                          <span className="text-blue-100 text-[10px]">Auto-synced from Lab/Radiology</span>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="p-3 flex flex-wrap gap-2 bg-gradient-to-r from-indigo-50 to-blue-50 border-b">
                    <Button size="sm" className={`rounded-full h-9 px-4 text-xs font-black gap-1 shadow ${listening?"bg-red-600 text-white":"bg-[#0056D2] hover:bg-[#0056D2] text-white"}`} onClick={toggleVoice}>{listening?<><MicOff className="w-3 h-3"/> Stop</>:<><Mic className="w-3 h-3"/> Voice Fill</>}</Button>
                    <Button size="sm" variant="outline" className="rounded-full h-9 px-4 text-xs font-black gap-1 bg-violet-600 hover:bg-violet-700 text-white shadow" disabled={aiLoading} onClick={runAiSuggest}><Brain className="w-3 h-3"/> AI Assist</Button>
                  </div>

                  {/* ===== ONE BOX ONLY - WHO ICD-10 STANDARD API ===== */}
                  <div className="p-4 space-y-2 border-b bg-blue-50/30 border-blue-100">
                    <Label className="text-[11px] font-black flex items-center gap-2"><ClipboardList className="w-4 h-4 text-[#0056D2]"/> Diagnosis - WHO ICD-10 (Standard API Only) {icdLoading && <Loader2 className="w-3.5 h-3.5 animate-spin"/>}</Label>
                    <div className="relative">
                      <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/>
                      <Input 
                        value={icdSearch} 
                        onChange={e=>searchICD(e.target.value)} 
                        placeholder="Search WHO ICD-10 Standard - e.g. Typhoid A01.0, Malaria B54, Diabetes E11" 
                        className="pl-10 h-10 text-sm rounded-xl bg-white border-blue-200 border-2 shadow-sm focus:border-blue-600"
                      />
                    </div>
                    {icdResults.length>0 && (
                      <div className="border-2 border-blue-200 rounded-xl max-h-[240px] overflow-auto bg-white shadow-xl text-sm">
                        <div className="p-2 bg-blue-50 text-[11px] font-black text-[#0056D2] border-b sticky top-0">{icdResults.length} WHO results - Standard API {icdLoading ? "(Searching...)" : ""}</div>
                        {icdResults.map((icd:any)=>(
                          <div key={icd.code} className="p-3 hover:bg-blue-50 flex justify-between border-b cursor-pointer group" onClick={()=>{ if(!diagnoses.find(d=>d.code===icd.code)) setDiagnoses([...diagnoses, icd]); setIcdSearch(""); setIcdResults([]); }}>
                            <span className="font-medium"><b className="text-[#0056D2]">{icd.code}</b> {icd.description}</span>
                            <Plus className="w-4 h-4 text-blue-600 group-hover:bg-blue-600 group-hover:text-white rounded-full p-0.5"/>
                          </div>
                        ))}
                      </div>
                    )}
                    {icdSearch.length>1 && icdResults.length===0 && !icdLoading && (
                      <div className="text-[11px] text-slate-500 p-3 border rounded-xl bg-white">No WHO results for "{icdSearch}" - try "typhoid", "malaria", "diabetes", "hypertension"</div>
                    )}
                    <div className="flex flex-wrap gap-2 pt-1">
                      {diagnoses.map((d,i)=><Badge key={i} className="bg-[#0056D2] text-white text-[11px] gap-1.5 pr-1 py-1 px-2.5 rounded-full">{d.code} {d.description} <Button size="icon" variant="ghost" className="h-4 w-4 rounded-full hover:bg-white/20" onClick={()=>setDiagnoses(diagnoses.filter((_,idx)=>idx!==i))}><X className="w-3 h-3"/></Button></Badge>)}
                      {diagnoses.length===0 && <span className="text-[11px] text-slate-500 italic py-1">Type to search WHO ICD-10 Standard - e.g. Typhoid will show A01.0 Typhoid fever</span>}
                    </div>
                  </div>

                  <div className="p-0 border-y bg-white">
                    <div className="bg-[#f8fafc] border-b px-4 py-3 flex justify-between items-center">
                      <div className="flex items-center gap-2"><div className="h-8 w-8 rounded-xl bg-[#00A69C] text-white grid place-items-center shadow"><ClipboardList className="w-4 h-4"/></div><div><p className="text-[12px] font-black text-slate-800">Clinical Assessment & Patient Complaint</p><p className="text-[10px] text-slate-500">Complete history and physical findings</p></div></div><Badge className="bg-white border text-slate-600 text-[10px]">SOAP NOTE</Badge>
                    </div>
                    <div className="p-4 space-y-4">
                      <div className="grid md:grid-cols-12 gap-3">
                        <div className="md:col-span-7"><Label className="text-[10px] font-bold uppercase text-slate-600 flex items-center gap-1"><FileText className="w-3 h-3"/> Chief Complaint *</Label><Textarea value={chiefComplaint} onChange={e=>setChiefComplaint(e.target.value)} placeholder="e.g. Fever, headache and body weakness for 3 days..." className="min-h-[80px] text-[12px] mt-1 bg-slate-50 border-slate-200 rounded-xl focus:bg-white"/></div>
                        <div className="md:col-span-5 grid grid-cols-2 gap-3">
                          <div className="space-y-2"><Label className="text-[10px] font-bold uppercase text-slate-600">Duration</Label><Input value={duration} onChange={e=>setDuration(e.target.value)} placeholder="e.g. 3 days" className="h-9 text-xs rounded-lg bg-slate-50" /><Label className="text-[10px] font-bold uppercase text-slate-600">Onset</Label><Select value={onset} onValueChange={setOnset}><SelectTrigger className="h-8 text-xs rounded-lg bg-slate-50"><SelectValue/></SelectTrigger><SelectContent><SelectItem value="Acute">Acute</SelectItem><SelectItem value="Chronic">Chronic</SelectItem><SelectItem value="Recurrent">Recurrent</SelectItem><SelectItem value="Sudden">Sudden</SelectItem></SelectContent></Select></div>
                          <div className="space-y-2"><Label className="text-[10px] font-bold uppercase text-slate-600">Severity</Label><Select value={severity} onValueChange={setSeverity}><SelectTrigger className="h-9 text-xs rounded-lg bg-slate-50"><SelectValue/></SelectTrigger><SelectContent><SelectItem value="Mild">Mild</SelectItem><SelectItem value="Moderate">Moderate</SelectItem><SelectItem value="Severe">Severe</SelectItem><SelectItem value="Critical">Critical</SelectItem></SelectContent></Select><Label className="text-[10px] font-bold uppercase text-slate-600">Symptoms</Label><div className="flex flex-wrap gap-1">{["Fever","Cough","Vomiting","Diarrhea","Chest pain","Headache","Fatigue","Dizziness"].map(s=>(<Badge key={s} variant="outline" onClick={()=>toggleSymptom(s)} className={`text-[9px] cursor-pointer px-2 py-0.5 rounded-full ${symptoms.includes(s) ? "bg-blue-600 text-white border-blue-600" : "hover:bg-slate-100"}`}>{s} {symptoms.includes(s) ? "✓" : "+"}</Badge>))}</div></div>
                        </div>
                      </div>
                      <div className="grid md:grid-cols-3 gap-3">
                        <div className="rounded-xl border p-3 bg-slate-50/50 shadow-sm"><Label className="text-[10px] font-black uppercase flex items-center gap-1"><History className="w-3 h-3 text-blue-600"/> History & Symptoms</Label><Textarea value={historyText} onChange={e=>setHistoryText(e.target.value)} placeholder="HPI, PMH, Allergies, Social..." className="min-h-[110px] text-[11px] mt-2 bg-white rounded-lg" /></div>
                        <div className="rounded-xl border p-3 bg-white shadow-sm"><Label className="text-[10px] font-black uppercase flex items-center gap-1"><Activity className="w-3 h-3 text-blue-600"/> Physical Examination</Label><Textarea value={examText} onChange={e=>setExamText(e.target.value)} placeholder="O/E: Chest clear, Abd soft..." className="min-h-[110px] text-[11px] mt-2 bg-slate-50 rounded-lg" /><div className="grid grid-cols-3 gap-1 mt-2"><Input placeholder="BP" className="h-7 text-[10px]" defaultValue={selected?.vital?.systolic_bp ? `${selected.vital.systolic_bp}/${selected.vital.diastolic_bp}` : ""} /><Input placeholder="Temp" className="h-7 text-[10px]" defaultValue={selected?.vital?.temperature_c || ""} /><Input placeholder="Pulse" className="h-7 text-[10px]" defaultValue={selected?.vital?.pulse_bpm || ""} /></div></div>
                        <div className="rounded-xl border border-blue-100 p-3 bg-gradient-to-br from-blue-50 to-blue-50 shadow-sm"><Label className="text-[10px] font-black uppercase flex items-center gap-1"><Stethoscope className="w-3 h-3 text-[#0056D2]"/> Additional Diagnosis</Label><Textarea value={addDiagText} onChange={e=>setAddDiagText(e.target.value)} placeholder="Additional impression, differential..." className="min-h-[110px] text-[11px] mt-2 bg-white rounded-lg border-blue-100" /><div className="mt-2 flex flex-wrap gap-1">{diagnoses.map((d:any,i:number)=>(<Badge key={i} className="bg-[#0056D2] text-white text-[8px] rounded-full">{d.code}</Badge>))}</div></div>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 space-y-2 border-b">
                    <Label className="text-[11px] font-black flex items-center gap-1"><Stethoscope className="w-4 h-4"/> Procedure</Label>
                    <div className="relative"><Search className="w-3 h-3 absolute left-2 top-1/2 -translate-y-1/2 text-slate-400"/><Input value={procedureSearch} onChange={e=>searchProcedures(e.target.value)} onFocus={()=>searchProcedures(procedureSearch)} placeholder="Search procedures" className="pl-7 h-8 text-xs rounded-lg bg-white border-blue-200"/></div>
                    {procedureResults.length>0 && <div className="border rounded-lg max-h-[120px] overflow-auto bg-white shadow text-xs">{procedureResults.map((p:any,i)=><div key={i} className="p-2 hover:bg-blue-50 flex justify-between border-b cursor-pointer" onClick={()=>{ if(!procedures.find(x=>x.name===p.name)){ setProcedures([...procedures, p]); } setProcedureSearch(""); setProcedureResults([]); }}><span>{p.name} • </span><Plus className="w-3 h-3"/></div>)}</div>}
                    <div className="flex flex-wrap gap-1">{procedures.map((p,i)=><Badge key={i} variant="outline" className="text-[10px] bg-blue-50 gap-1 pr-1">{p.name}  <Button size="icon" variant="ghost" className="h-3 w-3" onClick={()=>setProcedures(procedures.filter((_,idx)=>idx!==i))}><X className="w-2 h-2"/></Button></Badge>)}</div>
                  </div>

                  <div className="bg-white">
                    <div className="bg-[#0056D2] text-white px-4 py-2 font-black text-sm flex justify-between items-center"><span>Drugs Prescribed</span><Badge className="bg-white text-[#0056D2] text-[10px]">{prescriptionRows.length} drugs</Badge></div>
                    <div className="p-3 bg-slate-50 border-b flex gap-2 items-center"><div className="flex-1 relative"><Search className="w-3 h-3 absolute left-2 top-1/2 -translate-y-1/2 text-slate-400"/><Input value={drugSearch} onChange={e=>searchDrugs(e.target.value)} onFocus={()=>searchDrugs(drugSearch)} placeholder={getTariff().isPrivate ? "Search drugs" : `Search drugs - ${getTariff().hmo}`} className="pl-7 h-9 text-xs rounded-lg bg-white border-blue-100"/></div></div>
                    {drugResults.length>0 && <div className="mx-3 border rounded-xl max-h-[180px] overflow-auto bg-white shadow-xl text-xs">{drugResults.map((d:any,i:number)=><div key={i} className="p-2 hover:bg-blue-50 flex justify-between border-b cursor-pointer" onClick={()=>addPrescriptionRow(d)}><div><p className="font-bold">{d.name}</p><p className="text-[10px] text-slate-500">{d.code} • </p></div><Plus className="w-4 h-4 text-blue-600"/></div>)}</div>}
                    <div className="overflow-x-auto"><table className="w-full text-[11px]"><thead className="bg-[#EDE7FF] text-[#0056D2] font-bold"><tr><th className="p-2 text-left border">Drug Code</th><th className="p-2 text-left border min-w-[180px]">Drug Description</th><th className="p-2 text-center border">Type</th><th className="p-2 text-center border">Qty Once</th><th className="p-2 text-center border">Time Freq</th><th className="p-2 text-center border">Freq Period</th><th className="p-2 text-center border">Presc Period</th><th className="p-2 text-center border">Total Qty</th><th className="p-2 border">Action</th></tr></thead><tbody>{prescriptionRows.length===0?<tr><td colSpan={9} className="p-6 text-center text-slate-400 text-xs">No drugs yet</td></tr>:prescriptionRows.map((row)=><tr key={row.id} className="hover:bg-yellow-50/50"><td className="p-1 border"><Input value={row.drug_code} onChange={e=>updateRow(row.id,"drug_code",e.target.value)} className="h-7 text-[11px] w-[70px]"/></td><td className="p-1 border"><div className="font-bold text-xs">{row.drug_description}</div><div className="text-[9px] text-slate-500"></div></td><td className="p-1 border"><Select value={row.route} onValueChange={v=>updateRow(row.id,"route",v)}><SelectTrigger className="h-7 text-[11px] w-[130px]"><SelectValue/></SelectTrigger><SelectContent>{MED_TYPE_OPTIONS.map(([v,l])=><SelectItem key={v} value={v} className="text-[11px]">{l}</SelectItem>)}</SelectContent></Select></td><td className="p-1 border"><Select value={row.qty_once} onValueChange={v=>updateRow(row.id,"qty_once",v)}><SelectTrigger className="h-7 text-[11px] w-[70px]"><SelectValue/></SelectTrigger><SelectContent>{QTY_ONCE_OPTIONS.map(o=><SelectItem key={o} value={o} className="text-[11px]">{o}</SelectItem>)}</SelectContent></Select></td><td className="p-1 border"><Select value={row.time_freq} onValueChange={v=>updateRow(row.id,"time_freq",v)}><SelectTrigger className="h-7 text-[11px] w-[70px]"><SelectValue/></SelectTrigger><SelectContent>{TIME_FREQ_OPTIONS.map(o=><SelectItem key={o} value={o} className="text-[11px]">{o}</SelectItem>)}</SelectContent></Select></td><td className="p-1 border"><Select value={row.freq_period} onValueChange={v=>updateRow(row.id,"freq_period",v)}><SelectTrigger className="h-7 text-[11px] w-[60px]"><SelectValue/></SelectTrigger><SelectContent>{FREQ_PERIOD_OPTIONS.map(o=><SelectItem key={o} value={o} className="text-[11px]">{o}</SelectItem>)}</SelectContent></Select></td><td className="p-1 border"><div className="flex items-center gap-1"><Select value={row.presc_period} onValueChange={v=>updateRow(row.id,"presc_period",v)}><SelectTrigger className="h-7 text-[11px] w-[60px]"><SelectValue/></SelectTrigger><SelectContent>{PRESC_PERIOD_OPTIONS.map(o=><SelectItem key={o} value={o} className="text-[11px]">{o}</SelectItem>)}</SelectContent></Select><span className="text-[10px]">Day</span></div></td><td className="p-1 border"><Input value={row.total_qty} onChange={e=>updateRow(row.id,"total_qty",e.target.value)} className="h-7 text-[11px] w-[50px] font-bold"/></td><td className="p-1 border"><Button size="icon" variant="ghost" className="h-6 w-6" onClick={()=>setPrescriptionRows(prescriptionRows.filter(r=>r.id!==row.id))}><Trash2 className="w-3 h-3 text-red-500"/></Button></td></tr>)}</tbody></table></div>
                    {prescriptionRows.length>0 && <div className="p-3 bg-amber-50 border-t flex flex-col md:flex-row gap-2 justify-between items-center"><div className="text-[11px]"><p className="font-bold">Selected: {prescriptionRows.length} drugs</p><p className="text-slate-600">Patient: {selected.patient?.full_name}</p></div><Button disabled={savingRx||rxSent} onClick={sendPrescriptionsToPharmacy} className={`rounded-full h-9 text-xs font-black px-6 ${rxSent?"bg-blue-600":"bg-[#0056D2] hover:bg-[#0056D2]"} text-white`}>{savingRx?<><Loader2 className="w-4 h-4 mr-2 animate-spin"/> Sending...</>:rxSent?<><PackageCheck className="w-4 h-4 mr-2"/> ✓ Sent</>:<><Pill className="w-4 h-4 mr-2"/> Send {prescriptionRows.length} Drugs</>}</Button></div>}
                  </div>

                  <div className="grid md:grid-cols-2 gap-0 border-t">
                    <div className="p-4 space-y-2 border-r"><Label className="text-xs font-black flex items-center gap-2"><FlaskConical className="w-4 h-4"/> Lab Tests</Label><div className="relative"><Search className="w-3 h-3 absolute left-2 top-1/2 -translate-y-1/2 text-slate-400"/><Input value={labSearch} onChange={e=>searchLabs(e.target.value)} onFocus={()=>searchLabs(labSearch)} placeholder="Search labs" className="pl-7 h-8 text-xs bg-white rounded-lg"/></div>{labResults.length>0 && <div className="border rounded-lg max-h-[120px] overflow-auto bg-white shadow text-xs">{labResults.map((l:any,i:number)=><div key={i} className="p-2 hover:bg-amber-50 flex justify-between border-b cursor-pointer" onClick={()=>{ if(!labs.find((x:any)=>x.name===l.name)){ setLabs([...labs, l]); } setLabSearch(""); setLabResults([]); }}><span>{l.name} • </span><Plus className="w-3 h-3"/></div>)}</div>}<div className="flex flex-wrap gap-1">{labs.map((l:any,i:number)=><Badge key={i} variant="outline" className="text-[10px] gap-1 pr-1">{l.name}  <Button size="icon" variant="ghost" className="h-3 w-3" onClick={()=>setLabs(labs.filter((_,idx)=>idx!==i))}><X className="w-2 h-2"/></Button></Badge>)}</div><Button size="sm" disabled={sendingDiag==="lab"||labs.length===0} onClick={()=>sendLabsNow("lab")} className="h-7 rounded-full bg-primary text-primary-foreground text-[11px] font-bold"><Send className="w-3 h-3 mr-1"/>{sendingDiag==="lab"?"Sending…":`Send to Lab (${labs.length})`}</Button></div>
                    <div className="p-4 space-y-2"><Label className="text-xs font-black flex items-center gap-2"><Scan className="w-4 h-4"/> Scans & Imaging</Label><div className="relative"><Search className="w-3 h-3 absolute left-2 top-1/2 -translate-y-1/2 text-slate-400"/><Input value={scanSearch} onChange={e=>searchScans(e.target.value)} onFocus={()=>searchScans(scanSearch)} placeholder="Search scans" className="pl-7 h-8 text-xs bg-white rounded-lg"/></div>{scanResults.length>0 && <div className="border rounded-lg max-h-[120px] overflow-auto bg-white shadow text-xs">{scanResults.map((s:any,i:number)=><div key={i} className="p-2 hover:bg-blue-50 flex justify-between border-b cursor-pointer" onClick={()=>{ if(!scans.find((x:any)=>x.name===s.name)){ setScans([...scans, s]); } setScanSearch(""); setScanResults([]); }}><span>{s.name} • </span><Plus className="w-3 h-3"/></div>)}</div>}<div className="flex flex-wrap gap-1">{scans.map((s:any,i:number)=><Badge key={i} variant="outline" className="text-[10px] gap-1 pr-1">{s.name}  <Button size="icon" variant="ghost" className="h-3 w-3" onClick={()=>setScans(scans.filter((_,idx)=>idx!==i))}><X className="w-2 h-2"/></Button></Badge>)}</div><Button size="sm" disabled={sendingDiag==="radiology"||scans.length===0} onClick={()=>sendLabsNow("radiology")} className="h-7 rounded-full bg-primary text-primary-foreground text-[11px] font-bold"><Send className="w-3 h-3 mr-1"/>{sendingDiag==="radiology"?"Sending…":`Send to Radiology (${scans.length})`}</Button></div>
                  </div>

                  <div className="p-4 border-t">
                    <Label className="text-[11px] font-black mb-2 block">Clinical Notes - WHO Standard Only</Label>
                    <Textarea value={note} onChange={e=>setNote(e.target.value)} placeholder="Additional clinical notes..." className="min-h-[80px] text-xs"/>
                  </div>

                  <div className="p-4 bg-slate-50 border-t flex justify-between items-center">
                    <Button variant="outline" className="rounded-full h-9 text-xs" onClick={handleBackToQueue}>Back to Queue</Button>
                    <Button disabled={saving} onClick={finishConsultation} className="rounded-full bg-[#00A69C] hover:bg-[#00857D] text-white h-9 px-8 text-xs font-black">{saving?<><Loader2 className="w-4 h-4 mr-2 animate-spin"/> Saving...</>:<><CheckCircle className="w-4 h-4 mr-2"/> Finish Consultation</>}</Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>

    </HospitalPortalShell>
  );
}
