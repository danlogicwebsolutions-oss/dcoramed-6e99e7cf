import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { c as stringType, i as literalType, n as booleanType, o as objectType, r as enumType } from "../_libs/zod.mjs";
import { t as createServerRpc } from "./createServerRpc-B9Fjl2_y.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/consent.functions-t2A3wb0V.js
var schema = objectType({
	visitorToken: stringType().trim().min(8).max(64),
	essential: literalType(true),
	analytics: booleanType(),
	marketing: booleanType(),
	policyVersion: stringType().trim().max(40).default("ndpa-2023-v1"),
	action: enumType([
		"accept_all",
		"reject_optional",
		"custom"
	]).default("custom"),
	pageHint: stringType().trim().max(200).optional()
});
/**
* Stores an anonymous visitor's cookie preferences server-side against a
* random, non-identifying token (no IP, no PII). Rows are only readable by a
* platform admin, satisfying the GDPR/NDPA requirement to be able to
* demonstrate the consent that was given and when.
*/
var recordCookieConsent_createServerFn_handler = createServerRpc({
	id: "565ff271373fbc0dfe8642b2dc17963109e6e9f29bfc1d28454bc1e701a4c7c3",
	name: "recordCookieConsent",
	filename: "src/lib/consent.functions.ts"
}, (opts) => recordCookieConsent.__executeServer(opts));
var recordCookieConsent = createServerFn({ method: "POST" }).inputValidator((d) => schema.parse(d)).handler(recordCookieConsent_createServerFn_handler, async ({ data }) => {
	const { supabaseAdmin } = await import("./client.server-CTRUXJy1.mjs");
	const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`cookie-consent:${data.visitorToken}`));
	const tokenHash = "h_" + Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 60);
	const { error } = await supabaseAdmin.from("cookie_consents").upsert({
		visitor_token: tokenHash,
		essential: true,
		analytics: data.analytics,
		marketing: data.marketing,
		policy_version: data.policyVersion,
		updated_at: (/* @__PURE__ */ new Date()).toISOString()
	}, { onConflict: "visitor_token" });
	if (error) throw new Error(error.message);
	await supabaseAdmin.from("cookie_consent_events").insert({
		visitor_token: tokenHash,
		action: data.action,
		essential: true,
		analytics: data.analytics,
		marketing: data.marketing,
		policy_version: data.policyVersion,
		page_hint: data.pageHint ?? null
	});
	return { ok: true };
});
//#endregion
export { recordCookieConsent_createServerFn_handler };
