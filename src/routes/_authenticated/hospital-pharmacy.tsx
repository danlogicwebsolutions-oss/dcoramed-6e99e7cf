import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useHospital } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Pill } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { isPaidPrescription } from "@/lib/hospital-display";
import { needsPharmacyVetting, canDispensePrescription } from "@/lib/pharmacy-workflow";
import { PharmacyVettingDialog } from "@/components/hospital/pharmacy-vetting-dialog";
import { DepartmentDashboard } from "@/components/hospital/department-dashboard";
import { ClipboardCheck, Clock3, CheckCircle2, Users } from "lucide-react";
import StaffSessionBanner from "@/components/StaffSessionBanner";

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
  stage: string;
  hospital_patient_id?: string | null;
  patient: { mrn: string; full_name: string; nhis_id: string | null; hmo_name: string | null; hmo_provider: string | null } | null;
};
type Rx = {
  batch_number: string | null; pharmacy_vetted_at: string | null; pharmacy_note: string | null;
  id: string; encounter_id: string; medication: string; dosage: string | null; frequency: string | null;
  duration: string | null; quantity: number | null; instructions: string | null; status: string; unit_price_kobo: number | null;
  release_status: string; amount_due_kobo: number; amount_paid_kobo: number; payer_type: string; copay_percent: number; preauth_code: string | null; route?: string | null;
};

