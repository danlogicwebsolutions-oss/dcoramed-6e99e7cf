import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { w as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { a as useHospital } from "./use-hospital-D5MGPrJt.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-billing-approved-C5-T_5yN.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var HMO = (p) => p?.hmo_name || p?.hmo_company || p?.hmo_provider || p?.hmo_label || p?.hmo || p?.insurance_type || "NHIS";
var ENROLLEE = (p) => p?.hmo_enrollee_id || p?.nhis_id || p?.nhis_number || p?.hmo_reference || p?.dependant_hmo_id || "";
var MRN = (p) => p?.mrn || p?.file_no || "";
function Page() {
	const navigate = useNavigate();
	const hospitalId = useHospital().hospital?.id;
	const [rx, setRx] = (0, import_react.useState)([]);
	const [diag, setDiag] = (0, import_react.useState)([]);
	const [encs, setEncs] = (0, import_react.useState)([]);
	const [pats, setPats] = (0, import_react.useState)([]);
	const [search, setSearch] = (0, import_react.useState)("");
	const [from, setFrom] = (0, import_react.useState)("");
	const [to, setTo] = (0, import_react.useState)("");
	const [open, setOpen] = (0, import_react.useState)({});
	const [note, setNote] = (0, import_react.useState)({});
	const load = async () => {
		if (!hospitalId) return;
		const { data: pres } = await supabase.from("hospital_prescriptions").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(500);
		setRx(pres || []);
		const { data: d } = await supabase.from("hospital_diagnostic_orders").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(500);
		setDiag(d || []);
		const { data: e } = await supabase.from("hospital_encounters").select("*,patient:hospital_patients(*)").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(500);
		setEncs(e || []);
		const { data: pp } = await supabase.from("hospital_patients").select("*").eq("hospital_id", hospitalId).limit(500);
		setPats(pp || []);
	};
	(0, import_react.useEffect)(() => {
		load();
	}, [hospitalId]);
	const patMap = (0, import_react.useMemo)(() => {
		const m = {};
		pats.forEach((p) => m[p.id] = p);
		encs.forEach((e) => {
			if (e.patient) m[e.hospital_patient_id] = e.patient;
		});
		return m;
	}, [pats, encs]);
	const amt = (r) => Number(r.unit_price_kobo || r.price_kobo || 0) / 100 || Number(r.amount || r.total || 0) || 0;
	const groups = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		const add = (it, kind) => {
			const pat = patMap[it.hospital_patient_id || it.patient_id];
			const key = pat?.id || it.hospital_patient_id;
			if (!map.has(key)) map.set(key, {
				key,
				patient: pat?.full_name || "Patient",
				mrn: MRN(pat),
				hmo: HMO(pat),
				nhis: ENROLLEE(pat),
				phone: pat?.phone || "",
				plan: pat?.hmo_plan_type || "",
				principal: pat?.hmo_principal_name || "",
				items: [],
				visits: []
			});
			map.get(key).items.push({
				...it,
				kind
			});
		};
		rx.filter((r) => r.nhis_vetting_status === "approved" || ["approved_nhis", "vetted"].includes(String(r.status || ""))).forEach((r) => add(r, "DRUG"));
		diag.filter((d) => d.nhis_vetting_status === "approved" || ["approved_nhis", "vetted"].includes(String(d.status || ""))).forEach((d) => add(d, "LAB/RAD"));
		return [...map.values()].map((g) => {
			const visits = encs.filter((e) => e.hospital_patient_id === g.key).map((e) => ({
				id: e.id,
				date: e.created_at,
				stage: e.stage,
				complaint: e.chief_complaint,
				diagnosis: e.diagnosis || e.chief_complaint
			}));
			return {
				...g,
				visits,
				total: g.items.reduce((s, x) => s + amt(x), 0)
			};
		}).filter((g) => {
			if (search && !`${g.patient} ${g.mrn} ${g.hmo} ${g.nhis} ${g.phone}`.toLowerCase().includes(search.toLowerCase())) return false;
			if ((from || to) && !g.items.some((x) => {
				const d = String(x.created_at || "").slice(0, 10);
				return (!from || d >= from) && (!to || d <= to);
			})) return false;
			return true;
		});
	}, [
		rx,
		diag,
		encs,
		patMap,
		search,
		from,
		to
	]);
	const buildBill = async (g) => {
		const lines = g.items.map((x) => `${x.kind}: ${x.medication || x.test_name || x.tests || "Service"} - N${amt(x).toLocaleString()} - ${x.nhis_vetting_status || x.status}`).join("\n");
		const text = `VICAR SPECIALIST HOSPITAL - PATIENT BILL\nPatient: ${g.patient} | MRN: ${g.mrn} | HMO: ${g.hmo} (${g.plan}) | NHIS/Enrollee: ${g.nhis} | Phone: ${g.phone}\nVisits: ${g.visits.length} | Approved: ${g.items.length}\n\n${lines}\n\nTOTAL: N${g.total.toLocaleString()}\nNote: ${note[g.key] || ""}\n\nVisits:\n${g.visits.map((v) => `${String(v.date || "").slice(0, 10)} - ${v.stage} - ${v.complaint || v.diagnosis || ""}`).join("\n")}`;
		await navigator.clipboard.writeText(text).catch(() => {});
		alert("Bill copied - paste to WhatsApp / print.\n\n" + text.slice(0, 700));
	};
	const go = (to) => navigate({ to });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-[#0056D2]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-[#0056D2] text-white px-3 py-3 flex flex-col sm:flex-row justify-between gap-2 sticky top-0 z-10",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: () => go("/hospital-billing"),
					className: "bg-white/15 rounded-lg px-2 py-1",
					children: "←"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-bold text-sm",
					children: "APPROVED BILLS — Whole Bill + History + Visits"
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: () => go("/hospital-nhis-vetting"),
					className: "bg-white text-[#0056D2] px-3 py-1.5 rounded-full font-bold text-xs",
					children: "NHIS Vetting"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: () => go("/hospital-billing"),
					className: "bg-[#00A69C] text-[#0056D2] px-3 py-1.5 rounded-full font-bold text-xs",
					children: "Billing →"
				})]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-white m-2 rounded-2xl p-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-1 md:grid-cols-4 gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							value: search,
							onChange: (e) => setSearch(e.target.value),
							placeholder: "Search patient / MRN / HMO / NHIS ID / phone...",
							className: "border rounded-lg px-3 py-2 text-xs md:col-span-2"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "text-xs",
							children: ["From ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "date",
								value: from,
								onChange: (e) => setFrom(e.target.value),
								className: "border rounded px-2 py-1.5 w-full"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "text-xs",
							children: ["To ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "date",
								value: to,
								onChange: (e) => setTo(e.target.value),
								className: "border rounded px-2 py-1.5 w-full"
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-[11px] text-gray-500 mt-2",
					children: [groups.length, " approved patient(s) • Billing builds / sends bill from here. Rejected services NOT included."]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-3 mt-3",
					children: [groups.map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "border rounded-xl overflow-hidden",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-gray-50 p-3 flex flex-col md:flex-row justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-bold",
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
											className: "bg-blue-100 rounded-full px-2 py-0.5 text-[11px] font-bold",
											children: [
												"HMO: ",
												g.hmo,
												" ",
												g.plan ? `(${g.plan})` : ""
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "bg-[#00A69C] rounded-full px-2 py-0.5 text-[11px] font-bold",
											children: ["NHIS ID: ", g.nhis || "—"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "bg-white border rounded-full px-2 py-0.5 text-[11px]",
											children: ["📞 ", g.phone || "—"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "bg-amber-100 rounded-full px-2 py-0.5 text-[11px] font-bold",
											children: [
												"Visits: ",
												g.visits.length,
												" • Approved: ",
												g.items.length
											]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-[11px] text-gray-500 mt-1",
									children: ["Principal: ", g.principal || "—"]
								})
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-right",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "font-black text-lg",
									children: ["₦", g.total.toLocaleString()]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] text-gray-500",
									children: "Total Approved"
								})]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										onClick: () => setOpen((s) => ({
											...s,
											[g.key]: !s[g.key]
										})),
										className: "border px-3 py-1.5 rounded-lg text-xs font-bold",
										children: [open[g.key] ? "Hide" : "Show", " Whole Bill + History + Visits"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: note[g.key] || "",
										onChange: (e) => setNote((s) => ({
											...s,
											[g.key]: e.target.value
										})),
										placeholder: "Billing note...",
										className: "border rounded-lg px-2 py-1.5 text-xs flex-1 min-w-[180px]"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => buildBill(g),
										className: "bg-[#0056D2] text-white px-4 py-1.5 rounded-lg text-xs font-bold",
										children: "🧾 BUILD / COPY BILL → Send"
									})
								]
							}), open[g.key] && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3 grid md:grid-cols-2 gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-bold text-xs mb-1",
										children: "Whole Bill — Approved"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
										className: "w-full text-[11px]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
											className: "text-left text-gray-500",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
													className: "p-1",
													children: "Service"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
													className: "p-1",
													children: "Type"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
													className: "p-1",
													children: "Amount"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
													className: "p-1",
													children: "Vetting"
												})
											]
										}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: g.items.map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
											className: "border-t",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
													className: "p-1",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: x.medication || x.test_name || x.tests || "Service" }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "text-gray-500",
															children: [
																x.dosage || "",
																" x",
																x.quantity || 1,
																" • ",
																String(x.created_at || "").slice(0, 10)
															]
														})
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: "p-1",
													children: x.kind
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
													className: "p-1 font-bold",
													children: ["₦", amt(x).toLocaleString()]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
													className: "p-1",
													children: [
														x.nhis_vetting_status || x.status,
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-gray-500",
															children: x.nhis_vetting_reason || ""
														})
													]
												})
											]
										}, x.kind + x.id)) })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "font-black text-right mt-2",
										children: ["Total: ₦", g.total.toLocaleString()]
									})
								] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-bold text-xs mb-1",
									children: "Whole History + Visits"
								}), g.visits.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] text-gray-500",
									children: "No visits."
								}) : g.visits.map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "border rounded-lg p-2 mb-1 text-[11px]",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: String(v.date || "").slice(0, 10) }),
										" • ",
										v.stage,
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
										"Complaint: ",
										v.complaint || "—",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
										"Diagnosis: ",
										v.diagnosis || "—"
									]
								}, v.id))] })]
							})]
						})]
					}, g.key)), groups.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "border rounded-xl p-6 text-center text-gray-500",
						children: "No approved bills yet. Approve in NHIS Vetting first."
					})]
				})
			]
		})]
	});
}
//#endregion
export { Page as component };
