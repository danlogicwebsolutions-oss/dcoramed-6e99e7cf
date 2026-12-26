import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { J as Search, S as TrendingUp, f as Users, it as Receipt, nt as RefreshCw, s as Wallet, tr as ChartColumn } from "../_libs/lucide-react.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-C-lmQ_lA.mjs";
import { a as useHospital } from "./use-hospital-D5MGPrJt.mjs";
import { t as HospitalPortalShell } from "./portal-shell-CyNoSeEL.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-analytics-BoQtJtH_.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function HospitalAnalytics() {
	const ctx = useHospital();
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [search, setSearch] = (0, import_react.useState)("");
	const [counts, setCounts] = (0, import_react.useState)({
		encounters: 0,
		patients: 0,
		wallets: 0
	});
	async function load() {
		if (!ctx.hospital?.id) return;
		setLoading(true);
		try {
			const hid = ctx.hospital.id;
			const [e, p, w] = await Promise.all([
				supabase.from("hospital_encounters").select("id", {
					count: "exact",
					head: true
				}).eq("hospital_id", hid),
				supabase.from("hospital_patients").select("id", {
					count: "exact",
					head: true
				}).eq("hospital_id", hid),
				supabase.from("hospital_patient_wallets").select("id", {
					count: "exact",
					head: true
				}).eq("hospital_id", hid)
			]);
			setCounts({
				encounters: e.count ?? 0,
				patients: p.count ?? 0,
				wallets: w.count ?? 0
			});
		} catch {}
		setLoading(false);
	}
	(0, import_react.useEffect)(() => {
		load();
	}, [ctx.hospital?.id]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HospitalPortalShell, {
		ctx,
		title: "Reporting",
		description: "Financial + operational reports.",
		allowed: [
			"hospital_admin",
			"platform_admin",
			"cashier",
			"billing_officer",
			"accountant",
			"receptionist",
			"front_desk",
			"hospital_staff",
			"nhis_officer",
			"nhis_billing_officer",
			"hospital_it",
			"doctor",
			"nurse"
		],
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-white rounded-2xl p-5 shadow-sm border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 text-slate-500 text-xs font-bold uppercase tracking-wider mb-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartColumn, { className: "w-4 h-4 text-[#0056D2]" }),
								" ",
								ctx.hospital?.name ?? "Hospital",
								" • Reports"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "text-2xl font-black tracking-tight text-slate-900",
							children: "Reporting"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-slate-500 text-xs mt-1",
							children: "Billing • Visits • Patients • Wallets — live counts from your hospital"
						})
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative hidden md:block",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3 top-2.5 w-4 h-4 text-slate-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								value: search,
								onChange: (e) => setSearch(e.target.value),
								placeholder: "Search reports...",
								className: "pl-9 w-64 h-9 rounded-full bg-slate-50 text-xs"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							onClick: () => void load(),
							variant: "outline",
							className: "bg-white text-slate-700 border-slate-200 text-xs font-bold gap-2 rounded-full",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: `w-3.5 h-3.5 ${loading ? "animate-spin" : ""}` }), " Sync"]
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-4 grid-cols-2 md:grid-cols-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
							className: "rounded-2xl border-slate-200 shadow-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
								className: "pb-2",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
									className: "text-xs font-bold text-slate-500 uppercase flex gap-1.5 items-center",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Receipt, { className: "w-3.5 h-3.5 text-[#0056D2]" }), " Encounters"]
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
								className: "text-2xl font-black",
								children: counts.encounters
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
							className: "rounded-2xl border-slate-200 shadow-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
								className: "pb-2",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
									className: "text-xs font-bold text-slate-500 uppercase flex gap-1.5 items-center",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "w-3.5 h-3.5 text-[#0056D2]" }), " Patients"]
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
								className: "text-2xl font-black",
								children: counts.patients
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
							className: "rounded-2xl border-slate-200 shadow-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
								className: "pb-2",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
									className: "text-xs font-bold text-slate-500 uppercase flex gap-1.5 items-center",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wallet, { className: "w-3.5 h-3.5 text-[#0056D2]" }), " Wallet Txns"]
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
								className: "text-2xl font-black",
								children: counts.wallets
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
							className: "rounded-2xl border-slate-200 shadow-sm bg-blue-50/50",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
								className: "pb-2",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
									className: "text-xs font-bold text-[#0056D2] uppercase flex gap-1.5 items-center",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, { className: "w-3.5 h-3.5" }), " Status"]
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								className: "bg-[#0056D2] text-white",
								children: "LIVE"
							}) })]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
					className: "rounded-2xl border-slate-200 shadow-sm",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "p-6",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between items-center pb-3 border-b border-slate-100",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-extrabold text-sm",
								children: "Reports Overview"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								variant: "outline",
								className: "bg-blue-50 text-[#0056D2] border-blue-100",
								children: "Live Data"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "p-8 text-center text-xs text-slate-400 font-medium",
							children: [
								"Full charts — daily revenue, HMO vs Private, NHIS claims — come next.",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
								"Counts above are already live from your hospital tables."
							]
						})]
					})
				})
			]
		})
	});
}
//#endregion
export { HospitalAnalytics as component };
