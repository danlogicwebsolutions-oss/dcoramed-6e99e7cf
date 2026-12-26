import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { n as requireSupabaseAuth } from "./auth-middleware-0kJJPO4s.mjs";
import { c as stringType, i as literalType, n as booleanType, o as objectType } from "../_libs/zod.mjs";
import { t as createServerRpc } from "./createServerRpc-B9Fjl2_y.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/email-preferences.functions-BRE8iCAe.js
var DEFAULTS = {
	booking_updates: true,
	appointment_reminders: true,
	clinical_updates: true,
	account_security: true,
	platform_announcements: false
};
var POLICY_VERSION = "v1";
var updateSchema = objectType({
	booking_updates: booleanType(),
	appointment_reminders: booleanType(),
	clinical_updates: booleanType(),
	account_security: literalType(true),
	platform_announcements: booleanType(),
	sourceHint: stringType().trim().max(120).optional()
});
/** Current user's email preferences plus their consent history. */
var getEmailPreferences_createServerFn_handler = createServerRpc({
	id: "cf18e26507f432cc6faeb934639fb4c5e808483aa58b384c8c49add896fd9d06",
	name: "getEmailPreferences",
	filename: "src/lib/email-preferences.functions.ts"
}, (opts) => getEmailPreferences.__executeServer(opts));
var getEmailPreferences = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(getEmailPreferences_createServerFn_handler, async ({ context }) => {
	const { data: row } = await context.supabase.from("email_preferences").select("*").eq("user_id", context.userId).maybeSingle();
	const { data: events } = await context.supabase.from("email_preference_events").select("id, created_at, action, after_data, policy_version, source_hint").eq("user_id", context.userId).order("created_at", { ascending: false }).limit(25);
	return {
		preferences: {
			...DEFAULTS,
			...row ?? {},
			policy_version: row?.policy_version ?? POLICY_VERSION,
			updated_at: row?.updated_at ?? null
		},
		events: events ?? []
	};
});
var updateEmailPreferences_createServerFn_handler = createServerRpc({
	id: "6800fc4e8f69ac108a1cd65c38f344937cea08c7f1ade4f898026dfcb3bf7f68",
	name: "updateEmailPreferences",
	filename: "src/lib/email-preferences.functions.ts"
}, (opts) => updateEmailPreferences.__executeServer(opts));
var updateEmailPreferences = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => updateSchema.parse(d)).handler(updateEmailPreferences_createServerFn_handler, async ({ data, context }) => {
	const { sourceHint, ...next } = data;
	const { data: before } = await context.supabase.from("email_preferences").select("booking_updates, appointment_reminders, clinical_updates, account_security, platform_announcements").eq("user_id", context.userId).maybeSingle();
	const { error } = await context.supabase.from("email_preferences").upsert({
		user_id: context.userId,
		...next,
		policy_version: POLICY_VERSION
	}, { onConflict: "user_id" });
	if (error) throw new Error(error.message);
	await context.supabase.from("email_preference_events").insert({
		user_id: context.userId,
		action: before ? "updated" : "created",
		before_data: before ?? null,
		after_data: next,
		policy_version: POLICY_VERSION,
		source_hint: sourceHint ?? "email-preferences page"
	});
	return { ok: true };
});
//#endregion
export { getEmailPreferences_createServerFn_handler, updateEmailPreferences_createServerFn_handler };
