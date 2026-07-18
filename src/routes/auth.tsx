import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth, ROLE_LABEL, type AppRole } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { EmergencyBanner } from "@/components/emergency-banner";
import {
  Loader2, ShieldCheck, Stethoscope, HeartPulse, Building2, FlaskConical, Pill,
  Users, ArrowLeft, ArrowRight,
} from "lucide-react";
import logo from "@/assets/polycare-logo.png";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in — D-Coramed Telemedicine" },
      { name: "description", content: "Sign in or create your D-Coramed account — patients, doctors, hospitals, pharmacies, labs and HMOs." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

const SIGNUP_ROLES: AppRole[] = ["patient", "doctor", "nurse", "hospital_admin", "pharmacy_admin", "lab_admin", "hmo_admin"];

type Portal = {
  key: "patient" | "provider" | "hmo" | "pharmacy" | "lab" | "admin";
  title: string; blurb: string; icon: any; tone: string; defaultRole: AppRole;
};

const PORTALS: Portal[] = [
  { key: "patient",  title: "Patient / Enrollee Login", blurb: "View your health benefits, book verified doctors and access your encrypted consulting room.", icon: HeartPulse,  tone: "from-emerald-500 to-emerald-700", defaultRole: "patient" },
  { key: "provider", title: "Provider Login",           blurb: "Doctors, nurses and hospital staff — access medical records, submit claims and manage patient care.", icon: Stethoscope, tone: "from-sky-500 to-sky-700",      defaultRole: "doctor" },
  { key: "hmo",      title: "HMO Login",                 blurb: "Adjudicate claims, manage pre-authorisations and oversee partner hospital activity for your HMO.", icon: Building2,   tone: "from-teal-500 to-teal-700",    defaultRole: "hmo_admin" },
  { key: "pharmacy", title: "Pharmacy Login",            blurb: "Fulfil e-prescriptions and manage your pharmacy order queue.", icon: Pill,        tone: "from-amber-500 to-amber-700",  defaultRole: "pharmacy_admin" },
  { key: "lab",      title: "Laboratory Login",          blurb: "Receive lab orders, post results and track patient testing pipelines.", icon: FlaskConical,tone: "from-indigo-500 to-indigo-700",defaultRole: "lab_admin" },
];

function AuthPage() {
  const nav = useNavigate();
  const { session, loading } = useAuth();
  const [portal, setPortal] = useState<Portal | null>(null);

  useEffect(() => {
    if (!loading && session) nav({ to: "/dashboard", replace: true });
  }, [loading, session, nav]);

  return (
    <div className="min-h-screen bg-[#0a1120] text-slate-100 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(16,185,129,0.15),transparent_55%),radial-gradient(ellipse_at_bottom,rgba(26,54,93,0.6),transparent_60%)]" />
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2260%22 height=%2260%22><path d=%22M0 30h60M30 0v60%22 stroke=%22%23ffffff08%22 stroke-width=%221%22/></svg>')]" />
      <EmergencyBanner />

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
                className="group text-left rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-sm p-6 hover:bg-white/[0.06] hover:border-emerald-400/40 transition"
              >
                <div className={`inline-flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br ${p.tone} shadow-lg mb-4`}>
                  <p.icon className="h-6 w-6 text-white" />
                </div>
                <div className="font-semibold text-lg text-white">{p.title}</div>
                <p className="text-sm text-slate-400 mt-2 leading-relaxed">{p.blurb}</p>
                <div className="mt-5 inline-flex items-center gap-2 text-emerald-400 text-xs uppercase tracking-widest">
                  Enter <ArrowRight className="h-3 w-3 group-hover:translate-x-1 transition-transform" />
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="max-w-lg mx-auto">
            <button onClick={() => setPortal(null)} className="text-xs text-slate-400 hover:text-slate-200 mb-4 inline-flex items-center gap-1">
              <ArrowLeft className="h-3 w-3" /> Choose a different portal
            </button>
            <div className="rounded-2xl border border-white/10 bg-black/50 backdrop-blur-md p-8 shadow-2xl">
              <div className="flex items-center gap-3 mb-6">
                <div className={`h-11 w-11 rounded-full bg-gradient-to-br ${portal.tone} flex items-center justify-center`}>
                  <portal.icon className="h-5 w-5 text-white" />
                </div>
                <div>
                  <div className="font-semibold text-white text-lg">{portal.title}</div>
                  <div className="text-xs text-slate-400">Sign in to continue</div>
                </div>
              </div>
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

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success("Welcome back.");
  }

  async function forgot() {
    if (!email) return toast.error("Enter your email above first.");
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/auth`,
    });
    if (error) return toast.error(error.message);
    toast.success("Password reset link sent.");
  }

  return (
    <form onSubmit={submit} className="space-y-4 mt-5">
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
  const availableRoles = portal === "provider"
    ? (["doctor", "nurse", "hospital_admin"] as AppRole[])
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
        emailRedirectTo: `${window.location.origin}/dashboard`,
        data: { full_name: fullName, phone, role },
      },
    });
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success("Account created — signing you in…");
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
      <p className="text-[10px] text-slate-500 leading-relaxed">
        Provider, HMO, pharmacy and lab accounts remain unverified until credentials are approved by a D-Coramed super admin.
      </p>
    </form>
  );
}