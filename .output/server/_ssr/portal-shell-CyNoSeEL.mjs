import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { S as Link, m as useLocation } from "../_libs/@tanstack/react-router+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth } from "./use-auth-oI6wqyqc.mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { Wt as LoaderCircle, gr as Bell, n as X, s as Wallet, ur as Building2 } from "../_libs/lucide-react.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { n as setTenantServerUrl, r as useServerConnection } from "./serverConnectionManager-2jxVLoxK.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-C-lmQ_lA.mjs";
import { t as AnnouncementTicker } from "./announcement-ticker-ZGv06pnC.mjs";
import { n as useHospitalLogo } from "./use-hospital-logo-Da1KjNPj.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/portal-shell-CyNoSeEL.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var RULES = [
	{
		table: "hospital_diagnostic_orders",
		roles: [
			"lab_scientist",
			"radiographer",
			"cashier",
			"billing_officer",
			"nhis_billing_officer",
			"hospital_admin"
		],
		title: (r) => `New ${r.order_kind === "radiology" ? "scan" : "lab"} request: ${Array.isArray(r.tests) ? r.tests.join(", ") : ""}`
	},
	{
		table: "hospital_prescriptions",
		roles: [
			"pharmacist",
			"nurse",
			"cashier",
			"billing_officer",
			"nhis_billing_officer",
			"hospital_admin"
		],
		title: (r) => `New ${[
			"iv",
			"im",
			"sc",
			"infusion"
		].includes(String(r.route)) ? "injection" : "prescription"}: ${r.medication ?? ""}`
	},
	{
		table: "hospital_oxygen_orders",
		roles: [
			"nurse",
			"pharmacist",
			"cashier",
			"billing_officer",
			"nhis_billing_officer",
			"hospital_admin"
		],
		title: () => "New oxygen therapy request"
	}
];
/** Live pop-up on the receiving desks whenever a doctor places a request. */
function OrderAlerts({ hospitalId, jobRole }) {
	(0, import_react.useEffect)(() => {
		if (!jobRole) return;
		const rules = RULES.filter((r) => r.roles.includes(jobRole));
		if (!rules.length) return;
		const ch = supabase.channel(`order-alerts-${hospitalId}`);
		for (const rule of rules) ch.on("postgres_changes", {
			event: "INSERT",
			schema: "public",
			table: rule.table,
			filter: `hospital_id=eq.${hospitalId}`
		}, (payload) => {
			const t = rule.title(payload.new);
			if (t) toast.info(t, {
				description: "Sent by the doctor — check your queue.",
				duration: 1e4
			});
		});
		ch.subscribe();
		return () => {
			supabase.removeChannel(ch);
		};
	}, [hospitalId, jobRole]);
	return null;
}
/**
* Shared frame for every hospital workflow portal: resolves the staff member's
* hospital, blocks staff whose job role does not cover this station, and
* renders the department workspace.
*/
function getDeptFromPath(pathname) {
	const p = String(pathname || "").toLowerCase();
	if (p.includes("hospital-lab")) return "lab";
	if (p.includes("hospital-pharmacy")) return "pharmacy";
	if (p.includes("hospital-cashier") || p.includes("hospital-billing") || p.includes("/billing")) return "billing";
	if (p.includes("hospital-reception")) return "reception";
	if (p.includes("hospital-doctor")) return "doctor";
	if (p.includes("hospital-nurse")) return "nurse";
	if (p.includes("hospital-nhis")) return "nhis";
	if (p.includes("hospital-radiology") || p.includes("hospital-scan")) return "radiology";
	if (p.includes("hospital-injection")) return "injections";
	if (p.includes("hospital-antenatal") || p.includes("antenatal")) return "antenatal";
	if (p.includes("hospital-admin")) return "admin";
	if (p.includes("hospital-triage")) return "triage";
	if (p.includes("hospital-staff-chat") || p.includes("staff-chat")) return "staff";
	if (p.includes("hospital-diagnosis-records") || p.includes("diagnosis-records")) return "doctor";
	if (p.includes("hospital-icu") || p.includes("/icu")) return "icu";
	if (p.includes("hospital-admissions") || p.includes("hospital-admission")) return "admissions";
	if (p.includes("hospital-oxygen")) return "oxygen";
	if (p.includes("hospital-surgical-ot") || p.includes("hospital-ot") || p.includes("theatre")) return "theatre";
	if (p.includes("hospital-cssd")) return "cssd";
	if (p.includes("hospital-accounts") || p.includes("hospital-accountant")) return "accounts";
	if (p.includes("hospital-inventory") || p.includes("hospital-store")) return "store";
	if (p.includes("hospital-analytics")) return "admin";
	return null;
}
function HospitalPortalShell({ ctx, title, description, allowed, module, children, referenceLayout }) {
	const { loading, hospital, jobRole } = ctx;
	const { profile } = useAuth();
	useHospitalLogo(hospital?.logo_path ?? null);
	const [serverKey, setServerKey] = (0, import_react.useState)("cloud");
	const [moduleOn, setModuleOn] = (0, import_react.useState)(true);
	const hid = hospital?.id;
	const conn = useServerConnection(hid);
	const pathname = useLocation()?.pathname ?? "";
	const dept = getDeptFromPath(pathname);
	const [deptNotifs, setDeptNotifs] = (0, import_react.useState)([]);
	const [autoRefreshOn, setAutoRefreshOn] = (0, import_react.useState)(true);
	const [autoTick, setAutoTick] = (0, import_react.useState)(0);
	const [lastAutoRefreshAt, setLastAutoRefreshAt] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		if (!dept) {
			setDeptNotifs([]);
			return;
		}
		let cancelled = false;
		const fetchNotifs = async () => {
			try {
				let q = supabase.from("hospital_department_notifications").select("*").eq("is_read", false).eq("is_dismissed", false).order("created_at", { ascending: false });
				if (dept === "billing") q = q.in("department", ["billing", "cashier"]);
				else if (dept === "doctor") q = q.in("department", ["doctor", "hospital_doctor"]);
				else if (dept === "nhis") q = q.in("department", [
					"nhis",
					"nhis_desk",
					"hmo"
				]);
				else if (dept === "admissions") q = q.in("department", [
					"admissions",
					"admission",
					"ward"
				]);
				else if (dept === "theatre") q = q.in("department", [
					"theatre",
					"surgical_ot",
					"surgical-ot",
					"ot"
				]);
				else if (dept === "accounts") q = q.in("department", [
					"accounts",
					"accountant",
					"billing"
				]);
				else if (dept === "store") q = q.in("department", ["store", "inventory"]);
				else q = q.eq("department", dept);
				const { data, error } = await q;
				if (!cancelled && !error) setDeptNotifs(data || []);
			} catch {}
		};
		fetchNotifs();
		const t = setInterval(() => {
			fetchNotifs();
		}, 5e3);
		return () => {
			cancelled = true;
			clearInterval(t);
		};
	}, [dept]);
	(0, import_react.useEffect)(() => {
		if (!autoRefreshOn) return;
		const tick = () => {
			if (document.hidden) return;
			const el = document.activeElement;
			const tag = String(el?.tagName || "").toLowerCase();
			if (tag === "input" || tag === "textarea" || tag === "select" || el?.isContentEditable) return;
			const now = (/* @__PURE__ */ new Date()).toLocaleTimeString();
			setLastAutoRefreshAt(now);
			setAutoTick((v) => v + 1);
			window.dispatchEvent(new CustomEvent("dcoramed-auto-refresh", { detail: {
				at: now,
				tick: Date.now()
			} }));
		};
		const id = setInterval(tick, 5e3);
		return () => clearInterval(id);
	}, [autoRefreshOn]);
	const dismissDeptNotif = async (id) => {
		setDeptNotifs((cur) => cur.filter((n) => n.id !== id));
		try {
			await supabase.from("hospital_department_notifications").update({
				is_read: true,
				is_dismissed: true
			}).eq("id", id);
		} catch {}
	};
	(0, import_react.useEffect)(() => {
		if (!hid) return;
		supabase.from("hospitals").select("*").eq("id", hid).maybeSingle().then(({ data }) => {
			const row = data;
			const url = row?.["db_mode"] === "local" ? row["local_server_url"] : null;
			setTenantServerUrl(url);
			setServerKey(url ?? "cloud");
			if (module && row) setModuleOn(row[`has_${module}`] !== false);
		});
	}, [hid, module]);
	if (loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-[50vh] items-center justify-center",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-6 w-6 animate-spin text-muted-foreground" })
	});
	if (!hospital) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mx-auto max-w-2xl px-4 py-16",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
			className: "flex items-center gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Building2, { className: "h-5 w-5" }), " No hospital linked to your account"]
		}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
			className: "space-y-4 text-sm text-muted-foreground",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "You are not registered as staff of any hospital yet. A hospital administrator must invite you, or you can set up your hospital from the hospital hub." }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/hospital",
					children: "Go to hospital hub"
				})
			})]
		})] })
	});
	const roleKey = String(jobRole || "").toLowerCase().trim().replace(/[\s-]+/g, "_");
	const jobRoleAliases = [
		[
			"hospital_admin",
			"admin",
			"super_admin",
			"hospital_administrator"
		],
		[
			"doctor",
			"hospital_doctor",
			"hospitaldoctor"
		],
		[
			"nurse",
			"hospital_nurse",
			"ward_nurse",
			"matron",
			"midwife",
			"ward"
		],
		[
			"front_desk",
			"receptionist",
			"reception",
			"records",
			"records_officer",
			"medical_records",
			"medical_records_officer",
			"nhis_front_desk"
		],
		["cashier"],
		[
			"billing",
			"biller",
			"billing_officer"
		],
		["accountant", "accounts"],
		[
			"nhis_billing_officer",
			"hmo_officer",
			"hmo",
			"hmo_admin",
			"nhis",
			"nhis_desk"
		],
		[
			"lab",
			"lab_scientist",
			"lab_admin",
			"lab_technician",
			"laboratory",
			"lab_tech"
		],
		[
			"radiographer",
			"radiology",
			"radiology_admin"
		],
		[
			"pharmacy",
			"pharmacist",
			"pharmacy_admin"
		],
		[
			"it",
			"it_staff",
			"it_admin",
			"hospital_it"
		],
		[
			"hospital_staff",
			"staff",
			"hospitalstaff",
			"hospital_staff_login",
			"general_staff",
			"support_staff",
			"clerk",
			"admin_staff"
		]
	].find((g) => g.includes(roleKey)) ?? (roleKey ? [roleKey] : []);
	const allowedKeys = (allowed || []).map((r) => String(r || "").toLowerCase().trim().replace(/[\s-]+/g, "_"));
	const ownStation = {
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
		hospital_it: "/hospital-it"
	}[roleKey];
	const onOwnStation = !!ownStation && (pathname === ownStation || pathname.startsWith(ownStation + "/") || pathname.startsWith(ownStation + "-"));
	const permitted = roleKey === "hospital_admin" || roleKey === "platform_admin" || onOwnStation || jobRoleAliases.some((r) => allowedKeys.includes(r));
	const canSeeCashierMenu = roleKey === "hospital_admin" || roleKey === "cashier" || [
		"front_desk",
		"receptionist",
		"reception",
		"records",
		"records_officer",
		"medical_records",
		"medical_records_officer",
		"nhis_front_desk"
	].includes(roleKey);
	const canSeeDoctorMenu = (jobRole === "hospital_admin" || jobRole === "platform_admin" || jobRole === "doctor" || jobRole === "hospital_doctor") && pathname !== "/hospital-doctor-dashboard" && pathname !== "/hospital-doctor";
	const isOnCashier = pathname === "/hospital-cashier" || pathname.startsWith("/hospital-cashier");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `mx-auto max-w-7xl px-4 py-4 sm:px-6 ${referenceLayout ? `reference-workspace reference-${referenceLayout}` : ""}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnnouncementTicker, {
				hospitalId: hospital.id,
				audience: "staff"
			}),
			jobRole === "hospital_admin" && conn.mode === "HYBRID_LOCAL" && conn.reachable === false ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				role: "alert",
				className: "mb-4 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive",
				children: "Local Server Unreachable. Re-connect local router network. Records are being kept in the cloud and will be sent once it's back."
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(OrderAlerts, {
				hospitalId: hospital.id,
				jobRole
			}),
			canSeeCashierMenu ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
				className: "mb-6 rounded-2xl p-2 shadow-md",
				style: { background: "linear-gradient(135deg, #0056D2 0%, #003A8C 60%, #00A69C 100%)" },
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2 items-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-white/90 text-xs font-black px-2 whitespace-nowrap",
							children: "🏥 MENU:"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/hospital-cashier",
							className: `flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-black whitespace-nowrap transition-all ${isOnCashier ? "bg-white text-black shadow" : "bg-amber-400 text-black hover:bg-amber-300"}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wallet, { className: "h-4 w-4" }),
								" 💰 Cashier",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "bg-red-600 text-white text-[10px] px-1.5 py-0.5 rounded-full font-black",
									children: "PAY HERE"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-white/90 text-[11px] font-bold hidden sm:block",
							children: "NHIS pays 10% here • Private pays 100% here • Then Pharmacy"
						})
					]
				})
			}) : null,
			canSeeDoctorMenu ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
				className: "mb-6 rounded-2xl p-2 shadow-md",
				style: { background: "linear-gradient(135deg, #065F46 0%, #047857 55%, #0F766E 100%)" },
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2 items-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-white text-xs font-black px-2 whitespace-nowrap",
							children: "🩺 DOCTOR:"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/hospital-doctor-dashboard",
							className: "rounded-full px-4 py-2 text-sm font-black whitespace-nowrap",
							style: {
								background: "#FFFFFF",
								color: "#065F46"
							},
							children: "Workstation"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/hospital-doctor-seen-today",
							className: "rounded-full px-4 py-2 text-sm font-black whitespace-nowrap",
							style: {
								background: "#F59E0B",
								color: "#000000"
							},
							children: "Patients Seen Today"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/hospital-nhis-desk",
							className: "rounded-full px-4 py-2 text-sm font-black whitespace-nowrap",
							style: {
								background: "#0D9488",
								color: "#FFFFFF"
							},
							children: "NHIS / HMO Desk"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/hospital-diagnosis-records",
							className: "rounded-full px-4 py-2 text-sm font-black whitespace-nowrap",
							style: {
								background: "#7C3AED",
								color: "#FFFFFF"
							},
							children: "Diagnosis Records"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/hospital-admissions",
							className: "rounded-full px-4 py-2 text-sm font-black whitespace-nowrap",
							style: {
								background: "#2563EB",
								color: "#FFFFFF"
							},
							children: "Admissions / Ward"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/hospital-icu",
							className: "rounded-full px-4 py-2 text-sm font-black whitespace-nowrap",
							style: {
								background: "#DC2626",
								color: "#FFFFFF"
							},
							children: "ICU"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/hospital-staff-chat",
							className: "rounded-full px-4 py-2 text-sm font-black whitespace-nowrap",
							style: {
								background: "#111827",
								color: "#FFFFFF"
							},
							children: "D-Coramed Team Chat"
						})
					]
				})
			}) : null,
			!moduleOn ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "border-amber-300 bg-amber-50",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Module inactive" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
					className: "text-sm text-muted-foreground",
					children: "This module is not active for your hospital. Contact the D-CORAMED admin on +234 913 130 8414 or providers@dcoramed.com to activate it."
				})]
			}) : permitted ? children : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "This station is not part of your job role" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
				className: "text-sm text-muted-foreground",
				children: "Ask your hospital administrator to update your job role if you should be working here."
			})] }),
			deptNotifs.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed bottom-4 right-4 z-50 flex w-[min(92vw,380px)] flex-col gap-2",
				children: deptNotifs.map((n) => {
					const nTitle = n.title || n.heading || n.subject || n.type || "New department notification";
					const nBody = n.message || n.body || n.description || n.text || n.content || "";
					const nTime = n.created_at ? new Date(n.created_at).toLocaleString() : "";
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						onClick: () => void dismissDeptNotif(n.id),
						className: "cursor-pointer rounded-2xl border-2 p-3 shadow-2xl",
						style: {
							background: "#FFFFFF",
							borderColor: "#F59E0B"
						},
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-start justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
										style: { background: "#FEF3C7" },
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, {
											className: "h-4 w-4",
											style: { color: "#B45309" }
										})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-black",
										style: { color: "#000000" },
										children: nTitle
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"aria-label": "Dismiss notification",
									onClick: (e) => {
										e.stopPropagation();
										dismissDeptNotif(n.id);
									},
									className: "rounded-full px-2 py-1 text-sm font-black",
									style: {
										background: "#F3F4F6",
										color: "#000000"
									},
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" })
								})]
							}),
							nBody ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-sm font-bold",
								style: { color: "#111827" },
								children: nBody
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-2 text-[11px] font-bold",
								style: { color: "#6B7280" },
								children: [
									dept ? dept.toUpperCase() : "",
									" ",
									nTime ? "• " + nTime : "",
									" • Tap to dismiss"
								]
							})
						]
					}, n.id);
				})
			}) : null
		]
	});
}
//#endregion
export { HospitalPortalShell as t };
