import { useCallback, useEffect, useState } from "react";
import { Loader2, RefreshCw, Server } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { flushSyncQueue, pingLocalServer } from "@/services/hospitalSync";

/**
 * Live status of the hospital's on-premise server.
 * Green = reachable and synced, amber = offline or not configured (records queue).
 */
export function LocalServerStatus({ hospitalId }: { hospitalId?: string | null }) {
  const [state, setState] = useState<"checking" | "online" | "offline">("checking");
  const [pending, setPending] = useState(0);
  const [busy, setBusy] = useState(false);

  const check = useCallback(async () => {
    const { online } = await pingLocalServer();
    setState(online ? "online" : "offline");
    if (hospitalId) {
      const { count } = await supabase
        .from("local_sync_queue")
        .select("id", { count: "exact", head: true })
        .eq("hospital_id", hospitalId)
        .eq("status", "pending_sync");
      setPending(count ?? 0);
    }
  }, [hospitalId]);

  useEffect(() => {
    void check();
    const t = setInterval(() => void check(), 60_000);
    return () => clearInterval(t);
  }, [check]);

  async function retry() {
    setBusy(true);
    await flushSyncQueue(hospitalId ?? null);
    await check();
    setBusy(false);
  }

  const online = state === "online";
  return (
    <div className="flex items-center gap-2">
      <Badge
        variant="outline"
        className={
          state === "checking"
            ? "gap-1.5 border-border text-muted-foreground"
            : online
              ? "gap-1.5 border-emerald-500/40 bg-emerald-500/10 text-emerald-700"
              : "gap-1.5 border-amber-500/40 bg-amber-500/10 text-amber-700"
        }
      >
        {state === "checking" ? <Loader2 className="h-3 w-3 animate-spin" /> : <Server className="h-3 w-3" />}
        {state === "checking"
          ? "Local server: checking…"
          : online
            ? "Local server: Synced"
            : `Local server: Offline / Queue${pending ? ` (${pending})` : ""}`}
      </Badge>
      {!online && state !== "checking" && pending > 0 ? (
        <Button size="sm" variant="ghost" className="h-7 px-2" onClick={retry} disabled={busy}>
          {busy ? <Loader2 className="h-3 w-3 animate-spin" /> : <RefreshCw className="h-3 w-3" />}
        </Button>
      ) : null}
    </div>
  );
}
