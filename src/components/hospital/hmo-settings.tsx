import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Trash2 } from "lucide-react";

type Hmo = { id: string; name: string; default_copay_percent: number; is_active: boolean };
type Tariff = { id: string; hmo_id: string; item_name: string; category: string; amount_kobo: number };

/** Admin configuration: consultation validity window, HMO list with co-pay defaults, and HMO tariff tables. */
export function HmoSettings({ hospitalId }: { hospitalId: string }) {
  const [days, setDays] = useState("30");
  const [hmos, setHmos] = useState<Hmo[]>([]);
  const [tariffs, setTariffs] = useState<Tariff[]>([]);
  const [openHmo, setOpenHmo] = useState<string | null>(null);
  const [newHmo, setNewHmo] = useState({ name: "", copay: "10" });
  const [newTariff, setNewTariff] = useState({ item: "", category: "lab", amount: "" });

  const load = useCallback(async () => {
    const [{ data: h }, { data: list }, { data: t }] = await Promise.all([
      supabase.from("hospitals").select("consult_validity_days").eq("id", hospitalId).maybeSingle(),
      supabase.from("hospital_hmos").select("id, name, default_copay_percent, is_active").eq("hospital_id", hospitalId).order("name"),
      supabase.from("hospital_hmo_tariffs").select("id, hmo_id, item_name, category, amount_kobo").eq("hospital_id", hospitalId).order("item_name"),
    ]);
    if (h) setDays(String(h.consult_validity_days));
    setHmos((list ?? []) as Hmo[]);
    setTariffs((t ?? []) as Tariff[]);
  }, [hospitalId]);
  useEffect(() => { void load(); }, [load]);

  async function saveDays() {
    const { error } = await supabase.rpc("set_consult_validity_days", { _hospital_id: hospitalId, _days: Number(days) });
    if (error) return toast.error(error.message);
    toast.success(`Consultations now stay valid for ${days} days`);
  }
  async function addHmo() {
    if (!newHmo.name.trim()) return;
    const { error } = await supabase.from("hospital_hmos").insert({ hospital_id: hospitalId, name: newHmo.name.trim(), default_copay_percent: Number(newHmo.copay) || 0 });
    if (error) return toast.error(error.message);
    setNewHmo({ name: "", copay: "10" }); void load();
  }
  async function updateHmo(h: Hmo, patch: Partial<Hmo>) {
    const { error } = await supabase.from("hospital_hmos").update(patch).eq("id", h.id);
    if (error) return toast.error(error.message);
    void load();
  }
  async function removeHmo(id: string) {
    if (!confirm("Remove this HMO and its tariff list?")) return;
    const { error } = await supabase.from("hospital_hmos").delete().eq("id", id);
    if (error) return toast.error(error.message);
    void load();
  }
  async function addTariff(hmoId: string) {
    const amt = Math.round(Number(newTariff.amount) * 100);
    if (!newTariff.item.trim() || !Number.isFinite(amt)) return toast.error("Enter an item and price");
    const { error } = await supabase.from("hospital_hmo_tariffs").upsert(
      { hospital_id: hospitalId, hmo_id: hmoId, item_name: newTariff.item.trim(), category: newTariff.category, amount_kobo: amt },
      { onConflict: "hmo_id,item_name" },
    );
    if (error) return toast.error(error.message);
    setNewTariff({ item: "", category: newTariff.category, amount: "" }); void load();
  }
  async function removeTariff(id: string) {
    const { error } = await supabase.from("hospital_hmo_tariffs").delete().eq("id", id);
    if (error) return toast.error(error.message);
    void load();
  }

  return (
    <Card>
      <CardHeader><CardTitle className="text-base">Consultation validity, HMOs & tariffs</CardTitle></CardHeader>
      <CardContent className="space-y-6">
        <div className="flex flex-wrap items-end gap-2">
          <div className="space-y-1">
            <Label htmlFor="validity">A paid consultation stays valid for (days)</Label>
            <Input id="validity" className="w-32" inputMode="numeric" value={days} onChange={(e) => setDays(e.target.value)} />
          </div>
          <Button size="sm" onClick={() => void saveDays()}>Save</Button>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium">HMO / NHIS providers</p>
          <div className="flex flex-wrap items-end gap-2">
            <Input className="w-56" placeholder="HMO name, e.g. Hygeia HMO" value={newHmo.name} onChange={(e) => setNewHmo({ ...newHmo, name: e.target.value })} />
            <Input className="w-28" inputMode="decimal" placeholder="Co-pay %" value={newHmo.copay} onChange={(e) => setNewHmo({ ...newHmo, copay: e.target.value })} />
            <Button size="sm" variant="secondary" onClick={() => void addHmo()}>Add HMO</Button>
          </div>
          {hmos.length === 0 ? <p className="text-xs text-muted-foreground">No HMOs yet. Reception will see a suggested list until you add yours.</p> : null}
          <ul className="space-y-2">
            {hmos.map((h) => {
              const rows = tariffs.filter((t) => t.hmo_id === h.id);
              return (
                <li key={h.id} className="rounded-md border p-3 text-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium">{h.name}</span>
                    <Label className="ml-auto text-xs">Default co-pay %</Label>
                    <Input className="h-8 w-20" defaultValue={h.default_copay_percent}
                      onBlur={(e) => Number(e.target.value) !== h.default_copay_percent && void updateHmo(h, { default_copay_percent: Number(e.target.value) || 0 })} />
                    <label className="flex items-center gap-1 text-xs">
                      <input type="checkbox" checked={h.is_active} onChange={(e) => void updateHmo(h, { is_active: e.target.checked })} /> Active
                    </label>
                    <Button size="sm" variant="outline" onClick={() => setOpenHmo(openHmo === h.id ? null : h.id)}>Tariffs ({rows.length})</Button>
                    <Button size="icon" variant="ghost" aria-label={`Remove ${h.name}`} onClick={() => void removeHmo(h.id)}><Trash2 className="h-4 w-4" /></Button>
                  </div>
                  {openHmo === h.id ? (
                    <div className="mt-3 space-y-2">
                      <div className="flex flex-wrap gap-2">
                        <Input className="h-8 w-56" placeholder="Item, e.g. Full blood count" value={newTariff.item} onChange={(e) => setNewTariff({ ...newTariff, item: e.target.value })} />
                        <select aria-label="Category" className="h-8 rounded-md border bg-background px-2" value={newTariff.category} onChange={(e) => setNewTariff({ ...newTariff, category: e.target.value })}>
                          <option value="lab">Lab</option><option value="radiology">Radiology / scan</option><option value="drug">Drug</option><option value="consultation">Consultation</option><option value="procedure">Procedure</option>
                        </select>
                        <Input className="h-8 w-28" inputMode="decimal" placeholder="Tariff ₦" value={newTariff.amount} onChange={(e) => setNewTariff({ ...newTariff, amount: e.target.value })} />
                        <Button size="sm" onClick={() => void addTariff(h.id)}>Save tariff</Button>
                      </div>
                      <ul className="divide-y text-xs">
                        {rows.map((t) => (
                          <li key={t.id} className="flex items-center justify-between py-1">
                            <span>{t.item_name} <span className="text-muted-foreground">· {t.category}</span></span>
                            <span className="flex items-center gap-2">₦{(t.amount_kobo / 100).toLocaleString()}
                              <Button size="icon" variant="ghost" className="h-6 w-6" aria-label="Remove tariff" onClick={() => void removeTariff(t.id)}><Trash2 className="h-3 w-3" /></Button>
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </div>
        <p className="text-xs text-muted-foreground">Specialist, antenatal and registration fees are in the fee list above. Diagnoses, lab tests, scans and drug prices are in the medical catalog and drug store.</p>
      </CardContent>
    </Card>
  );
}
