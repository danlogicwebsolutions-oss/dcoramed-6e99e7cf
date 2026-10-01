import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Trash2 } from "lucide-react";

type Invoice = { id: string; encounter_id: string; total_kobo: number; amount_paid_kobo: number; paid_at: string | null; created_at: string };
type Item = { invoice_id: string; category: string; quantity: number; unit_price_kobo: number };
type Expense = { id: string; category: string; department: string | null; description: string; amount_kobo: number; spent_on: string; vendor: string | null };
type Receivable = { id: string; hmo_name: string; period_label: string; amount_kobo: number; amount_settled_kobo: number; status: string; notes: string | null };

const naira = (k: number) => `₦${(k / 100).toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const CATS = [["salaries", "Salaries"], ["equipment", "Equipment"], ["utilities", "Utilities"], ["vendor_invoice", "Vendor invoice"], ["drug_restock", "Drug restocking"], ["maintenance", "Maintenance"], ["other", "Other"]] as const;
const DEPTS = ["Administration", "Reception", "Nursing", "Doctors", "Laboratory", "Radiology", "Pharmacy", "Theatre", "Wards", "Other"];

function bucket(d: Date, by: "day" | "week" | "month") {
  if (by === "day") return d.toISOString().slice(0, 10);
  if (by === "month") return d.toISOString().slice(0, 7);
  const x = new Date(d); x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  return `Week of ${x.toISOString().slice(0, 10)}`;
}

/** Expenses, income split, profit & loss and HMO receivables for the accounts desk. */
export function FinanceBooks({ hospitalId, from, to, invoices, items }: { hospitalId: string; from: string; to: string; invoices: Invoice[]; items: Item[] }) {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [recv, setRecv] = useState<Receivable[]>([]);
  const [hmoEnc, setHmoEnc] = useState<Set<string>>(new Set());
  const [by, setBy] = useState<"day" | "week" | "month">("week");
  const [e, setE] = useState({ category: "salaries", department: "Administration", description: "", amount: "", date: new Date().toISOString().slice(0, 10), vendor: "" });
  const [r, setR] = useState({ hmo: "", period: "", amount: "" });

  const load = useCallback(async () => {
    const [{ data: ex }, { data: rv }] = await Promise.all([
      supabase.from("hospital_expenses").select("id, category, department, description, amount_kobo, spent_on, vendor").eq("hospital_id", hospitalId).gte("spent_on", from).lte("spent_on", to).order("spent_on", { ascending: false }),
      supabase.from("hospital_hmo_receivables").select("id, hmo_name, period_label, amount_kobo, amount_settled_kobo, status, notes").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(200),
    ]);
    setExpenses((ex ?? []) as Expense[]); setRecv((rv ?? []) as Receivable[]);
  }, [hospitalId, from, to]);
  useEffect(() => { void load(); }, [load]);

  useEffect(() => {
    const ids = [...new Set(invoices.map((i) => i.encounter_id))];
    if (!ids.length) { setHmoEnc(new Set()); return; }
    void supabase.from("hospital_encounters").select("id, patient:hospital_patients(payer_type)").in("id", ids.slice(0, 500))
      .then(({ data }) => setHmoEnc(new Set(((data ?? []) as unknown as { id: string; patient: { payer_type: string } | null }[]).filter((x) => x.patient?.payer_type === "hmo").map((x) => x.id))));
  }, [invoices]);

  const split = useMemo(() => {
    const specByInv = new Map<string, number>();
    const totByInv = new Map<string, number>();
    for (const it of items) {
      const v = it.quantity * it.unit_price_kobo;
      totByInv.set(it.invoice_id, (totByInv.get(it.invoice_id) ?? 0) + v);
      if (it.category === "specialist" || it.category === "extra") specByInv.set(it.invoice_id, (specByInv.get(it.invoice_id) ?? 0) + v);
    }
    const rows = new Map<string, { priv: number; hmo: number; spec: number }>();
    for (const inv of invoices) {
      if (inv.amount_paid_kobo <= 0) continue;
      const key = bucket(new Date(inv.paid_at ?? inv.created_at), by);
      const row = rows.get(key) ?? { priv: 0, hmo: 0, spec: 0 };
      const tot = totByInv.get(inv.id) || inv.total_kobo || 1;
      const spec = Math.round(inv.amount_paid_kobo * ((specByInv.get(inv.id) ?? 0) / tot));
      row.spec += spec;
      if (hmoEnc.has(inv.encounter_id)) row.hmo += inv.amount_paid_kobo - spec; else row.priv += inv.amount_paid_kobo - spec;
      rows.set(key, row);
    }
    return [...rows.entries()].sort((a, b) => b[0].localeCompare(a[0]));
  }, [invoices, items, hmoEnc, by]);

  const revenue = invoices.reduce((s, i) => s + i.amount_paid_kobo, 0);
  const spent = expenses.reduce((s, x) => s + x.amount_kobo, 0);
  const net = revenue - spent;
  const margin = revenue ? (net / revenue) * 100 : 0;
  const uncollected = invoices.reduce((s, i) => s + Math.max(0, i.total_kobo - i.amount_paid_kobo), 0);
  const hmoPending = recv.reduce((s, x) => s + Math.max(0, x.amount_kobo - x.amount_settled_kobo), 0);
  const hmoSettled = recv.reduce((s, x) => s + x.amount_settled_kobo, 0);
  const byCat = CATS.map(([k, l]) => [l, expenses.filter((x) => x.category === k).reduce((s, x) => s + x.amount_kobo, 0)] as const).filter(([, v]) => v > 0);

  async function addExpense() {
    const amt = Math.round(Number(e.amount) * 100);
    if (!e.description.trim() || !(amt > 0)) return toast.error("Add a description and amount");
    const { error } = await supabase.from("hospital_expenses").insert({ hospital_id: hospitalId, category: e.category, department: e.department, description: e.description.trim(), amount_kobo: amt, spent_on: e.date, vendor: e.vendor.trim() || null });
    if (error) return toast.error(error.message);
    setE({ ...e, description: "", amount: "", vendor: "" }); toast.success("Expense recorded"); void load();
  }
  async function delExpense(id: string) {
    const { error } = await supabase.from("hospital_expenses").delete().eq("id", id);
    if (error) return toast.error(error.message);
    void load();
  }
  async function addRecv() {
    const amt = Math.round(Number(r.amount) * 100);
    if (!r.hmo.trim() || !r.period.trim() || !(amt > 0)) return toast.error("Add HMO, period and amount");
    const { error } = await supabase.from("hospital_hmo_receivables").insert({ hospital_id: hospitalId, hmo_name: r.hmo.trim(), period_label: r.period.trim(), amount_kobo: amt });
    if (error) return toast.error(error.message);
    setR({ hmo: "", period: "", amount: "" }); void load();
  }
  async function settle(x: Receivable) {
    const v = prompt(`Amount received from ${x.hmo_name} (₦)`, String((x.amount_kobo - x.amount_settled_kobo) / 100));
    if (v === null) return;
    const add = Math.round(Number(v) * 100);
    if (!(add > 0)) return;
    const paid = Math.min(x.amount_kobo, x.amount_settled_kobo + add);
    const done = paid >= x.amount_kobo;
    const { error } = await supabase.from("hospital_hmo_receivables").update({ amount_settled_kobo: paid, status: done ? "settled" : "part_settled", settled_at: done ? new Date().toISOString() : null }).eq("id", x.id);
    if (error) return toast.error(error.message);
    void load();
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi label="Gross revenue (collected)" value={naira(revenue)} />
        <Kpi label="Expenses" value={naira(spent)} />
        <Kpi label={net >= 0 ? "Net profit" : "Net loss"} value={`${naira(Math.abs(net))} · ${margin.toFixed(1)}%`} tone={net >= 0 ? "good" : "bad"} />
        <Kpi label="Uncollected patient balances" value={naira(uncollected)} tone={uncollected > 0 ? "bad" : undefined} />
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between"><CardTitle className="text-base">Income split</CardTitle>
          <div className="flex gap-1">{(["day", "week", "month"] as const).map((k) => <Button key={k} size="sm" variant={by === k ? "default" : "outline"} onClick={() => setBy(k)}>{k === "day" ? "Daily" : k === "week" ? "Weekly" : "Monthly"}</Button>)}</div>
        </CardHeader>
        <CardContent className="overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left text-xs"><tr><th className="px-4 py-2">Period</th><th className="px-4 py-2">Private</th><th className="px-4 py-2">HMO co-pay</th><th className="px-4 py-2">Specialist & ANC</th><th className="px-4 py-2">Total</th></tr></thead>
            <tbody>
              {split.length === 0 ? <tr><td colSpan={5} className="px-4 py-6 text-center text-muted-foreground">No payments in this period.</td></tr> : split.map(([k, v]) => (
                <tr key={k} className="border-t"><td className="px-4 py-2">{k}</td><td className="px-4 py-2">{naira(v.priv)}</td><td className="px-4 py-2">{naira(v.hmo)}</td><td className="px-4 py-2">{naira(v.spec)}</td><td className="px-4 py-2 font-medium">{naira(v.priv + v.hmo + v.spec)}</td></tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Expenses</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <select aria-label="Expense type" className="h-9 rounded-md border bg-background px-2 text-sm" value={e.category} onChange={(x) => setE({ ...e, category: x.target.value })}>{CATS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
            <select aria-label="Department" className="h-9 rounded-md border bg-background px-2 text-sm" value={e.department} onChange={(x) => setE({ ...e, department: x.target.value })}>{DEPTS.map((d) => <option key={d}>{d}</option>)}</select>
            <Input className="w-56" placeholder="Description" value={e.description} onChange={(x) => setE({ ...e, description: x.target.value })} />
            <Input className="w-36" placeholder="Vendor (optional)" value={e.vendor} onChange={(x) => setE({ ...e, vendor: x.target.value })} />
            <Input className="w-28" inputMode="decimal" placeholder="Amount ₦" value={e.amount} onChange={(x) => setE({ ...e, amount: x.target.value })} />
            <Input className="w-40" type="date" value={e.date} onChange={(x) => setE({ ...e, date: x.target.value })} />
            <Button size="sm" onClick={() => void addExpense()}>Record expense</Button>
          </div>
          {byCat.length ? <p className="text-xs text-muted-foreground">{byCat.map(([l, v]) => `${l}: ${naira(v)}`).join(" · ")}</p> : null}
          <ul className="divide-y text-sm">
            {expenses.map((x) => (
              <li key={x.id} className="flex items-center justify-between gap-2 py-1.5">
                <span>{x.spent_on} · <span className="capitalize">{x.category.replace(/_/g, " ")}</span> · {x.department ?? "—"} · {x.description}{x.vendor ? ` (${x.vendor})` : ""}</span>
                <span className="flex items-center gap-2 font-medium">{naira(x.amount_kobo)}<Button size="icon" variant="ghost" className="h-6 w-6" aria-label="Delete expense" onClick={() => void delExpense(x.id)}><Trash2 className="h-3 w-3" /></Button></span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">HMO receivables — pending {naira(hmoPending)} · settled {naira(hmoSettled)}</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <Input className="w-48" placeholder="HMO name" value={r.hmo} onChange={(x) => setR({ ...r, hmo: x.target.value })} />
            <Input className="w-40" placeholder="Period, e.g. Sept 2026" value={r.period} onChange={(x) => setR({ ...r, period: x.target.value })} />
            <Input className="w-32" inputMode="decimal" placeholder="Claim ₦" value={r.amount} onChange={(x) => setR({ ...r, amount: x.target.value })} />
            <Button size="sm" onClick={() => void addRecv()}>Add claim</Button>
          </div>
          <ul className="divide-y text-sm">
            {recv.map((x) => (
              <li key={x.id} className="flex flex-wrap items-center justify-between gap-2 py-1.5">
                <span>{x.hmo_name} · {x.period_label} · <span className={x.status === "settled" ? "text-primary" : "text-destructive"}>{x.status.replace("_", " ")}</span></span>
                <span className="flex items-center gap-2">{naira(x.amount_settled_kobo)} / {naira(x.amount_kobo)}
                  {x.status !== "settled" ? <Button size="sm" variant="outline" onClick={() => void settle(x)}>Record payment</Button> : null}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}

function Kpi({ label, value, tone }: { label: string; value: string; tone?: "good" | "bad" }) {
  return (
    <Card><CardContent className="p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={`mt-1 text-lg font-bold ${tone === "good" ? "text-primary" : tone === "bad" ? "text-destructive" : ""}`}>{value}</p>
    </CardContent></Card>
  );
}
