import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import WalletDashboard from '@/components/wallet/WalletDashboard'

function WalletPage() {
  const search = new URLSearchParams(typeof window !== 'undefined' ? window.location.search : '')
  const initial = search.get('patientId') || search.get('id') || 'VH-000004'
  const [patientId, setPatientId] = useState(initial)

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-white border-b p-4 flex gap-3 items-center sticky top-0 z-10">
        <input value={patientId} onChange={e=>setPatientId(e.target.value)} placeholder="VH-000004" className="border border-slate-200 rounded-xl px-4 py-2 w-64 focus:ring-2 focus:ring-indigo-500 outline-none" />
        <button onClick={()=>window.location.href=`/wallet?patientId=${patientId}`} className="bg-indigo-600 text-white px-5 py-2 rounded-xl text-sm font-semibold hover:bg-indigo-700">Load Wallet</button>
      </div>
      <WalletDashboard patientId={patientId} />
    </div>
  )
}

export const Route = createFileRoute('/wallet')({
  component: WalletPage,
})
