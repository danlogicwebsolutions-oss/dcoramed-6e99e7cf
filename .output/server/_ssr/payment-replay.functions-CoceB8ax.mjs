import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DXJhUVBW.mjs";
import { c as stringType, o as objectType } from "../_libs/zod.mjs";
import { t as createServerRpc } from "./createServerRpc-B9Fjl2_y.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/payment-replay.functions-CoceB8ax.js
var replaySchema = objectType({
	bookingId: stringType().uuid().optional(),
	reference: stringType().trim().min(4).max(120).optional()
}).refine((v) => Boolean(v.bookingId || v.reference), { message: "Provide a booking ID or a Paystack reference." });
/** Platform-admin-only: re-pull a Paystack transaction and re-apply its state. */
var replayPaystackWebhook_createServerFn_handler = createServerRpc({
	id: "119a2be1747cb7c3fe4472e10345341841799015e45221004d49cd6756d224fc",
	name: "replayPaystackWebhook",
	filename: "src/lib/payment-replay.functions.ts"
}, (opts) => replayPaystackWebhook.__executeServer(opts));
var replayPaystackWebhook = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => replaySchema.parse(data)).handler(replayPaystackWebhook_createServerFn_handler, async ({ data, context }) => {
	const { data: isAdmin } = await context.supabase.rpc("has_role", {
		_user_id: context.userId,
		_role: "platform_admin"
	});
	if (isAdmin !== true) throw new Error("Forbidden");
	const { replayPaystackForBooking } = await import("./payment-replay.server-C8fBeutK.mjs");
	return replayPaystackForBooking({
		actorUserId: context.userId,
		bookingId: data.bookingId,
		reference: data.reference
	});
});
//#endregion
export { replayPaystackWebhook_createServerFn_handler };
