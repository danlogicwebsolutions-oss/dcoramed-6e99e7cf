import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { J as Search, i as Wind, nt as RefreshCw, ut as Plus, x as TriangleAlert } from "../_libs/lucide-react.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-C-lmQ_lA.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-Bu8jZdbJ.mjs";
import { i as TabsTrigger, n as TabsContent, r as TabsList, t as Tabs } from "./tabs-17BonmaC.mjs";
import { a as useHospital } from "./use-hospital-D5MGPrJt.mjs";
import { t as HospitalPortalShell } from "./portal-shell-CyNoSeEL.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-oxygen-D7hDp_mu.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var naira = (k) => `₦${Math.round(Number(k || 0) / 100).toLocaleString("en-NG")}`;
var nairaFromNaira = (n) => `₦${Number(n || 0).toLocaleString("en-NG")}`;
var MODES = {
	nasal_cannula: {
		label: "Nasal cannula",
		hint: "1–6 L/min • ward / stable"
	},
	simple_mask: {
		label: "Simple face mask",
		hint: "5–10 L/min"
	},
	non_rebreather: {
		label: "Non-rebreather mask",
		hint: "10–15 L/min • emergency"
	},
	venturi: {
		label: "Venturi mask",
		hint: "Precise FiO2 • COPD"
	},
	ventilator: {
		label: "Mechanical ventilator",
		hint: "ICU • doctor only"
	}
};
var PRIO_STYLE = {
	stat: {
		bg: "#FEE2E2",
		fg: "#991B1B",
		label: "STAT"
	},
	urgent: {
		bg: "#FEF3C7",
		fg: "#92400E",
		label: "URGENT"
	},
	routine: {
		bg: "#EFF6FF",
		fg: "#1E40AF",
		label: "ROUTINE"
	}
};
var STATUS_STYLE = {
	pending: {
		bg: "#FEF3C7",
		fg: "#92400E"
	},
	running: {
		bg: "#DCFCE7",
		fg: "#166534"
	},
	stopped: {
		bg: "#F1F5F9",
		fg: "#475569"
	},
	awaiting_vetting: {
		bg: "#F5F3FF",
		fg: "#5B21B6"
	},
	awaiting_payment: {
		bg: "#FEF3C7",
		fg: "#92400E"
	},
	paid: {
		bg: "#DCFCE7",
		fg: "#166534"
	}
};
var sel = "h-9 rounded-md border px-2 text-sm";
var selStyle = {
	background: "#FFFFFF",
	borderColor: "#E2E8F0",
	color: "#0F172A"
};
var fmtMins = (mins) => `${Math.floor(mins / 60)}h ${mins % 60}m`;
var displayMRN = (p) => p?.hospital_number || p?.mrn || p?.folder || "";
var payerLabel = (p) => {
	if (!p) return "Private";
	const t = String(p.payer_type || "private").toLowerCase();
	if (t === "private" || t === "") return "Private";
	if (t.includes("nhis") || t.includes("nhia")) return `NHIS ${p.hmo_provider || ""}`.trim();
	if (t.includes("hmo")) return `HMO ${p.hmo_provider || ""}`.trim();
	return `${p.payer_type}${p.hmo_provider ? ` ${p.hmo_provider}` : ""}`;
};
function OxygenDesk() {
	const ctx = useHospital();
	const hid = ctx.hospital?.id ?? null;
	const role = ctx.jobRole;
	const has = (...r) => role === "hospital_admin" || role !== null && r.includes(role);
	const [orders, setOrders] = (0, import_react.useState)([]);
	const [cyls, setCyls] = (0, import_react.useState)([]);
	const [refills, setRefills] = (0, import_react.useState)([]);
	const [pats, setPats] = (0, import_react.useState)({});
	const [rates, setRates] = (0, import_react.useState)({
		mode: "hourly",
		perHourKobo: 15e4,
		perLpmHourKobo: 2e4
	});
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [refreshing, setRefreshing] = (0, import_react.useState)(false);
	const [q, setQ] = (0, import_react.useState)("");
	const [tab, setTab] = (0, import_react.useState)("queue");
	const [now, setNow] = (0, import_react.useState)(Date.now());
	const load = (0, import_react.useCallback)(async (silent = false) => {
		if (!hid) return;
		if (!silent) setLoading(true);
		else setRefreshing(true);
		try {
			const [o, c, r, hosp] = await Promise.all([
				supabase.from("hospital_oxygen_orders").select("*").eq("hospital_id", hid).order("created_at", { ascending: false }).limit(200),
				supabase.from("hospital_oxygen_cylinders").select("id, serial, size, kind, pressure_bar, location, status, last_checked_at").eq("hospital_id", hid).order("serial"),
				supabase.from("hospital_oxygen_refills").select("id, vendor, cost_kobo, status, created_at, cylinder_id").eq("hospital_id", hid).order("created_at", { ascending: false }).limit(50),
				supabase.from("hospitals").select("oxygen_billing_mode, oxygen_rate_per_hour_kobo, oxygen_rate_per_lpm_hour_kobo").eq("id", hid).maybeSingle()
			]);
			if (o.error) throw o.error;
			const os = o.data ?? [];
			setOrders(os);
			setCyls(c.data ?? []);
			setRefills(r.data ?? []);
			if (hosp.data) setRates({
				mode: hosp.data.oxygen_billing_mode || "hourly",
				perHourKobo: Number(hosp.data.oxygen_rate_per_hour_kobo || 15e4),
				perLpmHourKobo: Number(hosp.data.oxygen_rate_per_lpm_hour_kobo || 2e4)
			});
			const ids = [...new Set(os.map((x) => x.hospital_patient_id))];
			if (ids.length) {
				const { data } = await supabase.from("hospital_patients").select("id, full_name, mrn, hospital_number, folder, phone, payer_type, hmo_provider").eq("hospital_id", hid).in("id", ids);
				setPats(Object.fromEntries((data ?? []).map((p) => [p.id, p])));
			}
		} catch (e) {
			if (!silent) toast.error(e?.message || "Could not load oxygen desk. Run the oxygen SQL first.");
		} finally {
			setLoading(false);
			setRefreshing(false);
		}
	}, [hid]);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	(0, import_react.useEffect)(() => {
		const t = setInterval(() => setNow(Date.now()), 3e4);
		const r = setInterval(() => {
			load(true);
		}, 3e4);
		return () => {
			clearInterval(t);
			clearInterval(r);
		};
	}, [load]);
	const defaultTab = has("doctor") && role === "doctor" ? "prescribe" : has("cashier", "billing_officer", "nhis_billing_officer", "receptionist") && role !== "hospital_admin" ? "billing" : role === "pharmacist" ? "stock" : "queue";
	(0, import_react.useEffect)(() => {
		setTab(defaultTab);
	}, [role]);
	const stats = (0, import_react.useMemo)(() => {
		const active = orders.filter((o) => o.status === "pending" || o.status === "running");
		const running = orders.filter((o) => o.status === "running");
		const stat = active.filter((o) => o.priority === "stat");
		const available = cyls.filter((c) => c.status === "available").length;
		const empty = cyls.filter((c) => c.status === "empty").length;
		const awaitingVet = orders.filter((o) => o.billing_status === "awaiting_vetting").length;
		const awaitingPay = orders.filter((o) => o.billing_status === "awaiting_payment").length;
		const billedToday = orders.filter((o) => o.created_at?.slice(0, 10) === (/* @__PURE__ */ new Date()).toISOString().slice(0, 10)).reduce((s, x) => s + Number(x.total_kobo || 0), 0);
		const dueNow = orders.filter((o) => o.billing_status === "awaiting_payment").reduce((s, x) => s + Number(x.amount_due_kobo || 0), 0);
		return {
			active: active.length,
			running: running.length,
			stat: stat.length,
			available,
			empty,
			totalCyl: cyls.length,
			awaitingVet,
			awaitingPay,
			billedToday,
			dueNow
		};
	}, [orders, cyls]);
	const filteredOrders = (0, import_react.useMemo)(() => {
		const s = q.trim().toLowerCase();
		if (!s) return orders;
		return orders.filter((o) => {
			const p = pats[o.hospital_patient_id];
			return [
				p?.full_name,
				displayMRN(p),
				p?.phone,
				o.delivery_mode,
				o.priority,
				o.status,
				o.billing_status,
				o.current_source
			].join(" ").toLowerCase().includes(s);
		});
	}, [
		orders,
		pats,
		q
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HospitalPortalShell, {
		ctx,
		title: "Oxygen therapy & cylinders",
		description: "Doctors prescribe oxygen, nurses start, adjust and stop it, the store tracks cylinders, and billing collects payment.",
		allowed: [
			"doctor",
			"nurse",
			"pharmacist",
			"cashier",
			"billing_officer",
			"nhis_billing_officer",
			"receptionist",
			"accountant"
		],
		module: "oxygen_management",
		children: !hid ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
			className: "p-6 text-sm",
			style: { color: "#475569" },
			children: "No hospital selected. Open this page from inside a hospital (login as hospital team first)."
		}) }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-2 lg:grid-cols-4 gap-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
							className: "overflow-hidden",
							style: { borderLeft: "4px solid #0056D2" },
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
								className: "p-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] font-black",
										style: { color: "#64748B" },
										children: "💨 ON OXYGEN NOW"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-[24px] font-black",
										children: [
											stats.active,
											" ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-[12px] font-normal",
												style: { color: "#64748B" },
												children: [
													"active • ",
													stats.running,
													" running"
												]
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px]",
										style: { color: "#991B1B" },
										children: stats.stat ? `⚠️ ${stats.stat} STAT waiting` : "No STAT waiting"
									})
								]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
							className: "overflow-hidden",
							style: { borderLeft: "4px solid #00A69C" },
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
								className: "p-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] font-black",
										style: { color: "#64748B" },
										children: "🛢️ CYLINDERS"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-[24px] font-black",
										children: [
											stats.available,
											" ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-[12px] font-normal",
												style: { color: "#64748B" },
												children: ["available / ", stats.totalCyl]
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px]",
										style: { color: stats.empty ? "#991B1B" : "#166534" },
										children: stats.empty ? `⚠️ ${stats.empty} empty — refill now` : "Stock OK"
									})
								]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
							className: "overflow-hidden",
							style: { borderLeft: "4px solid #7C3AED" },
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
								className: "p-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] font-black",
										style: { color: "#64748B" },
										children: "🛡️ HMO / NHIS VETTING"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[24px] font-black",
										children: stats.awaitingVet
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px]",
										style: { color: "#64748B" },
										children: "Awaiting NHIS / HMO approval"
									})
								]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
							className: "overflow-hidden",
							style: { borderLeft: "4px solid #059669" },
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
								className: "p-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] font-black",
										style: { color: "#64748B" },
										children: "💳 TO COLLECT + TODAY"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[20px] font-black",
										children: naira(stats.dueNow)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-[11px]",
										style: { color: "#64748B" },
										children: [
											"Billed today: ",
											naira(stats.billedToday),
											" • Awaiting pay: ",
											stats.awaitingPay
										]
									})
								]
							})
						})
					]
				}),
				stats.empty > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl p-3 flex gap-2 items-center text-[13px] font-bold",
					style: {
						background: "#FEF3C7",
						border: "1px solid #FDE68A",
						color: "#92400E"
					},
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "w-5 h-5 shrink-0" }),
						" ",
						stats.empty,
						" cylinder(s) empty. Go to Cylinders & Refills → Record refill, or call your supplier now."
					]
				}),
				stats.stat > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl p-3 flex gap-2 items-center text-[13px] font-bold",
					style: {
						background: "#FEE2E2",
						border: "1px solid #FECACA",
						color: "#991B1B"
					},
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "w-5 h-5 shrink-0" }),
						" ",
						stats.stat,
						" STAT oxygen order(s) waiting. Start the highest-priority patient first."
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2 items-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative flex-1 min-w-[220px]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
								className: "w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2",
								style: { color: "#94A3B8" }
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								value: q,
								onChange: (e) => setQ(e.target.value),
								placeholder: "Search patient, MRN, phone, cylinder, status…",
								className: "pl-9 rounded-xl h-10"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							variant: "outline",
							className: "rounded-full h-10",
							onClick: () => void load(true),
							disabled: refreshing,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: `w-4 h-4 mr-1 ${refreshing ? "animate-spin" : ""}` }), " Refresh"]
						}),
						has("doctor") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							className: "rounded-full h-10 text-white",
							style: { background: "#0056D2" },
							onClick: () => setTab("prescribe"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-4 h-4 mr-1" }), " Prescribe oxygen"]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tabs, {
					value: tab,
					onValueChange: setTab,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsList, {
							className: "flex-wrap h-auto gap-1 p-1",
							style: { background: "#F1F5F9" },
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
									value: "queue",
									className: "rounded-full",
									children: [
										"💨 Active queue (",
										stats.active,
										")"
									]
								}),
								has("doctor") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
									value: "prescribe",
									className: "rounded-full",
									children: "🩺 Prescribe"
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
									value: "stock",
									className: "rounded-full",
									children: "🛢️ Cylinders & refills"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
									value: "billing",
									className: "rounded-full",
									children: ["💳 Billing ", stats.awaitingVet + stats.awaitingPay ? `(${stats.awaitingVet + stats.awaitingPay})` : ""]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
									value: "history",
									className: "rounded-full",
									children: "📋 History"
								}),
								role === "hospital_admin" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
									value: "settings",
									className: "rounded-full",
									children: "⚙️ Rates"
								}) : null
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
							value: "queue",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Queue, {
								orders: filteredOrders,
								pats,
								cyls,
								canAct: has("nurse", "doctor"),
								onDone: () => load(true),
								now,
								loading
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
							value: "prescribe",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Prescribe, {
								hid,
								rates,
								onDone: () => {
									load(true);
									setTab("queue");
								}
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
							value: "stock",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stock, {
								hid,
								cyls,
								refills,
								orders,
								canEdit: has("pharmacist", "nurse"),
								canRefill: has("pharmacist", "accountant"),
								onDone: () => load(true)
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
							value: "billing",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Billing, {
								orders: filteredOrders,
								pats,
								canPay: has("cashier", "billing_officer", "nhis_billing_officer", "receptionist"),
								canVet: has("nhis_billing_officer"),
								onDone: () => load(true)
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
							value: "history",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(History$1, {
								orders,
								pats
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
							value: "settings",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Rates, {
								hid,
								rates,
								onSaved: () => load(true)
							})
						})
					]
				})
			]
		})
	});
}
async function rpcEvent(id, event, lpm, source, notes = "") {
	const { error } = await supabase.rpc("hms_oxygen_event", {
		_order_id: id,
		_event: event,
		_lpm: lpm,
		_source: source,
		_notes: notes
	});
	if (error) {
		toast.error(error.message);
		return false;
	}
	return true;
}
function Queue({ orders, pats, cyls, canAct, onDone, now, loading }) {
	const active = orders.filter((o) => o.status === "pending" || o.status === "running");
	const prioRank = {
		stat: 0,
		urgent: 1,
		routine: 2
	};
	const sorted = [...active].sort((a, b) => (prioRank[a.priority] ?? 3) - (prioRank[b.priority] ?? 3) || new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
	if (loading && !sorted.length) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
		className: "p-6 text-sm",
		style: { color: "#64748B" },
		children: "Loading oxygen queue…"
	}) });
	if (!sorted.length) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
		className: "p-8 text-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[32px]",
				children: "💨"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-black",
				children: "No patients on oxygen or waiting"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm",
				style: { color: "#64748B" },
				children: "Doctors prescribe from the Prescribe tab. It will appear here for nurses instantly."
			})
		]
	}) });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "grid gap-3 md:grid-cols-2",
		children: sorted.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QueueCard, {
			o,
			p: pats[o.hospital_patient_id],
			cyls,
			canAct,
			onDone,
			now
		}, o.id))
	});
}
function QueueCard({ o, p, cyls, canAct, onDone, now }) {
	const [lpm, setLpm] = (0, import_react.useState)(String(o.current_lpm ?? o.target_lpm));
	const [src, setSrc] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		setLpm(String(o.current_lpm ?? o.target_lpm));
	}, [o.current_lpm, o.target_lpm]);
	const avail = cyls.filter((c) => c.status === "available");
	const run = async (ev, l, s) => {
		if (ev === "stop" && !confirm(`Stop oxygen for ${p?.full_name || "this patient"}? This will calculate the bill and send it to billing.`)) return;
		if ((ev === "start" || ev === "flow_change") && !(Number(l) > 0 && Number(l) <= 60)) {
			toast.error("Flow rate must be 1–60 L/min");
			return;
		}
		if (await rpcEvent(o.id, ev, l, s)) {
			toast.success(ev === "stop" ? "Oxygen stopped and bill sent" : "Saved");
			await onDone();
		}
	};
	const mins = o.started_at ? Math.max(0, Math.round((now - new Date(o.started_at).getTime()) / 6e4)) : 0;
	const prio = PRIO_STYLE[o.priority] || PRIO_STYLE.routine;
	const st = STATUS_STYLE[o.status] || STATUS_STYLE.pending;
	const mode = MODES[o.delivery_mode]?.label || o.delivery_mode;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
		className: "overflow-hidden",
		style: { borderTop: `4px solid ${o.priority === "stat" ? "#DC2626" : o.priority === "urgent" ? "#D97706" : "#0056D2"}` },
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
			className: "pb-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
				className: "flex items-center justify-between gap-2 text-base",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "h-8 w-8 rounded-full grid place-items-center text-white text-[12px] font-black",
						style: { background: "#0056D2" },
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wind, { className: "h-4 w-4" })
					}), p?.full_name ?? "Patient"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "flex gap-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "rounded-full px-2 py-0.5 text-[11px] font-black",
						style: {
							background: prio.bg,
							color: prio.fg
						},
						children: prio.label
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "rounded-full px-2 py-0.5 text-[11px] font-black",
						style: {
							background: st.bg,
							color: st.fg
						},
						children: o.status.toUpperCase()
					})]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs",
				style: { color: "#64748B" },
				children: [
					displayMRN(p) ? `MRN: ${displayMRN(p)} · ` : "",
					payerLabel(p),
					" • Ordered ",
					new Date(o.created_at).toLocaleString("en-NG")
				]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
			className: "space-y-2 text-sm",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: mode }),
					" · target ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [o.target_lpm, " L/min"] }),
					" · ",
					o.target_hours ? `${o.target_hours} h` : "continuous"
				] }),
				o.notes ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs rounded-lg p-2",
					style: {
						background: "#FFFBEB",
						border: "1px solid #FDE68A"
					},
					children: ["📝 ", o.notes]
				}) : null,
				o.status === "running" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "font-bold rounded-lg p-2",
					style: {
						background: "#ECFDF5",
						color: "#065F46"
					},
					children: [
						"● Running ",
						fmtMins(mins),
						" · ",
						o.current_lpm,
						" L/min · source ",
						o.current_source ?? "—"
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
					variant: "outline",
					children: "⏳ Waiting to start"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-[12px]",
					style: { color: "#64748B" },
					children: [
						"So far: ",
						Number(o.hours || 0).toFixed(1),
						" h • ",
						Number(o.lpm_hours || 0).toFixed(1),
						" L/min-hours ",
						o.total_kobo ? `• Bill so far: ${naira(o.total_kobo)}` : ""
					]
				}),
				canAct ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2 pt-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex items-center gap-1 text-[12px] font-bold",
							children: ["L/min ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								className: "w-20 h-9 rounded-lg",
								inputMode: "decimal",
								"aria-label": "Flow rate L/min",
								value: lpm,
								onChange: (e) => setLpm(e.target.value)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							"aria-label": "Cylinder or wall point",
							className: sel,
							style: selStyle,
							value: src,
							onChange: (e) => setSrc(e.target.value),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "",
									children: "Cylinder / wall point…"
								}),
								avail.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
									value: c.serial,
									children: [
										c.serial,
										" (",
										c.kind === "cylinder" ? `size ${c.size}` : c.kind.replace("_", " "),
										c.location ? `, ${c.location}` : "",
										c.pressure_bar != null ? `, ${c.pressure_bar} bar` : "",
										")"
									]
								}, c.id)),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "wall_oxygen",
									children: "Wall oxygen outlet"
								})
							]
						}),
						o.status === "pending" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							className: "rounded-full text-white",
							style: { background: "#059669" },
							onClick: () => {
								if (!src) {
									toast.error("Pick a cylinder or wall point");
									return;
								}
								run("start", Number(lpm), src);
							},
							children: "▶ Start oxygen"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: "outline",
								className: "rounded-full",
								onClick: () => void run("flow_change", Number(lpm), null),
								children: "Change flow"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: "outline",
								className: "rounded-full",
								onClick: () => {
									if (!src) {
										toast.error("Pick the new cylinder");
										return;
									}
									run("cylinder_change", null, src);
								},
								children: "Change cylinder"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								className: "rounded-full text-white",
								style: { background: "#DC2626" },
								onClick: () => void run("stop", null, null),
								children: "■ Stop oxygen"
							})
						] })
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[12px]",
					style: { color: "#64748B" },
					children: "Nurse / Doctor can start, adjust and stop oxygen."
				})
			]
		})]
	});
}
function Prescribe({ hid, rates, onDone }) {
	const [q, setQ] = (0, import_react.useState)("");
	const [res, setRes] = (0, import_react.useState)([]);
	const [pat, setPat] = (0, import_react.useState)(null);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [f, setF] = (0, import_react.useState)({
		mode: "nasal_cannula",
		lpm: "2",
		hours: "",
		priority: "routine",
		notes: ""
	});
	(0, import_react.useEffect)(() => {
		if (q.trim().length < 2) {
			setRes([]);
			return;
		}
		const t = setTimeout(async () => {
			const s = q.trim().replace(/[%,()]/g, "");
			const { data, error } = await supabase.from("hospital_patients").select("id, full_name, mrn, hospital_number, folder, phone, payer_type, hmo_provider").eq("hospital_id", hid).or(`full_name.ilike.%${s}%,mrn.ilike.%${s}%,hospital_number.ilike.%${s}%,folder.ilike.%${s}%,phone.ilike.%${s}%`).limit(8);
			if (!error) setRes(data ?? []);
		}, 300);
		return () => clearTimeout(t);
	}, [q, hid]);
	const estKobo = (0, import_react.useMemo)(() => {
		const h = Number(f.hours || 0);
		const l = Number(f.lpm || 0);
		if (!h || !l) return 0;
		return rates.mode === "lpm" ? Math.round(l * h * rates.perLpmHourKobo) : Math.round(h * rates.perHourKobo);
	}, [
		f.hours,
		f.lpm,
		rates
	]);
	async function submit() {
		if (!pat) {
			toast.error("Choose a patient");
			return;
		}
		const lpm = Number(f.lpm);
		if (!(lpm > 0 && lpm <= 60)) {
			toast.error("Flow rate must be 1–60 L/min");
			return;
		}
		if (f.hours && !(Number(f.hours) > 0 && Number(f.hours) <= 720)) {
			toast.error("Duration must be 1–720 hours");
			return;
		}
		setSaving(true);
		try {
			const { data: enc } = await supabase.from("hospital_encounters").select("id").eq("hospital_id", hid).eq("hospital_patient_id", pat.id).is("closed_at", null).order("created_at", { ascending: false }).limit(1).maybeSingle();
			const { error } = await supabase.from("hospital_oxygen_orders").insert({
				hospital_id: hid,
				hospital_patient_id: pat.id,
				encounter_id: enc?.id ?? null,
				delivery_mode: f.mode,
				target_lpm: lpm,
				target_hours: f.hours ? Number(f.hours) : null,
				priority: f.priority,
				notes: f.notes.trim() || null
			});
			if (error) throw error;
			toast.success("Oxygen order sent to the nurses' oxygen queue");
			setPat(null);
			setQ("");
			setF({
				mode: "nasal_cannula",
				lpm: "2",
				hours: "",
				priority: "routine",
				notes: ""
			});
			onDone();
		} catch (e) {
			toast.error(e?.message || "Could not save oxygen order. Run the oxygen SQL first.");
		}
		setSaving(false);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
		className: "overflow-hidden",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "h-1.5 w-full",
				style: { background: "linear-gradient(90deg,#0056D2,#00A69C)" }
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-base",
				children: "🩺 Prescribe oxygen therapy"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-[12px] font-normal",
				style: { color: "#64748B" },
				children: [
					"Rate now: ",
					rates.mode === "lpm" ? `${naira(rates.perLpmHourKobo)} per L/min-hour` : `${naira(rates.perHourKobo)} per hour`,
					" • Admin sets this in Rates."
				]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-3 text-sm",
				children: [
					pat ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap justify-between gap-2 rounded-2xl p-3",
						style: {
							background: "#EFF6FF",
							border: "1px solid #BFDBFE"
						},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							"Patient: ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: pat.full_name }),
							" ",
							displayMRN(pat) ? `(${displayMRN(pat)})` : "",
							" • ",
							payerLabel(pat)
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "ghost",
							onClick: () => setPat(null),
							children: "Change"
						})]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						placeholder: "Search patient name, file / hospital number, or phone… (type 2+ letters)",
						value: q,
						onChange: (e) => setQ(e.target.value),
						className: "rounded-xl h-11"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-1 divide-y rounded-xl border empty:hidden",
						style: { background: "#FFFFFF" },
						children: res.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "w-full px-3 py-2 text-left hover:bg-slate-50 rounded-xl",
							onClick: () => setPat(p),
							children: [
								p.full_name,
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-xs",
									style: { color: "#64748B" },
									children: [
										displayMRN(p),
										" • ",
										payerLabel(p)
									]
								})
							]
						}) }, p.id))
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-2 sm:grid-cols-2 lg:grid-cols-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "space-y-1 block",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-bold",
									style: { color: "#64748B" },
									children: "Delivery mode"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									className: `${sel} w-full rounded-lg`,
									style: selStyle,
									value: f.mode,
									onChange: (e) => setF({
										...f,
										mode: e.target.value
									}),
									children: Object.entries(MODES).map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
										value: k,
										children: [
											v.label,
											" — ",
											v.hint
										]
									}, k))
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "space-y-1 block",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-bold",
									style: { color: "#64748B" },
									children: "Flow rate (L/min) *"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									inputMode: "decimal",
									value: f.lpm,
									onChange: (e) => setF({
										...f,
										lpm: e.target.value
									}),
									className: "rounded-lg"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "space-y-1 block",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-bold",
									style: { color: "#64748B" },
									children: "Duration hours (blank = continuous)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									inputMode: "decimal",
									value: f.hours,
									onChange: (e) => setF({
										...f,
										hours: e.target.value
									}),
									className: "rounded-lg"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "space-y-1 block",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-bold",
									style: { color: "#64748B" },
									children: "Priority"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									className: `${sel} w-full rounded-lg`,
									style: selStyle,
									value: f.priority,
									onChange: (e) => setF({
										...f,
										priority: e.target.value
									}),
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "stat",
											children: "🔴 STAT — now"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "urgent",
											children: "🟠 Urgent"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "routine",
											children: "🔵 Routine"
										})
									]
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						placeholder: "Notes (e.g. target SpO₂ ≥ 94%, keep head up 30°)",
						value: f.notes,
						onChange: (e) => setF({
							...f,
							notes: e.target.value
						}),
						className: "rounded-xl"
					}),
					estKobo > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl p-3 text-[13px] font-bold",
						style: {
							background: "#ECFDF5",
							border: "1px solid #BBF7D0",
							color: "#065F46"
						},
						children: [
							"Estimated bill for this order: ",
							naira(estKobo),
							" — final bill is calculated when nurse stops oxygen (actual hours used)."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						disabled: saving,
						onClick: submit,
						className: "rounded-full text-white h-11 px-6 font-black",
						style: { background: "#0056D2" },
						children: saving ? "Saving…" : "Send to oxygen queue →"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px]",
						style: { color: "#64748B" },
						children: "Nurse will pick a cylinder / wall point and start it. HMO / NHIS orders go to vetting after stopping. Private orders go straight to cashier."
					})
				]
			})
		]
	});
}
function Stock({ hid, cyls, refills, orders, canEdit, canRefill, onDone }) {
	const [c, setC] = (0, import_react.useState)({
		serial: "",
		size: "E",
		kind: "cylinder",
		pressure: "",
		location: ""
	});
	const [r, setR] = (0, import_react.useState)({
		cylinder: "",
		vendor: "",
		cost: ""
	});
	const [saving, setSaving] = (0, import_react.useState)(false);
	const counts = {
		available: 0,
		in_use: 0,
		empty: 0
	};
	cyls.forEach((x) => {
		counts[x.status] = (counts[x.status] ?? 0) + 1;
	});
	const spent = refills.reduce((s, x) => s + Number(x.cost_kobo || 0), 0);
	const earned = orders.reduce((s, x) => s + Number(x.total_kobo || 0), 0);
	const lowPressure = cyls.filter((x) => x.pressure_bar != null && Number(x.pressure_bar) < 50 && x.status !== "empty");
	async function addCyl() {
		if (!c.serial.trim()) {
			toast.error("Enter a serial or wall point ID");
			return;
		}
		if (c.pressure && !(Number(c.pressure) >= 0 && Number(c.pressure) <= 300)) {
			toast.error("Pressure must be 0–300 bar");
			return;
		}
		setSaving(true);
		const { error } = await supabase.from("hospital_oxygen_cylinders").insert({
			hospital_id: hid,
			serial: c.serial.trim(),
			size: c.size,
			kind: c.kind,
			pressure_bar: c.pressure ? Number(c.pressure) : null,
			location: c.location.trim() || null,
			status: "available",
			last_checked_at: (/* @__PURE__ */ new Date()).toISOString()
		});
		if (error) toast.error(error.message);
		else {
			toast.success("Cylinder / point added");
			setC({
				...c,
				serial: "",
				pressure: ""
			});
			await onDone();
		}
		setSaving(false);
	}
	async function setStatus(id, status) {
		const { error } = await supabase.from("hospital_oxygen_cylinders").update({
			status,
			updated_at: (/* @__PURE__ */ new Date()).toISOString()
		}).eq("id", id).eq("hospital_id", hid);
		if (error) toast.error(error.message);
		else await onDone();
	}
	async function addRefill() {
		const cost = Math.round(Number(r.cost || 0) * 100);
		if (!(cost >= 0)) {
			toast.error("Enter a valid cost");
			return;
		}
		const { error } = await supabase.from("hospital_oxygen_refills").insert({
			hospital_id: hid,
			cylinder_id: r.cylinder || null,
			vendor: r.vendor.trim() || null,
			cost_kobo: cost,
			status: "received"
		});
		if (error) {
			toast.error(error.message);
			return;
		}
		if (r.cylinder) await supabase.from("hospital_oxygen_cylinders").update({
			status: "available",
			pressure_bar: 200,
			last_checked_at: (/* @__PURE__ */ new Date()).toISOString()
		}).eq("id", r.cylinder).eq("hospital_id", hid);
		setR({
			cylinder: "",
			vendor: "",
			cost: ""
		});
		toast.success("Refill recorded — cylinder is available again");
		await onDone();
	}
	const pressurePct = (bar) => Math.max(0, Math.min(100, Number(bar || 0) / 200 * 100));
	const pressureColor = (bar) => Number(bar || 0) < 50 ? "#DC2626" : Number(bar || 0) < 120 ? "#D97706" : "#059669";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-3 grid-cols-2 lg:grid-cols-5",
				children: [
					[
						"Available",
						counts["available"],
						"#059669",
						"🟢"
					],
					[
						"In use",
						counts["in_use"],
						"#0056D2",
						"🔵"
					],
					[
						"Empty / refill",
						counts["empty"],
						"#DC2626",
						"🔴"
					],
					[
						"Refill spend",
						naira(spent),
						"#7C3AED",
						"💸"
					],
					[
						"Oxygen billed",
						naira(earned),
						"#059669",
						"💰"
					]
				].map(([l, v, col, emoji]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
					className: "overflow-hidden",
					style: { borderTop: `4px solid ${col}` },
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "p-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs font-bold",
							style: { color: "#64748B" },
							children: [
								emoji,
								" ",
								l
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-lg font-black",
							children: v ?? 0
						})]
					})
				}, String(l)))
			}),
			lowPressure.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-2xl p-3 text-[13px] font-bold",
				style: {
					background: "#FEF3C7",
					border: "1px solid #FDE68A",
					color: "#92400E"
				},
				children: [
					"⚠️ ",
					lowPressure.length,
					" cylinder(s) below 50 bar: ",
					lowPressure.map((x) => x.serial).join(", "),
					" — swap before they run out."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "overflow-hidden",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-1 w-full",
						style: { background: "linear-gradient(90deg,#00A69C,#0056D2)" }
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
						className: "text-base",
						children: "🛢️ Cylinders, manifolds & wall points"
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "space-y-3 overflow-x-auto text-sm",
						children: [canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2 rounded-2xl p-3",
							style: { background: "#F8FAFC" },
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									className: "w-36 rounded-lg",
									placeholder: "Serial / point ID *",
									value: c.serial,
									onChange: (e) => setC({
										...c,
										serial: e.target.value
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									"aria-label": "Type",
									className: sel,
									style: selStyle,
									value: c.kind,
									onChange: (e) => setC({
										...c,
										kind: e.target.value
									}),
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "cylinder",
											children: "Cylinder"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "manifold",
											children: "Central manifold"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "wall_point",
											children: "Wall point"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "liquid_tank",
											children: "Liquid O₂ tank"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									"aria-label": "Size",
									className: sel,
									style: selStyle,
									value: c.size,
									onChange: (e) => setC({
										...c,
										size: e.target.value
									}),
									children: [
										"D",
										"E",
										"F",
										"G",
										"H",
										"J",
										"Bulk"
									].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
										value: s,
										children: ["Size ", s]
									}, s))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									className: "w-28 rounded-lg",
									placeholder: "Pressure (bar)",
									inputMode: "decimal",
									value: c.pressure,
									onChange: (e) => setC({
										...c,
										pressure: e.target.value
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									className: "w-40 rounded-lg",
									placeholder: "Location (ICU, Theatre…)",
									value: c.location,
									onChange: (e) => setC({
										...c,
										location: e.target.value
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									disabled: saving,
									onClick: addCyl,
									className: "rounded-full text-white",
									style: { background: "#059669" },
									children: "+ Add"
								})
							]
						}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, {
							style: { background: "#0F4C5C" },
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
									className: "text-white",
									children: "Serial"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
									className: "text-white",
									children: "Type"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
									className: "text-white",
									children: "Pressure"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
									className: "text-white",
									children: "Location"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
									className: "text-white",
									children: "Status"
								})
							]
						}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableBody, { children: [cyls.map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, {
							style: { background: x.status === "empty" ? "#FEF2F2" : "#FFFFFF" },
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
									className: "font-bold",
									children: x.serial
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, { children: [
									x.kind.replace("_", " "),
									" ",
									x.kind === "cylinder" ? `· ${x.size}` : ""
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: x.pressure_bar != null ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", {
									style: { color: pressureColor(x.pressure_bar) },
									children: [x.pressure_bar, " bar"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block h-1.5 w-20 rounded-full mt-1",
									style: { background: "#E2E8F0" },
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block h-1.5 rounded-full",
										style: {
											width: `${pressurePct(x.pressure_bar)}%`,
											background: pressureColor(x.pressure_bar)
										}
									})
								})] }) : "—" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: x.location ?? "—" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									"aria-label": "Status",
									className: sel,
									style: selStyle,
									value: x.status,
									onChange: (e) => void setStatus(x.id, e.target.value),
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "available",
											children: "Available"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "in_use",
											children: "In use"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "empty",
											children: "Empty / refill needed"
										})
									]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									variant: x.status === "empty" ? "destructive" : "outline",
									children: x.status.replace("_", " ")
								}) })
							]
						}, x.id)), !cyls.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							colSpan: 5,
							style: { color: "#64748B" },
							children: "No cylinders recorded yet. Add your first cylinder / wall point above."
						}) }) : null] })] })]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "overflow-hidden",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-1 w-full",
						style: { background: "#7C3AED" }
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
						className: "text-base",
						children: "💸 Refills & suppliers"
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "space-y-3 text-sm",
						children: [canRefill ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2 rounded-2xl p-3",
							style: { background: "#F8FAFC" },
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									"aria-label": "Cylinder",
									className: sel,
									style: selStyle,
									value: r.cylinder,
									onChange: (e) => setR({
										...r,
										cylinder: e.target.value
									}),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "",
										children: "Cylinder (optional)"
									}), cyls.map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: x.id,
										children: x.serial
									}, x.id))]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									className: "w-44 rounded-lg",
									placeholder: "Supplier",
									value: r.vendor,
									onChange: (e) => setR({
										...r,
										vendor: e.target.value
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									className: "w-32 rounded-lg",
									placeholder: "Cost ₦",
									inputMode: "decimal",
									value: r.cost,
									onChange: (e) => setR({
										...r,
										cost: e.target.value
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									onClick: addRefill,
									className: "rounded-full text-white",
									style: { background: "#7C3AED" },
									children: "Record refill"
								})
							]
						}) : null, refills.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							style: { color: "#64748B" },
							children: "No refills yet."
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "divide-y",
							children: refills.map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex justify-between py-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									new Date(x.created_at).toLocaleDateString("en-NG"),
									" · ",
									x.vendor ?? "Supplier",
									" ",
									x.cylinder_id ? `· ${cyls.find((y) => y.id === x.cylinder_id)?.serial ?? ""}` : ""
								] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: naira(x.cost_kobo) })]
							}, x.id))
						})]
					})
				]
			})
		]
	});
}
function Billing({ orders, pats, canPay, canVet, onDone }) {
	const vet = orders.filter((o) => o.billing_status === "awaiting_vetting");
	const pay = orders.filter((o) => o.billing_status === "awaiting_payment");
	const done = orders.filter((o) => o.status === "stopped" && o.billing_status === "paid").slice(0, 20);
	const usage = (o) => `${Number(o.hours || 0).toFixed(1)} h · ${Number(o.lpm_hours || 0).toFixed(1)} L/min-hours`;
	const vetTotal = vet.reduce((s, x) => s + Number(x.total_kobo || 0), 0);
	const payTotal = pay.reduce((s, x) => s + Number(x.amount_due_kobo || 0), 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "overflow-hidden",
				style: { borderTop: "4px solid #7C3AED" },
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
					className: "text-base",
					children: [
						"🛡️ HMO / NHIS — awaiting vetting (",
						vet.length,
						") • ",
						naira(vetTotal)
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[12px] font-normal",
					style: { color: "#64748B" },
					children: "NHIS / HMO desk: enter pre-auth code + co-pay %. Patient pays only the co-pay."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
					className: "space-y-2 text-sm",
					children: vet.length ? vet.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VetRow, {
						o,
						p: pats[o.hospital_patient_id],
						usage: usage(o),
						canVet,
						onDone
					}, o.id)) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						style: { color: "#64748B" },
						children: "Nothing to vet. 🎉"
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "overflow-hidden",
				style: { borderTop: "4px solid #059669" },
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
					className: "text-base",
					children: [
						"💳 Awaiting payment at cashier (",
						pay.length,
						") • ",
						naira(payTotal),
						" to collect"
					]
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
					className: "space-y-2 text-sm",
					children: pay.length ? pay.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PayRow, {
						o,
						p: pats[o.hospital_patient_id],
						usage: usage(o),
						canPay,
						onDone
					}, o.id)) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						style: { color: "#64748B" },
						children: "No oxygen bills waiting."
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "overflow-hidden",
				style: { borderTop: "4px solid #0056D2" },
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "✅ Settled oxygen bills"
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
					className: "text-sm",
					children: done.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						style: { color: "#64748B" },
						children: "No settled bills yet."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "divide-y",
						children: done.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex justify-between py-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								pats[o.hospital_patient_id]?.full_name ?? "Patient",
								" · ",
								usage(o),
								" ",
								o.payment_method ? `• ${o.payment_method}` : ""
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: naira(o.total_kobo) })]
						}, o.id))
					})
				})]
			})
		]
	});
}
function VetRow({ o, p, usage, canVet, onDone }) {
	const [pre, setPre] = (0, import_react.useState)("");
	const [cp, setCp] = (0, import_react.useState)("10");
	async function go() {
		const n = Number(cp);
		if (!(n >= 0 && n <= 100)) {
			toast.error("Co-pay % must be 0–100");
			return;
		}
		if (!pre.trim()) {
			toast.error("Enter pre-auth code from HMO / NHIS");
			return;
		}
		if (!confirm(`Approve ${p?.full_name} for ${naira(o.total_kobo)}? Patient will pay ${n}% = ${naira(Math.round(Number(o.total_kobo) * n / 100))}.`)) return;
		const { error } = await supabase.rpc("hms_oxygen_vet", {
			_order_id: o.id,
			_preauth: pre.trim(),
			_copay_percent: n
		});
		if (error) toast.error(error.message);
		else {
			toast.success(n === 0 ? "Vetted — fully covered, marked paid" : "Vetted — sent to cashier for co-pay");
			await onDone();
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3",
		style: { background: "#F8FAFC" },
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: p?.full_name }),
			" · ",
			payerLabel(p),
			" • ",
			usage,
			" • tariff ",
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: naira(o.total_kobo) })
		] }), canVet ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "flex gap-2 flex-wrap",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					className: "w-36 rounded-lg",
					placeholder: "Pre-auth code *",
					value: pre,
					onChange: (e) => setPre(e.target.value)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex items-center gap-1 text-[12px] font-bold",
					children: ["Co-pay % ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						className: "w-20 rounded-lg",
						"aria-label": "Co-pay %",
						inputMode: "decimal",
						value: cp,
						onChange: (e) => setCp(e.target.value)
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					className: "rounded-full text-white",
					style: { background: "#7C3AED" },
					onClick: go,
					children: "Approve"
				})
			]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-[12px]",
			style: { color: "#64748B" },
			children: "NHIS / HMO desk only"
		})]
	});
}
function PayRow({ o, p, usage, canPay, onDone }) {
	const [m, setM] = (0, import_react.useState)("cash");
	async function go() {
		if (!confirm(`Mark ${naira(o.amount_due_kobo)} as PAID by ${m} for ${p?.full_name}?`)) return;
		const { error } = await supabase.rpc("hms_oxygen_pay", {
			_order_id: o.id,
			_method: m
		});
		if (error) toast.error(error.message);
		else {
			toast.success("Payment recorded");
			await onDone();
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3",
		style: { background: "#F8FAFC" },
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: p?.full_name }),
			" · ",
			usage,
			" · ",
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: naira(o.amount_due_kobo) }),
			" due ",
			o.preauth_code ? `• Pre-auth: ${o.preauth_code}` : ""
		] }), canPay ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "flex gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
				"aria-label": "Method",
				className: sel,
				style: selStyle,
				value: m,
				onChange: (e) => setM(e.target.value),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "cash",
						children: "Cash"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "transfer",
						children: "Transfer"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "pos",
						children: "POS"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "hmo",
						children: "HMO / NHIS"
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				size: "sm",
				className: "rounded-full text-white",
				style: { background: "#059669" },
				onClick: go,
				children: "Mark paid"
			})]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-[12px]",
			style: { color: "#64748B" },
			children: "Cashier only"
		})]
	});
}
function History$1({ orders, pats }) {
	const done = orders.filter((o) => o.status === "stopped").slice(0, 50);
	if (!done.length) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
		className: "p-6 text-sm",
		style: { color: "#64748B" },
		children: "No completed oxygen therapy yet."
	}) });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
		className: "overflow-hidden",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "h-1 w-full",
				style: { background: "#0F4C5C" }
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
				className: "text-base",
				children: [
					"📋 Completed oxygen therapy (",
					done.length,
					")"
				]
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
				className: "overflow-x-auto p-0",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, {
					style: { background: "#0F4C5C" },
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
							className: "text-white",
							children: "Patient"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
							className: "text-white",
							children: "Mode / Flow"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
							className: "text-white",
							children: "Usage"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
							className: "text-white",
							children: "Bill"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
							className: "text-white",
							children: "Billing"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
							className: "text-white",
							children: "Stopped"
						})
					]
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: done.map((o) => {
					const p = pats[o.hospital_patient_id];
					const st = STATUS_STYLE[o.billing_status] || STATUS_STYLE.pending;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: p?.full_name || "Patient" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-[11px]",
								style: { color: "#64748B" },
								children: [
									displayMRN(p),
									" • ",
									payerLabel(p)
								]
							})
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, { children: [
							MODES[o.delivery_mode]?.label || o.delivery_mode,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-[11px]",
								style: { color: "#64748B" },
								children: [
									o.target_lpm,
									" L/min • ",
									o.priority
								]
							})
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, { children: [
							Number(o.hours || 0).toFixed(1),
							" h",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-[11px]",
								style: { color: "#64748B" },
								children: [Number(o.lpm_hours || 0).toFixed(1), " L/min-h"]
							})
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: naira(o.total_kobo) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-[11px]",
								style: { color: "#64748B" },
								children: ["Due: ", naira(o.amount_due_kobo)]
							})
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[11px] font-black px-2 py-0.5 rounded-full",
							style: {
								background: st.bg,
								color: st.fg
							},
							children: String(o.billing_status || "").replaceAll("_", " ").toUpperCase()
						}) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "text-[12px]",
							children: o.stopped_at ? new Date(o.stopped_at).toLocaleString("en-NG") : "—"
						})
					] }, o.id);
				}) })] })
			})
		]
	});
}
function Rates({ hid, rates, onSaved }) {
	const [mode, setMode] = (0, import_react.useState)(rates.mode);
	const [hr, setHr] = (0, import_react.useState)(String(rates.perHourKobo / 100));
	const [lpm, setLpm] = (0, import_react.useState)(String(rates.perLpmHourKobo / 100));
	(0, import_react.useEffect)(() => {
		setMode(rates.mode);
		setHr(String(rates.perHourKobo / 100));
		setLpm(String(rates.perLpmHourKobo / 100));
	}, [rates]);
	async function save() {
		const h = Number(hr);
		const l = Number(lpm);
		if (!(h >= 0 && l >= 0)) {
			toast.error("Rates must be 0 or more");
			return;
		}
		const { error } = await supabase.from("hospitals").update({
			oxygen_billing_mode: mode,
			oxygen_rate_per_hour_kobo: Math.round(h * 100),
			oxygen_rate_per_lpm_hour_kobo: Math.round(l * 100)
		}).eq("id", hid);
		if (error) toast.error(error.message);
		else {
			toast.success("Oxygen rates saved");
			onSaved();
		}
	}
	const exampleHourly = Math.round(Number(hr || 0) * 3);
	const exampleLpm = Math.round(Number(lpm || 0) * 2 * 3);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
		className: "overflow-hidden",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "h-1 w-full",
				style: { background: "linear-gradient(90deg,#0056D2,#00A69C)" }
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-base",
				children: "⚙️ Oxygen billing rates — Admin only"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[12px] font-normal",
				style: { color: "#64748B" },
				children: "Changing rates affects NEW bills only. Old bills keep their old total."
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-3 text-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs font-bold",
							style: { color: "#64748B" },
							children: "Billing rule"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							"aria-label": "Billing rule",
							className: `${sel} w-full max-w-[420px] rounded-lg mt-1`,
							style: selStyle,
							value: mode,
							onChange: (e) => setMode(e.target.value),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "hourly",
								children: "Fixed rate per hour (part hours round up)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "lpm",
								children: "By volume (per L/min per hour)"
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "space-y-1 block",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs font-bold",
								style: { color: "#64748B" },
								children: "₦ per hour"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								className: "w-36 rounded-lg",
								inputMode: "decimal",
								value: hr,
								onChange: (e) => setHr(e.target.value)
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "space-y-1 block",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs font-bold",
								style: { color: "#64748B" },
								children: "₦ per L/min-hour"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								className: "w-36 rounded-lg",
								inputMode: "decimal",
								value: lpm,
								onChange: (e) => setLpm(e.target.value)
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl p-3 text-[13px]",
						style: {
							background: "#EFF6FF",
							border: "1px solid #BFDBFE"
						},
						children: [
							"Example: 3 hours at 2 L/min = ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: mode === "lpm" ? nairaFromNaira(exampleLpm) : nairaFromNaira(exampleHourly) }),
							" with the ",
							mode === "lpm" ? "volume" : "hourly",
							" rule."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						onClick: save,
						className: "rounded-full text-white h-10 px-6 font-black",
						style: { background: "#0056D2" },
						children: "Save rates"
					})
				]
			})
		]
	});
}
//#endregion
export { OxygenDesk as component };
