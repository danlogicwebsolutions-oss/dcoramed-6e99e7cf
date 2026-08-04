import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { listAuditTrail, type AuditRow, type AuditViewerRole } from "@/lib/audit-viewer.functions";
import { PageShell } from "@/components/page-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollText, Download, RefreshCcw } from "lucide-react";

export const Route = createFileRoute("/_authenticated/audit-logs")({
  head: () => ({
    meta: [
      { title: "Audit Trail — D-Coramed Admin" },
      { name: "description", content: "Append-only audit trail of medical history access, consultation note changes, provider verification decisions and payment state changes." },
      { property: "og:title", content: "Audit Trail — D-Coramed Admin" },
      { property: "og:description", content: "Filterable, append-only compliance audit trail for platform administrators." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuditLogs,
});

const STREAMS = [
  { value: "medical_access", label: "Patient medical history access" },
  { value: "clinical", label: "Consultation notes & clinical records" },
  { value: "provider_verification", label: "Provider verification actions" },
  { value: "payments", label: "Payment & financial actions" },
  { value: "consent", label: "Cookie consent changes" },
  { value: "alerts", label: "Platform alerts (triage & security)" },
] as const;

const ROLE_LABEL: Record<AuditViewerRole, string> = {
  platform_admin: "Platform administrator — full platform-wide trail",
  doctor: "Clinician — entries where you are the acting clinician",
  patient: "Patient — entries about your own records",
};

function AuditLogs() {
  const fetchTrail = useServerFn(listAuditTrail);
  const [stream, setStream] = useState<(typeof STREAMS)[number]["value"]>("medical_access");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [q, setQ] = useState("");
  const [rows, setRows] = useState<AuditRow[]>([]);
  const [role, setRole] = useState<AuditViewerRole | null>(null);
  const [allowed, setAllowed] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const r = await fetchTrail({ data: { stream, from: from || undefined, to: to || undefined, limit: 500 } });
      setRows(r.rows);
      setRole(r.role);
      setAllowed(r.streams);
    } catch (e: any) {
      setError(/forbidden/i.test(e?.message ?? "")
        ? "You do not have permission to view this log stream."
        : e?.message ?? "Could not load the audit trail.");
      setRows([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void load(); }, [stream, from, to]);

  const filtered = rows.filter((r) =>
    !q || `${r.action} ${r.entity} ${r.actor_role ?? ""} ${r.actor ?? ""} ${r.subject ?? ""} ${r.patient ?? ""} ${r.provider ?? ""} ${r.detail ?? ""}`
      .toLowerCase().includes(q.toLowerCase()));

  const visibleStreams = STREAMS.filter((s) => allowed.length === 0 || allowed.includes(s.value));

  function exportCsv() {
    const cell = (v: unknown) => `"${String(v ?? "").replace(/"/gu, '""')}"`;
    const head = ["timestamp", "stream", "action", "entity", "patient", "provider", "actor", "actor_role", "subject", "detail"];
    const body = filtered.map((r) => [
      new Date(r.created_at).toISOString(), r.stream, r.action, r.entity,
      r.patient ?? "", r.provider ?? "", r.actor ?? "", r.actor_role ?? "", r.subject ?? "", r.detail ?? "",
    ].map(cell).join(","));
    const csv = `\uFEFF${[head.map(cell).join(","), ...body].join("\r\n")}`;
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url; a.download = `d-coramed-audit-${stream}-${Date.now()}.csv`; a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <PageShell
      icon={ScrollText}
      eyebrow="Compliance"
      title="Audit trail"
      description="Every sensitive read and administrative action, written append-only. Filter by stream, date range or free text, then export for regulators."
    >
      <div className="glass-panel rounded-2xl p-4 grid gap-3 md:grid-cols-4">
        <div>
          <Label htmlFor="al-stream">Log stream</Label>
          <Select value={stream} onValueChange={(v) => setStream(v as any)}>
            <SelectTrigger id="al-stream" aria-label="Choose which audit stream to view"><SelectValue /></SelectTrigger>
            <SelectContent>
              {visibleStreams.map((s) => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="al-from">From</Label>
          <Input id="al-from" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
        </div>
        <div>
          <Label htmlFor="al-to">To</Label>
          <Input id="al-to" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
        </div>
        <div>
          <Label htmlFor="al-q">Search</Label>
          <Input id="al-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="actor, role, entity, detail" />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button variant="outline" onClick={() => void load()} disabled={loading}>
          <RefreshCcw className="h-4 w-4" aria-hidden="true" /> Refresh
        </Button>
        <Button variant="outline" onClick={exportCsv} disabled={filtered.length === 0}>
          <Download className="h-4 w-4" aria-hidden="true" /> Export CSV
        </Button>
        <span role="status" aria-live="polite" className="text-xs text-muted-foreground">
          {loading ? "Loading audit entries…" : `${filtered.length} entries`}
        </span>
        {role && (
          <Badge variant="outline" className="text-[11px]">{ROLE_LABEL[role]}</Badge>
        )}
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">{error}</p>
      )}

      {!loading && !error && filtered.length === 0 ? (
        <div className="glass-panel rounded-2xl p-8 text-center text-sm text-muted-foreground mt-4">
          No audit entries for this filter.
        </div>
      ) : (
        <div className="glass-panel rounded-2xl mt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <caption className="sr-only">Audit entries for the selected stream and date range</caption>
            <thead>
              <tr className="text-left text-xs uppercase tracking-wider text-muted-foreground border-b border-border/60">
                <th scope="col" className="p-3">When</th>
                <th scope="col" className="p-3">Action</th>
                <th scope="col" className="p-3">Entity</th>
                <th scope="col" className="p-3">Patient</th>
                <th scope="col" className="p-3">Provider</th>
                <th scope="col" className="p-3">Actor</th>
                <th scope="col" className="p-3">Subject</th>
                <th scope="col" className="p-3">Detail</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={`${r.stream}-${r.id}`} className="border-b border-border/40 last:border-0">
                  <td className="p-3 whitespace-nowrap">{new Date(r.created_at).toLocaleString()}</td>
                  <td className="p-3"><Badge variant="outline">{r.action}</Badge></td>
                  <td className="p-3">{r.entity}</td>
                  <td className="p-3 font-mono text-[11px]">{r.patient ? r.patient.slice(0, 8) : "—"}</td>
                  <td className="p-3 font-mono text-[11px]">{r.provider ? r.provider.slice(0, 8) : "—"}</td>
                  <td className="p-3 font-mono text-[11px]">
                    {r.actor ? r.actor.slice(0, 8) : "system"}
                    {r.actor_role ? <span className="ml-1 text-muted-foreground">({r.actor_role})</span> : null}
                  </td>
                  <td className="p-3 font-mono text-[11px]">{r.subject ? r.subject.slice(0, 8) : "—"}</td>
                  <td className="p-3 text-xs text-muted-foreground">{r.detail ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </PageShell>
  );
}