import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { usePaystackPayment } from "react-paystack";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { getPaystackPublicKey, verifyWalletTopup } from "@/lib/wallet-fintech.functions";
import { pageMeta } from "@/lib/page-meta";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { CreditCard, Wallet } from "lucide-react";
import { toast } from "sonner";
const money = (n: number | null | undefined) => Number(n ?? 0).toLocaleString("en-NG", {style:"currency",currency:"NGN"});
export const Route = createFileRoute("/_authenticated/my-wallet")({head:()=>pageMeta("My Wallet", "Patient wallet balance, credits, debits and payment history."), component: MyWalletPage});
function FundButton({publicKey, amount}: {publicKey:string; amount:number}) {
  const {user} = useAuth();
  const confirm = useServerFn(verifyWalletTopup);
  const client = useQueryClient();
  const [busy,setBusy] = useState(false);
  const start = usePaystackPayment({publicKey,email:user?.email ?? "",amount:Math.round(amount*100),currency:"NGN",metadata:{user_id:user?.id,custom_fields:[]}});
  return <Button disabled={busy || !user?.email || !Number.isFinite(amount) || amount <= 0} onClick={()=>start({onSuccess: async (result: {reference:string})=>{
    setBusy(true);
    try { const response = await confirm({data:{reference:result.reference}}); if(response.error) throw new Error(response.error); await client.invalidateQueries({queryKey:["patient-wallet"]}); toast.success("Payment verified and wallet credited"); }
    catch { toast.error("Payment could not be confirmed. Keep your payment reference and contact support."); }
    finally { setBusy(false); }
  },onClose:()=>toast.info("Payment window closed")})}><CreditCard className="h-4 w-4" />{busy ? "Confirming payment…" : "Pay with Paystack"}</Button>;
}
function MyWalletPage() {
  const {user} = useAuth();
  const [amount,setAmount] = useState("5000");
  const key = useServerFn(getPaystackPublicKey);
  const {data:paystack} = useQuery({queryKey:["wallet-public-key"],queryFn:()=>key()});
  const {data,error,isPending} = useQuery({queryKey:["patient-wallet",user?.id],enabled:!!user,queryFn:async()=>{
    if(!user) throw new Error("Sign in required");
    const [wallet,ledger] = await Promise.all([
      supabase.from("patient_wallets").select("balance,total_credited,total_debited").eq("patient_id",user.id).maybeSingle(),
      supabase.from("hospital_transaction_ledger").select("*").eq("patient_id",user.id).order("created_at",{ascending:false}),
    ]);
    if(wallet.error) throw wallet.error; if(ledger.error) throw ledger.error;
    return {wallet:wallet.data,ledger:ledger.data ?? []};
  }});
  return <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6"><h1 className="flex items-center gap-2 text-2xl font-bold"><Wallet className="text-primary" />My wallet</h1>
    {error ? <p role="alert" className="text-destructive">Could not load wallet records. Please try again.</p> : isPending ? <p>Loading wallet…</p> : <>
    <div className="grid gap-4 sm:grid-cols-3">{[{label:"Balance",value:data?.wallet?.balance},{label:"Total credited",value:data?.wallet?.total_credited},{label:"Total debited",value:data?.wallet?.total_debited}].map(item=><Card key={item.label}><CardContent className="pt-6"><p className="text-sm text-muted-foreground">{item.label}</p><p className="mt-2 text-2xl font-bold">{money(item.value)}</p></CardContent></Card>)}</div>
    <section className="flex flex-wrap items-end gap-3"><div className="space-y-2"><Label htmlFor="wallet-amount">Top-up amount (₦)</Label><Input id="wallet-amount" type="number" value={amount} onChange={event=>setAmount(event.target.value)} /></div>{paystack?.key ? <FundButton publicKey={paystack.key} amount={Number(amount)} /> : <p className="text-muted-foreground">Online payment is not configured yet.</p>}</section>
    <Card><CardHeader><CardTitle>Transaction history</CardTitle></CardHeader><CardContent className="overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr className="border-b"><th className="py-3">Date</th><th>Reference</th><th>Amount</th><th>Status</th></tr></thead><tbody>{data?.ledger.map((tx,index)=><tr key={`${tx.reference}-${index}`} className="border-b"><td className="py-3">{tx.created_at ? new Date(tx.created_at).toLocaleString() : "—"}</td><td>{tx.reference}</td><td>{money(tx.amount)}</td><td>{tx.status}</td></tr>)}</tbody></table>{!data?.ledger.length && <p className="py-6 text-muted-foreground">No transactions yet.</p>}</CardContent></Card></>}
  </div>;
}
