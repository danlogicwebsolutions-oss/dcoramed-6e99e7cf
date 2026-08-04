import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, AlertCircle, Landmark, ShieldCheck, Wallet } from "lucide-react";
import { PayoutForm } from "@/components/payout-form";
import { Button } from "@/components/ui/button";
import { useServerFn } from "@tanstack/react-start";
import { verifyMyPayoutAccount } from "@/lib/payout.functions";
import { toast } from "sonner";

type Provider = {
  verification_status: string | null;
  paystack_subaccount_code: string | null;
  bank_name: string | null;
  bank_code: string | null;
  nuban_account_number: string | null;
};

export function PayoutReadiness({ userId }: { userId: string }) {
  const [p, setP] = useState<Provider | null>(null);
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  const [checking, setChecking] = useState(false);
  const verifyPayout = useServerFn(verifyMyPayoutAccount);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data } = await supabase
        .from("providers")
        .select("verification_status, paystack_subaccount_code, bank_name, bank_code, nuban_account_number")
        .eq("user_id", userId)
        .maybeSingle();
      if (!cancelled) {
        setP((data as Provider) ?? null);
        setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [userId, reloadKey]);

  if (loading || !p) return null;

  const approved = p.verification_status === "active";
  const bankSaved = !!p.nuban_account_number && !!p.bank_code;
  const subaccountReady = !!p.paystack_subaccount_code;
  const allReady = approved && bankSaved && subaccountReady;

  return (
    <section aria-labelledby="payout-readiness-title" className="glass-panel rounded-2xl p-5">
      <div className="flex items-center gap-2 mb-3">
        <Wallet className="h-5 w-5 text-accent" />
        <h2 id="payout-readiness-title" className="font-semibold text-primary">Payout Readiness</h2>
        {allReady ? (
          <Badge className="bg-accent text-accent-foreground ml-auto">Ready</Badge>
        ) : (
          <Badge variant="outline" className="ml-auto">Action needed</Badge>
        )}
      </div>
      <ul className="space-y-2 text-sm">
        <StatusRow ok={approved} icon={<ShieldCheck className="h-4 w-4" />}
          label="Admin approval"
          detail={approved ? "Verified provider" : p.verification_status === "rejected" ? "Rejected — contact support" : "Pending review"} />
        <StatusRow ok={bankSaved} icon={<Landmark className="h-4 w-4" />}
          label="Bank details"
          detail={bankSaved ? `${p.bank_name ?? p.bank_code} • ${maskAcct(p.nuban_account_number ?? "")}` : "Add NUBAN in your profile"} />
        <StatusRow ok={subaccountReady} icon={<CheckCircle2 className="h-4 w-4" />}
          label="Paystack subaccount"
          detail={subaccountReady ? p.paystack_subaccount_code! : "Created on approval"} />
      </ul>
      {!bankSaved && (
        <PayoutForm
          approvalStatus={p.verification_status}
          onSaved={() => setReloadKey((k) => k + 1)}
        />
      )}
      {bankSaved && !subaccountReady && (
        <p className="mt-3 text-xs text-muted-foreground">
          Bank details saved. Re-submit them if settlement has not activated within 24 hours.
        </p>
      )}
      {subaccountReady && (
        <Button
          className="mt-3" size="sm" variant="outline" disabled={checking}
          onClick={async () => {
            setChecking(true);
            try {
              const r = await verifyPayout({});
              (r.live ? toast.success : toast.error)(r.message);
              if (r.cleared) setReloadKey((k) => k + 1);
            } catch (e) {
              toast.error(e instanceof Error ? e.message : "Verification failed");
            } finally { setChecking(false); }
          }}
        >
          {checking ? "Checking with Paystack…" : "Verify payout account"}
        </Button>
      )}
    </section>
  );
}

function StatusRow({ ok, icon, label, detail }: { ok: boolean; icon: React.ReactNode; label: string; detail: string }) {
  return (
    <li className="flex items-start gap-3 rounded-lg border border-border/60 p-3">
      <div className={`mt-0.5 ${ok ? "text-accent" : "text-muted-foreground"}`}>{icon}</div>
      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium text-foreground">{label}</div>
        <div className="text-xs text-muted-foreground truncate">{detail}</div>
      </div>
      {ok ? <CheckCircle2 className="h-4 w-4 text-accent" /> : <AlertCircle className="h-4 w-4 text-amber-500" />}
    </li>
  );
}

function maskAcct(n: string) {
  if (n.length < 4) return "••••";
  return `••••${n.slice(-4)}`;
}