import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { E as useRouter } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as ensureValidSession, t as clearAuthStorage } from "./session-guard-DRlqfnfN.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/use-auth-oI6wqyqc.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var APP_ROLE_ALIASES = {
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
	cashier: "cashier",
	billing: "billing_officer",
	biller: "billing_officer",
	billing_officer: "billing_officer",
	accountant: "accountant",
	accounts: "accountant",
	nhis_billing_officer: "nhis_billing_officer",
	hmo_officer: "nhis_billing_officer",
	hmo_admin: "hmo_admin",
	hmo: "nhis_billing_officer",
	nhis: "nhis_billing_officer",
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
	patient: "patient"
};
function normalizeAppRole(raw) {
	const key = String(raw || "").toLowerCase().trim().replace(/[\s-]+/g, "_");
	if (!key) return null;
	return APP_ROLE_ALIASES[key] ?? null;
}
var ROLE_HOME = {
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
	patient: "/dashboard"
};
function homeForRole(role) {
	const normalized = normalizeAppRole(role);
	if (!normalized) return "/dashboard";
	return ROLE_HOME[normalized] ?? "/dashboard";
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
			const userRoles = Array.from(new Set((r ?? []).map((x) => normalizeAppRole(x.role)).filter((x) => !!x)));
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
		"receptionist",
		"nhis_front_desk",
		"records_officer",
		"cashier",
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
		"patient"
	].find((r) => roles.includes(r)) ?? null;
	const value = {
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
	platform_admin: "Platform Admin",
	receptionist: "Receptionist",
	records_officer: "Records Officer",
	cashier: "Cashier",
	billing_officer: "Billing Officer",
	nhis_billing_officer: "NHIS Billing Officer",
	accountant: "Accountant",
	pharmacist: "Pharmacist",
	lab_scientist: "Lab Scientist",
	radiographer: "Radiographer",
	it_staff: "IT Staff"
};
//#endregion
export { useAuth as i, ROLE_LABEL as n, homeForRole as r, AuthProvider as t };
