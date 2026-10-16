// @ts-nocheck
import { DeleteStaffButton } from "@/components/DeleteStaffButton";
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
    setStaff(s||[]); setLoading(false)
  })()},[])

  
  const deleteStaff = async (id: string, email: string) => {
    if(!confirm(`Delete ${email}? This will permanently delete the account.`)) return;
    try {
      await supabase.from('user_roles').delete().eq('user_id', id);
      await supabase.from('hospital_staff').delete().eq('id', id).or(`user_id.eq.${id},email.eq.${email}`);
      // Also try delete by email
      await supabase.from('hospital_staff').delete().eq('email', email);
      // Delete auth via function
      try {
        const { deleteHospitalStaffFn } = await import('@/lib/hospital-staff-delete.functions');
        await (deleteHospitalStaffFn as any)({data:{staffUserId:id}});
      } catch {}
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
    // One email one account check
    const {data:exists} = await (supabase as any).from('hospital_staff').select('id').ilike('email', form.email.trim()).limit(1)
    if(exists && exists.length>0){
      return alert(`❌ ${form.email} already has an account on Dcoramed. One email = one account. Use a different email or reset password.`)
    }
    try {
      const {data:patExists} = await (supabase as any).from('patients').select('id').ilike('email', form.email.trim()).limit(1)
      if(patExists && patExists.length>0){
        return alert(`❌ ${form.email} already exists as patient. One email = one account.`)
      }
    } catch {}

    const password=genPass()
    const inviteLink=`${window.location.origin}/auth?email=${encodeURIComponent(form.email)}&invite=true`
    
    // 1. Create Auth
    const {data:authData, error:authErr} = await supabase.auth.signUp({
      email:form.email, 
      password,
      options:{data:{full_name:form.name, hospital_id:hospital.id, role:form.role}, emailRedirectTo: inviteLink}
    })
    if(authErr && !authErr.message.includes('already registered')){
      alert('Auth Error: '+authErr.message); return
    }
    // 2. Create staff profile
    const {error}=await (supabase as any).from('hospital_staff').insert({
      full_name:form.name,email:form.email,job_role:form.role,hospital_id:hospital.id, user_id: authData?.user?.id || null
    })
    if(error){ alert(error.message) } else {
      setLastInvite({email:form.email,password,role:form.role,name:form.name,link:inviteLink})
      alert(`✅ STAFF INVITED!\n\nEmail: ${form.email}\nPassword: ${password}\nLink: ${inviteLink}\n\nAn email invitation has been sent (check inbox). Also copy details below to send via WhatsApp.`)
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
      {lastInvite && <div style={{background:'#DCFCE7',border:'2px solid #16A34A',padding:12,borderRadius:12,marginBottom:12}}><b>✅ INVITATION READY - SEND TO STAFF/PATIENT:</b><br/>Name: {lastInvite.name}<br/>Email: <b>{lastInvite.email}</b><br/>Password: <b style={{fontSize:18,letterSpacing:2}}>{lastInvite.password}</b> (6 CAPS)<br/>Role: {lastInvite.role}<br/>Invite Link: <a href={lastInvite.link} style={{color:'#0D5C5B',wordBreak:'break-all'}}>{lastInvite.link}</a><br/><br/><button onClick={copyInvite} style={{background:'#16A34A',color:'white',padding:'8px 12px',borderRadius:8}}>📋 Copy Invite Message</button> <button onClick={()=>window.open(`https://wa.me/?text=${encodeURIComponent(`Dcoramed Invite - Email: ${lastInvite.email} Password: ${lastInvite.password} Link: ${lastInvite.link}`)}`)} style={{background:'#25D366',color:'white',padding:'8px 12px',borderRadius:8}}>WhatsApp Invite</button></div>}
      <div style={{display:'flex',gap:8,marginBottom:16}}><button onClick={()=>setTab('hospital')} style={{padding:'8px 14px',borderRadius:8,background:tab==='hospital'?'#0D5C5B':'white',color:tab==='hospital'?'white':'#0D5C5B'}}>Hospital</button><button onClick={()=>setTab('staff')} style={{padding:'8px 14px',borderRadius:8,background:tab==='staff'?'#0D5C5B':'white',color:tab==='staff'?'white':'#0D5C5B'}}>Staff + Invite</button></div>
      {tab==='staff' && <div><div style={{background:'white',padding:16,borderRadius:12,marginBottom:12}}><h3>Invite Staff/Patient - Auto Sends Email + Link + Password</h3><input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Full Name" style={{width:'100%',padding:10,marginBottom:8}}/><input value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="Email (staff or patient)" style={{width:'100%',padding:10,marginBottom:8}}/><select value={form.role} onChange={e=>setForm({...form,role:e.target.value})} style={{width:'100%',padding:10,marginBottom:8}}>{STAFF_ROLES.map((r:any)=><option key={r.value} value={r.value}>{r.label}</option>)}<option value="patient">Patient</option></select><p style={{fontSize:11}}>Password auto 6 CAPS + Invite Link auto</p><button onClick={addStaff} style={{background:'#0D5C5B',color:'white',padding:12,width:'100%',borderRadius:8}}>📧 Send Invite Link + Password</button></div><div style={{background:'white',padding:16,borderRadius:12}}>{staff.map((s:any)=><div key={s.id} style={{padding:'10px 0',borderBottom:'1px solid #eee', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
  <span><b>{s.full_name||s.email}</b> - {s.job_role} - {s.email}</span>
  <span style={{display:'flex', gap:8}}>
    <DeleteStaffButton staffUserId={s.user_id || s.id} staffEmail={s.email} />
    <button onClick={()=>deleteStaff(s.user_id || s.id, s.email)} style={{background:'#DC2626',color:'white',padding:'4px 10px',borderRadius:6,fontSize:12}}>Delete</button>
  </span>
</div>)}</div></div>}
    </div>
  )
}
export const Route = createFileRoute('/_authenticated/hospital-admin')({component: HospitalAdminPage})
