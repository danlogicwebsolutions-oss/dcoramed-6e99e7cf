import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DXJhUVBW.mjs";
import { t as createServerRpc } from "./createServerRpc-B9Fjl2_y.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/patient-record.functions-Bgk_CbCZ.js
/**
* Returns the caller's patient record id, creating or claiming it as needed.
*
* `patients.email` is unique, so a row created during a guest checkout (or an
* earlier import) with the same address blocked signed-in patients from
* creating their own record — which silently broke "add a medical record".
* An unclaimed row matching the caller's own email is linked to them here.
*/
var getOrCreatePatient_createServerFn_handler = createServerRpc({
	id: "5bc55a680b66f571bfded332b4fd32e27228bb91a2393111558e7a4a8352fe48",
	name: "getOrCreatePatient",
	filename: "src/lib/patient-record.functions.ts"
}, (opts) => getOrCreatePatient.__executeServer(opts));
var getOrCreatePatient = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => d ?? {}).handler(getOrCreatePatient_createServerFn_handler, async ({ data, context }) => {
	const { supabaseAdmin } = await import("./client.server-Dm7Nay1I.mjs");
	const email = String(context.claims.email ?? "").toLowerCase();
	const { data: mine } = await supabaseAdmin.from("patients").select("id").eq("user_id", context.userId).maybeSingle();
	if (mine) return { id: mine.id };
	if (email) {
		const { data: byEmail } = await supabaseAdmin.from("patients").select("id, user_id").eq("email", email).maybeSingle();
		if (byEmail) {
			if (byEmail.user_id && byEmail.user_id !== context.userId) throw new Error("This email is already linked to another D-Coramed patient account.");
			const { data: au } = await supabaseAdmin.auth.admin.getUserById(context.userId);
			if (!au?.user?.email_confirmed_at || (au.user.email ?? "").toLowerCase() !== email) throw new Error("Please confirm your email address before we link your existing patient record.");
			await supabaseAdmin.from("patients").update({ user_id: context.userId }).eq("id", byEmail.id);
			return { id: byEmail.id };
		}
	}
	const { data: created, error } = await supabaseAdmin.from("patients").insert({
		user_id: context.userId,
		email,
		full_name: data.fullName?.trim() || email.split("@")[0] || "Patient",
		phone: data.phone?.trim() || null
	}).select("id").single();
	if (error) throw new Error(error.message);
	return { id: created.id };
});
//#endregion
export { getOrCreatePatient_createServerFn_handler };
