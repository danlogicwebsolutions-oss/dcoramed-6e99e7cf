import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { S as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { Ct as Package, Fr as Activity, H as ShieldCheck, Ht as Lock, I as Siren, N as Sparkles, On as Droplets, Pr as Ambulance, Q as ScanLine, R as ShoppingCart, Tr as ArrowUpRight, X as Scissors, at as ReceiptText, b as Truck, c as Video, d as UtensilsCrossed, f as Users, ft as Pill, hr as Blocks, k as Stethoscope, lr as Cable, m as UserRound, mn as FlaskConical, nt as RefreshCw, r as Wrench, s as Wallet, tr as ChartColumn, vr as BedDouble, z as Shirt, zn as ClipboardList } from "../_libs/lucide-react.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { a as useHospital } from "./use-hospital-D5MGPrJt.mjs";
import { t as HospitalPortalShell } from "./portal-shell-CyNoSeEL.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-modules-D6BVYyd8.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var MODULE_GROUPS = [
	"Patient care",
	"Diagnostics",
	"Finance & supplies",
	"People & operations"
];
var HOSPITAL_MODULES = [
	{
		id: "reception",
		name: "Reception & Registration",
		shortName: "Reception",
		description: "Register patients, open visits, send to Cashier & Triage. One open visit per patient.",
		group: "Patient care",
		to: "/hospital-reception",
		icon: ClipboardList,
		color: "from-blue-500 to-blue-700",
		status: "live",
		roles: [
			"receptionist",
			"records_officer",
			"cashier",
			"hospital_admin",
			"hospital_it",
			"nhis_front_desk",
			"billing_officer"
		],
		keywords: [
			"register",
			"reception",
			"visit",
			"patient",
			"vh",
			"queue"
		]
	},
	{
		id: "emr",
		name: "Electronic Medical Records",
		shortName: "EMR",
		description: "Full patient record — history, encounters, notes, and documents.",
		group: "Patient care",
		to: "/hospital-doctor",
		icon: ClipboardList,
		color: "from-indigo-500 to-indigo-700",
		status: "live",
		roles: [],
		keywords: [
			"emr",
			"record",
			"history",
			"file",
			"patient"
		]
	},
	{
		id: "doctor",
		name: "Doctor Workstation",
		shortName: "Doctor",
		description: "Doctor queue, consultations, prescriptions, and discharge.",
		group: "Patient care",
		to: "/hospital-doctor-dashboard",
		icon: Stethoscope,
		color: "from-emerald-500 to-emerald-700",
		status: "live",
		roles: [
			"doctor",
			"hospital_admin",
			"hospital_it"
		],
		keywords: [
			"doctor",
			"consult",
			"prescription",
			"diagnosis",
			"workstation"
		]
	},
	{
		id: "nurse",
		name: "Nursing & Triage",
		shortName: "Nursing",
		description: "Vitals, triage queue, nursing observations, and care plans.",
		group: "Patient care",
		to: "/hospital-nurse",
		icon: Activity,
		color: "from-rose-500 to-rose-700",
		status: "live",
		roles: [
			"nurse",
			"triage_nurse",
			"hospital_admin",
			"hospital_it"
		],
		keywords: [
			"nurse",
			"triage",
			"vitals",
			"bp",
			"temperature"
		]
	},
	{
		id: "wards",
		name: "Admissions & Wards",
		shortName: "Wards",
		description: "Admit, transfer, bed management, and ward rounds.",
		group: "Patient care",
		to: "/hospital-admissions",
		icon: BedDouble,
		color: "from-sky-500 to-sky-700",
		status: "live",
		roles: [],
		keywords: [
			"ward",
			"admission",
			"bed",
			"inpatient"
		]
	},
	{
		id: "patient",
		name: "Patient Portal",
		shortName: "Patient",
		description: "Patient self-service — appointments, results, and bills.",
		group: "Patient care",
		to: "/hospital-care",
		icon: UserRound,
		color: "from-cyan-500 to-cyan-700",
		status: "live",
		roles: [],
		keywords: [
			"patient",
			"portal",
			"appointment"
		]
	},
	{
		id: "telemedicine",
		name: "Telemedicine",
		shortName: "Telehealth",
		description: "Video consultations, remote follow-up, and e-prescriptions.",
		group: "Patient care",
		to: null,
		icon: Video,
		color: "from-violet-500 to-violet-700",
		status: "coming_soon",
		badge: "Coming Soon",
		roles: [],
		keywords: [
			"tele",
			"video",
			"remote",
			"online"
		]
	},
	{
		id: "icu",
		name: "ICU / HDU / NICU",
		shortName: "ICU",
		description: "Critical care — ICU, HDU, and neonatal monitoring.",
		group: "Patient care",
		to: null,
		icon: Siren,
		color: "from-red-500 to-red-700",
		status: "coming_soon",
		badge: "Coming Soon",
		roles: [],
		keywords: [
			"icu",
			"hdu",
			"nicu",
			"critical",
			"ventilator"
		]
	},
	{
		id: "surgery",
		name: "Surgical Theatre",
		shortName: "Theatre",
		description: "Theatre lists, anaesthesia, surgery notes, and recovery.",
		group: "Patient care",
		to: null,
		icon: Scissors,
		color: "from-slate-500 to-slate-700",
		status: "coming_soon",
		badge: "Coming Soon",
		roles: [],
		keywords: [
			"surgery",
			"theatre",
			"operation",
			"ot"
		]
	},
	{
		id: "ambulance",
		name: "Ambulance Dispatch",
		shortName: "Ambulance",
		description: "Ambulance requests, dispatch tracking, and crew assignment.",
		group: "Patient care",
		to: null,
		icon: Ambulance,
		color: "from-amber-500 to-amber-700",
		status: "coming_soon",
		badge: "Coming Soon",
		roles: [],
		keywords: [
			"ambulance",
			"dispatch",
			"emergency",
			"transport"
		]
	},
	{
		id: "lab",
		name: "Laboratory",
		shortName: "Lab",
		description: "Lab orders, sample tracking, results, and NHIS vetting.",
		group: "Diagnostics",
		to: "/hospital-diagnostics",
		icon: FlaskConical,
		color: "from-teal-500 to-teal-700",
		status: "live",
		roles: [
			"lab_technician",
			"lab_scientist",
			"hospital_admin",
			"hospital_it"
		],
		keywords: [
			"lab",
			"test",
			"sample",
			"result",
			"blood test"
		]
	},
	{
		id: "radiology",
		name: "Radiology & Imaging",
		shortName: "Radiology",
		description: "X-ray, ultrasound, CT, MRI — orders and reports.",
		group: "Diagnostics",
		to: "/hospital-radiology",
		icon: ScanLine,
		color: "from-purple-500 to-purple-700",
		status: "live",
		roles: [
			"radiologist",
			"radiographer",
			"hospital_admin",
			"hospital_it"
		],
		keywords: [
			"xray",
			"scan",
			"ultrasound",
			"ct",
			"mri",
			"imaging"
		]
	},
	{
		id: "blood",
		name: "Blood Bank",
		shortName: "Blood Bank",
		description: "Blood stock, grouping, cross-matching, and transfusion.",
		group: "Diagnostics",
		to: null,
		icon: Droplets,
		color: "from-red-500 to-rose-700",
		status: "coming_soon",
		badge: "Coming Soon",
		roles: [],
		keywords: [
			"blood",
			"donor",
			"transfusion"
		]
	},
	{
		id: "equipment",
		name: "Equipment Interfaces",
		shortName: "Equipment",
		description: "Lab analysers, imaging devices, and HL7 interfaces.",
		group: "Diagnostics",
		to: null,
		icon: Cable,
		color: "from-slate-500 to-slate-700",
		status: "coming_soon",
		badge: "Coming Soon",
		roles: ["hospital_it", "hospital_admin"],
		keywords: [
			"equipment",
			"interface",
			"hl7",
			"analyser",
			"device"
		]
	},
	{
		id: "pharmacy",
		name: "Pharmacy",
		shortName: "Pharmacy",
		description: "Dispense, stock, prescriptions, and NHIS vetting.",
		group: "Finance & supplies",
		to: "/hospital-pharmacy",
		icon: Pill,
		color: "from-emerald-500 to-green-700",
		status: "live",
		roles: [
			"pharmacist",
			"pharmacy_technician",
			"hospital_admin",
			"hospital_it"
		],
		keywords: [
			"pharmacy",
			"drug",
			"dispense",
			"medicine"
		]
	},
	{
		id: "billing",
		name: "Billing & NHIS Vetting",
		shortName: "Billing",
		description: "Invoices, payments, cashier, and NHIS / HMO vetting.",
		group: "Finance & supplies",
		to: "/hospital-billing",
		icon: ReceiptText,
		color: "from-amber-500 to-amber-700",
		status: "live",
		roles: [
			"cashier",
			"billing_officer",
			"nhis_billing_officer",
			"hospital_admin",
			"hospital_it"
		],
		keywords: [
			"billing",
			"invoice",
			"payment",
			"cashier",
			"nhis",
			"vetting"
		]
	},
	{
		id: "inventory",
		name: "Drug Store & Inventory",
		shortName: "Inventory",
		description: "Central store, stock levels, expiry, and requisitions.",
		group: "Finance & supplies",
		to: "/hospital-inventory",
		icon: Package,
		color: "from-orange-500 to-orange-700",
		status: "live",
		roles: [
			"store_keeper",
			"pharmacist",
			"hospital_admin",
			"hospital_it"
		],
		keywords: [
			"inventory",
			"store",
			"stock",
			"expiry"
		]
	},
	{
		id: "analytics",
		name: "Accounts & Analytics",
		shortName: "Analytics",
		description: "Revenue, collections, reports, and hospital analytics.",
		group: "Finance & supplies",
		to: "/hospital-accounts",
		icon: ChartColumn,
		color: "from-blue-500 to-indigo-700",
		status: "live",
		roles: [
			"hospital_admin",
			"hospital_it",
			"accountant"
		],
		keywords: [
			"account",
			"analytics",
			"report",
			"revenue",
			"dashboard"
		]
	},
	{
		id: "pos",
		name: "Retail Pharmacy POS",
		shortName: "POS",
		description: "Walk-in pharmacy sales, receipts, and daily till.",
		group: "Finance & supplies",
		to: null,
		icon: ShoppingCart,
		color: "from-green-500 to-green-700",
		status: "coming_soon",
		badge: "Coming Soon",
		roles: [],
		keywords: [
			"pos",
			"retail",
			"sales",
			"till"
		]
	},
	{
		id: "wholesale",
		name: "Pharmacy Wholesale",
		shortName: "Wholesale",
		description: "Wholesale drug sales, distributors, and bulk orders.",
		group: "Finance & supplies",
		to: null,
		icon: Truck,
		color: "from-teal-500 to-teal-700",
		status: "coming_soon",
		badge: "Coming Soon",
		roles: [],
		keywords: [
			"wholesale",
			"bulk",
			"distributor"
		]
	},
	{
		id: "payroll",
		name: "Payroll",
		shortName: "Payroll",
		description: "Staff payroll, PAYE, allowances, and payslips.",
		group: "People & operations",
		to: "/hospital-payroll",
		icon: Wallet,
		color: "from-amber-400 to-amber-600",
		status: "live",
		roles: [
			"hospital_admin",
			"hospital_it",
			"accountant"
		],
		keywords: [
			"payroll",
			"salary",
			"paye",
			"payslip"
		]
	},
	{
		id: "hr",
		name: "Staff & Departments",
		shortName: "Staff Admin",
		description: "Staff accounts, roles, departments, permissions, and hospital admin.",
		group: "People & operations",
		to: "/hospital-admin",
		icon: Users,
		color: "from-blue-500 to-blue-700",
		status: "live",
		badge: "Admin",
		roles: ["hospital_admin", "hospital_it"],
		keywords: [
			"staff",
			"hr",
			"department",
			"role",
			"admin"
		]
	},
	{
		id: "cssd",
		name: "CSSD & Sterilization",
		shortName: "CSSD",
		description: "Sterilization cycles, instrument trays, and tracking.",
		group: "People & operations",
		to: null,
		icon: ShieldCheck,
		color: "from-cyan-500 to-cyan-700",
		status: "coming_soon",
		badge: "Coming Soon",
		roles: [],
		keywords: [
			"cssd",
			"sterilization",
			"instrument"
		]
	},
	{
		id: "kitchen",
		name: "Kitchen & Dietary",
		shortName: "Kitchen",
		description: "Patient meals, diet plans, and kitchen orders.",
		group: "People & operations",
		to: null,
		icon: UtensilsCrossed,
		color: "from-orange-500 to-orange-700",
		status: "coming_soon",
		badge: "Coming Soon",
		roles: [],
		keywords: [
			"kitchen",
			"meal",
			"diet",
			"food"
		]
	},
	{
		id: "laundry",
		name: "Laundry & Linen",
		shortName: "Laundry",
		description: "Linen tracking, laundry cycles, and ward supply.",
		group: "People & operations",
		to: null,
		icon: Shirt,
		color: "from-sky-500 to-sky-700",
		status: "coming_soon",
		badge: "Coming Soon",
		roles: [],
		keywords: [
			"laundry",
			"linen",
			"linen"
		]
	},
	{
		id: "biomedical",
		name: "Biomedical Maintenance",
		shortName: "Biomedical",
		description: "Equipment maintenance, PPM, faults, and service logs.",
		group: "People & operations",
		to: null,
		icon: Wrench,
		color: "from-slate-500 to-slate-700",
		status: "coming_soon",
		badge: "Coming Soon",
		roles: ["hospital_it", "hospital_admin"],
		keywords: [
			"biomedical",
			"maintenance",
			"ppm",
			"repair"
		]
	}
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
