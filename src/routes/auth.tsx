import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth, ROLE_LABEL, homeForRole, type AppRole } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import {
  Loader2, ShieldCheck, Stethoscope, HeartPulse, Building2, FlaskConical, Pill,
  Users, ArrowLeft, ArrowRight, Plus, Clock3, BadgeCheck, Eye, EyeOff, Mail, LockKeyhole, Apple,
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
      { name: "description", content: "Sign in to your D-Coramed portal — patients, doctors, hospitals, pharmacies, labs and HMOs." },
      { property: "og:title", content: "Sign in — D-Coramed" },
      { property: "og:description", content: "Sign in to your D-Coramed portal — patients, doctors, hospitals, pharmacies, labs and HMOs." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://www.dcoramed.com/auth" },
      { name: "twitter:card", content: "summary" },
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
  { key: "patient",  title: "Patient / Enrollee Login", blurb: "View your health benefits, book verified doctors and access your encrypted consulting room.", icon: HeartPulse,  tone: "from-emerald-500 to-emerald-700", defaultRole: "patient" },
  { key: "doctor",   title: "Doctor Login",             blurb: "Run consultations, access patient medical records, write e-prescriptions and order tests.", icon: Stethoscope, tone: "from-sky-500 to-sky-700",      defaultRole: "doctor" },
  { key: "nurse",    title: "Nurse Login",              blurb: "Take patient vitals, manage triage and support ward and consultation care.", icon: Users,       tone: "from-rose-500 to-rose-700",    defaultRole: "nurse" },
  { key: "hospital", title: "Hospital Staff Login",     blurb: "Reception, records, billing and hospital administration — manage patient flow and submit claims.", icon: Building2,   tone: "from-blue-500 to-blue-800",    defaultRole: "hospital_admin" },
  { key: "hmo",      title: "HMO Login",                 blurb: "Adjudicate claims, manage pre-authorisations and oversee partner hospital activity for your HMO.", icon: Building2,   tone: "from-teal-500 to-teal-700",    defaultRole: "hmo_admin" },
  { key: "pharmacy", title: "Pharmacy Login",            blurb: "Fulfil e-prescriptions and manage your pharmacy order queue.", icon: Pill,        tone: "from-amber-500 to-amber-700",  defaultRole: "pharmacy_admin" },
  { key: "radiology", title: "Radiology Login", blurb: "Receive radiology scan orders, post XRay/US/CT/MRI results and track imaging pipelines.", icon: FlaskConical, tone: "from-purple-500 to-purple-700", defaultRole: "radiology_admin" as AppRole },
  { key: "it",         title: "IT Support Login",      blurb: "Monitor system health, manage staff access and hospital IT infrastructure.", icon: Building2, tone: "from-slate-600 to-slate-800", defaultRole: "it_admin" as AppRole },
  { key: "lab",      title: "Laboratory Login",          blurb: "Receive lab orders, post results and track patient testing pipelines.", icon: FlaskConical,tone: "from-indigo-500 to-indigo-700",defaultRole: "lab_admin" },
];

const ADMIN_PORTAL = {
  title: "Administrator Login",
  blurb: "Restricted D-Coramed command console for provider vetting, payouts and audit review.",
};

// FINAL FIX: ONLY routes that EXIST - never 404
const SAFE_WORKSTATION: Record<string, string> = {
  hospital_admin: "/hospital-admin-dashboard",
  doctor: "/hospital-doctor-dashboard",
  nurse: "/hospital-doctor-dashboard",
  front_desk: "/hospital-front-desk",
  receptionist: "/hospital-front-desk",
  records: "/hospital-front-desk",
  records_officer: "/hospital-front-desk",
  cashier: "/hospital-billing",
  billing: "/hospital-billing",
  biller: "/hospital-billing",
  billing_officer: "/hospital-billing",
  accountant: "/hospital-billing",
  nhis_front_desk: "/hospital-nhis-dashboard",
  nhis_billing_officer: "/hospital-nhis-dashboard",
  hmo_officer: "/hospital-nhis-dashboard",
  hmo: "/hospital-nhis-dashboard",
  lab: "/hospital-doctor-dashboard",
  lab_scientist: "/hospital-doctor-dashboard",
  radiographer: "/hospital-doctor-dashboard",
  radiology: "/hospital-doctor-dashboard",
  pharmacy: "/hospital-billing",
  pharmacist: "/hospital-billing",
  it: "/hospital-admin-dashboard",
  it_staff: "/hospital-admin-dashboard",
};

const BAD_ROUTES = [
  "/dashboard","/hospital","/hospital-dashboard",
  "/lab-dashboard","/pharmacy-dashboard","/hmo-dashboard",
  "/hospital-reception-dashboard","/hospital-billing-dashboard",
  "/hospital-accounts-dashboard","/hospital-it-dashboard",
  "/hospital-nurse-dashboard","/hospital-diagnostics-dashboard",
  "/hospital-radiology-dashboard","/hospital-pharmacy-dashboard",
  "/hospital-lab-dashboard",
];

function safeHome(role: string, fallback: string) {
  const key = role?.toLowerCase() || "";
  if (SAFE_WORKSTATION[key]) return SAFE_WORKSTATION[key];
  if (SAFE_WORKSTATION[role]) return SAFE_WORKSTATION[role];
  try {
    const h = homeForRole(role as any);
    if (!h || BAD_ROUTES.includes(h)) return fallback;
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
      const rawTarget = SAFE_WORKSTATION[job] ?? SAFE_WORKSTATION[hospital.jobRole as string] ?? (WORKSTATION_FOR_JOB as any)[hospital.jobRole] ?? "/hospital-admin-dashboard";
      const safeTarget = BAD_ROUTES.includes(rawTarget) ? "/hospital-admin-dashboard" : rawTarget;
      toast.success(`Welcome ${JOB_ROLE_LABEL[hospital.jobRole] ?? hospital.jobRole} at ${hospital.hospital.name}`);
      nav({ to: safeTarget as any, replace: true });
      return;
    }

    if (roles.length === 0) {
      return;
    }

    const dest = safeHome(primaryRole, "/hospital-admin-dashboard");
    nav({ to: dest as any, replace: true });
  }, [loading, session, roles, primaryRole, nav, hospital.loading, hospital.hospital, hospital.jobRole]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (new URLSearchParams(window.location.search).get("reason") === "session-expired") {
      toast.info("Your session expired — please sign in again.");
      window.history.replaceState({}, "", window.location.pathname);
    }
  }, []);

  return (
    <main className="login-split">
      <section className="login-photo" aria-label="Healthcare professionals">
        <img 
          src="/login-team.jpg" 
          alt="Four healthcare professionals in scrubs and white coats at a hospital" 
          fetchPriority="high"
          className="absolute inset-0 w-full h-full object-cover"
          onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
        />
        <div className="login-photo-overlay" />
        <Link to="/" className="login-photo-brand"><img src={logo} alt="D-Coramed logo" /><span>D-CORAMED</span></Link>
        <div className="login-photo-copy">
          <p>TRUSTED CARE · EXPERT MEDICAL TEAM</p>
          <span>Your health is our priority, always.</span>
        </div>
      </section>
      <section className="login-form-side">
        <header className="login-topbar">
          <Link to="/" className="login-brand"><img src={logo} alt="D-Coramed logo" /><span>D-CORAMED</span></Link>
          <nav aria-label="Login navigation"><Link to="/contact">Contact</Link><span>·</span><Link to="/faq">Help</Link><span>·</span><Button variant="link" onClick={() => setMode("signin")}>Login</Button></nav>
        </header>
        <div className="login-card">
          <h2>{mode === "signin" ? "Welcome back" : portal.key === "hospital" ? "Request access" : "Create your account"}</h2>
          <p className="login-intro">{mode === "signin" ? "Log in to D-Coramed to manage your healthcare securely" : "Join D-Coramed to manage patients and clinic operations securely"}</p>
          <div className="space-y-1.5 mt-5">
            <Label htmlFor="login-role">Your role</Label>
            <Select value={portal.key} onValueChange={(key) => {
              if (key === "admin") { nav({ to: "/admin-login" }); return; }
              const chosen = PORTALS.find((p) => p.key === key);
              if (chosen) { setPortal(chosen); setMode("signin"); }
            }}>
              <SelectTrigger id="login-role"><SelectValue /></SelectTrigger>
              <SelectContent>{PORTALS.map((p) => <SelectItem key={p.key} value={p.key}>{p.title.replace(" Login", "")}</SelectItem>)}<SelectItem value="admin">Platform administrator</SelectItem></SelectContent>
            </Select>
          </div>
          {mode === "signin" ? <SignInForm /> : portal.key === "hospital" ? <HospitalRequestForm /> : <SignUpForm key={portal.key} defaultRole={portal.defaultRole} portal={portal.key} />}
          <p className="login-legal">{mode === "signup" ? "By creating an account, you agree to our " : "D-Coramed · "}<Link to="/terms">Terms of Service</Link> and <Link to="/privacy">Privacy Policy</Link></p>
          <Button variant="link" className="w-full mt-3 font-semibold" onClick={() => setMode(mode === "signin" ? "signup" : "signin")}>{mode === "signin" ? portal.key === "hospital" ? "Request hospital access" : "Create your account" : "Already have an account? Log in"}</Button>
        </div>
        <footer className="login-footer">© {new Date().getFullYear()} D-Coramed · <Link to="/privacy">Privacy</Link> · <Link to="/terms">Terms</Link><br /><Link to="/">Back to home</Link></footer>
      </section>
    </main>
  );
}

function SignInForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [needsVerify, setNeedsVerify] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (error) {
      setNeedsVerify(/not confirmed/i.test(error.message));
      return toast.error(friendlyAuthError(error.message));
    }
    setNeedsVerify(false);
    toast.success("Welcome back.");
  }

  async function google() {
    setGoogleBusy(true);
    const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin });
    if (result.error) { setGoogleBusy(false); toast.error(friendlyAuthError(result.error.message)); return; }
    if (result.redirected) return;
    toast.success("Signed in with Google.");
  }

  async function resendVerification() {
    if (!email.trim()) return toast.error("Enter your email address above first.");
    if (resending || cooldown > 0) return;
    setResending(true);
    const { error } = await supabase.auth.resend({
      type: "signup",
      email: email.trim(),
      options: { emailRedirectTo: `${window.location.origin}/auth` },
    });
    setResending(false);
    if (error) {
      if (/already confirmed|already registered/i.test(error.message)) {
        setNeedsVerify(false);
        return toast.success("This email is already verified — go ahead and sign in.");
      }
      return toast.error(friendlyAuthError(error.message));
    }
    setCooldown(45);
    toast.success("Verification email sent — check your inbox and spam folder.");
  }

  async function forgot() {
    if (!email) return toast.error("Enter your email above first.");
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) return toast.error(friendlyAuthError(error.message));
    toast.success("Password reset link sent — check your inbox and spam folder.");
  }

  return (
    <form onSubmit={submit} className="space-y-4 mt-5">
      <div className="space-y-1.5">
        <Label htmlFor="si-email">Email address</Label>
        <div className="login-input-wrap"><Mail aria-hidden="true" /><Input id="si-email" type="email" autoComplete="email" placeholder="you@example.com" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="si-pw">Password</Label>
        <div className="login-input-wrap"><LockKeyhole aria-hidden="true" /><Input id="si-pw" type={showPassword ? "text" : "password"} autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} /><Button type="button" variant="ghost" size="icon" className="login-password-toggle" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff /> : <Eye />}</Button></div>
      </div>
      <Button type="submit" className="login-submit w-full" disabled={busy}>{busy && <Loader2 className="h-4 w-4 animate-spin" />}Login</Button>
      <div className="flex justify-end"><Link to="/forgot-password" className="text-xs text-primary">Forgot password?</Link></div>
      {needsVerify && <div className="space-y-2 text-xs text-muted-foreground"><p>Your email address isn't verified yet.</p><Button type="button" variant="outline" onClick={resendVerification} disabled={resending || cooldown > 0} className="w-full">{cooldown > 0 ? `Resend verification email (${cooldown}s)` : "Resend verification email"}</Button></div>}
      <div className="login-divider"><span>or continue with</span></div>
      <div className="grid grid-cols-2 gap-3">
        <Button type="button" variant="outline" onClick={google} disabled={googleBusy}>{googleBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <span className="font-bold">G</span>}Google</Button>
        <Button type="button" variant="outline" disabled title="Apple sign-in is not configured"><Apple className="h-4 w-4" />Apple</Button>
      </div>
    </form>
  );
}

