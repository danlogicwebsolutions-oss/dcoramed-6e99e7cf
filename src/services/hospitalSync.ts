/**
 * Local Hospital Server Sync Engine.
 *
 * Sends patient registrations, consultation notes and e-prescriptions to the
 * hospital's on-premise server (VITE_LOCAL_SERVER_URL). When that server is not
 * configured, unreachable or returns an error, the record is queued in the
 * cloud database with status "pending_sync" so nothing is ever lost.
 */
import { supabase } from "@/integrations/supabase/client";

export type SyncKind = "patient" | "consultation_note" | "prescription";

export type SyncResult = {
  synced: boolean;
  queued: boolean;
  reason?: string;
};

const TIMEOUT_MS = 6000;

let tenantUrl = "";
let tenantHospitalId = "";
/** Per-hospital server URL (set from the hospital's settings); overrides the build-time default. */
export function setTenantServerUrl(url: string | null | undefined) {
  tenantUrl = (url ?? "").trim().replace(/\/+$/, "");
}

export function setTenantHospitalId(hospitalId: string | null | undefined) {
  tenantHospitalId = hospitalId ?? "";
}

export function localServerUrl(): string {
  if (tenantUrl) return tenantUrl;
  return (import.meta.env["VITE_LOCAL_SERVER_URL"] as string | undefined)?.replace(/\/+$/, "") ?? "";
}

/**
 * Dynamic API routing: sends the request to the hospital's own server when one is
 * configured and reachable; otherwise returns null so callers fall back to the cloud database.
 */
export async function tenantFetch(path: string, init?: RequestInit): Promise<Response | null> {
  const base = localServerUrl();
  if (!base) return null;
  try {
    const res = await timedFetch(`${base}${path.startsWith("/") ? path : `/${path}`}`, init);
    return res.ok ? res : null;
  } catch {
    return null;
  }
}

async function timedFetch(url: string, init?: RequestInit) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  const headers = new Headers(init?.headers);
  const { data: { session } } = await supabase.auth.getSession();
  if (session?.access_token) headers.set("Authorization", `Bearer ${session.access_token}`);
  if (tenantHospitalId) headers.set("x-hospital-id", tenantHospitalId);
  try {
    return await fetch(url, { ...init, headers, signal: ctrl.signal });
  } finally {
    clearTimeout(t);
  }
}

/** Health probe used by the dashboard status badge. */
export async function pingLocalServer(): Promise<{ online: boolean; configured: boolean }> {
  const base = localServerUrl();
  if (!base) return { online: false, configured: false };
  try {
    const res = await timedFetch(`${base}/api/health`, { method: "GET" });
    return { online: res.ok, configured: true };
  } catch {
    return { online: false, configured: true };
  }
}

async function queueLocally(
  kind: SyncKind,
  hospitalId: string | null,
  referenceId: string | null,
  payload: Record<string, unknown>,
  reason: string,
): Promise<SyncResult> {
  const { error } = await supabase.from("local_sync_queue").insert({
    hospital_id: hospitalId,
    kind,
    reference_id: referenceId,
    payload: payload as never,
    status: "pending_sync",
    last_error: reason.slice(0, 500),
  });
  return { synced: false, queued: !error, reason: error ? error.message : reason };
}

/**
 * Pushes a record to the local hospital server, falling back to the cloud queue.
 * Never throws — callers treat the result as advisory.
 */
export async function syncToLocalServer(args: {
  kind: SyncKind;
  hospitalId: string | null;
  referenceId?: string | null;
  payload: Record<string, unknown>;
}): Promise<SyncResult> {
  const { kind, hospitalId, referenceId = null, payload } = args;
  const base = localServerUrl();
  // Cloud-only hospitals have no local server: the cloud save is complete, nothing to queue.
  if (!base) return { synced: true, queued: false, reason: "cloud_mode" };

  const pushed = await pushToLocal(base, { kind, hospitalId, referenceId, payload });
  if (pushed.ok) return { synced: true, queued: false };
  return queueLocally(kind, hospitalId, referenceId, payload, pushed.reason);
}

/** Single raw push attempt; no queueing side effects. */
async function pushToLocal(
  base: string,
  body: { kind: SyncKind; hospitalId: string | null; referenceId: string | null; payload: Record<string, unknown> },
): Promise<{ ok: boolean; reason: string }> {
  try {
    const res = await timedFetch(`${base}/api/sync/patient`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...body, sentAt: new Date().toISOString() }),
    });
    return { ok: res.ok, reason: res.ok ? "" : `local_server_http_${res.status}` };
  } catch (err) {
    return { ok: false, reason: err instanceof Error ? err.message : "local_server_unreachable" };
  }
}

/** Retries everything still queued for this hospital. */
export async function flushSyncQueue(hospitalId: string | null): Promise<{ sent: number; left: number }> {
  if (!hospitalId || !localServerUrl()) return { sent: 0, left: 0 };
  const { data } = await supabase
    .from("local_sync_queue")
    .select("id, kind, reference_id, payload, attempts")
    .eq("hospital_id", hospitalId)
    .eq("status", "pending_sync")
    .order("created_at", { ascending: true })
    .limit(50);

  const base = localServerUrl();
  let sent = 0;
  for (const row of data ?? []) {
    const res = await pushToLocal(base, {
      kind: row.kind as SyncKind,
      hospitalId,
      referenceId: row.reference_id,
      payload: (row.payload ?? {}) as Record<string, unknown>,
    });
    if (res.ok) {
      await supabase
        .from("local_sync_queue")
        .update({ status: "synced", synced_at: new Date().toISOString() })
        .eq("id", row.id);
      sent += 1;
    } else {
      await supabase
        .from("local_sync_queue")
        .update({ attempts: (row.attempts ?? 0) + 1 })
        .eq("id", row.id);
    }
  }
  return { sent, left: (data?.length ?? 0) - sent };
}
