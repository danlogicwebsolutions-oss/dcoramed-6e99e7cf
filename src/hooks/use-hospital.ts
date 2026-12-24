import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";

export type JobRole =
  | "hospital_admin"
  | "receptionist"
  | "nurse"
  | "doctor"
  | "lab_scientist"
  | "radiographer"
  | "pharmacist"
  | "cashier"
  | "records_officer"
  | "accountant"
  | "nhis_front_desk"
  | "billing_officer"
  | "nhis_billing_officer"
  // ADDED 2026-12-24: roles that exist in the database / auth routing but were
  // missing here, so they never matched any page's allowed list.
  | "it_staff"
  | "hospital_staff";

export const JOB_ROLES: { value: JobRole; label: string }[] = [
  { value: "hospital_admin", label: "Hospital administrator" },
  { value: "receptionist", label: "Receptionist" },
  { value: "nurse", label: "Nurse" },
  { value: "doctor", label: "Doctor" },
  { value: "lab_scientist", label: "Lab scientist" },
  { value: "radiographer", label: "Radiographer" },
  { value: "pharmacist", label: "Pharmacist" },
  { value: "cashier", label: "Cashier / billing" },
  { value: "records_officer", label: "Records officer" },
  { value: "accountant", label: "Accountant" },
  { value: "nhis_front_desk", label: "NHIS front desk officer" },
  { value: "billing_officer", label: "Billing officer" },
  { value: "nhis_billing_officer", label: "NHIS billing officer" },
  { value: "it_staff", label: "IT staff" },
];

export const JOB_ROLE_LABEL: Record<JobRole, string> = {
  ...(JOB_ROLES.reduce(
    (acc, r) => ({ ...acc, [r.value]: r.label }),
    {} as Record<JobRole, string>,
  )),
  hospital_staff: "Hospital staff",
};

// ADDED 2026-12-24: normalize every naming the database / admin screens may
// store into ONE canonical JobRole. Before this, the raw value was cast and
// passed through, so "ward_nurse", "front_desk", "hmo_officer", "pharmacy",
// "radiology", "billing", "lab", "Nurse", "front desk" etc. never matched a
// page's allowed list and those roles could not open their dashboard.
const JOB_ROLE_ALIASES: Record<string, JobRole> = {
  hospital_admin: "hospital_admin",
  admin: "hospital_admin",
  super_admin: "hospital_admin",
  hospital_administrator: "hospital_admin",
  doctor: "doctor",
  hospital_doctor: "doctor",
  hospitaldoctor: "doctor",
  nurse: "nurse",
  hospital_nurse: "nurse",
  ward_nurse: "nurse",
  matron: "nurse",
  midwife: "nurse",
  ward: "nurse",
  receptionist: "receptionist",
  reception: "receptionist",
  front_desk: "receptionist",
  records: "records_officer",
  records_officer: "records_officer",
  medical_records: "records_officer",
  medical_records_officer: "records_officer",
  nhis_front_desk: "nhis_front_desk",
  cashier: "cashier",
  billing: "billing_officer",
  biller: "billing_officer",
  billing_officer: "billing_officer",
  accountant: "accountant",
  accounts: "accountant",
  nhis_billing_officer: "nhis_billing_officer",
  hmo_officer: "nhis_billing_officer",
  hmo: "nhis_billing_officer",
  hmo_admin: "nhis_billing_officer",
  nhis: "nhis_billing_officer",
  nhis_desk: "nhis_billing_officer",
  lab: "lab_scientist",
  lab_scientist: "lab_scientist",
  lab_admin: "lab_scientist",
  lab_technician: "lab_scientist",
  lab_tech: "lab_scientist",
  laboratory: "lab_scientist",
  radiographer: "radiographer",
  radiology: "radiographer",
  radiology_admin: "radiographer",
  pharmacist: "pharmacist",
  pharmacy: "pharmacist",
  pharmacy_admin: "pharmacist",
  it: "it_staff",
  it_staff: "it_staff",
  it_admin: "it_staff",
  hospital_it: "it_staff",
  hr_manager: "hospital_staff",
  hospital_staff: "hospital_staff",
  staff: "hospital_staff",
  hospitalstaff: "hospital_staff",
  hospital_staff_login: "hospital_staff",
  general_staff: "hospital_staff",
  support_staff: "hospital_staff",
  clerk: "hospital_staff",
  admin_staff: "hospital_staff",
};

export function normalizeJobRole(raw: unknown): JobRole | null {
  const key = String(raw || "")
    .toLowerCase()
    .trim()
    .replace(/[\s-]+/g, "_");
  if (!key) return null;
  return JOB_ROLE_ALIASES[key] ?? null;
}

export type Stage =
  | "reception"
  | "triage"
  | "doctor"
  | "diagnostics"
  | "review"
  | "pharmacy"
  | "billing"
  | "completed";

export const STAGES: Stage[] = [
  "reception",
  "triage",
  "doctor",
  "diagnostics",
  "review",
  "pharmacy",
  "billing",
  "completed",
];

export const STAGE_LABEL: Record<Stage, string> = {
  reception: "Reception",
  triage: "Triage / vitals",
  doctor: "Doctor",
  diagnostics: "Lab & radiology",
  review: "Doctor review",
  pharmacy: "Pharmacy",
  billing: "Billing",
  completed: "Completed",
};

export type HospitalRow = {
  id: string;
  name: string;
  slug: string | null;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  tagline?: string | null;
  website?: string | null;
  logo_path?: string | null;
  is_active?: boolean | null;
  city?: string | null;
  is_verified?: boolean | null;
  owner_user_id?: string | null;
};

