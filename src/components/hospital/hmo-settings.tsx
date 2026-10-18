import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Trash2 } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { mergeHmoDirectory, validateHmoCopay } from "@/lib/hospital-display";

type Hmo = { id: string; name: string; default_copay_percent: number; is_active: boolean };
type Tariff = { id: string; hmo_id: string; item_name: string; category: string; amount_kobo: number };

/** Admin configuration: consultation validity window, HMO list with co-pay defaults, and HMO tariff tables. */
export function HmoSettings({ hospitalId }: { hospitalId: string }) {
  const [days, setDays] = useState("30");
  const [hmos, setHmos] = useState<Hmo[]>([]);
  const [directory, setDirectory] = useState<string[]>([]);
  const [tariffs, setTariffs] = useState<Tariff[]>([]);
  const [openHmo, setOpenHmo] = useState<string | null>(null);
  const [newTariff, setNewTariff] = useState({ item: "", category: "lab", amount: "" });

  const load = useCallback(async () => {
    const [hospitalResult, listResult, tariffResult, directoryResult] = await Promise.all([
      supabase.from("hospitals").select("consult_validity_days").eq("id", hospitalId).maybeSingle(),
      supabase.from("hospital_hmos").select("id, name, default_copay_percent, is_active").eq("hospital_id", hospitalId).order("name"),
      supabase.from("hospital_hmo_tariffs").select("id, hmo_id, item_name, category, amount_kobo").eq("hospital_id", hospitalId).order("item_name"),
      supabase.from("hmos").select("name, is_active").eq("is_active", true).order("name"),
    ]);
    if ([hospitalResult, listResult, tariffResult, directoryResult].some((r) => r.error)) return toast.error("Could not load HMO settings. Please retry.");
    const h = hospitalResult.data, list = listResult.data, t = tariffResult.data;
    if (h) setDays(String(h.consult_validity_days));
    setHmos((list ?? []) as Hmo[]);
    setTariffs((t ?? []) as Tariff[]);
    setDirectory(mergeHmoDirectory(directoryResult.data ?? [], list ?? []));
  }, [hospitalId]);
  useEffect(() => { void load(); }, [load]);

  async function saveDays() {
    const { error } = await supabase.rpc("set_consult_validity_days", { _hospital_id: hospitalId, _days: Number(days) });
    if (error) return toast.error(error.message);
    toast.success(`Consultations now stay valid for ${days} days`);
  }
  async function saveCopay(name: string, value: string) {
    const copay = Number(value);
    if (!validateHmoCopay(copay)) return toast.error("Choose 0%, 10% or 20%");
    const existing = hmos.find((h) => h.name.toLowerCase() === name.toLowerCase());
    const { error } = existing
      ? await supabase.from("hospital_hmos").update({ default_copay_percent: copay }).eq("hospital_id", hospitalId).eq("id", existing.id)
      : await supabase.from("hospital_hmos").insert({ hospital_id: hospitalId, name, default_copay_percent: copay, is_active: true });
    if (error) return toast.error(error.message);
    toast.success("Hospital HMO co-pay saved");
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
    const { error } = await supabase.from("hospital_hmo_tariffs").delete().eq("hospital_id", hospitalId).eq("id", id);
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
          {directory.length === 0 ? <p className="text-xs text-muted-foreground">No providers loaded.</p> : null}
          <ul className="space-y-2">
            {directory.map((name) => {
              const configured = hmos.find((h) => h.name.toLowerCase() === name.toLowerCase());
              const h = configured ?? { id: name, name, default_copay_percent: 10, is_active: true };
              const rows = tariffs.filter((t) => t.hmo_id === configured?.id);
              return (
                <li key={h.id} className="rounded-md border p-3 text-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium">{h.name}</span>
                    <Label className="ml-auto text-xs">Default co-pay %</Label>
                    <Select value={configured ? String(h.default_copay_percent) : ""} onValueChange={(value) => void saveCopay(name, value)}>
                      <SelectTrigger className="h-8 w-36" aria-label={`${name} co-pay`}><SelectValue placeholder="Select co-pay" /></SelectTrigger>
                      <SelectContent>{[0, 10, 20].map((value) => <SelectItem key={value} value={String(value)}>{value}%</SelectItem>)}</SelectContent>
                    </Select>
                    <Button size="sm" variant="outline" disabled={!configured} onClick={() => setOpenHmo(openHmo === h.id ? null : h.id)}>Tariffs ({rows.length})</Button>
                  </div>
                  {configured && openHmo === h.id ? (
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
