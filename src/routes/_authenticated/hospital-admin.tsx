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
  const [email,setEmail]=useState('')
  const [role,setRole]=useState('IT')
  const [name,setName]=useState('')
  const [loading,setLoading]=useState(true)

  const loadData=async()=>{
    setLoading(true)
    const {data:{user}} = await supabase.auth.getUser()
    let hid=''
    if(user?.email){
      const {data} = await (supabase as any).from('hospital_staff').select('hospital_id').eq('email', user.email).maybeSingle()
      if(data?.hospital_id) hid=data.hospital_id
    }
    if(!hid){
      const {data:h} = await (supabase as any).from('hospitals').select('*').limit(1).single()
      if(h){ setHospital(h); hid=h.id }
    } else {
      const {data:h} = await (supabase as any).from('hospitals').select('*').eq('id', hid).single()
      if(h) setHospital(h)
    }
    const {data:s} = await (supabase as any).from('hospital_staff').select('*').eq('hospital_id', hid).order('created_at',{ascending:false})
    setStaff(s||[])
    setLoading(false)
  }
  useEffect(()=>{ loadData() },[])
  const saveHospital=async()=>{ const {error}=await (supabase as any).from('hospitals').update({name:hospital.name,address:hospital.address,phone:hospital.phone,email:hospital.email}).eq('id', hospital.id); if(error) alert(error.message); else alert('✅ Saved') }
  const saveBank=async()=>{ const {error}=await (supabase as any).from('hospitals').update({bank_name:hospital.bank_name,account_name:hospital.account_name,account_number:hospital.account_number}).eq('id', hospital.id); if(error) alert(error.message); else alert('✅ Bank Saved') }
  const addStaff=async()=>{ if(!email) return alert('Email required'); const {error}=await (supabase as any).from('hospital_staff').insert({email, job_role:role, full_name:name, hospital_id:hospital.id}); if(error) alert(error.message); else { alert('✅ Added'); loadData() } }
  const toggleExtra=async(s:any, perm:string)=>{ const cur=s.extra_permissions||[]; const upd=cur.includes(perm)?cur.filter((p:string)=>p!==perm):[...cur,perm]; await (supabase as any).from('hospital_staff').update({extra_permissions:upd}).eq('id',s.id); loadData() }
  if(loading) return <div>Loading...</div>
  return (
    <div style={{padding:16,background:'#FEF9EC',minHeight:'100vh'}}>
      <h1 style={{color:'#0D5C5B'}}>🏥 Hospital Admin - Full + IT</h1>
      <div style={{display:'flex',gap:8,marginBottom:16}}>
        <button onClick={()=>setTab('hospital')} style={{padding:8,background:tab==='hospital'?'#0D5C5B':'white',color:tab==='hospital'?'white':'#0D5C5B'}}>Hospital</button>
        <button onClick={()=>setTab('bank')} style={{padding:8,background:tab==='bank'?'#0D5C5B':'white',color:tab==='bank'?'white':'#0D5C5B'}}>Bank</button>
        <button onClick={()=>setTab('staff')} style={{padding:8,background:tab==='staff'?'#0D5C5B':'white',color:tab==='staff'?'white':'#0D5C5B'}}>Staff + IT</button>
      </div>
      {tab==='hospital' && <div style={{background:'white',padding:16,borderRadius:12}}><input value={hospital.name||''} onChange={e=>setHospital({...hospital,name:e.target.value})} placeholder="Name" style={{width:'100%',padding:10,marginBottom:8}}/><button onClick={saveHospital} style={{background:'#0D5C5B',color:'white',padding:12,width:'100%'}}>Save Hospital</button></div>}
      {tab==='bank' && <div style={{background:'white',padding:16,borderRadius:12}}><input value={hospital.bank_name||''} onChange={e=>setHospital({...hospital,bank_name:e.target.value})} placeholder="Bank Name" style={{width:'100%',padding:10,marginBottom:8}}/><input value={hospital.account_name||''} onChange={e=>setHospital({...hospital,account_name:e.target.value})} placeholder="Account Name" style={{width:'100%',padding:10,marginBottom:8}}/><input value={hospital.account_number||''} onChange={e=>setHospital({...hospital,account_number:e.target.value})} placeholder="Account No" style={{width:'100%',padding:10,marginBottom:8}}/><button onClick={saveBank} style={{background:'#0D5C5B',color:'white',padding:12,width:'100%'}}>Save Bank</button></div>}
      {tab==='staff' && <div><div style={{background:'white',padding:16,borderRadius:12,marginBottom:12}}><input value={name} onChange={e=>setName(e.target.value)} placeholder="Full Name" style={{width:'100%',padding:10,marginBottom:8}}/><input value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email" style={{width:'100%',padding:10,marginBottom:8}}/><select value={role} onChange={e=>setRole(e.target.value)} style={{width:'100%',padding:10,marginBottom:8}}>{STAFF_ROLES.map((r:any)=><option key={r.value} value={r.value}>{r.label}</option>)}</select><button onClick={addStaff} style={{background:'#0D5C5B',color:'white',padding:12,width:'100%'}}>Add Staff</button></div><div style={{background:'white',padding:16,borderRadius:12}}>{staff.map((s:any)=><div key={s.id} style={{padding:'8px 0',borderBottom:'1px solid #eee'}}><b>{s.full_name||s.email}</b> ({s.job_role}) {s.job_role==='IT' && <div style={{marginTop:6}}>{OPTIONAL_PERMISSIONS.map((p:any)=>{const has=(s.extra_permissions||[]).includes(p.id); return <label key={p.id} style={{fontSize:11,background:has?'#0D5C5B':'#eee',color:has?'white':'black',padding:'2px 6px',marginRight:4,borderRadius:8}}><input type="checkbox" checked={has} onChange={()=>toggleExtra(s,p.id)}/>{p.label}</label>})}</div>}</div>)}</div></div>}
    </div>
  )
}
export const Route = createFileRoute('/_authenticated/hospital-admin')({component: HospitalAdminPage})
