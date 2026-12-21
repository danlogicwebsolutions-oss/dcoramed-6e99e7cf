import { i as roleProfile, r as onboardingRoleFor } from "./onboarding-documents-CWktLPYS.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/credential-requirements-DB0Z1_x7.js
/**
* Credential checklist derived from the role-based onboarding profiles.
*
* A single source of truth (`src/lib/onboarding-documents.ts`) defines what
* each register requires, so MDCN items stay on doctors, NMCN on nurses,
* MLSCN on labs, PCN on pharmacies, NHIA on HMOs and SMOH/CAC on facilities.
*/
/** Accepts an app role, a legacy provider_type, or nothing. */
function resolveProfile(kind) {
	if (kind === "hospital_facility") return roleProfile("hospital_admin");
	if (kind === "independent_doctor") return roleProfile("doctor");
	return roleProfile(onboardingRoleFor(kind));
}
function credentialItems(kind, isConsultant = false) {
	const profile = resolveProfile(kind);
	const identifiers = profile.identifiers.map((i) => ({
		field: i.field,
		label: i.label,
		kind: "identifier",
		required: i.required,
		hint: i.placeholder ? `Format example: ${i.placeholder}` : `Required by the ${profile.register} register.`
	}));
	const documents = profile.documents.filter((d) => !d.consultantOnly || isConsultant).map((d) => ({
		field: d.field,
		label: d.label,
		kind: "document",
		required: d.required,
		hint: d.imagesOnly ? "Clear JPG or PNG image." : "PDF or a clear photo — all text must be readable.",
		bucket: d.bucket,
		folder: d.folder,
		imagesOnly: d.imagesOnly
	}));
	return [...identifiers, ...documents];
}
function providerKindLabel(kind) {
	return resolveProfile(kind).label;
}
/** Evaluate the checklist against the current form values. */
function evaluateCredentials(kind, values, isConsultant = false) {
	const rows = credentialItems(kind, isConsultant).map((item) => ({
		...item,
		done: !!(values[item.field] ?? "").toString().trim()
	}));
	const required = rows.filter((r) => r.required);
	const missingRequired = required.filter((r) => !r.done);
	return {
		rows,
		missingRequired,
		completion: required.length === 0 ? 100 : Math.round((required.length - missingRequired.length) / required.length * 100)
	};
}
var DOCUMENT_TYPES = [
	"application/pdf",
	"image/jpeg",
	"image/png",
	"image/webp",
	"image/heic"
];
var IMAGE_TYPES = [
	"image/jpeg",
	"image/png",
	"image/webp",
	"image/heic"
];
/** Returns a human error message, or null when the file is acceptable. */
function validateUploadFile(file, allowed, maxMb = 8) {
	if (file.size === 0) return "That file is empty. Please choose a different file.";
	if (file.size > maxMb * 1024 * 1024) return `File is ${(file.size / 1024 / 1024).toFixed(1)} MB — the limit is ${maxMb} MB. Try a compressed PDF or a smaller photo.`;
	const type = (file.type || "").toLowerCase();
	const ext = (file.name.split(".").pop() ?? "").toLowerCase();
	const extOk = allowed.some((t) => t.split("/")[1]?.replace("jpeg", "jpg") === ext.replace("jpeg", "jpg"));
	if (type && !allowed.includes(type) && !extOk) {
		const readable = allowed.includes("application/pdf") ? "PDF, JPG, PNG or WEBP" : "JPG, PNG or WEBP";
		return `“${file.name}” is not an accepted format. Upload ${readable}.`;
	}
	return null;
}
//#endregion
export { providerKindLabel as a, evaluateCredentials as i, IMAGE_TYPES as n, validateUploadFile as o, credentialItems as r, DOCUMENT_TYPES as t };
