import { supabase } from '@/integrations/supabase/client'
import { useEffect, useState } from 'react'

export function ITDashboard(){
  const [stats,setStats]=useState<any>({})
  const [patients,setPatients]=useState<any[]>([])
  const [staff,setStaff]=useState<any[]>([])
  const [servers,setServers]=useState<any[]>([])
  const [convs,setConvs]=useState<any[]>([])
  const [msg,setMsg]=useState('')
  const [selectedConv,setSelectedConv]=useState<any>(null)
  const [messages,setMessages]=useState<any[]>([])
  const [q,setQ]=useState('')

  useEffect(()=>{
    (async()=>{
      const s = await supabase.from('view_it_dashboard').select('*').single()
      if(s.data) setStats(s.data)
      const p = await supabase.from('hospital_patients').select('*, hospitals(name)').order('created_at',{ascending:false}).limit(150)
      setPatients(p.data||[])
      const st = await supabase.from('hospital_staff').select('*').order('created_at',{ascending:false}).limit(100)
      setStaff(st.data||[])
      const cfg = await supabase.from('hospital_server_configs').select('*').order('created_at',{ascending:false}).limit(20)
      setServers(cfg.data||[])
      const c = await supabase.from('staff_conversations').select('*').order('created_at',{ascending:false}).limit(50)
      setConvs(c.data||[])
    })()
  },[])

  useEffect(()=>{ if(!selectedConv) return; (async()=>{ const {data}=await supabase.from('staff_messages').select('*').eq('conversation_id',selectedConv.id).order('created_at',{ascending:true}); setMessages(data||[])})()},[selectedConv])

  const send = async()=>{
    if(!msg||!selectedConv) return
    await supabase.from('staff_messages').insert({conversation_id:selectedConv.id, message:msg, sender_type:'it', sender_name:'IT Support'})
    setMsg(''); const {data}=await supabase.from('staff_messages').select('*').eq('conversation_id',selectedConv.id).order('created_at',{ascending:true}); setMessages(data||[])
  }

  const resetPassword = async(p:any)=>{
    const cleaned=(p.phone||'').replace(/[^0-9]/g,''); const last4=cleaned.slice(-4)||'1234'
    const newPass=prompt(`Reset password for ${p.full_name||p.first_name}? (default ${last4}):`, last4)
    if(!newPass) return
    await supabase.from('hospital_patients').update({portal_default_password:newPass, portal_username:cleaned}).eq('id',p.id)
    await supabase.from('patient_portal_accounts').upsert({patient_id:p.id, hospital_id:p.hospital_id, phone:cleaned, username:cleaned, default_password:newPass},{onConflict:'phone'})
    alert(`✅ Reset to: ${newPass}`)
  }

  const resetLogin = async(p:any)=>{
    if(!confirm(`Reset login for ${p.full_name||p.first_name}?`)) return
    const cleaned=(p.phone||'').replace(/[^0-9]/g,''); const last4=cleaned.slice(-4)||'1234'
    await supabase.from('hospital_patients').update({portal_username:cleaned, portal_default_password:last4}).eq('id',p.id)
    alert(`Login reset: ${cleaned} / ${last4}`)
  }

  const filtered = patients.filter(p=>!q || (p.full_name||'').toLowerCase().includes(q.toLowerCase()) || (p.phone||'').includes(q))

  return (
    <div style={{background:'#FEF9EC',minHeight:'100vh',padding:16}}>
      <div style={{maxWidth:1400,margin:'0 auto'}}>
        <h1 style={{color:'#0D5C5B',fontFamily:'serif',fontSize:26,margin:0}}>💻 Hospital IT Control</h1>
        <p style={{color:'#888',fontSize:12,margin:'0 0 14px'}}>Server Settings • Staff Chat • All Patients Assist (No Wallet)</p>

        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(150px,1fr))',gap:10,marginBottom:14}}>
          <div style={{background:'white',borderRadius:12,padding:12,border:'1px solid #F2EAD9'}}><div style={{fontSize:10,color:'#888'}}>Patients</div><b style={{fontSize:22,color:'#0D5C5B'}}>{stats.total_patients||0}</b></div>
          <div style={{background:'white',borderRadius:12,padding:12,border:'1px solid #F2EAD9'}}><div style={{fontSize:10,color:'#888'}}>Staff</div><b style={{fontSize:22,color:'#0D5C5B'}}>{stats.total_staff||0}</b></div>
          <div style={{background:'white',borderRadius:12,padding:12,border:'1px solid #F2EAD9'}}><div style={{fontSize:10,color:'#888'}}>Today</div><b style={{fontSize:22,color:'#0D5C5B'}}>{stats.today_patients||0}</b></div>
          <div style={{background:'white',borderRadius:12,padding:12,border:'1px solid #F2EAD9'}}><div style={{fontSize:10,color:'#888'}}>Chats</div><b style={{fontSize:22,color:'#E94E1B'}}>{stats.open_chats||0}</b></div>
        </div>

        <div style={{display:'grid',gridTemplateColumns:'1.3fr 0.7fr',gap:14}}>
          <div style={{background:'white',borderRadius:16,padding:14,border:'1px solid #F2EAD9'}}>
            <div style={{display:'flex',justifyContent:'space-between',marginBottom:10}}><b style={{color:'#0D5C5B'}}>👥 All Patients</b><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search" style={{border:'1px solid #eee',borderRadius:8,padding:'6px 10px',fontSize:12,width:140}} /></div>
            <div style={{maxHeight:600,overflowY:'auto'}}>
              {filtered.map(p=>(
                <div key={p.id} style={{display:'flex',justifyContent:'space-between',padding:'10px 0',borderBottom:'1px solid #f5f5f5'}}>
                  <div style={{fontSize:12}}><b>{p.full_name||p.first_name}</b> <span style={{color:'#888'}}>{p.phone}</span><div style={{fontSize:10,color:'#aaa'}}>User:{p.portal_username||p.phone} • {p.hospitals?.name||p.hospital_id?.slice(0,6)}</div></div>
                  <div style={{display:'flex',gap:4}}><a href={`/hospital/patient/portal?id=${p.id}`} style={{background:'#0D5C5B',color:'white',borderRadius:6,padding:'4px 8px',fontSize:10,textDecoration:'none'}}>Portal</a><button onClick={()=>resetPassword(p)} style={{border:'1px solid #F2EAD9',borderRadius:6,padding:'4px 6px',fontSize:10,background:'#FEF9EC'}}>🔑 Pass</button><button onClick={()=>resetLogin(p)} style={{border:'1px solid #ddd',borderRadius:6,padding:'4px 6px',fontSize:10}}>♻️ Login</button></div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div style={{background:'white',borderRadius:16,padding:12,border:'1px solid #F2EAD9',marginBottom:12,height:360,display:'flex',flexDirection:'column'}}>
              <b style={{color:'#0D5C5B',fontSize:12,marginBottom:6}}>💬 Staff Chat Support</b>
              <div style={{display:'flex',gap:6,flex:1,minHeight:0}}>
                <div style={{width:100,borderRight:'1px solid #eee',overflowY:'auto'}}>{convs.map(c=><div key={c.id} onClick={()=>setSelectedConv(c)} style={{padding:5,borderRadius:6,background:selectedConv?.id===c.id?'#FEF9EC':'',cursor:'pointer',fontSize:11}}>{c.staff_name||'Staff'}</div>)}</div>
                <div style={{flex:1,display:'flex',flexDirection:'column'}}><div style={{flex:1,overflowY:'auto',border:'1px solid #f5f5f5',borderRadius:8,padding:6,marginBottom:6}}>{messages.map(m=><div key={m.id} style={{fontSize:11,background:m.sender_type==='it'?'#E6F4F4':'#f9f9f9',padding:4,borderRadius:6,marginBottom:3}}>{m.message}</div>)}</div><div style={{display:'flex',gap:4}}><input value={msg} onChange={e=>setMsg(e.target.value)} placeholder="Reply..." style={{flex:1,border:'1px solid #eee',borderRadius:6,padding:'6px 8px',fontSize:11}} /><button onClick={send} style={{background:'#0D5C5B',color:'white',border:'none',borderRadius:6,padding:'6px 10px',fontSize:11}}>Send</button></div></div>
              </div>
            </div>
            <div style={{background:'white',borderRadius:16,padding:12,border:'1px solid #F2EAD9',marginBottom:12}}><b style={{color:'#0D5C5B',fontSize:12}}>⚙️ Server Settings</b><div style={{maxHeight:140,overflowY:'auto',marginTop:6}}>{servers.map(s=><div key={s.id} style={{fontSize:11,padding:'3px 0',borderBottom:'1px solid #f5f5f5'}}><b>{s.key||s.name}</b></div>)}</div><button onClick={async()=>{const k=prompt('Key'); if(!k) return; await supabase.from('hospital_server_configs').insert({key:k}); alert('Added')}} style={{marginTop:6,background:'#0D5C5B',color:'white',border:'none',borderRadius:6,padding:'6px 10px',fontSize:11}}>Add</button></div>
            <div style={{background:'white',borderRadius:16,padding:12,border:'1px solid #F2EAD9'}}><b style={{color:'#0D5C5B',fontSize:12}}>👨‍💼 Staff</b><div style={{maxHeight:120,overflowY:'auto',marginTop:6}}>{staff.map(s=><div key={s.id} style={{fontSize:11,padding:'3px 0'}}>{s.full_name||s.email} - {s.role}</div>)}</div></div>
          </div>
        </div>
      </div>
    </div>
  )
}
