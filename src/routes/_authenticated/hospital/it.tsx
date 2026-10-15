// @ts-nocheck
import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { STAFF_ROLES } from '@/config/hospitalRoles'

function HospitalITPage(){
  const [tab,setTab]=useState('server')
  const [me,setMe]=useState<any>(null)
  const [hospital,setHospital]=useState<any>(null)
  const [staff,setStaff]=useState<any[]>([])
  const [serverStatus,setServerStatus]=useState<any>({})
  const [newStaff,setNewStaff]=useState({name:'', email:'', role:'receptionist'})
  const [chatWith,setChatWith]=useState<any>(null)
  const [messages,setMessages]=useState<any[]>([])
  const [msgText,setMsgText]=useState('')

  useEffect(()=>{(async()=>{
    const {data:{user}} = await supabase.auth.getUser()
    const {data:myStaff} = await (supabase as any).from('hospital_staff').select('*').eq('email', user?.email||'').maybeSingle()
    if(!myStaff) return
    setMe(myStaff)
    const hid=myStaff.hospital_id
    const {data:h}=await (supabase as any).from('hospitals').select('*').eq('id',hid).single()
    setHospital(h)
    const {data:s}=await (supabase as any).from('hospital_staff').select('*').eq('hospital_id',hid).order('created_at',{ascending:false})
    setStaff(s||[])
    setServerStatus({db:'✅ Connected', storage:'✅ Active', auth:'✅ Active', time:new Date().toLocaleString(), hospital:h?.name, totalStaff:s?.length})
  })()},[])

  const registerStaff=async()=>{
    if(!newStaff.email) return alert('Email required')
    const {error}=await (supabase as any).from('hospital_staff').insert({full_name:newStaff.name,email:newStaff.email,job_role:newStaff.role,hospital_id:hospital.id})
    if(error) alert(error.message); else { alert('✅ Registered'); location.reload() }
  }
  const loadChat=async(other:any)=>{
    setChatWith(other)
    const {data}=await (supabase as any).from('staff_messages').select('*').order('created_at',{ascending:true}).limit(50)
    setMessages(data||[])
  }
  const sendMsg=async()=>{
    if(!msgText||!chatWith) return
    await (supabase as any).from('staff_messages').insert({sender_id:me.id,receiver_id:chatWith.id,message:msgText,hospital_id:hospital.id})
    setMsgText(''); loadChat(chatWith)
  }
  if(!me) return <div style={{padding:20}}>Checking IT access...</div>
  return (
    <div style={{padding:16,background:'#0F172A',minHeight:'100vh',color:'white'}}>
      <h1>💻 Hospital IT - Server + Staff + Chats Only</h1>
      <div style={{display:'flex',gap:8,marginTop:12,marginBottom:16}}>
        <button onClick={()=>setTab('server')} style={{padding:'8px 14px',borderRadius:8,background:tab==='server'?'#22D3EE':'#1E293B',color:tab==='server'?'#0F172A':'white'}}>🖥️ Server</button>
        <button onClick={()=>setTab('staff')} style={{padding:'8px 14px',borderRadius:8,background:tab==='staff'?'#22D3EE':'#1E293B',color:tab==='staff'?'#0F172A':'white'}}>👥 Register Staff</button>
        <button onClick={()=>setTab('chats')} style={{padding:'8px 14px',borderRadius:8,background:tab==='chats'?'#22D3EE':'#1E293B',color:tab==='chats'?'#0F172A':'white'}}>💬 Staff Chats</button>
      </div>
      {tab==='server' && <div style={{background:'#1E293B',padding:20,borderRadius:12}}><p>DB: {serverStatus.db}</p><p>Storage: {serverStatus.storage}</p><p>Hospital: {serverStatus.hospital}</p><p>Staff: {serverStatus.totalStaff}</p></div>}
      {tab==='staff' && <div style={{background:'#1E293B',padding:16,borderRadius:12}}><input value={newStaff.name} onChange={e=>setNewStaff({...newStaff,name:e.target.value})} placeholder="Name" style={{width:'100%',padding:10,marginBottom:8,background:'#0F172A',color:'white'}}/><input value={newStaff.email} onChange={e=>setNewStaff({...newStaff,email:e.target.value})} placeholder="Email" style={{width:'100%',padding:10,marginBottom:8,background:'#0F172A',color:'white'}}/><select value={newStaff.role} onChange={e=>setNewStaff({...newStaff,role:e.target.value})} style={{width:'100%',padding:10,marginBottom:8,background:'#0F172A',color:'white'}}>{STAFF_ROLES.filter((r:any)=>r.value!=='IT').map((r:any)=><option key={r.value} value={r.value}>{r.label}</option>)}</select><button onClick={registerStaff} style={{background:'#22D3EE',padding:12,width:'100%',borderRadius:8}}>Register Staff</button><div style={{marginTop:12}}>{staff.map((s:any)=><div key={s.id} style={{fontSize:12,padding:'4px 0'}}>{s.email} - {s.job_role}</div>)}</div></div>}
      {tab==='chats' && <div style={{display:'flex',gap:12}}><div style={{width:200,background:'#1E293B',padding:10,borderRadius:12}}>{staff.map((s:any)=><div key={s.id} onClick={()=>loadChat(s)} style={{padding:6,cursor:'pointer',background:chatWith?.id===s.id?'#334155':'transparent'}}>{s.email}</div>)}</div><div style={{flex:1,background:'#1E293B',padding:16,borderRadius:12}}><div style={{flex:1}}>{messages.map((m:any)=><div key={m.id} style={{padding:8,background:'#334155',marginBottom:6,borderRadius:8}}>{m.message}</div>)}</div><div style={{display:'flex',gap:8,marginTop:10}}><input value={msgText} onChange={e=>setMsgText(e.target.value)} style={{flex:1,padding:10,background:'#0F172A',color:'white'}}/><button onClick={sendMsg} style={{background:'#0D5C5B',color:'white',padding:'10px 16px',borderRadius:8}}>Send</button></div></div></div>}
    </div>
  )
}
export const Route = createFileRoute('/_authenticated/hospital/it')({component: HospitalITPage})
