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
      let hospitalIdToUse: string | null = null;
      let roleToUse: JobRole = "hospital_admin";
      let staff: any = null;

      // 1. Try hospital_staff with is_active=true
      const { data: staffData } = await supabase
        .from("hospital_staff")
        .select("id, hospital_id, job_role, role")
        .eq("user_id", userId)
        .eq("is_active", true)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      
      if (staffData?.hospital_id) {
        staff = staffData;
        hospitalIdToUse = staff.hospital_id;
        roleToUse = (staff.job_role || staff.role || "hospital_admin") as JobRole;
        setStaffId(staff.id);
      } else {
        // 1b. Try hospital_staff WITHOUT is_active filter (for old records)
        const { data: staffData2 } = await supabase
          .from("hospital_staff")
          .select("id, hospital_id, job_role, role")
          .eq("user_id", userId)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle();
        if (staffData2?.hospital_id) {
          staff = staffData2;
          hospitalIdToUse = staff.hospital_id;
          roleToUse = (staff.job_role || staff.role || "hospital_admin") as JobRole;
          setStaffId(staff.id);
        }
      }

      // 2. Try hospitals owned by user - check multiple possible owner columns
      if (!hospitalIdToUse) {
        const ownerQueries = [
          supabase.from("hospitals").select("id").eq("owner_user_id", userId).limit(1).maybeSingle(),
          supabase.from("hospitals").select("id").eq("owner_id", userId).limit(1).maybeSingle(),
          supabase.from("hospitals").select("id").eq("created_by", userId).limit(1).maybeSingle(),
          supabase.from("hospitals").select("id").eq("user_id", userId).limit(1).maybeSingle(),
        ];
        
        for (const query of ownerQueries) {
          try {
            const { data } = await query;
            if (data?.id) {
              hospitalIdToUse = data.id;
              console.log("[useHospital] Found hospital via owner:", hospitalIdToUse);
              break;
            }
          } catch {}
        }
      }

      // 3. FALLBACK: profiles - try institution_id AND hospital_id
      if (!hospitalIdToUse) {
        try {
          const { data: profile } = await supabase
            .from("profiles")
            .select("institution_id, hospital_id")
            .eq("id", userId)
            .maybeSingle();
          
          if (profile) {
            hospitalIdToUse = (profile as any).institution_id || (profile as any).hospital_id || null;
            if (hospitalIdToUse) console.log("[useHospital] Found hospital via profiles:", hospitalIdToUse);
          }
        } catch (e) {
          console.error("[useHospital] profile error:", e);
        }
      }

      // 4. LAST RESORT: Get first hospital (for single-hospital setups like D-CORAMED)
      if (!hospitalIdToUse) {
        try {
          const { data: firstHospital } = await supabase
            .from("hospitals")
            .select("id")
            .eq("is_active", true)
            .order("created_at", { ascending: true })
            .limit(1)
            .maybeSingle();
          
          if (firstHospital?.id) {
            hospitalIdToUse = firstHospital.id;
            console.log("[useHospital] Using first hospital as fallback:", hospitalIdToUse);
          } else {
            // Try without is_active filter
            const { data: anyHospital } = await supabase
              .from("hospitals")
              .select("id")
              .order("created_at", { ascending: true })
              .limit(1)
              .maybeSingle();
            if (anyHospital?.id) hospitalIdToUse = anyHospital.id;
          }
        } catch {}
      }

      if (!hospitalIdToUse) {
        console.warn("[useHospital] No hospital found for", userId);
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

      setHospital(h as unknown as HospitalRow);
      setJobRole(roleToUse);
      setIsOwner(true);
      
      if (!staff) {
        setStaffId(hospitalIdToUse);
      }
      
      // Save to localStorage for other components
      try {
        localStorage.setItem('hospital_id', hospitalIdToUse);
        localStorage.setItem('hospital_name', (h as any).name || '');
      } catch {}
      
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
