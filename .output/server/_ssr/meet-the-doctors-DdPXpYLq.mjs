import { i as __toESM } from "../_runtime.mjs";
import { C as useNavigate, x as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { D as Stethoscope, O as Star, Ot as MapPin, Zn as Building2, mr as ArrowRight, z as Share2 } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { n as listPublicProviders, t as listPublicHospitals } from "./public-directory.functions-DLQs50DF.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/meet-the-doctors-DdPXpYLq.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var NGN = new Intl.NumberFormat("en-NG", {
	style: "currency",
	currency: "NGN",
	maximumFractionDigits: 0
});
function ShareButton({ provider }) {
	const url = `${typeof window !== "undefined" ? window.location.origin : "https://dcoramed.com"}/p/${provider.id}`;
	async function onShare(e) {
		e.preventDefault();
		e.stopPropagation();
		const nav = navigator;
		if (nav.share) try {
			await nav.share({
				title: `Book ${provider.fullName} on D-Coramed`,
				text: `Book a consultation with ${provider.fullName} on D-Coramed.`,
				url
			});
			return;
		} catch {}
		try {
			await navigator.clipboard.writeText(url);
			toast.success("Profile link copied — share it with anyone.");
		} catch {
			toast.error("Could not copy the link.");
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		onClick: onShare,
		"aria-label": `Share ${provider.fullName}'s profile`,
		className: "absolute right-3 top-3 rounded-full border border-border bg-background/90 p-2 text-muted-foreground shadow-sm transition hover:text-primary",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, {
			className: "h-4 w-4",
			"aria-hidden": "true"
		})
	});
}
function MeetTheDoctors() {
	const fetchProviders = useServerFn(listPublicProviders);
	const fetchHospitals = useServerFn(listPublicHospitals);
	const [providers, setProviders] = (0, import_react.useState)(null);
	const [hospitals, setHospitals] = (0, import_react.useState)([]);
	const [tab, setTab] = (0, import_react.useState)("all");
	const navigate = useNavigate();
	(0, import_react.useEffect)(() => {
		let alive = true;
		fetchProviders().then((rows) => {
			if (alive) setProviders(rows);
		}).catch(() => {
			if (alive) setProviders([]);
		});
		fetchHospitals().then((rows) => {
			if (alive) setHospitals(rows);
		}).catch(() => {
			if (alive) setHospitals([]);
		});
		return () => {
			alive = false;
		};
	}, []);
	if (providers && providers.length === 0 && hospitals.length === 0) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: "bg-background border-t border-border",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-6xl px-4 py-16 sm:py-24",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "text-center max-w-2xl mx-auto",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] uppercase tracking-[0.25em] text-muted-foreground",
						children: "Meet the Doctors"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-primary",
						children: "Browse Verified Doctors, Nurses & Hospitals"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 text-muted-foreground",
						children: "Every doctor, nurse, hospital, pharmacy and laboratory below has been vetted and approved by our compliance team."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-5 inline-flex gap-1 bg-muted p-1 rounded-full",
						children: [
							"all",
							"doctors",
							"hospitals"
						].map((tt) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => setTab(tt),
							className: `px-4 py-1.5 rounded-full text-sm capitalize ${tab === tt ? "bg-primary text-white font-semibold" : "text-muted-foreground"}`,
							children: [
								tt,
								" ",
								tt === "all" ? `(${(providers?.length ?? 0) + hospitals.length})` : tt === "doctors" ? `(${providers?.length ?? 0})` : `(${hospitals.length})`
							]
						}, tt))
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3",
				children: [(tab === "all" || tab === "hospitals") && hospitals.map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: "relative rounded-2xl border border-border bg-card p-6 text-center shadow-sm transition hover:shadow-md",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mx-auto h-20 w-20 overflow-hidden rounded-full bg-secondary flex items-center justify-center",
							children: h.logoUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: h.logoUrl,
								alt: h.name,
								className: "h-full w-full object-cover",
								loading: "lazy",
								onError: (e) => {
									e.target.style.display = "none";
								}
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Building2, {
								className: "h-8 w-8 text-primary/60",
								"aria-hidden": "true"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "mt-4 text-lg font-semibold text-primary",
							children: h.name
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 inline-block rounded-full border border-border bg-secondary/60 px-2.5 py-0.5 text-[11px] font-medium text-primary",
							children: "Hospital"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-1 text-sm text-muted-foreground flex items-center justify-center gap-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-3 w-3" }), h.city || "Nigeria"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-muted-foreground line-clamp-2",
							children: h.about || "Verified hospital — book online consultation."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-3 text-xl font-bold text-primary",
							children: [NGN.format(Math.round(h.feeKobo / 100)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs font-normal text-muted-foreground",
								children: " / consultation"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2 mt-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								variant: "outline",
								className: "rounded-xl flex-1",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: "/hospital/$slug",
									params: { slug: h.slug },
									children: ["View Profile ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" })]
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								className: "rounded-xl flex-1 bg-[#00A69C] hover:bg-[#00857D]",
								onClick: () => navigate({
									to: "/booking",
									search: { hospital: h.id }
								}),
								children: "Book"
							})]
						})
					]
				}, `h-${h.id}`)), (tab === "all" || tab === "doctors") && (!providers ? Array.from({ length: 3 }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-64 rounded-2xl border border-border bg-muted/40 animate-pulse" }, i)) : providers.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: "relative rounded-2xl border border-border bg-card p-6 text-center shadow-sm transition hover:shadow-md",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShareButton, { provider: p }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mx-auto h-20 w-20 overflow-hidden rounded-full bg-secondary flex items-center justify-center",
							children: p.photoUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: p.photoUrl,
								alt: `Portrait of ${p.fullName}`,
								className: "h-full w-full object-cover",
								loading: "lazy"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stethoscope, {
								className: "h-8 w-8 text-primary/60",
								"aria-hidden": "true"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "mt-4 text-lg font-semibold text-primary",
							children: p.fullName
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 inline-block rounded-full border border-border bg-secondary/60 px-2.5 py-0.5 text-[11px] font-medium text-primary",
							children: p.roleLabel
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-muted-foreground",
							children: p.specialty
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-2 flex items-center justify-center gap-1 text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "flex",
									"aria-hidden": "true",
									children: Array.from({ length: 5 }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: `h-3.5 w-3.5 ${i < Math.round(p.rating) ? "fill-brand-gold text-brand-gold" : "text-muted-foreground/40"}` }, i))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-medium text-primary",
									children: p.rating.toFixed(1)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-muted-foreground",
									children: [
										"(",
										p.reviews,
										")"
									]
								})
							]
						}),
						p.feeKobo > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-3 text-xl font-bold text-primary",
							children: [NGN.format(Math.round(p.feeKobo / 100)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs font-normal text-muted-foreground",
								children: " / session"
							})]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 text-sm font-medium text-muted-foreground",
							children: "Verified & approved"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2 mt-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								variant: "outline",
								className: "rounded-xl flex-1",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: "/p/$providerId",
									params: { providerId: p.id },
									children: ["View Profile ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, {
										className: "h-4 w-4",
										"aria-hidden": "true"
									})]
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								className: "rounded-xl flex-1 bg-[#00A69C] hover:bg-[#00857D]",
								onClick: () => navigate({
									to: "/booking",
									search: { provider: p.id }
								}),
								children: "Book"
							})]
						})
					]
				}, p.id)))]
			})]
		})
	});
}
//#endregion
export { MeetTheDoctors as t };
