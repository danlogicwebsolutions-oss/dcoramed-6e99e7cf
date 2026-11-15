// Hospital Modules — Professional Module Registry
// Single source of truth for the Module List / Launcher.
// Rule: Every module MUST open something.
// - Live  -> navigates to `to`
// - Coming Soon -> opens Coming Soon dialog, never a dead link / 404

import {
  ClipboardList, Stethoscope, Activity, HeartPulse, BedDouble,
  UserRound, Video, Siren, Scissors, Ambulance,
  FlaskConical, ScanLine, Droplets, Cable,
  Pill, ReceiptText, Package, BarChart3,
  ShoppingCart, Truck, Wallet, Users,
  ShieldCheck, UtensilsCrossed, Shirt, Wrench,
  type LucideIcon,
} from "lucide-react";

export type ModuleGroup = "Patient care" | "Diagnostics" | "Finance & supplies" | "People & operations";
export type ModuleStatus = "live" | "coming_soon" | "beta";

export type HospitalModule = {
  id: string;
  name: string;
  shortName: string;
  description: string;
  group: ModuleGroup;
  to: string | null;
  icon: LucideIcon;
  color: string; // tailwind gradient classes for tile
  status: ModuleStatus;
  badge?: string;
  roles: string[]; // empty = all hospital staff
  keywords: string[]; // for search
};

export const MODULE_GROUPS: ModuleGroup[] = [
  "Patient care",
  "Diagnostics",
  "Finance & supplies",
  "People & operations",
];

export const MODULE_GROUP_META: Record<ModuleGroup, { description: string; icon: LucideIcon; color: string }> = {
  "Patient care": { description: "Registration, care, wards, and patient-facing tools", icon: HeartPulse, color: "from-blue-500 to-blue-700" },
  "Diagnostics": { description: "Lab, imaging, blood bank, and equipment", icon: FlaskConical, color: "from-teal-500 to-teal-700" },
  "Finance & supplies": { description: "Pharmacy, billing, inventory, and accounts", icon: ReceiptText, color: "from-violet-500 to-violet-700" },
  "People & operations": { description: "Staff, payroll, and hospital operations", icon: Users, color: "from-amber-500 to-amber-700" },
};

