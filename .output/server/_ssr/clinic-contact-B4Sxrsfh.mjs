import { t as __exportAll } from "./rolldown-runtime-D7D4PA-g.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/clinic-contact-B4Sxrsfh.js
var clinic_contact_exports = /* @__PURE__ */ __exportAll({
	CLINIC_CONTACT: () => CLINIC_CONTACT,
	SMS_SIGNOFF: () => SMS_SIGNOFF
});
/** Single source of truth for the real clinic contact details used across the app. */
var CLINIC_CONTACT = {
	name: "Vicar Hospital",
	street: "No 12, Vicare Street, beside Deeper Life Bible Church",
	area: "Kabayi, Mararaba",
	region: "Nasarawa",
	country: "NG",
	/** E.164 for tel: links and SMS/WhatsApp */
	phone: "+2349131308414",
	phoneDisplay: "0913 130 8414",
	email: "support@dcoramed.com",
	website: "https://www.dcoramed.com"
};
/** Short sign-off appended to patient-facing SMS so replies reach a real line. */
var SMS_SIGNOFF = `Enquiries: ${CLINIC_CONTACT.phoneDisplay}`;
//#endregion
export { clinic_contact_exports as n, CLINIC_CONTACT as t };
