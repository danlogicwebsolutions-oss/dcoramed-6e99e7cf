import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { w as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as useHospital } from "./use-hospital-D5MGPrJt.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-nhis-vetting-ChRigvW2.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var HMO = (p) => p?.hmo_name || p?.hmo_company || p?.hmo_provider || p?.hmo_label || p?.hmo || p?.insurance_type || p?.payer_name || "NHIS";
var ENROLLEE = (p) => p?.hmo_enrollee_id || p?.nhis_id || p?.nhis_number || p?.hmo_reference || p?.dependant_hmo_id || p?.hmo_id || "";
var MRN = (p) => p?.mrn || p?.file_no || p?.hospital_no || p?.patient_no || "";
var BULK_COLORS = [
	{
		head: "bg-[#ede9fe]",
		avatar: "bg-[#7c3aed]",
		ring: "border-[#7c3aed]",
		chip: "bg-[#7c3aed] text-white"
	},
	{
		head: "bg-[#ccfbf1]",
		avatar: "bg-[#0f766e]",
		ring: "border-[#0f766e]",
		chip: "bg-[#0f766e] text-white"
	},
	{
		head: "bg-[#ffedd5]",
		avatar: "bg-[#ea580c]",
		ring: "border-[#ea580c]",
		chip: "bg-[#ea580c] text-white"
	},
	{
		head: "bg-[#fce7f3]",
		avatar: "bg-[#db2777]",
		ring: "border-[#db2777]",
		chip: "bg-[#db2777] text-white"
	},
	{
		head: "bg-[#dcfce7]",
		avatar: "bg-[#15803d]",
		ring: "border-[#15803d]",
		chip: "bg-[#15803d] text-white"
	},
	{
		head: "bg-[#e0e7ff]",
		avatar: "bg-[#4338ca]",
		ring: "border-[#4338ca]",
		chip: "bg-[#4338ca] text-white"
	},
	{
		head: "bg-[#ffe4e6]",
		avatar: "bg-[#e11d48]",
		ring: "border-[#e11d48]",
		chip: "bg-[#e11d48] text-white"
	},
	{
		head: "bg-[#cffafe]",
		avatar: "bg-[#0891b2]",
		ring: "border-[#0891b2]",
		chip: "bg-[#0891b2] text-white"
	}
];
var bulkColor = (key) => {
	let h = 0;
	const s = String(key || "");
	for (let i = 0; i < s.length; i++) h = h * 31 + s.charCodeAt(i) >>> 0;
	return BULK_COLORS[h % BULK_COLORS.length];
};
var deptStyle = (dept) => dept === "PHARMACY" ? "bg-[#0f766e] text-white" : dept === "LAB" ? "bg-[#7c3aed] text-white" : "bg-[#ea580c] text-white";
var deptRow = (dept) => dept === "PHARMACY" ? "bg-[#f0fdfa]" : dept === "LAB" ? "bg-[#f5f3ff]" : "bg-[#fff7ed]";
function getDiagnosisForEncounter(enc, diagRowsForEnc) {
	if (!enc && (!diagRowsForEnc || !diagRowsForEnc.length)) return {
		text: "",
		has: false
	};
	const fromEnc = enc?.diagnosis || enc?.primary_diagnosis || enc?.clinical_diagnosis || enc?.assessment || enc?.final_diagnosis || enc?.doctor_diagnosis || "";
	const code = enc?.diagnosis_code || enc?.icd_code || enc?.icd10_code || enc?.diagnosis_icd || "";
	const savedDiagnoses = (diagRowsForEnc || []).flatMap((note) => {
		const structured = Array.isArray(note?.diagnoses) ? note.diagnoses.map((d) => {
			if (typeof d === "string") return d;
			const name = d?.diagnosis || d?.diagnosis_name || d?.description || d?.name || "";
			const code = d?.icd10_code || d?.code || "";
			return name ? code ? `${code} - ${name}` : name : code;
		}) : [];
		return [note?.diagnosis, ...structured];
	}).map((value) => String(value || "").trim()).filter(Boolean);
	const fromTable = [...new Set(savedDiagnoses)].join("; ");
	const text = [code && fromEnc ? `${code} - ${fromEnc}` : fromEnc || code, fromTable].filter(Boolean).join("; ");
	if (text) return {
		text,
		has: true
	};
	const complaint = enc?.chief_complaint || "";
	return {
		text: complaint ? `Complaint: ${complaint} (NO DIAGNOSIS ENTERED)` : "",
		has: false,
		complaint
	};
}
function getPayer(pat, r) {
	const p = String(pat?.payer_type || r?.payer_type || pat?.hmo_name || "").toLowerCase();
	if (p === "hmo") return "hmo";
	if (p === "nhis" || p === "nhia" || p.includes("nhis") || p.includes("nhia")) return "nhis";
	if (p === "private") return "private";
	const h = String(pat?.hmo_name || pat?.hmo_provider || "").toLowerCase();
	if (h && h !== "private" && !h.includes("nhis") && !h.includes("nhia")) return "hmo";
	return "private";
}
function getRole(ctx) {
	const candidates = [
		ctx?.staff?.role,
		ctx?.staffRole,
		ctx?.role,
		ctx?.userRole,
		ctx?.user?.role,
		ctx?.profile?.role,
		ctx?.currentStaff?.role,
		ctx?.session?.role,
		typeof window !== "undefined" ? localStorage.getItem("staff_role") : "",
		typeof window !== "undefined" ? localStorage.getItem("role") : "",
		typeof window !== "undefined" ? localStorage.getItem("user_role") : "",
		typeof window !== "undefined" ? localStorage.getItem("hospital_role") : ""
	];
	for (const c of candidates) {
		const v = String(c || "").trim().toLowerCase();
		if (v) return v;
	}
	return "";
}
function Page() {
	const navigate = useNavigate();
	const ctx = useHospital();
	const hospitalId = ctx.hospital?.id;
	const [rx, setRx] = (0, import_react.useState)([]);
	const [diag, setDiag] = (0, import_react.useState)([]);
	const [encMap, setEncMap] = (0, import_react.useState)({});
	const [patMap, setPatMap] = (0, import_react.useState)({});
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [busy, setBusy] = (0, import_react.useState)(null);
	const [search, setSearch] = (0, import_react.useState)("");
	const [filter, setFilter] = (0, import_react.useState)("all");
	const [rejectReason, setRejectReason] = (0, import_react.useState)({});
	const [note, setNote] = (0, import_react.useState)("");
	const [expanded, setExpanded] = (0, import_react.useState)({});
	const [view, setView] = (0, import_react.useState)("pending");
	const [diagRows, setDiagRows] = (0, import_react.useState)([]);
	const [invoices, setInvoices] = (0, import_react.useState)([]);
	const [seenSearch, setSeenSearch] = (0, import_react.useState)("");
	const [expandedSeen, setExpandedSeen] = (0, import_react.useState)({});
	const role = getRole(ctx);
	const isCashier = [
		"cashier",
		"billing",
		"accountant",
		"accounts",
		"cashier_officer"
	].includes(role);
	(0, import_react.useEffect)(() => {
		if (isCashier) {
			toast.error("Cashier cannot access NHIS Vetting — returning to Cashier Dashboard.");
			navigate({ to: "/hospital-billing" });
		}
	}, [isCashier, navigate]);
	const load = async () => {
		if (!hospitalId) return;
		setLoading(true);
		const { data: pres } = await supabase.from("hospital_prescriptions").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(500);
		const { data: encs } = await supabase.from("hospital_encounters").select("*,patient:hospital_patients(*)").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(500);
		const m = {};
		const pm = {};
		(encs || []).forEach((e) => {
			m[e.id] = e;
			if (e.patient) pm[e.hospital_patient_id] = e.patient;
		});
		setEncMap(m);
		const { data: pats } = await supabase.from("hospital_patients").select("*").eq("hospital_id", hospitalId).limit(500);
		(pats || []).forEach((p) => {
			if (!pm[p.id]) pm[p.id] = p;
		});
		setPatMap(pm);
		setRx(pres || []);
		const { data: d } = await supabase.from("hospital_diagnostic_orders").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(500);
		setDiag(d || []);
		const { data: diagT } = await supabase.from("hospital_clinical_notes").select("encounter_id, diagnosis, diagnoses").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(500);
		setDiagRows(diagT || []);
		const { data: inv } = await supabase.from("hospital_invoices").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(500);
		setInvoices(inv || []);
		setLoading(false);
	};
	(0, import_react.useEffect)(() => {
		if (!isCashier) load();
	}, [hospitalId, isCashier]);
	(0, import_react.useEffect)(() => {
		if (!hospitalId || isCashier) return;
		let t = null;
		const reloadSoon = () => {
			if (t) clearTimeout(t);
			t = setTimeout(() => {
				load();
			}, 300);
		};
		const ch = supabase.channel(`nhis-vetting-live-${hospitalId}`).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "hospital_prescriptions",
			filter: `hospital_id=eq.${hospitalId}`
		}, reloadSoon).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "hospital_diagnostic_orders",
			filter: `hospital_id=eq.${hospitalId}`
		}, reloadSoon).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "hospital_encounters",
			filter: `hospital_id=eq.${hospitalId}`
		}, reloadSoon).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "hospital_clinical_notes",
			filter: `hospital_id=eq.${hospitalId}`
		}, reloadSoon).subscribe();
		return () => {
			if (t) clearTimeout(t);
			supabase.removeChannel(ch);
		};
	}, [hospitalId, isCashier]);
	const amt = (r) => Number(r.unit_price_kobo || r.price_kobo || 0) / 100 || Number(r.amount || r.total || r.total_amount || 0) || 0;
	const isInsurancePatient = (pat, r) => {
		if (!pat) return true;
		const pt = String(pat.payer_type || r?.payer_type || "").toLowerCase();
		if ([
			"nhis",
			"hmo",
			"nhia"
		].includes(pt)) return true;
		if (pt === "private" && !pat.hmo_name && !pat.hmo_company && !pat.hmo_provider && !pat.nhis_id && !pat.hmo_enrollee_id) return false;
		if (pat.hmo_name || pat.hmo_company || pat.nhis_id || pat.hmo_enrollee_id) return true;
		return pt !== "private";
	};
	const diagForEnc = (encId) => diagRows.filter((d) => d.encounter_id === encId);
	const pharmacyItems = (0, import_react.useMemo)(() => rx.filter((r) => {
		const pat = encMap[r.encounter_id]?.patient || patMap[r.hospital_patient_id];
		const payer = getPayer(pat, r);
		if (payer === "nhis") return false;
		if (payer !== "hmo") return false;
		if (!isInsurancePatient(pat, r)) return false;
		const st = String(r.status || "").toLowerCase();
		const rel = String(r.release_status || "").toLowerCase();
		const vet = String(r.nhis_vetting_status || "").toLowerCase();
		if ([
			"approved",
			"approved_nhis",
			"vetted",
			"dispensed",
			"rejected",
			"rejected_nhis",
			"cancelled"
		].includes(st) || ["approved", "rejected"].includes(vet)) return false;
		if (vet === "pending") return true;
		return [
			"awaiting_vetting",
			"pending",
			"pending_vetting",
			"pending_nhis_approval",
			"awaiting_nhis",
			"awaiting_nhis_vetting",
			"sent_to_nhis",
			"pharmacy_confirmed",
			"awaiting_bill",
			"requested",
			"awaiting_pharmacy",
			"awaiting_release"
		].includes(rel) || [
			"awaiting_vetting",
			"pending",
			"pending_vetting",
			"pending_nhis_approval",
			"awaiting_nhis"
		].includes(st) || !!r.pharmacy_vetted_at;
	}).map((r) => {
		const pat = encMap[r.encounter_id]?.patient || patMap[r.hospital_patient_id];
		const enc = encMap[r.encounter_id];
		const dg = getDiagnosisForEncounter(enc, diagForEnc(r.encounter_id));
		const ready = !!r.pharmacy_vetted_at || [
			"awaiting_nhis",
			"awaiting_nhis_vetting",
			"sent_to_nhis",
			"pharmacy_confirmed"
		].includes(String(r.release_status || "").toLowerCase());
		const vetted = r.nhis_vetting_status || "";
		return {
			id: r.id,
			kind: "PHARMACY",
			dept: "PHARMACY",
			patient: pat?.full_name || pat?.name || "Patient",
			mrn: MRN(pat),
			hmo: HMO(pat),
			nhis: ENROLLEE(pat),
			phone: pat?.phone || "",
			diagnosis: dg.text,
			hasDiagnosis: dg.has,
			complaint: enc?.chief_complaint || "",
			amount: amt(r),
			service: `${r.medication} ${r.dosage || ""} x${r.quantity || 1}`,
			createdAt: r.created_at,
			encounterId: r.encounter_id,
			patientId: pat?.id || r.hospital_patient_id,
			ready,
			pharmacyNote: r.pharmacy_note || "",
			vetting: vetted,
			payer_type: "hmo"
		};
	}), [
		rx,
		encMap,
		patMap,
		diagRows
	]);
	const diagItems = (0, import_react.useMemo)(() => diag.filter((d) => {
		const pat = encMap[d.encounter_id]?.patient || patMap[d.hospital_patient_id] || patMap[d.patient_id];
		if (getPayer(pat, d) === "private") return false;
		if (!isInsurancePatient(pat, d)) return false;
		const st = String(d.status || "").toLowerCase();
		const vet = String(d.nhis_vetting_status || "").toLowerCase();
		if ([
			"approved",
			"approved_nhis",
			"vetted",
			"rejected",
			"rejected_nhis",
			"cancelled",
			"completed",
			"done"
		].includes(st) || ["approved", "rejected"].includes(vet)) return false;
		return true;
	}).map((d) => {
		const pat = encMap[d.encounter_id]?.patient || patMap[d.hospital_patient_id] || patMap[d.patient_id];
		const enc = encMap[d.encounter_id];
		const dg = getDiagnosisForEncounter(enc, diagForEnc(d.encounter_id));
		const dept = String(d.order_kind || "").toLowerCase() === "scan" || /scan|x-ray|ultrasound|mri|ct/i.test(String(d.test_name || "")) ? "RADIOLOGY" : "LAB";
		const service = Array.isArray(d.tests) ? d.tests.join(", ") : d.tests || d.test_name || "Diagnostic";
		return {
			id: d.id,
			kind: "DIAGNOSTIC",
			dept,
			patient: pat?.full_name || pat?.name || "Patient",
			mrn: MRN(pat),
			hmo: HMO(pat),
			nhis: ENROLLEE(pat),
			phone: pat?.phone || "",
			diagnosis: dg.text,
			hasDiagnosis: dg.has,
			complaint: enc?.chief_complaint || "",
			amount: Number(d.amount || d.total || d.total_amount || 0) || 0,
			service,
			createdAt: d.created_at,
			encounterId: d.encounter_id,
			patientId: pat?.id || encMap[d.encounter_id]?.hospital_patient_id || d.hospital_patient_id,
			ready: true,
			pharmacyNote: "",
			vetting: d.nhis_vetting_status || "",
			payer_type: getPayer(pat, d)
		};
	}).filter(Boolean), [
		diag,
		encMap,
		patMap,
		diagRows
	]);
	const allItems = [...pharmacyItems, ...diagItems];
	const groups = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		allItems.forEach((it) => {
			const key = `${it.patientId || it.mrn}__${it.encounterId || "no-enc"}`;
			if (!map.has(key)) map.set(key, {
				key,
				patient: it.patient,
				mrn: it.mrn,
				hmo: it.hmo,
				nhis: it.nhis,
				phone: it.phone,
				diagnosis: it.diagnosis,
				hasDiagnosis: it.hasDiagnosis,
				complaint: it.complaint,
				createdAt: it.createdAt,
				items: []
			});
			const g = map.get(key);
			if (!g.diagnosis && it.diagnosis) g.diagnosis = it.diagnosis;
			if (it.hasDiagnosis) g.hasDiagnosis = true;
			g.items.push(it);
		});
		return [...map.values()].map((g) => ({
			...g,
			total: g.items.filter((x) => x.ready).reduce((s, x) => s + x.amount, 0),
			readyCount: g.items.filter((x) => x.ready).length,
			waitingCount: g.items.filter((x) => !x.ready).length,
			days: Math.max(0, Math.floor((Date.now() - new Date(g.createdAt).getTime()) / 864e5))
		}));
	}, [allItems]);
	const filtered = groups.filter((g) => {
		if (filter === "pharmacy-ready" && !g.items.some((x) => x.kind === "PHARMACY" && x.ready)) return false;
		if (filter === "pharmacy-waiting" && !g.items.some((x) => x.kind === "PHARMACY" && !x.ready)) return false;
		if (filter === "lab" && !g.items.some((x) => x.dept === "LAB")) return false;
		if (filter === "radiology" && !g.items.some((x) => x.dept === "RADIOLOGY")) return false;
		if (search && !`${g.patient} ${g.mrn} ${g.hmo} ${g.nhis} ${g.phone} ${g.diagnosis} ${g.items.map((x) => x.service).join(" ")}`.toLowerCase().includes(search.toLowerCase())) return false;
		return true;
	});
	const seenGroups = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		Object.values(encMap).forEach((enc) => {
			const pat = enc.patient || patMap[enc.hospital_patient_id];
			if (!pat) return;
			const payer = getPayer(pat, enc);
			if (payer === "private") return;
			if (!isInsurancePatient(pat, enc)) return;
			const key = `${enc.hospital_patient_id}__${enc.id}`;
			const dg = getDiagnosisForEncounter(enc, diagForEnc(enc.id));
			const encRx = rx.filter((r) => r.encounter_id === enc.id || r.hospital_patient_id === enc.hospital_patient_id && String(r.created_at || "").slice(0, 10) === String(enc.created_at || "").slice(0, 10));
			const encDiag = diag.filter((d) => d.encounter_id === enc.id || d.hospital_patient_id === enc.hospital_patient_id && String(d.created_at || "").slice(0, 10) === String(enc.created_at || "").slice(0, 10));
			const encInv = invoices.filter((i) => i.encounter_id === enc.id || i.hospital_patient_id === enc.hospital_patient_id && String(i.created_at || "").slice(0, 10) === String(enc.created_at || "").slice(0, 10));
			const rxTotal = encRx.reduce((s, r) => s + (Number(r.unit_price_kobo || 0) / 100 || Number(r.amount || r.total || 0) || 0), 0);
			const diagTotal = encDiag.reduce((s, d) => s + (Number(d.amount || d.total || d.total_amount || 0) || 0), 0);
			const invTotal = encInv.reduce((s, i) => s + (Number(i.total_kobo || 0) / 100 || Number(i.total || i.amount || 0) || 0), 0);
			const paidTotal = encInv.reduce((s, i) => s + (Number(i.amount_paid_kobo || 0) / 100 || Number(i.amount_paid || 0) || 0), 0);
			const billTotal = invTotal > 0 ? invTotal : rxTotal + diagTotal;
			map.set(key, {
				key,
				patient: pat.full_name || pat.name || "Patient",
				mrn: MRN(pat),
				hmo: HMO(pat),
				nhis: ENROLLEE(pat),
				phone: pat.phone || "",
				payer,
				diagnosis: dg.text,
				hasDiagnosis: dg.has,
				complaint: enc.chief_complaint || "",
				stage: enc.stage || enc.status || "—",
				createdAt: enc.created_at,
				rx: encRx,
				diag: encDiag,
				invoices: encInv,
				rxTotal,
				diagTotal,
				billTotal,
				paidTotal,
				balance: Math.max(0, billTotal - paidTotal),
				vettingStatus: [...encRx, ...encDiag].map((x) => x.nhis_vetting_status || x.status || "").join(", ")
			});
		});
		let list = [...map.values()].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
		if (seenSearch) list = list.filter((g) => `${g.patient} ${g.mrn} ${g.hmo} ${g.nhis} ${g.phone} ${g.diagnosis} ${g.rx.map((x) => x.medication).join(" ")} ${g.diag.map((x) => x.test_name || x.tests).join(" ")}`.toLowerCase().includes(seenSearch.toLowerCase()));
		return list;
	}, [
		encMap,
		patMap,
		rx,
		diag,
		invoices,
		diagRows,
		seenSearch
	]);
	const vetRequest = async (it, approve, reason) => {
		if (approve && !it.hasDiagnosis) throw new Error("Cannot approve - NO DIAGNOSIS entered by Doctor. Ask Doctor to add diagnosis first.");
		if (!hospitalId) throw new Error("Hospital access is required");
		const copayNote = (it.payer_type || "hmo") === "nhis" ? "Approved by NHIS Desk - NHIS covers 100% of Labs/Radiology. NO co-pay, NO billing. Send straight to Lab/Radiology." : "Approved by HMO Desk - HMO covers 100%. No payment needed. Send to Dept to perform/dispense.";
		if (it.kind === "PHARMACY") if (approve) {
			const { error } = await supabase.from("hospital_prescriptions").update({
				nhis_vetting_status: "approved",
				vetted_at: (/* @__PURE__ */ new Date()).toISOString(),
				vetting_note: copayNote,
				copay_percent: 0
			}).eq("id", it.id);
			if (error) throw error;
		} else {
			const { error: rpcErr } = await supabase.rpc("hms_reject_insurance_rx", {
				_hospital_id: hospitalId,
				_rx_id: it.id,
				_reason: reason
			});
			if (rpcErr) {
				const msg = String(rpcErr?.message || "");
				if (msg.toLowerCase().includes("function") || msg.toLowerCase().includes("does not exist") || msg.toLowerCase().includes("could not find")) {
					const { error } = await supabase.from("hospital_prescriptions").update({
						nhis_vetting_status: "rejected",
						vetted_at: (/* @__PURE__ */ new Date()).toISOString(),
						vetting_note: reason
					}).eq("id", it.id);
					if (error) throw error;
				} else throw rpcErr;
			}
		}
		else if (approve) {
			const { error } = await supabase.from("hospital_diagnostic_orders").update({
				nhis_vetting_status: "approved",
				vetted_at: (/* @__PURE__ */ new Date()).toISOString(),
				vetting_note: copayNote,
				copay_percent: 0
			}).eq("id", it.id);
			if (error) throw error;
		} else {
			const { error } = await supabase.from("hospital_diagnostic_orders").update({
				nhis_vetting_status: "rejected",
				vetted_at: (/* @__PURE__ */ new Date()).toISOString(),
				vetting_note: reason
			}).eq("id", it.id);
			if (error) throw error;
		}
	};
	const vetOne = async (it, approve) => {
		let reason = "";
		if (!approve) {
			reason = (rejectReason[it.kind + it.id] || "").trim() || prompt(`Deny ${it.service} for ${it.patient} - Reason of denial?`, "Not covered by NHIS / HMO") || "";
			if (!reason) return;
		}
		setBusy(it.kind + it.id);
		try {
			await vetRequest(it, approve, reason);
			await load();
		} catch (e) {
			alert("Vetting failed: " + e.message);
		}
		setBusy(null);
	};
	const vetGroupReady = async (g) => {
		if (!g.hasDiagnosis) return alert("Cannot approve - NO DIAGNOSIS entered by Doctor for this patient. Ask Doctor to add diagnosis first.");
		const ready = g.items.filter((x) => x.ready);
		if (!ready.length) return alert("No ready services - Pharmacy has not sent drugs yet.");
		if (!confirm(`Approve ALL READY for ${g.patient}? (${ready.length})`)) return;
		setBusy(g.key);
		try {
			for (const it of ready) await vetRequest(it, true, note);
			await load();
			alert(`Approved ${ready.length} service(s) - No payment needed, send to Dept.`);
		} catch (e) {
			alert(e.message);
		}
		setBusy(null);
	};
	const go = (to) => navigate({ to });
	const readyTotal = allItems.filter((x) => x.ready).length;
	const waitingPharmacy = allItems.filter((x) => x.kind === "PHARMACY" && !x.ready).length;
	if (isCashier) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen bg-gradient-to-br from-[#7c3aed] via-[#0056D2] to-[#0f766e] flex items-center justify-center p-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-white rounded-2xl p-6 max-w-sm w-full text-center shadow-xl",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "font-black text-lg",
					children: "Cashier cannot access NHIS Vetting"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-gray-500 mt-1",
					children: "Returning you to Cashier Dashboard…"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => go("/hospital-billing"),
					className: "mt-4 bg-[#7c3aed] text-white px-4 py-2 rounded-full font-bold text-sm cursor-pointer",
					children: "Go to Cashier Dashboard →"
				})
			]
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-gradient-to-br from-[#0f766e] via-[#0056D2] to-[#7c3aed] pb-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-[#1e1b4b] text-white px-3 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sticky top-0 z-10 shadow-lg",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => go("/hospital-nhis-desk"),
						className: "bg-white/15 rounded-lg px-2 py-1 cursor-pointer",
						children: "←"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-black text-sm",
						children: "🛡️ NHIS PENDING VETTING — GROUPED BULK"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => go("/hospital-nhis-desk"),
							className: "bg-white text-[#1e1b4b] px-3 py-1.5 rounded-full font-bold text-xs cursor-pointer",
							children: "NHIS Desk"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => go("/hospital-pharmacy"),
							className: "bg-[#0f766e] text-white px-3 py-1.5 rounded-full font-bold text-xs cursor-pointer",
							children: "💊 Pharmacy"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => go("/hospital-billing"),
							className: "bg-[#f59e0b] text-black px-3 py-1.5 rounded-full font-bold text-xs cursor-pointer",
							children: "Billing →"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => go("/hospital-billing-approved"),
							className: "bg-[#db2777] text-white px-3 py-1.5 rounded-full font-bold text-xs cursor-pointer",
							children: "Approved Bills →"
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-[#fef3c7] border-l-8 border-[#f59e0b] mx-2 mt-2 rounded-lg px-3 py-2 text-[11px] text-[#92400e] shadow",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Flow:" }), " Doctor Diagnosis → NHIS Vetting sees Diagnosis → Approve → Dept. NHIS Labs/Radiology → NHIS Desk Approve → straight to Lab/Rad, ₦0, NO co-pay. HMO (all) → NHIS Desk Approve → straight to Dept, ₦0. NHIS Drugs → Pharmacy → Cashier 10% — NEVER in this page. Billing writes billing fields."]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-2 mt-2 flex flex-wrap gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => setView("pending"),
					className: `px-4 py-2 rounded-full text-xs font-black cursor-pointer shadow ${view === "pending" ? "bg-[#f59e0b] text-black" : "bg-white/20 text-white"}`,
					children: [
						"⏳ Pending Vetting (",
						groups.length,
						")"
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => setView("seen"),
					className: `px-4 py-2 rounded-full text-xs font-black cursor-pointer shadow ${view === "seen" ? "bg-[#db2777] text-white" : "bg-white/20 text-white"}`,
					children: [
						"📋 All NHIS Patients Seen (",
						seenGroups.length,
						") — Full Treatment + Full Bill"
					]
				})]
			}),
			view === "pending" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-[#f8fafc] m-2 rounded-3xl p-3 shadow-xl",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 lg:grid-cols-4 gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-[#7c3aed] text-white rounded-2xl p-3 shadow",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[11px] text-white/80 font-bold",
										children: "👥 Bulk Groups"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "font-black text-lg",
										children: [
											groups.length,
											" patients • ",
											allItems.length,
											" services"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-[11px] font-bold bg-white/20 rounded-full px-2 py-0.5 inline-block mt-1",
										children: ["Ready: ", readyTotal]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-[#f59e0b] text-white rounded-2xl p-3 shadow",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] text-white/90 font-bold",
									children: "⏳ Drugs Waiting Pharmacy (HMO only)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-black text-2xl",
									children: waitingPharmacy
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-[#0f766e] text-white rounded-2xl p-3 shadow",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] text-white/80 font-bold",
									children: "💊 Drugs Ready (HMO only)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-black text-2xl",
									children: allItems.filter((x) => x.kind === "PHARMACY" && x.ready).length
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-[#db2777] text-white rounded-2xl p-3 shadow",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] text-white/80 font-bold",
									children: "🔬 Lab / Radiology Direct"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-black text-2xl",
									children: allItems.filter((x) => x.kind === "DIAGNOSTIC").length
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap gap-2 mt-3",
						children: [
							{
								k: "all",
								label: "All",
								cls: "bg-[#7c3aed] text-white border-[#7c3aed]"
							},
							{
								k: "pharmacy-ready",
								label: "💊 Drugs Ready",
								cls: "bg-[#0f766e] text-white border-[#0f766e]"
							},
							{
								k: "pharmacy-waiting",
								label: "⏳ Waiting Pharmacy",
								cls: "bg-[#f59e0b] text-black border-[#f59e0b]"
							},
							{
								k: "lab",
								label: "🔬 Lab",
								cls: "bg-[#4338ca] text-white border-[#4338ca]"
							},
							{
								k: "radiology",
								label: "🩻 Radiology",
								cls: "bg-[#ea580c] text-white border-[#ea580c]"
							}
						].map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setFilter(f.k),
							className: `px-3 py-1.5 rounded-full text-xs font-black border-2 cursor-pointer ${filter === f.k ? f.cls : "bg-white text-gray-700 border-gray-200"}`,
							children: f.label
						}, f.k))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col sm:flex-row sm:items-center justify-between gap-2 mt-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "font-black text-sm text-[#1e1b4b]",
							children: "👥 PENDING VETTING — CLICK PATIENT NAME TO OPEN SERVICES"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setExpanded(Object.fromEntries(filtered.map((g) => [g.key, true]))),
									className: "bg-[#0f766e] text-white px-3 py-2 rounded-full text-[11px] font-black cursor-pointer",
									children: "▼ Expand All"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setExpanded({}),
									className: "bg-[#e11d48] text-white px-3 py-2 rounded-full text-[11px] font-black cursor-pointer",
									children: "▲ Collapse All"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: search,
									onChange: (e) => setSearch(e.target.value),
									placeholder: "Search patient / MRN / HMO / NHIS ID / diagnosis / service...",
									className: "border-2 border-[#c4b5fd] rounded-full px-3 py-2 text-xs w-full sm:w-80 bg-white"
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3 mt-3",
						children: [
							filtered.map((g) => {
								const c = bulkColor(g.key);
								const open = !!expanded[g.key];
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: `border-2 ${c.ring} rounded-2xl overflow-hidden bg-white shadow`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: `${c.head} p-3`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setExpanded((s) => ({
												...s,
												[g.key]: !s[g.key]
											})),
											className: "w-full text-left cursor-pointer",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-start gap-3",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: `${c.avatar} text-white w-12 h-12 rounded-full flex items-center justify-center font-black text-xl shrink-0 shadow`,
														children: String(g.patient || "P").trim().charAt(0).toUpperCase()
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex-1 min-w-0",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "font-black text-lg leading-tight text-[#111827]",
																children: [
																	g.patient,
																	" ",
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																		className: "text-sm",
																		children: open ? "▲" : "▼"
																	})
																]
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																className: "text-[11px] font-bold text-gray-600",
																children: open ? "Tap name to close services" : "👆 Tap name to see services needing vetting"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "flex flex-wrap gap-1.5 mt-1.5",
																children: [
																	/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																		className: "bg-white border rounded-full px-2 py-0.5 text-[11px] font-bold",
																		children: ["MRN: ", g.mrn || "—"]
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																		className: `${c.chip} rounded-full px-2 py-0.5 text-[11px] font-black`,
																		children: ["HMO: ", g.hmo]
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																		className: "bg-white border rounded-full px-2 py-0.5 text-[11px] font-bold",
																		children: ["NHIS / Enrollee ID: ", g.nhis || "— NOT ATTACHED"]
																	}),
																	g.phone ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																		className: "bg-white border rounded-full px-2 py-0.5 text-[11px]",
																		children: ["📞 ", g.phone]
																	}) : null,
																	g.hasDiagnosis ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																		className: "bg-[#15803d] text-white rounded-full px-2 py-0.5 text-[11px] font-black",
																		children: "🩺 Diagnosis attached"
																	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																		className: "bg-[#dc2626] text-white rounded-full px-2 py-0.5 text-[11px] font-black",
																		children: "⚠ NO DIAGNOSIS"
																	})
																]
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "text-[11px] text-gray-700 font-bold mt-1.5",
																children: [
																	g.items.length,
																	" service(s) in this bulk • ",
																	/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																		className: "text-[#15803d]",
																		children: ["Ready: ", g.readyCount]
																	}),
																	" • ",
																	/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																		className: "text-[#b45309]",
																		children: ["Waiting Pharmacy: ", g.waitingCount]
																	}),
																	" • ",
																	g.days,
																	" day(s) • Ready Total: ",
																	g.total > 0 ? `₦${g.total.toLocaleString()}` : "Tariff / To be billed"
																]
															})
														]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "text-right shrink-0 hidden sm:block",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
															className: `${c.avatar} text-white rounded-xl px-3 py-2 font-black`,
															children: g.items.length
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
															className: "text-[10px] font-bold text-gray-600 mt-0.5",
															children: "services"
														})]
													})
												]
											})
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "flex justify-end mt-2",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												disabled: busy === g.key || !g.hasDiagnosis,
												onClick: () => vetGroupReady(g),
												className: "bg-[#16a34a] text-white px-3 py-2 rounded-lg text-xs font-black whitespace-nowrap cursor-pointer shadow disabled:opacity-50 disabled:cursor-not-allowed",
												children: !g.hasDiagnosis ? "🔒 NO DIAGNOSIS - BLOCKED" : "✓ APPROVE ALL READY IN THIS BULK"
											})
										})]
									}), open && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: `m-3 mb-0 rounded-xl p-3 text-[13px] border-2 ${g.hasDiagnosis ? "bg-[#dcfce7] border-[#16a34a]" : "bg-[#fee2e2] border-[#dc2626]"}`,
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "🩺 Doctor Diagnosis:" }),
												" ",
												g.hasDiagnosis ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-black text-[#14532d]",
													children: g.diagnosis
												}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "font-black text-[#991b1b]",
													children: ["⚠ NO DIAGNOSIS ENTERED BY DOCTOR — Cannot Approve. ", g.diagnosis]
												}),
												g.complaint && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "text-gray-600 text-[11px] mt-0.5",
													children: ["Complaint: ", g.complaint]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-[11px] font-bold mt-1 text-gray-700",
													children: "Requested services for this diagnosis are below 👇"
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "overflow-x-auto",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
												className: "w-full text-[11px] min-w-[900px]",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
													className: "text-left text-white bg-[#1e1b4b]",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
															className: "p-2.5",
															children: "Requested Service"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
															className: "p-2.5",
															children: "🩺 Doctor Diagnosis"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
															className: "p-2.5",
															children: "Dept / Status"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
															className: "p-2.5",
															children: "Amount / Pharmacy Note"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
															className: "p-2.5",
															children: "Reason of Denial"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
															className: "p-2.5",
															children: "Action"
														})
													]
												}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: g.items.map((it) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
													className: `border-t align-top ${deptRow(it.dept)}`,
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
															className: "p-2.5",
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
																	className: "text-[12px]",
																	children: it.service
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																	className: "text-gray-500",
																	children: ["PV-", String(it.id).slice(-8).toUpperCase()]
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: "text-[10px] text-[#7c3aed] font-black",
																	children: it.vetting ? `Vetting: ${it.vetting}` : ""
																})
															]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
															className: "p-2.5 min-w-[160px]",
															children: [it.hasDiagnosis ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																className: "font-bold text-[#14532d]",
																children: ["🩺 ", it.diagnosis]
															}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																className: "font-black text-[#991b1b]",
																children: ["⚠ NO DIAGNOSIS", it.diagnosis ? ` — ${it.diagnosis}` : ""]
															}), it.complaint ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "text-gray-500 text-[10px] mt-0.5",
																children: ["Complaint: ", it.complaint]
															}) : null]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
															className: "p-2.5",
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: `${deptStyle(it.dept)} inline-block px-2 py-0.5 rounded-full font-black`,
																	children: it.dept
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
																!it.ready ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: "inline-block bg-[#f59e0b] text-black px-2 py-0.5 rounded-full font-black mt-1",
																	children: "⏳ Waiting Pharmacy Check"
																}) : it.kind === "PHARMACY" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: "inline-block bg-[#0f766e] text-white px-2 py-0.5 rounded-full font-black mt-1",
																	children: "✓ Pharmacy Sent"
																}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: "inline-block bg-[#4338ca] text-white px-2 py-0.5 rounded-full font-black mt-1",
																	children: "Direct to NHIS"
																})
															]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
															className: "p-2.5 font-black",
															children: [
																it.amount > 0 ? `₦${it.amount.toLocaleString()}` : "—",
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: "text-gray-500 font-normal text-[10px]",
																	children: it.pharmacyNote || ""
																})
															]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
															className: "p-2.5",
															children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
																value: rejectReason[it.kind + it.id] || "",
																onChange: (e) => setRejectReason((s) => ({
																	...s,
																	[it.kind + it.id]: e.target.value
																})),
																placeholder: "Reason if denying this one...",
																className: "border-2 border-[#fecdd3] rounded px-2 py-2 w-full text-[11px] min-w-[140px] bg-white"
															})
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
															className: "p-2.5",
															children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																className: "flex gap-1",
																children: it.ready ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
																	type: "button",
																	disabled: busy === it.kind + it.id || !it.hasDiagnosis,
																	onClick: () => vetOne(it, true),
																	className: "bg-[#16a34a] text-white px-2.5 py-2 rounded font-black text-[10px] whitespace-nowrap cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed",
																	children: !it.hasDiagnosis ? "🔒 NO DX" : "✓ APPROVE"
																}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
																	type: "button",
																	disabled: busy === it.kind + it.id,
																	onClick: () => vetOne(it, false),
																	className: "bg-[#dc2626] text-white px-2.5 py-2 rounded font-black text-[10px] whitespace-nowrap cursor-pointer disabled:opacity-50",
																	children: "✕ REJECT"
																})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: "text-[10px] text-gray-400 font-bold",
																	children: "Locked — Pharmacy"
																})
															})
														})
													]
												}, it.kind + it.id)) })]
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "bg-[#fef3c7] px-3 py-2 text-[11px]",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Bulk:" }),
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => vetGroupReady(g),
													className: "bg-[#16a34a] text-white px-3 py-1 rounded font-black cursor-pointer",
													children: "✓ APPROVED — Approve all READY"
												}),
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-gray-600",
													children: "To deny some: use ✕ REJECT per service with reason — rest stay approved. Partial approval."
												})
											]
										})
									] })]
								}, g.key);
							}),
							filtered.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "border-2 border-dashed border-[#c4b5fd] bg-[#ede9fe] rounded-xl p-6 text-center text-[#5b21b6] font-bold",
								children: loading ? "Loading..." : "✓ Nothing pending. NHIS Drugs go to Cashier, not here."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-black text-[#1e1b4b]",
									children: "📝 NHIS Desk Note (added to approvals)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: note,
									onChange: (e) => setNote(e.target.value),
									placeholder: "Approval note...",
									className: "w-full border-2 border-[#c4b5fd] rounded-lg px-2 py-2 text-xs mt-1 bg-white"
								})]
							})
						]
					})
				]
			}),
			view === "seen" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-[#f8fafc] m-2 rounded-3xl p-3 shadow-xl",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col sm:flex-row sm:items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "font-black text-sm text-[#1e1b4b]",
							children: "📋 ALL NHIS / HMO PATIENTS SEEN — Full Treatment + Full Bill"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-[11px] text-gray-500",
							children: "Every NHIS/HMO visit: Diagnosis + Drugs + Labs/Radiology + Invoice + Total Bill + Paid + Balance. Tap a patient name to expand."
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							value: seenSearch,
							onChange: (e) => setSeenSearch(e.target.value),
							placeholder: "Search patient / MRN / HMO / diagnosis / drug...",
							className: "border-2 border-[#f9a8d4] rounded-full px-3 py-2 text-xs w-full sm:w-80 bg-white"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 lg:grid-cols-4 gap-3 mt-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-[#7c3aed] text-white rounded-2xl p-3 shadow",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] text-white/80 font-bold",
									children: "👥 Total Seen"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "font-black text-lg",
									children: [seenGroups.length, " visits"]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-[#0891b2] text-white rounded-2xl p-3 shadow",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] text-white/80 font-bold",
									children: "🧾 Total Bill (All Seen)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "font-black text-lg",
									children: ["₦", seenGroups.reduce((s, g) => s + g.billTotal, 0).toLocaleString()]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-[#16a34a] text-white rounded-2xl p-3 shadow",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] text-white/80 font-bold",
									children: "✅ Total Paid"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "font-black text-lg",
									children: ["₦", seenGroups.reduce((s, g) => s + g.paidTotal, 0).toLocaleString()]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-[#e11d48] text-white rounded-2xl p-3 shadow",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] text-white/80 font-bold",
									children: "⚠ Balance Outstanding"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "font-black text-lg",
									children: ["₦", seenGroups.reduce((s, g) => s + g.balance, 0).toLocaleString()]
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3 mt-3",
						children: [seenGroups.map((g) => {
							const open = !!expandedSeen[g.key];
							const c = bulkColor(g.key);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: `border-2 ${c.ring} rounded-2xl overflow-hidden bg-white shadow`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setExpandedSeen((s) => ({
										...s,
										[g.key]: !s[g.key]
									})),
									className: `w-full text-left ${c.head} p-3 cursor-pointer`,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-start gap-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: `${c.avatar} text-white w-11 h-11 rounded-full flex items-center justify-center font-black text-lg shrink-0 shadow`,
												children: String(g.patient || "P").trim().charAt(0).toUpperCase()
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "font-black text-base",
													children: [
														g.patient,
														" ",
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "text-xs font-normal text-gray-500",
															children: ["• ", new Date(g.createdAt).toLocaleString("en-NG")]
														})
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex flex-wrap gap-1.5 mt-1",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "bg-white border rounded-full px-2 py-0.5 text-[11px] font-bold",
															children: ["MRN: ", g.mrn || "—"]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: `${c.chip} rounded-full px-2 py-0.5 text-[11px] font-black`,
															children: [
																g.payer.toUpperCase(),
																": ",
																g.hmo
															]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "bg-white border rounded-full px-2 py-0.5 text-[11px] font-bold",
															children: ["Enrollee: ", g.nhis || "—"]
														}),
														g.phone ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "bg-white border rounded-full px-2 py-0.5 text-[11px]",
															children: ["📞 ", g.phone]
														}) : null,
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "bg-white border rounded-full px-2 py-0.5 text-[11px]",
															children: ["Stage: ", g.stage]
														})
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: `mt-1.5 text-[12px] ${g.hasDiagnosis ? "text-[#14532d] font-bold" : "text-[#991b1b] font-black"}`,
													children: ["🩺 Diagnosis: ", g.hasDiagnosis ? g.diagnosis : `⚠ NO DIAGNOSIS — ${g.diagnosis || g.complaint || "—"}`]
												})
											] })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-right text-[11px]",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "font-black text-base",
													children: ["Bill: ₦", g.billTotal.toLocaleString()]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "text-[#15803d] font-bold",
													children: ["Paid: ₦", g.paidTotal.toLocaleString()]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "text-[#dc2626] font-bold",
													children: ["Balance: ₦", g.balance.toLocaleString()]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-gray-600 font-bold mt-1",
													children: open ? "▲ Collapse" : "▼ Tap name: Expand Full Treatment ▼"
												})
											]
										})]
									})
								}), open && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3 space-y-3 text-[11px]",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: `rounded-xl p-3 text-[13px] border-2 ${g.hasDiagnosis ? "bg-[#dcfce7] border-[#16a34a]" : "bg-[#fee2e2] border-[#dc2626]"}`,
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "🩺 Doctor Diagnosis:" }),
												" ",
												g.hasDiagnosis ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-black text-[#14532d]",
													children: g.diagnosis
												}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "font-black text-[#991b1b]",
													children: ["⚠ NO DIAGNOSIS — ", g.diagnosis || g.complaint || "—"]
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "grid md:grid-cols-2 gap-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "border-2 border-[#99f6e4] bg-[#f0fdfa] rounded-xl p-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [
													"💊 Drugs Prescribed (",
													g.rx.length,
													") — ₦",
													g.rxTotal.toLocaleString()
												] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
													className: "mt-1 space-y-1",
													children: g.rx.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
														className: "text-gray-500",
														children: "No drugs"
													}) : g.rx.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
														className: "border-b pb-1",
														children: [
															"• ",
															r.medication,
															" ",
															r.dosage || "",
															" x",
															r.quantity || 1,
															" — ₦",
															(Number(r.unit_price_kobo || 0) / 100 || Number(r.amount || 0)).toLocaleString(),
															" • ",
															r.status || "",
															" • Vetting: ",
															r.nhis_vetting_status || "—"
														]
													}, r.id))
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "border-2 border-[#ddd6fe] bg-[#f5f3ff] rounded-xl p-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [
													"🔬 Labs / Radiology (",
													g.diag.length,
													") — ₦",
													g.diagTotal.toLocaleString()
												] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
													className: "mt-1 space-y-1",
													children: g.diag.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
														className: "text-gray-500",
														children: "No labs/radiology"
													}) : g.diag.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
														className: "border-b pb-1",
														children: [
															"• ",
															Array.isArray(d.tests) ? d.tests.join(", ") : d.test_name || d.tests || "Test",
															" (",
															d.order_kind || "",
															") — ₦",
															Number(d.amount || d.total || 0).toLocaleString(),
															" • ",
															d.status || "",
															" • Vetting: ",
															d.nhis_vetting_status || "—"
														]
													}, d.id))
												})]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "border-2 border-[#fde68a] bg-[#fffbeb] rounded-xl p-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [
													"🧾 Invoices / Full Bill (",
													g.invoices.length,
													")"
												] }),
												g.invoices.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "text-gray-500 mt-1",
													children: ["No invoice yet — Bill = Drugs + Labs = ₦", g.billTotal.toLocaleString()]
												}) : g.invoices.map((inv) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "border-b py-1 flex flex-wrap justify-between gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
														"Invoice ",
														String(inv.id).slice(-8).toUpperCase(),
														" • ",
														inv.status || "",
														" • ",
														new Date(inv.created_at).toLocaleDateString("en-NG")
													] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "font-bold",
														children: [
															"Total: ₦",
															(Number(inv.total_kobo || 0) / 100 || Number(inv.total || 0)).toLocaleString(),
															" • Paid: ₦",
															(Number(inv.amount_paid_kobo || 0) / 100 || Number(inv.amount_paid || 0)).toLocaleString()
														]
													})]
												}, inv.id)),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "mt-2 flex flex-wrap gap-3 font-black",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Total Bill: ₦", g.billTotal.toLocaleString()] }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "text-[#15803d]",
															children: ["Paid: ₦", g.paidTotal.toLocaleString()]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "text-[#dc2626]",
															children: ["Balance: ₦", g.balance.toLocaleString()]
														})
													]
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => go("/hospital-billing"),
												className: "bg-[#f59e0b] text-black px-3 py-1.5 rounded-full font-black text-[11px] cursor-pointer",
												children: "Open Billing →"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => go("/hospital-billing-approved"),
												className: "bg-[#db2777] text-white px-3 py-1.5 rounded-full font-black text-[11px] cursor-pointer",
												children: "Approved Bills →"
											})]
										})
									]
								})]
							}, g.key);
						}), seenGroups.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "border-2 border-dashed border-[#f9a8d4] bg-[#fce7f3] rounded-xl p-6 text-center text-[#9d174d] font-bold",
							children: loading ? "Loading..." : "No NHIS/HMO patients seen yet."
						})]
					})
				]
			})
		]
	});
}
//#endregion
export { Page as component };
