import pathlib, re, subprocess

# Auto-detect supabase import
try:
    out = subprocess.check_output(["grep","-rh","from.*supabase","src/routes/_authenticated/hospital-doctor-dashboard.tsx","src/lib"], text=True)
    sup_import = [l.strip() for l in out.splitlines() if "supabase" in l and "import" in l][0]
    print("Using:", sup_import)
except Exception as e:
    sup_import = 'import { supabase } from "@/lib/supabase";'
    print("Fallback:", sup_import)

# Extract just the import line: import { supabase } from "..."
m = re.search(r'import\s*\{[^}]*supabase[^}]*\}\s*from\s*["\'][^"\']+["\']', sup_import)
SUP = m.group(0) if m else sup_import

code = f'''
import {{ createFileRoute, useNavigate }} from "@tanstack/react-router";
import {{ useEffect, useMemo, useState }} from "react";
{SUP}
export const Route = createFileRoute("/_authenticated/hospital-billing")({{ component: BillingDashboard }});

function num(v:any){{ const n=Number(v); return Number.isFinite(n)?n:0; }}
function fmt(n:any){{ return "₦"+num(n).toLocaleString(); }}

function BillingDashboard(){{
  const navigate=useNavigate();
  const [q,setQ]=useState(""); const [patients,setPatients]=useState<any[]>([]);
  const [selected,setSelected]=useState<any>(null);
  const [cart,setCart]=useState<any[]>([]); const [txns,setTxns]=useState<any[]>([]);
  const [payMode,setPayMode]=useState("Cash"); const [saving,setSaving]=useState(false);
  const [msg,setMsg]=useState("");

  const loadTxns = async()=>{{
    // REAL: hospital_invoices + payments
    const {{ data: inv }} = await supabase.from("hospital_invoices").select("*").order("created_at",{{ascending:false}}).limit(50);
    const {{ data: pay }} = await supabase.from("payments").select("*").order("created_at",{{ascending:false}}).limit(50);
    const rows:any[]=[];
    (inv||[]).forEach((r:any)=> rows.push({{ id:r.id, invoice_no:r.invoice_no||r.invoice_number||r.id?.slice(0,8), date:r.created_at, patient:r.patient_name||r.full_name||"Patient", patient_id:r.hospital_patient_id||r.patient_id, total:num(r.total_amount??r.total??r.amount), mode:r.payment_method||r.mode||"Cash", status:r.status||"pending", source:"invoice", raw:r }}));
    (pay||[]).forEach((r:any)=> rows.push({{ id:r.id, date:r.created_at, patient:r.patient_name||"Patient", patient_id:r.hospital_patient_id||r.patient_id, total:num(r.amount), mode:r.payment_method||r.method||"Cash", status:r.status||"paid", source:"payment", raw:r }}));
    rows.sort((a,b)=> new Date(b.date).getTime()-new Date(a.date).getTime());
    if(rows.length) setTxns(rows);
  }};
  const loadPatients = async(term="")=>{{
    let query = supabase.from("hospital_patients").select("id,mrn,full_name,phone,hmo_provider,hmo_name,hmo_enrollee_id,payer_type").order("created_at",{{ascending:false}}).limit(20);
    if(term) query = query.or(`full_name.ilike.%${{term}}%,mrn.ilike.%${{term}}%,phone.ilike.%${{term}}%,hmo_enrollee_id.ilike.%${{term}}%`);
    const {{ data }} = await query;
    if(data) setPatients(data.map((p:any)=>({{ id:p.id, name:p.full_name, fullName:p.full_name, mrn:p.mrn, phone:p.phone, hmo:p.hmo_provider||p.hmo_name, hmoId:p.hmo_enrollee_id, payer:p.payer_type, raw:p }})));
  }};

  useEffect(()=>{{ loadTxns(); loadPatients(); }},[]);

  const searchPatients=(term:string)=>{{ setQ(term); loadPatients(term); }};

  const stats=useMemo(()=>{{
    const paid=txns.filter(t=>String(t.status).toLowerCase()==="paid").reduce((s,t)=>s+num(t.total),0);
    const total=txns.reduce((s,t)=>s+num(t.total),0);
    const pending=txns.filter(t=>/vetting|pending|awaiting/i.test(String(t.status))).length;
    const copay=cart.reduce((s,c)=>s+num(c.amount),0);
    return {{ flow: txns.length||patients.length, total, paidToday:paid, pendingHMO:pending, copayDue:copay }};
  }},[txns,cart,patients]);

  const cartTotal=cart.reduce((s,c)=>s+num(c.amount),0);
  const coverage=Math.round(cartTotal*0.9); const copayDue=cartTotal-coverage;
  const maxTxn=Math.max(1,...txns.map(t=>num(t.total)));
  const pendingVetting=txns.filter(t=>/vetting|pending/i.test(String(t.status))).length;
  const paidCount=txns.filter(t=>String(t.status).toLowerCase()==="paid").length;

  const addService=()=>{{
    const name=prompt("Service name:"); if(!name) return;
    const price=num(prompt("Unit Price (NGN):","5000")||0);
    const hmo=num(prompt("HMO Copay %:","20")||0);
    setCart([...cart,{{item:name,sub:selected?.name||"General",type:"Service",price,hmo,paid:0,amount:price}}]);
  }};
  const applyCopay=()=>{{ if(!cart.length) return alert("Cart is empty"); alert(`Copay: ${{fmt(copayDue)}} due. NHIA covers ${{fmt(coverage)}}.`); }};

  // --- REAL SAVE: Payment -> hospital_invoices + hospital_invoice_items + payments + ledger ---
  const processPayment=async()=>{{
    if(!cart.length) return alert("Cart is empty");
    if(!selected){{ if(!confirm("No patient selected. Bill as Walk-in?")) return; }}
    setSaving(true); setMsg("");
    try{{
      const hospital_id = selected?.raw?.hospital_id || selected?.hospital_id || null;
      // 1. Invoice
      const {{ data: inv, error: invErr }} = await supabase.from("hospital_invoices").insert({{
        hospital_id, hospital_patient_id: selected?.id||null, patient_name: selected?.name||"Walk-in",
        total_amount: cartTotal, amount: cartTotal, payment_method: payMode, mode: payMode,
        status: payMode==="Claim" ? "pending_vetting" : "paid",
        payer_type: selected?.payer|| (payMode==="Claim"?"hmo":"cash"),
        hmo_provider: selected?.hmo||null, hmo_enrollee_id: selected?.hmoId||null,
      }}).select().single();
      if(invErr) throw invErr;
      // 2. Items
      const items = cart.map((c:any)=>({{ invoice_id: inv.id, hospital_id, hospital_patient_id: selected?.id||null, item_name:c.item, description:c.item, service_type:c.type, quantity:1, unit_price:num(c.price), amount:num(c.amount), total:num(c.amount) }}));
      const {{ error: itemErr }} = await supabase.from("hospital_invoice_items").insert(items);
      if(itemErr) console.warn("items warn:", itemErr.message);
      // 3. Payment log (only if not Claim - Claim goes to vetting, not paid)
      if(payMode!=="Claim"){{
        await supabase.from("payments").insert({{ hospital_id, hospital_patient_id:selected?.id||null, invoice_id:inv.id, amount:cartTotal, payment_method:payMode, method:payMode, status:"paid", reference:`TX-${{Date.now()}}` }});
        await supabase.from("hospital_payments_log").insert({{ hospital_id, hospital_patient_id:selected?.id||null, invoice_id:inv.id, amount:cartTotal, payment_method:payMode, status:"paid" }}).then(()=>{{}});
        await supabase.from("hospital_transaction_ledger").insert({{ hospital_id, hospital_patient_id:selected?.id||null, invoice_id:inv.id, amount:cartTotal, type:"payment", status:"paid", description:`Payment ${{payMode}} - ${{selected?.name||"Walk-in"}}` }}).then(()=>{{}});
      }}
      setMsg(`✅ Saved! Invoice ${{inv.invoice_no||inv.id.slice(0,8)}} • ${{fmt(cartTotal)}} • ${{payMode==="Claim"?"Sent to Vetting":"Paid"}}`);
      setCart([]); await loadTxns();
    }}catch(e:any){{ console.error(e); alert("Save failed: "+(e.message||e)); setMsg("❌ Save failed: "+(e.message||e)); }}
    setSaving(false);
  }};

  // --- REAL SAVE: Claim -> hmo_claims (this is what /pending reads) ---
  const submitClaim=async()=>{{
    if(!cart.length) return alert("Add services first");
    if(!selected) return alert("Select a patient first - HMO claim needs a patient + HMO No");
    setSaving(true);
    try{{
      const {{ data, error }} = await supabase.from("hmo_claims").insert({{
        hospital_id: selected?.raw?.hospital_id||null, hospital_patient_id: selected.id,
        patient_name: selected.name, hmo_provider: selected.hmo||selected.raw?.hmo_provider||"HMO",
        hmo_enrollee_id: selected.hmoId||null, total_amount: cartTotal, amount: cartTotal,
        status:"pending_vetting", vetting_status:"pending", items: cart,
        invoice_items: cart, description: cart.map((c:any)=>c.item).join(", "),
      }}).select().single();
      if(error) throw error;
      setMsg(`✅ Claim ${{data.id.slice(0,8)}} sent to HMO Vetting • ${{fmt(cartTotal)}}`);
      setCart([]); await loadTxns();
      navigate({{to:"/hospital-billing/pending"}});
    }}catch(e:any){{ console.error(e); alert("Claim failed: "+(e.message||e)); }}
    setSaving(false);
  }};

  return (
    <div className="w-full bg-[#eef2f2] p-2 sm:p-3 text-[13px]">
      <div className="flex justify-between bg-white rounded-xl px-4 py-3 border"><div className="font-bold">DCoramed | Healthcare Services Billing</div><button onClick={{()=>{{loadTxns(); loadPatients();}}}} className="text-xs border rounded-lg px-3 py-1.5">↻ Refresh Data</button></div>
      {{msg && <div className="mt-3 bg-white border rounded-xl p-3 text-sm">{{msg}}</div>}}
      <div className="grid grid-cols-2 xl:grid-cols-5 gap-3 mt-3">
        {{"Patient Flow|Total Billings|Paid Today|PENDING HMO Claims|Total Copay Due".split("|").map((l,i)=>(
          <div key={{l}} className="bg-white rounded-xl p-4 border"><div className="text-[11px] text-gray-500">{{l}}</div><div className="font-black text-xl">{{[`${{stats.flow}} Today`,fmt(stats.total),fmt(stats.paidToday),`${{stats.pendingHMO}}`,fmt(stats.copayDue)][i]}}</div></div>
        ))}}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 mt-3">
        <div className="lg:col-span-8 space-y-3">
          <section className="bg-white rounded-xl p-4 border"><div className="font-bold">Patient & Claim Entry</div>
            <div className="flex gap-2 mt-2"><input value={{q}} onChange={{e=>searchPatients(e.target.value)}} placeholder="Search by MRN, Name, HMO ID..." className="flex-1 border rounded-lg px-3 py-2.5 text-xs" /><button onClick={{()=>searchPatients(q)}} className="bg-[#0f4c4a] text-white px-4 rounded-lg">🔍</button></div>
            {{patients.length>0 && <div className="border rounded-lg mt-2 max-h-[140px] overflow-auto">{{patients.slice(0,8).map((p:any,i:number)=>(<button key={{i}} onClick={{()=>{{setSelected(p); setPatients([]);}}}} className="w-full text-left px-3 py-2 hover:bg-gray-50 text-xs">{{p.name}} — {{p.mrn}} — {{p.hmo||""}} — {{p.hmoId||""}}</button>))}}</div>}}
            <div className="flex gap-3 mt-3 bg-gray-50 p-3 rounded-xl"><div className="w-10 h-10 rounded-full bg-teal-700 text-white flex items-center justify-center font-bold">{{selected?(selected.name||"P").slice(0,2).toUpperCase():"—"}}</div><div><div className="font-bold text-xs">Patient Selected</div><div className="text-xs">{{selected?`${{selected.name}} MRN: ${{selected.mrn}} HMO: ${{selected.hmo||"-"}} • Enrollee: ${{selected.hmoId||"-"}}`:"Search and select a real patient above"}}</div></div></div>
          </section>
          <section className="bg-white rounded-xl p-4 border"><div className="font-bold">Billing Cart</div>
            {{cart.length===0 ? <p className="text-xs text-gray-500 mt-3 py-4 text-center bg-gray-50 rounded-lg">No items yet — click ADD SERVICE</p> : <table className="w-full text-xs mt-2"><tbody>{{cart.map((c,i)=>(<tr key={{i}} className="border-b"><td className="py-2 font-semibold">{{c.item}}</td><td>{{c.type}}</td><td>{{fmt(c.price)}}</td><td>{{c.hmo}}%</td><td className="font-bold">{{fmt(c.amount)}}</td><td><button onClick={{()=>setCart(cart.filter((_,j)=>j!==i))}} className="text-red-500">✕</button></td></tr>))}}</tbody></table>}}
            <div className="text-right mt-3 text-xs bg-gray-50 p-3 rounded-lg"><div>Cart Total: <b>{{fmt(cartTotal)}}</b></div><div>NHIA Coverage: <b>{{fmt(coverage)}}</b></div><div>Copay Due: <b>{{fmt(copayDue)}}</b></div></div>
          </section>
          <section className="bg-white rounded-xl p-4 border"><div className="font-bold">Recent Transactions (Real Supabase Data)</div>
            {{txns.length===0 ? <p className="text-xs text-gray-500 mt-2 py-4 text-center bg-gray-50 rounded-lg">No transactions yet — new payments will appear here and stay saved after refresh</p> : <table className="w-full text-xs mt-2"><thead><tr className="text-left text-gray-500 border-b"><th>Tx ID</th><th>Date</th><th>Patient</th><th>Total</th><th>Mode</th><th>Status</th></tr></thead><tbody>{{txns.slice(0,20).map((t,i)=>(<tr key={{i}} className="border-b"><td className="truncate max-w-[90px]">{{String(t.invoice_no||t.id).slice(0,10)}}</td><td>{{new Date(t.date).toLocaleString()}}</td><td>{{t.patient}}</td><td>{{fmt(t.total)}}</td><td>{{t.mode}}</td><td className={{String(t.status).toLowerCase()==="paid"?"text-green-600 font-bold":"text-amber-600 font-bold"}}>{{t.status}}</td></tr>))}}</tbody></table>}}
          </section>
        </div>
        <div className="lg:col-span-4 space-y-3">
          <section className="bg-white rounded-xl p-4 border"><div className="font-bold">Payment & Actions</div>
            <div className="grid grid-cols-2 gap-2 mt-2 text-[11px]"><button onClick={{addService}} className="bg-[#0f4c4a] text-white py-2.5 rounded-lg font-bold">ADD SERVICE</button><button onClick={{applyCopay}} className="bg-[#0f4c4a] text-white py-2.5 rounded-lg font-bold">APPLY CO-PAY</button><button onClick={{submitClaim}} disabled={{saving}} className="bg-[#0f4c4a] text-white py-2.5 rounded-lg font-bold">CLAIM SUBMISSION</button><button onClick={{()=>navigate({{to:"/hospital-billing"}})}} className="bg-[#0f4c4a] text-white py-2.5 rounded-lg font-bold">BILLING</button></div>
            <div className="flex gap-2 mt-3">{{["Cash","Claim","Mobile"].map(m=>(<button key={{m}} onClick={{()=>setPayMode(m)}} className={{`flex-1 border rounded-lg py-2 text-[11px] font-bold ${{payMode===m?"bg-[#0f4c4a] text-white":""}}`}}>{{m}}</button>))}}</div>
            <button onClick={{processPayment}} disabled={{saving}} className="w-full bg-[#0f4c4a] text-white py-3 rounded-lg mt-3 font-bold">{{saving?"Saving...":"Process Payment"}}</button>
            <p className="text-[11px] text-gray-500 mt-2">Cash/Mobile → Paid + saved to invoices + payments + ledger. Claim → pending_vetting + saved to hmo_claims.</p>
          </section>
          <section className="bg-white rounded-xl p-4 border"><div className="font-bold">HMO Vetting Required</div><p className="text-xs mt-1">✓ {{pendingVetting}} awaiting vetting • {{paidCount}} paid • {{txns.length}} total</p><div className="flex gap-2 mt-3"><button onClick={{()=>navigate({{to:"/hospital-billing/pending"}})}} className="flex-1 text-xs border rounded-lg py-2 font-bold">Tasks →</button><button onClick={{()=>navigate({{to:"/hospital-analytics"}})}} className="flex-1 text-xs border rounded-lg py-2 font-bold">Reporting →</button></div></section>
        </div>
      </div>
    </div>
  );
}}
'''
pathlib.Path("src/routes/_authenticated/hospital-billing.tsx").write_text(code)
print("✅ hospital-billing.tsx rewritten - real Supabase save")
