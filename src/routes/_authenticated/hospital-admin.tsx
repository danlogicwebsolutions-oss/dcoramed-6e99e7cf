import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { STAFF_ROLES } from '@/config/hospitalRoles'

function HospitalAdminPage(){
  const [staff,setStaff]=useState<any[]>([])
  const [email,setEmail]=useState('')
  const [role,setRole]=useState('IT')
  const [name,setName]=useState('')
  const [myHospitalId,setMyHospitalId]=useState<string>('')

  useEffect(()=>{
    (async()=>{
      const {data:{user}} = await supabase.auth.getUser()
      const myEmail = user?.email || localStorage.getItem('staff_email') || ''
      if(myEmail){
        const {data} = await supabase.from('hospital_staff').select('hospital_id').ilike('email', myEmail).maybeSingle()
        if(data?.hospital_id) setMyHospitalId(data.hospital_id)
      }
      if(!myHospitalId){
        const {data:hosp} = await supabase.from('hospitals').select('id').limit(1).single()
        if(hosp?.id) setMyHospitalId(hosp.id)
      }
      const {data} = await supabase.from('hospital_staff').select('*').order('created_at',{ascending:false})
      setStaff(data||[])
    })()
  },[])

  const addStaff=async()=>{
    if(!email) return alert('Enter email')
    if(!myHospitalId) return alert('No hospital_id')
    
    const {error}=await supabase.from('hospital_staff').insert({
      email, 
      role: role,
      job_role: role,
      full_name: name,
      hospital_id: myHospitalId
    })
    if(error) {
      alert('Error: '+error.message+'\n\nTrying alternative column names...')
      // Try with both role variations
      const {error:err2}=await supabase.from('hospital_staff').insert({
        email, 
        job_role: role,
        full_name: name,
        hospital_id: myHospitalId,
        staff_role: role,
        department: role
      })
      if(err2) alert('Failed: '+err2.message)
      else { alert('✅ Added IT staff (alt)'); location.reload() }
    } else { 
      alert('✅ IT Staff Added!'); 
      location.reload() 
    }
  }

  const updateRole=async(id:string,nr:string)=>{
    await supabase.from('hospital_staff').update({role:nr, job_role:nr}).eq('id',id)
    location.reload()
  }

  return (
    <div style={{padding:16,background:'#FEF9EC',minHeight:'100vh'}}>
      <h1 style={{color:'#0D5C5B'}}>🏥 Admin - IT Fix</h1>
      <p style={{fontSize:12}}>Hospital ID: {myHospitalId?.slice(0,8) || 'Loading...'}</p>
      <div style={{background:'white',padding:16,borderRadius:12,border:'1px solid #F2EAD9',maxWidth:500,marginBottom:16}}>
        <input value={name} onChange={e=>setName(e.target.value)} placeholder="Full Name" style={{width:'100%',padding:8,marginBottom:8,borderRadius:8,border:'1px solid #ddd'}} />
        <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email" style={{width:'100%',padding:8,marginBottom:8,borderRadius:8,border:'1px solid #ddd'}} />
        <select value={role} onChange={e=>setRole(e.target.value)} style={{width:'100%',padding:10,marginBottom:12,borderRadius:8,border:'2px solid #0D5C5B',background:'#E6F4F4'}}>
          {STAFF_ROLES.map(r=><option key={r.value} value={r.value}>{r.label}</option>)}
        </select>
        <button onClick={addStaff} style={{background:'#0D5C5B',color:'white',border:'none',padding:'10px',borderRadius:8,width:'100%'}}>Add IT Staff (Fix job_role)</button>
      </div>
      <div style={{background:'white',padding:16,borderRadius:12,border:'1px solid #F2EAD9'}}>
        {staff.map(s=><div key={s.id} style={{display:'flex',justifyContent:'space-between',padding:'8px 0',borderBottom:'1px solid #eee'}}><span style={{fontSize:11}}>{s.email} <b>({s.job_role||s.role})</b></span><select value={s.job_role||s.role||''} onChange={e=>updateRole(s.id,e.target.value)} style={{fontSize:11,padding:4}}>{STAFF_ROLES.map(r=><option key={r.value} value={r.value}>{r.label}</option>)}</select></div>)}
      </div>
    </div>
  )
}
export const Route = createFileRoute('/_authenticated/hospital-admin')({component: HospitalAdminPage})
