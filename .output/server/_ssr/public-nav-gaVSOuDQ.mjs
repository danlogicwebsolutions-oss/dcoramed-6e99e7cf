import { i as __toESM } from "../_runtime.mjs";
import { x as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { t as dcoramed_logo_default } from "./dcoramed-logo-5sBjv4JF.mjs";
import { Et as Menu, L as ShieldCheck, Mt as Lock, lr as BadgeCheck, mr as ArrowRight, n as X } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/public-nav-gaVSOuDQ.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var PUBLIC_NAV = [
	{
		label: "Home",
		to: "/"
	},
	{
		label: "About Us",
		to: "/about"
	},
	{
		label: "Services",
		to: "/services"
	},
	{
		label: "Hospitals",
		to: "/hospitals"
	},
	{
		label: "FAQ",
		to: "/faq"
	},
	{
		label: "Contact",
		to: "/contact"
	},
	{
		label: "Compliance",
		to: "/privacy-and-terms-and-compliance"
	}
];
function PublicNav({ clientLabel, brandName = "D-CORAMED" }) {
	const [open, setOpen] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
		className: "sticky top-0 z-40 bg-brand-cream/90 backdrop-blur-xl text-brand-cream-foreground border-b border-brand-cream-foreground/10",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto max-w-7xl px-4 sm:px-6 h-20 flex items-center justify-between gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/",
						className: "flex min-w-0 items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: dcoramed_logo_default,
							alt: "D-Coramed",
							className: "h-10 w-10 shrink-0 object-contain sm:h-11 sm:w-11"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0 leading-tight",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "truncate font-extrabold tracking-tight text-base sm:text-lg",
								children: brandName
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-[9px] uppercase tracking-[0.18em] opacity-70",
								children: "Your Health… We Care"
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
						className: "hidden lg:flex items-center gap-1",
						children: PUBLIC_NAV.map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: n.to,
							activeOptions: { exact: n.to === "/" },
							activeProps: { className: "bg-brand-cream-foreground/[0.09] shadow-inner" },
							className: "px-5 py-2.5 rounded-full text-sm font-medium transition hover:bg-brand-cream-foreground/[0.06]",
							children: n.label
						}, n.label))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "hidden lg:flex shrink-0 items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							variant: "ghost",
							className: "rounded-full px-5",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/auth",
								children: "Login"
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							className: "rounded-full px-6 bg-brand-navy-deep text-brand-navy-foreground hover:bg-brand-navy",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/auth",
								children: "D-Coramed Portal"
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "ghost",
						size: "icon",
						onClick: () => setOpen((v) => !v),
						"aria-label": open ? "Close menu" : "Open menu",
						"aria-expanded": open,
						className: "lg:hidden h-10 w-10 shrink-0 grid place-items-center rounded-full hover:bg-brand-cream-foreground/[0.07]",
						children: open ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-5 w-5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Menu, { className: "h-5 w-5" })
					})
				]
			}),
			clientLabel && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "border-t border-border bg-secondary/40 px-4 py-2 text-center text-xs font-medium text-primary",
				children: ["Client: ", clientLabel]
			}),
			open && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "lg:hidden border-t border-brand-cream-foreground/10 px-4 pb-4 pt-2 space-y-1",
				children: [PUBLIC_NAV.map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: n.to,
					onClick: () => setOpen(false),
					className: "block px-4 py-2.5 rounded-xl text-sm hover:bg-brand-cream-foreground/[0.07]",
					children: n.label
				}, n.label)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col gap-2 pt-2 sm:flex-row",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "outline",
						className: "flex-1 rounded-full",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/auth",
							children: "Login"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						className: "flex-1 rounded-full bg-brand-navy-deep text-brand-navy-foreground",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/auth",
							children: "D-Coramed Portal"
						})
					})]
				})]
			})
		]
	});
}
function PublicHero({ eyebrow, title, subtitle, image, imageAlt, showCtas = true }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: "bg-brand-cream pt-8 pb-14 sm:pb-20",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mx-auto max-w-7xl px-4 sm:px-6",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative overflow-hidden rounded-[2rem] bg-brand-navy text-brand-navy-foreground",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: image,
						alt: imageAlt,
						loading: "lazy",
						className: "absolute inset-0 h-full w-full object-cover opacity-25"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-gradient-to-r from-brand-navy via-brand-navy/90 to-brand-navy/50" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative px-5 sm:px-10 lg:px-14 py-12 sm:py-16 lg:py-24 max-w-3xl",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] font-bold uppercase tracking-[0.22em] text-brand-gold",
								children: eyebrow
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "mt-4 text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08]",
								children: title
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-5 text-base sm:text-lg leading-relaxed text-brand-navy-foreground/85",
								children: subtitle
							}),
							showCtas && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-8 flex flex-wrap gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									asChild: true,
									size: "lg",
									className: "rounded-full px-8 bg-brand-navy-foreground text-brand-navy-deep hover:bg-brand-navy-foreground/90 font-semibold",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
										to: "/auth",
										children: ["D-Coramed Portal ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" })]
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									asChild: true,
									size: "lg",
									variant: "ghost",
									className: "rounded-full px-8 text-brand-navy-foreground hover:bg-brand-navy-foreground/10 font-semibold",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/auth",
										children: "Login"
									})
								})]
							})
						]
					})
				]
			})
		})
	});
}
/** Legal/compliance trust indicators shared by every public page. */
var TRUST_BADGES = [
	{
		icon: BadgeCheck,
		label: "MDCN-verified doctors",
		detail: "Every practitioner's licence is reviewed before approval"
	},
	{
		icon: ShieldCheck,
		label: "NDPA-compliant",
		detail: "Registered with the NDPC · NDPC/DCP/12884"
	},
	{
		icon: Lock,
		label: "Encrypted end to end",
		detail: "Consultations and records encrypted in transit and at rest"
	}
];
function TrustBadges({ tone = "light" }) {
	const dark = tone === "dark";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: dark ? "bg-brand-navy text-brand-navy-foreground" : "bg-background border-y border-border",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mx-auto max-w-7xl px-4 sm:px-6 py-10 grid gap-4 sm:grid-cols-3",
			children: TRUST_BADGES.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `flex min-w-0 items-start gap-3 rounded-2xl p-4 ${dark ? "bg-white/[0.06] border border-white/10" : "bg-card border border-border shadow-soft"}`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(b.icon, { className: `h-5 w-5 shrink-0 mt-0.5 ${dark ? "text-brand-gold" : "text-accent"}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: `text-sm font-bold ${dark ? "" : "text-primary"}`,
						children: b.label
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: `mt-1 text-xs leading-relaxed ${dark ? "text-brand-navy-foreground/75" : "text-muted-foreground"}`,
						children: b.detail
					})]
				})]
			}, b.label))
		})
	});
}
//#endregion
export { PublicNav as n, TrustBadges as r, PublicHero as t };
