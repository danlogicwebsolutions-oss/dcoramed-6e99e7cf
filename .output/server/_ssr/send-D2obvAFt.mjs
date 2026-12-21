import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DXJhUVBW.mjs";
import { c as stringType, o as objectType } from "../_libs/zod.mjs";
import { t as createServerRpc } from "./createServerRpc-B9Fjl2_y.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/send-D2obvAFt.js
/**
* Platform admin "send a test / resend" for a template. Recipient must be an
* existing D-Coramed account or provider email, so it can't be used to mail
* arbitrary outside addresses.
*/
var adminResendEmail_createServerFn_handler = createServerRpc({
	id: "fb28e9c6a2ebb83673066dcdce7d0f73dcea22338076561ef5f7b8e3c011c528",
	name: "adminResendEmail",
	filename: "src/lib/email/send.ts"
}, (opts) => adminResendEmail.__executeServer(opts));
var adminResendEmail = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	templateName: stringType().trim().min(1).max(80),
	recipientEmail: stringType().trim().email().max(180),
	idempotencyKey: stringType().trim().min(1).max(200)
}).parse(d)).handler(adminResendEmail_createServerFn_handler, async ({ data, context }) => {
	const { data: isAdmin } = await context.supabase.rpc("has_role", {
		_user_id: context.userId,
		_role: "platform_admin"
	});
	if (isAdmin !== true) throw new Error("Unauthorized");
	const { supabaseAdmin } = await import("./client.server-Dm7Nay1I.mjs");
	const email = data.recipientEmail.toLowerCase();
	const [{ data: prof }, { data: prov }] = await Promise.all([supabaseAdmin.from("profiles").select("id").ilike("email", email).limit(1), supabaseAdmin.from("providers").select("id").ilike("email", email).limit(1)]);
	const { data: au } = await supabaseAdmin.auth.admin.getUserById(context.userId);
	if (!((au?.user?.email ?? "").toLowerCase() === email) && !(prof && prof.length) && !(prov && prov.length)) throw new Error("Recipient must be an existing D-Coramed account email.");
	const { sendServerEmail } = await import("./enqueue.server-BFh9tVHN.mjs");
	if (!(await sendServerEmail({
		templateName: data.templateName,
		recipientEmail: email,
		idempotencyKey: data.idempotencyKey,
		category: "booking_updates"
	})).ok) throw new Error("We couldn't queue the email. Please retry.");
	return { ok: true };
});
//#endregion
export { adminResendEmail_createServerFn_handler };
