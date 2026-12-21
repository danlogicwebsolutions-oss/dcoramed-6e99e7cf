import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-OIWeQEun.mjs";
import { C as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { M as Smartphone, Q as RefreshCw, Sn as CreditCard, W as Search, cr as Banknote, s as Wallet } from "../_libs/lucide-react.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { n as CardContent, t as Card } from "./card-C-lmQ_lA.mjs";
import { a as useHospital } from "./use-hospital-BZOZAwVE.mjs";
import { t as HospitalPortalShell } from "./portal-shell-DjLgO9yC.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-cashier-HU-gqjUH.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var naira = (k) => `₦${(k / 100).toLocaleString("en-NG", { minimumFractionDigits: 2 })}`;
function Cashier() {
	const ctx = useHospital();
	const hospitalId = ctx.hospital?.id ?? null;
	const [patients, setPatients] = (0, import_react.useState)([]);
	const [encounters, setEncounters] = (0, import_react.useState)([]);
	const [invoices, setInvoices] = (0, import_react.useState)([]);
	const [lines, setLines] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [busyId, setBusyId] = (0, import_react.useState)("");
	const [query, setQuery] = (0, import_react.useState)("");
	const [selectedEncId, setSelectedEncId] = (0, import_react.useState)("");
	const navigate = useNavigate();
	const [method, setMethod] = (0, import_react.useState)("cash");
	const [fromDate, setFromDate] = (0, import_react.useState)("");
	const [toDate, setToDate] = (0, import_react.useState)("");
	const [showAddService, setShowAddService] = (0, import_react.useState)(false);
	const [addServiceName, setAddServiceName] = (0, import_react.useState)("");
	const [addServicePrice, setAddServicePrice] = (0, import_react.useState)("");
	const [methodByEnc, setMethodByEnc] = (0, import_react.useState)({});
	const load = (0, import_react.useCallback)(async () => {
		if (!hospitalId) return;
		setLoading(true);
		const [p, e, i] = await Promise.all([
			supabase.from("hospital_patients").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(300),
			supabase.from("hospital_encounters").select("*").eq("hospital_id", hospitalId).eq("status", "open").order("created_at", { ascending: false }),
			supabase.from("hospital_invoices").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(200)
		]);
		setLoading(false);
		if (p.error || e.error || i.error) {
			toast.error(p.error?.message || e.error?.message || i.error?.message);
			return;
		}
		setPatients(p.data ?? []);
		setEncounters(e.data ?? []);
		setInvoices(i.data ?? []);
		const invIds = (i.data ?? []).slice(0, 20).map((x) => x.id);
		if (invIds.length) {
			const { data: l } = await supabase.from("hospital_invoice_items").select("*").in("invoice_id", invIds);
			if (l) setLines(l);
		}
	}, [hospitalId]);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	(0, import_react.useEffect)(() => {
		if (!hospitalId) return;
		const ch = supabase.channel(`cashier-v2-${hospitalId}`).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "hospital_encounters",
			filter: `hospital_id=eq.${hospitalId}`
		}, () => void load()).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "hospital_invoices",
			filter: `hospital_id=eq.${hospitalId}`
		}, () => void load()).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "hospital_patients",
			filter: `hospital_id=eq.${hospitalId}`
		}, () => void load()).subscribe();
		return () => {
			supabase.removeChannel(ch);
		};
	}, [hospitalId, load]);
	const patientOf = (id) => patients.find((p) => p.id === id);
	const invoiceOf = (encId) => invoices.find((x) => x.encounter_id === encId);
	const pending = (0, import_react.useMemo)(() => encounters.filter((e) => {
		if (e.stage !== "reception" || e.status !== "open") return false;
		return (patientOf(e.hospital_patient_id)?.payer_type || e.payer_type || "").toLowerCase() === "private";
	}), [encounters, patients]);
	const filteredPending = (0, import_react.useMemo)(() => {
		const q = query.trim().toLowerCase();
		if (!q) return pending;
		return pending.filter((e) => {
			const p = patientOf(e.hospital_patient_id);
			return `${p?.full_name ?? ""} ${p?.hospital_file_number ?? ""} ${p?.mrn ?? ""} ${p?.phone ?? ""}`.toLowerCase().includes(q);
		});
	}, [
		pending,
		query,
		patients
	]);
	const selectedEnc = encounters.find((e) => e.id === selectedEncId) || filteredPending[0] || pending[0];
	const selectedPatient = selectedEnc ? patientOf(selectedEnc.hospital_patient_id) : void 0;
	const selectedInvoice = selectedEnc ? invoiceOf(selectedEnc.id) : void 0;
	const selectedLines = (0, import_react.useMemo)(() => {
		if (!selectedInvoice) return [];
		const ls = lines.filter((l) => l.invoice_id === selectedInvoice.id);
		if (ls.length) return ls;
		return [{
			id: selectedInvoice.id,
			invoice_id: selectedInvoice.id,
			name: selectedEnc?.chief_complaint || "Consultation / Registration",
			department: "GOPD",
			qty: 1,
			unit_price_kobo: selectedInvoice.total_kobo,
			amount_kobo: selectedInvoice.total_kobo
		}];
	}, [
		selectedInvoice,
		lines,
		selectedEnc
	]);
	const todayStr = (/* @__PURE__ */ new Date()).toDateString();
	const invoicesToday = invoices.filter((x) => new Date(x.created_at).toDateString() === todayStr);
	const totalSales = invoicesToday.reduce((s, x) => s + (x.total_kobo ?? 0), 0);
	const cashInHand = invoicesToday.reduce((s, x) => s + (x.amount_paid_kobo ?? 0), 0);
	const cardPayments = invoicesToday.filter((x) => x.status === "paid").reduce((s, x) => s + (x.amount_paid_kobo ?? 0), 0) * 0;
	const pendingNhis = invoices.filter((x) => x.status !== "paid" && encounters.find((e) => e.id === x.encounter_id && ["nhis", "hmo"].includes((e.payer_type || "").toLowerCase()))).reduce((s, x) => s + (x.total_kobo - (x.amount_paid_kobo ?? 0)), 0);
	const dailyCollection = cashInHand;
	pending.reduce((s, e) => s + (invoiceOf(e.id)?.total_kobo ?? 0), 0);
	const revenueByService = (0, import_react.useMemo)(() => {
		const map = {};
		selectedLines.forEach((l) => {
			const k = l.department || "GOPD";
			map[k] = (map[k] || 0) + (l.amount_kobo ?? l.unit_price_kobo ?? 0);
		});
		if (Object.keys(map).length === 0) map["GOPD"] = totalSales || 1;
		return Object.entries(map);
	}, [selectedLines, totalSales]);
	const totalRev = revenueByService.reduce((s, [, v]) => s + v, 0) || 1;
	const donutColors = [
		"#0e7a7a",
		"#f59e0b",
		"#3b82f6",
		"#ef4444",
		"#8b5cf6",
		"#06b6d4"
	];
	let acc = 0;
	const donut = revenueByService.map(([k, v], idx) => {
		const start = acc / totalRev * 360;
		acc += v;
		const end = acc / totalRev * 360;
		return {
			k,
			v,
			color: donutColors[idx % donutColors.length],
			start,
			end
		};
	});
	const donutStyle = `conic-gradient(${donut.map((d) => `${d.color} ${d.start}deg ${d.end}deg`).join(", ")})`;
	const trend = (0, import_react.useMemo)(() => {
		const days = [];
		for (let d = 6; d >= 0; d--) {
			const dt = /* @__PURE__ */ new Date();
			dt.setDate(dt.getDate() - d);
			const sum = invoices.filter((x) => new Date(x.created_at).toDateString() === dt.toDateString()).reduce((s, x) => s + (x.amount_paid_kobo ?? 0), 0);
			days.push({
				label: dt.toLocaleDateString("en-NG", { weekday: "short" }),
				val: sum
			});
		}
		return days;
	}, [invoices]);
	const maxTrend = Math.max(...trend.map((t) => t.val), 1);
	const claimPaid = invoices.filter((x) => x.status === "paid").length;
	const claimPending = invoices.filter((x) => x.status !== "paid").length;
	async function collect(enc, payMethod) {
		if (!hospitalId) return;
		const inv = invoiceOf(enc.id);
		if (!inv) {
			toast.error("No invoice - ask reception to resend");
			return;
		}
		const balance = inv.total_kobo - (inv.amount_paid_kobo ?? 0);
		if (balance <= 0) {
			toast.error("Already paid");
			return;
		}
		setBusyId(enc.id);
		const { error } = await supabase.rpc("hms_record_invoice_collection", {
			_hospital_id: hospitalId,
			_invoice_id: inv.id,
			_amount_kobo: balance,
			_method: payMethod
		});
		if (error) {
			setBusyId("");
			toast.error(error.message);
			return;
		}
		const { error: e2 } = await supabase.from("hospital_encounters").update({ stage: "triage" }).eq("id", enc.id).eq("hospital_id", hospitalId);
		setBusyId("");
		if (e2) {
			toast.error(e2.message);
			return;
		}
		toast.success(`Paid ${naira(balance)} (${payMethod}) - Sent to Triage`);
		await load();
	}
	const selBalance = selectedInvoice ? selectedInvoice.total_kobo - (selectedInvoice.amount_paid_kobo ?? 0) : 0;
	selectedEnc && [
		"nhis",
		"hmo",
		"nhia"
	].includes(String(selectedEnc.payer_type || selectedPatient?.payer_type || "").toLowerCase());
	const selCoverage = selBalance - selBalance;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HospitalPortalShell, {
		module: "private_emr",
		ctx,
		title: "Cashier",
		referenceLayout: "reception",
		description: "Cashier - collect payments, print receipts, send to triage.",
		allowed: [
			"cashier",
			"billing_officer",
			"receptionist",
			"records_officer",
			"hospital_admin"
		],
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-3 text-[13px]",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
							className: "border-t-4 border-t-[#0e7a7a]",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
								className: "p-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[11px] text-muted-foreground",
										children: "Total Sales"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-lg font-extrabold",
										children: naira(totalSales)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-[11px] text-blue-600",
										children: [
											"▲ Today • ",
											invoicesToday.length,
											" invoices"
										]
									})
								]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
							className: "border-t-4 border-t-[#00A69C]",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
								className: "p-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[11px] text-muted-foreground",
										children: "Cash in Hand"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-lg font-extrabold",
										children: naira(cashInHand)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[11px] text-muted-foreground",
										children: "Collected today"
									})
								]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
							className: "border-t-4 border-t-blue-500",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
								className: "p-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[11px] text-muted-foreground",
										children: "Card Payments"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-lg font-extrabold",
										children: naira(cardPayments)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[11px] text-muted-foreground",
										children: "POS / Transfer / Wallet"
									})
								]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
							className: "border-t-4 border-t-amber-500",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
								className: "p-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[11px] text-muted-foreground",
										children: "Pending NHIS Claims"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-lg font-extrabold",
										children: naira(pendingNhis)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-[11px] text-muted-foreground",
										children: [claimPending, " claims pending"]
									})
								]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
							className: "border-t-4 border-t-[#0e7a7a]",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
								className: "p-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[11px] text-muted-foreground",
										children: "Daily Collection"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-lg font-extrabold",
										children: naira(dailyCollection)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-[11px] text-blue-600",
										children: [
											"▲ ",
											pending.length,
											" pending from reception"
										]
									})
								]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
							className: "p-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-[11px] font-bold",
								children: "Revenue by Service Type"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 mt-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-12 h-12 rounded-full shrink-0",
									style: { background: donutStyle }
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] leading-tight",
									children: donut.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "w-2 h-2 rounded-full inline-block",
												style: { background: d.color }
											}),
											d.k,
											" • ",
											Math.round(d.v / totalRev * 100),
											"%"
										]
									}, d.k))
								})]
							})]
						}) })
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid lg:grid-cols-12 gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
						className: "lg:col-span-8",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
							className: "p-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-bold",
									children: "Patient Search & Active Claim"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-2 mt-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "relative flex-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											value: query,
											onChange: (e) => setQuery(e.target.value),
											placeholder: "Search by MRN, Name, NHIS ID...",
											className: "pl-8"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										variant: "outline",
										onClick: () => void load(),
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-4 w-4" })
									})]
								}),
								selectedPatient ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap gap-2 items-center mt-2 bg-blue-50 border border-blue-50 rounded-lg p-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "w-8 h-8 rounded-full bg-[#0e7a7a] text-white flex items-center justify-center font-bold",
											children: selectedPatient.full_name.slice(0, 1)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-bold",
											children: selectedPatient.full_name
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-[11px] text-muted-foreground",
											children: [
												"MRN: ",
												selectedPatient.hospital_file_number || selectedPatient.mrn || "-",
												" • NHIS: ",
												selectedPatient.nhis_id || selectedPatient.hmo_enrollee_id || "-"
											]
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
											className: "bg-[#0e7a7a]",
											children: "Patient Selected"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
											variant: "outline",
											children: selectedPatient.payer_type || "private"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
											variant: "outline",
											children: selectedPatient.hmo_name || "Private"
										})
									]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted-foreground mt-2",
									children: loading ? "Loading..." : "No pending patient. Reception sends private patients here."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex gap-2 overflow-x-auto mt-2 pb-1",
									children: filteredPending.map((e) => {
										const p = patientOf(e.hospital_patient_id);
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											onClick: () => setSelectedEncId(e.id),
											className: `shrink-0 text-left border rounded-lg px-2 py-1 text-[11px] ${selectedEnc?.id === e.id ? "border-[#0e7a7a] bg-blue-50" : "bg-white"}`,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "font-bold",
												children: p?.full_name
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
												p?.hospital_file_number || p?.mrn,
												" • ",
												naira(invoiceOf(e.id)?.total_kobo ?? 0)
											] })]
										}, e.id);
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-bold mt-4",
									children: "Clinical Billing Cart (itemized)"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "border rounded-lg overflow-hidden mt-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
										className: "w-full text-[12px]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
											className: "bg-[#0e7a7a] text-white",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
													className: "text-left p-2",
													children: "Item"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
													className: "text-left p-2",
													children: "Dept."
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
													className: "text-right p-2",
													children: "Unit Price"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
													className: "text-right p-2",
													children: "HMO Copay"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
													className: "text-right p-2",
													children: "Total"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
													className: "text-right p-2",
													children: "Action"
												})
											] })
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [selectedLines.map((l) => {
											const amt = l.amount_kobo ?? l.unit_price_kobo ?? 0;
											return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
												className: "border-t",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
														className: "p-2 font-medium",
														children: l.name || l.service_name || l.description
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
														className: "p-2",
														children: l.department || "GOPD"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
														className: "p-2 text-right",
														children: naira(l.unit_price_kobo ?? amt)
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
														className: "p-2 text-right",
														children: naira(Math.round(amt * .2))
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
														className: "p-2 text-right font-bold",
														children: naira(amt)
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
														className: "p-2 text-right",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
															variant: "outline",
															children: "Billed"
														})
													})
												]
											}, l.id);
										}), !selectedLines.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											colSpan: 6,
											className: "p-3 text-center text-muted-foreground",
											children: "No items for selected patient"
										}) })] })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex justify-end p-2 bg-gray-50 text-[12px]",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "w-[260px] space-y-1",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex justify-between",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Cart Total" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: naira(selectedInvoice?.total_kobo ?? 0) })]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex justify-between",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "HMO Coverage" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: naira(selCoverage) })]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex justify-between text-[14px]",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Patient Copay Due" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
														className: "text-red-600",
														children: naira(selBalance)
													})]
												})
											]
										})
									})]
								})
							]
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
						className: "lg:col-span-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
							className: "p-3 space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-bold",
									children: "Daily Collection Trend"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex items-end gap-1 h-[80px]",
									children: trend.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex-1 flex flex-col items-center gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "w-full bg-[#0e7a7a] rounded-t",
											style: { height: `${Math.max(6, t.val / maxTrend * 70)}px` },
											title: naira(t.val)
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px]",
											children: t.label
										})]
									}, t.label))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-bold",
									children: "Process Payment & Actions"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] text-muted-foreground",
									children: "Actions:"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											className: "bg-[#0e7a7a]",
											onClick: () => setShowAddService(true),
											children: "ADD SERVICE"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											className: "bg-[#00A69C] hover:bg-[#00857D]",
											onClick: () => navigate({ to: "/hospital-billing" }),
											children: "APPLY TO NHIS"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											variant: "outline",
											onClick: () => navigate({ to: "/hospital-billing" }),
											children: "CLAIM SERVICES"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											variant: "outline",
											onClick: () => {
												if (selectedPatient) toast.success(`Claim copy for ${selectedPatient.full_name} - NHIS: ${selectedPatient.nhis_id || selectedPatient.hmo_enrollee_id || "-"}`);
												else toast.error("Select a patient first");
											},
											children: "CLAIM COPY / ID"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] font-bold",
									children: "Payment Modes"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid grid-cols-2 gap-2",
									children: [
										"cash",
										"transfer",
										"pos",
										"wallet"
									].map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										onClick: () => setMethod(m),
										className: `border rounded-lg px-2 py-2 flex items-center gap-2 capitalize text-left ${method === m ? "border-[#0e7a7a] bg-blue-50 font-bold" : ""}`,
										children: [
											m === "cash" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Banknote, { className: "h-4 w-4" }),
											" ",
											m === "transfer" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Smartphone, { className: "h-4 w-4" }),
											" ",
											m === "pos" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CreditCard, { className: "h-4 w-4" }),
											" ",
											m === "wallet" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wallet, { className: "h-4 w-4" }),
											" ",
											m === "pos" ? "POS Terminal" : m
										]
									}, m))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-[12px] flex justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Copay Due" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: naira(selBalance) })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									disabled: !selectedEnc || busyId === selectedEnc.id || selBalance <= 0,
									onClick: () => selectedEnc && void collect(selectedEnc, method),
									className: "w-full bg-[#0e7a7a] hover:bg-[#0a5c5c] h-11 text-[15px] font-bold",
									children: busyId ? "Processing..." : `Process Payment • ${naira(selBalance)} → Triage`
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "outline",
									className: "w-full",
									onClick: () => toast.success("Receipt ready - print from browser (Ctrl+P)"),
									children: "Print Receipt"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-blue-50 border rounded-lg p-2 text-[11px]",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Analytical Insights (Daily) (Saturated)" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-1",
											children: [
												"• ",
												pending.length,
												" pending • ",
												claimPaid,
												" paid • Collection rate ",
												invoices.length ? Math.round(claimPaid / invoices.length * 100) : 0,
												"%"
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
											"Copay History: ",
											naira(cashInHand),
											" collected today"
										] })
									]
								})
							]
						})
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid lg:grid-cols-12 gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
						className: "lg:col-span-8",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
							className: "p-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center gap-2 justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-bold",
										children: "Recent Transactions (Abuja / Med-1)"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2 text-[11px]",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "From:" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												type: "date",
												value: fromDate,
												onChange: (e) => setFromDate(e.target.value),
												className: "w-[135px] h-8"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "To:" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												type: "date",
												value: toDate,
												onChange: (e) => setToDate(e.target.value),
												className: "w-[135px] h-8"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												size: "sm",
												variant: "outline",
												onClick: () => {
													setFromDate("");
													setToDate("");
												},
												children: "Clear"
											})
										]
									})]
								}),
								showAddService && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-2 border rounded-lg p-3 bg-gray-50 flex flex-wrap gap-2 items-end",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "text-[11px]",
											children: "Service Name"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											value: addServiceName,
											onChange: (e) => setAddServiceName(e.target.value),
											placeholder: "e.g. Consultation",
											className: "w-[200px]"
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "text-[11px]",
											children: "Price (₦)"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											type: "number",
											value: addServicePrice,
											onChange: (e) => setAddServicePrice(e.target.value),
											placeholder: "5000",
											className: "w-[120px]"
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											className: "bg-[#0e7a7a]",
											onClick: async () => {
												if (!selectedInvoice || !addServiceName || !addServicePrice) {
													toast.error("Select patient + enter service + price");
													return;
												}
												const { error } = await supabase.from("hospital_invoice_items").insert({
													invoice_id: selectedInvoice.id,
													service_name: addServiceName,
													name: addServiceName,
													unit_price_kobo: Number(addServicePrice) * 100,
													amount_kobo: Number(addServicePrice) * 100,
													quantity: 1
												});
												if (error) {
													const { error: e2 } = await supabase.from("hospital_invoices").update({ total_kobo: selectedInvoice.total_kobo + Number(addServicePrice) * 100 }).eq("id", selectedInvoice.id);
													if (e2) {
														toast.error(e2.message);
														return;
													}
												}
												toast.success(`Added ${addServiceName} - ${addServiceName}`);
												setShowAddService(false);
												setAddServiceName("");
												setAddServicePrice("");
												await load();
											},
											children: "Add to Cart"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											variant: "outline",
											onClick: () => setShowAddService(false),
											children: "Cancel"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
									className: "w-full text-[12px] mt-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
										className: "bg-gray-100",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "text-left p-2",
												children: "Tx ID"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "text-left p-2",
												children: "Date / Time"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "text-left p-2",
												children: "Patient"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "text-right p-2",
												children: "Total Amount"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "text-left p-2",
												children: "HMO Code"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "text-left p-2",
												children: "Payment Mode"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "text-left p-2",
												children: "Status"
											})
										] })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [invoices.filter((x) => (!fromDate || new Date(x.created_at) >= new Date(fromDate)) && (!toDate || new Date(x.created_at) <= /* @__PURE__ */ new Date(toDate + "T23:59:59"))).slice(0, 20).map((inv) => {
										const e = encounters.find((x) => x.id === inv.encounter_id);
										const p = e ? patientOf(e.hospital_patient_id) : void 0;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
											className: "border-t",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: "p-2",
													children: inv.id.slice(0, 8)
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: "p-2",
													children: new Date(inv.created_at).toLocaleString()
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: "p-2",
													children: p?.full_name ?? "-"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: "p-2 text-right font-bold",
													children: naira(inv.total_kobo)
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: "p-2",
													children: p?.hmo_enrollee_id || "-"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: "p-2",
													children: "Cash"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: "p-2",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
														className: inv.status === "paid" ? "bg-blue-600" : "bg-amber-500",
														children: inv.status === "paid" ? "Paid" : "Pending"
													})
												})
											]
										}, inv.id);
									}), !invoices.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										colSpan: 7,
										className: "p-3 text-center text-muted-foreground",
										children: "No transactions yet"
									}) })] })]
								})
							]
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
						className: "lg:col-span-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
							className: "p-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-bold",
									children: "Claim Status Breakdown"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-3 mt-2 text-center",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex-1 border rounded-lg p-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-lg font-extrabold text-blue-600",
												children: claimPaid
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-[11px]",
												children: "Paid"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex-1 border rounded-lg p-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-lg font-extrabold text-amber-600",
												children: claimPending
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-[11px]",
												children: "Pending / Vetting"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex-1 border rounded-lg p-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-lg font-extrabold",
												children: invoices.length
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-[11px]",
												children: "Total"
											})]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									onClick: () => navigate({ to: "/hospital-billing" }),
									className: "mt-3 bg-amber-50 border border-amber-200 rounded-lg p-2 text-[12px] cursor-pointer hover:bg-amber-100",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "⚠️ NHIS Vetting Required - Click to Open →" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [claimPending, " claims need vetting before NHIS payment. Open Billing → Vetting Queue."] })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-2 text-[11px] text-muted-foreground",
									children: "Nigerian currency maintained: Naira (₦) • NHIS Data Protection Act Nigeria"
								})
							]
						})
					})]
				})
			]
		})
	});
}
//#endregion
export { Cashier as component };
