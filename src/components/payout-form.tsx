import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { Landmark, Loader2, AlertCircle } from "lucide-react";
import { saveProviderPayoutDetails } from "@/lib/payout.functions";
import { listNigerianBanks, resolveBankAccount } from "@/lib/bank.functions";

export const NUBAN_BANKS = [
  { code: "044", name: "Access Bank" },
  { code: "058", name: "Guaranty Trust Bank (GTB)" },
  { code: "057", name: "Zenith Bank" },
  { code: "011", name: "First Bank of Nigeria" },
  { code: "033", name: "United Bank for Africa (UBA)" },
  { code: "070", name: "Fidelity Bank" },
  { code: "232", name: "Sterling Bank" },
  { code: "032", name: "Union Bank" },
  { code: "221", name: "Stanbic IBTC" },
  { code: "215", name: "Unity Bank" },
  { code: "076", name: "Polaris Bank" },
  { code: "214", name: "First City Monument Bank (FCMB)" },
  { code: "035", name: "Wema Bank" },
  { code: "50211", name: "Kuda Microfinance Bank" },
  { code: "999992", name: "Opay Digital Services" },
  { code: "999991", name: "PalmPay" },
  { code: "50515", name: "Moniepoint MFB" },
];

const schema = z.object({
  business_name: z
    .string()
    .trim()
    .min(2, "Enter the account holder or practice name")
    .max(120, "Keep this under 120 characters"),
  bank_code: z.string().trim().min(2, "Select your bank"),
  account_number: z
    .string()
    .trim()
    .regex(/^\d{10}$/u, "NUBAN must be exactly 10 digits"),
});

type Errors = Partial<Record<"business_name" | "bank_code" | "account_number" | "form", string>>;

