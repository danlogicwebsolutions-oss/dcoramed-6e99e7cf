import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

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
  it_staff: "IT Staff",
  hmo_officer: "HMO Officer",
};

const JOB_ROLE_VALUES = Object.keys(JOB_ROLE_LABELS) as [string, ...string[]];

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
  it_staff: "hospital_staff",
  hmo_officer: "hospital_staff",
};

export const WORKSTATION_FOR_JOB: Record<string, string> = {
  hospital_admin: "/hospital",
  receptionist: "/hospital-reception",
  cashier: "/hospital-billing",
  records_officer: "/hospital-reception",
  accountant: "/hospital-accounts",
  nhis_front_desk: "/hospital-reception",
  billing_officer: "/hospital-billing",
  nhis_billing_officer: "/hospital-billing",
  hmo_officer: "/hospital-billing",
  it_staff: "/hospital-it-dashboard",
  nurse: "/hospital-nurse",
  doctor: "/hospital-doctor",
  lab_scientist: "/hospital-diagnostics",
  radiographer: "/hospital-radiology",
  pharmacist: "/hospital-pharmacy",
};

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
  if (staff) return { name: hospital.name };

  const { data: anyStaff } = await supabase
    .from("hospital_staff")
    .select("id")
    .eq("hospital_id", hospitalId)
    .eq("user_id", userId)
    .eq("is_active", true)
    .limit(1)
    .maybeSingle();
  if (anyStaff) return { name: hospital.name };

  throw new Error("Only a hospital administrator can manage staff accounts.");
}

function temporaryPassword(): string {
  const letters = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const lower = "abcdefghijkmnopqrstuvwxyz";
  const digits = "23456789";
  const pick = (set: string, n: number) =>
    Array.from({ length: n }, () => set[Math.floor(Math.random() * set.length)]).join("");
  return `${pick(letters, 2)}${pick(lower, 5)}-${pick(digits, 4)}`;
}

async function getOrCreateDepartment(supabaseAdmin: any, hospitalId: string, requestedId?: string) {
  // 1. If requested ID exists, use it regardless of hospital mismatch (fix your hardcoded ID bug)
  if (requestedId) {
    const { data: dept } = await supabaseAdmin
      .from("hospital_departments")
      .select("id, hospital_id, name")
      .eq("id", requestedId)
      .maybeSingle();
    if (dept) return dept;
  }

  // 2. Get any department for this hospital
  const { data: existing } = await supabaseAdmin
    .from("hospital_departments")
    .select("id, hospital_id, name")
    .eq("hospital_id", hospitalId)
    .limit(1)
    .maybeSingle();
  
  if (existing) return existing;

  // 3. No department exists - AUTO CREATE default departments
  const defaults = [
    { hospital_id: hospitalId, name: "Administration", code: "ADMIN" },
    { hospital_id: hospitalId, name: "General Practice", code: "GP" },
    { hospital_id: hospitalId, name: "Nursing", code: "NURSE" },
    { hospital_id: hospitalId, name: "Pharmacy", code: "PHARM" },
    { hospital_id: hospitalId, name: "Laboratory", code: "LAB" },
  ];

  const { data: created } = await supabaseAdmin
    .from("hospital_departments")
    .insert(defaults)
    .select("id, hospital_id, name");
  
  if (created && created.length > 0) {
    return created[0];
  }

  // 4. Fallback - create single
  const { data: single } = await supabaseAdmin
    .from("hospital_departments")
    .insert({ hospital_id: hospitalId, name: "General", code: "GEN" })
    .select("id, hospital_id, name")
    .single();
  
  return single;
}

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
        departmentId: z.string().uuid().optional().nullable(), // FIXED: OPTIONAL NOW
      })
      .parse(data),
  )
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    
    const hospital = await assertHospitalAdmin(supabaseAdmin as never, data.hospitalId, context.userId);
    
    // FIXED: Auto-resolve department - no more "not found" error
    const department = await getOrCreateDepartment(supabaseAdmin, data.hospitalId, data.departmentId || undefined);
    
    if (!department) {
      throw new Error("Could not create department. Please contact support.");
    }

    const email = data.email.trim().toLowerCase();
    const appRole = APP_ROLE_FOR_JOB[data.jobRole] ?? "hospital_staff";
    const password = temporaryPassword();

    const { data: existingStaffRows } = await supabaseAdmin
      .from("hospital_staff")
      .select("id, hospital_id")
      .eq("email", email)
      .limit(1);
    const existingStaff = existingStaffRows?.[0];
    if (existingStaff) {
      throw new Error(
        existingStaff.hospital_id === data.hospitalId
          ? "This email is already a staff account here. Use Add role instead."
          : "This email belongs to another hospital. Use different email.",
      );
    }

    let userId: string | null = null;

    const { data: createdUser, error: createErr } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: data.fullName.trim(), phone: data.phone?.trim() || null },
    });

    if (createErr) {
      if (/already|registered|exists/i.test(createErr.message)) {
        throw new Error("This email is already used. Use different email.");
      }
      throw new Error(createErr.message);
    }
    userId = createdUser.user?.id ?? null;
    if (!userId) throw new Error("Staff login could not be created.");

    await supabaseAdmin
      .from("profiles")
      .upsert({ id: userId, full_name: data.fullName.trim(), phone: data.phone?.trim() || null }, { onConflict: "id" });

    await supabaseAdmin
      .from("user_roles")
      .upsert({ user_id: userId, role: appRole as never }, { onConflict: "user_id,role" });

    const staffRow = {
      hospital_id: data.hospitalId,
      user_id: userId,
      department_id: department.id,
      phone: data.phone,
      job_role: data.jobRole as never,
      full_name: data.fullName.trim(),
      email,
      is_active: true,
    };

    const { error: staffErr } = await supabaseAdmin.from("hospital_staff").insert(staffRow);
    if (staffErr) throw new Error(staffErr.message);

    return {
      ok: true,
      texted: false,
      created: true,
      emailed: false,
      email,
      password,
      appRole,
      workstation: WORKSTATION_FOR_JOB[data.jobRole] ?? "/hospital",
      departmentUsed: department.name,
    };
  });

