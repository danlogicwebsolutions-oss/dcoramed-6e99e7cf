import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

export type VettingRx = { id: string; medication: string; dosage: string | null; frequency: string | null; duration: string | null; quantity: number | null; unit_price_kobo: number | null; payer_type: string };
type Drug = { name: string; stock_on_hand: number; unit_price_kobo: number };
type ServicePrice = { name: string; price_kobo: number; source: string; category: string };
type Edit = { quantity: string; unit: string; stock_status: string; substitute: string };

const SERVICE_WORDS = ["lab", "radiology", "consult", "scan", "ultrasound", "x-ray", "xray", "ct ", "mri", "ecg", "test", "screening", "procedure", "physiotherapy", "dressing"];
function isServiceName(name: string) {
  const n = name.toLowerCase();
  return SERVICE_WORDS.some((w) => n.includes(w));
}

// ROUTING RULE - DO NOT CHANGE:
// NHIS -> Cashier (10% co-pay) -> Dispense after paid
// PRIVATE -> Cashier (100% full) -> Dispense after paid
// HMO -> NHIS Desk (vetting) -> Dispense after approved, NO cashier
function getRoute(payer: string): 'CASHIER_10' | 'CASHIER_100' | 'NHIS_DESK' {
  const p = payer.toLowerCase();
  if (p === 'nhis' || p === 'nhia') return 'CASHIER_10';
  if (p === 'hmo') return 'NHIS_DESK';
  return 'CASHIER_100';
}

