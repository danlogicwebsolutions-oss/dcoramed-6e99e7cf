import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-OIWeQEun.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth } from "./use-auth-Bhzgy-hn.mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { R as ShieldAlert } from "../_libs/lucide-react.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as PageShell, t as EmptyState } from "./page-shell-As-1xlSs.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-Dg1urBTx.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/disputes-xG8smWl_.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var CATEGORIES = [
	"Payment or refund",
	"Clinical care",
	"Prescription or pharmacy",
	"Lab result",
	"Conduct",
	"Other"
];
function Disputes() {
	const { user, primaryRole } = useAuth();
	const isAdmin = primaryRole === "platform_admin";
	const [rows, setRows] = (0, import_react.useState)([]);
	const [form, setForm] = (0, import_react.useState)({
		category: CATEGORIES[0],
		subject: "",
		description: ""
	});
	const [busy, setBusy] = (0, import_react.useState)(false);
	const load = (0, import_react.useCallback)(async () => {
		const { data } = await supabase.from("disputes").select("*").order("created_at", { ascending: false });
		setRows(data ?? []);
	}, []);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	async function submit() {
		if (!user) return;
		if (!form.subject.trim() || !form.description.trim()) return toast.error("Subject and description are required.");
		setBusy(true);
		const { error } = await supabase.from("disputes").insert({
			raised_by_user_id: user.id,
			raised_by_role: primaryRole,
			category: form.category,
			subject: form.subject.trim().slice(0, 200),
			description: form.description.trim().slice(0, 4e3)
		});
		setBusy(false);
		if (error) return toast.error(error.message);
		setForm({
			category: CATEGORIES[0],
			subject: "",
			description: ""
		});
		toast.success("Complaint submitted — our team will respond shortly.");
		load();
	}
	async function resolve(id, status) {
		const { error } = await supabase.from("disputes").update({
			status,
			handled_by: user?.id ?? null,
			handled_at: (/* @__PURE__ */ new Date()).toISOString()
		}).eq("id", id);
		if (error) return toast.error(error.message);
		toast.success(`Marked ${status}`);
		load();
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageShell, {
		icon: ShieldAlert,
		eyebrow: "Support",
		title: "Disputes & Complaints",
		description: "Raise a formal complaint about a consultation, payment or order. Every case is logged and reviewed by the D-Coramed compliance team.",
		children: [!isAdmin && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "glass-panel rounded-2xl p-5 space-y-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-semibold text-primary",
					children: "Raise a new complaint"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
					value: form.category,
					onValueChange: (v) => setForm({
						...form,
						category: v
					}),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: CATEGORIES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
						value: c,
						children: c
					}, c)) })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					placeholder: "Subject",
					maxLength: 200,
					value: form.subject,
					onChange: (e) => setForm({
						...form,
						subject: e.target.value
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
					rows: 4,
					maxLength: 4e3,
					placeholder: "Describe what happened…",
					value: form.description,
					onChange: (e) => setForm({
						...form,
						description: e.target.value
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: submit,
					disabled: busy,
					children: "Submit complaint"
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "glass-panel rounded-2xl overflow-hidden",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "px-5 py-4 border-b border-border/40 font-semibold text-primary",
				children: isAdmin ? "All cases" : "My cases"
			}), rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
				icon: ShieldAlert,
				title: "No cases",
				description: "Complaints you raise appear here with their live status."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "divide-y divide-border/40",
				children: rows.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-5 py-4 space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-3 flex-wrap",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "font-medium text-primary",
								children: d.subject
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								variant: d.status === "open" ? "default" : "secondary",
								children: d.status
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs text-muted-foreground",
							children: [
								d.category,
								" · ",
								new Date(d.created_at).toLocaleString()
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm whitespace-pre-wrap",
							children: d.description
						}),
						isAdmin && d.status === "open" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2 pt-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: "outline",
								onClick: () => resolve(d.id, "investigating"),
								children: "Investigating"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								onClick: () => resolve(d.id, "resolved"),
								children: "Mark resolved"
							})]
						})
					]
				}, d.id))
			})]
		})]
	});
}
//#endregion
export { Disputes as component };
