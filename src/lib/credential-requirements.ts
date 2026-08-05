/**
 * Dynamic credential requirements per provider type.
 *
 * Independent doctors are vetted against the MDCN register; hospitals and
 * facilities are vetted against CAC + SMOH with a named medical director.
 * Both must supply an NDPC data-controller registration and a signature used
 * on e-prescriptions.
 */
export type ProviderKind = "independent_doctor" | "hospital_facility";

export type CredentialItemKind = "identifier" | "document";

export type CredentialItem = {
  /** Column on `providers` that stores this value. */
  field: string;
  label: string;
  kind: CredentialItemKind;
  required: boolean;
  hint: string;
};

const COMMON_TAIL: CredentialItem[] = [
  {
    field: "license_document_url",
    label: "Current practising licence (scan or photo)",
    kind: "document",
    required: true,
    hint: "PDF or clear photo showing your name, licence number and expiry date.",
  },
  {
    field: "photo_url",
    label: "Identity / profile photo",
    kind: "document",
    required: true,
    hint: "Recent passport-style photo — must match the face on your licence.",
  },
  {
    field: "signature_url",
    label: "Signature image",
    kind: "document",
    required: true,
    hint: "Used to sign e-prescriptions. Plain background, PNG or JPG.",
  },
];

const NDPC_ITEMS: CredentialItem[] = [
  {
    field: "ndpc_registration_number",
    label: "NDPC registration number",
    kind: "identifier",
    required: false,
    hint: "Optional — for facilities registered as data controllers.",
  },
  {
    field: "ndpc_document_url",
    label: "NDPC registration certificate",
    kind: "document",
    required: false,
    hint: "Upload if you supplied an NDPC registration number.",
  },
];

const DOCTOR_ITEMS: CredentialItem[] = [
  {
    field: "mdcn_folio",
    label: "MDCN folio number",
    kind: "identifier",
    required: true,
    hint: "Exactly as printed on your MDCN practising licence, e.g. MDCN/R/00000.",
  },
  {
    field: "smoh_license_number",
    label: "State Ministry of Health licence number",
    kind: "identifier",
    required: false,
    hint: "Optional — add it if your state requires separate registration.",
  },
  ...COMMON_TAIL,
];

const FACILITY_ITEMS: CredentialItem[] = [
  {
    field: "cac_rc_number",
    label: "CAC registration (RC / BN)",
    kind: "identifier",
    required: true,
    hint: "Must match the active entry on search.cac.gov.ng.",
  },
  {
    field: "smoh_license_number",
    label: "State Ministry of Health facility licence",
    kind: "identifier",
    required: true,
    hint: "Facility operating licence issued by your state ministry of health.",
  },
  {
    field: "medical_director_name",
    label: "Medical director name",
    kind: "identifier",
    required: true,
    hint: "The registered medical director responsible for clinical governance.",
  },
  {
    field: "medical_director_mdcn",
    label: "Medical director MDCN folio",
    kind: "identifier",
    required: true,
    hint: "The director's own MDCN folio — we verify it on the MDCN register.",
  },
  {
    field: "cac_document_url",
    label: "CAC certificate",
    kind: "document",
    required: true,
    hint: "Certificate of incorporation or business-name certificate (PDF).",
  },
  ...COMMON_TAIL,
  ...NDPC_ITEMS,
];

export function credentialItems(kind: string | null | undefined): CredentialItem[] {
  return kind === "hospital_facility" ? FACILITY_ITEMS : DOCTOR_ITEMS;
}

export function providerKindLabel(kind: string | null | undefined): string {
  return kind === "hospital_facility" ? "Hospital / facility" : "Independent doctor";
}

export type ChecklistRow = CredentialItem & { done: boolean };

/** Evaluate the checklist against the current form values. */
export function evaluateCredentials(
  kind: string | null | undefined,
  values: Record<string, string | null | undefined>,
): { rows: ChecklistRow[]; missingRequired: ChecklistRow[]; completion: number } {
  const rows = credentialItems(kind).map((item) => ({
    ...item,
    done: !!(values[item.field] ?? "").toString().trim(),
  }));
  const required = rows.filter((r) => r.required);
  const missingRequired = required.filter((r) => !r.done);
  const completion = required.length === 0 ? 100 : Math.round(((required.length - missingRequired.length) / required.length) * 100);
  return { rows, missingRequired, completion };
}

/* ------------------------- upload validation ------------------------- */

export const MAX_UPLOAD_MB = 8;

export const DOCUMENT_TYPES = ["application/pdf", "image/jpeg", "image/png", "image/webp", "image/heic"];
export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/heic"];

/** Returns a human error message, or null when the file is acceptable. */
export function validateUploadFile(file: File, allowed: string[], maxMb = MAX_UPLOAD_MB): string | null {
  if (file.size === 0) return "That file is empty. Please choose a different file.";
  if (file.size > maxMb * 1024 * 1024) {
    return `File is ${(file.size / 1024 / 1024).toFixed(1)} MB — the limit is ${maxMb} MB. Try a compressed PDF or a smaller photo.`;
  }
  const type = (file.type || "").toLowerCase();
  const ext = (file.name.split(".").pop() ?? "").toLowerCase();
  const extOk = allowed.some((t) => t.split("/")[1]?.replace("jpeg", "jpg") === ext.replace("jpeg", "jpg"));
  if (type && !allowed.includes(type) && !extOk) {
    const readable = allowed.includes("application/pdf") ? "PDF, JPG, PNG or WEBP" : "JPG, PNG or WEBP";
    return `“${file.name}” is not an accepted format. Upload ${readable}.`;
  }
  return null;
}
