import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { Fr as Activity, H as ShieldCheck, ar as CalendarDays, ct as Printer, ft as Pill, it as Receipt, mn as FlaskConical, n as X, un as HeartPulse, vn as FileText } from "../_libs/lucide-react.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as CardContent, t as Card } from "./card-C-lmQ_lA.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/patient-profile-premium-CdwA9oie.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function MedicalReportComposer({ patient, hospitalName, doctorName, onClose }) {
	const [f, setF] = (0, import_react.useState)({
		diagnosis: "",
		findings: "",
		treatment: "",
		advice: "",
		followUp: ""
	});
	const [done, setDone] = (0, import_react.useState)(false);
	if (done) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 bg-white z-50 overflow-auto p-6 print:p-0",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-[210mm] mx-auto bg-white p-8 border print:border-0",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-center border-b-4 border-[#0056D2] pb-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-2xl font-black text-[#0056D2]",
						children: hospitalName || "DCORAMED HOSPITAL"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-slate-500",
						children: "Medical Report • Confidential"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-2 gap-2 text-sm mt-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Patient:" }),
							" ",
							patient?.full_name
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Hospital No:" }),
							" ",
							patient?.hospital_number || patient?.id?.slice(0, 8)
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Age / Sex:" }),
							" ",
							patient?.age,
							" / ",
							patient?.sex || patient?.gender
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Date:" }),
							" ",
							(/* @__PURE__ */ new Date()).toLocaleDateString()
						] })
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-5 space-y-4 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "DIAGNOSIS" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "whitespace-pre-wrap",
							children: f.diagnosis
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "CLINICAL FINDINGS" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "whitespace-pre-wrap",
							children: f.findings
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "TREATMENT GIVEN" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "whitespace-pre-wrap",
							children: f.treatment
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "DOCTOR ADVICE" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "whitespace-pre-wrap",
							children: f.advice
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "FOLLOW-UP:" }),
							" ",
							f.followUp
						] })
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-16 flex justify-between text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "border-t pt-1",
						children: ["Doctor: ", doctorName]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-slate-500",
						children: "Signature & Stamp"
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-right",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "border-t pt-1",
							children: "Patient Signature"
						})
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2 mt-8 print:hidden",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						onClick: () => window.print(),
						className: "bg-[#0056D2]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, { className: "h-4 w-4 mr-1" }), " Print Report"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: onClose,
						children: "Close"
					})]
				})
			]
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-white rounded-2xl w-full max-w-2xl p-5 space-y-3 max-h-[90vh] overflow-auto",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "font-black text-lg",
						children: ["Compose Medical Report — ", patient?.full_name]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: onClose,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {})
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					placeholder: "Diagnosis e.g. Malaria, Hypertension",
					value: f.diagnosis,
					onChange: (e) => setF({
						...f,
						diagnosis: e.target.value
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
					placeholder: "Clinical findings / examination",
					value: f.findings,
					onChange: (e) => setF({
						...f,
						findings: e.target.value
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
					placeholder: "Treatment given / prescribed",
					value: f.treatment,
					onChange: (e) => setF({
						...f,
						treatment: e.target.value
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
					placeholder: "Advice to patient",
					value: f.advice,
					onChange: (e) => setF({
						...f,
						advice: e.target.value
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					placeholder: "Follow-up date e.g. 16 Nov 2026",
					value: f.followUp,
					onChange: (e) => setF({
						...f,
						followUp: e.target.value
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					className: "w-full bg-[#0056D2]",
					onClick: () => setDone(true),
					children: "Preview & Print Report"
				})
			]
		})
	});
}
function FitnessCertificate({ patient, hospitalName, doctorName, onClose }) {
	const [f, setF] = (0, import_react.useState)({
		purpose: "Work",
		verdict: "FIT",
		restriction: "",
		validFrom: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
		validTo: "",
		remarks: ""
	});
	const [done, setDone] = (0, import_react.useState)(false);
	if (done) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 bg-white z-50 overflow-auto p-6",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-[210mm] mx-auto border-4 border-double border-[#0056D2] p-8 text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-3xl font-black text-[#0056D2]",
					children: hospitalName || "DCORAMED HOSPITAL"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "tracking-widest text-xs",
					children: "MEDICAL FITNESS CERTIFICATE"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-6 text-left text-sm leading-7",
					children: [
						"This is to certify that ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: patient?.full_name }),
						" (Hospital No: ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: patient?.hospital_number || patient?.id?.slice(0, 8) }),
						", Age: ",
						patient?.age,
						", Sex: ",
						patient?.sex || patient?.gender,
						") was examined on ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: (/* @__PURE__ */ new Date()).toLocaleDateString() }),
						" for ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: f.purpose }),
						" purpose and found to be:"
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-4xl font-black my-6 text-[#0056D2]",
					children: f.verdict === "FIT" ? "✅ MEDICALLY FIT" : f.verdict === "UNFIT" ? "❌ MEDICALLY UNFIT" : "⚠️ FIT WITH RESTRICTION"
				}),
				f.restriction && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Restriction:" }),
						" ",
						f.restriction
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm mt-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Valid:" }),
						" ",
						f.validFrom,
						" to ",
						f.validTo || "—",
						" \xA0•\xA0 ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Remarks:" }),
						" ",
						f.remarks || "None"
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-16 flex justify-between text-sm text-left",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "border-t pt-1",
						children: ["Doctor: ", doctorName]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-slate-500",
						children: "Signature, Stamp & MDCN No"
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "border-t pt-1",
						children: "Hospital Seal"
					}) })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2 justify-center mt-8 print:hidden",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						onClick: () => window.print(),
						className: "bg-[#0056D2]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, { className: "h-4 w-4 mr-1" }), " Print Certificate"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: onClose,
						children: "Close"
					})]
				})
			]
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-white rounded-2xl w-full max-w-lg p-5 space-y-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "font-black text-lg",
						children: ["Fitness Certificate — ", patient?.full_name]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: onClose,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {})
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					className: "text-xs font-bold",
					children: "Purpose"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					className: "w-full h-10 border rounded px-2",
					value: f.purpose,
					onChange: (e) => setF({
						...f,
						purpose: e.target.value
					}),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Work" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "School" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Visa / Travel" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Sports" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Driving" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Admission" })
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					className: "text-xs font-bold",
					children: "Verdict"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					className: "w-full h-10 border rounded px-2",
					value: f.verdict,
					onChange: (e) => setF({
						...f,
						verdict: e.target.value
					}),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "FIT" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "UNFIT" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "FIT WITH RESTRICTION" })
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					placeholder: "Restriction if any e.g. No heavy lifting",
					value: f.restriction,
					onChange: (e) => setF({
						...f,
						restriction: e.target.value
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						type: "date",
						value: f.validFrom,
						onChange: (e) => setF({
							...f,
							validFrom: e.target.value
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						type: "date",
						value: f.validTo,
						onChange: (e) => setF({
							...f,
							validTo: e.target.value
						})
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
					placeholder: "Remarks",
					value: f.remarks,
					onChange: (e) => setF({
						...f,
						remarks: e.target.value
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					className: "w-full bg-blue-600",
					onClick: () => setDone(true),
					children: "Preview & Print Certificate"
				})
			]
		})
	});
}
function isUUID(v) {
	return typeof v === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v.trim());
}
function cleanId(v, fallback = "—") {
	if (!v) return fallback;
	const s = String(v).trim();
	if (isUUID(s)) return fallback;
	return s;
}
function fmtDate(d) {
	try {
		return d ? new Date(d).toLocaleDateString("en-GB", {
			day: "2-digit",
			month: "short",
			year: "numeric"
		}) : "—";
	} catch {
		return String(d || "—");
	}
}
function fmtDT(d) {
	try {
		return d ? new Date(d).toLocaleString("en-GB", {
			day: "2-digit",
			month: "short",
			hour: "2-digit",
			minute: "2-digit"
		}) : "—";
	} catch {
		return String(d || "—");
	}
}
function parseLabReportPremium(result_notes) {
	if (!result_notes) return [];
	const out = [];
	for (const part of String(result_notes).split(/=== TEST:\s*/)) {
		if (!part.trim()) continue;
		const end = part.indexOf(" ===");
		if (end === -1) continue;
		const test = part.slice(0, end).trim();
		const [paramPart, ...rest] = part.slice(end + 4).split(/REMARKS/i);
		const params = paramPart.split("\n").map((l) => l.trim()).filter((l) => l && l.includes(":") && !/PARAMETER/i.test(l)).map((l) => {
			const i = l.indexOf(":");
			return {
				name: l.slice(0, i).trim(),
				value: l.slice(i + 1).trim()
			};
		});
		out.push({
			test,
			params,
			remarks: rest.join("REMARKS").replace(/^[:\s]+/, "").trim()
		});
	}
	return out;
}
function PatientProfilePremium({ patient, hospitalName, doctorName, onClose }) {
	const _raw = patient || {};
	const _pat = _raw.patient || _raw;
	patient = {
		..._pat,
		..._raw,
		full_name: _pat?.full_name || _pat?.name || _raw?.full_name,
		hospital_number: _pat?.mrn || _pat?.hospital_mrn || _pat?.hospital_file_number || _pat?.hospital_number || _pat?.folder || _raw?.mrn || _raw?.hospital_number,
		phone: _pat?.phone || _raw?.phone,
		age: _pat?.age ?? _raw?.age,
		sex: _pat?.sex || _pat?.gender || _raw?.sex,
		blood_group: _pat?.blood_group || _pat?.blood_type || _raw?.blood_group,
		genotype: _pat?.genotype || _raw?.genotype,
		allergies: _pat?.allergies ?? _raw?.allergies,
		medical_history: _pat?.medical_history || _raw?.medical_history,
		vitals: _raw?.vitals ?? _pat?.vitals,
		labs: _raw?.labs || _raw?.labResults || _pat?.labs,
		prescriptions: _raw?.prescriptions || _pat?.prescriptions,
		visits: _raw?.visits || _raw?.encounters || _pat?.visits,
		created_at: _pat?.created_at || _raw?.created_at,
		payer_type: _pat?.payer_type || _raw?.payer_type,
		hmo_name: _pat?.hmo_name || _raw?.hmo_name
	};
	const [tab, setTab] = (0, import_react.useState)("overview");
	const [showReport, setShowReport] = (0, import_react.useState)(false);
	const [showFitness, setShowFitness] = (0, import_react.useState)(false);
	const [visitDate, setVisitDate] = (0, import_react.useState)("");
	const [visitSearch, setVisitSearch] = (0, import_react.useState)("");
	const [selectedVisit, setSelectedVisit] = (0, import_react.useState)(null);
	const tabs = [
		{
			id: "overview",
			label: "Overview",
			icon: Activity
		},
		{
			id: "vitals",
			label: "Vitals & History",
			icon: HeartPulse
		},
		{
			id: "labs",
			label: "Labs & Scans",
			icon: FlaskConical
		},
		{
			id: "rx",
			label: "Prescriptions",
			icon: Pill
		},
		{
			id: "reports",
			label: "Reports",
			icon: FileText
		},
		{
			id: "fitness",
			label: "Fitness",
			icon: ShieldCheck
		},
		{
			id: "billing",
			label: "Billing",
			icon: Receipt
		}
	];
	const allergies = patient?.allergies || "";
	const isAllergic = allergies && !/no known|none/i.test(allergies);
	const vitalsList = Array.isArray(patient?.vitals) ? patient.vitals : patient?.vitals ? [patient.vitals] : [];
	const latestVital = vitalsList[vitalsList.length - 1] || vitalsList[0] || {};
	const labs = Array.isArray(patient?.labs) ? patient.labs : Array.isArray(patient?.results) ? patient.results : [];
	const rxs = Array.isArray(patient?.prescriptions) ? patient.prescriptions : Array.isArray(patient?.drugs) ? patient.drugs : [];
	const visits = Array.isArray(patient?.visits) ? patient.visits : [];
	const name = patient?.full_name || patient?.name || "Patient";
	const hmoNo = cleanId(patient?.hmo_enrollee_id || patient?.enrollee_id || patient?.hmo_number || patient?.hmo_no || patient?.enrollee_no || patient?.nhis_id || patient?.nhis_no || patient?.hmo_id || patient?.policy_number, "—");
	const hmoPlan = patient?.hmo_plan_type || patient?.plan_type || patient?.hmo_plan || patient?.plan || patient?.plan_name || patient?.hmo_plan_name || "—";
	const hmoPrincipal = patient?.hmo_principal_name || patient?.principal_name || patient?.principal || patient?.sponsor_name || "—";
	const payerType = patient?.payer_type || patient?.payer || patient?.payment_type || "—";
	const folder = cleanId(patient?.mrn || patient?.hospital_mrn || patient?.hospital_file_number || patient?.hospital_number || patient?.hospital_no || patient?.folder_no || patient?.folder_number || patient?.file_number || patient?.patient_code || patient?.folder, "—");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-2xl overflow-hidden border shadow-sm bg-white",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-[#0056D2] text-white px-5 py-4 flex flex-wrap justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-4 items-center min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-16 w-16 shrink-0 rounded-full bg-white text-[#0056D2] font-black text-2xl flex items-center justify-center border-4 border-blue-500",
								children: name.slice(0, 1).toUpperCase()
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center gap-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
												className: "text-xl font-black truncate",
												children: name
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
												className: "bg-blue-500 text-[#0056D2]",
												children: "ACTIVE"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
												className: "bg-white/20 text-white",
												children: patient?.payer_type || patient?.payment || "—"
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-blue-100 text-sm truncate",
										children: [
											"Folder / Hosp. No: ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
												className: "text-white",
												children: folder
											}),
											" \xA0•\xA0 ",
											patient?.phone || "—",
											" \xA0•\xA0 ",
											patient?.sex || patient?.gender || "—",
											" • ",
											patient?.age ? `${patient.age} yrs` : "—"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-blue-100 truncate",
										children: [
											"Blood: ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
												className: "text-white",
												children: patient?.blood_group || patient?.blood_type || "—"
											}),
											" \xA0•\xA0 Genotype: ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
												className: "text-white",
												children: patient?.genotype || "—"
											}),
											" \xA0•\xA0 HMO: ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
												className: "text-white",
												children: patient?.hmo_name || patient?.hmo || "—"
											}),
											" \xA0•\xA0 HMO No: ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
												className: "text-white",
												children: hmoNo
											}),
											" \xA0•\xA0 Plan: ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
												className: "text-white",
												children: hmoPlan
											}),
											" \xA0•\xA0 Principal: ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
												className: "text-white",
												children: hmoPrincipal
											}),
											" \xA0•\xA0 Payer: ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
												className: "text-white",
												children: payerType
											}),
											" \xA0•\xA0 Registered: ",
											fmtDate(patient?.created_at)
										]
									})
								]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2 items-start shrink-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								className: "bg-white text-[#0056D2] font-bold",
								onClick: () => window.print(),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, { className: "h-4 w-4 mr-1" }), " Print File"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: "outline",
								className: "text-white border-white/40 bg-transparent",
								onClick: onClose,
								children: "Close"
							})]
						})]
					}),
					isAllergic ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-red-50 border-t border-red-100 px-5 py-2 text-sm font-bold text-red-700",
						children: ["⚠️ ALLERGY ALERT: ", allergies]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-blue-50 px-5 py-2 text-sm text-[#0056D2]",
						children: [
							"✅ No known allergies \xA0•\xA0 Next of Kin: ",
							patient?.next_of_kin || patient?.nok || "—",
							" \xA0•\xA0 NOK Phone: ",
							patient?.nok_phone || "—"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex overflow-x-auto gap-1 px-3 py-2 bg-slate-50 border-t print:hidden",
						children: tabs.map((t) => {
							const Icon = t.icon;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => setTab(t.id),
								className: `flex items-center gap-1.5 whitespace-nowrap px-3 py-2 rounded-full text-[13px] font-bold ${tab === t.id ? "bg-[#0056D2] text-white shadow" : "bg-white text-slate-700 border"}`,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-4 w-4" }),
									t.label,
									" ",
									t.id === "labs" && labs.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "bg-amber-400 text-black text-[10px] px-1.5 rounded-full",
										children: labs.length
									}),
									t.id === "rx" && rxs.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "bg-amber-400 text-black text-[10px] px-1.5 rounded-full",
										children: rxs.length
									})
								]
							}, t.id);
						})
					})
				]
			}),
			tab === "overview" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid md:grid-cols-3 gap-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "p-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs font-bold text-slate-500 flex items-center gap-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarDays, { className: "h-3 w-3" }), " LAST VISIT"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-black text-lg",
								children: visits[0] ? fmtDate(visits[0].created_at || visits[0].visit_date) : patient?.last_visit ? fmtDate(patient.last_visit) : "No visit yet"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-slate-600 truncate",
								children: visits[0]?.chief_complaint || patient?.last_diagnosis || "—"
							})
						]
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "p-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-bold text-slate-500",
								children: "VITALS (LATEST)"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "font-black text-lg",
								children: [
									latestVital?.bp || latestVital?.blood_pressure || "BP —",
									" \xA0•\xA0 ",
									latestVital?.temp || latestVital?.temperature ? `${latestVital.temp || latestVital.temperature}°C` : "Temp —"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm text-slate-600",
								children: [
									"Pulse ",
									latestVital?.pulse || latestVital?.hr || "—",
									" • SpO2 ",
									latestVital?.spo2 || latestVital?.oxygen || "—",
									"% • Wt ",
									latestVital?.weight || latestVital?.wt || "—",
									"kg"
								]
							})
						]
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
						className: "border-blue-100 bg-blue-50",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
							className: "p-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-bold text-[#0056D2]",
									children: "QUICK ACTIONS"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap gap-2 mt-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "sm",
										className: "bg-[#0056D2]",
										onClick: () => setShowReport(true),
										children: "+ Medical Report"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "sm",
										className: "bg-blue-600",
										onClick: () => setShowFitness(true),
										children: "+ Fitness Cert."
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-[#0056D2] mt-2",
									children: [
										"Visits: ",
										visits.length,
										" • Labs: ",
										labs.length,
										" • Drugs: ",
										rxs.length
									]
								})
							]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
						className: "md:col-span-3",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
							className: "p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-bold mb-2",
								children: "Clinical Notes / History"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm whitespace-pre-wrap text-slate-700",
								children: patient?.medical_history || patient?.history || patient?.notes || "No history recorded yet."
							})]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
						className: "md:col-span-3",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
							className: "p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap gap-2 items-center justify-between mb-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "font-bold",
									children: [
										"Recent Visits (",
										visits.length,
										") — click any visit"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "date",
											value: visitDate,
											onChange: (e) => setVisitDate(e.target.value),
											className: "h-8 text-xs border rounded-lg px-2"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											value: visitSearch,
											onChange: (e) => setVisitSearch(e.target.value),
											placeholder: "Search complaint / diagnosis",
											className: "h-8 text-xs border rounded-lg px-2 w-48"
										}),
										(visitDate || visitSearch) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											onClick: () => {
												setVisitDate("");
												setVisitSearch("");
											},
											className: "h-8 text-xs font-bold px-2 border rounded-lg",
											children: "Clear"
										})
									]
								})]
							}), visits.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-slate-500",
								children: "No visits yet."
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "space-y-2",
								children: visits.filter((v) => {
									const d = (v.created_at || v.visit_date || v.visit_opened_at || "").slice(0, 10);
									const okDate = !visitDate || d === visitDate;
									const hay = ((v.chief_complaint || "") + " " + (v.diagnosis || "") + " " + (v.status || "")).toLowerCase();
									const okSearch = !visitSearch || hay.includes(visitSearch.toLowerCase());
									return okDate && okSearch;
								}).map((v, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => setSelectedVisit(v),
									className: "w-full text-left flex flex-wrap justify-between gap-2 border rounded-xl p-3 bg-slate-50 hover:bg-blue-50 hover:border-blue-500 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "font-bold text-sm",
										children: [
											fmtDT(v.created_at || v.visit_date),
											" — ",
											v.chief_complaint || v.reason || "Visit"
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-slate-500",
										children: [v.diagnosis || v.doctor || "", " • Click to view full visit →"]
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										variant: "outline",
										children: v.status || v.stage || "—"
									})]
								}, v.id || i))
							})]
						})
					})
				]
			}),
			tab === "vitals" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-bold mb-3",
					children: "All Vitals"
				}), vitalsList.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-slate-500",
					children: "No vitals recorded yet."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "overflow-x-auto",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "w-full text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "text-left border-b",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-2",
									children: "Date"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Temp" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "BP" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Pulse" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "SpO2" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Weight" })
							]
						}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: vitalsList.map((v, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "border-b",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-2",
									children: fmtDT(v.created_at || v.date)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: v.temp || v.temperature || "—" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: v.bp || v.blood_pressure || "—" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: v.pulse || v.hr || "—" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: v.spo2 || v.oxygen || "—" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: v.weight || v.wt || "—" })
							]
						}, i)) })]
					})
				})]
			}) }),
			tab === "labs" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "font-bold mb-3",
					children: [
						"Lab & Scan Results (",
						labs.length,
						")"
					]
				}), labs.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-slate-500",
					children: "No lab / scan requests yet."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-3",
					children: labs.map((l, i) => {
						const parsed = l.parsed?.length ? l.parsed : parseLabReportPremium(l.result_notes);
						const has = parsed.length > 0;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "border rounded-xl p-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-bold text-sm",
										children: l.test_name || l.test || l.name || (Array.isArray(l.tests) ? l.tests.join(", ") : "Test")
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										variant: "outline",
										children: l.status || "—"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-slate-500",
									children: fmtDT(l.created_at)
								}),
								has ? parsed.map((sec, si) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs font-black text-[#0056D2]",
											children: ["🧪 ", sec.test]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("table", {
											className: "w-full text-xs mt-1",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: sec.params.map((pr, pi) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
												className: "border-b",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: "py-1 pr-2 text-slate-600",
													children: pr.name
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: "py-1 font-bold",
													children: pr.value
												})]
											}, pi)) })
										}),
										sec.remarks && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs italic text-slate-600 mt-1",
											children: ["Remarks: ", sec.remarks]
										})
									]
								}, si)) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-slate-500 mt-1",
									children: l.result_notes ? l.result_notes.slice(0, 300) : "Result pending / not yet sent by Lab."
								}),
								l.result_path && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									href: l.result_path,
									target: "_blank",
									className: "text-xs font-bold text-[#0056D2] underline",
									children: "📎 Open attached report"
								})
							]
						}, i);
					})
				})]
			}) }),
			tab === "rx" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "font-bold mb-3",
					children: [
						"Drugs — All Statuses (",
						rxs.length,
						")"
					]
				}), rxs.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-slate-500",
					children: "No drugs ordered yet."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-2",
					children: rxs.map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap justify-between gap-2 border rounded-xl p-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-bold text-sm break-words",
								children: r.drug_name || r.name || r.medication || "Drug"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-slate-500",
								children: [
									r.dosage || r.dose || "",
									" ",
									r.frequency || r.freq || "",
									" • ",
									r.duration || ""
								]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-right shrink-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								variant: "outline",
								children: r.status || "—"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs font-bold mt-1",
								children: ["₦", r.price ?? r.amount ?? "—"]
							})]
						})]
					}, i))
				})]
			}) }),
			tab === "reports" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: () => setShowReport(true),
					className: "bg-[#0056D2]",
					children: "+ Compose Medical Report"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-slate-500",
					children: "Reports are saved to the patient file and printed on Vicar letterhead."
				})]
			}),
			tab === "fitness" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: () => setShowFitness(true),
					className: "bg-blue-600",
					children: "+ New Fitness Certificate"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-slate-500",
					children: "For Work, School, Visa, Sports, Driving. Doctor signs, patient prints."
				})]
			}),
			tab === "billing" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "p-4 text-sm",
				children: [
					"Wallet: ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: ["₦", patient?.wallet_balance ?? 0] }),
					" — Outstanding: ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: ["₦", patient?.outstanding ?? 0] }),
					" — Payer: ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [
						patient?.payer_type || "—",
						" ",
						patient?.hmo_name || ""
					] })
				]
			}) }),
			showReport && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MedicalReportComposer, {
				patient: {
					...patient,
					full_name: name,
					hospital_number: folder
				},
				hospitalName,
				doctorName,
				onClose: () => setShowReport(false)
			}),
			showFitness && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FitnessCertificate, {
				patient: {
					...patient,
					full_name: name,
					hospital_number: folder
				},
				hospitalName,
				doctorName,
				onClose: () => setShowFitness(false)
			}),
			selectedVisit && (() => {
				const vid = selectedVisit.id;
				const vLabs = labs.filter((l) => l.encounter_id === vid);
				const vRx = rxs.filter((r) => r.encounter_id === vid);
				const vVitals = vitalsList.filter((x) => x.encounter_id === vid);
				const vNotes = (patient?.notes || []).filter((n) => n.encounter_id === vid);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4",
					onClick: () => setSelectedVisit(null),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-auto p-5 space-y-4",
						onClick: (e) => e.stopPropagation(),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "font-black text-lg",
									children: [fmtDT(selectedVisit.created_at), " — Visit Detail"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm text-slate-600",
									children: [
										selectedVisit.chief_complaint || "Visit",
										" • Status: ",
										selectedVisit.status || selectedVisit.stage || "—"
									]
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => setSelectedVisit(null),
									className: "font-black text-xl px-2",
									children: "✕"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "font-bold text-sm mb-1",
								children: [
									"Vitals (",
									vVitals.length,
									")"
								]
							}), vVitals.length ? vVitals.map((x, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm",
								children: [
									"BP ",
									x.bp || x.blood_pressure || x.systolic_bp || "—",
									" • Temp ",
									x.temp || x.temperature || x.temperature_c || "—",
									" • Pulse ",
									x.pulse || x.pulse_bpm || "—",
									" • SpO2 ",
									x.spo2 || "—"
								]
							}, i)) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-slate-500",
								children: "No vitals linked to this visit."
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-bold text-sm mb-1",
								children: "Notes / Diagnosis"
							}), vNotes.length ? vNotes.map((n, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm whitespace-pre-wrap",
								children: [
									n.diagnosis || n.assessment || n.presenting_complaint || "",
									" ",
									n.history || "",
									" ",
									n.examination_findings || ""
								]
							}, i)) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-slate-500",
								children: selectedVisit.diagnosis || "No note linked to this visit."
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "font-bold text-sm mb-1",
								children: [
									"Labs for this visit (",
									vLabs.length,
									")"
								]
							}), vLabs.length ? vLabs.map((l, i) => {
								const parsed = l.parsed?.length ? l.parsed : parseLabReportPremium(l.result_notes);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "border rounded-lg p-2 mt-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-sm font-bold",
										children: [
											Array.isArray(l.tests) ? l.tests.join(", ") : l.test_name || "Test",
											" — ",
											l.status
										]
									}), parsed.length ? parsed.map((s, si) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs font-bold",
											children: s.test
										}),
										s.params.map((pr, pi) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs",
											children: [
												pr.name,
												": ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: pr.value })
											]
										}, pi)),
										s.remarks && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs italic",
											children: ["Remarks: ", s.remarks]
										})
									] }, si)) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-slate-500",
										children: l.result_notes || "Pending"
									})]
								}, i);
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-slate-500",
								children: "No labs for this visit."
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "font-bold text-sm mb-1",
								children: [
									"Prescriptions (",
									vRx.length,
									")"
								]
							}), vRx.length ? vRx.map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm",
								children: [
									r.drug_name || r.medication || r.name,
									" — ",
									r.dosage || r.dose || "",
									" ",
									r.frequency || "",
									" • ",
									r.status || ""
								]
							}, i)) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-slate-500",
								children: "No prescriptions for this visit."
							})] })
						]
					})
				});
			})()
		]
	});
}
//#endregion
export { PatientProfilePremium as t };
