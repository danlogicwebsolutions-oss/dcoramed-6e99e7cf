
// Dcoramed Patient Login: Phone + Hospital Number, no email needed
// Internally Supabase needs an email, so we map: 0803... -> 0803...@dcoramed.patient
// Password = Hospital Number e.g. DC-2026-0142
export function cleanPhone(phone: string) {
  let p = (phone || "").replace(/\D/g, "");
  if (p.startsWith("234") && p.length === 13) p = "0" + p.slice(3);
  if (p.startsWith("234") && p.length === 12) p = "0" + p.slice(3);
  return p;
}
export function patientEmailFromPhone(phone: string) {
  return `${cleanPhone(phone)}@dcoramed.patient`;
}
export function patientPasswordFromHospitalNo(hospitalNo: string) {
  return (hospitalNo || "").trim().toUpperCase();
}
// Use this on login screen:
export async function loginPatientWithHospitalNo(supabase: any, phone: string, hospitalNo: string) {
  const email = patientEmailFromPhone(phone);
  const password = patientPasswordFromHospitalNo(hospitalNo);
  if (cleanPhone(phone).length < 10) throw new Error("Enter a valid phone number e.g. 08031234567");
  if (password.length < 3) throw new Error("Enter your Hospital Number e.g. DC-2026-0142");
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw new Error("Wrong phone or Hospital Number. Ask reception to confirm your Hospital Number. (" + error.message + ")");
  return data;
}
// Use this when staff registers a patient - creates the login instantly
export async function createPatientLogin(supabaseAdmin: any, phone: string, hospitalNo: string, fullName: string) {
  const email = patientEmailFromPhone(phone);
  const password = patientPasswordFromHospitalNo(hospitalNo);
  const { data, error } = await supabaseAdmin.auth.admin.createUser({
    email, password, email_confirm: true,
    user_metadata: { full_name: fullName, role: "patient", phone: cleanPhone(phone), hospital_number: password },
  });
  if (error && !/already/i.test(error.message)) throw error;
  return data;
}
