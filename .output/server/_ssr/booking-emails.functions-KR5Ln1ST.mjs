import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DXJhUVBW.mjs";
import { c as stringType, o as objectType } from "../_libs/zod.mjs";
import { t as createServerRpc } from "./createServerRpc-B9Fjl2_y.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/booking-emails.functions-KR5Ln1ST.js
var schema = objectType({ bookingId: stringType().uuid() });
/**
* Sends the post-booking confirmation pair. The caller must be a party to the
* booking (or a platform admin); everything else is resolved server-side so no
* recipient address can be supplied by the browser.
*/
var sendBookingEmails_createServerFn_handler = createServerRpc({
	id: "0b0ca2713f9068205a41a5f384bf4c1f8b2ebb44cf1b7e135a036d16b8ab59c4",
	name: "sendBookingEmails",
	filename: "src/lib/booking-emails.functions.ts"
}, (opts) => sendBookingEmails.__executeServer(opts));
var sendBookingEmails = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => schema.parse(d)).handler(sendBookingEmails_createServerFn_handler, async ({ data, context }) => {
	const { data: visible } = await context.supabase.from("bookings").select("id").eq("id", data.bookingId).maybeSingle();
	if (!visible) throw new Error("Forbidden");
	const { dispatchBookingEmails } = await import("./booking-emails.server-Ef-t4-02.mjs");
	return dispatchBookingEmails(data.bookingId);
});
//#endregion
export { sendBookingEmails_createServerFn_handler };
