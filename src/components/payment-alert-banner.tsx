import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { listAdminAlerts, acknowledgeAdminAlert, type AdminAlert } from "@/lib/admin-alerts.functions";
import { Button } from "@/components/ui/button";
import { AlertTriangle, X } from "lucide-react";
import { Link } from "@tanstack/react-router";

const PAYMENT_KINDS = new Set(["paystack_webhook", "payment_failure"]);

/** Admin-only banner for webhook verification failures, replays and amount mismatches. */
export function PaymentAlertBanner() {
  const list = useServerFn(listAdminAlerts);
  const ack = useServerFn(acknowledgeAdminAlert);
  const [alerts, setAlerts] = useState<AdminAlert[]>([]);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const rows = await list({ data: { onlyOpen: true, limit: 50 } });
        if (!cancelled) setAlerts(rows.filter((a) => PAYMENT_KINDS.has(a.kind) && a.severity !== "info"));
      } catch { /* admin-only; ignore for non-admins */ }
    };
    void load();
    const t = setInterval(load, 60_000);
    return () => { cancelled = true; clearInterval(t); };
  }, [list]);

  if (alerts.length === 0) return null;

  return (
    <div className="mb-4 space-y-2">
      {alerts.slice(0, 3).map((a) => (
        <div key={a.id} className="flex items-start gap-3 rounded-xl border border-destructive/40 bg-destructive/10 p-4">
          <AlertTriangle className="mt-0.5 h-5 w-5 text-destructive" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-foreground">{a.title}</p>
            {a.message && <p className="text-xs text-muted-foreground break-words">{a.message}</p>}
            <p className="mt-1 text-xs text-muted-foreground">
              {new Date(a.created_at).toLocaleString()} ·{" "}
              <Link to="/go-live" className="underline">Open Go-Live console</Link>
            </p>
          </div>
          <Button
            size="icon" variant="ghost" aria-label="Dismiss alert"
            onClick={async () => {
              await ack({ data: { id: a.id } });
              setAlerts((prev) => prev.filter((x) => x.id !== a.id));
            }}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      ))}
      {alerts.length > 3 && (
        <p className="text-xs text-muted-foreground">+{alerts.length - 3} more payment alerts.</p>
      )}
    </div>
  );
}