export function PayoutForm({
  approvalStatus,
  onSaved,
}: {
  /** Provider verification_status — payouts only settle once this is "active". */
  approvalStatus: string | null;
  onSaved?: () => void;
}) {
  const save = useServerFn(saveProviderPayoutDetails);
  const loadBanks = useServerFn(listNigerianBanks);
  const resolveAccount = useServerFn(resolveBankAccount);
  const [banks, setBanks] = useState<{ code: string; name: string }[]>(NUBAN_BANKS);
  const [accountName, setAccountName] = useState<string | null>(null);
  const [resolving, setResolving] = useState(false);
  const [values, setValues] = useState({ business_name: "", bank_code: "", account_number: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);

  // Prefer Paystack's live bank list; fall back to the bundled shortlist.
  useEffect(() => {
    let cancelled = false;
    loadBanks()
      .then((list) => { if (!cancelled && Array.isArray(list) && list.length) setBanks(list as any); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  // Confirm the account holder's name as soon as we have a bank + full NUBAN.
  useEffect(() => {
    setAccountName(null);
    if (!values.bank_code || !/^\d{10}$/u.test(values.account_number)) return;
    let cancelled = false;
    setResolving(true);
    resolveAccount({ data: { bank_code: values.bank_code, account_number: values.account_number } })
      .then((r: any) => {
        if (cancelled) return;
        setAccountName(r.accountName);
        setErrors((prev) => ({ ...prev, account_number: undefined }));
        setValues((prev) => (prev.business_name ? prev : { ...prev, business_name: r.accountName }));
      })
      .catch((err: any) => {
        if (!cancelled) setErrors((prev) => ({ ...prev, account_number: err?.message ?? "We couldn't verify that account number." }));
      })
      .finally(() => { if (!cancelled) setResolving(false); });
    return () => { cancelled = true; };
  }, [values.bank_code, values.account_number]);

  const rejected = approvalStatus === "rejected";
  const pending = approvalStatus !== "active" && !rejected;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErrors({});
    const parsed = schema.safeParse(values);
    if (!parsed.success) {
      const next: Errors = {};
      for (const issue of parsed.error.issues) {
        next[issue.path[0] as keyof Errors] = issue.message;
      }
      setErrors(next);
      return;
    }
    if (rejected) {
      setErrors({ form: "Your provider application was rejected, so payout details cannot be saved. Contact support to appeal." });
      return;
    }

    setBusy(true);
    try {
      const bankName = banks.find((b) => b.code === parsed.data.bank_code)?.name;
      const res = await save({ data: { ...parsed.data, bank_name: bankName } });
      toast.success(
        `Bank verified — ${res.accountName}. Your payout share is ${res.providerSharePercent}% of each consultation.`,
      );
      onSaved?.();
    } catch (err: any) {
      const message = err?.message ?? "We couldn't verify that account. Check the details and try again.";
      // Surface bank-specific failures on the field that caused them.
      if (/account|nuban/i.test(message)) setErrors({ account_number: message });
      else if (/bank/i.test(message)) setErrors({ bank_code: message });
      else setErrors({ form: message });
      toast.error(message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-4 space-y-4" noValidate>
      <div className="flex items-center gap-2 text-sm font-semibold text-primary">
        <Landmark className="h-4 w-4 text-accent" /> Payout bank details
      </div>

      {pending && (
        <p className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-muted-foreground">
          You can save your bank details now. Settlements only begin once an
          administrator approves your credentials.
        </p>
      )}
      {rejected && (
        <p className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive">
          Your application was rejected. Payout details are locked until the
          decision is overturned — contact support.
        </p>
      )}

      <div>
        <Label htmlFor="payout-business-name">Account holder / practice name</Label>
        <Input
          id="payout-business-name"
          name="business_name"
          value={values.business_name}
          onChange={(e) => setValues({ ...values, business_name: e.target.value })}
          aria-invalid={!!errors.business_name}
          aria-describedby={errors.business_name ? "payout-business-name-error" : undefined}
          placeholder="Dr. Amaka Obi Clinic"
        />
        <FieldError id="payout-business-name-error" message={errors.business_name} />
      </div>

      <div>
        <Label htmlFor="payout-bank">Bank</Label>
        <Select
          value={values.bank_code}
          onValueChange={(v) => setValues({ ...values, bank_code: v })}
        >
          <SelectTrigger
            id="payout-bank"
            aria-label="Bank"
            aria-invalid={!!errors.bank_code}
            aria-describedby={errors.bank_code ? "payout-bank-error" : undefined}
          >
            <SelectValue placeholder="Select your bank" />
          </SelectTrigger>
          <SelectContent>
            {banks.map((b) => (
              <SelectItem key={b.code} value={b.code}>{b.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <FieldError id="payout-bank-error" message={errors.bank_code} />
      </div>

      <div>
        <Label htmlFor="payout-account-number">NUBAN account number</Label>
        <Input
          id="payout-account-number"
          name="account_number"
          inputMode="numeric"
          maxLength={10}
          value={values.account_number}
          onChange={(e) =>
            setValues({ ...values, account_number: e.target.value.replace(/\D/gu, "").slice(0, 10) })
          }
          aria-invalid={!!errors.account_number}
          aria-describedby={errors.account_number ? "payout-account-number-error" : undefined}
          placeholder="0123456789"
        />
        <FieldError id="payout-account-number-error" message={errors.account_number} />
        {resolving && (
          <p className="mt-1 text-xs text-muted-foreground flex items-center gap-1.5">
            <Loader2 className="h-3.5 w-3.5 animate-spin" /> Checking this account with the bank…
          </p>
        )}
        {accountName && !resolving && (
          <p className="mt-1 text-xs text-accent font-medium">Account confirmed: {accountName}</p>
        )}
      </div>

      {errors.form && (
        <p role="alert" className="text-xs text-destructive flex items-start gap-1.5">
          <AlertCircle className="h-3.5 w-3.5 mt-0.5 shrink-0" /> {errors.form}
        </p>
      )}

      <Button type="submit" disabled={busy || rejected} className="btn-gradient rounded-xl">
        {busy ? <><Loader2 className="h-4 w-4 animate-spin" /> Verifying with your bank…</> : "Save & verify bank account"}
      </Button>
    </form>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-1 text-xs text-destructive flex items-start gap-1.5">
      <AlertCircle className="h-3.5 w-3.5 mt-0.5 shrink-0" /> {message}
    </p>
  );
}