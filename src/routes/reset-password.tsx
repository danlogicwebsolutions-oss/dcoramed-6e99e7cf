// @ts-nocheck
import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { supabase } from '@/integrations/supabase/client'

function ResetPasswordPage(){
  const [newPass,setNewPass]=useState('')
  const [confirmPass,setConfirmPass]=useState('')
  const [loading,setLoading]=useState(false)
  const [done,setDone]=useState(false)

  useEffect(()=>{
    supabase.auth.getSession().then(({data})=>{
      if(data.session) console.log('Recovery session ready')
    })
    const {data:listener} = supabase.auth.onAuthStateChange((event)=>{
      if(event==='PASSWORD_RECOVERY'){ console.log('Password recovery') }
    })
    return ()=>{ listener.subscription.unsubscribe() }
  },[])

  const saveNewPassword=async()=>{
    if(!newPass) return alert('Enter new password')
    if(newPass.length<6) return alert('Min 6 chars')
    if(newPass!==confirmPass) return alert('Passwords do not match')
    setLoading(true)
    const {error} = await supabase.auth.updateUser({password: newPass})
    setLoading(false)
    if(error) alert(error.message)
    else {
      setDone(true)
      alert('✅ Password Changed! Old password invalid now. Login with new one.')
      await supabase.auth.signOut()
    }
  }

  if(done){
    return (
      <div style={{minHeight:'100vh',background:'#FEF9EC',display:'flex',alignItems:'center',justifyContent:'center',padding:16}}>
        <div style={{background:'white',padding:24,borderRadius:16,maxWidth:400,width:'100%',textAlign:'center'}}>
          <h1 style={{color:'#16A34A',fontSize:24,fontWeight:900}}>✅ Password Updated!</h1>
          <p style={{fontSize:13,marginTop:8}}>Old password will NOT work again. Only new password works.</p>
          <a href="/login" style={{display:'block',marginTop:16,padding:12,background:'#0D5C5B',color:'white',borderRadius:8,textDecoration:'none',fontWeight:700}}>Login with New Password</a>
        </div>
      </div>
    )
  }

  return (
    <div style={{minHeight:'100vh',background:'#FEF9EC',display:'flex',alignItems:'center',justifyContent:'center',padding:16}}>
      <div style={{background:'white',padding:24,borderRadius:16,width:'100%',maxWidth:400}}>
        <h1 style={{fontSize:22,fontWeight:900,color:'#0D5C5B'}}>🔐 Set New Preferred Password</h1>
        <p style={{fontSize:12,color:'#666',marginBottom:16}}>After saving, old 6 CAPS password stops working. Platform recognizes only new one.</p>
        <input type="password" value={newPass} onChange={e=>setNewPass(e.target.value)} placeholder="New preferred password" style={{width:'100%',padding:12,borderRadius:8,border:'1px solid #ddd',marginBottom:12}}/>
        <input type="password" value={confirmPass} onChange={e=>setConfirmPass(e.target.value)} placeholder="Confirm password" style={{width:'100%',padding:12,borderRadius:8,border:'1px solid #ddd',marginBottom:12}}/>
        <button onClick={saveNewPassword} disabled={loading} style={{width:'100%',padding:12,background:'#0D5C5B',color:'white',borderRadius:8,fontWeight:700}}>{loading?'Saving...':'Save New Password'}</button>
      </div>
    </div>
  )
}
export const Route = createFileRoute('/reset-password')({component: ResetPasswordPage})
