import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { n as requireSupabaseAuth } from "./auth-middleware-0kJJPO4s.mjs";
import { t as createSsrRpc } from "./createSsrRpc-ibRs72SG.mjs";
import { c as stringType, o as objectType } from "../_libs/zod.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/family.functions-C956Qb1l.js
createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	hospitalId: stringType().uuid(),
	familyName: stringType().trim().min(1).max(120),
	primaryPhone: stringType().trim().min(10).max(20),
	primaryPatientName: stringType().trim().min(1).max(120)
}).parse(d)).handler(createSsrRpc("d3c3dc2384969340a67779aa3d932c909bdf94e43bc11661a650f4ff537176c5"));
var addFamilyMember = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	familyId: stringType().uuid(),
	fullName: stringType().trim().min(1).max(120),
	phone: stringType().trim().max(20).optional(),
	relationship: stringType().trim().min(1).max(40)
}).parse(d)).handler(createSsrRpc("4cbc166dd487b8c4fa214fb8b4283f7f35918c2cd51377d29fd1d148f72609f8"));
var getFamilyDetails = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ familyId: stringType().uuid() }).parse(d)).handler(createSsrRpc("81c7e15a57133473fa276372b06ff82eb5e26a4594a09f9506f41f3afadee14c"));
/** Retired: phone-number logins were guessable. Families now sign in with a normal patient account. */
var patientPhoneLogin = createServerFn({ method: "POST" }).inputValidator((d) => objectType({
	hospitalId: stringType(),
	phone: stringType(),
	password: stringType()
}).parse(d)).handler(createSsrRpc("5ef03d37d3c82e666974402127978805bae05336a6023d0499a21549f0c43210"));
//#endregion
export { getFamilyDetails as n, patientPhoneLogin as r, addFamilyMember as t };
