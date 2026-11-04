import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth, ROLE_LABEL, homeForRole, type AppRole } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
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

  // FIXED: Run only once, prevent infinite loop that caused Page Unresponsive
  useEffect(() => {
    if (hasRedirected.current) return;
    
    // Check custom staff session ONCE on mount
    const customSession = localStorage.getItem("hospital_staff_session");
    if (customSession) {
      hasRedirected.current = true;
      window.location.href = "/dashboard";
      return;
    }

    if (loading || hospital.loading) return;
    if (!session) return;
    if (roles.length === 0) return;
    if (hasRedirected.current) return;

    // Only redirect if we actually have a role and haven't redirected before
    if (hospital.hospital && hospital.jobRole && primaryRole !== "platform_admin") {
      hasRedirected.current = true;
      const job = (hospital.jobRole as string).toLowerCase();
      const rawTarget = SAFE_WORKSTATION[job] ?? SAFE_WORKSTATION[hospital.jobRole as string] ?? (WORKSTATION_FOR_JOB as any)[hospital.jobRole] ?? "/dashboard";
      const safeTarget = BAD_ROUTES.includes(rawTarget) ? "/dashboard" : rawTarget;
      toast.success(`Welcome ${JOB_ROLE_LABEL[hospital.jobRole] ?? hospital.jobRole} at ${hospital.hospital.name}`);
      nav({ to: safeTarget as any, replace: true });
      return;
    }

    if (primaryRole) {
      hasRedirected.current = true;
      const dest = safeHome(primaryRole ?? "", "/dashboard");
      nav({ to: dest as any, replace: true });
    }
  }, [loading, hospital.loading]); // FIXED: Only depend on loading flags, not changing objects

  return (
    <main className="min-h-screen flex bg-white">
      <section className="hidden md:flex w-[45%] relative bg-teal-800 text-white p-8 flex-col justify-between overflow-hidden">
        <img src="/login-team.jpg" alt="team" className="absolute inset-0 w-full h-full object-cover opacity-60" />
        <div className="absolute inset-0 bg-teal-900/70" />
        <Link to="/" className="relative z-10 flex items-center gap-2"><img src={logo} alt="logo" className="h-8 w-8 bg-white rounded p-1" /><span className="font-bold">D-CORAMED</span></Link>
        <div className="relative z-10"><p className="text-yellow-200 text-xs font-bold">TRUSTED CARE</p><p className="font-semibold">Your health is our priority</p></div>
      </section>
      <section className="flex-1 flex flex-col">
        <header className="flex justify-between items-center p-6 text-sm"><Link to="/" className="flex items-center gap-2 font-bold"><img src={logo} alt="logo" className="h-7 w-7" />D-CORAMED</Link><nav className="flex gap-3 text-slate-600"><Link to="/contact">Contact</Link><span>·</span><Link to="/faq">Help</Link><span>·</span><Button variant="link" className="p-0 h-auto" onClick={() => setMode("signin")}>Login</Button></nav></header>
        <div className="flex-1 flex items-center justify-center p-6"><div className="w-full max-w-md space-y-6">
          <h2 className="text-3xl font-bold text-teal-900">{mode === "signin" ? "Welcome back" : "Create account"}</h2>
          <div className="space-y-1.5"><Label>Your role</Label><Select value={portal.key} onValueChange={(key) => { if (key === "admin") { nav({ to: "/admin-login" }); return; } const chosen = PORTALS.find((p) => p.key === key); if (chosen) { setPortal(chosen); setMode("signin"); }}}><SelectTrigger className="h-12"><SelectValue /></SelectTrigger><SelectContent>{PORTALS.map((p) => <SelectItem key={p.key} value={p.key}>{p.title}</SelectItem>)}<SelectItem value="admin">Platform administrator</SelectItem></SelectContent></Select></div>
          {mode === "signin" ? <SignInForm /> : portal.key === "hospital" ? <HospitalRequestForm /> : <SignUpForm key={portal.key} defaultRole={portal.defaultRole} />}
          <Button variant="link" className="w-full font-semibold" onClick={() => setMode(mode === "signin" ? "signup" : "signin")}>{mode === "signin" ? "Create account" : "Already have an account? Log in"}</Button>
        </div></div>
        <footer className="p-6 text-center text-xs text-slate-400">© {new Date().getFullYear()} D-Coramed</footer>
      </section>
    </main>
  );
}

