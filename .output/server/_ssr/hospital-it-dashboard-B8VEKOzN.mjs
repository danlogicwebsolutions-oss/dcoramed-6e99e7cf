import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-OIWeQEun.mjs";
import { x as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { d as Users, in as FlaskConical, sr as BedDouble, vt as Monitor, xn as Database, xr as Activity } from "../_libs/lucide-react.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { n as CardContent, t as Card } from "./card-C-lmQ_lA.mjs";
import { a as useHospital } from "./use-hospital-BZOZAwVE.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-it-dashboard-B8VEKOzN.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function ITDashboard() {
	const { hospital } = useHospital();
	const hospitalId = hospital?.id;
	const [stats, setStats] = (0, import_react.useState)({
		staff: 0,
		lab: 0,
		radiology: 0,
		admissions: 0,
		devices: 0,
		roles: {}
	});
	(0, import_react.useEffect)(() => {
		if (!hospitalId) return;
		(async () => {
			const [{ count: staff }, { count: lab }, { count: radiology }, { count: admissions }, { count: devices }] = await Promise.all([
				supabase.from("hospital_staff").select("*", {
					count: "exact",
					head: true
				}).eq("hospital_id", hospitalId),
				supabase.from("hospital_diagnostic_orders").select("*", {
					count: "exact",
					head: true
				}).eq("hospital_id", hospitalId).eq("order_kind", "lab"),
				supabase.from("hospital_diagnostic_orders").select("*", {
					count: "exact",
					head: true
				}).eq("hospital_id", hospitalId).eq("order_kind", "radiology"),
				supabase.from("hospital_admissions").select("*", {
					count: "exact",
					head: true
				}).eq("hospital_id", hospitalId),
				supabase.from("hospital_devices").select("*", {
					count: "exact",
					head: true
				}).eq("hospital_id", hospitalId)
			]);
			const { data: rolesData } = await supabase.from("hospital_staff").select("job_role").eq("hospital_id", hospitalId);
			const roles = {};
			rolesData?.forEach((r) => {
				roles[r.job_role] = (roles[r.job_role] || 0) + 1;
			});
			setStats({
				staff: staff || 0,
				lab: lab || 0,
				radiology: radiology || 0,
				admissions: admissions || 0,
				devices: devices || 0,
				roles
			});
		})();
	}, [hospitalId]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "p-6 max-w-7xl mx-auto space-y-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-primary rounded-xl p-6 text-primary-foreground flex flex-wrap justify-between items-center gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Monitor, { className: "h-8 w-8" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
					className: "text-2xl font-bold",
					children: ["IT Dashboard — ", hospital?.name]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm text-primary-foreground/80",
					children: ["hospital_id: ", hospitalId?.slice(0, 8)]
				})] })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/hospital-it",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "secondary",
						children: "IT & System"
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/hospital-admin",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "outline",
						className: "text-primary-foreground border-primary-foreground",
						children: "Admin"
					})
				})]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid grid-cols-2 md:grid-cols-5 gap-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "pt-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "h-6 w-6 mb-2" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-2xl font-bold",
							children: stats.staff
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-sm text-muted-foreground",
							children: "Staff"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-1 flex flex-wrap gap-1",
							children: Object.entries(stats.roles).map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
								variant: "outline",
								className: "text-[10px]",
								children: [
									k,
									":",
									v
								]
							}, k))
						})
					]
				}) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "pt-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FlaskConical, { className: "h-6 w-6 mb-2" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-2xl font-bold",
							children: stats.lab
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-sm text-muted-foreground",
							children: "Lab"
						})
					]
				}) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "pt-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Activity, { className: "h-6 w-6 mb-2" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-2xl font-bold",
							children: stats.radiology
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-sm text-muted-foreground",
							children: "Radiology"
						})
					]
				}) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "pt-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BedDouble, { className: "h-6 w-6 mb-2" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-2xl font-bold",
							children: stats.admissions
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-sm text-muted-foreground",
							children: "Admissions"
						})
					]
				}) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "pt-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Database, { className: "h-6 w-6 mb-2" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-2xl font-bold",
							children: stats.devices
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-sm text-muted-foreground",
							children: "Devices"
						})
					]
				}) })
			]
		})]
	});
}
//#endregion
export { ITDashboard as component };
