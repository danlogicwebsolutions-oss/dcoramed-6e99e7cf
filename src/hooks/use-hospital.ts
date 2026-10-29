import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";

export type JobRole =
  | "hospital_admin"
  | "receptionist"
  | "hospital_receptionist"
  | "front_desk"
  | "hospital_staff"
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
  | "nhis_officer"
  | "lab_tech"
  | "radiologist"
  | "hospital_it";

export const JOB_ROLES: { value: JobRole; label: string }[] = [
  { value: "hospital_admin", label: "Hospital administrator" },
  { value: "receptionist", label: "Receptionist" },
  { value: "hospital_receptionist", label: "Receptionist" },
  { value: "front_desk", label: "Front Desk" },
  { value: "hospital_staff", label: "Hospital Staff" },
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
  { value: "nhis_officer", label: "NHIS Officer" },
  { value: "lab_tech", label: "Lab Tech" },
  { value: "radiologist", label: "Radiologist" },
  { value: "hospital_it", label: "Hospital IT" },
];

export const JOB_ROLE_LABEL: Record<string, string> = JOB_ROLES.reduce(
  (acc, r) => ({ ...acc, [r.value]: r.label }),
  {} as Record<string, string>,
);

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
  email: string | null;
  phone: string | null;
  address: string | null;
  tagline: string | null;
  website: string | null;
  logo_path: string | null;
  is_active: boolean | null;
  city?: string | null;
  is_verified?: boolean | null;
  mrn_prefix?: string | null;
};

export type HospitalContext = {
  loading: boolean;
  hospital: HospitalRow | null;
  jobRole: JobRole | null;
  rawRole: string | null;
  staffId: string | null;
  staffCode: string | null;
  isOwner: boolean;
  refresh: () => Promise<void>;
};

const HOSPITAL_COLUMNS = "id, name, slug, email, phone, address, tagline, website, logo_path, is_active, mrn_prefix";

// HARDCODED - YOUR REAL HOSPITAL ID FROM DB
const HARDCODED_HOSPITAL_ID = "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11";
const HARDCODED_HOSPITAL_NAME = "VICAR SPECIALIST HOSPITAL";

// LEGACY ROLE MAP - FIX FOR OLD STAFF NOT DIRECTING
const LEGACY_ROLE_MAP: Record<string, JobRole> = {
  receptionist: "receptionist",
  hospital_receptionist: "receptionist",
  front_desk: "receptionist",
  hospital_staff: "receptionist",
  staff: "receptionist",
  "hospital staff": "receptionist",
  "front desk": "receptionist",
  cashier: "cashier",
  billing_officer: "cashier",
  nhis_billing_officer: "cashier",
  records_officer: "receptionist",
};

function normalizeRole(raw: string | null): JobRole | null {
  if (!raw) return null;
  const lower = raw.toLowerCase().trim();
  if (LEGACY_ROLE_MAP[lower]) return LEGACY_ROLE_MAP[lower];
  return lower as JobRole;
}

