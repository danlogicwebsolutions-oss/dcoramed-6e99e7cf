// @ts-nocheck
import { useState } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { checkEligibility } from '@/lib/eligibility'

export default function EligibilityCheck({ hospitalId, patient, hmo, enrolleeId }: {
  hospitalId: string
  patient?: any
  hmo?: string
  enrolleeId?: string
}) {
  const [provider, setProvider] = useState(hmo || patient?.hmo || patient?.insurance_provider || 'NHIS')
  const [id, setId] = useState(enrolleeId || patient?.enrollee_id || patient?.nhis_number || patient?.insurance_number || '')
  const [result, setResult] = useState<any>(null)
  const [checking, setChecking] = useState(false)

  const HMOS = ['NHIS','AVON HMO','HYGEIA HMO','AXA MANSARD','LEADWAY HEALTH','TOTAL HEALTH TRUST (THT)','RELIANCE HMO','BASTION HEALTH','PHB HMO','REDCARE HMO']

  const onCheck = async () => {
    if (!id.trim()) return alert('Enter Enrollee ID first')
    if (!hospitalId) return alert('Hospital not loaded')
    setChecking(true)
    setResult(null)
    try {
      const res = await checkEligibility({
        provider,
        enrolleeId: id,
        hospitalId,
        patientId: patient?.id,
        dob: patient?.date_of_birth,
      })
      setResult(res)
    } catch (e: any) {
      setResult({ status: 'ERROR', message: e.message })
    } finally {
      setChecking(false)
    }
  }

  const color = result?.status === 'ELIGIBLE' ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
    : result?.status === 'NOT_ELIGIBLE' ? 'bg-rose-50 border-rose-300 text-rose-800'
    : result?.status === 'NOT_FOUND' ? 'bg-amber-50 border-amber-300 text-amber-800'
    : result ? 'bg-slate-50 border-slate-300 text-slate-700' : ''

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-sm text-slate-900">🛡️ HMO Eligibility Check</h3>
        {result?.status === 'ELIGIBLE' && <span className="bg-emerald-600 text-white text-[10px] font-bold px-2 py-1 rounded-full">✅ ELIGIBLE - CAN PROCEED</span>}
        {result?.status === 'NOT_ELIGIBLE' && <span className="bg-rose-600 text-white text-[10px] font-bold px-2 py-1 rounded-full">⛔ NOT ELIGIBLE</span>}
      </div>

      <div className="flex gap-2 flex-wrap">
        <select value={provider} onChange={e => setProvider(e.target.value)} className="border rounded-xl px-3 py-2 text-xs font-bold flex-1 min-w-[140px]">
          {HMOS.map(h => <option key={h} value={h}>{h}</option>)}
        </select>
        <input value={id} onChange={e => setId(e.target.value)} placeholder="Enrollee ID e.g. NHIS12345" className="border rounded-xl px-3 py-2 text-xs flex-1 min-w-[160px] uppercase" />
        <button onClick={onCheck} disabled={checking} className="bg-[#0056D2] hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-xs font-bold disabled:opacity-50">
          {checking ? 'Checking...' : 'Check Eligibility'}
        </button>
      </div>

      {result && (
        <div className={`border rounded-xl p-3 text-xs ${color}`}>
          <p className="font-extrabold">{result.status} — {result.provider} • {result.enrolleeId}</p>
          {result.enrolleeName && <p className="mt-1">Name: <b>{result.enrolleeName}</b></p>}
          {result.planName && <p>Plan: <b>{result.planName}</b></p>}
          {result.expiryDate && <p>Expiry: <b>{result.expiryDate}</b></p>}
          <p className="mt-1 opacity-80">{result.message}</p>
          {result.status === 'ELIGIBLE' && <p className="mt-2 font-bold">→ You can now treat this patient on HMO. Doctor can prescribe from tariff.</p>}
          {result.status === 'NOT_ELIGIBLE' && <p className="mt-2 font-bold">→ Do NOT treat on HMO. Ask patient to pay cash / private or contact HMO.</p>}
          {result.status === 'ERROR' && <p className="mt-1">Ask Super Admin to enable this portal in Super Admin → API Integrations.</p>}
        </div>
      )}

      {!result && <p className="text-[11px] text-slate-400">Enter the Enrollee ID on the patient's HMO card and press Check. This only checks eligibility — no claim yet.</p>}
    </div>
  )
}
