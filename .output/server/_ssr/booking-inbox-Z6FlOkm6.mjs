import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-OIWeQEun.mjs";
import { x as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth } from "./use-auth-Bhzgy-hn.mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { Ct as MessageSquare, Un as Check, ct as Phone, kt as Mail, n as X, qt as Inbox } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as PageShell } from "./page-shell-As-1xlSs.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-C-lmQ_lA.mjs";
import { a as respondToBookingRequest } from "./booking-ops.functions-Bxud_HOH.mjs";
import { n as CallPatientButton, t as BookingActions } from "./queue-status-card-DLius1fP.mjs";
import { i as TabsTrigger, r as TabsList, t as Tabs } from "./tabs-17BonmaC.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/booking-inbox-Z6FlOkm6.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var FILTERS = [
	{
		key: "incoming",
		label: "Incoming"
	},
	{
		key: "confirmed",
		label: "Confirmed"
	},
	{
		key: "closed",
		label: "Closed"
	}
];
function BookingInbox() {
	const { user } = useAuth();
	const respond = useServerFn(respondToBookingRequest);
	const [rows, setRows] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [tab, setTab] = (0, import_react.useState)("incoming");
	const [note, setNote] = (0, import_react.useState)({});
	const [busy, setBusy] = (0, import_react.useState)(null);
	const load = (0, import_react.useCallback)(async () => {
		if (!user) return;
		const { data } = await supabase.from("bookings").select("id, scheduled_at, duration_minutes, status, payment_status, reason, created_at, provider_id, patient:patient_id(full_name,email,phone)").order("scheduled_at", {
			ascending: true,
			nullsFirst: false
		});
		setRows(data ?? []);
		setLoading(false);
	}, [user?.id]);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	const filtered = rows.filter((r) => {
		if (tab === "incoming") return r.status === "pending_payment" || r.status !== "scheduled" && r.status !== "cancelled" && r.status !== "completed";
		if (tab === "confirmed") return r.status === "scheduled" || r.status === "in_progress";
		return r.status === "cancelled" || r.status === "completed";
	});
	async function decide(id, decision) {
		setBusy(id);
		try {
			await respond({ data: {
				bookingId: id,
				decision,
				note: note[id] || void 0
			} });
			toast.success(decision === "confirm" ? "Consultation confirmed — the patient has been notified." : "Request declined — the patient has been notified.");
			await load();
		} catch (e) {
			toast.error(e?.message ?? "Could not update this request.");
		} finally {
			setBusy(null);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageShell, {
		icon: Inbox,
		eyebrow: "Provider portal",
		title: "Booking inbox",
		description: "Review incoming consult requests, confirm or decline them, and open a secure chat with the patient. Every decision is written to the booking audit log.",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tabs, {
			value: tab,
			onValueChange: (v) => setTab(v),
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsList, {
				className: "mb-4",
				children: FILTERS.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
					value: f.key,
					children: f.label
				}, f.key))
			})
		}), loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "glass-panel rounded-2xl p-6 text-sm text-muted-foreground",
			children: "Loading your inbox…"
		}) : filtered.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
			className: "glass-panel border-0",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
				className: "p-8 text-center text-muted-foreground text-sm",
				children: "Nothing here yet."
			})
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grid gap-3",
			children: filtered.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "glass-panel border-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
					className: "pb-2 flex flex-row items-start justify-between gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
								className: "text-base",
								children: r.patient?.full_name ?? "Patient"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-xs text-muted-foreground mt-1",
								children: [
									r.scheduled_at ? new Date(r.scheduled_at).toLocaleString() : "Unscheduled",
									" · ",
									r.duration_minutes,
									" min"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap gap-3 mt-2 text-xs text-muted-foreground",
								children: [r.patient?.email && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center gap-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "h-3 w-3" }), r.patient.email]
								}), r.patient?.phone && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center gap-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, { className: "h-3 w-3" }), r.patient.phone]
								})]
							}),
							r.reason && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-xs mt-2",
								children: ["Reason: ", r.reason]
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col items-end gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							variant: r.status === "scheduled" ? "default" : "outline",
							children: r.status
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							variant: r.payment_status === "successful" ? "secondary" : "outline",
							children: r.payment_status
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "pt-0 space-y-3",
					children: [tab === "incoming" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						value: note[r.id] ?? "",
						onChange: (e) => setNote((n) => ({
							...n,
							[r.id]: e.target.value
						})),
						placeholder: "Optional note to the patient (no clinical detail)",
						"aria-label": "Note to the patient"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2 justify-end",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							size: "sm",
							variant: "ghost",
							className: "text-destructive hover:text-destructive",
							disabled: busy === r.id,
							onClick: () => decide(r.id, "reject"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" }), " Decline"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							size: "sm",
							disabled: busy === r.id,
							onClick: () => decide(r.id, "confirm"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-4 w-4" }), " Confirm"]
						})]
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2 justify-end",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookingActions, {
								bookingId: r.id,
								scheduledAt: r.scheduled_at,
								status: r.status,
								providerId: r.provider_id,
								onDone: load
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CallPatientButton, { bookingId: r.id }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: "outline",
								asChild: true,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: "/consult/$bookingId",
									params: { bookingId: r.id },
									search: {
										reference: void 0,
										trxref: void 0
									},
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, { className: "h-4 w-4" }), " Chat with patient"]
								})
							})
						]
					})]
				})]
			}, r.id))
		})]
	});
}
//#endregion
export { BookingInbox as component };
