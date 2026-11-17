import { createFileRoute, useNavigate, useSearch } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useHospital } from "@/hooks/use-hospital";
import { needsPharmacyVetting } from "@/lib/pharmacy-workflow";

// FIX 1: Accept ?tab= from sidebar. Without this, ?tab=patients was ignored.
type NhisDeskSearch = { tab?: string };
export const Route = createFileRoute("/_authenticated/hospital-nhis-desk")({
  validateSearch: (search: Record<string, unknown>): NhisDeskSearch => {
    const t = typeof search.tab === "string" ? search.tab : "dashboard";
    return { tab: ["vetting","dashboard","patients","history","eligibility","preauth","claims","hmo","copay","reports","captured","register"].includes(t) ? t : "dashboard" };
  },
  component: NhisDesk,
});

// FINAL ROUTING - DO NOT CHANGE:
// NHIS DRUGS -> Pharmacy -> Cashier (10% DRUG co-pay ONLY) -> Dispense. NEVER in this desk.
// NHIS LABS / RADIOLOGY / PROCEDURES -> This Desk Approve -> Drops straight at Lab / Radiology. NO Billing, NO 10%, NO payment.
// HMO (all) -> This Desk Approve -> Drops straight at Dept / Dispense. NO Billing, NO payment.
// PRIVATE (all) -> Cashier (100%). NEVER in this desk.
function getPayer(r: any, pat: any) {
  const rp = String(r?.payer_type || "").toLowerCase().trim();
  if (rp === "hmo" || rp === "insurance" || rp === "claim") return "hmo";
  if (rp === "nhis" || rp === "nhia" || rp.includes("nhis") || rp.includes("nhia")) return "nhis";
  const h = String(pat?.hmo_name || pat?.hmo_provider || "").toLowerCase();
  if (h.includes("nhis") || h.includes("nhia") || pat?.nhis_id) return "nhis";
  if (h && h !== "private" && h !== "-" && h !== "") return "hmo";
  if (pat?.hmo_enrollee_id) return "hmo";
  return "private";
}
function isInNhisDesk(r: any, pat: any, kind: "PHARMACY" | "DIAGNOSTIC") {
  const payer = getPayer(r, pat);
  if (payer === "hmo") return true;
  if (payer === "nhis" && kind === "DIAGNOSTIC") return true;
  if (payer === "nhis" && kind === "PHARMACY") return false;
  return false;
}
const naira = (k: number) => `₦${(k / 100).toLocaleString()}`;
const cleanMed = (s: string) => String(s || "").replace(/\s{2,}/g, " ").trim();

