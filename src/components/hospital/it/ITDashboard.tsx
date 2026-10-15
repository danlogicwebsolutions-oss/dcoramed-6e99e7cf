import { supabase } from '@/integrations/supabase/client'
import { useEffect, useState } from 'react'
export function ITDashboard(){
  const [patients,setPatients]=useState<any[]>([])
  const [staff,setStaff]=useState<any[]>([])
  const [q,setQ]=useState('')
  const [stats,setStats]=useState<any>({})
  useEffect(()=>{(async()=>{
    const s=await supabase.from('view_it_dashboard').select('*').single()
    if(s.data) setStats(s.data)
    const p=await supabase.from('hospital_patients').select('*').order('created_at',{ascending:false}).limit(150)
    setPatients(p.data||[])
    const st=await supabase.from('hospital_staff').select('*').order('created_at',{ascending:false}).limit(150)
    setStaff(st.data||[])
  })()},[])
  const filtered=patients.filter(p=>!q||(p.full_name||'').toLowerCase().includes(q.toLowerCase()))
  const resetPass=async(p:any)=>{
    const cleaned=(p.phone||'').replace(/[^0-9]/g,''); const last4=cleaned.slice(-4)||'1234'
    const np=prompt(`Reset ${p.full_name}?`,last4); if(!np) return
    await supabase.from('hospital_patients').update({portal_default_password:np, portal_username:cleaned}).eq('id',p.id)
    alert('Reset to '+np)
  }
  return (
    <div style={{background:'#FEF9EC',minHeight:'100vh',padding:16}}>
      <h1 style={{color:'#0D5C5B'}}>💻 IT Center - {stats.total_patients||0} Patients</h1>
      <div style={{display:'grid',gridTemplateColumns:'1.2fr 0.8fr',gap:12}}>
        <div style={{background:'white',padding:12,borderRadius:12,border:'1px solid #F2EAD9'}}>
          <div style={{display:'flex',justifyContent:'space-between'}}><b>Patients (No Wallet)</b><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search" style={{padding:6,borderRadius:8,border:'1px solid #ddd'}} /></div>
          <div style={{maxHeight:600,overflowY:'auto',marginTop:8}}>{filtered.map(p=><div key={p.id} style={{display:'flex',justifyContent:'space-between',padding:'8px 0',borderBottom:'1px solid #eee'}}><span style={{fontSize:12}}><b>{p.full_name}</b> {p.phone}</span><button onClick={()=>resetPass(p)} style={{fontSize:10,padding:'4px 8px',borderRadius:6,border:'1px solid #F2EAD9'}}>🔑 Reset</button></div>)}</div>
        </div>
        <div style={{background:'white',padding:12,borderRadius:12,border:'1px solid #F2EAD9'}}>
          <b>Staff - IT Role Enabled</b>
          <div style={{marginTop:8}}>{staff.map(s=><div key={s.id} style={{fontSize:12,padding:'6px 0',borderBottom:'1px solid #f5f5f5',display:'flex',justifyContent:'space-between'}}><span>{s.email} <b style={{color:s.role==='IT'?'#0D5C5B':'#888'}}>({s.role})</b></span><button onClick={async()=>{const r=prompt('Set role IT/admin/doctor/receptionist',s.role); if(!r) return; await supabase.from('hospital_staff').update({role:r}).eq('id',s.id); location.reload()}} style={{fontSize:10}}>Edit</button></div>)}</div>
        </div>
      </div>
    </div>
  )
}
