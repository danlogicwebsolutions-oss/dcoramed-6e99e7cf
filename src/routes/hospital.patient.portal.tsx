import { pageMeta } from "@/lib/page-meta";
import { createFileRoute } from '@tanstack/react-router'
import { useHospitalPatient } from '@/components/patient/HospitalPatientAdapter'
export const Route = createFileRoute('/hospital/patient/portal')({
  head: () => pageMeta("Hospital Patient Record", "View your D-Coramed hospital encounters, prescriptions, vitals and invoices."),component:HospitalPatientPortal})
function HospitalPatientPortal(){
  const pid=new URLSearchParams(window.location.search).get('id')||localStorage.getItem('current_patient_id')||''
  const {patient,hospitalData,portalLogin}=useHospitalPatient(pid)
  if(!patient) return <div style={{padding:40,background:'#FEF9EC',minHeight:'100vh'}}>Loading hospital patient...?id={pid}</div>
  return (
    <div style={{background:'#FEF9EC',minHeight:'100vh',padding:20}}>
      <div style={{maxWidth:1200,margin:'0 auto'}}>
        <div style={{background:'white',borderRadius:16,padding:16,border:'1px solid #F2EAD9',display:'flex',justifyContent:'space-between'}}>
          <div><h2 style={{margin:0,color:'#0D5C5B',fontFamily:'serif'}}>{patient.full_name||patient.first_name}</h2><p style={{fontSize:12,color:'#888'}}>Login: {portalLogin.username} / Pass: {portalLogin.password} • Hospital: {patient.hospitals?.name||patient.hospital_id?.slice(0,8)}</p></div>
          <div style={{background:'#0D5C5B',color:'white',borderRadius:12,padding:'8px 14px'}}>Wallet: ${(patient.wallet_balance||0).toFixed(2)}</div>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))',gap:12,marginTop:16}}>
          <div style={{background:'white',borderRadius:16,padding:16,border:'1px solid #F2EAD9'}}><b>Encounters</b><p style={{fontSize:28,color:'#0D5C5B'}}>{hospitalData.encounters.length}</p></div>
          <div style={{background:'white',borderRadius:16,padding:16,border:'1px solid #F2EAD9'}}><b>Prescriptions</b><p style={{fontSize:28,color:'#0D5C5B'}}>{hospitalData.prescriptions.length}</p></div>
          <div style={{background:'white',borderRadius:16,padding:16,border:'1px solid #F2EAD9'}}><b>Vitals</b><p style={{fontSize:28,color:'#0D5C5B'}}>{hospitalData.vitals.length}</p></div>
          <div style={{background:'white',borderRadius:16,padding:16,border:'1px solid #F2EAD9'}}><b>Invoices</b><p style={{fontSize:28,color:'#0D5C5B'}}>{hospitalData.invoices.length}</p></div>
        </div>
      </div>
    </div>
  )
}

// route registration nudge