export function PharmacyVettingDialog({ hospitalId, encounterId, batch, patient, items, onClose, onSaved }: {
  hospitalId: string; encounterId: string; batch: string;
  patient: { full_name: string; mrn: string; nhis_id?: string | null; hmo_name?: string | null; hmo_provider?: string | null } | null;
  items: VettingRx[]; onClose: () => void; onSaved: () => Promise<void>;
}) {
  const [drugs, setDrugs] = useState<Drug[] | null>(null);
  const [services, setServices] = useState<ServicePrice[]>([]);
  const [edits, setEdits] = useState<Record<string, Edit>>({});
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  const payerRaw = String(items[0]?.payer_type || "private");
  const payer = payerRaw.toLowerCase();
  const route = getRoute(payer);
  const isHmo = route === 'NHIS_DESK';
  const isNhis = route === 'CASHIER_10';

  async function load() {
    setError(false);
    try {
      const drugRes = await supabase.from("hospital_drugs").select("name, stock_on_hand, unit_price_kobo").eq("hospital_id", hospitalId).eq("is_active", true);
      if (drugRes.error) throw drugRes.error;
      const store = (drugRes.data ?? []) as Drug[];
      setDrugs(store);
      const svc: ServicePrice[] = [];
      const pushSvc = (name: string, price_kobo: number, source: string, category: string) => {
        if (!name) return;
        const key = name.trim().toLowerCase();
        if (!svc.some((s) => s.name.toLowerCase() === key)) svc.push({ name: name.trim(), price_kobo, source, category });
      };
      const hp = await supabase.from("hospital_price_list").select("name, price_kobo, category").eq("hospital_id", hospitalId);
      for (const r of (hp.data ?? []) as any[]) pushSvc(r.name, Number(r.price_kobo) || 0, "hospital_price_list", r.category || "Service");
      const sp = await supabase.from("hospital_service_prices").select("name, amount_kobo").eq("hospital_id", hospitalId).eq("is_active", true);
      for (const r of (sp.data ?? []) as any[]) pushSvc(r.name, Number(r.amount_kobo) || 0, "hospital_service_prices", "Service");
      const hnp = await supabase.from("hospital_nhis_price_list").select("service_name, nhis_price, private_price, category").eq("hospital_id", hospitalId);
      for (const r of (hnp.data ?? []) as any[]) {
        const naira = payer === "nhis" ? (r.nhis_price ?? r.private_price) : (r.private_price ?? r.nhis_price);
        pushSvc(r.service_name, Math.round(Number(naira || 0) * 100), "hospital_nhis_price_list", r.category || "Service");
      }
      const nhis = await supabase.from("nhis_tariffs").select("drug, price").eq("hospital_id", hospitalId);
      for (const r of (nhis.data ?? []) as any[]) pushSvc(r.drug, Math.round(Number(r.price || 0) * 100), "nhis_tariffs", "Drug");
      const hmo = await supabase.from("hmo_tariffs").select("name, price, category").eq("hospital_id", hospitalId);
      for (const r of (hmo.data ?? []) as any[]) pushSvc(r.name, Math.round(Number(r.price || 0) * 100), "hmo_tariffs", r.category || "Drug");
      const hh = await supabase.from("hospital_hmo_tariffs").select("item_name, amount_kobo, category, hmo_id").eq("hospital_id", hospitalId);
      for (const r of (hh.data ?? []) as any[]) pushSvc(r.item_name, Number(r.amount_kobo) || 0, "hospital_hmo_tariffs", r.category || "Drug");
      setServices(svc);
      setEdits(Object.fromEntries(items.map((rx) => {
        const key = rx.medication.trim().toLowerCase();
        const isService = isServiceName(rx.medication);
        if (isService) {
          const s = svc.find((v) => v.name.toLowerCase() === key);
          const unitKobo = rx.unit_price_kobo ?? s?.price_kobo ?? 0;
          return [rx.id, { quantity: String(rx.quantity ?? 1), unit: String(unitKobo / 100), stock_status: s ? "available" : "out_of_stock", substitute: "" }];
        } else {
          const d = store.find((v) => v.name.trim().toLowerCase() === key);
          const svcPrice = svc.find((v) => v.name.toLowerCase() === key);
          const unitKobo = rx.unit_price_kobo ?? d?.unit_price_kobo ?? svcPrice?.price_kobo ?? 0;
          const stockStatus = !d ? (svcPrice ? "available" : "out_of_stock") : d.stock_on_hand <= 0 ? "out_of_stock" : d.stock_on_hand < (rx.quantity ?? 1) ? "low_stock" : "available";
          return [rx.id, { quantity: String(rx.quantity ?? 1), unit: String(unitKobo / 100), stock_status: stockStatus, substitute: "" }];
        }
      })));
    } catch { setError(true); }
  }

  const set = (id: string, field: keyof Edit, value: string) => setEdits((s) => ({ ...s, [id]: { ...s[id], [field]: value } }));

  async function save() {
    if (busy || !drugs) return;
    const values = items.map((rx) => ({ id: rx.id, quantity: Number(edits[rx.id]?.quantity), unit_price_kobo: Math.round(Number(edits[rx.id]?.unit) * 100), stock_status: edits[rx.id]?.stock_status ?? "", substitute: edits[rx.id]?.substitute ?? "" }));
    if (values.some((v) => !Number.isInteger(v.quantity) || v.quantity < 1 || !Number.isFinite(v.unit_price_kobo) || v.unit_price_kobo < 0)) return toast.error("Enter positive whole quantities and valid prices");
    const missingServices = items.filter((rx) => isServiceName(rx.medication) && edits[rx.id]?.stock_status === "out_of_stock");
    if (missingServices.length) return toast.error(`Not in tariff (ask admin to add): ${missingServices.map((r) => r.medication).join(", ")}`);
    setBusy(true);
    try {
      const { error } = await supabase.rpc("hms_vet_pharmacy_batch", {
        _hospital_id: hospitalId, _encounter_id: encounterId,
        _batch_number: batch, _items: values, _notes: notes,
      });
      if (error) throw error;
      const sent = values.filter((v) => ["available", "low_stock"].includes(v.stock_status)).length;
      const backToDoctor = values.length - sent;

      // ROUTE AFTER VETTING
      if (isHmo) {
        // HMO: NO invoice, NO cashier. Goes to NHIS Desk queue for vetting -> then dispense
        toast.success(`Pharmacy check done. ${sent} sent to NHIS Desk for HMO vetting, ${backToDoctor} back to Doctor. No payment needed - HMO covers.`);
      } else if (isNhis) {
        // NHIS: Create co-pay invoice = 10% of vetted total, so Cashier sees it
        const fullKobo = values.filter(v => ["available","low_stock"].includes(v.stock_status)).reduce((sum, v) => sum + v.quantity * v.unit_price_kobo, 0);
        const copayKobo = Math.round(fullKobo * 0.10);
        await supabase.from("hospital_invoices").insert({
          hospital_id: hospitalId, encounter_id: encounterId,
          total_kobo: copayKobo, amount_paid_kobo: 0, status: "unpaid",
          payer_type: "nhis", notes: `NHIS co-pay 10% of ₦${(fullKobo/100).toLocaleString()} for batch ${batch}. Full: ₦${(fullKobo/100).toLocaleString()} | Patient pays: ₦${(copayKobo/100).toLocaleString()} | NHIS covers 90%. ${notes}`,
        });
        toast.success(`Pharmacy check done. Sent to Cashier — Patient pays 10% co-pay ₦${(copayKobo/100).toLocaleString()} (of ₦${(fullKobo/100).toLocaleString()}). ${backToDoctor} back to Doctor.`);
      } else {
        // PRIVATE: Create full invoice, so Cashier sees it
        const fullKobo = values.filter(v => ["available","low_stock"].includes(v.stock_status)).reduce((sum, v) => sum + v.quantity * v.unit_price_kobo, 0);
        await supabase.from("hospital_invoices").insert({
          hospital_id: hospitalId, encounter_id: encounterId,
          total_kobo: fullKobo, amount_paid_kobo: 0, status: "unpaid",
          payer_type: "private", notes: `Private - full payment for batch ${batch}. ${notes}`,
        });
        toast.success(`Pharmacy check done. Sent to Cashier — Patient pays FULL ₦${(fullKobo/100).toLocaleString()}. ${backToDoctor} back to Doctor.`);
      }
      await onSaved(); onClose();
    } catch (e: any) {
      toast.error(e.message || "Failed to complete pharmacy check");
    }
    setBusy(false);
  }

  // Totals
  const fullTotal = items.reduce((t, rx) => ["available", "low_stock"].includes(edits[rx.id]?.stock_status) ? t + Number(edits[rx.id]?.quantity || 0) * Number(edits[rx.id]?.unit || 0) : t, 0);
  const patientPays = isNhis ? fullTotal * 0.10 : isHmo ? 0 : fullTotal;
  const title = isHmo ? "Pharmacy Check — Send to NHIS Desk (HMO Vetting)" : isNhis ? "Pharmacy Check — Send to Cashier (NHIS 10% Co-pay)" : "Pharmacy Check — Send to Cashier (Private Full Payment)";
  const buttonLabel = isHmo ? "CHECK STORE & SEND TO NHIS DESK →" : isNhis ? "VET & SEND TO CASHIER — 10% CO-PAY →" : "VET & SEND TO CASHIER — FULL PAYMENT →";

  return <Dialog open onOpenChange={(open) => { if (!open && !busy) onClose(); }}><DialogContent className="max-w-5xl max-h-[85vh] overflow-y-auto" onOpenAutoFocus={() => { void load(); }}>
    <DialogHeader><DialogTitle>{title}</DialogTitle><DialogDescription>{patient?.full_name} · {patient?.mrn} · {batch}</DialogDescription></DialogHeader>
    <div className="flex flex-wrap gap-3 text-sm"><Badge variant="secondary">{payerRaw.toUpperCase()}</Badge><span>NHIS ID: {patient?.nhis_id || "—"}</span><span>HMO: {patient?.hmo_name || patient?.hmo_provider || "—"}</span></div>

    {/* ROUTE BANNER - so pharmacy never sends to wrong place */}
    <div className={`rounded-xl p-3 text-xs font-bold ${isHmo ? 'bg-purple-50 border border-purple-200 text-purple-800' : isNhis ? 'bg-emerald-50 border border-emerald-200 text-emerald-800' : 'bg-blue-50 border border-blue-200 text-blue-800'}`}>
      {isHmo && <>🟣 HMO ROUTE: Pharmacy → NHIS Desk for vetting → Dispense. NO cashier, NO payment from patient.</>}
      {isNhis && <>🟢 NHIS ROUTE: Pharmacy → Cashier (patient pays 10% co-pay) → Dispense after paid. NHIS covers 90%.</>}
      {!isHmo && !isNhis && <>🔵 PRIVATE ROUTE: Pharmacy → Cashier (patient pays 100% in full) → Dispense after paid.</>}
    </div>

    {error ? <Button variant="outline" onClick={load}>Retry stock check</Button> : !drugs ? <p>Loading drug stock…</p> : <Table><TableHeader><TableRow>{["Drug / Service", "Frequency / duration", "Ordered", "Stock / Price List", "Quantity", "Availability", "Unit ₦"].map((v) => <TableHead key={v}>{v}</TableHead>)}</TableRow></TableHeader><TableBody>{items.map((rx) => {
      const key = rx.medication.trim().toLowerCase();
      const isService = isServiceName(rx.medication);
      const d = drugs.find((v) => v.name.trim().toLowerCase() === key);
      const s = services.find((v) => v.name.toLowerCase() === key);
      const edit = edits[rx.id];
      const stockLabel = isService ? (s ? `In ${s.source}` : "Not in tariff") : String(d?.stock_on_hand ?? 0);
      return <TableRow key={rx.id}><TableCell>{rx.medication}{isService ? <Badge variant="outline" className="ml-2">Service</Badge> : <p className="text-muted-foreground">{rx.dosage}</p>}</TableCell><TableCell>{rx.frequency}<p>{rx.duration}</p></TableCell><TableCell>{rx.quantity ?? 1}</TableCell><TableCell>{stockLabel}</TableCell><TableCell><Input className="w-20" aria-label={`Quantity ${rx.medication}`} type="number" min="1" max={rx.quantity ?? 1} value={edit?.quantity ?? ""} onChange={(e) => set(rx.id, "quantity", e.target.value)} /></TableCell><TableCell><select className="rounded border bg-background p-2" aria-label={`Stock status ${rx.medication}`} value={edit?.stock_status ?? "out_of_stock"} onChange={(e) => set(rx.id, "stock_status", e.target.value)}><option value="available">Available</option><option value="low_stock">Low stock · {d?.stock_on_hand ?? 0}</option><option value="out_of_stock">Out of stock</option><option value="substitute">Substitute proposed</option></select>{edit?.stock_status === "substitute" && <Input aria-label={`Substitute ${rx.medication}`} placeholder="Suggested substitute" value={edit.substitute} onChange={(e) => set(rx.id, "substitute", e.target.value)} />}</TableCell><TableCell><Input className="w-24" aria-label={`Unit price ${rx.medication}`} type="number" min="0" value={edit?.unit ?? ""} onChange={(e) => set(rx.id, "unit", e.target.value)} /></TableCell></TableRow>;
    })}</TableBody></Table>}
    <Textarea aria-label="Vetting notes" placeholder="Vetting notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="text-sm">
        <div>Full total: <strong>₦{fullTotal.toLocaleString()}</strong></div>
        {isNhis && <div>Patient pays (10% co-pay): <strong className="text-emerald-700">₦{patientPays.toLocaleString()}</strong> <span className="text-slate-500">• NHIS covers ₦{(fullTotal - patientPays).toLocaleString()}</span></div>}
        {isHmo && <div>Patient pays: <strong>₦0</strong> <span className="text-slate-500">• HMO covers full after NHIS Desk vetting</span></div>}
        {!isHmo && !isNhis && <div>Patient pays (100%): <strong>₦{patientPays.toLocaleString()}</strong></div>}
      </div>
      <Button disabled={!drugs || busy} onClick={save}>{buttonLabel}</Button>
    </div>
  </DialogContent></Dialog>;
}
