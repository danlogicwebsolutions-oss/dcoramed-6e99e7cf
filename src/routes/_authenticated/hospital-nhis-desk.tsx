import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useHospital } from "@/hooks/use-hospital";
import { needsPharmacyVetting } from "@/lib/pharmacy-workflow";
export const Route = createFileRoute("/_authenticated/hospital-nhis-desk")({ component: NhisDesk });

// CORRECT ROUTING - DO NOT CHANGE:
// NHIS Desk = HMO ONLY. NHIS + Private NEVER enter this queue.
// NHIS -> Pharmacy -> Cashier (10% co-pay) -> Dispense
// PRIVATE -> Pharmacy -> Cashier (100%) -> Dispense
// HMO -> Pharmacy -> NHIS Desk (vetting) -> Dispense (NO cashier, NO billing)
function isHmoPayer(r: any, pat: any) {
  const p = String(r?.payer_type || pat?.hmo_name || pat?.hmo_provider || "").toLowerCase();
  if (p === "hmo") return true;
  if (p === "nhis" || p === "nhia" || p === "private") return false;
  // If hmo_name is set and not NHIS/private, treat as HMO
  const h = String(pat?.hmo_name || pat?.hmo_provider || "").toLowerCase();
  if (h && h !== "private" && !h.includes("nhis") && !h.includes("nhia")) return true;
  return false;
}

