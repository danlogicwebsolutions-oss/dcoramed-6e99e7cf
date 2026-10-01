import { csvSafe } from "@/lib/csv-safe";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { listMedicalAccess } from "@/lib/access-log.functions";
import { PageShell } from "@/components/page-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ShieldCheck, Download } from "lucide-react";

export const Route = createFileRoute("/_authenticated/access-logs")({
  head: () => ({
    meta: [
      { title: "Who Accessed My Records — D-Coramed" },
      { name: "description", content: "An append-only NDPA 2023 log of every time your D-Coramed medical history was opened, by whom and when." },
      { property: "og:title", content: "Who Accessed My Records — D-Coramed" },
      { property: "og:description", content: "Transparent, append-only access history for your clinical records." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AccessLogs,
});

function AccessLogs() {
  const list = useServerFn(listMedicalAccess);
  const [rows, setRows] = useState<any[]>([]);
  const [q, setQ] = useState("");

  useEffect(() => { list({ data: { limit: 300 } }).then((r) => setRows(r as any[])).catch(() => setRows([])); }, []);

  const filtered = rows.filter((r) =>
    !q || `${r.resource} ${r.accessor_role ?? ""} ${r.purpose ?? ""}`.toLowerCase().includes(q.toLowerCase()));

  function exportCsv() {
    const head = "when,resource,accessor_role,purpose,booking_id\n";
    const body = filtered.map((r) =>
      [new Date(r.created_at).toISOString(), r.resource, r.accessor_role ?? "", r.purpose ?? "", r.booking_id ?? ""].map(csvSafe).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([head + body], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url; a.download = `d-coramed-access-log-${Date.now()}.csv`; a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <PageShell
      icon={ShieldCheck}
      eyebrow="Privacy"
      title="Record access history"
      description="Every time your clinical file is opened it is written here permanently. Entries can never be edited or deleted (NDPA 2023 accountability)."
    >
      <div className="flex flex-wrap gap-3 items-center">
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter by resource, role or purpose" className="max-w-xs" aria-label="Filter access log" />
        <Button variant="outline" onClick={exportCsv}><Download className="h-4 w-4" /> Export CSV</Button>
      </div>

      {filtered.length === 0 ? (
        <div className="glass-panel rounded-2xl p-8 text-center text-sm text-muted-foreground mt-4">No access recorded yet.</div>
      ) : (
        <div className="space-y-2 mt-4">
          {filtered.map((r) => (
            <div key={r.id} className="glass-panel rounded-xl p-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-sm font-medium text-primary">{String(r.resource).replace(/_/gu, " ")}</div>
                <div className="text-xs text-muted-foreground">
                  {r.purpose ?? "Record viewed"} · {new Date(r.created_at).toLocaleString()}
                </div>
              </div>
              <Badge variant="outline">{r.accessor_role ?? "unknown role"}</Badge>
            </div>
          ))}
        </div>
      )}
    </PageShell>
  );
}
