import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DXJhUVBW.mjs";
import { t as createServerRpc } from "./createServerRpc-B9Fjl2_y.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/admin-mfa.functions-uwf0E6-s.js
var ADMIN_EMAIL = "enemari2023@gmail.com";
/**
* Removes every enrolled TOTP factor for the signed-in owner account so the
* next console sign-in issues a fresh QR code to scan.
*/
var resetMyAuthenticator_createServerFn_handler = createServerRpc({
	id: "64b5d640000db441aa39b02121d49769a715c390f9fa82bcf97135cbbcfdb11e",
	name: "resetMyAuthenticator",
	filename: "src/lib/admin-mfa.functions.ts"
}, (opts) => resetMyAuthenticator.__executeServer(opts));
var resetMyAuthenticator = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(resetMyAuthenticator_createServerFn_handler, async ({ context }) => {
	const claims = context.claims;
	if ((typeof claims["email"] === "string" ? claims["email"].toLowerCase() : "") !== ADMIN_EMAIL) throw new Error("Not authorised to reset the console authenticator.");
	const { data: adminRow } = await context.supabase.from("user_roles").select("role").eq("user_id", context.userId).eq("role", "platform_admin").maybeSingle();
	if (!adminRow) throw new Error("Not authorised to reset the console authenticator.");
	const { supabaseAdmin } = await import("./client.server-Dm7Nay1I.mjs");
	const { data, error } = await supabaseAdmin.auth.admin.mfa.listFactors({ userId: context.userId });
	if (error) throw error;
	let removed = 0;
	for (const factor of data?.factors ?? []) if (!(await supabaseAdmin.auth.admin.mfa.deleteFactor({
		userId: context.userId,
		id: factor.id
	})).error) removed += 1;
	return { removed };
});
//#endregion
export { resetMyAuthenticator_createServerFn_handler };
