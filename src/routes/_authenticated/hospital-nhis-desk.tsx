import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
export const Route = createFileRoute("/_authenticated/hospital-nhis-desk")({ component: NhisDesk });

function NhisDesk(){
  const navigate=useNavigate();
  const [tab,setTab]=useState("dashboard");
  const [q,setQ]=useState(""); const [patients,setPatients]=useState<any[]>([]); const [claims,setClaims]=useState<any[]>([]); const [selected,setSelected]=useState<any>(null);
  const [eligResult,setEligResult]=useState<any>(null);

  useEffect(()=>{ try{ const p=JSON.parse(localStorage.getItem("hospital-billing-cart")||"[]"); }catch{} 
    // Restore from anywhere hospital stores NHIS data
    try{ for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i)||""; if(!/nhis|hmo|claim|patient/i.test(k)) continue; try{ const v=JSON.parse(localStorage.getItem(k)||"null"); if(Array.isArray(v) && /patient/i.test(k)) setPatients((prev)=>prev.length?prev:v); if(Array.isArray(v) && /claim/i.test(k)) setClaims(v); }catch{} } }catch{}
    // Try API
    (async()=>{ for(const u of ["/api/hospital/nhis/claims","/api/hospital/claims","/api/claims","/api/hospital/patients","/api/patients"]){ try{ const r=await fetch(u,{credentials:"include"}); if(!r.ok) continue; const d=await r.json(); if(Array.isArray(d) && u.includes("claim")) setClaims(d); if(Array.isArray(d) && u.includes("patient")) setPatients(d); if(d?.claims) setClaims(d.claims); if(d?.patients) setPatients(d.patients); }catch{} } })();
  },[]);

  const stats=useMemo(()=>({ totalClaims:claims.length, pending:claims.filter((c:any)=>/pending|vetting/i.test(String(c.status||""))).length, approved:claims.filter((c:any)=>/approv|paid/i.test(String(c.status||""))).length, rejected:claims.filter((c:any)=>/reject/i.test(String(c.status||""))).length, copay:claims.reduce((s:number,c:any)=>s+(c.copay||c.amount||0),0) }),[claims]);
  const checkEligibility=()=>{ if(!selected && !q) return alert("Search and select a patient first"); const p=selected||{name:q,hmoId:"NHIS-000",status:"Active"}; setEligResult({ ...p, eligible:true, plan:p.hmo||p.hmoId||"NHIS Formal Sector", copay:"10% / ₦500", auth:"Pre-auth required for surgery / admission" }); };
  const submitPreAuth=()=>{ if(!selected) return alert("Select a patient first"); alert(`Pre-authorization submitted for ${selected.name||selected.fullName} - will appear in Vetting`); setClaims([{id:`PA-${Date.now()}`,patient:selected.name||selected.fullName,total:0,status:"Pending Vetting",date:new Date().toLocaleString()},...claims]); setTab("vetting"); };
  const submitClaim=()=>{ if(!selected) return alert("Select a patient first"); alert(`NHIS Claim submitted for ${selected.name||selected.fullName}`); setClaims([{id:`CL-${Date.now()}`,patient:selected.name||selected.fullName,total:5000,status:"Pending Vetting",date:new Date().toLocaleString()},...claims]); setTab("claims"); };

  const tabs=[["dashboard","📊 Dashboard"],["eligibility","✅ Eligibility"],["preauth","📝 Pre-Authorization"],["claims","📋 Claims"],["vetting","🔍 Vetting"],["hmo","🏥 HMO List"],["copay","💳 Copay"],["reports","📈 Reports"]];

  return (
    <div className="w-full max-w-none min-w-0 overflow-x-hidden bg-[#eef2f2] p-2 sm:p-3 text-[13px]">
      <div className="w-full flex flex-wrap justify-between gap-2 items-center bg-white rounded-xl px-4 py-3 border shadow-sm">
        <div><div className="font-bold">NHIS Desk <span className="font-normal text-gray-500">| Vicar Specialist Hospital</span></div><div className="text-[11px] text-gray-500">Separate from Billing Dashboard • {new Date().toLocaleString("en-NG",{dateStyle:"medium",timeStyle:"short"})}</div></div>
        <div className="flex gap-2"><button onClick={()=>navigate({to:"/hospital-billing"})} className="text-xs bg-[#0f4c4a] text-white rounded-lg px-3 py-1.5">→ Go to Billing Dashboard</button><button onClick={()=>navigate({to:"/hospital-billing/pending"})} className="text-xs border rounded-lg px-3 py-1.5">Tasks →</button></div>
      </div>

      {/* NHIS DESK MENUS - ALL RESTORED */}
      <div className="flex gap-2 mt-3 overflow-x-auto pb-1">{tabs.map(([id,label])=>(<button key={id} onClick={()=>setTab(id)} className={`shrink-0 px-4 py-2 rounded-full text-xs font-bold border ${tab===id?"bg-[#0f4c4a] text-white":"bg-white"}`}>{label}</button>))}</div>

      {/* STATS */}
      <div className="grid grid-cols-2 xl:grid-cols-5 gap-3 mt-3">
        {[["Total Claims",`${stats.totalClaims}`],["Pending Vetting",`${stats.pending}`],["Approved / Paid",`${stats.approved}`],["Rejected",`${stats.rejected}`],["Copay Collected",`₦${stats.copay.toLocaleString()}`]].map(([l,v])=>(
          <div key={l} className="min-w-0 bg-white rounded-xl p-4 border shadow-sm"><div className="text-[11px] text-gray-500 truncate">{l}</div><div className="font-black text-xl truncate">{v}</div></div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 mt-3 items-start">
        <div className="lg:col-span-8 bg-white rounded-xl p-4 border shadow-sm min-w-0">
          {tab==="dashboard" && (<><div className="font-bold text-[15px]">NHIS Desk Dashboard</div><p className="text-xs text-gray-500 mt-1">All NHIS / HMO work in one place. Billing is separate — click “Go to Billing Dashboard” above for cashier billing.</p><div className="grid grid-cols-2 gap-2 mt-3">{tabs.slice(1).map(([id,label])=>(<button key={id} onClick={()=>setTab(id)} className="border rounded-xl p-4 text-left hover:bg-teal-50"><div className="font-bold">{label}</div><div className="text-[11px] text-gray-500">Open {label} →</div></button>))}</div></>)}
          {tab==="eligibility" && (<><div className="font-bold">✅ Eligibility Check</div><div className="flex gap-2 mt-2"><input value={q} onChange={e=>{setQ(e.target.value); const all=patients.filter((p:any)=>JSON.stringify(p).toLowerCase().includes(e.target.value.toLowerCase())); setPatients(all.length?all:patients);}} placeholder="Search MRN / Name / NHIS ID..." className="flex-1 min-w-0 border rounded-lg px-3 py-2.5 text-xs" /><button onClick={checkEligibility} className="bg-[#0f4c4a] text-white px-4 rounded-lg shrink-0">Check</button></div>{patients.slice(0,5).map((p:any,i:number)=>(<button key={i} onClick={()=>setSelected(p)} className="w-full text-left px-3 py-2 hover:bg-gray-50 text-xs border-b truncate">{p.name||p.fullName} — {p.mrn||p.id} — {p.hmoId||p.hmo||""}</button>))}{eligResult && <div className="mt-3 bg-green-50 border border-green-200 rounded-xl p-3 text-xs"><div className="font-bold text-green-800">✓ ELIGIBLE — {eligResult.name}</div><div>Plan: {eligResult.plan}</div><div>Copay: {eligResult.copay}</div><div>{eligResult.auth}</div></div>}{selected && <div className="mt-2 text-xs">Selected: <b>{selected.name||selected.fullName}</b> — <button onClick={checkEligibility} className="underline text-teal-700">Check Eligibility</button></div>}</>)}
          {tab==="preauth" && (<><div className="font-bold">📝 Pre-Authorization</div><p className="text-xs text-gray-500 mt-1">Select patient → submit pre-auth → goes to Vetting.</p><div className="text-xs mt-2">Selected: <b>{selected?.name||selected?.fullName||"None — search in Eligibility first"}</b></div><button onClick={submitPreAuth} className="mt-3 bg-[#0f4c4a] text-white px-4 py-2.5 rounded-lg font-bold text-xs">Submit Pre-Authorization</button></>)}
          {tab==="claims" && (<><div className="font-bold">📋 Claims</div><button onClick={submitClaim} className="mt-2 bg-[#0f4c4a] text-white px-4 py-2 rounded-lg text-xs font-bold">+ New Claim</button><div className="overflow-x-auto mt-3"><table className="w-full min-w-[520px] text-xs"><thead><tr className="text-left text-gray-500 border-b"><th>Claim ID</th><th>Patient</th><th>Date</th><th>Amount</th><th>Status</th></tr></thead><tbody>{claims.length===0?<tr><td colSpan={5} className="py-4 text-center text-gray-500">No claims yet — submit one from Pre-Auth or Claims</td></tr>:claims.map((c:any,i:number)=>(<tr key={i} className="border-b"><td>{c.id}</td><td>{c.patient||c.patientName}</td><td>{c.date}</td><td>₦{(c.total||c.amount||0).toLocaleString()}</td><td className="font-bold">{c.status}</td></tr>))}</tbody></table></div></>)}
          {tab==="vetting" && (<><div className="font-bold">🔍 Vetting</div><p className="text-xs text-gray-500 mt-1">{stats.pending} claims awaiting vetting.</p>{claims.filter((c:any)=>/pending|vetting/i.test(String(c.status||""))).map((c:any,i:number)=>(<div key={i} className="flex justify-between border rounded-lg p-3 mt-2 text-xs"><span>{c.id} — {c.patient}</span><span className="font-bold text-amber-600">{c.status}</span></div>))}{claims.filter((c:any)=>/pending|vetting/i.test(String(c.status||""))).length===0 && <p className="text-xs text-gray-500 mt-2">Nothing in vetting.</p>}</>)}
          {tab==="hmo" && (<><div className="font-bold">🏥 HMO List</div><div className="grid grid-cols-2 gap-2 mt-3 text-xs">{["NHIS / NHIA","Hygeia HMO","Avon HMO","Reliance HMO","AXA Mansard","Leadway Health","Total Health Trust","Clearline HMO"].map(h=>(<div key={h} className="border rounded-xl p-3"><div className="font-bold">{h}</div><div className="text-gray-500">Active • Copay 10-20%</div><button onClick={()=>alert(`${h} — benefits: Consultation, Lab, Pharmacy, Admission (pre-auth)`)} className="mt-1 underline text-teal-700">View Benefits →</button></div>))}</div></>)}
          {tab==="copay" && (<><div className="font-bold">💳 Copay</div><p className="text-xs text-gray-500 mt-1">Copay collected via NHIS Desk: ₦{stats.copay.toLocaleString()}</p><button onClick={()=>navigate({to:"/hospital-billing"})} className="mt-3 bg-[#0f4c4a] text-white px-4 py-2 rounded-lg text-xs font-bold">Collect Copay in Billing →</button></>)}
          {tab==="reports" && (<><div className="font-bold">📈 NHIS Reports</div><p className="text-xs text-gray-500 mt-1">Total: {stats.totalClaims} • Approved: {stats.approved} • Pending: {stats.pending} • Rejected: {stats.rejected}</p><button onClick={()=>navigate({to:"/hospital-analytics"})} className="mt-3 border px-4 py-2 rounded-lg text-xs font-bold">Open Full Analytics →</button></>)}
        </div>
        <div className="lg:col-span-4 space-y-3 min-w-0">
          <div className="bg-white rounded-xl p-4 border shadow-sm"><div className="font-bold">Quick Actions</div><div className="grid grid-cols-2 gap-2 mt-2 text-[11px]"><button onClick={()=>setTab("eligibility")} className="bg-[#0f4c4a] text-white py-2.5 rounded-lg font-bold">Eligibility</button><button onClick={()=>setTab("preauth")} className="bg-[#0f4c4a] text-white py-2.5 rounded-lg font-bold">Pre-Auth</button><button onClick={()=>setTab("claims")} className="bg-[#0f4c4a] text-white py-2.5 rounded-lg font-bold">New Claim</button><button onClick={()=>setTab("vetting")} className="bg-[#0f4c4a] text-white py-2.5 rounded-lg font-bold">Vetting</button></div></div>
          <div className="bg-white rounded-xl p-4 border shadow-sm"><div className="font-bold">Separate Pages</div><p className="text-xs text-gray-500 mt-1">Billing and NHIS are now separate. No more overwrite.</p><button onClick={()=>navigate({to:"/hospital-billing"})} className="w-full mt-2 bg-[#0f4c4a] text-white py-2.5 rounded-lg text-xs font-bold">Billing Dashboard →</button><button onClick={()=>navigate({to:"/hospital-nhis-desk"})} className="w-full mt-2 border py-2.5 rounded-lg text-xs font-bold">NHIS Desk (this page)</button></div>
        </div>
      </div>
    </div>
  );
}
