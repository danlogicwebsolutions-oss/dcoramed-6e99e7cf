import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { PageShell, EmptyState } from "@/components/page-shell";
import { Pill } from "lucide-react";
import { toast } from "sonner";

export function PharmacyQueue({
  status,
  title,
  eyebrow,
  description,
}: {
  status: "pending" | "dispatched" | "delivered";
  title: string;
  eyebrow: string;
  description: string;
}) {
  const { user, hasRole } = useAuth();
  const isPharm = hasRole("pharmacy_admin");
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const { data } = await supabase
      .from("pharmacy_orders")
      .select("*, prescriptions(medication, dosage, frequency)")
      .eq("status", status)
      .order("created_at", { ascending: false });
    setRows(data ?? []);
    setLoading(false);
  }
  useEffect(() => { load(); }, [user?.id, status]);

  async function advance(id: string, next: string) {
    const { error } = await supabase.from("pharmacy_orders").update({ status: next }).eq("id", id);
    if (error) toast.error(error.message); else { toast.success(`Marked ${next}`); load(); }
  }

  return (
    <PageShell icon={Pill} eyebrow={eyebrow} title={title} description={description}>
      {loading ? (
        <div className="glass-panel rounded-2xl p-6 text-sm text-muted-foreground">Loading…</div>
      ) : rows.length === 0 ? (
        <EmptyState icon={Pill} title="Queue is clear" description="No orders in this stage right now. New prescriptions land here in real time." />
      ) : (
        <div className="space-y-3">
          {rows.map((r) => (
            <div key={r.id} className="glass-panel rounded-2xl p-5 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="font-semibold text-primary truncate">{r.prescriptions?.medication ?? "—"}</div>
                <div className="text-xs text-muted-foreground truncate">{r.prescriptions?.dosage} · {r.prescriptions?.frequency}</div>
                <div className="text-xs text-muted-foreground mt-1 truncate">Ship to: {r.delivery_address ?? "N/A"}</div>
              </div>
              {isPharm && status !== "delivered" && (
                <Button size="sm" onClick={() => advance(r.id, status === "pending" ? "dispatched" : "delivered")}>
                  Mark {status === "pending" ? "dispatched" : "delivered"}
                </Button>
              )}
            </div>
          ))}
        </div>
      )}
    </PageShell>
  );
}