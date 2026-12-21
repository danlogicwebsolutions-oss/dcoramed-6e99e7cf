import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DXJhUVBW.mjs";
import { t as createSsrRpc } from "./createSsrRpc-hw3ZfnqM.mjs";
import { c as stringType, o as objectType } from "../_libs/zod.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/auth-verify.functions-7RNZVsPM.js
var inputSchema = objectType({ route: stringType().max(200).optional() }).optional();
/**
* Server-side proof that the bearer token really carries a valid `sub`.
*
* `requireSupabaseAuth` already verifies the JWT against Supabase and rejects
* a token without `sub`; this function re-reads the verified claims, confirms
* they resolve to a live user, and records the outcome in auth telemetry so
* every admin navigation leaves an auditable "sub verified on the backend"
* trail.
*/
var verifyAuthSession = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => inputSchema.parse(d) ?? {}).handler(createSsrRpc("342c71a4ee1a72bf89a95a31b96ee1c6ca5848b6f7d900070c6504833a324654"));
//#endregion
export { verifyAuthSession as t };
