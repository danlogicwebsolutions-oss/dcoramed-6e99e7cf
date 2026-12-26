import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { S as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth } from "./use-auth-oI6wqyqc.mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { A as Star, ar as CalendarDays, k as Stethoscope, p as User } from "../_libs/lucide-react.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-C-lmQ_lA.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { a as DialogHeader, n as DialogContent, o as DialogTitle, r as DialogDescription, s as DialogTrigger, t as Dialog } from "./dialog-DIo89e4g.mjs";
import { n as CallPatientButton, r as QueueStatusCard, t as BookingActions } from "./queue-status-card-4rrpRUEj.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/appointments-CgeNXKOe.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function RatingDialog({ bookingId, providerUserId, patientUserId }) {
	const [open, setOpen] = (0, import_react.useState)(false);
	const [rating, setRating] = (0, import_react.useState)(0);
	const [comment, setComment] = (0, import_react.useState)("");
	const [existing, setExisting] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		(async () => {
			const { data } = await supabase.from("provider_ratings").select("rating, comment").eq("booking_id", bookingId).maybeSingle();
			if (cancelled || !data) return;
			setExisting(data.rating);
			setRating(data.rating);
			setComment(data.comment ?? "");
		})();
		return () => {
			cancelled = true;
		};
	}, [bookingId]);
	async function submit() {
		if (!providerUserId || !patientUserId) return toast.error("This consultation cannot be rated yet.");
		if (rating < 1) return toast.error("Pick a star rating first.");
		setBusy(true);
		const { error } = await supabase.from("provider_ratings").upsert({
			booking_id: bookingId,
			provider_user_id: providerUserId,
			patient_user_id: patientUserId,
			rating,
			comment: comment || null
		}, { onConflict: "booking_id" });
		setBusy(false);
		if (error) return toast.error(error.message);
		setExisting(rating);
		setOpen(false);
		toast.success("Thank you — your rating has been recorded.");
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Dialog, {
		open,
		onOpenChange: setOpen,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTrigger, {
			asChild: true,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				size: "sm",
				variant: "outline",
				className: "gap-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: `h-4 w-4 ${existing ? "fill-current text-accent" : ""}` }), existing ? `Rated ${existing}/5` : "Rate consultation"]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Rate your consultation" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Your feedback helps other patients choose the right provider." })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex gap-1",
				children: [
					1,
					2,
					3,
					4,
					5
				].map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setRating(n),
					"aria-label": `${n} star`,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: `h-7 w-7 ${n <= rating ? "fill-current text-accent" : "text-muted-foreground"}` })
				}, n))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
				rows: 3,
				placeholder: "Optional comment…",
				value: comment,
				onChange: (e) => setComment(e.target.value),
				maxLength: 500
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				onClick: submit,
				disabled: busy,
				children: "Submit rating"
			})
		] })]
	});
}
function Appointments() {
	const { user, primaryRole } = useAuth();
	const [rows, setRows] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const load = (0, import_react.useCallback)(async () => {
		if (!user) return;
		const { data } = await supabase.from("bookings").select("id, scheduled_at, duration_minutes, status, reason, payment_status, provider_id, queue_number, consultation_mode, patient:patient_id(full_name,email), provider:provider_id(full_name,provider_type,user_id)").order("scheduled_at", {
			ascending: true,
			nullsFirst: false
		});
		setRows(data ?? []);
		setLoading(false);
	}, [user?.id]);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	const asProvider = primaryRole === "doctor" || primaryRole === "nurse" || primaryRole === "hospital_admin";
	const isPast = (r) => ["completed", "cancelled"].includes(String(r.status ?? "").toLowerCase());
	const upcoming = rows.filter((r) => !isPast(r));
	const past = rows.filter(isPast);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "premium-backdrop min-h-screen",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-5xl p-6 space-y-6",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "glass-panel rounded-2xl p-6 flex items-center gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "h-12 w-12 rounded-xl bg-gradient-to-br from-primary to-accent text-primary-foreground grid place-items-center shadow-clinical",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarDays, { className: "h-6 w-6" })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-[11px] uppercase tracking-[0.25em] text-accent font-semibold",
					children: "Schedule"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl md:text-3xl font-bold gradient-text",
					children: "Appointments"
				})] })]
			}), loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "glass-panel rounded-2xl p-6 text-muted-foreground text-sm",
				children: "Loading…"
			}) : rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
				className: "glass-panel border-0",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "p-8 text-center text-muted-foreground",
					children: [
						"No appointments yet.",
						" ",
						!asProvider && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/booking",
							search: { provider: void 0 },
							className: "text-accent underline",
							children: "Book a consult"
						})
					]
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-6",
				children: [{
					title: "Upcoming",
					list: upcoming
				}, {
					title: "Past consultations",
					list: past
				}].map((group) => group.list.length === 0 ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-sm font-semibold uppercase tracking-widest text-muted-foreground",
						children: group.title
					}), group.list.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
						className: "glass-panel border-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
							className: "pb-2 flex flex-row items-start justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
									className: "text-base flex items-center gap-2",
									children: [asProvider ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "h-4 w-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stethoscope, { className: "h-4 w-4" }), asProvider ? r.patient?.full_name ?? r.patient?.email ?? "Patient" : r.provider?.full_name ?? "Provider"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-xs text-muted-foreground mt-1",
									children: [
										r.scheduled_at ? new Date(r.scheduled_at).toLocaleString() : "Unscheduled",
										" · ",
										r.duration_minutes,
										" min"
									]
								}),
								r.reason && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-xs mt-1",
									children: ["Reason: ", r.reason]
								})
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-1.5 flex-wrap justify-end",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									variant: r.status === "completed" ? "secondary" : "default",
									children: r.status
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									variant: r.payment_status === "successful" ? "secondary" : "outline",
									children: r.payment_status
								})]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
							className: "pt-0 flex flex-wrap gap-2 justify-end",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookingActions, {
									bookingId: r.id,
									scheduledAt: r.scheduled_at,
									status: r.status,
									providerId: r.provider_id,
									onDone: load
								}),
								!asProvider && r.status === "completed" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RatingDialog, {
									bookingId: r.id,
									providerUserId: r.provider?.user_id ?? null,
									patientUserId: user?.id ?? null
								}),
								asProvider ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CallPatientButton, { bookingId: r.id }) : null,
								!asProvider && group.title === "Upcoming" && r.queue_number ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QueueStatusCard, {
									bookingId: r.id,
									mode: r.consultation_mode ?? null
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "outline",
									asChild: true,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/consult/$bookingId",
										params: { bookingId: r.id },
										search: {
											reference: void 0,
											trxref: void 0
										},
										children: "Open consult room"
									})
								}),
								!["successful", "paid"].includes(String(r.payment_status ?? "").toLowerCase()) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "outline",
									asChild: true,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/payment-success",
										search: {
											booking: r.id,
											reference: void 0
										},
										children: "Payment status"
									})
								})
							]
						})]
					}, r.id))]
				}, group.title))
			})]
		})
	});
}
//#endregion
export { Appointments as component };
