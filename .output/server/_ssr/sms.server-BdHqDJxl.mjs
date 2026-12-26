import { supabaseAdmin } from "./client.server-CTRUXJy1.mjs";
import processModule from "node:process";
//#region node_modules/.nitro/vite/services/ssr/assets/sms.server-BdHqDJxl.js
/**
* Shared server-only SMS sender (Twilio through the Lovable connector gateway).
*
* NDPA-safe by contract: message bodies may reference appointment time and a
* provider display name only — never diagnosis, symptoms or prescriptions.
* Every attempt (including skips) is written to `notification_log`.
*/
/** Normalises Nigerian local numbers (0803…) to E.164 (+234803…). */
function normalizePhone(raw) {
	if (!raw) return null;
	const s = raw.replace(/[^\d+]/g, "");
	if (s.startsWith("+")) return s.length >= 11 ? s : null;
	if (s.startsWith("234")) return `+${s}`;
	if (s.startsWith("0") && s.length === 11) return `+234${s.slice(1)}`;
	if (s.length === 10) return `+234${s}`;
	return null;
}
/** Looks up a user's phone number from their profile. */
async function phoneForUser(userId) {
	if (!userId) return null;
	const { data } = await supabaseAdmin.from("profiles").select("phone").eq("id", userId).maybeSingle();
	return normalizePhone(data?.phone ?? null);
}
async function sendSms(opts) {
	const to = normalizePhone(opts.to);
	const log = (status, error, sid) => supabaseAdmin.from("notification_log").insert({
		recipient_user_id: opts.recipientUserId ?? null,
		booking_id: opts.bookingId ?? null,
		channel: "sms",
		provider: "twilio",
		template: opts.template,
		recipient: to ?? String(opts.to ?? ""),
		status,
		error: error?.slice(0, 500) ?? null,
		provider_message_id: sid ?? null
	});
	if (!to) {
		await log("skipped", "no_phone_on_file");
		return false;
	}
	const lovableKey = processModule.env["LOVABLE_API_KEY"];
	const twilioKey = processModule.env["TWILIO_API_KEY"];
	const twilioFrom = processModule.env["TWILIO_FROM_NUMBER"];
	if (!lovableKey || !twilioKey || !twilioFrom) {
		await log("skipped", "connector_not_linked");
		return false;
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
				Body: opts.body.slice(0, 320)
			})
		});
		const text = await r.text();
		if (!r.ok) {
			await log(`error_${r.status}`, text);
			return false;
		}
		let sid = null;
		try {
			sid = JSON.parse(text)?.sid ?? null;
		} catch {}
		await log("sent", void 0, sid);
		return true;
	} catch (e) {
		await log("exception", String(e?.message ?? e));
		return false;
	}
}
//#endregion
export { normalizePhone, phoneForUser, sendSms };
