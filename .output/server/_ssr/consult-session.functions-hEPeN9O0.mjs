import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { n as requireSupabaseAuth } from "./auth-middleware-0kJJPO4s.mjs";
import { c as stringType, o as objectType } from "../_libs/zod.mjs";
import { t as createServerRpc } from "./createServerRpc-B9Fjl2_y.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/consult-session.functions-hEPeN9O0.js
async function loadConsultSessionState(bookingId, userId) {
	const { supabaseAdmin } = await import("./client.server-CTRUXJy1.mjs");
	const { data: booking } = await supabaseAdmin.from("bookings").select("id, patient_id, provider_id, scheduled_at, duration_minutes, status, payment_status").eq("id", bookingId).maybeSingle();
	if (!booking?.scheduled_at) throw new Error("This consultation has no scheduled time.");
	const [{ data: patient }, { data: provider }, { data: isAdmin }] = await Promise.all([
		supabaseAdmin.from("patients").select("user_id").eq("id", booking.patient_id).maybeSingle(),
		supabaseAdmin.from("providers").select("user_id").eq("id", booking.provider_id).maybeSingle(),
		supabaseAdmin.rpc("has_role", {
			_user_id: userId,
			_role: "platform_admin"
		})
	]);
	if (patient?.user_id !== userId && provider?.user_id !== userId && isAdmin !== true) throw new Error("Forbidden");
	const now = Date.now();
	const startsAtMs = Date.parse(booking.scheduled_at);
	const durationMinutes = Math.max(5, Math.min(240, booking.duration_minutes ?? 30));
	const endsAtMs = startsAtMs + durationMinutes * 6e4;
	const ended = now >= endsAtMs || booking.status === "completed" || booking.status === "cancelled";
	const paid = ["paid", "successful"].includes(String(booking.payment_status));
	let bookingStatus = booking.status;
	if (!ended && paid && now >= startsAtMs && ["pending_payment", "scheduled"].includes(booking.status)) {
		const { error } = await supabaseAdmin.from("bookings").update({ status: "in_progress" }).eq("id", bookingId);
		if (!error) {
			bookingStatus = "in_progress";
			try {
				const { announceConsultStart } = await import("./booking-lifecycle.server-B4bTtYbg.mjs");
				await announceConsultStart(bookingId);
			} catch {}
		}
	}
	return {
		serverNow: new Date(now).toISOString(),
		startsAt: new Date(startsAtMs).toISOString(),
		endsAt: new Date(endsAtMs).toISOString(),
		durationMinutes,
		remainingSeconds: ended ? 0 : Math.max(0, Math.ceil((endsAtMs - now) / 1e3)),
		started: now >= startsAtMs,
		ended,
		bookingStatus
	};
}
var getConsultSessionState_createServerFn_handler = createServerRpc({
	id: "1b29e75cc13fc9f218325d42ce1e0a2995a9099c5718768637c0d2117ab4acbe",
	name: "getConsultSessionState",
	filename: "src/lib/consult-session.functions.ts"
}, (opts) => getConsultSessionState.__executeServer(opts));
var getConsultSessionState = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => objectType({ bookingId: stringType().uuid() }).parse(data)).handler(getConsultSessionState_createServerFn_handler, ({ data, context }) => loadConsultSessionState(data.bookingId, context.userId));
//#endregion
export { getConsultSessionState_createServerFn_handler };
