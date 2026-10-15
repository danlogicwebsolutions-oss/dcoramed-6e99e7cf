import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { STAFF_ROLES } from '@/config/hospitalRoles'
function HospitalAdminPage(){
  const [staff,setStaff]=useState<any[]>([])
  const [email,setEmail]=useState('')
  const [role,setRole]=useState('IT')
  const [name,setName]=useState('')
  const [hid,setHid]=useState('')
  useEffect(()=>{(async()=>{
    const {data:{user}}=await supabase.auth.getUser()
    const {data}=await supabase.from('hospital_staff').select('hospital_id').eq('email', user?.email||'').maybeSingle()
    if(data?.hospital_id) setHid(data.hospital_id)
    else { const {data:h}=await supabase.from('hospitals').select('id').limit(1).single(); if(h?.id) setHid(h.id) }
    const {data:s}=await supabase.from('hospital_staff').select('*').order('created_at',{ascending:false}); setStaff(s||[])
  })()},[])
  const add=async()=>{
    if(!email||!hid) return alert('Need email and hospital_id')
    const {error}=await supabase.from('hospital_staff').insert({email, job_role:role, full_name:name, hospital_id:hid})
    if(error) alert('Error: '+error.message)
    else { alert('✅ Added: '+role); location.reload() }
  }
  const update=async(id:string,nr:string)=>{ await supabase.from('hospital_staff').update({job_role:nr}).eq('id',id); location.reload() }
  return (
    <div style={{padding:16,background:'#FEF9EC',minHeight:'100vh'}}>
      <h1 style={{color:'#0D5C5B'}}>🏥 Admin - IT Ready ✅</h1>
      <p style={{fontSize:12}}>Hospital: {hid?.slice(0,8)}</p>
      <div style={{background:'white',padding:16,borderRadius:12,maxWidth:500,marginBottom:16,border:'1px solid #F2EAD9'}}>
        <input value={name} onChange={e=>setName(e.target.value)} placeholder="Full Name" style={{width:'100%',padding:8,marginBottom:8,borderRadius:8,border:'1px solid #ddd'}}/>
        <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email" style={{width:'100%',padding:8,marginBottom:8,borderRadius:8,border:'1px solid #ddd'}}/>
        <select value={role} onChange={e=>setRole(e.target.value)} style={{width:'100%',padding:10,marginBottom:12,borderRadius:8,border:'2px solid #0D5C5B',background:'#E6F4F4',fontWeight:'bold'}}>
          {STAFF_ROLES.map(r=><option key={r.value} value={r.value}>{r.label}</option>)}
        </select>
        <button onClick={add} style={{background:'#0D5C5B',color:'white',padding:10,width:'100%',borderRadius:8,border:'none'}}>Add Staff</button>
      </div>
      <div style={{background:'white',padding:16,borderRadius:12,border:'1px solid #F2EAD9'}}>
        {staff.map((s:any)=><div key={s.id} style={{display:'flex',justifyContent:'space-between',padding:'8px 0',borderBottom:'1px solid #eee'}}><span style={{fontSize:12}}>{s.email} <b>({s.job_role})</b></span><select value={s.job_role||''} onChange={e=>update(s.id,e.target.value)} style={{fontSize:11}}>{STAFF_ROLES.map(r=><option key={r.value} value={r.value}>{r.label}</option>)}</select></div>)}
      </div>
    </div>
  )
}
export const Route=createFileRoute('/_authenticated/hospital-admin')({component:HospitalAdminPage})
