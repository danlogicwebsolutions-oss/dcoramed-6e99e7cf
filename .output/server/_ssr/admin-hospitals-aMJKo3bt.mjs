import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-OIWeQEun.mjs";
import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DXJhUVBW.mjs";
import { t as createSsrRpc } from "./createSsrRpc-hw3ZfnqM.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { Dt as Megaphone, Q as RefreshCw, Zn as Building2, _n as Earth, _t as Network, cr as Banknote, d as Users } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as PageShell } from "./page-shell-As-1xlSs.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { i as probeServer } from "./serverConnectionManager-CR2M7EWN.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-C-lmQ_lA.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-Bu8jZdbJ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/admin-hospitals-aMJKo3bt.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** Platform-wide hospital metrics for the super admin. Role verified with the caller's own client first. */
var getSuperAdminOverview = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(createSsrRpc("3ea71a645b6827404a639566e2d673c9694581e2cfa760b3b2d8b687792eb920"));
/** Super admin: live connectivity of every cloud and local-server hospital node. */
function ServerTopology({ hospitals }) {
	const [cfgs, setCfgs] = (0, import_react.useState)({});
	const [live, setLive] = (0, import_react.useState)({});
	const [checking, setChecking] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		supabase.from("hospital_server_configs").select("*").then(({ data }) => {
			setCfgs(Object.fromEntries((data ?? []).map((c) => [c.hospital_id, c])));
		});
	}, []);
	const locals = hospitals.filter((h) => h.db_mode === "local" && h.local_server_url);
	const checkAll = (0, import_react.useCallback)(async () => {
		setChecking(true);
		await Promise.all(locals.map(async (h) => {
			const r = await probeServer(h.local_server_url, cfgs[h.id]?.api_key);
			setLive((p) => ({
				...p,
				[h.id]: r.ok ? `Online · ${r.latencyMs}ms` : "Unreachable"
			}));
			await supabase.from("hospital_server_configs").upsert({
				hospital_id: h.id,
				last_status: r.ok ? "online" : "offline",
				last_latency_ms: r.latencyMs,
				last_checked_at: (/* @__PURE__ */ new Date()).toISOString(),
				sync_frequency_minutes: cfgs[h.id]?.sync_frequency_minutes ?? 15,
				api_key: cfgs[h.id]?.api_key ?? null
			});
		}));
		setChecking(false);
	}, [locals, cfgs]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
		className: "flex flex-row flex-wrap items-center justify-between gap-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
			className: "flex items-center gap-2 text-base",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Network, { className: "h-4 w-4 text-primary" }), " Server topology"]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
			size: "sm",
			variant: "outline",
			disabled: checking || locals.length === 0,
			onClick: checkAll,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: `mr-1 h-3 w-3 ${checking ? "animate-spin" : ""}` }), " Check all local servers"]
		})]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
		className: "overflow-x-auto p-0",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Hospital" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Mode" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Server address" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Status" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Last checked" })
		] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: hospitals.map((h) => {
			const c = cfgs[h.id];
			const isLocal = h.db_mode === "local" && !!h.local_server_url;
			const status = live[h.id] ?? (c?.last_status ? `${c.last_status === "online" ? "Online" : "Unreachable"}${c.last_latency_ms ? ` · ${c.last_latency_ms}ms` : ""}` : "Not checked");
			const online = status.startsWith("Online");
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "font-medium",
					children: h.name
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
					variant: "secondary",
					children: isLocal ? "Hybrid local" : "Cloud"
				}) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "text-xs",
					children: isLocal ? h.local_server_url : "—"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: isLocal ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
					variant: "outline",
					className: online ? "border-blue-600/40 bg-blue-600/10 text-[#0056D2]" : status === "Not checked" ? "" : "border-destructive/40 bg-destructive/10 text-destructive",
					children: status
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
					variant: "outline",
					className: "border-blue-600/40 bg-blue-600/10 text-[#0056D2]",
					children: "Cloud · online"
				}) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "text-xs text-muted-foreground",
					children: c?.last_checked_at ? new Date(c.last_checked_at).toLocaleString() : "—"
				})
			] }, h.id);
		}) })] })
	})] });
}
var MODULES = [
	["has_private_emr", "Private EMR"],
	["has_hmo_emr", "HMO / NHIS"],
	["has_telemedicine", "Telemedicine"],
	["has_oxygen_management", "Oxygen"],
	["has_injection_portal", "Injection & IV"],
	["has_accounting_suite", "Accounting"]
];
var naira = (k) => `₦${(k / 100).toLocaleString("en-NG")}`;
function MasterControl() {
	const fetchOverview = useServerFn(getSuperAdminOverview);
	const [hospitals, setHospitals] = (0, import_react.useState)([]);
	const [ov, setOv] = (0, import_react.useState)(null);
	const [anns, setAnns] = (0, import_react.useState)([]);
	const [q, setQ] = (0, import_react.useState)("");
	const [msg, setMsg] = (0, import_react.useState)("");
	const [kind, setKind] = (0, import_react.useState)("notice");
	const [hours, setHours] = (0, import_react.useState)("24");
	const load = (0, import_react.useCallback)(async () => {
		const [{ data }, { data: a }] = await Promise.all([supabase.from("hospitals").select("id, name, email, phone, is_active, db_mode, local_server_url, created_at, has_private_emr, has_hmo_emr, has_telemedicine, has_oxygen_management, has_injection_portal, has_accounting_suite").order("created_at", { ascending: false }), supabase.from("system_announcements").select("id, message, kind, starts_at, ends_at").order("created_at", { ascending: false }).limit(20)]);
		setHospitals(data ?? []);
		setAnns(a ?? []);
		try {
			setOv(await fetchOverview());
		} catch (e) {
			toast.error(e instanceof Error ? e.message : "Could not load analytics");
		}
	}, [fetchOverview]);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	async function update(id, patch) {
		const { error } = await supabase.from("hospitals").update(patch).eq("id", id);
		if (error) {
			toast.error(error.message);
			return;
		}
		toast.success("Hospital updated");
		await load();
	}
	async function broadcast() {
		if (!msg.trim()) {
			toast.error("Write a message");
			return;
		}
		const h = Number(hours);
		const ends_at = h > 0 ? new Date(Date.now() + h * 36e5).toISOString() : null;
		const { error } = await supabase.from("system_announcements").insert({
			message: msg.trim(),
			kind,
			ends_at
		});
		if (error) {
			toast.error(error.message);
			return;
		}
		setMsg("");
		toast.success("Broadcast is live on every hospital's news bar");
		await load();
	}
	async function stop(id) {
		const { error } = await supabase.from("system_announcements").update({ ends_at: (/* @__PURE__ */ new Date()).toISOString() }).eq("id", id);
		if (error) toast.error(error.message);
		else await load();
	}
	const list = hospitals.filter((h) => h.name.toLowerCase().includes(q.toLowerCase()));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageShell, {
		icon: Earth,
		eyebrow: "Super admin",
		title: "Master control panel",
		description: "Every hospital on D-CORAMED in one place.",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-4 sm:grid-cols-3",
				children: [
					{
						label: "Hospitals onboarded",
						value: ov ? `${ov.totalHospitals} (${ov.activeHospitals} active)` : "…",
						icon: Building2
					},
					{
						label: "Registered patients",
						value: ov ? ov.totalPatients.toLocaleString() : "…",
						icon: Users
					},
					{
						label: "Revenue today (all hospitals)",
						value: ov ? naira(ov.revenueTodayKobo) : "…",
						icon: Banknote
					}
				].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "flex items-center gap-3 p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(s.icon, { className: "h-8 w-8 text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: s.label
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xl font-bold",
						children: s.value
					})] })]
				}) }, s.label))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
				className: "flex flex-row flex-wrap items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Hospitals"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					className: "max-w-xs",
					placeholder: "Search hospitals…",
					value: q,
					onChange: (e) => setQ(e.target.value)
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
				className: "overflow-x-auto p-0",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Hospital" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Contact" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Patients" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Today" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Server" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Modules (tap to switch)" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Status" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {})
				] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableBody, { children: [list.map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HospitalRow, {
					h,
					patients: ov?.patientsBy[h.id] ?? 0,
					revenue: ov?.revenueBy[h.id] ?? 0,
					onUpdate: update
				}, h.id)), list.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					colSpan: 8,
					className: "text-muted-foreground",
					children: "No hospitals found."
				}) }) : null] })] })
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ServerTopology, { hospitals }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
				className: "flex items-center gap-2 text-base",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Megaphone, { className: "h-4 w-4 text-primary" }), " Global broadcast"]
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-3 text-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
						rows: 2,
						maxLength: 500,
						placeholder: "e.g. Scheduled maintenance tonight 11pm–12am",
						value: msg,
						onChange: (e) => setMsg(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								"aria-label": "Type",
								className: "h-9 rounded-md border bg-background px-2",
								value: kind,
								onChange: (e) => setKind(e.target.value),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "notice",
										children: "Notice"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "update",
										children: "Update"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "maintenance",
										children: "Maintenance"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "urgent",
										children: "Urgent"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-center gap-1",
								children: [
									"Show for ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										className: "w-20",
										inputMode: "numeric",
										value: hours,
										onChange: (e) => setHours(e.target.value)
									}),
									" hours (0 = until stopped)"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								onClick: broadcast,
								children: "Broadcast to all hospitals"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "divide-y",
						children: anns.map((a) => {
							const live = !a.ends_at || new Date(a.ends_at) > /* @__PURE__ */ new Date();
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex items-center justify-between gap-2 py-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									variant: "outline",
									className: "mr-2",
									children: a.kind
								}), a.message] }), live ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "ghost",
									onClick: () => stop(a.id),
									children: "Stop"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs text-muted-foreground",
									children: "Ended"
								})]
							}, a.id);
						})
					})
				]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-base",
				children: "Recent system activity"
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
				className: "p-0",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Time" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Action" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Record" })
				] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: (ov?.logs ?? []).map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "whitespace-nowrap",
						children: l.at ? new Date(l.at).toLocaleString("en-NG") : ""
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: l.action }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: l.table })
				] }, l.id)) })] })
			})] })
		]
	});
}
function HospitalRow({ h, patients, revenue, onUpdate }) {
	const [edit, setEdit] = (0, import_react.useState)(false);
	const [name, setName] = (0, import_react.useState)(h.name);
	const [mode, setMode] = (0, import_react.useState)(h.db_mode);
	const [url, setUrl] = (0, import_react.useState)(h.local_server_url ?? "");
	if (edit) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
		colSpan: 8,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-center gap-2",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					className: "w-56",
					value: name,
					onChange: (e) => setName(e.target.value),
					"aria-label": "Hospital name"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					"aria-label": "Server mode",
					className: "h-9 rounded-md border bg-background px-2 text-sm",
					value: mode,
					onChange: (e) => setMode(e.target.value),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "cloud",
						children: "Cloud"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "local",
						children: "Local server"
					})]
				}),
				mode === "local" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					className: "w-72",
					placeholder: "http://192.168.1.100:8000",
					value: url,
					onChange: (e) => setUrl(e.target.value),
					"aria-label": "Server address"
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					onClick: async () => {
						await onUpdate(h.id, {
							name: name.trim(),
							db_mode: mode,
							local_server_url: url.trim() || null
						});
						setEdit(false);
					},
					children: "Save"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					variant: "ghost",
					onClick: () => setEdit(false),
					children: "Cancel"
				})
			]
		})
	}) });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
			className: "font-medium",
			children: h.name
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
			className: "text-xs",
			children: [h.email, h.phone].filter(Boolean).join(" · ")
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: patients }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: naira(revenue) }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
			className: "text-xs",
			children: h.db_mode === "local" ? h.local_server_url ?? "Local (no address)" : "Cloud"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex max-w-xs flex-wrap gap-1",
			children: MODULES.map(([k, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				"aria-pressed": h[k],
				onClick: () => onUpdate(h.id, { [k]: !h[k] }),
				className: `rounded-full border px-2 py-0.5 text-[11px] font-medium ${h[k] ? "border-primary bg-primary text-primary-foreground" : "bg-muted text-muted-foreground line-through"}`,
				children: label
			}, k))
		}) }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
			variant: h.is_active ? "default" : "destructive",
			children: h.is_active ? "Active" : "Suspended"
		}) }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
			className: "whitespace-nowrap",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					variant: "outline",
					onClick: () => setEdit(true),
					children: "Edit"
				}),
				" ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					variant: h.is_active ? "destructive" : "default",
					onClick: () => onUpdate(h.id, { is_active: !h.is_active }),
					children: h.is_active ? "Suspend" : "Activate"
				})
			]
		})
	] });
}
//#endregion
export { MasterControl as component };
