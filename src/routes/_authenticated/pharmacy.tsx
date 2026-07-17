import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "sonner";
import { Pill } from "lucide-react";

export const Route = createFileRoute("/_authenticated/pharmacy")({
  head: () => ({ meta: [{ title: "Pharmacy Orders — D-Coramed" }] }),
  component: Pharmacy,
});

function Pharmacy() {
  const { user, hasRole } = useAuth();
  const isPharm = hasRole("pharmacy_admin");
  const [rows, setRows] = useState<any[]>([]);
  const [scripts, setScripts] = useState<any[]>([]);
  const [form, setForm] = useState({ prescription_id: "", delivery_address: "" });

  async function load() {
    const { data } = await supabase.from("pharmacy_orders").select("*, prescriptions(medication, dosage)").order("created_at", { ascending: false });
    setRows(data ?? []);
    if (!isPharm && user) {
      const { data: s } = await supabase.from("prescriptions").select("id, medication").eq("patient_user_id", user.id).eq("status", "active");
      setScripts(s ?? []);
    }
  }
  useEffect(() => { load(); }, [user?.id]);

  async function order() {
    if (!user || !form.prescription_id || !form.delivery_address) return;
    const { error } = await supabase.from("pharmacy_orders").insert({
      prescription_id: form.prescription_id,
      patient_user_id: user.id,
      delivery_address: form.delivery_address,
    });
    if (error) toast.error(error.message); else { toast.success("Pharmacy order placed"); setForm({ prescription_id: "", delivery_address: "" }); load(); }
  }

  async function advance(id: string, status: string) {
    const { error } = await supabase.from("pharmacy_orders").update({ status }).eq("id", id);
    if (error) toast.error(error.message); else load();
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-primary flex items-center gap-2"><Pill className="h-6 w-6" /> Pharmacy Orders</h1>
      {!isPharm && (
        <div className="bg-card rounded-xl border border-border p-5 space-y-3">
          <h2 className="font-semibold text-primary">Order fulfillment</h2>
          <select className="w-full border rounded-md p-2 text-sm bg-background" value={form.prescription_id} onChange={(e) => setForm({ ...form, prescription_id: e.target.value })}>
            <option value="">Select an active prescription…</option>
            {scripts.map((s) => <option key={s.id} value={s.id}>{s.medication}</option>)}
          </select>
          <Input placeholder="Delivery address" value={form.delivery_address} onChange={(e) => setForm({ ...form, delivery_address: e.target.value })} />
          <Button onClick={order} className="w-full">Request Delivery</Button>
        </div>
      )}
      <div className="space-y-3">
        {rows.map((r) => (
          <div key={r.id} className="bg-card border border-border rounded-xl p-4 flex items-center justify-between">
            <div>
              <div className="font-semibold text-primary">{r.prescriptions?.medication ?? "—"}</div>
              <div className="text-xs text-muted-foreground">{r.delivery_address}</div>
            </div>
            <div className="flex items-center gap-2">
              <Badge>{r.status}</Badge>
              {isPharm && r.status !== "delivered" && (
                <Button size="sm" variant="outline" onClick={() => advance(r.id, r.status === "pending" ? "dispatched" : "delivered")}>
                  Mark {r.status === "pending" ? "Dispatched" : "Delivered"}
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
