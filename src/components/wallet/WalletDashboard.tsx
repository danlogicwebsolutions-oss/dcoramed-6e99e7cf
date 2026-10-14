import { useEffect, useState } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { Wallet, TrendingUp, TrendingDown, Plus, Receipt, Search, CreditCard, Loader2 } from 'lucide-react'
import { useServerFn } from '@tanstack/react-start'
import { initializeWalletTopup, verifyWalletTopup } from '@/lib/hospital-wallet.functions'
import { useHospital } from '@/hooks/use-hospital'
import { toast } from 'sonner'

export default function WalletDashboard({ patientId, patientEmail }: { patientId: string, patientEmail?: string }) {
  const ctx = useHospital()
  const hospitalId = ctx.hospital?.id?? null
  const [wallet, setWallet] = useState<any>(null)
  const [txs, setTxs] = useState<any[]>([])
  const [filter, setFilter] = useState('')
  const [topUpAmount, setTopUpAmount] = useState(5000)
  const [loading, setLoading] = useState(false)
  const [email, setEmail] = useState(patientEmail || '')
  const initTopup = useServerFn(initializeWalletTopup)
  const confirmTopup = useServerFn(verifyWalletTopup)
  const load = async () => {
    const { data: w } = await supabase.from('wallets').select('*').eq('patient_id', patientId).single()
    setWallet(w)
    const { data: p } = await supabase.from('hospital_patients').select('email').eq('id', patientId).single()
    if(p?.email &&!email) setEmail(p.email)
    const { data: t } = await supabase.from('wallet_transactions').select('*').eq('patient_id', patientId).order('created_at', { ascending: false }).limit(50)
    setTxs(t || [])
  }
  useEffect(() => { if(patientId) load() }, [patientId])
  useEffect(() => { if(patientEmail) setEmail(patientEmail) }, [patientEmail])
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const ref = params.get('reference') || params.get('trxref')
    if(ref && ref.startsWith('WALLET-')) { verify(ref) }
  }, [])
  const verify = async (reference: string) => {
    try { setLoading(true); const res = await confirmTopup({ data: { reference } }); if(res.paid) { toast.success(res.already? 'Already credited' : `Wallet funded with ₦${res.amount?.toLocaleString()}`); await load() } else toast.error('Payment not verified yet') } catch(e:any) { toast.error(e.message) } finally { setLoading(false) }
  }
  const handleTopUp = async () => {
    if(!hospitalId) { toast.error('No hospital selected'); return }
    if(!email.trim()) { toast.error('Enter patient email'); return }
    if(topUpAmount < 100) { toast.error('Minimum ₦100'); return }
    setLoading(true)
    try { const res = await initTopup({ data: { patientId, hospitalId, amountNaira: topUpAmount, email: email.trim(), callbackUrl: window.location.href } }); toast.success('Opening Paystack...'); window.open(res.authorizationUrl, '_blank', 'noopener'); setTimeout(()=> verify(res.reference), 15000) } catch(e:any) { toast.error(e.message) } finally { setLoading(false) }
  }
  const filtered = txs.filter(tx => (tx.description+tx.service_label+tx.type+tx.status).toLowerCase().includes(filter.toLowerCase()))
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-violet-50 p-4 md:p-6 space-y-6">
      <div className="flex justify-between items-center"><div><h1 className="text-2xl font-bold">Patient Wallet • Real Money</h1><p className="text-sm text-slate-500">Funds go directly to {ctx.hospital?.name || 'hospital'} bank via Paystack</p></div></div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="relative overflow-hidden bg-gradient-to-br from-violet-600 via-indigo-600 to-indigo-700 text-white rounded-[1.5rem] p-6 shadow-[0_20px_50px_rgba(79,70,229,0.3)]"><div className="absolute -right-10 -top-10 w-40 h-40 bg-white/10 rounded-full blur-2xl" /><div className="flex justify-between items-start"><div className="bg-white/20 backdrop-blur p-3 rounded-xl"><Wallet /></div><span className="bg-white/20 backdrop-blur px-3 py-1 rounded-full text-[10px] font-bold">PAYSTACK • NGN</span></div><p className="mt-6 text-white/70 text-xs uppercase">Current Balance</p><h2 className="text-4xl font-bold mt-1">₦{(wallet?.balance || 0).toLocaleString()}</h2><p className="mt-3 text-xs text-white/60 flex items-center gap-2"><span className="w-2 h-2 bg-emerald-300 rounded-full animate-pulse" /> Secured by Paystack • Settles to hospital</p></div>
        <div className="bg-white rounded-[1.5rem] p-6 shadow-sm border"><div className="flex items-center gap-2 text-emerald-600 text-sm font-semibold"><div className="bg-emerald-50 p-2 rounded-lg"><TrendingUp size={18}/></div> Total Top-up</div><h3 className="text-3xl font-bold mt-4">₦{(wallet?.total_topped_up || 0).toLocaleString()}</h3><p className="text-xs text-slate-400 mt-2">Via Paystack / Card / Transfer</p></div>
        <div className="bg-white rounded-[1.5rem] p-6 shadow-sm border"><div className="flex items-center gap-2 text-red-600 text-sm font-semibold"><div className="bg-red-50 p-2 rounded-lg"><TrendingDown size={18}/></div> Total Spent</div><h3 className="text-3xl font-bold mt-4">₦{(wallet?.total_spent || 0).toLocaleString()}</h3><p className="text-xs text-slate-400 mt-2">Services & prescriptions</p></div>
      </div>
      <div className="bg-white rounded-[1.5rem] p-5 shadow-sm border space-y-3"><div className="flex flex-col lg:flex-row gap-4 items-center"><div className="flex flex-wrap gap-2">{[2000,5000,10000,20000,50000].map(a => (<button key={a} onClick={()=>setTopUpAmount(a)} className={`px-4 py-2 rounded-full text-sm font-medium border ${topUpAmount===a? 'bg-indigo-600 text-white border-indigo-600 shadow-lg' : 'bg-slate-50 border-slate-200'}`}>₦{a.toLocaleString()}</button>))}</div><div className="flex items-center gap-2 ml-auto w-full lg:w-auto"><input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="patient@email.com" className="border rounded-xl px-4 py-3 w-full lg:w-48 text-sm" /><input type="number" value={topUpAmount} onChange={e=>setTopUpAmount(Number(e.target.value))} className="border rounded-xl px-4 py-3 w-36 font-bold" /><button disabled={loading} onClick={handleTopUp} className="bg-slate-900 text-white px-6 py-3 rounded-xl flex items-center gap-2">{loading? <Loader2 className="animate-spin" size={18}/> : <CreditCard size={18}/>} Fund</button></div></div><p className="text-[11px] text-slate-400">✓ Card, Bank Transfer, USSD — Paystack checkout. Money settles directly to hospital's bank — no manual entry.</p></div>
      <div className="bg-white rounded-[1.5rem] shadow-sm border overflow-hidden"><div className="p-5 border-b flex justify-between items-center"><h3 className="font-bold flex items-center gap-2"><Receipt size={18}/> Recent Transactions</h3><div className="relative"><Search size={14} className="absolute left-3 top-3 text-slate-400"/><input value={filter} onChange={e=>setFilter(e.target.value)} placeholder="Search..." className="pl-8 pr-3 py-2 bg-slate-50 border rounded-full text-sm w-40" /></div></div><div className="divide-y max-h-[420px] overflow-auto">{filtered.length===0 && <p className="p-10 text-center text-slate-400 text-sm">No transactions yet — fund with Paystack</p>}{filtered.map(tx => (<div key={tx.id} className="p-4 flex justify-between items-center"><div className="flex gap-3 items-center"><div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${tx.type?.includes('top_up')? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>{tx.type?.includes('top_up')? '+' : '-'}</div><div><p className="font-semibold text-sm">{tx.description} {tx.status? <span className={`ml-2 text-[10px] px-2 py-0.5 rounded-full ${tx.status==='completed'? 'bg-emerald-100' : 'bg-amber-100'}`}>{tx.status}</span> : null}</p><p className="text-[11px] text-slate-400">{new Date(tx.created_at).toLocaleString()} • {tx.payment_method} • {tx.paystack_reference||''}</p></div></div><span className={`font-bold text-sm ${tx.type?.includes('top_up')? 'text-emerald-600' : 'text-slate-900'}`}>{tx.type?.includes('top_up')? '+' : '-'}₦{Number(tx.amount).toLocaleString()}</span></div>))}</div></div>
    </div>
  )
}
