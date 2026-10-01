import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2 } from "lucide-react";

type Price = { code: string; name: string; category: string; amount_kobo: number };
export type IntakeInvoice = { id: string; status: string; total_kobo: number };

const naira = (k: number) => `₦${(k / 100).toLocaleString("en-NG", { minimumFractionDigits: 2 })}`;

/** Registration + consultation bill raised at reception from the admin's fixed price list. */
export function IntakeBill({
  hospitalId, encounterId, userId, invoice, isNewPatient, onChange,
}: {
  hospitalId: string; encounterId: string; userId: string | null;
  invoice: IntakeInvoice | undefined; isNewPatient: boolean; onChange: () => void;
}) {
  const [prices, setPrices] = useState<Price[]>([]);
  const [reg, setReg] = useState<string>(isNewPatient ? "registration" : "none");
  const [consult, setConsult] = useState<string>("consultation");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void supabase.from("hospital_service_prices").select("code, name, category, amount_kobo")
      .eq("hospital_id", hospitalId).eq("is_active", true).order("sort_order")
      .then(({ data }) => setPrices((data ?? []) as Price[]));
  }, [hospitalId]);

  const regs = prices.filter((p) => p.category === "registration");
  const consults = prices.filter((p) => p.category === "consultation");
  const picked = [reg, consult].map((c) => prices.find((p) => p.code === c)).filter(Boolean) as Price[];
  const total = picked.reduce((s, p) => s + p.amount_kobo, 0);

  async function raise() {
    if (!picked.length) return toast.error("Choose at least one fee");
    setBusy(true);
    const { data: inv, error } = await supabase.from("hospital_invoices").insert({
      hospital_id: hospitalId, encounter_id: encounterId, issued_by: userId, invoice_kind: "intake", total_kobo: total,
    }).select("id").single();
    if (error || !inv) { setBusy(false); return toast.error(error?.message ?? "Could not raise bill"); }
    const { error: itemErr } = await supabase.from("hospital_invoice_items").insert(
      picked.map((p) => ({ hospital_id: hospitalId, invoice_id: inv.id, description: p.name, quantity: 1, unit_price_kobo: p.amount_kobo, category: p.category })),
    );
    setBusy(false);
    if (itemErr) return toast.error(itemErr.message);
    toast.success("Bill raised — collect payment before vitals");
    onChange();
  }

  async function pay(method: string) {
    if (!invoice) return;
    setBusy(true);
    const { error } = await supabase.from("hospital_invoices").update({
      status: "paid", amount_paid_kobo: invoice.total_kobo, payment_method: method, paid_at: new Date().toISOString(),
    }).eq("id", invoice.id);
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success("Payment received — patient can go to vitals");
    onChange();
  }

  if (invoice) {
    return invoice.status === "paid" ? (
      <Badge className="bg-emerald-600 text-white hover:bg-emerald-600">Paid {naira(invoice.total_kobo)}</Badge>
    ) : (
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="outline">Due {naira(invoice.total_kobo)}</Badge>
        {["cash", "transfer", "pos"].map((m) => (
          <Button key={m} size="sm" variant="outline" disabled={busy} onClick={() => void pay(m)}>
            {m === "pos" ? "POS" : m[0].toUpperCase() + m.slice(1)}
          </Button>
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Select value={reg} onValueChange={setReg}>
        <SelectTrigger className="h-8 w-48"><SelectValue placeholder="Registration" /></SelectTrigger>
        <SelectContent>
          <SelectItem value="none">No registration fee</SelectItem>
          {regs.map((p) => <SelectItem key={p.code} value={p.code}>{p.name} · {naira(p.amount_kobo)}</SelectItem>)}
        </SelectContent>
      </Select>
      <Select value={consult} onValueChange={setConsult}>
        <SelectTrigger className="h-8 w-52"><SelectValue placeholder="Consultation" /></SelectTrigger>
        <SelectContent>
          {consults.map((p) => <SelectItem key={p.code} value={p.code}>{p.name} · {naira(p.amount_kobo)}</SelectItem>)}
        </SelectContent>
      </Select>
      <Button size="sm" variant="secondary" disabled={busy} onClick={() => void raise()}>
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Raise bill {naira(total)}
      </Button>
    </div>
  );
}
