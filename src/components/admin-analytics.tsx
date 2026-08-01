import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { getPlatformAnalytics } from "@/lib/analytics.functions";
import type { PlatformAnalytics } from "@/lib/analytics.server";
import { Loader2, TrendingUp, CalendarClock, Users, Wallet, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

const ngn = (n: number) => `₦${n.toLocaleString("en-NG")}`;

export function AdminAnalytics() {
  const fetchAnalytics = useServerFn(getPlatformAnalytics);
  const [data, setData] = useState<PlatformAnalytics | null>(null);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setBusy(true);
    try {
      setData((await fetchAnalytics({ data: {} as never })) as PlatformAnalytics);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load analytics");
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    load();
    const t = setInterval(load, 60_000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const peak = Math.max(1, ...(data?.recent ?? []).map((d) => d.bookings));

  return (
    <section className="rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-md p-6">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-emerald-400" />
          <h2 className="font-semibold text-white">Live platform analytics</h2>
        </div>
        <Button variant="outline" size="sm" onClick={load} disabled={busy} className="border-white/20 bg-transparent text-slate-200 hover:bg-white/10">
          {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
        </Button>
      </div>

      {error && <p className="text-sm text-rose-300">{error}</p>}
      {!error && !data && <p className="text-sm text-slate-400">Loading platform metrics…</p>}

      {data && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat icon={CalendarClock} label="Total bookings" value={data.bookings.total.toString()} sub={`${data.bookings.paid} paid · ${data.bookings.pending} pending`} />
            <Stat icon={CalendarClock} label="Appointments today" value={data.bookings.today.toString()} sub={`${data.bookings.upcoming} upcoming`} />
            <Stat icon={Wallet} label="Gross earnings" value={ngn(data.revenue.grossNgn)} sub={`Platform ${ngn(data.revenue.platformNgn)} · Providers ${ngn(data.revenue.providerNgn)}`} />
            <Stat icon={Users} label="Community" value={`${data.patients} patients`} sub={`${data.providers.active} active · ${data.providers.pending} pending providers`} />
          </div>

          <div className="mt-6">
            <div className="text-xs uppercase tracking-widest text-slate-400 mb-3">Last 7 days</div>
            <div className="flex items-end gap-3 h-28">
              {data.recent.map((d) => (
                <div key={d.day} className="flex-1 flex flex-col items-center gap-1.5">
                  <div
                    className="w-full rounded-t-md bg-gradient-to-t from-emerald-600 to-teal-400"
                    style={{ height: `${(d.bookings / peak) * 88}px`, minHeight: 3 }}
                    title={`${d.bookings} bookings · ${ngn(d.grossNgn)}`}
                  />
                  <span className="text-[10px] text-slate-500">{d.day.slice(5)}</span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </section>
  );
}

function Stat({ icon: Icon, label, value, sub }: { icon: any; label: string; value: string; sub: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-black/30 p-4">
      <div className="flex items-center gap-2 text-[11px] uppercase tracking-widest text-slate-400">
        <Icon className="h-3.5 w-3.5 text-emerald-400" /> {label}
      </div>
      <div className="mt-2 text-2xl font-semibold text-white">{value}</div>
      <div className="mt-1 text-xs text-slate-400">{sub}</div>
    </div>
  );
}
