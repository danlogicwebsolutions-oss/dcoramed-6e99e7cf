import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DXJhUVBW.mjs";
import { c as stringType, i as literalType, n as booleanType, o as objectType, r as enumType, s as recordType, t as arrayType } from "../_libs/zod.mjs";
import { t as createServerRpc } from "./createServerRpc-B9Fjl2_y.mjs";
import { i as roleProfile, n as missingRequirements, r as onboardingRoleFor } from "./onboarding-documents-CWktLPYS.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/admin-onboarding.functions-B666kAVe.js
/** Roles that must complete a credential file before going live. */
var ONBOARDING_ROLES = [
	"doctor",
	"nurse",
	"hospital_admin",
	"lab_admin",
	"pharmacy_admin",
	"hmo_admin"
];
async function assertAdmin(context) {
	const { data } = await context.supabase.from("user_roles").select("role").eq("user_id", context.userId).eq("role", "platform_admin").maybeSingle();
	if (!data) throw new Error("Forbidden");
}
/**
* Every practitioner / facility account and where it sits in onboarding —
* including accounts that never submitted anything, which is exactly the
* group the verification queue could not previously see.
*/
var listOnboardingPipeline_createServerFn_handler = createServerRpc({
	id: "3a8a921fcf3ad6d4d31e6ff2b9e9d7b8fdaeeed2816d183a72430a1039b8fc16",
	name: "listOnboardingPipeline",
	filename: "src/lib/admin-onboarding.functions.ts"
}, (opts) => listOnboardingPipeline.__executeServer(opts));
var listOnboardingPipeline = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(listOnboardingPipeline_createServerFn_handler, async ({ context }) => {
	await assertAdmin(context);
	const { supabaseAdmin } = await import("./client.server-Dm7Nay1I.mjs");
	const { data: roles } = await supabaseAdmin.from("user_roles").select("user_id, role").in("role", [...ONBOARDING_ROLES]);
	const roleByUser = /* @__PURE__ */ new Map();
	for (const r of roles ?? []) roleByUser.set(r.user_id, String(r.role));
	const userIds = [...roleByUser.keys()];
	if (userIds.length === 0) return [];
	const { data: profiles } = await supabaseAdmin.from("profiles").select("id, full_name").in("id", userIds);
	const nameByUser = new Map((profiles ?? []).map((p) => [p.id, p.full_name ?? ""]));
	const { data: providers } = await supabaseAdmin.from("providers").select("*").in("user_id", userIds);
	const provByUser = new Map((providers ?? []).map((p) => [String(p.user_id), p]));
	const emailByUser = /* @__PURE__ */ new Map();
	for (let page = 1; page <= 5; page += 1) {
		const { data: list } = await supabaseAdmin.auth.admin.listUsers({
			page,
			perPage: 200
		});
		const users = list?.users ?? [];
		for (const u of users) if (u.email) emailByUser.set(u.id, u.email);
		if (users.length < 200) break;
	}
	return userIds.map((userId) => {
		const role = roleByUser.get(userId);
		const provider = provByUser.get(userId);
		const spec = roleProfile(onboardingRoleFor(role));
		const missing = provider ? missingRequirements(spec, provider, Boolean(provider.is_consultant)) : spec.identifiers.filter((i) => i.required).map((i) => i.label);
		const raw = String(provider?.verification_status ?? "").toLowerCase();
		let status = "not_started";
		if (provider) if (raw === "active" || raw === "verified" || raw === "approved") status = "verified";
		else if (raw === "rejected" || raw === "suspended") status = "rejected";
		else status = missing.length > 0 ? "incomplete" : "pending";
		return {
			userId,
			providerId: provider?.id ?? null,
			fullName: provider?.full_name || nameByUser.get(userId) || "Unnamed account",
			email: provider?.email || emailByUser.get(userId) || "",
			role,
			status,
			missing,
			submittedAt: provider?.created_at ?? null,
			lastChasedAt: provider?.updated_at ?? null
		};
	});
});
var chaseSchema = objectType({
	email: stringType().trim().email(),
	fullName: stringType().trim().max(160).optional(),
	missing: arrayType(stringType().max(160)).max(30).default([]),
	note: stringType().trim().max(500).optional()
});
/** Emails an applicant a reminder listing what is still outstanding. */
var chaseOnboarding_createServerFn_handler = createServerRpc({
	id: "cf1dab8b9291be03aadb91b43af6eae1e564073813cbc29d91a2b10086d2abd4",
	name: "chaseOnboarding",
	filename: "src/lib/admin-onboarding.functions.ts"
}, (opts) => chaseOnboarding.__executeServer(opts));
var chaseOnboarding = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => chaseSchema.parse(d)).handler(chaseOnboarding_createServerFn_handler, async ({ data, context }) => {
	await assertAdmin(context);
	const { supabaseAdmin } = await import("./client.server-Dm7Nay1I.mjs");
	const email = data.email.trim().toLowerCase();
	const [{ data: prov }, { data: prof }] = await Promise.all([supabaseAdmin.from("providers").select("id").ilike("email", email).limit(1), supabaseAdmin.from("profiles").select("id").ilike("email", email).limit(1)]);
	if (!(prov && prov.length) && !(prof && prof.length)) throw new Error("No applicant with that email is on file.");
	const { sendServerEmail } = await import("./enqueue.server-BFh9tVHN.mjs");
	const lines = [
		`Hello ${data.fullName || "there"},`,
		"Your D-Coramed account cannot be approved until your registration details and supporting documents are on file.",
		data.missing.length > 0 ? `Still outstanding:\n- ${data.missing.slice(0, 15).join("\n- ")}` : "Please open your portal and confirm your credential file is complete."
	].filter(Boolean);
	if (!(await sendServerEmail({
		templateName: "lifecycle-notice",
		recipientEmail: email,
		category: "account_security",
		idempotencyKey: `onboarding-chase-${email}-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 13)}`,
		templateData: {
			heading: "Action needed: complete your D-Coramed verification",
			bodyText: lines.join("\n"),
			ctaUrl: "https://dcoramed.com/provider-onboarding",
			ctaLabel: "Complete my documents"
		}
	})).ok) throw new Error("We couldn't queue the reminder. Please retry.");
	return { ok: true };
});
var submitSchema = objectType({
	userId: stringType().uuid().nullable().optional(),
	role: enumType([
		"doctor",
		"nurse",
		"hospital_admin",
		"lab_admin",
		"pharmacy_admin",
		"hmo_admin"
	]),
	full_name: stringType().trim().min(2).max(160),
	email: stringType().trim().email().max(180),
	specialty: stringType().trim().max(120).optional().or(literalType("")),
	is_consultant: booleanType().optional(),
	values: recordType(stringType(), stringType().max(400)).default({})
});
/**
* Admin-side intake. Lets a verification officer capture a nurse's, lab's or
* hospital's registration numbers and documents on their behalf and drop the
* file straight into the pending review queue.
*/
var adminSubmitOnboarding_createServerFn_handler = createServerRpc({
	id: "4f1937ceeadb005d7fe534433913d9c3ab433e8435322730458ad4fc1ce0bca6",
	name: "adminSubmitOnboarding",
	filename: "src/lib/admin-onboarding.functions.ts"
}, (opts) => adminSubmitOnboarding.__executeServer(opts));
var adminSubmitOnboarding = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => submitSchema.parse(d)).handler(adminSubmitOnboarding_createServerFn_handler, async ({ data, context }) => {
	await assertAdmin(context);
	const { supabaseAdmin } = await import("./client.server-Dm7Nay1I.mjs");
	const spec = roleProfile(onboardingRoleFor(data.role));
	const payload = {
		full_name: data.full_name,
		email: data.email.toLowerCase(),
		provider_type: spec.isFacility ? "hospital_facility" : "independent_doctor",
		verification_status: "pending",
		is_active: true
	};
	if (data.specialty) payload["specialty"] = data.specialty;
	if (typeof data.is_consultant === "boolean") payload["is_consultant"] = data.is_consultant;
	if (data.userId) payload["user_id"] = data.userId;
	const allowed = /* @__PURE__ */ new Set([...spec.identifiers.map((i) => i.field), ...spec.documents.map((d2) => d2.field)]);
	for (const [field, value] of Object.entries(data.values)) if (allowed.has(field) && value.trim()) payload[field] = value.trim();
	let existing = null;
	if (data.userId) {
		const { data: byUser } = await supabaseAdmin.from("providers").select("id").eq("user_id", data.userId).maybeSingle();
		existing = byUser;
	}
	if (!existing) {
		const { data: byEmail } = await supabaseAdmin.from("providers").select("id").eq("email", String(payload["email"])).maybeSingle();
		existing = byEmail;
	}
	if (existing) {
		const { error } = await supabaseAdmin.from("providers").update(payload).eq("id", existing.id);
		if (error) throw new Error(error.message);
		return {
			id: existing.id,
			created: false
		};
	}
	const { data: inserted, error } = await supabaseAdmin.from("providers").insert({
		bank_code: "",
		nuban_account_number: "",
		...payload
	}).select("id").single();
	if (error) throw new Error(error.message);
	return {
		id: inserted.id,
		created: true
	};
});
//#endregion
export { adminSubmitOnboarding_createServerFn_handler, chaseOnboarding_createServerFn_handler, listOnboardingPipeline_createServerFn_handler };
