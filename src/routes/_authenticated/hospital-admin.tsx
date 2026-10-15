// @ts-nocheck
import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { STAFF_ROLES } from '@/config/hospitalRoles'
import { OPTIONAL_PERMISSIONS } from '@/config/itPermissions'

function HospitalAdminPage(){
  const [tab,setTab]=useState('hospital')
  const [hospital,setHospital]=useState<any>({})
  const [staff,setStaff]=useState<any[]>([])
  const [form,setForm]=useState({name:'',email:'',role:'receptionist'})
  const [loading,setLoading]=useState(true)

  useEffect(()=>{(async()=>{
    setLoading(true)
    const {data:{user}} = await supabase.auth.getUser()
    let hid=''
    const {data:my} = await (supabase as any).from('hospital_staff').select('hospital_id').eq('email', user?.email||'').maybeSingle()
    if(my?.hospital_id) hid=my.hospital_id
    const q = hid ? (supabase as any).from('hospitals').select('*').eq('id',hid).single() : (supabase as any).from('hospitals').select('*').limit(1).single()
    const {data:h} = await q
    if(h){ setHospital(h); hid=h.id }
    const {data:s} = await (supabase as any).from('hospital_staff').select('*').eq('hospital_id',hid).order('created_at',{ascending:false})
    setStaff(s||[]); setLoading(false)
  })()},[])

  const saveHospital=async()=>{
    const {error}=await (supabase as any).from('hospitals').update({name:hospital.name,address:hospital.address,phone:hospital.phone,email:hospital.email,description:hospital.description}).eq('id',hospital.id)
    if(error) alert(error.message); else alert('✅ Hospital Saved - Full Access')
  }
  const saveBank=async()=>{
    const {error}=await (supabase as any).from('hospitals').update({bank_name:hospital.bank_name,account_name:hospital.account_name,account_number:hospital.account_number}).eq('id',hospital.id)
    if(error) alert(error.message); else alert('✅ Bank Saved')
  }
  const addStaff=async()=>{
    if(!form.email) return alert('Email required')
    const {error}=await (supabase as any).from('hospital_staff').insert({full_name:form.name,email:form.email,job_role:form.role,hospital_id:hospital.id})
    if(error) alert(error.message); else { alert(`✅ ${form.role} Added`); location.reload() }
  }
  const togglePerm=async(s:any, pid:string)=>{
    const cur=s.extra_permissions||[]
    const upd=cur.includes(pid)?cur.filter((p:string)=>p!==pid):[...cur,pid]
    await (supabase as any).from('hospital_staff').update({extra_permissions:upd}).eq('id',s.id)
    setStaff(staff.map(x=>x.id===s.id?{...x,extra_permissions:upd}:x))
  }

  if(loading) return <div>Loading Admin...</div>
  return (
    <div style={{padding:16,background:'#FEF9EC',minHeight:'100vh'}}>
      <h1 style={{fontSize:24,fontWeight:900,color:'#0D5C5B'}}>🏥 Hospital Admin Profile - FULL ACCESS</h1>
      <p style={{fontSize:12,color:'#666',marginBottom:12}}>You can: Edit Hospital | Bank | Register ANY Staff (incl. IT) | Grant Extra Permissions | View All Departments</p>
      <div style={{display:'flex',gap:8,marginBottom:16,flexWrap:'wrap'}}>
        <button onClick={()=>setTab('hospital')} style={{padding:'8px 14px',borderRadius:8,background:tab==='hospital'?'#0D5C5B':'white',color:tab==='hospital'?'white':'#0D5C5B',border:'1px solid #0D5C5B'}}>🏥 Hospital Info</button>
        <button onClick={()=>setTab('bank')} style={{padding:'8px 14px',borderRadius:8,background:tab==='bank'?'#0D5C5B':'white',color:tab==='bank'?'white':'#0D5C5B',border:'1px solid #0D5C5B'}}>🏦 Bank Settings</button>
        <button onClick={()=>setTab('staff')} style={{padding:'8px 14px',borderRadius:8,background:tab==='staff'?'#0D5C5B':'white',color:tab==='staff'?'white':'#0D5C5B',border:'1px solid #0D5C5B'}}>👥 All Staff + IT + Permissions</button>
      </div>

      {tab==='hospital' && <div style={{background:'white',padding:16,borderRadius:12,boxShadow:'0 1px 3px rgba(0,0,0,0.1)'}}><label>Name</label><input value={hospital.name||''} onChange={e=>setHospital({...hospital,name:e.target.value})} style={{width:'100%',padding:10,marginBottom:8}}/><label>Address</label><input value={hospital.address||''} onChange={e=>setHospital({...hospital,address:e.target.value})} style={{width:'100%',padding:10,marginBottom:8}}/><button onClick={saveHospital} style={{background:'#0D5C5B',color:'white',padding:12,width:'100%',borderRadius:8,marginTop:8}}>Save Hospital (Full Access)</button></div>}
      {tab==='bank' && <div style={{background:'white',padding:16,borderRadius:12}}><input value={hospital.bank_name||''} onChange={e=>setHospital({...hospital,bank_name:e.target.value})} placeholder="Bank Name" style={{width:'100%',padding:10,marginBottom:8}}/><input value={hospital.account_name||''} onChange={e=>setHospital({...hospital,account_name:e.target.value})} placeholder="Account Name" style={{width:'100%',padding:10,marginBottom:8}}/><input value={hospital.account_number||''} onChange={e=>setHospital({...hospital,account_number:e.target.value})} placeholder="Account Number" style={{width:'100%',padding:10,marginBottom:8}}/><button onClick={saveBank} style={{background:'#0D5C5B',color:'white',padding:12,width:'100%',borderRadius:8}}>Save Bank (Admin Only)</button></div>}
      {tab==='staff' && <div><div style={{background:'white',padding:16,borderRadius:12,marginBottom:12}}><h3>Register ANY Staff (Including IT)</h3><input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Full Name" style={{width:'100%',padding:10,marginBottom:8}}/><input value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="Email" style={{width:'100%',padding:10,marginBottom:8}}/><select value={form.role} onChange={e=>setForm({...form,role:e.target.value})} style={{width:'100%',padding:10,marginBottom:8}}>{STAFF_ROLES.map((r:any)=><option key={r.value} value={r.value}>{r.label}</option>)}</select><button onClick={addStaff} style={{background:'#0D5C5B',color:'white',padding:12,width:'100%',borderRadius:8}}>Register Staff (Full Access)</button></div><div style={{background:'white',padding:16,borderRadius:12}}><h3>Staff List - Grant Extra Permissions to IT</h3>{staff.map((s:any)=><div key={s.id} style={{padding:'10px 0',borderBottom:'1px solid #eee'}}><b>{s.full_name||s.email}</b> - {s.job_role} {s.job_role==='IT' && <div style={{marginTop:6,background:'#F0FDF4',padding:8,borderRadius:8}}><p style={{fontSize:11,marginBottom:4}}>IT Base: Server + Register Staff + Chats (Auto). Grant Optional:</p><div style={{display:'flex',flexWrap:'wrap',gap:4}}>{OPTIONAL_PERMISSIONS.map((p:any)=>{const has=(s.extra_permissions||[]).includes(p.id); return <label key={p.id} style={{fontSize:11,background:has?'#0D5C5B':'#E5E7EB',color:has?'white':'black',padding:'4px 8px',borderRadius:12,cursor:'pointer'}}><input type="checkbox" checked={has} onChange={()=>togglePerm(s,p.id)} style={{marginRight:4}}/>{p.label}</label>})}</div></div>}</div>)}</div></div>}
    </div>
  )
}
export const Route = createFileRoute('/_authenticated/hospital-admin')({component: HospitalAdminPage})
