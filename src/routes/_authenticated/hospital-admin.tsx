// @ts-nocheck
import { createFileRoute, Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { STAFF_ROLES } from '@/config/hospitalRoles'

function genPass(){ const L='ABCDEFGHIJKLMNOPQRSTUVWXYZ'; let p=''; for(let i=0;i<6;i++) p+=L[Math.floor(Math.random()*26)]; return p }

function HospitalAdminPage(){
  const [tab,setTab]=useState('hospital')
  const [hospital,setHospital]=useState<any>({})
  const [staff,setStaff]=useState<any[]>([])
  const [wallets,setWallets]=useState<any[]>([])
  const [stats,setStats]=useState<any>({})
  const [form,setForm]=useState({name:'',email:'',role:'receptionist'})
  const [lastInvite,setLastInvite]=useState<any>(null)
  const [loading,setLoading]=useState(true)

  useEffect(()=>{(async()=>{
    setLoading(true)
    const {data:{user}} = await supabase.auth.getUser()
    let hid=''
    const {data:my} = await (supabase as any).from('hospital_staff').select('hospital_id').eq('email', user?.email||'').maybeSingle()
    if(my?.hospital_id) hid=my.hospital_id
    const q = hid ? (supabase as any).from('hospitals').select('*').eq('id',hid).single() : (supabase as any).from('hospitals').select('*').limit(1).single()
    const {data:h} = await q
    if(h){ setHospital(h); hid=h.id }
    const {data:s} = await (supabase as any).from('hospital_staff').select('*').eq('hospital_id',hid).order('created_at',{ascending:false})
    setStaff(s||[]);
    try {
      const {data:w} = await (supabase as any).from('hospital_wallet_dashboard').select('*').order('balance',{ascending:false}).limit(20)
      const {data:st} = await supabase.rpc('get_hospital_wallet_stats')
      setWallets(w||[]); setStats(st||{})
    } catch {}
    setLoading(false)
  })()},[])

  const deleteStaff = async (id: string, email: string) => {
    if(!confirm(`Delete ${email}?`)) return;
    await supabase.from('user_roles').delete().eq('user_id', id);
    await supabase.from('hospital_staff').delete().eq('id', id).or(`user_id.eq.${id},email.eq.${email}`);
    await supabase.from('hospital_staff').delete().eq('email', email);
    setStaff(prev=>prev.filter((s:any)=>s.id!==id && s.email!==email));
  }

  const copyInvite=()=>{
    if(!lastInvite) return
    const text=`Hello ${lastInvite.name},\nInvite to ${hospital.name}\nEmail: ${lastInvite.email}\nPassword: ${lastInvite.password}\nRole: ${lastInvite.role}\nLink: ${lastInvite.link}`
    navigator.clipboard.writeText(text)
    alert('✅ Copied')
  }

  const addStaff=async()=>{
    if(!form.email) return alert('Email required')
    const {data:exists} = await (supabase as any).from('hospital_staff').select('id').ilike('email', form.email.trim()).limit(1)
    if(exists?.length) return alert(`❌ ${form.email} already exists.`)
    const password=genPass()
    const inviteLink=`${window.location.origin}/auth?email=${encodeURIComponent(form.email)}&invite=true`
    const {data:authData, error:authErr} = await supabase.auth.signUp({
      email:form.email, password,
      options:{data:{full_name:form.name, hospital_id:hospital.id, role:form.role}, emailRedirectTo: inviteLink}
    })
    if(authErr && !authErr.message.includes('already registered')){ alert(authErr.message); return }
    const {error}=await (supabase as any).from('hospital_staff').insert({
      full_name:form.name,email:form.email,job_role:form.role,hospital_id:hospital.id, user_id: authData?.user?.id || null
    })
    if(error) alert(error.message)
    else {
      setLastInvite({email:form.email,password,role:form.role,name:form.name,link:inviteLink})
      setForm({name:'',email:'',role:'receptionist'})
      const {data:s} = await (supabase as any).from('hospital_staff').select('*').eq('hospital_id',hospital.id).order('created_at',{ascending:false})
      setStaff(s||[])
    }
  }

  if(loading) return <div>Loading...</div>
  return (
    <div style={{padding:16,background:'#FEF9EC',minHeight:'100vh'}}>
      <h1 style={{fontSize:24,fontWeight:900,color:'#0D5C5B'}}>🏥 Hospital Admin - FULL ACCESS + Invite</h1>
      {lastInvite && <div style={{background:'#DCFCE7',border:'2px solid #16A34A',padding:12,borderRadius:12,marginBottom:12}}><b>✅ INVITATION:</b> {lastInvite.name} | {lastInvite.email} | <b>{lastInvite.password}</b> | {lastInvite.role}<br/><button onClick={copyInvite} style={{background:'#16A34A',color:'white',padding:'6px 10px',borderRadius:6,marginTop:6}}>Copy</button></div>}
      <div style={{display:'flex',gap:8,margin:'12px 0'}}>
        <button onClick={()=>setTab('hospital')} style={{padding:'8px 14px',borderRadius:8,background:tab==='hospital'?'#0D5C5B':'white',color:tab==='hospital'?'white':'#0D5C5B',border:'1px solid #0D5C5B',fontWeight:700}}>Hospital</button>
        <button onClick={()=>setTab('staff')} style={{padding:'8px 14px',borderRadius:8,background:tab==='staff'?'#0D5C5B':'white',color:tab==='staff'?'white':'#0D5C5B',border:'1px solid #0D5C5B',fontWeight:700}}>Staff + Invite</button>
      </div>

      {tab==='hospital' && (
        <div style={{display:'flex',flexDirection:'column',gap:16}}>
          <div style={{background:'white',padding:16,borderRadius:12,display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:12}}>
            <div style={{background:'#F0FDFA',padding:12,borderRadius:8,textAlign:'center'}}><div style={{fontSize:11}}>Patients</div><div style={{fontSize:22,fontWeight:900}}>{stats.total_patients||0}</div></div>
            <div style={{background:'#ECFDF5',padding:12,borderRadius:8,textAlign:'center'}}><div style={{fontSize:11}}>Wallet Bal</div><div style={{fontSize:18,fontWeight:900}}>₦{Number(stats.total_balance||0).toLocaleString()}</div></div>
            <div style={{background:'#FEF3C7',padding:12,borderRadius:8,textAlign:'center'}}><div style={{fontSize:11}}>Staff</div><div style={{fontSize:22,fontWeight:900}}>{staff.length}</div></div>
            <div style={{background:'#DBEAFE',padding:12,borderRadius:8,textAlign:'center'}}><div style={{fontSize:11}}>Txns</div><div style={{fontSize:22,fontWeight:900}}>{stats.total_transactions||0}</div></div>
          </div>

          <div style={{background:'white',padding:16,borderRadius:12}}>
            <h3 style={{fontWeight:800,marginBottom:12}}>📋 Hospital Duties - All Hidden Pages Now Visible (Wired to Real Routes)</h3>
            <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill, minmax(220px, 1fr))',gap:12}}>

              <Link to="/workflow-guide" style={{background:'#F9FAFB',border:'1px solid #E5E7EB',padding:12,borderRadius:8,textDecoration:'none',color:'#111'}}><b>🔄 Workflow Hub</b><br/><span style={{fontSize:11}}>src/routes/workflow-guide.tsx</span></Link>
              
              <Link to="/admin" style={{background:'#F9FAFB',border:'1px solid #E5E7EB',padding:12,borderRadius:8,textDecoration:'none',color:'#111'}}><b>⚙️ Administration</b><br/><span style={{fontSize:11}}>admin.tsx + admin-hospitals</span></Link>
              
              <Link to="/hospital-reception" style={{background:'#F9FAFB',border:'1px solid #E5E7EB',padding:12,borderRadius:8,textDecoration:'none',color:'#111'}}><b>🧾 Reception & Billing</b><br/><span style={{fontSize:11}}>hospital-reception + billing</span></Link>
              
              <Link to="/hospital-nurse" style={{background:'#F9FAFB',border:'1px solid #E5E7EB',padding:12,borderRadius:8,textDecoration:'none',color:'#111'}}><b>🩺 Triage / Vitals</b><br/><span style={{fontSize:11}}>hospital-nurse + hospital-care</span></Link>
              
              <Link to="/hospital-injections" style={{background:'#F9FAFB',border:'1px solid #E5E7EB',padding:12,borderRadius:8,textDecoration:'none',color:'#111'}}><b>💉 Injection / IV</b><br/><span style={{fontSize:11}}>hospital-injections.tsx</span></Link>
              
              <Link to="/hospital-oxygen" style={{background:'#F9FAFB',border:'1px solid #E5E7EB',padding:12,borderRadius:8,textDecoration:'none',color:'#111'}}><b>🫁 Oxygen Therapy</b><br/><span style={{fontSize:11}}>hospital-oxygen.tsx</span></Link>
              
              <Link to="/hospital-admissions" style={{background:'#F9FAFB',border:'1px solid #E5E7EB',padding:12,borderRadius:8,textDecoration:'none',color:'#111'}}><b>🛏️ Admissions & Wards</b><br/><span style={{fontSize:11}}>hospital-admissions.tsx</span></Link>
              
              <Link to="/hospital-doctor-dashboard" style={{background:'#F9FAFB',border:'1px solid #E5E7EB',padding:12,borderRadius:8,textDecoration:'none',color:'#111'}}><b>👨‍⚕️ Doctor Workstation</b><br/><span style={{fontSize:11}}>hospital-doctor-dashboard</span></Link>
              
              <Link to="/hospital-diagnostics" style={{background:'#F9FAFB',border:'1px solid #E5E7EB',padding:12,borderRadius:8,textDecoration:'none',color:'#111'}}><b>🧪 Lab & Radiology</b><br/><span style={{fontSize:11}}>diagnostics + radiology + lab-orders</span></Link>
              
              <Link to="/hospital-pharmacy" style={{background:'#F9FAFB',border:'1px solid #E5E7EB',padding:12,borderRadius:8,textDecoration:'none',color:'#111'}}><b>💊 Pharmacy</b><br/><span style={{fontSize:11}}>hospital-pharmacy + pharmacy</span></Link>
              
              <Link to="/hospital-inventory" style={{background:'#F9FAFB',border:'1px solid #E5E7EB',padding:12,borderRadius:8,textDecoration:'none',color:'#111'}}><b>📦 Drug Store & Inventory</b><br/><span style={{fontSize:11}}>hospital-inventory + inventory</span></Link>
              
              <Link to="/hospital-accounts" style={{background:'#ECFDF5',border:'2px solid #10B981',padding:12,borderRadius:8,textDecoration:'none',color:'#111'}}><b>💰 Accounts & Finance</b><br/><span style={{fontSize:11}}>hospital-accounts + admin.wallets (Read-Only)</span></Link>

              <Link to="/hospital-billing" style={{background:'#FFF7ED',border:'1px solid #FDBA74',padding:12,borderRadius:8,textDecoration:'none',color:'#111'}}><b>💵 Cashier & NHIS Vetting</b><br/><span style={{fontSize:11}}>billing + billing-dashboard + hmo-claims</span></Link>

              
              <Link to="/hospital-radiology" style={{background:'#F0F9FF',border:'2px solid #0EA5E9',padding:12,borderRadius:8,textDecoration:'none',color:'#111'}}><b>☢️ Radiology</b><br/><span style={{fontSize:11}}>hospital-radiology.tsx</span></Link>

              <Link to="/hospital-it" style={{background:'#F5F3FF',border:'2px solid #8B5CF6',padding:12,borderRadius:8,textDecoration:'none',color:'#111'}}><b>💻 IT Dashboard</b><br/><span style={{fontSize:11}}>hospital-it + it-dashboard</span></Link>

              <Link to="/system-status" style={{background:'#FEF2',border:'1px solid #FCA5A5',padding:12,borderRadius:8,textDecoration:'none',color:'#111'}}><b>🖥️ System Status</b><br/><span style={{fontSize:11}}>system-status</span></Link>

              
              <Link to="/hospital-radiology" style={{background:'#F0F9FF',border:'2px solid #0EA5E9',padding:12,borderRadius:8,textDecoration:'none',color:'#111'}}><b>☢️ Radiology</b><br/><span style={{fontSize:11}}>hospital-radiology.tsx</span></Link>

              <Link to="/hospital-it" style={{background:'#F5F3FF',border:'2px solid #8B5CF6',padding:12,borderRadius:8,textDecoration:'none',color:'#111'}}><b>💻 IT Dashboard</b><br/><span style={{fontSize:11}}>hospital-it + it-dashboard</span></Link>

              <Link to="/system-status" style={{background:'#FEF2',border:'1px solid #FCA5A5',padding:12,borderRadius:8,textDecoration:'none',color:'#111'}}><b>🖥️ System Status</b><br/><span style={{fontSize:11}}>system-status</span></Link>

              <Link to="/admin/wallets" style={{background:'#EFF6FF',border:'1px solid #93C5FD',padding:12,borderRadius:8,textDecoration:'none',color:'#111'}}><b>👛 Wallets Admin</b><br/><span style={{fontSize:11}}>admin.wallets.tsx - ₦{Number(stats.total_balance||0).toLocaleString()}</span></Link>

            </div>
          </div>

          <div style={{background:'white',padding:16,borderRadius:12}}>
            <h3 style={{fontWeight:800}}>💳 Patient Wallets (Read-Only)</h3>
            <table style={{width:'100%',fontSize:13,borderCollapse:'collapse',marginTop:8}}>
              <thead><tr style={{background:'#F3F4F6'}}><th style={{padding:8,textAlign:'left'}}>Patient</th><th>Email</th><th>Balance</th></tr></thead>
              <tbody>{wallets.map((w:any)=><tr key={w.patient_id} style={{borderTop:'1px solid #eee'}}><td style={{padding:8}}>{w.patient_name}</td><td>{w.email}</td><td>₦{w.balance}</td></tr>)}</tbody>
            </table>
          </div>
        </div>
      )}

      {tab==='staff' && <div><div style={{background:'white',padding:16,borderRadius:12,marginBottom:12}}><h3>Invite Staff</h3><input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Full Name" style={{width:'100%',padding:10,marginBottom:8,border:'1px solid #ddd',borderRadius:6}}/><input value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="Email" style={{width:'100%',padding:10,marginBottom:8,border:'1px solid #ddd',borderRadius:6}}/><select value={form.role} onChange={e=>setForm({...form,role:e.target.value})} style={{width:'100%',padding:10,marginBottom:8}}>{STAFF_ROLES.map((r:any)=><option key={r.value} value={r.value}>{r.label}</option>)}</select><button onClick={addStaff} style={{background:'#0D5C5B',color:'white',padding:12,width:'100%',borderRadius:8}}>📧 Send Invite</button></div><div style={{background:'white',padding:16,borderRadius:12}}>{staff.map((s:any)=><div key={s.id} style={{padding:'10px 0',borderBottom:'1px solid #eee',display:'flex',justifyContent:'space-between'}}><span><b>{s.full_name||s.email}</b> - {s.job_role}</span><button onClick={()=>deleteStaff(s.user_id||s.id,s.email)} style={{background:'#DC2626',color:'white',padding:'4px 10px',borderRadius:6}}>Delete</button></div>)}</div></div>}
    </div>
  )
}
export const Route = createFileRoute('/_authenticated/hospital-admin')({component: HospitalAdminPage})
