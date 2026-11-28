// @ts-nocheck
// FIX V8 — STAFF LOGIN NOW ROUTES (was stuck on Welcome)
// ROOT CAUSE: SignInForm did signInWithPassword() then only toast("Welcome back.") — it NEVER navigated.
// FIX: After sign-in, look up the user's real role (user_roles / profiles / hospital_staff / auth metadata),
// then hard-redirect with window.location.href to safeHome(role) — same hard-redirect pattern Patient login already uses.
// ALSO FIXED: 1) AuthPage no longer blindly signOut() on mount — it now SKIPS sign-out when returning from OAuth (?oauth_return=1 / ?code= / #access_token) or when a just-logged-in flag exists, otherwise OAuth sessions were killed and you bounced to Welcome.
// 2) Google staff login now redirects to /auth?oauth_return=1 so AuthPage can finish routing you, NOT to "/" (Welcome).
// 3) SignInForm now shows Welcome + "Open My Portal Now" button + auto-redirect, same as patient forms, so you are never stranded.
// KEPT: V7 logos LEFT side, CAC text-badge fallback, NDPC RIGHT / CAC LEFT, NO AUTO-LOGIN (you still must type email+password every fresh visit to /auth), doctor photo object-top.
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth, ROLE_LABEL, homeForRole, type AppRole } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Loader2, Building2, FlaskConical, Pill, Users, Eye, EyeOff, Mail, LockKeyhole, Apple, HeartPulse, Stethoscope, Sparkles, ShieldCheck, Clock, Star, ArrowRight, CheckCircle2 } from "lucide-react";
import logo from "@/assets/dcoramed-logo.png";
import { lovable } from "@/integrations/lovable";
import { friendlyAuthError } from "@/lib/auth-errors";
import { useServerFn } from "@tanstack/react-start";
import { submitSupportMessage } from "@/lib/support.functions";
import { useHospital, JOB_ROLE_LABEL } from "@/hooks/use-hospital";
import { WORKSTATION_FOR_JOB } from "@/lib/hospital-staff.functions";
export const Route = createFileRoute("/auth")({ head: () => ({ meta: [{ title: "Sign in — D-Coramed" }, { name: "description", content: "Sign in to your D-Coramed portal" }, { name: "robots", content: "noindex" }] }), component: AuthPage });
type Portal = { key: "patient" | "hospital_patient" | "dcoramed_patient" | "doctor" | "nurse" | "hospital" | "hmo" | "pharmacy" | "lab" | "radiology" | "it" | "admin"; title: string; blurb: string; icon: any; tone: string; defaultRole: AppRole; };
const PORTALS: Portal[] = [
  { key: "hospital_patient", title: "Hospital Patient Login", blurb: "Hospital Number + Phone • Hospital Portal", icon: HeartPulse, tone: "from-blue-600 to-[#0056D2]", defaultRole: "patient" },
  { key: "dcoramed_patient", title: "D-CoRaMed Patient Login", blurb: "Email + Password • D-CoRaMed Portal", icon: HeartPulse, tone: "from-teal-500 to-[#0056D2]", defaultRole: "patient" },
  { key: "doctor", title: "Doctor Login", blurb: "Run consultations", icon: Stethoscope, tone: "from-sky-500 to-sky-700", defaultRole: "doctor" },
  { key: "nurse", title: "Nurse Login", blurb: "Take patient vitals", icon: Users, tone: "from-rose-500 to-rose-700", defaultRole: "nurse" },
  { key: "hospital", title: "Hospital Staff Login", blurb: "Reception, records, billing", icon: Building2, tone: "from-blue-500 to-blue-800", defaultRole: "hospital_admin" },
  { key: "hmo", title: "HMO Login", blurb: "Adjudicate claims", icon: Building2, tone: "from-blue-600 to-[#0056D2]", defaultRole: "hmo_admin" },
  { key: "pharmacy", title: "Pharmacy Login", blurb: "Fulfil e-prescriptions", icon: Pill, tone: "from-amber-500 to-amber-700", defaultRole: "pharmacy_admin" },
  { key: "radiology", title: "Radiology Login", blurb: "Receive radiology orders", icon: FlaskConical, tone: "from-blue-500 to-[#0056D2]", defaultRole: "radiology_admin" as AppRole },
  { key: "it", title: "IT Support Login", blurb: "Monitor system health", icon: Building2, tone: "from-slate-600 to-slate-800", defaultRole: "it_admin" as AppRole },
  { key: "lab", title: "Laboratory Login", blurb: "Receive lab orders", icon: FlaskConical, tone: "from-indigo-500 to-indigo-700", defaultRole: "lab_admin" },
];
// --- Shared routing helper: used by staff SignInForm AND OAuth return ---
const SAFE_WORKSTATION: Record<string, string> = {
  hospital_admin: "/hospital-admin", admin: "/hospital-admin", super_admin: "/hospital-admin", hospital_administrator: "/hospital-admin",
  doctor: "/dashboard", nurse: "/dashboard", front_desk: "/dashboard", receptionist: "/dashboard", records: "/dashboard", records_officer: "/dashboard", cashier: "/dashboard", billing: "/dashboard", biller: "/dashboard", billing_officer: "/dashboard", accountant: "/dashboard", nhis_front_desk: "/dashboard", nhis_billing_officer: "/dashboard", hmo_officer: "/dashboard", hmo: "/dashboard",
  lab: "/hospital-lab", lab_scientist: "/hospital-lab", lab_admin: "/hospital-lab", lab_technician: "/hospital-lab", laboratory: "/hospital-lab", lab_tech: "/hospital-lab",
  radiographer: "/dashboard", radiology: "/dashboard", pharmacy: "/dashboard", pharmacist: "/dashboard", it: "/dashboard", it_staff: "/dashboard",
  patient: "/hospital-patients?portal=dcoramed&from=dcoramed-patient-login", hmo_admin: "/dashboard", pharmacy_admin: "/dashboard", radiology_admin: "/dashboard", it_admin: "/dashboard",
};
const LAB_ROLES = new Set(["lab", "lab_scientist", "lab_admin", "lab_technician", "laboratory", "lab_tech"]);
const ADMIN_ROLES = new Set(["hospital_admin", "admin", "super_admin", "hospital_administrator", "hospital_adminstrator"]);
const BAD_ROUTES = ["/hospital-admin-dashboard", "/hospital-nhis-dashboard", "/hospital-front-desk", "/hospital-billing", "/hospital-dashboard", "/lab-dashboard", "/pharmacy-dashboard", "/hmo-dashboard", "/hospital-reception-dashboard", "/hospital-accounts-dashboard", "/hospital-it-dashboard", "/hospital-diagnostics-dashboard", "/hospital-radiology-dashboard", "/hospital-pharmacy-dashboard", "/hospital-lab-dashboard", "/hospital-doctor-dashboard", "/hospital-doctor"];
function safeHome(role: string, fallback: string) {
  const key = (role || "").toLowerCase();
  if (ADMIN_ROLES.has(key)) return "/hospital-admin";
  if (LAB_ROLES.has(key)) return "/hospital-lab";
  if (SAFE_WORKSTATION[key]) return SAFE_WORKSTATION[key];
  if (SAFE_WORKSTATION[role]) return SAFE_WORKSTATION[role];
  try { const h = homeForRole(role as any); if (!h || BAD_ROUTES.includes(h)) return fallback; if (ADMIN_ROLES.has(key) && h === "/dashboard") return "/hospital-admin"; if (LAB_ROLES.has(key) && h === "/dashboard") return "/hospital-lab"; return h; } catch { return fallback; }
}
async function resolveRoleForUser(user: any, fallbackRole: string): Promise<string> {
  const meta = user?.user_metadata || user?.app_metadata || {};
  const candidates: string[] = [meta?.requested_role, meta?.role, meta?.job_role, meta?.job_title, user?.app_metadata?.role].filter(Boolean);
  const uid = user?.id;
  if (uid) {
    // Try every table your app has used for roles — first hit wins. All wrapped so a missing table / RLS never blocks login.
    const tries: Array<() => Promise<any>> = [
      () => supabase.from("user_roles").select("role").eq("user_id", uid).limit(1).maybeSingle(),
      () => supabase.from("profiles").select("role, job_role, job_title").eq("id", uid).limit(1).maybeSingle(),
      () => supabase.from("profiles").select("role, job_role, job_title").eq("user_id", uid).limit(1).maybeSingle(),
      () => supabase.from("hospital_staff").select("role, job_role, job_title, workstation").eq("user_id", uid).limit(1).maybeSingle(),
      () => supabase.from("hospital_staff").select("role, job_role, job_title, workstation").eq("email", user?.email || "").limit(1).maybeSingle(),
    ];
    for (const fn of tries) {
      try { const { data } = await fn(); const r = (data as any)?.role || (data as any)?.job_role || (data as any)?.job_title; if (r) { candidates.unshift(String(r)); break; } } catch {}
    }
  }
  const found = candidates.find(Boolean);
  return found ? String(found) : fallbackRole;
}
function goToRoleHome(role: string, fallbackRole: string) {
  const target = safeHome(role, safeHome(fallbackRole, "/dashboard"));
  try { sessionStorage.setItem("dcoramed_staff_just_logged_in", JSON.stringify({ role, at: Date.now() })); } catch {}
  window.location.href = target;
}

