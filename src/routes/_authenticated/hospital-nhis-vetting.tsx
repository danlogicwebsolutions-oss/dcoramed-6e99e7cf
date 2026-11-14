import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useHospital } from "@/hooks/use-hospital";
import { toast } from "sonner";
export const Route = createFileRoute("/_authenticated/hospital-nhis-vetting")({
  head: () => ({ meta: [
    { title: "NHIS & HMO Pending Vetting — D-Coramed" },
    { name: "description", content: "Review hospital insurance requests awaiting NHIS and HMO approval." },
    { property: "og:title", content: "NHIS & HMO Pending Vetting — D-Coramed" },
    { property: "og:description", content: "Review hospital insurance requests awaiting NHIS and HMO approval." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Page,
});
const HMO=(p:any)=>p?.hmo_name||p?.hmo_company||p?.hmo_provider||p?.hmo_label||p?.hmo||p?.insurance_type||p?.payer_name||"NHIS";
const ENROLLEE=(p:any)=>p?.hmo_enrollee_id||p?.nhis_id||p?.nhis_number||p?.hmo_reference||p?.dependant_hmo_id||p?.hmo_id||"";
const MRN = (p:any)=> p?.mrn || p?.file_no || p?.hospital_no || p?.patient_no || "";
function getPayer(pat:any, r:any){
  const p = String(pat?.payer_type || r?.payer_type || pat?.hmo_name || "").toLowerCase();
  if(p==="hmo") return "hmo";
  if(p==="nhis"||p==="nhia"||p.includes("nhis")||p.includes("nhia")) return "nhis";
  if(p==="private") return "private";
  const h = String(pat?.hmo_name||pat?.hmo_provider||"").toLowerCase();
  if(h && h!=="private" && !h.includes("nhis") && !h.includes("nhia")) return "hmo";
  return "private";
}
// FIX: Detect cashier role from every possible place — ctx shape differs per login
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

  // FIX: CASHIER MUST NOT SEE NHIS VETTING — bounce to Cashier Dashboard
  const role = getRole(ctx);
  const isCashier = ["cashier", "billing", "accountant", "accounts", "cashier_officer"].includes(role);
  useEffect(() => {
    if (isCashier) {
      toast.error("Cashier cannot access NHIS Vetting — returning to Cashier Dashboard.");
      navigate({ to: "/hospital-billing" as never });
    }
  }, [isCashier, navigate]);

  const load=async()=>{ if(!hospitalId) return; setLoading(true);
    const {data:pres}=await supabase.from("hospital_prescriptions").select("*").eq("hospital_id",hospitalId).order("created_at",{ascending:false}).limit(300);
    const {data:encs}=await supabase.from("hospital_encounters").select("*,patient:hospital_patients(*)").eq("hospital_id",hospitalId).limit(300);
    const m:Record<string,any>={}; const pm:Record<string,any>={}; (encs||[]).forEach((e:any)=>{ m[e.id]=e; if(e.patient) pm[e.hospital_patient_id]=e.patient; }); setEncMap(m);
    const {data:pats}=await supabase.from("hospital_patients").select("*").eq("hospital_id",hospitalId).limit(500);
    (pats||[]).forEach((p:any)=>{ if(!pm[p.id]) pm[p.id]=p; }); setPatMap(pm); setRx(pres||[]);
    const {data:d}=await supabase.from("hospital_diagnostic_orders").select("*").eq("hospital_id",hospitalId).order("created_at",{ascending:false}).limit(300); setDiag(d||[]); setLoading(false);
  };
  useEffect(()=>{ if(!isCashier) load(); },[hospitalId, isCashier]);
  // Auto-update: reload when prescriptions / diagnostics change, no manual refresh needed
  useEffect(()=>{
    if(!hospitalId || isCashier) return;
    let t:any=null;
    const reloadSoon=()=>{ if(t) clearTimeout(t); t=setTimeout(()=>{ void load(); },300); };
    const ch = supabase.channel(`nhis-vetting-live-${hospitalId}`)
      .on("postgres_changes",{event:"*",schema:"public",table:"hospital_prescriptions",filter:`hospital_id=eq.${hospitalId}`},reloadSoon)
      .on("postgres_changes",{event:"*",schema:"public",table:"hospital_diagnostic_orders",filter:`hospital_id=eq.${hospitalId}`},reloadSoon)
      .subscribe();
    return ()=>{ if(t) clearTimeout(t); void supabase.removeChannel(ch); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[hospitalId, isCashier]);
  const amt=(r:any)=> Number(r.unit_price_kobo||r.price_kobo||0)/100 || Number(r.amount||r.total||r.total_amount||0) || 0;
  const isInsurancePatient=(pat:any,r:any)=>{ if(!pat) return true; const pt=String(pat.payer_type||r?.payer_type||"").toLowerCase(); if(["nhis","hmo","nhia"].includes(pt)) return true; if(pt==="private" && !pat.hmo_name && !pat.hmo_company && !pat.hmo_provider && !pat.nhis_id && !pat.hmo_enrollee_id) return false; if(pat.hmo_name||pat.hmo_company||pat.nhis_id||pat.hmo_enrollee_id) return true; return pt!=="private"; };
  // FIXED: NHIS DRUGS NEVER ENTER THIS PAGE. Only HMO drugs + NHIS/HMO diagnostics.
  const pharmacyItems=useMemo(()=>rx.filter((r:any)=>{ const pat=encMap[r.encounter_id]?.patient||patMap[r.hospital_patient_id]; const payer=getPayer(pat,r); if(payer==="nhis") return false; if(payer!=="hmo") return false; if(!isInsurancePatient(pat,r)) return false; const st=String(r.status||"").toLowerCase(); const rel=String(r.release_status||"").toLowerCase(); const vet=String(r.nhis_vetting_status||"").toLowerCase(); if(["approved","approved_nhis","vetted","dispensed","rejected","rejected_nhis","cancelled"].includes(st) || ["approved","rejected"].includes(vet)) return false; if(vet==="pending") return true; return ["awaiting_vetting","pending","pending_vetting","pending_nhis_approval","awaiting_nhis","awaiting_nhis_vetting","sent_to_nhis","pharmacy_confirmed","awaiting_bill","requested","awaiting_pharmacy","awaiting_release"].includes(rel) || ["awaiting_vetting","pending","pending_vetting","pending_nhis_approval","awaiting_nhis"].includes(st) || !!r.pharmacy_vetted_at; }).map((r:any)=>{ const pat=encMap[r.encounter_id]?.patient||patMap[r.hospital_patient_id]; const ready=!!r.pharmacy_vetted_at||["awaiting_nhis","awaiting_nhis_vetting","sent_to_nhis","pharmacy_confirmed"].includes(String(r.release_status||"").toLowerCase()); const vetted=r.nhis_vetting_status||""; return {id:r.id,kind:"PHARMACY",dept:"PHARMACY",patient:pat?.full_name||pat?.name||"Patient",mrn:MRN(pat),hmo:HMO(pat),nhis:ENROLLEE(pat),phone:pat?.phone||"",diagnosis:encMap[r.encounter_id]?.chief_complaint||r.medication,amount:amt(r),service:`${r.medication} ${r.dosage||""} x${r.quantity||1}`,createdAt:r.created_at,encounterId:r.encounter_id,patientId:pat?.id||r.hospital_patient_id,ready,pharmacyNote:r.pharmacy_note||"",vetting:vetted,payer_type:"hmo"}; }),[rx,encMap,patMap]);
  const diagItems=useMemo(()=>diag.filter((d:any)=>{ const pat=encMap[d.encounter_id]?.patient||patMap[d.hospital_patient_id]||patMap[d.patient_id]; const payer=getPayer(pat,d); if(payer==="private") return false; if(!isInsurancePatient(pat,d)) return false; const st=String(d.status||"").toLowerCase(); const vet=String(d.nhis_vetting_status||"").toLowerCase(); if(["approved","approved_nhis","vetted","rejected","rejected_nhis","cancelled","completed","done"].includes(st) || ["approved","rejected"].includes(vet)) return false; return true; }).map((d:any)=>{ const pat=encMap[d.encounter_id]?.patient||patMap[d.hospital_patient_id]||patMap[d.patient_id]; const enc=encMap[d.encounter_id]; const dept=String(d.order_kind||"").toLowerCase()==="scan"||/scan|x-ray|ultrasound|mri|ct/i.test(String(d.test_name||""))?"RADIOLOGY":"LAB"; const service=Array.isArray(d.tests)?d.tests.join(", "):(d.tests||d.test_name||"Diagnostic"); return {id:d.id,kind:"DIAGNOSTIC",dept,patient:pat?.full_name||pat?.name||"Patient",mrn:MRN(pat),hmo:HMO(pat),nhis:ENROLLEE(pat),phone:pat?.phone||"",diagnosis:enc?.chief_complaint||service,amount:Number(d.amount||d.total||d.total_amount||0)||0,service,createdAt:d.created_at,encounterId:d.encounter_id,patientId:pat?.id||encMap[d.encounter_id]?.hospital_patient_id||d.hospital_patient_id,ready:true,pharmacyNote:"",vetting:d.nhis_vetting_status||"",payer_type:getPayer(pat,d)}; }).filter(Boolean),[diag,encMap,patMap]);
  const allItems=[...pharmacyItems,...diagItems];
  const groups=useMemo(()=>{ const map=new Map<string,any>(); allItems.forEach((it:any)=>{ const key=`${it.patientId||it.mrn}__${it.encounterId||"no-enc"}`; if(!map.has(key)) map.set(key,{key,patient:it.patient,mrn:it.mrn,hmo:it.hmo,nhis:it.nhis,phone:it.phone,diagnosis:it.diagnosis,createdAt:it.createdAt,items:[]}); map.get(key).items.push(it); }); return [...map.values()].map((g:any)=>({ ...g, total:g.items.filter((x:any)=>x.ready).reduce((s:any,x:any)=>s+x.amount,0), readyCount:g.items.filter((x:any)=>x.ready).length, waitingCount:g.items.filter((x:any)=>!x.ready).length, days:Math.max(0,Math.floor((Date.now()-new Date(g.createdAt).getTime())/86400000)) })); },[allItems]);
  const filtered=groups.filter((g:any)=>{ if(filter==="pharmacy-ready"&&!g.items.some((x:any)=>x.kind==="PHARMACY"&&x.ready)) return false; if(filter==="pharmacy-waiting"&&!g.items.some((x:any)=>x.kind==="PHARMACY"&&!x.ready)) return false; if(filter==="lab"&&!g.items.some((x:any)=>x.dept==="LAB")) return false; if(filter==="radiology"&&!g.items.some((x:any)=>x.dept==="RADIOLOGY")) return false; if(search&&!`${g.patient} ${g.mrn} ${g.hmo} ${g.nhis} ${g.phone} ${g.items.map((x:any)=>x.service).join(" ")}`.toLowerCase().includes(search.toLowerCase())) return false; return true; });
  const vetRequest = async (it: any, approve: boolean, reason: string) => {
    if (!hospitalId) throw new Error("Hospital access is required");
    const payer = it.payer_type || "hmo";
    const copayNote = payer === "nhis" ? "Approved by NHIS Desk - NHIS covers 100% of Labs/Radiology. NO co-pay, NO billing. Send straight to Lab/Radiology." : "Approved by HMO Desk - HMO covers 100%. No payment needed. Send to Dept to perform/dispense.";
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
  const vetOne=async(it:any, approve:boolean)=>{ let reason=""; if(!approve){ reason=(rejectReason[it.kind+it.id]||"").trim() || prompt(`Deny ${it.service} for ${it.patient} - Reason of denial?`,"Not covered by NHIS / HMO") || ""; if(!reason) return; } setBusy(it.kind+it.id); try{ await vetRequest(it,approve,reason); await load(); }catch(e:any){ alert("Vetting failed: "+e.message); } setBusy(null); };
  const vetGroupReady=async(g:any)=>{ const ready=g.items.filter((x:any)=>x.ready); if(!ready.length) return alert("No ready services - Pharmacy has not sent drugs yet."); if(!confirm(`Approve ALL READY for ${g.patient}? (${ready.length})`)) return; setBusy(g.key); try{ for(const it of ready){ await vetRequest(it,true,note); } await load(); alert(`Approved ${ready.length} service(s) - No payment needed, send to Dept.`); }catch(e:any){ alert(e.message); } setBusy(null); };
  const go=(to:string)=>navigate({to:to as never});
  const readyTotal=allItems.filter((x:any)=>x.ready).length; const waitingPharmacy=allItems.filter((x:any)=>x.kind==="PHARMACY"&&!x.ready).length;

  // FIX: If cashier, show redirect screen — never render vetting table
  if (isCashier) {
    return (<div className="min-h-screen bg-[#0056D2] flex items-center justify-center p-4"><div className="bg-white rounded-2xl p-6 max-w-sm w-full text-center"><div className="font-black text-lg">Cashier cannot access NHIS Vetting</div><p className="text-sm text-gray-500 mt-1">Returning you to Cashier Dashboard…</p><button type="button" onClick={()=>go("/hospital-billing")} className="mt-4 bg-[#0056D2] text-white px-4 py-2 rounded-full font-bold text-sm cursor-pointer">Go to Cashier Dashboard →</button></div></div>);
  }

  return (<div className="min-h-screen bg-[#0056D2]">
    <div className="bg-[#0056D2] text-white px-3 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sticky top-0 z-10"><div className="flex items-center gap-2"><button type="button" onClick={()=>go("/hospital-nhis-desk")} className="bg-white/15 rounded-lg px-2 py-1 cursor-pointer">←</button><span className="font-bold text-sm">NHIS PENDING VETTING — GROUPED BULK</span></div><div className="flex flex-wrap gap-2"><button type="button" onClick={()=>go("/hospital-nhis-desk")} className="bg-white text-[#0056D2] px-3 py-1.5 rounded-full font-bold text-xs cursor-pointer">NHIS Desk</button><button type="button" onClick={()=>go("/hospital-pharmacy")} className="bg-[#00A69C] text-[#0056D2] px-3 py-1.5 rounded-full font-bold text-xs cursor-pointer">Pharmacy</button><button type="button" onClick={()=>go("/hospital-billing")} className="bg-white text-[#0056D2] px-3 py-1.5 rounded-full font-bold text-xs cursor-pointer">Billing →</button><button type="button" onClick={()=>go("/hospital-billing-approved")} className="bg-amber-300 text-black px-3 py-1.5 rounded-full font-bold text-xs cursor-pointer">Approved Bills →</button></div></div>
    <div className="bg-amber-50 mx-2 mt-2 rounded-lg px-3 py-2 text-[11px] text-amber-800"><b>Flow:</b> NHIS Labs/Radiology → NHIS Desk Approve → straight to Lab/Rad, ₦0, NO co-pay. HMO (all) → NHIS Desk Approve → straight to Dept, ₦0. NHIS Drugs → Pharmacy → Cashier 10% — NEVER in this page. Billing writes billing fields.</div>
    <div className="bg-white m-2 rounded-2xl p-3">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3"><div className="border rounded-xl p-3"><div className="text-[11px] text-gray-500">Bulk Groups</div><div className="font-black text-lg">{groups.length} patients • {allItems.length} services</div><div className="text-[11px] text-blue-600 font-bold">Ready: {readyTotal}</div></div><div className="border rounded-xl p-3"><div className="text-[11px] text-gray-500">Drugs Waiting Pharmacy (HMO only)</div><div className="font-black text-lg">{waitingPharmacy}</div></div><div className="border rounded-xl p-3"><div className="text-[11px] text-gray-500">Drugs Ready (HMO only)</div><div className="font-black text-lg">{allItems.filter((x:any)=>x.kind==="PHARMACY"&&x.ready).length}</div></div><div className="border rounded-xl p-3"><div className="text-[11px] text-gray-500">Lab / Radiology Direct</div><div className="font-black text-lg">{allItems.filter((x:any)=>x.kind==="DIAGNOSTIC").length}</div></div></div>
      <div className="flex flex-wrap gap-2 mt-3">{["all","pharmacy-ready","pharmacy-waiting","lab","radiology"].map((f:any)=>(<button type="button" key={f} onClick={()=>setFilter(f)} className={`px-3 py-1.5 rounded-full text-xs font-bold border cursor-pointer ${filter===f?"bg-[#0056D2] text-white":""}`}>{f==="all"?"All":f==="pharmacy-ready"?"Drugs Ready":f==="pharmacy-waiting"?"Waiting Pharmacy":f==="lab"?"Lab":"Radiology"}</button>))}</div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mt-4"><div className="font-bold text-sm">PENDING VETTING — GROUPED BY PATIENT</div><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search patient / MRN / HMO / NHIS ID / service..." className="border rounded-full px-3 py-2 text-xs w-full sm:w-80" /></div>
      <div className="space-y-4 mt-3">{filtered.map((g:any)=>(
        <div key={g.key} className="border rounded-xl overflow-hidden">
          <div className="bg-gray-50 p-3">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
              <div><div className="font-bold text-base">{g.patient}</div><div className="flex flex-wrap gap-1.5 mt-1"><span className="bg-white border rounded-full px-2 py-0.5 text-[11px] font-bold">MRN: {g.mrn||"—"}</span><span className="bg-blue-100 text-blue-800 rounded-full px-2 py-0.5 text-[11px] font-bold">HMO: {g.hmo} {g.hmoPlan ? `(${g.hmoPlan})` : ''}</span><span className="bg-blue-50 text-[#0056D2] rounded-full px-2 py-0.5 text-[11px] font-bold">NHIS / Enrollee ID: {g.nhis||"— NOT ATTACHED"}</span>{g.phone?<span className="bg-white border rounded-full px-2 py-0.5 text-[11px]">📞 {g.phone}</span>:null}</div><div className="text-[11px] text-gray-500 mt-1">Diagnosis: {g.diagnosis} • {g.items.length} service(s) • Ready: {g.readyCount} • Waiting Pharmacy: {g.waitingCount} • {g.days} day(s) • Ready Total: {g.total>0?`₦${g.total.toLocaleString()}`:"Tariff / To be billed"}</div></div>
              <button type="button" disabled={busy===g.key} onClick={()=>vetGroupReady(g)} className="bg-[#0056D2] text-white px-3 py-2 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer disabled:opacity-50">✓ APPROVE ALL READY IN THIS BULK</button>
            </div>
          </div>
          <div className="overflow-x-auto"><table className="w-full text-[11px] min-w-[720px]"><thead><tr className="text-left text-gray-500 border-t"><th className="p-2.5">Service</th><th className="p-2.5">Dept / Status</th><th className="p-2.5">Amount / Pharmacy Note</th><th className="p-2.5">Reason of Denial</th><th className="p-2.5">Action</th></tr></thead><tbody>{g.items.map((it:any)=>(<tr key={it.kind+it.id} className="border-t align-top"><td className="p-2.5"><b>{it.service}</b><br/><span className="text-gray-500">PV-{String(it.id).slice(-8).toUpperCase()}</span><br/><span className="text-[10px] text-[#0056D2] font-bold">{it.vetting?`Vetting: ${it.vetting}`:""}</span></td><td className="p-2.5"><b>{it.dept}</b><br/>{!it.ready?<span className="inline-block bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-bold mt-1">⏳ Waiting Pharmacy Check</span>:it.kind==="PHARMACY"?<span className="inline-block bg-[#00A69C] text-[#0056D2] px-2 py-0.5 rounded-full font-bold mt-1">✓ Pharmacy Sent</span>:<span className="inline-block bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-bold mt-1">Direct to NHIS</span>}</td><td className="p-2.5 font-bold">{it.amount>0?`₦${it.amount.toLocaleString()}`:"—"}<br/><span className="text-gray-500 font-normal text-[10px]">{it.pharmacyNote||""}</span></td><td className="p-2.5"><input value={rejectReason[it.kind+it.id]||""} onChange={e=>setRejectReason((s:any)=>({...s,[it.kind+it.id]:e.target.value}))} placeholder="Reason if denying this one..." className="border rounded px-2 py-2 w-full text-[11px] min-w-[140px]" /></td><td className="p-2.5"><div className="flex gap-1">{it.ready?<><button type="button" disabled={busy===it.kind+it.id} onClick={()=>vetOne(it,true)} className="bg-[#0056D2] text-white px-2.5 py-2 rounded font-bold text-[10px] whitespace-nowrap cursor-pointer disabled:opacity-50">✓ APPROVE</button><button type="button" disabled={busy===it.kind+it.id} onClick={()=>vetOne(it,false)} className="bg-red-600 text-white px-2.5 py-2 rounded font-bold text-[10px] whitespace-nowrap cursor-pointer disabled:opacity-50">✕ REJECT</button></>:<span className="text-[10px] text-gray-400">Locked — Pharmacy</span>}</div></td></tr>))}</tbody></table></div>
          <div className="bg-gray-50 px-3 py-2 text-[11px]"><b>Bulk:</b> <button type="button" onClick={()=>vetGroupReady(g)} className="bg-[#0056D2] text-white px-3 py-1 rounded font-bold cursor-pointer">✓ APPROVED — Approve all READY</button> <span className="text-gray-500">To deny some: use ✕ REJECT per service with reason — rest stay approved. Partial approval.</span></div>
        </div>))}
      {filtered.length===0 && <div className="border rounded-xl p-6 text-center text-gray-500">{loading?"Loading...":"✓ Nothing pending. NHIS Drugs go to Cashier, not here."}</div>}
      <div className="mt-3"><label className="text-xs font-bold">NHIS Desk Note (added to approvals)</label><input value={note} onChange={e=>setNote(e.target.value)} placeholder="Approval note..." className="w-full border rounded-lg px-2 py-2 text-xs mt-1" /></div>
      </div>
    </div></div>);
}
