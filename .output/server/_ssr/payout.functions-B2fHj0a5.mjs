import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DXJhUVBW.mjs";
import { c as stringType, o as objectType } from "../_libs/zod.mjs";
import { t as createServerRpc } from "./createServerRpc-B9Fjl2_y.mjs";
import { t as getPaystackSecret } from "./paystack-key-DR4J0mWp.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/payout.functions-B2fHj0a5.js
var payoutSchema = objectType({
	business_name: stringType().trim().min(2, "Enter the account holder / practice name").max(120),
	bank_code: stringType().trim().min(2, "Select your bank").max(10),
	bank_name: stringType().trim().max(120).optional(),
	account_number: stringType().trim().regex(/^\d{10}$/u, "NUBAN must be exactly 10 digits")
});
/**
* Authenticated payout setup for an existing provider record.
* Verifies the caller owns the provider row, verifies the NUBAN with Paystack,
* creates (or refreshes) the split subaccount, and writes the resulting
* ACCT_ code with the service role — providers may not self-write payout
* columns directly.
*/
var saveProviderPayoutDetails_createServerFn_handler = createServerRpc({
	id: "1a8e1535c6528ee61fc5b6baff5e4322c67671be105c621c8bb22927b1d2cc16",
	name: "saveProviderPayoutDetails",
	filename: "src/lib/payout.functions.ts"
}, (opts) => saveProviderPayoutDetails.__executeServer(opts));
var saveProviderPayoutDetails = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => payoutSchema.parse(data)).handler(saveProviderPayoutDetails_createServerFn_handler, async ({ data, context }) => {
	const secret = getPaystackSecret();
	if (!secret) throw new Error("Payouts are not configured yet. Please contact support.");
	const { supabaseAdmin } = await import("./client.server-Dm7Nay1I.mjs");
	const { data: provider } = await supabaseAdmin.from("providers").select("id, user_id, full_name, email").eq("user_id", context.userId).maybeSingle();
	if (!provider) throw new Error("No provider profile is linked to your account yet. Complete practitioner onboarding first.");
	const { data: settings } = await supabaseAdmin.from("system_settings").select("platform_commission_percent").limit(1).maybeSingle();
	const platformPct = settings?.platform_commission_percent ?? 20;
	const percentageCharge = Math.max(0, Math.min(100, platformPct));
	const res = await fetch("https://api.paystack.co/subaccount", {
		method: "POST",
		headers: {
			Authorization: `Bearer ${secret}`,
			"Content-Type": "application/json"
		},
		body: JSON.stringify({
			business_name: data.business_name,
			bank_code: data.bank_code,
			account_number: data.account_number,
			percentage_charge: percentageCharge,
			primary_contact_email: provider.email ?? void 0
		})
	});
	const json = await res.json().catch(() => ({}));
	if (!res.ok || !json?.status || !json.data?.subaccount_code) throw new Error(json?.message || `Bank verification failed (${res.status})`);
	const { error: updErr } = await supabaseAdmin.from("providers").update({
		bank_code: data.bank_code,
		bank_name: data.bank_name ?? json.data.settlement_bank ?? null,
		nuban_account_number: data.account_number,
		paystack_subaccount_code: json.data.subaccount_code
	}).eq("id", provider.id);
	if (updErr) throw new Error("Bank verified, but we couldn't save it. Please try again.");
	return {
		subaccountCode: json.data.subaccount_code,
		accountName: json.data.business_name ?? data.business_name,
		bankName: json.data.settlement_bank ?? data.bank_name ?? null,
		providerSharePercent: 100 - percentageCharge
	};
});
var verifyMyPayoutAccount_createServerFn_handler = createServerRpc({
	id: "2c75cfbc0ed70033799f4712ea176cca6620d5bbcf8732b993c8ced79e0cbd3d",
	name: "verifyMyPayoutAccount",
	filename: "src/lib/payout.functions.ts"
}, (opts) => verifyMyPayoutAccount.__executeServer(opts));
var verifyMyPayoutAccount = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(verifyMyPayoutAccount_createServerFn_handler, async ({ context }) => {
	const { supabaseAdmin } = await import("./client.server-Dm7Nay1I.mjs");
	const { subaccountExists } = await import("./go-live.server-ByP6SYaF.mjs");
	const { data: provider } = await supabaseAdmin.from("providers").select("id, paystack_subaccount_code, verification_status").eq("user_id", context.userId).maybeSingle();
	if (!provider) throw new Error("No provider profile is linked to your account yet.");
	if (!provider.paystack_subaccount_code) return {
		live: false,
		cleared: false,
		message: "No payout account yet — add your bank details to accept payments."
	};
	const live = await subaccountExists(provider.paystack_subaccount_code);
	if (live === false) {
		await supabaseAdmin.from("providers").update({ paystack_subaccount_code: null }).eq("id", provider.id);
		return {
			live: false,
			cleared: true,
			message: "Your payout account is no longer valid. Please re-enter your bank details."
		};
	}
	if (live === null) return {
		live: null,
		cleared: false,
		message: "Could not reach Paystack right now. Try again shortly."
	};
	return {
		live: true,
		cleared: false,
		message: "Payout account verified — you can receive split payments."
	};
});
//#endregion
export { saveProviderPayoutDetails_createServerFn_handler, verifyMyPayoutAccount_createServerFn_handler };
