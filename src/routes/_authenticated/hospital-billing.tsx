import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client"
export const Route = createFileRoute("/_authenticated/hospital-billing")({ component: BillingDashboard });

function num(v:any){ const n=Number(v); return Number.isFinite(n)?n:0; }
function fmt(n:any){ return "₦"+num(n).toLocaleString(); }
function isDrugCategory(c:any){ const s=String(c||"").toLowerCase().trim(); return ["drug","drugs","medication","medications","pharmacy","medicine","medicines"].includes(s); }

// ===== FIXED PAYER DETECTION: NHIS != HMO != PRIVATE =====
// NHIS = payer_type contains nhis/nhia OR hmo name contains nhis/nhia/national health
// HMO  = payer_type contains hmo OR has a real hmo_provider/hmo_name that is NOT nhis/private
// Private = everything else
function getPayerType(sel:any, payMode:string): "nhis" | "hmo" | "private" {
  const payer = String(sel?.payer || sel?.raw?.payer_type || "").toLowerCase();
  const hmo = String(sel?.hmo || sel?.raw?.hmo_provider || sel?.raw?.hmo_name || "").toLowerCase();
  const combined = `${payer} ${hmo}`;
  if (combined.includes("nhis") || combined.includes("nhia") || combined.includes("national health")) return "nhis";
  if (payer.includes("hmo") || payer.includes("insurance") || payer.includes("claim")) return "hmo";
  if (hmo && hmo !== "-" && hmo !== "private" && hmo !== "cash" && hmo !== "none" && hmo !== "") return "hmo";
  if (payMode === "Claim") return "hmo"; // Claim without payer info defaults to HMO (0%), NOT NHIS 10%
  return "private";
}

