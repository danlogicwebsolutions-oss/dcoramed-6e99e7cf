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
type Edit = { quantity: string; unit: string; stock_status: string; substitute: string };
export function PharmacyVettingDialog({ hospitalId, encounterId, batch, patient, items, onClose, onSaved }: {
  hospitalId: string; encounterId: string; batch: string;
  patient: { full_name: string; mrn: string; nhis_id?: string | null; hmo_name?: string | null; hmo_provider?: string | null } | null;
  items: VettingRx[]; onClose: () => void; onSaved: () => Promise<void>;
}) {
  const [drugs, setDrugs] = useState<Drug[] | null>(null);
  const [edits, setEdits] = useState<Record<string, Edit>>({});
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  async function load() {
    setError(false);
    const result = await supabase.from("hospital_drugs").select("name, stock_on_hand, unit_price_kobo").eq("hospital_id", hospitalId).eq("is_active", true);
    if (result.error) { setError(true); return; }
    const store = result.data ?? [];
    setDrugs(store);
    setEdits(Object.fromEntries(items.map((rx) => {
      const d = store.find((v) => v.name.trim().toLowerCase() === rx.medication.trim().toLowerCase());
      return [rx.id, { quantity: String(rx.quantity ?? 1), unit: String((rx.unit_price_kobo ?? d?.unit_price_kobo ?? 0) / 100), stock_status: !d || d.stock_on_hand <= 0 ? "out_of_stock" : d.stock_on_hand < (rx.quantity ?? 1) ? "low_stock" : "available", substitute: "" }];
    })));
  }
  const set = (id: string, field: keyof Edit, value: string) => setEdits((s) => ({ ...s, [id]: { ...s[id], [field]: value } }));
  async function save() {
    if (busy || !drugs) return;
    const values = items.map((rx) => ({ id: rx.id, quantity: Number(edits[rx.id]?.quantity), unit_price_kobo: Math.round(Number(edits[rx.id]?.unit) * 100), stock_status: edits[rx.id]?.stock_status ?? "", substitute: edits[rx.id]?.substitute ?? "" }));
    if (values.some((v) => !Number.isInteger(v.quantity) || v.quantity < 1 || !Number.isFinite(v.unit_price_kobo) || v.unit_price_kobo < 0)) return toast.error("Enter positive whole quantities and valid prices");
    setBusy(true);
    try {
      let sent = 0; let backToDoctor = 0;
      for (const v of values) {
        const isAvailable = ["available", "low_stock"].includes(v.stock_status);
        if (isAvailable) {
          const { error } = await supabase.rpc("hms_pharmacy_send_to_nhis", { _hospital_id: hospitalId, _id: v.id, _qty: v.quantity, _unit_price_kobo: v.unit_price_kobo, _note: `Pharmacy checked: ${v.stock_status} - Available ${v.quantity} in store. Cost: N${(v.unit_price_kobo/100).toLocaleString()}. ${v.substitute ? `Substitute: ${v.substitute}. ` : ""}${notes || ""}` });
          if (error) throw error;
          sent++;
        } else {
          const { error } = await supabase.rpc("hms_pharmacy_return_to_doctor", { _hospital_id: hospitalId, _id: v.id, _stock_status: v.stock_status, _substitute: v.substitute || "", _note: notes || "" });
          if (error) throw error;
          backToDoctor++;
        }
      }
      toast.success(`Pharmacy check done. ${sent} sent to NHIS Vetting, ${backToDoctor} sent back to Doctor (out of stock).`);
      await onSaved(); onClose();
    } catch (e: any) {
      toast.error(e.message || "Failed to send to NHIS");
    }
    setBusy(false);
  }
  const insured = items.some((rx) => ["nhis", "hmo"].includes(rx.payer_type));
  const total = items.reduce((t, rx) => ["available", "low_stock"].includes(edits[rx.id]?.stock_status) ? t + Number(edits[rx.id]?.quantity || 0) * Number(edits[rx.id]?.unit || 0) : t, 0);
  return <Dialog open onOpenChange={(open) => { if (!open && !busy) onClose(); }}><DialogContent className="max-w-5xl max-h-[85vh] overflow-y-auto" onOpenAutoFocus={() => { void load(); }}>
    <DialogHeader><DialogTitle>Pharmacy Check — Send to NHIS Vetting</DialogTitle><DialogDescription>{patient?.full_name} · {patient?.mrn} · {batch}</DialogDescription></DialogHeader>
    <div className="flex flex-wrap gap-3 text-sm"><Badge variant="secondary">{items[0]?.payer_type.toUpperCase()}</Badge><span>NHIS ID: {patient?.nhis_id || "—"}</span><span>HMO: {patient?.hmo_name || patient?.hmo_provider || "—"}</span></div>
    {error ? <Button variant="outline" onClick={load}>Retry stock check</Button> : !drugs ? <p>Loading drug stock…</p> : <Table><TableHeader><TableRow>{["Drug / dose", "Frequency / duration", "Ordered", "Stock", "Quantity", "Availability", "Unit ₦"].map((v) => <TableHead key={v}>{v}</TableHead>)}</TableRow></TableHeader><TableBody>{items.map((rx) => {
      const d = drugs.find((v) => v.name.trim().toLowerCase() === rx.medication.trim().toLowerCase());
      const edit = edits[rx.id];
      return <TableRow key={rx.id}><TableCell>{rx.medication}<p className="text-muted-foreground">{rx.dosage}</p></TableCell><TableCell>{rx.frequency}<p>{rx.duration}</p></TableCell><TableCell>{rx.quantity ?? 1}</TableCell><TableCell>{d?.stock_on_hand ?? 0}</TableCell><TableCell><Input className="w-20" aria-label={`Quantity ${rx.medication}`} type="number" min="1" max={rx.quantity ?? 1} value={edit?.quantity ?? ""} onChange={(e) => set(rx.id, "quantity", e.target.value)} /></TableCell><TableCell><select className="rounded border bg-background p-2" aria-label={`Stock status ${rx.medication}`} value={edit?.stock_status ?? "out_of_stock"} onChange={(e) => set(rx.id, "stock_status", e.target.value)}><option value="available">Available</option><option value="low_stock">Low stock · {d?.stock_on_hand ?? 0}</option><option value="out_of_stock">Out of stock</option><option value="substitute">Substitute proposed</option></select>{edit?.stock_status === "substitute" && <Input aria-label={`Substitute ${rx.medication}`} placeholder="Suggested substitute" value={edit.substitute} onChange={(e) => set(rx.id, "substitute", e.target.value)} />}</TableCell><TableCell><Input className="w-24" aria-label={`Unit price ${rx.medication}`} type="number" min="0" value={edit?.unit ?? ""} onChange={(e) => set(rx.id, "unit", e.target.value)} /></TableCell></TableRow>;
    })}</TableBody></Table>}
    <Textarea aria-label="Vetting notes" placeholder="Vetting notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
    <div className="flex flex-wrap items-center justify-between gap-3"><strong>Total available medicines ₦{total.toLocaleString()}</strong><Button disabled={!drugs || busy} onClick={save}>{insured ? "CHECK STORE & SEND TO NHIS VETTING →" : "Vet & send to billing"}</Button></div>
  </DialogContent></Dialog>;
}