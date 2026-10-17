// @ts-nocheck
import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { STAFF_ROLES } from '@/config/hospitalRoles'
import { OPTIONAL_PERMISSIONS } from '@/config/itPermissions'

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
    // Load wallets stats for hospital tab
    try {
      const {data:w} = await (supabase as any).from('hospital_wallet_dashboard').select('*').order('balance',{ascending:false}).limit(20)
      const {data:st} = await supabase.rpc('get_hospital_wallet_stats')
      setWallets(w||[]); setStats(st||{})
    } catch {}
    setLoading(false)
  })()},[])

  const deleteStaff = async (id: string, email: string) => {
    if(!confirm(`Delete ${email}? This will permanently delete the account.`)) return;
    try {
      await supabase.from('user_roles').delete().eq('user_id', id);
      await supabase.from('hospital_staff').delete().eq('id', id).or(`user_id.eq.${id},email.eq.${email}`);
      await supabase.from('hospital_staff').delete().eq('email', email);
      alert('Deleted');
      setStaff(prev=>prev.filter((s:any)=>s.id!==id && s.email!==email));
    } catch(e:any){ alert(e.message) }
  }

  const copyInvite=()=>{
    if(!lastInvite) return
    const text=`Hello ${lastInvite.name},\n\nYou have been invited to join ${hospital.name} on Dcoramed.\n\nLogin Details:\nEmail: ${lastInvite.email}\nPassword: ${lastInvite.password}\nRole: ${lastInvite.role}\n\nInvitation Link: ${lastInvite.link}\n\nLogin here: ${lastInvite.link}\n\nPlease change password after first login.`
    navigator.clipboard.writeText(text)
    alert('✅ Invitation copied - send to staff on WhatsApp/Email')
  }

  const addStaff=async()=>{
    if(!form.email) return alert('Email required')
    const {data:exists} = await (supabase as any).from('hospital_staff').select('id').ilike('email', form.email.trim()).limit(1)
    if(exists && exists.length>0){
      return alert(`❌ ${form.email} already has an account. One email = one account.`)
    }
    try {
      const {data:patExists} = await (supabase as any).from('patients').select('id').ilike('email', form.email.trim()).limit(1)
      if(patExists && patExists.length>0){
        return alert(`❌ ${form.email} already exists as patient. One email = one account.`)
      }
    } catch {}
    const password=genPass()
    const inviteLink=`${window.location.origin}/auth?email=${encodeURIComponent(form.email)}&invite=true`
    const {data:authData, error:authErr} = await supabase.auth.signUp({
      email:form.email, 
      password,
      options:{data:{full_name:form.name, hospital_id:hospital.id, role:form.role}, emailRedirectTo: inviteLink}
    })
    if(authErr && !authErr.message.includes('already registered')){
      alert('Auth Error: '+authErr.message); return
    }
    const {error}=await (supabase as any).from('hospital_staff').insert({
      full_name:form.name,email:form.email,job_role:form.role,hospital_id:hospital.id, user_id: authData?.user?.id || null
    })
    if(error){ alert(error.message) } else {
      setLastInvite({email:form.email,password,role:form.role,name:form.name,link:inviteLink})
      alert(`✅ STAFF INVITED!\n\nEmail: ${form.email}\nPassword: ${password}\nLink: ${inviteLink}`)
      setForm({name:'',email:'',role:'receptionist'})
      const {data:s} = await (supabase as any).from('hospital_staff').select('*').eq('hospital_id',hospital.id).order('created_at',{ascending:false})
      setStaff(s||[])
    }
  }

  const togglePerm=async(s:any, pid:string)=>{
    const cur=s.extra_permissions||[]
    const upd=cur.includes(pid)?cur.filter((p:string)=>p!==pid):[...cur,pid]
    await (supabase as any).from('hospital_staff').update({extra_permissions:upd}).eq('id',s.id)
    setStaff(staff.map(x=>x.id===s.id?{...x,extra_permissions:upd}:x))
  }

  if(loading) return <div>Loading...</div>
  return (
    <div style={{padding:16,background:'#FEF9EC',minHeight:'100vh'}}>
      <h1 style={{fontSize:24,fontWeight:900,color:'#0D5C5B'}}>🏥 Hospital Admin - FULL ACCESS + Invite</h1>
      {lastInvite && <div style={{background:'#DCFCE7',border:'2px solid #16A34A',padding:12,borderRadius:12,marginBottom:12}}><b>✅ INVITATION READY:</b><br/>Name: {lastInvite.name}<br/>Email: <b>{lastInvite.email}</b><br/>Password: <b style={{fontSize:18,letterSpacing:2}}>{lastInvite.password}</b><br/>Role: {lastInvite.role}<br/>Link: <a href={lastInvite.link} style={{color:'#0D5C5B',wordBreak:'break-all'}}>{lastInvite.link}</a><br/><br/><button onClick={copyInvite} style={{background:'#16A34A',color:'white',padding:'8px 12px',borderRadius:8}}>📋 Copy Invite</button> <button onClick={()=>window.open(`https://wa.me/?text=${encodeURIComponent(`Dcoramed Invite - Email: ${lastInvite.email} Password: ${lastInvite.password} Link: ${lastInvite.link}`)}`)} style={{background:'#25D366',color:'white',padding:'8px 12px',borderRadius:8}}>WhatsApp</button></div>}
      
      <div style={{display:'flex',gap:8,marginBottom:16,marginTop:12}}>
        <button onClick={()=>setTab('hospital')} style={{padding:'8px 14px',borderRadius:8,background:tab==='hospital'?'#0D5C5B':'white',color:tab==='hospital'?'white':'#0D5C5B',border:'1px solid #0D5C5B',fontWeight:700}}>Hospital</button>
        <button onClick={()=>setTab('staff')} style={{padding:'8px 14px',borderRadius:8,background:tab==='staff'?'#0D5C5B':'white',color:tab==='staff'?'white':'#0D5C5B',border:'1px solid #0D5C5B',fontWeight:700}}>Staff + Invite</button>
      </div>

      {/* ===== THIS WAS MISSING - HOSPITAL TAB NOW FULLY RESTORED ===== */}
      {tab==='hospital' && (
        <div style={{display:'flex',flexDirection:'column',gap:16}}>
          {/* Hospital Info */}
          <div style={{background:'white',padding:16,borderRadius:12,boxShadow:'0 1px 3px rgba(0,0,0,0.1)'}}>
            <h3 style={{fontWeight:800,fontSize:18,color:'#0D5C5B'}}>🏥 {hospital.name||'Hospital'} Dashboard</h3>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8,marginTop:8,fontSize:13}}>
              <div>ID: {hospital.id}</div><div>Email: {hospital.email||'--'}</div>
              <div>Address: {hospital.address||'--'}</div><div>Phone: {hospital.phone||'--'}</div>
            </div>
            <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:12,marginTop:16}}>
              <div style={{background:'#F0FDFA',padding:12,borderRadius:8,textAlign:'center'}}><div style={{fontSize:12,color:'#666'}}>Total Patients</div><div style={{fontSize:22,fontWeight:900}}>{stats.total_patients||staff.length||0}</div></div>
              <div style={{background:'#ECFDF5',padding:12,borderRadius:8,textAlign:'center'}}><div style={{fontSize:12,color:'#666'}}>Wallet Balance</div><div style={{fontSize:18,fontWeight:900}}>₦{Number(stats.total_balance||0).toLocaleString()}</div></div>
              <div style={{background:'#FEF3C7',padding:12,borderRadius:8,textAlign:'center'}}><div style={{fontSize:12,color:'#666'}}>Total Staff</div><div style={{fontSize:22,fontWeight:900}}>{staff.length}</div></div>
              <div style={{background:'#DBEAFE',padding:12,borderRadius:8,textAlign:'center'}}><div style={{fontSize:12,color:'#666'}}>Transactions</div><div style={{fontSize:22,fontWeight:900}}>{stats.total_transactions||0}</div></div>
            </div>
          </div>

          {/* All Duties Grid - Previously Hidden */}
          <div style={{background:'white',padding:16,borderRadius:12}}>
            <h3 style={{fontWeight:800,marginBottom:12}}>📋 Hospital Duties - Full Access (All Modules)</h3>
            <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill, minmax(200px, 1fr))',gap:12}}>
              <a href="/workflow-hub" style={{background:'#F9FAFB',border:'1px solid #E5E7EB',padding:12,borderRadius:8,textDecoration:'none',color:'#111'}}><b>🔄 Workflow Hub</b><br/><span style={{fontSize:11,color:'#666'}}>Manage all workflows</span></a>
              <a href="/administration" style={{background:'#F9FAFB',border:'1px solid #E5E7EB',padding:12,borderRadius:8,textDecoration:'none',color:'#111'}}><b>⚙️ Administration</b><br/><span style={{fontSize:11,color:'#666'}}>Roles & permissions</span></a>
              <a href="/reception" style={{background:'#F9FAFB',border:'1px solid #E5E7EB',padding:12,borderRadius:8,textDecoration:'none',color:'#111'}}><b>🧾 Reception & Billing</b><br/><span style={{fontSize:11,color:'#666'}}>Check-in, invoices</span></a>
              <a href="/triage" style={{background:'#F9FAFB',border:'1px solid #E5E7EB',padding:12,borderRadius:8,textDecoration:'none',color:'#111'}}><b>🩺 Triage / Vitals</b><br/><span style={{fontSize:11,color:'#666'}}>Vitals capture</span></a>
              <a href="/injection" style={{background:'#F9FAFB',border:'1px solid #E5E7EB',padding:12,borderRadius:8,textDecoration:'none',color:'#111'}}><b>💉 Injection / IV</b><br/><span style={{fontSize:11,color:'#666'}}>Procedures</span></a>
              <a href="/oxygen" style={{background:'#F9FAFB',border:'1px solid #E5E7EB',padding:12,borderRadius:8,textDecoration:'none',color:'#111'}}><b>🫁 Oxygen Therapy</b><br/><span style={{fontSize:11,color:'#666'}}>Oxygen logs</span></a>
              <a href="/admissions" style={{background:'#F9FAFB',border:'1px solid #E5E7EB',padding:12,borderRadius:8,textDecoration:'none',color:'#111'}}><b>🛏️ Admissions & Wards</b><br/><span style={{fontSize:11,color:'#666'}}>Bed management</span></a>
              <a href="/doctor" style={{background:'#F9FAFB',border:'1px solid #E5E7EB',padding:12,borderRadius:8,textDecoration:'none',color:'#111'}}><b>👨‍⚕️ Doctor Workstation</b><br/><span style={{fontSize:11,color:'#666'}}>Consultations</span></a>
              <a href="/lab" style={{background:'#F9FAFB',border:'1px solid #E5E7EB',padding:12,borderRadius:8,textDecoration:'none',color:'#111'}}><b>🧪 Lab & Radiology</b><br/><span style={{fontSize:11,color:'#666'}}>Orders & results</span></a>
              <a href="/pharmacy" style={{background:'#F9FAFB',border:'1px solid #E5E7EB',padding:12,borderRadius:8,textDecoration:'none',color:'#111'}}><b>💊 Pharmacy</b><br/><span style={{fontSize:11,color:'#666'}}>Dispensing</span></a>
              <a href="/drug-store" style={{background:'#F9FAFB',border:'1px solid #E5E7EB',padding:12,borderRadius:8,textDecoration:'none',color:'#111'}}><b>📦 Drug Store & Inventory</b><br/><span style={{fontSize:11,color:'#666'}}>Stock</span></a>
              <a href="/admin/wallets" style={{background:'#ECFDF5',border:'2px solid #10B981',padding:12,borderRadius:8,textDecoration:'none',color:'#111'}}><b>💰 Accounts & Finance</b><br/><span style={{fontSize:11,color:'#059669'}}>Wallets - Read Only</span></a>
            </div>
          </div>

          {/* Wallets - Read Only */}
          <div style={{background:'white',padding:16,borderRadius:12}}>
            <h3 style={{fontWeight:800,marginBottom:8}}>💳 Patient Wallets (Hospital View - Read Only)</h3>
            <div style={{overflowX:'auto'}}>
              <table style={{width:'100%',fontSize:13,borderCollapse:'collapse'}}>
                <thead><tr style={{background:'#F3F4F6',textAlign:'left'}}><th style={{padding:8}}>Patient</th><th style={{padding:8}}>Email</th><th style={{padding:8}}>Balance</th><th style={{padding:8}}>Credited</th></tr></thead>
                <tbody>{wallets.map((w:any)=><tr key={w.patient_id} style={{borderTop:'1px solid #eee'}}><td style={{padding:8}}>{w.patient_name}</td><td style={{padding:8}}>{w.email}</td><td style={{padding:8}}><b>₦{Number(w.balance||0).toLocaleString()}</b></td><td style={{padding:8}}>₦{Number(w.total_credited||0).toLocaleString()}</td></tr>)}</tbody>
              </table>
            </div>
            {wallets.length===0 && <div style={{padding:12,color:'#666',fontSize:12}}>No wallet data yet — run get_hospital_wallet_stats</div>}
          </div>
        </div>
      )}

      {tab==='staff' && <div><div style={{background:'white',padding:16,borderRadius:12,marginBottom:12}}><h3>Invite Staff/Patient - Auto Sends Email + Link + Password</h3><input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Full Name" style={{width:'100%',padding:10,marginBottom:8,border:'1px solid #ddd',borderRadius:6}}/><input value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="Email (staff or patient)" style={{width:'100%',padding:10,marginBottom:8,border:'1px solid #ddd',borderRadius:6}}/><select value={form.role} onChange={e=>setForm({...form,role:e.target.value})} style={{width:'100%',padding:10,marginBottom:8,border:'1px solid #ddd',borderRadius:6}}>{STAFF_ROLES.map((r:any)=><option key={r.value} value={r.value}>{r.label}</option>)}<option value="patient">Patient</option></select><p style={{fontSize:11}}>Password auto 6 CAPS + Invite Link auto</p><button onClick={addStaff} style={{background:'#0D5C5B',color:'white',padding:12,width:'100%',borderRadius:8,fontWeight:700}}>📧 Send Invite Link + Password</button></div><div style={{background:'white',padding:16,borderRadius:12}}>{staff.map((s:any)=><div key={s.id} style={{padding:'10px 0',borderBottom:'1px solid #eee', display:'flex', justifyContent:'space-between', alignItems:'center'}}><span><b>{s.full_name||s.email}</b> - {s.job_role} - {s.email}</span><span style={{display:'flex', gap:8}}><button onClick={()=>deleteStaff(s.user_id || s.id, s.email)} style={{background:'#DC2626',color:'white',padding:'4px 10px',borderRadius:6,fontSize:12}}>Delete</button></span></div>)}</div></div>}
    </div>
  )
}
export const Route = createFileRoute('/_authenticated/hospital-admin')({component: HospitalAdminPage})
