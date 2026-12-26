import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { n as requireSupabaseAuth } from "./auth-middleware-0kJJPO4s.mjs";
import { t as createSsrRpc } from "./createSsrRpc-ibRs72SG.mjs";
import { a as numberType, c as stringType, o as objectType, r as enumType } from "../_libs/zod.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/booking-ops.functions-CdwBLlN2.js
var cancelSchema = objectType({
	bookingId: stringType().uuid(),
	reason: stringType().max(500).optional()
});
var rescheduleSchema = objectType({
	bookingId: stringType().uuid(),
	scheduledAt: stringType().min(10),
	reason: stringType().max(500).optional()
});
var respondSchema = objectType({
	bookingId: stringType().uuid(),
	decision: enumType(["confirm", "reject"]),
	note: stringType().max(500).optional()
});
/** Patient or provider cancels a booking; paid bookings move to refund_pending. */
var cancelBooking = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => cancelSchema.parse(d)).handler(createSsrRpc("c46bb84c3296e63b4e7b94078a30013e9d928aac32e2aab31cd3aeadcc6daf6c"));
/** Patient or provider moves a booking to a new time slot. */
var rescheduleBooking = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => rescheduleSchema.parse(d)).handler(createSsrRpc("855a06eb12860ce7687551100706229a9f0329344b281e48b02df26f3d4ace18"));
/** Provider confirms or rejects an incoming consult request. */
var respondToBookingRequest = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => respondSchema.parse(d)).handler(createSsrRpc("316ea2f3807cda869d3f55d40e65bbbf089a1dfecabd8546652b7260f26cb0a9"));
/** Records the "requested" lifecycle event right after a patient submits. */
var recordBookingRequested = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ bookingId: stringType().uuid() }).parse(d)).handler(createSsrRpc("ed6630dd111aaabe96b3eadea6122deb5dc7cd9f0072f0a21be648b880afadb4"));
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
var checkProviderSlot = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => slotSchema.parse(d)).handler(createSsrRpc("bf8ebc658e29df78e38375ea63dc08e27bf35205baf776768fb501962d3f76d7"));
//#endregion
export { respondToBookingRequest as a, rescheduleBooking as i, checkProviderSlot as n, recordBookingRequested as r, cancelBooking as t };
