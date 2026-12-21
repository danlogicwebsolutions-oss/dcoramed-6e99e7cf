import { sendServerEmail } from "./enqueue.server-BFh9tVHN.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/booking-emails.server-Ef-t4-02.js
/**
* Composes and dispatches the two NDPA-safe emails that follow a new booking:
* a confirmation to the patient and a request alert to the provider.
* No clinical detail or patient identity ever leaves the platform by email.
*/
function formatWat(iso) {
	if (!iso) return void 0;
	try {
		return `${new Intl.DateTimeFormat("en-NG", {
			dateStyle: "full",
			timeStyle: "short",
			timeZone: "Africa/Lagos"
		}).format(new Date(iso))} WAT`;
	} catch {
		return;
	}
}
async function dispatchBookingEmails(bookingId) {
	const { supabaseAdmin } = await import("./client.server-Dm7Nay1I.mjs");
	const { data: booking } = await supabaseAdmin.from("bookings").select("id, scheduled_at, session_fee_kobo, provider_share_kobo, paystack_reference, patient_id, provider_id").eq("id", bookingId).maybeSingle();
	if (!booking) return {
		patient: false,
		provider: false
	};
	const [{ data: patient }, { data: provider }] = await Promise.all([supabaseAdmin.from("patients").select("email, full_name, user_id").eq("id", booking.patient_id).maybeSingle(), supabaseAdmin.from("providers").select("email, full_name, user_id").eq("id", booking.provider_id).maybeSingle()]);
	let patientRef;
	if (patient?.user_id) {
		const { data: prof } = await supabaseAdmin.from("profiles").select("profile_number").eq("id", patient.user_id).maybeSingle();
		patientRef = prof?.profile_number ?? void 0;
	}
	const when = formatWat(booking.scheduled_at);
	const patientResult = patient?.email ? await sendServerEmail({
		templateName: "booking-confirmation",
		recipientEmail: patient.email,
		recipientUserId: patient.user_id,
		category: "booking_updates",
		idempotencyKey: `booking-confirmation-${booking.id}`,
		templateData: {
			patientName: patient.full_name?.split(" ")[0],
			providerName: provider?.full_name ?? "your provider",
			scheduledAt: when,
			modality: "Video consultation",
			amountNgn: Math.round((booking.session_fee_kobo ?? 0) / 100),
			reference: booking.paystack_reference ?? void 0
		}
	}) : { ok: false };
	const providerResult = provider?.email ? await sendServerEmail({
		templateName: "provider-booking-alert",
		recipientEmail: provider.email,
		recipientUserId: provider.user_id,
		category: "booking_updates",
		idempotencyKey: `provider-booking-alert-${booking.id}`,
		templateData: {
			providerName: provider.full_name ?? "Doctor",
			patientRef,
			scheduledAt: when,
			amountNgn: Math.round((booking.provider_share_kobo ?? 0) / 100)
		}
	}) : { ok: false };
	try {
		const { sendSms, phoneForUser } = await import("./sms.server-DKwLzXgB.mjs");
		const { SMS_SIGNOFF } = await import("./clinic-contact-B4Sxrsfh.mjs").then((n) => n.n);
		const whenText = when ?? "your scheduled time";
		const [patientPhone, providerPhone] = await Promise.all([phoneForUser(patient?.user_id), phoneForUser(provider?.user_id)]);
		await sendSms({
			to: patientPhone,
			recipientUserId: patient?.user_id ?? null,
			bookingId: booking.id,
			template: "booking_confirmation_sms",
			body: `D-Coramed: your consultation with ${provider?.full_name ?? "your provider"} is booked for ${whenText}. Manage it at https://dcoramed.com/appointments. ${SMS_SIGNOFF}`
		});
		await sendSms({
			to: providerPhone,
			recipientUserId: provider?.user_id ?? null,
			bookingId: booking.id,
			template: "provider_booking_alert_sms",
			body: `D-Coramed: a new consultation has been booked for ${whenText}. Open your booking inbox: https://dcoramed.com/booking-inbox. ${SMS_SIGNOFF}`
		});
	} catch {}
	return {
		patient: patientResult.ok,
		provider: providerResult.ok
	};
}
//#endregion
export { dispatchBookingEmails };
