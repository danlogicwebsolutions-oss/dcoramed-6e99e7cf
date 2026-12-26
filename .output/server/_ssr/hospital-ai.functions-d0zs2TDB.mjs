import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { n as requireSupabaseAuth } from "./auth-middleware-0kJJPO4s.mjs";
import { a as numberType, c as stringType, o as objectType } from "../_libs/zod.mjs";
import { t as createServerRpc } from "./createServerRpc-B9Fjl2_y.mjs";
import { n as safeOrigin } from "./callback-origin-CGI-MuNh.mjs";
import { t as aiCreditPurchase } from "./hospital-ai-pricing-DO_yrPYM.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-ai.functions-d0zs2TDB.js
var hospitalInput = objectType({ hospitalId: stringType().uuid() });
var getHospitalAiBalance_createServerFn_handler = createServerRpc({
	id: "f7ca7364e2df21c3fe8f72ed47e95b9323124855859f2ad749b7e19adb55e449",
	name: "getHospitalAiBalance",
	filename: "src/lib/hospital-ai.functions.ts"
}, (opts) => getHospitalAiBalance.__executeServer(opts));
var getHospitalAiBalance = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => hospitalInput.parse(d)).handler(getHospitalAiBalance_createServerFn_handler, async ({ data, context }) => {
	const access = await context.supabase.rpc("hms_can_use_ai", {
		_hospital_id: data.hospitalId,
		_user_id: context.userId,
		_admin_only: false
	});
	if (access.error || !access.data) throw new Error("Hospital doctor access required.");
	const account = await context.supabase.from("hospital_ai_accounts").select("balance_units,total_funded_units,total_used_units,blocked_reason").eq("hospital_id", data.hospitalId).maybeSingle();
	if (account.error) throw new Error("Could not load hospital AI credits.");
	return {
		balance: Number(account.data?.balance_units ?? 0) / 2,
		funded: Number(account.data?.total_funded_units ?? 0) / 2,
		used: Number(account.data?.total_used_units ?? 0) / 2,
		blockedReason: account.data?.blocked_reason ?? null
	};
});
var startHospitalAiTopup_createServerFn_handler = createServerRpc({
	id: "11f24459a83648cf36fe3cee206863c0631b848e2f26e92339799e76552db4fb",
	name: "startHospitalAiTopup",
	filename: "src/lib/hospital-ai.functions.ts"
}, (opts) => startHospitalAiTopup.__executeServer(opts));
var startHospitalAiTopup = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => hospitalInput.extend({
	credits: numberType().int().min(1).max(1e4),
	origin: stringType()
}).parse(d)).handler(startHospitalAiTopup_createServerFn_handler, async ({ data, context }) => {
	const access = await context.supabase.rpc("hms_can_use_ai", {
		_hospital_id: data.hospitalId,
		_user_id: context.userId,
		_admin_only: true
	});
	if (access.error || !access.data) throw new Error("Hospital administrator access required.");
	const { getPaystackSecret } = await import("./paystack-key-DR4J0mWp.mjs").then((n) => n.n);
	const secret = getPaystackSecret();
	if (!secret) throw new Error("Online payment is not configured.");
	const { data: authUser, error: authError } = await context.supabase.auth.getUser();
	if (authError || !authUser?.user?.email) throw new Error("A verified administrator email is required.");
	const { supabaseAdmin } = await import("./client.server-CTRUXJy1.mjs");
	const { units, amountKobo } = aiCreditPurchase(data.credits);
	const reference = `DCAI-${globalThis.crypto.randomUUID()}`;
	if ((await supabaseAdmin.from("hospital_ai_topups").insert({
		hospital_id: data.hospitalId,
		user_id: context.userId,
		reference,
		units,
		amount_kobo: amountKobo
	})).error) throw new Error("Could not create the AI credit purchase.");
	const response = await fetch("https://api.paystack.co/transaction/initialize", {
		method: "POST",
		headers: {
			Authorization: `Bearer ${secret}`,
			"Content-Type": "application/json"
		},
		body: JSON.stringify({
			email: authUser.user.email,
			amount: amountKobo,
			currency: "NGN",
			reference,
			callback_url: `${safeOrigin(data.origin)}/hospital-admin?ai_reference=${encodeURIComponent(reference)}`,
			metadata: {
				scope: "hospital_ai",
				hospital_id: data.hospitalId,
				user_id: context.userId
			}
		})
	});
	const result = await response.json();
	const url = result.data?.authorization_url;
	if (!response.ok || !result.status || !url) throw new Error("Could not start Paystack payment. Please try again.");
	try {
		const parsed = new URL(url);
		if (parsed.protocol !== "https:" || parsed.hostname !== "checkout.paystack.com") throw new Error("Invalid paystack url");
	} catch {
		throw new Error("Could not start Paystack payment. Please try again.");
	}
	return {
		url,
		reference
	};
});
var verifyHospitalAiTopup_createServerFn_handler = createServerRpc({
	id: "d0f00cf9cad445af6e47e35df19f62bb2020486ecbca384427c42a33cf4ee521",
	name: "verifyHospitalAiTopup",
	filename: "src/lib/hospital-ai.functions.ts"
}, (opts) => verifyHospitalAiTopup.__executeServer(opts));
var verifyHospitalAiTopup = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => hospitalInput.extend({ reference: stringType().regex(/^DCAI-[a-f0-9-]{36}$/) }).parse(d)).handler(verifyHospitalAiTopup_createServerFn_handler, async ({ data, context }) => {
	const access = await context.supabase.rpc("hms_can_use_ai", {
		_hospital_id: data.hospitalId,
		_user_id: context.userId,
		_admin_only: true
	});
	if (access.error || !access.data) throw new Error("Hospital administrator access required.");
	const purchase = await context.supabase.from("hospital_ai_topups").select("status").eq("hospital_id", data.hospitalId).eq("reference", data.reference).maybeSingle();
	if (purchase.error || !purchase.data) throw new Error("AI purchase not found for this hospital.");
	if (purchase.data.status === "paid") return { ok: true };
	const { getPaystackSecret } = await import("./paystack-key-DR4J0mWp.mjs").then((n) => n.n);
	const secret = getPaystackSecret();
	if (!secret) throw new Error("Online payment is not configured.");
	const response = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(data.reference)}`, { headers: { Authorization: `Bearer ${secret}` } });
	const result = await response.json();
	if (!response.ok || !result.status || !result.data) throw new Error("Payment verification is unavailable. Please retry.");
	const { supabaseAdmin } = await import("./client.server-CTRUXJy1.mjs");
	const { settleAiPayment } = await import("./hospital-ai-payment.server-CeX0Yl4H.mjs");
	await settleAiPayment({
		from: (table) => supabaseAdmin.from(table),
		rpc: (_name, args) => supabaseAdmin.rpc("hms_credit_ai_topup", {
			_reference: String(args._reference),
			_amount_kobo: Number(args._amount_kobo),
			_hospital_id: String(args._hospital_id),
			_user_id: String(args._user_id)
		})
	}, result.data);
	return { ok: true };
});
//#endregion
export { getHospitalAiBalance_createServerFn_handler, startHospitalAiTopup_createServerFn_handler, verifyHospitalAiTopup_createServerFn_handler };
