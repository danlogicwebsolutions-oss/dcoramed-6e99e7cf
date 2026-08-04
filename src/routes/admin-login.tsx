import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Loader2, ShieldCheck, ArrowLeft, Lock } from "lucide-react";
import logo from "@/assets/dcoramed-logo.png";
import { friendlyAuthError } from "@/lib/auth-errors";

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

function AdminLogin() {
  const nav = useNavigate();
  const { session, roles, loading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  // Already signed in as an admin? Go straight to the console.
  useEffect(() => {
    if (loading || !session) return;
    const current = (session.user.email ?? "").toLowerCase();
    // Only the designated owner account may hold a session on this console.
    // Any other signed-in account is signed out here before it can proceed.
    if (current !== ADMIN_EMAIL) {
      supabase.auth.signOut().then(() => {
        toast.error("Signed out — only the D-Coramed owner account can use the admin console.");
      });
      return;
    }
    if (roles.includes("platform_admin")) nav({ to: "/admin", replace: true });
  }, [loading, session, roles, nav]);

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
    toast.success("Welcome back, administrator.");
    nav({ to: "/admin", replace: true });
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
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(20,184,166,0.16),transparent_55%),radial-gradient(ellipse_at_bottom,rgba(26,54,93,0.6),transparent_60%)]" />

      <header className="relative z-10 mx-auto max-w-5xl px-4 pt-8 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <img src={logo} alt="" className="h-9 w-9" />
          <div className="leading-tight">
            <div className="font-bold tracking-wide">D-CORAMED</div>
            <div className="text-[10px] uppercase tracking-[0.3em] text-teal-400/80">Command Console</div>
          </div>
        </Link>
        <Link to="/auth" className="text-xs text-slate-400 hover:text-slate-200 inline-flex items-center gap-1">
          <ArrowLeft className="h-3 w-3" /> Standard portals
        </Link>
      </header>

      <main className="relative z-10 mx-auto max-w-md px-4 py-16">
        <div className="rounded-2xl border border-white/10 bg-black/50 backdrop-blur-md p-8 shadow-2xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="h-11 w-11 rounded-full bg-gradient-to-br from-teal-500 to-emerald-700 flex items-center justify-center">
              <ShieldCheck className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="font-semibold text-white text-lg">Platform administrator</h1>
              <div className="text-xs text-slate-400">Restricted access · all actions are audited</div>
            </div>
          </div>

          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="admin-email" className="text-slate-300">Admin email</Label>
              <Input id="admin-email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="bg-white text-slate-900" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="admin-pw" className="text-slate-300">Password</Label>
              <Input id="admin-pw" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className="bg-white text-slate-900" />
            </div>
            <Button type="submit" disabled={busy} className="w-full bg-teal-500 hover:bg-teal-400 text-slate-950 font-semibold">
              {busy ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Lock className="h-4 w-4 mr-2" />} Sign in to console
            </Button>
            <button type="button" onClick={forgot} className="text-xs text-slate-400 hover:text-slate-200 underline w-full text-center">
              Forgot password?
            </button>
          </form>

          <p className="text-[11px] text-slate-500 text-center mt-6">
            Administrator accounts are provisioned by D-Coramed only. Unauthorised access attempts are logged.
          </p>
        </div>
      </main>
    </div>
  );
}
