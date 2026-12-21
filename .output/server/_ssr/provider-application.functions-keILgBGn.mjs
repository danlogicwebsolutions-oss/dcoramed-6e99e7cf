import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DXJhUVBW.mjs";
import { c as stringType, n as booleanType, o as objectType, r as enumType } from "../_libs/zod.mjs";
import { t as createServerRpc } from "./createServerRpc-B9Fjl2_y.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/provider-application.functions-keILgBGn.js
var applicationSchema = objectType({
	provider_type: enumType(["independent_doctor", "hospital_facility"]),
	full_name: stringType().trim().min(2).max(160),
	email: stringType().trim().email().max(180),
	bank_code: stringType().trim().max(10),
	bank_name: stringType().trim().max(120).nullable().optional(),
	nuban_account_number: stringType().trim().regex(/^\d{10}$/u),
	paystack_subaccount_code: stringType().trim().max(80),
	mdcn_folio: stringType().trim().max(40).nullable().optional(),
	smoh_license_number: stringType().trim().max(60).nullable().optional(),
	cac_rc_number: stringType().trim().max(40).nullable().optional(),
	ndpc_registration_number: stringType().trim().max(60).nullable().optional(),
	medical_director_name: stringType().trim().max(120).nullable().optional(),
	medical_director_mdcn: stringType().trim().max(40).nullable().optional(),
	license_document_url: stringType().trim().max(400).nullable().optional(),
	cac_document_url: stringType().trim().max(400).nullable().optional(),
	ndpc_document_url: stringType().trim().max(400).nullable().optional(),
	photo_url: stringType().trim().max(400).nullable().optional(),
	signature_url: stringType().trim().max(400).nullable().optional(),
	specialty: stringType().trim().max(120).nullable().optional(),
	mdcn_license_issue_date: stringType().trim().max(20).nullable().optional(),
	mdcn_license_expiry_date: stringType().trim().max(20).nullable().optional(),
	gov_id_type: enumType([
		"nin",
		"passport",
		"drivers_license"
	]).nullable().optional(),
	gov_id_number: stringType().trim().max(40).nullable().optional(),
	gov_id_document_url: stringType().trim().max(400).nullable().optional(),
	mdcn_full_reg_certificate_url: stringType().trim().max(400).nullable().optional(),
	degree_certificate_url: stringType().trim().max(400).nullable().optional(),
	indemnity_document_url: stringType().trim().max(400).nullable().optional(),
	indemnity_expiry_date: stringType().trim().max(20).nullable().optional(),
	is_consultant: booleanType().nullable().optional(),
	fellowship_certificate_url: stringType().trim().max(400).nullable().optional()
});
/**
* Creates the caller's provider application, or updates the record already
* attached to their account / their own email address.
*
* `providers.email` is unique, so a practitioner who signed up with an email
* that already has a (partial or earlier) provider row previously hit
* "an account with this email is already registered". Re-using the same email
* as the portal account is the expected flow, so we claim that row for the
* caller instead of rejecting the submission.
*/
var submitProviderApplication_createServerFn_handler = createServerRpc({
	id: "907fbb21007bfa81559ec1ef3a23fadfe67eaee7985096eaebeea6a1946043f8",
	name: "submitProviderApplication",
	filename: "src/lib/provider-application.functions.ts"
}, (opts) => submitProviderApplication.__executeServer(opts));
var submitProviderApplication = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => applicationSchema.parse(data)).handler(submitProviderApplication_createServerFn_handler, async ({ data, context }) => {
	const { supabaseAdmin } = await import("./client.server-Dm7Nay1I.mjs");
	const accountEmail = String(context.claims.email ?? "").toLowerCase();
	const submittedEmail = data.email.toLowerCase();
	const payload = {
		...data,
		email: submittedEmail,
		user_id: context.userId
	};
	for (const [k, v] of Object.entries(payload)) if (v === "") payload[k] = null;
	const { data: byUser } = await supabaseAdmin.from("providers").select("id, verification_status").eq("user_id", context.userId).maybeSingle();
	let target = byUser;
	let claimingOrphan = false;
	if (!target) {
		const { data: byEmail } = await supabaseAdmin.from("providers").select("id, user_id, verification_status").eq("email", submittedEmail).maybeSingle();
		if (byEmail) {
			if (byEmail.user_id && byEmail.user_id !== context.userId) throw new Error("This email is already linked to another D-Coramed practitioner account. Sign in with that account, or contact support@dcoramed.com.");
			if (!accountEmail || submittedEmail !== accountEmail) throw new Error("A provider record already exists for this email. Submit using the email address you signed in with.");
			if (!byEmail.user_id) {
				const { data: au } = await supabaseAdmin.auth.admin.getUserById(context.userId);
				if (!au?.user?.email_confirmed_at || (au.user.email ?? "").toLowerCase() !== submittedEmail) throw new Error("Please confirm your email address before claiming an existing practitioner record.");
			}
			target = byEmail;
			claimingOrphan = !byEmail.user_id;
		}
	}
	if (target) {
		if (claimingOrphan) {
			payload.verification_status = "pending";
			payload.is_active = true;
		} else if (target.verification_status === "active") throw new Error("Your practitioner profile is already verified. Contact support to change these details.");
		const { error } = await supabaseAdmin.from("providers").update(payload).eq("id", target.id);
		if (error) throw new Error(friendly(error.message));
		return {
			id: target.id,
			claimed: true
		};
	}
	const { data: inserted, error } = await supabaseAdmin.from("providers").insert(payload).select("id").single();
	if (error) throw new Error(friendly(error.message));
	return {
		id: inserted.id,
		claimed: false
	};
});
function friendly(message) {
	const m = (message ?? "").toLowerCase();
	if (m.includes("mdcn_folio")) return "This MDCN folio number is already registered on D-Coramed.";
	if (m.includes("smoh_license")) return "This SMOH / HEFAMAA licence number is already registered on D-Coramed.";
	if (m.includes("paystack_subaccount_code")) return "This settlement account is already linked to another provider.";
	if (m.includes("contact support") || m.includes("platform admin")) return message;
	return "We couldn't save your application. Please try again or contact support@dcoramed.com.";
}
//#endregion
export { submitProviderApplication_createServerFn_handler };
