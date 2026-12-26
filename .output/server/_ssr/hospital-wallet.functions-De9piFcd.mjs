import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { n as requireSupabaseAuth } from "./auth-middleware-0kJJPO4s.mjs";
import { t as createSsrRpc } from "./createSsrRpc-ibRs72SG.mjs";
import { a as numberType, c as stringType, o as objectType } from "../_libs/zod.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-wallet.functions-De9piFcd.js
var getHospitalWallet = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => objectType({ hospitalId: stringType().uuid() }).parse(data)).handler(createSsrRpc("e4608b7a63f6cf5e6551a295fbf2d1f5fe9e29f3e5bed05d8d0d52f76e7224be"));
var saveHospitalBankAccount = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => objectType({
	hospitalId: stringType().uuid(),
	bank_code: stringType().trim().min(2).max(10),
	bank_name: stringType().trim().max(120).optional(),
	account_number: stringType().trim().regex(/^\d{10}$/u, "NUBAN must be exactly 10 digits")
}).parse(data)).handler(createSsrRpc("d2d0de34bf7251867bbcb1f7b399281dbc269de40c2d836281423d2b634b164c"));
createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => objectType({
	invoiceId: stringType().uuid(),
	email: stringType().email(),
	callbackUrl: stringType().url()
}).parse(data)).handler(createSsrRpc("46ee5b9b739d35fa9a32655a9cf0026d0ce8c040c4352b955ac31f1095a0a5cd"));
createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => objectType({ reference: stringType().min(6).max(80) }).parse(data)).handler(createSsrRpc("2a18e2a54730af0a93b6c0be91ee6281fbdc30439bc2b91c2ffbc1aa9cf22220"));
createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => objectType({
	patientId: stringType().uuid(),
	hospitalId: stringType().uuid(),
	amountNaira: numberType().min(100).max(1e6),
	email: stringType().email(),
	callbackUrl: stringType().url()
}).parse(data)).handler(createSsrRpc("4185c3546ff15c8ddbbfd8087f12968a76c0a3466da6151759f280d6baad415c"));
createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => objectType({
	patientId: stringType().uuid(),
	hospitalId: stringType().uuid()
}).parse(data)).handler(createSsrRpc("e596d4e6b94472176a4570057d569d78fefc9aaf15ebd1022048b210f3018d6d"));
createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => objectType({ reference: stringType() }).parse(data)).handler(createSsrRpc("cea8cf110cdcecfb33f8fbd213005727d8eb607a56fddae698e9427e3d597b09"));
var startHospitalOnlineBookingPayment = createServerFn({ method: "POST" }).inputValidator((data) => objectType({
	bookingId: stringType().uuid(),
	email: stringType().email(),
	callbackUrl: stringType().url()
}).parse(data)).handler(createSsrRpc("66b0f5d5f2b44086648f9e75d218b72954ac410764b845073ef7aa620e9e4452"));
createServerFn({ method: "POST" }).inputValidator((data) => objectType({ reference: stringType().min(6).max(100) }).parse(data)).handler(createSsrRpc("3ade9e7be54d443082ad95f38309f7c01cad3782fe75cfca48df0ae0a91e5e4f"));
//#endregion
export { saveHospitalBankAccount as n, startHospitalOnlineBookingPayment as r, getHospitalWallet as t };
