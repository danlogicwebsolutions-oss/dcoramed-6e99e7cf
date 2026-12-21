import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-OIWeQEun.mjs";
import { x as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { $t as History, Dt as Megaphone, Jn as CalendarClock, Mn as CircleX, c as Video } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, r as DialogDescription, s as DialogTrigger, t as Dialog } from "./dialog-DIo89e4g.mjs";
import { i as rescheduleBooking, n as checkProviderSlot, t as cancelBooking } from "./booking-ops.functions-Bxud_HOH.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/queue-status-card-DLius1fP.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function toLocalInput(iso) {
	if (!iso) return "";
	const d = new Date(iso);
	const off = d.getTimezoneOffset() * 6e4;
	return new Date(d.getTime() - off).toISOString().slice(0, 16);
}
function whenLabel(iso) {
	return iso ? new Date(iso).toLocaleString("en-NG", { timeZone: "Africa/Lagos" }) : "unscheduled";
}
/** Immutable audit trail of every slot change on this booking. */
function RescheduleHistory({ bookingId, refreshKey }) {
	const [events, setEvents] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		(async () => {
			const { data } = await supabase.from("booking_events").select("id, created_at, actor_role, note, metadata").eq("booking_id", bookingId).eq("action", "rescheduled").order("created_at", { ascending: false }).limit(10);
			if (!cancelled) setEvents(data ?? []);
		})();
		return () => {
			cancelled = true;
		};
	}, [bookingId, refreshKey]);
	if (events.length === 0) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-xl border border-border/60 bg-muted/30 p-3 space-y-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "flex items-center gap-1.5 text-xs font-medium text-muted-foreground",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, { className: "h-3.5 w-3.5" }), " Change history"]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "space-y-1.5",
			children: events.map((e) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "text-xs text-muted-foreground",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-foreground",
						children: whenLabel(e.metadata?.from)
					}),
					" → ",
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-foreground font-medium",
						children: whenLabel(e.metadata?.to)
					}),
					e.actor_role ? ` · by ${e.actor_role}` : "",
					e.note ? ` · ${e.note}` : "",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block text-[11px] opacity-70",
						children: whenLabel(e.created_at)
					})
				]
			}, e.id))
		})]
	});
}
function BookingActions({ bookingId, scheduledAt, status, providerId, onDone }) {
	const cancelFn = useServerFn(cancelBooking);
	const rescheduleFn = useServerFn(rescheduleBooking);
	const checkFn = useServerFn(checkProviderSlot);
	const [when, setWhen] = (0, import_react.useState)(toLocalInput(scheduledAt));
	const [reason, setReason] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [openR, setOpenR] = (0, import_react.useState)(false);
	const [openC, setOpenC] = (0, import_react.useState)(false);
	const [slotNote, setSlotNote] = (0, import_react.useState)(null);
	const [historyKey, setHistoryKey] = (0, import_react.useState)(0);
	if (status === "cancelled" || status === "completed") return null;
	async function verifySlot(value) {
		setWhen(value);
		setSlotNote(null);
		if (!providerId || !value) return;
		try {
			const res = await checkFn({ data: {
				providerId,
				scheduledAt: new Date(value).toISOString(),
				ignoreBookingId: bookingId
			} });
			setSlotNote(res.ok ? {
				ok: true,
				text: "Slot is available."
			} : {
				ok: false,
				text: res.reason ?? "Not available."
			});
		} catch {}
	}
	async function doReschedule() {
		setBusy(true);
		try {
			await rescheduleFn({ data: {
				bookingId,
				scheduledAt: new Date(when).toISOString(),
				reason: reason || void 0
			} });
			toast.success("Consultation rescheduled — patient and doctor have both been notified.");
			setHistoryKey((k) => k + 1);
			setOpenR(false);
			onDone();
		} catch (e) {
			toast.error(e?.message ?? "Could not reschedule.");
		} finally {
			setBusy(false);
		}
	}
	async function doCancel() {
		setBusy(true);
		try {
			await cancelFn({ data: {
				bookingId,
				reason: reason || void 0
			} });
			toast.success("Consultation cancelled.");
			setOpenC(false);
			onDone();
		} catch (e) {
			toast.error(e?.message ?? "Could not cancel.");
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex gap-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Dialog, {
			open: openR,
			onOpenChange: setOpenR,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTrigger, {
				asChild: true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					size: "sm",
					variant: "outline",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarClock, { className: "h-4 w-4" }), " Reschedule"]
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Reschedule consultation" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Pick a new date and time. Both you and the other party are notified and the change is written to the booking audit log." })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: `rs-${bookingId}`,
								children: "New date & time"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: `rs-${bookingId}`,
								type: "datetime-local",
								value: when,
								onChange: (e) => void verifySlot(e.target.value)
							}),
							slotNote && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: `mt-1 text-xs ${slotNote.ok ? "text-primary" : "text-destructive"}`,
								children: slotNote.text
							})
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: `rr-${bookingId}`,
							children: "Reason (optional)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: `rr-${bookingId}`,
							value: reason,
							onChange: (e) => setReason(e.target.value),
							placeholder: "e.g. clinic emergency"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RescheduleHistory, {
							bookingId,
							refreshKey: historyKey
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogFooter, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: doReschedule,
					disabled: busy || !when || slotNote?.ok === false,
					children: busy ? "Saving…" : "Confirm new time"
				}) })
			] })]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Dialog, {
			open: openC,
			onOpenChange: setOpenC,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTrigger, {
				asChild: true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					size: "sm",
					variant: "ghost",
					className: "text-destructive hover:text-destructive",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "h-4 w-4" }), " Cancel"]
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Cancel this consultation?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "If the consultation has already been paid for, a Paystack refund is submitted automatically and tracked in the payment audit log." })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					htmlFor: `cr-${bookingId}`,
					children: "Reason (optional)"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					id: `cr-${bookingId}`,
					value: reason,
					onChange: (e) => setReason(e.target.value)
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogFooter, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "destructive",
					onClick: doCancel,
					disabled: busy,
					children: busy ? "Cancelling…" : "Cancel consultation"
				}) })
			] })]
		})]
	});
}
function useQueueStatus(bookingId) {
	const [s, setS] = (0, import_react.useState)(null);
	const load = (0, import_react.useCallback)(async () => {
		const { data } = await supabase.rpc("booking_queue_status", { _booking_id: bookingId });
		setS((data ?? [])[0] ?? null);
	}, [bookingId]);
	(0, import_react.useEffect)(() => {
		load();
		const t = setInterval(() => void load(), 15e3);
		const ch = supabase.channel(`queue-${bookingId}`).on("postgres_changes", {
			event: "UPDATE",
			schema: "public",
			table: "bookings",
			filter: `id=eq.${bookingId}`
		}, () => void load()).subscribe();
		return () => {
			clearInterval(t);
			supabase.removeChannel(ch);
		};
	}, [bookingId, load]);
	return {
		s,
		load
	};
}
/** Patient view: queue number, now serving, wait estimate; room locked until called (online visits). */
function QueueStatusCard({ bookingId, mode }) {
	const { s } = useQueueStatus(bookingId);
	if (!s?.queue_number) return null;
	const online = (mode ?? "online") === "online";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "w-full rounded-xl border bg-gradient-to-r from-primary/10 to-accent/10 p-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid grid-cols-3 gap-2 text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[11px] uppercase text-muted-foreground",
					children: "Your queue number"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-lg font-bold text-primary",
					children: s.queue_number
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[11px] uppercase text-muted-foreground",
					children: "Now serving"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-lg font-bold",
					children: s.now_serving ?? "—"
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[11px] uppercase text-muted-foreground",
					children: "Est. wait"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-lg font-bold",
					children: s.called ? "Now" : `${s.est_wait_minutes} min`
				})] })
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-2 flex items-center justify-between gap-2 text-xs text-muted-foreground",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [online ? "Online virtual consultation" : "Physical in-person visit", !s.called && s.ahead ? ` · ${s.ahead} ahead of you` : ""] }), online ? s.called ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				size: "sm",
				asChild: true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/consult/$bookingId",
					params: { bookingId },
					search: {
						reference: void 0,
						trxref: void 0
					},
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, { className: "h-4 w-4" }), " Enter Virtual Consultation Room"]
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				size: "sm",
				disabled: true,
				title: "Opens when the doctor calls your number",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, { className: "h-4 w-4" }), " Enter Virtual Consultation Room"]
			}) : s.called ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "font-semibold text-primary",
				children: "You've been called — please go in"
			}) : null]
		})]
	});
}
/** Doctor view: call this patient's number. */
function CallPatientButton({ bookingId }) {
	const { s, load } = useQueueStatus(bookingId);
	if (!s?.queue_number) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
		size: "sm",
		variant: s.called ? "outline" : "default",
		disabled: s.called,
		onClick: async () => {
			const { error } = await supabase.from("bookings").update({ called_at: (/* @__PURE__ */ new Date()).toISOString() }).eq("id", bookingId);
			if (error) return toast.error(error.message);
			toast.success(`Called ${s.queue_number}`);
			load();
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Megaphone, { className: "h-4 w-4" }),
			" ",
			s.called ? `${s.queue_number} called` : `Call ${s.queue_number}`
		]
	});
}
//#endregion
export { CallPatientButton as n, QueueStatusCard as r, BookingActions as t };
