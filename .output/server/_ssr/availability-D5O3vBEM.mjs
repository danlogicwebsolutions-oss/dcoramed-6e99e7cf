import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-OIWeQEun.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth } from "./use-auth-Bhzgy-hn.mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { t as Switch } from "./switch-Cn1w-cIH.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { Pn as CircleCheck, S as Trash2, Un as Check, at as Plus, b as TriangleAlert, qn as CalendarDays, s as Wallet, wn as Copy, z as Share2 } from "../_libs/lucide-react.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-Dg1urBTx.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-C-lmQ_lA.mjs";
import { t as ProviderStatusTimeline } from "./provider-status-timeline-6P2lwbtN.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/availability-D5O3vBEM.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Public, shareable booking link for a provider. Anyone who opens it lands on
* the provider's public profile, creates a patient account, and books this
* exact provider.
*/
function ProviderShareLink({ providerId, fullName }) {
	const [copied, setCopied] = (0, import_react.useState)(false);
	const url = `${typeof window !== "undefined" ? window.location.origin : "https://dcoramed.com"}/p/${providerId}`;
	async function copy() {
		try {
			await navigator.clipboard.writeText(url);
			setCopied(true);
			toast.success("Profile link copied — share it with your patients.");
			setTimeout(() => setCopied(false), 2e3);
		} catch {
			toast.error("Could not copy. Select the link and copy it manually.");
		}
	}
	async function share() {
		const nav = navigator;
		if (!nav.share) return copy();
		try {
			await nav.share({
				title: `Book ${fullName ?? "my consultation"} on D-Coramed`,
				text: `Create your D-Coramed patient account and book a consultation with ${fullName ?? "me"}.`,
				url
			});
		} catch {}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
		className: "glass-panel",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
			className: "pb-2",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
				className: "flex items-center gap-2 text-base",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "h-4 w-4 text-accent" }), " My shareable booking link"]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
			className: "space-y-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground",
				children: "Send this to patients on WhatsApp, SMS or social media. They can create a D-Coramed patient account and book you directly — no searching required."
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col sm:flex-row gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					readOnly: true,
					value: url,
					"aria-label": "My public booking link",
					onFocus: (e) => e.currentTarget.select(),
					className: "font-mono text-xs"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						type: "button",
						variant: "outline",
						onClick: copy,
						className: "rounded-xl",
						children: [
							copied ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-4 w-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "h-4 w-4" }),
							" ",
							copied ? "Copied" : "Copy"
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						type: "button",
						onClick: share,
						className: "rounded-xl",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "h-4 w-4" }), " Share"]
					})]
				})]
			})]
		})]
	});
}
var DAYS = [
	"Sun",
	"Mon",
	"Tue",
	"Wed",
	"Thu",
	"Fri",
	"Sat"
];
function AvailabilityPage() {
	const { user } = useAuth();
	const [providerId, setProviderId] = (0, import_react.useState)(null);
	const [providerName, setProviderName] = (0, import_react.useState)(null);
	const [verificationStatus, setVerificationStatus] = (0, import_react.useState)(null);
	const [slots, setSlots] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [draft, setDraft] = (0, import_react.useState)({
		day_of_week: 1,
		start_time: "09:00",
		end_time: "17:00",
		slot_minutes: 30
	});
	const [blackouts, setBlackouts] = (0, import_react.useState)([]);
	const [bDraft, setBDraft] = (0, import_react.useState)({
		date: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
		allDay: true,
		start: "09:00",
		end: "12:00",
		reason: ""
	});
	const [feeNgn, setFeeNgn] = (0, import_react.useState)("");
	const [savingFee, setSavingFee] = (0, import_react.useState)(false);
	const [savedFeeKobo, setSavedFeeKobo] = (0, import_react.useState)(null);
	const priceSet = (savedFeeKobo ?? 0) >= 5e4;
	async function load() {
		if (!user) return;
		const { data: prov } = await supabase.from("providers").select("id, full_name, verification_status, consultation_fee_kobo").eq("user_id", user.id).maybeSingle();
		if (!prov) {
			setLoading(false);
			return;
		}
		setProviderId(prov.id);
		setProviderName(prov.full_name ?? null);
		setVerificationStatus(prov.verification_status ?? "pending");
		setSavedFeeKobo(prov.consultation_fee_kobo ?? null);
		setFeeNgn(String(Math.round((prov.consultation_fee_kobo ?? 15e5) / 100)));
		const [{ data }, { data: bo }] = await Promise.all([supabase.from("provider_availability").select("*").eq("provider_id", prov.id).order("day_of_week"), supabase.from("provider_blackouts").select("*").eq("provider_id", prov.id).order("starts_at")]);
		setSlots(data ?? []);
		setBlackouts(bo ?? []);
		setLoading(false);
	}
	(0, import_react.useEffect)(() => {
		load();
	}, [user?.id]);
	async function saveFee() {
		if (!providerId) return;
		const ngn = Number(feeNgn);
		if (!Number.isFinite(ngn) || ngn < 500 || ngn > 5e5) {
			toast.error("Enter a consultation fee between ₦500 and ₦500,000");
			return;
		}
		setSavingFee(true);
		const { error } = await supabase.from("providers").update({ consultation_fee_kobo: Math.round(ngn * 100) }).eq("id", providerId);
		setSavingFee(false);
		if (error) return toast.error(error.message);
		toast.success("Session price saved — patients will see this fee at checkout.");
		load();
	}
	/**
	* Client-side mirror of the database overlap guard, so providers get an
	* instant, specific message instead of a raw database rejection.
	*/
	function findOverlap(day, start, end, ignoreId) {
		return slots.find((s) => s.active && s.day_of_week === day && s.id !== ignoreId && s.start_time.slice(0, 5) < end && s.end_time.slice(0, 5) > start);
	}
	async function addBlackout() {
		if (!providerId) return;
		const starts = bDraft.allDay ? `${bDraft.date}T00:00:00` : `${bDraft.date}T${bDraft.start}:00`;
		const ends = bDraft.allDay ? `${bDraft.date}T23:59:59` : `${bDraft.date}T${bDraft.end}:00`;
		if (new Date(ends) <= new Date(starts)) {
			toast.error("End must be after start");
			return;
		}
		const { error } = await supabase.from("provider_blackouts").insert({
			provider_id: providerId,
			starts_at: new Date(starts).toISOString(),
			ends_at: new Date(ends).toISOString(),
			reason: bDraft.reason.trim() || null
		});
		if (error) return toast.error(error.message);
		toast.success("Time blocked — patients can no longer book it");
		setBDraft({
			...bDraft,
			reason: ""
		});
		load();
	}
	async function removeBlackout(id) {
		const { error } = await supabase.from("provider_blackouts").delete().eq("id", id);
		if (error) return toast.error(error.message);
		load();
	}
	async function addSlot() {
		if (!providerId) return;
		if (draft.end_time <= draft.start_time) {
			toast.error("End must be after start");
			return;
		}
		if (draft.slot_minutes < 5) {
			toast.error("Slot length must be at least 5 minutes");
			return;
		}
		const clash = findOverlap(draft.day_of_week, draft.start_time, draft.end_time);
		if (clash) {
			toast.error(`That overlaps your existing ${DAYS[clash.day_of_week]} block ${clash.start_time.slice(0, 5)}–${clash.end_time.slice(0, 5)}. Adjust the times or pause that block first.`);
			return;
		}
		const { error } = await supabase.from("provider_availability").insert({
			provider_id: providerId,
			...draft
		});
		if (error) return toast.error(error.message);
		toast.success("Slot added");
		load();
	}
	async function removeSlot(id) {
		const { error } = await supabase.from("provider_availability").delete().eq("id", id);
		if (error) return toast.error(error.message);
		load();
	}
	async function toggleActive(s) {
		if (!s.active) {
			const clash = findOverlap(s.day_of_week, s.start_time.slice(0, 5), s.end_time.slice(0, 5), s.id);
			if (clash) return toast.error(`Can't reactivate: it would overlap ${clash.start_time.slice(0, 5)}–${clash.end_time.slice(0, 5)} on the same day.`);
		}
		const { error } = await supabase.from("provider_availability").update({ active: !s.active }).eq("id", s.id);
		if (error) return toast.error(error.message);
		load();
	}
	if (loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "p-6 text-muted-foreground",
		children: "Loading…"
	});
	if (!providerId) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mx-auto max-w-2xl p-8",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "No provider profile" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
			className: "text-sm text-muted-foreground",
			children: "Only vetted providers can publish availability. Complete provider onboarding first."
		})] })
	});
	if (verificationStatus !== "active") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-2xl p-8",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mb-6",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProviderStatusTimeline, { userId: user?.id })
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
			className: "border-amber-400/40 bg-amber-50/60 dark:bg-amber-500/5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-amber-900 dark:text-amber-300",
				children: "Pending admin approval"
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "text-sm text-amber-900/80 dark:text-amber-200/80 space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Your credentials are being reviewed by a D-Coramed super admin. You cannot publish availability or accept bookings until your account is ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Active" }),
					"."
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs opacity-80",
					children: ["Status: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-mono uppercase",
						children: verificationStatus ?? "pending"
					})]
				})]
			})]
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-4xl p-6 space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProviderStatusTimeline, { userId: user?.id }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarDays, { className: "h-5 w-5 text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl font-semibold text-primary",
					children: "My weekly availability"
				})]
			}),
			priceSet && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProviderShareLink, {
				providerId,
				fullName: providerName
			}),
			!priceSet && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				role: "alert",
				className: "flex items-start gap-3 rounded-xl border border-amber-400/50 bg-amber-50/70 dark:bg-amber-500/5 p-4 text-sm text-amber-900 dark:text-amber-200",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "h-4 w-4 mt-0.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Set your session price to go live." }), " Patients cannot see or book you until you save a consultation fee of at least ₦500 below — this is also enforced at checkout."] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-base",
				children: "Add a recurring block"
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "grid gap-3 sm:grid-cols-5 items-end",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Day" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
						value: String(draft.day_of_week),
						onValueChange: (v) => setDraft({
							...draft,
							day_of_week: Number(v)
						}),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: DAYS.map((d, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: String(i),
							children: d
						}, i)) })]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Start" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						type: "time",
						value: draft.start_time,
						onChange: (e) => setDraft({
							...draft,
							start_time: e.target.value
						})
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "End" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						type: "time",
						value: draft.end_time,
						onChange: (e) => setDraft({
							...draft,
							end_time: e.target.value
						})
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Slot (min)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						type: "number",
						min: 10,
						step: 5,
						value: draft.slot_minutes,
						onChange: (e) => setDraft({
							...draft,
							slot_minutes: Number(e.target.value)
						})
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						onClick: addSlot,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4" }), " Add"]
					})
				]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
				className: "text-base flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wallet, { className: "h-4 w-4 text-accent" }), " Consultation session price"]
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "grid gap-3 sm:grid-cols-[220px_auto] items-end",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Fee per session (₦)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						type: "number",
						min: 500,
						step: 500,
						value: feeNgn,
						onChange: (e) => setFeeNgn(e.target.value)
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						onClick: saveFee,
						disabled: savingFee,
						children: savingFee ? "Saving…" : "Save session price"
					}),
					priceSet && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "sm:col-span-2 inline-flex items-center gap-1.5 text-xs text-accent",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-3.5 w-3.5" }), " Session price published — patients can book at this rate."]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "sm:col-span-2 text-xs text-muted-foreground",
						children: "Patients see this amount in the directory and pay it at checkout. The platform commission is deducted automatically and your share is settled to your verified payout account."
					})
				]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-base",
				children: "Current schedule"
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: slots.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "text-sm text-muted-foreground",
				children: "No slots yet. Patients cannot book until you add availability."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "divide-y divide-border",
				children: slots.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "py-3 flex items-center gap-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-14 font-semibold text-primary",
							children: DAYS[s.day_of_week]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex-1 text-sm",
							children: [
								s.start_time.slice(0, 5),
								" – ",
								s.end_time.slice(0, 5),
								" · ",
								s.slot_minutes,
								"-min slots"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-muted-foreground",
								children: s.active ? "Active" : "Paused"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
								checked: s.active,
								onCheckedChange: () => toggleActive(s)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "icon",
							variant: "ghost",
							onClick: () => removeSlot(s.id),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4 text-destructive" })
						})
					]
				}, s.id))
			}) })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-base",
				children: "Blackout dates & unavailable slots"
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 sm:grid-cols-5 items-end",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Date" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								type: "date",
								value: bDraft.date,
								onChange: (e) => setBDraft({
									...bDraft,
									date: e.target.value
								})
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 pb-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
									id: "allday",
									checked: bDraft.allDay,
									onCheckedChange: (v) => setBDraft({
										...bDraft,
										allDay: v
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "allday",
									className: "text-sm",
									children: "Whole day"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "From" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								type: "time",
								disabled: bDraft.allDay,
								value: bDraft.start,
								onChange: (e) => setBDraft({
									...bDraft,
									start: e.target.value
								})
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "To" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								type: "time",
								disabled: bDraft.allDay,
								value: bDraft.end,
								onChange: (e) => setBDraft({
									...bDraft,
									end: e.target.value
								})
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								onClick: addBlackout,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4" }), " Block"]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						placeholder: "Reason (optional, e.g. conference, leave)",
						value: bDraft.reason,
						onChange: (e) => setBDraft({
							...bDraft,
							reason: e.target.value
						})
					}),
					blackouts.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-sm text-muted-foreground",
						children: "No blackout periods. Your weekly hours above apply in full."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "divide-y divide-border",
						children: blackouts.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "py-3 flex items-center gap-4 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "font-medium text-primary",
									children: [
										new Date(b.starts_at).toLocaleString([], {
											dateStyle: "medium",
											timeStyle: "short"
										}),
										" – ",
										new Date(b.ends_at).toLocaleTimeString([], {
											hour: "2-digit",
											minute: "2-digit"
										})
									]
								}), b.reason && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xs text-muted-foreground",
									children: b.reason
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "icon",
								variant: "ghost",
								onClick: () => removeBlackout(b.id),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4 text-destructive" })
							})]
						}, b.id))
					})
				]
			})] })
		]
	});
}
//#endregion
export { AvailabilityPage as component };
