import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "sonner";
import { FlaskConical } from "lucide-react";

export const Route = createFileRoute("/_authenticated/lab-orders")({
  head: () => ({ meta: [{ title: "Lab Orders — D-Coramed" }] }),
  component: LabOrders,
});

function LabOrders() {
  const { hasRole } = useAuth();
  const isLab = hasRole("lab_admin");
  const [rows, setRows] = useState<any[]>([]);
  const [resultUrl, setResultUrl] = useState<Record<string, string>>({});

  async function load() {
    const { data } = await supabase.from("lab_orders").select("*").order("created_at", { ascending: false });
    setRows(data ?? []);
  }
  useEffect(() => { load(); }, []);

  async function complete(id: string) {
    const url = resultUrl[id];
    if (!url) return toast.error("Add a result URL first");
    const { error } = await supabase.from("lab_orders").update({ status: "completed", result_url: url }).eq("id", id);
    if (error) toast.error(error.message); else { toast.success("Result posted"); load(); }
  }

  return (
    <div className="premium-backdrop min-h-screen">
     <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="glass-panel rounded-2xl p-6 flex items-center gap-4">
        <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-primary to-accent text-primary-foreground grid place-items-center shadow-clinical">
          <FlaskConical className="h-6 w-6" />
        </div>
        <div>
          <div className="text-[11px] uppercase tracking-[0.25em] text-accent font-semibold">Diagnostics</div>
          <h1 className="text-2xl md:text-3xl font-bold gradient-text">Lab Orders</h1>
        </div>
      </div>
      {rows.length === 0 ? <div className="glass-panel rounded-2xl p-8 text-center text-sm text-muted-foreground">No lab orders yet.</div> : (
        <div className="space-y-3">
          {rows.map((r) => (
            <div key={r.id} className="glass-panel rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <div className="font-semibold text-primary">{r.tests.join(", ")}</div>
                <Badge variant={r.status === "completed" ? "default" : "outline"}>{r.status}</Badge>
              </div>
              {r.clinical_notes && <p className="text-sm mt-2 text-muted-foreground">{r.clinical_notes}</p>}
              {r.result_url && <a href={r.result_url} target="_blank" rel="noreferrer" className="text-sm text-accent underline mt-2 inline-block">View result</a>}
              {isLab && r.status !== "completed" && (
                <div className="mt-3 flex gap-2">
                  <Input placeholder="Result URL" value={resultUrl[r.id] ?? ""} onChange={(e) => setResultUrl({ ...resultUrl, [r.id]: e.target.value })} />
                  <Button size="sm" onClick={() => complete(r.id)}>Post result</Button>
                </div>
              )}
              <div className="mt-2 text-xs text-muted-foreground">{new Date(r.created_at).toLocaleString()}</div>
            </div>
          ))}
        </div>
      )}
     </div>
    </div>
  );
}
