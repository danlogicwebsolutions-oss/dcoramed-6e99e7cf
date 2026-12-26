import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { n as requireSupabaseAuth } from "./auth-middleware-0kJJPO4s.mjs";
import { t as createSsrRpc } from "./createSsrRpc-ibRs72SG.mjs";
import { c as stringType, o as objectType } from "../_libs/zod.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { J as Search, U as ShieldAlert, kn as Download, rt as RefreshCcw } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { t as csvSafe } from "./csv-safe-BwgVT80r.mjs";
import { n as PageShell } from "./page-shell-As-1xlSs.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-Dg1urBTx.mjs";
import { t as PaymentAuditLog } from "./payment-audit-log-CTZQ3xZK.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/admin-payments-7cpY12AT.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var replaySchema = objectType({
	bookingId: stringType().uuid().optional(),
	reference: stringType().trim().min(4).max(120).optional()
}).refine((v) => Boolean(v.bookingId || v.reference), { message: "Provide a booking ID or a Paystack reference." });
/** Platform-admin-only: re-pull a Paystack transaction and re-apply its state. */
var replayPaystackWebhook = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => replaySchema.parse(data)).handler(createSsrRpc("119a2be1747cb7c3fe4472e10345341841799015e45221004d49cd6756d224fc"));
/**
* Admin-only control that re-pulls a Paystack transaction and re-applies the
* exact state transitions the webhook would have made. Useful when a callback
* was missed and a booking is stuck in "pending payment".
*/
function WebhookReplay() {
	const replay = useServerFn(replayPaystackWebhook);
	const [value, setValue] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [result, setResult] = (0, import_react.useState)(null);
	const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value.trim());
	async function run() {
		const v = value.trim();
		if (!v) return toast.error("Enter a booking ID or Paystack reference.");
		setBusy(true);
		setResult(null);
		try {
			const r = await replay({ data: isUuid ? { bookingId: v } : { reference: v } });
			setResult(r);
			if (r.changed) toast.success("Payment state re-synced from Paystack.");
			else toast.info(r.detail);
		} catch (e) {
			toast.error(e?.message ?? "Replay failed");
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "glass-panel rounded-3xl p-6 space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
				className: "font-semibold text-primary flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCcw, { className: "h-4 w-4" }), " Replay Paystack webhook"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground mt-1",
				children: "Re-pulls the transaction directly from Paystack and re-applies the payment and appointment state. Settled payments are never downgraded, and every replay is written to the audit log."
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-end gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 min-w-[260px]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "replay-ref",
						children: "Booking ID or payment reference"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: "replay-ref",
						value,
						onChange: (e) => setValue(e.target.value),
						placeholder: "e.g. DCM-1785949252512-UGDHP8"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: run,
					disabled: busy || !value.trim(),
					children: busy ? "Verifying…" : "Replay webhook"
				})]
			}),
			result && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-2xl border border-border/60 bg-background/40 p-4 text-xs space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2 items-center",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								variant: result.changed ? "default" : "outline",
								children: result.changed ? "State updated" : "No change"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
								variant: "outline",
								children: ["Paystack: ", result.paystackStatus]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-mono text-[10px] text-muted-foreground",
								children: result.reference
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid sm:grid-cols-2 gap-x-6 gap-y-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								"Payment: ",
								result.previousPaymentStatus ?? "—",
								" → ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: result.newPaymentStatus })
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								"Appointment: ",
								result.previousStatus ?? "—",
								" → ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: result.newStatus })
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Captured: ", result.amountKobo != null ? `₦${(result.amountKobo / 100).toLocaleString()}` : "—"] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Expected: ", result.expectedKobo != null ? `₦${(result.expectedKobo / 100).toLocaleString()}` : "—"] })
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-muted-foreground",
						children: result.detail
					})
				]
			})
		]
	});
}
var ALL = "__all__";
function AdminPayments() {
	const [events, setEvents] = (0, import_react.useState)([]);
	const [action, setAction] = (0, import_react.useState)(ALL);
	const [role, setRole] = (0, import_react.useState)(ALL);
	const [query, setQuery] = (0, import_react.useState)("");
	const [suspiciousOnly, setSuspiciousOnly] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		(async () => {
			const { data } = await supabase.from("booking_events").select("*").order("created_at", { ascending: false }).limit(500);
			setEvents(data ?? []);
		})();
	}, []);
	const actions = (0, import_react.useMemo)(() => [...new Set(events.map((e) => e.action))], [events]);
	const roles = (0, import_react.useMemo)(() => [...new Set(events.map((e) => e.actor_role).filter(Boolean))], [events]);
	function isSuspicious(e) {
		return e.from_payment_status !== e.to_payment_status && e.to_payment_status !== null && e.actor_role !== "admin" && e.action !== "payment";
	}
	const filtered = events.filter((e) => {
		if (action !== ALL && e.action !== action) return false;
		if (role !== ALL && e.actor_role !== role) return false;
		if (suspiciousOnly && !isSuspicious(e)) return false;
		if (query) {
			const q = query.toLowerCase();
			if (!`${e.booking_id} ${e.actor_user_id ?? ""} ${e.note ?? ""} ${e.action}`.toLowerCase().includes(q)) return false;
		}
		return true;
	});
	function exportCsv() {
		const head = [
			"created_at",
			"booking_id",
			"action",
			"actor_role",
			"actor_user_id",
			"from_status",
			"to_status",
			"from_payment_status",
			"to_payment_status",
			"note"
		];
		const csv = [head.join(","), ...filtered.map((e) => head.map((k) => csvSafe(e[k])).join(","))].join("\n");
		const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
		const a = document.createElement("a");
		a.href = url;
		a.download = `booking-events-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.csv`;
		a.click();
		URL.revokeObjectURL(url);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageShell, {
		icon: ShieldAlert,
		eyebrow: "Administration",
		title: "Payment & booking integrity",
		description: "Every booking payment state change and lifecycle action across the platform, with filters to surface suspicious activity quickly.",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mb-6",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WebhookReplay, {})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "glass-panel rounded-3xl p-6 space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold text-primary",
						children: "Booking lifecycle events"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid md:grid-cols-4 gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "ap-q",
								children: "Search"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "ap-q",
									className: "pl-8",
									value: query,
									onChange: (e) => setQuery(e.target.value),
									placeholder: "Booking id, actor, note"
								})]
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "ap-action",
								children: "Action"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
								value: action,
								onValueChange: setAction,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
									id: "ap-action",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: ALL,
									children: "All actions"
								}), actions.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: a,
									children: a
								}, a))] })]
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "ap-role",
								children: "Actor role"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
								value: role,
								onValueChange: setRole,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
									id: "ap-role",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: ALL,
									children: "All roles"
								}), roles.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: r,
									children: r
								}, r))] })]
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-end gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: suspiciousOnly ? "default" : "outline",
									onClick: () => setSuspiciousOnly((v) => !v),
									className: "flex-1",
									children: "Suspicious only"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "outline",
									onClick: exportCsv,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "h-4 w-4" })
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "overflow-x-auto",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
							className: "w-full text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
								className: "text-muted-foreground",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
									className: "border-b border-border",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "text-left py-2 pr-3",
											children: "When"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "text-left py-2 pr-3",
											children: "Action"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "text-left py-2 pr-3",
											children: "Actor"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "text-left py-2 pr-3",
											children: "Status"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "text-left py-2 pr-3",
											children: "Payment"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "text-left py-2 pr-3",
											children: "Booking"
										})
									]
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: filtered.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								colSpan: 6,
								className: "py-6 text-center text-muted-foreground",
								children: "No matching events."
							}) }) : filtered.map((e) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								className: `border-b border-border/40 ${isSuspicious(e) ? "bg-destructive/5" : ""}`,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-2 pr-3 whitespace-nowrap",
										children: new Date(e.created_at).toLocaleString()
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-2 pr-3",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
											variant: "outline",
											children: e.action
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-2 pr-3",
										children: e.actor_role ?? "—"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
										className: "py-2 pr-3",
										children: [
											e.from_status ?? "—",
											" → ",
											e.to_status ?? "—"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
										className: "py-2 pr-3",
										children: [
											e.from_payment_status ?? "—",
											" → ",
											e.to_payment_status ?? "—"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
										className: "py-2 pr-3 font-mono text-[10px]",
										children: [e.booking_id.slice(0, 8), "…"]
									})
								]
							}, e.id)) })]
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-6",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PaymentAuditLog, {})
			})
		]
	});
}
//#endregion
export { AdminPayments as component };
