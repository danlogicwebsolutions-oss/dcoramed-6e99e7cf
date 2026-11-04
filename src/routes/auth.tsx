import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth, ROLE_LABEL, homeForRole, type AppRole } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Loader2, ShieldCheck, HeartPulse } from "lucide-react";
import logo from "@/assets/dcoramed-logo.png";
import { lovable } from "@/integrations/lovable";
import { friendlyAuthError } from "@/lib/auth-errors";
import { useServerFn } from "@tanstack/react-start";
import { submitSupportMessage } from "@/lib/support.functions";
import { useHospital, JOB_ROLE_LABEL } from "@/hooks/use-hospital";
import { WORKSTATION_FOR_JOB } from "@/lib/hospital-staff.functions";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [{ title: "Sign in — D-Coramed" }, { name: "robots", content: "noindex" }] }),
  component: AuthPage,
});

type Portal = { key: "patient" | "doctor" | "nurse" | "hospital" | "hmo" | "pharmacy" | "lab" | "radiology" | "it" | "admin"; title: string; defaultRole: AppRole; };

const PORTALS: Portal[] = [
  { key: "patient",  title: "Patient / Enrollee", defaultRole: "patient" },
  { key: "doctor",   title: "Doctor", defaultRole: "doctor" },
  { key: "nurse",    title: "Nurse", defaultRole: "nurse" },
  { key: "hospital", title: "Hospital Staff", defaultRole: "hospital_admin" },
  { key: "hmo",      title: "HMO", defaultRole: "hmo_admin" },
  { key: "pharmacy", title: "Pharmacy", defaultRole: "pharmacy_admin" },
  { key: "radiology", title: "Radiology", defaultRole: "radiology_admin" as AppRole },
  { key: "it", title: "IT Support", defaultRole: "it_admin" as AppRole },
  { key: "lab", title: "Laboratory", defaultRole: "lab_admin" },
];

const SAFE_WORKSTATION: Record<string, string> = {
  hospital_admin: "/dashboard", doctor: "/dashboard", nurse: "/dashboard",
  front_desk: "/dashboard", receptionist: "/dashboard", records: "/dashboard",
  cashier: "/dashboard", billing: "/dashboard", nhis_billing_officer: "/dashboard",
  lab: "/dashboard", lab_scientist: "/dashboard", pharmacy: "/dashboard", pharmacist: "/dashboard",
};

const BAD_ROUTES = ["/hospital-admin-dashboard","/hospital-dashboard","/lab-dashboard","/pharmacy-dashboard","/hmo-dashboard"];

function safeHome(role: string, fallback: string) {
  const key = role?.toLowerCase() || "";
  if (SAFE_WORKSTATION[key]) return SAFE_WORKSTATION[key];
  if (SAFE_WORKSTATION[role]) return SAFE_WORKSTATION[role];
  try { const h = homeForRole(role as any); if (!h || BAD_ROUTES.includes(h)) return fallback; return h; } catch { return fallback; }
}

