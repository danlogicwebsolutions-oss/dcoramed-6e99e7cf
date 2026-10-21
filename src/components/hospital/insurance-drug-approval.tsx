import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
type Rx = { id: string; encounter_id: string; medication: string; dosage: string | null; quantity: number | null; payer_type: string; unit_price_kobo: number | null };
type Patient = { full_name: string; mrn: string; nhis_id: string | null; hmo_name: string | null; hmo_provider: string | null; authorization_code: string | null };
type Price = { service_name: string; nhis_price: number; private_price: number; is_nhis_covered: boolean; requires_approval: boolean };
export function InsuranceDrugApproval({ hospitalId, jobRole, onChanged }: { hospitalId: string; jobRole: string | null; onChanged: () => Promise<unknown> }) {
  const [rows, setRows] = useState<Rx[]>([]); const [patients, setPatients] = useState<Record<string, Patient>>({}); const [prices, setPrices] = useState<Price[]>([]);
  const [copays, setCopays] = useState<Record<string, number>>({}); const [inputs, setInputs] = useState<Record<string, { reason?: string; auth?: string }>>({});
  const [busy, setBusy] = useState(false); const [failed, setFailed] = useState(false);
  const canApprove = jobRole === "hospital_admin" || jobRole === "nhis_billing_officer";
  const load = useCallback(async () => {
    const [rx, price, hmos] = await Promise.all([
      supabase.from("hospital_prescriptions").select("id, encounter_id, medication, dosage, quantity, payer_type, unit_price_kobo").eq("hospital_id", hospitalId).eq("status", "pending_nhis_approval").in("payer_type", ["nhis", "hmo"]).order("created_at"),
      supabase.from("hospital_nhis_price_list").select("service_name, nhis_price, private_price, is_nhis_covered, requires_approval").eq("hospital_id", hospitalId),
      supabase.from("hospital_hmos").select("name, default_copay_percent").eq("hospital_id", hospitalId),
    ]);
    if (rx.error || price.error || hmos.error) { setFailed(true); return; }
    const ids = [...new Set((rx.data ?? []).map((r) => r.encounter_id))];
    const visits = ids.length ? await supabase.from("hospital_encounters").select("id, patient:hospital_patients(full_name, mrn, nhis_id, hmo_name, hmo_provider, authorization_code)").eq("hospital_id", hospitalId).in("id", ids) : { data: [], error: null };
    if (visits.error) { setFailed(true); return; }
    setPatients(Object.fromEntries(((visits.data ?? []) as unknown as { id: string; patient: Patient | null }[]).flatMap((v) => v.patient ? [[v.id, v.patient]] : [])));
    setCopays(Object.fromEntries((hmos.data ?? []).map((h) => [h.name.toLowerCase(), h.default_copay_percent])));
    setPrices(price.data ?? []); setRows(rx.data ?? []); setFailed(false);
  }, [hospitalId]);
  useEffect(() => { void load(); const ch = supabase.channel(`insurance-drugs-${hospitalId}`).on("postgres_changes", { event: "*", schema: "public", table: "hospital_prescriptions", filter: `hospital_id=eq.${hospitalId}` }, () => void load()).subscribe(); return () => { void supabase.removeChannel(ch); }; }, [hospitalId, load]);
  const set = (id: string, field: "reason" | "auth", value: string) => setInputs((s) => ({ ...s, [id]: { ...s[id], [field]: value } }));
  async function decide(rx: Rx, approve: boolean) {
    if (busy || !canApprove) return;
    const patient = patients[rx.encounter_id]; const name = patient?.hmo_name || patient?.hmo_provider || "";
    if (!approve && !inputs[rx.id]?.reason?.trim()) return toast.error("Enter a rejection reason");
    setBusy(true);
    const result = approve ? await supabase.rpc("hms_vet_order", { _kind: "rx", _order_id: rx.id, _preauth: inputs[rx.id]?.auth || patient?.authorization_code || "", _copay_percent: copays[name.toLowerCase()] ?? 0, _total_kobo: (rx.unit_price_kobo ?? 0) * (rx.quantity ?? 1) }) : await supabase.rpc("hms_reject_insurance_rx", { _hospital_id: hospitalId, _rx_id: rx.id, _reason: inputs[rx.id]?.reason ?? "" });
    setBusy(false); if (result.error) return toast.error(result.error.message);
    toast.success(approve ? "Approved — returned to pharmacy; co-pay must be cleared before dispensing" : "Rejection sent to doctor and pharmacy"); await load(); await onChanged();
  }
  return <section className="space-y-4"><h2 className="text-xl font-semibold">NHIS / HMO drug approval</h2>{failed ? <Button variant="outline" onClick={load}>Retry insurance prescriptions</Button> : <Table><TableHeader><TableRow>{["Patient", "NHIS ID / HMO", "Drug / dose", "Quantity", "Covered", "Co-pay", "Authorization", "Decision"].map((v) => <TableHead key={v}>{v}</TableHead>)}</TableRow></TableHeader><TableBody>{rows.map((rx) => { const p = patients[rx.encounter_id]; const price = prices.find((v) => v.service_name.toLowerCase() === rx.medication.trim().toLowerCase()); const qty = rx.quantity ?? 1; const pct = copays[(p?.hmo_name || p?.hmo_provider || "").toLowerCase()] ?? 0; const share = rx.payer_type === "nhis" ? price ? (price.is_nhis_covered ? price.nhis_price * 0.1 : price.private_price) * qty : null : (rx.unit_price_kobo ?? 0) * qty * pct / 10000;
      return <TableRow key={rx.id}><TableCell>{p?.full_name}<p>{p?.mrn}</p><Badge variant="secondary">{rx.payer_type.toUpperCase()}</Badge></TableCell><TableCell>{p?.nhis_id || "—"}<p>{p?.hmo_name || p?.hmo_provider || "—"}</p></TableCell><TableCell>{rx.medication}<p>{rx.dosage}</p></TableCell><TableCell>{qty}</TableCell><TableCell>{rx.payer_type === "nhis" ? price ? price.requires_approval ? "Tariff needs approval" : price.is_nhis_covered ? "Yes · 10%" : "Not covered" : "Price missing" : "HMO approval"}</TableCell><TableCell>{share === null ? "—" : `₦${share.toLocaleString()}`}</TableCell><TableCell><Input className="w-32" aria-label={`Authorization ${rx.medication}`} value={inputs[rx.id]?.auth ?? p?.authorization_code ?? ""} disabled={rx.payer_type === "nhis"} onChange={(e) => set(rx.id, "auth", e.target.value)} /></TableCell><TableCell><div className="flex flex-wrap gap-2"><Button size="sm" disabled={!canApprove || busy || (rx.payer_type === "nhis" && (!price || price.requires_approval))} onClick={() => decide(rx, true)}>Approve Drug</Button><Input className="w-40" aria-label={`Rejection reason ${rx.medication}`} placeholder="Rejection reason" value={inputs[rx.id]?.reason ?? ""} onChange={(e) => set(rx.id, "reason", e.target.value)} /><Button size="sm" variant="destructive" disabled={!canApprove || busy} onClick={() => decide(rx, false)}>Reject</Button></div></TableCell></TableRow>;
    })}</TableBody></Table>}{!failed && !rows.length && <p className="text-muted-foreground">No pharmacy-vetted medicines awaiting insurance approval.</p>}</section>;
}