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
      // 1. Try hospital_staff first
      let staff: any = null;
      const { data: staffData, error: staffErr } = await supabase
        .from("hospital_staff")
        .select("id, hospital_id, job_role, role")
        .eq("user_id", userId)
        .eq("is_active", true)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (staffErr) {
        console.error("[useHospital] staff error:", staffErr);
      } else {
        staff = staffData;
      }

      let hospitalIdToUse: string | null = null;
      let roleToUse: JobRole = "hospital_admin";

      if (staff) {
        hospitalIdToUse = staff.hospital_id;
        roleToUse = (staff.job_role || staff.role || "hospital_admin") as JobRole;
        setStaffId(staff.id);
      } else {
        // 2. Hospital owner
        const { data: owned } = await supabase
          .from("hospitals")
          .select("id")
          .eq("owner_user_id", userId)
          .limit(1)
          .maybeSingle();
        if (owned?.id) hospitalIdToUse = owned.id;
      }

      if (!staff && !hospitalIdToUse) {
        // 3. FALLBACK: profiles.institution_id
        const { data: profile, error: profileErr } = await supabase
          .from("profiles")
          .select("institution_id")
          .eq("id", userId)
          .maybeSingle();

        if (profileErr) {
          console.error("[useHospital] profile error:", profileErr);
        }

        if (profile?.institution_id) {
          hospitalIdToUse = profile.institution_id;
                    console.log("[useHospital] Found hospital via profiles:", hospitalIdToUse);
        }
      }

      if (!hospitalIdToUse) {
        console.warn("[useHospital] No active staff row for", userId);
        setHospital(null);
        setJobRole(null);
        setStaffId(null);
        setIsOwner(false);
        setLoading(false);
        return;
      }

      const { data: h, error: hErr } = await supabase
        .from("hospitals")
        .select(HOSPITAL_COLUMNS)
        .eq("id", hospitalIdToUse)
        .maybeSingle();

      if (hErr) {
        console.error("[useHospital] hospital error:", hErr);
      }

      if (!h) {
        console.warn("[useHospital] Hospital not found for id", hospitalIdToUse);
        setHospital(null);
        setJobRole(null);
        setIsOwner(false);
        setLoading(false);
        return;
      }

      setHospital(h as unknown as HospitalRow);
      setJobRole(roleToUse);
      setIsOwner(roleToUse === "hospital_admin");
      
      if (!staff) {
        // If we used fallback, set staffId from hospital_id for compatibility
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
  return !!jobRole && (jobRole === "hospital_admin" || allowed.includes(jobRole));
}
