import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { getHospitalPatientWallet, initializeWalletTopup, verifyWalletTopup } from "@/lib/hospital-wallet.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { CreditCard, RefreshCw, Wallet } from "lucide-react";
import { toast } from "sonner";

export function HospitalPatientWallet({ hospitalId, patientId, patientEmail }: { hospitalId: string; patientId: string; patientEmail: string | null }) {
  const read = useServerFn(getHospitalPatientWallet);
  const start = useServerFn(initializeWalletTopup);
  const verify = useServerFn(verifyWalletTopup);
  const [balance, setBalance] = useState(0);
  const [email, setEmail] = useState(patientEmail ?? "");
  const [amount, setAmount] = useState("5000");
  const [reference, setReference] = useState("");
  const [busy, setBusy] = useState(false);
  async function load() { const result = await read({ data: { hospitalId, patientId } }); setBalance(result.balance); if (result.pendingReference) setReference(result.pendingReference); }
  useEffect(() => { void load().catch(() => toast.error("Could not load patient wallet")); }, [hospitalId, patientId]);
  async function fund() {
    setBusy(true);
    try {
      const result = await start({ data: { hospitalId, patientId, email, amountNaira: Number(amount), callbackUrl: `${window.location.origin}/hospital-reception` } });
      setReference(result.reference);
      window.open(result.authorizationUrl, "_blank", "noopener,noreferrer");
    } catch (error) { toast.error(error instanceof Error ? error.message : "Could not start funding"); }
    finally { setBusy(false); }
  }
  async function confirm() {
    setBusy(true);
    try { const result = await verify({ data: { reference } }); if (result.paid) { toast.success("Wallet funding confirmed"); setReference(""); await load(); } else toast.info("Payment is not confirmed yet"); }
    catch (error) { toast.error(error instanceof Error ? error.message : "Could not confirm funding"); }
    finally { setBusy(false); }
  }
  return <section className="space-y-3 border-t border-border pt-4">
    <div className="flex items-center justify-between gap-3"><h3 className="flex items-center gap-2 font-semibold"><Wallet className="h-4 w-4" />Hospital wallet</h3><Badge variant="secondary">₦{balance.toLocaleString("en-NG")}</Badge></div>
    <div className="grid gap-3 sm:grid-cols-2"><div className="space-y-1"><Label htmlFor="wallet-email">Payer email</Label><Input id="wallet-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></div><div className="space-y-1"><Label htmlFor="wallet-amount">Amount ₦</Label><Input id="wallet-amount" type="number" min="100" max="1000000" value={amount} onChange={(e) => setAmount(e.target.value)} /></div></div>
    <div className="flex flex-wrap gap-2"><Button disabled={busy || !email || Number(amount) < 100} onClick={fund}><CreditCard className="h-4 w-4" />Fund wallet</Button>{reference && <Button variant="outline" disabled={busy} onClick={confirm}><RefreshCw className="h-4 w-4" />Confirm funding</Button>}</div>
  </section>;
}