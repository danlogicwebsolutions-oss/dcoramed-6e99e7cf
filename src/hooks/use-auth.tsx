import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { useRouter } from "@tanstack/react-router";
import { ensureValidSession, clearAuthStorage } from "@/lib/session-guard";

export type AppRole =
  | "patient"
  | "doctor"
  | "nurse"
  | "hospital_admin"
  | "hospital_staff"
  | "nhis_front_desk"
  | "pharmacy_admin"
  | "lab_admin"
  | "radiology_admin"
  | "it_admin"
  | "hmo_admin"
  | "platform_admin"
  // ADDED 2026-12-24: job roles stored in user_roles that were missing here.
  // They loaded from the database but primaryRole never matched them, so
  // those people fell through to hospital_staff / patient / null and landed
  // on /dashboard instead of their workstation.
  | "receptionist"
  | "records_officer"
  | "cashier"
  | "reception_cashier"
  | "billing_officer"
  | "nhis_billing_officer"
  | "accountant"
  | "pharmacist"
  | "lab_scientist"
  | "radiographer"
  | "it_staff";

export type Profile = {
  id: string;
  full_name: string | null;
  phone: string | null;
  avatar_url: string | null;
  institution_id: string | null;
  profile_number: string | null;
};

type Ctx = {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  roles: AppRole[];
  loading: boolean;
  primaryRole: AppRole | null;
  hasRole: (r: AppRole) => boolean;
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;
};

// ADDED 2026-12-24: normalize every naming stored in user_roles into one
// canonical AppRole, same mapping as use-hospital normalizeJobRole.
const APP_ROLE_ALIASES: Record<string, AppRole> = {
  platform_admin: "platform_admin",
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
  cashier: "reception_cashier",
  reception_cashier: "reception_cashier",
  billing: "billing_officer",
  biller: "billing_officer",
  billing_officer: "billing_officer",
  accountant: "accountant",
  accounts: "accountant",
  nhis_billing_officer: "nhis_billing_officer",
  hmo_officer: "nhis_billing_officer",
  hmo_admin: "hmo_admin",
  hmo: "nhis_billing_officer",
  nhia: "nhis_billing_officer",
  nhis_desk: "nhis_billing_officer",
  pharmacist: "pharmacist",
  pharmacy: "pharmacist",
  pharmacy_admin: "pharmacy_admin",
  lab_scientist: "lab_scientist",
  lab: "lab_scientist",
  lab_technician: "lab_scientist",
  lab_tech: "lab_scientist",
  laboratory: "lab_scientist",
  lab_admin: "lab_admin",
  radiographer: "radiographer",
  radiology: "radiographer",
  radiology_admin: "radiology_admin",
  it_staff: "it_staff",
  it: "it_staff",
  it_admin: "it_admin",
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
  patient: "patient",
};

export function normalizeAppRole(raw: unknown): AppRole | null {
  const key = String(raw || "")
    .toLowerCase()
    .trim()
    .replace(/[\s-]+/g, "_");
  if (!key) return null;
  return APP_ROLE_ALIASES[key] ?? null;
}

// UPDATED 2026-12-24: each role now homes to its own workstation, matching
// auth.tsx SAFE_WORKSTATION. Before, every role homed to /dashboard, which
// is why some roles never reached their dashboard/page. Generic
// hospital_staff and patient stay on /dashboard.
export const ROLE_HOME: Record<AppRole, string> = {
  platform_admin: "/admin",
  hospital_admin: "/hospital-admin",
  doctor: "/hospital-doctor-dashboard",
  nurse: "/hospital-nurse",
  receptionist: "/hospital-reception",
  records_officer: "/hospital-reception",
  nhis_front_desk: "/hospital-reception",
  cashier: "/hospital-cashier",
  billing_officer: "/hospital-billing",
  nhis_billing_officer: "/hospital-nhis-desk",
  hmo_admin: "/hospital-nhis-desk",
  accountant: "/hospital-accounts",
  pharmacist: "/hospital-pharmacy",
  pharmacy_admin: "/hospital-pharmacy",
  lab_scientist: "/hospital-lab",
  lab_admin: "/hospital-lab",
  radiographer: "/hospital-radiology",
  radiology_admin: "/hospital-radiology",
  it_staff: "/hospital-it",
  it_admin: "/hospital-it",
  hospital_staff: "/dashboard",
  patient: "/dashboard",
};

