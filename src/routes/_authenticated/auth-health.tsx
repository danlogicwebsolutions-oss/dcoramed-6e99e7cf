import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { ensureValidSession, readTokenSubject, hardSignOut } from "@/lib/session-guard";
import { listAuthTelemetry, type AuthTelemetryRow } from "@/lib/auth-telemetry.functions";
import { verifyAuthSession, type ServerAuthVerification } from "@/lib/auth-verify.functions";
import { classifyVerification, type AuthFailureVerdict } from "@/lib/auth-failure";
import { PageShell } from "@/components/page-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ShieldQuestion, RefreshCcw, ShieldAlert, ShieldCheck, LogOut, LifeBuoy, KeyRound, Loader2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/auth-health")({
  head: () => ({
    meta: [
      { title: "Authentication Health — D-Coramed Admin" },
      { name: "description", content: "Live session state, JWT claims and MFA assurance for the signed-in D-Coramed administrator." },
      { property: "og:title", content: "Authentication Health — D-Coramed Admin" },
      { property: "og:description", content: "Verify session validity, token claims and two-factor status instantly." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthHealth,
});

type Claims = Record<string, unknown> | null;

function decodeClaims(token: string): Claims {
  try {
    const part = token.split(".")[1];
    if (!part) return null;
    const norm = part.replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(globalThis.atob(norm.padEnd(Math.ceil(norm.length / 4) * 4, "="))) as Claims;
  } catch {
    return null;
  }
}

function Row({ label, value, tone }: { label: string; value: string; tone?: "ok" | "bad" | "warn" }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-border/50 py-2 last:border-0">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-sm font-medium">
        {tone ? (
          <Badge variant={tone === "bad" ? "destructive" : tone === "warn" ? "outline" : "default"}>{value}</Badge>
        ) : (
          <span className="font-mono text-xs break-all">{value}</span>
        )}
      </dd>
    </div>
  );
}

function AuthHealth() {
  return <AuthHealthInner />;
}

/**
 * Operator-facing recovery steps after a forced sign-out caused by a failed
 * `sub` verification. Lets the administrator re-authenticate cleanly and, when
 * the authenticator itself is the problem, drop enrolled TOTP factors so the
 * admin sign-in re-enrols a fresh one.
 */
function RemediationPanel({
  verdict,
  factors,
  onDone,
}: {
  verdict: AuthFailureVerdict | null;
  factors: { id: string; status: string; name: string | null }[];
  onDone: () => void;
}) {
  const [busy, setBusy] = useState<null | "relogin" | "mfa">(null);
  const needsAction = Boolean(verdict && verdict.code !== "ok");

  const resetMfa = async () => {
    setBusy("mfa");
    try {
      for (const f of factors) {
        await supabase.auth.mfa.unenroll({ factorId: f.id });
      }
      toast.success("Authenticator removed — you will re-enrol at the next admin sign-in.");
      onDone();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not remove the authenticator.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <section className="glass-panel mt-4 rounded-2xl p-5">
      <div className="flex items-start gap-3">
        <LifeBuoy className="mt-0.5 h-5 w-5 text-primary" aria-hidden="true" />
        <div className="min-w-0">
          <h2 className="font-semibold text-primary">Recover access</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {needsAction
              ? "This session failed backend sub verification. Work through these steps to get back into the admin console."
              : "Nothing to fix right now. Keep these steps handy if a forced sign-out ever happens."}
          </p>
        </div>
      </div>

      <ol className="mt-4 space-y-3 text-sm">
        <li className="rounded-xl border border-border/60 p-3">
          <p className="font-medium">1. Sign out cleanly and sign back in</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Clears the stored token so a fresh one is minted with a valid <code>sub</code> claim. You land on the admin
            sign-in page.
          </p>
          <Button
            className="mt-2"
            size="sm"
            disabled={busy !== null}
            onClick={() => {
              setBusy("relogin");
              void hardSignOut("/admin-login", "remediation");
            }}
          >
            {busy === "relogin" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <LogOut className="h-4 w-4" aria-hidden="true" />}
            Sign out &amp; re-login
          </Button>
        </li>
        <li className="rounded-xl border border-border/60 p-3">
          <p className="font-medium">2. Re-enrol two-factor authentication (only if step 1 loops)</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Removes {factors.length} enrolled authenticator{factors.length === 1 ? "" : "s"}. The next admin sign-in shows
            a new QR code to scan — keep your authenticator app open before you continue.
          </p>
          <Button
            className="mt-2"
            size="sm"
            variant="outline"
            disabled={busy !== null || factors.length === 0}
            onClick={() => void resetMfa()}
          >
            {busy === "mfa" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <KeyRound className="h-4 w-4" aria-hidden="true" />}
            Reset authenticator
          </Button>
        </li>
        <li className="rounded-xl border border-border/60 p-3">
          <p className="font-medium">3. Re-check this page</p>
          <p className="mt-1 text-xs text-muted-foreground">
            After signing in with the new code, return here and press “Re-check now”. A green banner with a matching{" "}
            <code>sub</code> confirms every protected screen will render again.
          </p>
        </li>
      </ol>
    </section>
  );
}

function AuthHealthInner() {
  const fetchTelemetry = useServerFn(listAuthTelemetry);
  const verifyOnServer = useServerFn(verifyAuthSession);
  const [server, setServer] = useState<{ result: ServerAuthVerification | null; error: string | null }>({
    result: null,
    error: null,
  });
  const [verdict, setVerdict] = useState<AuthFailureVerdict | null>(null);
  const [state, setState] = useState<{
    status: string;
    userId: string | null;
    email: string | null;
    expiresAt: string | null;
    claims: Claims;
    sub: string | null;
    subMatches: boolean;
    aalCurrent: string | null;
    aalNext: string | null;
    factors: { id: string; status: string; name: string | null }[];
    error: string | null;
  } | null>(null);
  const [rows, setRows] = useState<AuthTelemetryRow[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const check = await ensureValidSession();
      const { data: s } = await supabase.auth.getSession();
      const session = s.session;
      const token = session?.access_token ?? "";
      const claims = token ? decodeClaims(token) : null;
      const sub = token ? readTokenSubject(token) : null;
      let aalCurrent: string | null = null;
      let aalNext: string | null = null;
      let factors: { id: string; status: string; name: string | null }[] = [];
      let error: string | null = null;
      if (check.status === "authenticated") {
        const aal = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
        aalCurrent = aal.data?.currentLevel ?? null;
        aalNext = aal.data?.nextLevel ?? null;
        const list = await supabase.auth.mfa.listFactors();
        factors = (list.data?.all ?? []).map((f) => ({ id: f.id, status: f.status, name: f.friendly_name ?? null }));
        if (aal.error) error = aal.error.message;
      }
      setState({
        status: check.status,
        userId: session?.user?.id ?? null,
        email: session?.user?.email ?? null,
        expiresAt: session?.expires_at ? new Date(session.expires_at * 1000).toLocaleString() : null,
        claims,
        sub,
        subMatches: Boolean(sub) && sub === (session?.user?.id ?? null),
        aalCurrent,
        aalNext,
        factors,
        error,
      });
      setRows((await fetchTelemetry({ data: { limit: 100 } })) as AuthTelemetryRow[]);
      if (check.status === "authenticated") {
        try {
          const result = (await verifyOnServer({
            data: { route: typeof window !== "undefined" ? window.location.pathname : undefined },
          })) as ServerAuthVerification;
          setServer({ result, error: null });
          setVerdict(classifyVerification(result));
        } catch (e) {
          setServer({ result: null, error: e instanceof Error ? e.message : "Server verification failed" });
          setVerdict(classifyVerification(null, e));
        }
      } else {
        setServer({ result: null, error: "No usable session to verify on the server." });
        setVerdict(classifyVerification(null, new Error("No usable session to verify on the server.")));
      }
    } finally {
      setLoading(false);
    }
  }, [fetchTelemetry, verifyOnServer]);

  useEffect(() => { void load(); }, [load]);

  return (
    <PageShell
      icon={ShieldQuestion}
      eyebrow="Security"
      title="Authentication health"
      description="Live session validity, decoded token claims, two-factor assurance level and the most recent authentication telemetry."
    >
      <div className="flex items-center gap-3">
        <Button variant="outline" onClick={() => void load()} disabled={loading}>
          <RefreshCcw className="h-4 w-4" aria-hidden="true" /> Re-check now
        </Button>
        <span role="status" aria-live="polite" className="text-xs text-muted-foreground">
          {loading ? "Checking session…" : "Checked just now"}
        </span>
      </div>

      {verdict && (
        <div
          role={verdict.code === "ok" ? "status" : "alert"}
          aria-live="polite"
          className={`mt-4 flex items-start gap-3 rounded-2xl border p-4 ${
            verdict.code === "ok"
              ? "border-primary/40 bg-primary/5"
              : "border-destructive/50 bg-destructive/5"
          }`}
        >
          {verdict.code === "ok" ? (
            <ShieldCheck className="mt-0.5 h-5 w-5 text-primary" aria-hidden="true" />
          ) : (
            <ShieldAlert className="mt-0.5 h-5 w-5 text-destructive" aria-hidden="true" />
          )}
          <div className="min-w-0">
            <p className="text-sm font-semibold">
              {verdict.title}{" "}
              <span className="ml-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                {verdict.code}
              </span>
            </p>
            <p className="mt-1 text-xs text-muted-foreground break-words">{verdict.detail}</p>
            <p className="mt-2 flex items-center gap-1.5 text-xs font-medium">
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              {verdict.forcesSignOut
                ? "This session is untrusted — the portal signs you out and returns you to the admin sign-in on the next protected navigation."
                : "No forced sign-out: this session stays active."}
            </p>
          </div>
        </div>
      )}

      <RemediationPanel verdict={verdict} factors={state?.factors ?? []} onDone={() => void load()} />

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <section className="glass-panel rounded-2xl p-5">
          <h2 className="font-semibold text-primary">Session &amp; claims</h2>
          <dl className="mt-3">
            <Row label="Session status" value={state?.status ?? "…"} tone={state?.status === "authenticated" ? "ok" : "bad"} />
            <Row label="sub claim present" value={state?.sub ? "yes" : "no"} tone={state?.sub ? "ok" : "bad"} />
            <Row label="sub matches user id" value={state?.subMatches ? "yes" : "no"} tone={state?.subMatches ? "ok" : "bad"} />
            <Row label="User id" value={state?.userId ?? "—"} />
            <Row label="Email" value={state?.email ?? "—"} />
            <Row label="Token expires" value={state?.expiresAt ?? "—"} />
            <Row label="Issuer" value={String(state?.claims?.["iss"] ?? "—")} />
            <Row label="Role claim" value={String(state?.claims?.["role"] ?? "—")} />
            <Row label="AAL claim" value={String(state?.claims?.["aal"] ?? "—")} />
          </dl>
          {state?.error && <p role="alert" className="mt-3 text-xs text-destructive">{state.error}</p>}
        </section>

        <section className="glass-panel rounded-2xl p-5">
          <h2 className="font-semibold text-primary">Server-side verification</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            The backend re-validated this bearer token and its <code>sub</code> claim against the auth service.
          </p>
          <dl className="mt-3">
            <Row
              label="Backend verdict"
              value={server.result ? (server.result.ok ? "verified" : "rejected") : server.error ? "unavailable" : "…"}
              tone={server.result?.ok ? "ok" : server.result || server.error ? "bad" : "warn"}
            />
            <Row label="sub present (server)" value={server.result ? (server.result.subPresent ? "yes" : "no") : "—"} tone={server.result?.subPresent ? "ok" : "bad"} />
            <Row label="sub resolves to live user" value={server.result ? (server.result.subMatchesUser ? "yes" : "no") : "—"} tone={server.result?.subMatchesUser ? "ok" : "bad"} />
            <Row label="Verified user id" value={server.result?.userId ?? "—"} />
            <Row label="Verified email" value={server.result?.email ?? "—"} />
            <Row label="Issuer (server)" value={server.result?.issuer ?? "—"} />
            <Row label="Audience" value={server.result?.audience ?? "—"} />
            <Row label="AAL (server)" value={server.result?.aal ?? "—"} />
            <Row label="Session id" value={server.result?.sessionId ?? "—"} />
            <Row label="Seconds to expiry" value={server.result?.secondsToExpiry != null ? String(server.result.secondsToExpiry) : "—"} />
            <Row label="Roles" value={server.result?.roles.join(", ") || "—"} />
            <Row label="Checked at" value={server.result ? new Date(server.result.verifiedAt).toLocaleString() : "—"} />
          </dl>
          {(server.error || server.result?.reason) && (
            <p role="alert" className="mt-3 text-xs text-destructive">{server.error ?? server.result?.reason}</p>
          )}
        </section>

        <section className="glass-panel rounded-2xl p-5">
          <h2 className="font-semibold text-primary">Two-factor status</h2>
          <dl className="mt-3">
            <Row label="Current assurance" value={state?.aalCurrent ?? "—"} tone={state?.aalCurrent === "aal2" ? "ok" : "warn"} />
            <Row label="Reachable assurance" value={state?.aalNext ?? "—"} />
            <Row label="Enrolled factors" value={String(state?.factors.length ?? 0)} />
          </dl>
          <ul className="mt-3 space-y-2">
            {(state?.factors ?? []).map((f) => (
              <li key={f.id} className="flex items-center justify-between rounded-lg border border-border/60 p-2 text-xs">
                <span className="truncate">{f.name ?? "TOTP factor"}</span>
                <Badge variant={f.status === "verified" ? "default" : "outline"}>{f.status}</Badge>
              </li>
            ))}
            {state && state.factors.length === 0 && (
              <li className="text-xs text-muted-foreground">No authenticator enrolled yet.</li>
            )}
          </ul>
        </section>
      </div>

      <section className="glass-panel mt-4 rounded-2xl p-5">
        <h2 className="font-semibold text-primary">Recent authentication telemetry</h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-xs">
            <thead className="text-muted-foreground">
              <tr>
                <th scope="col" className="py-2 pr-3">When</th>
                <th scope="col" className="py-2 pr-3">Event</th>
                <th scope="col" className="py-2 pr-3">Outcome</th>
                <th scope="col" className="py-2 pr-3">sub</th>
                <th scope="col" className="py-2 pr-3">Route</th>
                <th scope="col" className="py-2">Detail</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-t border-border/50">
                  <td className="py-2 pr-3 whitespace-nowrap">{new Date(r.created_at).toLocaleString()}</td>
                  <td className="py-2 pr-3 font-mono">{r.event}</td>
                  <td className="py-2 pr-3">{r.outcome ?? "—"}</td>
                  <td className="py-2 pr-3">
                    {r.has_sub === null ? "—" : (
                      <Badge variant={r.has_sub ? "default" : "destructive"}>{r.has_sub ? "present" : "missing"}</Badge>
                    )}
                  </td>
                  <td className="py-2 pr-3">{r.route ?? "—"}</td>
                  <td className="py-2">{r.detail ?? "—"}</td>
                </tr>
              ))}
              {!loading && rows.length === 0 && (
                <tr><td colSpan={6} className="py-4 text-muted-foreground">No authentication events recorded yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </PageShell>
  );
}

// Patient login link: <a href="/patient-login">Patient? Login with Phone + Hospital Number</a>
