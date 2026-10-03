import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { CheckCircle2, Loader2, Server, XCircle } from "lucide-react";
import { setTenantApiKey, setTenantServerUrl } from "@/services/hospitalSync";
import { isValidServerUrl, probeServer, type ProbeResult } from "@/services/serverConnectionManager";

export type DbMode = "cloud" | "local";

/** Hospital admin: connect this hospital to its own on-premise server, with cloud fallback. */
export function ServerUrlSettings({ hospitalId }: { hospitalId: string }) {
  const [mode, setMode] = useState<DbMode>("cloud");
  const [url, setUrl] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [freq, setFreq] = useState("15");
  const [busy, setBusy] = useState(false);
  const [testing, setTesting] = useState(false);
  const [result, setResult] = useState<ProbeResult | null>(null);

  useEffect(() => {
    void supabase.from("hospitals").select("db_mode, local_server_url").eq("id", hospitalId).maybeSingle().then(({ data }) => {
      if (!data) return;
      setMode((data.db_mode as DbMode) ?? "cloud");
      setUrl(data.local_server_url ?? "");
    });
    void supabase.from("hospital_server_configs").select("api_key, sync_frequency_minutes").eq("hospital_id", hospitalId).maybeSingle().then(({ data }) => {
      if (!data) return;
      setApiKey(data.api_key ?? "");
      setFreq(String(data.sync_frequency_minutes ?? 15));
    });
  }, [hospitalId]);

  const valid = isValidServerUrl(url);

  async function save() {
    if (mode === "local" && !valid) { toast.error("Enter a full address starting with http:// or https://"); return; }
    const minutes = Math.min(1440, Math.max(1, Number(freq) || 15));
    setBusy(true);
    const clean = url.trim().replace(/\/+$/, "") || null;
    const { error } = await supabase.from("hospitals").update({ db_mode: mode, local_server_url: clean }).eq("id", hospitalId);
    const { error: e2 } = await supabase.from("hospital_server_configs").upsert({
      hospital_id: hospitalId, api_key: apiKey.trim() || null, sync_frequency_minutes: minutes, updated_at: new Date().toISOString(),
    });
    setBusy(false);
    if (error || e2) { toast.error((error ?? e2)!.message); return; }
    setTenantServerUrl(mode === "local" ? clean : null);
    setTenantApiKey(apiKey);
    toast.success(mode === "local" ? "Local server saved — records will go there first" : "Using D-CORAMED cloud only");
  }

  async function test() {
    setTesting(true);
    const r = await probeServer(url, apiKey);
    setResult(r);
    setTesting(false);
    await supabase.from("hospital_server_configs").upsert({
      hospital_id: hospitalId, api_key: apiKey.trim() || null, sync_frequency_minutes: Math.max(1, Number(freq) || 15),
      last_status: r.ok ? "online" : "offline", last_latency_ms: r.latencyMs, last_checked_at: new Date().toISOString(),
    });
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
              <Input id="srv-url" placeholder="http://192.168.1.100:8000 or https://dcoramed-api.hospital.com" value={url} onChange={(e) => setUrl(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="srv-key">Local API key</Label>
              <Input id="srv-key" type="password" autoComplete="off" value={apiKey} onChange={(e) => setApiKey(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="srv-freq">Sync / check every (minutes)</Label>
              <Input id="srv-freq" type="number" min={1} max={1440} value={freq} onChange={(e) => setFreq(e.target.value)} />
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
        </div>
        {result ? (
          <div className={`rounded-lg border p-3 ${result.ok ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700" : "border-destructive/40 bg-destructive/10 text-destructive"}`}>
            <p className="flex items-center gap-2 font-medium">{result.ok ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}{result.message}</p>
            {result.tips?.length ? <ul className="mt-1 list-disc pl-6 text-xs">{result.tips.map((t) => <li key={t}>{t}</li>)}</ul> : null}
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
