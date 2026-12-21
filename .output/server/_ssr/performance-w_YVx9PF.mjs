import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-OIWeQEun.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth } from "./use-auth-Bhzgy-hn.mjs";
import { Mn as CircleX, O as Star, Pn as CircleCheck, xr as Activity } from "../_libs/lucide-react.mjs";
import { n as PageShell, t as EmptyState } from "./page-shell-As-1xlSs.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/performance-w_YVx9PF.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Performance() {
	const { user } = useAuth();
	const [ratings, setRatings] = (0, import_react.useState)([]);
	const [bookings, setBookings] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		if (!user) return;
		let cancelled = false;
		(async () => {
			const [{ data: r }, { data: b }] = await Promise.all([supabase.from("provider_ratings").select("rating, comment, created_at").eq("provider_user_id", user.id).order("created_at", { ascending: false }), supabase.from("bookings").select("id, status").limit(500)]);
			if (cancelled) return;
			setRatings(r ?? []);
			setBookings(b ?? []);
		})();
		return () => {
			cancelled = true;
		};
	}, [user?.id]);
	const avg = ratings.length ? ratings.reduce((s, r) => s + r.rating, 0) / ratings.length : 0;
	const completed = bookings.filter((b) => b.status === "completed").length;
	bookings.filter((b) => b.status === "cancelled").length;
	const completionRate = bookings.length ? Math.round(completed / bookings.length * 100) : 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageShell, {
		icon: Activity,
		eyebrow: "Practice",
		title: "Performance & Ratings",
		description: "How patients rate your care, and how reliably you complete the consultations booked with you.",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-4 sm:grid-cols-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
					icon: Star,
					label: "Average rating",
					value: ratings.length ? `${avg.toFixed(1)} / 5` : "—"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
					icon: Star,
					label: "Ratings received",
					value: String(ratings.length)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
					icon: CircleCheck,
					label: "Completed consults",
					value: String(completed)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
					icon: CircleX,
					label: "Completion rate",
					value: `${completionRate}%`
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "glass-panel rounded-2xl overflow-hidden",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "px-5 py-4 border-b border-border/40 font-semibold text-primary",
				children: "Patient feedback"
			}), ratings.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
				icon: Star,
				title: "No ratings yet",
				description: "Patients can rate each completed consultation from their appointments page."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "divide-y divide-border/40",
				children: ratings.map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-5 py-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-1",
						children: [[
							1,
							2,
							3,
							4,
							5
						].map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: `h-4 w-4 ${n <= r.rating ? "fill-current text-accent" : "text-muted-foreground"}` }, n)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "ml-2 text-xs text-muted-foreground",
							children: new Date(r.created_at).toLocaleDateString()
						})]
					}), r.comment && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm mt-1",
						children: r.comment
					})]
				}, i))
			})]
		})]
	});
}
function Stat({ icon: Icon, label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "glass-panel rounded-2xl p-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "inline-flex h-10 w-10 items-center justify-center rounded-xl mb-3 bg-accent/15 text-accent",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-5 w-5" })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "text-[11px] uppercase tracking-widest text-muted-foreground",
				children: label
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "text-2xl font-bold text-primary mt-1",
				children: value
			})
		]
	});
}
//#endregion
export { Performance as component };
