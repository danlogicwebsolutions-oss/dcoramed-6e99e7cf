import { supabase } from '@/integrations/supabase/client'
import { useEffect, useState } from 'react'
export function useHospitalPatient(patientId: string){
  const [patient,setPatient]=useState<any>(null)
  const [data,setData]=useState<any>({encounters:[],prescriptions:[],vitals:[],labs:[],invoices:[]})
  useEffect(()=>{ if(!patientId) return; (async()=>{
    const {data:p}=await supabase.from('hospital_patients').select('*, hospitals(*)').eq('id',patientId).single()
    if(!p) return; setPatient(p)
    const {data:enc}=await supabase.from('hospital_encounters').select('*').eq('hospital_patient_id',patientId).order('created_at',{ascending:false}).limit(20)
    const encIds=(enc||[]).map((e:any)=>e.id)
    const [pres,vit,inv]=await Promise.all([
      encIds.length?supabase.from('hospital_prescriptions').select('*').in('encounter_id',encIds).order('created_at',{ascending:false}).limit(20):Promise.resolve({data:[]}),
      encIds.length?supabase.from('hospital_vitals').select('*').in('encounter_id',encIds).order('recorded_at',{ascending:false}).limit(20):Promise.resolve({data:[]}),
      encIds.length?supabase.from('hospital_invoices').select('*').in('encounter_id',encIds).order('created_at',{ascending:false}).limit(20):Promise.resolve({data:[]}),
    ])
    setData({encounters:enc||[],prescriptions:pres.data||[],vitals:vit.data||[],invoices:inv.data||[],labs:[]})
  })()},[patientId])
  return {patient, hospitalData:data, portalLogin:{username:patient?.portal_username||patient?.phone, password:patient?.portal_default_password||patient?.phone?.slice(-4)}}
}
