import { useEffect, useState } from 'react'
import { supabase } from '@/integrations/supabase/client'
export default function Wallet(){
  const [wallets,setWallets]=useState<any[]>([])
  const [pid,setPid]=useState(''); const [amt,setAmt]=useState(5000)
  const load=async()=>{ const {data}=await supabase.from('patient_wallets').select('*,patients(full_name)').order('updated_at',{ascending:false}).limit(50); setWallets(data||[]) }
  useEffect(()=>{load()},[])
  const credit=async()=>{ if(!pid||!amt) return alert('Enter ID & Amount'); const {error}=await  (supabase.rpc as any)('credit_patient_wallet',{p_patient_id:pid,p_amount:amt,p_method:'cash',p_reference:'admin-'+Date.now()}); if(error) alert(error.message); else {alert('Credited'); setPid(''); load()} }
  return (<div className='p-6'><h1 className='text-2xl font-bold'>Hospital Wallet (Admin)</h1><div className='mt-4 p-4 border rounded flex gap-2'><input value={pid} onChange={e=>setPid(e.target.value)} placeholder='Patient ID' className='border p-2 flex-1'/><input type='number' value={amt} onChange={e=>setAmt(Number(e.target.value))} className='border p-2 w-32'/><button onClick={credit} className='bg-black text-white px-4 rounded'>Credit</button></div><div className='mt-6 grid gap-2'>{wallets.map((w:any)=><div key={w.id} className='border p-3 rounded flex justify-between'><span>{w.patients?.full_name||w.patient_id} - {w.patient_id.slice(0,8)}</span><span className='font-bold'>₦{Number(w.balance).toLocaleString()}</span></div>)}</div></div>)
}
