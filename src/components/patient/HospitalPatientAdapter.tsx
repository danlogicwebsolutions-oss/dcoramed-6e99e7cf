import { supabase } from '@/integrations/supabase/client'
import { useEffect, useState } from 'react'
export function useHospitalPatient(patientId: string){
  const [patient,setPatient]=useState<any>(null)
  const [data,setData]=useState<any>({encounters:[],prescriptions:[],vitals:[],labs:[],invoices:[]})
  useEffect(()=>{ if(!patientId) return; (async()=>{
    const {data:p}=await supabase.from('hospital_patients').select('*, hospitals(*)').eq('id',patientId).single()
    if(!p) return; setPatient(p)
    const [enc,pres,vit,inv]=await Promise.all([
      supabase.from('hospital_encounters').select('*').eq('patient_id',patientId).order('created_at',{ascending:false}).limit(20),
      supabase.from('hospital_prescriptions').select('*').eq('patient_id',patientId).order('created_at',{ascending:false}).limit(20),
      supabase.from('hospital_vitals').select('*').eq('patient_id',patientId).order('created_at',{ascending:false}).limit(20),
      supabase.from('hospital_invoices').select('*').eq('patient_id',patientId).order('created_at',{ascending:false}).limit(20),
    ])
    setData({encounters:enc.data||[],prescriptions:pres.data||[],vitals:vit.data||[],invoices:inv.data||[],labs:[]})
  })()},[patientId])
  return {patient, hospitalData:data, portalLogin:{username:patient?.portal_username||patient?.phone, password:patient?.portal_default_password||patient?.phone?.slice(-4)}}
}
