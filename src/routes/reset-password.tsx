import { pageMeta } from "@/lib/page-meta";
// @ts-nocheck
import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { supabase } from '@/integrations/supabase/client'

function ResetPasswordPage(){
  const [newPass,setNewPass]=useState('')
  const [confirmPass,setConfirmPass]=useState('')
  const [loading,setLoading]=useState(false)
  const [done,setDone]=useState(false)
  const [hasSession,setHasSession]=useState(false)
  const [checking,setChecking]=useState(true)

  useEffect(()=>{
    supabase.auth.getSession().then(({data})=>{
      if(data.session){ setHasSession(true) }
      setChecking(false)
    })
    const {data:listener} = supabase.auth.onAuthStateChange((event, session)=>{
      if((event==='PASSWORD_RECOVERY' || event==='SIGNED_IN') && session){
        setHasSession(true)
        setChecking(false)
      }
    })
    return ()=>{ listener.subscription.unsubscribe() }
  },[])

  const saveNewPassword=async()=>{
    if(!newPass) return alert('Enter new password')
    if(newPass.length<6) return alert('Min 6 chars')
    if(newPass!==confirmPass) return alert('Passwords do not match')
    const {data:{session}} = await supabase.auth.getSession()
    if(!session && !hasSession) return alert('Link expired')
    setLoading(true)
    const {error} = await supabase.auth.updateUser({password: newPass})
    setLoading(false)
    if(error) alert(error.message)
    else {
      setDone(true)
      alert('Password Changed!')
      await supabase.auth.signOut()
    }
  }

  if(checking){
    return <div style={{minHeight:'100vh',background:'#FEF9EC',display:'flex',alignItems:'center',justifyContent:'center'}}><p style={{fontWeight:700,color:'#0D5C5B'}}>Verifying link...</p></div>
  }
  if(!hasSession){
    return (
      <div style={{minHeight:'100vh',background:'#FEF9EC',display:'flex',alignItems:'center',justifyContent:'center',padding:16}}>
        <div style={{background:'white',padding:24,borderRadius:16,maxWidth:400,width:'100%',textAlign:'center'}}>
          <h1 style={{color:'#DC2626',fontSize:20,fontWeight:900}}>Link Expired</h1>
          <p style={{fontSize:13,marginTop:8}}>Request new one in Supabase</p>
          <a href="/login" style={{display:'block',marginTop:16,padding:12,background:'#0D5C5B',color:'white',borderRadius:8,textDecoration:'none',fontWeight:700}}>Go to Login</a>
        </div>
      </div>
    )
  }
  if(done){
    return (
      <div style={{minHeight:'100vh',background:'#FEF9EC',display:'flex',alignItems:'center',justifyContent:'center',padding:16}}>
        <div style={{background:'white',padding:24,borderRadius:16,maxWidth:400,width:'100%',textAlign:'center'}}>
          <h1 style={{color:'#16A34A',fontSize:24,fontWeight:900}}>Password Updated!</h1>
          <p style={{fontSize:13,marginTop:8}}>Old password will NOT work again.</p>
          <a href="/login" style={{display:'block',marginTop:16,padding:12,background:'#0D5C5B',color:'white',borderRadius:8,textDecoration:'none',fontWeight:700}}>Login</a>
        </div>
      </div>
    )
  }
  return (
    <div style={{minHeight:'100vh',background:'#FEF9EC',display:'flex',alignItems:'center',justifyContent:'center',padding:16}}>
      <div style={{background:'white',padding:24,borderRadius:16,width:'100%',maxWidth:400}}>
        <h1 style={{fontSize:22,fontWeight:900,color:'#0D5C5B'}}>Set New Preferred Password</h1>
        <p style={{fontSize:12,color:'#666',marginBottom:16}}>After saving, old password stops working.</p>
        <input type="password" value={newPass} onChange={e=>setNewPass(e.target.value)} placeholder="New password" style={{width:'100%',padding:12,borderRadius:8,border:'1px solid #ddd',marginBottom:12}}/>
        <input type="password" value={confirmPass} onChange={e=>setConfirmPass(e.target.value)} placeholder="Confirm password" style={{width:'100%',padding:12,borderRadius:8,border:'1px solid #ddd',marginBottom:12}}/>
        <button onClick={saveNewPassword} disabled={loading} style={{width:'100%',padding:12,background:'#0D5C5B',color:'white',borderRadius:8,fontWeight:700}}>{loading?'Saving...':'Save New Password'}</button>
      </div>
    </div>
  )
}
export const Route = createFileRoute('/reset-password')({
  head: () => pageMeta("Set a New Password", "Update your D-Coramed account password using a recovery link."),component: ResetPasswordPage})
