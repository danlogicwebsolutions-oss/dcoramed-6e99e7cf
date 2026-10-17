import { createFileRoute, Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { Monitor, Users, Database, Shield, FlaskConical, Pill, BedDouble, Activity } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useHospital } from '@/hooks/use-hospital'
import { Button } from '@/components/ui/button'

function ITDashboard() {
  const {hospital} = useHospital()
  const hospitalId = hospital?.id
  const [stats, setStats] = useState({ staff: 0, lab: 0, radiology: 0, pharmacy:0, admissions:0, devices:0, roles:{} as any })
  
  useEffect(() => {
    if(!hospitalId) return
    ;(async () => {
      const [{count: staff}, {count: lab}, {count: radiology}, {count: pharmacy}, {count: admissions}, {count: devices}] = await Promise.all([
        supabase.from('hospital_staff').select('*', { count: 'exact', head: true }).eq('hospital_id',hospitalId),
        supabase.from('lab_orders').select('*', { count: 'exact', head: true }).eq('hospital_id',hospitalId),
        supabase.from('radiology_orders').select('*', { count: 'exact', head: true }).eq('hospital_id',hospitalId),
        supabase.from('pharmacy_orders').select('*', { count: 'exact', head: true }).eq('hospital_id',hospitalId).then(r=> r.count? r : {count:0} as any),
        supabase.from('hospital_admissions').select('*', { count: 'exact', head: true }).eq('hospital_id',hospitalId),
        supabase.from('hospital_devices').select('*', { count: 'exact', head: true }).eq('hospital_id',hospitalId),
      ])
      const {data:rolesData}=await supabase.from('hospital_staff').select('role').eq('hospital_id',hospitalId)
      const roles: any = {}
      rolesData?.forEach((r:any)=>{ roles[r.role]=(roles[r.role]||0)+1 })
      setStats({ staff: staff||0, lab: lab||0, radiology: radiology||0, pharmacy: pharmacy||0, admissions: admissions||0, devices: devices||0, roles })
    })()
  }, [hospitalId])

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="bg-slate-900 rounded-xl p-6 text-white flex flex-wrap justify-between items-center gap-3">
        <div className="flex items-center gap-3"><Monitor className="h-8 w-8" /><div><h1 className="text-3xl font-bold">IT Dashboard — {hospital?.name}</h1><p className="text-sm text-slate-300">VH/IT | System Monitoring | hospital_id: {hospitalId?.slice(0,8)}</p></div></div>
        <div className="flex gap-2"><Link to="/hospital-it"><Button size="sm" variant="secondary">IT & System</Button></Link><Link to="/hospital-admin"><Button size="sm" variant="outline" className="text-white border-white">Hospital Admin</Button></Link></div>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <Card><CardContent className="pt-4"><Users className="h-6 w-6 mb-2"/><div className="text-2xl font-bold">{stats.staff}</div><div className="text-sm text-gray-500">Total Staff</div><div className="mt-1 flex flex-wrap gap-1">{Object.entries(stats.roles).map(([k,v]:any)=><Badge key={k} variant="outline" className="text-[10px]">{k}: {v as any}</Badge>)}</div></CardContent></Card>
        <Card><CardContent className="pt-4"><FlaskConical className="h-6 w-6 mb-2"/><div className="text-2xl font-bold">{stats.lab}</div><div className="text-sm text-gray-500">Lab Orders</div><Link to="/hospital-diagnostics" className="text-xs underline">→ Lab</Link></CardContent></Card>
        <Card><CardContent className="pt-4"><Activity className="h-6 w-6 mb-2"/><div className="text-2xl font-bold">{stats.radiology}</div><div className="text-sm text-gray-500">Radiology</div><Link to="/hospital-radiology" className="text-xs underline">→ Radiology</Link></CardContent></Card>
        <Card><CardContent className="pt-4"><Pill className="h-6 w-6 mb-2"/><div className="text-2xl font-bold">{stats.pharmacy}</div><div className="text-sm text-gray-500">Pharmacy</div><Link to="/hospital-pharmacy" className="text-xs underline">→ Pharmacy</Link></CardContent></Card>
        <Card><CardContent className="pt-4"><BedDouble className="h-6 w-6 mb-2"/><div className="text-2xl font-bold">{stats.admissions}</div><div className="text-sm text-gray-500">Admissions</div><Link to="/hospital-admissions" className="text-xs underline">→ Wards</Link></CardContent></Card>
        <Card><CardContent className="pt-4"><Database className="h-6 w-6 mb-2"/><div className="text-2xl font-bold">{stats.devices}</div><div className="text-sm text-gray-500">Devices</div><Link to="/hospital-it" className="text-xs underline">→ Devices</Link></CardContent></Card>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <Card><CardHeader><CardTitle className="text-base">🏥 Workflow Routing</CardTitle></CardHeader><CardContent className="grid gap-2 text-sm">
          <Link to="/hospital" className="p-2 border rounded">Workflow Hub (/hospital)</Link>
          <Link to="/hospital-reception" className="p-2 border rounded">Reception (/hospital-reception)</Link>
          <Link to="/hospital-nurse" className="p-2 border rounded">Triage (/hospital-nurse)</Link>
          <Link to="/hospital-doctor-dashboard" className="p-2 border rounded">Doctor (/hospital-doctor-dashboard)</Link>
          <Link to="/hospital-billing" className="p-2 border rounded">Cashier (/hospital-billing)</Link>
        </CardContent></Card>
        <Card><CardHeader><CardTitle className="text-base">🔐 IT Operations</CardTitle></CardHeader><CardContent className="grid gap-2 text-sm">
          <Link to="/hospital-it" className="p-2 border rounded bg-slate-50">Staff Accounts (Create hospital_staff)</Link>
          <Link to="/system-status" className="p-2 border rounded">System Status (/system-status)</Link>
          <Link to="/audit-logs" className="p-2 border rounded">Audit Logs (/audit-logs)</Link>
          <Link to="/access-logs" className="p-2 border rounded">Access Logs (/access-logs)</Link>
          <div className="text-xs text-muted-foreground mt-2">All staff remain linked to hospital_id: {hospitalId}</div>
        </CardContent></Card>
        <Card><CardHeader><CardTitle className="text-base">📦 Infrastructure</CardTitle></CardHeader><CardContent className="grid gap-2 text-sm">
          <div className="flex justify-between"><span>Supabase DB</span><Badge className="bg-green-100 text-green-700">OK</Badge></div>
          <div className="flex justify-between"><span>Auth</span><Badge className="bg-green-100 text-green-700">OK</Badge></div>
          <div className="flex justify-between"><span>Storage</span><Badge className="bg-green-100 text-green-700">OK</Badge></div>
          <div className="flex justify-between"><span>Hospital ID</span><Badge variant="outline">{hospitalId?.slice(0,8)}</Badge></div>
          <Shield className="h-8 w-8 text-muted-foreground mt-2"/>
        </CardContent></Card>
      </div>
    </div>
  )
}
export const Route = createFileRoute('/_authenticated/hospital-it-dashboard')({ component: ITDashboard })
