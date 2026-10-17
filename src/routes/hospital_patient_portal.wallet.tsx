import { pageMeta } from "@/lib/page-meta";
import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { supabase } from '@/integrations/supabase/client'

export const Route = createFileRoute('/hospital_patient_portal/wallet')({
  head: () => pageMeta("Hospital Patient Wallet", "View your D-Coramed hospital patient wallet and transactions."),
  component: ClassicPatientWallet,
})

function ClassicPatientWallet(){
  const [patient, setPatient] = useState<any>(null)
  const [wallet, setWallet] = useState<any>(null)
  const [txs, setTxs] = useState<any[]>([])
  const [amount, setAmount] = useState(10000)
  const [loading, setLoading] = useState(false)

  const load = async () => {
    const { data: {user} } = await supabase.auth.getUser()
    if(!user) return
    const { data: pat } = await supabase.from('patients').select('*').eq('user_id', user.id).single()
    if(!pat) return
    setPatient(pat)
    const { data: w } = await supabase.from('patient_wallets').select('*').eq('patient_id', pat.id).single()
    setWallet(w)
    const { data: t } = await supabase.from('wallet_transactions').select('*').eq('patient_id', pat.id).order('created_at',{ascending:false}).limit(20)
    setTxs(t||[])
  }
  useEffect(()=>{load()},[])

  const fundWallet = async () => {
    if(amount < 100) return alert('Minimum ₦100')
    setLoading(true)
    try{
      const sid='paystack-js'
      if(!document.getElementById(sid)){
        const s=document.createElement('script')
        s.id=sid; s.src='https://js.paystack.co/v1/inline.js'
        document.body.appendChild(s)
        await new Promise(r=>s.onload=r)
      }
      // @ts-ignore
      const handler = window.PaystackPop.setup({
        key: import.meta.env.VITE_PAYSTACK_PUBLIC_KEY,
        email: patient.email || patient.user_id + '@dcoramed.com',
        amount: amount*100,
        ref: 'DCORA-'+Date.now(),
        metadata: { patient_id: patient.id },
        callback: async (response:any)=>{
          await  (supabase.rpc as any)('credit_patient_wallet',{p_patient_id: patient.id, p_amount: amount, p_method: 'paystack', p_reference: response.reference})
          alert('Wallet funded ₦'+amount.toLocaleString())
          setLoading(false); load()
        },
        onClose: ()=> setLoading(false)
      })
      handler.openIframe()
    }catch(e:any){ alert(e.message); setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="bg-white rounded-2xl p-6 shadow-sm border flex justify-between items-center">
          <div>
            <p className="text-xs text-gray-500 uppercase">D'Caramel Wallet</p>
            <h1 className="text-xl font-bold">{patient?.full_name || 'Patient'}</h1>
            <p className="text-xs text-gray-400">ID: {patient?.id?.slice(0,8)} • Paystack Secured</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-500">Available Balance</p>
            <p className="text-3xl font-bold text-green-600">₦{Number(wallet?.balance||0).toLocaleString()}</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-6 shadow-sm border">
          <h2 className="font-semibold mb-3">Fund Wallet from Bank</h2>
          <div className="grid grid-cols-3 gap-2 mb-4">
            {[5000,10000,20000,50000,100000,200000].map(v=>(
              <button key={v} onClick={()=>setAmount(v)} className={amount===v?'bg-black text-white py-2 rounded-xl':'bg-white border py-2 rounded-xl'}>₦{v.toLocaleString()}</button>
            ))}
          </div>
          <input type="number" value={amount} onChange={e=>setAmount(Number(e.target.value))} className="w-full p-3 border rounded-xl mb-4" />
          <button onClick={fundWallet} disabled={loading} className="w-full bg-black text-white py-3 rounded-xl font-semibold">{loading?'Processing...':`Pay ₦${amount.toLocaleString()} via Paystack`}</button>
          <p className="text-[11px] text-gray-400 mt-2 text-center">Money goes to verified hospital account, wallet updates instantly, drops as service is used</p>
          <div className="mt-4 divide-y">
            {txs.map((t:any)=>(
              <div key={t.id} className="flex justify-between py-2 text-sm"><span>{t.type} - {t.method}</span><span className={t.type==='credit'?'text-green-600 font-bold':'text-red-600 font-bold'}>{t.type==='credit'?'+':'-'}₦{Number(t.amount).toLocaleString()}</span></div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
