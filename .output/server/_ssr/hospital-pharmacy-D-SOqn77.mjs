import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-OIWeQEun.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { An as ClipboardCheck, On as Clock3, Pn as CircleCheck, d as Users, st as Pill } from "../_libs/lucide-react.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-C-lmQ_lA.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-Bu8jZdbJ.mjs";
import { a as DialogHeader, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-DIo89e4g.mjs";
import { a as useHospital } from "./use-hospital-BZOZAwVE.mjs";
import { i as TabsTrigger, n as TabsContent, r as TabsList, t as Tabs } from "./tabs-17BonmaC.mjs";
import { t as StaffSessionBanner } from "./StaffSessionBanner-DieqB3ZQ.mjs";
import { t as HospitalPortalShell } from "./portal-shell-DjLgO9yC.mjs";
import { n as needsPharmacyVetting, t as canDispensePrescription } from "./pharmacy-workflow-Cokk5ZNc.mjs";
import { t as DepartmentDashboard } from "./department-dashboard-BiivAkPy.mjs";
import { t as isPaidPrescription } from "./hospital-display-BxTAEjtW.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-pharmacy-D-SOqn77.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function PharmacyVettingDialog({ hospitalId, encounterId, batch, patient, items, onClose, onSaved }) {
	const [drugs, setDrugs] = (0, import_react.useState)(null);
	const [edits, setEdits] = (0, import_react.useState)({});
	const [notes, setNotes] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(false);
	async function load() {
		setError(false);
		const result = await supabase.from("hospital_drugs").select("name, stock_on_hand, unit_price_kobo").eq("hospital_id", hospitalId).eq("is_active", true);
		if (result.error) {
			setError(true);
			return;
		}
		const store = result.data ?? [];
		setDrugs(store);
		setEdits(Object.fromEntries(items.map((rx) => {
			const d = store.find((v) => v.name.trim().toLowerCase() === rx.medication.trim().toLowerCase());
			return [rx.id, {
				quantity: String(rx.quantity ?? 1),
				unit: String((rx.unit_price_kobo ?? d?.unit_price_kobo ?? 0) / 100),
				stock_status: !d || d.stock_on_hand <= 0 ? "out_of_stock" : d.stock_on_hand < (rx.quantity ?? 1) ? "low_stock" : "available",
				substitute: ""
			}];
		})));
	}
	const set = (id, field, value) => setEdits((s) => ({
		...s,
		[id]: {
			...s[id],
			[field]: value
		}
	}));
	async function save() {
		if (busy || !drugs) return;
		const values = items.map((rx) => ({
			id: rx.id,
			quantity: Number(edits[rx.id]?.quantity),
			unit_price_kobo: Math.round(Number(edits[rx.id]?.unit) * 100),
			stock_status: edits[rx.id]?.stock_status ?? "",
			substitute: edits[rx.id]?.substitute ?? ""
		}));
		if (values.some((v) => !Number.isInteger(v.quantity) || v.quantity < 1 || !Number.isFinite(v.unit_price_kobo) || v.unit_price_kobo < 0)) return toast.error("Enter positive whole quantities and valid prices");
		setBusy(true);
		try {
			const { error } = await supabase.rpc("hms_vet_pharmacy_batch", {
				_hospital_id: hospitalId,
				_encounter_id: encounterId,
				_batch_number: batch,
				_items: values,
				_notes: notes
			});
			if (error) throw error;
			const sent = values.filter((v) => ["available", "low_stock"].includes(v.stock_status)).length;
			const backToDoctor = values.length - sent;
			toast.success(insured ? `Pharmacy check done. ${sent} sent to NHIS Desk for approval, ${backToDoctor} sent back to Doctor (out of stock).` : `Pharmacy check done. ${sent} sent to Cashier for payment, ${backToDoctor} sent back to Doctor (out of stock).`);
			await onSaved();
			onClose();
		} catch (e) {
			toast.error(e.message || "Failed to complete pharmacy check");
		}
		setBusy(false);
	}
	const insured = items.some((rx) => ["nhis", "hmo"].includes(rx.payer_type));
	const total = items.reduce((t, rx) => ["available", "low_stock"].includes(edits[rx.id]?.stock_status) ? t + Number(edits[rx.id]?.quantity || 0) * Number(edits[rx.id]?.unit || 0) : t, 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open: true,
		onOpenChange: (open) => {
			if (!open && !busy) onClose();
		},
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "max-w-5xl max-h-[85vh] overflow-y-auto",
			onOpenAutoFocus: () => {
				load();
			},
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: insured ? "Pharmacy Check — Send to NHIS Vetting" : "Pharmacy Check — Send to Cashier" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogDescription, { children: [
					patient?.full_name,
					" · ",
					patient?.mrn,
					" · ",
					batch
				] })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-3 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							variant: "secondary",
							children: items[0]?.payer_type.toUpperCase()
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["NHIS ID: ", patient?.nhis_id || "—"] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["HMO: ", patient?.hmo_name || patient?.hmo_provider || "—"] })
					]
				}),
				error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					onClick: load,
					children: "Retry stock check"
				}) : !drugs ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Loading drug stock…" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: [
					"Drug / dose",
					"Frequency / duration",
					"Ordered",
					"Stock",
					"Quantity",
					"Availability",
					"Unit ₦"
				].map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: v }, v)) }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: items.map((rx) => {
					const d = drugs.find((v) => v.name.trim().toLowerCase() === rx.medication.trim().toLowerCase());
					const edit = edits[rx.id];
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, { children: [rx.medication, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-muted-foreground",
							children: rx.dosage
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, { children: [rx.frequency, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: rx.duration })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: rx.quantity ?? 1 }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: d?.stock_on_hand ?? 0 }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							className: "w-20",
							"aria-label": `Quantity ${rx.medication}`,
							type: "number",
							min: "1",
							max: rx.quantity ?? 1,
							value: edit?.quantity ?? "",
							onChange: (e) => set(rx.id, "quantity", e.target.value)
						}) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: "rounded border bg-background p-2",
							"aria-label": `Stock status ${rx.medication}`,
							value: edit?.stock_status ?? "out_of_stock",
							onChange: (e) => set(rx.id, "stock_status", e.target.value),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "available",
									children: "Available"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
									value: "low_stock",
									children: ["Low stock · ", d?.stock_on_hand ?? 0]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "out_of_stock",
									children: "Out of stock"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "substitute",
									children: "Substitute proposed"
								})
							]
						}), edit?.stock_status === "substitute" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							"aria-label": `Substitute ${rx.medication}`,
							placeholder: "Suggested substitute",
							value: edit.substitute,
							onChange: (e) => set(rx.id, "substitute", e.target.value)
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							className: "w-24",
							"aria-label": `Unit price ${rx.medication}`,
							type: "number",
							min: "0",
							value: edit?.unit ?? "",
							onChange: (e) => set(rx.id, "unit", e.target.value)
						}) })
					] }, rx.id);
				}) })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
					"aria-label": "Vetting notes",
					placeholder: "Vetting notes",
					value: notes,
					onChange: (e) => setNotes(e.target.value)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: ["Total available medicines ₦", total.toLocaleString()] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						disabled: !drugs || busy,
						onClick: save,
						children: insured ? "CHECK STORE & SEND TO NHIS VETTING →" : "Vet & send to billing"
					})]
				})
			]
		})
	});
}
function PharmacyStation() {
	const ctx = useHospital();
	const hospitalId = ctx.hospital?.id ?? null;
	const [rows, setRows] = (0, import_react.useState)([]);
	const [scripts, setScripts] = (0, import_react.useState)([]);
	const [tariff, setTariff] = (0, import_react.useState)(/* @__PURE__ */ new Map());
	(0, import_react.useEffect)(() => {
		if (!hospitalId) return;
		Promise.all([supabase.from("hospital_service_prices").select("name, amount_kobo").eq("hospital_id", hospitalId).eq("is_active", true), supabase.from("hospital_drugs").select("name, unit_price_kobo").eq("hospital_id", hospitalId).eq("is_active", true)]).then(([sp, dr]) => {
			const m = /* @__PURE__ */ new Map();
			for (const d of dr.data ?? []) if (d.unit_price_kobo != null) m.set(d.name.trim().toLowerCase(), d.unit_price_kobo);
			for (const p of sp.data ?? []) m.set(p.name.trim().toLowerCase(), p.amount_kobo);
			setTariff(m);
		});
	}, [hospitalId]);
	const tariffOf = (rx) => tariff.get(rx.medication.trim().toLowerCase()) ?? null;
	const [busy, setBusy] = (0, import_react.useState)(null);
	const [tab, setTab] = (0, import_react.useState)("dashboard");
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [loadError, setLoadError] = (0, import_react.useState)(null);
	const [vetBatch, setVetBatch] = (0, import_react.useState)(null);
	const load = (0, import_react.useCallback)(async () => {
		if (!hospitalId) return;
		const { data, error } = await supabase.from("hospital_prescriptions").select("id, encounter_id, medication, dosage, frequency, duration, quantity, instructions, status, unit_price_kobo, release_status, amount_due_kobo, amount_paid_kobo, payer_type, copay_percent, preauth_code, batch_number, pharmacy_vetted_at, pharmacy_note, route").eq("hospital_id", hospitalId).order("created_at", { ascending: false });
		if (error) {
			setLoading(false);
			setLoadError("Could not load prescriptions.");
			toast.error("Could not load prescriptions. Please retry.");
			return;
		}
		const prescriptions = data ?? [];
		const ids = [...new Set(prescriptions.map((p) => p.encounter_id))];
		if (!ids.length) {
			setRows([]);
			setScripts([]);
			setLoading(false);
			setLoadError(null);
			return;
		}
		const { data: enc, error: encounterError } = await supabase.from("hospital_encounters").select("id, stage, hospital_patient_id, patient:hospital_patients(mrn, full_name, nhis_id, hmo_name, hmo_provider)").eq("hospital_id", hospitalId).in("id", ids).order("created_at", { ascending: false });
		if (encounterError) {
			setLoading(false);
			setLoadError("Could not load prescription visits.");
			toast.error("Could not load prescription visits. Please retry.");
			return;
		}
		setRows(enc ?? []);
		setScripts(prescriptions);
		setLoading(false);
		setLoadError(null);
	}, [hospitalId]);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	(0, import_react.useEffect)(() => {
		if (!hospitalId) return;
		const channel = supabase.channel(`pharmacy-display-${hospitalId}`).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "hospital_prescriptions",
			filter: `hospital_id=eq.${hospitalId}`
		}, () => void load()).subscribe();
		const timer = setInterval(() => void load(), 3e4);
		return () => {
			clearInterval(timer);
			supabase.removeChannel(channel);
		};
	}, [hospitalId, load]);
	const sendToNhis = (rx) => {
		const encounter = rows.find((row) => row.id === rx.encounter_id);
		if (!encounter) return;
		const batch = rx.batch_number || `RX-${rx.encounter_id}`;
		const items = scripts.filter((item) => item.encounter_id === rx.encounter_id && (item.batch_number || `RX-${item.encounter_id}`) === batch && needsPharmacyVetting(item));
		setVetBatch({
			encounter,
			batch,
			items
		});
	};
	const visibleScripts = scripts.filter((rx) => tab === "new" ? needsPharmacyVetting(rx) : tab === "paid" ? isPaidPrescription(rx) : !needsPharmacyVetting(rx) && !isPaidPrescription(rx));
	const visibleRows = rows.filter((row) => visibleScripts.some((rx) => rx.encounter_id === row.id));
	async function dispense(item) {
		if (!hospitalId || busy) return;
		setBusy(item.id);
		try {
			const { data, error } = await supabase.rpc("hms_dispense_prescription", {
				_rx_id: item.id,
				_hospital_id: hospitalId
			});
			if (error) {
				toast.error(error.message);
				return;
			}
			const result = data;
			if (result?.already_dispensed) toast.info("This medication was already dispensed");
			else if (result?.stock_deducted) toast.success(`Medication dispensed · ${result.quantity} deducted from the drug store`);
			else toast.success("Medication dispensed (not found in the drug store, so stock was unchanged)");
			await load();
		} catch {
			toast.error("Could not confirm dispensing. Check the prescription before retrying.");
		} finally {
			setBusy(null);
		}
	}
	async function billRx(item) {
		if (!hospitalId) return;
		if (tariffOf(item) == null) {
			toast.error(`No price for ${item.medication} in the hospital tariff. Ask the hospital admin to add it.`);
			return;
		}
		setBusy(item.id);
		const { error } = await supabase.rpc("hms_bill_prescription", {
			_rx_id: item.id,
			_unit_price_kobo: 0
		});
		setBusy(null);
		if (error) {
			toast.error(error.message);
			return;
		}
		toast.success("Bill sent to the cashier");
		await load();
	}
	/** Price every unbilled drug for a patient together and send one combined bill. */
	async function billAll(encounterId) {
		if (!hospitalId) return;
		const pending = scripts.filter((s) => s.encounter_id === encounterId && s.release_status === "awaiting_bill" && !needsPharmacyVetting(s) && ![
			"dispensed",
			"requires_doctor_review",
			"rejected_nhis"
		].includes(s.status));
		if (!pending.length) return;
		const priced = [];
		const missing = [];
		for (const rx of pending) {
			const k = tariffOf(rx);
			if (k == null) missing.push(rx.medication);
			else priced.push({
				rx,
				kobo: k
			});
		}
		if (missing.length) {
			toast.error(`Not in the hospital tariff (ask admin to add): ${missing.join(", ")}`);
			return;
		}
		setBusy(encounterId);
		let total = 0;
		for (const { rx, kobo } of priced) {
			const { error } = await supabase.rpc("hms_bill_prescription", {
				_rx_id: rx.id,
				_unit_price_kobo: 0
			});
			if (error) {
				setBusy(null);
				toast.error(`${rx.medication}: ${error.message}`);
				await load();
				return;
			}
			total += kobo * (rx.quantity && rx.quantity > 0 ? rx.quantity : 1);
		}
		setBusy(null);
		toast.success(`${priced.length} drugs billed together · ₦${(total / 100).toLocaleString()} sent to the cashier`);
		await load();
	}
	async function finishVisit(encounterId, patientId) {
		if (!hospitalId) return;
		const hasInjection = scripts.filter((s) => s.encounter_id === encounterId).some((s) => [
			"iv",
			"im",
			"sc",
			"infusion"
		].includes(String(s.route ?? "").toLowerCase()));
		let admitted = false;
		if (patientId) {
			const { data } = await supabase.from("hospital_admissions").select("id").eq("hospital_id", hospitalId).eq("hospital_patient_id", patientId).in("status", ["admitted", "observation"]).limit(1);
			admitted = (data?.length ?? 0) > 0;
		}
		const { error } = await supabase.from("hospital_encounters").update({
			stage: "completed",
			status: "completed"
		}).eq("id", encounterId).eq("hospital_id", hospitalId);
		if (error) {
			toast.error(error.message);
			return;
		}
		if (hasInjection) toast.success("Drugs dispensed · IV/infusion doses sent to Injection & IV");
		else if (admitted) toast.success("Drugs dispensed · patient stays on the admission list for further care");
		else toast.success("Drugs dispensed · visit ended");
		await load();
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(HospitalPortalShell, {
		ctx,
		title: "Pharmacy",
		description: "Check availability: private patients go to Cashier, NHIS/HMO patients go to NHIS Desk, then dispense and finish the visit.",
		allowed: ["pharmacist"],
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StaffSessionBanner, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tabs, {
				value: tab,
				onValueChange: setTab,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsList, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
							value: "dashboard",
							children: "Dashboard"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
							value: "new",
							children: [
								"New prescriptions — need vetting (",
								scripts.filter(needsPharmacyVetting).length,
								")"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
							value: "pending",
							children: [
								"Pending dispensing (",
								scripts.filter((rx) => !needsPharmacyVetting(rx) && !isPaidPrescription(rx)).length,
								")"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
							value: "paid",
							children: [
								"Paid / Dispensed (",
								scripts.filter(isPaidPrescription).length,
								")"
							]
						})
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "dashboard",
						className: "mt-5",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DepartmentDashboard, {
							title: "Pharmacy dashboard",
							loading,
							error: loadError,
							onRetry: () => void load(),
							metrics: [
								{
									label: "Needs availability check",
									count: scripts.filter(needsPharmacyVetting).length,
									detail: "Prescriptions to vet",
									icon: ClipboardCheck,
									onOpen: () => setTab("new")
								},
								{
									label: "Pending dispensing",
									count: scripts.filter((rx) => !needsPharmacyVetting(rx) && !isPaidPrescription(rx)).length,
									detail: "Vetting, billing or release pending",
									icon: Clock3,
									onOpen: () => setTab("pending")
								},
								{
									label: "Paid / dispensed",
									count: scripts.filter(isPaidPrescription).length,
									detail: "Paid prescriptions and dispensing history",
									icon: CircleCheck,
									onOpen: () => setTab("paid")
								},
								{
									label: "Patients needing vetting",
									count: new Set(scripts.filter(needsPharmacyVetting).map((rx) => rx.encounter_id)).size,
									detail: "Visits with new prescriptions",
									icon: Users,
									onOpen: () => setTab("new")
								}
							],
							tasks: scripts.filter((rx) => rx.status !== "dispensed").slice(0, 6).map((rx) => ({
								id: rx.id,
								title: `${rows.find((e) => e.id === rx.encounter_id)?.patient?.full_name ?? "Patient"} · ${rx.medication}`,
								detail: needsPharmacyVetting(rx) ? "Availability check pending" : rx.release_status.replaceAll("_", " "),
								onOpen: () => setTab(needsPharmacyVetting(rx) ? "new" : isPaidPrescription(rx) ? "paid" : "pending")
							}))
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
						value: tab === "dashboard" ? "worklist" : tab,
						children: [visibleRows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
							className: "p-6 text-sm text-muted-foreground",
							children: "No prescriptions waiting."
						}) }) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-4",
							children: visibleRows.map((e) => {
								const items = visibleScripts.filter((s) => s.encounter_id === e.id);
								const allDone = scripts.filter((s) => s.encounter_id === e.id).every((i) => i.status === "dispensed");
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
									className: "flex items-center gap-2 text-base",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, { className: "h-4 w-4 text-primary" }),
										e.patient?.full_name ?? "Patient",
										" · ",
										e.patient?.mrn ?? ""
									]
								}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
									className: "space-y-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-wrap items-center gap-2 text-sm",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
													variant: "outline",
													children: ["Visit ", e.id.slice(0, 8)]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
													variant: "secondary",
													children: items[0]?.payer_type.toUpperCase()
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
													items.length,
													" medicines · ₦",
													(items.reduce((total, rx) => total + (rx.unit_price_kobo ?? 0) * (rx.quantity ?? 1), 0) / 100).toLocaleString()
												] })
											]
										}),
										tab === "new" && [...new Set(items.map((rx) => rx.batch_number || `RX-${rx.encounter_id}`))].map((batch) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											size: "sm",
											disabled: busy !== null,
											onClick: () => setVetBatch({
												encounter: e,
												batch,
												items: items.filter((rx) => (rx.batch_number || `RX-${rx.encounter_id}`) === batch)
											}),
											children: ["Vet batch · ", batch.slice(0, 20)]
										}, batch)),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
											className: "space-y-2",
											children: [items.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
												className: "text-sm text-muted-foreground",
												children: "No medication on this visit."
											}) : null, items.map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
												className: "flex flex-wrap items-center justify-between gap-2 rounded border p-3 text-sm",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "font-medium",
														children: [
															i.medication,
															" ",
															i.dosage ?? "",
															" ",
															i.route && i.route !== "oral" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
																variant: "outline",
																className: "ml-1 uppercase",
																children: i.route
															}) : null
														]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-xs text-muted-foreground",
														children: [
															i.frequency,
															i.duration,
															i.quantity ? `Qty ${i.quantity}` : null,
															i.instructions
														].filter(Boolean).join(" · ")
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "text-xs text-muted-foreground",
														children: [
															"Unit ₦",
															((i.unit_price_kobo ?? tariffOf(i) ?? 0) / 100).toLocaleString(),
															" · Full ₦",
															((i.unit_price_kobo ?? tariffOf(i) ?? 0) * (i.quantity ?? 1) / 100).toLocaleString(),
															" · ",
															[
																"nhis",
																"hmo",
																"nhia"
															].includes(String(i.payer_type || "").toLowerCase()) ? `Copay 10% Due: ₦${((i.unit_price_kobo ?? tariffOf(i) ?? 0) * (i.quantity ?? 1) * .1 / 100).toLocaleString()}` : `Pay: ₦${((i.unit_price_kobo ?? tariffOf(i) ?? 0) * (i.quantity ?? 1) / 100).toLocaleString()}`
														]
													})
												] }), needsPharmacyVetting(i) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex flex-col gap-1",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
															variant: "outline",
															children: "Needs pharmacy availability check"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															onClick: () => sendToNhis(i),
															className: "bg-[#0056D2] text-white px-3 py-1.5 rounded-lg text-xs font-bold",
															children: "✓ CHECK STORE & SEND ON →"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-[10px] text-gray-500",
															children: i.payer_type === "private" ? "Set available + cost, then Cashier collects payment" : "Set available + cost, then NHIS Desk approves"
														})
													]
												}) : ["requires_doctor_review", "rejected_nhis"].includes(i.status) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
													variant: "destructive",
													children: i.pharmacy_note || i.status.replaceAll("_", " ")
												}) : i.status === "dispensed" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
													variant: "secondary",
													children: "Dispensed"
												}) : i.release_status === "awaiting_vetting" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex flex-col gap-1",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
															className: "bg-amber-100 text-amber-800",
															children: "⏳ Awaiting Pharmacy Check - Check store first"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															onClick: () => sendToNhis(i),
															className: "bg-[#0056D2] text-white px-3 py-1.5 rounded-lg text-xs font-bold",
															children: "✓ CHECK STORE & SEND ON →"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-[10px] text-gray-500",
															children: "Pharmacy sets available + cost, then NHIS can approve"
														})
													]
												}) : i.release_status === "vetted" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
													variant: "outline",
													children: "✓ Approved by NHIS · Ready to DISPENSE"
												}) : i.release_status === "awaiting_payment" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
													variant: "outline",
													children: ["At cashier · ₦", (i.amount_due_kobo / 100).toLocaleString()]
												}) : i.release_status === "awaiting_bill" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center gap-2",
													children: [
														i.payer_type === "hmo" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
															variant: "outline",
															children: [
																"HMO co-pay ",
																i.copay_percent,
																"%",
																i.preauth_code ? ` · ${i.preauth_code}` : ""
															]
														}) : null,
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
															variant: "outline",
															children: tariffOf(i) == null ? "Not in tariff" : `Tariff ₦${((tariffOf(i) ?? 0) / 100).toLocaleString()}`
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
															size: "sm",
															variant: "secondary",
															disabled: busy === i.id,
															onClick: () => billRx(i),
															children: "Prepare bill"
														})
													]
												}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
														className: i.release_status === "partial" ? "bg-amber-500 text-white hover:bg-amber-500" : "bg-blue-600 text-white hover:bg-blue-600",
														children: i.release_status === "partial" ? "PARTIALLY PAID" : i.release_status === "released" ? i.payer_type === "hmo" ? "HMO APPROVED" : "CLEARED" : "PAID"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
														size: "sm",
														disabled: busy !== null || !canDispensePrescription(i, e.stage),
														onClick: () => dispense(i),
														children: "Dispense"
													})]
												})]
											}, i.id))]
										}),
										(() => {
											const toBill = items.filter((i) => i.release_status === "awaiting_bill" && !needsPharmacyVetting(i) && ![
												"dispensed",
												"requires_doctor_review",
												"rejected_nhis"
											].includes(i.status));
											if (!toBill.length) return null;
											const est = toBill.reduce((t, i) => {
												const typed = tariffOf(i) ?? 0;
												return t + (Number.isFinite(typed) ? typed : 0) * (i.quantity && i.quantity > 0 ? i.quantity : 1);
											}, 0);
											return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex flex-wrap items-center justify-between gap-2 rounded-md bg-muted p-3 text-sm",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
													toBill.length,
													" drug",
													toBill.length > 1 ? "s" : "",
													" to bill",
													est > 0 ? ` · est. ₦${(est / 100).toLocaleString()}` : ""
												] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													disabled: busy === e.id,
													onClick: () => billAll(e.id),
													children: "Bill all drugs"
												})]
											});
										})(),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "sm",
											disabled: busy !== null || !allDone || e.stage !== "pharmacy",
											variant: allDone ? "default" : "outline",
											onClick: () => finishVisit(e.id, e.hospital_patient_id),
											children: "Finish visit"
										})
									]
								})] }, e.id);
							})
						})]
					})
				]
			}),
			vetBatch && hospitalId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PharmacyVettingDialog, {
				hospitalId,
				encounterId: vetBatch.encounter.id,
				batch: vetBatch.batch,
				patient: vetBatch.encounter.patient,
				items: vetBatch.items,
				onClose: () => setVetBatch(null),
				onSaved: load
			}, vetBatch.batch),
			(() => {
				const owing = scripts.filter((s) => s.release_status === "partial" && s.status !== "dispensed" || s.release_status === "partial" && s.amount_paid_kobo < s.amount_due_kobo);
				if (!owing.length) return null;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					role: "alert",
					className: "fixed bottom-4 right-4 z-30 max-w-xs rounded-lg border border-amber-400 bg-amber-50 p-3 text-sm text-amber-900 shadow-lg",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "font-semibold",
						children: ["Outstanding balance ₦", (owing.reduce((t, s) => t + (s.amount_due_kobo - s.amount_paid_kobo), 0) / 100).toLocaleString()]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-1 text-xs",
						children: owing.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							s.medication,
							": ₦",
							((s.amount_due_kobo - s.amount_paid_kobo) / 100).toLocaleString(),
							" owed"
						] }, s.id))
					})]
				});
			})()
		]
	});
}
//#endregion
export { PharmacyStation as component };
