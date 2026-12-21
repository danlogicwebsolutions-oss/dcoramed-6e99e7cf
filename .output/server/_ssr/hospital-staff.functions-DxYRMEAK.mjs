import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DXJhUVBW.mjs";
import { t as createSsrRpc } from "./createSsrRpc-hw3ZfnqM.mjs";
import { c as stringType, o as objectType, r as enumType } from "../_libs/zod.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-staff.functions-DxYRMEAK.js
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
var createHospitalStaffAccount = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => objectType({
	hospitalId: stringType().uuid(),
	email: stringType().email(),
	fullName: stringType().trim().min(2).max(120),
	phone: stringType().trim().min(1, "Phone number is required").max(30),
	jobRole: enumType(JOB_ROLE_VALUES),
	departmentId: stringType().uuid().optional().nullable()
}).parse(data)).handler(createSsrRpc("e09ff960ea42d1b86909872d462ad3b25fbd2635cac3e0a72a8e08efbebbb083"));
var resetHospitalStaffPassword = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => objectType({
	staffId: stringType().uuid(),
	password: stringType().min(12).max(128).optional()
}).parse(data)).handler(createSsrRpc("99d64024252a19671252e466aa0487683b59a0aaca69dade293a2f5e010c24d2"));
createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => objectType({
	staffId: stringType().uuid(),
	jobRole: enumType(JOB_ROLE_VALUES),
	departmentId: stringType().uuid().nullable().optional()
}).parse(data)).handler(createSsrRpc("e069a402b2a1649940d30035934ba4a94035f1830df786fe5eb7de249aefb060"));
createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => objectType({
	staffId: stringType().uuid(),
	jobRole: enumType(JOB_ROLE_VALUES)
}).parse(data)).handler(createSsrRpc("74163664bc405dce606d5e20e5b9f640001a6baf7b9c4b3b0028a3e4f853a06c"));
createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => objectType({ staffId: stringType().uuid() }).parse(data)).handler(createSsrRpc("b54b5efbad66fe96e7bd2839a66fe6e9eb59cdeff7550e5f60db6c962beacf01"));
//#endregion
export { createHospitalStaffAccount as n, resetHospitalStaffPassword as r, WORKSTATION_FOR_JOB as t };
