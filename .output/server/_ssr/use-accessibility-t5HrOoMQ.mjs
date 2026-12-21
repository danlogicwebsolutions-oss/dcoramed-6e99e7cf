import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-OIWeQEun.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/use-accessibility-t5HrOoMQ.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var AccessibilityCtx = (0, import_react.createContext)(null);
var KEY = "dcm.a11y.v1";
function AccessibilityProvider({ children }) {
	const [prefs, setPrefs] = (0, import_react.useState)({
		highContrast: false,
		reducedMotion: false
	});
	const [userId, setUserId] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		try {
			const raw = window.localStorage.getItem(KEY);
			if (raw) {
				const parsed = JSON.parse(raw);
				setPrefs({
					highContrast: !!parsed.highContrast,
					reducedMotion: !!parsed.reducedMotion
				});
			} else if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false) setPrefs((p) => ({
				...p,
				reducedMotion: true
			}));
		} catch {}
	}, []);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		async function hydrate(uid) {
			if (cancelled) return;
			setUserId(uid);
			if (!uid) return;
			const { data } = await supabase.from("profiles").select("a11y_high_contrast, a11y_reduced_motion").eq("id", uid).maybeSingle();
			if (cancelled || !data) return;
			setPrefs({
				highContrast: !!data.a11y_high_contrast,
				reducedMotion: !!data.a11y_reduced_motion
			});
		}
		supabase.auth.getSession().then(({ data }) => hydrate(data.session?.user.id ?? null));
		const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
			if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") hydrate(session?.user.id ?? null);
		});
		return () => {
			cancelled = true;
			sub.subscription.unsubscribe();
		};
	}, []);
	(0, import_react.useEffect)(() => {
		const root = document.documentElement;
		root.classList.toggle("a11y-high-contrast", prefs.highContrast);
		root.classList.toggle("a11y-reduced-motion", prefs.reducedMotion);
		try {
			window.localStorage.setItem(KEY, JSON.stringify(prefs));
		} catch {}
	}, [prefs]);
	function persist(next) {
		setPrefs(next);
		if (!userId) return;
		supabase.from("profiles").update({
			a11y_high_contrast: next.highContrast,
			a11y_reduced_motion: next.reducedMotion
		}).eq("id", userId);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccessibilityCtx.Provider, {
		value: {
			...prefs,
			setHighContrast: (v) => persist({
				...prefs,
				highContrast: v
			}),
			setReducedMotion: (v) => persist({
				...prefs,
				reducedMotion: v
			})
		},
		children
	});
}
function useAccessibility() {
	const c = (0, import_react.useContext)(AccessibilityCtx);
	if (!c) throw new Error("useAccessibility must be used inside AccessibilityProvider");
	return c;
}
//#endregion
export { useAccessibility as n, AccessibilityProvider as t };
