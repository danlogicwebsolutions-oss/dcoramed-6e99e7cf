import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-OIWeQEun.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth } from "./use-auth-Bhzgy-hn.mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { Dn as Clock, H as Send, Pn as CircleCheck, Pt as LoaderCircle, Q as RefreshCw, W as Search, Zn as Building2, gn as ExternalLink, in as FlaskConical, un as FileCheck, ut as Pencil } from "../_libs/lucide-react.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-Dg1urBTx.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-C-lmQ_lA.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-DIo89e4g.mjs";
import { a as useHospital } from "./use-hospital-BZOZAwVE.mjs";
import { i as TabsTrigger, n as TabsContent, r as TabsList, t as Tabs } from "./tabs-17BonmaC.mjs";
import { t as StaffSessionBanner } from "./StaffSessionBanner-DieqB3ZQ.mjs";
import { t as HospitalPortalShell } from "./portal-shell-DjLgO9yC.mjs";
import { n as findTest } from "./lab-catalog-BrgGCDCm.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-lab-DN_BBa67.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var NOT_PERFORMED = "Not performed";
var FLAGS = [
	"Not flagged",
	"High",
	"Low",
	"Abnormal",
	"Critical",
	"Indeterminate"
];
function rowKey(test, analyte) {
	return `${test}::${analyte}`;
}
function parseInitialReport(blocks, report) {
	const parsed = {};
	for (const line of report.split(/\r?\n/)) {
		const cells = line.split("|").map((cell) => cell.trim());
		if (cells.length < 3 || !line.trim().startsWith("|") || cells[1] === "Parameter" || cells[1].startsWith("---")) continue;
		const analyteName = cells[1];
		const analyte = blocks.flatMap((block) => block.analytes.map((item) => ({
			test: block.test,
			item
		}))).find(({ item }) => item.name === analyteName);
		if (!analyte) continue;
		const key = rowKey(analyte.test, analyteName);
		let value = cells[2] ?? "";
		if (analyte.item.unit && value.endsWith(` ${analyte.item.unit}`)) value = value.slice(0, -analyte.item.unit.length).trim();
		const candidate = (cells[4] ?? "").match(/Flag:\s*(.+)/i)?.[1]?.trim() ?? "Not flagged";
		const flag = FLAGS.includes(candidate) ? candidate : "Not flagged";
		parsed[key] = {
			value,
			flag
		};
	}
	return parsed;
}
function toReport(blocks, values) {
	return blocks.map(({ test, analytes }) => {
		return `${test}\n| Parameter | Result | Reference interval | Flag |\n| --- | --- | --- | --- |\n${analytes.map((analyte) => {
			const result = values[rowKey(test, analyte.name)] ?? {
				value: "",
				flag: "Not flagged"
			};
			const unit = analyte.unit ? ` ${analyte.unit}` : "";
			const reference = analyte.range ? `Reference: ${analyte.range}${unit}` : "Not specified";
			const flag = result.flag !== "Not flagged" ? result.flag : "Not flagged";
			return `| ${analyte.name} | ${result.value.trim()}${unit} | ${reference} | ${flag} |`;
		}).join("\n")}`;
	}).join("\n\n");
}
function isComplete(blocks, values) {
	return blocks.length > 0 && blocks.every((block) => block.analytes.every((analyte) => Boolean(values[rowKey(block.test, analyte.name)]?.value.trim())));
}
/** Structured, catalogue-driven result table. Flags are selected by lab staff, never inferred. */
function HospitalLabResults({ tests, initialReport = "", onChange }) {
	const blocks = (0, import_react.useMemo)(() => tests.map((label) => {
		const found = findTest(label);
		return {
			test: found?.name ?? label,
			analytes: found?.analytes?.length ? found.analytes : [{ name: label }]
		};
	}), [tests]);
	const [values, setValues] = (0, import_react.useState)(() => parseInitialReport(blocks, initialReport));
	(0, import_react.useEffect)(() => {
		onChange(toReport(blocks, values), isComplete(blocks, values));
	}, [
		blocks,
		onChange,
		values
	]);
	function update(test, analyte, patch) {
		const key = rowKey(test, analyte.name);
		setValues((current) => ({
			...current,
			[key]: {
				value: current[key]?.value ?? "",
				flag: current[key]?.flag ?? "Not flagged",
				...patch
			}
		}));
	}
	if (!blocks.length) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900",
		children: "No tests are attached to this order. Add the ordered test before entering results."
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-semibold text-slate-900",
					children: "Structured test parameters"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
					variant: "outline",
					children: [blocks.reduce((count, block) => count + block.analytes.length, 0), " parameters"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs leading-relaxed text-slate-600",
				children: "Enter a result for each requested parameter. Reference intervals are catalogue guidance only—verify the laboratory's validated, method-, age- and sex-specific interval before reporting. Flags must be selected by qualified laboratory staff; the system does not interpret results."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-4",
				children: blocks.map((block) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "overflow-hidden rounded-xl border border-slate-200",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "bg-slate-100 px-4 py-3 text-sm font-bold text-slate-900",
						children: block.test
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "overflow-x-auto",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
							className: "w-full min-w-[760px] text-left text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
								className: "bg-slate-50 text-slate-600",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "px-3 py-2 font-semibold",
										children: "Parameter"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "px-3 py-2 font-semibold",
										children: "Result"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "px-3 py-2 font-semibold",
										children: "Unit"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "px-3 py-2 font-semibold",
										children: "Reference interval"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "px-3 py-2 font-semibold",
										children: "Flag"
									})
								] })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
								className: "divide-y divide-slate-100",
								children: block.analytes.map((analyte) => {
									const key = rowKey(block.test, analyte.name);
									const current = values[key] ?? {
										value: "",
										flag: "Not flagged"
									};
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
										className: "align-middle",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												scope: "row",
												className: "px-3 py-3 font-medium text-slate-900",
												children: analyte.name
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
												className: "px-3 py-2",
												children: analyte.options?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
													value: current.value,
													onValueChange: (value) => update(block.test, analyte, { value }),
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
														"aria-label": `${analyte.name} result`,
														className: "h-9 min-w-40",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Select result" })
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [analyte.options.map((option) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
														value: option,
														children: option
													}, option)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
														value: NOT_PERFORMED,
														children: NOT_PERFORMED
													})] })]
												}) : current.value === NOT_PERFORMED ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													className: "rounded-md border px-3 py-2 text-slate-700 hover:bg-slate-50",
													onClick: () => update(block.test, analyte, { value: "" }),
													children: "Not performed · Change"
												}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
														"aria-label": `${analyte.name} result`,
														inputMode: "decimal",
														value: current.value,
														onChange: (event) => update(block.test, analyte, { value: event.target.value }),
														placeholder: "Enter measured result",
														className: "h-9 min-w-40"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														className: "shrink-0 text-[11px] text-slate-600 underline",
														onClick: () => update(block.test, analyte, { value: NOT_PERFORMED }),
														children: "Not performed"
													})]
												})
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
												className: "px-3 py-2 text-slate-600",
												children: analyte.unit ?? "—"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
												className: "px-3 py-2 text-slate-600",
												children: analyte.range ?? "Not specified"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
												className: "px-3 py-2",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
													value: current.flag,
													onValueChange: (flag) => update(block.test, analyte, { flag }),
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
														"aria-label": `${analyte.name} flag`,
														className: "h-9 min-w-32",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: FLAGS.map((flag) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
														value: flag,
														children: flag
													}, flag)) })]
												})
											})
										]
									}, key);
								})
							})]
						})
					})]
				}, block.test))
			})
		]
	});
}
function labReportError(error) {
	if (error && typeof error === "object" && "message" in error && typeof error.message === "string") {
		if ("code" in error && error.code === "PGRST116") return "The report was not saved. Check your laboratory access and that this order has been paid for or vetted, then refresh and retry.";
		return error.message;
	}
	return "Failed to submit lab report. Your entries have been kept; please retry.";
}
var PARAMETER_SECTION = "TEST PARAMETER VALUES & METRICS";
var REMARKS_SECTION = "PATHOLOGIST REMARKS & CLINICAL INTERPRETATION";
function reportSections(report) {
	if (!report) return {
		parameters: "",
		remarks: ""
	};
	const remarksIndex = report.indexOf(REMARKS_SECTION);
	if (remarksIndex >= 0) {
		const beforeRemarks = report.slice(0, remarksIndex);
		const parameterIndex = beforeRemarks.indexOf(PARAMETER_SECTION);
		return {
			parameters: parameterIndex >= 0 ? beforeRemarks.slice(parameterIndex + 31).trim() : beforeRemarks.trim(),
			remarks: report.slice(remarksIndex + 45).trim()
		};
	}
	const legacyParameters = "PARAMETER VALUES:";
	const legacyRemarksIndex = report.indexOf("PATHOLOGIST REMARKS / INTERPRETATION:");
	if (legacyRemarksIndex >= 0) {
		const beforeRemarks = report.slice(0, legacyRemarksIndex);
		const parameterIndex = beforeRemarks.indexOf(legacyParameters);
		return {
			parameters: (parameterIndex >= 0 ? beforeRemarks.slice(parameterIndex + 17) : beforeRemarks).trim(),
			remarks: report.slice(legacyRemarksIndex + 37).trim()
		};
	}
	return {
		parameters: report.trim(),
		remarks: ""
	};
}
function HospitalLab() {
	const ctx = useHospital();
	const { user } = useAuth();
	const hospitalId = ctx.hospital?.id ?? null;
	const hospitalName = ctx.hospital?.name ?? "D-Coramed Hospital";
	const [orders, setOrders] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [tab, setTab] = (0, import_react.useState)("pending");
	const [query, setQuery] = (0, import_react.useState)("");
	const [selectedOrder, setSelectedOrder] = (0, import_react.useState)(null);
	const [editingCompleted, setEditingCompleted] = (0, import_react.useState)(false);
	const [editInstance, setEditInstance] = (0, import_react.useState)(0);
	const [labValues, setLabValues] = (0, import_react.useState)("");
	const [parametersComplete, setParametersComplete] = (0, import_react.useState)(false);
	const [pathologistRemarks, setPathologistRemarks] = (0, import_react.useState)("");
	const [reportFile, setReportFile] = (0, import_react.useState)(null);
	const [selectedTest, setSelectedTest] = (0, import_react.useState)(null);
	const sentTestsOf = (order) => {
		if (!order?.results) return [];
		return Array.from(order.results.matchAll(/=== TEST: (.+?) ===/g)).map((m) => m[1].trim());
	};
	const [uploading, setUploading] = (0, import_react.useState)(false);
	const loadLabOrders = (0, import_react.useCallback)(async () => {
		if (!hospitalId) {
			setLoading(false);
			return;
		}
		setLoading(true);
		const { data, error } = await supabase.from("hospital_diagnostic_orders").select("id, hospital_id, encounter_id, order_kind, tests, status, clinical_notes, result_notes, result_path, created_at, encounter:hospital_encounters(hospital_patient_id, patient:hospital_patients(full_name, mrn, gender, date_of_birth, phone))").eq("hospital_id", hospitalId).eq("order_kind", "lab").eq("release_status", "released").order("created_at", { ascending: false });
		setLoading(false);
		if (error) {
			toast.error("Could not load laboratory orders.");
			return;
		}
		const filteredData = (data ?? []).filter((o) => {
			if (o.requires_approval === true) return o.payment_status === "approved" || o.payment_status === "paid" || o.hmo_approval_status === "approved";
			return true;
		});
		setOrders(filteredData.map((order) => ({
			...order,
			hospital_patient_id: order.encounter?.hospital_patient_id,
			patient: order.encounter?.patient,
			tests: order.tests ?? [],
			test_name: (order.tests ?? []).join(", "),
			results: order.result_notes,
			result_image_url: order.result_path
		})));
	}, [hospitalId]);
	(0, import_react.useEffect)(() => {
		loadLabOrders();
	}, [loadLabOrders]);
	function openOrder(order, editCompleted = false, singleTest) {
		const sections = reportSections(editCompleted ? order.results : null);
		setSelectedTest(editCompleted ? null : singleTest ?? null);
		setSelectedOrder(order);
		setEditingCompleted(editCompleted);
		setEditInstance((instance) => instance + 1);
		setLabValues(sections.parameters);
		setParametersComplete(false);
		setPathologistRemarks(sections.remarks);
		setReportFile(null);
	}
	function closeEditor() {
		if (uploading) return;
		setSelectedOrder(null);
		setEditingCompleted(false);
	}
	async function handleUploadAndSubmit(event) {
		event.preventDefault();
		if (!selectedOrder || !hospitalId) return;
		if (!parametersComplete || !labValues.trim()) {
			toast.error("Complete every test parameter or mark it Not performed before publishing.");
			return;
		}
		setUploading(true);
		let uploadedUrl = selectedOrder.result_image_url;
		try {
			if (reportFile) {
				const extension = reportFile.name.split(".").pop() || "file";
				const fileName = `lab-${hospitalId}/${selectedOrder.id}-${Date.now()}.${extension}`;
				const { error: uploadError } = await supabase.storage.from("hospital-diagnostics").upload(fileName, reportFile, { upsert: true });
				if (uploadError) throw uploadError;
				const { data } = supabase.storage.from("hospital-diagnostics").getPublicUrl(fileName);
				uploadedUrl = data.publicUrl;
			}
			const thisTest = selectedTest ?? selectedOrder.tests.join(", ");
			const alreadySent = editingCompleted ? [] : sentTestsOf(selectedOrder);
			const thisSection = `${`=== TEST: ${thisTest} ===`}\n${PARAMETER_SECTION}\n${labValues.trim()}\n\n${REMARKS_SECTION}\n${pathologistRemarks.trim()}`;
			const existing = (selectedOrder.results ?? "").trim();
			const report = editingCompleted ? thisSection : existing ? `${existing}\n\n${thisSection}` : thisSection;
			const sentAfter = Array.from(/* @__PURE__ */ new Set([...alreadySent, thisTest]));
			const allSent = editingCompleted || selectedOrder.tests.every((tt) => sentAfter.includes(tt));
			const { error: updateError } = await supabase.from("hospital_diagnostic_orders").update({
				status: allSent ? "completed" : "in_progress",
				result_notes: report,
				result_path: uploadedUrl,
				result_uploaded_at: (/* @__PURE__ */ new Date()).toISOString(),
				handled_by: user?.id ?? null,
				updated_at: (/* @__PURE__ */ new Date()).toISOString()
			}).eq("id", selectedOrder.id).eq("hospital_id", hospitalId).eq("order_kind", "lab").eq("release_status", "released").select("id").single();
			if (updateError) throw updateError;
			if (allSent && selectedOrder.encounter_id) {
				const { error: encError } = await supabase.from("hospital_encounters").update({
					stage: "review",
					status: "waiting_for_review"
				}).eq("id", selectedOrder.encounter_id).eq("hospital_id", hospitalId);
				if (encError) toast.error(`Result saved but encounter not moved to review: ${encError.message}`);
			}
			toast.success(allSent ? editingCompleted ? "Corrected laboratory report saved and resent." : "Last result sent - order completed, sent to doctor review." : `Result for ${thisTest} sent (${sentAfter.length}/${selectedOrder.tests.length}). ${selectedOrder.tests.length - sentAfter.length} test(s) remaining.`);
			setSelectedOrder(null);
			setEditingCompleted(false);
			await loadLabOrders();
		} catch (error) {
			toast.error(labReportError(error));
		} finally {
			setUploading(false);
		}
	}
	const pendingOrders = orders.filter((order) => order.status !== "completed");
	const completedOrders = orders.filter((order) => order.status === "completed");
	const visibleOrders = (tab === "pending" ? pendingOrders : completedOrders).filter((order) => {
		const term = query.trim().toLowerCase();
		return !term || order.patient?.full_name?.toLowerCase().includes(term) || order.patient?.mrn?.toLowerCase().includes(term) || order.tests.join(" ").toLowerCase().includes(term);
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(HospitalPortalShell, {
		module: "private_emr",
		ctx,
		title: "Laboratory & Pathology Suite",
		description: "Manage laboratory requisitions, capture structured parameter results, attach reports, and publish findings.",
		allowed: [
			"lab_scientist",
			"hospital_admin",
			"doctor",
			"nurse"
		],
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StaffSessionBanner, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "flex flex-col justify-between gap-4 rounded-3xl border border-[#0056D2] bg-[#0056D2] p-6 text-white md:flex-row md:items-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-100",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Building2, { className: "h-4 w-4" }),
									hospitalName,
									" · Medical Laboratory & Pathology"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "text-2xl font-black tracking-tight",
								children: "Laboratory Workstation & Analysis Center"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-xs text-blue-50",
								children: "Record measured results, verify applicable reference intervals, and sign off reports."
							})
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							onClick: () => void loadLabOrders(),
							variant: "outline",
							className: "gap-2 border-blue-600 bg-[#0056D2] text-xs font-bold text-white hover:bg-[#0056D2]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: `h-3.5 w-3.5 ${loading ? "animate-spin" : ""}` }), "Refresh queue"]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricCard, {
								title: "Pending lab tests",
								value: pendingOrders.length,
								icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "h-6 w-6" }),
								tone: "amber"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricCard, {
								title: "Completed results",
								value: completedOrders.length,
								icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileCheck, { className: "h-6 w-6" }),
								tone: "teal"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricCard, {
								title: "Total requisitions",
								value: orders.length,
								icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FlaskConical, { className: "h-6 w-6" }),
								tone: "blue"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tabs, {
						value: tab,
						onValueChange: setTab,
						className: "space-y-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-col justify-between gap-3 sm:flex-row sm:items-center",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsList, {
									className: "h-auto rounded-2xl border bg-white p-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
										value: "pending",
										className: "rounded-xl",
										children: [
											"Pending (",
											pendingOrders.length,
											")"
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
										value: "completed",
										className: "rounded-xl",
										children: [
											"Completed (",
											completedOrders.length,
											")"
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative w-full sm:max-w-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3 top-2.5 h-4 w-4 text-slate-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										value: query,
										onChange: (event) => setQuery(event.target.value),
										placeholder: "Search patient, MRN, or test",
										className: "rounded-xl bg-white pl-9"
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
								value: "pending",
								className: "mt-0",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OrderList, {
									orders: visibleOrders,
									pending: true,
									onOpen: openOrder,
									loading
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
								value: "completed",
								className: "mt-0",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OrderList, {
									orders: visibleOrders,
									onOpen: openOrder,
									loading
								})
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: Boolean(selectedOrder),
				onOpenChange: (open) => {
					if (!open) closeEditor();
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "max-h-[92vh] max-w-6xl overflow-y-auto rounded-2xl",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, {
							className: "flex items-center gap-2 text-base font-extrabold",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FlaskConical, { className: "h-5 w-5 text-[#0056D2]" }), editingCompleted ? "Edit & Resend Completed Report" : selectedTest ? `Enter Values & Send — ${selectedTest}` : "Enter Lab Values & Sign Report"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogDescription, { children: [
							"Patient: ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: selectedOrder?.patient?.full_name ?? "Unknown patient" }),
							" (",
							selectedOrder?.patient?.mrn ?? "No MRN",
							") · Test: ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: selectedTest ?? selectedOrder?.tests.join(", ") })
						] })] }),
						editingCompleted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900",
							children: "Saving will replace the current report for this order and make the corrected version available to the doctor and patient record."
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: handleUploadAndSubmit,
							className: "space-y-5 pt-2",
							children: [
								selectedOrder?.clinical_notes ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Doctor's instructions / notes:" }),
										" ",
										selectedOrder.clinical_notes
									]
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
									className: "space-y-3 rounded-xl border bg-white p-4",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
											className: "text-sm font-bold text-slate-900",
											children: ["Test Parameter Values & Metrics ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-destructive",
												children: "*"
											})]
										}),
										selectedOrder ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HospitalLabResults, {
											tests: selectedTest ? [selectedTest] : selectedOrder.tests,
											initialReport: labValues,
											onChange: (report, complete) => {
												setLabValues(report);
												setParametersComplete(complete);
											}
										}, `${selectedOrder.id}-${editInstance}`) : null,
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-slate-500",
											children: "Required: record every ordered parameter or explicitly mark it not performed. Confirm units, instrument and local reference intervals before verification."
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										htmlFor: "pathologist-remarks",
										className: "font-bold",
										children: "Pathologist Remarks & Clinical Interpretation"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
										id: "pathologist-remarks",
										rows: 4,
										value: pathologistRemarks,
										onChange: (event) => setPathologistRemarks(event.target.value),
										placeholder: "Document the professional interpretation, limitations, and recommendations relevant to the findings."
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
											htmlFor: "lab-report-file",
											className: "font-bold",
											children: "Attach laboratory document / PDF scan (optional)"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											id: "lab-report-file",
											type: "file",
											accept: "image/*,application/pdf",
											onChange: (event) => setReportFile(event.target.files?.[0] ?? null)
										}),
										reportFile ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs text-slate-500",
											children: ["Selected: ", reportFile.name]
										}) : selectedOrder?.result_image_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-slate-500",
											children: "Current attachment will remain unless you upload a replacement."
										}) : null
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									type: "button",
									variant: "outline",
									disabled: uploading,
									onClick: closeEditor,
									children: "Cancel"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									type: "submit",
									disabled: uploading || !parametersComplete,
									className: "gap-2 bg-[#00A69C] text-white hover:bg-[#00A69C]",
									children: [uploading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : editingCompleted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "h-4 w-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4" }), uploading ? "Sending…" : editingCompleted ? "Save & resend corrected report" : selectedTest ? `Send ${selectedTest} result` : "Verify & publish results"]
								})] })
							]
						})
					]
				})
			})
		]
	});
}
function MetricCard({ title, value, icon, tone }) {
	const color = {
		amber: "border-amber-200 bg-amber-50 text-amber-700",
		teal: "border-blue-100 bg-blue-50 text-[#0056D2]",
		blue: "border-blue-200 bg-blue-50 text-blue-700"
	}[tone];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
		className: "rounded-2xl border-slate-200 bg-white shadow-sm",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
			className: "flex items-center justify-between p-5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-bold uppercase tracking-wide text-slate-500",
				children: title
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-2xl font-black text-slate-900",
				children: value
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: `grid h-12 w-12 place-items-center rounded-2xl border ${color}`,
				children: icon
			})]
		})
	});
}
function OrderList({ orders, pending = false, onOpen, loading }) {
	if (loading && !orders.length) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
		className: "p-8 text-center text-sm text-muted-foreground",
		children: "Loading laboratory orders…"
	}) });
	if (!orders.length) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
		className: "p-10 text-center text-sm text-muted-foreground",
		children: [
			"No ",
			pending ? "pending" : "completed",
			" laboratory orders found."
		]
	}) });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "space-y-4",
		children: orders.map((order) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
			className: "rounded-2xl border-slate-200 bg-white shadow-sm",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
				className: "pb-3",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-start justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
							className: "text-base",
							children: order.patient?.full_name ?? "Unknown patient"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted-foreground",
							children: [
								"MRN: ",
								order.patient?.mrn ?? "—",
								" · Requested ",
								new Date(order.created_at).toLocaleString()
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
						variant: pending ? "secondary" : "default",
						children: pending ? order.status.replaceAll("_", " ") : "Completed"
					})]
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm font-semibold text-[#0056D2]",
						children: ["Tests: ", order.tests.join(", ") || "No tests listed"]
					}),
					order.clinical_notes ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-slate-600",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Clinical notes:" }),
							" ",
							order.clinical_notes
						]
					}) : null,
					!pending && order.results ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
						className: "overflow-x-auto whitespace-pre-wrap rounded-xl border bg-slate-50 p-4 font-mono text-xs leading-relaxed text-slate-700",
						children: order.results
					}) : null,
					order.result_image_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: order.result_image_url,
						target: "_blank",
						rel: "noreferrer",
						className: "inline-flex items-center gap-1.5 text-sm font-semibold text-[#0056D2] hover:underline",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-4 w-4" }), "View attached report"]
					}) : null,
					pending ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [order.tests.map((testName) => {
							const sent = (order.results ?? "").includes(`=== TEST: ${testName} ===`);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2 rounded-xl border p-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-sm font-medium",
									children: [
										testName,
										" ",
										sent ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
											className: "bg-blue-50 text-[#0056D2]",
											children: "Sent ✓"
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
											variant: "secondary",
											children: "Pending"
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									disabled: sent,
									onClick: () => onOpen(order, false, testName),
									className: "gap-2 rounded-xl bg-[#0056D2] text-white hover:bg-[#0056D2]",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "h-4 w-4" }), sent ? "Sent" : `Send ${testName}`]
								})]
							}, testName);
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-slate-500",
							children: "Send each test as soon as it is ready. Order completes when the last test is sent."
						})]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						onClick: () => onOpen(order, true),
						variant: "outline",
						className: "gap-2 rounded-xl border-blue-100 text-[#0056D2] hover:bg-blue-50",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { className: "h-4 w-4" }), "Edit & resend"]
					})
				]
			})]
		}, order.id))
	});
}
//#endregion
export { HospitalLab as component };
