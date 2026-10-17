import { useEffect, useState } from 'react'
import { supabase } from '@/integrations/supabase/client'
export default function Reports(){
  const [stats,setStats]=useState<any>(null)
  useEffect(()=>{(async()=>{
    const {data}=await supabase.rpc('get_wallet_reports'); setStats(data)
  })()},[])
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">Hospital Reports</h1>
      <div className="mt-4 grid grid-cols-3 gap-4">
        <div className="border p-4 rounded-xl bg-white"><p>Total Wallet Funding</p><h2 className="text-xl font-bold">₦{Number(stats?.total||0).toLocaleString()}</h2></div>
        <div className="border p-4 rounded-xl bg-white"><p>Today</p><h2 className="text-xl font-bold">₦{Number(stats?.today||0).toLocaleString()}</h2></div>
        <div className="border p-4 rounded-xl bg-white"><p>Hospital Settlement</p><p className="text-xs text-gray-500 mt-2">Via Paystack verified account</p></div>
      </div>
    </div>
  )
}
