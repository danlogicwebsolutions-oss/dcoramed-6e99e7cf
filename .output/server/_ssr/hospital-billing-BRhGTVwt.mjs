import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { w as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth } from "./use-auth-oI6wqyqc.mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { F as Smartphone, H as ShieldCheck, J as Search, Mn as CreditCard, Sr as BadgeCheck, Wn as CircleCheck, cr as Calculator, ct as Printer, f as Users, it as Receipt, n as X, nt as RefreshCw, s as Wallet, ut as Plus, vn as FileText, w as Trash2, yr as Banknote } from "../_libs/lucide-react.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-C-lmQ_lA.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-Bu8jZdbJ.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, t as Dialog } from "./dialog-DIo89e4g.mjs";
import { i as TabsTrigger, n as TabsContent, r as TabsList, t as Tabs } from "./tabs-17BonmaC.mjs";
import { a as useHospital } from "./use-hospital-D5MGPrJt.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-billing-BRhGTVwt.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function num(v) {
	const n = Number(v);
	return Number.isFinite(n) ? n : 0;
}
function fmt(n) {
	return "N" + num(n).toLocaleString("en-NG");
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
function isDrugCategory(c) {
	const s = String(c || "").toLowerCase().trim();
	return [
		"drug",
		"drugs",
		"medication",
		"medications",
		"pharmacy",
		"medicine",
		"medicines"
	].includes(s);
}
function getPayerType(sel, payMode) {
	const payer = String(sel?.payer || sel?.raw?.payer_type || "").toLowerCase();
	const hmo = String(sel?.hmo || sel?.raw?.hmo_provider || sel?.raw?.hmo_name || "").toLowerCase();
	const combined = payer + " " + hmo;
	if (payer.includes("hmo")) return "hmo";
	if (combined.includes("nhis") || combined.includes("nhia") || combined.includes("national health")) return "nhis";
	if (payer.includes("insurance") || payer.includes("claim")) return "hmo";
	if (hmo && hmo !== "-" && hmo !== "private" && hmo !== "cash" && hmo !== "none" && hmo !== "") return "hmo";
	if (payMode === "Claim") return "hmo";
	return "private";
}
var CATEGORIES = [
	"Drug",
	"Lab",
	"Consultation",
	"Scan",
	"Procedure",
	"Bed / Admission",
	"Other Service"
];
var PAY_MODES = [
	"Cash",
	"Mobile",
	"Card",
	"Claim"
];
var SERVICE_SUGGESTIONS = [
	"Amoxicillin 500mg",
	"Paracetamol 500mg",
	"Ciprofloxacin 500mg",
	"Artemether-Lumefantrine",
	"Omeprazole 20mg",
	"Full Blood Count",
	"Malaria Parasite Test",
	"Urinalysis",
	"Widal Test",
	"General Consultation",
	"Doctor Review",
	"Abdominal Ultrasound",
	"Pelvic Ultrasound",
	"Chest X-Ray",
	"Appendectomy",
	"Wound Dressing",
	"IV Fluids",
	"Admission - General Ward"
];
function BillingDashboard() {
	const navigate = useNavigate();
	const { user, profile } = useAuth();
	const hosp = useHospital();
	const hospitalId = hosp?.hospital?.id ?? null;
	const hospitalName = hosp?.hospital?.name || "Hospital";
	const operatorName = profile?.full_name || user?.email || "Cashier";
	const [tab, setTab] = (0, import_react.useState)("billing");
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [q, setQ] = (0, import_react.useState)("");
	const [patients, setPatients] = (0, import_react.useState)([]);
	const [patientSearching, setPatientSearching] = (0, import_react.useState)(false);
	const [selected, setSelected] = (0, import_react.useState)(null);
	const [pickedEncounterId, setPickedEncounterId] = (0, import_react.useState)(null);
	const [walkInName, setWalkInName] = (0, import_react.useState)("");
	const [cart, setCart] = (0, import_react.useState)([]);
	const [txns, setTxns] = (0, import_react.useState)([]);
	const [claims, setClaims] = (0, import_react.useState)([]);
	const [approvals, setApprovals] = (0, import_react.useState)([]);
	const [payMode, setPayMode] = (0, import_react.useState)("Cash");
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [msg, setMsg] = (0, import_react.useState)("");
	const [txnSearch, setTxnSearch] = (0, import_react.useState)("");
	const [txnStatus, setTxnStatus] = (0, import_react.useState)("all");
	const [addOpen, setAddOpen] = (0, import_react.useState)(false);
	const [addForm, setAddForm] = (0, import_react.useState)({
		name: "",
		type: "Drug",
		price: "",
		qty: "1"
	});
	const [priceSearching, setPriceSearching] = (0, import_react.useState)(false);
	const [copayOpen, setCopayOpen] = (0, import_react.useState)(false);
	const [receipt, setReceipt] = (0, import_react.useState)(null);
	const [receiptItems, setReceiptItems] = (0, import_react.useState)([]);
	const [receiptLoading, setReceiptLoading] = (0, import_react.useState)(false);
	const [walkInOpen, setWalkInOpen] = (0, import_react.useState)(false);
	const loadTxns = (0, import_react.useCallback)(async () => {
		if (!hospitalId) {
			setLoading(false);
			return;
		}
		try {
			const [invRes, claimRes, apprRes] = await Promise.all([
				supabase.from("hospital_invoices").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(100),
				supabase.from("hmo_claims").select("*").order("created_at", { ascending: false }).limit(100),
				supabase.from("hmo_approval_requests").select("*").order("created_at", { ascending: false }).limit(100)
			]);
			const invoices = invRes.error ? [] : invRes.data || [];
			if (invRes.error) console.warn("invoices warn:", invRes.error.message);
			const encIds = Array.from(new Set(invoices.map((r) => r.encounter_id).filter(Boolean)));
			let encById = {};
			let patientById = {};
			if (encIds.length) {
				const encRes = await supabase.from("hospital_encounters").select("id, hospital_patient_id, diagnosis, chief_complaint").in("id", encIds);
				if (!encRes.error && encRes.data) encRes.data.forEach((e) => {
					encById[e.id] = e;
				});
				const patIds = Array.from(new Set(Object.values(encById).map((e) => e.hospital_patient_id).filter(Boolean)));
				if (patIds.length) {
					const patRes = await supabase.from("hospital_patients").select("id, mrn, full_name, phone").in("id", patIds);
					if (!patRes.error && patRes.data) patRes.data.forEach((p) => {
						patientById[p.id] = p;
					});
				}
			}
			const enriched = invoices.map((r) => {
				const enc = r.encounter_id ? encById[r.encounter_id] : null;
				const pat = enc ? patientById[enc.hospital_patient_id] : null;
				return {
					...r,
					invoice_no: r.invoice_number || String(r.id || "").slice(0, 8),
					date: r.created_at,
					patient: pat ? pat.full_name : r.patient_name || r.customer_name || "Walk-in / General",
					patient_mrn: pat ? pat.mrn : r.patient_mrn || "",
					total: num(r.total_kobo) / 100 || num(r.total_ngn) || num(r.total) || 0,
					patient_pays: num(r.amount_paid_kobo) / 100 || num(r.amount_paid) || 0,
					covered: num(r.nhis_covered_kobo) / 100 || 0,
					mode: r.payment_method || "Cash",
					status: r.status || "pending",
					source: "invoice"
				};
			});
			setTxns(enriched);
			if (!claimRes.error) setClaims(claimRes.data || []);
			if (!apprRes.error) setApprovals(apprRes.data || []);
		} catch (e) {
			toast.error(e?.message || "Could not load transactions.");
		} finally {
			setLoading(false);
		}
	}, [hospitalId]);
	const loadPatients = (0, import_react.useCallback)(async (term = "") => {
		if (!hospitalId) return;
		setPatientSearching(true);
		try {
			let query = supabase.from("hospital_patients").select("id,mrn,full_name,phone,hmo_provider,hmo_name,hmo_enrollee_id,payer_type,hospital_id").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(20);
			if (term.trim()) query = query.or("full_name.ilike.%" + term.trim() + "%,mrn.ilike.%" + term.trim() + "%,phone.ilike.%" + term.trim() + "%,hmo_enrollee_id.ilike.%" + term.trim() + "%");
			const { data, error } = await query;
			if (error) throw error;
			setPatients((data || []).map((p) => ({
				id: p.id,
				name: p.full_name,
				fullName: p.full_name,
				mrn: p.mrn,
				phone: p.phone,
				hmo: p.hmo_provider || p.hmo_name,
				hmoId: p.hmo_enrollee_id,
				payer: p.payer_type,
				raw: p
			})));
		} catch (e) {
			toast.error(e?.message || "Patient search failed.");
		} finally {
			setPatientSearching(false);
		}
	}, [hospitalId]);
	(0, import_react.useEffect)(() => {
		loadTxns();
		loadPatients();
	}, [loadTxns, loadPatients]);
	const searchPatients = (term) => {
		setQ(term);
		loadPatients(term);
	};
	const pickPatient = async (p) => {
		setSelected(p);
		setPatients([]);
		setQ(p.name + " - " + p.mrn);
		setWalkInName("");
		setPickedEncounterId(null);
		try {
			const enc = await supabase.from("hospital_encounters").select("id, diagnosis, chief_complaint").eq("hospital_id", hospitalId).eq("hospital_patient_id", p.id).eq("status", "open").order("created_at", { ascending: false }).limit(1).maybeSingle();
			if (!enc.error && enc.data) setPickedEncounterId(enc.data.id);
		} catch {}
	};
	const payerType = getPayerType(selected, payMode);
	const isNhis = payerType === "nhis";
	const isHmo = payerType === "hmo";
	const cartTotal = cart.reduce((s, c) => s + num(c.amount), 0);
	const drugTotal = cart.filter((c) => isDrugCategory(c.type)).reduce((s, c) => s + num(c.amount), 0);
	const nonDrugTotal = cart.filter((c) => !isDrugCategory(c.type)).reduce((s, c) => s + num(c.amount), 0);
	const coverage = isNhis ? Math.round(drugTotal * .9) : isHmo ? cartTotal : 0;
	const copayDue = isNhis ? Math.round(drugTotal * .1) : isHmo ? 0 : cartTotal;
	const blockedTotal = isNhis ? nonDrugTotal : 0;
	const stats = (0, import_react.useMemo)(() => {
		const paid = txns.filter((t) => String(t.status).toLowerCase() === "paid").reduce((s, t) => s + num(t.total), 0);
		const total = txns.reduce((s, t) => s + num(t.total), 0);
		const pending = [...claims, ...approvals].filter((t) => /vetting|pending|awaiting/i.test(String(t.status || ""))).length;
		const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
		const paidToday = txns.filter((t) => String(t.status).toLowerCase() === "paid" && String(t.date || "").slice(0, 10) === today).reduce((s, t) => s + num(t.total), 0);
		return {
			flow: txns.length,
			total,
			paidToday: paidToday || paid,
			pendingHMO: pending,
			copayDue
		};
	}, [
		txns,
		claims,
		approvals,
		copayDue
	]);
	const filteredTxns = (0, import_react.useMemo)(() => {
		const tq = txnSearch.trim().toLowerCase();
		return txns.filter((t) => {
			if (txnStatus !== "all" && String(t.status || "").toLowerCase() !== txnStatus) return false;
			if (!tq) return true;
			return [
				t.invoice_no,
				t.patient,
				t.patient_mrn,
				t.mode,
				t.status
			].join(" ").toLowerCase().includes(tq);
		});
	}, [
		txns,
		txnSearch,
		txnStatus
	]);
	const lookupPrice = async () => {
		const term = addForm.name.trim();
		if (term.length < 3) {
			toast.error("Type at least 3 letters of the service first.");
			return;
		}
		setPriceSearching(true);
		try {
			let price = 0;
			let code = "";
			const first = term.split(" ")[0];
			const nRes = await supabase.from("hospital_nhis_price_list").select("code, service_name, nhis_price, private_price").eq("hospital_id", hospitalId).ilike("service_name", "%" + first + "%").limit(20);
			if (!nRes.error && (nRes.data || []).length) {
				const hit = (nRes.data || []).find((r) => String(r.service_name || "").toLowerCase().includes(term.toLowerCase())) || nRes.data[0];
				price = Number(isNhis ? hit.nhis_price || hit.private_price || 0 : hit.private_price || hit.nhis_price || 0);
				code = hit.code || "";
			}
			if (!price) {
				const hRes = await supabase.from("hmo_tariffs").select("code, name, price").eq("hospital_id", hospitalId).ilike("name", "%" + term + "%").limit(20);
				if (!hRes.error && (hRes.data || []).length) {
					price = Number(hRes.data[0].price || 0);
					code = hRes.data[0].code || code;
				}
			}
			if (price > 0) {
				setAddForm((f) => ({
					...f,
					price: String(price)
				}));
				toast.success("Tariff price found: " + fmt(price) + (code ? " (" + code + ")" : ""));
			} else toast.error("No tariff price found. Enter the price manually.");
		} catch (e) {
			toast.error(e?.message || "Price lookup failed. Enter the price manually.");
		} finally {
			setPriceSearching(false);
		}
	};
	const addToCart = () => {
		const name = addForm.name.trim();
		const price = num(addForm.price);
		const qty = Math.max(1, Math.floor(num(addForm.qty) || 1));
		if (!name) {
			toast.error("Enter the service name.");
			return;
		}
		if (price <= 0) {
			toast.error("Enter a price above 0.");
			return;
		}
		const payerNow = getPayerType(selected, payMode);
		const copayPct = payerNow === "nhis" && isDrugCategory(addForm.type) ? 10 : 0;
		if (payerNow === "nhis" && !isDrugCategory(addForm.type)) toast.info("NHIS: this " + addForm.type + " needs approval first. Added as PENDING APPROVAL - patient pays 0 now.");
		if (payerNow === "hmo") toast.info("HMO: " + addForm.type + " is covered 100%. Patient pays 0.");
		const lineAmount = price * qty;
		setCart((prev) => [...prev, {
			item: name,
			sub: selected?.name || walkInName || "General",
			type: addForm.type,
			price,
			qty,
			hmo: copayPct,
			paid: 0,
			amount: lineAmount
		}]);
		setAddForm({
			name: "",
			type: "Drug",
			price: "",
			qty: "1"
		});
		setAddOpen(false);
	};
	const processPayment = async () => {
		const payerForSave = payerType;
		const total = cart.reduce((s, c) => s + num(c.price ?? c.unit_price ?? 0) * num(c.qty ?? c.quantity ?? 1), 0);
		const covered = cart.reduce((s, c) => {
			const line = num(c.price ?? c.unit_price ?? 0) * num(c.qty ?? c.quantity ?? 1);
			if (num(c.coverageAmount) > 0) return s + num(c.coverageAmount);
			if (num(c.coveredAmount) > 0) return s + num(c.coveredAmount);
			if (num(c.hmoCoverage) > 0) return s + num(c.hmoCoverage);
			if (c.coverage_percent != null && c.coverage_percent !== "") return s + line * (num(c.coverage_percent) / 100);
			if (payerForSave === "hmo") return s + line;
			if (payerForSave === "nhis") return s + (isDrugCategory(c.type ?? c.category) ? Math.round(line * .9) : 0);
			return s;
		}, 0);
		const patientPays = Math.max(0, total - covered);
		if (!cart.length) {
			toast.error("Cart is empty. Add a service first.");
			return;
		}
		if (blockedTotal > 0 && isNhis) {
			try {
				const reqs = cart.filter((c) => !isDrugCategory(c.type)).map((c) => ({
					hospital_id: hospitalId,
					patient_id: selected?.id || null,
					patient_name: selected?.name || walkInName || "",
					hmo_id: selected?.hmo || "",
					hmo_name: selected?.hmo || "",
					service_name: c.item,
					category: c.type,
					total_price: num(c.amount),
					patient_to_pay: 0,
					status: "pending",
					reason: "NHIS non-drug service requires pre-authorization"
				}));
				if (reqs.length) await supabase.from("hmo_approval_requests").insert(reqs);
			} catch (e) {
				console.warn("approval req warn", e);
			}
			toast.error("STOP: " + fmt(blockedTotal) + " in non-drug services needs NHIS approval first. Approval request sent. Only drugs can be paid now.");
			setTab("vetting");
			return;
		}
		if (!selected && !walkInName.trim()) {
			setWalkInOpen(true);
			return;
		}
		setSaving(true);
		setMsg("");
		try {
			const totalKobo = Math.round(total * 100);
			const paidKobo = payMode === "Claim" ? 0 : Math.round(patientPays * 100);
			const invNo = "INV-" + Date.now().toString().slice(-8);
			const fullPayload = {
				hospital_id: hospitalId,
				encounter_id: pickedEncounterId,
				invoice_number: invNo,
				status: payMode === "Claim" ? "pending_vetting" : "paid",
				total_kobo: totalKobo,
				amount_paid_kobo: paidKobo,
				payment_method: payMode,
				payer_type: selected?.payer || (payMode === "Claim" ? payerType : "cash"),
				nhis_covered_kobo: Math.round(covered * 100),
				invoice_kind: payMode === "Claim" ? "hmo_claim" : "cash",
				paid_at: payMode === "Claim" ? null : (/* @__PURE__ */ new Date()).toISOString()
			};
			let inv = null;
			const firstTry = await supabase.from("hospital_invoices").insert(fullPayload).select().single();
			if (firstTry.error) {
				const msgLower = String(firstTry.error.message || "").toLowerCase();
				if (msgLower.includes("column") || msgLower.includes("does not exist") || msgLower.includes("could not find")) {
					const retry = await supabase.from("hospital_invoices").insert({
						hospital_id: hospitalId,
						encounter_id: pickedEncounterId,
						invoice_number: invNo,
						status: payMode === "Claim" ? "pending_vetting" : "paid",
						total_kobo: totalKobo,
						amount_paid_kobo: paidKobo,
						payment_method: payMode,
						paid_at: payMode === "Claim" ? null : (/* @__PURE__ */ new Date()).toISOString()
					}).select().single();
					if (retry.error) throw retry.error;
					inv = retry.data;
				} else throw firstTry.error;
			} else inv = firstTry.data;
			const items = cart.map((c) => ({
				hospital_id: hospitalId,
				invoice_id: inv.id,
				description: c.item,
				category: c.type || "Service",
				quantity: c.qty || 1,
				unit_price_kobo: Math.round(num(c.price) * 100)
			}));
			const itemRes = await supabase.from("hospital_invoice_items").insert(items);
			if (itemRes.error) console.warn("items warn:", itemRes.error.message);
			if (payMode !== "Claim" && selected?.id) {
				const ref = "TX-" + Date.now();
				await supabase.from("payments").insert({
					patient_id: selected.id,
					amount: Math.round(patientPays),
					amount_ngn: patientPays,
					method: payMode,
					channel: payMode,
					status: "paid",
					paid_at: (/* @__PURE__ */ new Date()).toISOString(),
					cashier_id: null
				});
				await supabase.from("hospital_payments_log").insert({
					hospital_id: hospitalId,
					type: "payment",
					amount_kobo: paidKobo,
					status: "paid",
					reference: ref
				});
				await supabase.from("hospital_transaction_ledger").insert({
					patient_id: selected.id,
					amount: patientPays,
					status: "paid",
					reference: ref
				});
			}
			if (payMode === "Claim" && selected?.id) await supabase.from("hmo_claims").insert({
				patient_user_id: selected?.raw?.user_id || selected?.raw?.patient_user_id || selected.id,
				hmo_provider: selected.hmo || "HMO",
				member_number: selected.hmoId || null,
				amount_ngn: total,
				status: "pending_vetting",
				notes: cart.map((c) => c.item).join(", ") + " | Invoice " + invNo + " | Payer: " + payerType.toUpperCase() + " | Patient pays: " + patientPays + " | Covered: " + covered
			});
			const doneMsg = "Saved! Invoice " + invNo + " - Total " + fmt(total) + " - Patient pays " + fmt(patientPays) + " - Covered " + fmt(covered) + " - " + (payMode === "Claim" ? "Sent to Vetting" : "Paid");
			setMsg(doneMsg);
			toast.success(doneMsg);
			setReceipt({
				...inv,
				invoice_no: invNo,
				patient: selected?.name || walkInName || "Walk-in / General",
				patient_mrn: selected?.mrn || "",
				total,
				patient_pays: patientPays,
				covered,
				mode: payMode,
				status: payMode === "Claim" ? "pending_vetting" : "paid",
				date: (/* @__PURE__ */ new Date()).toISOString()
			});
			setReceiptItems(cart.map((c) => ({
				description: c.item,
				category: c.type,
				quantity: c.qty || 1,
				unit_price_kobo: Math.round(num(c.price) * 100)
			})));
			setCart([]);
			await loadTxns();
		} catch (e) {
			console.error(e);
			toast.error("Save failed: " + (e.message || e));
			setMsg("Save failed: " + (e.message || e));
		}
		setSaving(false);
	};
	const submitClaim = async () => {
		if (!cart.length) {
			toast.error("Add services first.");
			return;
		}
		if (!selected) {
			toast.error("Select a patient first - a claim needs a patient and HMO number.");
			return;
		}
		setSaving(true);
		try {
			const { data, error } = await supabase.from("hmo_claims").insert({
				patient_user_id: selected?.raw?.user_id || selected?.raw?.patient_user_id || selected.id,
				hmo_provider: selected.hmo || "HMO",
				member_number: selected.hmoId || null,
				amount_ngn: cartTotal,
				status: "pending_vetting",
				diagnosis_code: null,
				hmo_reference: "CLM-" + Date.now().toString().slice(-8),
				notes: cart.map((c) => c.item).join(", ") + " | Patient: " + selected.name + " | MRN: " + selected.mrn + " | Payer: " + payerType.toUpperCase() + " | Patient pays: " + copayDue + " | Covered: " + coverage
			}).select().single();
			if (error) throw error;
			const doneMsg = "Claim " + data.hmo_reference + " sent to Vetting - Total " + fmt(cartTotal) + " - Patient pays " + fmt(copayDue) + " - Covered " + fmt(coverage);
			setMsg(doneMsg);
			toast.success(doneMsg);
			setCart([]);
			await loadTxns();
			setTab("vetting");
		} catch (e) {
			console.error(e);
			toast.error("Claim failed: " + (e.message || e));
		}
		setSaving(false);
	};
	const openReceipt = async (row) => {
		setReceipt(row);
		setReceiptLoading(true);
		setReceiptItems([]);
		try {
			const res = await supabase.from("hospital_invoice_items").select("*").eq("invoice_id", row.id).eq("hospital_id", hospitalId);
			if (!res.error && res.data) setReceiptItems(res.data);
		} catch {} finally {
			setReceiptLoading(false);
		}
	};
	const updateApproval = async (row, table, next) => {
		try {
			const res = await supabase.from(table).update({ status: next }).eq("id", row.id);
			if (res.error) throw res.error;
			toast.success("Marked " + next);
			await loadTxns();
		} catch (e) {
			toast.error(e?.message || "Could not update.");
		}
	};
	const payerBadge = payerType === "nhis" ? "bg-blue-600 text-white" : payerType === "hmo" ? "bg-emerald-600 text-white" : "bg-slate-600 text-white";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-slate-100 p-3 md:p-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto max-w-7xl",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-blue-700 p-4 text-white",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "text-2xl font-black",
							children: "DCoramed | Healthcare Services Billing"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-blue-100",
							children: [hospitalName, " - Invoices, copay, claims and vetting. NHIS drugs 10%, HMO 0%, Private 100%."]
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: "outline",
								className: "bg-white text-blue-700 hover:bg-blue-50",
								onClick: () => {
									loadTxns();
									loadPatients();
								},
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "mr-2 h-4 w-4" }), "Refresh"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								className: "bg-emerald-500 text-white hover:bg-emerald-600",
								onClick: () => setAddOpen(true),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "mr-2 h-4 w-4" }), "Add Service"]
							})]
						})]
					}),
					msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mb-3 rounded-xl border border-emerald-300 bg-emerald-50 p-3 text-sm font-semibold text-emerald-800",
						children: msg
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-4 grid grid-cols-2 gap-3 lg:grid-cols-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
								className: "border-l-4 border-blue-600 bg-white",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
									className: "p-4",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2 text-xs font-bold text-slate-500",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "h-4 w-4 text-blue-600" }), "PATIENT FLOW"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-1 text-2xl font-black text-blue-700",
										children: [stats.flow, " Today"]
									})]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
								className: "border-l-4 border-violet-600 bg-white",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
									className: "p-4",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2 text-xs font-bold text-slate-500",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Receipt, { className: "h-4 w-4 text-violet-600" }), "TOTAL BILLINGS"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mt-1 text-2xl font-black text-violet-700",
										children: fmt(stats.total)
									})]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
								className: "border-l-4 border-emerald-600 bg-white",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
									className: "p-4",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2 text-xs font-bold text-slate-500",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Banknote, { className: "h-4 w-4 text-emerald-600" }), "PAID TODAY"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mt-1 text-2xl font-black text-emerald-700",
										children: fmt(stats.paidToday)
									})]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
								className: "border-l-4 border-amber-500 bg-white",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
									className: "p-4",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2 text-xs font-bold text-slate-500",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-4 w-4 text-amber-600" }), "PENDING VETTING"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mt-1 text-2xl font-black text-amber-600",
										children: stats.pendingHMO
									})]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
								className: "border-l-4 border-rose-600 bg-white",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
									className: "p-4",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2 text-xs font-bold text-slate-500",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wallet, { className: "h-4 w-4 text-rose-600" }), "COPAY DUE (CART)"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mt-1 text-2xl font-black text-rose-600",
										children: fmt(stats.copayDue)
									})]
								})
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tabs, {
						value: tab,
						onValueChange: setTab,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsList, {
								className: "mb-3 flex flex-wrap bg-white",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
										value: "billing",
										children: "Billing"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
										value: "transactions",
										children: "Transactions"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
										value: "vetting",
										children: "Vetting / Claims"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
								value: "billing",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-1 gap-3 lg:grid-cols-12",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-3 lg:col-span-8",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
												className: "border-t-4 border-blue-600",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Patient and Claim Entry" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
													className: "space-y-3",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "flex gap-2",
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																	className: "relative flex-1",
																	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-2 top-2.5 h-4 w-4 text-slate-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
																		value: q,
																		onChange: (e) => searchPatients(e.target.value),
																		placeholder: "Search by MRN, Name, HMO ID...",
																		className: "pl-8"
																	})]
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
																	onClick: () => searchPatients(q),
																	className: "bg-blue-700 hover:bg-blue-800",
																	children: "Search"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
																	variant: "outline",
																	onClick: () => setWalkInOpen(true),
																	children: "Walk-in"
																})
															]
														}),
														patientSearching ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
															className: "text-xs text-slate-500",
															children: "Searching..."
														}) : null,
														patients.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
															className: "max-h-[160px] overflow-auto rounded border",
															children: patients.slice(0, 8).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
																type: "button",
																onClick: () => void pickPatient(p),
																className: "block w-full px-3 py-2 text-left text-xs hover:bg-blue-50",
																children: [
																	p.name,
																	" - ",
																	p.mrn,
																	" - ",
																	p.hmo || "",
																	" - ",
																	p.hmoId || "",
																	" - ",
																	p.payer || ""
																]
															}, p.id))
														}) : null,
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "flex gap-3 rounded-xl bg-blue-50 p-3",
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																	className: "flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-700 font-black text-white",
																	children: selected ? (selected.name || "P").slice(0, 2).toUpperCase() : "-"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																	className: "min-w-0",
																	children: [
																		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																			className: "flex flex-wrap items-center gap-2 text-sm font-bold",
																			children: ["Patient Selected ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																				className: "rounded-full px-2 py-0.5 text-[11px] font-black " + payerBadge,
																				children: ["PAYER: ", selected ? payerType.toUpperCase() : "-"]
																			})]
																		}),
																		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																			className: "text-xs text-slate-600",
																			children: selected ? selected.name + " | MRN: " + selected.mrn + " | HMO: " + (selected.hmo || "-") + " | Enrollee: " + (selected.hmoId || "-") + " | Payer: " + (selected.payer || "-") : walkInName ? "Walk-in: " + walkInName + " (Private)" : "Search and select a real patient above, or use Walk-in."
																		}),
																		selected && payerType === "hmo" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																			className: "mt-1 text-[11px] font-bold text-emerald-700",
																			children: "HMO - Patient pays 0. HMO covers 100%."
																		}) : null,
																		selected && payerType === "nhis" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																			className: "mt-1 text-[11px] font-bold text-blue-700",
																			children: "NHIS - Patient pays 10% of DRUGS only. Labs / Scans need approval."
																		}) : null,
																		(!selected || payerType === "private") && (selected || walkInName) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																			className: "mt-1 text-[11px] font-bold text-slate-700",
																			children: "Private - Patient pays 100%."
																		}) : null
																	]
																}),
																selected ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
																	size: "sm",
																	variant: "outline",
																	className: "ml-auto shrink-0",
																	onClick: () => {
																		setSelected(null);
																		setQ("");
																		setPickedEncounterId(null);
																	},
																	children: "Clear"
																}) : null
															]
														})
													]
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
												className: "border-t-4 border-emerald-600",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
													className: "flex items-center justify-between",
													children: ["Billing Cart ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
														size: "sm",
														onClick: () => setAddOpen(true),
														className: "bg-emerald-600 hover:bg-emerald-700",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "mr-1 h-3 w-3" }), "Add Service"]
													})]
												}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, { children: [
													cart.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "py-4 text-center text-xs text-slate-500",
														children: "No items yet - click ADD SERVICE"
													}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "overflow-x-auto",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Service" }),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Category" }),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Qty" }),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Price" }),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Copay %" }),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Amount" }),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {})
														] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: cart.map((c, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
																className: "font-semibold",
																children: c.item
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
																variant: "outline",
																children: c.type
															}) }),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: c.qty || 1 }),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: fmt(c.price) }),
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, { children: [c.hmo, "%"] }),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
																className: "font-bold",
																children: fmt(c.amount)
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
																size: "sm",
																variant: "ghost",
																onClick: () => setCart(cart.filter((_, j) => j !== i)),
																children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4 text-red-500" })
															}) })
														] }, i)) })] })
													}),
													cart.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
														size: "sm",
														variant: "outline",
														className: "mt-2",
														onClick: () => setCart([]),
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "mr-1 h-3 w-3" }), "Clear cart"]
													}) : null,
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "mt-3 space-y-1 rounded-lg bg-slate-50 p-3 text-xs",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "flex justify-between",
																children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Cart Total" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: fmt(cartTotal) })]
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "flex justify-between",
																children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Drugs Total" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: fmt(drugTotal) })]
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "flex justify-between",
																children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Non-Drug (NHIS Needs Approval)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
																	className: blockedTotal > 0 ? "text-red-600" : "",
																	children: fmt(blockedTotal)
																})]
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "flex justify-between text-blue-700",
																children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: payerType === "hmo" ? "HMO Coverage (100%)" : payerType === "nhis" ? "NHIS Coverage (90% drugs)" : "Coverage" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: fmt(coverage) })]
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "flex justify-between text-base font-black",
																children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: payerType === "hmo" ? "Patient Pays (HMO = 0)" : payerType === "nhis" ? "Copay Due (NHIS Drugs 10% Only)" : "Patient Pays (Private 100%)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: fmt(copayDue) })]
															})
														]
													})
												] })]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
												className: "border-t-4 border-violet-600",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Recent Transactions" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "py-4 text-center text-sm text-slate-500",
													children: "Loading..."
												}) : txns.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "py-4 text-center text-xs text-slate-500",
													children: "No transactions yet - new payments will appear here and stay saved after refresh."
												}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "overflow-x-auto",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Invoice" }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Date" }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Patient" }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Total" }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Mode" }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Status" }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {})
													] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: txns.slice(0, 10).map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
															className: "font-bold",
															children: t.invoice_no
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, { children: [
															fmtDay(t.date),
															" ",
															fmtTime(t.date)
														] }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, { children: [t.patient, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
															className: "text-xs text-slate-500",
															children: t.patient_mrn
														})] }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: fmt(t.total) }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: t.mode }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
															className: String(t.status).toLowerCase() === "paid" ? "bg-emerald-600" : String(t.status).toLowerCase().includes("vetting") ? "bg-amber-500" : "bg-slate-500",
															children: t.status
														}) }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
															size: "sm",
															variant: "outline",
															onClick: () => void openReceipt(t),
															children: "Receipt"
														}) })
													] }, t.id)) })] })
												}) })]
											})
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-3 lg:col-span-4",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
												className: "border-t-4 border-amber-500",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
													className: "flex items-center gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calculator, { className: "h-5 w-5 text-amber-600" }), "Payment and Actions"]
												}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
													className: "space-y-3",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "grid grid-cols-2 gap-2",
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
																	onClick: () => setAddOpen(true),
																	className: "bg-blue-700 hover:bg-blue-800",
																	children: "ADD SERVICE"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
																	onClick: () => setCopayOpen(true),
																	disabled: !cart.length,
																	className: "bg-amber-500 hover:bg-amber-600",
																	children: "APPLY CO-PAY"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
																	onClick: () => void submitClaim(),
																	disabled: saving || !cart.length,
																	className: "bg-violet-600 hover:bg-violet-700",
																	children: "CLAIM SUBMISSION"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
																	variant: "outline",
																	onClick: () => setTab("transactions"),
																	children: "ALL BILLING"
																})
															]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Payment mode" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
															className: "mt-1 grid grid-cols-4 gap-1",
															children: PAY_MODES.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
																size: "sm",
																variant: payMode === m ? "default" : "outline",
																className: payMode === m ? "bg-blue-700 hover:bg-blue-800" : "",
																onClick: () => setPayMode(m),
																children: [m === "Cash" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Banknote, { className: "mr-1 h-3 w-3" }) : m === "Mobile" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Smartphone, { className: "mr-1 h-3 w-3" }) : m === "Card" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CreditCard, { className: "mr-1 h-3 w-3" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "mr-1 h-3 w-3" }), m]
															}, m))
														})] }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
															onClick: () => void processPayment(),
															disabled: saving || !cart.length,
															className: "w-full bg-emerald-600 py-3 hover:bg-emerald-700",
															children: saving ? "Saving..." : "Process Payment - " + fmt(copayDue)
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
															className: "rounded-lg bg-blue-50 p-2 text-[11px] text-blue-800",
															children: "NHIS: Drugs 10% copay, Non-drugs need approval. HMO: Patient pays 0, HMO covers 100%. Private: Pays 100%. Cash / Mobile / Card = Paid and saved. Claim = pending vetting and saved to claims."
														})
													]
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
												className: "border-t-4 border-rose-600",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
													className: "flex items-center gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-5 w-5 text-rose-600" }), "Vetting Required"]
												}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-xs",
													children: [
														approvals.filter((a) => /pending/i.test(String(a.status || ""))).length,
														" approvals awaiting vetting - ",
														claims.filter((c) => /vetting|pending/i.test(String(c.status || ""))).length,
														" claims pending - ",
														txns.filter((t) => String(t.status).toLowerCase() === "paid").length,
														" paid"
													]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "mt-3 flex gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
														size: "sm",
														className: "flex-1 bg-rose-600 hover:bg-rose-700",
														onClick: () => setTab("vetting"),
														children: "Open Vetting"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
														size: "sm",
														variant: "outline",
														className: "flex-1",
														onClick: () => navigate({ to: "/hospital-analytics" }),
														children: "Reporting"
													})]
												})] })]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
												className: "bg-slate-900 text-white",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
													className: "p-4",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "font-black",
														children: "How copay works"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
														className: "mt-2 list-disc space-y-1 pl-4 text-xs text-slate-200",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
																className: "text-blue-300",
																children: "NHIS:"
															}), " 10% of drugs only. Labs, scans, consultation need approval."] }),
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
																className: "text-emerald-300",
																children: "HMO:"
															}), " 0%. HMO covers everything."] }),
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
																className: "text-white",
																children: "Private:"
															}), " 100% of everything."] })
														]
													})]
												})
											})
										]
									})]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
								value: "transactions",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
									className: "space-y-3 p-4",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "relative min-w-[220px] flex-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-2 top-2.5 h-4 w-4 text-slate-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												value: txnSearch,
												onChange: (e) => setTxnSearch(e.target.value),
												placeholder: "Search invoice, patient, MRN...",
												className: "pl-8"
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											value: txnStatus,
											onChange: (e) => setTxnStatus(e.target.value),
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
													value: "pending_vetting",
													children: "Pending vetting"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "pending",
													children: "Pending"
												})
											]
										})]
									}), filteredTxns.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "py-8 text-center text-sm text-slate-500",
										children: "No transactions match this filter."
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "overflow-x-auto",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Invoice" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Date" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Patient" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Total" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Patient Pays" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Covered" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Mode" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Status" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {})
										] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: filteredTxns.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
												className: "font-bold",
												children: t.invoice_no
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, { children: [
												fmtDay(t.date),
												" ",
												fmtTime(t.date)
											] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, { children: [t.patient, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-xs text-slate-500",
												children: t.patient_mrn
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: fmt(t.total) }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: fmt(t.patient_pays) }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: fmt(t.covered) }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: t.mode }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
												className: String(t.status).toLowerCase() === "paid" ? "bg-emerald-600" : "bg-amber-500",
												children: t.status
											}) }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
												size: "sm",
												variant: "outline",
												onClick: () => void openReceipt(t),
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "mr-1 h-3 w-3" }), "Receipt"]
											}) })
										] }, t.id)) })] })
									})]
								}) })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
								value: "vetting",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
										className: "border-t-4 border-amber-500",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "NHIS Approval Requests - Non-drug services waiting for approval" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: approvals.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm text-slate-500",
											children: "No approval requests yet."
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "overflow-x-auto",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Patient" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Service" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Category" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Price" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Status" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Actions" })
											] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: approvals.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, { children: [a.patient_name || "-", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-xs text-slate-500",
													children: a.hmo_name || a.hmo_id || ""
												})] }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: a.service_name }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: a.category }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: fmt(a.total_price) }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, { children: a.status }) }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "flex gap-1",
													children: /pending/i.test(String(a.status || "")) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
														size: "sm",
														className: "bg-emerald-600 hover:bg-emerald-700",
														onClick: () => void updateApproval(a, "hmo_approval_requests", "approved"),
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "mr-1 h-3 w-3" }), "Approve"]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
														size: "sm",
														variant: "outline",
														className: "text-red-600",
														onClick: () => void updateApproval(a, "hmo_approval_requests", "rejected"),
														children: "Reject"
													})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-xs text-slate-500",
														children: "Done"
													})
												}) })
											] }, a.id)) })] })
										}) })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
										className: "border-t-4 border-violet-600",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "HMO / NHIS Claims" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: claims.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm text-slate-500",
											children: "No claims yet."
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "overflow-x-auto",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Reference" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Provider" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Member" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Amount" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Status" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Actions" })
											] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: claims.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
													className: "font-bold",
													children: c.hmo_reference || String(c.id).slice(0, 8)
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: c.hmo_provider }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: c.member_number || "-" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: fmt(c.amount_ngn) }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, { children: c.status }) }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /vetting|pending/i.test(String(c.status || "")) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex gap-1",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
														size: "sm",
														className: "bg-emerald-600 hover:bg-emerald-700",
														onClick: () => void updateApproval(c, "hmo_claims", "approved"),
														children: "Approve"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
														size: "sm",
														variant: "outline",
														className: "text-red-600",
														onClick: () => void updateApproval(c, "hmo_claims", "rejected"),
														children: "Reject"
													})]
												}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-xs text-slate-500",
													children: "Done"
												}) })
											] }, c.id)) })] })
										}) })]
									})]
								})
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: addOpen,
				onOpenChange: setAddOpen,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "max-w-md",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Add Service" }) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Service name" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										value: addForm.name,
										onChange: (e) => setAddForm({
											...addForm,
											name: e.target.value
										}),
										placeholder: "e.g. Full Blood Count",
										list: "billing-services"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("datalist", {
										id: "billing-services",
										children: SERVICE_SUGGESTIONS.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: s }, s))
									})
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Category" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
										value: addForm.type,
										onChange: (e) => setAddForm({
											...addForm,
											type: e.target.value
										}),
										className: "w-full rounded-md border border-slate-300 bg-white px-2 py-2 text-sm",
										children: CATEGORIES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: c,
											children: c
										}, c))
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 text-xs text-slate-500",
										children: "Only Drug counts as a drug for NHIS 10% copay. Everything else is non-drug."
									})
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Unit price (N)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										type: "number",
										value: addForm.price,
										onChange: (e) => setAddForm({
											...addForm,
											price: e.target.value
										}),
										placeholder: "5000"
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Quantity" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										type: "number",
										min: "1",
										value: addForm.qty,
										onChange: (e) => setAddForm({
											...addForm,
											qty: e.target.value
										})
									})] })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									type: "button",
									variant: "outline",
									className: "w-full",
									disabled: priceSearching,
									onClick: () => void lookupPrice(),
									children: priceSearching ? "Finding..." : "Find tariff price"
								}),
								addForm.name && addForm.price ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded bg-slate-50 p-2 text-xs",
									children: [
										"Line total: ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: fmt(num(addForm.price) * Math.max(1, Math.floor(num(addForm.qty) || 1))) }),
										" - ",
										payerType === "nhis" && isDrugCategory(addForm.type) ? "NHIS copay 10% = " + fmt(Math.round(num(addForm.price) * Math.max(1, Math.floor(num(addForm.qty) || 1)) * .1)) : payerType === "hmo" ? "HMO covers 100% - patient pays 0" : payerType === "nhis" ? "NHIS non-drug - needs approval, patient pays 0 now" : "Private - patient pays full"
									]
								}) : null
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							onClick: () => setAddOpen(false),
							children: "Cancel"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							onClick: addToCart,
							className: "bg-blue-700 hover:bg-blue-800",
							children: "Add to Cart"
						})] })
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: copayOpen,
				onOpenChange: setCopayOpen,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "max-w-md",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, {
							className: "flex items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calculator, { className: "h-5 w-5 text-amber-600" }),
								"Copay Breakdown - ",
								payerType.toUpperCase()
							]
						}) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2 rounded-lg bg-slate-50 p-3 text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Cart total" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: fmt(cartTotal) })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Drugs total" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: fmt(drugTotal) })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Non-drug total" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: fmt(nonDrugTotal) })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between text-blue-700",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Covered by ", payerType.toUpperCase()] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: fmt(coverage) })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between text-base font-black",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Patient pays now" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: fmt(copayDue) })]
								}),
								blockedTotal > 0 && isNhis ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded bg-red-50 p-2 text-xs font-bold text-red-700",
									children: [
										"BLOCKED: ",
										fmt(blockedTotal),
										" in non-drug services needs NHIS approval first. Only drugs can be paid now."
									]
								}) : null,
								isHmo ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded bg-emerald-50 p-2 text-xs font-bold text-emerald-700",
									children: [
										"HMO - Patient pays 0. HMO covers ",
										fmt(coverage),
										" (100%)."
									]
								}) : null
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							onClick: () => setCopayOpen(false),
							children: "Close"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							onClick: () => {
								setCopayOpen(false);
								processPayment();
							},
							disabled: !cart.length,
							className: "bg-emerald-600 hover:bg-emerald-700",
							children: "Process Payment"
						})] })
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: walkInOpen,
				onOpenChange: setWalkInOpen,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "max-w-md",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Walk-in Billing" }) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Walk-in name" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								value: walkInName,
								onChange: (e) => setWalkInName(e.target.value),
								placeholder: "Full name of walk-in patient"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-xs text-slate-500",
								children: "Walk-in bills as Private (100%). Pick a registered patient for NHIS / HMO billing."
							})
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							onClick: () => setWalkInOpen(false),
							children: "Cancel"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							onClick: () => {
								if (!walkInName.trim()) {
									toast.error("Enter the walk-in name.");
									return;
								}
								setSelected(null);
								setWalkInOpen(false);
							},
							className: "bg-blue-700 hover:bg-blue-800",
							children: "Use Walk-in"
						})] })
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: !!receipt,
				onOpenChange: (o) => {
					if (!o) setReceipt(null);
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "max-h-[92vh] max-w-md overflow-y-auto",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, {
							className: "flex items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Receipt, { className: "h-5 w-5" }),
								"Receipt - ",
								receipt?.invoice_no
							]
						}) }),
						receipt ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3 text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded bg-blue-700 p-3 text-center text-white",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-black",
										children: hospitalName
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xs",
										children: "Healthcare Services Receipt"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-2 text-xs",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Invoice:" }),
											" ",
											receipt.invoice_no
										] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Date:" }),
											" ",
											fmtDay(receipt.date),
											" ",
											fmtTime(receipt.date)
										] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Patient:" }),
											" ",
											receipt.patient
										] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "MRN:" }),
											" ",
											receipt.patient_mrn || "-"
										] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Mode:" }),
											" ",
											receipt.mode
										] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Status:" }),
											" ",
											receipt.status
										] })
									]
								}),
								receiptLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-slate-500",
									children: "Loading items..."
								}) : receiptItems.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Item" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Qty" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Amount" })
								] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: receiptItems.map((it, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, { children: [it.description, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xs text-slate-500",
										children: it.category
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: it.quantity || 1 }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: fmt(num(it.unit_price_kobo) / 100 * (it.quantity || 1)) })
								] }, i)) })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-slate-500",
									children: "Items are on the invoice. Total below is the saved total."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1 rounded bg-slate-50 p-3 text-xs",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex justify-between",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Total" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: fmt(receipt.total) })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex justify-between",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Covered" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: fmt(receipt.covered) })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex justify-between text-base font-black",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Patient paid" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: fmt(receipt.patient_pays) })]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 text-xs text-emerald-700",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BadgeCheck, { className: "h-4 w-4" }),
										"Thank you. Cashier: ",
										operatorName
									]
								})
							]
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							onClick: () => setReceipt(null),
							children: "Close"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							onClick: () => window.print(),
							className: "bg-blue-700 hover:bg-blue-800",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, { className: "mr-1 h-4 w-4" }), "Print"]
						})] })
					]
				})
			})
		]
	});
}
//#endregion
export { BillingDashboard as component };
