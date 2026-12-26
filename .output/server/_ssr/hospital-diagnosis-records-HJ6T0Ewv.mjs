import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { En as ExternalLink, J as Search, Rt as MapPin, kr as ArrowLeft, tr as ChartColumn } from "../_libs/lucide-react.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as CardContent, t as Card } from "./card-C-lmQ_lA.mjs";
import { a as useHospital } from "./use-hospital-D5MGPrJt.mjs";
import { t as HospitalPortalShell } from "./portal-shell-CyNoSeEL.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-diagnosis-records-HJ6T0Ewv.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function DiagnosisRecordsPage() {
	const ctx = useHospital();
	const hospitalId = ctx.hospital?.id;
	const hospitalName = ctx.hospital?.name || "Abuja-Med";
	const params = new URLSearchParams(window.location.search);
	const scope = params.get("scope") || "hospital";
	const filterParam = params.get("filter") || "all";
	const [rows, setRows] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [search, setSearch] = (0, import_react.useState)("");
	const [filter, setFilter] = (0, import_react.useState)(filterParam);
	const now = /* @__PURE__ */ new Date();
	const monthOptions = (0, import_react.useMemo)(() => {
		const arr = [];
		for (let i = 0; i < 6; i++) {
			const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
			const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
			const label = d.toLocaleString("en-NG", {
				month: "long",
				year: "numeric"
			});
			arr.push({
				key,
				label
			});
		}
		return arr;
	}, []);
	const [monthKey, setMonthKey] = (0, import_react.useState)(monthOptions[0].key);
	const [showAllMonths, setShowAllMonths] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		(async () => {
			setLoading(true);
			let q = supabase.from("hospital_diagnoses").select("*").order("created_at", { ascending: false }).limit(5e3);
			if (scope === "hospital" && hospitalId) q = q.eq("hospital_id", hospitalId);
			const { data } = await q;
			let list = data || [];
			const pid = params.get("patient");
			if (scope === "patient" && pid) list = list.filter((r) => r.hospital_patient_id === pid);
			setRows(list);
			setLoading(false);
		})();
	}, [hospitalId, scope]);
	const rowsInMonth = (0, import_react.useMemo)(() => {
		if (showAllMonths) return rows;
		return rows.filter((r) => {
			if (!r.created_at) return false;
			const d = new Date(r.created_at);
			return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}` === monthKey;
		});
	}, [
		rows,
		monthKey,
		showAllMonths
	]);
	const total = rowsInMonth.length;
	const male = rowsInMonth.filter((r) => String(r.gender_group || r.patient_gender || "").toLowerCase().startsWith("m")).length;
	const female = rowsInMonth.filter((r) => String(r.gender_group || r.patient_gender || "").toLowerCase().startsWith("f")).length;
	const children = rowsInMonth.filter((r) => r.age_group === "child" || r.patient_age != null && Number(r.patient_age) < 18).length;
	const antenatal = rowsInMonth.filter((r) => String(r.diagnosis_name || r.description || r.category || "").toLowerCase().match(/antenatal|pregnan|anc|obstetric|z34|o00|o99/)).length;
	const pct = (n) => total ? Math.round(n / total * 100) : 0;
	const trending = (0, import_react.useMemo)(() => {
		const c = {};
		rowsInMonth.forEach((r) => {
			const k = r.diagnosis_name || r.description || "Unknown";
			c[k] = (c[k] || 0) + 1;
		});
		return Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([name, count]) => ({
			name,
			count,
			pct: total ? Math.round(count / total * 100) : 0
		}));
	}, [rowsInMonth, total]);
	const chartData = (0, import_react.useMemo)(() => {
		const weeks = [
			"W1",
			"W2",
			"W3",
			"W4",
			"W5",
			"W6"
		];
		const sorted = [...rowsInMonth].sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
		const perWeek = weeks.map((_, i) => {
			const start = Math.floor(sorted.length / 6 * i);
			const end = Math.floor(sorted.length / 6 * (i + 1));
			return sorted.slice(start, end).length;
		});
		return weeks.map((w, i) => ({
			w,
			actual: perWeek[i] || 0,
			predicted: Math.round((perWeek[i] || 0) * 1.18 + (trending[0]?.count || 0) * .3)
		}));
	}, [rowsInMonth, trending]);
	const maxChart = Math.max(10, ...chartData.map((d) => Math.max(d.actual, d.predicted)));
	const filtered = rowsInMonth.filter((r) => {
		if (filter === "male") return String(r.gender_group || r.patient_gender || "").toLowerCase().startsWith("m");
		if (filter === "female") return String(r.gender_group || r.patient_gender || "").toLowerCase().startsWith("f");
		if (filter === "children") return r.age_group === "child" || Number(r.patient_age) < 18;
		if (filter === "antenatal") return String(r.diagnosis_name || r.description || "").toLowerCase().match(/antenatal|pregnan/);
		if (filter === "all") return true;
		return String(r.diagnosis_name || r.description || "").toLowerCase().includes(filter.toLowerCase());
	}).filter((r) => !search || String(r.diagnosis_name || r.description || r.icd10_code || "").toLowerCase().includes(search.toLowerCase()));
	const topDx = trending[0]?.name || "Malaria";
	const secondDx = trending[1]?.name || "Influenza";
	const thirdDx = trending[2]?.name || "Actualized Cases";
	const monthLabel = monthOptions.find((m) => m.key === monthKey)?.label || monthKey;
	const heatSize = Math.min(120, 40 + (trending[0]?.count || 0) * 18);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HospitalPortalShell, {
		ctx,
		title: "AI Health Predict",
		description: "Diagnosis Statistics & Trend",
		allowed: [
			"hospital_admin",
			"hospital_it",
			"doctor",
			"hospital_doctor"
		],
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap justify-between items-center gap-2 bg-white rounded-2xl px-4 py-3 shadow border",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "font-black text-[15px]",
						children: [hospitalName, " | AI Health Predict"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 text-[11px] font-bold text-slate-500",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								value: showAllMonths ? "ALL" : monthKey,
								onChange: (e) => {
									if (e.target.value === "ALL") setShowAllMonths(true);
									else {
										setShowAllMonths(false);
										setMonthKey(e.target.value);
									}
								},
								className: "border rounded-full px-2 py-1 bg-white text-[12px] font-black",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "ALL",
									children: "All Months"
								}), monthOptions.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: m.key,
									children: m.label
								}, m.key))]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "bg-blue-50 text-[#0056D2] px-2 py-1 rounded-full",
								children: [
									showAllMonths ? "All Months" : monthLabel,
									" • ",
									total,
									" diagnoses"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								variant: "outline",
								className: "rounded-full h-8 text-[11px]",
								onClick: () => window.location.href = "/hospital-doctor-dashboard",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-3 h-3 mr-1" }), " Back to Doctor"]
							})
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid lg:grid-cols-12 gap-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "lg:col-span-3 space-y-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
								className: "rounded-2xl overflow-hidden border-0 shadow-lg bg-gradient-to-br from-white to-cyan-50",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
									className: "p-4",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-black text-[13px]",
											children: "Predictive Health Model For the Month"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-[10px] text-slate-500 mt-0.5",
											children: [
												"Showing only: ",
												showAllMonths ? "All Months" : monthLabel,
												" • Projected bed-space, beds project to increase the month."
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex gap-2 mt-2 text-[10px] font-bold flex-wrap",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "flex items-center gap-1",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-2 h-2 rounded-full bg-red-500" }),
														" ",
														topDx
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "flex items-center gap-1",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-2 h-2 rounded-full bg-blue-500" }),
														" ",
														secondDx
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "flex items-center gap-1",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-2 h-2 rounded-full bg-amber-500" }),
														" ",
														thirdDx
													]
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-3 h-[110px] relative",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
												viewBox: "0 0 300 110",
												className: "w-full h-full",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
														d: chartData.map((d, i) => `${i === 0 ? "M" : "L"} ${i * 60} ${110 - d.predicted / maxChart * 90}`).join(" "),
														fill: "none",
														stroke: "#f43f5e",
														strokeWidth: "2.5"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
														d: chartData.map((d, i) => `${i === 0 ? "M" : "L"} ${i * 60} ${110 - d.actual / maxChart * 90}`).join(" "),
														fill: "none",
														stroke: "#06b6d4",
														strokeWidth: "2.5"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
														d: `${chartData.map((d, i) => `${i === 0 ? "M" : "L"} ${i * 60} ${110 - d.predicted / maxChart * 90}`).join(" ")} L 300 110 L 0 110 Z`,
														fill: "#f43f5e",
														opacity: "0.12"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
														d: `${chartData.map((d, i) => `${i === 0 ? "M" : "L"} ${i * 60} ${110 - d.actual / maxChart * 90}`).join(" ")} L 300 110 L 0 110 Z`,
														fill: "#06b6d4",
														opacity: "0.12"
													})
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex justify-between text-[9px] text-slate-400 -mt-1",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "W1" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "W2" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "W3" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "W4" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "W5" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "W6" })
												]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex gap-3 mt-2 text-[10px] font-bold",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "flex items-center gap-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-2 h-2 rounded-full bg-rose-500" }), " Predicted Risk"]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "flex items-center gap-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-2 h-2 rounded-full bg-cyan-500" }), " Actualized Cases"]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-[10px] text-slate-500 mt-2",
											children: [
												"Predicted: ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
													className: "text-rose-600",
													children: chartData.reduce((s, d) => s + d.predicted, 0)
												}),
												" • Actual: ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
													className: "text-cyan-700",
													children: total
												}),
												" • Trend: ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [
													trending[0]?.name || "—",
													" ",
													trending[0]?.pct || 0,
													"%"
												] })
											]
										})
									]
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
								className: "rounded-2xl overflow-hidden border-0 shadow-lg bg-gradient-to-br from-white to-cyan-50",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
									className: "p-4",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex justify-between",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "font-black text-[13px]",
												children: "Population Health Pulse"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-slate-300 text-xs",
												children: "⊕"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-[10px] text-slate-500",
											children: [
												"Real-time movement for ",
												showAllMonths ? "all months" : monthLabel,
												"."
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "relative w-[170px] h-[170px] mx-auto my-3",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
													viewBox: "0 0 100 100",
													className: "w-full h-full -rotate-90",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
															cx: "50",
															cy: "50",
															r: "38",
															fill: "none",
															stroke: "#e2e8f0",
															strokeWidth: "10"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
															cx: "50",
															cy: "50",
															r: "38",
															fill: "none",
															stroke: "#ec4899",
															strokeWidth: "10",
															strokeDasharray: `${pct(male) * 2.38} 238`,
															strokeDashoffset: "0"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
															cx: "50",
															cy: "50",
															r: "30",
															fill: "none",
															stroke: "#22d3ee",
															strokeWidth: "8",
															strokeDasharray: `${pct(female) * 1.88} 188`,
															strokeDashoffset: "-20"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
															cx: "50",
															cy: "50",
															r: "22",
															fill: "none",
															stroke: "#a78bfa",
															strokeWidth: "8",
															strokeDasharray: `${pct(children) * 1.38} 138`,
															strokeDashoffset: "-40"
														})
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "absolute inset-0 grid place-items-center text-center",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "font-black text-lg leading-none",
														children: total
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-[9px] text-slate-500",
														children: "Total Dx"
													})] })
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "absolute -left-2 top-2 text-[10px] font-black",
													children: [
														"Male",
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", {
															className: "text-pink-600",
															children: [
																pct(male),
																"% • ",
																male
															]
														})
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "absolute -right-2 top-2 text-[10px] font-black text-right",
													children: [
														"Female",
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", {
															className: "text-cyan-600",
															children: [
																pct(female),
																"% • ",
																female
															]
														})
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "absolute -left-2 bottom-1 text-[10px] font-black",
													children: [
														"Children",
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", {
															className: "text-violet-600",
															children: [
																pct(children),
																"% • ",
																children
															]
														})
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "absolute -right-2 bottom-1 text-[10px] font-black text-right",
													children: [
														"Antenatal",
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", {
															className: "text-emerald-600",
															children: [
																pct(antenatal),
																"% • ",
																antenatal
															]
														})
													]
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "grid grid-cols-4 gap-1 mt-3 text-center",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													onClick: () => setFilter("male"),
													className: "bg-blue-50 rounded-lg py-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-[9px] font-bold text-slate-500",
														children: "MALE"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "font-black",
														children: male
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													onClick: () => setFilter("female"),
													className: "bg-pink-50 rounded-lg py-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-[9px] font-bold text-slate-500",
														children: "FEMALE"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "font-black",
														children: female
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													onClick: () => setFilter("children"),
													className: "bg-amber-50 rounded-lg py-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-[9px] font-bold text-slate-500",
														children: "CHILDREN"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "font-black",
														children
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													onClick: () => setFilter("antenatal"),
													className: "bg-emerald-50 rounded-lg py-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-[9px] font-bold text-slate-500",
														children: "ANTENATAL"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "font-black",
														children: antenatal
													})]
												})
											]
										})
									]
								})
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "lg:col-span-6",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
								className: "rounded-2xl overflow-hidden border-0 shadow-lg bg-gradient-to-br from-white to-cyan-100 h-full",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
									className: "p-4 h-full flex flex-col",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex justify-between",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "font-black text-[14px]",
												children: "Diagnostic Heatmap & Pathogen Genome Tracing"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-slate-300",
												children: "⚙️"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-[10px] text-slate-500",
											children: [
												"Real map — ",
												hospitalName,
												" • ",
												showAllMonths ? "All Months" : monthLabel,
												" • Bigger red = more cases of ",
												topDx
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-1 gap-3 mt-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex-1 relative rounded-2xl overflow-hidden min-h-[340px] bg-[#dbeafe] border border-blue-100",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
														viewBox: "0 0 400 260",
														className: "w-full h-[340px] block",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
																width: "400",
																height: "260",
																fill: "#dbeafe"
															}),
															Array.from({ length: 9 }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
																x1: i * 50,
																y1: "0",
																x2: i * 50,
																y2: "260",
																stroke: "#bfdbfe",
																strokeWidth: "0.5"
															}, "v" + i)),
															Array.from({ length: 6 }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
																x1: "0",
																y1: i * 50,
																x2: "400",
																y2: i * 50,
																stroke: "#bfdbfe",
																strokeWidth: "0.5"
															}, "h" + i)),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
																d: "M170 60 L230 55 L260 80 L250 130 L220 175 L185 180 L165 140 L155 100 Z",
																fill: "#d1fae5",
																stroke: "#10b981",
																strokeWidth: "1.5"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
																d: "M175 105 L210 100 L220 125 L200 145 L178 135 Z",
																fill: "#fef3c7",
																stroke: "#f59e0b",
																strokeWidth: "1.5"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
																d: "M40 50 L110 45 L125 90 L90 120 L45 95 Z",
																fill: "#e0e7ff",
																stroke: "#a5b4fc",
																strokeWidth: "1"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
																d: "M260 50 L340 45 L350 90 L300 115 L265 90 Z",
																fill: "#e0e7ff",
																stroke: "#a5b4fc",
																strokeWidth: "1"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
																d: "M50 140 L120 135 L130 180 L80 200 L45 175 Z",
																fill: "#e0e7ff",
																stroke: "#a5b4fc",
																strokeWidth: "1"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
																d: "M280 140 L350 135 L360 180 L310 200 L285 175 Z",
																fill: "#e0e7ff",
																stroke: "#a5b4fc",
																strokeWidth: "1"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
																cx: "198",
																cy: "122",
																r: heatSize / 2,
																fill: "#ef4444",
																opacity: "0.25"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
																cx: "198",
																cy: "122",
																r: heatSize / 3,
																fill: "#f97316",
																opacity: "0.35"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
																cx: "198",
																cy: "122",
																r: "14",
																fill: "#dc2626",
																opacity: "0.7"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
																cx: "198",
																cy: "122",
																r: "6",
																fill: "#dc2626",
																stroke: "white",
																strokeWidth: "2"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
																cx: "150",
																cy: "90",
																r: "8",
																fill: "#f59e0b",
																opacity: "0.5"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
																cx: "240",
																cy: "150",
																r: "10",
																fill: "#f59e0b",
																opacity: "0.4"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
																cx: "110",
																cy: "170",
																r: "6",
																fill: "#06b6d4",
																opacity: "0.4"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
																x: "198",
																y: "100",
																textAnchor: "middle",
																fontSize: "10",
																fontWeight: "800",
																fill: "#1e293b",
																children: "ABUJA"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("text", {
																x: "198",
																y: "155",
																textAnchor: "middle",
																fontSize: "8",
																fontWeight: "700",
																fill: "#dc2626",
																children: [
																	topDx,
																	" • ",
																	trending[0]?.count || 0,
																	" cases"
																]
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
																x: "12",
																y: "20",
																fontSize: "8",
																fontWeight: "700",
																fill: "#64748b",
																children: "WORLD MAP • NIGERIA"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
																x: "388",
																y: "250",
																textAnchor: "end",
																fontSize: "7",
																fill: "#94a3b8",
																children: "9.0765°N, 7.3986°E"
															})
														]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "absolute top-2 left-2 bg-white/95 rounded-full px-3 py-1 text-[11px] font-black shadow flex items-center gap-1",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "w-3 h-3 text-red-600" }),
															" Abuja • ",
															hospitalName
														]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "absolute bottom-2 left-2 right-2 flex justify-between gap-2",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "bg-white/95 px-2 py-1 rounded-full text-[10px] font-bold shadow",
															children: [
																"🔥 ",
																topDx,
																" • ",
																trending[0]?.count || 0,
																" cases in ",
																showAllMonths ? "all months" : monthLabel
															]
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
															href: "https://www.google.com/maps/search/?api=1&query=Abuja+Nigeria",
															target: "_blank",
															rel: "noreferrer",
															className: "bg-[#0056D2] text-white px-2 py-1 rounded-full text-[10px] font-bold shadow flex items-center gap-1",
															children: ["Open in Google Maps ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "w-3 h-3" })]
														})]
													})
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "w-[110px] shrink-0 bg-white/70 rounded-2xl p-2 hidden md:block",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-[10px] font-black text-center",
														children: "Genome Trace"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "mt-2 space-y-1",
														children: trending.slice(0, 6).map((t, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "flex items-center gap-1",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "text-[8px] w-4 text-slate-400",
																children: i + 1
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																className: "h-[6px] rounded-full bg-gradient-to-r from-orange-400 to-cyan-400",
																style: { width: `${Math.max(12, t.pct * 2)}%` }
															})]
														}, t.name))
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "text-[9px] text-slate-500 mt-2 text-center",
														children: [
															topDx,
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
															"Genome Trace",
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
															showAllMonths ? "All Months" : monthLabel
														]
													})
												]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-wrap gap-2 mt-3",
											children: [trending.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												onClick: () => setFilter(t.name),
												className: `text-[11px] font-bold px-3 py-1.5 rounded-full border ${filter === t.name ? "bg-[#0056D2] text-white" : "bg-white"}`,
												children: [
													t.name,
													" • ",
													t.count,
													" (",
													t.pct,
													"%)"
												]
											}, t.name)), trending.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-[11px] text-slate-500",
												children: [
													"No diagnoses in ",
													showAllMonths ? "all months" : monthLabel,
													" — save one from Doctor Dashboard to see heat."
												]
											})]
										})
									]
								})
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "lg:col-span-3 space-y-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
								className: "rounded-2xl overflow-hidden border-0 shadow-lg bg-gradient-to-br from-white to-cyan-50",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
									className: "p-4",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-black text-[13px]",
											children: "Global Health Synapse"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[10px] text-slate-500",
											children: "Global health epidemiological: Real-time data stream, collaboration hub."
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "relative h-[130px] bg-cyan-50 rounded-xl mt-2 overflow-hidden flex items-center justify-center",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "absolute top-1 left-2 text-[10px] font-black",
													children: "WHO"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "absolute top-1 right-2 text-[10px] font-black",
													children: "CDC Africa"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "absolute bottom-1 left-2 text-[10px] font-black",
													children: "WRO"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "absolute bottom-1 right-2 text-[10px] font-black",
													children: "CDC Africa"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-[28px]",
													children: "🌍"
												})
											]
										})
									]
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
								className: "rounded-2xl overflow-hidden border-0 shadow-lg bg-gradient-to-br from-white to-cyan-50",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
									className: "p-4",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-black text-[13px]",
											children: "Resource Allocation Optimizer"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[10px] text-slate-500",
											children: "Suggest beds and staff allocation from assigned based on prediction."
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-3 space-y-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex justify-between text-[10px] font-bold",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Hospital Beds" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [Math.min(100, total * 2), "%"] })]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "h-2 bg-slate-100 rounded-full overflow-hidden",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "h-full bg-green-400",
														style: { width: `${Math.min(100, Math.max(10, total * 2))}%` }
													})
												})] }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex justify-between text-[10px] font-bold",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Hospital Net" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [pct(male), "%"] })]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "h-2 bg-slate-100 rounded-full overflow-hidden",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "h-full bg-red-400",
														style: { width: `${Math.max(10, pct(male))}%` }
													})
												})] }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex justify-between text-[10px] font-bold",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Staff Need" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [pct(children) + 20, "%"] })]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "h-2 bg-slate-100 rounded-full overflow-hidden",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "h-full bg-violet-500",
														style: { width: `${Math.min(100, pct(children) + 20)}%` }
													})
												})] })
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-[10px] mt-2 bg-amber-50 rounded-lg p-2",
											children: [
												"💡 If ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: topDx }),
												" keeps rising, add ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [Math.ceil((trending[0]?.count || 0) / 5), " bed(s)"] }),
												" + ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "1 nurse" }),
												" this week."
											]
										})
									]
								})
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
					className: "rounded-2xl shadow border",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap justify-between gap-2 items-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "font-black text-[14px] flex items-center gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartColumn, { className: "w-4 h-4 text-[#0056D2]" }),
									" Diagnosis Records — ",
									filter === "all" ? "All" : filter,
									" (",
									filtered.length,
									") • ",
									scope,
									" • ",
									showAllMonths ? "All Months" : monthLabel
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										value: search,
										onChange: (e) => setSearch(e.target.value),
										placeholder: "Search diagnosis / ICD…",
										className: "h-8 w-[220px] rounded-full pl-8 text-xs"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "outline",
									className: "rounded-full h-8 text-xs",
									onClick: () => setFilter("all"),
									children: "Clear Filter"
								})]
							})]
						}), loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "py-10 text-center text-sm text-slate-500",
							children: "Loading…"
						}) : filtered.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "py-10 text-center text-sm text-slate-500",
							children: [
								"No records for ",
								showAllMonths ? "all months" : monthLabel,
								" / this filter. Save a diagnosis from Doctor Dashboard in that month."
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "overflow-x-auto mt-3",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
								className: "w-full text-[12px]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
									className: "bg-slate-50 text-left",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "p-2",
											children: "Date"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "p-2",
											children: "Diagnosis"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "p-2",
											children: "ICD-10"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "p-2",
											children: "Gender"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "p-2",
											children: "Age"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "p-2",
											children: "Severity"
										})
									]
								}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: filtered.slice(0, 100).map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
									className: "border-t",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-2",
											children: new Date(r.created_at).toLocaleDateString()
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-2 font-bold",
											children: r.diagnosis_name || r.description
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-2 font-mono",
											children: r.icd10_code || "—"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-2",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
												variant: "outline",
												className: "text-[10px]",
												children: r.gender_group || r.patient_gender || "—"
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-2",
											children: r.patient_age ?? "—"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-2",
											children: r.severity || "—"
										})
									]
								}, r.id || i)) })]
							})
						})]
					})
				})
			]
		})
	});
}
//#endregion
export { DiagnosisRecordsPage as component };
