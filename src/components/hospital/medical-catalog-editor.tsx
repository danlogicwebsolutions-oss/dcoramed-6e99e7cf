import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Trash2 } from "lucide-react";

const CATS = ["DIAGNOSIS", "PROCEDURE", "IMAGING", "LAB", "DRUG"] as const;
type Cat = (typeof CATS)[number];
type Master = { id: string; code: string; name: string; category: string };
type Item = {
  id: string; master_item_id: string | null; custom_code: string | null; custom_name: string | null;
  category: string; price: number; is_active: boolean;
  master_medical_items: { code: string; name: string } | null;
};

/** Hospital-specific price list built from the master medical catalog (ICD-10 etc.) plus custom local items. Admin-only writes enforced in the database. */
export function MedicalCatalogEditor({ hospitalId }: { hospitalId: string }) {
  const [cat, setCat] = useState<Cat>("DIAGNOSIS");
  const [q, setQ] = useState("");
  const [results, setResults] = useState<Master[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [custom, setCustom] = useState({ code: "", name: "", price: "" });

  const load = useCallback(async () => {
    const { data } = await supabase
      .from("hospital_catalog_items")
      .select("id, master_item_id, custom_code, custom_name, category, price, is_active, master_medical_items(code, name)")
      .eq("hospital_id", hospitalId).eq("category", cat).order("created_at", { ascending: false }).limit(200);
    setItems((data ?? []) as unknown as Item[]);
  }, [hospitalId, cat]);
  useEffect(() => { void load(); }, [load]);

  useEffect(() => {
    if (q.trim().length < 3) { setResults([]); return; }
    const t = setTimeout(async () => {
      const s = q.trim().replace(/[%,()]/g, "");
      const { data } = await supabase.from("master_medical_items").select("id, code, name, category")
        .eq("category", cat).or(`name.ilike.%${s}%,code.ilike.${s}%`).limit(12);
      setResults((data ?? []) as Master[]);
    }, 300);
    return () => clearTimeout(t);
  }, [q, cat]);

  async function addMaster(m: Master) {
    const { error } = await supabase.from("hospital_catalog_items")
      .insert({ hospital_id: hospitalId, master_item_id: m.id, category: cat, price: 0 });
    if (error) return toast.error(error.code === "23505" ? "Already in your price list" : error.message);
    toast.success(`${m.code} added — set its price below`); setQ(""); void load();
  }
  async function addCustom() {
    const price = Number(custom.price || 0);
    if (!custom.name.trim() || !Number.isFinite(price) || price < 0) return toast.error("Enter a name and valid price");
    const { error } = await supabase.from("hospital_catalog_items").insert({
      hospital_id: hospitalId, custom_code: custom.code.trim() || null, custom_name: custom.name.trim(), category: cat, price,
    });
    if (error) return toast.error(error.message);
    setCustom({ code: "", name: "", price: "" }); toast.success("Custom item added"); void load();
  }
  async function update(it: Item, patch: Partial<Pick<Item, "price" | "is_active">>) {
    const { error } = await supabase.from("hospital_catalog_items").update(patch).eq("id", it.id);
    if (error) return toast.error(error.message);
    void load();
  }
  async function remove(it: Item) {
    const { error } = await supabase.from("hospital_catalog_items").delete().eq("id", it.id);
    if (error) return toast.error(error.message);
    void load();
  }

  return (
    <Card>
      <CardHeader><CardTitle className="flex items-center gap-2"><BookOpen className="h-5 w-5 text-primary" />Medical catalog & prices</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {CATS.map((c) => (
            <Button key={c} size="sm" variant={c === cat ? "default" : "outline"} onClick={() => { setCat(c); setQ(""); }}>
              {c.charAt(0) + c.slice(1).toLowerCase()}
            </Button>
          ))}
        </div>
        <div className="relative">
          <Input placeholder="Search the master list (3+ letters, name or code)" value={q} onChange={(e) => setQ(e.target.value)} />
          {results.length > 0 && (
            <div className="absolute z-20 mt-1 w-full rounded-md border bg-popover shadow-md max-h-72 overflow-auto">
              {results.map((r) => (
                <button key={r.id} type="button" onClick={() => addMaster(r)} className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-muted">
                  <Badge className="font-bold">{r.code}</Badge><span>{r.name}</span>
                </button>
              ))}
            </div>
          )}
          {q.trim().length >= 3 && results.length === 0 && <p className="mt-1 text-xs text-muted-foreground">No master match — add it as a custom item below.</p>}
        </div>
        <div className="grid gap-2 sm:grid-cols-[120px_1fr_140px_auto]">
          <Input placeholder="Code" value={custom.code} onChange={(e) => setCustom({ ...custom, code: e.target.value })} />
          <Input placeholder="Custom item name" value={custom.name} onChange={(e) => setCustom({ ...custom, name: e.target.value })} />
          <Input type="number" min={0} placeholder="Price ₦" value={custom.price} onChange={(e) => setCustom({ ...custom, price: e.target.value })} />
          <Button onClick={addCustom}>Add custom</Button>
        </div>
        <div className="divide-y rounded-md border">
          {items.length === 0 && <p className="p-3 text-sm text-muted-foreground">No priced items in this category yet.</p>}
          {items.map((it) => {
            const code = it.master_medical_items?.code ?? it.custom_code ?? "—";
            const name = it.master_medical_items?.name ?? it.custom_name ?? "";
            return (
              <div key={it.id} className="flex flex-wrap items-center gap-2 p-2 text-sm">
                <Badge variant="secondary" className="font-bold">{code}</Badge>
                <span className={`flex-1 min-w-[160px] ${it.is_active ? "" : "line-through text-muted-foreground"}`}>{name}{!it.master_item_id && <span className="ml-1 text-xs text-muted-foreground">(custom)</span>}</span>
                <Input className="w-28" type="number" min={0} defaultValue={it.price} onChange={(e) => setDraft({ ...draft, [it.id]: e.target.value })} />
                <Button size="sm" variant="outline" disabled={draft[it.id] === undefined} onClick={() => {
                  const p = Number(draft[it.id]); if (!Number.isFinite(p) || p < 0) return toast.error("Invalid price");
                  void update(it, { price: p }).then(() => toast.success("Price saved"));
                }}>Save</Button>
                <Button size="sm" variant="ghost" onClick={() => update(it, { is_active: !it.is_active })}>{it.is_active ? "Disable" : "Enable"}</Button>
                <Button size="icon" variant="ghost" aria-label="Remove" onClick={() => remove(it)}><Trash2 className="h-4 w-4" /></Button>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
