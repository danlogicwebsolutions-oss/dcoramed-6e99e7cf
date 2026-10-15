import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { STAFF_ROLES } from '@/config/hospitalRoles'

function HospitalAdminPage(){
  const [staff,setStaff]=useState<any[]>([])
  const [email,setEmail]=useState('')
  const [role,setRole]=useState('IT')
  const [name,setName]=useState('')
  useEffect(()=>{(async()=>{ const {data}=await supabase.from('hospital_staff').select('*').order('created_at',{ascending:false}); setStaff(data||[]) })()},[])
  const addStaff=async()=>{
    if(!email) return alert('Enter email')
    const {error}=await supabase.from('hospital_staff').insert({email, role, full_name:name})
    if(error) alert(error.message); else { alert('Added: '+role); location.reload() }
  }
  const updateRole=async(id:string,nr:string)=>{ await supabase.from('hospital_staff').update({role:nr}).eq('id',id); location.reload() }
  return (
    <div style={{padding:16,background:'#FEF9EC',minHeight:'100vh'}}>
      <h1 style={{color:'#0D5C5B'}}>🏥 Admin - Add IT Role</h1>
      <div style={{background:'white',padding:16,borderRadius:12,border:'1px solid #F2EAD9',maxWidth:500,marginBottom:16}}>
        <input value={name} onChange={e=>setName(e.target.value)} placeholder="Full Name" style={{width:'100%',padding:8,marginBottom:8,borderRadius:8,border:'1px solid #ddd'}} />
        <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email" style={{width:'100%',padding:8,marginBottom:8,borderRadius:8,border:'1px solid #ddd'}} />
        <select value={role} onChange={e=>setRole(e.target.value)} style={{width:'100%',padding:10,marginBottom:12,borderRadius:8,border:'1px solid #ddd',background:'#E6F4F4',fontWeight:'bold'}}>
          {STAFF_ROLES.map(r=><option key={r.value} value={r.value}>{r.label}</option>)}
        </select>
        <button onClick={addStaff} style={{background:'#0D5C5B',color:'white',border:'none',padding:'10px',borderRadius:8,width:'100%'}}>Add Staff (IT Available)</button>
      </div>
      <div style={{background:'white',padding:16,borderRadius:12,border:'1px solid #F2EAD9'}}>
        <h3>Staff List - IT Role Now Shows ({staff.length})</h3>
        {staff.map(s=><div key={s.id} style={{display:'flex',justifyContent:'space-between',padding:'8px 0',borderBottom:'1px solid #f5f5f5'}}>
          <span style={{fontSize:13}}>{s.full_name||s.email} - <b style={{color:s.role==='IT'?'#0D5C5B':'#888',background:s.role==='IT'?'#E6F4F4':'#f5f5f5',padding:'2px 6px',borderRadius:4}}>{s.role}</b></span>
          <select value={s.role||''} onChange={e=>updateRole(s.id,e.target.value)} style={{fontSize:12,padding:4,borderRadius:6,border:'1px solid #0D5C5B'}}>{STAFF_ROLES.map(r=><option key={r.value} value={r.value}>{r.label}</option>)}</select>
        </div>)}
      </div>
    </div>
  )
}
export const Route = createFileRoute('/_authenticated/hospital-admin')({component: HospitalAdminPage})