export type HospitalContext = {
  loading: boolean;
  hospital: HospitalRow | null;
  jobRole: JobRole | null;
  staffId: string | null;
  isOwner: boolean;
  refresh: () => Promise<void>;
};

export function useHospital(): HospitalContext {
  const { user, loading: authLoading } = useAuth();
  const userId = user?.id ?? null;
  const [loading, setLoading] = useState(true);
  const [hospital, setHospital] = useState<HospitalRow | null>(null);
  const [jobRole, setJobRole] = useState<JobRole | null>(null);
  const [staffId, setStaffId] = useState<string | null>(null);
  const [isOwner, setIsOwner] = useState(false);

  const refresh = useCallback(async () => {
    if (!userId) {
      setHospital(null);
      setJobRole(null);
      setStaffId(null);
      setIsOwner(false);
      setLoading(false);
      return;
    }
    setLoading(true);

    try {
      // 1. Try hospital_staff first (active staff)
      // UPDATED 2026-12-24: fetch up to 10 rows and pick the one with a real,
      // specific job role. Before, limit(1) newest-first could pick a newer
      // duplicate row with job_role empty / "hospital_staff" and the person
      // lost their workstation. Rows with is_active = null (never set) are
      // also accepted; is_active = false is still blocked.
      let staff: any = null;
      const pickStaff = (rows: any[] | null) => {
        const list = (rows || []).filter((r: any) => r?.hospital_id);
        return (
          list.find((r: any) => {
            const jr = normalizeJobRole(r.job_role);
            return jr && jr !== "hospital_staff";
          }) ||
          list.find((r: any) => normalizeJobRole(r.role) && normalizeJobRole(r.role) !== "hospital_staff") ||
          list[0] ||
          null
        );
      };

      const { data: staffRows, error: staffErr } = await supabase
        .from("hospital_staff")
        .select("id, hospital_id, job_role, role")
        .eq("user_id", userId)
        .eq("is_active", true)
        .order("created_at", { ascending: false })
        .limit(10);

      if (staffErr) {
        console.error("[useHospital] staff error:", staffErr);
      } else {
        staff = pickStaff(staffRows as any[]);
      }

      if (!staff) {
        const { data: nullActiveRows, error: nullActiveErr } = await supabase
          .from("hospital_staff")
          .select("id, hospital_id, job_role, role")
          .eq("user_id", userId)
          .is("is_active", null)
          .order("created_at", { ascending: false })
          .limit(10);

        if (nullActiveErr) {
          console.error("[useHospital] staff (is_active null) error:", nullActiveErr);
        } else {
          staff = pickStaff(nullActiveRows as any[]);
        }
      }

      let hospitalIdToUse: string | null = null;
      // UPDATED 2026-12-24: no longer defaults to hospital_admin. A staff row
      // with no job role is hospital_staff, not an administrator.
      let roleToUse: JobRole = "hospital_staff";
      let ownerFlag = false;

      if (staff?.hospital_id) {
        hospitalIdToUse = staff.hospital_id;
        roleToUse =
          normalizeJobRole(staff.job_role) ||
          normalizeJobRole(staff.role) ||
          "hospital_staff";
        setStaffId(staff.id);
      } else {
        // 2. OWNER BYPASS - Fixes "No hospital linked" for vicarclinic@gmail.com
        const { data: owned, error: ownedErr } = await supabase
          .from("hospitals")
          .select("id, owner_user_id")
          .eq("owner_user_id", userId)
          .limit(1)
          .maybeSingle();

        if (ownedErr) {
          console.error("[useHospital] owned error:", ownedErr);
        }

        if (owned?.id) {
          hospitalIdToUse = owned.id;
          roleToUse = "hospital_admin";
          ownerFlag = true;
          console.log("[useHospital] Found hospital via owner:", hospitalIdToUse);
        }
      }

      if (!hospitalIdToUse) {
        console.warn("[useHospital] No active staff or owned hospital for", userId);
        setHospital(null);
        setJobRole(null);
        setStaffId(null);
        setIsOwner(false);
        setLoading(false);
        return;
      }

      // FIXED: Use * instead of specific columns to avoid 400 if column missing
      const { data: h, error: hErr } = await supabase
        .from("hospitals")
        .select("*")
        .eq("id", hospitalIdToUse)
        .maybeSingle();

      if (hErr) {
        console.error("[useHospital] hospital error:", JSON.stringify(hErr, null, 2));
        setHospital(null);
        setJobRole(null);
        setIsOwner(false);
        setLoading(false);
        return;
      }

      if (!h) {
        console.warn("[useHospital] Hospital not found for id", hospitalIdToUse);
        setHospital(null);
        setJobRole(null);
        setIsOwner(false);
        setLoading(false);
        return;
      }

      const isActuallyOwner = ownerFlag || h.owner_user_id === userId || roleToUse === "hospital_admin";

      setHospital(h as unknown as HospitalRow);
      setJobRole(roleToUse);
      setIsOwner(isActuallyOwner);

      if (!staff) {
        setStaffId(hospitalIdToUse);
      }
    } catch (e) {
      console.error("[useHospital] Unexpected error:", e);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (authLoading) return;
    void refresh();
  }, [authLoading, refresh]);

  return { loading: loading || authLoading, hospital, jobRole, staffId, isOwner, refresh };
}

export function canDo(jobRole: JobRole | null, allowed: JobRole[]): boolean {
  // UPDATED 2026-12-24: normalize both sides so alias naming still passes.
  const role = normalizeJobRole(jobRole);
  if (!role) return false;
  if (role === "hospital_admin") return true;
  return (allowed || []).some((r) => normalizeJobRole(r) === role);
}
