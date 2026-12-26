import { i as __toESM } from "../_runtime.mjs";
import { n as init_performance, r as performance_default } from "../_libs/canvg+[...].mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/serverConnectionManager-2jxVLoxK.js
init_performance();
var import_react = /* @__PURE__ */ __toESM(require_react());
/** Per-hospital server URL (set from the hospital's settings); overrides the build-time default. */
function setTenantServerUrl(url) {
	(url ?? "").trim().replace(/\/+$/, "");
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
			const { data: { session } } = await supabase.auth.getSession();
			if (!session?.access_token) throw new Error("Hospital server settings require an authenticated session");
			const apiBase = "http://localhost:8000".replace(/\/+$/, "") ?? "";
			const response = await fetch(`${apiBase}/api/hospital/settings`, { headers: {
				Authorization: `Bearer ${session.access_token}`,
				"x-hospital-id": hospitalId
			} });
			if (!response.ok) {
				const body = await response.json().catch(() => ({}));
				throw new Error(body.error || `Server settings request failed (${response.status})`);
			}
			const cfg = await response.json();
			if (cancelled) return;
			const url = cfg.mode === "local" && isValidServerUrl(cfg.base_url) ? cfg.base_url : null;
			setTenantServerUrl(url);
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
			timer = setInterval(() => void check(), Math.max(1, cfg.sync_interval ?? 15) * 6e4);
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
export { setTenantServerUrl as n, useServerConnection as r, probeServer as t };
