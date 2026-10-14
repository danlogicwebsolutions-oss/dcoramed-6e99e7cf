import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

/**
 * Family accounts are managed by hospital staff only. The old public
 * "phone + last 6 digits" login has been retired because anyone who knew a
 * patient's phone number could open their family record.
 */
async function assertHospitalStaff(supabase: { from: (t: string) => any }, hospitalId: string, userId: string) {
  const { data: hospital } = await supabase.from("hospitals").select("id, owner_user_id").eq("id", hospitalId).maybeSingle();
  if (!hospital) throw new Error("Hospital not found.");
  if (hospital.owner_user_id === userId) return;
  const { data: staff } = await supabase.from("hospital_staff").select("id").eq("hospital_id", hospitalId).eq("user_id", userId).eq("is_active", true).maybeSingle();
  if (!staff) throw new Error("You are not on this hospital's staff list.");
}

async function familyHospital(familyId: string) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: fam } = await supabaseAdmin.from("hospital_families").select("id, hospital_id, family_name, family_code").eq("id", familyId).maybeSingle();
  if (!fam) throw new Error("Family not found");
  return fam;
}

export const createFamilyAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({
    hospitalId: z.string().uuid(),
    familyName: z.string().trim().min(1).max(120),
    primaryPhone: z.string().trim().min(10).max(20),
    primaryPatientName: z.string().trim().min(1).max(120),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertHospitalStaff(context.supabase as never, data.hospitalId, context.userId);
    const { supabaseAdmin: admin } = await import("@/integrations/supabase/client.server");
    const phone = data.primaryPhone.replace(/\D/g, "");
    if (phone.length < 10) throw new Error("Invalid phone");
    const { data: ex } = await admin.from("hospital_families").select("id").eq("hospital_id", data.hospitalId).eq("primary_phone", phone).maybeSingle();
    if (ex) throw new Error("Family exists");
    let pid: string;
    const { data: pat } = await admin.from("hospital_patients").select("id").eq("hospital_id", data.hospitalId).eq("phone", phone).maybeSingle();
    if (pat) pid = pat.id;
    else {
      const { data: np, error } = await admin.from("hospital_patients").insert({ hospital_id: data.hospitalId, full_name: data.primaryPatientName, phone, mrn: "HBN-" + phone.slice(-6) + "-" + Date.now().toString().slice(-4) } as never).select("id").single();
      if (error || !np) throw new Error(error?.message ?? "Could not create patient");
      pid = (np as { id: string }).id;
    }
    const { data: fam, error: fe } = await admin.from("hospital_families").insert({ hospital_id: data.hospitalId, family_name: data.familyName, primary_phone: phone }).select("*").single();
    if (fe || !fam) throw new Error(fe?.message ?? "Could not create family");
    await admin.from("hospital_family_members").insert({ family_id: fam.id, patient_id: pid, relationship: "self", is_primary: true } as never);
    await admin.from("hospital_patients").update({ family_id: fam.id } as never).eq("id", pid);
    return { family: fam, patientId: pid };
  });

export const addFamilyMember = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({
    familyId: z.string().uuid(),
    fullName: z.string().trim().min(1).max(120),
    phone: z.string().trim().max(20).optional(),
    relationship: z.string().trim().min(1).max(40),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const fam = await familyHospital(data.familyId);
    await assertHospitalStaff(context.supabase as never, fam.hospital_id, context.userId);
    const { supabaseAdmin: admin } = await import("@/integrations/supabase/client.server");
    const mrn = "HBN-" + Math.random().toString(36).slice(2, 6).toUpperCase() + "-" + Date.now().toString().slice(-4);
    const { data: pat, error } = await admin.from("hospital_patients").insert({ hospital_id: fam.hospital_id, full_name: data.fullName, phone: data.phone?.replace(/\D/g, "") || null, family_id: data.familyId, mrn } as never).select("id").single();
    if (error || !pat) throw new Error(error?.message ?? "Could not add member");
    const patientId = (pat as { id: string }).id;
    await admin.from("hospital_family_members").insert({ family_id: data.familyId, patient_id: patientId, relationship: data.relationship } as never);
    return { patientId };
  });

export const getFamilyDetails = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ familyId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const fam = await familyHospital(data.familyId);
    await assertHospitalStaff(context.supabase as never, fam.hospital_id, context.userId);
    const { supabaseAdmin: admin } = await import("@/integrations/supabase/client.server");
    const { data: patients } = await admin.from("hospital_patients").select("id, full_name, phone").eq("family_id", fam.id).eq("hospital_id", fam.hospital_id);
    return { family: fam, patients: patients ?? [] };
  });

/** Retired: phone-number logins were guessable. Families now sign in with a normal patient account. */
export const patientPhoneLogin = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ hospitalId: z.string(), phone: z.string(), password: z.string() }).parse(d))
  .handler(async (): Promise<{ patient: { id: string; full_name: string; phone: string | null; family_id: string | null }; family: { id: string; family_name: string; family_code: string | null } | null; wallet: { naira: number } }> => {
    throw new Error("Family phone login has been retired. Please sign in with your patient account or ask hospital reception for help.");
  });
