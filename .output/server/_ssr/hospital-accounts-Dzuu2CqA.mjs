import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-OIWeQEun.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { S as Trash2, Xn as Calculator, b as TriangleAlert, s as Wallet, x as TrendingUp, yn as Download } from "../_libs/lucide-react.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { t as csvSafe } from "./csv-safe-BwgVT80r.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-C-lmQ_lA.mjs";
import { a as useHospital } from "./use-hospital-BZOZAwVE.mjs";
import { i as TabsTrigger, n as TabsContent, r as TabsList, t as Tabs } from "./tabs-17BonmaC.mjs";
import { t as StaffSessionBanner } from "./StaffSessionBanner-DieqB3ZQ.mjs";
import { t as HospitalPortalShell } from "./portal-shell-DjLgO9yC.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-accounts-Dzuu2CqA.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var naira$1 = (k) => `₦${(k / 100).toLocaleString("en-NG", {
	minimumFractionDigits: 2,
	maximumFractionDigits: 2
})}`;
var CATS = [
	["salaries", "Salaries"],
	["equipment", "Equipment"],
	["utilities", "Utilities"],
	["vendor_invoice", "Vendor invoice"],
	["drug_restock", "Drug restocking"],
	["maintenance", "Maintenance"],
	["other", "Other"]
];
var DEPTS = [
	"Administration",
	"Reception",
	"Nursing",
	"Doctors",
	"Laboratory",
	"Radiology",
	"Pharmacy",
	"Theatre",
	"Wards",
	"Other"
];
function bucket(d, by) {
	if (by === "day") return d.toISOString().slice(0, 10);
	if (by === "month") return d.toISOString().slice(0, 7);
	const x = new Date(d);
	x.setDate(x.getDate() - (x.getDay() + 6) % 7);
	return `Week of ${x.toISOString().slice(0, 10)}`;
}
/** Expenses, income split, profit & loss and HMO receivables for the accounts desk. */
function FinanceBooks({ hospitalId, from, to, invoices, items }) {
	const [expenses, setExpenses] = (0, import_react.useState)([]);
	const [recv, setRecv] = (0, import_react.useState)([]);
	const [hmoEnc, setHmoEnc] = (0, import_react.useState)(/* @__PURE__ */ new Set());
	const [by, setBy] = (0, import_react.useState)("week");
	const [e, setE] = (0, import_react.useState)({
		category: "salaries",
		department: "Administration",
		description: "",
		amount: "",
		date: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
		vendor: ""
	});
	const [r, setR] = (0, import_react.useState)({
		hmo: "",
		period: "",
		amount: ""
	});
	const load = (0, import_react.useCallback)(async () => {
		const [{ data: ex }, { data: rv }] = await Promise.all([supabase.from("hospital_expenses").select("id, category, department, description, amount_kobo, spent_on, vendor").eq("hospital_id", hospitalId).gte("spent_on", from).lte("spent_on", to).order("spent_on", { ascending: false }), supabase.from("hospital_hmo_receivables").select("id, hmo_name, period_label, amount_kobo, amount_settled_kobo, status, notes").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(200)]);
		setExpenses(ex ?? []);
		setRecv(rv ?? []);
	}, [
		hospitalId,
		from,
		to
	]);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	(0, import_react.useEffect)(() => {
		const ids = [...new Set(invoices.map((i) => i.encounter_id))];
		if (!ids.length) {
			setHmoEnc(/* @__PURE__ */ new Set());
			return;
		}
		supabase.from("hospital_encounters").select("id, patient:hospital_patients(payer_type)").in("id", ids.slice(0, 500)).then(({ data }) => setHmoEnc(new Set((data ?? []).filter((x) => x.patient?.payer_type === "hmo").map((x) => x.id))));
	}, [invoices]);
	const split = (0, import_react.useMemo)(() => {
		const specByInv = /* @__PURE__ */ new Map();
		const totByInv = /* @__PURE__ */ new Map();
		for (const it of items) {
			const v = it.quantity * it.unit_price_kobo;
			totByInv.set(it.invoice_id, (totByInv.get(it.invoice_id) ?? 0) + v);
			if (it.category === "specialist" || it.category === "extra") specByInv.set(it.invoice_id, (specByInv.get(it.invoice_id) ?? 0) + v);
		}
		const rows = /* @__PURE__ */ new Map();
		for (const inv of invoices) {
			if (inv.amount_paid_kobo <= 0) continue;
			const key = bucket(new Date(inv.paid_at ?? inv.created_at), by);
			const row = rows.get(key) ?? {
				priv: 0,
				hmo: 0,
				spec: 0
			};
			const tot = totByInv.get(inv.id) || inv.total_kobo || 1;
			const spec = Math.round(inv.amount_paid_kobo * ((specByInv.get(inv.id) ?? 0) / tot));
			row.spec += spec;
			if (hmoEnc.has(inv.encounter_id)) row.hmo += inv.amount_paid_kobo - spec;
			else row.priv += inv.amount_paid_kobo - spec;
			rows.set(key, row);
		}
		return [...rows.entries()].sort((a, b) => b[0].localeCompare(a[0]));
	}, [
		invoices,
		items,
		hmoEnc,
		by
	]);
	const revenue = invoices.reduce((s, i) => s + i.amount_paid_kobo, 0);
	const spent = expenses.reduce((s, x) => s + x.amount_kobo, 0);
	const net = revenue - spent;
	const margin = revenue ? net / revenue * 100 : 0;
	const uncollected = invoices.reduce((s, i) => s + Math.max(0, i.total_kobo - i.amount_paid_kobo), 0);
	const hmoPending = recv.reduce((s, x) => s + Math.max(0, x.amount_kobo - x.amount_settled_kobo), 0);
	const hmoSettled = recv.reduce((s, x) => s + x.amount_settled_kobo, 0);
	const byCat = CATS.map(([k, l]) => [l, expenses.filter((x) => x.category === k).reduce((s, x) => s + x.amount_kobo, 0)]).filter(([, v]) => v > 0);
	async function addExpense() {
		const amt = Math.round(Number(e.amount) * 100);
		if (!e.description.trim() || !(amt > 0)) return toast.error("Add a description and amount");
		const { error } = await supabase.from("hospital_expenses").insert({
			hospital_id: hospitalId,
			category: e.category,
			department: e.department,
			description: e.description.trim(),
			amount_kobo: amt,
			spent_on: e.date,
			vendor: e.vendor.trim() || null
		});
		if (error) return toast.error(error.message);
		setE({
			...e,
			description: "",
			amount: "",
			vendor: ""
		});
		toast.success("Expense recorded");
		load();
	}
	async function delExpense(id) {
		const { error } = await supabase.from("hospital_expenses").delete().eq("id", id);
		if (error) return toast.error(error.message);
		load();
	}
	async function addRecv() {
		const amt = Math.round(Number(r.amount) * 100);
		if (!r.hmo.trim() || !r.period.trim() || !(amt > 0)) return toast.error("Add HMO, period and amount");
		const { error } = await supabase.from("hospital_hmo_receivables").insert({
			hospital_id: hospitalId,
			hmo_name: r.hmo.trim(),
			period_label: r.period.trim(),
			amount_kobo: amt
		});
		if (error) return toast.error(error.message);
		setR({
			hmo: "",
			period: "",
			amount: ""
		});
		load();
	}
	async function settle(x) {
		const v = prompt(`Amount received from ${x.hmo_name} (₦)`, String((x.amount_kobo - x.amount_settled_kobo) / 100));
		if (v === null) return;
		const add = Math.round(Number(v) * 100);
		if (!(add > 0)) return;
		const paid = Math.min(x.amount_kobo, x.amount_settled_kobo + add);
		const done = paid >= x.amount_kobo;
		const { error } = await supabase.from("hospital_hmo_receivables").update({
			amount_settled_kobo: paid,
			status: done ? "settled" : "part_settled",
			settled_at: done ? (/* @__PURE__ */ new Date()).toISOString() : null
		}).eq("id", x.id);
		if (error) return toast.error(error.message);
		load();
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-2 lg:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						label: "Gross revenue (collected)",
						value: naira$1(revenue)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						label: "Expenses",
						value: naira$1(spent)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						label: net >= 0 ? "Net profit" : "Net loss",
						value: `${naira$1(Math.abs(net))} · ${margin.toFixed(1)}%`,
						tone: net >= 0 ? "good" : "bad"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						label: "Uncollected patient balances",
						value: naira$1(uncollected),
						tone: uncollected > 0 ? "bad" : void 0
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
				className: "flex flex-row items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Income split"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex gap-1",
					children: [
						"day",
						"week",
						"month"
					].map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: by === k ? "default" : "outline",
						onClick: () => setBy(k),
						children: k === "day" ? "Daily" : k === "week" ? "Weekly" : "Monthly"
					}, k))
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
				className: "overflow-x-auto p-0",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
						className: "bg-muted/50 text-left text-xs",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-4 py-2",
								children: "Period"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-4 py-2",
								children: "Private"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-4 py-2",
								children: "HMO co-pay"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-4 py-2",
								children: "Specialist & ANC"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-4 py-2",
								children: "Total"
							})
						] })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: split.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						colSpan: 5,
						className: "px-4 py-6 text-center text-muted-foreground",
						children: "No payments in this period."
					}) }) : split.map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-t",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-4 py-2",
								children: k
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-4 py-2",
								children: naira$1(v.priv)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-4 py-2",
								children: naira$1(v.hmo)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-4 py-2",
								children: naira$1(v.spec)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-4 py-2 font-medium",
								children: naira$1(v.priv + v.hmo + v.spec)
							})
						]
					}, k)) })]
				})
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-base",
				children: "Expenses"
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								"aria-label": "Expense type",
								className: "h-9 rounded-md border bg-background px-2 text-sm",
								value: e.category,
								onChange: (x) => setE({
									...e,
									category: x.target.value
								}),
								children: CATS.map(([k, l]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: k,
									children: l
								}, k))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								"aria-label": "Department",
								className: "h-9 rounded-md border bg-background px-2 text-sm",
								value: e.department,
								onChange: (x) => setE({
									...e,
									department: x.target.value
								}),
								children: DEPTS.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: d }, d))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								className: "w-56",
								placeholder: "Description",
								value: e.description,
								onChange: (x) => setE({
									...e,
									description: x.target.value
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								className: "w-36",
								placeholder: "Vendor (optional)",
								value: e.vendor,
								onChange: (x) => setE({
									...e,
									vendor: x.target.value
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								className: "w-28",
								inputMode: "decimal",
								placeholder: "Amount ₦",
								value: e.amount,
								onChange: (x) => setE({
									...e,
									amount: x.target.value
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								className: "w-40",
								type: "date",
								value: e.date,
								onChange: (x) => setE({
									...e,
									date: x.target.value
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								onClick: () => void addExpense(),
								children: "Record expense"
							})
						]
					}),
					byCat.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: byCat.map(([l, v]) => `${l}: ${naira$1(v)}`).join(" · ")
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "divide-y text-sm",
						children: expenses.map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex items-center justify-between gap-2 py-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								x.spent_on,
								" · ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "capitalize",
									children: x.category.replace(/_/g, " ")
								}),
								" · ",
								x.department ?? "—",
								" · ",
								x.description,
								x.vendor ? ` (${x.vendor})` : ""
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "flex items-center gap-2 font-medium",
								children: [naira$1(x.amount_kobo), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "icon",
									variant: "ghost",
									className: "h-6 w-6",
									"aria-label": "Delete expense",
									onClick: () => void delExpense(x.id),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-3 w-3" })
								})]
							})]
						}, x.id))
					})
				]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
				className: "text-base",
				children: [
					"HMO receivables — pending ",
					naira$1(hmoPending),
					" · settled ",
					naira$1(hmoSettled)
				]
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							className: "w-48",
							placeholder: "HMO name",
							value: r.hmo,
							onChange: (x) => setR({
								...r,
								hmo: x.target.value
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							className: "w-40",
							placeholder: "Period, e.g. Sept 2026",
							value: r.period,
							onChange: (x) => setR({
								...r,
								period: x.target.value
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							className: "w-32",
							inputMode: "decimal",
							placeholder: "Claim ₦",
							value: r.amount,
							onChange: (x) => setR({
								...r,
								amount: x.target.value
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							onClick: () => void addRecv(),
							children: "Add claim"
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "divide-y text-sm",
					children: recv.map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex flex-wrap items-center justify-between gap-2 py-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							x.hmo_name,
							" · ",
							x.period_label,
							" · ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: x.status === "settled" ? "text-primary" : "text-destructive",
								children: x.status.replace("_", " ")
							})
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "flex items-center gap-2",
							children: [
								naira$1(x.amount_settled_kobo),
								" / ",
								naira$1(x.amount_kobo),
								x.status !== "settled" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "outline",
									onClick: () => void settle(x),
									children: "Record payment"
								}) : null
							]
						})]
					}, x.id))
				})]
			})] })
		]
	});
}
function Kpi({ label, value, tone }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
		className: "p-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs text-muted-foreground",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: `mt-1 text-lg font-bold ${tone === "good" ? "text-primary" : tone === "bad" ? "text-destructive" : ""}`,
			children: value
		})]
	}) });
}
var naira = (kobo) => `₦${(kobo / 100).toLocaleString("en-NG", {
	minimumFractionDigits: 2,
	maximumFractionDigits: 2
})}`;
function isoDaysAgo(days) {
	const d = /* @__PURE__ */ new Date();
	d.setDate(d.getDate() - days);
	return d.toISOString().slice(0, 10);
}
function HospitalAccounts() {
	const ctx = useHospital();
	const hospitalId = ctx.hospital?.id ?? null;
	const [from, setFrom] = (0, import_react.useState)(isoDaysAgo(30));
	const [to, setTo] = (0, import_react.useState)((/* @__PURE__ */ new Date()).toISOString().slice(0, 10));
	const [invoices, setInvoices] = (0, import_react.useState)([]);
	const [items, setItems] = (0, import_react.useState)([]);
	const [drugs, setDrugs] = (0, import_react.useState)([]);
	const [moves, setMoves] = (0, import_react.useState)([]);
	const load = (0, import_react.useCallback)(async () => {
		if (!hospitalId) return;
		const start = (/* @__PURE__ */ new Date(`${from}T00:00:00`)).toISOString();
		const end = (/* @__PURE__ */ new Date(`${to}T23:59:59`)).toISOString();
		const [{ data: inv }, { data: dr }, { data: mv }] = await Promise.all([
			supabase.from("hospital_invoices").select("id, invoice_number, encounter_id, total_kobo, amount_paid_kobo, status, payment_method, paid_online, paid_at, created_at, payer_email").eq("hospital_id", hospitalId).gte("created_at", start).lte("created_at", end).order("created_at", { ascending: false }).limit(500),
			supabase.from("hospital_drugs").select("id, name, unit_price_kobo, cost_price_kobo, stock_on_hand, reorder_level, expiry_date").eq("hospital_id", hospitalId).order("name"),
			supabase.from("hospital_stock_movements").select("id, drug_id, direction, quantity, unit_value_kobo, reason, reference, created_at").eq("hospital_id", hospitalId).gte("created_at", start).lte("created_at", end).order("created_at", { ascending: false }).limit(1e3)
		]);
		const invRows = inv ?? [];
		setInvoices(invRows);
		setDrugs(dr ?? []);
		setMoves(mv ?? []);
		const ids = invRows.map((i) => i.id);
		if (ids.length === 0) {
			setItems([]);
			return;
		}
		const { data: it } = await supabase.from("hospital_invoice_items").select("id, invoice_id, category, description, quantity, unit_price_kobo").in("invoice_id", ids);
		setItems(it ?? []);
	}, [
		hospitalId,
		from,
		to
	]);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	const totals = (0, import_react.useMemo)(() => {
		const billed = invoices.reduce((s, i) => s + i.total_kobo, 0);
		const collected = invoices.reduce((s, i) => s + i.amount_paid_kobo, 0);
		const online = invoices.filter((i) => i.paid_online).reduce((s, i) => s + i.amount_paid_kobo, 0);
		return {
			billed,
			collected,
			online,
			cash: collected - online,
			outstanding: invoices.reduce((s, i) => s + Math.max(0, i.total_kobo - i.amount_paid_kobo), 0),
			purchases: moves.filter((m) => m.direction === "in").reduce((s, m) => s + m.quantity * m.unit_value_kobo, 0),
			issuedValue: moves.filter((m) => m.direction === "out").reduce((s, m) => s + m.quantity * m.unit_value_kobo, 0),
			wastage: moves.filter((m) => m.direction === "out" && [
				"damaged",
				"expired",
				"theft_loss"
			].includes(m.reason)).reduce((s, m) => s + m.quantity * m.unit_value_kobo, 0),
			stockCost: drugs.reduce((s, d) => s + d.stock_on_hand * d.cost_price_kobo, 0),
			stockSale: drugs.reduce((s, d) => s + d.stock_on_hand * d.unit_price_kobo, 0)
		};
	}, [
		invoices,
		moves,
		drugs
	]);
	const byCategory = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		for (const i of items) map.set(i.category, (map.get(i.category) ?? 0) + i.quantity * i.unit_price_kobo);
		return [...map.entries()].sort((a, b) => b[1] - a[1]);
	}, [items]);
	const unpaid = invoices.filter((i) => i.amount_paid_kobo < i.total_kobo);
	const lowStock = drugs.filter((d) => d.stock_on_hand <= d.reorder_level);
	const expiring = drugs.filter((d) => d.expiry_date && new Date(d.expiry_date).getTime() - Date.now() < 90 * 864e5);
	function exportCsv() {
		const csv = [[
			"Invoice",
			"Date",
			"Status",
			"Method",
			"Total (NGN)",
			"Paid (NGN)",
			"Balance (NGN)",
			"Payer"
		], ...invoices.map((i) => [
			i.invoice_number ?? i.id.slice(0, 8),
			new Date(i.created_at).toLocaleString(),
			i.status,
			i.paid_online ? "online" : i.payment_method ?? "cash",
			(i.total_kobo / 100).toFixed(2),
			(i.amount_paid_kobo / 100).toFixed(2),
			((i.total_kobo - i.amount_paid_kobo) / 100).toFixed(2),
			i.payer_email ?? ""
		])].map((r) => r.map((c) => csvSafe(c)).join(",")).join("\n");
		const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
		const a = document.createElement("a");
		a.href = url;
		a.download = `hospital-accounts-${from}-to-${to}.csv`;
		a.click();
		URL.revokeObjectURL(url);
	}
	const drugName = (id) => drugs.find((d) => d.id === id)?.name ?? "Item";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(HospitalPortalShell, {
		ctx,
		title: "Accounts & finance desk",
		description: "Money billed, money collected, what patients still owe, and how pharmacy stock affects the books — for any date range you choose.",
		allowed: [
			"accountant",
			"cashier",
			"billing_officer",
			"nhis_billing_officer"
		],
		module: "accounting_suite",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StaffSessionBanner, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-6 flex flex-wrap items-end gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						className: "text-xs text-muted-foreground",
						htmlFor: "acc-from",
						children: "From"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: "acc-from",
						type: "date",
						value: from,
						onChange: (e) => setFrom(e.target.value),
						className: "w-40"
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						className: "text-xs text-muted-foreground",
						htmlFor: "acc-to",
						children: "To"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: "acc-to",
						type: "date",
						value: to,
						onChange: (e) => setTo(e.target.value),
						className: "w-40"
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "outline",
						onClick: exportCsv,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "h-4 w-4" }), " Export bills (CSV)"]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-2 lg:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						icon: TrendingUp,
						label: "Billed in period",
						value: naira(totals.billed)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						icon: Wallet,
						label: "Collected",
						value: naira(totals.collected)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						icon: Calculator,
						label: "Outstanding",
						value: naira(totals.outstanding),
						tone: totals.outstanding > 0 ? "warn" : void 0
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						icon: Wallet,
						label: "Cash vs online",
						value: `${naira(totals.cash)} / ${naira(totals.online)}`
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						icon: Calculator,
						label: "Drug purchases (in)",
						value: naira(totals.purchases)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						icon: Calculator,
						label: "Drugs issued out",
						value: naira(totals.issuedValue)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						icon: TriangleAlert,
						label: "Wastage / losses",
						value: naira(totals.wastage),
						tone: totals.wastage > 0 ? "warn" : void 0
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						icon: Calculator,
						label: "Stock on hand (cost / sale)",
						value: `${naira(totals.stockCost)} / ${naira(totals.stockSale)}`
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tabs, {
				defaultValue: "pl",
				className: "mt-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsList, {
						className: "flex-wrap",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
								value: "pl",
								children: "Profit & loss"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
								value: "bills",
								children: "Bills"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
								value: "debtors",
								children: "Outstanding"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
								value: "income",
								children: "Income by service"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
								value: "pharmacy",
								children: "Pharmacy ledger"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "bills",
						className: "pt-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
							className: "pb-3",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
								className: "text-base",
								children: "All bills in this period"
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
							className: "overflow-x-auto p-0",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
								className: "w-full min-w-[42rem] text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
									className: "bg-secondary/40 text-[11px] uppercase tracking-widest text-muted-foreground",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "px-4 py-2 text-left",
											children: "Bill"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "px-4 py-2 text-left",
											children: "Date"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "px-4 py-2 text-left",
											children: "Status"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "px-4 py-2 text-left",
											children: "Method"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "px-4 py-2 text-right",
											children: "Total"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "px-4 py-2 text-right",
											children: "Paid"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "px-4 py-2 text-right",
											children: "Balance"
										})
									] })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: invoices.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									colSpan: 7,
									className: "px-4 py-8 text-center text-muted-foreground",
									children: "No bills in this period."
								}) }) : invoices.map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
									className: "border-t border-border/40",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-4 py-2 font-medium",
											children: i.invoice_number ?? i.id.slice(0, 8)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-4 py-2 text-muted-foreground",
											children: new Date(i.created_at).toLocaleDateString()
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-4 py-2",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
												variant: i.amount_paid_kobo >= i.total_kobo ? "secondary" : "outline",
												children: i.status
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-4 py-2 text-muted-foreground",
											children: i.paid_online ? "Online" : i.payment_method ?? "—"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-4 py-2 text-right",
											children: naira(i.total_kobo)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-4 py-2 text-right",
											children: naira(i.amount_paid_kobo)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-4 py-2 text-right font-semibold",
											children: naira(Math.max(0, i.total_kobo - i.amount_paid_kobo))
										})
									]
								}, i.id)) })]
							})
						})] })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "debtors",
						className: "pt-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
							className: "pb-3",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
								className: "text-base",
								children: [
									"Bills still owing (",
									unpaid.length,
									")"
								]
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
							className: "space-y-2",
							children: [unpaid.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground",
								children: "Everything billed in this period has been settled."
							}) : null, unpaid.map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center justify-between gap-2 rounded border p-3 text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-medium",
									children: i.invoice_number ?? i.id.slice(0, 8)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-muted-foreground",
									children: [
										new Date(i.created_at).toLocaleString(),
										" · ",
										i.payer_email ?? "no email on file"
									]
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "font-semibold",
									children: [naira(i.total_kobo - i.amount_paid_kobo), " owing"]
								})]
							}, i.id))]
						})] })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "income",
						className: "pt-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
							className: "pb-3",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
								className: "text-base",
								children: "Income by service line"
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
							className: "space-y-2",
							children: [byCategory.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground",
								children: "No billed items in this period."
							}) : null, byCategory.map(([cat, value]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between rounded border p-3 text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "capitalize",
									children: cat.replace(/_/g, " ")
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold",
									children: naira(value)
								})]
							}, cat))]
						})] })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
						value: "pharmacy",
						className: "space-y-4 pt-4",
						children: [(lowStock.length > 0 || expiring.length > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
							className: "border-destructive/40",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
								className: "flex gap-3 p-5 text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "h-5 w-5 shrink-0 text-destructive" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [lowStock.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-semibold",
										children: [lowStock.length, " medicine(s) need restocking:"]
									}),
									" ",
									lowStock.slice(0, 6).map((d) => d.name).join(", ")
								] }), expiring.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "font-semibold",
											children: [expiring.length, " expiring within 90 days:"]
										}),
										" ",
										expiring.slice(0, 6).map((d) => d.name).join(", ")
									]
								})] })]
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
							className: "pb-3",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
								className: "text-base",
								children: "Drug movements in this period"
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
							className: "overflow-x-auto p-0",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
								className: "w-full min-w-[38rem] text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
									className: "bg-secondary/40 text-[11px] uppercase tracking-widest text-muted-foreground",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "px-4 py-2 text-left",
											children: "Date"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "px-4 py-2 text-left",
											children: "Medicine"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "px-4 py-2 text-left",
											children: "Direction"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "px-4 py-2 text-right",
											children: "Qty"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "px-4 py-2 text-right",
											children: "Value"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "px-4 py-2 text-left",
											children: "Reason"
										})
									] })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: moves.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									colSpan: 6,
									className: "px-4 py-8 text-center text-muted-foreground",
									children: "No stock movements in this period."
								}) }) : moves.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
									className: "border-t border-border/40",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-4 py-2 text-muted-foreground",
											children: new Date(m.created_at).toLocaleDateString()
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-4 py-2 font-medium",
											children: drugName(m.drug_id)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-4 py-2",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
												variant: m.direction === "in" ? "secondary" : "outline",
												children: m.direction === "in" ? "Incoming" : "Outgoing"
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-4 py-2 text-right",
											children: m.quantity
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-4 py-2 text-right",
											children: naira(m.quantity * m.unit_value_kobo)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-4 py-2 capitalize text-muted-foreground",
											children: m.reason.replace(/_/g, " ")
										})
									]
								}, m.id)) })]
							})
						})] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "pl",
						className: "pt-4",
						children: hospitalId ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FinanceBooks, {
							hospitalId,
							from,
							to,
							invoices,
							items
						}) : null
					})
				]
			})
		]
	});
}
function Stat({ icon: Icon, label, value, tone }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
		className: tone === "warn" ? "border-destructive/40" : void 0,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
			className: "p-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "flex items-center gap-2 text-xs uppercase tracking-wide text-muted-foreground",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-3.5 w-3.5" }),
					" ",
					label
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-lg font-bold",
				children: value
			})]
		})
	});
}
//#endregion
export { HospitalAccounts as component };
