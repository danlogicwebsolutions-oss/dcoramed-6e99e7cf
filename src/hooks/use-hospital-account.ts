import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";

/**
 * True when the signed-in account belongs to a hospital (owner, hospital role,
 * or listed in hospital_staff). Such accounts see only the hospital workflow —
 * independent-provider tools (onboarding, credentials, earnings, availability…)
 * are hidden. Independent practice requires a separate email/account.
 */
export function useHospitalAccount(): { loading: boolean; isHospital: boolean } {
  const { user, roles } = useAuth();
  const byRole = roles.includes("hospital_admin") || roles.includes("hospital_staff");
  const [state, setState] = useState({ loading: !byRole, isHospital: byRole });

  useEffect(() => {
    if (byRole) { setState({ loading: false, isHospital: true }); return; }
    if (!user) { setState({ loading: false, isHospital: false }); return; }
    let cancelled = false;
    void (async () => {
      const [{ count: staff }, { count: owned }] = await Promise.all([
        supabase.from("hospital_staff").select("id", { head: true, count: "exact" }).eq("user_id", user.id),
        supabase.from("hospitals").select("id", { head: true, count: "exact" }).eq("owner_user_id", user.id),
      ]);
      if (!cancelled) setState({ loading: false, isHospital: (staff ?? 0) + (owned ?? 0) > 0 });
    })();
    return () => { cancelled = true; };
  }, [user, byRole]);

  return state;
}
