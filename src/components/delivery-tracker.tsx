import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Package, Truck, CheckCircle2, Clock } from "lucide-react";

const STAGES = [
  { key: "pending", label: "Order placed", icon: Clock },
  { key: "accepted", label: "Accepted by pharmacy", icon: Package },
  { key: "dispatched", label: "Out for delivery", icon: Truck },
  { key: "delivered", label: "Delivered", icon: CheckCircle2 },
];

/** Item 26 — patient-facing delivery status tracking for pharmacy orders. */
export function DeliveryTracker({ userId }: { userId: string }) {
  const [orders, setOrders] = useState<any[]>([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data } = await supabase
        .from("pharmacy_orders")
        .select("id, status, delivery_address, courier_note, accepted_at, dispatched_at, delivered_at, created_at, prescriptions(medication)")
        .eq("patient_user_id", userId)
        .order("created_at", { ascending: false })
        .limit(10);
      if (!cancelled) setOrders(data ?? []);
    })();
    return () => { cancelled = true; };
  }, [userId]);

  if (orders.length === 0) return null;

  return (
    <div className="glass-panel rounded-2xl p-5 space-y-4">
      <h2 className="font-semibold text-primary flex items-center gap-2"><Truck className="h-5 w-5 text-accent" /> Medication delivery</h2>
      {orders.map((o) => {
        const idx = Math.max(0, STAGES.findIndex((s) => s.key === o.status));
        return (
          <div key={o.id} className="rounded-xl border border-border/40 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap text-sm">
              <span className="font-medium text-primary">{o.prescriptions?.medication ?? "Prescription order"}</span>
              <span className="text-xs text-muted-foreground">{new Date(o.created_at).toLocaleDateString()}</span>
            </div>
            <div className="flex items-center">
              {STAGES.map((s, i) => (
                <div key={s.key} className="flex items-center flex-1 last:flex-none">
                  <div className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${i <= idx ? "bg-accent/20 text-accent" : "bg-muted text-muted-foreground"}`}>
                    <s.icon className="h-4 w-4" />
                  </div>
                  {i < STAGES.length - 1 && <div className={`h-0.5 flex-1 ${i < idx ? "bg-accent" : "bg-border"}`} />}
                </div>
              ))}
            </div>
            <div className="text-xs text-muted-foreground">
              {STAGES[idx]?.label ?? o.status}
              {o.delivery_address ? ` · ${o.delivery_address}` : ""}
              {o.courier_note ? ` · ${o.courier_note}` : ""}
            </div>
          </div>
        );
      })}
    </div>
  );
}