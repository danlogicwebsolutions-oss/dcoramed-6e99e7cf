import { i as __toESM } from "../_runtime.mjs";
import { w as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { n as requireSupabaseAuth } from "./auth-middleware-0kJJPO4s.mjs";
import { t as createSsrRpc } from "./createSsrRpc-ibRs72SG.mjs";
import { c as stringType, o as objectType } from "../_libs/zod.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth } from "./use-auth-oI6wqyqc.mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { En as ExternalLink, Hn as CircleX, Wn as CircleCheck, mn as FlaskConical, nt as RefreshCw, o as Webhook, s as Wallet, tt as Rocket } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { n as PageShell } from "./page-shell-As-1xlSs.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as PaymentAlertBanner } from "./payment-alert-banner-BVS5ZIDa.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/go-live-CkcsOh8z.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** Aggregate Go-Live readiness: webhook, payout accounts, smoke tests. */
var getGoLiveStatus = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(createSsrRpc("a88e82defda5da6a72be08e9f217564477b1ab31fde441e56b4d20401175b811"));
/** Sends a signed synthetic event to our own webhook and confirms processing. */
var runWebhookHealthCheckFn = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(createSsrRpc("c08b0b30029dfefb2849051b70f50f3611220920f195158916d475abf3dff744"));
/** Re-verifies a single provider's payout subaccount against live Paystack. */
var verifyProviderPayout = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ providerId: stringType().uuid() }).parse(d)).handler(createSsrRpc("870e77caccaba42e6c0296ef054ceb1dbb745b481d6436c4112cd4ab392eea69"));
/**
* Production smoke test: creates a real booking against a chosen provider and
* a real Paystack checkout so the full live money path can be exercised.
*/
var startProductionSmokeTest = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ providerId: stringType().uuid() }).parse(d)).handler(createSsrRpc("c4084634e7a58320382000cd018ba185200e558e4fb7713f7ed9e8ca05dc498e"));
/** Confirms a smoke-test payment settled, the webhook fired, and booking activated. */
var checkProductionSmokeTest = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ reference: stringType().min(4).max(80) }).parse(d)).handler(createSsrRpc("f343fd1da6766658bdd50cf56956b2580bdf137df6a87dc5114d5ed3734a8cd3"));
function Dot({ ok }) {
	if (ok === null) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "inline-block h-2.5 w-2.5 rounded-full bg-muted-foreground/50" });
	return ok ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4 text-accent" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "h-4 w-4 text-destructive" });
}
function GoLive() {
	const { primaryRole, loading: authLoading } = useAuth();
	const nav = useNavigate();
	const fetchStatus = useServerFn(getGoLiveStatus);
	const healthCheck = useServerFn(runWebhookHealthCheckFn);
	useServerFn(verifyProviderPayout);
	const startSmoke = useServerFn(startProductionSmokeTest);
	const checkSmoke = useServerFn(checkProductionSmokeTest);
	const [status, setStatus] = (0, import_react.useState)(null);
	const [health, setHealth] = (0, import_react.useState)(null);
	const [smoke, setSmoke] = (0, import_react.useState)(null);
	const [reference, setReference] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!authLoading && primaryRole !== "platform_admin") nav({
			to: "/dashboard",
			replace: true
		});
	}, [
		authLoading,
		primaryRole,
		nav
	]);
	const load = (0, import_react.useCallback)(async () => {
		try {
			setStatus(await fetchStatus({}));
		} catch (e) {
			toast.error(e instanceof Error ? e.message : "Could not load readiness status");
		}
	}, [fetchStatus]);
	(0, import_react.useEffect)(() => {
		load();
		const ref = new URL(window.location.href).searchParams.get("smoke");
		if (ref) setReference(ref);
	}, [load]);
	async function onHealthCheck() {
		setBusy("health");
		try {
			const r = await healthCheck({});
			setHealth(r);
			r.ok ? toast.success("Signed test event received and processed") : toast.error("Webhook health check failed");
			await load();
		} catch (e) {
			toast.error(e instanceof Error ? e.message : "Health check failed");
		} finally {
			setBusy(null);
		}
	}
	async function onVerify(providerId) {
		setBusy(providerId);
		try {
			const r = await verifyProviderPayout({ data: { providerId } });
			toast[r.live ? "success" : "error"](r.live ? "Subaccount verified on live Paystack" : r.cleared ? "Invalid code cleared — provider must redo payout setup" : "No valid payout account");
			await load();
		} catch (e) {
			toast.error(e instanceof Error ? e.message : "Verification failed");
		} finally {
			setBusy(null);
		}
	}
	async function onStartSmoke(providerId) {
		setBusy("smoke");
		try {
			const r = await startSmoke({ data: { providerId } });
			setReference(r.reference);
			window.open(r.authorizationUrl, "_blank", "noopener");
			toast.success(`Live checkout opened for ₦${(r.amountKobo / 100).toLocaleString()}`);
		} catch (e) {
			toast.error(e instanceof Error ? e.message : "Could not start smoke test");
		} finally {
			setBusy(null);
		}
	}
	async function onCheckSmoke() {
		if (!reference) return;
		setBusy("check");
		try {
			const r = await checkSmoke({ data: { reference } });
			setSmoke(r);
			r.settled ? toast.success("Payment settled and booking activated") : toast.message("Smoke test not settled yet");
			await load();
		} catch (e) {
			toast.error(e instanceof Error ? e.message : "Could not check smoke test");
		} finally {
			setBusy(null);
		}
	}
	const readyProviders = status?.providers.filter((p) => p.subaccountLive === true && p.verificationStatus === "active") ?? [];
	const webhookOk = health ? health.ok : Boolean(status?.webhook.lastEventAt);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageShell, {
		title: "Go-Live Readiness",
		description: "Webhook health, payout verification and live payment smoke tests.",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PaymentAlertBanner, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-6 flex items-center gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Rocket, { className: "h-6 w-6 text-accent" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex-1",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-muted-foreground",
							children: [
								"Paystack key mode:",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									variant: status?.webhook.keyMode === "live" ? "default" : "outline",
									children: status?.webhook.keyMode ?? "…"
								}),
								" · ",
								"Successful payments: ",
								status?.successfulPayments ?? 0
							]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "outline",
						size: "sm",
						onClick: () => void load(),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "mr-2 h-4 w-4" }), "Refresh"]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "glass-panel mb-6 rounded-2xl p-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-3 flex items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Webhook, { className: "h-5 w-5 text-accent" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-semibold text-primary",
								children: "Webhook status"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ml-auto",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dot, { ok: webhookOk })
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "break-all text-xs text-muted-foreground",
						children: ["Endpoint: ", status?.webhook.url]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 text-xs text-muted-foreground",
						children: [
							"Last event: ",
							status?.webhook.lastEventAt ? new Date(status.webhook.lastEventAt).toLocaleString() : "none yet",
							" · ",
							"Last health check: ",
							status?.webhook.lastHealthCheckAt ? new Date(status.webhook.lastHealthCheckAt).toLocaleString() : "never"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						className: "mt-3",
						size: "sm",
						disabled: busy === "health",
						onClick: () => void onHealthCheck(),
						children: busy === "health" ? "Sending signed test event…" : "Run webhook health check"
					}),
					health && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
						className: "mt-3 space-y-1 text-xs",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex items-center gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dot, { ok: health.httpStatus === 200 }),
									" Signed event accepted (HTTP ",
									health.httpStatus ?? "—",
									")"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dot, { ok: health.persisted }), " Event recorded and processed"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "text-muted-foreground",
								children: [
									"Round trip: ",
									health.latencyMs,
									" ms · id ",
									health.eventId
								]
							}),
							health.error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
								className: "text-destructive",
								children: health.error
							})
						]
					}),
					status && status.webhook.recentEvents.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 text-xs text-muted-foreground",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mb-1 font-medium text-foreground",
							children: "Recent signed events"
						}), status.webhook.recentEvents.map((e) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "truncate",
							children: [
								new Date(e.at).toLocaleString(),
								" — ",
								e.eventType,
								e.reference ? ` (${e.reference})` : ""
							]
						}, e.eventId))]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "glass-panel mb-6 rounded-2xl p-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-3 flex items-center gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wallet, { className: "h-5 w-5 text-accent" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-semibold text-primary",
							children: "Doctor payout setup"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
							variant: "outline",
							className: "ml-auto",
							children: [
								status?.payoutSummary.ready ?? 0,
								" ready · ",
								status?.payoutSummary.blocked ?? 0,
								" blocked"
							]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "space-y-2",
					children: [(status?.providers ?? []).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex items-start gap-3 rounded-lg border border-border/60 p-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dot, { ok: p.issue ? false : true }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 flex-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "truncate text-sm font-medium text-foreground",
										children: [
											p.fullName,
											" ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-xs text-muted-foreground",
												children: [
													"(",
													p.providerType,
													")"
												]
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "truncate text-xs text-muted-foreground",
										children: [
											p.bankName ?? "No bank",
											" ",
											p.accountMasked ?? "",
											" · ",
											p.subaccountCode ?? "no subaccount",
											" · ",
											p.verificationStatus
										]
									}),
									p.issue && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-destructive",
										children: p.issue
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: "outline",
								disabled: busy === p.id,
								onClick: () => void onVerify(p.id),
								children: "Verify"
							})
						]
					}, p.id)), status && status.providers.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "text-sm text-muted-foreground",
						children: "No providers yet."
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "glass-panel rounded-2xl p-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-3 flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FlaskConical, { className: "h-5 w-5 text-accent" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-semibold text-primary",
							children: "Live payment smoke test"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: "Creates a real booking with a verified doctor and opens a real Paystack checkout at that doctor's fee. Pay it, then confirm settlement here. Refund from Paystack afterwards if needed."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 flex flex-wrap gap-2",
						children: [readyProviders.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							size: "sm",
							variant: "outline",
							disabled: busy === "smoke",
							onClick: () => void onStartSmoke(p.id),
							children: [
								"Test with ",
								p.fullName,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "ml-2 h-3.5 w-3.5" })
							]
						}, p.id)), readyProviders.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: "No provider has a verified payout account yet."
						})]
					}),
					reference && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 rounded-lg border border-border/60 p-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-muted-foreground",
								children: ["Reference: ", reference]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								className: "mt-2",
								size: "sm",
								disabled: busy === "check",
								onClick: () => void onCheckSmoke(),
								children: busy === "check" ? "Checking…" : "Verify settlement"
							}),
							smoke && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
								className: "mt-3 space-y-1 text-xs",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
										className: "flex items-center gap-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dot, { ok: smoke.paystackStatus === "success" }),
											" Paystack charge: ",
											smoke.paystackStatus
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
										className: "flex items-center gap-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dot, { ok: smoke.webhookReceived }),
											" Signed webhook received ",
											smoke.webhookEventType ? `(${smoke.webhookEventType})` : ""
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
										className: "flex items-center gap-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dot, { ok: smoke.amountMatches }),
											" Captured ",
											smoke.capturedKobo ?? "—",
											" kobo vs fee ",
											smoke.expectedKobo ?? "—",
											" kobo"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
										className: "flex items-center gap-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dot, { ok: smoke.settled }),
											" Booking ",
											smoke.bookingStatus ?? "—",
											" / payment ",
											smoke.bookingPaymentStatus ?? "—"
										]
									})
								]
							})
						]
					}),
					status && status.smokeTests.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 text-xs text-muted-foreground",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mb-1 font-medium text-foreground",
							children: "Previous smoke tests"
						}), status.smokeTests.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "truncate",
							children: [
								new Date(s.created_at).toLocaleString(),
								" — ",
								s.event_type,
								" → ",
								s.new_status,
								" (",
								s.paystack_reference,
								")"
							]
						}, s.id))]
					})
				]
			})
		]
	});
}
//#endregion
export { GoLive as component };
