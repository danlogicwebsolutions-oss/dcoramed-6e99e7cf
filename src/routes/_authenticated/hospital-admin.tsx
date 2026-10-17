import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
export const Route = createFileRoute("/_authenticated/hospital-admin")({
  component: HospitalAdminPage,
});

function HospitalAdminPage(){
  const [tab,setTab]=useState<'hospital'|'staff'>('hospital');
  return <div style={{padding:20,fontFamily:'system-ui'}}>
    <h1 style={{fontWeight:800,fontSize:22,marginBottom:12}}>🏥 Hospital Admin - FULL ACCESS + Invite</h1>
    <div style={{display:'flex',gap:8,marginBottom:16}}>
      <button onClick={()=>setTab('hospital')} style={{padding:'8px 14px',borderRadius:8,background:tab==='hospital'?'#7C3AED':'#EEE',color:tab==='hospital'?'#FFF':'#111'}}>Hospital</button>
      <button onClick={()=>setTab('staff')} style={{padding:'8px 14px',borderRadius:8,background:tab==='staff'?'#7C3AED':'#EEE',color:tab==='staff'?'#FFF':'#111'}}>Staff + Invite</button>
    </div>

    {tab==='hospital' && <>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(210px,1fr))',gap:10}}>
        <div style={{gridColumn:'1/-1',marginTop:4,fontWeight:700}}>📋 Hospital Duties - All Hidden Pages Now Visible (Wired to Real Routes)</div>

        <Link to="/hospital" style={{background:'#F9FAFB',border:'1px solid #E5E7EB',padding:12,borderRadius:8,textDecoration:'none',color:'#111'}}><b>🗂️ Workflow Hub</b><br/><span style={{fontSize:11}}>hospital.tsx - duty router</span></Link>
        
        <Link to="/admin" style={{background:'#FEF3C7',border:'1px solid #F59E0B',padding:12,borderRadius:8,textDecoration:'none',color:'#111'}}><b>🏢 Administration</b><br/><span style={{fontSize:11}}>admin.tsx + admin-hospitals</span></Link>

        <Link to="/hospital-reception" style={{background:'#F9FAFB',border:'1px solid #E5E7EB',padding:12,borderRadius:8,textDecoration:'none',color:'#111'}}><b>🧾 Reception & Billing</b><br/><span style={{fontSize:11}}>hospital-reception</span></Link>

        <Link to="/hospital-nurse" style={{background:'#EFF6FF',border:'1px solid #BFDBFE',padding:12,borderRadius:8,textDecoration:'none',color:'#111'}}><b>🩺 Triage / Vitals</b><br/><span style={{fontSize:11}}>hospital-nurse</span></Link>

        <Link to="/hospital-injections" style={{background:'#F9FAFB',border:'1px solid #E5E7EB',padding:12,borderRadius:8,textDecoration:'none',color:'#111'}}><b>💉 Injection / IV</b><br/><span style={{fontSize:11}}>hospital-injections</span></Link>

        <Link to="/hospital-oxygen" style={{background:'#ECFDF5',border:'1px solid #A7F3D0',padding:12,borderRadius:8,textDecoration:'none',color:'#111'}}><b>🫁 Oxygen Therapy</b><br/><span style={{fontSize:11}}>hospital-oxygen</span></Link>

        <Link to="/hospital-admissions" style={{background:'#F9FAFB',border:'1px solid #E5E7EB',padding:12,borderRadius:8,textDecoration:'none',color:'#111'}}><b>🛏️ Admissions & Wards</b><br/><span style={{fontSize:11}}>hospital-admissions</span></Link>

        <Link to="/hospital-doctor-dashboard" style={{background:'#EEF2FF',border:'2px solid #6366F1',padding:12,borderRadius:8,textDecoration:'none',color:'#111'}}><b>👨‍⚕️ Doctor Workstation</b><br/><span style={{fontSize:11}}>hospital-doctor-dashboard</span></Link>

        <Link to="/hospital-diagnostics" style={{background:'#F0FDF4',border:'1px solid #86EFAC',padding:12,borderRadius:8,textDecoration:'none',color:'#111'}}><b>🧬 Lab & Radiology</b><br/><span style={{fontSize:11}}>diagnostics + radiology</span></Link>

        <Link to="/hospital-radiology" style={{background:'#F0F9FF',border:'2px solid #0EA5E9',padding:12,borderRadius:8,textDecoration:'none',color:'#111'}}><b>☢️ Radiology</b><br/><span style={{fontSize:11}}>hospital-radiology</span></Link>

        <Link to="/hospital-pharmacy" style={{background:'#FEFCE8',border:'1px solid #FDE68A',padding:12,borderRadius:8,textDecoration:'none',color:'#111'}}><b>💊 Pharmacy</b><br/><span style={{fontSize:11}}>hospital-pharmacy</span></Link>

        <Link to="/hospital-inventory" style={{background:'#F9FAFB',border:'1px solid #E5E7EB',padding:12,borderRadius:8,textDecoration:'none',color:'#111'}}><b>📦 Drug Store & Inventory</b><br/><span style={{fontSize:11}}>hospital-inventory</span></Link>

        <Link to="/hospital-accounts" style={{background:'#F5F3FF',border:'1px solid #DDD6FE',padding:12,borderRadius:8,textDecoration:'none',color:'#111'}}><b>📒 Accounts & Finance</b><br/><span style={{fontSize:11}}>hospital-accounts + admin wallets (Read-Only)</span></Link>

        <Link to="/hospital-billing" style={{background:'#FFF7ED',border:'1px solid #FDBA74',padding:12,borderRadius:8,textDecoration:'none',color:'#111'}}><b>💳 Cashier & NHIS Vetting</b><br/><span style={{fontSize:11}}>billing + billing-dashboard</span></Link>

        <Link to="/admin/wallets" style={{background:'#ECFDF5',border:'2px solid #10B981',padding:12,borderRadius:8,textDecoration:'none',color:'#111'}}><b>👛 Wallets Admin</b><br/><span style={{fontSize:11}}>admin/wallets.tsx - READ ONLY - your ₦6000 wallets here</span></Link>

        <Link to="/hospital-it" style={{background:'#F5F3FF',border:'2px solid #8B5CF6',padding:12,borderRadius:8,textDecoration:'none',color:'#111'}}><b>💻 IT Dashboard</b><br/><span style={{fontSize:11}}>hospital-it + it-dashboard</span></Link>

        <Link to="/system-status" style={{background:'#FFF1F2',border:'1px solid #FECDD3',padding:12,borderRadius:8,textDecoration:'none',color:'#111'}}><b>🖥️ System Status</b><br/><span style={{fontSize:11}}>system-status + go-live</span></Link>

        <Link to="/workflow-guide" style={{background:'#F9FAFB',border:'1px dashed #9CA3AF',padding:12,borderRadius:8,textDecoration:'none',color:'#111'}}><b>📖 Workflow Guide</b><br/><span style={{fontSize:11}}>workflow-guide - role guides</span></Link>
      </div>

      <div style={{marginTop:30}}>
        <h3>👛 Patient Wallets (Read-Only)</h3>
        <p style={{fontSize:12,color:'#666'}}>Your ₦6000 wallets are now visible via Wallets Admin card above. This is read-only for hospital_admin.</p>
        <iframe src="/admin/wallets" style={{width:'100%',height:500,border:'1px solid #E5E7EB',borderRadius:8}} title="wallets"></iframe>
      </div>
    </>}

    {tab==='staff' && <div>
      <h3>Staff Invite & Management</h3>
      <p>Staff management loads from existing hospital component</p>
      <Link to="/hospital-branding" style={{display:'inline-block',marginTop:10,padding:'8px 12px',background:'#111',color:'#FFF',borderRadius:8,textDecoration:'none'}}>Manage Hospital Branding</Link>
    </div>}
  </div>
}
