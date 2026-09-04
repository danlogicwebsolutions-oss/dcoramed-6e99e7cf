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
  Users, ArrowLeft, ArrowRight,
} from "lucide-react";
import logo from "@/assets/dcoramed-logo.png";
import { lovable } from "@/integrations/lovable";
import { friendlyAuthError } from "@/lib/auth-errors";
import { PortalBackdrop, portalPhoto } from "@/components/portal-backdrop";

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

// Roles are now scoped per portal (see SignUpForm).

type Portal = {
  key: "patient" | "doctor" | "nurse" | "hospital" | "hmo" | "pharmacy" | "lab" | "admin";
  title: string; blurb: string; icon: any; tone: string; defaultRole: AppRole;
};

const PORTALS: Portal[] = [
  { key: "patient",  title: "Patient / Enrollee Login", blurb: "View your health benefits, book verified doctors and access your encrypted consulting room.", icon: HeartPulse,  tone: "from-emerald-500 to-emerald-700", defaultRole: "patient" },
  { key: "doctor",   title: "Doctor Login",             blurb: "Run consultations, access patient medical records, write e-prescriptions and order tests.", icon: Stethoscope, tone: "from-sky-500 to-sky-700",      defaultRole: "doctor" },
  { key: "nurse",    title: "Nurse Login",              blurb: "Take patient vitals, manage triage and support ward and consultation care.", icon: Users,       tone: "from-rose-500 to-rose-700",    defaultRole: "nurse" },
  { key: "hospital", title: "Hospital Staff Login",     blurb: "Reception, records, billing and hospital administration — manage patient flow and submit claims.", icon: Building2,   tone: "from-blue-500 to-blue-800",    defaultRole: "hospital_admin" },
  { key: "hmo",      title: "HMO Login",                 blurb: "Adjudicate claims, manage pre-authorisations and oversee partner hospital activity for your HMO.", icon: Building2,   tone: "from-teal-500 to-teal-700",    defaultRole: "hmo_admin" },
  { key: "pharmacy", title: "Pharmacy Login",            blurb: "Fulfil e-prescriptions and manage your pharmacy order queue.", icon: Pill,        tone: "from-amber-500 to-amber-700",  defaultRole: "pharmacy_admin" },
  { key: "lab",      title: "Laboratory Login",          blurb: "Receive lab orders, post results and track patient testing pipelines.", icon: FlaskConical,tone: "from-indigo-500 to-indigo-700",defaultRole: "lab_admin" },
];

const ADMIN_PORTAL = {
  title: "Administrator Login",
  blurb: "Restricted D-Coramed command console for provider vetting, payouts and audit review.",
};

