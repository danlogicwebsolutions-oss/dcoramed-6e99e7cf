import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-OIWeQEun.mjs";
import { C as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { t as createSsrRpc } from "./createSsrRpc-hw3ZfnqM.mjs";
import { a as numberType, c as stringType, i as literalType, o as objectType, r as enumType } from "../_libs/zod.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth } from "./use-auth-Bhzgy-hn.mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { L as ShieldCheck, Mt as Lock, Sn as CreditCard, t as Zap } from "../_libs/lucide-react.mjs";
import { n as SiteHeader, t as SiteFooter } from "./site-header-DI9Piwuu.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as Checkbox } from "./checkbox-kt6FvQcE.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-Dg1urBTx.mjs";
import { a as DialogHeader, n as DialogContent, o as DialogTitle, t as Dialog } from "./dialog-DIo89e4g.mjs";
import { n as initPaystackTransaction } from "./paystack.functions-DQWhmBjq.mjs";
import { t as sendBookingReminder } from "./notifications.functions-dV5gOuSR.mjs";
import { t as Route } from "./booking-BWad5ZgP.mjs";
import { t as getOrCreatePatient } from "./patient-record.functions-uw9Au-mB.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/booking-gzUSWqYY.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Public (no account required) booking flow for the marketing site.
*
* Everything money-related is re-derived on the server: the visitor only
* supplies who they are, who they want to see and when.
*/
/** Every approved, active provider — bookable ones flagged. */
var listBookableProviders = createServerFn({ method: "GET" }).handler(createSsrRpc("34ee746ab7f78231038586c0c7116e956fe260dde85a715fceb2ae8e6cc2162b"));
/** Nurses that patients may optionally add for vitals. */
var listBookableNurses = createServerFn({ method: "GET" }).handler(createSsrRpc("3370aa1ac78406f4e55b17b351c98ca9c8539e581715c88eaf129c3ca1e73724"));
/** Opening hours + already-taken slots for one provider on one day. */
var getProviderDaySlots = createServerFn({ method: "POST" }).inputValidator((d) => objectType({
	providerId: stringType().uuid(),
	date: stringType().regex(/^\d{4}-\d{2}-\d{2}$/u)
}).parse(d)).handler(createSsrRpc("195b2d4b08274bfb01b563abce9210c8673ef3d9324f9da652e63a2733bfa29f"));
createServerFn({ method: "POST" }).inputValidator((d) => objectType({
	providerId: stringType().uuid(),
	nurseProviderId: stringType().uuid().nullish()
}).parse(d)).handler(createSsrRpc("1b6736eb283bc1bbfc3a6d09816055ac04d24103ee3592843dcb7a933dcd65c9"));
var guestSchema = objectType({
	providerId: stringType().uuid(),
	nurseProviderId: stringType().uuid().nullish(),
	fullName: stringType().trim().min(2).max(120),
	email: stringType().trim().email(),
	phone: stringType().trim().min(7).max(30),
	reason: stringType().trim().max(500).optional(),
	consultationMode: enumType(["online", "physical"]).optional(),
	scheduledAt: stringType().datetime(),
	durationMinutes: numberType().int().min(5).max(180).default(30),
	consent: literalType(true),
	callbackOrigin: stringType().url()
});
/**
* Creates a guest patient record (or reuses an unclaimed one with the same
* email), books the slot and returns a Paystack checkout URL.
*/
var createGuestBooking = createServerFn({ method: "POST" }).inputValidator((d) => guestSchema.parse(d)).handler(createSsrRpc("7cc084ae586e1e25f811557aa7fe90873d7ba924e7dbd949ee3c330766fadf5c"));
var NGN = new Intl.NumberFormat("en-NG", {
	style: "currency",
	currency: "NGN",
	maximumFractionDigits: 0
});
function Booking() {
	const { provider: providerFromLink, hospital: hospitalFromLink } = Route.useSearch();
	const [commissionPct, setCommissionPct] = (0, import_react.useState)(20);
	const [providers, setProviders] = (0, import_react.useState)([]);
	const [selectedProvider, setSelectedProvider] = (0, import_react.useState)(providerFromLink ?? "");
	const [patient, setPatient] = (0, import_react.useState)({
		full_name: "",
		email: "",
		phone: ""
	});
	const [consentOpen, setConsentOpen] = (0, import_react.useState)(false);
	const [reason, setReason] = (0, import_react.useState)("");
	const [mode, setMode] = (0, import_react.useState)("online");
	const [date, setDate] = (0, import_react.useState)(() => (/* @__PURE__ */ new Date()).toISOString().slice(0, 10));
	const [availability, setAvailability] = (0, import_react.useState)([]);
	const [taken, setTaken] = (0, import_react.useState)(/* @__PURE__ */ new Set());
	const [slot, setSlot] = (0, import_react.useState)("");
	const { user, profile } = useAuth();
	const [quickPn, setQuickPn] = (0, import_react.useState)("");
	const [quickBusy, setQuickBusy] = (0, import_react.useState)(false);
	const [nurses, setNurses] = (0, import_react.useState)([]);
	const [selectedNurse, setSelectedNurse] = (0, import_react.useState)("");
	const activeProvider = providers.find((p) => p.id === selectedProvider);
	const fee = activeProvider ? Math.round((activeProvider.consultation_fee_kobo ?? 15e5) / 100) : 0;
	const activeNurse = nurses.find((n) => n.id === selectedNurse);
	const nurseFee = activeNurse ? Math.round(activeNurse.feeKobo / 100) : 0;
	const total = fee + nurseFee;
	(0, import_react.useEffect)(() => {
		if (user) setPatient((p) => ({
			full_name: p.full_name || profile?.full_name || "",
			email: p.email || user.email || "",
			phone: p.phone || profile?.phone || ""
		}));
	}, [user?.id, profile?.full_name]);
	(0, import_react.useEffect)(() => {
		(async () => {
			const { data: settings } = await supabase.from("system_settings").select("platform_commission_percent").limit(1).maybeSingle();
			if (settings) setCommissionPct(settings.platform_commission_percent);
			const [provs, nrs] = await Promise.all([listBookableProviders(), listBookableNurses()]);
			setProviders((provs ?? []).map((p) => ({
				id: p.id,
				full_name: p.fullName,
				provider_type: p.providerType,
				account_role: p.accountRole,
				specialty: p.specialty,
				consultation_fee_kobo: p.feeKobo,
				bookable: p.bookable,
				hospitalId: p.hospitalId ?? null
			})));
			setNurses(nrs ?? []);
			if (hospitalFromLink && !providerFromLink) {
				const match = (provs ?? []).find((x) => x.hospitalId === hospitalFromLink || x.hospital_id === hospitalFromLink);
				if (match) setSelectedProvider(match.id);
			}
		})();
	}, []);
	(0, import_react.useEffect)(() => {
		if (!selectedProvider) {
			setAvailability([]);
			setTaken(/* @__PURE__ */ new Set());
			return;
		}
		let cancelled = false;
		(async () => {
			try {
				const res = await getProviderDaySlots({ data: {
					providerId: selectedProvider,
					date
				} });
				if (cancelled) return;
				setAvailability(res?.availability ?? []);
				setTaken(new Set(res?.taken ?? []));
			} catch {
				if (cancelled) return;
				setAvailability([]);
				setTaken(/* @__PURE__ */ new Set());
			}
			setSlot("");
		})();
		return () => {
			cancelled = true;
		};
	}, [selectedProvider, date]);
	const slots = buildSlots(date, availability, taken);
	const slotMinutes = slots.find((s) => s.iso === slot)?.minutes ?? 30;
	const commission = Math.round(fee * (commissionPct / 100));
	const payout = fee - commission;
	async function quickBookByProfile() {
		const pn = quickPn.trim().toUpperCase();
		if (!pn) return toast.error("Enter your profile number, e.g. DCM-001234");
		if (!user) return toast.error("Please sign in first to use quick booking.");
		setQuickBusy(true);
		const { data: prof } = await supabase.from("profiles").select("id,full_name,phone,profile_number").eq("profile_number", pn).maybeSingle();
		setQuickBusy(false);
		if (!prof) return toast.error("No profile found for that number.");
		if (prof.id !== user.id) return toast.error("That profile number belongs to a different account.");
		setPatient({
			full_name: prof.full_name ?? "",
			email: user.email ?? "",
			phone: prof.phone ?? ""
		});
		toast.success(`Profile ${prof.profile_number} loaded — pick a provider to continue.`);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen premium-backdrop",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteHeader, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				className: "mx-auto max-w-4xl px-4 py-10 space-y-8",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-center",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "inline-flex items-center gap-2 rounded-full border border-accent/40 bg-white/60 backdrop-blur px-3 py-1 text-[11px] uppercase tracking-widest text-primary/80 shadow-soft",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-3 w-3" }), " Verified providers · Split-payment secure"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "mt-4 text-5xl md:text-6xl font-bold tracking-tight gradient-text",
								children: "Book your consultation"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-muted-foreground mt-3 text-lg",
								children: "Transparent, real-time pricing. NDPA-compliant. MDCN-verified providers only."
							}),
							profile?.profile_number && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3 inline-flex items-center gap-2 rounded-full bg-accent/10 text-accent text-xs px-3 py-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-3 w-3" }),
									" Your profile number: ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: profile.profile_number })
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "glass-panel rounded-3xl p-6 flex flex-col md:flex-row md:items-end gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
									htmlFor: "quick-profile-number",
									className: "text-primary font-semibold flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, { className: "h-4 w-4" }), " Quick consultation by profile number"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground mt-1",
									children: "Enter your D-Coramed profile number to pre-fill your details and drop into a doctor's waiting room instantly."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "quick-profile-number",
									name: "profile_number",
									value: quickPn,
									onChange: (e) => setQuickPn(e.target.value),
									placeholder: "DCM-001234",
									className: "mt-2 uppercase bg-white/70"
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							onClick: quickBookByProfile,
							disabled: quickBusy,
							className: "btn-gradient rounded-xl",
							children: quickBusy ? "Loading…" : "Load my profile"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid md:grid-cols-2 gap-6",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "glass-panel rounded-3xl p-6 space-y-5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-semibold text-primary",
									children: "Patient details"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "patient-full-name",
									children: "Full Name"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "patient-full-name",
									name: "full_name",
									autoComplete: "name",
									value: patient.full_name,
									onChange: (e) => setPatient({
										...patient,
										full_name: e.target.value
									})
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "patient-email",
									children: "Email"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "patient-email",
									name: "email",
									type: "email",
									autoComplete: "email",
									value: patient.email,
									onChange: (e) => setPatient({
										...patient,
										email: e.target.value
									})
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "patient-phone",
									children: "Phone"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "patient-phone",
									name: "phone",
									type: "tel",
									autoComplete: "tel",
									value: patient.phone,
									onChange: (e) => setPatient({
										...patient,
										phone: e.target.value
									})
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "provider-select",
									children: "Choose a verified provider"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
									value: selectedProvider,
									onValueChange: setSelectedProvider,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
										id: "provider-select",
										"aria-label": "Choose a verified provider",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: providers.length ? "Select a provider" : "No active providers yet — approve one in Admin Console" })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: providers.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectItem, {
										value: p.id,
										disabled: p.bookable === false,
										children: [
											p.full_name,
											" · ",
											p.specialty || (p.provider_type === "independent_doctor" ? "Doctor" : "Hospital"),
											" · ",
											NGN.format(Math.round((p.consultation_fee_kobo ?? 15e5) / 100)),
											p.bookable === false ? " · hours not published yet" : ""
										]
									}, p.id)) })]
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "nurse-select",
									children: "Add a nurse for vitals (optional)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
									value: selectedNurse || "none",
									onValueChange: (v) => setSelectedNurse(v === "none" ? "" : v),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
										id: "nurse-select",
										"aria-label": "Add a nurse for vitals",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "No nurse" })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
										value: "none",
										children: "No nurse"
									}), nurses.map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectItem, {
										value: n.id,
										children: [
											n.fullName,
											" · ",
											n.specialty,
											" · ",
											NGN.format(Math.round(n.feeKobo / 100))
										]
									}, n.id))] })]
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Visit type" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-1 grid grid-cols-2 gap-2",
									role: "radiogroup",
									"aria-label": "Visit type",
									children: [["physical", "Physical In-Person Visit"], ["online", "Online Virtual Consultation"]].map(([v, l]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										type: "button",
										role: "radio",
										"aria-checked": mode === v,
										variant: mode === v ? "default" : "outline",
										onClick: () => setMode(v),
										children: l
									}, v))
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "consult-reason",
									children: "Reason for consult"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "consult-reason",
									name: "reason",
									value: reason,
									onChange: (e) => setReason(e.target.value),
									placeholder: "e.g. persistent cough, follow-up"
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "consult-date",
									children: "Date"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "consult-date",
									name: "date",
									type: "date",
									value: date,
									min: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
									onChange: (e) => setDate(e.target.value)
								})] }),
								selectedProvider && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									id: "slots-label",
									className: "text-sm font-medium",
									children: "Available time slots"
								}), slots.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xs text-muted-foreground mt-1",
									children: "No availability on this day. Try another date."
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									role: "group",
									"aria-labelledby": "slots-label",
									className: "grid grid-cols-4 gap-2 mt-1",
									children: slots.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										type: "button",
										size: "sm",
										variant: slot === s.iso ? "default" : "outline",
										disabled: s.taken,
										onClick: () => setSlot(s.iso),
										"aria-pressed": slot === s.iso,
										"aria-label": `Book the ${s.label} slot`,
										className: "h-8 text-xs",
										children: s.label
									}, s.iso))
								})] })
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "glass-panel rounded-3xl p-6",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-semibold text-primary",
								children: "Provider consultation fee"
							}), !activeProvider ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-8 text-center text-sm text-muted-foreground py-10 border-2 border-dashed border-border rounded-xl",
								children: "Select a verified provider to see their consultation fee."
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-6",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-center",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-[11px] uppercase tracking-widest text-muted-foreground",
										children: ["Fee set by ", activeProvider.full_name]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-4xl font-bold text-primary mt-1",
										children: NGN.format(fee)
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-6 space-y-2 text-sm",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SplitRow, {
											label: "Consultation fee",
											amount: fee,
											tone: "muted"
										}),
										activeNurse && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SplitRow, {
											label: `Nurse vitals · ${activeNurse.fullName}`,
											amount: nurseFee,
											tone: "muted"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "border-t border-border pt-2 flex justify-between font-semibold text-primary",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "You Pay" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: NGN.format(total) })]
										})
									]
								})]
							})]
						})]
					}),
					!user && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-center text-sm text-muted-foreground",
						children: "No account needed — just fill in your details and pay. We email your consultation link to you."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex justify-end",
						children: selectedProvider && slot && patient.full_name && patient.email && patient.phone && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							size: "lg",
							onClick: () => setConsentOpen(true),
							className: "btn-gradient rounded-2xl h-12 px-6",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CreditCard, { className: "h-5 w-5" }),
								" Proceed to Checkout · ",
								NGN.format(total)
							]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConsentModal, {
						open: consentOpen,
						onOpenChange: setConsentOpen,
						fee,
						nurseFee,
						total,
						commission,
						payout,
						patient,
						providerId: selectedProvider,
						nurseProviderId: selectedNurse || null,
						scheduledAt: slot,
						durationMinutes: slotMinutes,
						reason,
						mode,
						userId: user?.id ?? null
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFooter, {})
		]
	});
}
function buildSlots(dateStr, availability, taken) {
	const d = /* @__PURE__ */ new Date(dateStr + "T00:00:00");
	const dow = d.getDay();
	const blocks = availability.filter((a) => a.day_of_week === dow);
	const out = [];
	for (const b of blocks) {
		const [sh, sm] = b.start_time.split(":").map(Number);
		const [eh, em] = b.end_time.split(":").map(Number);
		const start = new Date(d);
		start.setHours(sh, sm, 0, 0);
		const end = new Date(d);
		end.setHours(eh, em, 0, 0);
		for (let t = new Date(start); t < end; t = new Date(t.getTime() + b.slot_minutes * 6e4)) {
			const iso = t.toISOString();
			out.push({
				iso,
				label: t.toLocaleTimeString([], {
					hour: "2-digit",
					minute: "2-digit"
				}),
				taken: taken.has(iso) || t < /* @__PURE__ */ new Date(),
				minutes: b.slot_minutes
			});
		}
	}
	return out;
}
function SplitRow({ label, amount, tone }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex justify-between",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: tone === "accent" ? "text-accent" : "text-muted-foreground",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "font-medium",
			children: NGN.format(amount)
		})]
	});
}
function ConsentModal({ open, onOpenChange, fee, nurseFee, total, commission, payout, patient, providerId, nurseProviderId, scheduledAt, durationMinutes, reason, mode, userId }) {
	const [scrolledToEnd, setScrolledToEnd] = (0, import_react.useState)(false);
	const [agreed, setAgreed] = (0, import_react.useState)(false);
	const [submitting, setSubmitting] = (0, import_react.useState)(false);
	const scrollRef = (0, import_react.useRef)(null);
	const navigate = useNavigate();
	const initPaystack = useServerFn(initPaystackTransaction);
	const notify = useServerFn(sendBookingReminder);
	const ensurePatient = useServerFn(getOrCreatePatient);
	const guestBook = useServerFn(createGuestBooking);
	(0, import_react.useEffect)(() => {
		if (!open) {
			setScrolledToEnd(false);
			setAgreed(false);
		}
	}, [open]);
	function onScroll() {
		const el = scrollRef.current;
		if (!el) return;
		if (el.scrollTop + el.clientHeight >= el.scrollHeight - 4) setScrolledToEnd(true);
	}
	async function authorize() {
		if (!agreed) return;
		setSubmitting(true);
		if (!userId) {
			try {
				const res = await guestBook({ data: {
					providerId,
					nurseProviderId,
					fullName: patient.full_name,
					email: patient.email,
					phone: patient.phone,
					reason: reason || void 0,
					consultationMode: mode,
					scheduledAt,
					durationMinutes,
					consent: true,
					callbackOrigin: window.location.origin
				} });
				window.location.href = res.authorizationUrl;
			} catch (e) {
				setSubmitting(false);
				toast.error(e?.message ?? "We couldn't start your booking. Please try again.");
			}
			return;
		}
		let patientId;
		try {
			const res = await ensurePatient({ data: {
				fullName: patient.full_name,
				phone: patient.phone
			} });
			if (!res.id) throw new Error("Could not open your patient record");
			patientId = res.id;
		} catch (e) {
			setSubmitting(false);
			return toast.error(e?.message ?? "Could not create patient record");
		}
		const { data: booking, error: bErr } = await supabase.from("bookings").insert({
			patient_id: patientId,
			provider_id: providerId,
			nurse_provider_id: nurseProviderId,
			nurse_fee_kobo: nurseFee * 100,
			session_fee_kobo: fee * 100,
			platform_commission_kobo: commission * 100,
			provider_share_kobo: payout * 100,
			payment_status: "pending",
			consent_agreed: true,
			scheduled_at: scheduledAt || null,
			duration_minutes: durationMinutes,
			reason: reason || null,
			consultation_mode: mode,
			status: "pending_payment"
		}).select("id").single();
		if (bErr || !booking) {
			setSubmitting(false);
			toast.error(bErr?.message ?? "Booking failed");
			return;
		}
		if (!userId) {
			setSubmitting(false);
			toast.error("Please sign in to complete payment");
			return;
		}
		notify({ data: {
			bookingId: booking.id,
			kind: "booking_confirmed"
		} }).catch(() => {});
		try {
			const { authorizationUrl, reference } = await initPaystack({ data: {
				bookingId: booking.id,
				email: patient.email,
				callbackUrl: `${window.location.origin}/consult/${booking.id}`
			} });
			await supabase.from("payment_attempts").insert({
				booking_id: booking.id,
				patient_user_id: userId,
				reference,
				amount_kobo: total * 100,
				status: "initialized"
			});
			window.location.href = authorizationUrl;
		} catch (e) {
			setSubmitting(false);
			const reason = e?.message ?? "Paystack init failed";
			await supabase.from("payment_attempts").insert({
				booking_id: booking.id,
				patient_user_id: userId,
				reference: `failed-${Date.now()}`,
				amount_kobo: total * 100,
				status: "failed",
				failure_reason: reason
			});
			toast.error(`${reason}. You can retry from your appointments list.`, { duration: 8e3 });
			navigate({
				to: "/payment-status",
				search: { booking: booking.id }
			});
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "max-w-2xl",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, {
					className: "text-primary flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-5 w-5 text-accent" }), " D-Coramed Telehealth Informed Consent"]
				}) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					ref: scrollRef,
					onScroll,
					className: "h-64 overflow-y-auto rounded-xl border border-border bg-secondary/40 p-4 text-sm leading-relaxed space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "1. Nature of Service." }), " D-Coramed, operated by Dan Logic Web Solutions, is a technology marketplace connecting patients with independently licensed medical practitioners registered with the Medical and Dental Council of Nigeria (MDCN). Dan Logic Web Solutions is a pure IT intermediary and assumes zero clinical liability."] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "2. Limitations of Telemedicine." }), " Remote consultations cannot replace physical examination. Diagnoses may be limited. If your symptoms worsen or become severe, seek in-person care immediately."] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "3. Emergency Disclaimer." }),
							" D-Coramed is ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "not" }),
							" an emergency service. Do not use this platform for chest pain, heavy bleeding, breathing difficulty, or any life-threatening condition. Proceed directly to the nearest hospital emergency department."
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "4. Controlled Substances." }),
							" Controlled narcotics (including tramadol, codeine, diazepam, fentanyl, morphine) will ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "not" }),
							" be prescribed via this platform. You will be referred to a physical clinic for supervised evaluation."
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "5. NDPA Data Processing." }), " Your data is processed under the Nigeria Data Protection Act 2023. Clinical logs are protected by row-level security — only you and your assigned provider may view them; Dan Logic administrators cannot access clinical dialogue."] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "6. Payment." }),
							" You authorise a single secure Paystack transaction of ",
							NGN.format(total),
							" for this consultation. No other charge is made for this booking."
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "7. Consent to Record." }), " The consultation may be logged (chat, clinical notes, prescriptions) for regulatory and continuity-of-care purposes, protected by NDPA safeguards."] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "8. Right to Withdraw." }), " You may terminate the consultation at any time. Refund policy follows the provider's discretion and MDCN telemedicine guidelines."] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-primary font-semibold",
							children: "You must scroll to the very bottom of this notice before you can agree."
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: `rounded-xl border p-4 transition ${scrolledToEnd ? "border-accent/40 bg-accent/5" : "border-border bg-muted opacity-70"}`,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-start gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
							id: "agree",
							disabled: !scrolledToEnd,
							checked: agreed,
							onCheckedChange: (v) => setAgreed(v === true)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							htmlFor: "agree",
							className: `text-sm ${scrolledToEnd ? "text-primary" : "text-muted-foreground"}`,
							children: "I have read and understood the D-Coramed Telehealth Informed Consent and Emergency Disclaimer, and I agree to proceed."
						})]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col gap-2",
					children: [!scrolledToEnd && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 text-xs text-muted-foreground",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "h-3.5 w-3.5" }), " Controls unlock after you scroll through the full consent text."]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						size: "lg",
						onClick: authorize,
						disabled: !agreed || submitting,
						className: "w-full shadow-clinical",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CreditCard, { className: "h-5 w-5" }), submitting ? "Authorizing..." : `Authorize Secure Paystack Transaction · ${NGN.format(total)}`]
					})]
				})
			]
		})
	});
}
//#endregion
export { Booking as component };
