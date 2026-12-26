import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { n as requireSupabaseAuth } from "./auth-middleware-0kJJPO4s.mjs";
import { c as stringType, o as objectType } from "../_libs/zod.mjs";
import { t as createServerRpc } from "./createServerRpc-B9Fjl2_y.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/auth-verify.functions-BTrbEf6s.js
var inputSchema = objectType({ route: stringType().max(200).optional() }).optional();
/**
* Server-side proof that the bearer token really carries a valid `sub`.
*
* `requireSupabaseAuth` already verifies the JWT against Supabase and rejects
* a token without `sub`; this function re-reads the verified claims, confirms
* they resolve to a live user, and records the outcome in auth telemetry so
* every admin navigation leaves an auditable "sub verified on the backend"
* trail.
*/
var verifyAuthSession_createServerFn_handler = createServerRpc({
	id: "342c71a4ee1a72bf89a95a31b96ee1c6ca5848b6f7d900070c6504833a324654",
	name: "verifyAuthSession",
	filename: "src/lib/auth-verify.functions.ts"
}, (opts) => verifyAuthSession.__executeServer(opts));
var verifyAuthSession = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => inputSchema.parse(d) ?? {}).handler(verifyAuthSession_createServerFn_handler, async ({ data, context }) => {
	const claims = context.claims;
	const sub = typeof claims["sub"] === "string" ? claims["sub"] : null;
	const { data: userData, error: userError } = await context.supabase.auth.getUser();
	const user = userData?.user ?? null;
	const exp = typeof claims["exp"] === "number" ? claims["exp"] : null;
	const audRaw = claims["aud"];
	const audience = Array.isArray(audRaw) ? audRaw.join(",") : typeof audRaw === "string" ? audRaw : null;
	let roles = [];
	const { data: roleRows } = await context.supabase.from("user_roles").select("role").eq("user_id", context.userId);
	roles = (roleRows ?? []).map((r) => String(r.role));
	const subMatchesUser = Boolean(sub) && Boolean(user?.id) && sub === user?.id;
	const ok = Boolean(sub) && subMatchesUser && !userError;
	const verification = {
		ok,
		verifiedAt: (/* @__PURE__ */ new Date()).toISOString(),
		subPresent: Boolean(sub),
		subMatchesUser,
		userId: user?.id ?? sub,
		email: user?.email ?? null,
		issuer: typeof claims["iss"] === "string" ? claims["iss"] : null,
		audience,
		role: typeof claims["role"] === "string" ? claims["role"] : null,
		aal: typeof claims["aal"] === "string" ? claims["aal"] : null,
		sessionId: typeof claims["session_id"] === "string" ? claims["session_id"] : null,
		expiresAt: exp ? (/* @__PURE__ */ new Date(exp * 1e3)).toISOString() : null,
		secondsToExpiry: exp ? Math.round(exp - Date.now() / 1e3) : null,
		roles,
		isPlatformAdmin: roles.includes("platform_admin"),
		reason: ok ? null : userError?.message ?? (sub ? "Token subject does not resolve to a live user" : "Token carries no sub claim")
	};
	try {
		const { supabaseAdmin } = await import("./client.server-CTRUXJy1.mjs");
		await supabaseAdmin.from("auth_telemetry").insert({
			user_id: verification.userId,
			event: "claim_check",
			outcome: ok ? "server_verified" : "server_rejected",
			has_sub: verification.subPresent,
			token_subject_matches: verification.subMatchesUser,
			route: data?.route ?? null,
			detail: verification.reason
		});
	} catch {}
	return verification;
});
//#endregion
export { verifyAuthSession_createServerFn_handler };
