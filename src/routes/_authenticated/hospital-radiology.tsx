import { pageMeta } from "@/lib/page-meta";
import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { toast } from 'sonner'
import { ScanSearch } from 'lucide-react'

type Order = { id: string; patient_name: string; exam_type: string; body_part: string; clinical_notes: string; status: string; priority: string; created_at: string; hospital_id?: string }

function RadiologyPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [filter, setFilter] = useState('all')
  const [selected, setSelected] = useState<Order | null>(null)
  const [findings, setFindings] = useState('')
  const [impression, setImpression] = useState('')
  const [recommendation, setRecommendation] = useState('')
  const [loading, setLoading] = useState(true)
  const [staffCode, setStaffCode] = useState('')

  useEffect(() => { load() }, [])

  async function load() {
    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      const { data: me } = await supabase.from('hospital_staff').select('staff_code').eq('email', user.email ?? '').maybeSingle()
      if (me) setStaffCode(me.staff_code ?? '')
    }
    const { data } = await supabase.from('radiology_orders').select('*').order('created_at', { ascending: false })
    setOrders((data as any) || [])
    setLoading(false)
  }

  async function updateStatus(id: string, status: string) {
    await supabase.from('radiology_orders').update({ status }).eq('id', id)
    load()
    toast.success(`Status updated to ${status}`)
  }

  async function submitResult() {
    if (!selected || !findings) return toast.error('Enter findings')
    const { data: { user } } = await supabase.auth.getUser()
    const { data: me } = await supabase.from('hospital_staff').select('id, hospital_id').eq('email', user?.email ?? '').maybeSingle()
    await supabase.from('radiology_results').insert({ order_id: selected.id, hospital_id: (me as any)?.hospital_id, findings, impression, recommendation, reported_by: (me as any)?.id } as any)
    await supabase.from('radiology_orders').update({ status: 'completed' }).eq('id', selected.id)
    setSelected(null); setFindings(''); setImpression(''); setRecommendation(''); load()
    toast.success('Result saved - VH/RAD')
  }

  const filtered = filter === 'all' ? orders : orders.filter(o => o.status === filter)

  if (loading) return <div className="p-8">Loading Radiology {staffCode}</div>

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="bg-purple-600 rounded-xl p-6 mb-6 text-white">
        <div className="flex items-center gap-3">
          <ScanSearch className="h-8 w-8" />
          <div>
            <h1 className="text-3xl font-bold">Radiology (Scan) Department</h1>
            <p className="text-white/90 mt-1">Staff: {staffCode} | VH/RAD | Separate from Lab</p>
          </div>
        </div>
      </div>
      
      <div className="flex justify-between items-center mb-6">
        <div className="flex gap-2">
          <button onClick={() => setFilter('all')} className={filter==='all' ? 'bg-purple-600 text-white px-4 py-2 rounded-full' : 'bg-gray-100 px-4 py-2 rounded-full'}>All</button>
          <button onClick={() => setFilter('pending')} className={filter==='pending' ? 'bg-purple-600 text-white px-4 py-2 rounded-full' : 'bg-gray-100 px-4 py-2 rounded-full'}>Pending</button>
          <button onClick={() => setFilter('in_progress')} className={filter==='in_progress' ? 'bg-purple-600 text-white px-4 py-2 rounded-full' : 'bg-gray-100 px-4 py-2 rounded-full'}>In Progress</button>
          <button onClick={() => setFilter('completed')} className={filter==='completed' ? 'bg-purple-600 text-white px-4 py-2 rounded-full' : 'bg-gray-100 px-4 py-2 rounded-full'}>Completed</button>
        </div>
        <div className="bg-purple-50 border border-purple-200 rounded-lg px-4 py-2">
          <span className="text-purple-700 font-semibold">Total Scans: {filtered.length}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-3">
          {filtered.map(o => (
            <div key={o.id} className="border rounded-xl p-4 bg-white">
              <div className="flex justify-between">
                <div>
                  <div className="font-bold text-lg">{o.patient_name || 'Unknown'} - {o.exam_type}</div>
                  <div className="text-sm text-gray-600 mt-1">{o.body_part} | Priority: {o.priority}</div>
                  <div className="text-sm mt-2 p-2 bg-gray-50 rounded">{o.clinical_notes || 'No clinical notes'}</div>
                </div>
                <div className="flex flex-col gap-2">
                  <span className={`text-xs px-2 py-1 rounded-full text-center font-medium ${o.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : o.status === 'in_progress' ? 'bg-blue-100 text-blue-800' : o.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>{o.status}</span>
                  {o.status === 'pending' && <button onClick={() => updateStatus(o.id, 'in_progress')} className="text-xs bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700">Start</button>}
                  {o.status === 'in_progress' && <button onClick={() => setSelected(o)} className="text-xs bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700">Report</button>}
                </div>
              </div>
            </div>
          ))}
          {filtered.length === 0 && <div className="text-center py-12 text-gray-400 bg-gray-50 rounded-xl border-2 border-dashed">No scans to display</div>}
        </div>

        <div className="border rounded-xl p-4 bg-white h-fit shadow-sm">
          {selected ? (
            <div>
              <h3 className="font-bold mb-4 text-lg">Report {selected.exam_type}</h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Findings <span className="text-red-500">*</span></label>
                  <textarea value={findings} onChange={e => setFindings(e.target.value)} className="w-full border rounded p-3 text-sm h-28 focus:ring-2 focus:ring-purple-500 focus:border-transparent" placeholder="Enter findings..." />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Impression</label>
                  <textarea value={impression} onChange={e => setImpression(e.target.value)} className="w-full border rounded p-3 text-sm h-20 focus:ring-2 focus:ring-purple-500 focus:border-transparent" placeholder="Enter impression..." />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Recommendation</label>
                  <textarea value={recommendation} onChange={e => setRecommendation(e.target.value)} className="w-full border rounded p-3 text-sm h-20 focus:ring-2 focus:ring-purple-500 focus:border-transparent" placeholder="Enter recommendation..." />
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button onClick={submitResult} className="flex-1 bg-purple-600 text-white py-3 rounded-lg font-medium hover:bg-purple-700 transition-colors">Save Result</button>
                <button onClick={() => setSelected(null)} className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-300 transition-colors">Cancel</button>
              </div>
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <ScanSearch className="h-12 w-12 mx-auto mb-3 text-gray-300" />
              <p className="text-lg font-medium">Select a scan to report</p>
              <p className="text-sm mt-1">Separate from Lab - XRay, Ultrasound, CT, MRI</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export const Route = createFileRoute('/_authenticated/hospital-radiology')({
  head: () => pageMeta("Hospital Radiology", "Manage D-Coramed hospital scan requests and radiology reports."),
  component: RadiologyPage,
})
