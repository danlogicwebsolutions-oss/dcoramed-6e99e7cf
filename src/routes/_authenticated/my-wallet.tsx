import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { usePaystackPayment } from "react-paystack";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useServerFn } from "@tanstack/react-start";
import { getPaystackPublicKey, verifyWalletTopup } from "@/lib/wallet-fintech.functions";
import { PageShell } from "@/components/page-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/_authenticated/my-wallet")({
  head: () => ({
    meta: [
      { title: "My Wallet — D-Coramed" },
      { name: "description", content: "See your D-Coramed wallet balance, top up with Paystack and review every transaction." },
      { property: "og:title", content: "My Wallet — D-Coramed" },
      { property: "og:description", content: "Your wallet balance, top-ups and transaction history." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: MyWallet,
});

const naira = (n: number | null | undefined) => `₦${Number(n ?? 0).toLocaleString("en-NG", { minimumFractionDigits: 2 })}`;

function MyWallet() {
  const [uid, setUid] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [wallet, setWallet] = useState<any>(null);
  const [txs, setTxs] = useState<any[]>([]);
  const [amount, setAmount] = useState("");
  const [pk, setPk] = useState<string | null>(null);
  const keyFn = useServerFn(getPaystackPublicKey);
  const verifyFn = useServerFn(verifyWalletTopup);

  const load = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    setUid(user.id); setEmail(user.email ?? "");
    const [w, l] = await Promise.all([
      supabase.from("patient_wallets").select("*").eq("patient_id", user.id).maybeSingle(),
      supabase.from("hospital_transaction_ledger" as never).select("*").eq("patient_id", user.id).order("created_at", { ascending: false }),
    ]);
    setWallet(w.data); setTxs((l.data as any[]) ?? []);
  }, []);

  useEffect(() => { load(); keyFn().then((r) => setPk(r.key)).catch(() => setPk(null)); }, [load, keyFn]);

  const kobo = Math.round(Number(amount) * 100);
  const initPay = usePaystackPayment({
    publicKey: pk ?? "",
    email,
    amount: kobo,
    currency: "NGN",
    reference: `WAL-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    metadata: { user_id: uid ?? "", custom_fields: [] },
  });

  const fund = () => {
    if (!pk) return toast.error("Online payment is not set up yet.");
    if (!(kobo >= 10000)) return toast.error("Enter at least ₦100.");
    initPay({
      onSuccess: async (ref: { reference: string }) => {
        try {
          const r = await verifyFn({ data: { reference: ref.reference } });
          if (r?.success) toast.success("Wallet funded"); else toast.error(r?.error ?? "Could not credit wallet");
          setAmount(""); load();
        } catch (e) { toast.error((e as Error).message); }
      },
      onClose: () => toast.message("Payment cancelled"),
    });
  };

  return (
    <PageShell title="My Wallet">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Balance" value={naira(wallet?.balance)} />
        <Stat label="Total credited" value={naira(wallet?.total_credited)} />
        <Stat label="Total debited" value={naira(wallet?.total_debited)} />
      </div>
      <Card className="mt-6">
        <CardHeader><CardTitle>Fund wallet</CardTitle></CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Input type="number" min={100} placeholder="Amount (₦)" value={amount} onChange={(e) => setAmount(e.target.value)} className="max-w-xs" />
          <Button onClick={fund}>Pay with Paystack</Button>
        </CardContent>
      </Card>
      <Card className="mt-6">
        <CardHeader><CardTitle>Transaction history</CardTitle></CardHeader>
        <CardContent className="overflow-x-auto">
          <LedgerTable rows={txs} />
        </CardContent>
      </Card>
    </PageShell>
  );
}

export function Stat({ label, value }: { label: string; value: string }) {
  return (
    <Card><CardContent className="p-5">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-foreground">{value}</p>
    </CardContent></Card>
  );
}

export function LedgerTable({ rows, showPatient }: { rows: any[]; showPatient?: boolean }) {
  if (!rows.length) return <p className="text-sm text-muted-foreground">No transactions yet.</p>;
  return (
    <table className="w-full text-sm">
      <thead><tr className="text-left text-muted-foreground">
        <th className="py-2">Date</th>{showPatient && <th>Patient</th>}<th>Reference</th><th>Status</th><th className="text-right">Amount</th>
      </tr></thead>
      <tbody>{rows.map((t, i) => (
        <tr key={t.reference ?? i} className="border-t border-border">
          <td className="py-2">{new Date(t.created_at).toLocaleString()}</td>
          {showPatient && <td className="font-mono text-xs">{String(t.patient_id).slice(0, 8)}</td>}
          <td className="font-mono text-xs">{t.reference}</td>
          <td>{t.status}</td>
          <td className="text-right">{naira(t.amount)}</td>
        </tr>))}</tbody>
    </table>
  );
}