function NhisDesk(){
  const navigate=useNavigate();
  const ctx = useHospital();
  const hospitalId = ctx.hospital?.id ?? null;
  const [tab,setTab]=useState("dashboard");
  useEffect(()=>{ if(tab==="vetting") navigate({to:"/hospital-nhis-vetting"}); },[tab]);
  const [rx,setRx]=useState<any[]>([]); const [encMap,setEncMap]=useState<Record<string,any>>({}); const [diag,setDiag]=useState<any[]>([]); const [patMap,setPatMap]=useState<Record<string,any>>({});
  const [loading,setLoading]=useState(true); const [busy,setBusy]=useState<string|null>(null); const [filterDept,setFilterDept]=useState("ALL");

  const load=async()=>{ if(!hospitalId) return; setLoading(true);
    const {data:pres}=await supabase.from("hospital_prescriptions").select("id,encounter_id,medication,dosage,quantity,unit_price_kobo,release_status,status,pharmacy_vetted_at,pharmacy_note,payer_type,copay_percent,preauth_code,batch_number,nhis_vetting_status,vetting_note,vetted_at,created_at").eq("hospital_id",hospitalId).order("created_at",{ascending:false}).limit(200);
    const {data:encs}=await supabase.from("hospital_encounters").select("id,stage,hospital_patient_id,patient:hospital_patients(mrn,full_name,nhis_id,hmo_name,hmo_provider)").eq("hospital_id",hospitalId).limit(200);
    const m:Record<string,any>={}; const pm:Record<string,any>={}; (encs||[]).forEach((e:any)=>{ m[e.id]=e; if(e.patient) pm[e.hospital_patient_id]=e.patient; }); setEncMap(m);
    const {data:pats}=await supabase.from("hospital_patients").select("id,mrn,full_name,nhis_id,hmo_name,hmo_provider").eq("hospital_id",hospitalId).limit(500);
    (pats||[]).forEach((p:any)=>{ if(!pm[p.id]) pm[p.id]=p; }); setPatMap(pm);
    setRx(pres||[]);
    const {data:d}=await supabase.from("hospital_diagnostic_orders").select("*").eq("hospital_id",hospitalId).order("created_at",{ascending:false}).limit(200);
    setDiag(d||[]); setLoading(false);
  };
  useEffect(()=>{ load(); },[hospitalId]);
  useEffect(()=>{ if(!hospitalId) return; const ch=supabase.channel("nhis-vetting").on("postgres_changes",{event:"*",schema:"public",table:"hospital_prescriptions"},()=>load()).on("postgres_changes",{event:"*",schema:"public",table:"hospital_diagnostic_orders"},()=>load()).subscribe(); return ()=>{supabase.removeChannel(ch);}; },[hospitalId]);

  const isVetted = (r:any) => ["approved","rejected"].includes(String(r.nhis_vetting_status||"").toLowerCase());

  // FIX: Only HMO enters NHIS Desk. NHIS + Private are filtered OUT here.
  const pendingRx = useMemo(()=>rx.filter((r:any)=>{
    const enc = encMap[r.encounter_id];
    const pat = enc?.patient || patMap[enc?.hospital_patient_id];
    if (!isHmoPayer(r, pat)) return false;
    return !isVetted(r) && (needsPharmacyVetting(r) || r.release_status==="awaiting_vetting" || r.status==="pending_nhis_approval");
  }),[rx, encMap, patMap]);

  const pendingDiag = useMemo(()=>diag.filter((d:any)=>{
    const pat = patMap[d.hospital_patient_id] || patMap[d.patient_id];
    if (!isHmoPayer(d, pat)) return false; // NHIS + Private skip NHIS Desk
    return !isVetted(d) && ["requested","pending_vetting","pending","pending_nhis_approval","awaiting_vetting"].includes(String(d.status||"").toLowerCase());
  }),[diag, patMap]);

  const pendingAll = useMemo(()=>[
    ...pendingRx.map((r:any)=>({...r,_kind:"PHARMACY",_dept:"PHARMACY",_service:r.medication})),
    ...pendingDiag.map((d:any)=>{ const pat=patMap[d.hospital_patient_id]||patMap[d.patient_id]; return {...d,_kind:"DIAGNOSTIC",_dept:String(d.order_kind||"").toLowerCase()==="scan"?"RADIOLOGY":"LAB", _service:Array.isArray(d.tests)?d.tests.join(", "):(d.tests||d.test_name||d.service||"Diagnostic"), _patient:pat, _isPrivate:false}; })
  ],[pendingRx,pendingDiag,patMap]);
  const filtered = filterDept==="ALL" ? pendingAll : pendingAll.filter((r:any)=>r._dept===filterDept);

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

  // HMO APPROVE = goes to Pharmacy to DISPENSE, NOT to Billing. No payment.
  const approveRx=async(r:any)=>{ setBusy(r.id); const error=await vetRx(r.id,"approve","Approved by NHIS Desk (HMO) - send to Pharmacy to DISPENSE. No payment needed."); if(error) alert(error.message); else await load(); setBusy(null); };
  const rejectRx=async(r:any)=>{ const reason=prompt("Reject reason? (shown to Doctor + Pharmacy)","Not covered by HMO"); if(!reason) return; setBusy(r.id); const error=await vetRx(r.id,"reject",reason); if(error) alert(error.message); else await load(); setBusy(null); };
  const approveDiag=async(r:any)=>{ setBusy(r.id); const error=await vetDiag(r.id,"approve","Approved by NHIS Desk (HMO)"); if(error) alert(error.message); else await load(); setBusy(null); };
  const rejectDiag=async(r:any)=>{ const reason=prompt("Reject reason? (shown to Doctor + Lab/Radiology)","Not covered by HMO"); if(!reason) return; setBusy(r.id); const error=await vetDiag(r.id,"reject",reason); if(error) alert(error.message); else await load(); setBusy(null); };

  const tabs=[["vetting","🔍 Vetting (Real Queue)"],["dashboard","📊 Dashboard"],["eligibility","✅ Eligibility"],["preauth","📝 Pre-Auth"],["claims","📋 Claims"],["hmo","🏥 HMO List"],["copay","💳 Copay"],["reports","📈 Reports"]];
  const counts={ PHARMACY: pendingAll.filter((r:any)=>r._dept==="PHARMACY").length, LAB: pendingAll.filter((r:any)=>r._dept==="LAB").length, RADIOLOGY: pendingAll.filter((r:any)=>r._dept==="RADIOLOGY").length };

  return (
    <div className="w-full max-w-none min-w-0 overflow-x-hidden bg-[#eef2f2] p-2 sm:p-3 text-[13px]">
      <div className="w-full flex flex-wrap justify-between gap-2 items-center bg-white rounded-xl px-4 py-3 border shadow-sm">
        <div><div className="font-bold">NHIS Desk — HMO Vetting Only <span className="font-normal text-gray-500">| HMO Gate</span></div><div className="text-[11px] text-gray-500">HMO: Doctor → Pharmacy → NHIS Desk → Pharmacy Dispense. NHIS + Private skip this desk and go to Cashier.</div></div>
        <div className="flex gap-2"><button onClick={()=>navigate({to:"/hospital-billing"})} className="text-xs bg-[#0056D2] text-white rounded-lg px-3 py-1.5">→ Billing Dashboard</button><button onClick={load} className="text-xs border rounded-lg px-3 py-1.5">↻ Refresh</button></div>
      </div>

      <div className="bg-purple-50 border border-purple-200 rounded-xl p-3 mt-3 text-xs text-purple-800">
        <b>🟣 This desk is for HMO only.</b> NHIS patients pay 10% co-pay at Cashier. Private patients pay 100% at Cashier. They will NEVER appear here. If you see NHIS here, it is a data error — check the patient's payer_type.
      </div>

      <div className="flex gap-2 mt-3 overflow-x-auto pb-1">{tabs.map(([id,label])=>(<button key={id} onClick={()=>setTab(id)} className={`shrink-0 px-4 py-2 rounded-full text-xs font-bold border ${tab===id?"bg-[#0056D2] text-white":"bg-white"}`}>{label}</button>))}</div>
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 mt-3">
        {[["⏳ Pending HMO Vetting",`${pendingAll.length}`],["💊 Pharmacy (HMO)",`${counts.PHARMACY}`],["🧪 Lab (HMO)",`${counts.LAB}`],["📻 Radiology (HMO)",`${counts.RADIOLOGY}`]].map(([l,v])=>(<div key={l} className="bg-white rounded-xl p-4 border shadow-sm"><div className="text-[11px] text-gray-500">{l}</div><div className="font-black text-xl">{v}</div></div>))}
      </div>
      <div className="bg-white rounded-xl p-4 border shadow-sm mt-3">
        {tab==="vetting" && (<>
          <div className="flex flex-wrap gap-2 items-center justify-between"><div className="font-bold text-[15px]">🔍 HMO Vetting — Approve Before Dispense</div><div className="flex gap-1">{["ALL","PHARMACY","LAB","RADIOLOGY"].map(d=>(<button key={d} onClick={()=>setFilterDept(d)} className={`px-3 py-1.5 rounded-full text-xs font-bold border ${filterDept===d?"bg-[#0056D2] text-white":"bg-white"}`}>{d}</button>))}</div></div>
          <p className="text-xs text-gray-500 mt-1">Approve = goes to Pharmacy to DISPENSE (no billing). Reject = goes back to Doctor, Pharmacy never dispenses. {loading?"Loading real queue...":""} {!hospitalId?"No hospital selected.":""}</p>
          {filtered.length===0 && !loading && <p className="text-xs text-gray-500 mt-3 bg-purple-50 border border-purple-100 rounded-xl p-3">✓ Nothing pending. All HMO requests vetted. (NHIS + Private skip this desk and go straight to Cashier)</p>}
          {filtered.map((r:any)=>{ const enc=encMap[r.encounter_id]; const pat=r._patient || enc?.patient; return (
            <div key={r._kind+r.id} className="flex flex-wrap justify-between gap-2 border rounded-xl p-3 mt-2 text-xs bg-purple-50">
              <div><span className="font-bold bg-white border px-2 py-0.5 rounded-full">{r._dept}</span> <b>{pat?.full_name||"Patient"}</b> — {pat?.mrn||""} • {pat?.hmo_name||pat?.hmo_provider||r.payer_type||"HMO"}<br/><span>{r._service} {r.dosage?`• ${r.dosage}`:""} {r.quantity?`× ${r.quantity}`:""}</span><br/><span className="text-gray-500">{r.unit_price_kobo?`₦${(r.unit_price_kobo/100).toLocaleString()} • HMO covers 100% • Patient pays ₦0 • `:""} {new Date(r.created_at).toLocaleString()} • Status: {r.status} / {r.release_status||"-"}</span></div>
              <div className="flex gap-2 items-start"><button disabled={busy===r.id} onClick={()=>r._kind==="PHARMACY"?approveRx(r):approveDiag(r)} className="bg-[#00A69C] text-white px-3 py-1.5 rounded-lg font-bold">✓ Approve → Dispense</button><button disabled={busy===r.id} onClick={()=>r._kind==="PHARMACY"?rejectRx(r):rejectDiag(r)} className="bg-red-600 text-white px-3 py-1.5 rounded-lg font-bold">✕ Reject</button></div>
            </div>); })}
        </>)}
        {tab==="dashboard" && (<><div className="font-bold">NHIS Desk Dashboard — HMO Only</div><p className="text-xs text-gray-500 mt-1">Pending HMO: {pendingAll.length} • Pharmacy (HMO): {counts.PHARMACY} • Lab (HMO): {counts.LAB} • Radiology (HMO): {counts.RADIOLOGY}. Approve in Vetting tab.</p><button onClick={()=>navigate({to:"/hospital-nhis-vetting"})} className="mt-3 bg-[#0056D2] text-white px-4 py-2 rounded-lg text-xs font-bold">Open Vetting Queue →</button></>)}
        {tab==="eligibility" && (<><div className="font-bold">✅ Eligibility</div><p className="text-xs text-gray-500 mt-1">Patient HMO comes from hospital_patients.hmo_name / nhis_id in the vetting rows above. Check eligibility at Reception before prescribing.</p></>)}
        {tab==="preauth" && (<><div className="font-bold">📝 Pre-Authorization (HMO)</div><p className="text-xs text-gray-500 mt-1">Pre-auth is the same vetting gate, before service. Approve here = HMO pre-auth approved → dispense.</p><button onClick={()=>navigate({to:"/hospital-nhis-vetting"})} className="mt-2 bg-[#0056D2] text-white px-4 py-2 rounded-lg text-xs font-bold">Go to Vetting →</button></>)}
        {tab==="claims" && (<><div className="font-bold">📋 Claims (HMO)</div><p className="text-xs text-gray-500 mt-1">Claims are built from HMO approved + dispensed / completed prescriptions & diagnostics. NHIS co-pay claims are built from Cashier paid invoices.</p></>)}
        {tab==="hmo" && (<><div className="font-bold">🏥 HMO List</div><div className="grid grid-cols-2 gap-2 mt-3 text-xs">{["NHIS / NHIA","Hygeia","Avon","Reliance","AXA Mansard","Leadway","Total Health Trust","Clearline"].map(h=>(<div key={h} className="border rounded-xl p-3"><div className="font-bold">{h}</div><div className="text-gray-500">{(() => { const isNHIS = h.toLowerCase().includes("nhis") || h.toLowerCase().includes("nhia"); return isNHIS ? "NHIS: Goes to Cashier — 10% co-pay, NOT this desk" : "HMO: Goes to this desk — Requires Approval, Patient pays ₦0"; })()}</div></div>))}</div></>)}
        {tab==="copay" && (<><div className="font-bold">💳 Copay</div><p className="text-xs text-gray-500 mt-1">Copay is ONLY for NHIS (10%). It is collected in Billing after Pharmacy vetting. HMO pays ₦0 — no copay here.</p><button onClick={()=>navigate({to:"/hospital-billing"})} className="mt-3 bg-[#0056D2] text-white px-4 py-2 rounded-lg text-xs font-bold">Open Billing →</button></>)}
        {tab==="reports" && (<><div className="font-bold">📈 Reports</div><p className="text-xs text-gray-500 mt-1">Pending HMO: {pendingAll.length} • Total prescriptions: {rx.length} • Total diagnostics: {diag.length}</p></>)}
      </div>
    </div>
  );
}
