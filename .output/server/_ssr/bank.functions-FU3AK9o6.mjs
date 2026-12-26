import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { n as requireSupabaseAuth } from "./auth-middleware-0kJJPO4s.mjs";
import { c as stringType, o as objectType } from "../_libs/zod.mjs";
import { t as createServerRpc } from "./createServerRpc-B9Fjl2_y.mjs";
import { t as getPaystackSecret } from "./paystack-key-DR4J0mWp.mjs";
import { fetchNigerianBanks, resolveNuban } from "./bank.server-Q4xeosQX.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/bank.functions-FU3AK9o6.js
/** Live list of Nigerian banks/PSPs supported for settlement. */
var listNigerianBanks_createServerFn_handler = createServerRpc({
	id: "b70b32b5a416c71a1889650ff94f6a440a297182e3f21e5d1c1aad8a1631a101",
	name: "listNigerianBanks",
	filename: "src/lib/bank.functions.ts"
}, (opts) => listNigerianBanks.__executeServer(opts));
var listNigerianBanks = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(listNigerianBanks_createServerFn_handler, async () => {
	const secret = getPaystackSecret();
	if (!secret) throw new Error("Payouts are not configured yet. Please contact support.");
	return fetchNigerianBanks(secret);
});
var resolveBankAccount_createServerFn_handler = createServerRpc({
	id: "12eb7ebb8a2c337c9e2b54b9c01803dad706df6297fb1d4ca7b847c542b40453",
	name: "resolveBankAccount",
	filename: "src/lib/bank.functions.ts"
}, (opts) => resolveBankAccount.__executeServer(opts));
var resolveBankAccount = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => objectType({
	account_number: stringType().trim().regex(/^\d{10}$/u, "NUBAN must be exactly 10 digits"),
	bank_code: stringType().trim().min(2, "Select your bank").max(10)
}).parse(data)).handler(resolveBankAccount_createServerFn_handler, async ({ data }) => {
	const secret = getPaystackSecret();
	if (!secret) throw new Error("Payouts are not configured yet. Please contact support.");
	return resolveNuban(secret, data.account_number, data.bank_code);
});
//#endregion
export { listNigerianBanks_createServerFn_handler, resolveBankAccount_createServerFn_handler };
