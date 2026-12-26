import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { n as requireSupabaseAuth } from "./auth-middleware-0kJJPO4s.mjs";
import { t as createSsrRpc } from "./createSsrRpc-ibRs72SG.mjs";
import { c as stringType, o as objectType, r as enumType } from "../_libs/zod.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-invite.functions-DO5zLLCr.js
/**
* Accepts a hospital staff invitation for the signed-in user.
* The invite email must match the account email, and the invite must still be
* pending and unexpired. Staff rows are written with the service role because
* only hospital administrators may insert into hospital_staff directly.
*/
var acceptHospitalInvite = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => objectType({ token: stringType().min(10) }).parse(data)).handler(createSsrRpc("bf77f11af730a38890ae36b726ec960ab6c79b04e9993ff60b0c346b4d7c38a0"));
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
	nhis_billing_officer: "NHIS billing officer"
});
/** Confirms the signed-in user administers this hospital. Throws otherwise. */
/**
* Creates a staff invitation and emails the one-time join link to the invitee.
* The invite row is the source of truth; the email is best-effort so a mail
* outage never loses the invitation (the admin can copy the link instead).
*/
var sendHospitalInvite = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => objectType({
	hospitalId: stringType().uuid(),
	email: stringType().email(),
	fullName: stringType().trim().max(120).optional(),
	jobRole: enumType(JOB_ROLE_VALUES),
	departmentId: stringType().uuid().nullable().optional()
}).parse(data)).handler(createSsrRpc("c4276074418a9d80e75de480bd06b0a17cbebb9141dcebb99b9f51b509c5f4fb"));
/** Minimum gap between two invitation emails to the same invite. */
/** Total invitation emails allowed per invite (first send included). */
/** Re-sends the invitation email for a pending invite, at a limited pace. */
var resendHospitalInvite = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => objectType({ inviteId: stringType().uuid() }).parse(data)).handler(createSsrRpc("dd11d5bcf24a9e195443d4a9885a0be1b9171a81767bacc9b55636780be41b1b"));
//#endregion
export { resendHospitalInvite as n, sendHospitalInvite as r, acceptHospitalInvite as t };
