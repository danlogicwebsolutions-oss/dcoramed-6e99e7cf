import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { getAdminReport } from "@/lib/analytics.functions";
import type { AdminReport as Report } from "@/lib/analytics.server";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Download, BarChart3, Loader2 } from "lucide-react";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
  LineChart, Line, PieChart, Pie, Cell, Legend,
} from "recharts";

const ngn = (n: number) => `₦${n.toLocaleString("en-NG")}`;
const COLORS = ["#14B8A6", "#0EA5E9", "#A78BFA", "#F59E0B", "#F43F5E", "#22C55E"];

function toCsv(rows: Array<Record<string, unknown>>) {
  if (!rows.length) return "";
  const cols = Object.keys(rows[0]!);
  const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  return [cols.join(","), ...rows.map((r) => cols.map((c) => esc(r[c])).join(","))].join("\n");
}

function download(name: string, csv: string) {
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
  const a = document.createElement("a");
  a.href = url; a.download = name; a.click();
  URL.revokeObjectURL(url);
}

export function AdminReport() {
  const fetchReport = useServerFn(getAdminReport);
  const today = new Date().toISOString().slice(0, 10);
  const monthAgo = new Date(Date.now() - 29 * 86400000).toISOString().slice(0, 10);
  const [from, setFrom] = useState(monthAgo);
  const [to, setTo] = useState(today);
  const [data, setData] = useState<Report | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setBusy(true);
    try {
      setData((await fetchReport({ data: { from, to } })) as Report);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load report");
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);

  return (
    <section className="rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-md p-6 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-emerald-400" />
          <h2 className="font-semibold text-white">Booking, doctor & settlement report</h2>
        </div>
        <div className="flex flex-wrap items-end gap-2">
          <div>
            <Label className="text-[11px] uppercase tracking-widest text-slate-400">From</Label>
            <Input type="date" value={from} max={to} onChange={(e) => setFrom(e.target.value)} className="h-9 bg-black/30 border-white/15 text-slate-100" />
          </div>
          <div>
            <Label className="text-[11px] uppercase tracking-widest text-slate-400">To</Label>
            <Input type="date" value={to} min={from} max={today} onChange={(e) => setTo(e.target.value)} className="h-9 bg-black/30 border-white/15 text-slate-100" />
          </div>
          <Button size="sm" onClick={load} disabled={busy} className="bg-emerald-500 text-emerald-950 hover:bg-emerald-400">
            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Apply"}
          </Button>
        </div>
      </div>

      {error && <p className="text-sm text-rose-300">{error}</p>}
      {!data && !error && <p className="text-sm text-slate-400">Loading report…</p>}

      {data && (
        <>
          <div className="grid gap-6 lg:grid-cols-2">
            <Panel
              title="Bookings by status"
              onExport={() => download(`bookings-by-status_${from}_${to}.csv`, toCsv(data.byStatus))}
            >
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={data.byStatus}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.08)" />
                  <XAxis dataKey="status" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} allowDecimals={false} />
                  <Tooltip contentStyle={{ background: "#0F172A", border: "1px solid rgba(255,255,255,.15)", borderRadius: 12, color: "#fff" }} />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]} fill="#14B8A6" />
                </BarChart>
              </ResponsiveContainer>
            </Panel>

            <Panel
              title="Daily bookings & gross revenue"
              onExport={() => download(`daily_${from}_${to}.csv`, toCsv(data.daily))}
            >
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={data.daily}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.08)" />
                  <XAxis dataKey="day" stroke="#94a3b8" fontSize={10} tickFormatter={(d: string) => d.slice(5)} />
                  <YAxis stroke="#94a3b8" fontSize={11} allowDecimals={false} />
                  <Tooltip contentStyle={{ background: "#0F172A", border: "1px solid rgba(255,255,255,.15)", borderRadius: 12, color: "#fff" }} />
                  <Legend wrapperStyle={{ fontSize: 11, color: "#94a3b8" }} />
                  <Line type="monotone" dataKey="bookings" stroke="#14B8A6" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="completed" stroke="#A78BFA" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </Panel>

            <Panel
              title={`Paystack settlements · ${data.settlements.successRate}% success · ${ngn(data.settlements.totalNgn)} settled`}
              onExport={() => download(`settlements_${from}_${to}.csv`, toCsv(data.settlements.byStatus))}
            >
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={data.settlements.byStatus} dataKey="count" nameKey="status" outerRadius={80} label>
                    {data.settlements.byStatus.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: "#0F172A", border: "1px solid rgba(255,255,255,.15)", borderRadius: 12, color: "#fff" }} />
                  <Legend wrapperStyle={{ fontSize: 11, color: "#94a3b8" }} />
                </PieChart>
              </ResponsiveContainer>
            </Panel>

            <Panel
              title="Payment status of bookings"
              onExport={() => download(`booking-payment-status_${from}_${to}.csv`, toCsv(data.byPaymentStatus))}
            >
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={data.byPaymentStatus} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.08)" />
                  <XAxis type="number" stroke="#94a3b8" fontSize={11} allowDecimals={false} />
                  <YAxis type="category" dataKey="status" stroke="#94a3b8" fontSize={11} width={110} />
                  <Tooltip contentStyle={{ background: "#0F172A", border: "1px solid rgba(255,255,255,.15)", borderRadius: 12, color: "#fff" }} />
                  <Bar dataKey="count" radius={[0, 6, 6, 0]} fill="#0EA5E9" />
                </BarChart>
              </ResponsiveContainer>
            </Panel>
          </div>

          <div className="rounded-xl border border-white/10 bg-black/30 p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-white">Doctor performance</h3>
              <Button variant="outline" size="sm" onClick={() => download(`doctor-performance_${from}_${to}.csv`, toCsv(data.doctors))}
                className="border-white/20 bg-transparent text-slate-200 hover:bg-white/10">
                <Download className="h-3.5 w-3.5" /> CSV
              </Button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-[11px] uppercase tracking-widest text-slate-400">
                    <th className="text-left py-2">Doctor</th>
                    <th className="text-right">Bookings</th>
                    <th className="text-right">Completed</th>
                    <th className="text-right">Cancelled</th>
                    <th className="text-right">Paid</th>
                    <th className="text-right">Gross</th>
                    <th className="text-right">Payout</th>
                  </tr>
                </thead>
                <tbody>
                  {data.doctors.length === 0 && (
                    <tr><td colSpan={7} className="py-4 text-slate-400">No bookings in this range.</td></tr>
                  )}
                  {data.doctors.map((d) => (
                    <tr key={d.providerId} className="border-t border-white/5 text-slate-200">
                      <td className="py-2">{d.name}</td>
                      <td className="text-right">{d.bookings}</td>
                      <td className="text-right">{d.completed}</td>
                      <td className="text-right">{d.cancelled}</td>
                      <td className="text-right">{d.paid}</td>
                      <td className="text-right">{ngn(d.grossNgn)}</td>
                      <td className="text-right">{ngn(d.payoutNgn)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </section>
  );
}

function Panel({ title, onExport, children }: { title: string; onExport: () => void; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-white/10 bg-black/30 p-4">
      <div className="flex items-center justify-between mb-2 gap-2">
        <h3 className="text-sm font-semibold text-white">{title}</h3>
        <Button variant="ghost" size="sm" onClick={onExport} className="text-slate-300 hover:bg-white/10">
          <Download className="h-3.5 w-3.5" />
        </Button>
      </div>
      {children}
    </div>
  );
}
