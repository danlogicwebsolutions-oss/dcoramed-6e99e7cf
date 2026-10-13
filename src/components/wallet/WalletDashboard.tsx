import { useEffect, useState } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { Wallet, TrendingUp, TrendingDown, Plus, Receipt, Search } from 'lucide-react'

export default function WalletDashboard({ patientId }: { patientId: string }) {
  const [wallet, setWallet] = useState<any>(null)
  const [txs, setTxs] = useState<any[]>([])
  const [filter, setFilter] = useState('')
  const [topUpAmount, setTopUpAmount] = useState(5000)
  const [loading, setLoading] = useState(false)

  const load = async () => {
    const { data: w } = await supabase.from('wallets').select('*').eq('patient_id', patientId).single()
    setWallet(w)
    const { data: t } = await supabase.from('wallet_transactions').select('*').eq('patient_id', patientId).order('created_at', { ascending: false }).limit(50)
    setTxs(t || [])
  }

  useEffect(() => { if(patientId) load() }, [patientId])

  const handleTopUp = async () => {
    if(topUpAmount <=0) return
    setLoading(true)
    const { data, error } = await supabase.rpc('topup_wallet', { p_patient_id: patientId, p_amount: topUpAmount, p_method: 'manual', p_desc: 'Wallet top up' })
    setLoading(false)
    if(error) alert(error.message)
    else { alert(`✅ Topped up ₦${topUpAmount.toLocaleString()}`); load() }
  }

  const filtered = txs.filter(tx => (tx.description+tx.service_label+tx.type).toLowerCase().includes(filter.toLowerCase()))

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-violet-50 p-4 md:p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div><h1 className="text-2xl font-bold tracking-tight">Patient Wallet</h1><p className="text-sm text-slate-500">Manage funds for {patientId} • {wallet?.patient_name || ''}</p></div>
      </div>

      {/* Balance Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="relative overflow-hidden bg-gradient-to-br from-violet-600 via-indigo-600 to-indigo-700 text-white rounded-[1.5rem] p-6 shadow-[0_20px_50px_rgba(79,70,229,0.3)]">
          <div className="absolute -right-10 -top-10 w-40 h-40 bg-white/10 rounded-full blur-2xl" />
          <div className="flex justify-between items-start"><div className="bg-white/20 backdrop-blur p-3 rounded-xl"><Wallet /></div><span className="bg-white/20 backdrop-blur px-3 py-1 rounded-full text-[10px] tracking-widest font-bold">ACTIVE • {wallet?.currency || 'NGN'}</span></div>
          <p className="mt-6 text-white/70 text-xs font-medium tracking-widest uppercase">Current Balance</p>
          <h2 className="text-4xl font-bold mt-1 tracking-tight">₦{(wallet?.balance || 0).toLocaleString()}</h2>
          <p className="mt-3 text-xs text-white/60 flex items-center gap-2"><span className="w-2 h-2 bg-emerald-300 rounded-full animate-pulse" /> {patientId} • Secured Wallet</p>
        </div>

        <div className="bg-white rounded-[1.5rem] p-6 shadow-sm border border-slate-100">
          <div className="flex items-center gap-2 text-emerald-600 text-sm font-semibold"><div className="bg-emerald-50 p-2 rounded-lg"><TrendingUp size={18}/></div> Total Top-up</div>
          <h3 className="text-3xl font-bold mt-4 tracking-tight">₦{(wallet?.total_topped_up || 0).toLocaleString()}</h3>
          <p className="text-xs text-slate-400 mt-2">Lifetime deposits</p>
        </div>

        <div className="bg-white rounded-[1.5rem] p-6 shadow-sm border border-slate-100">
          <div className="flex items-center gap-2 text-red-600 text-sm font-semibold"><div className="bg-red-50 p-2 rounded-lg"><TrendingDown size={18}/></div> Total Spent</div>
          <h3 className="text-3xl font-bold mt-4 tracking-tight">₦{(wallet?.total_spent || 0).toLocaleString()}</h3>
          <p className="text-xs text-slate-400 mt-2">Services & prescriptions</p>
        </div>
      </div>

      {/* Top Up */}
      <div className="bg-white rounded-[1.5rem] p-5 shadow-sm border border-slate-100 flex flex-col lg:flex-row gap-4 items-center">
        <div className="flex flex-wrap gap-2">
          {[2000,5000,10000,20000,50000].map(a => (
            <button key={a} onClick={()=>setTopUpAmount(a)} className={`px-4 py-2 rounded-full text-sm font-medium border transition-all ${topUpAmount===a? 'bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-200' : 'bg-slate-50 border-slate-200 hover:bg-white'}`}>₦{a.toLocaleString()}</button>
          ))}
        </div>
        <div className="flex items-center gap-2 ml-auto w-full lg:w-auto">
          <input type="number" value={topUpAmount} onChange={e=>setTopUpAmount(Number(e.target.value))} className="border border-slate-200 rounded-xl px-4 py-3 w-full lg:w-36 font-bold focus:ring-2 focus:ring-indigo-500 outline-none" />
          <button disabled={loading} onClick={handleTopUp} className="bg-slate-900 text-white px-6 py-3 rounded-xl flex items-center gap-2 hover:bg-black disabled:opacity-50 font-semibold whitespace-nowrap"><Plus size={18}/> {loading? 'Processing...' : 'Top Up Now'}</button>
        </div>
      </div>

      {/* Transactions */}
      <div className="bg-white rounded-[1.5rem] shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex justify-between items-center">
          <h3 className="font-bold flex items-center gap-2"><Receipt size={18}/> Recent Transactions</h3>
          <div className="relative"><Search size={14} className="absolute left-3 top-3 text-slate-400"/><input value={filter} onChange={e=>setFilter(e.target.value)} placeholder="Search..." className="pl-8 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-full text-sm w-40 focus:outline-none" /></div>
        </div>
        <div className="divide-y divide-slate-50 max-h-[420px] overflow-auto">
          {filtered.length===0 && <p className="p-10 text-center text-slate-400 text-sm">No transactions yet</p>}
          {filtered.map(tx => (
            <div key={tx.id} className="p-4 flex justify-between items-center hover:bg-slate-50/70 transition">
              <div className="flex gap-3 items-center"><div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${tx.type==='top_up'? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>{tx.type==='top_up'? '+' : '-'}</div><div><p className="font-semibold text-sm">{tx.description || tx.service_label || 'Transaction'}</p><p className="text-[11px] text-slate-400">{new Date(tx.created_at).toLocaleString()} • {tx.type} • {tx.payment_method || 'wallet'}</p></div></div>
              <span className={`font-bold text-sm ${tx.type==='top_up'? 'text-emerald-600' : 'text-slate-900'}`}>{tx.type==='top_up'? '+' : '-'}₦{Number(tx.amount).toLocaleString()}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
