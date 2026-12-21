import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-OIWeQEun.mjs";
import { x as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth } from "./use-auth-Bhzgy-hn.mjs";
import { Ct as MessageSquare } from "../_libs/lucide-react.mjs";
import { n as PageShell, t as EmptyState } from "./page-shell-As-1xlSs.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/messages-BT4sBsrU.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Messages() {
	const { user } = useAuth();
	const [threads, setThreads] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	(0, import_react.useEffect)(() => {
		if (!user) return;
		let cancelled = false;
		(async () => {
			const { data } = await supabase.from("bookings").select("id, status, scheduled_at, patient_id, provider_id, profiles!bookings_patient_id_fkey(full_name)").order("scheduled_at", { ascending: false }).limit(30);
			if (!cancelled) {
				setThreads(data ?? []);
				setLoading(false);
			}
		})();
		return () => {
			cancelled = true;
		};
	}, [user?.id]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageShell, {
		icon: MessageSquare,
		eyebrow: "Communication",
		title: "Messages",
		description: "Every conversation is encrypted end-to-end inside its consultation room. Open a booking below to continue chatting.",
		children: loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "glass-panel rounded-2xl p-6 text-sm text-muted-foreground",
			children: "Loading…"
		}) : threads.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
			icon: MessageSquare,
			title: "No conversations yet",
			description: "Chat threads appear here as soon as you have an appointment on the calendar."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "glass-panel rounded-2xl divide-y divide-border/40 overflow-hidden",
			children: threads.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/consult/$bookingId",
				params: { bookingId: t.id },
				search: {
					reference: void 0,
					trxref: void 0
				},
				className: "flex items-center justify-between px-5 py-4 hover:bg-accent/5 transition-colors",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "font-medium text-primary",
					children: ["Consultation · ", t.status]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-xs text-muted-foreground",
					children: t.scheduled_at ? new Date(t.scheduled_at).toLocaleString() : "Unscheduled"
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-[11px] uppercase tracking-widest text-accent font-semibold",
					children: "Open room →"
				})]
			}, t.id))
		})
	});
}
//#endregion
export { Messages as component };
