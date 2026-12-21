import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-OIWeQEun.mjs";
import { a as listAuthTelemetry, n as ensureValidSession, o as readTokenSubject, r as hardSignOut } from "./session-guard-C1wSKLgt.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { $ as RefreshCcw, I as ShieldQuestionMark, Kt as KeyRound, L as ShieldCheck, Pt as LoaderCircle, R as ShieldAlert, jt as LogOut, zt as LifeBuoy } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { n as PageShell } from "./page-shell-As-1xlSs.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as verifyAuthSession } from "./auth-verify.functions-7RNZVsPM.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/auth-health-BEK-zU9_.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var OK = {
	code: "ok",
	title: "Backend verified this session",
	detail: "The bearer token carries a sub claim that resolves to this live user.",
	forcesSignOut: false
};
function classifyVerification(result, error) {
	if (result?.ok) return OK;
	if (result) {
		if (!result.subPresent) return {
			code: "sub_missing",
			title: "Missing sub claim",
			detail: result.reason ?? "The access token reached the backend with no sub claim, so it cannot identify a user.",
			forcesSignOut: true
		};
		if (!result.subMatchesUser) return {
			code: "sub_mismatch",
			title: "Mismatched sub claim",
			detail: result.reason ?? "The token's sub does not resolve to the signed-in user on the auth service.",
			forcesSignOut: true
		};
		if (result.secondsToExpiry !== null && result.secondsToExpiry <= 0) return {
			code: "token_expired",
			title: "Expired access token",
			detail: result.reason ?? "The access token expired before the backend could verify it.",
			forcesSignOut: true
		};
		return {
			code: "unverifiable",
			title: "Session could not be verified",
			detail: result.reason ?? "The backend rejected this session for an unspecified reason.",
			forcesSignOut: true
		};
	}
	const message = error instanceof Error ? error.message : typeof error === "string" ? error : "";
	const m = message.toLowerCase();
	if (m.includes("missing sub")) return {
		code: "sub_missing",
		title: "Missing sub claim",
		detail: message,
		forcesSignOut: true
	};
	if (m.includes("expired")) return {
		code: "token_expired",
		title: "Expired access token",
		detail: message,
		forcesSignOut: true
	};
	if (m.includes("administrator access required") || m.includes("forbidden")) return {
		code: "forbidden",
		title: "Not authorised for this check",
		detail: message,
		forcesSignOut: false
	};
	return {
		code: "unverifiable",
		title: "Backend verification unavailable",
		detail: message || "The verification endpoint did not answer, so the session is untrusted.",
		forcesSignOut: true
	};
}
function decodeClaims(token) {
	try {
		const part = token.split(".")[1];
		if (!part) return null;
		const norm = part.replace(/-/g, "+").replace(/_/g, "/");
		return JSON.parse(globalThis.atob(norm.padEnd(Math.ceil(norm.length / 4) * 4, "=")));
	} catch {
		return null;
	}
}
function Row({ label, value, tone }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center justify-between gap-3 border-b border-border/50 py-2 last:border-0",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
			className: "text-xs text-muted-foreground",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
			className: "text-sm font-medium",
			children: tone ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
				variant: tone === "bad" ? "destructive" : tone === "warn" ? "outline" : "default",
				children: value
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "font-mono text-xs break-all",
				children: value
			})
		})]
	});
}
function AuthHealth() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthHealthInner, {});
}
/**
* Operator-facing recovery steps after a forced sign-out caused by a failed
* `sub` verification. Lets the administrator re-authenticate cleanly and, when
* the authenticator itself is the problem, drop enrolled TOTP factors so the
* admin sign-in re-enrols a fresh one.
*/
function RemediationPanel({ verdict, factors, onDone }) {
	const [busy, setBusy] = (0, import_react.useState)(null);
	const needsAction = Boolean(verdict && verdict.code !== "ok");
	const resetMfa = async () => {
		setBusy("mfa");
		try {
			for (const f of factors) await supabase.auth.mfa.unenroll({ factorId: f.id });
			toast.success("Authenticator removed — you will re-enrol at the next admin sign-in.");
			onDone();
		} catch (e) {
			toast.error(e instanceof Error ? e.message : "Could not remove the authenticator.");
		} finally {
			setBusy(null);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "glass-panel mt-4 rounded-2xl p-5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-start gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LifeBuoy, {
				className: "mt-0.5 h-5 w-5 text-primary",
				"aria-hidden": "true"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-semibold text-primary",
					children: "Recover access"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-xs text-muted-foreground",
					children: needsAction ? "This session failed backend sub verification. Work through these steps to get back into the admin console." : "Nothing to fix right now. Keep these steps handy if a forced sign-out ever happens."
				})]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ol", {
			className: "mt-4 space-y-3 text-sm",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "rounded-xl border border-border/60 p-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-medium",
							children: "1. Sign out cleanly and sign back in"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-1 text-xs text-muted-foreground",
							children: [
								"Clears the stored token so a fresh one is minted with a valid ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: "sub" }),
								" claim. You land on the admin sign-in page."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							className: "mt-2",
							size: "sm",
							disabled: busy !== null,
							onClick: () => {
								setBusy("relogin");
								hardSignOut("/admin-login", "remediation");
							},
							children: [busy === "relogin" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
								className: "h-4 w-4 animate-spin",
								"aria-hidden": "true"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, {
								className: "h-4 w-4",
								"aria-hidden": "true"
							}), "Sign out & re-login"]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "rounded-xl border border-border/60 p-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-medium",
							children: "2. Re-enrol two-factor authentication (only if step 1 loops)"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-1 text-xs text-muted-foreground",
							children: [
								"Removes ",
								factors.length,
								" enrolled authenticator",
								factors.length === 1 ? "" : "s",
								". The next admin sign-in shows a new QR code to scan — keep your authenticator app open before you continue."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							className: "mt-2",
							size: "sm",
							variant: "outline",
							disabled: busy !== null || factors.length === 0,
							onClick: () => void resetMfa(),
							children: [busy === "mfa" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
								className: "h-4 w-4 animate-spin",
								"aria-hidden": "true"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyRound, {
								className: "h-4 w-4",
								"aria-hidden": "true"
							}), "Reset authenticator"]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "rounded-xl border border-border/60 p-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-medium",
						children: "3. Re-check this page"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 text-xs text-muted-foreground",
						children: [
							"After signing in with the new code, return here and press “Re-check now”. A green banner with a matching",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: "sub" }),
							" confirms every protected screen will render again."
						]
					})]
				})
			]
		})]
	});
}
function AuthHealthInner() {
	const fetchTelemetry = useServerFn(listAuthTelemetry);
	const verifyOnServer = useServerFn(verifyAuthSession);
	const [server, setServer] = (0, import_react.useState)({
		result: null,
		error: null
	});
	const [verdict, setVerdict] = (0, import_react.useState)(null);
	const [state, setState] = (0, import_react.useState)(null);
	const [rows, setRows] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const load = (0, import_react.useCallback)(async () => {
		setLoading(true);
		try {
			const check = await ensureValidSession();
			const { data: s } = await supabase.auth.getSession();
			const session = s.session;
			const token = session?.access_token ?? "";
			const claims = token ? decodeClaims(token) : null;
			const sub = token ? readTokenSubject(token) : null;
			let aalCurrent = null;
			let aalNext = null;
			let factors = [];
			let error = null;
			if (check.status === "authenticated") {
				const aal = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
				aalCurrent = aal.data?.currentLevel ?? null;
				aalNext = aal.data?.nextLevel ?? null;
				factors = ((await supabase.auth.mfa.listFactors()).data?.all ?? []).map((f) => ({
					id: f.id,
					status: f.status,
					name: f.friendly_name ?? null
				}));
				if (aal.error) error = aal.error.message;
			}
			setState({
				status: check.status,
				userId: session?.user?.id ?? null,
				email: session?.user?.email ?? null,
				expiresAt: session?.expires_at ? (/* @__PURE__ */ new Date(session.expires_at * 1e3)).toLocaleString() : null,
				claims,
				sub,
				subMatches: Boolean(sub) && sub === (session?.user?.id ?? null),
				aalCurrent,
				aalNext,
				factors,
				error
			});
			setRows(await fetchTelemetry({ data: { limit: 100 } }));
			if (check.status === "authenticated") try {
				const result = await verifyOnServer({ data: { route: typeof window !== "undefined" ? window.location.pathname : void 0 } });
				setServer({
					result,
					error: null
				});
				setVerdict(classifyVerification(result));
			} catch (e) {
				setServer({
					result: null,
					error: e instanceof Error ? e.message : "Server verification failed"
				});
				setVerdict(classifyVerification(null, e));
			}
			else {
				setServer({
					result: null,
					error: "No usable session to verify on the server."
				});
				setVerdict(classifyVerification(null, /* @__PURE__ */ new Error("No usable session to verify on the server.")));
			}
		} finally {
			setLoading(false);
		}
	}, [fetchTelemetry, verifyOnServer]);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageShell, {
		icon: ShieldQuestionMark,
		eyebrow: "Security",
		title: "Authentication health",
		description: "Live session validity, decoded token claims, two-factor assurance level and the most recent authentication telemetry.",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "outline",
					onClick: () => void load(),
					disabled: loading,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCcw, {
						className: "h-4 w-4",
						"aria-hidden": "true"
					}), " Re-check now"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					role: "status",
					"aria-live": "polite",
					className: "text-xs text-muted-foreground",
					children: loading ? "Checking session…" : "Checked just now"
				})]
			}),
			verdict && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				role: verdict.code === "ok" ? "status" : "alert",
				"aria-live": "polite",
				className: `mt-4 flex items-start gap-3 rounded-2xl border p-4 ${verdict.code === "ok" ? "border-primary/40 bg-primary/5" : "border-destructive/50 bg-destructive/5"}`,
				children: [verdict.code === "ok" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
					className: "mt-0.5 h-5 w-5 text-primary",
					"aria-hidden": "true"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, {
					className: "mt-0.5 h-5 w-5 text-destructive",
					"aria-hidden": "true"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm font-semibold",
							children: [
								verdict.title,
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "ml-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground",
									children: verdict.code
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-xs text-muted-foreground break-words",
							children: verdict.detail
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-2 flex items-center gap-1.5 text-xs font-medium",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, {
								className: "h-3.5 w-3.5",
								"aria-hidden": "true"
							}), verdict.forcesSignOut ? "This session is untrusted — the portal signs you out and returns you to the admin sign-in on the next protected navigation." : "No forced sign-out: this session stays active."]
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RemediationPanel, {
				verdict,
				factors: state?.factors ?? [],
				onDone: () => void load()
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 grid gap-4 lg:grid-cols-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "glass-panel rounded-2xl p-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-semibold text-primary",
								children: "Session & claims"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
								className: "mt-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
										label: "Session status",
										value: state?.status ?? "…",
										tone: state?.status === "authenticated" ? "ok" : "bad"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
										label: "sub claim present",
										value: state?.sub ? "yes" : "no",
										tone: state?.sub ? "ok" : "bad"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
										label: "sub matches user id",
										value: state?.subMatches ? "yes" : "no",
										tone: state?.subMatches ? "ok" : "bad"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
										label: "User id",
										value: state?.userId ?? "—"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
										label: "Email",
										value: state?.email ?? "—"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
										label: "Token expires",
										value: state?.expiresAt ?? "—"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
										label: "Issuer",
										value: String(state?.claims?.["iss"] ?? "—")
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
										label: "Role claim",
										value: String(state?.claims?.["role"] ?? "—")
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
										label: "AAL claim",
										value: String(state?.claims?.["aal"] ?? "—")
									})
								]
							}),
							state?.error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								role: "alert",
								className: "mt-3 text-xs text-destructive",
								children: state.error
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "glass-panel rounded-2xl p-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-semibold text-primary",
								children: "Server-side verification"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1 text-xs text-muted-foreground",
								children: [
									"The backend re-validated this bearer token and its ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: "sub" }),
									" claim against the auth service."
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
								className: "mt-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
										label: "Backend verdict",
										value: server.result ? server.result.ok ? "verified" : "rejected" : server.error ? "unavailable" : "…",
										tone: server.result?.ok ? "ok" : server.result || server.error ? "bad" : "warn"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
										label: "sub present (server)",
										value: server.result ? server.result.subPresent ? "yes" : "no" : "—",
										tone: server.result?.subPresent ? "ok" : "bad"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
										label: "sub resolves to live user",
										value: server.result ? server.result.subMatchesUser ? "yes" : "no" : "—",
										tone: server.result?.subMatchesUser ? "ok" : "bad"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
										label: "Verified user id",
										value: server.result?.userId ?? "—"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
										label: "Verified email",
										value: server.result?.email ?? "—"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
										label: "Issuer (server)",
										value: server.result?.issuer ?? "—"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
										label: "Audience",
										value: server.result?.audience ?? "—"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
										label: "AAL (server)",
										value: server.result?.aal ?? "—"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
										label: "Session id",
										value: server.result?.sessionId ?? "—"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
										label: "Seconds to expiry",
										value: server.result?.secondsToExpiry != null ? String(server.result.secondsToExpiry) : "—"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
										label: "Roles",
										value: server.result?.roles.join(", ") || "—"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
										label: "Checked at",
										value: server.result ? new Date(server.result.verifiedAt).toLocaleString() : "—"
									})
								]
							}),
							(server.error || server.result?.reason) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								role: "alert",
								className: "mt-3 text-xs text-destructive",
								children: server.error ?? server.result?.reason
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "glass-panel rounded-2xl p-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-semibold text-primary",
								children: "Two-factor status"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
								className: "mt-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
										label: "Current assurance",
										value: state?.aalCurrent ?? "—",
										tone: state?.aalCurrent === "aal2" ? "ok" : "warn"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
										label: "Reachable assurance",
										value: state?.aalNext ?? "—"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
										label: "Enrolled factors",
										value: String(state?.factors.length ?? 0)
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
								className: "mt-3 space-y-2",
								children: [(state?.factors ?? []).map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "flex items-center justify-between rounded-lg border border-border/60 p-2 text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "truncate",
										children: f.name ?? "TOTP factor"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										variant: f.status === "verified" ? "default" : "outline",
										children: f.status
									})]
								}, f.id)), state && state.factors.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
									className: "text-xs text-muted-foreground",
									children: "No authenticator enrolled yet."
								})]
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "glass-panel mt-4 rounded-2xl p-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-semibold text-primary",
					children: "Recent authentication telemetry"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-3 overflow-x-auto",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "w-full min-w-[720px] text-left text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
							className: "text-muted-foreground",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									scope: "col",
									className: "py-2 pr-3",
									children: "When"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									scope: "col",
									className: "py-2 pr-3",
									children: "Event"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									scope: "col",
									className: "py-2 pr-3",
									children: "Outcome"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									scope: "col",
									className: "py-2 pr-3",
									children: "sub"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									scope: "col",
									className: "py-2 pr-3",
									children: "Route"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									scope: "col",
									className: "py-2",
									children: "Detail"
								})
							] })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "border-t border-border/50",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-2 pr-3 whitespace-nowrap",
									children: new Date(r.created_at).toLocaleString()
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-2 pr-3 font-mono",
									children: r.event
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-2 pr-3",
									children: r.outcome ?? "—"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-2 pr-3",
									children: r.has_sub === null ? "—" : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										variant: r.has_sub ? "default" : "destructive",
										children: r.has_sub ? "present" : "missing"
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-2 pr-3",
									children: r.route ?? "—"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-2",
									children: r.detail ?? "—"
								})
							]
						}, r.id)), !loading && rows.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							colSpan: 6,
							className: "py-4 text-muted-foreground",
							children: "No authentication events recorded yet."
						}) })] })]
					})
				})]
			})
		]
	});
}
//#endregion
export { AuthHealth as component };
