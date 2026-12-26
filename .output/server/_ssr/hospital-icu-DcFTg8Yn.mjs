import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { w as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { Fr as Activity, H as ShieldCheck, J as Search, ct as Printer, f as Users, i as Wind, k as Stethoscope, kn as Download, n as X, nt as RefreshCw, un as HeartPulse, ut as Plus, vr as BedDouble, x as TriangleAlert, zn as ClipboardList } from "../_libs/lucide-react.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as useHospital } from "./use-hospital-D5MGPrJt.mjs";
import { t as HospitalPortalShell } from "./portal-shell-CyNoSeEL.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-icu-DcFTg8Yn.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var IcuErrorBoundary = class extends import_react.Component {
	state = { error: null };
	static getDerivedStateFromError(error) {
		return { error };
	}
	componentDidCatch() {}
	render() {
		if (this.state.error) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "w-full min-h-screen bg-[#FFF1F2] p-4",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "max-w-2xl mx-auto bg-white rounded-2xl border border-[#FECDD3] p-6 mt-10 text-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "font-black text-[#0F2A44] text-lg",
						children: "🚨 ICU had a problem loading"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-gray-500 mt-2",
						children: "The page did not crash. Tap Try Again to reload the unit."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-[#DC2626] mt-2 break-words",
						children: String(this.state.error?.message || this.state.error || "Unknown error")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => {
							this.setState({ error: null });
							window.location.reload();
						},
						className: "bg-[#DC2626] text-white px-6 py-2.5 rounded-full text-sm font-bold mt-4",
						children: "Try Again"
					})
				]
			})
		});
		return this.props.children;
	}
};
function IcuWithBoundary() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IcuErrorBoundary, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ICUPage, {}) });
}
var UNITS = [
	{
		id: "adult_icu",
		name: "Adult ICU",
		short: "ICU",
		beds: 8,
		bedStart: 1,
		color: "#DC2626",
		bg: "#FEF2F2",
		icon: "🚨",
		hint: "Medical + Surgical intensive care • Beds 1–8"
	},
	{
		id: "hdu",
		name: "HDU / Step-Down",
		short: "HDU",
		beds: 6,
		bedStart: 9,
		color: "#EA580C",
		bg: "#FFF7ED",
		icon: "💓",
		hint: "High dependency, step-down from ICU • Beds 9–14"
	},
	{
		id: "picu",
		name: "Paediatric ICU",
		short: "PICU",
		beds: 4,
		bedStart: 15,
		color: "#D97706",
		bg: "#FFFBEB",
		icon: "🧒",
		hint: "Children 1 month – 16 years • Beds 15–18"
	},
	{
		id: "nicu",
		name: "Neonatal ICU",
		short: "NICU",
		beds: 6,
		bedStart: 19,
		color: "#DB2777",
		bg: "#FDF2F8",
		icon: "👶",
		hint: "Newborn intensive care + incubators • Beds 19–24"
	},
	{
		id: "ccu",
		name: "Cardiac ICU",
		short: "CCU",
		beds: 4,
		bedStart: 25,
		color: "#7C3AED",
		bg: "#F5F3FF",
		icon: "🫀",
		hint: "MI, arrhythmia, post-cath / cardiac surgery • Beds 25–28"
	},
	{
		id: "neuro",
		name: "Neuro ICU",
		short: "NEURO",
		beds: 4,
		bedStart: 29,
		color: "#0056D2",
		bg: "#EFF6FF",
		icon: "🧠",
		hint: "Stroke, head injury, neurosurgery • Beds 29–32"
	},
	{
		id: "burns",
		name: "Burns ICU",
		short: "BICU",
		beds: 2,
		bedStart: 33,
		color: "#B45309",
		bg: "#FEF3C7",
		icon: "🔥",
		hint: "Major burns, inhalation injury • Beds 33–34"
	},
	{
		id: "isolation",
		name: "Isolation ICU",
		short: "ISO",
		beds: 2,
		bedStart: 35,
		color: "#475569",
		bg: "#F1F5F9",
		icon: "😷",
		hint: "Airborne / contact isolation, negative pressure • Beds 35–36"
	}
];
var SOURCES = [
	"Emergency / A&E",
	"Theatre / OT Recovery",
	"General Ward",
	"Male Ward",
	"Female Ward",
	"Maternity Ward",
	"Paediatric Ward",
	"HDU",
	"External Referral",
	"Direct Admission"
];
var ACUITY = [
	{
		id: "critical",
		label: "🔴 CRITICAL",
		color: "#DC2626",
		bg: "#FEF2F2"
	},
	{
		id: "high",
		label: "🟠 HIGH",
		color: "#EA580C",
		bg: "#FFF7ED"
	},
	{
		id: "moderate",
		label: "🟡 MODERATE",
		color: "#D97706",
		bg: "#FFFBEB"
	},
	{
		id: "stable",
		label: "🟢 STABLE",
		color: "#059669",
		bg: "#ECFDF5"
	}
];
var VENT_MODES = [
	"SIMV",
	"AC / CMV",
	"PSV / CPAP",
	"BiPAP / NIV",
	"HFNC",
	"T-Piece / Weaning",
	"Room Air"
];
var INFUSIONS = [
	"Noradrenaline",
	"Adrenaline",
	"Dopamine",
	"Dobutamine",
	"Vasopressin",
	"Insulin",
	"Morphine",
	"Fentanyl",
	"Midazolam",
	"Propofol",
	"Ketamine",
	"Dexmedetomidine",
	"Amiodarone",
	"Magnesium Sulphate",
	"Potassium Chloride",
	"Heparin",
	"Other"
];
var DEVICES = [
	"Endotracheal Tube (ETT)",
	"Tracheostomy",
	"Central Venous Catheter (CVC)",
	"Arterial Line",
	"Urinary Catheter (Foley)",
	"Nasogastric Tube (NG)",
	"Chest Drain",
	"Dialysis Catheter",
	"Peripheral IV Line",
	"ICP Monitor",
	"EVD / Ventricular Drain",
	"Wound Drain",
	"Other"
];
var EQUIP_TYPES = [
	"Ventilator",
	"Patient Monitor",
	"Infusion Pump",
	"Syringe Driver",
	"Defibrillator",
	"Suction Machine",
	"Dialysis / CRRT Machine",
	"Incubator",
	"Radiant Warmer",
	"ECG Machine",
	"Blood Gas Analyser",
	"ICU Bed (Electric)",
	"Patient Warmer",
	"Other"
];
var BUNDLE = [
	"F — Feeding started / reviewed",
	"A — Analgesia adequate",
	"S — Sedation hold / RASS target",
	"T — Thromboprophylaxis (VTE) given",
	"H — Head of bed 30–45°",
	"U — Ulcer prophylaxis (PPI)",
	"G — Glucose control checked",
	"S — Spontaneous breathing trial",
	"B — Bowel care / chart",
	"I — Indwelling lines reviewed",
	"D — De-escalation of antibiotics"
];
var num = (v) => {
	const n = Number(v);
	return Number.isFinite(n) ? n : 0;
};
var nn = (v) => {
	const n = Number(v);
	return v === "" || v === null || v === void 0 || !Number.isFinite(n) ? null : n;
};
var fmtDT = (iso) => {
	if (!iso) return "—";
	try {
		return new Date(iso).toLocaleString("en-NG", {
			day: "2-digit",
			month: "short",
			hour: "2-digit",
			minute: "2-digit"
		});
	} catch {
		return String(iso);
	}
};
var fmtD = (iso) => {
	if (!iso) return "—";
	try {
		return new Date(iso).toLocaleDateString("en-NG", {
			day: "2-digit",
			month: "short",
			year: "numeric"
		});
	} catch {
		return String(iso).slice(0, 10);
	}
};
var ageOf = (dob) => {
	if (!dob) return "—";
	const d = new Date(dob);
	if (isNaN(d.getTime())) return "—";
	const now = /* @__PURE__ */ new Date();
	let a = now.getFullYear() - d.getFullYear();
	const m = now.getMonth() - d.getMonth();
	if (m < 0 || m === 0 && now.getDate() < d.getDate()) a--;
	return a < 1 ? `${Math.max(0, Math.round((now.getTime() - d.getTime()) / 864e5))} days` : `${a} yrs`;
};
var daysSince = (iso) => iso ? Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 864e5)) : 0;
var hoursSince = (iso) => iso ? Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 36e5)) : 0;
var unitOf = (id) => UNITS.find((u) => u.id === id) || UNITS[0];
var acuityOf = (id) => ACUITY.find((a) => a.id === id) || ACUITY[2];
function news2(o) {
	let s = 0;
	const rr = nn(o.respiratory_rate), spo2 = nn(o.spo2_percent), sbp = nn(o.systolic_bp), hr = nn(o.pulse_bpm), temp = nn(o.temperature_c);
	if (rr !== null) s += rr <= 8 || rr >= 25 ? 3 : rr >= 21 ? 2 : rr <= 11 ? 1 : 0;
	if (spo2 !== null) s += spo2 <= 91 ? 3 : spo2 <= 93 ? 2 : spo2 <= 95 ? 1 : 0;
	if (o.on_oxygen) s += 2;
	if (sbp !== null) s += sbp <= 90 || sbp >= 220 ? 3 : sbp <= 100 ? 2 : sbp <= 110 ? 1 : 0;
	if (hr !== null) s += hr <= 40 || hr >= 131 ? 3 : hr >= 111 ? 2 : hr <= 50 || hr >= 91 ? 1 : 0;
	if (temp !== null) s += temp <= 35 ? 3 : temp >= 39.1 ? 2 : temp <= 36 || temp >= 38.1 ? 1 : 0;
	if (String(o.consciousness || "Alert") !== "Alert") s += 3;
	if (s >= 7) return {
		score: s,
		band: "HIGH — Emergency response",
		color: "#DC2626",
		bg: "#FEF2F2"
	};
	if (s >= 5) return {
		score: s,
		band: "MEDIUM — Urgent review",
		color: "#EA580C",
		bg: "#FFF7ED"
	};
	if (s >= 1) return {
		score: s,
		band: "LOW-MEDIUM — Ward review",
		color: "#D97706",
		bg: "#FFFBEB"
	};
	return {
		score: s,
		band: "LOW — Routine",
		color: "#059669",
		bg: "#ECFDF5"
	};
}
function exportCsv(filename, rows, headers) {
	try {
		const esc = (v) => `"${String(v ?? "").replace(/"/g, "\"\"")}"`;
		const blob = new Blob([[headers.map(esc).join(","), ...rows.map((r) => r.map(esc).join(","))].join("\n")], { type: "text/csv;charset=utf-8;" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = filename;
		a.click();
		setTimeout(() => URL.revokeObjectURL(url), 1e3);
	} catch {
		toast.error("Could not export CSV");
	}
}
var inp = "w-full border border-[#CBD5E1] rounded-lg px-2.5 py-2 text-xs bg-white outline-none focus:border-[#DC2626]";
var lbl = "block text-[11px] font-bold text-[#334155] mb-1";
function F({ label, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
		className: lbl,
		children: label
	}), children] });
}
function KPI({ icon, label, value, sub, color, bg, onClick }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		onClick,
		className: "text-left rounded-2xl border p-3.5 w-full",
		style: {
			background: bg,
			borderColor: color + "55"
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "text-[11px] font-black uppercase tracking-wide",
				style: { color },
				children: [
					icon,
					" ",
					label
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "text-2xl font-black text-[#0F2A44] mt-1",
				children: value
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "text-[11px] text-gray-600 mt-0.5",
				children: sub
			})
		]
	});
}
function Section({ title, color, children, right }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "bg-white rounded-2xl border border-[#E2E8F0] p-4 mt-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex justify-between items-center flex-wrap gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "font-black text-[#0F2A44] text-sm",
				style: { color: color || "#0F2A44" },
				children: title
			}), right]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-3",
			children
		})]
	});
}
function ICUPage() {
	const navigate = useNavigate();
	const ctx = useHospital() || {};
	const hospitalId = ctx.hospital?.id ?? null;
	const staffName = ctx?.staff?.full_name || ctx?.staff?.name || ctx?.profile?.full_name || ctx?.user?.email || "ICU Team";
	const [tab, setTab] = (0, import_react.useState)("dashboard");
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [busy, setBusy] = (0, import_react.useState)("");
	const [sqlMissing, setSqlMissing] = (0, import_react.useState)(false);
	const [search, setSearch] = (0, import_react.useState)("");
	const [unitFilter, setUnitFilter] = (0, import_react.useState)("ALL");
	const [bedsDb, setBedsDb] = (0, import_react.useState)([]);
	const [icuAdm, setIcuAdm] = (0, import_react.useState)([]);
	const [history, setHistory] = (0, import_react.useState)([]);
	const [patMap, setPatMap] = (0, import_react.useState)({});
	const [encMap, setEncMap] = (0, import_react.useState)({});
	const [obs, setObs] = (0, import_react.useState)([]);
	const [vents, setVents] = (0, import_react.useState)([]);
	const [infusions, setInfusions] = (0, import_react.useState)([]);
	const [fluids, setFluids] = (0, import_react.useState)([]);
	const [devices, setDevices] = (0, import_react.useState)([]);
	const [notes, setNotes] = (0, import_react.useState)([]);
	const [scores, setScores] = (0, import_react.useState)([]);
	const [orders, setOrders] = (0, import_react.useState)([]);
	const [equipment, setEquipment] = (0, import_react.useState)([]);
	const [roster, setRoster] = (0, import_react.useState)([]);
	const [staff, setStaff] = (0, import_react.useState)([]);
	const [waiting, setWaiting] = (0, import_react.useState)([]);
	const [rxList, setRxList] = (0, import_react.useState)([]);
	const [diagList, setDiagList] = (0, import_react.useState)([]);
	const [selId, setSelId] = (0, import_react.useState)(null);
	const todayStr = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	const load = (0, import_react.useCallback)(async () => {
		if (!hospitalId) {
			setLoading(false);
			return;
		}
		setLoading(true);
		try {
			const q = (t, cols = "*") => supabase.from(t).select(cols).eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(500);
			const [b, a, h, o, v, inf, fl, dv, nt, sc, od, eq, ro] = await Promise.all([
				q("hospital_icu_beds"),
				supabase.from("hospital_icu_admissions").select("*").eq("hospital_id", hospitalId).eq("status", "active").order("admitted_at", { ascending: true }),
				supabase.from("hospital_icu_admissions").select("*").eq("hospital_id", hospitalId).neq("status", "active").order("discharged_at", { ascending: false }).limit(200),
				q("hospital_icu_observations"),
				q("hospital_icu_ventilator"),
				q("hospital_icu_infusions"),
				q("hospital_icu_fluid_balance"),
				q("hospital_icu_devices"),
				q("hospital_icu_notes"),
				q("hospital_icu_scores"),
				q("hospital_icu_orders"),
				q("hospital_icu_equipment"),
				q("hospital_icu_roster")
			]);
			if (a?.error && String(a.error.message || "").toLowerCase().includes("does not exist")) setSqlMissing(true);
			else setSqlMissing(false);
			setBedsDb(b?.data || []);
			setIcuAdm(a?.data || []);
			setHistory(h?.data || []);
			setObs(o?.data || []);
			setVents(v?.data || []);
			setInfusions(inf?.data || []);
			setFluids(fl?.data || []);
			setDevices(dv?.data || []);
			setNotes(nt?.data || []);
			setScores(sc?.data || []);
			setOrders(od?.data || []);
			setEquipment(eq?.data || []);
			setRoster(ro?.data || []);
			const [pats, encs, st, wait] = await Promise.all([
				supabase.from("hospital_patients").select("id,full_name,mrn,phone,date_of_birth,gender,payer_type,hmo_name,hmo_provider,nhis_id,hmo_enrollee_id,address,next_of_kin_name,next_of_kin_phone").eq("hospital_id", hospitalId).limit(2e3),
				supabase.from("hospital_encounters").select("id,diagnosis,diagnosis_code,chief_complaint,stage,hospital_patient_id,created_at,payer_type").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(1e3),
				supabase.from("hospital_staff").select("id,full_name,staff_code,department_id,role,job_role").eq("hospital_id", hospitalId).limit(500).then((r) => r).catch(() => ({ data: [] })),
				supabase.from("hospital_admissions").select("*").eq("hospital_id", hospitalId).in("status", ["admitted", "observation"]).order("admitted_at", { ascending: false }).limit(200)
			]);
			const pm = {};
			(pats?.data || []).forEach((p) => {
				pm[p.id] = p;
			});
			setPatMap(pm);
			const em = {};
			(encs?.data || []).forEach((e) => {
				em[e.id] = e;
			});
			setEncMap(em);
			setStaff(st?.data || []);
			const icuPatIds = new Set((a?.data || []).map((x) => x.hospital_patient_id));
			setWaiting((wait?.data || []).filter((w) => !icuPatIds.has(w.hospital_patient_id || w.patient_id)));
		} catch (e) {
			toast.error(e?.message || "Could not load ICU");
		}
		setLoading(false);
	}, [hospitalId]);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	(0, import_react.useEffect)(() => {
		if (!hospitalId) return;
		const ch = supabase.channel("icu-live").on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "hospital_icu_admissions",
			filter: `hospital_id=eq.${hospitalId}`
		}, () => load()).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "hospital_icu_observations",
			filter: `hospital_id=eq.${hospitalId}`
		}, () => load()).subscribe();
		const iv = setInterval(load, 3e4);
		return () => {
			try {
				supabase.removeChannel(ch);
			} catch {}
			clearInterval(iv);
		};
	}, [hospitalId, load]);
	const bedBoard = (0, import_react.useMemo)(() => UNITS.flatMap((u) => Array.from({ length: u.beds }, (_, i) => {
		const bedNumber = u.bedStart + i;
		const label = `${u.short}-${String(bedNumber).padStart(2, "0")}`;
		const db = bedsDb.find((x) => x.unit === u.id && String(x.bed_label).toUpperCase() === label.toUpperCase());
		const adm = icuAdm.find((x) => x.unit === u.id && String(x.bed_label || "").toUpperCase() === label.toUpperCase());
		const status = adm ? "occupied" : db?.status || "free";
		return {
			unit: u.id,
			unitName: u.name,
			short: u.short,
			color: u.color,
			bg: u.bg,
			icon: u.icon,
			label,
			bedNumber,
			dbId: db?.id || null,
			status,
			adm: adm || null,
			pat: adm ? patMap[adm.hospital_patient_id] : null,
			notes: db?.notes || ""
		};
	})), [
		bedsDb,
		icuAdm,
		patMap
	]);
	const sel = (0, import_react.useMemo)(() => icuAdm.find((x) => x.id === selId) || null, [icuAdm, selId]);
	const selPat = sel ? patMap[sel.hospital_patient_id] : null;
	const latestObs = (admId) => obs.find((x) => x.icu_admission_id === admId) || null;
	const activeInf = (admId) => infusions.filter((x) => x.icu_admission_id === admId && x.status === "running");
	const kpi = (0, import_react.useMemo)(() => {
		const total = bedBoard.length, occ = bedBoard.filter((b) => b.status === "occupied").length;
		return {
			total,
			occ,
			free: bedBoard.filter((b) => b.status !== "occupied").length,
			vent: icuAdm.filter((a) => a.ventilated).length,
			crit: icuAdm.filter((a) => a.acuity === "critical").length,
			newsHigh: icuAdm.filter((a) => {
				const o = latestObs(a.id);
				return o && num(o.news2_score) >= 7;
			}).length,
			admToday: [...icuAdm, ...history].filter((a) => String(a.admitted_at || "").slice(0, 10) === todayStr).length,
			deathsToday: history.filter((a) => a.status === "dead" && String(a.discharged_at || "").slice(0, 10) === todayStr).length,
			iso: icuAdm.filter((a) => a.isolation_type && a.isolation_type !== "None").length,
			pct: total ? Math.round(occ / total * 100) : 0
		};
	}, [
		bedBoard,
		icuAdm,
		history,
		obs,
		todayStr
	]);
	const filteredPatients = (0, import_react.useMemo)(() => icuAdm.filter((a) => {
		if (unitFilter !== "ALL" && a.unit !== unitFilter) return false;
		if (!search) return true;
		const p = patMap[a.hospital_patient_id];
		return `${p?.full_name || ""} ${p?.mrn || ""} ${a.bed_label || ""} ${a.diagnosis || ""}`.toLowerCase().includes(search.toLowerCase());
	}), [
		icuAdm,
		unitFilter,
		search,
		patMap
	]);
	async function insertRow(table, row, okMsg) {
		setBusy(table);
		try {
			const { error } = await supabase.from(table).insert({
				hospital_id: hospitalId,
				created_by_name: staffName,
				...row
			});
			if (error) throw error;
			toast.success(okMsg);
			await load();
			return true;
		} catch (e) {
			if (String(e?.message || "").toLowerCase().includes("does not exist")) {
				setSqlMissing(true);
				toast.error("ICU tables missing — run hospital-icu.sql in Supabase first");
			} else toast.error(e?.message || "Save failed");
			return false;
		} finally {
			setBusy("");
		}
	}
	async function updateRow(table, id, patch, okMsg) {
		setBusy(table + id);
		try {
			const { error } = await supabase.from(table).update({
				...patch,
				updated_at: (/* @__PURE__ */ new Date()).toISOString()
			}).eq("id", id);
			if (error) throw error;
			toast.success(okMsg);
			await load();
			return true;
		} catch (e) {
			toast.error(e?.message || "Update failed");
			return false;
		} finally {
			setBusy("");
		}
	}
	const [admit, setAdmit] = (0, import_react.useState)({
		patient_id: "",
		encounter_id: "",
		admission_id: "",
		unit: "adult_icu",
		bed_label: "",
		source: "Emergency / A&E",
		indication: "",
		diagnosis: "",
		consultant: "",
		acuity: "critical",
		code_status: "Full Code",
		ventilated: false,
		isolation_type: "None",
		referring_doctor: "",
		notes: ""
	});
	const [patSearch, setPatSearch] = (0, import_react.useState)("");
	const patResults = (0, import_react.useMemo)(() => {
		const q = patSearch.trim().toLowerCase();
		if (q.length < 2) return [];
		return Object.values(patMap).filter((p) => `${p.full_name || ""} ${p.mrn || ""} ${p.phone || ""}`.toLowerCase().includes(q)).slice(0, 12);
	}, [patSearch, patMap]);
	const freeBeds = bedBoard.filter((b) => b.status !== "occupied");
	const bedStatusText = (b) => b.status === "occupied" ? `Occupied — ${b.pat?.full_name || "patient"}` : b.status === "free" ? "Available" : `${b.status} — available to select`;
	async function admitToIcu() {
		if (!admit.patient_id) {
			toast.error("Select a patient first");
			return;
		}
		if (!admit.bed_label) {
			toast.error("Select a bed");
			return;
		}
		const chosenBed = bedBoard.find((b) => b.label === admit.bed_label);
		if (chosenBed?.status === "occupied") {
			toast.error(`Bed ${chosenBed.bedNumber} (${chosenBed.label}) is occupied by ${chosenBed.pat?.full_name || "another patient"} — select an available bed`);
			return;
		}
		if (icuAdm.some((a) => a.hospital_patient_id === admit.patient_id)) {
			toast.error("Patient is already in ICU");
			return;
		}
		setBusy("admit");
		try {
			const { data, error } = await supabase.from("hospital_icu_admissions").insert({
				hospital_id: hospitalId,
				hospital_patient_id: admit.patient_id,
				encounter_id: admit.encounter_id || null,
				admission_id: admit.admission_id || null,
				unit: admit.unit,
				bed_label: admit.bed_label,
				source: admit.source,
				indication: admit.indication,
				diagnosis: admit.diagnosis,
				consultant: admit.consultant,
				acuity: admit.acuity,
				code_status: admit.code_status,
				ventilated: !!admit.ventilated,
				isolation_type: admit.isolation_type,
				referring_doctor: admit.referring_doctor,
				notes: admit.notes,
				status: "active",
				admitted_at: (/* @__PURE__ */ new Date()).toISOString(),
				admitted_by_name: staffName
			}).select("id").single();
			if (error) throw error;
			if (admit.encounter_id) try {
				await supabase.from("hospital_encounters").update({ stage: "icu" }).eq("id", admit.encounter_id);
			} catch {}
			if (admit.admission_id) try {
				await supabase.from("hospital_admissions").update({
					ward_name: unitOf(admit.unit).name,
					ward_type: unitOf(admit.unit).name,
					bed_number: admit.bed_label,
					bed: admit.bed_label,
					status: "admitted"
				}).eq("id", admit.admission_id);
			} catch {}
			try {
				await supabase.from("hospital_icu_beds").upsert({
					hospital_id: hospitalId,
					unit: admit.unit,
					bed_label: admit.bed_label,
					status: "occupied",
					hospital_patient_id: admit.patient_id,
					icu_admission_id: data.id
				}, { onConflict: "hospital_id,unit,bed_label" });
			} catch {}
			toast.success(`Admitted to ${unitOf(admit.unit).name} bed ${admit.bed_label}`);
			setAdmit({
				...admit,
				patient_id: "",
				encounter_id: "",
				admission_id: "",
				bed_label: "",
				indication: "",
				diagnosis: ""
			});
			setPatSearch("");
			await load();
			setSelId(data.id);
			setTab("chart");
		} catch (e) {
			if (String(e?.message || "").toLowerCase().includes("does not exist")) {
				setSqlMissing(true);
				toast.error("ICU tables missing — run hospital-icu.sql first");
			} else toast.error(e?.message || "Admission failed");
		} finally {
			setBusy("");
		}
	}
	const [outcome, setOutcome] = (0, import_react.useState)({
		status: "stepdown",
		destination: "HDU / Step-Down",
		notes: "",
		cause_of_death: ""
	});
	async function dischargeFromIcu() {
		if (!sel) return;
		const st = outcome.status;
		if (!await updateRow("hospital_icu_admissions", sel.id, {
			status: st,
			outcome: st,
			discharge_destination: outcome.destination,
			discharge_notes: outcome.notes,
			cause_of_death: st === "dead" ? outcome.cause_of_death : null,
			discharged_at: (/* @__PURE__ */ new Date()).toISOString(),
			discharged_by_name: staffName
		}, st === "dead" ? "Death recorded in ICU mortality register" : `Patient ${st} — bed ${sel.bed_label} freed`)) return;
		try {
			await supabase.from("hospital_icu_beds").upsert({
				hospital_id: hospitalId,
				unit: sel.unit,
				bed_label: sel.bed_label,
				status: "free",
				hospital_patient_id: null,
				icu_admission_id: null
			}, { onConflict: "hospital_id,unit,bed_label" });
		} catch {}
		if (sel.encounter_id) try {
			const stage = st === "dead" ? "deceased" : st === "discharged" ? "billing" : "admission";
			await supabase.from("hospital_encounters").update({ stage }).eq("id", sel.encounter_id);
		} catch {}
		if (sel.admission_id) try {
			await supabase.from("hospital_admissions").update(st === "stepdown" || st === "transferred" ? {
				ward_name: outcome.destination,
				ward_type: outcome.destination,
				bed_number: "To assign",
				bed: "To assign",
				status: "admitted"
			} : {
				status: st === "dead" ? "deceased" : "discharged",
				discharged_at: (/* @__PURE__ */ new Date()).toISOString(),
				discharge_notes: outcome.notes
			}).eq("id", sel.admission_id);
		} catch {}
		setSelId(null);
		setTab("outcomes");
		await load();
	}
	async function setBedStatus(bed, status) {
		try {
			const { error } = await supabase.from("hospital_icu_beds").upsert({
				hospital_id: hospitalId,
				unit: bed.unit,
				bed_label: bed.label,
				status
			}, { onConflict: "hospital_id,unit,bed_label" });
			if (error) throw error;
			toast.success(`Bed ${bed.label} marked ${status}`);
			await load();
		} catch (e) {
			toast.error(e?.message || "Run hospital-icu.sql first");
		}
	}
	async function moveBed(newBed) {
		if (!sel || !newBed) return;
		const target = bedBoard.find((b) => b.label === newBed);
		if (target?.status === "occupied") {
			toast.error(`Bed ${target.bedNumber} (${target.label}) is occupied by ${target.pat?.full_name || "another patient"} — select an available bed`);
			return;
		}
		const old = sel.bed_label;
		const oldUnit = sel.unit;
		const newUnit = target ? target.unit : sel.unit;
		if (await updateRow("hospital_icu_admissions", sel.id, {
			bed_label: newBed,
			unit: newUnit
		}, `Moved ${old} → ${newBed}${newUnit !== oldUnit ? " (" + unitOf(newUnit).name + ")" : ""}`)) try {
			await supabase.from("hospital_icu_beds").upsert({
				hospital_id: hospitalId,
				unit: oldUnit,
				bed_label: old,
				status: "free",
				hospital_patient_id: null,
				icu_admission_id: null
			}, { onConflict: "hospital_id,unit,bed_label" });
			await supabase.from("hospital_icu_beds").upsert({
				hospital_id: hospitalId,
				unit: newUnit,
				bed_label: newBed,
				status: "occupied",
				hospital_patient_id: sel.hospital_patient_id,
				icu_admission_id: sel.id
			}, { onConflict: "hospital_id,unit,bed_label" });
			if (sel.admission_id) await supabase.from("hospital_admissions").update({
				ward_name: unitOf(newUnit).name,
				ward_type: unitOf(newUnit).name,
				bed_number: newBed,
				bed: newBed
			}).eq("id", sel.admission_id);
		} catch {}
	}
	const [obsForm, setObsForm] = (0, import_react.useState)({
		pulse_bpm: "",
		systolic_bp: "",
		diastolic_bp: "",
		respiratory_rate: "",
		spo2_percent: "",
		temperature_c: "",
		glucose_mmol: "",
		pain_score: "",
		urine_output_ml: "",
		gcs_eye: 4,
		gcs_verbal: 5,
		gcs_motor: 6,
		pupils: "Equal + Reactive",
		consciousness: "Alert",
		on_oxygen: true,
		oxygen_device: "Ventilator",
		fio2_percent: "",
		notes: ""
	});
	const obsNews = news2(obsForm);
	const obsMap = nn(obsForm.systolic_bp) !== null && nn(obsForm.diastolic_bp) !== null ? Math.round((num(obsForm.systolic_bp) + 2 * num(obsForm.diastolic_bp)) / 3) : null;
	const obsGcs = num(obsForm.gcs_eye) + num(obsForm.gcs_verbal) + num(obsForm.gcs_motor);
	async function saveObs() {
		if (!sel) {
			toast.error("Select an ICU patient first");
			return;
		}
		const row = {
			icu_admission_id: sel.id,
			hospital_patient_id: sel.hospital_patient_id,
			encounter_id: sel.encounter_id,
			pulse_bpm: nn(obsForm.pulse_bpm),
			systolic_bp: nn(obsForm.systolic_bp),
			diastolic_bp: nn(obsForm.diastolic_bp),
			map_mmhg: obsMap,
			respiratory_rate: nn(obsForm.respiratory_rate),
			spo2_percent: nn(obsForm.spo2_percent),
			temperature_c: nn(obsForm.temperature_c),
			glucose_mmol: nn(obsForm.glucose_mmol),
			pain_score: nn(obsForm.pain_score),
			urine_output_ml: nn(obsForm.urine_output_ml),
			gcs_eye: num(obsForm.gcs_eye),
			gcs_verbal: num(obsForm.gcs_verbal),
			gcs_motor: num(obsForm.gcs_motor),
			gcs_total: obsGcs,
			pupils: obsForm.pupils,
			consciousness: obsForm.consciousness,
			on_oxygen: !!obsForm.on_oxygen,
			oxygen_device: obsForm.oxygen_device,
			fio2_percent: nn(obsForm.fio2_percent),
			news2_score: obsNews.score,
			news2_band: obsNews.band,
			notes: obsForm.notes
		};
		if (await insertRow("hospital_icu_observations", row, `Observation charted — NEWS2 ${obsNews.score} (${obsNews.band}), GCS ${obsGcs}/15`)) try {
			await supabase.from("hospital_vitals").insert({
				hospital_id: hospitalId,
				hospital_patient_id: sel.hospital_patient_id,
				encounter_id: sel.encounter_id,
				pulse_bpm: row.pulse_bpm,
				systolic_bp: row.systolic_bp,
				diastolic_bp: row.diastolic_bp,
				respiratory_rate: row.respiratory_rate,
				spo2_percent: row.spo2_percent,
				temperature_c: row.temperature_c,
				glucose_mmol: row.glucose_mmol,
				pain_score: row.pain_score,
				notes: `ICU ${sel.bed_label} NEWS2 ${obsNews.score} GCS ${obsGcs}`
			});
		} catch {}
	}
	const [ventForm, setVentForm] = (0, import_react.useState)({
		mode: "SIMV",
		fio2_percent: 40,
		peep_cmh2o: 5,
		tidal_volume_ml: "",
		set_rate: "",
		plateau_pressure: "",
		spo2_percent: "",
		etco2_mmhg: "",
		ph: "",
		paco2_mmhg: "",
		pao2_mmhg: "",
		hco3_mmol: "",
		lactate_mmol: "",
		base_excess: "",
		notes: ""
	});
	const pfRatio = nn(ventForm.pao2_mmhg) !== null && num(ventForm.fio2_percent) > 0 ? Math.round(num(ventForm.pao2_mmhg) / (num(ventForm.fio2_percent) / 100)) : null;
	async function saveVent() {
		if (!sel) return;
		await insertRow("hospital_icu_ventilator", {
			icu_admission_id: sel.id,
			hospital_patient_id: sel.hospital_patient_id,
			mode: ventForm.mode,
			fio2_percent: nn(ventForm.fio2_percent),
			peep_cmh2o: nn(ventForm.peep_cmh2o),
			tidal_volume_ml: nn(ventForm.tidal_volume_ml),
			set_rate: nn(ventForm.set_rate),
			plateau_pressure: nn(ventForm.plateau_pressure),
			spo2_percent: nn(ventForm.spo2_percent),
			etco2_mmhg: nn(ventForm.etco2_mmhg),
			ph: nn(ventForm.ph),
			paco2_mmhg: nn(ventForm.paco2_mmhg),
			pao2_mmhg: nn(ventForm.pao2_mmhg),
			hco3_mmol: nn(ventForm.hco3_mmol),
			lactate_mmol: nn(ventForm.lactate_mmol),
			base_excess: nn(ventForm.base_excess),
			pf_ratio: pfRatio,
			notes: ventForm.notes
		}, `Ventilator + ABG charted${pfRatio ? ` — P/F ratio ${pfRatio}` : ""}`);
		if (!sel.ventilated && ventForm.mode !== "Room Air") updateRow("hospital_icu_admissions", sel.id, { ventilated: true }, "Marked as ventilated");
	}
	const [infForm, setInfForm] = (0, import_react.useState)({
		drug: "Noradrenaline",
		dose: "",
		dose_unit: "mcg/kg/min",
		rate_ml_hr: "",
		concentration: "",
		route: "CVC",
		notes: ""
	});
	const [fluidForm, setFluidForm] = (0, import_react.useState)({
		input_type: "IV Crystalloid",
		input_ml: "",
		output_type: "Urine",
		output_ml: "",
		notes: ""
	});
	const [deviceForm, setDeviceForm] = (0, import_react.useState)({
		device: DEVICES[0],
		site: "",
		size: "",
		inserted_by: "",
		notes: ""
	});
	const [noteForm, setNoteForm] = (0, import_react.useState)({
		note_type: "Consultant Round",
		title: "",
		body: "",
		plan: "",
		family_update: ""
	});
	const [scoreForm, setScoreForm] = (0, import_react.useState)({
		apache2: "",
		sofa_respiration: 0,
		sofa_coagulation: 0,
		sofa_liver: 0,
		sofa_cardiovascular: 0,
		sofa_cns: 0,
		sofa_renal: 0,
		rass: 0,
		cam_icu: "Negative",
		braden: "",
		vte_prophylaxis: "Enoxaparin given",
		bundle: {}
	});
	const sofaTotal = [
		"sofa_respiration",
		"sofa_coagulation",
		"sofa_liver",
		"sofa_cardiovascular",
		"sofa_cns",
		"sofa_renal"
	].reduce((t, k) => t + num(scoreForm[k]), 0);
	const [orderForm, setOrderForm] = (0, import_react.useState)({
		order_type: "ABG / VBG",
		details: "",
		priority: "urgent",
		department: "Lab"
	});
	const [equipForm, setEquipForm] = (0, import_react.useState)({
		equipment_type: "Ventilator",
		name: "",
		serial: "",
		status: "free",
		location: "Adult ICU",
		notes: ""
	});
	const [rosterForm, setRosterForm] = (0, import_react.useState)({
		staff_name: "",
		role: "ICU Nurse",
		unit: "adult_icu",
		shift: "Morning (7am–7pm)",
		duty_date: todayStr,
		bed_assignment: ""
	});
	(0, import_react.useEffect)(() => {
		if (!sel?.encounter_id) {
			setRxList([]);
			setDiagList([]);
			return;
		}
		(async () => {
			try {
				const [rx, dg] = await Promise.all([supabase.from("hospital_prescriptions").select("*").eq("encounter_id", sel.encounter_id).order("created_at", { ascending: false }).limit(50), supabase.from("hospital_diagnostic_orders").select("*").eq("encounter_id", sel.encounter_id).order("created_at", { ascending: false }).limit(50)]);
				setRxList(rx?.data || []);
				setDiagList(dg?.data || []);
			} catch {
				setRxList([]);
				setDiagList([]);
			}
		})();
	}, [selId]);
	const tabs = [
		["dashboard", "🚨 Bed Board"],
		["patients", `🛏 Patients (${kpi.occ})`],
		["admit", "➕ Admit to ICU"],
		["chart", "📈 Observation Chart"],
		["ventilator", "🫁 Ventilator + ABG"],
		["infusions", "💉 Infusions / Fluids / Lines"],
		["rounds", "🩺 Rounds + Scores"],
		["orders", "🧪 Orders"],
		["equipment", "🔧 Equipment"],
		["roster", "👩‍⚕️ Staff Roster"],
		["outcomes", "🚪 Transfers + Outcomes"],
		["reports", "📊 Reports"]
	];
	const openPatient = (adm, goTab = "chart") => {
		setSelId(adm.id);
		setTab(goTab);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HospitalPortalShell, {
		ctx,
		title: "Intensive Care Unit",
		description: "Critical care — ICU, HDU, PICU, NICU, CCU, Neuro, Burns and Isolation units.",
		allowed: [
			"hospital_admin",
			"platform_admin",
			"doctor",
			"nurse",
			"icu_nurse",
			"cashier",
			"billing_officer",
			"receptionist",
			"front_desk",
			"hospital_staff",
			"nhis_officer",
			"hospital_it"
		],
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full bg-[#FFF7F7] rounded-2xl p-2 sm:p-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-[#7F1D1D] rounded-2xl px-4 py-4 text-white",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap justify-between gap-3 items-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-[11px] font-black uppercase tracking-widest text-[#FECACA]",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeartPulse, { className: "inline w-4 h-4 mr-1" }),
									ctx.hospital?.name || "Hospital",
									" • Critical Care Department"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "text-2xl font-black mt-1",
								children: "🚨 Intensive Care Unit"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-[#FEE2E2] mt-1",
								children: [
									"Adult ICU • HDU • PICU • NICU • CCU • Neuro • Burns • Isolation — ",
									kpi.occ,
									"/",
									kpi.total,
									" beds occupied (",
									kpi.pct,
									"%)"
								]
							})
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2 flex-wrap",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3 top-2.5 w-4 h-4 text-gray-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: search,
										onChange: (e) => setSearch(e.target.value),
										placeholder: "Search patient, MRN, bed…",
										className: "pl-9 pr-3 py-2 rounded-full text-xs w-56 text-[#0F2A44] outline-none"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: load,
									className: "bg-white text-[#7F1D1D] px-4 py-2 rounded-full text-xs font-black flex items-center gap-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-3.5 h-3.5" }), " Sync"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => setTab("admit"),
									className: "bg-[#F59E0B] text-white px-4 py-2 rounded-full text-xs font-black flex items-center gap-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3.5 h-3.5" }), " Admit to ICU"]
								})
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex gap-1.5 mt-4 overflow-x-auto pb-1",
						children: tabs.map(([id, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setTab(id),
							className: `shrink-0 px-3.5 py-2 rounded-full text-xs font-black border ${tab === id ? "bg-white text-[#7F1D1D] border-white" : "bg-[#991B1B] text-white border-[#B91C1C]"}`,
							children: label
						}, id))
					})]
				}),
				sqlMissing && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-[#FEF3C7] border-2 border-[#F59E0B] rounded-2xl p-4 mt-3 text-xs text-[#92400E]",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "⚠ ICU tables not found in Supabase yet." }),
						" Open Supabase → SQL Editor → New query → paste all of ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "hospital-icu.sql" }),
						" → Run. The bed board below still shows, but admissions and charts will only save after the SQL runs."
					]
				}),
				loading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "bg-white rounded-2xl border p-8 text-center text-sm text-gray-500 mt-3",
					children: "Loading ICU units, beds and patients…"
				}),
				sel && tab !== "dashboard" && tab !== "admit" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl border-2 p-3.5 mt-3 flex flex-wrap justify-between gap-2 items-center",
					style: {
						background: unitOf(sel.unit).bg,
						borderColor: unitOf(sel.unit).color
					},
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-xs",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-black text-[#0F2A44] text-sm",
								children: [
									unitOf(sel.unit).icon,
									" ",
									selPat?.full_name || "Patient"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "ml-2 font-bold",
								style: { color: unitOf(sel.unit).color },
								children: [
									unitOf(sel.unit).name,
									" • Bed ",
									sel.bed_label
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ml-2 px-2 py-0.5 rounded-full font-black",
								style: {
									background: acuityOf(sel.acuity).bg,
									color: acuityOf(sel.acuity).color
								},
								children: acuityOf(sel.acuity).label
							}),
							sel.ventilated && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ml-1 bg-[#0056D2] text-white px-2 py-0.5 rounded-full font-black",
								children: "🫁 VENTILATED"
							}),
							sel.isolation_type && sel.isolation_type !== "None" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "ml-1 bg-[#475569] text-white px-2 py-0.5 rounded-full font-black",
								children: ["😷 ", sel.isolation_type]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-gray-600 mt-1",
								children: [
									"MRN ",
									selPat?.mrn || "—",
									" • ",
									ageOf(selPat?.date_of_birth),
									" • ",
									selPat?.gender || "—",
									" • ",
									sel.diagnosis || sel.indication || "—",
									" • Day ",
									daysSince(sel.admitted_at) + 1,
									" in ICU (",
									hoursSince(sel.admitted_at),
									"h) • Consultant: ",
									sel.consultant || "—",
									" • ",
									sel.code_status || "Full Code"
								]
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => setSelId(null),
						className: "bg-white border rounded-full px-3 py-1.5 text-xs font-bold flex items-center gap-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-3.5 h-3.5" }), " Close patient"]
					})]
				}),
				tab === "dashboard" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-2 md:grid-cols-4 xl:grid-cols-8 gap-2.5 mt-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KPI, {
							icon: "🛏",
							label: "Occupied",
							value: `${kpi.occ}/${kpi.total}`,
							sub: `${kpi.pct}% occupancy`,
							color: "#DC2626",
							bg: "#FEF2F2",
							onClick: () => setTab("patients")
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KPI, {
							icon: "✅",
							label: "Free Beds",
							value: kpi.free,
							sub: "Ready to admit",
							color: "#059669",
							bg: "#ECFDF5",
							onClick: () => setTab("admit")
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KPI, {
							icon: "🫁",
							label: "Ventilated",
							value: kpi.vent,
							sub: "On ventilator / NIV",
							color: "#0056D2",
							bg: "#EFF6FF",
							onClick: () => setTab("ventilator")
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KPI, {
							icon: "🔴",
							label: "Critical",
							value: kpi.crit,
							sub: "Highest acuity",
							color: "#991B1B",
							bg: "#FEE2E2",
							onClick: () => setTab("patients")
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KPI, {
							icon: "⚠",
							label: "NEWS2 ≥ 7",
							value: kpi.newsHigh,
							sub: "Emergency response",
							color: "#EA580C",
							bg: "#FFF7ED",
							onClick: () => setTab("chart")
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KPI, {
							icon: "😷",
							label: "Isolation",
							value: kpi.iso,
							sub: "Infection control",
							color: "#475569",
							bg: "#F1F5F9",
							onClick: () => setTab("patients")
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KPI, {
							icon: "➕",
							label: "Admitted Today",
							value: kpi.admToday,
							sub: fmtD(todayStr),
							color: "#7C3AED",
							bg: "#F5F3FF",
							onClick: () => setTab("admit")
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KPI, {
							icon: "🕊",
							label: "Deaths Today",
							value: kpi.deathsToday,
							sub: "Mortality register",
							color: "#334155",
							bg: "#E2E8F0",
							onClick: () => setTab("outcomes")
						})
					]
				}), UNITS.map((u) => {
					const beds = bedBoard.filter((b) => b.unit === u.id);
					const occ = beds.filter((b) => b.status === "occupied").length;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
						title: `${u.icon} ${u.name} — ${occ}/${u.beds} occupied`,
						color: u.color,
						right: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[11px] text-gray-500 font-bold",
							children: u.hint
						}),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-2.5 rounded-full bg-[#E2E8F0] overflow-hidden",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-full rounded-full",
								style: {
									width: `${u.beds ? occ / u.beds * 100 : 0}%`,
									background: u.color
								}
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-8 gap-2 mt-3",
							children: beds.map((b) => {
								const o = b.adm ? latestObs(b.adm.id) : null;
								const n = o ? news2(o) : null;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border-2 p-2.5 text-xs",
									style: {
										borderColor: b.status === "occupied" ? u.color : b.status === "free" ? "#A7F3D0" : "#FDE68A",
										background: b.status === "occupied" ? u.bg : b.status === "free" ? "#ECFDF5" : "#FFFBEB"
									},
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between items-center",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", {
											className: "text-[#0F2A44]",
											children: [
												"Bed ",
												b.bedNumber,
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-gray-500 font-bold",
													children: ["• ", b.label]
												})
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "px-1.5 py-0.5 rounded-full text-[10px] font-black text-white",
											style: { background: b.status === "occupied" ? u.color : b.status === "free" ? "#059669" : "#D97706" },
											children: b.status.toUpperCase()
										})]
									}), b.adm ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										onClick: () => openPatient(b.adm),
										className: "text-left w-full mt-1.5",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "font-black text-[#0F2A44] leading-tight",
												children: b.pat?.full_name || "Patient"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-gray-600",
												children: [
													b.pat?.mrn || "",
													" • ",
													ageOf(b.pat?.date_of_birth)
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "mt-1 flex flex-wrap gap-1",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "px-1.5 py-0.5 rounded-full font-black text-[10px]",
														style: {
															background: acuityOf(b.adm.acuity).bg,
															color: acuityOf(b.adm.acuity).color
														},
														children: acuityOf(b.adm.acuity).label
													}),
													b.adm.ventilated && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "bg-[#0056D2] text-white px-1.5 py-0.5 rounded-full font-black text-[10px]",
														children: "🫁 VENT"
													}),
													n && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "px-1.5 py-0.5 rounded-full font-black text-[10px]",
														style: {
															background: n.bg,
															color: n.color
														},
														children: ["NEWS2 ", n.score]
													})
												]
											}),
											o && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-gray-600 mt-1",
												children: [
													"HR ",
													o.pulse_bpm ?? "—",
													" • SpO₂ ",
													o.spo2_percent ?? "—",
													"% • BP ",
													o.systolic_bp ?? "—",
													"/",
													o.diastolic_bp ?? "—"
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-gray-500",
												children: [
													"Day ",
													daysSince(b.adm.admitted_at) + 1,
													" • ",
													b.adm.diagnosis || b.adm.indication || ""
												]
											})
										]
									}) }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-gray-500 mt-1.5",
										children: b.status === "free" ? "✅ Available — ready for admission" : b.status === "cleaning" ? "🧹 Cleaning — still selectable" : b.status === "maintenance" ? "🔧 Maintenance — still selectable" : "📌 Reserved — still selectable"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex gap-1 mt-2 flex-wrap",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												onClick: () => {
													setAdmit({
														...admit,
														unit: u.id,
														bed_label: b.label
													});
													setTab("admit");
												},
												className: "bg-[#059669] text-white px-2 py-1 rounded-full font-black text-[10px]",
												children: "ADMIT HERE"
											}),
											b.status !== "free" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												onClick: () => setBedStatus(b, "free"),
												className: "bg-white border border-[#059669] text-[#059669] px-2 py-1 rounded-full font-black text-[10px]",
												children: "MARK FREE"
											}),
											b.status === "free" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												onClick: () => setBedStatus(b, "maintenance"),
												className: "bg-white border px-2 py-1 rounded-full font-bold text-[10px]",
												children: "Maintenance"
											}),
											b.status === "free" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												onClick: () => setBedStatus(b, "reserved"),
												className: "bg-white border px-2 py-1 rounded-full font-bold text-[10px]",
												children: "Reserve"
											})
										]
									})] })]
								}, b.label);
							})
						})]
					}, u.id);
				})] }),
				tab === "patients" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
					title: `🛏 ICU Patients — ${filteredPatients.length} in unit`,
					color: "#DC2626",
					right: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex gap-1 flex-wrap",
						children: ["ALL", ...UNITS.map((u) => u.id)].map((id) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setUnitFilter(id),
							className: `px-2.5 py-1.5 rounded-full text-[11px] font-black border ${unitFilter === id ? "bg-[#DC2626] text-white border-[#DC2626]" : "bg-white"}`,
							children: id === "ALL" ? "All Units" : unitOf(id).short
						}, id))
					}),
					children: [filteredPatients.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-gray-500",
						children: [
							"No patient in this unit yet. Use ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Admit to ICU" }),
							" to bring a patient from Emergency, Theatre or Ward."
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid md:grid-cols-2 xl:grid-cols-3 gap-2.5",
						children: filteredPatients.map((a) => {
							const p = patMap[a.hospital_patient_id];
							const o = latestObs(a.id);
							const n = o ? news2(o) : null;
							const u = unitOf(a.unit);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl border-2 p-3.5 text-xs",
								style: {
									borderColor: u.color,
									background: u.bg
								},
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
											className: "text-sm text-[#0F2A44]",
											children: p?.full_name || "Patient"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "px-2 py-0.5 rounded-full font-black h-fit",
											style: {
												background: acuityOf(a.acuity).bg,
												color: acuityOf(a.acuity).color
											},
											children: acuityOf(a.acuity).label
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-gray-600 mt-1",
										children: [
											u.icon,
											" ",
											u.name,
											" • Bed ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: a.bed_label }),
											" • MRN ",
											p?.mrn || "—",
											" • ",
											ageOf(p?.date_of_birth),
											" • ",
											p?.gender || "—"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-1",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Diagnosis:" }),
											" ",
											a.diagnosis || "—",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Indication:" }),
											" ",
											a.indication || "—",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "From:" }),
											" ",
											a.source || "—",
											" • ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Consultant:" }),
											" ",
											a.consultant || "—",
											" • Day ",
											daysSince(a.admitted_at) + 1
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap gap-1 mt-2",
										children: [
											a.ventilated && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "bg-[#0056D2] text-white px-2 py-0.5 rounded-full font-black",
												children: "🫁 VENTILATED"
											}),
											activeInf(a.id).length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "bg-[#7C3AED] text-white px-2 py-0.5 rounded-full font-black",
												children: [
													"💉 ",
													activeInf(a.id).length,
													" INFUSION(S)"
												]
											}),
											n && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "px-2 py-0.5 rounded-full font-black",
												style: {
													background: n.bg,
													color: n.color
												},
												children: [
													"NEWS2 ",
													n.score,
													" — ",
													n.band
												]
											}),
											o?.gcs_total !== null && o?.gcs_total !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "bg-white border px-2 py-0.5 rounded-full font-black",
												children: [
													"GCS ",
													o.gcs_total,
													"/15"
												]
											})
										]
									}),
									o ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "grid grid-cols-4 gap-1 mt-2 text-center",
										children: [
											["HR", o.pulse_bpm],
											["SpO₂", o.spo2_percent ? o.spo2_percent + "%" : null],
											["BP", o.systolic_bp ? `${o.systolic_bp}/${o.diastolic_bp || "—"}` : null],
											["RR", o.respiratory_rate]
										].map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "bg-white rounded-lg border py-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-[10px] font-black text-gray-500",
												children: k
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "font-black text-[#0F2A44]",
												children: v ?? "—"
											})]
										}, k))
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "bg-[#FEF3C7] border border-[#FDE68A] rounded-lg p-2 mt-2 font-bold text-[#92400E]",
										children: "⚠ No observation charted yet"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex gap-1.5 mt-3 flex-wrap",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												onClick: () => openPatient(a, "chart"),
												className: "bg-[#DC2626] text-white px-3 py-1.5 rounded-full font-black",
												children: "📈 Chart"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												onClick: () => openPatient(a, "ventilator"),
												className: "bg-[#0056D2] text-white px-3 py-1.5 rounded-full font-black",
												children: "🫁 Vent"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												onClick: () => openPatient(a, "rounds"),
												className: "bg-[#059669] text-white px-3 py-1.5 rounded-full font-black",
												children: "🩺 Round"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												onClick: () => openPatient(a, "outcomes"),
												className: "bg-white border px-3 py-1.5 rounded-full font-black",
												children: "🚪 Transfer"
											})
										]
									})
								]
							}, a.id);
						})
					})]
				}),
				tab === "admit" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
					title: "➕ Admit / Refer Patient to ICU",
					color: "#059669",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid lg:grid-cols-2 gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
								label: "1. Search patient by name, MRN or phone (min 2 letters)",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: patSearch,
									onChange: (e) => setPatSearch(e.target.value),
									placeholder: "e.g. Adaeze, VH/000123…",
									className: inp
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5 mt-2 max-h-64 overflow-y-auto",
								children: [patResults.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => {
										const enc = Object.values(encMap).find((e) => e.hospital_patient_id === p.id && ![
											"billing",
											"deceased",
											"discharged"
										].includes(String(e.stage || "")));
										setAdmit({
											...admit,
											patient_id: p.id,
											encounter_id: enc?.id || "",
											diagnosis: admit.diagnosis || enc?.diagnosis || ""
										});
									},
									className: `w-full text-left border rounded-xl p-2.5 text-xs ${admit.patient_id === p.id ? "border-[#059669] bg-[#ECFDF5] border-2" : "bg-white"}`,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: p.full_name }),
										" • ",
										p.mrn || "—",
										" • ",
										ageOf(p.date_of_birth),
										" • ",
										p.gender || "—",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-gray-500",
											children: [
												p.phone || "",
												" • ",
												p.payer_type || "private",
												" ",
												p.hmo_name || p.hmo_provider || ""
											]
										})
									]
								}, p.id)), patSearch.trim().length >= 2 && patResults.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-gray-500",
									children: "No patient found. Register the patient first at Reception / NHIS Desk, then come back here."
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-xs font-black text-[#7C3AED]",
									children: [
										"Or pick from Ward / Admissions waiting list (",
										waiting.length,
										")"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5 mt-2 max-h-56 overflow-y-auto",
									children: [waiting.slice(0, 30).map((w) => {
										const pid = w.hospital_patient_id || w.patient_id;
										const p = patMap[pid];
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											onClick: () => setAdmit({
												...admit,
												patient_id: pid,
												encounter_id: w.encounter_id || "",
												admission_id: w.id,
												diagnosis: w.diagnosis || w.reason || admit.diagnosis,
												source: w.ward_name || w.ward_type || "General Ward"
											}),
											className: `w-full text-left border rounded-xl p-2.5 text-xs ${admit.admission_id === w.id ? "border-[#7C3AED] bg-[#F5F3FF] border-2" : "bg-white"}`,
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: p?.full_name || "Patient" }),
												" • ",
												w.ward_name || w.ward_type || "Ward",
												" Bed ",
												w.bed_number || w.bed || "—",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-gray-500",
													children: [
														w.diagnosis || w.admission_reason || w.reason || "",
														" • ",
														w.status
													]
												})
											]
										}, w.id);
									}), waiting.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-gray-500",
										children: "No ward admission waiting."
									})]
								})]
							})
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-2.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
									label: "2. ICU Unit",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
										value: admit.unit,
										onChange: (e) => setAdmit({
											...admit,
											unit: e.target.value,
											bed_label: ""
										}),
										className: inp,
										children: UNITS.map((u) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
											value: u.id,
											children: [
												u.icon,
												" ",
												u.name,
												" — Beds ",
												u.bedStart,
												"–",
												u.bedStart + u.beds - 1
											]
										}, u.id))
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
									label: `3. Bed — all ${bedBoard.length} beds, ${freeBeds.length} available`,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										value: admit.bed_label,
										onChange: (e) => {
											const b = bedBoard.find((x) => x.label === e.target.value);
											setAdmit({
												...admit,
												bed_label: e.target.value,
												unit: b ? b.unit : admit.unit
											});
										},
										className: inp,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "",
											children: "— Select any bed —"
										}), UNITS.map((u) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("optgroup", {
											label: `${u.icon} ${u.name} — Beds ${u.bedStart}–${u.bedStart + u.beds - 1}`,
											children: bedBoard.filter((b) => b.unit === u.id).map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
												value: b.label,
												children: [
													"Bed ",
													b.bedNumber,
													" • ",
													b.label,
													" — ",
													bedStatusText(b)
												]
											}, b.label))
										}, u.id))]
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
									label: "Source / Referred From",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
										value: admit.source,
										onChange: (e) => setAdmit({
											...admit,
											source: e.target.value
										}),
										className: inp,
										children: SOURCES.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: s }, s))
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
									label: "Acuity",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
										value: admit.acuity,
										onChange: (e) => setAdmit({
											...admit,
											acuity: e.target.value
										}),
										className: inp,
										children: ACUITY.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: a.id,
											children: a.label
										}, a.id))
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "col-span-2",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
										label: "Indication for ICU (why ICU?)",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											value: admit.indication,
											onChange: (e) => setAdmit({
												...admit,
												indication: e.target.value
											}),
											placeholder: "e.g. Respiratory failure, septic shock, post-op ventilation",
											className: inp
										})
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "col-span-2",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
										label: "Working Diagnosis",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											value: admit.diagnosis,
											onChange: (e) => setAdmit({
												...admit,
												diagnosis: e.target.value
											}),
											placeholder: "e.g. Severe pneumonia with ARDS",
											className: inp
										})
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
									label: "ICU Consultant / Intensivist",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: admit.consultant,
										onChange: (e) => setAdmit({
											...admit,
											consultant: e.target.value
										}),
										className: inp
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
									label: "Referring Doctor",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: admit.referring_doctor,
										onChange: (e) => setAdmit({
											...admit,
											referring_doctor: e.target.value
										}),
										className: inp
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
									label: "Code Status",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
										value: admit.code_status,
										onChange: (e) => setAdmit({
											...admit,
											code_status: e.target.value
										}),
										className: inp,
										children: [
											"Full Code",
											"DNAR — Do Not Resuscitate",
											"Limited Escalation",
											"For Ward-Based Ceiling"
										].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: s }, s))
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
									label: "Isolation",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
										value: admit.isolation_type,
										onChange: (e) => setAdmit({
											...admit,
											isolation_type: e.target.value
										}),
										className: inp,
										children: [
											"None",
											"Contact",
											"Droplet",
											"Airborne",
											"Protective / Neutropenic"
										].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: s }, s))
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "flex items-center gap-2 text-xs font-bold col-span-2 bg-[#EFF6FF] border border-[#BFDBFE] rounded-xl px-3 py-2.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "checkbox",
										checked: !!admit.ventilated,
										onChange: (e) => setAdmit({
											...admit,
											ventilated: e.target.checked
										})
									}), " 🫁 Patient is ventilated / on NIV on arrival"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "col-span-2",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
										label: "Admission Notes",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
											value: admit.notes,
											onChange: (e) => setAdmit({
												...admit,
												notes: e.target.value
											}),
											rows: 2,
											className: inp
										})
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									disabled: busy === "admit",
									onClick: admitToIcu,
									className: "col-span-2 bg-[#059669] text-white py-3 rounded-full font-black text-sm disabled:opacity-50",
									children: busy === "admit" ? "ADMITTING…" : `✓ ADMIT TO ${unitOf(admit.unit).name.toUpperCase()}${admit.bed_label ? " • BED " + admit.bed_label : ""}`
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "col-span-2 text-[11px] text-gray-500",
									children: [
										"This sets the encounter stage to ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "icu" }),
										" and mirrors the ward admission to ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: unitOf(admit.unit).name }),
										", so Doctor, Admissions and Billing all stay in sync."
									]
								})
							]
						})]
					})
				}) }),
				(tab === "chart" || tab === "ventilator" || tab === "infusions" || tab === "rounds" || tab === "orders" || tab === "outcomes") && !sel && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
					title: "Select an ICU patient first",
					color: "#DC2626",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-gray-500 mb-3",
						children: "Pick a patient from the bed board:"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2 flex-wrap",
						children: [icuAdm.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => setSelId(a.id),
							className: "border-2 rounded-full px-3.5 py-2 text-xs font-black",
							style: {
								borderColor: unitOf(a.unit).color,
								background: unitOf(a.unit).bg
							},
							children: [
								unitOf(a.unit).icon,
								" ",
								a.bed_label,
								" — ",
								patMap[a.hospital_patient_id]?.full_name || "Patient"
							]
						}, a.id)), icuAdm.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs text-gray-500",
							children: "No patient in ICU yet."
						})]
					})]
				}),
				tab === "chart" && sel && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
					title: "📈 Hourly Observation Chart — NEWS2 + GCS auto-calculated",
					color: "#DC2626",
					right: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "px-3 py-1.5 rounded-full text-xs font-black",
						style: {
							background: obsNews.bg,
							color: obsNews.color
						},
						children: [
							"NEWS2 ",
							obsNews.score,
							" — ",
							obsNews.band,
							" • GCS ",
							obsGcs,
							"/15",
							obsMap ? ` • MAP ${obsMap}` : ""
						]
					}),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 md:grid-cols-4 xl:grid-cols-6 gap-2.5",
						children: [
							[
								["pulse_bpm", "Heart Rate (bpm)"],
								["systolic_bp", "Systolic BP"],
								["diastolic_bp", "Diastolic BP"],
								["respiratory_rate", "Respiratory Rate"],
								["spo2_percent", "SpO₂ %"],
								["temperature_c", "Temp °C"],
								["glucose_mmol", "Glucose mmol/L"],
								["pain_score", "Pain Score 0–10"],
								["urine_output_ml", "Urine Output mL/hr"],
								["fio2_percent", "FiO₂ % (if on O₂)"]
							].map(([k, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
								label,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "number",
									step: "any",
									value: obsForm[k],
									onChange: (e) => setObsForm({
										...obsForm,
										[k]: e.target.value
									}),
									className: inp
								})
							}, k)),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
								label: "Consciousness (AVPU)",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									value: obsForm.consciousness,
									onChange: (e) => setObsForm({
										...obsForm,
										consciousness: e.target.value
									}),
									className: inp,
									children: [
										"Alert",
										"Confusion (new)",
										"Voice",
										"Pain",
										"Unresponsive"
									].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: s }, s))
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
								label: "Oxygen Device",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									value: obsForm.oxygen_device,
									onChange: (e) => setObsForm({
										...obsForm,
										oxygen_device: e.target.value
									}),
									className: inp,
									children: [
										"Room Air",
										"Nasal Cannula",
										"Face Mask",
										"Non-Rebreather",
										"HFNC",
										"BiPAP / NIV",
										"Ventilator"
									].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: s }, s))
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
								label: "GCS Eye (1–4)",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									value: obsForm.gcs_eye,
									onChange: (e) => setObsForm({
										...obsForm,
										gcs_eye: num(e.target.value)
									}),
									className: inp,
									children: [
										4,
										3,
										2,
										1
									].map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: n,
										children: n
									}, n))
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
								label: "GCS Verbal (1–5)",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									value: obsForm.gcs_verbal,
									onChange: (e) => setObsForm({
										...obsForm,
										gcs_verbal: num(e.target.value)
									}),
									className: inp,
									children: [
										5,
										4,
										3,
										2,
										1
									].map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: n,
										children: n
									}, n))
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
								label: "GCS Motor (1–6)",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									value: obsForm.gcs_motor,
									onChange: (e) => setObsForm({
										...obsForm,
										gcs_motor: num(e.target.value)
									}),
									className: inp,
									children: [
										6,
										5,
										4,
										3,
										2,
										1
									].map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: n,
										children: n
									}, n))
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
								label: "Pupils",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									value: obsForm.pupils,
									onChange: (e) => setObsForm({
										...obsForm,
										pupils: e.target.value
									}),
									className: inp,
									children: [
										"Equal + Reactive",
										"Equal, Sluggish",
										"Unequal",
										"Pinpoint",
										"Dilated",
										"Fixed / Non-Reactive"
									].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: s }, s))
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-center gap-2 text-xs font-bold bg-[#EFF6FF] border border-[#BFDBFE] rounded-xl px-3 py-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "checkbox",
									checked: !!obsForm.on_oxygen,
									onChange: (e) => setObsForm({
										...obsForm,
										on_oxygen: e.target.checked
									})
								}), " On supplemental oxygen (+2 NEWS2)"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "md:col-span-2",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
									label: "Notes",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: obsForm.notes,
										onChange: (e) => setObsForm({
											...obsForm,
											notes: e.target.value
										}),
										className: inp
									})
								})
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: saveObs,
						className: "bg-[#DC2626] text-white px-6 py-2.5 rounded-full font-black text-xs mt-3",
						children: "✓ CHART OBSERVATION (also mirrors to Doctor / Nurse vitals)"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
					title: `Observation Trend — ${obs.filter((x) => x.icu_admission_id === sel.id).length} charted`,
					color: "#0F2A44",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "overflow-x-auto",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
							className: "w-full text-[11px] min-w-[980px]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", {
								className: "bg-[#F1F5F9] text-left",
								children: [
									"Time",
									"HR",
									"BP (MAP)",
									"RR",
									"SpO₂",
									"Temp",
									"Glucose",
									"Urine",
									"GCS",
									"NEWS2",
									"By"
								].map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "p-2",
									children: h
								}, h))
							}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: obs.filter((x) => x.icu_admission_id === sel.id).slice(0, 48).map((o) => {
								const n = news2(o);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
									className: "border-t",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-2 font-bold",
											children: fmtDT(o.created_at)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-2",
											children: o.pulse_bpm ?? "—"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
											className: "p-2",
											children: [
												o.systolic_bp ?? "—",
												"/",
												o.diastolic_bp ?? "—",
												" (",
												o.map_mmhg ?? "—",
												")"
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-2",
											children: o.respiratory_rate ?? "—"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
											className: "p-2",
											children: [o.spo2_percent ?? "—", "%"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-2",
											children: o.temperature_c ?? "—"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-2",
											children: o.glucose_mmol ?? "—"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
											className: "p-2",
											children: [o.urine_output_ml ?? "—", " mL"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
											className: "p-2 font-black",
											children: [o.gcs_total ?? "—", "/15"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-2",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "px-2 py-0.5 rounded-full font-black",
												style: {
													background: n.bg,
													color: n.color
												},
												children: o.news2_score ?? n.score
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-2 text-gray-500",
											children: o.created_by_name || "—"
										})
									]
								}, o.id);
							}) })]
						})
					})
				})] }),
				tab === "ventilator" && sel && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
					title: "🫁 Ventilator Settings + Arterial Blood Gas",
					color: "#0056D2",
					right: pfRatio ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: `px-3 py-1.5 rounded-full text-xs font-black ${pfRatio < 100 ? "bg-[#FEE2E2] text-[#991B1B]" : pfRatio < 200 ? "bg-[#FFEDD5] text-[#9A3412]" : pfRatio < 300 ? "bg-[#FEF3C7] text-[#92400E]" : "bg-[#D1FAE5] text-[#065F46]"}`,
						children: [
							"P/F Ratio ",
							pfRatio,
							" ",
							pfRatio < 100 ? "— Severe ARDS" : pfRatio < 200 ? "— Moderate ARDS" : pfRatio < 300 ? "— Mild ARDS" : "— Normal"
						]
					}) : null,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 md:grid-cols-4 xl:grid-cols-6 gap-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
								label: "Mode",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									value: ventForm.mode,
									onChange: (e) => setVentForm({
										...ventForm,
										mode: e.target.value
									}),
									className: inp,
									children: VENT_MODES.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: m }, m))
								})
							}), [
								["fio2_percent", "FiO₂ %"],
								["peep_cmh2o", "PEEP cmH₂O"],
								["tidal_volume_ml", "Tidal Volume mL"],
								["set_rate", "Set Rate /min"],
								["plateau_pressure", "Plateau Pressure"],
								["spo2_percent", "SpO₂ %"],
								["etco2_mmhg", "EtCO₂ mmHg"]
							].map(([k, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
								label,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "number",
									step: "any",
									value: ventForm[k],
									onChange: (e) => setVentForm({
										...ventForm,
										[k]: e.target.value
									}),
									className: inp
								})
							}, k))]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs font-black text-[#7C3AED] mt-4 mb-2",
							children: "🧪 ABG"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 md:grid-cols-4 xl:grid-cols-7 gap-2.5",
							children: [[
								["ph", "pH"],
								["paco2_mmhg", "PaCO₂ mmHg"],
								["pao2_mmhg", "PaO₂ mmHg"],
								["hco3_mmol", "HCO₃ mmol/L"],
								["lactate_mmol", "Lactate mmol/L"],
								["base_excess", "Base Excess"]
							].map(([k, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
								label,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "number",
									step: "any",
									value: ventForm[k],
									onChange: (e) => setVentForm({
										...ventForm,
										[k]: e.target.value
									}),
									className: inp
								})
							}, k)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
								label: "Notes",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: ventForm.notes,
									onChange: (e) => setVentForm({
										...ventForm,
										notes: e.target.value
									}),
									className: inp
								})
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: saveVent,
							className: "bg-[#0056D2] text-white px-6 py-2.5 rounded-full font-black text-xs mt-3",
							children: "✓ CHART VENTILATOR + ABG"
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
					title: "Ventilator / ABG Trend",
					color: "#0F2A44",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "overflow-x-auto",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
							className: "w-full text-[11px] min-w-[900px]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", {
								className: "bg-[#EFF6FF] text-left",
								children: [
									"Time",
									"Mode",
									"FiO₂",
									"PEEP",
									"Vt",
									"Rate",
									"SpO₂",
									"pH",
									"PaCO₂",
									"PaO₂",
									"HCO₃",
									"Lactate",
									"P/F"
								].map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "p-2",
									children: h
								}, h))
							}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: vents.filter((x) => x.icu_admission_id === sel.id).slice(0, 48).map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								className: "border-t",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "p-2 font-bold",
										children: fmtDT(v.created_at)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "p-2",
										children: v.mode
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
										className: "p-2",
										children: [v.fio2_percent ?? "—", "%"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "p-2",
										children: v.peep_cmh2o ?? "—"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "p-2",
										children: v.tidal_volume_ml ?? "—"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "p-2",
										children: v.set_rate ?? "—"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
										className: "p-2",
										children: [v.spo2_percent ?? "—", "%"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "p-2",
										children: v.ph ?? "—"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "p-2",
										children: v.paco2_mmhg ?? "—"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "p-2",
										children: v.pao2_mmhg ?? "—"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "p-2",
										children: v.hco3_mmol ?? "—"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "p-2",
										children: v.lactate_mmol ?? "—"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "p-2 font-black",
										children: v.pf_ratio ?? "—"
									})
								]
							}, v.id)) })]
						})
					}), vents.filter((x) => x.icu_admission_id === sel.id).length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-gray-500 mt-2",
						children: "No ventilator chart yet for this patient."
					})]
				})] }),
				tab === "infusions" && sel && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid lg:grid-cols-3 gap-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
							title: "💉 Infusions / Inotropes / Sedation",
							color: "#7C3AED",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-2.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
											label: "Drug",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
												value: infForm.drug,
												onChange: (e) => setInfForm({
													...infForm,
													drug: e.target.value
												}),
												className: inp,
												children: INFUSIONS.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: d }, d))
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
											label: "Route",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
												value: infForm.route,
												onChange: (e) => setInfForm({
													...infForm,
													route: e.target.value
												}),
												className: inp,
												children: [
													"CVC",
													"Peripheral IV",
													"Arterial Line"
												].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: s }, s))
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
											label: "Dose",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												value: infForm.dose,
												onChange: (e) => setInfForm({
													...infForm,
													dose: e.target.value
												}),
												placeholder: "e.g. 0.08",
												className: inp
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
											label: "Dose Unit",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
												value: infForm.dose_unit,
												onChange: (e) => setInfForm({
													...infForm,
													dose_unit: e.target.value
												}),
												className: inp,
												children: [
													"mcg/kg/min",
													"mcg/min",
													"mg/hr",
													"units/hr",
													"mcg/kg/hr",
													"mL/hr"
												].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: s }, s))
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
											label: "Rate mL/hr",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "number",
												step: "any",
												value: infForm.rate_ml_hr,
												onChange: (e) => setInfForm({
													...infForm,
													rate_ml_hr: e.target.value
												}),
												className: inp
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
											label: "Concentration",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												value: infForm.concentration,
												onChange: (e) => setInfForm({
													...infForm,
													concentration: e.target.value
												}),
												placeholder: "e.g. 4mg in 50mL",
												className: inp
											})
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => insertRow("hospital_icu_infusions", {
										icu_admission_id: sel.id,
										hospital_patient_id: sel.hospital_patient_id,
										...infForm,
										rate_ml_hr: nn(infForm.rate_ml_hr),
										status: "running",
										started_at: (/* @__PURE__ */ new Date()).toISOString()
									}, `${infForm.drug} infusion started`),
									className: "bg-[#7C3AED] text-white px-5 py-2.5 rounded-full font-black text-xs mt-3",
									children: "▶ START INFUSION"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "space-y-2 mt-3",
									children: infusions.filter((x) => x.icu_admission_id === sel.id).slice(0, 20).map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: `border rounded-xl p-2.5 text-xs flex justify-between gap-2 ${x.status === "running" ? "bg-[#F5F3FF] border-[#DDD6FE]" : "bg-[#F8FAFC] text-gray-500"}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: x.drug }),
											" ",
											x.dose,
											" ",
											x.dose_unit,
											" • ",
											x.rate_ml_hr ?? "—",
											" mL/hr • ",
											x.route,
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-gray-500",
												children: [
													x.concentration || "",
													" • ",
													fmtDT(x.started_at || x.created_at),
													" • ",
													x.status.toUpperCase()
												]
											})
										] }), x.status === "running" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											onClick: () => updateRow("hospital_icu_infusions", x.id, {
												status: "stopped",
												stopped_at: (/* @__PURE__ */ new Date()).toISOString()
											}, `${x.drug} stopped`),
											className: "bg-[#DC2626] text-white px-2.5 py-1 rounded-full font-black h-fit",
											children: "STOP"
										})]
									}, x.id))
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
							title: "💧 Fluid Balance",
							color: "#0056D2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-2.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
											label: "Input Type",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
												value: fluidForm.input_type,
												onChange: (e) => setFluidForm({
													...fluidForm,
													input_type: e.target.value
												}),
												className: inp,
												children: [
													"IV Crystalloid",
													"IV Colloid",
													"Blood / Blood Products",
													"NG Feed",
													"Oral",
													"Drug Infusions"
												].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: s }, s))
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
											label: "Input mL",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "number",
												value: fluidForm.input_ml,
												onChange: (e) => setFluidForm({
													...fluidForm,
													input_ml: e.target.value
												}),
												className: inp
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
											label: "Output Type",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
												value: fluidForm.output_type,
												onChange: (e) => setFluidForm({
													...fluidForm,
													output_type: e.target.value
												}),
												className: inp,
												children: [
													"Urine",
													"NG Aspirate",
													"Drain",
													"Stool",
													"Vomit",
													"Blood Loss",
													"Dialysis UF"
												].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: s }, s))
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
											label: "Output mL",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "number",
												value: fluidForm.output_ml,
												onChange: (e) => setFluidForm({
													...fluidForm,
													output_ml: e.target.value
												}),
												className: inp
											})
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => insertRow("hospital_icu_fluid_balance", {
										icu_admission_id: sel.id,
										hospital_patient_id: sel.hospital_patient_id,
										...fluidForm,
										input_ml: num(fluidForm.input_ml),
										output_ml: num(fluidForm.output_ml),
										balance_ml: num(fluidForm.input_ml) - num(fluidForm.output_ml)
									}, "Fluid balance charted"),
									className: "bg-[#0056D2] text-white px-5 py-2.5 rounded-full font-black text-xs mt-3",
									children: "✓ CHART FLUIDS"
								}),
								(() => {
									const rows = fluids.filter((x) => x.icu_admission_id === sel.id);
									const tin = rows.reduce((t, x) => t + num(x.input_ml), 0), tout = rows.reduce((t, x) => t + num(x.output_ml), 0);
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid grid-cols-3 gap-2 mt-3 text-center text-xs",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "bg-[#EFF6FF] border border-[#BFDBFE] rounded-xl py-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "font-black text-gray-500",
													children: "TOTAL IN"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "font-black text-[#0056D2]",
													children: [tin.toLocaleString(), " mL"]
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "bg-[#FEF2F2] border border-[#FECACA] rounded-xl py-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "font-black text-gray-500",
													children: "TOTAL OUT"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "font-black text-[#DC2626]",
													children: [tout.toLocaleString(), " mL"]
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: `border rounded-xl py-2 ${tin - tout > 0 ? "bg-[#FFFBEB] border-[#FDE68A]" : "bg-[#ECFDF5] border-[#A7F3D0]"}`,
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "font-black text-gray-500",
													children: "BALANCE"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "font-black",
													children: [
														tin - tout > 0 ? "+" : "",
														(tin - tout).toLocaleString(),
														" mL"
													]
												})]
											})
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "space-y-1.5 mt-3 max-h-64 overflow-y-auto",
										children: rows.slice(0, 24).map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "border rounded-lg p-2 text-[11px] flex justify-between",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
												fmtDT(x.created_at),
												" • ",
												x.input_type,
												" / ",
												x.output_type
											] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [
												"+",
												num(x.input_ml),
												" / −",
												num(x.output_ml),
												" mL"
											] })]
										}, x.id))
									})] });
								})()
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
							title: "🩹 Lines & Devices — infection watch",
							color: "#EA580C",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-2.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "col-span-2",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
												label: "Device",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
													value: deviceForm.device,
													onChange: (e) => setDeviceForm({
														...deviceForm,
														device: e.target.value
													}),
													className: inp,
													children: DEVICES.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: d }, d))
												})
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
											label: "Site",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												value: deviceForm.site,
												onChange: (e) => setDeviceForm({
													...deviceForm,
													site: e.target.value
												}),
												placeholder: "e.g. Right IJV",
												className: inp
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
											label: "Size",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												value: deviceForm.size,
												onChange: (e) => setDeviceForm({
													...deviceForm,
													size: e.target.value
												}),
												placeholder: "e.g. 7.5 / 16Fr",
												className: inp
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "col-span-2",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
												label: "Inserted By",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													value: deviceForm.inserted_by,
													onChange: (e) => setDeviceForm({
														...deviceForm,
														inserted_by: e.target.value
													}),
													className: inp
												})
											})
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => insertRow("hospital_icu_devices", {
										icu_admission_id: sel.id,
										hospital_patient_id: sel.hospital_patient_id,
										...deviceForm,
										status: "in_situ",
										inserted_at: (/* @__PURE__ */ new Date()).toISOString()
									}, `${deviceForm.device} recorded`),
									className: "bg-[#EA580C] text-white px-5 py-2.5 rounded-full font-black text-xs mt-3",
									children: "➕ RECORD DEVICE"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "space-y-2 mt-3",
									children: devices.filter((x) => x.icu_admission_id === sel.id).map((x) => {
										const d = daysSince(x.inserted_at || x.created_at);
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: `border rounded-xl p-2.5 text-xs flex justify-between gap-2 ${x.status === "in_situ" && d >= 3 ? "bg-[#FEF2F2] border-[#FECACA]" : x.status === "in_situ" ? "bg-[#FFF7ED] border-[#FED7AA]" : "bg-[#F8FAFC] text-gray-500"}`,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: x.device }),
												" ",
												x.site,
												" ",
												x.size,
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-gray-500",
													children: [
														"Inserted ",
														fmtDT(x.inserted_at || x.created_at),
														" • ",
														x.status === "in_situ" ? `Day ${d + 1} in situ${d >= 3 ? " ⚠ review / change" : ""}` : "Removed"
													]
												})
											] }), x.status === "in_situ" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												onClick: () => updateRow("hospital_icu_devices", x.id, {
													status: "removed",
													removed_at: (/* @__PURE__ */ new Date()).toISOString()
												}, `${x.device} removed`),
												className: "bg-white border px-2.5 py-1 rounded-full font-black h-fit",
												children: "REMOVE"
											})]
										}, x.id);
									})
								})
							]
						})
					]
				}) }),
				tab === "rounds" && sel && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid lg:grid-cols-2 gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
						title: "🩺 Consultant Round / Daily Plan",
						color: "#059669",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 gap-2.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
										label: "Note Type",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
											value: noteForm.note_type,
											onChange: (e) => setNoteForm({
												...noteForm,
												note_type: e.target.value
											}),
											className: inp,
											children: [
												"Consultant Round",
												"Registrar Review",
												"Nurse Handover (SBAR)",
												"Family Update",
												"Procedure Note",
												"Escalation / Code Status"
											].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: s }, s))
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
										label: "Title",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											value: noteForm.title,
											onChange: (e) => setNoteForm({
												...noteForm,
												title: e.target.value
											}),
											placeholder: "e.g. Day 3 round — improving",
											className: inp
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "col-span-2",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
											label: "Review / Findings",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
												value: noteForm.body,
												onChange: (e) => setNoteForm({
													...noteForm,
													body: e.target.value
												}),
												rows: 4,
												className: inp
											})
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "col-span-2",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
											label: "Plan for Next 24 Hours",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
												value: noteForm.plan,
												onChange: (e) => setNoteForm({
													...noteForm,
													plan: e.target.value
												}),
												rows: 3,
												className: inp
											})
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "col-span-2",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
											label: "Family Update Given",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												value: noteForm.family_update,
												onChange: (e) => setNoteForm({
													...noteForm,
													family_update: e.target.value
												}),
												placeholder: "e.g. Wife updated at 14:00, understands plan",
												className: inp
											})
										})
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: async () => {
									if (await insertRow("hospital_icu_notes", {
										icu_admission_id: sel.id,
										hospital_patient_id: sel.hospital_patient_id,
										...noteForm
									}, "Round note saved")) setNoteForm({
										...noteForm,
										title: "",
										body: "",
										plan: "",
										family_update: ""
									});
								},
								className: "bg-[#059669] text-white px-6 py-2.5 rounded-full font-black text-xs mt-3",
								children: "✓ SAVE ROUND NOTE"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "space-y-2 mt-3 max-h-96 overflow-y-auto",
								children: notes.filter((x) => x.icu_admission_id === sel.id).map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "border rounded-xl p-3 text-xs bg-[#F0FDF9]",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex justify-between gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [
												x.note_type,
												" — ",
												x.title || ""
											] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-gray-500",
												children: fmtDT(x.created_at)
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-1 whitespace-pre-wrap",
											children: x.body
										}),
										x.plan && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "mt-1",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Plan:" }),
												" ",
												x.plan
											]
										}),
										x.family_update && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "mt-1 text-gray-600",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Family:" }),
												" ",
												x.family_update
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-gray-500 mt-1",
											children: ["— ", x.created_by_name || "ICU Team"]
										})
									]
								}, x.id))
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
						title: "📊 Severity Scores + FAST-HUGS-BID Bundle",
						color: "#7C3AED",
						right: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "bg-[#F5F3FF] border border-[#DDD6FE] text-[#7C3AED] px-3 py-1.5 rounded-full text-xs font-black",
							children: [
								"SOFA ",
								sofaTotal,
								"/24"
							]
						}),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 md:grid-cols-3 gap-2.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
										label: "APACHE II (0–71)",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "number",
											value: scoreForm.apache2,
											onChange: (e) => setScoreForm({
												...scoreForm,
												apache2: e.target.value
											}),
											className: inp
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
										label: "RASS (−5 to +4)",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
											value: scoreForm.rass,
											onChange: (e) => setScoreForm({
												...scoreForm,
												rass: num(e.target.value)
											}),
											className: inp,
											children: [
												-5,
												-4,
												-3,
												-2,
												-1,
												0,
												1,
												2,
												3,
												4
											].map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: n,
												children: n
											}, n))
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
										label: "CAM-ICU Delirium",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
											value: scoreForm.cam_icu,
											onChange: (e) => setScoreForm({
												...scoreForm,
												cam_icu: e.target.value
											}),
											className: inp,
											children: [
												"Negative",
												"Positive",
												"Unable to Assess"
											].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: s }, s))
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
										label: "Braden (pressure ulcer)",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "number",
											value: scoreForm.braden,
											onChange: (e) => setScoreForm({
												...scoreForm,
												braden: e.target.value
											}),
											className: inp
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "md:col-span-2",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
											label: "VTE Prophylaxis",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
												value: scoreForm.vte_prophylaxis,
												onChange: (e) => setScoreForm({
													...scoreForm,
													vte_prophylaxis: e.target.value
												}),
												className: inp,
												children: [
													"Enoxaparin given",
													"Heparin given",
													"Mechanical (stockings)",
													"Contraindicated — bleeding",
													"Not yet prescribed"
												].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: s }, s))
											})
										})
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-xs font-black text-[#334155] mt-3 mb-1.5",
								children: "SOFA — score each organ 0–4"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-2 md:grid-cols-3 gap-2.5",
								children: [
									["sofa_respiration", "Respiration"],
									["sofa_coagulation", "Coagulation"],
									["sofa_liver", "Liver"],
									["sofa_cardiovascular", "Cardiovascular"],
									["sofa_cns", "CNS (GCS)"],
									["sofa_renal", "Renal"]
								].map(([k, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
									label,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
										value: scoreForm[k],
										onChange: (e) => setScoreForm({
											...scoreForm,
											[k]: num(e.target.value)
										}),
										className: inp,
										children: [
											0,
											1,
											2,
											3,
											4
										].map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: n,
											children: n
										}, n))
									})
								}, k))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-xs font-black text-[#059669] mt-4 mb-1.5",
								children: [
									"✅ FAST-HUGS-BID Daily Bundle — ",
									Object.values(scoreForm.bundle).filter(Boolean).length,
									"/",
									BUNDLE.length,
									" done"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid sm:grid-cols-2 gap-1.5",
								children: BUNDLE.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: `flex items-center gap-2 text-[11px] font-bold border rounded-lg px-2.5 py-2 ${scoreForm.bundle[item] ? "bg-[#ECFDF5] border-[#A7F3D0]" : "bg-white"}`,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "checkbox",
											checked: !!scoreForm.bundle[item],
											onChange: (e) => setScoreForm({
												...scoreForm,
												bundle: {
													...scoreForm.bundle,
													[item]: e.target.checked
												}
											})
										}),
										" ",
										item
									]
								}, item))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => insertRow("hospital_icu_scores", {
									icu_admission_id: sel.id,
									hospital_patient_id: sel.hospital_patient_id,
									apache2: nn(scoreForm.apache2),
									sofa_total: sofaTotal,
									sofa_respiration: scoreForm.sofa_respiration,
									sofa_coagulation: scoreForm.sofa_coagulation,
									sofa_liver: scoreForm.sofa_liver,
									sofa_cardiovascular: scoreForm.sofa_cardiovascular,
									sofa_cns: scoreForm.sofa_cns,
									sofa_renal: scoreForm.sofa_renal,
									rass: scoreForm.rass,
									cam_icu: scoreForm.cam_icu,
									braden: nn(scoreForm.braden),
									vte_prophylaxis: scoreForm.vte_prophylaxis,
									bundle: scoreForm.bundle
								}, `Scores saved — SOFA ${sofaTotal}, bundle ${Object.values(scoreForm.bundle).filter(Boolean).length}/${BUNDLE.length}`),
								className: "bg-[#7C3AED] text-white px-6 py-2.5 rounded-full font-black text-xs mt-3",
								children: "✓ SAVE SCORES + BUNDLE"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "space-y-1.5 mt-3",
								children: scores.filter((x) => x.icu_admission_id === sel.id).slice(0, 10).map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "border rounded-lg p-2 text-[11px] flex justify-between flex-wrap gap-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-bold",
											children: fmtDT(x.created_at)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["APACHE II ", x.apache2 ?? "—"] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["SOFA ", x.sofa_total ?? "—"] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["RASS ", x.rass ?? "—"] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["CAM-ICU ", x.cam_icu || "—"] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Braden ", x.braden ?? "—"] })
									]
								}, x.id))
							})
						]
					})]
				}) }),
				tab === "orders" && sel && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid lg:grid-cols-2 gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
						title: "🧪 ICU Orders",
						color: "#D97706",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 gap-2.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
										label: "Order",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
											value: orderForm.order_type,
											onChange: (e) => setOrderForm({
												...orderForm,
												order_type: e.target.value
											}),
											className: inp,
											children: [
												"ABG / VBG",
												"FBC",
												"U&E / Creatinine",
												"LFT",
												"Blood Culture",
												"Sputum Culture",
												"Urine Culture",
												"Chest X-Ray",
												"ECG",
												"Echocardiogram",
												"CT Scan",
												"Ultrasound",
												"Blood Transfusion",
												"Dialysis / CRRT",
												"Physiotherapy",
												"Dietitian Review",
												"Other"
											].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: s }, s))
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
										label: "Department",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
											value: orderForm.department,
											onChange: (e) => setOrderForm({
												...orderForm,
												department: e.target.value
											}),
											className: inp,
											children: [
												"Lab",
												"Radiology",
												"Blood Bank",
												"Cardiology",
												"Physiotherapy",
												"Dietetics",
												"Pharmacy"
											].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: s }, s))
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
										label: "Priority",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
											value: orderForm.priority,
											onChange: (e) => setOrderForm({
												...orderForm,
												priority: e.target.value
											}),
											className: inp,
											children: [
												"stat",
												"urgent",
												"routine"
											].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: s.toUpperCase() }, s))
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
										label: "Details",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											value: orderForm.details,
											onChange: (e) => setOrderForm({
												...orderForm,
												details: e.target.value
											}),
											className: inp
										})
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => insertRow("hospital_icu_orders", {
									icu_admission_id: sel.id,
									hospital_patient_id: sel.hospital_patient_id,
									encounter_id: sel.encounter_id,
									...orderForm,
									status: "requested"
								}, `${orderForm.order_type} ordered → ${orderForm.department}`),
								className: "bg-[#D97706] text-white px-6 py-2.5 rounded-full font-black text-xs mt-3",
								children: "➕ PLACE ORDER"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "space-y-2 mt-3",
								children: orders.filter((x) => x.icu_admission_id === sel.id).map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "border rounded-xl p-2.5 text-xs flex justify-between gap-2 bg-[#FFFBEB]",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: x.order_type }),
										" → ",
										x.department,
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: `px-1.5 py-0.5 rounded-full font-black text-[10px] text-white ${x.priority === "stat" ? "bg-[#DC2626]" : x.priority === "urgent" ? "bg-[#EA580C]" : "bg-[#059669]"}`,
											children: String(x.priority || "").toUpperCase()
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-gray-600",
											children: [
												x.details || "",
												" • ",
												fmtDT(x.created_at),
												" • ",
												x.status
											]
										})
									] }), x.status === "requested" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex gap-1 h-fit",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											onClick: () => updateRow("hospital_icu_orders", x.id, {
												status: "done",
												completed_at: (/* @__PURE__ */ new Date()).toISOString()
											}, "Order marked done"),
											className: "bg-[#059669] text-white px-2.5 py-1 rounded-full font-black",
											children: "DONE"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											onClick: () => updateRow("hospital_icu_orders", x.id, { status: "cancelled" }, "Order cancelled"),
											className: "bg-white border px-2.5 py-1 rounded-full font-black",
											children: "Cancel"
										})]
									})]
								}, x.id))
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
						title: `💊 Doctor Prescriptions on this Encounter (${rxList.length})`,
						color: "#7C3AED",
						right: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => navigate({ to: "/hospital-doctor-dashboard" }),
							className: "bg-[#7C3AED] text-white px-3 py-1.5 rounded-full text-[11px] font-black",
							children: "Open Doctor Page"
						}),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5 max-h-64 overflow-y-auto",
							children: [rxList.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "border rounded-lg p-2 text-[11px] flex justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: r.medication || r.drug_description || r.drug_name || "Drug" }),
									" ",
									r.dosage || r.dose || "",
									" ",
									r.route || "",
									" ",
									r.frequency || ""
								] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-black text-gray-500",
									children: String(r.status || r.release_status || "").toUpperCase()
								})]
							}, r.id)), rxList.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-gray-500",
								children: "No prescription on this encounter yet — prescribe from the Doctor page."
							})]
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
						title: `🔬 Lab / Scan Orders on this Encounter (${diagList.length})`,
						color: "#0056D2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5 max-h-64 overflow-y-auto",
							children: [diagList.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "border rounded-lg p-2 text-[11px] flex justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: Array.isArray(d.tests) ? d.tests.join(", ") : d.tests || d.test_name || d.service || "Test" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-black text-gray-500",
									children: String(d.status || "").toUpperCase()
								})]
							}, d.id)), diagList.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-gray-500",
								children: "No lab / scan order on this encounter yet."
							})]
						})
					})] })]
				}) }),
				tab === "equipment" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
					title: `🔧 ICU Equipment Register — ${equipment.filter((e) => e.status === "in_use").length} in use, ${equipment.filter((e) => e.status === "free").length} free, ${equipment.filter((e) => e.status === "maintenance").length} in maintenance`,
					color: "#475569",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-2.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
								label: "Type",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									value: equipForm.equipment_type,
									onChange: (e) => setEquipForm({
										...equipForm,
										equipment_type: e.target.value
									}),
									className: inp,
									children: EQUIP_TYPES.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: t }, t))
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
								label: "Name / Model",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: equipForm.name,
									onChange: (e) => setEquipForm({
										...equipForm,
										name: e.target.value
									}),
									placeholder: "e.g. Mindray SV300",
									className: inp
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
								label: "Serial / Asset No",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: equipForm.serial,
									onChange: (e) => setEquipForm({
										...equipForm,
										serial: e.target.value
									}),
									className: inp
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
								label: "Location",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: equipForm.location,
									onChange: (e) => setEquipForm({
										...equipForm,
										location: e.target.value
									}),
									className: inp,
									children: [UNITS.map((u) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: u.name }, u.id)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Equipment Store" })]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
								label: "Status",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: equipForm.status,
									onChange: (e) => setEquipForm({
										...equipForm,
										status: e.target.value
									}),
									className: inp,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "free",
											children: "Free"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "in_use",
											children: "In Use"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "maintenance",
											children: "Maintenance"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "faulty",
											children: "Faulty"
										})
									]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex items-end",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => insertRow("hospital_icu_equipment", { ...equipForm }, `${equipForm.equipment_type} added to register`),
									className: "bg-[#475569] text-white px-5 py-2.5 rounded-full font-black text-xs w-full",
									children: "➕ ADD EQUIPMENT"
								})
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5 mt-4",
						children: [equipment.map((e) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: `border-2 rounded-2xl p-3 text-xs ${e.status === "in_use" ? "bg-[#EFF6FF] border-[#93C5FD]" : e.status === "free" ? "bg-[#ECFDF5] border-[#A7F3D0]" : "bg-[#FEF2F2] border-[#FECACA]"}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
										className: "text-[#0F2A44]",
										children: e.equipment_type
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `px-2 py-0.5 rounded-full font-black text-[10px] text-white ${e.status === "in_use" ? "bg-[#0056D2]" : e.status === "free" ? "bg-[#059669]" : "bg-[#DC2626]"}`,
										children: String(e.status).replace("_", " ").toUpperCase()
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-gray-600 mt-1",
									children: [
										e.name || "",
										" ",
										e.serial ? `• S/N ${e.serial}` : "",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
										"📍 ",
										e.location || "—",
										e.assigned_bed ? ` • Bed ${e.assigned_bed}` : ""
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex gap-1 mt-2 flex-wrap",
									children: [
										"free",
										"in_use",
										"maintenance",
										"faulty"
									].filter((s) => s !== e.status).map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => updateRow("hospital_icu_equipment", e.id, { status: s }, `${e.equipment_type} → ${s.replace("_", " ")}`),
										className: "bg-white border px-2 py-1 rounded-full font-bold text-[10px]",
										children: s.replace("_", " ")
									}, s))
								})
							]
						}, e.id)), equipment.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-gray-500",
							children: "No equipment registered yet. Add your ventilators, monitors, pumps, incubators and dialysis machines above."
						})]
					})]
				}) }),
				tab === "roster" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
					title: "👩‍⚕️ ICU Staff Roster + Nurse : Patient Ratio",
					color: "#DB2777",
					right: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-[11px] font-black bg-[#FDF2F8] border border-[#FBCFE8] text-[#DB2777] px-3 py-1.5 rounded-full",
						children: [
							kpi.occ,
							" patients • ",
							roster.filter((r) => String(r.duty_date).slice(0, 10) === todayStr && /nurse/i.test(r.role || "")).length,
							" nurses on duty today",
							roster.filter((r) => String(r.duty_date).slice(0, 10) === todayStr && /nurse/i.test(r.role || "")).length > 0 ? ` • 1 : ${(kpi.occ / Math.max(1, roster.filter((r) => String(r.duty_date).slice(0, 10) === todayStr && /nurse/i.test(r.role || "")).length)).toFixed(1)}` : ""
						]
					}),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-2.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(F, {
									label: "Staff Name",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: rosterForm.staff_name,
										onChange: (e) => setRosterForm({
											...rosterForm,
											staff_name: e.target.value
										}),
										list: "icu-staff",
										placeholder: "Type or pick staff",
										className: inp
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("datalist", {
										id: "icu-staff",
										children: staff.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: s.full_name }, s.id))
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
									label: "Role",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
										value: rosterForm.role,
										onChange: (e) => setRosterForm({
											...rosterForm,
											role: e.target.value
										}),
										className: inp,
										children: [
											"Intensivist / Consultant",
											"ICU Registrar",
											"ICU Nurse",
											"Nurse In-Charge",
											"Respiratory Therapist",
											"Physiotherapist",
											"Pharmacist",
											"Dietitian",
											"Biomedical Engineer",
											"Ward Attendant"
										].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: s }, s))
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
									label: "Unit",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
										value: rosterForm.unit,
										onChange: (e) => setRosterForm({
											...rosterForm,
											unit: e.target.value
										}),
										className: inp,
										children: UNITS.map((u) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: u.id,
											children: u.name
										}, u.id))
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
									label: "Shift",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
										value: rosterForm.shift,
										onChange: (e) => setRosterForm({
											...rosterForm,
											shift: e.target.value
										}),
										className: inp,
										children: [
											"Morning (7am–7pm)",
											"Night (7pm–7am)",
											"Morning (7am–2pm)",
											"Afternoon (2pm–9pm)",
											"Night (9pm–7am)",
											"On Call"
										].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: s }, s))
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
									label: "Duty Date",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "date",
										value: rosterForm.duty_date,
										onChange: (e) => setRosterForm({
											...rosterForm,
											duty_date: e.target.value
										}),
										className: inp
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
									label: "Bed Assignment",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: rosterForm.bed_assignment,
										onChange: (e) => setRosterForm({
											...rosterForm,
											bed_assignment: e.target.value
										}),
										placeholder: "e.g. ICU-01, ICU-02",
										className: inp
									})
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => {
								if (!rosterForm.staff_name.trim()) {
									toast.error("Enter staff name");
									return;
								}
								insertRow("hospital_icu_roster", { ...rosterForm }, `${rosterForm.staff_name} rostered — ${rosterForm.shift}`);
							},
							className: "bg-[#DB2777] text-white px-6 py-2.5 rounded-full font-black text-xs mt-3",
							children: "➕ ADD TO ROSTER"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "overflow-x-auto mt-4",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
								className: "w-full text-[11px] min-w-[760px]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", {
									className: "bg-[#FDF2F8] text-left",
									children: [
										"Date",
										"Staff",
										"Role",
										"Unit",
										"Shift",
										"Beds",
										""
									].map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "p-2",
										children: h
									}, h))
								}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: roster.slice(0, 60).map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
									className: `border-t ${String(r.duty_date).slice(0, 10) === todayStr ? "bg-[#FDF2F8] font-bold" : ""}`,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-2",
											children: fmtD(r.duty_date)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-2",
											children: r.staff_name
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-2",
											children: r.role
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-2",
											children: unitOf(r.unit).name
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-2",
											children: r.shift
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-2",
											children: r.bed_assignment || "—"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-2",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												onClick: async () => {
													try {
														await supabase.from("hospital_icu_roster").delete().eq("id", r.id);
														toast.success("Removed from roster");
														load();
													} catch {
														toast.error("Could not remove");
													}
												},
												className: "text-[#DC2626] font-black",
												children: "Remove"
											})
										})
									]
								}, r.id)) })]
							})
						})
					]
				}) }),
				tab === "outcomes" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [sel && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
					title: `🚪 Transfer / Discharge — ${selPat?.full_name || "Patient"} (${sel.bed_label})`,
					color: "#EA580C",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid md:grid-cols-2 xl:grid-cols-4 gap-2.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
									label: "Outcome",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										value: outcome.status,
										onChange: (e) => setOutcome({
											...outcome,
											status: e.target.value
										}),
										className: inp,
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "stepdown",
												children: "Step-Down to HDU / Ward"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "discharged",
												children: "Discharge Home (→ Billing)"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "transferred",
												children: "Transfer to Another Hospital"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "lama",
												children: "LAMA — Left Against Medical Advice"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "dead",
												children: "Death"
											})
										]
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
									label: "Destination",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
										value: outcome.destination,
										onChange: (e) => setOutcome({
											...outcome,
											destination: e.target.value
										}),
										className: inp,
										children: [
											"HDU / Step-Down",
											"General Ward",
											"Male Ward",
											"Female Ward",
											"Paediatric Ward",
											"Maternity Ward",
											"Private Ward",
											"Home",
											"Another Hospital",
											"Mortuary"
										].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: s }, s))
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
									label: "Move to Another Bed (any unit)",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										defaultValue: "",
										onChange: (e) => moveBed(e.target.value),
										className: inp,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "",
											children: "— Select any bed —"
										}), UNITS.map((u) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("optgroup", {
											label: `${u.icon} ${u.name} — Beds ${u.bedStart}–${u.bedStart + u.beds - 1}`,
											children: bedBoard.filter((b) => b.unit === u.id && b.label !== sel.bed_label).map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
												value: b.label,
												children: [
													"Bed ",
													b.bedNumber,
													" • ",
													b.label,
													" — ",
													bedStatusText(b)
												]
											}, b.label))
										}, u.id))]
									})
								}),
								outcome.status === "dead" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
									label: "Cause of Death",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: outcome.cause_of_death,
										onChange: (e) => setOutcome({
											...outcome,
											cause_of_death: e.target.value
										}),
										placeholder: "e.g. Septic shock with multi-organ failure",
										className: inp
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "md:col-span-2 xl:col-span-4",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(F, {
										label: "Handover / Discharge Summary",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
											value: outcome.notes,
											onChange: (e) => setOutcome({
												...outcome,
												notes: e.target.value
											}),
											rows: 3,
											placeholder: "Condition on transfer, lines in situ, infusions running, pending results, follow-up plan…",
											className: inp
										})
									})
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: dischargeFromIcu,
							className: `px-6 py-2.5 rounded-full font-black text-xs mt-3 text-white ${outcome.status === "dead" ? "bg-[#334155]" : "bg-[#EA580C]"}`,
							children: outcome.status === "dead" ? "🕊 RECORD DEATH + FREE BED" : "✓ COMPLETE TRANSFER / DISCHARGE + FREE BED"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-[11px] text-gray-500 mt-2",
							children: [
								"Bed becomes ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "available" }),
								" again immediately. Step-down sends the ward admission to the destination ward. Discharge home sends the encounter to ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Billing" }),
								"."
							]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
					title: `📋 ICU Outcomes Register — ${history.length} completed`,
					color: "#334155",
					right: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => exportCsv(`icu-outcomes-${todayStr}.csv`, history.map((a) => [
							patMap[a.hospital_patient_id]?.full_name || "",
							patMap[a.hospital_patient_id]?.mrn || "",
							unitOf(a.unit).name,
							a.bed_label,
							a.diagnosis,
							a.admitted_at,
							a.discharged_at,
							a.status,
							a.discharge_destination,
							a.cause_of_death || ""
						]), [
							"Patient",
							"MRN",
							"Unit",
							"Bed",
							"Diagnosis",
							"Admitted",
							"Out",
							"Outcome",
							"Destination",
							"Cause of Death"
						]),
						className: "bg-[#334155] text-white px-3 py-1.5 rounded-full text-[11px] font-black flex items-center gap-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-3.5 h-3.5" }), " Export CSV"]
					}),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "overflow-x-auto",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
							className: "w-full text-[11px] min-w-[900px]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", {
								className: "bg-[#F1F5F9] text-left",
								children: [
									"Patient",
									"Unit / Bed",
									"Diagnosis",
									"Admitted",
									"Out",
									"LOS",
									"Outcome",
									"Destination"
								].map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "p-2",
									children: h
								}, h))
							}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: history.slice(0, 100).map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								className: "border-t",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
										className: "p-2 font-bold",
										children: [patMap[a.hospital_patient_id]?.full_name || "Patient", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-gray-500 font-normal",
											children: patMap[a.hospital_patient_id]?.mrn || ""
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
										className: "p-2",
										children: [
											unitOf(a.unit).name,
											" • ",
											a.bed_label
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "p-2",
										children: a.diagnosis || a.indication || "—"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "p-2",
										children: fmtDT(a.admitted_at)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "p-2",
										children: fmtDT(a.discharged_at)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "p-2",
										children: a.admitted_at && a.discharged_at ? `${Math.max(0, Math.round((new Date(a.discharged_at).getTime() - new Date(a.admitted_at).getTime()) / 36e5))}h` : "—"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
										className: "p-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: `px-2 py-0.5 rounded-full font-black text-white ${a.status === "dead" ? "bg-[#334155]" : a.status === "discharged" ? "bg-[#059669]" : a.status === "lama" ? "bg-[#D97706]" : "bg-[#0056D2]"}`,
											children: String(a.status).toUpperCase()
										}), a.cause_of_death && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-gray-500 mt-0.5",
											children: a.cause_of_death
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "p-2",
										children: a.discharge_destination || "—"
									})
								]
							}, a.id)) })]
						})
					}), history.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-gray-500",
						children: "No completed ICU stay yet."
					})]
				})] }),
				tab === "reports" && (() => {
					const all = [...icuAdm, ...history];
					const deaths = history.filter((a) => a.status === "dead").length;
					const mortality = history.length ? Math.round(deaths / history.length * 100) : 0;
					const losH = history.filter((a) => a.admitted_at && a.discharged_at).map((a) => (new Date(a.discharged_at).getTime() - new Date(a.admitted_at).getTime()) / 36e5);
					const avgLos = losH.length ? (losH.reduce((t, x) => t + x, 0) / losH.length / 24).toFixed(1) : "—";
					const ventDays = all.filter((a) => a.ventilated).reduce((t, a) => t + Math.max(1, daysSince(a.admitted_at) + 1), 0);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 md:grid-cols-4 gap-2.5 mt-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KPI, {
									icon: "🚨",
									label: "Total ICU Admissions",
									value: all.length,
									sub: `${kpi.occ} currently in unit`,
									color: "#DC2626",
									bg: "#FEF2F2"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KPI, {
									icon: "🕊",
									label: "ICU Mortality",
									value: `${mortality}%`,
									sub: `${deaths} death(s) of ${history.length} completed`,
									color: "#334155",
									bg: "#E2E8F0"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KPI, {
									icon: "🕐",
									label: "Average Length of Stay",
									value: `${avgLos} days`,
									sub: "Completed stays",
									color: "#0056D2",
									bg: "#EFF6FF"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KPI, {
									icon: "🫁",
									label: "Ventilator Days",
									value: ventDays,
									sub: `${kpi.vent} ventilated now`,
									color: "#7C3AED",
									bg: "#F5F3FF"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid lg:grid-cols-2 gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
								title: "Occupancy by Unit",
								color: "#DC2626",
								children: UNITS.map((u) => {
									const occ = bedBoard.filter((b) => b.unit === u.id).filter((b) => b.status === "occupied").length;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mb-2.5 text-xs",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex justify-between font-bold",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
												u.icon,
												" ",
												u.name
											] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
												occ,
												"/",
												u.beds,
												" (",
												Math.round(occ / u.beds * 100),
												"%)"
											] })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "h-3 rounded-full bg-[#E2E8F0] mt-1 overflow-hidden",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "h-full",
												style: {
													width: `${occ / u.beds * 100}%`,
													background: u.color
												}
											})
										})]
									}, u.id);
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
								title: "Admissions by Source + Outcome",
								color: "#059669",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xs font-black text-gray-500 mb-1.5",
										children: "SOURCE"
									}),
									SOURCES.map((s) => {
										const n = all.filter((a) => a.source === s).length;
										if (!n) return null;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex justify-between border-b py-1.5 text-xs",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: s }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: n })]
										}, s);
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xs font-black text-gray-500 mt-3 mb-1.5",
										children: "OUTCOME"
									}),
									[
										["stepdown", "Step-Down to HDU/Ward"],
										["discharged", "Discharged Home"],
										["transferred", "Transferred Out"],
										["lama", "LAMA"],
										["dead", "Death"]
									].map(([id, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between border-b py-1.5 text-xs",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: label }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: history.filter((a) => a.status === id).length })]
									}, id))
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
							title: "🖨 SBAR Handover Sheet — print for shift handover",
							color: "#0F2A44",
							right: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => window.print(),
								className: "bg-[#0F2A44] text-white px-3 py-1.5 rounded-full text-[11px] font-black flex items-center gap-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, { className: "w-3.5 h-3.5" }), " Print"]
							}),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "overflow-x-auto",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
									className: "w-full text-[11px] min-w-[980px]",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", {
										className: "bg-[#0F2A44] text-white text-left",
										children: [
											"Bed",
											"Patient",
											"Diagnosis",
											"Acuity",
											"Vent",
											"Latest Vitals",
											"NEWS2 / GCS",
											"Infusions",
											"Plan"
										].map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "p-2",
											children: h
										}, h))
									}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: icuAdm.map((a) => {
										const p = patMap[a.hospital_patient_id];
										const o = latestObs(a.id);
										const n = o ? news2(o) : null;
										const lastNote = notes.find((x) => x.icu_admission_id === a.id);
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
											className: "border-t align-top",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: "p-2 font-black",
													children: a.bed_label
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
													className: "p-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: p?.full_name || "Patient" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "text-gray-500",
														children: [
															p?.mrn || "",
															" • ",
															ageOf(p?.date_of_birth),
															" • Day ",
															daysSince(a.admitted_at) + 1
														]
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: "p-2",
													children: a.diagnosis || a.indication || "—"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: "p-2 font-black",
													style: { color: acuityOf(a.acuity).color },
													children: acuityOf(a.acuity).label
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: "p-2",
													children: a.ventilated ? "🫁 Yes" : "No"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: "p-2",
													children: o ? `HR ${o.pulse_bpm ?? "—"} • BP ${o.systolic_bp ?? "—"}/${o.diastolic_bp ?? "—"} • SpO₂ ${o.spo2_percent ?? "—"}% • RR ${o.respiratory_rate ?? "—"}` : "Not charted"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
													className: "p-2",
													children: [
														n ? `NEWS2 ${n.score}` : "—",
														" / GCS ",
														o?.gcs_total ?? "—"
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: "p-2",
													children: activeInf(a.id).map((x) => x.drug).join(", ") || "—"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: "p-2",
													children: lastNote?.plan || "—"
												})
											]
										}, a.id);
									}) })]
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-2 mt-3 flex-wrap",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										onClick: () => exportCsv(`icu-patients-${todayStr}.csv`, icuAdm.map((a) => [
											a.bed_label,
											unitOf(a.unit).name,
											patMap[a.hospital_patient_id]?.full_name || "",
											patMap[a.hospital_patient_id]?.mrn || "",
											a.diagnosis,
											a.acuity,
											a.ventilated ? "Yes" : "No",
											a.admitted_at,
											a.consultant
										]), [
											"Bed",
											"Unit",
											"Patient",
											"MRN",
											"Diagnosis",
											"Acuity",
											"Ventilated",
											"Admitted",
											"Consultant"
										]),
										className: "bg-[#059669] text-white px-4 py-2 rounded-full text-xs font-black flex items-center gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-3.5 h-3.5" }), " Export Current Patients CSV"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => navigate({ to: "/hospital-admissions" }),
										className: "bg-white border px-4 py-2 rounded-full text-xs font-black",
										children: "🛏 Admissions & Wards"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => navigate({ to: "/hospital-oxygen" }),
										className: "bg-white border px-4 py-2 rounded-full text-xs font-black",
										children: "💨 Oxygen Desk"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => navigate({ to: "/hospital-surgical-ot" }),
										className: "bg-white border px-4 py-2 rounded-full text-xs font-black",
										children: "🔪 Surgical OT"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => navigate({ to: "/hospital-billing" }),
										className: "bg-white border px-4 py-2 rounded-full text-xs font-black",
										children: "🧾 Billing"
									})
								]
							})]
						})
					] });
				})(),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-center text-[11px] text-gray-400 py-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "inline w-3.5 h-3.5 mr-1" }),
						" D-CoRaMed Critical Care • ICU / HDU / PICU / NICU / CCU / Neuro / Burns / Isolation • ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stethoscope, { className: "inline w-3.5 h-3.5" }),
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Activity, { className: "inline w-3.5 h-3.5" }),
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BedDouble, { className: "inline w-3.5 h-3.5" }),
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "inline w-3.5 h-3.5" }),
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wind, { className: "inline w-3.5 h-3.5" }),
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClipboardList, { className: "inline w-3.5 h-3.5" }),
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "inline w-3.5 h-3.5" })
					]
				})
			]
		})
	});
}
//#endregion
export { IcuWithBoundary as component };
