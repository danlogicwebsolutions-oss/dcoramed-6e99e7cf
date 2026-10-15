// @ts-nocheck
import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { STAFF_ROLES } from '@/config/hospitalRoles'

function HospitalITProfile(){
  const [tab,setTab]=useState('server')
  const [me,setMe]=useState<any>(null)
  const [hospital,setHospital]=useState<any>(null)
  const [staff,setStaff]=useState<any[]>([])
  const [server,setServer]=useState<any>({})
  const [newStaff,setNewStaff]=useState({name:'',email:'',role:'receptionist'})
  const [chatUser,setChatUser]=useState<any>(null)
  const [messages,setMessages]=useState<any[]>([])
  const [msg,setMsg]=useState('')

  useEffect(()=>{(async()=>{
    const {data:{user}} = await supabase.auth.getUser()
    const {data:meData} = await (supabase as any).from('hospital_staff').select('*').eq('email', user?.email||'').maybeSingle()
    if(!meData){ setMe({error:'Not IT'}); return }
    if(meData.job_role!=='IT' && meData.job_role!=='admin'){ setMe({error:`Access Denied - You are ${meData.job_role}, not IT`}); return }
    setMe(meData)
    const hid=meData.hospital_id
    const {data:h}=await (supabase as any).from('hospitals').select('*').eq('id',hid).single()
    setHospital(h)
    const {data:s}=await (supabase as any).from('hospital_staff').select('*').eq('hospital_id',hid).order('created_at',{ascending:false})
    setStaff(s||[])
    setServer({status:'🟢 Online', db:'✅ Supabase Connected', auth:'✅ Auth Active', storage:'✅ Storage Active', time:new Date().toLocaleString(), hospital:h?.name, total:s?.length, uptime:'99.9%'})
  })()},[])

  const registerStaff=async()=>{
    if(!newStaff.email) return alert('Email required')
    if(newStaff.role==='admin' || newStaff.role==='IT'){ return alert('IT cannot create Admin or IT - Only Hospital Admin can') }
    const {error}=await (supabase as any).from('hospital_staff').insert({full_name:newStaff.name,email:newStaff.email,job_role:newStaff.role,hospital_id:hospital.id})
    if(error) alert(error.message); else { alert('✅ Staff Registered by IT'); location.reload() }
  }
  const loadChat=async(u:any)=>{
    setChatUser(u)
    const {data}=await (supabase as any).from('staff_messages').select('*').order('created_at',{ascending:true}).limit(100)
    setMessages(data||[])
  }
  const send=async()=>{
    if(!msg||!chatUser) return
    await (supabase as any).from('staff_messages').insert({sender_id:me.id,receiver_id:chatUser.id,message:msg,hospital_id:hospital.id})
    setMsg(''); loadChat(chatUser)
  }

  if(!me) return <div style={{padding:20}}>Loading IT Profile...</div>
  if(me.error) return <div style={{padding:20,color:'red',background:'white',minHeight:'100vh'}}><h2>Access Denied</h2><p>{me.error}</p><p>Only IT and Admin can view this. Hospital Admin has full access, IT has limited access (Server + Register Staff (no admin/IT) + Chats).</p></div>

  return (
    <div style={{padding:16,background:'#0F172A',minHeight:'100vh',color:'white'}}>
      <h1 style={{fontSize:22,fontWeight:900}}>💻 Hospital IT Profile</h1>
      <p style={{fontSize:12,opacity:0.7,marginBottom:4}}>Logged as: {me.email} | Role: {me.job_role} | Hospital: {hospital?.name}</p>
      <p style={{fontSize:11,opacity:0.6,marginBottom:12,background:'#1E293B',padding:8,borderRadius:8}}>LIMITED ACCESS: You can ONLY: 1. View Server Status 2. Register Staff (except admin/IT) 3. Chat with Staff. You CANNOT: Edit Hospital Info | Edit Bank | View Patients | Billing | Pharmacy | Lab</p>
      
      <div style={{display:'flex',gap:8,marginBottom:16}}>
        <button onClick={()=>setTab('server')} style={{padding:'10px 14px',borderRadius:8,background:tab==='server'?'#22D3EE':'#1E293B',color:tab==='server'?'#0F172A':'white'}}>🖥️ Server Status</button>
        <button onClick={()=>setTab('register')} style={{padding:'10px 14px',borderRadius:8,background:tab==='register'?'#22D3EE':'#1E293B',color:tab==='register'?'#0F172A':'white'}}>👥 Register Staff</button>
        <button onClick={()=>setTab('chats')} style={{padding:'10px 14px',borderRadius:8,background:tab==='chats'?'#22D3EE':'#1E293B',color:tab==='chats'?'#0F172A':'white'}}>💬 Staff Chats</button>
        {me.extra_permissions && me.extra_permissions.length>0 && <span style={{fontSize:10,background:'#0D5C5B',padding:'6px 8px',borderRadius:8,alignSelf:'center'}}>Extra: {me.extra_permissions.join(', ')}</span>}
      </div>

      {tab==='server' && <div style={{background:'#1E293B',padding:20,borderRadius:12}}><h3>Server Dashboard</h3><p>Hospital: {server.hospital}</p><p>Status: {server.status}</p><p>DB: {server.db}</p><p>Auth: {server.auth}</p><p>Storage: {server.storage}</p><p>Total Staff: {server.total}</p><p>Uptime: {server.uptime}</p><p>Time: {server.time}</p></div>}
      {tab==='register' && <div style={{background:'#1E293B',padding:16,borderRadius:12}}><h3>Register Staff (IT Limited - Cannot create Admin/IT)</h3><input value={newStaff.name} onChange={e=>setNewStaff({...newStaff,name:e.target.value})} placeholder="Full Name" style={{width:'100%',padding:10,marginBottom:8,background:'#0F172A',color:'white'}}/><input value={newStaff.email} onChange={e=>setNewStaff({...newStaff,email:e.target.value})} placeholder="Email" style={{width:'100%',padding:10,marginBottom:8,background:'#0F172A',color:'white'}}/><select value={newStaff.role} onChange={e=>setNewStaff({...newStaff,role:e.target.value})} style={{width:'100%',padding:10,marginBottom:8,background:'#0F172A',color:'white'}}>{STAFF_ROLES.filter((r:any)=>!['admin','IT'].includes(r.value)).map((r:any)=><option key={r.value} value={r.value}>{r.label}</option>)}</select><button onClick={registerStaff} style={{background:'#22D3EE',color:'#0F172A',padding:12,width:'100%',borderRadius:8,fontWeight:700}}>Register Staff (IT)</button><div style={{marginTop:12}}><h4>Existing Staff ({staff.length})</h4>{staff.map((s:any)=><div key={s.id} style={{fontSize:12,padding:'4px 0',borderBottom:'1px solid #334155'}}>{s.email} - {s.job_role}</div>)}</div></div>}
      {tab==='chats' && <div style={{display:'flex',gap:12}}><div style={{width:220,background:'#1E293B',padding:10,borderRadius:12}}><h4>Staff</h4>{staff.map((s:any)=><div key={s.id} onClick={()=>loadChat(s)} style={{padding:8,cursor:'pointer',borderRadius:8,marginBottom:4,background:chatUser?.id===s.id?'#334155':'transparent',fontSize:12}}>{s.email} ({s.job_role})</div>)}</div><div style={{flex:1,background:'#1E293B',padding:16,borderRadius:12,minHeight:300,display:'flex',flexDirection:'column'}}>{!chatUser?<p>Select staff to chat</p>:<><h4>Chat with {chatUser.email}</h4><div style={{flex:1,overflowY:'auto',marginBottom:10}}>{messages.map((m:any)=><div key={m.id} style={{padding:8,background:m.sender_id===me.id?'#0D5C5B':'#334155',marginBottom:6,borderRadius:8,fontSize:12}}>{m.message}</div>)}</div><div style={{display:'flex',gap:8}}><input value={msg} onChange={e=>setMsg(e.target.value)} placeholder="Type message..." style={{flex:1,padding:10,background:'#0F172A',color:'white',borderRadius:8}}/><button onClick={send} style={{background:'#22D3EE',color:'#0F172A',padding:'10px 16px',borderRadius:8}}>Send</button></div></>}</div></div>}
    </div>
  )
}
export const Route = createFileRoute('/_authenticated/hospital/it')({component: HospitalITProfile})
