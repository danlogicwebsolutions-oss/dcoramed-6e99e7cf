//#region node_modules/.nitro/vite/services/ssr/assets/callback-origin-CGI-MuNh.js
/** Origins allowed as payment return destinations. Anything else falls back to the main site. */
var DEFAULT_ORIGIN = "https://dcoramed.com";
var EXACT = /* @__PURE__ */ new Set([
	"https://dcoramed.com",
	"https://www.dcoramed.com",
	"https://dcoramed.lovable.app"
]);
var PROJECT_ID = "8b5e3236-6c57-40d2-9734-8f8680a9d252";
function safeOrigin(input) {
	try {
		const u = new URL(String(input ?? ""));
		const origin = u.origin;
		if (EXACT.has(origin)) return origin;
		if (u.protocol === "https:" && u.hostname.endsWith(".lovable.app") && u.hostname.includes(PROJECT_ID)) return origin;
		if (u.hostname === "localhost" || u.hostname === "127.0.0.1") return origin;
	} catch {}
	return DEFAULT_ORIGIN;
}
/** Rebuilds a callback URL on an approved origin, keeping only its path and query. */
function safeCallbackUrl(input) {
	try {
		const u = new URL(input);
		return `${safeOrigin(input)}${u.pathname}${u.search}`;
	} catch {
		return DEFAULT_ORIGIN;
	}
}
//#endregion
export { safeOrigin as n, safeCallbackUrl as t };
