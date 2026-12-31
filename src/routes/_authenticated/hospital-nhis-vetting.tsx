import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useHospital } from "@/hooks/use-hospital";
import { toast } from "sonner";
export const Route = createFileRoute("/_authenticated/hospital-nhis-vetting")({
  head: () => ({ meta: [
    { title: "NHIA & HMO Pending Vetting — D-Coramed" },
    { name: "description", content: "Review hospital insurance requests awaiting NHIA and HMO approval." },
    { property: "og:title", content: "NHIA & HMO Pending Vetting — D-Coramed" },
    { property: "og:description", content: "Review hospital insurance requests awaiting NHIA and HMO approval." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Page,
});
const HMO=(p:any)=>p?.hmo_name||p?.hmo_company||p?.hmo_provider||p?.hmo_label||p?.hmo||p?.insurance_type||p?.payer_name||"NHIA";
const ENROLLEE=(p:any)=>p?.hmo_enrollee_id||p?.nhis_id||p?.nhis_number||p?.hmo_reference||p?.dependant_hmo_id||p?.hmo_id||"";
const MRN = (p:any)=> p?.mrn || p?.file_no || p?.hospital_no || p?.patient_no || "";

// ===== COLORFUL BULK COLORS - each patient bulk gets its own color =====
const BULK_COLORS=[
  {head:"bg-[#ede9fe]", avatar:"bg-[#7c3aed]", ring:"border-[#7c3aed]", chip:"bg-[#7c3aed] text-white"},
  {head:"bg-[#ccfbf1]", avatar:"bg-[#0f766e]", ring:"border-[#0f766e]", chip:"bg-[#0f766e] text-white"},
  {head:"bg-[#ffedd5]", avatar:"bg-[#ea580c]", ring:"border-[#ea580c]", chip:"bg-[#ea580c] text-white"},
  {head:"bg-[#fce7f3]", avatar:"bg-[#db2777]", ring:"border-[#db2777]", chip:"bg-[#db2777] text-white"},
  {head:"bg-[#dcfce7]", avatar:"bg-[#15803d]", ring:"border-[#15803d]", chip:"bg-[#15803d] text-white"},
  {head:"bg-[#e0e7ff]", avatar:"bg-[#4338ca]", ring:"border-[#4338ca]", chip:"bg-[#4338ca] text-white"},
  {head:"bg-[#ffe4e6]", avatar:"bg-[#e11d48]", ring:"border-[#e11d48]", chip:"bg-[#e11d48] text-white"},
  {head:"bg-[#cffafe]", avatar:"bg-[#0891b2]", ring:"border-[#0891b2]", chip:"bg-[#0891b2] text-white"},
];
const bulkColor=(key:string)=>{ let h=0; const s=String(key||""); for(let i=0;i<s.length;i++) h=(h*31+s.charCodeAt(i))>>>0; return BULK_COLORS[h%BULK_COLORS.length]; };
const deptStyle=(dept:string)=> dept==="PHARMACY" ? "bg-[#0f766e] text-white" : dept==="LAB" ? "bg-[#7c3aed] text-white" : "bg-[#ea580c] text-white";
const deptRow=(dept:string)=> dept==="PHARMACY" ? "bg-[#f0fdfa]" : dept==="LAB" ? "bg-[#f5f3ff]" : "bg-[#fff7ed]";

// ===== FIX: REAL DIAGNOSIS - not chief_complaint =====
// Doctor selects diagnosis in Doctor page. It can be in:
// - hospital_encounters.diagnosis / diagnosis_code / primary_diagnosis / assessment / clinical_diagnosis
// - hospital_clinical_notes.diagnosis / diagnoses (saved by the Doctor page)
// - fallback: chief_complaint (labelled as Complaint, not Diagnosis)
function getDiagnosisForEncounter(enc:any, diagRowsForEnc:any[]){
  if(!enc && (!diagRowsForEnc || !diagRowsForEnc.length)) return { text: "", has: false };
  const fromEnc = enc?.diagnosis || enc?.primary_diagnosis || enc?.clinical_diagnosis || enc?.assessment || enc?.final_diagnosis || enc?.doctor_diagnosis || "";
  const code = enc?.diagnosis_code || enc?.icd_code || enc?.icd10_code || enc?.diagnosis_icd || "";
  const savedDiagnoses = (diagRowsForEnc || []).flatMap((note:any) => {
    const structured = Array.isArray(note?.diagnoses) ? note.diagnoses.map((d:any) => {
      if (typeof d === "string") return d;
      const name = d?.diagnosis || d?.diagnosis_name || d?.description || d?.name || "";
      const code = d?.icd10_code || d?.code || "";
      return name ? (code ? `${code} - ${name}` : name) : code;
    }) : [];
    return [note?.diagnosis, ...structured];
  }).map((value:any) => String(value || "").trim()).filter(Boolean);
  const fromTable = [...new Set(savedDiagnoses)].join("; ");
  const text = [code && fromEnc ? `${code} - ${fromEnc}` : (fromEnc || code), fromTable].filter(Boolean).join("; ");
  if(text) return { text, has: true };
  // No real diagnosis - do NOT pretend chief_complaint is diagnosis
  const complaint = enc?.chief_complaint || "";
  return { text: complaint ? `Complaint: ${complaint} (NO DIAGNOSIS ENTERED)` : "", has: false, complaint };
}
function getPayer(pat:any, r:any){
  const p = String(pat?.payer_type || r?.payer_type || pat?.hmo_name || "").toLowerCase();
  if(p==="hmo") return "hmo";
  if(p==="nhia"||p==="nhia"||p.includes("nhia")||p.includes("nhia")) return "nhia";
  if(p==="private") return "private";
  const h = String(pat?.hmo_name||pat?.hmo_provider||"").toLowerCase();
  if(h && h!=="private" && !h.includes("nhia") && !h.includes("nhia")) return "hmo";
  return "private";
}
function getRole(ctx:any){
  const candidates = [
    ctx?.staff?.role, ctx?.staffRole, ctx?.role, ctx?.userRole, ctx?.user?.role,
    ctx?.profile?.role, ctx?.currentStaff?.role, ctx?.session?.role,
    typeof window !== "undefined" ? localStorage.getItem("staff_role") : "",
    typeof window !== "undefined" ? localStorage.getItem("role") : "",
    typeof window !== "undefined" ? localStorage.getItem("user_role") : "",
    typeof window !== "undefined" ? localStorage.getItem("hospital_role") : "",
  ];
  for (const c of candidates) {
    const v = String(c || "").trim().toLowerCase();
    if (v) return v;
  }
  return "";
}
function Page(){
  const navigate=useNavigate(); const ctx=useHospital(); const hospitalId=(ctx.hospital as any)?.id;
  const [rx,setRx]=useState<any[]>([]); const [diag,setDiag]=useState<any[]>([]); const [encMap,setEncMap]=useState<Record<string,any>>({}); const [patMap,setPatMap]=useState<Record<string,any>>({});
  const [loading,setLoading]=useState(true); const [busy,setBusy]=useState<string|null>(null); const [search,setSearch]=useState(""); const [filter,setFilter]=useState<"all"|"pharmacy-ready"|"pharmacy-waiting"|"lab"|"radiology">("all");
  const [rejectReason,setRejectReason]=useState<Record<string,string>>({}); const [note,setNote]=useState("");
  // ===== NEW: patient bulk closed first, click name to open services =====
  const [expanded,setExpanded]=useState<Record<string,boolean>>({});
  // ===== NEW: Menu - Pending vs Seen =====
  const [view,setView]=useState<"pending"|"seen">("pending");
  const [diagRows,setDiagRows]=useState<any[]>([]);
  const [invoices,setInvoices]=useState<any[]>([]);
  const [seenSearch,setSeenSearch]=useState("");
  const [expandedSeen,setExpandedSeen]=useState<Record<string,boolean>>({});

  const role = getRole(ctx);
  const isCashier = ["cashier", "reception_cashier", "billing", "accountant", "accounts", "cashier_officer"].includes(role);
  useEffect(() => {
    if (isCashier) {
      toast.error("Cashier cannot access NHIA Vetting — returning to Cashier Dashboard.");
      navigate({ to: "/hospital-billing" as never });
    }
  }, [isCashier, navigate]);

  const load=async()=>{ if(!hospitalId) return; setLoading(true);
    const {data:pres}=await supabase.from("hospital_prescriptions").select("*").eq("hospital_id",hospitalId).order("created_at",{ascending:false}).limit(500);
    const {data:encs}=await supabase.from("hospital_encounters").select("*,patient:hospital_patients(*)").eq("hospital_id",hospitalId).order("created_at",{ascending:false}).limit(500);
    const m:Record<string,any>={}; const pm:Record<string,any>={}; (encs||[]).forEach((e:any)=>{ m[e.id]=e; if(e.patient) pm[e.hospital_patient_id]=e.patient; }); setEncMap(m);
    const {data:pats}=await supabase.from("hospital_patients").select("*").eq("hospital_id",hospitalId).limit(500);
    (pats||[]).forEach((p:any)=>{ if(!pm[p.id]) pm[p.id]=p; }); setPatMap(pm); setRx(pres||[]);
    const {data:d}=await supabase.from("hospital_diagnostic_orders").select("*").eq("hospital_id",hospitalId).order("created_at",{ascending:false}).limit(500); setDiag(d||[]);
    // Doctor diagnoses are stored with the encounter's clinical notes.
    const {data:diagT}=await supabase.from("hospital_clinical_notes").select("encounter_id, diagnosis, diagnoses").eq("hospital_id",hospitalId).order("created_at",{ascending:false}).limit(500); setDiagRows(diagT||[]);
    const {data:inv}=await supabase.from("hospital_invoices").select("*").eq("hospital_id",hospitalId).order("created_at",{ascending:false}).limit(500); setInvoices(inv||[]);
    setLoading(false);
  };
  useEffect(()=>{ if(!isCashier) load(); },[hospitalId, isCashier]);
  useEffect(()=>{
    if(!hospitalId || isCashier) return;
    let t:any=null;
    const reloadSoon=()=>{ if(t) clearTimeout(t); t=setTimeout(()=>{ void load(); },300); };
    const ch = supabase.channel(`nhia-vetting-live-${hospitalId}`)
      .on("postgres_changes",{event:"*",schema:"public",table:"hospital_prescriptions",filter:`hospital_id=eq.${hospitalId}`},reloadSoon)
      .on("postgres_changes",{event:"*",schema:"public",table:"hospital_diagnostic_orders",filter:`hospital_id=eq.${hospitalId}`},reloadSoon)
      .on("postgres_changes",{event:"*",schema:"public",table:"hospital_encounters",filter:`hospital_id=eq.${hospitalId}`},reloadSoon)
      .on("postgres_changes",{event:"*",schema:"public",table:"hospital_clinical_notes",filter:`hospital_id=eq.${hospitalId}`},reloadSoon)
      .subscribe();
    return ()=>{ if(t) clearTimeout(t); void supabase.removeChannel(ch); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[hospitalId, isCashier]);
  const amt=(r:any)=> Number(r.unit_price_kobo||r.price_kobo||0)/100 || Number(r.amount||r.total||r.total_amount||0) || 0;
  const isInsurancePatient=(pat:any,r:any)=>{ if(!pat) return true; const pt=String(pat.payer_type||r?.payer_type||"").toLowerCase(); if(["nhia","hmo","nhia"].includes(pt)) return true; if(pt==="private" && !pat.hmo_name && !pat.hmo_company && !pat.hmo_provider && !pat.nhis_id && !pat.hmo_enrollee_id) return false; if(pat.hmo_name||pat.hmo_company||pat.nhis_id||pat.hmo_enrollee_id) return true; return pt!=="private"; };
  const diagForEnc=(encId:string)=> diagRows.filter((d:any)=> d.encounter_id===encId);

  const pharmacyItems=useMemo(()=>rx.filter((r:any)=>{ const pat=encMap[r.encounter_id]?.patient||patMap[r.hospital_patient_id]; const payer=getPayer(pat,r); if(payer==="nhia") return false; if(payer!=="hmo") return false; if(!isInsurancePatient(pat,r)) return false; const st=String(r.status||"").toLowerCase(); const rel=String(r.release_status||"").toLowerCase(); const vet=String(r.nhis_vetting_status||"").toLowerCase(); if(["approved","approved_nhis","vetted","dispensed","rejected","rejected_nhis","cancelled"].includes(st) || ["approved","rejected"].includes(vet)) return false; if(vet==="pending") return true; return ["awaiting_vetting","pending","pending_vetting","pending_nhis_approval","awaiting_nhis","awaiting_nhis_vetting","sent_to_nhis","pharmacy_confirmed","awaiting_bill","requested","awaiting_pharmacy","awaiting_release"].includes(rel) || ["awaiting_vetting","pending","pending_vetting","pending_nhis_approval","awaiting_nhis"].includes(st) || !!r.pharmacy_vetted_at; }).map((r:any)=>{ const pat=encMap[r.encounter_id]?.patient||patMap[r.hospital_patient_id]; const enc=encMap[r.encounter_id]; const dg=getDiagnosisForEncounter(enc, diagForEnc(r.encounter_id)); const ready=!!r.pharmacy_vetted_at||["awaiting_nhis","awaiting_nhis_vetting","sent_to_nhis","pharmacy_confirmed"].includes(String(r.release_status||"").toLowerCase()); const vetted=r.nhis_vetting_status||""; return {id:r.id,kind:"PHARMACY",dept:"PHARMACY",patient:pat?.full_name||pat?.name||"Patient",mrn:MRN(pat),hmo:HMO(pat),nhia:ENROLLEE(pat),phone:pat?.phone||"",diagnosis:dg.text,hasDiagnosis:dg.has,complaint:enc?.chief_complaint||"",amount:amt(r),service:`${r.medication} ${r.dosage||""} x${r.quantity||1}`,createdAt:r.created_at,encounterId:r.encounter_id,patientId:pat?.id||r.hospital_patient_id,ready,pharmacyNote:r.pharmacy_note||"",vetting:vetted,payer_type:"hmo"}; }),[rx,encMap,patMap,diagRows]);
  const diagItems=useMemo(()=>diag.filter((d:any)=>{ const pat=encMap[d.encounter_id]?.patient||patMap[d.hospital_patient_id]||patMap[d.patient_id]; const payer=getPayer(pat,d); if(payer==="private") return false; if(!isInsurancePatient(pat,d)) return false; const st=String(d.status||"").toLowerCase(); const vet=String(d.nhis_vetting_status||"").toLowerCase(); if(["approved","approved_nhis","vetted","rejected","rejected_nhis","cancelled","completed","done"].includes(st) || ["approved","rejected"].includes(vet)) return false; return true; }).map((d:any)=>{ const pat=encMap[d.encounter_id]?.patient||patMap[d.hospital_patient_id]||patMap[d.patient_id]; const enc=encMap[d.encounter_id]; const dg=getDiagnosisForEncounter(enc, diagForEnc(d.encounter_id)); const dept=String(d.order_kind||"").toLowerCase()==="scan"||/scan|x-ray|ultrasound|mri|ct/i.test(String(d.test_name||""))?"RADIOLOGY":"LAB"; const service=Array.isArray(d.tests)?d.tests.join(", "):(d.tests||d.test_name||"Diagnostic"); return {id:d.id,kind:"DIAGNOSTIC",dept,patient:pat?.full_name||pat?.name||"Patient",mrn:MRN(pat),hmo:HMO(pat),nhia:ENROLLEE(pat),phone:pat?.phone||"",diagnosis:dg.text,hasDiagnosis:dg.has,complaint:enc?.chief_complaint||"",amount:Number(d.amount||d.total||d.total_amount||0)||0,service,createdAt:d.created_at,encounterId:d.encounter_id,patientId:pat?.id||encMap[d.encounter_id]?.hospital_patient_id||d.hospital_patient_id,ready:true,pharmacyNote:"",vetting:d.nhis_vetting_status||"",payer_type:getPayer(pat,d)}; }).filter(Boolean),[diag,encMap,patMap,diagRows]);
  const allItems=[...pharmacyItems,...diagItems];
  const groups=useMemo(()=>{ const map=new Map<string,any>(); allItems.forEach((it:any)=>{ const key=`${it.patientId||it.mrn}__${it.encounterId||"no-enc"}`; if(!map.has(key)) map.set(key,{key,patient:it.patient,mrn:it.mrn,hmo:it.hmo,nhia:it.nhia,phone:it.phone,diagnosis:it.diagnosis,hasDiagnosis:it.hasDiagnosis,complaint:it.complaint,createdAt:it.createdAt,items:[]}); const g=map.get(key); if(!g.diagnosis && it.diagnosis) g.diagnosis=it.diagnosis; if(it.hasDiagnosis) g.hasDiagnosis=true; g.items.push(it); }); return [...map.values()].map((g:any)=>({ ...g, total:g.items.filter((x:any)=>x.ready).reduce((s:any,x:any)=>s+x.amount,0), readyCount:g.items.filter((x:any)=>x.ready).length, waitingCount:g.items.filter((x:any)=>!x.ready).length, days:Math.max(0,Math.floor((Date.now()-new Date(g.createdAt).getTime())/86400000)) })); },[allItems]);
  const filtered=groups.filter((g:any)=>{ if(filter==="pharmacy-ready"&&!g.items.some((x:any)=>x.kind==="PHARMACY"&&x.ready)) return false; if(filter==="pharmacy-waiting"&&!g.items.some((x:any)=>x.kind==="PHARMACY"&&!x.ready)) return false; if(filter==="lab"&&!g.items.some((x:any)=>x.dept==="LAB")) return false; if(filter==="radiology"&&!g.items.some((x:any)=>x.dept==="RADIOLOGY")) return false; if(search&&!`${g.patient} ${g.mrn} ${g.hmo} ${g.nhia} ${g.phone} ${g.diagnosis} ${g.items.map((x:any)=>x.service).join(" ")}`.toLowerCase().includes(search.toLowerCase())) return false; return true; });

  // ===== NEW: SEEN NHIA PATIENTS - full history + full bill =====
  const seenGroups=useMemo(()=>{
    const map=new Map<string,any>();
    Object.values(encMap).forEach((enc:any)=>{
      const pat=enc.patient || patMap[enc.hospital_patient_id];
      if(!pat) return;
      const payer=getPayer(pat, enc);
      if(payer==="private") return;
      if(!isInsurancePatient(pat, enc)) return;
      const key=`${enc.hospital_patient_id}__${enc.id}`;
      const dg=getDiagnosisForEncounter(enc, diagForEnc(enc.id));
      const encRx=rx.filter((r:any)=> r.encounter_id===enc.id || r.hospital_patient_id===enc.hospital_patient_id && String(r.created_at||"").slice(0,10)===String(enc.created_at||"").slice(0,10));
      const encDiag=diag.filter((d:any)=> d.encounter_id===enc.id || d.hospital_patient_id===enc.hospital_patient_id && String(d.created_at||"").slice(0,10)===String(enc.created_at||"").slice(0,10));
      const encInv=invoices.filter((i:any)=> i.encounter_id===enc.id || (i.hospital_patient_id===enc.hospital_patient_id && String(i.created_at||"").slice(0,10)===String(enc.created_at||"").slice(0,10)));
      const rxTotal=encRx.reduce((s:any,r:any)=> s + (Number(r.unit_price_kobo||0)/100 || Number(r.amount||r.total||0) || 0),0);
      const diagTotal=encDiag.reduce((s:any,d:any)=> s + (Number(d.amount||d.total||d.total_amount||0)||0),0);
      const invTotal=encInv.reduce((s:any,i:any)=> s + (Number(i.total_kobo||0)/100 || Number(i.total||i.amount||0) || 0),0);
      const paidTotal=encInv.reduce((s:any,i:any)=> s + (Number(i.amount_paid_kobo||0)/100 || Number(i.amount_paid||0) || 0),0);
      const billTotal= invTotal>0 ? invTotal : (rxTotal+diagTotal);
      map.set(key,{
        key, patient:pat.full_name||pat.name||"Patient", mrn:MRN(pat), hmo:HMO(pat), nhia:ENROLLEE(pat), phone:pat.phone||"", payer,
        diagnosis:dg.text, hasDiagnosis:dg.has, complaint:enc.chief_complaint||"",
        stage:enc.stage||enc.status||"—", createdAt:enc.created_at,
        rx:encRx, diag:encDiag, invoices:encInv,
        rxTotal, diagTotal, billTotal, paidTotal, balance: Math.max(0, billTotal-paidTotal),
        vettingStatus: [...encRx, ...encDiag].map((x:any)=> x.nhis_vetting_status||x.status||"").join(", "),
      });
    });
    let list=[...map.values()].sort((a:any,b:any)=> new Date(b.createdAt).getTime()-new Date(a.createdAt).getTime());
    if(seenSearch) list=list.filter((g:any)=> `${g.patient} ${g.mrn} ${g.hmo} ${g.nhia} ${g.phone} ${g.diagnosis} ${g.rx.map((x:any)=>x.medication).join(" ")} ${g.diag.map((x:any)=>x.test_name||x.tests).join(" ")}`.toLowerCase().includes(seenSearch.toLowerCase()));
    return list;
  },[encMap, patMap, rx, diag, invoices, diagRows, seenSearch]);

  const vetRequest = async (it: any, approve: boolean, reason: string) => {
    if(approve && !it.hasDiagnosis){
      throw new Error("Cannot approve - NO DIAGNOSIS entered by Doctor. Ask Doctor to add diagnosis first.");
    }
    if (!hospitalId) throw new Error("Hospital access is required");
    const payer = it.payer_type || "hmo";
    const copayNote = payer === "nhia" ? "Approved by NHIA Desk - NHIA covers 100% of Labs/Radiology. NO co-pay, NO billing. Send straight to Lab/Radiology." : "Approved by HMO Desk - HMO covers 100%. No payment needed. Send to Dept to perform/dispense.";
    if (it.kind === "PHARMACY") {
      if (approve) {
        const { error } = await supabase.from("hospital_prescriptions").update({ nhis_vetting_status: "approved", vetted_at: new Date().toISOString(), vetting_note: copayNote, copay_percent: 0 } as never).eq("id", it.id);
        if (error) throw error;
      } else {
        const { error: rpcErr } = await supabase.rpc("hms_reject_insurance_rx", { _hospital_id: hospitalId, _rx_id: it.id, _reason: reason });
        if (rpcErr) {
          const msg = String((rpcErr as any)?.message || "");
          if (msg.toLowerCase().includes("function") || msg.toLowerCase().includes("does not exist") || msg.toLowerCase().includes("could not find")) {
            const { error } = await supabase.from("hospital_prescriptions").update({ nhis_vetting_status: "rejected", vetted_at: new Date().toISOString(), vetting_note: reason } as never).eq("id", it.id);
            if (error) throw error;
          } else { throw rpcErr; }
        }
      }
    } else {
      if (approve) {
        const { error } = await supabase.from("hospital_diagnostic_orders").update({ nhis_vetting_status: "approved", vetted_at: new Date().toISOString(), vetting_note: copayNote, copay_percent: 0 } as never).eq("id", it.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("hospital_diagnostic_orders").update({ nhis_vetting_status: "rejected", vetted_at: new Date().toISOString(), vetting_note: reason } as never).eq("id", it.id);
        if (error) throw error;
      }
    }
  };
  const vetOne=async(it:any, approve:boolean)=>{ let reason=""; if(!approve){ reason=(rejectReason[it.kind+it.id]||"").trim() || prompt(`Deny ${it.service} for ${it.patient} - Reason of denial?`,"Not covered by NHIA / HMO") || ""; if(!reason) return; } setBusy(it.kind+it.id); try{ await vetRequest(it,approve,reason); await load(); }catch(e:any){ alert("Vetting failed: "+e.message); } setBusy(null); };
  const vetGroupReady=async(g:any)=>{ if(!g.hasDiagnosis) return alert("Cannot approve - NO DIAGNOSIS entered by Doctor for this patient. Ask Doctor to add diagnosis first."); const ready=g.items.filter((x:any)=>x.ready); if(!ready.length) return alert("No ready services - Pharmacy has not sent drugs yet."); if(!confirm(`Approve ALL READY for ${g.patient}? (${ready.length})`)) return; setBusy(g.key); try{ for(const it of ready){ await vetRequest(it,true,note); } await load(); alert(`Approved ${ready.length} service(s) - No payment needed, send to Dept.`); }catch(e:any){ alert(e.message); } setBusy(null); };
  const go=(to:string)=>navigate({to:to as never});
  const readyTotal=allItems.filter((x:any)=>x.ready).length; const waitingPharmacy=allItems.filter((x:any)=>x.kind==="PHARMACY"&&!x.ready).length;

  if (isCashier) {
    return (<div className="min-h-screen bg-gradient-to-br from-[#7c3aed] via-[#0056D2] to-[#0f766e] flex items-center justify-center p-4"><div className="bg-white rounded-2xl p-6 max-w-sm w-full text-center shadow-xl"><div className="font-black text-lg">Cashier cannot access NHIA Vetting</div><p className="text-sm text-gray-500 mt-1">Returning you to Cashier Dashboard…</p><button type="button" onClick={()=>go("/hospital-billing")} className="mt-4 bg-[#7c3aed] text-white px-4 py-2 rounded-full font-bold text-sm cursor-pointer">Go to Cashier Dashboard →</button></div></div>);
  }

  return (<div className="min-h-screen bg-gradient-to-br from-[#0f766e] via-[#0056D2] to-[#7c3aed] pb-4">
    <div className="bg-[#1e1b4b] text-white px-3 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sticky top-0 z-10 shadow-lg"><div className="flex items-center gap-2"><button type="button" onClick={()=>go("/hospital-nhis-desk")} className="bg-white/15 rounded-lg px-2 py-1 cursor-pointer">←</button><span className="font-black text-sm">🛡️ NHIA PENDING VETTING — GROUPED BULK</span></div><div className="flex flex-wrap gap-2"><button type="button" onClick={()=>go("/hospital-nhis-desk")} className="bg-white text-[#1e1b4b] px-3 py-1.5 rounded-full font-bold text-xs cursor-pointer">NHIA Desk</button><button type="button" onClick={()=>go("/hospital-pharmacy")} className="bg-[#0f766e] text-white px-3 py-1.5 rounded-full font-bold text-xs cursor-pointer">💊 Pharmacy</button><button type="button" onClick={()=>go("/hospital-billing")} className="bg-[#f59e0b] text-black px-3 py-1.5 rounded-full font-bold text-xs cursor-pointer">Billing →</button><button type="button" onClick={()=>go("/hospital-billing-approved")} className="bg-[#db2777] text-white px-3 py-1.5 rounded-full font-bold text-xs cursor-pointer">Approved Bills →</button></div></div>
    <div className="bg-[#fef3c7] border-l-8 border-[#f59e0b] mx-2 mt-2 rounded-lg px-3 py-2 text-[11px] text-[#92400e] shadow"><b>Flow:</b> Doctor Diagnosis → NHIA Vetting sees Diagnosis → Approve → Dept. NHIA Labs/Radiology → NHIA Desk Approve → straight to Lab/Rad, ₦0, NO co-pay. HMO (all) → NHIA Desk Approve → straight to Dept, ₦0. NHIA Drugs → Pharmacy → Cashier 10% — NEVER in this page. Billing writes billing fields.</div>

    <div className="mx-2 mt-2 flex flex-wrap gap-2">
      <button type="button" onClick={()=>setView("pending")} className={`px-4 py-2 rounded-full text-xs font-black cursor-pointer shadow ${view==="pending"?"bg-[#f59e0b] text-black":"bg-white/20 text-white"}`}>⏳ Pending Vetting ({groups.length})</button>
      <button type="button" onClick={()=>setView("seen")} className={`px-4 py-2 rounded-full text-xs font-black cursor-pointer shadow ${view==="seen"?"bg-[#db2777] text-white":"bg-white/20 text-white"}`}>📋 All NHIA Patients Seen ({seenGroups.length}) — Full Treatment + Full Bill</button>
    </div>

    {view==="pending" && (<div className="bg-[#f8fafc] m-2 rounded-3xl p-3 shadow-xl">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-[#7c3aed] text-white rounded-2xl p-3 shadow"><div className="text-[11px] text-white/80 font-bold">👥 Bulk Groups</div><div className="font-black text-lg">{groups.length} patients • {allItems.length} services</div><div className="text-[11px] font-bold bg-white/20 rounded-full px-2 py-0.5 inline-block mt-1">Ready: {readyTotal}</div></div>
        <div className="bg-[#f59e0b] text-white rounded-2xl p-3 shadow"><div className="text-[11px] text-white/90 font-bold">⏳ Drugs Waiting Pharmacy (HMO only)</div><div className="font-black text-2xl">{waitingPharmacy}</div></div>
        <div className="bg-[#0f766e] text-white rounded-2xl p-3 shadow"><div className="text-[11px] text-white/80 font-bold">💊 Drugs Ready (HMO only)</div><div className="font-black text-2xl">{allItems.filter((x:any)=>x.kind==="PHARMACY"&&x.ready).length}</div></div>
        <div className="bg-[#db2777] text-white rounded-2xl p-3 shadow"><div className="text-[11px] text-white/80 font-bold">🔬 Lab / Radiology Direct</div><div className="font-black text-2xl">{allItems.filter((x:any)=>x.kind==="DIAGNOSTIC").length}</div></div>
      </div>
      <div className="flex flex-wrap gap-2 mt-3">{[{k:"all",label:"All",cls:"bg-[#7c3aed] text-white border-[#7c3aed]"},{k:"pharmacy-ready",label:"💊 Drugs Ready",cls:"bg-[#0f766e] text-white border-[#0f766e]"},{k:"pharmacy-waiting",label:"⏳ Waiting Pharmacy",cls:"bg-[#f59e0b] text-black border-[#f59e0b]"},{k:"lab",label:"🔬 Lab",cls:"bg-[#4338ca] text-white border-[#4338ca]"},{k:"radiology",label:"🩻 Radiology",cls:"bg-[#ea580c] text-white border-[#ea580c]"}].map((f:any)=>(<button type="button" key={f.k} onClick={()=>setFilter(f.k)} className={`px-3 py-1.5 rounded-full text-xs font-black border-2 cursor-pointer ${filter===f.k?f.cls:"bg-white text-gray-700 border-gray-200"}`}>{f.label}</button>))}</div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mt-4"><div className="font-black text-sm text-[#1e1b4b]">👥 PENDING VETTING — CLICK PATIENT NAME TO OPEN SERVICES</div><div className="flex flex-wrap gap-2"><button type="button" onClick={()=>setExpanded(Object.fromEntries(filtered.map((g:any)=>[g.key,true])))} className="bg-[#0f766e] text-white px-3 py-2 rounded-full text-[11px] font-black cursor-pointer">▼ Expand All</button><button type="button" onClick={()=>setExpanded({})} className="bg-[#e11d48] text-white px-3 py-2 rounded-full text-[11px] font-black cursor-pointer">▲ Collapse All</button><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search patient / MRN / HMO / NHIA ID / diagnosis / service..." className="border-2 border-[#c4b5fd] rounded-full px-3 py-2 text-xs w-full sm:w-80 bg-white" /></div></div>

      <div className="space-y-3 mt-3">{filtered.map((g:any)=>{ const c=bulkColor(g.key); const open=!!expanded[g.key]; return (
        <div key={g.key} className={`border-2 ${c.ring} rounded-2xl overflow-hidden bg-white shadow`}>
          {/* ===== NAME FIRST - click to open bulk ===== */}
          <div className={`${c.head} p-3`}>
            <button type="button" onClick={()=>setExpanded((s:any)=>({...s,[g.key]:!s[g.key]}))} className="w-full text-left cursor-pointer">
              <div className="flex items-start gap-3">
                <div className={`${c.avatar} text-white w-12 h-12 rounded-full flex items-center justify-center font-black text-xl shrink-0 shadow`}>{String(g.patient||"P").trim().charAt(0).toUpperCase()}</div>
                <div className="flex-1 min-w-0">
                  <div className="font-black text-lg leading-tight text-[#111827]">{g.patient} <span className="text-sm">{open?"▲":"▼"}</span></div>
                  <div className="text-[11px] font-bold text-gray-600">{open?"Tap name to close services":"👆 Tap name to see services needing vetting"}</div>
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    <span className="bg-white border rounded-full px-2 py-0.5 text-[11px] font-bold">MRN: {g.mrn||"—"}</span>
                    <span className={`${c.chip} rounded-full px-2 py-0.5 text-[11px] font-black`}>HMO: {g.hmo}</span>
                    <span className="bg-white border rounded-full px-2 py-0.5 text-[11px] font-bold">NHIA / Enrollee ID: {g.nhia||"— NOT ATTACHED"}</span>
                    {g.phone?<span className="bg-white border rounded-full px-2 py-0.5 text-[11px]">📞 {g.phone}</span>:null}
                    {g.hasDiagnosis?<span className="bg-[#15803d] text-white rounded-full px-2 py-0.5 text-[11px] font-black">🩺 Diagnosis attached</span>:<span className="bg-[#dc2626] text-white rounded-full px-2 py-0.5 text-[11px] font-black">⚠ NO DIAGNOSIS</span>}
                  </div>
                  <div className="text-[11px] text-gray-700 font-bold mt-1.5">{g.items.length} service(s) in this bulk • <span className="text-[#15803d]">Ready: {g.readyCount}</span> • <span className="text-[#b45309]">Waiting Pharmacy: {g.waitingCount}</span> • {g.days} day(s) • Ready Total: {g.total>0?`₦${g.total.toLocaleString()}`:"Tariff / To be billed"}</div>
                </div>
                <div className="text-right shrink-0 hidden sm:block"><div className={`${c.avatar} text-white rounded-xl px-3 py-2 font-black`}>{g.items.length}</div><div className="text-[10px] font-bold text-gray-600 mt-0.5">services</div></div>
              </div>
            </button>
            <div className="flex justify-end mt-2">
              <button type="button" disabled={busy===g.key || !g.hasDiagnosis} onClick={()=>vetGroupReady(g)} className="bg-[#16a34a] text-white px-3 py-2 rounded-lg text-xs font-black whitespace-nowrap cursor-pointer shadow disabled:opacity-50 disabled:cursor-not-allowed">{!g.hasDiagnosis?"🔒 NO DIAGNOSIS - BLOCKED":"✓ APPROVE ALL READY IN THIS BULK"}</button>
            </div>
          </div>

          {/* ===== OPEN BULK: diagnosis + requested services ===== */}
          {open && (<>
            <div className={`m-3 mb-0 rounded-xl p-3 text-[13px] border-2 ${g.hasDiagnosis?"bg-[#dcfce7] border-[#16a34a]":"bg-[#fee2e2] border-[#dc2626]"}`}>
              <b>🩺 Doctor Diagnosis:</b> {g.hasDiagnosis ? <span className="font-black text-[#14532d]">{g.diagnosis}</span> : <span className="font-black text-[#991b1b]">⚠ NO DIAGNOSIS ENTERED BY DOCTOR — Cannot Approve. {g.diagnosis}</span>}
              {g.complaint && <div className="text-gray-600 text-[11px] mt-0.5">Complaint: {g.complaint}</div>}
              <div className="text-[11px] font-bold mt-1 text-gray-700">Requested services for this diagnosis are below 👇</div>
            </div>
            <div className="overflow-x-auto"><table className="w-full text-[11px] min-w-[900px]"><thead><tr className="text-left text-white bg-[#1e1b4b]"><th className="p-2.5">Requested Service</th><th className="p-2.5">🩺 Doctor Diagnosis</th><th className="p-2.5">Dept / Status</th><th className="p-2.5">Amount / Pharmacy Note</th><th className="p-2.5">Reason of Denial</th><th className="p-2.5">Action</th></tr></thead><tbody>{g.items.map((it:any)=>(<tr key={it.kind+it.id} className={`border-t align-top ${deptRow(it.dept)}`}><td className="p-2.5"><b className="text-[12px]">{it.service}</b><br/><span className="text-gray-500">PV-{String(it.id).slice(-8).toUpperCase()}</span><br/><span className="text-[10px] text-[#7c3aed] font-black">{it.vetting?`Vetting: ${it.vetting}`:""}</span></td><td className="p-2.5 min-w-[160px]">{it.hasDiagnosis?<span className="font-bold text-[#14532d]">🩺 {it.diagnosis}</span>:<span className="font-black text-[#991b1b]">⚠ NO DIAGNOSIS{it.diagnosis?` — ${it.diagnosis}`:""}</span>}{it.complaint?<div className="text-gray-500 text-[10px] mt-0.5">Complaint: {it.complaint}</div>:null}</td><td className="p-2.5"><span className={`${deptStyle(it.dept)} inline-block px-2 py-0.5 rounded-full font-black`}>{it.dept}</span><br/>{!it.ready?<span className="inline-block bg-[#f59e0b] text-black px-2 py-0.5 rounded-full font-black mt-1">⏳ Waiting Pharmacy Check</span>:it.kind==="PHARMACY"?<span className="inline-block bg-[#0f766e] text-white px-2 py-0.5 rounded-full font-black mt-1">✓ Pharmacy Sent</span>:<span className="inline-block bg-[#4338ca] text-white px-2 py-0.5 rounded-full font-black mt-1">Direct to NHIA</span>}</td><td className="p-2.5 font-black">{it.amount>0?`₦${it.amount.toLocaleString()}`:"—"}<br/><span className="text-gray-500 font-normal text-[10px]">{it.pharmacyNote||""}</span></td><td className="p-2.5"><input value={rejectReason[it.kind+it.id]||""} onChange={e=>setRejectReason((s:any)=>({...s,[it.kind+it.id]:e.target.value}))} placeholder="Reason if denying this one..." className="border-2 border-[#fecdd3] rounded px-2 py-2 w-full text-[11px] min-w-[140px] bg-white" /></td><td className="p-2.5"><div className="flex gap-1">{it.ready?<><button type="button" disabled={busy===it.kind+it.id || !it.hasDiagnosis} onClick={()=>vetOne(it,true)} className="bg-[#16a34a] text-white px-2.5 py-2 rounded font-black text-[10px] whitespace-nowrap cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed">{!it.hasDiagnosis?"🔒 NO DX":"✓ APPROVE"}</button><button type="button" disabled={busy===it.kind+it.id} onClick={()=>vetOne(it,false)} className="bg-[#dc2626] text-white px-2.5 py-2 rounded font-black text-[10px] whitespace-nowrap cursor-pointer disabled:opacity-50">✕ REJECT</button></>:<span className="text-[10px] text-gray-400 font-bold">Locked — Pharmacy</span>}</div></td></tr>))}</tbody></table></div>
            <div className="bg-[#fef3c7] px-3 py-2 text-[11px]"><b>Bulk:</b> <button type="button" onClick={()=>vetGroupReady(g)} className="bg-[#16a34a] text-white px-3 py-1 rounded font-black cursor-pointer">✓ APPROVED — Approve all READY</button> <span className="text-gray-600">To deny some: use ✕ REJECT per service with reason — rest stay approved. Partial approval.</span></div>
          </>)}
        </div>);})}
      {filtered.length===0 && <div className="border-2 border-dashed border-[#c4b5fd] bg-[#ede9fe] rounded-xl p-6 text-center text-[#5b21b6] font-bold">{loading?"Loading...":"✓ Nothing pending. NHIA Drugs go to Cashier, not here."}</div>}
      <div className="mt-3"><label className="text-xs font-black text-[#1e1b4b]">📝 NHIA Desk Note (added to approvals)</label><input value={note} onChange={e=>setNote(e.target.value)} placeholder="Approval note..." className="w-full border-2 border-[#c4b5fd] rounded-lg px-2 py-2 text-xs mt-1 bg-white" /></div>
      </div>
    </div>)}

    {view==="seen" && (<div className="bg-[#f8fafc] m-2 rounded-3xl p-3 shadow-xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2"><div><div className="font-black text-sm text-[#1e1b4b]">📋 ALL NHIA / HMO PATIENTS SEEN — Full Treatment + Full Bill</div><div className="text-[11px] text-gray-500">Every NHIA/HMO visit: Diagnosis + Drugs + Labs/Radiology + Invoice + Total Bill + Paid + Balance. Tap a patient name to expand.</div></div><input value={seenSearch} onChange={e=>setSeenSearch(e.target.value)} placeholder="Search patient / MRN / HMO / diagnosis / drug..." className="border-2 border-[#f9a8d4] rounded-full px-3 py-2 text-xs w-full sm:w-80 bg-white" /></div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-3">
        <div className="bg-[#7c3aed] text-white rounded-2xl p-3 shadow"><div className="text-[11px] text-white/80 font-bold">👥 Total Seen</div><div className="font-black text-lg">{seenGroups.length} visits</div></div>
        <div className="bg-[#0891b2] text-white rounded-2xl p-3 shadow"><div className="text-[11px] text-white/80 font-bold">🧾 Total Bill (All Seen)</div><div className="font-black text-lg">₦{seenGroups.reduce((s:any,g:any)=>s+g.billTotal,0).toLocaleString()}</div></div>
        <div className="bg-[#16a34a] text-white rounded-2xl p-3 shadow"><div className="text-[11px] text-white/80 font-bold">✅ Total Paid</div><div className="font-black text-lg">₦{seenGroups.reduce((s:any,g:any)=>s+g.paidTotal,0).toLocaleString()}</div></div>
        <div className="bg-[#e11d48] text-white rounded-2xl p-3 shadow"><div className="text-[11px] text-white/80 font-bold">⚠ Balance Outstanding</div><div className="font-black text-lg">₦{seenGroups.reduce((s:any,g:any)=>s+g.balance,0).toLocaleString()}</div></div>
      </div>
      <div className="space-y-3 mt-3">{seenGroups.map((g:any)=>{
        const open=!!expandedSeen[g.key]; const c=bulkColor(g.key);
        return (<div key={g.key} className={`border-2 ${c.ring} rounded-2xl overflow-hidden bg-white shadow`}>
          <button type="button" onClick={()=>setExpandedSeen((s:any)=>({...s,[g.key]:!s[g.key]}))} className={`w-full text-left ${c.head} p-3 cursor-pointer`}>
            <div className="flex flex-wrap justify-between gap-2"><div className="flex items-start gap-3"><div className={`${c.avatar} text-white w-11 h-11 rounded-full flex items-center justify-center font-black text-lg shrink-0 shadow`}>{String(g.patient||"P").trim().charAt(0).toUpperCase()}</div><div><div className="font-black text-base">{g.patient} <span className="text-xs font-normal text-gray-500">• {new Date(g.createdAt).toLocaleString("en-NG")}</span></div><div className="flex flex-wrap gap-1.5 mt-1"><span className="bg-white border rounded-full px-2 py-0.5 text-[11px] font-bold">MRN: {g.mrn||"—"}</span><span className={`${c.chip} rounded-full px-2 py-0.5 text-[11px] font-black`}>{g.payer.toUpperCase()}: {g.hmo}</span><span className="bg-white border rounded-full px-2 py-0.5 text-[11px] font-bold">Enrollee: {g.nhia||"—"}</span>{g.phone?<span className="bg-white border rounded-full px-2 py-0.5 text-[11px]">📞 {g.phone}</span>:null}<span className="bg-white border rounded-full px-2 py-0.5 text-[11px]">Stage: {g.stage}</span></div><div className={`mt-1.5 text-[12px] ${g.hasDiagnosis?"text-[#14532d] font-bold":"text-[#991b1b] font-black"}`}>🩺 Diagnosis: {g.hasDiagnosis?g.diagnosis:`⚠ NO DIAGNOSIS — ${g.diagnosis||g.complaint||"—"}`}</div></div></div><div className="text-right text-[11px]"><div className="font-black text-base">Bill: ₦{g.billTotal.toLocaleString()}</div><div className="text-[#15803d] font-bold">Paid: ₦{g.paidTotal.toLocaleString()}</div><div className="text-[#dc2626] font-bold">Balance: ₦{g.balance.toLocaleString()}</div><div className="text-gray-600 font-bold mt-1">{open?"▲ Collapse":"▼ Tap name: Expand Full Treatment ▼"}</div></div></div>
          </button>
          {open && (<div className="p-3 space-y-3 text-[11px]">
            <div className={`rounded-xl p-3 text-[13px] border-2 ${g.hasDiagnosis?"bg-[#dcfce7] border-[#16a34a]":"bg-[#fee2e2] border-[#dc2626]"}`}><b>🩺 Doctor Diagnosis:</b> {g.hasDiagnosis?<span className="font-black text-[#14532d]">{g.diagnosis}</span>:<span className="font-black text-[#991b1b]">⚠ NO DIAGNOSIS — {g.diagnosis||g.complaint||"—"}</span>}</div>
            <div className="grid md:grid-cols-2 gap-3">
              <div className="border-2 border-[#99f6e4] bg-[#f0fdfa] rounded-xl p-2"><b>💊 Drugs Prescribed ({g.rx.length}) — ₦{g.rxTotal.toLocaleString()}</b><ul className="mt-1 space-y-1">{g.rx.length===0?<li className="text-gray-500">No drugs</li>:g.rx.map((r:any)=>(<li key={r.id} className="border-b pb-1">• {r.medication} {r.dosage||""} x{r.quantity||1} — ₦{(Number(r.unit_price_kobo||0)/100||Number(r.amount||0)).toLocaleString()} • {r.status||""} • Vetting: {r.nhis_vetting_status||"—"}</li>))}</ul></div>
              <div className="border-2 border-[#ddd6fe] bg-[#f5f3ff] rounded-xl p-2"><b>🔬 Labs / Radiology ({g.diag.length}) — ₦{g.diagTotal.toLocaleString()}</b><ul className="mt-1 space-y-1">{g.diag.length===0?<li className="text-gray-500">No labs/radiology</li>:g.diag.map((d:any)=>(<li key={d.id} className="border-b pb-1">• {Array.isArray(d.tests)?d.tests.join(", "):(d.test_name||d.tests||"Test")} ({d.order_kind||""}) — ₦{Number(d.amount||d.total||0).toLocaleString()} • {d.status||""} • Vetting: {d.nhis_vetting_status||"—"}</li>))}</ul></div>
            </div>
            <div className="border-2 border-[#fde68a] bg-[#fffbeb] rounded-xl p-2"><b>🧾 Invoices / Full Bill ({g.invoices.length})</b>{g.invoices.length===0?<div className="text-gray-500 mt-1">No invoice yet — Bill = Drugs + Labs = ₦{g.billTotal.toLocaleString()}</div>:g.invoices.map((inv:any)=>(<div key={inv.id} className="border-b py-1 flex flex-wrap justify-between gap-2"><span>Invoice {String(inv.id).slice(-8).toUpperCase()} • {inv.status||""} • {new Date(inv.created_at).toLocaleDateString("en-NG")}</span><span className="font-bold">Total: ₦{(Number(inv.total_kobo||0)/100||Number(inv.total||0)).toLocaleString()} • Paid: ₦{(Number(inv.amount_paid_kobo||0)/100||Number(inv.amount_paid||0)).toLocaleString()}</span></div>))}<div className="mt-2 flex flex-wrap gap-3 font-black"><span>Total Bill: ₦{g.billTotal.toLocaleString()}</span><span className="text-[#15803d]">Paid: ₦{g.paidTotal.toLocaleString()}</span><span className="text-[#dc2626]">Balance: ₦{g.balance.toLocaleString()}</span></div></div>
            <div className="flex gap-2"><button type="button" onClick={()=>go("/hospital-billing")} className="bg-[#f59e0b] text-black px-3 py-1.5 rounded-full font-black text-[11px] cursor-pointer">Open Billing →</button><button type="button" onClick={()=>go("/hospital-billing-approved")} className="bg-[#db2777] text-white px-3 py-1.5 rounded-full font-black text-[11px] cursor-pointer">Approved Bills →</button></div>
          </div>)}
        </div>);
      })}
      {seenGroups.length===0 && <div className="border-2 border-dashed border-[#f9a8d4] bg-[#fce7f3] rounded-xl p-6 text-center text-[#9d174d] font-bold">{loading?"Loading...":"No NHIA/HMO patients seen yet."}</div>}
      </div>
    </div>)}
    </div>);
}
