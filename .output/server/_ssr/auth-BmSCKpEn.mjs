import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { S as Link, w as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { n as ROLE_LABEL, r as homeForRole } from "./use-auth-oI6wqyqc.mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { t as dcoramed_logo_default } from "./dcoramed-logo-5sBjv4JF.mjs";
import { A as Star, Dr as ArrowRight, H as ShieldCheck, Ln as Clock, N as Sparkles, Nr as Apple, Tn as EyeOff, Ut as LockKeyhole, Wn as CircleCheck, Wt as LoaderCircle, f as Users, ft as Pill, k as Stethoscope, mn as FlaskConical, un as HeartPulse, ur as Building2, wn as Eye, zt as Mail } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-Dg1urBTx.mjs";
import { t as friendlyAuthError } from "./auth-errors-DcHdZtSB.mjs";
import { n as submitSupportMessage } from "./support.functions-1nYaofTv.mjs";
import { t as createLovableAuth } from "../_libs/lovable.dev__cloud-auth-js.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/auth-BmSCKpEn.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var lovableAuth = createLovableAuth();
var lovable = { auth: { signInWithOAuth: async (provider, opts) => {
	const result = await lovableAuth.signInWithOAuth(provider, {
		redirect_uri: opts?.redirect_uri,
		extraParams: { ...opts?.extraParams }
	});
	if (result.redirected) return result;
	if (result.error) return result;
	try {
		await supabase.auth.setSession(result.tokens);
	} catch (e) {
		return { error: e instanceof Error ? e : new Error(String(e)) };
	}
	return result;
} } };
var PORTALS = [
	{
		key: "hospital",
		title: "Hospital Staff Login",
		blurb: "All hospital staff - reception, records, billing, nursing & departments",
		icon: Building2,
		tone: "from-blue-500 to-blue-800",
		defaultRole: "hospital_admin"
	},
	{
		key: "doctor",
		title: "Doctor Login",
		blurb: "Run consultations",
		icon: Stethoscope,
		tone: "from-sky-500 to-sky-700",
		defaultRole: "doctor"
	},
	{
		key: "nurse",
		title: "Nurse Login",
		blurb: "Take patient vitals",
		icon: Users,
		tone: "from-rose-500 to-rose-700",
		defaultRole: "nurse"
	},
	{
		key: "lab",
		title: "Laboratory Login",
		blurb: "Receive lab orders",
		icon: FlaskConical,
		tone: "from-indigo-500 to-indigo-700",
		defaultRole: "lab_admin"
	},
	{
		key: "pharmacy",
		title: "Pharmacy Login",
		blurb: "Fulfil e-prescriptions",
		icon: Pill,
		tone: "from-amber-500 to-amber-700",
		defaultRole: "pharmacy_admin"
	},
	{
		key: "radiology",
		title: "Radiology Login",
		blurb: "Receive radiology orders",
		icon: FlaskConical,
		tone: "from-blue-500 to-[#0056D2]",
		defaultRole: "radiology_admin"
	},
	{
		key: "hmo",
		title: "HMO Login",
		blurb: "Adjudicate claims",
		icon: Building2,
		tone: "from-blue-600 to-[#0056D2]",
		defaultRole: "hmo_admin"
	},
	{
		key: "it",
		title: "IT Support Login",
		blurb: "Monitor system health",
		icon: Building2,
		tone: "from-slate-600 to-slate-800",
		defaultRole: "it_admin"
	},
	{
		key: "hospital_patient",
		title: "Hospital Patient Login",
		blurb: "Hospital Number + Phone • Hospital Portal",
		icon: HeartPulse,
		tone: "from-blue-600 to-[#0056D2]",
		defaultRole: "patient"
	},
	{
		key: "dcoramed_patient",
		title: "D-CoRaMed Patient Login",
		blurb: "Email + Password • D-CoRaMed Portal",
		icon: HeartPulse,
		tone: "from-teal-500 to-[#0056D2]",
		defaultRole: "patient"
	}
];
var SAFE_WORKSTATION = {
	hospital_admin: "/hospital-admin",
	admin: "/hospital-admin",
	super_admin: "/hospital-admin",
	hospital_administrator: "/hospital-admin",
	doctor: "/hospital-doctor-dashboard",
	hospital_doctor: "/hospital-doctor-dashboard",
	hospitaldoctor: "/hospital-doctor-dashboard",
	nurse: "/hospital-nurse",
	ward_nurse: "/hospital-nurse",
	matron: "/hospital-nurse",
	midwife: "/hospital-nurse",
	ward: "/hospital-nurse",
	front_desk: "/hospital-reception",
	receptionist: "/hospital-reception",
	reception: "/hospital-reception",
	records: "/hospital-reception",
	records_officer: "/hospital-reception",
	medical_records: "/hospital-reception",
	medical_records_officer: "/hospital-reception",
	nhis_front_desk: "/hospital-reception",
	cashier: "/hospital-cashier",
	billing: "/hospital-billing",
	biller: "/hospital-billing",
	billing_officer: "/hospital-billing",
	accountant: "/hospital-accounts",
	nhis_billing_officer: "/hospital-nhis-desk",
	hmo_officer: "/hospital-nhis-desk",
	hmo: "/hospital-nhis-desk",
	hmo_admin: "/hospital-nhis-desk",
	lab: "/hospital-lab",
	lab_scientist: "/hospital-lab",
	lab_admin: "/hospital-lab",
	lab_technician: "/hospital-lab",
	laboratory: "/hospital-lab",
	lab_tech: "/hospital-lab",
	radiographer: "/hospital-radiology",
	radiology: "/hospital-radiology",
	radiology_admin: "/hospital-radiology",
	pharmacy: "/hospital-pharmacy",
	pharmacist: "/hospital-pharmacy",
	pharmacy_admin: "/hospital-pharmacy",
	it: "/hospital-it",
	it_staff: "/hospital-it",
	it_admin: "/hospital-it",
	hospital_staff: "/dashboard",
	staff: "/dashboard",
	hospitalstaff: "/dashboard",
	hospital_staff_login: "/dashboard",
	general_staff: "/dashboard",
	support_staff: "/dashboard",
	clerk: "/dashboard",
	admin_staff: "/dashboard",
	physiotherapist: "/dashboard",
	dietitian: "/dashboard",
	social_worker: "/dashboard",
	cleaner: "/dashboard",
	security: "/dashboard",
	driver: "/dashboard",
	patient: "/hospital-patients?portal=dcoramed&from=dcoramed-patient-login"
};
var LAB_ROLES = /* @__PURE__ */ new Set([
	"lab",
	"lab_scientist",
	"lab_admin",
	"lab_technician",
	"laboratory",
	"lab_tech"
]);
var ADMIN_ROLES = /* @__PURE__ */ new Set([
	"hospital_admin",
	"admin",
	"super_admin",
	"hospital_administrator",
	"hospital_adminstrator"
]);
var DOCTOR_ROLES = /* @__PURE__ */ new Set([
	"doctor",
	"hospital_doctor",
	"hospitaldoctor"
]);
var HOSPITAL_STAFF_ROLES = /* @__PURE__ */ new Set([
	"hospital_staff",
	"staff",
	"hospitalstaff",
	"hospital_staff_login",
	"general_staff",
	"support_staff",
	"clerk",
	"admin_staff",
	"nurse",
	"front_desk",
	"receptionist",
	"reception",
	"records",
	"records_officer",
	"medical_records",
	"medical_records_officer",
	"cashier",
	"billing",
	"biller",
	"billing_officer",
	"accountant",
	"nhis_front_desk",
	"nhis_billing_officer",
	"hmo_officer",
	"hmo",
	"ward",
	"ward_nurse",
	"matron",
	"midwife",
	"physiotherapist",
	"dietitian",
	"social_worker",
	"cleaner",
	"security",
	"driver",
	"radiographer",
	"radiology",
	"pharmacy",
	"pharmacist",
	"it",
	"it_staff"
]);
var BAD_ROUTES = [
	"/hospital-admin-dashboard",
	"/hospital-nhis-dashboard",
	"/hospital-front-desk",
	"/hospital-dashboard",
	"/lab-dashboard",
	"/pharmacy-dashboard",
	"/hmo-dashboard",
	"/hospital-reception-dashboard",
	"/hospital-accounts-dashboard",
	"/hospital-it-dashboard",
	"/hospital-diagnostics-dashboard",
	"/hospital-radiology-dashboard",
	"/hospital-pharmacy-dashboard",
	"/hospital-lab-dashboard"
];
function safeHome(role, fallback) {
	const raw = (role || "").toLowerCase().trim();
	const key = raw.replace(/[\s-]+/g, "_");
	if (DOCTOR_ROLES.has(raw) || DOCTOR_ROLES.has(key)) return "/hospital-doctor-dashboard";
	if (ADMIN_ROLES.has(raw) || ADMIN_ROLES.has(key)) return "/hospital-admin";
	if (LAB_ROLES.has(raw) || LAB_ROLES.has(key)) return "/hospital-lab";
	if (SAFE_WORKSTATION[raw]) return SAFE_WORKSTATION[raw];
	if (SAFE_WORKSTATION[key]) return SAFE_WORKSTATION[key];
	if (SAFE_WORKSTATION[role]) return SAFE_WORKSTATION[role];
	if (HOSPITAL_STAFF_ROLES.has(raw) || HOSPITAL_STAFF_ROLES.has(key)) return "/dashboard";
	if (raw.includes("staff") || raw.includes("reception") || raw.includes("record") || raw.includes("cashier") || raw.includes("billing") || raw.includes("nurse")) return "/dashboard";
	try {
		const h = homeForRole(role);
		if (!h || BAD_ROUTES.includes(h)) return fallback;
		if (h === "/hospital-admin" && !ADMIN_ROLES.has(raw) && !ADMIN_ROLES.has(key)) return "/dashboard";
		if (h === "/hospital-doctor-dashboard" && !DOCTOR_ROLES.has(raw) && !DOCTOR_ROLES.has(key)) return "/dashboard";
		if (h === "/hospital-lab" && !LAB_ROLES.has(raw) && !LAB_ROLES.has(key)) return "/dashboard";
		if (ADMIN_ROLES.has(raw) && h === "/dashboard") return "/hospital-admin";
		if (LAB_ROLES.has(raw) && h === "/dashboard") return "/hospital-lab";
		if (DOCTOR_ROLES.has(raw) && h === "/dashboard") return "/hospital-doctor-dashboard";
		return h;
	} catch {
		return fallback;
	}
}
var ROLE_PRIORITY = [
	"platform_admin",
	"hospital_admin",
	"admin",
	"super_admin",
	"doctor",
	"hospital_doctor",
	"nurse",
	"ward_nurse",
	"matron",
	"midwife",
	"pharmacy_admin",
	"pharmacist",
	"pharmacy",
	"lab_admin",
	"lab_scientist",
	"lab",
	"radiology_admin",
	"radiographer",
	"radiology",
	"it_admin",
	"it_staff",
	"it",
	"cashier",
	"accountant",
	"billing_officer",
	"billing",
	"biller",
	"nhis_billing_officer",
	"hmo_officer",
	"hmo_admin",
	"hmo",
	"front_desk",
	"receptionist",
	"reception",
	"nhis_front_desk",
	"records_officer",
	"medical_records_officer",
	"medical_records",
	"records",
	"hospital_staff",
	"staff",
	"hospitalstaff",
	"general_staff",
	"patient"
];
var GENERIC_ROLES = /* @__PURE__ */ new Set([
	"staff",
	"hospital_staff",
	"hospitalstaff",
	"general_staff",
	"support_staff",
	"hospital_staff_login"
]);
function pickBestRole(roles) {
	const norm = roles.map((r) => String(r || "").toLowerCase().trim().replace(/[\s-]+/g, "_")).filter(Boolean);
	const real = norm.filter((r) => !GENERIC_ROLES.has(r) && r !== "patient");
	const pool = real.length ? real : norm;
	if (!pool.length) return null;
	for (const want of ROLE_PRIORITY) if (pool.includes(want)) return want;
	return pool[0];
}
async function resolveRoleForUser(user, fallbackRole) {
	const meta = user?.user_metadata || user?.app_metadata || {};
	const uid = user?.id;
	const collected = [];
	if (uid) {
		try {
			const { data } = await supabase.from("user_roles").select("role").eq("user_id", uid);
			(data || []).forEach((r) => r?.role && collected.push(String(r.role)));
		} catch {}
		try {
			const { data } = await supabase.from("hospital_staff").select("role, job_role, job_title, workstation").eq("user_id", uid);
			(data || []).forEach((row) => {
				const jr = row?.job_role || row?.workstation;
				if (jr) collected.push(String(jr));
				else if (row?.role) collected.push(String(row.role));
			});
		} catch {}
		try {
			const { data } = await supabase.from("hospital_staff").select("role, job_role, job_title, workstation").eq("email", user?.email || "");
			(data || []).forEach((row) => {
				const jr = row?.job_role || row?.workstation;
				if (jr) collected.push(String(jr));
				else if (row?.role) collected.push(String(row.role));
			});
		} catch {}
		try {
			const { data } = await supabase.from("profiles").select("role, job_role, job_title").eq("id", uid).limit(1).maybeSingle();
			const pr = data?.job_role || data?.role || data?.job_title;
			if (pr) collected.push(String(pr));
		} catch {}
	}
	const best = pickBestRole(collected);
	if (best) return best;
	const metaRole = meta?.requested_role || meta?.role || meta?.job_role || meta?.job_title || user?.app_metadata?.role;
	return metaRole ? String(metaRole) : fallbackRole;
}
function goToRoleHome(role, fallbackRole) {
	const roleKey = (role || "").toLowerCase().trim().replace(/[\s-]+/g, "_");
	const isAdmin = ADMIN_ROLES.has(roleKey);
	const target = safeHome(role, fallbackRole === "hospital_admin" && !isAdmin ? "/dashboard" : safeHome(fallbackRole, "/dashboard"));
	try {
		sessionStorage.setItem("dcoramed_staff_just_logged_in", JSON.stringify({
			role,
			at: Date.now()
		}));
	} catch {}
	window.location.href = target;
}
function RegulatorLogos() {
	const supa = (bucket, file) => {
		try {
			const r = supabase.storage.from(bucket).getPublicUrl(file);
			return r && r.data && r.data.publicUrl || "";
		} catch {
			return "";
		}
	};
	const staticCAC = (0, import_react.useMemo)(() => [
		"/cac-logo.png",
		"/cac-logo_1.png",
		"/cac-logo.jpg",
		"/cac-logo.jpeg",
		"/cac-logo.webp",
		"/cac-logo.svg",
		"/CAC-logo.png",
		"/CAC.png",
		"/cac.png",
		supa("public", "cac-logo.png"),
		supa("public", "cac-logo_1.png"),
		supa("public", "cac-logo.jpg"),
		supa("logos", "cac-logo.png"),
		supa("logos", "cac-logo_1.png"),
		"https://cac.gov.ng/wp-content/uploads/2019/11/cac-logo.png",
		"https://www.cac.gov.ng/wp-content/uploads/2019/11/logo.png"
	].filter(Boolean), []);
	const staticNDPC = (0, import_react.useMemo)(() => [
		"/ndpc-logo.png",
		"/ndpc-logo_1.png",
		"/ndpc-logo.jpg",
		"/NDPC-logo.png",
		supa("public", "ndpc-logo.png"),
		supa("public", "ndpc-logo_1.png"),
		supa("logos", "ndpc-logo.png"),
		supa("logos", "ndpc-logo_1.png"),
		"https://ndpc.gov.ng/wp-content/uploads/2024/02/NDPC_logo.png"
	].filter(Boolean), []);
	const [srcs, setSrcs] = (0, import_react.useState)({
		cac: staticCAC,
		ndpc: staticNDPC
	});
	const [idx, setIdx] = (0, import_react.useState)({
		cac: 0,
		ndpc: 0
	});
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		async function loadBoth() {
			const found = {
				cac: [],
				ndpc: []
			};
			const push = (kind, url) => {
				if (url && !found[kind].includes(url)) found[kind].push(url);
			};
			const pushFromRow = (row) => {
				const hay = String(`${row?.name || ""} ${row?.file_name || ""} ${row?.url || ""}`).toLowerCase();
				const url = row?.url || row?.public_url || (row?.file_name ? supa(row?.bucket || "logos", row.file_name) : "");
				if (hay.includes("cac")) push("cac", url);
				if (hay.includes("ndpc")) push("ndpc", url);
			};
			try {
				const { data } = await supabase.from("image_budget").select("name, file_name, url, public_url, bucket").limit(100);
				(data || []).forEach(pushFromRow);
			} catch {}
			try {
				const { data } = await supabase.from("site_images").select("name, file_name, url, public_url, bucket").limit(100);
				(data || []).forEach(pushFromRow);
			} catch {}
			for (const bucket of [
				"logos",
				"public",
				"images",
				"image-budget",
				"site-images"
			]) try {
				const { data } = await supabase.storage.from(bucket).list("", { limit: 100 });
				(data || []).forEach((f) => {
					const name = String(f?.name || "").toLowerCase();
					const url = supa(bucket, f.name);
					if (name.includes("cac")) push("cac", url);
					if (name.includes("ndpc")) push("ndpc", url);
				});
			} catch {}
			if (cancelled) return;
			if (found.cac.length || found.ndpc.length) setSrcs({
				cac: [.../* @__PURE__ */ new Set([...found.cac, ...staticCAC])],
				ndpc: [.../* @__PURE__ */ new Set([...found.ndpc, ...staticNDPC])]
			});
		}
		loadBoth();
		return () => {
			cancelled = true;
		};
	}, [staticCAC, staticNDPC]);
	const renderOne = (kind) => {
		const list = srcs[kind];
		const i = idx[kind];
		const label = kind === "cac" ? "CAC" : "NDPC";
		if (i >= list.length) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "font-black text-[20px] sm:text-[22px] tracking-tight text-slate-800",
			children: label
		});
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src: list[i],
			alt: label,
			loading: "eager",
			decoding: "async",
			className: "h-14 sm:h-[68px] w-auto max-w-full object-contain drop-shadow-md bg-white rounded-lg px-1",
			onError: () => setIdx((prev) => ({
				...prev,
				[kind]: prev[kind] + 1
			}))
		});
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-stretch justify-center gap-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex-1 flex items-center justify-center rounded-2xl border-2 border-slate-100 bg-slate-50 px-3 py-2 min-h-[84px]",
				children: renderOne("cac")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-px bg-slate-200 shrink-0" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex-1 flex items-center justify-center rounded-2xl border-2 border-[#0056D2]/30 bg-blue-50/50 px-3 py-2 min-h-[84px]",
				children: renderOne("ndpc")
			})
		]
	});
}
function AuthPage() {
	const isHospitalLocal = typeof window !== "undefined" && (window.location.hostname === "localhost" || window.location.hostname.startsWith("10.") || window.location.hostname.startsWith("192.168.") || window.location.hostname.startsWith("100."));
	(0, import_react.useEffect)(() => {
		if (!isHospitalLocal) return;
		const hide = () => {
			document.querySelectorAll("button, a").forEach((el) => {
				const txt = (el.textContent || "").toLowerCase();
				if (txt.includes("create account") || txt.includes("sign up") || txt.includes("create an account")) el.style.display = "none";
			});
		};
		hide();
		const obs = new MutationObserver(hide);
		obs.observe(document.body, {
			childList: true,
			subtree: true
		});
		return () => obs.disconnect();
	}, [isHospitalLocal]);
	const nav = useNavigate();
	const [portal, setPortal] = (0, import_react.useState)(PORTALS[0]);
	const [mode, setMode] = (0, import_react.useState)("signin");
	const [oauthBusy, setOauthBusy] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		const params = new URLSearchParams(window.location.search);
		const isOAuthReturn = params.get("oauth_return") === "1" || params.has("code") || window.location.hash.includes("access_token");
		const justLoggedIn = (() => {
			try {
				const v = sessionStorage.getItem("dcoramed_staff_just_logged_in");
				if (!v) return false;
				return Date.now() - JSON.parse(v).at < 15e3;
			} catch {
				return false;
			}
		})();
		if (isOAuthReturn) {
			setOauthBusy(true);
			(async () => {
				for (let i = 0; i < 20; i++) {
					const { data } = await supabase.auth.getSession();
					if (data?.session?.user) {
						goToRoleHome(await resolveRoleForUser(data.session.user, portal.defaultRole), portal.defaultRole);
						return;
					}
					await new Promise((r) => setTimeout(r, 300));
				}
				setOauthBusy(false);
			})();
			return;
		}
		if (justLoggedIn) return;
		try {
			supabase.auth.signOut().catch(() => {});
		} catch {}
		try {
			localStorage.removeItem("dcoramed_patient_login");
		} catch {}
		try {
			localStorage.removeItem("dcoramed_patient_login_type");
		} catch {}
		try {
			sessionStorage.removeItem("dcoramed_patient_just_logged_in");
		} catch {}
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "min-h-screen w-full relative overflow-hidden bg-[#eef6ff]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "absolute inset-0 pointer-events-none",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute -top-32 -left-32 w-[520px] h-[520px] bg-[#0056D2] rounded-full blur-[120px] opacity-30" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute top-1/4 -right-40 w-[460px] h-[460px] bg-[#00A69C] rounded-full blur-[110px] opacity-35" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute bottom-[-80px] left-1/3 w-[420px] h-[420px] bg-[#FF8A00] rounded-full blur-[120px] opacity-20" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute top-[60%] left-[8%] w-[180px] h-[180px] bg-[#7C3AED] rounded-full blur-[90px] opacity-20" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "absolute inset-0 opacity-[0.05]",
					style: {
						backgroundImage: "radial-gradient(circle at 1px 1px, #0056D2 1px, transparent 0)",
						backgroundSize: "22px 22px"
					}
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative z-10 min-h-screen w-full flex flex-col lg:flex-row",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "relative w-full h-[720px] sm:h-[740px] lg:h-screen lg:w-[52%] lg:sticky lg:top-0 shrink-0 overflow-hidden",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: "/login-team.jpg",
						alt: "D-Coramed care team",
						className: "absolute inset-0 w-full h-full object-cover object-top"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "absolute inset-0",
						style: { background: "linear-gradient(180deg, rgba(0,86,210,0.55) 0%, rgba(0,166,156,0.45) 45%, rgba(15,76,92,0.88) 100%)" }
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "absolute inset-0",
						style: { background: "linear-gradient(115deg, rgba(124,58,237,0.18) 0%, transparent 40%, rgba(255,138,0,0.18) 100%)" }
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "absolute top-4 left-4 sm:top-5 sm:left-6 flex items-center gap-2 z-10",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/",
							className: "flex items-center gap-2 bg-white rounded-full pl-1.5 pr-4 py-1.5 shadow-xl",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: dcoramed_logo_default,
								alt: "D-Coramed logo",
								className: "h-8 w-8 rounded-full object-contain bg-white"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-black tracking-tight text-[#0f4c5c] text-[14px] sm:text-[15px]",
								children: "D-CORAMED"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "hidden sm:inline-flex items-center gap-1 bg-white/20 backdrop-blur text-white text-[11px] font-bold px-2.5 py-1.5 rounded-full border border-white/30",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3 h-3" }), " Hospital Grade"]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "absolute top-4 right-4 sm:top-5 sm:right-6 z-10 flex gap-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "bg-white text-[#0056D2] text-[11px] font-black px-3 py-1.5 rounded-full shadow",
							children: "24/7 Portal"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "absolute bottom-0 left-0 right-0 p-4 sm:p-6 lg:p-7 z-10",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] sm:text-[12px] font-black tracking-[0.28em] text-teal-200",
								children: "TRUSTED CARE • D-CORAMED • NIGERIA"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
								className: "text-white font-black text-[24px] sm:text-[32px] lg:text-[36px] leading-[1.05] mt-2",
								children: [
									"Your health,",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
									"our priority."
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-3 gap-2 mt-4 max-w-[520px]",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "bg-white/95 backdrop-blur rounded-2xl p-3 shadow-lg",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[18px] sm:text-[20px] font-black text-[#0056D2] leading-none",
											children: "10k+"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] font-bold text-slate-600 mt-1",
											children: "Patients served"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "bg-[#00A69C] rounded-2xl p-3 shadow-lg",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[18px] sm:text-[20px] font-black text-white leading-none",
											children: "50+"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] font-bold text-white/90 mt-1",
											children: "Doctors & Nurses"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "bg-[#FF8A00] rounded-2xl p-3 shadow-lg",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[18px] sm:text-[20px] font-black text-white leading-none",
											children: "4.9 ★"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] font-bold text-white/90 mt-1",
											children: "Patient rating"
										})]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 mt-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-[11px] font-bold bg-white/15 text-white px-2.5 py-1 rounded-full border border-white/25 backdrop-blur flex items-center gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-3 h-3" }), " Secure"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-[11px] font-bold bg-white/15 text-white px-2.5 py-1 rounded-full border border-white/25 backdrop-blur flex items-center gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-3 h-3" }), " Always open"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-[11px] font-bold bg-white/15 text-white px-2.5 py-1 rounded-full border border-white/25 backdrop-blur flex items-center gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: "w-3 h-3" }), " Loved by patients"]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-4 rounded-[20px] bg-white shadow-[0_12px_40px_rgba(0,0,0,0.25)] p-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RegulatorLogos, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-center text-[11px] font-bold text-slate-600 mt-2",
									children: "NDPC • CAC — Registered & compliant. Your details are safe."
								})]
							})
						]
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "flex-1 flex flex-col min-h-0 lg:min-h-screen relative",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
						className: "flex items-center justify-between px-4 sm:px-6 lg:px-8 py-3 bg-white/80 backdrop-blur border-b border-white/60 sticky top-0 z-10",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/",
							className: "flex items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: dcoramed_logo_default,
									alt: "D-Coramed logo",
									className: "h-8 w-8 rounded-full object-contain"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-black tracking-tight text-[#0f4c5c]",
									children: "D-CORAMED"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "hidden sm:inline text-[11px] font-black bg-gradient-to-r from-[#0056D2] to-[#00A69C] text-white px-2 py-0.5 rounded-full",
									children: "HOSPITAL"
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
							className: "flex items-center gap-1 text-[13px] font-semibold text-slate-600",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/contact",
									className: "hover:text-[#0056D2] px-2",
									children: "Contact"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-slate-300",
									children: "·"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/faq",
									className: "hover:text-[#0056D2] px-2",
									children: "Help"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-slate-300",
									children: "·"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "link",
									className: "px-2 text-[13px] font-semibold text-[#0056D2]",
									onClick: () => setMode("signin"),
									children: "Login"
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex-1 flex items-start sm:items-center justify-center px-4 sm:px-6 py-6 sm:py-8 overflow-y-auto",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "w-full max-w-[460px] mx-auto",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-white rounded-[28px] shadow-[0_20px_60px_rgba(0,86,210,0.18)] border border-white overflow-hidden",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "h-1.5 w-full",
										style: { background: "linear-gradient(90deg,#0056D2,#00A69C,#FF8A00,#7C3AED)" }
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-5 sm:p-6",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[11px] font-black tracking-widest text-[#0056D2] bg-blue-50 px-2.5 py-1 rounded-full",
													children: "WELCOME TO D-CORAMED"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[11px] font-black bg-teal-50 text-teal-700 px-2.5 py-1 rounded-full",
													children: "● LIVE"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
												className: "text-[26px] sm:text-[28px] font-black tracking-tight text-slate-900 mt-3 leading-tight",
												children: mode === "signin" ? "Welcome back 👋" : "Create account"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-[13px] text-slate-500 mt-1 leading-relaxed",
												children: portal.key === "hospital_patient" ? "Hospital Patient? Login with your Hospital Number + Phone Number. No password needed. Opens your Hospital Portal." : portal.key === "dcoramed_patient" ? "D-CoRaMed Patient? Login with Email + Password. Opens your D-CoRaMed Patient Portal." : portal.key === "patient" ? "Patient? Login with your Hospital Number + Phone Number. No password needed." : portal.blurb
											}),
											oauthBusy && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "mt-4 rounded-2xl bg-blue-50 border border-blue-200 p-3 text-[13px] font-bold text-blue-800 flex items-center gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-4 h-4 animate-spin" }), " Signing you in with Google... opening your portal..."]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-1.5 mt-5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
													className: "text-[12px] font-black",
													children: "Your role"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
													value: portal.key,
													onValueChange: (key) => {
														if (key === "admin") {
															nav({ to: "/admin-login" });
															return;
														}
														const chosen = PORTALS.find((p) => p.key === key);
														if (chosen) {
															setPortal(chosen);
															setMode("signin");
														}
													},
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
														className: "h-12 rounded-2xl border-2 border-slate-100 focus:border-[#0056D2] bg-slate-50",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [PORTALS.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
														value: p.key,
														children: p.title.replace(" Login", "")
													}, p.key)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
														value: "admin",
														children: "Platform administrator"
													})] })]
												})]
											}),
											portal.key === "hospital_patient" || portal.key === "patient" ? mode === "signin" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PatientLoginForm, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PatientSignupInfo, { onBack: () => setMode("signin") }) : portal.key === "dcoramed_patient" ? mode === "signin" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DCoRaMedPatientLoginForm, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DCoRaMedPatientSignUpForm, { onBack: () => setMode("signin") }) : mode === "signin" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignInForm, { portal }) : portal.key === "hospital" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HospitalRequestForm, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignUpForm, {
												defaultRole: portal.defaultRole,
												portal: portal.key
											}, portal.key),
											portal.key !== "hospital_patient" && portal.key !== "patient" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												variant: "link",
												className: "w-full mt-3 font-semibold text-[#0056D2]",
												onClick: () => setMode(mode === "signin" ? "signup" : "signin"),
												children: mode === "signin" ? "Create account" : "Already have an account? Log in"
											}),
											(portal.key === "hospital_patient" || portal.key === "patient") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "mt-4 rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 p-3.5 text-[12px] text-amber-800 leading-relaxed",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Hospital Patient help:" }), " Hospital Number is on your card / file, e.g. DCORA/001. Phone must be the one you gave at registration. Changed phone? Tell Reception to update it, then login again."]
											}),
											" ",
											portal.key === "dcoramed_patient" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "mt-4 rounded-2xl bg-gradient-to-r from-blue-50 to-teal-50 border border-blue-200 p-3.5 text-[12px] text-blue-900 leading-relaxed",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "D-CoRaMed Patient help:" }), " Use the Email + Password you used when you created your D-CoRaMed account. Forgot password? Use Create account to make a new one. Hospital patients should use the Hospital Patient option in Your role above, not this one."]
											})
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-center text-[11px] text-slate-500 mt-4",
									children: "🔒 Your details are safe. Only you can see your file."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-3 flex justify-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[11px] font-bold bg-white shadow px-3 py-1.5 rounded-full",
										children: "🏥 For Every Hospital in Nigeria"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[11px] font-bold bg-white shadow px-3 py-1.5 rounded-full",
										children: "📍 Nigeria • 24/7"
									})]
								})
							]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
						className: "px-4 sm:px-6 py-3 text-center text-[12px] text-slate-500",
						children: [
							"© ",
							(/* @__PURE__ */ new Date()).getFullYear(),
							" D-Coramed • Trusted Care, Beautiful Experience"
						]
					})
				]
			})]
		})]
	});
}
function digitsOnlyStr(s) {
	return String(s || "").replace(/* @__PURE__ */ new RegExp("[^0-9]", "g"), "");
}
function normalizePhoneStr(s) {
	let d = digitsOnlyStr(s);
	if (!d) return "";
	if (d.startsWith("234") && d.length === 13) d = "0" + d.slice(3);
	if (d.length === 10 && !d.startsWith("0")) d = "0" + d;
	return d;
}
function phonesMatchStr(a, b) {
	const x = normalizePhoneStr(a);
	const y = normalizePhoneStr(b);
	if (!x || !y) return false;
	if (x === y) return true;
	return x.slice(-10) === y.slice(-10) && x.slice(-10).length === 10;
}
function normalizeHospitalNumberStr(s) {
	return String(s || "").trim().toUpperCase().replace(/* @__PURE__ */ new RegExp("\\s+", "g"), "");
}
function patientHospitalNumbersStr(p) {
	return [
		p?.hospital_number,
		p?.folder,
		p?.folder_no,
		p?.mrn,
		p?.hospital_patient_id,
		p?.patient_id
	].map((v) => normalizeHospitalNumberStr(v)).filter(Boolean);
}
function patientPhonesStr(p) {
	return [
		p?.phone,
		p?.phone_number,
		p?.mobile,
		p?.mobile_number,
		p?.contact_phone,
		p?.guardian_phone
	].filter(Boolean);
}
function PatientLoginForm() {
	const [hospitalNumber, setHospitalNumber] = (0, import_react.useState)("");
	const [phone, setPhone] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [errorMsg, setErrorMsg] = (0, import_react.useState)("");
	const [loginSuccess, setLoginSuccess] = (0, import_react.useState)(null);
	const goToPatientPage = (matched) => {
		window.location.href = "/hospital-patients?portal=hospital&patient=" + encodeURIComponent(matched.id) + "&from=patient-login";
	};
	async function submit(e) {
		e.preventDefault();
		const hn = normalizeHospitalNumberStr(hospitalNumber);
		const ph = normalizePhoneStr(phone);
		if (!hn) {
			setErrorMsg("Enter your Hospital Number. It is on your card / file, e.g. DCORA/001");
			return;
		}
		if (!ph || ph.length < 10) {
			setErrorMsg("Enter your correct phone number, e.g. 0803 123 4567");
			return;
		}
		setBusy(true);
		setErrorMsg("");
		try {
			const clean = hospitalNumber.trim();
			let candidates = [];
			const { data: byHn } = await supabase.from("hospital_patients").select("*").eq("hospital_number", clean).limit(5);
			if (byHn?.length) candidates = [...candidates, ...byHn];
			const { data: byFolder } = await supabase.from("hospital_patients").select("*").eq("folder", clean).limit(5);
			if (byFolder?.length) candidates = [...candidates, ...byFolder];
			const { data: byFolderNo } = await supabase.from("hospital_patients").select("*").eq("folder_no", clean).limit(5);
			if (byFolderNo?.length) candidates = [...candidates, ...byFolderNo];
			const { data: byMrn } = await supabase.from("hospital_patients").select("*").eq("mrn", clean).limit(5);
			if (byMrn?.length) candidates = [...candidates, ...byMrn];
			if (!candidates.length) {
				const { data: all } = await supabase.from("hospital_patients").select("*").order("created_at", { ascending: false }).limit(200);
				candidates = (all || []).filter((r) => patientHospitalNumbersStr(r).includes(hn));
			}
			const uniq = /* @__PURE__ */ new Map();
			for (const c of candidates) uniq.set(c.id, c);
			candidates = [...uniq.values()];
			if (!candidates.length) {
				setErrorMsg("Hospital Number not found. Check it again or ask Reception for your correct Hospital Number.");
				setBusy(false);
				return;
			}
			const matched = candidates.find((c) => patientPhonesStr(c).some((p) => phonesMatchStr(p, phone)));
			if (!matched) {
				setErrorMsg("Hospital Number and Phone Number do not match. Check both and try again. If you changed your phone, tell Reception to update it.");
				setBusy(false);
				return;
			}
			try {
				localStorage.setItem("dcoramed_patient_login", JSON.stringify({
					id: matched.id,
					hospital_number: matched.hospital_number || matched.folder || matched.mrn || hn,
					full_name: matched.full_name || matched.name || "",
					saved_at: (/* @__PURE__ */ new Date()).toISOString()
				}));
			} catch {}
			try {
				localStorage.setItem("dcoramed_patient_login_type", "hospital_patient");
			} catch {}
			try {
				sessionStorage.setItem("dcoramed_patient_just_logged_in", JSON.stringify({
					id: matched.id,
					at: Date.now()
				}));
			} catch {}
			toast.success(`Welcome back, ${matched.full_name || matched.name || "Patient"}! Opening your page...`);
			setLoginSuccess(matched);
			setBusy(false);
			setTimeout(() => {
				goToPatientPage(matched);
			}, 900);
		} catch (err) {
			console.error(err);
			setErrorMsg("Login failed. Check network and try again.");
			setBusy(false);
		}
	}
	if (loginSuccess) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-5 space-y-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-3xl p-5 text-center text-white shadow-xl",
				style: { background: "linear-gradient(135deg,#0056D2,#00A69C)" },
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mx-auto w-14 h-14 bg-white rounded-full grid place-items-center shadow",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-8 h-8 text-green-600" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "font-black text-[19px] mt-3",
						children: [
							"Welcome back, ",
							loginSuccess.full_name || loginSuccess.name || "Patient",
							"!"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-[13px] text-white/85 mt-1",
						children: ["Hospital Number: ", loginSuccess.hospital_number || loginSuccess.folder || hospitalNumber]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-[13px] text-white/85 mt-1 flex items-center justify-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-4 h-4 animate-spin" }), " Opening your Hospital Portal..."]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				className: "w-full h-12 rounded-2xl text-white font-black shadow-lg",
				style: { background: "linear-gradient(90deg,#0056D2,#00A69C)" },
				onClick: () => goToPatientPage(loginSuccess),
				children: "Open My Hospital Portal Now →"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				onClick: () => setLoginSuccess(null),
				className: "w-full text-[12px] font-bold text-slate-500 underline",
				children: "Not you? Login with another number"
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		onSubmit: submit,
		className: "space-y-4 mt-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-1.5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						className: "text-[12px] font-black",
						children: "Hospital Number *"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						required: true,
						value: hospitalNumber,
						onChange: (e) => {
							setHospitalNumber(e.target.value);
							setErrorMsg("");
						},
						placeholder: "e.g. DCORA/001",
						autoComplete: "off",
						className: "h-12 rounded-2xl font-bold border-2 border-slate-100 focus:border-[#0056D2] bg-slate-50"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-slate-500",
						children: "Found on your hospital card / file. Ask Reception if you don't know it."
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-1.5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						className: "text-[12px] font-black",
						children: "Phone Number *"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						required: true,
						value: phone,
						onChange: (e) => {
							setPhone(e.target.value);
							setErrorMsg("");
						},
						placeholder: "e.g. 0803 123 4567",
						inputMode: "tel",
						className: "h-12 rounded-2xl font-bold border-2 border-slate-100 focus:border-[#00A69C] bg-slate-50"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-slate-500",
						children: "Must be the phone you gave at registration. 0803... or +234803... both work."
					})
				]
			}),
			errorMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "bg-red-50 border border-red-200 text-red-700 rounded-2xl p-3 text-[13px] font-bold",
				children: errorMsg
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "submit",
				className: "w-full h-12 rounded-2xl text-white font-black shadow-lg text-[15px]",
				style: { background: "linear-gradient(90deg,#0056D2,#00A69C)" },
				disabled: busy,
				children: busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin mr-2" }), " Checking..."] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: ["Login With Hospital Number + Phone ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-4 h-4 ml-1" })] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "button",
				variant: "outline",
				className: "w-full rounded-full h-10 text-[12px] font-bold",
				onClick: () => {
					setHospitalNumber("");
					setPhone("");
					setErrorMsg("");
				},
				children: "Clear"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[11px] text-slate-500 text-center",
				children: "No password needed. Only your own file will open."
			})
		]
	});
}
function PatientSignupInfo({ onBack }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-5 space-y-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rounded-2xl border p-4 bg-gradient-to-r from-blue-50 to-teal-50 border-blue-200",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-black text-[15px] text-slate-900",
					children: "Hospital Patients don't create an account here"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-[13px] text-slate-600 mt-1 leading-relaxed",
					children: [
						"If you are already registered at the hospital, just login with your ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Hospital Number + Phone Number" }),
						". No email / password needed."
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-[13px] text-slate-600 mt-2 leading-relaxed",
					children: [
						"Not registered yet? Visit ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Reception" }),
						" — they will create your file and give you your Hospital Number."
					]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			className: "w-full h-12 rounded-2xl text-white font-black",
			style: { background: "linear-gradient(90deg,#0056D2,#00A69C)" },
			onClick: onBack,
			children: "Back to Hospital Patient Login →"
		})]
	});
}
function DCoRaMedPatientLoginForm() {
	const [email, setEmail] = (0, import_react.useState)("");
	const [password, setPassword] = (0, import_react.useState)("");
	const [showPassword, setShowPassword] = (0, import_react.useState)(false);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [googleBusy, setGoogleBusy] = (0, import_react.useState)(false);
	const [errorMsg, setErrorMsg] = (0, import_react.useState)("");
	const [loginSuccess, setLoginSuccess] = (0, import_react.useState)(null);
	const goToDcoramedPortal = () => {
		window.location.href = "/hospital-patients?portal=dcoramed&from=dcoramed-patient-login";
	};
	async function submit(e) {
		e.preventDefault();
		if (!email.trim()) {
			setErrorMsg("Enter your D-CoRaMed email.");
			return;
		}
		if (!password) {
			setErrorMsg("Enter your password.");
			return;
		}
		setBusy(true);
		setErrorMsg("");
		const { error, data } = await supabase.auth.signInWithPassword({
			email: email.trim(),
			password
		});
		setBusy(false);
		if (error) {
			setErrorMsg(friendlyAuthError(error.message));
			toast.error(friendlyAuthError(error.message));
			return;
		}
		try {
			localStorage.setItem("dcoramed_patient_login_type", "dcoramed_patient");
		} catch {}
		try {
			localStorage.setItem("dcoramed_patient_login", JSON.stringify({
				email: email.trim(),
				type: "dcoramed_patient",
				user_id: data?.user?.id || "",
				saved_at: (/* @__PURE__ */ new Date()).toISOString()
			}));
		} catch {}
		toast.success("Welcome back. Opening your D-CoRaMed Patient Portal...");
		setLoginSuccess({ email: email.trim() });
		setTimeout(() => {
			goToDcoramedPortal();
		}, 900);
	}
	async function google() {
		setGoogleBusy(true);
		try {
			localStorage.setItem("dcoramed_patient_login_type", "dcoramed_patient");
		} catch {}
		const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin + "/hospital-patients?portal=dcoramed&from=dcoramed-patient-login" });
		if (result.error) {
			setGoogleBusy(false);
			toast.error(friendlyAuthError(result.error.message));
			return;
		}
		if (result.redirected) return;
		toast.success("Signed in with Google.");
	}
	if (loginSuccess) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-5 space-y-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-3xl p-5 text-center text-white shadow-xl",
				style: { background: "linear-gradient(135deg,#0056D2,#00A69C)" },
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mx-auto w-14 h-14 bg-white rounded-full grid place-items-center shadow",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-8 h-8 text-green-600" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-black text-[19px] mt-3",
						children: "Welcome back!"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[13px] text-white/85 mt-1",
						children: loginSuccess.email
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-[13px] text-white/85 mt-1 flex items-center justify-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-4 h-4 animate-spin" }), " Opening your D-CoRaMed Patient Portal..."]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				className: "w-full h-12 rounded-2xl text-white font-black shadow-lg",
				style: { background: "linear-gradient(90deg,#0056D2,#00A69C)" },
				onClick: goToDcoramedPortal,
				children: "Open My D-CoRaMed Portal Now →"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				onClick: () => setLoginSuccess(null),
				className: "w-full text-[12px] font-bold text-slate-500 underline",
				children: "Not you? Login with another email"
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		onSubmit: submit,
		className: "space-y-4 mt-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-1.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					className: "text-[12px] font-black",
					children: "Email *"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 rounded-2xl border-2 border-slate-100 px-3 bg-slate-50 focus-within:border-[#0056D2]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, {
						className: "w-4 h-4 text-slate-400 shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						type: "email",
						required: true,
						value: email,
						onChange: (e) => {
							setEmail(e.target.value);
							setErrorMsg("");
						},
						placeholder: "e.g. you@email.com",
						className: "border-0 shadow-none px-0 focus-visible:ring-0 h-12 bg-transparent"
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-1.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					className: "text-[12px] font-black",
					children: "Password *"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 rounded-2xl border-2 border-slate-100 px-3 bg-slate-50 focus-within:border-[#0056D2]",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LockKeyhole, {
							className: "w-4 h-4 text-slate-400 shrink-0",
							"aria-hidden": "true"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							type: showPassword ? "text" : "password",
							required: true,
							value: password,
							onChange: (e) => {
								setPassword(e.target.value);
								setErrorMsg("");
							},
							placeholder: "Your D-CoRaMed password",
							className: "border-0 shadow-none px-0 focus-visible:ring-0 h-12 bg-transparent"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "ghost",
							size: "icon",
							onClick: () => setShowPassword(!showPassword),
							children: showPassword ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, {})
						})
					]
				})]
			}),
			errorMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "bg-red-50 border border-red-200 text-red-700 rounded-2xl p-3 text-[13px] font-bold",
				children: errorMsg
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "submit",
				className: "w-full h-12 rounded-2xl text-white font-black shadow-lg text-[15px]",
				style: { background: "linear-gradient(90deg,#0056D2,#00A69C)" },
				disabled: busy,
				children: busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin mr-2" }), " Checking..."] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: ["Login to D-CoRaMed Portal ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-4 h-4 ml-1" })] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					type: "button",
					variant: "outline",
					className: "rounded-2xl h-11 font-bold",
					onClick: google,
					disabled: googleBusy,
					children: [googleBusy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-black",
						children: "G"
					}), " Google"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					variant: "outline",
					className: "rounded-2xl h-11 font-bold",
					onClick: () => {
						setEmail("");
						setPassword("");
						setErrorMsg("");
					},
					children: "Clear"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[11px] text-slate-500 text-center",
				children: "D-CoRaMed Patient only. Hospital patients use Hospital Patient login with Hospital Number + Phone."
			})
		]
	});
}
function DCoRaMedPatientSignUpForm({ onBack }) {
	const [fullName, setFullName] = (0, import_react.useState)("");
	const [email, setEmail] = (0, import_react.useState)("");
	const [phone, setPhone] = (0, import_react.useState)("");
	const [password, setPassword] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	async function submit(e) {
		e.preventDefault();
		setBusy(true);
		const { error } = await supabase.auth.signUp({
			email: email.trim(),
			password,
			options: {
				emailRedirectTo: window.location.origin + "/auth",
				data: {
					full_name: fullName,
					phone,
					requested_role: "patient",
					portal: "dcoramed_patient"
				}
			}
		});
		setBusy(false);
		if (error) return toast.error(friendlyAuthError(error.message));
		try {
			localStorage.setItem("dcoramed_patient_login_type", "dcoramed_patient");
		} catch {}
		toast.success("D-CoRaMed Patient account created. Check your email to confirm, then login with Email + Password.");
		onBack();
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		onSubmit: submit,
		className: "space-y-4 mt-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
				className: "text-[12px] font-black",
				children: "Full name"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				required: true,
				value: fullName,
				onChange: (e) => setFullName(e.target.value),
				placeholder: "e.g. Adaeze Okafor",
				className: "h-12 rounded-2xl border-2 border-slate-100 bg-slate-50"
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
				className: "text-[12px] font-black",
				children: "Email"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				type: "email",
				required: true,
				value: email,
				onChange: (e) => setEmail(e.target.value),
				placeholder: "e.g. you@email.com",
				className: "h-12 rounded-2xl border-2 border-slate-100 bg-slate-50"
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
				className: "text-[12px] font-black",
				children: "Phone"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				value: phone,
				onChange: (e) => setPhone(e.target.value),
				placeholder: "e.g. 0803 123 4567",
				className: "h-12 rounded-2xl border-2 border-slate-100 bg-slate-50"
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
				className: "text-[12px] font-black",
				children: "Password"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				type: "password",
				required: true,
				value: password,
				onChange: (e) => setPassword(e.target.value),
				placeholder: "Create a password",
				className: "h-12 rounded-2xl border-2 border-slate-100 bg-slate-50"
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				type: "submit",
				className: "w-full h-12 rounded-2xl text-white font-black shadow-lg",
				style: { background: "linear-gradient(90deg,#0056D2,#00A69C)" },
				disabled: busy,
				children: [busy && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 mr-2 animate-spin" }), "Create D-CoRaMed Patient Account"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "button",
				variant: "outline",
				className: "w-full h-11 rounded-2xl font-bold",
				onClick: onBack,
				children: "Back to D-CoRaMed Patient Login →"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[11px] text-slate-500 text-center",
				children: "Hospital patients do not create an account here. Use Hospital Patient login with Hospital Number + Phone."
			})
		]
	});
}
function SignInForm({ portal }) {
	const [email, setEmail] = (0, import_react.useState)("");
	const [password, setPassword] = (0, import_react.useState)("");
	const [showPassword, setShowPassword] = (0, import_react.useState)(false);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [googleBusy, setGoogleBusy] = (0, import_react.useState)(false);
	const [loginSuccess, setLoginSuccess] = (0, import_react.useState)(null);
	const [pendingRole, setPendingRole] = (0, import_react.useState)("");
	const goNow = (role) => goToRoleHome(role, portal.defaultRole);
	async function submit(e) {
		e.preventDefault();
		setBusy(true);
		const { error, data } = await supabase.auth.signInWithPassword({
			email: email.trim(),
			password
		});
		if (error) {
			setBusy(false);
			return toast.error(friendlyAuthError(error.message));
		}
		const role = await resolveRoleForUser(data?.user || (await supabase.auth.getUser()).data?.user, portal.defaultRole);
		setPendingRole(role);
		setLoginSuccess({
			email: email.trim(),
			role
		});
		setBusy(false);
		toast.success("Welcome back. Opening your portal...");
		setTimeout(() => goNow(role), 900);
	}
	async function google() {
		setGoogleBusy(true);
		const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin + "/auth?oauth_return=1" });
		if (result.error) {
			setGoogleBusy(false);
			toast.error(friendlyAuthError(result.error.message));
			return;
		}
		if (result.redirected) return;
		toast.success("Signed in with Google.");
	}
	if (loginSuccess) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-5 space-y-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-3xl p-5 text-center text-white shadow-xl",
				style: { background: "linear-gradient(135deg,#0056D2,#00A69C)" },
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mx-auto w-14 h-14 bg-white rounded-full grid place-items-center shadow",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-8 h-8 text-green-600" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-black text-[19px] mt-3",
						children: "Welcome back!"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[13px] text-white/85 mt-1",
						children: loginSuccess.email
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-[13px] text-white/85 mt-1 flex items-center justify-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-4 h-4 animate-spin" }), " Opening your portal..."]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				className: "w-full h-12 rounded-2xl text-white font-black shadow-lg",
				style: { background: "linear-gradient(90deg,#0056D2,#00A69C)" },
				onClick: () => goNow(pendingRole || portal.defaultRole),
				children: "Open My Portal Now →"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				onClick: () => setLoginSuccess(null),
				className: "w-full text-[12px] font-bold text-slate-500 underline",
				children: "Not you? Login with another email"
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		onSubmit: submit,
		className: "space-y-4 mt-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-1.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					className: "text-[12px] font-black",
					children: "Email"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 rounded-2xl border-2 border-slate-100 px-3 bg-slate-50 focus-within:border-[#0056D2]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, {
						className: "w-4 h-4 text-slate-400 shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						type: "email",
						required: true,
						value: email,
						onChange: (e) => setEmail(e.target.value),
						className: "border-0 shadow-none px-0 focus-visible:ring-0 h-12 bg-transparent"
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-1.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					className: "text-[12px] font-black",
					children: "Password"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 rounded-2xl border-2 border-slate-100 px-3 bg-slate-50 focus-within:border-[#0056D2]",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LockKeyhole, {
							className: "w-4 h-4 text-slate-400 shrink-0",
							"aria-hidden": "true"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							type: showPassword ? "text" : "password",
							required: true,
							value: password,
							onChange: (e) => setPassword(e.target.value),
							className: "border-0 shadow-none px-0 focus-visible:ring-0 h-12 bg-transparent"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "ghost",
							size: "icon",
							onClick: () => setShowPassword(!showPassword),
							children: showPassword ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, {})
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "submit",
				className: "w-full h-12 rounded-2xl text-white font-black shadow-lg",
				style: { background: "linear-gradient(90deg,#0056D2,#0f4c5c)" },
				disabled: busy,
				children: busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin mr-2" }), " Signing you in..."] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: "Login" })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					type: "button",
					variant: "outline",
					className: "rounded-2xl h-11 font-bold",
					onClick: google,
					disabled: googleBusy,
					children: [googleBusy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-black",
						children: "G"
					}), " Google"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					type: "button",
					variant: "outline",
					className: "rounded-2xl h-11 font-bold",
					disabled: true,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Apple, { className: "h-4 w-4 mr-1" }), "Apple"]
				})]
			})
		]
	});
}
function SignUpForm({ defaultRole, portal }) {
	const [fullName, setFullName] = (0, import_react.useState)("");
	const [email, setEmail] = (0, import_react.useState)("");
	const [phone, setPhone] = (0, import_react.useState)("");
	const [password, setPassword] = (0, import_react.useState)("");
	const [role, setRole] = (0, import_react.useState)(defaultRole);
	const [busy, setBusy] = (0, import_react.useState)(false);
	async function submit(e) {
		e.preventDefault();
		setBusy(true);
		const { error } = await supabase.auth.signUp({
			email: email.trim(),
			password,
			options: {
				emailRedirectTo: `${window.location.origin}/auth`,
				data: {
					full_name: fullName,
					phone,
					requested_role: role
				}
			}
		});
		setBusy(false);
		if (error) return toast.error(friendlyAuthError(error.message));
		toast.success(`${ROLE_LABEL[role]} account created`);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		onSubmit: submit,
		className: "space-y-4 mt-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
				className: "text-[12px] font-black",
				children: "Full name"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				required: true,
				value: fullName,
				onChange: (e) => setFullName(e.target.value),
				className: "h-12 rounded-2xl border-2 border-slate-100 bg-slate-50"
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
				className: "text-[12px] font-black",
				children: "Email"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				type: "email",
				required: true,
				value: email,
				onChange: (e) => setEmail(e.target.value),
				className: "h-12 rounded-2xl border-2 border-slate-100 bg-slate-50"
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
				className: "text-[12px] font-black",
				children: "Phone"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				value: phone,
				onChange: (e) => setPhone(e.target.value),
				className: "h-12 rounded-2xl border-2 border-slate-100 bg-slate-50"
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
				className: "text-[12px] font-black",
				children: "Password"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				type: "password",
				required: true,
				value: password,
				onChange: (e) => setPassword(e.target.value),
				className: "h-12 rounded-2xl border-2 border-slate-100 bg-slate-50"
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				type: "submit",
				className: "w-full h-12 rounded-2xl text-white font-black shadow-lg",
				style: { background: "linear-gradient(90deg,#0056D2,#00A69C)" },
				disabled: busy,
				children: [busy && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 mr-2 animate-spin" }), "Create account"]
			})
		]
	});
}
var HOSPITAL_CONSENT = "I agree that D-Coramed may store these details";
function HospitalRequestForm() {
	const send = useServerFn(submitSupportMessage);
	const [f, setF] = (0, import_react.useState)({
		hospital: "",
		contact: "",
		email: "",
		phone: "",
		address: "",
		note: ""
	});
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [done, setDone] = (0, import_react.useState)(false);
	const set = (k) => (e) => setF((s) => ({
		...s,
		[k]: e.target.value
	}));
	const submit = async (e) => {
		e.preventDefault();
		setBusy(true);
		try {
			await send({ data: {
				fullName: f.contact,
				email: f.email,
				phone: f.phone,
				topic: "provider_onboarding",
				message: `Hospital: ${f.hospital}`,
				consent: true,
				consentText: HOSPITAL_CONSENT,
				sourcePath: "/auth#hospital-request"
			} });
			setDone(true);
		} catch (err) {
			toast.error(err?.message ?? "Error");
		} finally {
			setBusy(false);
		}
	};
	if (done) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-4 p-5 border rounded-2xl bg-emerald-50 border-emerald-200 text-emerald-800 font-bold text-center",
		children: ["✅ Request sent to ", f.email]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		onSubmit: submit,
		className: "mt-4 space-y-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
				className: "text-[12px] font-black",
				children: "Hospital name *"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				value: f.hospital,
				onChange: set("hospital"),
				className: "h-12 rounded-2xl border-2 border-slate-100 bg-slate-50"
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
				className: "text-[12px] font-black",
				children: "Contact person *"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				value: f.contact,
				onChange: set("contact"),
				className: "h-12 rounded-2xl border-2 border-slate-100 bg-slate-50"
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					className: "text-[12px] font-black",
					children: "Email *"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					type: "email",
					value: f.email,
					onChange: set("email"),
					className: "h-12 rounded-2xl border-2 border-slate-100 bg-slate-50"
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					className: "text-[12px] font-black",
					children: "Phone"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					value: f.phone,
					onChange: set("phone"),
					className: "h-12 rounded-2xl border-2 border-slate-100 bg-slate-50"
				})] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				type: "submit",
				className: "w-full h-12 rounded-2xl text-white font-black shadow-lg",
				style: { background: "linear-gradient(90deg,#0056D2,#00A69C)" },
				disabled: busy,
				children: [busy && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 mr-2 animate-spin" }), "Send request"]
			})
		]
	});
}
//#endregion
export { AuthPage as component };
