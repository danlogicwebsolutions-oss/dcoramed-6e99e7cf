import { supabaseAdmin } from "./client.server-Dm7Nay1I.mjs";
import { t as getPaystackSecret } from "./paystack-key-DR4J0mWp.mjs";
import { announceConsultStart, formatWhen, loadBookingParties, notifyUsers, sendLifecycleEmail, writeBookingEvent } from "./booking-lifecycle.server-Czi-hhoW.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/booking-ops.server-ByWQiSkE.js
var PAID = ["paid", "successful"];
/**
* True source of truth for "can this provider be booked at this instant".
* Checks: future time, published working hours, blackout windows, and an
* existing live booking on the same slot.
*/
async function checkSlotConflict(opts) {
	const start = new Date(opts.scheduledAt);
	if (Number.isNaN(start.getTime())) return {
		ok: false,
		reason: "That date and time is not valid."
	};
	if (start.getTime() < Date.now()) return {
		ok: false,
		reason: "Pick a time in the future."
	};
	const duration = opts.durationMinutes ?? 30;
	const end = new Date(start.getTime() + duration * 6e4);
	const { data: windows } = await supabaseAdmin.from("provider_availability").select("day_of_week, start_time, end_time").eq("provider_id", opts.providerId).eq("active", true);
	if (windows && windows.length > 0) {
		const dow = start.getUTCDay();
		const minutes = start.getUTCHours() * 60 + start.getUTCMinutes();
		if (!windows.some((w) => {
			if (w.day_of_week !== dow) return false;
			const [sh, sm] = String(w.start_time).split(":").map(Number);
			const [eh, em] = String(w.end_time).split(":").map(Number);
			return minutes >= sh * 60 + sm && minutes < eh * 60 + em;
		})) return {
			ok: false,
			reason: "The provider does not publish availability at that time."
		};
	}
	const { data: blackouts } = await supabaseAdmin.from("provider_blackouts").select("starts_at, ends_at").eq("provider_id", opts.providerId).lt("starts_at", end.toISOString()).gt("ends_at", start.toISOString()).limit(1);
	if (blackouts && blackouts.length > 0) return {
		ok: false,
		reason: "The provider has marked that period as unavailable."
	};
	let q = supabaseAdmin.from("bookings").select("id").eq("provider_id", opts.providerId).eq("scheduled_at", start.toISOString()).not("status", "in", "(\"cancelled\",\"completed\")").limit(1);
	if (opts.ignoreBookingId) q = q.neq("id", opts.ignoreBookingId);
	const { data: clash } = await q;
	if (clash && clash.length > 0) return {
		ok: false,
		reason: "That slot has just been taken. Please choose another time."
	};
	return { ok: true };
}
/**
* Refund a settled Paystack transaction for a cancelled booking.
* Returns the resulting payment_status so the caller can persist it.
*/
async function refundBookingPayment(bookingId) {
	const { data: booking } = await supabaseAdmin.from("bookings").select("id, paystack_reference, session_fee_kobo, payment_status").eq("id", bookingId).maybeSingle();
	const secret = getPaystackSecret();
	const reference = booking?.paystack_reference;
	async function audit(eventType, detail) {
		await supabaseAdmin.from("payment_audit_log").insert({
			booking_id: bookingId,
			paystack_reference: reference ?? null,
			event_type: eventType,
			previous_status: booking?.payment_status ?? null,
			new_status: "refund_pending",
			amount_kobo: booking?.session_fee_kobo ?? null,
			actor: "system:refund_handler",
			metadata: { detail }
		});
	}
	if (!reference || !secret) {
		await audit("refund.queued", !reference ? "no_paystack_reference" : "paystack_key_missing");
		return {
			status: "refund_pending",
			detail: "Queued for manual refund review."
		};
	}
	try {
		const r = await fetch("https://api.paystack.co/refund", {
			method: "POST",
			headers: {
				Authorization: `Bearer ${secret}`,
				"Content-Type": "application/json"
			},
			body: JSON.stringify({ transaction: reference })
		});
		const body = await r.text();
		if (!r.ok) {
			await audit("refund.failed", `paystack_${r.status}: ${body.slice(0, 300)}`);
			return {
				status: "refund_pending",
				detail: "Refund queued — Paystack rejected the automatic request."
			};
		}
		await audit("refund.initiated", body.slice(0, 300));
		return {
			status: "refund_processing",
			detail: "Refund submitted to Paystack."
		};
	} catch (e) {
		await audit("refund.failed", String(e?.message ?? e).slice(0, 300));
		return {
			status: "refund_pending",
			detail: "Refund queued — Paystack could not be reached."
		};
	}
}
/**
* Releases bookings that were never paid for, freeing the slot.
*/
async function expireUnpaidBookings() {
	const cutoff = (/* @__PURE__ */ new Date(Date.now() - 45 * 6e4)).toISOString();
	const { data: stale } = await supabaseAdmin.from("bookings").select("id, status, payment_status").eq("status", "pending_payment").not("payment_status", "in", "(\"paid\",\"successful\")").lt("created_at", cutoff).limit(100);
	const expired = [];
	for (const b of stale ?? []) {
		const { error } = await supabaseAdmin.from("bookings").update({
			status: "cancelled",
			payment_status: "expired"
		}).eq("id", b.id);
		if (error) continue;
		await writeBookingEvent({
			booking_id: b.id,
			actor_user_id: null,
			actor_role: "system",
			action: "expired",
			from_status: b.status,
			to_status: "cancelled",
			from_payment_status: b.payment_status,
			to_payment_status: "expired",
			note: `Released automatically after 45 minutes without payment.`
		});
		try {
			const parties = await loadBookingParties(b.id);
			await notifyUsers([parties.patientUserId], {
				bookingId: b.id,
				kind: "booking_expired",
				title: "Consult request expired",
				body: `Your request with ${parties.providerName} for ${formatWhen(parties.booking.scheduled_at)} expired because payment was not completed. The slot is available again.`
			});
			await sendLifecycleEmail({
				bookingId: b.id,
				to: parties.patientEmail,
				recipientUserId: parties.patientUserId,
				template: "booking_expired",
				subject: "Your D-Coramed consult request expired",
				text: `Hi ${parties.patientName}, your consult request with ${parties.providerName} for ${formatWhen(parties.booking.scheduled_at)} expired because payment was not completed within 45 minutes. You can request a new time from your patient portal. No clinical details are shared in this message (NDPA 2023).`
			});
		} catch {}
		expired.push(b.id);
	}
	return expired;
}
/**
* Moves paid consultations through in_progress → completed as their scheduled
* window opens and closes.
*/
async function advanceAppointmentStatuses() {
	const now = Date.now();
	const started = [];
	const completed = [];
	const { data: live } = await supabaseAdmin.from("bookings").select("id, status, payment_status, scheduled_at, duration_minutes").in("status", [
		"pending_payment",
		"scheduled",
		"in_progress"
	]).in("payment_status", PAID).not("scheduled_at", "is", null).lte("scheduled_at", new Date(now).toISOString()).limit(200);
	for (const b of live ?? []) {
		const next = now >= new Date(b.scheduled_at).getTime() + (b.duration_minutes ?? 30) * 6e4 ? "completed" : "in_progress";
		if (next === b.status) continue;
		const { error } = await supabaseAdmin.from("bookings").update({ status: next }).eq("id", b.id);
		if (error) continue;
		await writeBookingEvent({
			booking_id: b.id,
			actor_user_id: null,
			actor_role: "system",
			action: next === "completed" ? "auto_completed" : "auto_started",
			from_status: b.status,
			to_status: next,
			note: "Automatic appointment status update."
		});
		if (next === "in_progress") try {
			await announceConsultStart(b.id);
		} catch {}
		(next === "completed" ? completed : started).push(b.id);
	}
	return {
		started,
		completed
	};
}
async function runBookingMaintenance() {
	const expired = await expireUnpaidBookings();
	const advanced = await advanceAppointmentStatuses();
	return {
		expired: expired.length,
		...advanced,
		ranAt: (/* @__PURE__ */ new Date()).toISOString()
	};
}
//#endregion
export { checkSlotConflict, refundBookingPayment, runBookingMaintenance };
