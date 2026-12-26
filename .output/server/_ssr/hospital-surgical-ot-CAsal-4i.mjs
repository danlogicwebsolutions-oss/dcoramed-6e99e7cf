import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth } from "./use-auth-oI6wqyqc.mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { H as ShieldCheck, J as Search, X as Scissors, Yn as ChevronRight, n as X, nt as RefreshCw, ut as Plus, wn as Eye, x as TriangleAlert } from "../_libs/lucide-react.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-C-lmQ_lA.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-Bu8jZdbJ.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, t as Dialog } from "./dialog-DIo89e4g.mjs";
import { i as TabsTrigger, n as TabsContent, r as TabsList, t as Tabs } from "./tabs-17BonmaC.mjs";
import { a as useHospital } from "./use-hospital-D5MGPrJt.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-surgical-ot-CAsal-4i.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var OT_ROOMS = [
	"OT 1",
	"OT 2",
	"OT 3",
	"Minor OT",
	"Labour Theatre"
];
var URGENCIES = [
	"Elective",
	"Urgent",
	"Emergency"
];
var ANAESTHESIA_TYPES = [
	"General",
	"Spinal",
	"Local",
	"Sedation",
	"Epidural",
	"Regional",
	"None"
];
var PAYER_TYPES = [
	"Private",
	"HMO",
	"NHIS"
];
var PROCEDURE_SUGGESTIONS = [
	"Appendectomy",
	"Herniorrhaphy (Hernia Repair)",
	"Caesarean Section",
	"Myomectomy",
	"Hysterectomy",
	"Exploratory Laparotomy",
	"Wound Debridement and Suturing",
	"Incision and Drainage",
	"Circumcision",
	"Hydrocelectomy",
	"Thyroidectomy",
	"Cholecystectomy",
	"Mastectomy",
	"Lumpectomy",
	"Prostatectomy",
	"Fracture Fixation (ORIF)",
	"Amputation",
	"Skin Grafting",
	"Episiotomy Repair",
	"Ectopic Pregnancy Surgery",
	"Ovarian Cystectomy",
	"Tonsillectomy"
];
var WHO_ITEMS = {
	sign_in: [
		{
			key: "identity",
			label: "Patient identity, site, procedure and consent confirmed"
		},
		{
			key: "site_marked",
			label: "Site marked (where applicable)"
		},
		{
			key: "anaesthesia_check",
			label: "Anaesthesia machine and medication check complete"
		},
		{
			key: "pulse_oximeter",
			label: "Pulse oximeter on patient and functioning"
		},
		{
			key: "allergy",
			label: "Known allergy checked"
		},
		{
			key: "airway",
			label: "Difficult airway / aspiration risk assessed"
		},
		{
			key: "blood_loss_risk",
			label: "Risk of blood loss over 500ml assessed, IV access and fluids planned"
		}
	],
	time_out: [
		{
			key: "introductions",
			label: "All team members introduced by name and role"
		},
		{
			key: "confirm_patient",
			label: "Patient, site and procedure confirmed aloud"
		},
		{
			key: "antibiotic",
			label: "Antibiotic prophylaxis given within last 60 minutes (or not indicated)"
		},
		{
			key: "critical_events",
			label: "Anticipated critical events discussed (surgeon, anaesthetist, nursing)"
		},
		{
			key: "imaging",
			label: "Essential imaging displayed (where applicable)"
		}
	],
	sign_out: [
		{
			key: "procedure_recorded",
			label: "Name of procedure recorded"
		},
		{
			key: "counts",
			label: "Instrument, sponge and needle counts correct"
		},
		{
			key: "specimen",
			label: "Specimen labelled (patient name, specimen, site)"
		},
		{
			key: "equipment",
			label: "Any equipment problems addressed"
		},
		{
			key: "recovery_concerns",
			label: "Key concerns for recovery and management stated"
		}
	]
};
var PHASE_LABEL = {
	sign_in: "SIGN IN - Before induction",
	time_out: "TIME OUT - Before incision",
	sign_out: "SIGN OUT - Before patient leaves OT"
};
var STATUS_FLOW = {
	scheduled: {
		next: "checked_in",
		label: "Check In Patient"
	},
	checked_in: {
		next: "in_ot",
		label: "Move to OT"
	},
	in_ot: {
		next: "anaesthesia",
		label: "Start Anaesthesia"
	},
	anaesthesia: {
		next: "surgery_started",
		label: "Start Surgery"
	},
	surgery_started: {
		next: "surgery_done",
		label: "Finish Surgery"
	},
	surgery_done: {
		next: "recovery",
		label: "Move to Recovery"
	},
	recovery: {
		next: "completed",
		label: "Complete Case"
	}
};
var STATUS_COLOR = {
	scheduled: "bg-blue-600 text-white",
	checked_in: "bg-cyan-600 text-white",
	in_ot: "bg-violet-600 text-white",
	anaesthesia: "bg-amber-500 text-white",
	surgery_started: "bg-red-600 text-white",
	surgery_done: "bg-orange-500 text-white",
	recovery: "bg-teal-600 text-white",
	completed: "bg-emerald-600 text-white",
	cancelled: "bg-slate-400 text-white",
	postponed: "bg-slate-500 text-white"
};
function todayKey(d) {
	const x = d || /* @__PURE__ */ new Date();
	return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0");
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
function fmtMoney(n) {
	return "N" + Number(n || 0).toLocaleString("en-NG");
}
function calcAge(dob) {
	if (!dob) return "-";
	try {
		const d = new Date(dob);
		const now = /* @__PURE__ */ new Date();
		let a = now.getFullYear() - d.getFullYear();
		const m = now.getMonth() - d.getMonth();
		if (m < 0 || m === 0 && now.getDate() < d.getDate()) a--;
		return String(a);
	} catch {
		return "-";
	}
}
function payerOf(r) {
	const p = String(r?.payer_type || r?.patient?.payer_type || "").toLowerCase();
	if (p.includes("nhis")) return "NHIS";
	if (p.includes("hmo")) return "HMO";
	if (p) return p.toUpperCase();
	if (r?.patient?.hmo_name) return "HMO";
	if (r?.patient?.nhis_id) return "NHIS";
	return "Private";
}
function nameOf(r) {
	return r?.patient_name || r?.patient?.full_name || "-";
}
function mrnOf(r) {
	return r?.mrn || r?.patient?.mrn || "-";
}
function whoProgress(checks, caseId, phase) {
	const rows = checks.filter((c) => c.case_id === caseId && (!phase || c.phase === phase));
	if (!rows.length) return {
		done: 0,
		total: WHO_ITEMS[phase || "sign_in"] ? WHO_ITEMS[phase || "sign_in"].length : 0
	};
	return {
		done: rows.filter((c) => c.is_checked).length,
		total: rows.length
	};
}
function whoPhaseDone(checks, caseId, phase) {
	const p = whoProgress(checks, caseId, phase);
	return p.total > 0 && p.done >= p.total;
}
function HospitalSurgicalOt() {
	const { user, profile } = useAuth();
	const hosp = useHospital();
	const hospitalId = hosp?.hospital?.id ?? null;
	const hospitalName = hosp?.hospital?.name || "Hospital";
	const operatorName = profile?.full_name || user?.email || "OT Officer";
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [tab, setTab] = (0, import_react.useState)("list");
	const [search, setSearch] = (0, import_react.useState)("");
	const [statusFilter, setStatusFilter] = (0, import_react.useState)("all");
	const [roomFilter, setRoomFilter] = (0, import_react.useState)("All");
	const [dateFilter, setDateFilter] = (0, import_react.useState)(todayKey());
	const [showAllDates, setShowAllDates] = (0, import_react.useState)(false);
	const [cases, setCases] = (0, import_react.useState)([]);
	const [checks, setChecks] = (0, import_react.useState)([]);
	const [bookOpen, setBookOpen] = (0, import_react.useState)(false);
	const [patientSearch, setPatientSearch] = (0, import_react.useState)("");
	const [patientResults, setPatientResults] = (0, import_react.useState)([]);
	const [patientSearching, setPatientSearching] = (0, import_react.useState)(false);
	const [pickedPatient, setPickedPatient] = (0, import_react.useState)(null);
	const [pickedEncounterId, setPickedEncounterId] = (0, import_react.useState)(null);
	const [priceSearching, setPriceSearching] = (0, import_react.useState)(false);
	const [bookBusy, setBookBusy] = (0, import_react.useState)(false);
	const [bookForm, setBookForm] = (0, import_react.useState)({
		procedure_name: "",
		procedure_code: "",
		diagnosis: "",
		urgency: "Elective",
		ot_room: "OT 1",
		surgeon_name: "",
		anaesthetist_name: "",
		assistant_surgeon: "",
		scrub_nurse: "",
		circulating_nurse: "",
		anaesthesia_type: "General",
		scheduled_date: todayKey(),
		scheduled_time: "09:00",
		estimated_duration_min: "60",
		payer_type: "Private",
		hmo_name: "",
		price: "",
		notes: ""
	});
	const [detail, setDetail] = (0, import_react.useState)(null);
	const [whoCase, setWhoCase] = (0, import_react.useState)(null);
	const [notesCase, setNotesCase] = (0, import_react.useState)(null);
	const [notesForm, setNotesForm] = (0, import_react.useState)({
		operation_notes: "",
		blood_loss_ml: "",
		specimen_sent: false,
		specimen_details: "",
		complications: "",
		postop_instructions: ""
	});
	const [notesBusy, setNotesBusy] = (0, import_react.useState)(false);
	const [cancelCase, setCancelCase] = (0, import_react.useState)(null);
	const [cancelReason, setCancelReason] = (0, import_react.useState)("");
	const [cancelBusy, setCancelBusy] = (0, import_react.useState)(false);
	const [actionBusy, setActionBusy] = (0, import_react.useState)("");
	const loadAll = (0, import_react.useCallback)(async () => {
		if (!hospitalId) {
			setLoading(false);
			return;
		}
		setLoading(true);
		try {
			const [cRes, wRes] = await Promise.all([supabase.from("hospital_surgical_ot_cases").select("*").eq("hospital_id", hospitalId).order("scheduled_date", { ascending: true }).order("scheduled_time", { ascending: true }).limit(500), supabase.from("hospital_surgical_ot_who_checks").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: true }).limit(2e3)]);
			if (cRes.error) throw cRes.error;
			const rawCases = cRes.data || [];
			const ids = Array.from(new Set(rawCases.map((c) => c.hospital_patient_id || c.patient_id).filter(Boolean)));
			let patientById = {};
			if (ids.length) {
				const pRes = await supabase.from("hospital_patients").select("id, mrn, full_name, phone, date_of_birth, gender, payer_type, hmo_name, nhis_id").in("id", ids);
				if (!pRes.error && pRes.data) pRes.data.forEach((p) => {
					patientById[p.id] = p;
				});
			}
			setCases(rawCases.map((c) => ({
				...c,
				patient: patientById[c.hospital_patient_id] || patientById[c.patient_id] || null
			})));
			if (!wRes.error) setChecks(wRes.data || []);
			else setChecks([]);
		} catch (e) {
			toast.error(e?.message || "Could not load OT cases. Run hospital-surgical-ot.sql first.");
		} finally {
			setLoading(false);
		}
	}, [hospitalId]);
	(0, import_react.useEffect)(() => {
		loadAll();
	}, [loadAll]);
	const q = search.trim().toLowerCase();
	const filtered = (0, import_react.useMemo)(() => {
		return cases.filter((r) => {
			if (!showAllDates && r.scheduled_date && String(r.scheduled_date).slice(0, 10) !== dateFilter) return false;
			if (statusFilter !== "all" && String(r.status || "") !== statusFilter) return false;
			if (roomFilter !== "All" && String(r.ot_room || "") !== roomFilter) return false;
			if (!q) return true;
			return [
				r.ot_no,
				nameOf(r),
				mrnOf(r),
				r.procedure_name,
				r.procedure_code,
				r.diagnosis,
				r.surgeon_name,
				r.anaesthetist_name,
				r.ot_room,
				r.urgency
			].join(" ").toLowerCase().includes(q);
		});
	}, [
		cases,
		q,
		statusFilter,
		roomFilter,
		dateFilter,
		showAllDates
	]);
	const todayCases = (0, import_react.useMemo)(() => cases.filter((r) => String(r.scheduled_date || "").slice(0, 10) === todayKey()), [cases]);
	const stats = (0, import_react.useMemo)(() => ({
		scheduledToday: todayCases.filter((r) => r.status === "scheduled").length,
		inOtNow: cases.filter((r) => [
			"checked_in",
			"in_ot",
			"anaesthesia",
			"surgery_started",
			"surgery_done"
		].includes(String(r.status || ""))).length,
		recovery: cases.filter((r) => r.status === "recovery").length,
		completedToday: cases.filter((r) => r.status === "completed" && String(r.updated_at || "").slice(0, 10) === todayKey()).length,
		emergency: todayCases.filter((r) => r.urgency === "Emergency").length,
		whoIncomplete: cases.filter((r) => [
			"checked_in",
			"in_ot",
			"anaesthesia",
			"surgery_started",
			"surgery_done",
			"recovery"
		].includes(String(r.status || "")) && !(whoPhaseDone(checks, r.id, "sign_in") && whoPhaseDone(checks, r.id, "time_out") && whoPhaseDone(checks, r.id, "sign_out"))).length
	}), [
		cases,
		todayCases,
		checks
	]);
	const searchPatients = async (term) => {
		setPatientSearch(term);
		if (term.trim().length < 2) {
			setPatientResults([]);
			return;
		}
		if (!hospitalId) return;
		setPatientSearching(true);
		try {
			const t = term.trim();
			const res = await supabase.from("hospital_patients").select("id, mrn, full_name, phone, date_of_birth, gender, payer_type, hmo_name, nhis_id").eq("hospital_id", hospitalId).or("mrn.ilike.%" + t + "%,full_name.ilike.%" + t + "%,phone.ilike.%" + t + "%").order("full_name").limit(20);
			if (res.error) throw res.error;
			setPatientResults(res.data || []);
		} catch (e) {
			toast.error(e?.message || "Patient search failed.");
			setPatientResults([]);
		} finally {
			setPatientSearching(false);
		}
	};
	const pickPatient = async (p) => {
		setPickedPatient(p);
		setPatientResults([]);
		setPatientSearch(p.full_name + " (" + p.mrn + ")");
		const payer = String(p.payer_type || "").toLowerCase().includes("nhis") ? "NHIS" : String(p.payer_type || "").toLowerCase().includes("hmo") ? "HMO" : "Private";
		setBookForm((f) => ({
			...f,
			payer_type: payer,
			hmo_name: p.hmo_name || ""
		}));
		try {
			const enc = await supabase.from("hospital_encounters").select("id, diagnosis, diagnosis_code, chief_complaint").eq("hospital_id", hospitalId).eq("hospital_patient_id", p.id).eq("status", "open").order("created_at", { ascending: false }).limit(1).maybeSingle();
			if (!enc.error && enc.data) {
				setPickedEncounterId(enc.data.id);
				setBookForm((f) => ({
					...f,
					diagnosis: enc.data.diagnosis || enc.data.chief_complaint || f.diagnosis
				}));
			}
		} catch {}
	};
	const lookupPrice = async () => {
		const term = bookForm.procedure_name.trim();
		if (term.length < 3) {
			toast.error("Type at least 3 letters of the procedure first.");
			return;
		}
		setPriceSearching(true);
		try {
			const first = term.split(" ")[0];
			let price = 0;
			let code = "";
			const nRes = await supabase.from("hospital_nhis_price_list").select("code, service_name, nhis_price, private_price").eq("hospital_id", hospitalId).ilike("service_name", "%" + first + "%").limit(20);
			if (!nRes.error && (nRes.data || []).length) {
				const hit = (nRes.data || []).find((r) => String(r.service_name || "").toLowerCase().includes(term.toLowerCase())) || nRes.data[0];
				price = Number(bookForm.payer_type === "NHIS" ? hit.nhis_price || hit.private_price || 0 : hit.private_price || hit.nhis_price || 0);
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
				setBookForm((f) => ({
					...f,
					price: String(price),
					procedure_code: f.procedure_code || code
				}));
				toast.success("Tariff price found: " + fmtMoney(price));
			} else toast.error("No tariff price found. Enter the price manually.");
		} catch (e) {
			toast.error(e?.message || "Price lookup failed. Enter the price manually.");
		} finally {
			setPriceSearching(false);
		}
	};
	const nextOtNo = () => {
		const nums = cases.map((c) => Number(String(c.ot_no || "").replace(/[^0-9]/g, ""))).filter((n) => !Number.isNaN(n));
		const next = (nums.length ? Math.max(...nums) : 0) + 1;
		return "OT-" + String(next).padStart(3, "0");
	};
	const createCase = async () => {
		if (!hospitalId) return;
		if (!pickedPatient) {
			toast.error("Pick a patient first.");
			return;
		}
		if (!bookForm.procedure_name.trim()) {
			toast.error("Enter the procedure name.");
			return;
		}
		if (!bookForm.surgeon_name.trim()) {
			toast.error("Enter the surgeon name.");
			return;
		}
		setBookBusy(true);
		try {
			const price = Number(bookForm.price || 0);
			const copayPct = bookForm.payer_type === "NHIS" ? 10 : bookForm.payer_type === "HMO" ? 0 : 100;
			const otNo = nextOtNo();
			const payload = {
				hospital_id: hospitalId,
				ot_no: otNo,
				hospital_patient_id: pickedPatient.id,
				patient_id: pickedPatient.id,
				patient_name: pickedPatient.full_name,
				mrn: pickedPatient.mrn,
				phone: pickedPatient.phone || null,
				gender: pickedPatient.gender || null,
				date_of_birth: pickedPatient.date_of_birth || null,
				payer_type: bookForm.payer_type,
				hmo_name: bookForm.hmo_name || null,
				encounter_id: pickedEncounterId,
				procedure_name: bookForm.procedure_name.trim(),
				procedure_code: bookForm.procedure_code.trim() || null,
				diagnosis: bookForm.diagnosis.trim() || null,
				urgency: bookForm.urgency,
				ot_room: bookForm.ot_room,
				surgeon_name: bookForm.surgeon_name.trim(),
				anaesthetist_name: bookForm.anaesthetist_name.trim() || null,
				assistant_surgeon: bookForm.assistant_surgeon.trim() || null,
				scrub_nurse: bookForm.scrub_nurse.trim() || null,
				circulating_nurse: bookForm.circulating_nurse.trim() || null,
				anaesthesia_type: bookForm.anaesthesia_type,
				scheduled_date: bookForm.scheduled_date,
				scheduled_time: bookForm.scheduled_time,
				estimated_duration_min: Number(bookForm.estimated_duration_min || 60),
				price,
				copay_percent: copayPct,
				copay_amount: Math.round(price * copayPct / 100),
				payment_status: bookForm.payer_type === "Private" ? "unpaid" : "vetting_required",
				nhis_vetting_status: bookForm.payer_type === "Private" ? "not_required" : "pending",
				status: "scheduled",
				notes: bookForm.notes.trim() || null,
				created_by: operatorName,
				created_by_name: operatorName
			};
			const ins = await supabase.from("hospital_surgical_ot_cases").insert(payload).select("id").single();
			if (ins.error) throw ins.error;
			const caseId = ins.data.id;
			const rows = [];
			Object.keys(WHO_ITEMS).forEach((phase) => {
				WHO_ITEMS[phase].forEach((it) => rows.push({
					hospital_id: hospitalId,
					case_id: caseId,
					phase,
					item_key: it.key,
					item_label: it.label,
					is_checked: false
				}));
			});
			const chk = await supabase.from("hospital_surgical_ot_who_checks").insert(rows);
			if (chk.error) throw chk.error;
			toast.success(otNo + " booked for " + pickedPatient.full_name);
			setBookOpen(false);
			setPickedPatient(null);
			setPickedEncounterId(null);
			setPatientSearch("");
			setPatientResults([]);
			setBookForm({
				procedure_name: "",
				procedure_code: "",
				diagnosis: "",
				urgency: "Elective",
				ot_room: "OT 1",
				surgeon_name: "",
				anaesthetist_name: "",
				assistant_surgeon: "",
				scrub_nurse: "",
				circulating_nurse: "",
				anaesthesia_type: "General",
				scheduled_date: todayKey(),
				scheduled_time: "09:00",
				estimated_duration_min: "60",
				payer_type: "Private",
				hmo_name: "",
				price: "",
				notes: ""
			});
			await loadAll();
		} catch (e) {
			toast.error(e?.message || "Could not book surgery.");
		} finally {
			setBookBusy(false);
		}
	};
	const advanceStatus = async (row) => {
		const flow = STATUS_FLOW[String(row.status || "")];
		if (!flow) return;
		if (flow.next === "surgery_started" && !whoPhaseDone(checks, row.id, "sign_in")) {
			toast.error("Complete WHO SIGN IN before starting surgery.");
			return;
		}
		if (flow.next === "surgery_started" && !whoPhaseDone(checks, row.id, "time_out")) {
			toast.error("Complete WHO TIME OUT before starting surgery.");
			return;
		}
		if (flow.next === "completed" && !whoPhaseDone(checks, row.id, "sign_out")) {
			toast.error("Complete WHO SIGN OUT before completing the case.");
			return;
		}
		setActionBusy(row.id + ":" + flow.next);
		try {
			const patch = {
				status: flow.next,
				updated_at: (/* @__PURE__ */ new Date()).toISOString()
			};
			const now = (/* @__PURE__ */ new Date()).toISOString();
			if (flow.next === "anaesthesia") patch.anaesthesia_started_at = now;
			if (flow.next === "surgery_started") patch.surgery_started_at = now;
			if (flow.next === "surgery_done") patch.surgery_ended_at = now;
			if (flow.next === "completed") patch.completed_at = now;
			const res = await supabase.from("hospital_surgical_ot_cases").update(patch).eq("id", row.id).eq("hospital_id", hospitalId);
			if (res.error) throw res.error;
			toast.success(row.ot_no + " - " + flow.label);
			await loadAll();
			if (detail && detail.id === row.id) setDetail({
				...detail,
				...patch
			});
		} catch (e) {
			toast.error(e?.message || "Could not update status.");
		} finally {
			setActionBusy("");
		}
	};
	const toggleCheck = async (checkRow) => {
		const nextVal = !checkRow.is_checked;
		const phase = checkRow.phase;
		const caseId = checkRow.case_id;
		if (nextVal) {
			if (phase === "time_out" && !whoPhaseDone(checks, caseId, "sign_in")) {
				toast.error("Complete SIGN IN first.");
				return;
			}
			if (phase === "sign_out" && !whoPhaseDone(checks, caseId, "time_out")) {
				toast.error("Complete TIME OUT first.");
				return;
			}
		}
		try {
			const res = await supabase.from("hospital_surgical_ot_who_checks").update({
				is_checked: nextVal,
				checked_by: nextVal ? operatorName : null,
				checked_at: nextVal ? (/* @__PURE__ */ new Date()).toISOString() : null
			}).eq("id", checkRow.id).eq("hospital_id", hospitalId);
			if (res.error) throw res.error;
			const nextChecks = checks.map((c) => c.id === checkRow.id ? {
				...c,
				is_checked: nextVal,
				checked_by: nextVal ? operatorName : null
			} : c);
			setChecks(nextChecks);
			const patch = {};
			if (whoPhaseDone(nextChecks, caseId, "sign_in")) patch.who_sign_in_done = true;
			if (whoPhaseDone(nextChecks, caseId, "time_out")) patch.who_time_out_done = true;
			if (whoPhaseDone(nextChecks, caseId, "sign_out")) patch.who_sign_out_done = true;
			if (Object.keys(patch).length) {
				await supabase.from("hospital_surgical_ot_cases").update(patch).eq("id", caseId).eq("hospital_id", hospitalId);
				await loadAll();
			}
		} catch (e) {
			toast.error(e?.message || "Could not update checklist.");
		}
	};
	const openNotes = (row) => {
		setNotesCase(row);
		setNotesForm({
			operation_notes: row.operation_notes || "",
			blood_loss_ml: row.blood_loss_ml != null ? String(row.blood_loss_ml) : "",
			specimen_sent: !!row.specimen_sent,
			specimen_details: row.specimen_details || "",
			complications: row.complications || "",
			postop_instructions: row.postop_instructions || ""
		});
	};
	const saveNotes = async () => {
		if (!notesCase) return;
		setNotesBusy(true);
		try {
			const patch = {
				operation_notes: notesForm.operation_notes.trim() || null,
				blood_loss_ml: notesForm.blood_loss_ml ? Number(notesForm.blood_loss_ml) : null,
				specimen_sent: notesForm.specimen_sent,
				specimen_details: notesForm.specimen_details.trim() || null,
				complications: notesForm.complications.trim() || null,
				postop_instructions: notesForm.postop_instructions.trim() || null,
				updated_at: (/* @__PURE__ */ new Date()).toISOString()
			};
			const res = await supabase.from("hospital_surgical_ot_cases").update(patch).eq("id", notesCase.id).eq("hospital_id", hospitalId);
			if (res.error) throw res.error;
			toast.success("Operation notes saved.");
			setNotesCase(null);
			await loadAll();
		} catch (e) {
			toast.error(e?.message || "Could not save notes.");
		} finally {
			setNotesBusy(false);
		}
	};
	const doCancel = async (toStatus) => {
		if (!cancelCase) return;
		setCancelBusy(true);
		try {
			const patch = {
				status: toStatus,
				cancel_reason: cancelReason.trim() || null,
				updated_at: (/* @__PURE__ */ new Date()).toISOString()
			};
			const res = await supabase.from("hospital_surgical_ot_cases").update(patch).eq("id", cancelCase.id).eq("hospital_id", hospitalId);
			if (res.error) throw res.error;
			toast.success(cancelCase.ot_no + " " + toStatus);
			setCancelCase(null);
			setCancelReason("");
			await loadAll();
		} catch (e) {
			toast.error(e?.message || "Could not update case.");
		} finally {
			setCancelBusy(false);
		}
	};
	const markVetting = async (row, next) => {
		try {
			const patch = {
				nhis_vetting_status: next,
				payment_status: next === "approved" ? "approved" : "vetting_required",
				updated_at: (/* @__PURE__ */ new Date()).toISOString()
			};
			const res = await supabase.from("hospital_surgical_ot_cases").update(patch).eq("id", row.id).eq("hospital_id", hospitalId);
			if (res.error) throw res.error;
			toast.success(row.ot_no + " vetting " + next);
			await loadAll();
		} catch (e) {
			toast.error(e?.message || "Could not update vetting.");
		}
	};
	const whoFor = (caseId) => checks.filter((c) => c.case_id === caseId);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-slate-100 p-3 md:p-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto max-w-7xl",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-4 flex flex-wrap items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "text-2xl font-black text-slate-900",
							children: "Surgical OT - WHO Safety Checklist"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-slate-600",
							children: [hospitalName, " - Theatre list, WHO Sign In / Time Out / Sign Out, operation notes and recovery."]
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: "outline",
								onClick: () => void loadAll(),
								disabled: loading,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "mr-2 h-4 w-4" }), "Refresh"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								onClick: () => setBookOpen(true),
								className: "bg-blue-700 hover:bg-blue-800",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "mr-2 h-4 w-4" }), "Book Surgery"]
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-4 grid grid-cols-2 gap-3 md:grid-cols-6",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
								className: "border-l-4 border-blue-600",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
									className: "p-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xs font-bold text-slate-500",
										children: "SCHEDULED TODAY"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-2xl font-black text-blue-700",
										children: stats.scheduledToday
									})]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
								className: "border-l-4 border-red-600",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
									className: "p-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xs font-bold text-slate-500",
										children: "IN OT NOW"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-2xl font-black text-red-600",
										children: stats.inOtNow
									})]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
								className: "border-l-4 border-teal-600",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
									className: "p-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xs font-bold text-slate-500",
										children: "RECOVERY"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-2xl font-black text-teal-700",
										children: stats.recovery
									})]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
								className: "border-l-4 border-emerald-600",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
									className: "p-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xs font-bold text-slate-500",
										children: "COMPLETED TODAY"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-2xl font-black text-emerald-700",
										children: stats.completedToday
									})]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
								className: "border-l-4 border-amber-500",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
									className: "p-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xs font-bold text-slate-500",
										children: "EMERGENCY TODAY"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-2xl font-black text-amber-600",
										children: stats.emergency
									})]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
								className: "border-l-4 border-rose-600",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
									className: "p-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xs font-bold text-slate-500",
										children: "WHO INCOMPLETE"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-2xl font-black text-rose-600",
										children: stats.whoIncomplete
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
								className: "mb-3 flex flex-wrap",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
										value: "list",
										children: "OT List"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
										value: "who",
										children: "WHO Checklist"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
										value: "completed",
										children: "Completed / History"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
								value: "list",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
									className: "space-y-3 p-4",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap gap-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "relative min-w-[220px] flex-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-2 top-2.5 h-4 w-4 text-slate-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
													value: search,
													onChange: (e) => setSearch(e.target.value),
													placeholder: "Search patient, OT no, procedure, surgeon...",
													className: "pl-8"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
												value: statusFilter,
												onChange: (e) => setStatusFilter(e.target.value),
												className: "rounded-md border border-slate-300 bg-white px-2 py-2 text-sm",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "all",
													children: "All statuses"
												}), Object.keys(STATUS_FLOW).concat([
													"completed",
													"cancelled",
													"postponed"
												]).map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: s,
													children: s
												}, s))]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
												value: roomFilter,
												onChange: (e) => setRoomFilter(e.target.value),
												className: "rounded-md border border-slate-300 bg-white px-2 py-2 text-sm",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "All",
													children: "All rooms"
												}), OT_ROOMS.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: r,
													children: r
												}, r))]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												type: "date",
												value: dateFilter,
												onChange: (e) => setDateFilter(e.target.value),
												className: "w-[170px]",
												disabled: showAllDates
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
												className: "flex items-center gap-2 text-sm",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													type: "checkbox",
													checked: showAllDates,
													onChange: (e) => setShowAllDates(e.target.checked)
												}), " All dates"]
											})
										]
									}), loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "py-8 text-center text-sm text-slate-500",
										children: "Loading OT list..."
									}) : filtered.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "py-8 text-center",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scissors, { className: "mx-auto mb-2 h-8 w-8 text-slate-300" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm text-slate-500",
											children: "No OT cases for this filter. Book a surgery to start the list."
										})]
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "overflow-x-auto",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "OT No" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Patient" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Procedure" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Date / Room" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Team" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Payer" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "WHO" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Status" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Actions" })
										] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: filtered.map((r) => {
											const si = whoProgress(checks, r.id, "sign_in");
											const to = whoProgress(checks, r.id, "time_out");
											const so = whoProgress(checks, r.id, "sign_out");
											const flow = STATUS_FLOW[String(r.status || "")];
											return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
													className: "font-black",
													children: [r.ot_no, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "text-xs font-normal text-slate-500",
														children: r.urgency
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, { children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "font-bold",
														children: nameOf(r)
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "text-xs text-slate-500",
														children: [
															mrnOf(r),
															" - Age ",
															calcAge(r.date_of_birth || r.patient?.date_of_birth)
														]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "text-xs text-slate-500",
														children: r.phone || r.patient?.phone || ""
													})
												] }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, { children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "font-semibold",
														children: r.procedure_name
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "text-xs text-slate-500",
														children: r.diagnosis || ""
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "text-xs font-bold",
														children: [
															fmtMoney(r.price),
															" ",
															r.payer_type === "NHIS" ? "(Copay " + fmtMoney(r.copay_amount) + ")" : ""
														]
													})
												] }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
													fmtDay(r.scheduled_date),
													" ",
													String(r.scheduled_time || "").slice(0, 5)
												] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "text-xs text-slate-500",
													children: [
														r.ot_room,
														" - ",
														r.estimated_duration_min || 60,
														" min"
													]
												})] }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-sm",
													children: r.surgeon_name
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "text-xs text-slate-500",
													children: ["Anaes: ", r.anaesthetist_name || "-"]
												})] }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, { children: payerOf(r) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "mt-1 text-xs text-slate-500",
													children: r.nhis_vetting_status || ""
												})] }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "text-xs",
													children: [
														"IN ",
														si.done,
														"/",
														si.total,
														" - OUT ",
														to.done,
														"/",
														to.total,
														" - SIGN ",
														so.done,
														"/",
														so.total
													]
												}) }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "inline-flex rounded-full px-2 py-0.5 text-[11px] font-black " + (STATUS_COLOR[String(r.status || "")] || "bg-slate-200 text-slate-700"),
													children: String(r.status || "").replace(/_/g, " ")
												}) }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex flex-wrap gap-1",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
															size: "sm",
															variant: "outline",
															onClick: () => setDetail(r),
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "mr-1 h-3 w-3" }), "View"]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
															size: "sm",
															variant: "outline",
															onClick: () => {
																setWhoCase(r);
																setTab("who");
															},
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "mr-1 h-3 w-3" }), "WHO"]
														}),
														flow ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
															size: "sm",
															className: "bg-emerald-600 hover:bg-emerald-700",
															disabled: actionBusy === r.id + ":" + flow.next,
															onClick: () => void advanceStatus(r),
															children: [flow.label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "ml-1 h-3 w-3" })]
														}) : null,
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
															size: "sm",
															variant: "outline",
															onClick: () => openNotes(r),
															children: "Notes"
														}),
														["scheduled", "checked_in"].includes(String(r.status || "")) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
															size: "sm",
															variant: "outline",
															className: "text-red-600",
															onClick: () => setCancelCase(r),
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "mr-1 h-3 w-3" }), "Cancel"]
														}) : null
													]
												}) })
											] }, r.id);
										}) })] })
									})]
								}) })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
								value: "who",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-5 w-5 text-emerald-600" }), "WHO Surgical Safety Checklist"]
								}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
									className: "space-y-4",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											value: whoCase ? whoCase.id : "",
											onChange: (e) => setWhoCase(cases.find((c) => c.id === e.target.value) || null),
											className: "rounded-md border border-slate-300 bg-white px-2 py-2 text-sm min-w-[280px]",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "",
												children: "Pick a case..."
											}), cases.filter((c) => !["completed", "cancelled"].includes(String(c.status || ""))).map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
												value: c.id,
												children: [
													c.ot_no,
													" - ",
													nameOf(c),
													" - ",
													c.procedure_name
												]
											}, c.id))]
										}), whoCase ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											variant: "outline",
											onClick: () => setDetail(whoCase),
											children: "View case"
										}) : null]
									}), !whoCase ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-slate-500",
										children: "Pick a case above, or tap WHO on any row in the OT List. Complete SIGN IN, then TIME OUT, then SIGN OUT. Surgery cannot start until SIGN IN and TIME OUT are complete."
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-4",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-md bg-blue-50 p-3 text-sm",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: whoCase.ot_no }),
												" - ",
												nameOf(whoCase),
												" - ",
												whoCase.procedure_name,
												" - ",
												whoCase.ot_room,
												" - Surgeon: ",
												whoCase.surgeon_name
											]
										}), Object.keys(WHO_ITEMS).map((phase) => {
											const rows = whoFor(whoCase.id).filter((c) => c.phase === phase);
											const done = rows.filter((c) => c.is_checked).length;
											return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "rounded-md border p-3",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "mb-2 flex items-center justify-between",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
														className: "font-black",
														children: PHASE_LABEL[phase]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
														className: done >= rows.length ? "bg-emerald-600" : "bg-amber-500",
														children: [
															done,
															"/",
															rows.length,
															" done"
														]
													})]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "space-y-2",
													children: rows.map((it) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
														className: "flex items-start gap-2 rounded bg-slate-50 p-2 text-sm",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
																type: "checkbox",
																checked: !!it.is_checked,
																onChange: () => void toggleCheck(it),
																className: "mt-0.5 h-4 w-4"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: it.is_checked ? "line-through text-slate-500" : "",
																children: it.item_label
															}),
															it.checked_by ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																className: "ml-auto text-xs text-slate-400",
																children: ["by ", it.checked_by]
															}) : null
														]
													}, it.id))
												})]
											}, phase);
										})]
									})]
								})] })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
								value: "completed",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Completed / History" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: cases.filter((r) => [
									"completed",
									"cancelled",
									"postponed"
								].includes(String(r.status || ""))).length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-slate-500",
									children: "No completed, cancelled or postponed cases yet."
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "overflow-x-auto",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "OT No" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Patient" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Procedure" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Date" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Surgeon" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Status" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Actions" })
									] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: cases.filter((r) => [
										"completed",
										"cancelled",
										"postponed"
									].includes(String(r.status || ""))).slice(0, 200).map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
											className: "font-black",
											children: r.ot_no
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, { children: [nameOf(r), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-xs text-slate-500",
											children: mrnOf(r)
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: r.procedure_name }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: fmtDay(r.scheduled_date) }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: r.surgeon_name }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, { children: String(r.status || "") }), r.cancel_reason ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-xs text-red-500",
											children: r.cancel_reason
										}) : null] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "sm",
											variant: "outline",
											onClick: () => setDetail(r),
											children: "View"
										}) })
									] }, r.id)) })] })
								}) })] })
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: bookOpen,
				onOpenChange: setBookOpen,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "max-h-[92vh] max-w-2xl overflow-y-auto",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Book Surgery - OT" }) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Search patient (name, MRN, phone) - type 2+ letters" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										value: patientSearch,
										onChange: (e) => void searchPatients(e.target.value),
										placeholder: "Type patient name or MRN..."
									}),
									patientSearching ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-slate-500",
										children: "Searching..."
									}) : null,
									patientResults.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mt-1 max-h-44 overflow-y-auto rounded border",
										children: patientResults.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											className: "block w-full px-2 py-2 text-left text-sm hover:bg-blue-50",
											onClick: () => void pickPatient(p),
											children: [
												p.full_name,
												" - ",
												p.mrn,
												" - ",
												p.phone || "",
												" - ",
												payerOf({ patient: p })
											]
										}, p.id))
									}) : null,
									pickedPatient ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "mt-1 text-sm font-bold text-emerald-700",
										children: [
											"Picked: ",
											pickedPatient.full_name,
											" (",
											pickedPatient.mrn,
											") - ",
											payerOf({ patient: pickedPatient })
										]
									}) : null
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-1 gap-3 md:grid-cols-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Procedure *" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												value: bookForm.procedure_name,
												onChange: (e) => setBookForm({
													...bookForm,
													procedure_name: e.target.value
												}),
												placeholder: "e.g. Appendectomy",
												list: "ot-procedures"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("datalist", {
												id: "ot-procedures",
												children: PROCEDURE_SUGGESTIONS.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: s }, s))
											})
										] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Procedure code" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											value: bookForm.procedure_code,
											onChange: (e) => setBookForm({
												...bookForm,
												procedure_code: e.target.value
											}),
											placeholder: "Optional"
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Diagnosis" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											value: bookForm.diagnosis,
											onChange: (e) => setBookForm({
												...bookForm,
												diagnosis: e.target.value
											}),
											placeholder: "Diagnosis / indication"
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Urgency" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
											value: bookForm.urgency,
											onChange: (e) => setBookForm({
												...bookForm,
												urgency: e.target.value
											}),
											className: "w-full rounded-md border border-slate-300 bg-white px-2 py-2 text-sm",
											children: URGENCIES.map((u) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: u,
												children: u
											}, u))
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "OT Room" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
											value: bookForm.ot_room,
											onChange: (e) => setBookForm({
												...bookForm,
												ot_room: e.target.value
											}),
											className: "w-full rounded-md border border-slate-300 bg-white px-2 py-2 text-sm",
											children: OT_ROOMS.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: r,
												children: r
											}, r))
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Anaesthesia type" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
											value: bookForm.anaesthesia_type,
											onChange: (e) => setBookForm({
												...bookForm,
												anaesthesia_type: e.target.value
											}),
											className: "w-full rounded-md border border-slate-300 bg-white px-2 py-2 text-sm",
											children: ANAESTHESIA_TYPES.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: a,
												children: a
											}, a))
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Surgeon *" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											value: bookForm.surgeon_name,
											onChange: (e) => setBookForm({
												...bookForm,
												surgeon_name: e.target.value
											}),
											placeholder: "Surgeon name"
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Anaesthetist" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											value: bookForm.anaesthetist_name,
											onChange: (e) => setBookForm({
												...bookForm,
												anaesthetist_name: e.target.value
											}),
											placeholder: "Anaesthetist name"
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Assistant surgeon" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											value: bookForm.assistant_surgeon,
											onChange: (e) => setBookForm({
												...bookForm,
												assistant_surgeon: e.target.value
											})
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Scrub nurse" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											value: bookForm.scrub_nurse,
											onChange: (e) => setBookForm({
												...bookForm,
												scrub_nurse: e.target.value
											})
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Circulating nurse" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											value: bookForm.circulating_nurse,
											onChange: (e) => setBookForm({
												...bookForm,
												circulating_nurse: e.target.value
											})
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Payer" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
											value: bookForm.payer_type,
											onChange: (e) => setBookForm({
												...bookForm,
												payer_type: e.target.value
											}),
											className: "w-full rounded-md border border-slate-300 bg-white px-2 py-2 text-sm",
											children: PAYER_TYPES.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: p,
												children: p
											}, p))
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Scheduled date" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											type: "date",
											value: bookForm.scheduled_date,
											onChange: (e) => setBookForm({
												...bookForm,
												scheduled_date: e.target.value
											})
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Scheduled time" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											type: "time",
											value: bookForm.scheduled_time,
											onChange: (e) => setBookForm({
												...bookForm,
												scheduled_time: e.target.value
											})
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Est. duration (min)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											type: "number",
											value: bookForm.estimated_duration_min,
											onChange: (e) => setBookForm({
												...bookForm,
												estimated_duration_min: e.target.value
											})
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "HMO name (if HMO / NHIS)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											value: bookForm.hmo_name,
											onChange: (e) => setBookForm({
												...bookForm,
												hmo_name: e.target.value
											}),
											placeholder: "e.g. NHIS, AXA Mansard"
										})] })
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Price (N)" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											type: "number",
											value: bookForm.price,
											onChange: (e) => setBookForm({
												...bookForm,
												price: e.target.value
											}),
											placeholder: "0"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											type: "button",
											variant: "outline",
											disabled: priceSearching,
											onClick: () => void lookupPrice(),
											children: priceSearching ? "Finding..." : "Find tariff price"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-slate-500",
										children: "NHIS copay defaults to 10 percent. HMO needs vetting. Private pays full price."
									})
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Notes" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
									value: bookForm.notes,
									onChange: (e) => setBookForm({
										...bookForm,
										notes: e.target.value
									}),
									placeholder: "Pre-op notes, allergies, special instructions..."
								})] })
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							onClick: () => setBookOpen(false),
							children: "Close"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							disabled: bookBusy,
							onClick: () => void createCase(),
							className: "bg-blue-700 hover:bg-blue-800",
							children: bookBusy ? "Booking..." : "Book Surgery"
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
					className: "max-h-[92vh] max-w-2xl overflow-y-auto",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, { children: [
						detail?.ot_no,
						" - ",
						detail ? nameOf(detail) : ""
					] }) }), detail ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Patient:" }),
										" ",
										nameOf(detail),
										" (",
										mrnOf(detail),
										")"
									] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Age / Gender:" }),
										" ",
										calcAge(detail.date_of_birth || detail.patient?.date_of_birth),
										" / ",
										detail.gender || detail.patient?.gender || "-"
									] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Phone:" }),
										" ",
										detail.phone || detail.patient?.phone || "-"
									] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Payer:" }),
										" ",
										payerOf(detail),
										" ",
										detail.hmo_name ? "(" + detail.hmo_name + ")" : ""
									] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Procedure:" }),
										" ",
										detail.procedure_name,
										" ",
										detail.procedure_code ? "(" + detail.procedure_code + ")" : ""
									] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Diagnosis:" }),
										" ",
										detail.diagnosis || "-"
									] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Date / Room:" }),
										" ",
										fmtDay(detail.scheduled_date),
										" ",
										String(detail.scheduled_time || "").slice(0, 5),
										" - ",
										detail.ot_room
									] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Urgency:" }),
										" ",
										detail.urgency
									] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Surgeon:" }),
										" ",
										detail.surgeon_name
									] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Anaesthetist:" }),
										" ",
										detail.anaesthetist_name || "-"
									] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Anaesthesia:" }),
										" ",
										detail.anaesthesia_type
									] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Team:" }),
										" Asst ",
										detail.assistant_surgeon || "-",
										" / Scrub ",
										detail.scrub_nurse || "-",
										" / Circulating ",
										detail.circulating_nurse || "-"
									] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Price:" }),
										" ",
										fmtMoney(detail.price),
										" ",
										detail.payer_type === "NHIS" ? "- Copay " + fmtMoney(detail.copay_amount) : ""
									] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Payment:" }),
										" ",
										detail.payment_status || "-"
									] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Vetting:" }),
										" ",
										detail.nhis_vetting_status || "-"
									] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Status:" }),
										" ",
										String(detail.status || "").replace(/_/g, " ")
									] })
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "WHO:" }),
								" SIGN IN ",
								whoProgress(checks, detail.id, "sign_in").done,
								"/",
								whoProgress(checks, detail.id, "sign_in").total,
								" - TIME OUT ",
								whoProgress(checks, detail.id, "time_out").done,
								"/",
								whoProgress(checks, detail.id, "time_out").total,
								" - SIGN OUT ",
								whoProgress(checks, detail.id, "sign_out").done,
								"/",
								whoProgress(checks, detail.id, "sign_out").total
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Timeline:" }),
								" Anaesthesia ",
								detail.anaesthesia_started_at ? fmtDay(detail.anaesthesia_started_at) + " " + fmtTime(detail.anaesthesia_started_at) : "-",
								" / Surgery ",
								detail.surgery_started_at ? fmtTime(detail.surgery_started_at) : "-",
								" to ",
								detail.surgery_ended_at ? fmtTime(detail.surgery_ended_at) : "-"
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Operation notes:" }),
								" ",
								detail.operation_notes || "-"
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Blood loss:" }),
								" ",
								detail.blood_loss_ml != null ? detail.blood_loss_ml + " ml" : "-"
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Specimen:" }),
								" ",
								detail.specimen_sent ? "Yes - " + (detail.specimen_details || "") : "No"
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Complications:" }),
								" ",
								detail.complications || "-"
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Post-op:" }),
								" ",
								detail.postop_instructions || "-"
							] }),
							detail.cancel_reason ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-red-600",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Cancel reason:" }),
									" ",
									detail.cancel_reason
								]
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap gap-2",
								children: [
									STATUS_FLOW[String(detail.status || "")] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										className: "bg-emerald-600 hover:bg-emerald-700",
										onClick: () => void advanceStatus(detail),
										children: STATUS_FLOW[String(detail.status || "")].label
									}) : null,
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										variant: "outline",
										onClick: () => {
											setWhoCase(detail);
											setDetail(null);
											setTab("who");
										},
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "mr-1 h-4 w-4" }), "Open WHO"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										variant: "outline",
										onClick: () => {
											openNotes(detail);
											setDetail(null);
										},
										children: "Edit notes"
									}),
									detail.payer_type && detail.payer_type !== "Private" && detail.nhis_vetting_status !== "approved" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										variant: "outline",
										onClick: () => void markVetting(detail, "approved"),
										children: "Mark vetting approved"
									}) : null,
									detail.payer_type && detail.payer_type !== "Private" && detail.nhis_vetting_status !== "pending" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										variant: "outline",
										onClick: () => void markVetting(detail, "pending"),
										children: "Back to vetting"
									}) : null
								]
							})
						]
					}) : null]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: !!notesCase,
				onOpenChange: (o) => {
					if (!o) setNotesCase(null);
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "max-h-[92vh] max-w-lg overflow-y-auto",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, { children: ["Operation Notes - ", notesCase?.ot_no] }) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Operation notes" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
									value: notesForm.operation_notes,
									onChange: (e) => setNotesForm({
										...notesForm,
										operation_notes: e.target.value
									}),
									rows: 4,
									placeholder: "What was done, findings..."
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Blood loss (ml)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									type: "number",
									value: notesForm.blood_loss_ml,
									onChange: (e) => setNotesForm({
										...notesForm,
										blood_loss_ml: e.target.value
									})
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "flex items-center gap-2 text-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "checkbox",
										checked: notesForm.specimen_sent,
										onChange: (e) => setNotesForm({
											...notesForm,
											specimen_sent: e.target.checked
										})
									}), " Specimen sent"]
								}) }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Specimen details" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									value: notesForm.specimen_details,
									onChange: (e) => setNotesForm({
										...notesForm,
										specimen_details: e.target.value
									}),
									placeholder: "e.g. Appendix, labelled"
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Complications" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
									value: notesForm.complications,
									onChange: (e) => setNotesForm({
										...notesForm,
										complications: e.target.value
									}),
									rows: 2
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Post-op instructions" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
									value: notesForm.postop_instructions,
									onChange: (e) => setNotesForm({
										...notesForm,
										postop_instructions: e.target.value
									}),
									rows: 3
								})] })
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							onClick: () => setNotesCase(null),
							children: "Close"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							disabled: notesBusy,
							onClick: () => void saveNotes(),
							className: "bg-blue-700 hover:bg-blue-800",
							children: notesBusy ? "Saving..." : "Save notes"
						})] })
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: !!cancelCase,
				onOpenChange: (o) => {
					if (!o) setCancelCase(null);
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "max-w-md",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, { children: ["Cancel / Postpone - ", cancelCase?.ot_no] }) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Reason" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
							value: cancelReason,
							onChange: (e) => setCancelReason(e.target.value),
							placeholder: "Why is this case cancelled or postponed?"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "outline",
								onClick: () => setCancelCase(null),
								children: "Keep case"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "outline",
								disabled: cancelBusy,
								onClick: () => void doCancel("postponed"),
								children: "Postpone"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								disabled: cancelBusy,
								onClick: () => void doCancel("cancelled"),
								className: "bg-red-600 hover:bg-red-700",
								children: cancelBusy ? "Saving..." : "Cancel case"
							})
						] })
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 flex items-start gap-2 rounded-md border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "mt-0.5 h-4 w-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "If this page shows \"Could not load OT cases\", run hospital-surgical-ot.sql, then fix-surgical-ot-relationship.sql, once in Supabase SQL Editor, then refresh. Add \"/hospital-surgical-ot\" to ROLE_ALLOW in _authenticated.tsx for the roles that should open it." })]
			})
		]
	});
}
//#endregion
export { HospitalSurgicalOt as component };
