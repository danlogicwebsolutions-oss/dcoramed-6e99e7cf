/** Existing persisted hospital roles remain canonical; aliases never grant privileges. */
export const HOSPITAL_ROLE_ALIASES: Record<string, string> = {
  front_desk: "receptionist", lab_tech: "lab_scientist", radiology_tech: "radiographer",
  nhis_officer: "nhis_billing_officer", admin: "hospital_admin",
};
export const HOSPITAL_STATIONS: Record<string, string[]> = {
  "/hospital-reception": ["receptionist", "records_officer", "nhis_front_desk"],
  "/hospital-nurse": ["nurse"], "/hospital-injections": ["nurse"],
  "/hospital-doctor": ["doctor"], "/hospital-doctor-dashboard": ["doctor"],
  "/hospital-diagnostics": ["lab_scientist", "radiographer"], "/hospital-radiology": ["radiographer"],
  "/hospital-pharmacy": ["pharmacist"], "/hospital-inventory": ["pharmacist"],
  "/hospital-billing": ["cashier", "billing_officer", "nhis_billing_officer", "nhis_front_desk"],
  "/hospital-billing-dashboard": ["cashier", "billing_officer", "nhis_billing_officer"],
  "/hospital-accounts": ["accountant"], "/hospital-admissions": ["doctor", "nurse"],
  "/hospital-oxygen": ["doctor", "nurse", "pharmacist", "cashier", "billing_officer", "nhis_billing_officer"],
  "/hospital-it": ["IT"], "/hospital-it-dashboard": ["IT"],
  "/hospital-admin": [], "/hospital-branding": [], "/hospital-modules": [],
};
export function canAccessHospitalStation(path: string, hospitalId: string | null, role: string | null): boolean {
  const canonical = HOSPITAL_ROLE_ALIASES[role ?? ""] ?? role;
  if (canonical === "hospital_admin") return true;
  if (path === "/hospital") return true;
  if (!hospitalId || !role) return false;
  const station = Object.keys(HOSPITAL_STATIONS).find((p) => path === p || path.startsWith(`${p}/`));
  return station ? HOSPITAL_STATIONS[station].includes(canonical) : false;
}
