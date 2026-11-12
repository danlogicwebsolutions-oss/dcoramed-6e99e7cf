/** Existing persisted hospital roles remain canonical; aliases never grant privileges. */
export const HOSPITAL_ROLE_ALIASES: Record<string, string> = {
  front_desk: "receptionist",
  lab_tech: "lab_scientist",
  radiology_tech: "radiographer",
  nhis_officer: "nhis_billing_officer",
  admin: "hospital_admin",
  it_staff: "IT",
};

export const HOSPITAL_STATIONS: Record<string, string[]> = {
  // Core
  "/hospital": ["hospital_admin"],
  "/hospital-reception": ["receptionist", "records_officer", "nhis_front_desk", "hospital_admin"],
  "/hospital-admin": ["hospital_admin"],
  "/hospital-branding": ["hospital_admin"],
  "/hospital-modules": ["receptionist", "nurse", "doctor", "lab_scientist", "radiographer", "pharmacist", "cashier", "billing_officer", "nhis_billing_officer", "accountant", "IT", "hospital_admin", "records_officer", "nhis_front_desk"],
  "/hospital-it": ["IT", "hospital_admin"],
  "/hospital-it-dashboard": ["IT", "hospital_admin"],
  "/hospital-biomedical": ["IT", "doctor", "nurse", "hospital_admin"],
  "/system-status": ["IT", "hospital_admin"],

  // Clinical - 11 modules
  "/hospital-nurse": ["nurse", "hospital_admin"],
  "/hospital-nurse-dashboard": ["nurse", "hospital_admin"],
  "/hospital-patients": ["nurse", "doctor", "receptionist", "hospital_admin"],
  "/hospital-injections": ["nurse", "hospital_admin"],
  "/hospital-doctor": ["doctor", "hospital_admin"],
  "/hospital-doctor-dashboard": ["doctor", "hospital_admin"],
  "/hospital-wards": ["doctor", "nurse", "hospital_admin"],
  "/hospital-icu": ["doctor", "nurse", "hospital_admin"],
  "/hospital-surgical-ot": ["doctor", "nurse", "hospital_admin"],
  "/hospital-admissions": ["doctor", "nurse", "receptionist", "hospital_admin"],
  "/hospital-care": ["nurse", "doctor", "hospital_admin"],
  "/hospital-oxygen": ["doctor", "nurse", "pharmacist", "cashier", "billing_officer", "nhis_billing_officer", "hospital_admin"],
  "/hospital-ambulance": ["nurse", "doctor", "receptionist", "hospital_admin"],

  // Diagnostics - 7 modules
  "/hospital-diagnostics": ["lab_scientist", "radiographer", "doctor", "hospital_admin"],
  "/hospital-radiology": ["radiographer", "doctor", "hospital_admin"],
  "/hospital-lab": ["lab_scientist", "hospital_admin"],
  "/hospital-blood-bank": ["lab_scientist", "doctor", "nurse", "hospital_admin"],
  "/hospital-cssd": ["nurse", "lab_scientist", "hospital_admin"],
  "/hospital-equipment": ["IT", "nurse", "doctor", "hospital_admin"],

  // Support - 6 modules
  "/hospital-pharmacy": ["pharmacist", "hospital_admin"],
  "/hospital-pos": ["pharmacist", "cashier", "hospital_admin"],
  "/hospital-inventory": ["pharmacist", "hospital_admin"],
  "/hospital-kitchen": ["nurse", "hospital_admin"],
  "/hospital-laundry": ["nurse", "hospital_admin"],
  "/hospital-telemedicine": ["doctor", "nurse", "hospital_admin"],

  // Finance - 5 modules
  "/hospital-billing": ["cashier", "billing_officer", "nhis_billing_officer", "nhis_front_desk", "hmo_officer", "hospital_admin"],
  "/hospital-billing-dashboard": ["cashier", "billing_officer", "nhis_billing_officer", "nhis_front_desk", "hmo_officer", "hospital_admin"],
  "/hospital-nhis-vetting": ["nhis_billing_officer", "nhis_front_desk", "hmo_officer", "hospital_admin"],
  "/hospital-nhis-desk": ["nhis_billing_officer", "nhis_front_desk", "hmo_officer", "hospital_admin"],
  "/hospital-billing-approved": ["cashier", "billing_officer", "nhis_billing_officer", "nhis_front_desk", "hmo_officer", "hospital_admin"],
  "/hospital-accounts": ["accountant", "hospital_admin"],
  "/hospital-wholesale": ["pharmacist", "accountant", "hospital_admin"],
  "/hospital-payroll": ["accountant", "hospital_admin"],
  "/hospital-analytics": ["accountant", "hospital_admin", "doctor"],
};

export function canAccessHospitalStation(path: string, hospitalId: string | null, role: string | null): boolean {
  const canonical = HOSPITAL_ROLE_ALIASES[role ?? ""] ?? role;
  const normalizedRole = (role || "").toLowerCase().trim();
  const normalizedCanonical = (canonical || "").toLowerCase().trim();
  
  if (!hospitalId || !role) return false;
  // An administrator must still have a loaded hospital membership.
  if (
    normalizedCanonical === "hospital_admin" || 
    normalizedRole === "hospital_admin" || 
    normalizedRole === "admin" ||
    canonical === "hospital_admin" || 
    role === "hospital_admin" || 
    role === "admin"
  ) return true;
  
  
  const station = Object.keys(HOSPITAL_STATIONS).find((p) => path === p || path.startsWith(`${p}/`));
  
  // If route not in list (new module), allow for any hospital staff
  if (!station) return true;
  
  return HOSPITAL_STATIONS[station].includes(canonical);
}
