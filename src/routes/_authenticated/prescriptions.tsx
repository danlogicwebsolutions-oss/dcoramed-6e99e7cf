import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Pill, ShieldAlert } from "lucide-react";

export const Route = createFileRoute("/_authenticated/prescriptions")({
  head: () => ({ meta: [{ title: "Prescriptions — D-Coramed" }] }),
  component: Prescriptions,
});

function Prescriptions() {
  const [rows, setRows] = useState<any[]>([]);
  useEffect(() => {
    (async () => {
      const { data } = await supabase.from("prescriptions").select("*, providers(full_name), patients(full_name)").order("created_at", { ascending: false });
      setRows(data ?? []);
    })();
  }, []);
  return (
    <div className="p-6 max-w-4xl mx-auto space-y-4">
      <h1 className="text-2xl font-bold text-primary flex items-center gap-2"><Pill className="h-6 w-6" /> Prescriptions</h1>
      {rows.length === 0 ? <p className="text-sm text-muted-foreground">No prescriptions yet.</p> : (
        <div className="space-y-3">
          {rows.map((r) => (
            <div key={r.id} className="bg-card border border-border rounded-xl p-5">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold text-primary">{r.medication}</div>
                  <div className="text-xs text-muted-foreground">{r.dosage} · {r.frequency} · {r.duration}</div>
                </div>
                <Badge variant={r.status === "active" ? "default" : "outline"}>{r.status}</Badge>
              </div>
              {r.instructions && <p className="text-sm mt-2">{r.instructions}</p>}
              {r.is_controlled && (
                <div className="mt-2 flex items-center gap-1 text-xs text-destructive"><ShieldAlert className="h-3 w-3" /> Controlled</div>
              )}
              <div className="mt-3 text-xs text-muted-foreground">
                By {r.providers?.full_name ?? "—"} · For {r.patients?.full_name ?? "—"} · {new Date(r.created_at).toLocaleString()}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
