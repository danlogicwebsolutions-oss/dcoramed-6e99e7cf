import { supabaseAdmin } from "./client.server-Dm7Nay1I.mjs";
import { formatWhen, loadBookingParties, notifyUsers, sendLifecycleEmail } from "./booking-lifecycle.server-Czi-hhoW.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/reminders.server-CXxhRIDl.js
/**
* Server-only reminder sweep for confirmed appointments.
* NDPA-safe: reminders reference the appointment time and provider display
* name only — never diagnosis, symptoms, or prescriptions.
*/
var SITE = "https://dcoramed.com";
var WINDOWS = [{
	key: "24h",
	column: "reminder_24h_sent_at",
	minutes: 1440,
	window: 90
}, {
	key: "1h",
	column: "reminder_1h_sent_at",
	minutes: 60,
	window: 30
}];
async function runBookingReminders() {
	const now = Date.now();
	const sent = [];
	for (const w of WINDOWS) {
		const from = new Date(now + (w.minutes - w.window) * 6e4).toISOString();
		const to = new Date(now + (w.minutes + w.window) * 6e4).toISOString();
		const { data: due } = await supabaseAdmin.from("bookings").select("id, scheduled_at").in("status", ["scheduled", "in_progress"]).in("payment_status", ["paid", "successful"]).is(w.column, null).gte("scheduled_at", from).lte("scheduled_at", to).limit(100);
		for (const b of due ?? []) try {
			const parties = await loadBookingParties(b.id);
			const when = formatWhen(parties.booking.scheduled_at);
			const manageUrl = `${SITE}/appointments?booking=${b.id}`;
			const joinUrl = `${SITE}/consult/${b.id}`;
			const lead = w.key === "24h" ? "tomorrow" : "in about an hour";
			await notifyUsers([parties.patientUserId, parties.providerUserId], {
				bookingId: b.id,
				kind: `reminder_${w.key}`,
				title: `Consultation ${lead}`,
				body: `Your consultation with ${parties.providerName} is ${lead} (${when}). You can reschedule or cancel from your appointments page.`
			});
			await sendLifecycleEmail({
				bookingId: b.id,
				to: parties.patientEmail,
				recipientUserId: parties.patientUserId,
				template: `reminder_${w.key}`,
				subject: `Reminder: your D-Coramed consultation is ${lead}`,
				text: `Hi ${parties.patientName},\n\nYour consultation with ${parties.providerName} is ${lead} — ${when} (West Africa Time).\n\nJoin the consulting room: ${joinUrl}\nNeed a different time? Reschedule or cancel here: ${manageUrl}\n\nThis message contains no clinical details (NDPA 2023).\n— D-Coramed`
			});
			try {
				const { sendSms, phoneForUser } = await import("./sms.server-DKwLzXgB.mjs");
				const { SMS_SIGNOFF } = await import("./clinic-contact-B4Sxrsfh.mjs").then((n) => n.n);
				await sendSms({
					to: await phoneForUser(parties.patientUserId),
					recipientUserId: parties.patientUserId,
					bookingId: b.id,
					template: `reminder_${w.key}_sms`,
					body: `D-Coramed: your consultation with ${parties.providerName} is ${lead} (${when} WAT). Join: ${joinUrl}. ${SMS_SIGNOFF}`
				});
				await sendSms({
					to: await phoneForUser(parties.providerUserId),
					recipientUserId: parties.providerUserId,
					bookingId: b.id,
					template: `reminder_${w.key}_provider_sms`,
					body: `D-Coramed: you have a consultation ${lead} (${when} WAT). Join: ${joinUrl}. ${SMS_SIGNOFF}`
				});
			} catch {}
			await supabaseAdmin.from("bookings").update({ [w.column]: (/* @__PURE__ */ new Date()).toISOString() }).eq("id", b.id);
			sent.push({
				bookingId: b.id,
				window: w.key
			});
		} catch {}
	}
	return {
		ok: true,
		sent: sent.length,
		details: sent
	};
}
//#endregion
export { runBookingReminders };
