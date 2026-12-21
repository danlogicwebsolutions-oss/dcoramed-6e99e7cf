import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DXJhUVBW.mjs";
import { c as stringType, o as objectType } from "../_libs/zod.mjs";
import { t as createServerRpc } from "./createServerRpc-B9Fjl2_y.mjs";
import processModule from "node:process";
//#region node_modules/.nitro/vite/services/ssr/assets/patient-account.functions-9ABlcO_P.js
/**
* Creates a patient login for someone registered at a hospital reception and
* sends the credentials by SMS and email. Caller must be able to read the
* hospital_patients row through RLS (i.e. staff of that hospital).
*/
var createPatientLogin_createServerFn_handler = createServerRpc({
	id: "2973a5e7c175854fda09652db360042880d0b342bbd2156805fb01e87c5a2564",
	name: "createPatientLogin",
	filename: "src/lib/patient-account.functions.ts"
}, (opts) => createPatientLogin.__executeServer(opts));
var createPatientLogin = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ hospitalPatientId: stringType().uuid() }).parse(d)).handler(createPatientLogin_createServerFn_handler, async ({ data, context }) => {
	const { data: patient } = await context.supabase.from("hospital_patients").select("id, hospital_id, full_name, email, phone, mrn, user_id").eq("id", data.hospitalPatientId).maybeSingle();
	if (!patient) throw new Error("Patient not found or you are not staff at this hospital.");
	if (patient.user_id) return {
		ok: true,
		created: false,
		emailed: false,
		texted: false,
		reason: "already_has_account"
	};
	const { normalizePhone, sendSms } = await import("./sms.server-DKwLzXgB.mjs");
	const phone = normalizePhone(patient.phone);
	const email = patient.email?.trim().toLowerCase() || null;
	if (!email && !phone) return {
		ok: false,
		created: false,
		emailed: false,
		texted: false,
		reason: "no_contact"
	};
	const { supabaseAdmin } = await import("./client.server-Dm7Nay1I.mjs");
	const { data: hospital } = await supabaseAdmin.from("hospitals").select("name").eq("id", patient.hospital_id).maybeSingle();
	const hospitalName = hospital?.name ?? "your hospital";
	const parts = patient.full_name.trim().split(/\s+/);
	const last = (parts[parts.length - 1] || "Patient").replace(/[^A-Za-z]/g, "") || "Patient";
	const lastName = last[0].toUpperCase() + last.slice(1).toLowerCase();
	const last4 = (phone ?? "").replace(/\D/g, "").slice(-4) || "0000";
	const rnd = /* @__PURE__ */ new Uint32Array(1);
	crypto.getRandomValues(rnd);
	const password = `${lastName}${last4}-${String(rnd[0] % 1e4).padStart(4, "0")}`;
	const { data: created, error } = await supabaseAdmin.auth.admin.createUser({
		...email ? {
			email,
			email_confirm: true
		} : {},
		...phone ? {
			phone,
			phone_confirm: true
		} : {},
		password,
		user_metadata: {
			full_name: patient.full_name,
			phone: patient.phone
		}
	});
	if (error || !created.user) {
		if (/already|registered|exists/i.test(error?.message ?? "")) return {
			ok: false,
			created: false,
			emailed: false,
			texted: false,
			reason: "login_already_in_use"
		};
		throw new Error(error?.message ?? "Could not create account");
	}
	const uid = created.user.id;
	await supabaseAdmin.from("hospital_patients").update({ user_id: uid }).eq("id", patient.id);
	const site = (processModule.env["PUBLIC_SITE_URL"] || "https://dcoramed.com").replace(/\/$/, "");
	const loginId = email ?? phone;
	const texted = phone ? await sendSms({
		to: phone,
		template: "patient_welcome",
		recipientUserId: uid,
		body: `Welcome to D-CORAMED! Your account for ${hospitalName} is ready. Login: ${loginId} | Password: ${password} | Book online at: ${site}/auth`
	}).catch(() => false) : false;
	let emailed = false;
	if (email) {
		const { sendServerEmail } = await import("./enqueue.server-BFh9tVHN.mjs");
		emailed = (await sendServerEmail({
			templateName: "patient-welcome",
			recipientEmail: email,
			idempotencyKey: `patient-welcome:${uid}`,
			category: "account_security",
			recipientUserId: uid,
			templateData: {
				fullName: patient.full_name,
				hospitalName,
				fileNumber: patient.mrn,
				loginId,
				tempPassword: password,
				loginUrl: `${site}/auth`,
				bookUrl: `${site}/booking`
			}
		}).catch(() => ({ ok: false }))).ok;
	}
	return {
		ok: true,
		created: true,
		emailed,
		texted,
		reason: null
	};
});
//#endregion
export { createPatientLogin_createServerFn_handler };
