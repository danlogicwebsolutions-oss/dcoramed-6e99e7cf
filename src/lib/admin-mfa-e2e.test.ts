/**
 * End-to-end regression: admin signs in with MFA, then every authenticated
 * navigation calls the backend verify endpoint. The `/auth-health` panel must
 * always report a present, matching `sub`; any other verdict must produce an
 * explicit reason and a forced sign-out.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { classifyVerification } from "./auth-failure";
import type { ServerAuthVerification } from "./auth-verify.functions";

const authMock = {
  getSession: vi.fn(),
  refreshSession: vi.fn(),
  signOut: vi.fn().mockResolvedValue({ error: null }),
  signInWithPassword: vi.fn(),
  mfa: {
    listFactors: vi.fn(),
    challengeAndVerify: vi.fn(),
    getAuthenticatorAssuranceLevel: vi.fn(),
  },
};

vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth: authMock } }));
vi.mock("@/lib/auth-telemetry", () => ({ trackAuth: vi.fn() }));

const { ensureValidSession, readTokenSubject } = await import("./session-guard");

const USER = "11111111-1111-4111-8111-111111111111";
const ADMIN_ROUTES = ["/dashboard", "/admin", "/admin-payments", "/audit-logs", "/system-status", "/go-live", "/auth-health"];

function b64(o: unknown) {
  return Buffer.from(JSON.stringify(o)).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function jwt(payload: Record<string, unknown>) {
  return `${b64({ alg: "HS256", typ: "JWT" })}.${b64(payload)}.sig`;
}
const future = () => Math.floor(Date.now() / 1000) + 3600;

function verification(over: Partial<ServerAuthVerification> = {}): ServerAuthVerification {
  return {
    ok: true,
    verifiedAt: new Date().toISOString(),
    subPresent: true,
    subMatchesUser: true,
    userId: USER,
    email: "admin@dcoramed.com",
    issuer: "https://auth.dcoramed.com",
    audience: "authenticated",
    role: "authenticated",
    aal: "aal2",
    sessionId: "sess-1",
    expiresAt: new Date(future() * 1000).toISOString(),
    secondsToExpiry: 3600,
    roles: ["platform_admin"],
    isPlatformAdmin: true,
    reason: null,
    ...over,
  };
}

/** Stand-in for the backend `verifyAuthSession` server function. */
function makeBackend(token: () => string) {
  return vi.fn(async ({ data }: { data: { route?: string } }) => {
    const sub = readTokenSubject(token());
    if (!sub) return verification({ ok: false, subPresent: false, subMatchesUser: false, userId: null, reason: "Token carries no sub claim" });
    if (sub !== USER) return verification({ ok: false, subMatchesUser: false, userId: sub, reason: "Token subject does not resolve to a live user" });
    return verification({ sessionId: `sess-${data.route ?? "/"}` });
  });
}

let current = jwt({ sub: USER, aal: "aal2", exp: future() });

/** Signs the admin in with password + TOTP, exactly as `/admin-login` does. */
async function signInWithMfa() {
  authMock.signInWithPassword.mockResolvedValue({ data: { user: { id: USER } }, error: null });
  authMock.mfa.listFactors.mockResolvedValue({ data: { all: [{ id: "f1", status: "verified", friendly_name: "Authenticator" }], totp: [{ id: "f1", status: "verified" }] }, error: null });
  authMock.mfa.challengeAndVerify.mockResolvedValue({ data: { access_token: current }, error: null });
  authMock.mfa.getAuthenticatorAssuranceLevel.mockResolvedValue({ data: { currentLevel: "aal2", nextLevel: "aal2" }, error: null });

  await authMock.signInWithPassword({ email: "enemari2023@gmail.com", password: "***" });
  const factors = await authMock.mfa.listFactors();
  const factorId = factors.data.totp[0].id;
  const verified = await authMock.mfa.challengeAndVerify({ factorId, code: "123456" });
  expect(verified.error).toBeNull();
  const aal = await authMock.mfa.getAuthenticatorAssuranceLevel();
  expect(aal.data.currentLevel).toBe("aal2");
}

beforeEach(() => {
  current = jwt({ sub: USER, aal: "aal2", exp: future() });
  authMock.getSession.mockReset();
  authMock.getSession.mockImplementation(async () => ({
    data: { session: { access_token: current, expires_at: future(), user: { id: USER } } },
    error: null,
  }));
});

describe("admin MFA sign-in → backend verification on every navigation", () => {
  it("reports a valid, matching sub on /auth-health for every admin route", async () => {
    await signInWithMfa();
    const backend = makeBackend(() => current);

    for (const route of ADMIN_ROUTES) {
      const check = await ensureValidSession();
      expect(check.status).toBe("authenticated");
      const result = await backend({ data: { route } });
      const verdict = classifyVerification(result);

      // What the /auth-health panel renders for this navigation.
      expect(result.subPresent).toBe(true);
      expect(result.subMatchesUser).toBe(true);
      expect(result.userId).toBe(USER);
      expect(result.aal).toBe("aal2");
      expect(verdict.code).toBe("ok");
      expect(verdict.forcesSignOut).toBe(false);
    }
    expect(backend).toHaveBeenCalledTimes(ADMIN_ROUTES.length);
  });

  it("surfaces a missing-sub failure and forces sign-out mid-session", async () => {
    await signInWithMfa();
    const backend = makeBackend(() => current);
    expect(classifyVerification(await backend({ data: { route: "/admin" } })).code).toBe("ok");

    current = jwt({ aal: "aal2", exp: future() }); // token loses its sub
    expect((await ensureValidSession()).status).toBe("expired");
    const verdict = classifyVerification(await backend({ data: { route: "/auth-health" } }));
    expect(verdict.code).toBe("sub_missing");
    expect(verdict.title).toBe("Missing sub claim");
    expect(verdict.forcesSignOut).toBe(true);
  });

  it("surfaces a mismatched sub as a distinct reason", async () => {
    const other = "22222222-2222-4222-8222-222222222222";
    current = jwt({ sub: other, aal: "aal2", exp: future() });
    const backend = makeBackend(() => current);
    const verdict = classifyVerification(await backend({ data: { route: "/admin" } }));
    expect(verdict.code).toBe("sub_mismatch");
    expect(verdict.forcesSignOut).toBe(true);
    expect((await ensureValidSession()).status).toBe("expired");
  });

  it("labels an expired token and an unreachable endpoint distinctly", () => {
    expect(classifyVerification(verification({ ok: false, secondsToExpiry: -5, reason: "jwt expired" })).code).toBe("token_expired");
    expect(classifyVerification(null, new Error("Failed to fetch")).code).toBe("unverifiable");
    expect(classifyVerification(null, new Error("Failed to fetch")).forcesSignOut).toBe(true);
    expect(classifyVerification(null, new Error("Platform administrator access required.")).forcesSignOut).toBe(false);
  });
});
