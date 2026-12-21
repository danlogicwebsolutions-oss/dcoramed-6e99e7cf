import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DXJhUVBW.mjs";
import { t as createSsrRpc } from "./createSsrRpc-hw3ZfnqM.mjs";
import { c as stringType, o as objectType } from "../_libs/zod.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/paystack.functions-DQWhmBjq.js
var initSchema = objectType({
	bookingId: stringType().uuid(),
	email: stringType().email(),
	callbackUrl: stringType().url()
});
var initPaystackTransaction = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => initSchema.parse(data)).handler(createSsrRpc("6ece305e3c12765c6c33f26ef3ec285936b5219702c5059b9ae1253a879d8910"));
var verifyPaystackTransaction = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => objectType({ reference: stringType().min(4) }).parse(data)).handler(createSsrRpc("aeffc8cc032644087777df15187d4f9319ae5ca9b08edfcf12258b84ad9ecc8a"));
var subaccountSchema = objectType({
	business_name: stringType().trim().min(2).max(120),
	bank_code: stringType().trim().min(2).max(10),
	account_number: stringType().trim().regex(/^\d{10}$/u, "NUBAN must be 10 digits"),
	primary_contact_email: stringType().email().optional(),
	primary_contact_phone: stringType().trim().max(20).optional()
});
/**
* Verify NUBAN with Paystack and create a subaccount.
* Called from the authenticated provider onboarding + payout screens.
* Percentage_charge is derived from the platform's
* commission setting so the provider automatically gets their share on every
* split. Returns the account holder name so the UI can display it for
* confirmation before final submission.
*/
var createPaystackSubaccount = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => subaccountSchema.parse(data)).handler(createSsrRpc("b65f6164977709eae9bff43e8418e8d740b443eb9b3ddff85f0827e9e38544e7"));
//#endregion
export { initPaystackTransaction as n, verifyPaystackTransaction as r, createPaystackSubaccount as t };
