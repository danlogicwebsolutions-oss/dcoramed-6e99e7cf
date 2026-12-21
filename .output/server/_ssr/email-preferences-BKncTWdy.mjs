import { i as __toESM } from "../_runtime.mjs";
import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DXJhUVBW.mjs";
import { t as createSsrRpc } from "./createSsrRpc-hw3ZfnqM.mjs";
import { c as stringType, i as literalType, n as booleanType, o as objectType } from "../_libs/zod.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { t as Switch } from "./switch-Cn1w-cIH.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { $t as History, L as ShieldCheck, Pt as LoaderCircle, ar as BellRing } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { n as PageShell } from "./page-shell-As-1xlSs.mjs";
import { n as toast } from "../_libs/sonner.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/email-preferences-BKncTWdy.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var updateSchema = objectType({
	booking_updates: booleanType(),
	appointment_reminders: booleanType(),
	clinical_updates: booleanType(),
	account_security: literalType(true),
	platform_announcements: booleanType(),
	sourceHint: stringType().trim().max(120).optional()
});
/** Current user's email preferences plus their consent history. */
var getEmailPreferences = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(createSsrRpc("cf18e26507f432cc6faeb934639fb4c5e808483aa58b384c8c49add896fd9d06"));
/** Saves preferences and appends an immutable consent record of the change. */
var updateEmailPreferences = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => updateSchema.parse(d)).handler(createSsrRpc("6800fc4e8f69ac108a1cd65c38f344937cea08c7f1ade4f898026dfcb3bf7f68"));
var OPTIONS = [
	{
		key: "booking_updates",
		label: "Booking updates",
		hint: "Confirmations, reschedules and cancellations for your consultations."
	},
	{
		key: "appointment_reminders",
		label: "Appointment reminders",
		hint: "24-hour and 1-hour reminders before a confirmed consultation."
	},
	{
		key: "clinical_updates",
		label: "Clinical updates",
		hint: "Notices that a prescription, lab result or consultation note is ready in your portal."
	},
	{
		key: "account_security",
		label: "Account & security notices",
		hint: "Sign-in links, password resets and verification. Always on for your safety.",
		locked: true
	},
	{
		key: "platform_announcements",
		label: "Platform announcements",
		hint: "Occasional service updates about D-Coramed. Off by default."
	}
];
function EmailPreferencesPage() {
	const load = useServerFn(getEmailPreferences);
	const save = useServerFn(updateEmailPreferences);
	const [prefs, setPrefs] = (0, import_react.useState)(null);
	const [events, setEvents] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [saving, setSaving] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		(async () => {
			try {
				const res = await load({ data: {} });
				setPrefs(res.preferences);
				setEvents(res.events);
			} catch (e) {
				toast.error(e?.message ?? "Could not load your preferences");
			} finally {
				setLoading(false);
			}
		})();
	}, [load]);
	async function persist() {
		if (!prefs) return;
		setSaving(true);
		try {
			await save({ data: {
				booking_updates: prefs.booking_updates,
				appointment_reminders: prefs.appointment_reminders,
				clinical_updates: prefs.clinical_updates,
				account_security: true,
				platform_announcements: prefs.platform_announcements,
				sourceHint: "email-preferences page"
			} });
			toast.success("Preferences saved. Your consent change has been logged.");
			const res = await load({ data: {} });
			setEvents(res.events);
		} catch (e) {
			toast.error(e?.message ?? "Could not save your preferences");
		} finally {
			setSaving(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageShell, {
		icon: BellRing,
		eyebrow: "Your account",
		title: "Email preferences",
		description: "Choose which D-Coramed emails reach your inbox. Security and verification emails always stay on so nobody can quietly lock you out.",
		children: loading || !prefs ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "glass-panel rounded-3xl p-6 flex items-center gap-2 text-sm text-muted-foreground",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }), " Loading your preferences…"]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-6 lg:grid-cols-[1.5fr_1fr]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "glass-panel rounded-3xl p-6 space-y-5",
				children: [OPTIONS.map((opt) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start justify-between gap-4 border-b border-border/50 pb-4 last:border-0 last:pb-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
							htmlFor: `pref-${opt.key}`,
							className: "text-base font-semibold",
							children: [opt.label, opt.locked && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								variant: "secondary",
								className: "ml-2 text-[10px]",
								children: "Always on"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground mt-1",
							children: opt.hint
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
						id: `pref-${opt.key}`,
						checked: Boolean(prefs[opt.key]),
						disabled: opt.locked,
						"aria-label": opt.label,
						onCheckedChange: (v) => setPrefs({
							...prefs,
							[opt.key]: v
						})
					})]
				}, opt.key)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-3 pt-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-muted-foreground flex items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-3.5 w-3.5" }),
							"Consent policy ",
							prefs.policy_version,
							" · every change is logged under NDPA 2023."
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						onClick: persist,
						disabled: saving,
						className: "btn-gradient rounded-xl",
						children: [saving ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : null, " Save preferences"]
					})]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				className: "glass-panel rounded-3xl p-6 space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: "font-semibold flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, { className: "h-4 w-4" }), " Consent history"]
				}), events.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "No changes recorded yet."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "space-y-3",
					children: events.map((ev) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "rounded-xl border border-border/60 p-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs text-muted-foreground",
							children: [
								new Date(ev.created_at).toLocaleString(),
								" · ",
								ev.action,
								" · ",
								ev.policy_version
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-sm mt-1 break-words",
							children: Object.entries(ev.after_data).map(([k, v]) => `${k.replace(/_/g, " ")}: ${v === true ? "on" : v === false ? "off" : v}`).join(" · ")
						})]
					}, ev.id))
				})]
			})]
		})
	});
}
//#endregion
export { EmailPreferencesPage as component };
