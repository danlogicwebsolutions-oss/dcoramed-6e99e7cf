import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useHospital } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { FlaskConical } from "lucide-react";

export const Route = createFileRoute("/_authenticated/hospital-diagnostics")({
  head: () => ({
    meta: [
      { title: "Hospital Lab & Radiology — D-Coramed" },
      { name: "description", content: "Laboratory and radiology station: accept test requests, record sample collection and publish results back to the treating doctor." },
      { property: "og:title", content: "Hospital Lab & Radiology — D-Coramed" },
      { property: "og:description", content: "Accept requests, collect samples and publish results to the doctor." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Diagnostics,
});

type Order = {
  id: string; encounter_id: string; order_kind: string; tests: string[]; status: string;
  clinical_notes: string | null; result_notes: string | null; created_at: string;
};

function Diagnostics() {
  const ctx = useHospital();
  const { user } = useAuth();
  const hospitalId = ctx.hospital?.id ?? null;
  const [orders, setOrders] = useState<Order[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [notes, setNotes] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    if (!hospitalId) return;
    const { data } = await supabase
      .from("hospital_diagnostic_orders")
      .select("id, encounter_id, order_kind, tests, status, clinical_notes, result_notes, created_at")
      .eq("hospital_id", hospitalId)
      .neq("status", "completed")
      .order("created_at");
    setOrders((data ?? []) as Order[]);
  }, [hospitalId]);

  useEffect(() => { void load(); }, [load]);

  async function update(id: string, patch: Record<string, unknown>, ok: string) {
    setBusy(id);
    const { error } = await supabase.from("hospital_diagnostic_orders").update(patch as never).eq("id", id);
    setBusy(null);
    if (error) { toast.error(error.message); return; }
    toast.success(ok);
    await load();
  }

  async function publish(order: Order) {
    const text = (notes[order.id] ?? "").trim();
    if (!text) { toast.error("Enter the result before publishing"); return; }
    await update(order.id, {
      status: "completed", result_notes: text, handled_by: user?.id ?? null,
      result_uploaded_at: new Date().toISOString(),
    }, "Result published to the doctor");
    await supabase.from("hospital_encounters").update({ stage: "review" }).eq("id", order.encounter_id);
    await load();
  }

  return (
    <HospitalPortalShell
      ctx={ctx}
      title="Laboratory & radiology"
      description="Work through requested investigations and publish results straight back to the doctor for review."
      allowed={["lab_scientist", "radiographer", "nurse"]}
    >
      {orders.length === 0 ? (
        <Card><CardContent className="p-6 text-sm text-muted-foreground">No outstanding investigations.</CardContent></Card>
      ) : null}
      <div className="space-y-4">
        {orders.map((o) => (
          <Card key={o.id}>
            <CardHeader>
              <CardTitle className="flex flex-wrap items-center gap-2 text-base">
                <FlaskConical className="h-4 w-4 text-primary" />
                {o.order_kind === "lab" ? "Laboratory" : "Radiology"}: {o.tests.join(", ")}
                <Badge variant="outline">{o.status}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {o.clinical_notes ? <p className="text-sm text-muted-foreground">{o.clinical_notes}</p> : null}
              <div className="flex flex-wrap gap-2">
                {o.status === "ordered" ? (
                  <Button size="sm" variant="outline" disabled={busy === o.id}
                    onClick={() => update(o.id, { status: "accepted", handled_by: user?.id ?? null }, "Request accepted")}>
                    Accept request
                  </Button>
                ) : null}
                {o.status === "accepted" ? (
                  <Button size="sm" variant="outline" disabled={busy === o.id}
                    onClick={() => update(o.id, { status: "sample_collected", sample_collected_at: new Date().toISOString() }, "Sample collected")}>
                    Mark sample collected
                  </Button>
                ) : null}
              </div>
              <div className="space-y-1">
                <Textarea
                  rows={3}
                  placeholder="Result / report findings"
                  value={notes[o.id] ?? ""}
                  onChange={(e) => setNotes({ ...notes, [o.id]: e.target.value })}
                />
                <Button size="sm" disabled={busy === o.id} onClick={() => publish(o)}>Publish result</Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </HospitalPortalShell>
  );
}
