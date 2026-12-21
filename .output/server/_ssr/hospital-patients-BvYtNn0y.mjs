import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-OIWeQEun.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { W as Search, hr as ArrowLeft } from "../_libs/lucide-react.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as CardContent, t as Card } from "./card-C-lmQ_lA.mjs";
import { t as PatientProfilePremium } from "./patient-profile-premium-CdwA9oie.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-patients-BvYtNn0y.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function HospitalPatientsPage() {
	const [rows, setRows] = (0, import_react.useState)([]);
	const [q, setQ] = (0, import_react.useState)("");
	const [sel, setSel] = (0, import_react.useState)(null);
	const [visits, setVisits] = (0, import_react.useState)([]);
	const [vitals, setVitals] = (0, import_react.useState)([]);
	const [results, setResults] = (0, import_react.useState)([]);
	const [drugs, setDrugs] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const cameFromDoctor = (0, import_react.useMemo)(() => {
		try {
			return new URLSearchParams(window.location.search).has("patient");
		} catch {
			return false;
		}
	}, []);
	const urlId = (0, import_react.useMemo)(() => {
		try {
			return new URLSearchParams(window.location.search).get("patient");
		} catch {
			return null;
		}
	}, []);
	(0, import_react.useEffect)(() => {
		(async () => {
			setLoading(true);
			const { data } = await supabase.from("hospital_patients").select("*").order("created_at", { ascending: false }).limit(200);
			const list = data || [];
			setRows(list);
			if (urlId) {
				const found = list.find((r) => r.id === urlId || r.hospital_patient_id === urlId || r.patient_id === urlId);
				if (found) setSel(found);
			}
			setLoading(false);
		})();
	}, [urlId]);
	(0, import_react.useEffect)(() => {
		if (!sel?.id) {
			setVisits([]);
			setVitals([]);
			setResults([]);
			setDrugs([]);
			return;
		}
		(async () => {
			const pid = sel.id;
			const [v1, v2, v3, v4] = await Promise.all([
				supabase.from("hospital_visits").select("*").or(`hospital_patient_id.eq.${pid},patient_id.eq.${pid}`).order("created_at", { ascending: false }),
				supabase.from("hospital_vitals").select("*").or(`hospital_patient_id.eq.${pid},patient_id.eq.${pid}`).order("created_at", { ascending: false }),
				supabase.from("hospital_lab_results").select("*").or(`hospital_patient_id.eq.${pid},patient_id.eq.${pid}`).order("created_at", { ascending: false }),
				supabase.from("hospital_prescriptions").select("*").or(`hospital_patient_id.eq.${pid},patient_id.eq.${pid}`).order("created_at", { ascending: false })
			]);
			setVisits(v1.data || []);
			setVitals(v2.data || []);
			setResults(v3.data || []);
			setDrugs(v4.data || []);
			if (!(v1.data || []).length) {
				const { data } = await supabase.from("visits").select("*").eq("patient_id", pid).order("created_at", { ascending: false });
				if (data?.length) setVisits(data);
			}
		})();
	}, [sel?.id]);
	const filtered = (0, import_react.useMemo)(() => {
		const s = q.trim().toLowerCase();
		if (!s) return rows;
		return rows.filter((r) => [
			r.full_name,
			r.name,
			r.phone,
			r.hospital_number,
			r.folder,
			r.folder_no
		].join(" ").toLowerCase().includes(s));
	}, [rows, q]);
	const premiumPatient = sel ? {
		...sel,
		full_name: sel.full_name || sel.name,
		hospital_number: sel.hospital_number || sel.folder || sel.folder_no || sel.id,
		folder: sel.folder || sel.folder_no,
		phone: sel.phone || sel.phone_number,
		age: sel.age,
		sex: sel.sex || sel.gender,
		gender: sel.gender || sel.sex,
		blood_group: sel.blood_group || sel.blood_type,
		blood_type: sel.blood_type || sel.blood_group,
		genotype: sel.genotype,
		allergies: sel.allergies,
		medical_history: sel.medical_history || sel.history,
		vitals,
		labs: results,
		results,
		prescriptions: drugs,
		drugs,
		visits
	} : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen bg-slate-50",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-[1400px] mx-auto p-4",
			children: [
				cameFromDoctor && sel && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2 mb-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						className: "rounded-full bg-[#0056D2] text-white hover:bg-[#0a2e22]",
						onClick: () => {
							window.location.href = "/hospital-doctor-dashboard";
						},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4 mr-1" }), " Back to Waiting for Review"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						className: "rounded-full",
						onClick: () => setSel(null),
						children: "Back to list"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: cameFromDoctor && sel ? "hidden" : "flex flex-wrap items-center justify-between gap-3 mb-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-2xl font-black text-[#0056D2]",
						children: "Patients"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-slate-500",
						children: "Your hospital's patient list. Select a patient to see their file."
					})] }), sel && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [cameFromDoctor && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							className: "rounded-full bg-[#0056D2] text-white hover:bg-[#0a2e22]",
							onClick: () => {
								window.location.href = "/hospital-doctor-dashboard";
							},
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4 mr-1" }), " Back to Waiting for Review"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							variant: "outline",
							className: "rounded-full",
							onClick: () => setSel(null),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4 mr-1" }), " Back to list"]
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: cameFromDoctor && sel ? "block" : "grid lg:grid-cols-[360px_1fr] gap-4 items-start",
					children: [!(cameFromDoctor && sel) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
						className: "overflow-hidden",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
							className: "p-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "p-3 border-b",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										value: q,
										onChange: (e) => setQ(e.target.value),
										placeholder: "Search by name, folder, or phone",
										className: "pl-9"
									})]
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "max-h-[75vh] overflow-auto divide-y",
								children: [
									loading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "p-6 text-sm text-slate-500",
										children: "Loading patients…"
									}),
									!loading && filtered.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "p-6 text-sm text-slate-500",
										children: "No patients found."
									}),
									filtered.map((r) => {
										const name = r.full_name || r.name || "Patient";
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											onClick: () => setSel(r),
											className: `w-full text-left p-3 flex gap-3 items-center hover:bg-slate-50 ${sel?.id === r.id ? "bg-blue-50 border-l-4 border-[#0056D2]" : ""}`,
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "h-10 w-10 shrink-0 rounded-full bg-[#0056D2] text-white grid place-items-center font-bold text-xs",
													children: name.slice(0, 2).toUpperCase()
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "min-w-0 flex-1",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-sm font-bold truncate",
														children: name
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "text-[11px] text-slate-500 truncate",
														children: [
															r.hospital_number || r.folder || "",
															" • ",
															r.phone || ""
														]
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
													variant: "outline",
													className: "text-[10px] shrink-0",
													children: r.payer_type || "—"
												})
											]
										}, r.id);
									})
								]
							})]
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [!sel && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "p-10 text-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-bold",
							children: "Select a patient"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-slate-500 mt-1",
							children: "Click any patient on the left, or come from Doctor → View Patient Profile."
						})]
					}) }), sel && premiumPatient && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PatientProfilePremium, {
						patient: premiumPatient,
						hospitalName: "Vicar Specialist Hospital",
						doctorName: "Doctor",
						onClose: () => setSel(null)
					})] })]
				})
			]
		})
	});
}
//#endregion
export { HospitalPatientsPage as component };
