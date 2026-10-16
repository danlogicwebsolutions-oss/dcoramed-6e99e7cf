
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
export default function Wallet(){
  const [wallets,setWallets]=useState<any[]>([]);
  const [tx,setTx]=useState<any[]>([]);
  const [fund,setFund]=useState({patient_id:"", amount:"", method:"cash"});
  useEffect(()=>{
    supabase.from("patient_wallets").select("*, patients(name)").order("updated_at", {ascending:false}).limit(50).then(r=>setWallets(r.data||[]));
    supabase.from("wallet_transactions").select("*, patients(name)").order("created_at", {ascending:false}).limit(50).then(r=>setTx(r.data||[]));
  },[]);
  const creditWallet = async ()=>{
    if(!fund.patient_id ||!fund.amount) return alert("Enter patient ID and amount");
    const amt = Number(fund.amount);
    const {data:w} = await supabase.from("patient_wallets").select("*").eq("patient_id", fund.patient_id).single();
    if(!w) return alert("Wallet not found - patient may not exist");
    const before = Number(w.balance);
    const after = before + amt;
    await supabase.from("patient_wallets").update({balance: after, total_credited: Number(w.total_credited)+amt, updated_at: new Date().toISOString()}).eq("id", w.id);
    await supabase.from("wallet_transactions").insert({wallet_id:w.id, patient_id: fund.patient_id, type:"credit", amount: amt, balance_before: before, balance_after: after, payment_method: fund.method, description:"Top-up "+fund.method});
    await supabase.from("patients").update({wallet_balance: after}).eq("id", fund.patient_id);
    alert("✅ Credited ₦"+amt.toLocaleString()+" | New balance ₦"+after.toLocaleString());
    location.reload();
  };
  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">D'Caramel Wallet System</h1>
      <div className="grid grid-cols-3 gap-4">
        <div className="border p-4 rounded bg-green-50"><h3 className="font-bold">Fund Wallet</h3><div className="mt-3 space-y-2"><input placeholder="Patient ID (copy from right table)" value={fund.patient_id} onChange={e=>setFund({...fund, patient_id:e.target.value})} className="border p-2 rounded w-full text-xs"/><input type="number" placeholder="Amount e.g 10000" value={fund.amount} onChange={e=>setFund({...fund, amount:e.target.value})} className="border p-2 rounded w-full"/><select value={fund.method} onChange={e=>setFund({...fund, method:e.target.value})} className="border p-2 rounded w-full"><option value="cash">Cash</option><option value="transfer">Transfer</option><option value="pos">POS/Card</option></select><button onClick={creditWallet} className="bg-green-600 text-white w-full p-2 rounded">Credit Wallet</button></div><p className="text-xs mt-2 text-gray-600">Rule: Pay Before Service - No wallet balance = No lab, No drug</p></div>
        <div className="border p-4 rounded col-span-2"><h3 className="font-bold">Wallets</h3><table className="w-full text-sm mt-2"><thead className="bg-gray-50"><tr><th className="p-1 text-left">Patient</th><th>ID (copy)</th><th>Balance</th></tr></thead><tbody>{wallets.map((w:any)=>(<tr key={w.id} className="border-t"><td className="p-1">{w.patients?.name}</td><td className="p-1 font-mono text-xs">{w.patient_id.slice(0,8)}...</td><td className={`p-1 font-bold ${Number(w.balance)>0?"text-green-600":"text-red-600"}`}>₦{Number(w.balance).toLocaleString()}</td></tr>))}</tbody></table></div>
      </div>
      <div className="border rounded"><h3 className="p-3 font-bold bg-gray-50">Transactions</h3><table className="w-full text-sm"><thead><tr><th className="p-2">Patient</th><th>Type</th><th>Amount</th><th>Before→After</th></tr></thead><tbody>{tx.map((t:any)=>(<tr key={t.id} className="border-t"><td className="p-2">{t.patients?.name}</td><td className="p-2"><span className={`px-2 py-1 rounded text-xs ${t.type==="credit"?"bg-green-100":"bg-red-100"}`}>{t.type}</span></td><td className="p-2">₦{Number(t.amount).toLocaleString()}</td><td className="p-2 text-xs">₦{Number(t.balance_before).toLocaleString()} → ₦{Number(t.balance_after).toLocaleString()}</td></tr>))}</tbody></table></div>
    </div>
  )
}
