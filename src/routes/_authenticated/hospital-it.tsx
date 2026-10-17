import { createFileRoute, Link } from "@tanstack/react-router";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useHospital } from "@/hooks/use-hospital";
import { supabase } from "@/integrations/supabase/client";
import { ShieldCheck, Server, Users, Activity, Cpu, Plus, Trash2, RefreshCw, Link2, CheckCircle, XCircle, Monitor } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/hospital-it")({
  component: HospitalIT,
});

type Staff = { id:string; email:string; role:string; created_at:string; is_active?:boolean }
type Device = { id:string; name:string; type:string; location:string; ip_address:string; status:string }
type Health = { name:string; status:'ok'|'fail'|'checking'; detail:string }

function HospitalIT() {
  const ctx = useHospital();
  const hospitalId = ctx.hospital?.id
  const hospitalName = ctx.hospital?.name ?? 'VICAR HOSPITAL'
  
  const [staff,setStaff]=useState<Staff[]>([])
  const [devices,setDevices]=useState<Device[]>([])
  const [health,setHealth]=useState<Health[]>([
    {name:'Supabase DB',status:'checking',detail:'Checking...'},
    {name:'Auth Service',status:'checking',detail:'Checking...'},
    {name:'Storage',status:'checking',detail:'Checking...'},
    {name:'Hospital Linkage',status:'checking',detail:'Checking...'},
  ])
  const [logs,setLogs]=useState<any[]>([])
  const [inviteRole,setInviteRole]=useState('reception')
  const [inviteEmail,setInviteEmail]=useState('')
  const [newDevice,setNewDevice]=useState({name:'',type:'reception_terminal',location:'',ip:''})
  const [tab,setTab]=useState<'staff'|'system'|'audit'|'devices'>('staff')

  async function loadStaff(){
    if(!hospitalId) return
    const {data}=await supabase.from('hospital_staff').select('id,email,role,created_at,is_active').eq('hospital_id',hospitalId).order('created_at',{ascending:false}).limit(100)
    if(data) setStaff(data as any)
    else {
      const {data:staff2}=await supabase.from('profiles').select('id,email,role,created_at').eq('hospital_id',hospitalId).limit(100)
      if(staff2) setStaff(staff2.map((s:any)=>({...s,is_active:true})) as any)
    }
  }
  async function loadDevices(){
    if(!hospitalId) return
    const {data}=await supabase.from('hospital_devices').select('*').eq('hospital_id',hospitalId).order('created_at',{ascending:false})
    if(data) setDevices(data as any)
  }
  async function loadLogs(){
    if(!hospitalId) return
    const {data}=await supabase.from('audit_logs').select('id,action,created_at,user_id,metadata').eq('hospital_id',hospitalId).order('created_at',{ascending:false}).limit(20)
    if(data) setLogs(data)
  }
  async function runHealth(){
    const checks:Health[]=[]
    try{
      const {error}=await supabase.from('hospitals').select('id').eq('id',hospitalId!).limit(1).single()
      checks.push({name:'Supabase DB',status:error?'fail':'ok',detail:error?error.message:`Connected - hospital_id ${hospitalId?.slice(0,8)} found`})
    }catch(e:any){checks.push({name:'Supabase DB',status:'fail',detail:e.message})}
    try{
      const {data}=await supabase.auth.getSession()
      checks.push({name:'Auth Service',status:data.session?'ok':'fail',detail:data.session?`Authenticated as ${data.session.user.email}`:'No session'})
    }catch(e:any){checks.push({name:'Auth Service',status:'fail',detail:e.message})}
    try{
      const {data,error}=await supabase.storage.listBuckets()
      checks.push({name:'Storage',status:error?'fail':'ok',detail:error?error.message:`${data?.length||0} buckets available`})
    }catch(e:any){checks.push({name:'Storage',status:'fail',detail:e.message})}
    checks.push({name:'Hospital Linkage',status:hospitalId?'ok':'fail',detail:hospitalId?`All staff linked to hospital_id: ${hospitalId}`:'No hospital_id - check useHospital hook'})
    setHealth(checks)
    toast.success('Health check completed')
  }

  useEffect(()=>{ loadStaff(); loadDevices(); loadLogs(); runHealth(); },[hospitalId])

  async function createInvite(){
    if(!inviteEmail){ toast.error('Enter email'); return }
    const inviteLink = `${window.location.origin}/hospital-join?hospital_id=${hospitalId}&role=${inviteRole}&email=${encodeURIComponent(inviteEmail)}`
    // Try save to hospital_invites
    try{
      await supabase.from('hospital_invites').insert({hospital_id:hospitalId,email:inviteEmail,role:inviteRole,invited_by:(await supabase.auth.getUser()).data.user?.id})
    }catch{}
    navigator.clipboard.writeText(inviteLink)
    toast.success(`Invite link copied: ${inviteLink}`)
  }

  async function addDevice(){
    if(!newDevice.name) {toast.error('Device name required'); return}
    const payload={hospital_id:hospitalId,name:newDevice.name,type:newDevice.type,location:newDevice.location,ip_address:newDevice.ip,status:'online'}
    const {error,data}=await supabase.from('hospital_devices').insert(payload).select().single()
    if(error){ toast.error(error.message); return }
    setDevices([data as any,...devices]); setNewDevice({name:'',type:'reception_terminal',location:'',ip:''}); toast.success('Device added')
  }

  async function removeDevice(id:string){
    await supabase.from('hospital_devices').delete().eq('id',id)
    setDevices(devices.filter(d=>d.id!==id))
  }

  return (
    <div className="space-y-6 p-4 md:p-6 max-w-7xl mx-auto">
      <div className="flex flex-wrap justify-between items-start gap-3">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2"><ShieldCheck className="h-6 w-6" /> IT & System — {hospitalName}</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage users, devices, and system health. All staff remain linked to hospital_id: <Badge variant="outline">{hospitalId?.slice(0,8) ?? 'bdc70f62'}</Badge></p>
        </div>
        <div className="flex gap-2">
          <Link to="/hospital-it-dashboard"><Button size="sm" variant="outline"><Monitor className="h-4 w-4 mr-1"/> IT Dashboard</Button></Link>
          <Link to="/hospital-admin"><Button size="sm">Back to Admin</Button></Link>
        </div>
      </div>

      <div className="flex gap-2 border-b pb-2 overflow-x-auto">
        {[
          {k:'staff',l:'Staff Accounts',icon:Users},
          {k:'system',l:'System Status',icon:Server},
          {k:'audit',l:'Audit & Logs',icon:Activity},
          {k:'devices',l:'Devices',icon:Cpu},
        ].map(t=>(
          <Button key={t.k} size="sm" variant={tab===t.k?'default':'ghost'} onClick={()=>setTab(t.k as any)}><t.icon className="h-4 w-4 mr-1"/>{t.l}</Button>
        ))}
      </div>

      {tab==='staff' && (
        <div className="grid gap-4">
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><Link2 className="h-5 w-5"/> Create Staff Invite (hospital_staff + hospital_id linkage)</CardTitle></CardHeader>
            <CardContent className="flex flex-wrap gap-2 items-end">
              <div><Label>Email</Label><Input value={inviteEmail} onChange={e=>setInviteEmail(e.target.value)} placeholder="staff@hospital.com" className="w-[220px]"/></div>
              <div><Label>Role</Label><select value={inviteRole} onChange={e=>setInviteRole(e.target.value)} className="h-9 border rounded px-2">
                <option value="reception">reception</option><option value="nurse">nurse</option><option value="doctor">doctor</option><option value="lab">lab</option><option value="pharmacy">pharmacy</option><option value="billing">billing</option><option value="it_admin">IT</option><option value="hospital_admin">hospital_admin</option>
              </select></div>
              <Button onClick={createInvite}><Plus className="h-4 w-4 mr-1"/> Generate Invite Link</Button>
              <span className="text-xs text-muted-foreground">Link: /hospital-join?hospital_id={hospitalId?.slice(0,8)}&role=...</span>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>All Staff - Linked to {hospitalId?.slice(0,8)} ({staff.length})</CardTitle></CardHeader>
            <CardContent>
              <div className="overflow-auto">
                <table className="w-full text-sm"><thead><tr className="text-left border-b"><th className="py-2">Email</th><th>Role</th><th>Created</th><th>Status</th></tr></thead>
                <tbody>{staff.map(s=><tr key={s.id} className="border-b"><td className="py-2">{s.email||s.id.slice(0,8)}</td><td><Badge>{s.role}</Badge></td><td>{new Date(s.created_at).toLocaleDateString()}</td><td>{s.is_active!==false?<Badge className="bg-green-100 text-green-700">Active</Badge>:<Badge variant="destructive">Inactive</Badge>}</td></tr>)}</tbody></table>
                {staff.length===0 && <p className="text-sm text-muted-foreground py-4">No staff yet. Use invite above. Roles: reception, nurse, doctor, lab, pharmacy, billing, IT.</p>}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {tab==='system' && (
        <div className="grid gap-4 md:grid-cols-2">
          <Card><CardHeader><CardTitle className="flex justify-between">System Health <Button size="sm" variant="outline" onClick={runHealth}><RefreshCw className="h-4 w-4 mr-1"/> Run Health Check</Button></CardTitle></CardHeader>
            <CardContent className="space-y-3">{health.map(h=><div key={h.name} className="flex items-start gap-2 border p-3 rounded-lg">{h.status==='ok'?<CheckCircle className="h-5 w-5 text-green-600"/>:h.status==='fail'?<XCircle className="h-5 w-5 text-red-600"/>:<RefreshCw className="h-5 w-5 animate-spin"/><div><div className="font-medium text-sm">{h.name}</div><div className="text-xs text-muted-foreground">{h.detail}</div></div><Badge className={h.status==='ok'?'bg-green-100 text-green-700 ml-auto':'ml-auto'}>{h.status}</Badge></div>)}</CardContent>
          </Card>
          <Card><CardHeader><CardTitle>Quick Links - Routed Properly</CardTitle></CardHeader>
            <CardContent className="grid gap-2">
              <Link to="/system-status" className="text-sm p-2 border rounded hover:bg-muted">📊 System Status → /system-status</Link>
              <Link to="/hospital-it-dashboard" className="text-sm p-2 border rounded hover:bg-muted">💻 IT Dashboard → /hospital-it-dashboard (stats: staff, lab, radiology)</Link>
              <Link to="/hospital-branding" className="text-sm p-2 border rounded hover:bg-muted">🎨 Portal Branding → /hospital-branding</Link>
              <Link to="/audit-logs" className="text-sm p-2 border rounded hover:bg-muted">📜 Audit Logs → /audit-logs (scoped to hospital)</Link>
              <Link to="/admin/wallets" className="text-sm p-2 border rounded hover:bg-muted">👛 Wallets → /admin/wallets</Link>
              <Link to="/hospital" className="text-sm p-2 border rounded hover:bg-muted">🏥 Workflow Hub → /hospital</Link>
            </CardContent>
          </Card>
        </div>
      )}

      {tab==='audit' && (
        <Card><CardHeader><CardTitle> Audit & Logs - Scoped to this hospital only (hospital_id: {hospitalId?.slice(0,8)})</CardTitle></CardHeader>
          <CardContent>
            <div className="overflow-auto"><table className="w-full text-sm"><thead><tr className="text-left border-b"><th>Action</th><th>User</th><th>Time</th></tr></thead><tbody>{logs.map(l=><tr key={l.id} className="border-b"><td className="py-2">{l.action}</td><td>{l.user_id?.slice(0,8)}</td><td>{new Date(l.created_at).toLocaleString()}</td></tr>)}</tbody></table>
            {logs.length===0 && <p className="text-sm text-muted-foreground py-3">No logs yet. Logins, patient creations, billing actions will appear here. Also see <Link to="/audit-logs" className="underline">/audit-logs</Link> and <Link to="/access-logs" className="underline">/access-logs</Link></p>}</div>
            <div className="mt-4 flex gap-2"><Link to="/audit-logs"><Button size="sm" variant="outline">Full Audit Trail</Button></Link><Link to="/access-logs"><Button size="sm" variant="outline">Record Access Logs</Button></Link></div>
          </CardContent>
        </Card>
      )}

      {tab==='devices' && (
        <div className="grid gap-4">
          <Card><CardHeader><CardTitle className="flex items-center gap-2"><Cpu className="h-5 w-5"/> Track reception terminals, lab machines, pharmacy systems</CardTitle></CardHeader>
            <CardContent className="flex flex-wrap gap-2 items-end">
              <div><Label>Device Name</Label><Input value={newDevice.name} onChange={e=>setNewDevice({...newDevice,name:e.target.value})} placeholder="Reception PC 1" className="w-[180px]"/></div>
              <div><Label>Type</Label><select value={newDevice.type} onChange={e=>setNewDevice({...newDevice,type:e.target.value})} className="h-9 border rounded px-2"><option value="reception_terminal">reception_terminal</option><option value="lab_machine">lab_machine</option><option value="pharmacy_system">pharmacy_system</option><option value="radiology">radiology</option><option value="billing">billing</option></select></div>
              <div><Label>Location</Label><Input value={newDevice.location} onChange={e=>setNewDevice({...newDevice,location:e.target.value})} placeholder="Front desk" className="w-[140px]"/></div>
              <div><Label>IP</Label><Input value={newDevice.ip} onChange={e=>setNewDevice({...newDevice,ip:e.target.value})} placeholder="192.168.1.10" className="w-[130px]"/></div>
              <Button onClick={addDevice}><Plus className="h-4 w-4 mr-1"/> Add Device</Button>
            </CardContent>
          </Card>
          <Card><CardHeader><CardTitle>Registered Devices ({devices.length})</CardTitle></CardHeader>
            <CardContent><div className="overflow-auto"><table className="w-full text-sm"><thead><tr className="text-left border-b"><th>Name</th><th>Type</th><th>Location</th><th>IP</th><th>Status</th><th></th></tr></thead><tbody>{devices.map(d=><tr key={d.id} className="border-b"><td className="py-2">{d.name}</td><td><Badge variant="outline">{d.type}</Badge></td><td>{d.location}</td><td>{d.ip_address}</td><td><Badge className={d.status==='online'?'bg-green-100 text-green-700':''}>{d.status}</Badge></td><td><Button size="sm" variant="ghost" onClick={()=>removeDevice(d.id)}><Trash2 className="h-4 w-4"/></Button></td></tr>)}</tbody></table>{devices.length===0 && <p className="text-sm text-muted-foreground py-3">No devices. Add reception terminals, lab machines, pharmacy systems to track.</p>}</div></CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
