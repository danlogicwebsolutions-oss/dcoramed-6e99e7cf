import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DXJhUVBW.mjs";
import { c as stringType, o as objectType, r as enumType } from "../_libs/zod.mjs";
import { t as createServerRpc } from "./createServerRpc-B9Fjl2_y.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/institution-access.functions-DAVvcpOz.js
async function assertPlatformAdmin(supabase, userId) {
	const { data } = await supabase.from("user_roles").select("role").eq("user_id", userId).eq("role", "platform_admin").maybeSingle();
	if (!data) throw new Error("Forbidden");
}
/** Pending/approved institutional (pharmacy, lab, HMO) access requests. */
var listInstitutionAccessRequests_createServerFn_handler = createServerRpc({
	id: "58f80aae12803b53c997e1f040e77a8507fbd9c042547b9e2651433495f7d195",
	name: "listInstitutionAccessRequests",
	filename: "src/lib/institution-access.functions.ts"
}, (opts) => listInstitutionAccessRequests.__executeServer(opts));
var listInstitutionAccessRequests = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(listInstitutionAccessRequests_createServerFn_handler, async ({ context }) => {
	await assertPlatformAdmin(context.supabase, context.userId);
	const { supabaseAdmin } = await import("./client.server-Dm7Nay1I.mjs");
	const { data: reqs } = await supabaseAdmin.from("institution_access_requests").select("id, user_id, requested_role, status, organisation_name, note, created_at, reviewed_at").order("created_at", { ascending: false });
	const rows = reqs ?? [];
	const ids = [...new Set(rows.map((r) => r.user_id))];
	const { data: profiles } = ids.length ? await supabaseAdmin.from("profiles").select("id, full_name, profile_number").in("id", ids) : { data: [] };
	const byId = new Map((profiles ?? []).map((p) => [p.id, p]));
	return rows.map((r) => ({
		...r,
		full_name: byId.get(r.user_id)?.full_name ?? null,
		profile_number: byId.get(r.user_id)?.profile_number ?? null
	}));
});
var decideInstitutionAccess_createServerFn_handler = createServerRpc({
	id: "c98f5a26d0e9a2c4f3e1898a8826bfc1252c762ef2a80817f181d589cf2f1d5c",
	name: "decideInstitutionAccess",
	filename: "src/lib/institution-access.functions.ts"
}, (opts) => decideInstitutionAccess.__executeServer(opts));
var decideInstitutionAccess = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => objectType({
	id: stringType().uuid(),
	decision: enumType(["approved", "rejected"]),
	note: stringType().trim().max(500).optional()
}).parse(data)).handler(decideInstitutionAccess_createServerFn_handler, async ({ data, context }) => {
	await assertPlatformAdmin(context.supabase, context.userId);
	const { supabaseAdmin } = await import("./client.server-Dm7Nay1I.mjs");
	const { data: row } = await supabaseAdmin.from("institution_access_requests").select("id, user_id, requested_role, status").eq("id", data.id).maybeSingle();
	if (!row) throw new Error("Request not found");
	await supabaseAdmin.from("institution_access_requests").update({
		status: data.decision,
		note: data.note ?? null,
		reviewed_by: context.userId,
		reviewed_at: (/* @__PURE__ */ new Date()).toISOString()
	}).eq("id", data.id);
	if (data.decision === "approved") await supabaseAdmin.from("user_roles").upsert({
		user_id: row.user_id,
		role: row.requested_role
	}, { onConflict: "user_id,role" });
	else await supabaseAdmin.from("user_roles").delete().eq("user_id", row.user_id).eq("role", row.requested_role);
	return {
		ok: true,
		status: data.decision
	};
});
//#endregion
export { decideInstitutionAccess_createServerFn_handler, listInstitutionAccessRequests_createServerFn_handler };
