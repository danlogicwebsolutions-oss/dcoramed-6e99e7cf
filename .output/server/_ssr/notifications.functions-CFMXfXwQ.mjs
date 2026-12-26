import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { n as requireSupabaseAuth } from "./auth-middleware-0kJJPO4s.mjs";
import { t as createSsrRpc } from "./createSsrRpc-ibRs72SG.mjs";
import { c as stringType, o as objectType, r as enumType } from "../_libs/zod.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/notifications.functions-CFMXfXwQ.js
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
var sendBookingReminder = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => schema.parse(data)).handler(createSsrRpc("00e5e4a27b7db80093de47f5790ea84c37843345dcb28fa69444ef8abfa276cd"));
//#endregion
export { sendBookingReminder as t };
