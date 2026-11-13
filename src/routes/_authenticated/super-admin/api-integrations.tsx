// @ts-nocheck
import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { supabase } from '@/integrations/supabase/client'

export const Route = createFileRoute('/_authenticated/super-admin/api-integrations')({
  component: ApiIntegrationsPage,
})

function ApiIntegrationsPage() {
  const [rows, setRows] = useState<any[]>([])
  const [logs, setLogs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [testId, setTestId] = useState('')
  const [testProvider, setTestProvider] = useState('NHIS')
  const [testResult, setTestResult] = useState('')

  const load = async () => {
    const { data } = await supabase.from('api_integrations').select('*').order('provider')
    setRows(data || [])
    const { data: l } = await supabase.from('eligibility_checks').select('*').order('created_at', { ascending: false }).limit(50)
    setLogs(l || [])
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  const save = async (row: any) => {
    const { error } = await supabase.from('api_integrations').update({
      base_url: row.base_url, api_key: row.api_key, eligibility_endpoint: row.eligibility_endpoint,
      enabled: row.enabled, mode: row.mode, updated_at: new Date().toISOString()
    }).eq('id', row.id)
    if (error) alert(error.message); else alert(`Saved ${row.provider}`)
  }

  const testEligibility = async () => {
    if (!testId) return alert('Enter Enrollee ID to test')
    setTestResult('Checking...')
    // TEST MODE: Uses same mock logic as eligibility.ts - no real API needed yet
    // If Base URL is empty, mock: IDs ending in 0 = NOT eligible, others = ELIGIBLE
    const cleanId = testId.trim().toUpperCase()
    const isEligible = !cleanId.endsWith('0')
    const mock = isEligible
      ? { status: 'ELIGIBLE', provider: testProvider, enrolleeId: cleanId, enrolleeName: 'Test Enrollee (Mock)', planName: 'Standard Plan (Mock)', expiryDate: '2027-12-31', message: 'Eligible - TEST MODE' }
      : { status: 'NOT_ELIGIBLE', provider: testProvider, enrolleeId: cleanId, message: 'Not eligible - TEST MODE' }
    setTestResult(JSON.stringify(mock, null, 2))
  }

  if (loading) return <div className="p-6">Loading API integrations...</div>

  return (
    <div className="p-6 space-y-6 bg-[#f6f8fb] min-h-screen">
      <h1 className="text-2xl font-extrabold">🔌 Super Admin — HMO Portal APIs (Eligibility Only)</h1>
      <p className="text-sm text-slate-600">Enable a portal, paste its API URL + Key, set Test/Live. Hospitals will then be able to check eligibility. No claims yet.</p>

      <div className="bg-white rounded-2xl border p-5 space-y-4">
        <h2 className="font-bold">Test Eligibility (Super Admin)</h2>
        <div className="flex gap-2 flex-wrap">
          <select value={testProvider} onChange={e => setTestProvider(e.target.value)} className="border rounded px-3 py-2 text-sm">
            {rows.map(r => <option key={r.id} value={r.provider}>{r.provider}</option>)}
          </select>
          <input value={testId} onChange={e => setTestId(e.target.value)} placeholder="Enrollee ID e.g. NHIS12345" className="border rounded px-3 py-2 text-sm flex-1" />
          <button onClick={testEligibility} className="bg-blue-600 text-white px-4 py-2 rounded text-sm font-bold">Check Eligibility</button>
        </div>
        {testResult && <pre className="bg-slate-900 text-green-300 p-3 rounded text-xs overflow-auto">{testResult}</pre>}
      </div>

      <div className="bg-white rounded-2xl border overflow-auto">
        <table className="w-full text-xs">
          <thead><tr className="bg-slate-50 text-left"><th className="p-3">Portal</th><th className="p-3">Base URL</th><th className="p-3">API Key</th><th className="p-3">Endpoint</th><th className="p-3">Mode</th><th className="p-3">Enabled</th><th className="p-3"></th></tr></thead>
          <tbody>
            {rows.map(row => (
              <tr key={row.id} className="border-t">
                <td className="p-3 font-bold">{row.display_name}<br/><span className="text-[10px] text-slate-400">{row.provider}</span></td>
                <td className="p-3"><input className="border rounded px-2 py-1 w-48" value={row.base_url || ''} onChange={e => setRows(prev => prev.map(p => p.id === row.id ? { ...p, base_url: e.target.value } : p))} placeholder="https://api.hmo.com" /></td>
                <td className="p-3"><input type="password" className="border rounded px-2 py-1 w-32" value={row.api_key || ''} onChange={e => setRows(prev => prev.map(p => p.id === row.id ? { ...p, api_key: e.target.value } : p))} placeholder="••••••" /></td>
                <td className="p-3"><input className="border rounded px-2 py-1 w-32" value={row.eligibility_endpoint || ''} onChange={e => setRows(prev => prev.map(p => p.id === row.id ? { ...p, eligibility_endpoint: e.target.value } : p))} /></td>
                <td className="p-3"><select value={row.mode} onChange={e => setRows(prev => prev.map(p => p.id === row.id ? { ...p, mode: e.target.value } : p))} className="border rounded px-2 py-1"><option value="test">Test</option><option value="live">Live</option></select></td>
                <td className="p-3"><input type="checkbox" checked={row.enabled} onChange={e => setRows(prev => prev.map(p => p.id === row.id ? { ...p, enabled: e.target.checked } : p))} /></td>
                <td className="p-3"><button onClick={() => save(row)} className="bg-slate-900 text-white px-3 py-1 rounded text-xs font-bold">Save</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="bg-white rounded-2xl border p-5">
        <h2 className="font-bold mb-3">Recent Eligibility Checks (All Hospitals)</h2>
        {logs.length === 0 ? <p className="text-xs text-slate-400">No checks yet</p> : logs.map(l => (
          <div key={l.id} className="flex justify-between text-xs border-b py-2"><span>{l.provider} • {l.enrollee_id} • <b>{l.status}</b> • {l.enrollee_name || ''}</span><span className="text-slate-400">{new Date(l.created_at).toLocaleString()}</span></div>
        ))}
      </div>
    </div>
  )
}