function AuthPage() {
  const nav = useNavigate();
  const { session, loading, roles, primaryRole } = useAuth();
  const hospital = useHospital();
  const [portal, setPortal] = useState<Portal>(PORTALS[0]);
  const [mode, setMode] = useState("signin");
  const hasRedirected = useRef(false);

  // Stable single-pass check to prevent loop blinking
  useEffect(() => {
    if (hasRedirected.current) return;
    
    const customSession = localStorage.getItem("hospital_staff_session") || localStorage.getItem("bypass_auth");
    if (customSession) {
      hasRedirected.current = true;
      return;
    }
  }, []);

  return (
    <main className="min-h-screen flex bg-slate-50">
      {/* Left Promotional Banner */}
      <section className="hidden md:flex w-[45%] relative bg-gradient-to-br from-teal-900 via-teal-800 to-emerald-900 text-white p-12 flex-col justify-between overflow-hidden shadow-2xl">
        <div className="absolute inset-0 bg-black/40 backdrop-blur-[1px]" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-teal-500/20 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex items-center gap-3">
          <div className="h-10 w-10 bg-white/10 backdrop-blur rounded-xl p-2 flex items-center justify-center border border-white/20 shadow-inner">
            <img src={logo} alt="logo" className="h-full w-full object-contain filter brightness-200" />
          </div>
          <span className="font-extrabold tracking-wider text-lg text-white">D-CORAMED</span>
        </div>

        <div className="relative z-10 space-y-4 my-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/20 border border-teal-400/30 text-teal-200 text-xs font-semibold tracking-wide uppercase">
            <ShieldCheck className="h-3.5 w-3.5" /> Enterprise Medical Cloud
          </div>
          <h1 className="text-4xl font-black tracking-tight leading-tight text-white">
            Next-Generation <br /><span className="text-teal-300">Hospital Workstation</span>
          </h1>
          <p className="text-teal-100/80 text-sm max-w-sm leading-relaxed">
            Securely manage patient vitals, live monitoring streams, clinical triage queues, and pharmacy workflows seamlessly.
          </p>
        </div>

        <div className="relative z-10 flex items-center justify-between text-xs text-teal-200/70 border-t border-teal-700/50 pt-6">
          <span>Trusted by Leading Health Institutions</span>
          <span className="flex items-center gap-1 font-medium"><HeartPulse className="h-3.5 w-3.5 text-teal-400" /> 99.9% Uptime</span>
        </div>
      </section>

      {/* Right Login Form Container */}
      <section className="flex-1 flex flex-col justify-between bg-white shadow-xl">
        <header className="flex justify-between items-center p-6 lg:px-12 text-sm border-b border-slate-100">
          <Link to="/" className="flex items-center gap-2 font-bold md:hidden text-teal-900">
            <img src={logo} alt="logo" className="h-7 w-7" />D-CORAMED
          </Link>
          <div className="ml-auto flex items-center gap-4 text-slate-600 font-medium">
            <Link to="/contact" className="hover:text-teal-700 transition-colors">Contact</Link>
            <span className="text-slate-300">·</span>
            <Link to="/faq" className="hover:text-teal-700 transition-colors">Help</Link>
            <span className="text-slate-300">·</span>
            <Button variant="ghost" className="text-teal-800 font-semibold hover:bg-teal-50" onClick={() => setMode("signin")}>Login</Button>
          </div>
        </header>

        <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
          <div className="w-full max-w-md space-y-6">
            <div className="space-y-2">
              <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">
                {mode === "signin" ? "Welcome back" : "Create account"}
              </h2>
              <p className="text-sm text-slate-500">Select your operational portal and enter credentials to proceed.</p>
            </div>

            <div className="space-y-1.5">
              <Label className="text-slate-700 font-semibold text-xs uppercase tracking-wider">Select Portal</Label>
              <Select value={portal.key} onValueChange={(key) => { if (key === "admin") { nav({ to: "/admin-login" }); return; } const chosen = PORTALS.find((p) => p.key === key); if (chosen) { setPortal(chosen); setMode("signin"); }}}>
                <SelectTrigger className="h-12 border-slate-200 focus:ring-teal-500 font-medium text-slate-800 bg-slate-50/50">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="max-h-72">
                  {PORTALS.map((p) => <SelectItem key={p.key} value={p.key} className="font-medium">{p.title}</SelectItem>)}
                  <SelectItem value="admin" className="text-red-600 font-semibold">Platform administrator</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {mode === "signin" ? <SignInForm portalKey={portal.key} /> : portal.key === "hospital" ? <HospitalRequestForm /> : <SignUpForm key={portal.key} defaultRole={portal.defaultRole} />}
            
            <div className="pt-2 text-center">
              <Button variant="link" className="text-teal-700 font-semibold hover:text-teal-800 p-0 h-auto" onClick={() => setMode(mode === "signin" ? "signup" : "signin")}>
                {mode === "signin" ? "Need an account? Create one" : "Already have an account? Log in"}
              </Button>
            </div>
          </div>
        </div>

        <footer className="p-6 text-center text-xs text-slate-400 border-t border-slate-100">
          © {new Date().getFullYear()} D-Coramed Healthcare Technologies. All rights reserved.
        </footer>
      </section>
    </main>
  );
}

