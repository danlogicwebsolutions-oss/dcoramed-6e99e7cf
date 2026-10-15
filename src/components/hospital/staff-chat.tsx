import { useState, useEffect, useRef } from 'react'
import { supabase } from '@/integrations/supabase/client'
export function StaffChatSidebar() {
  const [staff, setStaff] = useState<any[]>([])
  const [selected, setSelected] = useState<any>(null)
  const [messages, setMessages] = useState<any[]>([])
  const [text, setText] = useState('')
  const [me, setMe] = useState<any>(null)
  const [recording, setRecording] = useState(false)
  const mediaRecorder = useRef<MediaRecorder | null>(null)
  const chunks = useRef<Blob[]>([])
  useEffect(() => {
    supabase.auth.getUser().then(({ data }: { data: { user: any } }) => setMe(data.user))
    const loadStaff = async () => {
      const { data: {user} } = await supabase.auth.getUser()
      const { data } = await supabase.from('staff_presence').select('*').neq('user_id', user?.id ?? '').order('is_online', {ascending:false})
      if (data) setStaff(data)
    }
    const updatePresence = async () => {
      const { data: {user} } = await supabase.auth.getUser()
      if (!user) return
      await supabase.from('staff_presence').upsert({ user_id: user.id, is_online: true, last_seen: new Date().toISOString(), full_name: user.user_metadata?.full_name || user.email, role: user.user_metadata?.role || 'staff' }, { onConflict: 'user_id' })
    }
    loadStaff(); updatePresence()
    const iv = setInterval(updatePresence, 30000)
    return ()=> clearInterval(iv)
  }, [])
  useEffect(()=>{
    if (!selected ||!me) return
    const loadMessages = async () => {
      const { data: {user} } = await supabase.auth.getUser()
      const { data: ex } = await supabase.from('staff_conversations').select('id').or(`and(participant_1.eq.${user?.id},participant_2.eq.${selected.user_id}),and(participant_1.eq.${selected.user_id},participant_2.eq.${user?.id})`).maybeSingle()
      let convId = ex?.id
      if (!convId) {
        const { data: cr } = await supabase.from('staff_conversations').insert({ participant_1: user?.id, participant_2: selected.user_id }).select('id').single()
        convId = cr?.id
      }
      const { data } = await supabase.from('staff_messages').select('*').eq('conversation_id', convId ?? '').order('created_at')
      if (data) setMessages(data)
    }
    loadMessages()
    const ch = supabase.channel(`chat-${selected.user_id}`).on('postgres_changes', {event:'INSERT', schema:'public', table:'staff_messages'}, (p:any)=> setMessages(m=>[...m, p.new])).subscribe()
    return ()=> { supabase.removeChannel(ch) }
  }, [selected])
  const sendMessage = async () => {
    if (!text.trim() ||!selected) return
    const { data: {user} } = await supabase.auth.getUser()
    const { data: ex } = await supabase.from('staff_conversations').select('id').or(`and(participant_1.eq.${user?.id},participant_2.eq.${selected.user_id}),and(participant_1.eq.${selected.user_id},participant_2.eq.${user?.id})`).maybeSingle()
    let convId = ex?.id
    if (!convId) {
      const { data: cr } = await supabase.from('staff_conversations').insert({ participant_1: user?.id, participant_2: selected.user_id }).select('id').single()
      convId = cr?.id
    }
    await supabase.from('staff_messages').insert({ conversation_id: convId, sender_id: user?.id, message_text: text })
    setText('')
  }
  return (
    <div style={{display:'flex', height:'100vh', background:'#FEF9EC'}}>
      <div style={{width:320, background:'white', borderRight:'1px solid #F2EAD9'}}>
        <div style={{padding:16}}><h3 style={{margin:0, color:'#0D5C5B'}}>Staff Chat</h3></div>
        {staff.map(s=>(<div key={s.user_id} onClick={()=>setSelected(s)} style={{padding:12, display:'flex', gap:12, cursor:'pointer', background: selected?.user_id===s.user_id?'#F0F7F7':'white'}}><div style={{width:44, height:44, borderRadius:22, background:'#0D5C5B', color:'white', display:'flex', alignItems:'center', justifyContent:'center'}}>{s.full_name?.[0]}</div><div><div style={{fontSize:14, fontWeight:700}}>{s.full_name}</div><div style={{fontSize:11, color: s.is_online?'#16A34A':'#888'}}>{s.is_online?'Online':'Offline'}</div></div></div>))}
      </div>
      <div style={{flex:1, display:'flex', flexDirection:'column'}}>
        {!selected? <div style={{flex:1, display:'flex', alignItems:'center', justifyContent:'center'}}>Select staff to chat</div> : <><div style={{padding:16, borderBottom:'1px solid #F2EAD9'}}><strong>{selected.full_name}</strong></div><div style={{flex:1, padding:20, display:'flex', flexDirection:'column', gap:10}}>{messages.map(m=>(<div key={m.id} style={{alignSelf: m.sender_id===me?.id?'flex-end':'flex-start', background: m.sender_id===me?.id?'#0D5C5B':'white', color: m.sender_id===me?.id?'white':'black', padding:'10px 14px', borderRadius:18}}>{m.message_text}</div>))}</div><div style={{padding:12, display:'flex', gap:8}}><input value={text} onChange={e=>setText(e.target.value)} onKeyDown={e=>e.key==='Enter'&&sendMessage()} placeholder="Type message" style={{flex:1, height:44, borderRadius:22, border:'1px solid #ddd', padding:'0 16px'}}/><button onClick={sendMessage} style={{height:44, padding:'0 20px', borderRadius:22, background:'#0D5C5B', color:'white', border:0}}>Send</button></div></>}
      </div>
    </div>
  )
}