function SignUpForm({ defaultRole, portal }: { defaultRole: AppRole; portal: Portal["key"] }) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<AppRole>(defaultRole);
  const [busy, setBusy] = useState(false);
  const [createdFor, setCreatedFor] = useState<string | null>(null);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [sendCount, setSendCount] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  async function resendConfirm() {
    if (!createdFor || resending || cooldown > 0 || sendCount >= 5) return;
    setResending(true);
    const { error } = await supabase.auth.resend({
      type: "signup",
      email: createdFor,
      options: { emailRedirectTo: `${window.location.origin}/auth` },
    });
    setResending(false);
    if (error) {
      if (/already confirmed|already registered/i.test(error.message)) {
        toast.success("This account is already confirmed — you can sign in now.");
        return;
      }
      toast.error(friendlyAuthError(error.message));
      return;
    }
    setSendCount((c) => c + 1);
    setCooldown(60);
    toast.success("Confirmation email sent again — check your inbox and spam folder.");
  }

  const availableRoles = portal === "doctor"
    ? (["doctor"] as AppRole[])
    : portal === "nurse"
    ? (["nurse"] as AppRole[])
    : portal === "hospital"
    ? (["hospital_admin"] as AppRole[])
    : portal === "patient"
    ? (["patient"] as AppRole[])
    : portal === "hmo"
    ? (["hmo_admin"] as AppRole[])
    : portal === "pharmacy"
    ? (["pharmacy_admin"] as AppRole[])
    : (["lab_admin"] as AppRole[]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 8) return toast.error("Password must be at least 8 characters.");
    setBusy(true);
    const { error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth`,
        data: { full_name: fullName, phone, requested_role: role },
      },
    });
    setBusy(false);
    if (error) return toast.error(friendlyAuthError(error.message));
    setCreatedFor(email.trim());
    setCooldown(60);
    toast.success(`${ROLE_LABEL[role]} account created — verify your email, then sign in to your portal.`);
  }

  return (
    <form onSubmit={submit} className="space-y-4 mt-5">
      <div className="space-y-1.5">
        <Label htmlFor="su-name" className="font-medium text-muted-foreground">Full name</Label>
        <Input id="su-name" required value={fullName} onChange={(e) => setFullName(e.target.value)} className="bg-muted/40" />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="su-email" className="font-medium text-muted-foreground">Email</Label>
        <Input id="su-email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="bg-muted/40" />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="su-phone" className="font-medium text-muted-foreground">Phone</Label>
        <Input id="su-phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+234…" className="bg-muted/40" />
      </div>
      {availableRoles.length > 1 && (
        <div className="space-y-1.5">
          <Label htmlFor="su-role" className="font-medium text-muted-foreground">I am a…</Label>
          <Select value={role} onValueChange={(v) => setRole(v as AppRole)}>
            <SelectTrigger id="su-role" className="bg-muted/40"><SelectValue /></SelectTrigger>
            <SelectContent>
              {availableRoles.map((r) => <SelectItem key={r} value={r}>{ROLE_LABEL[r]}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      )}
      <div className="space-y-1.5">
        <Label htmlFor="su-pw" className="font-medium text-muted-foreground">Password (min. 8 characters)</Label>
        <Input id="su-pw" type="password" autoComplete="new-password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} className="bg-muted/40" />
      </div>
      <Button type="submit" className="w-full font-semibold shadow-lg shadow-primary/20" disabled={busy}>
        {busy && <Loader2 className="h-4 w-4 mr-2 animate-spin" />} Create account
      </Button>
      {createdFor && (
        <div className="space-y-2 rounded-lg border border-primary/20 bg-primary/10 p-3 text-xs text-foreground/80">
          <p>
            We sent a confirmation link to <strong>{createdFor}</strong>. Open it to activate your{" "}
            {ROLE_LABEL[role]} account, then sign in. Check your spam or promotions folder too.
          </p>
          <Button
            type="button"
            variant="outline"
            onClick={resendConfirm}
            disabled={resending || cooldown > 0 || sendCount >= 5}
            className="w-full text-foreground hover:bg-muted"
          >
            {resending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            {sendCount >= 5
              ? "Resend limit reached — contact support"
              : cooldown > 0
                ? `Resend confirmation email (${cooldown}s)`
                : "Didn't get it? Resend confirmation email"}
          </Button>
          {sendCount > 0 && sendCount < 5 && (
            <p className="text-[10px] text-muted-foreground">
              Sent {sendCount} {sendCount === 1 ? "time" : "times"} · {5 - sendCount} left today.
            </p>
          )}
        </div>
      )}
      <p className="text-[10px] text-muted-foreground leading-relaxed">
        Provider, HMO, pharmacy and lab accounts remain unverified until credentials are approved by a D-Coramed super admin.
      </p>
    </form>
  );
}

const HOSPITAL_CONSENT =
  "I agree that D-Coramed may store these details and contact me to set up our hospital's administrator account.";

function HospitalRequestForm() {
  const send = useServerFn(submitSupportMessage);
  const [f, setF] = useState({ hospital: "", contact: "", email: "", phone: "", address: "", note: "" });
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setF((s) => ({ ...s, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.hospital.trim() || !f.contact.trim() || !f.email.trim()) {
      toast.error("Please fill in hospital name, contact person and email.");
      return;
    }
    setBusy(true);
    try {
      const message = [
        "NEW HOSPITAL ACCESS REQUEST — please create a hospital admin account.",
        `Hospital: ${f.hospital}`,
        `Contact person: ${f.contact}`,
        `Address: ${f.address || "—"}`,
        `Message: ${f.note || "—"}`,
      ].join("\n");
      await send({
        data: {
          fullName: f.contact, email: f.email, phone: f.phone, topic: "provider_onboarding",
          message, consent: true, consentText: HOSPITAL_CONSENT, sourcePath: "/auth#hospital-request",
        },
      });
      setDone(true);
    } catch (err: any) {
      toast.error(err?.message ?? "Could not send your request. Please retry.");
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <div className="mt-4 rounded-xl border border-border bg-muted/40 p-5 text-sm">
        <div className="font-semibold text-foreground">Request sent — thank you.</div>
        <p className="mt-1 text-muted-foreground">
          The D-Coramed team will verify your hospital and email the administrator login details to {f.email}.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="mt-4 space-y-3">
      <p className="text-xs text-muted-foreground">
        Want your hospital on D-Coramed? Send us your details and we'll create your hospital admin account.
      </p>
      <div><Label>Hospital name *</Label><Input value={f.hospital} onChange={set("hospital")} maxLength={160} /></div>
      <div><Label>Contact person *</Label><Input value={f.contact} onChange={set("contact")} maxLength={120} /></div>
      <div className="grid grid-cols-2 gap-3">
        <div><Label>Email *</Label><Input type="email" value={f.email} onChange={set("email")} maxLength={255} /></div>
        <div><Label>Phone</Label><Input value={f.phone} onChange={set("phone")} maxLength={40} /></div>
      </div>
      <div><Label>Hospital address</Label><Input value={f.address} onChange={set("address")} maxLength={300} /></div>
      <div>
        <Label>Message</Label>
        <textarea value={f.note} onChange={set("note")} maxLength={2000} rows={3}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
      </div>
      <p className="text-[11px] text-muted-foreground">{HOSPITAL_CONSENT}</p>
      <Button type="submit" className="w-full" disabled={busy}>
        {busy && <Loader2 className="h-4 w-4 mr-2 animate-spin" />} Send request
      </Button>
    </form>
  );
}
