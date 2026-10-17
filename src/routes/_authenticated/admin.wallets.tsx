import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { supabase } from '@/integrations/supabase/client'

function AdminWalletsPage(){
  const [wallets,setWallets]=useState<any[]>([])
  const [stats,setStats]=useState<any>(null)
  const [loading,setLoading]=useState(true)

  useEffect(()=>{
    async function load(){
      const { data: w } = await supabase.rpc('admin_get_all_wallets')
      const { data: s } = await supabase.rpc('get_hospital_wallet_stats')
      setWallets(w||[])
      setStats(s||{})
      setLoading(false)
    }
    load()
  },[])

  if(loading) return <div className='p-6'>Loading wallets...</div>

  return (
    <div className='p-6 space-y-6'>
      <h1 className='text-2xl font-bold'>Hospital Wallets (Admin)</h1>
      <div className='grid grid-cols-3 gap-4'>
        <div className='bg-white p-4 rounded shadow'>Patients: {stats?.total_patients}</div>
        <div className='bg-white p-4 rounded shadow'>Balance: ₦{stats?.total_balance}</div>
        <div className='bg-white p-4 rounded shadow'>Credited: ₦{stats?.total_credited}</div>
      </div>
      <div className='bg-white rounded shadow p-4'>
        <table className='w-full text-sm'><thead><tr><th>ID</th><th>Balance</th></tr></thead>
        <tbody>{wallets.map((w:any)=><tr key={w.patient_id} className='border-t'><td className='p-2'>{w.patient_id.slice(0,8)}</td><td>₦{w.balance}</td></tr>)}</tbody></table>
      </div>
    </div>
  )
}

export const Route = createFileRoute('/_authenticated/admin/wallets')({
  component: AdminWalletsPage
})
