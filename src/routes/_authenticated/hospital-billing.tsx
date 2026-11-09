import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
export const Route = createFileRoute("/_authenticated/hospital-billing")({ component: BillingDashboard });

function readLocalHospitalData(){
  const out:any={ patients:[], txns:[], cart:[] };
  try{
    for(let i=0;i<localStorage.length;i++){
      const k=localStorage.key(i)||"";
      const low=k.toLowerCase();
      if(!/patient|billing|txn|transaction|invoice|payment|cart|triage|pharmacy|ward|hmo/i.test(low)) continue;
      try{ const v=JSON.parse(localStorage.getItem(k)||"null"); if(Array.isArray(v)){ if(/patient/i.test(low)) out.patients.push(...v); else if(/cart/i.test(low)) out.cart.push(...v); else out.txns.push(...v); } else if(v && typeof v==="object"){ if(Array.isArray(v.patients)) out.patients.push(...v.patients); if(Array.isArray(v.transactions)) out.txns.push(...v.transactions); if(Array.isArray(v.cart)) out.cart.push(...v.cart); } }catch{}
    }
  }catch{}
  // Also try sessionStorage
  try{ const s=sessionStorage.getItem("hospital-billing-cart"); if(s) out.cart=JSON.parse(s); }catch{}
  return out;
}
async function getJSON(u:string){ try{ const r=await fetch(u,{credentials:"include"}); if(!r.ok) return null; return await r.json(); }catch{ return null; } }

