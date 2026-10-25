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
  city: string | null;
  address: string | null;
  is_verified: boolean | null;
};

export type HospitalContext = {
  loading: boolean;
  hospital: HospitalRow | null;
  jobRole: JobRole | null;
  staffId: string | null;
  isOwner: boolean;
  refresh: () => Promise<void>;
};

// Columns that ACTUALLY exist in your hospitals table
const HOSPITAL_COLUMNS = "id, name, slug, email, phone, city, address, is_verified";

/**
 * Resolves the hospital the signed-in user works in, plus their job role.
 * Source of truth is hospital_staff table (not owner_user_id)
 */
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

    // hospital_staff is the link - this matches your DB: vicarclinic@gmail.com -> VICAR
    const { data: staff, error: staffErr } = await supabase
      .from("hospital_staff")
      .select("id, hospital_id, job_role, role")
      .eq("user_id", userId)
      .eq("is_active", true)
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle();

    if (staffErr) {
      console.error("[useHospital] staff error:", staffErr);
    }

    if (!staff) {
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
      .eq("id", (staff as any).hospital_id)
      .maybeSingle();

    if (hErr) {
      console.error("[useHospital] hospital error:", hErr);
    }

    if (!h) {
      console.warn("[useHospital] Hospital not found for id", (staff as any).hospital_id);
      setHospital(null);
      setJobRole(null);
      setStaffId(null);
      setIsOwner(false);
      setLoading(false);
      return;
    }

    setHospital(h as HospitalRow);
    // job_role OR role column - support both
    const roleValue = (staff as any).job_role || (staff as any).role || "hospital_admin";
    setJobRole(roleValue as JobRole);
    setStaffId((staff as any).id);
    setIsOwner(roleValue === "hospital_admin");
    setLoading(false);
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
