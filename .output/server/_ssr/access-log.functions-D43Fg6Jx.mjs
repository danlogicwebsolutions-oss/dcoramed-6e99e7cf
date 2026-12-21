import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DXJhUVBW.mjs";
import { a as numberType, c as stringType, o as objectType, r as enumType } from "../_libs/zod.mjs";
import { t as createServerRpc } from "./createServerRpc-B9Fjl2_y.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/access-log.functions-D43Fg6Jx.js
var logSchema = objectType({
	resource: enumType([
		"medical_records",
		"prescriptions",
		"lab_orders",
		"consultation_notes",
		"consult_chat",
		"records_export",
		"patient_profile",
		"hospital_chart"
	]),
	resourceId: stringType().uuid().optional(),
	patientUserId: stringType().uuid().optional(),
	patientId: stringType().uuid().optional(),
	/** Hospital record (MRN) whose chart was opened, when it is a hospital view. */
	hospitalPatientId: stringType().uuid().optional(),
	bookingId: stringType().uuid().optional(),
	purpose: stringType().max(300).optional()
});
/**
* Append-only medical-history access log (NDPA 2023 accountability).
* Every read of another person's clinical data — and every export of your own —
* lands here. Rows are insert-only: no UPDATE/DELETE policy or grant exists.
*/
var logMedicalAccess_createServerFn_handler = createServerRpc({
	id: "2e0e0d4411f5705463fa6532fb8e48054af553efd8a1bd31c53490ae49ba5fa5",
	name: "logMedicalAccess",
	filename: "src/lib/access-log.functions.ts"
}, (opts) => logMedicalAccess.__executeServer(opts));
var logMedicalAccess = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => logSchema.parse(d)).handler(logMedicalAccess_createServerFn_handler, async ({ data, context }) => {
	const { supabaseAdmin } = await import("./client.server-Dm7Nay1I.mjs");
	const { data: roleRow } = await supabaseAdmin.from("user_roles").select("role").eq("user_id", context.userId).limit(1).maybeSingle();
	let patientUserId = data.patientUserId ?? null;
	let patientId = data.patientId ?? null;
	if (!patientUserId && patientId) {
		const { data: p } = await supabaseAdmin.from("patients").select("user_id").eq("id", patientId).maybeSingle();
		patientUserId = p?.user_id ?? null;
	}
	if (data.hospitalPatientId) {
		const { data: hp } = await supabaseAdmin.from("hospital_patients").select("user_id, platform_patient_id").eq("id", data.hospitalPatientId).maybeSingle();
		patientUserId = patientUserId ?? hp?.user_id ?? null;
		patientId = patientId ?? hp?.platform_patient_id ?? null;
	}
	if (!patientUserId && !patientId && !data.hospitalPatientId) patientUserId = context.userId;
	if (!(patientUserId === context.userId)) {
		let authorised = roleRow?.role === "platform_admin";
		if (!authorised && patientId) {
			const { data: prov } = await supabaseAdmin.from("providers").select("id").eq("user_id", context.userId);
			const provIds = (prov ?? []).map((p) => p.id);
			if (provIds.length) {
				const { data: bk } = await supabaseAdmin.from("bookings").select("id").eq("patient_id", patientId).or(`provider_id.in.(${provIds.join(",")}),nurse_provider_id.in.(${provIds.join(",")})`).limit(1);
				authorised = !!bk?.length;
			}
		}
		if (!authorised && data.hospitalPatientId) {
			const { data: hp } = await supabaseAdmin.from("hospital_patients").select("hospital_id").eq("id", data.hospitalPatientId).maybeSingle();
			if (hp?.hospital_id) {
				const { data: staff } = await supabaseAdmin.from("hospital_staff").select("id").eq("hospital_id", hp.hospital_id).eq("user_id", context.userId).limit(1);
				const { data: hosp } = await supabaseAdmin.from("hospitals").select("id").eq("id", hp.hospital_id).eq("owner_user_id", context.userId).maybeSingle();
				authorised = !!staff?.length || !!hosp;
			}
		}
		if (!authorised) throw new Error("You are not authorised to record access for this patient.");
	}
	await supabaseAdmin.from("medical_access_logs").insert({
		patient_user_id: patientUserId,
		patient_id: patientId,
		accessor_user_id: context.userId,
		accessor_role: roleRow?.role ?? null,
		resource: data.resource,
		resource_id: data.resourceId ?? null,
		booking_id: data.bookingId ?? null,
		purpose: data.purpose ?? null
	});
	return { ok: true };
});
var listSchema = objectType({ limit: numberType().int().min(1).max(500).default(100) });
/** Patients see who opened their file; admins see the whole platform trail. */
var listMedicalAccess_createServerFn_handler = createServerRpc({
	id: "02303c16261a7f0d3732777009e73a2421b79d7e6a2632266064d398c401528f",
	name: "listMedicalAccess",
	filename: "src/lib/access-log.functions.ts"
}, (opts) => listMedicalAccess.__executeServer(opts));
var listMedicalAccess = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => listSchema.parse(d ?? {})).handler(listMedicalAccess_createServerFn_handler, async ({ data, context }) => {
	const { data: rows, error } = await context.supabase.from("medical_access_logs").select("id, resource, resource_id, accessor_role, accessor_user_id, patient_user_id, booking_id, purpose, created_at").order("created_at", { ascending: false }).limit(data.limit);
	if (error) throw new Error(error.message);
	return rows ?? [];
});
//#endregion
export { listMedicalAccess_createServerFn_handler, logMedicalAccess_createServerFn_handler };