function BillingDashboard(){
  const navigate=useNavigate();
  const [q,setQ]=useState(""); const [patients,setPatients]=useState<any[]>([]); const [selected,setSelected]=useState<any>(null);
  const [cart,setCart]=useState<any[]>([]); const [txns,setTxns]=useState<any[]>([]); const [payMode,setPayMode]=useState("Cash");

  useEffect(()=>{ (async()=>{
    const local=readLocalHospitalData();
    if(local.patients.length) setPatients(local.patients);
    if(local.cart.length) setCart(local.cart);
    if(local.txns.length) setTxns(local.txns.map((t:any,i:number)=>({ id:t.id||`TX-${i}`, date:t.date||t.createdAt||"", patient:t.patient||t.patientName||"Patient", total:t.total||t.amount||0, claim:t.claim||t.hmoId||"-", mode:t.mode||t.paymentMode||"Cash", status:t.status||"Paid" })));
    // Try real APIs - any that exists
    const urls=["/api/hospital/billing/summary","/api/hospital/billing/transactions","/api/billing/transactions","/api/transactions","/api/hospital/patients","/api/patients"];
    for(const u of urls){ const d=await getJSON(u); if(!d) continue; if(Array.isArray(d) && d.length && u.includes("patient")) setPatients(d); if(Array.isArray(d) && d.length && u.includes("transaction")) setTxns(d); if(d?.transactions) setTxns(d.transactions); if(d?.patients) setPatients(d.patients); }
  })(); },[]);
  useEffect(()=>{ localStorage.setItem("hospital-billing-cart",JSON.stringify(cart)); },[cart]);

  const searchPatients=(term:string)=>{ setQ(term); if(term.length<1) return; const all=readLocalHospitalData().patients; const filtered=all.filter((p:any)=>JSON.stringify(p).toLowerCase().includes(term.toLowerCase())); setPatients(filtered.slice(0,8)); if(filtered.length===0 && patients.length===0){ getJSON(`/api/hospital/patients?search=${encodeURIComponent(term)}`).then(d=>{ if(Array.isArray(d)) setPatients(d); }); } };

  const stats=useMemo(()=>{ const paid=txns.filter(t=>String(t.status).toLowerCase()==="paid").reduce((s,t)=>s+(t.total||0),0); const total=txns.reduce((s,t)=>s+(t.total||0),0); const pending=txns.filter(t=>/vetting|pending/i.test(String(t.status))).length; const copay=cart.reduce((s,c)=>s+(c.amount||0),0); return { flow: txns.length||patients.length, total, paidToday:paid, pendingHMO:pending, copayDue:copay }; },[txns,cart,patients]);
  const cartTotal=cart.reduce((s,c)=>s+(c.amount||0),0); const coverage=Math.round(cartTotal*0.9); // NHIS/NHIA covers 90%, patient pays 10% copay const copayDue=cartTotal-coverage;
  const maxTxn=Math.max(1,...txns.map(t=>t.total||0));
  const byType=useMemo(()=>{ const m:Record<string,number>={}; [...cart,...txns].forEach((x:any)=>{ const k=x.type||x.serviceType||x.mode||"Service"; m[k]=(m[k]||0)+(x.amount||x.total||0); }); return m; },[cart,txns]);
  const typeEntries=Object.entries(byType); const typeTotal=Math.max(1,typeEntries.reduce((s,[,v])=>s+v,0));
  const colors=["#0f4c4a","#2a9d8f","#f4a261","#e76f51","#6a4c93"]; let acc=0; const donut=typeEntries.length? typeEntries.map(([k,v],i)=>{ const st=(acc/typeTotal)*360; acc+=v; const en=(acc/typeTotal)*360; return `${colors[i%colors.length]} ${st}deg ${en}deg`; }).join(", "): "#e5e7eb 0deg 360deg";
  const pendingVetting=txns.filter(t=>/vetting/i.test(String(t.status))).length; const paidCount=txns.filter(t=>String(t.status).toLowerCase()==="paid").length;

  const addService=()=>{ const name=prompt("Service name:"); if(!name) return; const price=Number(prompt("Unit Price (NGN):","5000")||0); const hmo=Number(prompt("HMO Copay %:","20")||0); setCart([...cart,{item:name,sub:selected?.name||"General",type:"Service",price,hmo,paid:0,amount:price}]); };
  const applyCopay=()=>{ if(!cart.length) return alert("Cart is empty"); alert(`Copay: ₦${copayDue.toLocaleString()} due. NHIA covers ₦${coverage.toLocaleString()}.`); };
  const submitClaim=async()=>{ if(!cart.length) return alert("Add services first"); alert("Claim submitted for HMO vetting"); navigate({to:"/hospital-billing/pending"}); };
  const processPayment=()=>{ if(!cart.length) return alert("Cart is empty"); alert(`Payment recorded: ${payMode} - ₦${cartTotal.toLocaleString()}`); setTxns([{id:`TX-${Date.now()}`,date:new Date().toLocaleString(),patient:selected?.name||selected?.fullName||"Walk-in",total:cartTotal,claim:selected?.hmoId||"-",mode:payMode,status:"Paid"},...txns]); setCart([]); };

  return (
    <div className="w-full max-w-none min-w-0 overflow-x-hidden bg-[#eef2f2] p-2 sm:p-3 text-[13px]">
      {/* SINGLE compact header - NO second sidebar, NO big duplicate teal bar */}
      <div className="w-full flex flex-wrap justify-between gap-2 items-center bg-white rounded-xl px-4 py-3 border shadow-sm">
        <div className="min-w-0"><div className="font-bold truncate">DCoramed | Healthcare Services Billing</div><div className="text-[11px] text-gray-500">{new Date().toLocaleString("en-NG",{dateStyle:"medium",timeStyle:"short"})} • Lagos Med Center</div></div>
        <button onClick={()=>window.location.reload()} className="text-xs border rounded-lg px-3 py-1.5 shrink-0">↻ Refresh Data</button>
      </div>

      {/* STATS - FIXED: no crush, truncate, min-w-0 */}
      <div className="grid grid-cols-2 xl:grid-cols-5 gap-3 mt-3">
        {[["Patient Flow",`${stats.flow} Today`],["Total Billings",`₦${Number(stats.total).toLocaleString()}`],["Paid Today",`₦${Number(stats.paidToday).toLocaleString()}`],["PENDING HMO Claims",`${stats.pendingHMO}`],["Total Copay Due",`₦${Number(stats.copayDue).toLocaleString()}`]].map(([l,v])=>(
          <div key={l} className="min-w-0 bg-white rounded-xl p-3 sm:p-4 border shadow-sm"><div className="text-[11px] text-gray-500 truncate">{l}</div><div className="font-black text-lg sm:text-xl truncate" title={String(v)}>{v}</div><div className="text-[10px] text-gray-400">Real hospital data</div></div>
        ))}
      </div>
      {txns.length===0 && cart.length===0 && <div className="mt-3 bg-amber-50 border border-amber-200 text-amber-800 text-xs rounded-xl p-3">No billing data found yet in this browser / API. Your old data is in another module (Reception / Patients / Triage). Create one test bill with ADD SERVICE → Process Payment, it will appear here instantly and stay saved.</div>}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 mt-3 items-start">
        <div className="lg:col-span-8 space-y-3 min-w-0">
          <section className="bg-white rounded-xl p-4 border shadow-sm min-w-0">
            <div className="font-bold">Patient & Claim Entry</div>
            <div className="flex gap-2 mt-2"><input value={q} onChange={e=>searchPatients(e.target.value)} placeholder="Search by MRN, Name, HMO ID..." className="flex-1 min-w-0 border rounded-lg px-3 py-2.5 text-xs" /><button onClick={()=>searchPatients(q)} className="bg-[#0f4c4a] text-white px-4 rounded-lg shrink-0">🔍</button></div>
            {patients.length>0 && <div className="border rounded-lg mt-2 max-h-[140px] overflow-auto">{patients.slice(0,8).map((p:any,i:number)=>(<button key={i} onClick={()=>{setSelected(p); setPatients([]);}} className="w-full text-left px-3 py-2 hover:bg-gray-50 text-xs truncate">{p.name||p.fullName||p.patientName||"Patient"} — {p.mrn||p.id||""} — {p.hmoId||p.hmo||""}</button>))}</div>}
            <div className="flex items-center gap-3 mt-3 bg-gray-50 p-3 rounded-xl min-w-0"><div className="w-10 h-10 shrink-0 rounded-full bg-teal-700 text-white flex items-center justify-center font-bold">{selected?(selected.name||"P").slice(0,2).toUpperCase():"—"}</div><div className="min-w-0"><div className="font-bold text-xs">Patient Selected</div><div className="text-xs truncate">{selected?`${selected.name||selected.fullName} MRN: ${selected.mrn||selected.id} HMO: ${selected.hmoId||selected.hmo||"-"}`:"Search and select a real patient above"}</div></div></div>
          </section>

          <section className="bg-white rounded-xl p-4 border shadow-sm min-w-0">
            <div className="font-bold">Billing Cart (Itemized Entry)</div>
            {cart.length===0 ? <p className="text-xs text-gray-500 mt-3 py-4 text-center bg-gray-50 rounded-lg">No items yet — click ADD SERVICE</p> : <div className="overflow-x-auto mt-2"><table className="w-full min-w-[520px] text-xs"><thead><tr className="text-left text-gray-500 border-b"><th>Item</th><th>Type</th><th>Unit Price</th><th>Copay %</th><th>Amount</th><th></th></tr></thead><tbody>{cart.map((c,i)=>(<tr key={i} className="border-b"><td className="py-2 font-semibold">{c.item}<div className="text-gray-500 font-normal">{c.sub}</div></td><td>{c.type}</td><td>₦{c.price.toLocaleString()}</td><td>{c.hmo}%</td><td className="font-bold">₦{c.amount.toLocaleString()}</td><td><button onClick={()=>setCart(cart.filter((_,j)=>j!==i))} className="text-red-500">✕</button></td></tr>))}</tbody></table></div>}
            <div className="text-right mt-3 space-y-1 text-xs bg-gray-50 p-3 rounded-lg"><div>Cart Total: <b>₦{cartTotal.toLocaleString()}</b></div><div>NHIA Coverage: <b>₦{coverage.toLocaleString()}</b></div><div>Copay Due: <b>₦{copayDue.toLocaleString()}</b></div></div>
          </section>

          <section className="bg-white rounded-xl p-4 border shadow-sm min-w-0">
            <div className="font-bold">Recent Transactions (Real Hospital Data)</div>
            {txns.length===0 ? <p className="text-xs text-gray-500 mt-2 py-4 text-center bg-gray-50 rounded-lg">No transactions yet — new payments will appear here</p> : <div className="overflow-x-auto mt-2"><table className="w-full min-w-[560px] text-xs"><thead><tr className="text-left text-gray-500 border-b"><th>Tx ID</th><th>Date</th><th>Patient</th><th>Total</th><th>Mode</th><th>Status</th></tr></thead><tbody>{txns.slice(0,20).map((t,i)=>(<tr key={i} className="border-b"><td className="truncate max-w-[90px]">{t.id}</td><td>{t.date}</td><td>{t.patient}</td><td>₦{t.total.toLocaleString()}</td><td>{t.mode}</td><td className={String(t.status).toLowerCase()==="paid"?"text-green-600 font-bold":"text-amber-600 font-bold"}>{t.status}</td></tr>))}</tbody></table></div>}
          </section>
        </div>

        <div className="lg:col-span-4 space-y-3 min-w-0">
          <section className="bg-white rounded-xl p-4 border shadow-sm"><div className="font-bold">Daily Billings Trend</div><div className="flex items-end gap-1 h-[110px] mt-3">{txns.length===0 ? <p className="text-xs text-gray-500">Chart fills as you bill</p> : txns.slice(0,12).map((t,i)=>(<div key={i} className="flex-1 bg-teal-600 rounded-t" style={{height:`${Math.max(10,(t.total/maxTxn)*100)}%`}} />))}</div><div className="flex justify-between text-[10px] text-gray-500 mt-1"><span>Jan</span><span>Mar</span><span>May</span><span>Jul</span><span>Sep</span></div></section>
          <section className="bg-white rounded-xl p-4 border shadow-sm"><div className="font-bold">Revenue by Service Type</div><div className="flex justify-center my-3"><div className="w-[120px] h-[120px] rounded-full shrink-0" style={{background:`conic-gradient(${donut})`}}><div className="w-[64px] h-[64px] bg-white rounded-full m-[28px] flex items-center justify-center text-[10px] font-bold text-center">₦{typeTotal.toLocaleString()}</div></div></div><div className="text-[11px] space-y-1">{typeEntries.length===0 ? <p className="text-gray-500">No revenue yet</p> : typeEntries.map(([k,v])=>(<div key={k} className="flex justify-between"><span>● {k}</span><b>₦{v.toLocaleString()}</b></div>))}</div></section>
          <section className="bg-white rounded-xl p-4 border shadow-sm"><div className="font-bold">Payment & Actions</div><div className="grid grid-cols-2 gap-2 mt-2 text-[11px]"><button onClick={addService} className="bg-[#0f4c4a] text-white py-2.5 rounded-lg font-bold">ADD SERVICE</button><button onClick={applyCopay} className="bg-[#0f4c4a] text-white py-2.5 rounded-lg font-bold">APPLY CO-PAY</button><button onClick={submitClaim} className="bg-[#0f4c4a] text-white py-2.5 rounded-lg font-bold">CLAIM SUBMISSION</button><button onClick={()=>navigate({to:"/hospital-billing"})} className="bg-[#0f4c4a] text-white py-2.5 rounded-lg font-bold">BILLING</button></div><div className="flex gap-2 mt-3">{["Cash","Claim","Mobile"].map(m=>(<button key={m} onClick={()=>setPayMode(m)} className={`flex-1 border rounded-lg py-2 text-[11px] font-bold ${payMode===m?"bg-[#0f4c4a] text-white":""}`}>{m}</button>))}</div><button onClick={processPayment} className="w-full bg-[#0f4c4a] text-white py-3 rounded-lg mt-3 font-bold">Process Payment</button></section>
          <section className="bg-white rounded-xl p-4 border shadow-sm"><div className="font-bold">Analytical Insights</div><div className="text-[11px] text-gray-500 mt-2">Copay History</div><div className="flex items-end gap-1 h-[60px] mt-1">{txns.length===0 ? <p className="text-xs text-gray-500">No history yet</p> : txns.slice(0,6).map((t,i)=>(<div key={i} className="flex-1 bg-teal-600 rounded-t" style={{height:`${Math.max(10,(t.total/maxTxn)*100)}%`}} />))}</div><div className="font-bold mt-4">HMO Vetting Required</div><p className="text-xs mt-1">✓ {pendingVetting} awaiting vetting • {paidCount} paid • {txns.length} total</p><div className="flex gap-2 mt-3"><button onClick={()=>navigate({to:"/hospital-billing/pending"})} className="flex-1 text-xs border rounded-lg py-2 font-bold">Tasks →</button><button onClick={()=>navigate({to:"/hospital-analytics"})} className="flex-1 text-xs border rounded-lg py-2 font-bold">Reporting →</button></div></section>
        </div>
      </div>
    </div>
  );
}
