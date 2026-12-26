import { t as supabase } from "./client-CxbfqoL8.mjs";
import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { n as requireSupabaseAuth } from "./auth-middleware-0kJJPO4s.mjs";
import { t as createSsrRpc } from "./createSsrRpc-ibRs72SG.mjs";
import { a as numberType, c as stringType, n as booleanType, o as objectType, r as enumType } from "../_libs/zod.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/session-guard-DRlqfnfN.js
var recordSchema = objectType({
	event: enumType([
		"mfa_start",
		"mfa_enroll_issued",
		"mfa_verify_ok",
		"mfa_verify_failed",
		"mfa_cancel",
		"session_invalidated",
		"session_refreshed",
		"sign_in_ok",
		"sign_in_failed",
		"sign_out",
		"claim_check"
	]),
	outcome: stringType().max(60).optional(),
	/**
	* Accepted for backwards compatibility with existing call sites but never
	* trusted: the stored user_id is always derived from a verified bearer token.
	*/
	userId: stringType().uuid().optional(),
	hasSub: booleanType().optional(),
	subjectMatches: booleanType().optional(),
	route: stringType().max(200).optional(),
	detail: stringType().max(500).optional()
});
/**
* Append-only authentication telemetry.
*
* Deliberately unauthenticated: the most valuable events (session
* invalidation, missing `sub`, MFA cancel) happen exactly when the bearer
* token is unusable, so requiring auth would drop the rows we most need.
* The payload is strictly validated and carries no secrets — never a token.
* The client-supplied `userId` is ignored; a row is only attributed to a user
* when the request carries a bearer token that verifies server-side, so nobody
* can forge audit entries against another account.
*/
var recordAuthEvent = createServerFn({ method: "POST" }).inputValidator((d) => recordSchema.parse(d)).handler(createSsrRpc("5eb16dd31d066a5728679704a00e8533dfcf5aa369ab083cc2da471e4c543cd9"));
var listSchema = objectType({ limit: numberType().int().min(1).max(500).default(100) });
/** Admin-only read of the telemetry trail. */
var listAuthTelemetry = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => listSchema.parse(d)).handler(createSsrRpc("278aac2229665ab2e2a7883668c0fdf052a9e1554a1fc6adaa60572a29d8b1a1"));
/**
* Client-side, fire-and-forget wrapper around the auth telemetry recorder.
* Never throws and never blocks a sign-in / sign-out path.
*/
function trackAuth(payload) {
	try {
		const route = typeof window !== "undefined" ? window.location.pathname : void 0;
		recordAuthEvent({ data: {
			...payload,
			route
		} }).catch(() => {});
	} catch {}
}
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
/** Detects auth/JWT-claim failures that mean "this session is no longer usable". */
function isAuthClaimError(error) {
	const m = (typeof error === "string" ? error : (error?.message ?? "") + " " + (error?.code ?? "")).toLowerCase();
	return m.includes("missing sub claim") || m.includes("invalid claim") || m.includes("bad_jwt") || m.includes("jwt expired") || m.includes("token is expired") || m.includes("invalid jwt") || m.includes("pgrst301") || m.includes("no api key") || m.includes("session_not_found") || m.includes("refresh_token_not_found");
}
/** Removes every persisted Supabase auth artefact from browser storage. */
function clearAuthStorage() {
	if (typeof window === "undefined") return;
	for (const store of [window.localStorage, window.sessionStorage]) try {
		const keys = [];
		for (let i = 0; i < store.length; i++) {
			const k = store.key(i);
			if (k && (k.startsWith("sb-") || k.includes("supabase.auth"))) keys.push(k);
		}
		keys.forEach((k) => store.removeItem(k));
	} catch {}
}
/**
* Signs out locally, wipes storage and sends the visitor back to sign in.
* `to` defaults to the standard portal entry; the admin console passes
* `/admin-login` so the operator lands back on the right door.
*/
async function hardSignOut(to = "/auth", reason) {
	trackAuth({
		event: "session_invalidated",
		outcome: reason ?? "sign_out",
		detail: `redirect:${to}`
	});
	try {
		await supabase.auth.signOut({ scope: "local" });
	} catch {}
	clearAuthStorage();
	if (typeof window !== "undefined") {
		const url = reason ? `${to}?reason=${encodeURIComponent(reason)}` : to;
		window.location.replace(url);
	}
}
function readTokenSubject(token) {
	try {
		const payloadPart = token.split(".")[1];
		if (!payloadPart) return null;
		const normalized = payloadPart.replace(/-/g, "+").replace(/_/g, "/");
		const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
		const json = globalThis.atob(padded);
		const payload = JSON.parse(json);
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
async function ensureValidSession() {
	const { data, error } = await supabase.auth.getSession();
	if (error) {
		const expired = isAuthClaimError(error);
		if (expired) trackAuth({
			event: "claim_check",
			outcome: "expired",
			hasSub: false,
			detail: "getSession error"
		});
		return expired ? { status: "expired" } : { status: "anonymous" };
	}
	let session = data.session;
	if (!session) return { status: "anonymous" };
	const expiresAt = (session.expires_at ?? 0) * 1e3;
	if (expiresAt && expiresAt - Date.now() < 12e4) {
		const refreshed = await supabase.auth.refreshSession();
		if (refreshed.error || !refreshed.data.session) {
			trackAuth({
				event: "session_refreshed",
				outcome: "failed",
				userId: session.user?.id
			});
			return { status: "expired" };
		}
		session = refreshed.data.session;
		trackAuth({
			event: "session_refreshed",
			outcome: "ok",
			userId: session.user?.id
		});
	}
	const token = session.access_token;
	const tokenSubject = token ? readTokenSubject(token) : null;
	if (!token || token.split(".").length !== 3 || !session.user?.id || tokenSubject !== session.user.id) {
		trackAuth({
			event: "claim_check",
			outcome: "rejected",
			userId: session.user?.id,
			hasSub: Boolean(tokenSubject),
			subjectMatches: Boolean(tokenSubject) && tokenSubject === session.user?.id,
			detail: "token failed local sub/shape validation"
		});
		return { status: "expired" };
	}
	return {
		status: "authenticated",
		accessToken: token,
		userId: session.user.id
	};
}
//#endregion
export { listAuthTelemetry as a, isAuthClaimError as i, ensureValidSession as n, readTokenSubject as o, hardSignOut as r, trackAuth as s, clearAuthStorage as t };
