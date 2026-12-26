import { i as __toESM } from "../_runtime.mjs";
import { w as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { n as requireSupabaseAuth } from "./auth-middleware-0kJJPO4s.mjs";
import { t as createSsrRpc } from "./createSsrRpc-ibRs72SG.mjs";
import { a as numberType, c as stringType, o as objectType } from "../_libs/zod.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth } from "./use-auth-oI6wqyqc.mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { K as Send, Kn as CircleAlert, Wt as LoaderCircle, nt as RefreshCw, zt as Mail } from "../_libs/lucide-react.mjs";
import { a as SiteHeader, i as SiteFooter } from "./site-header-CPjR2Uvi.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as toast } from "../_libs/sonner.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/admin-emails-COQOvG_b.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Renders every registered branded template with its preview data.
* Platform-admin only: the caller's role is verified through their own
* RLS-scoped client before any rendering work happens.
*/
var previewEmailTemplates = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(createSsrRpc("85d890e1e746c41d7bb736870f595e1fd8c7b189abc5bb7d576e6ccd6f39b5b4"));
/**
* Platform-admin audit trail of every email the platform attempted to send:
* who it went to, which template, when, and how it ended (sent, failed,
* suppressed, bounced, complained). Read with the service role because the
* log table is deliberately closed to end users.
*/
var listEmailAuditLog = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => objectType({
	search: stringType().trim().max(200).optional(),
	status: stringType().trim().max(40).optional(),
	template: stringType().trim().max(120).optional(),
	limit: numberType().int().min(10).max(500).optional()
}).parse(data ?? {})).handler(createSsrRpc("5326a776b0d0c66ec012ae6fd9e35d1e588475134eb2e80ec922e360ec0a1241"));
/**
* Platform admin "send a test / resend" for a template. Recipient must be an
* existing D-Coramed account or provider email, so it can't be used to mail
* arbitrary outside addresses.
*/
var adminResendEmail = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	templateName: stringType().trim().min(1).max(80),
	recipientEmail: stringType().trim().email().max(180),
	idempotencyKey: stringType().trim().min(1).max(200)
}).parse(d)).handler(createSsrRpc("fb28e9c6a2ebb83673066dcdce7d0f73dcea22338076561ef5f7b8e3c011c528"));
function AdminEmails() {
	const { primaryRole, loading: authLoading } = useAuth();
	const nav = useNavigate();
	const loadPreviews = useServerFn(previewEmailTemplates);
	const loadAudit = useServerFn(listEmailAuditLog);
	const resendFn = useServerFn(adminResendEmail);
	const [audit, setAudit] = (0, import_react.useState)([]);
	const [auditSearch, setAuditSearch] = (0, import_react.useState)("");
	const [auditStatus, setAuditStatus] = (0, import_react.useState)("all");
	const [auditLoading, setAuditLoading] = (0, import_react.useState)(false);
	const [templates, setTemplates] = (0, import_react.useState)([]);
	const [selected, setSelected] = (0, import_react.useState)(null);
	const [recipient, setRecipient] = (0, import_react.useState)("");
	const [sending, setSending] = (0, import_react.useState)(false);
	const [loading, setLoading] = (0, import_react.useState)(true);
	(0, import_react.useEffect)(() => {
		if (!authLoading && primaryRole !== "platform_admin") nav({
			to: "/dashboard",
			replace: true
		});
	}, [
		authLoading,
		primaryRole,
		nav
	]);
	(0, import_react.useEffect)(() => {
		if (primaryRole !== "platform_admin") return;
		(async () => {
			try {
				const res = await loadPreviews({ data: {} });
				setTemplates(res);
				setSelected(res[0]?.templateName ?? null);
			} catch (e) {
				toast.error(e?.message ?? "Could not load templates");
			} finally {
				setLoading(false);
			}
		})();
	}, [primaryRole, loadPreviews]);
	const refreshAudit = (0, import_react.useCallback)(async () => {
		setAuditLoading(true);
		try {
			const res = await loadAudit({ data: {
				search: auditSearch.trim() || void 0,
				status: auditStatus
			} });
			setAudit(res.rows);
		} catch (e) {
			toast.error(e?.message ?? "Could not load the email log");
		} finally {
			setAuditLoading(false);
		}
	}, [
		loadAudit,
		auditSearch,
		auditStatus
	]);
	(0, import_react.useEffect)(() => {
		if (primaryRole !== "platform_admin") return;
		refreshAudit();
	}, [primaryRole, auditStatus]);
	if (authLoading || primaryRole !== "platform_admin") return null;
	const current = templates.find((t) => t.templateName === selected);
	async function resend() {
		if (!current) return;
		const email = recipient.trim();
		if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/u.test(email)) {
			toast.error("Enter a valid recipient email address.");
			return;
		}
		setSending(true);
		try {
			await resendFn({ data: {
				templateName: current.templateName,
				recipientEmail: email,
				idempotencyKey: `admin-resend-${current.templateName}-${Date.now()}`
			} });
			toast.success(`"${current.displayName}" sent to ${email}.`);
		} catch (e) {
			toast.error(e?.message ?? "Send failed");
		} finally {
			setSending(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen premium-backdrop",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteHeader, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				className: "mx-auto max-w-6xl px-4 py-10 space-y-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "glass-panel rounded-2xl p-6 flex items-center gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-12 w-12 rounded-2xl bg-gradient-to-br from-primary to-accent text-primary-foreground grid place-items-center",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "h-6 w-6" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "text-2xl md:text-3xl font-bold gradient-text tracking-tight",
							children: "Branded Email Templates"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: "Preview every template and resend it manually for testing."
						})] })]
					}),
					loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "glass-panel rounded-2xl p-6 flex items-center gap-2 text-sm text-muted-foreground",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }), " Rendering templates…"]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-6 lg:grid-cols-[280px_1fr]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
							className: "glass-panel rounded-2xl p-4 space-y-1",
							"aria-label": "Email templates",
							children: templates.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => setSelected(t.templateName),
								"aria-current": selected === t.templateName,
								className: `w-full text-left rounded-xl px-3 py-2 text-sm transition ${selected === t.templateName ? "bg-accent/15 text-primary font-semibold" : "hover:bg-secondary"}`,
								children: [t.displayName, t.error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									variant: "destructive",
									className: "ml-2 text-[10px]",
									children: "error"
								})]
							}, t.templateName))
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "glass-panel rounded-2xl p-6 space-y-4",
							children: !current ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground",
								children: "No templates registered."
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xs uppercase tracking-wide text-muted-foreground",
									children: "Subject"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-semibold text-primary",
									children: current.subject
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-end gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex-1 min-w-[220px]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
											htmlFor: "resend-recipient",
											children: "Send a test to"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											id: "resend-recipient",
											type: "email",
											autoComplete: "email",
											value: recipient,
											onChange: (e) => setRecipient(e.target.value),
											placeholder: "name@example.com"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										onClick: resend,
										disabled: sending || !!current.error,
										className: "btn-gradient rounded-xl",
										children: [sending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "h-4 w-4" }), " Resend"]
									})]
								}),
								current.error ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									role: "alert",
									className: "text-sm text-destructive flex items-center gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "h-4 w-4" }),
										" ",
										current.error
									]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("iframe", {
									title: `${current.displayName} preview`,
									srcDoc: current.html,
									sandbox: "",
									className: "w-full h-[640px] rounded-xl border border-border bg-white"
								})
							] })
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "glass-panel rounded-2xl p-6 space-y-4",
						"aria-labelledby": "email-log-heading",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-end justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									id: "email-log-heading",
									className: "text-xl font-bold text-primary",
									children: "Email delivery log"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted-foreground",
									children: "Every email the platform attempted: who it went to, which template, when, and how it ended."
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									variant: "outline",
									onClick: () => void refreshAudit(),
									disabled: auditLoading,
									className: "rounded-xl",
									children: [auditLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-4 w-4" }), " Refresh"]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-end gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex-1 min-w-[220px]",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										htmlFor: "log-search",
										children: "Search recipient"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										id: "log-search",
										value: auditSearch,
										placeholder: "name@example.com",
										onChange: (e) => setAuditSearch(e.target.value),
										onKeyDown: (e) => {
											if (e.key === "Enter") refreshAudit();
										}
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "log-status",
									children: "Status"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									id: "log-status",
									value: auditStatus,
									onChange: (e) => setAuditStatus(e.target.value),
									className: "h-10 rounded-md border border-input bg-background px-3 text-sm",
									children: [
										"all",
										"sent",
										"pending",
										"failed",
										"suppressed",
										"bounced",
										"complained",
										"dlq"
									].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: s,
										children: s === "all" ? "All statuses" : s
									}, s))
								})] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "overflow-x-auto rounded-xl border border-border",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
									className: "w-full text-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
										className: "bg-secondary/60 text-left",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "p-3 font-semibold",
												children: "Sent at"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "p-3 font-semibold",
												children: "Recipient"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "p-3 font-semibold",
												children: "Template"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "p-3 font-semibold",
												children: "Status"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "p-3 font-semibold",
												children: "Detail"
											})
										] })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: audit.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										colSpan: 5,
										className: "p-4 text-muted-foreground",
										children: "No emails recorded yet."
									}) }) : audit.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
										className: "border-t border-border align-top",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
												className: "p-3 whitespace-nowrap",
												children: new Date(row.createdAt).toLocaleString("en-NG", {
													dateStyle: "medium",
													timeStyle: "short"
												})
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
												className: "p-3 break-all",
												children: row.recipientEmail
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
												className: "p-3",
												children: row.templateName
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
												className: "p-3",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
													variant: row.status === "sent" ? "default" : row.status === "pending" ? "secondary" : "destructive",
													children: row.status
												})
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
												className: "p-3 text-muted-foreground break-words max-w-[280px]",
												children: row.errorMessage ?? "—"
											})
										]
									}, row.id)) })]
								})
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFooter, {})
		]
	});
}
//#endregion
export { AdminEmails as component };
