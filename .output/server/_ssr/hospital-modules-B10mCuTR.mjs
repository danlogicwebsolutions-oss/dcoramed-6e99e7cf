import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-OIWeQEun.mjs";
import { x as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { A as Sparkles, L as ShieldCheck, Mt as Lock, Q as RefreshCw, fr as ArrowUpRight, rr as Blocks } from "../_libs/lucide-react.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { a as useHospital } from "./use-hospital-BZOZAwVE.mjs";
import { t as HospitalPortalShell } from "./portal-shell-DjLgO9yC.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-modules-B10mCuTR.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var HOSPITAL_MODULES = [
	{
		id: "reception",
		name: "Reception & registration",
		group: "Patient care",
		to: "/hospital-reception"
	},
	{
		id: "emr",
		name: "Electronic medical records",
		group: "Patient care",
		to: "/hospital-doctor"
	},
	{
		id: "doctor",
		name: "Doctor workstation",
		group: "Patient care",
		to: "/hospital-doctor-dashboard"
	},
	{
		id: "nurse",
		name: "Nursing & triage",
		group: "Patient care",
		to: "/hospital-nurse"
	},
	{
		id: "wards",
		name: "Admissions & wards",
		group: "Patient care",
		to: "/hospital-admissions"
	},
	{
		id: "patient",
		name: "Patient portal",
		group: "Patient care",
		to: "/hospital-care"
	},
	{
		id: "telemedicine",
		name: "Telemedicine",
		group: "Patient care",
		to: null
	},
	{
		id: "icu",
		name: "ICU / HDU / NICU",
		group: "Patient care",
		to: null
	},
	{
		id: "surgery",
		name: "Surgical theatre",
		group: "Patient care",
		to: null
	},
	{
		id: "ambulance",
		name: "Ambulance dispatch",
		group: "Patient care",
		to: null
	},
	{
		id: "lab",
		name: "Laboratory",
		group: "Diagnostics",
		to: "/hospital-diagnostics"
	},
	{
		id: "radiology",
		name: "Radiology & imaging",
		group: "Diagnostics",
		to: "/hospital-radiology"
	},
	{
		id: "blood",
		name: "Blood bank",
		group: "Diagnostics",
		to: null
	},
	{
		id: "equipment",
		name: "Equipment interfaces",
		group: "Diagnostics",
		to: null
	},
	{
		id: "pharmacy",
		name: "Pharmacy",
		group: "Finance & supplies",
		to: "/hospital-pharmacy"
	},
	{
		id: "billing",
		name: "Billing & NHIS vetting",
		group: "Finance & supplies",
		to: "/hospital-billing"
	},
	{
		id: "inventory",
		name: "Drug store & inventory",
		group: "Finance & supplies",
		to: "/hospital-inventory"
	},
	{
		id: "analytics",
		name: "Accounts & analytics",
		group: "Finance & supplies",
		to: "/hospital-accounts"
	},
	{
		id: "pos",
		name: "Retail pharmacy POS",
		group: "Finance & supplies",
		to: null
	},
	{
		id: "wholesale",
		name: "Pharmacy wholesale",
		group: "Finance & supplies",
		to: null
	},
	{
		id: "payroll",
		name: "Payroll",
		group: "People & operations",
		to: null
	},
	{
		id: "hr",
		name: "Staff & departments",
		group: "People & operations",
		to: "/hospital-admin"
	},
	{
		id: "cssd",
		name: "CSSD & sterilization",
		group: "People & operations",
		to: null
	},
	{
		id: "kitchen",
		name: "Kitchen & dietary",
		group: "People & operations",
		to: null
	},
	{
		id: "laundry",
		name: "Laundry & linen",
		group: "People & operations",
		to: null
	},
	{
		id: "biomedical",
		name: "Biomedical maintenance",
		group: "People & operations",
		to: null
	}
];
var MODULE_GROUPS = [
	"Patient care",
	"Diagnostics",
	"Finance & supplies",
	"People & operations"
];
function HospitalModulesPage() {
	const ctx = useHospital();
	const hospital = ctx?.hospital;
	const hospitalName = hospital?.name || "Hospital Workspace";
	const hospitalId = hospital?.id || "";
	const [activeLicenses, setActiveLicenses] = (0, import_react.useState)({});
	const [loadingLicenses, setLoadingLicenses] = (0, import_react.useState)(true);
	const fetchModuleLicenses = async () => {
		if (!hospitalId) {
			setLoadingLicenses(false);
			return;
		}
		setLoadingLicenses(true);
		try {
			const { data, error } = await supabase.from("hospital_modules").select("module_key, is_active").eq("hospital_id", hospitalId);
			if (error) throw error;
			if (data) {
				const licenseMap = {};
				data.forEach((item) => {
					licenseMap[item.module_key] = item.is_active;
				});
				setActiveLicenses(licenseMap);
			}
		} catch (err) {
			console.warn("Using default module configuration state:", err);
		} finally {
			setLoadingLicenses(false);
		}
	};
	(0, import_react.useEffect)(() => {
		fetchModuleLicenses();
	}, [hospitalId]);
	const connectedWorkspaces = HOSPITAL_MODULES.filter((m) => m.to).length;
	const activeCount = Object.values(activeLicenses).filter(Boolean).length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HospitalPortalShell, {
		ctx,
		title: "Hospital modules",
		allowed: ["hospital_admin"],
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-[#0056D2] text-white rounded-2xl p-6 shadow-sm border border-[#0056D2] flex flex-col md:flex-row md:items-center justify-between gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 text-blue-100 text-xs font-bold uppercase tracking-wider",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-4 h-4" }),
									" ",
									hospitalName,
									" • Workspace Directory"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "text-2xl font-black tracking-tight",
								children: "Active Enterprise Modules"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-blue-50 text-xs",
								children: [
									"Manage patient care, diagnostics, pharmacy, HRMS, and clinical finance workflows assigned to ",
									hospitalName,
									"."
								]
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex items-center gap-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							onClick: fetchModuleLicenses,
							variant: "outline",
							size: "sm",
							className: "bg-[#0056D2] hover:bg-[#0056D2] text-white border-blue-600 text-xs font-bold gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: `h-3.5 w-3.5 ${loadingLicenses ? "animate-spin" : ""}` }), " Sync Status"]
						})
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "p-2.5 bg-blue-50 text-[#0056D2] rounded-xl",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Blocks, { className: "h-6 w-6" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-extrabold text-slate-900 text-sm",
							children: "26 Platform Modules Available"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-slate-500",
							children: "Configured for clinical operations"
						})] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 flex-wrap",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
							variant: "secondary",
							className: "px-3 py-1 text-xs font-bold bg-blue-50 text-[#0056D2] border border-blue-50",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3 h-3 mr-1 inline" }),
								" ",
								connectedWorkspaces,
								" Connected Workspaces"
							]
						}), activeCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
							className: "px-3 py-1 text-xs font-bold bg-blue-600 text-white",
							children: [activeCount, " Subscribed"]
						})]
					})]
				}),
				MODULE_GROUPS.map((group) => {
					const groupModules = HOSPITAL_MODULES.filter((module) => module.group === group);
					if (groupModules.length === 0) return null;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "text-base font-extrabold text-slate-900 pb-2 border-b border-slate-100 flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: group }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-xs font-semibold text-slate-400 font-mono",
								children: [
									groupModules.length,
									" ",
									groupModules.length === 1 ? "module" : "modules"
								]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "divide-y divide-slate-100",
							children: groupModules.map((module) => {
								const modKey = module.id || module.name.toLowerCase().replace(/\s+/g, "-");
								const isDbActive = activeLicenses[modKey] ?? true;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "flex flex-wrap items-center justify-between gap-3 py-3.5 hover:bg-slate-50/80 px-2 rounded-xl transition",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-0.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-bold text-slate-900 text-xs block",
											children: module.name
										}), module.to && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-[10px] text-slate-400 font-mono",
											children: ["Route: ", module.to]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex items-center gap-2",
										children: module.to ? isDbActive ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											asChild: true,
											variant: "outline",
											size: "sm",
											className: "bg-[#0056D2] hover:bg-[#0056D2] text-white border-none font-bold text-xs gap-1 rounded-xl shadow-sm",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
												to: module.to,
												children: ["Open Workspace ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, { className: "h-3.5 w-3.5" })]
											})
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
											variant: "outline",
											className: "bg-amber-50 text-amber-800 border-amber-200 text-[11px] font-bold px-2.5 py-1 gap-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-3 h-3 text-amber-600" }), " Subscription Pending"]
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
											variant: "outline",
											className: "text-slate-500 bg-slate-50 text-[11px] font-medium border-slate-200",
											children: "Integration Pending"
										})
									})]
								}, module.id);
							})
						})]
					}, group);
				})
			]
		})
	});
}
//#endregion
export { HospitalModulesPage as component };
