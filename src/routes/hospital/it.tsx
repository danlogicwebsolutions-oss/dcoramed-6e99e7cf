import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { STAFF_ROLES } from '@/config/hospitalRoles'
function HospitalITPage(){
  const [tab,setTab]=useState<'server'|'staff'|'chats'>('server')
  const [me,setMe]=useState<any>(null)
  const [hospital,setHospital]=useState<any>(null)
  const [staff,setStaff]=useState<any[]>([])
  const [serverStatus,setServerStatus]=useState<any>({db:'checking', storage:'checking', auth:'checking'})
  const [newStaff,setNewStaff]=useState({name:'', email:'', role:'receptionist'})
  const [chatWith,setChatWith]=useState<any>(null)
  const [messages,setMessages]=useState<any[]>([])
  const [msgText,setMsgText]=useState('')
  useEffect(()=>{(async()=>{
    const {data:{user}} = await supabase.auth.getUser()
    const {data:myStaff} = await supabase.from('hospital_staff').select('*').eq('email', user?.email||'').maybeSingle()
    if(!myStaff || (myStaff.job_role!=='IT' && myStaff.job_role!=='admin')){ alert('IT only'); return }
    setMe(myStaff)
    const hid=myStaff.hospital_id
    const {data:h}=await supabase.from('hospitals').select('*').eq('id',hid).single()
    setHospital(h)
    const {data:s}=await supabase.from('hospital_staff').select('*').eq('hospital_id',hid).order('created_at',{ascending:false})
    setStaff(s||[])
    const {error:dbErr}=await supabase.from('hospitals').select('id').limit(1)
    const {error:stErr}=await supabase.storage.from('avatars').list('',{limit:1})
    setServerStatus({db:dbErr?'❌ '+dbErr.message:'✅ Connected', storage:stErr?'⚠️ '+stErr.message:'✅ Active', auth:'✅ Active', time:new Date().toLocaleString(), hospital:h?.name, totalStaff:s?.length})
  })()},[])
  const registerStaff=async()=>{
    if(!newStaff.email) return alert('Email required')
    const {error}=await supabase.from('hospital_staff').insert({full_name:newStaff.name,email:newStaff.email,job_role:newStaff.role,hospital_id:hospital.id})
    if(error) alert(error.message); else { alert('✅ Registered'); location.reload() }
  }
  const loadChat=async(other:any)=>{
    setChatWith(other)
    const {data}=await supabase.from('staff_messages').select('*').or(`and(sender_id.eq.${me.id},receiver_id.eq.${other.id}),and(sender_id.eq.${other.id},receiver_id.eq.${me.id})`).order('created_at',{ascending:true}).limit(50)
    setMessages(data||[])
  }
  const sendMsg=async()=>{
    if(!msgText||!chatWith) return
    await supabase.from('staff_messages').insert({sender_id:me.id,receiver_id:chatWith.id,message:msgText,hospital_id:hospital.id})
    setMsgText(''); loadChat(chatWith)
  }
  if(!me) return <div style={{padding:20}}>Checking IT access...</div>
  return (
    <div style={{padding:16,background:'#0F172A',minHeight:'100vh',color:'white'}}>
      <h1>💻 Hospital IT</h1>
      <p style={{fontSize:12,color:'#94A3B8'}}>{hospital?.name} • {me.email} • IT Role: Server + Register + Chats only</p>
      <div style={{display:'flex',gap:8,marginBottom:16,marginTop:12}}>
        <button onClick={()=>setTab('server')} style={{padding:'8px 14px',borderRadius:8,border:'1px solid #22D3EE',background:tab==='server'?'#22D3EE':'transparent',color:tab==='server'?'#0F172A':'#22D3EE'}}>🖥️ Server</button>
        <button onClick={()=>setTab('staff')} style={{padding:'8px 14px',borderRadius:8,border:'1px solid #22D3EE',background:tab==='staff'?'#22D3EE':'transparent',color:tab==='staff'?'#0F172A':'#22D3EE'}}>👥 Register Staff</button>
        <button onClick={()=>setTab('chats')} style={{padding:'8px 14px',borderRadius:8,border:'1px solid #22D3EE',background:tab==='chats'?'#22D3EE':'transparent',color:tab==='chats'?'#0F172A':'#22D3EE'}}>💬 Staff Chats</button>
      </div>
      {tab==='server' && (<div style={{background:'#1E293B',padding:20,borderRadius:12,maxWidth:700}}><h3>Server Settings</h3><div style={{display:'grid',gap:10}}><div style={{display:'flex',justifyContent:'space-between',padding:10,background:'#334155',borderRadius:8}}><span>Database</span><b>{serverStatus.db}</b></div><div style={{display:'flex',justifyContent:'space-between',padding:10,background:'#334155',borderRadius:8}}><span>Storage</span><b>{serverStatus.storage}</b></div><div style={{display:'flex',justifyContent:'space-between',padding:10,background:'#334155',borderRadius:8}}><span>Auth</span><b>{serverStatus.auth}</b></div><div style={{display:'flex',justifyContent:'space-between',padding:10,background:'#334155',borderRadius:8}}><span>Total Staff</span><b>{serverStatus.totalStaff}</b></div></div></div>)}
      {tab==='staff' && (<div style={{display:'flex',gap:16,flexWrap:'wrap'}}><div style={{background:'#1E293B',padding:16,borderRadius:12,minWidth:320}}><h3>Register Staff</h3><input value={newStaff.name} onChange={e=>setNewStaff({...newStaff,name:e.target.value})} placeholder="Name" style={{width:'100%',padding:10,marginBottom:8,borderRadius:8,background:'#0F172A',color:'white',border:'1px solid #334155'}}/><input value={newStaff.email} onChange={e=>setNewStaff({...newStaff,email:e.target.value})} placeholder="Email" style={{width:'100%',padding:10,marginBottom:8,borderRadius:8,background:'#0F172A',color:'white',border:'1px solid #334155'}}/><select value={newStaff.role} onChange={e=>setNewStaff({...newStaff,role:e.target.value})} style={{width:'100%',padding:10,marginBottom:8,borderRadius:8,background:'#0F172A',color:'white',border:'1px solid #334155'}}>{STAFF_ROLES.filter((r:any)=>r.value!=='IT').map((r:any)=><option key={r.value} value={r.value}>{r.label}</option>)}</select><button onClick={registerStaff} style={{background:'#22D3EE',color:'#0F172A',border:'none',padding:12,width:'100%',borderRadius:8,fontWeight:'bold'}}>Register</button></div><div style={{background:'#1E293B',padding:16,borderRadius:12,flex:1}}>{staff.map((s:any)=><div key={s.id} style={{padding:'8px 0',borderBottom:'1px solid #334155',fontSize:12}}>{s.full_name||s.email} - {s.job_role}</div>)}</div></div>)}
      {tab==='chats' && (<div style={{display:'flex',gap:16,height:'60vh'}}><div style={{background:'#1E293B',padding:12,borderRadius:12,width:240,overflowY:'auto'}}>{staff.filter((s:any)=>s.id!==me.id).map((s:any)=><div key={s.id} onClick={()=>loadChat(s)} style={{padding:8,background:chatWith?.id===s.id?'#334155':'transparent',borderRadius:8,cursor:'pointer',marginBottom:6}}><div style={{fontSize:12}}>{s.full_name||s.email}</div><div style={{fontSize:10,color:'#94A3B8'}}>{s.job_role}</div></div>)}</div><div style={{background:'#1E293B',padding:16,borderRadius:12,flex:1,display:'flex',flexDirection:'column'}}>{chatWith ? <><div style={{marginBottom:12}}>Chat with {chatWith.email}</div><div style={{flex:1,overflowY:'auto',display:'flex',flexDirection:'column',gap:8}}>{messages.map((m:any)=><div key={m.id} style={{alignSelf:m.sender_id===me.id?'flex-end':'flex-start',background:m.sender_id===me.id?'#0D5C5B':'#334155',padding:'8px 12px',borderRadius:12,fontSize:13}}>{m.message}</div>)}</div><div style={{display:'flex',gap:8,marginTop:12}}><input value={msgText} onChange={e=>setMsgText(e.target.value)} style={{flex:1,padding:10,borderRadius:8,background:'#0F172A',color:'white',border:'1px solid #334155'}}/><button onClick={sendMsg} style={{background:'#0D5C5B',color:'white',border:'none',padding:'10px 16px',borderRadius:8}}>Send</button></div></> : <div style={{color:'#94A3B8'}}>Select staff</div>}</div></div>)}
    </div>
  )
}
export const Route = createFileRoute('/_authenticated/hospital/it')({component: HospitalITPage})
