// @ts-nocheck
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
  { key: "patient",  title: "Patient / Enrollee Login", blurb: "Login with Hospital Number + Phone", icon: HeartPulse,  tone: "from-blue-600 to-[#0056D2]", defaultRole: "patient" },
  { key: "doctor",   title: "Doctor Login", blurb: "Run consultations", icon: Stethoscope, tone: "from-sky-500 to-sky-700", defaultRole: "doctor" },
  { key: "nurse",    title: "Nurse Login", blurb: "Take patient vitals", icon: Users, tone: "from-rose-500 to-rose-700", defaultRole: "nurse" },
  { key: "hospital", title: "Hospital Staff Login", blurb: "Reception, records, billing", icon: Building2, tone: "from-blue-500 to-blue-800", defaultRole: "hospital_admin" },
  { key: "hmo",      title: "HMO Login", blurb: "Adjudicate claims", icon: Building2, tone: "from-blue-600 to-[#0056D2]", defaultRole: "hmo_admin" },
  { key: "pharmacy", title: "Pharmacy Login", blurb: "Fulfil e-prescriptions", icon: Pill, tone: "from-amber-500 to-amber-700", defaultRole: "pharmacy_admin" },
  { key: "radiology", title: "Radiology Login", blurb: "Receive radiology orders", icon: FlaskConical, tone: "from-blue-500 to-[#0056D2]", defaultRole: "radiology_admin" as AppRole },
  { key: "it", title: "IT Support Login", blurb: "Monitor system health", icon: Building2, tone: "from-slate-600 to-slate-800", defaultRole: "it_admin" as AppRole },
  { key: "lab", title: "Laboratory Login", blurb: "Receive lab orders", icon: FlaskConical, tone: "from-indigo-500 to-indigo-700", defaultRole: "lab_admin" },
];
const SAFE_WORKSTATION: Record<string, string> = {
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
  if (ADMIN_ROLES.has(key)) return "/hospital-admin";
  if (LAB_ROLES.has(key)) return "/hospital-lab";
  if (SAFE_WORKSTATION[key]) return SAFE_WORKSTATION[key];
  if (SAFE_WORKSTATION[role]) return SAFE_WORKSTATION[role];
  try {
    const h = homeForRole(role as any);
    if (!h || BAD_ROUTES.includes(h)) return fallback;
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
      if (ADMIN_ROLES.has(job)) {
        toast.success(`Welcome ${JOB_ROLE_LABEL[hospital.jobRole] ?? hospital.jobRole} at ${hospital.hospital.name}`);
        nav({ to: "/hospital-admin" as any, replace: true });
        return;
      }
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
    const roleKey = String(primaryRole ?? "").toLowerCase();
    if (ADMIN_ROLES.has(roleKey)) { nav({ to: "/hospital-admin" as any, replace: true }); return; }
    if (LAB_ROLES.has(roleKey)) { nav({ to: "/hospital-lab" as any, replace: true }); return; }
    const dest = safeHome(primaryRole ?? "", "/dashboard");
    nav({ to: dest as any, replace: true });
  }, [loading, session, roles, primaryRole, nav, hospital.loading, hospital.hospital, hospital.jobRole]);
  return (
    <main className="min-h-screen w-full flex flex-col lg:flex-row bg-white overflow-x-hidden">
      {/* ===== PHOTO SIDE - FIXED TO SCREEN ===== */}
      {/* Mobile: fixed 240px top banner. Desktop: sticky full-screen height, 48% width, photo never scrolls away, never stretched */}
      <section className="relative w-full h-[240px] sm:h-[280px] lg:h-screen lg:w-[48%] lg:sticky lg:top-0 shrink-0 overflow-hidden bg-[#0f4c5c]">
        <img src="/login-team.jpg" alt="D-Coramed care team" className="absolute inset-0 w-full h-full object-cover object-center" />
        {/* Dark overlay so text reads well on any photo */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/10" />
        <div className="absolute inset-0 bg-[#0f4c5c]/10" />
        <Link to="/" className="absolute top-4 left-4 sm:top-5 sm:left-6 flex items-center gap-2 bg-white/95 backdrop-blur rounded-full pl-1.5 pr-4 py-1.5 shadow-lg z-10">
          <img src={logo} alt="D-Coramed logo" className="h-8 w-8 rounded-full object-contain bg-white" />
          <span className="font-black tracking-tight text-[#0f4c5c] text-[14px] sm:text-[15px]">D-CORAMED</span>
        </Link>
        <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6 z-10">
          <p className="text-[11px] sm:text-[12px] font-black tracking-[0.25em] text-teal-300">TRUSTED CARE</p>
          <p className="text-white font-black text-[20px] sm:text-[26px] lg:text-[28px] leading-tight mt-1">Your health is our priority</p>
          <p className="text-white/80 text-[12px] sm:text-[13px] mt-1 max-w-[420px]">One login for patients, doctors, nurses, pharmacy, lab, radiology and hospital staff.</p>
          <div className="hidden sm:flex gap-2 mt-3">
            <span className="text-[11px] font-bold bg-white/15 text-white px-2.5 py-1 rounded-full backdrop-blur">✓ Secure</span>
            <span className="text-[11px] font-bold bg-white/15 text-white px-2.5 py-1 rounded-full backdrop-blur">✓ Fast</span>
            <span className="text-[11px] font-bold bg-white/15 text-white px-2.5 py-1 rounded-full backdrop-blur">✓ 24/7 Portal</span>
          </div>
        </div>
      </section>
      {/* ===== FORM SIDE - SCROLLS, PHOTO STAYS FIXED ON DESKTOP ===== */}
      <section className="flex-1 flex flex-col min-h-0 lg:min-h-screen bg-white">
        <header className="flex items-center justify-between px-4 sm:px-6 lg:px-8 py-3 border-b bg-white sticky top-0 z-10">
          <Link to="/" className="flex items-center gap-2">
            <img src={logo} alt="D-Coramed logo" className="h-8 w-8 rounded-full object-contain" />
            <span className="font-black tracking-tight text-[#0f4c5c]">D-CORAMED</span>
          </Link>
          <nav className="flex items-center gap-1 text-[13px] font-semibold text-slate-600">
            <Link to="/contact" className="hover:text-[#0056D2] px-2">Contact</Link>
            <span className="text-slate-300">·</span>
            <Link to="/faq" className="hover:text-[#0056D2] px-2">Help</Link>
            <span className="text-slate-300">·</span>
            <Button variant="link" className="px-2 text-[13px] font-semibold text-[#0056D2]" onClick={() => setMode("signin")}>Login</Button>
          </nav>
        </header>
        <div className="flex-1 flex items-start sm:items-center justify-center px-4 sm:px-6 py-6 sm:py-8 overflow-y-auto">
          <div className="w-full max-w-[440px] mx-auto">
            <h2 className="text-[24px] sm:text-[26px] font-black tracking-tight text-slate-900">{mode === "signin" ? "Welcome back" : "Create account"}</h2>
            <p className="text-[13px] text-slate-500 mt-1">{portal.key === "patient" ? "Patient? Login with your Hospital Number + Phone Number. No password needed." : portal.blurb}</p>
            <div className="space-y-1.5 mt-5">
              <Label>Your role</Label>
              <Select value={portal.key} onValueChange={(key) => { if (key === "admin") { nav({ to: "/admin-login" }); return; } const chosen = PORTALS.find((p) => p.key === key); if (chosen) { setPortal(chosen); setMode("signin"); } }}>
                <SelectTrigger className="h-11 rounded-xl"><SelectValue /></SelectTrigger>
                <SelectContent>{PORTALS.map((p) => <SelectItem key={p.key} value={p.key}>{p.title.replace(" Login", "")}</SelectItem>)}<SelectItem value="admin">Platform administrator</SelectItem></SelectContent>
              </Select>
            </div>
            {portal.key === "patient" ? (mode === "signin" ? <PatientLoginForm /> : <PatientSignupInfo onBack={() => setMode("signin")} />) : mode === "signin" ? <SignInForm /> : portal.key === "hospital" ? <HospitalRequestForm /> : <SignUpForm key={portal.key} defaultRole={portal.defaultRole} portal={portal.key} />}
            {portal.key !== "patient" && (
              <Button variant="link" className="w-full mt-3 font-semibold" onClick={() => setMode(mode === "signin" ? "signup" : "signin")}>{mode === "signin" ? "Create account" : "Already have an account? Log in"}</Button>
            )}
            {portal.key === "patient" && (
              <div className="mt-4 rounded-xl bg-amber-50 border border-amber-200 p-3 text-[12px] text-amber-800 leading-relaxed">
                <b>Patient help:</b> Your Hospital Number is on your card / file, e.g. DCORA/001. Your phone must be the one you gave at registration. Changed phone? Tell Reception to update it, then login again.
              </div>
            )}
          </div>
        </div>
        <footer className="px-4 sm:px-6 py-3 text-center text-[12px] text-slate-400 border-t">© {new Date().getFullYear()} D-Coramed</footer>
      </section>
    </main>
  );
}
// ===== PATIENT LOGIN HELPERS - Hospital Number + Phone, no password =====
function digitsOnlyStr(s: any) { return String(s || "").replace(new RegExp("[^0-9]", "g"), ""); }
function normalizePhoneStr(s: any) { let d = digitsOnlyStr(s); if (!d) return ""; if (d.startsWith("234") && d.length === 13) d = "0" + d.slice(3); if (d.length === 10 && !d.startsWith("0")) d = "0" + d; return d; }
function phonesMatchStr(a: any, b: any) { const x = normalizePhoneStr(a); const y = normalizePhoneStr(b); if (!x || !y) return false; if (x === y) return true; return x.slice(-10) === y.slice(-10) && x.slice(-10).length === 10; }
function normalizeHospitalNumberStr(s: any) { return String(s || "").trim().toUpperCase().replace(new RegExp("\\s+", "g"), ""); }
function patientHospitalNumbersStr(p: any) { return [p?.hospital_number, p?.folder, p?.folder_no, p?.mrn, p?.hospital_patient_id, p?.patient_id].map((v: any) => normalizeHospitalNumberStr(v)).filter(Boolean); }
function patientPhonesStr(p: any) { return [p?.phone, p?.phone_number, p?.mobile, p?.mobile_number, p?.contact_phone, p?.guardian_phone].filter(Boolean); }
function PatientLoginForm() {
  const nav = useNavigate();
  const [hospitalNumber, setHospitalNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const hn = normalizeHospitalNumberStr(hospitalNumber);
    const ph = normalizePhoneStr(phone);
    if (!hn) { setErrorMsg("Enter your Hospital Number. It is on your card / file, e.g. DCORA/001"); return; }
    if (!ph || ph.length < 10) { setErrorMsg("Enter your correct phone number, e.g. 0803 123 4567"); return; }
    setBusy(true); setErrorMsg("");
    try {
      const clean = hospitalNumber.trim();
      let candidates: any[] = [];
      const { data: byHn } = await supabase.from("hospital_patients").select("*").eq("hospital_number", clean).limit(5);
      if (byHn?.length) candidates = [...candidates, ...byHn];
      const { data: byFolder } = await supabase.from("hospital_patients").select("*").eq("folder", clean).limit(5);
      if (byFolder?.length) candidates = [...candidates, ...byFolder];
      const { data: byFolderNo } = await supabase.from("hospital_patients").select("*").eq("folder_no", clean).limit(5);
      if (byFolderNo?.length) candidates = [...candidates, ...byFolderNo];
      const { data: byMrn } = await supabase.from("hospital_patients").select("*").eq("mrn", clean).limit(5);
      if (byMrn?.length) candidates = [...candidates, ...byMrn];
      if (!candidates.length) {
        const { data: all } = await supabase.from("hospital_patients").select("*").order("created_at", { ascending: false }).limit(200);
        const list = all || [];
        candidates = list.filter((r: any) => patientHospitalNumbersStr(r).includes(hn));
      }
      const uniq = new Map<string, any>(); for (const c of candidates) uniq.set(c.id, c); candidates = [...uniq.values()];
      if (!candidates.length) { setErrorMsg("Hospital Number not found. Check it again or ask Reception for your correct Hospital Number."); setBusy(false); return; }
      const matched = candidates.find((c: any) => patientPhonesStr(c).some((p: any) => phonesMatchStr(p, phone)));
      if (!matched) { setErrorMsg("Hospital Number and Phone Number do not match. Check both and try again. If you changed your phone, tell Reception to update it."); setBusy(false); return; }
      try { localStorage.setItem("dcoramed_patient_login", JSON.stringify({ id: matched.id, hospital_number: matched.hospital_number || matched.folder || matched.mrn || hn, saved_at: new Date().toISOString() })); } catch {}
      toast.success(`Welcome back, ${matched.full_name || matched.name || "Patient"}!`);
      nav({ to: "/hospital-patients" as any, replace: true });
    } catch (err: any) {
      console.error(err);
      setErrorMsg("Login failed. Check network and try again.");
    }
    setBusy(false);
  }
  return (
    <form onSubmit={submit} className="space-y-4 mt-5">
      <div className="space-y-1.5">
        <Label>Hospital Number *</Label>
        <Input required value={hospitalNumber} onChange={(e) => { setHospitalNumber(e.target.value); setErrorMsg(""); }} placeholder="e.g. DCORA/001" autoComplete="off" className="h-11 rounded-xl font-bold" />
        <p className="text-[11px] text-slate-500">Found on your hospital card / file. Ask Reception if you don't know it.</p>
      </div>
      <div className="space-y-1.5">
        <Label>Phone Number *</Label>
        <Input required value={phone} onChange={(e) => { setPhone(e.target.value); setErrorMsg(""); }} placeholder="e.g. 0803 123 4567" inputMode="tel" className="h-11 rounded-xl font-bold" />
        <p className="text-[11px] text-slate-500">Must be the phone you gave at registration. 0803... or +234803... both work.</p>
      </div>
      {errorMsg && <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 text-[13px] font-bold">{errorMsg}</div>}
      <Button type="submit" className="w-full h-11 rounded-xl bg-[#0056D2] hover:bg-[#0046B0] text-white font-black" disabled={busy}>{busy && <Loader2 className="h-4 w-4 animate-spin mr-2" />}Login With Hospital Number + Phone</Button>
      <div className="flex gap-2">
        <Button type="button" variant="outline" className="flex-1 rounded-full h-10 text-[12px] font-bold" onClick={() => { setHospitalNumber(""); setPhone(""); setErrorMsg(""); }}>Clear</Button>
        <Button type="button" variant="outline" className="flex-1 rounded-full h-10 text-[12px] font-bold" onClick={() => nav({ to: "/hospital-patients" as any })}>Go to Patient Portal →</Button>
      </div>
      <p className="text-[11px] text-slate-500 text-center">No password needed. Only your own file will open.</p>
    </form>
  );
}
function PatientSignupInfo({ onBack }: { onBack: () => void }) {
  return (
    <div className="mt-5 space-y-3">
      <div className="rounded-2xl border p-4 bg-blue-50 border-blue-200">
        <p className="font-black text-[15px] text-slate-900">Patients don't create an account here</p>
        <p className="text-[13px] text-slate-600 mt-1 leading-relaxed">If you are already registered at the hospital, just login with your <b>Hospital Number + Phone Number</b>. No email / password needed.</p>
        <p className="text-[13px] text-slate-600 mt-2 leading-relaxed">Not registered yet? Visit <b>Reception</b> — they will create your file and give you your Hospital Number.</p>
      </div>
      <Button className="w-full h-11 rounded-xl bg-[#0056D2] text-white font-black" onClick={onBack}>Back to Patient Login →</Button>
    </div>
  );
}
function SignInForm() {
  const [email, setEmail] = useState(""); const [password, setPassword] = useState(""); const [showPassword, setShowPassword] = useState(false); const [busy, setBusy] = useState(false); const [googleBusy, setGoogleBusy] = useState(false);
  async function submit(e: React.FormEvent) { e.preventDefault(); setBusy(true); const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password }); setBusy(false); if (error) return toast.error(friendlyAuthError(error.message)); toast.success("Welcome back."); }
  async function google() { setGoogleBusy(true); const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin }); if (result.error) { setGoogleBusy(false); toast.error(friendlyAuthError(result.error.message)); return; } if (result.redirected) return; toast.success("Signed in with Google."); }
  return (
    <form onSubmit={submit} className="space-y-4 mt-5">
      <div className="space-y-1.5"><Label>Email</Label><div className="flex items-center gap-2 rounded-xl border px-3 bg-white focus-within:ring-2 focus-within:ring-[#0056D2]"><Mail className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" /><Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="border-0 shadow-none px-0 focus-visible:ring-0 h-11" /></div></div>
      <div className="space-y-1.5"><Label>Password</Label><div className="flex items-center gap-2 rounded-xl border px-3 bg-white focus-within:ring-2 focus-within:ring-[#0056D2]"><LockKeyhole className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" /><Input type={showPassword ? "text" : "password"} required value={password} onChange={(e) => setPassword(e.target.value)} className="border-0 shadow-none px-0 focus-visible:ring-0 h-11" /><Button type="button" variant="ghost" size="icon" onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff /> : <Eye />}</Button></div></div>
      <Button type="submit" className="w-full h-11 rounded-xl" disabled={busy}>{busy && <Loader2 className="h-4 w-4 animate-spin mr-2" />}Login</Button>
      <div className="grid grid-cols-2 gap-3"><Button type="button" variant="outline" className="rounded-xl h-11" onClick={google} disabled={googleBusy}>{googleBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <span className="font-black">G</span>} Google</Button><Button type="button" variant="outline" className="rounded-xl h-11" disabled><Apple className="h-4 w-4 mr-1" />Apple</Button></div>
    </form>
  );
}
function SignUpForm({ defaultRole, portal }: { defaultRole: AppRole; portal: Portal["key"] }) {
  const [fullName, setFullName] = useState(""); const [email, setEmail] = useState(""); const [phone, setPhone] = useState(""); const [password, setPassword] = useState(""); const [role, setRole] = useState<AppRole>(defaultRole); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) { e.preventDefault(); setBusy(true); const { error } = await supabase.auth.signUp({ email: email.trim(), password, options: { emailRedirectTo: `${window.location.origin}/auth`, data: { full_name: fullName, phone, requested_role: role } } }); setBusy(false); if (error) return toast.error(friendlyAuthError(error.message)); toast.success(`${ROLE_LABEL[role]} account created`); }
  return (<form onSubmit={submit} className="space-y-4 mt-5"><div><Label>Full name</Label><Input required value={fullName} onChange={(e) => setFullName(e.target.value)} className="h-11 rounded-xl" /></div><div><Label>Email</Label><Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="h-11 rounded-xl" /></div><div><Label>Phone</Label><Input value={phone} onChange={(e) => setPhone(e.target.value)} className="h-11 rounded-xl" /></div><div><Label>Password</Label><Input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="h-11 rounded-xl" /></div><Button type="submit" className="w-full h-11 rounded-xl" disabled={busy}>{busy && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}Create account</Button></form>);
}
const HOSPITAL_CONSENT = "I agree that D-Coramed may store these details";
function HospitalRequestForm() {
  const send = useServerFn(submitSupportMessage); const [f, setF] = useState({ hospital: "", contact: "", email: "", phone: "", address: "", note: "" }); const [busy, setBusy] = useState(false); const [done, setDone] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF((s) => ({ ...s, [k]: e.target.value }));
  const submit = async (e: React.FormEvent) => { e.preventDefault(); setBusy(true); try { await send({ data: { fullName: f.contact, email: f.email, phone: f.phone, topic: "provider_onboarding", message: `Hospital: ${f.hospital}`, consent: true, consentText: HOSPITAL_CONSENT, sourcePath: "/auth#hospital-request" } }); setDone(true); } catch (err: any) { toast.error(err?.message ?? "Error"); } finally { setBusy(false); } };
  if (done) return <div className="mt-4 p-5 border rounded-xl bg-muted/40">Request sent to {f.email}</div>;
  return (<form onSubmit={submit} className="mt-4 space-y-3"><div><Label>Hospital name *</Label><Input value={f.hospital} onChange={set("hospital")} className="h-11 rounded-xl" /></div><div><Label>Contact person *</Label><Input value={f.contact} onChange={set("contact")} className="h-11 rounded-xl" /></div><div className="grid grid-cols-2 gap-3"><div><Label>Email *</Label><Input type="email" value={f.email} onChange={set("email")} className="h-11 rounded-xl" /></div><div><Label>Phone</Label><Input value={f.phone} onChange={set("phone")} className="h-11 rounded-xl" /></div></div><Button type="submit" className="w-full h-11 rounded-xl" disabled={busy}>{busy && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}Send request</Button></form>);
}
