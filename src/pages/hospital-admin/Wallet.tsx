import { useEffect, useState } from 'react'
import { supabase } from '@/integrations/supabase/client'

export default function Wallet(){
  const [wallets,setWallets]=useState<any[]>([])
  const [stats,setStats]=useState<any>(null)
  const [txs,setTxs]=useState<any[]>([])
  const [loading,setLoading]=useState(true)

  const load=async()=>{
    setLoading(true)
    // Use security definer RPCs - bypasses RLS, works for Vicar admin
    const { data: w } = await supabase.rpc('admin_get_all_wallets')
    const { data: s } = await supabase.rpc('get_hospital_wallet_stats')
    const { data: t } = await supabase.rpc('admin_get_all_transactions')
    setWallets(w||[])
    setStats(s||{})
    setTxs(t||[])
    setLoading(false)
  }

  useEffect(()=>{load()},[])

  if(loading) return <div className='p-6'>Loading Vicar Wallets...</div>

  return (
    <div className='p-6 space-y-6'>
      <h1 className='text-2xl font-bold'>Hospital Vicar - Wallet Dashboard (Read-Only Fintech)</h1>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl shadow border">Patients: <b>{stats?.total_patients ?? 0}</b></div>
        <div className="bg-white p-4 rounded-xl shadow border">Total Balance: <b>₦{Number(stats?.total_balance ?? 0).toLocaleString()}</b></div>
        <div className="bg-white p-4 rounded-xl shadow border">Total Credited: <b>₦{Number(stats?.total_credited ?? 0).toLocaleString()}</b></div>
        <div className="bg-white p-4 rounded-xl shadow border">Total Tx: <b>{stats?.total_transactions ?? 0}</b></div>
      </div>

      <div className='bg-white rounded-xl shadow p-4 overflow-auto'>
        <h2 className='font-bold mb-3'>All Patient Wallets</h2>
        <table className='w-full text-sm'>
          <thead><tr className='text-left border-b'><th className='p-2'>Patient ID</th><th>Balance</th><th>Credited</th><th>Debited</th><th>Last Tx</th></tr></thead>
          <tbody>
            {wallets.map((w:any)=><tr key={w.patient_id} className='border-t'>
              <td className='p-2'>{w.patient_id.slice(0,8)}...</td>
              <td className='font-bold text-green-600'>₦{Number(w.balance).toLocaleString()}</td>
              <td>₦{Number(w.total_credited).toLocaleString()}</td>
              <td>₦{Number(w.total_debited).toLocaleString()}</td>
              <td>{w.last_transaction ? new Date(w.last_transaction).toLocaleString() : '-'}</td>
            </tr>)}
          </tbody>
        </table>
        {wallets.length===0 && <div className='p-4 text-center text-gray-500'>No wallets yet - Run SQL admin_get_all_wallets() in Supabase to test</div>}
      </div>

      <div className='bg-white rounded-xl shadow p-4 overflow-auto'>
        <h2 className='font-bold mb-3'>Transaction Ledger (Read-Only)</h2>
        <table className='w-full text-sm'>
          <thead><tr className='text-left border-b'><th className='p-2'>Date</th><th>Reference</th><th>Amount</th><th>Status</th></tr></thead>
          <tbody>
            {txs.map((t:any,i:number)=><tr key={i} className='border-t'>
              <td className='p-2'>{new Date(t.created_at).toLocaleString()}</td>
              <td>{t.reference}</td>
              <td>₦{Number(t.amount).toLocaleString()}</td>
              <td><span className='bg-green-100 text-green-700 px-2 py-1 rounded text-xs'>{t.status}</span></td>
            </tr>)}
          </tbody>
        </table>
      </div>

      <div className='text-xs text-gray-400'>Vicar admin is READ-ONLY. Cannot edit balances - only view like Opay/PalmPay dashboard.</div>
    </div>
  )
}
