import { pageMeta } from "@/lib/page-meta";
// @ts-nocheck
import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { Key, Lock, CheckCircle2, ShieldAlert, Loader2, ArrowRight, RefreshCw } from 'lucide-react'

function ResetPasswordPage(){
  const [newPass,setNewPass]=useState('')
  const [confirmPass,setConfirmPass]=useState('')
  const [loading,setLoading]=useState(false)
  const [done,setDone]=useState(false)
  const [hasSession,setHasSession]=useState(false)
  const [checking,setChecking]=useState(true)

  // Additional state for direct resend request if link is expired
  const [resendEmail, setResendEmail] = useState('')
  const [resending, setResending] = useState(false)
  const [resendNotice, setResendNotice] = useState('')

  useEffect(()=>{
    // 1. Check existing session
    supabase.auth.getSession().then(({data})=>{
      if(data.session){ setHasSession(true) }
      setChecking(false)
    })

    // 2. Automatically handle Supabase PKCE / Hash exchange from email link
    const handleUrlToken = async () => {
      const hashParams = new URLSearchParams(window.location.hash.substring(1))
      const queryParams = new URLSearchParams(window.location.search)

      const accessToken = hashParams.get('access_token')
      const refreshToken = hashParams.get('refresh_token')
      const authCode = queryParams.get('code')

      if (accessToken && refreshToken) {
        const { data, error } = await supabase.auth.setSession({
          access_token: accessToken,
          refresh_token: refreshToken,
        })
        if (data?.session && !error) {
          setHasSession(true)
          setChecking(false)
        }
      } else if (authCode) {
        const { data, error } = await supabase.auth.exchangeCodeForSession(authCode)
        if (data?.session && !error) {
          setHasSession(true)
          setChecking(false)
        }
      }
    }

    handleUrlToken()

    // 3. Listen to auth state changes (Recovery mode)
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
    
    // Fallback session verification before calling updateUser
    const {data:{session}} = await supabase.auth.getSession()
    if(!session && !hasSession) return alert('Link expired or invalid session.')
    
    setLoading(true)
    const {error} = await supabase.auth.updateUser({password: newPass})
    setLoading(false)
    
    if(error) alert(error.message)
    else {
      setDone(true)
      alert('Password Changed Successfully!')
      await supabase.auth.signOut()
    }
  }

  // Handler to resend password reset email directly from the page if expired
  const handleRequestNewLink = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!resendEmail) return alert('Please enter your email address.')
    setResending(true)

    const { error } = await supabase.auth.resetPasswordForEmail(resendEmail, {
      redirectTo: `${window.location.origin}/reset-password`,
    })

    setResending(false)
    if (error) {
      alert(`Error: ${error.message}`)
    } else {
      setResendNotice(`A fresh password reset link has been dispatched to ${resendEmail}. Please check your inbox!`)
      setResendEmail('')
    }
  }

  if(checking){
    return (
      <div className="min-h-screen bg-[#FEF9EC] flex items-center justify-center p-4">
        <div className="flex items-center gap-3 bg-white px-6 py-4 rounded-2xl shadow-sm border border-amber-100">
          <Loader2 className="w-5 h-5 animate-spin text-[#0D5C5B]" />
          <p className="font-bold text-[#0D5C5B] text-sm">Verifying security token...</p>
        </div>
      </div>
    )
  }

  if(!hasSession){
    return (
      <div className="min-h-screen bg-[#FEF9EC] flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-3xl max-w-md w-full text-center space-y-5 shadow-xl border border-amber-100">
          <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-2xl mx-auto flex items-center justify-center shadow-inner">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h1 className="text-rose-600 text-xl font-black">Reset Link Expired or Invalid</h1>
            <p className="text-xs text-slate-500 leading-relaxed">
              Security links expire quickly to protect your account. Enter your email below to receive a fresh password reset link.
            </p>
          </div>

          {resendNotice ? (
            <div className="bg-purple-100 border border-purple-200 text-purple-800 p-4 rounded-2xl text-xs font-semibold">
              {resendNotice}
            </div>
          ) : (
            <form onSubmit={handleRequestNewLink} className="space-y-3 pt-2">
              <input 
                type="email" 
                value={resendEmail} 
                onChange={e => setResendEmail(e.target.value)} 
                placeholder="Enter your registered email" 
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-[#0D5C5B]" 
              />
              <button 
                type="submit" 
                disabled={resending} 
                className="w-full py-3 bg-[#0D5C5B] text-white rounded-xl text-xs font-bold hover:bg-purple-800 transition flex items-center justify-center gap-2 shadow-sm disabled:opacity-50"
              >
                {resending ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
                {resending ? 'Sending Link...' : 'Request New Reset Link'}
              </button>
            </form>
          )}

          <div className="pt-2 border-t border-slate-100">
            <a href="/login" className="text-xs font-bold text-[#0D5C5B] hover:underline flex items-center justify-center gap-1">
              Return to Portal Login <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    )
  }

  if(done){
    return (
      <div className="min-h-screen bg-[#FEF9EC] flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-3xl max-w-md w-full text-center space-y-4 shadow-xl border border-amber-100">
          <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-2xl mx-auto flex items-center justify-center shadow-inner">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h1 className="text-purple-600 text-2xl font-black">Password Updated!</h1>
          <p className="text-xs text-slate-500">Your old password has been invalidated. You can now access your account with your new password.</p>
          <a href="/login" className="block w-full py-3.5 bg-[#0D5C5B] text-white rounded-xl text-xs font-bold hover:bg-purple-800 transition shadow-md">
            Login to Portal
          </a>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#FEF9EC] flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-3xl max-w-md w-full space-y-5 shadow-xl border border-amber-100">
        <div className="space-y-1">
          <div className="w-10 h-10 bg-purple-100 text-[#0D5C5B] rounded-xl flex items-center justify-center mb-3">
            <Key className="w-5 h-5" />
          </div>
          <h1 className="text-xl font-black text-[#0D5C5B]">Set New Preferred Password</h1>
          <p className="text-xs text-slate-500">After saving, your old password stops working across all modules.</p>
        </div>

        <div className="space-y-3 pt-2">
          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">New Password</label>
            <div className="relative">
              <input 
                type="password" 
                value={newPass} 
                onChange={e=>setNewPass(e.target.value)} 
                placeholder="Enter new password (min. 6 chars)" 
                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-[#0D5C5B]"
              />
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Confirm Password</label>
            <div className="relative">
              <input 
                type="password" 
                value={confirmPass} 
                onChange={e=>setConfirmPass(e.target.value)} 
                placeholder="Re-enter password to confirm" 
                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-[#0D5C5B]"
              />
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            </div>
          </div>

          <button 
            onClick={saveNewPassword} 
            disabled={loading} 
            className="w-full py-3.5 bg-[#0D5C5B] text-white rounded-xl text-xs font-bold hover:bg-purple-800 transition flex items-center justify-center gap-2 shadow-md disabled:opacity-50 mt-2"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            {loading?'Saving Password...':'Save New Password'}
          </button>
        </div>
      </div>
    </div>
  )
}

export const Route = createFileRoute('/reset-password')({
  head: () => pageMeta("Set a New Password", "Update your D-Coramed account password using a recovery link."),
  component: ResetPasswordPage
})
