import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/**
 * Accepts a hospital staff invitation for the signed-in user.
 * The invite email must match the account email, and the invite must still be
 * pending and unexpired. Staff rows are written with the service role because
 * only hospital administrators may insert into hospital_staff directly.
 */
export const acceptHospitalInvite = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ token: z.string().min(10) }).parse(data))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: invite, error } = await supabaseAdmin
      .from("hospital_staff_invites")
      .select("id, hospital_id, department_id, email, full_name, job_role, status, expires_at")
      .eq("token", data.token)
      .maybeSingle();

    if (error) throw new Error(error.message);
    if (!invite) throw new Error("This invitation link is not valid.");
    if (invite.status !== "pending") throw new Error("This invitation has already been used or revoked.");
    if (new Date(invite.expires_at) < new Date()) throw new Error("This invitation has expired. Ask your hospital admin for a new one.");

    const email = (context.claims?.email as string | undefined)?.toLowerCase() ?? "";
    if (!email || email !== invite.email.toLowerCase()) {
      throw new Error(`This invitation was sent to ${invite.email}. Sign in with that email to accept it.`);
    }

    const { error: staffErr } = await supabaseAdmin
      .from("hospital_staff")
      .upsert(
        {
          hospital_id: invite.hospital_id,
          user_id: context.userId,
          department_id: invite.department_id,
          job_role: invite.job_role,
          full_name: invite.full_name ?? email,
          email,
          is_active: true,
        },
        { onConflict: "hospital_id,user_id" },
      );
    if (staffErr) throw new Error(staffErr.message);

    // The invitee also needs the matching account role, otherwise the portal
    // guard keeps them on the patient dashboard after accepting.
    const appRole = APP_ROLE_FOR_JOB[invite.job_role] ?? "hospital_staff";
    await supabaseAdmin
      .from("user_roles")
      .upsert({ user_id: context.userId, role: appRole as never }, { onConflict: "user_id,role" });

    await supabaseAdmin
      .from("hospital_staff_invites")
      .update({ status: "accepted", accepted_by: context.userId, accepted_at: new Date().toISOString() })
      .eq("id", invite.id);

    return {
      ok: true,
      hospitalId: invite.hospital_id,
      jobRole: invite.job_role,
      appRole,
      workstation: WORKSTATION_FOR_JOB[invite.job_role] ?? "/hospital-reception",
    };
  });

/** Job role inside a hospital → D-Coramed account role that unlocks the portal. */
const APP_ROLE_FOR_JOB: Record<string, string> = {
  hospital_admin: "hospital_admin",
  doctor: "doctor",
  nurse: "nurse",
  pharmacist: "pharmacy_admin",
  lab_scientist: "lab_admin",
  radiographer: "lab_admin",
  receptionist: "hospital_staff",
  cashier: "hospital_staff",
  records_officer: "hospital_staff",
  accountant: "hospital_staff",
  nhis_front_desk: "hospital_staff",
  billing_officer: "hospital_staff",
  nhis_billing_officer: "hospital_staff",
};

/** Where each hospital job role starts work after accepting the invitation. */
const WORKSTATION_FOR_JOB: Record<string, string> = {
  hospital_admin: "/hospital",
  doctor: "/hospital-doctor",
  nurse: "/hospital-nurse-dashboard",
  pharmacist: "/hospital-pharmacy",
  lab_scientist: "/hospital-diagnostics",
  radiographer: "/hospital-diagnostics",
  receptionist: "/hospital-reception",
  cashier: "/hospital-reception",
  records_officer: "/hospital-reception",
  accountant: "/hospital-accounts",
  nhis_front_desk: "/hospital-reception",
  billing_officer: "/hospital-billing",
  nhis_billing_officer: "/hospital-billing",
};

const JOB_ROLE_LABELS: Record<string, string> = {
  hospital_admin: "Hospital administrator",
  receptionist: "Receptionist",
  nurse: "Nurse",
  doctor: "Doctor",
  lab_scientist: "Lab scientist",
  radiographer: "Radiographer",
  pharmacist: "Pharmacist",
  cashier: "Cashier / billing",
  records_officer: "Records officer",
  accountant: "Accountant",
  nhis_front_desk: "NHIS front desk officer",
  billing_officer: "Billing officer",
  nhis_billing_officer: "NHIS billing officer",
};

const JOB_ROLE_VALUES = Object.keys(JOB_ROLE_LABELS) as [string, ...string[]];

function siteUrl(): string {
  return (process.env['PUBLIC_SITE_URL'] || "https://www.dcoramed.com").replace(/\/$/, "");
}

