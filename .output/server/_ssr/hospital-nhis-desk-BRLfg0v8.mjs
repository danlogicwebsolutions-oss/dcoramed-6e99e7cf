import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-OIWeQEun.mjs";
import { C as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { a as useHospital } from "./use-hospital-BZOZAwVE.mjs";
import { n as needsPharmacyVetting } from "./pharmacy-workflow-Cokk5ZNc.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-nhis-desk-BRLfg0v8.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function NhisDesk() {
	const navigate = useNavigate();
	const hospitalId = useHospital().hospital?.id ?? null;
	const [tab, setTab] = (0, import_react.useState)("dashboard");
	(0, import_react.useEffect)(() => {
		if (tab === "vetting") navigate({ to: "/hospital-nhis-vetting" });
	}, [tab]);
	const [rx, setRx] = (0, import_react.useState)([]);
	const [encMap, setEncMap] = (0, import_react.useState)({});
	const [diag, setDiag] = (0, import_react.useState)([]);
	const [patMap, setPatMap] = (0, import_react.useState)({});
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [busy, setBusy] = (0, import_react.useState)(null);
	const [filterDept, setFilterDept] = (0, import_react.useState)("ALL");
	const load = async () => {
		if (!hospitalId) return;
		setLoading(true);
		const { data: pres } = await supabase.from("hospital_prescriptions").select("id,encounter_id,medication,dosage,quantity,unit_price_kobo,release_status,status,pharmacy_vetted_at,pharmacy_note,payer_type,copay_percent,preauth_code,batch_number,created_at").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(200);
		const { data: encs } = await supabase.from("hospital_encounters").select("id,stage,hospital_patient_id,patient:hospital_patients(mrn,full_name,nhis_id,hmo_name,hmo_provider)").eq("hospital_id", hospitalId).limit(200);
		const m = {};
		const pm = {};
		(encs || []).forEach((e) => {
			m[e.id] = e;
			if (e.patient) pm[e.hospital_patient_id] = e.patient;
		});
		setEncMap(m);
		const { data: pats } = await supabase.from("hospital_patients").select("id,mrn,full_name,nhis_id,hmo_name,hmo_provider").eq("hospital_id", hospitalId).limit(500);
		(pats || []).forEach((p) => {
			if (!pm[p.id]) pm[p.id] = p;
		});
		setPatMap(pm);
		setRx(pres || []);
		const { data: d } = await supabase.from("hospital_diagnostic_orders").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(200);
		setDiag(d || []);
		setLoading(false);
	};
	(0, import_react.useEffect)(() => {
		load();
	}, [hospitalId]);
	(0, import_react.useEffect)(() => {
		if (!hospitalId) return;
		const ch = supabase.channel("nhis-vetting").on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "hospital_prescriptions"
		}, () => load()).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "hospital_diagnostic_orders"
		}, () => load()).subscribe();
		return () => {
			supabase.removeChannel(ch);
		};
	}, [hospitalId]);
	const pendingRx = (0, import_react.useMemo)(() => rx.filter((r) => needsPharmacyVetting(r) || r.release_status === "awaiting_vetting" || r.status === "pending_nhis_approval"), [rx]);
	const pendingDiag = (0, import_react.useMemo)(() => diag.filter((d) => [
		"requested",
		"pending_vetting",
		"pending",
		"pending_nhis_approval",
		"awaiting_vetting"
	].includes(String(d.status || "").toLowerCase())), [diag]);
	const pendingAll = (0, import_react.useMemo)(() => [...pendingRx.map((r) => ({
		...r,
		_kind: "PHARMACY",
		_dept: "PHARMACY",
		_service: r.medication
	})), ...pendingDiag.map((d) => {
		const pat = patMap[d.hospital_patient_id] || patMap[d.patient_id];
		const isPrivate = !pat?.hmo_name || String(pat.hmo_name).toLowerCase() === "private";
		return {
			...d,
			_kind: "DIAGNOSTIC",
			_dept: String(d.order_kind || "").toLowerCase() === "scan" ? "RADIOLOGY" : "LAB",
			_service: Array.isArray(d.tests) ? d.tests.join(", ") : d.tests || d.test_name || d.service || "Diagnostic",
			_patient: pat,
			_isPrivate: isPrivate
		};
	})].filter((r) => r._kind === "PHARMACY" ? true : !r._isPrivate), [
		pendingRx,
		pendingDiag,
		patMap
	]);
	const filtered = filterDept === "ALL" ? pendingAll : pendingAll.filter((r) => r._dept === filterDept);
	const approveRx = async (r) => {
		setBusy(r.id);
		const { error } = await supabase.from("hospital_prescriptions").update({
			pharmacy_vetted_at: (/* @__PURE__ */ new Date()).toISOString(),
			pharmacy_note: "Approved by NHIS Desk - sent to Billing",
			release_status: "awaiting_bill",
			status: "pending"
		}).eq("id", r.id);
		if (error) alert(error.message);
		else await load();
		setBusy(null);
	};
	const rejectRx = async (r) => {
		const reason = prompt("Reject reason? (shown to Doctor + Pharmacy)", "Not covered by NHIS / HMO");
		if (!reason) return;
		setBusy(r.id);
		const { error } = await supabase.from("hospital_prescriptions").update({
			status: "rejected_nhis",
			pharmacy_note: reason
		}).eq("id", r.id);
		if (error) alert(error.message);
		else await load();
		setBusy(null);
	};
	const approveDiag = async (r) => {
		setBusy(r.id);
		const { error } = await supabase.from("hospital_diagnostic_orders").update({
			status: "approved",
			release_status: "awaiting_bill",
			vetted_at: (/* @__PURE__ */ new Date()).toISOString(),
			vetting_note: "Approved by NHIS Desk"
		}).eq("id", r.id);
		if (error) alert(error.message);
		else await load();
		setBusy(null);
	};
	const rejectDiag = async (r) => {
		const reason = prompt("Reject reason? (shown to Doctor + Lab/Radiology)", "Not covered by NHIS / HMO");
		if (!reason) return;
		setBusy(r.id);
		const { error } = await supabase.from("hospital_diagnostic_orders").update({
			status: "rejected_nhis",
			vetting_note: reason
		}).eq("id", r.id);
		if (error) alert(error.message);
		else await load();
		setBusy(null);
	};
	const tabs = [
		["vetting", "🔍 Vetting (Real Queue)"],
		["dashboard", "📊 Dashboard"],
		["eligibility", "✅ Eligibility"],
		["preauth", "📝 Pre-Auth"],
		["claims", "📋 Claims"],
		["hmo", "🏥 HMO List"],
		["copay", "💳 Copay"],
		["reports", "📈 Reports"]
	];
	const counts = {
		PHARMACY: pendingAll.filter((r) => r._dept === "PHARMACY").length,
		LAB: pendingAll.filter((r) => r._dept === "LAB").length,
		RADIOLOGY: pendingAll.filter((r) => r._dept === "RADIOLOGY").length
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "w-full max-w-none min-w-0 overflow-x-hidden bg-[#eef2f2] p-2 sm:p-3 text-[13px]",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "w-full flex flex-wrap justify-between gap-2 items-center bg-white rounded-xl px-4 py-3 border shadow-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "font-bold",
					children: ["NHIS Desk ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-normal text-gray-500",
						children: "| Real Vetting Gate"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-[11px] text-gray-500",
					children: "Doctor → NHIS Vetting → Billing → Lab / Pharmacy / Radiology → Service. Nothing skips vetting."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => navigate({ to: "/hospital-billing" }),
						className: "text-xs bg-[#0056D2] text-white rounded-lg px-3 py-1.5",
						children: "→ Billing Dashboard"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: load,
						className: "text-xs border rounded-lg px-3 py-1.5",
						children: "↻ Refresh"
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex gap-2 mt-3 overflow-x-auto pb-1",
				children: tabs.map(([id, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: () => setTab(id),
					className: `shrink-0 px-4 py-2 rounded-full text-xs font-bold border ${tab === id ? "bg-[#0056D2] text-white" : "bg-white"}`,
					children: label
				}, id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-2 xl:grid-cols-4 gap-3 mt-3",
				children: [
					["⏳ Pending Vetting", `${pendingAll.length}`],
					["💊 Pharmacy", `${counts.PHARMACY}`],
					["🧪 Lab", `${counts.LAB}`],
					["📻 Radiology", `${counts.RADIOLOGY}`]
				].map(([l, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-white rounded-xl p-4 border shadow-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-[11px] text-gray-500",
						children: l
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "font-black text-xl",
						children: v
					})]
				}, l))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-white rounded-xl p-4 border shadow-sm mt-3",
				children: [
					tab === "vetting" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2 items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "font-bold text-[15px]",
								children: "🔍 Vetting — Approve Before Service"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex gap-1",
								children: [
									"ALL",
									"PHARMACY",
									"LAB",
									"RADIOLOGY"
								].map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => setFilterDept(d),
									className: `px-3 py-1.5 rounded-full text-xs font-bold border ${filterDept === d ? "bg-[#0056D2] text-white" : "bg-white"}`,
									children: d
								}, d))
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-gray-500 mt-1",
							children: [
								"Approve = goes to Billing → then Dept sees it. Reject = goes back to Doctor, Dept never sees it. ",
								loading ? "Loading real queue..." : "",
								" ",
								!hospitalId ? "No hospital selected." : ""
							]
						}),
						filtered.length === 0 && !loading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-gray-500 mt-3 bg-blue-50 border border-blue-100 rounded-xl p-3",
							children: "✓ Nothing pending. All NHIS requests vetted. (Private patients skip vetting and go straight to Billing)"
						}),
						filtered.map((r) => {
							const enc = encMap[r.encounter_id];
							const pat = r._patient || enc?.patient;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap justify-between gap-2 border rounded-xl p-3 mt-2 text-xs bg-amber-50",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-bold bg-white border px-2 py-0.5 rounded-full",
										children: r._dept
									}),
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: pat?.full_name || "Patient" }),
									" — ",
									pat?.mrn || "",
									" • ",
									pat?.hmo_name || pat?.hmo_provider || r.payer_type || "NHIS",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
										r._service,
										" ",
										r.dosage ? `• ${r.dosage}` : "",
										" ",
										r.quantity ? `× ${r.quantity}` : ""
									] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-gray-500",
										children: [
											r.unit_price_kobo ? `₦${(r.unit_price_kobo / 100).toLocaleString()} • ${(() => {
												const _h = String(pat?.hmo_name || pat?.hmo_provider || r.payer_type || "").toLowerCase();
												return _h.includes("nhis") || _h.includes("nhia") ? "Copay 10%: ₦" + (r.unit_price_kobo * (r.quantity || 1) * .1 / 100).toLocaleString() : "Requires Pre-Auth";
											})()} • ` : "",
											" ",
											new Date(r.created_at).toLocaleString(),
											" • Status: ",
											r.status,
											" / ",
											r.release_status || "-"
										]
									})
								] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-2 items-start",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										disabled: busy === r.id,
										onClick: () => r._kind === "PHARMACY" ? approveRx(r) : approveDiag(r),
										className: "bg-[#00A69C] text-white px-3 py-1.5 rounded-lg font-bold",
										children: "✓ Approve → Billing"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										disabled: busy === r.id,
										onClick: () => r._kind === "PHARMACY" ? rejectRx(r) : rejectDiag(r),
										className: "bg-red-600 text-white px-3 py-1.5 rounded-lg font-bold",
										children: "✕ Reject"
									})]
								})]
							}, r._kind + r.id);
						})
					] }),
					tab === "dashboard" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "font-bold",
							children: "NHIS Desk Dashboard"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-gray-500 mt-1",
							children: [
								"Pending: ",
								pendingAll.length,
								" • Pharmacy: ",
								counts.PHARMACY,
								" • Lab: ",
								counts.LAB,
								" • Radiology: ",
								counts.RADIOLOGY,
								". Approve in Vetting tab."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => navigate({ to: "/hospital-nhis-vetting" }),
							className: "mt-3 bg-[#0056D2] text-white px-4 py-2 rounded-lg text-xs font-bold",
							children: "Open Vetting Queue →"
						})
					] }),
					tab === "eligibility" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "font-bold",
						children: "✅ Eligibility"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-gray-500 mt-1",
						children: "Patient HMO comes from hospital_patients.hmo_name / nhis_id in the vetting rows above."
					})] }),
					tab === "preauth" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "font-bold",
							children: "📝 Pre-Authorization"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-gray-500 mt-1",
							children: "Pre-auth is the same vetting gate, before service. Approve here = pre-auth approved."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => navigate({ to: "/hospital-nhis-vetting" }),
							className: "mt-2 bg-[#0056D2] text-white px-4 py-2 rounded-lg text-xs font-bold",
							children: "Go to Vetting →"
						})
					] }),
					tab === "claims" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "font-bold",
						children: "📋 Claims"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-gray-500 mt-1",
						children: "Claims are built from approved + billed + dispensed / completed prescriptions & diagnostics."
					})] }),
					tab === "hmo" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "font-bold",
						children: "🏥 HMO List"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-2 gap-2 mt-3 text-xs",
						children: [
							"NHIS / NHIA",
							"Hygeia",
							"Avon",
							"Reliance",
							"AXA Mansard",
							"Leadway",
							"Total Health Trust",
							"Clearline"
						].map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "border rounded-xl p-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "font-bold",
								children: h
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-gray-500",
								children: (() => {
									return h.toLowerCase().includes("nhis") || h.toLowerCase().includes("nhia") ? "Active • Copay 10%" : "Active • Requires Pre-Auth / Approval — Copay per plan";
								})()
							})]
						}, h))
					})] }),
					tab === "copay" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "font-bold",
							children: "💳 Copay"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-gray-500 mt-1",
							children: "Copay is collected in Billing after NHIS approves. See Billing Dashboard."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => navigate({ to: "/hospital-billing" }),
							className: "mt-3 bg-[#0056D2] text-white px-4 py-2 rounded-lg text-xs font-bold",
							children: "Open Billing →"
						})
					] }),
					tab === "reports" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "font-bold",
						children: "📈 Reports"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-gray-500 mt-1",
						children: [
							"Pending: ",
							pendingAll.length,
							" • Total prescriptions: ",
							rx.length,
							" • Total diagnostics: ",
							diag.length
						]
					})] })
				]
			})
		]
	});
}
//#endregion
export { NhisDesk as component };