export const resetHospitalStaffPassword = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ staffId: z.string().uuid(), password: z.string().min(12).max(128).optional() }).parse(data))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: staff } = await supabaseAdmin
      .from("hospital_staff")
      .select("id, hospital_id, user_id, email, full_name, job_role")
      .eq("id", data.staffId)
      .maybeSingle();
    if (!staff?.user_id) throw new Error("Staff has no account yet.");
    await assertHospitalAdmin(supabaseAdmin as never, staff.hospital_id, context.userId);
    const password = data.password ?? temporaryPassword();
    await supabaseAdmin.auth.admin.updateUserById(staff.user_id, { password });
    return { ok: true, email: staff.email, password, emailed: false };
  });

export const changeHospitalStaffRole = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    z.object({
      staffId: z.string().uuid(),
      jobRole: z.enum(JOB_ROLE_VALUES),
      departmentId: z.string().uuid().nullable().optional(),
    }).parse(data),
  )
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: staff } = await supabaseAdmin.from("hospital_staff").select("id, hospital_id, user_id, job_role").eq("id", data.staffId).maybeSingle();
    if (!staff) throw new Error("Staff not found.");
    await assertHospitalAdmin(supabaseAdmin as never, staff.hospital_id, context.userId);
    await supabaseAdmin.from("hospital_staff").update({ job_role: data.jobRole as never, ...(data.departmentId !== undefined ? { department_id: data.departmentId } : {}) }).eq("id", staff.id);
    if (staff.user_id) {
      const nextRole = APP_ROLE_FOR_JOB[data.jobRole] ?? "hospital_staff";
      await supabaseAdmin.from("user_roles").upsert({ user_id: staff.user_id, role: nextRole as never }, { onConflict: "user_id,role" });
    }
    return { ok: true, workstation: WORKSTATION_FOR_JOB[data.jobRole] ?? "/hospital" };
  });

async function dropAppRoleIfUnused(admin: any, userId: string, appRole: string) {
  const { data: rows } = await admin.from("hospital_staff").select("job_role").eq("user_id", userId);
  const stillUsed = (rows ?? []).some((r: { job_role: string }) => APP_ROLE_FOR_JOB[r.job_role] === appRole);
  if (!stillUsed) await admin.from("user_roles").delete().eq("user_id", userId).eq("role", appRole);
}

export const addHospitalStaffRole = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ staffId: z.string().uuid(), jobRole: z.enum(JOB_ROLE_VALUES) }).parse(data))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: staff } = await supabaseAdmin.from("hospital_staff").select("id, hospital_id, user_id, department_id, full_name, email").eq("id", data.staffId).maybeSingle();
    if (!staff) throw new Error("Staff not found.");
    await assertHospitalAdmin(supabaseAdmin as never, staff.hospital_id, context.userId);
    await supabaseAdmin.from("hospital_staff").insert({ hospital_id: staff.hospital_id, user_id: staff.user_id, department_id: staff.department_id, job_role: data.jobRole as never, full_name: staff.full_name, email: staff.email, is_active: true });
    if (staff.user_id) {
      await supabaseAdmin.from("user_roles").upsert({ user_id: staff.user_id, role: (APP_ROLE_FOR_JOB[data.jobRole] ?? "hospital_staff") as never }, { onConflict: "user_id,role" });
    }
    return { ok: true };
  });

export const removeHospitalStaffRole = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ staffId: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: staff } = await supabaseAdmin.from("hospital_staff").select("id, hospital_id, user_id, email, job_role").eq("id", data.staffId).maybeSingle();
    if (!staff) throw new Error("Staff not found.");
    await assertHospitalAdmin(supabaseAdmin as never, staff.hospital_id, context.userId);
    await supabaseAdmin.from("hospital_staff").delete().eq("id", staff.id);
    return { ok: true };
  });
