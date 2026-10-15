import { supabase } from '@/integrations/supabase/client'
export async function createHospitalPatientAndOpenPortal(patientData:any, hospitalId?:string){
  const cleaned=(patientData.phone||'').replace(/[^0-9]/g,''); const last4=cleaned.slice(-4)||'1234'
  const payload={...patientData, phone:cleaned, portal_username:cleaned, portal_default_password:last4, hospital_id:hospitalId||patientData.hospital_id||localStorage.getItem('hospital_id'), wallet_balance:0}
  const {data,error}=await supabase.from('hospital_patients').insert(payload).select().single()
  if(error){alert(error.message); return null}
  await supabase.from('patient_portal_accounts').upsert({patient_id:data.id, hospital_id:payload.hospital_id, phone:cleaned, username:cleaned, default_password:last4},{onConflict:'phone'})
  localStorage.setItem('current_patient_id',data.id)
  alert(`✅ Registered!\nUsername: ${cleaned}\nPassword: ${last4}\nOpening Portal...`)
  window.location.href=`/hospital/patient/portal?id=${data.id}`; return data
}
