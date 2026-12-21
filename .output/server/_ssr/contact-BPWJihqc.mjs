import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { Dn as Clock, H as Send, L as ShieldCheck, kt as Mail } from "../_libs/lucide-react.mjs";
import { t as SiteFooter } from "./site-header-DI9Piwuu.mjs";
import { n as PublicNav, r as TrustBadges, t as PublicHero } from "./public-nav-gaVSOuDQ.mjs";
import { t as public_team_default } from "./public-team-IIn1A3fu.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as Checkbox } from "./checkbox-kt6FvQcE.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-Dg1urBTx.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { n as submitSupportMessage, t as SUPPORT_TOPICS } from "./support.functions-CyUhaq_v.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/contact-BPWJihqc.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var CONSENT_TEXT = "I consent to D-Coramed (Dan Logic Web Solutions) processing the personal data in this form for the sole purpose of responding to my enquiry, under the Nigeria Data Protection Act 2023. I understand I can withdraw consent and request erasure by emailing dpo@dcoramed.com.";
function Contact() {
	const submit = useServerFn(submitSupportMessage);
	const [fullName, setFullName] = (0, import_react.useState)("");
	const [email, setEmail] = (0, import_react.useState)("");
	const [phone, setPhone] = (0, import_react.useState)("");
	const [topic, setTopic] = (0, import_react.useState)("patient_support");
	const [message, setMessage] = (0, import_react.useState)("");
	const [consent, setConsent] = (0, import_react.useState)(false);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [reference, setReference] = (0, import_react.useState)(null);
	const ready = fullName.trim().length >= 2 && /.+@.+\..+/u.test(email) && message.trim().length >= 10 && consent;
	async function onSubmit(e) {
		e.preventDefault();
		if (!ready || busy) return;
		setBusy(true);
		try {
			const r = await submit({ data: {
				fullName: fullName.trim(),
				email: email.trim(),
				phone: phone.trim(),
				topic,
				message: message.trim(),
				consent: true,
				consentText: CONSENT_TEXT,
				sourcePath: "/contact"
			} });
			setReference(r.reference);
			setMessage("");
			setConsent(false);
			toast.success("Message sent — our team will reply by email.");
		} catch (err) {
			toast.error(err?.message ?? "We couldn't send your message. Please try again.");
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-brand-cream flex flex-col",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicNav, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicHero, {
				eyebrow: "Contact & support",
				title: "Talk to the D-Coramed team",
				subtitle: "Patient support, provider onboarding, billing questions or an NDPA data request — send it here and it reaches the right desk.",
				image: public_team_default,
				imageAlt: "D-Coramed support team at work",
				showCtas: false
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrustBadges, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
				className: "bg-background",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto max-w-5xl px-4 sm:px-6 py-16 grid gap-8 lg:grid-cols-[1.3fr_1fr]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						"aria-labelledby": "contact-form-title",
						className: "rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-soft",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								id: "contact-form-title",
								className: "text-2xl font-extrabold text-primary",
								children: "Send us a message"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-sm text-muted-foreground",
								children: "Please do not include clinical details or medical images here — use your secure consultation room for that."
							}),
							reference && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								role: "status",
								className: "mt-5 rounded-xl border border-accent/40 bg-accent/10 p-4 text-sm text-primary",
								children: [
									"Thank you. Your reference is ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
										className: "font-mono",
										children: reference.slice(0, 8)
									}),
									". We reply within one business day."
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
								className: "mt-6 space-y-5",
								onSubmit,
								noValidate: true,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid gap-4 sm:grid-cols-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
												htmlFor: "ct-name",
												children: "Full name"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												id: "ct-name",
												required: true,
												autoComplete: "name",
												maxLength: 120,
												value: fullName,
												onChange: (e) => setFullName(e.target.value)
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
												htmlFor: "ct-email",
												children: "Email address"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												id: "ct-email",
												type: "email",
												required: true,
												autoComplete: "email",
												maxLength: 255,
												value: email,
												onChange: (e) => setEmail(e.target.value)
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
												htmlFor: "ct-phone",
												children: "Phone (optional)"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												id: "ct-phone",
												type: "tel",
												autoComplete: "tel",
												maxLength: 40,
												value: phone,
												onChange: (e) => setPhone(e.target.value)
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
												htmlFor: "ct-topic",
												children: "What is this about?"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
												value: topic,
												onValueChange: setTopic,
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
													id: "ct-topic",
													"aria-label": "Choose the topic of your message",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: SUPPORT_TOPICS.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
													value: t.value,
													children: t.label
												}, t.value)) })]
											})] })
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
											htmlFor: "ct-message",
											children: "Your message"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
											id: "ct-message",
											required: true,
											rows: 6,
											maxLength: 4e3,
											value: message,
											"aria-describedby": "ct-message-help",
											onChange: (e) => setMessage(e.target.value)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											id: "ct-message-help",
											className: "mt-1 text-xs text-muted-foreground",
											children: [message.trim().length, "/4000 characters · minimum 10."]
										})
									] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-2xl border border-border bg-muted/30 p-4",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "text-xs font-bold uppercase tracking-wider text-primary",
											children: "How we use your data (NDPA 2023)"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
											className: "mt-2 space-y-1 text-xs leading-relaxed text-muted-foreground list-disc pl-4",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Controller:" }), " Dan Logic Web Solutions (D-Coramed), NDPC registration NDPC/DCP/12884, CAC BNR:9473019."] }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Purpose:" }), " only to respond to this enquiry and keep an accountability record of the response."] }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Lawful basis:" }), " your consent, given below."] }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Retention:" }), " 24 months, then deleted. Sensitive health data should never be sent through this form."] }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Your rights:" }), " access, correction, erasure and withdrawal of consent at dpo@dcoramed.com."] })
											]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										htmlFor: "ct-consent",
										className: "flex items-start gap-3 rounded-xl border border-accent/30 bg-accent/5 p-4 text-sm cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
											id: "ct-consent",
											checked: consent,
											onCheckedChange: (v) => setConsent(Boolean(v)),
											className: "mt-0.5",
											required: true
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-primary",
											children: CONSENT_TEXT
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										type: "submit",
										size: "lg",
										disabled: !ready || busy,
										className: "rounded-full px-8",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, {
											className: "h-4 w-4",
											"aria-hidden": "true"
										}), busy ? "Sending…" : "Send message"]
									})
								]
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
						"aria-labelledby": "contact-direct-title",
						className: "space-y-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-3xl border border-border bg-card p-6 shadow-soft",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								id: "contact-direct-title",
								className: "text-lg font-bold text-primary",
								children: "Direct inboxes"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "mt-4 space-y-3 text-sm",
								children: SUPPORT_TOPICS.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "flex items-start gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, {
										className: "mt-0.5 h-4 w-4 shrink-0 text-accent",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block font-medium text-primary",
										children: t.label
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
										className: "text-xs text-muted-foreground underline underline-offset-2",
										href: `mailto:${t.inbox}`,
										children: t.inbox
									})] })]
								}, t.value))
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-3xl border border-border bg-card p-6 shadow-soft text-sm text-muted-foreground space-y-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "flex items-start gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, {
									className: "mt-0.5 h-4 w-4 shrink-0 text-accent",
									"aria-hidden": "true"
								}), " Monday–Saturday, 08:00–20:00 WAT. We reply within one business day."]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "flex items-start gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
									className: "mt-0.5 h-4 w-4 shrink-0 text-accent",
									"aria-hidden": "true"
								}), " D-Coramed is not an emergency service. In an emergency, go to the nearest hospital immediately."]
							})]
						})]
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFooter, {})
		]
	});
}
//#endregion
export { Contact as component };
