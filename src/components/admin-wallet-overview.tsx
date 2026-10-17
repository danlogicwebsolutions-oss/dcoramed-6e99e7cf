import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getAdminWalletOverview } from "@/lib/wallet-fintech.functions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Wallet, ArrowDownLeft, Users } from "lucide-react";

const money = (value: unknown) => Number(value ?? 0).toLocaleString("en-NG", { style: "currency", currency: "NGN" });

export function AdminWalletOverview() {
  const load = useServerFn(getAdminWalletOverview);
  const { data, error, isPending } = useQuery({ queryKey: ["admin-wallet-overview"], queryFn: () => load() });
  if (isPending) return <p className="p-6 text-muted-foreground">Loading wallets…</p>;
  if (error) return <p role="alert" className="p-6 text-destructive">Wallet records could not be loaded. Platform administrator access is required.</p>;
  return <div className="space-y-6">
    <div className="grid gap-4 sm:grid-cols-3">
      {[{ label: "Total patients", value: data?.stats.total_patients ?? 0, icon: Users }, { label: "Total balance", value: money(data?.stats.total_balance), icon: Wallet }, { label: "Total credited", value: money(data?.stats.total_credited), icon: ArrowDownLeft }].map(item => <Card key={item.label}><CardContent className="pt-6"><item.icon className="mb-3 h-5 w-5 text-primary" /><p className="text-sm text-muted-foreground">{item.label}</p><p className="mt-1 text-2xl font-bold">{item.value}</p></CardContent></Card>)}
    </div>
    <Card><CardHeader><CardTitle>Patient balances</CardTitle></CardHeader><CardContent className="overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr className="border-b"><th className="py-3">Patient</th><th>Balance</th><th>Credited</th><th>Debited</th></tr></thead><tbody>{data?.wallets.map((w, index) => <tr key={w.patient_id ?? index} className="border-b"><td className="py-3">{w.patient_name ?? w.patient_id}</td><td>{money(w.balance)}</td><td>{money(w.total_credited)}</td><td>{money(w.total_debited)}</td></tr>)}</tbody></table>{!data?.wallets.length && <p className="py-6 text-muted-foreground">No wallets recorded.</p>}</CardContent></Card>
    <Card><CardHeader><CardTitle>Transaction ledger</CardTitle></CardHeader><CardContent className="overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr className="border-b"><th className="py-3">Date</th><th>Patient</th><th>Reference</th><th>Amount</th><th>Status</th></tr></thead><tbody>{data?.ledger.map((t, index) => <tr key={`${t.reference}-${index}`} className="border-b"><td className="py-3">{t.created_at ? new Date(t.created_at).toLocaleString() : "—"}</td><td>{t.patient_id}</td><td>{t.reference}</td><td>{money(t.amount)}</td><td>{t.status}</td></tr>)}</tbody></table>{!data?.ledger.length && <p className="py-6 text-muted-foreground">No transactions recorded.</p>}</CardContent></Card>
  </div>;
}