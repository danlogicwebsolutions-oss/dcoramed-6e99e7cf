import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Server } from "lucide-react";
import { setTenantServerUrl } from "@/services/hospitalSync";

export type DbMode = "cloud" | "local";

/** Hospital admin: connect this hospital to its own on-premise server, with cloud fallback. */
export function ServerUrlSettings({ hospitalId }: { hospitalId: string }) {
  const [mode, setMode] = useState<DbMode>("cloud");
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [test, setTest] = useState<string>("");

  useEffect(() => {
    void supabase.from("hospitals").select("db_mode, local_server_url").eq("id", hospitalId).maybeSingle().then(({ data }) => {
      if (!data) return;
      setMode((data.db_mode as DbMode) ?? "cloud");
      setUrl(data.local_server_url ?? "");
    });
  }, [hospitalId]);

  const valid = /^https?:\/\/\S+$/i.test(url.trim());

  async function save() {
    if (mode === "local" && !valid) { toast.error("Enter a full address starting with http:// or https://"); return; }
    setBusy(true);
    const clean = url.trim().replace(/\/+$/, "") || null;
    const { error } = await supabase.from("hospitals").update({ db_mode: mode, local_server_url: clean }).eq("id", hospitalId);
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    setTenantServerUrl(mode === "local" ? clean : null);
    toast.success(mode === "local" ? "Local server saved — records will go there first" : "Using D-CORAMED cloud only");
  }

  async function ping() {
    setTest("Testing…");
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 6000);
      const res = await fetch(`${url.trim().replace(/\/+$/, "")}/api/health`, { signal: ctrl.signal });
      clearTimeout(t);
      setTest(res.ok ? "Connected ✓" : `Server answered with error ${res.status}`);
    } catch {
      setTest("Could not reach this address from this computer");
    }
  }

  return (
    <Card>
      <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Server className="h-4 w-4 text-primary" /> Hospital server connection</CardTitle></CardHeader>
      <CardContent className="space-y-4 text-sm">
        <div className="flex flex-wrap gap-4">
          <label className="flex items-center gap-2"><input type="radio" checked={mode === "cloud"} onChange={() => setMode("cloud")} /> D-CORAMED cloud only</label>
          <label className="flex items-center gap-2"><input type="radio" checked={mode === "local"} onChange={() => setMode("local")} /> Our own local server (cloud as backup)</label>
        </div>
        {mode === "local" ? (
          <div className="space-y-1">
            <Label htmlFor="srv-url">Local server address</Label>
            <Input id="srv-url" placeholder="http://192.168.1.100:8000 or https://local.hospital.com" value={url} onChange={(e) => setUrl(e.target.value)} />
            <p className="text-xs text-muted-foreground">Your server needs <code>/api/health</code> and <code>/api/sync/patient</code>. If it's offline, records are kept in the cloud and sent later.</p>
          </div>
        ) : null}
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" disabled={busy} onClick={save}>Save</Button>
          {mode === "local" ? <Button size="sm" variant="outline" disabled={!valid} onClick={ping}>Test connection</Button> : null}
          {test ? <span className="text-xs text-muted-foreground">{test}</span> : null}
        </div>
      </CardContent>
    </Card>
  );
}
