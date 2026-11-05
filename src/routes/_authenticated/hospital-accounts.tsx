import { csvSafe } from "@/lib/csv-safe";
import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useHospital } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { FinanceBooks } from "@/components/hospital/finance-books";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calculator, Download, TrendingUp, Wallet, AlertTriangle } from "lucide-react";
import StaffSessionBanner from "@/components/StaffSessionBanner";

export const Route = createFileRoute("/_authenticated/hospital-accounts")({
  head: () => ({
    meta: [
      { title: "Hospital Accounts & Finance Desk — D-Coramed" },
      { name: "description", content: "Hospital accountant desk: income, collections, outstanding bills, cash versus online takings, pharmacy cost of goods, stock valuation and exportable ledgers." },
      { property: "og:title", content: "Hospital Accounts & Finance Desk — D-Coramed" },
      { property: "og:description", content: "Income, collections, outstanding bills and pharmacy stock accounting in one desk." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: HospitalAccounts,
});

type Invoice = {
  id: string; invoice_number: string | null; encounter_id: string; total_kobo: number;
  amount_paid_kobo: number; status: string; payment_method: string | null; paid_online: boolean;
  paid_at: string | null; created_at: string; payer_email: string | null;
};
type Item = { id: string; invoice_id: string; category: string; description: string; quantity: number; unit_price_kobo: number };
type Drug = { id: string; name: string; unit_price_kobo: number; cost_price_kobo: number; stock_on_hand: number; reorder_level: number; expiry_date: string | null };
type Movement = { id: string; drug_id: string; direction: "in" | "out"; quantity: number; unit_value_kobo: number; reason: string; reference: string | null; created_at: string };

const naira = (kobo: number) =>
  `₦${(kobo / 100).toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function isoDaysAgo(days: number) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().slice(0, 10);
}

function HospitalAccounts() {
  const ctx = useHospital();
  const hospitalId = ctx.hospital?.id ?? null;
  const [from, setFrom] = useState(isoDaysAgo(30));
  const [to, setTo] = useState(new Date().toISOString().slice(0, 10));
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [drugs, setDrugs] = useState<Drug[]>([]);
  const [moves, setMoves] = useState<Movement[]>([]);

  const load = useCallback(async () => {
    if (!hospitalId) return;
    const start = new Date(`${from}T00:00:00`).toISOString();
    const end = new Date(`${to}T23:59:59`).toISOString();

    const [{ data: inv }, { data: dr }, { data: mv }] = await Promise.all([
      supabase.from("hospital_invoices")
        .select("id, invoice_number, encounter_id, total_kobo, amount_paid_kobo, status, payment_method, paid_online, paid_at, created_at, payer_email")
        .eq("hospital_id", hospitalId).gte("created_at", start).lte("created_at", end)
        .order("created_at", { ascending: false }).limit(500),
      supabase.from("hospital_drugs")
        .select("id, name, unit_price_kobo, cost_price_kobo, stock_on_hand, reorder_level, expiry_date")
        .eq("hospital_id", hospitalId).order("name"),
      supabase.from("hospital_stock_movements")
        .select("id, drug_id, direction, quantity, unit_value_kobo, reason, reference, created_at")
        .eq("hospital_id", hospitalId).gte("created_at", start).lte("created_at", end)
        .order("created_at", { ascending: false }).limit(1000),
    ]);

    const invRows = (inv ?? []) as Invoice[];
    setInvoices(invRows);
    setDrugs((dr ?? []) as Drug[]);
    setMoves((mv ?? []) as Movement[]);

    const ids = invRows.map((i) => i.id);
    if (ids.length === 0) { setItems([]); return; }
    const { data: it } = await supabase.from("hospital_invoice_items")
      .select("id, invoice_id, category, description, quantity, unit_price_kobo")
      .in("invoice_id", ids);
    setItems((it ?? []) as Item[]);
  }, [hospitalId, from, to]);

  useEffect(() => { void load(); }, [load]);

  const totals = useMemo(() => {
    const billed = invoices.reduce((s, i) => s + i.total_kobo, 0);
    const collected = invoices.reduce((s, i) => s + i.amount_paid_kobo, 0);
    const online = invoices.filter((i) => i.paid_online).reduce((s, i) => s + i.amount_paid_kobo, 0);
    const cash = collected - online;
    const outstanding = invoices.reduce((s, i) => s + Math.max(0, i.total_kobo - i.amount_paid_kobo), 0);
    const purchases = moves.filter((m) => m.direction === "in").reduce((s, m) => s + m.quantity * m.unit_value_kobo, 0);
    const issuedValue = moves.filter((m) => m.direction === "out").reduce((s, m) => s + m.quantity * m.unit_value_kobo, 0);
    const wastage = moves.filter((m) => m.direction === "out" && ["damaged", "expired", "theft_loss"].includes(m.reason))
      .reduce((s, m) => s + m.quantity * m.unit_value_kobo, 0);
    const stockCost = drugs.reduce((s, d) => s + d.stock_on_hand * d.cost_price_kobo, 0);
    const stockSale = drugs.reduce((s, d) => s + d.stock_on_hand * d.unit_price_kobo, 0);
    return { billed, collected, online, cash, outstanding, purchases, issuedValue, wastage, stockCost, stockSale };
  }, [invoices, moves, drugs]);

  const byCategory = useMemo(() => {
    const map = new Map<string, number>();
    for (const i of items) map.set(i.category, (map.get(i.category) ?? 0) + i.quantity * i.unit_price_kobo);
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  }, [items]);

  const unpaid = invoices.filter((i) => i.amount_paid_kobo < i.total_kobo);
  const lowStock = drugs.filter((d) => d.stock_on_hand <= d.reorder_level);
  const expiring = drugs.filter((d) => d.expiry_date && new Date(d.expiry_date).getTime() - Date.now() < 90 * 86400000);

  function exportCsv() {
    const rows = [
      ["Invoice", "Date", "Status", "Method", "Total (NGN)", "Paid (NGN)", "Balance (NGN)", "Payer"],
      ...invoices.map((i) => [
        i.invoice_number ?? i.id.slice(0, 8),
        new Date(i.created_at).toLocaleString(),
        i.status,
        i.paid_online ? "online" : (i.payment_method ?? "cash"),
        (i.total_kobo / 100).toFixed(2),
        (i.amount_paid_kobo / 100).toFixed(2),
        ((i.total_kobo - i.amount_paid_kobo) / 100).toFixed(2),
        i.payer_email ?? "",
      ]),
    ];
    const csv = rows.map((r) => r.map((c) => csvSafe(c)).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `hospital-accounts-${from}-to-${to}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const drugName = (id: string) => drugs.find((d) => d.id === id)?.name ?? "Item";

  return (
    <HospitalPortalShell
      ctx={ctx}
      title="Accounts & finance desk"
      description="Money billed, money collected, what patients still owe, and how pharmacy stock affects the books — for any date range you choose."
      allowed={["accountant", "cashier", "billing_officer", "nhis_billing_officer"]}
      module="accounting_suite"
    >
      <StaffSessionBanner />
      <div className="mb-6 flex flex-wrap items-end gap-3">
        <div>
          <label className="text-xs text-muted-foreground" htmlFor="acc-from">From</label>
          <Input id="acc-from" type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="w-40" />
        </div>
        <div>
          <label className="text-xs text-muted-foreground" htmlFor="acc-to">To</label>
          <Input id="acc-to" type="date" value={to} onChange={(e) => setTo(e.target.value)} className="w-40" />
        </div>
        <Button variant="outline" onClick={exportCsv}><Download className="h-4 w-4" /> Export bills (CSV)</Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat icon={TrendingUp} label="Billed in period" value={naira(totals.billed)} />
        <Stat icon={Wallet} label="Collected" value={naira(totals.collected)} />
        <Stat icon={Calculator} label="Outstanding" value={naira(totals.outstanding)} tone={totals.outstanding > 0 ? "warn" : undefined} />
        <Stat icon={Wallet} label="Cash vs online" value={`${naira(totals.cash)} / ${naira(totals.online)}`} />
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat icon={Calculator} label="Drug purchases (in)" value={naira(totals.purchases)} />
        <Stat icon={Calculator} label="Drugs issued out" value={naira(totals.issuedValue)} />
        <Stat icon={AlertTriangle} label="Wastage / losses" value={naira(totals.wastage)} tone={totals.wastage > 0 ? "warn" : undefined} />
        <Stat icon={Calculator} label="Stock on hand (cost / sale)" value={`${naira(totals.stockCost)} / ${naira(totals.stockSale)}`} />
      </div>

      <Tabs defaultValue="pl" className="mt-6">
        <TabsList className="flex-wrap">
          <TabsTrigger value="pl">Profit & loss</TabsTrigger>
          <TabsTrigger value="bills">Bills</TabsTrigger>
          <TabsTrigger value="debtors">Outstanding</TabsTrigger>
          <TabsTrigger value="income">Income by service</TabsTrigger>
          <TabsTrigger value="pharmacy">Pharmacy ledger</TabsTrigger>
        </TabsList>

        <TabsContent value="bills" className="pt-4">
          <Card>
            <CardHeader className="pb-3"><CardTitle className="text-base">All bills in this period</CardTitle></CardHeader>
            <CardContent className="overflow-x-auto p-0">
              <table className="w-full min-w-[42rem] text-sm">
                <thead className="bg-secondary/40 text-[11px] uppercase tracking-widest text-muted-foreground">
                  <tr>
                    <th className="px-4 py-2 text-left">Bill</th>
                    <th className="px-4 py-2 text-left">Date</th>
                    <th className="px-4 py-2 text-left">Status</th>
                    <th className="px-4 py-2 text-left">Method</th>
                    <th className="px-4 py-2 text-right">Total</th>
                    <th className="px-4 py-2 text-right">Paid</th>
                    <th className="px-4 py-2 text-right">Balance</th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.length === 0 ? (
                    <tr><td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">No bills in this period.</td></tr>
                  ) : invoices.map((i) => (
                    <tr key={i.id} className="border-t border-border/40">
                      <td className="px-4 py-2 font-medium">{i.invoice_number ?? i.id.slice(0, 8)}</td>
                      <td className="px-4 py-2 text-muted-foreground">{new Date(i.created_at).toLocaleDateString()}</td>
                      <td className="px-4 py-2"><Badge variant={i.amount_paid_kobo >= i.total_kobo ? "secondary" : "outline"}>{i.status}</Badge></td>
                      <td className="px-4 py-2 text-muted-foreground">{i.paid_online ? "Online" : (i.payment_method ?? "—")}</td>
                      <td className="px-4 py-2 text-right">{naira(i.total_kobo)}</td>
                      <td className="px-4 py-2 text-right">{naira(i.amount_paid_kobo)}</td>
                      <td className="px-4 py-2 text-right font-semibold">{naira(Math.max(0, i.total_kobo - i.amount_paid_kobo))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="debtors" className="pt-4">
          <Card>
            <CardHeader className="pb-3"><CardTitle className="text-base">Bills still owing ({unpaid.length})</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {unpaid.length === 0 ? <p className="text-sm text-muted-foreground">Everything billed in this period has been settled.</p> : null}
              {unpaid.map((i) => (
                <div key={i.id} className="flex flex-wrap items-center justify-between gap-2 rounded border p-3 text-sm">
                  <div>
                    <p className="font-medium">{i.invoice_number ?? i.id.slice(0, 8)}</p>
                    <p className="text-xs text-muted-foreground">{new Date(i.created_at).toLocaleString()} · {i.payer_email ?? "no email on file"}</p>
                  </div>
                  <p className="font-semibold">{naira(i.total_kobo - i.amount_paid_kobo)} owing</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="income" className="pt-4">
          <Card>
            <CardHeader className="pb-3"><CardTitle className="text-base">Income by service line</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {byCategory.length === 0 ? <p className="text-sm text-muted-foreground">No billed items in this period.</p> : null}
              {byCategory.map(([cat, value]) => (
                <div key={cat} className="flex items-center justify-between rounded border p-3 text-sm">
                  <span className="capitalize">{cat.replace(/_/g, " ")}</span>
                  <span className="font-semibold">{naira(value)}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pharmacy" className="space-y-4 pt-4">
          {(lowStock.length > 0 || expiring.length > 0) && (
            <Card className="border-destructive/40">
              <CardContent className="flex gap-3 p-5 text-sm">
                <AlertTriangle className="h-5 w-5 shrink-0 text-destructive" />
                <div>
                  {lowStock.length > 0 && <p><span className="font-semibold">{lowStock.length} medicine(s) need restocking:</span> {lowStock.slice(0, 6).map((d) => d.name).join(", ")}</p>}
                  {expiring.length > 0 && <p className="mt-1"><span className="font-semibold">{expiring.length} expiring within 90 days:</span> {expiring.slice(0, 6).map((d) => d.name).join(", ")}</p>}
                </div>
              </CardContent>
            </Card>
          )}
          <Card>
            <CardHeader className="pb-3"><CardTitle className="text-base">Drug movements in this period</CardTitle></CardHeader>
            <CardContent className="overflow-x-auto p-0">
              <table className="w-full min-w-[38rem] text-sm">
                <thead className="bg-secondary/40 text-[11px] uppercase tracking-widest text-muted-foreground">
                  <tr>
                    <th className="px-4 py-2 text-left">Date</th>
                    <th className="px-4 py-2 text-left">Medicine</th>
                    <th className="px-4 py-2 text-left">Direction</th>
                    <th className="px-4 py-2 text-right">Qty</th>
                    <th className="px-4 py-2 text-right">Value</th>
                    <th className="px-4 py-2 text-left">Reason</th>
                  </tr>
                </thead>
                <tbody>
                  {moves.length === 0 ? (
                    <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">No stock movements in this period.</td></tr>
                  ) : moves.map((m) => (
                    <tr key={m.id} className="border-t border-border/40">
                      <td className="px-4 py-2 text-muted-foreground">{new Date(m.created_at).toLocaleDateString()}</td>
                      <td className="px-4 py-2 font-medium">{drugName(m.drug_id)}</td>
                      <td className="px-4 py-2"><Badge variant={m.direction === "in" ? "secondary" : "outline"}>{m.direction === "in" ? "Incoming" : "Outgoing"}</Badge></td>
                      <td className="px-4 py-2 text-right">{m.quantity}</td>
                      <td className="px-4 py-2 text-right">{naira(m.quantity * m.unit_value_kobo)}</td>
                      <td className="px-4 py-2 capitalize text-muted-foreground">{m.reason.replace(/_/g, " ")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="pl" className="pt-4">
          {hospitalId ? <FinanceBooks hospitalId={hospitalId} from={from} to={to} invoices={invoices} items={items} /> : null}
        </TabsContent>
      </Tabs>
    </HospitalPortalShell>
  );
}

function Stat({ icon: Icon, label, value, tone }: { icon: typeof Wallet; label: string; value: string; tone?: "warn" }) {
  return (
    <Card className={tone === "warn" ? "border-destructive/40" : undefined}>
      <CardContent className="p-4">
        <p className="flex items-center gap-2 text-xs uppercase tracking-wide text-muted-foreground">
          <Icon className="h-3.5 w-3.5" /> {label}
        </p>
        <p className="mt-1 text-lg font-bold">{value}</p>
      </CardContent>
    </Card>
  );
}
