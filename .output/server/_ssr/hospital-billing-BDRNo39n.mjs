import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-OIWeQEun.mjs";
import { C as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-billing-BDRNo39n.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function num(v) {
	const n = Number(v);
	return Number.isFinite(n) ? n : 0;
}
function fmt(n) {
	return "₦" + num(n).toLocaleString();
}
function isDrugCategory(c) {
	const s = String(c || "").toLowerCase().trim();
	return [
		"drug",
		"drugs",
		"medication",
		"medications",
		"pharmacy",
		"medicine",
		"medicines"
	].includes(s);
}
function isNhisHmoPatient(sel, payMode) {
	const payer = String(sel?.payer || sel?.raw?.payer_type || "").toLowerCase();
	const hmo = String(sel?.hmo || "").toLowerCase();
	if ([
		"nhis",
		"hmo",
		"nhia"
	].includes(payer)) return true;
	if (hmo && hmo !== "-" && hmo !== "private" && hmo !== "cash") return true;
	if (payMode === "Claim") return true;
	return false;
}
function BillingDashboard() {
	const navigate = useNavigate();
	const [q, setQ] = (0, import_react.useState)("");
	const [patients, setPatients] = (0, import_react.useState)([]);
	const [selected, setSelected] = (0, import_react.useState)(null);
	const [cart, setCart] = (0, import_react.useState)([]);
	const [txns, setTxns] = (0, import_react.useState)([]);
	const [payMode, setPayMode] = (0, import_react.useState)("Cash");
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [msg, setMsg] = (0, import_react.useState)("");
	const loadTxns = async () => {
		const { data: inv } = await supabase.from("hospital_invoices").select("*").order("created_at", { ascending: false }).limit(50);
		const { data: pay } = await supabase.from("payments").select("*").order("created_at", { ascending: false }).limit(50);
		const rows = [];
		(inv || []).forEach((r) => rows.push({
			id: r.id,
			invoice_no: r.invoice_number || r.id?.slice(0, 8),
			date: r.created_at,
			patient: "Invoice " + (r.invoice_number || String(r.id).slice(0, 8)),
			patient_id: null,
			total: num(r.total_kobo) / 100,
			mode: r.payment_method || "Cash",
			status: r.status || "pending",
			source: "invoice",
			raw: r
		}));
		(pay || []).forEach((r) => rows.push({
			id: r.id,
			date: r.created_at,
			patient: "Payment " + String(r.id).slice(0, 8),
			patient_id: r.patient_id || null,
			total: num(r.amount_ngn ?? r.amount),
			mode: r.method || r.channel || "Cash",
			status: r.status || "paid",
			source: "payment",
			raw: r
		}));
		rows.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
		if (rows.length) setTxns(rows);
	};
	const loadPatients = async (term = "") => {
		let query = supabase.from("hospital_patients").select("id,mrn,full_name,phone,hmo_provider,hmo_name,hmo_enrollee_id,payer_type").order("created_at", { ascending: false }).limit(20);
		if (term) query = query.or(`full_name.ilike.%${term}%,mrn.ilike.%${term}%,phone.ilike.%${term}%,hmo_enrollee_id.ilike.%${term}%`);
		const { data } = await query;
		if (data) setPatients(data.map((p) => ({
			id: p.id,
			name: p.full_name,
			fullName: p.full_name,
			mrn: p.mrn,
			phone: p.phone,
			hmo: p.hmo_provider || p.hmo_name,
			hmoId: p.hmo_enrollee_id,
			payer: p.payer_type,
			raw: p
		})));
	};
	(0, import_react.useEffect)(() => {
		loadTxns();
		loadPatients();
	}, []);
	const searchPatients = (term) => {
		setQ(term);
		loadPatients(term);
	};
	const stats = (0, import_react.useMemo)(() => {
		const paid = txns.filter((t) => String(t.status).toLowerCase() === "paid").reduce((s, t) => s + num(t.total), 0);
		const total = txns.reduce((s, t) => s + num(t.total), 0);
		const pending = txns.filter((t) => /vetting|pending|awaiting/i.test(String(t.status))).length;
		const copay = cart.reduce((s, c) => s + num(c.amount), 0);
		return {
			flow: txns.length || patients.length,
			total,
			paidToday: paid,
			pendingHMO: pending,
			copayDue: copay
		};
	}, [
		txns,
		cart,
		patients
	]);
	const cartTotal = cart.reduce((s, c) => s + num(c.amount), 0);
	const isHmoPatient = isNhisHmoPatient(selected, payMode);
	const drugTotal = cart.filter((c) => isDrugCategory(c.type)).reduce((s, c) => s + num(c.amount), 0);
	const nonDrugTotal = cart.filter((c) => !isDrugCategory(c.type)).reduce((s, c) => s + num(c.amount), 0);
	const coverage = isHmoPatient ? Math.round(drugTotal * .9) : 0;
	const copayDue = isHmoPatient ? Math.round(drugTotal * .1) : cartTotal;
	const blockedTotal = isHmoPatient ? nonDrugTotal : 0;
	Math.max(1, ...txns.map((t) => num(t.total)));
	const pendingVetting = txns.filter((t) => /vetting|pending/i.test(String(t.status))).length;
	const paidCount = txns.filter((t) => String(t.status).toLowerCase() === "paid").length;
	const addService = () => {
		const name = prompt("Service name:");
		if (!name) return;
		const type = prompt("Category: Drug / Lab / Consultation / Scan / Procedure", "Drug") || "Service";
		const price = num(prompt("Unit Price (NGN):", "5000") || 0);
		const hmo = isDrugCategory(type) ? 10 : 0;
		if (isNhisHmoPatient(selected, payMode) && !isDrugCategory(type)) alert(`This ${type} requires HMO approval before it can be processed. It will be added as PENDING APPROVAL - patient pays 0 now.`);
		setCart([...cart, {
			item: name,
			sub: selected?.name || "General",
			type,
			price,
			hmo,
			paid: 0,
			amount: price
		}]);
	};
	const applyCopay = () => {
		if (!cart.length) return alert("Cart is empty");
		if (blockedTotal > 0) alert(`BLOCKED: ${fmt(blockedTotal)} in non-drug services needs HMO approval first. Drugs copay: ${fmt(copayDue)} due. NHIA covers ${fmt(coverage)}.`);
		else alert(`Copay: ${fmt(copayDue)} due. NHIA covers ${fmt(coverage)}.`);
	};
	const processPayment = async () => {
		if (!cart.length) return alert("Cart is empty");
		if (blockedTotal > 0 && isHmoPatient) {
			try {
				const reqs = cart.filter((c) => !isDrugCategory(c.type)).map((c) => ({
					hospital_id: selected?.raw?.hospital_id || null,
					patient_id: selected?.id || null,
					patient_name: selected?.name || "",
					hmo_id: selected?.hmo || "",
					hmo_name: selected?.hmo || "",
					service_name: c.item,
					category: c.type,
					total_price: num(c.amount),
					patient_to_pay: 0,
					status: "pending",
					reason: "NHIS/HMO non-drug service requires pre-authorization"
				}));
				if (reqs.length) await supabase.from("hmo_approval_requests").insert(reqs);
			} catch (e) {
				console.warn("approval req warn", e);
			}
			alert(`STOP: ${fmt(blockedTotal)} in non-drug services (Lab / Scan / Consultation) requires HMO approval first. Approval request sent. Only drugs can be paid now.`);
			return;
		}
		if (!selected) {
			if (!confirm("No patient selected. Bill as Walk-in?")) return;
		}
		setSaving(true);
		setMsg("");
		try {
			const totalKobo = isHmoPatient ? Math.round(copayDue * 100) : Math.round(cartTotal * 100);
			const paidKobo = payMode === "Claim" ? 0 : totalKobo;
			const invNo = "INV-" + Date.now().toString().slice(-8);
			const { data: inv, error: invErr } = await supabase.from("hospital_invoices").insert({
				hospital_id: selected?.raw?.hospital_id || null,
				encounter_id: null,
				invoice_number: invNo,
				status: payMode === "Claim" ? "pending_vetting" : "paid",
				total_kobo: totalKobo,
				amount_paid_kobo: paidKobo,
				payment_method: payMode,
				payer_type: selected?.payer || (payMode === "Claim" ? "hmo" : "cash"),
				nhis_covered_kobo: Math.round(coverage * 100),
				invoice_kind: payMode === "Claim" ? "hmo_claim" : "cash",
				paid_at: payMode === "Claim" ? null : (/* @__PURE__ */ new Date()).toISOString()
			}).select().single();
			if (invErr) throw invErr;
			const items = cart.map((c) => ({
				hospital_id: selected?.raw?.hospital_id || null,
				invoice_id: inv.id,
				description: c.item,
				category: c.type || "Service",
				quantity: 1,
				unit_price_kobo: Math.round(num(c.price) * 100)
			}));
			const { error: itemErr } = await supabase.from("hospital_invoice_items").insert(items);
			if (itemErr) console.warn("items warn:", itemErr.message);
			if (payMode !== "Claim" && selected?.id) {
				const ref = "TX-" + Date.now();
				await supabase.from("payments").insert({
					patient_id: selected.id,
					amount: Math.round(cartTotal),
					amount_ngn: cartTotal,
					method: payMode,
					channel: payMode,
					status: "paid",
					paid_at: (/* @__PURE__ */ new Date()).toISOString(),
					cashier_id: null
				});
				await supabase.from("hospital_payments_log").insert({
					hospital_id: selected?.raw?.hospital_id || null,
					type: "payment",
					amount_kobo: totalKobo,
					status: "paid",
					reference: ref
				});
				await supabase.from("hospital_transaction_ledger").insert({
					patient_id: selected.id,
					amount: cartTotal,
					status: "paid",
					reference: ref
				});
			}
			if (payMode === "Claim" && selected?.id) await supabase.from("hmo_claims").insert({
				patient_user_id: selected?.raw?.user_id || selected?.raw?.patient_user_id || selected.id,
				hmo_provider: selected.hmo || "HMO",
				member_number: selected.hmoId || null,
				amount_ngn: cartTotal,
				status: "pending_vetting",
				notes: cart.map((c) => c.item).join(", ") + " | Invoice " + invNo
			});
			setMsg(`✅ Saved! Invoice ${invNo} • ${fmt(cartTotal)} • ${payMode === "Claim" ? "Sent to Vetting" : "Paid"}`);
			setCart([]);
			await loadTxns();
		} catch (e) {
			console.error(e);
			alert("Save failed: " + (e.message || e));
			setMsg("❌ Save failed: " + (e.message || e));
		}
		setSaving(false);
	};
	const submitClaim = async () => {
		if (!cart.length) return alert("Add services first");
		if (!selected) return alert("Select a patient first - HMO claim needs a patient + HMO No");
		setSaving(true);
		try {
			const { data, error } = await supabase.from("hmo_claims").insert({
				patient_user_id: selected?.raw?.user_id || selected?.raw?.patient_user_id || selected.id,
				hmo_provider: selected.hmo || "HMO",
				member_number: selected.hmoId || null,
				amount_ngn: cartTotal,
				status: "pending_vetting",
				diagnosis_code: null,
				hmo_reference: "CLM-" + Date.now().toString().slice(-8),
				notes: cart.map((c) => c.item).join(", ") + " | Patient: " + selected.name + " | MRN: " + selected.mrn
			}).select().single();
			if (error) throw error;
			setMsg(`✅ Claim ${data.hmo_reference} sent to HMO Vetting • ${fmt(cartTotal)}`);
			setCart([]);
			await loadTxns();
			navigate({ to: "/hospital-billing/pending" });
		} catch (e) {
			console.error(e);
			alert("Claim failed: " + (e.message || e));
		}
		setSaving(false);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "w-full bg-[#eef2f2] p-2 sm:p-3 text-[13px]",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex justify-between bg-white rounded-xl px-4 py-3 border",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "font-bold",
					children: "DCoramed | Healthcare Services Billing"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: () => {
						loadTxns();
						loadPatients();
					},
					className: "text-xs border rounded-lg px-3 py-1.5",
					children: "↻ Refresh Data"
				})]
			}),
			msg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3 bg-white border rounded-xl p-3 text-sm",
				children: msg
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-2 xl:grid-cols-5 gap-3 mt-3",
				children: "Patient Flow|Total Billings|Paid Today|PENDING HMO Claims|Total Copay Due".split("|").map((l, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-white rounded-xl p-4 border",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-[11px] text-gray-500",
						children: l
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "font-black text-xl",
						children: [
							`${stats.flow} Today`,
							fmt(stats.total),
							fmt(stats.paidToday),
							`${stats.pendingHMO}`,
							fmt(stats.copayDue)
						][i]
					})]
				}, l))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 lg:grid-cols-12 gap-3 mt-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lg:col-span-8 space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "bg-white rounded-xl p-4 border",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-bold",
									children: "Patient & Claim Entry"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-2 mt-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: q,
										onChange: (e) => searchPatients(e.target.value),
										placeholder: "Search by MRN, Name, HMO ID...",
										className: "flex-1 border rounded-lg px-3 py-2.5 text-xs"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => searchPatients(q),
										className: "bg-[#0056D2] text-white px-4 rounded-lg",
										children: "🔍"
									})]
								}),
								patients.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "border rounded-lg mt-2 max-h-[140px] overflow-auto",
									children: patients.slice(0, 8).map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										onClick: () => {
											setSelected(p);
											setPatients([]);
										},
										className: "w-full text-left px-3 py-2 hover:bg-gray-50 text-xs",
										children: [
											p.name,
											" — ",
											p.mrn,
											" — ",
											p.hmo || "",
											" — ",
											p.hmoId || ""
										]
									}, i))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-3 mt-3 bg-gray-50 p-3 rounded-xl",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "w-10 h-10 rounded-full bg-[#0056D2] text-white flex items-center justify-center font-bold",
										children: selected ? (selected.name || "P").slice(0, 2).toUpperCase() : "—"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-bold text-xs",
										children: "Patient Selected"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xs",
										children: selected ? `${selected.name} MRN: ${selected.mrn} HMO: ${selected.hmo || "-"} • Enrollee: ${selected.hmoId || "-"}` : "Search and select a real patient above"
									})] })]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "bg-white rounded-xl p-4 border",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-bold",
									children: "Billing Cart"
								}),
								cart.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-gray-500 mt-3 py-4 text-center bg-gray-50 rounded-lg",
									children: "No items yet — click ADD SERVICE"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("table", {
									className: "w-full text-xs mt-2",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: cart.map((c, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
										className: "border-b",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
												className: "py-2 font-semibold",
												children: c.item
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: c.type }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: fmt(c.price) }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", { children: [c.hmo, "%"] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
												className: "font-bold",
												children: fmt(c.amount)
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												onClick: () => setCart(cart.filter((_, j) => j !== i)),
												className: "text-red-500",
												children: "✕"
											}) })
										]
									}, i)) })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-right mt-3 text-xs bg-gray-50 p-3 rounded-lg",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Cart Total: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: fmt(cartTotal) })] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Drugs Total: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: fmt(drugTotal) })] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Non-Drug (Needs Approval): ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: fmt(blockedTotal) })] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["NHIA Coverage: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: fmt(coverage) })] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Copay Due (Drugs 10% Only): ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: fmt(copayDue) })] })
									]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "bg-white rounded-xl p-4 border",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "font-bold",
								children: "Recent Transactions (Real Supabase Data)"
							}), txns.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-gray-500 mt-2 py-4 text-center bg-gray-50 rounded-lg",
								children: "No transactions yet — new payments will appear here and stay saved after refresh"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
								className: "w-full text-xs mt-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
									className: "text-left text-gray-500 border-b",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Tx ID" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Date" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Patient" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Total" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Mode" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Status" })
									]
								}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: txns.slice(0, 20).map((t, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
									className: "border-b",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "truncate max-w-[90px]",
											children: String(t.invoice_no || t.id).slice(0, 10)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: new Date(t.date).toLocaleString() }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: t.patient }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: fmt(t.total) }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: t.mode }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: String(t.status).toLowerCase() === "paid" ? "text-blue-600 font-bold" : "text-amber-600 font-bold",
											children: t.status
										})
									]
								}, i)) })]
							})]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lg:col-span-4 space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "bg-white rounded-xl p-4 border",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "font-bold",
								children: "Payment & Actions"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 gap-2 mt-2 text-[11px]",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: addService,
										className: "bg-[#0056D2] text-white py-2.5 rounded-lg font-bold",
										children: "ADD SERVICE"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: applyCopay,
										className: "bg-[#0056D2] text-white py-2.5 rounded-lg font-bold",
										children: "APPLY CO-PAY"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: submitClaim,
										disabled: saving,
										className: "bg-[#0056D2] text-white py-2.5 rounded-lg font-bold",
										children: "CLAIM SUBMISSION"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => navigate({ to: "/hospital-billing" }),
										className: "bg-[#0056D2] text-white py-2.5 rounded-lg font-bold",
										children: "BILLING"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex gap-2 mt-3",
								children: [
									"Cash",
									"Claim",
									"Mobile"
								].map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => setPayMode(m),
									className: `flex-1 border rounded-lg py-2 text-[11px] font-bold ${payMode === m ? "bg-[#0056D2] text-white" : ""}`,
									children: m
								}, m))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: processPayment,
								disabled: saving,
								className: "w-full bg-[#0056D2] text-white py-3 rounded-lg mt-3 font-bold",
								children: saving ? "Saving..." : "Process Payment"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-gray-500 mt-2",
								children: "Cash/Mobile → Paid + saved to invoices + payments + ledger. Claim → pending_vetting + saved to hmo_claims."
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "bg-white rounded-xl p-4 border",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "font-bold",
								children: "HMO Vetting Required"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs mt-1",
								children: [
									"✓ ",
									pendingVetting,
									" awaiting vetting • ",
									paidCount,
									" paid • ",
									txns.length,
									" total"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-2 mt-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => navigate({ to: "/hospital-billing/pending" }),
									className: "flex-1 text-xs border rounded-lg py-2 font-bold",
									children: "Tasks →"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => navigate({ to: "/hospital-analytics" }),
									className: "flex-1 text-xs border rounded-lg py-2 font-bold",
									children: "Reporting →"
								})]
							})
						]
					})]
				})]
			})
		]
	});
}
//#endregion
export { BillingDashboard as component };
