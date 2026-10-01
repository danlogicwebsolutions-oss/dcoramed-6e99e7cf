import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tag } from "lucide-react";

type Price = { id: string; code: string; name: string; category: string; amount_kobo: number; is_active: boolean };

/** Fixed price list for registration and consultation. Only hospital admins can change it (enforced in the database). */
export function ServicePriceEditor({ hospitalId }: { hospitalId: string }) {
  const [rows, setRows] = useState<Price[]>([]);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data } = await supabase
      .from("hospital_service_prices")
      .select("id, code, name, category, amount_kobo, is_active")
      .eq("hospital_id", hospitalId)
      .order("sort_order");
    setRows((data ?? []) as Price[]);
    setDraft({});
  }, [hospitalId]);

  useEffect(() => { void load(); }, [load]);

  async function save(p: Price) {
    const naira = Number(draft[p.id]);
    if (!Number.isFinite(naira) || naira < 0) return toast.error("Enter a valid amount");
    setSaving(p.id);
    const { error } = await supabase.from("hospital_service_prices").update({ amount_kobo: Math.round(naira * 100) }).eq("id", p.id);
    setSaving(null);
    if (error) return toast.error(error.message);
    toast.success(`${p.name} price updated`);
    void load();
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base"><Tag className="h-4 w-4 text-primary" /> Registration & consultation fees</CardTitle>
        <p className="text-sm text-muted-foreground">Reception charges these fixed amounts before a patient goes to vitals.</p>
      </CardHeader>
      <CardContent>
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
              </span>
            </li>
          ))}
          {rows.length === 0 ? <li className="p-3 text-sm text-muted-foreground">No prices set up yet.</li> : null}
        </ul>
      </CardContent>
    </Card>
  );
}
