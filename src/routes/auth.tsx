import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth, ROLE_LABEL, homeForRole, type AppRole } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import {
  Loader2, Building2, FlaskConical, Pill, Users, Eye, EyeOff, Mail, LockKeyhole, Apple, HeartPulse, Stethoscope
} from "lucide-react";
import logo from "@/assets/dcoramed-logo.png";
import { lovable } from "@/integrations/lovable";
import { friendlyAuthError } from "@/lib/auth-errors";
import { useServerFn } from "@tanstack/react-start";
import { submitSupportMessage } from "@/lib/support.functions";
import { useHospital, JOB_ROLE_LABEL } from "@/hooks/use-hospital";
import { WORKSTATION_FOR_JOB } from "@/lib/hospital-staff.functions";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in — D-Coramed" },
      { name: "description", content: "Sign in to your D-Coramed portal" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

type Portal = {
  key: "patient" | "doctor" | "nurse" | "hospital" | "hmo" | "pharmacy" | "lab" | "radiology" | "it" | "admin";
  title: string; blurb: string; icon: any; tone: string; defaultRole: AppRole;
};

const PORTALS: Portal[] = [
  { key: "patient",  title: "Patient / Enrollee Login", blurb: "View your health benefits", icon: HeartPulse,  tone: "from-blue-600 to-[#0056D2]", defaultRole: "patient" },
  { key: "doctor",   title: "Doctor Login", blurb: "Run consultations", icon: Stethoscope, tone: "from-sky-500 to-sky-700", defaultRole: "doctor" },
  { key: "nurse",    title: "Nurse Login", blurb: "Take patient vitals", icon: Users, tone: "from-rose-500 to-rose-700", defaultRole: "nurse" },
  { key: "hospital", title: "Hospital Staff Login", blurb: "Reception, records, billing", icon: Building2, tone: "from-blue-500 to-blue-800", defaultRole: "hospital_admin" },
  { key: "hmo",      title: "HMO Login", blurb: "Adjudicate claims", icon: Building2, tone: "from-blue-600 to-[#0056D2]", defaultRole: "hmo_admin" },
  { key: "pharmacy", title: "Pharmacy Login", blurb: "Fulfil e-prescriptions", icon: Pill, tone: "from-amber-500 to-amber-700", defaultRole: "pharmacy_admin" },
  { key: "radiology", title: "Radiology Login", blurb: "Receive radiology orders", icon: FlaskConical, tone: "from-blue-500 to-[#0056D2]", defaultRole: "radiology_admin" as AppRole },
  { key: "it", title: "IT Support Login", blurb: "Monitor system health", icon: Building2, tone: "from-slate-600 to-slate-800", defaultRole: "it_admin" as AppRole },
  { key: "lab", title: "Laboratory Login", blurb: "Receive lab orders", icon: FlaskConical, tone: "from-indigo-500 to-indigo-700", defaultRole: "lab_admin" },
];

// FIXED: Hospital Admin -> /hospital-admin (opens on Dashboard tab / Command Dashboard)
// Lab -> /hospital-lab (opens on Dashboard tab)
// Before: BOTH went to /dashboard, so neither saw their own Dashboard.
const SAFE_WORKSTATION: Record<string, string> = {
  // ADMIN — straight to Admin Command Dashboard
  hospital_admin: "/hospital-admin",
  admin: "/hospital-admin",
  super_admin: "/hospital-admin",
  hospital_administrator: "/hospital-admin",
  doctor: "/dashboard",
  nurse: "/dashboard",
  front_desk: "/dashboard",
  receptionist: "/dashboard",
  records: "/dashboard",
  records_officer: "/dashboard",
  cashier: "/dashboard",
  billing: "/dashboard",
  biller: "/dashboard",
  billing_officer: "/dashboard",
  accountant: "/dashboard",
  nhis_front_desk: "/dashboard",
  nhis_billing_officer: "/dashboard",
  hmo_officer: "/dashboard",
  hmo: "/dashboard",
  // LAB — straight to Lab Dashboard
  lab: "/hospital-lab",
  lab_scientist: "/hospital-lab",
  lab_admin: "/hospital-lab",
  lab_technician: "/hospital-lab",
  laboratory: "/hospital-lab",
  lab_tech: "/hospital-lab",
  radiographer: "/dashboard",
  radiology: "/dashboard",
  pharmacy: "/dashboard",
  pharmacist: "/dashboard",
  it: "/dashboard",
  it_staff: "/dashboard",
};

// FIX: Local overrides — WORKSTATION_FOR_JOB (imported) still maps Admin + Lab -> /dashboard.
// These run FIRST and win, so Admin / Lab are never bounced to generic /dashboard.
const LAB_ROLES = new Set(["lab", "lab_scientist", "lab_admin", "lab_technician", "laboratory", "lab_tech"]);
const ADMIN_ROLES = new Set(["hospital_admin", "admin", "super_admin", "hospital_administrator", "hospital_adminstrator"]);

const BAD_ROUTES = [
  "/hospital-admin-dashboard",
  "/hospital-nhis-dashboard",
  "/hospital-front-desk",
  "/hospital-billing",
  "/hospital-dashboard",
  "/lab-dashboard",
  "/pharmacy-dashboard",
  "/hmo-dashboard",
  "/hospital-reception-dashboard",
  "/hospital-billing",
  "/hospital-accounts-dashboard",
  "/hospital-it-dashboard",
  "/hospital-diagnostics-dashboard",
  "/hospital-radiology-dashboard",
  "/hospital-pharmacy-dashboard",
  "/hospital-lab-dashboard",
  "/hospital-doctor-dashboard",
  "/hospital-doctor",
];

function safeHome(role: string, fallback: string) {
  const key = role?.toLowerCase() || "";
  // Admin wins — never fall back to /dashboard for Admin
  if (ADMIN_ROLES.has(key)) return "/hospital-admin";
  // Lab wins — never fall back to /dashboard for Lab
  if (LAB_ROLES.has(key)) return "/hospital-lab";
  if (SAFE_WORKSTATION[key]) return SAFE_WORKSTATION[key];
  if (SAFE_WORKSTATION[role]) return SAFE_WORKSTATION[role];
  try {
    const h = homeForRole(role as any);
    if (!h || BAD_ROUTES.includes(h)) return fallback;
    // If homeForRole says /dashboard for Admin / Lab, override it
    if (ADMIN_ROLES.has(key) && h === "/dashboard") return "/hospital-admin";
    if (LAB_ROLES.has(key) && h === "/dashboard") return "/hospital-lab";
    return h;
  } catch {
    return fallback;
  }
}

function AuthPage() {
  const nav = useNavigate();
  const { session, loading, roles, primaryRole } = useAuth();
  const hospital = useHospital();
  const [portal, setPortal] = useState<Portal>(PORTALS[0]);
  const [mode, setMode] = useState("signin");

  useEffect(() => {
    if (loading || !session) return;
    if (hospital.loading) return;

    if (hospital.hospital && hospital.jobRole && primaryRole !== "platform_admin") {
      const job = (hospital.jobRole as string).toLowerCase();
      // FIX 1: Admin check FIRST — before WORKSTATION_FOR_JOB can send Admin to /dashboard
      if (ADMIN_ROLES.has(job)) {
        toast.success(`Welcome ${JOB_ROLE_LABEL[hospital.jobRole] ?? hospital.jobRole} at ${hospital.hospital.name}`);
        nav({ to: "/hospital-admin" as any, replace: true });
        return;
      }
      // FIX 2: Lab check SECOND — before WORKSTATION_FOR_JOB can send Lab to /dashboard
      if (LAB_ROLES.has(job)) {
        toast.success(`Welcome ${JOB_ROLE_LABEL[hospital.jobRole] ?? hospital.jobRole} at ${hospital.hospital.name}`);
        nav({ to: "/hospital-lab" as any, replace: true });
        return;
      }
      const safeTarget = (WORKSTATION_FOR_JOB as any)[hospital.jobRole as string] ?? (WORKSTATION_FOR_JOB as any)[job] ?? "/dashboard";
      toast.success(`Welcome ${JOB_ROLE_LABEL[hospital.jobRole] ?? hospital.jobRole} at ${hospital.hospital.name}`);
      nav({ to: safeTarget as any, replace: true });
      return;
    }

    if (roles.length === 0) return;

    // FIX: If primaryRole is Admin / Lab, go straight to their Dashboard
    const roleKey = String(primaryRole ?? "").toLowerCase();
    if (ADMIN_ROLES.has(roleKey)) {
      nav({ to: "/hospital-admin" as any, replace: true });
      return;
    }
    if (LAB_ROLES.has(roleKey)) {
      nav({ to: "/hospital-lab" as any, replace: true });
      return;
    }

    const dest = safeHome(primaryRole ?? "", "/dashboard");
    nav({ to: dest as any, replace: true });
  }, [loading, session, roles, primaryRole, nav, hospital.loading, hospital.hospital, hospital.jobRole]);

  return (
    <main className="login-split">
      <section className="login-photo"><img src="/login-team.jpg" alt="team" className="absolute inset-0 w-full h-full object-cover" /><div className="login-photo-overlay" /><Link to="/" className="login-photo-brand"><img src={logo} alt="logo" /><span>D-CORAMED</span></Link><div className="login-photo-copy"><p>TRUSTED CARE</p><span>Your health is our priority</span></div></section>
      <section className="login-form-side">
        <header className="login-topbar"><Link to="/" className="login-brand"><img src={logo} alt="logo" /><span>D-CORAMED</span></Link><nav><Link to="/contact">Contact</Link><span>·</span><Link to="/faq">Help</Link><span>·</span><Button variant="link" onClick={() => setMode("signin")}>Login</Button></nav></header>
        <div className="login-card">
          <h2>{mode === "signin" ? "Welcome back" : "Create account"}</h2>
          <div className="space-y-1.5 mt-5"><Label>Your role</Label><Select value={portal.key} onValueChange={(key) => { if (key === "admin") { nav({ to: "/admin-login" }); return; } const chosen = PORTALS.find((p) => p.key === key); if (chosen) { setPortal(chosen); setMode("signin"); }}}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{PORTALS.map((p) => <SelectItem key={p.key} value={p.key}>{p.title.replace(" Login", "")}</SelectItem>)}<SelectItem value="admin">Platform administrator</SelectItem></SelectContent></Select></div>
          {mode === "signin" ? <SignInForm /> : portal.key === "hospital" ? <HospitalRequestForm /> : <SignUpForm key={portal.key} defaultRole={portal.defaultRole} portal={portal.key} />}
          <Button variant="link" className="w-full mt-3 font-semibold" onClick={() => setMode(mode === "signin" ? "signup" : "signin")}>{mode === "signin" ? "Create account" : "Already have an account? Log in"}</Button>
        </div>
        <footer className="login-footer">© {new Date().getFullYear()} D-Coramed</footer>
      </section>
    </main>
  );
}

function SignInForm() {
  const [email, setEmail] = useState(""); const [password, setPassword] = useState(""); const [showPassword, setShowPassword] = useState(false); const [busy, setBusy] = useState(false); const [googleBusy, setGoogleBusy] = useState(false);
  async function submit(e: React.FormEvent) { e.preventDefault(); setBusy(true); const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password }); setBusy(false); if (error) return toast.error(friendlyAuthError(error.message)); toast.success("Welcome back."); }
  async function google() { setGoogleBusy(true); const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin }); if (result.error) { setGoogleBusy(false); toast.error(friendlyAuthError(result.error.message)); return; } if (result.redirected) return; toast.success("Signed in with Google."); }
  return (
    <form onSubmit={submit} className="space-y-4 mt-5">
      <div className="space-y-1.5"><Label>Email</Label><div className="login-input-wrap"><Mail aria-hidden="true" /><Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></div></div>
      <div className="space-y-1.5"><Label>Password</Label><div className="login-input-wrap"><LockKeyhole aria-hidden="true" /><Input type={showPassword ? "text" : "password"} required value={password} onChange={(e) => setPassword(e.target.value)} /><Button type="button" variant="ghost" size="icon" onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff /> : <Eye />}</Button></div></div>
      <Button type="submit" className="w-full" disabled={busy}>{busy && <Loader2 className="h-4 w-4 animate-spin" />}Login</Button>
      <div className="grid grid-cols-2 gap-3"><Button type="button" variant="outline" onClick={google} disabled={googleBusy}>{googleBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <span>G</span>}Google</Button><Button type="button" variant="outline" disabled><Apple className="h-4 w-4" />Apple</Button></div>
    </form>
  );
}

