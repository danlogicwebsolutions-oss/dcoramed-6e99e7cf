import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/**
 * Staff accounts created by a hospital administrator.
 *
 * A hospital administrator owns exactly one hospital and every account created
 * here is bound to that hospital: the login is created with a temporary
 * password, given the platform role that matches the job role, and linked to a
 * `hospital_staff` row so the workflow screens are scoped to that hospital.
 */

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

/** Job role → platform account role, which decides the portal they land in. */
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

/** Where each job role starts work after signing in. */
export const WORKSTATION_FOR_JOB: Record<string, string> = {
  hospital_admin: "/hospital",
  receptionist: "/hospital-reception",
  cashier: "/hospital-reception",
  records_officer: "/hospital-reception",
  accountant: "/hospital-accounts",
  nhis_front_desk: "/hospital-reception",
  billing_officer: "/hospital-billing",
  nhis_billing_officer: "/hospital-billing",
  nurse: "/hospital-nurse",
  doctor: "/hospital-doctor",
  lab_scientist: "/hospital-diagnostics",
  radiographer: "/hospital-radiology",
  pharmacist: "/hospital-pharmacy",
};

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
  if (!staff) throw new Error("Only a hospital administrator can manage staff accounts.");
  return { name: hospital.name };
}

/** Readable temporary password the admin can hand over verbally. */
function temporaryPassword(): string {
  const letters = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const lower = "abcdefghijkmnopqrstuvwxyz";
  const digits = "23456789";
  const pick = (set: string, n: number) =>
    Array.from({ length: n }, () => set[Math.floor(Math.random() * set.length)]).join("");
  return `${pick(letters, 2)}${pick(lower, 5)}-${pick(digits, 4)}`;
}

/**
 * Creates (or re-links) a staff login for this hospital and returns the
 * temporary password once so the administrator can pass it to the staff member.
 */
export const createHospitalStaffAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    z
      .object({
        hospitalId: z.string().uuid(),
        email: z.string().email(),
        fullName: z.string().trim().min(2).max(120),
        phone: z.string().trim().min(1, "Phone number is required").max(30),
        jobRole: z.enum(JOB_ROLE_VALUES),
        departmentId: z.string().uuid(),
      })
      .parse(data),
  )
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const hospital = await assertHospitalAdmin(context.supabase as never, data.hospitalId, context.userId);
    const { data: department, error: departmentError } = await context.supabase
      .from("hospital_departments").select("id").eq("id", data.departmentId)
      .eq("hospital_id", data.hospitalId).maybeSingle();
    if (departmentError || !department) throw new Error("Select a department belonging to this hospital.");

    const email = data.email.trim().toLowerCase();
    const appRole = APP_ROLE_FOR_JOB[data.jobRole] ?? "hospital_staff";
    const password = temporaryPassword();

    // Reuse an existing login when the person already has a D-Coramed account.
    const { data: existingStaffRows } = await supabaseAdmin
      .from("hospital_staff")
      .select("id, hospital_id")
      .eq("email", email)
      .limit(1);
    const existingStaff = existingStaffRows?.[0];
    if (existingStaff) {
      throw new Error(
        existingStaff.hospital_id === data.hospitalId
          ? "This email is already a staff account here. Use “Add role” on that staff member instead."
          : "This email already belongs to a staff member at another hospital. Use a different email.",
      );
    }

    let userId: string | null = null;
    let created = false;

    const { data: createdUser, error: createErr } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: data.fullName.trim(), phone: data.phone?.trim() || null },
    });

    if (createErr) {
      if (/already|registered|exists/i.test(createErr.message)) {
        throw new Error("This email is already used by a D-CORAMED account. Please use a different email for this staff member.");
      }
      throw new Error(createErr.message);
    } else {
      userId = createdUser.user?.id ?? null;
      created = true;
    }
    if (!userId) throw new Error("The staff login could not be created.");

    await supabaseAdmin
      .from("profiles")
      .upsert({ id: userId, full_name: data.fullName.trim(), phone: data.phone?.trim() || null }, { onConflict: "id" });

    const { error: roleErr } = await supabaseAdmin
      .from("user_roles")
      .upsert({ user_id: userId, role: appRole as never }, { onConflict: "user_id,role" });
    if (roleErr) throw new Error(roleErr.message);

    // hospital_staff has no (hospital_id, user_id) unique constraint — its
    // unique key includes job_role — so resolve any existing row by hand
    // instead of relying on ON CONFLICT.
    const staffRow = {
      hospital_id: data.hospitalId,
      user_id: userId,
      department_id: data.departmentId,
      phone: data.phone,
      job_role: data.jobRole as never,
      full_name: data.fullName.trim(),
      email,
      is_active: true,
    };

    const { data: priorRows } = await supabaseAdmin
      .from("hospital_staff")
      .select("id")
      .eq("hospital_id", data.hospitalId)
      .eq("user_id", userId)
      .limit(1);
    const prior = priorRows?.[0];

    const { error: staffErr } = prior
      ? await supabaseAdmin.from("hospital_staff").update(staffRow).eq("id", prior.id)
      : await supabaseAdmin.from("hospital_staff").insert(staffRow);
    if (staffErr) throw new Error(staffErr.message);

    let emailed = false;
    try {
      const { sendServerEmail } = await import("@/lib/email/enqueue.server");
      const res = await sendServerEmail({
        templateName: "hospital-invite",
        recipientEmail: email,
        idempotencyKey: `hospital-staff-account:${userId}:${Date.now()}`,
        category: "operational",
        templateData: {
          hospitalName: hospital.name,
          roleLabel: JOB_ROLE_LABELS[data.jobRole] ?? "staff member",
          fullName: data.fullName.trim(),
          joinUrl: `${(process.env['PUBLIC_SITE_URL'] || "https://www.dcoramed.com").replace(/\/$/, "")}/auth`,
          loginEmail: email,
          tempPassword: created ? password : "",
          workstationLabel: JOB_ROLE_LABELS[data.jobRole] ?? "staff member",
        },
      });
      emailed = res.ok;
    } catch {
      emailed = false;
    }

    let texted = false;
    if (data.phone?.trim()) {
      try {
        const { sendSms } = await import("@/lib/sms.server");
        const site = (process.env['PUBLIC_SITE_URL'] || "https://dcoramed.com").replace(/\/$/, "");
        texted = await sendSms({
          to: data.phone,
          template: "hospital_staff_welcome",
          recipientUserId: userId,
          body: created
            ? `Welcome to D-CORAMED! You've been added to ${hospital.name} as ${JOB_ROLE_LABELS[data.jobRole] ?? "staff"}. Login: ${email} | Password: ${password} | Sign in: ${site}/auth`
            : `D-CORAMED: You've been added to ${hospital.name} as ${JOB_ROLE_LABELS[data.jobRole] ?? "staff"}. Sign in with your existing account at ${site}/auth`,
        });
      } catch {
        texted = false;
      }
    }

    return {
      ok: true,
      texted,
      created,
      emailed,
      email,
      password: created ? password : null,
      appRole,
      workstation: WORKSTATION_FOR_JOB[data.jobRole] ?? "/hospital",
    };
  });