export function useHospital(): HospitalContext {
  const { user, loading: authLoading } = useAuth();
  const userId = user?.id ?? null;
  const [loading, setLoading] = useState(true);
  const [hospital, setHospital] = useState<HospitalRow | null>(null);
  const [jobRole, setJobRole] = useState<JobRole | null>(null);
  const [rawRole, setRawRole] = useState<string | null>(null);
  const [staffId, setStaffId] = useState<string | null>(null);
  const [staffCode, setStaffCode] = useState<string | null>(null);
  const [isOwner, setIsOwner] = useState(false);

  const refresh = useCallback(async () => {
    if (!userId) {
      setHospital({ id: HARDCODED_HOSPITAL_ID, name: HARDCODED_HOSPITAL_NAME, slug: null, email: null, phone: null, address: null, tagline: null, website: null, logo_path: null, is_active: true, mrn_prefix: "VICAR" } as HospitalRow);
      setJobRole("hospital_admin" as JobRole);
      setRawRole("hospital_admin");
      setStaffId(HARDCODED_HOSPITAL_ID);
      setStaffCode("VICAR-ADMIN-0001");
      setIsOwner(true);
      setLoading(false);
      return;
    }
    setLoading(true);

    try {
      let hospitalIdToUse: string | null = HARDCODED_HOSPITAL_ID;
      let roleToUse: JobRole = "hospital_admin";
      let rawRoleToUse: string | null = "hospital_admin";
      let staff: any = null;

      try {
        const { data: staffData } = await supabase
          .from("hospital_staff")
          .select("id, hospital_id, job_role, role, staff_code, hospital_staff_number, staff_number")
          .eq("user_id", userId)
          .eq("is_active", true)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle();
        
        if (staffData?.hospital_id) {
          staff = staffData;
          hospitalIdToUse = staff.hospital_id;
          const raw = (staff.job_role || staff.role || "receptionist") as string;
          rawRoleToUse = raw;
          roleToUse = normalizeRole(raw) || "receptionist";
          // FIX: Staff ID now shows hospital staff number NOT DCM number
          const hospitalStaffNo = staff.hospital_staff_number || staff.staff_code || staff.staff_number || null;
          setStaffId(staff.id);
          setStaffCode(hospitalStaffNo || staff.id);
        } else {
          // Try without is_active filter for old staff
          const { data: oldStaff } = await supabase
            .from("hospital_staff")
            .select("id, hospital_id, job_role, role, staff_code, hospital_staff_number, staff_number")
            .eq("user_id", userId)
            .order("created_at", { ascending: false })
            .limit(1)
            .maybeSingle();
          if (oldStaff) {
            staff = oldStaff;
            hospitalIdToUse = oldStaff.hospital_id;
            const raw = (oldStaff.job_role || oldStaff.role || "receptionist") as string;
            rawRoleToUse = raw;
            roleToUse = normalizeRole(raw) || "receptionist";
            const hospitalStaffNo = oldStaff.hospital_staff_number || oldStaff.staff_code || oldStaff.staff_number || null;
            setStaffId(oldStaff.id);
            setStaffCode(hospitalStaffNo || oldStaff.id);
          }
        }
      } catch (e) {
        console.warn("staff fetch error", e);
      }

      if (hospitalIdToUse === HARDCODED_HOSPITAL_ID && !staff) {
        try {
          const { data: profile } = await supabase.from("profiles").select("institution_id, hospital_id").eq("id", userId).maybeSingle();
          if (profile) {
            const found = (profile as any).institution_id || (profile as any).hospital_id;
            if (found) hospitalIdToUse = found;
          }
        } catch {}
      }

      let h: HospitalRow | null = null;
      try {
        const { data } = await supabase.from("hospitals").select(HOSPITAL_COLUMNS).eq("id", hospitalIdToUse).maybeSingle();
        if (data) h = data as unknown as HospitalRow;
      } catch {}

      if (!h) {
        h = {
          id: hospitalIdToUse,
          name: HARDCODED_HOSPITAL_NAME,
          slug: null,
          email: null,
          phone: null,
          address: null,
          tagline: null,
          website: null,
          logo_path: null,
          is_active: true,
          mrn_prefix: "VICAR",
        };
      }

      setHospital(h);
      setJobRole(roleToUse);
      setRawRole(rawRoleToUse);
      setIsOwner(roleToUse === "hospital_admin");
      if (!staff) {
        setStaffId(hospitalIdToUse);
        setStaffCode(`${h.mrn_prefix || "VICAR"}-STAFF-ADMIN`);
      }
      
      try {
        localStorage.setItem('hospital_id', hospitalIdToUse);
        localStorage.setItem('hospital_name', h.name);
        localStorage.setItem('staff_code', staffCode || '');
        localStorage.setItem('job_role', roleToUse);
      } catch {}
      
    } catch (e) {
      console.error("[useHospital] error:", e);
      setHospital({ id: HARDCODED_HOSPITAL_ID, name: HARDCODED_HOSPITAL_NAME, slug: null, email: null, phone: null, address: null, tagline: null, website: null, logo_path: null, is_active: true, mrn_prefix: "VICAR" } as HospitalRow);
      setJobRole("hospital_admin" as JobRole);
      setRawRole("hospital_admin");
      setStaffId(HARDCODED_HOSPITAL_ID);
      setStaffCode("VICAR-ADMIN-0001");
      setIsOwner(true);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (authLoading) return;
    void refresh();
  }, [authLoading, refresh]);

  return { loading: loading || authLoading, hospital, jobRole, rawRole, staffId, staffCode, isOwner, refresh };
}

export function canDo(jobRole: JobRole | null, allowed: JobRole[]): boolean {
  if (!jobRole) return false;
  const normalized = normalizeRole(jobRole);
  if (normalized === "hospital_admin" || jobRole === "hospital_admin" || jobRole === "hospital_it") return true;
  // Check both raw and normalized
  return allowed.includes(jobRole) || (normalized ? allowed.includes(normalized) : false) || allowed.includes("receptionist" as JobRole) && ["receptionist","hospital_receptionist","front_desk","hospital_staff"].includes(jobRole as string);
}
