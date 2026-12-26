import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { n as requireSupabaseAuth } from "./auth-middleware-0kJJPO4s.mjs";
import { t as createSsrRpc } from "./createSsrRpc-ibRs72SG.mjs";
import { a as numberType, c as stringType, n as booleanType, o as objectType, t as arrayType } from "../_libs/zod.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/admin-alerts.functions-DtsD2vey.js
var listSchema = objectType({
	kind: stringType().trim().max(40).optional(),
	onlyOpen: booleanType().default(false),
	limit: numberType().int().min(1).max(500).default(100)
});
/** Platform-admin view of the operational alert log. */
var listAdminAlerts = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => listSchema.parse(d)).handler(createSsrRpc("0434c5c88d7c0e0e7531bce65246c8cb9635dbfc2ae033ec008f31b32638e615"));
/** Marks an alert as reviewed. The alert body itself stays immutable. */
var acknowledgeAdminAlert = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ id: stringType().uuid() }).parse(d)).handler(createSsrRpc("20a7f911000d74ca0e86c3dd690934afbad541e48269b121ac942dc00be57b5b"));
var gateSchema = objectType({
	reason: stringType().trim().max(300),
	providerId: stringType().uuid().nullish(),
	scheduledAt: stringType().max(60).nullish(),
	missing: arrayType(stringType().max(40)).max(10).default([])
});
/**
* Raised by the patient portal when a booking attempt is stopped by the
* mandatory AI-triage safety gate. Recorded with full context so admins can
* see who was blocked, for what, and whether triage itself was at fault.
*/
var reportTriageGateBlock = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => gateSchema.parse(d)).handler(createSsrRpc("a5dee6a935027852fb0b04c0daf768836fb87000f3407c0fd029b147b531501c"));
//#endregion
export { listAdminAlerts as n, reportTriageGateBlock as r, acknowledgeAdminAlert as t };
