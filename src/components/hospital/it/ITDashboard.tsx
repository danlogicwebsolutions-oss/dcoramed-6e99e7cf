import { supabase } from '@/integrations/supabase/client'
import { useEffect, useState } from 'react'

export function ITDashboard(){
  const [stats,setStats]=useState<any>({})
  const [patients,setPatients]=useState<any[]>([])
  const [staff,setStaff]=useState<any[]>([])
  const [servers,setServers]=useState<any[]>([])
  const [convs,setConvs]=useState<any[]>([])
  const [q,setQ]=useState('')
  const [isIT,setIsIT]=useState(true)
  const [authChecked,setAuthChecked]=useState(false)

  useEffect(()=>{
    (async()=>{
      const {data:{user}} = await supabase.auth.getUser()
      const email = user?.email || localStorage.getItem('staff_email') || ''
      if(email){
        const {data} = await supabase.from('hospital_staff').select('role').ilike('email',email).maybeSingle()
        if(data &&!['IT','it','admin','super_admin'].includes(data.role||'')) setIsIT(false)
      }
      setAuthChecked(true)
    })()
  },[])

  useEffect(()=>{
    if(!authChecked) return
    ;(async()=>{
      const s = await supabase.from('view_it_dashboard').select('*').single()
      if(s.data) setStats(s.data)
      const p = await supabase.from('hospital_patients').select('*, hospitals(name)').order('created_at',{ascending:false}).limit(150)
      setPatients(p.data||[])
      const st = await supabase.from('hospital_staff').select('*').order('created_at',{ascending:false}).limit(150)
      setStaff(st.data||[])
      const cfg = await supabase.from('hospital_server_configs').select('*').order('created_at',{ascending:false}).limit(20)
      setServers(cfg.data||[])
      const c = await supabase.from('staff_conversations').select('*').order('created_at',{ascending:false}).limit(50)
      setConvs(c.data||[])
    })()
  },[authChecked])

  const resetPassword = async(p:any)=>{
    const cleaned=(p.phone||'').replace(/[^0-9]/g,''); const last4=cleaned.slice(-4)||'1234'
    const newPass=prompt(`Reset for ${p.full_name||p.first_name}? default ${last4}:`, last4); if(!newPass) return
    await supabase.from('hospital_patients').update({portal_default_password:newPass, portal_username:cleaned}).eq('id',p.id)
    await supabase.from('patient_portal_accounts').upsert({patient_id:p.id, hospital_id:p.hospital_id, phone:cleaned, username:cleaned, default_password:newPass},{onConflict:'phone'})
    alert(`✅ ${newPass}`)
  }

  const filtered = patients.filter(p=>!q || (p.full_name||'').toLowerCase().includes(q.toLowerCase()) || (p.phone||'').includes(q))

  if(!authChecked) return <div style={{padding:40}}>Checking IT access...</div>
  if(!isIT) return <div style={{padding:40}}><h2>IT Only</h2><p>Set role=IT in hospital_staff for {localStorage.getItem('staff_email')}</p></div>

  return (
    <div style={{background:'#FEF9EC',minHeight:'100vh',padding:16}}>
      <div style={{maxWidth:1300,margin:'0 auto'}}>
        <h1 style={{color:'#0D5C5B',fontSize:24}}>💻 IT - {stats.total_patients||0} Patients • {stats.total_staff||0} Staff</h1>
        <div style={{display:'grid',gridTemplateColumns:'1.2fr 0.8fr',gap:12,marginTop:12}}>
          <div style={{background:'white',borderRadius:16,padding:12,border:'1px solid #F2EAD9'}}>
            <div style={{display:'flex',justifyContent:'space-between'}}><b>👥 Patients (No Wallet)</b><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search" style={{border:'1px solid #eee',borderRadius:8,padding:'5px 8px',fontSize:11}} /></div>
            <div style={{maxHeight:600,overflowY:'auto',marginTop:8}}>{filtered.map(p=><div key={p.id} style={{display:'flex',justifyContent:'space-between',padding:'8px 0',borderBottom:'1px solid #f5f5f5'}}><div style={{fontSize:11}}><b>{p.full_name}</b> {p.phone}<div style={{fontSize:9,color:'#aaa'}}>User:{p.portal_username||p.phone}</div></div><div style={{display:'flex',gap:4}}><a href={`/hospital/patient/portal?id=${p.id}`} style={{background:'#0D5C5B',color:'white',borderRadius:6,padding:'3px 6px',fontSize:10,textDecoration:'none'}}>Portal</a><button onClick={()=>resetPassword(p)} style={{fontSize:10,border:'1px solid #F2EAD9',borderRadius:6,padding:'3px 6px',background:'#FEF9EC'}}>🔑 Reset</button></div></div>)}</div>
          </div>
          <div>
            <div style={{background:'white',borderRadius:16,padding:12,border:'1px solid #F2EAD9',marginBottom:10}}><b>⚙️ Server</b><div>{servers.map(s=><div key={s.id} style={{fontSize:10,padding:'3px 0'}}>{s.key}</div>)}</div></div>
            <div style={{background:'white',borderRadius:16,padding:12,border:'1px solid #F2EAD9'}}><b>👨‍💼 Staff Roles</b><div style={{maxHeight:500,overflowY:'auto'}}>{staff.map(s=><div key={s.id} style={{fontSize:11,display:'flex',justifyContent:'space-between',padding:'4px 0',borderBottom:'1px solid #f5f5f5'}}><span>{s.full_name||s.email} <b style={{color:s.role==='IT'?'#0D5C5B':'#888'}}>({s.role})</b></span><button onClick={async()=>{const r=prompt('Set role (IT/admin/doctor/receptionist/pharmacist/cashier/lab_tech)',s.role); if(!r) return; await supabase.from('hospital_staff').update({role:r}).eq('id',s.id); location.reload()}} style={{fontSize:9,border:'1px solid #eee',borderRadius:4}}>Edit</button></div>)}</div></div>
          </div>
        </div>
      </div>
    </div>
  )
}
