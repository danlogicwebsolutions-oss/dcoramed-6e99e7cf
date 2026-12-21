import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DXJhUVBW.mjs";
import { c as stringType, n as booleanType, o as objectType } from "../_libs/zod.mjs";
import { t as createServerRpc } from "./createServerRpc-B9Fjl2_y.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-broadcast.functions-CTT40xWz.js
/**
* Hospital admin → message every registered patient by SMS, email and in-app notification.
* Authority is proven by inserting the announcement as the caller (RLS: hospital admin only).
*/
var broadcastToPatients_createServerFn_handler = createServerRpc({
	id: "42825b67886e6749c9f979034ec412bd69f14846124bf32dde397c350fb1a5ae",
	name: "broadcastToPatients",
	filename: "src/lib/hospital-broadcast.functions.ts"
}, (opts) => broadcastToPatients.__executeServer(opts));
var broadcastToPatients = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	hospitalId: stringType().uuid(),
	title: stringType().trim().min(2).max(120),
	message: stringType().trim().min(2).max(480),
	channels: objectType({
		sms: booleanType(),
		email: booleanType(),
		inApp: booleanType()
	})
}).parse(d)).handler(broadcastToPatients_createServerFn_handler, async ({ data, context }) => {
	const { data: hospRow } = await context.supabase.from("hospitals").select("owner_user_id").eq("id", data.hospitalId).maybeSingle();
	if (!hospRow) throw new Error("Hospital not found.");
	if (hospRow.owner_user_id !== context.userId) {
		const { data: adm } = await context.supabase.from("hospital_staff").select("id").eq("hospital_id", data.hospitalId).eq("user_id", context.userId).eq("job_role", "hospital_admin").eq("is_active", true).maybeSingle();
		if (!adm) throw new Error("Only the hospital admin can send messages to all patients.");
	}
	const LINKISH = /(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|ng|net|org|io|co|xyz|link|ly)\b|@)/iu;
	if (LINKISH.test(data.title) || LINKISH.test(data.message)) throw new Error("Patient broadcasts cannot contain links or email addresses.");
	const { supabaseAdmin: adminForAnn } = await import("./client.server-Dm7Nay1I.mjs");
	const { data: ann, error } = await adminForAnn.from("hospital_announcements").insert({
		hospital_id: data.hospitalId,
		message: `${data.title}: ${data.message}`,
		kind: "update",
		audience: "all",
		created_by: context.userId,
		starts_at: (/* @__PURE__ */ new Date()).toISOString(),
		ends_at: new Date(Date.now() + 7 * 864e5).toISOString()
	}).select("id").single();
	if (error || !ann) throw new Error("Could not create announcement: " + (error?.message || "unknown"));
	const { supabaseAdmin } = await import("./client.server-Dm7Nay1I.mjs");
	const { sendSms } = await import("./sms.server-DKwLzXgB.mjs");
	const { sendServerEmail } = await import("./enqueue.server-BFh9tVHN.mjs");
	const { data: hosp } = await supabaseAdmin.from("hospitals").select("name").eq("id", data.hospitalId).maybeSingle();
	const hospitalName = hosp?.name ?? "Your hospital";
	const { data: patients } = await supabaseAdmin.from("hospital_patients").select("id, full_name, phone, email, user_id").eq("hospital_id", data.hospitalId).limit(5e3);
	let texted = 0, emailed = 0, notified = 0;
	const smsErrors = [];
	const emailErrors = [];
	const list = patients ?? [];
	const skippedNoUserId = list.filter((x) => !x.user_id).length;
	const skippedNoPhone = list.filter((x) => !x.phone).length;
	const skippedNoEmail = list.filter((x) => !x.email).length;
	for (let i = 0; i < list.length; i += 20) await Promise.all(list.slice(i, i + 20).map(async (p) => {
		if (data.channels.sms && p.phone) try {
			if (await sendSms({
				to: p.phone,
				template: "hospital_broadcast",
				recipientUserId: p.user_id,
				body: `${hospitalName}: ${data.title}. ${data.message}`.slice(0, 600)
			})) texted++;
			else smsErrors.push(String(p.phone).slice(-4));
		} catch (e) {
			smsErrors.push(e?.message || "sms failed");
		}
		if (data.channels.email && p.email) try {
			if ((await sendServerEmail({
				templateName: "hospital-broadcast",
				recipientEmail: p.email,
				idempotencyKey: `hospital-broadcast:${ann.id}:${p.id}`,
				category: "platform_announcements",
				recipientUserId: p.user_id,
				templateData: {
					hospitalName,
					title: data.title,
					message: data.message,
					fullName: p.full_name
				}
			})).ok) emailed++;
			else emailErrors.push("email failed");
		} catch (e) {
			emailErrors.push(e?.message || "email failed");
		}
	}));
	if (data.channels.inApp) {
		const rows = list.filter((p) => p.user_id).map((p) => ({
			user_id: p.user_id,
			kind: "hospital_broadcast",
			title: `${hospitalName}: ${data.title}`,
			body: data.message
		}));
		for (let i = 0; i < rows.length; i += 500) {
			const { error: e } = await supabaseAdmin.from("notifications").insert(rows.slice(i, i + 500));
			if (!e) notified += rows.slice(i, i + 500).length;
		}
	}
	if (data.channels.inApp) {
		const rows = list.filter((p) => p.user_id).map((p) => ({
			user_id: p.user_id,
			kind: "hospital_broadcast",
			title: `${hospitalName}: ${data.title}`,
			body: data.message
		}));
		for (let i = 0; i < rows.length; i += 500) {
			const { error: e } = await supabaseAdmin.from("notifications").insert(rows.slice(i, i + 500));
			if (!e) notified += rows.slice(i, i + 500).length;
			else console.error("broadcast in-app error", e.message);
		}
	}
	return {
		total: list.length,
		texted,
		emailed,
		notified,
		skippedNoUserId,
		skippedNoPhone,
		skippedNoEmail,
		smsErrors: smsErrors.slice(0, 3),
		emailErrors: emailErrors.slice(0, 3)
	};
});
//#endregion
export { broadcastToPatients_createServerFn_handler };
