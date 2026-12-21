import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DXJhUVBW.mjs";
import { c as stringType, o as objectType, r as enumType, t as arrayType } from "../_libs/zod.mjs";
import { t as createServerRpc } from "./createServerRpc-B9Fjl2_y.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/credential-notify.functions-DNrW9YDD.js
var schema = objectType({
	providerId: stringType().uuid(),
	event: enumType([
		"upload_received",
		"documents_submitted",
		"document_viewed",
		"approved",
		"rejected",
		"availability_required",
		"account_active",
		"deactivated"
	]),
	detail: stringType().max(400).optional(),
	reason: stringType().max(500).optional(),
	missingItems: arrayType(stringType().max(120)).max(20).optional()
});
/** In-app notification copy for each onboarding step. */
var INAPP = {
	upload_received: {
		title: "Document received",
		body: "We received your credential upload. Keep going until every required document is attached."
	},
	documents_submitted: {
		title: "Submitted for verification",
		body: "Your application is now in the D-Coramed admin verification queue. We'll email you as soon as it's reviewed."
	},
	document_viewed: {
		title: "An admin opened your file",
		body: "A D-Coramed verification officer is reviewing your credentials."
	},
	approved: {
		title: "Credentials approved",
		body: "Your credentials have been verified. Next step: publish your weekly availability and consultation fee."
	},
	rejected: {
		title: "Action required on your application",
		body: "A verification officer needs changes before your account can be approved."
	},
	availability_required: {
		title: "Set your availability",
		body: "You're verified. Patients can only book once you publish weekly consulting hours and your session price."
	},
	account_active: {
		title: "Your account is live",
		body: "Your practitioner profile is active and visible to patients on D-Coramed."
	},
	deactivated: {
		title: "Your profile is hidden from patients",
		body: "An administrator has deactivated your profile. Contact support@dcoramed.com for details."
	}
};
var STATUS_LABEL = {
	pending: "Under review",
	submitted: "Under review",
	active: "Verified",
	verified: "Verified",
	rejected: "Action required"
};
/**
* Emails the provider whenever their credential file moves: a document lands,
* the file is submitted, an admin opens a document, or a decision is made.
* Callers must either be the provider themselves (uploads/submissions) or a
* platform admin (views/decisions).
*/
var notifyCredentialEvent_createServerFn_handler = createServerRpc({
	id: "1a2eefacb5cbcc78160efcd76e19ef776024e438cfed107ad64d4f981d317449",
	name: "notifyCredentialEvent",
	filename: "src/lib/credential-notify.functions.ts"
}, (opts) => notifyCredentialEvent.__executeServer(opts));
var notifyCredentialEvent = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => schema.parse(d)).handler(notifyCredentialEvent_createServerFn_handler, async ({ data, context }) => {
	const { supabaseAdmin } = await import("./client.server-Dm7Nay1I.mjs");
	const { sendServerEmail } = await import("./enqueue.server-BFh9tVHN.mjs");
	const { data: prov } = await supabaseAdmin.from("providers").select("id, user_id, full_name, email, verification_status").eq("id", data.providerId).maybeSingle();
	if (!prov?.email) return {
		ok: false,
		reason: "provider_email_missing"
	};
	const isOwner = prov.user_id === context.userId;
	let isAdmin = false;
	if (!isOwner) {
		const { data: role } = await context.supabase.from("user_roles").select("role").eq("user_id", context.userId).eq("role", "platform_admin").maybeSingle();
		isAdmin = !!role;
	}
	if ([
		"document_viewed",
		"approved",
		"rejected",
		"availability_required",
		"account_active",
		"deactivated"
	].includes(data.event) ? !isAdmin : !(isOwner || isAdmin)) throw new Error("Forbidden");
	if (prov.user_id) {
		const copy = INAPP[data.event];
		if (copy) await supabaseAdmin.from("notifications").insert({
			user_id: prov.user_id,
			kind: `credential_${data.event}`,
			title: copy.title,
			body: data.reason ? `${copy.body} Note: ${data.reason}` : copy.body
		});
	}
	const status = (prov.verification_status ?? "pending").toLowerCase();
	return await sendServerEmail({
		templateName: "credential-status",
		recipientEmail: prov.email,
		recipientUserId: prov.user_id ?? null,
		category: data.event === "approved" || data.event === "rejected" ? "account_security" : "clinical_updates",
		idempotencyKey: `credential-${data.event}-${prov.id}-${Date.now()}`,
		templateData: {
			providerName: prov.full_name ?? "Provider",
			event: data.event,
			statusLabel: STATUS_LABEL[status] ?? "Under review",
			detail: data.detail ?? null,
			reason: data.reason ?? null,
			occurredAt: (/* @__PURE__ */ new Date()).toLocaleString("en-GB", { timeZone: "Africa/Lagos" }),
			missingItems: data.missingItems ?? []
		}
	});
});
//#endregion
export { notifyCredentialEvent_createServerFn_handler };
