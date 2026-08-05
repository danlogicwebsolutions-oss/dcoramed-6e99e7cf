/**
 * Regression guard for the "invalid claim: missing sub claim" class of bug.
 *
 * Simulates an admin sign-in with MFA and every subsequent authenticated
 * navigation, asserting the access token always carries a `sub` claim that
 * matches the session user — and that any token which does not is rejected
 * locally before it can reach Supabase.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";

const authMock = {
  getSession: vi.fn(),
  refreshSession: vi.fn(),
  signOut: vi.fn(),
};

vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth: authMock } }));
vi.mock("@/lib/auth-telemetry", () => ({ trackAuth: vi.fn() }));

const { ensureValidSession, readTokenSubject, isAuthClaimError } = await import("./session-guard");

function jwt(payload: Record<string, unknown>) {
  const b64 = (o: unknown) =>
    Buffer.from(JSON.stringify(o)).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return `${b64({ alg: "HS256", typ: "JWT" })}.${b64(payload)}.sig`;
}

const USER = "11111111-1111-4111-8111-111111111111";
const future = () => Math.floor(Date.now() / 1000) + 3600;

function sessionWith(token: string, userId = USER) {
  return { data: { session: { access_token: token, expires_at: future(), user: { id: userId } } }, error: null };
}

beforeEach(() => {
  authMock.getSession.mockReset();
  authMock.refreshSession.mockReset();
});

describe("sub-claim invariant across authenticated navigations", () => {
  const ADMIN_ROUTES = ["/admin", "/dashboard", "/audit-logs", "/system-status", "/go-live", "/auth-health"];

  it("keeps a valid aal2 admin token authenticated on every route", async () => {
    const token = jwt({ sub: USER, aal: "aal2", role: "authenticated", exp: future() });
    authMock.getSession.mockResolvedValue(sessionWith(token));

    for (const _route of ADMIN_ROUTES) {
      const check = await ensureValidSession();
      expect(check.status).toBe("authenticated");
      if (check.status !== "authenticated") return;
      expect(readTokenSubject(check.accessToken)).toBe(USER);
      expect(check.userId).toBe(USER);
    }
  });

  it("rejects a token with no sub claim instead of sending it to the server", async () => {
    authMock.getSession.mockResolvedValue(sessionWith(jwt({ aal: "aal1", exp: future() })));
    expect((await ensureValidSession()).status).toBe("expired");
  });

  it("rejects a token whose sub belongs to another user", async () => {
    authMock.getSession.mockResolvedValue(
      sessionWith(jwt({ sub: "22222222-2222-4222-8222-222222222222", exp: future() })),
    );
    expect((await ensureValidSession()).status).toBe("expired");
  });

  it("rejects a structurally malformed token", async () => {
    authMock.getSession.mockResolvedValue(sessionWith("not-a-jwt"));
    expect((await ensureValidSession()).status).toBe("expired");
  });

  it("refreshes a near-expiry token and still enforces the sub claim", async () => {
    const stale = jwt({ sub: USER, exp: Math.floor(Date.now() / 1000) + 30 });
    authMock.getSession.mockResolvedValue({
      data: { session: { access_token: stale, expires_at: Math.floor(Date.now() / 1000) + 30, user: { id: USER } } },
      error: null,
    });
    const fresh = jwt({ sub: USER, aal: "aal2", exp: future() });
    authMock.refreshSession.mockResolvedValue(sessionWith(fresh));

    const check = await ensureValidSession();
    expect(authMock.refreshSession).toHaveBeenCalled();
    expect(check.status).toBe("authenticated");
    if (check.status === "authenticated") expect(readTokenSubject(check.accessToken)).toBe(USER);
  });

  it("treats a failed refresh as expired rather than continuing with a dead token", async () => {
    authMock.getSession.mockResolvedValue({
      data: { session: { access_token: jwt({ sub: USER }), expires_at: Math.floor(Date.now() / 1000) + 10, user: { id: USER } } },
      error: null,
    });
    authMock.refreshSession.mockResolvedValue({ data: { session: null }, error: { message: "refresh_token_not_found" } });
    expect((await ensureValidSession()).status).toBe("expired");
  });

  it("reports anonymous (not expired) when there is no session at all", async () => {
    authMock.getSession.mockResolvedValue({ data: { session: null }, error: null });
    expect((await ensureValidSession()).status).toBe("anonymous");
  });

  it("classifies the missing-sub server error as an auth-claim failure", () => {
    expect(isAuthClaimError({ message: "invalid claim: missing sub claim" })).toBe(true);
    expect(isAuthClaimError({ message: "network timeout" })).toBe(false);
  });
});
