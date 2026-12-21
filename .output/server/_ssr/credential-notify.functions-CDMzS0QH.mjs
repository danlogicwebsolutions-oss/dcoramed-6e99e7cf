import { t as supabase } from "./client-OIWeQEun.mjs";
import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DXJhUVBW.mjs";
import { t as createSsrRpc } from "./createSsrRpc-hw3ZfnqM.mjs";
import { c as stringType, o as objectType, r as enumType, t as arrayType } from "../_libs/zod.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/credential-notify.functions-CDMzS0QH.js
/**
* Append-only trail of who touched a provider's credential file and when.
* Row-level security limits inserts to the provider themselves or a platform
* admin, and nobody can update or delete entries.
*/
async function logCredentialEvent(input) {
	if (!input.providerId || !input.actorUserId) return;
	const { error } = await supabase.from("provider_verification_audit").insert({
		provider_id: input.providerId,
		actor_user_id: input.actorUserId,
		action: input.action,
		note: input.note ?? null,
		previous_status: input.previousStatus ?? null,
		new_status: input.newStatus ?? null,
		checklist: input.checklist ?? null
	});
	if (error) console.warn("credential audit write failed", error.message);
}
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
/**
* Emails the provider whenever their credential file moves: a document lands,
* the file is submitted, an admin opens a document, or a decision is made.
* Callers must either be the provider themselves (uploads/submissions) or a
* platform admin (views/decisions).
*/
var notifyCredentialEvent = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => schema.parse(d)).handler(createSsrRpc("1a2eefacb5cbcc78160efcd76e19ef776024e438cfed107ad64d4f981d317449"));
//#endregion
export { notifyCredentialEvent as n, logCredentialEvent as t };
