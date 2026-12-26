import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { n as requireSupabaseAuth } from "./auth-middleware-0kJJPO4s.mjs";
import { c as stringType, o as objectType } from "../_libs/zod.mjs";
import { t as createServerRpc } from "./createServerRpc-B9Fjl2_y.mjs";
import { t as getPaystackSecret } from "./paystack-key-DR4J0mWp.mjs";
import { n as validateWalletPayment } from "./payment-verification-DYqF8Mi2.mjs";
import processModule from "node:process";
//#region node_modules/.nitro/vite/services/ssr/assets/wallet-fintech.functions-B8ur04TL.js
/** Paystack public key is publishable; served from server env. */
var getPaystackPublicKey_createServerFn_handler = createServerRpc({
	id: "de9332c862ed1c8baae442930d01be855dfbe156943ab86cc0ec12737b1db263",
	name: "getPaystackPublicKey",
	filename: "src/lib/wallet-fintech.functions.ts"
}, (opts) => getPaystackPublicKey.__executeServer(opts));
var getPaystackPublicKey = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(getPaystackPublicKey_createServerFn_handler, async () => {
	return { key: (processModule.env["Live_Public_Key"] ?? processModule.env["PAYSTACK_PUBLIC_KEY"] ?? "").trim().replace(/^['"]|['"]$/g, "") || null };
});
var verifyWalletTopup_createServerFn_handler = createServerRpc({
	id: "bbc8d5bb6483c5f1c2f592a71cbb2e2cd8873107c39af9f68e16a41c1c0b2ed7",
	name: "verifyWalletTopup",
	filename: "src/lib/wallet-fintech.functions.ts"
}, (opts) => verifyWalletTopup.__executeServer(opts));
var verifyWalletTopup = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ reference: stringType().min(6).max(120) }).parse(d)).handler(verifyWalletTopup_createServerFn_handler, async ({ data, context }) => {
	const secret = getPaystackSecret();
	if (!secret) throw new Error("Paystack is not configured.");
	const res = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(data.reference)}`, { headers: { Authorization: `Bearer ${secret}` } });
	if (!res.ok) throw new Error(`Paystack verification failed [${res.status}]`);
	const tx = (await res.json()).data;
	if (!tx || tx.status !== "success" || !tx.amount) throw new Error("Payment was not successful.");
	validateWalletPayment(tx, data.reference, context.userId);
	const { supabaseAdmin } = await import("./client.server-CTRUXJy1.mjs");
	const { data: out, error } = await supabaseAdmin.rpc("verify_and_credit_paystack", {
		p_patient_id: context.userId,
		p_reference: data.reference,
		p_paystack_ref: String(tx.id ?? tx.reference ?? data.reference),
		p_amount: tx.amount / 100
	});
	if (error) throw new Error(error.message);
	return out;
});
async function assertAdmin(ctx) {
	const { data } = await ctx.supabase.rpc("has_role", {
		_user_id: ctx.userId,
		_role: "platform_admin"
	});
	if (!data) throw new Error("Forbidden");
}
var getAdminWalletOverview_createServerFn_handler = createServerRpc({
	id: "42c5fb99118f96beee084e4aeb70b435996186aa8fb439e9752387c82b328d80",
	name: "getAdminWalletOverview",
	filename: "src/lib/wallet-fintech.functions.ts"
}, (opts) => getAdminWalletOverview.__executeServer(opts));
var getAdminWalletOverview = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(getAdminWalletOverview_createServerFn_handler, async ({ context }) => {
	await assertAdmin(context);
	const { supabaseAdmin } = await import("./client.server-CTRUXJy1.mjs");
	const [stats, wallets, ledger] = await Promise.all([
		supabaseAdmin.rpc("get_hospital_wallet_stats"),
		supabaseAdmin.from("hospital_wallet_dashboard").select("*").order("balance", { ascending: false }).limit(500),
		supabaseAdmin.from("hospital_transaction_ledger").select("*").order("created_at", { ascending: false }).limit(500)
	]);
	if (stats.error) throw new Error(stats.error.message);
	if (wallets.error) throw new Error(wallets.error.message);
	if (ledger.error) throw new Error(ledger.error.message);
	return {
		stats: stats.data ?? {},
		wallets: wallets.data ?? [],
		ledger: ledger.data ?? []
	};
});
//#endregion
export { getAdminWalletOverview_createServerFn_handler, getPaystackPublicKey_createServerFn_handler, verifyWalletTopup_createServerFn_handler };
