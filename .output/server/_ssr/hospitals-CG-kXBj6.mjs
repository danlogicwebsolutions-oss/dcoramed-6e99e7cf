import { S as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { t as dcoramed_logo_default } from "./dcoramed-logo-5sBjv4JF.mjs";
import { $n as Check, Dr as ArrowRight, H as ShieldCheck } from "../_libs/lucide-react.mjs";
import { i as SiteFooter } from "./site-header-CPjR2Uvi.mjs";
import { n as PublicNav, r as TrustBadges } from "./public-nav-DIH5QACR.mjs";
import { t as public_team_default } from "./public-team-IIn1A3fu.mjs";
import { n as FAQS, r as STATIONS, t as CLINIC } from "./hospitals-Ce5GYZH7.mjs";
import { t as MeetTheDoctors } from "./meet-the-doctors-DYyG45uh.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospitals-CG-kXBj6.js
var import_jsx_runtime = require_jsx_runtime();
var BENEFITS = [
	"One record per patient across every department",
	"Every action tied to the staff member who performed it",
	"Staff invited by email and locked to their job role",
	"NDPA-compliant storage, encrypted in transit and at rest",
	"Works on the phones and tablets your staff already carry"
];
function Hospitals() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-brand-cream text-brand-cream-foreground",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicNav, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: "pt-8 pb-14 sm:pb-20",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mx-auto max-w-7xl px-4 sm:px-6",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative overflow-hidden rounded-[2rem] bg-brand-navy text-brand-navy-foreground",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: public_team_default,
								alt: "Hospital clinical team on duty",
								loading: "lazy",
								className: "absolute inset-0 h-full w-full object-cover opacity-25"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-gradient-to-r from-brand-navy via-brand-navy/90 to-brand-navy/50" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative max-w-3xl px-5 py-12 sm:px-10 sm:py-16 lg:px-14 lg:py-24",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: dcoramed_logo_default,
										alt: "D-Coramed",
										className: "h-14 w-14 object-contain"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-6 text-[11px] font-bold uppercase tracking-[0.22em] text-brand-gold",
										children: "Hospital portal"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
										className: "mt-4 text-3xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl",
										children: "Run your whole hospital on one connected workflow"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-5 text-base leading-relaxed text-brand-navy-foreground/85 sm:text-lg",
										children: "From the moment a patient walks in, D-Coramed carries them through reception, triage, the doctor, laboratory and radiology, pharmacy and billing — with every department seeing exactly what it needs and nothing more."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-8 flex flex-wrap gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											asChild: true,
											size: "lg",
											className: "rounded-full bg-brand-navy-foreground px-8 font-semibold text-brand-navy-deep hover:bg-brand-navy-foreground/90",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
												to: "/booking",
												search: { provider: void 0 },
												children: ["Book a consultation ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" })]
											})
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											asChild: true,
											size: "lg",
											variant: "ghost",
											className: "rounded-full px-8 font-semibold text-brand-navy-foreground hover:bg-brand-navy-foreground/10",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
												to: "/auth",
												children: "Hospital staff login"
											})
										})]
									})
								]
							})
						]
					})
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: "pb-16",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto max-w-7xl px-4 sm:px-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-2xl font-bold tracking-tight sm:text-3xl",
							children: "Every department, one patient journey"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 max-w-2xl text-sm text-muted-foreground sm:text-base",
							children: "Each station is its own workspace, and the patient moves between them automatically."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3",
							children: STATIONS.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl border border-brand-cream-foreground/10 bg-background p-6 shadow-sm",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(s.icon, { className: "h-6 w-6 text-primary" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "mt-4 text-lg font-semibold",
										children: s.title
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-2 text-sm leading-relaxed text-muted-foreground",
										children: s.body
									})
								]
							}, s.title))
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: "pb-16",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border border-brand-cream-foreground/10 bg-background p-7",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-xl font-bold sm:text-2xl",
							children: "Built for Nigerian hospitals"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-5 space-y-3",
							children: BENEFITS.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex gap-3 text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "mt-0.5 h-4 w-4 shrink-0 text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: b })]
							}, b))
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl bg-brand-navy p-7 text-brand-navy-foreground",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-7 w-7 text-brand-gold" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "mt-4 text-xl font-bold sm:text-2xl",
								children: "Bring your hospital on board"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-3 text-sm leading-relaxed text-brand-navy-foreground/85",
								children: "A hospital administrator creates the hospital, adds departments and invites each staff member by email. Everyone signs in with their own account and lands directly on the workstation for their job role."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-6 flex flex-wrap gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									asChild: true,
									className: "rounded-full bg-brand-navy-foreground px-6 font-semibold text-brand-navy-deep hover:bg-brand-navy-foreground/90",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/auth",
										children: "Create your hospital"
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									asChild: true,
									variant: "ghost",
									className: "rounded-full px-6 text-brand-navy-foreground hover:bg-brand-navy-foreground/10",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/contact",
										children: "Talk to our team"
									})
								})]
							})
						]
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: "pb-16",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mx-auto max-w-7xl px-4 sm:px-6",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border border-brand-cream-foreground/10 bg-background p-7",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
								className: "text-xl font-bold sm:text-2xl",
								children: ["Visit ", CLINIC.name]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("address", {
								className: "mt-3 not-italic text-sm leading-relaxed text-muted-foreground",
								children: [
									CLINIC.street,
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
									CLINIC.area,
									", ",
									CLINIC.region,
									" State, Nigeria",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
										href: `tel:${CLINIC.phone}`,
										className: "font-semibold text-primary hover:underline",
										children: CLINIC.phoneDisplay
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-3 text-sm text-muted-foreground",
								children: "Consultations, nursing and triage, laboratory and radiology, pharmacy and billing — all under one roof, with your record following you from desk to desk."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-5 flex flex-wrap gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									asChild: true,
									className: "rounded-full px-6 font-semibold",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
										to: "/booking",
										search: { provider: void 0 },
										children: ["Book at ", CLINIC.name]
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									asChild: true,
									variant: "outline",
									className: "rounded-full px-6 font-semibold",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
										to: "/vicar-hospital",
										children: [
											"Visit the ",
											CLINIC.name,
											" website"
										]
									})
								})]
							})
						]
					})
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MeetTheDoctors, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: "py-16",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto max-w-3xl px-4 sm:px-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-2xl font-bold tracking-tight sm:text-3xl",
							children: "Hospital questions, answered"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
							className: "mt-8 space-y-5",
							children: FAQS.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl border border-brand-cream-foreground/10 bg-background p-6",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
									className: "text-base font-semibold",
									children: f.q
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
									className: "mt-2 text-sm leading-relaxed text-muted-foreground",
									children: f.a
								})]
							}, f.q))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-8 flex flex-wrap gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								size: "lg",
								className: "rounded-full px-8 font-semibold",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: "/booking",
									search: { provider: void 0 },
									children: ["Book an appointment ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" })]
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								size: "lg",
								variant: "outline",
								className: "rounded-full px-8 font-semibold",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/auth",
									children: "Open the hospital portal"
								})
							})]
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: "pb-16",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mx-auto max-w-7xl px-4 sm:px-6",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrustBadges, {})
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFooter, {})
		]
	});
}
//#endregion
export { Hospitals as component };
