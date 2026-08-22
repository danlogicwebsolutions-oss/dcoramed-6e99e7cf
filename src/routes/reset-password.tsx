import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Loader2, ShieldCheck } from "lucide-react";

import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PortalBackdrop } from "@/components/portal-backdrop";


export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Set a New Password — D-Coramed" },
      { name: "description", content: "Choose a new password for your D-Coramed portal account and get straight back to your consultations." },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "Set a New Password — D-Coramed" },
      { property: "og:description", content: "Choose a new password for your D-Coramed portal account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ResetPassword,
});

function ResetPassword() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [valid, setValid] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);

  const [problem, setProblem] = useState<string | null>(null);

  // A recovery link can arrive in three shapes depending on the flow Supabase
  // used: an implicit-grant hash, a PKCE `?code=`, or a `?token_hash=` pair.
  // Only a genuine recovery grant may unlock the form — a leftover ordinary
  // session must not be enough to change the account password.
  useEffect(() => {
    if (typeof window === "undefined") return;
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const query = new URLSearchParams(window.location.search);

    const errorCode = hash.get("error_code") ?? query.get("error_code");
    const errorDesc = hash.get("error_description") ?? query.get("error_description");
    if (errorCode) {
      setProblem(
        errorCode === "otp_expired"
          ? "This reset link has expired. Reset links are single-use and time-limited — request a fresh one."
          : (errorDesc ?? "").replace(/\+/g, " ") || "This reset link is no longer valid.",
      );
      setReady(true);
      return;
    }

    const isRecoveryHash = hash.get("type") === "recovery" || window.location.hash.includes("type=recovery");
    const tokenHash = query.get("token_hash");
    const isRecoveryToken = tokenHash && (query.get("type") ?? "recovery") === "recovery";

    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" || (isRecoveryHash && session)) {
        setValid(true);
        setReady(true);
      }
    });

    void (async () => {
      // `?token_hash=` links are not consumed automatically; verify explicitly.
      if (isRecoveryToken) {
        const { error } = await supabase.auth.verifyOtp({ type: "recovery", token_hash: tokenHash! });
        if (error) {
          setProblem("This reset link has already been used or has expired. Request a fresh one.");
          setReady(true);
          return;
        }
        setValid(true);
        setReady(true);
        return;
      }

      const { data } = await supabase.auth.getSession();
      // Accept an existing session only when this page was actually opened
      // through a recovery link (hash or PKCE code exchange).
      if (data.session && (isRecoveryHash || query.has("code"))) setValid(true);
      setReady(true);
    })();

    return () => sub.subscription.unsubscribe();
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 8) return toast.error("Use at least 8 characters.");
    if (password !== confirm) return toast.error("Both passwords must match.");
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success("Password updated — you're signed in.");
    await navigate({ to: "/dashboard" });
  }

  return (
    <main className="premium-backdrop min-h-dvh flex items-center justify-center px-4 py-16 relative overflow-hidden">
      <PortalBackdrop portal="provider" tone="light" />
      <div className="glass-panel w-full max-w-md rounded-2xl p-8 relative z-10">

        <div className="flex items-center gap-2 text-primary mb-2">
          <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          <span className="text-xs uppercase tracking-widest">Secure password reset</span>
        </div>
        <h1 className="text-2xl font-semibold mb-1">Set a new password</h1>
        <p className="text-sm text-muted-foreground mb-6">
          Choose a strong password you don't use anywhere else. You'll be signed in straight afterwards.
        </p>

        {!ready ? (
          <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 inline mr-2 animate-spin" aria-hidden="true" />
            Checking your reset link…
          </p>
        ) : !valid ? (
          <div className="space-y-4">
            <p role="alert" className="text-sm text-destructive">
              {problem ?? "This reset link is invalid or has expired. Request a fresh one from the sign-in page."}
            </p>
            <Button asChild className="w-full"><Link to="/auth">Back to sign in</Link></Button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="rp-pw">New password</Label>
              <Input id="rp-pw" type="password" autoComplete="new-password" required minLength={8}
                value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="rp-confirm">Confirm new password</Label>
              <Input id="rp-confirm" type="password" autoComplete="new-password" required minLength={8}
                value={confirm} onChange={(e) => setConfirm(e.target.value)} />
            </div>
            <Button type="submit" className="w-full" disabled={busy}>
              {busy && <Loader2 className="h-4 w-4 mr-2 animate-spin" aria-hidden="true" />}
              Update password
            </Button>
          </form>
        )}
      </div>
    </main>
  );
}