export const HOSPITAL_MODULES: HospitalModule[] = [
  // ===== PATIENT CARE =====
  { id: "reception", name: "Reception & Registration", shortName: "Reception", description: "Register patients, open visits, send to Cashier & Triage. One open visit per patient.", group: "Patient care", to: "/hospital-reception", icon: ClipboardList, color: "from-blue-500 to-blue-700", status: "live", roles: ["receptionist", "records_officer", "cashier", "hospital_admin", "hospital_it", "nhis_front_desk", "billing_officer"], keywords: ["register", "reception", "visit", "patient", "vh", "queue"] },
  { id: "emr", name: "Electronic Medical Records", shortName: "EMR", description: "Full patient record — history, encounters, notes, and documents.", group: "Patient care", to: "/hospital-doctor", icon: ClipboardList, color: "from-indigo-500 to-indigo-700", status: "live", roles: [], keywords: ["emr", "record", "history", "file", "patient"] },
  { id: "doctor", name: "Doctor Workstation", shortName: "Doctor", description: "Doctor queue, consultations, prescriptions, and discharge.", group: "Patient care", to: "/hospital-doctor-dashboard", icon: Stethoscope, color: "from-emerald-500 to-emerald-700", status: "live", roles: ["doctor", "hospital_admin", "hospital_it"], keywords: ["doctor", "consult", "prescription", "diagnosis", "workstation"] },
  { id: "nurse", name: "Nursing & Triage", shortName: "Nursing", description: "Vitals, triage queue, nursing observations, and care plans.", group: "Patient care", to: "/hospital-nurse", icon: Activity, color: "from-rose-500 to-rose-700", status: "live", roles: ["nurse", "triage_nurse", "hospital_admin", "hospital_it"], keywords: ["nurse", "triage", "vitals", "bp", "temperature"] },
  { id: "wards", name: "Admissions & Wards", shortName: "Wards", description: "Admit, transfer, bed management, and ward rounds.", group: "Patient care", to: "/hospital-admissions", icon: BedDouble, color: "from-sky-500 to-sky-700", status: "live", roles: [], keywords: ["ward", "admission", "bed", "inpatient"] },
  { id: "patient", name: "Patient Portal", shortName: "Patient", description: "Patient self-service — appointments, results, and bills.", group: "Patient care", to: "/hospital-care", icon: UserRound, color: "from-cyan-500 to-cyan-700", status: "live", roles: [], keywords: ["patient", "portal", "appointment"] },
  { id: "telemedicine", name: "Telemedicine", shortName: "Telehealth", description: "Video consultations, remote follow-up, and e-prescriptions.", group: "Patient care", to: null, icon: Video, color: "from-violet-500 to-violet-700", status: "coming_soon", badge: "Coming Soon", roles: [], keywords: ["tele", "video", "remote", "online"] },
  { id: "icu", name: "ICU / HDU / NICU", shortName: "ICU", description: "Critical care — ICU, HDU, and neonatal monitoring.", group: "Patient care", to: null, icon: Siren, color: "from-red-500 to-red-700", status: "coming_soon", badge: "Coming Soon", roles: [], keywords: ["icu", "hdu", "nicu", "critical", "ventilator"] },
  { id: "surgery", name: "Surgical Theatre", shortName: "Theatre", description: "Theatre lists, anaesthesia, surgery notes, and recovery.", group: "Patient care", to: null, icon: Scissors, color: "from-slate-500 to-slate-700", status: "coming_soon", badge: "Coming Soon", roles: [], keywords: ["surgery", "theatre", "operation", "ot"] },
  { id: "ambulance", name: "Ambulance Dispatch", shortName: "Ambulance", description: "Ambulance requests, dispatch tracking, and crew assignment.", group: "Patient care", to: null, icon: Ambulance, color: "from-amber-500 to-amber-700", status: "coming_soon", badge: "Coming Soon", roles: [], keywords: ["ambulance", "dispatch", "emergency", "transport"] },

  // ===== DIAGNOSTICS =====
  { id: "lab", name: "Laboratory", shortName: "Lab", description: "Lab orders, sample tracking, results, and NHIS vetting.", group: "Diagnostics", to: "/hospital-diagnostics", icon: FlaskConical, color: "from-teal-500 to-teal-700", status: "live", roles: ["lab_technician", "lab_scientist", "hospital_admin", "hospital_it"], keywords: ["lab", "test", "sample", "result", "blood test"] },
  { id: "radiology", name: "Radiology & Imaging", shortName: "Radiology", description: "X-ray, ultrasound, CT, MRI — orders and reports.", group: "Diagnostics", to: "/hospital-radiology", icon: ScanLine, color: "from-purple-500 to-purple-700", status: "live", roles: ["radiologist", "radiographer", "hospital_admin", "hospital_it"], keywords: ["xray", "scan", "ultrasound", "ct", "mri", "imaging"] },
  { id: "blood", name: "Blood Bank", shortName: "Blood Bank", description: "Blood stock, grouping, cross-matching, and transfusion.", group: "Diagnostics", to: null, icon: Droplets, color: "from-red-500 to-rose-700", status: "coming_soon", badge: "Coming Soon", roles: [], keywords: ["blood", "donor", "transfusion"] },
  { id: "equipment", name: "Equipment Interfaces", shortName: "Equipment", description: "Lab analysers, imaging devices, and HL7 interfaces.", group: "Diagnostics", to: null, icon: Cable, color: "from-slate-500 to-slate-700", status: "coming_soon", badge: "Coming Soon", roles: ["hospital_it", "hospital_admin"], keywords: ["equipment", "interface", "hl7", "analyser", "device"] },

  // ===== FINANCE & SUPPLIES =====
  { id: "pharmacy", name: "Pharmacy", shortName: "Pharmacy", description: "Dispense, stock, prescriptions, and NHIS vetting.", group: "Finance & supplies", to: "/hospital-pharmacy", icon: Pill, color: "from-emerald-500 to-green-700", status: "live", roles: ["pharmacist", "pharmacy_technician", "hospital_admin", "hospital_it"], keywords: ["pharmacy", "drug", "dispense", "medicine"] },
  { id: "billing", name: "Billing & NHIS Vetting", shortName: "Billing", description: "Invoices, payments, cashier, and NHIS / HMO vetting.", group: "Finance & supplies", to: "/hospital-billing", icon: ReceiptText, color: "from-amber-500 to-amber-700", status: "live", roles: ["cashier", "billing_officer", "nhis_billing_officer", "hospital_admin", "hospital_it"], keywords: ["billing", "invoice", "payment", "cashier", "nhis", "vetting"] },
  { id: "inventory", name: "Drug Store & Inventory", shortName: "Inventory", description: "Central store, stock levels, expiry, and requisitions.", group: "Finance & supplies", to: "/hospital-inventory", icon: Package, color: "from-orange-500 to-orange-700", status: "live", roles: ["store_keeper", "pharmacist", "hospital_admin", "hospital_it"], keywords: ["inventory", "store", "stock", "expiry"] },
  { id: "analytics", name: "Accounts & Analytics", shortName: "Analytics", description: "Revenue, collections, reports, and hospital analytics.", group: "Finance & supplies", to: "/hospital-accounts", icon: BarChart3, color: "from-blue-500 to-indigo-700", status: "live", roles: ["hospital_admin", "hospital_it", "accountant"], keywords: ["account", "analytics", "report", "revenue", "dashboard"] },
  { id: "pos", name: "Retail Pharmacy POS", shortName: "POS", description: "Walk-in pharmacy sales, receipts, and daily till.", group: "Finance & supplies", to: null, icon: ShoppingCart, color: "from-green-500 to-green-700", status: "coming_soon", badge: "Coming Soon", roles: [], keywords: ["pos", "retail", "sales", "till"] },
  { id: "wholesale", name: "Pharmacy Wholesale", shortName: "Wholesale", description: "Wholesale drug sales, distributors, and bulk orders.", group: "Finance & supplies", to: null, icon: Truck, color: "from-teal-500 to-teal-700", status: "coming_soon", badge: "Coming Soon", roles: [], keywords: ["wholesale", "bulk", "distributor"] },

  // ===== PEOPLE & OPERATIONS =====
  { id: "payroll", name: "Payroll", shortName: "Payroll", description: "Staff payroll, PAYE, allowances, and payslips.", group: "People & operations", to: "/hospital-payroll", icon: Wallet, color: "from-amber-400 to-amber-600", status: "live", roles: ["hospital_admin", "hospital_it", "accountant"], keywords: ["payroll", "salary", "paye", "payslip"] },
  { id: "hr", name: "Staff & Departments", shortName: "Staff Admin", description: "Staff accounts, roles, departments, permissions, and hospital admin.", group: "People & operations", to: "/hospital-admin", icon: Users, color: "from-blue-500 to-blue-700", status: "live", badge: "Admin", roles: ["hospital_admin", "hospital_it"], keywords: ["staff", "hr", "department", "role", "admin"] },
  { id: "cssd", name: "CSSD & Sterilization", shortName: "CSSD", description: "Sterilization cycles, instrument trays, and tracking.", group: "People & operations", to: null, icon: ShieldCheck, color: "from-cyan-500 to-cyan-700", status: "coming_soon", badge: "Coming Soon", roles: [], keywords: ["cssd", "sterilization", "instrument"] },
  { id: "kitchen", name: "Kitchen & Dietary", shortName: "Kitchen", description: "Patient meals, diet plans, and kitchen orders.", group: "People & operations", to: null, icon: UtensilsCrossed, color: "from-orange-500 to-orange-700", status: "coming_soon", badge: "Coming Soon", roles: [], keywords: ["kitchen", "meal", "diet", "food"] },
  { id: "laundry", name: "Laundry & Linen", shortName: "Laundry", description: "Linen tracking, laundry cycles, and ward supply.", group: "People & operations", to: null, icon: Shirt, color: "from-sky-500 to-sky-700", status: "coming_soon", badge: "Coming Soon", roles: [], keywords: ["laundry", "linen", "linen"] },
  { id: "biomedical", name: "Biomedical Maintenance", shortName: "Biomedical", description: "Equipment maintenance, PPM, faults, and service logs.", group: "People & operations", to: null, icon: Wrench, color: "from-slate-500 to-slate-700", status: "coming_soon", badge: "Coming Soon", roles: ["hospital_it", "hospital_admin"], keywords: ["biomedical", "maintenance", "ppm", "repair"] },
];

