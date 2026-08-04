import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "sonner";
import { Pill, Truck, XCircle, CheckCircle2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/pharmacy")({
  head: () => ({
    meta: [
      { title: "Pharmacy Orders — D-Coramed" },
      { name: "description", content: "Route valid e-prescriptions to a pharmacy, accept or reject fulfilment, and track dispatch and delivery." },
      { property: "og:title", content: "Pharmacy Orders — D-Coramed" },
      { property: "og:description", content: "E-prescription routing, pharmacy acceptance and delivery tracking." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Pharmacy,
});

const STATUS_TONE: Record<string, string> = {
  pending: "outline", accepted: "default", dispatched: "default", delivered: "default", rejected: "destructive",
};

function isExpired(p: any) {
  return p?.valid_until ? new Date(p.valid_until).getTime() < Date.now() : false;
}

function Pharmacy() {
  const { user, hasRole } = useAuth();
  const isPharm = hasRole("pharmacy_admin") || hasRole("hospital_admin");
  const [rows, setRows] = useState<any[]>([]);
  const [scripts, setScripts] = useState<any[]>([]);
  const [form, setForm] = useState({ prescription_id: "", delivery_address: "" });
  const [reject, setReject] = useState<Record<string, string>>({});

  async function load() {
    const { data } = await supabase
      .from("pharmacy_orders")
      .select("*, prescriptions(medication, dosage, frequency, duration, valid_until, status, is_controlled)")
      .order("created_at", { ascending: false });
    setRows(data ?? []);
    if (!isPharm && user) {
      const { data: s } = await supabase
        .from("prescriptions")
        .select("id, medication, valid_until, status")
        .eq("patient_user_id", user.id)
        .eq("status", "active");
      setScripts((s ?? []).filter((p) => !isExpired(p)));
    }
  }
  useEffect(() => { load(); }, [user?.id, isPharm]);

  async function order() {
    if (!user || !form.prescription_id || !form.delivery_address) return;
    const script = scripts.find((s) => s.id === form.prescription_id);
    if (!script || isExpired(script)) {
      toast.error("That prescription has expired. Ask your doctor to reissue it.");
      return;
    }
    const { error } = await supabase.from("pharmacy_orders").insert({
      prescription_id: form.prescription_id,
      patient_user_id: user.id,
      delivery_address: form.delivery_address,
    });
    if (error) toast.error(error.message);
    else { toast.success("Sent to pharmacy for review"); setForm({ prescription_id: "", delivery_address: "" }); load(); }
  }

  async function accept(row: any) {
    if (isExpired(row.prescriptions)) { toast.error("Prescription has expired — reject this order."); return; }
    const { error } = await supabase.from("pharmacy_orders")
      .update({ status: "accepted", accepted_at: new Date().toISOString(), pharmacy_user_id: user?.id ?? null })
      .eq("id", row.id);
    if (error) toast.error(error.message); else { toast.success("Order accepted"); load(); }
  }

  async function rejectOrder(row: any) {
    const reason = (reject[row.id] ?? "").trim();
    if (!reason) { toast.error("Add a reason so the patient knows what to do next."); return; }
    const { error } = await supabase.from("pharmacy_orders")
      .update({ status: "rejected", rejection_reason: reason, pharmacy_user_id: user?.id ?? null })
      .eq("id", row.id);
    if (error) toast.error(error.message); else { toast.success("Order rejected"); load(); }
  }

  async function advance(row: any) {
    const next = row.status === "accepted" ? "dispatched" : "delivered";
    const stamp = next === "dispatched" ? { dispatched_at: new Date().toISOString() } : { delivered_at: new Date().toISOString() };
    const { error } = await supabase.from("pharmacy_orders").update({ status: next, ...stamp }).eq("id", row.id);
    if (error) { toast.error(error.message); return; }
    if (next === "delivered" && row.prescription_id) {
      await supabase.from("prescriptions").update({ dispensed_at: new Date().toISOString(), status: "dispensed" }).eq("id", row.prescription_id);
    }
    toast.success(`Marked ${next}`);
    load();
  }

  return (
    <div className="premium-backdrop min-h-screen">
      <div className="p-6 max-w-4xl mx-auto space-y-6">
        <div className="glass-panel rounded-2xl p-6 flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-primary to-accent text-primary-foreground grid place-items-center shadow-clinical">
            <Pill className="h-6 w-6" />
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-[0.25em] text-accent font-semibold">Fulfilment</div>
            <h1 className="text-2xl md:text-3xl font-bold gradient-text">Pharmacy Orders</h1>
          </div>
        </div>

        {!isPharm && (
          <div className="glass-panel rounded-2xl p-5 space-y-3">
            <h2 className="font-semibold text-primary">Send a prescription to a pharmacy</h2>
            <select
              className="w-full border rounded-md p-2 text-sm bg-background"
              aria-label="Select an active prescription"
              value={form.prescription_id}
              onChange={(e) => setForm({ ...form, prescription_id: e.target.value })}
            >
              <option value="">Select a valid prescription…</option>
              {scripts.map((s) => <option key={s.id} value={s.id}>{s.medication}</option>)}
            </select>
            {scripts.length === 0 && <p className="text-xs text-muted-foreground">No valid prescriptions. Expired scripts must be reissued by your doctor.</p>}
            <Input placeholder="Delivery address" value={form.delivery_address} onChange={(e) => setForm({ ...form, delivery_address: e.target.value })} />
            <Button onClick={order} className="w-full" disabled={!form.prescription_id || !form.delivery_address}>Request Delivery</Button>
          </div>
        )}

        <div className="space-y-3">
          {rows.length === 0 && <div className="glass-panel rounded-2xl p-8 text-center text-sm text-muted-foreground">No pharmacy orders yet.</div>}
          {rows.map((r) => (
            <div key={r.id} className="glass-panel rounded-2xl p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-semibold text-primary">{r.prescriptions?.medication ?? "—"}</div>
                  <div className="text-xs text-muted-foreground">
                    {r.prescriptions?.dosage} · {r.prescriptions?.frequency} · {r.prescriptions?.duration}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">{r.delivery_address}</div>
                  {r.rejection_reason && <div className="text-xs text-destructive mt-1">Rejected: {r.rejection_reason}</div>}
                </div>
                <div className="flex items-center gap-2">
                  {isExpired(r.prescriptions) && <Badge variant="destructive">Expired script</Badge>}
                  <Badge variant={(STATUS_TONE[r.status] ?? "outline") as any}>{r.status}</Badge>
                </div>
              </div>

              {isPharm && r.status === "pending" && (
                <div className="flex flex-wrap gap-2 items-center">
                  <Button size="sm" onClick={() => accept(r)}><CheckCircle2 className="h-4 w-4" /> Accept</Button>
                  <Input
                    className="max-w-xs h-9"
                    placeholder="Rejection reason"
                    aria-label="Rejection reason"
                    value={reject[r.id] ?? ""}
                    onChange={(e) => setReject({ ...reject, [r.id]: e.target.value })}
                  />
                  <Button size="sm" variant="destructive" onClick={() => rejectOrder(r)}><XCircle className="h-4 w-4" /> Reject</Button>
                </div>
              )}

              {isPharm && (r.status === "accepted" || r.status === "dispatched") && (
                <Button size="sm" variant="outline" onClick={() => advance(r)}>
                  <Truck className="h-4 w-4" /> Mark {r.status === "accepted" ? "Dispatched" : "Delivered"}
                </Button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
