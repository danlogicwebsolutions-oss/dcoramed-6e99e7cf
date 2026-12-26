import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { n as requireSupabaseAuth } from "./auth-middleware-0kJJPO4s.mjs";
import { a as numberType, c as stringType, o as objectType } from "../_libs/zod.mjs";
import { t as createServerRpc } from "./createServerRpc-B9Fjl2_y.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/booking-ops.functions-Di94GE7a.js
var slotSchema = objectType({
	providerId: stringType().uuid(),
	scheduledAt: stringType().min(10),
	durationMinutes: numberType().int().min(5).max(240).optional(),
	ignoreBookingId: stringType().uuid().optional()
});
/**
* Availability conflict checker used by the patient scheduler and the
* reschedule dialog before a booking is written.
*/
var checkProviderSlot_createServerFn_handler = createServerRpc({
	id: "bf8ebc658e29df78e38375ea63dc08e27bf35205baf776768fb501962d3f76d7",
	name: "checkProviderSlot",
	filename: "src/lib/booking-ops.functions.ts"
}, (opts) => checkProviderSlot.__executeServer(opts));
var checkProviderSlot = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => slotSchema.parse(d)).handler(checkProviderSlot_createServerFn_handler, async ({ data }) => {
	const { checkSlotConflict } = await import("./booking-ops.server-C3UjMhW8.mjs");
	return checkSlotConflict({
		providerId: data.providerId,
		scheduledAt: data.scheduledAt,
		durationMinutes: data.durationMinutes ?? 30,
		ignoreBookingId: data.ignoreBookingId ?? null
	});
});
//#endregion
export { checkProviderSlot_createServerFn_handler };
