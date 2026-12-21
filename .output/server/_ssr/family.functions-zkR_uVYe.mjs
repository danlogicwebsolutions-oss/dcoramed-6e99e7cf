import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DXJhUVBW.mjs";
import { c as stringType, o as objectType } from "../_libs/zod.mjs";
import { t as createServerRpc } from "./createServerRpc-B9Fjl2_y.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/family.functions-zkR_uVYe.js
/**
* Family accounts are managed by hospital staff only. The old public
* "phone + last 6 digits" login has been retired because anyone who knew a
* patient's phone number could open their family record.
*/
async function assertHospitalStaff(supabase, hospitalId, userId) {
	const { data: hospital } = await supabase.from("hospitals").select("id, owner_user_id").eq("id", hospitalId).maybeSingle();
	if (!hospital) throw new Error("Hospital not found.");
	if (hospital.owner_user_id === userId) return;
	const { data: staff } = await supabase.from("hospital_staff").select("id").eq("hospital_id", hospitalId).eq("user_id", userId).eq("is_active", true).maybeSingle();
	if (!staff) throw new Error("You are not on this hospital's staff list.");
}
async function familyHospital(familyId) {
	const { supabaseAdmin } = await import("./client.server-Dm7Nay1I.mjs");
	const { data: fam } = await supabaseAdmin.from("hospital_families").select("id, hospital_id, family_name, family_code").eq("id", familyId).maybeSingle();
	if (!fam) throw new Error("Family not found");
	return fam;
}
var createFamilyAccount_createServerFn_handler = createServerRpc({
	id: "d3c3dc2384969340a67779aa3d932c909bdf94e43bc11661a650f4ff537176c5",
	name: "createFamilyAccount",
	filename: "src/lib/family.functions.ts"
}, (opts) => createFamilyAccount.__executeServer(opts));
var createFamilyAccount = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	hospitalId: stringType().uuid(),
	familyName: stringType().trim().min(1).max(120),
	primaryPhone: stringType().trim().min(10).max(20),
	primaryPatientName: stringType().trim().min(1).max(120)
}).parse(d)).handler(createFamilyAccount_createServerFn_handler, async ({ data, context }) => {
	await assertHospitalStaff(context.supabase, data.hospitalId, context.userId);
	const { supabaseAdmin: admin } = await import("./client.server-Dm7Nay1I.mjs");
	const phone = data.primaryPhone.replace(/\D/g, "");
	if (phone.length < 10) throw new Error("Invalid phone");
	const { data: ex } = await admin.from("hospital_families").select("id").eq("hospital_id", data.hospitalId).eq("primary_phone", phone).maybeSingle();
	if (ex) throw new Error("Family exists");
	let pid;
	const { data: pat } = await admin.from("hospital_patients").select("id").eq("hospital_id", data.hospitalId).eq("phone", phone).maybeSingle();
	if (pat) pid = pat.id;
	else {
		const { data: np, error } = await admin.from("hospital_patients").insert({
			hospital_id: data.hospitalId,
			full_name: data.primaryPatientName,
			phone,
			mrn: ""
		}).select("id").single();
		if (error || !np) throw new Error(error?.message ?? "Could not create patient");
		pid = np.id;
	}
	const { data: fam, error: fe } = await admin.from("hospital_families").insert({
		hospital_id: data.hospitalId,
		family_name: data.familyName,
		primary_phone: phone
	}).select("*").single();
	if (fe || !fam) throw new Error(fe?.message ?? "Could not create family");
	await admin.from("hospital_family_members").insert({
		family_id: fam.id,
		patient_id: pid,
		relationship: "self",
		is_primary: true
	});
	await admin.from("hospital_patients").update({ family_id: fam.id }).eq("id", pid);
	return {
		family: fam,
		patientId: pid
	};
});
var addFamilyMember_createServerFn_handler = createServerRpc({
	id: "4cbc166dd487b8c4fa214fb8b4283f7f35918c2cd51377d29fd1d148f72609f8",
	name: "addFamilyMember",
	filename: "src/lib/family.functions.ts"
}, (opts) => addFamilyMember.__executeServer(opts));
var addFamilyMember = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	familyId: stringType().uuid(),
	fullName: stringType().trim().min(1).max(120),
	phone: stringType().trim().max(20).optional(),
	relationship: stringType().trim().min(1).max(40)
}).parse(d)).handler(addFamilyMember_createServerFn_handler, async ({ data, context }) => {
	const fam = await familyHospital(data.familyId);
	await assertHospitalStaff(context.supabase, fam.hospital_id, context.userId);
	const { supabaseAdmin: admin } = await import("./client.server-Dm7Nay1I.mjs");
	const { data: pat, error } = await admin.from("hospital_patients").insert({
		hospital_id: fam.hospital_id,
		full_name: data.fullName,
		phone: data.phone?.replace(/\D/g, "") || null,
		family_id: data.familyId
	}).select("id").single();
	if (error || !pat) throw new Error(error?.message ?? "Could not add member");
	const patientId = pat.id;
	await admin.from("hospital_family_members").insert({
		family_id: data.familyId,
		patient_id: patientId,
		relationship: data.relationship
	});
	return { patientId };
});
var getFamilyDetails_createServerFn_handler = createServerRpc({
	id: "81c7e15a57133473fa276372b06ff82eb5e26a4594a09f9506f41f3afadee14c",
	name: "getFamilyDetails",
	filename: "src/lib/family.functions.ts"
}, (opts) => getFamilyDetails.__executeServer(opts));
var getFamilyDetails = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ familyId: stringType().uuid() }).parse(d)).handler(getFamilyDetails_createServerFn_handler, async ({ data, context }) => {
	const fam = await familyHospital(data.familyId);
	await assertHospitalStaff(context.supabase, fam.hospital_id, context.userId);
	const { supabaseAdmin: admin } = await import("./client.server-Dm7Nay1I.mjs");
	const { data: patients } = await admin.from("hospital_patients").select("id, full_name, phone").eq("family_id", fam.id).eq("hospital_id", fam.hospital_id);
	return {
		family: fam,
		patients: patients ?? []
	};
});
var patientPhoneLogin_createServerFn_handler = createServerRpc({
	id: "5ef03d37d3c82e666974402127978805bae05336a6023d0499a21549f0c43210",
	name: "patientPhoneLogin",
	filename: "src/lib/family.functions.ts"
}, (opts) => patientPhoneLogin.__executeServer(opts));
var patientPhoneLogin = createServerFn({ method: "POST" }).inputValidator((d) => objectType({
	hospitalId: stringType(),
	phone: stringType(),
	password: stringType()
}).parse(d)).handler(patientPhoneLogin_createServerFn_handler, async () => {
	throw new Error("Family phone login has been retired. Please sign in with your patient account or ask hospital reception for help.");
});
//#endregion
export { addFamilyMember_createServerFn_handler, createFamilyAccount_createServerFn_handler, getFamilyDetails_createServerFn_handler, patientPhoneLogin_createServerFn_handler };
