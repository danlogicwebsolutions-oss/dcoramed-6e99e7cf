import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-OIWeQEun.mjs";
import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DXJhUVBW.mjs";
import { t as createSsrRpc } from "./createSsrRpc-hw3ZfnqM.mjs";
import { c as stringType, o as objectType, r as enumType } from "../_libs/zod.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth } from "./use-auth-Bhzgy-hn.mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { Lt as ListChecks, Pn as CircleCheck, Pt as LoaderCircle, in as FlaskConical, yn as Download } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as Checkbox } from "./checkbox-kt6FvQcE.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-Dg1urBTx.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, s as DialogTrigger, t as Dialog } from "./dialog-DIo89e4g.mjs";
import { t as LAB_CATEGORIES } from "./lab-catalog-BrgGCDCm.mjs";
import { n as ScrollArea, t as ResultEntry } from "./result-entry-DPJXnF9w.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/lab-orders-vcic-8s4.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var decideSchema = objectType({
	orderId: stringType().uuid(),
	decision: enumType(["accept", "reject"]),
	reason: stringType().max(400).optional()
});
var collectSchema = objectType({ orderId: stringType().uuid() });
var resultSchema = objectType({
	orderId: stringType().uuid(),
	resultPath: stringType().min(3).max(400),
	resultNotes: stringType().max(2e3).optional()
});
var viewSchema = objectType({ orderId: stringType().uuid() });
/** Lab accepts or rejects an incoming order. Rejections must carry a reason. */
var decideLabOrder = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => decideSchema.parse(d)).handler(createSsrRpc("badbaab290ea606e56abc0a3a003a9efe00b7ab11b03ddfcb39c4b089ed00663"));
/** Lab confirms the sample has been collected from the patient. */
var markSampleCollected = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => collectSchema.parse(d)).handler(createSsrRpc("713b7c81a3145ead5ce484f8c76176372ea101004da73e4e2a2473dea065f52c"));
/** Lab publishes the finished report (file already uploaded to the private bucket). */
var publishLabResult = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => resultSchema.parse(d)).handler(createSsrRpc("180d8c2f212ecf926a85a7c9e20067eda9410e6260d2c444083457ddaba0fff3"));
/**
* Update a published lab order's result notes and doctor review comment.
* Only lab staff or platform admins may edit a published result.
*/
var updateLabOrder = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	orderId: stringType().uuid(),
	resultNotes: stringType().max(2e3).optional(),
	doctorReviewNote: stringType().max(2e3).optional()
}).parse(d)).handler(createSsrRpc("52525058c3b35c99a31cb416c22382de722e54246cef989fdb9be27c369f458b"));
/** Short-lived signed link to a report, for the patient, ordering doctor, lab or admin. */
var getLabResultLink = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => viewSchema.parse(d)).handler(createSsrRpc("806e610a09ab1c55f63706c917f7e951026e471956cfcb384fc8c544d52f97f4"));
function matchingClinicalServices(services, query) {
	const term = query.trim().toLowerCase();
	if (term.length < 3) return [];
	return services.filter((service) => service.name.toLowerCase().includes(term));
}
/**
* Categorised picker for laboratory and imaging requests.
* Doctors tick the exact investigations instead of typing free text.
*/
function TestPicker({ kind, selected, onChange, triggerLabel = "Choose tests", hospitalId, inline = false }) {
	const [open, setOpen] = (0, import_react.useState)(false);
	const [query, setQuery] = (0, import_react.useState)("");
	const [draft, setDraft] = (0, import_react.useState)(selected);
	const [hospitalTests, setHospitalTests] = (0, import_react.useState)([]);
	const [loadError, setLoadError] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!hospitalId) return;
		let cancelled = false;
		setHospitalTests([]);
		setLoadError(false);
		supabase.from("hospital_catalog_items").select("id, custom_name, price, master_medical_items(name)").eq("hospital_id", hospitalId).eq("category", kind === "radiology" ? "IMAGING" : "LAB").eq("is_active", true).order("created_at").then(({ data, error }) => {
			if (cancelled) return;
			setLoadError(Boolean(error));
			setHospitalTests((data ?? []).flatMap((item) => {
				const name = item.custom_name ?? item.master_medical_items?.name;
				return name ? [{
					id: item.id,
					name,
					price: item.price
				}] : [];
			}));
		});
		return () => {
			cancelled = true;
		};
	}, [hospitalId, kind]);
	const categories = (0, import_react.useMemo)(() => {
		const q = query.trim().toLowerCase();
		if (hospitalId) return [{
			id: "hospital",
			name: kind === "radiology" ? "Hospital imaging" : "Hospital laboratory",
			tests: hospitalTests.filter((test) => !q || test.name.toLowerCase().includes(q))
		}].filter((c) => c.tests.length > 0);
		return LAB_CATEGORIES.filter((c) => !kind || c.kind === kind).map((c) => ({
			...c,
			tests: c.tests.filter((t) => !q || t.name.toLowerCase().includes(q))
		})).filter((c) => c.tests.length > 0);
	}, [
		kind,
		query,
		hospitalId,
		hospitalTests
	]);
	function toggle(name) {
		setDraft((prev) => prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]);
	}
	if (inline) {
		const services = hospitalId ? hospitalTests : LAB_CATEGORIES.filter((category) => !kind || category.kind === kind).flatMap((category) => category.tests);
		const matches = matchingClinicalServices(services, query);
		const addService = (name) => {
			if (!selected.includes(name)) onChange([...selected, name]);
			setQuery("");
		};
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "min-w-0 flex-1 space-y-2",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					"aria-label": kind === "radiology" ? "Search radiology services" : "Search laboratory services",
					placeholder: kind === "radiology" ? "Search imaging (3 letters)" : "Search laboratory tests (3 letters)",
					value: query,
					onChange: (event) => setQuery(event.target.value)
				}),
				query.trim().length >= 3 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "max-h-52 overflow-y-auto rounded-md border",
					role: "listbox",
					"aria-label": "Matching services",
					children: [matches.map((service) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "ghost",
						role: "option",
						"aria-selected": selected.includes(service.name),
						className: "h-auto w-full justify-start whitespace-normal text-left",
						onClick: () => addService(service.name),
						children: service.name
					}, service.id)), !matches.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "p-3 text-sm text-muted-foreground",
						children: loadError ? "Could not load hospital services." : "No matching service."
					}) : null]
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
					value: "",
					onValueChange: addService,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
						"aria-label": kind === "radiology" ? "Radiology services" : "Laboratory services",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Select service" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: services.map((service) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
						value: service.name,
						children: service.name
					}, service.id)) })]
				}),
				selected.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-1",
					children: selected.map((name) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						type: "button",
						size: "sm",
						variant: "secondary",
						className: "h-auto max-w-full whitespace-normal text-left",
						"aria-label": `Remove ${name}`,
						onClick: () => onChange(selected.filter((item) => item !== name)),
						children: [name, " ×"]
					}, name))
				}) : null
			]
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Dialog, {
		open,
		onOpenChange: (o) => {
			if (o) setDraft(selected);
			setOpen(o);
		},
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTrigger, {
			asChild: true,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				type: "button",
				size: "sm",
				variant: "outline",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListChecks, { className: "mr-2 h-4 w-4" }),
					triggerLabel,
					selected.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
						className: "ml-2",
						variant: "secondary",
						children: selected.length
					}) : null
				]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "max-w-2xl",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Select investigations" }) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					placeholder: "Search a test, e.g. FBC, Widal, Obstetric scan",
					value: query,
					onChange: (e) => setQuery(e.target.value)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScrollArea, {
					className: "h-[55vh] pr-3",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-5",
						children: [categories.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground",
							children: c.name
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid gap-2 sm:grid-cols-2",
							children: c.tests.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex cursor-pointer items-start gap-2 rounded-md border p-2 text-sm hover:bg-muted/50",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
									checked: draft.includes(t.name),
									onCheckedChange: () => toggle(t.name)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t.name })]
							}, t.id))
						})] }, c.id)), categories.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: loadError ? "Could not load hospital tests. Reopen this page to retry." : "No test matches that search."
						}) : null]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, {
					className: "gap-2 sm:justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-sm text-muted-foreground",
						children: [draft.length, " selected"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "ghost",
							size: "sm",
							onClick: () => setDraft([]),
							children: "Clear"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							onClick: () => {
								onChange(draft);
								setOpen(false);
							},
							children: "Add to request"
						})]
					})]
				})
			]
		})]
	});
}
var STATUS_TONE = {
	ordered: "outline",
	accepted: "secondary",
	sample_collected: "secondary",
	completed: "default",
	rejected: "destructive"
};
function LabOrders() {
	const { user, hasRole } = useAuth();
	const isLab = hasRole("lab_admin");
	const isDoctor = hasRole("doctor") || hasRole("nurse");
	const [rows, setRows] = (0, import_react.useState)([]);
	const [busy, setBusy] = (0, import_react.useState)(null);
	const load = (0, import_react.useCallback)(async () => {
		const { data } = await supabase.from("lab_orders").select("id, tests, status, clinical_notes, result_notes, result_path, rejection_reason, accepted_at, sample_collected_at, created_at, booking_id, patient_user_id, doctor_review_note").order("created_at", { ascending: false });
		setRows(data ?? []);
	}, []);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	const decide = useServerFn(decideLabOrder);
	const collect = useServerFn(markSampleCollected);
	const publish = useServerFn(publishLabResult);
	const update = useServerFn(updateLabOrder);
	const link = useServerFn(getLabResultLink);
	async function run(id, fn, ok) {
		setBusy(id);
		try {
			await fn();
			toast.success(ok);
			await load();
		} catch (e) {
			toast.error(e instanceof Error ? e.message : "Action failed");
		} finally {
			setBusy(null);
		}
	}
	async function uploadResult(order, file, notes) {
		if (file.size > 15 * 1024 * 1024) return toast.error("Reports must be 15MB or smaller.");
		setBusy(order.id);
		try {
			const path = `${order.id}/${Date.now()}-${file.name.replace(/[^\w.-]+/g, "_")}`;
			const { error } = await supabase.storage.from("lab-results").upload(path, file, { upsert: false });
			if (error) throw new Error(error.message);
			await publish({ data: {
				orderId: order.id,
				resultPath: path,
				resultNotes: notes || void 0
			} });
			toast.success("Report published to the patient and clinician");
			await load();
		} catch (e) {
			toast.error(e instanceof Error ? e.message : "Upload failed");
		} finally {
			setBusy(null);
		}
	}
	async function openResult(order) {
		setBusy(order.id);
		try {
			const res = await link({ data: { orderId: order.id } });
			window.open(res.url, "_blank", "noopener");
		} catch (e) {
			toast.error(e instanceof Error ? e.message : "Could not open report");
		} finally {
			setBusy(null);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "premium-backdrop min-h-screen",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "p-6 max-w-4xl mx-auto space-y-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "glass-panel rounded-2xl p-6 flex items-center gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-12 w-12 rounded-xl bg-gradient-to-br from-primary to-accent text-primary-foreground grid place-items-center shadow-clinical",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FlaskConical, { className: "h-6 w-6" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-[11px] uppercase tracking-[0.25em] text-accent font-semibold",
						children: "Diagnostics"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-2xl md:text-3xl font-bold gradient-text",
						children: isLab ? "Lab Order Queue" : "Lab Orders"
					})] })]
				}),
				isDoctor && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NewOrderPanel, {
					userId: user?.id ?? null,
					onCreated: load
				}),
				rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "glass-panel rounded-2xl p-8 text-center text-sm text-muted-foreground",
					children: "No lab orders yet."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-3",
					children: rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "glass-panel rounded-2xl p-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-semibold text-primary",
									children: r.tests.join(", ")
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									variant: STATUS_TONE[r.status] ?? "outline",
									children: r.status.replace(/_/g, " ")
								})]
							}),
							r.clinical_notes && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm mt-2 text-muted-foreground",
								children: r.clinical_notes
							}),
							r.rejection_reason && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm mt-2 text-destructive",
								children: ["Declined: ", r.rejection_reason]
							}),
							r.result_notes && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm mt-2",
								children: r.result_notes
							}),
							r.result_path && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								variant: "secondary",
								className: "mt-3",
								disabled: busy === r.id,
								onClick: () => openResult(r),
								children: [busy === r.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "h-4 w-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "ml-2",
									children: "View report"
								})]
							}),
							isLab && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [r.status !== "completed" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LabActions, {
								order: r,
								busy: busy === r.id,
								onAccept: () => run(r.id, () => decide({ data: {
									orderId: r.id,
									decision: "accept"
								} }), "Order accepted"),
								onReject: (reason) => run(r.id, () => decide({ data: {
									orderId: r.id,
									decision: "reject",
									reason
								} }), "Order declined"),
								onCollect: () => run(r.id, () => collect({ data: { orderId: r.id } }), "Sample marked as collected"),
								onUpload: uploadResult
							}), r.status === "completed" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LabReviewUpdate, {
								order: r,
								busy: busy === r.id,
								onUpdate: (data) => update({ data }).then(() => load())
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3 text-xs text-muted-foreground",
								children: [
									"Ordered ",
									new Date(r.created_at).toLocaleString(),
									r.accepted_at && ` · accepted ${new Date(r.accepted_at).toLocaleString()}`,
									r.sample_collected_at && ` · sample ${new Date(r.sample_collected_at).toLocaleString()}`
								]
							})
						]
					}, r.id))
				})
			]
		})
	});
}
function LabActions({ order, busy, onAccept, onReject, onCollect, onUpload }) {
	const [reason, setReason] = (0, import_react.useState)("");
	const [notes, setNotes] = (0, import_react.useState)("");
	const [file, setFile] = (0, import_react.useState)(null);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-4 space-y-3 border-t border-border/60 pt-4",
		children: [
			order.status === "ordered" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2 items-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						disabled: busy,
						onClick: onAccept,
						children: "Accept order"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						className: "max-w-xs",
						placeholder: "Reason for declining",
						value: reason,
						onChange: (e) => setReason(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "destructive",
						disabled: busy || !reason,
						onClick: () => onReject(reason),
						children: "Decline"
					})
				]
			}),
			order.status === "accepted" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				size: "sm",
				variant: "secondary",
				disabled: busy,
				onClick: onCollect,
				children: "Mark sample collected"
			}),
			(order.status === "accepted" || order.status === "sample_collected") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: `result-${order.id}`,
						children: "Upload report (PDF or image, max 15MB)"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: `result-${order.id}`,
						type: "file",
						accept: "application/pdf,image/*",
						onChange: (e) => setFile(e.target.files?.[0] ?? null)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
						rows: 5,
						placeholder: "Summary for the clinician (optional)",
						value: notes,
						onChange: (e) => setNotes(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResultEntry, {
						tests: order.tests,
						onGenerate: (report) => setNotes((prev) => prev ? `${prev}\n\n${report}` : report)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						size: "sm",
						disabled: busy || !file,
						onClick: () => file && onUpload(order, file, notes),
						children: [busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin mr-2" }) : null, "Publish result"]
					})
				]
			})
		]
	});
}
function NewOrderPanel({ userId, onCreated }) {
	const [bookings, setBookings] = (0, import_react.useState)([]);
	const [bookingId, setBookingId] = (0, import_react.useState)("");
	const [tests, setTests] = (0, import_react.useState)("");
	const [notes, setNotes] = (0, import_react.useState)("");
	const [saving, setSaving] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!userId) return;
		(async () => {
			const { data: prov } = await supabase.from("providers").select("id").eq("user_id", userId).maybeSingle();
			if (!prov) return;
			const { data } = await supabase.from("bookings").select("id, scheduled_at, patients!inner(full_name, user_id)").eq("provider_id", prov.id).order("scheduled_at", { ascending: false }).limit(40);
			setBookings((data ?? []).map((b) => ({
				id: b.id,
				patient_user_id: b.patients?.user_id ?? null,
				label: `${b.patients?.full_name ?? "Patient"} · ${b.scheduled_at ? new Date(b.scheduled_at).toLocaleDateString() : "unscheduled"}`
			})));
		})();
	}, [userId]);
	async function create() {
		const list = tests.split(",").map((t) => t.trim()).filter(Boolean);
		if (!bookingId || list.length === 0 || !userId) {
			toast.error("Pick a consultation and list at least one test.");
			return;
		}
		setSaving(true);
		const booking = bookings.find((b) => b.id === bookingId);
		const { error } = await supabase.from("lab_orders").insert({
			booking_id: bookingId,
			patient_user_id: booking?.patient_user_id ?? null,
			provider_user_id: userId,
			tests: list,
			clinical_notes: notes || null,
			status: "ordered"
		});
		setSaving(false);
		if (error) {
			toast.error(error.message);
			return;
		}
		toast.success("Lab order sent to the diagnostics network");
		setTests("");
		setNotes("");
		setBookingId("");
		onCreated();
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "glass-panel rounded-2xl p-5 space-y-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-semibold text-primary",
				children: "Order diagnostic tests"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid md:grid-cols-2 gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Consultation" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
					value: bookingId,
					onValueChange: setBookingId,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Choose a consultation" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: bookings.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
						value: b.id,
						children: b.label
					}, b.id)) })]
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					htmlFor: "tests",
					children: "Tests"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: "tests",
						placeholder: "FBC, Malaria RDT",
						value: tests,
						onChange: (e) => setTests(e.target.value)
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TestPicker, {
						selected: tests.split(",").map((t) => t.trim()).filter(Boolean),
						onChange: (list) => setTests(list.join(", "))
					})]
				})] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
				htmlFor: "lab-notes",
				children: "Clinical notes for the lab"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
				id: "lab-notes",
				value: notes,
				onChange: (e) => setNotes(e.target.value)
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				onClick: create,
				disabled: saving,
				children: saving ? "Sending…" : "Send lab order"
			})
		]
	});
}
function LabReviewUpdate({ order, busy, onUpdate }) {
	const [resultNotes, setResultNotes] = (0, import_react.useState)(order.result_notes ?? "");
	const [doctorReviewNote, setDoctorReviewNote] = (0, import_react.useState)(order.doctor_review_note ?? "");
	const [saving, setSaving] = (0, import_react.useState)(false);
	async function save() {
		setSaving(true);
		try {
			await onUpdate({
				orderId: order.id,
				resultNotes,
				doctorReviewNote
			});
			toast.success("Result updated and re-published to the patient");
		} catch (e) {
			toast.error(e instanceof Error ? e.message : "Update failed");
		} finally {
			setSaving(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-4 space-y-2 border-t border-border/60 pt-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
			className: "font-medium text-sm flex items-center gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-3 w-3 text-blue-600" }), " Review & Update"]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-2",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					className: "block text-sm font-medium mb-1",
					children: "Result Notes"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
					value: resultNotes,
					onChange: (e) => setResultNotes(e.target.value),
					disabled: busy || saving,
					rows: 3,
					placeholder: "Edit result notes...",
					className: "w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary/20"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					className: "block text-sm font-medium mb-1",
					children: "Doctor Review Comment"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
					value: doctorReviewNote,
					onChange: (e) => setDoctorReviewNote(e.target.value),
					disabled: busy || saving,
					rows: 2,
					placeholder: "Add your review/comments...",
					className: "w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary/20"
				}),
				(busy || saving) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }),
				!busy && !saving && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					variant: "secondary",
					onClick: save,
					children: "Update Result"
				})
			]
		})]
	});
}
//#endregion
export { LabOrders as component };
