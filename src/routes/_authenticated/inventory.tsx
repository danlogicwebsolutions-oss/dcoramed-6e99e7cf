import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageShell } from "@/components/page-shell";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Package, Search, Plus } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/inventory")({
  head: () => ({ meta: [{ title: "Inventory Management — D-Coramed" }, { name: "robots", content: "noindex" }] }),
  component: Inventory,
});

type Item = { id: string; name: string; sku: string; stock: number; reorder: number };

function Inventory() {
  const [q, setQ] = useState("");
  const [items, setItems] = useState<Item[]>([]);
  const [form, setForm] = useState({ name: "", sku: "", stock: "", reorder: "" });

  const filtered = items.filter((i) => (i.name + i.sku).toLowerCase().includes(q.toLowerCase()));

  function add() {
    if (!form.name || !form.sku) return toast.error("Name and SKU are required");
    setItems((prev) => [...prev, { id: crypto.randomUUID(), name: form.name, sku: form.sku, stock: Number(form.stock || 0), reorder: Number(form.reorder || 0) }]);
    setForm({ name: "", sku: "", stock: "", reorder: "" });
    toast.success("Item added to local inventory");
  }

  return (
    <PageShell
      icon={Package}
      eyebrow="Fulfilment"
      title="Inventory Management"
      description="Track stock levels, batch numbers and reorder thresholds for every medication and lab consumable your facility dispenses."
    >
      <div className="glass-panel rounded-2xl p-5 grid gap-3 md:grid-cols-5">
        <Input placeholder="Medication / consumable" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="md:col-span-2" />
        <Input placeholder="SKU / NAFDAC No." value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} />
        <Input type="number" placeholder="Stock" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
        <div className="flex gap-2">
          <Input type="number" placeholder="Reorder at" value={form.reorder} onChange={(e) => setForm({ ...form, reorder: e.target.value })} />
          <Button onClick={add} className="shrink-0"><Plus className="h-4 w-4" /></Button>
        </div>
      </div>

      <div className="glass-panel rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-border/40 flex items-center gap-2">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search inventory…" className="bg-transparent outline-none text-sm flex-1" />
        </div>
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-muted-foreground">
            {items.length === 0 ? "No items yet — add your first medication above." : "No matches."}
          </div>
        ) : (
          <div className="overflow-x-auto">
          <table className="w-full min-w-[34rem] text-sm">
            <thead className="text-[11px] uppercase tracking-widest text-muted-foreground bg-secondary/40">
              <tr><th className="text-left px-4 py-2">Item</th><th className="text-left px-4 py-2">SKU</th><th className="text-right px-4 py-2">Stock</th><th className="text-right px-4 py-2">Reorder at</th></tr>
            </thead>
            <tbody>
              {filtered.map((i) => (
                <tr key={i.id} className={`border-t border-border/40 ${i.stock <= i.reorder ? "bg-destructive/5" : ""}`}>
                  <td className="px-4 py-3 font-medium text-primary">{i.name}</td>
                  <td className="px-4 py-3 text-muted-foreground">{i.sku}</td>
                  <td className="px-4 py-3 text-right font-semibold">{i.stock}</td>
                  <td className="px-4 py-3 text-right text-muted-foreground">{i.reorder}</td>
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