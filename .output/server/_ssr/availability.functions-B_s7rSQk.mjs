import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { n as requireSupabaseAuth } from "./auth-middleware-0kJJPO4s.mjs";
import { t as createServerRpc } from "./createServerRpc-B9Fjl2_y.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/availability.functions-B_s7rSQk.js
/**
* Busy (blackout) windows for a single provider, exposed to signed-in patients
* so the scheduler can hide unavailable slots. Only start/end timestamps are
* returned — reason notes stay private to the provider and platform admins.
*/
var getProviderBusyWindows_createServerFn_handler = createServerRpc({
	id: "b9ae23ea4b91a256d0c159c2a7cfa4411c673bc7e07f30475203c70cd1c1caed",
	name: "getProviderBusyWindows",
	filename: "src/lib/availability.functions.ts"
}, (opts) => getProviderBusyWindows.__executeServer(opts));
var getProviderBusyWindows = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => {
	if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(input.providerId)) throw new Error("Invalid provider");
	if (Number.isNaN(Date.parse(input.from)) || Number.isNaN(Date.parse(input.to))) throw new Error("Invalid date range");
	return input;
}).handler(getProviderBusyWindows_createServerFn_handler, async ({ data, context }) => {
	const span = Date.parse(data.to) - Date.parse(data.from);
	if (span < 0 || span > 1488 * 3600 * 1e3) throw new Error("Date range too large");
	const { supabaseAdmin } = await import("./client.server-CTRUXJy1.mjs");
	const { data: prov } = await supabaseAdmin.from("providers").select("user_id, verification_status, is_active").eq("id", data.providerId).maybeSingle();
	const isSelf = prov?.user_id === context.userId;
	if (!prov || !isSelf && (prov.verification_status !== "verified" || prov.is_active === false)) return [];
	const { data: rows } = await supabaseAdmin.from("provider_blackouts").select("starts_at, ends_at").eq("provider_id", data.providerId).lte("starts_at", data.to).gte("ends_at", data.from);
	return (rows ?? []).map((r) => ({
		starts_at: r.starts_at,
		ends_at: r.ends_at
	}));
});
//#endregion
export { getProviderBusyWindows_createServerFn_handler };
