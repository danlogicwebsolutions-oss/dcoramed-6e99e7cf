import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-OIWeQEun.mjs";
import { x as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth } from "./use-auth-Bhzgy-hn.mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { Pt as LoaderCircle, Q as RefreshCw, V as Server, Zn as Building2 } from "../_libs/lucide-react.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { o as setTenantServerUrl, r as pingLocalServer, s as useServerConnection, t as flushSyncQueue } from "./serverConnectionManager-CR2M7EWN.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-C-lmQ_lA.mjs";
import { n as JOB_ROLE_LABEL } from "./use-hospital-BZOZAwVE.mjs";
import { t as ProfileAvatar } from "./profile-avatar-BhgM5fYu.mjs";
import { t as AnnouncementTicker } from "./announcement-ticker-DtvloJtx.mjs";
import { n as useHospitalLogo } from "./use-hospital-logo-De3tFTtZ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/portal-shell-DjLgO9yC.js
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
* Live status of the hospital's on-premise server.
* Green = reachable and synced, amber = offline or not configured (records queue).
*/
function LocalServerStatus({ hospitalId }) {
	const [state, setState] = (0, import_react.useState)("checking");
	const [pending, setPending] = (0, import_react.useState)(0);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const check = (0, import_react.useCallback)(async () => {
		const { online } = await pingLocalServer();
		setState(online ? "online" : "offline");
		if (hospitalId) {
			const { count } = await supabase.from("local_sync_queue").select("id", {
				count: "exact",
				head: true
			}).eq("hospital_id", hospitalId).eq("status", "pending_sync");
			setPending(count ?? 0);
		}
	}, [hospitalId]);
	(0, import_react.useEffect)(() => {
		check();
		const t = setInterval(() => void check(), 6e4);
		return () => clearInterval(t);
	}, [check]);
	async function retry() {
		setBusy(true);
		await flushSyncQueue(hospitalId ?? null);
		await check();
		setBusy(false);
	}
	const online = state === "online";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center gap-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
			variant: "outline",
			className: state === "checking" ? "gap-1.5 border-border text-muted-foreground" : online ? "gap-1.5 border-blue-600/40 bg-blue-600/10 text-[#0056D2]" : "gap-1.5 border-amber-500/40 bg-amber-500/10 text-amber-700",
			children: [state === "checking" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-3 w-3 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Server, { className: "h-3 w-3" }), state === "checking" ? "Local server: checking…" : online ? "Local server: Synced" : `Local server: Offline / Queue${pending ? ` (${pending})` : ""}`]
		}), !online && state !== "checking" && pending > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			size: "sm",
			variant: "ghost",
			className: "h-7 px-2",
			onClick: retry,
			disabled: busy,
			children: busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-3 w-3 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-3 w-3" })
		}) : null]
	});
}
/**
* Shared frame for every hospital workflow portal: resolves the staff member's
* hospital, blocks staff whose job role does not cover this station, and
* renders the department workspace.
*/
function HospitalPortalShell({ ctx, title, description, allowed, module, children, referenceLayout }) {
	const { loading, hospital, jobRole } = ctx;
	const { profile } = useAuth();
	const logoUrl = useHospitalLogo(hospital?.logo_path ?? null);
	const [serverKey, setServerKey] = (0, import_react.useState)("cloud");
	const [moduleOn, setModuleOn] = (0, import_react.useState)(true);
	const hid = hospital?.id;
	const conn = useServerConnection(hid);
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
	const permitted = jobRole === "hospital_admin" || jobRole !== null && allowed.includes(jobRole);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `mx-auto max-w-7xl px-4 py-8 sm:px-6 ${referenceLayout ? `reference-workspace reference-${referenceLayout}` : ""}`,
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
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: `mb-6 flex flex-wrap items-start justify-between gap-3 rounded-2xl border bg-card/70 p-4 sm:p-5 ${referenceLayout ? "reference-portal-header" : ""}`,
				children: [
					referenceLayout ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "reference-hospital-brand flex min-w-0 items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: logoUrl ?? "/assets/dcoramed-logo-ClounTB5.png",
							alt: hospital.name,
							className: "h-12 w-12 shrink-0 rounded-xl object-contain"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "break-words text-base font-bold text-primary",
								children: hospital.name
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "mt-1 text-xs text-muted-foreground" })]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "reference-title min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "text-2xl font-bold text-primary sm:text-3xl",
							children: title
						}), description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-xs text-muted-foreground",
							children: description
						})]
					})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-start gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: logoUrl ?? "/assets/dcoramed-logo-ClounTB5.png",
							alt: hospital.name,
							className: "h-12 w-12 shrink-0 rounded-xl object-contain",
							loading: "lazy"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-base font-bold leading-tight",
								children: hospital.name
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-muted-foreground",
								children: [hospital.tagline ? hospital.tagline : "Powered by ", hospital.address ? ` · ${hospital.address}` : ""]
							}),
							hospital.phone || hospital.email || hospital.website ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground",
								children: [
									hospital.phone,
									hospital.email,
									hospital.website
								].filter(Boolean).join(" · ")
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "mt-2 text-2xl font-bold sm:text-3xl",
								children: title
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 max-w-2xl text-sm text-muted-foreground",
								children: description
							})
						] })]
					}),
					referenceLayout && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "reference-staff-identity flex min-w-0 items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProfileAvatar, {
							path: profile?.avatar_url,
							name: profile?.full_name,
							className: "h-10 w-10"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "truncate text-sm font-semibold",
								children: profile?.full_name ?? "Staff"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground",
								children: jobRole ? JOB_ROLE_LABEL[jobRole] : "Hospital staff"
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-2",
						children: [
							jobRole === "hospital_admin" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LocalServerStatus, { hospitalId: hospital.id }, serverKey),
							jobRole ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								variant: "secondary",
								children: JOB_ROLE_LABEL[jobRole]
							}) : null,
							jobRole === "hospital_admin" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								variant: "outline",
								size: "sm",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/hospital",
									children: "Hospital hub"
								})
							})
						]
					})
				]
			}),
			!moduleOn ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "border-amber-300 bg-amber-50",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Module inactive" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
					className: "text-sm text-muted-foreground",
					children: "This module is not active for your hospital. Contact the D-CORAMED admin on +234 913 130 8414 or providers@dcoramed.com to activate it."
				})]
			}) : permitted ? children : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "This station is not part of your job role" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
				className: "text-sm text-muted-foreground",
				children: "Ask your hospital administrator to update your job role if you should be working here."
			})] })
		]
	});
}
//#endregion
export { HospitalPortalShell as t };
