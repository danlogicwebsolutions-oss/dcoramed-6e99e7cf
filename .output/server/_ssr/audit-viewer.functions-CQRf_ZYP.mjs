import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DXJhUVBW.mjs";
import { a as numberType, c as stringType, o as objectType, r as enumType } from "../_libs/zod.mjs";
import { t as createServerRpc } from "./createServerRpc-B9Fjl2_y.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/audit-viewer.functions-CQRf_ZYP.js
var schema = objectType({
	stream: enumType([
		"medical_access",
		"clinical",
		"provider_verification",
		"payments",
		"consent",
		"alerts"
	]),
	search: stringType().trim().max(120).optional(),
	from: stringType().optional(),
	to: stringType().optional(),
	limit: numberType().int().min(1).max(1e3).default(250)
});
/** Which streams each role may open. Non-admins only ever see their own rows. */
var STREAMS_BY_ROLE = {
	platform_admin: [
		"medical_access",
		"clinical",
		"provider_verification",
		"payments",
		"consent",
		"alerts"
	],
	doctor: ["medical_access", "clinical"],
	patient: ["medical_access", "clinical"]
};
/**
* Unified, read-only audit viewer. Platform admins see every append-only
* trail the platform writes; clinicians and patients see only the medical
* access and clinical entries that concern them. Nothing here can mutate a
* log row.
*/
var listAuditTrail_createServerFn_handler = createServerRpc({
	id: "86aa2c901738668cbb4f83c22ad03a48b667a19619e2e7e0090801d95d7d9347",
	name: "listAuditTrail",
	filename: "src/lib/audit-viewer.functions.ts"
}, (opts) => listAuditTrail.__executeServer(opts));
var listAuditTrail = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => schema.parse(d)).handler(listAuditTrail_createServerFn_handler, async ({ data, context }) => {
	const { data: adminRow } = await context.supabase.from("user_roles").select("role").eq("user_id", context.userId).eq("role", "platform_admin").maybeSingle();
	let role = "patient";
	if (adminRow) role = "platform_admin";
	else {
		const { data: roles } = await context.supabase.from("user_roles").select("role").eq("user_id", context.userId);
		const owned = (roles ?? []).map((r) => r.role);
		if (owned.some((r) => r === "doctor" || r === "nurse" || r === "hospital_admin")) role = "doctor";
		else if (!owned.includes("patient")) throw new Error("Forbidden");
	}
	const allowed = STREAMS_BY_ROLE[role];
	if (!allowed.includes(data.stream)) throw new Error("Forbidden");
	const isAdmin = role === "platform_admin";
	const self = context.userId;
	const wrap = (rows) => ({
		role,
		streams: allowed,
		rows
	});
	const { supabaseAdmin } = await import("./client.server-Dm7Nay1I.mjs");
	const from = data.from ? new Date(data.from).toISOString() : null;
	const to = data.to ? (/* @__PURE__ */ new Date(`${data.to.slice(0, 10)}T23:59:59.999Z`)).toISOString() : null;
	const range = (q) => {
		let out = q;
		if (from) out = out.gte("created_at", from);
		if (to) out = out.lte("created_at", to);
		return out;
	};
	if (data.stream === "medical_access") {
		let query = range(supabaseAdmin.from("medical_access_logs").select("id, created_at, resource, resource_id, accessor_user_id, accessor_role, patient_user_id, booking_id, purpose").order("created_at", { ascending: false }).limit(data.limit));
		if (!isAdmin) query = role === "patient" ? query.eq("patient_user_id", self) : query.eq("accessor_user_id", self);
		const { data: rows, error } = await query;
		if (error) throw new Error(error.message);
		return wrap((rows ?? []).map((r) => ({
			id: r.id,
			created_at: r.created_at,
			stream: "medical_access",
			action: "read",
			entity: r.resource,
			actor: r.accessor_user_id,
			actor_role: r.accessor_role,
			subject: r.patient_user_id,
			patient: r.patient_user_id ?? null,
			provider: r.accessor_role && r.accessor_role !== "patient" ? r.accessor_user_id : null,
			detail: r.purpose ?? (r.booking_id ? `booking ${r.booking_id}` : null)
		})));
	}
	if (data.stream === "clinical") {
		let query = range(supabaseAdmin.from("clinical_audit_logs").select("id, created_at, entity_type, entity_id, action, actor_user_id, actor_role, patient_user_id, provider_user_id, booking_id").order("created_at", { ascending: false }).limit(data.limit));
		if (!isAdmin) query = role === "patient" ? query.eq("patient_user_id", self) : query.eq("provider_user_id", self);
		const { data: rows, error } = await query;
		if (error) throw new Error(error.message);
		return wrap((rows ?? []).map((r) => ({
			id: r.id,
			created_at: r.created_at,
			stream: "clinical",
			action: r.action,
			entity: r.entity_type,
			actor: r.actor_user_id,
			actor_role: r.actor_role,
			subject: r.patient_user_id,
			patient: r.patient_user_id ?? null,
			provider: r.provider_user_id ?? null,
			detail: r.booking_id ? `booking ${r.booking_id}` : r.entity_id
		})));
	}
	if (data.stream === "provider_verification") {
		const { data: rows, error } = await range(supabaseAdmin.from("provider_verification_audit").select("id, created_at, provider_id, actor_user_id, action, note, previous_status, new_status, paystack_subaccount_code").order("created_at", { ascending: false }).limit(data.limit));
		if (error) throw new Error(error.message);
		return wrap((rows ?? []).map((r) => ({
			id: r.id,
			created_at: r.created_at,
			stream: "provider_verification",
			action: r.action,
			entity: "provider",
			actor: r.actor_user_id,
			actor_role: "platform_admin",
			subject: r.provider_id,
			patient: null,
			provider: r.provider_id ?? null,
			detail: [
				r.previous_status && r.new_status ? `${r.previous_status} → ${r.new_status}` : null,
				r.note,
				r.paystack_subaccount_code
			].filter(Boolean).join(" · ") || null
		})));
	}
	if (data.stream === "consent") {
		const { data: rows, error } = await range(supabaseAdmin.from("cookie_consent_events").select("id, created_at, visitor_token, action, analytics, marketing, policy_version, user_id, page_hint").order("created_at", { ascending: false }).limit(data.limit));
		if (error) throw new Error(error.message);
		return wrap((rows ?? []).map((r) => ({
			id: r.id,
			created_at: r.created_at,
			stream: "consent",
			action: r.action,
			entity: "cookie_consent",
			actor: r.user_id ?? r.visitor_token,
			actor_role: r.user_id ? "signed_in_visitor" : "anonymous_visitor",
			subject: r.visitor_token,
			patient: r.user_id ?? null,
			provider: null,
			detail: [
				`analytics: ${r.analytics ? "allowed" : "declined"}`,
				`marketing: ${r.marketing ? "allowed" : "declined"}`,
				r.policy_version,
				r.page_hint
			].filter(Boolean).join(" · ")
		})));
	}
	if (data.stream === "alerts") {
		const { data: rows, error } = await range(supabaseAdmin.from("admin_alerts").select("id, created_at, kind, severity, title, message, actor_user_id, booking_id, acknowledged_at, occurrences, last_seen_at").order("last_seen_at", { ascending: false }).limit(data.limit));
		if (error) throw new Error(error.message);
		return wrap((rows ?? []).map((r) => ({
			id: r.id,
			created_at: r.created_at,
			stream: "alerts",
			action: r.kind,
			entity: r.severity,
			actor: r.actor_user_id,
			actor_role: null,
			subject: r.booking_id ?? null,
			patient: r.actor_user_id ?? null,
			provider: null,
			detail: [
				r.title,
				r.message,
				(r.occurrences ?? 1) > 1 ? `×${r.occurrences} (last ${new Date(r.last_seen_at).toLocaleString()})` : null,
				r.acknowledged_at ? "acknowledged" : "open"
			].filter(Boolean).join(" · ")
		})));
	}
	const { data: rows, error } = await range(supabaseAdmin.from("payment_audit_log").select("id, created_at, booking_id, paystack_reference, event_type, previous_status, new_status, amount_kobo, actor").order("created_at", { ascending: false }).limit(data.limit));
	if (error) throw new Error(error.message);
	return wrap((rows ?? []).map((r) => ({
		id: r.id,
		created_at: r.created_at,
		stream: "payments",
		action: r.event_type,
		entity: "payment",
		actor: r.actor ?? null,
		actor_role: null,
		subject: r.booking_id,
		patient: null,
		provider: null,
		detail: [
			r.previous_status && r.new_status ? `${r.previous_status} → ${r.new_status}` : null,
			r.paystack_reference,
			r.amount_kobo != null ? `₦${Math.round(r.amount_kobo / 100).toLocaleString()}` : null
		].filter(Boolean).join(" · ") || null
	})));
});
//#endregion
export { listAuditTrail_createServerFn_handler };
