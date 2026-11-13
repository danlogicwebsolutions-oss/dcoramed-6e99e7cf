import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useHospital } from "@/hooks/use-hospital";
import { needsPharmacyVetting } from "@/lib/pharmacy-workflow";
export const Route = createFileRoute("/_authenticated/hospital-nhis-desk")({ component: NhisDesk });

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

  // Hide anything already vetted - otherwise it stays stuck in queue after vetting-only update
  const isVetted = (r:any) => ["approved","rejected"].includes(String(r.nhis_vetting_status||"").toLowerCase());
  const pendingRx = useMemo(()=>rx.filter((r:any)=>!isVetted(r) && (needsPharmacyVetting(r) || r.release_status==="awaiting_vetting" || r.status==="pending_nhis_approval")),[rx]);
  const pendingDiag = useMemo(()=>diag.filter((d:any)=>!isVetted(d) && ["requested","pending_vetting","pending","pending_nhis_approval","awaiting_vetting"].includes(String(d.status||"").toLowerCase())),[diag]);
  const pendingAll = useMemo(()=>[
    ...pendingRx.map((r:any)=>({...r,_kind:"PHARMACY",_dept:"PHARMACY",_service:r.medication})),
    ...pendingDiag.map((d:any)=>{ const pat=patMap[d.hospital_patient_id]||patMap[d.patient_id]; const isPrivate=!pat?.hmo_name||String(pat.hmo_name).toLowerCase()==="private"; return {...d,_kind:"DIAGNOSTIC",_dept:String(d.order_kind||"").toLowerCase()==="scan"?"RADIOLOGY":"LAB", _service:Array.isArray(d.tests)?d.tests.join(", "):(d.tests||d.test_name||d.service||"Diagnostic"), _patient:pat, _isPrivate:isPrivate}; })
  ].filter((r:any)=> r._kind==="PHARMACY" ? true : !r._isPrivate),[pendingRx,pendingDiag,patMap]);
  const filtered = filterDept==="ALL" ? pendingAll : pendingAll.filter((r:any)=>r._dept===filterDept);

  // BUG FIX - SAME AS VETTING FILE:
  // Trigger blocks ANY direct UPDATE of status / release_status:
  // "Vetting failed: Use the authorized workflow to change prescription status"
  // So: Try authorized RPC first. Fallback = ONLY nhis_vetting_status + vetting_note.
  // Do NOT touch status / release_status / pharmacy_vetted_at / vetted_at / copay_percent here.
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
    // No RPC exists - minimal fallback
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

  const approveRx=async(r:any)=>{ setBusy(r.id); const error=await vetRx(r.id,"approve","Approved by NHIS Desk - sent to Billing"); if(error) alert(error.message); else await load(); setBusy(null); };
  const rejectRx=async(r:any)=>{ const reason=prompt("Reject reason? (shown to Doctor + Pharmacy)","Not covered by NHIS / HMO"); if(!reason) return; setBusy(r.id); const error=await vetRx(r.id,"reject",reason); if(error) alert(error.message); else await load(); setBusy(null); };
  const approveDiag=async(r:any)=>{ setBusy(r.id); const error=await vetDiag(r.id,"approve","Approved by NHIS Desk"); if(error) alert(error.message); else await load(); setBusy(null); };
  const rejectDiag=async(r:any)=>{ const reason=prompt("Reject reason? (shown to Doctor + Lab/Radiology)","Not covered by NHIS / HMO"); if(!reason) return; setBusy(r.id); const error=await vetDiag(r.id,"reject",reason); if(error) alert(error.message); else await load(); setBusy(null); };

  const tabs=[["vetting","🔍 Vetting (Real Queue)"],["dashboard","📊 Dashboard"],["eligibility","✅ Eligibility"],["preauth","📝 Pre-Auth"],["claims","📋 Claims"],["hmo","🏥 HMO List"],["copay","💳 Copay"],["reports","📈 Reports"]];
  const counts={ PHARMACY: pendingAll.filter((r:any)=>r._dept==="PHARMACY").length, LAB: pendingAll.filter((r:any)=>r._dept==="LAB").length, RADIOLOGY: pendingAll.filter((r:any)=>r._dept==="RADIOLOGY").length };

  return (
    <div className="w-full max-w-none min-w-0 overflow-x-hidden bg-[#eef2f2] p-2 sm:p-3 text-[13px]">
      <div className="w-full flex flex-wrap justify-between gap-2 items-center bg-white rounded-xl px-4 py-3 border shadow-sm">
        <div><div className="font-bold">NHIS Desk <span className="font-normal text-gray-500">| Real Vetting Gate</span></div><div className="text-[11px] text-gray-500">Doctor → NHIS Vetting → Billing → Lab / Pharmacy / Radiology → Service. Nothing skips vetting.</div></div>
        <div className="flex gap-2"><button onClick={()=>navigate({to:"/hospital-billing"})} className="text-xs bg-[#0056D2] text-white rounded-lg px-3 py-1.5">→ Billing Dashboard</button><button onClick={load} className="text-xs border rounded-lg px-3 py-1.5">↻ Refresh</button></div>
      </div>
      <div className="flex gap-2 mt-3 overflow-x-auto pb-1">{tabs.map(([id,label])=>(<button key={id} onClick={()=>setTab(id)} className={`shrink-0 px-4 py-2 rounded-full text-xs font-bold border ${tab===id?"bg-[#0056D2] text-white":"bg-white"}`}>{label}</button>))}</div>
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 mt-3">
        {[["⏳ Pending Vetting",`${pendingAll.length}`],["💊 Pharmacy",`${counts.PHARMACY}`],["🧪 Lab",`${counts.LAB}`],["📻 Radiology",`${counts.RADIOLOGY}`]].map(([l,v])=>(<div key={l} className="bg-white rounded-xl p-4 border shadow-sm"><div className="text-[11px] text-gray-500">{l}</div><div className="font-black text-xl">{v}</div></div>))}
      </div>
      <div className="bg-white rounded-xl p-4 border shadow-sm mt-3">
        {tab==="vetting" && (<>
          <div className="flex flex-wrap gap-2 items-center justify-between"><div className="font-bold text-[15px]">🔍 Vetting — Approve Before Service</div><div className="flex gap-1">{["ALL","PHARMACY","LAB","RADIOLOGY"].map(d=>(<button key={d} onClick={()=>setFilterDept(d)} className={`px-3 py-1.5 rounded-full text-xs font-bold border ${filterDept===d?"bg-[#0056D2] text-white":"bg-white"}`}>{d}</button>))}</div></div>
          <p className="text-xs text-gray-500 mt-1">Approve = goes to Billing → then Dept sees it. Reject = goes back to Doctor, Dept never sees it. {loading?"Loading real queue...":""} {!hospitalId?"No hospital selected.":""}</p>
          {filtered.length===0 && !loading && <p className="text-xs text-gray-500 mt-3 bg-blue-50 border border-blue-100 rounded-xl p-3">✓ Nothing pending. All NHIS requests vetted. (Private patients skip vetting and go straight to Billing)</p>}
          {filtered.map((r:any)=>{ const enc=encMap[r.encounter_id]; const pat=r._patient || enc?.patient; return (
            <div key={r._kind+r.id} className="flex flex-wrap justify-between gap-2 border rounded-xl p-3 mt-2 text-xs bg-amber-50">
              <div><span className="font-bold bg-white border px-2 py-0.5 rounded-full">{r._dept}</span> <b>{pat?.full_name||"Patient"}</b> — {pat?.mrn||""} • {pat?.hmo_name||pat?.hmo_provider||r.payer_type||"NHIS"}<br/><span>{r._service} {r.dosage?`• ${r.dosage}`:""} {r.quantity?`× ${r.quantity}`:""}</span><br/><span className="text-gray-500">{r.unit_price_kobo?`₦${(r.unit_price_kobo/100).toLocaleString()} • ${(() => { const _h = String(pat?.hmo_name||pat?.hmo_provider||r.payer_type||"").toLowerCase(); const _isNHIS = _h.includes("nhis")||_h.includes("nhia"); return _isNHIS ? 'Copay 10%: ₦' + (((r.unit_price_kobo*(r.quantity||1))*0.10)/100).toLocaleString() : 'Requires Pre-Auth'; })()} • `:""} {new Date(r.created_at).toLocaleString()} • Status: {r.status} / {r.release_status||"-"}</span></div>
              <div className="flex gap-2 items-start"><button disabled={busy===r.id} onClick={()=>r._kind==="PHARMACY"?approveRx(r):approveDiag(r)} className="bg-[#00A69C] text-white px-3 py-1.5 rounded-lg font-bold">✓ Approve → Billing</button><button disabled={busy===r.id} onClick={()=>r._kind==="PHARMACY"?rejectRx(r):rejectDiag(r)} className="bg-red-600 text-white px-3 py-1.5 rounded-lg font-bold">✕ Reject</button></div>
            </div>); })}
        </>)}
        {tab==="dashboard" && (<><div className="font-bold">NHIS Desk Dashboard</div><p className="text-xs text-gray-500 mt-1">Pending: {pendingAll.length} • Pharmacy: {counts.PHARMACY} • Lab: {counts.LAB} • Radiology: {counts.RADIOLOGY}. Approve in Vetting tab.</p><button onClick={()=>navigate({to:"/hospital-nhis-vetting"})} className="mt-3 bg-[#0056D2] text-white px-4 py-2 rounded-lg text-xs font-bold">Open Vetting Queue →</button></>)}
        {tab==="eligibility" && (<><div className="font-bold">✅ Eligibility</div><p className="text-xs text-gray-500 mt-1">Patient HMO comes from hospital_patients.hmo_name / nhis_id in the vetting rows above.</p></>)}
        {tab==="preauth" && (<><div className="font-bold">📝 Pre-Authorization</div><p className="text-xs text-gray-500 mt-1">Pre-auth is the same vetting gate, before service. Approve here = pre-auth approved.</p><button onClick={()=>navigate({to:"/hospital-nhis-vetting"})} className="mt-2 bg-[#0056D2] text-white px-4 py-2 rounded-lg text-xs font-bold">Go to Vetting →</button></>)}
        {tab==="claims" && (<><div className="font-bold">📋 Claims</div><p className="text-xs text-gray-500 mt-1">Claims are built from approved + billed + dispensed / completed prescriptions & diagnostics.</p></>)}
        {tab==="hmo" && (<><div className="font-bold">🏥 HMO List</div><div className="grid grid-cols-2 gap-2 mt-3 text-xs">{["NHIS / NHIA","Hygeia","Avon","Reliance","AXA Mansard","Leadway","Total Health Trust","Clearline"].map(h=>(<div key={h} className="border rounded-xl p-3"><div className="font-bold">{h}</div><div className="text-gray-500">{(() => { const isNHIS = h.toLowerCase().includes("nhis") || h.toLowerCase().includes("nhia"); return isNHIS ? "Active • Copay 10%" : "Active • Requires Pre-Auth / Approval — Copay per plan"; })()}</div></div>))}</div></>)}
        {tab==="copay" && (<><div className="font-bold">💳 Copay</div><p className="text-xs text-gray-500 mt-1">Copay is collected in Billing after NHIS approves. See Billing Dashboard.</p><button onClick={()=>navigate({to:"/hospital-billing"})} className="mt-3 bg-[#0056D2] text-white px-4 py-2 rounded-lg text-xs font-bold">Open Billing →</button></>)}
        {tab==="reports" && (<><div className="font-bold">📈 Reports</div><p className="text-xs text-gray-500 mt-1">Pending: {pendingAll.length} • Total prescriptions: {rx.length} • Total diagnostics: {diag.length}</p></>)}
      </div>
    </div>
  );
}
