import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-OIWeQEun.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth } from "./use-auth-Bhzgy-hn.mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { An as ClipboardCheck, Dn as Clock, Pn as CircleCheck, Q as RefreshCw, T as Syringe, W as Search, b as TriangleAlert, p as UserRound, s as Wallet, xr as Activity } from "../_libs/lucide-react.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-Bu8jZdbJ.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, t as Dialog } from "./dialog-DIo89e4g.mjs";
import { a as useHospital } from "./use-hospital-BZOZAwVE.mjs";
import { i as TabsTrigger, n as TabsContent, r as TabsList, t as Tabs } from "./tabs-17BonmaC.mjs";
import { t as HospitalPortalShell } from "./portal-shell-DjLgO9yC.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-injections-C_plUqRv.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var ROUTE_LABEL = {
	iv: "IV",
	im: "IM",
	sc: "Subcutaneous",
	infusion: "Infusion"
};
var naira = (k) => `₦${(k / 100).toLocaleString("en-NG")}`;
var owing = (r) => Math.max(0, r.amount_due_kobo - r.amount_paid_kobo);
function payLabel(r) {
	if (r.payer_type === "hmo" && r.release_status === "released") return {
		text: "HMO approved",
		tone: "secondary"
	};
	if (r.amount_due_kobo === 0) return {
		text: "Not billed yet",
		tone: "outline"
	};
	if (owing(r) === 0) return {
		text: "Paid",
		tone: "default"
	};
	return {
		text: r.amount_paid_kobo > 0 ? "Part paid" : "Unpaid",
		tone: "destructive"
	};
}
/** State hook: loads injection prescriptions, doses and prescriber names for the hospital. */
function useInjections(hospitalId) {
	const [rows, setRows] = (0, import_react.useState)([]);
	const [doses, setDoses] = (0, import_react.useState)([]);
	const [names, setNames] = (0, import_react.useState)({});
	const load = (0, import_react.useCallback)(async () => {
		if (!hospitalId) return;
		const { data } = await supabase.from("hospital_prescriptions").select("id, medication, dosage, frequency, route, start_date, end_date, injection_status, amount_due_kobo, amount_paid_kobo, release_status, payer_type, prescribed_by, encounter:hospital_encounters(patient:hospital_patients(full_name, mrn))").eq("hospital_id", hospitalId).not("injection_status", "is", null).order("created_at", { ascending: false }).limit(300);
		const list = data ?? [];
		setRows(list);
		const ids = list.map((r) => r.id);
		if (ids.length) {
			const { data: d } = await supabase.from("hospital_injection_doses").select("id, prescription_id, administered_at, dose, nurse_name, prescriber_name, notes").eq("hospital_id", hospitalId).in("prescription_id", ids).order("administered_at", { ascending: false });
			setDoses(d ?? []);
		} else setDoses([]);
		const docIds = [...new Set(list.map((r) => r.prescribed_by).filter(Boolean))];
		if (docIds.length) {
			const { data: p } = await supabase.from("profiles").select("id, full_name").in("id", docIds);
			setNames(Object.fromEntries((p ?? []).map((x) => [x.id, x.full_name ?? "Doctor"])));
		}
	}, [hospitalId]);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	return {
		rows,
		doses,
		names,
		load
	};
}
var fmtDate = (s) => new Date(s).toLocaleDateString("en-NG", {
	day: "2-digit",
	month: "short",
	year: "numeric"
});
var fmtTime = (s) => new Date(s).toLocaleTimeString("en-NG", {
	hour: "2-digit",
	minute: "2-digit"
});
var initials = (n) => (n ?? "P").split(/\s+/).filter(Boolean).slice(0, 2).map((x) => x[0]?.toUpperCase()).join("");
function Kpi({ icon: Icon, label, value, sub, tone }) {
	const ring = {
		primary: "bg-primary/10 text-primary",
		destructive: "bg-destructive/10 text-destructive",
		accent: "bg-accent/30 text-accent-foreground",
		success: "bg-primary/15 text-primary"
	}[tone];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "group relative overflow-hidden rounded-2xl border bg-card p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute -right-6 -top-6 h-24 w-24 rounded-full bg-primary/5 transition group-hover:scale-125" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: `mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl ${ring}`,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-5 w-5" })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-medium uppercase tracking-wider text-muted-foreground",
				children: label
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-3xl font-bold tracking-tight text-foreground",
				children: value
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-xs text-muted-foreground",
				children: sub
			})
		]
	});
}
function PatientCell({ name, mrn }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center gap-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary/70 text-xs font-bold text-primary-foreground",
			children: initials(name)
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "min-w-0",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "truncate font-semibold text-foreground",
				children: name ?? "Patient"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground",
				children: mrn ?? "—"
			})]
		})]
	});
}
function InjectionDesk() {
	const ctx = useHospital();
	const hospitalId = ctx.hospital?.id ?? null;
	const { rows, doses, names, load } = useInjections(hospitalId);
	const [q, setQ] = (0, import_react.useState)("");
	const [active, setActive] = (0, import_react.useState)(null);
	const match = (r) => !q.trim() || `${r?.encounter?.patient?.full_name} ${r?.encounter?.patient?.mrn} ${r?.medication}`.toLowerCase().includes(q.toLowerCase());
	const doctorOf = (r) => r?.prescribed_by ? names[r.prescribed_by] ?? "Doctor" : "—";
	const pending = rows.filter((r) => r.injection_status === "pending");
	const done = rows.filter((r) => r.injection_status === "completed");
	const owingRows = rows.filter((r) => owing(r) > 0);
	const totalOwing = owingRows.reduce((s, r) => s + owing(r), 0);
	const today = (/* @__PURE__ */ new Date()).toDateString();
	const givenToday = doses.filter((d) => new Date(d.administered_at).toDateString() === today).length;
	const routeMix = (0, import_react.useMemo)(() => {
		const m = {};
		pending.forEach((r) => {
			const k = ROUTE_LABEL[r.route] ?? r.route ?? "Other";
			m[k] = (m[k] ?? 0) + 1;
		});
		return Object.entries(m);
	}, [pending]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(HospitalPortalShell, {
		ctx,
		title: "Injection & IV administration",
		description: "Every injection a doctor prescribes lands here. Check payment, give the dose, and log it.",
		allowed: ["nurse", "doctor"],
		module: "injection_portal",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-4 sm:grid-cols-2 xl:grid-cols-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
							icon: Syringe,
							label: "Pending doses",
							value: pending.length,
							sub: "Waiting to be given",
							tone: "primary"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
							icon: CircleCheck,
							label: "Given today",
							value: givenToday,
							sub: `${doses.length} doses logged in total`,
							tone: "success"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
							icon: Wallet,
							label: "Patients owing",
							value: owingRows.length,
							sub: `${naira(totalOwing)} outstanding`,
							tone: "destructive"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
							icon: ClipboardCheck,
							label: "Completed regimens",
							value: done.length,
							sub: "Courses fully given",
							tone: "accent"
						})
					]
				}),
				routeMix.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2 rounded-2xl border bg-card px-4 py-3 text-sm shadow-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Activity, { className: "h-4 w-4 text-primary" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-medium text-foreground",
							children: "Pending by route:"
						}),
						routeMix.map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
							variant: "secondary",
							className: "rounded-full",
							children: [
								k,
								" · ",
								v
							]
						}, k))
					]
				}) : null,
				owingRows.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					role: "alert",
					className: "flex items-start gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "mt-0.5 h-5 w-5 shrink-0 text-destructive" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "font-semibold text-destructive",
						children: [
							owingRows.length,
							" patient(s) owing — ",
							naira(totalOwing),
							" outstanding"
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-muted-foreground",
						children: "Confirm payment with the cashier before giving these doses."
					})] })]
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "overflow-hidden rounded-2xl border bg-card shadow-sm",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tabs, {
						defaultValue: "pending",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-col gap-3 border-b bg-muted/30 p-4 md:flex-row md:items-center md:justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsList, {
									className: "h-auto flex-wrap rounded-xl",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
											value: "pending",
											className: "rounded-lg",
											children: [
												"Pending (",
												pending.length,
												")"
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
											value: "owing",
											className: "rounded-lg",
											children: [
												"Patients owing (",
												owingRows.length,
												")"
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
											value: "history",
											className: "rounded-lg",
											children: [
												"Administration log (",
												doses.length,
												")"
											]
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "relative",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											value: q,
											onChange: (e) => setQ(e.target.value),
											placeholder: "Search patient, folder, drug",
											className: "w-64 rounded-xl pl-9"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										variant: "outline",
										size: "icon",
										className: "rounded-xl",
										onClick: () => void load(),
										"aria-label": "Refresh",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-4 w-4" })
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
								value: "pending",
								className: "m-0",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, {
									className: "bg-muted/20",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Patient" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Injection" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Dose & route" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Start date" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Last given" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Prescribed by" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Payment" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
											className: "text-right",
											children: "Action"
										})
									]
								}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableBody, { children: [Object.values(pending.filter(match).reduce((g, r) => {
									const k = r.encounter?.patient?.mrn ?? r.encounter?.patient?.full_name ?? r.id;
									(g[k] ??= []).push(r);
									return g;
								}, {})).map((group) => {
									const p = group[0].encounter?.patient;
									const due = group.reduce((s, r) => s + owing(r), 0);
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, {
										className: "align-top hover:bg-primary/5",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PatientCell, {
												name: p?.full_name,
												mrn: p?.mrn
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
												variant: "secondary",
												className: "mt-2 rounded-full",
												children: [group.length, " prescription(s)"]
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
												colSpan: 5,
												className: "p-0",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "divide-y",
													children: group.map((r) => {
														const given = doses.filter((d) => d.prescription_id === r.id);
														return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "grid grid-cols-5 items-center gap-3 px-4 py-2 text-sm",
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																	className: "font-medium text-foreground",
																	children: r.medication
																}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																	className: "text-xs text-muted-foreground",
																	children: r.frequency
																})] }),
																/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: r.dosage }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
																	variant: "outline",
																	className: "mt-1 rounded-full text-[10px]",
																	children: ROUTE_LABEL[r.route] ?? r.route
																})] }),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																	className: "whitespace-nowrap",
																	children: r.start_date ? fmtDate(r.start_date) : "—"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																	className: "whitespace-nowrap",
																	children: given[0] ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
																		fmtDate(given[0].administered_at),
																		" ",
																		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																			className: "text-xs text-muted-foreground",
																			children: [
																				fmtTime(given[0].administered_at),
																				" · ",
																				given.length
																			]
																		})
																	] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																		className: "text-muted-foreground",
																		children: "Not yet"
																	})
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																	className: "flex items-center justify-between gap-2",
																	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Dr. ", doctorOf(r)] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
																		size: "sm",
																		variant: "outline",
																		className: "rounded-xl",
																		onClick: () => setActive(r),
																		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Syringe, { className: "mr-1 h-4 w-4" }), "Give"]
																	})]
																})
															]
														}, r.id);
													})
												})
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: due > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
												variant: "destructive",
												className: "rounded-full",
												children: "Owing"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "mt-1 text-xs font-semibold text-destructive",
												children: naira(due)
											})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
												className: "rounded-full",
												children: "Cleared"
											}) }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
												className: "text-right text-xs text-muted-foreground",
												children: [group.length, " drug(s)"]
											})
										]
									}, group[0].id);
								}), pending.filter(match).length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyRow, {
									cols: 8,
									text: "No injections waiting."
								}) : null] })] })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
								value: "owing",
								className: "m-0",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, {
									className: "bg-muted/20",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Patient" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Injection" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Prescribed by" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Billed" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Paid" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Owing" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Status" })
									]
								}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableBody, { children: [owingRows.filter(match).map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, {
									className: "hover:bg-destructive/5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PatientCell, {
											name: r.encounter?.patient?.full_name,
											mrn: r.encounter?.patient?.mrn
										}) }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: r.medication }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, { children: ["Dr. ", doctorOf(r)] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: naira(r.amount_due_kobo) }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: naira(r.amount_paid_kobo) }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
											className: "font-bold text-destructive",
											children: naira(owing(r))
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
											variant: "destructive",
											className: "rounded-full",
											children: payLabel(r).text
										}) })
									]
								}, r.id)), owingRows.filter(match).length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyRow, {
									cols: 7,
									text: "Nobody owing."
								}) : null] })] })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
								value: "history",
								className: "m-0",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, {
									className: "bg-muted/20",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Date" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Time" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Patient" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Injection" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Dose" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Administered by" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Prescribed by" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Payment" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Status" })
									]
								}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableBody, { children: [doses.filter((d) => match(rows.find((x) => x.id === d.prescription_id))).map((d) => {
									const r = rows.find((x) => x.id === d.prescription_id);
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, {
										className: "hover:bg-primary/5",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
												className: "whitespace-nowrap",
												children: fmtDate(d.administered_at)
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
												className: "whitespace-nowrap",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "inline-flex items-center gap-1",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "h-3 w-3 text-muted-foreground" }), fmtTime(d.administered_at)]
												})
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PatientCell, {
												name: r?.encounter?.patient?.full_name,
												mrn: r?.encounter?.patient?.mrn
											}) }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, { children: [
												r?.medication,
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-xs text-muted-foreground",
													children: ROUTE_LABEL[r?.route ?? ""]
												})
											] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: d.dose }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "inline-flex items-center gap-1 font-medium",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserRound, { className: "h-3 w-3 text-primary" }), d.nurse_name ?? "—"]
											}) }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: d.prescriber_name ? `Dr. ${d.prescriber_name}` : "—" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: r ? owing(r) > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-xs font-semibold text-destructive",
												children: ["Owes ", naira(owing(r))]
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
												variant: "secondary",
												className: "rounded-full",
												children: payLabel(r).text
											}) : "—" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
												variant: r?.injection_status === "completed" ? "default" : "outline",
												className: "rounded-full",
												children: r?.injection_status === "completed" ? "Completed" : "In progress"
											}) })
										]
									}, d.id);
								}), doses.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyRow, {
									cols: 9,
									text: "No doses logged yet."
								}) : null] })] })
							})
						]
					})
				})
			]
		}), active && hospitalId ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdministerDialog, {
			row: active,
			doctor: doctorOf(active),
			hospitalId,
			given: doses.filter((d) => d.prescription_id === active.id),
			onClose: () => setActive(null),
			onDone: load
		}) : null]
	});
}
function EmptyRow({ cols, text }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
		colSpan: cols,
		className: "py-12 text-center text-muted-foreground",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Syringe, { className: "mx-auto mb-2 h-8 w-8 opacity-30" }), text]
	}) });
}
function AdministerDialog({ row, doctor, hospitalId, given, onClose, onDone }) {
	const { user, profile } = useAuth();
	const [dose, setDose] = (0, import_react.useState)(row.dosage);
	const [notes, setNotes] = (0, import_react.useState)("");
	const [finish, setFinish] = (0, import_react.useState)(false);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const pay = payLabel(row);
	const nurseName = profile?.full_name ?? user?.email ?? "Nurse";
	async function administer() {
		if (!dose.trim()) {
			toast.error("Enter the dose given");
			return;
		}
		if (owing(row) > 0 && !confirm(`This patient still owes ${naira(owing(row))}. Give the dose anyway?`)) return;
		setBusy(true);
		const { error } = await supabase.from("hospital_injection_doses").insert({
			hospital_id: hospitalId,
			prescription_id: row.id,
			dose: dose.trim(),
			administered_by: user.id,
			nurse_name: nurseName,
			prescriber_name: doctor,
			notes: notes.trim() || null
		});
		if (error) {
			setBusy(false);
			toast.error(error.message);
			return;
		}
		if (finish) {
			const { error: e2 } = await supabase.rpc("hms_complete_injection", { _rx_id: row.id });
			if (e2) {
				setBusy(false);
				toast.error(e2.message);
				return;
			}
		}
		setBusy(false);
		toast.success(finish ? "Dose logged — regimen completed" : "Dose logged");
		onClose();
		await onDone();
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open: true,
		onOpenChange: (o) => {
			if (!o) onClose();
		},
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "max-w-lg rounded-2xl",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, {
					className: "flex items-center gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Syringe, { className: "h-5 w-5 text-primary" }),
						"Administer ",
						row.medication
					]
				}) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-4 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "rounded-xl bg-muted/40 p-3",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PatientCell, {
								name: row.encounter?.patient?.full_name,
								mrn: row.encounter?.patient?.mrn
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: "Prescribed:"
									}),
									" ",
									row.dosage
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: "Route:"
									}),
									" ",
									ROUTE_LABEL[row.route] ?? row.route
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: "Frequency:"
									}),
									" ",
									row.frequency
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: "Doctor:"
									}),
									" Dr. ",
									doctor
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: "Doses given:"
									}),
									" ",
									given.length
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: "Payment:"
									}),
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										variant: pay.tone,
										className: "rounded-full",
										children: pay.text
									})
								] })
							]
						}),
						owing(row) > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "rounded-lg bg-destructive/10 p-2 text-destructive",
							children: ["Patient owes ", naira(owing(row))]
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted-foreground",
							children: [
								"Administered by ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: nurseName }),
								" · ",
								(/* @__PURE__ */ new Date()).toLocaleString("en-NG")
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "dose-given",
								children: "Dose given"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "dose-given",
								value: dose,
								onChange: (e) => setDose(e.target.value)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "dose-notes",
								children: "Notes"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
								id: "dose-notes",
								rows: 2,
								value: notes,
								onChange: (e) => setNotes(e.target.value),
								placeholder: "Site, reaction, observations…"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: finish,
								onChange: (e) => setFinish(e.target.checked)
							}), " Last dose — mark regimen completed"]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "ghost",
					onClick: onClose,
					children: "Cancel"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					disabled: busy,
					onClick: administer,
					children: busy ? "Saving…" : "Save dose"
				})] })
			]
		})
	});
}
//#endregion
export { InjectionDesk as component };