function BillingDashboard(){
  const navigate=useNavigate();
  const [q,setQ]=useState(""); const [patients,setPatients]=useState<any[]>([]);
  const [selected,setSelected]=useState<any>(null);
  const [cart,setCart]=useState<any[]>([]); const [txns,setTxns]=useState<any[]>([]);
  const [payMode,setPayMode]=useState("Cash"); const [saving,setSaving]=useState(false);
  const [msg,setMsg]=useState("");

  const loadTxns = async()=>{
    const { data: inv } = await supabase.from("hospital_invoices").select("*").order("created_at",{ascending:false}).limit(50);
    const { data: pay } = await supabase.from("payments").select("*").order("created_at",{ascending:false}).limit(50);
    const rows:any[]=[];
    (inv||[]).forEach((r:any)=> rows.push({ id:r.id, invoice_no:r.invoice_number||r.id?.slice(0,8), date:r.created_at, patient:"Invoice "+(r.invoice_number||String(r.id).slice(0,8)), patient_id:null, total:num(r.total_kobo)/100, mode:r.payment_method||"Cash", status:r.status||"pending", source:"invoice", raw:r }));
    (pay||[]).forEach((r:any)=> rows.push({ id:r.id, date:r.created_at, patient:"Payment "+String(r.id).slice(0,8), patient_id:r.patient_id||null, total:num(r.amount_ngn ?? r.amount), mode:r.method||r.channel||"Cash", status:r.status||"paid", source:"payment", raw:r }));
    rows.sort((a,b)=> new Date(b.date).getTime()-new Date(a.date).getTime());
    if(rows.length) setTxns(rows);
  };
  const loadPatients = async(term="")=>{
    let query = supabase.from("hospital_patients").select("id,mrn,full_name,phone,hmo_provider,hmo_name,hmo_enrollee_id,payer_type").order("created_at",{ascending:false}).limit(20);
    if(term) query = query.or(`full_name.ilike.%${term}%,mrn.ilike.%${term}%,phone.ilike.%${term}%,hmo_enrollee_id.ilike.%${term}%`);
    const { data } = await query;
    if(data) setPatients(data.map((p:any)=>({ id:p.id, name:p.full_name, fullName:p.full_name, mrn:p.mrn, phone:p.phone, hmo:p.hmo_provider||p.hmo_name, hmoId:p.hmo_enrollee_id, payer:p.payer_type, raw:p })));
  };

  useEffect(()=>{ loadTxns(); loadPatients(); },[]);

  const searchPatients=(term:string)=>{ setQ(term); loadPatients(term); };

  const stats=useMemo(()=>{
    const paid=txns.filter(t=>String(t.status).toLowerCase()==="paid").reduce((s,t)=>s+num(t.total),0);
    const total=txns.reduce((s,t)=>s+num(t.total),0);
    const pending=txns.filter(t=>/vetting|pending|awaiting/i.test(String(t.status))).length;
    const copay=cart.reduce((s,c)=>s+num(c.amount),0);
    return { flow: txns.length||patients.length, total, paidToday:paid, pendingHMO:pending, copayDue:copay };
  },[txns,cart,patients]);

  const cartTotal=cart.reduce((s,c)=>s+num(c.amount),0);

  // ===== FIXED: Separate NHIS / HMO / Private =====
  const payerType = getPayerType(selected, payMode);
  const isNhis = payerType === "nhis";
  const isHmo = payerType === "hmo";
  const isInsured = isNhis || isHmo;
  // Keep old name for compatibility, but it now means "any insurance"
  const isHmoPatient = isInsured;

  const drugTotal = cart.filter((c:any)=>isDrugCategory(c.type)).reduce((s,c)=>s+num(c.amount),0);
  const nonDrugTotal = cart.filter((c:any)=>!isDrugCategory(c.type)).reduce((s,c)=>s+num(c.amount),0);

  // RULE:
  // NHIS: Drugs 10% copay (90% covered). Non-drugs = 0 now, needs vetting/approval first.
  // HMO:  Drugs 0% + Non-drugs 0% — HMO covers 100%. Patient pays ₦0.
  // Private: Patient pays 100% of everything.
  const coverage = isNhis ? Math.round(drugTotal*0.9) : isHmo ? cartTotal : 0;
  const copayDue = isNhis ? Math.round(drugTotal*0.10) : isHmo ? 0 : cartTotal;
  const blockedTotal = isNhis ? nonDrugTotal : 0; // ONLY NHIS blocks non-drugs. HMO does NOT block.

  const maxTxn=Math.max(1,...txns.map(t=>num(t.total)));
  const pendingVetting=txns.filter(t=>/vetting|pending/i.test(String(t.status))).length;
  const paidCount=txns.filter(t=>String(t.status).toLowerCase()==="paid").length;

  const addService=()=>{
    const name=prompt("Service name:"); if(!name) return;
    const type=prompt("Category: Drug / Lab / Consultation / Scan / Procedure","Drug")||"Service";
    const price=num(prompt("Unit Price (NGN):","5000")||0);
    // FIXED: Copay % is per-payer. Only NHIS drugs = 10%. HMO = 0%. Private = 100% paid by patient (shown as 0% insurance).
    const payerNow = getPayerType(selected, payMode);
    const copayPct = (payerNow === "nhis" && isDrugCategory(type)) ? 10 : 0;
    // ONLY NHIS non-drug needs approval. HMO non-drug is covered, do NOT block.
    if(payerNow === "nhis" && !isDrugCategory(type)){
      alert(`This ${type} requires NHIS approval before it can be processed. It will be added as PENDING APPROVAL - patient pays 0 now.`);
    }
    if(payerNow === "hmo"){
      alert(`HMO patient — ${type} is covered 100% by HMO. Patient pays ₦0.`);
    }
    setCart([...cart,{item:name,sub:selected?.name||"General",type,price,hmo:copayPct,paid:0,amount:price}]);
  };

  const applyCopay=()=>{
    if(!cart.length) return alert("Cart is empty");
    if(payerType==="hmo") return alert(`HMO — Patient pays ₦0. HMO covers ${fmt(coverage)} (100%).`);
    if(payerType==="nhis"){
      if(blockedTotal>0) return alert(`NHIS — BLOCKED: ${fmt(blockedTotal)} in non-drug services needs NHIS approval first. Drugs copay: ${fmt(copayDue)} due. NHIS covers ${fmt(coverage)}.`);
      return alert(`NHIS — Copay: ${fmt(copayDue)} due (10% of drugs only). NHIS covers ${fmt(coverage)}.`);
    }
    return alert(`Private — Patient pays full: ${fmt(copayDue)}.`);
  };

  const processPayment=async()=>{
    if(!cart.length) return alert("Cart is empty");
    // FIXED: Only NHIS blocks non-drugs. HMO passes through.
    if(blockedTotal>0 && isNhis){
      try{
        const reqs = cart.filter((c:any)=>!isDrugCategory(c.type)).map((c:any)=>({ hospital_id: selected?.raw?.hospital_id||null, patient_id: selected?.id||null, patient_name: selected?.name||"", hmo_id: selected?.hmo||"", hmo_name: selected?.hmo||"", service_name: c.item, category: c.type, total_price: num(c.amount), patient_to_pay: 0, status: "pending", reason: "NHIS non-drug service requires pre-authorization" }));
        if(reqs.length) await (supabase as any).from("hmo_approval_requests").insert(reqs as any);
      }catch(e){ console.warn("approval req warn", e); }
      alert(`STOP: ${fmt(blockedTotal)} in non-drug services (Lab / Scan / Consultation) requires NHIS approval first. Approval request sent. Only drugs can be paid now.`);
      return;
    }
    if(!selected){ if(!confirm("No patient selected. Bill as Walk-in?")) return; }
    setSaving(true); setMsg("");
    try{
      // FIXED: Invoice total = full cartTotal. Patient pays = copayDue (NHIS 10% drugs / HMO ₦0 / Private full)
      const totalKobo = Math.round(cartTotal*100);
      const paidKobo = payMode==="Claim" ? 0 : Math.round(copayDue*100);
      const invNo = "INV-"+Date.now().toString().slice(-8);
      const { data: inv, error: invErr } = await supabase.from("hospital_invoices").insert({
        hospital_id: selected?.raw?.hospital_id || null,
        encounter_id: null as any,
        invoice_number: invNo,
        status: payMode==="Claim" ? "pending_vetting" : (copayDue===0 ? "paid" : "paid"),
        total_kobo: totalKobo,
        amount_paid_kobo: paidKobo,
        payment_method: payMode,
        payer_type: selected?.payer || (payMode==="Claim" ? payerType : "cash"),
        nhis_covered_kobo: Math.round(coverage*100),
        invoice_kind: payMode==="Claim" ? "hmo_claim" : "cash",
        paid_at: payMode==="Claim" ? null : new Date().toISOString(),
      }).select().single();
      if(invErr) throw invErr;
      const items = cart.map((c:any)=>({ hospital_id: selected?.raw?.hospital_id || null, invoice_id: inv.id, description: c.item, category: c.type||"Service", quantity: 1, unit_price_kobo: Math.round(num(c.price)*100) }));
      const { error: itemErr } = await supabase.from("hospital_invoice_items").insert(items);
      if(itemErr) console.warn("items warn:", itemErr.message);
      if(payMode!=="Claim" && selected?.id){
        const ref = "TX-"+Date.now();
        // FIXED: payments table should record what patient actually paid (copayDue), not full cart for insured
        await (supabase as any).from("payments").insert({ patient_id: selected.id, amount: Math.round(copayDue), amount_ngn: copayDue, method: payMode, channel: payMode, status: "paid", paid_at: new Date().toISOString(), cashier_id: null });
        await (supabase as any).from("hospital_payments_log").insert({ hospital_id: selected?.raw?.hospital_id || null, type: "payment", amount_kobo: paidKobo, status: "paid", reference: ref });
        await (supabase as any).from("hospital_transaction_ledger").insert({ patient_id: selected.id, amount: copayDue, status: "paid", reference: ref });
      }
      if(payMode==="Claim" && selected?.id){
        await supabase.from("hmo_claims").insert({ patient_user_id: selected?.raw?.user_id || selected?.raw?.patient_user_id || selected.id, hmo_provider: selected.hmo||"HMO", member_number: selected.hmoId||null, amount_ngn: cartTotal, status: "pending_vetting", notes: cart.map((c:any)=>c.item).join(", ") + " | Invoice " + invNo + ` | Payer: ${payerType.toUpperCase()} | Patient pays: ${copayDue} | Covered: ${coverage}` });
      }
      setMsg(`✅ Saved! Invoice ${invNo} • Total ${fmt(cartTotal)} • Patient pays ${fmt(copayDue)} • Covered ${fmt(coverage)} • ${payMode==="Claim"?"Sent to Vetting":"Paid"}`);
      setCart([]); await loadTxns();
    }catch(e:any){ console.error(e); alert("Save failed: "+(e.message||e)); setMsg("❌ Save failed: "+(e.message||e)); }
    setSaving(false);
  };

  const submitClaim=async()=>{
    if(!cart.length) return alert("Add services first");
    if(!selected) return alert("Select a patient first - HMO claim needs a patient + HMO No");
    setSaving(true);
    try{
      const { data, error } = await supabase.from("hmo_claims").insert({
        patient_user_id: selected?.raw?.user_id || selected?.raw?.patient_user_id || selected.id,
        hmo_provider: selected.hmo||"HMO",
        member_number: selected.hmoId||null,
        amount_ngn: cartTotal,
        status: "pending_vetting",
        diagnosis_code: null,
        hmo_reference: "CLM-"+Date.now().toString().slice(-8),
        notes: cart.map((c:any)=>c.item).join(", ") + " | Patient: " + selected.name + " | MRN: " + selected.mrn + ` | Payer: ${payerType.toUpperCase()} | Patient pays: ${copayDue} | Covered: ${coverage}`,
      }).select().single();
      if(error) throw error;
      setMsg(`✅ Claim ${data.hmo_reference} sent to Vetting • Total ${fmt(cartTotal)} • Patient pays ${fmt(copayDue)} • Covered ${fmt(coverage)}`);
      setCart([]); await loadTxns();
      navigate({to:"/hospital-billing/pending"});
    }catch(e:any){ console.error(e); alert("Claim failed: "+(e.message||e)); }
    setSaving(false);
  };

  return (
    <div className="w-full bg-[#eef2f2] p-2 sm:p-3 text-[13px]">
      <div className="flex justify-between bg-white rounded-xl px-4 py-3 border"><div className="font-bold">DCoramed | Healthcare Services Billing</div><button onClick={()=>{loadTxns(); loadPatients();}} className="text-xs border rounded-lg px-3 py-1.5">↻ Refresh Data</button></div>
      {msg && <div className="mt-3 bg-white border rounded-xl p-3 text-sm">{msg}</div>}
      <div className="grid grid-cols-2 xl:grid-cols-5 gap-3 mt-3">
        {"Patient Flow|Total Billings|Paid Today|PENDING HMO Claims|Total Copay Due".split("|").map((l,i)=>(
          <div key={l} className="bg-white rounded-xl p-4 border"><div className="text-[11px] text-gray-500">{l}</div><div className="font-black text-xl">{[`${stats.flow} Today`,fmt(stats.total),fmt(stats.paidToday),`${stats.pendingHMO}`,fmt(stats.copayDue)][i]}</div></div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 mt-3">
        <div className="lg:col-span-8 space-y-3">
          <section className="bg-white rounded-xl p-4 border"><div className="font-bold">Patient & Claim Entry</div>
            <div className="flex gap-2 mt-2"><input value={q} onChange={e=>searchPatients(e.target.value)} placeholder="Search by MRN, Name, HMO ID..." className="flex-1 border rounded-lg px-3 py-2.5 text-xs" /><button onClick={()=>searchPatients(q)} className="bg-[#0056D2] text-white px-4 rounded-lg">🔍</button></div>
            {patients.length>0 && <div className="border rounded-lg mt-2 max-h-[140px] overflow-auto">{patients.slice(0,8).map((p:any,i:number)=>(<button key={i} onClick={()=>{setSelected(p); setPatients([]);}} className="w-full text-left px-3 py-2 hover:bg-gray-50 text-xs">{p.name} — {p.mrn} — {p.hmo||""} — {p.hmoId||""} — {p.payer||""}</button>))}</div>}
            <div className="flex gap-3 mt-3 bg-gray-50 p-3 rounded-xl"><div className="w-10 h-10 rounded-full bg-[#0056D2] text-white flex items-center justify-center font-bold">{selected?(selected.name||"P").slice(0,2).toUpperCase():"—"}</div><div><div className="font-bold text-xs">Patient Selected — Payer: {selected ? payerType.toUpperCase() : "-"}</div><div className="text-xs">{selected?`${selected.name} MRN: ${selected.mrn} HMO: ${selected.hmo||"-"} • Enrollee: ${selected.hmoId||"-"} • Payer: ${selected.payer||"-"}`:"Search and select a real patient above"}</div>
            {selected && payerType==="hmo" && <div className="text-[11px] font-bold text-green-700 mt-1">✅ HMO — Patient pays ₦0. HMO covers 100%.</div>}
            {selected && payerType==="nhis" && <div className="text-[11px] font-bold text-blue-700 mt-1">ℹ️ NHIS — Patient pays 10% of DRUGS only. Labs/Scans need approval.</div>}
            {selected && payerType==="private" && <div className="text-[11px] font-bold text-slate-700 mt-1">Private — Patient pays 100%.</div>}
            </div></div>
          </section>
          <section className="bg-white rounded-xl p-4 border"><div className="font-bold">Billing Cart</div>
            {cart.length===0 ? <p className="text-xs text-gray-500 mt-3 py-4 text-center bg-gray-50 rounded-lg">No items yet — click ADD SERVICE</p> : <table className="w-full text-xs mt-2"><tbody>{cart.map((c,i)=>(<tr key={i} className="border-b"><td className="py-2 font-semibold">{c.item}</td><td>{c.type}</td><td>{fmt(c.price)}</td><td>{c.hmo}% copay</td><td className="font-bold">{fmt(c.amount)}</td><td><button onClick={()=>setCart(cart.filter((_,j)=>j!==i))} className="text-red-500">✕</button></td></tr>))}</tbody></table>}
            <div className="text-right mt-3 text-xs bg-gray-50 p-3 rounded-lg"><div>Cart Total: <b>{fmt(cartTotal)}</b></div><div>Drugs Total: <b>{fmt(drugTotal)}</b></div><div>Non-Drug (NHIS Needs Approval): <b>{fmt(blockedTotal)}</b></div><div>{payerType==="hmo" ? "HMO Coverage (100%)" : payerType==="nhis" ? "NHIS Coverage (90% drugs)" : "Coverage"}: <b>{fmt(coverage)}</b></div><div>{payerType==="hmo" ? "Patient Pays (HMO = ₦0)" : payerType==="nhis" ? "Copay Due (NHIS Drugs 10% Only)" : "Patient Pays (Private 100%)"}: <b>{fmt(copayDue)}</b></div></div>
          </section>
          <section className="bg-white rounded-xl p-4 border"><div className="font-bold">Recent Transactions (Real Supabase Data)</div>
            {txns.length===0 ? <p className="text-xs text-gray-500 mt-2 py-4 text-center bg-gray-50 rounded-lg">No transactions yet — new payments will appear here and stay saved after refresh</p> : <table className="w-full text-xs mt-2"><thead><tr className="text-left text-gray-500 border-b"><th>Tx ID</th><th>Date</th><th>Patient</th><th>Total</th><th>Mode</th><th>Status</th></tr></thead><tbody>{txns.slice(0,20).map((t,i)=>(<tr key={i} className="border-b"><td className="truncate max-w-[90px]">{String(t.invoice_no||t.id).slice(0,10)}</td><td>{new Date(t.date).toLocaleString()}</td><td>{t.patient}</td><td>{fmt(t.total)}</td><td>{t.mode}</td><td className={String(t.status).toLowerCase()==="paid"?"text-blue-600 font-bold":"text-amber-600 font-bold"}>{t.status}</td></tr>))}</tbody></table>}
          </section>
        </div>
        <div className="lg:col-span-4 space-y-3">
          <section className="bg-white rounded-xl p-4 border"><div className="font-bold">Payment & Actions</div>
            <div className="grid grid-cols-2 gap-2 mt-2 text-[11px]"><button onClick={addService} className="bg-[#0056D2] text-white py-2.5 rounded-lg font-bold">ADD SERVICE</button><button onClick={applyCopay} className="bg-[#0056D2] text-white py-2.5 rounded-lg font-bold">APPLY CO-PAY</button><button onClick={submitClaim} disabled={saving} className="bg-[#0056D2] text-white py-2.5 rounded-lg font-bold">CLAIM SUBMISSION</button><button onClick={()=>navigate({to:"/hospital-billing"})} className="bg-[#0056D2] text-white py-2.5 rounded-lg font-bold">BILLING</button></div>
            <div className="flex gap-2 mt-3">{["Cash","Claim","Mobile"].map(m=>(<button key={m} onClick={()=>setPayMode(m)} className={`flex-1 border rounded-lg py-2 text-[11px] font-bold ${payMode===m?"bg-[#0056D2] text-white":""}`}>{m}</button>))}</div>
            <button onClick={processPayment} disabled={saving} className="w-full bg-[#0056D2] text-white py-3 rounded-lg mt-3 font-bold">{saving?"Saving...":"Process Payment"}</button>
            <p className="text-[11px] text-gray-500 mt-2">NHIS: Drugs 10% copay, Non-drugs need approval. HMO: Patient pays ₦0, HMO covers 100%. Private: Pays 100%. Cash/Mobile → Paid + saved. Claim → pending_vetting + saved to hmo_claims.</p>
          </section>
          <section className="bg-white rounded-xl p-4 border"><div className="font-bold">HMO Vetting Required</div><p className="text-xs mt-1">✓ {pendingVetting} awaiting vetting • {paidCount} paid • {txns.length} total</p><div className="flex gap-2 mt-3"><button onClick={()=>navigate({to:"/hospital-billing/pending"})} className="flex-1 text-xs border rounded-lg py-2 font-bold">Tasks →</button><button onClick={()=>navigate({to:"/hospital-analytics"})} className="flex-1 text-xs border rounded-lg py-2 font-bold">Reporting →</button></div></section>
        </div>
      </div>
    </div>
  );
}
