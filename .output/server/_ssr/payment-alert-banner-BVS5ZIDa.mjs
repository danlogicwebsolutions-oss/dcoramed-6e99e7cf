import { i as __toESM } from "../_runtime.mjs";
import { S as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { n as X, x as TriangleAlert } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { n as listAdminAlerts, t as acknowledgeAdminAlert } from "./admin-alerts.functions-DtsD2vey.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/payment-alert-banner-BVS5ZIDa.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var PAYMENT_KINDS = /* @__PURE__ */ new Set(["paystack_webhook", "payment_failure"]);
/** Admin-only banner for webhook verification failures, replays and amount mismatches. */
function PaymentAlertBanner() {
	const list = useServerFn(listAdminAlerts);
	const ack = useServerFn(acknowledgeAdminAlert);
	const [alerts, setAlerts] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		const load = async () => {
			try {
				const rows = await list({ data: {
					onlyOpen: true,
					limit: 50
				} });
				if (!cancelled) setAlerts(rows.filter((a) => PAYMENT_KINDS.has(a.kind) && a.severity !== "info"));
			} catch {}
		};
		load();
		const t = setInterval(load, 6e4);
		return () => {
			cancelled = true;
			clearInterval(t);
		};
	}, [list]);
	if (alerts.length === 0) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mb-4 space-y-2",
		children: [alerts.slice(0, 3).map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-start gap-3 rounded-xl border border-destructive/40 bg-destructive/10 p-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "mt-0.5 h-5 w-5 text-destructive" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0 flex-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-semibold text-foreground",
							children: a.title
						}),
						a.message && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground break-words",
							children: a.message
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-1 text-xs text-muted-foreground",
							children: [
								new Date(a.created_at).toLocaleString(),
								" ·",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/go-live",
									className: "underline",
									children: "Open Go-Live console"
								})
							]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "icon",
					variant: "ghost",
					"aria-label": "Dismiss alert",
					onClick: async () => {
						await ack({ data: { id: a.id } });
						setAlerts((prev) => prev.filter((x) => x.id !== a.id));
					},
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" })
				})
			]
		}, a.id)), alerts.length > 3 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "text-xs text-muted-foreground",
			children: [
				"+",
				alerts.length - 3,
				" more payment alerts."
			]
		})]
	});
}
//#endregion
export { PaymentAlertBanner as t };