function AuthPage() {
  const nav = useNavigate();
  const { session, loading, roles, primaryRole } = useAuth();
  const [portal, setPortal] = useState<Portal | null>(null);

  // Role-based redirect matrix: wait for roles to resolve, then send each
  // account type to its own portal home (fallback: /dashboard).
  useEffect(() => {
    if (loading || !session) return;
    if (roles.length === 0) {
      const t = setTimeout(() => nav({ to: "/dashboard", replace: true }), 1500);
      return () => clearTimeout(t);
    }
    nav({ to: homeForRole(primaryRole), replace: true });
    return;
  }, [loading, session, roles, primaryRole, nav]);

  // Explain a bounce-back caused by an expired or invalid session.
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (new URLSearchParams(window.location.search).get("reason") === "session-expired") {
      toast.info("Your session expired — please sign in again.");
      window.history.replaceState({}, "", window.location.pathname);
    }
  }, []);

  return (
    <div className="min-h-screen bg-[#0a1120] text-slate-100 relative overflow-hidden">
      <PortalBackdrop portal={portal?.key ?? "default"} />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(16,185,129,0.15),transparent_55%),radial-gradient(ellipse_at_bottom,rgba(26,54,93,0.6),transparent_60%)]" />
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2260%22 height=%2260%22><path d=%22M0 30h60M30 0v60%22 stroke=%22%23ffffff08%22 stroke-width=%221%22/></svg>')]" />

      <header className="relative z-10 mx-auto max-w-6xl px-4 pt-8 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <img src={logo} alt="" className="h-9 w-9" />
          <div className="leading-tight">
            <div className="font-bold tracking-wide">D-CORAMED</div>
            <div className="text-[10px] uppercase tracking-[0.3em] text-emerald-400/80">Healthcare Portal</div>
          </div>
        </Link>
        <Link to="/" className="text-xs text-slate-400 hover:text-slate-200 inline-flex items-center gap-1">
          <ArrowLeft className="h-3 w-3" /> Back to home
        </Link>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-4 py-10">
        <div className="text-center mb-10">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">D-Coramed Healthcare Technology Portal</h1>
          <p className="italic text-slate-400 mt-2">Your Health… We Care</p>
          <div className="inline-flex items-center gap-2 mt-5 rounded-full bg-black/50 border border-white/10 px-4 py-1.5 text-[11px] uppercase tracking-[0.25em] text-emerald-400">
            <ShieldCheck className="h-3 w-3" /> Secure Health Portal
          </div>
        </div>

        {!portal ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {PORTALS.map((p) => (
              <button
                key={p.key}
                onClick={() => setPortal(p)}
                className="group text-left rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-sm overflow-hidden hover:bg-white/[0.06] hover:border-emerald-400/40 transition"
              >
                <div className="relative h-32 w-full overflow-hidden">
                  <img
                    src={portalPhoto(p.key).src}
                    alt={portalPhoto(p.key).alt}
                    loading="lazy"
                    width={1280}
                    height={832}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0a1120] via-[#0a1120]/40 to-transparent" />
                  <div className={`absolute bottom-3 left-4 inline-flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br ${p.tone} shadow-lg`}>
                    <p.icon className="h-5 w-5 text-white" />
                  </div>
                </div>
                <div className="p-6">
                  <div className="font-semibold text-lg text-white">{p.title}</div>
                  <p className="text-sm text-slate-400 mt-2 leading-relaxed">{p.blurb}</p>
                  <div className="mt-5 inline-flex items-center gap-2 text-emerald-400 text-xs uppercase tracking-widest">
                    Enter <ArrowRight className="h-3 w-3 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </button>
            ))}
            <Link
              to="/admin-login"
              className="group text-left rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-sm overflow-hidden hover:bg-white/[0.06] hover:border-teal-400/40 transition"
            >
              <div className="relative h-32 w-full overflow-hidden">
                <img
                  src={portalPhoto("admin").src}
                  alt={portalPhoto("admin").alt}
                  loading="lazy"
                  width={1280}
                  height={832}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0a1120] via-[#0a1120]/40 to-transparent" />
                <div className="absolute bottom-3 left-4 inline-flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-teal-500 to-emerald-700 shadow-lg">
                  <ShieldCheck className="h-5 w-5 text-white" />
                </div>
              </div>
              <div className="p-6">
                <div className="font-semibold text-lg text-white">{ADMIN_PORTAL.title}</div>
                <p className="text-sm text-slate-400 mt-2 leading-relaxed">{ADMIN_PORTAL.blurb}</p>
                <div className="mt-5 inline-flex items-center gap-2 text-teal-400 text-xs uppercase tracking-widest">
                  Enter console <ArrowRight className="h-3 w-3 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </Link>
          </div>
        ) : (
          <div className="max-w-lg mx-auto">
            <button onClick={() => setPortal(null)} className="text-xs text-slate-400 hover:text-slate-200 mb-4 inline-flex items-center gap-1">
              <ArrowLeft className="h-3 w-3" /> Choose a different portal
            </button>
            <div className="rounded-2xl border border-white/10 bg-black/50 backdrop-blur-md shadow-2xl overflow-hidden">
              <div className="relative h-40 w-full overflow-hidden">
                <img
                  src={portalPhoto(portal.key).src}
                  alt={portalPhoto(portal.key).alt}
                  width={1280}
                  height={832}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent" />
                <div className="absolute bottom-4 left-6 flex items-center gap-3">
                  <div className={`h-11 w-11 rounded-full bg-gradient-to-br ${portal.tone} flex items-center justify-center shadow-lg`}>
                    <portal.icon className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <div className="font-semibold text-white text-lg">{portal.title}</div>
                    <div className="text-xs text-slate-300">{portal.blurb}</div>
                  </div>
                </div>
              </div>
              <div className="p-8 pt-6">
              <Tabs defaultValue="signin">
                <TabsList className="grid grid-cols-2 w-full bg-white/5">
                  <TabsTrigger value="signin">Sign in</TabsTrigger>
                  <TabsTrigger value="signup">Create account</TabsTrigger>
                </TabsList>
                <TabsContent value="signin"><SignInForm /></TabsContent>
                <TabsContent value="signup"><SignUpForm defaultRole={portal.defaultRole} portal={portal.key} /></TabsContent>
              </Tabs>
              <p className="text-[11px] text-slate-500 text-center mt-5">
                Provider & institutional accounts must be verified by a D-Coramed super admin before elevated access.
              </p>
              </div>
            </div>
            <p className="text-center text-[11px] text-slate-500 mt-6">
              By continuing you agree to our{" "}
              <Link to="/terms" className="underline hover:text-slate-300">Terms</Link> and{" "}
              <Link to="/privacy" className="underline hover:text-slate-300">Privacy Policy</Link>.
            </p>
          </div>
        )}

        <footer className="mt-16 text-center text-[11px] text-slate-500">
          © {new Date().getFullYear()} D-Coramed Healthcare Technology · Operated by Dan Logic Web Solutions · CAC BNR: 9473019 · NDPC/DCP/12884<br />
          Secure · Modern · Compliant Healthcare
        </footer>
      </main>
    </div>
  );
}

function SignInForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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
      options: { emailRedirectTo: `${window.location.origin}/dashboard` },
    });
    setResending(false);
    if (error) {
      // Already-confirmed accounts return an error here; that is good news.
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
      <Button type="button" onClick={google} disabled={googleBusy} className="w-full bg-white text-slate-900 hover:bg-slate-100 font-semibold border border-slate-300">
        {googleBusy ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : (
          <svg className="h-4 w-4 mr-2" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
        )}
        Continue with Google
      </Button>
      <div className="relative py-1"><div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/10" /></div><div className="relative flex justify-center text-[10px] uppercase tracking-widest"><span className="bg-black/50 px-2 text-slate-500">or with email</span></div></div>
      <div className="space-y-1.5">
        <Label htmlFor="si-email" className="text-slate-300">Email</Label>
        <Input id="si-email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="bg-white text-slate-900" />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="si-pw" className="text-slate-300">Password</Label>
        <Input id="si-pw" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className="bg-white text-slate-900" />
      </div>
      <Button type="submit" className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold" disabled={busy}>
        {busy && <Loader2 className="h-4 w-4 mr-2 animate-spin" />} Sign in
      </Button>
      {needsVerify && (
        <div className="rounded-lg border border-teal-400/30 bg-teal-400/10 p-3 text-xs text-teal-100">
          Your email address isn't verified yet. We sent a confirmation link when you registered.
        </div>
      )}
      <Button
        type="button"
        variant="outline"
        onClick={resendVerification}
        disabled={resending || cooldown > 0}
        className="w-full border-white/20 bg-transparent text-slate-200 hover:bg-white/10 hover:text-white"
      >
        {resending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
        {cooldown > 0 ? `Resend verification email (${cooldown}s)` : "Resend verification email"}
      </Button>
      <button type="button" onClick={forgot} className="text-xs text-slate-400 hover:text-slate-200 underline w-full text-center">
        Forgot password?
      </button>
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
      options: { emailRedirectTo: `${window.location.origin}/dashboard` },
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
    // The selected portal role is applied server-side by the signup trigger,
    // but only for non-privileged roles (patient, doctor, nurse, hospital /
    // pharmacy / lab / HMO admin). platform_admin can never be self-assigned,
    // and provider accounts stay unverified until a platform admin approves
    // their credentials — the role only decides which portal they land in.
    const { error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/dashboard`,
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
        <Label htmlFor="su-name" className="text-slate-300">Full name</Label>
        <Input id="su-name" required value={fullName} onChange={(e) => setFullName(e.target.value)} className="bg-white text-slate-900" />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="su-email" className="text-slate-300">Email</Label>
        <Input id="su-email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="bg-white text-slate-900" />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="su-phone" className="text-slate-300">Phone</Label>
        <Input id="su-phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+234…" className="bg-white text-slate-900" />
      </div>
      {availableRoles.length > 1 && (
        <div className="space-y-1.5">
          <Label htmlFor="su-role" className="text-slate-300">I am a…</Label>
          <Select value={role} onValueChange={(v) => setRole(v as AppRole)}>
            <SelectTrigger id="su-role" className="bg-white text-slate-900"><SelectValue /></SelectTrigger>
            <SelectContent>
              {availableRoles.map((r) => <SelectItem key={r} value={r}>{ROLE_LABEL[r]}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      )}
      <div className="space-y-1.5">
        <Label htmlFor="su-pw" className="text-slate-300">Password (min. 8 characters)</Label>
        <Input id="su-pw" type="password" autoComplete="new-password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} className="bg-white text-slate-900" />
      </div>
      <Button type="submit" className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold" disabled={busy}>
        {busy && <Loader2 className="h-4 w-4 mr-2 animate-spin" />} Create account
      </Button>
      {createdFor && (
        <div className="space-y-2 rounded-lg border border-teal-400/30 bg-teal-400/10 p-3 text-xs text-teal-100">
          <p>
            We sent a confirmation link to <strong>{createdFor}</strong>. Open it to activate your{" "}
            {ROLE_LABEL[role]} account, then sign in. Check your spam or promotions folder too.
          </p>
          <Button
            type="button"
            variant="outline"
            onClick={resendConfirm}
            disabled={resending || cooldown > 0 || sendCount >= 5}
            className="w-full border-white/20 bg-transparent text-slate-100 hover:bg-white/10 hover:text-white"
          >
            {resending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            {sendCount >= 5
              ? "Resend limit reached — contact support"
              : cooldown > 0
                ? `Resend confirmation email (${cooldown}s)`
                : "Didn't get it? Resend confirmation email"}
          </Button>
          {sendCount > 0 && sendCount < 5 && (
            <p className="text-[10px] text-teal-200/80">
              Sent {sendCount} {sendCount === 1 ? "time" : "times"} · {5 - sendCount} left today.
            </p>
          )}
        </div>
      )}
      <p className="text-[10px] text-slate-500 leading-relaxed">
        Provider, HMO, pharmacy and lab accounts remain unverified until credentials are approved by a D-Coramed super admin.
      </p>

    </form>
  );
}