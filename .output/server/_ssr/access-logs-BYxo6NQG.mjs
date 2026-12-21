import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { L as ShieldCheck, yn as Download } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { t as csvSafe } from "./csv-safe-BwgVT80r.mjs";
import { t as listMedicalAccess } from "./access-log.functions-BfGdzjjp.mjs";
import { n as PageShell } from "./page-shell-As-1xlSs.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/access-logs-BYxo6NQG.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function AccessLogs() {
	const list = useServerFn(listMedicalAccess);
	const [rows, setRows] = (0, import_react.useState)([]);
	const [q, setQ] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		list({ data: { limit: 300 } }).then((r) => setRows(r)).catch(() => setRows([]));
	}, []);
	const filtered = rows.filter((r) => !q || `${r.resource} ${r.accessor_role ?? ""} ${r.purpose ?? ""}`.toLowerCase().includes(q.toLowerCase()));
	function exportCsv() {
		const head = "when,resource,accessor_role,purpose,booking_id\n";
		const body = filtered.map((r) => [
			new Date(r.created_at).toISOString(),
			r.resource,
			r.accessor_role ?? "",
			r.purpose ?? "",
			r.booking_id ?? ""
		].map(csvSafe).join(",")).join("\n");
		const url = URL.createObjectURL(new Blob([head + body], { type: "text/csv" }));
		const a = document.createElement("a");
		a.href = url;
		a.download = `d-coramed-access-log-${Date.now()}.csv`;
		a.click();
		URL.revokeObjectURL(url);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageShell, {
		icon: ShieldCheck,
		eyebrow: "Privacy",
		title: "Record access history",
		description: "Every time your clinical file is opened it is written here permanently. Entries can never be edited or deleted (NDPA 2023 accountability).",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap gap-3 items-center",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				value: q,
				onChange: (e) => setQ(e.target.value),
				placeholder: "Filter by resource, role or purpose",
				className: "max-w-xs",
				"aria-label": "Filter access log"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				variant: "outline",
				onClick: exportCsv,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "h-4 w-4" }), " Export CSV"]
			})]
		}), filtered.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "glass-panel rounded-2xl p-8 text-center text-sm text-muted-foreground mt-4",
			children: "No access recorded yet."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "space-y-2 mt-4",
			children: filtered.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "glass-panel rounded-xl p-4 flex flex-wrap items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-sm font-medium text-primary",
					children: String(r.resource).replace(/_/gu, " ")
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-xs text-muted-foreground",
					children: [
						r.purpose ?? "Record viewed",
						" · ",
						new Date(r.created_at).toLocaleString()
					]
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
					variant: "outline",
					children: r.accessor_role ?? "unknown role"
				})]
			}, r.id))
		})]
	});
}
//#endregion
export { AccessLogs as component };
