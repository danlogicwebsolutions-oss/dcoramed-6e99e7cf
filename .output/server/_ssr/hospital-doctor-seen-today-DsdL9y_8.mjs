import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { w as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { Gn as CircleCheckBig, J as Search, Jn as ChevronUp, Wt as LoaderCircle, Zn as ChevronDown, k as Stethoscope, kr as ArrowLeft, nt as RefreshCw, zn as ClipboardList } from "../_libs/lucide-react.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-C-lmQ_lA.mjs";
import { a as useHospital } from "./use-hospital-D5MGPrJt.mjs";
import { t as HospitalPortalShell } from "./portal-shell-CyNoSeEL.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-doctor-seen-today-DsdL9y_8.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function cleanChiefComplaint(v) {
	const s = String(v || "").trim();
	if (!s) return "";
	if (/NHIS\/HMO Front Desk/i.test(s)) return "";
	return s;
}
function lagosDayWindow() {
	const now = /* @__PURE__ */ new Date();
	const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
	const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
	return {
		startISO: start.toISOString(),
		endISO: end.toISOString(),
		label: start.toLocaleDateString("en-NG", {
			weekday: "long",
			day: "numeric",
			month: "long",
			year: "numeric"
		})
	};
}
function DoctorSeenToday() {
	const ctx = useHospital();
	const navigate = useNavigate();
	const hospitalId = ctx?.hospital?.id ?? null;
	const myStaffId = ctx?.staffId ?? ctx?.staff_id ?? ctx?.staff?.id ?? null;
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [rows, setRows] = (0, import_react.useState)([]);
	const [search, setSearch] = (0, import_react.useState)("");
	const [showingAll, setShowingAll] = (0, import_react.useState)(false);
	const [checkedLabel, setCheckedLabel] = (0, import_react.useState)("");
	const [expandedId, setExpandedId] = (0, import_react.useState)(null);
	const load = (0, import_react.useCallback)(async () => {
		if (!hospitalId) {
			setLoading(false);
			return;
		}
		setLoading(true);
		try {
			const { startISO, endISO, label } = lagosDayWindow();
			setCheckedLabel(label);
			const enrich = async (encs) => {
				if (!encs.length) return [];
				const pIds = [...new Set(encs.map((e) => e.hospital_patient_id).filter(Boolean))];
				const encIds = encs.map((e) => e.id);
				const pp = await supabase.from("hospital_patients").select("id, full_name, mrn, patient_code, phone").in("id", pIds);
				const byP = new Map((pp.data || []).map((p) => [p.id, p]));
				const dx = await supabase.from("hospital_diagnoses").select("encounter_id, diagnosis_name, description, icd10_code").in("encounter_id", encIds);
				const dxByEnc = /* @__PURE__ */ new Map();
				(dx.data || []).forEach((d) => {
					const lab = [d.icd10_code, d.diagnosis_name || d.description].filter(Boolean).join(" ").trim();
					if (!lab) return;
					if (!dxByEnc.has(d.encounter_id)) dxByEnc.set(d.encounter_id, []);
					dxByEnc.get(d.encounter_id).push(lab);
				});
				const nt = await supabase.from("hospital_clinical_notes").select("encounter_id, assessment, diagnosis").in("encounter_id", encIds).order("created_at", { ascending: false });
				const noteByEnc = /* @__PURE__ */ new Map();
				(nt.data || []).forEach((n) => {
					if (!noteByEnc.has(n.encounter_id)) noteByEnc.set(n.encounter_id, String(n.assessment || n.diagnosis || ""));
				});
				return encs.map((e) => {
					const p = byP.get(e.hospital_patient_id) || {};
					return {
						encounter_id: e.id,
						patient_id: e.hospital_patient_id,
						name: p.full_name || "Patient",
						mrn: p.mrn || p.patient_code || "",
						phone: p.phone || "",
						chief_complaint: cleanChiefComplaint(e.chief_complaint),
						closed_at: e.closed_at || e.updated_at || e.created_at || "",
						diagnosis: (dxByEnc.get(e.id) || []).join(", "),
						clinical_note: noteByEnc.get(e.id) || ""
					};
				});
			};
			let encs = [];
			let usedAll = false;
			if (myStaffId) {
				const list = ((await supabase.from("hospital_encounters").select("id, hospital_patient_id, chief_complaint, closed_at, updated_at, created_at, status, stage").eq("hospital_id", hospitalId).eq("assigned_doctor_staff_id", myStaffId).gte("closed_at", startISO).lt("closed_at", endISO).order("closed_at", { ascending: false }).limit(100)).data || []).filter((e) => [
					"completed",
					"closed",
					"done",
					"finished"
				].includes(String(e.status || "").toLowerCase()) || String(e.stage || "").toLowerCase() === "completed" || !!e.closed_at);
				if (list.length) encs = list;
			}
			if (!encs.length) {
				const list = ((await supabase.from("hospital_encounters").select("id, hospital_patient_id, chief_complaint, closed_at, updated_at, created_at, status, stage").eq("hospital_id", hospitalId).gte("closed_at", startISO).lt("closed_at", endISO).order("closed_at", { ascending: false }).limit(100)).data || []).filter((e) => [
					"completed",
					"closed",
					"done",
					"finished"
				].includes(String(e.status || "").toLowerCase()) || String(e.stage || "").toLowerCase() === "completed" || !!e.closed_at);
				if (list.length) {
					encs = list;
					usedAll = true;
				}
			}
			if (!encs.length) {
				const list = ((await supabase.from("hospital_encounters").select("id, hospital_patient_id, chief_complaint, closed_at, updated_at, created_at, status, stage").eq("hospital_id", hospitalId).gte("created_at", startISO).lt("created_at", endISO).order("created_at", { ascending: false }).limit(100)).data || []).filter((e) => [
					"completed",
					"closed",
					"done",
					"finished"
				].includes(String(e.status || "").toLowerCase()) || String(e.stage || "").toLowerCase() === "completed" || !!e.closed_at);
				if (list.length) {
					encs = list;
					usedAll = true;
				}
			}
			setShowingAll(usedAll && !!myStaffId);
			setRows(await enrich(encs));
		} catch (e) {
			toast.error(e.message || "Could not load Patients Seen Today");
			setRows([]);
		} finally {
			setLoading(false);
		}
	}, [hospitalId, myStaffId]);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	(0, import_react.useEffect)(() => {
		if (!hospitalId) return;
		const ch = supabase.channel(`doctor-seen-today-${hospitalId}`).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "hospital_encounters",
			filter: `hospital_id=eq.${hospitalId}`
		}, () => void load()).subscribe();
		const onFocus = () => void load();
		window.addEventListener("focus", onFocus);
		const iv = setInterval(() => void load(), 3e4);
		return () => {
			supabase.removeChannel(ch);
			window.removeEventListener("focus", onFocus);
			clearInterval(iv);
		};
	}, [hospitalId, load]);
	const q = search.trim().toLowerCase();
	const filtered = !q ? rows : rows.filter((r) => (r.name + " " + r.mrn + " " + r.phone + " " + r.chief_complaint + " " + r.diagnosis).toLowerCase().includes(q));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HospitalPortalShell, {
		ctx,
		title: "Patients Seen Today",
		allowed: [
			"hospital_admin",
			"hospital_owner",
			"owner",
			"admin",
			"super_admin",
			"hospital_super_admin",
			"hospital_it",
			"doctor",
			"hospital_doctor",
			"reception",
			"nurse",
			"pharmacy",
			"lab",
			"radiology"
		],
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "p-3 sm:p-4 lg:p-6 space-y-3 sm:space-y-4 w-full max-w-full overflow-x-hidden",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-[22px] bg-emerald-600 p-4 sm:p-5 text-white shadow-xl w-full",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col sm:flex-row sm:justify-between gap-3 sm:items-start",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-emerald-100 text-[11px] font-black uppercase flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheckBig, { className: "w-4 h-4 shrink-0" }), " Doctor — Seen Today"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
									className: "text-[20px] sm:text-[24px] font-black mt-1 leading-tight",
									children: ["Patients Seen Today — ", rows.length]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-emerald-50 text-xs sm:text-sm mt-1",
									children: "Finished consultations are saved here. They no longer sit in the Live Queue."
								}),
								checkedLabel ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-emerald-100 text-[11px] mt-1",
									children: [checkedLabel, " (Lagos day)"]
								}) : null
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col sm:flex-row gap-2 w-full sm:w-auto shrink-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								onClick: () => navigate({ to: "/hospital-doctor-dashboard" }),
								size: "sm",
								className: "rounded-full bg-white text-emerald-700 font-black h-10 text-xs w-full sm:w-auto justify-center",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4 mr-1" }), " Back to Doctor Dashboard"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								onClick: () => void load(),
								size: "sm",
								className: "rounded-full bg-emerald-800 text-white font-black h-10 text-xs w-full sm:w-auto justify-center",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: `w-3.5 h-3.5 mr-1 ${loading ? "animate-spin" : ""}` }), " Refresh"]
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative mt-4 w-full sm:max-w-md",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-emerald-200" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							value: search,
							onChange: (e) => setSearch(e.target.value),
							placeholder: "Search seen patients — name, MRN, complaint, diagnosis…",
							className: "pl-10 h-11 rounded-full bg-white text-slate-900 text-sm w-full"
						})]
					}),
					showingAll && rows.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 rounded-xl bg-amber-300 text-amber-900 text-[11px] sm:text-xs font-bold px-3 py-2",
						children: "Showing all doctors today — your staff ID did not match any finished consultation, so we show the whole hospital. If you just finished one, tap Refresh."
					}) : null
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "rounded-[22px] border-emerald-200 shadow-xl overflow-hidden w-full",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
					className: "bg-emerald-50 border-b py-3 px-3 sm:px-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
						className: "text-sm font-black flex items-center gap-2 flex-wrap",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheckBig, { className: "w-4 h-4 text-emerald-600 shrink-0" }),
							" Patient Seen Today — ",
							filtered.length,
							search ? ` of ${rows.length}` : ""
						]
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
					className: "p-0",
					children: loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-8 sm:p-12 text-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-6 h-6 animate-spin mx-auto text-emerald-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-slate-500 mt-2",
							children: "Loading seen patients…"
						})]
					}) : filtered.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-8 sm:p-12 text-center",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClipboardList, { className: "w-10 h-10 mx-auto text-emerald-300 mb-3" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-bold text-slate-600",
								children: search ? `No seen patient matches "${search}"` : "No patient seen yet today"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] sm:text-xs text-slate-400 mt-1 max-w-md mx-auto",
								children: search ? "Clear the search to see all seen patients." : "Finish a consultation and the patient will be saved here — Live Queue will reduce. If you just finished one and it still shows 0, tap Refresh — the page now checks Lagos day + whole hospital, not only your staff ID."
							}),
							!search && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								className: "mt-4 rounded-full bg-[#0056D2] w-full sm:w-auto h-11",
								onClick: () => navigate({ to: "/hospital-doctor-dashboard" }),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stethoscope, { className: "w-4 h-4 mr-1" }), " Go to Live Queue"]
							})
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "divide-y",
						children: filtered.map((s) => {
							const open = expandedId === s.encounter_id;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 sm:p-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setExpandedId(open ? null : s.encounter_id),
										className: "w-full flex justify-between gap-3 items-start text-left",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "flex gap-3 min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "h-11 w-11 rounded-xl bg-emerald-600 text-white grid place-items-center font-black text-xs shrink-0",
												children: String(s.name || "P").charAt(0)
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "min-w-0",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "block text-sm font-black truncate",
														children: [
															s.name,
															" ",
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "text-[11px] text-slate-400 font-normal",
																children: s.mrn
															})
														]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "block text-[11px] text-slate-500 mt-0.5",
														children: [
															s.chief_complaint || "Consult",
															s.closed_at ? ` — Seen ${new Date(s.closed_at).toLocaleTimeString([], {
																hour: "2-digit",
																minute: "2-digit"
															})}` : "",
															s.phone ? ` — ${s.phone}` : ""
														]
													}),
													s.diagnosis ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "block text-[11px] text-slate-600 mt-1 truncate",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Diagnosis:" }),
															" ",
															s.diagnosis
														]
													}) : null
												]
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "flex flex-col items-end gap-1 shrink-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
												className: "bg-emerald-600 text-white text-[10px]",
												children: "SEEN TODAY"
											}), open ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronUp, { className: "w-4 h-4 text-slate-400" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "w-4 h-4 text-slate-400" })]
										})]
									}),
									open && s.clinical_note ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-[11px] sm:text-xs text-slate-500 mt-2 whitespace-pre-wrap bg-slate-50 rounded-xl p-3",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Clinical Notes:" }),
											" ",
											s.clinical_note
										]
									}) : null,
									open ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-col sm:flex-row gap-2 mt-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "sm",
											className: "rounded-full bg-[#0056D2] w-full sm:w-auto h-10",
											onClick: () => navigate({ to: "/hospital-doctor-dashboard" }),
											children: "Go to Live Queue"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "sm",
											variant: "outline",
											className: "rounded-full w-full sm:w-auto h-10",
											onClick: () => setExpandedId(null),
											children: "Close"
										})]
									}) : null
								]
							}, s.encounter_id);
						})
					})
				})]
			})]
		})
	});
}
//#endregion
export { DoctorSeenToday as component };
