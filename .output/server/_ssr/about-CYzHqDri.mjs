import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { E as Target, H as ShieldCheck, Wn as CircleCheck, ur as Building2, wn as Eye } from "../_libs/lucide-react.mjs";
import { i as SiteFooter } from "./site-header-CPjR2Uvi.mjs";
import { n as PublicNav, r as TrustBadges, t as PublicHero } from "./public-nav-DIH5QACR.mjs";
import { t as public_team_default } from "./public-team-IIn1A3fu.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/about-CYzHqDri.js
var import_jsx_runtime = require_jsx_runtime();
var public_doctor_portrait_default = "/assets/public-doctor-portrait-BG529G6O.jpg";
var GOALS = [
	"Provide fast and secure online medical consultations",
	"Empower doctors and pharmacies with digital tools",
	"Ensure every patient has easy access to verified healthcare professionals",
	"Maintain the highest standards of data privacy and medical compliance",
	"Continuously improve healthcare delivery through technology"
];
function About() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-brand-cream flex flex-col",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicNav, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicHero, {
				eyebrow: "About us",
				title: "Healthcare built around every Nigerian",
				subtitle: "D-Coramed is an independent telemedicine marketplace by Dan Logic Web Solutions, connecting patients with MDCN-verified doctors, pharmacies, laboratories and hospitals.",
				image: public_team_default,
				imageAlt: "Nigerian medical team of doctors and nurses in a modern hospital"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrustBadges, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: "bg-background",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto max-w-7xl px-4 sm:px-6 py-20 grid lg:grid-cols-2 gap-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
						className: "rounded-3xl bg-card border border-border p-8 shadow-soft",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-12 w-12 rounded-2xl bg-brand-navy text-brand-navy-foreground grid place-items-center mb-5",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Target, { className: "h-6 w-6" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-2xl font-extrabold text-primary",
								children: "Our Mission"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-3 text-muted-foreground leading-relaxed",
								children: "To make quality healthcare accessible, affordable, and convenient for every Nigerian by connecting patients, doctors, pharmacies, and healthcare providers through a secure and reliable telemedicine platform."
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
						className: "rounded-3xl bg-card border border-border p-8 shadow-soft",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-12 w-12 rounded-2xl bg-accent text-accent-foreground grid place-items-center mb-5",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "h-6 w-6" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-2xl font-extrabold text-primary",
								children: "Our Vision"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-3 text-muted-foreground leading-relaxed",
								children: "To become Nigeria’s most trusted digital healthcare platform where patients receive care anytime, anywhere, and healthcare providers grow their practice through technology."
							})
						]
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: "bg-brand-navy text-brand-navy-foreground",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto max-w-7xl px-4 sm:px-6 py-20 grid lg:grid-cols-[0.9fr_1.1fr] gap-12 items-center",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "relative overflow-hidden rounded-3xl border border-white/15",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: public_doctor_portrait_default,
							alt: "Nigerian doctor in a white coat with a stethoscope",
							loading: "lazy",
							width: 1200,
							height: 1504,
							className: "h-full w-full object-cover"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] uppercase tracking-[0.22em] text-brand-gold font-bold",
							children: "What drives us"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight",
							children: "Our Goals"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-8 space-y-4",
							children: GOALS.map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex gap-3 items-start rounded-2xl border border-white/10 bg-white/[0.06] p-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-5 w-5 text-brand-gold shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-sm sm:text-base text-brand-navy-foreground/90 leading-relaxed",
									children: g
								})]
							}, g))
						})
					] })]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: "bg-background",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto max-w-7xl px-4 sm:px-6 py-20 grid md:grid-cols-2 gap-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-3xl border border-border bg-card p-8",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-7 w-7 text-accent mb-4" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-xl font-bold text-primary",
								children: "Compliance first"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-sm text-muted-foreground leading-relaxed",
								children: "Every practitioner is checked against MDCN registration, and all personal health data is handled under the Nigeria Data Protection Act 2023 (NDPC/DCP/12884)."
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-3xl border border-border bg-card p-8",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Building2, { className: "h-7 w-7 text-accent mb-4" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-xl font-bold text-primary",
								children: "Independently operated"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-sm text-muted-foreground leading-relaxed",
								children: "D-Coramed is owned and operated by Dan Logic Web Solutions, a CAC-registered Nigerian business (BNR: 9473019), providing the secure infrastructure behind every consultation."
							})
						]
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFooter, {})
		]
	});
}
//#endregion
export { About as component };
