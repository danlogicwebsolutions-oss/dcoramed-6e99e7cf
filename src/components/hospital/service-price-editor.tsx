import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Plus, Tag, Trash2 } from "lucide-react";

type Price = { id: string; code: string; name: string; category: string; amount_kobo: number; is_active: boolean };

/** Fixed price list for registration and consultation. Only hospital admins can change it (enforced in the database). */
export function ServicePriceEditor({ hospitalId }: { hospitalId: string }) {
  const [rows, setRows] = useState<Price[]>([]);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState<string | null>(null);
  const [newCat, setNewCat] = useState("consultation");
  const [newName, setNewName] = useState("");
  const [newPrice, setNewPrice] = useState("");

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from("hospital_service_prices")
      .select("id, code, name, category, amount_kobo, is_active")
      .eq("hospital_id", hospitalId)
      .order("sort_order");
    if (error) { toast.error("Could not load hospital service prices"); return; }
    setRows((data ?? []) as Price[]);
    setDraft({});
  }, [hospitalId]);

  useEffect(() => { void load(); }, [load]);

  async function save(p: Price) {
    const naira = Number(draft[p.id]);
    if (!Number.isFinite(naira) || naira < 0) return toast.error("Enter a valid amount");
    setSaving(p.id);
    const { error } = await supabase.from("hospital_service_prices").update({ amount_kobo: Math.round(naira * 100) }).eq("id", p.id).eq("hospital_id", hospitalId);
    setSaving(null);
    if (error) return toast.error(error.message);
    toast.success(`${p.name} price updated`);
    void load();
  }

  async function add() {
    const naira = Number(newPrice);
    if (!newName.trim()) return toast.error("Enter a name");
    if (!Number.isFinite(naira) || naira < 0) return toast.error("Enter a valid amount");
    setSaving("new");
    const code = `${newCat}_${newName.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_")}_${Date.now().toString(36)}`;
    const { error } = await supabase.from("hospital_service_prices").insert({
      hospital_id: hospitalId, code, name: newName.trim(), category: newCat,
      amount_kobo: Math.round(naira * 100), sort_order: 100 + rows.length,
    });
    setSaving(null);
    if (error) return toast.error(error.message);
    toast.success(`${newName.trim()} added`);
    setNewName(""); setNewPrice("");
    void load();
  }

  async function remove(p: Price) {
    if (!confirm(`Remove ${p.name}?`)) return;
    const { error } = await supabase.from("hospital_service_prices").delete().eq("id", p.id).eq("hospital_id", hospitalId);
    if (error) return toast.error(error.message);
    void load();
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base"><Tag className="h-4 w-4 text-primary" /> Registration & consultation fees</CardTitle>
        <p className="text-sm text-muted-foreground">Reception charges these fixed amounts before a patient goes to vitals.</p>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex flex-wrap items-end gap-2 rounded-lg border p-3">
          <select aria-label="Type" className="h-9 rounded-md border bg-background px-2 text-sm" value={newCat} onChange={(e) => setNewCat(e.target.value)}>
            <option value="consultation">Consultation</option>
            <option value="specialist">Specialist consultation</option>
            <option value="registration">Registration</option>
            <option value="extra">Extra registration</option>
          </select>
          <Input className="w-56" placeholder="Name, e.g. Dental consultation" value={newName} onChange={(e) => setNewName(e.target.value)} />
          <Input className="w-28" inputMode="decimal" placeholder="Price ₦" value={newPrice} onChange={(e) => setNewPrice(e.target.value)} />
          <Button size="sm" disabled={saving === "new"} onClick={() => void add()}><Plus className="h-4 w-4" /> Add</Button>
        </div>
        <ul className="divide-y rounded-lg border">
          {rows.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 p-3 text-sm">
              <span>
                <span className="font-medium">{p.name}</span>
                <span className="block text-xs capitalize text-muted-foreground">{p.category}</span>
              </span>
              <span className="flex items-center gap-2">
                <span className="text-muted-foreground">₦</span>
                <Input
                  className="w-32"
                  inputMode="decimal"
                  aria-label={`${p.name} price in naira`}
                  value={draft[p.id] ?? String(p.amount_kobo / 100)}
                  onChange={(e) => setDraft({ ...draft, [p.id]: e.target.value })}
                />
                <Button size="sm" variant="outline" disabled={draft[p.id] === undefined || saving === p.id} onClick={() => void save(p)}>Save</Button>
                <Button size="sm" variant="ghost" aria-label={`Remove ${p.name}`} onClick={() => void remove(p)}><Trash2 className="h-4 w-4" /></Button>
              </span>
            </li>
          ))}
          {rows.length === 0 ? <li className="p-3 text-sm text-muted-foreground">No prices set up yet.</li> : null}
        </ul>
      </CardContent>
    </Card>
  );
}
