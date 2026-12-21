//#region node_modules/.nitro/vite/services/ssr/assets/onboarding-documents-CWktLPYS.js
var PHOTO = {
	field: "photo_url",
	label: "Profile photo",
	folder: "providers",
	bucket: "avatars",
	required: true,
	imagesOnly: true,
	accept: "image/*"
};
var SIGNATURE = {
	field: "signature_url",
	label: "Signed signature photo",
	folder: "signature",
	bucket: "credentials",
	required: true,
	imagesOnly: true,
	accept: "image/*"
};
var GOV_ID = {
	field: "gov_id_document_url",
	label: "Government ID (NIN / Passport / Driver's licence)",
	folder: "gov-id",
	bucket: "credentials",
	required: true
};
var CAC_DOC = {
	field: "cac_document_url",
	label: "CAC certificate (PDF/JPG)",
	folder: "cac",
	bucket: "credentials",
	required: true
};
var NDPC_DOC = {
	field: "ndpc_document_url",
	label: "NDPC data-controller registration (PDF/JPG)",
	folder: "ndpc",
	bucket: "credentials",
	required: false
};
var NDPC_ID = {
	field: "ndpc_registration_number",
	label: "NDPC registration number (optional)",
	required: false,
	placeholder: "NDPC/DCP/XXXXX"
};
var PROFILES = {
	doctor: {
		role: "doctor",
		label: "Independent doctor",
		register: "MDCN",
		isFacility: false,
		needsSignature: true,
		hasConsultantOption: true,
		identifiers: [
			{
				field: "mdcn_folio",
				label: "MDCN folio number (FM/XXXXX or M/XXXXX)",
				required: true,
				placeholder: "FM/12345",
				pattern: "^(FM|M)\\/[A-Z0-9]{3,}$",
				uppercase: true
			},
			{
				field: "mdcn_license_issue_date",
				label: "Licence issue date",
				required: true,
				type: "date"
			},
			{
				field: "mdcn_license_expiry_date",
				label: "Licence expiry date",
				required: true,
				type: "date"
			},
			{
				field: "gov_id_number",
				label: "Government ID number",
				required: true
			},
			{
				field: "indemnity_expiry_date",
				label: "Indemnity insurance expiry date",
				required: false,
				type: "date"
			}
		],
		documents: [
			{
				field: "license_document_url",
				label: "Current MDCN practising licence (PDF/JPG)",
				folder: "mdcn",
				bucket: "credentials",
				required: true
			},
			PHOTO,
			SIGNATURE,
			GOV_ID,
			{
				field: "mdcn_full_reg_certificate_url",
				label: "MDCN full registration (F/REG) certificate",
				folder: "mdcn-full-reg",
				bucket: "credentials",
				required: true
			},
			{
				field: "degree_certificate_url",
				label: "MBBS / BDS degree certificate",
				folder: "degree",
				bucket: "credentials",
				required: true
			},
			{
				field: "indemnity_document_url",
				label: "Professional indemnity insurance",
				folder: "indemnity",
				bucket: "credentials",
				required: true
			},
			{
				field: "fellowship_certificate_url",
				label: "Specialist / fellowship certificate",
				folder: "fellowship",
				bucket: "credentials",
				required: false,
				consultantOnly: true
			}
		]
	},
	nurse: {
		role: "nurse",
		label: "Nurse / midwife",
		register: "NMCN",
		isFacility: false,
		needsSignature: true,
		hasConsultantOption: false,
		identifiers: [
			{
				field: "smoh_license_number",
				label: "NMCN licence / registration number",
				required: true,
				placeholder: "NMCN/RN/00000",
				uppercase: true
			},
			{
				field: "mdcn_license_issue_date",
				label: "Licence issue date",
				required: true,
				type: "date"
			},
			{
				field: "mdcn_license_expiry_date",
				label: "Licence expiry date",
				required: true,
				type: "date"
			},
			{
				field: "gov_id_number",
				label: "Government ID number",
				required: true
			}
		],
		documents: [
			{
				field: "license_document_url",
				label: "Current NMCN practising licence (PDF/JPG)",
				folder: "nmcn",
				bucket: "credentials",
				required: true
			},
			PHOTO,
			SIGNATURE,
			GOV_ID,
			{
				field: "mdcn_full_reg_certificate_url",
				label: "NMCN registration certificate (RN / RM)",
				folder: "nmcn-reg",
				bucket: "credentials",
				required: true
			},
			{
				field: "degree_certificate_url",
				label: "Nursing school certificate / BNSc degree",
				folder: "degree",
				bucket: "credentials",
				required: true
			},
			{
				field: "indemnity_document_url",
				label: "Professional indemnity insurance (if held)",
				folder: "indemnity",
				bucket: "credentials",
				required: false
			}
		]
	},
	lab_admin: {
		role: "lab_admin",
		label: "Laboratory / laboratory scientist",
		register: "MLSCN",
		isFacility: true,
		needsSignature: false,
		hasConsultantOption: false,
		identifiers: [
			{
				field: "smoh_license_number",
				label: "MLSCN licence number",
				required: true,
				placeholder: "MLSCN/L/00000",
				uppercase: true
			},
			{
				field: "cac_rc_number",
				label: "CAC registration (RC / BN)",
				required: true
			},
			{
				field: "medical_director_name",
				label: "Licensed laboratory scientist in charge",
				required: true
			},
			{
				field: "mdcn_license_expiry_date",
				label: "MLSCN licence expiry date",
				required: true,
				type: "date"
			},
			NDPC_ID
		],
		documents: [
			{
				field: "license_document_url",
				label: "MLSCN laboratory / practising licence (PDF/JPG)",
				folder: "mlscn",
				bucket: "credentials",
				required: true
			},
			PHOTO,
			GOV_ID,
			CAC_DOC,
			{
				field: "degree_certificate_url",
				label: "AMLSN / BMLS certificate of the scientist in charge",
				folder: "degree",
				bucket: "credentials",
				required: true
			},
			NDPC_DOC
		]
	},
	pharmacy_admin: {
		role: "pharmacy_admin",
		label: "Pharmacy",
		register: "PCN",
		isFacility: true,
		needsSignature: false,
		hasConsultantOption: false,
		identifiers: [
			{
				field: "smoh_license_number",
				label: "PCN premises registration number",
				required: true,
				placeholder: "PCN/PR/00000",
				uppercase: true
			},
			{
				field: "cac_rc_number",
				label: "CAC registration (RC / BN)",
				required: true
			},
			{
				field: "medical_director_name",
				label: "Superintendent pharmacist name",
				required: true
			},
			{
				field: "medical_director_mdcn",
				label: "Superintendent pharmacist PCN licence number",
				required: true,
				uppercase: true
			},
			{
				field: "mdcn_license_expiry_date",
				label: "Premises licence expiry date",
				required: true,
				type: "date"
			},
			NDPC_ID
		],
		documents: [
			{
				field: "license_document_url",
				label: "PCN premises registration licence (PDF/JPG)",
				folder: "pcn",
				bucket: "credentials",
				required: true
			},
			PHOTO,
			GOV_ID,
			CAC_DOC,
			{
				field: "mdcn_full_reg_certificate_url",
				label: "Superintendent pharmacist annual licence",
				folder: "pcn-superintendent",
				bucket: "credentials",
				required: true
			},
			NDPC_DOC
		]
	},
	hmo_admin: {
		role: "hmo_admin",
		label: "HMO / health insurer",
		register: "NHIA",
		isFacility: true,
		needsSignature: false,
		hasConsultantOption: false,
		identifiers: [
			{
				field: "smoh_license_number",
				label: "NHIA accreditation number",
				required: true,
				uppercase: true
			},
			{
				field: "cac_rc_number",
				label: "CAC registration (RC)",
				required: true
			},
			{
				field: "medical_director_name",
				label: "Principal officer / medical director",
				required: true
			},
			{
				field: "mdcn_license_expiry_date",
				label: "Accreditation expiry date",
				required: true,
				type: "date"
			},
			NDPC_ID
		],
		documents: [
			{
				field: "license_document_url",
				label: "NHIA accreditation certificate (PDF/JPG)",
				folder: "nhia",
				bucket: "credentials",
				required: true
			},
			PHOTO,
			GOV_ID,
			CAC_DOC,
			{
				field: "mdcn_full_reg_certificate_url",
				label: "NAICOM / regulatory licence (if applicable)",
				folder: "naicom",
				bucket: "credentials",
				required: false
			},
			NDPC_DOC
		]
	},
	hospital_admin: {
		role: "hospital_admin",
		label: "Hospital / facility",
		register: "SMOH & CAC",
		isFacility: true,
		needsSignature: true,
		hasConsultantOption: false,
		identifiers: [
			{
				field: "smoh_license_number",
				label: "SMOH / HEFAMAA facility licence number",
				required: true,
				uppercase: true
			},
			{
				field: "cac_rc_number",
				label: "CAC RC number",
				required: true
			},
			{
				field: "medical_director_name",
				label: "Medical director's full name",
				required: true
			},
			{
				field: "medical_director_mdcn",
				label: "Medical director's MDCN folio",
				required: true,
				placeholder: "FM/12345",
				pattern: "^(FM|M)\\/[A-Z0-9]{3,}$",
				uppercase: true
			},
			{
				field: "mdcn_license_expiry_date",
				label: "Facility licence expiry date",
				required: true,
				type: "date"
			},
			NDPC_ID
		],
		documents: [
			{
				field: "license_document_url",
				label: "SMOH / HEFAMAA facility licence (PDF/JPG)",
				folder: "smoh",
				bucket: "credentials",
				required: true
			},
			PHOTO,
			SIGNATURE,
			GOV_ID,
			CAC_DOC,
			{
				field: "mdcn_full_reg_certificate_url",
				label: "Medical director's MDCN practising licence",
				folder: "mdcn-full-reg",
				bucket: "credentials",
				required: true
			},
			NDPC_DOC
		]
	}
};
/** Maps an account role onto the onboarding requirement set. */
function onboardingRoleFor(primaryRole) {
	switch (primaryRole) {
		case "nurse": return "nurse";
		case "lab_admin": return "lab_admin";
		case "pharmacy_admin": return "pharmacy_admin";
		case "hmo_admin": return "hmo_admin";
		case "hospital_admin": return "hospital_admin";
		default: return "doctor";
	}
}
function roleProfile(role) {
	return PROFILES[role];
}
/** Documents that apply given the consultant toggle. */
function documentsFor(profile, isConsultant) {
	return profile.documents.filter((d) => !d.consultantOnly || isConsultant);
}
/** Required items still missing from the current form values. */
function missingRequirements(profile, values, isConsultant) {
	return [...profile.identifiers, ...documentsFor(profile, isConsultant)].filter((s) => s.required && !String(values[s.field] ?? "").trim()).map((s) => s.label);
}
//#endregion
export { roleProfile as i, missingRequirements as n, onboardingRoleFor as r, documentsFor as t };
