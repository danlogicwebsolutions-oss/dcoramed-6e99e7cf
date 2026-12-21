import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DXJhUVBW.mjs";
import { c as stringType, o as objectType, r as enumType } from "../_libs/zod.mjs";
import { t as createServerRpc } from "./createServerRpc-B9Fjl2_y.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-staff.functions-5TUGYG0d.js
async function assertHospitalAdmin(supabase, userId, hospitalId) {
	const { data: rows } = await supabase.from("hospital_staff").select("id").eq("hospital_id", hospitalId).eq("user_id", userId).eq("job_role", "hospital_admin").eq("is_active", true).maybeSingle();
	if (rows) return;
	const { data: owned } = await supabase.from("hospitals").select("id").eq("id", hospitalId).eq("owner_user_id", userId).maybeSingle();
	if (owned) return;
	throw new Error("Only this hospital's administrator can manage staff.");
}
var JOB_ROLE_VALUES = Object.keys({
	hospital_admin: "Hospital administrator",
	receptionist: "Receptionist",
	nurse: "Nurse",
	doctor: "Doctor",
	lab_scientist: "Lab scientist",
	radiographer: "Radiographer",
	pharmacist: "Pharmacist",
	cashier: "Cashier / billing",
	records_officer: "Records officer",
	accountant: "Accountant",
	nhis_front_desk: "NHIS front desk officer",
	billing_officer: "Billing officer",
	nhis_billing_officer: "NHIS billing officer",
	it_staff: "IT Staff",
	hmo_officer: "HMO Officer"
});
var APP_ROLE_FOR_JOB = {
	hospital_admin: "hospital_admin",
	doctor: "doctor",
	nurse: "nurse",
	pharmacist: "pharmacy_admin",
	lab_scientist: "lab_admin",
	radiographer: "lab_admin",
	receptionist: "hospital_staff",
	cashier: "hospital_staff",
	records_officer: "hospital_staff",
	accountant: "hospital_staff",
	nhis_front_desk: "hospital_staff",
	billing_officer: "hospital_staff",
	nhis_billing_officer: "hospital_staff",
	it_staff: "hospital_staff",
	hmo_officer: "hospital_staff"
};
var WORKSTATION_FOR_JOB = {
	hospital_admin: "/hospital-admin",
	receptionist: "/hospital-reception",
	cashier: "/hospital-billing",
	records_officer: "/hospital-reception",
	accountant: "/hospital-accounts",
	nhis_front_desk: "/hospital-billing",
	billing_officer: "/hospital-billing",
	nhis_billing_officer: "/hospital-billing",
	hmo_officer: "/hospital-billing",
	it_staff: "/hospital-it",
	nurse: "/hospital-nurse-dashboard",
	doctor: "/hospital-doctor",
	lab_scientist: "/hospital-lab",
	radiographer: "/hospital-radiology",
	pharmacist: "/hospital-pharmacy"
};
function temporaryPassword() {
	const letters = "ABCDEFGHJKLMNPQRSTUVWXYZ";
	const lower = "abcdefghijkmnopqrstuvwxyz";
	const digits = "23456789";
	const pick = (set, n) => Array.from({ length: n }, () => set[Math.floor(Math.random() * set.length)]).join("");
	return `${pick(letters, 2)}${pick(lower, 5)}-${pick(digits, 4)}`;
}
async function getOrCreateDepartment(supabaseAdmin, hospitalId, requestedId) {
	try {
		if (requestedId && requestedId !== "none") {
			const { data } = await supabaseAdmin.from("hospital_departments").select("id, hospital_id, name").eq("id", requestedId).maybeSingle();
			if (data) return data;
		}
		const { data: existing } = await supabaseAdmin.from("hospital_departments").select("id, hospital_id, name").eq("hospital_id", hospitalId).limit(1).maybeSingle();
		if (existing) return existing;
		try {
			const { data: created, error } = await supabaseAdmin.from("hospital_departments").insert({
				hospital_id: hospitalId,
				name: "General",
				code: "GEN",
				is_active: true
			}).select("id, hospital_id, name").single();
			if (!error && created) return created;
		} catch {}
		try {
			const { data: minimal } = await supabaseAdmin.from("hospital_departments").insert({
				hospital_id: hospitalId,
				name: "General"
			}).select("id, hospital_id, name").single();
			if (minimal) return minimal;
		} catch {}
		const { data: retry } = await supabaseAdmin.from("hospital_departments").select("id, hospital_id, name").eq("hospital_id", hospitalId).limit(1).maybeSingle();
		return retry || null;
	} catch {
		return null;
	}
}
var createHospitalStaffAccount_createServerFn_handler = createServerRpc({
	id: "e09ff960ea42d1b86909872d462ad3b25fbd2635cac3e0a72a8e08efbebbb083",
	name: "createHospitalStaffAccount",
	filename: "src/lib/hospital-staff.functions.ts"
}, (opts) => createHospitalStaffAccount.__executeServer(opts));
var createHospitalStaffAccount = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => objectType({
	hospitalId: stringType().uuid(),
	email: stringType().email(),
	fullName: stringType().trim().min(2).max(120),
	phone: stringType().trim().min(1, "Phone number is required").max(30),
	jobRole: enumType(JOB_ROLE_VALUES),
	departmentId: stringType().uuid().optional().nullable()
}).parse(data)).handler(createHospitalStaffAccount_createServerFn_handler, async ({ data, context }) => {
	const { supabaseAdmin } = await import("./client.server-Dm7Nay1I.mjs");
	await assertHospitalAdmin(context.supabase, context.userId, data.hospitalId);
	const { data: hospital } = await supabaseAdmin.from("hospitals").select("id").eq("id", data.hospitalId).maybeSingle();
	if (!hospital) throw new Error("Hospital not found.");
	const department = await getOrCreateDepartment(supabaseAdmin, data.hospitalId, data.departmentId || void 0);
	const email = data.email.trim().toLowerCase();
	const appRole = APP_ROLE_FOR_JOB[data.jobRole] ?? "hospital_staff";
	const password = temporaryPassword();
	const { data: existingStaffRows } = await supabaseAdmin.from("hospital_staff").select("id, hospital_id").eq("email", email).limit(1);
	const existingStaff = existingStaffRows?.[0];
	if (existingStaff) throw new Error(existingStaff.hospital_id === data.hospitalId ? "This email is already a staff account here." : "This email belongs to another hospital.");
	const { data: createdUser, error: createErr } = await supabaseAdmin.auth.admin.createUser({
		email,
		password,
		email_confirm: true,
		user_metadata: {
			full_name: data.fullName.trim(),
			phone: data.phone?.trim() || null
		}
	});
	if (createErr) {
		if (/already|registered|exists/i.test(createErr.message)) throw new Error("This email is already used.");
		throw new Error(createErr.message);
	}
	const userId = createdUser.user?.id ?? null;
	if (!userId) throw new Error("Staff login could not be created.");
	await supabaseAdmin.from("profiles").upsert({
		id: userId,
		full_name: data.fullName.trim(),
		phone: data.phone?.trim() || null
	}, { onConflict: "id" });
	await supabaseAdmin.from("user_roles").upsert({
		user_id: userId,
		role: appRole
	}, { onConflict: "user_id,role" });
	const staffRow = {
		hospital_id: data.hospitalId,
		user_id: userId,
		department_id: department?.id || null,
		phone: data.phone,
		job_role: data.jobRole,
		full_name: data.fullName.trim(),
		email,
		is_active: true
	};
	const { error: staffErr } = await supabaseAdmin.from("hospital_staff").insert(staffRow);
	if (staffErr) throw new Error(staffErr.message);
	return {
		ok: true,
		created: true,
		email,
		password,
		appRole,
		workstation: WORKSTATION_FOR_JOB[data.jobRole] ?? "/hospital-admin-dashboard",
		departmentUsed: department?.name || "General"
	};
});
var resetHospitalStaffPassword_createServerFn_handler = createServerRpc({
	id: "99d64024252a19671252e466aa0487683b59a0aaca69dade293a2f5e010c24d2",
	name: "resetHospitalStaffPassword",
	filename: "src/lib/hospital-staff.functions.ts"
}, (opts) => resetHospitalStaffPassword.__executeServer(opts));
var resetHospitalStaffPassword = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => objectType({
	staffId: stringType().uuid(),
	password: stringType().min(12).max(128).optional()
}).parse(data)).handler(resetHospitalStaffPassword_createServerFn_handler, async ({ data, context }) => {
	const { supabaseAdmin } = await import("./client.server-Dm7Nay1I.mjs");
	const { data: staff } = await supabaseAdmin.from("hospital_staff").select("id, hospital_id, user_id, email, job_role").eq("id", data.staffId).maybeSingle();
	if (!staff) throw new Error("Staff not found.");
	await assertHospitalAdmin(context.supabase, context.userId, staff.hospital_id);
	if (!staff.user_id) throw new Error("Staff has no account yet.");
	const password = data.password ?? temporaryPassword();
	await supabaseAdmin.auth.admin.updateUserById(staff.user_id, { password });
	return {
		ok: true,
		email: staff.email,
		password,
		workstation: WORKSTATION_FOR_JOB[staff.job_role] ?? "/hospital-admin-dashboard"
	};
});
var changeHospitalStaffRole_createServerFn_handler = createServerRpc({
	id: "e069a402b2a1649940d30035934ba4a94035f1830df786fe5eb7de249aefb060",
	name: "changeHospitalStaffRole",
	filename: "src/lib/hospital-staff.functions.ts"
}, (opts) => changeHospitalStaffRole.__executeServer(opts));
var changeHospitalStaffRole = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => objectType({
	staffId: stringType().uuid(),
	jobRole: enumType(JOB_ROLE_VALUES),
	departmentId: stringType().uuid().nullable().optional()
}).parse(data)).handler(changeHospitalStaffRole_createServerFn_handler, async ({ data, context }) => {
	const { supabaseAdmin } = await import("./client.server-Dm7Nay1I.mjs");
	const { data: staff } = await supabaseAdmin.from("hospital_staff").select("id, hospital_id, user_id").eq("id", data.staffId).maybeSingle();
	if (!staff) throw new Error("Staff not found.");
	await assertHospitalAdmin(context.supabase, context.userId, staff.hospital_id);
	await supabaseAdmin.from("hospital_staff").update({
		job_role: data.jobRole,
		...data.departmentId !== void 0 ? { department_id: data.departmentId } : {}
	}).eq("id", staff.id);
	if (staff.user_id) await supabaseAdmin.from("user_roles").upsert({
		user_id: staff.user_id,
		role: APP_ROLE_FOR_JOB[data.jobRole] ?? "hospital_staff"
	}, { onConflict: "user_id,role" });
	return {
		ok: true,
		workstation: WORKSTATION_FOR_JOB[data.jobRole] ?? "/hospital-admin-dashboard"
	};
});
var addHospitalStaffRole_createServerFn_handler = createServerRpc({
	id: "74163664bc405dce606d5e20e5b9f640001a6baf7b9c4b3b0028a3e4f853a06c",
	name: "addHospitalStaffRole",
	filename: "src/lib/hospital-staff.functions.ts"
}, (opts) => addHospitalStaffRole.__executeServer(opts));
var addHospitalStaffRole = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => objectType({
	staffId: stringType().uuid(),
	jobRole: enumType(JOB_ROLE_VALUES)
}).parse(data)).handler(addHospitalStaffRole_createServerFn_handler, async ({ data, context }) => {
	const { supabaseAdmin } = await import("./client.server-Dm7Nay1I.mjs");
	const { data: staff } = await supabaseAdmin.from("hospital_staff").select("id, hospital_id, user_id, department_id, full_name, email").eq("id", data.staffId).maybeSingle();
	if (!staff) throw new Error("Staff not found.");
	await assertHospitalAdmin(context.supabase, context.userId, staff.hospital_id);
	await supabaseAdmin.from("hospital_staff").insert({
		hospital_id: staff.hospital_id,
		user_id: staff.user_id,
		department_id: staff.department_id,
		job_role: data.jobRole,
		full_name: staff.full_name,
		email: staff.email,
		is_active: true
	});
	if (staff.user_id) await supabaseAdmin.from("user_roles").upsert({
		user_id: staff.user_id,
		role: APP_ROLE_FOR_JOB[data.jobRole] ?? "hospital_staff"
	}, { onConflict: "user_id,role" });
	return {
		ok: true,
		workstation: WORKSTATION_FOR_JOB[data.jobRole] ?? "/hospital-admin-dashboard"
	};
});
var removeHospitalStaffRole_createServerFn_handler = createServerRpc({
	id: "b54b5efbad66fe96e7bd2839a66fe6e9eb59cdeff7550e5f60db6c962beacf01",
	name: "removeHospitalStaffRole",
	filename: "src/lib/hospital-staff.functions.ts"
}, (opts) => removeHospitalStaffRole.__executeServer(opts));
var removeHospitalStaffRole = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => objectType({ staffId: stringType().uuid() }).parse(data)).handler(removeHospitalStaffRole_createServerFn_handler, async ({ data, context }) => {
	const { supabaseAdmin } = await import("./client.server-Dm7Nay1I.mjs");
	const { data: staff } = await supabaseAdmin.from("hospital_staff").select("id, hospital_id").eq("id", data.staffId).maybeSingle();
	if (!staff) throw new Error("Staff not found.");
	await assertHospitalAdmin(context.supabase, context.userId, staff.hospital_id);
	await supabaseAdmin.from("hospital_staff").delete().eq("id", staff.id);
	return { ok: true };
});
//#endregion
export { addHospitalStaffRole_createServerFn_handler, changeHospitalStaffRole_createServerFn_handler, createHospitalStaffAccount_createServerFn_handler, removeHospitalStaffRole_createServerFn_handler, resetHospitalStaffPassword_createServerFn_handler };
