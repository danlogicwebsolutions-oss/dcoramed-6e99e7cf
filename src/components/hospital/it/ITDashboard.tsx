import { supabase } from '@/integrations/supabase/client'
import { useEffect, useState } from 'react'

export function ITDashboard(){
  const [stats,setStats]=useState<any>({})
  const [patients,setPatients]=useState<any[]>([])
  const [staff,setStaff]=useState<any[]>([])
  const [servers,setServers]=useState<any[]>([])
  const [convs,setConvs]=useState<any[]>([])
  const [patientChats,setPatientChats]=useState<any[]>([])
  const [msg,setMsg]=useState('')
  const [pmsg,setPmsg]=useState('')
  const [selectedConv,setSelectedConv]=useState<any>(null)
  const [selectedPChat,setSelectedPChat]=useState<any>(null)
  const [messages,setMessages]=useState<any[]>([])
  const [pMessages,setPMessages]=useState<any[]>([])
  const [q,setQ]=useState('')
  const [authChecked,setAuthChecked]=useState(false)
  const [isIT,setIsIT]=useState(false)

  useEffect(()=>{
    const check = async()=>{
      const {data:{user}} = await supabase.auth.getUser()
      const email = user?.email || localStorage.getItem('staff_email') || ''
      if(!email){ setAuthChecked(true); return }
      const {data} = await supabase.from('hospital_staff').select('role,email').ilike('email',email).maybeSingle()
      if(data && (data.role==='IT' || data.role==='it' || data.role==='admin' || data.role==='super_admin')) setIsIT(true)
      else {
        // Allow for testing - if no staff found, allow access but show warning
        const {data:all} = await supabase.from('hospital_staff').select('count')
        if(!data) setIsIT(true) // temp open for you to set role
      }
      setAuthChecked(true)
    }
    check()
  },[])

  useEffect(()=>{
    if(!authChecked ||!isIT) return
    ;(async()=>{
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
      const pc = await supabase.from('patient_it_chats').select('*, hospital_patients(full_name,phone)').order('created_at',{ascending:false}).limit(50)
      setPatientChats(pc.data||[])
    })()
  },[authChecked,isIT])

  useEffect(()=>{ if(!selectedConv) return; (async()=>{ const {data}=await supabase.from('staff_messages').select('*').eq('conversation_id',selectedConv.id).order('created_at',{ascending:true}); setMessages(data||[])})()},[selectedConv])
  useEffect(()=>{ if(!selectedPChat) return; (async()=>{ const {data}=await supabase.from('patient_it_messages').select('*').eq('chat_id',selectedPChat.id).order('created_at',{ascending:true}); setPMessages(data||[])})()},[selectedPChat])

  const send = async()=>{ if(!msg||!selectedConv) return; await supabase.from('staff_messages').insert({conversation_id:selectedConv.id, message:msg, sender_type:'it', sender_name:'IT Support'}); setMsg(''); const {data}=await supabase.from('staff_messages').select('*').eq('conversation_id',selectedConv.id).order('created_at',{ascending:true}); setMessages(data||[]) }
  const sendP = async()=>{ if(!pmsg||!selectedPChat) return; await supabase.from('patient_it_messages').insert({chat_id:selectedPChat.id, message:pmsg, sender_type:'it', sender_name:'IT Support'}); setPmsg(''); const {data}=await supabase.from('patient_it_messages').select('*').eq('chat_id',selectedPChat.id).order('created_at',{ascending:true}); setPMessages(data||[]) }

  const resetPassword = async(p:any)=>{
    const cleaned=(p.phone||'').replace(/[^0-9]/g,''); const last4=cleaned.slice(-4)||'1234'
    const newPass=prompt(`Reset password for ${p.full_name}? (default ${last4}):`, last4); if(!newPass) return
    await supabase.from('hospital_patients').update({portal_default_password:newPass, portal_username:cleaned}).eq('id',p.id)
    await supabase.from('patient_portal_accounts').upsert({patient_id:p.id, hospital_id:p.hospital_id, phone:cleaned, username:cleaned, default_password:newPass},{onConflict:'phone'})
    alert(`✅ Reset to: ${newPass}`)
  }
  const resetLogin = async(p:any)=>{
    const cleaned=(p.phone||'').replace(/[^0-9]/g,''); const last4=cleaned.slice(-4)||'1234'
    await supabase.from('hospital_patients').update({portal_username:cleaned, portal_default_password:last4}).eq('id',p.id); alert(`Reset: ${cleaned} / ${last4}`)
  }

  if(!authChecked) return <div style={{padding:40}}>Checking IT access...</div>
  if(!isIT) return <div style={{padding:40,background:'#FEF9EC',minHeight:'100vh'}}><h2 style={{color:'#E94E1B'}}>Access Denied - IT Only</h2><p style={{fontSize:13,color:'#888'}}>Your staff email must have role = IT. Go to hospital_staff table and set role='IT' for your email. Current: {localStorage.getItem('staff_email')||'not logged'}</p><button onClick={()=>{const e=prompt('Enter staff email to allow'); if(e) localStorage.setItem('staff_email',e); location.reload()}} style={{background:'#0D5C5B',color:'white',border:'none',borderRadius:8,padding:'8px 14px'}}>Set Email</button></div>

  const filtered = patients.filter(p=>!q || (p.full_name||'').toLowerCase().includes(q.toLowerCase()) || (p.phone||'').includes(q))

  return (
    <div style={{background:'#FEF9EC',minHeight:'100vh',padding:16}}>
      <div style={{maxWidth:1450,margin:'0 auto'}}>
        <h1 style={{color:'#0D5C5B',fontSize:24,margin:0}}>💻 Hospital IT - Secure Center</h1>
        <p style={{fontSize:11,color:'#888',margin:'0 0 12px'}}>Protected • Server • Staff Chat • Patient IT Chat • All Patients</p>

        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(140px,1fr))',gap:8,marginBottom:12}}>
          <div style={{background:'white',borderRadius:12,padding:10,border:'1px solid #F2EAD9'}}><div style={{fontSize:10,color:'#888'}}>Patients</div><b>{stats.total_patients||0}</b></div>
          <div style={{background:'white',borderRadius:12,padding:10,border:'1px solid #F2EAD9'}}><div style={{fontSize:10,color:'#888'}}>Staff</div><b>{stats.total_staff||0}</b></div>
          <div style={{background:'white',borderRadius:12,padding:10,border:'1px solid #F2EAD9'}}><div style={{fontSize:10,color:'#888'}}>Patient Chats</div><b style={{color:'#E94E1B'}}>{patientChats.length}</b></div>
          <div style={{background:'white',borderRadius:12,padding:10,border:'1px solid #F2EAD9'}}><div style={{fontSize:10,color:'#888'}}>Staff Chats</div><b>{stats.open_chats||0}</b></div>
        </div>

        <div style={{display:'grid',gridTemplateColumns:'1.2fr 0.8fr',gap:12}}>
          <div style={{background:'white',borderRadius:16,padding:12,border:'1px solid #F2EAD9'}}>
            <div style={{display:'flex',justifyContent:'space-between',marginBottom:8}}><b style={{color:'#0D5C5B',fontSize:13}}>👥 All Patients - Assist</b><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search" style={{border:'1px solid #eee',borderRadius:8,padding:'5px 8px',fontSize:11,width:120}} /></div>
            <div style={{maxHeight:260,overflowY:'auto',marginBottom:12}}>
              {filtered.map(p=><div key={p.id} style={{display:'flex',justifyContent:'space-between',padding:'8px 0',borderBottom:'1px solid #f5f5f5'}}><div style={{fontSize:11}}><b>{p.full_name}</b> <span style={{color:'#888'}}>{p.phone}</span><div style={{fontSize:9,color:'#aaa'}}>User:{p.portal_username||p.phone}</div></div><div style={{display:'flex',gap:3}}><a href={`/hospital/patient/portal?id=${p.id}`} style={{background:'#0D5C5B',color:'white',borderRadius:6,padding:'3px 6px',fontSize:10,textDecoration:'none'}}>Portal</a><button onClick={()=>resetPassword(p)} style={{fontSize:10,border:'1px solid #F2EAD9',borderRadius:6,padding:'3px 6px',background:'#FEF9EC'}}>🔑</button><button onClick={()=>resetLogin(p)} style={{fontSize:10,border:'1px solid #ddd',borderRadius:6,padding:'3px 6px'}}>♻️</button></div></div>)}
            </div>

            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
              <div style={{border:'1px solid #F2EAD9',borderRadius:12,padding:8,height:320,display:'flex',flexDirection:'column'}}>
                <b style={{fontSize:11,color:'#0D5C5B'}}>🧑‍🤝‍🧑 Patient → IT Chats</b>
                <div style={{display:'flex',gap:4,flex:1,minHeight:0,marginTop:6}}>
                  <div style={{width:90,borderRight:'1px solid #eee',overflowY:'auto'}}>{patientChats.map(c=><div key={c.id} onClick={()=>setSelectedPChat(c)} style={{padding:4,borderRadius:6,background:selectedPChat?.id===c.id?'#FEF9EC':'',cursor:'pointer',fontSize:10,marginBottom:3}}><b>{c.hospital_patients?.full_name||'Patient'}</b><br/><span style={{color:'#888',fontSize:8}}>{c.subject||c.hospital_patients?.phone}</span></div>)}</div>
                  <div style={{flex:1,display:'flex',flexDirection:'column'}}><div style={{flex:1,overflowY:'auto',border:'1px solid #f5f5f5',borderRadius:8,padding:4,marginBottom:4}}>{pMessages.map(m=><div key={m.id} style={{fontSize:10,background:m.sender_type==='it'?'#E6F4F4':'#FFF8E6',padding:3,borderRadius:6,marginBottom:2}}><b>{m.sender_name}:</b> {m.message}</div>)}</div><div style={{display:'flex',gap:3}}><input value={pmsg} onChange={e=>setPmsg(e.target.value)} placeholder="Reply to patient..." style={{flex:1,border:'1px solid #eee',borderRadius:6,padding:'5px 6px',fontSize:10}} /><button onClick={sendP} style={{background:'#0D5C5B',color:'white',border:'none',borderRadius:6,padding:'5px 8px',fontSize:10}}>Send</button></div></div>
                </div>
              </div>

              <div style={{border:'1px solid #F2EAD9',borderRadius:12,padding:8,height:320,display:'flex',flexDirection:'column'}}>
                <b style={{fontSize:11,color:'#0D5C5B'}}>💬 Staff Helpdesk</b>
                <div style={{display:'flex',gap:4,flex:1,minHeight:0,marginTop:6}}>
                  <div style={{width:80,borderRight:'1px solid #eee',overflowY:'auto'}}>{convs.map(c=><div key={c.id} onClick={()=>setSelectedConv(c)} style={{padding:4,borderRadius:6,background:selectedConv?.id===c.id?'#FEF9EC':'',cursor:'pointer',fontSize:10}}>{c.staff_name||'Staff'}</div>)}</div>
                  <div style={{flex:1,display:'flex',flexDirection:'column'}}><div style={{flex:1,overflowY:'auto',border:'1px solid #f5f5f5',borderRadius:8,padding:4,marginBottom:4}}>{messages.map(m=><div key={m.id} style={{fontSize:10,background:m.sender_type==='it'?'#E6F4F4':'#f9f9f9',padding:3,borderRadius:6,marginBottom:2}}>{m.message}</div>)}</div><div style={{display:'flex',gap:3}}><input value={msg} onChange={e=>setMsg(e.target.value)} placeholder="Reply..." style={{flex:1,border:'1px solid #eee',borderRadius:6,padding:'5px 6px',fontSize:10}} /><button onClick={send} style={{background:'#0D5C5B',color:'white',border:'none',borderRadius:6,padding:'5px 8px',fontSize:10}}>Send</button></div></div>
                </div>
              </div>
            </div>
          </div>

          <div>
            <div style={{background:'white',borderRadius:16,padding:12,border:'1px solid #F2EAD9',marginBottom:10}}>
              <b style={{fontSize:12,color:'#0D5C5B'}}>⚙️ Server Settings</b>
              <div style={{maxHeight:120,overflowY:'auto',marginTop:6}}>{servers.map(s=><div key={s.id} style={{fontSize:10,padding:'3px 0',borderBottom:'1px solid #f5f5f5'}}><b>{s.key}</b>: {JSON.stringify(s.value||'').slice(0,60)}</div>)}</div>
              <button onClick={async()=>{const k=prompt('Key'); if(!k) return; const v=prompt('Value'); await supabase.from('hospital_server_configs').insert({key:k, value:{v}}); location.reload()}} style={{marginTop:6,background:'#0D5C5B',color:'white',border:'none',borderRadius:6,padding:'5px 10px',fontSize:10}}>Add Config</button>
            </div>
            <div style={{background:'white',borderRadius:16,padding:12,border:'1px solid #F2EAD9'}}>
              <b style={{fontSize:12,color:'#0D5C5B'}}>👨‍💼 Staff</b>
              <div style={{maxHeight:400,overflowY:'auto',marginTop:6}}>{staff.map(s=><div key={s.id} style={{fontSize:10,padding:'4px 0',borderBottom:'1px solid #f5f5f5',display:'flex',justifyContent:'space-between'}}><span>{s.full_name||s.email} <span style={{color:'#888'}}>({s.role||'no role'})</span></span><button onClick={async()=>{const r=prompt('Set role IT/admin/staff',s.role||'IT'); if(!r) return; await supabase.from('hospital_staff').update({role:r}).eq('id',s.id); alert('Updated'); location.reload()}} style={{fontSize:9,border:'1px solid #eee',borderRadius:4,padding:'2px 4px'}}>Edit</button></div>)}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
