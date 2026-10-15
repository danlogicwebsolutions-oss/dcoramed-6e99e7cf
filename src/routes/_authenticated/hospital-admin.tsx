import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { STAFF_ROLES } from '@/config/hospitalRoles'

function HospitalAdminPage(){
  const [staff,setStaff]=useState<any[]>([])
  const [email,setEmail]=useState('')
  const [role,setRole]=useState('receptionist')
  const [name,setName]=useState('')

  useEffect(()=>{(async()=>{ const {data}=await supabase.from('hospital_staff').select('*').order('created_at',{ascending:false}); setStaff(data||[]) })()},[])

  const addStaff = async()=>{
    if(!email) return alert('Enter email')
    const {error}=await supabase.from('hospital_staff').insert({email, role, full_name:name})
    if(error) alert(error.message); else { alert('Staff added: '+role); location.reload() }
  }

  const updateRole = async(id:string, newRole:string)=>{
    await supabase.from('hospital_staff').update({role:newRole}).eq('id',id)
    alert('Updated to '+newRole); location.reload()
  }

  return (
    <div style={{padding:16, background:'#FEF9EC', minHeight:'100vh'}}>
      <h1 style={{color:'#0D5C5B'}}>🏥 Hospital Admin - Staff Management</h1>
      
      <div style={{background:'white',padding:16,borderRadius:12,border:'1px solid #F2EAD9',marginBottom:16,maxWidth:500}}>
        <h3>Add Staff</h3>
        <input value={name} onChange={e=>setName(e.target.value)} placeholder="Full Name" style={{width:'100%',padding:8,marginBottom:8,borderRadius:8,border:'1px solid #ddd'}} />
        <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email" style={{width:'100%',padding:8,marginBottom:8,borderRadius:8,border:'1px solid #ddd'}} />
        <select value={role} onChange={e=>setRole(e.target.value)} style={{width:'100%',padding:8,marginBottom:12,borderRadius:8,border:'1px solid #ddd'}}>
          {STAFF_ROLES.map(r=><option key={r.value} value={r.value}>{r.label}</option>)}
        </select>
        <button onClick={addStaff} style={{background:'#0D5C5B',color:'white',border:'none',padding:'10px 16px',borderRadius:8,width:'100%'}}>Add Staff</button>
      </div>

      <div style={{background:'white',padding:16,borderRadius:12,border:'1px solid #F2EAD9'}}>
        <h3>All Staff ({staff.length})</h3>
        {staff.map(s=><div key={s.id} style={{display:'flex',justifyContent:'space-between',padding:'8px 0',borderBottom:'1px solid #f5f5f5'}}>
          <div style={{fontSize:13}}><b>{s.full_name||s.email}</b> - {s.email} <span style={{background:s.role==='IT'?'#0D5C5B':'#eee',color:s.role==='IT'?'white':'#333',padding:'2px 6px',borderRadius:4,fontSize:10}}>{s.role}</span></div>
          <select value={s.role||''} onChange={e=>updateRole(s.id, e.target.value)} style={{fontSize:12,padding:'4px',borderRadius:6}}>
            {STAFF_ROLES.map(r=><option key={r.value} value={r.value}>{r.label}</option>)}
          </select>
        </div>)}
      </div>
    </div>
  )
}

export const Route = createFileRoute('/_authenticated/hospital-admin')({component: HospitalAdminPage})
