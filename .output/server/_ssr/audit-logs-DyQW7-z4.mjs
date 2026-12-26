import { i as __toESM } from "../_runtime.mjs";
import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { n as requireSupabaseAuth } from "./auth-middleware-0kJJPO4s.mjs";
import { t as createSsrRpc } from "./createSsrRpc-ibRs72SG.mjs";
import { a as numberType, c as stringType, o as objectType, r as enumType } from "../_libs/zod.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { Y as ScrollText, kn as Download, rt as RefreshCcw } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { t as csvSafe } from "./csv-safe-BwgVT80r.mjs";
import { n as PageShell } from "./page-shell-As-1xlSs.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-Dg1urBTx.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/audit-logs-DyQW7-z4.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var schema = objectType({
	stream: enumType([
		"medical_access",
		"clinical",
		"provider_verification",
		"payments",
		"consent",
		"alerts"
	]),
	search: stringType().trim().max(120).optional(),
	from: stringType().optional(),
	to: stringType().optional(),
	limit: numberType().int().min(1).max(1e3).default(250)
});
/** Which streams each role may open. Non-admins only ever see their own rows. */
/**
* Unified, read-only audit viewer. Platform admins see every append-only
* trail the platform writes; clinicians and patients see only the medical
* access and clinical entries that concern them. Nothing here can mutate a
* log row.
*/
var listAuditTrail = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => schema.parse(d)).handler(createSsrRpc("86aa2c901738668cbb4f83c22ad03a48b667a19619e2e7e0090801d95d7d9347"));
var STREAMS = [
	{
		value: "medical_access",
		label: "Patient medical history access"
	},
	{
		value: "clinical",
		label: "Consultation notes & clinical records"
	},
	{
		value: "provider_verification",
		label: "Provider verification actions"
	},
	{
		value: "payments",
		label: "Payment & financial actions"
	},
	{
		value: "consent",
		label: "Cookie consent changes"
	},
	{
		value: "alerts",
		label: "Platform alerts (triage & security)"
	}
];
var ROLE_LABEL = {
	platform_admin: "Platform administrator — full platform-wide trail",
	doctor: "Clinician — entries where you are the acting clinician",
	patient: "Patient — entries about your own records"
};
function AuditLogs() {
	const fetchTrail = useServerFn(listAuditTrail);
	const [stream, setStream] = (0, import_react.useState)("medical_access");
	const [from, setFrom] = (0, import_react.useState)("");
	const [to, setTo] = (0, import_react.useState)("");
	const [q, setQ] = (0, import_react.useState)("");
	const [rows, setRows] = (0, import_react.useState)([]);
	const [role, setRole] = (0, import_react.useState)(null);
	const [allowed, setAllowed] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [error, setError] = (0, import_react.useState)(null);
	async function load() {
		setLoading(true);
		setError(null);
		try {
			const r = await fetchTrail({ data: {
				stream,
				from: from || void 0,
				to: to || void 0,
				limit: 500
			} });
			setRows(r.rows);
			setRole(r.role);
			setAllowed(r.streams);
		} catch (e) {
			setError(/forbidden/i.test(e?.message ?? "") ? "You do not have permission to view this log stream." : e?.message ?? "Could not load the audit trail.");
			setRows([]);
		} finally {
			setLoading(false);
		}
	}
	(0, import_react.useEffect)(() => {
		load();
	}, [
		stream,
		from,
		to
	]);
	const filtered = rows.filter((r) => !q || `${r.action} ${r.entity} ${r.actor_role ?? ""} ${r.actor ?? ""} ${r.subject ?? ""} ${r.patient ?? ""} ${r.provider ?? ""} ${r.detail ?? ""}`.toLowerCase().includes(q.toLowerCase()));
	const visibleStreams = STREAMS.filter((s) => allowed.length === 0 || allowed.includes(s.value));
	function exportCsv() {
		const cell = csvSafe;
		const head = [
			"timestamp",
			"stream",
			"action",
			"entity",
			"patient",
			"provider",
			"actor",
			"actor_role",
			"subject",
			"detail"
		];
		const body = filtered.map((r) => [
			new Date(r.created_at).toISOString(),
			r.stream,
			r.action,
			r.entity,
			r.patient ?? "",
			r.provider ?? "",
			r.actor ?? "",
			r.actor_role ?? "",
			r.subject ?? "",
			r.detail ?? ""
		].map(cell).join(","));
		const csv = `\uFEFF${[head.map(cell).join(","), ...body].join("\r\n")}`;
		const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
		const a = document.createElement("a");
		a.href = url;
		a.download = `d-coramed-audit-${stream}-${Date.now()}.csv`;
		a.click();
		URL.revokeObjectURL(url);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageShell, {
		icon: ScrollText,
		eyebrow: "Compliance",
		title: "Audit trail",
		description: "Every sensitive read and administrative action, written append-only. Filter by stream, date range or free text, then export for regulators.",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "glass-panel rounded-2xl p-4 grid gap-3 md:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "al-stream",
						children: "Log stream"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
						value: stream,
						onValueChange: (v) => setStream(v),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
							id: "al-stream",
							"aria-label": "Choose which audit stream to view",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: visibleStreams.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: s.value,
							children: s.label
						}, s.value)) })]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "al-from",
						children: "From"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: "al-from",
						type: "date",
						value: from,
						onChange: (e) => setFrom(e.target.value)
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "al-to",
						children: "To"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: "al-to",
						type: "date",
						value: to,
						onChange: (e) => setTo(e.target.value)
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "al-q",
						children: "Search"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: "al-q",
						value: q,
						onChange: (e) => setQ(e.target.value),
						placeholder: "actor, role, entity, detail"
					})] })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 flex flex-wrap items-center gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "outline",
						onClick: () => void load(),
						disabled: loading,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCcw, {
							className: "h-4 w-4",
							"aria-hidden": "true"
						}), " Refresh"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "outline",
						onClick: exportCsv,
						disabled: filtered.length === 0,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {
							className: "h-4 w-4",
							"aria-hidden": "true"
						}), " Export CSV"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						role: "status",
						"aria-live": "polite",
						className: "text-xs text-muted-foreground",
						children: loading ? "Loading audit entries…" : `${filtered.length} entries`
					}),
					role && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
						variant: "outline",
						className: "text-[11px]",
						children: ROLE_LABEL[role]
					})
				]
			}),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				className: "mt-4 rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive",
				children: error
			}),
			!loading && !error && filtered.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "glass-panel rounded-2xl p-8 text-center text-sm text-muted-foreground mt-4",
				children: "No audit entries for this filter."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "glass-panel rounded-2xl mt-4 overflow-x-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("caption", {
							className: "sr-only",
							children: "Audit entries for the selected stream and date range"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "text-left text-xs uppercase tracking-wider text-muted-foreground border-b border-border/60",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									scope: "col",
									className: "p-3",
									children: "When"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									scope: "col",
									className: "p-3",
									children: "Action"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									scope: "col",
									className: "p-3",
									children: "Entity"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									scope: "col",
									className: "p-3",
									children: "Patient"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									scope: "col",
									className: "p-3",
									children: "Provider"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									scope: "col",
									className: "p-3",
									children: "Actor"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									scope: "col",
									className: "p-3",
									children: "Subject"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									scope: "col",
									className: "p-3",
									children: "Detail"
								})
							]
						}) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: filtered.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "border-b border-border/40 last:border-0",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "p-3 whitespace-nowrap",
									children: new Date(r.created_at).toLocaleString()
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "p-3",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										variant: "outline",
										children: r.action
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "p-3",
									children: r.entity
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "p-3 font-mono text-[11px]",
									children: r.patient ? r.patient.slice(0, 8) : "—"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "p-3 font-mono text-[11px]",
									children: r.provider ? r.provider.slice(0, 8) : "—"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "p-3 font-mono text-[11px]",
									children: [r.actor ? r.actor.slice(0, 8) : "system", r.actor_role ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "ml-1 text-muted-foreground",
										children: [
											"(",
											r.actor_role,
											")"
										]
									}) : null]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "p-3 font-mono text-[11px]",
									children: r.subject ? r.subject.slice(0, 8) : "—"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "p-3 text-xs text-muted-foreground",
									children: r.detail ?? "—"
								})
							]
						}, `${r.stream}-${r.id}`)) })
					]
				})
			})
		]
	});
}
//#endregion
export { AuditLogs as component };
