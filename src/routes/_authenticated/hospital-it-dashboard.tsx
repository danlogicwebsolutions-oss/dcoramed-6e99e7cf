import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { Monitor, Users, Database, Shield } from 'lucide-react'

function ITDashboard() {
  const [stats, setStats] = useState({ staff: 0, lab: 0, radiology: 0 })
  useEffect(() => {
    (async () => {
      const { count: staff } = await supabase.from('hospital_staff').select('*', { count: 'exact', head: true })
      const { count: lab } = await supabase.from('lab_orders').select('*', { count: 'exact', head: true })
      const { count: radiology } = await supabase.from('radiology_orders').select('*', { count: 'exact', head: true })
      setStats({ staff: staff||0, lab: lab||0, radiology: radiology||0 })
    })()
  }, [])
  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="bg-slate-800 rounded-xl p-6 mb-6 text-white flex items-center gap-3">
        <Monitor className="h-8 w-8" />
        <div><h1 className="text-3xl font-bold">IT Dashboard</h1><p>VH/IT | System Monitoring</p></div>
      </div>
      <div className="grid grid-cols-3 gap-4">
        <div className="border rounded-xl p-4 bg-white"><Users className="h-6 w-6 mb-2" /><div className="text-2xl font-bold">{stats.staff}</div><div className="text-sm text-gray-500">Total Staff</div></div>
        <div className="border rounded-xl p-4 bg-white"><Database className="h-6 w-6 mb-2" /><div className="text-2xl font-bold">{stats.lab}</div><div className="text-sm text-gray-500">Lab Orders</div></div>
        <div className="border rounded-xl p-4 bg-white"><Shield className="h-6 w-6 mb-2" /><div className="text-2xl font-bold">{stats.radiology}</div><div className="text-sm text-gray-500">Radiology Scans</div></div>
      </div>
    </div>
  )
}
export const Route = createFileRoute('/_authenticated/hospital-it-dashboard')({ component: ITDashboard })
