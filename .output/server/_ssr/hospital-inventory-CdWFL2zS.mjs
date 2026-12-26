import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { n as requireSupabaseAuth } from "./auth-middleware-0kJJPO4s.mjs";
import { t as createSsrRpc } from "./createSsrRpc-ibRs72SG.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth } from "./use-auth-oI6wqyqc.mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { Er as ArrowUpFromLine, Ht as Lock, J as Search, O as Store, S as TrendingUp, U as ShieldAlert, Wt as LoaderCircle, fr as Boxes, jr as ArrowDownToLine, lt as Power, n as X, nt as RefreshCw, ur as Building2, ut as Plus, wt as PackageCheck, x as TriangleAlert, xr as Ban } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-C-lmQ_lA.mjs";
import { i as TabsTrigger, n as TabsContent, r as TabsList, t as Tabs } from "./tabs-17BonmaC.mjs";
import { a as useHospital } from "./use-hospital-D5MGPrJt.mjs";
import { t as HospitalPortalShell } from "./portal-shell-CyNoSeEL.mjs";
import { n as naira } from "./hospital-inventory-BAapI4ou.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-inventory-CdWFL2zS.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Coded clinical lookup (ICD-10 diagnoses plus the hospital master list of
* procedures, lab tests, scans/X-rays and drugs). Starts after 3 letters.
*/
var searchClinicalCodes = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => ({
	q: String(input.q ?? "").slice(0, 120).trim(),
	kind: [
		"diagnosis",
		"procedure",
		"investigation",
		"medication"
	].includes(input.kind) ? input.kind : "diagnosis"
})).handler(createSsrRpc("dff7eded357f9034431ee4e0b5e0a0252ca76c4f66fcb32a2c4683d2e13a5b1b"));
/** Debounced ICD-10 / drug-list lookup shared by the chart and the drug store. */
function useCodeSearch(term, kind) {
	const run = useServerFn(searchClinicalCodes);
	const [items, setItems] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [source, setSource] = (0, import_react.useState)("");
	const reqId = (0, import_react.useRef)(0);
	(0, import_react.useEffect)(() => {
		const q = term.trim();
		const current = ++reqId.current;
		if (q.length < 3) {
			setItems([]);
			setSource("");
			setLoading(false);
			return;
		}
		setItems([]);
		setLoading(true);
		const timer = setTimeout(() => {
			run({ data: {
				q,
				kind
			} }).then((res) => {
				if (reqId.current === current) {
					setItems(res.items);
					setSource(res.source);
				}
			}).catch(() => {
				if (reqId.current === current) {
					setItems([]);
					setSource("");
				}
			}).finally(() => {
				if (reqId.current === current) setLoading(false);
			});
		}, 300);
		return () => clearTimeout(timer);
	}, [
		term,
		kind,
		run
	]);
	return {
		items,
		loading,
		source
	};
}
function ResultList({ items, loading, source, term, onPick }) {
	if (term.trim().length < 3) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-2 max-h-64 overflow-y-auto rounded-lg border",
		children: [loading && items.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "flex items-center gap-2 px-3 py-4 text-sm text-muted-foreground",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }), " Searching…"]
		}) : items.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "px-3 py-4 text-sm text-muted-foreground",
			children: [
				"No match found for “",
				term.trim(),
				"”."
			]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "divide-y",
			children: items.map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				type: "button",
				onClick: () => onPick(r),
				variant: "ghost",
				className: "flex h-auto w-full items-start gap-2 whitespace-normal px-3 py-2 text-left text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
					className: "shrink-0 font-mono text-[11px] font-bold",
					children: r.code
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "min-w-0 flex-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block",
						children: r.name
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block text-xs text-muted-foreground",
						children: r.system
					})]
				})]
			}) }, `${r.code}-${i}`))
		}), source ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "border-t px-3 py-1 text-[11px] text-muted-foreground",
			children: ["Source: ", source]
		}) : null]
	});
}
/** Single coded item picker — used by the administrator when pricing stock and services. */
function CodeLookupField({ label = "Official code", value, onPick, kind = "diagnosis", disabled }) {
	const [term, setTerm] = (0, import_react.useState)("");
	const { items, loading, source } = useCodeSearch(term, kind);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-1",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
			className: "text-xs",
			children: label
		}), value ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-2 rounded-md border px-3 py-2 text-sm",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
					className: "font-mono text-[11px] font-bold",
					children: value.code
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "min-w-0 flex-1 truncate",
					children: value.name
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"aria-label": "Clear code",
					onClick: () => onPick(null),
					className: "rounded p-0.5 hover:bg-secondary",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-3.5 w-3.5" })
				})
			]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
			value: term,
			disabled,
			onChange: (e) => setTerm(e.target.value),
			placeholder: "Search official code…"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResultList, {
			items,
			loading,
			source,
			term,
			onPick: (r) => {
				onPick({
					code: r.code,
					name: r.name
				});
				setTerm("");
			}
		})] })]
	});
}
var REASONS_IN = [
	"purchase",
	"return",
	"donation",
	"opening_balance",
	"adjustment"
];
var REASONS_OUT = [
	"dispensed",
	"ward_issue",
	"damaged",
	"expired",
	"theft_loss",
	"adjustment"
];
var emptyDrug = {
	name: "",
	code: "",
	form: "",
	strength: "",
	pack_unit: "unit",
	price: "",
	cost: "",
	reorder: "",
	batch: "",
	expiry: ""
};
async function getUseStoreForDrugs(hospitalId) {
	if (!hospitalId) return true;
	try {
		const r = await supabase.from("hospital_settings").select("value").eq("hospital_id", hospitalId).eq("key", "use_store_for_drugs").maybeSingle();
		if (r && !r.error && r.data && typeof r.data.value !== "undefined") {
			if (typeof r.data.value === "boolean") return r.data.value;
			if (typeof r.data.value === "string") return r.data.value === "true" || r.data.value === "1" || r.data.value === "on";
			if (r.data.value && typeof r.data.value === "object" && typeof r.data.value.enabled !== "undefined") return !!r.data.value.enabled;
		}
	} catch (e) {}
	try {
		const r2 = await supabase.from("hospital_inventory_settings").select("use_store_for_drugs").eq("hospital_id", hospitalId).maybeSingle();
		if (r2 && !r2.error && r2.data && typeof r2.data.use_store_for_drugs !== "undefined") return !!r2.data.use_store_for_drugs;
	} catch (e) {}
	try {
		const v = localStorage.getItem("hospital_use_store_" + hospitalId);
		if (v !== null) return v === "1" || v === "true" || v === "on";
	} catch (e) {}
	return true;
}
function HospitalInventory() {
	const ctx = useHospital();
	const { user } = useAuth();
	const hospitalId = ctx.hospital?.id ?? null;
	const hospitalName = ctx.hospital?.name ?? "D-CoRaMed Hospital";
	const isAdmin = ctx.jobRole === "hospital_admin" || ctx.isOwner;
	const [drugs, setDrugs] = (0, import_react.useState)([]);
	const [moves, setMoves] = (0, import_react.useState)([]);
	const [q, setQ] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [form, setForm] = (0, import_react.useState)({ ...emptyDrug });
	const [editing, setEditing] = (0, import_react.useState)({});
	const [movement, setMovement] = (0, import_react.useState)({});
	const [who, setWho] = (0, import_react.useState)(null);
	const [useStore, setUseStore] = (0, import_react.useState)(true);
	const [useStoreLoading, setUseStoreLoading] = (0, import_react.useState)(true);
	const [togglingStore, setTogglingStore] = (0, import_react.useState)(false);
	const loadUseStore = (0, import_react.useCallback)(async () => {
		if (!hospitalId) {
			setUseStoreLoading(false);
			return;
		}
		setUseStoreLoading(true);
		const v = await getUseStoreForDrugs(hospitalId);
		setUseStore(v);
		setUseStoreLoading(false);
	}, [hospitalId]);
	const load = (0, import_react.useCallback)(async () => {
		if (!hospitalId) return;
		setLoading(true);
		const [{ data: d }, { data: m }] = await Promise.all([supabase.from("hospital_drugs").select("id, name, code, form, strength, pack_unit, unit_price_kobo, cost_price_kobo, stock_on_hand, reorder_level, batch_number, expiry_date, is_active").eq("hospital_id", hospitalId).order("name"), supabase.from("hospital_stock_movements").select("id, drug_id, direction, quantity, unit_value_kobo, reason, reference, note, created_at").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(200)]);
		setDrugs(d ?? []);
		setMoves(m ?? []);
		setLoading(false);
	}, [hospitalId]);
	(0, import_react.useEffect)(() => {
		load();
		loadUseStore();
	}, [load, loadUseStore]);
	async function toggleUseStore() {
		if (!hospitalId) return;
		if (!isAdmin) {
			toast.error("Only hospital admin can change this setting");
			return;
		}
		const next = !useStore;
		setTogglingStore(true);
		try {
			try {
				localStorage.setItem("hospital_use_store_" + hospitalId, next ? "1" : "0");
			} catch (e) {}
			try {
				const ex = await supabase.from("hospital_settings").select("id").eq("hospital_id", hospitalId).eq("key", "use_store_for_drugs").maybeSingle();
				if (ex && ex.data && ex.data.id) await supabase.from("hospital_settings").update({
					value: next,
					updated_at: (/* @__PURE__ */ new Date()).toISOString()
				}).eq("id", ex.data.id);
				else await supabase.from("hospital_settings").insert({
					hospital_id: hospitalId,
					key: "use_store_for_drugs",
					value: next,
					updated_at: (/* @__PURE__ */ new Date()).toISOString()
				});
			} catch (e) {}
			try {
				const ex2 = await supabase.from("hospital_inventory_settings").select("id").eq("hospital_id", hospitalId).maybeSingle();
				if (ex2 && ex2.data && ex2.data.id) await supabase.from("hospital_inventory_settings").update({
					use_store_for_drugs: next,
					updated_at: (/* @__PURE__ */ new Date()).toISOString()
				}).eq("id", ex2.data.id);
				else await supabase.from("hospital_inventory_settings").insert({
					hospital_id: hospitalId,
					use_store_for_drugs: next,
					updated_at: (/* @__PURE__ */ new Date()).toISOString()
				});
			} catch (e) {}
			setUseStore(next);
			toast.success(next ? "Store turned ON - Pharmacy vetting WILL use store and record stock" : "Store turned OFF - Pharmacy vetting will NOT use or record store");
		} catch (e) {
			toast.error(e.message || "Could not save setting");
		} finally {
			setTogglingStore(false);
		}
	}
	const filtered = (0, import_react.useMemo)(() => {
		const t = q.trim().toLowerCase();
		if (!t) return drugs;
		return drugs.filter((d) => `${d.name} ${d.code ?? ""} ${d.strength ?? ""} ${d.batch_number ?? ""}`.toLowerCase().includes(t));
	}, [drugs, q]);
	const lowStock = drugs.filter((d) => d.stock_on_hand <= d.reorder_level);
	const expiring = drugs.filter((d) => d.expiry_date && new Date(d.expiry_date).getTime() - Date.now() < 90 * 864e5);
	const stockValueCost = drugs.reduce((s, d) => s + d.stock_on_hand * d.cost_price_kobo, 0);
	const stockValueSale = drugs.reduce((s, d) => s + d.stock_on_hand * d.unit_price_kobo, 0);
	async function addDrug() {
		if (!hospitalId) return;
		if (!form.name.trim()) {
			toast.error("Enter the medicine name");
			return;
		}
		setBusy(true);
		const { error } = await supabase.from("hospital_drugs").insert({
			hospital_id: hospitalId,
			name: form.name.trim(),
			code: form.code.trim() || null,
			form: form.form.trim() || null,
			strength: form.strength.trim() || null,
			pack_unit: form.pack_unit.trim() || "unit",
			unit_price_kobo: Math.max(0, Math.round(Number(form.price || 0) * 100)),
			cost_price_kobo: Math.max(0, Math.round(Number(form.cost || 0) * 100)),
			reorder_level: Math.max(0, Number(form.reorder || 0)),
			batch_number: form.batch.trim() || null,
			expiry_date: form.expiry || null,
			who_code: who?.code ?? null,
			who_code_label: who?.name ?? null,
			created_by: user?.id ?? null
		});
		setBusy(false);
		if (error) {
			toast.error(error.message);
			return;
		}
		setForm({ ...emptyDrug });
		setWho(null);
		toast.success("Medicine added to store successfully");
		await load();
	}
	async function savePrices(d) {
		if (!hospitalId) return;
		const edit = editing[d.id];
		if (!edit) return;
		const price = edit.price === "" ? d.unit_price_kobo : Math.round(Number(edit.price) * 100);
		const cost = edit.cost === "" ? d.cost_price_kobo : Math.round(Number(edit.cost) * 100);
		if (!Number.isFinite(price) || !Number.isFinite(cost) || price < 0 || cost < 0) {
			toast.error("Enter a valid amount");
			return;
		}
		const { error } = await supabase.from("hospital_drugs").update({
			unit_price_kobo: price,
			cost_price_kobo: cost
		}).eq("id", d.id).eq("hospital_id", hospitalId);
		if (error) {
			toast.error(error.message);
			return;
		}
		setEditing((p) => {
			const n = { ...p };
			delete n[d.id];
			return n;
		});
		toast.success("Price updated successfully");
		await load();
	}
	async function toggleActive(d) {
		if (!hospitalId) return;
		const { error } = await supabase.from("hospital_drugs").update({ is_active: !d.is_active }).eq("id", d.id).eq("hospital_id", hospitalId);
		if (error) {
			toast.error(error.message);
			return;
		}
		toast.success(d.is_active ? "Medicine deactivated" : "Medicine reactivated");
		await load();
	}
	async function record(d, direction) {
		if (!hospitalId) return;
		const entry = movement[d.id] ?? {
			qty: "",
			reason: "",
			ref: ""
		};
		const qty = Number(entry.qty);
		if (!Number.isFinite(qty) || qty <= 0) {
			toast.error("Enter how many units");
			return;
		}
		const reason = entry.reason || (direction === "in" ? "purchase" : "dispensed");
		const { error } = await supabase.from("hospital_stock_movements").insert({
			hospital_id: hospitalId,
			drug_id: d.id,
			direction,
			quantity: Math.round(qty),
			unit_value_kobo: direction === "in" ? d.cost_price_kobo : d.unit_price_kobo,
			reason,
			reference: entry.ref.trim() || null,
			recorded_by: user?.id ?? null
		});
		if (error) {
			toast.error(error.message);
			return;
		}
		setMovement((p) => ({
			...p,
			[d.id]: {
				qty: "",
				reason: "",
				ref: ""
			}
		}));
		toast.success(direction === "in" ? "Stock received recorded" : "Stock issued out recorded");
		await load();
	}
	const drugName = (id) => drugs.find((d) => d.id === id)?.name ?? "Item";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HospitalPortalShell, {
		ctx,
		title: "Drug Store & Inventory Matrix",
		description: "Hospital formulary management, pricing controls, stock tracking, and inventory movement audit logs.",
		allowed: [
			"pharmacist",
			"accountant",
			"cashier",
			"records_officer",
			"nurse",
			"doctor",
			"hospital_admin"
		],
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-[#0056D2] text-white rounded-3xl p-6 shadow-sm border border-[#0056D2] flex flex-col md:flex-row md:items-center justify-between gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 text-blue-100 text-xs font-bold uppercase tracking-wider mb-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Building2, { className: "w-4 h-4" }),
								" ",
								hospitalName,
								" • Pharmacy & Inventory Store"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "text-2xl font-black tracking-tight",
							children: "Pharmaceutical Store & Stock Logistics"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-blue-50 text-xs mt-1",
							children: "Track medicine inventory, manage formulary pricing, audit stock movements, and monitor low-stock thresholds."
						})
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						onClick: load,
						variant: "outline",
						className: "bg-[#0056D2] hover:bg-[#0056D2] text-white border-blue-600 text-xs font-bold gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: `w-3.5 h-3.5 ${loading ? "animate-spin" : ""}` }), " Refresh Inventory"]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
					className: `rounded-3xl border-2 shadow-sm overflow-hidden ${useStore ? "border-emerald-300 bg-emerald-50" : "border-slate-300 bg-slate-50"}`,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "p-5 flex flex-col md:flex-row md:items-center justify-between gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-4 items-start",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: `h-14 w-14 rounded-2xl grid place-items-center shrink-0 ${useStore ? "bg-emerald-600 text-white" : "bg-slate-400 text-white"}`,
								children: useStore ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Store, { className: "h-7 w-7" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ban, { className: "h-7 w-7" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "font-black text-slate-900 text- flex items-center gap-2",
									children: ["Use Store for Drugs ", useStore ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										className: "bg-emerald-600 text-white text- font-black",
										children: "ON - STORE IN USE"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										className: "bg-slate-500 text-white text- font-black",
										children: "OFF - STORE NOT IN USE"
									})]
								}),
								useStoreLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-slate-500 font-bold mt-1",
									children: "Loading setting..."
								}) : useStore ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-emerald-800 font-bold mt-1",
									children: "Pharmacy vetting WILL check store, deduct stock and record stock movement. If drug is not in store, vetting will warn about stock."
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-slate-700 font-bold mt-1",
									children: "Pharmacy vetting will NOT check store, will NOT deduct stock and will NOT record stock movement. Drugs are vetted and dispensed without using store. This is optional."
								}),
								!isAdmin ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text- text-slate-500 mt-1 font-bold",
									children: "Only hospital admin can change this. Ask admin to turn it ON / OFF."
								}) : null
							] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col items-stretch md:items-end gap-2 shrink-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: toggleUseStore,
								disabled: !isAdmin || togglingStore || useStoreLoading,
								className: `flex items-center justify-between w- h-11 rounded-full p-1.5 font-black text-xs transition ${useStore ? "bg-emerald-600 text-white" : "bg-slate-300 text-slate-700"} ${!isAdmin ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}`,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `px-3 ${useStore ? "text-white" : "text-slate-600"}`,
										children: useStore ? "ON" : "OFF"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `h-8 w-14 rounded-full bg-white grid place-items-center shadow ${useStore ? "justify-self-end" : ""}`,
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Power, { className: `h-4 w-4 ${useStore ? "text-emerald-600" : "text-slate-500"}` })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `px-2 text- ${useStore ? "text-emerald-100" : "text-slate-600"}`,
										children: togglingStore ? "Saving..." : useStore ? "Tap to turn OFF" : "Tap to turn ON"
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text- text-slate-500 font-bold text-center",
								children: ["Current: ", useStore ? "Store is ON" : "Store is OFF"]
							})]
						})]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "Medicines on File",
							value: String(drugs.length),
							icon: Boxes,
							color: "text-[#0056D2]",
							bg: "bg-blue-50 border-blue-100"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "Stock Value (Cost Price)",
							value: naira(stockValueCost),
							icon: PackageCheck,
							color: "text-blue-700",
							bg: "bg-blue-50 border-blue-200"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "Stock Value (Selling Price)",
							value: naira(stockValueSale),
							icon: TrendingUp,
							color: "text-[#0056D2]",
							bg: "bg-blue-50 border-blue-100"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "Need Restocking",
							value: String(lowStock.length),
							icon: ShieldAlert,
							tone: lowStock.length ? "warn" : void 0,
							color: "text-amber-700",
							bg: "bg-amber-50 border-amber-200"
						})
					]
				}),
				(lowStock.length > 0 || expiring.length > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
					className: "rounded-2xl border-amber-200 bg-amber-50/60 shadow-sm",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "flex gap-3 p-5 text-xs text-amber-900",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "h-5 w-5 shrink-0 text-amber-600 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1",
							children: [lowStock.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-extrabold",
									children: [lowStock.length, " medicine(s) at or below reorder level:"]
								}),
								" ",
								lowStock.slice(0, 6).map((d) => d.name).join(", ")
							] }), expiring.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-extrabold",
									children: [expiring.length, " batch(es) expiring within 90 days:"]
								}),
								" ",
								expiring.slice(0, 6).map((d) => `${d.name}${d.batch_number ? ` (${d.batch_number})` : ""}`).join(", ")
							] })]
						})]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tabs, {
					defaultValue: "stock",
					className: "space-y-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsList, {
							className: "bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm flex gap-1 h-auto",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
								value: "stock",
								className: "rounded-xl text-xs font-bold data-[state=active]:bg-[#0056D2] data-[state=active]:text-white",
								children: "Medicines & Stock"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
								value: "movements",
								className: "rounded-xl text-xs font-bold data-[state=active]:bg-[#0056D2] data-[state=active]:text-white",
								children: "Stock Movement Audit Log"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
							value: "stock",
							className: "space-y-6 pt-2",
							children: [
								isAdmin ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
									className: "rounded-2xl border-slate-200 shadow-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
										className: "border-b border-slate-100 pb-3",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
											className: "text-sm font-extrabold text-slate-900 flex items-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4 text-[#0056D2]" }), " Add New Medicine to Formulary"]
										})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
										className: "p-6",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "grid gap-4 md:grid-cols-4 text-xs",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "md:col-span-2 space-y-1.5",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
														className: "font-bold",
														children: "Medicine Name *"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
														placeholder: "e.g. Paracetamol",
														value: form.name,
														onChange: (e) => setForm({
															...form,
															name: e.target.value
														}),
														className: "bg-slate-50"
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "space-y-1.5",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
														className: "font-bold",
														children: "Code / NAFDAC No."
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
														placeholder: "e.g. A4-1234",
														value: form.code,
														onChange: (e) => setForm({
															...form,
															code: e.target.value
														}),
														className: "bg-slate-50 font-mono"
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "space-y-1.5",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
														className: "font-bold",
														children: "Form"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
														placeholder: "Tablet, Syrup, Injection...",
														value: form.form,
														onChange: (e) => setForm({
															...form,
															form: e.target.value
														}),
														className: "bg-slate-50"
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "space-y-1.5",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
														className: "font-bold",
														children: "Strength"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
														placeholder: "500mg, 50ml...",
														value: form.strength,
														onChange: (e) => setForm({
															...form,
															strength: e.target.value
														}),
														className: "bg-slate-50 font-mono"
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "space-y-1.5",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
														className: "font-bold",
														children: "Pack Unit"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
														placeholder: "Tablet, Bottle, Vial...",
														value: form.pack_unit,
														onChange: (e) => setForm({
															...form,
															pack_unit: e.target.value
														}),
														className: "bg-slate-50"
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "space-y-1.5",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
														className: "font-bold",
														children: "Selling Price (₦)"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
														inputMode: "decimal",
														placeholder: "0.00",
														value: form.price,
														onChange: (e) => setForm({
															...form,
															price: e.target.value
														}),
														className: "bg-slate-50 font-mono"
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "space-y-1.5",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
														className: "font-bold",
														children: "Cost Price (₦)"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
														inputMode: "decimal",
														placeholder: "0.00",
														value: form.cost,
														onChange: (e) => setForm({
															...form,
															cost: e.target.value
														}),
														className: "bg-slate-50 font-mono"
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "space-y-1.5",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
														className: "font-bold",
														children: "Reorder Level"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
														type: "number",
														placeholder: "10",
														value: form.reorder,
														onChange: (e) => setForm({
															...form,
															reorder: e.target.value
														}),
														className: "bg-slate-50 font-mono"
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "space-y-1.5",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
														className: "font-bold",
														children: "Batch Number"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
														placeholder: "BATCH-001",
														value: form.batch,
														onChange: (e) => setForm({
															...form,
															batch: e.target.value
														}),
														className: "bg-slate-50 font-mono"
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "space-y-1.5",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
														className: "font-bold",
														children: "Expiry Date"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
														type: "date",
														value: form.expiry,
														onChange: (e) => setForm({
															...form,
															expiry: e.target.value
														}),
														className: "bg-slate-50 font-mono"
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "md:col-span-2 space-y-1.5",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CodeLookupField, {
														label: "Official Medicine Code (Optional)",
														kind: "medication",
														value: who,
														onPick: setWho
													})
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "md:col-span-2 flex items-end",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
														onClick: addDrug,
														disabled: busy,
														className: "w-full bg-[#0056D2] hover:bg-[#0056D2] text-white font-bold h-10 rounded-xl shadow-md",
														children: "Add Medicine to Inventory"
													})
												})
											]
										})
									})]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
									className: "rounded-2xl border-slate-200 shadow-sm bg-slate-50",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
										className: "flex items-center gap-3 p-4 text-xs text-slate-600",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "h-4 w-4 text-[#0056D2]" }), " Only hospital administrators can add medicines or change prices. You can record incoming and outgoing stock movements below."]
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "relative flex-1 max-w-md",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3 top-3 h-4 w-4 text-slate-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											placeholder: "Search medicines by name, code, strength, or batch...",
											value: q,
											onChange: (e) => setQ(e.target.value),
											className: "pl-9 text-xs bg-white"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										className: useStore ? "bg-emerald-600 text-white" : "bg-slate-500 text-white",
										children: useStore ? "Store ON - Vetting uses store" : "Store OFF - Vetting does NOT use store"
									})]
								}),
								filtered.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
									className: "rounded-2xl border-slate-200 shadow-sm",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
										className: "p-12 text-center text-xs text-slate-400",
										children: "No medicines found in inventory."
									})
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "space-y-3",
									children: filtered.map((d) => {
										const edit = editing[d.id];
										const mv = movement[d.id] ?? {
											qty: "",
											reason: "",
											ref: ""
										};
										const isLow = d.stock_on_hand <= d.reorder_level;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
											className: `rounded-2xl border transition shadow-sm bg-white ${isLow ? "border-amber-300 bg-amber-50/20" : "border-slate-200"}`,
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
												className: "space-y-4 p-5 text-xs",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex flex-wrap items-start justify-between gap-3",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "space-y-1",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
																className: "font-extrabold text-slate-900 text-sm flex items-center gap-2",
																children: [
																	d.name,
																	" ",
																	d.strength ?? "",
																	" ",
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																		className: "font-normal text-slate-500",
																		children: d.form ?? ""
																	}),
																	!d.is_active ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
																		variant: "outline",
																		className: "text- bg-slate-100 text-slate-600",
																		children: "Inactive"
																	}) : null,
																	isLow ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
																		className: "text- bg-amber-100 text-amber-800 border-amber-200 font-bold",
																		children: "Low Stock"
																	}) : null
																]
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																className: "text- text-slate-500 font-mono",
																children: [
																	d.code,
																	d.batch_number ? `Batch: ${d.batch_number}` : null,
																	d.expiry_date ? `Expires: ${new Date(d.expiry_date).toLocaleDateString()}` : null
																].filter(Boolean).join(" · ") || "—"
															})]
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "text-right",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
																className: "text-xl font-black text-slate-900",
																children: [
																	d.stock_on_hand,
																	" ",
																	/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																		className: "text-xs font-bold text-slate-500",
																		children: [d.pack_unit, "(s)"]
																	})
																]
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
																className: "text- text-slate-500",
																children: [
																	"Selling: ",
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																		className: "font-bold text-slate-800",
																		children: naira(d.unit_price_kobo)
																	}),
																	" · Cost: ",
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																		className: "font-bold text-slate-800",
																		children: naira(d.cost_price_kobo)
																	})
																]
															})]
														})]
													}),
													isAdmin ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex flex-wrap items-center gap-2 rounded-xl bg-slate-50 p-3 border border-slate-200",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
																className: "w-32 bg-white font-mono",
																inputMode: "decimal",
																placeholder: `Price ₦${(d.unit_price_kobo / 100).toFixed(2)}`,
																value: edit?.price ?? "",
																onChange: (e) => setEditing({
																	...editing,
																	[d.id]: {
																		price: e.target.value,
																		cost: edit?.cost ?? ""
																	}
																})
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
																className: "w-32 bg-white font-mono",
																inputMode: "decimal",
																placeholder: `Cost ₦${(d.cost_price_kobo / 100).toFixed(2)}`,
																value: edit?.cost ?? "",
																onChange: (e) => setEditing({
																	...editing,
																	[d.id]: {
																		price: edit?.price ?? "",
																		cost: e.target.value
																	}
																})
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
																size: "sm",
																variant: "outline",
																className: "rounded-xl border-slate-200 font-bold h-9",
																disabled: !edit,
																onClick: () => savePrices(d),
																children: "Save Price"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
																size: "sm",
																variant: "ghost",
																className: "rounded-xl font-bold text-slate-600 h-9 ml-auto",
																onClick: () => toggleActive(d),
																children: d.is_active ? "Deactivate" : "Reactivate"
															})
														]
													}) : null,
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex flex-wrap items-center gap-2 pt-1",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
																className: "w-24 bg-slate-50 font-mono",
																type: "number",
																placeholder: "Qty",
																value: mv.qty,
																onChange: (e) => setMovement({
																	...movement,
																	[d.id]: {
																		...mv,
																		qty: e.target.value
																	}
																})
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
																className: "h-9 rounded-xl border border-slate-200 bg-slate-50 px-3 font-bold",
																value: mv.reason,
																onChange: (e) => setMovement({
																	...movement,
																	[d.id]: {
																		...mv,
																		reason: e.target.value
																	}
																}),
																children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
																	value: "",
																	children: "Reason…"
																}), [...REASONS_IN, ...REASONS_OUT].filter((r, i, a) => a.indexOf(r) === i).map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
																	value: r,
																	children: r.replace(/_/g, " ")
																}, r))]
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
																className: "w-44 bg-slate-50",
																placeholder: "Supplier / Patient Ref",
																value: mv.ref,
																onChange: (e) => setMovement({
																	...movement,
																	[d.id]: {
																		...mv,
																		ref: e.target.value
																	}
																})
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
																size: "sm",
																variant: "outline",
																className: "rounded-xl border-slate-200 font-bold h-9 ml-auto",
																onClick: () => record(d, "in"),
																children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowDownToLine, { className: "h-3.5 w-3.5 mr-1 text-[#0056D2]" }), " Stock In"]
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
																size: "sm",
																variant: "outline",
																className: "rounded-xl border-slate-200 font-bold h-9",
																onClick: () => record(d, "out"),
																children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpFromLine, { className: "h-3.5 w-3.5 mr-1 text-amber-700" }), " Stock Out"]
															})
														]
													})
												]
											})
										}, d.id);
									})
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
							value: "movements",
							className: "pt-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
								className: "rounded-2xl border-slate-200 shadow-sm bg-white",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
									className: "border-b border-slate-100 pb-3",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
										className: "text-sm font-extrabold text-slate-900 flex items-center gap-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Boxes, { className: "h-4 w-4 text-[#0056D2]" }),
											" Last 200 Stock Movements Audit Trail ",
											useStore ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
												className: "bg-emerald-600 text-white text-",
												children: "Store ON"
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
												className: "bg-slate-500 text-white text-",
												children: "Store OFF - Pharmacy vetting NOT recording here"
											})
										]
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
									className: "overflow-x-auto p-0",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
										className: "w-full min-w- text-xs",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
											className: "bg-slate-50 text- uppercase tracking-wider font-extrabold text-slate-500 border-b border-slate-100",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
													className: "px-4 py-3 text-left",
													children: "Date"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
													className: "px-4 py-3 text-left",
													children: "Medicine"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
													className: "px-4 py-3 text-left",
													children: "Direction"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
													className: "px-4 py-3 text-right",
													children: "Quantity"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
													className: "px-4 py-3 text-right",
													children: "Total Value"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
													className: "px-4 py-3 text-left",
													children: "Reason"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
													className: "px-4 py-3 text-left",
													children: "Reference"
												})
											] })
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
											className: "divide-y divide-slate-100",
											children: moves.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
												colSpan: 7,
												className: "px-4 py-12 text-center text-slate-400",
												children: "No stock movements recorded yet."
											}) }) : moves.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
												className: "hover:bg-slate-50/50",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
														className: "px-4 py-3 text-slate-500 font-mono",
														children: new Date(m.created_at).toLocaleString()
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
														className: "px-4 py-3 font-bold text-slate-900",
														children: drugName(m.drug_id)
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
														className: "px-4 py-3",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
															variant: m.direction === "in" ? "secondary" : "outline",
															className: m.direction === "in" ? "bg-blue-50 text-[#0056D2] font-bold" : "bg-slate-100 text-slate-700 font-bold",
															children: m.direction === "in" ? "Incoming" : "Outgoing"
														})
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
														className: "px-4 py-3 text-right font-mono font-bold text-slate-900",
														children: m.quantity
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
														className: "px-4 py-3 text-right font-mono font-bold text-slate-900",
														children: naira(m.quantity * m.unit_value_kobo)
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
														className: "px-4 py-3 capitalize text-slate-600",
														children: m.reason.replace(/_/g, " ")
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
														className: "px-4 py-3 text-slate-500 font-mono",
														children: m.reference ?? "—"
													})
												]
											}, m.id))
										})]
									})
								})]
							})
						})
					]
				})
			]
		})
	});
}
function Stat({ label, value, tone, icon: Icon, color, bg }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
		className: `rounded-2xl border shadow-sm bg-white ${tone === "warn" ? "border-amber-300 bg-amber-50/20" : "border-slate-200"}`,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
			className: "p-5 flex items-center justify-between",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-bold text-slate-500 uppercase tracking-wide",
				children: label
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-2xl font-black text-slate-900",
				children: value
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: `grid h-12 w-12 place-items-center rounded-2xl border ${bg}`,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: `h-6 w-6 ${color}` })
			})]
		})
	});
}
//#endregion
export { HospitalInventory as component, getUseStoreForDrugs };
