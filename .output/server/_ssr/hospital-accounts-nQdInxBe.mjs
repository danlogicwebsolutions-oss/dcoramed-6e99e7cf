import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { C as TrendingDown, H as ShieldCheck, J as Search, S as TrendingUp, Wn as CircleCheck, cr as Calculator, ct as Printer, f as Users, it as Receipt, kn as Download, nt as RefreshCw, pt as PiggyBank, s as Wallet, ut as Plus, w as Trash2, x as TriangleAlert } from "../_libs/lucide-react.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-C-lmQ_lA.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-Bu8jZdbJ.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, t as Dialog } from "./dialog-DIo89e4g.mjs";
import { i as TabsTrigger, n as TabsContent, r as TabsList, t as Tabs } from "./tabs-17BonmaC.mjs";
import { a as useHospital } from "./use-hospital-D5MGPrJt.mjs";
import { t as StaffSessionBanner } from "./StaffSessionBanner-DieqB3ZQ.mjs";
import { t as HospitalPortalShell } from "./portal-shell-CyNoSeEL.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-accounts-nQdInxBe.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function num(v) {
	const n = Number(v);
	return Number.isFinite(n) ? n : 0;
}
function naira(kobo) {
	return "N" + (num(kobo) / 100).toLocaleString("en-NG", {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2
	});
}
function nairaN(n) {
	return "N" + num(n).toLocaleString("en-NG", {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2
	});
}
function fmtDay(iso) {
	if (!iso) return "-";
	const d = new Date(iso);
	if (Number.isNaN(d.getTime())) return String(iso);
	return d.toLocaleDateString("en-NG", {
		day: "2-digit",
		month: "short",
		year: "numeric"
	});
}
function fmtTime(iso) {
	if (!iso) return "";
	try {
		return new Date(iso).toLocaleTimeString("en-NG", {
			hour: "2-digit",
			minute: "2-digit"
		});
	} catch {
		return "";
	}
}
function isoDaysAgo(days) {
	const d = /* @__PURE__ */ new Date();
	d.setDate(d.getDate() - days);
	return d.toISOString().slice(0, 10);
}
function csvSafe(v) {
	const s = String(v ?? "");
	if (/[",\n]/.test(s)) return "\"" + s.replace(/"/g, "\"\"") + "\"";
	return s;
}
function downloadCsv(filename, rows) {
	const csv = rows.map((r) => r.map((c) => csvSafe(c)).join(",")).join("\n");
	const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
	const a = document.createElement("a");
	a.href = url;
	a.download = filename;
	a.click();
	URL.revokeObjectURL(url);
}
var EXPENSE_CATEGORIES = [
	"Salary",
	"Rent",
	"Utilities",
	"Medical Supplies",
	"Drugs Purchase",
	"Equipment",
	"Maintenance",
	"Transport",
	"Food",
	"Cleaning",
	"Marketing",
	"Tax / Levy",
	"Other"
];
var PAY_METHODS = [
	"Cash",
	"Mobile",
	"Card",
	"Transfer",
	"Claim"
];
function HospitalAccounts() {
	const ctx = useHospital();
	const hospitalId = ctx.hospital?.id ?? null;
	const hospitalName = ctx.hospital?.name || "Hospital";
	const [from, setFrom] = (0, import_react.useState)(isoDaysAgo(30));
	const [to, setTo] = (0, import_react.useState)((/* @__PURE__ */ new Date()).toISOString().slice(0, 10));
	const [preset, setPreset] = (0, import_react.useState)("30");
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [invoices, setInvoices] = (0, import_react.useState)([]);
	const [items, setItems] = (0, import_react.useState)([]);
	const [drugs, setDrugs] = (0, import_react.useState)([]);
	const [moves, setMoves] = (0, import_react.useState)([]);
	const [expenses, setExpenses] = (0, import_react.useState)([]);
	const [claims, setClaims] = (0, import_react.useState)([]);
	const [approvals, setApprovals] = (0, import_react.useState)([]);
	const [payLogs, setPayLogs] = (0, import_react.useState)([]);
	const [search, setSearch] = (0, import_react.useState)("");
	const [statusFilter, setStatusFilter] = (0, import_react.useState)("all");
	const [methodFilter, setMethodFilter] = (0, import_react.useState)("all");
	const [payerFilter, setPayerFilter] = (0, import_react.useState)("all");
	const [payOpen, setPayOpen] = (0, import_react.useState)(false);
	const [payInvoice, setPayInvoice] = (0, import_react.useState)(null);
	const [payForm, setPayForm] = (0, import_react.useState)({
		amount: "",
		method: "Cash",
		note: ""
	});
	const [expenseOpen, setExpenseOpen] = (0, import_react.useState)(false);
	const [expenseForm, setExpenseForm] = (0, import_react.useState)({
		title: "",
		category: "Other",
		amount: "",
		vendor: "",
		method: "Cash",
		date: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
		note: ""
	});
	const [detail, setDetail] = (0, import_react.useState)(null);
	const [detailItems, setDetailItems] = (0, import_react.useState)([]);
	const applyPreset = (p) => {
		setPreset(p);
		const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
		if (p === "today") {
			setFrom(today);
			setTo(today);
		}
		if (p === "7") {
			setFrom(isoDaysAgo(6));
			setTo(today);
		}
		if (p === "30") {
			setFrom(isoDaysAgo(29));
			setTo(today);
		}
		if (p === "month") {
			const d = /* @__PURE__ */ new Date();
			setFrom(d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-01");
			setTo(today);
		}
	};
	const load = (0, import_react.useCallback)(async () => {
		if (!hospitalId) {
			setLoading(false);
			return;
		}
		setLoading(true);
		const start = (/* @__PURE__ */ new Date(from + "T00:00:00")).toISOString();
		const end = (/* @__PURE__ */ new Date(to + "T23:59:59")).toISOString();
		try {
			const invRes = await supabase.from("hospital_invoices").select("*").eq("hospital_id", hospitalId).gte("created_at", start).lte("created_at", end).order("created_at", { ascending: false }).limit(1e3);
			const invRows = invRes.error ? [] : invRes.data || [];
			if (invRes.error) console.warn("invoices warn:", invRes.error.message);
			const encIds = Array.from(new Set(invRows.map((r) => r.encounter_id).filter(Boolean)));
			let encById = {};
			let patById = {};
			if (encIds.length) {
				const encRes = await supabase.from("hospital_encounters").select("id, hospital_patient_id, diagnosis").in("id", encIds);
				if (!encRes.error && encRes.data) encRes.data.forEach((e) => {
					encById[e.id] = e;
				});
				const patIds = Array.from(new Set(Object.values(encById).map((e) => e.hospital_patient_id).filter(Boolean)));
				if (patIds.length) {
					const patRes = await supabase.from("hospital_patients").select("id, mrn, full_name, phone, payer_type, hmo_provider, hmo_name").in("id", patIds);
					if (!patRes.error && patRes.data) patRes.data.forEach((p) => {
						patById[p.id] = p;
					});
				}
			}
			const enriched = invRows.map((r) => {
				const enc = r.encounter_id ? encById[r.encounter_id] : null;
				const pat = enc ? patById[enc.hospital_patient_id] : null;
				const payerRaw = String(r.payer_type || pat?.payer_type || "").toLowerCase();
				const payer = payerRaw.includes("nhis") || payerRaw.includes("nhia") ? "NHIS" : payerRaw.includes("hmo") || payerRaw.includes("insurance") || payerRaw.includes("claim") ? "HMO" : "Private";
				return {
					...r,
					invoice_no: r.invoice_number || String(r.id || "").slice(0, 8),
					patient: pat ? pat.full_name : r.patient_name || r.customer_name || "Walk-in / General",
					patient_mrn: pat ? pat.mrn : r.patient_mrn || "",
					patient_phone: pat ? pat.phone : "",
					payer_label: payer,
					total: num(r.total_kobo) / 100 || num(r.total_ngn) || num(r.total) || 0,
					paid: num(r.amount_paid_kobo) / 100 || num(r.amount_paid) || 0,
					covered: num(r.nhis_covered_kobo) / 100 || 0,
					balance: Math.max(0, (num(r.total_kobo) / 100 || num(r.total_ngn) || 0) - (num(r.amount_paid_kobo) / 100 || num(r.amount_paid) || 0))
				};
			});
			setInvoices(enriched);
			const ids = invRows.map((i) => i.id);
			if (ids.length) {
				const itRes = await supabase.from("hospital_invoice_items").select("*").in("invoice_id", ids);
				if (!itRes.error) setItems(itRes.data || []);
			} else setItems([]);
			const drRes = await supabase.from("hospital_drugs").select("*").eq("hospital_id", hospitalId).order("name");
			if (!drRes.error) setDrugs(drRes.data || []);
			const mvRes = await supabase.from("hospital_stock_movements").select("*").eq("hospital_id", hospitalId).gte("created_at", start).lte("created_at", end).order("created_at", { ascending: false }).limit(2e3);
			if (!mvRes.error) setMoves(mvRes.data || []);
			const exRes = await supabase.from("hospital_expenses").select("*").eq("hospital_id", hospitalId).gte("expense_date", from).lte("expense_date", to).order("expense_date", { ascending: false }).limit(1e3);
			if (!exRes.error) setExpenses(exRes.data || []);
			else {
				if (String(exRes.error.message || "").includes("does not exist") || String(exRes.error.message || "").includes("could not find")) toast.error("Run hospital-accountant.sql once to create the expenses table.");
				setExpenses([]);
			}
			const clRes = await supabase.from("hmo_claims").select("*").order("created_at", { ascending: false }).limit(500);
			if (!clRes.error) setClaims(clRes.data || []);
			const apRes = await supabase.from("hmo_approval_requests").select("*").order("created_at", { ascending: false }).limit(500);
			if (!apRes.error) setApprovals(apRes.data || []);
			const plRes = await supabase.from("hospital_payments_log").select("*").eq("hospital_id", hospitalId).gte("created_at", start).lte("created_at", end).order("created_at", { ascending: false }).limit(500);
			if (!plRes.error) setPayLogs(plRes.data || []);
		} catch (e) {
			toast.error(e?.message || "Could not load accountant data.");
		} finally {
			setLoading(false);
		}
	}, [
		hospitalId,
		from,
		to
	]);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	const totals = (0, import_react.useMemo)(() => {
		const billed = invoices.reduce((s, i) => s + num(i.total), 0);
		const collected = invoices.reduce((s, i) => s + num(i.paid), 0);
		const outstanding = invoices.reduce((s, i) => s + num(i.balance), 0);
		const covered = invoices.reduce((s, i) => s + num(i.covered), 0);
		const online = invoices.filter((i) => i.paid_online).reduce((s, i) => s + num(i.paid), 0);
		const cash = invoices.filter((i) => !i.paid_online && String(i.payment_method || "").toLowerCase() === "cash").reduce((s, i) => s + num(i.paid), 0);
		const card = invoices.filter((i) => String(i.payment_method || "").toLowerCase() === "card").reduce((s, i) => s + num(i.paid), 0);
		const mobile = invoices.filter((i) => String(i.payment_method || "").toLowerCase() === "mobile").reduce((s, i) => s + num(i.paid), 0);
		const claimValue = invoices.filter((i) => String(i.status || "").toLowerCase() === "pending_vetting" || String(i.payment_method || "").toLowerCase() === "claim").reduce((s, i) => s + num(i.total), 0);
		const purchases = moves.filter((m) => m.direction === "in").reduce((s, m) => s + num(m.quantity) * (num(m.unit_value_kobo) / 100), 0);
		const issuedValue = moves.filter((m) => m.direction === "out").reduce((s, m) => s + num(m.quantity) * (num(m.unit_value_kobo) / 100), 0);
		const wastage = moves.filter((m) => m.direction === "out" && [
			"damaged",
			"expired",
			"theft_loss",
			"wastage",
			"expired"
		].includes(String(m.reason || ""))).reduce((s, m) => s + num(m.quantity) * (num(m.unit_value_kobo) / 100), 0);
		const stockCost = drugs.reduce((s, d) => s + num(d.stock_on_hand) * (num(d.cost_price_kobo) / 100), 0);
		const stockSale = drugs.reduce((s, d) => s + num(d.stock_on_hand) * (num(d.unit_price_kobo) / 100), 0);
		const expensesTotal = expenses.reduce((s, e) => s + num(e.amount_ngn ?? e.amount), 0);
		const cogs = issuedValue;
		return {
			billed,
			collected,
			outstanding,
			covered,
			online,
			cash,
			card,
			mobile,
			claimValue,
			purchases,
			issuedValue,
			wastage,
			stockCost,
			stockSale,
			expensesTotal,
			cogs,
			gross: billed - cogs - wastage,
			net: billed - cogs - wastage - expensesTotal,
			netCollected: collected - expensesTotal - purchases,
			claimsPending: claims.filter((c) => /vetting|pending/i.test(String(c.status || ""))).reduce((s, c) => s + num(c.amount_ngn), 0),
			claimsApproved: claims.filter((c) => /approved/i.test(String(c.status || ""))).reduce((s, c) => s + num(c.amount_ngn), 0)
		};
	}, [
		invoices,
		moves,
		drugs,
		expenses,
		claims
	]);
	const byCategory = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		for (const i of items) map.set(String(i.category || "Service"), (map.get(String(i.category || "Service")) || 0) + num(i.quantity) * (num(i.unit_price_kobo) / 100));
		return [...map.entries()].sort((a, b) => b[1] - a[1]);
	}, [items]);
	const byPayer = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		for (const i of invoices) {
			const k = i.payer_label || "Private";
			const cur = map.get(k) || {
				billed: 0,
				collected: 0,
				covered: 0,
				count: 0
			};
			cur.billed += num(i.total);
			cur.collected += num(i.paid);
			cur.covered += num(i.covered);
			cur.count += 1;
			map.set(k, cur);
		}
		return [...map.entries()];
	}, [invoices]);
	const byMethod = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		for (const i of invoices) {
			const k = i.paid_online ? "Online" : i.payment_method || "Cash";
			map.set(k, (map.get(k) || 0) + num(i.paid));
		}
		return [...map.entries()].sort((a, b) => b[1] - a[1]);
	}, [invoices]);
	const byExpenseCat = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		for (const e of expenses) map.set(String(e.category || "Other"), (map.get(String(e.category || "Other")) || 0) + num(e.amount_ngn ?? e.amount));
		return [...map.entries()].sort((a, b) => b[1] - a[1]);
	}, [expenses]);
	const daily = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		for (const i of invoices) {
			const d = String(i.created_at || "").slice(0, 10);
			const cur = map.get(d) || {
				billed: 0,
				collected: 0
			};
			cur.billed += num(i.total);
			cur.collected += num(i.paid);
			map.set(d, cur);
		}
		return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0])).slice(-14);
	}, [invoices]);
	const maxDaily = Math.max(1, ...daily.map(([, v]) => v.billed));
	const filteredInvoices = (0, import_react.useMemo)(() => {
		const q = search.trim().toLowerCase();
		return invoices.filter((t) => {
			if (statusFilter !== "all" && String(t.status || "").toLowerCase() !== statusFilter) return false;
			if (methodFilter !== "all" && String(t.payment_method || "").toLowerCase() !== methodFilter.toLowerCase() && !(methodFilter === "Online" && t.paid_online)) return false;
			if (payerFilter !== "all" && t.payer_label !== payerFilter) return false;
			if (!q) return true;
			return [
				t.invoice_no,
				t.patient,
				t.patient_mrn,
				t.patient_phone,
				t.status,
				t.payment_method
			].join(" ").toLowerCase().includes(q);
		});
	}, [
		invoices,
		search,
		statusFilter,
		methodFilter,
		payerFilter
	]);
	const unpaid = invoices.filter((i) => num(i.balance) > 0);
	const lowStock = drugs.filter((d) => num(d.stock_on_hand) <= num(d.reorder_level));
	const expiring = drugs.filter((d) => d.expiry_date && new Date(d.expiry_date).getTime() - Date.now() < 90 * 864e5);
	const cashBook = (0, import_react.useMemo)(() => {
		const rows = [];
		invoices.forEach((i) => {
			if (num(i.paid) > 0) rows.push({
				date: i.paid_at || i.created_at,
				type: "IN - Invoice payment",
				ref: i.invoice_no,
				desc: "Payment from " + i.patient + " (" + i.payer_label + ")",
				inflow: num(i.paid),
				outflow: 0
			});
		});
		expenses.forEach((e) => rows.push({
			date: (e.expense_date || e.created_at || "") + "T00:00:00",
			type: "OUT - Expense",
			ref: e.receipt_ref || String(e.id || "").slice(0, 8),
			desc: (e.title || "") + " - " + (e.vendor || "") + " (" + (e.category || "") + ")",
			inflow: 0,
			outflow: num(e.amount_ngn ?? e.amount)
		}));
		moves.filter((m) => m.direction === "in").forEach((m) => rows.push({
			date: m.created_at,
			type: "OUT - Stock purchase",
			ref: m.reference || String(m.id || "").slice(0, 8),
			desc: "Stock in: " + (drugs.find((d) => d.id === m.drug_id)?.name || "Item") + " x " + m.quantity,
			inflow: 0,
			outflow: num(m.quantity) * (num(m.unit_value_kobo) / 100)
		}));
		rows.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
		let bal = 0;
		return {
			rows: rows.map((r) => {
				bal += num(r.inflow) - num(r.outflow);
				return {
					...r,
					balance: bal
				};
			}),
			inflow: rows.reduce((s, r) => s + num(r.inflow), 0),
			outflow: rows.reduce((s, r) => s + num(r.outflow), 0)
		};
	}, [
		invoices,
		expenses,
		moves,
		drugs
	]);
	const openPay = (inv) => {
		setPayInvoice(inv);
		setPayForm({
			amount: String(num(inv.balance)),
			method: "Cash",
			note: ""
		});
		setPayOpen(true);
	};
	const savePayment = async () => {
		if (!payInvoice) return;
		const amt = num(payForm.amount);
		if (amt <= 0) {
			toast.error("Enter an amount above 0.");
			return;
		}
		if (amt > num(payInvoice.balance) + .01) {
			toast.error("Amount is more than the balance of " + nairaN(payInvoice.balance));
			return;
		}
		setSaving(true);
		try {
			const newPaidKobo = Math.round((num(payInvoice.paid) + amt) * 100);
			const newStatus = num(payInvoice.paid) + amt >= num(payInvoice.total) - .01 ? "paid" : "partial";
			const res = await supabase.from("hospital_invoices").update({
				amount_paid_kobo: newPaidKobo,
				status: newStatus,
				paid_at: (/* @__PURE__ */ new Date()).toISOString(),
				payment_method: payForm.method
			}).eq("id", payInvoice.id);
			if (res.error) throw res.error;
			await supabase.from("hospital_payments_log").insert({
				hospital_id: hospitalId,
				type: "payment",
				amount_kobo: Math.round(amt * 100),
				status: "paid",
				reference: "PAY-" + Date.now().toString().slice(-8)
			});
			if (payInvoice.patient) try {
				const patRes = await supabase.from("hospital_patients").select("id").eq("mrn", payInvoice.patient_mrn).limit(1).maybeSingle();
				if (patRes.data) await supabase.from("payments").insert({
					patient_id: patRes.data.id,
					amount: Math.round(amt),
					amount_ngn: amt,
					method: payForm.method,
					channel: payForm.method,
					status: "paid",
					paid_at: (/* @__PURE__ */ new Date()).toISOString(),
					cashier_id: null
				});
			} catch {}
			toast.success("Payment of " + nairaN(amt) + " recorded for " + payInvoice.invoice_no);
			setPayOpen(false);
			await load();
		} catch (e) {
			toast.error(e?.message || "Could not record payment.");
		} finally {
			setSaving(false);
		}
	};
	const saveExpense = async () => {
		const amt = num(expenseForm.amount);
		if (!expenseForm.title.trim()) {
			toast.error("Enter what the expense is for.");
			return;
		}
		if (amt <= 0) {
			toast.error("Enter an amount above 0.");
			return;
		}
		setSaving(true);
		try {
			const res = await supabase.from("hospital_expenses").insert({
				hospital_id: hospitalId,
				title: expenseForm.title.trim(),
				category: expenseForm.category,
				amount_ngn: amt,
				vendor: expenseForm.vendor.trim() || null,
				payment_method: expenseForm.method,
				expense_date: expenseForm.date,
				note: expenseForm.note.trim() || null,
				status: "approved",
				created_by: null
			});
			if (res.error) throw res.error;
			toast.success("Expense saved: " + expenseForm.title + " - " + nairaN(amt));
			setExpenseOpen(false);
			setExpenseForm({
				title: "",
				category: "Other",
				amount: "",
				vendor: "",
				method: "Cash",
				date: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
				note: ""
			});
			await load();
		} catch (e) {
			toast.error(e?.message || "Could not save expense. Run hospital-accountant.sql once.");
		} finally {
			setSaving(false);
		}
	};
	const deleteExpense = async (id) => {
		try {
			const res = await supabase.from("hospital_expenses").delete().eq("id", id);
			if (res.error) throw res.error;
			toast.success("Expense deleted.");
			await load();
		} catch (e) {
			toast.error(e?.message || "Could not delete.");
		}
	};
	const updateClaim = async (row, table, next) => {
		try {
			const res = await supabase.from(table).update({ status: next }).eq("id", row.id);
			if (res.error) throw res.error;
			toast.success("Marked " + next);
			await load();
		} catch (e) {
			toast.error(e?.message || "Could not update.");
		}
	};
	const openDetail = async (row) => {
		setDetail(row);
		setDetailItems([]);
		try {
			const res = await supabase.from("hospital_invoice_items").select("*").eq("invoice_id", row.id);
			if (!res.error) setDetailItems(res.data || []);
		} catch {}
	};
	const exportBills = () => downloadCsv("hospital-bills-" + from + "-to-" + to + ".csv", [[
		"Invoice",
		"Date",
		"Patient",
		"MRN",
		"Payer",
		"Status",
		"Method",
		"Total (NGN)",
		"Paid (NGN)",
		"Balance (NGN)",
		"Covered (NGN)"
	], ...filteredInvoices.map((i) => [
		i.invoice_no,
		fmtDay(i.created_at) + " " + fmtTime(i.created_at),
		i.patient,
		i.patient_mrn,
		i.payer_label,
		i.status,
		i.paid_online ? "Online" : i.payment_method || "",
		num(i.total).toFixed(2),
		num(i.paid).toFixed(2),
		num(i.balance).toFixed(2),
		num(i.covered).toFixed(2)
	])]);
	const exportExpenses = () => downloadCsv("hospital-expenses-" + from + "-to-" + to + ".csv", [[
		"Date",
		"Title",
		"Category",
		"Vendor",
		"Method",
		"Amount (NGN)",
		"Note"
	], ...expenses.map((e) => [
		e.expense_date,
		e.title,
		e.category,
		e.vendor || "",
		e.payment_method || "",
		num(e.amount_ngn ?? e.amount).toFixed(2),
		e.note || ""
	])]);
	const exportPL = () => downloadCsv("hospital-pl-" + from + "-to-" + to + ".csv", [
		["Profit and Loss", "Amount (NGN)"],
		["Billed income", totals.billed.toFixed(2)],
		["Less: Cost of drugs issued (COGS)", totals.cogs.toFixed(2)],
		["Less: Wastage / losses", totals.wastage.toFixed(2)],
		["Gross profit", totals.gross.toFixed(2)],
		["Less: Operating expenses", totals.expensesTotal.toFixed(2)],
		["Net profit (on billed income)", totals.net.toFixed(2)],
		["Collected in period", totals.collected.toFixed(2)],
		["Outstanding (receivables)", totals.outstanding.toFixed(2)],
		["Stock on hand at cost", totals.stockCost.toFixed(2)]
	]);
	const exportCashBook = () => downloadCsv("hospital-cashbook-" + from + "-to-" + to + ".csv", [[
		"Date",
		"Type",
		"Ref",
		"Description",
		"Inflow (NGN)",
		"Outflow (NGN)",
		"Balance (NGN)"
	], ...cashBook.rows.map((r) => [
		fmtDay(r.date),
		r.type,
		r.ref,
		r.desc,
		num(r.inflow).toFixed(2),
		num(r.outflow).toFixed(2),
		num(r.balance).toFixed(2)
	])]);
	const drugName = (id) => drugs.find((d) => d.id === id)?.name ?? "Item";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(HospitalPortalShell, {
		ctx,
		title: "Accounts & finance desk",
		description: "Money billed, money collected, what patients still owe, and how pharmacy stock affects the books - for any date range you choose.",
		allowed: [
			"accountant",
			"cashier",
			"billing_officer",
			"nhis_billing_officer",
			"admin",
			"super_admin"
		],
		module: "accounting_suite",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StaffSessionBanner, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3 bg-slate-100 p-1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-3 rounded-xl bg-emerald-700 p-4 text-white",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
							className: "text-2xl font-black",
							children: ["Hospital Accounts - ", hospitalName]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-emerald-100",
							children: [
								"Billed, collected, owing, expenses, pharmacy and claims - one desk, ",
								from,
								" to ",
								to,
								"."
							]
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									className: "bg-white text-emerald-700 hover:bg-emerald-50",
									onClick: () => void load(),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "mr-2 h-4 w-4" }), "Refresh"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									className: "bg-amber-400 text-slate-900 hover:bg-amber-300",
									onClick: () => setExpenseOpen(true),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "mr-2 h-4 w-4" }), "Add Expense"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									className: "bg-blue-600 text-white hover:bg-blue-700",
									onClick: exportBills,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "mr-2 h-4 w-4" }), "Export Bills"]
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-end gap-2 rounded-xl bg-white p-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex gap-1",
								children: [
									"today",
									"7",
									"30",
									"month"
								].map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: preset === p ? "default" : "outline",
									className: preset === p ? "bg-emerald-700 hover:bg-emerald-800" : "",
									onClick: () => applyPreset(p),
									children: p === "today" ? "Today" : p === "7" ? "7 days" : p === "30" ? "30 days" : "This month"
								}, p))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "From" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								type: "date",
								value: from,
								onChange: (e) => {
									setFrom(e.target.value);
									setPreset("custom");
								},
								className: "w-40"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "To" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								type: "date",
								value: to,
								onChange: (e) => {
									setTo(e.target.value);
									setPreset("custom");
								},
								className: "w-40"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative min-w-[220px] flex-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-2 top-2.5 h-4 w-4 text-slate-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									value: search,
									onChange: (e) => setSearch(e.target.value),
									placeholder: "Search invoice, patient, MRN...",
									className: "pl-8"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								value: statusFilter,
								onChange: (e) => setStatusFilter(e.target.value),
								className: "rounded-md border border-slate-300 bg-white px-2 py-2 text-sm",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "all",
										children: "All statuses"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "paid",
										children: "Paid"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "partial",
										children: "Partial"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "pending_vetting",
										children: "Pending vetting"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "pending",
										children: "Pending"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								value: payerFilter,
								onChange: (e) => setPayerFilter(e.target.value),
								className: "rounded-md border border-slate-300 bg-white px-2 py-2 text-sm",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "all",
										children: "All payers"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "NHIS",
										children: "NHIS"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "HMO",
										children: "HMO"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "Private",
										children: "Private"
									})
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 sm:grid-cols-2 lg:grid-cols-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
								className: "border-l-4 border-blue-600 bg-white",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
									className: "p-4",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2 text-xs font-bold text-slate-500",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, { className: "h-4 w-4 text-blue-600" }), "BILLED IN PERIOD"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "mt-1 text-2xl font-black text-blue-700",
											children: nairaN(totals.billed)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-xs text-slate-500",
											children: [invoices.length, " invoices"]
										})
									]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
								className: "border-l-4 border-emerald-600 bg-white",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
									className: "p-4",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2 text-xs font-bold text-slate-500",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wallet, { className: "h-4 w-4 text-emerald-600" }), "COLLECTED"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "mt-1 text-2xl font-black text-emerald-700",
											children: nairaN(totals.collected)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-xs text-slate-500",
											children: [
												"Cash ",
												nairaN(totals.cash),
												" - Online ",
												nairaN(totals.online)
											]
										})
									]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
								className: "border-l-4 border-rose-600 bg-white",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
									className: "p-4",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2 text-xs font-bold text-slate-500",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "h-4 w-4 text-rose-600" }), "OUTSTANDING (DEBTORS)"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "mt-1 text-2xl font-black text-rose-600",
											children: nairaN(totals.outstanding)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-xs text-slate-500",
											children: [unpaid.length, " bills still owing"]
										})
									]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
								className: "border-l-4 border-violet-600 bg-white",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
									className: "p-4",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2 text-xs font-bold text-slate-500",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-4 w-4 text-violet-600" }), "INSURANCE COVERED / CLAIMS PENDING"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "mt-1 text-2xl font-black text-violet-700",
											children: nairaN(totals.covered)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-xs text-slate-500",
											children: [
												"Claims pending ",
												nairaN(totals.claimsPending),
												" - Vetting ",
												nairaN(totals.claimValue)
											]
										})
									]
								})
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 sm:grid-cols-2 lg:grid-cols-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
								className: "border-l-4 border-amber-500 bg-white",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
									className: "p-4",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2 text-xs font-bold text-slate-500",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingDown, { className: "h-4 w-4 text-amber-600" }), "EXPENSES"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "mt-1 text-2xl font-black text-amber-600",
											children: nairaN(totals.expensesTotal)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-xs text-slate-500",
											children: [expenses.length, " expense lines"]
										})
									]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
								className: "border-l-4 border-teal-600 bg-white",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
									className: "p-4",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2 text-xs font-bold text-slate-500",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PiggyBank, { className: "h-4 w-4 text-teal-600" }), "NET PROFIT (BILLED)"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "mt-1 text-2xl font-black text-teal-700",
											children: nairaN(totals.net)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-xs text-slate-500",
											children: [
												"Gross ",
												nairaN(totals.gross),
												" - Expenses ",
												nairaN(totals.expensesTotal)
											]
										})
									]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
								className: "border-l-4 border-slate-600 bg-white",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
									className: "p-4",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2 text-xs font-bold text-slate-500",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calculator, { className: "h-4 w-4 text-slate-600" }), "STOCK ON HAND"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "mt-1 text-2xl font-black text-slate-700",
											children: nairaN(totals.stockCost)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-xs text-slate-500",
											children: [
												"Sale value ",
												nairaN(totals.stockSale),
												" - COGS ",
												nairaN(totals.cogs)
											]
										})
									]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
								className: "border-l-4 border-red-600 bg-white",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
									className: "p-4",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2 text-xs font-bold text-slate-500",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "h-4 w-4 text-red-600" }), "WASTAGE / LOSSES"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "mt-1 text-2xl font-black text-red-600",
											children: nairaN(totals.wastage)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-xs text-slate-500",
											children: [
												"Purchases ",
												nairaN(totals.purchases),
												" - Issued ",
												nairaN(totals.issuedValue)
											]
										})
									]
								})
							})
						]
					}),
					(lowStock.length > 0 || expiring.length > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
						className: "border border-red-300 bg-red-50",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
							className: "flex gap-3 p-4 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "h-5 w-5 shrink-0 text-red-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [lowStock.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [lowStock.length, " medicine(s) need restocking:"] }),
								" ",
								lowStock.slice(0, 6).map((d) => d.name).join(", ")
							] }), expiring.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [expiring.length, " expiring within 90 days:"] }),
									" ",
									expiring.slice(0, 6).map((d) => d.name).join(", ")
								]
							})] })]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tabs, {
						defaultValue: "overview",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsList, {
								className: "flex flex-wrap bg-white",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
										value: "overview",
										children: "Overview / P and L"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
										value: "bills",
										children: "Bills"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
										value: "debtors",
										children: "Debtors"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
										value: "income",
										children: "Income by Service"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
										value: "pharmacy",
										children: "Pharmacy"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
										value: "expenses",
										children: "Expenses"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
										value: "claims",
										children: "Claims / Vetting"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
										value: "cashbook",
										children: "Cash Book"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
								value: "overview",
								className: "space-y-3 pt-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid gap-3 lg:grid-cols-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
										className: "border-t-4 border-emerald-600",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
											className: "flex justify-between",
											children: ["Profit and Loss ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
												size: "sm",
												variant: "outline",
												onClick: exportPL,
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "mr-1 h-3 w-3" }), "Export P and L"]
											})]
										}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
											className: "space-y-2 text-sm",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex justify-between",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Billed income" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: nairaN(totals.billed) })]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex justify-between text-red-600",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Less: Cost of drugs issued (COGS)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: ["- ", nairaN(totals.cogs)] })]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex justify-between text-red-600",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Less: Wastage / losses" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: ["- ", nairaN(totals.wastage)] })]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex justify-between border-t pt-2 font-bold",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Gross profit" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: nairaN(totals.gross) })]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex justify-between text-red-600",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Less: Operating expenses" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: ["- ", nairaN(totals.expensesTotal)] })]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex justify-between border-t pt-2 text-base font-black",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Net profit (on billed income)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
														className: totals.net >= 0 ? "text-emerald-700" : "text-red-600",
														children: nairaN(totals.net)
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex justify-between",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Collected in period" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: nairaN(totals.collected) })]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex justify-between",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Outstanding (receivables)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: nairaN(totals.outstanding) })]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex justify-between",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Cash left after expenses + stock purchases (collected basis)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: nairaN(totals.netCollected) })]
												})
											]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
										className: "border-t-4 border-blue-600",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Daily billed vs collected (last 14 days)" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
											className: "space-y-2",
											children: [daily.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-sm text-slate-500",
												children: "No bills in this period."
											}) : daily.map(([d, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-2 text-xs",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "w-24 shrink-0",
														children: fmtDay(d)
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "h-4 flex-1 overflow-hidden rounded bg-slate-100",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
															className: "h-4 bg-blue-600",
															style: { width: Math.max(2, v.billed / maxDaily * 100) + "%" }
														})
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "w-28 text-right font-bold",
														children: nairaN(v.billed)
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "w-28 text-right text-emerald-700",
														children: nairaN(v.collected)
													})
												]
											}, d)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-slate-500",
												children: "Blue = billed, green = collected."
											})]
										})]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid gap-3 lg:grid-cols-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "By payer" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
											className: "space-y-2 text-sm",
											children: byPayer.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-slate-500",
												children: "No bills."
											}) : byPayer.map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex justify-between rounded bg-slate-50 p-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "font-bold",
													children: [
														k,
														" ",
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "font-normal text-slate-500",
															children: [
																"(",
																v.count,
																")"
															]
														})
													]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
													"Billed ",
													nairaN(v.billed),
													" - Collected ",
													nairaN(v.collected),
													" - Covered ",
													nairaN(v.covered)
												] })]
											}, k))
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "By payment method" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
											className: "space-y-2 text-sm",
											children: byMethod.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-slate-500",
												children: "No payments."
											}) : byMethod.map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex justify-between rounded bg-slate-50 p-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-bold",
													children: k
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: nairaN(v) })]
											}, k))
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Top income lines" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
											className: "space-y-2 text-sm",
											children: byCategory.slice(0, 6).map(([c, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex justify-between rounded bg-slate-50 p-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "capitalize",
													children: String(c).replace(/_/g, " ")
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: nairaN(v) })]
											}, c))
										})] })
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
								value: "bills",
								className: "pt-3",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
									className: "flex justify-between",
									children: [
										"All bills in this period (",
										filteredInvoices.length,
										") ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											size: "sm",
											variant: "outline",
											onClick: exportBills,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "mr-1 h-3 w-3" }), "Export"]
										})
									]
								}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
									className: "overflow-x-auto p-0",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, {
										className: "min-w-[52rem]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Bill" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Date" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Patient" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Payer" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Method" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Total" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Paid" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Balance" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {})
										] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
											colSpan: 9,
											className: "py-8 text-center",
											children: "Loading..."
										}) }) : filteredInvoices.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
											colSpan: 9,
											className: "py-8 text-center text-slate-500",
											children: "No bills in this period."
										}) }) : filteredInvoices.map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
												className: "font-bold",
												children: i.invoice_no
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, { children: [
												fmtDay(i.created_at),
												" ",
												fmtTime(i.created_at)
											] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, { children: [i.patient, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-xs text-slate-500",
												children: [
													i.patient_mrn,
													" - ",
													i.patient_phone
												]
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
												className: i.payer_label === "NHIS" ? "bg-blue-600" : i.payer_label === "HMO" ? "bg-emerald-600" : "bg-slate-600",
												children: i.payer_label
											}) }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: i.paid_online ? "Online" : i.payment_method || "-" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: nairaN(i.total) }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: nairaN(i.paid) }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
												className: "font-bold text-rose-600",
												children: nairaN(i.balance)
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex gap-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													variant: "outline",
													onClick: () => void openDetail(i),
													children: "View"
												}), num(i.balance) > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													className: "bg-emerald-600 hover:bg-emerald-700",
													onClick: () => openPay(i),
													children: "Record Payment"
												}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
													className: "bg-emerald-600",
													children: "Paid"
												})]
											}) })
										] }, i.id)) })]
									})
								})] })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
								value: "debtors",
								className: "pt-3",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, { children: [
									"Bills still owing (",
									unpaid.length,
									") - Total ",
									nairaN(totals.outstanding)
								] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
									className: "space-y-2",
									children: unpaid.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-slate-500",
										children: "Everything billed in this period has been settled."
									}) : unpaid.map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center justify-between gap-2 rounded border p-3 text-sm",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "font-bold",
											children: [
												i.invoice_no,
												" - ",
												i.patient
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs text-slate-500",
											children: [
												fmtDay(i.created_at),
												" - ",
												i.patient_mrn,
												" - ",
												i.patient_phone,
												" - ",
												i.payer_label,
												" - ",
												i.status
											]
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "font-black text-rose-600",
													children: [nairaN(i.balance), " owing"]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													className: "bg-emerald-600 hover:bg-emerald-700",
													onClick: () => openPay(i),
													children: "Record Payment"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													variant: "outline",
													onClick: () => {
														navigator.clipboard?.writeText("Hello " + i.patient + ", this is " + hospitalName + ". Your outstanding bill " + i.invoice_no + " is " + nairaN(i.balance) + ". Please pay at the cashier. Thank you.").then(() => toast.success("Reminder copied."));
													},
													children: "Copy Reminder"
												})
											]
										})]
									}, i.id))
								})] })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
								value: "income",
								className: "pt-3",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Income by service line" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
									className: "space-y-2",
									children: byCategory.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-slate-500",
										children: "No billed items in this period."
									}) : byCategory.map(([cat, value]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between rounded border p-3 text-sm",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "capitalize",
											children: String(cat).replace(/_/g, " ")
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-bold",
											children: nairaN(value)
										})]
									}, cat))
								})] })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
								value: "pharmacy",
								className: "space-y-3 pt-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid gap-3 sm:grid-cols-3",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
												className: "p-4",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-xs font-bold text-slate-500",
													children: "PURCHASES (IN)"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-xl font-black",
													children: nairaN(totals.purchases)
												})]
											}) }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
												className: "p-4",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-xs font-bold text-slate-500",
													children: "ISSUED OUT (COGS)"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-xl font-black",
													children: nairaN(totals.issuedValue)
												})]
											}) }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
												className: "p-4",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-xs font-bold text-slate-500",
													children: "STOCK COST / SALE"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "text-xl font-black",
													children: [
														nairaN(totals.stockCost),
														" / ",
														nairaN(totals.stockSale)
													]
												})]
											}) })
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Drug movements in this period" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
										className: "overflow-x-auto p-0",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, {
											className: "min-w-[38rem]",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Date" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Medicine" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Direction" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Qty" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Value" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Reason" })
											] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: moves.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
												colSpan: 6,
												className: "py-8 text-center text-slate-500",
												children: "No stock movements in this period."
											}) }) : moves.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: fmtDay(m.created_at) }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
													className: "font-semibold",
													children: drugName(m.drug_id)
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
													variant: m.direction === "in" ? "secondary" : "outline",
													children: m.direction === "in" ? "Incoming" : "Outgoing"
												}) }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: m.quantity }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: nairaN(num(m.quantity) * (num(m.unit_value_kobo) / 100)) }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
													className: "capitalize",
													children: String(m.reason || "").replace(/_/g, " ")
												})
											] }, m.id)) })]
										})
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Stock on hand" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
										className: "overflow-x-auto p-0",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, {
											className: "min-w-[38rem]",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Medicine" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Stock" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Reorder" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Cost" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Sale Price" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Stock Value (Cost)" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Expiry" })
											] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: drugs.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
												colSpan: 7,
												className: "py-8 text-center text-slate-500",
												children: "No drugs found."
											}) }) : drugs.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
													className: "font-semibold",
													children: d.name
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
													className: num(d.stock_on_hand) <= num(d.reorder_level) ? "font-bold text-red-600" : "",
													children: d.stock_on_hand
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: d.reorder_level }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: naira(d.cost_price_kobo) }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: naira(d.unit_price_kobo) }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: nairaN(num(d.stock_on_hand) * (num(d.cost_price_kobo) / 100)) }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: d.expiry_date ? fmtDay(d.expiry_date) : "-" })
											] }, d.id)) })]
										})
									})] })
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
								value: "expenses",
								className: "pt-3",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
									className: "flex justify-between",
									children: [
										"Expenses - Total ",
										nairaN(totals.expensesTotal),
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
												size: "sm",
												variant: "outline",
												onClick: exportExpenses,
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "mr-1 h-3 w-3" }), "Export"]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
												size: "sm",
												className: "bg-amber-500 text-slate-900 hover:bg-amber-400",
												onClick: () => setExpenseOpen(true),
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "mr-1 h-3 w-3" }), "Add Expense"]
											})]
										})
									]
								}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
									className: "space-y-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "grid gap-2 sm:grid-cols-3",
										children: byExpenseCat.map(([c, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex justify-between rounded bg-slate-50 p-2 text-sm",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-bold",
												children: c
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: nairaN(v) })]
										}, c))
									}), expenses.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-slate-500",
										children: "No expenses in this period. Add one above."
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "overflow-x-auto",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, {
											className: "min-w-[40rem]",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Date" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Title" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Category" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Vendor" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Method" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Amount" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {})
											] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: expenses.map((e) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: fmtDay(e.expense_date) }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
													className: "font-semibold",
													children: [e.title, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "text-xs text-slate-500",
														children: e.note || ""
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
													variant: "outline",
													children: e.category
												}) }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: e.vendor || "-" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: e.payment_method || "-" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
													className: "font-bold",
													children: nairaN(e.amount_ngn ?? e.amount)
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													variant: "ghost",
													onClick: () => void deleteExpense(e.id),
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4 text-red-500" })
												}) })
											] }, e.id)) })]
										})
									})]
								})] })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
								value: "claims",
								className: "space-y-3 pt-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid gap-3 sm:grid-cols-3",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
												className: "border-l-4 border-amber-500",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
													className: "p-4",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "text-xs font-bold text-slate-500",
														children: "CLAIMS PENDING"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "text-xl font-black text-amber-600",
														children: nairaN(totals.claimsPending)
													})]
												})
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
												className: "border-l-4 border-emerald-600",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
													className: "p-4",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "text-xs font-bold text-slate-500",
														children: "CLAIMS APPROVED"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "text-xl font-black text-emerald-600",
														children: nairaN(totals.claimsApproved)
													})]
												})
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
												className: "border-l-4 border-violet-600",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
													className: "p-4",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "text-xs font-bold text-slate-500",
														children: "APPROVAL REQUESTS"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "text-xl font-black text-violet-700",
														children: approvals.length
													})]
												})
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
										className: "border-t-4 border-amber-500",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "NHIS Approval Requests" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
											className: "overflow-x-auto p-0",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, {
												className: "min-w-[40rem]",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Patient" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Service" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Category" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Price" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Status" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Actions" })
												] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: approvals.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
													colSpan: 6,
													className: "py-8 text-center text-slate-500",
													children: "No approval requests."
												}) }) : approvals.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, { children: [a.patient_name || "-", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "text-xs text-slate-500",
														children: a.hmo_name || a.hmo_id || ""
													})] }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: a.service_name }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: a.category }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: nairaN(a.total_price) }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, { children: a.status }) }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /pending/i.test(String(a.status || "")) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex gap-1",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
															size: "sm",
															className: "bg-emerald-600 hover:bg-emerald-700",
															onClick: () => void updateClaim(a, "hmo_approval_requests", "approved"),
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "mr-1 h-3 w-3" }), "Approve"]
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
															size: "sm",
															variant: "outline",
															className: "text-red-600",
															onClick: () => void updateClaim(a, "hmo_approval_requests", "rejected"),
															children: "Reject"
														})]
													}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-xs text-slate-500",
														children: "Done"
													}) })
												] }, a.id)) })]
											})
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
										className: "border-t-4 border-violet-600",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "HMO / NHIS Claims" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
											className: "overflow-x-auto p-0",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, {
												className: "min-w-[40rem]",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Reference" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Provider" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Member" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Amount" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Status" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Actions" })
												] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: claims.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
													colSpan: 6,
													className: "py-8 text-center text-slate-500",
													children: "No claims."
												}) }) : claims.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
														className: "font-bold",
														children: c.hmo_reference || String(c.id).slice(0, 8)
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: c.hmo_provider }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: c.member_number || "-" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: nairaN(c.amount_ngn) }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, { children: c.status }) }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /vetting|pending/i.test(String(c.status || "")) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex gap-1",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
															size: "sm",
															className: "bg-emerald-600 hover:bg-emerald-700",
															onClick: () => void updateClaim(c, "hmo_claims", "approved"),
															children: "Approve"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
															size: "sm",
															variant: "outline",
															className: "text-red-600",
															onClick: () => void updateClaim(c, "hmo_claims", "rejected"),
															children: "Reject"
														})]
													}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-xs text-slate-500",
														children: "Done"
													}) })
												] }, c.id)) })]
											})
										})]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
								value: "cashbook",
								className: "pt-3",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
									className: "flex justify-between",
									children: [
										"Cash Book - Inflow ",
										nairaN(cashBook.inflow),
										" - Outflow ",
										nairaN(cashBook.outflow),
										" - Net ",
										nairaN(cashBook.inflow - cashBook.outflow),
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											size: "sm",
											variant: "outline",
											onClick: exportCashBook,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "mr-1 h-3 w-3" }), "Export"]
										})
									]
								}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
									className: "overflow-x-auto p-0",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, {
										className: "min-w-[46rem]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Date" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Type" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Ref" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Description" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Inflow" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Outflow" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Balance" })
										] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: cashBook.rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
											colSpan: 7,
											className: "py-8 text-center text-slate-500",
											children: "No cash book entries in this period."
										}) }) : cashBook.rows.map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, { children: [
												fmtDay(r.date),
												" ",
												fmtTime(r.date)
											] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
												className: String(r.type).startsWith("IN") ? "bg-emerald-600" : "bg-rose-600",
												children: r.type
											}) }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: r.ref }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: r.desc }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
												className: "text-emerald-700",
												children: num(r.inflow) ? nairaN(r.inflow) : "-"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
												className: "text-rose-600",
												children: num(r.outflow) ? nairaN(r.outflow) : "-"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
												className: "font-bold",
												children: nairaN(r.balance)
											})
										] }, i)) })]
									})
								})] })
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: payOpen,
				onOpenChange: setPayOpen,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "max-w-md",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, { children: ["Record Payment - ", payInvoice?.invoice_no] }) }),
						payInvoice ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded bg-slate-50 p-3 text-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Patient: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: payInvoice.patient })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										"Total: ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: nairaN(payInvoice.total) }),
										" - Paid: ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: nairaN(payInvoice.paid) }),
										" - Balance: ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
											className: "text-rose-600",
											children: nairaN(payInvoice.balance)
										})
									] })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Amount (N)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									type: "number",
									value: payForm.amount,
									onChange: (e) => setPayForm({
										...payForm,
										amount: e.target.value
									})
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Payment method" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									value: payForm.method,
									onChange: (e) => setPayForm({
										...payForm,
										method: e.target.value
									}),
									className: "w-full rounded-md border border-slate-300 bg-white px-2 py-2 text-sm",
									children: PAY_METHODS.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: m,
										children: m
									}, m))
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Note (optional)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									value: payForm.note,
									onChange: (e) => setPayForm({
										...payForm,
										note: e.target.value
									}),
									placeholder: "Receipt ref, bank, etc."
								})] })
							]
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							onClick: () => setPayOpen(false),
							children: "Cancel"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							onClick: () => void savePayment(),
							disabled: saving,
							className: "bg-emerald-600 hover:bg-emerald-700",
							children: saving ? "Saving..." : "Record Payment"
						})] })
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: expenseOpen,
				onOpenChange: setExpenseOpen,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "max-w-md",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Add Expense" }) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "What is it for?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									value: expenseForm.title,
									onChange: (e) => setExpenseForm({
										...expenseForm,
										title: e.target.value
									}),
									placeholder: "e.g. Diesel for generator"
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Category" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
										value: expenseForm.category,
										onChange: (e) => setExpenseForm({
											...expenseForm,
											category: e.target.value
										}),
										className: "w-full rounded-md border border-slate-300 bg-white px-2 py-2 text-sm",
										children: EXPENSE_CATEGORIES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: c,
											children: c
										}, c))
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Amount (N)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										type: "number",
										value: expenseForm.amount,
										onChange: (e) => setExpenseForm({
											...expenseForm,
											amount: e.target.value
										}),
										placeholder: "50000"
									})] })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Vendor / Payee" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										value: expenseForm.vendor,
										onChange: (e) => setExpenseForm({
											...expenseForm,
											vendor: e.target.value
										}),
										placeholder: "Vendor name"
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Date" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										type: "date",
										value: expenseForm.date,
										onChange: (e) => setExpenseForm({
											...expenseForm,
											date: e.target.value
										})
									})] })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Payment method" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									value: expenseForm.method,
									onChange: (e) => setExpenseForm({
										...expenseForm,
										method: e.target.value
									}),
									className: "w-full rounded-md border border-slate-300 bg-white px-2 py-2 text-sm",
									children: PAY_METHODS.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: m,
										children: m
									}, m))
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Note" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									value: expenseForm.note,
									onChange: (e) => setExpenseForm({
										...expenseForm,
										note: e.target.value
									}),
									placeholder: "Receipt ref, invoice no, etc."
								})] })
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							onClick: () => setExpenseOpen(false),
							children: "Cancel"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							onClick: () => void saveExpense(),
							disabled: saving,
							className: "bg-amber-500 text-slate-900 hover:bg-amber-400",
							children: saving ? "Saving..." : "Save Expense"
						})] })
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: !!detail,
				onOpenChange: (o) => {
					if (!o) setDetail(null);
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "max-h-[92vh] max-w-md overflow-y-auto",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, {
							className: "flex items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Receipt, { className: "h-5 w-5" }),
								"Invoice - ",
								detail?.invoice_no
							]
						}) }),
						detail ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3 text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded bg-emerald-700 p-3 text-center text-white",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-black",
										children: hospitalName
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xs",
										children: "Invoice Detail"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-2 text-xs",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Patient:" }),
											" ",
											detail.patient
										] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "MRN:" }),
											" ",
											detail.patient_mrn || "-"
										] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Date:" }),
											" ",
											fmtDay(detail.created_at),
											" ",
											fmtTime(detail.created_at)
										] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Status:" }),
											" ",
											detail.status
										] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Payer:" }),
											" ",
											detail.payer_label
										] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Method:" }),
											" ",
											detail.payment_method || "-"
										] })
									]
								}),
								detailItems.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Item" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Qty" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Amount" })
								] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: detailItems.map((it, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, { children: [it.description, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xs text-slate-500",
										children: it.category
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: it.quantity || 1 }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: nairaN(num(it.unit_price_kobo) / 100 * (it.quantity || 1)) })
								] }, i)) })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-slate-500",
									children: "No line items found for this invoice."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1 rounded bg-slate-50 p-3 text-xs",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex justify-between",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Total" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: nairaN(detail.total) })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex justify-between",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Paid" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: nairaN(detail.paid) })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex justify-between",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Covered" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: nairaN(detail.covered) })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex justify-between text-base font-black",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Balance" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
												className: "text-rose-600",
												children: nairaN(detail.balance)
											})]
										})
									]
								})
							]
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "outline",
								onClick: () => setDetail(null),
								children: "Close"
							}),
							detail && num(detail.balance) > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								className: "bg-emerald-600 hover:bg-emerald-700",
								onClick: () => {
									const d = detail;
									setDetail(null);
									openPay(d);
								},
								children: "Record Payment"
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								onClick: () => window.print(),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, { className: "mr-1 h-4 w-4" }), "Print"]
							})
						] })
					]
				})
			})
		]
	});
}
//#endregion
export { HospitalAccounts as component };
