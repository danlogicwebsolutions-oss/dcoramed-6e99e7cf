import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Network, RefreshCw } from "lucide-react";
import { probeServer } from "@/services/serverConnectionManager";

type Node = { id: string; name: string; db_mode: string; local_server_url: string | null };
type Cfg = { hospital_id: string; api_key: string | null; sync_frequency_minutes: number; last_status: string | null; last_latency_ms: number | null; last_checked_at: string | null };

/** Super admin: live connectivity of every cloud and local-server hospital node. */
export function ServerTopology({ hospitals }: { hospitals: Node[] }) {
  const [cfgs, setCfgs] = useState<Record<string, Cfg>>({});
  const [live, setLive] = useState<Record<string, string>>({});
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    void supabase.from("hospital_server_configs").select("*").then(({ data }) => {
      setCfgs(Object.fromEntries((data ?? []).map((c) => [c.hospital_id, c as Cfg])));
    });
  }, []);

  const locals = hospitals.filter((h) => h.db_mode === "local" && h.local_server_url);

  const checkAll = useCallback(async () => {
    setChecking(true);
    await Promise.all(locals.map(async (h) => {
      const r = await probeServer(h.local_server_url!, cfgs[h.id]?.api_key);
      setLive((p) => ({ ...p, [h.id]: r.ok ? `Online · ${r.latencyMs}ms` : "Unreachable" }));
      await supabase.from("hospital_server_configs").upsert({
        hospital_id: h.id, last_status: r.ok ? "online" : "offline", last_latency_ms: r.latencyMs, last_checked_at: new Date().toISOString(),
        sync_frequency_minutes: cfgs[h.id]?.sync_frequency_minutes ?? 15, api_key: cfgs[h.id]?.api_key ?? null,
      });
    }));
    setChecking(false);
  }, [locals, cfgs]);

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
        <CardTitle className="flex items-center gap-2 text-base"><Network className="h-4 w-4 text-primary" /> Server topology</CardTitle>
        <Button size="sm" variant="outline" disabled={checking || locals.length === 0} onClick={checkAll}>
          <RefreshCw className={`mr-1 h-3 w-3 ${checking ? "animate-spin" : ""}`} /> Check all local servers
        </Button>
      </CardHeader>
      <CardContent className="overflow-x-auto p-0">
        <Table>
          <TableHeader><TableRow><TableHead>Hospital</TableHead><TableHead>Mode</TableHead><TableHead>Server address</TableHead><TableHead>Status</TableHead><TableHead>Last checked</TableHead></TableRow></TableHeader>
          <TableBody>
            {hospitals.map((h) => {
              const c = cfgs[h.id];
              const isLocal = h.db_mode === "local" && !!h.local_server_url;
              const status = live[h.id] ?? (c?.last_status ? `${c.last_status === "online" ? "Online" : "Unreachable"}${c.last_latency_ms ? ` · ${c.last_latency_ms}ms` : ""}` : "Not checked");
              const online = status.startsWith("Online");
              return (
                <TableRow key={h.id}>
                  <TableCell className="font-medium">{h.name}</TableCell>
                  <TableCell><Badge variant="secondary">{isLocal ? "Hybrid local" : "Cloud"}</Badge></TableCell>
                  <TableCell className="text-xs">{isLocal ? h.local_server_url : "—"}</TableCell>
                  <TableCell>
                    {isLocal ? (
                      <Badge variant="outline" className={online ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700" : status === "Not checked" ? "" : "border-destructive/40 bg-destructive/10 text-destructive"}>{status}</Badge>
                    ) : <Badge variant="outline" className="border-emerald-500/40 bg-emerald-500/10 text-emerald-700">Cloud · online</Badge>}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">{c?.last_checked_at ? new Date(c.last_checked_at).toLocaleString() : "—"}</TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
