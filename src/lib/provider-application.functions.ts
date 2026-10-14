import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

const applicationSchema = z.object({
  provider_type: z.enum(["independent_doctor", "hospital_facility"]),
  full_name: z.string().trim().min(2).max(160),
  email: z.string().trim().email().max(180),
  bank_code: z.string().trim().max(10),
  bank_name: z.string().trim().max(120).nullable().optional(),
  nuban_account_number: z.string().trim().regex(/^\d{10}$/u),
  paystack_subaccount_code: z.string().trim().max(80),
  mdcn_folio: z.string().trim().max(40).nullable().optional(),
  smoh_license_number: z.string().trim().max(60).nullable().optional(),
  cac_rc_number: z.string().trim().max(40).nullable().optional(),
  ndpc_registration_number: z.string().trim().max(60).nullable().optional(),
  medical_director_name: z.string().trim().max(120).nullable().optional(),
  medical_director_mdcn: z.string().trim().max(40).nullable().optional(),
  license_document_url: z.string().trim().max(400).nullable().optional(),
  cac_document_url: z.string().trim().max(400).nullable().optional(),
  ndpc_document_url: z.string().trim().max(400).nullable().optional(),
  photo_url: z.string().trim().max(400).nullable().optional(),
  signature_url: z.string().trim().max(400).nullable().optional(),
  specialty: z.string().trim().max(120).nullable().optional(),
  // Expanded MDCN / NDPA compliance file captured at onboarding.
  mdcn_license_issue_date: z.string().trim().max(20).nullable().optional(),
  mdcn_license_expiry_date: z.string().trim().max(20).nullable().optional(),
  gov_id_type: z.enum(["nin", "passport", "drivers_license"]).nullable().optional(),
  gov_id_number: z.string().trim().max(40).nullable().optional(),
  gov_id_document_url: z.string().trim().max(400).nullable().optional(),
  mdcn_full_reg_certificate_url: z.string().trim().max(400).nullable().optional(),
  degree_certificate_url: z.string().trim().max(400).nullable().optional(),
  indemnity_document_url: z.string().trim().max(400).nullable().optional(),
  indemnity_expiry_date: z.string().trim().max(20).nullable().optional(),
  is_consultant: z.boolean().nullable().optional(),
  fellowship_certificate_url: z.string().trim().max(400).nullable().optional(),
});

/**
 * Creates the caller's provider application, or updates the record already
 * attached to their account / their own email address.
 *
 * `providers.email` is unique, so a practitioner who signed up with an email
 * that already has a (partial or earlier) provider row previously hit
 * "an account with this email is already registered". Re-using the same email
 * as the portal account is the expected flow, so we claim that row for the
 * caller instead of rejecting the submission.
 */
export const submitProviderApplication = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => applicationSchema.parse(data))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const accountEmail = String((context.claims as any).email ?? "").toLowerCase();
    const submittedEmail = data.email.toLowerCase();

    const payload: Record<string, unknown> = { ...data, email: submittedEmail, user_id: context.userId };
    for (const [k, v] of Object.entries(payload)) if (v === "" ) payload[k] = null;

    const { data: byUser } = await supabaseAdmin
      .from("providers").select("id, verification_status").eq("user_id", context.userId).maybeSingle();

    let target = byUser;
    let claimingOrphan = false;

    if (!target) {
      const { data: byEmail } = await supabaseAdmin
        .from("providers").select("id, user_id, verification_status").eq("email", submittedEmail).maybeSingle();
      if (byEmail) {
        if (byEmail.user_id && byEmail.user_id !== context.userId) {
          throw new Error(
            "This email is already linked to another D-Coramed practitioner account. Sign in with that account, or contact support@dcoramed.com.",
          );
        }
        // Orphaned record (created before the portal account existed) — only the
        // owner of that email address may claim it.
        if (!accountEmail || submittedEmail !== accountEmail) {
          throw new Error(
            "A provider record already exists for this email. Submit using the email address you signed in with.",
          );
        }
        if (!byEmail.user_id) {
          const { data: au } = await supabaseAdmin.auth.admin.getUserById(context.userId);
          if (!au?.user?.email_confirmed_at || (au.user.email ?? "").toLowerCase() !== submittedEmail) {
            throw new Error("Please confirm your email address before claiming an existing practitioner record.");
          }
        }
        target = byEmail as any;
        claimingOrphan = !byEmail.user_id;
      }
    }

    if (target) {
      // An orphaned row's old status belongs to nobody: claiming it re-opens the
      // application for admin vetting instead of inheriting a stale "active".
      if (claimingOrphan) {
        (payload as any).verification_status = "pending";
        (payload as any).is_active = true;
      } else if ((target as any).verification_status === "active") {
        throw new Error("Your practitioner profile is already verified. Contact support to change these details.");
      }
      const { error } = await supabaseAdmin.from("providers").update(payload as any).eq("id", (target as any).id);
      if (error) throw new Error(friendly(error.message));
      return { id: (target as any).id, claimed: true };
    }

    const { data: inserted, error } = await supabaseAdmin
      .from("providers").insert(payload as any).select("id").single();
    if (error) throw new Error(friendly(error.message));
    return { id: inserted.id, claimed: false };
  });

function friendly(message: string): string {
  const m = (message ?? "").toLowerCase();
  if (m.includes("mdcn_folio")) return "This MDCN folio number is already registered on D-Coramed.";
  if (m.includes("smoh_license")) return "This SMOH / HEFAMAA licence number is already registered on D-Coramed.";
  if (m.includes("paystack_subaccount_code")) return "This settlement account is already linked to another provider.";
  // Surface database guard-rail messages verbatim — they already read as
  // plain English and tell the practitioner exactly what to do next.
  if (m.includes("contact support") || m.includes("platform admin")) return message;
  return "We couldn't save your application. Please try again or contact support@dcoramed.com.";
}
