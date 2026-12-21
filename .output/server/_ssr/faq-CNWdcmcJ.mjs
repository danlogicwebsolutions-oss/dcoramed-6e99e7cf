import { i as __toESM } from "../_runtime.mjs";
import { x as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { a as Trigger2, i as Root2, n as Header, r as Item, t as Content2, y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { Vn as ChevronDown, W as Search, mr as ArrowRight } from "../_libs/lucide-react.mjs";
import { t as SiteFooter } from "./site-header-DI9Piwuu.mjs";
import { n as PublicNav, r as TrustBadges, t as PublicHero } from "./public-nav-gaVSOuDQ.mjs";
import { t as public_team_default } from "./public-team-IIn1A3fu.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { t as FAQS } from "./faq-Cm35nK1d.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/faq-CNWdcmcJ.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var Accordion = Root2;
var AccordionItem = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Item, {
	ref,
	className: cn("border-b", className),
	...props
}));
AccordionItem.displayName = "AccordionItem";
var AccordionTrigger = import_react.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Header, {
	className: "flex",
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Trigger2, {
		ref,
		className: cn("flex flex-1 items-center justify-between py-4 text-sm font-medium cursor-pointer transition-all hover:underline text-left [&[data-state=open]>svg]:rotate-180", className),
		...props,
		children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200" })]
	})
}));
AccordionTrigger.displayName = Trigger2.displayName;
var AccordionContent = import_react.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Content2, {
	ref,
	className: "overflow-hidden text-sm data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down",
	...props,
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("pb-4 pt-0", className),
		children
	})
}));
AccordionContent.displayName = Content2.displayName;
function Faq() {
	const [query, setQuery] = (0, import_react.useState)("");
	const results = (0, import_react.useMemo)(() => {
		const q = query.trim().toLowerCase();
		if (!q) return FAQS;
		return FAQS.filter((f) => `${f.q} ${f.a}`.toLowerCase().includes(q));
	}, [query]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-brand-cream flex flex-col",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicNav, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicHero, {
				eyebrow: "Frequently asked questions",
				title: "Frequently Asked Questions",
				subtitle: "Common questions about consultations, prescriptions, payments, privacy and partnering with D-Coramed.",
				image: public_team_default,
				imageAlt: "Nigerian healthcare professionals in a hospital corridor"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrustBadges, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
				className: "bg-background",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto max-w-3xl px-4 sm:px-6 py-20",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "sr-only",
							children: "Search and browse frequently asked questions"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("search", {
							role: "search",
							className: "relative mb-8 block",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									htmlFor: "faq-search",
									className: "sr-only",
									children: "Search frequently asked questions"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "faq-search",
									type: "search",
									value: query,
									onChange: (e) => setQuery(e.target.value),
									placeholder: "Search questions — payments, prescriptions, privacy…",
									"aria-describedby": "faq-search-help faq-result-count",
									"aria-controls": "faq-results",
									className: "h-12 rounded-full border-border bg-card pl-11 text-sm"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									id: "faq-search-help",
									className: "sr-only",
									children: "Results update as you type. Use Tab to move between questions and Enter or Space to expand an answer."
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							id: "faq-result-count",
							role: "status",
							"aria-live": "polite",
							"aria-atomic": "true",
							className: "mb-4 text-xs font-medium text-muted-foreground",
							children: [
								"Showing ",
								results.length,
								" of ",
								FAQS.length,
								" questions",
								query.trim() ? ` matching “${query.trim()}”` : ""
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							id: "faq-results",
							"aria-labelledby": "faq-result-count",
							children: results.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground",
								children: [
									"No questions match “",
									query,
									"”. Try a different word, or",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/contact",
										className: "underline underline-offset-2",
										children: "contact our support team"
									}),
									"."
								]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Accordion, {
								type: "single",
								collapsible: true,
								className: "space-y-3",
								children: results.map((f) => {
									const id = f.q.toLowerCase().replace(/[^a-z0-9]+/gu, "-").replace(/(^-|-$)/gu, "");
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AccordionItem, {
										value: id,
										className: "rounded-2xl border border-border bg-card px-5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccordionTrigger, {
											id: `faq-trigger-${id}`,
											className: "text-left text-base font-semibold text-primary hover:no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-md",
											children: f.q
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccordionContent, {
											role: "region",
											"aria-labelledby": `faq-trigger-${id}`,
											className: "text-sm text-muted-foreground leading-relaxed",
											children: f.a
										})]
									}, f.q);
								})
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-14 rounded-3xl bg-brand-navy text-brand-navy-foreground p-8 text-center",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "text-2xl font-extrabold",
									children: "Still have a question?"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-brand-navy-foreground/80 text-sm",
									children: "Reach our team at danlogicwebsolutions@dcoramed.com or open your portal to get started."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-6 flex flex-wrap justify-center gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										asChild: true,
										size: "lg",
										className: "rounded-full px-8 bg-brand-navy-foreground text-brand-navy-deep hover:bg-brand-navy-foreground/90 font-semibold",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
											to: "/contact",
											children: ["Contact support ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, {
												className: "h-5 w-5",
												"aria-hidden": "true"
											})]
										})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										asChild: true,
										size: "lg",
										variant: "ghost",
										className: "rounded-full px-8 text-brand-navy-foreground hover:bg-brand-navy-foreground/10 font-semibold",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
											to: "/auth",
											children: "D-Coramed Portal"
										})
									})]
								})
							]
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFooter, {})
		]
	});
}
//#endregion
export { Faq as component };
