import { i as __toESM } from "../_runtime.mjs";
import { x as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { D as Stethoscope, Dt as Megaphone, L as ShieldCheck, O as Star, Pn as CircleCheck, Sn as CreditCard, T as Syringe, V as Server, Xn as Calculator, Zn as Building2, bt as Microscope, c as Video, d as Users, dn as FileCheckCorner, er as Boxes, i as Wind, in as FlaskConical, lr as BadgeCheck, mr as ArrowRight, nt as Quote, p as UserRound, qn as CalendarDays, sr as BedDouble, st as Pill, tn as HeartPulse, tt as Receipt, ur as Baby, wt as MessageSquareText, xr as Activity } from "../_libs/lucide-react.mjs";
import { t as SiteFooter } from "./site-header-DI9Piwuu.mjs";
import { n as PublicNav, r as TrustBadges } from "./public-nav-gaVSOuDQ.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { t as hero_consult_2_default } from "./hero-consult-2-Cxa_mtop.mjs";
import { a as DialogHeader, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-DIo89e4g.mjs";
import { n as submitSupportMessage } from "./support.functions-CyUhaq_v.mjs";
import { t as MeetTheDoctors } from "./meet-the-doctors-DdPXpYLq.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-OjMuWFuf.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** Patient and practitioner testimonials shown on the public landing page. */
var TESTIMONIALS = [
	{
		name: "Chiamaka Okafor",
		role: "Patient",
		city: "Lagos",
		quote: "My daughter had a night fever and every clinic was closed. A D-Coramed doctor saw us at 1am and the prescription reached our pharmacy before morning."
	},
	{
		name: "Dr. Emeka Nwosu",
		role: "General Practitioner",
		city: "Enugu",
		quote: "I now consult from my study between hospital shifts. Payments settle straight into my bank account — no chasing anybody for money."
	},
	{
		name: "Aisha Bello",
		role: "Patient",
		city: "Kano",
		quote: "I was managing my blood pressure alone for years. My D-Coramed doctor reviews my readings every month and adjusts my drugs. My BP is finally stable."
	},
	{
		name: "Tunde Adeyemi",
		role: "Patient",
		city: "Ibadan",
		quote: "No more three-hour queues. I booked at 8am, saw a doctor at 8:20am and was back at work before my first meeting."
	},
	{
		name: "Nurse Grace Ikpeme",
		role: "Registered Nurse",
		city: "Calabar",
		quote: "The platform respects nursing practice. I run follow-up and wound-care reviews, and everything I document stays in the patient's record."
	},
	{
		name: "Oluwaseun Adebayo",
		role: "Patient",
		city: "Abeokuta",
		quote: "My lab result was uploaded the same evening and my doctor explained every line on a video call. I have never felt this carried along."
	},
	{
		name: "Ifeoma Eze",
		role: "Patient",
		city: "Onitsha",
		quote: "As a new mother, driving out with a baby was torture. Paediatric advice on my phone changed everything for our family."
	},
	{
		name: "Pharm. Yusuf Danladi",
		role: "Community Pharmacist",
		city: "Abuja",
		quote: "Prescriptions arrive typed, signed and legible. Dispensing errors have practically disappeared in my pharmacy."
	},
	{
		name: "Blessing Ogundipe",
		role: "Patient",
		city: "Port Harcourt",
		quote: "I care for my elderly father from Port Harcourt while he lives in the village. We join the same consultation and I hear the doctor myself."
	},
	{
		name: "Dr. Fatima Suleiman",
		role: "Consultant Physician",
		city: "Kaduna",
		quote: "Verification was thorough — they checked my MDCN folio properly. That rigour is exactly why patients trust the platform."
	}
];
function Testimonials() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: "bg-brand-cream",
		"aria-labelledby": "testimonials-heading",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-7xl px-4 sm:px-6 py-20",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "max-w-2xl mx-auto text-center mb-12",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] uppercase tracking-[0.22em] text-accent font-bold",
						children: "Testimonials"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "testimonials-heading",
						className: "mt-3 text-3xl sm:text-4xl font-extrabold text-primary tracking-tight text-balance",
						children: "Trusted by patients and practitioners across Nigeria"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-muted-foreground mt-3",
						children: "Real stories from the people using D-Coramed every day."
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-5 md:grid-cols-2 lg:grid-cols-3",
				children: TESTIMONIALS.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("figure", {
					className: "h-full rounded-3xl bg-card border border-border p-6 shadow-soft flex flex-col",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Quote, {
							className: "h-6 w-6 text-accent",
							"aria-hidden": "true"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("blockquote", {
							className: "mt-3 text-sm leading-relaxed text-foreground/90 flex-1",
							children: [
								"“",
								t.quote,
								"”"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-4 flex items-center gap-1 text-brand-gold",
							"aria-label": "Rated 5 out of 5",
							children: Array.from({ length: 5 }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: "h-4 w-4 fill-current" }, i))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("figcaption", {
							className: "mt-3 border-t border-border pt-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "font-semibold text-primary text-sm",
								children: t.name
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-xs text-muted-foreground",
								children: [
									t.role,
									" · ",
									t.city
								]
							})]
						})
					]
				}, t.name))
			})]
		})
	});
}
var METRICS = [
	"24/7 care access",
	"MDCN-verified doctors",
	"NHIS / HMO vetting built in",
	"Oxygen & injection tracking",
	"Lab · Radiology · Pharmacy routing",
	"NDPA-compliant · NDPC/DCP/12884",
	"Real-time debt tracking",
	"36 states covered"
];
function MetricsTicker() {
	const line = METRICS.join("   •   ");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "bg-brand-navy-deep text-brand-navy-foreground overflow-hidden border-y border-white/10",
		role: "region",
		"aria-label": "Platform highlights",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "sr-only",
			children: line
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			"aria-hidden": true,
			className: "electric-marquee flex w-max gap-12 whitespace-nowrap py-3 text-sm font-semibold",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: line }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: line })]
		})]
	});
}
var DEMO_CONSENT = "I agree that D-Coramed may store these details and contact me about a demo, in line with the privacy policy.";
function DemoDialog({ open, onOpenChange }) {
	const send = useServerFn(submitSupportMessage);
	const [f, setF] = (0, import_react.useState)({
		name: "",
		hospital: "",
		email: "",
		phone: "",
		note: ""
	});
	const [busy, setBusy] = (0, import_react.useState)(false);
	async function submit(e) {
		e.preventDefault();
		if (f.name.trim().length < 2 || !f.hospital.trim() || !f.email.includes("@")) {
			toast.error("Enter your name, hospital and email");
			return;
		}
		setBusy(true);
		try {
			await send({ data: {
				fullName: f.name.trim(),
				email: f.email.trim(),
				phone: f.phone.trim(),
				topic: "provider_onboarding",
				message: `DEMO REQUEST — ${f.hospital.trim()}\n\n${f.note.trim() || "Please contact us to book a demo."}`,
				consent: true,
				consentText: DEMO_CONSENT,
				sourcePath: "/"
			} });
			toast.success("Thanks! We'll contact you to book your demo.");
			setF({
				name: "",
				hospital: "",
				email: "",
				phone: "",
				note: ""
			});
			onOpenChange(false);
		} catch (err) {
			toast.error(err instanceof Error ? err.message : "Could not send — please try again");
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "theme-electric",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Book a demo" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Tell us about your hospital and we'll show you D-Coramed live." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: submit,
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						placeholder: "Your name",
						value: f.name,
						onChange: (e) => setF({
							...f,
							name: e.target.value
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						placeholder: "Hospital name",
						value: f.hospital,
						onChange: (e) => setF({
							...f,
							hospital: e.target.value
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						type: "email",
						placeholder: "Email",
						value: f.email,
						onChange: (e) => setF({
							...f,
							email: e.target.value
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						placeholder: "Phone",
						value: f.phone,
						onChange: (e) => setF({
							...f,
							phone: e.target.value
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
						rows: 3,
						placeholder: "Which modules interest you? (optional)",
						value: f.note,
						onChange: (e) => setF({
							...f,
							note: e.target.value
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: DEMO_CONSENT
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						type: "submit",
						disabled: busy,
						className: "w-full rounded-full",
						children: [
							busy ? "Sending…" : "Request demo",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" })
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-center text-xs text-muted-foreground",
						children: ["Already a hospital? ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/auth",
							className: "font-semibold text-primary",
							children: "Hospital login"
						})]
					})
				]
			})]
		})
	});
}
var service_video_consults_default = "/assets/service-video-consults-j5L5G0_9.jpg";
var service_eprescriptions_default = "/assets/service-eprescriptions-BZOEelBV.jpg";
var service_lab_orders_default = "/assets/service-lab-orders-R7b69d7W.jpg";
var service_secure_payments_default = "/assets/service-secure-payments-CkVgGOV7.jpg";
var service_hmo_claims_default = "/assets/service-hmo-claims-CCHE-t-L.jpg";
var service_health_records_default = "/assets/service-health-records-BzAEpjJo.jpg";
var portal_card_patients_default = "/assets/portal-card-patients-BeKuLuUO.jpg";
var portal_card_doctors_default = "/assets/portal-card-doctors-BvpiLruV.jpg";
var portal_card_hospitals_default = "/assets/portal-card-hospitals-FDB2EhPd.jpg";
var portal_card_pharmacies_default = "/assets/portal-card-pharmacies-JtrV0BdH.jpg";
var portal_card_labs_default = "/assets/portal-card-labs-Brotvqvt.jpg";
var portal_card_admins_default = "/assets/portal-card-admins-C-GvJB5H.jpg";
var testimonialPhoto = { url: "/images/home-testimonial.jpg" };
var heroPromo = { url: "/images/hero-promo.jpg" };
function Landing() {
	const [demo, setDemo] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background text-foreground flex flex-col",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicNav, {
				brandName: "D-Coramed",
				clientLabel: "Vicar Hospital, Abuja"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hero, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VideoSection, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricsTicker, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HowItWorks, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ServicesStrip, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MeetTheDoctors, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Capabilities, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProviderJoin, { onDemo: () => setDemo(true) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PortalGrid, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrustBadges, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Quote$1, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Testimonials, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CtaBand, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "px-4 py-4 text-center text-sm text-muted-foreground",
				children: "D-Coramed SaaS is owned by the D-Coramed team. Vicar Hospital, Abuja is a client hospital."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFooter, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DemoDialog, {
				open: demo,
				onOpenChange: setDemo
			})
		]
	});
}
function Hero() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: "mx-auto w-full max-w-7xl px-4 sm:px-6 pt-10 pb-12 lg:pt-14",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid lg:grid-cols-2 gap-10 items-center",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "inline-block rounded-full bg-primary/10 px-4 py-1.5 text-xs sm:text-sm font-semibold uppercase tracking-wide text-primary",
					children: "Hospital records & online care"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-5 font-serif text-4xl sm:text-5xl xl:text-6xl font-bold leading-[1.05] text-primary text-balance",
					children: "D-Coramed — Hospital EHR for Nigeria"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-5 text-base sm:text-lg text-muted-foreground max-w-[52ch]",
					children: "Hospital teams, patient records, NHIS/HMO billing and online care in one platform. Connect with verified Nigerian doctors and nurses, at home or through your hospital."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm font-medium text-primary",
					children: "Powering Vicar Hospital and 50+ hospitals."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-7 flex flex-wrap gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						size: "lg",
						className: "rounded-xl bg-accent text-accent-foreground hover:bg-accent/90 font-semibold px-6",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/booking",
							search: {},
							children: ["Consult a Doctor Now ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" })]
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						size: "lg",
						variant: "outline",
						className: "rounded-xl border-primary text-primary font-semibold px-6",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							href: "#in-action",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, { className: "h-4 w-4" }), " See D-Coramed in Action"]
						})
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-foreground/80",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "inline-flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4 text-primary" }), " NDPC Compliant"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "inline-flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-4 w-4 text-primary" }), " Licensed Nigerian Doctors"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "inline-flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: "h-4 w-4 text-primary" }), " Trusted by 2,000+ patients"]
						})
					]
				})
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "overflow-hidden rounded-3xl border border-border shadow-soft",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: "/images/doctors-3.jpg",
					alt: "Three smiling D-Coramed Nigerian doctors in white coats",
					width: 1200,
					height: 600,
					className: "h-full w-full object-cover aspect-[2/1]",
					onError: (event) => {
						const image = event.currentTarget;
						if (image.getAttribute("src") === "/images/doctors-3.jpg") image.src = "/images/doctors-fallback.jpg";
					}
				})
			})]
		})
	});
}
function HowItWorks() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		id: "how-it-works",
		className: "mx-auto w-full max-w-7xl px-4 sm:px-6 py-12",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-3xl sm:text-4xl font-bold text-center text-primary",
				children: "How It Works"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-center text-muted-foreground mt-2",
				children: "Four simple steps to connect with a doctor and receive care"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-4",
				children: [
					{
						i: UserRound,
						t: "Sign Up & Create Profile",
						d: "Create your secure profile in minutes and share your medical history safely."
					},
					{
						i: CalendarDays,
						t: "Choose Doctor & Time",
						d: "Pick a verified doctor, add an optional nurse for vitals and choose a slot."
					},
					{
						i: Video,
						t: "Meet Your Doctor Online",
						d: "Connect face-to-face in an encrypted video room with a licensed doctor."
					},
					{
						i: Pill,
						t: "Get Prescription & Follow-up",
						d: "Receive your e-prescription, lab orders and follow-up care instantly."
					}
				].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-3 rounded-2xl border border-border bg-card p-5 shadow-soft",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "h-11 w-11 shrink-0 rounded-full bg-accent/40 text-primary grid place-items-center",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(s.i, { className: "h-5 w-5" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-bold text-primary",
						children: s.t
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground mt-1",
						children: s.d
					})] })]
				}, s.t))
			})
		]
	});
}
var PATIENT_FEATURES = [
	{
		i: Video,
		t: "Video consultations",
		d: "Encrypted video rooms with timed sessions and waiting-room queue."
	},
	{
		i: HeartPulse,
		t: "Nurse vitals add-on",
		d: "Book a verified nurse to record your vitals before the consult."
	},
	{
		i: Pill,
		t: "E-prescriptions",
		d: "Signed prescriptions with doctor name, license number and PDF download."
	},
	{
		i: FlaskConical,
		t: "Lab & imaging orders",
		d: "Structured results for tests, scans and X-rays straight to your record."
	},
	{
		i: MessageSquareText,
		t: "AI symptom checker",
		d: "Quick triage guidance before you book."
	},
	{
		i: CreditCard,
		t: "Secure payments & wallet",
		d: "Pay with Paystack, track receipts and retry failed payments."
	},
	{
		i: Users,
		t: "Family accounts",
		d: "Manage care for your loved ones from one account."
	},
	{
		i: FileCheckCorner,
		t: "Health records",
		d: "Notes, vitals, prescriptions and results kept in one secure place."
	}
];
var HOSPITAL_FEATURES = [
	{
		i: Users,
		t: "Reception & queue",
		d: "Patient registration, daily queue numbers and payment before vitals."
	},
	{
		i: Users,
		t: "IT Support",
		d: "Server management, patient & staff account reset, support chat."
	},
	{
		i: Stethoscope,
		t: "Doctor charting",
		d: "ICD-10 diagnoses, procedures, investigations and drug prescribing."
	},
	{
		i: Syringe,
		t: "Nursing, injections & IV",
		d: "Triage vitals, medication rounds and nursing records."
	},
	{
		i: BedDouble,
		t: "Admissions & wards",
		d: "Admit, monitor and discharge inpatients with ward census."
	},
	{
		i: Microscope,
		t: "Laboratory & radiology",
		d: "Worklists with structured results for labs, scans and X-rays."
	},
	{
		i: Wind,
		t: "Oxygen management",
		d: "Prescribe, administer, refill and bill oxygen accurately."
	},
	{
		i: Boxes,
		t: "Pharmacy & drug store",
		d: "Inventory, stock movement and one-click patient drug billing."
	},
	{
		i: Receipt,
		t: "Billing & NHIS/HMO",
		d: "One bill per patient, vetting, co-pay and claims tracking."
	},
	{
		i: Calculator,
		t: "Accounting",
		d: "Collections, expenses, P&L and receivables with export."
	},
	{
		i: Baby,
		t: "Antenatal & services",
		d: "Antenatal registration, specialist consults and custom fees."
	},
	{
		i: Megaphone,
		t: "Notices & SMS",
		d: "Staff notice tickers, birthday wishes and patient follow-up SMS."
	},
	{
		i: Server,
		t: "Hybrid local server",
		d: "Work online or with your own hospital server and cloud backup."
	}
];
function Capabilities() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: "w-full border-y border-border bg-secondary/40",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-7xl px-4 sm:px-6 py-12 sm:py-16",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-center max-w-2xl mx-auto",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-3xl sm:text-4xl font-bold text-primary",
						children: "Everything D-Coramed Can Do"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-muted-foreground mt-2",
						children: "Online care for patients and a full hospital management system — in one secure platform."
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FeatureBlock, {
					title: "For patients & families",
					items: PATIENT_FEATURES
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FeatureBlock, {
					title: "For hospitals & clinics",
					items: HOSPITAL_FEATURES
				})
			]
		})
	});
}
function FeatureBlock({ title, items }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-10",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
			className: "text-xl font-bold text-primary mb-4",
			children: title
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grid sm:grid-cols-2 lg:grid-cols-4 gap-4",
			children: items.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-lg border border-border bg-card p-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(f.i, { className: "h-6 w-6 text-primary" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-3 font-semibold text-foreground",
						children: f.t
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground mt-1",
						children: f.d
					})
				]
			}, f.t))
		})]
	});
}
function VideoSection() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		id: "in-action",
		className: "w-full scroll-mt-24 bg-primary text-primary-foreground",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-7xl grid lg:grid-cols-2 gap-8 lg:gap-12 items-center px-4 sm:px-6 py-10 sm:py-12",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mb-3 text-sm font-semibold text-accent",
					children: "Your care journey starts here"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-3xl font-bold",
					children: "See D-Coramed in action"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-primary-foreground/85",
					children: "Patients, doctors, nurses and hospital teams working together on one platform — from booking to treatment and billing."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 flex flex-wrap gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						size: "lg",
						className: "rounded-lg bg-accent text-accent-foreground hover:bg-accent/90 font-semibold",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/auth",
							children: ["Get Started ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" })]
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						size: "lg",
						variant: "outline",
						className: "rounded-lg border-primary-foreground/40 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/booking",
							search: {},
							children: "Book a consultation"
						})
					})]
				})
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "overflow-hidden rounded-lg aspect-video bg-primary",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
					src: heroPromo.url,
					poster: hero_consult_2_default,
					autoPlay: true,
					muted: true,
					loop: true,
					playsInline: true,
					controls: true,
					preload: "metadata",
					"aria-label": "D-Coramed showreel of Nigerian doctors, nurses, patients and hospital teams",
					className: "h-full w-full object-cover"
				})
			})]
		})
	});
}
function ProviderJoin({ onDemo }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mx-auto w-full max-w-7xl px-4 sm:px-6 py-12",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "text-center max-w-2xl mx-auto",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-3xl sm:text-4xl font-bold text-primary",
				children: "Join D-Coramed as a Provider"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-muted-foreground mt-2",
				children: "Every provider submits credentials and is vetted by our team before appearing to patients."
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-8 grid lg:grid-cols-3 gap-5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "lg:col-span-2 grid sm:grid-cols-2 gap-4",
				children: [[
					{
						i: Stethoscope,
						t: "Doctors",
						d: "MDCN-verified doctors run consultations and get paid automatically."
					},
					{
						i: HeartPulse,
						t: "Nurses",
						d: "Offer home vitals and nursing services to booked patients."
					},
					{
						i: Microscope,
						t: "Laboratories",
						d: "Receive test orders and publish structured results."
					},
					{
						i: Pill,
						t: "Pharmacies",
						d: "Receive e-prescriptions and fulfil patient orders."
					},
					{
						i: FileCheckCorner,
						t: "HMOs & health plans",
						d: "Coordinate enrollee care, vetting and claims."
					}
				].map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-3 rounded-2xl border border-border bg-card p-5 shadow-soft",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(r.i, { className: "h-6 w-6 shrink-0 text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "font-semibold",
						children: r.t
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground mt-1",
						children: r.d
					})] })]
				}, r.t)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					size: "lg",
					variant: "outline",
					className: "h-auto rounded-2xl border-primary text-primary font-semibold",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/auth",
						children: ["Apply as a provider ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" })]
					})
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-2xl border-2 border-accent bg-card p-6 shadow-soft flex flex-col",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Building2, { className: "h-8 w-8 text-primary" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "mt-3 text-2xl font-bold text-primary",
						children: "Hospitals & Clinics"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-4 space-y-2 text-sm",
						children: [
							"Full hospital management system",
							"Unlimited staff roles & workstations",
							"NHIS/HMO billing & claims",
							"Pharmacy, lab & accounting",
							"Hybrid local server option"
						].map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BadgeCheck, { className: "h-4 w-4 text-primary shrink-0 mt-0.5" }), x]
						}, x))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						onClick: onDemo,
						size: "lg",
						className: "mt-6 rounded-xl bg-primary text-primary-foreground font-semibold",
						children: "Request hospital access"
					})
				]
			})]
		})]
	});
}
function Quote$1() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: "mx-auto w-full max-w-5xl px-4 sm:px-6 py-8",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("figure", {
			className: "flex flex-col sm:flex-row items-center gap-5 rounded-2xl border border-border bg-card p-6 shadow-soft",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("blockquote", {
				className: "flex-1 italic text-foreground/85 text-center sm:text-left",
				children: "“D-Coramed has made healthcare more accessible and reliable for my patients. The follow-up and records features are outstanding — professional, secure and easy to use.”"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("figcaption", {
				className: "flex items-center gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: testimonialPhoto.url,
					alt: "Dr. Fatima Suleiman",
					width: 64,
					height: 64,
					className: "h-16 w-16 rounded-full object-cover"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "font-bold text-primary",
					children: "Dr. Fatima Suleiman"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-xs text-muted-foreground",
					children: "Consultant Physician · Kaduna"
				})] })]
			})]
		})
	});
}
function CtaBand() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: "mx-auto w-full max-w-7xl px-4 sm:px-6 py-10",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-col md:flex-row items-center justify-between gap-4 rounded-2xl bg-primary text-primary-foreground px-6 py-6 sm:px-10",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-xl font-bold",
				children: "Ready to experience premium telehealth in Nigeria?"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-primary-foreground/85 text-sm",
				children: "Join patients and healthcare providers using D-Coramed today."
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				size: "lg",
				className: "rounded-xl bg-accent text-accent-foreground hover:bg-accent/90 font-semibold",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/auth",
					children: ["Get Started ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" })]
				})
			})]
		})
	});
}
function ServicesStrip() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: "bg-background border-y border-border",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-7xl px-4 sm:px-6 py-12 sm:py-16",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-8 text-center",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-3xl sm:text-4xl font-bold text-primary",
					children: "Care beyond your consultation"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-muted-foreground",
					children: "Prescriptions, tests, payments and records, connected to your care."
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-5 text-center",
				children: [
					{
						i: Video,
						t: "Video consults",
						img: service_video_consults_default,
						alt: "Patient on a video consultation with a Nigerian doctor"
					},
					{
						i: Pill,
						t: "E-prescriptions",
						img: service_eprescriptions_default,
						alt: "Doctor writing a digital prescription on a tablet"
					},
					{
						i: FlaskConical,
						t: "Lab orders",
						img: service_lab_orders_default,
						alt: "Laboratory scientist handling blood samples"
					},
					{
						i: CreditCard,
						t: "Secure payments",
						img: service_secure_payments_default,
						alt: "Patient paying securely on a smartphone"
					},
					{
						i: FileCheckCorner,
						t: "HMO claims",
						img: service_hmo_claims_default,
						alt: "Administrator reviewing health insurance claims"
					},
					{
						i: Activity,
						t: "Health records",
						img: service_health_records_default,
						alt: "Nurse reviewing an electronic health record"
					}
				].map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative w-full aspect-[4/3] overflow-hidden rounded-2xl border border-primary/15",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: c.img,
							alt: c.alt,
							loading: "lazy",
							width: 800,
							height: 600,
							className: "h-full w-full object-cover"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "absolute bottom-1.5 right-1.5 h-8 w-8 rounded-xl bg-background/90 border border-primary/20 flex items-center justify-center",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(c.i, { className: "h-4 w-4 text-primary" })
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-xs font-semibold text-primary",
						children: c.t
					})]
				}, c.t))
			})]
		})
	});
}
function PortalGrid() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: "bg-background",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-7xl px-4 sm:px-6 pb-12 sm:pb-16 pt-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "max-w-2xl mx-auto text-center mb-8",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs uppercase tracking-wide text-primary font-bold",
						children: "Find your place"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mt-3 text-3xl sm:text-4xl font-extrabold text-primary tracking-tight text-balance",
						children: "One platform for everyone in your care journey"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-muted-foreground mt-3",
						children: "Patients, doctors, hospitals, pharmacies, laboratories and health plans all work inside the same secure D-Coramed workspace."
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid md:grid-cols-2 lg:grid-cols-3 gap-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PortalCard, {
						icon: HeartPulse,
						title: "Patients",
						desc: "Book verified doctors, join encrypted consultations and keep every record in one place.",
						to: "/auth",
						img: portal_card_patients_default,
						alt: "Nigerian patient consulting a doctor on a laptop from home"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PortalCard, {
						icon: Stethoscope,
						title: "Doctors & Nurses",
						desc: "Run consultations, issue e-prescriptions, order labs and get paid automatically.",
						to: "/auth",
						img: portal_card_doctors_default,
						alt: "Nigerian doctor and nurse reviewing a tablet together"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PortalCard, {
						icon: Building2,
						title: "Hospitals & Health Plans",
						desc: "Manage partner facilities, review claims and coordinate enrollee care.",
						to: "/auth",
						img: portal_card_hospitals_default,
						alt: "Modern Nigerian hospital reception with staff at work"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PortalCard, {
						icon: Pill,
						title: "Pharmacies",
						desc: "Receive dispatched prescriptions, fulfil orders and track deliveries.",
						to: "/auth",
						img: portal_card_pharmacies_default,
						alt: "Nigerian pharmacist checking medicine shelves"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PortalCard, {
						icon: FlaskConical,
						title: "Laboratories",
						desc: "Accept test orders and publish structured results straight to the patient record.",
						to: "/auth",
						img: portal_card_labs_default,
						alt: "Nigerian lab scientist analyzing samples with a microscope"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PortalCard, {
						icon: ShieldCheck,
						title: "Administrators",
						desc: "Verify practitioner credentials, monitor payments and keep the platform trustworthy.",
						to: "/auth",
						img: portal_card_admins_default,
						alt: "Healthcare administrator reviewing dashboards on a computer"
					})
				]
			})]
		})
	});
}
function PortalCard({ icon: Icon, title, desc, to, img, alt }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to,
		className: "group block",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "h-full rounded-3xl bg-card border border-border shadow-soft hover:shadow-clinical transition-all hover:-translate-y-1 overflow-hidden",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative aspect-[4/3] overflow-hidden",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: img,
					alt,
					loading: "lazy",
					width: 800,
					height: 600,
					className: "h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "absolute bottom-3 left-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-navy/95 text-brand-navy-foreground shadow-soft",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-5 w-5" })
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-xl font-bold text-primary",
						children: title
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-muted-foreground mt-2 text-sm leading-relaxed",
						children: desc
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary group-hover:gap-3 transition-all",
						children: ["Continue ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" })]
					})
				]
			})]
		})
	});
}
//#endregion
export { Landing as component };