function SignUpForm({ defaultRole, portal }: { defaultRole: AppRole; portal: Portal["key"] }) {
  const [fullName, setFullName] = useState(""); const [email, setEmail] = useState(""); const [phone, setPhone] = useState(""); const [password, setPassword] = useState(""); const [role, setRole] = useState<AppRole>(defaultRole); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) { e.preventDefault(); setBusy(true); const { error } = await supabase.auth.signUp({ email: email.trim(), password, options: { emailRedirectTo: `${window.location.origin}/auth`, data: { full_name: fullName, phone, requested_role: role } } }); setBusy(false); if (error) return toast.error(friendlyAuthError(error.message)); toast.success(`${ROLE_LABEL[role]} account created`); }
  return (<form onSubmit={submit} className="space-y-4 mt-5"><div><Label>Full name</Label><Input required value={fullName} onChange={(e) => setFullName(e.target.value)} /></div><div><Label>Email</Label><Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></div><div><Label>Phone</Label><Input value={phone} onChange={(e) => setPhone(e.target.value)} /></div><div><Label>Password</Label><Input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} /></div><Button type="submit" className="w-full" disabled={busy}>{busy && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}Create account</Button></form>);
}

const HOSPITAL_CONSENT = "I agree that D-Coramed may store these details";
function HospitalRequestForm() {
  const send = useServerFn(submitSupportMessage); const [f, setF] = useState({ hospital: "", contact: "", email: "", phone: "", address: "", note: "" }); const [busy, setBusy] = useState(false); const [done, setDone] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF((s) => ({ ...s, [k]: e.target.value }));
  const submit = async (e: React.FormEvent) => { e.preventDefault(); setBusy(true); try { await send({ data: { fullName: f.contact, email: f.email, phone: f.phone, topic: "provider_onboarding", message: `Hospital: ${f.hospital}`, consent: true, consentText: HOSPITAL_CONSENT, sourcePath: "/auth#hospital-request" } }); setDone(true); } catch (err: any) { toast.error(err?.message ?? "Error"); } finally { setBusy(false); } };
  if (done) return <div className="mt-4 p-5 border rounded-xl bg-muted/40">Request sent to {f.email}</div>;
  return (<form onSubmit={submit} className="mt-4 space-y-3"><div><Label>Hospital name *</Label><Input value={f.hospital} onChange={set("hospital")} /></div><div><Label>Contact person *</Label><Input value={f.contact} onChange={set("contact")} /></div><div className="grid grid-cols-2 gap-3"><div><Label>Email *</Label><Input type="email" value={f.email} onChange={set("email")} /></div><div><Label>Phone</Label><Input value={f.phone} onChange={set("phone")} /></div></div><Button type="submit" className="w-full" disabled={busy}>{busy && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}Send request</Button></form>);
}

// Patient login link: <a href="/patient-login">Patient? Login with Phone + Hospital Number</a>
