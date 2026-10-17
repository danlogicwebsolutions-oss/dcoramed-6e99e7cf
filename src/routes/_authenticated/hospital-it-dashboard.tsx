import { pageMeta } from '@/lib/page-meta'
import { createFileRoute, Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { Monitor, Users, FlaskConical, BedDouble, Activity, Pill, Database } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useHospital } from '@/hooks/use-hospital'
import { Button } from '@/components/ui/button'

function ITDashboard() {
  const {hospital} = useHospital()
  const hospitalId = hospital?.id
  const [stats, setStats] = useState({ staff: 0, lab: 0, radiology: 0, admissions: 0, devices: 0, roles:{} as any })
  useEffect(() => {
    if(!hospitalId) return
    ;(async () => {
      const [{count: staff},{count: lab},{count: radiology},{count: admissions},{count: devices}] = await Promise.all([
        supabase.from('hospital_staff').select('*', { count: 'exact', head: true }).eq('hospital_id',hospitalId),
        supabase.from('hospital_diagnostic_orders').select('*', { count: 'exact', head: true }).eq('hospital_id',hospitalId).eq('order_kind','lab'),
        supabase.from('hospital_diagnostic_orders').select('*', { count: 'exact', head: true }).eq('hospital_id',hospitalId).eq('order_kind','radiology'),
        supabase.from('hospital_admissions').select('*', { count: 'exact', head: true }).eq('hospital_id',hospitalId),
        supabase.from('hospital_devices').select('*', { count: 'exact', head: true }).eq('hospital_id',hospitalId),
      ])
      const {data:rolesData}=await supabase.from('hospital_staff').select('job_role').eq('hospital_id',hospitalId)
      const roles:any={}; rolesData?.forEach((r:any)=>{roles[r.job_role]=(roles[r.job_role]||0)+1})
      setStats({ staff: staff||0, lab: lab||0, radiology: radiology||0, admissions: admissions||0, devices: devices||0, roles })
    })()
  }, [hospitalId])
  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="bg-primary rounded-xl p-6 text-primary-foreground flex flex-wrap justify-between items-center gap-3">
        <div className="flex items-center gap-3"><Monitor className="h-8 w-8"/><div><h1 className="text-2xl font-bold">IT Dashboard — {hospital?.name}</h1><p className="text-sm text-primary-foreground/80">hospital_id: {hospitalId?.slice(0,8)}</p></div></div>
        <div className="flex gap-2"><Link to="/hospital-it"><Button size="sm" variant="secondary">IT & System</Button></Link><Link to="/hospital-admin"><Button size="sm" variant="outline" className="text-primary-foreground border-primary-foreground">Admin</Button></Link></div>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card><CardContent className="pt-4"><Users className="h-6 w-6 mb-2"/><div className="text-2xl font-bold">{stats.staff}</div><div className="text-sm text-muted-foreground">Staff</div><div className="mt-1 flex flex-wrap gap-1">{Object.entries(stats.roles).map(([k,v]:any)=><Badge key={k} variant="outline" className="text-[10px]">{k}:{v as any}</Badge>)}</div></CardContent></Card>
        <Card><CardContent className="pt-4"><FlaskConical className="h-6 w-6 mb-2"/><div className="text-2xl font-bold">{stats.lab}</div><div className="text-sm text-muted-foreground">Lab</div></CardContent></Card>
        <Card><CardContent className="pt-4"><Activity className="h-6 w-6 mb-2"/><div className="text-2xl font-bold">{stats.radiology}</div><div className="text-sm text-muted-foreground">Radiology</div></CardContent></Card>
        <Card><CardContent className="pt-4"><BedDouble className="h-6 w-6 mb-2"/><div className="text-2xl font-bold">{stats.admissions}</div><div className="text-sm text-muted-foreground">Admissions</div></CardContent></Card>
        <Card><CardContent className="pt-4"><Database className="h-6 w-6 mb-2"/><div className="text-2xl font-bold">{stats.devices}</div><div className="text-sm text-muted-foreground">Devices</div></CardContent></Card>
      </div>
    </div>
  )
}
export const Route = createFileRoute('/_authenticated/hospital-it-dashboard')({ head: () => pageMeta('Hospital IT Dashboard', 'Hospital staff, diagnostic orders, admissions and device monitoring.'), component: ITDashboard })
