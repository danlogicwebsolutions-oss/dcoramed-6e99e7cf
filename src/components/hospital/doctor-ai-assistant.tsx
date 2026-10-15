import { useState } from 'react'
import { supabase } from '@/integrations/supabase/client'
export function DoctorAiAssistant({ patient, complaint, vitals, onAccept }: any) {
  const [enabled, setEnabled] = useState(false)
  const [loading, setLoading] = useState(false)
  const [analysis, setAnalysis] = useState<any>(null)
  const analyze = async () => {
    if (!complaint) return alert('Enter complaint')
    setLoading(true); setEnabled(true)
    const mock = {
      summary: `${patient.full_name} with ${complaint}. Likely infection.`,
      differentials: [{ diagnosis: "Malaria", probability: "70%" }, { diagnosis: "Typhoid", probability: "45%" }, { diagnosis: "Viral URI", probability: "30%" }],
      suggested_labs: ["MP/Widal", "CBC"],
      suggested_drugs: ["Paracetamol", "Artemether"],
      urgency: "medium"
    }
    await new Promise(r=> setTimeout(r, 1000))
    setAnalysis(mock)
    const { data: {user} } = await supabase.auth.getUser()
    await supabase.from('ai_consultations').insert({ patient_id: patient.id, doctor_id: user?.id, complaint, vitals, ai_analysis: mock })
    setLoading(false)
  }
  return (
    <div style={{border:'1px solid #EDE7D6', borderRadius:16, padding:16, marginTop:16, background: enabled?'#F0F7F7':'white'}}>
      <div style={{display:'flex', justifyContent:'space-between'}}><strong>🤖 AI Assistant</strong><label><input type="checkbox" checked={enabled} onChange={e=>setEnabled(e.target.checked)}/> Use AI</label></div>
      {!enabled? <div style={{padding:20, textAlign:'center', color:'#888', fontSize:13}}>Toggle ON to assist</div> : !analysis? <button onClick={analyze} style={{width:'100%', marginTop:12, height:44, background:'#0D5C5B', color:'white', borderRadius:10, border:0}}>{loading?'Analyzing...': 'Analyze'}</button> : <div style={{marginTop:12}}><p style={{fontSize:13}}>{analysis.summary}</p>{analysis.differentials.map((d:any,i:number)=><div key={i} style={{display:'flex', justifyContent:'space-between', fontSize:13}}><span>{d.diagnosis}</span><span>{d.probability}</span></div>)}<div style={{display:'flex', gap:8, marginTop:10}}><button onClick={()=>onAccept(analysis)} style={{flex:1, height:36, background:'#0D5C5B', color:'white', borderRadius:8, border:0}}>Accept</button><button onClick={()=>setAnalysis(null)} style={{flex:1, height:36, background:'white', border:'1px solid #ddd', borderRadius:8}}>Reject</button></div></div>}
    </div>
  )
}