/** Issues a new temporary password for an existing staff account. */
export const resetHospitalStaffPassword = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ staffId: z.string().uuid(), password: z.string().min(12).max(128).optional() }).parse(data))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: staff, error } = await supabaseAdmin
      .from("hospital_staff")
      .select("id, hospital_id, user_id, email, full_name, job_role")
      .eq("id", data.staffId)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!staff?.user_id) throw new Error("This staff member has not accepted their account yet.");

    await assertHospitalAdmin(context.supabase as never, staff.hospital_id, context.userId);

    const password = data.password ?? temporaryPassword();
    const { error: updErr } = await supabaseAdmin.auth.admin.updateUserById(staff.user_id, { password });
    if (updErr) throw new Error(updErr.message);

    // Send the new sign-in details to the staff member's own inbox.
    let emailed = false;
    if (staff.email) {
      try {
        const { data: hospitalRow } = await supabaseAdmin
          .from("hospitals").select("name").eq("id", staff.hospital_id).maybeSingle();
        const { sendServerEmail } = await import("@/lib/email/enqueue.server");
        const res = await sendServerEmail({
          templateName: "hospital-invite",
          recipientEmail: staff.email,
          idempotencyKey: `hospital-staff-reset:${staff.id}:${Date.now()}`,
          category: "account_security",
          templateData: {
            hospitalName: hospitalRow?.name ?? "your hospital",
            roleLabel: JOB_ROLE_LABELS[String(staff.job_role)] ?? "staff member",
            fullName: staff.full_name ?? undefined,
            joinUrl: `${(process.env['PUBLIC_SITE_URL'] || "https://www.dcoramed.com").replace(/\/$/, "")}/auth`,
            loginEmail: staff.email,
            tempPassword: password,
          },
        });
        emailed = res.ok;
      } catch {
        emailed = false;
      }
    }

    return { ok: true, email: staff.email, password, emailed };
  });

