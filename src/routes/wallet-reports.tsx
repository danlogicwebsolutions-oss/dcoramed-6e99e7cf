
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
export default function WalletReports() {
  const [reports, setReports] = useState<any>(null);
  const [daily, setDaily] = useState<any[]>([]);
  useEffect(()=>{ (async()=>{
    const {data}=await supabase.rpc("get_wallet_reports");
    setReports(data);
    const {data:d}=await supabase.from("view_daily_deposits").select("*").eq("hospital_id", hospitalId) // SECURITY FIX: filter by own hospital.order("day",{ascending:false});
    if(d) setDaily(d);
  })() },[]);
  if(!reports) return <div className="p-8">Loading...</div>;
  return (
    <div className="p-6 space-y-6">
      <h1 className="text-3xl font-bold">Wallet Reports - Live ₦550</h1>
      <div className="grid grid-cols-3 gap-4">
        <div className="border rounded-xl p-4"><p>Total</p><h2 className="text-2xl font-bold">₦{reports.total}</h2></div>
        <div className="border rounded-xl p-4"><p>Today</p><h2 className="text-2xl font-bold">₦{reports.today}</h2></div>
        <div className="border rounded-xl p-4"><p>Count</p><h2 className="text-2xl font-bold">{reports.count}</h2></div>
      </div>
      <table className="w-full text-sm border">
        <thead><tr><th>Day</th><th>Amount</th><th>Deposits</th></tr></thead>
        <tbody>{daily.map((r:any)=><tr key={r.day} className="border-t"><td>{r.day}</td><td>₦{Number(r.total_amount_naira).toFixed(2)}</td><td>{r.total_deposits}</td></tr>)}</tbody>
      </table>
    </div>
  )
}
