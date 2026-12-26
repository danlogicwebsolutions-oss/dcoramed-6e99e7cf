import { i as __toESM } from "../_runtime.mjs";
import { S as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { n as requireSupabaseAuth } from "./auth-middleware-0kJJPO4s.mjs";
import { t as createSsrRpc } from "./createSsrRpc-ibRs72SG.mjs";
import { c as stringType, o as objectType } from "../_libs/zod.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth } from "./use-auth-oI6wqyqc.mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { Fr as Activity, Mn as CreditCard, ar as CalendarDays, it as Receipt, k as Stethoscope, un as HeartPulse, ur as Building2 } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-C-lmQ_lA.mjs";
import { n as PatientAnnouncementTicker } from "./announcement-ticker-ZGv06pnC.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-care-CasU8oaf.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var getMyHospitalCare = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(createSsrRpc("7b1c5cfabba65fbd59c21c7ef6dc8b960dc2abe5413e07bcf3fa7e3342f460a1"));
var payMyHospitalInvoice = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => objectType({
	invoiceId: stringType().uuid(),
	email: stringType().email(),
	callbackUrl: stringType().url()
}).parse(data)).handler(createSsrRpc("0052a3f0efdb40aa877457c7a2aebcedfc30e4bdd0595206d1728cc9f336ebee"));
var NGN = new Intl.NumberFormat("en-NG", {
	style: "currency",
	currency: "NGN",
	maximumFractionDigits: 0
});
var naira = (kobo) => NGN.format(kobo / 100);
var STAGES = [
	{
		key: "reception",
		label: "Reception"
	},
	{
		key: "triage",
		label: "Triage"
	},
	{
		key: "doctor",
		label: "Doctor"
	},
	{
		key: "diagnostics",
		label: "Tests"
	},
	{
		key: "review",
		label: "Review"
	},
	{
		key: "pharmacy",
		label: "Pharmacy"
	},
	{
		key: "billing",
		label: "Billing"
	},
	{
		key: "completed",
		label: "Done"
	}
];
function StageTrail({ stage }) {
	const current = Math.max(0, STAGES.findIndex((s) => s.key === stage));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
		className: "flex flex-wrap gap-1.5",
		"aria-label": "Visit progress",
		children: STAGES.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
			className: `rounded-full px-3 py-1 text-[11px] font-semibold ${i < current ? "bg-primary/15 text-primary" : i === current ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`,
			children: s.label
		}, s.key))
	});
}
function HospitalCarePage() {
	const { user } = useAuth();
	const load = useServerFn(getMyHospitalCare);
	const pay = useServerFn(payMyHospitalInvoice);
	const [records, setRecords] = (0, import_react.useState)(null);
	const [loadError, setLoadError] = (0, import_react.useState)(false);
	const [reload, setReload] = (0, import_react.useState)(0);
	const [paying, setPaying] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		let alive = true;
		setLoadError(false);
		setRecords(null);
		load().then((rows) => {
			if (alive) setRecords(rows);
		}).catch(() => {
			if (alive) setLoadError(true);
		});
		return () => {
			alive = false;
		};
	}, [reload]);
	async function onPay(invoiceId) {
		const email = user?.email;
		if (!email) return toast.error("Add an email to your account before paying online.");
		setPaying(invoiceId);
		try {
			const res = await pay({ data: {
				invoiceId,
				email,
				callbackUrl: `${window.location.origin}/hospital-care`
			} });
			window.location.href = res.authorizationUrl;
		} catch (e) {
			toast.error(e?.message ?? "We could not start that payment.");
			setPaying(null);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto w-full max-w-5xl space-y-6 p-4 sm:p-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PatientAnnouncementTicker, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-bold tracking-tight sm:text-3xl",
				children: "My hospital care"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted-foreground",
				children: "Your visits, vitals, treatment stage and bills at every hospital you attend."
			})] }),
			loadError ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				role: "alert",
				className: "space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-destructive",
					children: "Your hospital records could not be loaded. Please try again."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					onClick: () => setReload((value) => value + 1),
					children: "Try again"
				})]
			}) : !records ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-40 animate-pulse rounded-2xl bg-muted/50" }) : records.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-4 p-8 text-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Building2, { className: "mx-auto h-8 w-8 text-muted-foreground" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "You have no hospital visits yet. Book an appointment and your file opens automatically when you arrive at the hospital."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						className: "rounded-full",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/book-consult",
							children: "Book an appointment"
						})
					})
				]
			}) }) : records.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
				className: "flex flex-wrap items-center gap-2 text-lg",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Building2, {
						className: "h-5 w-5 text-primary",
						"aria-hidden": "true"
					}),
					r.hospital.name,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
						variant: "secondary",
						children: ["File no. ", r.mrn]
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs text-muted-foreground",
				children: [
					[r.hospital.address, r.hospital.phone].filter(Boolean).join(" · ") || "Hospital record",
					r.bloodGroup ? ` · Blood group ${r.bloodGroup}` : "",
					r.allergies ? ` · Allergies: ${r.allergies}` : ""
				]
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
				className: "space-y-5",
				children: r.encounters.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "No visits recorded yet."
				}) : r.encounters.map((e) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl border border-border p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 text-sm font-semibold",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarDays, {
										className: "h-4 w-4 text-muted-foreground",
										"aria-hidden": "true"
									}),
									new Date(e.openedAt).toLocaleDateString("en-NG", {
										day: "numeric",
										month: "long",
										year: "numeric"
									}),
									e.number ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-muted-foreground",
										children: ["· ", e.number]
									}) : null
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								variant: e.status === "closed" ? "secondary" : "default",
								children: e.status === "closed" ? "Completed" : "In progress"
							})]
						}),
						e.chiefComplaint ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-2 flex gap-2 text-sm text-muted-foreground",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stethoscope, {
								className: "mt-0.5 h-4 w-4 shrink-0",
								"aria-hidden": "true"
							}), e.chiefComplaint]
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-3",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StageTrail, { stage: e.stage })
						}),
						e.vitals ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 rounded-xl bg-muted/50 p-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeartPulse, {
									className: "h-4 w-4",
									"aria-hidden": "true"
								}), " Vitals taken"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
								className: "mt-2 grid grid-cols-2 gap-2 text-sm sm:grid-cols-3",
								children: [
									["Blood pressure", e.vitals.systolic && e.vitals.diastolic ? `${e.vitals.systolic}/${e.vitals.diastolic} mmHg` : null],
									["Pulse", e.vitals.pulse ? `${e.vitals.pulse} bpm` : null],
									["Temperature", e.vitals.temperature ? `${e.vitals.temperature} °C` : null],
									["Oxygen", e.vitals.spo2 ? `${e.vitals.spo2}%` : null],
									["Weight", e.vitals.weight ? `${e.vitals.weight} kg` : null]
								].filter(([, v]) => v).map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
									className: "text-xs text-muted-foreground",
									children: k
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
									className: "font-medium",
									children: v
								})] }, k))
							})]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-4 flex items-center gap-2 text-xs text-muted-foreground",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Activity, {
								className: "h-4 w-4",
								"aria-hidden": "true"
							}), " Vitals will appear here once the nurse records them."]
						}),
						e.invoice ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 rounded-xl border border-border p-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "flex items-center gap-2 text-sm font-semibold",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Receipt, {
											className: "h-4 w-4 text-muted-foreground",
											"aria-hidden": "true"
										}),
										"Bill ",
										e.invoice.number ?? ""
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "mt-2 space-y-1 text-sm",
									children: e.invoice.items.map((i, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
										className: "flex justify-between gap-4",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-muted-foreground",
											children: [i.description, i.quantity > 1 ? ` × ${i.quantity}` : ""]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: naira(i.unitPriceKobo * i.quantity) })]
									}, idx))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-base font-bold",
										children: naira(e.invoice.totalKobo)
									}), e.invoice.status === "paid" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
										variant: "secondary",
										children: ["Paid", e.invoice.paidAt ? ` · ${new Date(e.invoice.paidAt).toLocaleDateString("en-NG")}` : ""]
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										className: "rounded-full",
										disabled: paying === e.invoice.id || e.invoice.totalKobo < 100 || e.invoice.status === "cancelled",
										onClick: () => {
											if (e.invoice) onPay(e.invoice.id);
										},
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CreditCard, {
											className: "h-4 w-4",
											"aria-hidden": "true"
										}), paying === e.invoice.id ? "Opening payment…" : "Pay this bill"]
									})]
								})
							]
						}) : null
					]
				}, e.id))
			})] }, r.hospitalPatientId))
		]
	});
}
//#endregion
export { HospitalCarePage as component };
