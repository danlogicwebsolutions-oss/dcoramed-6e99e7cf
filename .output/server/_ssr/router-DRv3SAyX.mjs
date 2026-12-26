import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { E as useRouter, S as Link, Z as redirect, _ as createRouter, b as createFileRoute, f as Scripts, h as useRouterState, p as HeadContent, v as Outlet, x as createRootRouteWithContext, y as lazyRouteComponent } from "../_libs/@tanstack/react-router+[...].mjs";
import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { t as createSsrRpc } from "./createSsrRpc-ibRs72SG.mjs";
import { c as stringType, i as literalType, n as booleanType, o as objectType, r as enumType } from "../_libs/zod.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth, t as AuthProvider } from "./use-auth-oI6wqyqc.mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { t as Switch } from "./switch-Cn1w-cIH.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { t as AccessibilityProvider } from "./use-accessibility-DUJMicua.mjs";
import { Bn as ClipboardCheck, Fn as Cookie, Q as ScanLine, Rn as Clock3, Tr as ArrowUpRight, Wn as CircleCheck, a as Wifi, ar as CalendarDays, mn as FlaskConical, zn as ClipboardList } from "../_libs/lucide-react.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { n as toast, t as Toaster } from "../_libs/sonner.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-C-lmQ_lA.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { t as QueryClient } from "../_libs/tanstack__query-core.mjs";
import { n as QueryClientProvider } from "../_libs/tanstack__react-query.mjs";
import { t as getPaystackSecret } from "./paystack-key-DR4J0mWp.mjs";
import { t as Route$130 } from "./booking-De7aTNa3.mjs";
import { i as TabsTrigger, n as TabsContent, r as TabsList, t as Tabs } from "./tabs-17BonmaC.mjs";
import { t as CLINIC_CONTACT } from "./clinic-contact-B4Sxrsfh.mjs";
import { t as Route$131 } from "./consult._bookingId-DGQKYAsN.mjs";
import { a as useHospital } from "./use-hospital-D5MGPrJt.mjs";
import { t as FAQS } from "./faq-Cm35nK1d.mjs";
import { n as STEPS, t as FAQS$1 } from "./guides.online-consultation-prep-Ct9nr1Ay.mjs";
import { t as HospitalPortalShell } from "./portal-shell-CyNoSeEL.mjs";
import { t as Route$132 } from "./hospital-inventory-BAapI4ou.mjs";
import { t as Route$133 } from "./hospital-join-1B3ssWUT.mjs";
import { t as validHospitalPayment } from "./payment-verification-DYqF8Mi2.mjs";
import { t as Route$134 } from "./hospital._slug-Dm7IWo31.mjs";
import { n as FAQS$2, r as STATIONS, t as CLINIC } from "./hospitals-Ce5GYZH7.mjs";
import { n as ResultEntry } from "./result-entry-8PWToFt8.mjs";
import { t as Route$135 } from "./p._providerId-BdWFFb0P.mjs";
import { t as Route$136 } from "./payment-success-D_ACdTue.mjs";
import { t as Body } from "../_libs/react-email__body.mjs";
import { t as Button$1 } from "../_libs/react-email__button.mjs";
import { t as Container } from "../_libs/react-email__container.mjs";
import { t as Head } from "../_libs/react-email__head.mjs";
import { t as Heading } from "../_libs/react-email__heading.mjs";
import { t as Html } from "../_libs/react-email__html.mjs";
import { t as Link$1 } from "../_libs/react-email__link.mjs";
import { t as Preview } from "../_libs/react-email__preview.mjs";
import { n as render } from "../_libs/@react-email/render+[...].mjs";
import { t as Text } from "../_libs/react-email__text.mjs";
import { a as SignupEmail, i as RecoveryEmail, r as MagicLinkEmail, t as TEMPLATES } from "./registry-BrqkYOI-.mjs";
import { t as SERVICES } from "./vicar-hospital-DD5J1XWb.mjs";
import { n as createAuthEmailHandler, r as createEmailWebhookHandler } from "../_libs/@lovable.dev/email-js+[...].mjs";
import processModule from "node:process";
import { Buffer } from "node:buffer";
import { createHmac, timingSafeEqual } from "node:crypto";
//#region node_modules/.nitro/vite/services/ssr/assets/router-DRv3SAyX.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var styles_default = "/assets/styles-B7k2Mp7y.css";
function reportLovableError(error, context = {}) {
	if (typeof window === "undefined") return;
	window.__lovableEvents?.captureException?.(error, {
		source: "react_error_boundary",
		route: window.location.pathname,
		...context
	}, {
		mechanism: "react_error_boundary",
		handled: false,
		severity: "error"
	});
}
var Toaster$1 = ({ ...props }) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster, {
		className: "toaster group",
		toastOptions: { classNames: {
			toast: "group toast group-[.toaster]:bg-background group-[.toaster]:text-foreground group-[.toaster]:border-border group-[.toaster]:shadow-lg",
			description: "group-[.toast]:text-muted-foreground",
			actionButton: "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground",
			cancelButton: "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground"
		} },
		...props
	});
};
function useNow() {
	const [now, setNow] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		setNow(/* @__PURE__ */ new Date());
		const t = setInterval(() => setNow(/* @__PURE__ */ new Date()), 1e3);
		return () => clearInterval(t);
	}, []);
	return now;
}
function TopBar() {
	const now = useNow();
	const dateStr = now ? new Intl.DateTimeFormat("en-NG", {
		weekday: "short",
		day: "numeric",
		month: "short",
		year: "numeric",
		timeZone: "Africa/Lagos"
	}).format(now) : "—";
	const timeStr = now ? new Intl.DateTimeFormat("en-NG", {
		hour: "2-digit",
		minute: "2-digit",
		second: "2-digit",
		hour12: true,
		timeZone: "Africa/Lagos"
	}).format(now) : "—";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
		className: "sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto flex h-12 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2 text-sm font-semibold",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "grid h-7 w-7 place-items-center rounded-md bg-primary text-primary-foreground text-xs",
						children: "D"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "hidden sm:inline",
						children: "D-Coramed"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "hidden md:inline-flex items-center gap-1 rounded-full bg-blue-600/10 px-2 py-0.5 text-[11px] font-medium text-blue-600",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wifi, { className: "h-3 w-3" }), " Live Sync On"]
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-3 text-xs sm:text-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "flex items-center gap-1.5 font-medium",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarDays, { className: "h-4 w-4 text-primary" }), dateStr]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "hidden h-4 w-px bg-border sm:block" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "flex items-center gap-1.5 font-semibold tabular-nums",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock3, { className: "h-4 w-4 text-primary" }),
							timeStr,
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-muted-foreground font-normal",
								children: "WAT"
							})
						]
					})
				]
			})]
		})
	});
}
var schema = objectType({
	visitorToken: stringType().trim().min(8).max(64),
	essential: literalType(true),
	analytics: booleanType(),
	marketing: booleanType(),
	policyVersion: stringType().trim().max(40).default("ndpa-2023-v1"),
	action: enumType([
		"accept_all",
		"reject_optional",
		"custom"
	]).default("custom"),
	pageHint: stringType().trim().max(200).optional()
});
/**
* Stores an anonymous visitor's cookie preferences server-side against a
* random, non-identifying token (no IP, no PII). Rows are only readable by a
* platform admin, satisfying the GDPR/NDPA requirement to be able to
* demonstrate the consent that was given and when.
*/
var recordCookieConsent = createServerFn({ method: "POST" }).inputValidator((d) => schema.parse(d)).handler(createSsrRpc("565ff271373fbc0dfe8642b2dc17963109e6e9f29bfc1d28454bc1e701a4c7c3"));
var STORAGE_KEY = "dcoramed.cookie-consent.v1";
var TOKEN_KEY = "dcoramed.visitor-token.v1";
var POLICY_VERSION = "ndpa-2023-v1";
function getCookiePrefs() {
	if (typeof window === "undefined") return null;
	try {
		const raw = window.localStorage.getItem(STORAGE_KEY);
		if (!raw) return null;
		const parsed = JSON.parse(raw);
		if (parsed.version !== POLICY_VERSION || !parsed.prefs) return null;
		return {
			essential: true,
			analytics: !!parsed.prefs.analytics,
			marketing: !!parsed.prefs.marketing
		};
	} catch {
		return null;
	}
}
function visitorToken() {
	let t = window.localStorage.getItem(TOKEN_KEY);
	if (!t) {
		t = crypto.randomUUID().replace(/-/gu, "");
		window.localStorage.setItem(TOKEN_KEY, t);
	}
	return t;
}
/**
* GDPR / NDPA 2023 cookie banner. Nothing beyond strictly-necessary cookies is
* set until the visitor chooses; the choice is kept locally and mirrored to the
* backend against an anonymous token so consent can be evidenced.
*/
function CookieConsent() {
	const [visible, setVisible] = (0, import_react.useState)(false);
	const [customising, setCustomising] = (0, import_react.useState)(false);
	const [analytics, setAnalytics] = (0, import_react.useState)(false);
	const [marketing, setMarketing] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!getCookiePrefs()) setVisible(true);
	}, []);
	function save(prefs, action) {
		const value = {
			essential: true,
			...prefs
		};
		window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
			prefs: value,
			version: POLICY_VERSION,
			decidedAt: (/* @__PURE__ */ new Date()).toISOString()
		}));
		setVisible(false);
		window.dispatchEvent(new CustomEvent("dcoramed:cookie-consent", { detail: value }));
		recordCookieConsent({ data: {
			visitorToken: visitorToken(),
			essential: true,
			policyVersion: POLICY_VERSION,
			action,
			pageHint: window.location.pathname.slice(0, 200),
			...prefs
		} }).catch(() => {});
	}
	if (!visible) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "dialog",
		"aria-modal": "false",
		"aria-labelledby": "cookie-consent-title",
		"aria-describedby": "cookie-consent-desc",
		className: "fixed inset-x-0 bottom-0 z-[60] px-3 pb-3 sm:px-6 sm:pb-6",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mx-auto max-w-3xl rounded-2xl border border-border bg-card/95 backdrop-blur-xl p-5 shadow-2xl",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cookie, {
					className: "mt-0.5 h-5 w-5 shrink-0 text-accent",
					"aria-hidden": "true"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "cookie-consent-title",
							className: "text-sm font-bold text-primary",
							children: "Your cookie choices"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							id: "cookie-consent-desc",
							className: "mt-1 text-xs leading-relaxed text-muted-foreground",
							children: [
								"We use strictly-necessary cookies to keep D-Coramed secure and signed-in. Optional analytics and marketing cookies are only set if you allow them. You can change this at any time. Read our",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/privacy",
									className: "underline underline-offset-2",
									children: "privacy notice"
								}),
								" and",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/privacy-and-terms-and-compliance",
									className: "underline underline-offset-2",
									children: "NDPA compliance hub"
								}),
								"."
							]
						}),
						customising && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 space-y-3 rounded-xl border border-border bg-background/60 p-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-4",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
										htmlFor: "cc-essential",
										className: "text-xs",
										children: ["Strictly necessary ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "block text-[11px] text-muted-foreground",
											children: "Sign-in, security, fraud prevention. Always on."
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
										id: "cc-essential",
										checked: true,
										disabled: true,
										"aria-label": "Strictly necessary cookies, always enabled"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-4",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
										htmlFor: "cc-analytics",
										className: "text-xs",
										children: ["Analytics ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "block text-[11px] text-muted-foreground",
											children: "Anonymous usage statistics to improve the service."
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
										id: "cc-analytics",
										checked: analytics,
										onCheckedChange: setAnalytics
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-4",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
										htmlFor: "cc-marketing",
										className: "text-xs",
										children: ["Marketing ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "block text-[11px] text-muted-foreground",
											children: "Health awareness campaigns. Never uses clinical data."
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
										id: "cc-marketing",
										checked: marketing,
										onCheckedChange: setMarketing
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 flex flex-wrap gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									className: "rounded-full",
									onClick: () => save({
										analytics: true,
										marketing: true
									}, "accept_all"),
									children: "Accept all"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "outline",
									className: "rounded-full",
									onClick: () => save({
										analytics: false,
										marketing: false
									}, "reject_optional"),
									children: "Reject optional"
								}),
								customising ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "ghost",
									className: "rounded-full",
									onClick: () => save({
										analytics,
										marketing
									}, "custom"),
									children: "Save my choices"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "ghost",
									className: "rounded-full",
									onClick: () => setCustomising(true),
									children: "Customise"
								})
							]
						})
					]
				})]
			})
		})
	});
}
function NotFoundComponent() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-screen items-center justify-center bg-background px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-md text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-7xl font-bold text-foreground",
					children: "404"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-4 text-xl font-semibold text-foreground",
					children: "Page not found"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: "The page you're looking for doesn't exist or has been moved."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-6",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/",
						className: "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
						children: "Go home"
					})
				})
			]
		})
	});
}
function ErrorComponent({ error, reset }) {
	console.error(error);
	const router = useRouter();
	(0, import_react.useEffect)(() => {
		reportLovableError(error, { boundary: "tanstack_root_error_component" });
	}, [error]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-screen items-center justify-center bg-background px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-md text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-xl font-semibold tracking-tight text-foreground",
					children: "This page didn't load"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: "Something went wrong on our end. You can try refreshing or head back home."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 flex flex-wrap justify-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => {
							router.invalidate();
							reset();
						},
						className: "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
						children: "Try again"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "/",
						className: "inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent",
						children: "Go home"
					})]
				})
			]
		})
	});
}
var Route$129 = createRootRouteWithContext()({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1"
			},
			{ title: "D-Coramed Telemedicine — Nigeria's NDPA-Compliant Care Marketplace" },
			{
				name: "description",
				content: "Book NDPA-compliant online consultations with MDCN-verified Nigerian doctors and licensed hospitals. Secure Paystack payments. Operated by Dan Logic Web Solutions."
			},
			{
				name: "author",
				content: "Dan Logic Web Solutions"
			},
			{
				name: "theme-color",
				content: "#0F172A"
			},
			{
				name: "apple-mobile-web-app-capable",
				content: "yes"
			},
			{
				name: "apple-mobile-web-app-title",
				content: "D-Coramed"
			},
			{
				name: "google-site-verification",
				content: "zF9hqNRNjwiBg7K8DxXSTCWWmPuEOofjbYUfyZk9HYM"
			},
			{
				name: "google-site-verification",
				content: "LOe5VyDMdeyDBSN5MIz4I7AZPBUBMericf9oMubwS3w"
			},
			{
				property: "og:title",
				content: "D-Coramed Telemedicine — Nigeria's NDPA-Compliant Care Marketplace"
			},
			{
				property: "og:description",
				content: "Book NDPA-compliant online consultations with MDCN-verified Nigerian doctors and licensed hospitals. Secure Paystack payments. Operated by Dan Logic Web Solutions."
			},
			{
				property: "og:type",
				content: "website"
			},
			{
				property: "og:site_name",
				content: "D-Coramed"
			},
			{
				property: "og:url",
				content: "https://www.dcoramed.com/"
			},
			{
				property: "og:image",
				content: "https://prchsvhvcjfhkfcpincq.supabase.co/storage/v1/object/public/public-images/og-team.jpg"
			},
			{
				property: "og:image:secure_url",
				content: "https://prchsvhvcjfhkfcpincq.supabase.co/storage/v1/object/public/public-images/og-team.jpg"
			},
			{
				property: "og:image:type",
				content: "image/jpeg"
			},
			{
				property: "og:image:width",
				content: "1200"
			},
			{
				property: "og:image:height",
				content: "630"
			},
			{
				property: "og:image:alt",
				content: "D-Coramed Telemedicine — Nigeria's NDPA-Compliant Care Marketplace"
			},
			{
				name: "twitter:card",
				content: "summary_large_image"
			},
			{
				name: "twitter:title",
				content: "D-Coramed Telemedicine — Nigeria's NDPA-Compliant Care Marketplace"
			},
			{
				name: "twitter:description",
				content: "Book NDPA-compliant online consultations with MDCN-verified Nigerian doctors and licensed hospitals. Secure Paystack payments. Operated by Dan Logic Web Solutions."
			},
			{
				name: "twitter:image",
				content: "https://prchsvhvcjfhkfcpincq.supabase.co/storage/v1/object/public/public-images/og-team.jpg"
			},
			{
				name: "twitter:image:alt",
				content: "D-Coramed Telemedicine"
			}
		],
		links: [
			{
				rel: "stylesheet",
				href: styles_default
			},
			{
				rel: "icon",
				href: "/favicon.png",
				type: "image/png"
			},
			{
				rel: "manifest",
				href: "/manifest.json"
			},
			{
				rel: "icon",
				href: "/icons/icon-192.png",
				type: "image/png",
				sizes: "192x192"
			},
			{
				rel: "apple-touch-icon",
				href: "/icons/icon-512.png"
			},
			{
				rel: "preconnect",
				href: "https://fonts.googleapis.com"
			},
			{
				rel: "stylesheet",
				href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap"
			}
		],
		scripts: [{ src: "https://js.paystack.co/v1/inline.js" }]
	}),
	shellComponent: RootShell,
	component: RootComponent,
	notFoundComponent: NotFoundComponent,
	errorComponent: ErrorComponent
});
function RootShell({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("html", {
		lang: "en",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("head", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadContent, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("script", { src: "https://js.paystack.co/v1/inline.js" })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("body", { children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scripts, {})] })]
	});
}
function RootComponent() {
	const { queryClient } = Route$129.useRouteContext();
	const pathname = useRouterState({ select: (s) => s.location.pathname });
	const mainRef = (0, import_react.useRef)(null);
	const firstRender = (0, import_react.useRef)(true);
	(0, import_react.useEffect)(() => {
		if (firstRender.current) {
			firstRender.current = false;
			return;
		}
		mainRef.current?.focus({ preventScroll: true });
		window.scrollTo({
			top: 0,
			behavior: "auto"
		});
	}, [pathname]);
	(0, import_react.useEffect)(() => {
		if (window.PaystackPop) return;
		if (document.querySelector("script[src=\"https://js.paystack.co/v1/inline.js\"]")) return;
		const s = document.createElement("script");
		s.src = "https://js.paystack.co/v1/inline.js";
		s.async = true;
		document.head.appendChild(s);
	}, []);
	(0, import_react.useEffect)(() => {
		if ("serviceWorker" in navigator) navigator.serviceWorker.getRegistrations().then(async (registrations) => {
			await Promise.allSettled(registrations.filter((registration) => [
				registration.active,
				registration.waiting,
				registration.installing
			].some((worker) => worker && new URL(worker.scriptURL).origin === window.location.origin && new URL(worker.scriptURL).pathname === "/sw.js")).map((registration) => registration.unregister()));
		}).catch(() => {});
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QueryClientProvider, {
		client: queryClient,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccessibilityProvider, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AuthProvider, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				href: "#main-content",
				className: "sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
				children: "Skip to main content"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TopBar, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				id: "main-content",
				ref: mainRef,
				tabIndex: -1,
				className: "outline-none",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				"aria-live": "polite",
				"aria-atomic": "true",
				className: "sr-only",
				children: `Navigated to ${pathname}`
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster$1, {
				position: "top-center",
				richColors: true,
				closeButton: true
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CookieConsent, {})
		] }) })
	});
}
var $$splitComponentImporter$111 = () => import("./routes-Ci5oyMT-.mjs");
var Route$128 = createFileRoute("/")({
	head: () => ({
		meta: [
			{ title: "D-Coramed — Hospital EHR & Online Care in Nigeria" },
			{
				name: "description",
				content: "D-Coramed connects hospital records, NHIS/HMO billing and online doctor consultations. Vicar Hospital, Abuja is a client of the D-Coramed platform."
			},
			{
				property: "og:title",
				content: "D-Coramed — Hospital EHR & Online Care in Nigeria"
			},
			{
				property: "og:description",
				content: "Hospital records, NHIS/HMO billing and verified online care in one platform. Client: Vicar Hospital, Abuja."
			},
			{
				property: "og:type",
				content: "website"
			},
			{
				property: "og:url",
				content: "https://www.dcoramed.com/"
			},
			{
				property: "og:site_name",
				content: "D-Coramed"
			},
			{
				property: "og:locale",
				content: "en_NG"
			},
			{
				property: "article:publisher",
				content: "https://www.facebook.com/profile.php?id=100092007801454"
			},
			{
				property: "fb:pages",
				content: "100092007801454"
			},
			{
				name: "twitter:card",
				content: "summary_large_image"
			},
			{
				name: "twitter:title",
				content: "D-Coramed — Hospital EHR & Online Care in Nigeria"
			},
			{
				name: "twitter:description",
				content: "Hospital records, NHIS/HMO billing and online care. Client: Vicar Hospital, Abuja."
			}
		],
		links: [{
			rel: "canonical",
			href: "https://www.dcoramed.com/"
		}, {
			rel: "me",
			href: "https://www.facebook.com/profile.php?id=100092007801454"
		}],
		scripts: [{
			type: "application/ld+json",
			children: JSON.stringify({
				"@context": "https://schema.org",
				"@type": "MedicalBusiness",
				name: "D-Coramed",
				url: "https://www.dcoramed.com/",
				description: "Nigerian telemedicine marketplace connecting patients with MDCN-verified doctors, hospitals, pharmacies and laboratories.",
				email: "danlogicwebsolutions@dcoramed.com",
				sameAs: ["https://www.facebook.com/profile.php?id=100092007801454"],
				areaServed: {
					"@type": "Country",
					name: "Nigeria"
				},
				parentOrganization: {
					"@type": "Organization",
					name: "D-Coramed team"
				},
				medicalSpecialty: "PrimaryCare",
				availableService: [
					{
						"@type": "MedicalTherapy",
						name: "Online doctor consultation"
					},
					{
						"@type": "MedicalTherapy",
						name: "E-prescription issuing"
					},
					{
						"@type": "MedicalTest",
						name: "Laboratory test ordering"
					}
				]
			})
		}, {
			type: "application/ld+json",
			children: JSON.stringify({
				"@context": "https://schema.org",
				"@type": "Service",
				serviceType: "Telemedicine consultation",
				provider: {
					"@type": "Organization",
					name: "D-Coramed",
					url: "https://www.dcoramed.com/"
				},
				areaServed: {
					"@type": "Country",
					name: "Nigeria"
				},
				audience: {
					"@type": "PeopleAudience",
					audienceType: "Patients in Nigeria"
				},
				url: "https://www.dcoramed.com/"
			})
		}]
	}),
	component: lazyRouteComponent($$splitComponentImporter$111, "component")
});
var $$splitComponentImporter$110 = () => import("./route-DNKcXIBN.mjs");
var Route$127 = createFileRoute("/_authenticated")({
	ssr: false,
	component: lazyRouteComponent($$splitComponentImporter$110, "component")
});
var $$splitComponentImporter$109 = () => import("./about-CYzHqDri.mjs");
var TITLE$6 = "About D-Coramed — Nigeria's Trusted Telemedicine Platform";
var DESC$5 = "Our mission, vision and goals: making quality healthcare accessible, affordable and convenient for every Nigerian through secure telemedicine.";
var Route$126 = createFileRoute("/about")({
	head: () => ({
		meta: [
			{ title: TITLE$6 },
			{
				name: "description",
				content: DESC$5
			},
			{
				property: "og:title",
				content: TITLE$6
			},
			{
				property: "og:description",
				content: DESC$5
			},
			{
				property: "og:type",
				content: "website"
			},
			{
				property: "og:url",
				content: "https://www.dcoramed.com/about"
			},
			{
				property: "og:image",
				content: "https://www.dcoramed.com/og-image.jpg"
			},
			{
				property: "og:image:width",
				content: "1200"
			},
			{
				property: "og:image:height",
				content: "630"
			},
			{
				property: "og:image:alt",
				content: "D-Coramed — online doctors in Nigeria"
			},
			{
				name: "twitter:image",
				content: "https://www.dcoramed.com/og-image.jpg"
			},
			{
				property: "fb:pages",
				content: "100092007801454"
			},
			{
				property: "article:publisher",
				content: "https://www.facebook.com/profile.php?id=100092007801454"
			},
			{
				name: "twitter:card",
				content: "summary_large_image"
			},
			{
				name: "twitter:title",
				content: TITLE$6
			},
			{
				name: "twitter:description",
				content: DESC$5
			}
		],
		links: [{
			rel: "canonical",
			href: "https://www.dcoramed.com/about"
		}, {
			rel: "me",
			href: "https://www.facebook.com/profile.php?id=100092007801454"
		}]
	}),
	component: lazyRouteComponent($$splitComponentImporter$109, "component")
});
var $$splitComponentImporter$108 = () => import("./admin-login-DSGsOrTK.mjs");
var Route$125 = createFileRoute("/admin-login")({
	head: () => ({ meta: [
		{ title: "Admin sign in — D-Coramed" },
		{
			name: "description",
			content: "Restricted D-Coramed platform administrator sign in for provider vetting, payouts and audit review."
		},
		{
			property: "og:title",
			content: "Admin sign in — D-Coramed"
		},
		{
			property: "og:description",
			content: "Restricted platform administrator access to the D-Coramed command console."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		},
		{
			name: "robots",
			content: "noindex, nofollow"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$108, "component")
});
/**
* Returns the strongest assurance the current session can reach.
* `next === "aal2"` means a verified TOTP factor exists and the session must
* complete a challenge before it counts as fully authenticated.
*/
var $$splitComponentImporter$107 = () => import("./auth-BmSCKpEn.mjs");
var Route$124 = createFileRoute("/auth")({
	head: () => ({ meta: [
		{ title: "Sign in — D-Coramed" },
		{
			name: "description",
			content: "Sign in to your D-Coramed portal"
		},
		{
			name: "robots",
			content: "noindex"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$107, "component")
});
var $$splitComponentImporter$106 = () => import("./contact-BDejUCNb.mjs");
var TITLE$5 = "Contact & Support — D-Coramed Telemedicine Nigeria";
var DESC$4 = "Reach the D-Coramed support, onboarding, billing or data-protection team. Messages are routed to the right inbox and handled under the Nigeria Data Protection Act 2023.";
var Route$123 = createFileRoute("/contact")({
	head: () => ({
		meta: [
			{ title: TITLE$5 },
			{
				name: "description",
				content: DESC$4
			},
			{
				property: "og:title",
				content: TITLE$5
			},
			{
				property: "og:description",
				content: DESC$4
			},
			{
				property: "og:type",
				content: "website"
			},
			{
				property: "og:url",
				content: "https://www.dcoramed.com/contact"
			},
			{
				property: "og:image",
				content: "https://www.dcoramed.com/og-image.jpg"
			},
			{
				property: "og:image:width",
				content: "1200"
			},
			{
				property: "og:image:height",
				content: "630"
			},
			{
				property: "og:image:alt",
				content: "D-Coramed — online doctors in Nigeria"
			},
			{
				name: "twitter:image",
				content: "https://www.dcoramed.com/og-image.jpg"
			},
			{
				property: "fb:pages",
				content: "100092007801454"
			},
			{
				property: "article:publisher",
				content: "https://www.facebook.com/profile.php?id=100092007801454"
			},
			{
				name: "twitter:card",
				content: "summary_large_image"
			},
			{
				name: "twitter:title",
				content: TITLE$5
			},
			{
				name: "twitter:description",
				content: DESC$4
			}
		],
		links: [{
			rel: "canonical",
			href: "https://www.dcoramed.com/contact"
		}, {
			rel: "me",
			href: "https://www.facebook.com/profile.php?id=100092007801454"
		}],
		scripts: [{
			type: "application/ld+json",
			children: JSON.stringify({
				"@context": "https://schema.org",
				"@type": "ContactPage",
				name: TITLE$5,
				url: "https://www.dcoramed.com/contact",
				about: {
					"@type": "Organization",
					name: "D-Coramed",
					email: "danlogicwebsolutions@dcoramed.com"
				}
			})
		}]
	}),
	component: lazyRouteComponent($$splitComponentImporter$106, "component")
});
function pageMeta(title, description) {
	return { meta: [
		{ title: `${title} — D-Coramed` },
		{
			name: "description",
			content: description
		},
		{
			property: "og:title",
			content: `${title} — D-Coramed`
		},
		{
			property: "og:description",
			content: description
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		},
		{
			name: "robots",
			content: "noindex"
		}
	] };
}
var $$splitComponentImporter$105 = () => import("./family-dashboard-DTXVy4pF.mjs");
var Route$122 = createFileRoute("/family-dashboard")({
	head: () => pageMeta("Family Health Wallet", "Manage your D-Coramed family care account and hospital wallet."),
	component: lazyRouteComponent($$splitComponentImporter$105, "component")
});
var $$splitComponentImporter$104 = () => import("./family-login-C0tZrzXA.mjs");
var Route$121 = createFileRoute("/family-login")({
	head: () => pageMeta("Family Patient Sign In", "Sign in to your D-Coramed family care account."),
	component: lazyRouteComponent($$splitComponentImporter$104, "component")
});
var $$splitComponentImporter$103 = () => import("./faq-C574gRHA.mjs");
var TITLE$4 = "FAQ — Online Doctor Consultations in Nigeria | D-Coramed";
var DESC$3 = "Answers about booking consultations, e-prescriptions, payments, data privacy under NDPA, and joining D-Coramed as a doctor, pharmacy or hospital.";
var Route$120 = createFileRoute("/faq")({
	head: () => ({
		meta: [
			{ title: TITLE$4 },
			{
				name: "description",
				content: DESC$3
			},
			{
				property: "og:title",
				content: TITLE$4
			},
			{
				property: "og:description",
				content: DESC$3
			},
			{
				property: "og:type",
				content: "website"
			},
			{
				property: "og:url",
				content: "https://www.dcoramed.com/faq"
			},
			{
				property: "og:image",
				content: "https://www.dcoramed.com/og-image.jpg"
			},
			{
				property: "og:image:width",
				content: "1200"
			},
			{
				property: "og:image:height",
				content: "630"
			},
			{
				property: "og:image:alt",
				content: "D-Coramed — online doctors in Nigeria"
			},
			{
				name: "twitter:image",
				content: "https://www.dcoramed.com/og-image.jpg"
			},
			{
				property: "fb:pages",
				content: "100092007801454"
			},
			{
				property: "article:publisher",
				content: "https://www.facebook.com/profile.php?id=100092007801454"
			},
			{
				name: "twitter:card",
				content: "summary_large_image"
			},
			{
				name: "twitter:title",
				content: TITLE$4
			},
			{
				name: "twitter:description",
				content: DESC$3
			}
		],
		links: [{
			rel: "canonical",
			href: "https://www.dcoramed.com/faq"
		}, {
			rel: "me",
			href: "https://www.facebook.com/profile.php?id=100092007801454"
		}],
		scripts: [{
			type: "application/ld+json",
			children: JSON.stringify({
				"@context": "https://schema.org",
				"@type": "FAQPage",
				mainEntity: FAQS.map((f) => ({
					"@type": "Question",
					name: f.q,
					acceptedAnswer: {
						"@type": "Answer",
						text: f.a
					}
				}))
			})
		}]
	}),
	component: lazyRouteComponent($$splitComponentImporter$103, "component")
});
var $$splitComponentImporter$102 = () => import("./forgot-password-Dm_Sh6fi.mjs");
var Route$119 = createFileRoute("/forgot-password")({
	head: () => pageMeta("Recover Your Account", "Request a password recovery link for your D-Coramed account."),
	component: lazyRouteComponent($$splitComponentImporter$102, "component")
});
var $$splitComponentImporter$101 = () => import("./guide-CcYf7vBo.mjs");
var Route$118 = createFileRoute("/guide")({
	head: () => ({ meta: [
		{ title: "D-Coramed User Guide — Care Workflows" },
		{
			name: "description",
			content: "D-Coramed guides for clinical care, admissions, messages and appointments."
		},
		{
			property: "og:title",
			content: "D-Coramed User Guide — Care Workflows"
		},
		{
			property: "og:description",
			content: "Clinical care, admissions, messages and appointment workflows."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$101, "component")
});
var $$splitComponentImporter$100 = () => import("./hospital-patients-DYnzdPci.mjs");
var Route$117 = createFileRoute("/hospital-patients")({ component: lazyRouteComponent($$splitComponentImporter$100, "component") });
var $$splitComponentImporter$99 = () => import("./hospitals-CG-kXBj6.mjs");
var TITLE$3 = "Vicar Hospital, Mararaba — Consultations, Lab, Pharmacy | D-Coramed";
var DESC$2 = "Vicar Hospital, No 12 Vicare Street, Kabayi Mararaba. Consultation, nursing, lab, pharmacy and billing. Book online or call 0913 130 8414.";
var Route$116 = createFileRoute("/hospitals")({
	head: () => ({
		meta: [
			{ title: TITLE$3 },
			{
				name: "description",
				content: DESC$2
			},
			{
				property: "og:title",
				content: TITLE$3
			},
			{
				property: "og:description",
				content: DESC$2
			},
			{
				property: "og:type",
				content: "website"
			},
			{
				property: "og:url",
				content: "https://www.dcoramed.com/hospitals"
			},
			{
				property: "og:image",
				content: "https://www.dcoramed.com/og-image.jpg"
			},
			{
				property: "og:image:width",
				content: "1200"
			},
			{
				property: "og:image:height",
				content: "630"
			},
			{
				property: "og:image:alt",
				content: "D-Coramed hospital portal"
			},
			{
				name: "twitter:image",
				content: "https://www.dcoramed.com/og-image.jpg"
			},
			{
				name: "twitter:card",
				content: "summary_large_image"
			},
			{
				name: "twitter:title",
				content: TITLE$3
			},
			{
				name: "twitter:description",
				content: DESC$2
			}
		],
		links: [{
			rel: "canonical",
			href: "https://www.dcoramed.com/hospitals"
		}],
		scripts: [{
			type: "application/ld+json",
			children: JSON.stringify([
				{
					"@context": "https://schema.org",
					"@type": "SoftwareApplication",
					name: "D-Coramed Hospital Portal",
					applicationCategory: "HealthApplication",
					operatingSystem: "Web",
					description: DESC$2,
					url: "https://www.dcoramed.com/hospitals",
					offers: {
						"@type": "Offer",
						priceCurrency: "NGN",
						price: "0"
					},
					featureList: [
						"Reception and medical records",
						"Nursing triage and vitals",
						"Doctor consultation and prescribing",
						"Laboratory and radiology worklist",
						"Pharmacy dispensing",
						"Billing and cashiering"
					]
				},
				{
					"@context": "https://schema.org",
					"@type": "MedicalClinic",
					name: CLINIC.name,
					url: "https://www.dcoramed.com/hospitals",
					image: "https://www.dcoramed.com/og-image.jpg",
					description: DESC$2,
					address: {
						"@type": "PostalAddress",
						streetAddress: CLINIC.street,
						addressLocality: CLINIC.area,
						addressRegion: CLINIC.region,
						addressCountry: CLINIC.country
					},
					telephone: CLINIC.phone,
					contactPoint: {
						"@type": "ContactPoint",
						telephone: CLINIC.phone,
						contactType: "reservations",
						areaServed: "NG",
						availableLanguage: ["en"]
					},
					medicalSpecialty: [
						"PrimaryCare",
						"Pathology",
						"Radiography",
						"Pharmacy"
					],
					areaServed: [
						{
							"@type": "Place",
							name: "Mararaba"
						},
						{
							"@type": "Place",
							name: "Karu, Nasarawa"
						},
						{
							"@type": "Place",
							name: "Abuja"
						}
					],
					availableService: STATIONS.map((s) => ({
						"@type": "MedicalTherapy",
						name: s.title,
						description: s.body
					}))
				},
				{
					"@context": "https://schema.org",
					"@type": "LocalBusiness",
					"@id": "https://www.dcoramed.com/hospitals#clinic",
					name: CLINIC.name,
					legalName: CLINIC.name,
					url: "https://www.dcoramed.com/hospitals",
					image: "https://www.dcoramed.com/og-image.jpg",
					logo: "https://www.dcoramed.com/og-image.jpg",
					description: DESC$2,
					telephone: CLINIC.phone,
					priceRange: "₦₦",
					currenciesAccepted: "NGN",
					paymentAccepted: "Cash, Card, Bank transfer, HMO",
					address: {
						"@type": "PostalAddress",
						streetAddress: CLINIC.street,
						addressLocality: CLINIC.area,
						addressRegion: CLINIC.region,
						addressCountry: CLINIC.country
					},
					openingHoursSpecification: [{
						"@type": "OpeningHoursSpecification",
						dayOfWeek: [
							"Monday",
							"Tuesday",
							"Wednesday",
							"Thursday",
							"Friday",
							"Saturday",
							"Sunday"
						],
						opens: "00:00",
						closes: "23:59"
					}],
					areaServed: [
						{
							"@type": "Place",
							name: "Mararaba"
						},
						{
							"@type": "Place",
							name: "Karu, Nasarawa"
						},
						{
							"@type": "Place",
							name: "Abuja"
						}
					],
					hasOfferCatalog: {
						"@type": "OfferCatalog",
						name: `${CLINIC.name} services`,
						itemListElement: STATIONS.map((s) => ({
							"@type": "Offer",
							itemOffered: {
								"@type": "Service",
								name: s.title,
								description: s.body
							},
							priceCurrency: "NGN",
							availability: "https://schema.org/InStock"
						}))
					},
					potentialAction: {
						"@type": "ReserveAction",
						name: "Book an appointment",
						target: {
							"@type": "EntryPoint",
							urlTemplate: "https://www.dcoramed.com/book-consult",
							actionPlatform: ["https://schema.org/DesktopWebPlatform", "https://schema.org/MobileWebPlatform"]
						},
						result: {
							"@type": "Reservation",
							name: "Clinic appointment"
						}
					}
				},
				{
					"@context": "https://schema.org",
					"@type": "BreadcrumbList",
					itemListElement: [{
						"@type": "ListItem",
						position: 1,
						name: "Home",
						item: "https://www.dcoramed.com/"
					}, {
						"@type": "ListItem",
						position: 2,
						name: "Hospitals",
						item: "https://www.dcoramed.com/hospitals"
					}]
				},
				{
					"@context": "https://schema.org",
					"@type": "FAQPage",
					mainEntity: FAQS$2.map((f) => ({
						"@type": "Question",
						name: f.q,
						acceptedAnswer: {
							"@type": "Answer",
							text: f.a
						}
					}))
				}
			])
		}]
	}),
	component: lazyRouteComponent($$splitComponentImporter$99, "component")
});
var $$splitComponentImporter$98 = () => import("./login-BJAQleZF.mjs");
var Route$115 = createFileRoute("/login")({ component: lazyRouteComponent($$splitComponentImporter$98, "component") });
var $$splitComponentImporter$97 = () => import("./patient-login-CIQh2A6N.mjs");
var Route$114 = createFileRoute("/patient-login")({ component: lazyRouteComponent($$splitComponentImporter$97, "component") });
var $$splitComponentImporter$96 = () => import("./privacy-BrjC9zxh.mjs");
var Route$113 = createFileRoute("/privacy")({
	head: () => ({
		meta: [
			{ title: "Privacy Policy — D-Coramed" },
			{
				name: "description",
				content: "How D-Coramed processes personal and health data under the Nigeria Data Protection Act 2023."
			},
			{
				property: "og:title",
				content: "Privacy Policy — D-Coramed"
			},
			{
				property: "og:description",
				content: "How D-Coramed processes personal and health data under the Nigeria Data Protection Act 2023."
			},
			{
				property: "og:type",
				content: "website"
			},
			{
				property: "og:url",
				content: "https://www.dcoramed.com/privacy"
			},
			{
				name: "twitter:card",
				content: "summary"
			},
			{
				name: "twitter:title",
				content: "Privacy Policy — D-Coramed"
			},
			{
				name: "twitter:description",
				content: "How D-Coramed processes personal and health data under the Nigeria Data Protection Act 2023."
			}
		],
		links: [{
			rel: "canonical",
			href: "https://www.dcoramed.com/privacy"
		}]
	}),
	component: lazyRouteComponent($$splitComponentImporter$96, "component")
});
var $$splitComponentImporter$95 = () => import("./privacy-and-terms-and-compliance-CQLfkQC6.mjs");
var Route$112 = createFileRoute("/privacy-and-terms-and-compliance")({
	head: () => ({
		meta: [
			{ title: "Privacy, Terms & Compliance — D-Coramed" },
			{
				name: "description",
				content: "D-Coramed privacy, terms and regulatory accreditation: CAC BNR:9473019 and NDPC/DCP/12884."
			},
			{
				property: "og:title",
				content: "Privacy, Terms & Compliance — D-Coramed"
			},
			{
				property: "og:description",
				content: "D-Coramed privacy, terms and regulatory accreditation: CAC BNR:9473019 and NDPC/DCP/12884."
			},
			{
				property: "og:type",
				content: "website"
			},
			{
				property: "og:url",
				content: "https://www.dcoramed.com/privacy-and-terms-and-compliance"
			},
			{
				name: "twitter:card",
				content: "summary"
			},
			{
				name: "twitter:title",
				content: "Privacy, Terms & Compliance — D-Coramed"
			},
			{
				name: "twitter:description",
				content: "D-Coramed privacy, terms and regulatory accreditation: CAC BNR:9473019 and NDPC/DCP/12884."
			}
		],
		links: [{
			rel: "canonical",
			href: "https://www.dcoramed.com/privacy-and-terms-and-compliance"
		}]
	}),
	component: lazyRouteComponent($$splitComponentImporter$95, "component")
});
var $$splitComponentImporter$94 = () => import("./profile-mvibwasi.mjs");
var Route$111 = createFileRoute("/profile")({
	head: () => ({ meta: [{ title: "My Profile — Update your photo · D-Coramed" }, {
		name: "description",
		content: "Patients, doctors, and administrators can upload and update their profile photo on D-Coramed."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$94, "component")
});
var $$splitComponentImporter$93 = () => import("./reset-password-AzCYwLQi.mjs");
var Route$110 = createFileRoute("/reset-password")({
	head: () => pageMeta("Set a New Password", "Update your D-Coramed account password using a recovery link."),
	component: lazyRouteComponent($$splitComponentImporter$93, "component")
});
var $$splitComponentImporter$92 = () => import("./services-CiI443NA.mjs");
var TITLE$2 = "Services — Telemedicine for Patients, Doctors & Pharmacies";
var DESC$1 = "Video consultations, e-prescriptions, medical records, medicine delivery, doctor earnings, pharmacy fulfilment and HMO integration on D-Coramed.";
var Route$109 = createFileRoute("/services")({
	head: () => ({
		meta: [
			{ title: TITLE$2 },
			{
				name: "description",
				content: DESC$1
			},
			{
				property: "og:title",
				content: TITLE$2
			},
			{
				property: "og:description",
				content: DESC$1
			},
			{
				property: "og:type",
				content: "website"
			},
			{
				property: "og:url",
				content: "https://www.dcoramed.com/services"
			},
			{
				property: "og:image",
				content: "https://www.dcoramed.com/og-image.jpg"
			},
			{
				property: "og:image:width",
				content: "1200"
			},
			{
				property: "og:image:height",
				content: "630"
			},
			{
				property: "og:image:alt",
				content: "D-Coramed — online doctors in Nigeria"
			},
			{
				name: "twitter:image",
				content: "https://www.dcoramed.com/og-image.jpg"
			},
			{
				property: "fb:pages",
				content: "100092007801454"
			},
			{
				property: "article:publisher",
				content: "https://www.facebook.com/profile.php?id=100092007801454"
			},
			{
				name: "twitter:card",
				content: "summary_large_image"
			},
			{
				name: "twitter:title",
				content: TITLE$2
			},
			{
				name: "twitter:description",
				content: DESC$1
			}
		],
		links: [{
			rel: "canonical",
			href: "https://www.dcoramed.com/services"
		}, {
			rel: "me",
			href: "https://www.facebook.com/profile.php?id=100092007801454"
		}]
	}),
	component: lazyRouteComponent($$splitComponentImporter$92, "component")
});
var DEFAULT_BASE_URL = "https://www.dcoramed.com";
var KNOWN_HOSTS = [
	"dcoramed.lovable.app",
	"www.dcoramed.com",
	"dcoramed.com"
];
var entries = [
	{
		path: "/",
		changefreq: "weekly",
		priority: "1.0"
	},
	{
		path: "/about",
		changefreq: "monthly",
		priority: "0.8"
	},
	{
		path: "/services",
		changefreq: "monthly",
		priority: "0.9"
	},
	{
		path: "/faq",
		changefreq: "monthly",
		priority: "0.8"
	},
	{
		path: "/contact",
		changefreq: "monthly",
		priority: "0.7"
	},
	{
		path: "/booking",
		changefreq: "weekly",
		priority: "0.9"
	},
	{
		path: "/hospitals",
		changefreq: "weekly",
		priority: "0.9"
	},
	{
		path: "/vicar-hospital",
		changefreq: "weekly",
		priority: "0.9"
	},
	{
		path: "/guides/online-consultation-prep",
		changefreq: "monthly",
		priority: "0.8"
	},
	{
		path: "/auth",
		changefreq: "yearly",
		priority: "0.5"
	},
	{
		path: "/privacy-and-terms-and-compliance",
		changefreq: "yearly",
		priority: "0.4"
	},
	{
		path: "/privacy",
		changefreq: "yearly",
		priority: "0.3"
	},
	{
		path: "/terms",
		changefreq: "yearly",
		priority: "0.3"
	}
];
var Route$108 = createFileRoute("/sitemap.xml")({ server: { handlers: { GET: async ({ request }) => {
	const host = new URL(request.url).host;
	const BASE_URL = KNOWN_HOSTS.includes(host) ? `https://${host}` : DEFAULT_BASE_URL;
	const xml = [
		`<?xml version="1.0" encoding="UTF-8"?>`,
		`<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
		...entries.map((e) => [
			`  <url>`,
			`    <loc>${BASE_URL}${e.path}</loc>`,
			e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
			e.priority ? `    <priority>${e.priority}</priority>` : null,
			`  </url>`
		].filter(Boolean).join("\n")),
		`</urlset>`
	].join("\n");
	return new Response(xml, { headers: {
		"Content-Type": "application/xml",
		"Cache-Control": "public, max-age=3600"
	} });
} } } });
var $$splitComponentImporter$91 = () => import("./terms-DLZ4QiR4.mjs");
var Route$107 = createFileRoute("/terms")({
	head: () => ({
		meta: [
			{ title: "Terms of Service — D-Coramed" },
			{
				name: "description",
				content: "D-Coramed marketplace terms. Clinical services are provided by MDCN-licensed independent practitioners."
			},
			{
				property: "og:title",
				content: "Terms of Service — D-Coramed"
			},
			{
				property: "og:description",
				content: "D-Coramed marketplace terms. Clinical services are provided by MDCN-licensed independent practitioners."
			},
			{
				property: "og:type",
				content: "website"
			},
			{
				property: "og:url",
				content: "https://www.dcoramed.com/terms"
			},
			{
				name: "twitter:card",
				content: "summary"
			},
			{
				name: "twitter:title",
				content: "Terms of Service — D-Coramed"
			},
			{
				name: "twitter:description",
				content: "D-Coramed marketplace terms. Clinical services are provided by MDCN-licensed independent practitioners."
			}
		],
		links: [{
			rel: "canonical",
			href: "https://www.dcoramed.com/terms"
		}]
	}),
	component: lazyRouteComponent($$splitComponentImporter$91, "component")
});
var $$splitComponentImporter$90 = () => import("./vicar-hospital-BclKvq8F.mjs");
var TITLE$1 = "Vicar Hospital Kabayi Mararaba — Clinic, Lab & Pharmacy";
var DESC = "Vicar Hospital, No 12 Vicare Street, Kabayi Mararaba, Nasarawa. General consultation, nursing, laboratory, pharmacy and billing. Open daily — call 0913 130 8414 or book online.";
var CANONICAL = "https://www.dcoramed.com/vicar-hospital";
var Route$106 = createFileRoute("/vicar-hospital")({
	head: () => ({
		meta: [
			{ title: TITLE$1 },
			{
				name: "description",
				content: DESC
			},
			{
				property: "og:title",
				content: TITLE$1
			},
			{
				property: "og:description",
				content: DESC
			},
			{
				property: "og:type",
				content: "website"
			},
			{
				name: "twitter:card",
				content: "summary_large_image"
			},
			{
				name: "twitter:title",
				content: TITLE$1
			},
			{
				name: "twitter:description",
				content: DESC
			}
		],
		links: [{
			rel: "canonical",
			href: CANONICAL
		}],
		scripts: [{
			type: "application/ld+json",
			children: JSON.stringify({
				"@context": "https://schema.org",
				"@type": ["MedicalClinic", "LocalBusiness"],
				name: CLINIC_CONTACT.name,
				url: CANONICAL,
				telephone: CLINIC_CONTACT.phone,
				email: CLINIC_CONTACT.email,
				address: {
					"@type": "PostalAddress",
					streetAddress: CLINIC_CONTACT.street,
					addressLocality: CLINIC_CONTACT.area,
					addressRegion: CLINIC_CONTACT.region,
					addressCountry: CLINIC_CONTACT.country
				},
				openingHoursSpecification: [
					{
						"@type": "OpeningHoursSpecification",
						dayOfWeek: [
							"Monday",
							"Tuesday",
							"Wednesday",
							"Thursday",
							"Friday"
						],
						opens: "08:00",
						closes: "20:00"
					},
					{
						"@type": "OpeningHoursSpecification",
						dayOfWeek: "Saturday",
						opens: "09:00",
						closes: "18:00"
					},
					{
						"@type": "OpeningHoursSpecification",
						dayOfWeek: "Sunday",
						opens: "10:00",
						closes: "16:00"
					}
				],
				medicalSpecialty: [
					"PrimaryCare",
					"Pathology",
					"Pharmacy"
				],
				availableService: SERVICES.map((s) => ({
					"@type": "MedicalProcedure",
					name: s.t,
					description: s.d
				})),
				potentialAction: {
					"@type": "ReserveAction",
					target: {
						"@type": "EntryPoint",
						urlTemplate: "https://www.dcoramed.com/auth"
					},
					name: "Book an appointment"
				}
			})
		}]
	}),
	component: lazyRouteComponent($$splitComponentImporter$90, "component")
});
var Route$105 = createFileRoute("/wallet")({
	head: () => pageMeta("Patient Wallet", "Your D-Coramed wallet balance and verified payment history."),
	beforeLoad: () => {
		throw redirect({
			to: "/my-wallet",
			replace: true
		});
	}
});
var $$splitComponentImporter$89 = () => import("./access-logs-CN3yMlSR.mjs");
var Route$104 = createFileRoute("/_authenticated/access-logs")({
	head: () => ({ meta: [
		{ title: "Who Accessed My Records — D-Coramed" },
		{
			name: "description",
			content: "An append-only NDPA 2023 log of every time your D-Coramed medical history was opened, by whom and when."
		},
		{
			property: "og:title",
			content: "Who Accessed My Records — D-Coramed"
		},
		{
			property: "og:description",
			content: "Transparent, append-only access history for your clinical records."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		},
		{
			name: "robots",
			content: "noindex"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$89, "component")
});
var $$splitComponentImporter$88 = () => import("./admin-COcGZeMR.mjs");
var Route$103 = createFileRoute("/_authenticated/admin")({
	head: () => ({ meta: [
		{ title: "Admin Console — D-Coramed" },
		{
			name: "description",
			content: "Provider vetting, payout activation, commission controls and payment audit log for D-Coramed."
		},
		{
			name: "robots",
			content: "noindex"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$88, "component")
});
var $$splitComponentImporter$87 = () => import("./admin-emails-COQOvG_b.mjs");
var Route$102 = createFileRoute("/_authenticated/admin-emails")({
	head: () => ({ meta: [
		{ title: "Email Templates — D-Coramed Admin" },
		{
			name: "description",
			content: "Preview and manually resend D-Coramed branded email templates."
		},
		{
			name: "robots",
			content: "noindex"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$87, "component")
});
var $$splitComponentImporter$86 = () => import("./admin-hospitals-Cyk8ZVR7.mjs");
var Route$101 = createFileRoute("/_authenticated/admin-hospitals")({
	head: () => ({ meta: [
		{ title: "Super Admin Master Control — D-Coramed" },
		{
			name: "description",
			content: "Manage every hospital and independent provider on D-Coramed: activate or suspend, server mode, system analytics and global broadcasts."
		},
		{
			property: "og:title",
			content: "Super Admin Master Control — D-Coramed"
		},
		{
			property: "og:description",
			content: "Platform-wide hospital and provider management and broadcasts."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$86, "component")
});
var $$splitComponentImporter$85 = () => import("./admin-onboarding-CUUoiSOz.mjs");
var Route$100 = createFileRoute("/_authenticated/admin-onboarding")({
	head: () => ({ meta: [
		{ title: "Onboarding Queue — D-Coramed Admin" },
		{
			name: "description",
			content: "Track every practitioner and facility account through document submission, chase outstanding paperwork and capture credentials on their behalf."
		},
		{
			name: "robots",
			content: "noindex"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$85, "component")
});
var $$splitComponentImporter$84 = () => import("./admin-payments-7cpY12AT.mjs");
var Route$99 = createFileRoute("/_authenticated/admin-payments")({
	head: () => ({ meta: [
		{ title: "Payment & Booking Integrity — D-Coramed Admin" },
		{
			name: "description",
			content: "Review every D-Coramed booking payment state change and lifecycle action with filters for suspicious activity."
		},
		{
			property: "og:title",
			content: "Payment & Booking Integrity — D-Coramed Admin"
		},
		{
			property: "og:description",
			content: "Audit booking payment state changes and lifecycle actions across the platform."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		},
		{
			name: "robots",
			content: "noindex, nofollow"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$84, "component")
});
var $$splitComponentImporter$83 = () => import("./admin-verification-Irr4Y1XX.mjs");
var Route$98 = createFileRoute("/_authenticated/admin-verification")({
	head: () => ({ meta: [
		{ title: "Provider Verification Queue — D-Coramed Admin" },
		{
			name: "description",
			content: "Review doctor and facility credentials, inspect uploaded documents, confirm Paystack subaccount provisioning and record an immutable verification audit trail."
		},
		{
			property: "og:title",
			content: "Provider Verification Queue — D-Coramed Admin"
		},
		{
			property: "og:description",
			content: "Credential review, document inspection and settlement provisioning audit for D-Coramed providers."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		},
		{
			name: "robots",
			content: "noindex"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$83, "component")
});
var $$splitComponentImporter$82 = () => import("./appointments-CgeNXKOe.mjs");
var Route$97 = createFileRoute("/_authenticated/appointments")({
	head: () => ({ meta: [{ title: "Appointments — D-Coramed" }, {
		name: "robots",
		content: "noindex"
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$82, "component")
});
var $$splitComponentImporter$81 = () => import("./audit-logs-DyQW7-z4.mjs");
var Route$96 = createFileRoute("/_authenticated/audit-logs")({
	head: () => ({ meta: [
		{ title: "Audit Trail — D-Coramed Admin" },
		{
			name: "description",
			content: "Append-only audit trail of medical history access, consultation note changes, provider verification decisions and payment state changes."
		},
		{
			property: "og:title",
			content: "Audit Trail — D-Coramed Admin"
		},
		{
			property: "og:description",
			content: "Filterable, append-only compliance audit trail for platform administrators."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		},
		{
			name: "robots",
			content: "noindex"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$81, "component")
});
var $$splitComponentImporter$80 = () => import("./auth-health-CoXrYnuE.mjs");
var Route$95 = createFileRoute("/_authenticated/auth-health")({
	head: () => ({ meta: [
		{ title: "Authentication Health — D-Coramed Admin" },
		{
			name: "description",
			content: "Live session state, JWT claims and MFA assurance for the signed-in D-Coramed administrator."
		},
		{
			property: "og:title",
			content: "Authentication Health — D-Coramed Admin"
		},
		{
			property: "og:description",
			content: "Verify session validity, token claims and two-factor status instantly."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		},
		{
			name: "robots",
			content: "noindex"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$80, "component")
});
/**
* Operator-facing recovery steps after a forced sign-out caused by a failed
* `sub` verification. Lets the administrator re-authenticate cleanly and, when
* the authenticator itself is the problem, drop enrolled TOTP factors so the
* admin sign-in re-enrols a fresh one.
*/
var $$splitComponentImporter$79 = () => import("./availability-CMl1RKZJ.mjs");
var Route$94 = createFileRoute("/_authenticated/availability")({
	head: () => ({ meta: [{ title: "My Availability — D-Coramed" }, {
		name: "robots",
		content: "noindex"
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$79, "component")
});
var $$splitComponentImporter$78 = () => import("./book-consult-CGOtYLqf.mjs");
var Route$93 = createFileRoute("/_authenticated/book-consult")({
	head: () => ({ meta: [
		{ title: "Request a Consultation — D-Coramed Patient Portal" },
		{
			name: "description",
			content: "Choose a verified D-Coramed doctor, pick an available time slot and request your consultation from inside your patient portal."
		},
		{
			property: "og:title",
			content: "Request a Consultation — D-Coramed Patient Portal"
		},
		{
			property: "og:description",
			content: "Choose a verified doctor and schedule your consult from your patient dashboard."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		},
		{
			name: "robots",
			content: "noindex"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$78, "component")
});
var $$splitComponentImporter$77 = () => import("./booking-inbox-B1S3g665.mjs");
var Route$92 = createFileRoute("/_authenticated/booking-inbox")({
	head: () => ({ meta: [
		{ title: "Booking Inbox — D-Coramed Provider Portal" },
		{
			name: "description",
			content: "Review, confirm or decline incoming D-Coramed consult requests and open a secure chat with the patient."
		},
		{
			property: "og:title",
			content: "Booking Inbox — D-Coramed Provider Portal"
		},
		{
			property: "og:description",
			content: "Review and respond to incoming consult requests in your provider portal."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		},
		{
			name: "robots",
			content: "noindex"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$77, "component")
});
var $$splitComponentImporter$76 = () => import("./credentials-DaIJ79A2.mjs");
var Route$91 = createFileRoute("/_authenticated/credentials")({
	head: () => ({ meta: [
		{ title: "My Credentials — Upload licence & photos · D-Coramed" },
		{
			name: "description",
			content: "Doctors and facilities upload MDCN, SMOH, CAC and NDPC credentials plus identity photos for D-Coramed admin verification."
		},
		{
			name: "robots",
			content: "noindex"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$76, "component")
});
/**
* Onboarding progress across the four stages a provider passes through, driven
* entirely by the dynamic credential checklist for their provider type.
*/
var $$splitComponentImporter$75 = () => import("./dashboard-D87fVenY.mjs");
var Route$90 = createFileRoute("/_authenticated/dashboard")({
	head: () => ({ meta: [{ title: "Your Clinical Dashboard — D-Coramed" }] }),
	component: lazyRouteComponent($$splitComponentImporter$75, "component")
});
var $$splitComponentImporter$74 = () => import("./disputes-DGrDXM6R.mjs");
var Route$89 = createFileRoute("/_authenticated/disputes")({
	head: () => ({ meta: [{ title: "Disputes & Complaints — D-Coramed" }, {
		name: "robots",
		content: "noindex"
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$74, "component")
});
var $$splitComponentImporter$73 = () => import("./download-records-x-q15Pko.mjs");
var Route$88 = createFileRoute("/_authenticated/download-records")({
	head: () => ({ meta: [{ title: "Download my records (PDF) — D-Coramed" }, {
		name: "robots",
		content: "noindex"
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$73, "component")
});
var $$splitComponentImporter$72 = () => import("./earnings-B_oWVPP0.mjs");
var Route$87 = createFileRoute("/_authenticated/earnings")({
	head: () => ({ meta: [{ title: "Earnings & Payouts — D-Coramed" }, {
		name: "robots",
		content: "noindex"
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$72, "component")
});
var $$splitComponentImporter$71 = () => import("./email-preferences-CIXX2nyd.mjs");
var Route$86 = createFileRoute("/_authenticated/email-preferences")({
	head: () => ({ meta: [
		{ title: "Email Preferences — D-Coramed" },
		{
			name: "description",
			content: "Choose which D-Coramed emails you receive and review your consent history."
		},
		{
			name: "robots",
			content: "noindex"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$71, "component")
});
var $$splitComponentImporter$70 = () => import("./go-live-CkcsOh8z.mjs");
var Route$85 = createFileRoute("/_authenticated/go-live")({
	head: () => ({ meta: [
		{ title: "Go-Live Readiness — D-Coramed" },
		{
			name: "description",
			content: "Webhook health, doctor payout verification and live payment smoke tests before D-Coramed goes live."
		},
		{
			name: "robots",
			content: "noindex"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$70, "component")
});
var $$splitComponentImporter$69 = () => import("./hmo-claims-B9e6hpDu.mjs");
var Route$84 = createFileRoute("/_authenticated/hmo-claims")({
	head: () => ({ meta: [{ title: "HMO Claims — D-Coramed" }] }),
	component: lazyRouteComponent($$splitComponentImporter$69, "component")
});
var $$splitComponentImporter$68 = () => import("./hmo-tariffs-C23zPOzY.mjs");
var Route$83 = createFileRoute("/_authenticated/hmo-tariffs")({
	head: () => pageMeta("Hospital Tariffs", "Manage hospital-approved NHIS and HMO service tariffs."),
	component: lazyRouteComponent($$splitComponentImporter$68, "component")
});
var $$splitComponentImporter$67 = () => import("./hospital-CLN0b62M.mjs");
var Route$82 = createFileRoute("/_authenticated/hospital")({
	head: () => ({ meta: [{ title: "Hospital Admin Hub — D-Coramed" }, {
		name: "description",
		content: "Hospital Admin and Payroll only"
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$67, "component")
});
var $$splitComponentImporter$66 = () => import("./hospital-accounts-nQdInxBe.mjs");
var Route$81 = createFileRoute("/_authenticated/hospital-accounts")({
	head: () => ({ meta: [
		{ title: "Hospital Accounts & Finance Desk - D-Coramed" },
		{
			name: "description",
			content: "Hospital accountant desk: income, collections, outstanding bills, cash versus online takings, pharmacy cost of goods, stock valuation and exportable ledgers."
		},
		{
			property: "og:title",
			content: "Hospital Accounts & Finance Desk - D-Coramed"
		},
		{
			property: "og:description",
			content: "Income, collections, outstanding bills and pharmacy stock accounting in one desk."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$66, "component")
});
var $$splitComponentImporter$65 = () => import("./hospital-admin-uwDqkegD.mjs");
var Route$80 = createFileRoute("/_authenticated/hospital-admin")({
	head: () => ({ meta: [{ title: "Hospital Administration - D-Coramed" }, {
		name: "description",
		content: "Hospital Admin + Broadcast + Server + AI"
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$65, "component")
});
var $$splitComponentImporter$64 = () => import("./hospital-admissions-B5VJja3n.mjs");
var Route$79 = createFileRoute("/_authenticated/hospital-admissions")({
	head: () => ({ meta: [
		{ title: "Admissions & Wards — D-Coramed" },
		{
			name: "description",
			content: "Inpatient dashboard: admitted and observation patients, ward occupancy, discharges and workflow statistics."
		},
		{
			property: "og:title",
			content: "Admissions & Wards — D-Coramed"
		},
		{
			property: "og:description",
			content: "Attend to admitted patients and track ward statistics."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$64, "component")
});
var $$splitComponentImporter$63 = () => import("./hospital-ambulance-V8XZVyCo.mjs");
var Route$78 = createFileRoute("/_authenticated/hospital-ambulance")({ component: lazyRouteComponent($$splitComponentImporter$63, "component") });
var $$splitComponentImporter$62 = () => import("./hospital-analytics-BoQtJtH_.mjs");
var Route$77 = createFileRoute("/_authenticated/hospital-analytics")({
	head: () => ({ meta: [{ title: "Reporting — D-Coramed" }] }),
	component: lazyRouteComponent($$splitComponentImporter$62, "component")
});
var $$splitComponentImporter$61 = () => import("./hospital-billing-BRhGTVwt.mjs");
var Route$76 = createFileRoute("/_authenticated/hospital-billing")({
	head: () => ({ meta: [
		{ title: "Billing - D-Coramed" },
		{
			name: "description",
			content: "Billing: patient search, service cart, NHIS / HMO copay, invoices, claims and vetting."
		},
		{
			property: "og:title",
			content: "Billing - D-Coramed"
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$61, "component")
});
var $$splitComponentImporter$60 = () => import("./hospital-billing-approved-C5-T_5yN.mjs");
var Route$75 = createFileRoute("/_authenticated/hospital-billing-approved")({ component: lazyRouteComponent($$splitComponentImporter$60, "component") });
var $$splitComponentImporter$59 = () => import("./hospital-billing-dashboard-uEI5YbAm.mjs");
var Route$74 = createFileRoute("/_authenticated/hospital-billing-dashboard")({
	beforeLoad: () => {
		throw redirect({ to: "/hospital-billing" });
	},
	component: lazyRouteComponent($$splitComponentImporter$59, "component")
});
var $$splitComponentImporter$58 = () => import("./hospital-biomedical-CubKk6Og.mjs");
var Route$73 = createFileRoute("/_authenticated/hospital-biomedical")({ component: lazyRouteComponent($$splitComponentImporter$58, "component") });
var $$splitComponentImporter$57 = () => import("./hospital-blood-bank-BsTeRRqJ.mjs");
var Route$72 = createFileRoute("/_authenticated/hospital-blood-bank")({ component: lazyRouteComponent($$splitComponentImporter$57, "component") });
var $$splitComponentImporter$56 = () => import("./hospital-branding-CPo1yZ3J.mjs");
var Route$71 = createFileRoute("/_authenticated/hospital-branding")({
	head: () => ({ meta: [
		{ title: "Hospital Branding — D-Coramed" },
		{
			name: "description",
			content: "Set your hospital name, address, phone, email, website and logo once, and every staff workstation shows your own branding."
		},
		{
			property: "og:title",
			content: "Hospital Branding — D-Coramed"
		},
		{
			property: "og:description",
			content: "Manage the name, contact details and logo shown across your hospital portals."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$56, "component")
});
var $$splitComponentImporter$55 = () => import("./hospital-care-CasU8oaf.mjs");
var Route$70 = createFileRoute("/_authenticated/hospital-care")({
	head: () => pageMeta("My Hospital Care", "Your hospital visits, vitals, treatment progress and bills."),
	component: lazyRouteComponent($$splitComponentImporter$55, "component")
});
var $$splitComponentImporter$54 = () => import("./hospital-cashier-DfV6Lgvm.mjs");
var Route$69 = createFileRoute("/_authenticated/hospital-cashier")({
	component: lazyRouteComponent($$splitComponentImporter$54, "component"),
	head: () => ({ meta: [
		{ title: "Hospital Cashier | D-Coramed" },
		{
			name: "description",
			content: "Hospital invoice collection and patient payment receipts."
		},
		{
			property: "og:title",
			content: "Hospital Cashier | D-Coramed"
		},
		{
			property: "og:description",
			content: "Hospital invoice collection and patient payment receipts."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] })
});
var AMBER = "#D97706";
function grad(from, to) {
	return {
		backgroundColor: from,
		backgroundImage: "linear-gradient(90deg," + from + "," + to + ")",
		WebkitBackgroundImage: "-webkit-linear-gradient(90deg," + from + "," + to + ")",
		color: "#FFFFFF",
		border: "0px solid " + from
	};
}
grad(AMBER, "#F59E0B");
var $$splitComponentImporter$53 = () => import("./hospital-cssd-CIJxE8JO.mjs");
var Route$68 = createFileRoute("/_authenticated/hospital-cssd")({
	head: () => ({ meta: [
		{ title: "CSSD Sterile Services — D-Coramed" },
		{
			name: "description",
			content: "Central Sterile Services Department: requests, sterilization cycles, sterile pack stock, issue, recalls and sets catalog."
		},
		{
			property: "og:title",
			content: "CSSD Sterile Services — D-Coramed"
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$53, "component")
});
var $$splitComponentImporter$52 = () => import("./hospital-diagnosis-records-HJ6T0Ewv.mjs");
var Route$67 = createFileRoute("/_authenticated/hospital-diagnosis-records")({ component: lazyRouteComponent($$splitComponentImporter$52, "component") });
/** Counts come from the department's existing hospital- and role-scoped worklists. */
function DepartmentDashboard({ title, metrics, loading = false, error, onRetry, tasks = [] }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "department-dashboard space-y-6",
		"aria-label": title,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-3 border-b border-border pb-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-semibold uppercase text-muted-foreground",
					children: "Department overview"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-1 text-2xl font-bold text-primary",
					children: title
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "rounded-md bg-primary/10 px-3 py-2 text-xs font-semibold text-primary",
					children: loading ? "Loading worklist…" : "Hospital worklist"
				})]
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				role: "alert",
				className: "flex flex-wrap items-center justify-between gap-3 rounded-md border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive",
				children: [error, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					size: "sm",
					onClick: onRetry,
					children: "Retry"
				})]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4",
				children: metrics.map((metric, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "ghost",
					disabled: loading || Boolean(error),
					onClick: metric.onOpen,
					className: `department-metric department-tone-${index % 4} group h-auto min-h-44 w-full flex-col items-stretch justify-between gap-4 whitespace-normal rounded-lg p-5 text-left`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "flex items-start justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(metric.icon, { className: "h-6 w-6" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, { className: "h-5 w-5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "block",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block text-3xl font-bold tabular-nums",
								children: loading || error ? "—" : metric.count.toLocaleString()
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "mt-2 block text-sm font-semibold",
								children: metric.label
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "mt-1 block text-xs font-normal opacity-90",
								children: metric.detail
							})
						]
					})]
				}, metric.label))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
					className: "flex items-center gap-2 text-base font-semibold",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClipboardList, { className: "h-5 w-5 text-primary" }), "Pending work"]
				}), loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "Loading requests…"
				}) : error ? null : tasks.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "divide-y divide-border border-y border-border",
					children: tasks.map((task) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "ghost",
						onClick: task.onOpen,
						className: "h-auto w-full justify-between gap-4 whitespace-normal rounded-none px-2 py-4 text-left",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block break-words font-semibold",
								children: task.title
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "mt-1 block break-words text-xs font-normal text-muted-foreground",
								children: task.detail
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, { className: "h-4 w-4 shrink-0 text-primary" })]
					}) }, task.id))
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "border-y border-border py-6 text-sm text-muted-foreground",
					children: "No pending requests in this worklist."
				})]
			})
		]
	});
}
var Route$66 = createFileRoute("/_authenticated/hospital-diagnostics")({
	head: () => ({ meta: [
		{ title: "Hospital Lab & Radiology Worklist — D-Coramed" },
		{
			name: "description",
			content: "Laboratory and radiology worklist: accept test requests, record sample collection and publish results back to the treating doctor for review."
		},
		{
			property: "og:title",
			content: "Hospital Lab & Radiology Worklist — D-Coramed"
		},
		{
			property: "og:description",
			content: "Accept requests, collect samples and publish results to the doctor."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: Diagnostics
});
var STATUS_LABEL = {
	ordered: "New request",
	accepted: "Accepted",
	sample_collected: "Sample collected",
	completed: "Result published"
};
function Diagnostics({ radiologyOnly = false }) {
	const ctx = useHospital();
	const { user } = useAuth();
	const hospitalId = ctx.hospital?.id ?? null;
	const [orders, setOrders] = (0, import_react.useState)([]);
	const [tab, setTab] = (0, import_react.useState)("dashboard");
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [loadError, setLoadError] = (0, import_react.useState)(null);
	const [patients, setPatients] = (0, import_react.useState)({});
	const [busy, setBusy] = (0, import_react.useState)(null);
	const [notes, setNotes] = (0, import_react.useState)({});
	const [editingNotes, setEditingNotes] = (0, import_react.useState)({});
	const [editingReview, setEditingReview] = (0, import_react.useState)({});
	const load = (0, import_react.useCallback)(async () => {
		if (!hospitalId) return;
		const { data, error } = await supabase.from("hospital_diagnostic_orders").select("id, encounter_id, order_kind, tests, status, clinical_notes, result_notes, doctor_review_note, created_at").eq("hospital_id", hospitalId).eq("release_status", "released").order("created_at", { ascending: false }).limit(200);
		setLoading(false);
		if (error) {
			setLoadError("Could not load diagnostic requests.");
			return;
		}
		setLoadError(null);
		const rows = data ?? [];
		setOrders(rows);
		const encounterIds = Array.from(new Set(rows.map((r) => r.encounter_id)));
		if (encounterIds.length === 0) {
			setPatients({});
			return;
		}
		const { data: encs } = await supabase.from("hospital_encounters").select("id, hospital_patient_id").eq("hospital_id", hospitalId).in("id", encounterIds);
		const patientIds = Array.from(new Set((encs ?? []).map((e) => e.hospital_patient_id)));
		const { data: pats } = await supabase.from("hospital_patients").select("id, full_name, mrn").eq("hospital_id", hospitalId).in("id", patientIds.length ? patientIds : ["00000000-0000-0000-0000-000000000000"]);
		const byPatient = new Map((pats ?? []).map((p) => [p.id, {
			name: p.full_name,
			mrn: p.mrn
		}]));
		const map = {};
		for (const e of encs ?? []) {
			const info = byPatient.get(e.hospital_patient_id);
			if (info) map[e.id] = info;
		}
		setPatients(map);
	}, [hospitalId]);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	(0, import_react.useEffect)(() => {
		if (!hospitalId) return;
		const channel = supabase.channel(`diagnostics-dashboard-${hospitalId}`).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "hospital_diagnostic_orders",
			filter: `hospital_id=eq.${hospitalId}`
		}, () => void load()).subscribe();
		return () => {
			supabase.removeChannel(channel);
		};
	}, [hospitalId, load]);
	async function update(id, patch, ok) {
		setBusy(id);
		if (!hospitalId) return;
		const { error } = await supabase.from("hospital_diagnostic_orders").update(patch).eq("id", id).eq("hospital_id", hospitalId);
		setBusy(null);
		if (error) {
			toast.error(error.message);
			return;
		}
		toast.success(ok);
		await load();
	}
	async function publish(order) {
		const text = (notes[order.id] ?? "").trim();
		if (!text) {
			toast.error("Enter the result before publishing");
			return;
		}
		await update(order.id, {
			status: "completed",
			result_notes: text,
			handled_by: user?.id ?? null,
			result_uploaded_at: (/* @__PURE__ */ new Date()).toISOString()
		}, "Result published to the doctor");
	}
	const seesLab = !radiologyOnly && ctx.jobRole !== "radiographer";
	const seesRad = ctx.jobRole !== "lab_scientist";
	const lab = (0, import_react.useMemo)(() => seesLab ? orders.filter((o) => o.order_kind !== "radiology" && o.status !== "completed") : [], [orders, seesLab]);
	const radiology = (0, import_react.useMemo)(() => seesRad ? orders.filter((o) => o.order_kind === "radiology" && o.status !== "completed") : [], [orders, seesRad]);
	const published = (0, import_react.useMemo)(() => orders.filter((o) => o.status === "completed" && (o.order_kind === "radiology" ? seesRad : seesLab)), [
		orders,
		seesLab,
		seesRad
	]);
	function renderOrder(o) {
		const patient = patients[o.encounter_id];
		const isRad = o.order_kind === "radiology";
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
			className: "pb-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
				className: "flex flex-wrap items-center gap-2 text-base",
				children: [
					isRad ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScanLine, { className: "h-4 w-4 text-primary" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FlaskConical, { className: "h-4 w-4 text-primary" }),
					isRad ? "Radiology" : "Laboratory",
					": ",
					o.tests.join(", "),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
						variant: "outline",
						children: STATUS_LABEL[o.status] ?? o.status
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted-foreground",
				children: [
					patient ? `${patient.name} · ${patient.mrn}` : "Patient record loading…",
					" ·",
					" ",
					new Date(o.created_at).toLocaleString()
				]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
			className: "space-y-3",
			children: [o.clinical_notes ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "rounded-md bg-muted/50 p-3 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-medium",
					children: "Clinical details: "
				}), o.clinical_notes]
			}) : null, o.status === "completed" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "rounded-md border p-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-medium",
						children: "Result: "
					}), o.result_notes]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "flex items-center gap-2 text-muted-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4" }), o.doctor_review_note ? `Doctor review: ${o.doctor_review_note}` : "Awaiting doctor review"]
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [o.status === "ordered" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					variant: "outline",
					disabled: busy === o.id,
					onClick: () => update(o.id, {
						status: "accepted",
						handled_by: user?.id ?? null
					}, "Request accepted"),
					children: "Accept request"
				}) : null, o.status === "accepted" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					variant: "outline",
					disabled: busy === o.id,
					onClick: () => update(o.id, {
						status: "sample_collected",
						sample_collected_at: (/* @__PURE__ */ new Date()).toISOString()
					}, isRad ? "Imaging done" : "Sample collected"),
					children: isRad ? "Mark imaging done" : "Mark sample collected"
				}) : null]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
					rows: 5,
					placeholder: isRad ? "Radiology report findings and impression" : "Laboratory result values and interpretation",
					value: notes[o.id] ?? "",
					onChange: (e) => setNotes({
						...notes,
						[o.id]: e.target.value
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResultEntry, {
						tests: o.tests,
						onGenerate: (report) => setNotes((prev) => ({
							...prev,
							[o.id]: prev[o.id] ? `${prev[o.id]}\n\n${report}` : report
						}))
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						disabled: busy === o.id,
						onClick: () => publish(o),
						children: "Publish result to doctor"
					})]
				})]
			})] })]
		})] }, o.id);
	}
	function renderList(list, empty) {
		if (list.length === 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
			className: "p-6 text-sm text-muted-foreground",
			children: empty
		}) });
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "space-y-4",
			children: list.map(renderOrder)
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HospitalPortalShell, {
		ctx,
		title: "Laboratory & radiology worklist",
		description: "Work through requested investigations by department and publish results straight back to the doctor for review.",
		allowed: radiologyOnly ? ["radiographer"] : ["lab_scientist", "radiographer"],
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tabs, {
			value: tab,
			onValueChange: setTab,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsList, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
						value: "dashboard",
						children: "Dashboard"
					}),
					seesLab ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
						value: "lab",
						children: [
							"Laboratory (",
							lab.length,
							")"
						]
					}) : null,
					seesRad ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
						value: "radiology",
						children: [
							"Radiology (",
							radiology.length,
							")"
						]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
						value: "published",
						children: [
							"Published (",
							published.length,
							")"
						]
					})
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
					value: "dashboard",
					className: "mt-5",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DepartmentDashboard, {
						title: seesLab ? "Laboratory dashboard" : "Radiology dashboard",
						loading,
						error: loadError,
						onRetry: () => void load(),
						metrics: [
							{
								label: "New requests",
								count: [...lab, ...radiology].filter((o) => o.status === "ordered").length,
								detail: "Released requests to accept",
								icon: seesLab ? FlaskConical : ScanLine,
								onOpen: () => setTab(seesLab ? "lab" : "radiology")
							},
							{
								label: "In progress",
								count: [...lab, ...radiology].filter((o) => o.status !== "ordered").length,
								detail: "Accepted investigations awaiting results",
								icon: Clock3,
								onOpen: () => setTab(seesLab ? "lab" : "radiology")
							},
							{
								label: "Published results",
								count: published.length,
								detail: "Results available for doctor review",
								icon: CircleCheck,
								onOpen: () => setTab("published")
							},
							{
								label: "Outstanding investigations",
								count: lab.length + radiology.length,
								detail: "Your department's pending work",
								icon: ClipboardCheck,
								onOpen: () => setTab(seesLab ? "lab" : "radiology")
							}
						],
						tasks: [...lab, ...radiology].slice(0, 6).map((o) => ({
							id: o.id,
							title: `${patients[o.encounter_id]?.name ?? "Patient"} · ${o.tests.join(", ")}`,
							detail: STATUS_LABEL[o.status] ?? o.status,
							onOpen: () => setTab(o.order_kind === "radiology" ? "radiology" : "lab")
						}))
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
					value: "lab",
					className: "mt-4",
					children: renderList(lab, "No outstanding laboratory requests.")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
					value: "radiology",
					className: "mt-4",
					children: renderList(radiology, "No outstanding radiology requests.")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
					value: "published",
					className: "mt-4",
					children: renderList(published, "No published results yet.")
				})
			]
		})
	});
}
var $$splitComponentImporter$51 = () => import("./hospital-doctor-CmWMw3cS.mjs");
var Route$65 = createFileRoute("/_authenticated/hospital-doctor")({ component: lazyRouteComponent($$splitComponentImporter$51, "component") });
var $$splitComponentImporter$50 = () => import("./hospital-doctor-dashboard-D6D43Grb.mjs");
var Route$64 = createFileRoute("/_authenticated/hospital-doctor-dashboard")({ component: lazyRouteComponent($$splitComponentImporter$50, "component") });
var $$splitComponentImporter$49 = () => import("./hospital-doctor-seen-today-DsdL9y_8.mjs");
var Route$63 = createFileRoute("/_authenticated/hospital-doctor-seen-today")({ component: lazyRouteComponent($$splitComponentImporter$49, "component") });
var $$splitComponentImporter$48 = () => import("./hospital-equipment-JCm_EuNt.mjs");
var Route$62 = createFileRoute("/_authenticated/hospital-equipment")({ component: lazyRouteComponent($$splitComponentImporter$48, "component") });
var $$splitComponentImporter$47 = () => import("./hospital-icu-DcFTg8Yn.mjs");
var Route$61 = createFileRoute("/_authenticated/hospital-icu")({
	head: () => ({ meta: [{ title: "Intensive Care Unit — D-Coramed" }, {
		name: "description",
		content: "ICU, HDU, PICU, NICU, CCU, Neuro, Burns and Isolation critical care: bed board, observation charts, ventilators, infusions, rounds, scores and outcomes."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$47, "component")
});
var $$splitComponentImporter$46 = () => import("./hospital-injections-CtLaveDx.mjs");
var Route$60 = createFileRoute("/_authenticated/hospital-injections")({
	head: () => ({ meta: [
		{ title: "Injection & IV Administration — D-Coramed" },
		{
			name: "description",
			content: "Nurse injection queue: pending IV, IM, subcutaneous and infusion doses, unpaid balances and administration history."
		},
		{
			property: "og:title",
			content: "Injection & IV Administration — D-Coramed"
		},
		{
			property: "og:description",
			content: "Give and log prescribed injections with a full audit trail."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$46, "component")
});
var $$splitComponentImporter$45 = () => import("./hospital-injections-completed-votZdjCG.mjs");
var Route$59 = createFileRoute("/_authenticated/hospital-injections-completed")({
	head: () => ({ meta: [
		{ title: "Completed Injections - D-Coramed" },
		{
			name: "description",
			content: "Completed injection and IV administrations: search by date, open a patient to see the full completed treatment."
		},
		{
			property: "og:title",
			content: "Completed Injections - D-Coramed"
		},
		{
			property: "og:description",
			content: "Completed injection and IV administrations with a full audit trail."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$45, "component")
});
var $$splitComponentImporter$44 = () => import("./hospital-it-Ctn2CUk4.mjs");
var Route$58 = createFileRoute("/_authenticated/hospital-it")({
	head: () => ({ meta: [{ title: "Hospital IT & System — D-Coramed" }] }),
	component: lazyRouteComponent($$splitComponentImporter$44, "component")
});
var $$splitComponentImporter$43 = () => import("./hospital-it-dashboard-DK6yAQjo.mjs");
var Route$57 = createFileRoute("/_authenticated/hospital-it-dashboard")({
	head: () => pageMeta("Hospital IT Dashboard", "Hospital staff, diagnostic orders, admissions and device monitoring."),
	component: lazyRouteComponent($$splitComponentImporter$43, "component")
});
var $$splitComponentImporter$42 = () => import("./hospital-kitchen-DH7awRJx.mjs");
var Route$56 = createFileRoute("/_authenticated/hospital-kitchen")({ component: lazyRouteComponent($$splitComponentImporter$42, "component") });
var $$splitComponentImporter$41 = () => import("./hospital-lab-BoVkKamv.mjs");
var Route$55 = createFileRoute("/_authenticated/hospital-lab")({
	staticData: { allowedRoles: [
		"lab_scientist",
		"lab_technician",
		"lab_tech",
		"lab_admin",
		"laboratory",
		"lab",
		"pathologist",
		"hospital_admin"
	] },
	head: () => ({ meta: [
		{ title: "Hospital Laboratory - D-Coramed" },
		{
			name: "description",
			content: "Hospital diagnostic worklist - paid and approved orders only."
		},
		{
			property: "og:title",
			content: "Hospital Laboratory - D-Coramed"
		},
		{
			property: "og:description",
			content: "Hospital diagnostic worklist - paid and approved orders only."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$41, "component")
});
var $$splitComponentImporter$40 = () => import("./hospital-laundry-BCs-R7T9.mjs");
var Route$54 = createFileRoute("/_authenticated/hospital-laundry")({ component: lazyRouteComponent($$splitComponentImporter$40, "component") });
var $$splitComponentImporter$39 = () => import("./hospital-modules-D6BVYyd8.mjs");
var Route$53 = createFileRoute("/_authenticated/hospital-modules")({
	head: () => pageMeta("Hospital Modules", "Hospital patient care, diagnostics, finance, supplies and operations."),
	component: lazyRouteComponent($$splitComponentImporter$39, "component")
});
var $$splitComponentImporter$38 = () => import("./hospital-nhis-desk-BfvX3WuI.mjs");
var Route$52 = createFileRoute("/_authenticated/hospital-nhis-desk")({
	validateSearch: (search) => {
		const t = typeof search.tab === "string" ? search.tab : "dashboard";
		return { tab: [
			"frontdesk",
			"vetting",
			"dashboard",
			"patients",
			"treatments",
			"history",
			"eligibility",
			"claims",
			"hmo",
			"copay",
			"reports",
			"captured",
			"register",
			"workflow",
			"preauth",
			"referrals",
			"tariff"
		].includes(t) ? t : "dashboard" };
	},
	component: lazyRouteComponent($$splitComponentImporter$38, "component")
});
var $$splitComponentImporter$37 = () => import("./hospital-nhis-vetting-ChRigvW2.mjs");
var Route$51 = createFileRoute("/_authenticated/hospital-nhis-vetting")({
	head: () => ({ meta: [
		{ title: "NHIS & HMO Pending Vetting — D-Coramed" },
		{
			name: "description",
			content: "Review hospital insurance requests awaiting NHIS and HMO approval."
		},
		{
			property: "og:title",
			content: "NHIS & HMO Pending Vetting — D-Coramed"
		},
		{
			property: "og:description",
			content: "Review hospital insurance requests awaiting NHIS and HMO approval."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$37, "component")
});
var $$splitComponentImporter$36 = () => import("./hospital-nurse-CdVOY15d.mjs");
var Route$50 = createFileRoute("/_authenticated/hospital-nurse")({
	head: () => pageMeta("Hospital Nurse Workstation", "Record hospital patient vitals and manage the triage queue."),
	component: lazyRouteComponent($$splitComponentImporter$36, "component")
});
var $$splitComponentImporter$35 = () => import("./hospital-nurse-dashboard-Bhqdqw3p.mjs");
var Route$49 = createFileRoute("/_authenticated/hospital-nurse-dashboard")({
	head: () => ({ meta: [
		{ title: "Nurse Dashboard" },
		{
			name: "description",
			content: "Nurse dashboard with triage queue, vitals entry, ward occupancy, medications and monitoring."
		},
		{
			property: "og:title",
			content: "Nurse Dashboard"
		},
		{
			property: "og:description",
			content: "Nurse dashboard with triage queue, vitals entry, ward occupancy, medications and monitoring."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$35, "component")
});
var $$splitComponentImporter$34 = () => import("./hospital-oxygen-D7hDp_mu.mjs");
var Route$48 = createFileRoute("/_authenticated/hospital-oxygen")({
	head: () => ({ meta: [
		{ title: "Oxygen Therapy & Cylinders — D-Coramed" },
		{
			name: "description",
			content: "Prescribe oxygen, run the nurse oxygen queue, track cylinders and refills, and bill oxygen to the cashier or NHIS desk."
		},
		{
			property: "og:title",
			content: "Oxygen Therapy & Cylinders — D-Coramed"
		},
		{
			property: "og:description",
			content: "End-to-end medical oxygen management for hospitals."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$34, "component")
});
var $$splitComponentImporter$33 = () => import("./hospital-payroll-C1XBSzdH.mjs");
var Route$47 = createFileRoute("/_authenticated/hospital-payroll")({
	head: () => ({ meta: [
		{ title: "Hospital Staff & Payroll — D-Coramed" },
		{
			name: "description",
			content: "Hospital personnel directory and payroll records."
		},
		{
			property: "og:title",
			content: "Hospital Staff & Payroll — D-Coramed"
		},
		{
			property: "og:description",
			content: "Hospital personnel directory and payroll records."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$33, "component")
});
var $$splitComponentImporter$32 = () => import("./hospital-pharmacy-DjIWC8Po.mjs");
var Route$46 = createFileRoute("/_authenticated/hospital-pharmacy")({
	validateSearch: (search) => {
		const t = typeof search.tab === "string" ? search.tab : "dashboard";
		return { tab: [
			"dashboard",
			"new",
			"pending",
			"paid",
			"history"
		].includes(t) ? t : "dashboard" };
	},
	head: () => ({ meta: [
		{ title: "Hospital Pharmacy - D-Coramed" },
		{
			name: "description",
			content: "Hospital pharmacy station: view doctor prescriptions per visit, dispense medication and send the patient to billing."
		},
		{
			property: "og:title",
			content: "Hospital Pharmacy - D-Coramed"
		},
		{
			property: "og:description",
			content: "Dispense prescriptions and close out the patient visit."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$32, "component")
});
var $$splitComponentImporter$31 = () => import("./hospital-pos-5HYL8sAs.mjs");
var Route$45 = createFileRoute("/_authenticated/hospital-pos")({ component: lazyRouteComponent($$splitComponentImporter$31, "component") });
var $$splitComponentImporter$30 = () => import("./hospital-radiology-DavMSGTx.mjs");
var Route$44 = createFileRoute("/_authenticated/hospital-radiology")({
	head: () => ({ meta: [
		{ title: "Radiology - D-Coramed" },
		{
			name: "description",
			content: "Hospital radiology worklist with structured scan reports, findings, impression and recommendation."
		},
		{
			property: "og:title",
			content: "Radiology - D-Coramed"
		},
		{
			property: "og:description",
			content: "Hospital radiology worklist with structured scan reports, findings, impression and recommendation."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$30, "component")
});
var $$splitComponentImporter$29 = () => import("./hospital-reception-BqxA4ysJ.mjs");
var Route$43 = createFileRoute("/_authenticated/hospital-reception")({
	head: () => pageMeta("Hospital Reception", "Register hospital patients and manage their visits using hospital patient numbers."),
	component: lazyRouteComponent($$splitComponentImporter$29, "component")
});
var $$splitComponentImporter$28 = () => import("./hospital-staff-chat-Dpa7efub.mjs");
var Route$42 = createFileRoute("/_authenticated/hospital-staff-chat")({
	head: () => ({ meta: [
		{ title: "Staff Chat — D-Coramed" },
		{
			name: "description",
			content: "Chat with hospital staff."
		},
		{
			property: "og:title",
			content: "Staff Chat — D-Coramed"
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$28, "component")
});
var $$splitComponentImporter$27 = () => import("./hospital-surgical-ot-CAsal-4i.mjs");
var Route$41 = createFileRoute("/_authenticated/hospital-surgical-ot")({
	head: () => ({ meta: [
		{ title: "Surgical OT WHO - D-Coramed" },
		{
			name: "description",
			content: "Surgical OT: bookings, theatre list, WHO safety checklist, operation notes and recovery."
		},
		{
			property: "og:title",
			content: "Surgical OT WHO - D-Coramed"
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$27, "component")
});
var $$splitComponentImporter$26 = () => import("./hospital-telemedicine-CoQRHZ9g.mjs");
var Route$40 = createFileRoute("/_authenticated/hospital-telemedicine")({ component: lazyRouteComponent($$splitComponentImporter$26, "component") });
var $$splitComponentImporter$25 = () => import("./hospital-wards-DVI0foGQ.mjs");
var Route$39 = createFileRoute("/_authenticated/hospital-wards")({
	head: () => ({ meta: [
		{ title: "Bed Management — Wards" },
		{
			name: "description",
			content: "Ward bed spaces set by the hospital administrator, with live occupied and available beds for admitting patients."
		},
		{
			property: "og:title",
			content: "Bed Management — Wards"
		},
		{
			property: "og:description",
			content: "See how many beds remain in each ward and where to admit a patient."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$25, "component")
});
var $$splitComponentImporter$24 = () => import("./hospital-wholesale-9QtwUYy7.mjs");
var Route$38 = createFileRoute("/_authenticated/hospital-wholesale")({ component: lazyRouteComponent($$splitComponentImporter$24, "component") });
var $$splitComponentImporter$23 = () => import("./inventory-Dcy-aR4S.mjs");
var Route$37 = createFileRoute("/_authenticated/inventory")({
	head: () => ({ meta: [{ title: "Inventory Management — D-Coramed" }, {
		name: "robots",
		content: "noindex"
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$23, "component")
});
var $$splitComponentImporter$22 = () => import("./lab-orders-C_XwLAaz.mjs");
var Route$36 = createFileRoute("/_authenticated/lab-orders")({
	head: () => ({ meta: [
		{ title: "Lab Orders — D-Coramed" },
		{
			name: "description",
			content: "Order diagnostic tests, track sample collection and receive secure lab reports on D-Coramed."
		},
		{
			property: "og:title",
			content: "Lab Orders — D-Coramed"
		},
		{
			property: "og:description",
			content: "Order diagnostic tests, track sample collection and receive secure lab reports."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$22, "component")
});
var $$splitComponentImporter$21 = () => import("./messages-CyTFfgtc.mjs");
var Route$35 = createFileRoute("/_authenticated/messages")({
	head: () => ({ meta: [{ title: "Messages — D-Coramed" }, {
		name: "robots",
		content: "noindex"
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$21, "component")
});
var $$splitComponentImporter$20 = () => import("./my-profile-Bj8_bxhb.mjs");
var Route$34 = createFileRoute("/_authenticated/my-profile")({
	head: () => ({ meta: [
		{ title: "My Profile — Profile photo" },
		{
			name: "description",
			content: "Update your staff profile photo shown on your hospital dashboard."
		},
		{
			property: "og:title",
			content: "My Profile — Profile photo"
		},
		{
			property: "og:description",
			content: "Upload or change your profile photo."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$20, "component")
});
var $$splitComponentImporter$19 = () => import("./my-wallet-BV-EBLrv.mjs");
var Route$33 = createFileRoute("/_authenticated/my-wallet")({
	head: () => pageMeta("My Wallet", "Patient wallet balance, credits, debits and payment history."),
	component: lazyRouteComponent($$splitComponentImporter$19, "component")
});
var $$splitComponentImporter$18 = () => import("./patients-B-yMlg2M.mjs");
var Route$32 = createFileRoute("/_authenticated/patients")({
	head: () => ({ meta: [{ title: "My Patients — D-Coramed" }, {
		name: "robots",
		content: "noindex"
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$18, "component")
});
var $$splitComponentImporter$17 = () => import("./payments-bson0OiC.mjs");
var Route$31 = createFileRoute("/_authenticated/payments")({
	head: () => ({ meta: [{ title: "Payments — D-Coramed" }] }),
	component: lazyRouteComponent($$splitComponentImporter$17, "component")
});
var $$splitComponentImporter$16 = () => import("./performance-B2r9fyMw.mjs");
var Route$30 = createFileRoute("/_authenticated/performance")({
	head: () => ({ meta: [{ title: "Performance & Ratings — D-Coramed" }, {
		name: "robots",
		content: "noindex"
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$16, "component")
});
var $$splitComponentImporter$15 = () => import("./pharmacy-CHQn8AkK.mjs");
var Route$29 = createFileRoute("/_authenticated/pharmacy")({
	head: () => ({ meta: [
		{ title: "Pharmacy Orders — D-Coramed" },
		{
			name: "description",
			content: "Route valid e-prescriptions to a pharmacy, accept or reject fulfilment, and track dispatch and delivery."
		},
		{
			property: "og:title",
			content: "Pharmacy Orders — D-Coramed"
		},
		{
			property: "og:description",
			content: "E-prescription routing, pharmacy acceptance and delivery tracking."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		},
		{
			name: "robots",
			content: "noindex"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$15, "component")
});
var $$splitComponentImporter$14 = () => import("./prescriptions-DfauFzik.mjs");
var Route$28 = createFileRoute("/_authenticated/prescriptions")({
	head: () => ({ meta: [{ title: "Prescriptions — D-Coramed" }] }),
	component: lazyRouteComponent($$splitComponentImporter$14, "component")
});
var $$splitComponentImporter$13 = () => import("./provider-onboarding-Blvwvkjc.mjs");
var Route$27 = createFileRoute("/_authenticated/provider-onboarding")({
	head: () => ({ meta: [
		{ title: "Provider Onboarding — D-Coramed" },
		{
			name: "description",
			content: "Complete your D-Coramed practitioner or facility onboarding: bank verification, credential uploads and admin verification request."
		},
		{
			name: "robots",
			content: "noindex"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$13, "component")
});
var $$splitComponentImporter$12 = () => import("./records-BMYApjaQ.mjs");
var Route$26 = createFileRoute("/_authenticated/records")({
	head: () => ({ meta: [{ title: "My Health Records — D-Coramed" }, {
		name: "robots",
		content: "noindex"
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$12, "component")
});
var $$splitComponentImporter$11 = () => import("./system-status-CK0KyDr1.mjs");
var Route$25 = createFileRoute("/_authenticated/system-status")({
	head: () => ({ meta: [
		{ title: "Backend Function Status — D-Coramed Admin" },
		{
			name: "description",
			content: "Live status of every deployed D-Coramed backend function with last run time, result and error details."
		},
		{
			property: "og:title",
			content: "Backend Function Status — D-Coramed Admin"
		},
		{
			property: "og:description",
			content: "Operational status board for D-Coramed backend functions."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		},
		{
			name: "robots",
			content: "noindex"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$11, "component")
});
var $$splitComponentImporter$10 = () => import("./wallet-reports-DyVIm-Xr.mjs");
var Route$24 = createFileRoute("/_authenticated/wallet-reports")({
	head: () => pageMeta("Wallet Funding Summary", "View D-Coramed wallet funding totals and daily deposits."),
	component: lazyRouteComponent($$splitComponentImporter$10, "component")
});
var $$splitComponentImporter$9 = () => import("./workflow-guide-Veb-ugmY.mjs");
var Route$23 = createFileRoute("/_authenticated/workflow-guide")({
	head: () => ({ meta: [
		{ title: "Your Role Guide — D-Coramed" },
		{
			name: "description",
			content: "Your role-specific D-Coramed care and hospital workflow guide."
		},
		{
			property: "og:title",
			content: "Your Role Guide — D-Coramed"
		},
		{
			property: "og:description",
			content: "Role-specific care and hospital workflows."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		},
		{
			name: "robots",
			content: "noindex"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$9, "component")
});
var $$splitComponentImporter$8 = () => import("./guides.online-consultation-prep-DHIsyCVJ.mjs");
var TITLE = "Preparing for an Online Consultation | D-Coramed";
var DESCRIPTION = "A patient guide to getting ready for your D-Coramed video consultation: what to prepare, how to test your connection, and what happens afterwards.";
var URL$1 = "https://www.dcoramed.com/guides/online-consultation-prep";
var Route$22 = createFileRoute("/guides/online-consultation-prep")({
	head: () => ({
		meta: [
			{ title: TITLE },
			{
				name: "description",
				content: DESCRIPTION
			},
			{
				property: "og:title",
				content: "Preparing for an Online Consultation"
			},
			{
				property: "og:description",
				content: DESCRIPTION
			},
			{
				property: "og:type",
				content: "article"
			},
			{
				property: "og:url",
				content: URL$1
			},
			{
				name: "twitter:card",
				content: "summary_large_image"
			},
			{
				name: "twitter:title",
				content: "Preparing for an Online Consultation"
			},
			{
				name: "twitter:description",
				content: DESCRIPTION
			}
		],
		links: [{
			rel: "canonical",
			href: URL$1
		}],
		scripts: [{
			type: "application/ld+json",
			children: JSON.stringify({
				"@context": "https://schema.org",
				"@type": "HowTo",
				name: "How to prepare for an online consultation on D-Coramed",
				description: DESCRIPTION,
				totalTime: "PT15M",
				step: STEPS.map((s, i) => ({
					"@type": "HowToStep",
					position: i + 1,
					name: s.title,
					text: s.body
				}))
			})
		}, {
			type: "application/ld+json",
			children: JSON.stringify({
				"@context": "https://schema.org",
				"@type": "FAQPage",
				mainEntity: FAQS$1.map((f) => ({
					"@type": "Question",
					name: f.q,
					acceptedAnswer: {
						"@type": "Answer",
						text: f.a
					}
				}))
			})
		}]
	}),
	component: lazyRouteComponent($$splitComponentImporter$8, "component")
});
var $$splitComponentImporter$7 = () => import("./hospital-admin.wallet-D7BeRvhO.mjs");
var Route$21 = createFileRoute("/hospital-admin/wallet")({
	head: () => pageMeta("Hospital Wallet Administration", "Read-only D-Coramed hospital wallet balances and transaction overview."),
	component: lazyRouteComponent($$splitComponentImporter$7, "component")
});
var Route$20 = createFileRoute("/hospital_patient_portal/wallet")({
	head: () => pageMeta("Hospital Patient Wallet", "Secure D-Coramed wallet funding and payment history."),
	beforeLoad: () => {
		throw redirect({
			to: "/my-wallet",
			statusCode: 301
		});
	}
});
var $$splitComponentImporter$6 = () => import("./staff.chat-DJAOIbPd.mjs");
var Route$19 = createFileRoute("/staff/chat")({
	head: () => pageMeta("Hospital Staff Messages", "D-Coramed hospital staff conversations."),
	component: lazyRouteComponent($$splitComponentImporter$6, "component")
});
var $$splitComponentImporter$5 = () => import("./admin.wallets-Ba2v8oPj.mjs");
var Route$18 = createFileRoute("/_authenticated/admin/wallets")({
	head: () => pageMeta("Patient Wallets", "Read-only patient wallet balances and transaction ledger."),
	component: lazyRouteComponent($$splitComponentImporter$5, "component")
});
var Route$17 = createFileRoute("/_authenticated/hospital-billing/pending")({
	head: () => pageMeta("Pending Hospital Bills", "Review pending D-Coramed hospital billing requests."),
	beforeLoad: async () => {
		throw redirect({
			to: "/hospital-billing",
			search: { tab: "cashier" }
		});
	}
});
var Route$16 = createFileRoute("/_authenticated/hospital-billing/rejected")({
	head: () => pageMeta("Rejected Hospital Claims", "Review rejected D-Coramed hospital claims."),
	beforeLoad: async () => {
		throw redirect({
			to: "/hospital-billing",
			search: { tab: "rejected" }
		});
	}
});
var $$splitComponentImporter$4 = () => import("./pharmacy.completed-B-7iGqmz.mjs");
var Route$15 = createFileRoute("/_authenticated/pharmacy/completed")({
	head: () => ({ meta: [{ title: "Completed Orders — D-Coramed" }, {
		name: "robots",
		content: "noindex"
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$4, "component")
});
var $$splitComponentImporter$3 = () => import("./pharmacy.new-Dy60rKka.mjs");
var Route$14 = createFileRoute("/_authenticated/pharmacy/new")({
	head: () => ({ meta: [{ title: "New Prescriptions — D-Coramed" }, {
		name: "robots",
		content: "noindex"
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$3, "component")
});
var $$splitComponentImporter$2 = () => import("./pharmacy.pending-C5FaUgjt.mjs");
var Route$13 = createFileRoute("/_authenticated/pharmacy/pending")({
	head: () => ({ meta: [{ title: "Pending Orders — D-Coramed" }, {
		name: "robots",
		content: "noindex"
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$2, "component")
});
var $$splitComponentImporter$1 = () => import("./reports.wallets-vjdDjWs2.mjs");
var Route$12 = createFileRoute("/_authenticated/reports/wallets")({
	head: () => pageMeta("Wallet Settlement Reports", "View D-Coramed wallet funding and daily settlement reports."),
	component: lazyRouteComponent($$splitComponentImporter$1, "component")
});
var $$splitComponentImporter = () => import("./api-integrations-CgfrYn0m.mjs");
var Route$11 = createFileRoute("/_authenticated/super-admin/api-integrations")({ component: lazyRouteComponent($$splitComponentImporter, "component") });
var CORS = {
	"Access-Control-Allow-Origin": "*",
	"Access-Control-Allow-Methods": "POST, OPTIONS",
	"Access-Control-Allow-Headers": "content-type, application/csp-report, application/reports+json"
};
/** Hard cap on the report body we will parse. Anything larger is dropped. */
var MAX_BODY_BYTES = 16e3;
/** Per-source burst ceiling, best-effort within a single worker instance. */
var RATE_LIMIT = {
	windowMs: 6e4,
	max: 30
};
var hits = /* @__PURE__ */ new Map();
function rateLimited(key) {
	const now = Date.now();
	const entry = hits.get(key);
	if (!entry || now > entry.resetAt) {
		hits.set(key, {
			count: 1,
			resetAt: now + RATE_LIMIT.windowMs
		});
		if (hits.size > 5e3) {
			for (const [k, v] of hits) if (now > v.resetAt) hits.delete(k);
		}
		return false;
	}
	entry.count += 1;
	return entry.count > RATE_LIMIT.max;
}
var str = (v, max) => v == null ? "" : String(v).slice(0, max);
/** Normalises both the legacy `csp-report` body and the Reporting API array. */
function normalise(parsed) {
	if (Array.isArray(parsed)) return parsed.filter((r) => r && typeof r === "object").map((r) => r.type === "csp-violation" || r.body ? r.body ?? r : r);
	if (parsed && typeof parsed === "object") {
		const o = parsed;
		return [o["csp-report"] ?? o.body ?? o];
	}
	return [];
}
/**
* Content-Security-Policy violation sink. Browsers POST here automatically via
* the `report-uri` / `report-to` directive, so the endpoint is unauthenticated
* by design and treats every field as hostile: the body is size-capped, the
* source is rate limited, nothing is echoed back, and repeats of the same
* violation fold into one alert with an occurrence counter.
*/
var Route$10 = createFileRoute("/api/public/csp-report")({ server: { handlers: {
	OPTIONS: async () => new Response(null, {
		status: 204,
		headers: CORS
	}),
	POST: async ({ request }) => {
		const done = new Response(null, {
			status: 204,
			headers: CORS
		});
		try {
			const ip = request.headers.get("cf-connecting-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
			if (rateLimited(ip)) return done;
			if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) return done;
			const raw = await request.text();
			if (raw.length > MAX_BODY_BYTES) return done;
			let parsed;
			try {
				parsed = JSON.parse(raw);
			} catch {
				return done;
			}
			const reports = normalise(parsed).slice(0, 5);
			if (!reports.length) return done;
			const { logAdminAlert, alertFingerprint } = await import("./admin-alerts.server-BfOtDVKW.mjs");
			const userAgent = str(request.headers.get("user-agent"), 200);
			const referer = str(request.headers.get("referer"), 300);
			for (const r of reports) {
				const directive = str(r["violated-directive"] ?? r["effective-directive"] ?? r.effectiveDirective, 120) || "unknown";
				const blocked = str(r["blocked-uri"] ?? r.blockedURL, 300) || "inline";
				const documentUri = str(r["document-uri"] ?? r.documentURL, 300);
				const disposition = str(r.disposition, 40) || "enforce";
				let blockedOrigin = blocked;
				try {
					blockedOrigin = new URL(blocked).origin;
				} catch {}
				let documentPath = documentUri;
				try {
					documentPath = new URL(documentUri).pathname;
				} catch {}
				const fingerprint = await alertFingerprint("csp", directive, blockedOrigin, documentPath, disposition);
				const isExtension = /^(chrome|moz|safari|chrome-extension|moz-extension|webkit)-?/iu.test(blocked);
				const isReportOnly = disposition === "report" || disposition === "reporting";
				await logAdminAlert({
					kind: "csp_violation",
					severity: isExtension || isReportOnly ? "info" : "warning",
					title: `CSP ${isReportOnly ? "report-only " : ""}violation: ${directive}`,
					message: `Blocked ${blocked} on ${documentPath || "unknown page"}`,
					fingerprint,
					context: {
						directive,
						effective_directive: str(r["effective-directive"] ?? r.effectiveDirective, 120),
						blocked_uri: blocked,
						blocked_origin: blockedOrigin,
						document_uri: documentUri,
						document_path: documentPath,
						referrer: str(r.referrer, 300) || referer,
						source_file: str(r["source-file"] ?? r.sourceFile, 300),
						line_number: Number(r["line-number"] ?? r.lineNumber ?? 0) || null,
						column_number: Number(r["column-number"] ?? r.columnNumber ?? 0) || null,
						script_sample: str(r["script-sample"] ?? r.sample, 200),
						status_code: Number(r["status-code"] ?? r.statusCode ?? 0) || null,
						original_policy: str(r["original-policy"] ?? r.originalPolicy, 600),
						disposition,
						user_agent: userAgent,
						report_ip: ip,
						reported_at: (/* @__PURE__ */ new Date()).toISOString()
					}
				});
			}
		} catch {}
		return done;
	}
} } });
/**
* Pure, transport-free Paystack webhook processing.
*
* Kept separate from the route handler so idempotency can be unit-tested
* against a fake Supabase client without spinning up HTTP or the database.
*/
var REFUND_EVENTS = {
	"refund.processed": "refunded",
	"refund.failed": "refund_failed"
};
var TRANSFER_EVENTS = /* @__PURE__ */ new Set([
	"transfer.success",
	"transfer.failed",
	"transfer.reversed"
]);
/**
* Stable dedupe key for a Paystack delivery.
*
* Paystack retries the SAME event (same `id`) when our endpoint does not ack
* quickly. The key prefers the immutable event id and only falls back to
* `event:reference` when Paystack omits one — that pair is still stable
* across retries of the same charge outcome.
*/
function webhookEventId(event) {
	return String(event.id ?? event.data?.id ?? `${event.event}:${event.data?.reference}`);
}
async function processPaystackEvent(db, event, now = Date.now()) {
	const eventId = webhookEventId(event);
	if (event.data?.reference?.startsWith("DCAI-")) {
		if (event.event !== "charge.success") return {
			kind: "ignored",
			eventType: event.event
		};
		try {
			const { settleAiPayment } = await import("./hospital-ai-payment.server-CeX0Yl4H.mjs");
			await settleAiPayment(db, event.data);
			return {
				kind: "processed",
				eventType: event.event,
				newStatus: "successful",
				bookingId: null
			};
		} catch (error) {
			return {
				kind: "db_error",
				error
			};
		}
	}
	const { error: dupErr } = await db.from("webhook_events").insert({
		provider: "paystack",
		event_id: eventId,
		reference: event.data?.reference ?? null,
		event_type: event.event,
		raw: event
	});
	if (dupErr) {
		if (dupErr.code === "23505") return { kind: "duplicate" };
		return {
			kind: "db_error",
			error: dupErr
		};
	}
	if (event.event !== "charge.success" && event.event !== "charge.failed") {
		const refundStatus = REFUND_EVENTS[event.event];
		if (refundStatus) {
			const chargeRef = event.data.transaction_reference ?? event.data.reference;
			const { data: booking } = await db.from("bookings").select("id, payment_status").eq("paystack_reference", chargeRef).maybeSingle();
			await db.from("payments").update({ status: refundStatus }).eq("paystack_reference", chargeRef);
			await db.from("bookings").update({ payment_status: refundStatus }).eq("paystack_reference", chargeRef);
			await db.from("payment_audit_log").insert({
				booking_id: booking?.id ?? null,
				paystack_reference: chargeRef,
				event_type: event.event,
				previous_status: booking?.payment_status ?? null,
				new_status: refundStatus,
				amount_kobo: event.data.amount ?? null,
				actor: "paystack_webhook",
				metadata: { reason: event.data.reason ?? null }
			});
			return {
				kind: "refund",
				eventType: event.event,
				newStatus: refundStatus
			};
		}
		if (TRANSFER_EVENTS.has(event.event)) {
			await db.from("payment_audit_log").insert({
				booking_id: null,
				paystack_reference: event.data.reference,
				event_type: event.event,
				previous_status: null,
				new_status: event.data.status ?? event.event.split(".")[1] ?? null,
				amount_kobo: event.data.amount ?? null,
				actor: "paystack_webhook",
				metadata: {
					transfer_code: event.data.transfer_code ?? null,
					reason: event.data.reason ?? null
				}
			});
			return {
				kind: "transfer",
				eventType: event.event,
				status: event.data.status ?? "unknown"
			};
		}
		return {
			kind: "ignored",
			eventType: event.event
		};
	}
	const success = event.event === "charge.success";
	const newStatus = success ? "successful" : "failed";
	const reference = event.data.reference;
	const paidAt = event.data.paid_at ? Date.parse(event.data.paid_at) : NaN;
	if (!Number.isNaN(paidAt) && now - paidAt > 864e5) return {
		kind: "stale",
		reason: "event_too_old"
	};
	if (reference.startsWith("DCH-")) {
		if (success) {
			const { data: inv } = await db.from("hospital_invoices").select("id, encounter_id, total_kobo, status, invoice_number, payer_email, hospital_id").eq("paystack_reference", reference).maybeSingle();
			if (inv && inv.status !== "paid") {
				if (!validHospitalPayment(event.data, reference, inv.id, inv.total_kobo)) return {
					kind: "stale",
					reason: "hospital_payment_mismatch"
				};
				const amountKobo = inv.total_kobo;
				if (!db.rpc) return {
					kind: "db_error",
					error: "Invoice settlement unavailable"
				};
				const settled = await db.rpc("hms_settle_verified_invoice", {
					_invoice_id: inv.id,
					_reference: reference,
					_amount_kobo: amountKobo,
					_method: event.data.channel ?? "online"
				});
				if (settled.error) return {
					kind: "db_error",
					error: settled.error
				};
				if (inv.payer_email) try {
					const [{ sendServerEmail }, { data: hospital }] = await Promise.all([import("./enqueue.server-DicCrAr_.mjs"), db.from("hospitals").select("name").eq("id", inv.hospital_id).maybeSingle()]);
					const { data: items } = await db.from("hospital_invoice_items").select("description, quantity, unit_price_kobo").eq("invoice_id", inv.id);
					const naira = (kobo) => `₦${(kobo / 100).toLocaleString("en-NG")}`;
					await sendServerEmail({
						templateName: "hospital-bill-receipt",
						recipientEmail: inv.payer_email,
						idempotencyKey: `hospital-receipt:${inv.id}`,
						category: "booking_updates",
						templateData: {
							hospitalName: hospital?.name ?? "your hospital",
							invoiceNumber: inv.invoice_number ?? void 0,
							amount: naira(amountKobo),
							paidAt: new Date(event.data.paid_at ?? now).toLocaleString("en-NG", {
								dateStyle: "medium",
								timeStyle: "short"
							}),
							items: (items ?? []).map((it) => ({
								description: it.description,
								quantity: it.quantity,
								amount: naira((it.unit_price_kobo ?? 0) * (it.quantity ?? 1))
							}))
						}
					});
				} catch (e) {
					console.error("hospital receipt email failed", e);
				}
			}
		}
		await db.from("payment_audit_log").insert({
			booking_id: null,
			paystack_reference: reference,
			event_type: event.event,
			previous_status: null,
			new_status: newStatus,
			amount_kobo: event.data.amount ?? null,
			actor: "paystack_webhook",
			metadata: { scope: "hospital_invoice" }
		});
		return {
			kind: "processed",
			eventType: event.event,
			newStatus,
			bookingId: null
		};
	}
	const { data: prev } = await db.from("bookings").select("id, payment_status, platform_commission_kobo, provider_share_kobo").eq("paystack_reference", reference).maybeSingle();
	if (prev?.payment_status === "successful" && !success) return {
		kind: "stale",
		reason: "would_downgrade_successful_payment"
	};
	await db.from("payments").update({
		status: newStatus,
		...success ? {
			channel: event.data.channel,
			paid_at: event.data.paid_at
		} : {},
		...success ? {
			platform_amount_ngn: Number(prev?.platform_commission_kobo ?? 0) / 100,
			provider_amount_ngn: Number(prev?.provider_share_kobo ?? 0) / 100
		} : {},
		raw_event: event.data
	}).eq("paystack_reference", reference);
	await db.from("payment_attempts").update({
		status: newStatus,
		failure_reason: success ? null : event.data.reason ?? "Paystack reported a failed charge"
	}).eq("reference", reference);
	await db.from("bookings").update({
		payment_status: newStatus,
		...success ? { status: "scheduled" } : {}
	}).eq("paystack_reference", reference);
	await db.from("payment_audit_log").insert({
		booking_id: prev?.id ?? null,
		paystack_reference: reference,
		event_type: event.event,
		previous_status: prev?.payment_status ?? null,
		new_status: newStatus,
		amount_kobo: event.data.amount ?? null,
		actor: "paystack_webhook",
		metadata: success ? {
			channel: event.data.channel,
			paid_at: event.data.paid_at
		} : {}
	});
	return {
		kind: "processed",
		eventType: event.event,
		newStatus,
		bookingId: prev?.id ?? null
	};
}
var Route$9 = createFileRoute("/api/public/paystack-webhook")({ server: { handlers: { POST: async ({ request }) => {
	const secret = getPaystackSecret();
	if (!secret) return new Response("Not configured", { status: 503 });
	const raw = await request.text();
	const signature = request.headers.get("x-paystack-signature") ?? "";
	const expected = createHmac("sha512", secret).update(raw).digest("hex");
	const sig = Buffer.from(signature);
	const exp = Buffer.from(expected);
	if (sig.length !== exp.length || !timingSafeEqual(sig, exp)) {
		const { logAdminAlert } = await import("./admin-alerts.server-BfOtDVKW.mjs");
		await logAdminAlert({
			kind: "paystack_webhook",
			severity: "critical",
			title: "Paystack webhook signature verification failed",
			message: "A request to the Paystack webhook endpoint had an invalid or missing signature and was rejected.",
			fingerprint: "webhook-signature-invalid",
			context: {
				has_signature: signature.length > 0,
				body_bytes: raw.length
			}
		});
		return new Response("Invalid signature", { status: 401 });
	}
	const event = JSON.parse(raw);
	const { supabaseAdmin } = await import("./client.server-CTRUXJy1.mjs");
	const outcome = await processPaystackEvent(supabaseAdmin, event);
	if (outcome.kind === "duplicate" || outcome.kind === "stale") {
		const { logAdminAlert } = await import("./admin-alerts.server-BfOtDVKW.mjs");
		await logAdminAlert({
			kind: "paystack_webhook",
			severity: outcome.kind === "stale" ? "critical" : "info",
			title: outcome.kind === "stale" ? "Paystack event rejected as a replay" : "Paystack event re-delivered (duplicate ignored)",
			message: outcome.kind === "stale" ? outcome.reason : `Duplicate delivery of ${event.event}.`,
			fingerprint: `webhook-${outcome.kind}-${event.event}`,
			context: {
				event_type: event.event,
				reference: event.data?.reference ?? null
			}
		});
		return new Response(outcome.kind === "duplicate" ? "duplicate" : `ignored:${outcome.reason}`, { status: 200 });
	}
	if (outcome.kind === "db_error") {
		console.error("webhook_events insert failed", outcome.error);
		const { logAdminAlert } = await import("./admin-alerts.server-BfOtDVKW.mjs");
		await logAdminAlert({
			kind: "paystack_webhook",
			severity: "critical",
			title: "Paystack webhook processing failed",
			message: String(outcome.error?.message ?? outcome.error).slice(0, 400),
			fingerprint: "webhook-db-error",
			context: {
				event_type: event.event,
				reference: event.data?.reference ?? null
			}
		});
		return new Response("db error", { status: 500 });
	}
	if (outcome.kind === "processed" && outcome.newStatus === "successful" && outcome.bookingId) try {
		const { dispatchBookingEmails } = await import("./booking-emails.server-KvxhYKLe.mjs");
		await dispatchBookingEmails(outcome.bookingId);
	} catch (e) {
		console.error("booking confirmation emails failed", e);
	}
	return new Response("ok");
} } } });
var Route$8 = createFileRoute("/hospital/patient/portal")({
	head: () => pageMeta("Hospital Patient Record", "View your D-Coramed hospital encounters, prescriptions, vitals and invoices."),
	beforeLoad: () => {
		throw redirect({
			to: "/hospital-care",
			replace: true
		});
	}
});
var STATUS = {
	bounce: "bounced",
	complaint: "complained",
	unsubscribe: "suppressed"
};
var MESSAGE = {
	bounce: "Permanent bounce — email address is invalid or rejected",
	complaint: "Spam complaint — recipient marked email as spam",
	unsubscribe: "Recipient unsubscribed"
};
async function record(eventId, recipient, reason) {
	const { supabaseAdmin } = await import("./client.server-CTRUXJy1.mjs");
	const email = recipient.toLowerCase();
	const { error: supErr } = await supabaseAdmin.from("suppressed_emails").upsert({
		email,
		reason,
		metadata: null
	}, { onConflict: "email" });
	if (supErr) {
		console.error("suppressed_emails upsert failed", {
			code: supErr.code,
			message: supErr.message,
			event_id: eventId
		});
		throw new Error("suppressed_emails upsert failed");
	}
	const { error: logErr } = await supabaseAdmin.from("email_send_log").insert({
		message_id: null,
		template_name: "system",
		recipient_email: email,
		status: STATUS[reason],
		error_message: MESSAGE[reason],
		metadata: null
	});
	if (logErr) {
		console.error("email_send_log insert failed", {
			code: logErr.code,
			message: logErr.message,
			event_id: eventId
		});
		throw new Error("email_send_log insert failed");
	}
}
var Route$7 = createFileRoute("/lovable/email/events")({ server: { handlers: { POST: ({ request }) => {
	const apiKey = processModule.env["LOVABLE_API_KEY"];
	if (!apiKey) {
		console.error("Missing required environment variables");
		return Response.json({ error: "Server configuration error" }, { status: 500 });
	}
	return createEmailWebhookHandler({
		apiKey,
		on: {
			"email.bounced": async (event) => {
				await record(event.event_id, event.data.recipient, "bounce");
			},
			"email.complaint": async (event) => {
				await record(event.event_id, event.data.recipient, "complaint");
			},
			"email.unsubscribed": async (event) => {
				await record(event.event_id, event.data.recipient, "unsubscribe");
			}
		}
	})(request);
} } } });
/**
* Shared authorization for cron-only public hook routes.
*
* These endpoints live under /api/public/* (no platform auth) and must be
* callable only by our own scheduler. They are gated by CRON_HOOK_SECRET — a
* server-only random value that is never shipped to the browser. The public
* Supabase publishable key is explicitly NOT accepted.
*/
function isAuthorizedCronRequest(request) {
	const expected = processModule.env["CRON_HOOK_SECRET"] ?? "";
	if (!expected) return false;
	const provided = request.headers.get("x-cron-secret") ?? (request.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
	if (!provided) return false;
	const a = new TextEncoder().encode(provided);
	const b = new TextEncoder().encode(expected);
	if (a.length !== b.length) return false;
	let diff = 0;
	for (let i = 0; i < a.length; i += 1) diff |= a[i] ^ b[i];
	return diff === 0;
}
function cronUnauthorizedResponse() {
	return new Response(JSON.stringify({ error: "Unauthorized" }), {
		status: 401,
		headers: { "Content-Type": "application/json" }
	});
}
/**
* Weekly availability nudge for verified practitioners with no active slots.
* Called by pg_cron once a week; guarded by the shared cron secret.
*/
var Route$6 = createFileRoute("/api/public/hooks/availability-reminders")({ server: { handlers: { POST: async ({ request }) => {
	if (!isAuthorizedCronRequest(request)) return cronUnauthorizedResponse();
	const { runAvailabilityReminders } = await import("./availability-reminders.server-Cx8jXTil.mjs");
	return Response.json(await runAvailabilityReminders());
} } } });
/**
* Scheduled booking maintenance sweep (pg_cron, every 10 minutes):
*  - expires pending unpaid bookings and releases their slot
*  - advances paid appointments to in_progress / completed
*/
var Route$5 = createFileRoute("/api/public/hooks/booking-maintenance")({ server: { handlers: { POST: async ({ request }) => {
	if (!isAuthorizedCronRequest(request)) return cronUnauthorizedResponse();
	const { runBookingMaintenance } = await import("./booking-ops.server-C3UjMhW8.mjs");
	return Response.json(await runBookingMaintenance());
} } } });
/**
* Scheduled appointment reminders.
*
* Called by pg_cron every 15 minutes. Sends an NDPA-safe reminder (in-app +
* email) 24 hours and 1 hour before each confirmed, paid consultation, with a
* direct link to reschedule or cancel. Each window is sent at most once per
* booking (guarded by reminder_24h_sent_at / reminder_1h_sent_at).
*/
var Route$4 = createFileRoute("/api/public/hooks/booking-reminders")({ server: { handlers: { POST: async ({ request }) => {
	if (!isAuthorizedCronRequest(request)) return cronUnauthorizedResponse();
	const { runBookingReminders } = await import("./reminders.server-DbWk3Ou1.mjs");
	const result = await runBookingReminders();
	return Response.json(result);
} } } });
/**
* Scheduled credential expiry checker.
*
* Called daily by pg_cron. Flags practising licences that expire within 60
* days (or have lapsed), prompts the provider to re-upload, and raises an
* admin alert so verification never silently goes stale.
*/
var Route$3 = createFileRoute("/api/public/hooks/credential-expiry")({ server: { handlers: { POST: async ({ request }) => {
	if (!isAuthorizedCronRequest(request)) return cronUnauthorizedResponse();
	const { runCredentialExpirySweep, runDocumentExpiryMilestoneSweep } = await import("./credential-expiry.server-BC011A2Q.mjs");
	const licences = await runCredentialExpirySweep();
	const documents = await runDocumentExpiryMilestoneSweep();
	return Response.json({
		licences,
		documents
	});
} } } });
var InviteEmail = ({ siteName, siteUrl, confirmationUrl }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Html, {
	lang: "en",
	dir: "ltr",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("style", { children: darkModeCss$1 }) }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Preview, { children: ["You've been invited to join ", siteName] }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Body, {
			style: main$2,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Container, {
				style: container$2,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heading, {
						style: h1$2,
						children: "You've been invited"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, {
						style: text$2,
						children: [
							"You've been invited to join",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
								href: siteUrl,
								style: link$1,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: siteName })
							}),
							". Click the button below to accept the invitation and create your account."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button$1, {
						className: "dm-btn",
						style: button$1,
						href: confirmationUrl,
						children: "Accept Invitation"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
						style: footer$2,
						children: "If you weren't expecting this invitation, you can safely ignore this email."
					})
				]
			})
		})
	]
});
var main$2 = {
	backgroundColor: "#ffffff",
	fontFamily: "Arial, sans-serif"
};
var container$2 = { padding: "20px 25px" };
var h1$2 = {
	fontSize: "22px",
	fontWeight: "bold",
	color: "#000000",
	margin: "0 0 20px"
};
var text$2 = {
	fontSize: "14px",
	color: "#55575d",
	lineHeight: "1.5",
	margin: "0 0 25px"
};
var link$1 = {
	color: "inherit",
	textDecoration: "underline"
};
var button$1 = {
	backgroundColor: "#000000",
	color: "#ffffff",
	fontSize: "14px",
	border: "1px solid #000000",
	borderRadius: "8px",
	padding: "12px 20px",
	textDecoration: "none"
};
var footer$2 = {
	fontSize: "12px",
	color: "#999999",
	margin: "30px 0 0"
};
var darkModeCss$1 = `
  @media (prefers-color-scheme: dark) {
    .dm-btn { background-color: #ffffff !important; color: #000000 !important; }
  }
  [data-ogsc] .dm-btn { background-color: #ffffff !important; color: #000000 !important; }
  [data-ogsb] .dm-btn { background-color: #ffffff !important; color: #000000 !important; }
`;
var EmailChangeEmail = ({ siteName, oldEmail, newEmail, confirmationUrl }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Html, {
	lang: "en",
	dir: "ltr",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("style", { children: darkModeCss }) }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Preview, { children: ["Confirm your email change for ", siteName] }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Body, {
			style: main$1,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Container, {
				style: container$1,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heading, {
						style: h1$1,
						children: "Confirm your email change"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, {
						style: text$1,
						children: [
							"You requested to change your email address for ",
							siteName,
							" from",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
								href: `mailto:${oldEmail}`,
								style: link,
								children: oldEmail
							}),
							" ",
							"to",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
								href: `mailto:${newEmail}`,
								style: link,
								children: newEmail
							}),
							"."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
						style: text$1,
						children: "Click the button below to confirm this change:"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button$1, {
						className: "dm-btn",
						style: button,
						href: confirmationUrl,
						children: "Confirm Email Change"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
						style: footer$1,
						children: "If you didn't request this change, please secure your account immediately."
					})
				]
			})
		})
	]
});
var main$1 = {
	backgroundColor: "#ffffff",
	fontFamily: "Arial, sans-serif"
};
var container$1 = { padding: "20px 25px" };
var h1$1 = {
	fontSize: "22px",
	fontWeight: "bold",
	color: "#000000",
	margin: "0 0 20px"
};
var text$1 = {
	fontSize: "14px",
	color: "#55575d",
	lineHeight: "1.5",
	margin: "0 0 25px"
};
var link = {
	color: "inherit",
	textDecoration: "underline"
};
var button = {
	backgroundColor: "#000000",
	color: "#ffffff",
	fontSize: "14px",
	border: "1px solid #000000",
	borderRadius: "8px",
	padding: "12px 20px",
	textDecoration: "none"
};
var footer$1 = {
	fontSize: "12px",
	color: "#999999",
	margin: "30px 0 0"
};
var darkModeCss = `
  @media (prefers-color-scheme: dark) {
    .dm-btn { background-color: #ffffff !important; color: #000000 !important; }
  }
  [data-ogsc] .dm-btn { background-color: #ffffff !important; color: #000000 !important; }
  [data-ogsb] .dm-btn { background-color: #ffffff !important; color: #000000 !important; }
`;
var ReauthenticationEmail = ({ token }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Html, {
	lang: "en",
	dir: "ltr",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Preview, { children: "Your verification code" }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Body, {
			style: main,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Container, {
				style: container,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heading, {
						style: h1,
						children: "Confirm reauthentication"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
						style: text,
						children: "Use the code below to confirm your identity:"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
						style: codeStyle,
						children: token
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
						style: footer,
						children: "This code will expire shortly. If you didn't request this, you can safely ignore this email."
					})
				]
			})
		})
	]
});
var main = {
	backgroundColor: "#ffffff",
	fontFamily: "Arial, sans-serif"
};
var container = { padding: "20px 25px" };
var h1 = {
	fontSize: "22px",
	fontWeight: "bold",
	color: "#000000",
	margin: "0 0 20px"
};
var text = {
	fontSize: "14px",
	color: "#55575d",
	lineHeight: "1.5",
	margin: "0 0 25px"
};
var codeStyle = {
	fontFamily: "Courier, monospace",
	fontSize: "22px",
	fontWeight: "bold",
	color: "#000000",
	margin: "0 0 30px"
};
var footer = {
	fontSize: "12px",
	color: "#999999",
	margin: "30px 0 0"
};
var EMAIL_TEMPLATES = {
	signup: SignupEmail,
	invite: InviteEmail,
	magiclink: MagicLinkEmail,
	recovery: RecoveryEmail,
	email_change: EmailChangeEmail,
	reauthentication: ReauthenticationEmail
};
var SITE_NAME$1 = "D-Coramed";
var SAMPLE_PROJECT_URL = "https://dcoramed.lovable.app";
var SAMPLE_EMAIL = "user@example.test";
var SAMPLE_DATA = {
	signup: {
		siteName: SITE_NAME$1,
		siteUrl: SAMPLE_PROJECT_URL,
		recipient: SAMPLE_EMAIL,
		confirmationUrl: SAMPLE_PROJECT_URL
	},
	magiclink: {
		siteName: SITE_NAME$1,
		confirmationUrl: SAMPLE_PROJECT_URL
	},
	recovery: {
		siteName: SITE_NAME$1,
		confirmationUrl: SAMPLE_PROJECT_URL
	},
	invite: {
		siteName: SITE_NAME$1,
		siteUrl: SAMPLE_PROJECT_URL,
		confirmationUrl: SAMPLE_PROJECT_URL
	},
	email_change: {
		siteName: SITE_NAME$1,
		oldEmail: SAMPLE_EMAIL,
		email: SAMPLE_EMAIL,
		newEmail: SAMPLE_EMAIL,
		confirmationUrl: SAMPLE_PROJECT_URL
	},
	reauthentication: { token: "123456" }
};
var Route$2 = createFileRoute("/lovable/email/auth/preview")({ server: { handlers: { POST: async ({ request }) => {
	const apiKey = processModule.env["LOVABLE_API_KEY"];
	if (!apiKey) return Response.json({ error: "Server configuration error" }, { status: 500 });
	const authHeader = request.headers.get("Authorization");
	if (!authHeader || authHeader !== `Bearer ${apiKey}`) return Response.json({ error: "Unauthorized" }, { status: 401 });
	let type;
	try {
		type = (await request.json()).type;
	} catch {
		return Response.json({ error: "Invalid JSON in request body" }, { status: 400 });
	}
	const EmailTemplate = EMAIL_TEMPLATES[type];
	if (!EmailTemplate) return Response.json({ error: `Unknown email type: ${type}` }, { status: 400 });
	const sampleData = SAMPLE_DATA[type] || {};
	const html = await render(import_react.createElement(EmailTemplate, sampleData));
	return new Response(html, {
		status: 200,
		headers: { "Content-Type": "text/html; charset=utf-8" }
	});
} } } });
var SITE_NAME = "D-Coramed";
var SENDER_DOMAIN = "notify.dcoramed.com";
var ROOT_DOMAIN = "dcoramed.com";
var FROM_DOMAIN = "dcoramed.com";
var SITE_URL = `https://${ROOT_DOMAIN}`;
var Route$1 = createFileRoute("/lovable/email/auth/webhook")({ server: { handlers: { POST: ({ request }) => {
	return createAuthEmailHandler({
		apiKey: processModule.env["LOVABLE_API_KEY"],
		from: {
			name: SITE_NAME,
			address: `noreply@${FROM_DOMAIN}`
		},
		senderDomain: SENDER_DOMAIN,
		sendUrl: processModule.env["LOVABLE_SEND_URL"],
		emails: {
			signup: {
				subject: "Confirm your email",
				render: (data) => import_react.createElement(SignupEmail, {
					siteName: SITE_NAME,
					siteUrl: SITE_URL,
					recipient: data.email,
					confirmationUrl: data.url
				})
			},
			invite: {
				subject: "You've been invited",
				render: (data) => import_react.createElement(InviteEmail, {
					siteName: SITE_NAME,
					siteUrl: SITE_URL,
					confirmationUrl: data.url
				})
			},
			magiclink: {
				subject: "Your login link",
				render: (data) => import_react.createElement(MagicLinkEmail, {
					siteName: SITE_NAME,
					confirmationUrl: data.url
				})
			},
			recovery: {
				subject: "Reset your password",
				render: (data) => import_react.createElement(RecoveryEmail, {
					siteName: SITE_NAME,
					confirmationUrl: data.url
				})
			},
			email_change: {
				subject: "Confirm your new email",
				render: (data) => import_react.createElement(EmailChangeEmail, {
					siteName: SITE_NAME,
					oldEmail: data.old_email ?? "",
					email: data.email,
					newEmail: data.new_email ?? "",
					confirmationUrl: data.url
				})
			},
			reauthentication: {
				subject: "Your verification code",
				render: (data) => import_react.createElement(ReauthenticationEmail, { token: data.token ?? "" })
			}
		}
	})(request);
} } } });
var Route = createFileRoute("/lovable/email/transactional/preview")({ server: { handlers: { POST: async ({ request }) => {
	const apiKey = processModule.env["LOVABLE_API_KEY"];
	if (!apiKey) return Response.json({ error: "Server configuration error" }, { status: 500 });
	if (request.headers.get("Authorization")?.replace(/^Bearer\s+/i, "") !== apiKey) return Response.json({ error: "Unauthorized" }, { status: 401 });
	const results = [];
	for (const [name, entry] of Object.entries(TEMPLATES)) {
		const displayName = entry.displayName || name;
		if (!entry.previewData) {
			results.push({
				templateName: name,
				displayName,
				subject: "",
				html: "",
				status: "preview_data_required"
			});
			continue;
		}
		try {
			const html = await render(import_react.createElement(entry.component, entry.previewData));
			const resolvedSubject = typeof entry.subject === "function" ? entry.subject(entry.previewData) : entry.subject;
			results.push({
				templateName: name,
				displayName,
				subject: resolvedSubject,
				html,
				status: "ready"
			});
		} catch (err) {
			console.error("Failed to render template for preview", {
				template: name,
				error: err
			});
			results.push({
				templateName: name,
				displayName,
				subject: "",
				html: "",
				status: "render_failed",
				errorMessage: err instanceof Error ? err.message : String(err)
			});
		}
	}
	return Response.json({ templates: results });
} } } });
var IndexRoute = Route$128.update({
	id: "/",
	path: "/",
	getParentRoute: () => Route$129
});
var AuthenticatedRouteRoute = Route$127.update({
	id: "/_authenticated",
	getParentRoute: () => Route$129
});
var AboutRoute = Route$126.update({
	id: "/about",
	path: "/about",
	getParentRoute: () => Route$129
});
var AdminLoginRoute = Route$125.update({
	id: "/admin-login",
	path: "/admin-login",
	getParentRoute: () => Route$129
});
var AuthRoute = Route$124.update({
	id: "/auth",
	path: "/auth",
	getParentRoute: () => Route$129
});
var BookingRoute = Route$130.update({
	id: "/booking",
	path: "/booking",
	getParentRoute: () => Route$129
});
var ContactRoute = Route$123.update({
	id: "/contact",
	path: "/contact",
	getParentRoute: () => Route$129
});
var FamilyDashboardRoute = Route$122.update({
	id: "/family-dashboard",
	path: "/family-dashboard",
	getParentRoute: () => Route$129
});
var FamilyLoginRoute = Route$121.update({
	id: "/family-login",
	path: "/family-login",
	getParentRoute: () => Route$129
});
var FaqRoute = Route$120.update({
	id: "/faq",
	path: "/faq",
	getParentRoute: () => Route$129
});
var ForgotPasswordRoute = Route$119.update({
	id: "/forgot-password",
	path: "/forgot-password",
	getParentRoute: () => Route$129
});
var GuideRoute = Route$118.update({
	id: "/guide",
	path: "/guide",
	getParentRoute: () => Route$129
});
var HospitalPatientsRoute = Route$117.update({
	id: "/hospital-patients",
	path: "/hospital-patients",
	getParentRoute: () => Route$129
});
var HospitalsRoute = Route$116.update({
	id: "/hospitals",
	path: "/hospitals",
	getParentRoute: () => Route$129
});
var LoginRoute = Route$115.update({
	id: "/login",
	path: "/login",
	getParentRoute: () => Route$129
});
var PatientLoginRoute = Route$114.update({
	id: "/patient-login",
	path: "/patient-login",
	getParentRoute: () => Route$129
});
var PaymentSuccessRoute = Route$136.update({
	id: "/payment-success",
	path: "/payment-success",
	getParentRoute: () => Route$129
});
var PrivacyRoute = Route$113.update({
	id: "/privacy",
	path: "/privacy",
	getParentRoute: () => Route$129
});
var PrivacyAndTermsAndComplianceRoute = Route$112.update({
	id: "/privacy-and-terms-and-compliance",
	path: "/privacy-and-terms-and-compliance",
	getParentRoute: () => Route$129
});
var ProfileRoute = Route$111.update({
	id: "/profile",
	path: "/profile",
	getParentRoute: () => Route$129
});
var ResetPasswordRoute = Route$110.update({
	id: "/reset-password",
	path: "/reset-password",
	getParentRoute: () => Route$129
});
var ServicesRoute = Route$109.update({
	id: "/services",
	path: "/services",
	getParentRoute: () => Route$129
});
var SitemapDotxmlRoute = Route$108.update({
	id: "/sitemap.xml",
	path: "/sitemap.xml",
	getParentRoute: () => Route$129
});
var TermsRoute = Route$107.update({
	id: "/terms",
	path: "/terms",
	getParentRoute: () => Route$129
});
var VicarHospitalRoute = Route$106.update({
	id: "/vicar-hospital",
	path: "/vicar-hospital",
	getParentRoute: () => Route$129
});
var WalletRouteRoute = Route$105.update({
	id: "/wallet",
	path: "/wallet",
	getParentRoute: () => Route$129
});
var AuthenticatedAccessLogsRoute = Route$104.update({
	id: "/access-logs",
	path: "/access-logs",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedAdminRoute = Route$103.update({
	id: "/admin",
	path: "/admin",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedAdminEmailsRoute = Route$102.update({
	id: "/admin-emails",
	path: "/admin-emails",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedAdminHospitalsRoute = Route$101.update({
	id: "/admin-hospitals",
	path: "/admin-hospitals",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedAdminOnboardingRoute = Route$100.update({
	id: "/admin-onboarding",
	path: "/admin-onboarding",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedAdminPaymentsRoute = Route$99.update({
	id: "/admin-payments",
	path: "/admin-payments",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedAdminVerificationRoute = Route$98.update({
	id: "/admin-verification",
	path: "/admin-verification",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedAppointmentsRoute = Route$97.update({
	id: "/appointments",
	path: "/appointments",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedAuditLogsRoute = Route$96.update({
	id: "/audit-logs",
	path: "/audit-logs",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedAuthHealthRoute = Route$95.update({
	id: "/auth-health",
	path: "/auth-health",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedAvailabilityRoute = Route$94.update({
	id: "/availability",
	path: "/availability",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedBookConsultRoute = Route$93.update({
	id: "/book-consult",
	path: "/book-consult",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedBookingInboxRoute = Route$92.update({
	id: "/booking-inbox",
	path: "/booking-inbox",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedCredentialsRoute = Route$91.update({
	id: "/credentials",
	path: "/credentials",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedDashboardRoute = Route$90.update({
	id: "/dashboard",
	path: "/dashboard",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedDisputesRoute = Route$89.update({
	id: "/disputes",
	path: "/disputes",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedDownloadRecordsRoute = Route$88.update({
	id: "/download-records",
	path: "/download-records",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedEarningsRoute = Route$87.update({
	id: "/earnings",
	path: "/earnings",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedEmailPreferencesRoute = Route$86.update({
	id: "/email-preferences",
	path: "/email-preferences",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedGoLiveRoute = Route$85.update({
	id: "/go-live",
	path: "/go-live",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedHmoClaimsRoute = Route$84.update({
	id: "/hmo-claims",
	path: "/hmo-claims",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedHmoTariffsRoute = Route$83.update({
	id: "/hmo-tariffs",
	path: "/hmo-tariffs",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedHospitalRoute = Route$82.update({
	id: "/hospital",
	path: "/hospital",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedHospitalAccountsRoute = Route$81.update({
	id: "/hospital-accounts",
	path: "/hospital-accounts",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedHospitalAdminRoute = Route$80.update({
	id: "/hospital-admin",
	path: "/hospital-admin",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedHospitalAdmissionsRoute = Route$79.update({
	id: "/hospital-admissions",
	path: "/hospital-admissions",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedHospitalAmbulanceRoute = Route$78.update({
	id: "/hospital-ambulance",
	path: "/hospital-ambulance",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedHospitalAnalyticsRoute = Route$77.update({
	id: "/hospital-analytics",
	path: "/hospital-analytics",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedHospitalBillingRoute = Route$76.update({
	id: "/hospital-billing",
	path: "/hospital-billing",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedHospitalBillingApprovedRoute = Route$75.update({
	id: "/hospital-billing-approved",
	path: "/hospital-billing-approved",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedHospitalBillingDashboardRoute = Route$74.update({
	id: "/hospital-billing-dashboard",
	path: "/hospital-billing-dashboard",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedHospitalBiomedicalRoute = Route$73.update({
	id: "/hospital-biomedical",
	path: "/hospital-biomedical",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedHospitalBloodBankRoute = Route$72.update({
	id: "/hospital-blood-bank",
	path: "/hospital-blood-bank",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedHospitalBrandingRoute = Route$71.update({
	id: "/hospital-branding",
	path: "/hospital-branding",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedHospitalCareRoute = Route$70.update({
	id: "/hospital-care",
	path: "/hospital-care",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedHospitalCashierRoute = Route$69.update({
	id: "/hospital-cashier",
	path: "/hospital-cashier",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedHospitalCssdRoute = Route$68.update({
	id: "/hospital-cssd",
	path: "/hospital-cssd",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedHospitalDiagnosisRecordsRoute = Route$67.update({
	id: "/hospital-diagnosis-records",
	path: "/hospital-diagnosis-records",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedHospitalDiagnosticsRoute = Route$66.update({
	id: "/hospital-diagnostics",
	path: "/hospital-diagnostics",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedHospitalDoctorRoute = Route$65.update({
	id: "/hospital-doctor",
	path: "/hospital-doctor",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedHospitalDoctorDashboardRoute = Route$64.update({
	id: "/hospital-doctor-dashboard",
	path: "/hospital-doctor-dashboard",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedHospitalDoctorSeenTodayRoute = Route$63.update({
	id: "/hospital-doctor-seen-today",
	path: "/hospital-doctor-seen-today",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedHospitalEquipmentRoute = Route$62.update({
	id: "/hospital-equipment",
	path: "/hospital-equipment",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedHospitalIcuRoute = Route$61.update({
	id: "/hospital-icu",
	path: "/hospital-icu",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedHospitalInjectionsRoute = Route$60.update({
	id: "/hospital-injections",
	path: "/hospital-injections",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedHospitalInjectionsCompletedRoute = Route$59.update({
	id: "/hospital-injections-completed",
	path: "/hospital-injections-completed",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedHospitalInventoryRoute = Route$132.update({
	id: "/hospital-inventory",
	path: "/hospital-inventory",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedHospitalItRoute = Route$58.update({
	id: "/hospital-it",
	path: "/hospital-it",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedHospitalItDashboardRoute = Route$57.update({
	id: "/hospital-it-dashboard",
	path: "/hospital-it-dashboard",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedHospitalJoinRoute = Route$133.update({
	id: "/hospital-join",
	path: "/hospital-join",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedHospitalKitchenRoute = Route$56.update({
	id: "/hospital-kitchen",
	path: "/hospital-kitchen",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedHospitalLabRoute = Route$55.update({
	id: "/hospital-lab",
	path: "/hospital-lab",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedHospitalLaundryRoute = Route$54.update({
	id: "/hospital-laundry",
	path: "/hospital-laundry",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedHospitalModulesRoute = Route$53.update({
	id: "/hospital-modules",
	path: "/hospital-modules",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedHospitalNhisDeskRoute = Route$52.update({
	id: "/hospital-nhis-desk",
	path: "/hospital-nhis-desk",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedHospitalNhisVettingRoute = Route$51.update({
	id: "/hospital-nhis-vetting",
	path: "/hospital-nhis-vetting",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedHospitalNurseRoute = Route$50.update({
	id: "/hospital-nurse",
	path: "/hospital-nurse",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedHospitalNurseDashboardRoute = Route$49.update({
	id: "/hospital-nurse-dashboard",
	path: "/hospital-nurse-dashboard",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedHospitalOxygenRoute = Route$48.update({
	id: "/hospital-oxygen",
	path: "/hospital-oxygen",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedHospitalPayrollRoute = Route$47.update({
	id: "/hospital-payroll",
	path: "/hospital-payroll",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedHospitalPharmacyRoute = Route$46.update({
	id: "/hospital-pharmacy",
	path: "/hospital-pharmacy",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedHospitalPosRoute = Route$45.update({
	id: "/hospital-pos",
	path: "/hospital-pos",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedHospitalRadiologyRoute = Route$44.update({
	id: "/hospital-radiology",
	path: "/hospital-radiology",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedHospitalReceptionRoute = Route$43.update({
	id: "/hospital-reception",
	path: "/hospital-reception",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedHospitalStaffChatRoute = Route$42.update({
	id: "/hospital-staff-chat",
	path: "/hospital-staff-chat",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedHospitalSurgicalOtRoute = Route$41.update({
	id: "/hospital-surgical-ot",
	path: "/hospital-surgical-ot",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedHospitalTelemedicineRoute = Route$40.update({
	id: "/hospital-telemedicine",
	path: "/hospital-telemedicine",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedHospitalWardsRoute = Route$39.update({
	id: "/hospital-wards",
	path: "/hospital-wards",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedHospitalWholesaleRoute = Route$38.update({
	id: "/hospital-wholesale",
	path: "/hospital-wholesale",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedInventoryRoute = Route$37.update({
	id: "/inventory",
	path: "/inventory",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedLabOrdersRoute = Route$36.update({
	id: "/lab-orders",
	path: "/lab-orders",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedMessagesRoute = Route$35.update({
	id: "/messages",
	path: "/messages",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedMyProfileRoute = Route$34.update({
	id: "/my-profile",
	path: "/my-profile",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedMyWalletRoute = Route$33.update({
	id: "/my-wallet",
	path: "/my-wallet",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedPatientsRoute = Route$32.update({
	id: "/patients",
	path: "/patients",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedPaymentsRoute = Route$31.update({
	id: "/payments",
	path: "/payments",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedPerformanceRoute = Route$30.update({
	id: "/performance",
	path: "/performance",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedPharmacyRoute = Route$29.update({
	id: "/pharmacy",
	path: "/pharmacy",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedPrescriptionsRoute = Route$28.update({
	id: "/prescriptions",
	path: "/prescriptions",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedProviderOnboardingRoute = Route$27.update({
	id: "/provider-onboarding",
	path: "/provider-onboarding",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedRecordsRoute = Route$26.update({
	id: "/records",
	path: "/records",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedSystemStatusRoute = Route$25.update({
	id: "/system-status",
	path: "/system-status",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedWalletReportsRoute = Route$24.update({
	id: "/wallet-reports",
	path: "/wallet-reports",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedWorkflowGuideRoute = Route$23.update({
	id: "/workflow-guide",
	path: "/workflow-guide",
	getParentRoute: () => AuthenticatedRouteRoute
});
var ConsultBookingIdRoute = Route$131.update({
	id: "/consult/$bookingId",
	path: "/consult/$bookingId",
	getParentRoute: () => Route$129
});
var GuidesOnlineConsultationPrepRoute = Route$22.update({
	id: "/guides/online-consultation-prep",
	path: "/guides/online-consultation-prep",
	getParentRoute: () => Route$129
});
var HospitalAdminWalletRoute = Route$21.update({
	id: "/hospital-admin/wallet",
	path: "/hospital-admin/wallet",
	getParentRoute: () => Route$129
});
var HospitalSlugRoute = Route$134.update({
	id: "/hospital/$slug",
	path: "/hospital/$slug",
	getParentRoute: () => Route$129
});
var Hospital_patient_portalWalletRoute = Route$20.update({
	id: "/hospital_patient_portal/wallet",
	path: "/hospital_patient_portal/wallet",
	getParentRoute: () => Route$129
});
var PProviderIdRoute = Route$135.update({
	id: "/p/$providerId",
	path: "/p/$providerId",
	getParentRoute: () => Route$129
});
var StaffChatRoute = Route$19.update({
	id: "/staff/chat",
	path: "/staff/chat",
	getParentRoute: () => Route$129
});
var AuthenticatedAdminWalletsRoute = Route$18.update({
	id: "/wallets",
	path: "/wallets",
	getParentRoute: () => AuthenticatedAdminRoute
});
var AuthenticatedHospitalBillingPendingRoute = Route$17.update({
	id: "/pending",
	path: "/pending",
	getParentRoute: () => AuthenticatedHospitalBillingRoute
});
var AuthenticatedHospitalBillingRejectedRoute = Route$16.update({
	id: "/rejected",
	path: "/rejected",
	getParentRoute: () => AuthenticatedHospitalBillingRoute
});
var AuthenticatedPharmacyCompletedRoute = Route$15.update({
	id: "/completed",
	path: "/completed",
	getParentRoute: () => AuthenticatedPharmacyRoute
});
var AuthenticatedPharmacyNewRoute = Route$14.update({
	id: "/new",
	path: "/new",
	getParentRoute: () => AuthenticatedPharmacyRoute
});
var AuthenticatedPharmacyPendingRoute = Route$13.update({
	id: "/pending",
	path: "/pending",
	getParentRoute: () => AuthenticatedPharmacyRoute
});
var AuthenticatedReportsWalletsRoute = Route$12.update({
	id: "/reports/wallets",
	path: "/reports/wallets",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedSuperAdminApiIntegrationsRoute = Route$11.update({
	id: "/super-admin/api-integrations",
	path: "/super-admin/api-integrations",
	getParentRoute: () => AuthenticatedRouteRoute
});
var ApiPublicCspReportRoute = Route$10.update({
	id: "/api/public/csp-report",
	path: "/api/public/csp-report",
	getParentRoute: () => Route$129
});
var ApiPublicPaystackWebhookRoute = Route$9.update({
	id: "/api/public/paystack-webhook",
	path: "/api/public/paystack-webhook",
	getParentRoute: () => Route$129
});
var HospitalPatientPortalRoute = Route$8.update({
	id: "/hospital/patient/portal",
	path: "/hospital/patient/portal",
	getParentRoute: () => Route$129
});
var LovableEmailEventsRoute = Route$7.update({
	id: "/lovable/email/events",
	path: "/lovable/email/events",
	getParentRoute: () => Route$129
});
var ApiPublicHooksAvailabilityRemindersRoute = Route$6.update({
	id: "/api/public/hooks/availability-reminders",
	path: "/api/public/hooks/availability-reminders",
	getParentRoute: () => Route$129
});
var ApiPublicHooksBookingMaintenanceRoute = Route$5.update({
	id: "/api/public/hooks/booking-maintenance",
	path: "/api/public/hooks/booking-maintenance",
	getParentRoute: () => Route$129
});
var ApiPublicHooksBookingRemindersRoute = Route$4.update({
	id: "/api/public/hooks/booking-reminders",
	path: "/api/public/hooks/booking-reminders",
	getParentRoute: () => Route$129
});
var ApiPublicHooksCredentialExpiryRoute = Route$3.update({
	id: "/api/public/hooks/credential-expiry",
	path: "/api/public/hooks/credential-expiry",
	getParentRoute: () => Route$129
});
var LovableEmailAuthPreviewRoute = Route$2.update({
	id: "/lovable/email/auth/preview",
	path: "/lovable/email/auth/preview",
	getParentRoute: () => Route$129
});
var LovableEmailAuthWebhookRoute = Route$1.update({
	id: "/lovable/email/auth/webhook",
	path: "/lovable/email/auth/webhook",
	getParentRoute: () => Route$129
});
var LovableEmailTransactionalPreviewRoute = Route.update({
	id: "/lovable/email/transactional/preview",
	path: "/lovable/email/transactional/preview",
	getParentRoute: () => Route$129
});
var AuthenticatedAdminRouteChildren = { AuthenticatedAdminWalletsRoute };
var AuthenticatedAdminRouteWithChildren = AuthenticatedAdminRoute._addFileChildren(AuthenticatedAdminRouteChildren);
var AuthenticatedHospitalBillingRouteChildren = {
	AuthenticatedHospitalBillingPendingRoute,
	AuthenticatedHospitalBillingRejectedRoute
};
var AuthenticatedHospitalBillingRouteWithChildren = AuthenticatedHospitalBillingRoute._addFileChildren(AuthenticatedHospitalBillingRouteChildren);
var AuthenticatedPharmacyRouteChildren = {
	AuthenticatedPharmacyCompletedRoute,
	AuthenticatedPharmacyNewRoute,
	AuthenticatedPharmacyPendingRoute
};
var AuthenticatedRouteRouteChildren = {
	AuthenticatedAccessLogsRoute,
	AuthenticatedAdminRoute: AuthenticatedAdminRouteWithChildren,
	AuthenticatedAdminEmailsRoute,
	AuthenticatedAdminHospitalsRoute,
	AuthenticatedAdminOnboardingRoute,
	AuthenticatedAdminPaymentsRoute,
	AuthenticatedAdminVerificationRoute,
	AuthenticatedAppointmentsRoute,
	AuthenticatedAuditLogsRoute,
	AuthenticatedAuthHealthRoute,
	AuthenticatedAvailabilityRoute,
	AuthenticatedBookConsultRoute,
	AuthenticatedBookingInboxRoute,
	AuthenticatedCredentialsRoute,
	AuthenticatedDashboardRoute,
	AuthenticatedDisputesRoute,
	AuthenticatedDownloadRecordsRoute,
	AuthenticatedEarningsRoute,
	AuthenticatedEmailPreferencesRoute,
	AuthenticatedGoLiveRoute,
	AuthenticatedHmoClaimsRoute,
	AuthenticatedHmoTariffsRoute,
	AuthenticatedHospitalRoute,
	AuthenticatedHospitalAccountsRoute,
	AuthenticatedHospitalAdminRoute,
	AuthenticatedHospitalAdmissionsRoute,
	AuthenticatedHospitalAmbulanceRoute,
	AuthenticatedHospitalAnalyticsRoute,
	AuthenticatedHospitalBillingRoute: AuthenticatedHospitalBillingRouteWithChildren,
	AuthenticatedHospitalBillingApprovedRoute,
	AuthenticatedHospitalBillingDashboardRoute,
	AuthenticatedHospitalBiomedicalRoute,
	AuthenticatedHospitalBloodBankRoute,
	AuthenticatedHospitalBrandingRoute,
	AuthenticatedHospitalCareRoute,
	AuthenticatedHospitalCashierRoute,
	AuthenticatedHospitalCssdRoute,
	AuthenticatedHospitalDiagnosisRecordsRoute,
	AuthenticatedHospitalDiagnosticsRoute,
	AuthenticatedHospitalDoctorRoute,
	AuthenticatedHospitalDoctorDashboardRoute,
	AuthenticatedHospitalDoctorSeenTodayRoute,
	AuthenticatedHospitalEquipmentRoute,
	AuthenticatedHospitalIcuRoute,
	AuthenticatedHospitalInjectionsRoute,
	AuthenticatedHospitalInjectionsCompletedRoute,
	AuthenticatedHospitalInventoryRoute,
	AuthenticatedHospitalItRoute,
	AuthenticatedHospitalItDashboardRoute,
	AuthenticatedHospitalJoinRoute,
	AuthenticatedHospitalKitchenRoute,
	AuthenticatedHospitalLabRoute,
	AuthenticatedHospitalLaundryRoute,
	AuthenticatedHospitalModulesRoute,
	AuthenticatedHospitalNhisDeskRoute,
	AuthenticatedHospitalNhisVettingRoute,
	AuthenticatedHospitalNurseRoute,
	AuthenticatedHospitalNurseDashboardRoute,
	AuthenticatedHospitalOxygenRoute,
	AuthenticatedHospitalPayrollRoute,
	AuthenticatedHospitalPharmacyRoute,
	AuthenticatedHospitalPosRoute,
	AuthenticatedHospitalRadiologyRoute,
	AuthenticatedHospitalReceptionRoute,
	AuthenticatedHospitalStaffChatRoute,
	AuthenticatedHospitalSurgicalOtRoute,
	AuthenticatedHospitalTelemedicineRoute,
	AuthenticatedHospitalWardsRoute,
	AuthenticatedHospitalWholesaleRoute,
	AuthenticatedInventoryRoute,
	AuthenticatedLabOrdersRoute,
	AuthenticatedMessagesRoute,
	AuthenticatedMyProfileRoute,
	AuthenticatedMyWalletRoute,
	AuthenticatedPatientsRoute,
	AuthenticatedPaymentsRoute,
	AuthenticatedPerformanceRoute,
	AuthenticatedPharmacyRoute: AuthenticatedPharmacyRoute._addFileChildren(AuthenticatedPharmacyRouteChildren),
	AuthenticatedPrescriptionsRoute,
	AuthenticatedProviderOnboardingRoute,
	AuthenticatedRecordsRoute,
	AuthenticatedSystemStatusRoute,
	AuthenticatedWalletReportsRoute,
	AuthenticatedWorkflowGuideRoute,
	AuthenticatedReportsWalletsRoute,
	AuthenticatedSuperAdminApiIntegrationsRoute
};
var rootRouteChildren = {
	IndexRoute,
	AuthenticatedRouteRoute: AuthenticatedRouteRoute._addFileChildren(AuthenticatedRouteRouteChildren),
	WalletRouteRoute,
	AboutRoute,
	AdminLoginRoute,
	AuthRoute,
	BookingRoute,
	ContactRoute,
	FamilyDashboardRoute,
	FamilyLoginRoute,
	FaqRoute,
	ForgotPasswordRoute,
	GuideRoute,
	HospitalPatientsRoute,
	HospitalsRoute,
	LoginRoute,
	PatientLoginRoute,
	PaymentSuccessRoute,
	PrivacyRoute,
	PrivacyAndTermsAndComplianceRoute,
	ProfileRoute,
	ResetPasswordRoute,
	ServicesRoute,
	SitemapDotxmlRoute,
	TermsRoute,
	VicarHospitalRoute,
	ConsultBookingIdRoute,
	GuidesOnlineConsultationPrepRoute,
	HospitalAdminWalletRoute,
	HospitalSlugRoute,
	Hospital_patient_portalWalletRoute,
	PProviderIdRoute,
	StaffChatRoute,
	ApiPublicCspReportRoute,
	ApiPublicPaystackWebhookRoute,
	HospitalPatientPortalRoute,
	LovableEmailEventsRoute,
	ApiPublicHooksAvailabilityRemindersRoute,
	ApiPublicHooksBookingMaintenanceRoute,
	ApiPublicHooksBookingRemindersRoute,
	ApiPublicHooksCredentialExpiryRoute,
	LovableEmailAuthPreviewRoute,
	LovableEmailAuthWebhookRoute,
	LovableEmailTransactionalPreviewRoute
};
var routeTree = Route$129._addFileChildren(rootRouteChildren)._addFileTypes();
var getRouter = () => {
	return createRouter({
		routeTree,
		context: { queryClient: new QueryClient({ defaultOptions: { queries: {
			refetchOnWindowFocus: true,
			refetchOnReconnect: true,
			staleTime: 15e3
		} } }) },
		scrollRestoration: true,
		defaultPreloadStaleTime: 0
	});
};
//#endregion
export { getRouter };
