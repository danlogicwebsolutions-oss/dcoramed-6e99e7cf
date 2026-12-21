import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-OIWeQEun.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth } from "./use-auth-Bhzgy-hn.mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { An as ClipboardCheck, On as Clock3, Q as RefreshCw, U as SendHorizontal, d as Users, hr as ArrowLeft, tn as HeartPulse, xr as Activity } from "../_libs/lucide-react.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-C-lmQ_lA.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { a as useHospital } from "./use-hospital-BZOZAwVE.mjs";
import { i as TabsTrigger, n as TabsContent, r as TabsList, t as Tabs } from "./tabs-17BonmaC.mjs";
import { t as StaffSessionBanner } from "./StaffSessionBanner-DieqB3ZQ.mjs";
import { t as DepartmentDashboard } from "./department-dashboard-BiivAkPy.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-nurse-BxKBjs6U.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var VITAL_SEED = {
	temperature_c: {
		label: "Temperature (°C)",
		unit: "°C",
		placeholder: "e.g. 37.2",
		options: [
			"36.0",
			"36.5",
			"37.0",
			"37.2",
			"37.5",
			"38.0",
			"38.5",
			"39.0",
			"39.5"
		]
	},
	pulse_bpm: {
		label: "Pulse (bpm)",
		unit: "bpm",
		placeholder: "e.g. 80",
		options: [
			"60",
			"68",
			"72",
			"78",
			"80",
			"88",
			"90",
			"100",
			"110",
			"120"
		]
	},
	respiratory_rate: {
		label: "Respiratory rate",
		unit: "/min",
		placeholder: "e.g. 20",
		options: [
			"12",
			"16",
			"18",
			"20",
			"22",
			"24",
			"28",
			"32"
		]
	},
	systolic_bp: {
		label: "Systolic BP",
		unit: "mmHg",
		placeholder: "e.g. 120",
		options: [
			"90",
			"100",
			"110",
			"120",
			"130",
			"140",
			"150",
			"160",
			"180"
		]
	},
	diastolic_bp: {
		label: "Diastolic BP",
		unit: "mmHg",
		placeholder: "e.g. 80",
		options: [
			"60",
			"70",
			"80",
			"85",
			"90",
			"95",
			"100",
			"110"
		]
	},
	spo2_percent: {
		label: "SpO₂ (%)",
		unit: "%",
		placeholder: "e.g. 98",
		options: [
			"92",
			"94",
			"95",
			"96",
			"97",
			"98",
			"99",
			"100"
		]
	},
	weight_kg: {
		label: "Weight (kg)",
		unit: "kg",
		placeholder: "e.g. 70",
		options: [
			"3.2",
			"10",
			"25",
			"45",
			"55",
			"65",
			"70",
			"80",
			"90",
			"100"
		]
	},
	height_cm: {
		label: "Height (cm)",
		unit: "cm",
		placeholder: "e.g. 165",
		options: [
			"50",
			"90",
			"150",
			"160",
			"165",
			"170",
			"175",
			"180"
		]
	},
	blood_glucose_mmol: {
		label: "Glucose (mmol/L)",
		unit: "mmol/L",
		placeholder: "e.g. 5.4",
		options: [
			"3.5",
			"4.5",
			"5.0",
			"5.4",
			"6.0",
			"7.8",
			"10.0",
			"12.5"
		]
	},
	pain_score: {
		label: "Pain score (0-10)",
		unit: "/10",
		placeholder: "0-10",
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
		]
	},
	muac_cm: {
		label: "MUAC (cm)",
		unit: "cm",
		placeholder: "e.g. 23",
		options: [
			"11.5",
			"12.5",
			"13.5",
			"22",
			"23",
			"24",
			"26",
			"28"
		]
	}
};
var TRIAGE_NOTES_SEED = [
	"Patient alert, oriented, not in distress",
	"Febrile, hydrated, anicteric",
	"Pallor +, mild dehydration",
	"Chest clear, S1 S2 heard",
	"Abdomen soft, non-tender",
	"No pedal edema, no lymphadenopathy",
	"Known hypertensive / diabetic",
	"History of fever + headache + weakness",
	"Cough + catarrh, sore throat",
	"Vomiting + diarrhea"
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
		const { data, error } = await supabase.from("hospital_encounters").select("id, hospital_patient_id, chief_complaint, created_at, patient:hospital_patients(id, mrn, hospital_file_number, full_name, gender, date_of_birth, phone)").eq("hospital_id", hospitalId).eq("status", "open").eq("stage", "triage").order("created_at");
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
		className: "min-h-screen bg-[#eef6f3]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StaffSessionBanner, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex-1 overflow-auto",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-6 space-y-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-[#0056D2] text-white rounded-3xl p-6 flex justify-between gap-4",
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
							children: selectedRow ? `File: ${selectedRow.patient?.mrn || selectedRow.patient?.hospital_file_number} • Phone: ${selectedRow.patient?.phone || "—"} • ${selectedRow.chief_complaint || "No complaint at reception"}` : "Click patient in pending work → open single vitals page with seeded options"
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
									"Dashboard - Pending Work (",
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
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DepartmentDashboard, {
								title: "Nursing Triage",
								loading,
								error: loadError,
								onRetry: () => void load(),
								metrics: [
									{
										label: "Awaiting Triage",
										count: rows.length,
										detail: "Open",
										icon: HeartPulse,
										onOpen: () => {}
									},
									{
										label: "Today",
										count: rows.filter((r) => new Date(r.created_at).toDateString() === (/* @__PURE__ */ new Date()).toDateString()).length,
										detail: "Today",
										icon: Clock3,
										onOpen: () => {}
									},
									{
										label: "Patients Waiting",
										count: rows.length,
										detail: "Worklist",
										icon: Users,
										onOpen: () => {}
									},
									{
										label: "Complaints",
										count: rows.filter((r) => Boolean(r.chief_complaint)).length,
										detail: "With complaint",
										icon: ClipboardCheck,
										onOpen: () => {}
									}
								],
								tasks: rows.map((r) => ({
									id: r.id,
									title: `${r.patient?.full_name} · ${r.patient?.mrn || r.patient?.hospital_file_number}`,
									detail: r.chief_complaint ?? "Vitals pending",
									onOpen: () => pickPatient(r.id)
								}))
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
								className: "mt-4 rounded-2xl",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
									className: "pb-2",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
										className: "text-sm font-black",
										children: "Pending work - Click to open single patient"
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
									className: "space-y-2",
									children: rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-slate-400",
										children: "No pending work"
									}) : rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										onClick: () => pickPatient(r.id),
										className: "p-3 rounded-xl border hover:bg-[#00A69C] hover:border-blue-100 cursor-pointer flex justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-sm font-bold",
											children: [
												r.patient?.full_name,
												" · ",
												r.patient?.mrn || r.patient?.hospital_file_number
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] text-slate-500",
											children: r.chief_complaint || "Vitals and triage pending"
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
											className: "bg-[#00A69C] text-white text-[10px] h-fit",
											children: "OPEN"
										})]
									}, r.id))
								})]
							})]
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
									"Back to Pending Work (",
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
											children: "Go to Dashboard → Pending work → Click patient"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "sm",
											className: "mt-4 rounded-full bg-[#0056D2]",
											onClick: () => setTab("dashboard"),
											children: "Go to Pending Work"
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
	const [values, setValues] = (0, import_react.useState)({});
	const [notes, setNotes] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	async function save(advance) {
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
					row.patient?.mrn || row.patient?.hospital_file_number,
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
						className: "bg-[#0056D2] text-white text-[10px] ml-2",
						children: "Single Patient Mode - Seeded Options"
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs text-slate-500",
				children: [
					"Chief Complaint: ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-slate-800",
						children: row.chief_complaint || "No complaint recorded"
					}),
					" • Phone: ",
					row.patient?.phone || "—",
					" • Select chip or type to edit"
				]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
			className: "p-6 space-y-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid gap-6 sm:grid-cols-2 lg:grid-cols-3",
					children: Object.entries(VITAL_SEED).map(([key, cfg]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2 p-3 rounded-2xl border bg-slate-50/50",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								className: "text-xs font-black text-slate-700",
								children: cfg.label
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								inputMode: "decimal",
								className: "bg-white font-mono text-sm h-11 rounded-xl border-slate-200",
								value: values[key] ?? "",
								onChange: (e) => setValues({
									...values,
									[key]: e.target.value
								}),
								placeholder: cfg.placeholder,
								list: `${row.id}-${key}-list`
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("datalist", {
								id: `${row.id}-${key}-list`,
								children: cfg.options.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: o }, o))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap gap-1",
								children: [cfg.options.slice(0, 6).map((opt) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setValues({
										...values,
										[key]: opt
									}),
									className: `text-[11px] px-2 py-1 rounded-full border transition ${values[key] === opt ? "bg-[#0056D2] text-white border-[#0056D2]" : "bg-white hover:bg-blue-50 border-slate-200 text-slate-600"}`,
									children: [opt, cfg.unit]
								}, opt)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setValues({
										...values,
										[key]: ""
									}),
									className: "text-[11px] px-2 py-1 rounded-full border bg-white text-slate-400",
									children: "Clear"
								})]
							})
						]
					}, key))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							className: "text-xs font-black",
							children: "Triage Observations & Notes - click to seed"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap gap-1.5 mb-2",
							children: TRIAGE_NOTES_SEED.map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setNotes((prev) => prev ? `${prev} | ${n}` : n),
								className: "text-[11px] px-2.5 py-1 rounded-full border bg-white hover:bg-amber-50 border-amber-100 text-slate-700 text-left",
								children: n
							}, n))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
							rows: 3,
							className: "bg-white text-sm rounded-xl",
							placeholder: "Enter clinical notes or observations... or click chips above to seed, then edit",
							value: notes,
							onChange: (e) => setNotes(e.target.value)
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-3 pt-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "outline",
						className: "rounded-xl text-xs font-bold border-slate-200 h-11",
						disabled: busy,
						onClick: () => save(false),
						children: "Save Vitals Only"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						size: "sm",
						className: "bg-[#0056D2] hover:bg-[#0056D2] text-white rounded-xl text-sm font-bold shadow-md h-11 px-6",
						disabled: busy,
						onClick: () => save(true),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SendHorizontal, { className: "w-4 h-4 mr-2" }), busy ? "Sending..." : "Save & Send to Doctor → Back to List"]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[11px] text-slate-400",
					children: "Seeded options are selectable chips - click to fill, then you can edit the box. Datalist also allows typing."
				})
			]
		})]
	});
}
//#endregion
export { NurseStation as component };
