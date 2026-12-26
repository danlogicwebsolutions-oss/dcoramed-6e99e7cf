import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { w as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth } from "./use-auth-oI6wqyqc.mjs";
import { D as Syringe, Et as MoveHorizontal, J as Search, M as SquareCheckBig, Mt as MessagesSquare, Wt as LoaderCircle, Xt as LayoutGrid, Yn as ChevronRight, Zn as ChevronDown, ft as Pill, gn as Flag, gr as Bell, ln as Heart, n as X, nt as RefreshCw, q as SendHorizontal, qt as ListChecks, un as HeartPulse, vn as FileText, vr as BedDouble, x as TriangleAlert } from "../_libs/lucide-react.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { m as Tooltip, o as XAxis, p as ResponsiveContainer, s as Area, t as AreaChart } from "../_libs/recharts+[...].mjs";
import { a as useHospital } from "./use-hospital-D5MGPrJt.mjs";
import { n as useHospitalLogo } from "./use-hospital-logo-Da1KjNPj.mjs";
import { t as useMyAvatar } from "./use-my-avatar-DP39vQ6t.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-nurse-dashboard-Bhqdqw3p.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var db = supabase;
var STAGE_MAP = {
	"Admission": "reception",
	"Reception": "reception",
	"Triage": "triage",
	"Doctor": "doctor",
	"Diagnostics": "diagnostics",
	"Review": "review",
	"Pharmacy": "pharmacy",
	"Billing": "billing",
	"Completed": "completed",
	"Discharged": "completed",
	"admission": "reception",
	"Admitted": "reception",
	"admitted": "reception",
	"reception": "reception",
	"triage": "triage",
	"doctor": "doctor",
	"Consultation": "doctor",
	"consultation": "doctor",
	"Consult": "doctor",
	"consult": "doctor",
	"Lab": "diagnostics",
	"lab": "diagnostics",
	"Laboratory": "diagnostics",
	"laboratory": "diagnostics",
	"diagnostics": "diagnostics",
	"review": "review",
	"pharmacy": "pharmacy",
	"billing": "billing",
	"completed": "completed",
	"discharged": "completed",
	"Discharge": "completed",
	"discharge": "completed",
	"Checkout": "billing",
	"checkout": "billing",
	"Waiting": "reception",
	"waiting": "reception"
};
function initials(name) {
	return (name || "?").split(" ").filter(Boolean).slice(0, 2).map((s) => s[0]?.toUpperCase()).join("");
}
function hhmm(iso) {
	return iso ? new Date(iso).toLocaleTimeString([], {
		hour: "2-digit",
		minute: "2-digit"
	}) : "—";
}
function age(dob) {
	return dob ? Math.floor((Date.now() - new Date(dob).getTime()) / (365.25 * 864e5)) : null;
}
function waitMin(iso) {
	return Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 6e4));
}
function priority(waited) {
	if (waited >= 45) return {
		label: "HIGH",
		cls: "bg-destructive text-destructive-foreground"
	};
	if (waited >= 20) return {
		label: "MEDIUM",
		cls: "bg-accent text-accent-foreground"
	};
	return {
		label: "LOW",
		cls: "bg-primary text-primary-foreground"
	};
}
var VITAL_FIELDS = [
	{
		key: "temperature_c",
		label: "Temperature (°C)",
		placeholder: "e.g. 37.2",
		unit: "°C",
		options: [
			"36.0",
			"36.5",
			"37.0",
			"37.2",
			"37.5",
			"38.0"
		],
		inputMode: "decimal"
	},
	{
		key: "pulse_bpm",
		label: "Pulse (bpm)",
		placeholder: "e.g. 80",
		unit: "bpm",
		options: [
			"60",
			"68",
			"72",
			"78",
			"80",
			"88"
		],
		inputMode: "numeric"
	},
	{
		key: "respiratory_rate",
		label: "Respiratory rate",
		placeholder: "e.g. 20",
		unit: "/min",
		options: [
			"12",
			"16",
			"18",
			"20",
			"22",
			"24"
		],
		inputMode: "numeric"
	},
	{
		key: "systolic_bp",
		label: "Systolic BP",
		placeholder: "e.g. 120",
		unit: "mmHg",
		options: [
			"90",
			"100",
			"110",
			"120",
			"130",
			"140"
		],
		inputMode: "numeric"
	},
	{
		key: "diastolic_bp",
		label: "Diastolic BP",
		placeholder: "e.g. 80",
		unit: "mmHg",
		options: [
			"60",
			"70",
			"80",
			"85",
			"90",
			"95"
		],
		inputMode: "numeric"
	},
	{
		key: "spo2_percent",
		label: "SpO₂ (%)",
		placeholder: "e.g. 98",
		unit: "%",
		options: [
			"92",
			"94",
			"95",
			"96",
			"97",
			"98"
		],
		inputMode: "numeric"
	},
	{
		key: "weight_kg",
		label: "Weight (kg)",
		placeholder: "e.g. 70",
		unit: "kg",
		options: [
			"3.2",
			"10",
			"25",
			"45",
			"55",
			"65"
		],
		inputMode: "decimal"
	},
	{
		key: "height_cm",
		label: "Height (cm)",
		placeholder: "e.g. 165",
		unit: "cm",
		options: [
			"50",
			"90",
			"150",
			"160",
			"165",
			"170"
		],
		inputMode: "numeric"
	},
	{
		key: "glucose_mmol",
		label: "Glucose (mmol/L)",
		placeholder: "e.g. 5.4",
		unit: "mmol/L",
		options: [
			"3.5",
			"4.5",
			"5.0",
			"5.4",
			"6.0",
			"7.8"
		],
		inputMode: "decimal"
	},
	{
		key: "pain_score",
		label: "Pain score (0-10)",
		placeholder: "0-10",
		unit: "/10",
		options: [
			"0",
			"1",
			"2",
			"3",
			"4",
			"5",
			"6",
			"7",
			"8",
			"9",
			"10"
		],
		inputMode: "numeric"
	},
	{
		key: "muac_cm",
		label: "MUAC (cm)",
		placeholder: "e.g. 23",
		unit: "cm",
		options: [
			"11.5",
			"12.5",
			"13.5",
			"22",
			"23",
			"24"
		],
		inputMode: "decimal"
	}
];
var EMPTY = {
	patient: "",
	temperature_c: "",
	pulse_bpm: "",
	respiratory_rate: "",
	systolic_bp: "",
	diastolic_bp: "",
	bp: "",
	spo2_percent: "",
	weight_kg: "",
	height_cm: "",
	glucose_mmol: "",
	pain_score: "",
	muac_cm: "",
	notes: ""
};
var FIELD_COLORS = {
	temperature_c: "border-[#FF8A00] bg-[#FFF7ED]",
	pulse_bpm: "border-[#E11D48] bg-[#FFF1F2]",
	respiratory_rate: "border-[#00A69C] bg-[#ECFDF5]",
	systolic_bp: "border-[#0056D2] bg-[#EFF6FF]",
	diastolic_bp: "border-[#7C3AED] bg-[#F5F3FF]",
	spo2_percent: "border-[#0891B2] bg-[#ECFEFF]",
	weight_kg: "border-[#16A34A] bg-[#F0FDF4]",
	height_cm: "border-[#EA580C] bg-[#FFF7ED]",
	glucose_mmol: "border-[#DB2777] bg-[#FDF2F8]",
	pain_score: "border-[#DC2626] bg-[#FEF2F2]",
	muac_cm: "border-[#65A30D] bg-[#F7FEE7]"
};
function VitalField({ field, value, onChange, onClear }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `rounded-xl border-2 p-3 shadow-sm ${FIELD_COLORS[field.key] || "border-border bg-white"}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center justify-between gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
				className: "text-sm font-bold text-slate-800",
				children: field.label
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: onClear,
				className: "rounded-full border border-white bg-white/80 px-2 py-0.5 text-[11px] font-semibold text-muted-foreground hover:bg-white",
				children: "Clear"
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			className: "mt-2 w-full rounded-lg border-2 border-white bg-white px-3 py-2.5 text-base font-semibold shadow-sm outline-none focus:border-primary",
			inputMode: field.inputMode || "decimal",
			placeholder: field.placeholder,
			value,
			onChange: (e) => onChange(e.target.value)
		})]
	});
}
function NurseDashboard() {
	const ctx = useHospital();
	const { url: avatarUrl } = useMyAvatar();
	const { user } = useAuth();
	const navigate = useNavigate();
	const hospitalId = ctx.hospital?.id ?? null;
	const logoUrl = useHospitalLogo(ctx.hospital?.logo_path ?? null);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [staff, setStaff] = (0, import_react.useState)(null);
	const [department, setDepartment] = (0, import_react.useState)(null);
	const [triage, setTriage] = (0, import_react.useState)([]);
	const [openCount, setOpenCount] = (0, import_react.useState)(0);
	const [admittedToday, setAdmittedToday] = (0, import_react.useState)(0);
	const [wards, setWards] = (0, import_react.useState)([]);
	const [meds, setMeds] = (0, import_react.useState)([]);
	const [completedCount, setCompletedCount] = (0, import_react.useState)(0);
	const [vitals, setVitals] = (0, import_react.useState)([]);
	const [form, setForm] = (0, import_react.useState)({ ...EMPTY });
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [search, setSearch] = (0, import_react.useState)("");
	const [updatedAt, setUpdatedAt] = (0, import_react.useState)(/* @__PURE__ */ new Date());
	const [showWaiting, setShowWaiting] = (0, import_react.useState)(false);
	const [showInjections, setShowInjections] = (0, import_react.useState)(false);
	const [expandedInjectionPatient, setExpandedInjectionPatient] = (0, import_react.useState)(null);
	const scrollRef = (0, import_react.useRef)(null);
	const dragRef = (0, import_react.useRef)({
		down: false,
		startX: 0,
		startScroll: 0,
		moved: false
	});
	const [isDragging, setIsDragging] = (0, import_react.useState)(false);
	const onDragStart = (e) => {
		const el = scrollRef.current;
		if (!el) return;
		if (e.target.closest("input, textarea, select")) return;
		dragRef.current = {
			down: true,
			startX: e.clientX,
			startScroll: el.scrollLeft,
			moved: false
		};
		setIsDragging(true);
		try {
			e.currentTarget.setPointerCapture(e.pointerId);
		} catch (err) {}
	};
	const onDragMove = (e) => {
		const el = scrollRef.current;
		if (!el || !dragRef.current.down) return;
		const dx = e.clientX - dragRef.current.startX;
		if (Math.abs(dx) > 6) dragRef.current.moved = true;
		if (dragRef.current.moved) el.scrollLeft = dragRef.current.startScroll - dx;
	};
	const onDragEnd = () => {
		dragRef.current.down = false;
		setIsDragging(false);
		setTimeout(() => {
			dragRef.current.moved = false;
		}, 0);
	};
	const onDragClickCapture = (e) => {
		if (dragRef.current.moved) {
			e.preventDefault();
			e.stopPropagation();
		}
	};
	const load = (0, import_react.useCallback)(async () => {
		if (!hospitalId || !user) {
			setLoading(false);
			return;
		}
		setLoading(true);
		const today = /* @__PURE__ */ new Date();
		today.setHours(0, 0, 0, 0);
		try {
			const [st, tri, open, adm, wd, md, vt, comp] = await Promise.all([
				db.from("hospital_staff").select("id, full_name, staff_code, department_id").eq("hospital_id", hospitalId).eq("user_id", user.id).maybeSingle(),
				db.from("hospital_encounters").select("id, created_at, chief_complaint, patient:hospital_patients(id, full_name, mrn, date_of_birth)").eq("hospital_id", hospitalId).eq("status", "open").eq("stage", STAGE_MAP["Triage"] || "triage").order("created_at"),
				db.from("hospital_encounters").select("id", {
					count: "exact",
					head: true
				}).eq("hospital_id", hospitalId).eq("status", "open"),
				db.from("hospital_admissions").select("id", {
					count: "exact",
					head: true
				}).eq("hospital_id", hospitalId).gte("admitted_at", today.toISOString()),
				db.from("hospital_wards").select("id, ward_name, total_beds, occupied_beds").eq("hospital_id", hospitalId).order("ward_name"),
				db.from("hospital_prescriptions").select("id, medication, dosage, route, frequency, created_at, injection_status, encounter:hospital_encounters(id, chief_complaint, diagnosis, patient:hospital_patients(id, full_name, mrn))").eq("hospital_id", hospitalId).eq("injection_status", "pending").order("created_at").limit(500),
				db.from("hospital_vitals").select("id, created_at, pulse_bpm, spo2_percent, temperature_c, weight_kg, height_cm, systolic_bp, diastolic_bp, respiratory_rate, pain_score, glucose_mmol, muac_cm, notes").eq("hospital_id", hospitalId).gte("created_at", (/* @__PURE__ */ new Date(Date.now() - 4 * 36e5)).toISOString()).order("created_at"),
				db.from("hospital_prescriptions").select("id", {
					count: "exact",
					head: true
				}).eq("hospital_id", hospitalId).in("injection_status", [
					"completed",
					"given",
					"administered",
					"done"
				])
			]);
			if (tri.error) throw tri.error;
			setStaff(st.data ?? null);
			if (st.data?.department_id) {
				const { data } = await db.from("hospital_departments").select("name").eq("id", st.data.department_id).maybeSingle();
				setDepartment(data?.name ?? null);
			}
			setTriage(tri.data ?? []);
			setOpenCount(open.count ?? 0);
			setAdmittedToday(adm.count ?? 0);
			setWards(wd.data ?? []);
			setMeds(md.data ?? []);
			setVitals(vt.data ?? []);
			setCompletedCount(comp.count ?? 0);
			setUpdatedAt(/* @__PURE__ */ new Date());
		} catch (e) {
			toast.error(e.message ?? "Could not load the nurse dashboard");
		} finally {
			setLoading(false);
		}
	}, [hospitalId, user]);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	(0, import_react.useEffect)(() => {
		if (!hospitalId) return;
		const ch = supabase.channel(`nurse-dash-${hospitalId}`).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "hospital_encounters",
			filter: `hospital_id=eq.${hospitalId}`
		}, () => void load()).subscribe();
		return () => {
			supabase.removeChannel(ch);
		};
	}, [hospitalId, load]);
	const occupancy = (0, import_react.useMemo)(() => {
		const total = wards.reduce((s, w) => s + (w.total_beds ?? 0), 0);
		const used = wards.reduce((s, w) => s + (w.occupied_beds ?? 0), 0);
		return {
			total,
			used,
			pct: total ? Math.round(used / total * 100) : 0
		};
	}, [wards]);
	const latest = vitals[vitals.length - 1] ?? null;
	const trend = vitals.filter((v) => v.pulse_bpm != null).map((v) => ({
		t: hhmm(v.created_at),
		hr: Number(v.pulse_bpm)
	}));
	const critical = triage.filter((r) => waitMin(r.created_at) >= 45).length + wards.filter((w) => w.total_beds && w.occupied_beds >= w.total_beds).length;
	const visible = triage.filter((r) => !search.trim() || [
		r.patient?.full_name,
		r.patient?.mrn,
		r.chief_complaint
	].some((v) => String(v ?? "").toLowerCase().includes(search.toLowerCase())));
	const medsByPatient = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		(meds || []).forEach((m) => {
			const name = m.encounter?.patient?.full_name || "Patient";
			const mrn = m.encounter?.patient?.mrn || "";
			const key = `${name}||${mrn}`;
			if (!map.has(key)) map.set(key, {
				key,
				name,
				mrn,
				meds: []
			});
			map.get(key).meds.push(m);
		});
		return [...map.values()];
	}, [meds]);
	const setField = (key, v) => setForm((f) => ({
		...f,
		[key]: v
	}));
	const submitVitals = async (sendToDoctor) => {
		if (!hospitalId) return;
		if (!form.patient) return toast.error("Choose a patient from the triage queue");
		const payload = {
			hospital_id: hospitalId,
			encounter_id: form.patient,
			notes: form.notes.trim() || null
		};
		for (const k of [
			"temperature_c",
			"pulse_bpm",
			"spo2_percent",
			"respiratory_rate",
			"pain_score",
			"weight_kg",
			"height_cm",
			"glucose_mmol",
			"muac_cm",
			"systolic_bp",
			"diastolic_bp"
		]) {
			const v = form[k];
			if (v !== "" && v != null && !isNaN(Number(v))) payload[k] = Number(v);
		}
		if ((!payload.systolic_bp || !payload.diastolic_bp) && form.bp) {
			const [s, d] = String(form.bp).split("/").map((x) => Number(String(x).trim()));
			if (!payload.systolic_bp && !isNaN(s)) payload.systolic_bp = s;
			if (!payload.diastolic_bp && !isNaN(d)) payload.diastolic_bp = d;
		}
		if (payload.systolic_bp && payload.diastolic_bp) payload.bp = `${payload.systolic_bp}/${payload.diastolic_bp}`;
		setBusy(true);
		try {
			const { error } = await db.from("hospital_vitals").insert(payload);
			if (error) throw error;
			if (sendToDoctor) {
				const { error: e2 } = await db.from("hospital_encounters").update({
					stage: STAGE_MAP["Doctor"] || "doctor",
					status: "open"
				}).eq("id", form.patient).eq("hospital_id", hospitalId);
				if (e2) throw e2;
			}
			toast.success(sendToDoctor ? "Vitals saved and patient sent to doctor" : "Vitals saved");
			setForm({ ...EMPTY });
			load();
		} catch (e) {
			toast.error(e.message);
		} finally {
			setBusy(false);
		}
	};
	if (ctx.loading || loading && hospitalId && !triage.length && !wards.length) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-screen items-center justify-center bg-gradient-to-br from-[#eef6ff] via-[#e0f2ff] to-[#d1fae5]",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-7 w-7 animate-spin text-primary" })
	});
	if (!hospitalId) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-screen items-center justify-center bg-gradient-to-br from-[#eef6ff] via-[#e0f2ff] to-[#d1fae5] p-6 text-center text-muted-foreground",
		children: "Your account isn't linked to a hospital yet. Ask your hospital administrator to add you as staff."
	});
	const nurseName = staff?.full_name || user?.user_metadata?.full_name || user?.email || "Nurse";
	const card = "rounded-2xl border border-border bg-white shadow-sm";
	const field = "w-full rounded-lg border border-border bg-muted/50 px-3 py-2 text-sm outline-none focus:border-primary";
	const go = (to) => navigate({ to });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen bg-gradient-to-br from-[#eef6ff] via-[#e0f2ff] to-[#d1fae5] p-3 sm:p-6",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-[1400px] overflow-hidden rounded-3xl bg-white/95 shadow-xl backdrop-blur",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "flex flex-wrap items-center gap-4 bg-gradient-to-r from-[#0056D2] via-[#00A69C] to-[#0f4c5c] px-5 py-5 text-white sm:px-8",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3",
						children: [logoUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: logoUrl,
							alt: ctx.hospital?.name ?? "Hospital logo",
							className: "h-12 w-12 rounded-lg bg-white object-contain p-1"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex h-12 w-12 items-center justify-center rounded-lg bg-white/15",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeartPulse, { className: "h-6 w-6 text-white" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xl font-bold uppercase tracking-wide sm:text-2xl",
							children: ctx.hospital?.name || "Hospital"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs font-medium uppercase tracking-[0.2em] text-white/80",
							children: "Nurse Dashboard"
						})] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ml-auto flex flex-wrap items-center gap-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "h-4 w-4" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: search,
										onChange: (e) => setSearch(e.target.value),
										placeholder: "Search patient...",
										className: "w-40 bg-transparent text-sm text-white outline-none placeholder:text-white/60"
									}),
									search && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => setSearch(""),
										"aria-label": "Clear search",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" })
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => document.getElementById("triage-queue")?.scrollIntoView({ behavior: "smooth" }),
								className: "relative",
								"aria-label": "Patients waiting",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, { className: "h-6 w-6" }), triage.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "absolute -right-2 -top-2 rounded-full bg-destructive px-1.5 text-[10px] font-bold text-destructive-foreground",
									children: triage.length
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => go("/hospital-staff-chat"),
								className: "flex items-center gap-2 rounded-full bg-white px-3 py-2 text-xs font-bold text-[#0056D2] shadow hover:bg-[#EFF6FF]",
								"aria-label": "Open Staff Chat",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessagesSquare, { className: "h-4 w-4" }), " Staff Chat"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-right",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-semibold",
									children: nurseName
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-xs text-white/80",
									children: ["On Duty • Staff No. ", staff?.staff_code || "—"]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex h-11 w-11 items-center justify-center rounded-full bg-accent font-bold text-accent-foreground",
								children: initials(nurseName)
							})
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 border-b border-border bg-[#EFF6FF] px-4 py-2 text-[12px] font-bold text-[#0056D2] sm:px-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MoveHorizontal, { className: "h-4 w-4 shrink-0" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Drag left / right on the dashboard below to see all of it" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "ml-auto hidden rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-500 sm:inline",
							children: "Tip: press and hold, then drag"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					ref: scrollRef,
					onPointerDown: onDragStart,
					onPointerMove: onDragMove,
					onPointerUp: onDragEnd,
					onPointerLeave: onDragEnd,
					onClickCapture: onDragClickCapture,
					className: `overflow-x-auto bg-gradient-to-br from-[#eef6ff] via-[#e0f2ff] to-[#d1fae5] ${isDragging ? "cursor-grabbing select-none" : "cursor-grab"}`,
					style: { touchAction: "pan-y" },
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid min-w-[1080px] gap-5 p-4 sm:p-6 lg:grid-cols-[1fr_1.4fr_1.2fr]",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: `${card} p-5`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mb-3 text-sm font-medium uppercase tracking-wide text-muted-foreground",
										children: "Navigation"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "space-y-1",
										children: [
											{
												label: "Dashboard",
												icon: LayoutGrid,
												go: () => window.scrollTo({
													top: 0,
													behavior: "smooth"
												}),
												active: true
											},
											{
												label: "Triage",
												icon: Flag,
												go: () => go("/hospital-nurse")
											},
											{
												label: "Vitals Entry",
												icon: HeartPulse,
												go: () => document.getElementById("vitals-form")?.scrollIntoView({ behavior: "smooth" })
											},
											{
												label: "Staff Chat",
												icon: MessagesSquare,
												go: () => go("/hospital-staff-chat")
											},
											{
												label: "Medications",
												icon: Pill,
												go: () => go("/hospital-injections")
											},
											{
												label: "Ward Management",
												icon: BedDouble,
												go: () => go("/hospital-wards")
											},
											{
												label: "Patient Monitoring",
												icon: Heart,
												go: () => go("/hospital-icu")
											},
											{
												label: "Tasks",
												icon: ListChecks,
												go: () => document.getElementById("nurse-tasks")?.scrollIntoView({ behavior: "smooth" })
											},
											{
												label: "Reports",
												icon: FileText,
												go: () => go("/hospital-injections")
											}
										].map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											onClick: l.go,
											className: `flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium ${l.active ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-muted"}`,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: `flex h-8 w-8 items-center justify-center rounded-lg ${l.active ? "bg-white/20" : [
													"bg-vivid-teal",
													"bg-vivid-amber",
													"bg-vivid-violet",
													"bg-vivid-rose",
													"bg-vivid-sky"
												][l.label.length % 5]}`,
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(l.icon, { className: "h-4 w-4" })
											}), l.label]
										}, l.label))
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-2xl bg-gradient-to-br from-[#00A69C] to-[#0056D2] p-5 text-white shadow-lg",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												onClick: () => go("/my-profile"),
												"aria-label": "Change profile photo",
												children: avatarUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
													src: avatarUrl,
													alt: "",
													className: "h-14 w-14 rounded-full object-cover ring-4 ring-white/30"
												}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "flex h-14 w-14 items-center justify-center rounded-full bg-accent text-lg font-bold text-accent-foreground ring-4 ring-white/30",
													children: initials(nurseName)
												})
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-xs opacity-80",
													children: "My Shift"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "font-semibold",
													children: nurseName
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-xs opacity-80",
													children: department || "Nursing"
												})
											] })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-3 flex flex-wrap gap-2 text-xs",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "rounded-md bg-white/20 px-2 py-1",
												children: ["Staff No: ", staff?.staff_code || "—"]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "rounded-md bg-white/20 px-2 py-1",
												children: ["Dept: ", department || "Nursing"]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											onClick: () => go("/my-profile"),
											className: "mt-4 block w-full rounded-lg bg-accent py-2 text-center text-sm font-semibold text-accent-foreground hover:opacity-90",
											children: "View Profile"
										})
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid grid-cols-2 gap-3 sm:grid-cols-3",
									children: [
										{
											label: "Pending Vitals",
											value: triage.length,
											sub: "In triage",
											cls: "bg-gradient-to-br from-[#FF8A00] to-[#FF6B00] text-white",
											icon: HeartPulse,
											to: "/hospital-nurse"
										},
										{
											label: "Meds Due",
											value: meds.length,
											sub: meds[0] ? `Next: ${meds[0].medication}` : "None pending",
											cls: "bg-gradient-to-br from-[#7C3AED] to-[#5B21B6] text-white",
											icon: Syringe,
											to: "/hospital-injections"
										},
										{
											label: "Critical Alerts",
											value: critical,
											sub: "High priority",
											cls: "bg-gradient-to-br from-[#E11D48] to-[#9F1239] text-white",
											icon: TriangleAlert,
											to: "/hospital-nurse"
										}
									].map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										onClick: () => go(m.to),
										className: `relative block w-full overflow-hidden rounded-2xl p-4 text-left shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl ${m.cls}`,
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(m.icon, { className: "absolute -right-2 -top-2 h-14 w-14 opacity-20" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-xs font-semibold opacity-90",
												children: m.label
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-3xl font-extrabold",
												children: m.value
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "mt-1 flex items-center gap-1 truncate text-[11px] opacity-90",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(m.icon, { className: "h-3 w-3 shrink-0" }), m.sub]
											})
										]
									}, m.label))
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									id: "triage-queue",
									className: `${card} bg-gradient-to-br from-white to-[#eef6ff] p-5`,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-wrap items-center justify-between gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
												className: "flex items-center gap-2 text-lg font-bold",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-6 w-1.5 rounded-full bg-vivid-rose" }), "Triage Queue"]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-xs text-muted-foreground",
												children: [
													"Updated ",
													hhmm(updatedAt.toISOString()),
													" • Tap a patient to load them below"
												]
											})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "flex gap-2",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													onClick: () => void load(),
													className: "rounded-lg border border-border p-2 hover:bg-muted",
													"aria-label": "Refresh",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: `h-4 w-4 ${loading ? "animate-spin" : ""}` })
												})
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-3 divide-y divide-border",
											children: [visible.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "py-6 text-center text-sm text-muted-foreground",
												children: "No patients waiting for triage."
											}), visible.map((r, idx) => {
												const w = waitMin(r.created_at);
												const pr = priority(w);
												const a = age(r.patient?.date_of_birth);
												const rowColors = [
													"bg-[#EFF6FF] border-[#0056D2]",
													"bg-[#ECFDF5] border-[#00A69C]",
													"bg-[#FEF3C7] border-[#FF8A00]",
													"bg-[#F5F3FF] border-[#7C3AED]",
													"bg-[#FDF2F8] border-[#DB2777]",
													"bg-[#FFF7ED] border-[#EA580C]"
												];
												const rowColor = rowColors[idx % rowColors.length];
												return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													onClick: () => setForm((f) => ({
														...f,
														patient: r.id
													})),
													className: `mb-2 flex w-full items-center gap-3 rounded-xl border-l-4 px-3 py-3 text-left shadow-sm ${rowColor} ${form.patient === r.id ? "ring-2 ring-primary" : ""}`,
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: `rounded px-2 py-0.5 text-[10px] font-bold ${pr.cls}`,
															children: pr.label
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "min-w-0 flex-1",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "truncate text-sm font-semibold",
																children: [
																	r.patient?.full_name,
																	" — ",
																	r.chief_complaint || "No complaint"
																]
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "text-xs text-muted-foreground",
																children: [
																	r.patient?.mrn,
																	a != null ? ` • Age ${a}` : "",
																	" • Wait: ",
																	w,
																	"m"
																]
															})]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-xs text-muted-foreground",
															children: hhmm(r.created_at)
														})
													]
												}, r.id);
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											id: "vitals-form",
											className: "mt-5 border-t border-border pt-4",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
													className: "flex items-center gap-2 text-lg font-bold",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-6 w-1.5 rounded-full bg-vivid-sky" }), "Vitals Entry Form"]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "mb-3 text-xs text-muted-foreground",
													children: "Type the value for each vital."
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "mb-3",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
														className: "text-sm font-semibold",
														children: "Patient"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
														className: `${field} mt-1`,
														value: form.patient,
														onChange: (e) => setForm({
															...form,
															patient: e.target.value
														}),
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
															value: "",
															children: "Select from triage queue"
														}), triage.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
															value: r.id,
															children: [
																r.patient?.full_name,
																" (",
																r.patient?.mrn,
																")"
															]
														}, r.id))]
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "grid gap-3 sm:grid-cols-2",
													children: VITAL_FIELDS.map((vf) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VitalField, {
														field: vf,
														value: form[vf.key] || "",
														onChange: (v) => setField(vf.key, v),
														onClear: () => setField(vf.key, "")
													}, vf.key))
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "mt-4 rounded-xl border-2 border-[#00A69C] bg-[#ECFDF5] p-3 shadow-sm",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex items-center justify-between gap-2",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
															className: "text-sm font-bold text-slate-800",
															children: "Triage Observations & Notes"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															type: "button",
															onClick: () => setField("notes", ""),
															className: "rounded-full border border-white bg-white px-2 py-0.5 text-[11px] font-semibold text-muted-foreground hover:bg-white",
															children: "Clear"
														})]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
														rows: 3,
														className: "mt-2 w-full rounded-lg border-2 border-white bg-white px-3 py-2 text-sm shadow-sm outline-none focus:border-primary",
														placeholder: "Enter clinical notes or observations...",
														value: form.notes,
														onChange: (e) => setForm({
															...form,
															notes: e.target.value
														})
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "mt-3 grid grid-cols-2 gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														onClick: () => setForm({ ...EMPTY }),
														className: "rounded-lg bg-muted py-2.5 text-sm font-semibold",
														children: "Clear"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														disabled: busy,
														onClick: () => void submitVitals(true),
														className: "flex items-center justify-center gap-1 rounded-lg bg-primary py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-60",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SendHorizontal, { className: "h-4 w-4" }), "Save & Send to Doctor →"]
													})]
												})
											]
										})
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: `${card} space-y-6 bg-gradient-to-br from-white to-[#e0f2ff] p-5`,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
											className: "flex items-center gap-2 text-lg font-bold",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-6 w-1.5 rounded-full bg-vivid-teal" }), "Ward Management"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-muted-foreground",
											children: "Occupancy Overview"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-3 flex justify-between text-sm font-semibold",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Total Occupancy" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
												occupancy.used,
												"/",
												occupancy.total,
												" Beds • ",
												occupancy.pct,
												"%"
											] })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "mt-1 h-2.5 rounded-full bg-muted",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "h-2.5 rounded-full bg-vivid-teal",
												style: { width: `${occupancy.pct}%` }
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-3 space-y-2",
											children: [wards.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-sm text-muted-foreground",
												children: "No wards set up yet."
											}), wards.map((w) => {
												const full = w.total_beds && w.occupied_beds >= w.total_beds;
												const tight = !full && w.total_beds && w.occupied_beds / w.total_beds >= .8;
												return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													onClick: () => go("/hospital-wards"),
													className: "flex w-full items-center justify-between text-left text-sm hover:underline",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
														w.ward_name,
														" – ",
														w.occupied_beds ?? 0,
														"/",
														w.total_beds ?? 0,
														" Beds"
													] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: `rounded px-2 py-0.5 text-[11px] font-semibold ${full ? "bg-destructive text-destructive-foreground" : tight ? "bg-accent text-accent-foreground" : "bg-primary/15 text-primary"}`,
														children: full ? "Full" : tight ? "Critical" : "Available"
													})]
												}, w.id);
											})]
										})
									] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
											className: "flex items-center gap-2 text-lg font-bold",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-6 w-1.5 rounded-full bg-vivid-violet" }), "Medication Administration"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-muted-foreground",
											children: "Patients waiting + injections / IV still to give"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											onClick: () => setShowWaiting((v) => !v),
											className: "mt-3 flex w-full items-center justify-between rounded-xl border-2 border-[#FF8A00] bg-[#FFF7ED] px-3 py-3 text-left",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "block text-xs font-semibold text-slate-500",
												children: "Patients Waiting"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "block text-2xl font-extrabold text-slate-800",
												children: triage.length
											})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "flex items-center gap-1 text-xs font-bold text-[#EA580C]",
												children: ["Tap to view ", showWaiting ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "h-4 w-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "h-4 w-4" })]
											})]
										}),
										showWaiting && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-2 space-y-1 rounded-xl border bg-white p-2",
											children: [visible.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "p-2 text-sm text-muted-foreground",
												children: "No patients waiting."
											}), visible.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												onClick: () => setForm((f) => ({
													...f,
													patient: r.id
												})),
												className: "flex w-full items-center justify-between rounded-lg px-2 py-2 text-left text-sm font-semibold hover:bg-muted",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "truncate",
													children: r.patient?.full_name || "Patient"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "h-4 w-4 shrink-0 text-slate-400" })]
											}, r.id))]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											onClick: () => setShowInjections((v) => !v),
											className: "mt-3 flex w-full items-center justify-between rounded-xl border-2 border-[#7C3AED] bg-[#F5F3FF] px-3 py-3 text-left",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "block text-xs font-semibold text-slate-500",
												children: "Injections / IV remaining"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "block text-2xl font-extrabold text-slate-800",
												children: meds.length
											})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "flex items-center gap-1 text-xs font-bold text-[#7C3AED]",
												children: ["Tap to view ", showInjections ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "h-4 w-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "h-4 w-4" })]
											})]
										}),
										showInjections && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-2 space-y-1 rounded-xl border bg-white p-2",
											children: [medsByPatient.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "p-2 text-sm text-muted-foreground",
												children: "No injections or IV medicines due."
											}), medsByPatient.map((g) => {
												const open = expandedInjectionPatient === g.key;
												return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "rounded-lg border border-slate-100",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														onClick: () => setExpandedInjectionPatient(open ? null : g.key),
														className: "flex w-full items-center justify-between px-2 py-2 text-left text-sm font-semibold hover:bg-muted",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "truncate",
															children: g.name
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "flex shrink-0 items-center gap-2",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																className: "rounded-full bg-[#7C3AED] px-2 py-0.5 text-[11px] font-bold text-white",
																children: [
																	g.meds.length,
																	" injection",
																	g.meds.length === 1 ? "" : "s"
																]
															}), open ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "h-4 w-4 text-slate-400" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "h-4 w-4 text-slate-400" })]
														})]
													}), open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "space-y-2 border-t px-2 py-2",
														children: g.meds.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "rounded-lg bg-[#F5F3FF] p-2",
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																	className: "text-sm font-bold",
																	children: [m.medication, m.dosage ? ` — ${m.dosage}` : ""]
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																	className: "text-xs text-slate-600",
																	children: [
																		m.route || "—",
																		" • ",
																		m.frequency || "",
																		m.encounter?.chief_complaint ? ` • Why: ${m.encounter.chief_complaint}` : "",
																		m.encounter?.diagnosis && m.encounter.diagnosis !== m.encounter.chief_complaint ? ` • Dx: ${m.encounter.diagnosis}` : ""
																	]
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
																	onClick: () => go("/hospital-injections"),
																	className: "mt-1 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground",
																	children: "Give Injection"
																})
															]
														}, m.id))
													})]
												}, g.key);
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											onClick: () => go("/hospital-injections-completed"),
											className: "mt-3 flex w-full items-center justify-between rounded-xl border border-[#00A69C] bg-[#ECFDF5] px-3 py-2.5 text-left text-sm font-bold text-[#0a5c5c] hover:bg-[#D1FAE5]",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["View completed injections", completedCount > 0 ? ` (${completedCount})` : ""] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "h-4 w-4" })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											onClick: () => go("/hospital-injections"),
											className: "mt-2 w-full rounded-xl border border-primary px-3 py-2.5 text-sm font-semibold text-primary",
											children: "Open full Injections page"
										})
									] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
											className: "flex items-center gap-2 text-lg font-bold",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-6 w-1.5 rounded-full bg-vivid-sky" }), "Patient Monitoring"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-primary",
											children: "Latest recorded vitals • last 4 hours"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-2 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "rounded-xl border border-border bg-white p-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "text-xs text-muted-foreground",
														children: "Heart Rate"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "font-semibold",
														children: [latest?.pulse_bpm ?? "—", " bpm"]
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "rounded-xl border border-border bg-white p-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "text-xs text-muted-foreground",
														children: "SpO₂"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "font-semibold",
														children: [latest?.spo2_percent ?? "—", "%"]
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "rounded-xl border border-border bg-white p-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "text-xs text-muted-foreground",
														children: "Temp"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "font-semibold",
														children: [latest?.temperature_c ?? "—", "°C"]
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "rounded-xl border-2 border-[#00A69C] bg-[#e0f2ff] p-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "text-xs font-semibold text-[#0a5c5c]",
														children: "Weight"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "font-bold text-[#0a5c5c]",
														children: latest?.weight_kg != null ? `${latest.weight_kg} kg` : "—"
													})]
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-2 grid grid-cols-3 gap-2 text-xs text-muted-foreground",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["BP: ", latest?.systolic_bp && latest?.diastolic_bp ? `${latest.systolic_bp}/${latest.diastolic_bp} mmHg` : "—"] }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
													"Resp: ",
													latest?.respiratory_rate ?? "—",
													"/min"
												] }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Height: ", latest?.height_cm != null ? `${latest.height_cm} cm` : "—"] })
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "mt-2 h-20",
											children: trend.length > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
												width: "100%",
												height: "100%",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AreaChart, {
													data: trend,
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
															dataKey: "t",
															hide: true
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, {}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
															type: "monotone",
															dataKey: "hr",
															stroke: "var(--primary)",
															fill: "var(--primary)",
															fillOpacity: .15
														})
													]
												})
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "pt-6 text-center text-xs text-muted-foreground",
												children: "Not enough readings for a trend yet."
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-xs text-muted-foreground",
											children: "HR Trend — Last 4h"
										})
									] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
										id: "nurse-tasks",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
											className: "flex items-center gap-2 text-lg font-bold",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-6 w-1.5 rounded-full bg-vivid-amber" }), "Upcoming Tasks"]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-2 space-y-2",
											children: [
												triage.length === 0 && meds.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-sm text-muted-foreground",
													children: "No pending tasks."
												}),
												triage.slice(0, 3).map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													onClick: () => setForm((f) => ({
														...f,
														patient: r.id
													})),
													className: "flex w-full items-start gap-2 text-left text-sm",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SquareCheckBig, { className: "mt-0.5 h-4 w-4 text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "font-semibold",
														children: ["Record vitals — ", r.patient?.full_name]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "text-xs text-muted-foreground",
														children: [
															"Waiting ",
															waitMin(r.created_at),
															" min"
														]
													})] })]
												}, r.id)),
												meds.slice(0, 2).map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													onClick: () => go("/hospital-injections"),
													className: "flex items-start gap-2 text-left text-sm",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SquareCheckBig, { className: "mt-0.5 h-4 w-4 text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "font-semibold",
														children: ["Give ", m.medication]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "text-xs text-muted-foreground",
														children: m.encounter?.patient?.full_name ?? "Patient"
													})] })]
												}, m.id))
											]
										})]
									})
								]
							})
						]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
					className: "border-t border-border bg-muted/50 py-3 text-center text-xs text-muted-foreground",
					children: [
						ctx.hospital?.name || "Hospital",
						" Nurse Station • Last sync ",
						hhmm(updatedAt.toISOString())
					]
				})
			]
		})
	});
}
//#endregion
export { NurseDashboard as component };
