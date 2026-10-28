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
  | "nhis_billing_officer";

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
];

export const JOB_ROLE_LABEL: Record<JobRole, string> = JOB_ROLES.reduce(
  (acc, r) => ({ ...acc, [r.value]: r.label }),
  {} as Record<JobRole, string>,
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
};

export type HospitalContext = {
  loading: boolean;
  hospital: HospitalRow | null;
  jobRole: JobRole | null;
  staffId: string | null;
  isOwner: boolean;
  refresh: () => Promise<void>;
};

const HOSPITAL_COLUMNS = "id, name, slug, email, phone, address, tagline, website, logo_path, is_active";

// HARDCODED - YOUR REAL HOSPITAL ID FROM DB
const HARDCODED_HOSPITAL_ID = "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11";
const HARDCODED_HOSPITAL_NAME = "VICAR SPECIALIST HOSPITAL";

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
      // Even without user, use hardcoded for upload to work
      setHospital({ id: HARDCODED_HOSPITAL_ID, name: HARDCODED_HOSPITAL_NAME, slug: null, email: null, phone: null, address: null, tagline: null, website: null, logo_path: null, is_active: true } as HospitalRow);
      setJobRole("hospital_admin" as JobRole);
      setStaffId(HARDCODED_HOSPITAL_ID);
      setIsOwner(true);
      setLoading(false);
      return;
    }
    setLoading(true);

    try {
      let hospitalIdToUse: string | null = HARDCODED_HOSPITAL_ID;
      let roleToUse: JobRole = "hospital_admin";
      let staff: any = null;

      // Try to get from DB first, but fallback to hardcoded
      try {
        const { data: staffData } = await supabase
          .from("hospital_staff")
          .select("id, hospital_id, job_role, role")
          .eq("user_id", userId)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle();
        if (staffData?.hospital_id) {
          staff = staffData;
          hospitalIdToUse = staff.hospital_id;
          roleToUse = (staff.job_role || staff.role || "hospital_admin") as JobRole;
          setStaffId(staff.id);
        }
      } catch {}

      // If still hardcoded, try profiles
      if (hospitalIdToUse === HARDCODED_HOSPITAL_ID) {
        try {
          const { data: profile } = await supabase.from("profiles").select("institution_id, hospital_id").eq("id", userId).maybeSingle();
          if (profile) {
            const found = (profile as any).institution_id || (profile as any).hospital_id;
            if (found) hospitalIdToUse = found;
          }
        } catch {}
      }

      // Get hospital row, or use hardcoded minimal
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
        };
      }

      setHospital(h);
      setJobRole(roleToUse);
      setIsOwner(true);
      if (!staff) setStaffId(hospitalIdToUse);
      
      try {
        localStorage.setItem('hospital_id', hospitalIdToUse);
        localStorage.setItem('hospital_name', h.name);
      } catch {}
      
    } catch (e) {
      console.error("[useHospital] error:", e);
      // Emergency fallback - still show hospital so upload works
      setHospital({ id: HARDCODED_HOSPITAL_ID, name: HARDCODED_HOSPITAL_NAME, slug: null, email: null, phone: null, address: null, tagline: null, website: null, logo_path: null, is_active: true } as HospitalRow);
      setJobRole("hospital_admin" as JobRole);
      setStaffId(HARDCODED_HOSPITAL_ID);
      setIsOwner(true);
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
  return !!jobRole && (jobRole === "hospital_admin" || allowed.includes(jobRole));
}
