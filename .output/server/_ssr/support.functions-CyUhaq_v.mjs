import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { t as createSsrRpc } from "./createSsrRpc-hw3ZfnqM.mjs";
import { c as stringType, i as literalType, o as objectType, r as enumType } from "../_libs/zod.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/support.functions-CyUhaq_v.js
var SUPPORT_TOPICS = [
	{
		value: "patient_support",
		label: "Patient support",
		inbox: "support@dcoramed.com"
	},
	{
		value: "provider_onboarding",
		label: "Doctor / facility onboarding",
		inbox: "providers@dcoramed.com"
	},
	{
		value: "billing",
		label: "Payments & billing",
		inbox: "billing@dcoramed.com"
	},
	{
		value: "privacy",
		label: "Privacy / NDPA data request",
		inbox: "dpo@dcoramed.com"
	},
	{
		value: "other",
		label: "Something else",
		inbox: "danlogicwebsolutions@dcoramed.com"
	}
];
var schema = objectType({
	fullName: stringType().trim().min(2).max(120),
	email: stringType().trim().email().max(255),
	phone: stringType().trim().max(40).optional().or(literalType("")),
	topic: enumType([
		"patient_support",
		"provider_onboarding",
		"billing",
		"privacy",
		"other"
	]),
	message: stringType().trim().min(10).max(4e3),
	consent: literalType(true),
	consentText: stringType().trim().min(10).max(1e3),
	sourcePath: stringType().trim().max(200).optional()
});
/**
* Public contact / support intake.
*
* Unauthenticated by design (visitors must be able to reach us), but every
* submission is validated, stored with the exact NDPA consent wording the
* visitor agreed to, routed to the right admin inbox, and audit-logged in the
* email send log + notification log so routing and delivery are provable.
*/
var submitSupportMessage = createServerFn({ method: "POST" }).inputValidator((d) => schema.parse(d)).handler(createSsrRpc("2fd1006d525aeee183cc406da03448c6459782d0dd021f42670dcecf2a646070"));
//#endregion
export { submitSupportMessage as n, SUPPORT_TOPICS as t };