// FIXED - NO BLOCKING DIV - INPUTS ARE CLICKABLE
function SignInForm() {
  const [email, setEmail] = useState(""); 
  const [password, setPassword] = useState(""); 
  const [showPassword, setShowPassword] = useState(false); 
  const [busy, setBusy] = useState(false); 
  const [googleBusy, setGoogleBusy] = useState(false);

  async function submit(e: React.FormEvent) { 
    e.preventDefault(); 
    setBusy(true); 
    const cleanEmail = email.trim().toLowerCase();
    const cleanPass = password.trim();

    // 1. Try Supabase Auth first
    const { error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password: cleanPass }); 
    if (!error) { 
      toast.success("Welcome back.");
      window.location.href = "/dashboard";
      return; 
    }

    // 2. NO AUTH - Try hospital_staff table direct login
    try {
      const { data } = await supabase.rpc("check_hospital_staff_login", {
        p_email: cleanEmail,
        p_password: cleanPass,
      });
      if (data && data.length > 0) {
        const staff = data[0];
        localStorage.setItem("hospital_staff_session", JSON.stringify(staff));
        localStorage.setItem("hospital_staff_email", staff.email);
        localStorage.setItem("hospital_id", staff.hospital_id);
        toast.success(`Welcome ${staff.full_name}`);
        window.location.href = "/dashboard";
        return;
      }
    } catch (err: any) {}

    setBusy(false); 
    return toast.error(friendlyAuthError(error.message)); 
  }

  async function google() { 
    setGoogleBusy(true); 
    const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin }); 
    if (result.error) { setGoogleBusy(false); toast.error(friendlyAuthError(result.error.message)); return; } 
    if (result.redirected) return; 
    toast.success("Signed in with Google."); 
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="login-email">Email</Label>
        <Input id="login-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="staff@hospital.com" className="h-12 text-base" autoComplete="email" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="login-password">Password</Label>
        <div className="relative">
          <Input id="login-password" type={showPassword ? "text" : "password"} required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Temp password from admin" className="h-12 text-base pr-12" autoComplete="current-password" />
          <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 text-sm font-bold">{showPassword ? "Hide" : "Show"}</button>
        </div>
        <p className="text-[11px] text-slate-500">Hospital staff: Use password given by your admin</p>
      </div>
      <Button type="submit" className="w-full h-12 bg-teal-800 hover:bg-teal-700 text-white text-base font-bold" disabled={busy}>{busy && <Loader2 className="h-4 w-4 animate-spin mr-2" />}Login</Button>
      <div className="grid grid-cols-2 gap-3">
        <Button type="button" variant="outline" onClick={google} disabled={googleBusy} className="h-11">{googleBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : "G"} Google</Button>
        <Button type="button" variant="outline" disabled className="h-11"> Apple</Button>
      </div>
    </form>
  );
}

function SignUpForm({ defaultRole }: { defaultRole: AppRole; }) {
  const [fullName, setFullName] = useState(""); const [email, setEmail] = useState(""); const [phone, setPhone] = useState(""); const [password, setPassword] = useState(""); const [role, setRole] = useState<AppRole>(defaultRole); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) { e.preventDefault(); setBusy(true); const { error } = await supabase.auth.signUp({ email: email.trim(), password, options: { emailRedirectTo: `${window.location.origin}/auth`, data: { full_name: fullName, phone, requested_role: role } } }); setBusy(false); if (error) return toast.error(friendlyAuthError(error.message)); toast.success(`${ROLE_LABEL[role]} account created`); }
  return (<form onSubmit={submit} className="space-y-4"><div><Label>Full name</Label><Input required value={fullName} onChange={(e) => setFullName(e.target.value)} className="h-12" /></div><div><Label>Email</Label><Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="h-12" /></div><div><Label>Phone</Label><Input value={phone} onChange={(e) => setPhone(e.target.value)} className="h-12" /></div><div><Label>Password</Label><Input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="h-12" /></div><Button type="submit" className="w-full h-12" disabled={busy}>{busy && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}Create account</Button></form>);
}

const HOSPITAL_CONSENT = "I agree that D-Coramed may store these details";
function HospitalRequestForm() {
  const send = useServerFn(submitSupportMessage); const [f, setF] = useState({ hospital: "", contact: "", email: "", phone: "", address: "", note: "" }); const [busy, setBusy] = useState(false); const [done, setDone] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF((s) => ({ ...s, [k]: e.target.value }));
  const submit = async (e: React.FormEvent) => { e.preventDefault(); setBusy(true); try { await send({ data: { fullName: f.contact, email: f.email, phone: f.phone, topic: "provider_onboarding", message: `Hospital: ${f.hospital}`, consent: true, consentText: HOSPITAL_CONSENT, sourcePath: "/auth#hospital-request" } }); setDone(true); } catch (err: any) { toast.error(err?.message ?? "Error"); } finally { setBusy(false); } };
  if (done) return <div className="mt-4 p-5 border rounded-xl bg-muted/40">Request sent to {f.email}</div>;
  return (<form onSubmit={submit} className="mt-4 space-y-3"><div><Label>Hospital name *</Label><Input value={f.hospital} onChange={set("hospital")} className="h-12" /></div><div><Label>Contact person *</Label><Input value={f.contact} onChange={set("contact")} className="h-12" /></div><div className="grid grid-cols-2 gap-3"><div><Label>Email *</Label><Input type="email" value={f.email} onChange={set("email")} className="h-12" /></div><div><Label>Phone</Label><Input value={f.phone} onChange={set("phone")} className="h-12" /></div></div><Button type="submit" className="w-full h-12" disabled={busy}>{busy && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}Send request</Button></form>);
}
