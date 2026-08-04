import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { CreditCard } from "lucide-react";

export const Route = createFileRoute("/_authenticated/payments")({
  head: () => ({ meta: [{ title: "Payments — D-Coramed" }] }),
  component: Payments,
});

const NGN = new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 });

function Payments() {
  const [rows, setRows] = useState<any[]>([]);
  useEffect(() => {
    (async () => {
      const { data } = await supabase.from("payments").select("*").order("created_at", { ascending: false });
      setRows(data ?? []);
    })();
  }, []);
  return (
    <div className="premium-backdrop min-h-screen">
     <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="glass-panel rounded-2xl p-6 flex items-center gap-4">
        <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-primary to-accent text-primary-foreground grid place-items-center shadow-clinical">
          <CreditCard className="h-6 w-6" />
        </div>
        <div>
          <div className="text-[11px] uppercase tracking-[0.25em] text-accent font-semibold">Billing</div>
          <h1 className="text-2xl md:text-3xl font-bold gradient-text">Payments</h1>
        </div>
      </div>
      {rows.length === 0 ? (
        <div className="glass-panel rounded-2xl p-8 text-center text-sm text-muted-foreground">No payments yet.</div>
      ) : (
        <div className="glass-panel rounded-2xl overflow-hidden overflow-x-auto">
          <table className="w-full min-w-[34rem] text-sm">
            <thead className="bg-white/5 text-xs uppercase text-muted-foreground">
              <tr><th className="text-left p-3">Reference</th><th className="text-left p-3">Amount</th><th className="text-left p-3">Status</th><th className="text-left p-3">When</th></tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-t border-white/10">
                  <td className="p-3 font-mono text-xs">{r.paystack_reference}</td>
                  <td className="p-3 font-semibold">{NGN.format(r.amount_ngn)}</td>
                  <td className="p-3"><Badge variant={r.status === "successful" ? "default" : "outline"}>{r.status}</Badge></td>
                  <td className="p-3 text-muted-foreground">{new Date(r.created_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
     </div>
    </div>
  );
}
