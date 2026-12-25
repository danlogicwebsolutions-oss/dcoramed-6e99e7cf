import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

// Only an active hospital administrator (or the hospital owner) may manage that hospital's staff.
async function assertHospitalAdmin(supabase: any, userId: string, hospitalId: string) {
  const { data: rows } = await supabase.from("hospital_staff").select("id").eq("hospital_id", hospitalId).eq("user_id", userId).eq("job_role", "hospital_admin").eq("is_active", true).maybeSingle();
  if (rows) return;
  const { data: owned } = await supabase.from("hospitals").select("id").eq("id", hospitalId).eq("owner_user_id", userId).maybeSingle();
  if (owned) return;
  throw new Error("Only this hospital's administrator can manage staff.");
}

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

// ===== FIX: map to SPECIFIC role, not just hospital_staff =====
// Every staff gets hospital_staff + their specific role. Never only hospital_staff.
// Before: nhis_front_desk -> hospital_staff (lost real role, station guard blocked them)
// After:  nhis_front_desk -> nhis_front_desk (+ hospital_staff added separately)
const APP_ROLE_FOR_JOB: Record<string, string> = {
  hospital_admin: "hospital_admin",
  doctor: "doctor",
  nurse: "nurse",
  pharmacist: "pharmacy_admin",
  lab_scientist: "lab_admin",
  radiographer: "radiology_admin",
  receptionist: "front_desk",
  cashier: "billing_officer",
  records_officer: "front_desk",
  accountant: "billing_officer",
  nhis_front_desk: "nhis_front_desk",
  billing_officer: "billing_officer",
  nhis_billing_officer: "nhis_billing_officer",
  it_staff: "hospital_it",
  hmo_officer: "hmo_officer",
};

export const WORKSTATION_FOR_JOB: Record<string, string> = {
  hospital_admin: "/hospital-admin",
  receptionist: "/hospital-reception",
  cashier: "/hospital-billing",
  records_officer: "/hospital-reception",
  accountant: "/hospital-accounts",
  nhis_front_desk: "/hospital-billing",
  billing_officer: "/hospital-billing",
  nhis_billing_officer: "/hospital-billing",
  hmo_officer: "/hospital-billing",
  it_staff: "/hospital-it",
  nurse: "/hospital-nurse-dashboard",
  doctor: "/hospital-doctor",
  lab_scientist: "/hospital-lab",
  radiographer: "/hospital-radiology",
  pharmacist: "/hospital-pharmacy",
};

function temporaryPassword(): string {
  const letters = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const lower = "abcdefghijkmnopqrstuvwxyz";
  const digits = "23456789";
  const pick = (set: string, n: number) =>
    Array.from({ length: n }, () => set[Math.floor(Math.random() * set.length)]).join("");
  return `${pick(letters, 2)}${pick(lower, 5)}-${pick(digits, 4)}`;
}

async function getOrCreateDepartment(supabaseAdmin: any, hospitalId: string, requestedId?: string) {
  if (!requestedId || requestedId === "none") throw new Error("Select a department belonging to this hospital");
  const { data: requested, error } = await supabaseAdmin.from("hospital_departments").select("id, hospital_id, name").eq("id", requestedId).eq("hospital_id", hospitalId).maybeSingle();
  if (error || !requested || requested.hospital_id !== hospitalId) throw new Error("Select a department belonging to this hospital");
  return requested;
}

// FIX (pharmacy landing on reception): the handle_new_user trigger can add a
// default workstation role (e.g. front_desk) when the auth user is created.
// The old syncRoles only deleted "patient", so that stale front_desk row
// survived next to pharmacy_admin, and login could pick front_desk first.
// It also ignored upsert errors, so a failed pharmacy_admin insert was silent.
// Now: on CREATE (exclusive = true) every other workstation role is removed
// before the correct one is added, and role insert errors throw.
// Add-role / change-role call without exclusive, so multi-role staff keep
// their other roles exactly as before.
const ALL_SPECIFIC_APP_ROLES = [...new Set(Object.values(APP_ROLE_FOR_JOB))];

