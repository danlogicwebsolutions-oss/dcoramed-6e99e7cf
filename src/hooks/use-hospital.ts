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
  staffNumber: string | null;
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
  const [staffNumber, setStaffNumber] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!userId) {
      setHospital(null);
      setJobRole(null);
      setStaffId(null);
      setStaffNumber(null);
      setIsOwner(false);
      setLoading(false);
      return;
    }
    setLoading(true);

    try {
      // 1. Try hospital_staff first (active staff)
      let staff: any = null;
      const { data: staffData, error: staffErr } = await supabase
        .from("hospital_staff")
        .select("id, hospital_id, job_role, role, staff_code, staff_number")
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
      let ownerFlag = false;

      if (staff?.hospital_id) {
        hospitalIdToUse = staff.hospital_id;
        roleToUse = (staff.job_role || staff.role || "hospital_admin") as JobRole;
        setStaffId(staff.id);
        setStaffNumber(staff.staff_code || staff.staff_number || null);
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

  return { loading: loading || authLoading, hospital, jobRole, staffId, staffNumber, isOwner, refresh };
}

export function canDo(jobRole: JobRole | null, allowed: JobRole[]): boolean {
  return !!jobRole && (jobRole === "hospital_admin" || allowed.includes(jobRole));
}
