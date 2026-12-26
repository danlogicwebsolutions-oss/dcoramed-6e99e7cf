import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { n as requireSupabaseAuth } from "./auth-middleware-0kJJPO4s.mjs";
import { c as stringType, o as objectType, r as enumType } from "../_libs/zod.mjs";
import { t as createServerRpc } from "./createServerRpc-B9Fjl2_y.mjs";
import processModule from "node:process";
//#region node_modules/.nitro/vite/services/ssr/assets/notifications.functions-CJ_QXiqJ.js
var schema = objectType({
	bookingId: stringType().uuid(),
	kind: enumType(["booking_confirmed", "consult_starting"])
});
/**
* Sends NDPA-safe reminders (email via Resend, SMS via Twilio) for a booking
* and writes every attempt to public.notification_log for audit.
*
* NDPA rule: the body may reference the appointment time and provider display
* name only. Never include diagnosis, symptoms, prescription, or PHI.
*/
var sendBookingReminder_createServerFn_handler = createServerRpc({
	id: "00e5e4a27b7db80093de47f5790ea84c37843345dcb28fa69444ef8abfa276cd",
	name: "sendBookingReminder",
	filename: "src/lib/notifications.functions.ts"
}, (opts) => sendBookingReminder.__executeServer(opts));
var sendBookingReminder = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => schema.parse(data)).handler(sendBookingReminder_createServerFn_handler, async ({ data, context }) => {
	const { supabaseAdmin } = await import("./client.server-CTRUXJy1.mjs");
	const { data: booking } = await supabaseAdmin.from("bookings").select("id, patient_id, provider_id, scheduled_at, session_fee_kobo").eq("id", data.bookingId).maybeSingle();
	if (!booking) throw new Error("Booking not found");
	const b = booking;
	const [{ data: patientOwner }, { data: providerOwner }, { data: adminCheck }] = await Promise.all([
		supabaseAdmin.from("patients").select("user_id").eq("id", b.patient_id).maybeSingle(),
		supabaseAdmin.from("providers").select("user_id").eq("id", b.provider_id).maybeSingle(),
		supabaseAdmin.rpc("has_role", {
			_user_id: context.userId,
			_role: "platform_admin"
		})
	]);
	if (!(patientOwner?.user_id === context.userId || providerOwner?.user_id === context.userId || adminCheck === true)) throw new Error("Forbidden");
	const { data: patient } = await supabaseAdmin.from("patients").select("user_id, full_name, email, phone").eq("id", b.patient_id).maybeSingle();
	const { data: provider } = await supabaseAdmin.from("providers").select("full_name").eq("id", b.provider_id).maybeSingle();
	const when = b.scheduled_at ? new Date(b.scheduled_at).toLocaleString("en-NG", { timeZone: "Africa/Lagos" }) : "your scheduled time";
	const providerName = provider?.full_name ?? "your D-Coramed provider";
	const patientName = patient?.full_name ?? "Patient";
	const subject = data.kind === "booking_confirmed" ? "Your D-Coramed consultation is confirmed" : "Your D-Coramed consultation is starting";
	const bodyText = data.kind === "booking_confirmed" ? `Hi ${patientName}, your consultation with ${providerName} is confirmed for ${when}. Join at https://dcoramed.com/consult/${b.id}. This message contains no clinical details (NDPA 2023).` : `Hi ${patientName}, your consultation with ${providerName} is starting now. Join at https://dcoramed.com/consult/${b.id}. No clinical details are shared here (NDPA 2023).`;
	const results = [];
	let emailDelivered = false;
	async function log(row) {
		await supabaseAdmin.from("notification_log").insert({
			booking_id: b.id,
			recipient_user_id: patient?.user_id ?? null,
			template: data.kind,
			...row
		});
	}
	if (patient?.email) {
		const lovableKey = processModule.env.LOVABLE_API_KEY;
		const resendKey = processModule.env.RESEND_API_KEY;
		if (!lovableKey || !resendKey) {
			await log({
				channel: "email",
				provider: "resend",
				recipient: patient.email,
				status: "skipped",
				error: "connector_not_linked"
			});
			results.push({
				channel: "email",
				status: "skipped",
				error: "connector_not_linked"
			});
		} else try {
			const r = await fetch("https://connector-gateway.lovable.dev/resend/emails", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					Authorization: `Bearer ${lovableKey}`,
					"X-Connection-Api-Key": resendKey
				},
				body: JSON.stringify({
					from: "D-Coramed <notify@dcoramed.com>",
					to: [patient.email],
					subject,
					text: bodyText
				})
			});
			const body = await r.text();
			if (!r.ok) {
				await log({
					channel: "email",
					provider: "resend",
					recipient: patient.email,
					status: `error_${r.status}`,
					error: body.slice(0, 500)
				});
				results.push({
					channel: "email",
					status: `error_${r.status}`,
					error: body
				});
			} else {
				let id = null;
				try {
					id = JSON.parse(body)?.id ?? null;
				} catch {}
				await log({
					channel: "email",
					provider: "resend",
					recipient: patient.email,
					status: "sent",
					provider_message_id: id
				});
				results.push({
					channel: "email",
					status: "sent"
				});
				emailDelivered = true;
			}
		} catch (e) {
			await log({
				channel: "email",
				provider: "resend",
				recipient: patient.email,
				status: "exception",
				error: String(e?.message ?? e).slice(0, 500)
			});
			results.push({
				channel: "email",
				status: "exception",
				error: String(e?.message ?? e)
			});
		}
	}
	if (patient?.phone) {
		const lovableKey = processModule.env.LOVABLE_API_KEY;
		const twilioKey = processModule.env.TWILIO_API_KEY;
		const twilioFrom = processModule.env.TWILIO_FROM_NUMBER;
		if (!lovableKey || !twilioKey || !twilioFrom) {
			await log({
				channel: "sms",
				provider: "twilio",
				recipient: patient.phone,
				status: "skipped",
				error: "connector_not_linked"
			});
			results.push({
				channel: "sms",
				status: "skipped",
				error: "connector_not_linked"
			});
		} else try {
			const form = new URLSearchParams({
				To: patient.phone,
				From: twilioFrom,
				Body: bodyText.slice(0, 480)
			});
			const r = await fetch("https://connector-gateway.lovable.dev/twilio/Messages.json", {
				method: "POST",
				headers: {
					Authorization: `Bearer ${lovableKey}`,
					"X-Connection-Api-Key": twilioKey,
					"Content-Type": "application/x-www-form-urlencoded"
				},
				body: form
			});
			const body = await r.text();
			if (!r.ok) {
				await log({
					channel: "sms",
					provider: "twilio",
					recipient: patient.phone,
					status: `error_${r.status}`,
					error: body.slice(0, 500)
				});
				results.push({
					channel: "sms",
					status: `error_${r.status}`,
					error: body
				});
			} else {
				let sid = null;
				try {
					sid = JSON.parse(body)?.sid ?? null;
				} catch {}
				await log({
					channel: "sms",
					provider: "twilio",
					recipient: patient.phone,
					status: "sent",
					provider_message_id: sid
				});
				results.push({
					channel: "sms",
					status: "sent"
				});
			}
		} catch (e) {
			await log({
				channel: "sms",
				provider: "twilio",
				recipient: patient.phone,
				status: "exception",
				error: String(e?.message ?? e).slice(0, 500)
			});
			results.push({
				channel: "sms",
				status: "exception",
				error: String(e?.message ?? e)
			});
		}
	}
	if (!emailDelivered && patient?.phone) {
		const lovableKey = processModule.env.LOVABLE_API_KEY;
		const twilioKey = processModule.env.TWILIO_API_KEY;
		const waFrom = processModule.env.TWILIO_WHATSAPP_FROM;
		if (!lovableKey || !twilioKey || !waFrom) {
			await log({
				channel: "whatsapp",
				provider: "twilio",
				recipient: patient.phone,
				status: "skipped",
				error: "whatsapp_not_configured",
				is_fallback: true
			});
			results.push({
				channel: "whatsapp",
				status: "skipped",
				error: "whatsapp_not_configured"
			});
		} else try {
			const form = new URLSearchParams({
				To: `whatsapp:${patient.phone}`,
				From: waFrom.startsWith("whatsapp:") ? waFrom : `whatsapp:${waFrom}`,
				Body: bodyText.slice(0, 900)
			});
			const r = await fetch("https://connector-gateway.lovable.dev/twilio/Messages.json", {
				method: "POST",
				headers: {
					Authorization: `Bearer ${lovableKey}`,
					"X-Connection-Api-Key": twilioKey,
					"Content-Type": "application/x-www-form-urlencoded"
				},
				body: form
			});
			const body = await r.text();
			if (!r.ok) {
				await log({
					channel: "whatsapp",
					provider: "twilio",
					recipient: patient.phone,
					status: `error_${r.status}`,
					error: body.slice(0, 500),
					is_fallback: true
				});
				results.push({
					channel: "whatsapp",
					status: `error_${r.status}`,
					error: body
				});
			} else {
				let sid = null;
				try {
					sid = JSON.parse(body)?.sid ?? null;
				} catch {}
				await log({
					channel: "whatsapp",
					provider: "twilio",
					recipient: patient.phone,
					status: "sent",
					provider_message_id: sid,
					is_fallback: true
				});
				results.push({
					channel: "whatsapp",
					status: "sent"
				});
			}
		} catch (e) {
			await log({
				channel: "whatsapp",
				provider: "twilio",
				recipient: patient.phone,
				status: "exception",
				error: String(e?.message ?? e).slice(0, 500),
				is_fallback: true
			});
			results.push({
				channel: "whatsapp",
				status: "exception",
				error: String(e?.message ?? e)
			});
		}
	}
	return {
		ok: true,
		results,
		actor: context.userId
	};
});
//#endregion
export { sendBookingReminder_createServerFn_handler };
