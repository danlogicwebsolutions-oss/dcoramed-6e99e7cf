import { pageMeta } from "@/lib/page-meta";
// @ts-nocheck
import { createFileRoute, Link } from '@tanstack/react-router'
import { useState } from 'react'
import { supabase } from '@/integrations/supabase/client'

function ForgotPasswordPage(){
  const [email,setEmail]=useState('')
  const [sent,setSent]=useState(false)
  const [loading,setLoading]=useState(false)

  const sendReset=async()=>{
    if(!email) return alert('Enter email')
    setLoading(true)
    const {error} = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`
    })
    setLoading(false)
    if(error) alert(error.message)
    else { setSent(true); alert('✅ Reset link sent to '+email+' - Check inbox/spam') }
  }

  return (
    <div style={{minHeight:'100vh',background:'#FEF9EC',display:'flex',alignItems:'center',justifyContent:'center',padding:16}}>
      <div style={{background:'white',padding:24,borderRadius:16,width:'100%',maxWidth:400,boxShadow:'0 4px 12px rgba(0,0,0,0.1)'}}>
        <h1 style={{fontSize:22,fontWeight:900,color:'#0D5C5B',marginBottom:8}}>🔑 Forgot Password?</h1>
        <p style={{fontSize:13,color:'#666',marginBottom:16}}>Enter your email. We will send you a link to create your preferred password. Old password will stop working after change.</p>
        {!sent ? <>
          <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="Enter your email (staff/patient/admin)" style={{width:'100%',padding:12,borderRadius:8,border:'1px solid #ddd',marginBottom:12}}/>
          <button onClick={sendReset} disabled={loading} style={{width:'100%',padding:12,background:'#0D5C5B',color:'white',borderRadius:8,fontWeight:700}}>{loading?'Sending...':'Send Reset Link'}</button>
          <p style={{fontSize:12,marginTop:12,textAlign:'center'}}><Link to="/auth" className="text-primary">Back to Login</Link></p>
        </> : <div style={{background:'#DCFCE7',padding:16,borderRadius:12,textAlign:'center'}}><p style={{fontWeight:700,color:'#16A34A'}}>✅ Email Sent!</p><p style={{fontSize:13}}>Reset link sent to <b>{email}</b><br/>Click link in email to set new preferred password.<br/><br/>Old password will be invalid after you change.</p><button onClick={()=>setSent(false)} style={{marginTop:10,padding:'8px 12px',background:'white',borderRadius:8}}>Resend</button></div>}
      </div>
    </div>
  )
}
export const Route = createFileRoute('/forgot-password')({
  head: () => pageMeta("Recover Your Account", "Request a password recovery link for your D-Coramed account."),component: ForgotPasswordPage})
