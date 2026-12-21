import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DXJhUVBW.mjs";
import { c as stringType, o as objectType, r as enumType } from "../_libs/zod.mjs";
import { t as createServerRpc } from "./createServerRpc-B9Fjl2_y.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-order-sms.functions-Dp3RvocD.js
var WHAT = {
	lab: "a laboratory test",
	radiology: "a scan / imaging",
	prescription: "medication",
	injection: "an injection",
	oxygen: "oxygen therapy"
};
/** Doctor placed an order → text the patient a follow-up note. Caller must be able to read the encounter (RLS: hospital staff). */
var smsPatientAboutOrder_createServerFn_handler = createServerRpc({
	id: "2467431f289cdf5ae4bd385a836401a2eaaafc6c4774feb385122db89be5dc01",
	name: "smsPatientAboutOrder",
	filename: "src/lib/hospital-order-sms.functions.ts"
}, (opts) => smsPatientAboutOrder.__executeServer(opts));
var smsPatientAboutOrder = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	encounterId: stringType().uuid(),
	kind: enumType([
		"lab",
		"radiology",
		"prescription",
		"injection",
		"oxygen"
	]),
	detail: stringType().trim().max(160).optional()
}).parse(d)).handler(smsPatientAboutOrder_createServerFn_handler, async ({ data, context }) => {
	const { data: enc } = await context.supabase.from("hospital_encounters").select("hospital_id, hospital_patient_id").eq("id", data.encounterId).maybeSingle();
	if (!enc) return { sent: false };
	const { data: hosp } = await context.supabase.from("hospitals").select("owner_user_id").eq("id", enc.hospital_id).maybeSingle();
	if (hosp?.owner_user_id !== context.userId) {
		const { data: staff } = await context.supabase.from("hospital_staff").select("id").eq("hospital_id", enc.hospital_id).eq("user_id", context.userId).eq("is_active", true).maybeSingle();
		if (!staff) throw new Error("Forbidden");
	}
	const { supabaseAdmin } = await import("./client.server-Dm7Nay1I.mjs");
	const { sendSms } = await import("./sms.server-DKwLzXgB.mjs");
	const [{ data: p }, { data: h }] = await Promise.all([supabaseAdmin.from("hospital_patients").select("full_name, phone, user_id").eq("id", enc.hospital_patient_id).maybeSingle(), supabaseAdmin.from("hospitals").select("name").eq("id", enc.hospital_id).maybeSingle()]);
	if (!p?.phone) return { sent: false };
	const first = (p.full_name ?? "").split(" ")[0] || "there";
	const body = `${h?.name ?? "Your hospital"}: Hello ${first}, your doctor has requested ${WHAT[data.kind]}. Please proceed to the right desk to continue. Enquiries: +234 913 130 8414`;
	return { sent: await sendSms({
		to: p.phone,
		template: "hospital_order_followup",
		recipientUserId: p.user_id,
		body: body.slice(0, 600)
	}).catch(() => false) };
});
//#endregion
export { smsPatientAboutOrder_createServerFn_handler };
