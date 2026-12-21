import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DXJhUVBW.mjs";
import { c as stringType, o as objectType } from "../_libs/zod.mjs";
import { t as createServerRpc } from "./createServerRpc-B9Fjl2_y.mjs";
import { quoteBookingFee } from "./booking-fee.server-CCGhqZqZ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/booking-fee.functions-BVVwCo-7.js
/**
* Authoritative consultation fee quote for a provider.
*
* The client never decides what a consultation costs — it asks for a quote,
* displays it, and the same arithmetic is re-derived at payment initialisation.
*/
var calculateBookingFee_createServerFn_handler = createServerRpc({
	id: "7e430ac74d7c0d1de2f1277d2af5dd0f1b4d14879f9c30cf6413530b0c1deed6",
	name: "calculateBookingFee",
	filename: "src/lib/booking-fee.functions.ts"
}, (opts) => calculateBookingFee.__executeServer(opts));
var calculateBookingFee = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => objectType({
	providerId: stringType().uuid(),
	nurseProviderId: stringType().uuid().nullish()
}).parse(data)).handler(calculateBookingFee_createServerFn_handler, async ({ data }) => {
	const { supabaseAdmin } = await import("./client.server-Dm7Nay1I.mjs");
	return quoteBookingFee(supabaseAdmin, data.providerId, data.nurseProviderId ?? null);
});
//#endregion
export { calculateBookingFee_createServerFn_handler };
