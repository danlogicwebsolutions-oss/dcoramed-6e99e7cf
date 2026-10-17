import { pageMeta } from "@/lib/page-meta";
import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { supabase } from '@/integrations/supabase/client'
function WalletReportsAlias(){
  const [reports, setReports] = useState<any>(null)
  const [daily, setDaily] = useState<any[]>([])
  useEffect(()=>{ (async()=>{
    const {data}=await supabase.rpc("get_wallet_reports"); setReports(data)
    const {data:d}=await supabase.from("view_daily_deposits").select("*").order("day",{ascending:false}).limit(30); if(d) setDaily(d)
  })() },[])
  if(!reports) return <div className="p-8">Loading...</div>
  return (
    <div className="p-6 space-y-6">
      <h1 className="text-3xl font-bold">Wallet Reports</h1>
      <div className="grid grid-cols-3 gap-4">
        <div className="border rounded-xl p-4"><p>Total</p><h2 className="text-2xl font-bold">₦{Number(reports.total||0).toLocaleString()}</h2></div>
        <div className="border rounded-xl p-4"><p>Today</p><h2 className="text-2xl font-bold">₦{Number(reports.today||0).toLocaleString()}</h2></div>
        <div className="border rounded-xl p-4"><p>Count</p><h2 className="text-2xl font-bold">{reports.count||0}</h2></div>
      </div>
      <table className="w-full text-sm border"><thead><tr><th className="p-2">Day</th><th>Amount</th><th>Deposits</th></tr></thead><tbody>{daily.map((r:any)=><tr key={r.day} className="border-t"><td className="p-2">{r.day}</td><td className="p-2">₦{Number(r.total_amount_naira||0).toLocaleString()}</td><td className="p-2">{r.total_deposits}</td></tr>)}</tbody></table>
    </div>
  )
}
export const Route = createFileRoute('/_authenticated/wallet-reports')({
  head: () => pageMeta("Wallet Funding Summary", "View D-Coramed wallet funding totals and daily deposits."), component: WalletReportsAlias })