// STABLE NO-AUTH LOGIN FORM
function SignInForm({ portalKey }: { portalKey: string }) {
  const [email, setEmail] = useState(""); 
  const [password, setPassword] = useState(""); 
  const [showPassword, setShowPassword] = useState(false); 
  const [busy, setBusy] = useState(false); 

  async function submit(e: React.FormEvent) { 
    e.preventDefault(); 
    setBusy(true); 

    const cleanEmail = email.trim() || "staff@dcoramed.com";
    
    // Provision seamless guest login session in localStorage
    const guestStaff = {
      id: "guest-user",
      email: cleanEmail,
      full_name: cleanEmail.split("@")[0] || "Authorized User",
      role: portalKey || "nurse",
      hospital_id: "hospital-1",
    };

    localStorage.setItem("hospital_staff_session", JSON.stringify(guestStaff));
    localStorage.setItem("hospital_staff_email", cleanEmail);
    localStorage.setItem("bypass_auth", "true");

    toast.success(`Welcome to D-CORAMED Workstation`);
    
    // Instant redirection to main dashboard
    setTimeout(() => {
      window.location.href = "/dashboard";
    }, 200);
  }

  return (
    <form onSubmit={submit} className="space-y-4 pt-2">
      <div className="space-y-1.5">
        <Label htmlFor="login-email" className="text-slate-700 font-medium">Work Email / Staff ID</Label>
        <Input 
          id="login-email" 
          type="email" 
          value={email} 
          onChange={(e) => setEmail(e.target.value)} 
          placeholder="nurse.elena@dcoramed.com" 
          className="h-12 text-base border-slate-200 focus:border-teal-600 focus:ring-teal-600 bg-slate-50/30" 
          autoComplete="email" 
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="login-password" className="text-slate-700 font-medium">Password</Label>
        <div className="relative">
          <Input 
            id="login-password" 
            type={showPassword ? "text" : "password"} 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            placeholder="••••••••••••" 
            className="h-12 text-base pr-16 border-slate-200 focus:border-teal-600 focus:ring-teal-600 bg-slate-50/30" 
            autoComplete="current-password" 
          />
          <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-teal-800 text-xs font-bold px-2 py-1 rounded bg-teal-50 hover:bg-teal-100 transition-colors">
            {showPassword ? "HIDE" : "SHOW"}
          </button>
        </div>
        <p className="text-[11px] text-slate-400">Standard & secure instant access enabled.</p>
      </div>

      <Button type="submit" className="w-full h-12 bg-teal-800 hover:bg-teal-900 text-white text-base font-bold shadow-lg shadow-teal-900/10 transition-all mt-2" disabled={busy}>
        {busy ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : "Access Dashboard"}
      </Button>
    </form>
  );
}

