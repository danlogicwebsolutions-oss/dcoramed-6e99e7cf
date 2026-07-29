import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";

type A11yPrefs = { highContrast: boolean; reducedMotion: boolean };
type Ctx = A11yPrefs & { setHighContrast: (v: boolean) => void; setReducedMotion: (v: boolean) => void };

const AccessibilityCtx = createContext<Ctx | null>(null);
const KEY = "dcm.a11y.v1";

export function AccessibilityProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState<A11yPrefs>({ highContrast: false, reducedMotion: false });
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as A11yPrefs;
        setPrefs({ highContrast: !!parsed.highContrast, reducedMotion: !!parsed.reducedMotion });
      } else {
        const rm = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
        if (rm) setPrefs((p) => ({ ...p, reducedMotion: true }));
      }
    } catch { /* ignore */ }
  }, []);

  // Cross-device persistence: once a session exists, the profile row is the
  // source of truth. localStorage stays as the pre-auth / offline fallback.
  useEffect(() => {
    let cancelled = false;
    async function hydrate(uid: string | null) {
      if (cancelled) return;
      setUserId(uid);
      if (!uid) return;
      const { data } = await supabase
        .from("profiles")
        .select("a11y_high_contrast, a11y_reduced_motion")
        .eq("id", uid)
        .maybeSingle();
      if (cancelled || !data) return;
      setPrefs({
        highContrast: !!data.a11y_high_contrast,
        reducedMotion: !!data.a11y_reduced_motion,
      });
    }
    supabase.auth.getSession().then(({ data }) => hydrate(data.session?.user.id ?? null));
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") {
        hydrate(session?.user.id ?? null);
      }
    });
    return () => { cancelled = true; sub.subscription.unsubscribe(); };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("a11y-high-contrast", prefs.highContrast);
    root.classList.toggle("a11y-reduced-motion", prefs.reducedMotion);
    try { window.localStorage.setItem(KEY, JSON.stringify(prefs)); } catch { /* ignore */ }
  }, [prefs]);

  function persist(next: A11yPrefs) {
    setPrefs(next);
    if (!userId) return;
    void supabase
      .from("profiles")
      .update({
        a11y_high_contrast: next.highContrast,
        a11y_reduced_motion: next.reducedMotion,
      })
      .eq("id", userId);
  }

  return (
    <AccessibilityCtx.Provider
      value={{
        ...prefs,
        setHighContrast: (v) => persist({ ...prefs, highContrast: v }),
        setReducedMotion: (v) => persist({ ...prefs, reducedMotion: v }),
      }}
    >
      {children}
    </AccessibilityCtx.Provider>
  );
}

export function useAccessibility() {
  const c = useContext(AccessibilityCtx);
  if (!c) throw new Error("useAccessibility must be used inside AccessibilityProvider");
  return c;
}