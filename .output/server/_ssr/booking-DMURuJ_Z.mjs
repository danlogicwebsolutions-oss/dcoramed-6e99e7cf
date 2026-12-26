import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { w as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { t as createSsrRpc } from "./createSsrRpc-ibRs72SG.mjs";
import { a as numberType, c as stringType, i as literalType, o as objectType, r as enumType } from "../_libs/zod.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth } from "./use-auth-oI6wqyqc.mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { H as ShieldCheck, Ht as Lock, J as Search, Ln as Clock, Mn as CreditCard, Wn as CircleCheck, k as Stethoscope, p as User, rr as Calendar, t as Zap, x as TriangleAlert } from "../_libs/lucide-react.mjs";
import { a as SiteHeader, i as SiteFooter } from "./site-header-CPjR2Uvi.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { t as Checkbox } from "./checkbox-kt6FvQcE.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-Dg1urBTx.mjs";
import { a as DialogHeader, n as DialogContent, o as DialogTitle, t as Dialog } from "./dialog-DIo89e4g.mjs";
import { n as initPaystackTransaction } from "./paystack.functions-D-ah5A7l.mjs";
import { t as sendBookingReminder } from "./notifications.functions-CFMXfXwQ.mjs";
import { t as Route } from "./booking-De7aTNa3.mjs";
import { r as startHospitalOnlineBookingPayment } from "./hospital-wallet.functions-De9piFcd.mjs";
import { t as getOrCreatePatient } from "./patient-record.functions-DNDhpvzO.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/booking-DMURuJ_Z.js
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
function getLocalDateString(d = /* @__PURE__ */ new Date()) {
	return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function formatLongDate(dateStr) {
	if (!dateStr) return "";
	const [y, m, d] = dateStr.split("-").map(Number);
	return new Date(y, (m || 1) - 1, d || 1).toLocaleDateString("en-NG", {
		weekday: "long",
		day: "numeric",
		month: "long",
		year: "numeric"
	});
}
function isValidEmail(v) {
	return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
}
function isValidNigerianPhone(v) {
	const digits = v.replace(/\D/g, "");
	return (digits.startsWith("234") ? digits.slice(3) : digits.startsWith("0") ? digits.slice(1) : digits).length === 10;
}
function Booking() {
	const { provider: providerFromLink, hospital: hospitalFromLink } = Route.useSearch();
	const [commissionPct, setCommissionPct] = (0, import_react.useState)(20);
	const [providers, setProviders] = (0, import_react.useState)([]);
	const [providersLoading, setProvidersLoading] = (0, import_react.useState)(true);
	const [providersError, setProvidersError] = (0, import_react.useState)("");
	const [providerSearch, setProviderSearch] = (0, import_react.useState)("");
	const [selectedProvider, setSelectedProvider] = (0, import_react.useState)(providerFromLink ?? "");
	const [patient, setPatient] = (0, import_react.useState)({
		full_name: "",
		email: "",
		phone: ""
	});
	const [fieldErrors, setFieldErrors] = (0, import_react.useState)({});
	const [consentOpen, setConsentOpen] = (0, import_react.useState)(false);
	const [reason, setReason] = (0, import_react.useState)("");
	const [mode, setMode] = (0, import_react.useState)("online");
	const [date, setDate] = (0, import_react.useState)(() => getLocalDateString());
	const [availability, setAvailability] = (0, import_react.useState)([]);
	const [taken, setTaken] = (0, import_react.useState)(/* @__PURE__ */ new Set());
	const [slotsLoading, setSlotsLoading] = (0, import_react.useState)(false);
	const [slotsError, setSlotsError] = (0, import_react.useState)("");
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
	const todayStr = getLocalDateString();
	const filteredProviders = (0, import_react.useMemo)(() => {
		const q = providerSearch.trim().toLowerCase();
		if (!q) return providers;
		return providers.filter((p) => `${p.full_name} ${p.specialty} ${p.provider_type}`.toLowerCase().includes(q));
	}, [providers, providerSearch]);
	(0, import_react.useEffect)(() => {
		if (user) setPatient((p) => ({
			full_name: p.full_name || profile?.full_name || "",
			email: p.email || user.email || "",
			phone: p.phone || profile?.phone || ""
		}));
	}, [user?.id, profile?.full_name]);
	async function loadProviders() {
		setProvidersLoading(true);
		setProvidersError("");
		try {
			const { data: settings } = await supabase.from("system_settings").select("platform_commission_percent").limit(1).maybeSingle();
			if (settings && typeof settings.platform_commission_percent === "number") setCommissionPct(settings.platform_commission_percent);
			const [provs, nrs, hospDocsRes] = await Promise.all([
				listBookableProviders(),
				listBookableNurses(),
				(async () => {
					let q = supabase.from("hospital_online_doctors").select("*").eq("is_online", true).eq("is_active", true).order("full_name");
					if (hospitalFromLink) q = q.eq("hospital_id", hospitalFromLink);
					return (await q).data ?? [];
				})()
			]);
			const merged = [...(provs ?? []).map((p) => ({
				id: p.id,
				full_name: p.fullName ?? p.full_name ?? "Provider",
				provider_type: p.providerType ?? p.provider_type ?? "",
				account_role: p.accountRole ?? p.account_role ?? "",
				specialty: p.specialty ?? "",
				consultation_fee_kobo: typeof p.feeKobo === "number" ? p.feeKobo : typeof p.consultation_fee_kobo === "number" ? p.consultation_fee_kobo : 15e5,
				bookable: p.bookable !== false,
				hospitalId: p.hospitalId ?? p.hospital_id ?? p.hospital ?? null
			}))];
			for (const d of hospDocsRes) {
				const doctorUserId = d.user_id ?? null;
				const feeKobo = Number(d.fee_kobo ?? d.consultation_fee_kobo ?? 0) || 0;
				const idx = doctorUserId ? merged.findIndex((x) => x.id === doctorUserId) : -1;
				const row = {
					id: doctorUserId ?? `hospital-doctor:${d.id}`,
					full_name: d.full_name ?? "Hospital Doctor",
					provider_type: "hospital_doctor",
					account_role: "doctor",
					specialty: d.specialty ?? "General Practice",
					consultation_fee_kobo: feeKobo,
					bookable: !!doctorUserId && feeKobo > 0,
					hospitalId: d.hospital_id ?? null,
					isHospitalOnlineDoctor: true,
					hospitalOnlineDoctorId: d.id,
					doctorUserId
				};
				if (idx >= 0) merged[idx] = {
					...merged[idx],
					...row,
					id: merged[idx].id
				};
				else merged.unshift(row);
			}
			setProviders(merged);
			setNurses(nrs ?? []);
			if (hospitalFromLink && !providerFromLink) {
				const match = merged.find((x) => x.hospitalId === hospitalFromLink && x.bookable) ?? merged.find((x) => x.hospitalId === hospitalFromLink);
				if (match) setSelectedProvider(match.id);
			}
			if (providerFromLink && !merged.some((x) => x.id === providerFromLink)) setFieldErrors((e) => ({
				...e,
				provider: "That provider link is no longer available. Please choose another verified provider."
			}));
		} catch (e) {
			setProvidersError(e?.message ?? "Could not load providers. Please check your connection and retry.");
		} finally {
			setProvidersLoading(false);
		}
	}
	(0, import_react.useEffect)(() => {
		loadProviders();
	}, []);
	(0, import_react.useEffect)(() => {
		setSlot("");
		if (!selectedProvider) {
			setAvailability([]);
			setTaken(/* @__PURE__ */ new Set());
			setSlotsError("");
			return;
		}
		let cancelled = false;
		setSlotsLoading(true);
		setSlotsError("");
		(async () => {
			try {
				const res = await getProviderDaySlots({ data: {
					providerId: selectedProvider,
					date
				} });
				if (cancelled) return;
				setAvailability(res?.availability ?? []);
				setTaken(new Set(res?.taken ?? []));
			} catch (e) {
				if (cancelled) return;
				setAvailability([]);
				setTaken(/* @__PURE__ */ new Set());
				setSlotsError("Could not load slots for this day. Try another date or retry.");
			} finally {
				if (!cancelled) setSlotsLoading(false);
			}
		})();
		return () => {
			cancelled = true;
		};
	}, [selectedProvider, date]);
	const slots = (0, import_react.useMemo)(() => buildSlots(date, availability, taken, !!activeProvider?.isHospitalOnlineDoctor), [
		date,
		availability,
		taken,
		activeProvider?.isHospitalOnlineDoctor
	]);
	const slotMinutes = slots.find((s) => s.iso === slot)?.minutes ?? 30;
	const selectedSlotLabel = slots.find((s) => s.iso === slot)?.label ?? "";
	const commission = Math.round(fee * (commissionPct / 100));
	const payout = fee - commission;
	function validateForm(showToast = true) {
		const errs = {};
		if (!patient.full_name.trim()) errs.full_name = "Enter your full name.";
		if (!isValidEmail(patient.email)) errs.email = "Enter a valid email — we send your consultation link there.";
		if (!isValidNigerianPhone(patient.phone)) errs.phone = "Enter a valid Nigerian phone number, e.g. 0803 123 4567.";
		if (!selectedProvider) errs.provider = "Choose a verified provider.";
		if (selectedProvider && !slot) errs.slot = "Pick an available time slot.";
		if (selectedProvider && activeProvider && activeProvider.bookable === false) errs.provider = "This provider has not published hours yet. Choose another provider.";
		setFieldErrors(errs);
		if (Object.keys(errs).length && showToast) {
			const first = errs.full_name || errs.email || errs.phone || errs.provider || errs.slot;
			if (first) toast.error(first);
		}
		return Object.keys(errs).length === 0;
	}
	function openCheckout() {
		if (!validateForm(true)) return;
		if (total <= 0) {
			toast.error("This provider has no consultation fee set. Please choose another provider.");
			return;
		}
		setConsentOpen(true);
	}
	async function quickBookByProfile() {
		const pn = quickPn.trim().toUpperCase();
		if (!pn) return toast.error("Enter your profile number, e.g. DCM-001234");
		if (!/^DCM-\d{4,}$/.test(pn)) return toast.error("Profile number looks like DCM-001234. Check and try again.");
		if (!user) return toast.error("Please sign in first to use quick booking.");
		setQuickBusy(true);
		try {
			const { data: prof, error } = await supabase.from("profiles").select("id,full_name,phone,profile_number").eq("profile_number", pn).maybeSingle();
			if (error) throw error;
			if (!prof) return toast.error("No profile found for that number.");
			if (prof.id !== user.id) return toast.error("That profile number belongs to a different account.");
			setPatient({
				full_name: prof.full_name ?? "",
				email: user.email ?? "",
				phone: prof.phone ?? ""
			});
			setFieldErrors((e) => ({
				...e,
				full_name: void 0,
				phone: void 0
			}));
			toast.success(`Profile ${prof.profile_number} loaded — pick a provider to continue.`);
		} catch (e) {
			toast.error(e?.message ?? "Could not load that profile. Try again.");
		} finally {
			setQuickBusy(false);
		}
	}
	const canProceed = Boolean(selectedProvider && slot && patient.full_name.trim() && isValidEmail(patient.email) && isValidNigerianPhone(patient.phone) && total > 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-[#F0FDF9]",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteHeader, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				className: "mx-auto max-w-6xl px-4 py-8 md:py-10 space-y-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-center",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "inline-flex items-center gap-2 rounded-full border border-[#99F6E4] bg-white px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[#0F766E] shadow-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-3 w-3" }), " Verified providers · Split-payment secure"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "mt-4 text-4xl md:text-6xl font-extrabold tracking-tight text-[#0F172A]",
								children: "Book your consultation"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[#475569] mt-3 text-base md:text-lg max-w-2xl mx-auto",
								children: "Transparent, real-time pricing. NDPA-compliant. MDCN-verified providers only."
							}),
							profile?.profile_number && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3 inline-flex items-center gap-2 rounded-full bg-[#CCFBF1] text-[#0F766E] text-xs font-semibold px-3 py-1.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-3 w-3" }),
									" Your profile number: ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: profile.profile_number })
								]
							}),
							hospitalFromLink && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3 inline-flex items-center gap-2 rounded-full bg-[#DBEAFE] text-[#1E40AF] text-xs font-semibold px-3 py-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stethoscope, { className: "h-3 w-3" }), " Booking for a hospital provider — we pre-selected one for you. You can change it below."]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-3 gap-2 md:gap-3",
						children: [
							{
								n: "1",
								label: "Your details",
								color: "bg-[#0F766E]",
								active: true
							},
							{
								n: "2",
								label: "Provider & time",
								color: "bg-[#2563EB]",
								active: Boolean(selectedProvider)
							},
							{
								n: "3",
								label: "Consent & pay",
								color: "bg-[#F59E0B]",
								active: Boolean(slot)
							}
						].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 rounded-2xl bg-white border border-[#E2E8F0] px-3 py-2.5 shadow-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: `flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white text-sm font-bold ${s.color}`,
									children: s.n
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs md:text-sm font-bold text-[#0F172A]",
									children: s.label
								}),
								s.active && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4 text-[#16A34A] ml-auto hidden md:block" })
							]
						}, s.n))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-3 rounded-2xl border border-[#FCA5A5] bg-[#FEF2F2] p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "h-5 w-5 text-[#DC2626] shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-[#7F1D1D] leading-relaxed",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Not for emergencies." }), " For chest pain, heavy bleeding, breathing difficulty, or any life-threatening condition, go straight to the nearest hospital emergency department. Do not book here."]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-3xl border border-[#FDE68A] bg-[#FFFBEB] p-5 md:p-6 flex flex-col md:flex-row md:items-end gap-3 shadow-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
									htmlFor: "quick-profile-number",
									className: "text-[#92400E] font-bold flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, { className: "h-4 w-4" }), " Quick consultation by profile number"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-[#78350F] mt-1",
									children: "Enter your D-Coramed profile number to pre-fill your details and drop into a doctor's waiting room instantly."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "quick-profile-number",
									name: "profile_number",
									value: quickPn,
									onChange: (e) => setQuickPn(e.target.value.toUpperCase()),
									placeholder: "DCM-001234",
									className: "mt-2 uppercase bg-white border-[#FDE68A] text-[#0F172A]"
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							onClick: quickBookByProfile,
							disabled: quickBusy,
							className: "bg-[#F59E0B] hover:bg-[#D97706] text-white font-bold rounded-xl h-11 px-5",
							children: quickBusy ? "Loading…" : "Load my profile"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid lg:grid-cols-5 gap-6 items-start",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "lg:col-span-3 rounded-3xl bg-white border border-[#E2E8F0] p-5 md:p-6 space-y-5 shadow-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
									className: "font-bold text-lg text-[#0F172A] flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "flex h-8 w-8 items-center justify-center rounded-full bg-[#CCFBF1] text-[#0F766E]",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "h-4 w-4" })
									}), " Patient details"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										htmlFor: "patient-full-name",
										className: "text-[#334155] font-semibold",
										children: "Full Name *"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										id: "patient-full-name",
										name: "full_name",
										autoComplete: "name",
										value: patient.full_name,
										onChange: (e) => {
											setPatient({
												...patient,
												full_name: e.target.value
											});
											setFieldErrors((x) => ({
												...x,
												full_name: void 0
											}));
										},
										placeholder: "e.g. Adaeze Okonkwo",
										className: "mt-1 bg-white border-[#CBD5E1] text-[#0F172A]"
									}),
									fieldErrors.full_name && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-[#DC2626] mt-1",
										children: fieldErrors.full_name
									})
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid sm:grid-cols-2 gap-4",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
											htmlFor: "patient-email",
											className: "text-[#334155] font-semibold",
											children: "Email *"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											id: "patient-email",
											name: "email",
											type: "email",
											autoComplete: "email",
											value: patient.email,
											onChange: (e) => {
												setPatient({
													...patient,
													email: e.target.value
												});
												setFieldErrors((x) => ({
													...x,
													email: void 0
												}));
											},
											placeholder: "you@example.com",
											className: "mt-1 bg-white border-[#CBD5E1] text-[#0F172A]"
										}),
										fieldErrors.email && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-[#DC2626] mt-1",
											children: fieldErrors.email
										})
									] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
											htmlFor: "patient-phone",
											className: "text-[#334155] font-semibold",
											children: "Phone *"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											id: "patient-phone",
											name: "phone",
											type: "tel",
											autoComplete: "tel",
											value: patient.phone,
											onChange: (e) => {
												setPatient({
													...patient,
													phone: e.target.value
												});
												setFieldErrors((x) => ({
													...x,
													phone: void 0
												}));
											},
											placeholder: "0803 123 4567",
											className: "mt-1 bg-white border-[#CBD5E1] text-[#0F172A]"
										}),
										fieldErrors.phone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-[#DC2626] mt-1",
											children: fieldErrors.phone
										})
									] })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "border-t border-[#F1F5F9] pt-5 space-y-5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
											className: "font-bold text-[#0F172A] flex items-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "flex h-8 w-8 items-center justify-center rounded-full bg-[#DBEAFE] text-[#2563EB]",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stethoscope, { className: "h-4 w-4" })
											}), " Choose provider & time"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
											htmlFor: "provider-search",
											className: "text-[#334155] font-semibold",
											children: "Search providers"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "relative mt-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "h-4 w-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												id: "provider-search",
												value: providerSearch,
												onChange: (e) => setProviderSearch(e.target.value),
												placeholder: "Search by name or specialty…",
												className: "pl-9 bg-white border-[#CBD5E1] text-[#0F172A]"
											})]
										})] }),
										providers.some((p) => p.isHospitalOnlineDoctor) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
											className: "text-[#334155] font-semibold",
											children: [
												"Hospital doctors online now (",
												providers.filter((p) => p.isHospitalOnlineDoctor).length,
												")"
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "mt-2 grid sm:grid-cols-2 gap-2",
											children: providers.filter((p) => p.isHospitalOnlineDoctor).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												disabled: !p.bookable,
												onClick: () => {
													setSelectedProvider(p.id);
													setMode("online");
													setFieldErrors((x) => ({
														...x,
														provider: void 0,
														slot: void 0
													}));
												},
												className: "text-left rounded-2xl p-3 border-2 disabled:opacity-60",
												style: {
													backgroundColor: selectedProvider === p.id ? "#7C3AED" : "#EDE9FE",
													borderColor: "#7C3AED",
													color: selectedProvider === p.id ? "#FFFFFF" : "#0F172A"
												},
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "font-black text-sm",
														children: ["🟢 ", p.full_name]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "text-xs font-bold opacity-80",
														children: [p.specialty, " · Online consultation"]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "text-sm font-black mt-1",
														children: NGN.format(Math.round((p.consultation_fee_kobo ?? 0) / 100))
													}),
													!p.bookable && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "text-[11px] font-bold mt-1",
														children: "Not bookable yet: doctor login or fee missing in Hospital Admin"
													})
												]
											}, p.hospitalOnlineDoctorId ?? p.id))
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
												htmlFor: "provider-select",
												className: "text-[#334155] font-semibold",
												children: "Choose a verified provider *"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
												value: selectedProvider,
												onValueChange: (v) => {
													setSelectedProvider(v);
													setFieldErrors((x) => ({
														...x,
														provider: void 0,
														slot: void 0
													}));
												},
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
													id: "provider-select",
													"aria-label": "Choose a verified provider",
													className: "mt-1 bg-white border-[#CBD5E1] text-[#0F172A]",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: providersLoading ? "Loading providers…" : providers.length ? "Select a provider" : "No active providers yet — approve one in Admin Console" })
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, {
													className: "bg-white",
													children: filteredProviders.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectItem, {
														value: p.id,
														disabled: p.bookable === false,
														className: "text-[#0F172A]",
														children: [
															p.isHospitalOnlineDoctor ? "🟢 " : "",
															p.full_name,
															" · ",
															p.specialty || (p.provider_type === "independent_doctor" ? "Doctor" : "Hospital"),
															" · ",
															NGN.format(Math.round((p.consultation_fee_kobo ?? 15e5) / 100)),
															p.bookable === false ? " · hours not published yet" : ""
														]
													}, p.id))
												})]
											}),
											providersLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-[#64748B] mt-1",
												children: "Loading verified providers…"
											}),
											providersError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "mt-2 flex items-center gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-xs text-[#DC2626]",
													children: providersError
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: loadProviders,
													className: "text-xs font-bold text-[#2563EB] underline",
													children: "Retry"
												})]
											}),
											!providersLoading && !providersError && filteredProviders.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-[#64748B] mt-1",
												children: "No provider matches that search. Clear the search to see all providers."
											}),
											fieldErrors.provider && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-[#DC2626] mt-1",
												children: fieldErrors.provider
											})
										] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
												htmlFor: "nurse-select",
												className: "text-[#334155] font-semibold",
												children: "Add a nurse for vitals (optional)"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
												value: selectedNurse || "none",
												onValueChange: (v) => setSelectedNurse(v === "none" ? "" : v),
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
													id: "nurse-select",
													"aria-label": "Add a nurse for vitals",
													className: "mt-1 bg-white border-[#CBD5E1] text-[#0F172A]",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "No nurse" })
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, {
													className: "bg-white",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
														value: "none",
														className: "text-[#0F172A]",
														children: "No nurse"
													}), nurses.map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectItem, {
														value: n.id,
														className: "text-[#0F172A]",
														children: [
															n.fullName,
															" · ",
															n.specialty,
															" · ",
															NGN.format(Math.round(n.feeKobo / 100))
														]
													}, n.id))]
												})]
											}),
											activeNurse && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-xs text-[#0F766E] mt-1 font-medium",
												children: [
													"Nurse ",
													activeNurse.fullName,
													" will take vitals before your consultation."
												]
											})
										] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
												className: "text-[#334155] font-semibold",
												children: "Visit type *"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "mt-1 grid grid-cols-2 gap-2",
												role: "radiogroup",
												"aria-label": "Visit type",
												children: [["physical", "Physical In-Person Visit"], ["online", "Online Virtual Consultation"]].map(([v, l]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													type: "button",
													role: "radio",
													"aria-checked": mode === v,
													variant: mode === v ? "default" : "outline",
													onClick: () => setMode(v),
													className: mode === v ? "bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold border-[#2563EB]" : "bg-white text-[#334155] border-[#CBD5E1] hover:bg-[#F8FAFC] font-semibold",
													children: l
												}, v))
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-[#64748B] mt-1",
												children: mode === "online" ? "You get a secure consultation link by email after payment." : "You visit the provider in person at the booked time."
											})
										] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
											htmlFor: "consult-reason",
											className: "text-[#334155] font-semibold",
											children: "Reason for consult"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											id: "consult-reason",
											name: "reason",
											value: reason,
											onChange: (e) => setReason(e.target.value),
											placeholder: "e.g. persistent cough, follow-up",
											className: "mt-1 bg-white border-[#CBD5E1] text-[#0F172A]"
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
												htmlFor: "consult-date",
												className: "text-[#334155] font-semibold flex items-center gap-1.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "h-4 w-4 text-[#0F766E]" }), " Date *"]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												id: "consult-date",
												name: "date",
												type: "date",
												value: date,
												min: todayStr,
												onChange: (e) => {
													if (e.target.value) setDate(e.target.value);
												},
												className: "mt-1 bg-white border-[#CBD5E1] text-[#0F172A]"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-[#64748B] mt-1",
												children: formatLongDate(date)
											})
										] }),
										selectedProvider && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												id: "slots-label",
												className: "text-sm font-bold text-[#0F172A] flex items-center gap-1.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "h-4 w-4 text-[#0F766E]" }), " Available time slots *"]
											}),
											slotsLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-xs text-[#64748B] mt-2",
												children: [
													"Loading slots for ",
													formatLongDate(date),
													"…"
												]
											}) : slotsError ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "mt-2 flex items-center gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-xs text-[#DC2626]",
													children: slotsError
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => setDate((d) => d),
													className: "text-xs font-bold text-[#2563EB] underline",
													children: "Retry"
												})]
											}) : slots.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-xs text-[#64748B] mt-1 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3",
												children: "No availability on this day. Try another date."
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												role: "group",
												"aria-labelledby": "slots-label",
												className: "grid grid-cols-3 sm:grid-cols-4 gap-2 mt-2",
												children: slots.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													type: "button",
													size: "sm",
													variant: slot === s.iso ? "default" : "outline",
													disabled: s.taken,
													onClick: () => {
														setSlot(s.iso);
														setFieldErrors((x) => ({
															...x,
															slot: void 0
														}));
													},
													"aria-pressed": slot === s.iso,
													"aria-label": `Book the ${s.label} slot`,
													className: slot === s.iso ? "h-9 text-xs font-bold bg-[#0F766E] hover:bg-[#0D5C56] text-white border-[#0F766E]" : s.taken ? "h-9 text-xs bg-[#F1F5F9] text-[#94A3B8] border-[#E2E8F0] line-through" : "h-9 text-xs bg-white text-[#0F172A] border-[#CBD5E1] hover:bg-[#F0FDF9] hover:border-[#0F766E] font-semibold",
													children: s.label
												}, s.iso))
											}),
											fieldErrors.slot && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-[#DC2626] mt-1",
												children: fieldErrors.slot
											}),
											slot && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-xs text-[#0F766E] font-semibold mt-2",
												children: [
													"Selected: ",
													formatLongDate(date),
													" at ",
													selectedSlotLabel,
													" · ",
													slotMinutes,
													" mins · ",
													mode === "online" ? "Online" : "Physical"
												]
											})
										] })
									]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "lg:col-span-2 space-y-4 lg:sticky lg:top-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-3xl overflow-hidden bg-white border border-[#E2E8F0] shadow-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "bg-[#0F766E] px-5 py-4",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
											className: "font-bold text-white text-base",
											children: "Provider consultation fee"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-[#CCFBF1] mt-0.5",
											children: "What you pay — no hidden charges."
										})]
									}), !activeProvider ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "m-5 text-center text-sm text-[#64748B] py-8 border-2 border-dashed border-[#E2E8F0] rounded-2xl",
										children: "Select a verified provider to see their consultation fee."
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-5",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-center",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex items-center justify-center gap-1.5 text-[11px] uppercase tracking-widest text-[#64748B] font-bold",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-3 w-3 text-[#16A34A]" }),
															" Fee set by ",
															activeProvider.full_name
														]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "text-4xl font-extrabold text-[#0F172A] mt-1",
														children: NGN.format(fee)
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "mt-1 inline-flex items-center gap-1 rounded-full bg-[#F0FDF9] border border-[#CCFBF1] text-[#0F766E] text-xs font-semibold px-2.5 py-1",
														children: [
															activeProvider.specialty || "General Consultation",
															" · ",
															mode === "online" ? "Online" : "Physical"
														]
													})
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "mt-5 space-y-2 text-sm",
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
														className: "border-t border-[#E2E8F0] pt-2 flex justify-between font-bold text-[#0F172A]",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "You Pay" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: NGN.format(total) })]
													})
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "mt-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-3 text-xs text-[#475569] space-y-1",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
															className: "text-[#0F172A]",
															children: "When:"
														}),
														" ",
														slot ? `${formatLongDate(date)} · ${selectedSlotLabel}` : "Pick a date and time"
													] }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
															className: "text-[#0F172A]",
															children: "Where:"
														}),
														" ",
														mode === "online" ? "Online — link sent by email" : "In person at provider location"
													] }),
													reason && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
															className: "text-[#0F172A]",
															children: "Reason:"
														}),
														" ",
														reason
													] })
												]
											})
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-3xl bg-white border border-[#E2E8F0] p-5 shadow-sm",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
											className: "font-bold text-[#0F172A] flex items-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "h-4 w-4 text-[#16A34A]" }), " Secure checkout"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
											className: "mt-2 text-xs text-[#475569] space-y-1.5",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
													className: "flex gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4 text-[#16A34A] shrink-0" }), " Payment via Paystack — card, transfer, or USSD."]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
													className: "flex gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4 text-[#16A34A] shrink-0" }), " Split payment: provider is paid after your consultation."]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
													className: "flex gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4 text-[#16A34A] shrink-0" }), " NDPA-compliant. Only you and your provider see clinical details."]
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											size: "lg",
											onClick: openCheckout,
											disabled: !canProceed,
											className: "w-full mt-4 bg-[#0F766E] hover:bg-[#0D5C56] text-white font-bold rounded-2xl h-12 px-6 disabled:bg-[#CBD5E1] disabled:text-[#64748B]",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CreditCard, { className: "h-5 w-5" }),
												" ",
												canProceed ? `Proceed to Checkout · ${NGN.format(total)}` : "Complete details to continue"
											]
										}),
										!canProceed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-[#64748B] text-center mt-2",
											children: "Fill name, valid email, phone, provider and a time slot to unlock checkout."
										})
									]
								}),
								!user && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-center text-sm text-[#64748B] bg-white border border-[#E2E8F0] rounded-2xl p-4",
									children: "No account needed — just fill in your details and pay. We email your consultation link to you."
								})
							]
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFooter, {}),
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
				userId: user?.id ?? null,
				hospitalId: activeProvider?.hospitalId ?? null,
				hospitalOnlineDoctorId: activeProvider?.hospitalOnlineDoctorId ?? null,
				doctorUserId: activeProvider?.doctorUserId ?? null
			})
		]
	});
}
function buildSlots(dateStr, availability, taken, hospitalOnlineDoctor = false) {
	if (hospitalOnlineDoctor && (!availability || availability.length === 0)) availability = [
		0,
		1,
		2,
		3,
		4,
		5,
		6
	].map((d) => ({
		day_of_week: d,
		start_time: "08:00",
		end_time: "20:00",
		slot_minutes: 30
	}));
	const d = /* @__PURE__ */ new Date(dateStr + "T00:00:00");
	if (Number.isNaN(d.getTime())) return [];
	const dow = d.getDay();
	const blocks = (availability ?? []).filter((a) => a?.day_of_week === dow);
	const out = [];
	const now = /* @__PURE__ */ new Date();
	const takenNormalized = /* @__PURE__ */ new Set();
	taken.forEach((t) => {
		takenNormalized.add(t);
		try {
			const dt = new Date(t);
			if (!Number.isNaN(dt.getTime())) takenNormalized.add(dt.toISOString());
		} catch {}
	});
	for (const b of blocks) {
		const slotMinutes = Number(b.slot_minutes) > 0 ? Number(b.slot_minutes) : 30;
		const [sh, sm] = String(b.start_time ?? "09:00").split(":").map(Number);
		const [eh, em] = String(b.end_time ?? "17:00").split(":").map(Number);
		if ([
			sh,
			sm,
			eh,
			em
		].some((n) => Number.isNaN(n))) continue;
		const start = new Date(d);
		start.setHours(sh, sm || 0, 0, 0);
		const end = new Date(d);
		end.setHours(eh, em || 0, 0, 0);
		if (end <= start) continue;
		for (let t = new Date(start); t < end; t = new Date(t.getTime() + slotMinutes * 6e4)) {
			const iso = t.toISOString();
			const localKey = `${dateStr}T${String(t.getHours()).padStart(2, "0")}:${String(t.getMinutes()).padStart(2, "0")}:00`;
			out.push({
				iso,
				label: t.toLocaleTimeString([], {
					hour: "2-digit",
					minute: "2-digit"
				}),
				taken: takenNormalized.has(iso) || takenNormalized.has(localKey) || t < now,
				minutes: slotMinutes
			});
		}
	}
	return out.sort((a, b) => a.iso.localeCompare(b.iso));
}
function SplitRow({ label, amount, tone }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex justify-between",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: tone === "accent" ? "text-[#0F766E]" : "text-[#64748B]",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "font-semibold text-[#0F172A]",
			children: NGN.format(amount)
		})]
	});
}
function ConsentModal({ open, onOpenChange, fee, nurseFee, total, commission, payout, patient, providerId, nurseProviderId, scheduledAt, durationMinutes, reason, mode, userId, hospitalId, hospitalOnlineDoctorId, doctorUserId }) {
	const [scrolledToEnd, setScrolledToEnd] = (0, import_react.useState)(false);
	const [agreed, setAgreed] = (0, import_react.useState)(false);
	const [submitting, setSubmitting] = (0, import_react.useState)(false);
	const scrollRef = (0, import_react.useRef)(null);
	const navigate = useNavigate();
	const initPaystack = useServerFn(initPaystackTransaction);
	const startHospitalOnlinePay = useServerFn(startHospitalOnlineBookingPayment);
	const notify = useServerFn(sendBookingReminder);
	const ensurePatient = useServerFn(getOrCreatePatient);
	const guestBook = useServerFn(createGuestBooking);
	(0, import_react.useEffect)(() => {
		if (!open) {
			setScrolledToEnd(false);
			setAgreed(false);
			setSubmitting(false);
			return;
		}
		const t = window.setTimeout(() => {
			const el = scrollRef.current;
			if (el && el.scrollHeight <= el.clientHeight + 4) setScrolledToEnd(true);
		}, 50);
		return () => window.clearTimeout(t);
	}, [open]);
	function onScroll() {
		const el = scrollRef.current;
		if (!el) return;
		if (el.scrollTop + el.clientHeight >= el.scrollHeight - 4) setScrolledToEnd(true);
	}
	async function authorize() {
		if (!agreed || submitting) return;
		if (!providerId) return toast.error("Choose a provider first.");
		if (!scheduledAt) return toast.error("Pick a time slot first.");
		if (!patient.full_name.trim() || !isValidEmail(patient.email) || !isValidNigerianPhone(patient.phone)) return toast.error("Check your name, email and phone before paying.");
		if (!(total > 0)) return toast.error("This booking has no valid fee. Please choose another provider.");
		setSubmitting(true);
		let hospDocId = hospitalOnlineDoctorId ?? null;
		let hospId = hospitalId ?? null;
		let docUserId = doctorUserId ?? null;
		if (!hospDocId) try {
			const rawId = providerId.startsWith("hospital-doctor:") ? providerId.slice(16) : providerId;
			const { data: hd } = await supabase.from("hospital_online_doctors").select("*").eq("is_online", true).eq("is_active", true).or(`user_id.eq.${rawId},id.eq.${rawId},staff_id.eq.${rawId}`).limit(1).maybeSingle();
			if (hd) {
				hospDocId = hd.id ?? null;
				hospId = hd.hospital_id ?? hospId;
				docUserId = hd.user_id ?? docUserId;
			}
		} catch {}
		if (!userId && hospDocId) {
			try {
				if (!docUserId) throw new Error("This doctor is not linked yet. Please choose another online doctor.");
				const bookingId = crypto.randomUUID();
				const { error: bErr } = await supabase.from("bookings").insert({
					id: bookingId,
					provider_id: docUserId,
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
					status: "pending_payment",
					hospital_id: hospId,
					hospital_online_doctor_id: hospDocId,
					doctor_user_id: docUserId,
					patient_name: patient.full_name.trim(),
					patient_email: patient.email.trim(),
					patient_phone: patient.phone.trim()
				});
				if (bErr) throw bErr;
				const { authorizationUrl } = await startHospitalOnlinePay({ data: {
					bookingId,
					email: patient.email.trim(),
					callbackUrl: `${window.location.origin}/consult/${bookingId}`
				} });
				if (!authorizationUrl) throw new Error("Paystack did not return a checkout link.");
				window.location.href = authorizationUrl;
			} catch (e) {
				setSubmitting(false);
				toast.error(e?.message ?? "We couldn't start your booking. Please try again.");
			}
			return;
		}
		if (!userId) {
			try {
				const res = await guestBook({ data: {
					providerId,
					nurseProviderId,
					fullName: patient.full_name.trim(),
					email: patient.email.trim(),
					phone: patient.phone.trim(),
					reason: reason || void 0,
					consultationMode: mode,
					scheduledAt,
					durationMinutes,
					consent: true,
					callbackOrigin: window.location.origin
				} });
				if (!res?.authorizationUrl) throw new Error("Paystack did not return a checkout link.");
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
				fullName: patient.full_name.trim(),
				phone: patient.phone.trim()
			} });
			if (!res?.id) throw new Error("Could not open your patient record");
			patientId = res.id;
		} catch (e) {
			setSubmitting(false);
			return toast.error(e?.message ?? "Could not create patient record");
		}
		let booking = null;
		try {
			const { data, error: bErr } = await supabase.from("bookings").insert({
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
				status: "pending_payment",
				hospital_id: hospId,
				hospital_online_doctor_id: hospDocId,
				doctor_user_id: docUserId ?? providerId,
				patient_name: patient.full_name.trim(),
				patient_email: patient.email.trim(),
				patient_phone: patient.phone.trim()
			}).select("id").single();
			if (bErr) throw bErr;
			booking = data;
			if (!booking?.id) throw new Error("Booking failed");
		} catch (e) {
			setSubmitting(false);
			toast.error(e?.message ?? "Booking failed. Please try again.");
			return;
		}
		notify({ data: {
			bookingId: booking.id,
			kind: "booking_confirmed"
		} }).catch(() => {});
		try {
			const { authorizationUrl, reference } = await (hospDocId ? startHospitalOnlinePay : initPaystack)({ data: {
				bookingId: booking.id,
				email: patient.email.trim(),
				callbackUrl: `${window.location.origin}/consult/${booking.id}`
			} });
			if (!authorizationUrl) throw new Error("Paystack did not return a checkout link.");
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
			const reasonMsg = e?.message ?? "Paystack init failed";
			await supabase.from("payment_attempts").insert({
				booking_id: booking.id,
				patient_user_id: userId,
				reference: `failed-${Date.now()}`,
				amount_kobo: total * 100,
				status: "failed",
				failure_reason: reasonMsg
			});
			toast.error(`${reasonMsg}. You can retry from your appointments list.`, { duration: 8e3 });
			navigate({
				to: "/payment-success",
				search: {
					booking: booking.id,
					reference: void 0
				}
			});
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "max-w-2xl bg-white text-[#0F172A] border-[#E2E8F0]",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, {
					className: "text-[#0F172A] flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-5 w-5 text-[#0F766E]" }), " D-Coramed Telehealth Informed Consent"]
				}) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl bg-[#F0FDF9] border border-[#CCFBF1] p-3 text-sm text-[#0F172A] flex justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["You pay ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: NGN.format(total) })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-[#475569]",
						children: [
							mode === "online" ? "Online" : "Physical",
							" · ",
							durationMinutes,
							" mins"
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					ref: scrollRef,
					onScroll,
					className: "h-64 overflow-y-auto rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-sm leading-relaxed space-y-3 text-[#334155]",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
							className: "text-[#0F172A]",
							children: "1. Nature of Service."
						}), " D-Coramed, operated by Dan Logic Web Solutions, is a technology marketplace connecting patients with independently licensed medical practitioners registered with the Medical and Dental Council of Nigeria (MDCN). Dan Logic Web Solutions is a pure IT intermediary and assumes zero clinical liability."] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
							className: "text-[#0F172A]",
							children: "2. Limitations of Telemedicine."
						}), " Remote consultations cannot replace physical examination. Diagnoses may be limited. If your symptoms worsen or become severe, seek in-person care immediately."] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
								className: "text-[#0F172A]",
								children: "3. Emergency Disclaimer."
							}),
							" D-Coramed is ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "not" }),
							" an emergency service. Do not use this platform for chest pain, heavy bleeding, breathing difficulty, or any life-threatening condition. Proceed directly to the nearest hospital emergency department."
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
								className: "text-[#0F172A]",
								children: "4. Controlled Substances."
							}),
							" Controlled narcotics (including tramadol, codeine, diazepam, fentanyl, morphine) will ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "not" }),
							" be prescribed via this platform. You will be referred to a physical clinic for supervised evaluation."
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
							className: "text-[#0F172A]",
							children: "5. NDPA Data Processing."
						}), " Your data is processed under the Nigeria Data Protection Act 2023. Clinical logs are protected by row-level security — only you and your assigned provider may view them; Dan Logic administrators cannot access clinical dialogue."] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
								className: "text-[#0F172A]",
								children: "6. Payment."
							}),
							" You authorise a single secure Paystack transaction of ",
							NGN.format(total),
							" for this consultation. No other charge is made for this booking."
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
							className: "text-[#0F172A]",
							children: "7. Consent to Record."
						}), " The consultation may be logged (chat, clinical notes, prescriptions) for regulatory and continuity-of-care purposes, protected by NDPA safeguards."] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
							className: "text-[#0F172A]",
							children: "8. Right to Withdraw."
						}), " You may terminate the consultation at any time. Refund policy follows the provider's discretion and MDCN telemedicine guidelines."] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[#0F766E] font-bold",
							children: "You must scroll to the very bottom of this notice before you can agree."
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: `rounded-xl border p-4 transition ${scrolledToEnd ? "border-[#0F766E] bg-[#F0FDF9]" : "border-[#E2E8F0] bg-[#F8FAFC] opacity-70"}`,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-start gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
							id: "agree",
							disabled: !scrolledToEnd,
							checked: agreed,
							onCheckedChange: (v) => setAgreed(v === true),
							className: "border-[#94A3B8]"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							htmlFor: "agree",
							className: `text-sm ${scrolledToEnd ? "text-[#0F172A]" : "text-[#64748B]"}`,
							children: "I have read and understood the D-Coramed Telehealth Informed Consent and Emergency Disclaimer, and I agree to proceed."
						})]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col gap-2",
					children: [
						!scrolledToEnd && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 text-xs text-[#64748B]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "h-3.5 w-3.5" }), " Controls unlock after you scroll through the full consent text."]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							size: "lg",
							onClick: authorize,
							disabled: !agreed || submitting,
							className: "w-full bg-[#0F766E] hover:bg-[#0D5C56] text-white font-bold disabled:bg-[#CBD5E1] disabled:text-[#64748B]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CreditCard, { className: "h-5 w-5" }), submitting ? "Authorizing..." : `Authorize Secure Paystack Transaction · ${NGN.format(total)}`]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-center text-xs text-[#64748B]",
							children: "Secure via Paystack · You will be redirected to complete payment · Then to your consultation page. · v18.2"
						})
					]
				})
			]
		})
	});
}
//#endregion
export { Booking as component };
