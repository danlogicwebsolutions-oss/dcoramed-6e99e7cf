import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { getAdminWalletOverview } from "@/lib/wallet-fintech.functions";
import { PageShell } from "@/components/page-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Stat, LedgerTable } from "./my-wallet";

export const Route = createFileRoute("/_authenticated/admin/wallets")({
  head: () => ({
    meta: [
      { title: "Wallets Overview — D-Coramed Admin" },
      { name: "description", content: "Read-only view of every patient wallet balance and transaction on D-Coramed." },
      { property: "og:title", content: "Wallets Overview — D-Coramed Admin" },
      { property: "og:description", content: "Read-only patient wallet balances and transactions." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminWallets,
});

const naira = (n: unknown) => `₦${Number(n ?? 0).toLocaleString("en-NG", { minimumFractionDigits: 2 })}`;

function AdminWallets() {
  const fn = useServerFn(getAdminWalletOverview);
  const [d, setD] = useState<Awaited<ReturnType<typeof getAdminWalletOverview>> | null>(null);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => { fn().then(setD).catch((e) => setErr((e as Error).message)); }, [fn]);

  return (
    <PageShell title="Wallets Overview">
      {err && <p className="text-destructive">{err}</p>}
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Total patients" value={String(d?.stats.total_patients ?? 0)} />
        <Stat label="Total balance" value={naira(d?.stats.total_balance)} />
        <Stat label="Total credited" value={naira(d?.stats.total_credited)} />
      </div>
      <Card className="mt-6">
        <CardHeader><CardTitle>Patient balances</CardTitle></CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-muted-foreground"><th className="py-2">Patient</th><th className="text-right">Balance</th><th className="text-right">Credited</th><th className="text-right">Debited</th><th className="text-right">Last activity</th></tr></thead>
            <tbody>{(d?.wallets ?? []).map((w) => (
              <tr key={w.patient_id} className="border-t border-border">
                <td className="py-2 font-mono text-xs">{String(w.patient_name ?? w.patient_id).slice(0, 8)}</td>
                <td className="text-right font-semibold">{naira(w.balance)}</td>
                <td className="text-right">{naira(w.total_credited)}</td>
                <td className="text-right">{naira(w.total_debited)}</td>
                <td className="text-right">{w.last_transaction ? new Date(w.last_transaction).toLocaleDateString() : "—"}</td>
              </tr>))}</tbody>
          </table>
        </CardContent>
      </Card>
      <Card className="mt-6">
        <CardHeader><CardTitle>All transactions</CardTitle></CardHeader>
        <CardContent className="overflow-x-auto"><LedgerTable rows={d?.ledger ?? []} showPatient /></CardContent>
      </Card>
    </PageShell>
  );
}
