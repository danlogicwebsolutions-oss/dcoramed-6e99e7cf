import { r as __exportAll } from "../_runtime.mjs";
import { t as createClient } from "../_libs/supabase__supabase-js.mjs";
import { t as __exportAll$1 } from "./rolldown-runtime-D7D4PA-g.mjs";
import { t as getRequest } from "./server-sI0tgj2K.mjs";
import { t as createMiddleware } from "./createMiddleware-B_4t7rW1.mjs";
import processModule from "node:process";
//#region node_modules/.nitro/vite/services/ssr/assets/auth-middleware-0kJJPO4s.js
var auth_middleware_0kJJPO4s_exports = /* @__PURE__ */ __exportAll({
	n: () => requireSupabaseAuth,
	t: () => auth_middleware_exports
});
var auth_middleware_exports = /* @__PURE__ */ __exportAll$1({ requireSupabaseAuth: () => requireSupabaseAuth });
function isNewSupabaseApiKey(value) {
	return value.startsWith("sb_publishable_") || value.startsWith("sb_secret_");
}
function createSupabaseFetch(supabaseKey) {
	return (input, init) => {
		const headers = new Headers(typeof Request !== "undefined" && input instanceof Request ? input.headers : void 0);
		if (init?.headers) new Headers(init.headers).forEach((value, key) => headers.set(key, value));
		if (isNewSupabaseApiKey(supabaseKey) && headers.get("Authorization") === `Bearer ${supabaseKey}`) headers.delete("Authorization");
		headers.set("apikey", supabaseKey);
		return fetch(input, {
			...init,
			headers
		});
	};
}
function getTokenFromCookies(cookieHeader) {
	if (!cookieHeader) return null;
	try {
		const cookieMap = /* @__PURE__ */ new Map();
		cookieHeader.split(";").forEach((c) => {
			const idx = c.indexOf("=");
			if (idx === -1) return;
			const k = c.substring(0, idx).trim();
			const v = c.substring(idx + 1).trim();
			cookieMap.set(k, v);
		});
		let combinedValue = "";
		let found = false;
		const chunkKeys = Array.from(cookieMap.keys()).filter((k) => k.includes("-auth-token.")).sort();
		if (chunkKeys.length > 0) {
			const ordered = chunkKeys.sort((a, b) => {
				return parseInt(a.split(".").pop() || "0") - parseInt(b.split(".").pop() || "0");
			});
			for (const key of ordered) combinedValue += cookieMap.get(key) || "";
			found = true;
		} else for (const [key, val] of cookieMap.entries()) if (key.includes("-auth-token") && !key.includes(".")) {
			combinedValue = val;
			found = true;
			break;
		}
		if (!found && cookieMap.has("sb-access-token")) return decodeURIComponent(cookieMap.get("sb-access-token") || "");
		if (!found || !combinedValue) return null;
		try {
			const decoded = decodeURIComponent(combinedValue);
			let jsonStr = decoded;
			if (decoded.startsWith("base64-")) jsonStr = atob(decoded.replace("base64-", ""));
			else try {
				jsonStr = atob(decoded);
			} catch {
				jsonStr = decoded;
			}
			const parsed = JSON.parse(jsonStr);
			if (Array.isArray(parsed) && parsed[0]) return parsed[0];
			if (parsed?.access_token) return parsed.access_token;
			if (parsed?.accessToken) return parsed.accessToken;
			if (typeof parsed === "string" && parsed.split(".").length === 3) return parsed;
		} catch {
			if (combinedValue.split(".").length === 3) return combinedValue;
			try {
				const dec = decodeURIComponent(combinedValue);
				if (dec.split(".").length === 3) return dec;
			} catch {}
		}
	} catch (e) {
		console.warn("[Auth] Cookie parse failed", e);
	}
	return null;
}
var requireSupabaseAuth = createMiddleware({ type: "function" }).server(async ({ next }) => {
	const SUPABASE_URL = processModule.env.SUPABASE_URL;
	const SUPABASE_PUBLISHABLE_KEY = processModule.env.SUPABASE_PUBLISHABLE_KEY;
	if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY) {
		const missing = [...!SUPABASE_URL ? ["SUPABASE_URL"] : [], ...!SUPABASE_PUBLISHABLE_KEY ? ["SUPABASE_PUBLISHABLE_KEY"] : []];
		throw new Error(`Missing Supabase env: ${missing.join(", ")}`);
	}
	const request = getRequest();
	if (!request?.headers) throw new Error("Unauthorized: No request headers");
	let token = null;
	const authHeader = request.headers.get("authorization") || request.headers.get("Authorization");
	if (authHeader?.startsWith("Bearer ")) token = authHeader.replace("Bearer ", "").trim();
	else token = getTokenFromCookies(request.headers.get("cookie"));
	if (!token) throw new Error("Unauthorized: Session expired - please refresh and login again");
	if (token.split(".").length !== 3) throw new Error("Unauthorized: Invalid token - please login again");
	const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
		global: {
			fetch: createSupabaseFetch(SUPABASE_PUBLISHABLE_KEY),
			headers: { Authorization: `Bearer ${token}` }
		},
		auth: {
			storage: void 0,
			persistSession: false,
			autoRefreshToken: false
		}
	});
	const { data, error } = await supabase.auth.getClaims(token);
	if (error || !data?.claims) {
		console.error("[Auth] getClaims failed", error);
		throw new Error("Unauthorized: Token expired - please login again");
	}
	if (!data.claims.sub) throw new Error("Unauthorized: No user ID");
	return next({ context: {
		supabase,
		userId: data.claims.sub,
		claims: data.claims
	} });
});
//#endregion
export { requireSupabaseAuth as n, auth_middleware_0kJJPO4s_exports as t };
