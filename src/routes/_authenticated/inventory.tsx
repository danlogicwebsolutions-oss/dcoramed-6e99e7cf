import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { PageShell } from "@/components/page-shell";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Package, Search, Plus, AlertTriangle, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/_authenticated/inventory")({
  head: () => ({ meta: [{ title: "Inventory Management — D-Coramed" }, { name: "robots", content: "noindex" }] }),
  component: Inventory,
});

type Item = {
  id: string; name: string; sku: string | null; batch_number: string | null;
  expiry_date: string | null; stock: number; reorder_level: number;
};

function Inventory() {
  const { user } = useAuth();
  const [q, setQ] = useState("");
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: "", sku: "", stock: "", reorder: "", batch: "", expiry: "" });

  const load = useCallback(async () => {
    const { data } = await supabase
      .from("inventory_items")
      .select("id, name, sku, batch_number, expiry_date, stock, reorder_level")
      .order("name");
    setItems((data as Item[]) ?? []);
    setLoading(false);
  }, []);
  useEffect(() => { void load(); }, [load]);

  const filtered = items.filter((i) => (i.name + (i.sku ?? "")).toLowerCase().includes(q.toLowerCase()));
  const lowStock = items.filter((i) => i.stock <= i.reorder_level);
  const expiringSoon = items.filter(
    (i) => i.expiry_date && new Date(i.expiry_date).getTime() - Date.now() < 90 * 86400000,
  );

  async function add() {
    if (!user) return;
    if (!form.name.trim()) return toast.error("Item name is required");
    const { error } = await supabase.from("inventory_items").insert({
      owner_user_id: user.id,
      name: form.name.trim(),
      sku: form.sku.trim() || null,
      batch_number: form.batch.trim() || null,
      expiry_date: form.expiry || null,
      stock: Number(form.stock || 0),
      reorder_level: Number(form.reorder || 0),
    });
    if (error) return toast.error(error.message);
    setForm({ name: "", sku: "", stock: "", reorder: "", batch: "", expiry: "" });
    toast.success("Item saved to inventory");
    void load();
  }

  async function adjust(item: Item, delta: number) {
    const next = Math.max(0, item.stock + delta);
    const { error } = await supabase.from("inventory_items").update({ stock: next }).eq("id", item.id);
    if (error) return toast.error(error.message);
    setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, stock: next } : i)));
    if (next <= item.reorder_level) toast.warning(`${item.name} is at or below its reorder level.`);
  }

  async function remove(id: string) {
    const { error } = await supabase.from("inventory_items").delete().eq("id", id);
    if (error) return toast.error(error.message);
    setItems((prev) => prev.filter((i) => i.id !== id));
  }

  return (
    <PageShell
      icon={Package}
      eyebrow="Fulfilment"
      title="Inventory Management"
      description="Track stock levels, batch numbers and reorder thresholds for every medication and lab consumable your facility dispenses."
    >
      {(lowStock.length > 0 || expiringSoon.length > 0) && (
        <div className="glass-panel rounded-2xl p-5 border border-destructive/40 flex gap-3">
          <AlertTriangle className="h-5 w-5 text-destructive shrink-0" />
          <div className="text-sm">
            {lowStock.length > 0 && (
              <div><span className="font-semibold text-primary">{lowStock.length} item(s) at or below reorder level:</span>{" "}
                {lowStock.slice(0, 5).map((i) => i.name).join(", ")}
              </div>
            )}
            {expiringSoon.length > 0 && (
              <div className="mt-1"><span className="font-semibold text-primary">{expiringSoon.length} item(s) expiring within 90 days:</span>{" "}
                {expiringSoon.slice(0, 5).map((i) => i.name).join(", ")}
              </div>
            )}
          </div>
        </div>
      )}

      <div className="glass-panel rounded-2xl p-5 grid gap-3 md:grid-cols-6">
        <Input placeholder="Medication / consumable" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="md:col-span-2" />
        <Input placeholder="SKU / NAFDAC No." value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} />
        <Input placeholder="Batch No." value={form.batch} onChange={(e) => setForm({ ...form, batch: e.target.value })} />
        <Input type="date" value={form.expiry} onChange={(e) => setForm({ ...form, expiry: e.target.value })} />
        <div className="grid grid-cols-2 gap-2 md:col-span-1">
          <Input type="number" placeholder="Stock" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
          <Input type="number" placeholder="Reorder at" value={form.reorder} onChange={(e) => setForm({ ...form, reorder: e.target.value })} />
        </div>
        <Button onClick={add} className="md:col-span-6 sm:w-fit"><Plus className="h-4 w-4" /> Add item</Button>
      </div>

      <div className="glass-panel rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-border/40 flex items-center gap-2">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search inventory…" className="bg-transparent outline-none text-sm flex-1" />
        </div>
        {loading ? (
          <div className="p-10 text-center text-sm text-muted-foreground">Loading…</div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-muted-foreground">
            {items.length === 0 ? "No items yet — add your first medication above." : "No matches."}
          </div>
        ) : (
          <div className="overflow-x-auto">
          <table className="w-full min-w-[34rem] text-sm">
            <thead className="text-[11px] uppercase tracking-widest text-muted-foreground bg-secondary/40">
              <tr>
                <th className="text-left px-4 py-2">Item</th>
                <th className="text-left px-4 py-2">SKU / Batch</th>
                <th className="text-left px-4 py-2">Expiry</th>
                <th className="text-right px-4 py-2">Stock</th>
                <th className="text-right px-4 py-2">Reorder at</th>
                <th className="px-4 py-2" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((i) => (
                <tr key={i.id} className={`border-t border-border/40 ${i.stock <= i.reorder_level ? "bg-destructive/5" : ""}`}>
                  <td className="px-4 py-3 font-medium text-primary">{i.name}</td>
                  <td className="px-4 py-3 text-muted-foreground">{[i.sku, i.batch_number].filter(Boolean).join(" · ") || "—"}</td>
                  <td className="px-4 py-3 text-muted-foreground">{i.expiry_date ? new Date(i.expiry_date).toLocaleDateString() : "—"}</td>
                  <td className="px-4 py-3 text-right font-semibold">
                    <div className="inline-flex items-center gap-1">
                      <Button size="sm" variant="outline" className="h-6 w-6 p-0" onClick={() => adjust(i, -1)}>−</Button>
                      {i.stock}
                      <Button size="sm" variant="outline" className="h-6 w-6 p-0" onClick={() => adjust(i, 1)}>+</Button>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right text-muted-foreground">{i.reorder_level}</td>
                  <td className="px-4 py-3 text-right">
                    <Button size="sm" variant="ghost" onClick={() => remove(i.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        )}
      </div>
    </PageShell>
  );
}