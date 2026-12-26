import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { n as requireSupabaseAuth } from "./auth-middleware-0kJJPO4s.mjs";
import { c as stringType, o as objectType } from "../_libs/zod.mjs";
import { t as createServerRpc } from "./createServerRpc-B9Fjl2_y.mjs";
import { t as getPaystackSecret } from "./paystack-key-DR4J0mWp.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/paystack.functions-Di-EClWt.js
var initSchema = objectType({
	bookingId: stringType().uuid(),
	email: stringType().email(),
	callbackUrl: stringType().url()
});
var initPaystackTransaction_createServerFn_handler = createServerRpc({
	id: "6ece305e3c12765c6c33f26ef3ec285936b5219702c5059b9ae1253a879d8910",
	name: "initPaystackTransaction",
	filename: "src/lib/paystack.functions.ts"
}, (opts) => initPaystackTransaction.__executeServer(opts));
var initPaystackTransaction = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => initSchema.parse(data)).handler(initPaystackTransaction_createServerFn_handler, async ({ data, context }) => {
	const { initBookingTransaction } = await import("./paystack-init.server-AjDlRMT7.mjs");
	return initBookingTransaction({
		bookingId: data.bookingId,
		email: data.email,
		callbackUrl: data.callbackUrl,
		requirePatientUserId: context.userId
	});
});
var verifyPaystackTransaction_createServerFn_handler = createServerRpc({
	id: "aeffc8cc032644087777df15187d4f9319ae5ca9b08edfcf12258b84ad9ecc8a",
	name: "verifyPaystackTransaction",
	filename: "src/lib/paystack.functions.ts"
}, (opts) => verifyPaystackTransaction.__executeServer(opts));
var verifyPaystackTransaction = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => objectType({ reference: stringType().min(4) }).parse(data)).handler(verifyPaystackTransaction_createServerFn_handler, async ({ data, context }) => {
	const secret = getPaystackSecret();
	if (!secret) throw new Error("Paystack not configured");
	const { supabaseAdmin } = await import("./client.server-CTRUXJy1.mjs");
	const { data: bk } = await supabaseAdmin.from("bookings").select("id, provider_id, patient_id").eq("paystack_reference", data.reference).maybeSingle();
	if (!bk) throw new Error("Reference not found");
	const [{ data: pat }, { data: prov }] = await Promise.all([supabaseAdmin.from("patients").select("user_id").eq("id", bk.patient_id).maybeSingle(), supabaseAdmin.from("providers").select("user_id").eq("id", bk.provider_id).maybeSingle()]);
	if (!(pat?.user_id === context.userId || prov?.user_id === context.userId)) throw new Error("Forbidden");
	const res = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(data.reference)}`, { headers: { Authorization: `Bearer ${secret}` } });
	if (!res.ok) throw new Error(`Verify failed [${res.status}]`);
	const json = await res.json();
	const { data: amounts } = await supabaseAdmin.from("bookings").select("session_fee_kobo, platform_commission_kobo, provider_share_kobo, nurse_fee_kobo").eq("id", bk.id).maybeSingle();
	const expectedKobo = amounts?.session_fee_kobo == null ? null : amounts.session_fee_kobo + (amounts.nurse_fee_kobo ?? 0);
	const amountOk = expectedKobo != null && json.data.amount === expectedKobo && (json.data.currency ?? "NGN") === "NGN";
	const paid = json.data.status === "success" && amountOk;
	if (json.data.status === "success" && !amountOk) {
		const { logAdminAlert } = await import("./admin-alerts.server-BfOtDVKW.mjs");
		await logAdminAlert({
			kind: "payment_failure",
			severity: "critical",
			title: "Captured amount does not match the booking fee",
			message: `Paystack captured ${json.data.amount} kobo but the booking fee is ${expectedKobo} kobo.`,
			bookingId: bk.id,
			fingerprint: `amount-mismatch-${data.reference}`,
			context: {
				reference: data.reference,
				captured_kobo: json.data.amount,
				expected_kobo: expectedKobo
			}
		});
	}
	if (paid) {
		await supabaseAdmin.from("payments").update({
			status: "successful",
			channel: json.data.channel,
			paid_at: json.data.paid_at,
			platform_amount_ngn: ((amounts?.platform_commission_kobo ?? 0) + (amounts?.nurse_fee_kobo ?? 0)) / 100,
			provider_amount_ngn: (amounts?.provider_share_kobo ?? 0) / 100,
			raw_event: json.data
		}).eq("paystack_reference", data.reference);
		await supabaseAdmin.from("payment_attempts").update({
			status: "successful",
			failure_reason: null
		}).eq("reference", data.reference);
		await supabaseAdmin.from("bookings").update({ payment_status: "successful" }).eq("paystack_reference", data.reference);
	}
	return {
		paid,
		status: json.data.status
	};
});
var subaccountSchema = objectType({
	business_name: stringType().trim().min(2).max(120),
	bank_code: stringType().trim().min(2).max(10),
	account_number: stringType().trim().regex(/^\d{10}$/u, "NUBAN must be 10 digits"),
	primary_contact_email: stringType().email().optional(),
	primary_contact_phone: stringType().trim().max(20).optional()
});
/**
* Verify NUBAN with Paystack and create a subaccount.
* Called from the authenticated provider onboarding + payout screens.
* Percentage_charge is derived from the platform's
* commission setting so the provider automatically gets their share on every
* split. Returns the account holder name so the UI can display it for
* confirmation before final submission.
*/
var createPaystackSubaccount_createServerFn_handler = createServerRpc({
	id: "b65f6164977709eae9bff43e8418e8d740b443eb9b3ddff85f0827e9e38544e7",
	name: "createPaystackSubaccount",
	filename: "src/lib/paystack.functions.ts"
}, (opts) => createPaystackSubaccount.__executeServer(opts));
var createPaystackSubaccount = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => subaccountSchema.parse(data)).handler(createPaystackSubaccount_createServerFn_handler, async ({ data }) => {
	const secret = getPaystackSecret();
	if (!secret) throw new Error("Paystack is not configured. Contact support.");
	const { supabaseAdmin } = await import("./client.server-CTRUXJy1.mjs");
	const { data: settingsRow } = await supabaseAdmin.from("system_settings").select("platform_commission_percent").limit(1).maybeSingle();
	const platformPct = settingsRow?.platform_commission_percent ?? 20;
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
			primary_contact_email: data.primary_contact_email,
			primary_contact_phone: data.primary_contact_phone
		})
	});
	const json = await res.json().catch(() => ({}));
	if (!res.ok || !json?.status || !json.data?.subaccount_code) throw new Error(json?.message || `Bank verification failed (${res.status})`);
	return {
		subaccountCode: json.data.subaccount_code,
		accountName: json.data.business_name ?? data.business_name,
		bankName: json.data.settlement_bank ?? null,
		percentageCharge,
		providerSharePercent: 100 - percentageCharge
	};
});
//#endregion
export { createPaystackSubaccount_createServerFn_handler, initPaystackTransaction_createServerFn_handler, verifyPaystackTransaction_createServerFn_handler };
