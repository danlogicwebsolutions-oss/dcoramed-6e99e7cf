import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2 } from "lucide-react";

type Price = { code: string; name: string; category: string; amount_kobo: number };
export type IntakeInvoice = { id: string; status: string; total_kobo: number; amount_paid_kobo?: number };

const naira = (k: number) => `₦${(k / 100).toLocaleString("en-NG", { minimumFractionDigits: 2 })}`;

/** Registration + consultation bill raised at reception from the admin's fixed price list. */
export function IntakeBill({
  hospitalId, encounterId, patientId, userId, invoice, isNewPatient, onChange,
}: {
  hospitalId: string; encounterId: string; patientId: string; userId: string | null;
  invoice: IntakeInvoice | undefined; isNewPatient: boolean; onChange: () => void;
}) {
  const [extras, setExtras] = useState<string[]>([]);
  const [validUntil, setValidUntil] = useState<Date | null>(null);
  const [prices, setPrices] = useState<Price[]>([]);
  const [reg, setReg] = useState<string>(isNewPatient ? "registration" : "none");
  const [consult, setConsult] = useState<string>("consultation");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void supabase.from("hospital_service_prices").select("code, name, category, amount_kobo")
      .eq("hospital_id", hospitalId).eq("is_active", true).order("sort_order")
      .then(({ data }) => setPrices((data ?? []) as Price[]));
  }, [hospitalId]);

  // Monthly consultation rule: a consultation paid within the hospital's
  // validity window (default 30 days) is not charged again.
  useEffect(() => {
    void (async () => {
      const [{ data: h }, { data: encs }] = await Promise.all([
        supabase.from("hospitals").select("consult_validity_days").eq("id", hospitalId).maybeSingle(),
        supabase.from("hospital_encounters").select("id").eq("hospital_id", hospitalId).eq("hospital_patient_id", patientId).neq("id", encounterId),
      ]);
      const days = h?.consult_validity_days ?? 30;
      const ids = (encs ?? []).map((e) => e.id);
      if (!ids.length) return;
      const since = new Date(Date.now() - days * 86400000).toISOString();
      const { data: invs } = await supabase.from("hospital_invoices")
        .select("id, paid_at, hospital_invoice_items(category)")
        .eq("hospital_id", hospitalId).in("encounter_id", ids).eq("status", "paid").gte("paid_at", since).order("paid_at", { ascending: false });
      const hit = (invs ?? []).find((i: any) => (i.hospital_invoice_items ?? []).some((it: any) => it.category === "consultation" || it.category === "specialist"));
      if (hit?.paid_at) {
        setValidUntil(new Date(new Date(hit.paid_at).getTime() + days * 86400000));
        setConsult("none");
      }
    })();
  }, [hospitalId, patientId, encounterId]);

  const regs = prices.filter((p) => p.category === "registration" || p.category === "extra");
  const consults = prices.filter((p) => p.category === "consultation" || p.category === "specialist");
  const addOns = prices.filter((p) => p.category === "extra" || p.category === "specialist");
  const picked = [reg, consult, ...extras].map((c) => prices.find((p) => p.code === c)).filter(Boolean) as Price[];
  const total = picked.reduce((s, p) => s + p.amount_kobo, 0);

  async function raise() {
    setBusy(true);
    const free = picked.length === 0;
    const { data: inv, error } = await supabase.from("hospital_invoices").insert({
      hospital_id: hospitalId, encounter_id: encounterId, issued_by: userId, invoice_kind: "intake", total_kobo: total,
      ...(free ? { status: "paid", amount_paid_kobo: 0, payment_method: "waived", paid_at: new Date().toISOString() } : {}),
    }).select("id").single();
    if (free && inv) { setBusy(false); toast.success("Consultation still valid — no charge"); onChange(); return; }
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
    const { error } = await supabase.rpc("hms_record_invoice_collection", { _hospital_id: hospitalId, _invoice_id: invoice.id, _amount_kobo: invoice.total_kobo - (invoice.amount_paid_kobo ?? 0), _method: method });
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
    <div className="space-y-2">
    {validUntil ? (
      <Badge variant="outline" className="border-emerald-600 text-emerald-700">
        Consultation valid until {validUntil.toLocaleDateString("en-NG")} — no consultation fee
      </Badge>
    ) : null}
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
          <SelectItem value="none">No consultation fee</SelectItem>
          {consults.map((p) => <SelectItem key={p.code} value={p.code}>{p.name} · {naira(p.amount_kobo)}</SelectItem>)}
        </SelectContent>
      </Select>
      <Button size="sm" variant="secondary" disabled={busy} onClick={() => void raise()}>
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} {total === 0 ? "Clear (no charge)" : `Raise bill ${naira(total)}`}
      </Button>
    </div>
    {addOns.length ? (
      <details className="text-xs">
        <summary className="cursor-pointer text-muted-foreground">Extra registrations & specialist consultations{extras.length ? ` (${extras.length})` : ""}</summary>
        <div className="mt-2 grid gap-1 sm:grid-cols-2">
          {addOns.map((p) => (
            <label key={p.code} className="flex items-center gap-2">
              <input type="checkbox" checked={extras.includes(p.code)}
                onChange={(e) => setExtras((x) => e.target.checked ? [...x, p.code] : x.filter((c) => c !== p.code))} />
              <span>{p.name} · {naira(p.amount_kobo)}</span>
            </label>
          ))}
        </div>
      </details>
    ) : null}
    </div>
  );
}
