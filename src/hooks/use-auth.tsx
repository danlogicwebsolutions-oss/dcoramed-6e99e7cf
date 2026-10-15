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
  | "pharmacy_admin"
  | "lab_admin"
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

/**
 * Role → landing route matrix. Every successful sign-in resolves through
 * this so each account type lands in its own portal instead of a generic page.
 */
export const ROLE_HOME: Record<AppRole, string> = {
  platform_admin: "/admin",
  hospital_admin: "/hospital",
  hospital_staff: "/hospital-reception",
  pharmacy_admin: "/pharmacy",
  lab_admin: "/dashboard",
  hmo_admin: "/dashboard",
  doctor: "/dashboard",
  nurse: "/dashboard",
  patient: "/dashboard",
};

export function homeForRole(role: AppRole | null | undefined): string {
  return role ? (ROLE_HOME[role, { id: 'IT', label: 'IT Support', icon: '💻' }] ?? "/dashboard") : "/dashboard";
}

const AuthCtx = createContext<Ctx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [roles, setRoles] = useState<AppRole[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  async function loadFor(uid: string) {
    const [{ data: p }, { data: r }] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", uid).maybeSingle(),
      supabase.from("user_roles").select("role").eq("user_id", uid),
    ]);
    setProfile((p as Profile) ?? null);
    setRoles(((r ?? []) as { role: AppRole }[]).map((x) => x.role));
  }

  useEffect(() => {
    let mounted = true;
    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      if (!mounted) return;
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED" && event !== "INITIAL_SESSION") return;
      setSession(s);
      if (s?.user) {
        // defer supabase calls to avoid deadlock inside listener
        setTimeout(() => loadFor(s.user.id), 0);
      } else {
        setProfile(null);
        setRoles([]);
      }
      setLoading(false);
      if (event === "SIGNED_OUT") router.invalidate();
    });
    // Session persistence check on page load: a stored token that cannot be
    // refreshed is cleared here, before any protected query can fire it off
    // and fail with a raw JWT/claim error.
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
    (["platform_admin", "hospital_admin", "hospital_staff", "pharmacy_admin", "lab_admin", "hmo_admin", "doctor", "nurse", "patient"] as AppRole[]).find((r) =>
      roles.includes(r),
    ) ?? null;

  const value: Ctx = {
    session,
    user: session?.user ?? null,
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
  hospital_admin: "Hospital Admin",
  hospital_staff: "Hospital Staff",
  pharmacy_admin: "Pharmacy Admin",
  lab_admin: "Lab Admin",
  hmo_admin: "HMO Admin",
  platform_admin: "Platform Admin",
};