function RegulatorLogo({ kind }: { kind: "ndpc" | "cac" }) {
  const [idx, setIdx] = useState(0);
  const srcs = useMemo(() => {
    const supa = (bucket: string, file: string) => { try { const r: any = supabase.storage.from(bucket).getPublicUrl(file); return (r && r.data && r.data.publicUrl) || ""; } catch { return ""; } };
    if (kind === "ndpc") return ["/ndpc-logo.png", "/ndpc-logo_1.png", "/ndpc-logo.jpg", "/NDPC-logo.png", supa("public", "ndpc-logo.png"), supa("public", "ndpc-logo_1.png"), supa("logos", "ndpc-logo.png"), supa("logos", "ndpc-logo_1.png"), "https://ndpc.gov.ng/wp-content/uploads/2024/02/NDPC_logo.png"].filter(Boolean);
    return ["/cac-logo.png", "/cac-logo_1.png", "/cac-logo.jpg", "/cac-logo.jpeg", "/cac-logo.webp", "/cac-logo.svg", "/CAC-logo.png", "/CAC.png", "/cac.png", supa("public", "cac-logo.png"), supa("public", "cac-logo_1.png"), supa("public", "cac-logo.jpg"), supa("logos", "cac-logo.png"), supa("logos", "cac-logo_1.png"), "https://cac.gov.ng/wp-content/uploads/2019/11/cac-logo.png", "https://www.cac.gov.ng/wp-content/uploads/2019/11/cac-logo.png", "https://cac.gov.ng/wp-content/uploads/2019/11/logo.png", "https://www.cac.gov.ng/wp-content/uploads/2019/11/logo.png"].filter(Boolean);
  }, [kind]);
  if (idx >= srcs.length) {
    if (kind === "cac") return (<div className="flex items-center gap-2 py-1"><span className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#0B6E2E] text-white grid place-items-center font-black text-[15px] sm:text-[16px] shrink-0 shadow">CAC</span><span className="leading-tight"><span className="block font-black text-[13px] sm:text-[14px] text-[#0B6E2E]">Corporate Affairs</span><span className="block font-black text-[13px] sm:text-[14px] text-[#0B6E2E]">Commission</span><span className="block text-[10px] font-bold text-slate-500">Nigeria • Registered</span></span></div>);
    return (<div className="flex items-center gap-2 py-1"><span className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#0056D2] text-white grid place-items-center font-black text-[13px] sm:text-[14px] shrink-0 shadow">NDPC</span><span className="leading-tight"><span className="block font-black text-[13px] sm:text-[14px] text-[#0056D2]">Nigeria Data</span><span className="block font-black text-[13px] sm:text-[14px] text-[#0056D2]">Protection Commission</span><span className="block text-[10px] font-bold text-slate-500">Compliant • Secure</span></span></div>);
  }
  return <img src={srcs[idx]} alt={kind === "ndpc" ? "NDPC" : "CAC"} className="h-14 sm:h-[68px] w-auto max-w-full object-contain drop-shadow-md bg-white rounded-lg px-1" onError={() => setIdx(idx + 1)} />;
}
function AuthPage() {
  const nav = useNavigate();
  const [portal, setPortal] = useState<Portal>(PORTALS[0]);
  const [mode, setMode] = useState("signin");
  const [oauthBusy, setOauthBusy] = useState(false);
  useEffect(() => {
    // NO AUTO-LOGIN kept: fresh visit to /auth must type credentials.
    // BUT do NOT signOut when we are RETURNING from OAuth — that killed the just-created session and bounced you to Welcome.
    const params = new URLSearchParams(window.location.search);
    const isOAuthReturn = params.get("oauth_return") === "1" || params.has("code") || window.location.hash.includes("access_token");
    const justLoggedIn = (() => { try { const v = sessionStorage.getItem("dcoramed_staff_just_logged_in"); if (!v) return false; return Date.now() - JSON.parse(v).at < 15000; } catch { return false; } })();
    if (isOAuthReturn) {
      setOauthBusy(true);
      // Wait for Supabase to exchange code / restore session, then route by role.
      (async () => {
        for (let i = 0; i < 20; i++) {
          const { data } = await supabase.auth.getSession();
          if (data?.session?.user) {
            const role = await resolveRoleForUser(data.session.user, portal.defaultRole);
            goToRoleHome(role, portal.defaultRole);
            return;
          }
          await new Promise((r) => setTimeout(r, 300));
        }
        setOauthBusy(false);
      })();
      return;
    }
    if (justLoggedIn) return; // don't sign out right after a successful login redirect
    try { supabase.auth.signOut().catch(() => {}); } catch {}
    try { localStorage.removeItem("dcoramed_patient_login"); } catch {}
    try { localStorage.removeItem("dcoramed_patient_login_type"); } catch {}
    try { sessionStorage.removeItem("dcoramed_patient_just_logged_in"); } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <main className="min-h-screen w-full relative overflow-hidden bg-[#eef6ff]">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-32 -left-32 w-[520px] h-[520px] bg-[#0056D2] rounded-full blur-[120px] opacity-30" />
        <div className="absolute top-1/4 -right-40 w-[460px] h-[460px] bg-[#00A69C] rounded-full blur-[110px] opacity-35" />
        <div className="absolute bottom-[-80px] left-1/3 w-[420px] h-[420px] bg-[#FF8A00] rounded-full blur-[120px] opacity-20" />
        <div className="absolute top-[60%] left-[8%] w-[180px] h-[180px] bg-[#7C3AED] rounded-full blur-[90px] opacity-20" />
        <div className="absolute inset-0 opacity-[0.05]" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, #0056D2 1px, transparent 0)", backgroundSize: "22px 22px" }} />
      </div>
      <div className="relative z-10 min-h-screen w-full flex flex-col lg:flex-row">
        <section className="relative w-full h-[720px] sm:h-[740px] lg:h-screen lg:w-[52%] lg:sticky lg:top-0 shrink-0 overflow-hidden">
          <img src="/login-team.jpg" alt="D-Coramed care team" className="absolute inset-0 w-full h-full object-cover object-top" />
          <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(0,86,210,0.55) 0%, rgba(0,166,156,0.45) 45%, rgba(15,76,92,0.88) 100%)" }} />
          <div className="absolute inset-0" style={{ background: "linear-gradient(115deg, rgba(124,58,237,0.18) 0%, transparent 40%, rgba(255,138,0,0.18) 100%)" }} />
          <div className="absolute top-4 left-4 sm:top-5 sm:left-6 flex items-center gap-2 z-10">
            <Link to="/" className="flex items-center gap-2 bg-white rounded-full pl-1.5 pr-4 py-1.5 shadow-xl"><img src={logo} alt="D-Coramed logo" className="h-8 w-8 rounded-full object-contain bg-white" /><span className="font-black tracking-tight text-[#0f4c5c] text-[14px] sm:text-[15px]">D-CORAMED</span></Link>
            <span className="hidden sm:inline-flex items-center gap-1 bg-white/20 backdrop-blur text-white text-[11px] font-bold px-2.5 py-1.5 rounded-full border border-white/30"><Sparkles className="w-3 h-3" /> Hospital Grade</span>
          </div>
          <div className="absolute top-4 right-4 sm:top-5 sm:right-6 z-10 flex gap-2"><span className="bg-white text-[#0056D2] text-[11px] font-black px-3 py-1.5 rounded-full shadow">24/7 Portal</span></div>
          <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6 lg:p-7 z-10">
            <p className="text-[11px] sm:text-[12px] font-black tracking-[0.28em] text-teal-200">TRUSTED CARE • D-CORAMED • NIGERIA</p>
            <h1 className="text-white font-black text-[24px] sm:text-[32px] lg:text-[36px] leading-[1.05] mt-2">Your health,<br />our priority.</h1>
            <p className="text-white/85 text-[13px] sm:text-[14px] mt-2 max-w-[460px] leading-relaxed">One beautiful login for patients, doctors, nurses, pharmacy, lab, radiology and hospital staff. Fast, secure, and built for real hospital work.</p>
            <div className="grid grid-cols-3 gap-2 mt-4 max-w-[520px]">
              <div className="bg-white/95 backdrop-blur rounded-2xl p-3 shadow-lg"><p className="text-[18px] sm:text-[20px] font-black text-[#0056D2] leading-none">10k+</p><p className="text-[11px] font-bold text-slate-600 mt-1">Patients served</p></div>
              <div className="bg-[#00A69C] rounded-2xl p-3 shadow-lg"><p className="text-[18px] sm:text-[20px] font-black text-white leading-none">50+</p><p className="text-[11px] font-bold text-white/90 mt-1">Doctors & Nurses</p></div>
              <div className="bg-[#FF8A00] rounded-2xl p-3 shadow-lg"><p className="text-[18px] sm:text-[20px] font-black text-white leading-none">4.9 ★</p><p className="text-[11px] font-bold text-white/90 mt-1">Patient rating</p></div>
            </div>
            <div className="flex items-center gap-2 mt-4">
              <span className="text-[11px] font-bold bg-white/15 text-white px-2.5 py-1 rounded-full border border-white/25 backdrop-blur flex items-center gap-1"><ShieldCheck className="w-3 h-3" /> Secure</span>
              <span className="text-[11px] font-bold bg-white/15 text-white px-2.5 py-1 rounded-full border border-white/25 backdrop-blur flex items-center gap-1"><Clock className="w-3 h-3" /> Always open</span>
              <span className="text-[11px] font-bold bg-white/15 text-white px-2.5 py-1 rounded-full border border-white/25 backdrop-blur flex items-center gap-1"><Star className="w-3 h-3" /> Loved by patients</span>
            </div>
            <div className="mt-4 rounded-[20px] bg-white shadow-[0_12px_40px_rgba(0,0,0,0.25)] p-3">
              <div className="flex items-stretch justify-center gap-3">
                <div className="flex-1 flex items-center justify-center rounded-2xl border-2 border-slate-100 bg-slate-50 px-3 py-2"><RegulatorLogo kind="cac" /></div>
                <span className="w-px bg-slate-200 shrink-0" />
                <div className="flex-1 flex items-center justify-center rounded-2xl border-2 border-[#0056D2]/30 bg-blue-50/50 px-3 py-2"><RegulatorLogo kind="ndpc" /></div>
              </div>
              <p className="text-center text-[11px] font-bold text-slate-600 mt-2">NDPC • CAC — Registered &amp; compliant. Your details are safe.</p>
            </div>
          </div>
        </section>
        <section className="flex-1 flex flex-col min-h-0 lg:min-h-screen relative">
          <header className="flex items-center justify-between px-4 sm:px-6 lg:px-8 py-3 bg-white/80 backdrop-blur border-b border-white/60 sticky top-0 z-10">
            <Link to="/" className="flex items-center gap-2"><img src={logo} alt="D-Coramed logo" className="h-8 w-8 rounded-full object-contain" /><span className="font-black tracking-tight text-[#0f4c5c]">D-CORAMED</span><span className="hidden sm:inline text-[11px] font-black bg-gradient-to-r from-[#0056D2] to-[#00A69C] text-white px-2 py-0.5 rounded-full">HOSPITAL</span></Link>
            <nav className="flex items-center gap-1 text-[13px] font-semibold text-slate-600"><Link to="/contact" className="hover:text-[#0056D2] px-2">Contact</Link><span className="text-slate-300">·</span><Link to="/faq" className="hover:text-[#0056D2] px-2">Help</Link><span className="text-slate-300">·</span><Button variant="link" className="px-2 text-[13px] font-semibold text-[#0056D2]" onClick={() => setMode("signin")}>Login</Button></nav>
          </header>
          <div className="flex-1 flex items-start sm:items-center justify-center px-4 sm:px-6 py-6 sm:py-8 overflow-y-auto">
            <div className="w-full max-w-[460px] mx-auto">
              <div className="bg-white rounded-[28px] shadow-[0_20px_60px_rgba(0,86,210,0.18)] border border-white overflow-hidden">
                <div className="h-1.5 w-full" style={{ background: "linear-gradient(90deg,#0056D2,#00A69C,#FF8A00,#7C3AED)" }} />
                <div className="p-5 sm:p-6">
                  <div className="flex items-center gap-2"><span className="text-[11px] font-black tracking-widest text-[#0056D2] bg-blue-50 px-2.5 py-1 rounded-full">WELCOME TO D-CORAMED</span><span className="text-[11px] font-black bg-teal-50 text-teal-700 px-2.5 py-1 rounded-full">● LIVE</span></div>
                  <h2 className="text-[26px] sm:text-[28px] font-black tracking-tight text-slate-900 mt-3 leading-tight">{mode === "signin" ? "Welcome back 👋" : "Create account"}</h2>
                  <p className="text-[13px] text-slate-500 mt-1 leading-relaxed">{portal.key === "hospital_patient" ? "Hospital Patient? Login with your Hospital Number + Phone Number. No password needed. Opens your Hospital Portal." : portal.key === "dcoramed_patient" ? "D-CoRaMed Patient? Login with Email + Password. Opens your D-CoRaMed Patient Portal." : portal.key === "patient" ? "Patient? Login with your Hospital Number + Phone Number. No password needed." : portal.blurb}</p>
                  {oauthBusy && <div className="mt-4 rounded-2xl bg-blue-50 border border-blue-200 p-3 text-[13px] font-bold text-blue-800 flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Signing you in with Google... opening your portal...</div>}
                  <div className="space-y-1.5 mt-5"><Label className="text-[12px] font-black">Your role</Label><Select value={portal.key} onValueChange={(key) => { if (key === "admin") { nav({ to: "/admin-login" }); return; } const chosen = PORTALS.find((p) => p.key === key); if (chosen) { setPortal(chosen); setMode("signin"); } }}><SelectTrigger className="h-12 rounded-2xl border-2 border-slate-100 focus:border-[#0056D2] bg-slate-50"><SelectValue /></SelectTrigger><SelectContent>{PORTALS.map((p) => <SelectItem key={p.key} value={p.key}>{p.title.replace(" Login", "")}</SelectItem>)}<SelectItem value="admin">Platform administrator</SelectItem></SelectContent></Select></div>
                  {(portal.key === "hospital_patient" || portal.key === "patient") ? (mode === "signin" ? <PatientLoginForm /> : <PatientSignupInfo onBack={() => setMode("signin")} />) : portal.key === "dcoramed_patient" ? (mode === "signin" ? <DCoRaMedPatientLoginForm /> : <DCoRaMedPatientSignUpForm onBack={() => setMode("signin")} />) : mode === "signin" ? <SignInForm portal={portal} /> : portal.key === "hospital" ? <HospitalRequestForm /> : <SignUpForm key={portal.key} defaultRole={portal.defaultRole} portal={portal.key} /> }
                  {portal.key !== "hospital_patient" && portal.key !== "patient" && (<Button variant="link" className="w-full mt-3 font-semibold text-[#0056D2]" onClick={() => setMode(mode === "signin" ? "signup" : "signin")}>{mode === "signin" ? "Create account" : "Already have an account? Log in"}</Button>)}
                  {(portal.key === "hospital_patient" || portal.key === "patient") && (<div className="mt-4 rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 p-3.5 text-[12px] text-amber-800 leading-relaxed"><b>Hospital Patient help:</b> Hospital Number is on your card / file, e.g. DCORA/001. Phone must be the one you gave at registration. Changed phone? Tell Reception to update it, then login again.</div>)} {portal.key === "dcoramed_patient" && (<div className="mt-4 rounded-2xl bg-gradient-to-r from-blue-50 to-teal-50 border border-blue-200 p-3.5 text-[12px] text-blue-900 leading-relaxed"><b>D-CoRaMed Patient help:</b> Use the Email + Password you used when you created your D-CoRaMed account. Forgot password? Use Create account to make a new one. Hospital patients should use the Hospital Patient option in Your role above, not this one.</div>)}
                </div>
              </div>
              <p className="text-center text-[11px] text-slate-500 mt-4">🔒 Your details are safe. Only you can see your file.</p>
              <div className="mt-3 flex justify-center gap-2"><span className="text-[11px] font-bold bg-white shadow px-3 py-1.5 rounded-full">🏥 For Every Hospital in Nigeria</span><span className="text-[11px] font-bold bg-white shadow px-3 py-1.5 rounded-full">📍 Nigeria • 24/7</span></div>
            </div>
          </div>
          <footer className="px-4 sm:px-6 py-3 text-center text-[12px] text-slate-500">© {new Date().getFullYear()} D-Coramed • Trusted Care, Beautiful Experience</footer>
        </section>
      </div>
    </main>
  );
}

function digitsOnlyStr(s: any) { return String(s || "").replace(new RegExp("[^0-9]", "g"), ""); }
function normalizePhoneStr(s: any) { let d = digitsOnlyStr(s); if (!d) return ""; if (d.startsWith("234") && d.length === 13) d = "0" + d.slice(3); if (d.length === 10 && !d.startsWith("0")) d = "0" + d; return d; }
function phonesMatchStr(a: any, b: any) { const x = normalizePhoneStr(a); const y = normalizePhoneStr(b); if (!x || !y) return false; if (x === y) return true; return x.slice(-10) === y.slice(-10) && x.slice(-10).length === 10; }
function normalizeHospitalNumberStr(s: any) { return String(s || "").trim().toUpperCase().replace(new RegExp("\\s+", "g"), ""); }
function patientHospitalNumbersStr(p: any) { return [p?.hospital_number, p?.folder, p?.folder_no, p?.mrn, p?.hospital_patient_id, p?.patient_id].map((v: any) => normalizeHospitalNumberStr(v)).filter(Boolean); }
function patientPhonesStr(p: any) { return [p?.phone, p?.phone_number, p?.mobile, p?.mobile_number, p?.contact_phone, p?.guardian_phone].filter(Boolean); }
function PatientLoginForm() {
  const [hospitalNumber, setHospitalNumber] = useState(""); const [phone, setPhone] = useState(""); const [busy, setBusy] = useState(false); const [errorMsg, setErrorMsg] = useState(""); const [loginSuccess, setLoginSuccess] = useState<any>(null);
  const goToPatientPage = (matched: any) => { window.location.href = "/hospital-patients?portal=hospital&patient=" + encodeURIComponent(matched.id) + "&from=patient-login"; };
  async function submit(e: React.FormEvent) {
    e.preventDefault(); const hn = normalizeHospitalNumberStr(hospitalNumber); const ph = normalizePhoneStr(phone);
    if (!hn) { setErrorMsg("Enter your Hospital Number. It is on your card / file, e.g. DCORA/001"); return; }
    if (!ph || ph.length < 10) { setErrorMsg("Enter your correct phone number, e.g. 0803 123 4567"); return; }
    setBusy(true); setErrorMsg("");
    try {
      const clean = hospitalNumber.trim(); let candidates: any[] = [];
      const { data: byHn } = await supabase.from("hospital_patients").select("*").eq("hospital_number", clean).limit(5); if (byHn?.length) candidates = [...candidates, ...byHn];
      const { data: byFolder } = await supabase.from("hospital_patients").select("*").eq("folder", clean).limit(5); if (byFolder?.length) candidates = [...candidates, ...byFolder];
      const { data: byFolderNo } = await supabase.from("hospital_patients").select("*").eq("folder_no", clean).limit(5); if (byFolderNo?.length) candidates = [...candidates, ...byFolderNo];
      const { data: byMrn } = await supabase.from("hospital_patients").select("*").eq("mrn", clean).limit(5); if (byMrn?.length) candidates = [...candidates, ...byMrn];
      if (!candidates.length) { const { data: all } = await supabase.from("hospital_patients").select("*").order("created_at", { ascending: false }).limit(200); candidates = (all || []).filter((r: any) => patientHospitalNumbersStr(r).includes(hn)); }
      const uniq = new Map<string, any>(); for (const c of candidates) uniq.set(c.id, c); candidates = [...uniq.values()];
      if (!candidates.length) { setErrorMsg("Hospital Number not found. Check it again or ask Reception for your correct Hospital Number."); setBusy(false); return; }
      const matched = candidates.find((c: any) => patientPhonesStr(c).some((p: any) => phonesMatchStr(p, phone)));
      if (!matched) { setErrorMsg("Hospital Number and Phone Number do not match. Check both and try again. If you changed your phone, tell Reception to update it."); setBusy(false); return; }
      try { localStorage.setItem("dcoramed_patient_login", JSON.stringify({ id: matched.id, hospital_number: matched.hospital_number || matched.folder || matched.mrn || hn, full_name: matched.full_name || matched.name || "", saved_at: new Date().toISOString() })); } catch {}
      try { localStorage.setItem("dcoramed_patient_login_type", "hospital_patient"); } catch {}
      try { sessionStorage.setItem("dcoramed_patient_just_logged_in", JSON.stringify({ id: matched.id, at: Date.now() })); } catch {}
      toast.success(`Welcome back, ${matched.full_name || matched.name || "Patient"}! Opening your page...`); setLoginSuccess(matched); setBusy(false); setTimeout(() => { goToPatientPage(matched); }, 900);
    } catch (err: any) { console.error(err); setErrorMsg("Login failed. Check network and try again."); setBusy(false); }
  }
  if (loginSuccess) return (<div className="mt-5 space-y-3"><div className="rounded-3xl p-5 text-center text-white shadow-xl" style={{ background: "linear-gradient(135deg,#0056D2,#00A69C)" }}><div className="mx-auto w-14 h-14 bg-white rounded-full grid place-items-center shadow"><CheckCircle2 className="w-8 h-8 text-green-600" /></div><p className="font-black text-[19px] mt-3">Welcome back, {loginSuccess.full_name || loginSuccess.name || "Patient"}!</p><p className="text-[13px] text-white/85 mt-1">Hospital Number: {loginSuccess.hospital_number || loginSuccess.folder || hospitalNumber}</p><p className="text-[13px] text-white/85 mt-1 flex items-center justify-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Opening your Hospital Portal...</p></div><Button className="w-full h-12 rounded-2xl text-white font-black shadow-lg" style={{ background: "linear-gradient(90deg,#0056D2,#00A69C)" }} onClick={() => goToPatientPage(loginSuccess)}>Open My Hospital Portal Now →</Button><button onClick={() => setLoginSuccess(null)} className="w-full text-[12px] font-bold text-slate-500 underline">Not you? Login with another number</button></div>);
  return (<form onSubmit={submit} className="space-y-4 mt-5"><div className="space-y-1.5"><Label className="text-[12px] font-black">Hospital Number *</Label><Input required value={hospitalNumber} onChange={(e) => { setHospitalNumber(e.target.value); setErrorMsg(""); }} placeholder="e.g. DCORA/001" autoComplete="off" className="h-12 rounded-2xl font-bold border-2 border-slate-100 focus:border-[#0056D2] bg-slate-50" /><p className="text-[11px] text-slate-500">Found on your hospital card / file. Ask Reception if you don't know it.</p></div><div className="space-y-1.5"><Label className="text-[12px] font-black">Phone Number *</Label><Input required value={phone} onChange={(e) => { setPhone(e.target.value); setErrorMsg(""); }} placeholder="e.g. 0803 123 4567" inputMode="tel" className="h-12 rounded-2xl font-bold border-2 border-slate-100 focus:border-[#00A69C] bg-slate-50" /><p className="text-[11px] text-slate-500">Must be the phone you gave at registration. 0803... or +234803... both work.</p></div>{errorMsg && <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl p-3 text-[13px] font-bold">{errorMsg}</div>}<Button type="submit" className="w-full h-12 rounded-2xl text-white font-black shadow-lg text-[15px]" style={{ background: "linear-gradient(90deg,#0056D2,#00A69C)" }} disabled={busy}>{busy ? <><Loader2 className="h-4 w-4 animate-spin mr-2" /> Checking...</> : <>Login With Hospital Number + Phone <ArrowRight className="w-4 h-4 ml-1" /></>}</Button><Button type="button" variant="outline" className="w-full rounded-full h-10 text-[12px] font-bold" onClick={() => { setHospitalNumber(""); setPhone(""); setErrorMsg(""); }}>Clear</Button><p className="text-[11px] text-slate-500 text-center">No password needed. Only your own file will open.</p></form>);
}
function PatientSignupInfo({ onBack }: { onBack: () => void }) { return (<div className="mt-5 space-y-3"><div className="rounded-2xl border p-4 bg-gradient-to-r from-blue-50 to-teal-50 border-blue-200"><p className="font-black text-[15px] text-slate-900">Hospital Patients don't create an account here</p><p className="text-[13px] text-slate-600 mt-1 leading-relaxed">If you are already registered at the hospital, just login with your <b>Hospital Number + Phone Number</b>. No email / password needed.</p><p className="text-[13px] text-slate-600 mt-2 leading-relaxed">Not registered yet? Visit <b>Reception</b> — they will create your file and give you your Hospital Number.</p></div><Button className="w-full h-12 rounded-2xl text-white font-black" style={{ background: "linear-gradient(90deg,#0056D2,#00A69C)" }} onClick={onBack}>Back to Hospital Patient Login →</Button></div>); }
function DCoRaMedPatientLoginForm() {
  const [email, setEmail] = useState(""); const [password, setPassword] = useState(""); const [showPassword, setShowPassword] = useState(false); const [busy, setBusy] = useState(false); const [googleBusy, setGoogleBusy] = useState(false); const [errorMsg, setErrorMsg] = useState(""); const [loginSuccess, setLoginSuccess] = useState<any>(null);
  const goToDcoramedPortal = () => { window.location.href = "/hospital-patients?portal=dcoramed&from=dcoramed-patient-login"; };
  async function submit(e: React.FormEvent) { e.preventDefault(); if (!email.trim()) { setErrorMsg("Enter your D-CoRaMed email."); return; } if (!password) { setErrorMsg("Enter your password."); return; } setBusy(true); setErrorMsg(""); const { error, data } = await supabase.auth.signInWithPassword({ email: email.trim(), password }); setBusy(false); if (error) { setErrorMsg(friendlyAuthError(error.message)); toast.error(friendlyAuthError(error.message)); return; } try { localStorage.setItem("dcoramed_patient_login_type", "dcoramed_patient"); } catch {} try { localStorage.setItem("dcoramed_patient_login", JSON.stringify({ email: email.trim(), type: "dcoramed_patient", user_id: data?.user?.id || "", saved_at: new Date().toISOString() })); } catch {} toast.success("Welcome back. Opening your D-CoRaMed Patient Portal..."); setLoginSuccess({ email: email.trim() }); setTimeout(() => { goToDcoramedPortal(); }, 900); }
  async function google() { setGoogleBusy(true); try { localStorage.setItem("dcoramed_patient_login_type", "dcoramed_patient"); } catch {} const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin + "/hospital-patients?portal=dcoramed&from=dcoramed-patient-login" }); if (result.error) { setGoogleBusy(false); toast.error(friendlyAuthError(result.error.message)); return; } if (result.redirected) return; toast.success("Signed in with Google."); }
  if (loginSuccess) return (<div className="mt-5 space-y-3"><div className="rounded-3xl p-5 text-center text-white shadow-xl" style={{ background: "linear-gradient(135deg,#0056D2,#00A69C)" }}><div className="mx-auto w-14 h-14 bg-white rounded-full grid place-items-center shadow"><CheckCircle2 className="w-8 h-8 text-green-600" /></div><p className="font-black text-[19px] mt-3">Welcome back!</p><p className="text-[13px] text-white/85 mt-1">{loginSuccess.email}</p><p className="text-[13px] text-white/85 mt-1 flex items-center justify-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Opening your D-CoRaMed Patient Portal...</p></div><Button className="w-full h-12 rounded-2xl text-white font-black shadow-lg" style={{ background: "linear-gradient(90deg,#0056D2,#00A69C)" }} onClick={goToDcoramedPortal}>Open My D-CoRaMed Portal Now →</Button><button onClick={() => setLoginSuccess(null)} className="w-full text-[12px] font-bold text-slate-500 underline">Not you? Login with another email</button></div>);
  return (<form onSubmit={submit} className="space-y-4 mt-5"><div className="space-y-1.5"><Label className="text-[12px] font-black">Email *</Label><div className="flex items-center gap-2 rounded-2xl border-2 border-slate-100 px-3 bg-slate-50 focus-within:border-[#0056D2]"><Mail className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" /><Input type="email" required value={email} onChange={(e) => { setEmail(e.target.value); setErrorMsg(""); }} placeholder="e.g. you@email.com" className="border-0 shadow-none px-0 focus-visible:ring-0 h-12 bg-transparent" /></div></div><div className="space-y-1.5"><Label className="text-[12px] font-black">Password *</Label><div className="flex items-center gap-2 rounded-2xl border-2 border-slate-100 px-3 bg-slate-50 focus-within:border-[#0056D2]"><LockKeyhole className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" /><Input type={showPassword ? "text" : "password"} required value={password} onChange={(e) => { setPassword(e.target.value); setErrorMsg(""); }} placeholder="Your D-CoRaMed password" className="border-0 shadow-none px-0 focus-visible:ring-0 h-12 bg-transparent" /><Button type="button" variant="ghost" size="icon" onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff /> : <Eye />}</Button></div></div>{errorMsg && <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl p-3 text-[13px] font-bold">{errorMsg}</div>}<Button type="submit" className="w-full h-12 rounded-2xl text-white font-black shadow-lg text-[15px]" style={{ background: "linear-gradient(90deg,#0056D2,#00A69C)" }} disabled={busy}>{busy ? <><Loader2 className="h-4 w-4 animate-spin mr-2" /> Checking...</> : <>Login to D-CoRaMed Portal <ArrowRight className="w-4 h-4 ml-1" /></>}</Button><div className="grid grid-cols-2 gap-3"><Button type="button" variant="outline" className="rounded-2xl h-11 font-bold" onClick={google} disabled={googleBusy}>{googleBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <span className="font-black">G</span>} Google</Button><Button type="button" variant="outline" className="rounded-2xl h-11 font-bold" onClick={() => { setEmail(""); setPassword(""); setErrorMsg(""); }}>Clear</Button></div><p className="text-[11px] text-slate-500 text-center">D-CoRaMed Patient only. Hospital patients use Hospital Patient login with Hospital Number + Phone.</p></form>);
}
function DCoRaMedPatientSignUpForm({ onBack }: { onBack: () => void }) {
  const [fullName, setFullName] = useState(""); const [email, setEmail] = useState(""); const [phone, setPhone] = useState(""); const [password, setPassword] = useState(""); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) { e.preventDefault(); setBusy(true); const { error } = await supabase.auth.signUp({ email: email.trim(), password, options: { emailRedirectTo: window.location.origin + "/auth", data: { full_name: fullName, phone, requested_role: "patient", portal: "dcoramed_patient" } } }); setBusy(false); if (error) return toast.error(friendlyAuthError(error.message)); try { localStorage.setItem("dcoramed_patient_login_type", "dcoramed_patient"); } catch {} toast.success("D-CoRaMed Patient account created. Check your email to confirm, then login with Email + Password."); onBack(); }
  return (<form onSubmit={submit} className="space-y-4 mt-5"><div><Label className="text-[12px] font-black">Full name</Label><Input required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="e.g. Adaeze Okafor" className="h-12 rounded-2xl border-2 border-slate-100 bg-slate-50" /></div><div><Label className="text-[12px] font-black">Email</Label><Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="e.g. you@email.com" className="h-12 rounded-2xl border-2 border-slate-100 bg-slate-50" /></div><div><Label className="text-[12px] font-black">Phone</Label><Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="e.g. 0803 123 4567" className="h-12 rounded-2xl border-2 border-slate-100 bg-slate-50" /></div><div><Label className="text-[12px] font-black">Password</Label><Input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Create a password" className="h-12 rounded-2xl border-2 border-slate-100 bg-slate-50" /></div><Button type="submit" className="w-full h-12 rounded-2xl text-white font-black shadow-lg" style={{ background: "linear-gradient(90deg,#0056D2,#00A69C)" }} disabled={busy}>{busy && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}Create D-CoRaMed Patient Account</Button><Button type="button" variant="outline" className="w-full h-11 rounded-2xl font-bold" onClick={onBack}>Back to D-CoRaMed Patient Login →</Button><p className="text-[11px] text-slate-500 text-center">Hospital patients do not create an account here. Use Hospital Patient login with Hospital Number + Phone.</p></form>);
}
// ===== STAFF SIGN-IN — THIS WAS THE BROKEN ONE, NOW FIXED =====
function SignInForm({ portal }: { portal: Portal }) {
  const [email, setEmail] = useState(""); const [password, setPassword] = useState(""); const [showPassword, setShowPassword] = useState(false); const [busy, setBusy] = useState(false); const [googleBusy, setGoogleBusy] = useState(false); const [loginSuccess, setLoginSuccess] = useState<any>(null); const [pendingRole, setPendingRole] = useState("");
  const goNow = (role: string) => goToRoleHome(role, portal.defaultRole);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true);
    const { error, data } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) { setBusy(false); return toast.error(friendlyAuthError(error.message)); }
    // NEW: resolve real role, then HARD redirect — never just toast and stay on /auth.
    const user = data?.user || (await supabase.auth.getUser()).data?.user;
    const role = await resolveRoleForUser(user, portal.defaultRole);
    setPendingRole(role); setLoginSuccess({ email: email.trim(), role }); setBusy(false);
    toast.success("Welcome back. Opening your portal...");
    setTimeout(() => goNow(role), 900);
  }
  async function google() {
    setGoogleBusy(true);
    // FIX: was redirect_uri: origin ("/" = Welcome). Now returns to /auth?oauth_return=1 so AuthPage routes you by role.
    const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin + "/auth?oauth_return=1" });
    if (result.error) { setGoogleBusy(false); toast.error(friendlyAuthError(result.error.message)); return; }
    if (result.redirected) return; toast.success("Signed in with Google.");
  }
  if (loginSuccess) return (<div className="mt-5 space-y-3"><div className="rounded-3xl p-5 text-center text-white shadow-xl" style={{ background: "linear-gradient(135deg,#0056D2,#00A69C)" }}><div className="mx-auto w-14 h-14 bg-white rounded-full grid place-items-center shadow"><CheckCircle2 className="w-8 h-8 text-green-600" /></div><p className="font-black text-[19px] mt-3">Welcome back!</p><p className="text-[13px] text-white/85 mt-1">{loginSuccess.email}</p><p className="text-[13px] text-white/85 mt-1 flex items-center justify-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Opening your portal...</p></div><Button className="w-full h-12 rounded-2xl text-white font-black shadow-lg" style={{ background: "linear-gradient(90deg,#0056D2,#00A69C)" }} onClick={() => goNow(pendingRole || portal.defaultRole)}>Open My Portal Now →</Button><button onClick={() => setLoginSuccess(null)} className="w-full text-[12px] font-bold text-slate-500 underline">Not you? Login with another email</button></div>);
  return (
    <form onSubmit={submit} className="space-y-4 mt-5">
      <div className="space-y-1.5"><Label className="text-[12px] font-black">Email</Label><div className="flex items-center gap-2 rounded-2xl border-2 border-slate-100 px-3 bg-slate-50 focus-within:border-[#0056D2]"><Mail className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" /><Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="border-0 shadow-none px-0 focus-visible:ring-0 h-12 bg-transparent" /></div></div>
      <div className="space-y-1.5"><Label className="text-[12px] font-black">Password</Label><div className="flex items-center gap-2 rounded-2xl border-2 border-slate-100 px-3 bg-slate-50 focus-within:border-[#0056D2]"><LockKeyhole className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" /><Input type={showPassword ? "text" : "password"} required value={password} onChange={(e) => setPassword(e.target.value)} className="border-0 shadow-none px-0 focus-visible:ring-0 h-12 bg-transparent" /><Button type="button" variant="ghost" size="icon" onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff /> : <Eye />}</Button></div></div>
      <Button type="submit" className="w-full h-12 rounded-2xl text-white font-black shadow-lg" style={{ background: "linear-gradient(90deg,#0056D2,#0f4c5c)" }} disabled={busy}>{busy ? <><Loader2 className="h-4 w-4 animate-spin mr-2" /> Signing you in...</> : <>Login</>}</Button>
      <div className="grid grid-cols-2 gap-3"><Button type="button" variant="outline" className="rounded-2xl h-11 font-bold" onClick={google} disabled={googleBusy}>{googleBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <span className="font-black">G</span>} Google</Button><Button type="button" variant="outline" className="rounded-2xl h-11 font-bold" disabled><Apple className="h-4 w-4 mr-1" />Apple</Button></div>
    </form>
  );
}
function SignUpForm({ defaultRole, portal }: { defaultRole: AppRole; portal: Portal["key"] }) {
  const [fullName, setFullName] = useState(""); const [email, setEmail] = useState(""); const [phone, setPhone] = useState(""); const [password, setPassword] = useState(""); const [role, setRole] = useState<AppRole>(defaultRole); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) { e.preventDefault(); setBusy(true); const { error } = await supabase.auth.signUp({ email: email.trim(), password, options: { emailRedirectTo: `${window.location.origin}/auth`, data: { full_name: fullName, phone, requested_role: role } } }); setBusy(false); if (error) return toast.error(friendlyAuthError(error.message)); toast.success(`${ROLE_LABEL[role]} account created`); }
  return (<form onSubmit={submit} className="space-y-4 mt-5"><div><Label className="text-[12px] font-black">Full name</Label><Input required value={fullName} onChange={(e) => setFullName(e.target.value)} className="h-12 rounded-2xl border-2 border-slate-100 bg-slate-50" /></div><div><Label className="text-[12px] font-black">Email</Label><Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="h-12 rounded-2xl border-2 border-slate-100 bg-slate-50" /></div><div><Label className="text-[12px] font-black">Phone</Label><Input value={phone} onChange={(e) => setPhone(e.target.value)} className="h-12 rounded-2xl border-2 border-slate-100 bg-slate-50" /></div><div><Label className="text-[12px] font-black">Password</Label><Input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="h-12 rounded-2xl border-2 border-slate-100 bg-slate-50" /></div><Button type="submit" className="w-full h-12 rounded-2xl text-white font-black shadow-lg" style={{ background: "linear-gradient(90deg,#0056D2,#00A69C)" }} disabled={busy}>{busy && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}Create account</Button></form>);
}
const HOSPITAL_CONSENT = "I agree that D-Coramed may store these details";
function HospitalRequestForm() {
  const send = useServerFn(submitSupportMessage); const [f, setF] = useState({ hospital: "", contact: "", email: "", phone: "", address: "", note: "" }); const [busy, setBusy] = useState(false); const [done, setDone] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF((s) => ({ ...s, [k]: e.target.value }));
  const submit = async (e: React.FormEvent) => { e.preventDefault(); setBusy(true); try { await send({ data: { fullName: f.contact, email: f.email, phone: f.phone, topic: "provider_onboarding", message: `Hospital: ${f.hospital}`, consent: true, consentText: HOSPITAL_CONSENT, sourcePath: "/auth#hospital-request" } }); setDone(true); } catch (err: any) { toast.error(err?.message ?? "Error"); } finally { setBusy(false); } };
  if (done) return <div className="mt-4 p-5 border rounded-2xl bg-emerald-50 border-emerald-200 text-emerald-800 font-bold text-center">✅ Request sent to {f.email}</div>;
  return (<form onSubmit={submit} className="mt-4 space-y-3"><div><Label className="text-[12px] font-black">Hospital name *</Label><Input value={f.hospital} onChange={set("hospital")} className="h-12 rounded-2xl border-2 border-slate-100 bg-slate-50" /></div><div><Label className="text-[12px] font-black">Contact person *</Label><Input value={f.contact} onChange={set("contact")} className="h-12 rounded-2xl border-2 border-slate-100 bg-slate-50" /></div><div className="grid grid-cols-2 gap-3"><div><Label className="text-[12px] font-black">Email *</Label><Input type="email" value={f.email} onChange={set("email")} className="h-12 rounded-2xl border-2 border-slate-100 bg-slate-50" /></div><div><Label className="text-[12px] font-black">Phone</Label><Input value={f.phone} onChange={set("phone")} className="h-12 rounded-2xl border-2 border-slate-100 bg-slate-50" /></div></div><Button type="submit" className="w-full h-12 rounded-2xl text-white font-black shadow-lg" style={{ background: "linear-gradient(90deg,#0056D2,#00A69C)" }} disabled={busy}>{busy && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}Send request</Button></form>);
}
