import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

const storedPath = z
  .string()
  .trim()
  .regex(/^(avatars|credentials)\/[\w./-]+$/u, "Unrecognised upload reference")
  .optional()
  .or(z.literal(""));

const submissionSchema = z.object({
  mdcn_folio: z.string().trim().max(40).optional().or(z.literal("")),
  smoh_license_number: z.string().trim().max(60).optional().or(z.literal("")),
  cac_rc_number: z.string().trim().max(40).optional().or(z.literal("")),
  ndpc_registration_number: z.string().trim().max(60).optional().or(z.literal("")),
  medical_director_name: z.string().trim().max(120).optional().or(z.literal("")),
  medical_director_mdcn: z.string().trim().max(40).optional().or(z.literal("")),
  gov_id_number: z.string().trim().max(60).optional().or(z.literal("")),
  mdcn_license_issue_date: z.string().trim().max(20).optional().or(z.literal("")),
  mdcn_license_expiry_date: z.string().trim().max(20).optional().or(z.literal("")),
  indemnity_expiry_date: z.string().trim().max(20).optional().or(z.literal("")),
  license_document_url: storedPath,
  cac_document_url: storedPath,
  ndpc_document_url: storedPath,
  photo_url: storedPath,
  signature_url: storedPath,
  gov_id_document_url: storedPath,
  mdcn_full_reg_certificate_url: storedPath,
  degree_certificate_url: storedPath,
  indemnity_document_url: storedPath,
  fellowship_certificate_url: storedPath,
});

export type CredentialSubmission = z.infer<typeof submissionSchema>;

const IDENTIFIER_FIELDS = [
  "mdcn_folio",
  "smoh_license_number",
  "cac_rc_number",
  "ndpc_registration_number",
  "medical_director_name",
  "medical_director_mdcn",
  "gov_id_number",
  "mdcn_license_issue_date",
  "mdcn_license_expiry_date",
  "indemnity_expiry_date",
] as const;

const DOCUMENT_FIELDS = [
  "license_document_url",
  "cac_document_url",
  "ndpc_document_url",
  "photo_url",
  "signature_url",
  "gov_id_document_url",
  "mdcn_full_reg_certificate_url",
  "degree_certificate_url",
  "indemnity_document_url",
  "fellowship_certificate_url",
] as const;

/** Read-only view of the caller's own credential record. */
export const getMyCredentials = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("providers")
      .select(
        "id, full_name, email, provider_type, verification_status, is_consultant, mdcn_folio, smoh_license_number, cac_rc_number, ndpc_registration_number, medical_director_name, medical_director_mdcn, gov_id_number, mdcn_license_issue_date, mdcn_license_expiry_date, indemnity_expiry_date, license_document_url, cac_document_url, ndpc_document_url, photo_url, signature_url, gov_id_document_url, mdcn_full_reg_certificate_url, degree_certificate_url, indemnity_document_url, fellowship_certificate_url",
      )
      .eq("user_id", context.userId)
      .maybeSingle();
    if (error) throw new Error("We couldn't load your credential record. Please try again.");
    return data ?? null;
  });

/**
 * Submits or updates the caller's credentials for admin verification.
 *
 * Identifier fields (MDCN folio, SMOH, CAC, NDPC) are write-once: once a value
 * exists it is immutable and only a platform admin can change it. Supporting
 * documents and photos can always be re-uploaded so a rejected applicant can
 * supply a clearer scan without opening a support ticket.
 */
export const submitMyCredentials = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => submissionSchema.parse(data))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: provider } = await supabaseAdmin
      .from("providers")
      .select(
        "id, verification_status, mdcn_folio, smoh_license_number, cac_rc_number, ndpc_registration_number, medical_director_name, medical_director_mdcn, gov_id_number, mdcn_license_issue_date, mdcn_license_expiry_date, indemnity_expiry_date",
      )
      .eq("user_id", context.userId)
      .maybeSingle();

    if (!provider) {
      throw new Error(
        "No practitioner profile is linked to your account yet. Complete practitioner onboarding first.",
      );
    }
    if (provider.verification_status === "active") {
      throw new Error("Your credentials are already verified. Contact support to change them.");
    }

    const patch: Record<string, string> = {};
    const skipped: string[] = [];

    for (const field of IDENTIFIER_FIELDS) {
      const incoming = (data[field] ?? "").trim();
      if (!incoming) continue;
      const existing = (provider as any)[field];
      if (existing && existing !== incoming) {
        skipped.push(field);
        continue;
      }
      if (!existing) patch[field] = incoming;
    }

    for (const field of DOCUMENT_FIELDS) {
      const incoming = (data[field] ?? "").trim();
      if (incoming) patch[field] = incoming;
    }

    if (Object.keys(patch).length === 0) {
      return { updated: 0, skipped, status: provider.verification_status };
    }

    // Re-submitting after a rejection puts the application back in the queue.
    const nextStatus = provider.verification_status === "rejected" ? "pending" : provider.verification_status;

    const { error } = await supabaseAdmin
      .from("providers")
      .update({ ...patch, verification_status: nextStatus })
      .eq("id", provider.id);
    if (error) throw new Error("We couldn't save your credentials. Please try again.");

    return { updated: Object.keys(patch).length, skipped, status: nextStatus };
  });