/** Confirms the signed-in user administers this hospital. Throws otherwise. */
async function assertHospitalAdmin(
  supabase: { from: (t: string) => any },
  hospitalId: string,
  userId: string,
): Promise<{ name: string }> {
  const { data: hospital } = await supabase
    .from("hospitals")
    .select("id, name, owner_user_id")
    .eq("id", hospitalId)
    .maybeSingle();
  if (!hospital) throw new Error("Hospital not found.");
  if (hospital.owner_user_id === userId) return { name: hospital.name };

  const { data: staff } = await supabase
    .from("hospital_staff")
    .select("id")
    .eq("hospital_id", hospitalId)
    .eq("user_id", userId)
    .eq("job_role", "hospital_admin")
    .eq("is_active", true)
    .maybeSingle();
  if (!staff) throw new Error("Only a hospital administrator can invite staff.");
  return { name: hospital.name };
}

/**
 * Creates a staff invitation and emails the one-time join link to the invitee.
 * The invite row is the source of truth; the email is best-effort so a mail
 * outage never loses the invitation (the admin can copy the link instead).
 */
export const sendHospitalInvite = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    z
      .object({
        hospitalId: z.string().uuid(),
        email: z.string().email(),
        fullName: z.string().trim().max(120).optional(),
        jobRole: z.enum(JOB_ROLE_VALUES),
        departmentId: z.string().uuid().nullable().optional(),
      })
      .parse(data),
  )
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const hospital = await assertHospitalAdmin(context.supabase as never, data.hospitalId, context.userId);

    if (data.departmentId) {
      const { data: dept } = await supabaseAdmin
        .from("hospital_departments").select("id")
        .eq("id", data.departmentId).eq("hospital_id", data.hospitalId).maybeSingle();
      if (!dept) throw new Error("That department does not belong to this hospital.");
    }

    const email = data.email.trim().toLowerCase();
    const { data: invite, error } = await supabaseAdmin
      .from("hospital_staff_invites")
      .insert({
        hospital_id: data.hospitalId,
        email,
        full_name: data.fullName?.trim() || null,
        job_role: data.jobRole as never,
        department_id: data.departmentId ?? null,
        invited_by: context.userId,
      })
      .select("id, token, job_role, full_name, email")
      .single();
    if (error) throw new Error(error.message);

    const emailed = await deliverInvite(invite, hospital.name);
    return { ok: true, token: invite.token, emailed };
  });

/** Minimum gap between two invitation emails to the same invite. */
const RESEND_COOLDOWN_SECONDS = 120;
/** Total invitation emails allowed per invite (first send included). */
const RESEND_MAX_SENDS = 5;

/** Re-sends the invitation email for a pending invite, at a limited pace. */
export const resendHospitalInvite = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ inviteId: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: invite, error } = await supabaseAdmin
      .from("hospital_staff_invites")
      .select("id, token, job_role, full_name, email, hospital_id, status, last_sent_at, send_count")
      .eq("id", data.inviteId)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!invite) throw new Error("Invitation not found.");
    if (invite.status !== "pending") throw new Error("Only pending invitations can be re-sent.");

    const hospital = await assertHospitalAdmin(context.supabase as never, invite.hospital_id, context.userId);

    const sendCount = Number(invite.send_count ?? 1);
    if (sendCount >= RESEND_MAX_SENDS) {
      throw new Error(
        `This invitation has already been emailed ${sendCount} times. Copy the join link and share it directly, or revoke it and create a new invitation.`,
      );
    }
    const lastSent = invite.last_sent_at ? new Date(invite.last_sent_at).getTime() : 0;
    const waitSeconds = Math.ceil((lastSent + RESEND_COOLDOWN_SECONDS * 1000 - Date.now()) / 1000);
    if (waitSeconds > 0) {
      throw new Error(`Please wait ${waitSeconds} second${waitSeconds === 1 ? "" : "s"} before sending this invitation again.`);
    }

    const emailed = await deliverInvite(invite, hospital.name);
    if (!emailed) throw new Error("The invitation email could not be sent. Share the join link instead.");

    const now = new Date().toISOString();
    await supabaseAdmin
      .from("hospital_staff_invites")
      .update({ last_sent_at: now, send_count: sendCount + 1 })
      .eq("id", invite.id);

    return {
      ok: true,
      sendCount: sendCount + 1,
      remaining: RESEND_MAX_SENDS - (sendCount + 1),
      nextAllowedAt: new Date(Date.now() + RESEND_COOLDOWN_SECONDS * 1000).toISOString(),
    };
  });


async function deliverInvite(
  invite: { id: string; token: string; job_role: string; full_name: string | null; email: string },
  hospitalName: string,
): Promise<boolean> {
  const { sendServerEmail } = await import("@/lib/email/enqueue.server");
  const joinUrl = `${siteUrl()}/hospital-join?token=${invite.token}`;
  const res = await sendServerEmail({
    templateName: "hospital-invite",
    recipientEmail: invite.email,
    idempotencyKey: `hospital-invite:${invite.id}:${invite.token.slice(0, 12)}`,
    category: "operational",
    templateData: {
      hospitalName,
      roleLabel: JOB_ROLE_LABELS[invite.job_role] ?? "staff member",
      fullName: invite.full_name ?? undefined,
      joinUrl,
      inviteCode: invite.token,
    },
  });
  return res.ok;
}
