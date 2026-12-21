import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-OIWeQEun.mjs";
import { C as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { a as useHospital } from "./use-hospital-BZOZAwVE.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-nhis-vetting-CQLh0Xod.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var HMO = (p) => p?.hmo_name || p?.hmo_company || p?.hmo_provider || p?.hmo_label || p?.hmo || p?.insurance_type || p?.payer_name || "NHIS";
var ENROLLEE = (p) => p?.hmo_enrollee_id || p?.nhis_id || p?.nhis_number || p?.hmo_reference || p?.dependant_hmo_id || p?.hmo_id || "";
var MRN = (p) => p?.mrn || p?.file_no || p?.hospital_no || p?.patient_no || "";
function Page() {
	const navigate = useNavigate();
	const hospitalId = useHospital().hospital?.id;
	const [rx, setRx] = (0, import_react.useState)([]);
	const [diag, setDiag] = (0, import_react.useState)([]);
	const [encMap, setEncMap] = (0, import_react.useState)({});
	const [patMap, setPatMap] = (0, import_react.useState)({});
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [busy, setBusy] = (0, import_react.useState)(null);
	const [search, setSearch] = (0, import_react.useState)("");
	const [filter, setFilter] = (0, import_react.useState)("all");
	const [rejectReason, setRejectReason] = (0, import_react.useState)({});
	const [note, setNote] = (0, import_react.useState)("");
	const load = async () => {
		if (!hospitalId) return;
		setLoading(true);
		const { data: pres } = await supabase.from("hospital_prescriptions").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(300);
		const { data: encs } = await supabase.from("hospital_encounters").select("*,patient:hospital_patients(*)").eq("hospital_id", hospitalId).limit(300);
		const m = {};
		const pm = {};
		(encs || []).forEach((e) => {
			m[e.id] = e;
			if (e.patient) pm[e.hospital_patient_id] = e.patient;
		});
		setEncMap(m);
		const { data: pats } = await supabase.from("hospital_patients").select("*").eq("hospital_id", hospitalId).limit(500);
		(pats || []).forEach((p) => {
			if (!pm[p.id]) pm[p.id] = p;
		});
		setPatMap(pm);
		setRx(pres || []);
		const { data: d } = await supabase.from("hospital_diagnostic_orders").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(300);
		setDiag(d || []);
		setLoading(false);
	};
	(0, import_react.useEffect)(() => {
		load();
	}, [hospitalId]);
	const amt = (r) => Number(r.unit_price_kobo || r.price_kobo || 0) / 100 || Number(r.amount || r.total || r.total_amount || 0) || 0;
	const isInsurancePatient = (pat, r) => {
		if (!pat) return true;
		const pt = String(pat.payer_type || r?.payer_type || "").toLowerCase();
		if ([
			"nhis",
			"hmo",
			"nhia"
		].includes(pt)) return true;
		if (pt === "private" && !pat.hmo_name && !pat.hmo_company && !pat.hmo_provider && !pat.nhis_id && !pat.hmo_enrollee_id) return false;
		if (pat.hmo_name || pat.hmo_company || pat.nhis_id || pat.hmo_enrollee_id) return true;
		return pt !== "private";
	};
	const pharmacyItems = (0, import_react.useMemo)(() => rx.filter((r) => {
		const pat = encMap[r.encounter_id]?.patient || patMap[r.hospital_patient_id];
		if (!isInsurancePatient(pat, r)) return false;
		const st = String(r.status || "").toLowerCase();
		const rel = String(r.release_status || "").toLowerCase();
		const vet = String(r.nhis_vetting_status || "").toLowerCase();
		if ([
			"approved",
			"approved_nhis",
			"vetted",
			"dispensed",
			"rejected",
			"rejected_nhis",
			"cancelled"
		].includes(st) || ["approved", "rejected"].includes(vet)) return false;
		if (vet === "pending") return true;
		return [
			"awaiting_vetting",
			"pending",
			"pending_vetting",
			"pending_nhis_approval",
			"awaiting_nhis",
			"awaiting_nhis_vetting",
			"sent_to_nhis",
			"pharmacy_confirmed",
			"awaiting_bill",
			"requested",
			"awaiting_pharmacy",
			"awaiting_release"
		].includes(rel) || [
			"awaiting_vetting",
			"pending",
			"pending_vetting",
			"pending_nhis_approval",
			"awaiting_nhis"
		].includes(st) || !!r.pharmacy_vetted_at;
	}).map((r) => {
		const pat = encMap[r.encounter_id]?.patient || patMap[r.hospital_patient_id];
		const ready = !!r.pharmacy_vetted_at || [
			"awaiting_nhis",
			"awaiting_nhis_vetting",
			"sent_to_nhis",
			"pharmacy_confirmed"
		].includes(String(r.release_status || "").toLowerCase());
		const vetted = r.nhis_vetting_status || "";
		return {
			id: r.id,
			kind: "PHARMACY",
			dept: "PHARMACY",
			patient: pat?.full_name || pat?.name || "Patient",
			mrn: MRN(pat),
			hmo: HMO(pat),
			nhis: ENROLLEE(pat),
			phone: pat?.phone || "",
			diagnosis: encMap[r.encounter_id]?.chief_complaint || r.medication,
			amount: amt(r),
			service: `${r.medication} ${r.dosage || ""} x${r.quantity || 1}`,
			createdAt: r.created_at,
			encounterId: r.encounter_id,
			patientId: pat?.id || r.hospital_patient_id,
			ready,
			pharmacyNote: r.pharmacy_note || "",
			vetting: vetted
		};
	}), [
		rx,
		encMap,
		patMap
	]);
	const diagItems = (0, import_react.useMemo)(() => diag.filter((d) => {
		const pat = encMap[d.encounter_id]?.patient || patMap[d.hospital_patient_id] || patMap[d.patient_id];
		if (!isInsurancePatient(pat, d)) return false;
		const st = String(d.status || "").toLowerCase();
		const vet = String(d.nhis_vetting_status || "").toLowerCase();
		if ([
			"approved",
			"approved_nhis",
			"vetted",
			"rejected",
			"rejected_nhis",
			"cancelled",
			"completed",
			"done"
		].includes(st) || ["approved", "rejected"].includes(vet)) return false;
		return true;
	}).map((d) => {
		const pat = encMap[d.encounter_id]?.patient || patMap[d.hospital_patient_id] || patMap[d.patient_id];
		const enc = encMap[d.encounter_id];
		const dept = String(d.order_kind || "").toLowerCase() === "scan" || /scan|x-ray|ultrasound|mri|ct/i.test(String(d.test_name || "")) ? "RADIOLOGY" : "LAB";
		const service = Array.isArray(d.tests) ? d.tests.join(", ") : d.tests || d.test_name || "Diagnostic";
		return {
			id: d.id,
			kind: "DIAGNOSTIC",
			dept,
			patient: pat?.full_name || pat?.name || "Patient",
			mrn: MRN(pat),
			hmo: HMO(pat),
			nhis: ENROLLEE(pat),
			phone: pat?.phone || "",
			diagnosis: enc?.chief_complaint || service,
			amount: Number(d.amount || d.total || d.total_amount || 0) || 0,
			service,
			createdAt: d.created_at,
			encounterId: d.encounter_id,
			patientId: pat?.id || encMap[d.encounter_id]?.hospital_patient_id || d.hospital_patient_id,
			ready: true,
			pharmacyNote: "",
			vetting: d.nhis_vetting_status || ""
		};
	}).filter(Boolean), [
		diag,
		encMap,
		patMap
	]);
	const allItems = [...pharmacyItems, ...diagItems];
	const groups = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		allItems.forEach((it) => {
			const key = `${it.patientId || it.mrn}__${it.encounterId || "no-enc"}`;
			if (!map.has(key)) map.set(key, {
				key,
				patient: it.patient,
				mrn: it.mrn,
				hmo: it.hmo,
				nhis: it.nhis,
				phone: it.phone,
				diagnosis: it.diagnosis,
				createdAt: it.createdAt,
				items: []
			});
			map.get(key).items.push(it);
		});
		return [...map.values()].map((g) => ({
			...g,
			total: g.items.filter((x) => x.ready).reduce((s, x) => s + x.amount, 0),
			readyCount: g.items.filter((x) => x.ready).length,
			waitingCount: g.items.filter((x) => !x.ready).length,
			days: Math.max(0, Math.floor((Date.now() - new Date(g.createdAt).getTime()) / 864e5))
		}));
	}, [allItems]);
	const filtered = groups.filter((g) => {
		if (filter === "pharmacy-ready" && !g.items.some((x) => x.kind === "PHARMACY" && x.ready)) return false;
		if (filter === "pharmacy-waiting" && !g.items.some((x) => x.kind === "PHARMACY" && !x.ready)) return false;
		if (filter === "lab" && !g.items.some((x) => x.dept === "LAB")) return false;
		if (filter === "radiology" && !g.items.some((x) => x.dept === "RADIOLOGY")) return false;
		if (search && !`${g.patient} ${g.mrn} ${g.hmo} ${g.nhis} ${g.phone} ${g.items.map((x) => x.service).join(" ")}`.toLowerCase().includes(search.toLowerCase())) return false;
		return true;
	});
	const vetRequest = async (it, approve, reason) => {
		if (!hospitalId) throw new Error("Hospital access is required");
		const _isNHIS = (it.payer_type || it.hmo_name || it._patient?.hmo_name || "").toString().toLowerCase().includes("nhis") || (it.payer_type || it.hmo_name || "").toString().toLowerCase().includes("nhia");
		const copayNote = _isNHIS ? "Approved by NHIS Desk - Patient pays 10% Copay from NHIS tariff only. NHIS covers remainder." : "Approved by HMO Desk - Requires Pre-Auth / Approval from HMO. Copay per HMO plan, not NHIS 10%.";
		if (it.kind === "PHARMACY") if (approve) {
			const { error } = await supabase.from("hospital_prescriptions").update({
				nhis_vetting_status: "approved",
				status: "approved",
				release_status: "awaiting_bill",
				vetted_at: (/* @__PURE__ */ new Date()).toISOString(),
				vetting_note: copayNote,
				copay_percent: (it.payer_type || it.hmo_name || it._patient?.hmo_name || "").toString().toLowerCase().includes("nhis") || (it.payer_type || it.hmo_name || "").toString().toLowerCase().includes("nhia") ? 10 : 0
			}).eq("id", it.id);
			if (error) throw error;
		} else {
			const { error: rpcErr } = await supabase.rpc("hms_reject_insurance_rx", {
				_hospital_id: hospitalId,
				_rx_id: it.id,
				_reason: reason
			});
			if (rpcErr) {
				const { error } = await supabase.from("hospital_prescriptions").update({
					nhis_vetting_status: "rejected",
					status: "rejected_nhis",
					release_status: "rejected",
					vetting_note: reason
				}).eq("id", it.id);
				if (error) throw error;
			}
		}
		else if (approve) {
			const { error } = await supabase.from("hospital_diagnostic_orders").update({
				nhis_vetting_status: "approved",
				status: "approved",
				release_status: "awaiting_bill",
				vetted_at: (/* @__PURE__ */ new Date()).toISOString(),
				vetting_note: copayNote,
				copay_percent: _isNHIS ? 10 : 0
			}).eq("id", it.id);
			if (error) throw error;
		} else {
			const { error } = await supabase.from("hospital_diagnostic_orders").update({
				nhis_vetting_status: "rejected",
				status: "rejected_nhis",
				release_status: "rejected",
				vetting_note: reason
			}).eq("id", it.id);
			if (error) throw error;
		}
	};
	const vetOne = async (it, approve) => {
		let reason = "";
		if (!approve) {
			reason = (rejectReason[it.kind + it.id] || "").trim() || prompt(`Deny ${it.service} for ${it.patient} - Reason of denial?`, "Not covered by NHIS / HMO") || "";
			if (!reason) return;
		}
		setBusy(it.kind + it.id);
		try {
			await vetRequest(it, approve, reason);
			await load();
		} catch (e) {
			alert("Vetting failed: " + e.message);
		}
		setBusy(null);
	};
	const vetGroupReady = async (g) => {
		const ready = g.items.filter((x) => x.ready);
		if (!ready.length) return alert("No ready services - Pharmacy has not sent drugs yet.");
		if (!confirm(`Approve ALL READY for ${g.patient}? (${ready.length}) - Patient pays COPAY ONLY (10%)`)) return;
		setBusy(g.key);
		try {
			for (const it of ready) await vetRequest(it, true, note);
			await load();
			alert(`Approved ${ready.length} service(s) - Copay only (10%)`);
		} catch (e) {
			alert(e.message);
		}
		setBusy(null);
	};
	const go = (to) => navigate({ to });
	const readyTotal = allItems.filter((x) => x.ready).length;
	const waitingPharmacy = allItems.filter((x) => x.kind === "PHARMACY" && !x.ready).length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-[#0056D2]",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-[#0056D2] text-white px-3 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sticky top-0 z-10",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => go("/hospital-nhis-desk"),
						className: "bg-white/15 rounded-lg px-2 py-1",
						children: "←"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-bold text-sm",
						children: "NHIS PENDING VETTING — GROUPED BULK"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => go("/hospital-nhis-desk"),
							className: "bg-white text-[#0056D2] px-3 py-1.5 rounded-full font-bold text-xs",
							children: "NHIS Desk"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => go("/hospital-pharmacy"),
							className: "bg-[#00A69C] text-[#0056D2] px-3 py-1.5 rounded-full font-bold text-xs",
							children: "Pharmacy"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => go("/hospital-billing"),
							className: "bg-white text-[#0056D2] px-3 py-1.5 rounded-full font-bold text-xs",
							children: "Billing →"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => go("/hospital-billing-approved"),
							className: "bg-amber-300 text-black px-3 py-1.5 rounded-full font-bold text-xs",
							children: "Approved Bills →"
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-amber-50 mx-2 mt-2 rounded-lg px-3 py-2 text-[11px] text-amber-800",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Flow:" }),
					" Lab / Radiology → straight to NHIS → back to Lab / Rad. Drugs → Pharmacy (store + cost) → NHIS approves → back to Pharmacy to dispense. NHIS writes ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "only vetting" }),
					" fields. Billing writes billing fields."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-white m-2 rounded-2xl p-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 lg:grid-cols-4 gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "border rounded-xl p-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[11px] text-gray-500",
										children: "Bulk Groups"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "font-black text-lg",
										children: [
											groups.length,
											" patients • ",
											allItems.length,
											" services"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-[11px] text-blue-600 font-bold",
										children: ["Ready: ", readyTotal]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "border rounded-xl p-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] text-gray-500",
									children: "Drugs Waiting Pharmacy"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-black text-lg",
									children: waitingPharmacy
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "border rounded-xl p-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] text-gray-500",
									children: "Drugs Ready (Pharmacy Sent)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-black text-lg",
									children: allItems.filter((x) => x.kind === "PHARMACY" && x.ready).length
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "border rounded-xl p-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] text-gray-500",
									children: "Lab / Radiology Direct"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-black text-lg",
									children: allItems.filter((x) => x.kind === "DIAGNOSTIC").length
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap gap-2 mt-3",
						children: [
							"all",
							"pharmacy-ready",
							"pharmacy-waiting",
							"lab",
							"radiology"
						].map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setFilter(f),
							className: `px-3 py-1.5 rounded-full text-xs font-bold border ${filter === f ? "bg-[#0056D2] text-white" : ""}`,
							children: f === "all" ? "All" : f === "pharmacy-ready" ? "Drugs Ready" : f === "pharmacy-waiting" ? "Waiting Pharmacy" : f === "lab" ? "Lab" : "Radiology"
						}, f))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col sm:flex-row sm:items-center justify-between gap-2 mt-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "font-bold text-sm",
							children: "PENDING VETTING — GROUPED BY PATIENT"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							value: search,
							onChange: (e) => setSearch(e.target.value),
							placeholder: "Search patient / MRN / HMO / NHIS ID / service...",
							className: "border rounded-full px-3 py-2 text-xs w-full sm:w-80"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4 mt-3",
						children: [
							filtered.map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "border rounded-xl overflow-hidden",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "bg-gray-50 p-3",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-col md:flex-row md:items-start justify-between gap-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "font-bold text-base",
													children: g.patient
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex flex-wrap gap-1.5 mt-1",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "bg-white border rounded-full px-2 py-0.5 text-[11px] font-bold",
															children: ["MRN: ", g.mrn || "—"]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "bg-blue-100 text-blue-800 rounded-full px-2 py-0.5 text-[11px] font-bold",
															children: [
																"HMO: ",
																g.hmo,
																" ",
																g.hmoPlan ? `(${g.hmoPlan})` : ""
															]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "bg-blue-50 text-[#0056D2] rounded-full px-2 py-0.5 text-[11px] font-bold",
															children: ["NHIS / Enrollee ID: ", g.nhis || "— NOT ATTACHED"]
														}),
														g.phone ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "bg-white border rounded-full px-2 py-0.5 text-[11px]",
															children: ["📞 ", g.phone]
														}) : null
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "text-[11px] text-gray-500 mt-1",
													children: [
														"Diagnosis: ",
														g.diagnosis,
														" • ",
														g.items.length,
														" service(s) • Ready: ",
														g.readyCount,
														" • Waiting Pharmacy: ",
														g.waitingCount,
														" • ",
														g.days,
														" day(s) • Ready Total: ",
														g.total > 0 ? `₦${g.total.toLocaleString()}` : "Tariff / To be billed"
													]
												})
											] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												disabled: busy === g.key,
												onClick: () => vetGroupReady(g),
												className: "bg-[#0056D2] text-white px-3 py-2 rounded-lg text-xs font-bold whitespace-nowrap",
												children: "✓ APPROVE ALL READY IN THIS BULK"
											})]
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "overflow-x-auto",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
											className: "w-full text-[11px] min-w-[720px]",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
												className: "text-left text-gray-500 border-t",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
														className: "p-2.5",
														children: "Service"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
														className: "p-2.5",
														children: "Dept / Status"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
														className: "p-2.5",
														children: "Amount / Pharmacy Note"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
														className: "p-2.5",
														children: "Reason of Denial"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
														className: "p-2.5",
														children: "Action"
													})
												]
											}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: g.items.map((it) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
												className: "border-t align-top",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
														className: "p-2.5",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: it.service }),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																className: "text-gray-500",
																children: ["PV-", String(it.id).slice(-8).toUpperCase()]
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "text-[10px] text-[#0056D2] font-bold",
																children: it.vetting ? `Vetting: ${it.vetting}` : ""
															})
														]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
														className: "p-2.5",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: it.dept }),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
															!it.ready ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "inline-block bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-bold mt-1",
																children: "⏳ Waiting Pharmacy Check"
															}) : it.kind === "PHARMACY" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "inline-block bg-[#00A69C] text-[#0056D2] px-2 py-0.5 rounded-full font-bold mt-1",
																children: "✓ Pharmacy Sent"
															}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "inline-block bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-bold mt-1",
																children: "Direct to NHIS"
															})
														]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
														className: "p-2.5 font-bold",
														children: [
															it.amount > 0 ? `₦${it.amount.toLocaleString()}` : "—",
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "text-gray-500 font-normal text-[10px]",
																children: it.pharmacyNote || ""
															})
														]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
														className: "p-2.5",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
															value: rejectReason[it.kind + it.id] || "",
															onChange: (e) => setRejectReason((s) => ({
																...s,
																[it.kind + it.id]: e.target.value
															})),
															placeholder: "Reason if denying this one...",
															className: "border rounded px-2 py-2 w-full text-[11px] min-w-[140px]"
														})
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
														className: "p-2.5",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
															className: "flex gap-1",
															children: it.ready ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
																disabled: busy === it.kind + it.id,
																onClick: () => vetOne(it, true),
																className: "bg-[#0056D2] text-white px-2.5 py-2 rounded font-bold text-[10px] whitespace-nowrap",
																children: "✓ APPROVE"
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
																disabled: busy === it.kind + it.id,
																onClick: () => vetOne(it, false),
																className: "bg-red-600 text-white px-2.5 py-2 rounded font-bold text-[10px] whitespace-nowrap",
																children: "✕ REJECT"
															})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "text-[10px] text-gray-400",
																children: "Locked — Pharmacy"
															})
														})
													})
												]
											}, it.kind + it.id)) })]
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "bg-gray-50 px-3 py-2 text-[11px]",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Bulk:" }),
											" ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												onClick: () => vetGroupReady(g),
												className: "bg-[#0056D2] text-white px-3 py-1 rounded font-bold",
												children: "✓ APPROVED — Approve all READY"
											}),
											" ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-gray-500",
												children: "To deny some: use ✕ REJECT per service with reason — rest stay approved. Partial approval."
											})
										]
									})
								]
							}, g.key)),
							filtered.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "border rounded-xl p-6 text-center text-gray-500",
								children: loading ? "Loading..." : "✓ Nothing pending."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-bold",
									children: "NHIS Desk Note (added to approvals)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: note,
									onChange: (e) => setNote(e.target.value),
									placeholder: "Approval note...",
									className: "w-full border rounded-lg px-2 py-2 text-xs mt-1"
								})]
							})
						]
					})
				]
			})
		]
	});
}
//#endregion
export { Page as component };
