import { supabase } from '@/integrations/supabase/client'
import { useState, useEffect } from 'react'

export function PatientITChat({patientId, hospitalId}:{patientId:string, hospitalId:string}){
  const [chat,setChat]=useState<any>(null)
  const [msgs,setMsgs]=useState<any[]>([])
  const [text,setText]=useState('')
  useEffect(()=>{(async()=>{
    let {data}=await supabase.from('patient_it_chats').select('*').eq('patient_id',patientId).order('created_at',{ascending:false}).limit(1).maybeSingle()
    if(!data){ const {data:n}=await supabase.from('patient_it_chats').insert({patient_id:patientId, hospital_id:hospitalId, subject:'Need IT Help'}).select().single(); data=n }
    setChat(data); if(data){ const {data:m}=await supabase.from('patient_it_messages').select('*').eq('chat_id',data.id).order('created_at',{ascending:true}); setMsgs(m||[]) }
  })()},[patientId])
  const send=async()=>{
    if(!text||!chat) return
    await supabase.from('patient_it_messages').insert({chat_id:chat.id, message:text, sender_type:'patient', sender_name:'Patient'})
    setText(''); const {data}=await supabase.from('patient_it_messages').select('*').eq('chat_id',chat.id).order('created_at',{ascending:true}); setMsgs(data||[])
  }
  return (
    <div style={{border:'1px solid #F2EAD9',borderRadius:12,padding:10,background:'white',marginTop:12}}>
      <b style={{fontSize:12,color:'#0D5C5B'}}>💻 Chat with Hospital IT</b>
      <div style={{maxHeight:150,overflowY:'auto',border:'1px solid #f5f5f5',borderRadius:8,padding:6,margin:'6px 0'}}>
        {msgs.map(m=><div key={m.id} style={{fontSize:11,background:m.sender_type==='it'?'#E6F4F4':'#FEF9EC',padding:4,borderRadius:6,marginBottom:3}}><b>{m.sender_type==='it'?'IT:':'You:'}</b> {m.message}</div>)}
        {msgs.length===0 && <div style={{fontSize:10,color:'#aaa'}}>Need help? Message IT here</div>}
      </div>
      <div style={{display:'flex',gap:4}}><input value={text} onChange={e=>setText(e.target.value)} placeholder="Type to IT..." style={{flex:1,border:'1px solid #eee',borderRadius:6,padding:'6px 8px',fontSize:11}} /><button onClick={send} style={{background:'#0D5C5B',color:'white',border:'none',borderRadius:6,padding:'6px 10px',fontSize:11}}>Send</button></div>
    </div>
  )
}
