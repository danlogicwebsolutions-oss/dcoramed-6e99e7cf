import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-OIWeQEun.mjs";
import { w as useRouter } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as ensureValidSession, t as clearAuthStorage } from "./session-guard-C1wSKLgt.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/use-auth-Bhzgy-hn.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var ROLE_HOME = {
	platform_admin: "/dashboard",
	hospital_admin: "/dashboard",
	hospital_staff: "/dashboard",
	nhis_front_desk: "/dashboard",
	pharmacy_admin: "/dashboard",
	lab_admin: "/dashboard",
	radiology_admin: "/dashboard",
	it_admin: "/dashboard",
	hmo_admin: "/dashboard",
	doctor: "/dashboard",
	nurse: "/dashboard",
	patient: "/dashboard"
};
function homeForRole(role) {
	if (!role) return "/dashboard";
	return ROLE_HOME[role] ?? "/dashboard";
}
var AuthCtx = (0, import_react.createContext)(null);
function AuthProvider({ children }) {
	const [session, setSession] = (0, import_react.useState)(null);
	const [profile, setProfile] = (0, import_react.useState)(null);
	const [roles, setRoles] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const router = useRouter();
	async function loadFor(uid) {
		try {
			const [{ data: p }, { data: r }] = await Promise.all([supabase.from("profiles").select("*").eq("id", uid).maybeSingle(), supabase.from("user_roles").select("role").eq("user_id", uid)]);
			setProfile(p ?? null);
			const userRoles = (r ?? []).map((x) => x.role);
			setRoles(userRoles);
		} catch {}
	}
	(0, import_react.useEffect)(() => {
		let mounted = true;
		const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
			if (!mounted) return;
			if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED" && event !== "INITIAL_SESSION") return;
			setSession(s);
			if (s?.user) setTimeout(() => loadFor(s.user.id), 0);
			else {
				setProfile(null);
				setRoles([]);
			}
			setLoading(false);
			if (event === "SIGNED_OUT") router.invalidate();
		});
		(async () => {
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
	const primaryRole = [
		"platform_admin",
		"hospital_admin",
		"doctor",
		"nurse",
		"nhis_front_desk",
		"hospital_staff",
		"pharmacy_admin",
		"lab_admin",
		"radiology_admin",
		"it_admin",
		"hmo_admin",
		"patient"
	].find((r) => roles.includes(r)) ?? null;
	const value = {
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
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthCtx.Provider, {
		value,
		children
	});
}
function useAuth() {
	const c = (0, import_react.useContext)(AuthCtx);
	if (!c) throw new Error("useAuth must be inside AuthProvider");
	return c;
}
var ROLE_LABEL = {
	patient: "Patient",
	doctor: "Doctor",
	nurse: "Nurse",
	hospital_admin: "Hospital Admin (VICAR OWNER - vicarclinic@gmail.com)",
	hospital_staff: "Hospital Staff",
	nhis_front_desk: "NHIS Front Desk (VICAR Staff - Faith Ojo)",
	pharmacy_admin: "Pharmacy Admin",
	lab_admin: "Lab Admin",
	radiology_admin: "Radiology",
	it_admin: "IT Support",
	hmo_admin: "HMO Admin",
	platform_admin: "Platform Admin"
};
//#endregion
export { useAuth as i, ROLE_LABEL as n, homeForRole as r, AuthProvider as t };
