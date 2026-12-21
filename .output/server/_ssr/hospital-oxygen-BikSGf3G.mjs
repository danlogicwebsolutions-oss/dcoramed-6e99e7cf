import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-OIWeQEun.mjs";
import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DXJhUVBW.mjs";
import { t as createSsrRpc } from "./createSsrRpc-hw3ZfnqM.mjs";
import { c as stringType, o as objectType, r as enumType } from "../_libs/zod.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { i as Wind } from "../_libs/lucide-react.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-C-lmQ_lA.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-Bu8jZdbJ.mjs";
import { a as useHospital } from "./use-hospital-BZOZAwVE.mjs";
import { i as TabsTrigger, n as TabsContent, r as TabsList, t as Tabs } from "./tabs-17BonmaC.mjs";
import { t as HospitalPortalShell } from "./portal-shell-DjLgO9yC.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-oxygen-BikSGf3G.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** Doctor placed an order → text the patient a follow-up note. Caller must be able to read the encounter (RLS: hospital staff). */
var smsPatientAboutOrder = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	encounterId: stringType().uuid(),
	kind: enumType([
		"lab",
		"radiology",
		"prescription",
		"injection",
		"oxygen"
	]),
	detail: stringType().trim().max(160).optional()
}).parse(d)).handler(createSsrRpc("2467431f289cdf5ae4bd385a836401a2eaaafc6c4774feb385122db89be5dc01"));
var naira = (k) => `₦${(k / 100).toLocaleString("en-NG")}`;
var MODES = {
	nasal_cannula: "Nasal cannula",
	simple_mask: "Simple face mask",
	non_rebreather: "Non-rebreather mask",
	venturi: "Venturi mask",
	ventilator: "Mechanical ventilator"
};
var PRIO = {
	stat: "bg-destructive text-destructive-foreground",
	urgent: "bg-amber-500 text-white",
	routine: "bg-muted text-foreground"
};
var sel = "h-9 rounded-md border bg-background px-2 text-sm";
function OxygenDesk() {
	const ctx = useHospital();
	const hid = ctx.hospital?.id ?? null;
	const role = ctx.jobRole;
	const has = (...r) => role === "hospital_admin" || role !== null && r.includes(role);
	const [orders, setOrders] = (0, import_react.useState)([]);
	const [cyls, setCyls] = (0, import_react.useState)([]);
	const [refills, setRefills] = (0, import_react.useState)([]);
	const [pats, setPats] = (0, import_react.useState)({});
	const load = (0, import_react.useCallback)(async () => {
		if (!hid) return;
		const [o, c, r] = await Promise.all([
			supabase.from("hospital_oxygen_orders").select("*").eq("hospital_id", hid).order("created_at", { ascending: false }).limit(200),
			supabase.from("hospital_oxygen_cylinders").select("id, serial, size, kind, pressure_bar, location, status").eq("hospital_id", hid).order("serial"),
			supabase.from("hospital_oxygen_refills").select("id, vendor, cost_kobo, status, created_at, cylinder_id").eq("hospital_id", hid).order("created_at", { ascending: false }).limit(50)
		]);
		const os = o.data ?? [];
		setOrders(os);
		setCyls(c.data ?? []);
		setRefills(r.data ?? []);
		const ids = [...new Set(os.map((x) => x.hospital_patient_id))];
		if (ids.length) {
			const { data } = await supabase.from("hospital_patients").select("id, full_name, mrn, payer_type, hmo_provider").eq("hospital_id", hid).in("id", ids);
			setPats(Object.fromEntries((data ?? []).map((p) => [p.id, p])));
		}
	}, [hid]);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	const defaultTab = has("doctor") && role === "doctor" ? "prescribe" : has("cashier", "billing_officer", "nhis_billing_officer", "receptionist") && role !== "hospital_admin" ? "billing" : role === "pharmacist" ? "stock" : "queue";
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
		children: hid ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tabs, {
			defaultValue: defaultTab,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsList, {
					className: "flex-wrap",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
							value: "queue",
							children: "Active oxygen queue"
						}),
						has("doctor") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
							value: "prescribe",
							children: "Prescribe"
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
							value: "stock",
							children: "Cylinders & refills"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
							value: "billing",
							children: "Billing"
						}),
						role === "hospital_admin" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
							value: "settings",
							children: "Rates"
						}) : null
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
					value: "queue",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Queue, {
						orders,
						pats,
						cyls,
						canAct: has("nurse", "doctor"),
						onDone: load
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
					value: "prescribe",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Prescribe, {
						hid,
						onDone: load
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
						onDone: load
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
					value: "billing",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Billing, {
						orders,
						pats,
						canPay: has("cashier", "billing_officer", "nhis_billing_officer", "receptionist"),
						canVet: has("nhis_billing_officer"),
						onDone: load
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
					value: "settings",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Rates, { hid })
				})
			]
		}) : null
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
function Queue({ orders, pats, cyls, canAct, onDone }) {
	const active = orders.filter((o) => o.status === "pending" || o.status === "running");
	const prioRank = {
		stat: 0,
		urgent: 1,
		routine: 2
	};
	active.sort((a, b) => (prioRank[a.priority] ?? 3) - (prioRank[b.priority] ?? 3));
	if (!active.length) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
		className: "p-6 text-sm text-muted-foreground",
		children: "No patients on oxygen or waiting for oxygen."
	}) });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "grid gap-3 md:grid-cols-2",
		children: active.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QueueCard, {
			o,
			p: pats[o.hospital_patient_id],
			cyls,
			canAct,
			onDone
		}, o.id))
	});
}
function QueueCard({ o, p, cyls, canAct, onDone }) {
	const [lpm, setLpm] = (0, import_react.useState)(String(o.current_lpm ?? o.target_lpm));
	const [src, setSrc] = (0, import_react.useState)("");
	const avail = cyls.filter((c) => c.status === "available");
	const run = async (ev, l, s) => {
		if (await rpcEvent(o.id, ev, l, s)) {
			toast.success(ev === "stop" ? "Oxygen stopped and bill sent" : "Saved");
			await onDone();
		}
	};
	const mins = o.started_at ? Math.round((Date.now() - new Date(o.started_at).getTime()) / 6e4) : 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
		className: "pb-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
			className: "flex items-center justify-between gap-2 text-base",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wind, { className: "h-4 w-4 text-primary" }), p?.full_name ?? "Patient"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: `rounded-full px-2 py-0.5 text-[11px] font-bold uppercase ${PRIO[o.priority]}`,
				children: o.priority
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "text-xs text-muted-foreground",
			children: [
				p?.mrn ?? "",
				" · ",
				p?.payer_type && p.payer_type !== "private" ? `HMO ${p.hmo_provider ?? ""}` : "Private"
			]
		})]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
		className: "space-y-2 text-sm",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				MODES[o.delivery_mode],
				" · target ",
				o.target_lpm,
				" L/min · ",
				o.target_hours ? `${o.target_hours} h` : "continuous"
			] }),
			o.notes ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground",
				children: o.notes
			}) : null,
			o.status === "running" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "font-medium text-primary",
				children: [
					"Running ",
					Math.floor(mins / 60),
					"h ",
					mins % 60,
					"m · ",
					o.current_lpm,
					" L/min · source ",
					o.current_source ?? "—"
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
				variant: "outline",
				children: "Waiting to start"
			}),
			canAct ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2 pt-1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						className: "w-20",
						inputMode: "decimal",
						"aria-label": "Flow rate L/min",
						value: lpm,
						onChange: (e) => setLpm(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						"aria-label": "Cylinder or wall point",
						className: sel,
						value: src,
						onChange: (e) => setSrc(e.target.value),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "",
							children: "Cylinder / wall point…"
						}), avail.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
							value: c.serial,
							children: [
								c.serial,
								" (",
								c.kind === "cylinder" ? `size ${c.size}` : c.kind.replace("_", " "),
								c.location ? `, ${c.location}` : "",
								")"
							]
						}, c.id))]
					}),
					o.status === "pending" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						onClick: () => {
							if (!src) {
								toast.error("Pick a cylinder or wall point");
								return;
							}
							run("start", Number(lpm), src);
						},
						children: "Start oxygen"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "outline",
							onClick: () => void run("flow_change", Number(lpm), null),
							children: "Change flow"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "outline",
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
							variant: "destructive",
							onClick: () => void run("stop", null, null),
							children: "Stop oxygen"
						})
					] })
				]
			}) : null
		]
	})] });
}
function Prescribe({ hid, onDone }) {
	const [q, setQ] = (0, import_react.useState)("");
	const [res, setRes] = (0, import_react.useState)([]);
	const [pat, setPat] = (0, import_react.useState)(null);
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
			const { data } = await supabase.from("hospital_patients").select("id, full_name, mrn, payer_type, hmo_provider").eq("hospital_id", hid).or(`full_name.ilike.%${s}%,mrn.ilike.%${s}%`).limit(8);
			setRes(data ?? []);
		}, 300);
		return () => clearTimeout(t);
	}, [q, hid]);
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
		if (error) {
			toast.error(error.message);
			return;
		}
		if (enc?.id) smsPatientAboutOrder({ data: {
			encounterId: enc.id,
			kind: "oxygen"
		} }).catch(() => {});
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
		await onDone();
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
		className: "text-base",
		children: "Prescribe oxygen therapy"
	}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
		className: "space-y-3 text-sm",
		children: [
			pat ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"Patient: ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: pat.full_name }),
				" ",
				pat.mrn ? `(${pat.mrn})` : "",
				" ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					variant: "ghost",
					onClick: () => setPat(null),
					children: "Change"
				})
			] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				placeholder: "Search patient name or file number…",
				value: q,
				onChange: (e) => setQ(e.target.value)
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-1 divide-y rounded-md border empty:hidden",
				children: res.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "w-full px-3 py-2 text-left hover:bg-muted",
					onClick: () => setPat(p),
					children: [
						p.full_name,
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs text-muted-foreground",
							children: p.mrn
						})
					]
				}) }, p.id))
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-2 sm:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "space-y-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs text-muted-foreground",
							children: "Delivery mode"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							className: `${sel} w-full`,
							value: f.mode,
							onChange: (e) => setF({
								...f,
								mode: e.target.value
							}),
							children: Object.entries(MODES).map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: k,
								children: v
							}, k))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "space-y-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs text-muted-foreground",
							children: "Flow rate (L/min)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							inputMode: "decimal",
							value: f.lpm,
							onChange: (e) => setF({
								...f,
								lpm: e.target.value
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "space-y-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs text-muted-foreground",
							children: "Duration hours (blank = continuous)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							inputMode: "decimal",
							value: f.hours,
							onChange: (e) => setF({
								...f,
								hours: e.target.value
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "space-y-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs text-muted-foreground",
							children: "Priority"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: `${sel} w-full`,
							value: f.priority,
							onChange: (e) => setF({
								...f,
								priority: e.target.value
							}),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "stat",
									children: "Stat"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "urgent",
									children: "Urgent"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "routine",
									children: "Routine"
								})
							]
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				placeholder: "Notes (e.g. target SpO₂ ≥ 94%)",
				value: f.notes,
				onChange: (e) => setF({
					...f,
					notes: e.target.value
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				onClick: submit,
				children: "Send to oxygen queue"
			})
		]
	})] });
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
	const counts = {
		available: 0,
		in_use: 0,
		empty: 0
	};
	cyls.forEach((x) => {
		counts[x.status] = (counts[x.status] ?? 0) + 1;
	});
	const spent = refills.reduce((s, x) => s + x.cost_kobo, 0);
	const earned = orders.reduce((s, x) => s + x.total_kobo, 0);
	async function addCyl() {
		if (!c.serial.trim()) {
			toast.error("Enter a serial or wall point ID");
			return;
		}
		const { error } = await supabase.from("hospital_oxygen_cylinders").insert({
			hospital_id: hid,
			serial: c.serial.trim(),
			size: c.size,
			kind: c.kind,
			pressure_bar: c.pressure ? Number(c.pressure) : null,
			location: c.location.trim() || null,
			last_checked_at: (/* @__PURE__ */ new Date()).toISOString()
		});
		if (error) {
			toast.error(error.message);
			return;
		}
		setC({
			...c,
			serial: "",
			pressure: ""
		});
		await onDone();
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
			last_checked_at: (/* @__PURE__ */ new Date()).toISOString()
		}).eq("id", r.cylinder).eq("hospital_id", hid);
		setR({
			cylinder: "",
			vendor: "",
			cost: ""
		});
		toast.success("Refill recorded");
		await onDone();
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-3 sm:grid-cols-5",
				children: [
					["Available", counts["available"]],
					["In use", counts["in_use"]],
					["Empty / refill", counts["empty"]],
					["Refill spend", naira(spent)],
					["Oxygen billed", naira(earned)]
				].map(([l, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "p-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: l
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-lg font-bold",
						children: v ?? 0
					})]
				}) }, String(l)))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-base",
				children: "Cylinders, manifolds & wall points"
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-3 overflow-x-auto text-sm",
				children: [canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							className: "w-36",
							placeholder: "Serial / point ID",
							value: c.serial,
							onChange: (e) => setC({
								...c,
								serial: e.target.value
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							"aria-label": "Type",
							className: sel,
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
							className: "w-28",
							placeholder: "Pressure (bar)",
							inputMode: "decimal",
							value: c.pressure,
							onChange: (e) => setC({
								...c,
								pressure: e.target.value
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							className: "w-40",
							placeholder: "Location (ICU, Theatre…)",
							value: c.location,
							onChange: (e) => setC({
								...c,
								location: e.target.value
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							onClick: addCyl,
							children: "Add"
						})
					]
				}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Serial" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Type" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Pressure" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Location" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Status" })
				] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableBody, { children: [cyls.map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "font-medium",
						children: x.serial
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, { children: [
						x.kind.replace("_", " "),
						" ",
						x.kind === "cylinder" ? `· ${x.size}` : ""
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: x.pressure_bar != null ? `${x.pressure_bar} bar` : "—" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: x.location ?? "—" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						"aria-label": "Status",
						className: sel,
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
				] }, x.id)), !cyls.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					colSpan: 5,
					className: "text-muted-foreground",
					children: "No cylinders recorded yet."
				}) }) : null] })] })]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-base",
				children: "Refills & suppliers"
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-3 text-sm",
				children: [canRefill ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							"aria-label": "Cylinder",
							className: sel,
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
							className: "w-44",
							placeholder: "Supplier",
							value: r.vendor,
							onChange: (e) => setR({
								...r,
								vendor: e.target.value
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							className: "w-32",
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
							children: "Record refill"
						})
					]
				}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "divide-y",
					children: refills.map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex justify-between py-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							new Date(x.created_at).toLocaleDateString("en-NG"),
							" · ",
							x.vendor ?? "Supplier",
							" ",
							x.cylinder_id ? `· ${cyls.find((y) => y.id === x.cylinder_id)?.serial ?? ""}` : ""
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: naira(x.cost_kobo) })]
					}, x.id))
				})]
			})] })
		]
	});
}
function Billing({ orders, pats, canPay, canVet, onDone }) {
	const vet = orders.filter((o) => o.billing_status === "awaiting_vetting");
	const pay = orders.filter((o) => o.billing_status === "awaiting_payment");
	const done = orders.filter((o) => o.status === "stopped" && o.billing_status === "paid").slice(0, 20);
	const usage = (o) => `${o.hours} h · ${o.lpm_hours} L/min-hours`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
				className: "text-base",
				children: [
					"HMO / NHIS — awaiting vetting (",
					vet.length,
					")"
				]
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
				className: "space-y-2 text-sm",
				children: vet.length ? vet.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VetRow, {
					o,
					p: pats[o.hospital_patient_id],
					usage: usage(o),
					canVet,
					onDone
				}, o.id)) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-muted-foreground",
					children: "Nothing to vet."
				})
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
				className: "text-base",
				children: [
					"Awaiting payment at cashier (",
					pay.length,
					")"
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
					className: "text-muted-foreground",
					children: "No oxygen bills waiting."
				})
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-base",
				children: "Settled oxygen bills"
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
				className: "text-sm",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "divide-y",
					children: done.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex justify-between py-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							pats[o.hospital_patient_id]?.full_name ?? "Patient",
							" · ",
							usage(o)
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: naira(o.total_kobo) })]
					}, o.id))
				})
			})] })
		]
	});
}
function VetRow({ o, p, usage, canVet, onDone }) {
	const [pre, setPre] = (0, import_react.useState)("");
	const [cp, setCp] = (0, import_react.useState)("10");
	async function go() {
		const { error } = await supabase.rpc("hms_oxygen_vet", {
			_order_id: o.id,
			_preauth: pre,
			_copay_percent: Number(cp)
		});
		if (error) toast.error(error.message);
		else {
			toast.success("Vetted");
			await onDone();
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-wrap items-center justify-between gap-2 rounded-lg border p-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
			p?.full_name,
			" · ",
			p?.hmo_provider ?? "HMO",
			" · ",
			usage,
			" · tariff ",
			naira(o.total_kobo)
		] }), canVet ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "flex gap-2",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					className: "w-32",
					placeholder: "Pre-auth code",
					value: pre,
					onChange: (e) => setPre(e.target.value)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					className: "w-20",
					"aria-label": "Co-pay %",
					value: cp,
					onChange: (e) => setCp(e.target.value)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					onClick: go,
					children: "Approve"
				})
			]
		}) : null]
	});
}
function PayRow({ o, p, usage, canPay, onDone }) {
	const [m, setM] = (0, import_react.useState)("cash");
	async function go() {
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
		className: "flex flex-wrap items-center justify-between gap-2 rounded-lg border p-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
			p?.full_name,
			" · ",
			usage,
			" · ",
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: naira(o.amount_due_kobo) })
		] }), canPay ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "flex gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
				"aria-label": "Method",
				className: sel,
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
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				size: "sm",
				onClick: go,
				children: "Mark paid"
			})]
		}) : null]
	});
}
function Rates({ hid }) {
	const [mode, setMode] = (0, import_react.useState)("hourly");
	const [hr, setHr] = (0, import_react.useState)("");
	const [lpm, setLpm] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		supabase.from("hospitals").select("oxygen_billing_mode, oxygen_rate_per_hour_kobo, oxygen_rate_per_lpm_hour_kobo").eq("id", hid).maybeSingle().then(({ data }) => {
			if (!data) return;
			setMode(data.oxygen_billing_mode);
			setHr(String(data.oxygen_rate_per_hour_kobo / 100));
			setLpm(String(data.oxygen_rate_per_lpm_hour_kobo / 100));
		});
	}, [hid]);
	async function save() {
		const { error } = await supabase.from("hospitals").update({
			oxygen_billing_mode: mode,
			oxygen_rate_per_hour_kobo: Math.round(Number(hr) * 100),
			oxygen_rate_per_lpm_hour_kobo: Math.round(Number(lpm) * 100)
		}).eq("id", hid);
		if (error) toast.error(error.message);
		else toast.success("Oxygen rates saved");
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
		className: "text-base",
		children: "Oxygen billing rates"
	}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
		className: "space-y-3 text-sm",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
				"aria-label": "Billing rule",
				className: sel,
				value: mode,
				onChange: (e) => setMode(e.target.value),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
					value: "hourly",
					children: "Fixed rate per hour (part hours round up)"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
					value: "lpm",
					children: "By volume (per L/min per hour)"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "space-y-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs text-muted-foreground",
						children: "₦ per hour"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						className: "w-32",
						inputMode: "decimal",
						value: hr,
						onChange: (e) => setHr(e.target.value)
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "space-y-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs text-muted-foreground",
						children: "₦ per L/min-hour"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						className: "w-32",
						inputMode: "decimal",
						value: lpm,
						onChange: (e) => setLpm(e.target.value)
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				onClick: save,
				children: "Save rates"
			})
		]
	})] });
}
//#endregion
export { OxygenDesk as component };
