import { createServerFn } from "@tanstack/react-start";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { createServerClient } from "@/integrations/supabase/server";

const last6 = (p: string) => p.replace(/\D/g, "").slice(-6);

// --- SECURITY FIX HELPERS ---
async function getAuthUser() {
  const supabase = createServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized - Please login");
  return user;
}

async function verifyHospitalOwner(admin: any, hospitalId: string, userId: string) {
  const { data: hospital } = await admin.from("hospitals").select("id").eq("id", hospitalId).eq("owner_user_id", userId).single();
  if (!hospital) throw new Error("Unauthorized: You don't own this hospital");
  return hospital;
}

async function verifyFamilyOwner(admin: any, familyId: string, userId: string) {
  // 1. Get family -> hospital_id
  const { data: family } = await admin.from("hospital_families").select("hospital_id").eq("id", familyId).single();
  if (!family) throw new Error("Family not found");
  // 2. Verify hospital owner
  await verifyHospitalOwner(admin, family.hospital_id, userId);
  return family;
}

export const createFamilyAccount = createServerFn({ method: "POST" }).handler(async ({ data }: { data: { hospitalId: string; familyName: string; primaryPhone: string; primaryPatientName: string } }) => {
  const admin = supabaseAdmin;
  const user = await getAuthUser();
  await verifyHospitalOwner(admin, data.hospitalId, user.id); // SECURITY FIX

  const phone = data.primaryPhone.replace(/\D/g, "");
  if (phone.length < 10) throw new Error("Invalid phone");
  const { data: ex } = await admin.from("hospital_families").select("id").eq("hospital_id", data.hospitalId).eq("primary_phone", phone).maybeSingle();
  if (ex) throw new Error("Family exists");
  let pid: string;
  const { data: pat } = await admin.from("hospital_patients").select("id").eq("hospital_id", data.hospitalId).eq("phone", phone).maybeSingle();
  if (pat) pid = pat.id;
  else {
    const { data: np, error } = await admin.from("hospital_patients").insert({ hospital_id: data.hospitalId, full_name: data.primaryPatientName, phone, login_phone: phone, mrn: "HBN-"+phone.slice(-6)+"-"+Date.now().toString().slice(-4) }).select("id").single();
    if (error) throw error;
    pid = np.id;
  }
  const { data: fam, error: fe } = await admin.from("hospital_families").insert({ hospital_id: data.hospitalId, family_name: data.familyName, primary_phone: phone }).select("*").single();
  if (fe) throw fe;
  await admin.from("hospital_family_members").insert({ family_id: fam.id, patient_id: pid, relationship: "self", is_primary: true });
  await admin.from("hospital_patients").update({ family_id: fam.id, family_role: "self", login_phone: phone }).eq("id", pid);
  return { family: fam, patientId: pid, login: { username: phone, password: last6(phone) } };
});

export const addFamilyMember = createServerFn({ method: "POST" }).handler(async ({ data }: { data: { familyId: string; fullName: string; phone?: string; relationship: string } }) => {
  const admin = supabaseAdmin;
  const user = await getAuthUser();
  const fam = await verifyFamilyOwner(admin, data.familyId, user.id); // SECURITY FIX

  const mrn = "HBN-"+Math.random().toString(36).slice(2,6).toUpperCase()+"-"+Date.now().toString().slice(-4);
  const { data: pat, error } = await admin.from("hospital_patients").insert({ hospital_id: fam.hospital_id, full_name: data.fullName, phone: data.phone?.replace(/\D/g, "") || null, family_id: data.familyId, family_role: data.relationship, mrn }).select("id").single();
  if (error) throw error;
  await admin.from("hospital_family_members").insert({ family_id: data.familyId, patient_id: pat.id, relationship: data.relationship });
  return { patientId: pat.id, login: data.phone? { username: data.phone.replace(/\D/g, ""), password: last6(data.phone) } : null };
});

export const patientPhoneLogin = createServerFn({ method: "POST" }).handler(async ({ data }: { data: { hospitalId: string; phone: string; password: string } }) => {
  const admin = supabaseAdmin;
  // This login is public but must not expose other families - scoped to hospitalId
  const phone = data.phone.replace(/\D/g, "");
  const pass = data.password.replace(/\D/g, "");
  const { data: patient } = await admin.from("hospital_patients").select("id, full_name, phone, login_phone, family_id, hospital_id").eq("hospital_id", data.hospitalId).eq("phone", phone).maybeSingle();
  if (!patient) throw new Error("Invalid login");
  const expected = last6(patient.login_phone || patient.phone || "");
  if (pass !== expected) throw new Error("Invalid password");
  
  // SECURITY FIX: Return only own family data, not others
  const { data: family } = await admin.from("hospital_families").select("id, family_name").eq("id", patient.family_id).eq("hospital_id", data.hospitalId).single();
  return { patient, family };
});
