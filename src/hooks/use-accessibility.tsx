import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

type A11yPrefs = { highContrast: boolean; reducedMotion: boolean };
type Ctx = A11yPrefs & { setHighContrast: (v: boolean) => void; setReducedMotion: (v: boolean) => void };

const AccessibilityCtx = createContext<Ctx | null>(null);
const KEY = "dcm.a11y.v1";

export function AccessibilityProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState<A11yPrefs>({ highContrast: false, reducedMotion: false });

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

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("a11y-high-contrast", prefs.highContrast);
    root.classList.toggle("a11y-reduced-motion", prefs.reducedMotion);
    try { window.localStorage.setItem(KEY, JSON.stringify(prefs)); } catch { /* ignore */ }
  }, [prefs]);

  return (
    <AccessibilityCtx.Provider
      value={{
        ...prefs,
        setHighContrast: (v) => setPrefs((p) => ({ ...p, highContrast: v })),
        setReducedMotion: (v) => setPrefs((p) => ({ ...p, reducedMotion: v })),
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