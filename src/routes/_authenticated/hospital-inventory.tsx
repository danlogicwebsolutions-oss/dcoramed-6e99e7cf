import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useHospital } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { Boxes, Plus, ArrowDownToLine, ArrowUpFromLine, AlertTriangle, Lock } from "lucide-react";
import { CodeLookupField } from "@/components/clinical-coding-selector";

export const Route = createFileRoute("/_authenticated/hospital-inventory")({
  head: () => ({
    meta: [
      { title: "Hospital Drug Store & Inventory — D-Coramed" },
      { name: "description", content: "Hospital drug store: administrators add medicines and set prices, staff record incoming and outgoing stock, and every movement is tracked for accurate accounting." },
      { property: "og:title", content: "Hospital Drug Store & Inventory — D-Coramed" },
      { property: "og:description", content: "Drug records, prices, stock in and stock out in one place." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: HospitalInventory,
});

export type Drug = {
  id: string; name: string; code: string | null; form: string | null; strength: string | null;
  pack_unit: string; unit_price_kobo: number; cost_price_kobo: number; stock_on_hand: number;
  reorder_level: number; batch_number: string | null; expiry_date: string | null; is_active: boolean;
};

type Movement = {
  id: string; drug_id: string; direction: "in" | "out"; quantity: number; unit_value_kobo: number;
  reason: string; reference: string | null; note: string | null; created_at: string;
};

export const naira = (kobo: number) =>
  `₦${(kobo / 100).toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const REASONS_IN = ["purchase", "return", "donation", "opening_balance", "adjustment"];
const REASONS_OUT = ["dispensed", "ward_issue", "damaged", "expired", "theft_loss", "adjustment"];

const emptyDrug = {
  name: "", code: "", form: "", strength: "", pack_unit: "unit",
  price: "", cost: "", reorder: "", batch: "", expiry: "",
};

function HospitalInventory() {
  const ctx = useHospital();
  const { user } = useAuth();
  const hospitalId = ctx.hospital?.id ?? null;
  const isAdmin = ctx.jobRole === "hospital_admin" || ctx.isOwner;

  const [drugs, setDrugs] = useState<Drug[]>([]);
  const [moves, setMoves] = useState<Movement[]>([]);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ ...emptyDrug });
  const [editing, setEditing] = useState<Record<string, { price: string; cost: string }>>({});
  const [movement, setMovement] = useState<Record<string, { qty: string; reason: string; ref: string }>>({});
  const [who, setWho] = useState<{ code: string; name: string } | null>(null);

  const load = useCallback(async () => {
    if (!hospitalId) return;
    const [{ data: d }, { data: m }] = await Promise.all([
      supabase.from("hospital_drugs")
        .select("id, name, code, form, strength, pack_unit, unit_price_kobo, cost_price_kobo, stock_on_hand, reorder_level, batch_number, expiry_date, is_active")
        .eq("hospital_id", hospitalId).order("name"),
      supabase.from("hospital_stock_movements")
        .select("id, drug_id, direction, quantity, unit_value_kobo, reason, reference, note, created_at")
        .eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(200),
    ]);
    setDrugs((d ?? []) as Drug[]);
    setMoves((m ?? []) as Movement[]);
  }, [hospitalId]);

  useEffect(() => { void load(); }, [load]);

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return drugs;
    return drugs.filter((d) => `${d.name} ${d.code ?? ""} ${d.strength ?? ""} ${d.batch_number ?? ""}`.toLowerCase().includes(t));
  }, [drugs, q]);

  const lowStock = drugs.filter((d) => d.stock_on_hand <= d.reorder_level);
  const expiring = drugs.filter((d) => d.expiry_date && new Date(d.expiry_date).getTime() - Date.now() < 90 * 86400000);
  const stockValueCost = drugs.reduce((s, d) => s + d.stock_on_hand * d.cost_price_kobo, 0);
  const stockValueSale = drugs.reduce((s, d) => s + d.stock_on_hand * d.unit_price_kobo, 0);

  async function addDrug() {
    if (!hospitalId) return;
    if (!form.name.trim()) { toast.error("Enter the medicine name"); return; }
    setBusy(true);
    const { error } = await supabase.from("hospital_drugs").insert({
      hospital_id: hospitalId,
      name: form.name.trim(),
      code: form.code.trim() || null,
      form: form.form.trim() || null,
      strength: form.strength.trim() || null,
      pack_unit: form.pack_unit.trim() || "unit",
      unit_price_kobo: Math.max(0, Math.round(Number(form.price || 0) * 100)),
      cost_price_kobo: Math.max(0, Math.round(Number(form.cost || 0) * 100)),
      reorder_level: Math.max(0, Number(form.reorder || 0)),
      batch_number: form.batch.trim() || null,
      expiry_date: form.expiry || null,
      who_code: who?.code ?? null,
      who_code_label: who?.name ?? null,
      created_by: user?.id ?? null,
    } as never);
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    setForm({ ...emptyDrug });
    setWho(null);
    toast.success("Medicine added to the store");
    await load();
  }

  async function savePrices(d: Drug) {
    if (!hospitalId) return;
    const edit = editing[d.id];
    if (!edit) return;
    const price = edit.price === "" ? d.unit_price_kobo : Math.round(Number(edit.price) * 100);
    const cost = edit.cost === "" ? d.cost_price_kobo : Math.round(Number(edit.cost) * 100);
    if (!Number.isFinite(price) || !Number.isFinite(cost) || price < 0 || cost < 0) { toast.error("Enter a valid amount"); return; }
    const { error } = await supabase.from("hospital_drugs")
      .update({ unit_price_kobo: price, cost_price_kobo: cost }).eq("id", d.id).eq("hospital_id", hospitalId);
    if (error) { toast.error(error.message); return; }
    setEditing((p) => { const n = { ...p }; delete n[d.id]; return n; });
    toast.success("Price updated");
    await load();
  }

  async function toggleActive(d: Drug) {
    if (!hospitalId) return;
    const { error } = await supabase.from("hospital_drugs").update({ is_active: !d.is_active }).eq("id", d.id).eq("hospital_id", hospitalId);
    if (error) { toast.error(error.message); return; }
    await load();
  }

  async function record(d: Drug, direction: "in" | "out") {
    if (!hospitalId) return;
    const entry = movement[d.id] ?? { qty: "", reason: "", ref: "" };
    const qty = Number(entry.qty);
    if (!Number.isFinite(qty) || qty <= 0) { toast.error("Enter how many units"); return; }
    const reason = entry.reason || (direction === "in" ? "purchase" : "dispensed");
    const { error } = await supabase.from("hospital_stock_movements").insert({
      hospital_id: hospitalId,
      drug_id: d.id,
      direction,
      quantity: Math.round(qty),
      unit_value_kobo: direction === "in" ? d.cost_price_kobo : d.unit_price_kobo,
      reason,
      reference: entry.ref.trim() || null,
      recorded_by: user?.id ?? null,
    });
    if (error) { toast.error(error.message); return; }
    setMovement((p) => ({ ...p, [d.id]: { qty: "", reason: "", ref: "" } }));
    toast.success(direction === "in" ? "Stock received" : "Stock issued out");
    await load();
  }

  const drugName = (id: string) => drugs.find((d) => d.id === id)?.name ?? "Item";

  return (
    <HospitalPortalShell
      ctx={ctx}
      title="Drug store & inventory"
      description="Every medicine the hospital keeps, with prices set by the administrator and a record of everything that comes in and goes out."
      allowed={["pharmacist", "accountant", "cashier", "records_officer", "nurse", "doctor"]}
    >
      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Medicines on file" value={String(drugs.length)} />
        <Stat label="Stock value (cost)" value={naira(stockValueCost)} />
        <Stat label="Stock value (selling)" value={naira(stockValueSale)} />
        <Stat label="Need restocking" value={String(lowStock.length)} tone={lowStock.length ? "warn" : undefined} />
      </div>

      {(lowStock.length > 0 || expiring.length > 0) && (
        <Card className="mb-6 border-destructive/40">
          <CardContent className="flex gap-3 p-5 text-sm">
            <AlertTriangle className="h-5 w-5 shrink-0 text-destructive" />
            <div>
              {lowStock.length > 0 && (
                <p><span className="font-semibold">{lowStock.length} medicine(s) at or below reorder level:</span>{" "}
                  {lowStock.slice(0, 6).map((d) => d.name).join(", ")}</p>
              )}
              {expiring.length > 0 && (
                <p className="mt-1"><span className="font-semibold">{expiring.length} batch(es) expiring within 90 days:</span>{" "}
                  {expiring.slice(0, 6).map((d) => `${d.name}${d.batch_number ? ` (${d.batch_number})` : ""}`).join(", ")}</p>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="stock">
        <TabsList>
          <TabsTrigger value="stock">Medicines & stock</TabsTrigger>
          <TabsTrigger value="movements">Stock movements</TabsTrigger>
        </TabsList>

        <TabsContent value="stock" className="space-y-4 pt-4">
          {isAdmin ? (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base"><Plus className="h-4 w-4 text-primary" /> Add a medicine</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-3 md:grid-cols-4">
                <Input placeholder="Medicine name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="md:col-span-2" />
                <Input placeholder="Code / NAFDAC No." value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} />
                <Input placeholder="Form (tablet, syrup…)" value={form.form} onChange={(e) => setForm({ ...form, form: e.target.value })} />
                <Input placeholder="Strength (500mg)" value={form.strength} onChange={(e) => setForm({ ...form, strength: e.target.value })} />
                <Input placeholder="Sold per (tablet, bottle…)" value={form.pack_unit} onChange={(e) => setForm({ ...form, pack_unit: e.target.value })} />
                <Input inputMode="decimal" placeholder="Selling price ₦" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
                <Input inputMode="decimal" placeholder="Cost price ₦" value={form.cost} onChange={(e) => setForm({ ...form, cost: e.target.value })} />
                <Input type="number" placeholder="Reorder level" value={form.reorder} onChange={(e) => setForm({ ...form, reorder: e.target.value })} />
                <Input placeholder="Batch No." value={form.batch} onChange={(e) => setForm({ ...form, batch: e.target.value })} />
                <Input type="date" value={form.expiry} onChange={(e) => setForm({ ...form, expiry: e.target.value })} />
                <div className="md:col-span-2">
                  <CodeLookupField
                    label="Official medicine code (optional)"
                    kind="medication"
                    value={who}
                    onPick={setWho}
                  />
                </div>
                <Button onClick={addDrug} disabled={busy} className="md:col-span-1">Add medicine</Button>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="flex items-center gap-2 p-4 text-sm text-muted-foreground">
                <Lock className="h-4 w-4" /> Only the hospital administrator can add medicines or change prices. You can still record stock coming in and going out.
              </CardContent>
            </Card>
          )}

          <Input placeholder="Search medicines…" value={q} onChange={(e) => setQ(e.target.value)} className="max-w-sm" />

          {filtered.length === 0 ? (
            <Card><CardContent className="p-6 text-sm text-muted-foreground">No medicines yet.</CardContent></Card>
          ) : null}

          <div className="space-y-3">
            {filtered.map((d) => {
              const edit = editing[d.id];
              const mv = movement[d.id] ?? { qty: "", reason: "", ref: "" };
              return (
                <Card key={d.id} className={d.stock_on_hand <= d.reorder_level ? "border-destructive/40" : undefined}>
                  <CardContent className="space-y-3 p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold">
                          {d.name} {d.strength ?? ""} <span className="text-xs font-normal text-muted-foreground">{d.form ?? ""}</span>
                          {!d.is_active ? <Badge variant="outline" className="ml-2">Inactive</Badge> : null}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {[d.code, d.batch_number ? `Batch ${d.batch_number}` : null, d.expiry_date ? `Expires ${new Date(d.expiry_date).toLocaleDateString()}` : null]
                            .filter(Boolean).join(" · ") || "—"}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold">{d.stock_on_hand} <span className="text-xs font-normal text-muted-foreground">{d.pack_unit}(s)</span></p>
                        <p className="text-xs text-muted-foreground">Sells at {naira(d.unit_price_kobo)} · cost {naira(d.cost_price_kobo)}</p>
                      </div>
                    </div>

                    {isAdmin ? (
                      <div className="flex flex-wrap items-center gap-2 rounded-lg bg-secondary/40 p-3">
                        <Input className="w-32" inputMode="decimal" placeholder={`Price ₦${(d.unit_price_kobo / 100).toFixed(2)}`}
                          value={edit?.price ?? ""} onChange={(e) => setEditing({ ...editing, [d.id]: { price: e.target.value, cost: edit?.cost ?? "" } })} />
                        <Input className="w-32" inputMode="decimal" placeholder={`Cost ₦${(d.cost_price_kobo / 100).toFixed(2)}`}
                          value={edit?.cost ?? ""} onChange={(e) => setEditing({ ...editing, [d.id]: { price: edit?.price ?? "", cost: e.target.value } })} />
                        <Button size="sm" variant="outline" disabled={!edit} onClick={() => savePrices(d)}>Save price</Button>
                        <Button size="sm" variant="ghost" onClick={() => toggleActive(d)}>{d.is_active ? "Deactivate" : "Reactivate"}</Button>
                      </div>
                    ) : null}

                    <div className="flex flex-wrap items-center gap-2">
                      <Input className="w-24" type="number" placeholder="Qty" value={mv.qty}
                        onChange={(e) => setMovement({ ...movement, [d.id]: { ...mv, qty: e.target.value } })} />
                      <select
                        className="h-9 rounded-md border bg-background px-2 text-sm"
                        value={mv.reason}
                        onChange={(e) => setMovement({ ...movement, [d.id]: { ...mv, reason: e.target.value } })}
                      >
                        <option value="">Reason…</option>
                        {[...REASONS_IN, ...REASONS_OUT].filter((r, i, a) => a.indexOf(r) === i).map((r) => (
                          <option key={r} value={r}>{r.replace(/_/g, " ")}</option>
                        ))}
                      </select>
                      <Input className="w-40" placeholder="Supplier / patient ref" value={mv.ref}
                        onChange={(e) => setMovement({ ...movement, [d.id]: { ...mv, ref: e.target.value } })} />
                      <Button size="sm" variant="outline" onClick={() => record(d, "in")}>
                        <ArrowDownToLine className="h-4 w-4" /> Stock in
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => record(d, "out")}>
                        <ArrowUpFromLine className="h-4 w-4" /> Stock out
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="movements" className="pt-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base"><Boxes className="h-4 w-4 text-primary" /> Last 200 movements</CardTitle>
            </CardHeader>
            <CardContent className="overflow-x-auto p-0">
              <table className="w-full min-w-[40rem] text-sm">
                <thead className="bg-secondary/40 text-[11px] uppercase tracking-widest text-muted-foreground">
                  <tr>
                    <th className="px-4 py-2 text-left">Date</th>
                    <th className="px-4 py-2 text-left">Medicine</th>
                    <th className="px-4 py-2 text-left">Direction</th>
                    <th className="px-4 py-2 text-right">Qty</th>
                    <th className="px-4 py-2 text-right">Value</th>
                    <th className="px-4 py-2 text-left">Reason</th>
                    <th className="px-4 py-2 text-left">Reference</th>
                  </tr>
                </thead>
                <tbody>
                  {moves.length === 0 ? (
                    <tr><td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">No movements recorded yet.</td></tr>
                  ) : moves.map((m) => (
                    <tr key={m.id} className="border-t border-border/40">
                      <td className="px-4 py-2 text-muted-foreground">{new Date(m.created_at).toLocaleString()}</td>
                      <td className="px-4 py-2 font-medium">{drugName(m.drug_id)}</td>
                      <td className="px-4 py-2">
                        <Badge variant={m.direction === "in" ? "secondary" : "outline"}>{m.direction === "in" ? "Incoming" : "Outgoing"}</Badge>
                      </td>
                      <td className="px-4 py-2 text-right">{m.quantity}</td>
                      <td className="px-4 py-2 text-right">{naira(m.quantity * m.unit_value_kobo)}</td>
                      <td className="px-4 py-2 capitalize text-muted-foreground">{m.reason.replace(/_/g, " ")}</td>
                      <td className="px-4 py-2 text-muted-foreground">{m.reference ?? "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </HospitalPortalShell>
  );
}

function Stat({ label, value, tone }: { label: string; value: string; tone?: "warn" }) {
  return (
    <Card className={tone === "warn" ? "border-destructive/40" : undefined}>
      <CardContent className="p-4">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
        <p className="mt-1 text-xl font-bold">{value}</p>
      </CardContent>
    </Card>
  );
}
