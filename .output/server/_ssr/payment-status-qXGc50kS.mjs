import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-OIWeQEun.mjs";
import { C as useNavigate, x as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DXJhUVBW.mjs";
import { t as createSsrRpc } from "./createSsrRpc-hw3ZfnqM.mjs";
import { c as stringType, o as objectType } from "../_libs/zod.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { L as ShieldCheck, Mn as CircleX, Pn as CircleCheck, Pt as LoaderCircle, Q as RefreshCw, Sn as CreditCard } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-C-lmQ_lA.mjs";
import { n as initPaystackTransaction, r as verifyPaystackTransaction } from "./paystack.functions-DQWhmBjq.mjs";
import { t as Route } from "./payment-status-gC3pr9xR.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/payment-status-qXGc50kS.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Read-only payment progress for one booking: who owns it, whether the
* provider still passes every checkout precondition, and where the Paystack
* transaction currently stands. Used by /payment-status to show the step trail
* and decide whether a retry is safe.
*/
var getBookingPaymentStatus = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ bookingId: stringType().uuid() }).parse(d)).handler(createSsrRpc("48d38b711d05296a223df772c5d4fbda2efe7b1d2a3304756fe5007c7f1a0ddc"));
var NGN = new Intl.NumberFormat("en-NG", {
	style: "currency",
	currency: "NGN",
	maximumFractionDigits: 0
});
function PaymentStatus() {
	const { booking: bookingId } = Route.useSearch();
	const navigate = useNavigate();
	const load = useServerFn(getBookingPaymentStatus);
	const initPaystack = useServerFn(initPaystackTransaction);
	const verify = useServerFn(verifyPaystackTransaction);
	const [state, setState] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const refresh = (0, import_react.useCallback)(async () => {
		if (!bookingId) {
			setLoading(false);
			return;
		}
		setLoading(true);
		try {
			const res = await load({ data: { bookingId } });
			setState(res);
			setError(null);
		} catch (e) {
			setError(e?.message ?? "Could not load this payment");
		} finally {
			setLoading(false);
		}
	}, [bookingId]);
	(0, import_react.useEffect)(() => {
		refresh();
	}, [refresh]);
	async function recheck() {
		if (!state?.booking.reference) return refresh();
		setBusy(true);
		try {
			const res = await verify({ data: { reference: state.booking.reference } });
			toast[res.paid ? "success" : "message"](res.paid ? "Payment confirmed." : `Paystack reports: ${res.status}`);
		} catch (e) {
			toast.error(e?.message ?? "Could not confirm payment with Paystack");
		} finally {
			setBusy(false);
			refresh();
		}
	}
	async function retry() {
		if (!state || !bookingId) return;
		setBusy(true);
		try {
			const fresh = await load({ data: { bookingId } });
			setState(fresh);
			if (fresh.paid) {
				toast.success("This booking is already paid — no retry needed.");
				return;
			}
			if (!fresh.canRetry) {
				toast.error(fresh.blocker?.detail ?? "Retry is not available for this booking.");
				return;
			}
			const { authorizationUrl } = await initPaystack({ data: {
				bookingId,
				email: fresh.patientEmail ?? "",
				callbackUrl: `${window.location.origin}/payment-status?booking=${bookingId}`
			} });
			await supabase.from("payment_attempts").insert({
				booking_id: bookingId,
				patient_user_id: (await supabase.auth.getUser()).data.user?.id ?? "",
				reference: `retry-${Date.now()}`,
				amount_kobo: fresh.booking.feeKobo ?? 0,
				status: "initialized"
			});
			window.location.href = authorizationUrl;
		} catch (e) {
			toast.error(e?.message ?? "Could not restart the payment");
			refresh();
		} finally {
			setBusy(false);
		}
	}
	const steps = buildSteps(state);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "premium-backdrop min-h-screen",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-3xl p-6 space-y-6",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "glass-panel rounded-2xl p-6 flex items-center gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "h-12 w-12 rounded-xl bg-gradient-to-br from-primary to-accent text-primary-foreground grid place-items-center shadow-clinical",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CreditCard, { className: "h-6 w-6" })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-[11px] uppercase tracking-[0.25em] text-accent font-semibold",
					children: "Checkout"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl md:text-3xl font-bold gradient-text",
					children: "Payment status"
				})] })]
			}), !bookingId ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
				className: "glass-panel border-none",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "p-6 text-sm text-muted-foreground",
					children: [
						"Open this page from an appointment to track its payment.",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/appointments",
							className: "text-accent underline",
							children: "Go to appointments"
						})
					]
				})
			}) : loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
				className: "glass-panel border-none",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
					className: "p-6 text-sm text-muted-foreground",
					children: "Loading payment steps…"
				})
			}) : error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
				className: "glass-panel border-none",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "p-6 space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-sm text-destructive",
						children: error
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "outline",
						onClick: refresh,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-4 w-4" }), " Try again"]
					})]
				})
			}) : state ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					className: "glass-panel border-none",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
						className: "flex-row items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
							className: "text-primary text-lg",
							children: ["Consultation with ", state.provider.fullName]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							variant: state.paid ? "default" : "secondary",
							children: state.paid ? "Paid" : state.booking.paymentStatus || "pending"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "text-sm text-muted-foreground space-y-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Amount: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
								className: "text-primary",
								children: NGN.format(Math.round((state.booking.feeKobo ?? 0) / 100))
							})] }),
							state.booking.reference && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Reference: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
								className: "text-xs",
								children: state.booking.reference
							})] }),
							state.booking.scheduledAt && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Scheduled: ", new Date(state.booking.scheduledAt).toLocaleString()] })
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					className: "glass-panel border-none",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
						className: "text-primary text-lg flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-4 w-4 text-accent" }), " Steps"]
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
						className: "space-y-3",
						children: steps.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StepIcon, { state: s.state }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-sm font-medium text-primary",
								children: s.label
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-xs text-muted-foreground",
								children: s.detail
							})] })]
						}, s.key))
					})]
				}),
				state.attempts.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					className: "glass-panel border-none",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
						className: "text-primary text-base",
						children: "Attempt history"
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
						className: "space-y-2",
						children: state.attempts.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start justify-between gap-3 text-xs border-b border-border/50 pb-2 last:border-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-medium text-primary",
									children: a.status
								}),
								a.failure_reason && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-destructive",
									children: a.failure_reason
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
									className: "text-[10px] text-muted-foreground",
									children: a.reference
								})
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-muted-foreground whitespace-nowrap",
								children: new Date(a.created_at).toLocaleString()
							})]
						}, a.id))
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "outline",
						onClick: recheck,
						disabled: busy,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-4 w-4" }), " Re-check with Paystack"]
					}), state.paid ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						className: "btn-gradient",
						onClick: () => navigate({ to: "/appointments" }),
						children: "Go to my appointments"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						className: "btn-gradient",
						onClick: retry,
						disabled: busy || !state.canRetry,
						children: [busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CreditCard, { className: "h-4 w-4" }), " Retry payment"]
					})]
				}),
				!state.paid && !state.canRetry && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: state.isPatient ? state.blocker?.detail ?? "Retry is unavailable right now." : "Only the patient who booked can restart this payment."
				})
			] }) : null]
		})
	});
}
function StepIcon({ state }) {
	if (state === "done") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-5 w-5 text-accent shrink-0" });
	if (state === "failed") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "h-5 w-5 text-destructive shrink-0" });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-5 w-5 text-muted-foreground shrink-0" });
}
function buildSteps(state) {
	if (!state) return [];
	const checks = state.checks.map((c) => ({
		key: String(c.key),
		label: c.label,
		detail: c.detail,
		state: c.ok ? "done" : "failed"
	}));
	const initialized = Boolean(state.booking.reference);
	const lastFailed = state.attempts.find((a) => a.status === "failed");
	checks.push({
		key: "init",
		label: "Paystack initialization",
		detail: initialized ? `Transaction opened with reference ${state.booking.reference}.` : "No Paystack transaction has been opened for this booking yet.",
		state: initialized ? "done" : lastFailed ? "failed" : "pending"
	});
	checks.push({
		key: "settled",
		label: "Payment confirmed",
		detail: state.paid ? "Payment received and split to the provider." : lastFailed?.failure_reason ?? "Waiting for Paystack to confirm this payment.",
		state: state.paid ? "done" : lastFailed ? "failed" : "pending"
	});
	return checks;
}
//#endregion
export { PaymentStatus as component };
