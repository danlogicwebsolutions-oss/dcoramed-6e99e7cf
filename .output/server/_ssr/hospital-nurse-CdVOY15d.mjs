import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth } from "./use-auth-oI6wqyqc.mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { Cr as Baby, D as Syringe, Fr as Activity, H as ShieldCheck, N as Sparkles, On as Droplets, Rn as Clock3, Yn as ChevronRight, br as Bandage, f as Users, i as Wind, kr as ArrowLeft, ln as Heart, nt as RefreshCw, q as SendHorizontal, un as HeartPulse, vr as BedDouble, wn as Eye } from "../_libs/lucide-react.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-C-lmQ_lA.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { i as TabsTrigger, n as TabsContent, r as TabsList, t as Tabs } from "./tabs-17BonmaC.mjs";
import { a as useHospital } from "./use-hospital-D5MGPrJt.mjs";
import { t as StaffSessionBanner } from "./StaffSessionBanner-DieqB3ZQ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-nurse-CdVOY15d.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var VITAL_SEED = {
	temperature_c: {
		label: "Temperature (°C)",
		placeholder: "e.g. 37.2",
		color: "border-[#FF8A00] bg-[#FFF7ED]"
	},
	pulse_bpm: {
		label: "Pulse (bpm)",
		placeholder: "e.g. 80",
		color: "border-[#E11D48] bg-[#FFF1F2]"
	},
	respiratory_rate: {
		label: "Respiratory rate",
		placeholder: "e.g. 20",
		color: "border-[#00A69C] bg-[#ECFDF5]"
	},
	systolic_bp: {
		label: "Systolic BP",
		placeholder: "e.g. 120",
		color: "border-[#0056D2] bg-[#EFF6FF]"
	},
	diastolic_bp: {
		label: "Diastolic BP",
		placeholder: "e.g. 80",
		color: "border-[#7C3AED] bg-[#F5F3FF]"
	},
	spo2_percent: {
		label: "SpO₂ (%)",
		placeholder: "e.g. 98",
		color: "border-[#0891B2] bg-[#ECFEFF]"
	},
	weight_kg: {
		label: "Weight (kg)",
		placeholder: "e.g. 70",
		color: "border-[#16A34A] bg-[#F0FDF4]"
	},
	height_cm: {
		label: "Height (cm)",
		placeholder: "e.g. 165",
		color: "border-[#EA580C] bg-[#FFF7ED]"
	},
	blood_glucose_mmol: {
		label: "Glucose (mmol/L)",
		placeholder: "e.g. 5.4",
		color: "border-[#DB2777] bg-[#FDF2F8]"
	},
	pain_score: {
		label: "Pain score (0-10)",
		placeholder: "0-10",
		color: "border-[#DC2626] bg-[#FEF2F2]"
	},
	muac_cm: {
		label: "MUAC (cm)",
		placeholder: "e.g. 23",
		color: "border-[#65A30D] bg-[#F7FEE7]"
	}
};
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
var NURSE_SERVICES = [
	{
		key: "Vitals",
		label: "Vitals",
		desc: "Record vitals",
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
		key: "Blood Sugar",
		label: "Blood Sugar",
		desc: "RBS / FBS",
		icon: Droplets,
		bg: "bg-green-50 border-green-200 text-green-700",
		iconBg: "bg-green-500"
	}
];
var ROW_COLORS = [
	"bg-[#EFF6FF] border-[#0056D2]",
	"bg-[#ECFDF5] border-[#00A69C]",
	"bg-[#FEF3C7] border-[#FF8A00]",
	"bg-[#F5F3FF] border-[#7C3AED]",
	"bg-[#FDF2F8] border-[#DB2777]",
	"bg-[#FFF7ED] border-[#EA580C]"
];
function NurseStation() {
	const ctx = useHospital();
	const { user } = useAuth();
	const hospitalId = ctx.hospital?.id ?? null;
	const hospitalName = ctx.hospital?.name ?? "Hospital";
	const [rows, setRows] = (0, import_react.useState)([]);
	const [tab, setTab] = (0, import_react.useState)("dashboard");
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [loadError, setLoadError] = (0, import_react.useState)(null);
	const [selectedId, setSelectedId] = (0, import_react.useState)(null);
	const load = (0, import_react.useCallback)(async () => {
		if (!hospitalId) return;
		setLoading(true);
		const { data, error } = await supabase.from("hospital_encounters").select("id, hospital_patient_id, created_at, patient:hospital_patients(id, mrn, full_name, gender, date_of_birth, phone)").eq("hospital_id", hospitalId).eq("status", "open").eq("stage", "triage").order("created_at");
		setLoading(false);
		if (error) {
			setLoadError(error.message);
			return;
		}
		setLoadError(null);
		setRows(data ?? []);
		if (selectedId && !data?.find((r) => r.id === selectedId)) {
			setSelectedId(null);
			setTab("dashboard");
		}
	}, [hospitalId, selectedId]);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	(0, import_react.useEffect)(() => {
		if (!hospitalId) return;
		const ch = supabase.channel(`nurse-${hospitalId}`).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "hospital_encounters",
			filter: `hospital_id=eq.${hospitalId}`
		}, () => void load()).subscribe();
		return () => {
			supabase.removeChannel(ch);
		};
	}, [hospitalId, load]);
	const pickPatient = (id) => {
		setSelectedId(id);
		setTab("triage");
	};
	const selectedRow = rows.find((r) => r.id === selectedId) || null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-gradient-to-br from-[#eef6ff] via-[#e0f2ff] to-[#d1fae5]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StaffSessionBanner, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex-1 overflow-auto",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-6 space-y-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-gradient-to-r from-[#0056D2] via-[#00A69C] to-[#0f4c5c] text-white rounded-3xl p-6 flex justify-between gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-blue-100 text-xs font-bold uppercase flex items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Activity, { className: "w-4 h-4" }),
								hospitalName,
								" • NURSING ",
								selectedRow ? `• ${selectedRow.patient?.full_name}` : ""
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "text-2xl font-black",
							children: selectedRow ? `Vitals: ${selectedRow.patient?.full_name}` : "Patient Triage & Vitals"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-blue-50 text-xs mt-1",
							children: selectedRow ? `File: ${selectedRow.patient?.mrn || selectedRow.patient?.hospital_file_number} • Phone: ${selectedRow.patient?.phone || "—"}` : "Tap a patient below to open their vitals."
						})
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						onClick: load,
						variant: "outline",
						className: "bg-[#0056D2] text-white border-blue-600 text-xs font-bold gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: `w-3.5 h-3.5 ${loading ? "animate-spin" : ""}` }),
							"Refresh (",
							rows.length,
							")"
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tabs, {
					value: tab,
					onValueChange: setTab,
					className: "space-y-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsList, {
							className: "bg-white p-1.5 rounded-2xl border flex gap-1 h-auto",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
								value: "dashboard",
								className: "rounded-xl text-xs font-bold data-[state=active]:bg-[#0056D2] data-[state=active]:text-white",
								children: [
									"Waiting List (",
									rows.length,
									")"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
								value: "triage",
								className: "rounded-xl text-xs font-bold data-[state=active]:bg-[#0056D2] data-[state=active]:text-white",
								children: selectedRow ? `Vitals: ${selectedRow.patient?.full_name?.split(" ")[0]}` : "Triage"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
							value: "dashboard",
							children: [
								loadError ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 flex items-center justify-between gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: loadError }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "sm",
										variant: "outline",
										className: "rounded-full shrink-0",
										onClick: () => void load(),
										children: "Retry"
									})]
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid gap-3 sm:grid-cols-2 lg:grid-cols-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-2xl border bg-white p-4 shadow-sm",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center gap-2 text-xs font-bold text-slate-500",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeartPulse, { className: "w-4 h-4 text-[#0056D2]" }), "Awaiting Triage"]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "mt-1 text-2xl font-black",
													children: rows.length
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-xs text-slate-500",
													children: "Open"
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-2xl border bg-white p-4 shadow-sm",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center gap-2 text-xs font-bold text-slate-500",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock3, { className: "w-4 h-4 text-[#00A69C]" }), "Today"]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "mt-1 text-2xl font-black",
													children: rows.filter((r) => new Date(r.created_at).toDateString() === (/* @__PURE__ */ new Date()).toDateString()).length
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-xs text-slate-500",
													children: "Today"
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-2xl border bg-white p-4 shadow-sm",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center gap-2 text-xs font-bold text-slate-500",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "w-4 h-4 text-[#7C3AED]" }), "Patients Waiting"]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "mt-1 text-2xl font-black",
													children: rows.length
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-xs text-slate-500",
													children: "Worklist"
												})
											]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
									className: "mt-4 rounded-2xl",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
										className: "pb-2",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
											className: "text-sm font-black",
											children: "Patients Waiting"
										})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
										className: "space-y-2",
										children: rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-slate-400",
											children: "No patients waiting"
										}) : rows.map((r, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											onClick: () => pickPatient(r.id),
											className: `p-3 rounded-xl border-l-4 border shadow-sm cursor-pointer hover:opacity-90 ${ROW_COLORS[idx % ROW_COLORS.length]}`,
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex justify-between gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-sm font-bold text-slate-900",
													children: [
														r.patient?.full_name,
														" · ",
														r.patient?.mrn || r.patient?.hospital_file_number
													]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[11px] text-slate-600",
													children: "Vitals and triage pending - tap to open services + vitals"
												})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
													className: "bg-[#00A69C] text-white text-[10px] h-fit",
													children: "OPEN"
												})]
											})
										}, r.id))
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
							value: "triage",
							className: "space-y-4",
							children: selectedRow ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								variant: "outline",
								className: "rounded-full text-xs gap-2",
								onClick: () => {
									setSelectedId(null);
									setTab("dashboard");
								},
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-3.5 h-3.5" }),
									"Back to Waiting List (",
									rows.length,
									")"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriageCard, {
								row: selectedRow,
								hospitalId,
								onDone: async () => {
									setSelectedId(null);
									setTab("dashboard");
									await load();
								}
							}, selectedRow.id)] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
								className: "rounded-2xl",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
									className: "p-12 text-center",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm font-bold",
											children: "No patient selected"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-slate-400",
											children: "Go to Waiting List and tap a patient"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "sm",
											className: "mt-4 rounded-full bg-[#0056D2]",
											onClick: () => setTab("dashboard"),
											children: "Go to Waiting List"
										})
									]
								})
							})
						})
					]
				})]
			})
		})]
	});
}
function TriageCard({ row, hospitalId, onDone }) {
	const { user } = useAuth();
	const [values, setValues] = (0, import_react.useState)({});
	const [notes, setNotes] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [selectedService, setSelectedService] = (0, import_react.useState)("Vitals");
	const [serviceNote, setServiceNote] = (0, import_react.useState)("");
	const [serviceBusy, setServiceBusy] = (0, import_react.useState)(false);
	const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	const [admType, setAdmType] = (0, import_react.useState)("General Ward");
	const [admBed, setAdmBed] = (0, import_react.useState)("");
	const [admOxygen, setAdmOxygen] = (0, import_react.useState)("No");
	const [admReason, setAdmReason] = (0, import_react.useState)("");
	const [oxygenMode, setOxygenMode] = (0, import_react.useState)("Nasal Cannula");
	const [oxygenFlow, setOxygenFlow] = (0, import_react.useState)("2 L/min");
	const [ivFluid, setIvFluid] = (0, import_react.useState)("Normal Saline 0.9%");
	const [ivRate, setIvRate] = (0, import_react.useState)("100 ml/hr");
	const [immVaccine, setImmVaccine] = (0, import_react.useState)("BCG");
	const [immDose, setImmDose] = (0, import_react.useState)("Dose 1");
	const [immSite, setImmSite] = (0, import_react.useState)("Left Deltoid");
	const [immBatch, setImmBatch] = (0, import_react.useState)("");
	const [immDate, setImmDate] = (0, import_react.useState)(today);
	const [nebDrug, setNebDrug] = (0, import_react.useState)("Salbutamol");
	const [nebDose, setNebDose] = (0, import_react.useState)("2.5mg");
	const [woundSite, setWoundSite] = (0, import_react.useState)("");
	const [woundType, setWoundType] = (0, import_react.useState)("Clean Wound");
	const [woundDressing, setWoundDressing] = (0, import_react.useState)("Gauze Dressing");
	const [woundNext, setWoundNext] = (0, import_react.useState)(new Date(Date.now() + 72 * 3600 * 1e3).toISOString().slice(0, 10));
	const [ancLMP, setAncLMP] = (0, import_react.useState)("");
	const [ancGravida, setAncGravida] = (0, import_react.useState)("");
	const [ancPara, setAncPara] = (0, import_react.useState)("");
	const [ancBP, setAncBP] = (0, import_react.useState)("");
	const [ancWeight, setAncWeight] = (0, import_react.useState)("");
	const [ancHb, setAncHb] = (0, import_react.useState)("");
	const [ancFHR, setAncFHR] = (0, import_react.useState)("");
	const [ancFundal, setAncFundal] = (0, import_react.useState)("");
	const [ancNext, setAncNext] = (0, import_react.useState)(new Date(Date.now() + 672 * 3600 * 1e3).toISOString().slice(0, 10));
	const patientId = row.hospital_patient_id || row.patient?.id || null;
	const selectClass = "h-10 w-full rounded-xl border-2 border-slate-200 bg-white font-bold text-sm px-2";
	const inputClass = "h-10 w-full rounded-xl border-2 border-slate-200 bg-white font-bold text-sm px-2";
	async function saveVitals(advance) {
		setBusy(true);
		try {
			const payload = {
				hospital_id: hospitalId,
				encounter_id: row.id,
				notes: notes.trim() || null
			};
			for (const k in VITAL_SEED) {
				const raw = values[k];
				if (raw !== void 0 && raw !== "" && raw !== "-") {
					const n = Number(raw);
					if (!isNaN(n)) payload[k] = n;
				}
			}
			const { error } = await supabase.from("hospital_vitals").insert(payload);
			if (error) throw error;
			if (advance) {
				const { error: e2 } = await supabase.from("hospital_encounters").update({
					stage: "doctor",
					status: "open"
				}).eq("id", row.id).eq("hospital_id", hospitalId);
				if (e2) throw e2;
			}
			toast.success(advance ? `✅ ${row.patient?.full_name} → Doctor` : "Vitals saved");
			setValues({});
			setNotes("");
			await onDone();
		} catch (err) {
			toast.error(err.message);
		} finally {
			setBusy(false);
		}
	}
	async function pushServiceOrder(name, details) {
		const { error } = await supabase.from("hospital_diagnostic_orders").insert({
			hospital_id: hospitalId,
			encounter_id: row.id,
			hospital_patient_id: patientId,
			order_kind: "service",
			tests: [name],
			test_name: name,
			status: "requested",
			ordered_by: user?.id || null,
			service_details: details
		});
		if (error) throw error;
	}
	async function saveService() {
		if (!selectedService || selectedService === "Vitals") return;
		setServiceBusy(true);
		try {
			const base = {
				hospital_id: hospitalId,
				hospital_patient_id: patientId,
				encounter_id: row.id,
				notes: serviceNote || null,
				service_details: serviceNote || null,
				status: "requested"
			};
			let details = serviceNote || selectedService;
			let table = "";
			let payload = null;
			if (selectedService === "Admission") {
				table = "hospital_admissions";
				payload = {
					...base,
					admission_type: admType,
					ward_type: admType,
					bed_number: admBed || null,
					bed: admBed || null,
					oxygen_required: admOxygen,
					oxygen: admOxygen,
					reason: admReason || serviceNote || null,
					status: "admitted",
					admitted_at: (/* @__PURE__ */ new Date()).toISOString(),
					admitted_by: user?.id || null,
					notes: "Admission: " + admType + " | Bed: " + (admBed || "To assign") + " | Oxygen: " + admOxygen + " | Reason: " + (admReason || serviceNote || "")
				};
				details = payload.notes;
			} else if (selectedService === "Oxygen") {
				table = "hospital_oxygen_orders";
				payload = {
					...base,
					mode: oxygenMode,
					flow_rate: oxygenFlow,
					status: "active"
				};
			} else if (selectedService === "IV Fluids") {
				table = "hospital_iv_fluids";
				payload = {
					...base,
					fluid: ivFluid,
					rate: ivRate,
					status: "running"
				};
			} else if (selectedService === "Antenatal") {
				table = "hospital_antenatal_visits";
				const edd = ancLMP ? new Date(new Date(ancLMP).getTime() + 280 * 24 * 3600 * 1e3).toISOString().slice(0, 10) : null;
				payload = {
					...base,
					visit_date: today,
					lmp: ancLMP || null,
					edd,
					gravida: ancGravida ? Number(ancGravida) : null,
					para: ancPara ? Number(ancPara) : null,
					bp: ancBP || null,
					blood_pressure: ancBP || null,
					weight_kg: ancWeight ? Number(ancWeight) : null,
					hb: ancHb ? Number(ancHb) : null,
					haemoglobin: ancHb ? Number(ancHb) : null,
					fetal_heart_rate: ancFHR || null,
					fundal_height: ancFundal || null,
					next_visit_date: ancNext || null,
					next_appointment: ancNext || null,
					status: "done"
				};
			} else if (selectedService === "Immunization") {
				table = "hospital_immunizations";
				const f = VACCINES.find((x) => x.n === immVaccine);
				const next = new Date(new Date(immDate).getTime() + (f?.d || 28) * 24 * 3600 * 1e3).toISOString().slice(0, 10);
				payload = {
					...base,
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
					given_by: user?.id || null
				};
			} else if (selectedService === "Nebulization") {
				table = "hospital_nebulization_orders";
				payload = {
					...base,
					drug: nebDrug,
					dose: nebDose,
					status: "given"
				};
			} else if (selectedService === "Wound Dressing") {
				table = "hospital_wound_dressing";
				payload = {
					...base,
					wound_site: woundSite || null,
					wound_type: woundType,
					dressing_type: woundDressing,
					next_dressing_date: woundNext || null,
					status: "done"
				};
			} else if (selectedService === "Catheterization") {
				table = "hospital_catheterizations";
				payload = {
					...base,
					service_name: "Catheter",
					indication: serviceNote || null,
					details: serviceNote || null
				};
			} else if (selectedService === "Blood Transfusion") {
				table = "hospital_blood_transfusions";
				payload = {
					...base,
					service_name: "Blood Transfusion",
					indication: serviceNote || null,
					details: serviceNote || null
				};
			} else if (selectedService === "Observation") {
				table = "hospital_observations";
				payload = {
					...base,
					service_name: "Observation",
					observation_type: "General Observation",
					details: serviceNote || null
				};
			} else if (selectedService === "Isolation") {
				table = "hospital_isolations";
				payload = {
					...base,
					service_name: "Isolation",
					reason: serviceNote || null,
					isolation_type: "Standard",
					details: serviceNote || null
				};
			} else if (selectedService === "ECG") {
				table = "hospital_ecg_orders";
				payload = {
					...base,
					service_name: "ECG",
					indication: serviceNote || null,
					details: serviceNote || null
				};
			} else if (selectedService === "Physiotherapy") {
				table = "hospital_physiotherapy_sessions";
				payload = {
					...base,
					service_name: "Physiotherapy",
					session_type: "General",
					details: serviceNote || null
				};
			} else if (selectedService === "Counselling") {
				table = "hospital_counselling_sessions";
				payload = {
					...base,
					service_name: "Counselling",
					topic: serviceNote || null,
					counselling_type: "General",
					details: serviceNote || null
				};
			} else if (selectedService === "Surgery Referral") {
				table = "hospital_surgery_referrals";
				payload = {
					...base,
					service_name: "Surgery Referral",
					surgery_type: serviceNote || null,
					reason: serviceNote || null,
					details: serviceNote || null
				};
			} else if (selectedService === "Dialysis") {
				table = "hospital_dialysis_sessions";
				payload = {
					...base,
					service_name: "Dialysis",
					session_type: "Haemodialysis",
					details: serviceNote || null
				};
			} else if (selectedService === "Blood Sugar") {
				table = "hospital_blood_sugar_tests";
				payload = {
					...base,
					service_name: "Blood Sugar",
					test_type: "RBS",
					result_unit: "mg/dL",
					details: serviceNote || null
				};
			}
			if (table && payload) {
				const { error } = await supabase.from(table).insert(payload);
				if (error) throw error;
			}
			await pushServiceOrder(selectedService, typeof details === "string" ? details : serviceNote || selectedService);
			toast.success(selectedService + " saved for " + (row.patient?.full_name || "patient"));
			setServiceNote("");
		} catch (err) {
			toast.error(err.message);
		} finally {
			setServiceBusy(false);
		}
	}
	const serviceTitle = NURSE_SERVICES.find((s) => s.key === selectedService)?.label || selectedService;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
		id: `triage-${row.id}`,
		className: "rounded-2xl border-2 border-blue-100 shadow-sm overflow-hidden",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
			className: "bg-blue-50/70 border-b pb-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
				className: "text-base font-black flex items-center gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeartPulse, { className: "h-5 w-5 text-[#0056D2]" }),
					row.patient?.full_name,
					" · ",
					row.patient?.mrn || row.patient?.hospital_file_number
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs text-slate-500",
				children: ["Phone: ", row.patient?.phone || "—"]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
			className: "p-6 space-y-6",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm font-black flex items-center gap-2 mb-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-4 h-4 text-violet-600" }), " Other Services - Click any service"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2",
				children: NURSE_SERVICES.map((s) => {
					const Icon = s.icon;
					const active = selectedService === s.key;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => setSelectedService(s.key),
						className: "rounded-2xl border-2 p-3 text-left " + s.bg + (active ? " ring-2 ring-[#0056D2] ring-offset-1" : ""),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-9 h-9 rounded-xl " + s.iconBg + " text-white grid place-items-center mb-2",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "w-5 h-5" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-black text-sm",
								children: s.label
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs opacity-70 font-bold",
								children: s.desc
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs font-black mt-1 flex items-center gap-0.5",
								children: [
									active ? "Selected ✓" : "Open",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "w-3 h-3" })
								]
							})
						]
					}, s.key);
				})
			})] }), selectedService === "Vitals" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm font-black mb-2",
						children: ["Vitals - ", row.patient?.full_name]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid gap-6 sm:grid-cols-2 lg:grid-cols-3",
						children: Object.entries(VITAL_SEED).map(([key, cfg]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: `space-y-2 p-3 rounded-2xl border-2 shadow-sm ${cfg.color}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								className: "text-xs font-black text-slate-800",
								children: cfg.label
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								inputMode: "decimal",
								className: "bg-white font-semibold text-base h-12 rounded-xl border-2 border-white shadow-sm",
								value: values[key] ?? "",
								onChange: (e) => setValues({
									...values,
									[key]: e.target.value
								}),
								placeholder: cfg.placeholder
							})]
						}, key))
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							className: "text-xs font-black",
							children: "Triage Observations & Notes"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
							rows: 3,
							className: "bg-white text-sm rounded-xl border-2 border-[#00A69C] bg-[#ECFDF5]",
							placeholder: "Enter clinical notes or observations...",
							value: notes,
							onChange: (e) => setNotes(e.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap gap-3 pt-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							size: "sm",
							className: "bg-[#0056D2] hover:bg-[#0056D2] text-white rounded-xl text-sm font-bold shadow-md h-11 px-6",
							disabled: busy,
							onClick: () => saveVitals(true),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SendHorizontal, { className: "w-4 h-4 mr-2" }), busy ? "Sending..." : "Save & Send to Doctor → Back to List"]
						})
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4 rounded-2xl border-2 border-violet-100 bg-violet-50/50 p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm font-black",
						children: [
							serviceTitle,
							" - ",
							row.patient?.full_name
						]
					}),
					selectedService === "Admission" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 sm:grid-cols-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								className: "text-xs font-black",
								children: "Ward Type"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								value: admType,
								onChange: (e) => setAdmType(e.target.value),
								className: selectClass,
								children: [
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
								].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: t,
									children: t
								}, t))
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								className: "text-xs font-black",
								children: "Bed No"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								value: admBed,
								onChange: (e) => setAdmBed(e.target.value),
								placeholder: "e.g. Bed 4",
								className: inputClass
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								className: "text-xs font-black",
								children: "Oxygen Required"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								value: admOxygen,
								onChange: (e) => setAdmOxygen(e.target.value),
								className: selectClass,
								children: ["No", "Yes"].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: t,
									children: t
								}, t))
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								className: "text-xs font-black",
								children: "Reason"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								value: admReason,
								onChange: (e) => setAdmReason(e.target.value),
								placeholder: "Reason for admission",
								className: inputClass
							})] })
						]
					}) : null,
					selectedService === "Oxygen" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 sm:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							className: "text-xs font-black",
							children: "Oxygen Mode"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							value: oxygenMode,
							onChange: (e) => setOxygenMode(e.target.value),
							className: selectClass,
							children: [
								"Nasal Cannula",
								"Face Mask",
								"Non-Rebreather",
								"Ventilator"
							].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: t,
								children: t
							}, t))
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							className: "text-xs font-black",
							children: "Flow Rate"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							value: oxygenFlow,
							onChange: (e) => setOxygenFlow(e.target.value),
							className: selectClass,
							children: [
								"1 L/min",
								"2 L/min",
								"3 L/min",
								"5 L/min",
								"10 L/min",
								"15 L/min"
							].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: t,
								children: t
							}, t))
						})] })]
					}) : null,
					selectedService === "IV Fluids" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 sm:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							className: "text-xs font-black",
							children: "Fluid"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							value: ivFluid,
							onChange: (e) => setIvFluid(e.target.value),
							className: selectClass,
							children: [
								"Normal Saline 0.9%",
								"Ringer's Lactate",
								"Dextrose 5%",
								"Dextrose Saline",
								"Plasma"
							].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: t,
								children: t
							}, t))
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							className: "text-xs font-black",
							children: "Rate"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							value: ivRate,
							onChange: (e) => setIvRate(e.target.value),
							className: selectClass,
							children: [
								"50 ml/hr",
								"100 ml/hr",
								"150 ml/hr",
								"200 ml/hr",
								"Bolus"
							].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: t,
								children: t
							}, t))
						})] })]
					}) : null,
					selectedService === "Antenatal" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 sm:grid-cols-2 lg:grid-cols-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								className: "text-xs font-black",
								children: "LMP"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								type: "date",
								value: ancLMP,
								onChange: (e) => setAncLMP(e.target.value),
								className: inputClass
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								className: "text-xs font-black",
								children: "Gravida"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								inputMode: "numeric",
								value: ancGravida,
								onChange: (e) => setAncGravida(e.target.value),
								placeholder: "e.g. 2",
								className: inputClass
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								className: "text-xs font-black",
								children: "Para"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								inputMode: "numeric",
								value: ancPara,
								onChange: (e) => setAncPara(e.target.value),
								placeholder: "e.g. 1",
								className: inputClass
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								className: "text-xs font-black",
								children: "BP"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								value: ancBP,
								onChange: (e) => setAncBP(e.target.value),
								placeholder: "e.g. 120/80",
								className: inputClass
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								className: "text-xs font-black",
								children: "Weight (kg)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								inputMode: "decimal",
								value: ancWeight,
								onChange: (e) => setAncWeight(e.target.value),
								placeholder: "e.g. 68",
								className: inputClass
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								className: "text-xs font-black",
								children: "Hb"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								inputMode: "decimal",
								value: ancHb,
								onChange: (e) => setAncHb(e.target.value),
								placeholder: "e.g. 11.5",
								className: inputClass
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								className: "text-xs font-black",
								children: "Fetal Heart Rate"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								value: ancFHR,
								onChange: (e) => setAncFHR(e.target.value),
								placeholder: "e.g. 140",
								className: inputClass
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								className: "text-xs font-black",
								children: "Fundal Height"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								value: ancFundal,
								onChange: (e) => setAncFundal(e.target.value),
								placeholder: "e.g. 28cm",
								className: inputClass
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								className: "text-xs font-black",
								children: "Next Visit"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								type: "date",
								value: ancNext,
								onChange: (e) => setAncNext(e.target.value),
								className: inputClass
							})] })
						]
					}) : null,
					selectedService === "Immunization" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 sm:grid-cols-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								className: "text-xs font-black",
								children: "Vaccine"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								value: immVaccine,
								onChange: (e) => setImmVaccine(e.target.value),
								className: selectClass,
								children: VACCINES.map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: v.n,
									children: v.n
								}, v.n))
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								className: "text-xs font-black",
								children: "Dose"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								value: immDose,
								onChange: (e) => setImmDose(e.target.value),
								className: selectClass,
								children: [
									"Dose 1",
									"Dose 2",
									"Dose 3",
									"Booster 1",
									"Booster 2"
								].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: t,
									children: t
								}, t))
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								className: "text-xs font-black",
								children: "Site"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								value: immSite,
								onChange: (e) => setImmSite(e.target.value),
								className: selectClass,
								children: [
									"Left Deltoid",
									"Right Deltoid",
									"Left Thigh",
									"Right Thigh",
									"Left Arm",
									"Right Arm"
								].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: t,
									children: t
								}, t))
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								className: "text-xs font-black",
								children: "Batch No"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								value: immBatch,
								onChange: (e) => setImmBatch(e.target.value),
								placeholder: "Batch",
								className: inputClass
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								className: "text-xs font-black",
								children: "Date Given"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								type: "date",
								value: immDate,
								onChange: (e) => setImmDate(e.target.value),
								className: inputClass
							})] })
						]
					}) : null,
					selectedService === "Nebulization" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 sm:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							className: "text-xs font-black",
							children: "Nebuliser Drug"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							value: nebDrug,
							onChange: (e) => setNebDrug(e.target.value),
							className: selectClass,
							children: [
								"Salbutamol",
								"Budesonide",
								"Salbutamol + Ipratropium",
								"Normal Saline"
							].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: t,
								children: t
							}, t))
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							className: "text-xs font-black",
							children: "Dose"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							value: nebDose,
							onChange: (e) => setNebDose(e.target.value),
							className: selectClass,
							children: [
								"2.5mg",
								"5mg",
								"0.5mg",
								"1mg"
							].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: t,
								children: t
							}, t))
						})] })]
					}) : null,
					selectedService === "Wound Dressing" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 sm:grid-cols-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								className: "text-xs font-black",
								children: "Wound Site"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								value: woundSite,
								onChange: (e) => setWoundSite(e.target.value),
								placeholder: "e.g. Left leg",
								className: inputClass
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								className: "text-xs font-black",
								children: "Wound Type"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								value: woundType,
								onChange: (e) => setWoundType(e.target.value),
								className: selectClass,
								children: [
									"Clean Wound",
									"Infected Wound",
									"Surgical Wound",
									"Burn",
									"Ulcer",
									"Laceration"
								].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: t,
									children: t
								}, t))
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								className: "text-xs font-black",
								children: "Dressing Type"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								value: woundDressing,
								onChange: (e) => setWoundDressing(e.target.value),
								className: selectClass,
								children: [
									"Gauze Dressing",
									"Hydrocolloid",
									"Foam Dressing",
									"Honey Dressing",
									"Silver Dressing"
								].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: t,
									children: t
								}, t))
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								className: "text-xs font-black",
								children: "Next Dressing Date"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								type: "date",
								value: woundNext,
								onChange: (e) => setWoundNext(e.target.value),
								className: inputClass
							})] })
						]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
							className: "text-xs font-black",
							children: ["Details / Notes for ", serviceTitle]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
							rows: 3,
							className: "bg-white text-sm rounded-xl border-2 border-violet-200",
							placeholder: "Enter details for " + serviceTitle + "...",
							value: serviceNote,
							onChange: (e) => setServiceNote(e.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							className: "bg-[#7C3AED] hover:bg-[#7C3AED] text-white rounded-xl text-sm font-bold shadow-md h-11 px-6",
							disabled: serviceBusy,
							onClick: () => saveService(),
							children: serviceBusy ? "Saving..." : "Save " + serviceTitle + " - Stay on Patient"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "outline",
							className: "rounded-xl text-sm font-bold h-11 px-4",
							onClick: () => setSelectedService("Vitals"),
							children: "Back to Vitals"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-slate-500",
						children: "Saving a service does not send the patient to Doctor. Use Vitals - Save & Send to Doctor when vitals are done."
					})
				]
			})]
		})]
	});
}
//#endregion
export { NurseStation as component };