function NhisDesk(){
  const navigate=useNavigate();
  const ctx = useHospital();
  const hospitalId = ctx.hospital?.id ?? null;

  const search = useSearch({ from: "/_authenticated/hospital-nhis-desk" });
  const urlTab = (search as NhisDeskSearch)?.tab || "dashboard";
  const [tab,setTabState]=useState(urlTab);
  useEffect(()=>{ setTabState(urlTab); },[urlTab]);
  const setTab = (next: string) => {
    if (next === tab) return;
    setSelectedEncounterId(null);
    setTabState(next);
    navigate({ to: "/hospital-nhis-desk" as never, search: { tab: next } as never });
  };

  const [rx,setRx]=useState<any[]>([]); const [encMap,setEncMap]=useState<Record<string,any>>({}); const [diag,setDiag]=useState<any[]>([]); const [patMap,setPatMap]=useState<Record<string,any>>({});
  const [loading,setLoading]=useState(true); const [busy,setBusy]=useState<string|null>(null); const [filterDept,setFilterDept]=useState("ALL");

  // --- Patients + History state ---
  const [searchText,setSearchText]=useState("");
  const [payerFilter,setPayerFilter]=useState<"ALL"|"NHIS"|"HMO">("ALL");
  const [statusFilter,setStatusFilter]=useState<"ALL"|"APPROVED"|"PENDING"|"REJECTED">("ALL");
  const [selectedEncounterId,setSelectedEncounterId]=useState<string|null>(null);
  const [invoices,setInvoices]=useState<any[]>([]);

  // --- NEW (ADD ONLY): Date filter so history won't populate the screen ---
  // Default: today only. Change From/To to fetch older history.
  const todayStr = new Date().toISOString().slice(0,10);
  const [dateFrom,setDateFrom]=useState(todayStr);
  const [dateTo,setDateTo]=useState(todayStr);
  const [dateFilterOn,setDateFilterOn]=useState(true);
  const inDateRange = (iso: string) => {
    if (!dateFilterOn) return true;
    if (!iso) return true;
    const d = String(iso).slice(0,10);
    if (dateFrom && d < dateFrom) return false;
    if (dateTo && d > dateTo) return false;
    return true;
  };

  // --- NEW (ADD ONLY): Captured Bills ---
  // One captured record per visit/batch: { encId, capturedBy (staff account name), capturedAt, total, count, patientName, payer }
  type Captured = { encId: string; capturedBy: string; capturedAt: string; total: number; count: number; patientName: string; payer: string; mrn: string };
  const [capturedList,setCapturedList]=useState<Captured[]>([]);
  const [expandedHistoryId,setExpandedHistoryId]=useState<string|null>(null);
  const staffName = (ctx as any)?.staff?.full_name || (ctx as any)?.staff?.name || (ctx as any)?.profile?.full_name || (ctx as any)?.user?.email || (ctx as any)?.staff?.email || "NHIS Desk Staff";
  const capturedKey = `nhis_captured_${hospitalId || "no-hospital"}`;
  useEffect(()=>{ try { const raw = localStorage.getItem(capturedKey); if (raw) setCapturedList(JSON.parse(raw)); } catch {} },[capturedKey]);
  const isCaptured = (encId: string) => capturedList.some(c => c.encId === encId);
  const captureBill = (batch: any) => {
    if (!batch) return;
    if (isCaptured(batch.encId)) { alert(`This bill was already captured by ${capturedList.find(c=>c.encId===batch.encId)?.capturedBy || "staff"}. See Captured Bills.`); return; }
    const rec: Captured = { encId: batch.encId, capturedBy: staffName, capturedAt: new Date().toISOString(), total: batch.total, count: batch.count, patientName: batch.pat?.full_name || "Patient", payer: batch.payer, mrn: batch.pat?.mrn || "—" };
    const next = [rec, ...capturedList];
    setCapturedList(next);
    try { localStorage.setItem(capturedKey, JSON.stringify(next)); } catch {}
    // Try to also save to DB if table exists (ignore if it doesn't)
    try { (supabase as any).from("hospital_nhis_captured_bills").insert({ hospital_id: hospitalId, encounter_id: batch.encId, captured_by_name: staffName, total_kobo: batch.total, item_count: batch.count }).then(()=>{}); } catch {}
    alert(`✓ Bill CAPTURED for ${rec.patientName} (${rec.payer.toUpperCase()}) — Captured by: ${staffName} • ${new Date(rec.capturedAt).toLocaleString()}`);
  };

  // --- NEW (ADD ONLY): Register Patient form ---
  const [regForm,setRegForm]=useState({ full_name:"", mrn:"", nhis_id:"", hmo_name:"", hmo_provider:"", hmo_enrollee_id:"", phone:"", gender:"Female", date_of_birth:"", payer_type:"nhis", address:"" });
  const [regBusy,setRegBusy]=useState(false);
  const [regMsg,setRegMsg]=useState("");
  const registerPatient = async () => {
    if (!hospitalId) { alert("No hospital selected"); return; }
    if (!regForm.full_name.trim()) { alert("Enter patient full name"); return; }
    if (!regForm.nhis_id.trim() && !regForm.hmo_enrollee_id.trim() && !regForm.hmo_name.trim()) { alert("Enter NHIS ID or HMO + Enrollee ID"); return; }
    setRegBusy(true); setRegMsg("");
    const payload: any = {
      hospital_id: hospitalId,
      full_name: regForm.full_name.trim(),
      mrn: regForm.mrn.trim() || `NHIS-${Date.now().toString().slice(-6)}`,
      nhis_id: regForm.nhis_id.trim() || null,
      hmo_name: regForm.hmo_name.trim() || null,
      hmo_provider: regForm.hmo_provider.trim() || regForm.hmo_name.trim() || null,
      hmo_enrollee_id: regForm.hmo_enrollee_id.trim() || null,
      phone: regForm.phone.trim() || null,
      gender: regForm.gender || null,
      date_of_birth: regForm.date_of_birth || null,
      payer_type: regForm.payer_type,
      address: regForm.address.trim() || null,
    };
    const { error } = await supabase.from("hospital_patients").insert(payload);
    setRegBusy(false);
    if (error) { setRegMsg(`❌ ${error.message}`); alert(error.message); return; }
    setRegMsg(`✓ ${payload.full_name} registered successfully (${payload.payer_type.toUpperCase()}).`);
    setRegForm({ full_name:"", mrn:"", nhis_id:"", hmo_name:"", hmo_provider:"", hmo_enrollee_id:"", phone:"", gender:"Female", date_of_birth:"", payer_type:"nhis", address:"" });
    await load();
    setTimeout(()=> setTab("patients"), 600);
  };

  const load=async()=>{ if(!hospitalId) return; setLoading(true);
    const {data:pres}=await supabase.from("hospital_prescriptions").select("id,encounter_id,medication,dosage,quantity,unit_price_kobo,release_status,status,pharmacy_vetted_at,pharmacy_note,payer_type,copay_percent,preauth_code,batch_number,nhis_vetting_status,vetting_note,vetted_at,created_at,frequency,duration,instructions,amount_due_kobo,amount_paid_kobo").eq("hospital_id",hospitalId).order("created_at",{ascending:false}).limit(500);
    const {data:encs}=await supabase.from("hospital_encounters").select("id,stage,created_at,diagnosis,diagnosis_code,chief_complaint,hospital_patient_id,patient:hospital_patients(mrn,full_name,nhis_id,hmo_name,hmo_provider,phone,gender,date_of_birth,address,hmo_enrollee_id,payer_type)").eq("hospital_id",hospitalId).limit(500);
    const m:Record<string,any>={}; const pm:Record<string,any>={}; (encs||[]).forEach((e:any)=>{ m[e.id]=e; if(e.patient) pm[e.hospital_patient_id]=e.patient; }); setEncMap(m);
    const {data:pats}=await supabase.from("hospital_patients").select("id,mrn,full_name,nhis_id,hmo_name,hmo_provider,phone,gender,date_of_birth,address,hmo_enrollee_id,payer_type").eq("hospital_id",hospitalId).limit(1000);
    (pats||[]).forEach((p:any)=>{ if(!pm[p.id]) pm[p.id]=p; }); setPatMap(pm);
    setRx(pres||[]);
    const {data:d}=await supabase.from("hospital_diagnostic_orders").select("*").eq("hospital_id",hospitalId).order("created_at",{ascending:false}).limit(500);
    setDiag(d||[]);
    const {data:inv}=await supabase.from("hospital_invoices").select("id,encounter_id,total_kobo,amount_paid_kobo,status,created_at").eq("hospital_id",hospitalId).order("created_at",{ascending:false}).limit(500);
    setInvoices(inv||[]);
    setLoading(false);
  };
  useEffect(()=>{ load(); },[hospitalId]);
  useEffect(()=>{ if(!hospitalId) return; const ch=supabase.channel("nhis-vetting").on("postgres_changes",{event:"*",schema:"public",table:"hospital_prescriptions"},()=>load()).on("postgres_changes",{event:"*",schema:"public",table:"hospital_diagnostic_orders"},()=>load()).subscribe(); return ()=>{supabase.removeChannel(ch);}; },[hospitalId]);

  const isVetted = (r:any) => ["approved","rejected"].includes(String(r.nhis_vetting_status||"").toLowerCase());

  const pendingRx = useMemo(()=>rx.filter((r:any)=>{
    const enc = encMap[r.encounter_id];
    const pat = enc?.patient || patMap[enc?.hospital_patient_id];
    if (!isInNhisDesk(r, pat, "PHARMACY")) return false;
    return !isVetted(r) && (needsPharmacyVetting(r) || r.release_status==="awaiting_vetting" || r.status==="pending_nhis_approval");
  }),[rx, encMap, patMap]);

  const pendingDiag = useMemo(()=>diag.filter((d:any)=>{
    const pat = patMap[d.hospital_patient_id] || patMap[d.patient_id] || encMap[d.encounter_id]?.patient;
    if (!isInNhisDesk(d, pat, "DIAGNOSTIC")) return false;
    return !isVetted(d) && ["requested","pending_vetting","pending","pending_nhis_approval","awaiting_vetting"].includes(String(d.status||"").toLowerCase());
  }),[diag, patMap, encMap]);

  const pendingAll = useMemo(()=>[
    ...pendingRx.map((r:any)=>({...r,_kind:"PHARMACY",_dept:"PHARMACY",_service:r.medication})),
    ...pendingDiag.map((d:any)=>{ const pat=patMap[d.hospital_patient_id]||patMap[d.patient_id]||encMap[d.encounter_id]?.patient; return {...d,_kind:"DIAGNOSTIC",_dept:String(d.order_kind||"").toLowerCase()==="scan"?"RADIOLOGY":"LAB", _service:Array.isArray(d.tests)?d.tests.join(", "):(d.tests||d.test_name||d.service||"Diagnostic"), _patient:pat, _isPrivate:false}; })
  ],[pendingRx,pendingDiag,patMap,encMap]);
  const filtered = filterDept==="ALL" ? pendingAll : pendingAll.filter((r:any)=>r._dept===filterDept);

  // --- Batches — ONE row per patient visit, ALL orders in that batch ---
  const batches = useMemo(()=>{
    const encIds = [...new Set([...rx.map((r:any)=>r.encounter_id), ...diag.map((d:any)=>d.encounter_id)])].filter(Boolean);
    return encIds.map((encId:string)=>{
      const enc = encMap[encId];
      const pat = enc?.patient || patMap[enc?.hospital_patient_id];
      const itemsRx = rx.filter((r:any)=>r.encounter_id===encId);
      const itemsDiag = diag.filter((d:any)=>d.encounter_id===encId);
      let payer = "private";
      for (const r of [...itemsRx, ...itemsDiag]) { const p = getPayer(r, pat); if (p === "hmo" || p === "nhis") { payer = p; break; } }
      if (payer === "private" && pat) {
        const h = String(pat.hmo_name || pat.hmo_provider || "").toLowerCase();
        if (h.includes("nhis") || h.includes("nhia") || pat.nhis_id) payer = "nhis";
        else if (h && h !== "private") payer = "hmo";
      }
      if (payer !== "nhis" && payer !== "hmo") return null;
      const total = itemsRx.reduce((t:number,r:any)=>t + (Number(r.unit_price_kobo||0) * (r.quantity ?? 1)), 0);
      const due = itemsRx.reduce((t:number,r:any)=>t + (r.amount_due_kobo||0), 0);
      const approved = [...itemsRx, ...itemsDiag].filter((r:any)=> String(r.nhis_vetting_status||"").toLowerCase()==="approved" || r.status==="dispensed" || r.release_status==="vetted" || r.release_status==="paid" || r.release_status==="released").length;
      const pending = [...itemsRx, ...itemsDiag].filter((r:any)=> !isVetted(r) && ["pending_vetting","pending_nhis_approval","requested","pending","awaiting_vetting","awaiting_bill"].includes(String(r.status||""))).length;
      const rejected = [...itemsRx, ...itemsDiag].filter((r:any)=> String(r.nhis_vetting_status||"").toLowerCase()==="rejected" || r.status==="rejected_nhis" || r.status==="requires_doctor_review").length;
      const dispensed = itemsRx.filter((r:any)=>r.status==="dispensed").length;
      return { encId, enc, pat, itemsRx, itemsDiag, payer, total, due, approved, pending, rejected, dispensed, count: itemsRx.length + itemsDiag.length, created_at: enc?.created_at || itemsRx[0]?.created_at || itemsDiag[0]?.created_at || "" };
    }).filter(Boolean).filter((b:any)=>{
      if (payerFilter !== "ALL" && b.payer.toUpperCase() !== payerFilter) return false;
      if (statusFilter === "APPROVED" && b.approved === 0) return false;
      if (statusFilter === "PENDING" && b.pending === 0) return false;
      if (statusFilter === "REJECTED" && b.rejected === 0) return false;
      // NEW: Date filter applies to batches too
      if (!inDateRange(b.created_at)) return false;
      if (!searchText) return true;
      const q = searchText.toLowerCase();
      return `${b.pat?.full_name||""} ${b.pat?.mrn||""} ${b.pat?.nhis_id||""} ${b.pat?.hmo_enrollee_id||""} ${b.pat?.hmo_name||""} ${b.itemsRx.map((x:any)=>x.medication).join(" ")} ${b.itemsDiag.map((x:any)=> Array.isArray(x.tests)?x.tests.join(" "):(x.tests||x.test_name||"")).join(" ")}`.toLowerCase().includes(q);
    }).sort((a:any,b:any)=> new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  },[rx, diag, encMap, patMap, payerFilter, statusFilter, searchText, dateFrom, dateTo, dateFilterOn]);

  const selectedBatch = useMemo(()=> batches.find((b:any)=>b.encId===selectedEncounterId) || null, [batches, selectedEncounterId]);
  const selectedInvoices = useMemo(()=> selectedEncounterId ? invoices.filter((i:any)=>i.encounter_id===selectedEncounterId) : [], [invoices, selectedEncounterId]);

  // --- Approval History (flat, then grouped below in bulk) ---
  const history = useMemo(()=>{
    const all = [
      ...rx.map((r:any)=>{ const enc=encMap[r.encounter_id]; const pat=enc?.patient||patMap[enc?.hospital_patient_id]; return { id:"rx-"+r.id, kind:"PHARMACY", rx:r, diag:null, enc, pat, payer:getPayer(r,pat), created_at:r.created_at, label:r.medication, status: r.status==="dispensed" ? "DISPENSED" : String(r.nhis_vetting_status||"").toLowerCase()==="approved" ? "APPROVED" : String(r.nhis_vetting_status||"").toLowerCase()==="rejected" ? "REJECTED" : r.status==="rejected_nhis" ? "REJECTED" : r.release_status==="vetted" ? "APPROVED" : "PENDING" }; }),
      ...diag.map((d:any)=>{ const pat=patMap[d.hospital_patient_id]||patMap[d.patient_id]||encMap[d.encounter_id]?.patient; return { id:"diag-"+d.id, kind:"DIAGNOSTIC", rx:null, diag:d, enc:encMap[d.encounter_id], pat, payer:getPayer(d,pat), created_at:d.created_at, label:Array.isArray(d.tests)?d.tests.join(", "):(d.tests||d.test_name||d.service||"Diagnostic"), status: String(d.nhis_vetting_status||"").toLowerCase()==="approved" ? "APPROVED" : String(d.nhis_vetting_status||"").toLowerCase()==="rejected" ? "REJECTED" : d.status==="approved" ? "APPROVED" : "PENDING" }; }),
    ].filter((h:any)=> h.payer==="nhis" || h.payer==="hmo")
     .filter((h:any)=> h.status==="APPROVED" || h.status==="REJECTED" || h.status==="DISPENSED")
     .filter((h:any)=>{
       if (payerFilter!=="ALL" && h.payer.toUpperCase()!==payerFilter) return false;
       // NEW: Date filter — this is what stops history from populating the screen
       if (!inDateRange(h.created_at)) return false;
       if (!searchText) return true;
       const q=searchText.toLowerCase();
       return `${h.pat?.full_name||""} ${h.pat?.mrn||""} ${h.label}`.toLowerCase().includes(q);
     })
     .sort((a:any,b:any)=> new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    return all;
  },[rx, diag, encMap, patMap, payerFilter, searchText, dateFrom, dateTo, dateFilterOn]);

  // --- NEW (ADD ONLY): History GROUPED IN BULK — one row per patient visit, not per drug ---
  // Key = encounter_id. Each group = one patient + one visit + ALL services/meds for that visit.
  const historyGrouped = useMemo(()=>{
    const map = new Map<string, any>();
    for (const h of history) {
      const encId = h.enc?.id || h.rx?.encounter_id || h.diag?.encounter_id || "unknown";
      if (!map.has(encId)) {
        const batch = batches.find((b:any)=>b.encId===encId);
        map.set(encId, { encId, pat: h.pat, payer: h.payer, created_at: h.created_at, enc: h.enc, items: [], batch });
      }
      map.get(encId).items.push(h);
    }
    return [...map.values()].sort((a,b)=> new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  },[history, batches]);

  // --- NEW (ADD ONLY): Captured Bills filtered by date + search ---
  const capturedFiltered = useMemo(()=>{
    return capturedList.filter((c:any)=>{
      if (!inDateRange(c.capturedAt)) return false;
      if (payerFilter!=="ALL" && c.payer.toUpperCase()!==payerFilter) return false;
      if (!searchText) return true;
      const q = searchText.toLowerCase();
      return `${c.patientName} ${c.mrn} ${c.capturedBy}`.toLowerCase().includes(q);
    });
  },[capturedList, dateFrom, dateTo, dateFilterOn, payerFilter, searchText]);

  const isMissingFn = (msg:string) => msg.toLowerCase().includes("function") || msg.toLowerCase().includes("does not exist") || msg.toLowerCase().includes("could not find") || msg.toLowerCase().includes("no function");
  async function tryRpcs(calls: Array<{fn:string, params:any}>){
    let lastErr:any = null;
    for (const c of calls){
      const { error } = await supabase.rpc(c.fn as any, c.params as any);
      if (!error) return null;
      lastErr = error;
      if (!isMissingFn(String((error as any)?.message || ""))) return error;
    }
    return lastErr;
  }
  async function vetRx(id:string, action:"approve"|"reject", note:string){
    const noteText = note;
    const rpcErr = await tryRpcs([
      { fn: "hms_vet_prescription", params: { _prescription_id: id, _hospital_id: hospitalId, _action: action, _note: noteText, _reason: noteText } },
      { fn: "hms_approve_insurance_rx", params: { _hospital_id: hospitalId, _rx_id: id, _reason: noteText } },
      { fn: "hms_vet_insurance_rx", params: { _hospital_id: hospitalId, _rx_id: id, _action: action, _reason: noteText } },
      { fn: "hms_reject_insurance_rx", params: { _hospital_id: hospitalId, _rx_id: id, _reason: noteText } },
    ].filter((c) => action === "approve" ? c.fn !== "hms_reject_insurance_rx" : true));
    if (rpcErr && !isMissingFn(String((rpcErr as any)?.message || ""))) return rpcErr as any;
    if (!rpcErr) return null;
    return (await supabase.from("hospital_prescriptions").update({ nhis_vetting_status: action === "approve" ? "approved" : "rejected", vetting_note: noteText } as never).eq("id",id)).error;
  }
  async function vetDiag(id:string, action:"approve"|"reject", note:string){
    const rpcErr = await tryRpcs([
      { fn: "hms_vet_diagnostic_order", params: { _order_id: id, _hospital_id: hospitalId, _action: action, _note: note, _reason: note } },
      { fn: "hms_vet_insurance_diag", params: { _hospital_id: hospitalId, _order_id: id, _action: action, _reason: note } },
    ]);
    if (rpcErr && !isMissingFn(String((rpcErr as any)?.message || ""))) return rpcErr as any;
    if (!rpcErr) return null;
    return (await supabase.from("hospital_diagnostic_orders").update({ nhis_vetting_status: action === "approve" ? "approved" : "rejected", vetting_note: note } as never).eq("id",id)).error;
  }

  const approveRx=async(r:any)=>{ setBusy(r.id); const error=await vetRx(r.id,"approve","Approved by NHIS Desk (HMO) - send to Pharmacy to DISPENSE. No payment needed."); if(error) alert(error.message); else await load(); setBusy(null); };
  const rejectRx=async(r:any)=>{ const reason=prompt("Reject reason? (shown to Doctor + Pharmacy)","Not covered by HMO"); if(!reason) return; setBusy(r.id); const error=await vetRx(r.id,"reject",reason); if(error) alert(error.message); else await load(); setBusy(null); };
  const approveDiag=async(r:any)=>{ 
    const enc = encMap[r.encounter_id]; const pat = r._patient || enc?.patient || patMap[r.hospital_patient_id];
    const payer = getPayer(r, pat);
    const note = payer === "nhis" ? "Approved by NHIS Desk (NHIS) - send straight to Lab/Radiology to perform. NO co-pay, NO billing. NHIS covers 100% of labs/radiology." : "Approved by NHIS Desk (HMO) - send to Lab/Radiology to perform. No payment needed.";
    setBusy(r.id); const error=await vetDiag(r.id,"approve",note); if(error) alert(error.message); else await load(); setBusy(null); 
  };
  const rejectDiag=async(r:any)=>{ const reason=prompt("Reject reason? (shown to Doctor + Lab/Radiology)","Not covered"); if(!reason) return; setBusy(r.id); const error=await vetDiag(r.id,"reject",reason); if(error) alert(error.message); else await load(); setBusy(null); };

  const approveBatch=async(batch:any)=>{
    if(!batch) return;
    setBusy(batch.encId);
    for (const r of batch.itemsRx) {
      const pat = batch.pat;
      if (!isInNhisDesk(r, pat, "PHARMACY")) continue;
      if (isVetted(r)) continue;
      await vetRx(r.id,"approve","Approved by NHIS Desk (HMO) - batch approve - send to Pharmacy to DISPENSE. No payment needed.");
    }
    for (const d of batch.itemsDiag) {
      const pat = batch.pat;
      if (!isInNhisDesk(d, pat, "DIAGNOSTIC")) continue;
      if (isVetted(d)) continue;
      const payer = getPayer(d, pat);
      const note = payer === "nhis" ? "Approved by NHIS Desk (NHIS) - batch approve - send straight to Lab/Radiology. NO co-pay, NO billing." : "Approved by NHIS Desk (HMO) - batch approve - send to Lab/Radiology. No payment needed.";
      await vetDiag(d.id,"approve",note);
    }
    setBusy(null); await load();
  };

  const tabs=[["vetting","🔍 Vetting (Real Queue)"],["dashboard","📊 Dashboard"],["patients","👥 NHIS / HMO Patients"],["history","📜 Approval History"],["captured","🧾 Captured Bills"],["register","➕ Register Patient"],["eligibility","✅ Eligibility"],["preauth","📝 Pre-Auth"],["claims","📋 Claims"],["hmo","🏥 HMO List"],["copay","💳 Copay"],["reports","📈 Reports"]];
  const counts={ PHARMACY: pendingAll.filter((r:any)=>r._dept==="PHARMACY").length, LAB: pendingAll.filter((r:any)=>r._dept==="LAB").length, RADIOLOGY: pendingAll.filter((r:any)=>r._dept==="RADIOLOGY").length };

  // Shared date filter bar — used on Patients / History / Captured so history never floods the screen
  const DateFilterBar = (
    <div className="flex flex-wrap gap-2 items-center bg-blue-50 border border-blue-200 rounded-xl px-3 py-2 text-xs mt-3">
      <span className="font-bold">📅 Filter by Date:</span>
      <label>From <input type="date" value={dateFrom} onChange={e=>setDateFrom(e.target.value)} className="border rounded-lg px-2 py-1 bg-white" /></label>
      <label>To <input type="date" value={dateTo} onChange={e=>setDateTo(e.target.value)} className="border rounded-lg px-2 py-1 bg-white" /></label>
      <button onClick={()=>{ setDateFrom(todayStr); setDateTo(todayStr); setDateFilterOn(true); }} className="bg-white border px-3 py-1.5 rounded-full font-bold">Today</button>
      <button onClick={()=>{ const d=new Date(); d.setDate(d.getDate()-7); setDateFrom(d.toISOString().slice(0,10)); setDateTo(todayStr); setDateFilterOn(true); }} className="bg-white border px-3 py-1.5 rounded-full font-bold">Last 7 Days</button>
      <button onClick={()=>{ const d=new Date(); d.setDate(d.getDate()-30); setDateFrom(d.toISOString().slice(0,10)); setDateTo(todayStr); setDateFilterOn(true); }} className="bg-white border px-3 py-1.5 rounded-full font-bold">Last 30 Days</button>
      <button onClick={()=>setDateFilterOn(v=>!v)} className={`px-3 py-1.5 rounded-full font-bold border ${dateFilterOn ? "bg-[#0056D2] text-white" : "bg-white"}`}>{dateFilterOn ? "✓ Date Filter ON" : "Date Filter OFF (Show All)"}</button>
      <span className="text-gray-500">{dateFilterOn ? `Showing ${dateFrom} → ${dateTo}` : "Showing ALL dates"}</span>
    </div>
  );

  if (selectedBatch) {
    const b:any = selectedBatch; const pat = b.pat; const enc = b.enc;
    const alreadyCaptured = isCaptured(b.encId);
    return (
      <div className="w-full max-w-none min-w-0 overflow-x-hidden bg-[#eef2f2] p-2 sm:p-3 text-[13px]">
        <div className="w-full flex flex-wrap justify-between gap-2 items-center bg-white rounded-xl px-4 py-3 border shadow-sm">
          <button type="button" onClick={()=>setSelectedEncounterId(null)} className="text-xs font-bold border-2 border-black rounded-full px-4 py-2 bg-white">← BACK TO PATIENTS</button>
          <span className="text-xs font-bold bg-[#0056D2] text-white px-3 py-1.5 rounded-full">{b.payer.toUpperCase()} • Visit {String(b.encId).slice(0,8)}</span>
        </div>
        <div className="bg-white rounded-xl p-4 border shadow-sm mt-3">
          <div className="font-bold text-[15px]">👤 Patient Information</div>
          <div className="grid md:grid-cols-3 gap-3 mt-3 text-xs">
            <div className="bg-[#eef2f2] rounded-xl p-3"><div className="text-[11px] text-gray-500 font-bold uppercase">Full Name</div><div className="font-black text-base">{pat?.full_name || "—"}</div><div className="text-gray-600">MRN: {pat?.mrn || "—"}</div></div>
            <div className="bg-[#eef2f2] rounded-xl p-3"><div className="text-[11px] text-gray-500 font-bold uppercase">{b.payer==="nhis" ? "NHIS ID" : "HMO Enrollee ID"}</div><div className="font-black">{b.payer==="nhis" ? (pat?.nhis_id || "—") : (pat?.hmo_enrollee_id || pat?.nhis_id || "—")}</div><div className="text-gray-600">HMO: {pat?.hmo_name || pat?.hmo_provider || "—"}</div></div>
            <div className="bg-[#eef2f2] rounded-xl p-3"><div className="text-[11px] text-gray-500 font-bold uppercase">Payer / Contact</div><div className="font-black">{b.payer.toUpperCase()} • {pat?.payer_type || "—"}</div><div className="text-gray-600">Phone: {pat?.phone || "—"} • Gender: {pat?.gender || "—"} • DOB: {pat?.date_of_birth || "—"}</div></div>
          </div>
          <div className="mt-3 bg-blue-50 border border-blue-200 rounded-xl px-3 py-2 text-xs"><b>🩺 Diagnosis: </b>{enc?.diagnosis || enc?.chief_complaint || "— Not recorded"}{enc?.diagnosis_code ? <span className="ml-2 text-[10px] bg-blue-600 text-white px-2 py-0.5 rounded-full font-bold">{enc.diagnosis_code}</span> : null}<span className="ml-3 text-gray-600">Visit: {enc?.created_at ? new Date(enc.created_at).toLocaleString() : "—"} • Stage: {enc?.stage || "—"}</span></div>
          {pat?.address ? <div className="text-xs text-gray-600 mt-2">Address: {pat.address}</div> : null}
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-3 text-center">
          <div className="bg-white rounded-xl border p-3"><div className="text-[11px] text-gray-500 font-bold">Orders in Batch</div><div className="font-black text-lg">{b.count} ({b.itemsRx.length} drugs + {b.itemsDiag.length} diagnostics)</div></div>
          <div className="bg-white rounded-xl border p-3"><div className="text-[11px] text-gray-500 font-bold">Full Drug Cost</div><div className="font-black text-lg">{naira(b.total)}</div></div>
          <div className="bg-emerald-50 rounded-xl border border-emerald-300 p-3"><div className="text-[11px] text-gray-500 font-bold">{b.payer==="nhis" ? "Patient Copay (Drugs 10% only)" : "Patient Pays (HMO ₦0)"}</div><div className="font-black text-lg text-emerald-700">{naira(b.due)}</div></div>
          <div className="bg-blue-50 rounded-xl border border-blue-300 p-3"><div className="text-[11px] text-gray-500 font-bold">Approved / Dispensed</div><div className="font-black text-lg text-[#0056D2]">{b.approved} approved • {b.dispensed} dispensed</div></div>
        </div>
        <div className="bg-white rounded-xl p-4 border shadow-sm mt-3">
          <div className="flex flex-wrap justify-between gap-2 items-center"><div className="font-bold text-[15px]">💊 Full Treatment — All Orders in This Batch (Visit {String(b.encId).slice(0,8)})</div>{b.pending>0 && <button disabled={busy===b.encId} onClick={()=>approveBatch(b)} className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-xs font-bold">{busy===b.encId ? "APPROVING..." : `✓ APPROVE ALL ${b.pending} PENDING IN BATCH`}</button>}</div>
          <p className="text-xs text-gray-500 mt-1">NHIS Drugs in this batch are shown for full history only — they are vetted in Pharmacy, NOT in this desk. NHIS Labs/Radiology + all HMO orders are vetted here.</p>
          <div className="space-y-2 mt-3">
            {b.itemsRx.map((it:any, idx:number)=>(
              <div key={it.id} className="flex flex-wrap justify-between gap-3 border rounded-xl p-3 bg-white text-xs">
                <div className="min-w-[220px] flex-1"><div className="font-black text-sm">{idx+1}. 💊 {cleanMed(it.medication)}</div><div className="text-gray-600">{[it.dosage, it.frequency, it.duration, it.instructions].filter(Boolean).join(" • ") || "—"}</div><div className="mt-1">Qty: <b>{it.quantity ?? 1}</b> • Unit: <b>{naira(Number(it.unit_price_kobo||0))}</b> • Line: <b>{naira(Number(it.unit_price_kobo||0)*(it.quantity ?? 1))}</b> • Copay: <b>{it.copay_percent}%</b> • Due: <b>{naira(it.amount_due_kobo||0)}</b> • Paid: <b>{naira(it.amount_paid_kobo||0)}</b></div>{it.pharmacy_note ? <div className="text-amber-700 mt-1">Note: {it.pharmacy_note}</div> : null}{it.vetting_note ? <div className="text-blue-700 mt-1">Vetting: {it.vetting_note}</div> : null}{it.preauth_code ? <div className="mt-1">Preauth: <b>{it.preauth_code}</b></div> : null}</div>
                <div className="flex flex-col items-end gap-1"><span className={`px-2 py-1 rounded-full text-[10px] font-bold ${it.status==="dispensed" ? "bg-emerald-600 text-white" : String(it.nhis_vetting_status||"").toLowerCase()==="rejected" || it.status==="rejected_nhis" ? "bg-red-600 text-white" : String(it.nhis_vetting_status||"").toLowerCase()==="approved" || it.release_status==="vetted" ? "bg-blue-600 text-white" : "bg-amber-500 text-white"}`}>{it.status==="dispensed" ? "✓ DISPENSED" : String(it.nhis_vetting_status||"").toLowerCase()==="rejected" || it.status==="rejected_nhis" ? "✕ REJECTED" : String(it.nhis_vetting_status||"").toLowerCase()==="approved" || it.release_status==="vetted" ? "✓ APPROVED" : "⏳ PENDING"}</span><span className="text-gray-500">{it.pharmacy_vetted_at ? `Vetted: ${new Date(it.pharmacy_vetted_at).toLocaleString()}` : ""}</span>{!isVetted(it) && isInNhisDesk(it, pat, "PHARMACY") && <div className="flex gap-1"><button disabled={busy===it.id} onClick={()=>approveRx(it)} className="bg-emerald-600 text-white px-2 py-1 rounded-lg font-bold">✓ APPROVE</button><button disabled={busy===it.id} onClick={()=>rejectRx(it)} className="bg-red-600 text-white px-2 py-1 rounded-lg font-bold">✕ REJECT</button></div>}{!isInNhisDesk(it, pat, "PHARMACY") && <span className="text-[10px] text-gray-500">NHIS Drug → Pharmacy / Cashier (not this desk)</span>}</div>
              </div>
            ))}
            {b.itemsDiag.map((it:any, idx:number)=>(
              <div key={it.id} className="flex flex-wrap justify-between gap-3 border rounded-xl p-3 bg-purple-50 text-xs">
                <div className="min-w-[220px] flex-1"><div className="font-black text-sm">{b.itemsRx.length + idx + 1}. 🧪 {Array.isArray(it.tests) ? it.tests.join(", ") : (it.tests || it.test_name || it.service || "Diagnostic")}</div><div className="text-gray-600">Kind: {it.order_kind || it.category || "—"} • Status: {it.status} • Release: {it.release_status || "—"}</div>{it.vetting_note ? <div className="text-blue-700 mt-1">Vetting: {it.vetting_note}</div> : null}{it.preauth_code ? <div className="mt-1">Preauth: <b>{it.preauth_code}</b></div> : null}<div className="text-gray-500 mt-1">{b.payer==="nhis" ? "NHIS Lab/Radiology: Covered 100% • Patient pays ₦0 • No co-pay" : "HMO: Covers 100% • Patient pays ₦0"}</div></div>
                <div className="flex flex-col items-end gap-1"><span className={`px-2 py-1 rounded-full text-[10px] font-bold ${String(it.nhis_vetting_status||"").toLowerCase()==="approved" || it.status==="approved" ? "bg-blue-600 text-white" : String(it.nhis_vetting_status||"").toLowerCase()==="rejected" ? "bg-red-600 text-white" : "bg-amber-500 text-white"}`}>{String(it.nhis_vetting_status||"").toLowerCase()==="approved" || it.status==="approved" ? "✓ APPROVED → Lab / Radiology" : String(it.nhis_vetting_status||"").toLowerCase()==="rejected" ? "✕ REJECTED" : "⏳ PENDING"}</span>{!isVetted(it) && <div className="flex gap-1"><button disabled={busy===it.id} onClick={()=>approveDiag(it)} className="bg-emerald-600 text-white px-2 py-1 rounded-lg font-bold">✓ APPROVE → Lab</button><button disabled={busy===it.id} onClick={()=>rejectDiag(it)} className="bg-red-600 text-white px-2 py-1 rounded-lg font-bold">✕ REJECT</button></div>}</div>
              </div>
            ))}
            {b.count===0 && <p className="text-xs text-gray-500">No orders in this batch.</p>}
          </div>
          {/* NEW: CAPTURED button under detail — same as under History */}
          <div className="mt-4 border-t pt-3 flex flex-wrap gap-2 items-center justify-between">
            {alreadyCaptured ? (
              <span className="text-xs font-bold bg-emerald-100 text-emerald-800 px-3 py-2 rounded-full">✓ BILL CAPTURED — by {capturedList.find(c=>c.encId===b.encId)?.capturedBy} • {new Date(capturedList.find(c=>c.encId===b.encId)?.capturedAt || "").toLocaleString()} — See Captured Bills</span>
            ) : (
              <span className="text-xs text-gray-500">Click CAPTURE BILL when this bill has been captured / filed for claims.</span>
            )}
            <button onClick={()=>{ if (alreadyCaptured) { setTab("captured"); return; } captureBill(b); setTab("captured"); }} className={`px-5 py-2.5 rounded-full text-xs font-bold shadow ${alreadyCaptured ? "bg-emerald-600 text-white" : "bg-[#0056D2] text-white"}`}>{alreadyCaptured ? "✓ CAPTURED — VIEW IN CAPTURED BILLS →" : "🧾 CAPTURE BILL"}</button>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 border shadow-sm mt-3">
          <div className="font-bold text-[15px]">🧾 Invoices / Payments for This Visit</div>
          {selectedInvoices.length===0 && <p className="text-xs text-gray-500 mt-2">{b.payer==="hmo" ? "HMO — No Cashier invoice (patient pays ₦0)." : "No invoice yet — NHIS Labs/Radiology need no invoice. NHIS Drugs invoice is created in Pharmacy → Cashier."}</p>}
          {selectedInvoices.map((inv:any)=>(
            <div key={inv.id} className="flex justify-between border rounded-xl p-3 text-xs bg-gray-50 mt-2"><span>Invoice {String(inv.id).slice(0,8)} • {new Date(inv.created_at).toLocaleString()}</span><span><b>{naira(inv.total_kobo)}</b> • Paid {naira(inv.amount_paid_kobo)} • <span className={`px-2 py-0.5 rounded-full font-bold ${inv.status==="paid" ? "bg-emerald-600 text-white" : "bg-amber-500 text-white"}`}>{inv.status}</span></span></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-none min-w-0 overflow-x-hidden bg-[#eef2f2] p-2 sm:p-3 text-[13px]">
      <div className="w-full flex flex-wrap justify-between gap-2 items-center bg-white rounded-xl px-4 py-3 border shadow-sm">
        <div><div className="font-bold">NHIS Desk <span className="font-normal text-gray-500">| Vetting Gate</span></div><div className="text-[11px] text-gray-500">HMO (all) + NHIS Labs / Radiology / Procedures → Vet here. NHIS Drugs + Private skip this desk and go to Cashier.</div></div>
        <div className="flex gap-2"><button onClick={()=>setTab("register")} className="text-xs bg-emerald-600 text-white rounded-lg px-3 py-1.5 font-bold">➕ Register Patient</button><button onClick={()=>navigate({to:"/hospital-billing"})} className="text-xs bg-[#0056D2] text-white rounded-lg px-3 py-1.5">→ Billing Dashboard</button><button onClick={load} className="text-xs border rounded-lg px-3 py-1.5">↻ Refresh</button></div>
      </div>
      <div className="flex gap-2 mt-3 overflow-x-auto pb-1">{tabs.map(([id,label])=>(<button key={id} onClick={()=>setTab(id)} className={`shrink-0 px-4 py-2 rounded-full text-xs font-bold border ${tab===id?"bg-[#0056D2] text-white":"bg-white"}`}>{label}</button>))}</div>
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 mt-3">
        {[["⏳ Pending Vetting",`${pendingAll.length}`],["💊 Pharmacy (HMO only)",`${counts.PHARMACY}`],["🧪 Lab",`${counts.LAB}`],["📻 Radiology",`${counts.RADIOLOGY}`]].map(([l,v])=>(<div key={l} className="bg-white rounded-xl p-4 border shadow-sm"><div className="text-[11px] text-gray-500">{l}</div><div className="font-black text-xl">{v}</div></div>))}
        <div className="bg-white rounded-xl p-4 border shadow-sm col-span-2 xl:col-span-4 flex flex-wrap gap-3 justify-between items-center"><span className="text-xs"><b>🧾 Captured Bills:</b> {capturedList.length} • <b>History (bulk):</b> {historyGrouped.length} patients • <b>Logged in as:</b> {staffName}</span><button onClick={()=>setTab("captured")} className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-xs font-bold">🧾 View Captured Bills →</button></div>
      </div>
      <div className="bg-white rounded-xl p-4 border shadow-sm mt-3">
        {tab==="vetting" && (<>
          <div className="flex flex-wrap gap-2 items-center justify-between"><div className="font-bold text-[15px]">🔍 Vetting — Approve Before Service</div><div className="flex gap-1">{["ALL","PHARMACY","LAB","RADIOLOGY"].map(d=>(<button key={d} onClick={()=>setFilterDept(d)} className={`px-3 py-1.5 rounded-full text-xs font-bold border ${filterDept===d?"bg-[#0056D2] text-white":"bg-white"}`}>{d}</button>))}</div></div>
          <p className="text-xs text-gray-500 mt-1">Approve = drops straight at the right department (Lab / Radiology / Pharmacy). NO billing, NO co-pay for Labs/Radiology. 10% co-pay is ONLY for NHIS Drugs at Cashier. Reject = back to Doctor. {loading?"Loading real queue...":""} {!hospitalId?"No hospital selected.":""}</p>
          {filtered.length===0 && !loading && <p className="text-xs text-gray-500 mt-3 bg-blue-50 border border-blue-100 rounded-xl p-3">✓ Nothing pending. (NHIS Drugs + Private skip this desk and go straight to Cashier)</p>}
          {filtered.map((r:any)=>{ const enc=encMap[r.encounter_id]; const pat=r._patient || enc?.patient; const payer = getPayer(r, pat); const isNhisDiag = payer==="nhis" && r._kind==="DIAGNOSTIC"; return (
            <div key={r._kind+r.id} className="flex flex-wrap justify-between gap-2 border rounded-xl p-3 mt-2 text-xs bg-amber-50">
              <div><span className="font-bold bg-white border px-2 py-0.5 rounded-full">{r._dept}</span> <b>{pat?.full_name||"Patient"}</b> — {pat?.mrn||""} • {pat?.hmo_name||pat?.hmo_provider||r.payer_type||"NHIS"} <span className={`ml-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${payer==="nhis" ? "bg-emerald-100 text-emerald-800" : "bg-purple-100 text-purple-800"}`}>{payer==="nhis" ? "NHIS" : "HMO"}</span><br/><span>{r._service} {r.dosage?`• ${r.dosage}`:""} {r.quantity?`× ${r.quantity}`:""}</span><br/><span className="text-gray-500">{r.unit_price_kobo?`₦${(r.unit_price_kobo/100).toLocaleString()} • ${isNhisDiag ? 'NHIS: Covered 100% • Patient pays ₦0 • No co-pay for Labs/Radiology' : 'HMO: Covers 100% • Patient pays ₦0'} • `:""} {new Date(r.created_at).toLocaleString()} • Status: {r.status} / {r.release_status||"-"}</span></div>
              <div className="flex gap-2 items-start"><button disabled={busy===r.id} onClick={()=>r._kind==="PHARMACY"?approveRx(r):approveDiag(r)} className="bg-[#00A69C] text-white px-3 py-1.5 rounded-lg font-bold">{r._kind==="PHARMACY" ? "✓ Approve → Dispense" : isNhisDiag ? "✓ Approve → Lab / Radiology" : "✓ Approve → Lab / Radiology"}</button><button disabled={busy===r.id} onClick={()=>r._kind==="PHARMACY"?rejectRx(r):rejectDiag(r)} className="bg-red-600 text-white px-3 py-1.5 rounded-lg font-bold">✕ Reject</button></div>
            </div>); })}
        </>)}
        {tab==="dashboard" && (<><div className="font-bold">NHIS Desk Dashboard</div><p className="text-xs text-gray-500 mt-1">Pending: {pendingAll.length} • Pharmacy (HMO only): {counts.PHARMACY} • Lab: {counts.LAB} • Radiology: {counts.RADIOLOGY} • NHIS/HMO Patients (batches): {batches.length} • Approval History (bulk patients): {historyGrouped.length} • Captured Bills: {capturedList.length}</p><div className="flex gap-2 mt-3 flex-wrap"><button onClick={()=>setTab("patients")} className="bg-[#0056D2] text-white px-4 py-2 rounded-lg text-xs font-bold">👥 Open NHIS / HMO Patients →</button><button onClick={()=>setTab("history")} className="bg-white border px-4 py-2 rounded-lg text-xs font-bold">📜 Approval History →</button><button onClick={()=>setTab("captured")} className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-xs font-bold">🧾 Captured Bills →</button><button onClick={()=>setTab("register")} className="bg-white border px-4 py-2 rounded-lg text-xs font-bold">➕ Register Patient →</button></div></>)}
        {tab==="patients" && (<>
          <div className="flex flex-wrap gap-2 items-center justify-between"><div className="font-bold text-[15px]">👥 NHIS / HMO Patients — Seen Patients, One Batch Per Visit</div><div className="text-xs text-gray-500">Click a patient to see full treatment + approval history in one page.</div></div>
          {DateFilterBar}
          <div className="flex flex-wrap gap-2 mt-3">
            <input value={searchText} onChange={e=>setSearchText(e.target.value)} placeholder="Search patient, MRN, NHIS ID, HMO, drug, test..." className="flex-1 min-w-[220px] border rounded-full px-4 py-2 text-xs" />
            <div className="flex gap-1">{(["ALL","NHIS","HMO"] as const).map(p=>(<button key={p} onClick={()=>setPayerFilter(p)} className={`px-3 py-2 rounded-full text-xs font-bold border ${payerFilter===p?"bg-[#0056D2] text-white":"bg-white"}`}>{p==="ALL" ? "ALL" : p}</button>))}</div>
            <div className="flex gap-1">{(["ALL","APPROVED","PENDING","REJECTED"] as const).map(s=>(<button key={s} onClick={()=>setStatusFilter(s)} className={`px-3 py-2 rounded-full text-xs font-bold border ${statusFilter===s?"bg-emerald-600 text-white":"bg-white"}`}>{s}</button>))}</div>
          </div>
          <div className="text-xs text-gray-500 mt-2">Showing <b>{batches.length}</b> visits (batches) • {loading ? "Loading..." : ""}</div>
          {batches.length===0 && !loading && <p className="text-xs text-gray-500 mt-3 bg-blue-50 border border-blue-100 rounded-xl p-3">No NHIS/HMO patients found for this date range. Change From/To dates or turn Date Filter OFF.</p>}
          <div className="grid md:grid-cols-2 gap-3 mt-3">
            {batches.map((b:any)=>(
              <button key={b.encId} type="button" onClick={()=>setSelectedEncounterId(b.encId)} className="text-left bg-white rounded-2xl border-2 shadow-sm p-4 hover:border-[#0056D2] hover:shadow-md transition flex justify-between gap-3 items-center cursor-pointer">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 shrink-0 rounded-full flex items-center justify-center text-white font-black text-lg" style={{ background: b.payer==="nhis" ? "#0056D2" : "#059669" }}>{(b.pat?.full_name || "P").slice(0,1).toUpperCase()}</div>
                  <div className="min-w-0">
                    <div className="font-black text-base truncate">{b.pat?.full_name || "Patient"}</div>
                    <div className="text-xs text-gray-500">MRN: {b.pat?.mrn || "—"} • {b.payer.toUpperCase()} • {b.payer==="nhis" ? `NHIS: ${b.pat?.nhis_id || "—"}` : `HMO: ${b.pat?.hmo_name || b.pat?.hmo_provider || "—"} • Enrollee: ${b.pat?.hmo_enrollee_id || "—"}`}</div>
                    <div className="text-xs text-blue-700 font-bold mt-0.5">🩺 {b.enc?.diagnosis || b.enc?.chief_complaint || "No diagnosis"}</div>
                    <div className="text-xs text-gray-500 mt-0.5">{b.count} order(s) in batch • {b.itemsRx.length} drugs + {b.itemsDiag.length} diagnostics • {b.created_at ? new Date(b.created_at).toLocaleDateString() : ""} • Full {naira(b.total)} • Copay {naira(b.due)}</div>
                    <div className="flex gap-1 mt-1 flex-wrap"><span className="text-[11px] font-black bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">✓ {b.approved} Approved</span>{b.pending>0 && <span className="text-[11px] font-black bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">⏳ {b.pending} Pending</span>}{b.rejected>0 && <span className="text-[11px] font-black bg-red-100 text-red-800 px-2 py-0.5 rounded-full">✕ {b.rejected} Rejected</span>}{b.dispensed>0 && <span className="text-[11px] font-black bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full">💊 {b.dispensed} Dispensed</span>}{isCaptured(b.encId) && <span className="text-[11px] font-black bg-emerald-600 text-white px-2 py-0.5 rounded-full">🧾 CAPTURED</span>}</div>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0"><span className={`px-2 py-1 rounded-full text-[10px] font-bold ${b.payer==="nhis" ? "bg-[#0056D2] text-white" : "bg-emerald-600 text-white"}`}>{b.payer.toUpperCase()}</span><span className="text-xs font-black text-white bg-[#0056D2] px-3 py-1.5 rounded-full">OPEN →</span></div>
              </button>
            ))}
          </div>
        </>)}
        {tab==="history" && (<>
          <div className="font-bold text-[15px]">📜 Approval History — Bulk Per Patient (Click Patient Name to See All Services)</div>
          <p className="text-xs text-gray-500 mt-1">History is grouped in BULK — one row = one patient + one visit + ALL approved services/meds for that visit. NOT separate per drug. Click the patient name to expand all services + CAPTURE BILL.</p>
          {DateFilterBar}
          <div className="flex flex-wrap gap-2 mt-3">
            <input value={searchText} onChange={e=>setSearchText(e.target.value)} placeholder="Search patient, MRN, drug, test..." className="flex-1 min-w-[220px] border rounded-full px-4 py-2 text-xs" />
            <div className="flex gap-1">{(["ALL","NHIS","HMO"] as const).map(p=>(<button key={p} onClick={()=>setPayerFilter(p)} className={`px-3 py-2 rounded-full text-xs font-bold border ${payerFilter===p?"bg-[#0056D2] text-white":"bg-white"}`}>{p==="ALL" ? "ALL" : p}</button>))}</div>
          </div>
          <div className="text-xs text-gray-500 mt-2"><b>{historyGrouped.length}</b> patients (batches) in this date range • <b>{history.length}</b> individual services inside them • <b>{capturedList.length}</b> captured</div>
          {historyGrouped.length===0 && <p className="text-xs text-gray-500 mt-3 bg-blue-50 border border-blue-100 rounded-xl p-3">No approval history for this date range. Change From/To dates or turn Date Filter OFF.</p>}
          <div className="space-y-2 mt-3">
            {historyGrouped.map((g:any)=>{
              const batch = g.batch || batches.find((b:any)=>b.encId===g.encId);
              const expanded = expandedHistoryId===g.encId;
              const captured = isCaptured(g.encId);
              const cap = capturedList.find(c=>c.encId===g.encId);
              return (
                <div key={g.encId} className="border rounded-xl bg-white overflow-hidden">
                  <button type="button" onClick={()=>setExpandedHistoryId(expanded ? null : g.encId)} className="w-full text-left flex flex-wrap justify-between gap-3 p-3 hover:bg-blue-50 cursor-pointer text-xs items-center">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 shrink-0 rounded-full flex items-center justify-center text-white font-black" style={{ background: g.payer==="nhis" ? "#0056D2" : "#059669" }}>{(g.pat?.full_name || "P").slice(0,1).toUpperCase()}</div>
                      <div><div className="font-black text-sm underline decoration-blue-600">{g.pat?.full_name || "—"} <span className="text-[10px] no-underline text-gray-500">{expanded ? "▲ Click to collapse" : "▼ Click name to see all services"}</span></div><div className="text-gray-500">MRN: {g.pat?.mrn || "—"} • {g.payer.toUpperCase()} • {g.payer==="nhis" ? `NHIS: ${g.pat?.nhis_id || "—"}` : `HMO: ${g.pat?.hmo_name || g.pat?.hmo_provider || "—"}`} • Visit {String(g.encId).slice(0,8)} • {new Date(g.created_at).toLocaleDateString()} {new Date(g.created_at).toLocaleTimeString([], { hour:"2-digit", minute:"2-digit" })}</div></div>
                    </div>
                    <div className="flex gap-1 items-center flex-wrap"><span className="text-[11px] font-black bg-blue-100 text-blue-800 px-2 py-1 rounded-full">{g.items.length} service(s) in bulk</span><span className="text-[11px] font-black bg-emerald-100 text-emerald-800 px-2 py-1 rounded-full">✓ {g.items.filter((x:any)=>x.status==="APPROVED"||x.status==="DISPENSED").length} Approved</span>{g.items.some((x:any)=>x.status==="REJECTED") && <span className="text-[11px] font-black bg-red-100 text-red-800 px-2 py-1 rounded-full">✕ Rejected</span>}{captured ? <span className="text-[11px] font-black bg-emerald-600 text-white px-2 py-1 rounded-full">🧾 CAPTURED by {cap?.capturedBy}</span> : null}</div>
                  </button>
                  {expanded && (
                    <div className="border-t bg-gray-50 p-3 text-xs space-y-2">
                      {g.items.map((h:any)=>(
                        <div key={h.id} className="flex flex-wrap justify-between gap-2 bg-white border rounded-lg p-2"><span>{h.kind==="PHARMACY" ? "💊" : "🧪"} <b>{cleanMed(h.label)}</b> <span className="text-gray-500">• {h.payer.toUpperCase()} • {h.rx?.preauth_code ? `Preauth: ${h.rx.preauth_code} • ` : ""}{h.rx?.vetting_note || h.diag?.vetting_note || ""}</span></span><span className={`px-2 py-0.5 rounded-full text-[10px] font-bold h-fit ${h.status==="APPROVED"||h.status==="DISPENSED" ? "bg-emerald-600 text-white" : "bg-red-600 text-white"}`}>{h.status==="DISPENSED" ? "✓ DISPENSED" : h.status==="APPROVED" ? "✓ APPROVED" : "✕ REJECTED"}</span></div>
                      ))}
                      <div className="flex flex-wrap gap-2 justify-between items-center pt-1">
                        <span className="text-gray-600">Total in this bulk bill: <b>{batch ? naira(batch.total) : "—"}</b> • Items: <b>{g.items.length}</b>{captured ? <span> • <b>Captured by:</b> {cap?.capturedBy} • {cap ? new Date(cap.capturedAt).toLocaleString() : ""}</span> : null}</span>
                        <div className="flex gap-2">
                          <button onClick={()=>setSelectedEncounterId(g.encId)} className="bg-white border px-3 py-2 rounded-full font-bold">Open Full Patient Page →</button>
                          {captured ? (
                            <button onClick={()=>setTab("captured")} className="bg-emerald-600 text-white px-4 py-2 rounded-full font-bold">✓ CAPTURED — View in Captured Bills →</button>
                          ) : (
                            <button onClick={()=>{ if (batch) captureBill(batch); else alert("Batch not found — open the patient page and capture from there."); }} className="bg-[#0056D2] text-white px-4 py-2 rounded-full font-bold shadow">🧾 CAPTURE BILL</button>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>)}
        {tab==="captured" && (<>
          <div className="font-bold text-[15px]">🧾 Captured Bills — Bills Already Captured / Filed for Claims</div>
          <p className="text-xs text-gray-500 mt-1">When you click CAPTURE BILL under History (or under a patient), that bill moves here with the staff account name that captured it. Captured = filed, do not capture again.</p>
          {DateFilterBar}
          <div className="flex flex-wrap gap-2 mt-3">
            <input value={searchText} onChange={e=>setSearchText(e.target.value)} placeholder="Search patient, MRN, staff who captured..." className="flex-1 min-w-[220px] border rounded-full px-4 py-2 text-xs" />
            <div className="flex gap-1">{(["ALL","NHIS","HMO"] as const).map(p=>(<button key={p} onClick={()=>setPayerFilter(p)} className={`px-3 py-2 rounded-full text-xs font-bold border ${payerFilter===p?"bg-[#0056D2] text-white":"bg-white"}`}>{p==="ALL" ? "ALL" : p}</button>))}</div>
          </div>
          <div className="text-xs text-gray-500 mt-2"><b>{capturedFiltered.length}</b> captured bills in this date range • Total captured value: <b>{naira(capturedFiltered.reduce((t:number,c:any)=>t+c.total,0))}</b></div>
          {capturedFiltered.length===0 && <p className="text-xs text-gray-500 mt-3 bg-emerald-50 border border-emerald-200 rounded-xl p-3">No captured bills for this date range. Go to History → Click patient name → CAPTURE BILL.</p>}
          <div className="space-y-2 mt-3">
            {capturedFiltered.map((c:any)=>{
              const batch = batches.find((b:any)=>b.encId===c.encId);
              return (
                <div key={c.encId} className="flex flex-wrap justify-between gap-3 border-2 border-emerald-300 bg-emerald-50 rounded-xl p-3 text-xs">
                  <div><div className="font-black text-sm">🧾 {c.patientName} <span className="text-[10px] font-bold bg-emerald-600 text-white px-2 py-0.5 rounded-full">✓ CAPTURED</span></div><div className="text-gray-600">MRN: {c.mrn} • {c.payer.toUpperCase()} • Visit {String(c.encId).slice(0,8)} • {c.count} service(s) • Total {naira(c.total)}</div><div className="mt-1"><b>Captured by (Staff Account):</b> {c.capturedBy} • <b>Captured at:</b> {new Date(c.capturedAt).toLocaleString()}</div></div>
                  <div className="flex gap-2 items-start"><button onClick={()=>setSelectedEncounterId(c.encId)} className="bg-[#0056D2] text-white px-3 py-2 rounded-lg font-bold">Open Patient →</button><button onClick={()=>{ const next = capturedList.filter(x=>x.encId!==c.encId); setCapturedList(next); try { localStorage.setItem(capturedKey, JSON.stringify(next)); } catch {} }} className="bg-white border border-red-300 text-red-600 px-3 py-2 rounded-lg font-bold">Uncapture</button></div>
                </div>
              );
            })}
          </div>
        </>)}
        {tab==="register" && (<>
          <div className="font-bold text-[15px]">➕ Register Patient — NHIS / HMO (NHIS Desk)</div>
          <p className="text-xs text-gray-500 mt-1">Register a new NHIS/HMO patient from this desk. After registering, the patient appears in 👥 NHIS / HMO Patients. Logged in as: <b>{staffName}</b></p>
          {regMsg && <p className="text-xs mt-2 bg-emerald-50 border border-emerald-200 rounded-xl p-2">{regMsg}</p>}
          <div className="grid md:grid-cols-3 gap-3 mt-3 text-xs">
            <label>Full Name *<input value={regForm.full_name} onChange={e=>setRegForm({...regForm, full_name:e.target.value})} placeholder="e.g. Amina Musa" className="w-full mt-1 border rounded-lg px-3 py-2 bg-white" /></label>
            <label>MRN (optional — auto if empty)<input value={regForm.mrn} onChange={e=>setRegForm({...regForm, mrn:e.target.value})} placeholder="e.g. MRN-001" className="w-full mt-1 border rounded-lg px-3 py-2 bg-white" /></label>
            <label>Payer *<select value={regForm.payer_type} onChange={e=>setRegForm({...regForm, payer_type:e.target.value})} className="w-full mt-1 border rounded-lg px-3 py-2 bg-white"><option value="nhis">NHIS / NHIA</option><option value="hmo">HMO</option></select></label>
            <label>NHIS ID {regForm.payer_type==="nhis" ? "*" : ""}<input value={regForm.nhis_id} onChange={e=>setRegForm({...regForm, nhis_id:e.target.value})} placeholder="e.g. NHIS-123456" className="w-full mt-1 border rounded-lg px-3 py-2 bg-white" /></label>
            <label>HMO Name {regForm.payer_type==="hmo" ? "*" : ""}<input value={regForm.hmo_name} onChange={e=>setRegForm({...regForm, hmo_name:e.target.value})} placeholder="e.g. Hygeia / Avon / Reliance" className="w-full mt-1 border rounded-lg px-3 py-2 bg-white" /></label>
            <label>HMO Provider<input value={regForm.hmo_provider} onChange={e=>setRegForm({...regForm, hmo_provider:e.target.value})} placeholder="Same as HMO Name if unsure" className="w-full mt-1 border rounded-lg px-3 py-2 bg-white" /></label>
            <label>HMO Enrollee ID {regForm.payer_type==="hmo" ? "*" : ""}<input value={regForm.hmo_enrollee_id} onChange={e=>setRegForm({...regForm, hmo_enrollee_id:e.target.value})} placeholder="e.g. HYG-001234" className="w-full mt-1 border rounded-lg px-3 py-2 bg-white" /></label>
            <label>Phone<input value={regForm.phone} onChange={e=>setRegForm({...regForm, phone:e.target.value})} placeholder="e.g. 0803..." className="w-full mt-1 border rounded-lg px-3 py-2 bg-white" /></label>
            <label>Gender<select value={regForm.gender} onChange={e=>setRegForm({...regForm, gender:e.target.value})} className="w-full mt-1 border rounded-lg px-3 py-2 bg-white"><option>Female</option><option>Male</option><option>Other</option></select></label>
            <label>Date of Birth<input type="date" value={regForm.date_of_birth} onChange={e=>setRegForm({...regForm, date_of_birth:e.target.value})} className="w-full mt-1 border rounded-lg px-3 py-2 bg-white" /></label>
            <label className="md:col-span-3">Address<input value={regForm.address} onChange={e=>setRegForm({...regForm, address:e.target.value})} placeholder="Home address" className="w-full mt-1 border rounded-lg px-3 py-2 bg-white" /></label>
          </div>
          <div className="flex gap-2 mt-4"><button disabled={regBusy} onClick={registerPatient} className="bg-emerald-600 text-white px-6 py-3 rounded-full text-xs font-bold disabled:opacity-50">{regBusy ? "REGISTERING..." : "✓ REGISTER PATIENT"}</button><button onClick={()=>setTab("patients")} className="bg-white border px-6 py-3 rounded-full text-xs font-bold">View Patients →</button></div>
          <p className="text-[11px] text-gray-500 mt-2">Registered by: <b>{staffName}</b> • Hospital: {ctx.hospital?.name || "—"}</p>
        </>)}
        {tab==="eligibility" && (<><div className="font-bold">✅ Eligibility</div><p className="text-xs text-gray-500 mt-1">Patient HMO comes from hospital_patients.hmo_name / nhis_id in the vetting rows above.</p></>)}
        {tab==="preauth" && (<><div className="font-bold">📝 Pre-Authorization</div><p className="text-xs text-gray-500 mt-1">Pre-auth is the same vetting gate, before service. Approve here = pre-auth approved → goes to department.</p><button onClick={()=>setTab("vetting")} className="mt-2 bg-[#0056D2] text-white px-4 py-2 rounded-lg text-xs font-bold">Go to Vetting →</button></>)}
        {tab==="claims" && (<><div className="font-bold">📋 Claims</div><p className="text-xs text-gray-500 mt-1">Claims are built from approved + dispensed / completed prescriptions & diagnostics. NHIS drug co-pay claims from Cashier paid invoices. Captured Bills ({capturedList.length}) are ready for claims.</p><button onClick={()=>setTab("captured")} className="mt-2 bg-emerald-600 text-white px-4 py-2 rounded-lg text-xs font-bold">🧾 View Captured Bills →</button></>)}
        {tab==="hmo" && (<><div className="font-bold">🏥 HMO List</div><div className="grid grid-cols-2 gap-2 mt-3 text-xs">{["NHIS / NHIA","Hygeia","Avon","Reliance","AXA Mansard","Leadway","Total Health Trust","Clearline"].map(h=>(<div key={h} className="border rounded-xl p-3"><div className="font-bold">{h}</div><div className="text-gray-500">{(() => { const isNHIS = h.toLowerCase().includes("nhis") || h.toLowerCase().includes("nhia"); return isNHIS ? "NHIS: Drugs → Cashier 10% | Labs/Radiology → This Desk, ₦0" : "HMO: All → This Desk — Requires Approval, Patient pays ₦0"; })()}</div></div>))}</div></>)}
        {tab==="copay" && (<><div className="font-bold">💳 Copay — NHIS Drugs ONLY</div><p className="text-xs text-gray-500 mt-1">Copay is ONLY 10% for NHIS DRUGS. NHIS Labs / Radiology / Procedures have NO copay — they go straight to the department after approval. HMO pays ₦0. Collected in Billing.</p><button onClick={()=>navigate({to:"/hospital-billing"})} className="mt-3 bg-[#0056D2] text-white px-4 py-2 rounded-lg text-xs font-bold">Open Billing →</button></>)}
        {tab==="reports" && (<><div className="font-bold">📈 Reports</div><p className="text-xs text-gray-500 mt-1">Pending: {pendingAll.length} • Total prescriptions: {rx.length} • Total diagnostics: {diag.length} • NHIS/HMO batches: {batches.length} • History (bulk patients): {historyGrouped.length} • Captured Bills: {capturedList.length} • Captured value: {naira(capturedList.reduce((t:number,c:any)=>t+c.total,0))}</p></>)}
      </div>
    </div>
  );
}
