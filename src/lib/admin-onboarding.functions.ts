import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import {
  onboardingRoleFor,
  roleProfile,
  missingRequirements,
} from "@/lib/onboarding-documents";

/** Roles that must complete a credential file before going live. */
const ONBOARDING_ROLES = [
  "doctor",
  "nurse",
  "hospital_admin",
  "lab_admin",
  "pharmacy_admin",
  "hmo_admin",
] as const;

export type PipelineStatus =
  | "not_started"
  | "incomplete"
  | "pending"
  | "verified"
  | "rejected";

export type PipelineRow = {
  userId: string;
  providerId: string | null;
  fullName: string;
  email: string;
  role: string;
  status: PipelineStatus;
  missing: string[];
  submittedAt: string | null;
  lastChasedAt: string | null;
};

async function assertAdmin(context: any) {
  const { data } = await context.supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", context.userId)
    .eq("role", "platform_admin")
    .maybeSingle();
  if (!data) throw new Error("Forbidden");
}

/**
 * Every practitioner / facility account and where it sits in onboarding —
 * including accounts that never submitted anything, which is exactly the
 * group the verification queue could not previously see.
 */
export const listOnboardingPipeline = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<PipelineRow[]> => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: roles } = await supabaseAdmin
      .from("user_roles")
      .select("user_id, role")
      .in("role", [...ONBOARDING_ROLES]);

    const roleByUser = new Map<string, string>();
    for (const r of roles ?? []) roleByUser.set(r.user_id, String(r.role));
    const userIds = [...roleByUser.keys()];
    if (userIds.length === 0) return [];

    const { data: profiles } = await supabaseAdmin
      .from("profiles")
      .select("id, full_name")
      .in("id", userIds);
    const nameByUser = new Map((profiles ?? []).map((p) => [p.id, p.full_name ?? ""]));

    const { data: providers } = await supabaseAdmin
      .from("providers")
      .select("*")
      .in("user_id", userIds);
    const provByUser = new Map((providers ?? []).map((p) => [String(p.user_id), p]));

    // Account emails live in auth, not in profiles.
    const emailByUser = new Map<string, string>();
    for (let page = 1; page <= 5; page += 1) {
      const { data: list } = await supabaseAdmin.auth.admin.listUsers({ page, perPage: 200 });
      const users = list?.users ?? [];
      for (const u of users) if (u.email) emailByUser.set(u.id, u.email);
      if (users.length < 200) break;
    }

    return userIds.map((userId) => {
      const role = roleByUser.get(userId)!;
      const provider = provByUser.get(userId) as any | undefined;
      const spec = roleProfile(onboardingRoleFor(role));
      const missing = provider
        ? missingRequirements(spec, provider, Boolean(provider.is_consultant))
        : spec.identifiers.filter((i) => i.required).map((i) => i.label);
      const raw = String(provider?.verification_status ?? "").toLowerCase();

      let status: PipelineStatus = "not_started";
      if (provider) {
        if (raw === "active" || raw === "verified" || raw === "approved") status = "verified";
        else if (raw === "rejected" || raw === "suspended") status = "rejected";
        else status = missing.length > 0 ? "incomplete" : "pending";
      }

      return {
        userId,
        providerId: provider?.id ?? null,
        fullName: provider?.full_name || nameByUser.get(userId) || "Unnamed account",
        email: provider?.email || emailByUser.get(userId) || "",
        role,
        status,
        missing,
        submittedAt: provider?.created_at ?? null,
        lastChasedAt: provider?.updated_at ?? null,
      };
    });
  });

const chaseSchema = z.object({
  email: z.string().trim().email(),
  fullName: z.string().trim().max(160).optional(),
  missing: z.array(z.string().max(160)).max(30).default([]),
  note: z.string().trim().max(500).optional(),
});

