// @ts-nocheck
import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { supabase } from '@/integrations/supabase/client'

function ResetPasswordPage(){
  const [newPass,setNewPass]=useState('')
  const [confirmPass,setConfirmPass]=useState('')
  const [loading,setLoading]=useState(false)
  const [sessionReady,setSessionReady]=useState(false)
  const [done,setDone]=useState(false)

  useEffect(()=>{
    // Supabase recovery session check
    supabase.auth.getSession().then(({data})=>{
      if(data.session) setSessionReady(true)
      else {
        // Try to catch recovery from URL hash
        const hash = window.location.hash
        if(hash.includes('access_token')) setSessionReady(true)
        else setSessionReady(true) // allow anyway, supabase will validate on update
      }
    })
    // Listen for PASSWORD_RECOVERY event
    const {data:listener} = supabase.auth.onAuthStateChange((event, session)=>{
      if(event==='PASSWORD_RECOVERY'){ setSessionReady(true) }
    })
    return ()=>{ listener.subscription.unsubscribe() }
  },[])

  const saveNewPassword=async()=>{
    if(!newPass) return alert('Enter new password')
    if(newPass.length<6) return alert('Password must be at least 6 characters')
    if(newPass!==confirmPass) return alert('Passwords do not match')
    setLoading(true)
    const {error} = await supabase.auth.updateUser({password: newPass})
    setLoading(false)
    if(error) alert('Error: '+error.message)
    else {
      setDone(true)
      alert('✅ Password Changed Successfully! Old password no longer works. Login with new password.')
      // Sign out to force re-login with new password
      await supabase.auth.signOut()
    }
  }

  if(done){
    return (
      <div style={{minHeight:'100vh',background:'#FEF9EC',display:'flex',alignItems:'center',justifyContent:'center',padding:16}}>
        <div style={{background:'white',padding:24,borderRadius:16,maxWidth:400,width:'100%',textAlign:'center'}}>
          <h1 style={{color:'#16A34A',fontSize:24,fontWeight:900}}>✅ Password Updated!</h1>
          <p style={{fontSize:13,marginTop:8}}>Your preferred password is now active. Old password is invalid.</p>
          <p style={{fontSize:12,color:'#666',marginTop:8}}>Platform now recognizes ONLY your new password.</p>
          <a href="/login" style={{display:'block',marginTop:16,padding:12,background:'#0D5C5B',color:'white',borderRadius:8,textDecoration:'none',fontWeight:700}}>Go to Login with New Password</a>
        </div>
      </div>
    )
  }

  return (
    <div style={{minHeight:'100vh',background:'#FEF9EC',display:'flex',alignItems:'center',justifyContent:'center',padding:16}}>
      <div style={{background:'white',padding:24,borderRadius:16,width:'100%',maxWidth:400,boxShadow:'0 4px 12px rgba(0,0,0,0.1)'}}>
        <h1 style={{fontSize:22,fontWeight:900,color:'#0D5C5B'}}>🔐 Set New Preferred Password</h1>
        <p style={{fontSize:12,color:'#666',marginBottom:16,marginTop:4}}>Create your own password. After saving, old password (like 6 CAPS) will NOT work again. Only this new one will work on Dcoramed.</p>
        <input type="password" value={newPass} onChange={e=>setNewPass(e.target.value)} placeholder="Enter new preferred password" style={{width:'100%',padding:12,borderRadius:8,border:'1px solid #ddd',marginBottom:12}}/>
        <input type="password" value={confirmPass} onChange={e=>setConfirmPass(e.target.value)} placeholder="Confirm new password" style={{width:'100%',padding:12,borderRadius:8,border:'1px solid #ddd',marginBottom:12}}/>
        <button onClick={saveNewPassword} disabled={loading} style={{width:'100%',padding:12,background:'#0D5C5B',color:'white',borderRadius:8,fontWeight:700}}>{loading?'Saving...':'Save New Password - Old Will Be Invalid'}</button>
        <p style={{fontSize:11,color:'#888',marginTop:10,textAlign:'center'}}>This updates Supabase Auth instantly. Platform will recognize only new password.</p>
      </div>
    </div>
  )
}
export const Route = createFileRoute('/reset-password')({component: ResetPasswordPage})
