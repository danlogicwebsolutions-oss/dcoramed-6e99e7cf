import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Loader2, ShieldCheck, ArrowLeft, Lock, KeyRound, QrCode } from "lucide-react";
import logo from "@/assets/dcoramed-logo.png";
import { friendlyAuthError } from "@/lib/auth-errors";
import { ensureValidSession, hardSignOut } from "@/lib/session-guard";
import { trackAuth } from "@/lib/auth-telemetry";
import { resetMyAuthenticator } from "@/lib/admin-mfa.functions";
import { PortalBackdrop } from "@/components/portal-backdrop";

export const Route = createFileRoute("/admin-login")({
  head: () => ({
    meta: [
      { title: "Admin sign in — D-Coramed" },
      { name: "description", content: "Restricted D-Coramed platform administrator sign in for provider vetting, payouts and audit review." },
      { property: "og:title", content: "Admin sign in — D-Coramed" },
      { property: "og:description", content: "Restricted platform administrator access to the D-Coramed command console." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminLogin,
});

const ADMIN_EMAIL = "enemari2023@gmail.com";

type Step = "password" | "verify" | "enroll";

/**
 * Returns the strongest assurance the current session can reach.
 * `next === "aal2"` means a verified TOTP factor exists and the session must
 * complete a challenge before it counts as fully authenticated.
 */
async function readAal() {
  const session = await ensureValidSession();
  if (session.status !== "authenticated") throw new Error("SESSION_EXPIRED");
  const { data, error } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (error) throw error;
  return { current: data?.currentLevel ?? null, next: data?.nextLevel ?? null };
}

function AdminLogin() {
  const nav = useNavigate();
  const { session, roles, loading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState<Step>("password");
  const [code, setCode] = useState("");
  const [factorId, setFactorId] = useState<string | null>(null);
  const [enrollQr, setEnrollQr] = useState<string | null>(null);
  const [enrollSecret, setEnrollSecret] = useState<string | null>(null);
  const mfaFlowRunning = useRef(false);

  /**
   * Second factor is mandatory for the console. If the owner account has a
   * verified TOTP factor we challenge it; if it has none we force enrolment
   * before the session is allowed anywhere near /admin.
   */
  async function requireSecondFactor(): Promise<boolean> {
    if (mfaFlowRunning.current) return false;
    mfaFlowRunning.current = true;
    try {
      const aal = await readAal();
      trackAuth({ event: "mfa_start", outcome: aal.current ?? "unknown", detail: `next:${aal.next ?? "none"}` });
      if (aal.current === "aal2") return true;

      const { data: existing, error: listError } = await supabase.auth.mfa.listFactors();
      if (listError) throw listError;
      const verifiedTotp = existing?.totp?.find((factor) => factor.status === "verified");
      if (aal.next === "aal2" && verifiedTotp) {
        setFactorId(verifiedTotp.id);
        setStep("verify");
        return false;
      }

      // No verified factor yet. Remove abandoned enrolments sequentially before
      // issuing exactly one fresh QR code for this authenticated session.
      for (const factor of existing?.all ?? []) {
        if (factor.status !== "verified") {
          const { error: removeError } = await supabase.auth.mfa.unenroll({ factorId: factor.id });
          if (removeError && !/not found/i.test(removeError.message)) throw removeError;
        }
      }
      const { data, error } = await supabase.auth.mfa.enroll({
        factorType: "totp",
        friendlyName: `D-Coramed console ${crypto.randomUUID()}`,
      });
      if (error || !data) throw error ?? new Error("Could not start two-factor setup.");
      setFactorId(data.id);
      setEnrollQr(data.totp.qr_code);
      setEnrollSecret(data.totp.secret);
      setStep("enroll");
      trackAuth({ event: "mfa_enroll_issued", outcome: "qr_issued" });
      return false;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not start two-factor setup.";
      if (message === "SESSION_EXPIRED" || /missing sub|invalid claim|bad_jwt|session/i.test(message)) {
        await hardSignOut("/admin-login", "session-expired");
        return false;
      }
      toast.error(friendlyAuthError(message));
      return false;
    } finally {
      mfaFlowRunning.current = false;
    }
  }

  async function submitCode(e: React.FormEvent) {
    e.preventDefault();
    if (!factorId) return;
    const clean = code.replace(/\D/g, "");
    if (clean.length !== 6) return toast.error("Enter the 6-digit code from your authenticator app.");
    setBusy(true);
    const sessionCheck = await ensureValidSession();
    if (sessionCheck.status !== "authenticated") {
      setBusy(false);
      await hardSignOut("/admin-login", "session-expired");
      return;
    }
    const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId, code: clean });
    setBusy(false);
    if (error) {
      setCode("");
      trackAuth({ event: "mfa_verify_failed", outcome: "invalid_code" });
      if (/missing sub|invalid claim|bad_jwt|session/i.test(error.message)) {
        await hardSignOut("/admin-login", "session-expired");
        return;
      }
      return toast.error(error.message.includes("Invalid") ? "That code is not valid. Try the next one." : error.message);
    }
    toast.success(step === "enroll" ? "Two-factor authentication enabled." : "Identity verified.");
    trackAuth({ event: "mfa_verify_ok", outcome: step, userId: sessionCheck.userId, hasSub: true, subjectMatches: true });
    setStep("password");
    setCode("");
    nav({ to: "/admin", replace: true });
  }

  async function cancelMfa() {
    mfaFlowRunning.current = true;
    trackAuth({ event: "mfa_cancel", outcome: step });
    await hardSignOut("/admin-login");
  }

  /** Wipes the enrolled factor so a brand-new QR code is issued to scan. */
  async function resetAuthenticator() {
    setBusy(true);
    try {
      await resetMyAuthenticator();
      setFactorId(null);
      setEnrollQr(null);
      setEnrollSecret(null);
      setCode("");
      setStep("password");
      mfaFlowRunning.current = false;
      toast.success("Authenticator reset — a new QR code is being issued.");
      if (await requireSecondFactor()) nav({ to: "/admin", replace: true });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not reset the authenticator.");
    } finally {
      setBusy(false);
    }
  }

  // Already signed in as an admin? Go straight to the console.
  useEffect(() => {
    if (loading || !session) return;
    const current = (session.user.email ?? "").toLowerCase();
    // Only the designated owner account may hold a session on this console.
    // Any other signed-in account is signed out here before it can proceed.
    if (current !== ADMIN_EMAIL) {
      mfaFlowRunning.current = true;
      void hardSignOut("/admin-login").then(() => {
        toast.error("Signed out — only the D-Coramed owner account can use the admin console.");
      });
      return;
    }
    if (!roles.includes("platform_admin")) return;
    if (step !== "password") return;
    void (async () => {
      if (await requireSecondFactor()) nav({ to: "/admin", replace: true });
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, session, roles, nav, step]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const entered = email.trim().toLowerCase();
    if (entered !== ADMIN_EMAIL) {
      return toast.error("This email is not authorised for the D-Coramed command console.");
    }
    setBusy(true);
    const { data, error } = await supabase.auth.signInWithPassword({ email: entered, password });
    if (error || !data.user) {
      setBusy(false);
      return toast.error(friendlyAuthError(error?.message ?? "Sign in failed"));
    }
    // Authorisation is decided server-side by RLS on user_roles — a
    // non-admin simply reads no platform_admin row here and is signed out.
    const { data: adminRow } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", data.user.id)
      .eq("role", "platform_admin")
      .maybeSingle();
    setBusy(false);
    if (!adminRow) {
      await supabase.auth.signOut();
      return toast.error("This account does not have platform administrator access.");
    }
    // The session/role effect is the single owner of MFA setup. Calling it
    // here as well races that effect and can challenge a factor after sign-out.
    toast.success("Password accepted — verifying second factor.");
  }

  async function forgot() {
    if (!email.trim()) return toast.error("Enter your admin email above first.");
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) return toast.error(friendlyAuthError(error.message));
    toast.success("Password reset link sent.");
  }

  return (
    <div className="min-h-screen bg-[#0a1120] text-slate-100 relative overflow-hidden">
      <PortalBackdrop portal="admin" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(20,184,166,0.16),transparent_55%),radial-gradient(ellipse_at_bottom,rgba(26,54,93,0.6),transparent_60%)]" />

      <header className="relative z-10 mx-auto max-w-5xl px-4 pt-8 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <img src={logo} alt="" className="h-9 w-9" />
          <div className="leading-tight">
            <div className="font-bold tracking-wide">D-CORAMED</div>
            <div className="text-[10px] uppercase tracking-[0.3em] text-purple-500/80">Command Console</div>
          </div>
        </Link>
        <Link to="/auth" className="text-xs text-slate-400 hover:text-slate-200 inline-flex items-center gap-1">
          <ArrowLeft className="h-3 w-3" /> Standard portals
        </Link>
      </header>

      <main className="relative z-10 mx-auto max-w-md px-4 py-16">
        <div className="rounded-2xl border border-white/10 bg-black/50 backdrop-blur-md p-8 shadow-2xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="h-11 w-11 rounded-full bg-gradient-to-br from-purple-600 to-purple-800 flex items-center justify-center">
              <ShieldCheck className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="font-semibold text-white text-lg">Platform administrator</h1>
              <div className="text-xs text-slate-400">Restricted access · all actions are audited</div>
            </div>
          </div>

          {step !== "password" ? (
            <form onSubmit={submitCode} className="space-y-4">
              {step === "enroll" && (
                <div className="space-y-3">
                  <div className="flex items-start gap-2 text-xs text-slate-300">
                    <QrCode className="h-4 w-4 mt-0.5 text-purple-500 shrink-0" />
                    <p>
                      Scan this code with Google Authenticator, 1Password or Authy, then enter the
                      6-digit code it shows. Two-factor authentication is required for console access.
                    </p>
                  </div>
                  {enrollQr && (
                    <img
                      src={enrollQr}
                      alt="Two-factor authentication setup QR code"
                      className="mx-auto h-44 w-44 rounded-lg bg-white p-2"
                    />
                  )}
                  {enrollSecret && (
                    <p className="text-center text-[11px] text-slate-400 break-all">
                      Can&apos;t scan? Enter this key manually:{" "}
                      <code className="text-purple-300">{enrollSecret}</code>
                    </p>
                  )}
                </div>
              )}
              {step === "verify" && (
                <p className="text-xs text-slate-300 flex items-start gap-2">
                  <KeyRound className="h-4 w-4 mt-0.5 text-purple-500 shrink-0" />
                  Enter the current 6-digit code from your authenticator app to finish signing in.
                </p>
              )}
              <div className="space-y-1.5">
                <Label htmlFor="admin-otp" className="text-slate-300">Authentication code</Label>
                <Input
                  id="admin-otp"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]*"
                  maxLength={6}
                  required
                  autoFocus
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  className="bg-white text-slate-900 tracking-[0.5em] text-center text-lg"
                />
              </div>
              <Button type="submit" disabled={busy} className="w-full bg-purple-600 hover:bg-purple-500 text-slate-950 font-semibold">
                {busy ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <ShieldCheck className="h-4 w-4 mr-2" />}
                {step === "enroll" ? "Enable two-factor" : "Verify and continue"}
              </Button>
              <button type="button" onClick={cancelMfa} className="text-xs text-slate-400 hover:text-slate-200 underline w-full text-center">
                Cancel and sign out
              </button>
              <button type="button" onClick={resetAuthenticator} disabled={busy} className="text-xs text-purple-300 hover:text-purple-200 underline w-full text-center">
                Lost your authenticator? Scan a new QR code
              </button>
            </form>
          ) : (
          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="admin-email" className="text-slate-300">Admin email</Label>
              <Input id="admin-email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="bg-white text-slate-900" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="admin-pw" className="text-slate-300">Password</Label>
              <Input id="admin-pw" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className="bg-white text-slate-900" />
            </div>
            <Button type="submit" disabled={busy} className="w-full bg-purple-600 hover:bg-purple-500 text-slate-950 font-semibold">
              {busy ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Lock className="h-4 w-4 mr-2" />} Sign in to console
            </Button>
            <button type="button" onClick={forgot} className="text-xs text-slate-400 hover:text-slate-200 underline w-full text-center">
              Forgot password?
            </button>
          </form>
          )}

          <p className="text-[11px] text-slate-500 text-center mt-6">
            Administrator accounts are provisioned by D-Coramed only. Unauthorised access attempts are logged.
          </p>
        </div>
      </main>
    </div>
  );
}
