import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { listFunctionStatus, type FunctionStatus } from "@/lib/fn-status.functions";
import { PageShell } from "@/components/page-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Activity, RefreshCcw } from "lucide-react";

export const Route = createFileRoute("/_authenticated/system-status")({
  head: () => ({
    meta: [
      { title: "Backend Function Status — D-Coramed Admin" },
      { name: "description", content: "Live status of every deployed D-Coramed backend function with last run time, result and error details." },
      { property: "og:title", content: "Backend Function Status — D-Coramed Admin" },
      { property: "og:description", content: "Operational status board for D-Coramed backend functions." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: SystemStatus,
});

function SystemStatus() {
  const fetchStatus = useServerFn(listFunctionStatus);
  const [rows, setRows] = useState<FunctionStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true); setError(null);
    try { setRows((await fetchStatus()) as FunctionStatus[]); }
    catch (e: any) { setError(e?.message ?? "Could not load function status."); }
    finally { setLoading(false); }
  }

  useEffect(() => { void load(); }, []);

  return (
    <PageShell
      icon={Activity}
      eyebrow="Operations"
      title="Backend function status"
      description="Every deployed function, what it does, when it last ran in production, and the most recent result or error."
    >
      <div className="flex items-center gap-3">
        <Button variant="outline" onClick={() => void load()} disabled={loading}>
          <RefreshCcw className="h-4 w-4" aria-hidden="true" /> Refresh
        </Button>
        <span role="status" aria-live="polite" className="text-xs text-muted-foreground">
          {loading ? "Checking functions…" : `${rows.length} functions`}
        </span>
      </div>

      {error && <p role="alert" className="mt-4 rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">{error}</p>}

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {rows.map((f) => (
          <article key={f.name} className="glass-panel rounded-2xl p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="font-semibold text-primary font-mono text-sm">{f.name}</h2>
                <p className="mt-1 text-xs text-muted-foreground">{f.purpose}</p>
              </div>
              <Badge variant={f.lastResult === "failed" ? "destructive" : f.lastResult === "ok" ? "default" : "outline"}>
                {f.lastResult === "ok" ? "Healthy" : f.lastResult === "failed" ? "Error" : "Idle"}
              </Badge>
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-2 text-xs">
              <dt className="text-muted-foreground">Type</dt>
              <dd>{f.kind}</dd>
              <dt className="text-muted-foreground">Last run</dt>
              <dd>{f.lastRunAt ? new Date(f.lastRunAt).toLocaleString() : "Never"}</dd>
              <dt className="text-muted-foreground">Detail</dt>
              <dd className="truncate">{f.detail ?? "—"}</dd>
            </dl>
            {f.lastError && (
              <p className="mt-3 rounded-lg border border-destructive/40 bg-destructive/10 p-2 text-[11px] text-destructive">
                {f.lastError}
              </p>
            )}
          </article>
        ))}
      </div>
    </PageShell>
  );
}