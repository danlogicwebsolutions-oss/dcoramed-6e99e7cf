import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { n as requireSupabaseAuth } from "./auth-middleware-0kJJPO4s.mjs";
import { c as stringType, o as objectType, r as enumType } from "../_libs/zod.mjs";
import { t as createServerRpc } from "./createServerRpc-B9Fjl2_y.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/booking-lifecycle.functions-Cds6JVdz.js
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
var cancelBooking_createServerFn_handler = createServerRpc({
	id: "c46bb84c3296e63b4e7b94078a30013e9d928aac32e2aab31cd3aeadcc6daf6c",
	name: "cancelBooking",
	filename: "src/lib/booking-lifecycle.functions.ts"
}, (opts) => cancelBooking.__executeServer(opts));
var cancelBooking = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => cancelSchema.parse(d)).handler(cancelBooking_createServerFn_handler, async ({ data, context }) => {
	const lib = await import("./booking-lifecycle.server-B4bTtYbg.mjs");
	const { supabaseAdmin } = await import("./client.server-CTRUXJy1.mjs");
	const parties = await lib.loadBookingParties(data.bookingId);
	const actorRole = await lib.assertBookingParty(parties, context.userId, "any");
	const b = parties.booking;
	if (b.status === "cancelled") return {
		ok: true,
		status: "cancelled"
	};
	if (b.status === "completed") throw new Error("A completed consultation cannot be cancelled.");
	const wasPaid = b.payment_status === "successful" || b.payment_status === "paid";
	let refundDetail = "";
	let nextPayment = b.payment_status;
	if (wasPaid) {
		const refund = await (await import("./booking-ops.server-C3UjMhW8.mjs")).refundBookingPayment(b.id);
		nextPayment = refund.status;
		refundDetail = refund.detail;
	}
	const { error } = await supabaseAdmin.from("bookings").update({
		status: "cancelled",
		payment_status: nextPayment
	}).eq("id", b.id);
	if (error) throw new Error(error.message);
	await lib.writeBookingEvent({
		booking_id: b.id,
		actor_user_id: context.userId,
		actor_role: actorRole,
		action: "cancelled",
		from_status: b.status,
		to_status: "cancelled",
		from_payment_status: b.payment_status,
		to_payment_status: nextPayment,
		note: [data.reason, refundDetail].filter(Boolean).join(" · ") || null
	});
	const when = lib.formatWhen(b.scheduled_at);
	await lib.notifyUsers([parties.patientUserId, parties.providerUserId], {
		bookingId: b.id,
		kind: "booking_cancelled",
		title: "Consultation cancelled",
		body: `The consultation with ${parties.providerName} scheduled for ${when} was cancelled.${wasPaid ? " A refund is being processed." : ""}`
	});
	await lib.sendLifecycleEmail({
		bookingId: b.id,
		to: parties.patientEmail,
		recipientUserId: parties.patientUserId,
		template: "booking_cancelled",
		subject: "Your D-Coramed consultation was cancelled",
		text: `Hi ${parties.patientName}, your consultation with ${parties.providerName} for ${when} has been cancelled.${wasPaid ? ` ${refundDetail}` : ""} No clinical details are shared in this message (NDPA 2023).`
	});
	return {
		ok: true,
		status: "cancelled",
		paymentStatus: nextPayment,
		refundDetail
	};
});
var rescheduleBooking_createServerFn_handler = createServerRpc({
	id: "855a06eb12860ce7687551100706229a9f0329344b281e48b02df26f3d4ace18",
	name: "rescheduleBooking",
	filename: "src/lib/booking-lifecycle.functions.ts"
}, (opts) => rescheduleBooking.__executeServer(opts));
var rescheduleBooking = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => rescheduleSchema.parse(d)).handler(rescheduleBooking_createServerFn_handler, async ({ data, context }) => {
	const lib = await import("./booking-lifecycle.server-B4bTtYbg.mjs");
	const { supabaseAdmin } = await import("./client.server-CTRUXJy1.mjs");
	const parties = await lib.loadBookingParties(data.bookingId);
	const actorRole = await lib.assertBookingParty(parties, context.userId, "any");
	const b = parties.booking;
	if (b.status === "cancelled" || b.status === "completed") throw new Error("This booking can no longer be rescheduled.");
	const nextIso = new Date(data.scheduledAt).toISOString();
	if (Number.isNaN(Date.parse(nextIso))) throw new Error("Invalid date/time.");
	if (new Date(nextIso).getTime() < Date.now()) throw new Error("Pick a future time slot.");
	const { checkSlotConflict } = await import("./booking-ops.server-C3UjMhW8.mjs");
	const conflict = await checkSlotConflict({
		providerId: b.provider_id,
		scheduledAt: nextIso,
		ignoreBookingId: b.id
	});
	if (!conflict.ok) throw new Error(conflict.reason ?? "That time is not available.");
	const { error } = await supabaseAdmin.from("bookings").update({ scheduled_at: nextIso }).eq("id", b.id);
	if (error) throw new Error(error.message);
	await lib.writeBookingEvent({
		booking_id: b.id,
		actor_user_id: context.userId,
		actor_role: actorRole,
		action: "rescheduled",
		from_status: b.status,
		to_status: b.status,
		note: data.reason ?? null,
		metadata: {
			from: b.scheduled_at,
			to: nextIso,
			from_display: lib.formatWhen(b.scheduled_at),
			to_display: lib.formatWhen(nextIso),
			changed_by_role: actorRole,
			reason: data.reason ?? null,
			changed_at: (/* @__PURE__ */ new Date()).toISOString()
		}
	});
	const when = lib.formatWhen(nextIso);
	const previous = lib.formatWhen(b.scheduled_at);
	const movedBy = actorRole === "patient" ? parties.patientName : actorRole === "provider" ? parties.providerName : "D-Coramed support";
	const because = data.reason ? ` Reason given: ${data.reason}.` : "";
	await lib.notifyUsers([parties.patientUserId], {
		bookingId: b.id,
		kind: "booking_rescheduled",
		title: "Consultation rescheduled",
		body: `Your consultation with ${parties.providerName} moved from ${previous} to ${when} (changed by ${movedBy}).${because}`
	});
	await lib.notifyUsers([parties.providerUserId], {
		bookingId: b.id,
		kind: "booking_rescheduled",
		title: "Consultation rescheduled",
		body: `Your consultation with ${parties.patientName} moved from ${previous} to ${when} (changed by ${movedBy}).${because}`
	});
	await lib.sendLifecycleEmail({
		bookingId: b.id,
		to: parties.patientEmail,
		recipientUserId: parties.patientUserId,
		template: "booking_rescheduled",
		subject: "Your D-Coramed consultation was rescheduled",
		text: `Hi ${parties.patientName}, your consultation with ${parties.providerName} has moved from ${previous} to ${when}.${because} Join at https://dcoramed.com/consult/${b.id}. This change is recorded in your booking audit log. No clinical details are shared in this message (NDPA 2023).`
	});
	await lib.sendLifecycleEmail({
		bookingId: b.id,
		to: parties.providerEmail,
		recipientUserId: parties.providerUserId,
		template: "booking_rescheduled_provider",
		subject: "A D-Coramed consultation was rescheduled",
		text: `Hi ${parties.providerName}, your consultation with ${parties.patientName} has moved from ${previous} to ${when}.${because} Join at https://dcoramed.com/consult/${b.id}. This change is recorded in the booking audit log. No clinical details are shared in this message (NDPA 2023).`
	});
	return {
		ok: true,
		scheduledAt: nextIso,
		previousScheduledAt: b.scheduled_at
	};
});
var respondToBookingRequest_createServerFn_handler = createServerRpc({
	id: "316ea2f3807cda869d3f55d40e65bbbf089a1dfecabd8546652b7260f26cb0a9",
	name: "respondToBookingRequest",
	filename: "src/lib/booking-lifecycle.functions.ts"
}, (opts) => respondToBookingRequest.__executeServer(opts));
var respondToBookingRequest = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => respondSchema.parse(d)).handler(respondToBookingRequest_createServerFn_handler, async ({ data, context }) => {
	const lib = await import("./booking-lifecycle.server-B4bTtYbg.mjs");
	const { supabaseAdmin } = await import("./client.server-CTRUXJy1.mjs");
	const parties = await lib.loadBookingParties(data.bookingId);
	const actorRole = await lib.assertBookingParty(parties, context.userId, "provider");
	const b = parties.booking;
	if (b.status === "cancelled" || b.status === "completed") throw new Error("This request has already been closed.");
	const when = lib.formatWhen(b.scheduled_at);
	if (data.decision === "reject") {
		const wasPaid = b.payment_status === "successful" || b.payment_status === "paid";
		let nextPayment = b.payment_status;
		if (wasPaid) nextPayment = (await (await import("./booking-ops.server-C3UjMhW8.mjs")).refundBookingPayment(b.id)).status;
		const { error } = await supabaseAdmin.from("bookings").update({
			status: "cancelled",
			payment_status: nextPayment
		}).eq("id", b.id);
		if (error) throw new Error(error.message);
		await lib.writeBookingEvent({
			booking_id: b.id,
			actor_user_id: context.userId,
			actor_role: actorRole,
			action: "rejected",
			from_status: b.status,
			to_status: "cancelled",
			from_payment_status: b.payment_status,
			to_payment_status: nextPayment,
			note: data.note ?? null
		});
		await lib.notifyUsers([parties.patientUserId, parties.providerUserId], {
			bookingId: b.id,
			kind: "booking_rejected",
			title: "Consult request declined",
			body: `${parties.providerName} could not take the ${when} consultation.${wasPaid ? " A refund is being processed." : ""}`
		});
		await lib.sendLifecycleEmail({
			bookingId: b.id,
			to: parties.patientEmail,
			recipientUserId: parties.patientUserId,
			template: "booking_rejected",
			subject: "Your D-Coramed consult request was declined",
			text: `Hi ${parties.patientName}, ${parties.providerName} was unable to accept your ${when} consultation.${wasPaid ? " Your payment has been queued for refund." : ""} You can request another provider or time from your portal. No clinical details are shared in this message (NDPA 2023).`
		});
		return {
			ok: true,
			status: "cancelled"
		};
	}
	if (!(b.payment_status === "successful" || b.payment_status === "paid")) throw new Error("This booking has not been paid for yet, so it cannot be confirmed.");
	const { error } = await supabaseAdmin.from("bookings").update({ status: "scheduled" }).eq("id", b.id);
	if (error) throw new Error(error.message);
	await lib.writeBookingEvent({
		booking_id: b.id,
		actor_user_id: context.userId,
		actor_role: actorRole,
		action: "confirmed",
		from_status: b.status,
		to_status: "scheduled",
		from_payment_status: b.payment_status,
		to_payment_status: b.payment_status,
		note: data.note ?? null
	});
	await lib.notifyUsers([parties.patientUserId, parties.providerUserId], {
		bookingId: b.id,
		kind: "booking_confirmed",
		title: "Consultation confirmed",
		body: `${parties.providerName} confirmed your consultation for ${when}.`
	});
	await lib.sendLifecycleEmail({
		bookingId: b.id,
		to: parties.patientEmail,
		recipientUserId: parties.patientUserId,
		template: "booking_confirmed",
		subject: "Your D-Coramed consultation is confirmed",
		text: `Hi ${parties.patientName}, ${parties.providerName} confirmed your consultation for ${when}. Join at https://dcoramed.com/consult/${b.id}. No clinical details are shared in this message (NDPA 2023).`
	});
	return {
		ok: true,
		status: "scheduled"
	};
});
var recordBookingRequested_createServerFn_handler = createServerRpc({
	id: "ed6630dd111aaabe96b3eadea6122deb5dc7cd9f0072f0a21be648b880afadb4",
	name: "recordBookingRequested",
	filename: "src/lib/booking-lifecycle.functions.ts"
}, (opts) => recordBookingRequested.__executeServer(opts));
var recordBookingRequested = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ bookingId: stringType().uuid() }).parse(d)).handler(recordBookingRequested_createServerFn_handler, async ({ data, context }) => {
	const lib = await import("./booking-lifecycle.server-B4bTtYbg.mjs");
	const parties = await lib.loadBookingParties(data.bookingId);
	await lib.assertBookingParty(parties, context.userId, "patient");
	const b = parties.booking;
	const when = lib.formatWhen(b.scheduled_at);
	await lib.writeBookingEvent({
		booking_id: b.id,
		actor_user_id: context.userId,
		actor_role: "patient",
		action: "requested",
		to_status: b.status,
		to_payment_status: b.payment_status
	});
	await lib.notifyUsers([parties.patientUserId, parties.providerUserId], {
		bookingId: b.id,
		kind: "booking_requested",
		title: "New consult request",
		body: `${parties.patientName} requested a consultation with ${parties.providerName} for ${when}.`
	});
	return { ok: true };
});
//#endregion
export { cancelBooking_createServerFn_handler, recordBookingRequested_createServerFn_handler, rescheduleBooking_createServerFn_handler, respondToBookingRequest_createServerFn_handler };
