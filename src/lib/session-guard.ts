/**
 * Session guard helpers.
 *
 * Supabase rejects a request whose bearer token is structurally valid but
 * carries no user identity with `invalid claim: missing sub claim`. That
 * happens when a stale/anonymous token survives in localStorage after a
 * refresh failure. Rather than letting that surface as a raw JWT error in the
 * portal, every protected screen funnels through here: confirm a real session
 * first, refresh it when it is close to expiry, and hard sign out when the
 * token cannot be trusted.
 */
import { supabase } from "@/integrations/supabase/client";
import { trackAuth } from "@/lib/auth-telemetry";

/** Detects auth/JWT-claim failures that mean "this session is no longer usable". */
export function isAuthClaimError(error: unknown): boolean {
  const message =
    typeof error === "string"
      ? error
      : ((error as { message?: string; code?: string } | null)?.message ?? "") +
        " " +
        ((error as { code?: string } | null)?.code ?? "");
  const m = message.toLowerCase();
  return (
    m.includes("missing sub claim") ||
    m.includes("invalid claim") ||
    m.includes("bad_jwt") ||
    m.includes("jwt expired") ||
    m.includes("token is expired") ||
    m.includes("invalid jwt") ||
    m.includes("pgrst301") ||
    m.includes("no api key") ||
    m.includes("session_not_found") ||
    m.includes("refresh_token_not_found")
  );
}

/** Removes every persisted Supabase auth artefact from browser storage. */
export function clearAuthStorage() {
  if (typeof window === "undefined") return;
  for (const store of [window.localStorage, window.sessionStorage]) {
    try {
      const keys: string[] = [];
      for (let i = 0; i < store.length; i++) {
        const k = store.key(i);
        if (k && (k.startsWith("sb-") || k.includes("supabase.auth"))) keys.push(k);
      }
      keys.forEach((k) => store.removeItem(k));
    } catch {
      /* storage may be unavailable (private mode) — ignore */
    }
  }
}

/**
 * Signs out locally, wipes storage and sends the visitor back to sign in.
 * `to` defaults to the standard portal entry; the admin console passes
 * `/admin-login` so the operator lands back on the right door.
 */
export async function hardSignOut(to: "/auth" | "/admin-login" = "/auth", reason?: string) {
  trackAuth({ event: "session_invalidated", outcome: reason ?? "sign_out", detail: `redirect:${to}` });
  try {
    await supabase.auth.signOut({ scope: "local" });
  } catch {
    /* already invalid server-side — local cleanup below is what matters */
  }
  clearAuthStorage();
  if (typeof window !== "undefined") {
    const url = reason ? `${to}?reason=${encodeURIComponent(reason)}` : to;
    window.location.replace(url);
  }
}

export type SessionCheck =
  | { status: "authenticated"; accessToken: string; userId: string }
  | { status: "anonymous" }
  | { status: "expired" };

export function readTokenSubject(token: string): string | null {
  try {
    const payloadPart = token.split(".")[1];
    if (!payloadPart) return null;
    const normalized = payloadPart.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
    const json = globalThis.atob(padded);
    const payload = JSON.parse(json) as { sub?: unknown };
    return typeof payload.sub === "string" && payload.sub.length > 0 ? payload.sub : null;
  } catch {
    return null;
  }
}

/**
 * Confirms there is a usable session before any protected query runs.
 * Refreshes proactively when the access token expires within two minutes so a
 * long-lived tab never fires a request with a dead token.
 */
export async function ensureValidSession(): Promise<SessionCheck> {
  const { data, error } = await supabase.auth.getSession();
  if (error) {
    const expired = isAuthClaimError(error);
    if (expired) trackAuth({ event: "claim_check", outcome: "expired", hasSub: false, detail: "getSession error" });
    return expired ? { status: "expired" } : { status: "anonymous" };
  }

  let session = data.session;
  if (!session) return { status: "anonymous" };

  const expiresAt = (session.expires_at ?? 0) * 1000;
  if (expiresAt && expiresAt - Date.now() < 120_000) {
    const refreshed = await supabase.auth.refreshSession();
    if (refreshed.error || !refreshed.data.session) {
      trackAuth({ event: "session_refreshed", outcome: "failed", userId: session.user?.id });
      return { status: "expired" };
    }
    session = refreshed.data.session;
    trackAuth({ event: "session_refreshed", outcome: "ok", userId: session.user?.id });
  }

  const token = session.access_token;
  // Reject a malformed or non-user JWT locally, before it can reach an auth,
  // MFA, database, or server-function endpoint and trigger a missing-sub error.
  const tokenSubject = token ? readTokenSubject(token) : null;
  if (!token || token.split(".").length !== 3 || !session.user?.id || tokenSubject !== session.user.id) {
    trackAuth({
      event: "claim_check",
      outcome: "rejected",
      userId: session.user?.id,
      hasSub: Boolean(tokenSubject),
      subjectMatches: Boolean(tokenSubject) && tokenSubject === session.user?.id,
      detail: "token failed local sub/shape validation",
    });
    return { status: "expired" };
  }

  return { status: "authenticated", accessToken: token, userId: session.user.id };
}