export function homeForRole(role: AppRole | string | null | undefined): string {
  const normalized = normalizeAppRole(role);
  if (!normalized) return "/dashboard";
  return ROLE_HOME[normalized] ?? "/dashboard";
}

const AuthCtx = createContext<Ctx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [roles, setRoles] = useState<AppRole[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  async function loadFor(uid: string) {
    try {
      const [{ data: p }, { data: r }] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", uid).maybeSingle(),
        supabase.from("user_roles").select("role").eq("user_id", uid),
      ]);
      setProfile((p as Profile) ?? null);
      // UPDATED 2026-12-24: normalize + dedupe stored role names.
      const userRoles = Array.from(
        new Set(
          ((r ?? []) as { role: string }[])
            .map((x) => normalizeAppRole(x.role))
            .filter((x): x is AppRole => !!x),
        ),
      );
      setRoles(userRoles);
    } catch {
      // Don't crash on RLS error - keep existing roles
    }
  }

  useEffect(() => {
    let mounted = true;
    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      if (!mounted) return;
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED" && event !== "INITIAL_SESSION") return;
      setSession(s);
      if (s?.user) {
        setTimeout(() => loadFor(s.user.id), 0);
      } else {
        setProfile(null);
        setRoles([]);
      }
      setLoading(false);
      if (event === "SIGNED_OUT") router.invalidate();
    });
    void (async () => {
      const check = await ensureValidSession();
      if (!mounted) return;
      if (check.status === "expired") {
        clearAuthStorage();
        setSession(null);
        setProfile(null);
        setRoles([]);
        setLoading(false);
        return;
      }
      const { data } = await supabase.auth.getSession();
      if (!mounted) return;
      setSession(data.session);
      if (data.session?.user) loadFor(data.session.user.id);
      setLoading(false);
    })();
    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [router]);

  // UPDATED 2026-12-24: specific job roles first, generic hospital_staff
  // near the bottom. Before, hospital_staff outranked pharmacy_admin,
  // lab_admin, radiology_admin, it_admin and hmo_admin, so anyone holding
  // both rows was treated as generic staff.
  const primaryRole: AppRole | null =
    ([
      "platform_admin",
      "hospital_admin",
      "doctor",
      "nurse",
      "receptionist",
      "nhis_front_desk",
      "records_officer",
      "cashier", "reception_cashier",
      "billing_officer",
      "nhis_billing_officer",
      "hmo_admin",
      "accountant",
      "pharmacist",
      "pharmacy_admin",
      "lab_scientist",
      "lab_admin",
      "radiographer",
      "radiology_admin",
      "it_staff",
      "it_admin",
      "hospital_staff",
      "patient",
    ] as AppRole[]).find((r) => roles.includes(r)) ?? null;

  const value: Ctx = {
    session,
    user: session?.user ?? null,
    profile,
    roles,
    loading,
    primaryRole,
    hasRole: (r) => {
      const normalized = normalizeAppRole(r);
      return !!normalized && roles.includes(normalized);
    },
    signOut: async () => {
      await supabase.auth.signOut();
      clearAuthStorage();
    },
    refresh: async () => {
      if (session?.user) await loadFor(session.user.id);
    },
  };
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export function useAuth() {
  const c = useContext(AuthCtx);
  if (!c) throw new Error("useAuth must be inside AuthProvider");
  return c;
}

export const ROLE_LABEL: Record<AppRole, string> = {
  patient: "Patient",
  doctor: "Doctor",
  nurse: "Nurse",
  hospital_admin: "Hospital Admin (VICAR OWNER - vicarclinic@gmail.com)",
  hospital_staff: "Hospital Staff",
  nhis_front_desk: "NHIA Front Desk (VICAR Staff - Faith Ojo)",
  pharmacy_admin: "Pharmacy Admin",
  lab_admin: "Lab Admin",
  radiology_admin: "Radiology",
  it_admin: "IT Support",
  hmo_admin: "HMO Admin",
  platform_admin: "Platform Admin",
  receptionist: "Receptionist",
  records_officer: "Records Officer",
  cashier: "Cashier",
  billing_officer: "Billing Officer",
  nhis_billing_officer: "NHIA Billing Officer",
  accountant: "Accountant",
  pharmacist: "Pharmacist",
  lab_scientist: "Lab Scientist",
  radiographer: "Radiographer",
  it_staff: "IT Staff",
};
