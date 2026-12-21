import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DXJhUVBW.mjs";
import { t as createSsrRpc } from "./createSsrRpc-hw3ZfnqM.mjs";
import { c as stringType, o as objectType } from "../_libs/zod.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-online-consultations.functions-BMtvX5YU.js
var getHospitalOnlineConsultations = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => objectType({ hospitalId: stringType().uuid() }).parse(input)).handler(createSsrRpc("f0157679cfea5d12fde5d5e2ae1a5322d53e9b7e79b4b6d95a19a25a0fe82c74"));
var completeOnlineConsultation = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => objectType({ bookingId: stringType().uuid() }).parse(input)).handler(createSsrRpc("356db7803e1200b846a3fdc5ef0eaad002b8668d545776277fe98db090d84776"));
var checkOnlinePatientHmoCoverage = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => objectType({
	hospitalId: stringType().uuid(),
	bookingId: stringType().uuid(),
	serviceName: stringType().min(1)
}).parse(input)).handler(createSsrRpc("6d0af838860a1a2c7dc3f531145bfd4e4bc49b8ae78ccb525169c8d9db164d18"));
var raiseOnlineUnavailableService = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => objectType({
	hospitalId: stringType().uuid(),
	bookingId: stringType().uuid(),
	serviceName: stringType().min(2),
	category: stringType().default("CONSULTATION"),
	reason: stringType().default("")
}).parse(input)).handler(createSsrRpc("29eefabd7ecd3da2e368e8796cd986b2401d6891227f834940a7b1edd58b7e8c"));
//#endregion
export { raiseOnlineUnavailableService as i, completeOnlineConsultation as n, getHospitalOnlineConsultations as r, checkOnlinePatientHmoCoverage as t };
