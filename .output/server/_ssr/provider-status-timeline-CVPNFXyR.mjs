import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { Hn as CircleX, Ln as Clock, Vn as Circle, Wn as CircleCheck } from "../_libs/lucide-react.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-C-lmQ_lA.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/provider-status-timeline-CVPNFXyR.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Provider-facing onboarding timeline: pending -> needs review -> verified ->
* availability set -> active (bookable). Mirrors exactly what the booking
* directory requires, so a provider always knows why patients can't book yet.
*/
function ProviderStatusTimeline({ userId }) {
	const [prov, setProv] = (0, import_react.useState)(null);
	const [slots, setSlots] = (0, import_react.useState)(0);
	const [loading, setLoading] = (0, import_react.useState)(true);
	(0, import_react.useEffect)(() => {
		if (!userId) return;
		(async () => {
			const { data } = await supabase.from("providers").select("id, verification_status, is_active, deactivation_reason, consultation_fee_kobo, paystack_subaccount_code").eq("user_id", userId).maybeSingle();
			setProv(data ?? null);
			if (data?.id) {
				const { count } = await supabase.from("provider_availability").select("id", {
					count: "exact",
					head: true
				}).eq("provider_id", data.id).eq("active", true);
				setSlots(count ?? 0);
			}
			setLoading(false);
		})();
	}, [userId]);
	if (loading || !prov) return null;
	const status = String(prov.verification_status ?? "pending").toLowerCase();
	const verified = [
		"active",
		"verified",
		"approved"
	].includes(status);
	const rejected = status === "rejected";
	const activated = prov.is_active !== false;
	const hasSlots = slots > 0;
	const bookable = verified && activated && hasSlots;
	const steps = [
		{
			key: "submitted",
			label: "Application submitted",
			hint: "Your practitioner details and documents are on file.",
			state: "done"
		},
		{
			key: "review",
			label: "Needs admin review",
			hint: rejected ? "A verification officer asked for changes — re-upload and resubmit." : "A D-Coramed officer is vetting your credentials.",
			state: rejected ? "blocked" : verified ? "done" : "current"
		},
		{
			key: "verified",
			label: "Verified",
			hint: "Credentials confirmed against the official registers.",
			state: verified ? "done" : "todo"
		},
		{
			key: "active",
			label: "Account activated",
			hint: activated ? "Your profile is switched on by the platform." : prov.deactivation_reason || "An administrator has deactivated your profile.",
			state: !verified ? "todo" : activated ? "done" : "blocked"
		},
		{
			key: "availability",
			label: "Availability & fee set",
			hint: hasSlots ? `${slots} weekly slot block${slots === 1 ? "" : "s"} published.` : "Publish weekly consulting hours and your session price on the Availability page.",
			state: hasSlots ? "done" : verified ? "current" : "todo"
		}
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
		className: "glass-panel border-0",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
			className: "pb-3 flex flex-row items-center justify-between",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-base",
				children: "Onboarding status"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
				variant: bookable ? "default" : "outline",
				children: bookable ? "Live — patients can book" : "Not bookable yet"
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
			className: "space-y-3",
			children: [steps.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start gap-3",
				children: [s.state === "done" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4 text-accent mt-0.5" }) : s.state === "current" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "h-4 w-4 text-primary mt-0.5" }) : s.state === "blocked" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "h-4 w-4 text-destructive mt-0.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Circle, { className: "h-4 w-4 text-muted-foreground mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: `text-sm font-medium ${s.state === "todo" ? "text-muted-foreground" : ""}`,
					children: s.label
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-xs text-muted-foreground",
					children: s.hint
				})] })]
			}, s.key)), !bookable && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "text-xs text-muted-foreground border-t border-border pt-3",
				children: "Patients cannot book you until every step above is complete."
			})]
		})]
	});
}
//#endregion
export { ProviderStatusTimeline as t };
