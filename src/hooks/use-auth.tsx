import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { useRouter } from "@tanstack/react-router";
import { ensureValidSession, hardSignOut, clearAuthStorage } from "@/lib/session-guard";

export type AppRole =
  | "patient"
  | "doctor"
  | "nurse"
  | "hospital_admin"
  | "hospital_staff"
  | "nhis_front_desk"
  | "receptionist"
  | "front_desk"
  | "billing_officer"
  | "billing"
  | "pharmacy_admin"
  | "lab_admin"
  | "radiology_admin"
  | "it_admin"
  | "hmo_admin"
  | "platform_admin";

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

export const ROLE_HOME: Record<AppRole, string> = {
  platform_admin: "/admin",
  hospital_admin: "/dashboard", // VICAR OWNER - vicarclinic@gmail.com -> sees 39 modules
  hospital_staff: "/dashboard",
  nhis_front_desk: "/dashboard", // FAITH OJO - faithojoameh@icloud.com -> staff of VICAR
  receptionist: "/dashboard",
  front_desk: "/dashboard",
  billing_officer: "/dashboard",
  billing: "/dashboard",
  pharmacy_admin: "/hospital",
  lab_admin: "/lab-orders",
  radiology_admin: "/hospital-radiology",
  it_admin: "/hospital-it-dashboard",
  hmo_admin: "/dashboard",
  doctor: "/dashboard",
  nurse: "/dashboard",
  patient: "/dashboard",
};

export function homeForRole(role: AppRole | null | undefined): string {
  if (!role) return "/dashboard";
  return ROLE_HOME[role] ?? "/dashboard";
}

const AuthCtx = createContext<Ctx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [roles, setRoles] = useState<AppRole[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  async function loadFor(uid: string) {
    // Load from both user_roles AND hospital_staff for hospital roles
    const [{ data: p }, { data: r }, { data: hs }] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", uid).maybeSingle(),
      supabase.from("user_roles").select("role").eq("user_id", uid),
      supabase.from("hospital_staff").select("job_role").eq("user_id", uid).eq("is_active", true).maybeSingle(),
    ]);
    
    setProfile((p as Profile)?? null);
    
    const userRoles = ((r?? []) as { role: AppRole }[]).map((x) => x.role);
    
    // If hospital_staff table has a role, add it (for nhis_front_desk etc)
    if ((hs as any)?.job_role) {
      const staffRole = (hs as any).job_role as AppRole;
      if (!userRoles.includes(staffRole)) {
        userRoles.push(staffRole);
      }
      // Also ensure hospital_staff is present
      if (!userRoles.includes('hospital_staff' as AppRole) && staffRole !== 'hospital_admin') {
        // Keep original roles, but allow staff role to be primary
      }
    }
    
    setRoles(userRoles);
  }

  useEffect(() => {
    let mounted = true;
    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      if (!mounted) return;
      if (event!== "SIGNED_IN" && event!== "SIGNED_OUT" && event!== "USER_UPDATED" && event!== "INITIAL_SESSION") return;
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

  const primaryRole: AppRole | null =
    (["platform_admin", "hospital_admin", "nhis_front_desk", "receptionist", "front_desk", "billing_officer", "billing", "it_admin", "radiology_admin", "lab_admin", "hospital_staff", "pharmacy_admin", "hmo_admin", "doctor", "nurse", "patient"] as AppRole[]).find((r) =>
      roles.includes(r),
    )?? null;

  const value: Ctx = {
    session,
    user: session?.user?? null,
    profile,
    roles,
    loading,
    primaryRole,
    hasRole: (r) => roles.includes(r),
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
  nhis_front_desk: "NHIS Front Desk (VICAR Staff - Faith Ojo)",
  receptionist: "Receptionist",
  front_desk: "Front Desk",
  billing_officer: "Billing Officer",
  billing: "Billing",
  pharmacy_admin: "Pharmacy Admin",
  lab_admin: "Lab Admin (VH/LAB)",
  radiology_admin: "Radiology (VH/RAD)",
  it_admin: "IT Support (VH/IT)",
  hmo_admin: "HMO Admin",
  platform_admin: "Platform Admin",
};
