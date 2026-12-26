import { i as __toESM } from "../_runtime.mjs";
import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { n as requireSupabaseAuth } from "./auth-middleware-0kJJPO4s.mjs";
import { t as createSsrRpc } from "./createSsrRpc-ibRs72SG.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { Fr as Activity, rt as RefreshCcw } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { n as PageShell } from "./page-shell-As-1xlSs.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/system-status-CK0KyDr1.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Live status board for the platform's backend functions. Each entry is derived
* from the append-only trail that function writes, so "last run" reflects real
* production activity rather than a deploy timestamp.
*/
var listFunctionStatus = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(createSsrRpc("802e6e13eaa0b22e2e486421b17ec44279055bac973d3a297273fb2e35880b3d"));
function SystemStatus() {
	const fetchStatus = useServerFn(listFunctionStatus);
	const [rows, setRows] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [error, setError] = (0, import_react.useState)(null);
	async function load() {
		setLoading(true);
		setError(null);
		try {
			setRows(await fetchStatus());
		} catch (e) {
			setError(e?.message ?? "Could not load function status.");
		} finally {
			setLoading(false);
		}
	}
	(0, import_react.useEffect)(() => {
		load();
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageShell, {
		icon: Activity,
		eyebrow: "Operations",
		title: "Backend function status",
		description: "Every deployed function, what it does, when it last ran in production, and the most recent result or error.",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "outline",
					onClick: () => void load(),
					disabled: loading,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCcw, {
						className: "h-4 w-4",
						"aria-hidden": "true"
					}), " Refresh"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					role: "status",
					"aria-live": "polite",
					className: "text-xs text-muted-foreground",
					children: loading ? "Checking functions…" : `${rows.length} functions`
				})]
			}),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				className: "mt-4 rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive",
				children: error
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-4 grid gap-3 md:grid-cols-2",
				children: rows.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: "glass-panel rounded-2xl p-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-semibold text-primary font-mono text-sm",
									children: f.name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-xs text-muted-foreground",
									children: f.purpose
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								variant: f.lastResult === "failed" ? "destructive" : f.lastResult === "ok" ? "default" : "outline",
								children: f.lastResult === "ok" ? "Healthy" : f.lastResult === "failed" ? "Error" : "Idle"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
							className: "mt-4 grid grid-cols-2 gap-2 text-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
									className: "text-muted-foreground",
									children: "Type"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: f.kind }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
									className: "text-muted-foreground",
									children: "Last run"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: f.lastRunAt ? new Date(f.lastRunAt).toLocaleString() : "Never" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
									className: "text-muted-foreground",
									children: "Detail"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
									className: "truncate",
									children: f.detail ?? "—"
								})
							]
						}),
						f.lastError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 rounded-lg border border-destructive/40 bg-destructive/10 p-2 text-[11px] text-destructive",
							children: f.lastError
						})
					]
				}, f.name))
			})
		]
	});
}
//#endregion
export { SystemStatus as component };
