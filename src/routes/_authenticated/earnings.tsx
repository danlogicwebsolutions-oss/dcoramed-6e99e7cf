import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { PageShell, EmptyState } from "@/components/page-shell";
import { Wallet, TrendingUp, Banknote, Clock } from "lucide-react";

export const Route = createFileRoute("/_authenticated/earnings")({
  head: () => ({ meta: [{ title: "Earnings & Payouts — D-Coramed" }, { name: "robots", content: "noindex" }] }),
  component: Earnings,
});

function Earnings() {
  const { user } = useAuth();
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      const { data } = await supabase
        .from("payments")
        .select("id, amount_ngn, provider_amount_ngn, platform_amount_ngn, status, paid_at, created_at")
        .order("created_at", { ascending: false })
        .limit(50);
      if (!cancelled) { setRows(data ?? []); setLoading(false); }
    })();
    return () => { cancelled = true; };
  }, [user?.id]);

  const paid = rows.filter((r) => ["success", "successful"].includes(String(r.status).toLowerCase()));
  const gross = paid.reduce((s, r) => s + Number(r.provider_amount_ngn ?? 0), 0);
  const pending = rows.filter((r) => r.status !== "success").reduce((s, r) => s + Number(r.provider_amount_ngn ?? 0), 0);

  // Payout history — settlements grouped by calendar month.
  const byMonth = new Map<string, number>();
  for (const r of paid) {
    const key = new Date(r.paid_at ?? r.created_at).toLocaleDateString(undefined, { month: "long", year: "numeric" });
    byMonth.set(key, (byMonth.get(key) ?? 0) + Number(r.provider_amount_ngn ?? 0));
  }
  const months = [...byMonth.entries()];

  return (
    <PageShell
      icon={Wallet}
      eyebrow="Business"
      title="Earnings & Payouts"
      description="Automated Paystack split payouts settle directly to your verified NUBAN account after every successful consultation."
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={TrendingUp} label="Lifetime Earnings" value={`₦${gross.toLocaleString()}`} tone="primary" />
        <StatCard icon={Clock} label="Pending Settlement" value={`₦${pending.toLocaleString()}`} tone="accent" />
        <StatCard icon={Banknote} label="Successful Payments" value={String(paid.length)} tone="primary" />
      </div>
      <div className="glass-panel rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-border/40">
          <div className="font-semibold text-primary">Payout history</div>
          <p className="text-xs text-muted-foreground mt-1">
            Payouts are automatic — your share of every successful payment is split by Paystack straight to your verified NUBAN account, so there is no manual withdrawal step.
          </p>
        </div>
        {months.length === 0 ? (
          <div className="p-6 text-sm text-muted-foreground">No payouts settled yet.</div>
        ) : (
          <div className="divide-y divide-border/40">
            {months.map(([month, total]) => (
              <div key={month} className="px-5 py-3 flex items-center justify-between text-sm">
                <span className="text-muted-foreground">{month}</span>
                <span className="font-semibold text-primary">₦{total.toLocaleString()}</span>
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="glass-panel rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-border/40 font-semibold text-primary">Recent settlements</div>
        {loading ? (
          <div className="p-6 text-sm text-muted-foreground">Loading…</div>
        ) : rows.length === 0 ? (
          <EmptyState icon={Wallet} title="No settlements yet" description="Once patients pay for consultations, your provider share appears here in real time." />
        ) : (
          <div className="divide-y divide-border/40">
            {rows.slice(0, 12).map((r) => (
              <div key={r.id} className="px-5 py-3 flex items-center justify-between text-sm">
                <div>
                  <div className="font-medium text-primary">₦{Number(r.provider_amount_ngn ?? 0).toLocaleString()}</div>
                  <div className="text-xs text-muted-foreground">{new Date(r.paid_at ?? r.created_at).toLocaleString()}</div>
                </div>
                 <span className={`text-[11px] uppercase tracking-widest font-semibold px-2 py-1 rounded-md ${["success", "successful"].includes(String(r.status).toLowerCase()) ? "bg-accent/15 text-accent" : "bg-muted text-muted-foreground"}`}>
                  {r.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </PageShell>
  );
}

function StatCard({ icon: Icon, label, value, tone }: { icon: any; label: string; value: string; tone: "primary" | "accent" }) {
  return (
    <div className="glass-panel rounded-2xl p-5">
      <div className={`inline-flex h-10 w-10 items-center justify-center rounded-xl mb-3 ${tone === "primary" ? "bg-primary/10 text-primary" : "bg-accent/15 text-accent"}`}>
        <Icon className="h-5 w-5" />
      </div>
      <div className="text-[11px] uppercase tracking-widest text-muted-foreground">{label}</div>
      <div className="text-2xl font-bold text-primary mt-1">{value}</div>
    </div>
  );
}