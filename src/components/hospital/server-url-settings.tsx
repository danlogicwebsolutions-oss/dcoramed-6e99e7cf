import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { CheckCircle2, Loader2, RefreshCw, Server, XCircle } from "lucide-react";
import { setTenantHospitalId, setTenantServerUrl } from "@/services/hospitalSync";
import { isValidServerUrl, type ProbeResult } from "@/services/serverConnectionManager";

export type DbMode = "cloud" | "local";

type ServerSettingsResponse = {
  mode: DbMode;
  base_url: string | null;
  sync_interval: number;
  api_key: string | null;
};

const API_BASE_URL = (import.meta.env.VITE_LOCAL_API_URL as string | undefined)?.replace(/\/+$/, "") ?? "";

/** Hospital admin: connect this hospital to its own on-premise server, with cloud fallback. */
export function ServerUrlSettings({ hospitalId }: { hospitalId: string }) {
  const [mode, setMode] = useState<DbMode>("cloud");
  const [url, setUrl] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [freq, setFreq] = useState("15");
  const [busy, setBusy] = useState(false);
  const [testing, setTesting] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [saved, setSaved] = useState(false);
  const [maskedKey, setMaskedKey] = useState<string | null>(null);
  const [result, setResult] = useState<ProbeResult | null>(null);

  useEffect(() => {
    let cancelled = false;
    void requestSettings("GET").then((settings) => {
      if (cancelled || !settings) return;
      setMode(settings.mode);
      setUrl(settings.base_url ?? "");
      setFreq(String(settings.sync_interval ?? 15));
      setMaskedKey(settings.api_key);
      setSaved(true);
      setTenantHospitalId(hospitalId);
      setTenantServerUrl(settings.mode === "local" ? settings.base_url : null);
    }).catch((error: unknown) => {
      if (!cancelled) toast.error(error instanceof Error ? error.message : "Could not load server settings");
    });
    return () => { cancelled = true; };
  }, [hospitalId]);

  const valid = isValidServerUrl(url);

  async function requestSettings(method: "GET" | "POST", body?: Record<string, unknown>) {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.access_token) throw new Error("Please sign in again to manage server settings.");
    const response = await fetch(`${API_BASE_URL}/api/hospital/settings`, {
      method,
      headers: {
        Authorization: `Bearer ${session.access_token}`,
        "Content-Type": "application/json",
        "x-hospital-id": hospitalId,
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    const result = await response.json() as ServerSettingsResponse & { error?: string };
    if (!response.ok) throw new Error(result.error || "Server settings request failed");
    return result;
  }

  async function save() {
    if (mode === "local" && !valid) { toast.error("Enter a full address starting with http:// or https://"); return; }
    const minutes = Math.min(1440, Math.max(1, Number(freq) || 15));
    setBusy(true);
    try {
      const settings = await requestSettings("POST", {
        mode,
        base_url: url.trim().replace(/\/+$/, "") || null,
        api_key: apiKey.trim() || undefined,
        sync_interval: minutes,
      });
      setMaskedKey(settings.api_key);
      setApiKey("");
      setSaved(true);
      setTenantHospitalId(hospitalId);
      setTenantServerUrl(mode === "local" ? settings.base_url : null);
      toast.success(mode === "local" ? "Local server settings saved" : "Using D-CORAMED cloud only");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save server settings");
    } finally {
      setBusy(false);
    }
  }

  async function test() {
    setTesting(true);
    try {
      if (!saved) throw new Error("Save the server settings before testing the connection.");
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token) throw new Error("Please sign in again to test the connection.");
      const response = await fetch(`${API_BASE_URL}/api/hospital/test-connection`, {
        headers: {
          Authorization: `Bearer ${session.access_token}`,
          "x-hospital-id": hospitalId,
        },
      });
      const data = await response.json() as { connected?: boolean; latency_ms?: number | null; error?: string };
      if (!response.ok) throw new Error(data.error || "Connection test failed");
      setResult({
        ok: data.connected === true,
        latencyMs: data.latency_ms ?? null,
        message: data.connected ? `Connected - ${data.latency_ms ?? 0}ms latency` : "Not connected - PC/server off, tunnel window closed, tunnel link changed, or CORS not allowed",
      });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Connection test failed");
    } finally {
      setTesting(false);
    }
  }

  async function syncNow() {
    setSyncing(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token) throw new Error("Please sign in again to synchronize.");
      const response = await fetch(`${API_BASE_URL}/api/sync/now`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${session.access_token}`,
          "x-hospital-id": hospitalId,
        },
      });
      const data = await response.json() as { synced?: number; error?: string };
      if (!response.ok) throw new Error(data.error || "Synchronization failed");
      toast.success(`Sync complete: ${data.synced ?? 0} patient records`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Synchronization failed");
    } finally {
      setSyncing(false);
    }
  }

  return (
    <Card>
      <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Server className="h-4 w-4 text-primary" /> Hospital server connection</CardTitle></CardHeader>
      <CardContent className="space-y-4 text-sm">
        <div className="flex flex-wrap gap-4">
          <label className="flex items-center gap-2"><input type="radio" checked={mode === "cloud"} onChange={() => setMode("cloud")} /> Cloud hosted (D-CORAMED)</label>
          <label className="flex items-center gap-2"><input type="radio" checked={mode === "local"} onChange={() => setMode("local")} /> Local on-premises server (cloud as backup)</label>
        </div>
        {mode === "local" ? (
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1 sm:col-span-2">
              <Label htmlFor="srv-url">Local server base address</Label>
              <Input id="srv-url" placeholder="http://192.168.1.100:8000 or https://dcoramed-api.hospital.com" value={url} onChange={(e) => { setUrl(e.target.value); setSaved(false); }} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="srv-key">Local API key</Label>
              <Input id="srv-key" type="password" autoComplete="new-password" placeholder={maskedKey ?? "Enter API key"} value={apiKey} onChange={(e) => { setApiKey(e.target.value); setSaved(false); }} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="srv-freq">Sync / check every (minutes)</Label>
              <Input id="srv-freq" type="number" min={1} max={1440} value={freq} onChange={(e) => { setFreq(e.target.value); setSaved(false); }} />
            </div>
            <p className="text-xs text-muted-foreground sm:col-span-2">Your server needs <code>/health</code> (or <code>/api/health</code>) and <code>/api/sync/patient</code>. If it's offline, records are kept in the cloud and sent later.</p>
          </div>
        ) : null}
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" disabled={busy} onClick={save}>Save</Button>
          {mode === "local" ? (
            <Button size="sm" variant="outline" disabled={!valid || testing} onClick={test}>
              {testing ? <Loader2 className="mr-1 h-3 w-3 animate-spin" /> : null} Test Connection to Local Server
            </Button>
          ) : null}
          <Button size="sm" variant="outline" disabled={syncing} onClick={syncNow}>
            {syncing ? <Loader2 className="mr-1 h-3 w-3 animate-spin" /> : <RefreshCw className="mr-1 h-3 w-3" />} Sync Now
          </Button>
        </div>
        {result ? (
          <div className={`rounded-lg border p-3 ${result.ok ? "border-blue-600/40 bg-blue-600/10 text-[#0056D2]" : "border-destructive/40 bg-destructive/10 text-destructive"}`}>
            <p className="flex items-center gap-2 font-medium">{result.ok ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}{result.message}</p>
            {result.tips?.length ? <ul className="mt-1 list-disc pl-6 text-xs">{result.tips.map((t) => <li key={t}>{t}</li>)}</ul> : null}
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
