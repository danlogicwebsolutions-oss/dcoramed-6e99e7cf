import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { n as requireSupabaseAuth } from "./auth-middleware-0kJJPO4s.mjs";
import { t as createSsrRpc } from "./createSsrRpc-ibRs72SG.mjs";
import { c as stringType, o as objectType, r as enumType, t as arrayType } from "../_libs/zod.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth } from "./use-auth-oI6wqyqc.mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { H as ShieldCheck, K as Send, Ln as Clock, Mn as CreditCard, N as Sparkles, U as ShieldAlert, ar as CalendarDays, h as UserRoundPlus, ir as CalendarX2, k as Stethoscope, pr as Bot, un as HeartPulse } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as PageShell } from "./page-shell-As-1xlSs.mjs";
import { t as Checkbox } from "./checkbox-kt6FvQcE.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-Dg1urBTx.mjs";
import { r as reportTriageGateBlock } from "./admin-alerts.functions-DtsD2vey.mjs";
import { n as checkProviderSlot, r as recordBookingRequested } from "./booking-ops.functions-CdwBLlN2.mjs";
import { t as HEALTH_SPECIALTIES } from "./specialties-DBQUi0W3.mjs";
import { t as ProfileAvatar } from "./profile-avatar-CcLiJcx2.mjs";
import { n as initPaystackTransaction } from "./paystack.functions-D-ah5A7l.mjs";
import { t as sendBookingReminder } from "./notifications.functions-CFMXfXwQ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/book-consult-CGOtYLqf.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var DAY_LABEL = [
	"Sun",
	"Mon",
	"Tue",
	"Wed",
	"Thu",
	"Fri",
	"Sat"
];
function localDateStr(d) {
	return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
/** Weekly pattern summary, e.g. "Mon, Wed, Fri". */
function weeklyDays(rows) {
	return [...new Set(rows.map((r) => r.day_of_week))].sort((a, b) => a - b).map((d) => DAY_LABEL[d] ?? "");
}
/**
* First bookable slot from `now` within `horizonDays`, skipping slots already
* booked (`taken`, ISO strings) and slots inside a blackout window.
*/
function findNextAvailable(rows, taken, blackouts = [], now = /* @__PURE__ */ new Date(), horizonDays = 14) {
	if (rows.length === 0) return null;
	const blocked = blackouts.map((b) => [new Date(b.starts_at).getTime(), new Date(b.ends_at).getTime()]);
	for (let offset = 0; offset < horizonDays; offset++) {
		const day = new Date(now);
		day.setDate(day.getDate() + offset);
		day.setHours(0, 0, 0, 0);
		const dow = day.getDay();
		for (const r of rows.filter((x) => x.day_of_week === dow)) {
			const [sh, sm] = r.start_time.split(":").map(Number);
			const [eh, em] = r.end_time.split(":").map(Number);
			const start = new Date(day);
			start.setHours(sh ?? 0, sm ?? 0, 0, 0);
			const end = new Date(day);
			end.setHours(eh ?? 0, em ?? 0, 0, 0);
			const step = (r.slot_minutes || 30) * 6e4;
			for (let t = new Date(start); t < end; t = new Date(t.getTime() + step)) {
				if (t <= now) continue;
				const iso = t.toISOString();
				if (taken.has(iso)) continue;
				if (blocked.some(([s, e]) => t.getTime() < e && t.getTime() + step > s)) continue;
				const isToday = offset === 0;
				const isTomorrow = offset === 1;
				const time = t.toLocaleTimeString([], {
					hour: "2-digit",
					minute: "2-digit"
				});
				const dayLabel = isToday ? "Today" : isTomorrow ? "Tomorrow" : t.toLocaleDateString([], {
					weekday: "short",
					day: "numeric",
					month: "short"
				});
				return {
					iso,
					date: localDateStr(t),
					label: `${dayLabel} · ${time}`,
					time
				};
			}
		}
	}
	return null;
}
/**
* Busy (blackout) windows for a single provider, exposed to signed-in patients
* so the scheduler can hide unavailable slots. Only start/end timestamps are
* returned — reason notes stay private to the provider and platform admins.
*/
var getProviderBusyWindows = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => {
	if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(input.providerId)) throw new Error("Invalid provider");
	if (Number.isNaN(Date.parse(input.from)) || Number.isNaN(Date.parse(input.to))) throw new Error("Invalid date range");
	return input;
}).handler(createSsrRpc("b9ae23ea4b91a256d0c159c2a7cfa4411c673bc7e07f30475203c70cd1c1caed"));
/**
* Authoritative consultation fee quote for a provider.
*
* The client never decides what a consultation costs — it asks for a quote,
* displays it, and the same arithmetic is re-derived at payment initialisation.
*/
var calculateBookingFee = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => objectType({
	providerId: stringType().uuid(),
	nurseProviderId: stringType().uuid().nullish()
}).parse(data)).handler(createSsrRpc("7e430ac74d7c0d1de2f1277d2af5dd0f1b4d14879f9c30cf6413530b0c1deed6"));
var schema$1 = objectType({
	messages: arrayType(objectType({
		role: enumType(["user", "assistant"]),
		content: stringType().min(1).max(4e3)
	})).min(1).max(30),
	sessionId: stringType().uuid().optional()
});
/** AI symptom triage before booking. Result is stored in triage_sessions for the patient only. */
var runTriage = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => schema$1.parse(d)).handler(createSsrRpc("c07a62b6e053d24d8a6a05fea15427cef61098f54a2eeffa334685e32a9759c4"));
var attachSchema = objectType({
	sessionId: stringType().uuid(),
	bookingId: stringType().uuid()
});
/** Links a completed triage session to the booking it produced. */
var attachTriageToBooking = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => attachSchema.parse(d)).handler(createSsrRpc("3e9f28183276345405a4b579f8052e04576db2d014c5798cc3e4a7904f0a6aa3"));
function TriageChat({ onComplete }) {
	const triage = useServerFn(runTriage);
	const [open, setOpen] = (0, import_react.useState)(false);
	const [messages, setMessages] = (0, import_react.useState)([]);
	const [input, setInput] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [result, setResult] = (0, import_react.useState)(null);
	async function send(text) {
		const trimmed = text.trim();
		if (!trimmed || busy) return;
		const next = [...messages, {
			role: "user",
			content: trimmed
		}];
		setMessages(next);
		setInput("");
		setBusy(true);
		try {
			const r = await triage({ data: {
				messages: next,
				sessionId: result?.sessionId
			} });
			setMessages([...next, {
				role: "assistant",
				content: r.reply
			}]);
			setResult(r);
			if (r.done && r.summary) onComplete?.({
				summary: r.summary,
				urgency: r.urgency,
				specialty: r.suggestedSpecialty,
				sessionId: r.sessionId
			});
		} catch (e) {
			toast.error(e?.message ?? "Triage is unavailable right now.");
		} finally {
			setBusy(false);
		}
	}
	if (!open) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		onClick: () => {
			setOpen(true);
			send("I would like help describing my symptoms before booking.");
		},
		className: "w-full text-left glass-panel rounded-2xl p-4 flex items-center gap-3 hover:border-accent/50 transition",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "h-10 w-10 rounded-xl bg-gradient-to-br from-primary to-accent text-primary-foreground grid place-items-center",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-5 w-5" })
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "font-semibold text-primary text-sm",
			children: "Not sure which doctor you need?"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "text-xs text-muted-foreground",
			children: "Run a quick AI symptom check first — it is not a diagnosis."
		})] })]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "glass-panel rounded-2xl p-4 space-y-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 text-sm font-semibold text-primary",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bot, { className: "h-4 w-4 text-accent" }), " AI symptom check"]
				}), result && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
					variant: result.urgency === "emergency" ? "destructive" : "outline",
					children: result.urgency
				})]
			}),
			result?.urgency === "emergency" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start gap-2 rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, { className: "h-4 w-4 shrink-0" }), "These symptoms may need emergency care. Go to the nearest emergency department or call local emergency services now — do not wait for an online consult."]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "max-h-72 overflow-y-auto space-y-2 pr-1",
				children: [messages.filter((_, i) => i > 0).map((m, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: m.role === "user" ? "text-right" : "text-left",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: `inline-block rounded-2xl px-3 py-2 text-sm ${m.role === "user" ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"}`,
						children: m.content
					})
				}, i)), busy && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-xs text-muted-foreground",
					children: "Thinking…"
				})]
			}),
			result?.summary && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-xl border border-accent/30 bg-accent/5 p-3 text-xs",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "font-semibold text-accent mb-1",
						children: "Summary for your doctor"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: result.summary }),
					result.suggestedSpecialty && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 text-muted-foreground",
						children: ["Suggested specialty: ", result.suggestedSpecialty]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "flex gap-2",
				onSubmit: (e) => {
					e.preventDefault();
					send(input);
				},
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					value: input,
					onChange: (e) => setInput(e.target.value),
					placeholder: "Describe your symptoms…",
					disabled: busy,
					"aria-label": "Describe your symptoms"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "submit",
					size: "icon",
					disabled: busy || !input.trim(),
					"aria-label": "Send",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "h-4 w-4" })
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[11px] text-muted-foreground",
				children: "This assistant does not diagnose or prescribe. A licensed D-Coramed doctor reviews everything during your consult."
			})
		]
	});
}
var schema = objectType({ bookingId: stringType().uuid() });
/**
* Sends the post-booking confirmation pair. The caller must be a party to the
* booking (or a platform admin); everything else is resolved server-side so no
* recipient address can be supplied by the browser.
*/
var sendBookingEmails = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => schema.parse(d)).handler(createSsrRpc("0b0ca2713f9068205a41a5f384bf4c1f8b2ebb44cf1b7e135a036d16b8ab59c4"));
var NGN = new Intl.NumberFormat("en-NG", {
	style: "currency",
	currency: "NGN",
	maximumFractionDigits: 0
});
function buildSlots(dateStr, availability, taken, blackouts = []) {
	const d = /* @__PURE__ */ new Date(dateStr + "T00:00:00");
	const dow = d.getDay();
	const out = [];
	const blocked = blackouts.map((b) => [new Date(b.starts_at).getTime(), new Date(b.ends_at).getTime()]);
	for (const b of availability.filter((a) => a.day_of_week === dow)) {
		const [sh, sm] = b.start_time.split(":").map(Number);
		const [eh, em] = b.end_time.split(":").map(Number);
		const start = new Date(d);
		start.setHours(sh, sm, 0, 0);
		const end = new Date(d);
		end.setHours(eh, em, 0, 0);
		for (let t = new Date(start); t < end; t = new Date(t.getTime() + b.slot_minutes * 6e4)) {
			const iso = t.toISOString();
			const slotEnd = t.getTime() + b.slot_minutes * 6e4;
			if (blocked.some(([s, e]) => t.getTime() < e && slotEnd > s)) continue;
			out.push({
				iso,
				label: t.toLocaleTimeString([], {
					hour: "2-digit",
					minute: "2-digit"
				}),
				taken: taken.has(iso) || t < /* @__PURE__ */ new Date()
			});
		}
	}
	return out;
}
function BookConsult() {
	const { user, profile } = useAuth();
	const initPaystack = useServerFn(initPaystackTransaction);
	const checkSlot = useServerFn(checkProviderSlot);
	const notify = useServerFn(sendBookingReminder);
	const recordRequested = useServerFn(recordBookingRequested);
	const fetchBusyWindows = useServerFn(getProviderBusyWindows);
	const quoteFee = useServerFn(calculateBookingFee);
	const attachTriage = useServerFn(attachTriageToBooking);
	const bookingEmails = useServerFn(sendBookingEmails);
	const [triageSessionId, setTriageSessionId] = (0, import_react.useState)(null);
	const [providers, setProviders] = (0, import_react.useState)([]);
	const [commissionPct, setCommissionPct] = (0, import_react.useState)(20);
	const [providerId, setProviderId] = (0, import_react.useState)("");
	const [date, setDate] = (0, import_react.useState)(() => (/* @__PURE__ */ new Date()).toISOString().slice(0, 10));
	const [availability, setAvailability] = (0, import_react.useState)([]);
	const [taken, setTaken] = (0, import_react.useState)(/* @__PURE__ */ new Set());
	const [blackouts, setBlackouts] = (0, import_react.useState)([]);
	const [slot, setSlot] = (0, import_react.useState)("");
	const [reason, setReason] = (0, import_react.useState)("");
	const [consent, setConsent] = (0, import_react.useState)(false);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [search, setSearch] = (0, import_react.useState)("");
	const [specialtyFilter, setSpecialtyFilter] = (0, import_react.useState)("all");
	const [dirAvailability, setDirAvailability] = (0, import_react.useState)(null);
	const pendingSlot = (0, import_react.useRef)(null);
	const [dirTaken, setDirTaken] = (0, import_react.useState)({});
	const [dirBlackouts, setDirBlackouts] = (0, import_react.useState)({});
	const nextByProvider = {};
	if (dirAvailability) for (const p of providers) {
		const rows = dirAvailability.filter((r) => r.provider_id === p.id);
		nextByProvider[p.id] = {
			next: findNextAvailable(rows, dirTaken[p.id] ?? /* @__PURE__ */ new Set(), dirBlackouts[p.id] ?? []),
			days: weeklyDays(rows)
		};
	}
	const q = search.trim().toLowerCase();
	const visibleProviders = providers.filter((p) => {
		if (specialtyFilter !== "all" && p.specialty !== specialtyFilter) return false;
		if (!q) return true;
		return `${p.full_name ?? ""} ${p.specialty ?? ""} ${p.provider_type ?? ""}`.toLowerCase().includes(q);
	}).sort((a, b) => {
		const an = nextByProvider[a.id]?.next?.iso ?? "";
		const bn = nextByProvider[b.id]?.next?.iso ?? "";
		if (an && bn) return an < bn ? -1 : an > bn ? 1 : 0;
		if (an) return -1;
		if (bn) return 1;
		return 0;
	});
	const activeProvider = providers.find((p) => p.id === providerId);
	const [nurses, setNurses] = (0, import_react.useState)([]);
	const [nurseId, setNurseId] = (0, import_react.useState)("");
	const activeNurse = nurses.find((n) => n.id === nurseId);
	const [quote, setQuote] = (0, import_react.useState)(null);
	const fee = quote?.feeNgn ?? (activeProvider ? Math.round((activeProvider.consultation_fee_kobo ?? 15e5) / 100) : 0);
	const effectivePct = quote?.commissionPercent ?? commissionPct;
	const commission = quote ? Math.round(quote.platformCommissionKobo / 100) : Math.round(fee * (effectivePct / 100));
	const payout = quote ? Math.round(quote.providerShareKobo / 100) : fee - commission;
	const nurseFee = quote ? Math.round((quote.nurseFeeKobo ?? 0) / 100) : activeNurse ? Math.round((activeNurse.consultation_fee_kobo ?? 5e5) / 100) : 0;
	const total = quote?.totalNgn ?? fee + nurseFee;
	(0, import_react.useEffect)(() => {
		if (!providerId) {
			setQuote(null);
			return;
		}
		let cancelled = false;
		quoteFee({ data: {
			providerId,
			nurseProviderId: nurseId || null
		} }).then((q) => {
			if (!cancelled) setQuote(q);
		}).catch(() => {
			if (!cancelled) setQuote(null);
		});
		return () => {
			cancelled = true;
		};
	}, [providerId, nurseId]);
	(0, import_react.useEffect)(() => {
		(async () => {
			const { data } = await supabase.rpc("list_nurse_directory");
			setNurses(data ?? []);
		})();
	}, []);
	(0, import_react.useEffect)(() => {
		(async () => {
			const [{ data: settings }, { data: provs }] = await Promise.all([supabase.from("system_settings").select("platform_commission_percent").limit(1).maybeSingle(), supabase.rpc("list_provider_directory")]);
			if (settings) setCommissionPct(settings.platform_commission_percent);
			setProviders((provs ?? []).filter((p) => p.availability_set !== false));
		})();
	}, []);
	(0, import_react.useEffect)(() => {
		(async () => {
			const from = (/* @__PURE__ */ new Date()).toISOString();
			const to = new Date(Date.now() + 14 * 864e5).toISOString();
			const [{ data: av }, { data: bk }, { data: bo }] = await Promise.all([
				supabase.from("provider_availability").select("provider_id,day_of_week,start_time,end_time,slot_minutes").eq("active", true),
				supabase.from("bookings").select("provider_id,scheduled_at").gte("scheduled_at", from).lte("scheduled_at", to),
				supabase.from("provider_blackouts").select("provider_id,starts_at,ends_at").gte("ends_at", from)
			]);
			const takenMap = {};
			for (const b of bk ?? []) {
				if (!b.scheduled_at) continue;
				(takenMap[b.provider_id] ??= /* @__PURE__ */ new Set()).add(new Date(b.scheduled_at).toISOString());
			}
			const boMap = {};
			for (const b of bo ?? []) (boMap[b.provider_id] ??= []).push({
				starts_at: b.starts_at,
				ends_at: b.ends_at
			});
			setDirTaken(takenMap);
			setDirBlackouts(boMap);
			setDirAvailability(av ?? []);
		})();
	}, []);
	(0, import_react.useEffect)(() => {
		if (!providerId) {
			setAvailability([]);
			setTaken(/* @__PURE__ */ new Set());
			setBlackouts([]);
			return;
		}
		(async () => {
			const [{ data: av }, { data: bk }, bo] = await Promise.all([
				supabase.from("provider_availability").select("*").eq("provider_id", providerId).eq("active", true),
				supabase.from("bookings").select("scheduled_at").eq("provider_id", providerId).gte("scheduled_at", `${date}T00:00:00Z`).lte("scheduled_at", `${date}T23:59:59Z`),
				fetchBusyWindows({ data: {
					providerId,
					from: `${date}T00:00:00Z`,
					to: `${date}T23:59:59Z`
				} }).catch(() => [])
			]);
			setAvailability(av ?? []);
			setTaken(new Set((bk ?? []).map((b) => b.scheduled_at)));
			setBlackouts(bo ?? []);
			setSlot(pendingSlot.current ?? "");
			pendingSlot.current = null;
		})();
	}, [providerId, date]);
	const slots = buildSlots(date, availability, taken, blackouts);
	const ready = !!providerId && !!slot && consent && !!user && !!triageSessionId;
	async function requestConsult() {
		if (!user || !ready) {
			const missing = [
				!providerId ? "provider" : null,
				!slot ? "time_slot" : null,
				!consent ? "consent" : null,
				!triageSessionId ? "completed_triage" : null
			].filter(Boolean);
			if (missing.length) reportTriageGateBlock({ data: {
				reason: missing.includes("completed_triage") ? "Patient attempted to book without completing the mandatory AI triage session." : `Booking attempt incomplete: missing ${missing.join(", ")}.`,
				providerId: providerId || null,
				scheduledAt: slot || null,
				missing
			} }).catch(() => {});
			return;
		}
		setBusy(true);
		try {
			const conflict = await checkSlot({ data: {
				providerId,
				scheduledAt: slot
			} });
			if (!conflict.ok) throw new Error(conflict.reason ?? "That slot is no longer available.");
			const { data: existing } = await supabase.from("patients").select("id").eq("user_id", user.id).maybeSingle();
			let patientId = existing?.id;
			if (!patientId) {
				const { data: created, error } = await supabase.from("patients").insert({
					user_id: user.id,
					full_name: profile?.full_name ?? user.email ?? "Patient",
					email: user.email ?? "",
					phone: profile?.phone ?? null
				}).select("id").single();
				if (error || !created) throw new Error(error?.message ?? "Could not create your patient record");
				patientId = created.id;
			}
			const { data: booking, error: bErr } = await supabase.from("bookings").insert({
				patient_id: patientId,
				provider_id: providerId,
				nurse_provider_id: nurseId || null,
				session_fee_kobo: fee * 100,
				platform_commission_kobo: commission * 100,
				provider_share_kobo: payout * 100,
				payment_status: "pending",
				consent_agreed: true,
				scheduled_at: slot,
				reason: reason || null,
				status: "pending_payment"
			}).select("id").single();
			if (bErr || !booking) throw new Error(bErr?.message ?? "Booking request failed");
			recordRequested({ data: { bookingId: booking.id } }).catch(() => {});
			notify({ data: {
				bookingId: booking.id,
				kind: "booking_confirmed"
			} }).catch(() => {});
			bookingEmails({ data: { bookingId: booking.id } }).catch(() => {});
			if (triageSessionId) attachTriage({ data: {
				sessionId: triageSessionId,
				bookingId: booking.id
			} }).catch(() => {});
			const { authorizationUrl } = await initPaystack({ data: {
				bookingId: booking.id,
				email: user.email ?? "",
				callbackUrl: `${window.location.origin}/appointments`
			} });
			const ref = (() => {
				try {
					return new URL(authorizationUrl).searchParams.get("reference") ?? authorizationUrl.split("/").pop() ?? "";
				} catch {
					return authorizationUrl.split("/").pop() ?? "";
				}
			})();
			await supabase.from("payment_attempts").insert({
				booking_id: booking.id,
				patient_user_id: user.id,
				reference: ref || `attempt-${Date.now()}`,
				amount_kobo: total * 100,
				status: "initialized"
			});
			window.location.href = authorizationUrl;
		} catch (e) {
			setBusy(false);
			toast.error(e?.message ?? "Could not complete your booking request. Please retry.");
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageShell, {
		icon: CalendarDays,
		eyebrow: "Patient portal",
		title: "Request a consultation",
		description: "Choose a verified doctor or facility, pick a time that works for you and confirm consent. Payment is split securely between your provider and the platform.",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid lg:grid-cols-[1.4fr_1fr] gap-6",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "glass-panel rounded-3xl p-6 space-y-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriageChat, { onComplete: ({ summary, specialty, sessionId }) => {
						setTriageSessionId(sessionId);
						setReason((prev) => prev || summary.slice(0, 240));
						if (specialty) toast.info(`Suggested specialty: ${specialty}`);
					} }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "bc-search",
								children: "Find a verified provider"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid sm:grid-cols-[1fr_auto] gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "bc-search",
									value: search,
									onChange: (e) => setSearch(e.target.value),
									placeholder: "Search by doctor's name or specialty (e.g. Cardiology)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
									value: specialtyFilter,
									onValueChange: setSpecialtyFilter,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
										className: "sm:w-56",
										"aria-label": "Filter by specialty",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "All specialties" })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, {
										className: "max-h-72",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
											value: "all",
											children: "All specialties"
										}), HEALTH_SPECIALTIES.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
											value: s,
											children: s
										}, s))]
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								role: "radiogroup",
								"aria-label": "Verified providers",
								className: "grid sm:grid-cols-2 gap-2 max-h-80 overflow-y-auto pr-1",
								children: [visibleProviders.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground sm:col-span-2",
									children: providers.length ? "No provider matches that search." : "No verified providers available yet."
								}), visibleProviders.map((p) => {
									const avail = nextByProvider[p.id];
									const next = avail?.next ?? null;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: `rounded-2xl border p-3 transition ${providerId === p.id ? "border-primary bg-primary/5 shadow-soft" : "border-border bg-background/60 hover:border-primary/40"}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											role: "radio",
											"aria-checked": providerId === p.id,
											onClick: () => setProviderId(p.id),
											className: "flex w-full items-center gap-3 text-left",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProfileAvatar, {
												path: p.photo_url,
												name: p.full_name,
												className: "h-11 w-11"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "min-w-0",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "block text-sm font-semibold text-primary truncate",
														children: p.full_name
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "block text-xs text-muted-foreground truncate",
														children: p.specialty ?? (p.provider_type === "independent_doctor" ? "Doctor" : "Facility")
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "block text-xs text-accent font-medium",
														children: NGN.format(Math.round((p.consultation_fee_kobo ?? 15e5) / 100))
													})
												]
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-2 flex flex-wrap items-center gap-2 border-t border-border/60 pt-2",
											children: [!dirAvailability ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[11px] text-muted-foreground",
												children: "Checking availability…"
											}) : next ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "inline-flex items-center gap-1 rounded-full border border-accent/40 bg-accent/10 px-2 py-0.5 text-[11px] font-semibold text-accent",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, {
														className: "h-3 w-3",
														"aria-hidden": "true"
													}),
													" Next: ",
													next.label
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												type: "button",
												size: "sm",
												variant: "secondary",
												className: "h-7 text-[11px] ml-auto",
												"aria-label": `Book ${p.full_name} at ${next.label}`,
												onClick: () => {
													pendingSlot.current = next.iso;
													setProviderId(p.id);
													setDate(next.date);
													setSlot(next.iso);
												},
												children: "Book this time"
											})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "inline-flex items-center gap-1 text-[11px] text-muted-foreground",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarX2, {
													className: "h-3 w-3",
													"aria-hidden": "true"
												}), " No open times in the next 14 days"]
											}), avail?.days?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-[11px] text-muted-foreground w-full",
												children: ["Clinic days: ", avail.days.join(", ")]
											}) : null]
										})]
									}, p.id);
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid md:grid-cols-2 gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "bc-date",
							children: "Preferred date"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "bc-date",
							type: "date",
							value: date,
							min: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
							onChange: (e) => setDate(e.target.value)
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "bc-reason",
							children: "Reason for consult"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "bc-reason",
							value: reason,
							onChange: (e) => setReason(e.target.value),
							placeholder: "e.g. persistent cough, follow-up"
						})] })]
					}),
					providerId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						id: "bc-slots",
						className: "text-sm font-medium text-primary",
						children: "Available time slots"
					}), slots.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground mt-1",
						children: "No availability published for this day. Try another date."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						role: "group",
						"aria-labelledby": "bc-slots",
						className: "grid grid-cols-4 gap-2 mt-2",
						children: slots.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							size: "sm",
							variant: slot === s.iso ? "default" : "outline",
							disabled: s.taken,
							onClick: () => setSlot(s.iso),
							"aria-pressed": slot === s.iso,
							"aria-label": `Request the ${s.label} slot`,
							className: "h-8 text-xs",
							children: s.label
						}, s.iso))
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "space-y-3",
						"aria-labelledby": "nurse-addon-title",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							id: "nurse-addon-title",
							className: "flex items-center gap-2 text-sm font-semibold text-primary",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserRoundPlus, {
									className: "h-4 w-4 text-accent",
									"aria-hidden": "true"
								}),
								" Add a nurse for vitals ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-normal text-muted-foreground",
									children: "(optional)"
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-xs text-muted-foreground",
							children: "A verified nurse can take and record your measurements for the doctor before the consultation."
						})] }), nurses.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "rounded-xl border border-border bg-background/60 p-3 text-xs text-muted-foreground",
							children: "No verified nurses are currently available. You can continue with the doctor only."
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							role: "radiogroup",
							"aria-label": "Optional nurse for vitals",
							className: "grid sm:grid-cols-2 gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								role: "radio",
								"aria-checked": !nurseId,
								onClick: () => setNurseId(""),
								className: `rounded-xl border p-3 text-left transition ${!nurseId ? "border-primary bg-primary/5" : "border-border bg-background/60 hover:border-primary/40"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block text-sm font-semibold text-primary",
									children: "Doctor only"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block text-xs text-muted-foreground",
									children: "No nurse add-on"
								})]
							}), nurses.map((nurse) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								role: "radio",
								"aria-checked": nurseId === nurse.id,
								onClick: () => setNurseId(nurse.id),
								className: `flex items-center gap-3 rounded-xl border p-3 text-left transition ${nurseId === nurse.id ? "border-primary bg-primary/5" : "border-border bg-background/60 hover:border-primary/40"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProfileAvatar, {
									path: nurse.photo_url,
									name: nurse.full_name,
									className: "h-10 w-10"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "min-w-0",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "block truncate text-sm font-semibold text-primary",
											children: nurse.full_name
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "block truncate text-xs text-muted-foreground",
											children: nurse.specialty ?? "Registered nurse"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "block text-xs font-medium text-accent",
											children: ["+", NGN.format(Math.round((nurse.consultation_fee_kobo ?? 5e5) / 100))]
										})
									]
								})]
							}, nurse.id))]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						htmlFor: "bc-consent",
						className: "flex items-start gap-3 rounded-xl border border-accent/30 bg-accent/5 p-4 text-sm cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
							id: "bc-consent",
							checked: consent,
							onCheckedChange: (v) => setConsent(Boolean(v)),
							className: "mt-0.5"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-primary",
							children: "I consent to a telemedicine consultation under the NDPA 2023 and MDCN telemedicine code, and I understand controlled substances cannot be prescribed remotely."
						})]
					}),
					!triageSessionId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						role: "status",
						className: "rounded-xl border border-accent/30 bg-accent/5 p-3 text-xs text-primary",
						children: "Complete the AI symptom check above before confirming your booking — your doctor uses it to prepare for the consult."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						size: "lg",
						disabled: !ready || busy,
						onClick: requestConsult,
						"aria-describedby": !triageSessionId ? "bc-triage-gate" : void 0,
						className: "btn-gradient rounded-2xl h-12 w-full",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CreditCard, {
							className: "h-5 w-5",
							"aria-hidden": "true"
						}), busy ? "Creating your request…" : !triageSessionId ? "Complete symptom check to continue" : providerId ? `Request & pay · ${NGN.format(total)}` : "Select a provider to continue"]
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "glass-panel rounded-3xl p-6 h-fit",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "font-semibold text-primary flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stethoscope, { className: "h-4 w-4" }), " Your request"]
					}),
					!activeProvider ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground mt-6",
						children: "Pick a provider to see their consultation fee."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 space-y-3 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-muted-foreground",
									children: "Provider"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-medium",
									children: activeProvider.full_name
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-muted-foreground",
									children: "Time"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-medium",
									children: slot ? new Date(slot).toLocaleString() : "—"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-muted-foreground",
									children: "Consultation fee"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: NGN.format(fee) })]
							}),
							activeNurse && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-muted-foreground",
									children: "Vitals nurse"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-medium",
									children: activeNurse.full_name
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-muted-foreground",
									children: "Nurse add-on"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: NGN.format(nurseFee) })]
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "border-t border-border pt-2 flex justify-between font-semibold text-primary",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "You pay" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: NGN.format(total) })]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-6 flex items-start gap-2 text-[11px] text-muted-foreground",
						children: [
							activeNurse ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeartPulse, { className: "h-4 w-4 text-accent shrink-0" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-4 w-4 text-accent shrink-0" }),
							"Payment is processed securely. ",
							activeNurse ? "Your total includes the selected nurse's vitals visit." : "You can add a verified nurse before checkout if you need vitals taken."
						]
					})
				]
			})]
		})
	});
}
//#endregion
export { BookConsult as component };