/** Emails an applicant a reminder listing what is still outstanding. */
export const chaseOnboarding = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => chaseSchema.parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    // Only chase people who actually have an account/application on file.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const email = data.email.trim().toLowerCase();
    const [{ data: prov }, { data: prof }] = await Promise.all([
      supabaseAdmin.from("providers").select("id").ilike("email", email).limit(1),
      supabaseAdmin.from("profiles").select("id").ilike("email", email).limit(1),
    ]);
    if (!(prov && prov.length) && !(prof && prof.length)) throw new Error("No applicant with that email is on file.");
    const { sendServerEmail } = await import("@/lib/email/enqueue.server");

    const lines = [
      `Hello ${data.fullName || "there"},`,
      "Your D-Coramed account cannot be approved until your registration details and supporting documents are on file.",
      data.missing.length > 0
        ? `Still outstanding:\n- ${data.missing.slice(0, 15).join("\n- ")}`
        : "Please open your portal and confirm your credential file is complete.",
    ].filter(Boolean);

    const result = await sendServerEmail({
      templateName: "lifecycle-notice",
      recipientEmail: email,
      category: "account_security",
      idempotencyKey: `onboarding-chase-${email}-${new Date().toISOString().slice(0, 13)}`,
      templateData: {
        heading: "Action needed: complete your D-Coramed verification",
        bodyText: lines.join("\n"),
        ctaUrl: "https://dcoramed.com/provider-onboarding",
        ctaLabel: "Complete my documents",
      },
    });
    if (!result.ok) throw new Error("We couldn't queue the reminder. Please retry.");
    return { ok: true };
  });

const submitSchema = z.object({
  userId: z.string().uuid().nullable().optional(),
  role: z.enum(["doctor", "nurse", "hospital_admin", "lab_admin", "pharmacy_admin", "hmo_admin"]),
  full_name: z.string().trim().min(2).max(160),
  email: z.string().trim().email().max(180),
  specialty: z.string().trim().max(120).optional().or(z.literal("")),
  is_consultant: z.boolean().optional(),
  values: z.record(z.string(), z.string().max(400)).default({}),
});

/**
 * Admin-side intake. Lets a verification officer capture a nurse's, lab's or
 * hospital's registration numbers and documents on their behalf and drop the
 * file straight into the pending review queue.
 */
export const adminSubmitOnboarding = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => submitSchema.parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const spec = roleProfile(onboardingRoleFor(data.role));
    const payload: Record<string, unknown> = {
      full_name: data.full_name,
      email: data.email.toLowerCase(),
      provider_type: spec.isFacility ? "hospital_facility" : "independent_doctor",
      verification_status: "pending",
      is_active: true,
    };
    if (data.specialty) payload["specialty"] = data.specialty;
    if (typeof data.is_consultant === "boolean") payload["is_consultant"] = data.is_consultant;
    if (data.userId) payload["user_id"] = data.userId;

    const allowed = new Set<string>([
      ...spec.identifiers.map((i) => i.field),
      ...spec.documents.map((d2) => d2.field),
    ]);
    for (const [field, value] of Object.entries(data.values)) {
      if (allowed.has(field) && value.trim()) payload[field] = value.trim();
    }

    let existing: any = null;
    if (data.userId) {
      const { data: byUser } = await supabaseAdmin
        .from("providers").select("id").eq("user_id", data.userId).maybeSingle();
      existing = byUser;
    }
    if (!existing) {
      const { data: byEmail } = await supabaseAdmin
        .from("providers").select("id").eq("email", String(payload["email"])).maybeSingle();
      existing = byEmail;
    }

    if (existing) {
      const { error } = await supabaseAdmin.from("providers").update(payload as any).eq("id", existing.id);
      if (error) throw new Error(error.message);
      return { id: existing.id as string, created: false };
    }

    // providers.bank_code / nuban_account_number are NOT NULL; the applicant
    // supplies real payout details later, so seed blanks on admin intake.
    const { data: inserted, error } = await supabaseAdmin
      .from("providers")
      .insert({ bank_code: "", nuban_account_number: "", ...payload } as any)
      .select("id").single();
    if (error) throw new Error(error.message);
    return { id: inserted.id as string, created: true };
  });
