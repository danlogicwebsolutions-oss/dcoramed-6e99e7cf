import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-OIWeQEun.mjs";
import { C as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth } from "./use-auth-Bhzgy-hn.mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { D as Stethoscope, Dn as Clock, Mt as Lock, Pt as LoaderCircle, T as Syringe, W as Search, Zn as Building2, b as TriangleAlert, d as Users, i as Wind, in as FlaskConical, jt as LogOut, mn as Eye, n as X, q as Scan, rn as FolderOpen, sr as BedDouble, st as Pill, tn as HeartPulse, tt as Receipt, ur as Baby, xr as Activity } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as logMedicalAccess } from "./access-log.functions-BfGdzjjp.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-C-lmQ_lA.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { a as DialogHeader, n as DialogContent, o as DialogTitle, s as DialogTrigger, t as Dialog } from "./dialog-DIo89e4g.mjs";
import { a as useHospital, i as STAGE_LABEL } from "./use-hospital-BZOZAwVE.mjs";
import { i as TabsTrigger, n as TabsContent, r as TabsList, t as Tabs } from "./tabs-17BonmaC.mjs";
import { t as HospitalPortalShell } from "./portal-shell-DjLgO9yC.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-admissions-CXfryzYF.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var STATUS_STYLE = {
	outpatient: {
		label: "Outpatient",
		color: "#10B981"
	},
	observation: {
		label: "Observation",
		color: "#F59E0B"
	},
	admitted: {
		label: "Admitted",
		color: "#EF4444"
	},
	discharged: {
		label: "Discharged",
		color: "#8B5CF6"
	}
};
function AdmissionStatusBadge({ status }) {
	const s = STATUS_STYLE[status];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold",
		style: {
			backgroundColor: `${s.color}1f`,
			color: s.color,
			border: `1px solid ${s.color}66`
		},
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "h-2 w-2 rounded-full",
			style: { backgroundColor: s.color },
			"aria-hidden": true
		}), s.label]
	});
}
/** Inpatient admission log + "Admit Patient" action. Doctors and nurses only (enforced by RLS too). */
function AdmissionPanel({ hospitalId, patientId }) {
	const { user } = useAuth();
	const [rows, setRows] = (0, import_react.useState)([]);
	const [open, setOpen] = (0, import_react.useState)(false);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [form, setForm] = (0, import_react.useState)({
		ward: "",
		bed: "",
		reason: "",
		doctor: "",
		status: "admitted"
	});
	const load = (0, import_react.useCallback)(async () => {
		const { data } = await supabase.from("hospital_admissions").select("id, ward_name, bed_number, admission_reason, attending_doctor, status, admitted_at, discharged_at").eq("hospital_patient_id", patientId).order("admitted_at", { ascending: false });
		setRows(data ?? []);
	}, [patientId]);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	const current = rows[0]?.status ?? "outpatient";
	async function admit() {
		if (!form.ward.trim() || !form.bed.trim() || !form.reason.trim() || !form.doctor.trim()) {
			toast.error("Fill in ward, bed, reason and attending doctor.");
			return;
		}
		setBusy(true);
		const { error } = await supabase.from("hospital_admissions").insert({
			hospital_id: hospitalId,
			hospital_patient_id: patientId,
			ward_name: form.ward.trim(),
			bed_number: form.bed.trim(),
			admission_reason: form.reason.trim(),
			attending_doctor: form.doctor.trim(),
			status: form.status,
			admitted_by: user?.id ?? null
		});
		setBusy(false);
		if (error) return toast.error(error.message);
		toast.success("Patient admitted");
		setOpen(false);
		setForm({
			ward: "",
			bed: "",
			reason: "",
			doctor: "",
			status: "admitted"
		});
		load();
	}
	async function setStatus(id, status) {
		const { error } = await supabase.from("hospital_admissions").update({
			status,
			discharged_at: status === "discharged" ? (/* @__PURE__ */ new Date()).toISOString() : null
		}).eq("id", id);
		if (error) return toast.error(error.message);
		load();
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-2 rounded-lg border p-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-center justify-between gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2 text-sm font-medium",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BedDouble, { className: "h-4 w-4 text-primary" }),
					" Admission status ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdmissionStatusBadge, { status: current })
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Dialog, {
				open,
				onOpenChange: setOpen,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTrigger, {
					asChild: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						size: "sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BedDouble, { className: "h-4 w-4" }), " Admit Patient"]
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Admit patient" }) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 sm:grid-cols-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Ward name" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									value: form.ward,
									onChange: (e) => setForm({
										...form,
										ward: e.target.value
									}),
									placeholder: "Male Medical Ward"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Bed number" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									value: form.bed,
									onChange: (e) => setForm({
										...form,
										bed: e.target.value
									}),
									placeholder: "B-12"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1 sm:col-span-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Attending doctor" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									value: form.doctor,
									onChange: (e) => setForm({
										...form,
										doctor: e.target.value
									}),
									placeholder: "Dr. Ada Obi"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1 sm:col-span-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Admission reason" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
									value: form.reason,
									onChange: (e) => setForm({
										...form,
										reason: e.target.value
									})
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1 sm:col-span-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Status" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex gap-2",
									children: ["admitted", "observation"].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										type: "button",
										size: "sm",
										variant: form.status === s ? "default" : "outline",
										onClick: () => setForm({
											...form,
											status: s
										}),
										children: STATUS_STYLE[s].label
									}, s))
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						onClick: () => void admit(),
						disabled: busy,
						children: [busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : null, " Confirm admission"]
					})
				] })]
			})]
		}), rows.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "space-y-1 text-sm",
			children: rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "flex flex-wrap items-center justify-between gap-2 rounded bg-secondary/40 p-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdmissionStatusBadge, { status: r.status }),
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "font-medium",
						children: [
							r.ward_name,
							" · Bed ",
							r.bed_number
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "block text-xs text-muted-foreground",
						children: [
							new Date(r.admitted_at).toLocaleString("en-NG"),
							" · ",
							r.attending_doctor,
							" · ",
							r.admission_reason,
							r.discharged_at ? ` · Discharged ${new Date(r.discharged_at).toLocaleString("en-NG")}` : ""
						]
					})
				] }), r.status !== "discharged" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "flex gap-1",
					children: [r.status === "observation" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "outline",
						onClick: () => void setStatus(r.id, "admitted"),
						children: "Admit"
					}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "outline",
						onClick: () => void setStatus(r.id, "discharged"),
						children: "Discharge"
					})]
				}) : null]
			}, r.id))
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs text-muted-foreground",
			children: "No admissions on record."
		})]
	});
}
function DoctorQuickActions({ hospitalPatientId, patientName, nhisLabel }) {
	const navigate = useNavigate();
	const pid = hospitalPatientId;
	const [diagTerm, setDiagTerm] = (0, import_react.useState)("");
	const [icdResults, setIcdResults] = (0, import_react.useState)([]);
	const [icdLoading, setIcdLoading] = (0, import_react.useState)(false);
	const [selectedDiag, setSelectedDiag] = (0, import_react.useState)(null);
	const go = (label, to) => {
		if (!selectedDiag) {
			toast.error("Please select a diagnosis first");
			return;
		}
		toast.success(`${label} for ${patientName || pid}`);
		navigate({
			to,
			search: {
				patientId: pid,
				hospitalPatientId: pid,
				patientName,
				service: label,
				diagnosis: selectedDiag,
				diagnosisCode: selectedDiag?.code
			}
		});
	};
	const searchIcd = (0, import_react.useCallback)(async (term) => {
		setDiagTerm(term);
		if (term.trim().length < 2) {
			setIcdResults([]);
			return;
		}
		setIcdLoading(true);
		try {
			const results = ((await (await fetch(`https://clinicaltables.nlm.nih.gov/api/icd10cm/v3/search?sf=code,name&terms=${encodeURIComponent(term)}&maxList=15`, { headers: { "Accept": "application/json" } })).json())[3] || []).map((r) => {
				let title = String(r[1]);
				title = title.split("•")[0].split(" - PLATFORM")[0].split(" - WHO")[0].split(" - PLATFORM")[0].replace(/Works Generally/gi, "").replace(/WHO ICD-10.*/gi, "").trim();
				return {
					code: r[0],
					title
				};
			});
			setIcdResults(results);
		} catch (e) {
			setIcdResults([]);
		} finally {
			setIcdLoading(false);
		}
	}, []);
	const clearDiag = () => {
		setSelectedDiag(null);
		setDiagTerm("");
		setIcdResults([]);
	};
	const actions = [
		{
			label: "Admit",
			icon: BedDouble,
			color: "bg-[#0e7490] text-white",
			to: "/hospital-admissions"
		},
		{
			label: "Oxygen",
			icon: Wind,
			color: "bg-[#06b6d4] text-white",
			to: "/hospital-oxygen"
		},
		{
			label: "Lab",
			icon: FlaskConical,
			color: "bg-[#00A69C] text-white",
			to: "/hospital-diagnostics"
		},
		{
			label: "Radiology",
			icon: Scan,
			color: "bg-[#8b8fe6] text-white",
			to: "/hospital-diagnostics"
		},
		{
			label: "Antenatal",
			icon: Baby,
			color: "bg-[#f59e0b] text-white",
			to: "/hospital-boarding"
		},
		{
			label: "Injection",
			icon: Syringe,
			color: "bg-[#ef4444] text-white",
			to: "/hospital-injections"
		},
		{
			label: "Pharmacy",
			icon: Pill,
			color: "bg-[#0e7490] text-white",
			to: "/hospital-pharmacy"
		},
		{
			label: "Nursing",
			icon: HeartPulse,
			color: "bg-[#00A69C] text-white",
			to: "/hospital-nurse"
		},
		{
			label: "Ward",
			icon: Building2,
			color: "bg-[#a5a6f6] text-white",
			to: "/hospital-boarding"
		},
		{
			label: "Billing",
			icon: Receipt,
			color: "bg-[#06b6d4] text-white",
			to: "/hospital-billing"
		}
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
		className: "border border-slate-200 rounded-2xl shadow-sm bg-white",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
			className: "flex flex-row items-center justify-between py-3 border-b bg-slate-50/50 rounded-t-2xl",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
				className: "text-[12px] font-bold tracking-widest flex items-center gap-2 text-slate-800",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stethoscope, { className: "w-4 h-4 text-[#0e7490]" }), " PATIENT SERVICES"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
				className: "bg-blue-600 text-white text-[10px] px-2 py-0",
				children: nhisLabel || "NHIS / HMO"
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
			className: "space-y-4 pt-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-white border border-slate-200 rounded-xl p-3 space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "text-[11px] font-bold uppercase tracking-wider text-slate-700 flex items-center justify-between",
							children: ["Primary Diagnosis (WHO ICD-10)", selectedDiag && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: clearDiag,
								className: "text-[10px] flex items-center gap-1 text-slate-500 hover:text-red-600",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-3 h-3" }), "Clear"]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-4 h-4 absolute left-3 top-3 text-slate-400" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									value: diagTerm,
									onChange: (e) => searchIcd(e.target.value),
									placeholder: "Search diagnosis e.g. Malaria, Typhoid, Hypertension",
									className: "pl-9 bg-white border-slate-200 h-10 text-[13px] rounded-lg"
								}),
								icdLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-4 h-4 absolute right-3 top-3 animate-spin text-blue-600" })
							]
						}),
						selectedDiag && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-blue-50 border border-blue-100 text-[#0056D2] text-xs p-2.5 rounded-lg flex justify-between items-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: selectedDiag.code }),
								" — ",
								selectedDiag.title
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] bg-blue-600 text-white px-2 py-0.5 rounded-full",
								children: "Selected"
							})]
						}),
						icdResults.length > 0 && !selectedDiag && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "max-h-48 overflow-auto bg-white border rounded-lg divide-y shadow-lg",
							children: icdResults.map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									setSelectedDiag(r);
									setIcdResults([]);
									setDiagTerm(`${r.code} - ${r.title}`);
									toast.success(`${r.code} selected`);
								},
								className: "w-full text-left p-2.5 text-xs hover:bg-blue-50 flex flex-col transition-colors",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
									className: "text-[#0056D2] text-[13px]",
									children: r.code
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-slate-600",
									children: r.title
								})]
							}, `${r.code}-${i}`))
						}),
						diagTerm.length >= 2 && !icdLoading && icdResults.length === 0 && !selectedDiag && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] text-slate-400",
							children: "No match found"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-2 sm:grid-cols-5 gap-2.5",
					children: actions.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						onClick: () => go(a.label, a.to),
						className: `h-[56px] flex flex-col gap-1 rounded-xl text-[11px] ${a.color}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(a.icon, { className: "w-5 h-5" }), a.label]
					}, a.label))
				}),
				selectedDiag && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-[10px] text-center text-slate-400",
					children: [
						"Patient: ",
						patientName || pid,
						" • Dx: ",
						selectedDiag.code
					]
				})
			]
		})]
	});
}
function patientAge(dob) {
	if (!dob) return null;
	const d = new Date(dob);
	if (Number.isNaN(d.getTime())) return null;
	const diff = Date.now() - d.getTime();
	return Math.floor(diff / (365.25 * 24 * 3600 * 1e3));
}
function ageSex(p) {
	const a = patientAge(p.date_of_birth);
	return [a !== null ? `${a} yrs` : null, p.gender ?? null].filter(Boolean).join(" · ") || "Age/sex not recorded";
}
/** Red banner a doctor must not miss before prescribing. */
function AllergyBanner({ allergies }) {
	if (!allergies?.trim()) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		role: "alert",
		className: "flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "mt-0.5 h-4 w-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Allergies:" }),
			" ",
			allergies
		] })]
	});
}
/**
* Records lookup: any patient registered at this hospital, with their full
* visit history, past notes, investigations and medications — so a doctor can
* review a chart even when the patient is not in today's queue.
*/
function PatientChartLookup({ hospitalId }) {
	const [term, setTerm] = (0, import_react.useState)("");
	const [results, setResults] = (0, import_react.useState)([]);
	const [selected, setSelected] = (0, import_react.useState)(null);
	const [searching, setSearching] = (0, import_react.useState)(false);
	const search = (0, import_react.useCallback)(async () => {
		if (!hospitalId) return;
		setSearching(true);
		const q = term.trim().replace(/[%,()]/g, "");
		let query = supabase.from("hospital_patients").select("id, mrn, full_name, gender, date_of_birth, phone, blood_group, allergies, next_of_kin_name, next_of_kin_phone, notes").eq("hospital_id", hospitalId);
		if (q.length >= 1) query = query.or(`full_name.ilike.%${q}%,mrn.ilike.%${q}%,phone.ilike.%${q}%`);
		const { data } = await query.order("full_name").limit(500);
		setResults(data ?? []);
		setSearching(false);
	}, [hospitalId, term]);
	(0, import_react.useEffect)(() => {
		const t = setTimeout(() => void search(), term ? 250 : 0);
		return () => clearTimeout(t);
	}, [search, term]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
		className: "flex items-center gap-2 text-base",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderOpen, { className: "h-4 w-4 text-primary" }),
			" Patient records",
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
				variant: "secondary",
				className: "ml-auto",
				children: results.length
			})
		]
	}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
		className: "space-y-4",
		children: [
			!selected ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-end gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-[16rem] flex-1 space-y-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "chart-search",
						className: "text-xs",
						children: "Filter by name, MRN or phone (optional)"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: "chart-search",
						value: term,
						placeholder: "Ada Obi or VIC-000123",
						onChange: (e) => setTerm(e.target.value)
					})]
				}), searching ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "mb-2 h-4 w-4 animate-spin text-muted-foreground" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "mb-2 h-4 w-4 text-muted-foreground" })]
			}) : null,
			results.length > 0 && !selected ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "max-h-[28rem] divide-y overflow-auto rounded-lg border",
				children: results.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => setSelected(p),
					className: "flex w-full items-center justify-between gap-2 p-3 text-left text-sm hover:bg-secondary",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-medium",
						children: p.full_name
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "block text-xs text-muted-foreground",
						children: [
							p.mrn,
							" · ",
							ageSex(p)
						]
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
						variant: "outline",
						children: "Open profile"
					})]
				}) }, p.id))
			}) : null,
			selected ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PatientChart, {
				patient: selected,
				onClose: () => setSelected(null)
			}) : null,
			!selected && !searching && results.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: term ? "No patient matched that filter." : "No patients registered yet."
			}) : null
		]
	})] });
}
/** Full chart for one patient: demographics plus every past visit. */
function PatientChart({ patient, onClose }) {
	const [visits, setVisits] = (0, import_react.useState)([]);
	const [detail, setDetail] = (0, import_react.useState)({});
	const [open, setOpen] = (0, import_react.useState)(null);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const logAccess = useServerFn(logMedicalAccess);
	const ctx = useHospital();
	const isClinician = ctx.jobRole === "doctor" || ctx.jobRole === "nurse";
	const hospitalId = ctx.hospital?.id ?? null;
	const [readError, setReadError] = (0, import_react.useState)(false);
	const [payer, setPayer] = (0, import_react.useState)({
		payer_type: null,
		hmo_provider: null
	});
	const [uid, setUid] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		supabase.auth.getUser().then(({ data }) => setUid(data.user?.id ?? null));
		if (!hospitalId) return;
		supabase.from("hospital_patients").select("payer_type, hmo_provider").eq("hospital_id", hospitalId).eq("id", patient.id).maybeSingle().then(({ data }) => {
			if (data) setPayer(data);
		});
	}, [patient.id, hospitalId]);
	(0, import_react.useEffect)(() => {
		if (!isClinician) return;
		logAccess({ data: {
			resource: "hospital_chart",
			resourceId: patient.id,
			hospitalPatientId: patient.id,
			purpose: "hospital_chart_view"
		} }).catch(() => void 0);
	}, [
		patient.id,
		logAccess,
		isClinician
	]);
	(0, import_react.useEffect)(() => {
		if (!isClinician || !hospitalId) return;
		(async () => {
			setLoading(true);
			setReadError(false);
			const { data, error } = await supabase.from("hospital_encounters").select("id, created_at, stage, status, visit_type, chief_complaint, encounter_number").eq("hospital_patient_id", patient.id).eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(50);
			setVisits(data ?? []);
			setReadError(Boolean(error));
			setLoading(false);
		})();
	}, [
		patient.id,
		isClinician,
		hospitalId
	]);
	async function loadVisit(id) {
		if (!hospitalId || !visits.some((visit) => visit.id === id)) return;
		setOpen(open === id ? null : id);
		if (detail[id] || open === id) return;
		const [n, o, m, v] = await Promise.all([
			supabase.from("hospital_clinical_notes").select("presenting_complaint, history, examination_findings, assessment, diagnosis, plan, created_at").eq("hospital_id", hospitalId).eq("encounter_id", id).order("created_at"),
			supabase.from("hospital_diagnostic_orders").select("order_kind, tests, status, result_notes, doctor_review_note").eq("hospital_id", hospitalId).eq("encounter_id", id).order("created_at"),
			supabase.from("hospital_prescriptions").select("medication, dosage, frequency, duration, status").eq("hospital_id", hospitalId).eq("encounter_id", id).order("created_at"),
			supabase.from("hospital_vitals").select("recorded_at, temperature_c, pulse_bpm, systolic_bp, diastolic_bp, spo2_percent, respiratory_rate, weight_kg").eq("hospital_id", hospitalId).eq("encounter_id", id).order("recorded_at", { ascending: false })
		]);
		if ([
			n,
			o,
			m,
			v
		].some((result) => result.error)) {
			setOpen(null);
			setReadError(true);
			return;
		}
		setReadError(false);
		setDetail((d) => ({
			...d,
			[id]: {
				notes: n.data ?? [],
				orders: o.data ?? [],
				meds: m.data ?? [],
				vitals: v.data ?? []
			}
		}));
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3 rounded-lg border p-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-start justify-between gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-semibold",
					children: patient.full_name
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs text-muted-foreground",
					children: [
						patient.mrn,
						" · ",
						ageSex(patient),
						patient.blood_group ? ` · Blood group ${patient.blood_group}` : "",
						patient.phone ? ` · ${patient.phone}` : ""
					]
				}),
				patient.next_of_kin_name ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs text-muted-foreground",
					children: [
						"Next of kin: ",
						patient.next_of_kin_name,
						" ",
						patient.next_of_kin_phone ?? ""
					]
				}) : null
			] }), onClose ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				size: "sm",
				variant: "ghost",
				onClick: onClose,
				children: "Close chart"
			}) : null]
		}), !isClinician ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-start gap-2 rounded-lg border border-dashed p-3 text-sm text-muted-foreground",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "mt-0.5 h-4 w-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "The full medical record — history, vitals and admission log — is visible to doctors and nurses only." })]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AllergyBanner, { allergies: patient.allergies }),
			ctx.hospital ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DoctorQuickActions, {
				hospitalPatientId: patient.id,
				patientName: patient.full_name,
				nhisLabel: payer.payer_type === "hmo" ? payer.hmo_provider || "HMO" : payer.payer_type === "private" ? "Private payer" : "NHIS"
			}) : null,
			ctx.hospital ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				id: "admit-" + patient.id,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdmissionPanel, {
					hospitalId: ctx.hospital.id,
					patientId: patient.id
				})
			}) : null,
			readError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				className: "text-sm text-destructive",
				children: "Could not load clinical history. Close and reopen the chart to retry."
			}) : loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Loading visit history…"
			}) : visits.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "No recorded visits yet."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "space-y-2",
				children: visits.map((v) => {
					const d = detail[v.id];
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "rounded border",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => void loadVisit(v.id),
							className: "flex w-full flex-wrap items-center justify-between gap-2 p-3 text-left text-sm hover:bg-secondary",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-medium",
								children: new Date(v.created_at).toLocaleDateString("en-NG", { dateStyle: "medium" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block text-xs text-muted-foreground",
								children: v.chief_complaint ?? v.visit_type
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								variant: v.status === "open" ? "default" : "outline",
								children: STAGE_LABEL[v.stage]
							})]
						}), open === v.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-2 border-t p-3 text-sm",
							children: !d ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-muted-foreground",
								children: "Loading…"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								d.vitals.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-muted-foreground",
									children: [
										"Vitals: Temp ",
										d.vitals[0].temperature_c ?? "—",
										"°C · Pulse ",
										d.vitals[0].pulse_bpm ?? "—",
										" · BP ",
										d.vitals[0].systolic_bp ?? "—",
										"/",
										d.vitals[0].diastolic_bp ?? "—",
										" · SpO₂ ",
										d.vitals[0].spo2_percent ?? "—",
										"%"
									]
								}) : null,
								d.notes.map((n, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded bg-secondary/50 p-2",
									children: [
										n.diagnosis ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Diagnosis:" }),
											" ",
											n.diagnosis
										] }) : null,
										n.assessment ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Assessment:" }),
											" ",
											n.assessment
										] }) : null,
										n.plan ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Plan:" }),
											" ",
											n.plan
										] }) : null
									]
								}, i)),
								d.orders.map((o, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-muted-foreground",
									children: [
										o.order_kind === "lab" ? "Lab" : "Radiology",
										": ",
										(o.tests ?? []).join(", "),
										" — ",
										o.status,
										o.result_notes ? ` · ${o.result_notes}` : ""
									]
								}, i)),
								d.meds.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-muted-foreground",
									children: ["Medications: ", d.meds.map((m) => `${m.medication} ${m.dosage ?? ""}`.trim()).join("; ")]
								}) : null,
								!d.notes.length && !d.orders.length && !d.meds.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-muted-foreground",
									children: "Nothing was documented for this visit."
								}) : null
							] })
						}) : null]
					}, v.id);
				})
			})
		] })]
	});
}
function days(from, to) {
	return Math.max(0, Math.round(((to ? new Date(to) : /* @__PURE__ */ new Date()).getTime() - new Date(from).getTime()) / 864e5));
}
function AdmissionsPage() {
	const ctx = useHospital();
	const navigate = useNavigate();
	const hospitalId = ctx.hospital?.id ?? null;
	const [rows, setRows] = (0, import_react.useState)([]);
	const [q, setQ] = (0, import_react.useState)("");
	const [counts, setCounts] = (0, import_react.useState)({
		triage: 0,
		doctor: 0,
		diagnostics: 0,
		pharmacy: 0,
		billing: 0,
		completedToday: 0,
		injections: 0,
		oxygen: 0
	});
	const load = (0, import_react.useCallback)(async () => {
		if (!hospitalId) return;
		const { data } = await supabase.from("hospital_admissions").select("id, encounter_id, ward_name, bed_number, admission_reason, attending_doctor, status, admitted_at, discharged_at, patient:hospital_patients(mrn, full_name)").eq("hospital_id", hospitalId).order("admitted_at", { ascending: false }).limit(500);
		setRows(data ?? []);
		const today = /* @__PURE__ */ new Date();
		today.setHours(0, 0, 0, 0);
		const enc = (stage) => supabase.from("hospital_encounters").select("id", {
			head: true,
			count: "exact"
		}).eq("hospital_id", hospitalId).eq("status", "open").eq("stage", stage);
		const [t, d, dx, ph, b, done, inj, oxy] = await Promise.all([
			enc("triage"),
			enc("doctor"),
			enc("diagnostics"),
			enc("pharmacy"),
			enc("billing"),
			supabase.from("hospital_encounters").select("id", {
				head: true,
				count: "exact"
			}).eq("hospital_id", hospitalId).eq("stage", "completed").gte("updated_at", today.toISOString()),
			supabase.from("hospital_prescriptions").select("id", {
				head: true,
				count: "exact"
			}).eq("hospital_id", hospitalId).eq("injection_status", "pending"),
			supabase.from("hospital_oxygen_orders").select("id", {
				head: true,
				count: "exact"
			}).eq("hospital_id", hospitalId).in("status", ["ordered", "running"])
		]);
		setCounts({
			triage: t.count ?? 0,
			doctor: d.count ?? 0,
			diagnostics: dx.count ?? 0,
			pharmacy: ph.count ?? 0,
			billing: b.count ?? 0,
			completedToday: done.count ?? 0,
			injections: inj.count ?? 0,
			oxygen: oxy.count ?? 0
		});
	}, [hospitalId]);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	const active = rows.filter((r) => r.status === "admitted" || r.status === "observation");
	const discharged = rows.filter((r) => r.status === "discharged");
	const today = /* @__PURE__ */ new Date();
	today.setHours(0, 0, 0, 0);
	const admittedToday = rows.filter((r) => new Date(r.admitted_at) >= today).length;
	const dischargedToday = discharged.filter((r) => r.discharged_at && new Date(r.discharged_at) >= today).length;
	const avgStay = discharged.length ? (discharged.reduce((s, r) => s + days(r.admitted_at, r.discharged_at), 0) / discharged.length).toFixed(1) : "0";
	const wards = (0, import_react.useMemo)(() => {
		const m = /* @__PURE__ */ new Map();
		for (const r of active) m.set(r.ward_name, (m.get(r.ward_name) ?? 0) + 1);
		return [...m.entries()].sort((a, b) => b[1] - a[1]);
	}, [active]);
	const filter = (list) => {
		const s = q.trim().toLowerCase();
		if (!s) return list;
		return list.filter((r) => `${r.patient?.full_name} ${r.patient?.mrn} ${r.ward_name} ${r.bed_number}`.toLowerCase().includes(s));
	};
	async function continueCare(encounterId) {
		const { error } = await supabase.from("hospital_encounters").update({
			stage: "doctor",
			status: "open"
		}).eq("id", encounterId);
		if (error) {
			toast.error(error.message);
			return;
		}
		navigate({ to: "/hospital-doctor" });
	}
	async function setStatus(id, status) {
		const { error } = await supabase.from("hospital_admissions").update({
			status,
			discharged_at: status === "discharged" ? (/* @__PURE__ */ new Date()).toISOString() : null
		}).eq("id", id);
		if (error) return toast.error(error.message);
		toast.success(status === "discharged" ? "Patient discharged" : "Status updated");
		load();
	}
	const stats = [
		{
			label: "Currently admitted",
			value: active.filter((r) => r.status === "admitted").length,
			icon: BedDouble
		},
		{
			label: "Under observation",
			value: active.filter((r) => r.status === "observation").length,
			icon: Eye
		},
		{
			label: "Admitted today",
			value: admittedToday,
			icon: Users
		},
		{
			label: "Discharged today",
			value: dischargedToday,
			icon: LogOut
		},
		{
			label: "Average stay (days)",
			value: avgStay,
			icon: Clock
		},
		{
			label: "Visits completed today",
			value: counts.completedToday,
			icon: Activity
		}
	];
	const flow = [
		{
			label: "Waiting for vitals",
			value: counts.triage
		},
		{
			label: "With the doctor",
			value: counts.doctor
		},
		{
			label: "Lab & radiology",
			value: counts.diagnostics
		},
		{
			label: "Pharmacy",
			value: counts.pharmacy
		},
		{
			label: "Billing",
			value: counts.billing
		},
		{
			label: "Injections due",
			value: counts.injections
		},
		{
			label: "On oxygen / ordered",
			value: counts.oxygen
		}
	];
	const maxFlow = Math.max(1, ...flow.map((f) => f.value));
	const list = (items, showActions) => items.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "p-4 text-sm text-muted-foreground",
		children: "No patients here."
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
		className: "divide-y",
		children: items.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
			className: "flex flex-wrap items-center justify-between gap-2 p-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2 font-medium",
				children: [
					r.patient?.full_name ?? "Patient",
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs text-muted-foreground",
						children: r.patient?.mrn
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdmissionStatusBadge, { status: r.status })
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs text-muted-foreground",
				children: [
					r.ward_name,
					" · Bed ",
					r.bed_number,
					" · ",
					r.attending_doctor,
					" · ",
					r.admission_reason,
					" ·",
					" ",
					r.discharged_at ? `stayed ${days(r.admitted_at, r.discharged_at)} day(s)` : `day ${days(r.admitted_at) + 1}`
				]
			})] }), showActions ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-1",
				children: [
					r.status === "observation" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "outline",
						onClick: () => void setStatus(r.id, "admitted"),
						children: "Admit"
					}) : null,
					r.encounter_id ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						onClick: () => void continueCare(r.encounter_id),
						children: "Prescribe / order labs"
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "outline",
						onClick: () => void setStatus(r.id, "discharged"),
						children: "Discharge"
					})
				]
			}) : null]
		}, r.id))
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(HospitalPortalShell, {
		module: "private_emr",
		ctx,
		title: "Admissions & wards",
		description: "Attend to admitted patients and see the whole hospital workflow at a glance.",
		allowed: ["doctor", "nurse"],
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-2 gap-3 lg:grid-cols-6",
				children: stats.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between text-xs text-muted-foreground",
						children: [s.label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(s.icon, { className: "h-4 w-4 text-primary" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-1 text-2xl font-bold tabular-nums text-foreground",
						children: s.value
					})]
				}) }, s.label))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 lg:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Hospital workflow right now"
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
					className: "space-y-2",
					children: flow.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-between text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: f.label }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-semibold tabular-nums",
							children: f.value
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-1 h-2 overflow-hidden rounded-full bg-secondary",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-full rounded-full bg-primary",
							style: { width: `${f.value / maxFlow * 100}%` }
						})
					})] }, f.label))
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Ward occupancy"
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: wards.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "No patients on the wards."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "space-y-1 text-sm",
					children: wards.map(([w, n]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex justify-between rounded bg-secondary/50 px-3 py-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: w }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "font-semibold",
							children: [n, " patient(s)"]
						})]
					}, w))
				}) })] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
				className: "flex flex-row flex-wrap items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Inpatients"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					className: "max-w-xs",
					placeholder: "Search name, file no., ward or bed",
					value: q,
					onChange: (e) => setQ(e.target.value)
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
				className: "p-0",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tabs, {
					defaultValue: "active",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsList, {
							className: "mx-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
								value: "active",
								children: [
									"On the ward (",
									active.length,
									")"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
								value: "discharged",
								children: [
									"Discharged (",
									discharged.length,
									")"
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
							value: "active",
							children: list(filter(active), true)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
							value: "discharged",
							children: list(filter(discharged), false)
						})
					]
				})
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "To admit a new patient, open their record below and click \"Admit Patient\"."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PatientChartLookup, { hospitalId })
		]
	});
}
//#endregion
export { AdmissionsPage as component };
