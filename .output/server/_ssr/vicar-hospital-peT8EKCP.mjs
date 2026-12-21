import { x as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { Dn as Clock, Ot as MapPin, ct as Phone, kt as Mail, mr as ArrowRight } from "../_libs/lucide-react.mjs";
import { t as SiteFooter } from "./site-header-DI9Piwuu.mjs";
import { n as PublicNav, r as TrustBadges } from "./public-nav-gaVSOuDQ.mjs";
import { t as public_team_default } from "./public-team-IIn1A3fu.mjs";
import { t as CLINIC_CONTACT } from "./clinic-contact-B4Sxrsfh.mjs";
import { t as MeetTheDoctors } from "./meet-the-doctors-DdPXpYLq.mjs";
import { t as SERVICES } from "./vicar-hospital-DD5J1XWb.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/vicar-hospital-peT8EKCP.js
var import_jsx_runtime = require_jsx_runtime();
var HOURS = [
	{
		d: "Monday – Friday",
		h: "8:00 am – 8:00 pm"
	},
	{
		d: "Saturday",
		h: "9:00 am – 6:00 pm"
	},
	{
		d: "Sunday",
		h: "10:00 am – 4:00 pm"
	},
	{
		d: "Emergencies",
		h: "24 hours, by phone"
	}
];
function VicarHospitalPage() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicNav, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "relative overflow-hidden bg-primary text-primary-foreground",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: public_team_default,
					alt: "",
					"aria-hidden": "true",
					className: "absolute inset-0 h-full w-full object-cover opacity-20"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative mx-auto max-w-6xl px-4 sm:px-6 py-20",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] uppercase tracking-[0.22em] font-bold text-accent",
							children: "Kabayi, Mararaba · Nasarawa"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "mt-3 text-4xl sm:text-5xl font-extrabold tracking-tight text-balance",
							children: "Vicar Hospital — everyday care for your family"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-4 max-w-2xl text-primary-foreground/85",
							children: "Consultation, nursing, laboratory and pharmacy under one roof, with your records, results and bills available on your phone through D-Coramed."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-8 flex flex-wrap gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								size: "lg",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: "/auth",
									children: ["Book an appointment ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "ml-2 h-4 w-4" })]
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								size: "lg",
								variant: "secondary",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
									href: `tel:${CLINIC_CONTACT.phone}`,
									children: ["Call ", CLINIC_CONTACT.phoneDisplay]
								})
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-8",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrustBadges, {})
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mx-auto max-w-6xl px-4 sm:px-6 py-16",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-3xl font-extrabold text-primary tracking-tight",
					children: "Our services"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-5",
					children: SERVICES.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border border-border bg-card p-6",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-11 w-11 rounded-xl bg-primary/5 border border-primary/15 flex items-center justify-center",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(s.i, { className: "h-5 w-5 text-primary" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "mt-4 font-bold text-primary",
								children: s.t
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1.5 text-sm text-muted-foreground",
								children: s.d
							})
						]
					}, s.t))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: "border-y border-border bg-muted/30",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto max-w-6xl px-4 sm:px-6 py-16 grid md:grid-cols-2 gap-10",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "text-2xl font-extrabold text-primary tracking-tight flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "h-5 w-5" }), " Opening hours"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
						className: "mt-5 divide-y divide-border rounded-2xl border border-border bg-card",
						children: HOURS.map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between px-5 py-3.5 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
								className: "font-semibold text-primary",
								children: h.d
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
								className: "text-muted-foreground",
								children: h.h
							})]
						}, h.d))
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "text-2xl font-extrabold text-primary tracking-tight flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-5 w-5" }), " Find us"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("address", {
							className: "mt-5 not-italic text-sm leading-relaxed text-muted-foreground rounded-2xl border border-border bg-card p-5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-semibold text-primary",
									children: CLINIC_CONTACT.name
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-1",
									children: CLINIC_CONTACT.street
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									CLINIC_CONTACT.area,
									", ",
									CLINIC_CONTACT.region,
									" State, Nigeria"
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-4 flex flex-col gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
										className: "inline-flex items-center gap-2 text-primary font-semibold",
										href: `tel:${CLINIC_CONTACT.phone}`,
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, { className: "h-4 w-4" }),
											" ",
											CLINIC_CONTACT.phoneDisplay
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
										className: "inline-flex items-center gap-2 text-primary font-semibold",
										href: `mailto:${CLINIC_CONTACT.email}`,
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "h-4 w-4" }),
											" ",
											CLINIC_CONTACT.email
										]
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							className: "mt-5",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/auth",
								children: ["Book an appointment ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "ml-2 h-4 w-4" })]
							})
						})
					] })]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MeetTheDoctors, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: "mx-auto max-w-6xl px-4 sm:px-6 py-16 text-center",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm text-muted-foreground",
					children: [
						"Vicar Hospital runs its reception, nursing, doctor, laboratory, pharmacy and billing desks on D-Coramed.",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/hospitals",
							className: "font-semibold text-primary underline underline-offset-4",
							children: "See how the hospital portal works"
						}),
						"."
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFooter, {})
		]
	});
}
//#endregion
export { VicarHospitalPage as component };
