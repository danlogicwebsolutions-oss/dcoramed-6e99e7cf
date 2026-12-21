import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-OIWeQEun.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth } from "./use-auth-Bhzgy-hn.mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { Dn as Clock, Jt as Image, Pn as CircleCheck, Pt as LoaderCircle, Q as RefreshCw, W as Search, Zn as Building2, gn as ExternalLink, un as FileCheck, v as Upload } from "../_libs/lucide-react.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-C-lmQ_lA.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { a as DialogHeader, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-DIo89e4g.mjs";
import { a as useHospital } from "./use-hospital-BZOZAwVE.mjs";
import { i as TabsTrigger, n as TabsContent, r as TabsList, t as Tabs } from "./tabs-17BonmaC.mjs";
import { t as StaffSessionBanner } from "./StaffSessionBanner-DieqB3ZQ.mjs";
import { t as HospitalPortalShell } from "./portal-shell-DjLgO9yC.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-radiology-CHlbXqf-.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function HospitalRadiology() {
	const ctx = useHospital();
	const { user } = useAuth();
	const hospitalId = ctx.hospital?.id ?? null;
	const hospitalName = ctx.hospital?.name ?? "D-CoRaMed Hospital";
	const [orders, setOrders] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [tab, setTab] = (0, import_react.useState)("pending");
	const [query, setQuery] = (0, import_react.useState)("");
	const [selectedOrder, setSelectedOrder] = (0, import_react.useState)(null);
	const [findings, setFindings] = (0, import_react.useState)("");
	const [impression, setImpression] = (0, import_react.useState)("");
	const [imageFile, setImageFile] = (0, import_react.useState)(null);
	const [uploading, setUploading] = (0, import_react.useState)(false);
	const loadRadiologyOrders = (0, import_react.useCallback)(async () => {
		if (!hospitalId) return;
		setLoading(true);
		const { data, error } = await supabase.from("hospital_diagnostic_orders").select(`id, hospital_id, encounter_id, order_kind, tests, status, clinical_notes, result_notes, result_path, created_at, encounter:hospital_encounters(hospital_patient_id, patient:hospital_patients(full_name, mrn, gender, date_of_birth, phone))`).eq("hospital_id", hospitalId).eq("order_kind", "radiology").order("created_at", { ascending: false });
		setLoading(false);
		if (error) {
			toast.error("Could not load radiology orders.");
			return;
		}
		setOrders((data ?? []).map((o) => ({
			...o,
			hospital_patient_id: o.encounter?.hospital_patient_id,
			patient: o.encounter?.patient,
			test_name: (o.tests ?? []).join(", "),
			results: o.result_notes,
			result_image_url: o.result_path
		})));
	}, [hospitalId]);
	(0, import_react.useEffect)(() => {
		loadRadiologyOrders();
	}, [loadRadiologyOrders]);
	async function handleUploadAndSubmit(ev) {
		ev.preventDefault();
		if (!selectedOrder || !hospitalId) return;
		if (!findings.trim() || !impression.trim()) {
			toast.error("Please provide both radiological findings and clinical impression.");
			return;
		}
		setUploading(true);
		let uploadedUrl = selectedOrder.result_image_url;
		try {
			if (imageFile) {
				const fileExt = imageFile.name.split(".").pop();
				const fileName = `${hospitalId}/${selectedOrder.id}-${Date.now()}.${fileExt}`;
				const { error: uploadErr } = await supabase.storage.from("hospital-diagnostics").upload(fileName, imageFile, { upsert: true });
				if (uploadErr) console.warn("Storage bucket note:", uploadErr.message);
				else {
					const { data: publicUrlData } = supabase.storage.from("hospital-diagnostics").getPublicUrl(fileName);
					uploadedUrl = publicUrlData.publicUrl;
				}
			}
			const formattedReport = `FINDINGS:\n${findings.trim()}\n\nIMPRESSION:\n${impression.trim()}`;
			const { error: updateErr } = await supabase.from("hospital_diagnostic_orders").update({
				status: "completed",
				result_notes: formattedReport,
				result_uploaded_at: (/* @__PURE__ */ new Date()).toISOString(),
				result_path: uploadedUrl,
				handled_by: user?.id ?? null,
				updated_at: (/* @__PURE__ */ new Date()).toISOString()
			}).eq("id", selectedOrder.id).eq("hospital_id", hospitalId);
			if (updateErr) {
				toast.error(updateErr.message);
				setUploading(false);
				return;
			}
			toast.success("Radiology report uploaded and submitted successfully!");
			setSelectedOrder(null);
			setFindings("");
			setImpression("");
			setImageFile(null);
			await loadRadiologyOrders();
		} catch (err) {
			toast.error(err?.message || "Failed to submit report.");
		} finally {
			setUploading(false);
		}
	}
	const pendingOrders = orders.filter((o) => o.status !== "completed");
	const completedOrders = orders.filter((o) => o.status === "completed");
	const filteredOrders = (tab === "pending" ? pendingOrders : completedOrders).filter((o) => {
		const q = query.toLowerCase();
		const patName = o.patient?.full_name?.toLowerCase() ?? "";
		const mrn = o.patient?.mrn?.toLowerCase() ?? "";
		const test = o.test_name.toLowerCase();
		return patName.includes(q) || mrn.includes(q) || test.includes(q);
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(HospitalPortalShell, {
		module: "private_emr",
		ctx,
		title: "Radiology & Imaging Suite",
		referenceLayout: "radiology",
		description: "Manage imaging requests, upload scan results & DICOM files, and issue diagnostic reports.",
		allowed: [
			"radiologist",
			"radiology_technician",
			"hospital_admin",
			"hospital_it",
			"doctor"
		],
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StaffSessionBanner, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-[#0056D2] text-white rounded-3xl p-6 shadow-sm border border-[#0056D2] flex flex-col md:flex-row md:items-center justify-between gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 text-blue-100 text-xs font-bold uppercase tracking-wider mb-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Building2, { className: "w-4 h-4" }),
								" ",
								hospitalName,
								" • Radiology & Medical Imaging"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "text-2xl font-black tracking-tight",
							children: "Radiology Workstation & Report Center"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-blue-50 text-xs mt-1",
							children: "Process imaging requests, upload scan plates, review clinical histories, and issue certified radiology reports."
						})
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						onClick: loadRadiologyOrders,
						variant: "outline",
						className: "bg-[#0056D2] hover:bg-[#0056D2] text-white border-blue-600 text-xs font-bold gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: `w-3.5 h-3.5 ${loading ? "animate-spin" : ""}` }), " Refresh Queue"]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
							className: "rounded-2xl border-slate-200 shadow-sm bg-white",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
								className: "p-5 flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-bold text-slate-500 uppercase tracking-wide",
									children: "Pending Requests"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-2xl font-black text-slate-900",
									children: pendingOrders.length
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid h-12 w-12 place-items-center rounded-2xl border bg-amber-50 border-amber-200 text-amber-700",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "h-6 w-6" })
								})]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
							className: "rounded-2xl border-slate-200 shadow-sm bg-white",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
								className: "p-5 flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-bold text-slate-500 uppercase tracking-wide",
									children: "Completed Reports"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-2xl font-black text-slate-900",
									children: completedOrders.length
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid h-12 w-12 place-items-center rounded-2xl border bg-blue-50 border-blue-100 text-[#0056D2]",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileCheck, { className: "h-6 w-6" })
								})]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
							className: "rounded-2xl border-slate-200 shadow-sm bg-white sm:col-span-2 lg:col-span-1",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
								className: "p-5 flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-bold text-slate-500 uppercase tracking-wide",
									children: "Total Imaging Queue"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-2xl font-black text-slate-900",
									children: orders.length
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid h-12 w-12 place-items-center rounded-2xl border bg-blue-50 border-blue-200 text-blue-700",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Image, { className: "h-6 w-6" })
								})]
							})
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tabs, {
					value: tab,
					onValueChange: setTab,
					className: "space-y-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsList, {
								className: "bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm flex gap-1 h-auto",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
									value: "pending",
									className: "rounded-xl text-xs font-bold data-[state=active]:bg-[#0056D2] data-[state=active]:text-white",
									children: [
										"Pending Requests (",
										pendingOrders.length,
										")"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
									value: "completed",
									className: "rounded-xl text-xs font-bold data-[state=active]:bg-[#0056D2] data-[state=active]:text-white",
									children: [
										"Completed Reports (",
										completedOrders.length,
										")"
									]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative max-w-sm w-full",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3 top-3 h-4 w-4 text-slate-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									placeholder: "Search patient name, MRN, or scan type...",
									value: query,
									onChange: (e) => setQuery(e.target.value),
									className: "pl-9 text-xs bg-white rounded-xl border-slate-200"
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
							value: "pending",
							className: "mt-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
								className: "rounded-2xl border-slate-200 shadow-sm bg-white",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
									className: "border-b border-slate-100 pb-3",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
										className: "text-sm font-extrabold text-slate-900 flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "h-4 w-4 text-amber-600" }), " Pending Imaging Orders Awaiting Radiologist Report"]
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
									className: "p-6",
									children: filteredOrders.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-center py-12 text-xs text-slate-400",
										children: "No pending radiology orders found."
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "space-y-4",
										children: filteredOrders.map((ord) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-5 rounded-2xl border border-slate-200 bg-slate-50/50 text-xs",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-1",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex items-center gap-2",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																className: "font-extrabold text-slate-900 text-sm",
																children: ord.patient?.full_name ?? "Unknown Patient"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
																className: "bg-blue-50 text-[#0056D2] border-blue-100 font-bold",
																children: ord.patient?.mrn || "VS/000001"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
																className: "bg-amber-100 text-amber-800 border-amber-200 font-bold",
																children: "Pending Scan/Report"
															})
														]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "font-bold text-[#0056D2] text-xs mt-0.5",
														children: ["Imaging Order: ", ord.test_name]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "text-slate-500",
														children: [
															"Ordered: ",
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "font-mono text-slate-700",
																children: new Date(ord.created_at).toLocaleString()
															}),
															ord.clinical_notes ? ` · Notes: ${ord.clinical_notes}` : ""
														]
													})
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
												onClick: () => {
													setSelectedOrder(ord);
													setFindings("");
													setImpression("");
													setImageFile(null);
												},
												className: "bg-[#0056D2] hover:bg-[#0056D2] text-white font-bold rounded-xl gap-2 shrink-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "w-4 h-4" }), " Upload & Report"]
											})]
										}, ord.id))
									})
								})]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
							value: "completed",
							className: "mt-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
								className: "rounded-2xl border-slate-200 shadow-sm bg-white",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
									className: "border-b border-slate-100 pb-3",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
										className: "text-sm font-extrabold text-slate-900 flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4 text-blue-600" }), " Completed Radiology & Imaging Reports"]
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
									className: "p-6",
									children: filteredOrders.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-center py-12 text-xs text-slate-400",
										children: "No completed radiology reports found."
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "space-y-4",
										children: filteredOrders.map((ord) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-5 rounded-2xl border border-slate-200 bg-white text-xs shadow-sm",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-1.5 flex-1",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex items-center gap-2",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																className: "font-extrabold text-slate-900 text-sm",
																children: ord.patient?.full_name ?? "Unknown Patient"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
																className: "bg-[#00A69C]/15 text-[#00A69C] border-blue-100 font-bold",
																children: ord.patient?.mrn || "VS/000001"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
																className: "bg-[#00A69C]/15 text-[#00A69C] border-blue-100 font-bold",
																children: "Completed"
															})
														]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "font-bold text-slate-900 text-xs",
														children: ["Imaging Study: ", ord.test_name]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "bg-slate-50 p-3 rounded-xl border border-slate-100 font-mono text-[11px] whitespace-pre-wrap text-slate-700",
														children: ord.results || "No text report recorded."
													}),
													ord.result_image_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "pt-1 flex items-center gap-2",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
															href: ord.result_image_url,
															target: "_blank",
															rel: "noreferrer",
															className: "inline-flex items-center gap-1.5 text-[#0056D2] font-bold hover:underline",
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Image, { className: "w-3.5 h-3.5" }),
																" View Scan / DICOM Image ",
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "w-3 h-3" })
															]
														})
													}) : null
												]
											})
										}, ord.id))
									})
								})]
							})
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
					open: Boolean(selectedOrder),
					onOpenChange: (open) => !open && setSelectedOrder(null),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
						className: "max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, {
							className: "text-base font-extrabold flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Image, { className: "h-5 w-5 text-[#0056D2]" }), " Issue Radiology Report & Upload Scan"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogDescription, {
							className: "text-xs",
							children: [
								"Patient: ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-bold text-slate-900",
									children: selectedOrder?.patient?.full_name
								}),
								" (",
								selectedOrder?.patient?.mrn || "VS/000001",
								") · Study: ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-bold text-slate-900",
									children: selectedOrder?.test_name
								})
							]
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: handleUploadAndSubmit,
							className: "space-y-4 text-xs pt-2",
							children: [
								selectedOrder?.clinical_notes ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl bg-amber-50 border border-amber-200 p-3 text-amber-900",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-bold",
											children: "Doctor's Clinical Notes:"
										}),
										" ",
										selectedOrder.clinical_notes
									]
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
											className: "font-bold",
											children: "Upload Scan Image / DICOM / Plate (Optional)"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											type: "file",
											accept: "image/*,application/pdf",
											onChange: (e) => setImageFile(e.target.files?.[0] ?? null),
											className: "bg-slate-50 cursor-pointer text-xs"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] text-slate-500",
											children: "Attach X-Ray image, Ultrasound snapshot, MRI/CT scan file, or PDF report."
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										className: "font-bold",
										children: "Radiological Findings *"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
										required: true,
										rows: 4,
										placeholder: "Detail anatomical observations, radiopacity, dimensions, masses, bone integrity...",
										value: findings,
										onChange: (e) => setFindings(e.target.value),
										className: "bg-slate-50"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										className: "font-bold",
										children: "Clinical Impression / Conclusion *"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
										required: true,
										rows: 3,
										placeholder: "Provide final diagnosis, BIRADS score, or pathological impression...",
										value: impression,
										onChange: (e) => setImpression(e.target.value),
										className: "bg-slate-50"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-end gap-2 pt-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										type: "button",
										variant: "outline",
										className: "rounded-xl font-bold",
										onClick: () => setSelectedOrder(null),
										children: "Cancel"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										type: "submit",
										disabled: uploading,
										className: "bg-[#00A69C] hover:bg-[#00857D] text-white font-bold rounded-xl gap-2",
										children: [uploading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-4 h-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4" }), "Sign & Submit Report"]
									})]
								})
							]
						})]
					})
				})
			]
		})]
	});
}
//#endregion
export { HospitalRadiology as component };