// Helper: give user hospital_staff + specific role, remove auto patient
async function syncRoles(supabaseAdmin: any, userId: string, jobRole: string, exclusive = false) {
  const appRole = APP_ROLE_FOR_JOB[jobRole] ?? "hospital_staff";
  // handle_new_user may have created patient - remove it
  await supabaseAdmin.from("user_roles").delete().eq("user_id", userId).eq("role", "patient");
  if (exclusive) {
    const stale = ALL_SPECIFIC_APP_ROLES.filter((r) => r !== appRole);
    if (stale.length) {
      await supabaseAdmin.from("user_roles").delete().eq("user_id", userId).in("role", stale as never[]);
    }
  }
  // Always keep generic
  const { error: genericErr } = await supabaseAdmin.from("user_roles").upsert({ user_id: userId, role: "hospital_staff" as never }, { onConflict: "user_id,role" });
  if (genericErr) throw new Error(genericErr.message);
  // Plus specific
  if (appRole !== "hospital_staff") {
    const { error: specificErr } = await supabaseAdmin.from("user_roles").upsert({ user_id: userId, role: appRole as never }, { onConflict: "user_id,role" });
    if (specificErr) throw new Error(specificErr.message);
  }
}

export const createHospitalStaffAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    z.object({
      hospitalId: z.string().uuid(),
      email: z.string().email(),
      fullName: z.string().trim().min(2).max(120),
      phone: z.string().trim().min(1, "Phone number is required").max(30),
      jobRole: z.enum(JOB_ROLE_VALUES),
      departmentId: z.string().uuid(),
      requestedRole: z.string().optional(),
    }).parse(data),
  )
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    
    await assertHospitalAdmin(context.supabase, context.userId, data.hospitalId);
    const { data: hospital } = await supabaseAdmin.from("hospitals").select("id").eq("id", data.hospitalId).maybeSingle();
    if (!hospital) throw new Error("Hospital not found.");
    
    const department = await getOrCreateDepartment(supabaseAdmin, data.hospitalId, data.departmentId || undefined);

    const email = data.email.trim().toLowerCase();
    const appRole = APP_ROLE_FOR_JOB[data.jobRole] ?? "hospital_staff";
    const password = temporaryPassword();

    const { data: existingStaffRows } = await supabaseAdmin.from("hospital_staff").select("id, hospital_id").eq("email", email).limit(1);
    const existingStaff = existingStaffRows?.[0];
    if (existingStaff) {
      throw new Error(existingStaff.hospital_id === data.hospitalId ? "This email is already a staff account here." : "This email belongs to another hospital.");
    }

    // FIX: pass requested_role so handle_new_user does NOT default to patient
    const { data: createdUser, error: createErr } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        full_name: data.fullName.trim(),
        phone: data.phone?.trim() || null,
        requested_role: appRole,
      },
    });
    if (createErr) {
      if (/already|registered|exists/i.test(createErr.message)) throw new Error("This email is already used.");
      throw new Error(createErr.message);
    }
    const userId = createdUser.user?.id ?? null;
    if (!userId) throw new Error("Staff login could not be created.");

    await supabaseAdmin.from("profiles").upsert({ id: userId, full_name: data.fullName.trim(), phone: data.phone?.trim() || null }, { onConflict: "id" });
    // FIX: hospital_staff + specific, no patient, no stale trigger role (front_desk)
    await syncRoles(supabaseAdmin, userId, data.jobRole, true);

    const staffRow = {
      hospital_id: data.hospitalId,
      user_id: userId,
      department_id: department?.id || null,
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
      created: true,
      email,
      password,
      appRole,
      workstation: WORKSTATION_FOR_JOB[data.jobRole] ?? "/hospital-admin-dashboard",
      departmentUsed: department?.name || "General",
    };
  });

export const resetHospitalStaffPassword = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ staffId: z.string().uuid(), password: z.string().min(12).max(128).optional() }).parse(data))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: staff } = await supabaseAdmin.from("hospital_staff").select("id, hospital_id, user_id, email, job_role").eq("id", data.staffId).maybeSingle();
    if (!staff) throw new Error("Staff not found.");
    await assertHospitalAdmin(context.supabase, context.userId, staff.hospital_id);
    if (!staff.user_id) throw new Error("Staff has no account yet.");
    const password = data.password ?? temporaryPassword();
    await supabaseAdmin.auth.admin.updateUserById(staff.user_id, { password });
    return { ok: true, email: staff.email, password, workstation: WORKSTATION_FOR_JOB[staff.job_role] ?? "/hospital-admin-dashboard" };
  });

