import { supabaseAdmin } from "./client.server-CTRUXJy1.mjs";
import { sendServerEmail } from "./enqueue.server-DicCrAr_.mjs";
import processModule from "node:process";
//#region node_modules/.nitro/vite/services/ssr/assets/availability-reminders.server-Cx8jXTil.js
/**
* Weekly nudge for verified practitioners who have not published availability.
*
* NDPA-safe: contains no patient or clinical data — only a reminder that the
* practitioner's calendar is empty. Sent by email and, when a phone number is
* on file, by SMS. Runs once a week via pg_cron.
*/
var SITE = "https://dcoramed.com";
var VERIFIED = [
	"verified",
	"approved",
	"active"
];
function weekKey(d = /* @__PURE__ */ new Date()) {
	const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
	const day = t.getUTCDay() || 7;
	t.setUTCDate(t.getUTCDate() + 4 - day);
	const yearStart = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
	const week = Math.ceil(((t.getTime() - yearStart.getTime()) / 864e5 + 1) / 7);
	return `${t.getUTCFullYear()}-W${String(week).padStart(2, "0")}`;
}
async function sendSms(to, body, recipientUserId) {
	const lovableKey = processModule.env["LOVABLE_API_KEY"];
	const twilioKey = processModule.env["TWILIO_API_KEY"];
	const twilioFrom = processModule.env["TWILIO_FROM_NUMBER"];
	const log = (status, error, sid) => supabaseAdmin.from("notification_log").insert({
		recipient_user_id: recipientUserId,
		channel: "sms",
		provider: "twilio",
		template: "availability_weekly_reminder",
		recipient: to,
		status,
		error: error?.slice(0, 500) ?? null,
		provider_message_id: sid ?? null
	});
	if (!lovableKey || !twilioKey || !twilioFrom) {
		await log("skipped", "connector_not_linked");
		return;
	}
	try {
		const r = await fetch("https://connector-gateway.lovable.dev/twilio/Messages.json", {
			method: "POST",
			headers: {
				Authorization: `Bearer ${lovableKey}`,
				"X-Connection-Api-Key": twilioKey,
				"Content-Type": "application/x-www-form-urlencoded"
			},
			body: new URLSearchParams({
				To: to,
				From: twilioFrom,
				Body: body.slice(0, 320)
			})
		});
		const text = await r.text();
		if (!r.ok) return void await log(`error_${r.status}`, text);
		let sid = null;
		try {
			sid = JSON.parse(text)?.sid ?? null;
		} catch {}
		await log("sent", void 0, sid);
	} catch (e) {
		await log("exception", String(e?.message ?? e));
	}
}
async function runAvailabilityReminders() {
	const week = weekKey();
	const notified = [];
	const { data: providers } = await supabaseAdmin.from("providers").select("id, user_id, full_name, email, verification_status, is_active, provider_type").in("verification_status", VERIFIED).eq("is_active", true).limit(500);
	for (const p of providers ?? []) try {
		const ids = [p.id, p.user_id].filter(Boolean);
		const { count } = await supabaseAdmin.from("provider_availability").select("id", {
			head: true,
			count: "exact"
		}).in("provider_id", ids).eq("active", true);
		if ((count ?? 0) > 0) continue;
		const firstName = (p.full_name ?? "there").split(" ")[0];
		const body = `Hi ${firstName}, your D-Coramed calendar is still empty this week — patients cannot book you until you publish weekly slots. Set them here: ${SITE}/availability`;
		await sendServerEmail({
			templateName: "lifecycle-notice",
			recipientEmail: p.email,
			recipientUserId: p.user_id,
			idempotencyKey: `availability-reminder:${p.id}:${week}`,
			category: "platform_announcements",
			templateData: {
				subject: "Publish your D-Coramed availability this week",
				heading: "Your booking calendar is still empty",
				bodyText: `Hi ${firstName},\nPatients searching D-Coramed cannot book you because you have no active weekly slots.\nPublishing your availability takes under a minute and puts you back in front of patients.`,
				ctaUrl: `${SITE}/availability`,
				ctaLabel: "Set my availability"
			}
		});
		if (p.user_id) {
			await supabaseAdmin.from("notifications").insert({
				user_id: p.user_id,
				kind: "availability_reminder",
				title: "Publish your availability",
				body: "Patients cannot book you until you set weekly slots."
			});
			const { data: profile } = await supabaseAdmin.from("profiles").select("phone").eq("id", p.user_id).maybeSingle();
			if (profile?.phone) await sendSms(profile.phone, body, p.user_id);
		}
		notified.push(p.id);
	} catch {}
	return {
		week,
		notified: notified.length
	};
}
//#endregion
export { runAvailabilityReminders };
