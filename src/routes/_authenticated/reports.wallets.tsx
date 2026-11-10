import { pageMeta } from "@/lib/page-meta";
import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { supabase } from '@/integrations/supabase/client'

function WalletReportsPage(){
  const [reports, setReports] = useState<any>(null)
  const [daily, setDaily] = useState<any[]>([])
  useEffect(()=>{
    (async()=>{
      const {data}=await supabase.rpc("get_wallet_reports")
      setReports(data)
      const {data:d}=await supabase.from("view_daily_deposits").select("*").order("day",{ascending:false}).limit(30)
      if(d) setDaily(d)
    })()
  },[])
  if(!reports) return <div className="p-8">Loading wallet reports...</div>
  return (
    <div className="p-6 space-y-6">
      <h1 className="text-3xl font-bold">Wallet Reports — Live Settlement</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="border rounded-xl p-4 bg-white"><p className="text-sm text-gray-500">Total Funded (via Paystack)</p><h2 className="text-2xl font-bold">₦{Number(reports?.total||0).toLocaleString()}</h2></div>
        <div className="border rounded-xl p-4 bg-white"><p className="text-sm text-gray-500">Today</p><h2 className="text-2xl font-bold text-purple-600">₦{Number(reports?.today||0).toLocaleString()}</h2></div>
        <div className="border rounded-xl p-4 bg-white"><p className="text-sm text-gray-500">Transactions</p><h2 className="text-2xl font-bold">{reports?.count||0}</h2></div>
      </div>
      <div className="bg-white border rounded-xl p-4">
        <h3 className="font-semibold mb-3">Daily Settlement to Hospital Account (Paystack)</h3>
        <table className="w-full text-sm">
          <thead><tr className="border-b text-left"><th className="p-2">Day</th><th className="p-2">Amount</th><th className="p-2">Deposits</th></tr></thead>
          <tbody>{daily.map((r:any)=><tr key={r.day} className="border-b"><td className="p-2">{r.day}</td><td className="p-2 font-bold">₦{Number(r.total_amount_naira||r.total_amount||0).toLocaleString()}</td><td className="p-2">{r.total_deposits||r.count}</td></tr>)}</tbody>
        </table>
      </div>
      <p className="text-xs text-gray-400">Money settles to your verified Paystack bank account T+1. This page reads from view_daily_deposits.</p>
    </div>
  )
}
export const Route = createFileRoute('/_authenticated/reports/wallets')({
  head: () => pageMeta("Wallet Settlement Reports", "View D-Coramed wallet funding and daily settlement reports."), component: WalletReportsPage })
