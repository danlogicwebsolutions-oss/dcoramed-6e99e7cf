/**
 * Hybrid server connection manager: decides whether a hospital's records go to
 * its own on-premise server (HYBRID_LOCAL) or the D-CORAMED cloud, and probes
 * the local server's health with latency.
 */
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { setTenantHospitalId, setTenantServerUrl } from "@/services/hospitalSync";

export type ServerMode = "CLOUD" | "HYBRID_LOCAL";

export type ProbeResult = { ok: boolean; latencyMs: number | null; message: string; tips?: string[] };

export function isValidServerUrl(url: string | null | undefined) {
  return !!url && /^https?:\/\/\S+$/i.test(url.trim());
}

/** Pings {url}/health, falling back to {url}/api/health. */
export async function probeServer(url: string, apiKey?: string | null): Promise<ProbeResult> {
  const base = url.trim().replace(/\/+$/, "");
  const headers: Record<string, string> = apiKey ? { "x-api-key": apiKey, Authorization: `Bearer ${apiKey}` } : {};
  for (const path of ["/health", "/api/health"]) {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 6000);
    const start = performance.now();
    try {
      const res = await fetch(`${base}${path}`, { headers, signal: ctrl.signal });
      const ms = Math.round(performance.now() - start);
      if (res.ok) return { ok: true, latencyMs: ms, message: `Connected - ${ms}ms latency` };
      if (res.status === 401 || res.status === 403) {
        return { ok: false, latencyMs: ms, message: `Server refused the API key (error ${res.status})`, tips: ["Check the Local API Key matches the one set on your server."] };
      }
    } catch {
      /* try next path */
    } finally {
      clearTimeout(t);
    }
  }
  const tips = [
    "Make sure this computer is on the same network as the hospital server.",
    "Check the server is switched on and the address and port are correct.",
  ];
  if (typeof window !== "undefined" && window.location.protocol === "https:" && base.startsWith("http://")) {
    tips.push("Browsers block http:// servers from a secure page — give the server an https:// address.");
  }
  return { ok: false, latencyMs: null, message: "Local Server Unreachable", tips };
}

/** Loads the hospital's routing config and applies it to the sync engine. Re-probes on the chosen frequency. */
export function useServerConnection(hospitalId: string | null | undefined) {
  const [mode, setMode] = useState<ServerMode>("CLOUD");
  const [reachable, setReachable] = useState<boolean | null>(null);

  useEffect(() => {
    if (!hospitalId) return;
    let timer: ReturnType<typeof setInterval> | undefined;
    let cancelled = false;
    void (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token) throw new Error("Hospital server settings require an authenticated session");
      const apiBase = (import.meta.env.VITE_LOCAL_API_URL as string | undefined)?.replace(/\/+$/, "") ?? "";
      const response = await fetch(`${apiBase}/api/hospital/settings`, {
        headers: {
          Authorization: `Bearer ${session.access_token}`,
          "x-hospital-id": hospitalId,
        },
      });
      if (!response.ok) {
        const body = await response.json().catch(() => ({})) as { error?: string };
        throw new Error(body.error || `Server settings request failed (${response.status})`);
      }
      const cfg = await response.json() as { mode?: string; base_url?: string | null; sync_interval?: number };
      if (cancelled) return;
      const url = cfg.mode === "local" && isValidServerUrl(cfg.base_url) ? cfg.base_url : null;
      setTenantHospitalId(hospitalId);
      setTenantServerUrl(url);
      setMode(url ? "HYBRID_LOCAL" : "CLOUD");
      if (!url) { setReachable(null); return; }
      const check = async () => {
        const r = await probeServer(url, cfg?.api_key);
        if (!cancelled) setReachable(r.ok);
      };
      await check();
      timer = setInterval(() => void check(), Math.max(1, cfg.sync_interval ?? 15) * 60_000);
    })();
    return () => { cancelled = true; if (timer) clearInterval(timer); };
  }, [hospitalId]);

  return { mode, reachable };
}
