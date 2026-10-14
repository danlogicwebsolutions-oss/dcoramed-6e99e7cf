import { createServerFn } from "@tanstack/react-start";
import { supabaseAdmin } from "@/integrations/supabase/admin";
const last6 = (p: string) => p.replace(/\D/g,"").slice(-6);
export const createFamilyAccount = createServerFn({ method: "POST" }).handler(async ({ data }: { data: { hospitalId: string; familyName: string; primaryPhone: string; primaryPatientName: string } }) => {
  const admin = supabaseAdmin;
  const phone = data.primaryPhone.replace(/\D/g,"");
  if (phone.length < 10) throw new Error("Invalid phone");
  const { data: ex } = await admin.from("hospital_families").select("id").eq("hospital_id", data.hospitalId).eq("primary_phone", phone).maybeSingle();
  if (ex) throw new Error("Family exists");
  let pid: string;
  const { data: pat } = await admin.from("hospital_patients").select("id").eq("hospital_id", data.hospitalId).eq("phone", phone).maybeSingle();
  if (pat) pid = pat.id;
  else {
    const { data: np, error } = await admin.from("hospital_patients").insert({ hospital_id: data.hospitalId, full_name: data.primaryPatientName, phone, login_phone: phone, mrn: `MRN-${phone.slice(-6)}-${Date.now().toString().slice(-4)}` }).select("id").single();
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
  const { data: fam } = await admin.from("hospital_families").select("hospital_id").eq("id", data.familyId).single();
  if (!fam) throw new Error("Family not found");
  const mrn = `MRN-${Math.random().toString(36).slice(2,6).toUpperCase()}-${Date.now().toString().slice(-4)}`;
  const { data: pat, error } = await admin.from("hospital_patients").insert({ hospital_id: fam.hospital_id, full_name: data.fullName, phone: data.phone?.replace(/\D/g,"") || null, login_phone: data.phone?.replace(/\D/g,"") || null, family_id: data.familyId, family_role: data.relationship, mrn }).select("id").single();
  if (error) throw error;
  await admin.from("hospital_family_members").insert({ family_id: data.familyId, patient_id: pat.id, relationship: data.relationship });
  return { patientId: pat.id, login: data.phone? { username: data.phone.replace(/\D/g,""), password: last6(data.phone) } : null };
});
export const patientPhoneLogin = createServerFn({ method: "POST" }).handler(async ({ data }: { data: { hospitalId: string; phone: string; password: string } }) => {
  const admin = supabaseAdmin;
  const phone = data.phone.replace(/\D/g,"");
  const pass = data.password.replace(/\D/g,"");
  const { data: patient } = await admin.from("hospital_patients").select("id, full_name, phone, login_phone, family_id, hospital_id").eq("hospital_id", data.hospitalId).or(`login_phone.eq.${phone},phone.eq.${phone}`).maybeSingle();
  if (!patient) throw new Error("No patient found");
  const expected = last6(patient.login_phone || patient.phone || "");
  if (pass!== expected) throw new Error("Invalid password. Use last 6 digits");
  let family = null;
  if (patient.family_id) {
    const { data: f } = await admin.from("hospital_families").select("*").eq("id", patient.family_id).single();
    family = f;
  }
  const { data: wallet } = await admin.from("hospital_patient_wallets").select("balance_kobo").eq("patient_id", patient.id).maybeSingle();
  return { patient, family, wallet: wallet? { kobo: wallet.balance_kobo, naira: wallet.balance_kobo/100 } : { kobo: 0, naira: 0 } };
});
export const getFamilyDetails = createServerFn({ method: "POST" }).handler(async ({ data }: { data: { familyId: string } }) => {
  const admin = supabaseAdmin;
  const { data: family } = await admin.from("hospital_families").select("*").eq("id", data.familyId).single();
  const { data: members } = await admin.from("hospital_family_members").select("patient_id, relationship, is_primary").eq("family_id", data.familyId);
  const pids = (members||[]).map(m=>m.patient_id);
  let patients: any[] = [];
  if (pids.length) {
    const { data: pats } = await admin.from("hospital_patients").select("id, full_name, mrn, phone, family_role").in("id", pids);
    const { data: wallets } = await admin.from("hospital_patient_wallets").select("patient_id, balance_kobo").in("patient_id", pids);
    const wMap = new Map((wallets||[]).map(w=>[w.patient_id, w.balance_kobo]));
    patients = (pats||[]).map(p=>({...p, relationship: members?.find(m=>m.patient_id===p.id)?.relationship, balance_kobo: wMap.get(p.id)||0 }));
  }
  return { family, patients };
});
