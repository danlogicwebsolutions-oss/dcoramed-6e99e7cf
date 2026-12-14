import { pageMeta } from "@/lib/page-meta";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Key,
  Loader2,
  Lock,
  Mail,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";

type PasswordChecks = {
  length: boolean;
  upper: boolean;
  lower: boolean;
  number: boolean;
  special: boolean;
};

function getPasswordChecks(pw: string): PasswordChecks {
  return {
    length: pw.length >= 8,
    upper: /[A-Z]/.test(pw),
    lower: /[a-z]/.test(pw),
    number: /\d/.test(pw),
    special: /[^A-Za-z0-9]/.test(pw),
  };
}

function isValidEmail(v: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
}

function cleanResetUrl() {
  try {
    window.history.replaceState({}, document.title, "/reset-password");
  } catch {
    /* ignore - URL cleanup is best-effort */
  }
}

function friendlyAuthError(raw: string) {
  const lower = raw.toLowerCase();
  if (lower.includes("otp_expired") || lower.includes("expired") || lower.includes("invalid") || lower.includes("not found")) {
    return "This reset link has expired or was already used. Request a fresh link below — links expire quickly to protect your account.";
  }
  if (lower.includes("access_denied") || lower.includes("denied")) {
    return "This reset link was denied. Request a fresh link below.";
  }
  return raw || "This reset link is invalid. Request a fresh link below.";
}

