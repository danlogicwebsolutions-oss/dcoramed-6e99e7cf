import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { n as requireSupabaseAuth } from "./auth-middleware-0kJJPO4s.mjs";
import { a as numberType, c as stringType, n as booleanType, o as objectType, t as arrayType } from "../_libs/zod.mjs";
import { t as createServerRpc } from "./createServerRpc-B9Fjl2_y.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/admin-alerts.functions-Dmg5voxB.js
var listSchema = objectType({
	kind: stringType().trim().max(40).optional(),
	onlyOpen: booleanType().default(false),
	limit: numberType().int().min(1).max(500).default(100)
});
async function assertAdmin(context) {
	const { data } = await context.supabase.from("user_roles").select("role").eq("user_id", context.userId).eq("role", "platform_admin").maybeSingle();
	if (!data) throw new Error("Forbidden");
}
/** Platform-admin view of the operational alert log. */
var listAdminAlerts_createServerFn_handler = createServerRpc({
	id: "0434c5c88d7c0e0e7531bce65246c8cb9635dbfc2ae033ec008f31b32638e615",
	name: "listAdminAlerts",
	filename: "src/lib/admin-alerts.functions.ts"
}, (opts) => listAdminAlerts.__executeServer(opts));
var listAdminAlerts = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => listSchema.parse(d)).handler(listAdminAlerts_createServerFn_handler, async ({ data, context }) => {
	await assertAdmin(context);
	const { supabaseAdmin } = await import("./client.server-CTRUXJy1.mjs");
	let q = supabaseAdmin.from("admin_alerts").select("id, created_at, kind, severity, title, message, context, actor_user_id, booking_id, acknowledged_at").order("created_at", { ascending: false }).limit(data.limit);
	if (data.kind) q = q.eq("kind", data.kind);
	if (data.onlyOpen) q = q.is("acknowledged_at", null);
	const { data: rows, error } = await q;
	if (error) throw new Error(error.message);
	return rows ?? [];
});
var acknowledgeAdminAlert_createServerFn_handler = createServerRpc({
	id: "20a7f911000d74ca0e86c3dd690934afbad541e48269b121ac942dc00be57b5b",
	name: "acknowledgeAdminAlert",
	filename: "src/lib/admin-alerts.functions.ts"
}, (opts) => acknowledgeAdminAlert.__executeServer(opts));
var acknowledgeAdminAlert = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ id: stringType().uuid() }).parse(d)).handler(acknowledgeAdminAlert_createServerFn_handler, async ({ data, context }) => {
	await assertAdmin(context);
	const { error } = await context.supabase.from("admin_alerts").update({
		acknowledged_at: (/* @__PURE__ */ new Date()).toISOString(),
		acknowledged_by: context.userId
	}).eq("id", data.id);
	if (error) throw new Error(error.message);
	return { ok: true };
});
var gateSchema = objectType({
	reason: stringType().trim().max(300),
	providerId: stringType().uuid().nullish(),
	scheduledAt: stringType().max(60).nullish(),
	missing: arrayType(stringType().max(40)).max(10).default([])
});
/**
* Raised by the patient portal when a booking attempt is stopped by the
* mandatory AI-triage safety gate. Recorded with full context so admins can
* see who was blocked, for what, and whether triage itself was at fault.
*/
var reportTriageGateBlock_createServerFn_handler = createServerRpc({
	id: "a5dee6a935027852fb0b04c0daf768836fb87000f3407c0fd029b147b531501c",
	name: "reportTriageGateBlock",
	filename: "src/lib/admin-alerts.functions.ts"
}, (opts) => reportTriageGateBlock.__executeServer(opts));
var reportTriageGateBlock = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => gateSchema.parse(d)).handler(reportTriageGateBlock_createServerFn_handler, async ({ data, context }) => {
	const { logAdminAlert } = await import("./admin-alerts.server-BfOtDVKW.mjs");
	await logAdminAlert({
		kind: "triage_gate_block",
		severity: "warning",
		title: "Booking blocked by AI triage gate",
		message: data.reason,
		actorUserId: context.userId,
		context: {
			provider_id: data.providerId ?? null,
			scheduled_at: data.scheduledAt ?? null,
			missing_requirements: data.missing,
			patient_user_id: context.userId
		}
	});
	return { ok: true };
});
//#endregion
export { acknowledgeAdminAlert_createServerFn_handler, listAdminAlerts_createServerFn_handler, reportTriageGateBlock_createServerFn_handler };
