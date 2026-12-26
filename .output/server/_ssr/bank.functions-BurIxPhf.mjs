import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { n as requireSupabaseAuth } from "./auth-middleware-0kJJPO4s.mjs";
import { t as createSsrRpc } from "./createSsrRpc-ibRs72SG.mjs";
import { c as stringType, o as objectType } from "../_libs/zod.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/bank.functions-BurIxPhf.js
/** Live list of Nigerian banks/PSPs supported for settlement. */
var listNigerianBanks = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(createSsrRpc("b70b32b5a416c71a1889650ff94f6a440a297182e3f21e5d1c1aad8a1631a101"));
/** Confirm an account holder's name before a provider saves payout details. */
var resolveBankAccount = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => objectType({
	account_number: stringType().trim().regex(/^\d{10}$/u, "NUBAN must be exactly 10 digits"),
	bank_code: stringType().trim().min(2, "Select your bank").max(10)
}).parse(data)).handler(createSsrRpc("12eb7ebb8a2c337c9e2b54b9c01803dad706df6297fb1d4ca7b847c542b40453"));
//#endregion
export { resolveBankAccount as n, listNigerianBanks as t };
