import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { c as stringType, i as literalType, o as objectType, r as enumType } from "../_libs/zod.mjs";
import { t as createServerRpc } from "./createServerRpc-B9Fjl2_y.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/support.functions-D5yAqhMo.js
var SUPPORT_TOPICS = [
	{
		value: "patient_support",
		label: "Patient support",
		inbox: "support@dcoramed.com"
	},
	{
		value: "provider_onboarding",
		label: "Doctor / facility onboarding",
		inbox: "providers@dcoramed.com"
	},
	{
		value: "billing",
		label: "Payments & billing",
		inbox: "billing@dcoramed.com"
	},
	{
		value: "privacy",
		label: "Privacy / NDPA data request",
		inbox: "dpo@dcoramed.com"
	},
	{
		value: "other",
		label: "Something else",
		inbox: "danlogicwebsolutions@dcoramed.com"
	}
];
var FALLBACK_INBOX = "danlogicwebsolutions@dcoramed.com";
function inboxFor(topic) {
	return SUPPORT_TOPICS.find((t) => t.value === topic)?.inbox ?? FALLBACK_INBOX;
}
var schema = objectType({
	fullName: stringType().trim().min(2).max(120),
	email: stringType().trim().email().max(255),
	phone: stringType().trim().max(40).optional().or(literalType("")),
	topic: enumType([
		"patient_support",
		"provider_onboarding",
		"billing",
		"privacy",
		"other"
	]),
	message: stringType().trim().min(10).max(4e3),
	consent: literalType(true),
	consentText: stringType().trim().min(10).max(1e3),
	sourcePath: stringType().trim().max(200).optional()
});
/**
* Public contact / support intake.
*
* Unauthenticated by design (visitors must be able to reach us), but every
* submission is validated, stored with the exact NDPA consent wording the
* visitor agreed to, routed to the right admin inbox, and audit-logged in the
* email send log + notification log so routing and delivery are provable.
*/
var submitSupportMessage_createServerFn_handler = createServerRpc({
	id: "2fd1006d525aeee183cc406da03448c6459782d0dd021f42670dcecf2a646070",
	name: "submitSupportMessage",
	filename: "src/lib/support.functions.ts"
}, (opts) => submitSupportMessage.__executeServer(opts));
var submitSupportMessage = createServerFn({ method: "POST" }).inputValidator((d) => schema.parse(d)).handler(submitSupportMessage_createServerFn_handler, async ({ data }) => {
	const { supabaseAdmin } = await import("./client.server-CTRUXJy1.mjs");
	const inbox = inboxFor(data.topic);
	const { data: row, error } = await supabaseAdmin.from("support_messages").insert({
		full_name: data.fullName,
		email: data.email.toLowerCase(),
		phone: data.phone || null,
		topic: data.topic,
		message: data.message,
		consent_given: true,
		consent_text: data.consentText,
		routed_inbox: inbox,
		source_hint: data.sourcePath ?? null
	}).select("id, created_at").single();
	if (error || !row) throw new Error(error?.message ?? "Could not submit your message. Please retry.");
	const { sendServerEmail } = await import("./enqueue.server-DicCrAr_.mjs");
	const result = await sendServerEmail({
		templateName: "support-message",
		recipientEmail: inbox,
		category: "operational",
		idempotencyKey: `support-message-${row.id}`,
		replyTo: data.email.toLowerCase(),
		templateData: {
			reference: row.id,
			fullName: data.fullName,
			fromEmail: data.email,
			phone: data.phone || "",
			topic: data.topic,
			message: data.message,
			consentText: data.consentText
		}
	});
	await supabaseAdmin.from("notification_log").insert({
		channel: "email",
		provider: "lovable_emails",
		template: "support-message",
		recipient: inbox,
		status: result.ok ? "queued" : "failed",
		error: result.ok ? null : result.reason ?? null
	});
	return {
		ok: true,
		reference: row.id,
		inbox
	};
});
//#endregion
export { submitSupportMessage_createServerFn_handler };