function PharmacyStation() {
  const ctx = useHospital();
  const hospitalId = ctx.hospital?.id ?? null;
  const [rows, setRows] = useState<Encounter[]>([]);
  const [scripts, setScripts] = useState<Rx[]>([]);
  const [tariff, setTariff] = useState<Map<string, number>>(new Map());
  useEffect(() => {
    if (!hospitalId) return;
    void Promise.all([
      supabase.from("hospital_service_prices").select("name, amount_kobo").eq("hospital_id", hospitalId).eq("is_active", true),
      supabase.from("hospital_drugs").select("name, unit_price_kobo").eq("hospital_id", hospitalId).eq("is_active", true),
    ]).then(([sp, dr]) => {
      const m = new Map<string, number>();
      for (const d of dr.data ?? []) if (d.unit_price_kobo != null) m.set(d.name.trim().toLowerCase(), d.unit_price_kobo);
      for (const p of sp.data ?? []) m.set(p.name.trim().toLowerCase(), p.amount_kobo);
      setTariff(m);
    });
  }, [hospitalId]);
  const tariffOf = (rx: { medication: string }) => tariff.get(rx.medication.trim().toLowerCase()) ?? null;
  const [busy, setBusy] = useState<string | null>(null);
  const [tab, setTab] = useState("dashboard");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [vetBatch, setVetBatch] = useState<{ encounter: Encounter; batch: string; items: Rx[] } | null>(null);

  const load = useCallback(async () => {
    if (!hospitalId) return;
    const { data, error } = await supabase
      .from("hospital_prescriptions")
      .select("id, encounter_id, medication, dosage, frequency, duration, quantity, instructions, status, unit_price_kobo, release_status, amount_due_kobo, amount_paid_kobo, payer_type, copay_percent, preauth_code, batch_number, pharmacy_vetted_at, pharmacy_note, route")
      .eq("hospital_id", hospitalId)
      .order("created_at", { ascending: false });
    if (error) { setLoading(false); setLoadError("Could not load prescriptions."); toast.error("Could not load prescriptions. Please retry."); return; }
    const prescriptions = (data ?? []) as Rx[];
    const ids = [...new Set(prescriptions.map((p) => p.encounter_id))];
    if (!ids.length) { setRows([]); setScripts([]); setLoading(false); setLoadError(null); return; }
    const { data: enc, error: encounterError } = await supabase.from("hospital_encounters")
      .select("id, stage, hospital_patient_id, patient:hospital_patients(mrn, full_name, nhis_id, hmo_name, hmo_provider)").eq("hospital_id", hospitalId)
      .in("id", ids).order("created_at", { ascending: false });
    if (encounterError) { setLoading(false); setLoadError("Could not load prescription visits."); toast.error("Could not load prescription visits. Please retry."); return; }
    setRows((enc ?? []) as unknown as Encounter[]);
    setScripts(prescriptions);
    setLoading(false); setLoadError(null);
  }, [hospitalId]);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    if (!hospitalId) return;
    const channel = supabase.channel(`pharmacy-display-${hospitalId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "hospital_prescriptions", filter: `hospital_id=eq.${hospitalId}` }, () => void load())
      .subscribe();
    const timer = setInterval(() => void load(), 30000);
  
  // PHARMACY -> NHIS: Check store, set available + cost, send to NHIS Vetting
  const sendToNhis = async (rx:any) => {
    const avail = prompt(`PHARMACY CHECK - ${rx.medication}\n\nHow many are AVAILABLE in store? (ordered: ${rx.quantity||1})`, String(rx.quantity||1));
    if (avail===null) return;
    const cost = prompt(`Cost price for ${rx.medication} ?\nEnter cost in Naira (e.g. 2500). This is what NHIS will see.`, "");
    if (cost===null) return;
    const note = prompt(`Note for NHIS (optional) - e.g. Available, in stock, alternative available:`, "Available in store");
    const { error } = await supabase.from("hospital_prescriptions").update({
      release_status: "awaiting_nhis_vetting",
      pharmacy_vetted_at: new Date().toISOString(),
      pharmacy_note: `Pharmacy checked: Available ${avail}/${rx.quantity||1} in store. Cost: N${cost}. ${note||""}`,
      unit_price_kobo: cost ? Math.round(Number(cost)*100) : rx.unit_price_kobo,
    } as never).eq("id", rx.id);
    if (error) { alert(error.message); return; }
    alert(`✓ Sent to NHIS Vetting - ${rx.medication} (Available ${avail}, Cost N${cost})\nNHIS Desk can now Approve / Reject it.`);
    window.location.reload();
  };

  return () => { clearInterval(timer); void supabase.removeChannel(channel); };
  }, [hospitalId, load]);
  const visibleScripts = scripts.filter((rx) => tab === "new" ? needsPharmacyVetting(rx) : tab === "paid" ? isPaidPrescription(rx) : !needsPharmacyVetting(rx) && !isPaidPrescription(rx));
  const visibleRows = rows.filter((row) => visibleScripts.some((rx) => rx.encounter_id === row.id));

  async function dispense(item: Rx) {
    if (!hospitalId || busy) return;
    setBusy(item.id);
    try {
      const { data, error } = await supabase.rpc("hms_dispense_prescription", {
        _rx_id: item.id,
        _hospital_id: hospitalId,
      });
      if (error) { toast.error(error.message); return; }
      const result = data as { already_dispensed?: boolean; stock_deducted?: boolean; quantity?: number } | null;
      if (result?.already_dispensed) toast.info("This medication was already dispensed");
      else if (result?.stock_deducted) toast.success(`Medication dispensed · ${result.quantity} deducted from the drug store`);
      else toast.success("Medication dispensed (not found in the drug store, so stock was unchanged)");
      await load();
    } catch {
      toast.error("Could not confirm dispensing. Check the prescription before retrying.");
    } finally {
      setBusy(null);
    }
  }

  async function billRx(item: Rx) {
    if (!hospitalId) return;
    if (tariffOf(item) == null) { toast.error(`No price for ${item.medication} in the hospital tariff. Ask the hospital admin to add it.`); return; }
    setBusy(item.id);
    const { error } = await supabase.rpc("hms_bill_prescription", { _rx_id: item.id, _unit_price_kobo: 0 });
    setBusy(null);
    if (error) { toast.error(error.message); return; }
    toast.success("Bill sent to the cashier");
    await load();
  }

  /** Price every unbilled drug for a patient together and send one combined bill. */
  async function billAll(encounterId: string) {
    if (!hospitalId) return;
    const pending = scripts.filter((s) => s.encounter_id === encounterId && s.release_status === "awaiting_bill" && !needsPharmacyVetting(s) && !["dispensed", "requires_doctor_review", "rejected_nhis"].includes(s.status));
    if (!pending.length) return;
    const priced: { rx: Rx; kobo: number }[] = [];
    const missing: string[] = [];
    for (const rx of pending) { const k = tariffOf(rx); if (k == null) missing.push(rx.medication); else priced.push({ rx, kobo: k }); }
    if (missing.length) { toast.error(`Not in the hospital tariff (ask admin to add): ${missing.join(", ")}`); return; }
    setBusy(encounterId);
    let total = 0;
    for (const { rx, kobo } of priced) {
      const { error } = await supabase.rpc("hms_bill_prescription", { _rx_id: rx.id, _unit_price_kobo: 0 });
      if (error) { setBusy(null); toast.error(`${rx.medication}: ${error.message}`); await load(); return; }
      total += kobo * (rx.quantity && rx.quantity > 0 ? rx.quantity : 1);
    }
    setBusy(null);
    toast.success(`${priced.length} drugs billed together · ₦${(total / 100).toLocaleString()} sent to the cashier`);
    await load();
  }

  async function finishVisit(encounterId: string, patientId: string | null | undefined) {
    if (!hospitalId) return;
    const encRx = scripts.filter((s) => s.encounter_id === encounterId);
    const hasInjection = encRx.some((s) => ["iv", "im", "sc", "infusion"].includes(String(s.route ?? "").toLowerCase()));
    let admitted = false;
    if (patientId) {
      const { data } = await supabase.from("hospital_admissions").select("id").eq("hospital_id", hospitalId).eq("hospital_patient_id", patientId).in("status", ["admitted", "observation"]).limit(1);
      admitted = (data?.length ?? 0) > 0;
    }
    const { error } = await supabase.from("hospital_encounters").update({ stage: "completed", status: "completed" } as never).eq("id", encounterId).eq("hospital_id", hospitalId);
    if (error) { toast.error(error.message); return; }
    if (hasInjection) toast.success("Drugs dispensed · IV/infusion doses sent to Injection & IV");
    else if (admitted) toast.success("Drugs dispensed · patient stays on the admission list for further care");
    else toast.success("Drugs dispensed · visit ended");
    await load();
  }

  return (
    <HospitalPortalShell
      ctx={ctx}
      title="Pharmacy"
      description="Check availability, send private patients to billing and NHIS/HMO patients to vetting, then dispense and finish the visit."
      allowed={["pharmacist"]}
    >
      <StaffSessionBanner />
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
          <TabsTrigger value="new">New prescriptions — need vetting ({scripts.filter(needsPharmacyVetting).length})</TabsTrigger>
          <TabsTrigger value="pending">Pending dispensing ({scripts.filter((rx) => !needsPharmacyVetting(rx) && !isPaidPrescription(rx)).length})</TabsTrigger>
          <TabsTrigger value="paid">Paid / Dispensed ({scripts.filter(isPaidPrescription).length})</TabsTrigger>
        </TabsList>
        <TabsContent value="dashboard" className="mt-5">
          <DepartmentDashboard title="Pharmacy dashboard" loading={loading} error={loadError} onRetry={() => void load()} metrics={[
            { label: "Needs availability check", count: scripts.filter(needsPharmacyVetting).length, detail: "Prescriptions to vet", icon: ClipboardCheck, onOpen: () => setTab("new") },
            { label: "Pending dispensing", count: scripts.filter((rx) => !needsPharmacyVetting(rx) && !isPaidPrescription(rx)).length, detail: "Vetting, billing or release pending", icon: Clock3, onOpen: () => setTab("pending") },
            { label: "Paid / dispensed", count: scripts.filter(isPaidPrescription).length, detail: "Paid prescriptions and dispensing history", icon: CheckCircle2, onOpen: () => setTab("paid") },
            { label: "Patients needing vetting", count: new Set(scripts.filter(needsPharmacyVetting).map((rx) => rx.encounter_id)).size, detail: "Visits with new prescriptions", icon: Users, onOpen: () => setTab("new") },
          ]} tasks={scripts.filter((rx) => rx.status !== "dispensed").slice(0, 6).map((rx) => ({ id: rx.id, title: `${rows.find((e) => e.id === rx.encounter_id)?.patient?.full_name ?? "Patient"} · ${rx.medication}`, detail: needsPharmacyVetting(rx) ? "Availability check pending" : rx.release_status.replaceAll("_", " "), onOpen: () => setTab(needsPharmacyVetting(rx) ? "new" : isPaidPrescription(rx) ? "paid" : "pending") }))} />
        </TabsContent>
        <TabsContent value={tab === "dashboard" ? "worklist" : tab}>
      {visibleRows.length === 0 ? (
        <Card><CardContent className="p-6 text-sm text-muted-foreground">No prescriptions waiting.</CardContent></Card>
      ) : null}
      <div className="space-y-4">
        {visibleRows.map((e) => {
          const items = visibleScripts.filter((s) => s.encounter_id === e.id);
          const allDone = scripts.filter((s) => s.encounter_id === e.id).every((i) => i.status === "dispensed");
          return (
            <Card key={e.id}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Pill className="h-4 w-4 text-primary" />
                  {e.patient?.full_name ?? "Patient"} · {e.patient?.mrn ?? ""}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-sm"><Badge variant="outline">Visit {e.id.slice(0, 8)}</Badge><Badge variant="secondary">{items[0]?.payer_type.toUpperCase()}</Badge><span>{items.length} medicines · ₦{(items.reduce((total, rx) => total + (rx.unit_price_kobo ?? 0) * (rx.quantity ?? 1), 0) / 100).toLocaleString()}</span></div>
                {tab === "new" && [...new Set(items.map((rx) => rx.batch_number || `RX-${rx.encounter_id}`))].map((batch) => <Button key={batch} size="sm" disabled={busy !== null} onClick={() => setVetBatch({ encounter: e, batch, items: items.filter((rx) => (rx.batch_number || `RX-${rx.encounter_id}`) === batch) })}>Vet batch · {batch.slice(0, 20)}</Button>)}
                <ul className="space-y-2">
                  {items.length === 0 ? <li className="text-sm text-muted-foreground">No medication on this visit.</li> : null}
                  {items.map((i) => (
                    <li key={i.id} className="flex flex-wrap items-center justify-between gap-2 rounded border p-3 text-sm">
                      <div>
                        <p className="font-medium">{i.medication} {i.dosage ?? ""} {i.route && i.route !== "oral" ? <Badge variant="outline" className="ml-1 uppercase">{i.route}</Badge> : null}</p>
                        <p className="text-xs text-muted-foreground">
                          {[i.frequency, i.duration, i.quantity ? `Qty ${i.quantity}` : null, i.instructions].filter(Boolean).join(" · ")}
                        </p>
                        <p className="text-xs text-muted-foreground">Unit ₦{((i.unit_price_kobo ?? tariffOf(i) ?? 0) / 100).toLocaleString()} · Amount ₦{(((i.unit_price_kobo ?? tariffOf(i) ?? 0) * (i.quantity ?? 1)) / 100).toLocaleString()}</p>
                      </div>
                      {needsPharmacyVetting(i) ? (<div className="flex flex-col gap-1"><Badge variant="outline">Needs pharmacy availability check</Badge><button onClick={()=>sendToNhis(i)} className="bg-[#0f4c4a] text-white px-3 py-1.5 rounded-lg text-xs font-bold">✓ CHECK STORE & SEND TO NHIS →</button><span className="text-[10px] text-gray-500">Set available + cost, then NHIS can approve</span></div>) : ["requires_doctor_review", "rejected_nhis"].includes(i.status) ? <Badge variant="destructive">{i.pharmacy_note || i.status.replaceAll("_", " ")}</Badge> : i.status === "dispensed" ? (
                        <Badge variant="secondary">Dispensed</Badge>
                      ) : i.release_status === "awaiting_vetting" ? (<div className="flex flex-col gap-1"><Badge className="bg-amber-100 text-amber-800">⏳ Awaiting Pharmacy Check - Check store first</Badge><button onClick={()=>sendToNhis(i)} className="bg-[#0f4c4a] text-white px-3 py-1.5 rounded-lg text-xs font-bold">✓ CHECK STORE & SEND TO NHIS →</button><span className="text-[10px] text-gray-500">Pharmacy sets available + cost, then NHIS can approve</span></div>) : i.release_status === "vetted" ? (
                        <Badge variant="outline">✓ Approved by NHIS · Ready to DISPENSE</Badge>
                      ) : i.release_status === "awaiting_payment" ? (
                        <Badge variant="outline">At cashier · ₦{(i.amount_due_kobo / 100).toLocaleString()}</Badge>
                      ) : i.release_status === "awaiting_bill" ? (
                        <div className="flex items-center gap-2">
                          {i.payer_type === "hmo" ? <Badge variant="outline">HMO co-pay {i.copay_percent}%{i.preauth_code ? ` · ${i.preauth_code}` : ""}</Badge> : null}
                          <Badge variant="outline">{tariffOf(i) == null ? "Not in tariff" : `Tariff ₦${((tariffOf(i) ?? 0) / 100).toLocaleString()}`}</Badge>
                          <Button size="sm" variant="secondary" disabled={busy === i.id} onClick={() => billRx(i)}>Prepare bill</Button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <Badge className={i.release_status === "partial" ? "bg-amber-500 text-white hover:bg-amber-500" : "bg-emerald-600 text-white hover:bg-emerald-600"}>
                            {i.release_status === "partial" ? "PARTIALLY PAID" : i.release_status === "released" ? (i.payer_type === "hmo" ? "HMO APPROVED" : "CLEARED") : "PAID"}
                          </Badge>
                          <Button size="sm" disabled={busy !== null || !canDispensePrescription(i, e.stage)} onClick={() => dispense(i)}>Dispense</Button>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
                {(() => {
                  const toBill = items.filter((i) => i.release_status === "awaiting_bill" && !needsPharmacyVetting(i) && !["dispensed", "requires_doctor_review", "rejected_nhis"].includes(i.status));
                  if (!toBill.length) return null;
                  const est = toBill.reduce((t, i) => {
                    const typed = tariffOf(i) ?? 0;
                    return t + (Number.isFinite(typed) ? typed : 0) * (i.quantity && i.quantity > 0 ? i.quantity : 1);
                  }, 0);
                  return (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-muted p-3 text-sm">
                      <span>{toBill.length} drug{toBill.length > 1 ? "s" : ""} to bill{est > 0 ? ` · est. ₦${(est / 100).toLocaleString()}` : ""}</span>
                      <Button size="sm" disabled={busy === e.id} onClick={() => billAll(e.id)}>Bill all drugs</Button>
                    </div>
                  );
                })()}
                <Button size="sm" disabled={busy !== null || !allDone || e.stage !== "pharmacy"} variant={allDone ? "default" : "outline"} onClick={() => finishVisit(e.id, e.hospital_patient_id)}>
                  Finish visit
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
        </TabsContent>
      </Tabs>
      {vetBatch && hospitalId && <PharmacyVettingDialog key={vetBatch.batch} hospitalId={hospitalId} encounterId={vetBatch.encounter.id} batch={vetBatch.batch} patient={vetBatch.encounter.patient} items={vetBatch.items} onClose={() => setVetBatch(null)} onSaved={load} />}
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
