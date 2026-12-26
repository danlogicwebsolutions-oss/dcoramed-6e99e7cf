import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth } from "./use-auth-oI6wqyqc.mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { ft as Pill } from "../_libs/lucide-react.mjs";
import { n as PageShell, t as EmptyState } from "./page-shell-As-1xlSs.mjs";
import { n as toast } from "../_libs/sonner.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/pharmacy-queue-DwT5xA_m.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function PharmacyQueue({ status, title, eyebrow, description }) {
	const { user, hasRole } = useAuth();
	const isPharm = hasRole("pharmacy_admin");
	const [rows, setRows] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	async function load() {
		setLoading(true);
		const { data } = await supabase.from("pharmacy_orders").select("*, prescriptions(medication, dosage, frequency)").eq("status", status).order("created_at", { ascending: false });
		setRows(data ?? []);
		setLoading(false);
	}
	(0, import_react.useEffect)(() => {
		load();
	}, [user?.id, status]);
	async function advance(id, next) {
		const { error } = await supabase.from("pharmacy_orders").update({ status: next }).eq("id", id);
		if (error) toast.error(error.message);
		else {
			toast.success(`Marked ${next}`);
			load();
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageShell, {
		icon: Pill,
		eyebrow,
		title,
		description,
		children: loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "glass-panel rounded-2xl p-6 text-sm text-muted-foreground",
			children: "Loading…"
		}) : rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
			icon: Pill,
			title: "Queue is clear",
			description: "No orders in this stage right now. New prescriptions land here in real time."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "space-y-3",
			children: rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "glass-panel rounded-2xl p-5 flex items-center justify-between gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "font-semibold text-primary truncate",
							children: r.prescriptions?.medication ?? "—"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs text-muted-foreground truncate",
							children: [
								r.prescriptions?.dosage,
								" · ",
								r.prescriptions?.frequency
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs text-muted-foreground mt-1 truncate",
							children: ["Ship to: ", r.delivery_address ?? "N/A"]
						})
					]
				}), isPharm && status !== "delivered" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					size: "sm",
					onClick: () => advance(r.id, status === "pending" ? "dispatched" : "delivered"),
					children: ["Mark ", status === "pending" ? "dispatched" : "delivered"]
				})]
			}, r.id))
		})
	});
}
//#endregion
export { PharmacyQueue as t };
