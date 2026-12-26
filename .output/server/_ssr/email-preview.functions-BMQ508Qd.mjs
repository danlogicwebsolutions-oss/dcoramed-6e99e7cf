import { i as __toESM } from "../_runtime.mjs";
import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { n as requireSupabaseAuth } from "./auth-middleware-0kJJPO4s.mjs";
import { t as createServerRpc } from "./createServerRpc-B9Fjl2_y.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/email-preview.functions-BMQ508Qd.js
/**
* Renders every registered branded template with its preview data.
* Platform-admin only: the caller's role is verified through their own
* RLS-scoped client before any rendering work happens.
*/
var previewEmailTemplates_createServerFn_handler = createServerRpc({
	id: "85d890e1e746c41d7bb736870f595e1fd8c7b189abc5bb7d576e6ccd6f39b5b4",
	name: "previewEmailTemplates",
	filename: "src/lib/email-preview.functions.ts"
}, (opts) => previewEmailTemplates.__executeServer(opts));
var previewEmailTemplates = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(previewEmailTemplates_createServerFn_handler, async ({ context }) => {
	const { data: adminRow } = await context.supabase.from("user_roles").select("role").eq("user_id", context.userId).eq("role", "platform_admin").maybeSingle();
	if (!adminRow) throw new Error("Forbidden");
	const [{ TEMPLATES }, { render }, React] = await Promise.all([
		import("./registry-BrqkYOI-.mjs").then((n) => n.n),
		import("../_libs/@react-email/render+[...].mjs").then((n) => n.t),
		import("../_libs/@floating-ui/react-dom+[...].mjs").then((n) => /* @__PURE__ */ __toESM(n.u()))
	]);
	const out = [];
	for (const [name, entry] of Object.entries(TEMPLATES)) {
		const previewData = entry.previewData ?? {};
		const subject = typeof entry.subject === "function" ? entry.subject(previewData) : entry.subject;
		try {
			const html = await render(React.createElement(entry.component, previewData));
			out.push({
				templateName: name,
				displayName: entry.displayName ?? name,
				subject,
				html
			});
		} catch (e) {
			out.push({
				templateName: name,
				displayName: entry.displayName ?? name,
				subject,
				html: "",
				error: e?.message ?? "Render failed"
			});
		}
	}
	return out;
});
//#endregion
export { previewEmailTemplates_createServerFn_handler };
