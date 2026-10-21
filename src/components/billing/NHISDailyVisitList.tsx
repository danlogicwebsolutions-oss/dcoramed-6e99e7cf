import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { csvSafe } from "@/lib/csv-safe";
import { mergeHmoDirectory } from "@/lib/hospital-display";
import { groupInsuranceVisits, insuranceTotals, type InsuranceInvoice } from "@/lib/insurance-visits";

type Patient = { full_name: string; mrn: string; nhis_id: string | null; hmo_name: string | null; hmo_provider: string | null; hmo_enrollee_id: string | null; authorization_code: string | null; hmo_plan_type: string | null; hmo_employer: string | null };
type Visit = { id: string; hospital_patient_id: string; created_at: string; encounter_number: string | null; status: string; stage: string; patient: Patient | null };
type Service = { encounter_id: string; category: string; name: string; dose?: string | null; frequency?: string | null; quantity: number; diagnosis?: string | null; unitKobo?: number; code?: string };
type Row = { key: string; visits: Visit[]; invoices: InsuranceInvoice[]; services: Service[]; claimStatus: string };
type Price = { service_name: string; nhis_price: number; private_price: number; is_nhis_covered: boolean };
const money = (k: number) => `₦${(k / 100).toLocaleString("en-NG")}`;
const hmoName = (p: Patient | null) => p?.hmo_name || p?.hmo_provider || "NHIS";
function downloadCsv(text: string, name: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a"); a.href = url; a.download = name; a.click(); URL.revokeObjectURL(url);
}
export function NHISDailyVisitList({ hospitalId, jobRole }: { hospitalId: string; jobRole: string | null }) {
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [hmo, setHmo] = useState("all"); const [query, setQuery] = useState(""); const [status, setStatus] = useState("all");
  const [directory, setDirectory] = useState<string[]>([]); const [rows, setRows] = useState<Row[]>([]);
  const [prices, setPrices] = useState<Price[]>([]); const [selected, setSelected] = useState<string[]>([]);
  const [opened, setOpened] = useState<Row | null>(null); const [loading, setLoading] = useState(true); const [failed, setFailed] = useState(false); const [busy, setBusy] = useState(false);
  const canClaim = jobRole === "hospital_admin" || jobRole === "nhis_billing_officer";
  const load = useCallback(async () => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
    setLoading(true); setFailed(false);
    const end = new Date(`${date}T00:00:00Z`); end.setUTCDate(end.getUTCDate() + 1);
    const [v, g, local, price] = await Promise.all([
      supabase.from("hospital_encounters").select("id, hospital_patient_id, created_at, encounter_number, status, stage, patient:hospital_patients(full_name, mrn, nhis_id, hmo_name, hmo_provider, hmo_enrollee_id, authorization_code, hmo_plan_type, hmo_employer)").eq("hospital_id", hospitalId).in("payer_type", ["nhis", "hmo"]).gte("created_at", `${date}T00:00:00Z`).lt("created_at", end.toISOString()).order("created_at", { ascending: false }),
      supabase.from("hmos").select("name, is_active").eq("is_active", true),
      supabase.from("hospital_hmos").select("name, is_active").eq("hospital_id", hospitalId),
      supabase.from("hospital_nhis_price_list").select("service_name, nhis_price, private_price, is_nhis_covered").eq("hospital_id", hospitalId),
    ]);
    if (v.error || g.error || local.error || price.error) { setFailed(true); setLoading(false); return; }
    setDirectory(mergeHmoDirectory(g.data ?? [], local.data ?? [])); setPrices(price.data ?? []);
    const visits = (v.data ?? []) as unknown as Visit[]; const ids = visits.map((r) => r.id);
    if (!ids.length) { setRows([]); setLoading(false); return; }
    const [i, dx, rx, notes, staff] = await Promise.all([
      supabase.from("hospital_invoices").select("id, encounter_id, total_kobo, nhis_covered_kobo, amount_paid_kobo, status, claim_batch_id").eq("hospital_id", hospitalId).in("encounter_id", ids),
      supabase.from("hospital_diagnostic_orders").select("encounter_id, order_kind, tests, price_kobo").eq("hospital_id", hospitalId).in("encounter_id", ids),
      supabase.from("hospital_prescriptions").select("encounter_id, medication, dosage, frequency, duration, quantity, unit_price_kobo").eq("hospital_id", hospitalId).in("encounter_id", ids),
      supabase.from("hospital_clinical_notes").select("encounter_id, diagnosis, author_user_id").eq("hospital_id", hospitalId).in("encounter_id", ids),
      supabase.from("hospital_staff").select("user_id, full_name").eq("hospital_id", hospitalId).eq("job_role", "doctor"),
    ]);
    if (i.error || dx.error || rx.error || notes.error || staff.error) { setFailed(true); setLoading(false); return; }
    const invoices = (i.data ?? []) as InsuranceInvoice[];
    const invoiceIds = invoices.map((r) => r.id); const batchIds = [...new Set(invoices.flatMap((r) => r.claim_batch_id ? [r.claim_batch_id] : []))];
    const [items, batches] = await Promise.all([
      invoiceIds.length ? supabase.from("hospital_invoice_items").select("invoice_id, description, category, quantity, unit_price_kobo").eq("hospital_id", hospitalId).in("invoice_id", invoiceIds) : Promise.resolve({ data: [], error: null }),
      batchIds.length ? supabase.from("hospital_nhis_claim_batches").select("id, status").eq("hospital_id", hospitalId).in("id", batchIds) : Promise.resolve({ data: [], error: null }),
    ]);
    if (items.error || batches.error) { setFailed(true); setLoading(false); return; }
    const services: Service[] = [
      ...(notes.data ?? []).map((n) => ({ encounter_id: n.encounter_id, category: "Consultation", name: `Consultation · ${(staff.data ?? []).find((s) => s.user_id === n.author_user_id)?.full_name || "Doctor"}`, diagnosis: n.diagnosis, quantity: 1 })),
      ...(dx.data ?? []).flatMap((d) => d.tests.map((test) => ({ encounter_id: d.encounter_id, category: d.order_kind === "radiology" ? "Radiology" : "Lab", name: test, quantity: 1 }))),
      ...(rx.data ?? []).map((r) => ({ encounter_id: r.encounter_id, category: "Pharmacy", name: r.medication, dose: r.dosage, frequency: [r.frequency, r.duration].filter(Boolean).join(" · "), quantity: r.quantity ?? 1, unitKobo: r.unit_price_kobo ?? 0 })),
      ...(items.data ?? []).flatMap((item) => {
        if (["rx", "diagnostic", "lab", "radiology"].includes(item.category)) return [];
        const inv = invoices.find((r) => r.id === item.invoice_id);
        return inv ? [{ encounter_id: inv.encounter_id, category: item.category, name: item.description, quantity: item.quantity, unitKobo: item.unit_price_kobo }] : [];
      }),
    ];
    setRows(groupInsuranceVisits(visits).map((group) => {
      const groupIds = group.map((v) => v.id); const inv = invoices.filter((r) => groupIds.includes(r.encounter_id));
      const claimable = inv.filter((r) => r.nhis_covered_kobo > 0 && r.status !== "cancelled");
      const paidByHmo = claimable.length > 0 && claimable.every((r) => r.claim_batch_id && (batches.data ?? []).find((b) => b.id === r.claim_batch_id)?.status === "paid");
      return { key: `${group[0]?.hospital_patient_id}:${date}`, visits: group, invoices: inv, services: services.filter((s) => groupIds.includes(s.encounter_id)), claimStatus: paidByHmo ? "paid" : claimable.some((r) => r.claim_batch_id) ? "batched" : "pending" };
    }));
    setSelected([]); setLoading(false);
  }, [hospitalId, date]);
  useEffect(() => { void load(); const timer = setInterval(() => void load(), 30000); return () => clearInterval(timer); }, [load]);
  const visible = rows.filter((r) => { const p = r.visits[0]?.patient ?? null; return (hmo === "all" || hmoName(p) === hmo) && (status === "all" || r.claimStatus === status) && `${p?.full_name} ${p?.nhis_id} ${p?.hmo_enrollee_id}`.toLowerCase().includes(query.toLowerCase()); });
  async function generate(chosen: Row[]) {
    const groups = new Map<string, string[]>();
    for (const r of chosen) { const key = hmoName(r.visits[0]?.patient ?? null); const ids = r.invoices.filter((i) => !i.claim_batch_id && i.nhis_covered_kobo > 0 && i.status !== "cancelled").map((i) => i.id); groups.set(key, [...(groups.get(key) ?? []), ...ids]); }
    if (![...groups.values()].some((ids) => ids.length)) return toast.error("No unbatched approved insurance charges selected");
    setBusy(true);
    for (const [name, ids] of groups) {
      if (!ids.length) continue;
      const result = await supabase.rpc("hms_generate_nhis_claim_batch", { _hospital_id: hospitalId, _invoice_ids: [...new Set(ids)] });
      if (result.error) { toast.error(`${name}: ${result.error.message}`); setBusy(false); await load(); return; }
    }
    setBusy(false); setOpened(null); toast.success("Insurance claim batches created by HMO"); await load();
  }
  function csv(chosen: Row[]) {
    const lines: unknown[][] = [["SN", "Patient Name", "NHIS ID", "HMO", "Encounter", "Date", "Diagnosis", "Service Code", "Service Name", "Dose", "Quantity", "NHIS Price NGN", "Private Price NGN", "Auth Code"]];
    chosen.forEach((r, index) => { const p = r.visits[0]?.patient; const diagnosis = r.services.map((s) => s.diagnosis).filter(Boolean).join("; "); r.services.forEach((s) => { const price = prices.find((pr) => pr.service_name.toLowerCase() === s.name.toLowerCase() || (s.category === "Consultation" && pr.service_name.toLowerCase() === "consultation")); lines.push([index + 1, p?.full_name, p?.nhis_id || p?.hmo_enrollee_id, hmoName(p ?? null), r.visits.find((v) => v.id === s.encounter_id)?.encounter_number, date, diagnosis, s.code || "", s.name, s.dose, s.quantity, price?.nhis_price ?? "", price?.private_price ?? "", p?.authorization_code]); }); });
    downloadCsv(lines.map((r) => r.map(csvSafe).join(",")).join("\r\n"), `insurance-visits-${date}.csv`);
  }
  async function pdf(r: Row) {
    const { jsPDF } = await import("jspdf"); const doc = new jsPDF(); const p = r.visits[0]?.patient; const total = insuranceTotals(r.invoices); let y = 18;
    const lines = ["D-Coramed — Insurance visit bill", `${p?.full_name} · ${p?.mrn} · ${date}`, `HMO: ${hmoName(p ?? null)}`, `NHIS ID: ${p?.nhis_id || p?.hmo_enrollee_id || "—"} · Auth: ${p?.authorization_code || "—"}`, ...r.services.map((s) => `${s.category}: ${s.name} ${s.dose || ""} · ${s.frequency || ""} · Qty ${s.quantity}${s.diagnosis ? ` · ${s.diagnosis}` : ""}`), `Total NGN ${total.total / 100}`, `Patient payable NGN ${total.payable / 100}`, `Insurance claim NGN ${total.claim / 100}`, `Claim status: ${r.claimStatus}`];
    doc.setFontSize(11); for (const line of lines) { for (const part of doc.splitTextToSize(line, 175) as string[]) { if (y > 280) { doc.addPage(); y = 18; } doc.text(part, 16, y); y += 7; } }
    doc.save(`insurance-bill-${p?.mrn || "patient"}-${date}.pdf`);
  }
  return <section className="space-y-4"><h2 className="text-xl font-semibold">NHIS/HMO Daily Visits</h2><div className="flex flex-wrap gap-3"><Input className="w-44" type="date" aria-label="Visit date" value={date} onChange={(e) => setDate(e.target.value)} /><select className="max-w-64 rounded border bg-background p-2" aria-label="HMO filter" value={hmo} onChange={(e) => setHmo(e.target.value)}><option value="all">All HMOs</option>{directory.map((d) => <option key={d}>{d}</option>)}</select><Input className="w-64" aria-label="Search insurance patients" placeholder="Patient name or NHIS ID" value={query} onChange={(e) => setQuery(e.target.value)} /><select className="rounded border bg-background p-2" aria-label="Claim status" value={status} onChange={(e) => setStatus(e.target.value)}><option value="all">All claim statuses</option><option value="pending">Pending bill</option><option value="batched">Batched for HMO</option><option value="paid">Paid by HMO</option></select></div>
    <div className="flex flex-wrap gap-2"><Button disabled={!canClaim || busy || !selected.length} onClick={() => generate(rows.filter((r) => selected.includes(r.key)))}>Create batch for selected HMO</Button><Button variant="outline" disabled={!visible.length} onClick={() => csv(selected.length ? rows.filter((r) => selected.includes(r.key)) : visible)}><Download className="h-4 w-4" />Export CSV</Button></div>
    {failed ? <Button variant="outline" onClick={load}>Retry daily visit bills</Button> : loading ? <p>Loading visit bills…</p> : <Table><TableHeader><TableRow>{["Select", "SN", "Patient / file", "Insurance details", "Visit / services", "Total", "Patient co-pay", "HMO claim", "Status", "Bill"].map((v) => <TableHead key={v}>{v}</TableHead>)}</TableRow></TableHeader><TableBody>{visible.map((r, index) => { const p = r.visits[0]?.patient; const total = insuranceTotals(r.invoices); return <TableRow key={r.key}><TableCell><Checkbox aria-label={`Select bill ${p?.mrn}`} checked={selected.includes(r.key)} disabled={!canClaim} onCheckedChange={(v) => setSelected((s) => v ? [...s, r.key] : s.filter((key) => key !== r.key))} /></TableCell><TableCell>{index + 1}</TableCell><TableCell>{p?.full_name}<p className="text-muted-foreground">{p?.mrn}</p></TableCell><TableCell>{hmoName(p ?? null)}<p>ID: {p?.nhis_id || p?.hmo_enrollee_id || "—"}</p><p>Auth: {p?.authorization_code || "—"}</p><p>{p?.hmo_plan_type}</p></TableCell><TableCell>{date}<p>{r.visits.map((v) => v.encounter_number).join(", ")}</p><p className="max-w-72 text-muted-foreground">{r.services.map((s) => `${s.name}${s.dose ? ` ${s.dose}` : ""} × ${s.quantity}`).join("; ")}</p></TableCell><TableCell>{money(total.total)}</TableCell><TableCell>{money(total.payable)}</TableCell><TableCell>{money(total.claim)}</TableCell><TableCell><Badge variant="outline">{r.claimStatus}</Badge></TableCell><TableCell><Button size="sm" variant="outline" onClick={() => setOpened(r)}>Open Bill</Button></TableCell></TableRow>; })}</TableBody></Table>}{!loading && !failed && !visible.length && <p className="text-muted-foreground">No insurance visits for this date.</p>}
    {opened && <Dialog open onOpenChange={(v) => { if (!v) setOpened(null); }}><DialogContent className="max-w-4xl max-h-[85vh] overflow-y-auto"><DialogHeader><DialogTitle>{opened.visits[0]?.patient?.full_name} — Daily bill</DialogTitle><DialogDescription>{opened.visits[0]?.patient?.mrn} · {date} · {hmoName(opened.visits[0]?.patient ?? null)}</DialogDescription></DialogHeader><div className="text-sm">NHIS ID: {opened.visits[0]?.patient?.nhis_id || opened.visits[0]?.patient?.hmo_enrollee_id || "—"} · Authorization: {opened.visits[0]?.patient?.authorization_code || "—"} · Employer: {opened.visits[0]?.patient?.hmo_employer || "—"}</div>{[...new Set(opened.services.map((s) => s.category))].map((cat) => <section key={cat} className="border-b pb-3"><h3 className="font-semibold">{cat}</h3>{opened.services.filter((s) => s.category === cat).map((s, index) => { const pr = prices.find((p) => p.service_name.toLowerCase() === s.name.toLowerCase()); return <p key={index} className="text-sm">{s.name} · {s.dose} · {s.frequency} · Qty {s.quantity}{s.diagnosis ? ` · Diagnosis: ${s.diagnosis}` : ""}{pr ? ` · NHIS ₦${pr.nhis_price} / Private ₦${pr.private_price}` : ""}</p>; })}</section>)}<div className="flex flex-wrap gap-4 font-semibold"><span>Total {money(insuranceTotals(opened.invoices).total)}</span><span>Patient payable {money(insuranceTotals(opened.invoices).payable)}</span><span>Covered / HMO claim {money(insuranceTotals(opened.invoices).covered)}</span><Badge>{opened.claimStatus}</Badge></div><div className="flex flex-wrap gap-2"><Button disabled={!canClaim || busy} onClick={() => generate([opened])}>Generate patient claim</Button><Button variant="outline" onClick={() => { setSelected((s) => [...new Set([...s, opened.key])]); setOpened(null); }}>Add to batch</Button><Button variant="outline" onClick={() => csv([opened])}>Export CSV</Button><Button variant="outline" onClick={() => pdf(opened)}>Export PDF</Button></div></DialogContent></Dialog>}
  </section>;
}