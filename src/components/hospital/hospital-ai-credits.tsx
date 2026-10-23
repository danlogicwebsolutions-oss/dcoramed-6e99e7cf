import { useCallback, useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Sparkles, RefreshCw, CreditCard } from "lucide-react";
import { getHospitalAiBalance, startHospitalAiTopup, verifyHospitalAiTopup } from "@/lib/hospital-ai.functions";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export async function resolveHospitalAiId(hospitalId: string): Promise<string> {
  const { data: hospital, error: lookupError } = await supabase
    .from("hospitals").select("id").eq("id", hospitalId).maybeSingle();
  if (lookupError) throw lookupError;
  if (hospital) return hospital.id;

  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError) throw authError;
  if (!user) throw new Error("Sign in to load hospital AI credits.");

  const { data: owned, error: ownerError } = await supabase
    .from("hospitals").select("id").eq("owner_user_id", user.id).maybeSingle();
  if (ownerError) throw ownerError;
  if (!owned) throw new Error("No hospital linked to your account.");
  return owned.id;
}

export function useHospitalAiCredits(hospitalId: string) {
  const getBalance = useServerFn(getHospitalAiBalance);
  const [balance, setBalance] = useState<Awaited<ReturnType<typeof getHospitalAiBalance>> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [resolvedId, setResolvedId] = useState(hospitalId);

  const refresh = useCallback(async () => {
    try {
      const realId = await resolveHospitalAiId(hospitalId);
      setResolvedId(realId);
      setBalance(await getBalance({ data: { hospitalId: realId } })); 
      setError(null); 
    }
    catch { setBalance(null); setError("Could not load AI credits."); }
  }, [hospitalId, getBalance]);

  useEffect(() => {
    setBalance(null); void refresh();
    const channel = supabase.channel(`ai-credits-${resolvedId}-${crypto.randomUUID()}`).on("postgres_changes", { event: "*", schema: "public", table: "hospital_ai_accounts", filter: `hospital_id=eq.${resolvedId}` }, () => void refresh()).subscribe();
    const interval = window.setInterval(() => void refresh(), 30000);
    return () => { window.clearInterval(interval); void supabase.removeChannel(channel); };
  }, [resolvedId, refresh]);
  return { balance, error, refresh, resolvedId };
}

export function HospitalAiCredits({ hospitalId, compact = false }: { hospitalId: string; compact?: boolean }) {
  const { balance, error, refresh, resolvedId } = useHospitalAiCredits(hospitalId);
  const start = useServerFn(startHospitalAiTopup);
  const verify = useServerFn(verifyHospitalAiTopup);
  const [credits, setCredits] = useState("10");
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState<{ reference: string; units: number; amount_kobo: number; status: string }[]>([]);
  const [historyError, setHistoryError] = useState(false);
  
  const loadHistory = useCallback(async () => {
    const result = await supabase.from("hospital_ai_topups").select("reference,units,amount_kobo,status").eq("hospital_id", resolvedId).order("created_at", { ascending: false }).limit(10);
    setHistoryError(Boolean(result.error)); if (!result.error) setPending(result.data ?? []);
  }, [resolvedId]);

  const confirm = useCallback(async (reference: string) => {
    setBusy(true);
    try { await verify({ data: { hospitalId: resolvedId, reference } }); await Promise.all([refresh(), loadHistory()]); toast.success("Payment verified. Hospital AI credits updated."); const url = new URL(window.location.href); url.searchParams.delete("ai_reference"); window.history.replaceState(null, "", url); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Payment verification failed. Please retry."); }
    finally { setBusy(false); }
  }, [resolvedId, verify, refresh, loadHistory]);

  useEffect(() => {
    if (compact) return;
    void loadHistory();
    const reference = new URL(window.location.href).searchParams.get("ai_reference");
    if (reference?.startsWith("DCAI-")) void confirm(reference);
  }, [compact, loadHistory, confirm]);

  const checkout = async () => {
    setBusy(true);
    try { const result = await start({ data: { hospitalId: resolvedId, credits: Number(credits), origin: window.location.origin } }); window.location.assign(result.url); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Could not start payment."); setBusy(false); }
  };

  return <section className="mb-6 space-y-4 border-y border-border py-5">
    <div className="flex items-center justify-between gap-4"><h2 className="flex items-center gap-2 text-lg font-semibold"><Sparkles className="h-5 w-5 text-primary" />Hospital AI credits</h2><Button variant="ghost" size="icon" aria-label="Refresh AI credits" onClick={() => void refresh()}><RefreshCw className="h-4 w-4" /></Button></div>
    {error ? <p role="alert" className="text-destructive">{error}</p> : <div className="grid gap-4 sm:grid-cols-3">{[{ label: "Available credits", value: balance?.balance }, { label: "Total funded", value: balance?.funded }, { label: "Credits used", value: balance?.used }].map(item => <div key={item.label}><p className="text-sm text-muted-foreground">{item.label}</p><p className="text-2xl font-semibold">{item.value ?? "—"}</p></div>)}</div>}
    <p className="text-sm text-muted-foreground">₦500 per credit · 0.5 credits per successful review · No charge for unsuccessful reviews</p>
    {balance?.blockedReason && <p role="alert" className="text-destructive">{balance.blockedReason}</p>}
    {!compact && <><div className="flex flex-wrap items-end gap-3"><div className="space-y-2"><Label htmlFor="ai-credit-quantity">Credits to purchase</Label><Input id="ai-credit-quantity" type="number" min={1} max={10000} step={1} value={credits} onChange={e => setCredits(e.target.value)} /></div><Button disabled={busy || !Number.isInteger(Number(credits)) || Number(credits) < 1 || Number(credits) > 10000} onClick={() => void checkout()}><CreditCard className="h-4 w-4" />{busy ? "Processing…" : `Pay ₦${(Number(credits) * 500).toLocaleString("en-NG")} with Paystack`}</Button></div><p className="text-sm text-muted-foreground">Paid directly to D-Coramed. Separate from patient and hospital treatment wallets.</p>
    {historyError ? <p role="alert" className="text-destructive">Could not load credit purchases.</p> : <ul className="divide-y divide-border">{pending.map(row => <li key={row.reference} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"><span>{row.units / 2} credits · ₦{(row.amount_kobo / 100).toLocaleString("en-NG")} · {row.status === "paid" ? "Paid" : "Awaiting payment"}</span>{row.status !== "paid" && <Button variant="outline" size="sm" disabled={busy} onClick={() => void confirm(row.reference)}>Verify payment</Button>}</li>)}</ul>}</>}
  </section>;
}