function ResetPasswordPage() {
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [hasSession, setHasSession] = useState(false);
  const [checking, setChecking] = useState(true);
  const [authError, setAuthError] = useState("");
  const [formError, setFormError] = useState("");

  const [resendEmail, setResendEmail] = useState("");
  const [resending, setResending] = useState(false);
  const [resendNotice, setResendNotice] = useState("");
  const [resendError, setResendError] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);
  const [redirectCountdown, setRedirectCountdown] = useState(5);

  // Cooldown timer for resend
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = window.setTimeout(() => setResendCooldown((c) => c - 1), 1000);
    return () => window.clearTimeout(t);
  }, [resendCooldown]);

  // Auto-redirect after success
  useEffect(() => {
    if (!done) return;
    if (redirectCountdown <= 0) {
      window.location.href = "/auth";
      return;
    }
    const t = window.setTimeout(() => setRedirectCountdown((c) => c - 1), 1000);
    return () => window.clearTimeout(t);
  }, [done, redirectCountdown]);

  useEffect(() => {
    let cancelled = false;

    async function init() {
      const hashParams = new URLSearchParams(window.location.hash.substring(1));
      const queryParams = new URLSearchParams(window.location.search);

      // Prefill resend email if Supabase / your app passed it
      const emailFromUrl = queryParams.get("email") || hashParams.get("email");
      if (emailFromUrl && isValidEmail(emailFromUrl)) setResendEmail(emailFromUrl.trim().toLowerCase());

      // 1. URL error first - e.g. #error=access_denied&error_code=otp_expired
      const urlError = hashParams.get("error") || queryParams.get("error");
      const urlErrorCode = hashParams.get("error_code") || queryParams.get("error_code");
      const urlErrorDesc = hashParams.get("error_description") || queryParams.get("error_description");
      if (urlError || urlErrorCode) {
        cleanResetUrl();
        if (!cancelled) {
          setAuthError(friendlyAuthError(`${urlErrorCode || urlError} ${urlErrorDesc || ""}`.trim()));
          setHasSession(false);
          setChecking(false);
        }
        return;
      }

      // 2. Existing session - Supabase auto-detect may already have exchanged the code/hash.
      //    A logged-in user can also change password from here.
      try {
        const { data } = await supabase.auth.getSession();
        if (cancelled) return;
        if (data.session) {
          setHasSession(true);
          setChecking(false);
          // Remove tokens from the address bar so back / refresh cannot replay them
          if (window.location.hash || window.location.search) cleanResetUrl();
          return;
        }
      } catch {
        /* fall through to manual exchange */
      }

      // 3. Manual exchange - only if there is something to exchange
      const accessToken = hashParams.get("access_token");
      const refreshToken = hashParams.get("refresh_token");
      const authCode = queryParams.get("code");

      if (accessToken && refreshToken) {
        const { data, error } = await supabase.auth.setSession({
          access_token: accessToken,
          refresh_token: refreshToken,
        });
        if (cancelled) return;
        if (data?.session && !error) {
          setHasSession(true);
          setAuthError("");
          cleanResetUrl();
        } else {
          setAuthError(friendlyAuthError(error?.message || "expired"));
          setHasSession(false);
        }
        setChecking(false);
        return;
      }

      if (authCode) {
        const { data, error } = await supabase.auth.exchangeCodeForSession(authCode);
        if (cancelled) return;
        if (data?.session && !error) {
          setHasSession(true);
          setAuthError("");
          cleanResetUrl();
          setChecking(false);
          return;
        }
        // Code may already have been consumed by Supabase auto-detect - re-check session once
        const { data: retry } = await supabase.auth.getSession();
        if (cancelled) return;
        if (retry.session) {
          setHasSession(true);
          setAuthError("");
          cleanResetUrl();
        } else {
          setAuthError(friendlyAuthError(error?.message || "expired"));
          setHasSession(false);
        }
        setChecking(false);
        return;
      }

      // 4. No session, no token in URL
      if (!cancelled) {
        setHasSession(false);
        setChecking(false);
      }
    }

    init();

    // 5. Recovery event - only PASSWORD_RECOVERY proves this session came from a reset link.
    //    Do NOT accept a plain SIGNED_IN here, or a normal login would unlock password reset.
    const {
      data: listener,
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (cancelled) return;
      if (event === "PASSWORD_RECOVERY" && session) {
        setHasSession(true);
        setAuthError("");
        setChecking(false);
        cleanResetUrl();
      }
    });

    return () => {
      cancelled = true;
      listener.subscription.unsubscribe();
    };
  }, []);

  const checks = getPasswordChecks(newPass);
  const strengthCount = [checks.length, checks.upper, checks.lower, checks.number, checks.special].filter(Boolean).length;
  const passwordsMismatch = confirmPass.length > 0 && newPass !== confirmPass;
  const strengthLabel = newPass.length === 0 ? "" : strengthCount <= 2 ? "Weak" : strengthCount === 3 ? "Fair" : strengthCount === 4 ? "Good" : "Strong";
  const strengthColor = strengthCount <= 2 ? "bg-[#DC2626]" : strengthCount === 3 ? "bg-[#F59E0B]" : strengthCount === 4 ? "bg-[#2563EB]" : "bg-[#16A34A]";

  const saveNewPassword = async () => {
    setFormError("");
    if (!newPass) {
      setFormError("Enter a new password.");
      return;
    }
    if (!checks.length) {
      setFormError("Password must be at least 8 characters.");
      return;
    }
    if (strengthCount < 3) {
      setFormError("Use at least 3 of: uppercase, lowercase, number, symbol — plus 8+ characters.");
      return;
    }
    if (!confirmPass) {
      setFormError("Confirm your new password.");
      return;
    }
    if (newPass !== confirmPass) {
      setFormError("Passwords do not match.");
      return;
    }

    // Re-verify session right before update - link may have expired while typing
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session && !hasSession) {
      setAuthError("Your reset link expired while you were typing. Request a fresh link below.");
      setHasSession(false);
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password: newPass });
    setLoading(false);

    if (error) {
      const msg = error.message.toLowerCase();
      if (msg.includes("session missing") || msg.includes("expired") || msg.includes("invalid") || msg.includes("not authenticated") || msg.includes("jwt")) {
        setAuthError("Your reset link expired. Request a fresh link below.");
        setHasSession(false);
      } else if (msg.includes("same password") || msg.includes("should be different")) {
        setFormError("Choose a password different from your old one.");
      } else {
        setFormError(error.message);
      }
      return;
    }

    setDone(true);
    setRedirectCountdown(5);
    // Sign out so the old recovery session cannot be reused, and the user logs in fresh
    try {
      await supabase.auth.signOut();
    } catch {
      /* ignore - done screen is already shown */
    }
  };

  const handleRequestNewLink = async (e: FormEvent) => {
    e.preventDefault();
    setResendError("");
    setResendNotice("");
    const email = resendEmail.trim().toLowerCase();
    if (!email) {
      setResendError("Enter your email address.");
      return;
    }
    if (!isValidEmail(email)) {
      setResendError("Enter a valid email address.");
      return;
    }
    if (resendCooldown > 0) return;
    setResending(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setResending(false);
    if (error) {
      setResendError(error.message);
    } else {
      setResendNotice(`A fresh password reset link has been sent to ${email}. Check your inbox and spam folder — it expires quickly.`);
      setResendCooldown(60);
    }
  };

  if (checking) {
    return (
      <div className="min-h-screen bg-[#FEF9EC] flex items-center justify-center p-4">
        <div className="flex items-center gap-3 bg-white px-6 py-4 rounded-2xl shadow-sm border border-[#FEF3C7]">
          <Loader2 className="w-5 h-5 animate-spin text-[#0D5C5B]" />
          <p className="font-bold text-[#0D5C5B] text-sm">Verifying security token...</p>
        </div>
      </div>
    );
  }

  if (done) {
    return (
      <div className="min-h-screen bg-[#FEF9EC] flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-3xl max-w-md w-full text-center space-y-4 shadow-xl border border-[#FEF3C7]">
          <div className="w-14 h-14 bg-[#DBEAFE] text-[#2563EB] rounded-2xl mx-auto flex items-center justify-center">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <h1 className="text-[#2563EB] text-2xl font-black">Password Updated!</h1>
          <p className="text-xs text-[#64748B] leading-relaxed">Your old password has been invalidated. You can now access your account with your new password.</p>
          <a href="/auth" className="block w-full py-3.5 bg-[#0D5C5B] text-white rounded-xl text-xs font-bold hover:bg-[#0056D2] transition shadow-md">
            Login to Portal
          </a>
          <p className="text-[11px] text-[#94A3B8]">Redirecting to login in {redirectCountdown}s...</p>
        </div>
      </div>
    );
  }

  if (!hasSession) {
    return (
      <div className="min-h-screen bg-[#FEF9EC] flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-3xl max-w-md w-full text-center space-y-5 shadow-xl border border-[#FEF3C7]">
          <div className="w-12 h-12 bg-[#FEF2F2] text-[#DC2626] rounded-2xl mx-auto flex items-center justify-center">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h1 className="text-[#DC2626] text-xl font-black">Reset Link Expired or Invalid</h1>
            <p className="text-xs text-[#64748B] leading-relaxed">
              {authError || "Security links expire quickly to protect your account. Enter your email below to receive a fresh password reset link."}
            </p>
          </div>

          {resendNotice ? (
            <div className="bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] p-4 rounded-2xl text-xs font-semibold leading-relaxed">{resendNotice}</div>
          ) : (
            <form onSubmit={handleRequestNewLink} className="space-y-3 pt-2 text-left" noValidate>
              <div>
                <label htmlFor="resend-email" className="block text-[11px] font-bold text-[#475569] uppercase mb-1">
                  Registered Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-3.5" />
                  <input
                    id="resend-email"
                    type="email"
                    autoComplete="email"
                    value={resendEmail}
                    onChange={(e) => {
                      setResendEmail(e.target.value);
                      setResendError("");
                    }}
                    placeholder="Enter your registered email"
                    className="w-full pl-10 pr-4 py-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs font-medium focus:outline-none focus:border-[#0D5C5B] text-[#0F172A]"
                  />
                </div>
                {resendError && <p className="text-xs text-[#DC2626] font-medium mt-1.5">{resendError}</p>}
              </div>
              <button
                type="submit"
                disabled={resending || resendCooldown > 0}
                className="w-full py-3 bg-[#0D5C5B] text-white rounded-xl text-xs font-bold hover:bg-[#0056D2] transition flex items-center justify-center gap-2 shadow-sm disabled:opacity-50"
              >
                {resending ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
                {resending ? "Sending Link..." : resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Request New Reset Link"}
              </button>
              <p className="text-[11px] text-[#94A3B8] text-center">If that email has an account, a link is on its way. Check spam if you do not see it.</p>
            </form>
          )}

          <div className="pt-3 border-t border-[#F1F5F9]">
            <a href="/auth" className="text-xs font-bold text-[#0D5C5B] hover:underline flex items-center justify-center gap-1">
              Return to Portal Login <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FEF9EC] flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-3xl max-w-md w-full space-y-5 shadow-xl border border-[#FEF3C7]">
        <div className="space-y-1">
          <div className="w-10 h-10 bg-[#DBEAFE] text-[#0D5C5B] rounded-xl flex items-center justify-center mb-3">
            <Key className="w-5 h-5" />
          </div>
          <h1 className="text-xl font-black text-[#0D5C5B]">Set New Password</h1>
          <p className="text-xs text-[#64748B]">After saving, your old password stops working across all modules.</p>
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#15803D] bg-[#F0FDF4] border border-[#BBF7D0] rounded-lg px-2 py-1.5 w-fit">
            <ShieldCheck className="w-3.5 h-3.5" /> Verified reset link — session active
          </div>
        </div>

        {formError && <div className="bg-[#FEF2F2] border border-[#FECACA] text-[#DC2626] p-3 rounded-xl text-xs font-semibold">{formError}</div>}

        <div className="space-y-3 pt-1">
          <div>
            <label htmlFor="new-password" className="block text-[11px] font-bold text-[#475569] uppercase mb-1">
              New Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-3.5" />
              <input
                id="new-password"
                type={showNew ? "text" : "password"}
                autoComplete="new-password"
                value={newPass}
                onChange={(e) => {
                  setNewPass(e.target.value);
                  setFormError("");
                }}
                placeholder="Enter new password (min. 8 chars)"
                className="w-full pl-10 pr-11 py-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs font-medium focus:outline-none focus:border-[#0D5C5B] text-[#0F172A]"
              />
              <button
                type="button"
                aria-label={showNew ? "Hide password" : "Show password"}
                onClick={() => setShowNew((v) => !v)}
                className="absolute right-3 top-3 text-[#94A3B8] hover:text-[#0D5C5B]"
              >
                {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {newPass.length > 0 && (
              <div className="mt-2">
                <div className="flex gap-1">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <div key={i} className={`h-1.5 flex-1 rounded-full ${i < strengthCount ? strengthColor : "bg-[#E2E8F0]"}`} />
                  ))}
                </div>
                <p className="text-[11px] font-bold text-[#475569] mt-1">
                  Strength: <span className="text-[#0F172A]">{strengthLabel}</span>
                </p>
              </div>
            )}
            <ul className="mt-2 space-y-1 text-[11px] font-medium">
              {[
                ["8+ characters", checks.length],
                ["Uppercase letter", checks.upper],
                ["Lowercase letter", checks.lower],
                ["Number", checks.number],
                ["Symbol (e.g. ! @ #)", checks.special],
              ].map(([label, ok]) => (
                <li key={label as string} className={`flex items-center gap-1.5 ${ok ? "text-[#15803D]" : "text-[#94A3B8]"}`}>
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> {label as string}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <label htmlFor="confirm-password" className="block text-[11px] font-bold text-[#475569] uppercase mb-1">
              Confirm Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-3.5" />
              <input
                id="confirm-password"
                type={showConfirm ? "text" : "password"}
                autoComplete="new-password"
                value={confirmPass}
                onChange={(e) => {
                  setConfirmPass(e.target.value);
                  setFormError("");
                }}
                placeholder="Re-enter password to confirm"
                className="w-full pl-10 pr-11 py-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs font-medium focus:outline-none focus:border-[#0D5C5B] text-[#0F172A]"
              />
              <button
                type="button"
                aria-label={showConfirm ? "Hide confirm password" : "Show confirm password"}
                onClick={() => setShowConfirm((v) => !v)}
                className="absolute right-3 top-3 text-[#94A3B8] hover:text-[#0D5C5B]"
              >
                {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {passwordsMismatch && <p className="text-xs text-[#DC2626] font-medium mt-1.5">Passwords do not match.</p>}
            {!passwordsMismatch && confirmPass.length > 0 && <p className="text-xs text-[#15803D] font-medium mt-1.5">Passwords match.</p>}
          </div>

          <button
            type="button"
            onClick={saveNewPassword}
            disabled={loading}
            className="w-full py-3.5 bg-[#0D5C5B] text-white rounded-xl text-xs font-bold hover:bg-[#0056D2] transition flex items-center justify-center gap-2 shadow-md disabled:opacity-50 mt-2"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            {loading ? "Saving Password..." : "Save New Password"}
          </button>
          <p className="text-[11px] text-[#94A3B8] text-center">You will be signed out and asked to log in with your new password.</p>
        </div>
      </div>
    </div>
  );
}

export const Route = createFileRoute("/reset-password")({
  head: () => pageMeta("Set a New Password", "Update your D-Coramed account password using a recovery link."),
  component: ResetPasswordPage,
});
