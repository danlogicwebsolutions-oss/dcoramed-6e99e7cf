import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { w as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth } from "./use-auth-oI6wqyqc.mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { Cr as Baby, D as Syringe, Fr as Activity, Ht as Lock, J as Search, Ln as Clock, Or as ArrowRightLeft, Vt as LogOut, Wt as LoaderCircle, Yn as ChevronRight, Z as Scan, f as Users, ft as Pill, i as Wind, it as Receipt, k as Stethoscope, mn as FlaskConical, mt as Phone, n as X, pn as FolderOpen, un as HeartPulse, ur as Building2, ut as Plus, vn as FileText, vr as BedDouble, wn as Eye, x as TriangleAlert } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as logMedicalAccess } from "./access-log.functions-D_YWHbtp.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-C-lmQ_lA.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { a as DialogHeader, n as DialogContent, o as DialogTitle, s as DialogTrigger, t as Dialog } from "./dialog-DIo89e4g.mjs";
import { i as TabsTrigger, n as TabsContent, r as TabsList, t as Tabs } from "./tabs-17BonmaC.mjs";
import { a as useHospital, i as STAGE_LABEL } from "./use-hospital-D5MGPrJt.mjs";
import { t as HospitalPortalShell } from "./portal-shell-CyNoSeEL.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-admissions-B5VJja3n.js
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
var BLUE = "#0056D2";
var TEAL = "#00A69C";
var WARDS = [
	{
		name: "General Ward",
		capacity: 20,
		color: BLUE,
		icon: "🛏"
	},
	{
		name: "Male Ward",
		capacity: 12,
		color: "#0E7490",
		icon: "👨"
	},
	{
		name: "Female Ward",
		capacity: 12,
		color: "#DB2777",
		icon: "👩"
	},
	{
		name: "Paediatric Ward",
		capacity: 10,
		color: "#F59E0B",
		icon: "👶"
	},
	{
		name: "Maternity Ward",
		capacity: 10,
		color: "#9333EA",
		icon: "🤰"
	},
	{
		name: "Private Ward",
		capacity: 6,
		color: "#059669",
		icon: "⭐"
	},
	{
		name: "ICU",
		capacity: 4,
		color: "#DC2626",
		icon: "🚨"
	},
	{
		name: "HDU",
		capacity: 6,
		color: "#EA580C",
		icon: "💓"
	},
	{
		name: "Isolation Ward",
		capacity: 4,
		color: "#475569",
		icon: "😷"
	}
];
function days(from, to) {
	return Math.max(0, Math.round(((to ? new Date(to) : /* @__PURE__ */ new Date()).getTime() - new Date(from).getTime()) / 864e5));
}
function calcAge(dob) {
	if (!dob) return "—";
	try {
		const d = new Date(dob);
		const now = /* @__PURE__ */ new Date();
		let a = now.getFullYear() - d.getFullYear();
		const m = now.getMonth() - d.getMonth();
		if (m < 0 || m === 0 && now.getDate() < d.getDate()) a--;
		return String(a);
	} catch {
		return "—";
	}
}
function fmtDate(s) {
	if (!s) return "—";
	try {
		return new Date(s).toLocaleDateString("en-NG", {
			day: "2-digit",
			month: "short",
			year: "numeric"
		});
	} catch {
		return "—";
	}
}
function fmtTime(s) {
	if (!s) return "";
	try {
		return new Date(s).toLocaleTimeString("en-NG", {
			hour: "2-digit",
			minute: "2-digit"
		});
	} catch {
		return "";
	}
}
function initials(n) {
	return (n ?? "P").split(/* @__PURE__ */ new RegExp("\\s+", "g")).filter(Boolean).slice(0, 2).map((x) => x[0]?.toUpperCase()).join("");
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
function wardOf(r) {
	return r?.ward_name || r?.ward_type || r?.admission_type || "—";
}
function reasonOf(r) {
	return r?.admission_reason || r?.reason || r?.diagnosis || "";
}
function doctorOf(r) {
	return r?.attending_doctor || "—";
}
function bedKey(b) {
	const s = String(b || "").replace(/* @__PURE__ */ new RegExp("^bed\\s*", "i"), "").trim();
	if (!s || s.toLowerCase() === "to assign" || s.toLowerCase() === "unassigned" || s === "—") return "";
	return s;
}
function bedList(capacity) {
	const out = [];
	for (let i = 1; i <= capacity; i++) out.push(String(i).padStart(2, "0"));
	return out;
}
function AdmissionsPage() {
	const ctx = useHospital();
	const navigate = useNavigate();
	const hospitalId = ctx.hospital?.id ?? null;
	const [rows, setRows] = (0, import_react.useState)([]);
	const [awaiting, setAwaiting] = (0, import_react.useState)([]);
	const [q, setQ] = (0, import_react.useState)("");
	const [wardFilter, setWardFilter] = (0, import_react.useState)("All");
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
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [admitOpen, setAdmitOpen] = (0, import_react.useState)(false);
	const [admitSearch, setAdmitSearch] = (0, import_react.useState)("");
	const [admitResults, setAdmitResults] = (0, import_react.useState)([]);
	const [admitSearching, setAdmitSearching] = (0, import_react.useState)(false);
	const [admitPatient, setAdmitPatient] = (0, import_react.useState)(null);
	const [admitEncounterId, setAdmitEncounterId] = (0, import_react.useState)(null);
	const [admitForm, setAdmitForm] = (0, import_react.useState)({
		ward_name: "General Ward",
		bed_number: "",
		admission_reason: "",
		diagnosis: "",
		attending_doctor: "",
		expected_days: "3",
		notes: ""
	});
	const [admitBusy, setAdmitBusy] = (0, import_react.useState)(false);
	const [transferRow, setTransferRow] = (0, import_react.useState)(null);
	const [transferForm, setTransferForm] = (0, import_react.useState)({
		ward_name: "",
		bed_number: "",
		reason: ""
	});
	const [transferBusy, setTransferBusy] = (0, import_react.useState)(false);
	const [dischargeRow, setDischargeRow] = (0, import_react.useState)(null);
	const [dischargeForm, setDischargeForm] = (0, import_react.useState)({
		outcome: "Recovered",
		summary: "",
		follow_up: ""
	});
	const [dischargeBusy, setDischargeBusy] = (0, import_react.useState)(false);
	const [detailRow, setDetailRow] = (0, import_react.useState)(null);
	const load = (0, import_react.useCallback)(async () => {
		if (!hospitalId) return;
		setLoading(true);
		const tries = [
			"id, encounter_id, ward_name, bed_number, admission_reason, attending_doctor, status, admitted_at, discharged_at, diagnosis, discharge_notes, notes, expected_discharge, payer_type, ward_type, admission_type, reason, hospital_patient_id, patient:hospital_patients(mrn, full_name, phone, date_of_birth, payer_type, hmo_name, nhis_id), encounter:hospital_encounters(id, diagnosis, diagnosis_code, chief_complaint, stage)",
			"id, encounter_id, ward_name, bed_number, admission_reason, attending_doctor, status, admitted_at, discharged_at, hospital_patient_id, patient:hospital_patients(mrn, full_name, phone, date_of_birth, payer_type, hmo_name, nhis_id), encounter:hospital_encounters(id, diagnosis, diagnosis_code, chief_complaint, stage)",
			"id, encounter_id, ward_name, bed_number, admission_reason, attending_doctor, status, admitted_at, discharged_at, hospital_patient_id, patient:hospital_patients(mrn, full_name), encounter:hospital_encounters(id, diagnosis, chief_complaint)",
			"id, encounter_id, ward_name, bed_number, admission_reason, attending_doctor, status, admitted_at, discharged_at, patient:hospital_patients(mrn, full_name)",
			"id, encounter_id, ward_name, bed_number, admission_reason, attending_doctor, status, admitted_at, discharged_at"
		];
		let data = null;
		for (const sel of tries) {
			const res = await supabase.from("hospital_admissions").select(sel).eq("hospital_id", hospitalId).order("admitted_at", { ascending: false }).limit(500);
			if (!res.error) {
				data = res.data;
				break;
			}
			const msg = String(res.error?.message || "").toLowerCase();
			if (!msg.includes("column") && !msg.includes("does not exist") && !msg.includes("could not find")) break;
		}
		setRows((data ?? []).map((r) => ({
			...r,
			patient: r.patient || null
		})));
		try {
			const awRes = await supabase.from("hospital_encounters").select("id, diagnosis, diagnosis_code, chief_complaint, stage, hospital_patient_id, patient:hospital_patients(mrn, full_name, phone, date_of_birth, payer_type, hmo_name, nhis_id)").eq("hospital_id", hospitalId).eq("status", "open").in("stage", [
				"admission",
				"admitted",
				"observation"
			]).order("created_at", { ascending: true }).limit(200);
			if (!awRes.error) {
				const admittedEncIds = new Set((data ?? []).filter((r) => r.status === "admitted" || r.status === "observation").map((r) => r.encounter_id));
				setAwaiting((awRes.data || []).filter((e) => !admittedEncIds.has(e.id)));
			} else {
				const aw2 = await supabase.from("hospital_encounters").select("id, diagnosis, diagnosis_code, chief_complaint, stage, hospital_patient_id, patient:hospital_patients(mrn, full_name)").eq("hospital_id", hospitalId).eq("stage", "admission").limit(200);
				if (!aw2.error) setAwaiting(aw2.data || []);
				else setAwaiting([]);
			}
		} catch {
			setAwaiting([]);
		}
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
		setLoading(false);
	}, [hospitalId]);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	(0, import_react.useEffect)(() => {
		if (!hospitalId) return;
		const ch = supabase.channel(`adm-live-${hospitalId}`).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "hospital_admissions",
			filter: `hospital_id=eq.${hospitalId}`
		}, () => void load()).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "hospital_encounters",
			filter: `hospital_id=eq.${hospitalId}`
		}, () => void load()).subscribe();
		return () => {
			supabase.removeChannel(ch);
		};
	}, [hospitalId, load]);
	const active = rows.filter((r) => r.status === "admitted" || r.status === "observation");
	const discharged = rows.filter((r) => r.status === "discharged");
	const today = /* @__PURE__ */ new Date();
	today.setHours(0, 0, 0, 0);
	const admittedToday = rows.filter((r) => new Date(r.admitted_at) >= today).length;
	const dischargedToday = discharged.filter((r) => r.discharged_at && new Date(r.discharged_at) >= today).length;
	const avgStay = discharged.length ? (discharged.reduce((s, r) => s + days(r.admitted_at, r.discharged_at), 0) / discharged.length).toFixed(1) : "0";
	const totalBeds = WARDS.reduce((s, w) => s + w.capacity, 0);
	const occupiedBeds = active.length;
	const occupancyPct = totalBeds ? Math.round(occupiedBeds / totalBeds * 100) : 0;
	const wards = (0, import_react.useMemo)(() => {
		return WARDS.map((w) => {
			const list = active.filter((r) => wardOf(r) === w.name);
			const free = Math.max(0, w.capacity - list.length);
			return {
				...w,
				occupied: list.length,
				free,
				pct: w.capacity ? Math.round(list.length / w.capacity * 100) : 0,
				patients: list
			};
		});
	}, [active]);
	(0, import_react.useMemo)(() => {
		const s = /* @__PURE__ */ new Set();
		for (const r of active) s.add(`${wardOf(r)}||${bedKey(r.bed_number)}`);
		return s;
	}, [active]);
	const isBedOccupied = (ward, bed, excludeId) => {
		const b = bedKey(bed);
		if (!b) return false;
		for (const r of active) {
			if (excludeId && r.id === excludeId) continue;
			if (wardOf(r) === ward && bedKey(r.bed_number) === b) return true;
		}
		return false;
	};
	const filter = (list) => {
		const s = q.trim().toLowerCase();
		let out = list;
		if (wardFilter !== "All") out = out.filter((r) => wardOf(r) === wardFilter);
		if (!s) return out;
		return out.filter((r) => `${r.patient?.full_name} ${r.patient?.mrn} ${wardOf(r)} ${r.bed_number} ${reasonOf(r)} ${r.diagnosis} ${r.encounter?.diagnosis}`.toLowerCase().includes(s));
	};
	async function searchPatients(term) {
		if (!hospitalId) return;
		setAdmitSearching(true);
		const { data } = await supabase.from("hospital_patients").select("id, mrn, full_name, phone, date_of_birth, payer_type, hmo_name, nhis_id").eq("hospital_id", hospitalId).or(`full_name.ilike.%${term}%,mrn.ilike.%${term}%,phone.ilike.%${term}%`).order("full_name", { ascending: true }).limit(20);
		setAdmitResults(data || []);
		setAdmitSearching(false);
	}
	function openAdmitForAwaiting(a) {
		setAdmitPatient({
			id: a.hospital_patient_id,
			mrn: a.patient?.mrn,
			full_name: a.patient?.full_name,
			phone: a.patient?.phone,
			date_of_birth: a.patient?.date_of_birth,
			payer_type: a.patient?.payer_type,
			hmo_name: a.patient?.hmo_name,
			nhis_id: a.patient?.nhis_id
		});
		setAdmitEncounterId(a.id);
		setAdmitForm((f) => ({
			...f,
			admission_reason: a.diagnosis || a.chief_complaint || "",
			diagnosis: a.diagnosis || "",
			bed_number: ""
		}));
		setAdmitOpen(true);
	}
	function openAdmitNew() {
		setAdmitPatient(null);
		setAdmitEncounterId(null);
		setAdmitSearch("");
		setAdmitResults([]);
		setAdmitForm({
			ward_name: "General Ward",
			bed_number: "",
			admission_reason: "",
			diagnosis: "",
			attending_doctor: "",
			expected_days: "3",
			notes: ""
		});
		setAdmitOpen(true);
	}
	async function submitAdmit() {
		if (!hospitalId) return;
		if (!admitPatient?.id) {
			toast.error("Select a patient first — search by name / MRN / phone");
			return;
		}
		if (!admitForm.ward_name) {
			toast.error("Select a ward");
			return;
		}
		if (!admitForm.bed_number) {
			toast.error("Select a bed");
			return;
		}
		if (isBedOccupied(admitForm.ward_name, admitForm.bed_number)) {
			toast.error(`Bed ${admitForm.bed_number} in ${admitForm.ward_name} is already occupied. Pick a free bed.`);
			return;
		}
		if (!admitForm.admission_reason.trim() && !admitForm.diagnosis.trim()) {
			toast.error("Enter admission reason / diagnosis");
			return;
		}
		if (!admitForm.attending_doctor.trim()) {
			toast.error("Enter attending doctor");
			return;
		}
		setAdmitBusy(true);
		try {
			const reason = admitForm.admission_reason.trim() || admitForm.diagnosis.trim();
			const expected = admitForm.expected_days ? new Date(Date.now() + Number(admitForm.expected_days) * 864e5).toISOString() : null;
			const attempts = [
				{
					hospital_id: hospitalId,
					hospital_patient_id: admitPatient.id,
					encounter_id: admitEncounterId,
					ward_name: admitForm.ward_name,
					ward_type: admitForm.ward_name,
					admission_type: admitForm.ward_name,
					bed_number: admitForm.bed_number,
					admission_reason: reason,
					reason,
					diagnosis: admitForm.diagnosis.trim() || reason,
					attending_doctor: admitForm.attending_doctor.trim(),
					status: "admitted",
					admitted_at: (/* @__PURE__ */ new Date()).toISOString(),
					notes: admitForm.notes.trim() || null,
					expected_discharge: expected,
					payer_type: admitPatient.payer_type || null
				},
				{
					hospital_id: hospitalId,
					patient_id: admitPatient.id,
					encounter_id: admitEncounterId,
					ward_name: admitForm.ward_name,
					bed_number: admitForm.bed_number,
					admission_reason: reason,
					attending_doctor: admitForm.attending_doctor.trim(),
					status: "admitted",
					admitted_at: (/* @__PURE__ */ new Date()).toISOString()
				},
				{
					hospital_id: hospitalId,
					hospital_patient_id: admitPatient.id,
					ward_name: admitForm.ward_name,
					bed_number: admitForm.bed_number,
					admission_reason: reason,
					attending_doctor: admitForm.attending_doctor.trim(),
					status: "admitted",
					admitted_at: (/* @__PURE__ */ new Date()).toISOString()
				},
				{
					hospital_id: hospitalId,
					patient_id: admitPatient.id,
					ward_name: admitForm.ward_name,
					bed_number: admitForm.bed_number,
					admission_reason: reason,
					attending_doctor: admitForm.attending_doctor.trim(),
					status: "admitted",
					admitted_at: (/* @__PURE__ */ new Date()).toISOString()
				}
			];
			let ok = false;
			let lastErr = null;
			for (const payload of attempts) {
				const res = await supabase.from("hospital_admissions").insert(payload).select("id").single();
				if (!res.error) {
					ok = true;
					break;
				}
				lastErr = res.error;
				const msg = String(res.error?.message || "").toLowerCase();
				if (!msg.includes("column") && !msg.includes("does not exist") && !msg.includes("could not find") && !msg.includes("violates")) break;
			}
			if (!ok) throw new Error(lastErr?.message || "Could not admit patient");
			if (admitEncounterId) await supabase.from("hospital_encounters").update({
				stage: "admitted",
				status: "open"
			}).eq("id", admitEncounterId).eq("hospital_id", hospitalId);
			toast.success(`✓ ${admitPatient.full_name} admitted to ${admitForm.ward_name} — Bed ${admitForm.bed_number}`);
			setAdmitOpen(false);
			setAdmitPatient(null);
			setAdmitEncounterId(null);
			await load();
		} catch (e) {
			toast.error(e.message);
		} finally {
			setAdmitBusy(false);
		}
	}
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
		const payload = {
			status,
			discharged_at: status === "discharged" ? (/* @__PURE__ */ new Date()).toISOString() : null
		};
		const { error } = await supabase.from("hospital_admissions").update(payload).eq("id", id);
		if (error) return toast.error(error.message);
		const row = rows.find((r) => r.id === id);
		if (row?.encounter_id && status === "admitted") await supabase.from("hospital_encounters").update({
			stage: "admitted",
			status: "open"
		}).eq("id", row.encounter_id);
		toast.success(status === "discharged" ? "Patient discharged — bed is now free" : "Status updated");
		load();
	}
	async function submitTransfer() {
		if (!transferRow) return;
		if (!transferForm.ward_name || !transferForm.bed_number) {
			toast.error("Select new ward and bed");
			return;
		}
		if (isBedOccupied(transferForm.ward_name, transferForm.bed_number, transferRow.id)) {
			toast.error(`Bed ${transferForm.bed_number} in ${transferForm.ward_name} is occupied`);
			return;
		}
		setTransferBusy(true);
		const { error } = await supabase.from("hospital_admissions").update({
			ward_name: transferForm.ward_name,
			ward_type: transferForm.ward_name,
			bed_number: transferForm.bed_number,
			notes: transferForm.reason ? `Transferred: ${transferForm.reason}` : transferRow.notes
		}).eq("id", transferRow.id);
		setTransferBusy(false);
		if (error) {
			toast.error(error.message);
			return;
		}
		toast.success(`✓ Transferred to ${transferForm.ward_name} — Bed ${transferForm.bed_number}`);
		setTransferRow(null);
		await load();
	}
	async function submitDischarge() {
		if (!dischargeRow) return;
		if (!dischargeForm.summary.trim()) {
			toast.error("Enter discharge summary");
			return;
		}
		setDischargeBusy(true);
		const payloads = [{
			status: "discharged",
			discharged_at: (/* @__PURE__ */ new Date()).toISOString(),
			discharge_notes: `Outcome: ${dischargeForm.outcome}. Summary: ${dischargeForm.summary}. Follow-up: ${dischargeForm.follow_up}`
		}, {
			status: "discharged",
			discharged_at: (/* @__PURE__ */ new Date()).toISOString()
		}];
		let done = false;
		let lastErr = null;
		for (const p of payloads) {
			const res = await supabase.from("hospital_admissions").update(p).eq("id", dischargeRow.id);
			if (!res.error) {
				done = true;
				break;
			}
			lastErr = res.error;
			const msg = String(res.error?.message || "").toLowerCase();
			if (!msg.includes("column") && !msg.includes("does not exist")) break;
		}
		if (!done) {
			setDischargeBusy(false);
			toast.error(lastErr?.message || "Could not discharge");
			return;
		}
		if (dischargeRow.encounter_id) await supabase.from("hospital_encounters").update({
			stage: "billing",
			status: "open"
		}).eq("id", dischargeRow.encounter_id);
		setDischargeBusy(false);
		toast.success(`✓ ${dischargeRow.patient?.full_name || "Patient"} discharged — Bed ${dischargeRow.bed_number} free. Sent to Billing for final bill.`);
		setDischargeRow(null);
		await load();
	}
	const stats = [
		{
			label: "Currently admitted",
			value: active.filter((r) => r.status === "admitted").length,
			icon: BedDouble,
			color: BLUE,
			bg: "bg-blue-50",
			sub: `${occupiedBeds} of ${totalBeds} beds used`
		},
		{
			label: "Under observation",
			value: active.filter((r) => r.status === "observation").length,
			icon: Eye,
			color: "#F59E0B",
			bg: "bg-amber-50",
			sub: "Observation — not yet admitted"
		},
		{
			label: "Awaiting admission",
			value: awaiting.length,
			icon: Clock,
			color: "#7C3AED",
			bg: "bg-violet-50",
			sub: "Doctor sent to Admit to Ward"
		},
		{
			label: "Admitted today",
			value: admittedToday,
			icon: Users,
			color: TEAL,
			bg: "bg-teal-50",
			sub: "New admissions today"
		},
		{
			label: "Discharged today",
			value: dischargedToday,
			icon: LogOut,
			color: "#059669",
			bg: "bg-emerald-50",
			sub: "Beds freed today"
		},
		{
			label: "Average stay (days)",
			value: avgStay,
			icon: Clock,
			color: "#DB2777",
			bg: "bg-pink-50",
			sub: `${discharged.length} discharges total`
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
		className: "p-6 text-sm text-muted-foreground text-center",
		children: "No patients here."
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
		className: "divide-y",
		children: items.map((r) => {
			const diag = r.diagnosis || r.encounter?.diagnosis || reasonOf(r);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "flex flex-wrap items-start justify-between gap-3 p-4 hover:bg-blue-50/50",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-3 min-w-0 flex-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-11 h-11 shrink-0 rounded-full flex items-center justify-center text-white font-black",
						style: { background: r.status === "admitted" ? BLUE : r.status === "observation" ? "#F59E0B" : "#059669" },
						children: initials(r.patient?.full_name)
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0 flex-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setDetailRow(r),
										className: "font-black hover:underline cursor-pointer",
										children: r.patient?.full_name ?? "Patient"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-xs text-muted-foreground",
										children: ["MRN: ", r.patient?.mrn || "—"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdmissionStatusBadge, { status: r.status }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-xs font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800",
										children: [
											payerOf(r),
											r.patient?.nhis_id ? ` • ${r.patient.nhis_id}` : "",
											r.patient?.hmo_name ? ` • ${r.patient.hmo_name}` : ""
										]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-muted-foreground mt-0.5 flex flex-wrap gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, { className: "h-3 w-3" }), r.patient?.phone || "No phone"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Age: ", calcAge(r.patient?.date_of_birth)] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
										"• ",
										wardOf(r),
										" • Bed ",
										r.bed_number
									] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["• Dr. ", doctorOf(r)] })
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm mt-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-black flex items-center gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stethoscope, { className: "h-3 w-3 text-primary" }), "Diagnosis:"]
									}),
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-medium",
										children: diag || "—"
									}),
									r.encounter?.diagnosis_code ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "ml-2 text-xs bg-blue-600 text-white px-2 py-0.5 rounded-full font-bold",
										children: r.encounter.diagnosis_code
									}) : null
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-muted-foreground mt-0.5",
								children: [
									"Admitted ",
									fmtDate(r.admitted_at),
									" ",
									fmtTime(r.admitted_at),
									" • ",
									r.discharged_at ? `Stayed ${days(r.admitted_at, r.discharged_at)} day(s) • Discharged ${fmtDate(r.discharged_at)}` : `Day ${days(r.admitted_at) + 1} on ward`,
									r.discharge_notes ? ` • ${r.discharge_notes}` : ""
								]
							})
						]
					})]
				}), showActions ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-1 shrink-0",
					children: [
						r.status === "observation" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "outline",
							className: "rounded-full",
							onClick: () => void setStatus(r.id, "admitted"),
							children: "Admit"
						}) : null,
						r.encounter_id ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							className: "rounded-full text-white cursor-pointer",
							style: { background: BLUE },
							onClick: () => void continueCare(r.encounter_id),
							children: "Prescribe / Labs"
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "outline",
							className: "rounded-full cursor-pointer",
							onClick: () => {
								setTransferRow(r);
								setTransferForm({
									ward_name: wardOf(r),
									bed_number: "",
									reason: ""
								});
							},
							children: "Transfer"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "outline",
							className: "rounded-full cursor-pointer",
							onClick: () => setDetailRow(r),
							children: "View"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "outline",
							className: "rounded-full cursor-pointer border-emerald-600 text-emerald-700",
							onClick: () => {
								setDischargeRow(r);
								setDischargeForm({
									outcome: "Recovered",
									summary: "",
									follow_up: ""
								});
							},
							children: "Discharge"
						})
					]
				}) : null]
			}, r.id);
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(HospitalPortalShell, {
		module: "private_emr",
		ctx,
		title: "Admissions & wards",
		description: "Admit to ward, manage beds, transfer and discharge — all in one place.",
		allowed: [
			"doctor",
			"nurse",
			"hospital_staff",
			"hospital_admin"
		],
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl p-5 text-white shadow-lg flex flex-wrap justify-between gap-3 items-center",
						style: { background: `linear-gradient(135deg, ${BLUE} 0%, #003A8C 55%, ${TEAL} 100%)` },
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-xl font-black",
								children: "🏥 Admissions & Wards"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm text-blue-100 mt-0.5",
								children: [
									"Admit to Ward • Beds • Transfers • Discharges — ",
									occupiedBeds,
									" patients on wards now • ",
									occupancyPct,
									"% occupancy"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-blue-200 mt-1",
								children: "Doctor → Admit to Ward → This page → Pick free bed → Admit → Ward care → Discharge → Billing"
							})
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2 flex-wrap",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								onClick: openAdmitNew,
								className: "rounded-full bg-white text-black font-black px-5 py-3 hover:bg-blue-50 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4 mr-1" }), "+ ADMIT NEW PATIENT"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								onClick: () => void load(),
								className: "rounded-full bg-white/20 text-white font-black px-4 py-3 cursor-pointer",
								children: "↻ Refresh"
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-2 gap-3 lg:grid-cols-6",
						children: stats.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
							className: "rounded-2xl border-2 hover:shadow-md transition overflow-hidden",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
								className: `p-4 ${s.bg}`,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between text-xs font-bold text-muted-foreground",
										children: [s.label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(s.icon, {
											className: "h-5 w-5",
											style: { color: s.color }
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mt-1 text-3xl font-black tabular-nums",
										style: { color: s.color },
										children: s.value
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground mt-0.5",
										children: s.sub
									})
								]
							})
						}, s.label))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-4 lg:grid-cols-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
								className: "rounded-2xl border-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
									className: "pb-2",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
										className: "text-base flex items-center gap-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Building2, {
												className: "h-5 w-5",
												style: { color: BLUE }
											}),
											"Ward Occupancy — ",
											occupiedBeds,
											" / ",
											totalBeds,
											" beds • ",
											occupancyPct,
											"%"
										]
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
									className: "space-y-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "h-3 bg-gray-100 rounded-full overflow-hidden",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "h-full rounded-full transition-all",
												style: {
													width: `${occupancyPct}%`,
													background: occupancyPct > 85 ? "#DC2626" : occupancyPct > 65 ? "#F59E0B" : TEAL
												}
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "grid grid-cols-2 gap-2 mt-1",
											children: wards.map((w) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => setWardFilter(w.name),
												className: `text-left rounded-xl border-2 p-3 cursor-pointer hover:shadow ${wardFilter === w.name ? "border-blue-600 bg-blue-50" : "bg-white"}`,
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex justify-between text-xs font-black",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
															w.icon,
															" ",
															w.name
														] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															style: { color: w.color },
															children: [
																w.occupied,
																"/",
																w.capacity
															]
														})]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "h-2 bg-gray-100 rounded-full overflow-hidden mt-2",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
															className: "h-full rounded-full",
															style: {
																width: `${w.pct}%`,
																background: w.color
															}
														})
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "text-xs text-muted-foreground mt-1",
														children: [
															w.free,
															" free • ",
															w.pct,
															"% full • Click to filter"
														]
													})
												]
											}, w.name))
										}),
										wardFilter !== "All" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "sm",
											variant: "outline",
											className: "rounded-full w-full mt-1",
											onClick: () => setWardFilter("All"),
											children: "Clear ward filter — Show All"
										}) : null
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
								className: "rounded-2xl border-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
									className: "pb-2",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
										className: "text-base flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Activity, {
											className: "h-5 w-5",
											style: { color: TEAL }
										}), "Hospital workflow right now"]
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
									className: "space-y-2",
									children: [flow.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between text-sm",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: f.label }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-bold tabular-nums",
											children: f.value
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mt-1 h-2 overflow-hidden rounded-full bg-secondary",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "h-full rounded-full bg-primary",
											style: { width: `${f.value / maxFlow * 100}%` }
										})
									})] }, f.label)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "sm",
										className: "w-full rounded-full text-white mt-2 cursor-pointer",
										style: { background: BLUE },
										onClick: () => navigate({ to: "/hospital-doctor" }),
										children: "Go to Doctor Workstation →"
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
								className: "rounded-2xl border-2 border-violet-300 bg-violet-50/50",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
									className: "pb-2",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
										className: "text-base flex items-center gap-2",
										children: [
											"⏳ Awaiting Admission — From Doctor (",
											awaiting.length,
											")"
										]
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
									className: "space-y-2 max-h-[420px] overflow-y-auto",
									children: [awaiting.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-sm text-muted-foreground bg-white rounded-xl p-3",
										children: [
											"✓ No one waiting. When Doctor clicks ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Admit to Ward" }),
											", the patient appears here."
										]
									}) : null, awaiting.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "bg-white rounded-xl border-2 p-3",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex justify-between gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "font-black",
													children: a.patient?.full_name || "Patient"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-xs text-muted-foreground",
													children: [
														"MRN: ",
														a.patient?.mrn || "—",
														" • ",
														a.patient?.phone || "No phone"
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-xs mt-1",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Diagnosis:" }),
														" ",
														a.diagnosis || a.chief_complaint || "—",
														a.diagnosis_code ? ` (${a.diagnosis_code})` : ""
													]
												})
											] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												size: "sm",
												className: "rounded-full text-white shrink-0 cursor-pointer",
												style: { background: BLUE },
												onClick: () => openAdmitForAwaiting(a),
												children: "Admit →"
											})]
										})
									}, a.id))]
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
						className: "rounded-2xl border-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
							className: "flex flex-row flex-wrap items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
								className: "text-base",
								children: ["Inpatients ", wardFilter !== "All" ? `• ${wardFilter}` : ""]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-2 flex-wrap",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										className: "max-w-xs rounded-full pl-9",
										placeholder: "Search name, MRN, ward, bed, diagnosis",
										value: q,
										onChange: (e) => setQ(e.target.value)
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									onClick: openAdmitNew,
									className: "rounded-full text-white font-black cursor-pointer",
									style: { background: BLUE },
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4 mr-1" }), "Admit Patient"]
								})]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
							className: "p-0",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tabs, {
								defaultValue: "active",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsList, {
										className: "mx-4",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
												value: "active",
												children: [
													"On the ward (",
													filter(active).length,
													")"
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
												value: "awaiting",
												children: [
													"Awaiting (",
													awaiting.length,
													")"
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
												value: "discharged",
												children: [
													"Discharged (",
													filter(discharged).length,
													")"
												]
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
										value: "active",
										children: loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "p-6 text-sm text-muted-foreground text-center",
											children: "Loading admissions..."
										}) : list(filter(active), true)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
										value: "awaiting",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "p-4 space-y-2",
											children: awaiting.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-sm text-muted-foreground text-center py-6",
												children: "No patients awaiting admission."
											}) : awaiting.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex flex-wrap justify-between gap-2 border rounded-xl p-3 bg-violet-50",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "font-bold",
													children: [
														a.patient?.full_name,
														" ",
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "text-xs text-muted-foreground",
															children: ["• ", a.patient?.mrn]
														})
													]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-xs",
													children: ["Diagnosis: ", a.diagnosis || a.chief_complaint || "—"]
												})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													className: "rounded-full text-white cursor-pointer",
													style: { background: BLUE },
													onClick: () => openAdmitForAwaiting(a),
													children: "Admit to Ward →"
												})]
											}, a.id))
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
										value: "discharged",
										children: list(filter(discharged), false)
									})
								]
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-muted-foreground",
						children: [
							"To admit a new patient, click ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "+ ADMIT NEW PATIENT" }),
							" above, or open their record below and click Admit Patient."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PatientChartLookup, { hospitalId })
				]
			}),
			admitOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto",
				onClick: () => !admitBusy && setAdmitOpen(false),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-white rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden my-4",
					onClick: (e) => e.stopPropagation(),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "p-5 text-white",
						style: { background: `linear-gradient(135deg, ${BLUE}, ${TEAL})` },
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-black text-lg",
								children: "🏥 Admit Patient to Ward"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-blue-100",
								children: "Pick patient → Pick ward → Pick FREE bed → Admit. Bed is blocked if occupied."
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => !admitBusy && setAdmitOpen(false),
								className: "bg-white text-black rounded-lg px-3 py-1 font-black h-fit",
								children: "✕"
							})]
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-5 space-y-4 max-h-[75vh] overflow-y-auto",
						children: [
							!admitPatient ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-black uppercase",
									children: "1. Search patient by name / MRN / phone *"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									value: admitSearch,
									onChange: (e) => {
										setAdmitSearch(e.target.value);
										if (e.target.value.trim().length >= 2) searchPatients(e.target.value.trim());
									},
									placeholder: "Type at least 2 letters — e.g. John, MRN...",
									className: "mt-1 rounded-xl"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1 mt-2 max-h-[180px] overflow-y-auto",
									children: [
										admitSearching ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-muted-foreground",
											children: "Searching..."
										}) : null,
										admitResults.map((pt) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => {
												setAdmitPatient(pt);
												setAdmitResults([]);
											},
											className: "w-full text-left border rounded-xl p-3 hover:bg-blue-50 cursor-pointer flex justify-between gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: pt.full_name }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-xs text-muted-foreground",
													children: [
														"MRN: ",
														pt.mrn,
														" • ",
														pt.phone || "No phone",
														" • ",
														pt.payer_type || ""
													]
												})
											] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "h-4 w-4 mt-1" })]
										}, pt.id)),
										admitSearch.trim().length >= 2 && !admitSearching && admitResults.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-muted-foreground bg-amber-50 border rounded-xl p-2",
											children: "No patient found. Check spelling or register patient at Reception first."
										}) : null
									]
								})
							] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl bg-blue-50 border-2 border-blue-200 p-3 flex justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-black",
										children: admitPatient.full_name
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-muted-foreground",
										children: [
											"MRN: ",
											admitPatient.mrn,
											" • Phone: ",
											admitPatient.phone || "—",
											" • Age: ",
											calcAge(admitPatient.date_of_birth),
											" • ",
											admitPatient.payer_type || "",
											admitPatient.nhis_id ? ` • NHIS: ${admitPatient.nhis_id}` : "",
											admitPatient.hmo_name ? ` • ${admitPatient.hmo_name}` : ""
										]
									}),
									admitEncounterId ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs font-bold text-blue-700 mt-0.5",
										children: [
											"From Doctor — Awaiting Admission (Encounter ",
											admitEncounterId.slice(0, 8),
											")"
										]
									}) : null
								] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => setAdmitPatient(null),
									className: "text-xs font-bold underline shrink-0",
									children: "Change patient"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid md:grid-cols-2 gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-black uppercase",
									children: "2. Ward *"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									value: admitForm.ward_name,
									onChange: (e) => setAdmitForm((f) => ({
										...f,
										ward_name: e.target.value,
										bed_number: ""
									})),
									className: "w-full mt-1 rounded-xl border-2 p-3 font-bold bg-white",
									children: WARDS.map((w) => {
										const occ = wards.find((x) => x.name === w.name)?.occupied ?? 0;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
											value: w.name,
											children: [
												w.icon,
												" ",
												w.name,
												" — ",
												occ,
												"/",
												w.capacity,
												" used, ",
												w.capacity - occ,
												" free"
											]
										}, w.name);
									})
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-black uppercase",
									children: "3. Bed — FREE beds only *"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: admitForm.bed_number,
									onChange: (e) => setAdmitForm((f) => ({
										...f,
										bed_number: e.target.value
									})),
									className: "w-full mt-1 rounded-xl border-2 p-3 font-bold bg-white",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "",
										children: "— Select free bed —"
									}), bedList(WARDS.find((w) => w.name === admitForm.ward_name)?.capacity || 20).map((b) => {
										const occ = isBedOccupied(admitForm.ward_name, b);
										return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: b,
											disabled: occ,
											children: occ ? `Bed ${b} — OCCUPIED ❌` : `Bed ${b} — FREE ✓`
										}, b);
									})]
								})] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-xs font-black uppercase",
								children: "Admission reason / Diagnosis *"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								value: admitForm.admission_reason,
								onChange: (e) => setAdmitForm((f) => ({
									...f,
									admission_reason: e.target.value
								})),
								placeholder: "e.g. Severe malaria, Pneumonia, Post-op observation",
								className: "mt-1 rounded-xl"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid md:grid-cols-2 gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-black uppercase",
									children: "Diagnosis (if different)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									value: admitForm.diagnosis,
									onChange: (e) => setAdmitForm((f) => ({
										...f,
										diagnosis: e.target.value
									})),
									placeholder: "Diagnosis code / full diagnosis",
									className: "mt-1 rounded-xl"
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-black uppercase",
									children: "Attending doctor *"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									value: admitForm.attending_doctor,
									onChange: (e) => setAdmitForm((f) => ({
										...f,
										attending_doctor: e.target.value
									})),
									placeholder: "Dr. Name",
									className: "mt-1 rounded-xl"
								})] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid md:grid-cols-2 gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-black uppercase",
									children: "Expected stay (days)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									type: "number",
									min: 1,
									value: admitForm.expected_days,
									onChange: (e) => setAdmitForm((f) => ({
										...f,
										expected_days: e.target.value
									})),
									className: "mt-1 rounded-xl"
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-black uppercase",
									children: "Notes (optional)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									value: admitForm.notes,
									onChange: (e) => setAdmitForm((f) => ({
										...f,
										notes: e.target.value
									})),
									placeholder: "Allergies, special care...",
									className: "mt-1 rounded-xl"
								})] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "outline",
									className: "flex-1 rounded-full font-black",
									disabled: admitBusy,
									onClick: () => setAdmitOpen(false),
									children: "Cancel"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									disabled: admitBusy || !admitPatient,
									onClick: () => void submitAdmit(),
									className: "flex-[2] rounded-full font-black text-white py-3 cursor-pointer disabled:opacity-50",
									style: { background: BLUE },
									children: admitBusy ? "ADMITTING..." : `✓ CONFIRM ADMIT — ${admitForm.ward_name} Bed ${admitForm.bed_number || "?"}`
								})]
							})
						]
					})]
				})
			}) : null,
			transferRow ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4",
				onClick: () => !transferBusy && setTransferRow(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl",
					onClick: (e) => e.stopPropagation(),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
								className: "font-black text-lg flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRightLeft, {
									className: "h-5 w-5",
									style: { color: BLUE }
								}), "Transfer Patient"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setTransferRow(null),
								className: "font-black",
								children: "✕"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-muted-foreground mt-1",
							children: [
								transferRow.patient?.full_name,
								" • Now: ",
								wardOf(transferRow),
								" Bed ",
								transferRow.bed_number
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3 mt-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-black uppercase",
									children: "New ward"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									value: transferForm.ward_name,
									onChange: (e) => setTransferForm((f) => ({
										...f,
										ward_name: e.target.value,
										bed_number: ""
									})),
									className: "w-full mt-1 rounded-xl border-2 p-3 bg-white font-bold",
									children: WARDS.map((w) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: w.name,
										children: w.name
									}, w.name))
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-black uppercase",
									children: "New bed — FREE only"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: transferForm.bed_number,
									onChange: (e) => setTransferForm((f) => ({
										...f,
										bed_number: e.target.value
									})),
									className: "w-full mt-1 rounded-xl border-2 p-3 bg-white font-bold",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "",
										children: "— Select —"
									}), bedList(WARDS.find((w) => w.name === transferForm.ward_name)?.capacity || 20).map((b) => {
										const occ = isBedOccupied(transferForm.ward_name, b, transferRow.id);
										return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: b,
											disabled: occ,
											children: occ ? `Bed ${b} — OCCUPIED` : `Bed ${b} — FREE`
										}, b);
									})]
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-black uppercase",
									children: "Reason for transfer"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									value: transferForm.reason,
									onChange: (e) => setTransferForm((f) => ({
										...f,
										reason: e.target.value
									})),
									placeholder: "e.g. Needs closer monitoring",
									className: "mt-1 rounded-xl"
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										variant: "outline",
										className: "flex-1 rounded-full",
										onClick: () => setTransferRow(null),
										children: "Cancel"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										disabled: transferBusy,
										onClick: () => void submitTransfer(),
										className: "flex-1 rounded-full text-white font-black cursor-pointer",
										style: { background: BLUE },
										children: transferBusy ? "MOVING..." : "Confirm Transfer →"
									})]
								})
							]
						})
					]
				})
			}) : null,
			dischargeRow ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4",
				onClick: () => !dischargeBusy && setDischargeRow(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl",
					onClick: (e) => e.stopPropagation(),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
								className: "font-black text-lg flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, { className: "h-5 w-5 text-emerald-600" }), "Discharge Patient"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setDischargeRow(null),
								className: "font-black",
								children: "✕"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm mt-1",
							children: [
								dischargeRow.patient?.full_name,
								" • ",
								wardOf(dischargeRow),
								" Bed ",
								dischargeRow.bed_number,
								" • Stayed ",
								days(dischargeRow.admitted_at) + 1,
								" day(s)"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3 mt-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-black uppercase",
									children: "Outcome"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: dischargeForm.outcome,
									onChange: (e) => setDischargeForm((f) => ({
										...f,
										outcome: e.target.value
									})),
									className: "w-full mt-1 rounded-xl border-2 p-3 bg-white font-bold",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Recovered" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Improved — Discharge on medication" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Referred to another facility" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Discharged against medical advice" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Deceased" })
									]
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-black uppercase",
									children: "Discharge summary *"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
									value: dischargeForm.summary,
									onChange: (e) => setDischargeForm((f) => ({
										...f,
										summary: e.target.value
									})),
									placeholder: "Condition on discharge, drugs given, home care...",
									className: "w-full mt-1 rounded-xl border-2 p-3 text-sm min-h-[90px]"
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-black uppercase",
									children: "Follow-up"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									value: dischargeForm.follow_up,
									onChange: (e) => setDischargeForm((f) => ({
										...f,
										follow_up: e.target.value
									})),
									placeholder: "e.g. Review in 7 days at OPD",
									className: "mt-1 rounded-xl"
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										variant: "outline",
										className: "flex-1 rounded-full",
										onClick: () => setDischargeRow(null),
										children: "Cancel"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										disabled: dischargeBusy,
										onClick: () => void submitDischarge(),
										className: "flex-1 rounded-full bg-emerald-600 text-white font-black cursor-pointer",
										children: dischargeBusy ? "DISCHARGING..." : "✓ Confirm Discharge — Free Bed"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground",
									children: "Discharge frees the bed immediately and sends patient to Billing for final bill."
								})
							]
						})
					]
				})
			}) : null,
			detailRow ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4",
				onClick: () => setDetailRow(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-white rounded-2xl max-w-lg w-full p-5 shadow-2xl max-h-[90vh] overflow-y-auto",
					onClick: (e) => e.stopPropagation(),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
							className: "font-black text-lg flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, {
								className: "h-5 w-5",
								style: { color: BLUE }
							}), "Admission Detail"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setDetailRow(null),
							className: "font-black",
							children: "✕"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 space-y-2 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-3 items-center",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-12 h-12 rounded-full flex items-center justify-center text-white font-black",
									style: { background: BLUE },
									children: initials(detailRow.patient?.full_name)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-black text-base",
									children: detailRow.patient?.full_name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-muted-foreground",
									children: [
										"MRN: ",
										detailRow.patient?.mrn,
										" • Phone: ",
										detailRow.patient?.phone || "—",
										" • Age: ",
										calcAge(detailRow.patient?.date_of_birth),
										" • ",
										payerOf(detailRow)
									]
								})] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl bg-blue-50 border p-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Diagnosis:" }),
									" ",
									detailRow.diagnosis || detailRow.encounter?.diagnosis || reasonOf(detailRow) || "—"
								] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-muted-foreground mt-0.5",
									children: [
										"Complaint: ",
										detailRow.encounter?.chief_complaint || "—",
										" • Code: ",
										detailRow.encounter?.diagnosis_code || "—"
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Ward:" }),
								" ",
								wardOf(detailRow),
								" • ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Bed:" }),
								" ",
								detailRow.bed_number,
								" • ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Status:" }),
								" ",
								detailRow.status
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Doctor:" }),
								" ",
								doctorOf(detailRow)
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Admitted:" }),
								" ",
								fmtDate(detailRow.admitted_at),
								" ",
								fmtTime(detailRow.admitted_at),
								" • ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Day:" }),
								" ",
								days(detailRow.admitted_at) + 1
							] }),
							detailRow.discharged_at ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Discharged:" }),
								" ",
								fmtDate(detailRow.discharged_at),
								" ",
								fmtTime(detailRow.discharged_at),
								" • Stayed ",
								days(detailRow.admitted_at, detailRow.discharged_at),
								" day(s)"
							] }) : null,
							detailRow.notes || detailRow.discharge_notes ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Notes:" }),
								" ",
								detailRow.notes || detailRow.discharge_notes
							] }) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex gap-2 pt-2",
								children: detailRow.status !== "discharged" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									className: "rounded-full text-white cursor-pointer",
									style: { background: BLUE },
									onClick: () => {
										if (detailRow.encounter_id) continueCare(detailRow.encounter_id);
									},
									children: "Prescribe / Labs"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "outline",
									className: "rounded-full cursor-pointer",
									onClick: () => {
										setDetailRow(null);
										setDischargeRow(detailRow);
										setDischargeForm({
											outcome: "Recovered",
											summary: "",
											follow_up: ""
										});
									},
									children: "Discharge"
								})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									className: "rounded-full bg-emerald-600",
									children: "Discharged"
								})
							})
						]
					})]
				})
			}) : null
		]
	});
}
//#endregion
export { AdmissionsPage as component };