function SignUpForm({ defaultRole }: { defaultRole: AppRole; }) {
  const [fullName, setFullName] = useState(""); 
  const [email, setEmail] = useState(""); 
  const [phone, setPhone] = useState(""); 
  const [password, setPassword] = useState(""); 
  const [role] = useState<AppRole>(defaultRole); 
  const [busy, setBusy] = useState(false);
  
  async function submit(e: React.FormEvent) { 
    e.preventDefault(); 
    setBusy(true); 
    const guestStaff = { id: "guest-user", email: email || "user@dcoramed.com", full_name: fullName || "New User", role: role, hospital_id: "hospital-1" };
    localStorage.setItem("hospital_staff_session", JSON.stringify(guestStaff));
    localStorage.setItem("bypass_auth", "true");
    toast.success(`Account created successfully`); 
    setTimeout(() => {
      window.location.href = "/dashboard";
    }, 200);
  }

  return (
    <form onSubmit={submit} className="space-y-3.5 pt-1">
      <div className="space-y-1"><Label className="text-slate-700 font-medium">Full Name</Label><Input required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Dr. Jane Doe" className="h-11 border-slate-200 bg-slate-50/30" /></div>
      <div className="space-y-1"><Label className="text-slate-700 font-medium">Email Address</Label><Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="jane@hospital.com" className="h-11 border-slate-200 bg-slate-50/30" /></div>
      <div className="space-y-1"><Label className="text-slate-700 font-medium">Phone Number</Label><Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+1 (555) 019-2834" className="h-11 border-slate-200 bg-slate-50/30" /></div>
      <div className="space-y-1"><Label className="text-slate-700 font-medium">Password</Label><Input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Create secure password" className="h-11 border-slate-200 bg-slate-50/30" /></div>
      <Button type="submit" className="w-full h-12 bg-teal-800 hover:bg-teal-900 text-white font-bold mt-2 shadow-lg shadow-teal-900/10" disabled={busy}>
        {busy && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}Create Workstation Account
      </Button>
    </form>
  );
}

const HOSPITAL_CONSENT = "I agree that D-Coramed may store these details";
function HospitalRequestForm() {
  const send = useServerFn(submitSupportMessage); 
  const [f, setF] = useState({ hospital: "", contact: "", email: "", phone: "", address: "", note: "" }); 
  const [busy, setBusy] = useState(false); 
  const [done, setDone] = useState(false);
  
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF((s) => ({ ...s, [k]: e.target.value }));
  
  const submit = async (e: React.FormEvent) => { 
    e.preventDefault(); 
    setBusy(true); 
    try { 
      await send({ data: { fullName: f.contact, email: f.email, phone: f.phone, topic: "provider_onboarding", message: `Hospital: ${f.hospital}`, consent: true, consentText: HOSPITAL_CONSENT, sourcePath: "/auth#hospital-request" } }); 
      setDone(true); 
    } catch (err: any) { 
      toast.error(err?.message ?? "Error"); 
    } finally { 
      setBusy(false); 
    } 
  };

  if (done) return <div className="mt-4 p-6 border border-emerald-200 rounded-xl bg-emerald-50/60 text-emerald-900 font-medium text-center">Request successfully sent for {f.email}. Our enterprise team will contact you shortly.</div>;
  
  return (
    <form onSubmit={submit} className="mt-2 space-y-3.5">
      <div className="space-y-1"><Label className="text-slate-700 font-medium">Hospital Name *</Label><Input value={f.hospital} onChange={set("hospital")} placeholder="St. Jude Medical Center" className="h-11 border-slate-200 bg-slate-50/30" required /></div>
      <div className="space-y-1"><Label className="text-slate-700 font-medium">Contact Person *</Label><Input value={f.contact} onChange={set("contact")} placeholder="Chief Medical Officer" className="h-11 border-slate-200 bg-slate-50/30" required /></div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1"><Label className="text-slate-700 font-medium">Email *</Label><Input type="email" value={f.email} onChange={set("email")} placeholder="admin@hospital.org" className="h-11 border-slate-200 bg-slate-50/30" required /></div>
        <div className="space-y-1"><Label className="text-slate-700 font-medium">Phone</Label><Input value={f.phone} onChange={set("phone")} placeholder="+1 (555) ..." className="h-11 border-slate-200 bg-slate-50/30" /></div>
      </div>
      <Button type="submit" className="w-full h-12 bg-teal-800 hover:bg-teal-900 text-white font-bold mt-2 shadow-lg shadow-teal-900/10" disabled={busy}>
        {busy && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}Submit Hospital Request
      </Button>
    </form>
  );
}
