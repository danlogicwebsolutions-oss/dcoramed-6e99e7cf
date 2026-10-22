import type { ComponentType } from "react";
import { ArrowUpRight, ClipboardList } from "lucide-react";
import { Button } from "@/components/ui/button";

type WorkMetric = {
  label: string;
  count: number;
  detail: string;
  icon: ComponentType<{ className?: string }>;
  onOpen: () => void;
};

/** Counts come from the department's existing hospital- and role-scoped worklists. */
export function DepartmentDashboard({ title, metrics, loading = false, error, onRetry, tasks = [] }: {
  title: string;
  metrics: WorkMetric[];
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  tasks?: { id: string; title: string; detail: string; onOpen: () => void }[];
}) {
  return <section className="department-dashboard space-y-6" aria-label={title}>
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-5">
      <div><p className="text-xs font-semibold uppercase text-muted-foreground">Department overview</p><h2 className="mt-1 text-2xl font-bold text-primary">{title}</h2></div>
      <span className="rounded-md bg-primary/10 px-3 py-2 text-xs font-semibold text-primary">{loading ? "Loading worklist…" : "Hospital worklist"}</span>
    </div>
    {error ? <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">{error}<Button variant="outline" size="sm" onClick={onRetry}>Retry</Button></div> : null}
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {metrics.map((metric, index) => <Button key={metric.label} variant="ghost" disabled={loading || Boolean(error)} onClick={metric.onOpen} className={`department-metric department-tone-${index % 4} group h-auto min-h-44 w-full flex-col items-stretch justify-between gap-4 whitespace-normal rounded-lg p-5 text-left`}>
        <span className="flex items-start justify-between gap-2"><metric.icon className="h-6 w-6" /><ArrowUpRight className="h-5 w-5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none" /></span>
        <span className="block"><span className="block text-3xl font-bold tabular-nums">{loading || error ? "—" : metric.count.toLocaleString()}</span><span className="mt-2 block text-sm font-semibold">{metric.label}</span><span className="mt-1 block text-xs font-normal opacity-90">{metric.detail}</span></span>
      </Button>)}
    </div>
    <div className="space-y-3">
      <h3 className="flex items-center gap-2 text-base font-semibold"><ClipboardList className="h-5 w-5 text-primary" />Pending work</h3>
      {loading ? <p className="text-sm text-muted-foreground">Loading requests…</p> : error ? null : tasks.length ? <ul className="divide-y divide-border border-y border-border">{tasks.map((task) => <li key={task.id}><Button variant="ghost" onClick={task.onOpen} className="h-auto w-full justify-between gap-4 whitespace-normal rounded-none px-2 py-4 text-left"><span className="min-w-0"><span className="block break-words font-semibold">{task.title}</span><span className="mt-1 block break-words text-xs font-normal text-muted-foreground">{task.detail}</span></span><ArrowUpRight className="h-4 w-4 shrink-0 text-primary" /></Button></li>)}</ul> : <p className="border-y border-border py-6 text-sm text-muted-foreground">No pending requests in this worklist.</p>}
    </div>
  </section>;
}