// ===== Helpers — use these everywhere, never hard-code module lists =====

export function getModuleById(id: string) {
  return HOSPITAL_MODULES.find((m) => m.id === id) ?? null;
}

export function isModuleLive(m: HospitalModule) {
  return m.status === "live" && !!m.to;
}

export function getModulesByGroup(group: ModuleGroup) {
  return HOSPITAL_MODULES.filter((m) => m.group === group);
}

export function getLiveModules() {
  return HOSPITAL_MODULES.filter(isModuleLive);
}

export function getComingSoonModules() {
  return HOSPITAL_MODULES.filter((m) => m.status === "coming_soon");
}

/** Filter by staff job_role. Admin / IT see everything. Empty roles = everyone. */
export function getModulesForRole(jobRole?: string | null) {
  if (!jobRole) return HOSPITAL_MODULES;
  if (["hospital_admin", "hospital_it"].includes(jobRole)) return HOSPITAL_MODULES;
  return HOSPITAL_MODULES.filter((m) => m.roles.length === 0 || m.roles.includes(jobRole));
}

export function searchModules(query: string, jobRole?: string | null) {
  const q = query.trim().toLowerCase();
  const base = getModulesForRole(jobRole);
  if (!q) return base;
  return base.filter((m) =>
    [m.name, m.shortName, m.description, m.group, ...m.keywords]
      .join(" ").toLowerCase().includes(q)
  );
}

/**
 * Professional open handler — call this from your Module List page.
 * Live -> navigate. Coming Soon -> show dialog. Never a dead click.
 *
 * Usage in your Module List component:
 *   const navigate = useNavigate();
 *   const [comingSoon, setComingSoon] = useState<HospitalModule | null>(null);
 *   const open = (m: HospitalModule) => openHospitalModule(m, navigate, setComingSoon);
 */
export function openHospitalModule(
  m: HospitalModule,
  navigate: (opts: { to: string }) => void,
  onComingSoon: (m: HospitalModule) => void
) {
  if (isModuleLive(m) && m.to) {
    navigate({ to: m.to as never });
    return;
  }
  onComingSoon(m);
}
