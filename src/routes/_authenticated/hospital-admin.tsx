import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { STAFF_ROLES } from '@/config/hospitalRoles'
import { OPTIONAL_PERMISSIONS } from '@/config/itPermissions'

function HospitalAdminPage(){
  const [tab,setTab]=useState<'hospital'|'bank'|'staff'>('hospital')
  const [hospital,setHospital]=useState<any>({})
  const [staff,setStaff]=useState<any[]>([])
  const [email,setEmail]=useState('')
  const [role,setRole]=useState('IT')
  const [name,setName]=useState('')
  const [loading,setLoading]=useState(true)
  const [saving,setSaving]=useState(false)

  const loadData=async()=>{
    setLoading(true)
    const {data:{user}} = await supabase.auth.getUser()
    let hid = ''
    if(user?.email){
      const {data} = await supabase.from('hospital_staff').select('hospital_id').eq('email', user.email).maybeSingle()
      if(data?.hospital_id) hid = data.hospital_id
    }
    if(!hid){
      const {data:h} = await supabase.from('hospitals').select('*').limit(1).single()
      if(h){ setHospital(h); hid = h.id }
    } else {
      const {data:h} = await supabase.from('hospitals').select('*').eq('id', hid).single()
      if(h) setHospital(h)
    }
    const {data:s} = await supabase.from('hospital_staff').select('*').eq('hospital_id', hid).order('created_at',{ascending:false})
    setStaff(s||[])
    setLoading(false)
  }
  useEffect(()=>{ loadData() },[])

  const saveHospital=async()=>{
    setSaving(true)
    const {error} = await supabase.from('hospitals').update({name:hospital.name,address:hospital.address,phone:hospital.phone,email:hospital.email,city:hospital.city,state:hospital.state}).eq('id', hospital.id)
    if(error) alert(error.message); else alert('✅ Hospital Saved')
    setSaving(false)
  }
  const saveBank=async()=>{
    setSaving(true)
    const {error} = await supabase.from('hospitals').update({bank_name:hospital.bank_name,account_name:hospital.account_name,account_number:hospital.account_number,bank_code:hospital.bank_code}).eq('id', hospital.id)
    if(error) alert(error.message); else alert('✅ Bank Saved')
    setSaving(false)
  }
  const addStaff=async()=>{
    if(!email) return alert('Email required')
    const {error}=await supabase.from('hospital_staff').insert({email, job_role:role, full_name:name, hospital_id:hospital.id, extra_permissions: role==='IT'? [] : null})
    if(error) alert(error.message); else { alert('✅ Added: '+role); setEmail(''); setName(''); loadData() }
  }
  const updateRole=async(id:string,nr:string)=>{ await supabase.from('hospital_staff').update({job_role:nr}).eq('id',id); loadData() }
  const toggleExtraPerm=async(staffMember:any, permId:string)=>{
    const current = staffMember.extra_permissions || []
    const updated = current.includes(permId) ? current.filter((p:string)=>p!==permId) : [...current, permId]
    const {error}=await supabase.from('hospital_staff').update({extra_permissions: updated}).eq('id', staffMember.id)
    if(error) alert(error.message); else loadData()
  }

  if(loading) return <div style={{padding:20}}>Loading...</div>
  return (
    <div style={{padding:16,background:'#FEF9EC',minHeight:'100vh'}}>
      <h1 style={{color:'#0D5C5B'}}>🏥 Hospital Admin (Full)</h1>
      <div style={{display:'flex',gap:8,marginBottom:16}}>
        <button onClick={()=>setTab('hospital')} style={tBtn(tab==='hospital')}>🏥 Hospital</button>
        <button onClick={()=>setTab('bank')} style={tBtn(tab==='bank')}>🏦 Bank</button>
        <button onClick={()=>setTab('staff')} style={tBtn(tab==='staff')}>👥 Staff + IT</button>
      </div>
      {tab==='hospital' && (<div style={card}><h3>Hospital Info</h3><input value={hospital.name||''} onChange={e=>setHospital({...hospital,name:e.target.value})} placeholder="Name" style={inp}/><input value={hospital.email||''} onChange={e=>setHospital({...hospital,email:e.target.value})} placeholder="Email" style={inp}/><input value={hospital.phone||''} onChange={e=>setHospital({...hospital,phone:e.target.value})} placeholder="Phone" style={inp}/><input value={hospital.address||''} onChange={e=>setHospital({...hospital,address:e.target.value})} placeholder="Address" style={inp}/><button onClick={saveHospital} style={btn}>{saving?'...':'Save Hospital'}</button></div>)}
      {tab==='bank' && (<div style={card}><h3>🏦 Bank Details</h3><input value={hospital.bank_name||''} onChange={e=>setHospital({...hospital,bank_name:e.target.value})} placeholder="Bank Name" style={inp}/><input value={hospital.account_name||''} onChange={e=>setHospital({...hospital,account_name:e.target.value})} placeholder="Account Name" style={inp}/><input value={hospital.account_number||''} onChange={e=>setHospital({...hospital,account_number:e.target.value})} placeholder="Account Number" style={inp}/><button onClick={saveBank} style={btn}>Save Bank</button></div>)}
      {tab==='staff' && (
        <div>
          <div style={card}><h3>Add Staff (IT = Server + Register + Chats only)</h3><input value={name} onChange={e=>setName(e.target.value)} placeholder="Full Name" style={inp}/><input value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email" style={inp}/><select value={role} onChange={e=>setRole(e.target.value)} style={{...inp,border:'2px solid #0D5C5B',background:'#E6F4F4'}}>{STAFF_ROLES.map(r=><option key={r.value} value={r.value}>{r.label}</option>)}</select><button onClick={addStaff} style={btn}>Add {role}</button></div>
          <div style={card}>
            {staff.map((s:any)=><div key={s.id} style={{padding:'12px 0',borderBottom:'1px solid #eee'}}>
              <div style={{display:'flex',justifyContent:'space-between'}}><span style={{fontSize:13}}><b>{s.full_name||s.email}</b> ({s.job_role}) - {s.email}</span><div><select value={s.job_role} onChange={e=>updateRole(s.id,e.target.value)} style={{fontSize:11}}>{STAFF_ROLES.map(r=><option key={r.value} value={r.value}>{r.label}</option>)}</select></div></div>
              {s.job_role==='IT' && (<div style={{marginTop:8,background:'#F0FDF4',padding:8,borderRadius:8}}><div style={{fontSize:11,fontWeight:'bold',marginBottom:4}}>➕ Extra Permissions for IT (granted by Admin):</div><div style={{display:'flex',flexWrap:'wrap',gap:6}}>{OPTIONAL_PERMISSIONS.map(p=>{const has=(s.extra_permissions||[]).includes(p.id); return <label key={p.id} style={{fontSize:11,background:has?'#0D5C5B':'white',color:has?'white':'#333',border:'1px solid #ddd',padding:'4px 8px',borderRadius:12,cursor:'pointer'}}><input type="checkbox" checked={has} onChange={()=>toggleExtraPerm(s,p.id)} style={{marginRight:4}}/>{p.label}</label>})}</div></div>)}
            </div>)}
          </div>
        </div>
      )}
    </div>
  )
}
const card={background:'white',padding:16,borderRadius:12,border:'1px solid #F2EAD9',maxWidth:800,marginBottom:16} as any
const inp={width:'100%',padding:10,marginBottom:10,borderRadius:8,border:'1px solid #ddd',boxSizing:'border-box' as any}
const btn={background:'#0D5C5B',color:'white',border:'none',padding:12,borderRadius:8,width:'100%',fontWeight:'bold',cursor:'pointer'} as any
const tBtn=(a:boolean)=>({padding:'8px 14px',borderRadius:8,border:'1px solid #0D5C5B',background:a?'#0D5C5B':'white',color:a?'white':'#0D5C5B',cursor:'pointer'} as any)
export const Route = createFileRoute('/_authenticated/hospital-admin')({component: HospitalAdminPage})
