import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DXJhUVBW.mjs";
import { c as stringType, i as literalType, o as objectType } from "../_libs/zod.mjs";
import { t as createServerRpc } from "./createServerRpc-B9Fjl2_y.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/credentials.functions-BDkGexov.js
var storedPath = stringType().trim().regex(/^(avatars|credentials)\/[\w./-]+$/u, "Unrecognised upload reference").optional().or(literalType(""));
var submissionSchema = objectType({
	mdcn_folio: stringType().trim().max(40).optional().or(literalType("")),
	smoh_license_number: stringType().trim().max(60).optional().or(literalType("")),
	cac_rc_number: stringType().trim().max(40).optional().or(literalType("")),
	ndpc_registration_number: stringType().trim().max(60).optional().or(literalType("")),
	medical_director_name: stringType().trim().max(120).optional().or(literalType("")),
	medical_director_mdcn: stringType().trim().max(40).optional().or(literalType("")),
	gov_id_number: stringType().trim().max(60).optional().or(literalType("")),
	mdcn_license_issue_date: stringType().trim().max(20).optional().or(literalType("")),
	mdcn_license_expiry_date: stringType().trim().max(20).optional().or(literalType("")),
	indemnity_expiry_date: stringType().trim().max(20).optional().or(literalType("")),
	license_document_url: storedPath,
	cac_document_url: storedPath,
	ndpc_document_url: storedPath,
	photo_url: storedPath,
	signature_url: storedPath,
	gov_id_document_url: storedPath,
	mdcn_full_reg_certificate_url: storedPath,
	degree_certificate_url: storedPath,
	indemnity_document_url: storedPath,
	fellowship_certificate_url: storedPath
});
var IDENTIFIER_FIELDS = [
	"mdcn_folio",
	"smoh_license_number",
	"cac_rc_number",
	"ndpc_registration_number",
	"medical_director_name",
	"medical_director_mdcn",
	"gov_id_number",
	"mdcn_license_issue_date",
	"mdcn_license_expiry_date",
	"indemnity_expiry_date"
];
var DOCUMENT_FIELDS = [
	"license_document_url",
	"cac_document_url",
	"ndpc_document_url",
	"photo_url",
	"signature_url",
	"gov_id_document_url",
	"mdcn_full_reg_certificate_url",
	"degree_certificate_url",
	"indemnity_document_url",
	"fellowship_certificate_url"
];
/** Read-only view of the caller's own credential record. */
var getMyCredentials_createServerFn_handler = createServerRpc({
	id: "4911fc26cab8a3a9468a326a3fe562a26684b57a4369a139a855ce799df075fc",
	name: "getMyCredentials",
	filename: "src/lib/credentials.functions.ts"
}, (opts) => getMyCredentials.__executeServer(opts));
var getMyCredentials = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(getMyCredentials_createServerFn_handler, async ({ context }) => {
	const { data, error } = await context.supabase.from("providers").select("id, full_name, email, provider_type, verification_status, is_consultant, mdcn_folio, smoh_license_number, cac_rc_number, ndpc_registration_number, medical_director_name, medical_director_mdcn, gov_id_number, mdcn_license_issue_date, mdcn_license_expiry_date, indemnity_expiry_date, license_document_url, cac_document_url, ndpc_document_url, photo_url, signature_url, gov_id_document_url, mdcn_full_reg_certificate_url, degree_certificate_url, indemnity_document_url, fellowship_certificate_url").eq("user_id", context.userId).maybeSingle();
	if (error) throw new Error("We couldn't load your credential record. Please try again.");
	return data ?? null;
});
var submitMyCredentials_createServerFn_handler = createServerRpc({
	id: "f5eb3fa9616a2ba7a7f5695f85437713f320bee9d140a6759659231f3e071428",
	name: "submitMyCredentials",
	filename: "src/lib/credentials.functions.ts"
}, (opts) => submitMyCredentials.__executeServer(opts));
var submitMyCredentials = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => submissionSchema.parse(data)).handler(submitMyCredentials_createServerFn_handler, async ({ data, context }) => {
	const { supabaseAdmin } = await import("./client.server-Dm7Nay1I.mjs");
	const { data: provider } = await supabaseAdmin.from("providers").select("id, verification_status, mdcn_folio, smoh_license_number, cac_rc_number, ndpc_registration_number, medical_director_name, medical_director_mdcn, gov_id_number, mdcn_license_issue_date, mdcn_license_expiry_date, indemnity_expiry_date").eq("user_id", context.userId).maybeSingle();
	if (!provider) throw new Error("No practitioner profile is linked to your account yet. Complete practitioner onboarding first.");
	if (provider.verification_status === "active") throw new Error("Your credentials are already verified. Contact support to change them.");
	const patch = {};
	const skipped = [];
	for (const field of IDENTIFIER_FIELDS) {
		const incoming = (data[field] ?? "").trim();
		if (!incoming) continue;
		const existing = provider[field];
		if (existing && existing !== incoming) {
			skipped.push(field);
			continue;
		}
		if (!existing) patch[field] = incoming;
	}
	for (const field of DOCUMENT_FIELDS) {
		const incoming = (data[field] ?? "").trim();
		if (incoming) patch[field] = incoming;
	}
	if (Object.keys(patch).length === 0) return {
		updated: 0,
		skipped,
		status: provider.verification_status
	};
	const nextStatus = provider.verification_status === "rejected" ? "pending" : provider.verification_status;
	const { error } = await supabaseAdmin.from("providers").update({
		...patch,
		verification_status: nextStatus
	}).eq("id", provider.id);
	if (error) throw new Error("We couldn't save your credentials. Please try again.");
	return {
		updated: Object.keys(patch).length,
		skipped,
		status: nextStatus
	};
});
//#endregion
export { getMyCredentials_createServerFn_handler, submitMyCredentials_createServerFn_handler };
