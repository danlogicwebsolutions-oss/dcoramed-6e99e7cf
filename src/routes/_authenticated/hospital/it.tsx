// @ts-nocheck
import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { STAFF_ROLES } from '@/config/hospitalRoles'

function genPass(){ const L='ABCDEFGHIJKLMNOPQRSTUVWXYZ'; let p=''; for(let i=0;i<6;i++) p+=L[Math.floor(Math.random()*26)]; return p }

function HospitalITProfile(){
  const [tab,setTab]=useState('register')
  const [me,setMe]=useState<any>(null)
  const [hospital,setHospital]=useState<any>(null)
  const [staff,setStaff]=useState<any[]>([])
  const [newStaff,setNewStaff]=useState({name:'',email:'',role:'receptionist'})
  const [lastInvite,setLastInvite]=useState<any>(null)

  useEffect(()=>{(async()=>{
    const {data:{user}} = await supabase.auth.getUser()
    const {data:meData} = await (supabase as any).from('hospital_staff').select('*').eq('email', user?.email||'').maybeSingle()
    if(!meData){ setMe({error:'Not IT'}); return }
    setMe(meData)
    const hid=meData.hospital_id
    const {data:h}=await (supabase as any).from('hospitals').select('*').eq('id',hid).single()
    setHospital(h)
    const {data:s}=await (supabase as any).from('hospital_staff').select('*').eq('hospital_id',hid).order('created_at',{ascending:false})
    setStaff(s||[])
  })()},[])

  const copyInvite=()=>{
    const text=`Dcoramed Invite\nEmail: ${lastInvite.email}\nPassword: ${lastInvite.password}\nLink: ${lastInvite.link}\nHospital: ${hospital?.name}`
    navigator.clipboard.writeText(text); alert('Copied')
  }

  const registerStaff=async()=>{
    if(!newStaff.email) return alert('Email required')
    if(['admin','IT','hospital_admin'].includes(newStaff.role)){ return alert('IT cannot create Admin/IT') }
    const password=genPass()
    const inviteLink=`${window.location.origin}/login?email=${encodeURIComponent(newStaff.email)}&invite=true`
    const {data:authData, error:authErr} = await supabase.auth.signUp({email:newStaff.email, password, options:{data:{full_name:newStaff.name, hospital_id:hospital.id, role:newStaff.role}, emailRedirectTo: inviteLink}})
    if(authErr && !authErr.message.includes('already registered')){ alert(authErr.message); return }
    const {error}=await (supabase as any).from('hospital_staff').insert({full_name:newStaff.name,email:newStaff.email,job_role:newStaff.role,hospital_id:hospital.id, user_id: authData?.user?.id || null})
    if(error) alert(error.message); else {
      setLastInvite({email:newStaff.email,password,role:newStaff.role,link:inviteLink})
      alert(`✅ Invited!\nEmail: ${newStaff.email}\nPassword: ${password}\nLink: ${inviteLink}`)
      setNewStaff({name:'',email:'',role:'receptionist'})
      const {data:s}=await (supabase as any).from('hospital_staff').select('*').eq('hospital_id',hospital.id).order('created_at',{ascending:false})
      setStaff(s||[])
    }
  }

  if(!me) return <div>Loading IT...</div>
  if(me.error) return <div>{me.error}</div>
  return (
    <div style={{padding:16,background:'#0F172A',minHeight:'100vh',color:'white'}}>
      <h1>💻 IT Profile - Invite Staff</h1>
      {lastInvite && <div style={{background:'#DCFCE7',color:'black',padding:12,borderRadius:12,marginBottom:12}}><b>✅ INVITE READY:</b><br/>Email: <b>{lastInvite.email}</b><br/>Password: <b style={{fontSize:18}}>{lastInvite.password}</b><br/>Link: <span style={{wordBreak:'break-all'}}>{lastInvite.link}</span><br/><button onClick={copyInvite} style={{background:'#16A34A',color:'white',padding:'8px 12px',borderRadius:8,marginTop:8}}>Copy Invite</button></div>}
      <div style={{background:'#1E293B',padding:16,borderRadius:12}}><h3>Invite Staff (Sends Link + 6 CAPS Password)</h3><input value={newStaff.name} onChange={e=>setNewStaff({...newStaff,name:e.target.value})} placeholder="Name" style={{width:'100%',padding:10,marginBottom:8,background:'#0F172A',color:'white'}}/><input value={newStaff.email} onChange={e=>setNewStaff({...newStaff,email:e.target.value})} placeholder="Email" style={{width:'100%',padding:10,marginBottom:8,background:'#0F172A',color:'white'}}/><select value={newStaff.role} onChange={e=>setNewStaff({...newStaff,role:e.target.value})} style={{width:'100%',padding:10,marginBottom:8,background:'#0F172A',color:'white'}}>{STAFF_ROLES.filter((r:any)=>!['admin','IT','hospital_admin'].includes(r.value)).map((r:any)=><option key={r.value} value={r.value}>{r.label}</option>)}<option value="patient">Patient</option></select><button onClick={registerStaff} style={{background:'#22D3EE',color:'#0F172A',padding:12,width:'100%',borderRadius:8,fontWeight:700}}>📧 Send Invite Link + Password</button></div>
    </div>
  )
}
export const Route = createFileRoute('/_authenticated/hospital/it')({component: HospitalITProfile})