/** Changes the job role (and matching portal access) of a staff member. */
export const changeHospitalStaffRole = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    z
      .object({
        staffId: z.string().uuid(),
        jobRole: z.enum(JOB_ROLE_VALUES),
        departmentId: z.string().uuid().nullable().optional(),
      })
      .parse(data),
  )
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: staff, error } = await supabaseAdmin
      .from("hospital_staff")
      .select("id, hospital_id, user_id, job_role")
      .eq("id", data.staffId)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!staff) throw new Error("Staff member not found.");

    await assertHospitalAdmin(context.supabase as never, staff.hospital_id, context.userId);

    const { error: updErr } = await supabaseAdmin
      .from("hospital_staff")
      .update({
        job_role: data.jobRole as never,
        ...(data.departmentId !== undefined ? { department_id: data.departmentId } : {}),
      })
      .eq("id", staff.id);
    if (updErr) throw new Error(updErr.message);

    if (staff.user_id) {
      const nextRole = APP_ROLE_FOR_JOB[data.jobRole] ?? "hospital_staff";
      const prevRole = APP_ROLE_FOR_JOB[staff.job_role as string];
      await supabaseAdmin.from("user_roles").upsert(
        { user_id: staff.user_id, role: nextRole as never },
        { onConflict: "user_id,role" },
      );
      // Drop the old portal role unless another job at this account still needs it.
      if (prevRole && prevRole !== nextRole) {
        await dropAppRoleIfUnused(supabaseAdmin, staff.user_id, prevRole);
      }
    }

    return { ok: true, workstation: WORKSTATION_FOR_JOB[data.jobRole] ?? "/hospital" };
  });

async function dropAppRoleIfUnused(admin: any, userId: string, appRole: string) {
  const { data: rows } = await admin.from("hospital_staff").select("job_role").eq("user_id", userId);
  const stillUsed = (rows ?? []).some((r: { job_role: string }) => APP_ROLE_FOR_JOB[r.job_role] === appRole);
  if (!stillUsed) await admin.from("user_roles").delete().eq("user_id", userId).eq("role", appRole);
}

/** Gives an existing staff member an extra job role on top of their current one. */
export const addHospitalStaffRole = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    z.object({ staffId: z.string().uuid(), jobRole: z.enum(JOB_ROLE_VALUES) }).parse(data),
  )
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: staff } = await supabaseAdmin
      .from("hospital_staff")
      .select("id, hospital_id, user_id, department_id, full_name, email")
      .eq("id", data.staffId)
      .maybeSingle();
    if (!staff) throw new Error("Staff member not found.");
    await assertHospitalAdmin(context.supabase as never, staff.hospital_id, context.userId);

    let dup = supabaseAdmin.from("hospital_staff").select("id").eq("hospital_id", staff.hospital_id).eq("job_role", data.jobRole as never);
    dup = staff.user_id ? dup.eq("user_id", staff.user_id) : dup.eq("email", staff.email);
    const { data: existing } = await dup.limit(1);
    if (existing && existing.length) throw new Error("This staff member already has that role.");

    const { error } = await supabaseAdmin.from("hospital_staff").insert({
      hospital_id: staff.hospital_id,
      user_id: staff.user_id,
      department_id: staff.department_id,
      job_role: data.jobRole as never,
      full_name: staff.full_name,
      email: staff.email,
      is_active: true,
    });
    if (error) throw new Error(error.message);

    if (staff.user_id) {
      await supabaseAdmin
        .from("user_roles")
        .upsert({ user_id: staff.user_id, role: (APP_ROLE_FOR_JOB[data.jobRole] ?? "hospital_staff") as never }, { onConflict: "user_id,role" });
    }
    return { ok: true };
  });

/** Removes one extra job role from a staff member who holds more than one. */
export const removeHospitalStaffRole = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ staffId: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: staff } = await supabaseAdmin
      .from("hospital_staff")
      .select("id, hospital_id, user_id, email, job_role")
      .eq("id", data.staffId)
      .maybeSingle();
    if (!staff) throw new Error("Staff member not found.");
    await assertHospitalAdmin(context.supabase as never, staff.hospital_id, context.userId);

    let q = supabaseAdmin.from("hospital_staff").select("id").eq("hospital_id", staff.hospital_id);
    q = staff.user_id ? q.eq("user_id", staff.user_id) : q.eq("email", staff.email);
    const { data: all } = await q;
    if ((all ?? []).length < 2) throw new Error("This is their only role — change it instead of removing it.");

    const { error } = await supabaseAdmin.from("hospital_staff").delete().eq("id", staff.id);
    if (error) throw new Error(error.message);
    if (staff.user_id) {
      const appRole = APP_ROLE_FOR_JOB[staff.job_role as string];
      if (appRole) await dropAppRoleIfUnused(supabaseAdmin, staff.user_id, appRole);
    }
    return { ok: true };
  });
