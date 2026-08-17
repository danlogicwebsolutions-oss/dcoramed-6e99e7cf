/**
 * Credential checklist derived from the role-based onboarding profiles.
 *
 * A single source of truth (`src/lib/onboarding-documents.ts`) defines what
 * each register requires, so MDCN items stay on doctors, NMCN on nurses,
 * MLSCN on labs, PCN on pharmacies, NHIA on HMOs and SMOH/CAC on facilities.
 */
import {
  onboardingRoleFor, roleProfile, type OnboardingRole, type RoleProfile,
} from "@/lib/onboarding-documents";

export type ProviderKind = OnboardingRole | "independent_doctor" | "hospital_facility";

export type CredentialItemKind = "identifier" | "document";

export type CredentialItem = {
  /** Column on `providers` that stores this value. */
  field: string;
  label: string;
  kind: CredentialItemKind;
  required: boolean;
  hint: string;
  /** Storage bucket for document items. */
  bucket?: "credentials" | "avatars";
  folder?: string;
  imagesOnly?: boolean;
};

/** Accepts an app role, a legacy provider_type, or nothing. */
export function resolveProfile(kind: string | null | undefined): RoleProfile {
  if (kind === "hospital_facility") return roleProfile("hospital_admin");
  if (kind === "independent_doctor") return roleProfile("doctor");
  return roleProfile(onboardingRoleFor(kind));
}

export function credentialItems(kind: string | null | undefined, isConsultant = false): CredentialItem[] {
  const profile = resolveProfile(kind);
  const identifiers: CredentialItem[] = profile.identifiers.map((i) => ({
    field: i.field,
    label: i.label,
    kind: "identifier",
    required: i.required,
    hint: i.placeholder ? `Format example: ${i.placeholder}` : `Required by the ${profile.register} register.`,
  }));
  const documents: CredentialItem[] = profile.documents
    .filter((d) => !d.consultantOnly || isConsultant)
    .map((d) => ({
      field: d.field,
      label: d.label,
      kind: "document",
      required: d.required,
      hint: d.imagesOnly ? "Clear JPG or PNG image." : "PDF or a clear photo — all text must be readable.",
      bucket: d.bucket,
      folder: d.folder,
      imagesOnly: d.imagesOnly,
    }));
  return [...identifiers, ...documents];
}

export function providerKindLabel(kind: string | null | undefined): string {
  return resolveProfile(kind).label;
}

export type ChecklistRow = CredentialItem & { done: boolean };

/** Evaluate the checklist against the current form values. */
export function evaluateCredentials(
  kind: string | null | undefined,
  values: Record<string, unknown>,
  isConsultant = false,
): { rows: ChecklistRow[]; missingRequired: ChecklistRow[]; completion: number } {
  const rows = credentialItems(kind, isConsultant).map((item) => ({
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
