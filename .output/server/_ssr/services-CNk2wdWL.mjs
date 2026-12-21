import { x as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { D as Stethoscope, L as ShieldCheck, Un as Check, Zn as Building2, mr as ArrowRight, st as Pill, tn as HeartPulse } from "../_libs/lucide-react.mjs";
import { t as SiteFooter } from "./site-header-DI9Piwuu.mjs";
import { n as PublicNav, r as TrustBadges, t as PublicHero } from "./public-nav-gaVSOuDQ.mjs";
import { i as TabsTrigger, n as TabsContent, r as TabsList, t as Tabs } from "./tabs-17BonmaC.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/services-CNk2wdWL.js
var import_jsx_runtime = require_jsx_runtime();
var public_telemedicine_default = "/assets/public-telemedicine-CjhdeP_S.jpg";
var public_pharmacy_default = "/assets/public-pharmacy-Y0JQk-LI.jpg";
var GROUPS = [
	{
		key: "patients",
		tab: "Patients",
		blurb: "See a verified doctor from anywhere in Nigeria, and keep every prescription, record and result in one encrypted place.",
		icon: HeartPulse,
		title: "For Patients",
		items: [
			"Book online video consultations with verified doctors",
			"Receive e-prescriptions",
			"Access and download medical records",
			"Order medicines for home delivery",
			"Secure and private consultations"
		]
	},
	{
		key: "doctors",
		tab: "Doctors",
		blurb: "Run a digital practice with managed availability, encrypted consultations and automatic Paystack settlements.",
		icon: Stethoscope,
		title: "For Doctors",
		items: [
			"Conduct online consultations",
			"Manage appointments and availability",
			"Issue digital prescriptions",
			"Earn from telemedicine services",
			"Grow your patient base"
		]
	},
	{
		key: "pharmacies",
		tab: "Pharmacies",
		blurb: "Receive prescriptions the moment they are issued, fulfil them and track delivery through to the patient.",
		icon: Pill,
		title: "For Pharmacies",
		items: [
			"Receive digital prescriptions instantly",
			"Process and fulfill medication orders",
			"Manage deliveries",
			"Expand customer reach"
		]
	},
	{
		key: "hospitals",
		tab: "Hospitals & Nurses",
		blurb: "Extend your facility beyond its walls with remote patient support and coordinated referrals.",
		icon: Building2,
		title: "For Hospitals & Nurses",
		items: [
			"Partner with the platform",
			"Offer remote patient support",
			"Improve care coordination"
		]
	},
	{
		key: "hmos",
		tab: "HMOs",
		blurb: "Add telemedicine to your health plans, cut operational cost and give enrollees faster access to care.",
		icon: ShieldCheck,
		title: "For HMOs",
		items: [
			"Integrate telemedicine into your plans",
			"Reduce operational costs",
			"Give members faster access to care"
		]
	}
];
function Services() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-brand-cream flex flex-col",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicNav, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicHero, {
				eyebrow: "Our services",
				title: "One secure platform for every part of care",
				subtitle: "Whether you are a patient, a doctor, a pharmacy, a hospital or a health plan, D-Coramed gives you the tools to deliver and receive care with confidence.",
				image: public_telemedicine_default,
				imageAlt: "Nigerian doctor conducting a telemedicine video consultation"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrustBadges, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: "bg-background",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto max-w-7xl px-4 sm:px-6 py-16 sm:py-20",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "max-w-2xl",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] uppercase tracking-[0.22em] text-accent font-bold",
							children: "What we offer"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "mt-3 text-3xl sm:text-4xl font-extrabold text-primary tracking-tight",
							children: "Choose the part of care you belong to"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tabs, {
						defaultValue: GROUPS[0].key,
						className: "mt-10",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsList, {
							className: "flex h-auto w-full flex-wrap justify-start gap-2 rounded-2xl bg-card p-2 border border-border",
							children: GROUPS.map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
								value: g.key,
								className: "rounded-xl px-4 py-2.5 text-sm font-semibold data-[state=active]:bg-brand-navy data-[state=active]:text-brand-navy-foreground",
								children: g.tab
							}, g.key))
						}), GROUPS.map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
							value: g.key,
							className: "mt-8",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("article", {
								className: "rounded-3xl bg-card border border-border p-7 sm:p-10 shadow-soft",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid gap-8 lg:grid-cols-[0.9fr_1.1fr]",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "h-12 w-12 rounded-2xl bg-brand-navy text-brand-navy-foreground grid place-items-center mb-5",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(g.icon, { className: "h-6 w-6" })
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
												className: "text-2xl font-extrabold text-primary tracking-tight",
												children: g.title
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "mt-3 text-muted-foreground leading-relaxed",
												children: g.blurb
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												asChild: true,
												className: "mt-7 rounded-full px-7 bg-brand-navy-deep text-brand-navy-foreground hover:bg-brand-navy font-semibold",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
													to: "/auth",
													children: ["D-Coramed Portal ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" })]
												})
											})
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
										className: "grid gap-3 sm:grid-cols-2 content-start",
										children: g.items.map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
											className: "flex gap-2.5 items-start rounded-2xl border border-border bg-background p-4 text-sm text-muted-foreground leading-relaxed",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-4 w-4 text-accent shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "min-w-0",
												children: i
											})]
										}, i))
									})]
								})
							})
						}, g.key))]
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: "bg-brand-navy text-brand-navy-foreground",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto max-w-7xl px-4 sm:px-6 py-20 grid lg:grid-cols-2 gap-12 items-center",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-3xl sm:text-4xl font-extrabold tracking-tight",
							children: "Medicines delivered, records kept safe"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-4 text-brand-navy-foreground/80 leading-relaxed",
							children: "Prescriptions issued in your consultation are routed instantly to a partner pharmacy for fulfilment and delivery, while every clinical document stays in your encrypted D-Coramed record."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							size: "lg",
							className: "mt-8 rounded-full px-8 bg-brand-navy-foreground text-brand-navy-deep hover:bg-brand-navy-foreground/90 font-semibold",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/auth",
								children: ["Open the D-Coramed Portal ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-5 w-5" })]
							})
						})
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "overflow-hidden rounded-3xl border border-white/15",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: public_pharmacy_default,
							alt: "Pharmacist packing a medication delivery order",
							loading: "lazy",
							width: 1200,
							height: 912,
							className: "h-full w-full object-cover"
						})
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFooter, {})
		]
	});
}
//#endregion
export { Services as component };
