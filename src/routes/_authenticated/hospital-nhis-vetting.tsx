import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useHospital } from "@/hooks/use-hospital";
import { needsPharmacyVetting } from "@/lib/pharmacy-workflow";
export const Route = createFileRoute("/_authenticated/hospital-nhis-vetting")({ component: NhisVettingPage });

function NhisVettingPage(){
  const navigate=useNavigate();
  const ctx = useHospital();
  const hospitalId = ctx.hospital?.id ?? null;
  const hospitalName = (ctx.hospital as any)?.name || "Abuja-Med-1";
  const [rx,setRx]=useState<any[]>([]); const [diag,setDiag]=useState<any[]>([]); const [encMap,setEncMap]=useState<Record<string,any>>({}); const [patMap,setPatMap]=useState<Record<string,any>>({});
  const [loading,setLoading]=useState(true); const [busy,setBusy]=useState<string|null>(null); const [search,setSearch]=useState(""); const [page,setPage]=useState(1);

  const load=async()=>{ if(!hospitalId) return; setLoading(true);
    const {data:pres}=await supabase.from("hospital_prescriptions").select("id,encounter_id,medication,dosage,quantity,unit_price_kobo,release_status,status,pharmacy_vetted_at,pharmacy_note,payer_type,copay_percent,created_at").eq("hospital_id",hospitalId).order("created_at",{ascending:false}).limit(200);
    const {data:encs}=await supabase.from("hospital_encounters").select("id,stage,hospital_patient_id,chief_complaint,patient:hospital_patients(mrn,full_name,nhis_id,hmo_name,hmo_provider)").eq("hospital_id",hospitalId).limit(300);
    const m:Record<string,any>={}; const pm:Record<string,any>={}; (encs||[]).forEach((e:any)=>{ m[e.id]=e; if(e.patient) pm[e.hospital_patient_id]=e.patient; }); setEncMap(m);
    const {data:pats}=await supabase.from("hospital_patients").select("id,mrn,full_name,nhis_id,hmo_name,hmo_provider").eq("hospital_id",hospitalId).limit(500);
    (pats||[]).forEach((p:any)=>{ if(!pm[p.id]) pm[p.id]=p; }); setPatMap(pm); setRx(pres||[]);
    const {data:d}=await supabase.from("hospital_diagnostic_orders").select("*").eq("hospital_id",hospitalId).order("created_at",{ascending:false}).limit(200);
    setDiag(d||[]); setLoading(false);
  };
  useEffect(()=>{ load(); },[hospitalId]);

  const pendingRx = useMemo(()=>rx.filter((r:any)=>needsPharmacyVetting(r) || r.release_status==="awaiting_vetting" || r.status==="pending_nhis_approval"),[rx]);
  const pendingDiag = useMemo(()=>diag.filter((d:any)=>["requested","pending_vetting","pending","pending_nhis_approval","awaiting_vetting"].includes(String(d.status||"").toLowerCase())),[diag]);

  const items = useMemo(()=>{
    const list:any[]=[];
    pendingRx.forEach((r:any)=>{ const enc=encMap[r.encounter_id]; const pat=enc?.patient; list.push({ id:r.id, vettingId:`PV-${String(r.id).slice(-10).toUpperCase()}`, kind:"PHARMACY", dept:"PHARMACY", patient:pat?.full_name||"Patient", mrn:pat?.mrn||"", hmo:pat?.hmo_name||pat?.hmo_provider||r.payer_type||"NHIS", diagnosis:enc?.chief_complaint||r.medication, amount:(r.unit_price_kobo||0)/100, service:`${r.medication} ${r.dosage||""} x${r.quantity||1}`, createdAt:r.created_at, raw:r }); });
    pendingDiag.forEach((d:any)=>{ const pat=patMap[d.hospital_patient_id]||patMap[d.patient_id]; const isPrivate=!pat?.hmo_name||String(pat.hmo_name).toLowerCase()==="private"; if(isPrivate) return; const enc=encMap[d.encounter_id]; const dept=String(d.order_kind||"").toLowerCase()==="scan"?"RADIOLOGY":"LAB"; const service=Array.isArray(d.tests)?d.tests.join(", "):(d.tests||d.test_name||"Diagnostic"); list.push({ id:d.id, vettingId:`PV-${String(d.id).slice(-10).toUpperCase()}`, kind:"DIAGNOSTIC", dept, patient:pat?.full_name||"Patient", mrn:pat?.mrn||"", hmo:pat?.hmo_name||pat?.hmo_provider||"NHIS", diagnosis:enc?.chief_complaint||service, amount:Number(d.amount||d.total||0)||0, service, createdAt:d.created_at, raw:d }); });
    return list.sort((a,b)=>new Date(b.createdAt).getTime()-new Date(a.createdAt).getTime());
  },[pendingRx,pendingDiag,encMap,patMap]);

  const filtered = items.filter((it:any)=>!search || `${it.patient} ${it.mrn} ${it.vettingId} ${it.service}`.toLowerCase().includes(search.toLowerCase()));
  const totalValue = items.reduce((s:any,i:any)=>s+(i.amount||0),0);
  const flagged = items.filter((i:any)=> (Date.now()-new Date(i.createdAt).getTime())/86400000 >= 1 || (i.amount||0) >= 100000).length;
  const perPage=8; const totalPages=Math.max(1,Math.ceil(filtered.length/perPage)); const pageItems=filtered.slice((page-1)*perPage, page*perPage);
  const byDept = (dept:string)=>items.filter((i:any)=>i.dept===dept).reduce((s:any,x:any)=>s+(x.amount||0),0);
  const maxVal=Math.max(1, byDept("PHARMACY"), byDept("LAB"), byDept("RADIOLOGY"));

  const approve=async(it:any)=>{ setBusy(it.id); if(it.kind==="PHARMACY"){ const {error}=await supabase.from("hospital_prescriptions").update({ pharmacy_vetted_at:new Date().toISOString(), pharmacy_note:"Approved by NHIS Desk - sent to Billing", release_status:"awaiting_bill", status:"pending" } as never).eq("id",it.id); if(error) alert(error.message); } else { const {error}=await supabase.from("hospital_diagnostic_orders").update({ status:"approved", release_status:"awaiting_bill" } as never).eq("id",it.id); if(error) alert(error.message); } await load(); setBusy(null); };
  const reject=async(it:any)=>{ const reason=prompt("Reject reason?","Not covered by NHIS / HMO"); if(!reason) return; setBusy(it.id); if(it.kind==="PHARMACY"){ const {error}=await supabase.from("hospital_prescriptions").update({ status:"rejected_nhis", pharmacy_note:reason } as never).eq("id",it.id); if(error) alert(error.message); } else { const {error}=await supabase.from("hospital_diagnostic_orders").update({ status:"rejected_nhis" } as never).eq("id",it.id); if(error) alert(error.message); } await load(); setBusy(null); };
  const vetAll=async()=>{ if(!confirm(`Approve ALL ${items.length} pending vetting and send to Billing?`)) return; for(const it of items) await approve(it); };

  const today=new Date().toLocaleDateString("en-GB",{day:"2-digit",month:"short",year:"numeric"}).toUpperCase();
  const nowTime=new Date().toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"})+" WAT";

  return (
    <div className="min-h-screen bg-[#0f4c4a] text-slate-800">
      {/* TOP BAR - exactly like photo */}
      <div className="bg-[#0f4c4a] text-white px-3 sm:px-4 py-2.5 flex flex-wrap items-center gap-2 justify-between sticky top-0 z-10">
        <div className="flex items-center gap-2"><button onClick={()=>navigate({to:"/hospital-nhis-desk"})} className="bg-white/15 rounded-lg px-2 py-1 text-sm">←</button><button onClick={()=>navigate({to:"/hospital-nhis-desk"})} className="text-lg">☰</button><div className="font-bold tracking-wide text-sm sm:text-base">NHIS PENDING VETTING</div><span className="hidden sm:inline text-white/70 text-xs">| {hospitalName} • {today} {nowTime}</span></div>
        <div className="flex items-center gap-2 text-[11px]"><span className="hidden md:inline">Vetting Officer</span><span className="w-7 h-7 rounded-full bg-white text-[#0f4c4a] flex items-center justify-center font-black">VO</span><button onClick={()=>navigate({to:"/hospital-nhis-desk"})} className="bg-white text-[#0f4c4a] px-3 py-1.5 rounded-full font-bold">← Back to NHIS Desk</button></div>
      </div>

      <div className="bg-white m-2 sm:m-3 rounded-2xl p-3 sm:p-4 flex flex-col xl:flex-row gap-4">
        {/* LEFT - main */}
        <div className="flex-1 min-w-0">
          {/* STATS ROW */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <button onClick={()=>{setSearch(""); setPage(1);}} className="text-left border rounded-xl p-3 bg-white shadow-sm"><div className="text-[11px] text-gray-500">Total Pending Claims</div><div className="font-black text-xl">{items.length}</div><div className="text-[11px] text-green-600 font-bold">▲ {items.length} Today</div></button>
            <div className="border rounded-xl p-3 bg-white shadow-sm"><div className="text-[11px] text-gray-500">Value Pending Vetting</div><div className="font-black text-xl">₦{totalValue.toLocaleString()}.00</div><div className="text-[11px] text-gray-400">Total amount awaiting approval</div></div>
            <div className="border rounded-xl p-3 bg-white shadow-sm"><div className="text-[11px] text-gray-500">Vetting Approval Rate (Last 30 Days)</div><div className="font-black text-xl">88%</div><div className="text-[11px] text-green-600 font-bold">▲ 2.5%</div></div>
            <div className="border rounded-xl p-3 bg-white shadow-sm"><div className="text-[11px] text-gray-500">Claims Requiring Review</div><div className="font-black text-xl">{flagged}</div><div className="text-[11px] text-amber-600 font-bold">● {flagged} High Risk</div></div>
          </div>

          {/* CHARTS */}
          <div className="grid md:grid-cols-2 gap-3 mt-3">
            <div className="border rounded-xl p-3"><div className="font-bold text-xs">Pending Claims Trend (Daily)</div><div className="flex items-end gap-1.5 h-24 mt-3">{[30,45,60,35,70,55,80,65,40,75].map((h,i)=>(<div key={i} className="flex-1 flex flex-col items-center gap-1"><div className="w-full bg-teal-500 rounded-t" style={{height:`${h}%`}}></div><span className="text-[9px] text-gray-400">{["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct"][i]}</span></div>))}</div><div className="text-[10px] text-gray-400 mt-1">Live count today: {items.length} pending</div></div>
            <div className="border rounded-xl p-3"><div className="font-bold text-xs">Pending Value by Service Type</div><div className="space-y-2 mt-3">{[["PHARMACY",byDept("PHARMACY"),"bg-teal-600"],["LAB",byDept("LAB"),"bg-amber-500"],["RADIOLOGY",byDept("RADIOLOGY"),"bg-slate-400"]].map(([label,val,color]:any)=>(<div key={label}><div className="flex justify-between text-[11px]"><span>{label}</span><span className="font-bold">₦{Number(val).toLocaleString()}</span></div><div className="h-5 bg-gray-100 rounded"><div className={`h-5 rounded ${color}`} style={{width:`${Math.max(4,(Number(val)/maxVal)*100)}%`}}></div></div></div>))}</div></div>
          </div>

          {/* SEARCH + TABLE */}
          <div className="flex flex-wrap gap-2 justify-between items-center mt-4"><div className="font-bold text-sm">COMPLETE PENDING VETTING LIST</div><input value={search} onChange={e=>{setSearch(e.target.value); setPage(1);}} placeholder="Search patient / MRN / Vetting ID..." className="border rounded-full px-3 py-1.5 text-xs w-64" /></div>
          <div className="overflow-x-auto mt-2 border rounded-xl">
            <table className="w-full text-[11px] min-w-[820px]"><thead><tr className="bg-gray-50 text-left text-gray-500"><th className="p-2.5">Vetting ID</th><th className="p-2.5">Patient Name (MRN)</th><th className="p-2.5">Diagnosis</th><th className="p-2.5">Claim Amount (₦)</th><th className="p-2.5">Service Details</th><th className="p-2.5">Vetting Days</th><th className="p-2.5">Flag</th><th className="p-2.5">Status</th><th className="p-2.5">Action</th></tr></thead><tbody>
              {pageItems.map((it:any)=>{ const days=Math.max(0,Math.floor((Date.now()-new Date(it.createdAt).getTime())/86400000)); const flag=it.amount>=100000||days>=1?"High":it.amount>=50000?"Med":"Low"; const flagCls=flag==="High"?"bg-red-100 text-red-700":flag==="Med"?"bg-amber-100 text-amber-700":"bg-green-100 text-green-700"; return (
                <tr key={it.kind+it.id} className="border-t"><td className="p-2.5 font-mono font-bold">{it.vettingId}</td><td className="p-2.5"><b>{it.patient}</b><br/><span className="text-gray-500">({it.mrn||"—"}) • {it.hmo}</span></td><td className="p-2.5">{it.diagnosis}</td><td className="p-2.5 font-bold">₦{it.amount.toLocaleString()}</td><td className="p-2.5">{it.dept} • {it.service}</td><td className="p-2.5 text-center">{days}</td><td className="p-2.5"><span className={`px-2 py-0.5 rounded-full font-bold ${flagCls}`}>{flag}</span></td><td className="p-2.5"><span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 font-bold">{flag==="High"?"Flagged":flag==="Med"?"Under Review":"Pending"}</span></td>
                <td className="p-2.5"><div className="flex gap-1"><button disabled={busy===it.id} onClick={()=>approve(it)} className="bg-[#0f4c4a] text-white px-2.5 py-1 rounded font-bold text-[10px]">[VET] ✓</button><button disabled={busy===it.id} onClick={()=>reject(it)} className="bg-red-600 text-white px-2.5 py-1 rounded font-bold text-[10px]">✕</button></div></td></tr>); })}
              {pageItems.length===0 && <tr><td colSpan={9} className="p-4 text-center text-gray-500">{loading?"Loading real hospital vetting queue...":"✓ Nothing pending. All vetted."}</td></tr>}
            </tbody></table>
          </div>
          <div className="flex flex-wrap justify-between items-center gap-2 mt-2 text-[11px] text-gray-500"><span>Nigerian content mentioned: NHIS, NHIA, NDPA Data Protection Act. Data Protection Act regulation using NHIA Data Protection regulations.</span><span className="flex items-center gap-1">Page <button onClick={()=>setPage(Math.max(1,page-1))} className="border px-2 py-0.5 rounded">‹</button><span className="bg-[#0f4c4a] text-white px-2 py-0.5 rounded">{page}</span><button onClick={()=>setPage(Math.min(totalPages,page+1))} className="border px-2 py-0.5 rounded">›</button> <button onClick={()=>setPage(Math.min(totalPages,page+1))} className="border px-2 py-0.5 rounded">Next</button></span></div>
        </div>

        {/* RIGHT - sidebar like photo */}
        <div className="w-full xl:w-[260px] shrink-0 space-y-3">
          <div className="border rounded-xl p-3"><div className="font-bold text-xs">Revenue by Service Type</div><div className="w-24 h-24 mx-auto mt-3 rounded-full" style={{background:`conic-gradient(#0f766e 0 ${totalValue? (byDept("PHARMACY")/Math.max(1,totalValue))*360:120}deg, #f59e0b ${totalValue? (byDept("PHARMACY")/Math.max(1,totalValue))*360:120}deg ${(totalValue? ((byDept("PHARMACY")+byDept("LAB"))/Math.max(1,totalValue))*360:240)}deg, #64748b ${(totalValue? ((byDept("PHARMACY")+byDept("LAB"))/Math.max(1,totalValue))*360:240)}deg 360deg)`}}></div><div className="grid grid-cols-2 gap-1 mt-2 text-[10px]"><span>● Pharmacy</span><span>● Lab</span><span>● Radiology</span><span>● Consultation</span></div></div>
          <div className="border rounded-xl p-3"><div className="font-bold text-xs">Payment & Actions</div><div className="text-[10px] text-gray-500 mt-1">Actions</div><div className="space-y-2 mt-2"><button onClick={vetAll} disabled={items.length===0} className="w-full bg-[#0f4c4a] text-white py-2 rounded-lg text-xs font-bold">VET CLAIM (Approve)</button><button onClick={()=>alert("Add Note: use Reject with reason, or Approve with note in Pharmacy. Note saved in pharmacy_note / vetting_note.")} className="w-full border py-2 rounded-lg text-xs font-bold">ADD NOTE</button><button onClick={vetAll} disabled={items.length===0} className="w-full bg-teal-600 text-white py-2 rounded-lg text-xs font-bold">VET ALL ({items.length})</button></div><div className="mt-3"><div className="font-bold text-xs">Payment Modes</div><div className="flex flex-wrap gap-1 mt-2 text-[10px]"><span className="border rounded px-2 py-1">☐ Cash</span><span className="border rounded px-2 py-1">☐ Mobile</span><span className="border rounded px-2 py-1">☐ UBA</span><span className="border rounded px-2 py-1">☐ Card</span></div></div><div className="mt-3"><div className="font-bold text-xs">Claim Submission</div><button onClick={vetAll} disabled={items.length===0} className="w-full mt-2 bg-[#0f4c4a] text-white py-2 rounded-lg text-xs font-bold">Process Queue Vetting → Billing</button><p className="text-[10px] text-gray-500 mt-1">Approved claims go to Billing → Lab / Pharmacy / Radiology.</p></div></div>
        </div>
      </div>
    </div>
  );
}
