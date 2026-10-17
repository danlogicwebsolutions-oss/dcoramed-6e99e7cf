import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { supabase } from '@/integrations/supabase/client'

function MyWalletPage(){
  const [balance,setBalance]=useState(0)
  const [txs,setTxs]=useState<any[]>([])
  const [loading,setLoading]=useState(true)
  
  useEffect(()=>{
    async function load(){
      const { data: { user } } = await supabase.auth.getUser()
      if(!user) return
      const { data: b } = await supabase.rpc('get_wallet_balance', { p_patient_id: user.id })
      const { data: t } = await supabase.from('paystack_transactions').select('*').eq('patient_id', user.id).order('created_at',{ascending:false})
      setBalance(b||0)
      setTxs(t||[])
      setLoading(false)
    }
    load()
  },[])

  if(loading) return <div className='p-6'>Loading...</div>
  
  return (
    <div className='p-6'>
      <h1 className='text-2xl font-bold'>My Wallet</h1>
      <div className='mt-4 bg-black text-white p-6 rounded-xl'>
        <div className='text-sm opacity-70'>Balance</div>
        <div className='text-3xl font-bold'>₦{Number(balance).toLocaleString()}</div>
      </div>
      <div className='mt-6'>
        {txs.map((tx:any)=><div key={tx.id} className='border p-3 rounded flex justify-between mt-2'><span>{tx.reference}</span><span>₦{tx.amount}</span></div>)}
      </div>
    </div>
  )
}

export const Route = createFileRoute('/_authenticated/my-wallet')({
  component: MyWalletPage
})
