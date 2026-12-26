import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { J as Search, it as Receipt, kn as Download } from "../_libs/lucide-react.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { t as csvSafe } from "./csv-safe-BwgVT80r.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-Dg1urBTx.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/payment-audit-log-CTZQ3xZK.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var ALL = "__all__";
function PaymentAuditLog() {
	const [rows, setRows] = (0, import_react.useState)([]);
	const [providerByBooking, setProviderByBooking] = (0, import_react.useState)({});
	const [query, setQuery] = (0, import_react.useState)("");
	const [status, setStatus] = (0, import_react.useState)(ALL);
	const [provider, setProvider] = (0, import_react.useState)(ALL);
	(0, import_react.useEffect)(() => {
		(async () => {
			const { data: audit } = await supabase.from("payment_audit_log").select("*").order("created_at", { ascending: false }).limit(500);
			const list = audit ?? [];
			setRows(list);
			const bookingIds = [...new Set(list.map((r) => r.booking_id).filter(Boolean))];
			if (bookingIds.length === 0) return;
			const { data: bookings } = await supabase.from("bookings").select("id, providers(full_name)").in("id", bookingIds);
			const map = {};
			for (const b of bookings ?? []) map[b.id] = b.providers?.full_name ?? "Unknown provider";
			setProviderByBooking(map);
		})();
	}, []);
	const statuses = (0, import_react.useMemo)(() => [...new Set(rows.map((r) => r.new_status).filter(Boolean))], [rows]);
	const providers = (0, import_react.useMemo)(() => [...new Set(Object.values(providerByBooking))].sort(), [providerByBooking]);
	const filtered = (0, import_react.useMemo)(() => {
		const q = query.trim().toLowerCase();
		return rows.filter((r) => {
			const providerName = r.booking_id ? providerByBooking[r.booking_id] ?? "" : "";
			if (status !== ALL && r.new_status !== status) return false;
			if (provider !== ALL && providerName !== provider) return false;
			if (!q) return true;
			return [
				r.paystack_reference,
				r.event_type,
				r.actor,
				providerName,
				r.booking_id
			].some((v) => (v ?? "").toLowerCase().includes(q));
		});
	}, [
		rows,
		query,
		status,
		provider,
		providerByBooking
	]);
	function exportCsv() {
		const csv = [[
			"created_at",
			"event_type",
			"paystack_reference",
			"provider",
			"previous_status",
			"new_status",
			"amount_ngn",
			"actor",
			"booking_id"
		], ...filtered.map((r) => [
			new Date(r.created_at).toISOString(),
			r.event_type,
			r.paystack_reference ?? "",
			(r.booking_id ? providerByBooking[r.booking_id] : "") ?? "",
			r.previous_status ?? "",
			r.new_status ?? "",
			r.amount_kobo != null ? (r.amount_kobo / 100).toFixed(2) : "",
			r.actor ?? "",
			r.booking_id ?? ""
		])].map((cols) => cols.map((c) => csvSafe(c)).join(",")).join("\r\n");
		const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8;" }));
		const a = document.createElement("a");
		a.href = url;
		a.download = `dcoramed-payment-audit-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.csv`;
		a.click();
		URL.revokeObjectURL(url);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "glass-panel rounded-2xl p-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
				className: "font-semibold text-primary mb-4 flex items-center gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Receipt, { className: "h-5 w-5 text-accent" }),
					" Payment Audit Log",
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
						variant: "secondary",
						children: [
							filtered.length,
							" of ",
							rows.length
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						size: "sm",
						variant: "outline",
						className: "ml-auto",
						onClick: exportCsv,
						disabled: filtered.length === 0,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "h-4 w-4" }), " Export CSV"]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 md:grid-cols-3 mb-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "audit-search",
						className: "text-xs",
						children: "Search reference, actor or event"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "audit-search",
							value: query,
							onChange: (e) => setQuery(e.target.value),
							placeholder: "PSK_ref, charge.success…",
							className: "pl-8"
						})]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "audit-status",
						className: "text-xs",
						children: "Status"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
						value: status,
						onValueChange: setStatus,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
							id: "audit-status",
							"aria-label": "Filter by status",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: ALL,
							children: "All statuses"
						}), statuses.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: s,
							children: s
						}, s))] })]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "audit-provider",
						className: "text-xs",
						children: "Provider"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
						value: provider,
						onValueChange: setProvider,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
							id: "audit-provider",
							"aria-label": "Filter by provider",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: ALL,
							children: "All providers"
						}), providers.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: p,
							children: p
						}, p))] })]
					})] })
				]
			}),
			filtered.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "No payment events match these filters."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "overflow-x-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full text-xs",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
						className: "text-left text-muted-foreground border-b border-border",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2 pr-3",
								children: "When"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2 pr-3",
								children: "Event"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2 pr-3",
								children: "Paystack Ref"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2 pr-3",
								children: "Provider"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2 pr-3",
								children: "Prev"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2 pr-3",
								children: "New"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2 pr-3",
								children: "Amount"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2 pr-3",
								children: "Actor"
							})
						] })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: filtered.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-b border-border/50",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "py-2 pr-3 whitespace-nowrap",
								children: new Date(r.created_at).toLocaleString()
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "py-2 pr-3",
								children: r.event_type
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "py-2 pr-3 font-mono",
								children: r.paystack_reference ?? "—"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "py-2 pr-3",
								children: r.booking_id && providerByBooking[r.booking_id] || "—"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "py-2 pr-3",
								children: r.previous_status ?? "—"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "py-2 pr-3",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									variant: r.new_status === "successful" ? "default" : "secondary",
									children: r.new_status ?? "—"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "py-2 pr-3",
								children: r.amount_kobo != null ? `₦${(r.amount_kobo / 100).toLocaleString()}` : "—"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "py-2 pr-3",
								children: r.actor ?? "—"
							})
						]
					}, r.id)) })]
				})
			})
		]
	});
}
//#endregion
export { PaymentAuditLog as t };
