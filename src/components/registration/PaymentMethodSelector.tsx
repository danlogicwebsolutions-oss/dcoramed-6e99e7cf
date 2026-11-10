export function PaymentMethodSelector({ value, onChange }: { value: string, onChange: (v:string)=>void }) {
  const options = [
    { id: 'wallet', title: 'Wallet Payment', desc: 'Top up & auto-deduct instantly', color: 'from-violet-600 to-indigo-600', icon: '💳', badge: 'Recommended' },
    { id: 'counter', title: 'Pay at Counter', desc: 'Pay cash at billing after service', color: 'from-purple-600 to-purple-600', icon: '🏦', badge: 'Cash' },
    { id: 'transfer', title: 'Bank Transfer', desc: 'Transfer to hospital account', color: 'from-slate-600 to-slate-800', icon: '💸', badge: 'Transfer' },
    { id: 'hmo', title: 'HMO / Insurance', desc: 'Use NHIS or private HMO', color: 'from-orange-500 to-pink-600', icon: '🛡️', badge: 'Insurance' },
  ]
  return (
    <div className="grid md:grid-cols-4 gap-4">
      {options.map(opt => (
        <button key={opt.id} type="button" onClick={()=>onChange(opt.id)} className={`relative text-left p-5 rounded-[1.25rem] border-2 transition-all bg-white ${value===opt.id? 'border-indigo-600 ring-4 ring-indigo-100 shadow-xl scale-[1.02]' : 'border-slate-200 hover:border-slate-300 hover:shadow-md'}`}>
          {value===opt.id && <span className="absolute top-3 right-3 bg-indigo-600 text-white text-[10px] px-2 py-1 rounded-full">✓ Selected</span>}
          <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${opt.color} text-white flex items-center justify-center text-xl shadow-lg`}>{opt.icon}</div>
          <h4 className="font-bold mt-4">{opt.title}</h4><p className="text-xs text-slate-500 mt-1">{opt.desc}</p>
          <span className="inline-block mt-3 text-[10px] bg-slate-100 px-2 py-1 rounded-full">{opt.badge}</span>
        </button>
      ))}
    </div>
  )
}
