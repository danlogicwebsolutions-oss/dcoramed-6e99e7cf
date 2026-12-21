import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DXJhUVBW.mjs";
import { c as stringType, o as objectType, r as enumType } from "../_libs/zod.mjs";
import { t as createServerRpc } from "./createServerRpc-B9Fjl2_y.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/provider-approval.functions-AVbSxc4Y.js
var schema = objectType({
	providerId: stringType().uuid(),
	decision: enumType(["approved", "rejected"]),
	reason: stringType().max(500).optional()
});
/**
* Admin-only. Sends a branded provider approval / rejection email via the
* project's Lovable Emails queue. Also writes an audit row so admins can
* see the notification lifecycle.
*/
var sendProviderApprovalEmail_createServerFn_handler = createServerRpc({
	id: "bcd695826a501de510ac8590eadf713a8e7e4fae0b062d2227eb4bdb406c0c47",
	name: "sendProviderApprovalEmail",
	filename: "src/lib/provider-approval.functions.ts"
}, (opts) => sendProviderApprovalEmail.__executeServer(opts));
var sendProviderApprovalEmail = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => schema.parse(d)).handler(sendProviderApprovalEmail_createServerFn_handler, async ({ data, context }) => {
	const { supabaseAdmin } = await import("./client.server-Dm7Nay1I.mjs");
	const { data: adminRow } = await context.supabase.from("user_roles").select("role").eq("user_id", context.userId).eq("role", "platform_admin").maybeSingle();
	if (!adminRow) throw new Error("Forbidden");
	const { data: prov } = await supabaseAdmin.from("providers").select("id, full_name, email, verification_status, paystack_subaccount_code").eq("id", data.providerId).maybeSingle();
	if (!prov?.email) throw new Error("Provider email missing");
	const { sendServerEmail } = await import("./enqueue.server-BFh9tVHN.mjs");
	const result = await sendServerEmail({
		templateName: "provider-decision",
		recipientEmail: prov.email,
		category: "account_security",
		idempotencyKey: `provider-${data.decision}-${prov.id}`,
		templateData: {
			providerName: prov.full_name ?? "Provider",
			decision: data.decision,
			reason: data.reason ?? "",
			portalUrl: "https://dcoramed.com/dashboard"
		}
	});
	await supabaseAdmin.from("notification_log").insert({
		recipient_user_id: null,
		channel: "email",
		provider: "lovable_emails",
		template: `provider_${data.decision}`,
		recipient: prov.email,
		status: result.ok ? "queued" : "failed",
		error: result.ok ? null : result.reason ?? null
	});
	if (!result.ok) throw new Error("We couldn't queue the decision email. Please retry.");
	return { ok: true };
});
//#endregion
export { sendProviderApprovalEmail_createServerFn_handler };
