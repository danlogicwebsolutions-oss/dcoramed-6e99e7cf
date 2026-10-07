import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useHospital } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Pill } from "lucide-react";

export const Route = createFileRoute("/_authenticated/hospital-pharmacy")({
  head: () => ({
    meta: [
      { title: "Hospital Pharmacy — D-Coramed" },
      { name: "description", content: "Hospital pharmacy station: view doctor prescriptions per visit, dispense medication and send the patient to billing." },
      { property: "og:title", content: "Hospital Pharmacy — D-Coramed" },
      { property: "og:description", content: "Dispense prescriptions and close out the patient visit." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PharmacyStation,
});

type Encounter = {
  id: string;
  patient: { mrn: string; full_name: string } | null;
};
type Rx = {
  id: string; encounter_id: string; medication: string; dosage: string | null; frequency: string | null;
  duration: string | null; quantity: number | null; instructions: string | null; status: string; unit_price_kobo: number | null;
  release_status: string; amount_due_kobo: number; amount_paid_kobo: number; payer_type: string; copay_percent: number; preauth_code: string | null;
};

function PharmacyStation() {
  const ctx = useHospital();
  const { user } = useAuth();
  const hospitalId = ctx.hospital?.id ?? null;
  const [rows, setRows] = useState<Encounter[]>([]);
  const [scripts, setScripts] = useState<Rx[]>([]);
  const [prices, setPrices] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!hospitalId) return;
    const { data: enc } = await supabase
      .from("hospital_encounters")
      .select("id, patient:hospital_patients(mrn, full_name)")
      .eq("hospital_id", hospitalId)
      .eq("status", "open")
      .eq("stage", "pharmacy")
      .order("created_at");
    const list = (enc ?? []) as unknown as Encounter[];
    setRows(list);
    const ids = list.map((e) => e.id);
    if (ids.length === 0) { setScripts([]); return; }
    const { data } = await supabase
      .from("hospital_prescriptions")
      .select("id, encounter_id, medication, dosage, frequency, duration, quantity, instructions, status, unit_price_kobo, release_status, amount_due_kobo, amount_paid_kobo, payer_type, copay_percent, preauth_code")
      .in("encounter_id", ids)
      .order("created_at");
    setScripts((data ?? []) as Rx[]);
  }, [hospitalId]);

  useEffect(() => { void load(); }, [load]);

  async function dispense(item: Rx) {
    if (!hospitalId) return;
    setBusy(item.id);
    // Match the prescription against the hospital drug store so dispensing
    // deducts stock automatically and keeps inventory accounting accurate.
    const { data: drug } = await supabase
      .from("hospital_drugs")
      .select("id, unit_price_kobo, stock_on_hand")
      .eq("hospital_id", hospitalId)
      .eq("is_active", true)
      .ilike("name", item.medication.trim())
      .maybeSingle();

    const typedPrice = prices[item.id] ? Math.round(Number(prices[item.id]) * 100) : null;
    const price =
      typedPrice !== null && Number.isFinite(typedPrice)
        ? typedPrice
        : (drug?.unit_price_kobo ?? item.unit_price_kobo);

    const { error } = await supabase.from("hospital_prescriptions").update({
      status: "dispensed",
      dispensed_by: user?.id ?? null,
      dispensed_at: new Date().toISOString(),
      unit_price_kobo: typeof price === "number" && Number.isFinite(price) ? price : undefined,
    }).eq("id", item.id);
    if (error) { setBusy(null); toast.error(error.message); return; }

    const qty = item.quantity && item.quantity > 0 ? item.quantity : 1;
    if (drug) {
      const { error: moveErr } = await supabase.from("hospital_stock_movements").insert({
        hospital_id: hospitalId,
        drug_id: drug.id,
        direction: "out",
        quantity: qty,
        unit_value_kobo: typeof price === "number" && Number.isFinite(price) ? price : drug.unit_price_kobo,
        reason: "dispensed",
        reference: `RX-${item.id.slice(0, 8)}`,
        recorded_by: user?.id ?? null,
      });
      if (moveErr) toast.warning(`Dispensed, but stock was not deducted: ${moveErr.message}`);
      else toast.success(`Medication dispensed · ${qty} deducted from the drug store`);
    } else {
      toast.success("Medication dispensed (not found in the drug store, so stock was unchanged)");
    }
    setBusy(null);
    await load();
  }

  async function billRx(item: Rx) {
    if (!hospitalId) return;
    let kobo = prices[item.id] ? Math.round(Number(prices[item.id]) * 100) : NaN;
    if (!Number.isFinite(kobo)) {
      const { data: drug } = await supabase.from("hospital_drugs").select("unit_price_kobo, stock_on_hand")
        .eq("hospital_id", hospitalId).eq("is_active", true).ilike("name", item.medication.trim()).maybeSingle();
      if (drug && (drug.stock_on_hand ?? 0) < (item.quantity ?? 1)) toast.warning("Stock is lower than the quantity prescribed");
      kobo = drug?.unit_price_kobo ?? NaN;
    }
    if (!Number.isFinite(kobo)) { toast.error("Enter a unit price (not found in the drug store)"); return; }
    setBusy(item.id);
    const { error } = await supabase.rpc("hms_bill_prescription", { _rx_id: item.id, _unit_price_kobo: kobo });
    setBusy(null);
    if (error) { toast.error(error.message); return; }
    toast.success("Bill sent to the cashier");
    await load();
  }

  /** Price every unbilled drug for a patient together and send one combined bill. */
  async function billAll(encounterId: string) {
    if (!hospitalId) return;
    const pending = scripts.filter((s) => s.encounter_id === encounterId && s.release_status === "awaiting_bill" && s.status !== "dispensed");
    if (!pending.length) return;
    const { data: drugs } = await supabase.from("hospital_drugs").select("name, unit_price_kobo, stock_on_hand")
      .eq("hospital_id", hospitalId).eq("is_active", true);
    const byName = new Map((drugs ?? []).map((d) => [d.name.trim().toLowerCase(), d]));
    const priced: { rx: Rx; kobo: number }[] = [];
    const missing: string[] = [];
    for (const rx of pending) {
      const typed = prices[rx.id] ? Math.round(Number(prices[rx.id]) * 100) : NaN;
      const d = byName.get(rx.medication.trim().toLowerCase());
      const kobo = Number.isFinite(typed) ? typed : (d?.unit_price_kobo ?? NaN);
      if (!Number.isFinite(kobo)) missing.push(rx.medication); else priced.push({ rx, kobo });
      if (d && (d.stock_on_hand ?? 0) < (rx.quantity ?? 1)) toast.warning(`Low stock: ${rx.medication}`);
    }
    if (missing.length) { toast.error(`Enter a unit price for: ${missing.join(", ")}`); return; }
    setBusy(encounterId);
    let total = 0;
    for (const { rx, kobo } of priced) {
      const { error } = await supabase.rpc("hms_bill_prescription", { _rx_id: rx.id, _unit_price_kobo: kobo });
      if (error) { setBusy(null); toast.error(`${rx.medication}: ${error.message}`); await load(); return; }
      total += kobo * (rx.quantity && rx.quantity > 0 ? rx.quantity : 1);
    }
    setBusy(null);
    toast.success(`${priced.length} drugs billed together · ₦${(total / 100).toLocaleString()} sent to the cashier`);
    await load();
  }

  async function toBilling(encounterId: string) {
    const { error } = await supabase.from("hospital_encounters").update({ stage: "billing" }).eq("id", encounterId);
    if (error) { toast.error(error.message); return; }
    toast.success("Patient sent to billing");
    await load();
  }

  return (
    <HospitalPortalShell
      ctx={ctx}
      title="Pharmacy"
      description="Dispense what the doctor prescribed for each visit, then hand the patient over to billing."
      allowed={["pharmacist"]}
    >
      {rows.length === 0 ? (
        <Card><CardContent className="p-6 text-sm text-muted-foreground">No prescriptions waiting.</CardContent></Card>
      ) : null}
      <div className="space-y-4">
        {rows.map((e) => {
          const items = scripts.filter((s) => s.encounter_id === e.id);
          const allDone = items.length > 0 && items.every((i) => i.status === "dispensed");
          return (
            <Card key={e.id}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Pill className="h-4 w-4 text-primary" />
                  {e.patient?.full_name ?? "Patient"} · {e.patient?.mrn ?? ""}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <ul className="space-y-2">
                  {items.length === 0 ? <li className="text-sm text-muted-foreground">No medication on this visit.</li> : null}
                  {items.map((i) => (
                    <li key={i.id} className="flex flex-wrap items-center justify-between gap-2 rounded border p-3 text-sm">
                      <div>
                        <p className="font-medium">{i.medication} {i.dosage ?? ""}</p>
                        <p className="text-xs text-muted-foreground">
                          {[i.frequency, i.duration, i.quantity ? `Qty ${i.quantity}` : null, i.instructions].filter(Boolean).join(" · ")}
                        </p>
                      </div>
                      {i.status === "dispensed" ? (
                        <Badge variant="secondary">Dispensed</Badge>
                      ) : i.release_status === "awaiting_vetting" ? (
                        <Badge variant="outline">Waiting for NHIS vetting</Badge>
                      ) : i.release_status === "vetted" ? (
                        <Badge variant="outline">Approved by NHIS · waiting for billing officer / front desk</Badge>
                      ) : i.release_status === "awaiting_payment" ? (
                        <Badge variant="outline">At cashier · ₦{(i.amount_due_kobo / 100).toLocaleString()}</Badge>
                      ) : i.release_status === "awaiting_bill" ? (
                        <div className="flex items-center gap-2">
                          {i.payer_type === "hmo" ? <Badge variant="outline">HMO co-pay {i.copay_percent}%{i.preauth_code ? ` · ${i.preauth_code}` : ""}</Badge> : null}
                          <Input className="w-28" inputMode="decimal" placeholder="Unit ₦" value={prices[i.id] ?? ""}
                            onChange={(ev) => setPrices({ ...prices, [i.id]: ev.target.value })} />
                          <Button size="sm" variant="secondary" disabled={busy === i.id} onClick={() => billRx(i)}>Prepare bill</Button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <Badge className={i.release_status === "partial" ? "bg-amber-500 text-white hover:bg-amber-500" : "bg-emerald-600 text-white hover:bg-emerald-600"}>
                            {i.release_status === "partial" ? "PARTIALLY PAID" : i.release_status === "released" ? (i.payer_type === "hmo" ? "HMO APPROVED" : "CLEARED") : "PAID"}
                          </Badge>
                          <Button size="sm" disabled={busy === i.id} onClick={() => dispense(i)}>Dispense</Button>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
                {(() => {
                  const toBill = items.filter((i) => i.release_status === "awaiting_bill" && i.status !== "dispensed");
                  if (!toBill.length) return null;
                  const est = toBill.reduce((t, i) => {
                    const typed = prices[i.id] ? Number(prices[i.id]) * 100 : (i.unit_price_kobo ?? 0);
                    return t + (Number.isFinite(typed) ? typed : 0) * (i.quantity && i.quantity > 0 ? i.quantity : 1);
                  }, 0);
                  return (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-muted p-3 text-sm">
                      <span>{toBill.length} drug{toBill.length > 1 ? "s" : ""} to bill{est > 0 ? ` · est. ₦${(est / 100).toLocaleString()}` : ""}</span>
                      <Button size="sm" disabled={busy === e.id} onClick={() => billAll(e.id)}>Bill all drugs</Button>
                    </div>
                  );
                })()}
                <Button size="sm" variant={allDone ? "default" : "outline"} onClick={() => toBilling(e.id)}>
                  Send to billing
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
      {(() => {
        const owing = scripts.filter((s) => s.release_status === "partial" && s.status !== "dispensed" || (s.release_status === "partial" && s.amount_paid_kobo < s.amount_due_kobo));
        if (!owing.length) return null;
        const bal = owing.reduce((t, s) => t + (s.amount_due_kobo - s.amount_paid_kobo), 0);
        return (
          <div role="alert" className="fixed bottom-4 right-4 z-30 max-w-xs rounded-lg border border-amber-400 bg-amber-50 p-3 text-sm text-amber-900 shadow-lg">
            <p className="font-semibold">Outstanding balance ₦{(bal / 100).toLocaleString()}</p>
            <ul className="mt-1 text-xs">{owing.map((s) => <li key={s.id}>{s.medication}: ₦{((s.amount_due_kobo - s.amount_paid_kobo) / 100).toLocaleString()} owed</li>)}</ul>
          </div>
        );
      })()}
    </HospitalPortalShell>
  );
}
