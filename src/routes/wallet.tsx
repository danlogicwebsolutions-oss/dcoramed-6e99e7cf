import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import WalletDashboard from '@/components/wallet/WalletDashboard'

function WalletPage() {
  const params = new URLSearchParams(window.location.search)
  const initial = params.get('patientId') || params.get('id') || 'VH-000004'
  const [patientId, setPatientId] = useState(initial)

  return (
    <div>
      <div className="bg-white border-b p-4 flex gap-3 items-center">
        <input value={patientId} onChange={e=>setPatientId(e.target.value)} placeholder="Enter Patient ID e.g. VH-000004" className="border rounded-xl px-4 py-2 w-64" />
        <button onClick={()=>{ const url = new URL(window.location.href); url.searchParams.set('patientId', patientId); window.history.replaceState({},'',url); window.location.reload()}} className="bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm">Load Wallet</button>
      </div>
      <WalletDashboard patientId={patientId} />
    </div>
  )
}

export const Route = createFileRoute('/wallet' as any)({
  component: WalletPage,
})

export default WalletPage
