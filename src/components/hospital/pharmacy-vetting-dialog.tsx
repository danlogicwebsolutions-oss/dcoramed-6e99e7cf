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

// CORRECT LOGIC: Drug vs Service
// Drug -> check hospital_drugs
// Lab / Radiology / Ultrasound / Consultation / Service -> check hospital_price_list / hospital_nhis_price_list / hospital_service_prices / hospital_hmo_tariffs
// NEVER ask for Ultrasound in drug store
const SERVICE_WORDS = ["lab", "radiology", "consult", "scan", "ultrasound", "x-ray", "xray", "ct ", "mri", "ecg", "test", "screening", "procedure", "physiotherapy", "dressing"];
function isServiceName(name: string) {
  const n = name.toLowerCase();
  return SERVICE_WORDS.some((w) => n.includes(w));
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

  async function load() {
    setError(false);
    try {
      const payer = String(items[0]?.payer_type || "private").toLowerCase();

      // 1. DRUGS - hospital_drugs only
      const drugRes = await supabase.from("hospital_drugs").select("name, stock_on_hand, unit_price_kobo").eq("hospital_id", hospitalId).eq("is_active", true);
      if (drugRes.error) throw drugRes.error;
      const store = (drugRes.data ?? []) as Drug[];
      setDrugs(store);

      // 2. SERVICES - all price lists, patient's tariff first
      const svc: ServicePrice[] = [];
      const pushSvc = (name: string, price_kobo: number, source: string, category: string) => {
        if (!name) return;
        const key = name.trim().toLowerCase();
        if (!svc.some((s) => s.name.toLowerCase() === key)) svc.push({ name: name.trim(), price_kobo, source, category });
      };

      // Hospital price list - services (Lab / Radiology / Consultation) - price_kobo
      const hp = await supabase.from("hospital_price_list").select("name, price_kobo, category").eq("hospital_id", hospitalId);
      for (const r of (hp.data ?? []) as any[]) pushSvc(r.name, Number(r.price_kobo) || 0, "hospital_price_list", r.category || "Service");

      // Hospital service prices
      const sp = await supabase.from("hospital_service_prices").select("name, amount_kobo").eq("hospital_id", hospitalId).eq("is_active", true);
      for (const r of (sp.data ?? []) as any[]) pushSvc(r.name, Number(r.amount_kobo) || 0, "hospital_service_prices", "Service");

      // Hospital NHIS price list - service_name, nhis_price / private_price in NAIRA -> kobo
      const hnp = await supabase.from("hospital_nhis_price_list").select("service_name, nhis_price, private_price, category").eq("hospital_id", hospitalId);
      for (const r of (hnp.data ?? []) as any[]) {
        const naira = payer === "nhis" ? (r.nhis_price ?? r.private_price) : (r.private_price ?? r.nhis_price);
        pushSvc(r.service_name, Math.round(Number(naira || 0) * 100), "hospital_nhis_price_list", r.category || "Service");
      }

      // NHIS global tariffs - DRUGS, but also used for services if name matches
      const nhis = await supabase.from("nhis_tariffs").select("drug, price").eq("hospital_id", hospitalId);
      for (const r of (nhis.data ?? []) as any[]) pushSvc(r.drug, Math.round(Number(r.price || 0) * 100), "nhis_tariffs", "Drug");

      // HMO tariffs - name, price (naira)
      const hmo = await supabase.from("hmo_tariffs").select("name, price, category").eq("hospital_id", hospitalId);
      for (const r of (hmo.data ?? []) as any[]) pushSvc(r.name, Math.round(Number(r.price || 0) * 100), "hmo_tariffs", r.category || "Drug");

      // Hospital HMO tariffs - item_name, amount_kobo (already kobo) - THIS HMO only if we know it
      const hh = await supabase.from("hospital_hmo_tariffs").select("item_name, amount_kobo, category, hmo_id").eq("hospital_id", hospitalId);
      for (const r of (hh.data ?? []) as any[]) pushSvc(r.item_name, Number(r.amount_kobo) || 0, "hospital_hmo_tariffs", r.category || "Drug");

      setServices(svc);

      // 3. Build edits - Drug vs Service
      setEdits(Object.fromEntries(items.map((rx) => {
        const key = rx.medication.trim().toLowerCase();
        const isService = isServiceName(rx.medication);
        if (isService) {
          // SERVICE: NEVER check hospital_drugs. Check service price list.
          const s = svc.find((v) => v.name.toLowerCase() === key);
          const unitKobo = rx.unit_price_kobo ?? s?.price_kobo ?? 0;
          return [rx.id, { quantity: String(rx.quantity ?? 1), unit: String(unitKobo / 100), stock_status: s ? "available" : "out_of_stock", substitute: "" }];
        } else {
          // DRUG: check hospital_drugs, fallback to tariff price if not in store
          const d = store.find((v) => v.name.trim().toLowerCase() === key);
          const svcPrice = svc.find((v) => v.name.toLowerCase() === key);
          const unitKobo = rx.unit_price_kobo ?? d?.unit_price_kobo ?? svcPrice?.price_kobo ?? 0;
          const stockStatus = !d ? (svcPrice ? "available" : "out_of_stock") : d.stock_on_hand <= 0 ? "out_of_stock" : d.stock_on_hand < (rx.quantity ?? 1) ? "low_stock" : "available";
          return [rx.id, { quantity: String(rx.quantity ?? 1), unit: String(unitKobo / 100), stock_status: stockStatus, substitute: "" }];
        }
      })));
    } catch {
      setError(true);
    }
  }

  const set = (id: string, field: keyof Edit, value: string) => setEdits((s) => ({ ...s, [id]: { ...s[id], [field]: value } }));

  async function save() {
    if (busy || !drugs) return;
    const values = items.map((rx) => ({ id: rx.id, quantity: Number(edits[rx.id]?.quantity), unit_price_kobo: Math.round(Number(edits[rx.id]?.unit) * 100), stock_status: edits[rx.id]?.stock_status ?? "", substitute: edits[rx.id]?.substitute ?? "" }));
    if (values.some((v) => !Number.isInteger(v.quantity) || v.quantity < 1 || !Number.isFinite(v.unit_price_kobo) || v.unit_price_kobo < 0)) return toast.error("Enter positive whole quantities and valid prices");
    // Services that are not in ANY price list -> block with correct message, not drug store message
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
      toast.success(insured ? `Pharmacy check done. ${sent} sent to NHIS Desk for approval, ${backToDoctor} sent back to Doctor (out of stock).` : `Pharmacy check done. ${sent} sent to Cashier for payment, ${backToDoctor} sent back to Doctor (out of stock).`);
      await onSaved(); onClose();
    } catch (e: any) {
      toast.error(e.message || "Failed to complete pharmacy check");
    }
    setBusy(false);
  }

  const insured = items.some((rx) => ["nhis", "hmo", "nhia"].includes(String(rx.payer_type || "").toLowerCase()));
  const total = items.reduce((t, rx) => ["available", "low_stock"].includes(edits[rx.id]?.stock_status) ? t + Number(edits[rx.id]?.quantity || 0) * Number(edits[rx.id]?.unit || 0) : t, 0);
  return <Dialog open onOpenChange={(open) => { if (!open && !busy) onClose(); }}><DialogContent className="max-w-5xl max-h-[85vh] overflow-y-auto" onOpenAutoFocus={() => { void load(); }}>
    <DialogHeader><DialogTitle>{insured ? "Pharmacy Check — Send to NHIS Vetting" : "Pharmacy Check — Send to Cashier"}</DialogTitle><DialogDescription>{patient?.full_name} · {patient?.mrn} · {batch}</DialogDescription></DialogHeader>
    <div className="flex flex-wrap gap-3 text-sm"><Badge variant="secondary">{items[0]?.payer_type.toUpperCase()}</Badge><span>NHIS ID: {patient?.nhis_id || "—"}</span><span>HMO: {patient?.hmo_name || patient?.hmo_provider || "—"}</span></div>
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
    <div className="flex flex-wrap items-center justify-between gap-3"><strong>Total available medicines ₦{total.toLocaleString()}</strong><Button disabled={!drugs || busy} onClick={save}>{insured ? "CHECK STORE & SEND TO NHIS VETTING →" : "Vet & send to billing"}</Button></div>
  </DialogContent></Dialog>;
}
