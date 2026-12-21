import { t as createClient } from "../_libs/supabase__supabase-js.mjs";
import processModule from "node:process";
//#region node_modules/.nitro/vite/services/ssr/assets/client.server-Dm7Nay1I.js
var getEnvValue = (key) => {
	try {
		if (typeof processModule !== "undefined" && processModule.env && processModule.env[key]) return processModule.env[key];
	} catch {}
	try {
		if (typeof import.meta !== "undefined" && {
			"BASE_URL": "/",
			"DEV": false,
			"MODE": "production",
			"PROD": true,
			"SSR": true,
			"TSS_DEV_SERVER": "false",
			"TSS_DEV_SSR_STYLES_BASEPATH": "/",
			"TSS_DEV_SSR_STYLES_ENABLED": "true",
			"TSS_DISABLE_CSRF_MIDDLEWARE_WARNING": "false",
			"TSS_INLINE_CSS_ENABLED": "false",
			"TSS_ROUTER_BASEPATH": "",
			"TSS_SERVER_FN_BASE": "/_serverFn/",
			"VITE_SUPABASE_PROJECT_ID": "mjsndlnvsrppatilvwjd",
			"VITE_SUPABASE_PUBLISHABLE_KEY": "sb_publishable_FF7QwuIaD1D4YI6w8tKp7Q_53alv6XX",
			"VITE_SUPABASE_URL": "https://c--8b5e3236-6c57-40d2-9734-8f8680a9d252-prod.lovable.cloud"
		}[key]) return {
			"BASE_URL": "/",
			"DEV": false,
			"MODE": "production",
			"PROD": true,
			"SSR": true,
			"TSS_DEV_SERVER": "false",
			"TSS_DEV_SSR_STYLES_BASEPATH": "/",
			"TSS_DEV_SSR_STYLES_ENABLED": "true",
			"TSS_DISABLE_CSRF_MIDDLEWARE_WARNING": "false",
			"TSS_INLINE_CSS_ENABLED": "false",
			"TSS_ROUTER_BASEPATH": "",
			"TSS_SERVER_FN_BASE": "/_serverFn/",
			"VITE_SUPABASE_PROJECT_ID": "mjsndlnvsrppatilvwjd",
			"VITE_SUPABASE_PUBLISHABLE_KEY": "sb_publishable_FF7QwuIaD1D4YI6w8tKp7Q_53alv6XX",
			"VITE_SUPABASE_URL": "https://c--8b5e3236-6c57-40d2-9734-8f8680a9d252-prod.lovable.cloud"
		}[key];
	} catch {}
	try {
		if (typeof globalThis !== "undefined" && globalThis.env && globalThis.env[key]) return globalThis.env[key];
	} catch {}
};
var SUPABASE_URL = getEnvValue("SUPABASE_URL") || getEnvValue("VITE_SUPABASE_URL") || "https://prchsvhvcjfhkfcpincq.supabase.co";
var SUPABASE_SECRET_KEY = getEnvValue("SUPABASE_SECRET_KEY") || getEnvValue("SUPABASE_SERVICE_ROLE_KEY");
if (!SUPABASE_SECRET_KEY) throw new Error("Missing SUPABASE_SECRET_KEY / SUPABASE_SERVICE_ROLE_KEY");
var supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SECRET_KEY, { auth: {
	persistSession: false,
	autoRefreshToken: false
} });
//#endregion
export { supabaseAdmin };
