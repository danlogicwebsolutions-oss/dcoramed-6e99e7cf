import { t as __exportAll } from "./rolldown-runtime-D7D4PA-g.mjs";
import processModule from "node:process";
//#region node_modules/.nitro/vite/services/ssr/assets/paystack-key-DR4J0mWp.js
var paystack_key_exports = /* @__PURE__ */ __exportAll({ getPaystackSecret: () => getPaystackSecret });
/**
* Resolve the Paystack secret key from the server environment.
*
* The key may be stored under either name depending on how it was added to
* the project secrets, so we accept both and always trim stray whitespace /
* quotes (a common cause of "Unauthorized: No authorization header provided"
* responses from api.paystack.co).
*
* Must only be called inside a server function / server route handler —
* process.env is injected per request.
*/
function getPaystackSecret() {
	const raw = processModule.env["PAYSTACK_SECRET_KEY"] ?? processModule.env["Live_Secret_Key"] ?? processModule.env["LIVE_SECRET_KEY"] ?? null;
	if (!raw) return null;
	const cleaned = raw.trim().replace(/^['"]|['"]$/gu, "");
	return cleaned.length > 0 ? cleaned : null;
}
//#endregion
export { paystack_key_exports as n, getPaystackSecret as t };
