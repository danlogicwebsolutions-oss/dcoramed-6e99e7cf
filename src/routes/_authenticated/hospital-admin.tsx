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
      // Get my hospital_id from current logged in staff
      const {data:{user}} = await supabase.auth.getUser()
      const myEmail = user?.email || localStorage.getItem('staff_email') || ''
      if(myEmail){
        const {data} = await supabase.from('hospital_staff').select('hospital_id').ilike('email', myEmail).maybeSingle()
        if(data?.hospital_id) setMyHospitalId(data.hospital_id)
      }
      // If still empty, get first hospital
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
    if(!myHospitalId) return alert('No hospital_id found - add hospital first')
    
    console.log('Adding staff to hospital:', myHospitalId)
    const {error}=await supabase.from('hospital_staff').insert({
      email, 
      role, 
      full_name:name,
      hospital_id: myHospitalId
    })
    if(error) {
      alert('Error: '+error.message)
      console.error(error)
    } else { 
      alert('✅ Added: '+role+' to hospital '+myHospitalId); 
      location.reload() 
    }
  }

  const updateRole=async(id:string,nr:string)=>{
    await supabase.from('hospital_staff').update({role:nr}).eq('id',id)
    location.reload()
  }

  return (
    <div style={{padding:16,background:'#FEF9EC',minHeight:'100vh'}}>
      <h1 style={{color:'#0D5C5B'}}>🏥 Admin - IT Role</h1>
      <p style={{fontSize:12,color:'#666'}}>Hospital ID: {myHospitalId || 'Loading...'}</p>
      <div style={{background:'white',padding:16,borderRadius:12,border:'1px solid #F2EAD9',maxWidth:500,marginBottom:16}}>
        <input value={name} onChange={e=>setName(e.target.value)} placeholder="Full Name" style={{width:'100%',padding:8,marginBottom:8,borderRadius:8,border:'1px solid #ddd'}} />
        <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email" style={{width:'100%',padding:8,marginBottom:8,borderRadius:8,border:'1px solid #ddd'}} />
        <select value={role} onChange={e=>setRole(e.target.value)} style={{width:'100%',padding:10,marginBottom:12,borderRadius:8,border:'2px solid #0D5C5B',background:'#E6F4F4',fontWeight:'bold'}}>
          {STAFF_ROLES.map(r=><option key={r.value} value={r.value}>{r.label}</option>)}
        </select>
        <button onClick={addStaff} disabled={!myHospitalId} style={{background:myHospitalId?'#0D5C5B':'#ccc',color:'white',border:'none',padding:'10px',borderRadius:8,width:'100%'}}>
          {myHospitalId ? `Add Staff to ${myHospitalId.slice(0,8)}...` : 'Loading Hospital...'}
        </button>
      </div>
      <div style={{background:'white',padding:16,borderRadius:12,border:'1px solid #F2EAD9'}}>
        <h3>Staff ({staff.length}) - Hospital: {myHospitalId?.slice(0,8)}</h3>
        {staff.map(s=><div key={s.id} style={{display:'flex',justifyContent:'space-between',padding:'8px 0',borderBottom:'1px solid #f5f5f5'}}>
          <span style={{fontSize:12}}>{s.full_name||s.email} - {s.email} <b style={{color:s.role==='IT'?'#0D5C5B':'#888'}}>({s.role})</b> <span style={{fontSize:9,color:'#aaa'}}>{s.hospital_id?.slice(0,6)}</span></span>
          <select value={s.role||''} onChange={e=>updateRole(s.id,e.target.value)} style={{fontSize:11,padding:4,borderRadius:6}}>{STAFF_ROLES.map(r=><option key={r.value} value={r.value}>{r.label}</option>)}</select>
        </div>)}
      </div>
    </div>
  )
}
export const Route = createFileRoute('/_authenticated/hospital-admin')({component: HospitalAdminPage})
