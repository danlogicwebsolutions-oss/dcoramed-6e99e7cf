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
      .select("id, encounter_id, medication, dosage, frequency, duration, quantity, instructions, status, unit_price_kobo")
      .in("encounter_id", ids)
      .order("created_at");
    setScripts((data ?? []) as Rx[]);
  }, [hospitalId]);

  useEffect(() => { void load(); }, [load]);

  async function dispense(item: Rx) {
    setBusy(item.id);
    const price = prices[item.id] ? Math.round(Number(prices[item.id]) * 100) : item.unit_price_kobo;
    const { error } = await supabase.from("hospital_prescriptions").update({
      status: "dispensed",
      dispensed_by: user?.id ?? null,
      dispensed_at: new Date().toISOString(),
      unit_price_kobo: typeof price === "number" && Number.isFinite(price) ? price : undefined,
    }).eq("id", item.id);
    setBusy(null);
    if (error) { toast.error(error.message); return; }
    toast.success("Medication dispensed");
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
                      ) : (
                        <div className="flex items-center gap-2">
                          <Input
                            className="w-28"
                            inputMode="decimal"
                            placeholder="Price ₦"
                            value={prices[i.id] ?? ""}
                            onChange={(ev) => setPrices({ ...prices, [i.id]: ev.target.value })}
                          />
                          <Button size="sm" disabled={busy === i.id} onClick={() => dispense(i)}>Dispense</Button>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
                <Button size="sm" variant={allDone ? "default" : "outline"} onClick={() => toBilling(e.id)}>
                  Send to billing
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </HospitalPortalShell>
  );
}
