import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { Lt as Megaphone } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/announcement-ticker-ZGv06pnC.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var ICON = {
	birthday: "🎂",
	urgent: "⚠️",
	update: "📢",
	notice: "•"
};
/** Smooth scrolling news bar of live hospital announcements (RLS decides staff vs patient visibility). */
function AnnouncementTicker({ hospitalId, audience }) {
	const [rows, setRows] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		if (!hospitalId) return;
		let alive = true;
		const load = async () => {
			const now = (/* @__PURE__ */ new Date()).toISOString();
			const { data } = await supabase.from("hospital_announcements").select("id, message, kind").eq("hospital_id", hospitalId).in("audience", [audience, "all"]).lte("starts_at", now).or(`ends_at.is.null,ends_at.gt.${now}`).order("starts_at", { ascending: false }).limit(10);
			const { data: sys } = await supabase.from("system_announcements").select("id, message, kind").lte("starts_at", now).or(`ends_at.is.null,ends_at.gt.${now}`).order("starts_at", { ascending: false }).limit(5);
			const sysRows = (sys ?? []).map((r) => ({
				...r,
				message: `D-CORAMED: ${r.message}`,
				kind: r.kind === "maintenance" ? "urgent" : r.kind
			}));
			if (alive) setRows([...sysRows, ...data ?? []]);
		};
		load();
		const t = setInterval(load, 6e4);
		const ch = supabase.channel(`ticker-${hospitalId}-${audience}-${Math.random().toString(36).slice(2)}`).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "hospital_announcements",
			filter: `hospital_id=eq.${hospitalId}`
		}, () => void load()).subscribe();
		return () => {
			alive = false;
			clearInterval(t);
			supabase.removeChannel(ch);
		};
	}, [hospitalId, audience]);
	if (!rows.length) return null;
	const text = rows.map((r) => `${ICON[r.kind] ?? "•"} ${r.message}`).join("     ·     ");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		role: "region",
		"aria-label": "Hospital announcements",
		className: "group mb-4 flex items-center gap-2 overflow-hidden rounded-xl border border-primary/20 bg-primary/5 px-3 py-2 text-sm",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Megaphone, {
			className: "h-4 w-4 shrink-0 text-primary",
			"aria-hidden": true
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative flex-1 overflow-hidden",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "sr-only",
				children: text
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				"aria-hidden": true,
				className: "ticker-track flex w-max gap-16 whitespace-nowrap group-hover:[animation-play-state:paused] motion-reduce:animate-none",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: text }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: text })]
			})]
		})]
	});
}
/** Patient-side: shows the news bar for each hospital the signed-in patient is registered with. */
function PatientAnnouncementTicker() {
	const [ids, setIds] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		(async () => {
			const { data: u } = await supabase.auth.getUser();
			if (!u.user) return;
			const { data } = await supabase.from("hospital_patients").select("hospital_id").eq("user_id", u.user.id);
			setIds([...new Set((data ?? []).map((r) => r.hospital_id))]);
		})();
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: ids.map((id) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnnouncementTicker, {
		hospitalId: id,
		audience: "patients"
	}, id)) });
}
//#endregion
export { PatientAnnouncementTicker as n, AnnouncementTicker as t };
