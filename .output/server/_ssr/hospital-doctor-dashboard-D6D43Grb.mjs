import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { w as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { At as Mic, Cr as Baby, D as Syringe, Fr as Activity, H as ShieldCheck, Ht as Lock, J as Search, K as Send, Ln as Clock, Mt as MessagesSquare, N as Sparkles, Nt as MessageSquare, On as Droplets, Wt as LoaderCircle, Yn as ChevronRight, Z as Scan, br as Bandage, c as Video, dn as Globe, dt as Play, er as CheckCheck, ft as Pill, ht as PhoneCall, i as Wind, k as Stethoscope, kr as ArrowLeft, ln as Heart, mn as FlaskConical, n as X, tr as ChartColumn, un as HeartPulse, ut as Plus, vr as BedDouble, w as Trash2, wn as Eye, zn as ClipboardList } from "../_libs/lucide-react.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-Dg1urBTx.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-C-lmQ_lA.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { a as useHospital } from "./use-hospital-D5MGPrJt.mjs";
import { t as HospitalPortalShell } from "./portal-shell-CyNoSeEL.mjs";
import { t as PatientProfilePremium } from "./patient-profile-premium-CdwA9oie.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-doctor-dashboard-D6D43Grb.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var MED_TYPES = [
	["oral", "Oral tablet"],
	["syrup", "Syrup / Suspension"],
	["iv", "IV"],
	["im", "IM"],
	["sc", "SC"],
	["infusion", "IV infusion"],
	["sublingual", "Sublingual"],
	["topical", "Topical"],
	["inhalation", "Inhaler / Nebuliser"],
	["eye", "Eye drops"],
	["ear", "Ear drops"],
	["nasal", "Nasal"],
	["rectal", "Rectal"],
	["vaginal", "Vaginal"]
];
var TIME_FREQ = [
	"OD",
	"BD",
	"TDS",
	"QID",
	"QDS",
	"PRN",
	"STAT",
	"Nocte",
	"Mane"
];
var FREQ_PERIOD = [
	"Hour",
	"Day",
	"Week"
];
var PRESC_PERIOD = [
	"1",
	"3",
	"5",
	"7",
	"10",
	"14",
	"21",
	"30",
	"60",
	"90"
];
var QTY_ONCE = [
	"0.5",
	"1",
	"2",
	"1 tab",
	"2 tabs",
	"5ml",
	"10ml"
];
var VACCINES = [
	{
		n: "BCG",
		d: 42
	},
	{
		n: "Hepatitis B (Birth Dose)",
		d: 42
	},
	{
		n: "OPV 0",
		d: 42
	},
	{
		n: "OPV 1",
		d: 28
	},
	{
		n: "OPV 2",
		d: 28
	},
	{
		n: "OPV 3",
		d: 28
	},
	{
		n: "Pentavalent 1",
		d: 28
	},
	{
		n: "Pentavalent 2",
		d: 28
	},
	{
		n: "Pentavalent 3",
		d: 28
	},
	{
		n: "PCV 1",
		d: 28
	},
	{
		n: "PCV 2",
		d: 28
	},
	{
		n: "PCV 3",
		d: 28
	},
	{
		n: "IPV",
		d: 180
	},
	{
		n: "Measles 1",
		d: 180
	},
	{
		n: "Measles 2",
		d: 365
	},
	{
		n: "Yellow Fever",
		d: 3650
	},
	{
		n: "Meningitis A",
		d: 3650
	},
	{
		n: "Tetanus Toxoid (TT)",
		d: 28
	},
	{
		n: "HPV",
		d: 180
	},
	{
		n: "COVID-19",
		d: 180
	},
	{
		n: "Influenza",
		d: 365
	},
	{
		n: "Vitamin A",
		d: 180
	}
];
function calcAge(p) {
	if (p && p.age) return Number(p.age);
	if (p && p.date_of_birth) {
		const d = new Date(p.date_of_birth);
		if (!isNaN(d.getTime())) return Math.floor((Date.now() - d.getTime()) / (365.25 * 24 * 3600 * 1e3));
	}
	return null;
}
function ageGroup(a) {
	if (a == null) return "unknown";
	return a < 18 ? "child" : "adult";
}
function genderGroup(g) {
	const s = String(g || "").toLowerCase();
	if (s.startsWith("f")) return "female";
	if (s.startsWith("m")) return "male";
	return "unknown";
}
function cleanChiefComplaint(v) {
	const s = String(v || "").trim();
	if (!s) return "";
	if (/NHIS\/HMO Front Desk/i.test(s)) return "";
	return s;
}
function isSyrup(name, route) {
	const s = String(name + " " + route).toLowerCase();
	return s.includes("syrup") || s.includes("suspension") || s.includes("mixture") || s.includes("drops") || s.includes("elixir") || route === "syrup";
}
function calcTotal(r) {
	if (isSyrup(r.drug_description, r.route)) return "1";
	const q = parseFloat(r.qty_once) || 1;
	return String(Math.ceil(q * ({
		OD: 1,
		BD: 2,
		TDS: 3,
		QID: 4,
		QDS: 4
	}[r.time_freq] || 2) * (parseInt(r.presc_period) || 5)));
}
function getAiForDx(text) {
	const t = String(text || "").toLowerCase();
	const out = [];
	const seen = [];
	const warns = [];
	const KB = {
		malaria: {
			w: "Confirm with malaria test.",
			m: [{
				drug: "Artemether / Lumefantrine 80/480mg",
				dose: "1 tab",
				freq: "BD",
				days: "3",
				total: "6",
				route: "oral",
				price: 0,
				reason: "First-line malaria",
				note: "Review"
			}, {
				drug: "Paracetamol 500mg",
				dose: "1 tab",
				freq: "TDS",
				days: "3",
				total: "9",
				route: "oral",
				price: 0,
				reason: "Fever",
				note: "Review"
			}]
		},
		typhoid: {
			w: "Confirm Widal/culture.",
			m: [{
				drug: "Ciprofloxacin 500mg",
				dose: "1 tab",
				freq: "BD",
				days: "7",
				total: "14",
				route: "oral",
				price: 0,
				reason: "Typhoid",
				note: "Review"
			}]
		},
		respiratory: {
			w: "Check SpO2.",
			m: [{
				drug: "Amoxicillin 500mg",
				dose: "1 tab",
				freq: "TDS",
				days: "5",
				total: "15",
				route: "oral",
				price: 0,
				reason: "Bacterial",
				note: "Review"
			}, {
				drug: "Cetirizine 10mg",
				dose: "1 tab",
				freq: "OD",
				days: "5",
				total: "5",
				route: "oral",
				price: 0,
				reason: "Catarrh",
				note: "Review"
			}]
		},
		diarrhoea: {
			w: "ORS first.",
			m: [{
				drug: "Oral Rehydration Salts (ORS)",
				dose: "1 sachet",
				freq: "PRN",
				days: "3",
				total: "6",
				route: "oral",
				price: 0,
				reason: "Rehydration",
				note: "Review"
			}, {
				drug: "Zinc Sulphate 20mg",
				dose: "1 tab",
				freq: "OD",
				days: "10",
				total: "10",
				route: "oral",
				price: 0,
				reason: "Diarrhoea",
				note: "Review"
			}]
		},
		hypertension: {
			w: "Check BP twice.",
			m: [{
				drug: "Amlodipine 5mg",
				dose: "1 tab",
				freq: "OD",
				days: "30",
				total: "30",
				route: "oral",
				price: 0,
				reason: "BP",
				note: "Review"
			}]
		},
		diabetes: {
			w: "Check sugar.",
			m: [{
				drug: "Metformin 500mg",
				dose: "1 tab",
				freq: "BD",
				days: "30",
				total: "60",
				route: "oral",
				price: 0,
				reason: "Sugar",
				note: "Review"
			}]
		},
		pain: {
			w: "Check cause.",
			m: [{
				drug: "Paracetamol 500mg",
				dose: "1 tab",
				freq: "TDS",
				days: "3",
				total: "9",
				route: "oral",
				price: 0,
				reason: "Pain",
				note: "Review"
			}]
		}
	};
	const push = (k, l) => {
		if (seen.includes(l)) return;
		seen.push(l);
		warns.push(KB[k].w);
		KB[k].m.forEach((m) => {
			if (!out.find((x) => x.drug === m.drug)) out.push(m);
		});
	};
	if (t.includes("malaria") || t.includes("b54")) push("malaria", "Malaria");
	if (t.includes("typhoid") || t.includes("a01")) push("typhoid", "Typhoid");
	if (t.includes("diarr") || t.includes("gastro") || t.includes("a09")) push("diarrhoea", "Gastro");
	if (t.includes("cough") || t.includes("cold") || t.includes("catarrh") || t.includes("respiratory") || t.includes("j06")) push("respiratory", "Resp");
	if (t.includes("hypertension") || t.includes("high bp") || t.includes("i10")) push("hypertension", "HTN");
	if (t.includes("diabet") || t.includes("e11")) push("diabetes", "DM");
	if (t.includes("pain") || t.includes("headache")) push("pain", "Pain");
	if (!out.length && t.includes("fever")) push("pain", "Fever");
	return {
		meds: out,
		warning: warns.join(" | ")
	};
}
function parseLabReportClean(n) {
	if (!n) return [];
	const out = [];
	const parts = String(n).split("=== TEST:").filter((x) => x.trim());
	for (const b of parts) {
		const e = b.indexOf(" ===");
		const test = e > -1 ? b.slice(0, e).trim() : "Lab Result";
		const body = e > -1 ? b.slice(e + 4) : b;
		const params = [];
		let remarks = "";
		for (const raw of body.split("\n")) {
			const l = raw.trim();
			if (!l) continue;
			if (l.toLowerCase().includes("pathologist") || l.toLowerCase().includes("clinical interpretation")) continue;
			if (l.toLowerCase().includes("remarks:") && !l.includes("|")) {
				const v = l.replace(/remarks:/i, "").trim();
				if (v && v.toLowerCase() !== "seen" && v.length > 3) remarks += v + " ";
				continue;
			}
			if (l.includes("|")) {
				const p = l.split("|").map((x) => x.trim()).filter(Boolean);
				if (p.length < 2) continue;
				if (p[0].toLowerCase().includes("parameter")) continue;
				if (/^-+$/.test(p[0])) continue;
				const param = p[0];
				const value = p[1];
				const ref = p[2];
				const flagRaw = p[3];
				const v = String(value || "").trim();
				if (!v || [
					"not specified",
					"not done",
					"-"
				].includes(v.toLowerCase())) continue;
				if (v.toLowerCase() === "seen" && !param.toLowerCase().match(/parasite|microfilaria|ova/)) continue;
				let flag = "Normal";
				const f = String(flagRaw || v || "").toLowerCase();
				if (f.match(/high|abnormal|positive|seen/)) flag = "High / Abnormal";
				if (f.includes("low")) flag = "Low";
				params.push({
					name: param,
					value: v.replace(/Flag:/i, "").trim(),
					ref: ref && ref.toLowerCase() !== "not specified" ? ref : "-",
					flag
				});
			}
		}
		if (body.match(/Remarks:/i)) {
			const idx = body.toLowerCase().indexOf("remarks:");
			const val = body.slice(idx + 8).trim().split("\n")[0];
			if (val && val.toLowerCase() !== "seen" && val.trim().length > 3) remarks = val.trim();
		}
		if (params.length || remarks) out.push({
			test,
			params,
			remarks
		});
	}
	return out;
}
function RouteSelect(props) {
	const value = props.value;
	const onChange = props.onChange;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex gap-1 min-w-",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
			value: MED_TYPES.some((v) => v[0] === value) ? value : "",
			onChange: (e) => {
				if (e.target.value) onChange(e.target.value);
			},
			className: "h-8 flex-1 rounded-md border bg-white px-1 text-",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
				value: "",
				children: "Select type"
			}), MED_TYPES.map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
				value: v[0],
				children: v[1]
			}, v[0]))]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			value,
			onChange: (e) => onChange(e.target.value),
			placeholder: "Or type: IV, IM",
			className: "h-8 w- rounded-md border bg-white px-2 text-"
		})]
	});
}
function guessDrugType(name, category) {
	const n = String(name || "").toLowerCase();
	const c = String(category || "").toLowerCase();
	const s = n + " " + c;
	if (/infusion|dextrose|saline|ringer|hartmann|lactated|drip|iv fluid|normal saline|water for injection|500ml|1000ml|1l\b/.test(s)) return "infusion";
	if (/syrup|suspension|mixture|elixir|drops.*oral/.test(s)) return "syrup";
	if (/eye drop|eye drop/.test(s)) return "eye";
	if (/ear drop/.test(s)) return "ear";
	if (/nasal|nose spray/.test(s)) return "nasal";
	if (/vaginal|vagina/.test(s)) return "vaginal";
	if (/suppositor|rectal/.test(s)) return "rectal";
	if (/cream|ointment|gel|lotion|topical|dermal/.test(s)) return "topical";
	if (/inhaler|nebul|aerosol/.test(s)) return "inhalation";
	if (/sublingual|under tongue/.test(s)) return "sublingual";
	if (/\biv\b|intravenous|injection.*\biv\b/.test(s)) return "iv";
	if (/\bim\b|intramuscular/.test(s)) return "im";
	if (/\bsc\b|subcutaneous/.test(s)) return "sc";
	if (/injection|inj\.|ampoule|vial/.test(s)) return "im";
	if (/tablet|tab\b|capsule|cap\b|pill/.test(s)) return "oral";
	return "oral";
}
function getPatientHmoId(pat) {
	const o = pat || {};
	return o.nhis_number || o.nhis_id || o.nhis_no || o.hmo_id || o.hmo_number || o.hmo_member_id || o.hmo_enrollee_id || o.member_id || o.enrollee_id || o.insurance_id || o.payer_id_number || o.hmo_card_number || o.nhis_card_number || o.policy_number || o.enrollee_number || "";
}
function getPatientHmoDisplay(pat) {
	const o = pat || {};
	const name = o.hmo_name || o.hmo_label || o.hmo_provider || o.hmo_company || o.hmo || "Private";
	const id = getPatientHmoId(o);
	const label = String(name).toLowerCase().includes("nhis") || String(o.payment_type || o.payer_type || "").toLowerCase() === "nhis" ? "NHIS" : "HMO";
	return {
		name,
		id,
		label,
		text: id ? name + " - " + label + " ID: " + id : name + " - " + label + " ID: -"
	};
}
function parsePackedNote(text) {
	const out = {};
	if (!text) return out;
	const s = String(text);
	if (!s.includes("CC:")) return { NOTES: s };
	s.split(" | ").forEach((part) => {
		const i = part.indexOf(":");
		if (i > 0) out[part.slice(0, i).trim()] = part.slice(i + 1).trim();
	});
	return out;
}
function DoctorDashboard() {
	const ctx = useHospital();
	const hospitalId = ctx.hospital ? ctx.hospital.id : null;
	const myStaffId = ctx.staffId || null;
	useNavigate();
	const [openSearch, setOpenSearch] = (0, import_react.useState)(null);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [queue, setQueue] = (0, import_react.useState)([]);
	const [reviewQueue, setReviewQueue] = (0, import_react.useState)([]);
	const [pharmacyReview, setPharmacyReview] = (0, import_react.useState)([]);
	const [pharmacyBusy, setPharmacyBusy] = (0, import_react.useState)(null);
	const [search, setSearch] = (0, import_react.useState)("");
	const [selected, setSelected] = (0, import_react.useState)(null);
	const [view, setView] = (0, import_react.useState)("queue");
	const [note, setNote] = (0, import_react.useState)("");
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [savingRx, setSavingRx] = (0, import_react.useState)(false);
	const [icdSearch, setIcdSearch] = (0, import_react.useState)("");
	const [icdResults, setIcdResults] = (0, import_react.useState)([]);
	const [diagnoses, setDiagnoses] = (0, import_react.useState)([]);
	const [icdLoading, setIcdLoading] = (0, import_react.useState)(false);
	const [drugSearch, setDrugSearch] = (0, import_react.useState)("");
	const [drugResults, setDrugResults] = (0, import_react.useState)([]);
	const [prescriptionRows, setPrescriptionRows] = (0, import_react.useState)([]);
	const [labSearch, setLabSearch] = (0, import_react.useState)("");
	const [labResults, setLabResults] = (0, import_react.useState)([]);
	const [labs, setLabs] = (0, import_react.useState)([]);
	const [labCatalog, setLabCatalog] = (0, import_react.useState)([]);
	const [selectedLabCatalogIds, setSelectedLabCatalogIds] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		const loadCat = async () => {
			if (!hospitalId) return;
			try {
				const r = await supabase.from("lab_test_catalog").select("*").order("test_name", { ascending: true });
				if (!cancelled && r && !r.error && Array.isArray(r.data)) setLabCatalog(r.data);
			} catch {}
		};
		loadCat();
		return () => {
			cancelled = true;
		};
	}, [hospitalId]);
	const toggleLabCatalog = (cat) => {
		const id = cat.id;
		const already = selectedLabCatalogIds.includes(id);
		const nextIds = already ? selectedLabCatalogIds.filter((x) => x !== id) : [...selectedLabCatalogIds, id];
		setSelectedLabCatalogIds(nextIds);
		const name = cat.test_name || cat.name;
		if (already) setLabs((prev) => prev.filter((x) => String(x.name || "").toLowerCase().trim() !== String(name || "").toLowerCase().trim()));
		else setLabs((prev) => {
			if (prev.some((x) => String(x.name || "").toLowerCase().trim() === String(name || "").toLowerCase().trim())) return prev;
			return [...prev, {
				name,
				price: cat.price_kobo ? cat.price_kobo / 100 : cat.price || 0,
				code: cat.code || ""
			}];
		});
	};
	const selectedTestsForLab = () => {
		const byName = /* @__PURE__ */ new Map();
		for (const c of labCatalog.filter((c) => selectedLabCatalogIds.includes(c.id))) {
			const n = String(c.test_name || c.name || "").trim();
			if (n && !byName.has(n.toLowerCase())) byName.set(n.toLowerCase(), {
				name: n,
				price: c.price_kobo ? c.price_kobo / 100 : c.price || 0,
				code: c.code || "",
				catalog_id: c.id
			});
		}
		for (const l of labs || []) {
			const n = String(l.name || "").trim();
			if (n && !byName.has(n.toLowerCase())) byName.set(n.toLowerCase(), {
				...l,
				name: n
			});
		}
		return Array.from(byName.values());
	};
	const [scanSearch, setScanSearch] = (0, import_react.useState)("");
	const [scanResults, setScanResults] = (0, import_react.useState)([]);
	const [scans, setScans] = (0, import_react.useState)([]);
	const [procedureSearch, setProcedureSearch] = (0, import_react.useState)("");
	const [procedureResults, setProcedureResults] = (0, import_react.useState)([]);
	const [procedures, setProcedures] = (0, import_react.useState)([]);
	const [listening, setListening] = (0, import_react.useState)(false);
	const [aiLoading, setAiLoading] = (0, import_react.useState)(false);
	const [rxSent, setRxSent] = (0, import_react.useState)(false);
	const [showProfile, setShowProfile] = (0, import_react.useState)(false);
	const [statsTab, setStatsTab] = (0, import_react.useState)("hospital");
	const [diagStats, setDiagStats] = (0, import_react.useState)({
		patient: 0,
		hospital: 0,
		dcoramed: 0,
		male: 0,
		female: 0,
		children: 0,
		boys: 0,
		girls: 0
	});
	const [aiRxEnabled, setAiRxEnabled] = (0, import_react.useState)(false);
	const [aiRxLoading, setAiRxLoading] = (0, import_react.useState)(false);
	const [aiSuggestions, setAiSuggestions] = (0, import_react.useState)([]);
	const [aiWarning, setAiWarning] = (0, import_react.useState)("");
	const [prevDiagnoses, setPrevDiagnoses] = (0, import_react.useState)([]);
	const [prevOrders, setPrevOrders] = (0, import_react.useState)([]);
	const [prevNotes, setPrevNotes] = (0, import_react.useState)([]);
	const [resultsReady, setResultsReady] = (0, import_react.useState)([]);
	const [resultsReadyNames, setResultsReadyNames] = (0, import_react.useState)([]);
	const [resultsReadyItems, setResultsReadyItems] = (0, import_react.useState)([]);
	const [seenTodayList, setSeenTodayList] = (0, import_react.useState)([]);
	const [showSeenToday, setShowSeenToday] = (0, import_react.useState)(true);
	const [searchPatientQuery, setSearchPatientQuery] = (0, import_react.useState)("");
	const [searchPatientResults, setSearchPatientResults] = (0, import_react.useState)([]);
	const [showSearchPatient, setShowSearchPatient] = (0, import_react.useState)(false);
	const [searchPatientLoading, setSearchPatientLoading] = (0, import_react.useState)(false);
	const [seenTodayExpanded, setSeenTodayExpanded] = (0, import_react.useState)(false);
	const [seenTodayLoading, setSeenTodayLoading] = (0, import_react.useState)(false);
	const [seenTodayDetail, setSeenTodayDetail] = (0, import_react.useState)(null);
	const [seenTodayDetailLoading, setSeenTodayDetailLoading] = (0, import_react.useState)(false);
	const [reviewedEncIds, setReviewedEncIds] = (0, import_react.useState)(() => {
		try {
			return JSON.parse(localStorage.getItem("doctor_reviewed_results") || "[]");
		} catch (e) {
			return [];
		}
	});
	const [staffList, setStaffList] = (0, import_react.useState)([]);
	const [staffLoading, setStaffLoading] = (0, import_react.useState)(false);
	const [staffSearch, setStaffSearch] = (0, import_react.useState)("");
	const [selectedStaff, setSelectedStaff] = (0, import_react.useState)(null);
	const [chatMessages, setChatMessages] = (0, import_react.useState)([]);
	const [chatText, setChatText] = (0, import_react.useState)("");
	const [chatLoading, setChatLoading] = (0, import_react.useState)(false);
	const [myStaffProfile, setMyStaffProfile] = (0, import_react.useState)(null);
	const [vitalsForm, setVitalsForm] = (0, import_react.useState)({
		bp: "",
		temp: "",
		pulse: "",
		spo2: "",
		weight: "",
		height: "",
		resp: ""
	});
	const [vitalsFromNursing, setVitalsFromNursing] = (0, import_react.useState)(false);
	const [vitalsAt, setVitalsAt] = (0, import_react.useState)("");
	const [voiceField, setVoiceField] = (0, import_react.useState)("note");
	const [sentRxList, setSentRxList] = (0, import_react.useState)([]);
	const [sentDiagList, setSentDiagList] = (0, import_react.useState)([]);
	const [consultationFinished, setConsultationFinished] = (0, import_react.useState)(false);
	const [diagTextForSave, setDiagTextForSave] = (0, import_react.useState)("");
	const [reviewRx, setReviewRx] = (0, import_react.useState)([]);
	const [reviewOrders, setReviewOrders] = (0, import_react.useState)([]);
	const [onlineQueue, setOnlineQueue] = (0, import_react.useState)([]);
	const [onlineFilter, setOnlineFilter] = (0, import_react.useState)("all");
	const [onlineLoading, setOnlineLoading] = (0, import_react.useState)(false);
	const [wsTab, setWsTab] = (0, import_react.useState)("overview");
	const [wsMe, setWsMe] = (0, import_react.useState)(null);
	const [wsDoctors, setWsDoctors] = (0, import_react.useState)([]);
	const [wsFee, setWsFee] = (0, import_react.useState)("");
	const [wsBusy, setWsBusy] = (0, import_react.useState)(false);
	const [wsSessions, setWsSessions] = (0, import_react.useState)([]);
	const [wsReferrals, setWsReferrals] = (0, import_react.useState)([]);
	const [wsTasks, setWsTasks] = (0, import_react.useState)([]);
	const [wsWard, setWsWard] = (0, import_react.useState)([]);
	const [wsDismissed, setWsDismissed] = (0, import_react.useState)([]);
	const [wsRefDept, setWsRefDept] = (0, import_react.useState)("Internal Medicine");
	const [wsRefUrgency, setWsRefUrgency] = (0, import_react.useState)("Routine");
	const [wsRefReason, setWsRefReason] = (0, import_react.useState)("");
	const [wsTaskTitle, setWsTaskTitle] = (0, import_react.useState)("");
	const [wsTaskPriority, setWsTaskPriority] = (0, import_react.useState)("Normal");
	const [wsLoaded, setWsLoaded] = (0, import_react.useState)(false);
	const [serviceModal, setServiceModal] = (0, import_react.useState)(null);
	const [showVitals, setShowVitals] = (0, import_react.useState)(true);
	const [serviceNote, setServiceNote] = (0, import_react.useState)("");
	const [serviceSaving, setServiceSaving] = (0, import_react.useState)(false);
	const [admType, setAdmType] = (0, import_react.useState)("General Ward");
	const [admBed, setAdmBed] = (0, import_react.useState)("");
	const [admOxygen, setAdmOxygen] = (0, import_react.useState)("No");
	const [admReason, setAdmReason] = (0, import_react.useState)("");
	const [oxygenFlow, setOxygenFlow] = (0, import_react.useState)("2 L/min");
	const [oxygenMode, setOxygenMode] = (0, import_react.useState)("Nasal Cannula");
	const [ivFluid, setIvFluid] = (0, import_react.useState)("Normal Saline 0.9%");
	const [ivRate, setIvRate] = (0, import_react.useState)("100 ml/hr");
	const [immList, setImmList] = (0, import_react.useState)([]);
	const [immVaccine, setImmVaccine] = (0, import_react.useState)("BCG");
	const [immDose, setImmDose] = (0, import_react.useState)("Dose 1");
	const [immDate, setImmDate] = (0, import_react.useState)((/* @__PURE__ */ new Date()).toISOString().slice(0, 10));
	const [immNext, setImmNext] = (0, import_react.useState)("");
	const [immBatch, setImmBatch] = (0, import_react.useState)("");
	const [immSite, setImmSite] = (0, import_react.useState)("Left Deltoid");
	const [ancList, setAncList] = (0, import_react.useState)([]);
	const [ancGA, setAncGA] = (0, import_react.useState)("");
	const [ancBP, setAncBP] = (0, import_react.useState)("");
	const [ancWeight, setAncWeight] = (0, import_react.useState)("");
	const [ancHb, setAncHb] = (0, import_react.useState)("");
	const [ancUrine, setAncUrine] = (0, import_react.useState)("Nil");
	const [ancFHR, setAncFHR] = (0, import_react.useState)("");
	const [ancNext, setAncNext] = (0, import_react.useState)("");
	const [ancDate, setAncDate] = (0, import_react.useState)((/* @__PURE__ */ new Date()).toISOString().slice(0, 10));
	const [ancLMP, setAncLMP] = (0, import_react.useState)("");
	const [ancEDD, setAncEDD] = (0, import_react.useState)("");
	const [ancGravida, setAncGravida] = (0, import_react.useState)("");
	const [ancPara, setAncPara] = (0, import_react.useState)("");
	const [ancAlive, setAncAlive] = (0, import_react.useState)("");
	const [ancAbortions, setAncAbortions] = (0, import_react.useState)("");
	const [ancBloodGroup, setAncBloodGroup] = (0, import_react.useState)("Unknown");
	const [ancHIV, setAncHIV] = (0, import_react.useState)("Not Done");
	const [ancSyphilis, setAncSyphilis] = (0, import_react.useState)("Not Done");
	const [ancHepB, setAncHepB] = (0, import_react.useState)("Not Done");
	const [ancComplaints, setAncComplaints] = (0, import_react.useState)("");
	const [ancFundalHeight, setAncFundalHeight] = (0, import_react.useState)("");
	const [ancPresentation, setAncPresentation] = (0, import_react.useState)("Cephalic");
	const [ancFetalMovement, setAncFetalMovement] = (0, import_react.useState)("Present");
	const [ancPallor, setAncPallor] = (0, import_react.useState)("No");
	const [ancOedema, setAncOedema] = (0, import_react.useState)("No");
	const [ancHeight, setAncHeight] = (0, import_react.useState)("");
	const [ancTetanus, setAncTetanus] = (0, import_react.useState)("TT1");
	const [ancIPTp, setAncIPTp] = (0, import_react.useState)("SP Dose 1");
	const [ancIronFolate, setAncIronFolate] = (0, import_react.useState)("Given");
	const [ancExam, setAncExam] = (0, import_react.useState)("");
	const [ancPlan, setAncPlan] = (0, import_react.useState)("");
	const [ancPrevComplications, setAncPrevComplications] = (0, import_react.useState)("");
	const [nebDrug, setNebDrug] = (0, import_react.useState)("Salbutamol");
	const [nebDose, setNebDose] = (0, import_react.useState)("2.5mg");
	const [woundSite, setWoundSite] = (0, import_react.useState)("");
	const [woundType, setWoundType] = (0, import_react.useState)("Clean Wound");
	const [woundDressing, setWoundDressing] = (0, import_react.useState)("Gauze Dressing");
	const [woundNext, setWoundNext] = (0, import_react.useState)("");
	const [analytics, setAnalytics] = (0, import_react.useState)({
		queue: 0,
		todaySeen: 0,
		diagnoses: 0,
		online: 0,
		onlineConsult: 0,
		onlineVisit: 0
	});
	const [chiefComplaint, setChiefComplaint] = (0, import_react.useState)("");
	const [duration, setDuration] = (0, import_react.useState)("");
	const [severity, setSeverity] = (0, import_react.useState)("Moderate");
	const [onset, setOnset] = (0, import_react.useState)("Acute");
	const [symptoms, setSymptoms] = (0, import_react.useState)([]);
	const [historyText, setHistoryText] = (0, import_react.useState)("");
	const [examText, setExamText] = (0, import_react.useState)("");
	const [addDiagText, setAddDiagText] = (0, import_react.useState)("");
	const [planText, setPlanText] = (0, import_react.useState)("");
	const [followupText, setFollowupText] = (0, import_react.useState)("");
	const [diagSent, setDiagSent] = (0, import_react.useState)(false);
	const [sendingDiag, setSendingDiag] = (0, import_react.useState)(null);
	const voiceRef = (0, import_react.useRef)(null);
	const [profileFrom, setProfileFrom] = (0, import_react.useState)("consult");
	const [diagRecords, setDiagRecords] = (0, import_react.useState)([]);
	const [diagPage, setDiagPage] = (0, import_react.useState)(1);
	const [diagTotal, setDiagTotal] = (0, import_react.useState)(0);
	const [diagFrom, setDiagFrom] = (0, import_react.useState)("");
	const [diagTo, setDiagTo] = (0, import_react.useState)("");
	const [diagSearch, setDiagSearch] = (0, import_react.useState)("");
	const [diagLoading, setDiagLoading] = (0, import_react.useState)(false);
	const DIAG_PAGE_SIZE = 10;
	(0, import_react.useEffect)(() => {
		if (!selected) {
			setShowProfile(false);
			setPrevDiagnoses([]);
			setPrevOrders([]);
			setPrevNotes([]);
		}
	}, [selected]);
	const toggleSymptom = (s) => setSymptoms((p) => p.includes(s) ? p.filter((x) => x !== s) : [...p, s]);
	const applyVoiceText = (txt) => {
		const j = (prev) => prev ? prev.endsWith(" ") || prev.endsWith("\n") ? prev + txt : prev + " " + txt : txt;
		if (voiceField === "chiefComplaint") setChiefComplaint(j);
		else if (voiceField === "history") setHistoryText(j);
		else if (voiceField === "exam") setExamText(j);
		else if (voiceField === "plan") setPlanText(j);
		else if (voiceField === "addDiag") setAddDiagText(j);
		else if (voiceField === "followup") setFollowupText(j);
		else if (voiceField === "icd") setIcdSearch(txt);
		else if (voiceField === "serviceNote") setServiceNote(j);
		else setNote(j);
	};
	const loadDiagStats = (0, import_react.useCallback)(async (pid) => {
		try {
			const hosp = (await supabase.from("hospital_diagnoses").select("patient_gender,gender_group,age_group,patient_age,hospital_patient_id,diagnosis_name,description").eq("hospital_id", hospitalId).limit(2e3)).data || [];
			const all = (await supabase.from("hospital_diagnoses").select("patient_gender,gender_group,age_group,patient_age,hospital_patient_id,diagnosis_name,description").limit(5e3)).data || [];
			const calc = (rows) => ({
				male: rows.filter((r) => String(r.gender_group || r.patient_gender || "").toLowerCase().startsWith("m")).length,
				female: rows.filter((r) => String(r.gender_group || r.patient_gender || "").toLowerCase().startsWith("f")).length,
				children: rows.filter((r) => r.age_group === "child" || r.patient_age != null && Number(r.patient_age) < 18).length,
				boys: rows.filter((r) => r.age_group === "child" && String(r.gender_group || "").toLowerCase().startsWith("m")).length,
				girls: rows.filter((r) => r.age_group === "child" && String(r.gender_group || "").toLowerCase().startsWith("f")).length
			});
			const h = calc(hosp);
			const a = calc(all);
			setDiagStats({
				patient: pid ? hosp.filter((r) => r.hospital_patient_id === pid).length : 0,
				hospital: hosp.length,
				dcoramed: all.length,
				male: statsTab === "dcoramed" ? a.male : h.male,
				female: statsTab === "dcoramed" ? a.female : h.female,
				children: statsTab === "dcoramed" ? a.children : h.children,
				boys: statsTab === "dcoramed" ? a.boys : h.boys,
				girls: statsTab === "dcoramed" ? a.girls : h.girls
			});
		} catch (e) {}
	}, [hospitalId, statsTab]);
	(0, import_react.useEffect)(() => {
		if (hospitalId) loadDiagStats(selected && selected.patient ? selected.patient.id : null);
	}, [
		hospitalId,
		statsTab,
		selected
	]);
	const loadOnlineBookings = (0, import_react.useCallback)(async () => {
		if (!hospitalId) return [];
		setOnlineLoading(true);
		try {
			let data = [];
			const a1 = await supabase.from("hospital_appointments").select("*").eq("hospital_id", hospitalId).in("status", [
				"booked",
				"waiting_vitals",
				"waiting_doctor",
				"confirmed"
			]).order("created_at", { ascending: true }).limit(100);
			if (!a1.error && a1.data && a1.data.length) data = a1.data;
			else {
				const a2 = await supabase.from("hospital_online_bookings").select("*").eq("hospital_id", hospitalId).in("status", [
					"booked",
					"waiting_vitals",
					"waiting_doctor"
				]).order("created_at", { ascending: true }).limit(100);
				if (a2.data && a2.data.length) data = a2.data;
			}
			let enriched = data;
			if (data.length) {
				const patIds = [];
				data.forEach((d) => {
					const id = d.hospital_patient_id || d.patient_id;
					if (id && !patIds.includes(id)) patIds.push(id);
				});
				let byP = /* @__PURE__ */ new Map();
				if (patIds.length) ((await supabase.from("hospital_patients").select("*").in("id", patIds)).data || []).forEach((p) => byP.set(p.id, p));
				enriched = data.map((d) => {
					const pid = d.hospital_patient_id || d.patient_id;
					const pat = byP.get(pid) || {
						full_name: d.patient_name || d.full_name || "Online Patient",
						phone: d.patient_phone || d.phone || "",
						hmo_name: d.hmo_name || "Online Paid"
					};
					const isOnlineConsult = d.booking_type === "online_consult" || d.booking_type === "consultation" || d.consultation_type === "online" || d.is_online === true || d.visit_type === "online";
					const isHospitalVisit = d.booking_type === "hospital_visit" || d.booking_type === "visit" || d.visit_type === "hospital";
					return Object.assign({}, d, {
						patient: pat,
						hospital_patient_id: pid,
						chief_complaint: d.reason || d.complaint || d.chief_complaint || d.notes || "Online Consultation",
						is_online_booking: true,
						is_online_consult: isOnlineConsult,
						is_hospital_visit: isHospitalVisit,
						waiting_stage: d.status === "waiting_vitals" ? "Waiting Vitals (Nurse)" : d.status === "waiting_doctor" ? "Waiting Doctor" : isHospitalVisit ? "Waiting Vitals (Nurse)" : "Waiting Doctor",
						payment_ref: d.payment_reference || d.paystack_ref || d.reference || "",
						amount_paid: d.amount_paid || d.amount || d.consultation_fee || 0,
						appointment_date: d.appointment_date || d.preferred_date || d.created_at,
						appointment_time: d.appointment_time || d.preferred_time || ""
					});
				});
			}
			setOnlineQueue(enriched);
			return enriched;
		} catch (e) {
			console.error(e);
			return [];
		} finally {
			setOnlineLoading(false);
		}
	}, [hospitalId]);
	const loadNursingVitals = (0, import_react.useCallback)(async (eid, pid) => {
		if (!eid) return;
		try {
			let data = (await supabase.from("hospital_vitals").select("*").eq("encounter_id", eid).order("created_at", { ascending: false }).limit(1)).data || [];
			if (!data.length && pid) data = (await supabase.from("hospital_vitals").select("*").eq("hospital_patient_id", pid).order("created_at", { ascending: false }).limit(1)).data || [];
			const v = data[0];
			if (!v) return;
			const bp = v.systolic_bp ? String(v.systolic_bp) + "/" + String(v.diastolic_bp || "") : v.bp || v.blood_pressure || "";
			setVitalsForm({
				bp: String(bp),
				temp: String(v.temperature_c != null ? v.temperature_c : v.temperature || ""),
				pulse: String(v.pulse_bpm != null ? v.pulse_bpm : v.pulse || ""),
				spo2: String(v.spo2 != null ? v.spo2 : v.oxygen_saturation || ""),
				weight: String(v.weight_kg != null ? v.weight_kg : v.weight || ""),
				height: String(v.height_cm != null ? v.height_cm : v.height || ""),
				resp: String(v.respiratory_rate != null ? v.respiratory_rate : v.resp_rate || v.resp || "")
			});
			setVitalsFromNursing(true);
			setVitalsAt(v.created_at ? new Date(v.created_at).toLocaleString() : "");
		} catch (e) {}
	}, []);
	const loadSentItems = (0, import_react.useCallback)(async (eid) => {
		if (!eid) {
			setSentRxList([]);
			setSentDiagList([]);
			return;
		}
		try {
			const rx = await supabase.from("hospital_prescriptions").select("*").eq("encounter_id", eid).order("created_at", { ascending: false });
			setSentRxList(rx.data || []);
			if (rx.data && rx.data.length) setRxSent(true);
			const dg = await supabase.from("hospital_diagnostic_orders").select("*").eq("encounter_id", eid).order("created_at", { ascending: false });
			setSentDiagList(dg.data || []);
		} catch (e) {}
	}, []);
	const loadServiceHistory = (0, import_react.useCallback)(async (pid) => {
		if (!pid) {
			setImmList([]);
			setAncList([]);
			return;
		}
		try {
			const im = await supabase.from("hospital_immunizations").select("*").eq("hospital_patient_id", pid).order("date_given", { ascending: false }).limit(100);
			setImmList(im.data || []);
		} catch (e) {
			setImmList([]);
		}
		try {
			const an = await supabase.from("hospital_antenatal_visits").select("*").eq("hospital_patient_id", pid).order("visit_date", { ascending: false }).limit(100);
			setAncList(an.data || []);
		} catch (e) {
			setAncList([]);
		}
	}, []);
	const loadPreviousForReview = (0, import_react.useCallback)(async (eid, pid) => {
		if (!eid || !pid) {
			setPrevDiagnoses([]);
			setPrevOrders([]);
			setPrevNotes([]);
			return;
		}
		try {
			let dx = (await supabase.from("hospital_diagnoses").select("*").eq("encounter_id", eid).order("created_at", { ascending: false })).data || [];
			if (!dx.length) dx = (await supabase.from("hospital_diagnoses").select("*").eq("hospital_patient_id", pid).eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(10)).data || [];
			setPrevDiagnoses(dx);
			if (dx.length) {
				const mapped = dx.map((d) => ({
					code: d.icd10_code || "",
					description: d.diagnosis_name || d.description || "",
					source: "Previous"
				}));
				setDiagnoses((prev) => {
					const seen = new Set(prev.map((x) => x.code + "|" + x.description));
					return [...prev, ...mapped.filter((m) => !seen.has(m.code + "|" + m.description))];
				});
			}
			let orders = (await supabase.from("hospital_diagnostic_orders").select("*").eq("encounter_id", eid).order("created_at", { ascending: false })).data || [];
			if (!orders.length) {
				const ids = ((await supabase.from("hospital_encounters").select("id").eq("hospital_patient_id", pid).eq("hospital_id", hospitalId)).data || []).map((e) => e.id);
				if (ids.length) orders = (await supabase.from("hospital_diagnostic_orders").select("*").in("encounter_id", ids).order("created_at", { ascending: false }).limit(50)).data || [];
			}
			setPrevOrders(orders);
			const labNames = /* @__PURE__ */ new Set();
			const scanNames = /* @__PURE__ */ new Set();
			const procNames = /* @__PURE__ */ new Set();
			orders.forEach((o) => {
				(o.tests || []).forEach((t) => {
					if (o.order_kind === "lab") labNames.add(t);
					if (o.order_kind === "scan" || o.order_kind === "radiology" || o.order_kind === "imaging") scanNames.add(t);
					if (o.order_kind === "procedure") procNames.add(t);
				});
				if (o.test_name) labNames.add(o.test_name);
				if (o.scan_type) scanNames.add(o.scan_type);
			});
			let notes = (await supabase.from("hospital_clinical_notes").select("*").eq("encounter_id", eid).order("created_at", { ascending: false }).limit(5)).data || [];
			if (!notes.length) notes = (await supabase.from("hospital_clinical_notes").select("*").eq("hospital_patient_id", pid).order("created_at", { ascending: false }).limit(5)).data || [];
			setPrevNotes(notes);
			if (notes[0]) {
				if (notes[0].presenting_complaint) setChiefComplaint(cleanChiefComplaint(notes[0].presenting_complaint));
				if (notes[0].history) setHistoryText(notes[0].history);
				if (notes[0].examination_findings) setExamText(notes[0].examination_findings);
				if (notes[0].plan) setPlanText(notes[0].plan);
			}
		} catch (e) {
			console.error(e);
		}
	}, [hospitalId]);
	const loadDiagRecords = (0, import_react.useCallback)(async (page, from, to, searchTerm) => {
		if (!hospitalId) return;
		setDiagLoading(true);
		try {
			let q = supabase.from("hospital_diagnoses").select("*", { count: "exact" }).eq("hospital_id", hospitalId);
			if (from) q = q.gte("created_at", from + "T00:00:00");
			if (to) q = q.lte("created_at", to + "T23:59:59");
			if (searchTerm && searchTerm.trim()) q = q.or("diagnosis_name.ilike.%" + searchTerm.trim() + "%,description.ilike.%" + searchTerm.trim() + "%,icd10_code.ilike.%" + searchTerm.trim() + "%");
			const start = (page - 1) * DIAG_PAGE_SIZE;
			const end = start + DIAG_PAGE_SIZE - 1;
			const r = await q.order("created_at", { ascending: false }).range(start, end);
			const rows = r.data || [];
			setDiagTotal(r.count || 0);
			if (rows.length) {
				const pIds = [];
				rows.forEach((x) => {
					if (x.hospital_patient_id && !pIds.includes(x.hospital_patient_id)) pIds.push(x.hospital_patient_id);
				});
				let byP = /* @__PURE__ */ new Map();
				if (pIds.length) ((await supabase.from("hospital_patients").select("id, full_name, mrn, gender").in("id", pIds)).data || []).forEach((x) => byP.set(x.id, x));
				setDiagRecords(rows.map((x) => Object.assign({}, x, { patient: byP.get(x.hospital_patient_id) || null })));
			} else setDiagRecords([]);
		} catch (e) {
			console.error(e);
		} finally {
			setDiagLoading(false);
		}
	}, [hospitalId]);
	(0, import_react.useEffect)(() => {
		if (hospitalId) loadDiagRecords(diagPage, diagFrom, diagTo, diagSearch);
	}, [hospitalId, diagPage]);
	const load = (0, import_react.useCallback)(async () => {
		if (!hospitalId) {
			setLoading(false);
			return;
		}
		setLoading(true);
		try {
			const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
			const online = await loadOnlineBookings();
			const enc = await supabase.from("hospital_encounters").select("id, hospital_patient_id, stage, status, chief_complaint, created_at").eq("hospital_id", hospitalId).eq("stage", "doctor").neq("status", "completed").order("created_at", { ascending: true }).limit(100);
			let enriched = [];
			if (enc.data && enc.data.length) {
				const pIds = [];
				enc.data.forEach((e) => {
					if (e.hospital_patient_id && !pIds.includes(e.hospital_patient_id)) pIds.push(e.hospital_patient_id);
				});
				const encIds = enc.data.map((e) => e.id);
				const pr = await supabase.from("hospital_patients").select("*").in("id", pIds);
				const vr = await supabase.from("hospital_vitals").select("*").in("encounter_id", encIds).order("created_at", { ascending: false });
				const byP = new Map((pr.data || []).map((p) => [p.id, p]));
				const byE = /* @__PURE__ */ new Map();
				(vr.data || []).forEach((v) => {
					if (!byE.has(v.encounter_id)) byE.set(v.encounter_id, []);
					byE.get(v.encounter_id).push(v);
				});
				enriched = enc.data.map((e) => Object.assign({}, e, {
					patient: byP.get(e.hospital_patient_id),
					vital: (byE.get(e.id) || [])[0] || null,
					is_online_booking: false
				}));
			}
			setQueue(enriched);
			try {
				const revEnc = await supabase.from("hospital_encounters").select("id, hospital_patient_id, stage, status, chief_complaint, created_at").eq("hospital_id", hospitalId).or("stage.eq.review,status.eq.waiting_for_review,status.eq.awaiting_lab_result,status.eq.awaiting_scan_result,status.eq.pending_review").order("created_at", { ascending: false }).limit(100);
				let rev = [];
				if (revEnc.data && revEnc.data.length) {
					const pIds = [];
					revEnc.data.forEach((e) => {
						if (e.hospital_patient_id && !pIds.includes(e.hospital_patient_id)) pIds.push(e.hospital_patient_id);
					});
					const rp = await supabase.from("hospital_patients").select("*").in("id", pIds);
					const byP = new Map((rp.data || []).map((p) => [p.id, p]));
					const _revReviewed2 = new Set(JSON.parse(localStorage.getItem("doctor_reviewed_results") || "[]"));
					rev = revEnc.data.filter((e) => !_revReviewed2.has(e.id)).map((e) => Object.assign({}, e, { patient: byP.get(e.hospital_patient_id) }));
				}
				setReviewQueue(rev);
				if (rev.length) {
					const ids = rev.map((e) => e.id);
					const rr = await supabase.from("hospital_prescriptions").select("*").in("encounter_id", ids).order("created_at", { ascending: false }).limit(200);
					const ro = await supabase.from("hospital_diagnostic_orders").select("*").in("encounter_id", ids).order("created_at", { ascending: false }).limit(200);
					setReviewRx(rr.data || []);
					setReviewOrders(ro.data || []);
				} else {
					setReviewRx([]);
					setReviewOrders([]);
				}
			} catch (e) {}
			try {
				const allOrders = (await supabase.from("hospital_diagnostic_orders").select("id, encounter_id, order_kind, tests, test_name, scan_type, status, result_notes, created_at, updated_at").eq("hospital_id", hospitalId).order("updated_at", { ascending: false }).limit(300)).data || [];
				const READY = [
					"completed",
					"result_ready",
					"ready",
					"result_published",
					"published",
					"verified"
				];
				const _reviewedSet = new Set(JSON.parse(localStorage.getItem("doctor_reviewed_results") || "[]"));
				const ready = allOrders.filter((o) => READY.includes(String(o.status || "").toLowerCase()) || o.result_notes && String(o.result_notes).trim().length > 0 && ![
					"requested",
					"pending",
					"awaiting_vetting",
					"awaiting_payment"
				].includes(String(o.status || "").toLowerCase())).filter((o) => String(o.status || "").toLowerCase() !== "reviewed" && !_reviewedSet.has(o.encounter_id));
				setResultsReady(ready);
				if (ready.length) {
					const encIds = [];
					ready.forEach((r) => {
						if (r.encounter_id && !encIds.includes(r.encounter_id)) encIds.push(r.encounter_id);
					});
					const efr = await supabase.from("hospital_encounters").select("id, hospital_patient_id").in("id", encIds);
					const patIds = [];
					(efr.data || []).forEach((e) => {
						if (e.hospital_patient_id && !patIds.includes(e.hospital_patient_id)) patIds.push(e.hospital_patient_id);
					});
					if (patIds.length) {
						const pr2 = await supabase.from("hospital_patients").select("id, full_name").in("id", patIds);
						const byId = new Map((pr2.data || []).map((p) => [p.id, p.full_name]));
						const encToPat = new Map((efr.data || []).map((e) => [e.id, e.hospital_patient_id]));
						const names = [];
						const items = [];
						const seenEnc = /* @__PURE__ */ new Set();
						ready.forEach((r) => {
							const pid = encToPat.get(r.encounter_id);
							const nm = byId.get(pid) || "Patient";
							if (nm && !names.includes(nm)) names.push(nm);
							if (r.encounter_id && !seenEnc.has(r.encounter_id)) {
								seenEnc.add(r.encounter_id);
								items.push({
									name: nm,
									encounter_id: r.encounter_id,
									patient_id: pid,
									order_kind: r.order_kind || ""
								});
							}
						});
						setResultsReadyNames(names);
						setResultsReadyItems(items);
					} else setResultsReadyNames([]);
				} else setResultsReadyNames([]);
			} catch (e) {
				console.error(e);
			}
			try {
				let prE = (await supabase.from("hospital_prescriptions").select("*").eq("hospital_id", hospitalId).eq("status", "requires_doctor_review").order("created_at", { ascending: true }).limit(100)).data || [];
				if (prE.length) {
					const pIds = [];
					prE.forEach((x) => {
						if (x.hospital_patient_id && !pIds.includes(x.hospital_patient_id)) pIds.push(x.hospital_patient_id);
					});
					const pp = await supabase.from("hospital_patients").select("*").in("id", pIds);
					const byP = new Map((pp.data || []).map((x) => [x.id, x]));
					prE = prE.map((x) => Object.assign({}, x, { patient: byP.get(x.hospital_patient_id) }));
				}
				setPharmacyReview(prE);
			} catch (e) {}
			try {
				const tEnc = await supabase.from("hospital_encounters").select("id", { count: "exact" }).eq("hospital_id", hospitalId).eq("status", "completed").gte("closed_at", today + "T00:00:00").lte("closed_at", today + "T23:59:59").eq("assigned_doctor_staff_id", myStaffId);
				const dC = await supabase.from("hospital_diagnoses").select("id", { count: "exact" }).eq("hospital_id", hospitalId).gte("created_at", today + "T00:00:00");
				setAnalytics({
					queue: enriched.length,
					todaySeen: tEnc.count || 0,
					diagnoses: dC.count || 0,
					online: online.length,
					onlineConsult: online.filter((o) => o.is_online_consult).length,
					onlineVisit: online.filter((o) => o.is_hospital_visit).length
				});
				try {
					const sEnc = await supabase.from("hospital_encounters").select("id, hospital_patient_id, chief_complaint, closed_at").eq("hospital_id", hospitalId).eq("status", "completed").gte("closed_at", today + "T00:00:00").lte("closed_at", today + "T23:59:59").eq("assigned_doctor_staff_id", myStaffId).order("closed_at", { ascending: false }).limit(50);
					let sList = [];
					if (sEnc.data && sEnc.data.length) {
						const _pIds = [...new Set(sEnc.data.map((e) => e.hospital_patient_id))];
						const _pp = await supabase.from("hospital_patients").select("id, full_name, mrn, patient_code, phone").in("id", _pIds);
						const _byP = new Map((_pp.data || []).map((pp) => [pp.id, pp]));
						sList = sEnc.data.map((e) => ({
							encounter_id: e.id,
							patient_id: e.hospital_patient_id,
							name: (_byP.get(e.hospital_patient_id) || {}).full_name || "Patient",
							mrn: (_byP.get(e.hospital_patient_id) || {}).mrn || (_byP.get(e.hospital_patient_id) || {}).patient_code || "",
							closed_at: e.closed_at,
							chief_complaint: cleanChiefComplaint(e.chief_complaint)
						}));
					}
					setSeenTodayList(sList);
				} catch (e) {
					setSeenTodayList([]);
				}
			} catch (e) {
				console.error(e);
			}
			await loadDiagStats(selected && selected.patient ? selected.patient.id : null);
		} catch (e) {
			toast.error(e.message);
		} finally {
			setLoading(false);
		}
	}, [
		hospitalId,
		loadDiagStats,
		selected,
		loadOnlineBookings
	]);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	const getTariff = () => {
		const pat = selected && selected.patient || selected || {};
		const rawHmo = pat.hmo_name || pat.hmo_label || pat.hmo_provider || pat.hmo_company || pat.hmo || (selected ? selected.hmo_name : "") || "";
		const pay = String(pat.payment_type || pat.payer_type || pat.payerType || "").toLowerCase().trim();
		const hmoName = String(rawHmo).trim();
		const hmoLower = hmoName.toLowerCase();
		let isNhis = false;
		let isHmo = false;
		let isPrivate = false;
		if (pay === "nhis" || pay === "nhia") isNhis = true;
		else if (pay === "hmo" || pay === "insurance" || pay === "claim") isHmo = true;
		else if (pay === "private" || pay === "cash" || pay === "self" || pay === "out-of-pocket" || pay === "out_of_pocket") isPrivate = true;
		else if (!pay) if (hmoLower.includes("nhis") || hmoLower.includes("nhia")) isNhis = true;
		else if (hmoName && hmoLower !== "private" && hmoLower !== "-" && hmoLower !== "") isHmo = true;
		else isPrivate = true;
		else if (pay.includes("nhis") || pay.includes("nhia")) isNhis = true;
		else if (pay.includes("hmo")) isHmo = true;
		else isPrivate = true;
		const hmo = isNhis ? "NHIS" : hmoName;
		return {
			hmo,
			isPrivate,
			isNhis,
			isHmo,
			payerType: isNhis ? "nhis" : isHmo ? "hmo" : "private",
			displayType: isNhis ? "NHIS" : isHmo ? hmo || "HMO" : "Private"
		};
	};
	const currentDiagText = () => {
		return (diagnoses.map((x) => (x.code ? x.code + " " : "") + (x.description || "")).join(", ") + (addDiagText ? " | " + addDiagText : "")).trim() || diagTextForSave;
	};
	const isDiagAlreadySent = (name) => {
		const n = String(name || "").trim().toLowerCase();
		if (!n) return false;
		return sentDiagList.some((o) => {
			return (Array.isArray(o.tests) ? o.tests : []).some((t) => String(t).trim().toLowerCase() === n) || String(o.test_name || "").trim().toLowerCase() === n || String(o.scan_type || "").trim().toLowerCase() === n;
		});
	};
	const isRxAlreadySent = (drug) => {
		const n = String(drug || "").trim().toLowerCase();
		if (!n) return false;
		return sentRxList.some((r) => String(r.medication || "").trim().toLowerCase() === n);
	};
	const resetConsult = (item) => {
		setSelected(item);
		setShowProfile(false);
		setView("consult");
		setRxSent(false);
		setConsultationFinished(false);
		setServiceModal(null);
		setPrescriptionRows([]);
		setLabs([]);
		setScans([]);
		setProcedures([]);
		setDiagnoses([]);
		setNote("");
		setAiSuggestions([]);
		setAiWarning("");
		setChiefComplaint(cleanChiefComplaint(item.chief_complaint));
		setDuration("");
		setSymptoms([]);
		setHistoryText("");
		setExamText("");
		setAddDiagText("");
		setPlanText("");
		setFollowupText("");
		setPrevDiagnoses([]);
		setPrevOrders([]);
		setPrevNotes([]);
		setSentRxList([]);
		setSentDiagList([]);
		setSelectedLabCatalogIds([]);
	};
	const handleOpenPatient = async (item) => {
		if (myStaffId && !item.assigned_doctor_staff_id && item.id && !item.is_online_booking) {
			await supabase.from("hospital_encounters").update({ assigned_doctor_staff_id: myStaffId }).eq("id", item.id);
			item = Object.assign({}, item, { assigned_doctor_staff_id: myStaffId });
		}
		resetConsult(item);
		await loadNursingVitals(item.id, item.patient ? item.patient.id : item.hospital_patient_id);
		await loadServiceHistory(item.patient ? item.patient.id : item.hospital_patient_id);
		if (item.id && !item.is_online_booking) await loadPreviousForReview(item.id, item.patient ? item.patient.id : item.hospital_patient_id);
		if (item.id) await loadSentItems(item.id);
		await loadDiagStats(item.patient ? item.patient.id : null);
		window.scrollTo({
			top: 0,
			behavior: "smooth"
		});
	};
	const loadStaffList = async () => {
		if (!hospitalId) return;
		setStaffLoading(true);
		try {
			const r = await supabase.from("hospital_staff").select("*").eq("hospital_id", hospitalId).order("full_name", { ascending: true }).limit(100);
			if (r.error) throw r.error;
			let list = r.data || [];
			const me = (list || []).find((s) => s.id === myStaffId);
			if (me) setMyStaffProfile(me);
			setStaffList(list.filter((s) => s.id !== myStaffId));
		} catch (e) {
			try {
				const r2 = await supabase.from("hospital_staff").select("id, full_name, role, department, specialization").eq("hospital_id", hospitalId).limit(100);
				setStaffList((r2.data || []).filter((s) => s.id !== myStaffId));
			} catch (e2) {
				setStaffList([]);
				toast.error("Could not load staff list - only this hospital staff can chat");
			}
		} finally {
			setStaffLoading(false);
		}
	};
	const loadChatMessages = async (staff) => {
		if (!staff) return;
		setChatLoading(true);
		try {
			const r = await supabase.from("hospital_staff_messages").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: true }).limit(200);
			if (r.error) throw r.error;
			const mine = (r.data || []).filter((m) => String(m.sender_id) === String(myStaffId) && String(m.receiver_id) === String(staff.id) || String(m.sender_id) === String(staff.id) && String(m.receiver_id) === String(myStaffId));
			setChatMessages(mine);
		} catch (e) {
			try {
				const mine = JSON.parse(localStorage.getItem("staff_chat_" + hospitalId) || "[]").filter((m) => String(m.sender_id) === String(myStaffId) && String(m.receiver_id) === String(staff.id) || String(m.sender_id) === String(staff.id) && String(m.receiver_id) === String(myStaffId));
				setChatMessages(mine);
			} catch (e2) {
				setChatMessages([]);
			}
		} finally {
			setChatLoading(false);
		}
	};
	const sendChatMessage = async () => {
		if (!selectedStaff || !String(chatText || "").trim()) return;
		const msg = {
			id: Math.random().toString(36).slice(2),
			hospital_id: hospitalId,
			sender_id: myStaffId,
			sender_name: myStaffProfile && myStaffProfile.full_name || "Me",
			receiver_id: selectedStaff.id,
			receiver_name: selectedStaff.full_name || "",
			message: String(chatText).trim(),
			created_at: (/* @__PURE__ */ new Date()).toISOString()
		};
		setChatText("");
		setChatMessages((prev) => [...prev, msg]);
		try {
			const ins = await supabase.from("hospital_staff_messages").insert({
				hospital_id: hospitalId,
				sender_id: myStaffId,
				sender_name: msg.sender_name,
				receiver_id: selectedStaff.id,
				receiver_name: msg.receiver_name,
				message: msg.message
			});
			if (ins.error) throw ins.error;
		} catch (e) {
			try {
				const key = "staff_chat_" + hospitalId;
				const raw = JSON.parse(localStorage.getItem(key) || "[]");
				raw.push(msg);
				localStorage.setItem(key, JSON.stringify(raw.slice(-500)));
			} catch (e2) {}
		}
	};
	const openStaffChat = async () => {
		setView("staffChat");
		await loadStaffList();
		window.scrollTo({
			top: 0,
			behavior: "smooth"
		});
	};
	const loadSeenTodayList = async () => {
		if (!hospitalId) return;
		setSeenTodayLoading(true);
		try {
			const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
			let enc = (await supabase.from("hospital_encounters").select("*").eq("hospital_id", hospitalId).gte("created_at", today + "T00:00:00").order("created_at", { ascending: false }).limit(100)).data || [];
			let filtered = enc.filter((e) => [
				"completed",
				"finished",
				"closed",
				"done"
			].includes(String(e.status || "").toLowerCase()) || String(e.stage || "").toLowerCase() === "completed" || e.closed_at);
			if (!filtered.length) filtered = enc;
			if (!filtered.length) {
				setSeenTodayList([]);
				return;
			}
			const pIds = [...new Set(filtered.map((e) => e.hospital_patient_id).filter(Boolean))];
			let byP = /* @__PURE__ */ new Map();
			if (pIds.length) ((await supabase.from("hospital_patients").select("id, full_name, mrn, patient_code, phone, gender, date_of_birth").in("id", pIds)).data || []).forEach((p) => byP.set(p.id, p));
			setSeenTodayList(filtered.map((e) => ({
				...e,
				patient: byP.get(e.hospital_patient_id) || null
			})));
		} catch (e) {
			console.error(e);
		} finally {
			setSeenTodayLoading(false);
		}
	};
	const openSeenTodayDetail = async (item) => {
		const encId = item.id || item.encounter_id;
		const pat = item.patient || {};
		setSeenTodayDetailLoading(true);
		setSeenTodayDetail({
			encounter: item,
			patient: pat,
			loading: true,
			notes: [],
			diagnoses: [],
			prescriptions: [],
			orders: [],
			vitals: null
		});
		try {
			const n1 = await supabase.from("hospital_clinical_notes").select("*").eq("encounter_id", encId).order("created_at", { ascending: false }).limit(5);
			const d1 = await supabase.from("hospital_diagnoses").select("*").eq("encounter_id", encId).order("created_at", { ascending: false }).limit(20);
			const rx = await supabase.from("hospital_prescriptions").select("*").eq("encounter_id", encId).order("created_at", { ascending: false }).limit(50);
			const ord = await supabase.from("hospital_diagnostic_orders").select("*").eq("encounter_id", encId).order("created_at", { ascending: false }).limit(50);
			const vit = await supabase.from("hospital_vitals").select("*").eq("encounter_id", encId).order("created_at", { ascending: false }).limit(1);
			setSeenTodayDetail({
				encounter: item,
				patient: pat,
				loading: false,
				notes: n1.data || [],
				diagnoses: d1.data || [],
				prescriptions: rx.data || [],
				orders: ord.data || [],
				vitals: (vit.data || [])[0] || null
			});
		} catch (e) {
			setSeenTodayDetail((prev) => ({
				...prev,
				loading: false
			}));
		} finally {
			setSeenTodayDetailLoading(false);
		}
	};
	const searchPatients = async (q) => {
		setSearchPatientQuery(q);
		const query = String(q || "").trim();
		if (query.length < 2) {
			setSearchPatientResults([]);
			return;
		}
		setSearchPatientLoading(true);
		try {
			const r = await supabase.from("hospital_patients").select("id, full_name, mrn, patient_code, phone, gender, date_of_birth, hmo_name, hmo_provider").eq("hospital_id", hospitalId).or(`full_name.ilike.%${query}%,mrn.ilike.%${query}%,patient_code.ilike.%${query}%,phone.ilike.%${query}%`).order("full_name").limit(20);
			if (r.error) throw r.error;
			setSearchPatientResults(r.data || []);
		} catch (e) {
			console.error(e);
			setSearchPatientResults([]);
		} finally {
			setSearchPatientLoading(false);
		}
	};
	const startConsultationWithPatient = async (patient) => {
		if (!patient || !hospitalId) return;
		try {
			let encounter = null;
			const f = await supabase.from("hospital_encounters").select("*").eq("hospital_id", hospitalId).eq("hospital_patient_id", patient.id).neq("status", "completed").order("created_at", { ascending: false }).limit(1);
			if (f.data && f.data.length) encounter = f.data[0];
			if (!encounter) {
				const cr = await supabase.from("hospital_encounters").insert({
					hospital_id: hospitalId,
					hospital_patient_id: patient.id,
					stage: "doctor",
					status: "in_progress",
					chief_complaint: ""
				}).select().single();
				if (cr.error) throw cr.error;
				encounter = cr.data;
			}
			const item = {
				...encounter,
				patient,
				chief_complaint: encounter.chief_complaint || ""
			};
			setShowSearchPatient(false);
			setSearchPatientQuery("");
			setSearchPatientResults([]);
			resetConsult(item);
			await loadNursingVitals(encounter.id, patient.id);
			toast.success("Consultation started - " + patient.full_name);
			window.scrollTo({
				top: 0,
				behavior: "smooth"
			});
		} catch (e) {
			toast.error(e.message || "Could not start consultation");
		}
	};
	const cleanResultLines = (body, testName) => {
		const out = [];
		let remarks = "";
		let inRemarks = false;
		const lines = String(body || "").split("\n");
		for (let raw of lines) {
			let line = String(raw || "").trim();
			if (!line) continue;
			const up = line.toUpperCase();
			if (up.indexOf("PREPARED AND SENT BY") === 0) break;
			if (up === "TEST PARAMETER VALUES & METRICS" || up === "TEST PARAMETER VALUES AND METRICS" || up === "TEST PARAMETER VALUES - SENT RESULT ONLY" || up === "PARAMETER VALUES:" || up === "PARAMETER VALUES" || up.indexOf("SENSITIVITY (S =") === 0) continue;
			if (up.indexOf("PATHOLOGIST REMARKS") === 0) {
				inRemarks = true;
				continue;
			}
			if (up.indexOf("ADDITIONAL NOTES") === 0) {
				inRemarks = false;
				continue;
			}
			if (up.indexOf("FORMAT:") === 0 || up.indexOf("METHOD:") === 0 || up.indexOf("TEST:") === 0) continue;
			if (line.indexOf("|") === 0) {
				const parts = line.split("|").map((s) => s.trim()).filter(Boolean);
				if (!parts.length) continue;
				if (parts[0].toLowerCase() === "parameter") continue;
				if (parts.every((p) => /^[-: ]+$/.test(p))) continue;
				const param = parts[0];
				const val = parts[1] || "";
				if (!val || val === "-" || val === "Not specified" || val === "Not flagged") continue;
				out.push(param + ": " + val);
				continue;
			}
			if (inRemarks) {
				remarks = remarks ? remarks + " " + line : line;
				continue;
			}
			const ci = line.indexOf(":");
			if (ci > 0) {
				const label = line.slice(0, ci).trim();
				let val = line.slice(ci + 1).trim();
				const refIdx = val.indexOf(" (Ref:");
				if (refIdx >= 0) val = val.slice(0, refIdx).trim();
				if (val === "Not specified" || val === "Not flagged" || val === "-" || val === "") continue;
				const ll = label.toLowerCase();
				if (ll === "remarks" || ll === "remark" || ll === "notes" || ll === "additional notes") {
					remarks = val;
					continue;
				}
				if (ll === "format" || ll === "method" || ll === "test") continue;
				out.push(label + ": " + val);
				continue;
			}
			if (line !== testName) out.push(line);
		}
		if (remarks && remarks !== "No remarks" && remarks !== "-") out.push("Remarks: " + remarks);
		return out;
	};
	const getPerTestResults = (o) => {
		if (!o) return [];
		const tests = o.tests && o.tests.length ? o.tests : [o.test_name || o.scan_type || "Result"];
		const raw = String(o.result_notes || "");
		const status = String(o.status || "").toLowerCase();
		const sections = {};
		const parts = raw.split("=== TEST:");
		for (let k = 1; k < parts.length; k++) {
			const part = parts[k];
			const end = part.indexOf("===");
			if (end === -1) continue;
			const nm = part.slice(0, end).trim();
			const body = part.slice(end + 3).trim();
			if (nm) sections[nm.toLowerCase()] = body;
		}
		return tests.map((tn) => {
			const key = String(tn || "").toLowerCase().trim();
			const body = sections[key] || "";
			let lines = cleanResultLines(body, tn);
			if (!lines.length && tests.length === 1 && raw.trim().length > 0) lines = cleanResultLines(raw, tn);
			const ready = lines.length > 0;
			let state = "NOT READY";
			if (ready) state = "READY WITH RESULT";
			else if (status === "in_progress" || status === "processing" || status === "in_lab" || status === "completed") state = "ON PROCESS";
			else if (status === "requested" || status === "pending" || status === "awaiting_vetting" || status === "awaiting_payment") state = "NOT READY";
			else state = "ON PROCESS";
			return {
				name: tn,
				ready,
				state,
				text: lines.join("\n"),
				lines
			};
		});
	};
	const playNotificationSound = () => {
		try {
			const AC = window.AudioContext || window.webkitAudioContext;
			if (!AC) return;
			const ctx = new AC();
			const beep = (freq, delay) => {
				try {
					const o = ctx.createOscillator();
					const g = ctx.createGain();
					o.connect(g);
					g.connect(ctx.destination);
					o.type = "sine";
					o.frequency.value = freq;
					const t0 = ctx.currentTime + delay;
					g.gain.setValueAtTime(1e-4, t0);
					g.gain.exponentialRampToValueAtTime(.25, t0 + .02);
					g.gain.exponentialRampToValueAtTime(1e-4, t0 + .55);
					o.start(t0);
					o.stop(t0 + .6);
				} catch (e) {}
			};
			beep(880, 0);
			beep(1174, .18);
		} catch (e) {}
	};
	const prevReadyCountRef = (0, import_react.useRef)(0);
	(0, import_react.useEffect)(() => {
		const n = (resultsReady || []).length;
		if (prevReadyCountRef.current > 0 && n > prevReadyCountRef.current) playNotificationSound();
		prevReadyCountRef.current = n;
	}, [resultsReady]);
	const perTestReadyCount = (orders) => {
		let ready = 0, total = 0;
		(orders || []).forEach((o) => {
			const pts = getPerTestResults(o);
			total += pts.length;
			ready += pts.filter((x) => x.ready).length;
		});
		return {
			ready,
			total
		};
	};
	const openPatientProfileFromSearch = async (patient) => {
		if (!patient || !hospitalId) return;
		try {
			setShowSearchPatient(false);
			setSearchPatientQuery("");
			setSearchPatientResults([]);
			const item = {
				id: "",
				hospital_patient_id: patient.id,
				patient,
				chief_complaint: ""
			};
			setSelected(item);
			setProfileFrom("queue");
			setShowProfile(false);
			setView("profile");
			try {
				await loadServiceHistory(patient.id);
			} catch (e) {}
			try {
				await loadNursingVitals("", patient.id);
			} catch (e) {}
			toast.success("Patient profile - " + patient.full_name);
			window.scrollTo({
				top: 0,
				behavior: "smooth"
			});
		} catch (e) {
			toast.error(e.message || "Could not open patient profile");
		}
	};
	const handleOpenReview = async (item) => {
		const pid = item.patient ? item.patient.id : item.hospital_patient_id;
		setSelected(item);
		setView("reviewDetail");
		setShowProfile(false);
		setServiceModal(null);
		setPrescriptionRows([]);
		setLabs([]);
		setScans([]);
		setProcedures([]);
		setSelectedLabCatalogIds([]);
		await loadNursingVitals(item.id, pid);
		await loadServiceHistory(pid);
		await loadSentItems(item.id);
		await loadPreviousForReview(item.id, pid);
		await loadDiagStats(pid);
		window.scrollTo({
			top: 0,
			behavior: "smooth"
		});
	};
	const handleOpenOnlinePatient = async (booking) => {
		if (booking.is_hospital_visit && booking.status === "waiting_vitals") {
			toast.error("This patient is at Nurse for Vitals first. It is at Nurse now.");
			return;
		}
		setSelected(null);
		try {
			let encounter = null;
			if (booking.encounter_id) encounter = (await supabase.from("hospital_encounters").select("*").eq("id", booking.encounter_id).single()).data;
			if (!encounter) {
				const f1 = await supabase.from("hospital_encounters").select("*").eq("hospital_id", hospitalId).eq("hospital_patient_id", booking.hospital_patient_id).eq("stage", "doctor").neq("status", "completed").order("created_at", { ascending: false }).limit(1);
				if (f1.data && f1.data.length) encounter = f1.data[0];
			}
			if (!encounter) {
				const cr = await supabase.from("hospital_encounters").insert({
					hospital_id: hospitalId,
					hospital_patient_id: booking.hospital_patient_id,
					stage: "doctor",
					status: "in_progress",
					chief_complaint: booking.chief_complaint || booking.reason || "Online Consultation",
					assigned_doctor_staff_id: myStaffId || null,
					booking_id: booking.id,
					is_online: true,
					consultation_type: booking.is_online_consult ? "online" : "hospital_visit",
					payment_status: "paid",
					payment_reference: booking.payment_ref || booking.payment_reference || ""
				}).select().single();
				if (cr.error) throw cr.error;
				encounter = cr.data;
				await supabase.from("hospital_appointments").update({
					status: "waiting_doctor",
					encounter_id: encounter.id
				}).eq("id", booking.id).catch(() => {});
				await supabase.from("hospital_online_bookings").update({
					status: "waiting_doctor",
					encounter_id: encounter.id
				}).eq("id", booking.id).catch(() => {});
			}
			const item = Object.assign({}, encounter, {
				patient: booking.patient,
				chief_complaint: booking.chief_complaint,
				is_online_booking: true,
				is_online_consult: booking.is_online_consult,
				is_hospital_visit: booking.is_hospital_visit,
				booking_id: booking.id,
				payment_ref: booking.payment_ref,
				amount_paid: booking.amount_paid,
				appointment_date: booking.appointment_date,
				appointment_time: booking.appointment_time,
				online_booking: booking
			});
			resetConsult(item);
			setChiefComplaint(booking.chief_complaint || "");
			await loadNursingVitals(encounter.id, booking.hospital_patient_id);
			await loadServiceHistory(booking.hospital_patient_id);
			if (encounter.id) {
				await loadPreviousForReview(encounter.id, booking.hospital_patient_id);
				await loadSentItems(encounter.id);
			}
			await loadDiagStats(booking.hospital_patient_id);
			toast.success("Online " + (booking.is_online_consult ? "Consultation" : "Visit") + " opened - " + (booking.patient ? booking.patient.full_name : "") + " - Paid");
			window.scrollTo({
				top: 0,
				behavior: "smooth"
			});
		} catch (e) {
			console.error(e);
			toast.error(e.message || "Could not open online booking");
		}
	};
	const handleBackToQueue = () => {
		setShowProfile(false);
		setSelected(null);
		setView("queue");
		load();
	};
	const openProfileFullPage = (from) => {
		setProfileFrom(from || view);
		setShowProfile(false);
		setView("profile");
		window.scrollTo({
			top: 0,
			behavior: "smooth"
		});
	};
	const closeProfileFullPage = () => {
		setView(profileFrom || "consult");
		window.scrollTo({
			top: 0,
			behavior: "smooth"
		});
	};
	const pharmacyAccept = async (rx) => {
		setPharmacyBusy(rx.id);
		try {
			const r = await supabase.rpc("doctor_accept_pharmacy_review", { p_rx_id: rx.id });
			if (r.error) throw r.error;
			toast.success("Accepted - " + rx.medication + " back to Pharmacy");
			await load();
		} catch (e) {
			toast.error(e.message);
		} finally {
			setPharmacyBusy(null);
		}
	};
	const pharmacyCancel = async (rx) => {
		if (!confirm("Cancel " + rx.medication + "?")) return;
		setPharmacyBusy(rx.id);
		try {
			const r = await supabase.rpc("doctor_cancel_pharmacy_review", { p_rx_id: rx.id });
			if (r.error) throw r.error;
			toast.success("Cancelled - " + rx.medication);
			await load();
		} catch (e) {
			toast.error(e.message);
		} finally {
			setPharmacyBusy(null);
		}
	};
	const searchICD = async (q) => {
		setIcdSearch(q);
		const query = String(q || "").trim();
		if (!query) {
			setIcdResults([]);
			return;
		}
		if (query.length < 2) {
			setIcdResults([]);
			return;
		}
		setIcdLoading(true);
		try {
			const { data, error } = await supabase.functions.invoke("who-icd-search", { body: {
				query,
				limit: 30
			} });
			if (error) throw error;
			const raw = data && data.results || data || [];
			const arr = Array.isArray(raw) ? raw : [];
			const tagRe = /<[^>]*>/g;
			const mapped = arr.map((d) => ({
				code: d.code || "",
				title: String(d.title || d.description || "").replace(tagRe, ""),
				description: String(d.title || d.description || "").replace(tagRe, ""),
				source: "WHO ICD-11"
			})).filter((r) => r.code);
			const uniq = /* @__PURE__ */ new Map();
			mapped.forEach((r) => {
				if (!uniq.has(r.code)) uniq.set(r.code, r);
			});
			setIcdResults(Array.from(uniq.values()).slice(0, 30));
		} catch (e) {
			console.error("WHO ICD-11 Edge Function failed:", e);
			setIcdResults([]);
		} finally {
			setIcdLoading(false);
		}
	};
	const addManualDiagnosis = () => {
		const txt = String(icdSearch || "").trim();
		if (!txt) return;
		if (diagnoses.find((d) => String(d.description || "").toLowerCase() === txt.toLowerCase())) {
			setIcdSearch("");
			setIcdResults([]);
			setOpenSearch(null);
			return;
		}
		setDiagnoses([...diagnoses, {
			code: "",
			description: txt,
			source: "Manual"
		}]);
		setIcdSearch("");
		setIcdResults([]);
		setOpenSearch(null);
	};
	const getRpcPatientId = () => {
		if (!selected) return "";
		const pat = selected.patient || selected || {};
		return String(pat.id || selected.hospital_patient_id || selected.patient_id || "");
	};
	const mapRpcRow = (r, kind, tf) => {
		const name = String(r.name || r.drug_name || r.item_name || r.test_name || r.scan_name || r.procedure_name || r.item || r.description || r.title || "").trim();
		if (!name) return null;
		let price = 0;
		if (r.price_kobo != null && r.price_kobo !== "") price = Number(r.price_kobo) / 100;
		else if (r.tariff_price != null && r.tariff_price !== "") price = Number(r.tariff_price);
		else if (r.price != null && r.price !== "") price = Number(r.price);
		else if (r.amount != null && r.amount !== "") price = Number(r.amount);
		else if (r.cost != null && r.cost !== "") price = Number(r.cost);
		else if (r.unit_price != null && r.unit_price !== "") price = Number(r.unit_price);
		else if (r.unit_price_kobo != null && r.unit_price_kobo !== "") price = Number(r.unit_price_kobo) / 100;
		const code = String(r.code || r.item_code || r.drug_code || r.test_code || r.scan_code || r.procedure_code || r.tariff_code || "");
		const category = String(r.category || r.item_category || r.type || r.classification || "");
		const hmoVal = String(r.hmo || r.hmo_name || r.payer || r.payer_name || tf.hmo || "");
		const pctRaw = r.copay_percent != null ? r.copay_percent : r.percentage != null ? r.percentage : r.nhis_percent != null ? r.nhis_percent : tf.isNhis ? 10 : 0;
		return {
			name,
			code,
			category,
			price: Number(price || 0),
			percentage: Number(pctRaw || 0),
			source: hmoVal ? hmoVal + " tariff (RPC)" : "Patient tariff (RPC)",
			hmo: hmoVal,
			tariff_price: Number(price || 0)
		};
	};
	const tryRpc = async (fnName, pid, term) => {
		const attempts = [
			{
				p_patient_id: pid,
				p_search_text: term
			},
			{
				patient_id: pid,
				search_text: term
			},
			{
				p_patient_id: pid,
				search_text: term
			},
			{
				patient_id: pid,
				p_search_text: term
			},
			{
				p_patient_id: pid,
				p_search: term
			},
			{
				patient_id: pid,
				search: term
			},
			{
				p_patient_id: pid,
				p_query: term
			},
			{
				patient_id: pid,
				query: term
			}
		];
		for (const args of attempts) try {
			const res = await supabase.rpc(fnName, args);
			if (res.error) {
				const msg = String(res.error.message || "").toLowerCase();
				if (msg.includes("function") && (msg.includes("does not exist") || msg.includes("not found") || msg.includes("could not find") || msg.includes("no function") || msg.includes("argument"))) continue;
				if (msg.includes("column") || msg.includes("parameter")) continue;
				return {
					rows: [],
					rpcFailed: true
				};
			}
			const data = res.data;
			return {
				rows: Array.isArray(data) ? data : data && Array.isArray(data.rows) ? data.rows : data && Array.isArray(data.results) ? data.results : [],
				rpcFailed: false
			};
		} catch (e) {
			continue;
		}
		return {
			rows: [],
			rpcFailed: true
		};
	};
	const searchViaPatientRpc = async (kind, term) => {
		const pid = getRpcPatientId();
		if (!pid) return null;
		const tf = getTariff();
		let fnName = "";
		if (kind === "drug") fnName = "search_drugs_for_patient";
		else if (kind === "lab") fnName = "search_labs_for_patient";
		else if (kind === "scan") fnName = "search_scans_for_patient";
		else if (kind === "procedure") fnName = "search_procedures_for_patient";
		else return null;
		let attemptFns = [fnName];
		if (kind === "scan") attemptFns = [
			"search_scans_for_patient",
			"search_radiology_for_patient",
			"search_imaging_for_patient",
			"search_scans_for_patient_v2"
		];
		if (kind === "lab") attemptFns = ["search_labs_for_patient", "search_lab_tests_for_patient"];
		for (const fn of attemptFns) {
			const out = await tryRpc(fn, pid, term);
			if (!out.rpcFailed) {
				const mapped = out.rows.map((r) => mapRpcRow(r, kind, tf)).filter(Boolean);
				if (mapped.length > 0 || !term) return mapped.slice(0, 60);
				return null;
			}
		}
		return null;
	};
	const searchTariffTablesDirect = async (kind, term, tf) => {
		const raw = String(term || "").trim();
		if (!raw) return [];
		const words = raw.toLowerCase().split(/\s+/).filter((w) => w.length >= 2);
		const firstWord = words[0] || raw.toLowerCase();
		const norm = (s) => String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
		const normNhis = (s) => {
			const v = norm(s);
			return v.includes("NATIONALHEALTH") || v.includes("NHIS") || v.includes("NHIA") ? "NHIS" : v;
		};
		const wantHmo = normNhis(tf.hmo || "");
		const hmoMatch = (hv) => {
			const rh = normNhis(hv || "");
			return !!rh && (rh === wantHmo || rh.includes(wantHmo) || wantHmo.includes(rh));
		};
		const canon = (cat, code) => {
			const c = String(cat || "").toLowerCase().trim();
			if ([
				"drug",
				"drugs",
				"medication",
				"medications",
				"medicine",
				"medicines",
				"pharmacy",
				"pharmaceutical",
				"pharmaceuticals"
			].includes(c)) return "drug";
			if ([
				"lab",
				"labs",
				"laboratory",
				"laboratories",
				"investigation",
				"investigations",
				"diagnostic",
				"diagnostics",
				"lab test",
				"lab tests"
			].includes(c)) return "lab";
			if ([
				"scan",
				"scans",
				"radiology",
				"imaging",
				"ultrasound",
				"xray",
				"x-ray",
				"ct scan",
				"ct",
				"mri",
				"mammography"
			].includes(c)) return "scan";
			if ([
				"procedure",
				"procedures",
				"surgery",
				"surgeries",
				"surgical",
				"operation",
				"operations"
			].includes(c)) return "procedure";
			const up = String(code || "").toUpperCase();
			if (up.startsWith("DRUG")) return "drug";
			if (up.startsWith("LAB") || up.startsWith("DIAG")) return "lab";
			if (up.startsWith("SCAN") || up.startsWith("RADIO") || up.startsWith("IMAG") || up.startsWith("XRAY") || up.startsWith("ULTRA") || up.startsWith("CT") || up.startsWith("MRI")) return "scan";
			if (up.startsWith("PROC") || up.startsWith("SURG")) return "procedure";
			return "other";
		};
		const termOk = (name, code) => {
			const hay = (String(name || "") + " " + String(code || "")).toLowerCase();
			return words.length ? words.some((w) => hay.includes(w)) : hay.includes(raw.toLowerCase());
		};
		const out = [];
		const seen = /* @__PURE__ */ new Set();
		const push = (name, code, category, price, pct, source, hmoVal) => {
			const nm = String(name || "").trim();
			if (!nm) return;
			const key = nm.toLowerCase() + "|" + String(code || "").toUpperCase();
			if (seen.has(key)) return;
			seen.add(key);
			out.push({
				name: nm,
				code: String(code || ""),
				category: String(category || ""),
				price: Number(price || 0),
				percentage: Number(pct || 0),
				source,
				hmo: hmoVal
			});
		};
		try {
			let nRows = [];
			try {
				const r1 = await supabase.from("nhis_tariffs").select("hmo_name,code,name,drug,category,price,patient_id,is_active").eq("hospital_id", hospitalId).ilike("name", "%" + firstWord + "%").limit(200);
				if (!r1.error && r1.data) nRows = r1.data;
				if (!nRows.length) {
					const r1b = await supabase.from("nhis_tariffs").select("hmo_name,code,name,drug,category,price,patient_id,is_active").ilike("name", "%" + firstWord + "%").limit(200);
					if (!r1b.error && r1b.data) nRows = r1b.data;
				}
				if (!nRows.length) {
					const r1c = await supabase.from("nhis_tariffs").select("hmo_name,code,name,drug,category,price,patient_id,is_active").eq("hospital_id", hospitalId).ilike("drug", "%" + firstWord + "%").limit(200);
					if (!r1c.error && r1c.data) nRows = r1c.data;
				}
			} catch (e) {}
			for (const r of nRows) {
				if (r.is_active === false) continue;
				const nm = r.name || r.drug || "";
				if (!termOk(nm, r.code)) continue;
				const ck = canon(r.category, r.code);
				if (ck !== "other" && ck !== kind) continue;
				const pidOk = !!String(r.patient_id || "") && String(r.patient_id) === String(getRpcPatientId() || "");
				if ((tf.isNhis || tf.isHmo) && !pidOk && !hmoMatch(r.hmo_name)) continue;
				push(nm, r.code, r.category, r.price, tf.isNhis ? 10 : 0, (r.hmo_name || tf.hmo || "") + " tariff", r.hmo_name || tf.hmo || "");
			}
			if (out.length) return out.slice(0, 60);
			let pRows = [];
			try {
				const r2 = await supabase.from("hospital_nhis_price_list").select("code,service_name,category,nhis_price,private_price,hmo_name,payer_type,copay_percent,covered,is_nhis_covered").eq("hospital_id", hospitalId).ilike("service_name", "%" + firstWord + "%").limit(200);
				if (!r2.error && r2.data) pRows = r2.data;
				if (!pRows.length) {
					const r2b = await supabase.from("hospital_nhis_price_list").select("code,service_name,category,nhis_price,private_price,hmo_name,payer_type,copay_percent,covered,is_nhis_covered").ilike("service_name", "%" + firstWord + "%").limit(200);
					if (!r2b.error && r2b.data) pRows = r2b.data;
				}
			} catch (e) {}
			for (const r of pRows) {
				if (r.covered === false) continue;
				if (tf.isNhis && r.is_nhis_covered === false) continue;
				const nm = r.service_name || "";
				if (!termOk(nm, r.code)) continue;
				if (canon(r.category, r.code) !== kind) continue;
				const genericNhis = !String(r.hmo_name || "").trim() || normNhis(r.hmo_name) === "NHIS" || normNhis(r.payer_type) === "NHIS";
				if (tf.isNhis) {
					if (!genericNhis && !hmoMatch(r.hmo_name)) continue;
				} else if (tf.isHmo) {
					if (!hmoMatch(r.hmo_name)) continue;
				} else continue;
				const price = Number(r.nhis_price || 0) || Number(r.private_price || 0);
				push(nm, r.code, r.category, price, tf.isNhis ? r.copay_percent != null ? Number(r.copay_percent) : 10 : 0, (tf.isNhis ? "NHIS" : r.hmo_name || tf.hmo || "") + " tariff", r.hmo_name || tf.hmo || "");
			}
		} catch (e) {
			console.error("Direct tariff search failed", e);
		}
		return out.slice(0, 60);
	};
	const tariffSearch = async (kind, q) => {
		if (!selected || !hospitalId) return [];
		const tf = getTariff();
		const hmo = tf.hmo;
		const isPrivate = tf.isPrivate;
		const term = String(q || "").trim();
		const low = term.toLowerCase();
		const norm = (s) => String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
		try {
			const rpcRows = await searchViaPatientRpc(kind, term);
			if (rpcRows !== null) return rpcRows;
		} catch (e) {
			console.error("Patient RPC search failed, falling back to hmo_tariffs", e);
		}
		if (!isPrivate && hmo) {
			try {
				let rows = [];
				if (term) {
					const dn = await supabase.from("hmo_tariffs").select("id, hmo, code, name, category, price").eq("hospital_id", hospitalId).ilike("hmo", "%" + hmo + "%").ilike("name", "%" + term + "%").order("name").limit(60);
					if (!dn.error && dn.data && dn.data.length) rows = dn.data;
					if (!rows.length) {
						const dc = await supabase.from("hmo_tariffs").select("id, hmo, code, name, category, price").eq("hospital_id", hospitalId).ilike("hmo", "%" + hmo + "%").ilike("code", "%" + term + "%").order("name").limit(60);
						if (!dc.error && dc.data && dc.data.length) rows = dc.data;
					}
					if (!rows.length) {
						const dcat = await supabase.from("hmo_tariffs").select("id, hmo, code, name, category, price").eq("hospital_id", hospitalId).ilike("hmo", "%" + hmo + "%").ilike("category", "%" + term + "%").order("name").limit(60);
						if (!dcat.error && dcat.data && dcat.data.length) rows = dcat.data;
					}
					if (!rows.length) {
						const dAll = await supabase.from("hmo_tariffs").select("id, hmo, code, name, category, price").eq("hospital_id", hospitalId).ilike("hmo", "%" + hmo + "%").order("name").limit(2e3);
						const want = norm(hmo);
						rows = (dAll.data || []).filter((r) => {
							const rh = norm(r.hmo || "");
							return rh && (rh === want || rh.includes(want) || want.includes(rh));
						}).filter((r) => String(r.name || "").toLowerCase().includes(low) || String(r.code || "").toLowerCase().includes(low) || String(r.category || "").toLowerCase().includes(low));
					}
					if (!rows.length) {
						const dNoHosp = await supabase.from("hmo_tariffs").select("id, hospital_id, hmo, code, name, category, price").ilike("hmo", "%" + hmo + "%").ilike("name", "%" + term + "%").order("name").limit(60);
						if (!dNoHosp.error && dNoHosp.data && dNoHosp.data.length) rows = dNoHosp.data;
					}
				} else {
					const d1 = await supabase.from("hmo_tariffs").select("id, hmo, code, name, category, price").eq("hospital_id", hospitalId).ilike("hmo", "%" + hmo + "%").order("name").limit(2e3);
					if (!d1.error && d1.data && d1.data.length) rows = d1.data;
					if (!rows.length) {
						const d2 = await supabase.from("hmo_tariffs").select("id, hospital_id, hmo, code, name, category, price").order("name").limit(2e3);
						const want = norm(hmo);
						rows = (d2.data || []).filter((r) => {
							const rh = norm(r.hmo || "");
							return rh && (rh === want || rh.includes(want) || want.includes(rh));
						});
					}
				}
				if (rows.length) {
					let filtered = rows;
					const codePref = kind === "drug" ? ["DRUG"] : kind === "lab" ? ["DIAG", "LAB"] : kind === "scan" ? [
						"SCAN",
						"RADIO",
						"IMAG",
						"XRAY",
						"ULTRA"
					] : kind === "procedure" ? ["PROC", "SURG"] : [];
					if (codePref.length) {
						const byCode = rows.filter((r) => codePref.some((pr) => String(r.code || "").toUpperCase().startsWith(pr)));
						if (byCode.length) filtered = byCode;
					}
					return filtered.slice(0, 60).map((d) => ({
						name: d.name,
						code: d.code,
						category: d.category || "",
						price: Number(d.price || 0),
						percentage: 10,
						source: String(d.hmo || hmo) + " tariff",
						hmo: d.hmo || hmo
					}));
				}
			} catch (e) {
				console.error(e);
			}
			const direct = await searchTariffTablesDirect(kind, term, tf);
			if (direct.length) return direct;
			return [];
		}
		try {
			if (kind === "drug") {
				let q1 = supabase.from("hospital_drugs").select("name,code,strength,form,unit_price_kobo,stock_on_hand").eq("hospital_id", hospitalId).eq("is_active", true).order("name").limit(60);
				if (term) q1 = q1.ilike("name", "%" + term + "%");
				let list = ((await q1).data || []).map((d) => ({
					name: [d.name, d.strength].filter(Boolean).join(" "),
					code: d.code || String(d.name).substring(0, 6).toUpperCase(),
					price: Math.round((d.unit_price_kobo || 0) / 100),
					source: "Hospital tariff"
				}));
				if (!list.length) list = ((await supabase.from("hospital_catalog_items").select("custom_name,custom_code,price,master_medical_items(name,code)").eq("hospital_id", hospitalId).eq("is_active", true).limit(100)).data || []).map((d) => ({
					name: d.custom_name || (d.master_medical_items ? d.master_medical_items.name : "") || "",
					code: d.custom_code || (d.master_medical_items ? d.master_medical_items.code : "") || "",
					price: Number(d.price || 0),
					source: "Hospital tariff"
				})).filter((d) => d.name && (!low || d.name.toLowerCase().includes(low)));
				return list;
			} else {
				const catMap = {
					lab: "LAB",
					scan: "IMAGING",
					procedure: "PROCEDURE"
				};
				let out = [];
				out = ((await supabase.from("hospital_catalog_items").select("custom_name,custom_code,price,master_medical_items(name,code)").eq("hospital_id", hospitalId).eq("category", catMap[kind]).eq("is_active", true).limit(500)).data || []).map((d) => ({
					name: d.custom_name || (d.master_medical_items ? d.master_medical_items.name : "") || "",
					code: d.custom_code || (d.master_medical_items ? d.master_medical_items.code : "") || "",
					price: Number(d.price || 0),
					source: "Hospital tariff"
				})).filter((d) => d.name && (!low || d.name.toLowerCase().includes(low) || String(d.code).toLowerCase().includes(low)));
				if (!out.length) {
					const pl = await supabase.from("hospital_price_list").select("*").eq("hospital_id", hospitalId).eq("is_active", true).limit(1e3);
					const wantCat = kind === "lab" ? ["lab", "laboratory"] : kind === "scan" ? [
						"radio",
						"scan",
						"imaging",
						"x-ray",
						"ultrasound"
					] : ["procedure", "general"];
					out = (pl.data || []).filter((p) => wantCat.some((c) => String(p.category || "").toLowerCase().includes(c))).map((p) => ({
						name: p.name,
						code: p.code || "",
						price: Number(p.price_kobo ? p.price_kobo / 100 : p.price || 0),
						source: "Hospital price list"
					})).filter((d) => !low || d.name.toLowerCase().includes(low));
				}
				return out.sort((a, b) => a.name.localeCompare(b.name)).slice(0, 60);
			}
		} catch (e) {
			console.error(e);
			return [];
		}
	};
	const searchSeqRef = (0, import_react.useRef)({
		drug: 0,
		lab: 0,
		scan: 0,
		procedure: 0
	});
	const searchDrugs = async (q) => {
		setDrugSearch(q);
		const seq = ++searchSeqRef.current.drug;
		const res = await tariffSearch("drug", q);
		if (searchSeqRef.current.drug === seq) setDrugResults(res);
	};
	const searchLabs = async (q) => {
		setLabSearch(q);
		const seq = ++searchSeqRef.current.lab;
		const res = await tariffSearch("lab", q);
		if (searchSeqRef.current.lab === seq) setLabResults(res);
	};
	const searchScans = async (q) => {
		setScanSearch(q);
		const seq = ++searchSeqRef.current.scan;
		const res = await tariffSearch("scan", q);
		if (searchSeqRef.current.scan === seq) setScanResults(res);
	};
	const searchProcedures = async (q) => {
		setProcedureSearch(q);
		const seq = ++searchSeqRef.current.procedure;
		const res = await tariffSearch("procedure", q);
		if (searchSeqRef.current.procedure === seq) setProcedureResults(res);
	};
	const toggleServiceList = async (key, currentText, searchFn) => {
		if (openSearch === key) {
			setOpenSearch(null);
			return;
		}
		setOpenSearch(key);
		try {
			await searchFn(currentText || "");
		} catch (e) {}
	};
	const addPrescriptionRow = (drug) => {
		if (isRxAlreadySent(drug.name)) {
			toast.error(drug.name + " already sent - cannot send twice");
			return;
		}
		const _autoType = guessDrugType(drug.name, drug.category || drug.source || "");
		const tmp = {
			id: Math.random().toString(36).substring(2),
			drug_code: drug.code || String(drug.name).substring(0, 6).toUpperCase(),
			drug_description: drug.name,
			category: drug.category || "",
			price: drug.price,
			percentage: drug.percentage != null ? drug.percentage : 10,
			source: drug.source,
			hmo: drug.hmo || "",
			qty_once: "1",
			time_freq: "BD",
			freq_period: "Day",
			presc_period: "5",
			total_qty: "10",
			remarks: "",
			route: _autoType
		};
		tmp.total_qty = calcTotal(tmp);
		setPrescriptionRows([...prescriptionRows, tmp]);
		setDrugSearch("");
		setDrugResults([]);
		toast.success(drug.name + " added" + (isSyrup(drug.name, tmp.route) ? " - Syrup: Total Qty = 1" : ""));
	};
	const updateRow = (id, field, value) => {
		setPrescriptionRows((rows) => rows.map((r) => {
			if (r.id !== id) return r;
			const u = Object.assign({}, r, { [field]: value });
			if (field === "drug_description") {
				const g = guessDrugType(value, r.category || "");
				if (g) u.route = g;
			}
			if (field === "total_qty") return u;
			if ([
				"qty_once",
				"time_freq",
				"presc_period",
				"route",
				"drug_description"
			].includes(field)) u.total_qty = calcTotal(u);
			return u;
		}));
	};
	const toggleVoice = () => {
		if (listening) {
			try {
				voiceRef.current && voiceRef.current.stop();
			} catch (e) {}
			setListening(false);
			return;
		}
		const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
		if (!SR) {
			toast.error("Voice typing needs Chrome / Edge");
			return;
		}
		const rec = new SR();
		rec.continuous = true;
		rec.interimResults = false;
		rec.lang = "en-NG";
		rec.onstart = () => setListening(true);
		rec.onend = () => setListening(false);
		rec.onerror = () => setListening(false);
		rec.onresult = (e) => {
			let txt = "";
			for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) txt += e.results[i][0].transcript + " ";
			txt = txt.trim();
			if (!txt) return;
			applyVoiceText(txt);
		};
		voiceRef.current = rec;
		try {
			rec.start();
		} catch (e) {
			setListening(false);
		}
	};
	const runAiSuggest = async () => {
		if (!selected) return;
		setAiLoading(true);
		try {
			const c = String((chiefComplaint || selected.chief_complaint || "") + " " + symptoms.join(" ") + " " + historyText + " " + examText).toLowerCase();
			const temp = Number(vitalsForm.temp || (selected.vital ? selected.vital.temperature_c : 0) || 0);
			const sys = Number(String(vitalsForm.bp || "").split("/")[0] || (selected.vital ? selected.vital.systolic_bp : 0) || 0);
			const out = [];
			let drugQ = "";
			let plan = "";
			if (c.includes("fever") || c.includes("chills") || temp >= 37.5) {
				out.push({
					code: "B54",
					description: "Malaria",
					source: "ICD-10"
				});
				drugQ = "artemether";
				plan += "Consider MP test. ";
			}
			if (c.includes("cough") || c.includes("catarrh") || c.includes("sore throat")) {
				out.push({
					code: "J06.9",
					description: "Acute upper respiratory infection",
					source: "ICD-10"
				});
				if (!drugQ) drugQ = "paracetamol";
				plan += "Check chest. ";
			}
			if (c.includes("headache") || c.includes("dizziness")) {
				out.push({
					code: "R51",
					description: "Headache",
					source: "ICD-10"
				});
				plan += "Check BP + sugar. ";
			}
			if (c.includes("abdominal") || c.includes("stomach pain") || c.includes("diarrh") || c.includes("vomit")) {
				out.push({
					code: "A09",
					description: "Infectious gastroenteritis",
					source: "ICD-10"
				});
				if (!drugQ) drugQ = "ORS";
			}
			if (sys >= 140 || c.includes("hypertension") || c.includes("high bp")) {
				out.push({
					code: "I10",
					description: "Essential hypertension",
					source: "ICD-10"
				});
				if (!drugQ) drugQ = "amlodipine";
			}
			if (c.includes("diabetes") || c.includes("high sugar")) out.push({
				code: "E11",
				description: "Type 2 diabetes mellitus",
				source: "ICD-10"
			});
			if (!out.length) {
				toast.error("AI: add complaint first");
				return;
			}
			setDiagnoses((prev) => {
				const seen = new Set(prev.map((d) => d.code));
				return [...prev, ...out.filter((d) => !seen.has(d.code))];
			});
			if (drugQ) await searchDrugs(drugQ);
			if (plan) setPlanText((prev) => prev ? prev + "\nAI: " + plan : "AI: " + plan);
			toast.success("AI: " + out.map((d) => d.description).join(", "));
		} finally {
			setAiLoading(false);
		}
	};
	const runAiPrescription = async () => {
		if (!aiRxEnabled) {
			toast.error("Turn AI ON first");
			return;
		}
		if (!diagnoses.length && !chiefComplaint.trim() && !(selected && selected.chief_complaint)) {
			toast.error("Add diagnosis first");
			return;
		}
		setAiRxLoading(true);
		try {
			const res = getAiForDx(diagnoses.map((d) => (d.description || "") + " " + (d.code || "")).join(" ") + " " + (chiefComplaint || "") + " " + (selected ? selected.chief_complaint || "" : "") + " " + symptoms.join(" ") + " " + historyText);
			if (!res.meds.length) {
				toast.error("No AI suggestion");
				setAiSuggestions([]);
				return;
			}
			setAiSuggestions(res.meds);
			setAiWarning(res.warning);
			toast.success(res.meds.length + " AI suggestion(s)");
		} finally {
			setAiRxLoading(false);
		}
	};
	const addAiDrug = (s) => {
		if (prescriptionRows.find((r) => r.drug_description === s.drug)) {
			toast.error(s.drug + " already added");
			return;
		}
		if (isRxAlreadySent(s.drug)) {
			toast.error(s.drug + " already sent - cannot send twice");
			return;
		}
		const tmp = {
			id: Math.random().toString(36).slice(2),
			drug_code: String(s.drug).slice(0, 6).toUpperCase(),
			drug_description: s.drug,
			price: s.price || 0,
			percentage: 10,
			source: "AI",
			hmo: "",
			qty_once: s.dose,
			time_freq: s.freq,
			freq_period: "Day",
			presc_period: s.days,
			total_qty: s.total,
			remarks: "AI approved - " + s.reason,
			route: s.route || "oral"
		};
		if (isSyrup(tmp.drug_description, tmp.route)) tmp.total_qty = "1";
		setPrescriptionRows((p) => [...p, tmp]);
		toast.success(s.drug + " added");
	};
	const addAllAi = () => {
		let added = 0;
		setPrescriptionRows((prev) => {
			const ex = new Set(prev.map((r) => r.drug_description));
			const next = [...prev];
			aiSuggestions.forEach((s) => {
				if (!ex.has(s.drug) && !isRxAlreadySent(s.drug)) {
					const t = {
						id: Math.random().toString(36).slice(2),
						drug_code: String(s.drug).slice(0, 6).toUpperCase(),
						drug_description: s.drug,
						price: s.price || 0,
						percentage: 10,
						source: "AI",
						hmo: "",
						qty_once: s.dose,
						time_freq: s.freq,
						freq_period: "Day",
						presc_period: s.days,
						total_qty: s.total,
						remarks: "AI approved - " + s.reason,
						route: s.route || "oral"
					};
					if (isSyrup(t.drug_description, t.route)) t.total_qty = "1";
					next.push(t);
					added++;
				}
			});
			return next;
		});
		toast.success(added + " AI drug(s) added");
	};
	const checkStock = async () => {
		if (!prescriptionRows.length) return true;
		try {
			for (const row of prescriptionRows) {
				const dd = await supabase.from("hospital_pharmacy_stock").select("drug_name, quantity_available").ilike("drug_name", "%" + String(row.drug_description).split(" ")[0] + "%").limit(1);
				if (dd.data && dd.data[0] && Number(dd.data[0].quantity_available) < Number(row.total_qty)) {
					toast.error("NOT AVAILABLE: " + row.drug_description + " - Need " + row.total_qty + ", Available " + dd.data[0].quantity_available);
					return false;
				}
			}
			return true;
		} catch (e) {
			return true;
		}
	};
	const pushServiceOrder = async (name, details) => {
		const auth = await supabase.auth.getUser();
		const ins = await supabase.from("hospital_diagnostic_orders").insert({
			hospital_id: hospitalId,
			encounter_id: selected.id,
			order_kind: "service",
			tests: [name],
			test_name: name,
			status: "requested",
			ordered_by: auth.data && auth.data.user ? auth.data.user.id : null,
			payer_type: getTariff().isNhis ? "nhis" : getTariff().isPrivate ? "private" : "hmo",
			diagnosis: currentDiagText(),
			service_details: details
		}).select("*").single();
		if (ins.error) throw ins.error;
		if (ins.data) setSentDiagList((p) => [ins.data, ...p]);
		return ins.data;
	};
	const getGenericServiceInsert = (key, details) => {
		const base = {
			hospital_id: hospitalId,
			hospital_patient_id: selected && selected.patient ? selected.patient.id : null,
			encounter_id: selected ? selected.id : null,
			service_name: key,
			details,
			service_details: details,
			notes: details,
			status: "requested"
		};
		if (key === "Catheterization" || key === "Catheter") return {
			table: "hospital_catheterizations",
			payload: {
				...base,
				indication: details
			}
		};
		if (key === "Blood Transfusion") return {
			table: "hospital_blood_transfusions",
			payload: {
				...base,
				indication: details
			}
		};
		if (key === "Observation") return {
			table: "hospital_observations",
			payload: {
				...base,
				observation_type: "General Observation"
			}
		};
		if (key === "Isolation") return {
			table: "hospital_isolations",
			payload: {
				...base,
				reason: details,
				isolation_type: "Standard"
			}
		};
		if (key === "ECG") return {
			table: "hospital_ecg_orders",
			payload: {
				...base,
				indication: details
			}
		};
		if (key === "Physiotherapy") return {
			table: "hospital_physiotherapy_sessions",
			payload: {
				...base,
				session_type: "General"
			}
		};
		if (key === "Counselling") return {
			table: "hospital_counselling_sessions",
			payload: {
				...base,
				topic: details,
				counselling_type: "General"
			}
		};
		if (key === "Surgery Referral") return {
			table: "hospital_surgery_referrals",
			payload: {
				...base,
				surgery_type: details,
				reason: details
			}
		};
		if (key === "Dialysis") return {
			table: "hospital_dialysis_sessions",
			payload: {
				...base,
				session_type: "Haemodialysis"
			}
		};
		if (key === "Blood Sugar") return {
			table: "hospital_blood_sugar_tests",
			payload: {
				...base,
				test_type: "RBS",
				result_unit: "mg/dL"
			}
		};
		return {
			table: null,
			payload: null
		};
	};
	const saveGenericService = async (name, details, table, payload) => {
		if (!selected) return;
		setServiceSaving(true);
		try {
			if (table && payload) {
				const r = await supabase.from(table).insert(payload);
				if (r.error) throw r.error;
			}
			await pushServiceOrder(name, details);
			toast.success(name + " ordered - " + details);
			setServiceModal(null);
			setServiceNote("");
		} catch (e) {
			toast.error(e.message);
		} finally {
			setServiceSaving(false);
		}
	};
	const saveAdmission = async () => {
		if (!selected) return;
		setServiceSaving(true);
		try {
			const auth = await supabase.auth.getUser();
			const payload = {
				hospital_id: hospitalId,
				hospital_patient_id: selected.patient ? selected.patient.id : null,
				encounter_id: selected.id,
				admission_type: admType,
				ward_type: admType,
				bed_number: admBed || null,
				bed: admBed || null,
				oxygen_required: admOxygen,
				oxygen: admOxygen,
				reason: admReason || chiefComplaint || currentDiagText(),
				diagnosis: currentDiagText(),
				status: "admitted",
				admitted_at: (/* @__PURE__ */ new Date()).toISOString(),
				admitted_by: auth.data && auth.data.user ? auth.data.user.id : null,
				notes: "Admission: " + admType + " | Bed: " + (admBed || "To assign") + " | Oxygen: " + admOxygen + " | Reason: " + admReason
			};
			const r = await supabase.from("hospital_admissions").insert(payload);
			if (r.error) throw r.error;
			await supabase.from("hospital_encounters").update({
				stage: "admission",
				status: "admitted"
			}).eq("id", selected.id);
			toast.success("Patient admitted - " + admType);
			setServiceModal(null);
		} catch (e) {
			toast.error(e.message);
		} finally {
			setServiceSaving(false);
		}
	};
	const saveImmunization = async () => {
		if (!selected) return;
		setServiceSaving(true);
		try {
			const next = immNext || new Date(new Date(immDate).getTime() + 672 * 3600 * 1e3).toISOString().slice(0, 10);
			const payload = {
				hospital_id: hospitalId,
				hospital_patient_id: selected.patient ? selected.patient.id : null,
				encounter_id: selected.id,
				vaccine_name: immVaccine,
				vaccine: immVaccine,
				dose_number: immDose,
				dose: immDose,
				date_given: immDate,
				next_dose_date: next,
				next_due_date: next,
				batch_number: immBatch || null,
				site: immSite,
				status: "given",
				given_by: myStaffId,
				notes: serviceNote
			};
			const r = await supabase.from("hospital_immunizations").insert(payload).select("*").single();
			if (r.error) throw r.error;
			if (r.data) setImmList((p) => [r.data, ...p]);
			await pushServiceOrder("Immunization - " + immVaccine + " " + immDose, "Given " + immDate + " | Next: " + next + " | Batch " + immBatch + " | Site " + immSite);
			toast.success(immVaccine + " " + immDose + " saved - Next: " + next);
			setImmNext("");
			setImmBatch("");
		} catch (e) {
			toast.error(e.message);
		} finally {
			setServiceSaving(false);
		}
	};
	const calcAncEDD = (lmp) => {
		if (!lmp) return "";
		const d = new Date(lmp);
		if (isNaN(d.getTime())) return "";
		return new Date(d.getTime() + 280 * 24 * 3600 * 1e3).toISOString().slice(0, 10);
	};
	const calcAncGA = (lmp, visitDate) => {
		if (!lmp) return "";
		const l = new Date(lmp);
		const v = new Date(visitDate || ancDate || (/* @__PURE__ */ new Date()).toISOString().slice(0, 10));
		if (isNaN(l.getTime()) || isNaN(v.getTime())) return "";
		const days = Math.floor((v.getTime() - l.getTime()) / (24 * 3600 * 1e3));
		if (days < 0) return "";
		const w = Math.floor(days / 7);
		const d = days % 7;
		return w + " weeks " + d + " days";
	};
	const onAncLMPChange = (v) => {
		setAncLMP(v);
		if (v) {
			setAncEDD(calcAncEDD(v));
			const ga = calcAncGA(v, ancDate);
			if (ga) setAncGA(ga);
		} else setAncEDD("");
	};
	const saveAntenatal = async () => {
		if (!selected) return;
		setServiceSaving(true);
		try {
			const _ancBase = new Date(ancDate || (/* @__PURE__ */ new Date()).toISOString().slice(0, 10));
			const next = ancNext || (!isNaN(_ancBase.getTime()) ? new Date(_ancBase.getTime() + 672 * 3600 * 1e3).toISOString().slice(0, 10) : new Date(Date.now() + 672 * 3600 * 1e3).toISOString().slice(0, 10));
			const visitNo = (ancList && ancList.length ? ancList.length : 0) + 1;
			const full = {
				hospital_id: hospitalId,
				hospital_patient_id: selected.patient ? selected.patient.id : null,
				encounter_id: selected.id,
				visit_date: ancDate,
				visit_no: visitNo,
				gestational_age: ancGA,
				lmp: ancLMP || null,
				edd: ancEDD || null,
				gravida: ancGravida || null,
				para: ancPara || null,
				alive: ancAlive || null,
				abortions: ancAbortions || null,
				prev_complications: ancPrevComplications || null,
				previous_complications: ancPrevComplications || null,
				blood_group: ancBloodGroup && ancBloodGroup !== "Unknown" ? ancBloodGroup : null,
				hiv_status: ancHIV || null,
				syphilis: ancSyphilis || null,
				hep_b: ancHepB || null,
				hepatitis_b: ancHepB || null,
				complaints: ancComplaints || null,
				bp: ancBP,
				blood_pressure: ancBP,
				weight_kg: Number(ancWeight) || null,
				weight: ancWeight,
				height_cm: Number(ancHeight) || null,
				height: ancHeight,
				hb: ancHb,
				haemoglobin: ancHb,
				urine: ancUrine,
				fundal_height: ancFundalHeight || null,
				presentation: ancPresentation || null,
				fetal_heart_rate: ancFHR,
				fetal_heart: ancFHR,
				fetal_movement: ancFetalMovement || null,
				pallor: ancPallor || null,
				oedema: ancOedema || null,
				edema: ancOedema || null,
				tetanus: ancTetanus || null,
				iptp: ancIPTp || null,
				iron_folate: ancIronFolate || null,
				examination: ancExam || null,
				plan: ancPlan || null,
				next_visit_date: next,
				next_appointment: next,
				status: "completed",
				notes: serviceNote
			};
			let r = await supabase.from("hospital_antenatal_visits").insert(full).select("*").single();
			if (r.error && String(r.error.message || "").toLowerCase().includes("column")) {
				const basic = {
					hospital_id: hospitalId,
					hospital_patient_id: selected.patient ? selected.patient.id : null,
					encounter_id: selected.id,
					visit_date: ancDate,
					gestational_age: ancGA,
					bp: ancBP,
					blood_pressure: ancBP,
					weight_kg: Number(ancWeight) || null,
					weight: ancWeight,
					hb: ancHb,
					haemoglobin: ancHb,
					urine: ancUrine,
					fetal_heart_rate: ancFHR,
					fetal_heart: ancFHR,
					next_visit_date: next,
					next_appointment: next,
					status: "completed",
					notes: serviceNote
				};
				r = await supabase.from("hospital_antenatal_visits").insert(basic).select("*").single();
			}
			if (r.error) throw r.error;
			if (r.data) setAncList((p) => [r.data, ...p]);
			await pushServiceOrder("Antenatal Visit", "Visit " + visitNo + " | GA " + ancGA + " | LMP " + (ancLMP || "-") + " | EDD " + (ancEDD || "-") + " | BP " + ancBP + " | Wt " + ancWeight + " | Hb " + ancHb + " | FHR " + ancFHR + " | Fundal " + ancFundalHeight + " | Presentation " + ancPresentation + " | Tetanus " + ancTetanus + " | IPTp " + ancIPTp + " | Next " + next + " | Notes: " + serviceNote);
			toast.success("Antenatal visit " + visitNo + " saved - Next: " + next);
			setServiceNote("");
			setAncComplaints("");
			setAncFundalHeight("");
			setAncExam("");
			setAncPlan("");
		} catch (e) {
			toast.error(e.message);
		} finally {
			setServiceSaving(false);
		}
	};
	const openService = (key) => {
		if (key === "Vitals") {
			setServiceNote("");
			setServiceModal(null);
			setShowVitals(true);
			setTimeout(() => {
				const el = document.getElementById("doctor-vitals-box");
				if (el) el.scrollIntoView({
					behavior: "smooth",
					block: "start"
				});
			}, 50);
			return;
		}
		setServiceNote("");
		if (key === "Immunization") {
			const f = VACCINES.find((x) => x.n === immVaccine);
			setImmNext(new Date(Date.now() + (f && f.d || 28) * 24 * 3600 * 1e3).toISOString().slice(0, 10));
		}
		if (key === "Antenatal") {
			setAncNext(new Date(Date.now() + 672 * 3600 * 1e3).toISOString().slice(0, 10));
			setAncDate((/* @__PURE__ */ new Date()).toISOString().slice(0, 10));
			setAncBP(vitalsForm.bp || "");
			setAncWeight(vitalsForm.weight || "");
			setAncHeight(vitalsForm.height || "");
			const bg = selected && selected.patient && (selected.patient.blood_group || selected.patient.bloodGroup) || "";
			if (bg) setAncBloodGroup(bg);
			else if (!ancBloodGroup) setAncBloodGroup("Unknown");
			if (ancList && ancList.length) {
				const last = ancList[0];
				if (last) {
					if (last.lmp) setAncLMP(last.lmp);
					if (last.edd) setAncEDD(last.edd);
					if (last.gravida) setAncGravida(String(last.gravida));
					if (last.para) setAncPara(String(last.para));
					if (last.alive) setAncAlive(String(last.alive));
					if (last.abortions) setAncAbortions(String(last.abortions));
					if (last.blood_group) setAncBloodGroup(last.blood_group);
					if (last.prev_complications || last.previous_complications) setAncPrevComplications(last.prev_complications || last.previous_complications);
				}
			}
		}
		if (key === "Wound Dressing") setWoundNext(new Date(Date.now() + 72 * 3600 * 1e3).toISOString().slice(0, 10));
		setServiceModal(key);
	};
	const onVaccineChange = (v) => {
		setImmVaccine(v);
		const f = VACCINES.find((x) => x.n === v);
		if (f) setImmNext(new Date(new Date(immDate).getTime() + f.d * 24 * 3600 * 1e3).toISOString().slice(0, 10));
	};
	const sendPrescriptionsToPharmacy = async () => {
		if (!prescriptionRows.length) {
			toast.error("Add drugs first");
			return;
		}
		const toSend = prescriptionRows.filter((r) => !isRxAlreadySent(r.drug_description));
		if (!toSend.length) {
			toast.error("All these drugs already sent - cannot send twice");
			setPrescriptionRows([]);
			return;
		}
		setSavingRx(true);
		try {
			if (!await checkStock()) {
				setSavingRx(false);
				return;
			}
			const tariff = getTariff();
			const authData = await supabase.auth.getUser();
			const batch = "RX-" + Date.now().toString(36).toUpperCase();
			const payerType = tariff.isNhis ? "nhis" : tariff.isPrivate ? "private" : "hmo";
			const diag = currentDiagText();
			const bulk = toSend.map((r) => {
				const unitKobo = Math.round((Number(r.price) || 0) * 100);
				const qty = Number(r.total_qty) || 1;
				const copayPct = tariff.isNhis ? Number(r.percentage != null ? r.percentage : 10) : 0;
				const due = tariff.isNhis ? Math.round(unitKobo * qty * (copayPct / 100)) : tariff.isPrivate ? unitKobo * qty : 0;
				return {
					encounter_id: selected.id,
					hospital_id: hospitalId,
					hospital_patient_id: selected.patient ? selected.patient.id : null,
					prescribed_by: authData.data && authData.data.user ? authData.data.user.id : null,
					medication: r.drug_description,
					dosage: r.qty_once,
					frequency: r.time_freq + " / " + r.freq_period,
					duration: r.presc_period + " days",
					quantity: qty,
					route: r.route || "oral",
					instructions: r.remarks || null,
					batch_number: batch,
					unit_price_kobo: unitKobo,
					payer_type: payerType,
					copay_percent: copayPct,
					amount_due_kobo: due,
					amount_paid_kobo: 0,
					status: "pending_vetting",
					release_status: "awaiting_vetting",
					ai_suggested: aiRxEnabled,
					ai_diagnosis: diag,
					diagnosis: diag,
					diagnosis_name: diag
				};
			});
			const ins = await supabase.from("hospital_prescriptions").insert(bulk).select("*");
			if (ins.error) throw ins.error;
			if (ins.data && ins.data.length) setSentRxList((p) => [...ins.data, ...p]);
			await supabase.from("hospital_encounters").update({ stage: "pharmacy" }).eq("id", selected.id).eq("hospital_id", hospitalId);
			toast.success(toSend.length + " drugs sent to Pharmacy - saved as SENT");
			setRxSent(true);
			setPrescriptionRows([]);
			setDrugSearch("");
			setDrugResults([]);
		} catch (e) {
			toast.error(e.message);
		} finally {
			setSavingRx(false);
		}
	};
	const sendDiagnostics = async (kind, items) => {
		if (kind === "lab" && (!items || !items.length)) {
			alert("Select at least 1 test before sending to Lab");
			return false;
		}
		if (!selected || !items.length) return false;
		const seenNames = /* @__PURE__ */ new Set();
		const fresh = (items || []).filter((i) => {
			const k = String(i.name || "").trim().toLowerCase();
			if (!k || seenNames.has(k)) return false;
			seenNames.add(k);
			return true;
		}).filter((i) => !isDiagAlreadySent(i.name));
		if (!fresh.length) {
			toast.error("Already sent - cannot send twice");
			return false;
		}
		const authData = await supabase.auth.getUser();
		const tariff = getTariff();
		const totalKobo = Math.round(fresh.reduce((s, i) => s + (Number(i.price) || 0), 0) * 100);
		const ins = await supabase.from("hospital_diagnostic_orders").insert({
			hospital_id: hospitalId,
			encounter_id: selected.id,
			order_kind: kind,
			tests: fresh.map((i) => i.name),
			status: "requested",
			ordered_by: authData.data && authData.data.user ? authData.data.user.id : null,
			price_kobo: totalKobo,
			payer_type: tariff.isNhis ? "nhis" : tariff.isPrivate ? "private" : "hmo",
			release_status: tariff.isPrivate ? "awaiting_payment" : "awaiting_vetting",
			diagnosis: currentDiagText()
		}).select("*");
		if (ins.error) throw ins.error;
		if (ins.data) setSentDiagList((p) => [ins.data, ...p]);
		if (kind === "lab" && ins.data && ins.data.id) try {
			const orderId = ins.data.id;
			const rows = [];
			for (const it of fresh) {
				const nm = String(it.name || "").trim();
				if (!nm) continue;
				let catId = it.catalog_id || null;
				if (!catId) try {
					const cr = await supabase.from("lab_test_catalog").select("id").ilike("test_name", nm).maybeSingle();
					if (cr && !cr.error && cr.data) catId = cr.data.id;
				} catch {}
				if (!catId) try {
					const cr2 = await supabase.from("lab_test_catalog").select("id").ilike("name", nm).maybeSingle();
					if (cr2 && !cr2.error && cr2.data) catId = cr2.data.id;
				} catch {}
				if (catId) rows.push({
					lab_order_id: orderId,
					test_catalog_id: catId
				});
			}
			if (rows.length) {
				const li = await supabase.from("lab_order_items").insert(rows);
				if (li && li.error) console.error("lab_order_items insert failed", li.error);
			}
		} catch (e) {
			console.error("lab_order_items failed", e);
		}
		return true;
	};
	const sendLabsNow = async (kind) => {
		const items = kind === "lab" ? [...selectedTestsForLab(), ...procedures] : scans;
		if (kind === "lab" && !items.length) {
			alert("Select at least 1 test before sending to Lab");
			return;
		}
		if (!items.length) {
			toast.error("Add tests first");
			return;
		}
		const fresh = items.filter((i) => !isDiagAlreadySent(i.name));
		if (!fresh.length) {
			toast.error("Already sent - cannot send twice");
			if (kind === "lab") {
				setLabs([]);
				setProcedures([]);
				setSelectedLabCatalogIds([]);
			} else setScans([]);
			return;
		}
		setSendingDiag(kind);
		try {
			await sendDiagnostics(kind, fresh);
			await supabase.from("hospital_encounters").update({ stage: "diagnostics" }).eq("id", selected.id).eq("hospital_id", hospitalId);
			toast.success(fresh.length + " sent - saved as SENT");
			if (kind === "lab") {
				setLabs([]);
				setProcedures([]);
				setSelectedLabCatalogIds([]);
			} else setScans([]);
			setDiagSent(true);
		} catch (e) {
			toast.error(e.message);
		} finally {
			setSendingDiag(null);
		}
	};
	const sendProceduresNow = async () => {
		if (!procedures.length) {
			toast.error("Add procedure first");
			return;
		}
		const fresh = procedures.filter((i) => !isDiagAlreadySent(i.name));
		if (!fresh.length) {
			toast.error("Already sent - cannot send twice");
			setProcedures([]);
			return;
		}
		setSendingDiag("procedure");
		try {
			await sendDiagnostics("procedure", fresh);
			toast.success(fresh.length + " procedure(s) sent - saved as SENT");
			setProcedures([]);
			setDiagSent(true);
		} catch (e) {
			toast.error(e.message);
		} finally {
			setSendingDiag(null);
		}
	};
	const markResultReviewed = async (encId) => {
		if (!encId) return;
		try {
			const id = encId;
			const next = [.../* @__PURE__ */ new Set([...reviewedEncIds || [], id])];
			setReviewedEncIds(next);
			try {
				localStorage.setItem("doctor_reviewed_results", JSON.stringify(next));
			} catch (e) {}
			setResultsReady((prev) => (prev || []).filter((r) => r.encounter_id !== id));
			setResultsReadyItems((prev) => (prev || []).filter((r) => r.encounter_id !== id));
			setResultsReadyNames((prev) => {
				const keep = (resultsReadyItems || []).filter((r) => r.encounter_id !== id).map((r) => r.name);
				return keep.length ? keep : prev;
			});
			setReviewQueue((prev) => (prev || []).filter((q) => q.id !== id));
			try {
				await supabase.from("hospital_diagnostic_orders").update({ status: "reviewed" }).eq("encounter_id", id).eq("hospital_id", hospitalId);
			} catch (e) {}
			toast.success("Result reviewed - counts reduced");
			await load();
		} catch (e) {
			toast.error(e.message || "Failed to mark reviewed");
		}
	};
	const finishConsultation = async () => {
		if (!selected) return;
		const unsentRx = prescriptionRows.filter((r) => !isRxAlreadySent(r.drug_description));
		const unsentLabs = [...labs, ...procedures].filter((i) => !isDiagAlreadySent(i.name));
		const unsentScans = scans.filter((i) => !isDiagAlreadySent(i.name));
		const unsentCatalogLabs = selectedTestsForLab().filter((i) => !isDiagAlreadySent(i.name));
		if (unsentRx.length > 0 || unsentLabs.length > 0 || unsentScans.length > 0 || unsentCatalogLabs.length > 0) {
			toast.error("You have " + (unsentRx.length ? unsentRx.length + " unsent drug(s) " : "") + (unsentLabs.length || unsentCatalogLabs.length ? (unsentLabs.length || unsentCatalogLabs.length) + " unsent lab(s) " : "") + (unsentScans.length ? unsentScans.length + " unsent scan(s) " : "") + "- Press SEND button first or remove them. Finish will NOT auto-send orders.");
			return;
		}
		if (diagnoses.length === 0 && !note.trim() && !chiefComplaint.trim()) {
			toast.error("Add diagnosis or notes");
			return;
		}
		setSaving(true);
		try {
			const patient = selected.patient;
			const diagText = diagnoses.map((d) => d.code + " " + d.description).join(", ") + (addDiagText ? " | Add: " + addDiagText : "");
			setDiagTextForSave(diagText);
			const cleanNote = (note || "").trim();
			const cleanPlan = ((planText || "").trim() + (followupText ? (planText ? " | Follow-up: " : "Follow-up: ") + followupText : "")).trim();
			const authData = await supabase.auth.getUser();
			const noteRes = await supabase.from("hospital_clinical_notes").insert({
				encounter_id: selected.id,
				hospital_id: hospitalId,
				author_user_id: authData.data && authData.data.user ? authData.data.user.id : null,
				presenting_complaint: cleanChiefComplaint(chiefComplaint) || cleanChiefComplaint(selected.chief_complaint) || null,
				history: historyText || null,
				examination_findings: examText || null,
				assessment: cleanNote || null,
				diagnosis: diagText || null,
				plan: cleanPlan || null,
				diagnoses,
				finalized_at: (/* @__PURE__ */ new Date()).toISOString()
			});
			if (noteRes.error) throw noteRes.error;
			try {
				await supabase.from("hospital_prescriptions").update({
					diagnosis: diagText,
					diagnosis_name: diagText,
					ai_diagnosis: diagText
				}).eq("encounter_id", selected.id);
				await supabase.from("hospital_diagnostic_orders").update({ diagnosis: diagText }).eq("encounter_id", selected.id);
			} catch (e) {}
			if (diagnoses.length) {
				const age = calcAge(patient);
				const gender = patient && (patient.gender || patient.sex) || "unknown";
				const ex = await supabase.from("hospital_diagnoses").select("icd10_code,diagnosis_name").eq("encounter_id", selected.id);
				const existingKeys = new Set((ex.data || []).map((d) => (d.icd10_code || "") + "|" + (d.diagnosis_name || "")));
				const newRows = diagnoses.filter((d) => !existingKeys.has((d.code || "") + "|" + (d.description || ""))).map((d) => ({
					hospital_id: hospitalId,
					hospital_patient_id: patient ? patient.id : null,
					encounter_id: selected.id,
					diagnosis_name: d.description,
					description: d.description,
					icd10_code: d.code,
					category: d.description,
					severity: severity || "Moderate",
					notes: addDiagText || null,
					patient_age: age,
					patient_gender: String(gender).toLowerCase(),
					age_group: ageGroup(age),
					gender_group: genderGroup(gender),
					diagnosed_by: authData.data && authData.data.user ? authData.data.user.id : null,
					ai_assisted: false
				}));
				if (newRows.length) {
					const dxRes = await supabase.from("hospital_diagnoses").insert(newRows);
					if (dxRes.error) toast.error("Note saved but diagnosis stats failed: " + dxRes.error.message);
				}
			}
			const wasReview = view === "reviewDetail";
			const encIdForReview = selected.id;
			const upd = {
				stage: "completed",
				status: "completed",
				closed_at: (/* @__PURE__ */ new Date()).toISOString(),
				updated_at: (/* @__PURE__ */ new Date()).toISOString(),
				assigned_doctor_staff_id: myStaffId || selected.assigned_doctor_staff_id || null,
				diagnosis: diagText || null,
				diagnosis_code: diagnoses[0] && diagnoses[0].code || null,
				primary_diagnosis: diagnoses[0] && diagnoses[0].description || diagText || null
			};
			const encErr = await supabase.from("hospital_encounters").update(upd).eq("id", selected.id).eq("hospital_id", hospitalId);
			if (encErr.error) throw encErr.error;
			if (selected.is_online_booking && selected.booking_id) {
				await supabase.from("hospital_appointments").update({ status: "completed" }).eq("id", selected.booking_id).catch(() => {});
				await supabase.from("hospital_online_bookings").update({ status: "completed" }).eq("id", selected.booking_id).catch(() => {});
			}
			if (wasReview && encIdForReview) {
				const next = [.../* @__PURE__ */ new Set([...reviewedEncIds || [], encIdForReview])];
				setReviewedEncIds(next);
				try {
					localStorage.setItem("doctor_reviewed_results", JSON.stringify(next));
				} catch (e) {}
				try {
					await supabase.from("hospital_diagnostic_orders").update({ status: "reviewed" }).eq("encounter_id", encIdForReview).eq("hospital_id", hospitalId);
				} catch (e) {}
			}
			toast.success("Consultation completed - " + (patient ? patient.full_name : "Patient") + " moved to Patient Seen Today");
			setConsultationFinished(true);
			setSelected(null);
			setView("queue");
			setPrescriptionRows([]);
			setLabs([]);
			setScans([]);
			setProcedures([]);
			setSelectedLabCatalogIds([]);
			setDiagnoses([]);
			setNote("");
			setChiefComplaint("");
			setDuration("");
			setSymptoms([]);
			setHistoryText("");
			setExamText("");
			setAddDiagText("");
			setPlanText("");
			setFollowupText("");
			setRxSent(false);
			setDiagSent(false);
			setAiSuggestions([]);
			setPrevDiagnoses([]);
			setPrevOrders([]);
			setPrevNotes([]);
			setSentRxList([]);
			setSentDiagList([]);
			await load();
			await loadDiagStats();
		} catch (e) {
			console.error(e);
			toast.error(e.message || "Failed");
		} finally {
			setSaving(false);
		}
	};
	const wsLoad = (0, import_react.useCallback)(async () => {
		if (!hospitalId) return;
		try {
			try {
				const r = await supabase.from("hospital_online_doctors").select("*").eq("hospital_id", hospitalId).order("is_online", { ascending: false }).limit(60);
				if (!r.error) {
					const list = r.data || [];
					setWsDoctors(list);
					const me = list.find((d) => String(d.staff_id || "") === String(myStaffId || "")) || null;
					setWsMe(me);
					if (me && me.fee_kobo != null) setWsFee(String(Math.round(Number(me.fee_kobo) / 100)));
				}
			} catch (e) {}
			try {
				const r = await supabase.from("hospital_online_sessions").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(40);
				if (!r.error) setWsSessions(r.data || []);
			} catch (e) {}
			try {
				const r = await supabase.from("hospital_referrals").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(40);
				if (!r.error) setWsReferrals(r.data || []);
			} catch (e) {}
			try {
				const r = await supabase.from("hospital_doctor_tasks").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(60);
				if (!r.error) setWsTasks((r.data || []).filter((t) => !t.assigned_to || String(t.assigned_to) === String(myStaffId || "")));
			} catch (e) {}
			try {
				const r = await supabase.from("hospital_admissions").select("*").eq("hospital_id", hospitalId).eq("status", "admitted").order("admitted_at", { ascending: false }).limit(60);
				if (!r.error) setWsWard(r.data || []);
			} catch (e) {}
			setWsLoaded(true);
		} catch (e) {}
	}, [hospitalId, myStaffId]);
	(0, import_react.useEffect)(() => {
		if (hospitalId) wsLoad();
	}, [hospitalId, wsLoad]);
	(0, import_react.useEffect)(() => {
		if (!hospitalId) return;
		let ch = null;
		try {
			ch = supabase.channel("doctor-workstation-" + hospitalId).on("postgres_changes", {
				event: "*",
				schema: "public",
				table: "hospital_online_doctors",
				filter: "hospital_id=eq." + hospitalId
			}, () => {
				wsLoad();
			}).on("postgres_changes", {
				event: "*",
				schema: "public",
				table: "hospital_online_sessions",
				filter: "hospital_id=eq." + hospitalId
			}, () => {
				wsLoad();
			}).on("postgres_changes", {
				event: "*",
				schema: "public",
				table: "hospital_referrals",
				filter: "hospital_id=eq." + hospitalId
			}, () => {
				wsLoad();
			}).subscribe();
		} catch (e) {}
		return () => {
			try {
				if (ch) supabase.removeChannel(ch);
			} catch (e) {}
		};
	}, [hospitalId, wsLoad]);
	const wsMyName = () => {
		return (wsMe || myStaffProfile || {}).full_name || "Doctor";
	};
	const wsUpsertMe = async (patch) => {
		if (!hospitalId) return null;
		if (!myStaffId) {
			toast.error("Your staff profile is not linked - Admin must link you as doctor staff first");
			return null;
		}
		setWsBusy(true);
		try {
			const auth = await supabase.auth.getUser();
			const row = Object.assign({
				hospital_id: hospitalId,
				staff_id: myStaffId,
				user_id: auth.data && auth.data.user ? auth.data.user.id : null,
				full_name: wsMyName(),
				specialty: myStaffProfile && (myStaffProfile.specialization || myStaffProfile.department) || wsMe && wsMe.specialty || "General Practice",
				is_active: true,
				updated_at: (/* @__PURE__ */ new Date()).toISOString(),
				last_seen_at: (/* @__PURE__ */ new Date()).toISOString()
			}, patch || {});
			const r = await supabase.from("hospital_online_doctors").upsert(row, { onConflict: "hospital_id,staff_id" }).select("*").single();
			if (r.error) throw r.error;
			setWsMe(r.data);
			await wsLoad();
			return r.data;
		} catch (e) {
			toast.error(e.message || "Could not save online doctor profile - run the added SQL first");
			return null;
		} finally {
			setWsBusy(false);
		}
	};
	const wsToggleOnline = async () => {
		const next = !(wsMe && wsMe.is_online);
		if (await wsUpsertMe({ is_online: next })) toast.success(next ? "You are now ONLINE - patients can book and pay for you on the public page" : "You are now OFFLINE - patients cannot book you");
	};
	const wsSaveFee = async () => {
		const naira = Number(String(wsFee || "").replace(/[^0-9.]/g, ""));
		if (!naira || naira <= 0) {
			toast.error("Enter your consultation fee in Naira, e.g. 5000");
			return;
		}
		if (await wsUpsertMe({ fee_kobo: Math.round(naira * 100) })) toast.success("Online consultation fee saved - NGN " + naira.toLocaleString() + " - public page will charge this");
	};
	const wsSessionAction = async (s, action) => {
		setWsBusy(true);
		try {
			const patch = action === "join" ? {
				status: "in_progress",
				doctor_staff_id: myStaffId,
				started_at: (/* @__PURE__ */ new Date()).toISOString()
			} : action === "end" ? {
				status: "completed",
				ended_at: (/* @__PURE__ */ new Date()).toISOString()
			} : {
				status: "no_show",
				ended_at: (/* @__PURE__ */ new Date()).toISOString()
			};
			const r = await supabase.from("hospital_online_sessions").update(patch).eq("id", s.id);
			if (r.error) throw r.error;
			if (action === "join" && s.meeting_url) window.open(s.meeting_url, "_blank");
			toast.success(action === "join" ? "Session started" : action === "end" ? "Session completed" : "Marked no-show");
			await wsLoad();
		} catch (e) {
			toast.error(e.message || "Session update failed - run the added SQL first");
		} finally {
			setWsBusy(false);
		}
	};
	const wsSendReferral = async () => {
		if (!selected || !selected.patient) {
			toast.error("Open a patient first, then send the referral for that patient");
			return;
		}
		if (!String(wsRefReason || "").trim()) {
			toast.error("Type the reason for referral");
			return;
		}
		setWsBusy(true);
		try {
			const r = await supabase.from("hospital_referrals").insert({
				hospital_id: hospitalId,
				hospital_patient_id: selected.patient.id,
				encounter_id: selected.id || null,
				from_doctor_staff_id: myStaffId,
				from_doctor_name: wsMyName(),
				to_department: wsRefDept,
				urgency: wsRefUrgency,
				reason: String(wsRefReason).trim(),
				diagnosis: currentDiagText(),
				status: "pending"
			}).select("*").single();
			if (r.error) throw r.error;
			setWsReferrals((p) => [r.data, ...p]);
			setWsRefReason("");
			toast.success("Referral sent to " + wsRefDept + " - " + selected.patient.full_name);
		} catch (e) {
			toast.error(e.message || "Referral failed - run the added SQL first");
		} finally {
			setWsBusy(false);
		}
	};
	const wsReferralAction = async (rf, status) => {
		setWsBusy(true);
		try {
			const r = await supabase.from("hospital_referrals").update({
				status,
				updated_at: (/* @__PURE__ */ new Date()).toISOString()
			}).eq("id", rf.id);
			if (r.error) throw r.error;
			toast.success("Referral " + status);
			await wsLoad();
		} catch (e) {
			toast.error(e.message);
		} finally {
			setWsBusy(false);
		}
	};
	const wsAddTask = async () => {
		if (!String(wsTaskTitle || "").trim()) {
			toast.error("Type the task first");
			return;
		}
		setWsBusy(true);
		try {
			const r = await supabase.from("hospital_doctor_tasks").insert({
				hospital_id: hospitalId,
				assigned_to: myStaffId,
				created_by: myStaffId,
				title: String(wsTaskTitle).trim(),
				priority: wsTaskPriority,
				status: "open",
				hospital_patient_id: selected && selected.patient ? selected.patient.id : null
			}).select("*").single();
			if (r.error) throw r.error;
			setWsTasks((p) => [r.data, ...p]);
			setWsTaskTitle("");
			toast.success("Task added");
		} catch (e) {
			toast.error(e.message || "Task failed - run the added SQL first");
		} finally {
			setWsBusy(false);
		}
	};
	const wsToggleTask = async (t) => {
		const next = String(t.status || "open") === "done" ? "open" : "done";
		try {
			const r = await supabase.from("hospital_doctor_tasks").update({
				status: next,
				completed_at: next === "done" ? (/* @__PURE__ */ new Date()).toISOString() : null
			}).eq("id", t.id);
			if (r.error) throw r.error;
			setWsTasks((p) => p.map((x) => x.id === t.id ? Object.assign({}, x, { status: next }) : x));
		} catch (e) {
			toast.error(e.message);
		}
	};
	if (loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HospitalPortalShell, {
		ctx,
		title: "Doctor Work Station",
		allowed: ["hospital_admin", "doctor"],
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex min-h- items-center justify-center",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-6 w-6 animate-spin" })
		})
	});
	const filteredQueue = queue.filter((q) => String(q.patient && q.patient.full_name || "").toLowerCase().includes(search.toLowerCase()));
	const filteredReview = reviewQueue.filter((q) => String(q.patient && q.patient.full_name || "").toLowerCase().includes(search.toLowerCase()));
	const filteredOnline = onlineQueue.filter((o) => (onlineFilter === "all" || onlineFilter === "online_consult" && o.is_online_consult || onlineFilter === "hospital_visit" && o.is_hospital_visit) && String(o.patient && o.patient.full_name || "").toLowerCase().includes(search.toLowerCase()));
	const pat = selected ? selected.patient || {} : {};
	const patAge = calcAge(pat);
	const patHmo = pat.hmo_name || pat.hmo_label || pat.hmo_provider || pat.hmo_company || pat.hmo || (selected && selected.is_online_booking ? "Online Paid" : "Private");
	const patHmoInfo = getPatientHmoDisplay(pat);
	const patHmoId = patHmoInfo.id;
	const patHmoIdText = patHmoInfo.label + " ID: " + (patHmoId || "-");
	const patMRN = pat.mrn || pat.patient_code || pat.file_number || (pat.id ? String(pat.id).slice(0, 8) : "");
	const patPhone = pat.phone || pat.phone_number || pat.contact || "";
	const patGender = pat.gender || pat.sex || "";
	const patHeader = selected ? String(pat.full_name || "Patient") + " - " + patHmo : "";
	String(patGender || "").toLowerCase().startsWith("f");
	const openDiagnosisRecords = () => {
		const pid = statsTab === "patient" ? selected && selected.patient ? selected.patient.id : "" : "";
		window.location.href = "/hospital-diagnosis-records?scope=" + statsTab + "&filter=all" + (pid ? "&patient=" + pid : "");
	};
	Math.max(1, Math.ceil(diagTotal / DIAG_PAGE_SIZE));
	const readyLabCount = resultsReady.filter((r) => String(r.order_kind || "").toLowerCase() === "lab").length;
	const readyScanCount = resultsReady.filter((r) => {
		const k = String(r.order_kind || "").toLowerCase();
		return k === "scan" || k === "radiology" || k === "imaging";
	}).length;
	resultsReady.length - readyLabCount - readyScanCount;
	const SERVICES = [
		{
			key: "Vitals",
			label: "Vitals",
			desc: "Nursing vitals",
			icon: HeartPulse,
			bg: "bg-blue-50 border-blue-200 text-blue-700",
			iconBg: "bg-[#0056D2]"
		},
		{
			key: "Admission",
			label: "Admission",
			desc: "Admit to ward",
			icon: BedDouble,
			bg: "bg-red-50 border-red-200 text-red-700",
			iconBg: "bg-red-500"
		},
		{
			key: "Oxygen",
			label: "Oxygen",
			desc: "O2 therapy",
			icon: Wind,
			bg: "bg-sky-50 border-sky-200 text-sky-700",
			iconBg: "bg-sky-500"
		},
		{
			key: "IV Fluids",
			label: "IV Fluids",
			desc: "Drip / infusion",
			icon: Droplets,
			bg: "bg-blue-50 border-blue-200 text-blue-700",
			iconBg: "bg-blue-600"
		},
		{
			key: "Antenatal",
			label: "Antenatal",
			desc: "ANC visit",
			icon: Baby,
			bg: "bg-pink-50 border-pink-200 text-pink-700",
			iconBg: "bg-pink-500"
		},
		{
			key: "Immunization",
			label: "Immunization",
			desc: "Vaccines",
			icon: Syringe,
			bg: "bg-emerald-50 border-emerald-200 text-emerald-700",
			iconBg: "bg-emerald-500"
		},
		{
			key: "Nebulization",
			label: "Nebulization",
			desc: "Nebuliser",
			icon: Wind,
			bg: "bg-cyan-50 border-cyan-200 text-cyan-700",
			iconBg: "bg-cyan-500"
		},
		{
			key: "Wound Dressing",
			label: "Wound Dressing",
			desc: "Dressing",
			icon: Bandage,
			bg: "bg-amber-50 border-amber-200 text-amber-700",
			iconBg: "bg-amber-500"
		},
		{
			key: "Catheterization",
			label: "Catheter",
			desc: "Urinary catheter",
			icon: Droplets,
			bg: "bg-orange-50 border-orange-200 text-orange-700",
			iconBg: "bg-orange-500"
		},
		{
			key: "Blood Transfusion",
			label: "Blood Transfusion",
			desc: "Blood / pint",
			icon: Heart,
			bg: "bg-rose-50 border-rose-200 text-rose-700",
			iconBg: "bg-rose-600"
		},
		{
			key: "Observation",
			label: "Observation",
			desc: "Observe 4-24h",
			icon: Eye,
			bg: "bg-indigo-50 border-indigo-200 text-indigo-700",
			iconBg: "bg-indigo-500"
		},
		{
			key: "Isolation",
			label: "Isolation",
			desc: "Isolate patient",
			icon: ShieldCheck,
			bg: "bg-yellow-50 border-yellow-200 text-yellow-700",
			iconBg: "bg-yellow-500"
		},
		{
			key: "ECG",
			label: "ECG",
			desc: "Heart tracing",
			icon: Activity,
			bg: "bg-teal-50 border-teal-200 text-teal-700",
			iconBg: "bg-teal-500"
		},
		{
			key: "Physiotherapy",
			label: "Physiotherapy",
			desc: "Physio session",
			icon: Activity,
			bg: "bg-lime-50 border-lime-200 text-lime-700",
			iconBg: "bg-lime-500"
		},
		{
			key: "Counselling",
			label: "Counselling",
			desc: "Counsel patient",
			icon: Heart,
			bg: "bg-violet-50 border-violet-200 text-violet-700",
			iconBg: "bg-violet-500"
		},
		{
			key: "Surgery Referral",
			label: "Surgery Referral",
			desc: "Refer to theatre",
			icon: Activity,
			bg: "bg-slate-50 border-slate-200 text-slate-700",
			iconBg: "bg-slate-600"
		},
		{
			key: "Dialysis",
			label: "Dialysis",
			desc: "Dialysis session",
			icon: Activity,
			bg: "bg-fuchsia-50 border-fuchsia-200 text-fuchsia-700",
			iconBg: "bg-fuchsia-500"
		},
		{
			key: "Blood Sugar Check",
			label: "Blood Sugar",
			desc: "RBS / FBS",
			icon: Droplets,
			bg: "bg-green-50 border-green-200 text-green-700",
			iconBg: "bg-green-500"
		}
	];
	const vitalsBox = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		id: "doctor-vitals-box",
		className: "m-4 rounded-3xl border-2 border-violet-300 overflow-hidden",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-gradient-to-r from-violet-600 via-fuchsia-500 to-amber-400 p-3 flex justify-between gap-3 flex-wrap",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2 text-white",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeartPulse, { className: "w-6 h-6" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-black text-base",
					children: "PATIENT VITALS - FROM NURSING STATION ONLY"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text- font-bold opacity-90",
					children: [
						pat.full_name,
						" - ",
						patMRN,
						" - ",
						patHmo,
						" - ",
						vitalsFromNursing ? "Taken by Nurse - " + vitalsAt : "No vitals from Nursing yet - showing first consultation vitals if available"
					]
				})] })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					size: "sm",
					onClick: toggleVoice,
					className: (listening ? "bg-red-600 text-white" : "bg-white text-violet-700") + " font-black rounded-xl h-9 px-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mic, { className: "w-4 h-4 mr-1" }), listening ? "Listening... Stop" : "Voice Fill"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					size: "sm",
					onClick: runAiSuggest,
					disabled: aiLoading,
					className: "bg-slate-900 text-white font-black rounded-xl h-9 px-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-4 h-4 mr-1" }), "AI Assist"]
				})]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "p-4 bg-gradient-to-br from-violet-50 via-pink-50 to-amber-50",
			children: !vitalsFromNursing && !vitalsForm.bp && !vitalsForm.temp && !vitalsForm.pulse ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text- font-bold text-amber-700 bg-amber-100 rounded-xl p-3",
				children: "No vitals from Nursing Station yet. Doctor cannot type vitals - Nurse must take them."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-2 md:grid-cols-7 gap-3",
				children: [
					{
						k: "bp",
						label: "BP",
						c: "bg-red-50 border-red-300 text-red-700",
						dot: "bg-red-500"
					},
					{
						k: "temp",
						label: "Temp C",
						c: "bg-amber-50 border-amber-300 text-amber-700",
						dot: "bg-amber-500"
					},
					{
						k: "pulse",
						label: "Pulse",
						c: "bg-pink-50 border-pink-300 text-pink-700",
						dot: "bg-pink-500"
					},
					{
						k: "spo2",
						label: "SpO2 %",
						c: "bg-cyan-50 border-cyan-300 text-cyan-700",
						dot: "bg-cyan-500"
					},
					{
						k: "weight",
						label: "Weight kg",
						c: "bg-emerald-50 border-emerald-300 text-emerald-700",
						dot: "bg-emerald-500"
					},
					{
						k: "height",
						label: "Height cm",
						c: "bg-violet-50 border-violet-300 text-violet-700",
						dot: "bg-violet-500"
					},
					{
						k: "resp",
						label: "Resp Rate",
						c: "bg-teal-50 border-teal-300 text-teal-700",
						dot: "bg-teal-500"
					}
				].map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl border-2 p-3 shadow-sm " + f.c,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-2.5 h-2.5 rounded-full " + f.dot }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							className: "font-black text-",
							children: f.label
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						value: vitalsForm[f.k] || "",
						readOnly: true,
						disabled: true,
						className: "h-10 mt-1 bg-white font-black text-center rounded-xl text-base"
					})]
				}, f.k))
			})
		})]
	});
	const servicesGrid = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "p-4 pb-0",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "text- font-black flex items-center gap-2 mb-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-4 h-4 text-violet-600" }), " Other Services - Click any service"]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-9 gap-2",
			children: SERVICES.map((s) => {
				const Icon = s.icon;
				const isActive = s.key === "Vitals" ? showVitals : serviceModal === s.key;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => openService(s.key),
					className: "rounded-2xl border-2 " + s.bg + " p-3 text-left" + (isActive ? " ring-2 ring-[#0056D2] ring-offset-1" : ""),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-9 h-9 rounded-xl " + s.iconBg + " text-white grid place-items-center mb-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "w-5 h-5" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-black text-",
							children: s.label
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text- opacity-70 font-bold",
							children: s.desc
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text- font-black mt-1 flex items-center gap-0.5",
							children: [
								isActive ? "Selected" : "Open",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "w-3 h-3" })
							]
						})
					]
				}, s.key);
			})
		})]
	});
	const clinicalNotesBox = prevNotes.length === 0 ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "space-y-3",
		children: prevNotes.map((n, idx2) => {
			const packed = parsePackedNote(n.assessment || "");
			const isPacked = !!(n.assessment && String(n.assessment).includes("CC:") && String(n.assessment).includes(" | "));
			const d = n.finalized_at || n.created_at;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-2xl border-2 border-blue-100 bg-white overflow-hidden shadow-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-gradient-to-r from-blue-50 to-cyan-50 px-4 py-2.5 flex justify-between gap-2 flex-wrap",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "font-black text- text-blue-900 flex items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClipboardList, { className: "w-4 h-4 text-[#0056D2]" }),
							" Saved Clinic Note - ",
							d ? new Date(d).toLocaleString() : ""
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
						className: "bg-emerald-600 text-white text-",
						children: "FINALIZED"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-4 grid md:grid-cols-2 gap-3 text-",
					children: [
						n.presenting_complaint ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl bg-blue-50 p-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-black text- text-blue-800 uppercase",
								children: "Chief Complaint"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-slate-700",
								children: n.presenting_complaint
							})]
						}) : null,
						isPacked && packed["CC"] ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl bg-blue-50 p-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-black text- text-blue-800 uppercase",
								children: "Chief Complaint"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-slate-700",
								children: packed["CC"]
							})]
						}) : null,
						n.history ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl bg-slate-50 p-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-black text- uppercase",
								children: "History"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-slate-700 whitespace-pre-wrap",
								children: n.history
							})]
						}) : null,
						n.examination_findings ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl bg-amber-50 p-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-black text- uppercase",
								children: "Examination"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-slate-700 whitespace-pre-wrap",
								children: n.examination_findings
							})]
						}) : null,
						isPacked ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl bg-violet-50 p-3 md:col-span-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-black text- uppercase",
								children: "Assessment - Details"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-1 grid grid-cols-2 md:grid-cols-4 gap-2",
								children: [
									packed["DUR"] ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Duration:" }),
										" ",
										packed["DUR"]
									] }) : null,
									packed["ONSET"] ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Onset:" }),
										" ",
										packed["ONSET"]
									] }) : null,
									packed["SEV"] ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Severity:" }),
										" ",
										packed["SEV"]
									] }) : null,
									packed["SYMPT"] ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "col-span-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Symptoms:" }),
											" ",
											packed["SYMPT"]
										]
									}) : null,
									packed["NOTES"] ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "col-span-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Notes:" }),
											" ",
											packed["NOTES"]
										]
									}) : null,
									packed["FU"] ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "col-span-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Follow-up:" }),
											" ",
											packed["FU"]
										]
									}) : null
								]
							})]
						}) : n.assessment ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl bg-violet-50 p-3 md:col-span-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-black text- uppercase",
								children: "Assessment / Notes"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-slate-700 whitespace-pre-wrap",
								children: n.assessment
							})]
						}) : null,
						n.diagnosis ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl bg-emerald-50 p-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-black text- uppercase",
								children: "Diagnosis"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-slate-700",
								children: n.diagnosis
							})]
						}) : null,
						n.plan ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl bg-teal-50 p-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-black text- uppercase",
								children: "Plan"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-slate-700 whitespace-pre-wrap",
								children: n.plan
							})]
						}) : null,
						Array.isArray(n.diagnoses) && n.diagnoses.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl bg-white border p-3 md:col-span-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-black text- uppercase",
								children: "ICD Diagnoses"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-wrap gap-1.5 mt-1.5",
								children: n.diagnoses.map((d, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
									className: "bg-[#0056D2] text-white text-",
									children: [
										d.code || d.icd10_code,
										" ",
										d.description || d.diagnosis_name
									]
								}, i))
							})]
						}) : null
					]
				})]
			}, n.id || idx2);
		})
	});
	const seenTodayBox = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-3xl border-2 border-amber-300 bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 p-4 shadow-lg",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex justify-between items-center flex-wrap gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-black text-lg text-amber-800",
				children: "Patients Seen Today - Click any patient to see everything done today"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text- font-bold text-amber-700",
				children: [seenTodayList.length, " patient(s) seen today - Vitals - Diagnosis - Prescriptions - Labs - Scans - Procedures - Notes"]
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: () => {
						setSeenTodayExpanded(!seenTodayExpanded);
						if (!seenTodayExpanded) loadSeenTodayList();
					},
					className: "px-4 py-2 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-white font-black text- shadow",
					children: seenTodayExpanded ? "Hide List" : "Show List"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: loadSeenTodayList,
					className: "px-4 py-2 rounded-full bg-white border-2 border-amber-300 text-amber-700 font-black text-",
					children: "Refresh"
				})]
			})]
		}), seenTodayExpanded ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-3 space-y-2",
			children: seenTodayLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-bold text-amber-700",
				children: "Loading Seen Today..."
			}) : seenTodayList.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-white rounded-xl border-2 border-dashed border-amber-300 p-4 text-center",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-black text-amber-800",
					children: "No patient seen yet today"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text- text-slate-500",
					children: "Finish a consultation and it will appear here. Or tap Refresh."
				})]
			}) : seenTodayList.map((it, i) => {
				const colors = [
					"bg-blue-50 border-blue-300",
					"bg-emerald-50 border-emerald-300",
					"bg-violet-50 border-violet-300",
					"bg-pink-50 border-pink-300",
					"bg-cyan-50 border-cyan-300",
					"bg-amber-50 border-amber-300"
				];
				const c = colors[i % colors.length];
				const nm = it.patient ? it.patient.full_name : "Patient";
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => openSeenTodayDetail(it),
					className: "w-full text-left rounded-2xl border-2 p-3 flex justify-between items-center gap-3 hover:shadow-lg cursor-pointer " + c,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-3 items-center min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-11 w-11 shrink-0 rounded-xl bg-gradient-to-br from-amber-500 to-rose-500 text-white grid place-items-center font-black",
							children: String(nm || "P").charAt(0)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "font-black text- truncate",
									children: [
										nm,
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "font-bold text-slate-500",
											children: ["- MRN ", it.patient ? it.patient.mrn || it.patient.patient_code || "-" : "-"]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text- text-slate-600 truncate",
									children: [
										it.chief_complaint || "Consultation",
										" - ",
										it.created_at ? new Date(it.created_at).toLocaleTimeString([], {
											hour: "2-digit",
											minute: "2-digit"
										}) : "",
										" - ",
										String(it.status || "completed")
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text- text-slate-600 truncate",
									children: [
										"Phone: ",
										it.patient ? it.patient.phone || "-" : "-",
										" - Gender: ",
										it.patient ? it.patient.gender || "-" : "-",
										" - HMO: ",
										it.patient ? it.patient.hmo_name || it.patient.hmo_provider || "Private" : "Private",
										" - Click to see everything done"
									]
								})
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "shrink-0 bg-white px-3 py-1.5 rounded-full font-black text- text-violet-700 border-2 border-violet-200",
						children: "View All"
					})]
				}, it.id || i);
			})
		}) : null]
	});
	const searchPatientModal = showSearchPatient ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 bg-black/50 flex items-start justify-center p-4 overflow-auto",
		onClick: () => setShowSearchPatient(false),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-auto p-5 shadow-2xl mt-8",
			onClick: (e) => e.stopPropagation(),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex justify-between items-center mb-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-black text-lg bg-gradient-to-r from-emerald-600 to-cyan-600 bg-clip-text text-transparent",
						children: "Search Patient - Start Consultation"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => setShowSearchPatient(false),
						className: "px-3 py-1 rounded-full bg-slate-100 font-black",
						children: "Close"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text- font-bold text-slate-600 mb-2",
					children: "Type name, MRN, or phone. Pick a patient, then Start Consultation - it will create / open their encounter and open the consultation form."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						value: searchPatientQuery,
						onChange: (e) => searchPatients(e.target.value),
						placeholder: "Search patient name - e.g. Ada, John, MRN...",
						className: "pl-10 h-11 text-sm rounded-xl bg-emerald-50 border-emerald-300 border-2 font-bold",
						autoFocus: true
					})]
				}),
				searchPatientLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 font-bold text-emerald-700",
					children: "Searching..."
				}) : null,
				searchPatientQuery.trim().length >= 2 && !searchPatientLoading && searchPatientResults.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-3 p-3 bg-amber-50 border border-amber-200 rounded-xl font-bold text-amber-800",
					children: [
						"No patient found for \"",
						searchPatientQuery,
						"\". Check spelling or ask Reception to register them."
					]
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-3 space-y-2",
					children: searchPatientResults.map((p, i) => {
						const colors = [
							"bg-blue-50 border-blue-200",
							"bg-emerald-50 border-emerald-200",
							"bg-violet-50 border-violet-200",
							"bg-pink-50 border-pink-200",
							"bg-cyan-50 border-cyan-200"
						];
						const c = colors[i % colors.length];
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl border-2 p-3 flex justify-between items-center gap-3 " + c,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								onClick: () => openPatientProfileFromSearch(p),
								className: "cursor-pointer flex-1 min-w-0",
								title: "Click to open patient profile",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "font-black text-[#0056D2] underline decoration-dotted",
										children: [p.full_name, " - View Profile"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text- text-slate-600 font-bold",
										children: [
											"MRN ",
											p.mrn || p.patient_code || "-",
											" - ",
											p.phone || "No phone",
											" - ",
											p.gender || "",
											" - ",
											p.hmo_name || p.hmo_provider || "Private"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text- font-bold text-blue-700",
										children: "Tap name to open Patient Profile"
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "shrink-0 flex flex-col gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => openPatientProfileFromSearch(p),
									className: "px-4 py-2 rounded-full bg-[#0056D2] text-white font-black text- shadow cursor-pointer hover:bg-blue-700",
									children: "View Patient Profile"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => startConsultationWithPatient(p),
									className: "px-4 py-2 rounded-full bg-gradient-to-r from-emerald-500 to-cyan-500 text-white font-black text- shadow cursor-pointer",
									children: "Start Consultation"
								})]
							})]
						}, p.id);
					})
				})
			]
		})
	}) : null;
	const seenTodayDetailModal = seenTodayDetail ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 bg-black/50 flex items-start justify-center p-4 overflow-auto",
		onClick: () => setSeenTodayDetail(null),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-white rounded-3xl w-full max-w-3xl max-h-[90vh] overflow-auto p-5 shadow-2xl mt-6",
			onClick: (e) => e.stopPropagation(),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex justify-between items-start gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "font-black text-lg",
						children: [seenTodayDetail.patient ? seenTodayDetail.patient.full_name : "Patient", " - Everything Done Today"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text- text-slate-600 font-bold",
						children: [
							"MRN ",
							seenTodayDetail.patient ? seenTodayDetail.patient.mrn || seenTodayDetail.patient.patient_code || "-" : "-",
							" - Phone: ",
							seenTodayDetail.patient ? seenTodayDetail.patient.phone || "-" : "-",
							" - Gender: ",
							seenTodayDetail.patient ? seenTodayDetail.patient.gender || "-" : "-",
							" - HMO: ",
							seenTodayDetail.patient ? seenTodayDetail.patient.hmo_name || seenTodayDetail.patient.hmo_provider || "Private" : "Private"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text- text-slate-600 font-bold",
						children: [
							seenTodayDetail.encounter && seenTodayDetail.encounter.created_at ? new Date(seenTodayDetail.encounter.created_at).toLocaleString() : "",
							" - ",
							seenTodayDetail.encounter ? String(seenTodayDetail.encounter.status || "completed") : ""
						]
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: () => setSeenTodayDetail(null),
					className: "px-3 py-1 rounded-full bg-slate-100 font-black",
					children: "Close"
				})]
			}), seenTodayDetailLoading || seenTodayDetail.loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-4 font-bold text-violet-700",
				children: "Loading everything done today..."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border-2 border-red-200 bg-red-50 p-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-black text-red-700",
							children: "Vitals"
						}), seenTodayDetail.vitals ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "font-bold mt-1",
							children: [
								"BP ",
								seenTodayDetail.vitals.systolic_bp ? String(seenTodayDetail.vitals.systolic_bp) + "/" + String(seenTodayDetail.vitals.diastolic_bp || "") : seenTodayDetail.vitals.bp || seenTodayDetail.vitals.blood_pressure || "-",
								" - Temp ",
								seenTodayDetail.vitals.temperature_c != null ? seenTodayDetail.vitals.temperature_c : seenTodayDetail.vitals.temperature || "-",
								"C - Pulse ",
								seenTodayDetail.vitals.pulse_bpm != null ? seenTodayDetail.vitals.pulse_bpm : seenTodayDetail.vitals.pulse || "-",
								" - SpO2 ",
								seenTodayDetail.vitals.spo2 || "-",
								"% - Weight ",
								seenTodayDetail.vitals.weight_kg || seenTodayDetail.vitals.weight || "-",
								"kg - Height ",
								seenTodayDetail.vitals.height_cm || seenTodayDetail.vitals.height || "-",
								"cm"
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text- text-slate-500",
							children: "No vitals recorded for this encounter."
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border-2 border-blue-200 bg-blue-50 p-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-black text-blue-700",
							children: "Chief Complaint"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-bold mt-1",
							children: seenTodayDetail.encounter ? seenTodayDetail.encounter.chief_complaint || (seenTodayDetail.notes[0] ? seenTodayDetail.notes[0].presenting_complaint || "-" : "-") : "-"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border-2 border-violet-200 bg-violet-50 p-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-black text-violet-700",
							children: "Diagnosis (WHO ICD-11)"
						}), seenTodayDetail.diagnoses.length ? seenTodayDetail.diagnoses.map((d, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "font-bold mt-1",
							children: [
								"- ",
								d.icd10_code || d.code || "",
								" - ",
								d.diagnosis_name || d.description || d.title || ""
							]
						}, i)) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text- text-slate-500",
							children: seenTodayDetail.notes[0] ? seenTodayDetail.notes[0].diagnosis || "No diagnosis saved" : "No diagnosis saved"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border-2 border-amber-200 bg-amber-50 p-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-black text-amber-700",
							children: "History / Examination / Plan / Notes"
						}), seenTodayDetail.notes.length ? seenTodayDetail.notes.map((n, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-1 text- font-bold text-slate-700 whitespace-pre-wrap",
							children: [
								n.history ? "History: " + n.history + "\n" : "",
								n.examination_findings ? "Exam: " + n.examination_findings + "\n" : "",
								n.assessment ? "Notes: " + n.assessment + "\n" : "",
								n.plan ? "Plan: " + n.plan : ""
							]
						}, i)) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text- text-slate-500",
							children: "No clinical notes saved."
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border-2 border-pink-200 bg-pink-50 p-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-black text-pink-700",
							children: "Prescriptions"
						}), seenTodayDetail.prescriptions.length ? seenTodayDetail.prescriptions.map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "font-bold mt-1",
							children: [
								"- ",
								r.medication,
								" - ",
								r.dosage,
								" ",
								r.frequency,
								" - ",
								r.status || ""
							]
						}, i)) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text- text-slate-500",
							children: "No prescriptions."
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border-2 border-emerald-200 bg-emerald-50 p-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-black text-emerald-700",
							children: "Labs / Scans / Procedures"
						}), seenTodayDetail.orders.length ? seenTodayDetail.orders.map((o, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-2 rounded-xl border-2 border-slate-200 bg-white p-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "font-black",
								children: [
									o.order_kind,
									" - ",
									(o.tests || []).join(", ") || o.test_name || o.scan_type || "",
									" - ",
									o.status || ""
								]
							}), getPerTestResults(o).map((pt, pi) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-1.5 rounded-lg border p-2 " + (pt.ready ? "border-emerald-300 bg-emerald-50" : pt.state === "ON PROCESS" ? "border-amber-300 bg-amber-50" : "border-slate-200 bg-slate-50"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "font-bold",
									children: [
										pt.name,
										" - ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: pt.ready ? "text-emerald-700" : pt.state === "ON PROCESS" ? "text-amber-700" : "text-slate-600",
											children: pt.state
										})
									]
								}), pt.ready ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-1 space-y-0.5",
									children: (pt.lines || pt.text.split("\n")).map((ln, li) => {
										const ci = String(ln).indexOf(":");
										return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text- font-bold text-slate-800",
											children: ci > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [String(ln).slice(0, ci), ":"] }),
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-black",
													children: String(ln).slice(ci + 1).trim()
												})
											] }) : String(ln)
										}, li);
									})
								}) : null]
							}, pi))]
						}, i)) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text- text-slate-500",
							children: "No lab / scan / procedure orders."
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => {
								const it = seenTodayDetail.encounter;
								setSeenTodayDetail(null);
								handleOpenReview(it);
							},
							className: "px-4 py-2.5 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-black text- shadow",
							children: "Open Full Review"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setSeenTodayDetail(null),
							className: "px-4 py-2.5 rounded-full bg-slate-100 font-black text-",
							children: "Close"
						})]
					})
				]
			})]
		})
	}) : null;
	const wsAlerts = (() => {
		const out = [];
		if (resultsReady.length) out.push({
			id: "results",
			color: "bg-emerald-600",
			title: resultsReady.length + " result(s) ready",
			body: "Lab " + readyLabCount + " + Scans " + readyScanCount + " - open Review to see them",
			action: () => {
				setSelected(null);
				setView("review");
			}
		});
		if (pharmacyReview.length) out.push({
			id: "pharmacy",
			color: "bg-amber-500",
			title: pharmacyReview.length + " drug(s) sent back by Pharmacy",
			body: "Accept or cancel them in the Pharmacy Review box below",
			action: () => {
				setView("queue");
			}
		});
		if (onlineQueue.length) out.push({
			id: "online",
			color: "bg-green-600",
			title: onlineQueue.length + " online booking(s) waiting",
			body: analytics.onlineConsult + " virtual + " + analytics.onlineVisit + " hospital visit - all paid",
			action: () => {
				setView("queue");
				setTimeout(() => {
					const el = document.getElementById("online-card");
					if (el) el.scrollIntoView({ behavior: "smooth" });
				}, 100);
			}
		});
		if (reviewQueue.length) out.push({
			id: "review",
			color: "bg-violet-600",
			title: reviewQueue.length + " patient(s) waiting for review",
			body: "Results and follow-up reviews",
			action: () => {
				setSelected(null);
				setView("review");
			}
		});
		const openTasks = wsTasks.filter((t) => String(t.status || "open") !== "done");
		if (openTasks.length) out.push({
			id: "tasks",
			color: "bg-blue-600",
			title: openTasks.length + " open task(s)",
			body: openTasks.slice(0, 3).map((t) => t.title).join(" | "),
			action: () => setWsTab("tasks")
		});
		const pendRef = wsReferrals.filter((r) => String(r.status || "pending") === "pending");
		if (pendRef.length) out.push({
			id: "referrals",
			color: "bg-rose-600",
			title: pendRef.length + " pending referral(s)",
			body: pendRef.slice(0, 3).map((r) => r.to_department).join(" | "),
			action: () => setWsTab("referrals")
		});
		return out.filter((a) => !wsDismissed.includes(a.id));
	})();
	const wsTabBtn = (key, label, count) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		onClick: () => setWsTab(key),
		className: "px-3 py-1.5 rounded-full text-xs font-black " + (wsTab === key ? "bg-white text-[#0056D2] shadow" : "bg-white/20 text-white"),
		children: [label, count != null && count > 0 ? " (" + count + ")" : ""]
	}, key);
	const wsWorkstation = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-3xl border-2 border-blue-300 bg-white shadow-xl overflow-hidden",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-gradient-to-r from-[#0056D2] via-blue-600 to-cyan-500 p-4 text-white",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex justify-between gap-3 flex-wrap items-start",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs font-black uppercase tracking-wide text-blue-100 flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stethoscope, { className: "w-4 h-4" }), " Doctor Workstation - Big Hospital"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "text-xl font-black mt-1",
							children: [
								"Welcome, ",
								wsMyName(),
								" ",
								wsMe && wsMe.is_online ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "bg-emerald-500 text-white text-xs px-2 py-0.5 rounded-full align-middle",
									children: "ONLINE DOCTOR"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "bg-slate-500 text-white text-xs px-2 py-0.5 rounded-full align-middle",
									children: "OFFLINE"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-bold text-blue-100 mt-1",
							children: "Queue - Online Doctor - Ward Round - Referrals - Tasks - Alerts - everything in one place"
						})
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => {
								wsLoad();
								load();
							},
							className: "bg-white text-[#0056D2] font-black text-xs px-4 py-2 rounded-full shadow",
							children: "Refresh Workstation"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: wsToggleOnline,
							disabled: wsBusy,
							className: "font-black text-xs px-4 py-2 rounded-full shadow text-white disabled:opacity-50 " + (wsMe && wsMe.is_online ? "bg-red-600" : "bg-emerald-600"),
							children: wsBusy ? "Saving..." : wsMe && wsMe.is_online ? "Go Offline" : "Go Online"
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-1.5 flex-wrap mt-3",
					children: [
						wsTabBtn("overview", "Overview", null),
						wsTabBtn("online", "Online Doctor", wsDoctors.filter((d) => d.is_online).length),
						wsTabBtn("ward", "Ward Round", wsWard.length),
						wsTabBtn("referrals", "Referrals", wsReferrals.filter((r) => String(r.status || "pending") === "pending").length),
						wsTabBtn("tasks", "My Tasks", wsTasks.filter((t) => String(t.status || "open") !== "done").length),
						wsTabBtn("alerts", "Alerts", wsAlerts.length)
					]
				})]
			}),
			wsTab === "overview" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-4 space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 md:grid-cols-4 gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl border-2 border-blue-200 bg-blue-50 p-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-black text-blue-700 uppercase",
										children: "Live Queue"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-3xl font-black",
										children: analytics.queue
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-bold text-slate-500",
										children: "Walk-in waiting for you"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl border-2 border-emerald-200 bg-emerald-50 p-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-black text-emerald-700 uppercase",
										children: "Online Paid"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-3xl font-black",
										children: analytics.online
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs font-bold text-slate-500",
										children: [
											analytics.onlineConsult,
											" virtual - ",
											analytics.onlineVisit,
											" visit"
										]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl border-2 border-violet-200 bg-violet-50 p-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-black text-violet-700 uppercase",
										children: "Results Ready"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-3xl font-black",
										children: resultsReady.length
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs font-bold text-slate-500",
										children: [
											"Lab ",
											readyLabCount,
											" + Scans ",
											readyScanCount
										]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl border-2 border-amber-200 bg-amber-50 p-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-black text-amber-700 uppercase",
										children: "Seen Today"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-3xl font-black",
										children: analytics.todaySeen
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs font-bold text-slate-500",
										children: [analytics.diagnoses, " diagnoses today"]
									})
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setShowSearchPatient(true),
								className: "px-4 py-2 rounded-full bg-emerald-600 text-white text-xs font-black shadow",
								children: "Search Patient"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => {
									setSelected(null);
									setView("review");
								},
								className: "px-4 py-2 rounded-full bg-violet-600 text-white text-xs font-black shadow",
								children: [
									"Waiting for Review (",
									reviewQueue.length,
									")"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: openStaffChat,
								className: "px-4 py-2 rounded-full bg-fuchsia-600 text-white text-xs font-black shadow",
								children: "Staff Chat"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => {
									window.location.href = "/hospital-admissions";
								},
								className: "px-4 py-2 rounded-full bg-red-600 text-white text-xs font-black shadow",
								children: "Admissions / Ward"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => {
									window.location.href = "/hospital-doctor-seen-today";
								},
								className: "px-4 py-2 rounded-full bg-amber-600 text-white text-xs font-black shadow",
								children: "Patients Seen Today"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: openDiagnosisRecords,
								className: "px-4 py-2 rounded-full bg-[#0056D2] text-white text-xs font-black shadow",
								children: "Diagnosis Statistics"
							})
						]
					}),
					wsAlerts.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-2",
						children: wsAlerts.slice(0, 3).map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between gap-2 items-center rounded-2xl border-2 border-slate-200 p-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-2 items-center min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-3 h-3 rounded-full shrink-0 " + a.color }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-black text-sm truncate",
										children: a.title
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-bold text-slate-500 truncate",
										children: a.body
									})]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-1.5 shrink-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: a.action,
									className: "px-3 py-1.5 rounded-full bg-[#0056D2] text-white text-xs font-black",
									children: "Open"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => setWsDismissed((p) => [...p, a.id]),
									className: "px-3 py-1.5 rounded-full bg-slate-100 text-xs font-black",
									children: "Dismiss"
								})]
							})]
						}, a.id))
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-2xl p-3",
						children: "All clear - no alerts right now."
					})
				]
			}) : null,
			wsTab === "online" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-4 space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid md:grid-cols-2 gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl border-2 border-emerald-300 bg-emerald-50 p-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "font-black text-emerald-800 flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Globe, { className: "w-4 h-4" }), " My Online Doctor Profile"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-bold text-slate-600 mt-1",
									children: wsMe ? wsMe.full_name + " - " + (wsMe.specialty || "General Practice") + " - Fee: NGN " + Math.round(Number(wsMe.fee_kobo || 0) / 100).toLocaleString() : "No online profile yet - set your fee and tap Go Online. Patients will see you on the public page and pay before booking."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-2 mt-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											value: wsFee,
											onChange: (e) => setWsFee(e.target.value),
											placeholder: "Fee in Naira e.g. 5000",
											className: "h-10 bg-white font-black rounded-xl"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											onClick: wsSaveFee,
											disabled: wsBusy,
											className: "px-4 rounded-xl bg-emerald-600 text-white text-xs font-black disabled:opacity-50",
											children: "Save Fee"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											onClick: wsToggleOnline,
											disabled: wsBusy,
											className: "px-4 rounded-xl text-white text-xs font-black disabled:opacity-50 " + (wsMe && wsMe.is_online ? "bg-red-600" : "bg-[#0056D2]"),
											children: wsMe && wsMe.is_online ? "Go Offline" : "Go Online"
										})
									]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl border-2 border-blue-200 bg-blue-50 p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-black text-blue-800",
								children: "How Online Doctor works"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-bold text-slate-600 mt-1",
								children: "1. You go online and set fee. 2. Patient books you on the public page and pays. 3. Paid booking appears in Online / Virtual queue below. 4. You tap START VIRTUAL and consult here - drugs, labs and scans work the same."
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "font-black text-sm mb-2",
						children: [
							"Online Doctors in this Hospital (",
							wsDoctors.length,
							")"
						]
					}), wsDoctors.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-bold text-slate-500 bg-slate-50 border border-dashed rounded-2xl p-4",
						children: "No online doctor yet. Be the first - set fee and Go Online. If this stays empty after that, run the added SQL."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid sm:grid-cols-2 lg:grid-cols-3 gap-2",
						children: wsDoctors.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl border-2 border-slate-200 p-3 flex gap-3 items-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-11 w-11 rounded-full bg-gradient-to-br from-blue-600 to-cyan-500 text-white grid place-items-center font-black shrink-0",
								children: String(d.full_name || "D").charAt(0)
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "font-black text-sm truncate",
										children: [
											d.full_name,
											" ",
											String(d.staff_id || "") === String(myStaffId || "") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "bg-blue-100 text-blue-700 text-xs px-1.5 py-0.5 rounded-full",
												children: "YOU"
											}) : null
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs font-bold text-slate-500 truncate",
										children: [
											d.specialty || "General Practice",
											" - NGN ",
											Math.round(Number(d.fee_kobo || 0) / 100).toLocaleString()
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-black " + (d.is_online ? "text-emerald-600" : "text-slate-400"),
										children: d.is_online ? "ONLINE - bookable now" : "Offline"
									})
								]
							})]
						}, d.id))
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "font-black text-sm mb-2",
						children: [
							"Online Sessions (",
							wsSessions.length,
							")"
						]
					}), wsSessions.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-bold text-slate-500",
						children: "No session record yet - paid virtual bookings still appear in the Online / Virtual queue below."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-2",
						children: wsSessions.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl border-2 border-slate-200 p-3 flex justify-between gap-2 flex-wrap items-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "font-black text-sm",
								children: [
									s.patient_name || "Online Patient",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "bg-slate-100 text-xs px-2 py-0.5 rounded-full",
										children: String(s.status || "booked").toUpperCase()
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs font-bold text-slate-500",
								children: [
									s.patient_phone || "",
									" - ",
									s.scheduled_at ? new Date(s.scheduled_at).toLocaleString() : s.created_at ? new Date(s.created_at).toLocaleString() : "",
									" ",
									s.amount_paid_kobo ? "- Paid NGN " + Math.round(Number(s.amount_paid_kobo) / 100).toLocaleString() : ""
								]
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-1.5",
								children: [
									String(s.status || "booked") === "booked" || String(s.status || "") === "waiting" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => wsSessionAction(s, "join"),
										disabled: wsBusy,
										className: "px-3 py-1.5 rounded-full bg-emerald-600 text-white text-xs font-black disabled:opacity-50",
										children: "Join Session"
									}) : null,
									String(s.status || "") === "in_progress" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => wsSessionAction(s, "end"),
										disabled: wsBusy,
										className: "px-3 py-1.5 rounded-full bg-[#0056D2] text-white text-xs font-black disabled:opacity-50",
										children: "End Session"
									}) : null,
									String(s.status || "booked") === "booked" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => wsSessionAction(s, "no_show"),
										disabled: wsBusy,
										className: "px-3 py-1.5 rounded-full bg-slate-200 text-xs font-black disabled:opacity-50",
										children: "No-show"
									}) : null
								]
							})]
						}, s.id))
					})] })
				]
			}) : null,
			wsTab === "ward" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-4 space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex justify-between gap-2 flex-wrap",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "font-black text-sm",
						children: [
							"Ward Round - Admitted Patients (",
							wsWard.length,
							")"
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => {
							window.location.href = "/hospital-admissions";
						},
						className: "px-4 py-2 rounded-full bg-red-600 text-white text-xs font-black",
						children: "Open Admissions Page"
					})]
				}), wsWard.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-bold text-slate-500 bg-slate-50 border border-dashed rounded-2xl p-4",
					children: "No admitted patient right now, or admissions table is empty."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid sm:grid-cols-2 gap-2",
					children: wsWard.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border-2 border-red-200 bg-red-50 p-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-black text-sm",
								children: a.patient_name || a.full_name || "Admitted Patient"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs font-bold text-slate-600",
								children: [
									a.ward_type || a.admission_type || "Ward",
									" - Bed ",
									a.bed_number || a.bed || "To assign",
									" ",
									a.oxygen_required && a.oxygen_required !== "No" ? "- Oxygen: " + a.oxygen_required : ""
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-bold text-slate-600",
								children: a.diagnosis || a.reason || ""
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-bold text-slate-400",
								children: a.admitted_at ? "Admitted " + new Date(a.admitted_at).toLocaleString() : ""
							})
						]
					}, a.id))
				})]
			}) : null,
			wsTab === "referrals" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-4 space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl border-2 border-rose-200 bg-rose-50 p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "font-black text-rose-800",
							children: ["Send Referral ", selected && selected.patient ? "- " + selected.patient.full_name : "- open a patient first"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid md:grid-cols-3 gap-2 mt-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
									value: wsRefDept,
									onValueChange: setWsRefDept,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
										className: "h-10 bg-white font-bold",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: [
										"Internal Medicine",
										"Surgery",
										"Paediatrics",
										"Obstetrics and Gynaecology",
										"Emergency",
										"ICU",
										"Orthopaedics",
										"ENT",
										"Ophthalmology",
										"Dental",
										"Psychiatry",
										"Radiology",
										"Physiotherapy",
										"Dialysis"
									].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
										value: t,
										children: t
									}, t)) })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
									value: wsRefUrgency,
									onValueChange: setWsRefUrgency,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
										className: "h-10 bg-white font-bold",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: [
										"Routine",
										"Urgent",
										"Emergency"
									].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
										value: t,
										children: t
									}, t)) })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: wsSendReferral,
									disabled: wsBusy,
									className: "h-10 rounded-xl bg-rose-600 text-white text-xs font-black disabled:opacity-50",
									children: "Send Referral"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
							value: wsRefReason,
							onChange: (e) => setWsRefReason(e.target.value),
							placeholder: "Reason for referral - e.g. For surgical review, ?appendicitis",
							className: "mt-2 bg-white font-bold min-h-16 rounded-xl"
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "font-black text-sm mb-2",
					children: [
						"Referrals (",
						wsReferrals.length,
						")"
					]
				}), wsReferrals.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-bold text-slate-500",
					children: "No referral yet."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-2",
					children: wsReferrals.map((rf) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border-2 border-slate-200 p-3 flex justify-between gap-2 flex-wrap items-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "font-black text-sm",
									children: [
										"To ",
										rf.to_department,
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs px-2 py-0.5 rounded-full text-white " + (rf.urgency === "Emergency" ? "bg-red-600" : rf.urgency === "Urgent" ? "bg-amber-500" : "bg-slate-500"),
											children: rf.urgency || "Routine"
										}),
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "bg-slate-100 text-xs px-2 py-0.5 rounded-full",
											children: String(rf.status || "pending").toUpperCase()
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs font-bold text-slate-600 truncate",
									children: [
										rf.reason || "",
										" ",
										rf.diagnosis ? "- Dx: " + rf.diagnosis : ""
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs font-bold text-slate-400",
									children: [
										"From ",
										rf.from_doctor_name || "Doctor",
										" - ",
										rf.created_at ? new Date(rf.created_at).toLocaleString() : ""
									]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-1.5",
							children: [String(rf.status || "pending") === "pending" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => wsReferralAction(rf, "accepted"),
								disabled: wsBusy,
								className: "px-3 py-1.5 rounded-full bg-emerald-600 text-white text-xs font-black disabled:opacity-50",
								children: "Accept"
							}) : null, String(rf.status || "") === "accepted" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => wsReferralAction(rf, "completed"),
								disabled: wsBusy,
								className: "px-3 py-1.5 rounded-full bg-[#0056D2] text-white text-xs font-black disabled:opacity-50",
								children: "Complete"
							}) : null]
						})]
					}, rf.id))
				})] })]
			}) : null,
			wsTab === "tasks" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-4 space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2 flex-wrap",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							value: wsTaskTitle,
							onChange: (e) => setWsTaskTitle(e.target.value),
							onKeyDown: (e) => {
								if (e.key === "Enter") wsAddTask();
							},
							placeholder: "Add task - e.g. Review FBC result for Bed 4",
							className: "h-10 flex-1 min-w-52 bg-slate-50 font-bold rounded-xl"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
							value: wsTaskPriority,
							onValueChange: setWsTaskPriority,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
								className: "h-10 w-32 bg-white font-bold",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: [
								"Low",
								"Normal",
								"High",
								"Urgent"
							].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: t,
								children: t
							}, t)) })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: wsAddTask,
							disabled: wsBusy,
							className: "h-10 px-4 rounded-xl bg-[#0056D2] text-white text-xs font-black disabled:opacity-50",
							children: "Add Task"
						})
					]
				}), wsTasks.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-bold text-slate-500",
					children: "No task yet."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-2",
					children: wsTasks.map((t) => {
						const done = String(t.status || "open") === "done";
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl border-2 p-3 flex gap-3 items-center " + (done ? "border-emerald-200 bg-emerald-50" : "border-slate-200"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: done,
								onChange: () => wsToggleTask(t),
								className: "w-5 h-5 shrink-0"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-black text-sm " + (done ? "line-through text-slate-400" : ""),
									children: t.title
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs font-bold text-slate-500",
									children: [
										t.priority || "Normal",
										" - ",
										t.created_at ? new Date(t.created_at).toLocaleString() : "",
										" ",
										done ? "- Done" : ""
									]
								})]
							})]
						}, t.id);
					})
				})]
			}) : null,
			wsTab === "alerts" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "p-4 space-y-2",
				children: wsAlerts.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-2xl p-4",
					children: "All clear - no alerts right now."
				}) : wsAlerts.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex justify-between gap-2 items-center rounded-2xl border-2 border-slate-200 p-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2 items-center min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-3 h-3 rounded-full shrink-0 " + a.color }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-black text-sm",
								children: a.title
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-bold text-slate-500",
								children: a.body
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-1.5 shrink-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: a.action,
							className: "px-3 py-1.5 rounded-full bg-[#0056D2] text-white text-xs font-black",
							children: "Open"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setWsDismissed((p) => [...p, a.id]),
							className: "px-3 py-1.5 rounded-full bg-slate-100 text-xs font-black",
							children: "Dismiss"
						})]
					})]
				}, a.id))
			}) : null
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HospitalPortalShell, {
		ctx,
		title: "Doctor Dashboard",
		description: "Clinical consultations and patient care",
		allowed: [
			"hospital_admin",
			"hospital_it",
			"doctor",
			"hospital_doctor"
		],
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "min-h- bg-gradient-to-br from-blue-50 via-sky-50 to-cyan-50 p-2 sm:p-3 rounded-",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "bg-white/90 backdrop-blur rounded- shadow-xl border border-blue-100",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-4 lg:p-5 space-y-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-end gap-2 flex-wrap",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => setShowSearchPatient(true),
									className: "flex items-center gap-2 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 text-white font-black text- px-5 py-2.5 rounded-full shadow-lg shadow-emerald-300 hover:opacity-90",
									children: "Search Patient - Start Consultation"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => {
										setSeenTodayExpanded(!seenTodayExpanded);
										if (!seenTodayExpanded) loadSeenTodayList();
										window.scrollTo({
											top: 0,
											behavior: "smooth"
										});
									},
									className: "flex items-center gap-2 bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-white font-black text- px-5 py-2.5 rounded-full shadow-lg shadow-amber-300 hover:opacity-90",
									children: [
										"Patients Seen Today (",
										seenTodayList.length,
										") - Click to View"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: openStaffChat,
									className: "flex items-center gap-2 bg-gradient-to-r from-violet-600 to-fuchsia-500 text-white font-black text- px-5 py-2.5 rounded-full shadow-lg",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, { className: "w-4 h-4" }), " Staff Chat - Same Hospital Only"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: openDiagnosisRecords,
									className: "flex items-center gap-2 bg-[#0056D2] text-white font-black text- px-5 py-2.5 rounded-full shadow-lg",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartColumn, { className: "w-4 h-4" }), " Diagnosis Statistics and AI Health Predict"]
								})
							]
						}),
						view === "queue" && !selected ? wsWorkstation : null,
						view === "queue" && !selected ? seenTodayBox : null,
						pharmacyReview.length > 0 && view === "queue" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3 rounded-xl border-2 border-amber-400 bg-amber-50",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "font-black text-sm text-amber-900",
								children: [
									"Pharmacy Review - ",
									pharmacyReview.length,
									" drug(s) sent back"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-2 space-y-2",
								children: pharmacyReview.map((rx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-white rounded-lg border p-2 flex justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "font-bold",
												children: [
													rx.patient ? rx.patient.full_name : "Patient",
													" - ",
													rx.patient ? rx.patient.mrn || "" : ""
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: rx.medication }),
												" - ",
												rx.dosage,
												" ",
												rx.frequency,
												" x ",
												rx.quantity
											] }),
											rx.pharmacy_note ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-amber-700 italic text-",
												children: ["Pharmacy: ", rx.pharmacy_note]
											}) : null
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "sm",
											className: "h-9 px-3 text-xs font-black bg-blue-600 text-white",
											disabled: pharmacyBusy === rx.id,
											onClick: () => pharmacyAccept(rx),
											children: "Accept to Pharmacy"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "sm",
											variant: "destructive",
											className: "h-9 px-3 text-xs font-black",
											disabled: pharmacyBusy === rx.id,
											onClick: () => pharmacyCancel(rx),
											children: "Cancel"
										})]
									})]
								}, rx.id))
							})]
						}) : null,
						view === "queue" && !selected ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
							id: "online-card",
							className: "rounded- border-green-200 shadow-xl overflow-hidden",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
								className: "bg-green-50 border-b flex flex-row justify-between py-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
									className: "text-sm font-black flex items-center gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, { className: "w-4 h-4 text-green-600" }),
										" Online / Virtual - Paid (",
										filteredOnline.length,
										") ",
										onlineLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-3.5 h-3.5 animate-spin" }) : null
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-1.5 items-center",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex bg-white rounded-full border p-0.5 text- font-black",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												onClick: () => setOnlineFilter("all"),
												className: "px-2.5 py-1 rounded-full " + (onlineFilter === "all" ? "bg-[#0056D2] text-white" : "text-slate-600"),
												children: [
													"All (",
													onlineQueue.length,
													")"
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												onClick: () => setOnlineFilter("online_consult"),
												className: "px-2.5 py-1 rounded-full " + (onlineFilter === "online_consult" ? "bg-green-600 text-white" : "text-slate-600"),
												children: [
													"Virtual (",
													analytics.onlineConsult,
													")"
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												onClick: () => setOnlineFilter("hospital_visit"),
												className: "px-2.5 py-1 rounded-full " + (onlineFilter === "hospital_visit" ? "bg-blue-600 text-white" : "text-slate-600"),
												children: [
													"Visit (",
													analytics.onlineVisit,
													")"
												]
											})
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "relative",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											value: search,
											onChange: (e) => setSearch(e.target.value),
											placeholder: "Search online...",
											className: "h-8 w-36 rounded-full pl-8 text-xs"
										})]
									})]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
								className: "p-0 max-h- overflow-auto",
								children: filteredOnline.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-10 text-center",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, { className: "w-10 h-10 mx-auto text-green-300 mb-3" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm text-slate-500 font-bold",
											children: "No online booked consultation yet"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text- text-slate-400 mt-1",
											children: "Virtual = direct to doctor. Hospital Visit = nurse vitals first."
										})
									]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "divide-y",
									children: filteredOnline.map((item) => {
										const name = item.patient ? item.patient.full_name || "Online Patient" : "Online Patient";
										const isVisit = item.is_hospital_visit;
										const waitingVitals = isVisit && item.status === "waiting_vitals";
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "p-4 flex justify-between items-center",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex gap-3 items-center",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "h-11 w-11 rounded-xl grid place-items-center font-bold text-xs text-white " + (isVisit ? "bg-blue-600" : "bg-green-600"),
													children: String(name).charAt(0)
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "text-sm font-black flex gap-1.5 items-center",
														children: [
															name,
															isVisit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
																className: "bg-blue-600 text-white text-",
																children: "HOSPITAL VISIT - PAID"
															}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
																className: "bg-green-600 text-white text-",
																children: "ONLINE / VIRTUAL - PAID"
															}),
															waitingVitals ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
																className: "bg-amber-500 text-white text-",
																children: "AT NURSE"
															}) : null
														]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "text- text-slate-500",
														children: [
															cleanChiefComplaint(item.chief_complaint) || "Consult",
															" - Paid: ",
															Number(item.amount_paid || 0).toLocaleString(),
															" ",
															item.payment_ref ? "- Ref: " + String(item.payment_ref).slice(0, 12) : ""
														]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "text- text-slate-500",
														children: [
															item.waiting_stage,
															" - ",
															item.patient ? item.patient.phone || "" : ""
														]
													})
												] })]
											}), waitingVitals ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												size: "sm",
												disabled: true,
												className: "rounded-full bg-slate-200 text-slate-500 text-xs font-black h-9 px-4",
												children: "At Nurse"
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
												size: "sm",
												className: "rounded-full text-white text-xs font-black h-9 px-5 " + (isVisit ? "bg-blue-600" : "bg-green-600"),
												onClick: () => handleOpenOnlinePatient(item),
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, { className: "w-3.5 h-3.5 mr-1.5" }), isVisit ? "OPEN VISIT" : "START VIRTUAL"]
											})]
										}, item.id);
									})
								})
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
							id: "live-queue-card",
							className: "rounded- border-slate-200 shadow-xl",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
								className: "bg-slate-50 border-b flex flex-row justify-between py-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
									className: "text-sm font-black flex items-center gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-4 h-4 fill-blue-600" }),
										" Live Queue - Walk-in (",
										filteredQueue.length,
										")"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										value: search,
										onChange: (e) => setSearch(e.target.value),
										placeholder: "Search...",
										className: "h-8 w-40 rounded-full pl-8 text-xs"
									})]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
								className: "p-0 max-h- overflow-auto",
								children: filteredQueue.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-16 text-center",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stethoscope, { className: "w-10 h-10 mx-auto text-slate-300 mb-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-slate-500 font-bold",
										children: "No walk-in patients in queue"
									})]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "divide-y",
									children: filteredQueue.map((item) => {
										const name = item.patient ? item.patient.full_name || "Patient" : "Patient";
										const hmo = item.patient ? item.patient.hmo_name || "Private" : "Private";
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "p-4 flex justify-between items-center",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex gap-3 items-center",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "h-10 w-10 rounded-xl bg-[#00A69C] text-white grid place-items-center font-bold text-xs",
													children: String(name).charAt(0)
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-sm font-black",
													children: [
														name,
														" ",
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
															variant: "outline",
															className: "text-",
															children: [
																"WALK-IN - ",
																hmo,
																" - ",
																getPatientHmoDisplay(item.patient).label,
																" ID: ",
																getPatientHmoDisplay(item.patient).id || "-"
															]
														})
													]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text- text-slate-500",
													children: cleanChiefComplaint(item.chief_complaint) || "Consult"
												})] })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
												size: "sm",
												className: "rounded-full bg-[#00A69C] text-white text-xs font-black h-9 px-5",
												onClick: () => handleOpenPatient(item),
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "w-3.5 h-3.5 mr-1.5" }), " OPEN"]
											})]
										}, item.id);
									})
								})
							})]
						})] }) : null,
						view === "review" && !selected ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
							className: "rounded- border-amber-200 shadow-xl",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
								className: "bg-amber-50 border-b flex flex-row justify-between py-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
									className: "text-sm font-black flex items-center gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "w-4 h-4 text-amber-600" }),
										" Waiting for Review - Names Only (",
										filteredReview.length,
										") ",
										resultsReady.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "bg-green-600 text-white text- px-2 py-0.5 rounded-full",
											children: [
												resultsReady.length,
												" Result(s) Ready - Lab ",
												readyLabCount,
												" + Scans ",
												readyScanCount
											]
										}) : null
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "outline",
									className: "rounded-full h-8 text-xs",
									onClick: () => setView("queue"),
									children: "Back to Queue"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
								className: "p-0 max-h- overflow-auto",
								children: filteredReview.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-16 text-center",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClipboardList, { className: "w-10 h-10 mx-auto text-amber-300 mb-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-slate-600 font-bold",
										children: "No patients waiting for review"
									})]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "divide-y",
									children: filteredReview.map((item) => {
										const name = item.patient ? item.patient.full_name || "Patient" : "Patient";
										const mrn = item.patient ? item.patient.mrn || item.patient.patient_code || "" : "";
										const phone = item.patient ? item.patient.phone || item.patient.phone_number || "" : "";
										const gender = item.patient ? item.patient.gender || item.patient.sex || "" : "";
										const age = item.patient ? calcAge(item.patient) : null;
										const isReady = resultsReady.some((r) => r.encounter_id === item.id);
										const myRx = reviewRx.filter((r) => r.encounter_id === item.id);
										const myOrd = reviewOrders.filter((o) => o.encounter_id === item.id);
										const _ptc = perTestReadyCount(myOrd);
										const readyCount = _ptc.ready;
										const readyTotal = _ptc.total;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "p-4 flex justify-between items-center gap-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex gap-3 items-center min-w-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "h-11 w-11 rounded-xl bg-amber-500 text-white grid place-items-center font-bold text-xs shrink-0",
													children: String(name).charAt(0)
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "min-w-0",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
															className: "text-sm font-black truncate",
															children: [
																name,
																" ",
																isReady ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: "bg-green-600 text-white text- px-1.5 py-0.5 rounded-full",
																	children: "RESULT READY"
																}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: "bg-amber-100 text-amber-800 text- px-1.5 py-0.5 rounded-full",
																	children: "AWAITING RESULT"
																})
															]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
															className: "text- text-slate-500 truncate",
															children: [
																"MRN: ",
																mrn || "-",
																" - Age: ",
																age != null ? age : "-",
																" - Gender: ",
																gender || "-",
																" - Phone: ",
																phone || "-"
															]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
															className: "text- text-slate-500 truncate",
															children: [
																"Complaint: ",
																cleanChiefComplaint(item.chief_complaint) || "Review",
																" - ",
																item.created_at ? new Date(item.created_at).toLocaleDateString() : "",
																" - Orders: ",
																myOrd.length,
																" - Ready: ",
																readyCount,
																" / ",
																readyTotal,
																" tests - Prescriptions: ",
																myRx.length
															]
														})
													]
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
												size: "sm",
												className: "rounded-full bg-amber-600 text-white text-xs font-black h-9 px-5 shrink-0",
												onClick: () => handleOpenReview(item),
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "w-3.5 h-3.5 mr-1.5" }), " OPEN REVIEW"]
											})]
										}, item.id);
									})
								})
							})]
						}) : null,
						view === "reviewDetail" && selected ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
							className: "rounded- border-amber-300 shadow-2xl bg-white border-2 overflow-hidden",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
								className: "bg-amber-50 border-b py-3 flex flex-row justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-3 items-center",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "sm",
											variant: "outline",
											className: "rounded-full h-8 px-3 text-xs font-bold",
											onClick: () => {
												setSelected(null);
												setView("review");
												load();
											},
											children: "Back to Review List"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "h-14 w-14 rounded-2xl bg-amber-600 text-white grid place-items-center font-black text-lg",
											children: selected.patient ? String(selected.patient.full_name || "").charAt(0) : ""
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
												className: "text- font-black",
												children: [patHeader, " - REVIEW FULL PAGE"]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text- text-slate-600",
												children: [
													"MRN: ",
													patMRN,
													" - Age: ",
													patAge != null ? patAge : "-",
													" - Gender: ",
													patGender || "-",
													" - Phone: ",
													patPhone || "-",
													" - HMO: ",
													patHmo,
													" - ",
													patHmoIdText,
													" - Visit: ",
													String(selected.id || "").slice(0, 8)
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text- text-slate-600",
												children: [
													"Complaint: ",
													cleanChiefComplaint(chiefComplaint) || cleanChiefComplaint(selected.chief_complaint) || "General",
													" - Results Ready: ",
													resultsReady.filter((r) => r.encounter_id === selected.id).length,
													" (Lab + Scans)"
												]
											})
										] })
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-2 items-center",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "sm",
											variant: "outline",
											className: "rounded-full h-8 px-3 text-xs font-bold border-blue-300",
											onClick: () => openProfileFullPage("reviewDetail"),
											children: "View Patient Profile"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "sm",
											className: "rounded-full bg-emerald-600 text-white h-8 px-4 text-xs font-black",
											onClick: () => markResultReviewed(selected.id),
											children: "Mark Result Reviewed - Count Down"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "sm",
											className: "rounded-full bg-[#0056D2] text-white h-8 px-4 text-xs font-black",
											onClick: () => {
												setDrugSearch("");
												setDrugResults([]);
												setLabSearch("");
												setLabResults([]);
												setScanSearch("");
												setScanResults([]);
												setProcedureSearch("");
												setProcedureResults([]);
												setOpenSearch(null);
												setPrescriptionRows([]);
												setLabs([]);
												setScans([]);
												setProcedures([]);
												setSelectedLabCatalogIds([]);
												setView("consult");
												window.scrollTo({
													top: 0,
													behavior: "smooth"
												});
											},
											children: "Continue Consultation"
										})
									]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
								className: "p-0",
								children: [
									vitalsBox,
									servicesGrid,
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-4 space-y-4",
										children: [
											prevDiagnoses.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "bg-white rounded-xl border p-3",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text- font-black text-blue-800",
													children: "Diagnosis:"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "flex flex-wrap gap-1.5 mt-1.5",
													children: prevDiagnoses.map((d, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
														className: "bg-[#0056D2] text-white text-",
														children: [
															d.icd10_code,
															" ",
															d.diagnosis_name || d.description,
															" - ",
															new Date(d.created_at).toLocaleDateString()
														]
													}, i))
												})]
											}) : null,
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "bg-white rounded-xl border p-3 space-y-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text- font-black",
													children: "All Lab + Scan Results - Full Review:"
												}), prevOrders.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text- text-slate-500",
													children: "No orders yet for this visit."
												}) : prevOrders.map((o, i) => {
													const isReady = [
														"completed",
														"result_ready",
														"ready",
														"result_published",
														"published",
														"verified"
													].includes(String(o.status || "").toLowerCase()) || o.result_notes && String(o.result_notes).trim().length > 0;
													return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "rounded-lg border p-2.5 text- " + (isReady ? "border-green-300 bg-green-50" : "bg-slate-50"),
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "flex justify-between gap-2",
																children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
																	className: "font-bold",
																	children: [
																		(o.tests || []).join(", ") || o.test_name || o.scan_type || o.order_kind,
																		" ",
																		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																			className: "font-normal text-slate-500",
																			children: [
																				"- ",
																				o.order_kind,
																				" - ",
																				o.status
																			]
																		})
																	]
																}), isReady ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: "bg-green-600 text-white text- px-2 py-0.5 rounded-full shrink-0",
																	children: "RESULT READY"
																}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: "bg-amber-100 text-amber-800 text- px-2 py-0.5 rounded-full shrink-0",
																	children: "Awaiting Result"
																})]
															}),
															getPerTestResults(o).map((pt, pi) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "mt-2 rounded-xl border-2 p-2.5 " + (pt.ready ? "border-emerald-300 bg-emerald-50" : pt.state === "ON PROCESS" ? "border-amber-300 bg-amber-50" : "border-slate-200 bg-white"),
																children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																	className: "flex justify-between gap-2 flex-wrap",
																	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																		className: "font-black",
																		children: pt.name
																	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																		className: "px-2 py-0.5 rounded-full text- font-black " + (pt.ready ? "bg-emerald-600 text-white" : pt.state === "ON PROCESS" ? "bg-amber-500 text-white" : "bg-slate-200 text-slate-700"),
																		children: pt.state
																	})]
																}), pt.ready ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																	className: "mt-1 space-y-0.5",
																	children: (pt.lines || pt.text.split("\n")).map((ln, li) => {
																		const ci = String(ln).indexOf(":");
																		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																			className: "text- font-bold text-slate-800",
																			children: ci > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
																				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [String(ln).slice(0, ci), ":"] }),
																				" ",
																				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																					className: "font-black",
																					children: String(ln).slice(ci + 1).trim()
																				})
																			] }) : String(ln)
																		}, li);
																	})
																}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																	className: "text- text-slate-500 mt-1",
																	children: pt.state === "ON PROCESS" ? "On process - lab is working on this test. Any test already sent shows READY WITH RESULT above." : "Not ready - lab has not sent this test yet."
																})]
															}, pi)),
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "flex gap-2 mt-1",
																children: [o.image_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
																	href: o.image_url,
																	target: "_blank",
																	rel: "noreferrer",
																	className: "text- text-blue-600 font-bold underline",
																	children: "View Scan Image"
																}) : null, o.result_image_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
																	href: o.result_image_url,
																	target: "_blank",
																	rel: "noreferrer",
																	className: "text- text-blue-600 font-bold underline",
																	children: "View Result File"
																}) : null]
															})
														]
													}, o.id || i);
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "bg-white rounded-xl border p-3",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text- font-black",
													children: [
														"Prescriptions (",
														sentRxList.length,
														")"
													]
												}), sentRxList.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text- text-slate-400",
													children: "No drug yet."
												}) : sentRxList.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex justify-between text- border-b py-1.5",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: r.medication }),
														" - ",
														r.dosage,
														" ",
														r.frequency,
														" x ",
														r.quantity
													] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
														className: "bg-emerald-600 text-white text-",
														children: String(r.status || "SENT").toUpperCase()
													})]
												}, r.id))]
											}),
											clinicalNotesBox,
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex flex-wrap gap-2 justify-end",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													className: "rounded-full bg-white border-2 border-[#0056D2] text-[#0056D2] h-11 px-6 text-sm font-black",
													onClick: () => {
														setDrugSearch("");
														setDrugResults([]);
														setLabSearch("");
														setLabResults([]);
														setScanSearch("");
														setScanResults([]);
														setProcedureSearch("");
														setProcedureResults([]);
														setOpenSearch(null);
														setPrescriptionRows([]);
														setLabs([]);
														setScans([]);
														setProcedures([]);
														setSelectedLabCatalogIds([]);
														setView("consult");
														window.scrollTo({
															top: 0,
															behavior: "smooth"
														});
													},
													children: "Continue Consultation"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													onClick: finishConsultation,
													disabled: saving,
													className: "rounded-full h-11 px-6 bg-gradient-to-r from-violet-600 via-fuchsia-500 to-amber-500 text-white font-black text-sm shadow-lg shadow-fuchsia-300 hover:from-blue-700 hover:via-blue-700 hover:to-cyan-600 disabled:opacity-50 cursor-pointer w-full md:w-auto flex items-center justify-center",
													children: "Finish Consultation"
												})]
											})
										]
									})
								]
							})]
						}) : null,
						view === "staffChat" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
							className: "rounded- border-violet-200 shadow-2xl bg-white overflow-hidden",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
								className: "bg-gradient-to-r from-violet-600 via-fuchsia-500 to-violet-600 text-white py-4 flex flex-row justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-3 items-center",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "sm",
										variant: "outline",
										className: "rounded-full h-8 px-3 text-xs font-bold bg-white text-violet-700",
										onClick: () => {
											setView("queue");
										},
										children: "Back to Queue"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
										className: "text- font-black flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessagesSquare, { className: "w-5 h-5" }), " Staff Chat - Same Hospital Only"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text- text-violet-100",
										children: "Only staff created by Admin for THIS hospital can be seen here. Other hospital staff are NOT visible."
									})] })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
									className: "bg-white text-violet-700 text-",
									children: [staffList.length, " Staff"]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
								className: "p-0",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid md:grid-cols-[300px_1fr] min-h-",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "border-r bg-slate-50 p-3 space-y-3",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "relative",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
													value: staffSearch,
													onChange: (e) => setStaffSearch(e.target.value),
													placeholder: "Search staff by name / role...",
													className: "pl-9 h-10 rounded-xl bg-white"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "rounded-xl bg-white border p-3 flex gap-3 items-center",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "h-10 w-10 rounded-full bg-[#0056D2] text-white grid place-items-center font-black",
													children: myStaffProfile && myStaffProfile.full_name ? String(myStaffProfile.full_name).charAt(0) : "M"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "font-black text-",
													children: [
														myStaffProfile && myStaffProfile.full_name || "Me",
														" ",
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
															className: "bg-emerald-600 text-white text-",
															children: "YOU"
														})
													]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text- text-slate-500",
													children: [
														myStaffProfile && (myStaffProfile.role || "Staff"),
														" - ",
														myStaffProfile && (myStaffProfile.department || "")
													]
												})] })]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text- font-black uppercase text-slate-500",
												children: "Hospital Staff - Tap a profile to chat"
											}),
											staffLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-xs text-slate-500 flex items-center gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-4 h-4 animate-spin" }), " Loading staff..."]
											}) : staffList.filter((s) => String(s.full_name || "").toLowerCase().includes(staffSearch.toLowerCase()) || String(s.role || "").toLowerCase().includes(staffSearch.toLowerCase()) || String(s.department || "").toLowerCase().includes(staffSearch.toLowerCase())).length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-slate-500",
												children: "No staff found for this hospital. Admin must create staff in Hospital Admin."
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "space-y-2 max-h- overflow-auto",
												children: staffList.filter((s) => String(s.full_name || "").toLowerCase().includes(staffSearch.toLowerCase()) || String(s.role || "").toLowerCase().includes(staffSearch.toLowerCase()) || String(s.department || "").toLowerCase().includes(staffSearch.toLowerCase())).map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													onClick: () => {
														setSelectedStaff(s);
														loadChatMessages(s);
													},
													className: "w-full text-left rounded-2xl border-2 p-3 flex gap-3 items-center bg-white " + (selectedStaff && selectedStaff.id === s.id ? "border-violet-500 shadow-md" : "border-slate-100"),
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
															className: "h-11 w-11 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white grid place-items-center font-black text-sm shrink-0",
															children: String(s.full_name || "S").charAt(0)
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "min-w-0",
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																	className: "font-black text- truncate",
																	children: s.full_name || "Staff"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
																	className: "text- text-slate-500 truncate",
																	children: [
																		s.role || "Staff",
																		" - ",
																		s.department || ""
																	]
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																	className: "text- text-slate-400 truncate",
																	children: s.specialization || ""
																})
															]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "w-4 h-4 ml-auto text-slate-300" })
													]
												}, s.id))
											})
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex flex-col bg-white",
										children: !selectedStaff ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "flex-1 grid place-items-center p-8 text-center",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessagesSquare, { className: "w-12 h-12 mx-auto text-violet-200 mb-3" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "font-black text-slate-600",
													children: "Select a staff profile to chat"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text- text-slate-400 mt-1",
													children: "Only staff from THIS hospital are listed. Click any profile on the left to open chat."
												})
											] })
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "p-4 border-b bg-violet-50 flex justify-between gap-3 flex-wrap",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex gap-3 items-center",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "h-12 w-12 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white grid place-items-center font-black",
														children: String(selectedStaff.full_name || "S").charAt(0)
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
															className: "font-black text-",
															children: selectedStaff.full_name
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
															className: "text- text-slate-600",
															children: [
																selectedStaff.role || "Staff",
																" - ",
																selectedStaff.department || "",
																" ",
																selectedStaff.specialization ? " - " + selectedStaff.specialization : ""
															]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
															className: "text- text-emerald-600 font-bold",
															children: "Same Hospital - Staff Profile"
														})
													] })]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
													size: "sm",
													variant: "outline",
													className: "rounded-full h-8 text-xs",
													onClick: () => setSelectedStaff(null),
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-3.5 h-3.5 mr-1" }), " Back to List"]
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "flex-1 p-4 space-y-2 overflow-auto max-h- bg-slate-50",
												children: chatLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-xs text-slate-500 flex items-center gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-4 h-4 animate-spin" }), " Loading messages..."]
												}) : chatMessages.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-center text- text-slate-400 py-8",
													children: [
														"No messages yet - say hello to ",
														selectedStaff.full_name,
														"."
													]
												}) : chatMessages.map((m, i) => {
													const isMe = String(m.sender_id) === String(myStaffId);
													return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "flex " + (isMe ? "justify-end" : "justify-start"),
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "max-w-[75%] rounded-2xl px-3 py-2 text- " + (isMe ? "bg-[#0056D2] text-white rounded-br-md" : "bg-white border shadow-sm rounded-bl-md"),
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																	className: "text- font-bold opacity-70",
																	children: isMe ? "You" : m.sender_name || selectedStaff.full_name
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																	className: "whitespace-pre-wrap",
																	children: m.message || m.content || m.text || ""
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
																	className: "text- opacity-60 mt-1 flex items-center gap-1 justify-end",
																	children: [
																		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-3 h-3" }),
																		m.created_at ? new Date(m.created_at).toLocaleTimeString([], {
																			hour: "2-digit",
																			minute: "2-digit"
																		}) : "",
																		" ",
																		isMe ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CheckCheck, { className: "w-3 h-3" }) : null
																	]
																})
															]
														})
													}, m.id || i);
												})
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "p-3 border-t flex gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
													value: chatText,
													onChange: (e) => setChatText(e.target.value),
													onKeyDown: (e) => {
														if (e.key === "Enter") sendChatMessage();
													},
													placeholder: "Message " + (selectedStaff.full_name || "staff") + "...",
													className: "h-11 rounded-full bg-slate-50"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
													onClick: sendChatMessage,
													className: "rounded-full h-11 px-5 bg-gradient-to-r from-violet-600 to-fuchsia-500 text-white font-black",
													children: ["Send ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "w-4 h-4 ml-1" })]
												})]
											})
										] })
									})]
								})
							})]
						}) : null,
						view === "profile" && selected ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
							className: "rounded- border-blue-200 shadow-2xl bg-white border-2 overflow-hidden",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
								className: "bg-blue-50 border-b py-3 flex flex-row justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-3 items-center",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "sm",
											variant: "outline",
											className: "rounded-full h-8 px-3 text-xs font-bold",
											onClick: closeProfileFullPage,
											children: "Back"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "h-14 w-14 rounded-2xl bg-[#0056D2] text-white grid place-items-center font-black text-lg",
											children: selected.patient ? String(selected.patient.full_name || "").charAt(0) : ""
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
											className: "text- font-black",
											children: [patHeader, " - Patient Profile - Full Page"]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text- text-slate-600",
											children: [
												"MRN: ",
												patMRN,
												" - Age: ",
												patAge != null ? patAge : "-",
												" - Gender: ",
												patGender || "-",
												" - Phone: ",
												patPhone || "-",
												" - HMO: ",
												patHmo,
												" - ",
												patHmoIdText
											]
										})] })
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "outline",
									className: "rounded-full h-8 px-3 text-xs font-bold",
									onClick: closeProfileFullPage,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
								className: "p-0",
								children: [
									servicesGrid,
									vitalsBox,
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "p-4",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PatientProfilePremium, {
											patient: selected.patient,
											onClose: closeProfileFullPage
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-4 pt-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text- font-black mb-2",
											children: "Other Services - saved to this patient profile"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text- text-slate-500",
											children: "Click any service above - it will save to this patient profile and to this visit."
										})]
									})
								]
							})]
						}) : null,
						view === "consult" && selected ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
							className: "rounded- border-blue-200 shadow-2xl bg-white border-2 overflow-hidden",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
								className: "bg-blue-50 border-b py-3 flex flex-row justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-3 items-center",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "sm",
											variant: "outline",
											className: "rounded-full h-8 px-3 text-xs font-bold",
											onClick: handleBackToQueue,
											children: "Go Back"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "h-14 w-14 rounded-2xl bg-blue-600 text-white grid place-items-center font-black text-lg",
											children: selected.patient ? String(selected.patient.full_name || "").charAt(0) : ""
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
												className: "text- font-black",
												children: patHeader
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text- text-slate-600",
												children: [
													"MRN: ",
													patMRN,
													" - Age: ",
													patAge != null ? patAge : "-",
													" - Gender: ",
													patGender || "-",
													" - Phone: ",
													patPhone || "-",
													" - HMO: ",
													patHmo,
													" - ",
													patHmoIdText,
													" - ",
													pat.blood_group ? "Blood: " + pat.blood_group + " - " : "",
													"Visit: ",
													String(selected.id || "").slice(0, 8)
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text- text-slate-600",
												children: ["Complaint: ", cleanChiefComplaint(chiefComplaint) || cleanChiefComplaint(selected.chief_complaint) || "General"]
											})
										] })
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-2 items-center",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "sm",
										variant: "outline",
										className: "rounded-full h-8 px-3 text-xs font-bold border-blue-300",
										onClick: () => openProfileFullPage("consult"),
										children: "View Patient Profile"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "icon",
										variant: "ghost",
										className: "rounded-full",
										onClick: handleBackToQueue,
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
									})]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
								className: "p-0",
								children: [
									servicesGrid,
									showVitals ? vitalsBox : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "m-4",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											onClick: () => openService("Vitals"),
											className: "bg-[#0056D2] text-white font-black text-xs px-4 py-2 rounded-full",
											children: "Show Vitals"
										})
									}),
									sentRxList.length > 0 || sentDiagList.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mx-4 mb-4 p-3 rounded-2xl border-2 border-amber-300 bg-amber-50",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "font-black text- text-amber-900 flex items-center gap-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "w-4 h-4" }),
												" SENT - Saved as SENT until consultation finished (",
												sentRxList.length + sentDiagList.length,
												") ",
												consultationFinished ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
													className: "bg-emerald-600 text-white",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-3 h-3 mr-1" }), " FINISHED"]
												}) : null
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-2 space-y-1.5",
											children: [sentRxList.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "bg-white rounded-lg border p-2 flex justify-between text-",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: r.medication }),
													" - ",
													r.dosage,
													" ",
													r.frequency,
													" - Dx: ",
													r.diagnosis || currentDiagText() || "-"
												] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
													className: "bg-amber-500 text-white font-black",
													children: String(r.status || "SENT").toUpperCase()
												})]
											}, r.id)), sentDiagList.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "bg-white rounded-lg border p-2 flex justify-between text-",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: (d.tests || []).join(", ") || d.test_name || d.scan_type || d.order_kind }),
													" - ",
													d.order_kind,
													" - Dx: ",
													d.diagnosis || currentDiagText() || "-"
												] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
													className: "bg-sky-600 text-white font-black",
													children: String(d.status || "SENT").toUpperCase()
												})]
											}, d.id))]
										})]
									}) : null,
									selected.is_online_booking ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-4 bg-green-50 border-b border-green-200 flex justify-between gap-2 flex-wrap",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "font-black text- text-green-800 flex items-center gap-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, { className: "w-4 h-4" }),
												" ",
												selected.is_online_consult ? "ONLINE / VIRTUAL CONSULTATION" : "HOSPITAL VISIT",
												" - PAID - ",
												selected.patient ? selected.patient.full_name : ""
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text- text-green-700",
											children: [
												"Ref: ",
												selected.payment_ref || "-",
												" - Paid: ",
												Number(selected.amount_paid || 0).toLocaleString(),
												" - ",
												selected.appointment_date ? new Date(selected.appointment_date).toLocaleDateString() : "",
												" ",
												selected.appointment_time || ""
											]
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex gap-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
												size: "sm",
												className: "rounded-full bg-green-600 text-white h-8 text- font-black",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneCall, { className: "w-3.5 h-3.5 mr-1" }), " Call Patient"]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
												size: "sm",
												className: "rounded-full bg-[#0056D2] text-white h-8 text- font-black",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, { className: "w-3.5 h-3.5 mr-1" }), " Start Video"]
											})]
										})]
									}) : null,
									prevDiagnoses.length > 0 || prevOrders.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-4 bg-blue-50 border-b space-y-3",
										children: [
											prevDiagnoses.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "bg-white rounded-xl border p-3",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text- font-black text-blue-800",
													children: "Previous Diagnosis:"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "flex flex-wrap gap-1.5 mt-1.5",
													children: prevDiagnoses.map((d, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
														className: "bg-[#0056D2] text-white text-",
														children: [
															d.icd10_code,
															" ",
															d.diagnosis_name || d.description,
															" - ",
															new Date(d.created_at).toLocaleDateString()
														]
													}, i))
												})]
											}) : null,
											prevOrders.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "bg-white rounded-xl border p-3 space-y-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text- font-black",
													children: "Previous Tests + Results:"
												}), prevOrders.map((o, i) => {
													const isReady = [
														"completed",
														"result_ready",
														"ready",
														"result_published",
														"published",
														"verified"
													].includes(String(o.status || "").toLowerCase());
													return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "rounded-lg border p-2.5 text- " + (isReady ? "border-green-300 bg-green-50" : "bg-slate-50"),
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "flex justify-between gap-2",
																children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
																	className: "font-bold",
																	children: [
																		(o.tests || []).join(", ") || o.test_name || o.scan_type || o.order_kind,
																		" ",
																		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																			className: "font-normal text-slate-500",
																			children: [
																				"- ",
																				o.order_kind,
																				" - ",
																				o.status
																			]
																		})
																	]
																}), isReady ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: "bg-green-600 text-white text- px-2 py-0.5 rounded-full shrink-0",
																	children: "RESULT READY"
																}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: "bg-amber-100 text-amber-800 text- px-2 py-0.5 rounded-full shrink-0",
																	children: "Awaiting Result"
																})]
															}),
															getPerTestResults(o).map((pt, pi) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "mt-2 rounded-xl border-2 p-2.5 " + (pt.ready ? "border-emerald-300 bg-emerald-50" : pt.state === "ON PROCESS" ? "border-amber-300 bg-amber-50" : "border-slate-200 bg-white"),
																children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																	className: "flex justify-between gap-2 flex-wrap",
																	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																		className: "font-black",
																		children: pt.name
																	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																		className: "px-2 py-0.5 rounded-full text- font-black " + (pt.ready ? "bg-emerald-600 text-white" : pt.state === "ON PROCESS" ? "bg-amber-500 text-white" : "bg-slate-200 text-slate-700"),
																		children: pt.state
																	})]
																}), pt.ready ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																	className: "mt-1 space-y-0.5",
																	children: (pt.lines || pt.text.split("\n")).map((ln, li) => {
																		const ci = String(ln).indexOf(":");
																		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																			className: "text- font-bold text-slate-800",
																			children: ci > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
																				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [String(ln).slice(0, ci), ":"] }),
																				" ",
																				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																					className: "font-black",
																					children: String(ln).slice(ci + 1).trim()
																				})
																			] }) : String(ln)
																		}, li);
																	})
																}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																	className: "text- text-slate-500 mt-1",
																	children: pt.state === "ON PROCESS" ? "On process - lab is working on this test. Any test already sent shows READY WITH RESULT above." : "Not ready - lab has not sent this test yet."
																})]
															}, pi)),
															o.image_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
																href: o.image_url,
																target: "_blank",
																rel: "noreferrer",
																className: "text- text-[#0056D2] font-bold underline",
																children: "View Scan Image"
															}) : null
														]
													}, o.id || i);
												})]
											}) : null,
											clinicalNotesBox
										]
									}) : null,
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-4 space-y-2 border-b bg-gradient-to-br from-violet-50 via-fuchsia-50 to-amber-50 border-violet-200",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
												className: "text- font-black flex items-center gap-2",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClipboardList, { className: "w-4 h-4 text-[#0056D2]" }),
													" Diagnosis - WHO ICD-11 ",
													icdLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-3.5 h-3.5 animate-spin" }) : null
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "relative",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
													value: icdSearch,
													onFocus: () => setVoiceField("icd"),
													onClick: () => void toggleServiceList("icd", icdSearch, searchICD),
													onChange: (e) => {
														setOpenSearch("icd");
														searchICD(e.target.value);
													},
													onKeyDown: (e) => {
														if (e.key === "Escape") setOpenSearch(null);
														if (e.key === "Enter" && icdSearch.trim() && !icdLoading && icdResults.length === 0) addManualDiagnosis();
													},
													placeholder: "Type to search ICD-11 - e.g. Typhoid 1A07.Z, Malaria 1F40, Hypertension BA00.Z",
													className: "pl-10 h-10 text-sm rounded-xl bg-white border-violet-300 border-2 shadow-sm"
												})]
											}),
											openSearch === "icd" && icdResults.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "border-2 border-blue-200 rounded-xl max-h- overflow-auto bg-white shadow-xl text-sm",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "p-2 bg-gradient-to-r from-violet-100 to-fuchsia-100 text- font-black text-violet-700 border-b sticky top-0 flex justify-between gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [icdResults.length, " ICD-11 results (WHO)"] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														onClick: () => setOpenSearch(null),
														className: "text-[#0056D2] underline",
														children: "Close list"
													})]
												}), icdResults.map((icd) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "p-3 hover:bg-blue-50 flex justify-between border-b cursor-pointer",
													onClick: () => {
														if (!diagnoses.find((d) => d.code === icd.code)) setDiagnoses([...diagnoses, icd]);
														setIcdSearch("");
														setIcdResults([]);
														setOpenSearch(null);
													},
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
															className: "text-[#0056D2]",
															children: icd.code
														}),
														" - ",
														icd.description
													] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-4 h-4 text-blue-600" })]
												}, icd.code))]
											}) : null,
											openSearch === "icd" && !icdLoading && icdSearch.trim().length > 0 && icdResults.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "border-2 border-blue-200 rounded-xl bg-white shadow-xl text-sm p-3",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-slate-600",
														children: "No WHO match - type manually"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "text- text-slate-500 mt-1",
														children: [
															"No ICD-11 match for \"",
															icdSearch,
															"\". Press Enter or tap below to add it as free-text diagnosis. Save is not blocked."
														]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														onClick: addManualDiagnosis,
														className: "mt-2 bg-[#0056D2] text-white text- font-black px-3 py-1.5 rounded-full",
														children: [
															"Add \"",
															icdSearch,
															"\" as diagnosis"
														]
													})
												]
											}) : null,
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex flex-wrap gap-2 pt-1",
												children: [diagnoses.map((d, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
													className: "bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white text- gap-1.5 pr-1 py-1 px-2.5 rounded-full shadow",
													children: [
														d.code ? d.code + " - " : "",
														d.description,
														" ",
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
															size: "icon",
															variant: "ghost",
															className: "h-4 w-4 rounded-full hover:bg-white/20",
															onClick: () => setDiagnoses(diagnoses.filter((_, idx) => idx !== i)),
															children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-3 h-3" })
														})
													]
												}, i)), diagnoses.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text- text-slate-500 italic py-1",
													children: "Type to search ICD-11"
												}) : null]
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-4 space-y-4",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "grid md:grid-cols-12 gap-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "md:col-span-7",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
													className: "text- font-black uppercase text-blue-700",
													children: "Chief Complaint - Click here then Voice Fill"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
													value: chiefComplaint,
													onFocus: () => setVoiceField("chiefComplaint"),
													onChange: (e) => setChiefComplaint(e.target.value),
													placeholder: "e.g. Fever, headache...",
													className: "min-h- text- mt-1 bg-blue-50 border-blue-300 border-2 rounded-xl font-bold"
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "md:col-span-5 grid grid-cols-2 gap-3",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "space-y-2",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
															className: "text- font-black uppercase text-amber-700",
															children: "Duration"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
															value: duration,
															onChange: (e) => setDuration(e.target.value),
															placeholder: "e.g. 3 days",
															className: "h-9 text-xs rounded-lg bg-amber-50 border-amber-300 border-2 font-bold"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
															className: "text- font-black uppercase text-violet-700",
															children: "Onset"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
															value: onset,
															onValueChange: setOnset,
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
																className: "h-8 text-xs rounded-lg bg-slate-50",
																children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
																	value: "Acute",
																	children: "Acute"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
																	value: "Chronic",
																	children: "Chronic"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
																	value: "Recurrent",
																	children: "Recurrent"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
																	value: "Sudden",
																	children: "Sudden"
																})
															] })]
														})
													]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "space-y-2",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
															className: "text- font-black uppercase text-rose-700",
															children: "Severity"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
															value: severity,
															onValueChange: setSeverity,
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
																className: "h-9 text-xs rounded-lg bg-slate-50",
																children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
																	value: "Mild",
																	children: "Mild"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
																	value: "Moderate",
																	children: "Moderate"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
																	value: "Severe",
																	children: "Severe"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
																	value: "Critical",
																	children: "Critical"
																})
															] })]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
															className: "text- font-black uppercase text-emerald-700",
															children: "Symptoms - Tap to add"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
															className: "flex flex-wrap gap-1",
															children: [
																"Fever",
																"Cough",
																"Vomiting",
																"Diarrhea",
																"Chest pain",
																"Headache",
																"Fatigue",
																"Dizziness"
															].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
																variant: "outline",
																onClick: () => toggleSymptom(s),
																className: "text- cursor-pointer px-2 py-0.5 rounded-full font-bold border-2 " + (symptoms.includes(s) ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-white border-emerald-500 shadow" : "bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100"),
																children: [
																	s,
																	" ",
																	symptoms.includes(s) ? "Yes" : "+"
																]
															}, s))
														})
													]
												})]
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "grid md:grid-cols-3 gap-3",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "rounded-xl border-2 border-amber-300 p-3 bg-gradient-to-br from-amber-50 to-yellow-50",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
														className: "text- font-black uppercase text-amber-700",
														children: "History and Symptoms"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
														value: historyText,
														onFocus: () => setVoiceField("history"),
														onChange: (e) => setHistoryText(e.target.value),
														placeholder: "HPI, PMH, Allergies...",
														className: "min-h- text- mt-2 bg-white border-amber-200 border-2 rounded-lg font-bold"
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "rounded-xl border-2 border-teal-300 p-3 bg-gradient-to-br from-teal-50 to-cyan-50",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
															className: "text- font-black uppercase text-teal-700",
															children: "Physical Examination"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
															value: examText,
															onFocus: () => setVoiceField("exam"),
															onChange: (e) => setExamText(e.target.value),
															placeholder: "O/E: Chest clear...",
															className: "min-h- text- mt-2 bg-white border-teal-200 border-2 rounded-lg font-bold"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "grid grid-cols-3 gap-1 mt-2",
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
																	placeholder: "BP",
																	className: "h-7 text-",
																	readOnly: true,
																	value: vitalsForm.bp || ""
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
																	placeholder: "Temp",
																	className: "h-7 text-",
																	readOnly: true,
																	value: vitalsForm.temp || ""
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
																	placeholder: "Pulse",
																	className: "h-7 text-",
																	readOnly: true,
																	value: vitalsForm.pulse || ""
																})
															]
														})
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "rounded-xl border-2 border-violet-300 p-3 bg-gradient-to-br from-violet-50 to-fuchsia-50",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
															className: "text- font-black uppercase text-violet-700",
															children: "Additional Diagnosis / Plan"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
															value: addDiagText,
															onFocus: () => setVoiceField("addDiag"),
															onChange: (e) => setAddDiagText(e.target.value),
															placeholder: "Additional impression...",
															className: "min-h- text- mt-2 bg-white border-violet-200 border-2 rounded-lg font-bold"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
															value: planText,
															onFocus: () => setVoiceField("plan"),
															onChange: (e) => setPlanText(e.target.value),
															placeholder: "Plan...",
															className: "min-h- text- mt-2 bg-white border-violet-200 border-2 rounded-lg font-bold"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
															value: followupText,
															onFocus: () => setVoiceField("followup"),
															onChange: (e) => setFollowupText(e.target.value),
															placeholder: "Follow-up...",
															className: "min-h- text- mt-2 bg-white border-violet-200 border-2 rounded-lg font-bold"
														})
													]
												})
											]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-4 border-t bg-gradient-to-br from-pink-50 to-rose-50 border-pink-200 space-y-3",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex flex-wrap justify-between items-center gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
													className: "text- font-black flex items-center gap-2 text-pink-700",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, { className: "w-4 h-4 text-[#0056D2]" }),
														" Prescriptions - ",
														aiRxEnabled ? "AI Prescription" : "Manual Prescription"
													]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center gap-2",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text- font-bold",
															children: "Manual"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															onClick: () => {
																setAiRxEnabled(!aiRxEnabled);
																if (aiRxEnabled) setAiSuggestions([]);
															},
															className: "px-3 py-1 rounded-full text- font-black " + (aiRxEnabled ? "bg-violet-600 text-white" : "bg-slate-200 text-slate-600"),
															children: aiRxEnabled ? "AI ON" : "AI OFF"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text- font-bold",
															children: "AI"
														}),
														aiRxEnabled ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
															size: "sm",
															className: "rounded-full h-8 text- bg-violet-600",
															disabled: aiRxLoading,
															onClick: runAiPrescription,
															children: aiRxLoading ? "Thinking..." : "Suggest with AI"
														}) : null
													]
												})]
											}),
											!aiRxEnabled ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "relative",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
													value: drugSearch,
													onClick: () => void toggleServiceList("drug", drugSearch, searchDrugs),
													onChange: (e) => {
														setOpenSearch("drug");
														searchDrugs(e.target.value);
													},
													onKeyDown: (e) => {
														if (e.key === "Escape") setOpenSearch(null);
													},
													placeholder: "Search drug - " + getTariff().displayType + " tariff",
													className: "pl-10 h-10 text-sm rounded-xl bg-slate-50 border-slate-200"
												})]
											}), openSearch === "drug" && drugResults.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "border rounded-xl max-h- overflow-auto bg-white shadow text-sm",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "p-2 bg-slate-50 text- font-black border-b sticky top-0 flex justify-between gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [drugResults.length, " drug(s) - click a drug to add, or click the search box again to close"] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														onClick: () => setOpenSearch(null),
														className: "text-[#0056D2] underline",
														children: "Close"
													})]
												}), drugResults.map((d, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "p-2.5 hover:bg-blue-50 flex justify-between border-b cursor-pointer",
													onClick: () => {
														addPrescriptionRow(d);
														setOpenSearch(null);
													},
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: d.name }),
														" ",
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "text- text-slate-400",
															children: [
																d.code,
																" - ",
																d.source
															]
														})
													] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-4 h-4 text-blue-600" })]
												}, i))]
											}) : null] }) : null,
											aiRxEnabled && aiSuggestions.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "rounded-xl border border-violet-200 overflow-hidden",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex justify-between items-center bg-violet-50 px-3 py-2",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
															className: "text- font-black text-violet-800",
															children: [aiSuggestions.length, " suggestion(s) - tap Add"]
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
															size: "sm",
															className: "h-7 text- bg-violet-600",
															onClick: addAllAi,
															children: "Add All"
														})]
													}),
													aiWarning ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "px-3 py-1.5 text- text-amber-700 bg-amber-50",
														children: aiWarning
													}) : null,
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "overflow-x-auto",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
															className: "w-full text-",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
																className: "bg-slate-50",
																children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
																		className: "text-left p-2",
																		children: "Drug"
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
																		className: "text-left p-2",
																		children: "Dose"
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
																		className: "text-left p-2",
																		children: "Freq"
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
																		className: "text-left p-2",
																		children: "Days"
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
																		className: "text-left p-2",
																		children: "Total"
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
																		className: "text-left p-2",
																		children: "Type"
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { className: "text-left p-2" })
																] })
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: aiSuggestions.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
																className: "border-t",
																children: [
																	/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
																		className: "p-2 font-bold",
																		children: [s.drug, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																			className: "font-normal text-slate-500 text-",
																			children: s.reason
																		})]
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
																		className: "p-2",
																		children: s.dose
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
																		className: "p-2",
																		children: s.freq
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
																		className: "p-2",
																		children: s.days
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
																		className: "p-2",
																		children: s.total
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
																		className: "p-2",
																		children: s.route
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
																		className: "p-2",
																		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
																			size: "sm",
																			className: "h-7 text- bg-violet-600",
																			onClick: () => addAiDrug(s),
																			children: "Add"
																		})
																	})
																]
															}, i)) })]
														})
													})
												]
											}) : null,
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "rounded-xl border overflow-hidden",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "bg-slate-50 px-3 py-2 text- font-black",
													children: [
														"Selected Prescriptions (",
														prescriptionRows.length,
														") - Syrups / Suspensions = Total 1"
													]
												}), prescriptionRows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "p-3 text- text-slate-500",
													children: ["No drugs selected yet. ", sentRxList.length > 0 ? "Already sent drugs are in SENT box above - they will not send again." : ""]
												}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "overflow-x-auto",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
														className: "w-full text-",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
															className: "bg-slate-50",
															children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
																	className: "text-left p-2",
																	children: "Drug Code"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
																	className: "text-left p-2",
																	children: "Drug Description"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
																	className: "text-left p-2",
																	children: "Type"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
																	className: "text-left p-2",
																	children: "Qty Once"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
																	className: "text-left p-2",
																	children: "Time Freq"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
																	className: "text-left p-2",
																	children: "Freq Period"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
																	className: "text-left p-2",
																	children: "Presc Period (days)"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
																	className: "text-left p-2",
																	children: "Total Qty"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { className: "text-left p-2" })
															] })
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: prescriptionRows.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
															className: "border-t align-top",
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
																	className: "p-1.5 font-mono",
																	children: row.drug_code
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
																	className: "p-1.5 font-bold min-w-",
																	children: row.drug_description
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
																	className: "p-1.5",
																	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RouteSelect, {
																		value: row.route,
																		onChange: (v) => updateRow(row.id, "route", v)
																	})
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
																	className: "p-1.5",
																	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
																		value: row.qty_once,
																		onChange: (e) => updateRow(row.id, "qty_once", e.target.value),
																		className: "h-8 w- border rounded-md bg-white px-1 text-",
																		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
																			value: "",
																			children: "Qty"
																		}), QTY_ONCE.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
																			value: o,
																			children: o
																		}, o))]
																	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
																		value: row.qty_once,
																		onChange: (e) => updateRow(row.id, "qty_once", e.target.value),
																		className: "h-8 w- mt-1 text-",
																		placeholder: "Type qty"
																	})]
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
																	className: "p-1.5",
																	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
																		value: row.time_freq,
																		onChange: (e) => updateRow(row.id, "time_freq", e.target.value),
																		className: "h-8 w- border rounded-md bg-white px-1 text-",
																		children: TIME_FREQ.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
																			value: o,
																			children: o
																		}, o))
																	})
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
																	className: "p-1.5",
																	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
																		value: row.freq_period,
																		onChange: (e) => updateRow(row.id, "freq_period", e.target.value),
																		className: "h-8 w- border rounded-md bg-white px-1 text-",
																		children: FREQ_PERIOD.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
																			value: o,
																			children: o
																		}, o))
																	})
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
																	className: "p-1.5",
																	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
																		value: row.presc_period,
																		onChange: (e) => updateRow(row.id, "presc_period", e.target.value),
																		className: "h-8 w- border rounded-md bg-white px-1 text-",
																		children: PRESC_PERIOD.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
																			value: o,
																			children: o
																		}, o))
																	})
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
																	className: "p-1.5",
																	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
																		value: row.total_qty,
																		onChange: (e) => updateRow(row.id, "total_qty", e.target.value),
																		className: "h-8 w- font-black text-"
																	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																		className: "text- text-slate-400",
																		children: isSyrup(row.drug_description, row.route) ? "Syrup = 1" : ""
																	})]
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
																	className: "p-1.5",
																	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
																		size: "icon",
																		variant: "ghost",
																		className: "h-7 w-7 text-red-500",
																		onClick: () => setPrescriptionRows(prescriptionRows.filter((r) => r.id !== row.id)),
																		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" })
																	})
																})
															]
														}, row.id)) })]
													})
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "flex gap-2",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													className: "flex-1 rounded-full bg-[#0056D2] h-10 text-xs font-black text-white",
													disabled: savingRx || !prescriptionRows.length,
													onClick: sendPrescriptionsToPharmacy,
													children: savingRx ? "Sending..." : "Send " + prescriptionRows.length + " Drug(s) to Pharmacy"
												})
											}),
											rxSent ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text- text-green-700 font-bold",
												children: "Sent to Pharmacy - saved as SENT until consultation finished. List cleared so Finish will not resend."
											}) : null
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-4 border-t bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-200 space-y-3",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
												className: "text- font-black flex items-center gap-2 text-emerald-700",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FlaskConical, { className: "w-4 h-4 text-[#0056D2]" }),
													" Lab Tests - ",
													getTariff().displayType
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "rounded-xl p-3 mt-2",
												style: {
													backgroundColor: "#FFFFFF",
													border: "2px solid #BFDBFE"
												},
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex justify-between items-center",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
															className: "text-xs font-black",
															style: { color: "#000000" },
															children: "Select tests from Lab Catalog - tick at least 1 before Send to Lab"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "text-[11px] font-black px-2 py-1 rounded-full",
															style: {
																backgroundColor: "#EFF6FF",
																color: "#0056D2"
															},
															children: [selectedLabCatalogIds.length, " selected"]
														})]
													}),
													labCatalog.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-xs font-bold mt-2",
														style: { color: "#475569" },
														children: "Loading catalog... If empty, use Search below. Malaria Parasite, Antenatal Profile, FBC, Widal, etc. come from lab_test_catalog."
													}) : null,
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "flex flex-wrap gap-2 mt-2",
														children: labCatalog.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
															className: "flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-black cursor-pointer",
															style: {
																backgroundColor: selectedLabCatalogIds.includes(c.id) ? "#0056D2" : "#F1F5F9",
																color: selectedLabCatalogIds.includes(c.id) ? "#FFFFFF" : "#000000",
																border: "1px solid #CBD5E1"
															},
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
																type: "checkbox",
																checked: selectedLabCatalogIds.includes(c.id),
																onChange: () => toggleLabCatalog(c)
															}), c.test_name || c.name]
														}, c.id))
													}),
													selectedTestsForLab().length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-[11px] font-black mt-2",
														style: { color: "#DC2626" },
														children: "No test selected - Send to Lab is blocked until you tick at least 1."
													}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "text-[11px] font-bold mt-2",
														style: { color: "#065F46" },
														children: ["Selected: ", selectedTestsForLab().map((t) => t.name).join(", ")]
													})
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "relative",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
													value: labSearch,
													onClick: () => void toggleServiceList("lab", labSearch, searchLabs),
													onChange: (e) => {
														setOpenSearch("lab");
														searchLabs(e.target.value);
													},
													onKeyDown: (e) => {
														if (e.key === "Escape") setOpenSearch(null);
													},
													placeholder: "Search lab test...",
													className: "pl-10 h-10 text-sm rounded-xl bg-slate-50"
												})]
											}),
											openSearch === "lab" && labResults.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "border rounded-xl max-h- overflow-auto bg-white shadow text-sm",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "p-2 bg-slate-50 text- font-black border-b sticky top-0 flex justify-between gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [labResults.length, " lab test(s) - click to add, or click the search box again to close"] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														onClick: () => setOpenSearch(null),
														className: "text-[#0056D2] underline",
														children: "Close"
													})]
												}), labResults.map((d, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "p-2.5 hover:bg-blue-50 flex justify-between border-b cursor-pointer",
													onClick: () => {
														if (isDiagAlreadySent(d.name)) {
															toast.error(d.name + " already sent - cannot send twice");
															return;
														}
														if (labs.some((x) => String(x.name || "").trim().toLowerCase() === String(d.name || "").trim().toLowerCase()) || scans.some((x) => String(x.name || "").trim().toLowerCase() === String(d.name || "").trim().toLowerCase()) || procedures.some((x) => String(x.name || "").trim().toLowerCase() === String(d.name || "").trim().toLowerCase())) {
															toast.error(d.name + " already added - cannot add twice");
															return;
														}
														setLabs([...labs, d]);
														setLabSearch("");
														setLabResults([]);
														setOpenSearch(null);
													},
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: d.name }),
														" ",
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text- text-slate-400",
															children: d.code
														})
													] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-4 h-4 text-blue-600" })]
												}, i))]
											}) : null,
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "flex flex-wrap gap-2",
												children: labs.map((l, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
													className: "bg-blue-600 text-white gap-1",
													children: [
														l.name,
														" ",
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
															className: "w-3 h-3 cursor-pointer",
															onClick: () => setLabs(labs.filter((_, idx) => idx !== i))
														})
													]
												}, i))
											}),
											labs.length > 0 || selectedLabCatalogIds.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												size: "sm",
												className: "rounded-full bg-blue-600 h-9 text-xs font-black text-white",
												disabled: sendingDiag === "lab",
												onClick: () => sendLabsNow("lab"),
												children: sendingDiag === "lab" ? "Sending..." : "Send " + selectedTestsForLab().length + " Lab Test(s)"
											}) : null
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-4 border-t bg-gradient-to-br from-cyan-50 to-sky-50 border-cyan-200 space-y-3",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
												className: "text- font-black flex items-center gap-2 text-cyan-700",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scan, { className: "w-4 h-4 text-[#0056D2]" }),
													" Scans / Radiology - ",
													getTariff().displayType
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "relative",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
													value: scanSearch,
													onClick: () => void toggleServiceList("scan", scanSearch, searchScans),
													onChange: (e) => {
														setOpenSearch("scan");
														searchScans(e.target.value);
													},
													onKeyDown: (e) => {
														if (e.key === "Escape") setOpenSearch(null);
													},
													placeholder: "Search scan...",
													className: "pl-10 h-10 text-sm rounded-xl bg-slate-50"
												})]
											}),
											openSearch === "scan" && scanResults.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "border rounded-xl max-h- overflow-auto bg-white shadow text-sm",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "p-2 bg-slate-50 text- font-black border-b sticky top-0 flex justify-between gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [scanResults.length, " scan(s) - click to add, or click the search box again to close"] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														onClick: () => setOpenSearch(null),
														className: "text-[#0056D2] underline",
														children: "Close"
													})]
												}), scanResults.map((d, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "p-2.5 hover:bg-blue-50 flex justify-between border-b cursor-pointer",
													onClick: () => {
														if (isDiagAlreadySent(d.name)) {
															toast.error(d.name + " already sent - cannot send twice");
															return;
														}
														if (scans.some((x) => String(x.name || "").trim().toLowerCase() === String(d.name || "").trim().toLowerCase()) || labs.some((x) => String(x.name || "").trim().toLowerCase() === String(d.name || "").trim().toLowerCase()) || procedures.some((x) => String(x.name || "").trim().toLowerCase() === String(d.name || "").trim().toLowerCase())) {
															toast.error(d.name + " already added - cannot add twice");
															return;
														}
														setScans([...scans, d]);
														setScanSearch("");
														setScanResults([]);
														setOpenSearch(null);
													},
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: d.name }),
														" ",
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text- text-slate-400",
															children: d.code
														})
													] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-4 h-4 text-blue-600" })]
												}, i))]
											}) : null,
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "flex flex-wrap gap-2",
												children: scans.map((l, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
													className: "bg-teal-600 text-white gap-1",
													children: [
														l.name,
														" ",
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
															className: "w-3 h-3 cursor-pointer",
															onClick: () => setScans(scans.filter((_, idx) => idx !== i))
														})
													]
												}, i))
											}),
											scans.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												size: "sm",
												className: "rounded-full bg-teal-600 h-9 text-xs font-black text-white",
												disabled: sendingDiag === "radiology",
												onClick: () => sendLabsNow("radiology"),
												children: sendingDiag === "radiology" ? "Sending..." : "Send " + scans.length + " Scan(s)"
											}) : null
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-4 border-t bg-gradient-to-br from-violet-50 to-purple-50 border-violet-200 space-y-3",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
												className: "text- font-black flex items-center gap-2 text-violet-700",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClipboardList, { className: "w-4 h-4 text-violet-600" }),
													" Procedures - ",
													getTariff().displayType,
													" Tariff"
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text- text-slate-500",
												children: "Search and add a procedure for this patient."
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "relative",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
													value: procedureSearch,
													onClick: () => void toggleServiceList("procedure", procedureSearch, searchProcedures),
													onChange: (e) => {
														setOpenSearch("procedure");
														searchProcedures(e.target.value);
													},
													onKeyDown: (e) => {
														if (e.key === "Escape") setOpenSearch(null);
													},
													placeholder: "Search procedure - " + getTariff().displayType + " e.g. Wound dressing...",
													className: "pl-10 h-10 text-sm rounded-xl bg-slate-50"
												})]
											}),
											openSearch === "procedure" && procedureResults.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "border rounded-xl max-h- overflow-auto bg-white shadow text-sm",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "p-2 bg-slate-50 text- font-black border-b sticky top-0 flex justify-between gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [procedureResults.length, " procedure(s) - click to add, or click the search box again to close"] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														onClick: () => setOpenSearch(null),
														className: "text-[#0056D2] underline",
														children: "Close"
													})]
												}), procedureResults.map((d, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "p-2.5 hover:bg-blue-50 flex justify-between border-b cursor-pointer",
													onClick: () => {
														if (isDiagAlreadySent(d.name)) {
															toast.error(d.name + " already sent - cannot send twice");
															return;
														}
														if (procedures.some((x) => String(x.name || "").trim().toLowerCase() === String(d.name || "").trim().toLowerCase()) || labs.some((x) => String(x.name || "").trim().toLowerCase() === String(d.name || "").trim().toLowerCase()) || scans.some((x) => String(x.name || "").trim().toLowerCase() === String(d.name || "").trim().toLowerCase())) {
															toast.error(d.name + " already added - cannot add twice");
															return;
														}
														setProcedures([...procedures, d]);
														setProcedureSearch("");
														setProcedureResults([]);
														setOpenSearch(null);
														toast.success(d.name + " added");
													},
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: d.name }),
														" ",
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "text- text-slate-400",
															children: [
																d.code,
																" - ",
																d.source
															]
														})
													] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-4 h-4 text-blue-600" })]
												}, i))]
											}) : null,
											procedureResults.length === 0 && procedureSearch.trim().length > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text- text-slate-400",
												children: [
													"No procedure found for \"",
													procedureSearch,
													"\" - try shorter word."
												]
											}) : null,
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex flex-wrap gap-2",
												children: [procedures.map((l, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
													className: "bg-violet-600 text-white gap-1",
													children: [
														l.name,
														" ",
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
															className: "w-3 h-3 cursor-pointer",
															onClick: () => setProcedures(procedures.filter((_, idx) => idx !== i))
														})
													]
												}, i)), procedures.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text- text-slate-400 italic",
													children: "No procedure selected yet."
												}) : null]
											}),
											procedures.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												size: "sm",
												className: "rounded-full bg-violet-600 h-9 text-xs font-black text-white",
												disabled: sendingDiag === "procedure",
												onClick: sendProceduresNow,
												children: sendingDiag === "procedure" ? "Sending..." : "Send " + procedures.length + " Procedure(s)"
											}) : null
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-4 border-t bg-gradient-to-br from-amber-50 to-yellow-50 border-amber-200 space-y-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
											className: "text- font-black text-amber-700",
											children: "Clinical Notes - Click here then Voice Fill"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
											value: note,
											onFocus: () => setVoiceField("note"),
											onChange: (e) => setNote(e.target.value),
											placeholder: "Write clinical notes for this visit - leave empty if none. Click here, then press Voice Fill to dictate...",
											className: "min-h- text- bg-white border-amber-300 border-2 rounded-xl font-bold"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "p-4 border-t bg-slate-50 flex flex-col md:flex-row gap-2 justify-end items-center",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											onClick: finishConsultation,
											disabled: saving,
											className: "rounded-full h-11 px-6 bg-gradient-to-r from-violet-600 via-fuchsia-500 to-amber-500 text-white font-black text-sm shadow-lg shadow-fuchsia-300 hover:from-blue-700 hover:via-blue-700 hover:to-cyan-600 disabled:opacity-50 cursor-pointer w-full md:w-auto flex items-center justify-center",
											children: "Finish Consultation"
										})
									})
								]
							})]
						}) : null,
						serviceModal && selected ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4",
							onClick: () => setServiceModal(null),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-white rounded-3xl w-full max-w-2xl max-h- overflow-auto p-5 shadow-2xl",
								onClick: (e) => e.stopPropagation(),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between items-center mb-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
											className: "font-black text-lg",
											children: [
												serviceModal,
												" - ",
												pat.full_name
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "icon",
											variant: "ghost",
											onClick: () => setServiceModal(null),
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
										})]
									}),
									serviceModal === "Admission" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-3",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "grid grid-cols-2 gap-3",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
														className: "text-xs font-black",
														children: "Type"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
														value: admType,
														onValueChange: setAdmType,
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
															className: "h-10 bg-white font-bold",
															children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: [
															"General Ward",
															"Private Ward",
															"Female Ward",
															"Male Ward",
															"Children Ward",
															"Paediatric Ward",
															"ICU",
															"HDU",
															"Emergency",
															"Isolation",
															"Maternity Ward",
															"Surgical Ward"
														].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
															value: t,
															children: t
														}, t)) })]
													})] }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
														className: "text-xs font-black",
														children: "Bed No"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
														value: admBed,
														onChange: (e) => setAdmBed(e.target.value),
														placeholder: "e.g. Bed 12",
														className: "h-10 bg-slate-50 font-bold"
													})] }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
														className: "text-xs font-black",
														children: "Oxygen Needed?"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
														value: admOxygen,
														onValueChange: setAdmOxygen,
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
															className: "h-10 bg-white font-bold",
															children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
																value: "No",
																children: "No"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
																value: "Yes - Nasal Cannula",
																children: "Yes - Nasal Cannula"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
																value: "Yes - Face Mask",
																children: "Yes - Face Mask"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
																value: "Yes - Ventilator",
																children: "Yes - Ventilator"
															})
														] })]
													})] }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
														className: "text-xs font-black",
														children: "Reason"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
														value: admReason,
														onChange: (e) => setAdmReason(e.target.value),
														placeholder: "e.g. Severe malaria",
														className: "h-10 bg-slate-50 font-bold"
													})] })
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												disabled: serviceSaving,
												onClick: saveAdmission,
												className: "w-full bg-red-600 text-white font-black rounded-xl h-11",
												children: serviceSaving ? "Admitting..." : "Admit Patient"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												variant: "outline",
												onClick: () => {
													window.location.href = "/hospital-admissions";
												},
												className: "w-full rounded-xl font-black",
												children: "View Admission Menu"
											})
										]
									}) : null,
									serviceModal === "Oxygen" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-3",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "grid grid-cols-2 gap-3",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
													className: "text-xs font-black",
													children: "Oxygen Mode"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
													value: oxygenMode,
													onValueChange: setOxygenMode,
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
														className: "h-10 bg-white font-bold",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: [
														"Nasal Cannula",
														"Face Mask",
														"Non-Rebreather",
														"Ventilator"
													].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
														value: t,
														children: t
													}, t)) })]
												})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
													className: "text-xs font-black",
													children: "Flow Rate"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
													value: oxygenFlow,
													onValueChange: setOxygenFlow,
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
														className: "h-10 bg-white font-bold",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: [
														"1 L/min",
														"2 L/min",
														"3 L/min",
														"5 L/min",
														"10 L/min",
														"15 L/min"
													].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
														value: t,
														children: t
													}, t)) })]
												})] })]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
												value: serviceNote,
												onFocus: () => setVoiceField("serviceNote"),
												onChange: (e) => setServiceNote(e.target.value),
												placeholder: "Notes: SpO2 before, duration...",
												className: "bg-slate-50 font-bold min-h-"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												disabled: serviceSaving,
												onClick: () => saveGenericService("Oxygen Therapy", oxygenMode + " | " + oxygenFlow + " | " + serviceNote, "hospital_oxygen_orders", {
													hospital_id: hospitalId,
													hospital_patient_id: selected.patient ? selected.patient.id : null,
													encounter_id: selected.id,
													mode: oxygenMode,
													flow_rate: oxygenFlow,
													notes: serviceNote,
													status: "active"
												}),
												className: "w-full bg-sky-600 text-white font-black rounded-xl h-11",
												children: serviceSaving ? "Saving..." : "Start Oxygen"
											})
										]
									}) : null,
									serviceModal === "IV Fluids" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-3",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "grid grid-cols-2 gap-3",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
													className: "text-xs font-black",
													children: "Fluid"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
													value: ivFluid,
													onValueChange: setIvFluid,
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
														className: "h-10 bg-white font-bold",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: [
														"Normal Saline 0.9%",
														"Ringer's Lactate",
														"Dextrose 5%",
														"Dextrose Saline",
														"Plasma"
													].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
														value: t,
														children: t
													}, t)) })]
												})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
													className: "text-xs font-black",
													children: "Rate"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
													value: ivRate,
													onValueChange: setIvRate,
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
														className: "h-10 bg-white font-bold",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: [
														"50 ml/hr",
														"100 ml/hr",
														"150 ml/hr",
														"200 ml/hr",
														"Bolus"
													].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
														value: t,
														children: t
													}, t)) })]
												})] })]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
												value: serviceNote,
												onFocus: () => setVoiceField("serviceNote"),
												onChange: (e) => setServiceNote(e.target.value),
												placeholder: "Volume, notes...",
												className: "bg-slate-50 font-bold min-h-"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												disabled: serviceSaving,
												onClick: () => saveGenericService("IV Fluids", ivFluid + " | " + ivRate + " | " + serviceNote, "hospital_iv_fluids", {
													hospital_id: hospitalId,
													hospital_patient_id: selected.patient ? selected.patient.id : null,
													encounter_id: selected.id,
													fluid: ivFluid,
													rate: ivRate,
													notes: serviceNote,
													status: "running"
												}),
												className: "w-full bg-blue-600 text-white font-black rounded-xl h-11",
												children: serviceSaving ? "Saving..." : "Start IV Fluids"
											})
										]
									}) : null,
									serviceModal === "Immunization" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-3",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "grid grid-cols-2 md:grid-cols-3 gap-3",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
														className: "text-xs font-black",
														children: "Vaccine"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
														value: immVaccine,
														onValueChange: onVaccineChange,
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
															className: "h-10 bg-white font-bold",
															children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: VACCINES.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
															value: t.n,
															children: t.n
														}, t.n)) })]
													})] }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
														className: "text-xs font-black",
														children: "Dose No"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
														value: immDose,
														onValueChange: setImmDose,
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
															className: "h-10 bg-white font-bold",
															children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: [
															"Dose 1",
															"Dose 2",
															"Dose 3",
															"Booster 1",
															"Booster 2"
														].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
															value: t,
															children: t
														}, t)) })]
													})] }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
														className: "text-xs font-black",
														children: "Date Given"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
														type: "date",
														value: immDate,
														onChange: (e) => setImmDate(e.target.value),
														className: "h-10 bg-slate-50 font-bold"
													})] }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
														className: "text-xs font-black",
														children: "Next Dose Date"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
														type: "date",
														value: immNext,
														onChange: (e) => setImmNext(e.target.value),
														className: "h-10 bg-amber-50 font-black"
													})] }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
														className: "text-xs font-black",
														children: "Batch No"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
														value: immBatch,
														onChange: (e) => setImmBatch(e.target.value),
														placeholder: "Batch",
														className: "h-10 bg-slate-50 font-bold"
													})] }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
														className: "text-xs font-black",
														children: "Site"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
														value: immSite,
														onValueChange: setImmSite,
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
															className: "h-10 bg-white font-bold",
															children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: [
															"Left Deltoid",
															"Right Deltoid",
															"Left Thigh",
															"Right Thigh",
															"Left Arm",
															"Right Arm"
														].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
															value: t,
															children: t
														}, t)) })]
													})] })
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
												value: serviceNote,
												onFocus: () => setVoiceField("serviceNote"),
												onChange: (e) => setServiceNote(e.target.value),
												placeholder: "Notes...",
												className: "bg-slate-50 font-bold min-h-"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												disabled: serviceSaving,
												onClick: saveImmunization,
												className: "w-full bg-emerald-600 text-white font-black rounded-xl h-11",
												children: serviceSaving ? "Saving..." : "Record Dose Given"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "rounded-xl border overflow-hidden",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "bg-slate-50 px-3 py-2 text- font-black",
													children: [
														"Immunization History (",
														immList.length,
														")"
													]
												}), immList.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "p-3 text- text-slate-500",
													children: "No immunization yet."
												}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "overflow-x-auto",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
														className: "w-full text-",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
															className: "bg-slate-50",
															children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
																	className: "text-left p-2",
																	children: "Vaccine"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
																	className: "text-left p-2",
																	children: "Dose"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
																	className: "text-left p-2",
																	children: "Date Given"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
																	className: "text-left p-2",
																	children: "Next Dose"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
																	className: "text-left p-2",
																	children: "Status"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
																	className: "text-left p-2",
																	children: "Batch / Site"
																})
															] })
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: immList.map((r, i) => {
															const nxt = r.next_dose_date || r.next_due_date || "";
															const overdue = nxt && new Date(nxt) < /* @__PURE__ */ new Date();
															const dueSoon = nxt && !overdue && new Date(nxt).getTime() - Date.now() < 168 * 3600 * 1e3;
															return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
																className: "border-t",
																children: [
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
																		className: "p-2 font-bold",
																		children: r.vaccine_name || r.vaccine
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
																		className: "p-2",
																		children: r.dose_number || r.dose
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
																		className: "p-2",
																		children: r.date_given ? new Date(r.date_given).toLocaleDateString() : "-"
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
																		className: "p-2 font-black text-amber-700",
																		children: nxt ? new Date(nxt).toLocaleDateString() : "-"
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
																		className: "p-2",
																		children: overdue ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
																			className: "bg-red-600 text-white text-",
																			children: "OVERDUE"
																		}) : dueSoon ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
																			className: "bg-amber-500 text-white text-",
																			children: "DUE SOON"
																		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
																			className: "bg-emerald-600 text-white text-",
																			children: "GIVEN - NEXT DUE"
																		})
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
																		className: "p-2",
																		children: [
																			r.batch_number || "-",
																			" / ",
																			r.site || "-"
																		]
																	})
																]
															}, r.id || i);
														}) })]
													})
												})]
											})
										]
									}) : null,
									serviceModal === "Antenatal" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-4",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "rounded-2xl bg-pink-50 border-2 border-pink-200 p-3 flex justify-between gap-2 flex-wrap",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "font-black text-pink-800 text-sm",
													children: ["Antenatal Visit - ", pat.full_name]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-xs font-bold text-pink-700",
													children: [
														"Visit ",
														ancList && ancList.length ? ancList.length + 1 : 1,
														" - Fill all sections - Next visit is auto set to 4 weeks, change if needed"
													]
												})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "bg-white px-3 py-1 rounded-full text-xs font-black text-pink-700 border border-pink-200",
													children: [
														"ANC - ",
														ancList.length,
														" previous visit(s)"
													]
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "rounded-2xl border-2 border-pink-200 overflow-hidden",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "bg-pink-600 text-white px-3 py-2 text-xs font-black",
													children: "1 - Pregnancy History - Fill once, it carries to next visit"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "p-3 grid grid-cols-2 md:grid-cols-3 gap-3",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
															className: "text-xs font-black",
															children: "Visit Date"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
															type: "date",
															value: ancDate,
															onChange: (e) => setAncDate(e.target.value),
															className: "h-10 bg-slate-50 font-bold"
														})] }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
															className: "text-xs font-black",
															children: "LMP - Last Period"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
															type: "date",
															value: ancLMP,
															onChange: (e) => onAncLMPChange(e.target.value),
															className: "h-10 bg-slate-50 font-bold"
														})] }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
															className: "text-xs font-black",
															children: "EDD - Auto from LMP"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
															value: ancEDD,
															readOnly: true,
															placeholder: "Auto from LMP",
															className: "h-10 bg-amber-50 font-black"
														})] }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
															className: "text-xs font-black",
															children: "Gravida"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
															value: ancGravida,
															onChange: (e) => setAncGravida(e.target.value),
															placeholder: "e.g. 2",
															className: "h-10 bg-slate-50 font-bold"
														})] }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
															className: "text-xs font-black",
															children: "Para"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
															value: ancPara,
															onChange: (e) => setAncPara(e.target.value),
															placeholder: "e.g. 1",
															className: "h-10 bg-slate-50 font-bold"
														})] }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
															className: "text-xs font-black",
															children: "Alive"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
															value: ancAlive,
															onChange: (e) => setAncAlive(e.target.value),
															placeholder: "e.g. 1",
															className: "h-10 bg-slate-50 font-bold"
														})] }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
															className: "text-xs font-black",
															children: "Abortions"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
															value: ancAbortions,
															onChange: (e) => setAncAbortions(e.target.value),
															placeholder: "e.g. 0",
															className: "h-10 bg-slate-50 font-bold"
														})] }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
															className: "text-xs font-black",
															children: "Blood Group"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
															value: ancBloodGroup,
															onValueChange: setAncBloodGroup,
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
																className: "h-10 bg-white font-bold",
																children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: [
																"Unknown",
																"O+",
																"O-",
																"A+",
																"A-",
																"B+",
																"B-",
																"AB+",
																"AB-"
															].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
																value: t,
																children: t
															}, t)) })]
														})] }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "md:col-span-2",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
																className: "text-xs font-black",
																children: "Previous Complications"
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
																value: ancPrevComplications,
																onChange: (e) => setAncPrevComplications(e.target.value),
																placeholder: "e.g. Previous CS, hypertension, bleeding",
																className: "h-10 bg-slate-50 font-bold"
															})]
														})
													]
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "rounded-2xl border-2 border-blue-200 overflow-hidden",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "bg-blue-600 text-white px-3 py-2 text-xs font-black",
													children: "2 - Screening - Labs"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "p-3 grid grid-cols-2 md:grid-cols-3 gap-3",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
															className: "text-xs font-black",
															children: "Hb"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
															value: ancHb,
															onChange: (e) => setAncHb(e.target.value),
															placeholder: "e.g. 11.2",
															className: "h-10 bg-slate-50 font-bold"
														})] }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
															className: "text-xs font-black",
															children: "Urine"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
															value: ancUrine,
															onValueChange: setAncUrine,
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
																className: "h-10 bg-white font-bold",
																children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: [
																"Nil",
																"Protein +",
																"Protein ++",
																"Glucose +",
																"Blood +"
															].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
																value: t,
																children: t
															}, t)) })]
														})] }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
															className: "text-xs font-black",
															children: "HIV"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
															value: ancHIV,
															onValueChange: setAncHIV,
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
																className: "h-10 bg-white font-bold",
																children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: [
																"Not Done",
																"Negative",
																"Positive"
															].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
																value: t,
																children: t
															}, t)) })]
														})] }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
															className: "text-xs font-black",
															children: "Syphilis"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
															value: ancSyphilis,
															onValueChange: setAncSyphilis,
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
																className: "h-10 bg-white font-bold",
																children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: [
																"Not Done",
																"Negative",
																"Positive"
															].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
																value: t,
																children: t
															}, t)) })]
														})] }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
															className: "text-xs font-black",
															children: "Hepatitis B"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
															value: ancHepB,
															onValueChange: setAncHepB,
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
																className: "h-10 bg-white font-bold",
																children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: [
																"Not Done",
																"Negative",
																"Positive"
															].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
																value: t,
																children: t
															}, t)) })]
														})] })
													]
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "rounded-2xl border-2 border-emerald-200 overflow-hidden",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "bg-emerald-600 text-white px-3 py-2 text-xs font-black",
													children: "3 - Today Examination - From Nurse vitals where available"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "p-3 grid grid-cols-2 md:grid-cols-3 gap-3",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
															className: "text-xs font-black",
															children: "Gestational Age"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
															value: ancGA,
															onChange: (e) => setAncGA(e.target.value),
															placeholder: "e.g. 28 weeks - auto from LMP",
															className: "h-10 bg-slate-50 font-bold"
														})] }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
															className: "text-xs font-black",
															children: "BP"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
															value: ancBP,
															onChange: (e) => setAncBP(e.target.value),
															placeholder: "120/80",
															className: "h-10 bg-slate-50 font-bold"
														})] }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
															className: "text-xs font-black",
															children: "Weight kg"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
															value: ancWeight,
															onChange: (e) => setAncWeight(e.target.value),
															placeholder: "kg",
															className: "h-10 bg-slate-50 font-bold"
														})] }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
															className: "text-xs font-black",
															children: "Height cm"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
															value: ancHeight,
															onChange: (e) => setAncHeight(e.target.value),
															placeholder: "cm",
															className: "h-10 bg-slate-50 font-bold"
														})] }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
															className: "text-xs font-black",
															children: "Fundal Height"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
															value: ancFundalHeight,
															onChange: (e) => setAncFundalHeight(e.target.value),
															placeholder: "e.g. 28 cm",
															className: "h-10 bg-slate-50 font-bold"
														})] }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
															className: "text-xs font-black",
															children: "Presentation"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
															value: ancPresentation,
															onValueChange: setAncPresentation,
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
																className: "h-10 bg-white font-bold",
																children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: [
																"Cephalic",
																"Breech",
																"Transverse",
																"Unstable"
															].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
																value: t,
																children: t
															}, t)) })]
														})] }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
															className: "text-xs font-black",
															children: "Fetal Heart Rate"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
															value: ancFHR,
															onChange: (e) => setAncFHR(e.target.value),
															placeholder: "140 bpm",
															className: "h-10 bg-slate-50 font-bold"
														})] }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
															className: "text-xs font-black",
															children: "Fetal Movement"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
															value: ancFetalMovement,
															onValueChange: setAncFetalMovement,
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
																className: "h-10 bg-white font-bold",
																children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: [
																"Present",
																"Reduced",
																"Absent"
															].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
																value: t,
																children: t
															}, t)) })]
														})] }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
															className: "text-xs font-black",
															children: "Pallor"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
															value: ancPallor,
															onValueChange: setAncPallor,
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
																className: "h-10 bg-white font-bold",
																children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: ["No", "Yes"].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
																value: t,
																children: t
															}, t)) })]
														})] }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
															className: "text-xs font-black",
															children: "Oedema"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
															value: ancOedema,
															onValueChange: setAncOedema,
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
																className: "h-10 bg-white font-bold",
																children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: [
																"No",
																"Legs",
																"Face",
																"Generalised"
															].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
																value: t,
																children: t
															}, t)) })]
														})] })
													]
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "rounded-2xl border-2 border-amber-200 overflow-hidden",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "bg-amber-500 text-white px-3 py-2 text-xs font-black",
													children: "4 - Care Given Today + Next Appointment"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "p-3 grid grid-cols-2 md:grid-cols-3 gap-3",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
															className: "text-xs font-black",
															children: "Tetanus - TT"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
															value: ancTetanus,
															onValueChange: setAncTetanus,
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
																className: "h-10 bg-white font-bold",
																children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: [
																"TT1",
																"TT2",
																"TT3",
																"TT4",
																"TT5",
																"Booster"
															].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
																value: t,
																children: t
															}, t)) })]
														})] }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
															className: "text-xs font-black",
															children: "IPTp - SP"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
															value: ancIPTp,
															onValueChange: setAncIPTp,
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
																className: "h-10 bg-white font-bold",
																children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: [
																"SP Dose 1",
																"SP Dose 2",
																"SP Dose 3",
																"Not Given"
															].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
																value: t,
																children: t
															}, t)) })]
														})] }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
															className: "text-xs font-black",
															children: "Iron / Folate"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
															value: ancIronFolate,
															onValueChange: setAncIronFolate,
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
																className: "h-10 bg-white font-bold",
																children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: ["Given", "Not Given"].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
																value: t,
																children: t
															}, t)) })]
														})] }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
															className: "text-xs font-black",
															children: "Next Visit"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
															type: "date",
															value: ancNext,
															onChange: (e) => setAncNext(e.target.value),
															className: "h-10 bg-amber-50 font-black"
														})] })
													]
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-3",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
														className: "text-xs font-black",
														children: "Complaints Today"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
														value: ancComplaints,
														onChange: (e) => setAncComplaints(e.target.value),
														placeholder: "e.g. No complaints, headache, swelling...",
														className: "min-h- text-sm bg-white border-2 border-pink-200 rounded-2xl p-3"
													})] }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
														className: "text-xs font-black",
														children: "Examination Notes"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
														value: ancExam,
														onChange: (e) => setAncExam(e.target.value),
														placeholder: "Examination findings...",
														className: "min-h- text-sm bg-white border-2 border-pink-200 rounded-2xl p-3"
													})] }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
														className: "text-xs font-black",
														children: "Plan"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
														value: ancPlan,
														onChange: (e) => setAncPlan(e.target.value),
														placeholder: "Plan, advice, drugs, referral...",
														className: "min-h- text-sm bg-white border-2 border-pink-200 rounded-2xl p-3"
													})] }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
														className: "text-xs font-black",
														children: "General Notes - Voice Fill"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
														value: serviceNote,
														onFocus: () => setVoiceField("serviceNote"),
														onChange: (e) => setServiceNote(e.target.value),
														placeholder: "Type or dictate here...",
														className: "min-h- text-sm bg-white border-2 border-pink-200 rounded-2xl p-3"
													})] })
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
												disabled: serviceSaving,
												onClick: saveAntenatal,
												className: "w-full bg-pink-600 text-white font-black rounded-xl h-11",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Baby, { className: "w-4 h-4 mr-1" }), serviceSaving ? "Saving..." : "Save ANC Visit"]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "rounded-xl border overflow-hidden",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "bg-slate-50 px-3 py-2 text-xs font-black",
													children: [
														"Antenatal Visits (",
														ancList.length,
														") - Newest first"
													]
												}), ancList.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "p-3 text-xs text-slate-500",
													children: "No ANC visit yet."
												}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "p-3 bg-pink-50 text-xs font-bold text-pink-800 border-b",
													children: [
														"Last pregnancy: LMP ",
														(ancList[0] || {}).lmp || "-",
														" - EDD ",
														(ancList[0] || {}).edd || "-",
														" - Gravida ",
														(ancList[0] || {}).gravida || "-",
														" - Para ",
														(ancList[0] || {}).para || "-",
														" - Alive ",
														(ancList[0] || {}).alive || "-",
														" - Blood ",
														(ancList[0] || {}).blood_group || "-"
													]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "overflow-x-auto",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
														className: "w-full text-xs",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
															className: "bg-slate-50",
															children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
																	className: "text-left p-2",
																	children: "Visit Date"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
																	className: "text-left p-2",
																	children: "Visit"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
																	className: "text-left p-2",
																	children: "GA"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
																	className: "text-left p-2",
																	children: "BP"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
																	className: "text-left p-2",
																	children: "Weight"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
																	className: "text-left p-2",
																	children: "Hb"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
																	className: "text-left p-2",
																	children: "FHR"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
																	className: "text-left p-2",
																	children: "Fundal"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
																	className: "text-left p-2",
																	children: "Presentation"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
																	className: "text-left p-2",
																	children: "Next Visit"
																})
															] })
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: ancList.map((r, i) => {
															const _r = r || {};
															return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
																className: "border-t",
																children: [
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
																		className: "p-2 font-bold",
																		children: _r.visit_date ? new Date(_r.visit_date).toLocaleDateString() : "-"
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
																		className: "p-2",
																		children: _r.visit_no || ancList.length - i
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
																		className: "p-2",
																		children: _r.gestational_age || "-"
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
																		className: "p-2",
																		children: _r.bp || _r.blood_pressure || "-"
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
																		className: "p-2",
																		children: _r.weight_kg || _r.weight || "-"
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
																		className: "p-2",
																		children: _r.hb || _r.haemoglobin || "-"
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
																		className: "p-2",
																		children: _r.fetal_heart_rate || _r.fetal_heart || "-"
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
																		className: "p-2",
																		children: _r.fundal_height || "-"
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
																		className: "p-2",
																		children: _r.presentation || "-"
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
																		className: "p-2 font-black text-amber-700",
																		children: _r.next_visit_date || _r.next_appointment ? new Date(_r.next_visit_date || _r.next_appointment).toLocaleDateString() : "-"
																	})
																]
															}, _r.id || i);
														}) })]
													})
												})] })]
											})
										]
									}) : null,
									serviceModal === "Nebulization" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-3",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "grid grid-cols-2 gap-3",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
													className: "text-xs font-black",
													children: "Nebuliser Drug"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
													value: nebDrug,
													onValueChange: setNebDrug,
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
														className: "h-10 bg-white font-bold",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: [
														"Salbutamol",
														"Budesonide",
														"Salbutamol + Ipratropium",
														"Normal Saline"
													].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
														value: t,
														children: t
													}, t)) })]
												})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
													className: "text-xs font-black",
													children: "Dose"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
													value: nebDose,
													onValueChange: setNebDose,
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
														className: "h-10 bg-white font-bold",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: [
														"2.5mg",
														"5mg",
														"0.5mg",
														"1mg"
													].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
														value: t,
														children: t
													}, t)) })]
												})] })]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
												value: serviceNote,
												onFocus: () => setVoiceField("serviceNote"),
												onChange: (e) => setServiceNote(e.target.value),
												placeholder: "Duration, response...",
												className: "bg-slate-50 font-bold min-h-"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												disabled: serviceSaving,
												onClick: () => saveGenericService("Nebulization", nebDrug + " " + nebDose + " | " + serviceNote, "hospital_nebulization_orders", {
													hospital_id: hospitalId,
													hospital_patient_id: selected.patient ? selected.patient.id : null,
													encounter_id: selected.id,
													drug: nebDrug,
													dose: nebDose,
													notes: serviceNote,
													status: "given"
												}),
												className: "w-full bg-cyan-600 text-white font-black rounded-xl h-11",
												children: serviceSaving ? "Saving..." : "Give Nebulization"
											})
										]
									}) : null,
									serviceModal === "Wound Dressing" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-3",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "grid grid-cols-2 gap-3",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
														className: "text-xs font-black",
														children: "Wound Site"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
														value: woundSite,
														onChange: (e) => setWoundSite(e.target.value),
														placeholder: "e.g. Left leg",
														className: "h-10 bg-slate-50 font-bold"
													})] }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
														className: "text-xs font-black",
														children: "Wound Type"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
														value: woundType,
														onValueChange: setWoundType,
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
															className: "h-10 bg-white font-bold",
															children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: [
															"Clean Wound",
															"Infected Wound",
															"Surgical Wound",
															"Burn",
															"Ulcer",
															"Laceration"
														].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
															value: t,
															children: t
														}, t)) })]
													})] }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
														className: "text-xs font-black",
														children: "Dressing Type"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
														value: woundDressing,
														onValueChange: setWoundDressing,
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
															className: "h-10 bg-white font-bold",
															children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: [
															"Gauze Dressing",
															"Hydrocolloid",
															"Foam Dressing",
															"Honey Dressing",
															"Silver Dressing"
														].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
															value: t,
															children: t
														}, t)) })]
													})] }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
														className: "text-xs font-black",
														children: "Next Dressing Date"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
														type: "date",
														value: woundNext,
														onChange: (e) => setWoundNext(e.target.value),
														className: "h-10 bg-amber-50 font-black"
													})] })
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
												value: serviceNote,
												onFocus: () => setVoiceField("serviceNote"),
												onChange: (e) => setServiceNote(e.target.value),
												placeholder: "Cleaning, condition, notes...",
												className: "bg-slate-50 font-bold min-h-"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												disabled: serviceSaving,
												onClick: () => saveGenericService("Wound Dressing", woundSite + " | " + woundType + " | " + woundDressing + " | Next: " + woundNext + " | " + serviceNote, "hospital_wound_dressing", {
													hospital_id: hospitalId,
													hospital_patient_id: selected.patient ? selected.patient.id : null,
													encounter_id: selected.id,
													wound_site: woundSite,
													wound_type: woundType,
													dressing_type: woundDressing,
													next_dressing_date: woundNext || null,
													notes: serviceNote,
													status: "done"
												}),
												className: "w-full bg-amber-600 text-white font-black rounded-xl h-11",
												children: serviceSaving ? "Saving..." : "Save Wound Dressing"
											})
										]
									}) : null,
									serviceModal && ![
										"Admission",
										"Oxygen",
										"IV Fluids",
										"Immunization",
										"Antenatal",
										"Nebulization",
										"Wound Dressing"
									].includes(serviceModal) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-3",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text- font-bold text-slate-600",
												children: [
													"Order ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: serviceModal }),
													" for ",
													pat.full_name
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
												value: serviceNote,
												onFocus: () => setVoiceField("serviceNote"),
												onChange: (e) => setServiceNote(e.target.value),
												placeholder: "Details...",
												className: "bg-slate-50 font-bold min-h-"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												disabled: serviceSaving,
												onClick: () => {
													const _g = getGenericServiceInsert(serviceModal, serviceNote || serviceModal);
													return saveGenericService(serviceModal, serviceNote || serviceModal, _g.table, _g.payload);
												},
												className: "w-full bg-violet-600 text-white font-black rounded-xl h-11",
												children: serviceSaving ? "Saving..." : "Order " + serviceModal
											})
										]
									}) : null
								]
							})
						}) : null,
						searchPatientModal,
						seenTodayDetailModal
					]
				})
			})
		})
	});
}
//#endregion
export { DoctorDashboard as component, parseLabReportClean };
