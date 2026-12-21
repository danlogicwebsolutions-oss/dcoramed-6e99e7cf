import { i as __toESM } from "../_runtime.mjs";
import { n as init_performance, r as performance_default } from "../_libs/canvg+[...].mjs";
import { t as supabase } from "./client-OIWeQEun.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/serverConnectionManager-CR2M7EWN.js
init_performance();
var import_react = /* @__PURE__ */ __toESM(require_react());
/**
* Local Hospital Server Sync Engine.
*
* Sends patient registrations, consultation notes and e-prescriptions to the
* hospital's on-premise server (VITE_LOCAL_SERVER_URL). When that server is not
* configured, unreachable or returns an error, the record is queued in the
* cloud database with status "pending_sync" so nothing is ever lost.
*/
var TIMEOUT_MS = 6e3;
var tenantUrl = "";
/** Per-hospital server URL (set from the hospital's settings); overrides the build-time default. */
function setTenantServerUrl(url) {
	tenantUrl = (url ?? "").trim().replace(/\/+$/, "");
}
function localServerUrl() {
	if (tenantUrl) return tenantUrl;
	return {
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
	}["VITE_LOCAL_SERVER_URL"]?.replace(/\/+$/, "") ?? "";
}
var tenantKey = "";
/** Hospital-specific API key sent to the local server on every request. */
function setTenantApiKey(key) {
	tenantKey = (key ?? "").trim();
}
async function timedFetch(url, init) {
	const ctrl = new AbortController();
	const t = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
	const headers = new Headers(init?.headers);
	if (tenantKey) {
		headers.set("x-api-key", tenantKey);
		headers.set("Authorization", `Bearer ${tenantKey}`);
	}
	try {
		return await fetch(url, {
			...init,
			headers,
			signal: ctrl.signal
		});
	} finally {
		clearTimeout(t);
	}
}
/** Health probe used by the dashboard status badge. */
async function pingLocalServer() {
	const base = localServerUrl();
	if (!base) return {
		online: false,
		configured: false
	};
	try {
		return {
			online: (await timedFetch(`${base}/api/health`, { method: "GET" })).ok,
			configured: true
		};
	} catch {
		return {
			online: false,
			configured: true
		};
	}
}
/** Single raw push attempt; no queueing side effects. */
async function pushToLocal(base, body) {
	try {
		const res = await timedFetch(`${base}/api/sync/patient`, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				...body,
				sentAt: (/* @__PURE__ */ new Date()).toISOString()
			})
		});
		return {
			ok: res.ok,
			reason: res.ok ? "" : `local_server_http_${res.status}`
		};
	} catch (err) {
		return {
			ok: false,
			reason: err instanceof Error ? err.message : "local_server_unreachable"
		};
	}
}
/** Retries everything still queued for this hospital. */
async function flushSyncQueue(hospitalId) {
	if (!hospitalId || !localServerUrl()) return {
		sent: 0,
		left: 0
	};
	const { data } = await supabase.from("local_sync_queue").select("id, kind, reference_id, payload, attempts").eq("hospital_id", hospitalId).eq("status", "pending_sync").order("created_at", { ascending: true }).limit(50);
	const base = localServerUrl();
	let sent = 0;
	for (const row of data ?? []) if ((await pushToLocal(base, {
		kind: row.kind,
		hospitalId,
		referenceId: row.reference_id,
		payload: row.payload ?? {}
	})).ok) {
		await supabase.from("local_sync_queue").update({
			status: "synced",
			synced_at: (/* @__PURE__ */ new Date()).toISOString()
		}).eq("id", row.id);
		sent += 1;
	} else await supabase.from("local_sync_queue").update({ attempts: (row.attempts ?? 0) + 1 }).eq("id", row.id);
	return {
		sent,
		left: (data?.length ?? 0) - sent
	};
}
/**
* Hybrid server connection manager: decides whether a hospital's records go to
* its own on-premise server (HYBRID_LOCAL) or the D-CORAMED cloud, and probes
* the local server's health with latency.
*/
function isValidServerUrl(url) {
	return !!url && /^https?:\/\/\S+$/i.test(url.trim());
}
/** Pings {url}/health, falling back to {url}/api/health. */
async function probeServer(url, apiKey) {
	const base = url.trim().replace(/\/+$/, "");
	const headers = apiKey ? {
		"x-api-key": apiKey,
		Authorization: `Bearer ${apiKey}`
	} : {};
	for (const path of ["/health", "/api/health"]) {
		const ctrl = new AbortController();
		const t = setTimeout(() => ctrl.abort(), 6e3);
		const start = performance_default.now();
		try {
			const res = await fetch(`${base}${path}`, {
				headers,
				signal: ctrl.signal
			});
			const ms = Math.round(performance_default.now() - start);
			if (res.ok) return {
				ok: true,
				latencyMs: ms,
				message: `Connected - ${ms}ms latency`
			};
			if (res.status === 401 || res.status === 403) return {
				ok: false,
				latencyMs: ms,
				message: `Server refused the API key (error ${res.status})`,
				tips: ["Check the Local API Key matches the one set on your server."]
			};
		} catch {} finally {
			clearTimeout(t);
		}
	}
	const tips = ["Make sure this computer is on the same network as the hospital server.", "Check the server is switched on and the address and port are correct."];
	if (typeof window !== "undefined" && window.location.protocol === "https:" && base.startsWith("http://")) tips.push("Browsers block http:// servers from a secure page — give the server an https:// address.");
	return {
		ok: false,
		latencyMs: null,
		message: "Local Server Unreachable",
		tips
	};
}
/** Loads the hospital's routing config and applies it to the sync engine. Re-probes on the chosen frequency. */
function useServerConnection(hospitalId) {
	const [mode, setMode] = (0, import_react.useState)("CLOUD");
	const [reachable, setReachable] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!hospitalId) return;
		let timer;
		let cancelled = false;
		(async () => {
			const [{ data: h }, { data: cfg }] = await Promise.all([supabase.from("hospitals").select("db_mode, local_server_url").eq("id", hospitalId).maybeSingle(), supabase.from("hospital_server_configs").select("api_key, sync_frequency_minutes").eq("hospital_id", hospitalId).maybeSingle()]);
			if (cancelled) return;
			const url = h?.db_mode === "local" && isValidServerUrl(h.local_server_url) ? h.local_server_url : null;
			setTenantServerUrl(url);
			setTenantApiKey(cfg?.api_key ?? null);
			setMode(url ? "HYBRID_LOCAL" : "CLOUD");
			if (!url) {
				setReachable(null);
				return;
			}
			const check = async () => {
				const r = await probeServer(url, cfg?.api_key);
				if (!cancelled) setReachable(r.ok);
			};
			await check();
			timer = setInterval(() => void check(), Math.max(1, cfg?.sync_frequency_minutes ?? 15) * 6e4);
		})();
		return () => {
			cancelled = true;
			if (timer) clearInterval(timer);
		};
	}, [hospitalId]);
	return {
		mode,
		reachable
	};
}
//#endregion
export { setTenantApiKey as a, probeServer as i, isValidServerUrl as n, setTenantServerUrl as o, pingLocalServer as r, useServerConnection as s, flushSyncQueue as t };
