import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Download, FilePlus2 } from "lucide-react";
import { toast } from "sonner";

type Invoice = { id: string; invoice_number: string; encounter_id: string; payer_type: string; total_kobo: number; nhis_covered_kobo: number; status: string; claim_batch_id: string | null };
type Price = { id: string; service_name: string; nhis_price: number; private_price: number; is_nhis_covered: boolean; requires_approval: boolean };
const money = (k: number) => `₦${(k / 100).toLocaleString("en-NG")}`;
const csvCell = (value: unknown) => `"${String(value ?? "").replace(/^[=+@-]/, "'$&").replaceAll('"', '""')}"`;
export function NhisClaims({ hospitalId, jobRole }: { hospitalId: string; jobRole: string | null }) {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [prices, setPrices] = useState<Price[]>([]);
  const [visits, setVisits] = useState<{ id: string; encounter_number: string | null }[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [visit, setVisit] = useState(""); const [priceId, setPriceId] = useState("");
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    const [i, p, e] = await Promise.all([
      supabase.from("hospital_invoices").select("id, invoice_number, encounter_id, payer_type, total_kobo, nhis_covered_kobo, status, claim_batch_id").eq("hospital_id", hospitalId).eq("payer_type", "nhis").order("created_at", { ascending: false }),
      supabase.from("hospital_nhis_price_list").select("id, service_name, nhis_price, private_price, is_nhis_covered, requires_approval").eq("hospital_id", hospitalId).order("service_name"),
      supabase.from("hospital_encounters").select("id, encounter_number").eq("hospital_id", hospitalId).eq("payer_type", "nhis").eq("status", "open"),
    ]);
    if (i.error || p.error || e.error) { toast.error("Could not load NHIS billing"); return; }
    setInvoices(i.data as Invoice[]); setPrices(p.data as Price[]); setVisits(e.data ?? []);
  }, [hospitalId]);
  useEffect(() => { void load(); const ch = supabase.channel(`nhis-${hospitalId}`).on("postgres_changes", { event: "*", schema: "public", table: "hospital_invoices", filter: `hospital_id=eq.${hospitalId}` }, () => void load()).subscribe(); return () => { void supabase.removeChannel(ch); }; }, [load, hospitalId]);
  async function addService() {
    setBusy(true);
    const { error } = await supabase.rpc("hms_add_nhis_invoice_service", { _hospital_id: hospitalId, _encounter_id: visit, _price_id: priceId, _quantity: 1 });
    setBusy(false); if (error) return toast.error(error.message); toast.success("NHIS charge calculated"); await load();
  }
  async function generate() {
    setBusy(true);
    const { error } = await supabase.rpc("hms_generate_nhis_claim_batch", { _hospital_id: hospitalId, _invoice_ids: selected });
    setBusy(false); if (error) return toast.error(error.message); setSelected([]); toast.success("Claim batch generated"); await load();
  }
  function exportCsv() {
    const rows = invoices.filter((i) => selected.length ? selected.includes(i.id) : i.claim_batch_id);
    const text = [["Invoice", "Visit", "Patient payable NGN", "NHIS covered NGN", "Batch", "Status"], ...rows.map((i) => [i.invoice_number, i.encounter_id, i.total_kobo / 100, i.nhis_covered_kobo / 100, i.claim_batch_id, i.status])].map((r) => r.map(csvCell).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" })); const a = document.createElement("a"); a.href = url; a.download = "dcoramed-nhis-claims.csv"; a.click(); URL.revokeObjectURL(url);
  }
  const canClaim = jobRole === "hospital_admin" || jobRole === "nhis_billing_officer";
  return <section className="space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-semibold">NHIS Pending <Badge>{invoices.filter((i) => !i.claim_batch_id).length}</Badge></h2><div className="flex gap-2"><Button disabled={!selected.length || !canClaim || busy} onClick={generate}><FilePlus2 className="h-4 w-4" />Generate Claim Batch</Button><Button variant="outline" disabled={!invoices.length} onClick={exportCsv}><Download className="h-4 w-4" />Export CSV</Button></div></div>
    <div className="grid gap-3 border-b pb-5 sm:grid-cols-[1fr_1fr_auto]"><Select value={visit} onValueChange={setVisit}><SelectTrigger aria-label="NHIS visit"><SelectValue placeholder="Choose NHIS visit" /></SelectTrigger><SelectContent>{visits.map((v) => <SelectItem key={v.id} value={v.id}>{v.encounter_number}</SelectItem>)}</SelectContent></Select><Select value={priceId} onValueChange={setPriceId}><SelectTrigger aria-label="NHIS service"><SelectValue placeholder="Choose approved service" /></SelectTrigger><SelectContent>{prices.filter((p) => !p.requires_approval).map((p) => <SelectItem key={p.id} value={p.id}>{p.service_name} · {money(Math.round(p.nhis_price * 100))}</SelectItem>)}</SelectContent></Select><Button disabled={!visit || !priceId || busy} onClick={addService}>Add service charge</Button></div>
    <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr className="border-b"><th className="p-3">Select</th><th>Invoice</th><th>Patient payable</th><th>NHIS covered</th><th>Claim</th></tr></thead><tbody>{invoices.map((i) => <tr key={i.id} className="border-b"><td className="p-3"><Checkbox aria-label={`Select ${i.invoice_number}`} checked={selected.includes(i.id)} disabled={!!i.claim_batch_id || i.nhis_covered_kobo <= 0 || !canClaim} onCheckedChange={(checked) => setSelected((s) => checked ? [...s, i.id] : s.filter((id) => id !== i.id))} /></td><td>{i.invoice_number}<Badge variant="secondary" className="ml-2">NHIS</Badge></td><td>{money(i.total_kobo)}</td><td>{money(i.nhis_covered_kobo)}</td><td>{i.claim_batch_id ? "Batched" : "Pending"}</td></tr>)}</tbody></table>{!invoices.length && <p className="py-8 text-muted-foreground">No NHIS invoices yet.</p>}</div>
    {jobRole === "hospital_admin" && <details className="border-t pt-4"><summary className="cursor-pointer font-semibold">NHIS & private service prices</summary><div className="mt-4 space-y-3">{prices.map((p) => <PriceRow key={p.id} price={p} hospitalId={hospitalId} onSaved={load} />)}</div></details>}
  </section>;
}
function PriceRow({ price, hospitalId, onSaved }: { price: Price; hospitalId: string; onSaved: () => Promise<void> }) {
  const [nhis, setNhis] = useState(String(price.nhis_price)); const [privatePrice, setPrivate] = useState(String(price.private_price)); const [covered, setCovered] = useState(price.is_nhis_covered);
  async function save() { if (![Number(nhis), Number(privatePrice)].every((n) => Number.isFinite(n) && n >= 0)) return toast.error("Enter valid prices"); const { error } = await supabase.from("hospital_nhis_price_list").update({ nhis_price: Number(nhis), private_price: Number(privatePrice), is_nhis_covered: covered, requires_approval: false }).eq("id", price.id).eq("hospital_id", hospitalId); if (error) return toast.error(error.message); toast.success("Price approved"); await onSaved(); }
  return <div className="grid items-end gap-3 border-b pb-3 sm:grid-cols-[1fr_120px_120px_auto_auto]"><div><p className="font-medium">{price.service_name}</p>{price.requires_approval && <Badge variant="outline">Suggested · approval required</Badge>}</div><div><Label>NHIS ₦</Label><Input type="number" min="0" value={nhis} onChange={(e) => setNhis(e.target.value)} /></div><div><Label>Private ₦</Label><Input type="number" min="0" value={privatePrice} onChange={(e) => setPrivate(e.target.value)} /></div><Label className="flex items-center gap-2"><Checkbox checked={covered} onCheckedChange={(v) => setCovered(v === true)} />Covered</Label><Button onClick={save} variant="outline">Approve price</Button></div>;
}