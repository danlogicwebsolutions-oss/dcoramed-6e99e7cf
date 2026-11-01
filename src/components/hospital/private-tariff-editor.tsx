import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { FileSpreadsheet, Plus, Trash2, Upload } from "lucide-react";
import { parseTariffCsv, tariffCode } from "@/lib/private-tariff";

type Row = { id: string; name: string; category: string; amount_kobo: number };
const naira = (k: number) => `₦${(k / 100).toLocaleString("en-NG")}`;
const FIXED = ["consultation", "specialist", "registration", "extra"];

/** Private-patient tariff: CSV upload (adds/updates, never wipes) plus single-service add. */
export function PrivateTariffEditor({ hospitalId }: { hospitalId: string }) {
  const [rows, setRows] = useState<Row[]>([]);
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [q, setQ] = useState("");

  const load = useCallback(async () => {
    const { data, error } = await supabase.from("hospital_service_prices")
      .select("id, name, category, amount_kobo").eq("hospital_id", hospitalId).order("name");
    if (error) return toast.error("Could not load tariff");
    setRows(((data ?? []) as Row[]).filter((r) => !FIXED.includes(r.category)));
  }, [hospitalId]);
  useEffect(() => { void load(); }, [load]);

  async function upsert(list: { name: string; amount_kobo: number; category: string }[]) {
    const payload = list.map((r) => ({ hospital_id: hospitalId, code: tariffCode(r.name), name: r.name, category: r.category, amount_kobo: r.amount_kobo, is_active: true }));
    for (let i = 0; i < payload.length; i += 500) {
      const { error } = await supabase.from("hospital_service_prices").upsert(payload.slice(i, i + 500), { onConflict: "hospital_id,code" });
      if (error) throw error;
    }
  }

  async function onFile(file: File) {
    const { rows: parsed, skipped } = parseTariffCsv(await file.text());
    if (!parsed.length) return toast.error("No valid rows. Use columns: service name, price");
    setBusy(true);
    try { await upsert(parsed); toast.success(`${parsed.length} services saved${skipped ? `, ${skipped} skipped` : ""}`); void load(); }
    catch (e: any) { toast.error(e.message); }
    finally { setBusy(false); }
  }

  async function addOne() {
    const n = Number(price);
    if (!name.trim() || !Number.isFinite(n) || n < 0) return toast.error("Enter service name and price");
    setBusy(true);
    try { await upsert([{ name: name.trim(), amount_kobo: Math.round(n * 100), category: "tariff" }]); toast.success(`${name.trim()} added`); setName(""); setPrice(""); void load(); }
    catch (e: any) { toast.error(e.message); }
    finally { setBusy(false); }
  }

  async function remove(r: Row) {
    if (!confirm(`Remove ${r.name}?`)) return;
    const { error } = await supabase.from("hospital_service_prices").delete().eq("id", r.id).eq("hospital_id", hospitalId);
    if (error) return toast.error(error.message);
    void load();
  }

  const shown = rows.filter((r) => r.name.toLowerCase().includes(q.toLowerCase()));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base"><FileSpreadsheet className="h-4 w-4 text-primary" /> Private patient tariff ({rows.length})</CardTitle>
        <p className="text-sm text-muted-foreground">Upload a CSV with two columns: service name, price (₦). Uploading again updates prices and adds new services without removing the existing list. Private patients' lab and scan bills use these prices automatically.</p>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex flex-wrap items-end gap-2 rounded-lg border p-3">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground">
            <Upload className="h-4 w-4" /> {busy ? "Saving…" : "Upload CSV"}
            <input type="file" accept=".csv,text/csv" className="hidden" disabled={busy} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void onFile(f); }} />
          </label>
          <span className="mx-2 text-xs text-muted-foreground">or add one service:</span>
          <Input className="w-56" placeholder="Service name, e.g. Lipid profile" value={name} onChange={(e) => setName(e.target.value)} />
          <Input className="w-28" inputMode="decimal" placeholder="Price ₦" value={price} onChange={(e) => setPrice(e.target.value)} />
          <Button size="sm" disabled={busy} onClick={() => void addOne()}><Plus className="h-4 w-4" /> Add</Button>
        </div>
        <Input placeholder="Search tariff…" value={q} onChange={(e) => setQ(e.target.value)} />
        <ul className="max-h-[480px] divide-y overflow-y-auto rounded-lg border">
          {shown.map((r) => (
            <li key={r.id} className="flex items-center justify-between gap-2 p-3 text-sm">
              <span className="font-medium">{r.name}</span>
              <span className="flex items-center gap-2"><strong>{naira(r.amount_kobo)}</strong>
                <Button size="sm" variant="ghost" aria-label={`Remove ${r.name}`} onClick={() => void remove(r)}><Trash2 className="h-4 w-4" /></Button></span>
            </li>
          ))}
          {!shown.length && <li className="p-3 text-sm text-muted-foreground">No tariff services yet.</li>}
        </ul>
      </CardContent>
    </Card>
  );
}
