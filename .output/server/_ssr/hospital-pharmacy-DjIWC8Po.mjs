import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { T as useSearch, w as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { J as Search, O as Store, S as TrendingUp, Yn as ChevronRight, kr as ArrowLeft, s as Wallet, vt as PencilLine, x as TriangleAlert } from "../_libs/lucide-react.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-C-lmQ_lA.mjs";
import { a as useHospital } from "./use-hospital-D5MGPrJt.mjs";
import { t as StaffSessionBanner } from "./StaffSessionBanner-DieqB3ZQ.mjs";
import { t as HospitalPortalShell } from "./portal-shell-CyNoSeEL.mjs";
import { t as canDispensePrescription } from "./pharmacy-workflow-CRLPc-XB.mjs";
import { t as isPaidPrescription } from "./hospital-display-2HaPRRY2.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-pharmacy-DjIWC8Po.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var BLUE = "#0056D2";
var TEAL = "#00A69C";
var naira = (k) => `₦${(k / 100).toLocaleString()}`;
async function getUseStoreForDrugs(hospitalId) {
	if (!hospitalId) return true;
	try {
		const s = await supabase.from("store_settings").select("is_open").eq("id", 1).maybeSingle();
		if (s && !s.error && s.data && typeof s.data.is_open !== "undefined") return !!s.data.is_open;
	} catch {}
	try {
		const r = await supabase.from("hospital_settings").select("value").eq("hospital_id", hospitalId).eq("key", "use_store_for_drugs").maybeSingle();
		if (r && !r.error && r.data && typeof r.data.value !== "undefined") {
			if (typeof r.data.value === "boolean") return r.data.value;
			if (typeof r.data.value === "string") return r.data.value === "true" || r.data.value === "1" || r.data.value === "on";
			if (r.data.value && typeof r.data.value === "object" && typeof r.data.value.enabled !== "undefined") return !!r.data.value.enabled;
		}
	} catch (e) {}
	try {
		const v = localStorage.getItem("hospital_use_store_" + hospitalId);
		if (v !== null) return v === "1" || v === "true" || v === "on";
	} catch (e) {}
	return true;
}
function getPayer(rx, pat) {
	const p = String(rx?.payer_type || pat?.payer_type || "").toLowerCase().trim();
	if (p === "nhis" || p === "nhia") return "nhis";
	if (p === "hmo" || p === "insurance" || p === "claim") return "hmo";
	if (p === "private" || p === "cash" || p === "self" || p === "out-of-pocket" || p === "out_of_pocket") return "private";
	if (p.includes("nhis") || p.includes("nhia")) return "nhis";
	if (p.includes("hmo")) return "hmo";
	const hmo = String(pat?.hmo_name || pat?.hmo_provider || "").toLowerCase().trim();
	const hmoEnrollee = String(pat?.hmo_enrollee_id || "").trim();
	const nhisId = String(pat?.nhis_id || "").trim();
	if (hmoEnrollee && hmoEnrollee !== "-" && hmoEnrollee.length >= 3 && hmo && !hmo.includes("nhis") && !hmo.includes("nhia") && !hmo.includes("national health")) return "hmo";
	if (hmo.includes("nhis") || hmo.includes("nhia") || hmo.includes("national health") || hmo.includes("police nhis")) return "nhis";
	if (hmo && hmo !== "private" && hmo !== "-" && hmo !== "cash" && hmo !== "none" && hmo !== "") return "hmo";
	if (hmoEnrollee && hmoEnrollee !== "-" && hmoEnrollee.length >= 3) return "hmo";
	if (nhisId && nhisId !== "-" && nhisId.length >= 3) return "nhis";
	return "private";
}
function approvalOf(rx) {
	const vals = [
		rx.nhis_vetting_status,
		rx.nhis_approval_status,
		rx.hmo_approval_status,
		rx.approval_status,
		rx.vetting_status
	];
	for (const v of vals) if (String(v || "").toLowerCase() === "approved") return "approved";
	if (String(rx.status || "").toLowerCase() === "approved") return "approved";
	return "";
}
function isHmoApprovedRx(rx) {
	if (String(rx.hmo_approval_status || "").toLowerCase() === "approved") return true;
	const pt = String(rx.payer_type || "").toLowerCase().trim();
	if (pt !== "hmo" && pt !== "insurance" && pt !== "claim" && !pt.includes("hmo")) return false;
	return approvalOf(rx) === "approved";
}
function isNhisApprovedRx(rx) {
	if (String(rx.nhis_vetting_status || "").toLowerCase() === "approved") return true;
	if (String(rx.nhis_approval_status || "").toLowerCase() === "approved") return true;
	const pt = String(rx.payer_type || "").toLowerCase().trim();
	if (pt !== "nhis" && pt !== "nhia" && !pt.includes("nhis") && !pt.includes("nhia")) return false;
	return approvalOf(rx) === "approved";
}
function needsVetLocal(rx) {
	if (rx.pharmacy_vetted_at) return false;
	if ([
		"dispensed",
		"requires_doctor_review",
		"rejected_nhis"
	].includes(rx.status)) return false;
	if (isHmoApprovedRx(rx)) return false;
	if (isNhisApprovedRx(rx)) return true;
	if ([
		"released",
		"awaiting_payment",
		"paid",
		"partial",
		"vetted"
	].includes(rx.release_status)) return false;
	if (rx.status === "pending_vetting") return true;
	if (["pending", "pharmacy_pending"].includes(rx.status) && ["awaiting_bill", "awaiting_vetting"].includes(rx.release_status)) return true;
	if (rx.status === "pending" && !rx.release_status) return true;
	return false;
}
function isPaidLocal(rx) {
	if (rx.status === "dispensed") return true;
	if (isHmoApprovedRx(rx)) return true;
	if ((rx.amount_due_kobo || 0) > 0 && (rx.amount_paid_kobo || 0) >= (rx.amount_due_kobo || 0)) return true;
	if (["paid", "released"].includes(rx.release_status)) {
		if ((rx.amount_due_kobo || 0) <= 0) {
			if (getPayer(rx, null) === "nhis") return false;
			if (rx.pharmacy_vetted_at) return true;
			return false;
		}
		return (rx.amount_paid_kobo || 0) >= (rx.amount_due_kobo || 0);
	}
	if (rx.release_status === "vetted" && (rx.amount_due_kobo || 0) <= 0 && getPayer(rx, null) !== "nhis" && rx.pharmacy_vetted_at) return true;
	try {
		return isPaidPrescription(rx);
	} catch {
		return false;
	}
}
function canDispenseLocal(rx) {
	if (["requires_doctor_review", "rejected_nhis"].includes(rx.status)) return false;
	if (rx.status === "dispensed") return false;
	if (isHmoApprovedRx(rx)) return true;
	if (getPayer(rx, null) === "nhis") {
		if (!rx.pharmacy_vetted_at) return false;
		return isPaidLocal(rx);
	}
	if (rx.pharmacy_vetted_at) return isPaidLocal(rx);
	if (isPaidLocal(rx)) return true;
	if ([
		"paid",
		"partial",
		"released",
		"vetted"
	].includes(rx.release_status) && isPaidLocal(rx)) return true;
	try {
		if (canDispensePrescription(rx, "pharmacy")) return true;
	} catch {}
	return false;
}
function isPendingLocal(rx) {
	if (needsVetLocal(rx)) return false;
	if (rx.status === "dispensed") return false;
	if (rx.status === "requires_doctor_review" || rx.status === "rejected_nhis") return false;
	if (isHmoApprovedRx(rx)) return true;
	if (rx.pharmacy_vetted_at) return true;
	if ([
		"awaiting_payment",
		"awaiting_bill",
		"partial",
		"released",
		"paid",
		"vetted"
	].includes(rx.release_status)) return true;
	return false;
}
function isTrulyDone(rx) {
	return [
		"dispensed",
		"requires_doctor_review",
		"rejected_nhis"
	].includes(rx.status);
}
function copayFor(rx, pat, total) {
	const payer = getPayer(rx, pat);
	if (payer === "nhis") return Math.round(total * .1);
	if (payer === "hmo") return 0;
	return total;
}
function normName(s) {
	return String(s || "").toLowerCase().replace(/* @__PURE__ */ new RegExp("[^a-z0-9\\s]", "g"), " ").replace(/* @__PURE__ */ new RegExp("\\b\\d+(\\.\\d+)?\\s*(mg|ml|g|mcg|iu|tabs?|caps?|tablet|syrup|inj|amp|vial)\\b", "g"), " ").replace(/* @__PURE__ */ new RegExp("\\s+", "g"), " ").trim();
}
function firstWord(s) {
	return normName(s).split(" ")[0] || "";
}
function cleanMed(s) {
	let t = String(s || "").trim();
	const parts = t.split(/* @__PURE__ */ new RegExp("Tablet", "i"));
	if (parts.length > 2) t = `${parts[0].trim()} ${(parts[1] || "").trim().split(/* @__PURE__ */ new RegExp("\\s+", "g")).slice(0, 2).join(" ")}`.trim();
	t = t.replace(/* @__PURE__ */ new RegExp("\\s+Tablet\\s+Tablet\\s*", "i"), " Tablet ");
	t = t.replace(/* @__PURE__ */ new RegExp("\\s{2,}", "g"), " ").trim();
	return t;
}
function byCreatedAsc(a, b) {
	return String(a?.created_at || "").localeCompare(String(b?.created_at || ""));
}
function PharmacyStation() {
	const ctx = useHospital();
	const navigate = useNavigate();
	const tab = useSearch({ from: "/_authenticated/hospital-pharmacy" }).tab || "dashboard";
	const setTab = (next) => {
		if (next === tab) return;
		setSelectedEncounterId(null);
		navigate({
			to: "/hospital-pharmacy",
			search: { tab: next }
		});
	};
	const hospitalId = ctx.hospital?.id ?? null;
	const [rows, setRows] = (0, import_react.useState)([]);
	const [scripts, setScripts] = (0, import_react.useState)([]);
	const [drugs, setDrugs] = (0, import_react.useState)([]);
	const [tariff, setTariff] = (0, import_react.useState)(/* @__PURE__ */ new Map());
	const [searchText, setSearchText] = (0, import_react.useState)("");
	const [selectedEncounterId, setSelectedEncounterId] = (0, import_react.useState)(null);
	const [vetModal, setVetModal] = (0, import_react.useState)(null);
	const [vetEdits, setVetEdits] = (0, import_react.useState)({});
	const [vetNotes, setVetNotes] = (0, import_react.useState)("");
	const [vetBusy, setVetBusy] = (0, import_react.useState)(false);
	const vetModalRef = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		vetModalRef.current = !!vetModal;
	}, [vetModal]);
	const [useStore, setUseStore] = (0, import_react.useState)(true);
	const [useStoreLoading, setUseStoreLoading] = (0, import_react.useState)(true);
	const loadUseStore = (0, import_react.useCallback)(async () => {
		if (!hospitalId) {
			setUseStoreLoading(false);
			return;
		}
		const v = await getUseStoreForDrugs(hospitalId);
		setUseStore(v);
		setUseStoreLoading(false);
	}, [hospitalId]);
	(0, import_react.useEffect)(() => {
		loadUseStore();
		const onFocus = () => {
			loadUseStore();
		};
		window.addEventListener("focus", onFocus);
		return () => window.removeEventListener("focus", onFocus);
	}, [loadUseStore]);
	const finishedKey = `pharmacy_finished_${hospitalId || "no-hospital"}`;
	const [finishedIds, setFinishedIds] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		try {
			const raw = localStorage.getItem(finishedKey);
			if (raw) setFinishedIds(JSON.parse(raw));
		} catch {}
	}, [finishedKey]);
	const markFinishedLocal = (encId) => {
		setFinishedIds((prev) => {
			if (prev.includes(encId)) return prev;
			const next = [encId, ...prev];
			try {
				localStorage.setItem(finishedKey, JSON.stringify(next));
			} catch {}
			return next;
		});
	};
	const isFinishedEncounter = (enc) => {
		if (!enc) return false;
		if (String(enc.stage || "").toLowerCase() === "completed") return true;
		if (finishedIds.includes(enc.id)) return true;
		return false;
	};
	const todayStr = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	const [dateFrom, setDateFrom] = (0, import_react.useState)(todayStr);
	const [dateTo, setDateTo] = (0, import_react.useState)(todayStr);
	const [dateFilterOn, setDateFilterOn] = (0, import_react.useState)(true);
	const [expandedHistoryId, setExpandedHistoryId] = (0, import_react.useState)(null);
	const inDateRange = (iso) => {
		if (!dateFilterOn) return true;
		if (!iso) return true;
		const d = String(iso).slice(0, 10);
		if (dateFrom && d < dateFrom) return false;
		if (dateTo && d > dateTo) return false;
		return true;
	};
	const DateFilterBar = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-wrap gap-2 items-center bg-blue-50 border border-blue-200 rounded-xl px-3 py-2 text-xs mt-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "font-bold",
				children: "Filter by Date:"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["From ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				type: "date",
				value: dateFrom,
				onChange: (e) => setDateFrom(e.target.value),
				className: "border rounded-lg px-2 py-1 bg-white"
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["To ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				type: "date",
				value: dateTo,
				onChange: (e) => setDateTo(e.target.value),
				className: "border rounded-lg px-2 py-1 bg-white"
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				onClick: () => {
					setDateFrom(todayStr);
					setDateTo(todayStr);
					setDateFilterOn(true);
				},
				className: "bg-slate-900 text-white px-3 py-1.5 rounded-full font-bold",
				children: "Today"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				onClick: () => {
					const d = /* @__PURE__ */ new Date();
					d.setDate(d.getDate() - 7);
					setDateFrom(d.toISOString().slice(0, 10));
					setDateTo(todayStr);
					setDateFilterOn(true);
				},
				className: "bg-slate-900 text-white px-3 py-1.5 rounded-full font-bold",
				children: "Last 7 Days"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				onClick: () => {
					const d = /* @__PURE__ */ new Date();
					d.setDate(d.getDate() - 30);
					setDateFrom(d.toISOString().slice(0, 10));
					setDateTo(todayStr);
					setDateFilterOn(true);
				},
				className: "bg-slate-900 text-white px-3 py-1.5 rounded-full font-bold",
				children: "Last 30 Days"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				onClick: () => setDateFilterOn((v) => !v),
				className: `px-3 py-1.5 rounded-full font-bold ${dateFilterOn ? "bg-[#0056D2] text-white" : "bg-slate-100 text-slate-900"}`,
				children: dateFilterOn ? "Date Filter ON" : "Date Filter OFF"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-gray-600",
				children: dateFilterOn ? `Showing ${dateFrom} to ${dateTo}` : "Showing All dates"
			})
		]
	});
	(0, import_react.useEffect)(() => {
		setSelectedEncounterId(null);
	}, [tab]);
	(0, import_react.useEffect)(() => {
		const role = String(ctx?.staff?.role || ctx?.role || ctx?.userRole || "").toLowerCase();
		if (role === "cashier" || role === "billing" || role === "accountant") navigate({ to: "/hospital-billing" });
	}, [ctx, navigate]);
	(0, import_react.useEffect)(() => {
		if (!hospitalId) return;
		(async () => {
			const m = /* @__PURE__ */ new Map();
			const { data: dr } = await supabase.from("hospital_drugs").select("name, unit_price_kobo").eq("hospital_id", hospitalId).eq("is_active", true);
			for (const d of dr ?? []) if (d.unit_price_kobo != null) m.set(`drug:${String(d.name || "").trim().toLowerCase()}`, d.unit_price_kobo);
			const { data: sp } = await supabase.from("hospital_service_prices").select("name, amount_kobo").eq("hospital_id", hospitalId).eq("is_active", true);
			for (const p of sp ?? []) m.set(`service:${String(p.name || "").trim().toLowerCase()}`, p.amount_kobo);
			const { data: hnp } = await supabase.from("hospital_nhis_price_list").select("service_name, nhis_price, private_price, category").eq("hospital_id", hospitalId);
			for (const n of hnp ?? []) {
				const price = Number(n.nhis_price ?? n.private_price ?? 0) * 100;
				m.set(`service:${String(n.service_name || "").trim().toLowerCase()}`, Math.round(price));
			}
			const { data: hmo } = await supabase.from("hmo_tariffs").select("name, price, category").eq("hospital_id", hospitalId);
			for (const h of hmo ?? []) {
				const cat = String(h.category || "").toLowerCase();
				const isSvc = cat.includes("lab") || cat.includes("radiology") || cat.includes("consult") || cat.includes("scan") || cat.includes("ultrasound");
				m.set(`${isSvc ? "service" : "drug"}:${String(h.name || "").trim().toLowerCase()}`, Math.round(Number(h.price || 0) * 100));
			}
			const extra = /* @__PURE__ */ new Map();
			for (const [k, v] of m.entries()) {
				const name = k.replace(/* @__PURE__ */ new RegExp("^(drug|service):", ""), "");
				const n = normName(name);
				if (n && !extra.has(`drug:${n}`)) extra.set(`drug:${n}`, v);
				const fw = firstWord(name);
				if (fw && !extra.has(`drug:${fw}`)) extra.set(`drug:${fw}`, v);
			}
			for (const [k, v] of extra.entries()) if (!m.has(k)) m.set(k, v);
			setTariff(m);
		})();
	}, [hospitalId]);
	const tariffOf = (rx) => {
		const raw = String(rx.medication || "").trim().toLowerCase();
		if (tariff.get(`drug:${raw}`) != null) return tariff.get(`drug:${raw}`);
		if (tariff.get(`service:${raw}`) != null) return tariff.get(`service:${raw}`);
		const n = normName(rx.medication);
		if (n && tariff.get(`drug:${n}`) != null) return tariff.get(`drug:${n}`);
		const fw = firstWord(rx.medication);
		if (fw && tariff.get(`drug:${fw}`) != null) return tariff.get(`drug:${fw}`);
		for (const [k, v] of tariff.entries()) {
			if (!k.startsWith("drug:")) continue;
			const tn = k.replace("drug:", "");
			if (tn && (n.includes(tn) || tn.includes(n))) return v;
		}
		return null;
	};
	const stockOfDrug = (med) => {
		if (!useStore) return 999999;
		const target = normName(med);
		const targetWords = target.split(" ").filter((w) => w.length > 3 && ![
			"tablet",
			"capsule",
			"syrup",
			"and"
		].includes(w));
		let best = 0;
		for (const x of drugs) {
			const n = normName(x.name);
			const stock = Number(x.quantity ?? x.stock_quantity ?? x.stock ?? 0);
			if (n === target || n.includes(target) || target.includes(n) || firstWord(x.name) === firstWord(med)) {
				best = Math.max(best, stock);
				continue;
			}
			const overlap = targetWords.filter((w) => n.includes(w)).length;
			if (targetWords.length > 0 && overlap >= Math.min(2, targetWords.length)) best = Math.max(best, stock);
		}
		return best;
	};
	const priceOf = (rx) => {
		if (Number(rx.unit_price_kobo) > 0) return Number(rx.unit_price_kobo);
		const t = tariffOf(rx);
		if (t != null && t > 0) return t;
		const d = drugs.find((x) => normName(x.name) === normName(rx.medication) || firstWord(x.name) === firstWord(rx.medication));
		if (d && Number(d.unit_price_kobo) > 0) return Number(d.unit_price_kobo);
		return 0;
	};
	const [busy, setBusy] = (0, import_react.useState)(null);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [loadError, setLoadError] = (0, import_react.useState)(null);
	const load = (0, import_react.useCallback)(async () => {
		if (!hospitalId) return;
		let rawData = null;
		let loadErr = null;
		const res1 = await supabase.from("hospital_prescriptions").select("id, encounter_id, medication, dosage, frequency, duration, quantity, instructions, status, unit_price_kobo, release_status, amount_due_kobo, amount_paid_kobo, payer_type, copay_percent, preauth_code, batch_number, pharmacy_vetted_at, pharmacy_note, route, created_at, nhis_vetting_status, nhis_approval_status, hmo_approval_status, approval_status, dispensed_at, dispensed_by, diagnosis, diagnosis_code").eq("hospital_id", hospitalId).order("created_at", { ascending: true });
		if (!res1.error) rawData = res1.data;
		else if (String(res1.error.message || "").toLowerCase().includes("column") || String(res1.error.message || "").toLowerCase().includes("does not exist") || String(res1.error.message || "").toLowerCase().includes("could not find")) {
			const res2 = await supabase.from("hospital_prescriptions").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: true });
			if (!res2.error) rawData = res2.data;
			else loadErr = res2.error;
		} else loadErr = res1.error;
		if (loadErr) {
			setLoading(false);
			setLoadError("Could not load prescriptions.");
			toast.error("Could not load prescriptions. Please retry.");
			return;
		}
		let prescriptions = (rawData ?? []).map((p) => ({
			...p,
			nhis_vetting_status: p.nhis_vetting_status || p.nhis_approval_status || p.approval_status || p.vetting_status || null,
			nhis_approval_status: p.nhis_approval_status || p.nhis_vetting_status || p.approval_status || p.vetting_status || null,
			hmo_approval_status: p.hmo_approval_status || null
		}));
		prescriptions = [...prescriptions].sort(byCreatedAsc);
		try {
			const { data: invs } = await supabase.from("hospital_invoices").select("id, encounter_id, status, total_kobo, amount_paid_kobo").eq("hospital_id", hospitalId).order("created_at", { ascending: true }).limit(200);
			const invIds = (invs ?? []).map((x) => x.id);
			let itemNamesByInvoice = /* @__PURE__ */ new Map();
			if (invIds.length) {
				const { data: items } = await supabase.from("hospital_invoice_items").select("invoice_id, service_name, name").in("invoice_id", invIds).limit(1e3);
				for (const it of items ?? []) {
					const arr = itemNamesByInvoice.get(it.invoice_id) || [];
					arr.push(String(it.service_name || it.name || ""));
					itemNamesByInvoice.set(it.invoice_id, arr);
				}
			}
			const paidDrugRxIds = /* @__PURE__ */ new Set();
			const unpaidDrugEncs = /* @__PURE__ */ new Set();
			for (const inv of invs ?? []) {
				const names = itemNamesByInvoice.get(inv.id) || [];
				const normNames = names.map((n) => normName(n));
				for (const p of prescriptions) {
					if (p.encounter_id !== inv.encounter_id) continue;
					const medNorm = normName(p.medication);
					const first = firstWord(p.medication);
					const matches = normNames.some((n) => n === medNorm || n.includes(medNorm) || medNorm.includes(n) || firstWord(n) === first);
					const fallback = names.length === 0;
					if (!matches && !fallback) continue;
					if (inv.status === "paid") paidDrugRxIds.add(p.id);
					else if ((inv.total_kobo ?? 0) > 0) unpaidDrugEncs.add(inv.encounter_id);
				}
			}
			if (paidDrugRxIds.size || unpaidDrugEncs.size) prescriptions = prescriptions.map((p) => {
				if (p.pharmacy_vetted_at && paidDrugRxIds.has(p.id) && p.status !== "dispensed" && p.status !== "requires_doctor_review") return {
					...p,
					release_status: "released",
					amount_paid_kobo: Math.max(p.amount_paid_kobo || 0, p.amount_due_kobo || 0)
				};
				if (p.pharmacy_vetted_at && unpaidDrugEncs.has(p.encounter_id) && p.release_status === "awaiting_vetting" && p.status !== "requires_doctor_review") return {
					...p,
					release_status: "awaiting_payment"
				};
				return p;
			});
		} catch {}
		const { data: drugRows } = await supabase.from("hospital_drugs").select("*").eq("hospital_id", hospitalId).order("name", { ascending: true }).limit(300);
		setDrugs(drugRows ?? []);
		const ids = [...new Set(prescriptions.map((p) => p.encounter_id))];
		if (!ids.length) {
			setRows([]);
			setScripts([]);
			setLoading(false);
			setLoadError(null);
			return;
		}
		const { data: enc, error: encounterError } = await supabase.from("hospital_encounters").select("id, stage, hospital_patient_id, diagnosis, diagnosis_code, chief_complaint, patient:hospital_patients(mrn, full_name, nhis_id, hmo_name, hmo_provider, payer_type, hmo_enrollee_id)").eq("hospital_id", hospitalId).in("id", ids).order("created_at", { ascending: true });
		if (encounterError) {
			setLoading(false);
			setLoadError("Could not load prescription visits.");
			toast.error("Could not load prescription visits. Please retry.");
			return;
		}
		let encRows = enc ?? [];
		try {
			const { data: dxRows } = await supabase.from("hospital_diagnoses").select("encounter_id, diagnosis_name, diagnosis, description, icd10_code").in("encounter_id", ids);
			const dxByEnc = /* @__PURE__ */ new Map();
			for (const d of dxRows ?? []) {
				const txt = [
					d.diagnosis_name,
					d.diagnosis,
					d.description
				].filter(Boolean).join(", ");
				if (!txt) continue;
				const prev = dxByEnc.get(d.encounter_id);
				dxByEnc.set(d.encounter_id, {
					text: prev ? prev.text + ", " + txt : txt,
					code: prev?.code || d.icd10_code || ""
				});
			}
			const rxByEnc = /* @__PURE__ */ new Map();
			for (const pr of prescriptions) if (pr.diagnosis) rxByEnc.set(pr.encounter_id, {
				text: String(pr.diagnosis).replace(/^\s*\|?\s*(Add:|ADD:|Dx:|Diagnosis:)?\s*/i, ""),
				code: pr.diagnosis_code || ""
			});
			encRows = encRows.map((e) => {
				const dx = dxByEnc.get(e.id);
				const rx = rxByEnc.get(e.id);
				return {
					...e,
					diagnosis: e.diagnosis || dx?.text || rx?.text || e.chief_complaint || null,
					diagnosis_code: e.diagnosis_code || dx?.code || rx?.code || null
				};
			});
		} catch {}
		setRows(encRows);
		setScripts(prescriptions);
		setLoading(false);
		setLoadError(null);
	}, [hospitalId]);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	(0, import_react.useEffect)(() => {
		if (!hospitalId) return;
		let timer = null;
		const reloadSoon = () => {
			if (vetModalRef.current) return;
			if (timer) clearTimeout(timer);
			timer = setTimeout(() => {
				if (!vetModalRef.current) load();
			}, 300);
		};
		const channel = supabase.channel(`pharmacy-live-${hospitalId}`).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "hospital_prescriptions",
			filter: `hospital_id=eq.${hospitalId}`
		}, reloadSoon).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "hospital_drugs",
			filter: `hospital_id=eq.${hospitalId}`
		}, reloadSoon).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "hospital_invoices",
			filter: `hospital_id=eq.${hospitalId}`
		}, reloadSoon).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "hospital_invoice_items",
			filter: `hospital_id=eq.${hospitalId}`
		}, reloadSoon).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "hospital_encounters",
			filter: `hospital_id=eq.${hospitalId}`
		}, reloadSoon).subscribe();
		const onFocus = () => {
			if (!vetModalRef.current) load();
		};
		const onVisible = () => {
			if (document.visibilityState === "visible" && !vetModalRef.current) load();
		};
		window.addEventListener("focus", onFocus);
		document.addEventListener("visibilitychange", onVisible);
		return () => {
			if (timer) clearTimeout(timer);
			window.removeEventListener("focus", onFocus);
			document.removeEventListener("visibilitychange", onVisible);
			supabase.removeChannel(channel);
		};
	}, [hospitalId, load]);
	const checkStore = async (rx) => {
		if (!hospitalId || busy) return;
		const encounter = rows.find((row) => row.id === rx.encounter_id);
		if (!encounter) return;
		const batch = rx.batch_number || `RX-${rx.encounter_id}`;
		const items = scripts.filter((item) => item.encounter_id === rx.encounter_id && (item.batch_number || `RX-${item.encounter_id}`) === batch && needsVetLocal(item));
		const toVet = items.length ? items : [rx];
		const pat = encounter.patient;
		const payer = getPayer(toVet[0], pat);
		const priced = [...toVet].sort(byCreatedAsc).map((it) => ({
			it,
			unit: priceOf(it),
			qty: it.quantity ?? 1,
			stock: stockOfDrug(it.medication)
		}));
		const missingPrice = priced.filter((x) => x.unit <= 0);
		if (missingPrice.length) toast.error(`No price for: ${missingPrice.map((x) => cleanMed(x.it.medication)).join(", ")} - Pharmacy can type the price in the vetting page. Enter price and confirm.`);
		const edits = {};
		for (const p of priced) {
			const s = !useStore ? "available" : p.stock <= 0 ? "available" : p.stock < p.qty ? "low_stock" : "available";
			edits[p.it.id] = {
				stock_status: s,
				substitute: "",
				quantity: p.qty,
				unit: p.unit,
				originalUnit: p.unit
			};
		}
		setVetEdits(edits);
		setVetNotes("");
		setVetModal({
			rx,
			items: toVet,
			priced,
			payer,
			pat
		});
	};
	const setVetEdit = (id, field, value) => setVetEdits((s) => ({
		...s,
		[id]: {
			...s[id],
			[field]: value
		}
	}));
	const vetTotals = (0, import_react.useMemo)(() => {
		if (!vetModal) return {
			full: 0,
			sent: 0,
			back: 0,
			patientPays: 0
		};
		let full = 0, sent = 0, back = 0;
		for (const p of vetModal.priced) {
			const e = vetEdits[p.it.id];
			if (!e) continue;
			const line = e.quantity * e.unit;
			full += line;
			if (e.stock_status === "available" || e.stock_status === "low_stock") sent += line;
			else back += line;
		}
		const patientPays = vetModal.payer === "nhis" ? Math.round(sent * .1) : vetModal.payer === "hmo" ? 0 : sent;
		return {
			full,
			sent,
			back,
			patientPays
		};
	}, [vetModal, vetEdits]);
	const confirmVet = async () => {
		if (!vetModal || !hospitalId) return;
		const { rx, priced, payer } = vetModal;
		for (const p of priced) {
			const e = vetEdits[p.it.id];
			if (!e) continue;
			if (e.stock_status === "substitute" && !e.substitute.trim()) {
				toast.error(`Enter substitute drug for: ${cleanMed(p.it.medication)}`);
				return;
			}
			if (!Number.isInteger(e.quantity) || e.quantity < 1) {
				toast.error(`Enter valid quantity for: ${cleanMed(p.it.medication)}`);
				return;
			}
			if (!Number.isFinite(e.unit) || e.unit < 0) {
				toast.error(`Enter valid price for: ${cleanMed(p.it.medication)}`);
				return;
			}
		}
		const sentCount = priced.filter((p) => ["available", "low_stock"].includes(vetEdits[p.it.id]?.stock_status)).length;
		const backCount = priced.length - sentCount;
		setVetBusy(true);
		try {
			const { data: fresh, error: freshErr } = await supabase.from("hospital_prescriptions").select("id, medication, batch_number").eq("hospital_id", hospitalId).eq("encounter_id", rx.encounter_id);
			if (freshErr) throw new Error("Could not reload prescriptions. Close and click CHECK STORE again.");
			const freshBatch = fresh?.find((f) => f.id === rx.id)?.batch_number || rx.batch_number || `RX-${rx.encounter_id}`;
			const values = priced.map(({ it }) => {
				const e = vetEdits[it.id];
				return {
					id: (fresh?.find((f) => cleanMed(f.medication) === cleanMed(it.medication)) || fresh?.find((f) => f.id === it.id))?.id || it.id,
					quantity: e.quantity,
					unit_price_kobo: e.unit,
					stock_status: e.stock_status,
					substitute: e.substitute
				};
			});
			if (useStore) {
				const { error: rpcErr } = await supabase.rpc("hms_vet_pharmacy_batch", {
					_hospital_id: hospitalId,
					_encounter_id: rx.encounter_id,
					_batch_number: freshBatch,
					_items: values,
					_notes: vetNotes
				});
				if (rpcErr) {
					if (String(rpcErr.message || "").toLowerCase().includes("batch changed")) {
						setVetModal(null);
						await load();
						throw new Error("Batch changed - reloaded fresh. Please click CHECK STORE again.");
					}
					if (!String(rpcErr.message || "").toLowerCase().includes("already")) throw new Error(rpcErr.message);
				}
			}
			for (const v of values) {
				const isBack = v.stock_status === "out_of_stock" || v.stock_status === "substitute";
				const due = !(v.stock_status === "available" || v.stock_status === "low_stock") ? 0 : payer === "nhis" ? Math.round(v.unit_price_kobo * v.quantity * .1) : payer === "hmo" ? 0 : Math.round(v.unit_price_kobo * v.quantity);
				const copayPct = payer === "nhis" ? 10 : 0;
				await supabase.from("hospital_prescriptions").update({
					pharmacy_vetted_at: (/* @__PURE__ */ new Date()).toISOString(),
					pharmacy_note: vetNotes || (v.stock_status === "substitute" ? `Substitute suggested: ${v.substitute}` : v.stock_status === "out_of_stock" ? "Out of stock - back to Doctor" : null),
					status: isBack ? "requires_doctor_review" : "active",
					release_status: isBack ? "awaiting_vetting" : payer === "hmo" ? "vetted" : "awaiting_payment",
					unit_price_kobo: v.unit_price_kobo,
					quantity: v.quantity,
					amount_due_kobo: due,
					payer_type: payer,
					copay_percent: copayPct
				}).eq("id", v.id).eq("hospital_id", hospitalId);
			}
			const { sent, patientPays } = vetTotals;
			if (payer === "hmo") toast.success(`Vetting done. ${sentCount} approved for HMO - Patient pays ₦0 - Ready to DISPENSE now${backCount ? ` - ${backCount} back to Doctor` : ""}.`);
			else if (payer !== "hmo" && sentCount > 0 && sent > 0) {
				const { data: existing } = await supabase.from("hospital_invoices").select("id").eq("hospital_id", hospitalId).eq("encounter_id", rx.encounter_id).neq("status", "paid").limit(1);
				if (!existing || existing.length === 0) {
					const { data: inv, error: invErr } = await supabase.from("hospital_invoices").insert({
						hospital_id: hospitalId,
						encounter_id: rx.encounter_id,
						total_kobo: patientPays,
						amount_paid_kobo: 0,
						status: "unpaid"
					}).select("id").single();
					if (invErr) throw new Error(`Vetted BUT invoice NOT created: ${invErr.message}`);
					const lines = priced.filter((p) => ["available", "low_stock"].includes(vetEdits[p.it.id]?.stock_status)).map((p) => {
						const e = vetEdits[p.it.id];
						return {
							invoice_id: inv.id,
							service_name: cleanMed(p.it.medication),
							name: cleanMed(p.it.medication),
							unit_price_kobo: e.unit,
							amount_kobo: e.unit * e.quantity,
							quantity: e.quantity
						};
					});
					if (lines.length) await supabase.from("hospital_invoice_items").insert(lines);
					toast.success(`Vetting done. ${sentCount} sent to Cashier - Patient pays ${payer === "nhis" ? "10% ₦" + (patientPays / 100).toLocaleString() : "₦" + (patientPays / 100).toLocaleString()}${backCount ? ` - ${backCount} back to Doctor` : ""}.`);
				} else toast.success(`Vetting done. Invoice already exists. ${backCount ? `${backCount} back to Doctor.` : ""}`);
			} else if (sentCount === 0) toast.success(`Vetting done. All ${backCount} drug(s) sent back to Doctor - nothing to bill.`);
			else toast.success(`Vetting done. ${sentCount} sent to Cashier. ${backCount} back to Doctor.`);
			setVetModal(null);
			await load();
			if (payer === "hmo") setTab("paid");
			else if (sentCount > 0) setTab("pending");
		} catch (e) {
			toast.error(e.message);
		} finally {
			setVetBusy(false);
		}
	};
	const vetModalJSX = vetModal ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-3 sm:p-4",
		onClick: () => !vetBusy && setVetModal(null),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-white rounded-2xl max-w-4xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden",
			onClick: (e) => e.stopPropagation(),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-[#0056D2] text-white px-4 sm:px-5 py-4 shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-between items-start gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0 flex-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-[11px] font-black tracking-widest opacity-80",
									children: ["CHECK STORE ", vetModal.payer === "nhis" ? "- 10% TO CASHIER" : vetModal.payer === "hmo" ? "- HMO - ₦0" : "- 100% TO CASHIER"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "font-black text-lg leading-tight mt-1 truncate",
									children: [
										vetModal.pat?.full_name,
										" - MRN: ",
										vetModal.pat?.mrn || "-"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-xs font-bold mt-1 opacity-90",
									children: [
										vetModal.payer.toUpperCase(),
										" ",
										vetModal.pat?.nhis_id ? ` - NHIS ID: ${vetModal.pat.nhis_id}` : "",
										" ",
										vetModal.pat?.hmo_name ? ` - ${vetModal.pat.hmo_name}` : ""
									]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => !vetBusy && setVetModal(null),
							className: "bg-white text-black font-black text-sm leading-none px-3 py-2 rounded-lg shrink-0",
							children: "X CLOSE"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid sm:grid-cols-2 gap-2 mt-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: `rounded-lg px-3 py-2.5 text-xs font-bold flex items-center gap-2 ${useStore ? "bg-emerald-100 text-emerald-900" : "bg-amber-100 text-amber-900"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Store, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: useStore ? "Store is ON - Vetting will use store and record stock." : "Store is OFF - Vetting will NOT use store and will NOT deduct stock." })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-white text-black rounded-lg px-3 py-2.5 text-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-black",
									children: "Diagnosis: "
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-bold",
									children: rows.find((r) => r.id === vetModal.rx.encounter_id)?.diagnosis || rows.find((r) => r.id === vetModal.rx.encounter_id)?.chief_complaint || "- Not recorded by Doctor"
								}),
								rows.find((r) => r.id === vetModal.rx.encounter_id)?.diagnosis_code ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "ml-2 text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full font-bold",
									children: rows.find((r) => r.id === vetModal.rx.encounter_id).diagnosis_code
								}) : null
							]
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-4 overflow-y-auto flex-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between mb-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs font-black text-gray-500 tracking-widest",
								children: "STEP 1 - CHECK EACH DRUG - EDIT PRICE IF NEEDED"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-xs font-bold text-gray-500",
								children: [vetModal.priced.length, " drug(s)"]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "bg-blue-50 border border-blue-200 rounded-xl px-3 py-2 text-xs font-bold text-blue-900 mb-3",
							children: "Pharmacy can edit the Unit Price below before sending to Cashier. For NHIS, Cashier will charge 10% of the EDITED price. Tap the price box, type new price, then CONFIRM."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-3",
							children: vetModal.priced.map(({ it, stock }) => {
								const e = vetEdits[it.id];
								if (!e) return null;
								const isBack = e.stock_status === "out_of_stock" || e.stock_status === "substitute";
								const priceEdited = e.unit !== e.originalUnit;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: `rounded-2xl border-2 p-4 ${isBack ? "border-amber-400 bg-amber-50" : "border-blue-200 bg-white"}`,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-wrap justify-between gap-2 items-start",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "min-w-0 flex-1",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "font-black text-base leading-tight",
														children: cleanMed(it.medication)
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "text-xs text-gray-600 font-medium mt-1",
														children: [
															it.dosage,
															it.frequency,
															it.duration,
															it.instructions
														].filter(Boolean).join(" - ") || "-"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "text-xs mt-1.5",
														children: useStore ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
															"Store stock: ",
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [stock, " in store"] }),
															" - Doctor ordered: ",
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: it.quantity ?? 1 })
														] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
															"Store: ",
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "OFF - Not checked" }),
															" - Doctor ordered: ",
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: it.quantity ?? 1 })
														] })
													})
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: `text-xs font-black px-3 py-1.5 rounded-full shrink-0 ${e.stock_status === "available" ? "bg-emerald-600 text-white" : e.stock_status === "low_stock" ? "bg-amber-500 text-white" : "bg-red-600 text-white"}`,
												children: e.stock_status === "available" ? "WILL GO TO CASHIER" : e.stock_status === "low_stock" ? "LOW STOCK - WILL GO TO CASHIER" : e.stock_status === "out_of_stock" ? "BACK TO DOCTOR" : "SUBSTITUTE - BACK TO DOCTOR"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "grid grid-cols-2 md:grid-cols-4 gap-3 mt-4",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
													className: "text-xs font-black text-gray-700 uppercase",
													children: "Availability"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
													value: e.stock_status,
													onChange: (ev) => setVetEdit(it.id, "stock_status", ev.target.value),
													className: "w-full mt-1 rounded-lg border-2 border-blue-300 bg-white p-3 text-sm font-black",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
															value: "available",
															children: "Available - Send to Cashier"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
															value: "low_stock",
															children: "Low Stock - Still Dispense"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
															value: "out_of_stock",
															children: "Out of Stock - Back to Doctor"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
															value: "substitute",
															children: "Substitute - Back to Doctor"
														})
													]
												})] }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
													className: "text-xs font-black text-gray-700 uppercase",
													children: "Qty to Dispense"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
													type: "number",
													min: 1,
													value: e.quantity,
													onChange: (ev) => setVetEdit(it.id, "quantity", Number(ev.target.value)),
													className: "mt-1 rounded-lg border-2 p-3 font-black text-center"
												})] }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "col-span-2 md:col-span-1",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
															className: "text-xs font-black text-gray-700 uppercase flex items-center gap-1",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PencilLine, { className: "w-3 h-3" }), " Edit Unit Price ₦"]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "relative mt-1",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "absolute left-3 top-3 text-sm font-black text-gray-500",
																children: "₦"
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
																type: "number",
																min: 0,
																step: "0.01",
																value: e.unit / 100,
																onChange: (ev) => setVetEdit(it.id, "unit", Math.round(Number(ev.target.value) * 100)),
																className: `rounded-lg border-2 p-3 pl-7 font-black text-center ${priceEdited ? "border-amber-500 bg-amber-50" : "border-blue-300"}`
															})]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "text-xs mt-1 flex items-center gap-1 flex-wrap",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																className: "text-gray-500",
																children: ["Tariff: ", naira(e.originalUnit)]
															}), priceEdited ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "bg-amber-500 text-white px-1.5 py-0.5 rounded-full font-black",
																children: "EDITED"
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
																type: "button",
																onClick: () => setVetEdit(it.id, "unit", e.originalUnit),
																className: "text-blue-700 font-black underline",
																children: "Reset"
															})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "text-gray-400",
																children: "- Tap to edit"
															})]
														})
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
													className: "text-xs font-black text-gray-700 uppercase",
													children: "Line Total"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "mt-1 rounded-lg border-2 bg-gray-50 p-3 text-sm font-black text-center",
													children: [
														naira(e.quantity * e.unit),
														" ",
														isBack && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "block text-xs font-bold text-amber-700",
															children: "Not billed - back to Doctor"
														}),
														!isBack && vetModal.payer === "nhis" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "block text-xs font-bold text-blue-700",
															children: ["Patient pays 10% = ", naira(Math.round(e.quantity * e.unit * .1))]
														})
													]
												})] })
											]
										}),
										e.stock_status === "substitute" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												className: "text-xs font-black text-amber-800 uppercase",
												children: "Suggest Alternative Drug for Doctor"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												placeholder: "e.g. Paracetamol 500mg instead",
												value: e.substitute,
												onChange: (ev) => setVetEdit(it.id, "substitute", ev.target.value),
												className: "mt-1 rounded-lg border-2 border-amber-400 bg-white p-3"
											})]
										}),
										e.stock_status === "out_of_stock" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-amber-700 mt-2 font-bold",
											children: "This drug will be sent back to Doctor. Patient will NOT be charged for it."
										})
									]
								}, it.id);
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-xs font-black text-gray-700 uppercase",
								children: "Step 2 - Pharmacy Notes (optional)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								value: vetNotes,
								onChange: (e) => setVetNotes(e.target.value),
								placeholder: "e.g. Ciprofloxacin out of stock - suggested Amoxicillin.",
								className: "w-full mt-1 rounded-xl border-2 p-3 text-sm min-h-[80px]"
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "border-t bg-gray-50 px-4 py-3 shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 md:grid-cols-4 gap-2 text-center",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-white rounded-xl p-3 border-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xs text-gray-600 font-bold",
									children: "Full (All Drugs)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-black text-base",
									children: naira(vetTotals.full)
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-emerald-50 rounded-xl p-3 border-2 border-emerald-300",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-xs text-gray-600 font-bold",
									children: [
										"To Cashier (",
										vetModal.priced.filter((p) => ["available", "low_stock"].includes(vetEdits[p.it.id]?.stock_status)).length,
										" drugs)"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-black text-emerald-700 text-base",
									children: naira(vetTotals.sent)
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-amber-50 rounded-xl p-3 border-2 border-amber-300",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-xs text-gray-600 font-bold",
									children: [
										"Back to Doctor (",
										vetModal.priced.filter((p) => ["out_of_stock", "substitute"].includes(vetEdits[p.it.id]?.stock_status)).length,
										" drugs)"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "font-black text-amber-700 text-base",
									children: [naira(vetTotals.back), " - Not Billed"]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-blue-50 rounded-xl p-3 border-2 border-blue-400",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xs text-gray-600 font-bold",
										children: vetModal.payer === "nhis" ? "Patient Pays 10% at Cashier" : vetModal.payer === "hmo" ? "Patient Pays (HMO = ₦0)" : "Patient Pays 100%"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-black text-[#0056D2] text-lg",
										children: naira(vetTotals.patientPays)
									}),
									vetModal.payer === "nhis" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-xs text-gray-600",
										children: ["NHIS covers ", naira(vetTotals.sent - vetTotals.patientPays)]
									}),
									vetModal.payer === "hmo" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-xs text-gray-600",
										children: ["HMO covers ", naira(vetTotals.sent)]
									})
								]
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-3 mt-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: vetBusy,
							onClick: () => setVetModal(null),
							className: "flex-1 bg-slate-900 text-white rounded-full py-3.5 text-sm font-black disabled:opacity-50",
							children: "CANCEL"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: vetBusy,
							onClick: confirmVet,
							className: "flex-[2] bg-[#0056D2] text-white rounded-full py-3.5 text-sm font-black shadow-lg disabled:opacity-50",
							children: vetBusy ? "VETTING..." : `CONFIRM VETTING - ${vetModal.priced.filter((p) => ["available", "low_stock"].includes(vetEdits[p.it.id]?.stock_status)).length} TO CASHIER ${naira(vetTotals.patientPays)} - ${vetModal.priced.filter((p) => ["out_of_stock", "substitute"].includes(vetEdits[p.it.id]?.stock_status)).length} BACK TO DOCTOR`
						})]
					})]
				})
			]
		})
	}) : null;
	const todayRx = (0, import_react.useMemo)(() => [...scripts.filter((s) => String(s.created_at || "").slice(0, 10) === todayStr)].sort(byCreatedAsc), [scripts, todayStr]);
	const needsVetting = (0, import_react.useMemo)(() => [...scripts.filter(needsVetLocal)].sort(byCreatedAsc), [scripts]);
	const pendingDispense = (0, import_react.useMemo)(() => [...scripts.filter(isPendingLocal)].sort(byCreatedAsc), [scripts]);
	const paidDispensed = (0, import_react.useMemo)(() => [...scripts.filter((s) => isPaidLocal(s) && !finishedIds.includes(s.encounter_id) && !isFinishedEncounter(rows.find((e) => e.id === s.encounter_id)))].sort(byCreatedAsc), [
		scripts,
		finishedIds,
		rows
	]);
	const dispensedToday = (0, import_react.useMemo)(() => scripts.filter((s) => s.status === "dispensed" && String(s.created_at || "").slice(0, 10) === todayStr).length, [scripts, todayStr]);
	const statOrders = scripts.filter((s) => String(s.route || "").toLowerCase() === "iv" || String(s.route || "").toLowerCase() === "im").length;
	const stockOf = (d) => Number(d.quantity ?? d.stock_quantity ?? d.stock ?? 0);
	const lowStock = (0, import_react.useMemo)(() => drugs.filter((d) => stockOf(d) > 0 && stockOf(d) <= 10), [drugs]);
	const outOfStock = (0, import_react.useMemo)(() => drugs.filter((d) => stockOf(d) <= 0), [drugs]);
	const expiring = (0, import_react.useMemo)(() => {
		const in60 = /* @__PURE__ */ new Date();
		in60.setDate(in60.getDate() + 60);
		return drugs.filter((d) => {
			const e = d.expiry_date || d.expires_at;
			if (!e) return false;
			const dt = new Date(e);
			return dt <= in60 && dt >= /* @__PURE__ */ new Date();
		});
	}, [drugs]);
	const stockValue = (0, import_react.useMemo)(() => drugs.reduce((t, d) => t + stockOf(d) * Number(d.unit_price_kobo || 0), 0), [drugs]);
	const trend = (0, import_react.useMemo)(() => {
		const out = [];
		for (let i = 6; i >= 0; i--) {
			const d = /* @__PURE__ */ new Date();
			d.setDate(d.getDate() - i);
			const key = d.toISOString().slice(0, 10);
			const day = scripts.filter((s) => String(s.created_at || "").slice(0, 10) === key);
			out.push({
				label: d.toLocaleDateString("en-NG", { weekday: "short" }),
				count: day.filter((s) => s.status === "dispensed").length,
				total: day.length
			});
		}
		return out;
	}, [scripts]);
	const maxTrend = Math.max(1, ...trend.map((t) => t.total));
	const revenueByPayer = (0, import_react.useMemo)(() => {
		const billed = {};
		for (const s of scripts) {
			const payer = getPayer(s, rows.find((e) => e.id === s.encounter_id)?.patient);
			const k = payer === "nhis" ? "NHIS" : payer === "hmo" ? "HMO" : "Private";
			billed[k] = (billed[k] || 0) + Number(s.amount_due_kobo || 0);
		}
		return billed;
	}, [scripts, rows]);
	const totalBilled = Object.values(revenueByPayer).reduce((a, b) => a + b, 0);
	const historyGrouped = (0, import_react.useMemo)(() => {
		const dispensed = scripts.filter((s) => s.status === "dispensed");
		const map = /* @__PURE__ */ new Map();
		for (const s of dispensed) {
			const enc = rows.find((e) => e.id === s.encounter_id);
			const pat = enc?.patient;
			const key = s.encounter_id;
			if (!map.has(key)) map.set(key, {
				encId: key,
				enc,
				pat,
				items: [],
				created_at: s.created_at || "",
				dispensed_at: s.dispensed_at || s.created_at || ""
			});
			map.get(key).items.push(s);
			if (String(s.created_at || "") < String(map.get(key).created_at || "")) map.get(key).created_at = s.created_at;
		}
		for (const encId of finishedIds) {
			if (map.has(encId)) continue;
			const enc = rows.find((e) => e.id === encId);
			if (!enc) continue;
			const items = scripts.filter((s) => s.encounter_id === encId);
			if (!items.length) continue;
			map.set(encId, {
				encId,
				enc,
				pat: enc.patient,
				items,
				created_at: items[0]?.created_at || "",
				dispensed_at: items[0]?.created_at || ""
			});
		}
		for (const g of map.values()) g.items = [...g.items].sort(byCreatedAsc);
		return [...map.values()].filter((g) => {
			if (!inDateRange(g.dispensed_at || g.created_at)) return false;
			if (!searchText) return true;
			const q = searchText.toLowerCase();
			return `${g.pat?.full_name || ""} ${g.pat?.mrn || ""} ${g.items.map((x) => x.medication).join(" ")}`.toLowerCase().includes(q);
		}).sort((a, b) => new Date(a.dispensed_at || a.created_at).getTime() - new Date(b.dispensed_at || b.created_at).getTime());
	}, [
		scripts,
		rows,
		searchText,
		dateFrom,
		dateTo,
		dateFilterOn,
		finishedIds
	]);
	const visibleScripts = [...scripts.filter((rx) => tab === "new" ? needsVetLocal(rx) : tab === "paid" ? isPaidLocal(rx) && !isTrulyDone(rx) : tab === "pending" ? isPendingLocal(rx) : true).filter((rx) => {
		if (!searchText) return true;
		const pat = rows.find((e) => e.id === rx.encounter_id)?.patient;
		return `${rx.medication} ${pat?.full_name || ""} ${pat?.mrn || ""}`.toLowerCase().includes(searchText.toLowerCase());
	})].sort(byCreatedAsc);
	const earliestByEncounter = (0, import_react.useMemo)(() => {
		const m = /* @__PURE__ */ new Map();
		for (const s of scripts) {
			const cur = m.get(s.encounter_id);
			if (!cur || String(s.created_at || "") < cur) m.set(s.encounter_id, String(s.created_at || ""));
		}
		return m;
	}, [scripts]);
	const visibleRowsUnsorted = rows.filter((row) => {
		if (tab !== "history" && tab !== "dashboard" && isFinishedEncounter(row)) {
			if (!scripts.some((s) => s.encounter_id === row.id && !isTrulyDone(s))) return false;
		}
		return visibleScripts.some((rx) => rx.encounter_id === row.id);
	}).filter((row) => {
		if (!searchText) return true;
		return `${row.patient?.full_name || ""} ${row.patient?.mrn || ""}`.toLowerCase().includes(searchText.toLowerCase());
	});
	const visibleRows = (0, import_react.useMemo)(() => {
		const arr = [...visibleRowsUnsorted];
		arr.sort((a, b) => String(earliestByEncounter.get(a.id) || "").localeCompare(String(earliestByEncounter.get(b.id) || "")));
		return arr;
	}, [visibleRowsUnsorted, earliestByEncounter]);
	const selectedEncounter = rows.find((r) => r.id === selectedEncounterId) || null;
	const selectedItems = selectedEncounter ? [...scripts.filter((s) => s.encounter_id === selectedEncounter.id)].sort(byCreatedAsc) : [];
	const selectedAllDone = selectedItems.length > 0 && selectedItems.every((i) => isTrulyDone(i));
	const selectedNotDispensed = selectedItems.filter((i) => !isTrulyDone(i));
	async function dispenseOne(item) {
		if (!hospitalId) return false;
		const encPat = rows.find((r) => r.id === item.encounter_id)?.patient;
		const payerNow = getPayer(item, encPat);
		if (payerNow === "nhis") {
			if (useStore && !item.pharmacy_vetted_at) {
				toast.error(`${cleanMed(item.medication)}: NHIS 10% not yet calculated. Click CHECK STORE first to send to Cashier.`);
				return false;
			}
			if (!isPaidLocal(item)) {
				toast.error(`${cleanMed(item.medication)}: NHIS patient must pay 10% copay ${naira(item.amount_due_kobo || 0)} at Cashier first.`);
				return false;
			}
		}
		if (payerNow === "private") {
			if (useStore && !item.pharmacy_vetted_at && !["paid", "released"].includes(item.release_status)) {
				toast.error(`${cleanMed(item.medication)}: Private patient must be vetted + paid at Cashier first. Click CHECK STORE.`);
				return false;
			}
			if (!isPaidLocal(item) && (item.amount_due_kobo || 0) > 0) {
				toast.error(`${cleanMed(item.medication)}: Private patient must pay ${naira(item.amount_due_kobo || 0)} at Cashier first.`);
				return false;
			}
		}
		const attempt = async () => supabase.rpc("hms_dispense_prescription", {
			_rx_id: item.id,
			_hospital_id: hospitalId
		});
		let { error } = await attempt();
		if (!error) return true;
		const msg = String(error?.message || "");
		if (!(isHmoApprovedRx(item) || isPaidLocal(item) || canDispenseLocal(item) || !useStore && isPaidLocal(item) || [
			"vetted",
			"released",
			"paid",
			"partial",
			"awaiting_payment",
			"dispensed"
		].includes(item.release_status) || !!item.pharmacy_vetted_at || (item.amount_due_kobo || 0) <= 0)) {
			toast.error(`${cleanMed(item.medication)}: ${msg}`);
			return false;
		}
		await supabase.from("hospital_prescriptions").update({
			pharmacy_vetted_at: (/* @__PURE__ */ new Date()).toISOString(),
			nhis_vetting_status: "approved",
			vetting_note: "Auto-approved by Pharmacy - HMO vetted, dispense only",
			release_status: "vetted"
		}).eq("id", item.id).eq("hospital_id", hospitalId);
		if (!(await attempt()).error) return true;
		const { error: directErr } = await supabase.from("hospital_prescriptions").update({
			status: "dispensed",
			dispensed_at: (/* @__PURE__ */ new Date()).toISOString(),
			pharmacy_vetted_at: (/* @__PURE__ */ new Date()).toISOString(),
			nhis_vetting_status: "approved",
			release_status: "released",
			vetting_note: "Dispensed by Pharmacy - direct fallback"
		}).eq("id", item.id).eq("hospital_id", hospitalId);
		if (directErr) {
			toast.error(`${cleanMed(item.medication)}: ${directErr.message}`);
			return false;
		}
		if (useStore) try {
			const qty = item.quantity ?? 1;
			const match = drugs.find((d) => normName(d.name) === normName(item.medication) || firstWord(d.name) === firstWord(item.medication));
			if (match) {
				const cur = Number(match.quantity ?? match.stock_quantity ?? match.stock ?? 0);
				await supabase.from("hospital_drugs").update({ quantity: Math.max(0, cur - qty) }).eq("id", match.id).eq("hospital_id", hospitalId);
			}
		} catch {}
		return true;
	}
	async function dispense(item) {
		if (!hospitalId) return;
		if (busy) return;
		setBusy(item.id);
		try {
			if (await dispenseOne(item)) toast.success(`${cleanMed(item.medication)} dispensed`);
			await load();
		} catch {
			toast.error("Could not confirm dispensing. Check the prescription before retrying.");
		} finally {
			setBusy(null);
		}
	}
	async function billRx(item) {
		if (!hospitalId) return;
		const unit = priceOf(item);
		if (unit <= 0) {
			toast.error(`No price for ${item.medication} in the hospital tariff. Ask the hospital admin to add it.`);
			return;
		}
		setBusy(item.id);
		const { error } = await supabase.rpc("hms_bill_prescription", {
			_rx_id: item.id,
			_unit_price_kobo: unit
		});
		setBusy(null);
		if (error) {
			toast.error(error.message);
			return;
		}
		toast.success("Bill sent to the cashier");
		await load();
	}
	async function billAll(encounterId) {
		if (!hospitalId) return;
		const pending = scripts.filter((s) => s.encounter_id === encounterId && s.release_status === "awaiting_bill" && !needsVetLocal(s) && ![
			"dispensed",
			"requires_doctor_review",
			"rejected_nhis"
		].includes(s.status));
		if (!pending.length) return;
		const priced = [];
		const missing = [];
		for (const rx of pending) {
			const k = priceOf(rx);
			if (k <= 0) missing.push(rx.medication);
			else priced.push({
				rx,
				kobo: k
			});
		}
		if (missing.length) {
			toast.error(`Not in the hospital tariff (ask admin to add): ${missing.join(", ")}`);
			return;
		}
		setBusy(encounterId);
		let total = 0;
		for (const { rx, kobo } of priced) {
			const { error } = await supabase.rpc("hms_bill_prescription", {
				_rx_id: rx.id,
				_unit_price_kobo: kobo
			});
			if (error) {
				setBusy(null);
				toast.error(`${rx.medication}: ${error.message}`);
				await load();
				return;
			}
			total += kobo * (rx.quantity && rx.quantity > 0 ? rx.quantity : 1);
		}
		setBusy(null);
		toast.success(`${priced.length} drugs billed together - ₦${(total / 100).toLocaleString()} sent to the cashier`);
		await load();
	}
	async function finishVisit(encounterId, patientId) {
		if (!hospitalId) return;
		if (busy) return;
		const encRx = scripts.filter((s) => s.encounter_id === encounterId);
		const stillNeedsVet = encRx.filter((s) => needsVetLocal(s));
		if (stillNeedsVet.length > 0 && useStore) {
			toast.error(`Still ${stillNeedsVet.length} drug(s) need CHECK STORE first: ${stillNeedsVet.map((s) => cleanMed(s.medication)).join(", ")}`);
			return;
		}
		if (stillNeedsVet.length > 0 && !useStore) {
			for (const s of stillNeedsVet) {
				const pat = rows.find((r) => r.id === encounterId)?.patient;
				const payer = getPayer(s, pat);
				const unit = priceOf(s);
				const total = unit * (s.quantity ?? 1);
				const due = payer === "nhis" ? Math.round(total * .1) : payer === "hmo" ? 0 : total;
				await supabase.from("hospital_prescriptions").update({
					pharmacy_vetted_at: (/* @__PURE__ */ new Date()).toISOString(),
					amount_due_kobo: due,
					unit_price_kobo: unit,
					payer_type: payer,
					copay_percent: payer === "nhis" ? 10 : 0,
					release_status: payer === "hmo" ? "vetted" : "awaiting_payment"
				}).eq("id", s.id).eq("hospital_id", hospitalId);
			}
			await load();
		}
		setBusy(encounterId);
		try {
			for (const s of encRx) if (isHmoApprovedRx(s) && !s.pharmacy_vetted_at) await supabase.from("hospital_prescriptions").update({
				pharmacy_vetted_at: (/* @__PURE__ */ new Date()).toISOString(),
				nhis_vetting_status: "approved",
				release_status: "vetted"
			}).eq("id", s.id).eq("hospital_id", hospitalId);
			const toDispense = encRx.filter((s) => !isTrulyDone(s) && (canDispenseLocal(s) || !useStore && isPaidLocal(s) || isHmoApprovedRx(s)));
			if (toDispense.length > 0) {
				toast.info(`Dispensing ${toDispense.length} remaining drug(s) before finishing...`);
				for (const item of toDispense) if (!await dispenseOne(item)) {
					setBusy(null);
					await load();
					return;
				}
			}
			await load();
			const { data: freshRows } = await supabase.from("hospital_prescriptions").select("id, status").eq("hospital_id", hospitalId).eq("encounter_id", encounterId);
			const stillOpen = (freshRows || []).filter((r) => ![
				"dispensed",
				"requires_doctor_review",
				"rejected_nhis"
			].includes(r.status));
			if (stillOpen.length > 0) {
				toast.error(`Still ${stillOpen.length} drug(s) not dispensed. Click DISPENSE on each one first, then FINISH VISIT.`);
				setBusy(null);
				return;
			}
			const hasInjection = encRx.some((s) => [
				"iv",
				"im",
				"sc",
				"infusion"
			].includes(String(s.route ?? "").toLowerCase()));
			let admitted = false;
			if (patientId) {
				const { data } = await supabase.from("hospital_admissions").select("id").eq("hospital_id", hospitalId).eq("hospital_patient_id", patientId).in("status", ["admitted", "observation"]).limit(1);
				admitted = (data?.length ?? 0) > 0;
			}
			const { error } = await supabase.from("hospital_encounters").update({
				stage: "completed",
				status: "completed"
			}).eq("id", encounterId).eq("hospital_id", hospitalId);
			if (error) {
				toast.error(error.message);
				setBusy(null);
				return;
			}
			markFinishedLocal(encounterId);
			setSelectedEncounterId(null);
			setBusy(null);
			await load();
			if (hasInjection) toast.success("All drugs dispensed - IV/infusion doses sent to Injection and IV - Visit finished");
			else if (admitted) toast.success("All drugs dispensed - patient stays on admission - Visit finished");
			else toast.success("All drugs dispensed - Visit finished");
			setTab("history");
		} catch {
			toast.error("Could not finish visit. Try again.");
			setBusy(null);
		}
	}
	const openPatient = (encounterId) => setSelectedEncounterId(encounterId);
	const backToList = () => setSelectedEncounterId(null);
	if (selectedEncounter) {
		const pat = selectedEncounter.patient;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(HospitalPortalShell, {
			ctx,
			title: "Pharmacy",
			description: "Patient prescription detail.",
			allowed: ["pharmacist"],
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StaffSessionBanner, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `rounded-xl px-3 py-2 text-xs font-bold flex gap-2 items-center mb-3 ${useStore ? "bg-emerald-50 border border-emerald-300 text-emerald-800" : "bg-amber-50 border border-amber-300 text-amber-800"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Store, { className: "w-4 h-4" }), useStoreLoading ? "Loading store setting..." : useStore ? "Store is ON - Admin controls" : "Store is OFF - Admin controls"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "bg-white rounded-2xl border shadow-sm p-4 flex flex-wrap justify-between gap-3 items-center",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: backToList,
							className: "flex items-center gap-1 text-sm font-bold rounded-full px-4 py-2.5 bg-slate-900 text-white",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4" }), " BACK TO PATIENTS"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => openPatient(selectedEncounter.id),
								className: "font-black text-lg text-left",
								style: { color: BLUE },
								children: pat?.full_name || "Patient"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-xs text-gray-600 font-medium",
								children: [
									"MRN: ",
									pat?.mrn || "-",
									" - ",
									getPayer(selectedItems[0], pat).toUpperCase(),
									" ",
									pat?.hmo_name ? `- ${pat.hmo_name}` : "",
									" ",
									pat?.nhis_id ? `- NHIS: ${pat.nhis_id}` : "",
									" - Visit ",
									selectedEncounter.id.slice(0, 8),
									" - ",
									selectedItems.length,
									" medicine(s)"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-2 bg-blue-50 border-2 border-blue-200 rounded-lg px-3 py-2 text-sm",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-black",
										children: "Diagnosis: "
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-bold",
										children: selectedEncounter?.diagnosis || selectedEncounter?.chief_complaint || "- Not recorded by Doctor"
									}),
									selectedEncounter?.diagnosis_code ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "ml-2 text-xs bg-blue-600 text-white px-2 py-0.5 rounded-full font-black",
										children: selectedEncounter.diagnosis_code
									}) : null
								]
							})
						] })]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					className: "rounded-2xl border shadow-sm bg-white mt-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
						className: "pb-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
							className: "text-sm font-black",
							children: ["Prescriptions - ", pat?.full_name]
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "hidden md:grid grid-cols-12 gap-2 text-xs font-bold text-gray-500 uppercase px-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "col-span-3",
										children: "Medication"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "col-span-1 text-center",
										children: "Quantity"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "col-span-2 text-center",
										children: "Unit Price"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "col-span-2 text-center",
										children: "Total"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "col-span-2 text-center",
										children: "Copay / Pay"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "col-span-2 text-center",
										children: "Status / Action"
									})
								]
							}),
							selectedItems.map((i) => {
								const unit = priceOf(i);
								const qty = i.quantity ?? 1;
								const total = unit * qty;
								const copay = copayFor(i, pat, total);
								const payer = getPayer(i, pat);
								const paid = isPaidLocal(i);
								const canDisp = canDispenseLocal(i) || !useStore && paid;
								const isPending = isPendingLocal(i);
								const statusBadge = i.status === "dispensed" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "w-full text-center bg-emerald-600 text-white text-sm font-black px-3 py-2.5 rounded-full",
									children: "DISPENSED"
								}) : paid ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "w-full text-center bg-emerald-600 text-white text-sm font-black px-3 py-2.5 rounded-full",
									children: "PAID - READY TO DISPENSE"
								}) : isHmoApprovedRx(i) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "w-full text-center bg-blue-600 text-white text-sm font-black px-3 py-2.5 rounded-full",
									children: "HMO APPROVED - ₦0"
								}) : isNhisApprovedRx(i) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "w-full text-center bg-blue-600 text-white text-sm font-black px-3 py-2.5 rounded-full",
									children: "NHIS APPROVED"
								}) : i.release_status === "awaiting_payment" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "w-full text-center bg-amber-500 text-white text-sm font-black px-3 py-2.5 rounded-full",
									children: ["AT CASHIER - ", naira(i.amount_due_kobo)]
								}) : needsVetLocal(i) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "w-full text-center bg-red-600 text-white text-sm font-black px-3 py-2.5 rounded-full",
									children: "NEEDS CHECK"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "w-full text-center bg-slate-900 text-white text-sm font-black px-3 py-2.5 rounded-full",
									children: "VETTED"
								});
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid md:grid-cols-12 gap-2 items-stretch",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "md:col-span-3 rounded-xl border-2 bg-[#eef2f2] p-3",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "font-bold text-sm",
													children: [
														cleanMed(i.medication),
														" ",
														i.dosage || "",
														" ",
														i.route && i.route !== "oral" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
															variant: "outline",
															className: "ml-1 uppercase text-xs",
															children: i.route
														}) : null
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-xs text-gray-500 mt-1",
													children: [
														i.frequency,
														i.duration,
														i.instructions
													].filter(Boolean).join(" - ") || "-"
												}),
												i.pharmacy_note ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "text-xs text-amber-700 mt-1",
													children: ["Note: ", i.pharmacy_note]
												}) : null,
												payer === "hmo" && isHmoApprovedRx(i) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-xs text-emerald-700 font-bold mt-1",
													children: "HMO approved - DISPENSE ONLY, ₦0"
												}),
												payer === "nhis" && isNhisApprovedRx(i) && !i.pharmacy_vetted_at && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "text-xs text-blue-700 font-bold mt-1",
													children: [
														"NHIS approved - 10% = ",
														naira(copay),
														" - CHECK STORE to send to Cashier"
													]
												}),
												payer === "nhis" && i.pharmacy_vetted_at && !paid && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "text-xs text-amber-700 font-bold mt-1",
													children: [
														"NHIS vetted - 10% ",
														naira(i.amount_due_kobo || copay),
														" at Cashier, waiting payment"
													]
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "md:col-span-1 rounded-xl border bg-white p-3 text-center flex flex-col justify-center",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-xs text-gray-400 font-bold uppercase",
													children: "Quantity"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-black text-lg",
													children: qty
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-xs text-gray-500",
													children: "units"
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "md:col-span-2 rounded-xl border bg-white p-3 text-center flex flex-col justify-center",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-xs text-gray-400 font-bold uppercase",
													children: "Unit Price"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-black",
													children: naira(unit)
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-xs text-gray-500",
													children: unit <= 0 ? "Not in tariff" : "From tariff / drug store"
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "md:col-span-2 rounded-xl border bg-white p-3 text-center flex flex-col justify-center",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-xs text-gray-400 font-bold uppercase",
													children: "Total Amount"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-black",
													style: { color: BLUE },
													children: naira(total)
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-xs text-gray-500",
													children: "Qty x Unit"
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "md:col-span-2 rounded-xl border bg-white p-3 text-center flex flex-col justify-center",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-xs text-gray-400 font-bold uppercase",
													children: payer === "nhis" ? "Copay 10% Due" : payer === "hmo" ? "HMO - Pays ₦0" : "Amount to Pay"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-black",
													children: naira(payer === "nhis" && i.pharmacy_vetted_at ? i.amount_due_kobo || copay : copay)
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-xs text-gray-500",
													children: [
														payer.toUpperCase(),
														" - ",
														paid ? "Paid" : `Paid ${naira(i.amount_paid_kobo || 0)}`
													]
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "md:col-span-2 rounded-xl border bg-white p-3 flex flex-col gap-2 justify-center items-center text-center",
											children: [
												statusBadge,
												needsVetLocal(i) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													disabled: busy === i.id,
													onClick: () => checkStore(i),
													className: "w-full bg-[#0056D2] text-white px-3 py-3 rounded-lg text-sm font-black cursor-pointer disabled:opacity-50 shadow",
													children: busy === i.id ? "OPENING..." : payer === "nhis" ? "CHECK STORE - 10% TO CASHIER" : useStore ? "CHECK STORE" : "BILL AND SEND TO CASHIER"
												}) : ["requires_doctor_review", "rejected_nhis"].includes(i.status) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
													variant: "destructive",
													children: i.pharmacy_note || i.status.replaceAll("_", " ")
												}) : i.status === "dispensed" ? null : i.release_status === "vetted" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													type: "button",
													size: "sm",
													className: "w-full rounded-full font-black bg-[#0056D2] text-white py-3 cursor-pointer shadow-lg",
													disabled: busy === i.id,
													onClick: () => dispense(i),
													children: busy === i.id ? "DISPENSING..." : "DISPENSE"
												}) : i.release_status === "awaiting_payment" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: paid || canDisp ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													type: "button",
													size: "sm",
													className: "w-full rounded-full font-black cursor-pointer bg-[#0056D2] text-white py-3 shadow-lg",
													disabled: busy === i.id,
													onClick: () => dispense(i),
													children: busy === i.id ? "DISPENSING..." : "DISPENSE"
												}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => void load(),
													className: "w-full bg-slate-900 text-white rounded-full py-2.5 text-xs font-black cursor-pointer",
													children: "RECHECK PAYMENT"
												}) }) : i.release_status === "awaiting_bill" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													type: "button",
													size: "sm",
													className: "w-full rounded-full font-black cursor-pointer bg-[#00A69C] text-white py-3",
													disabled: busy === i.id,
													onClick: () => billRx(i),
													children: "PREPARE BILL"
												}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													type: "button",
													size: "sm",
													className: "w-full rounded-full font-black cursor-pointer bg-[#0056D2] text-white py-3 shadow-lg",
													disabled: busy === i.id || !canDisp,
													onClick: () => dispense(i),
													children: busy === i.id ? "DISPENSING..." : "DISPENSE"
												}),
												isPending && !paid && payer !== "hmo" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-xs text-amber-700 font-bold",
													children: "Pending - waiting for Cashier"
												}),
												payer === "hmo" && !paid && i.status !== "dispensed" && isHmoApprovedRx(i) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-xs text-emerald-700 font-bold",
													children: "HMO ₦0 - click DISPENSE, then FINISH VISIT"
												})
											]
										})
									]
								}, i.id);
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap justify-between gap-2 items-center rounded-xl bg-[#eef2f2] p-3 text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: selectedItems.length }),
									" drug(s) - Total: ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: naira(selectedItems.reduce((t, i) => t + priceOf(i) * (i.quantity ?? 1), 0)) }),
									!selectedAllDone ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "ml-2 text-xs text-amber-700 font-bold",
										children: [
											"- ",
											selectedNotDispensed.length,
											" NOT YET DISPENSED"
										]
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "ml-2 text-xs text-emerald-700 font-bold",
										children: [
											"- All ",
											selectedItems.length,
											" dispensed - FINISH VISIT will move patient to History"
										]
									})
								] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-2",
									children: [selectedItems.some((i) => i.release_status === "awaiting_bill" && !needsVetLocal(i)) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										type: "button",
										size: "sm",
										className: "rounded-full font-black text-white cursor-pointer bg-[#00A69C] px-5 py-3",
										disabled: busy === selectedEncounter.id,
										onClick: () => billAll(selectedEncounter.id),
										children: "BILL ALL DRUGS"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										type: "button",
										size: "sm",
										className: "rounded-full font-black cursor-pointer px-5 py-3 bg-[#0056D2] text-white disabled:opacity-40",
										disabled: busy === selectedEncounter.id || useStore && selectedItems.some((i) => needsVetLocal(i)),
										onClick: () => finishVisit(selectedEncounter.id, selectedEncounter.hospital_patient_id),
										children: busy === selectedEncounter.id ? "FINISHING..." : selectedAllDone ? "FINISH VISIT - HISTORY" : `FINISH VISIT (Auto-dispense ${selectedNotDispensed.length})`
									})]
								})]
							}),
							selectedItems.some((i) => needsVetLocal(i)) && useStore && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-amber-700 font-bold",
								children: [
									"FINISH VISIT is disabled because ",
									selectedItems.filter((i) => needsVetLocal(i)).length,
									" drug(s) still need CHECK STORE."
								]
							})
						]
					})]
				}),
				vetModalJSX
			]
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(HospitalPortalShell, {
		ctx,
		title: "Pharmacy",
		description: "Check availability and dispense.",
		allowed: ["pharmacist"],
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StaffSessionBanner, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `rounded-xl px-3 py-2.5 text-xs font-bold flex gap-2 items-center ${useStore ? "bg-emerald-50 border border-emerald-300 text-emerald-800" : "bg-amber-50 border border-amber-300 text-amber-800"}`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Store, { className: "w-4 h-4" }), useStoreLoading ? "Loading store setting..." : useStore ? "Store is ON - Admin controls" : "Store is OFF - Admin controls"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-white rounded-2xl border shadow-sm p-2 flex flex-wrap gap-2 mt-3",
				children: [[
					{
						key: "dashboard",
						label: "Dashboard"
					},
					{
						key: "new",
						label: "New - Need Vetting"
					},
					{
						key: "pending",
						label: "Pending Dispensing"
					},
					{
						key: "paid",
						label: "Paid / Ready"
					},
					{
						key: "history",
						label: "Dispense History"
					}
				].map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setTab(m.key),
					className: `px-4 py-2.5 rounded-full text-sm font-black cursor-pointer ${tab === m.key ? "bg-[#0056D2] text-white shadow" : "bg-slate-100 text-slate-900"}`,
					children: m.label
				}, m.key)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => void load(),
					className: "ml-auto text-sm font-black px-5 py-2.5 rounded-full bg-slate-900 text-white cursor-pointer",
					children: "REFRESH"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "text-xs text-gray-500 mt-2 flex gap-2 items-center",
				children: [
					(/* @__PURE__ */ new Date()).toLocaleDateString("en-NG", {
						weekday: "long",
						day: "numeric",
						month: "long",
						year: "numeric"
					}),
					" - ",
					(/* @__PURE__ */ new Date()).toLocaleTimeString("en-NG", {
						hour: "2-digit",
						minute: "2-digit"
					}),
					" WAT - ",
					loading ? "Loading..." : `${scripts.length} prescriptions in system`,
					" ",
					loadError ? `- ${loadError}` : ""
				]
			}),
			tab === "dashboard" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid lg:grid-cols-3 gap-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
							className: "rounded-2xl border shadow-sm bg-white",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
								className: "pb-2",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
									className: "text-sm font-black",
									children: "Pharmacy Overview"
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
								className: "grid grid-cols-2 gap-3",
								children: [
									[
										{
											l: "Total Orders Today",
											v: String(todayRx.length),
											c: BLUE
										},
										{
											l: "Need Vetting",
											v: String(needsVetting.length),
											c: "#D97706"
										},
										{
											l: "STAT Orders (IV/IM)",
											v: String(statOrders),
											c: "#DC2626"
										},
										{
											l: "Dispensed Today",
											v: String(dispensedToday),
											c: TEAL
										},
										{
											l: "Pending Dispensing",
											v: String(pendingDispense.length),
											c: "#7C3AED"
										},
										{
											l: "Paid / Ready",
											v: String(paidDispensed.length),
											c: "#059669"
										}
									].map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-xl bg-[#eef2f2] p-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-xs text-gray-500",
											children: x.l
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-black text-xl",
											style: { color: x.c },
											children: x.v
										})]
									}, x.l)),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "col-span-2 flex gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											type: "button",
											size: "sm",
											className: "flex-1 text-white font-black rounded-full cursor-pointer bg-[#0056D2] py-3",
											onClick: () => setTab("new"),
											children: "CHECK STORE AND VET"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											type: "button",
											size: "sm",
											className: "flex-1 font-black rounded-full cursor-pointer bg-slate-900 text-white py-3",
											onClick: () => setTab("pending"),
											children: "DISPENSE QUEUE"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "col-span-2",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											type: "button",
											size: "sm",
											className: "w-full font-black rounded-full cursor-pointer bg-emerald-600 text-white py-3",
											onClick: () => setTab("history"),
											children: "VIEW DISPENSE HISTORY"
										})
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
							className: "rounded-2xl border shadow-sm bg-white",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
								className: "pb-2",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
									className: "text-sm font-black",
									children: "Vetting Queue"
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
								className: "space-y-2 max-h-[420px] overflow-y-auto",
								children: [
									needsVetting.slice(0, 7).length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-gray-500 bg-emerald-50 border border-emerald-100 rounded-xl p-3",
										children: "Nothing waiting for vetting."
									}),
									[...needsVetting].sort(byCreatedAsc).slice(0, 7).map((rx) => {
										const enc = rows.find((e) => e.id === rx.encounter_id);
										const paid = isPaidLocal(rx);
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "w-full text-left flex justify-between gap-2 border-2 rounded-xl p-3 text-xs bg-amber-50",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => {
														setTab("new");
														openPatient(rx.encounter_id);
													},
													className: "font-black text-sm text-left text-[#0056D2] underline",
													children: enc?.patient?.full_name || "Patient"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-gray-500",
													children: enc?.patient?.mrn || ""
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-bold text-blue-700",
													children: enc?.diagnosis || enc?.chief_complaint || "No diagnosis"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
												paid ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "inline-block mt-1 bg-emerald-600 text-white text-xs font-black px-2 py-0.5 rounded-full",
													children: "PAID"
												}) : isHmoApprovedRx(rx) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "inline-block mt-1 bg-blue-600 text-white text-xs font-black px-2 py-0.5 rounded-full",
													children: "HMO APPROVED"
												}) : isNhisApprovedRx(rx) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "inline-block mt-1 bg-blue-600 text-white text-xs font-black px-2 py-0.5 rounded-full",
													children: "NHIS APPROVED"
												}) : null
											] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => {
													setTab("new");
													openPatient(rx.encounter_id);
												},
												className: "shrink-0 mt-1 bg-[#0056D2] text-white rounded-full p-1.5",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "w-4 h-4" })
											})]
										}, rx.id);
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setTab("new"),
										className: "w-full text-sm font-black text-white bg-[#0056D2] rounded-full py-3 cursor-pointer",
										children: ["VIEW ALL ", needsVetting.length]
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
							className: "rounded-2xl border shadow-sm bg-white",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
								className: "pb-2",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
									className: "text-sm font-black",
									children: ["Inventory Status ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-xs font-normal text-gray-500",
										children: ["- ", useStore ? "Store ON" : "Store OFF"]
									})]
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
								className: "space-y-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between text-xs",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Total drug lines" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: drugs.length })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between text-xs",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Stock value" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: naira(stockValue) })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between text-xs text-red-600",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Low stock (10 or less)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [lowStock.length, " items"] })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between text-xs text-red-600",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Out of stock" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [outOfStock.length, " items"] })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between text-xs text-amber-600",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Expiring in 60 days" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [expiring.length, " items"] })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "max-h-[320px] overflow-y-auto space-y-1 mt-1",
										children: [[...lowStock, ...outOfStock].slice(0, 6).map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex justify-between text-xs border rounded-lg px-2 py-1.5 bg-red-50",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: d.name }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: stockOf(d) <= 0 ? "OUT" : `${stockOf(d)} left` })]
										}, d.id)), lowStock.length === 0 && outOfStock.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-emerald-600 bg-emerald-50 rounded-lg p-2",
											children: "No low stock alerts."
										})]
									})
								]
							})]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid lg:grid-cols-3 gap-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
							className: "rounded-2xl border shadow-sm bg-white",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
								className: "pb-2",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
									className: "text-sm font-black flex gap-1 items-center",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, {
										className: "w-4 h-4",
										style: { color: BLUE }
									}), " Dispensing Trend (Last 7 Days)"]
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex items-end gap-2 h-28",
								children: trend.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex-1 flex flex-col items-center gap-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-xs font-bold",
											children: [
												t.count,
												"/",
												t.total
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "w-full rounded-t-lg",
											style: {
												height: `${Math.max(8, t.total / maxTrend * 90)}px`,
												background: t.count === t.total && t.total > 0 ? TEAL : BLUE,
												opacity: t.total === 0 ? .25 : 1
											}
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs text-gray-500",
											children: t.label
										})
									]
								}, t.label))
							}) })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
							className: "rounded-2xl border shadow-sm bg-white",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
								className: "pb-2",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
									className: "text-sm font-black flex gap-1 items-center",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wallet, {
										className: "w-4 h-4",
										style: { color: TEAL }
									}), " Billed by Payer"]
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
								className: "space-y-2",
								children: [
									Object.entries(revenueByPayer).length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-gray-500",
										children: "No billed prescriptions yet."
									}),
									Object.entries(revenueByPayer).map(([k, v]) => {
										const pct = totalBilled > 0 ? Math.round(v / totalBilled * 100) : 0;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex justify-between text-xs",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: k }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [
												naira(v),
												" - ",
												pct,
												"%"
											] })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "h-2.5 bg-[#eef2f2] rounded-full overflow-hidden mt-1",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "h-full rounded-full",
												style: {
													width: `${pct}%`,
													background: k.includes("NHIS") ? BLUE : k === "HMO" ? "#059669" : TEAL
												}
											})
										})] }, k);
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between text-xs font-bold border-t pt-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Total Billed" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: naira(totalBilled) })]
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
							className: "rounded-2xl border shadow-sm bg-white",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
								className: "pb-2",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
									className: "text-sm font-black flex gap-1 items-center",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "w-4 h-4 text-amber-600" }), " Alerts"]
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
								className: "space-y-2 text-xs",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between border rounded-xl p-2 bg-amber-50",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Pending Vetting" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [needsVetting.length, " claims"] })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between border rounded-xl p-2 bg-red-50",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Out of stock" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [outOfStock.length, " items"] })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between border rounded-xl p-2 bg-amber-50",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Expiring Soon" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [expiring.length, " items"] })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between border rounded-xl p-2 bg-blue-50",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "IV / IM doses in queue" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: statOrders })]
									})
								]
							})]
						})
					]
				})]
			}) : tab === "history" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					className: "rounded-2xl border shadow-sm bg-white",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
						className: "pb-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
							className: "text-sm font-black",
							children: "Dispense History"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, { children: [
						DateFilterBar,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-white rounded-2xl border p-3 flex flex-wrap gap-2 items-center mt-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative flex-1 min-w-[220px]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3 top-2.5 w-4 h-4 text-gray-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									value: searchText,
									onChange: (e) => setSearchText(e.target.value),
									placeholder: "Search patient, MRN, drug...",
									className: "pl-9 rounded-full"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-xs text-gray-500",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: historyGrouped.length }),
									" patients - ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: historyGrouped.reduce((t, g) => t + g.items.length, 0) }),
									" dispensed meds"
								]
							})]
						}),
						historyGrouped.length === 0 && !loading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-gray-500 mt-3 bg-blue-50 border border-blue-100 rounded-xl p-3",
							children: "No dispense history for this date range."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-2 mt-3",
							children: historyGrouped.map((g) => {
								const expanded = expandedHistoryId === g.encId;
								const total = g.items.reduce((t, x) => t + priceOf(x) * (x.quantity ?? 1), 0);
								const payer = g.items.length ? getPayer(g.items[0], g.pat) : "private";
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "border rounded-xl bg-white overflow-hidden",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap justify-between gap-3 p-3 items-center text-xs",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-3 min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "w-10 h-10 shrink-0 rounded-full flex items-center justify-center text-white font-black",
												style: { background: payer === "nhis" ? BLUE : payer === "hmo" ? "#059669" : TEAL },
												children: (g.pat?.full_name || "P").slice(0, 1).toUpperCase()
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => openPatient(g.encId),
												className: "font-black text-sm text-left text-[#0056D2] underline",
												children: g.pat?.full_name || "-"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-gray-500",
												children: [
													"MRN: ",
													g.pat?.mrn || "-",
													" - ",
													payer.toUpperCase(),
													" - Visit ",
													String(g.encId).slice(0, 8),
													" - Dispensed ",
													g.dispensed_at ? new Date(g.dispensed_at).toLocaleString("en-NG") : new Date(g.created_at).toLocaleString("en-NG")
												]
											})] })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex gap-1 items-center flex-wrap",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-xs font-black bg-emerald-100 text-emerald-800 px-2 py-1 rounded-full",
													children: [g.items.length, " med(s) dispensed"]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-xs font-black bg-blue-100 text-blue-800 px-2 py-1 rounded-full",
													children: naira(total)
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-xs font-black bg-gray-100 px-2 py-1 rounded-full",
													children: g.enc?.diagnosis || g.enc?.chief_complaint || "No diagnosis"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => setExpandedHistoryId(expanded ? null : g.encId),
													className: "text-xs font-black bg-slate-900 text-white px-3 py-1.5 rounded-full",
													children: expanded ? "Collapse" : "See all meds"
												})
											]
										})]
									}), expanded && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "border-t bg-gray-50 p-3 text-xs space-y-2",
										children: [g.items.map((it) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-wrap justify-between gap-2 bg-white border rounded-lg p-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: cleanMed(it.medication) }),
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-gray-500",
													children: [
														"- ",
														it.dosage || "",
														" ",
														it.frequency || "",
														" ",
														it.duration || "",
														" - Qty ",
														it.quantity ?? 1,
														" - Unit ",
														naira(Number(it.unit_price_kobo || 0)),
														" - Line ",
														naira(Number(it.unit_price_kobo || 0) * (it.quantity ?? 1))
													]
												})
											] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-600 text-white h-fit",
												children: "DISPENSED"
											})]
										}, it.id)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-wrap gap-2 justify-between items-center pt-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-gray-600",
												children: [
													"Total: ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: naira(total) }),
													" - Items: ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: g.items.length })
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												onClick: () => openPatient(g.encId),
												className: "bg-[#0056D2] text-white px-4 py-2 rounded-full font-bold",
												children: "Open Full Patient Page"
											})]
										})]
									})]
								}, g.encId);
							})
						})
					] })]
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-white rounded-2xl border shadow-sm p-3 flex flex-wrap gap-2 items-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative flex-1 min-w-[220px]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3 top-2.5 w-4 h-4 text-gray-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								value: searchText,
								onChange: (e) => setSearchText(e.target.value),
								placeholder: "Search patient name / MRN...",
								className: "pl-9 rounded-full"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs text-gray-500",
							children: "Tap a patient name to open their page"
						})]
					}),
					visibleRows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
						className: "mt-3",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
							className: "p-6 text-sm text-muted-foreground",
							children: "No patients waiting in this list."
						})
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid md:grid-cols-2 gap-3 mt-3",
						children: visibleRows.map((e) => {
							const items = [...visibleScripts.filter((s) => s.encounter_id === e.id)].sort(byCreatedAsc);
							const allItems = [...scripts.filter((s) => s.encounter_id === e.id)].sort(byCreatedAsc);
							const total = allItems.reduce((t, rx) => t + priceOf(rx) * (rx.quantity ?? 1), 0);
							const doneCount = allItems.filter((i) => i.status === "dispensed").length;
							const pendingCount = allItems.filter(isPendingLocal).length;
							const paidCount = allItems.filter(isPaidLocal).length;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-left bg-white rounded-2xl border-2 shadow-sm p-4 flex justify-between gap-3 items-center",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-3 min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "w-11 h-11 shrink-0 rounded-full flex items-center justify-center text-white font-black text-lg",
										style: { background: tab === "new" ? BLUE : tab === "pending" ? "#D97706" : TEAL },
										children: (e.patient?.full_name || "P").slice(0, 1).toUpperCase()
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => openPatient(e.id),
												className: "font-black text-base text-left text-[#0056D2] underline truncate",
												children: e.patient?.full_name || "Patient"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-xs text-gray-500",
												children: [
													"MRN: ",
													e.patient?.mrn || "-",
													" - ",
													getPayer(items[0], e.patient).toUpperCase(),
													" ",
													e.patient?.hmo_name ? `- ${e.patient.hmo_name}` : ""
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-xs text-blue-700 font-bold mt-0.5",
												children: e?.diagnosis || e?.chief_complaint || "No diagnosis"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-xs text-gray-500 mt-0.5",
												children: [
													allItems.length,
													" medicine(s) - ",
													doneCount,
													"/",
													allItems.length,
													" dispensed - ",
													pendingCount > 0 ? `${pendingCount} pending - ` : "",
													paidCount > 0 ? `${paidCount} paid - ` : "",
													naira(total)
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "mt-1 flex gap-1 flex-wrap",
												children: [
													paidCount > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-xs font-black bg-emerald-600 text-white px-2 py-0.5 rounded-full",
														children: "PAID"
													}) : null,
													allItems.some(isHmoApprovedRx) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-xs font-black bg-blue-600 text-white px-2 py-0.5 rounded-full",
														children: "HMO APPROVED"
													}) : null,
													allItems.some(isNhisApprovedRx) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-xs font-black bg-blue-600 text-white px-2 py-0.5 rounded-full",
														children: "NHIS APPROVED"
													}) : null
												]
											})
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-col items-end gap-1 shrink-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										variant: tab === "paid" ? "secondary" : "outline",
										children: tab === "new" ? "Needs Check" : tab === "pending" ? "Pending" : tab === "paid" ? "Paid / Ready" : "Open"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => openPatient(e.id),
										className: "text-xs font-black text-white bg-[#0056D2] px-3 py-2 rounded-full flex items-center gap-0.5",
										children: ["OPEN ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "w-3 h-3" })]
									})]
								})]
							}, e.id);
						})
					})
				]
			}),
			(() => {
				const owing = scripts.filter((s) => s.release_status === "partial" && s.status !== "dispensed" || s.release_status === "partial" && s.amount_paid_kobo < s.amount_due_kobo);
				if (!owing.length) return null;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					role: "alert",
					className: "fixed bottom-4 right-4 z-30 max-w-xs rounded-2xl border-2 border-amber-400 bg-amber-50 p-3 text-sm text-amber-900 shadow-lg",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "font-bold",
						children: ["Outstanding balance ", naira(owing.reduce((t, s) => t + (s.amount_due_kobo - s.amount_paid_kobo), 0))]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-1 text-xs",
						children: owing.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							s.medication,
							": ",
							naira(s.amount_due_kobo - s.amount_paid_kobo),
							" owed"
						] }, s.id))
					})]
				});
			})(),
			vetModalJSX
		]
	});
}
//#endregion
export { PharmacyStation as component };