export const changeHospitalStaffRole = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ staffId: z.string().uuid(), jobRole: z.enum(JOB_ROLE_VALUES), departmentId: z.string().uuid().nullable().optional() }).parse(data))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: staff } = await supabaseAdmin.from("hospital_staff").select("id, hospital_id, user_id, job_role").eq("id", data.staffId).maybeSingle();
    if (!staff) throw new Error("Staff not found.");
    await assertHospitalAdmin(context.supabase, context.userId, staff.hospital_id);
    const oldAppRole = APP_ROLE_FOR_JOB[staff.job_role] ?? "hospital_staff";
    const newAppRole = APP_ROLE_FOR_JOB[data.jobRole] ?? "hospital_staff";
    await supabaseAdmin.from("hospital_staff").update({ job_role: data.jobRole as never, ...(data.departmentId !== undefined ? { department_id: data.departmentId } : {}) }).eq("id", staff.id);
    if (staff.user_id) {
      // FIX: remove old specific role only if no other hospital_staff row still uses it
      if (oldAppRole !== newAppRole && oldAppRole !== "hospital_staff") {
        const { data: otherRows } = await supabaseAdmin.from("hospital_staff").select("id, job_role").eq("user_id", staff.user_id).neq("id", staff.id);
        const stillHasOld = (otherRows || []).some((r: any) => (APP_ROLE_FOR_JOB[r.job_role] ?? "hospital_staff") === oldAppRole);
        if (!stillHasOld) await supabaseAdmin.from("user_roles").delete().eq("user_id", staff.user_id).eq("role", oldAppRole);
      }
      await syncRoles(supabaseAdmin, staff.user_id, data.jobRole);
    }
    return { ok: true, workstation: WORKSTATION_FOR_JOB[data.jobRole] ?? "/hospital-admin-dashboard" };
  });

export const addHospitalStaffRole = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ staffId: z.string().uuid(), jobRole: z.enum(JOB_ROLE_VALUES) }).parse(data))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: staff } = await supabaseAdmin.from("hospital_staff").select("id, hospital_id, user_id, department_id, full_name, email").eq("id", data.staffId).maybeSingle();
    if (!staff) throw new Error("Staff not found.");
    await assertHospitalAdmin(context.supabase, context.userId, staff.hospital_id);
    await supabaseAdmin.from("hospital_staff").insert({ hospital_id: staff.hospital_id, user_id: staff.user_id, department_id: staff.department_id, job_role: data.jobRole as never, full_name: staff.full_name, email: staff.email, is_active: true });
    if (staff.user_id) {
      await syncRoles(supabaseAdmin, staff.user_id, data.jobRole);
    }
    return { ok: true, workstation: WORKSTATION_FOR_JOB[data.jobRole] ?? "/hospital-admin-dashboard" };
  });

export const removeHospitalStaffRole = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ staffId: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: staff } = await supabaseAdmin.from("hospital_staff").select("id, hospital_id, user_id, job_role").eq("id", data.staffId).maybeSingle();
    if (!staff) throw new Error("Staff not found.");
    await assertHospitalAdmin(context.supabase, context.userId, staff.hospital_id);
    await supabaseAdmin.from("hospital_staff").delete().eq("id", staff.id);
    // FIX: clean user_roles if no other row still has this role
    if (staff.user_id) {
      const removedApp = APP_ROLE_FOR_JOB[staff.job_role] ?? "hospital_staff";
      const { data: remaining } = await supabaseAdmin.from("hospital_staff").select("job_role").eq("user_id", staff.user_id);
      const stillHas = (remaining || []).some((r: any) => (APP_ROLE_FOR_JOB[r.job_role] ?? "hospital_staff") === removedApp);
      if (!stillHas && removedApp !== "hospital_staff") {
        await supabaseAdmin.from("user_roles").delete().eq("user_id", staff.user_id).eq("role", removedApp);
      }
      // If no staff rows left at all, remove hospital_staff too (user is no longer staff)
      if (!remaining || remaining.length === 0) {
        await supabaseAdmin.from("user_roles").delete().eq("user_id", staff.user_id).eq("role", "hospital_staff");
      }
    }
    return { ok: true };
  });
