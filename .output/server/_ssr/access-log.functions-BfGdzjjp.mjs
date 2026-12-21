import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DXJhUVBW.mjs";
import { t as createSsrRpc } from "./createSsrRpc-hw3ZfnqM.mjs";
import { a as numberType, c as stringType, o as objectType, r as enumType } from "../_libs/zod.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/access-log.functions-BfGdzjjp.js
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
var logMedicalAccess = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => logSchema.parse(d)).handler(createSsrRpc("2e0e0d4411f5705463fa6532fb8e48054af553efd8a1bd31c53490ae49ba5fa5"));
var listSchema = objectType({ limit: numberType().int().min(1).max(500).default(100) });
/** Patients see who opened their file; admins see the whole platform trail. */
var listMedicalAccess = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => listSchema.parse(d ?? {})).handler(createSsrRpc("02303c16261a7f0d3732777009e73a2421b79d7e6a2632266064d398c401528f"));
//#endregion
export { logMedicalAccess as n, listMedicalAccess as t };
