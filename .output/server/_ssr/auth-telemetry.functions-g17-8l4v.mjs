import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DXJhUVBW.mjs";
import { a as numberType, c as stringType, n as booleanType, o as objectType, r as enumType } from "../_libs/zod.mjs";
import { t as createServerRpc } from "./createServerRpc-B9Fjl2_y.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/auth-telemetry.functions-g17-8l4v.js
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
var recordAuthEvent_createServerFn_handler = createServerRpc({
	id: "5eb16dd31d066a5728679704a00e8533dfcf5aa369ab083cc2da471e4c543cd9",
	name: "recordAuthEvent",
	filename: "src/lib/auth-telemetry.functions.ts"
}, (opts) => recordAuthEvent.__executeServer(opts));
var recordAuthEvent = createServerFn({ method: "POST" }).inputValidator((d) => recordSchema.parse(d)).handler(recordAuthEvent_createServerFn_handler, async ({ data }) => {
	const { supabaseAdmin } = await import("./client.server-Dm7Nay1I.mjs");
	const { getRequest } = await import("./server-sI0tgj2K.mjs").then((n) => n.i).then((n) => n.t);
	let userAgent = null;
	let authHeader = null;
	try {
		const req = getRequest();
		userAgent = req?.headers.get("user-agent")?.slice(0, 300) ?? null;
		authHeader = req?.headers.get("authorization") ?? null;
	} catch {}
	let verifiedUserId = null;
	const token = authHeader?.toLowerCase().startsWith("bearer ") ? authHeader.slice(7).trim() : null;
	if (token) try {
		const { data: userData } = await supabaseAdmin.auth.getUser(token);
		verifiedUserId = userData?.user?.id ?? null;
	} catch {
		verifiedUserId = null;
	}
	await supabaseAdmin.from("auth_telemetry").insert({
		user_id: verifiedUserId,
		event: data.event,
		outcome: data.outcome ?? null,
		has_sub: data.hasSub ?? null,
		token_subject_matches: data.subjectMatches ?? null,
		route: data.route ?? null,
		user_agent: userAgent,
		detail: data.detail ?? null
	});
	return { ok: true };
});
var listSchema = objectType({ limit: numberType().int().min(1).max(500).default(100) });
/** Admin-only read of the telemetry trail. */
var listAuthTelemetry_createServerFn_handler = createServerRpc({
	id: "278aac2229665ab2e2a7883668c0fdf052a9e1554a1fc6adaa60572a29d8b1a1",
	name: "listAuthTelemetry",
	filename: "src/lib/auth-telemetry.functions.ts"
}, (opts) => listAuthTelemetry.__executeServer(opts));
var listAuthTelemetry = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => listSchema.parse(d)).handler(listAuthTelemetry_createServerFn_handler, async ({ data, context }) => {
	const { data: adminRow } = await context.supabase.from("user_roles").select("role").eq("user_id", context.userId).eq("role", "platform_admin").maybeSingle();
	if (!adminRow) throw new Error("Platform administrator access required.");
	const { data: rows, error } = await context.supabase.from("auth_telemetry").select("*").order("created_at", { ascending: false }).limit(data.limit);
	if (error) throw error;
	return rows ?? [];
});
//#endregion
export { listAuthTelemetry_createServerFn_handler, recordAuthEvent_createServerFn_handler };
