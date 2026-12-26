import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { n as requireSupabaseAuth } from "./auth-middleware-0kJJPO4s.mjs";
import { a as numberType, c as stringType, o as objectType } from "../_libs/zod.mjs";
import { t as createServerRpc } from "./createServerRpc-B9Fjl2_y.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/email-audit.functions-DfEwAwGX.js
var listEmailAuditLog_createServerFn_handler = createServerRpc({
	id: "5326a776b0d0c66ec012ae6fd9e35d1e588475134eb2e80ec922e360ec0a1241",
	name: "listEmailAuditLog",
	filename: "src/lib/email-audit.functions.ts"
}, (opts) => listEmailAuditLog.__executeServer(opts));
var listEmailAuditLog = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => objectType({
	search: stringType().trim().max(200).optional(),
	status: stringType().trim().max(40).optional(),
	template: stringType().trim().max(120).optional(),
	limit: numberType().int().min(10).max(500).optional()
}).parse(data ?? {})).handler(listEmailAuditLog_createServerFn_handler, async ({ data, context }) => {
	const { data: adminRow } = await context.supabase.from("user_roles").select("role").eq("user_id", context.userId).eq("role", "platform_admin").maybeSingle();
	if (!adminRow) throw new Error("Forbidden");
	const { supabaseAdmin } = await import("./client.server-CTRUXJy1.mjs");
	let query = supabaseAdmin.from("email_send_log").select("id, message_id, template_name, recipient_email, status, error_message, created_at").order("created_at", { ascending: false }).limit(data.limit ?? 200);
	if (data.status && data.status !== "all") query = query.eq("status", data.status);
	if (data.template && data.template !== "all") query = query.eq("template_name", data.template);
	if (data.search) query = query.ilike("recipient_email", `%${data.search}%`);
	const { data: rows, error } = await query;
	if (error) throw new Error(error.message);
	const counts = {};
	for (const r of rows ?? []) counts[r.status] = (counts[r.status] ?? 0) + 1;
	return {
		rows: (rows ?? []).map((r) => ({
			id: r.id,
			messageId: r.message_id,
			templateName: r.template_name,
			recipientEmail: r.recipient_email,
			status: r.status,
			errorMessage: r.error_message,
			createdAt: r.created_at
		})),
		counts,
		total: (rows ?? []).length
	};
});
//#endregion
export { listEmailAuditLog_createServerFn_handler };
