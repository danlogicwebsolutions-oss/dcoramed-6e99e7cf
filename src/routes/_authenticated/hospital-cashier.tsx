import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useState, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { recordCashierPayment } from "@/lib/hospital-cashier-payment";
import { useHospital, type Stage } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Search, RefreshCw, Wallet, CreditCard, Banknote, Smartphone, Printer } from "lucide-react";
import { PrintReceipt, PrinterSelector, getPrinter, type ReceiptData, type ReceiptItem } from "@/components/hospital/print-receipt";

export const Route = createFileRoute("/_authenticated/hospital-cashier")({
  component: Cashier,
  head: () => ({ meta: [
    { title: "Hospital Cashier | D-Coramed" },
    { name: "description", content: "Hospital invoice collection and patient payment receipts." },
    { property: "og:title", content: "Hospital Cashier | D-Coramed" },
    { property: "og:description", content: "Hospital invoice collection and patient payment receipts." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
});

type Patient = { id: string; full_name: string; phone: string | null; hospital_file_number?: string | null; mrn?: string; payer_type?: string; hmo_name?: string | null; nhis_id?: string | null; hmo_enrollee_id?: string | null };
type Encounter = { id: string; hospital_patient_id: string; stage: Stage; status: string; chief_complaint: string | null; visit_type: string; created_at: string; payer_type?: string };
type Invoice = { id: string; encounter_id: string; status: string; total_kobo: number; amount_paid_kobo: number; invoice_kind?: string; created_at: string; hospital_patient_id?: string };
type Line = { id: string; invoice_id: string; description?: string; name?: string; service_name?: string; qty?: number; quantity?: number; unit_price_kobo?: number; price_kobo?: number; amount_kobo?: number; department?: string; category?: string };

const naira = (k: number) => `₦${(k / 100).toLocaleString("en-NG", { minimumFractionDigits: 2 })}`;
const TEAL = "#0e7a7a";
const TEAL_DARK = "#0a5c5c";

function Cashier() {
  const ctx = useHospital();
  const hospitalId = ctx.hospital?.id ?? null;
  const hospitalName = (ctx as any).hospital?.name || "Hospital";
  const [patients, setPatients] = useState<Patient[]>([]);
  const [encounters, setEncounters] = useState<Encounter[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [lines, setLines] = useState<Line[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [query, setQuery] = useState("");
  const [selectedEncId, setSelectedEncId] = useState("");
  const navigate = useNavigate();
  const [method, setMethod] = useState("cash");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [showAddService, setShowAddService] = useState(false);
  const [addServiceName, setAddServiceName] = useState("");
  const [addServicePrice, setAddServicePrice] = useState("");
  const [methodByEnc, setMethodByEnc] = useState<Record<string, string>>({});
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);
  const [debugOpen, setDebugOpen] = useState(false);

  const load = useCallback(async () => {
    if (!hospitalId) return;
    setLoading(true);
    const [p, e, i] = await Promise.all([
      supabase.from("hospital_patients").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(300),
      // FIX 1: DO NOT filter status=open. If encounter closed/moved, invoice still must show.
      supabase.from("hospital_encounters").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(300),
      supabase.from("hospital_invoices").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(200),
    ]);
    setLoading(false);
    if (p.error || e.error || i.error) { toast.error(p.error?.message || e.error?.message || i.error?.message); return; }
    setPatients((p.data ?? []) as unknown as Patient[]);
    setEncounters((e.data ?? []) as Encounter[]);
    setInvoices((i.data ?? []) as Invoice[]);
    const invIds = (i.data ?? []).slice(0, 50).map((x: any) => x.id);
    if (invIds.length) {
      const { data: l } = await (supabase as any).from("hospital_invoice_items").select("*").in("invoice_id", invIds);
      if (l) setLines(l as Line[]);
    }
  }, [hospitalId]);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    if (!hospitalId) return;
    const ch = supabase.channel(`cashier-v2-${hospitalId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "hospital_encounters", filter: `hospital_id=eq.${hospitalId}` }, () => void load())
      .on("postgres_changes", { event: "*", schema: "public", table: "hospital_invoices", filter: `hospital_id=eq.${hospitalId}` }, () => void load())
      .on("postgres_changes", { event: "*", schema: "public", table: "hospital_patients", filter: `hospital_id=eq.${hospitalId}` }, () => void load())
      .subscribe();
    return () => { void supabase.removeChannel(ch); };
  }, [hospitalId, load]);

  const patientOf = (id: string) => patients.find((p) => p.id === id);
  const invoiceOf = (encId: string) => invoices.find((x) => x.encounter_id === encId);

  // FIX 2: CASHIER SHOWS INVOICES FIRST - not stage.
  // If there is an UNPAID invoice, show it - no matter what stage the encounter is in.
  // HMO never shows here. Private + NHIS drugs show here.
  const pending = useMemo(() => {
    const unpaid = invoices.filter(inv => inv.status !== "paid" && (inv.total_kobo ?? 0) > 0 && (inv.total_kobo - (inv.amount_paid_kobo ?? 0)) > 0);
    const seen = new Set<string>();
    const out: Encounter[] = [];
    for (const inv of unpaid) {
      if (seen.has(inv.encounter_id)) continue;
      seen.add(inv.encounter_id);
      const enc = encounters.find(e => e.id === inv.encounter_id);
      if (enc) {
        const p = patientOf(enc.hospital_patient_id);
        const payer = String(p?.payer_type || (enc as any).payer_type || "").toLowerCase();
        if (payer === "hmo") continue;
        out.push(enc);
      } else {
        // Encounter not in list (closed / not loaded) - still show via synthetic encounter so invoice is not lost
        out.push({ id: inv.encounter_id, hospital_patient_id: (inv as any).hospital_patient_id || "", stage: "reception" as Stage, status: "open", chief_complaint: "", visit_type: "", created_at: inv.created_at, payer_type: "nhis" } as Encounter);
      }
    }
    // Also show Private patients sitting in reception with no invoice yet (so cashier can ADD SERVICE)
    for (const e of encounters) {
      if (seen.has(e.id)) continue;
      if (e.status !== "open" || e.stage !== "reception") continue;
      const p = patientOf(e.hospital_patient_id);
      const payer = String(p?.payer_type || (e as any).payer_type || "").toLowerCase();
      if (payer === "private" || payer === "") { out.push(e); seen.add(e.id); }
    }
    return out;
  }, [invoices, encounters, patients]);

  const filteredPending = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return pending;
    return pending.filter((e) => {
      const p = patientOf(e.hospital_patient_id);
      const inv = invoiceOf(e.id);
      return `${p?.full_name ?? ""} ${p?.hospital_file_number ?? ""} ${p?.mrn ?? ""} ${p?.phone ?? ""} ${inv?.id ?? ""}`.toLowerCase().includes(q);
    });
  }, [pending, query, patients, invoices]);

  const selectedEnc = encounters.find((e) => e.id === selectedEncId) || pending.find((e) => e.id === selectedEncId) || filteredPending[0] || pending[0];
  const selectedPatient = selectedEnc ? patientOf(selectedEnc.hospital_patient_id) : undefined;
  const selectedInvoice = selectedEnc ? invoiceOf(selectedEnc.id) : undefined;
  const selectedLines = useMemo(() => {
    if (!selectedInvoice) return [];
    const ls = lines.filter((l) => l.invoice_id === selectedInvoice.id);
    if (ls.length) return ls;
    return [{ id: selectedInvoice.id, invoice_id: selectedInvoice.id, name: selectedEnc?.chief_complaint || "NHIS Drug Co-pay 10% / Consultation", department: "Pharmacy", qty: 1, unit_price_kobo: selectedInvoice.total_kobo, amount_kobo: selectedInvoice.total_kobo } as Line];
  }, [selectedInvoice, lines, selectedEnc]);

  const todayStr = new Date().toDateString();
  const invoicesToday = invoices.filter((x) => new Date(x.created_at).toDateString() === todayStr);
  const totalSales = invoicesToday.reduce((s, x) => s + (x.total_kobo ?? 0), 0);
  const cashInHand = invoicesToday.reduce((s, x) => s + (x.amount_paid_kobo ?? 0), 0);
  const cardPayments = 0;
  const pendingNhis = invoices.filter((x) => x.status !== "paid").reduce((s, x) => s + ((x.total_kobo - (x.amount_paid_kobo ?? 0))), 0);
  const dailyCollection = cashInHand;

  const revenueByService = useMemo(() => {
    const map: Record<string, number> = {};
    selectedLines.forEach((l) => { const k = l.department || "GOPD"; map[k] = (map[k] || 0) + (l.amount_kobo ?? l.unit_price_kobo ?? 0); });
    if (Object.keys(map).length === 0) map["GOPD"] = totalSales || 1;
    return Object.entries(map);
  }, [selectedLines, totalSales]);
  const totalRev = revenueByService.reduce((s, [, v]) => s + v, 0) || 1;
  const donutColors = ["#0e7a7a", "#f59e0b", "#3b82f6", "#ef4444", "#8b5cf6", "#06b6d4"];
  let acc = 0;
  const donut = revenueByService.map(([k, v], idx) => {
    const start = acc / totalRev * 360; acc += v; const end = acc / totalRev * 360;
    return { k, v, color: donutColors[idx % donutColors.length], start, end };
  });
  const donutStyle = `conic-gradient(${donut.map((d) => `${d.color} ${d.start}deg ${d.end}deg`).join(", ")})`;

  const trend = useMemo(() => {
    const days: { label: string; val: number }[] = [];
    for (let d = 6; d >= 0; d--) {
      const dt = new Date(); dt.setDate(dt.getDate() - d);
      const sum = invoices.filter((x) => new Date(x.created_at).toDateString() === dt.toDateString()).reduce((s, x) => s + (x.amount_paid_kobo ?? 0), 0);
      days.push({ label: dt.toLocaleDateString("en-NG", { weekday: "short" }), val: sum });
    }
    return days;
  }, [invoices]);
  const maxTrend = Math.max(...trend.map((t) => t.val), 1);
  const claimPaid = invoices.filter((x) => x.status === "paid").length;
  const claimPending = invoices.filter((x) => x.status !== "paid").length;

  function buildReceipt(enc: Encounter, inv: Invoice, payMethod: string, paidAmount: number): ReceiptData {
    const pat = patientOf(enc.hospital_patient_id);
    const payerRaw = String(pat?.payer_type || enc.payer_type || "private").toLowerCase();
    const isNhis = payerRaw === "nhis" || payerRaw === "nhia";
    const payerLabel = isNhis ? "NHIS" : "PRIVATE";
    const invLines = lines.filter((l) => l.invoice_id === inv.id);
    const items: ReceiptItem[] = invLines.length
      ? invLines.map((l) => ({ name: l.name || l.service_name || l.description || "Item", qty: l.qty ?? l.quantity ?? 1, unit_kobo: l.unit_price_kobo ?? l.price_kobo ?? l.amount_kobo ?? 0, total_kobo: l.amount_kobo ?? (l.qty ?? l.quantity ?? 1) * (l.unit_price_kobo ?? l.price_kobo ?? 0) }))
      : [{ name: enc.chief_complaint || "NHIS Drug Co-pay", qty: 1, unit_kobo: inv.total_kobo, total_kobo: inv.total_kobo }];
    const patientPays = inv.total_kobo;
    const fullTotal = isNhis ? Math.round(patientPays / 0.10) : patientPays;
    const nhisCovers = isNhis ? fullTotal - patientPays : 0;
    return {
      hospitalName,
      receiptNo: `RCP-${inv.id.slice(0, 8).toUpperCase()}`,
      date: new Date().toLocaleString("en-NG"),
      patientName: pat?.full_name || "Patient",
      mrn: pat?.hospital_file_number || pat?.mrn || "-",
      payer: payerLabel,
      hmoName: pat?.hmo_name || undefined,
      items,
      fullTotalKobo: fullTotal,
      patientPaysKobo: patientPays,
      nhisCoversKobo: nhisCovers,
      amountPaidKobo: paidAmount,
      paymentMethod: payMethod === "pos" ? "POS Terminal" : payMethod.charAt(0).toUpperCase() + payMethod.slice(1),
      cashierName: "Cashier",
      note: isNhis ? "NHIS Drug Co-pay 10% - NHIS covers 90% of drug cost. Labs/Radiology have NO co-pay." : undefined,
    };
  }

  function reprint(inv: Invoice) {
    const enc = encounters.find((x) => x.id === inv.encounter_id) || pending.find((x) => x.id === inv.encounter_id);
    if (!enc) { toast.error("Encounter not found for receipt"); return; }
    setReceipt(buildReceipt(enc, inv, "Cash", inv.amount_paid_kobo || inv.total_kobo));
  }

  async function collect(enc: Encounter, payMethod: string) {
    if (!hospitalId) return;
    const inv = invoiceOf(enc.id);
    if (!inv) { toast.error("No invoice - ask reception to resend"); return; }
    const balance = inv.total_kobo - (inv.amount_paid_kobo ?? 0);
    if (balance <= 0) { toast.error("Already paid"); return; }
    setBusyId(enc.id);
    const { error } = await recordCashierPayment(hospitalId, inv.id, balance, payMethod);
    if (error) { setBusyId(""); toast.error(error.message); return; }
    setBusyId("");
    toast.success(`Paid ${naira(balance)} (${payMethod})`);
    setReceipt(buildReceipt(enc, inv, payMethod, balance));
    await load();
  }

  const selBalance = selectedInvoice ? selectedInvoice.total_kobo - (selectedInvoice.amount_paid_kobo ?? 0) : 0;

  return (
    <HospitalPortalShell module="private_emr" ctx={ctx} title="Cashier" referenceLayout="reception" description="Cashier - collect payments and print receipts." allowed={["cashier", "billing_officer", "receptionist", "records_officer", "hospital_admin"]}>
      <div className="space-y-3 text-[13px]">
        <div className="bg-white border rounded-xl px-3 py-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs"><Printer className="h-4 w-4 text-[#0e7a7a]" /><span className="font-bold">Receipt Printer:</span><span className="text-slate-500">Select once - saved for this computer</span></div>
          <PrinterSelector />
        </div>

        {/* DEBUG PANEL - proves if invoice exists */}
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 text-[11px]">
          <button onClick={() => setDebugOpen(!debugOpen)} className="font-bold">🔍 Debug: {invoices.filter(x=>x.status!=="paid").length} unpaid invoices loaded • {pending.length} in Cashier queue • {debugOpen ? "Hide" : "Show"}</button>
          {debugOpen && <div className="mt-1 space-y-1">{invoices.filter(x=>x.status!=="paid").slice(0,10).map(inv => { const enc = encounters.find(e=>e.id===inv.encounter_id); const pat = enc ? patientOf(enc.hospital_patient_id) : undefined; return <div key={inv.id} className="bg-white border rounded px-2 py-1">Invoice {inv.id.slice(0,8)} • Enc {inv.encounter_id.slice(0,8)} • Patient: {pat?.full_name || "NOT FOUND - encounter missing"} • Amount: {naira(inv.total_kobo)} • Status: {inv.status} • In queue: {pending.some(p=>p.id===inv.encounter_id) ? "YES ✅" : "NO ❌"} • <button className="underline font-bold" onClick={() => { if(enc) setSelectedEncId(enc.id); }}>Select</button></div>; })}{invoices.filter(x=>x.status!=="paid").length===0 && <div>No unpaid invoices in hospital_invoices at all — Pharmacy did NOT create one. Go back to Pharmacy and check the toast.</div>}</div>}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
          <Card className="border-t-4 border-t-[#0e7a7a]"><CardContent className="p-3"><div className="text-[11px] text-muted-foreground">Total Sales</div><div className="text-lg font-extrabold">{naira(totalSales)}</div><div className="text-[11px] text-blue-600">▲ Today • {invoicesToday.length} invoices</div></CardContent></Card>
          <Card className="border-t-4 border-t-[#00A69C]"><CardContent className="p-3"><div className="text-[11px] text-muted-foreground">Cash in Hand</div><div className="text-lg font-extrabold">{naira(cashInHand)}</div><div className="text-[11px] text-muted-foreground">Collected today</div></CardContent></Card>
          <Card className="border-t-4 border-t-blue-500"><CardContent className="p-3"><div className="text-[11px] text-muted-foreground">Card Payments</div><div className="text-lg font-extrabold">{naira(cardPayments)}</div><div className="text-[11px] text-muted-foreground">POS / Transfer / Wallet</div></CardContent></Card>
          <Card className="border-t-4 border-t-amber-500"><CardContent className="p-3"><div className="text-[11px] text-muted-foreground">Pending NHIS Claims</div><div className="text-lg font-extrabold">{naira(pendingNhis)}</div><div className="text-[11px] text-muted-foreground">{claimPending} claims pending</div></CardContent></Card>
          <Card className="border-t-4 border-t-[#0e7a7a]"><CardContent className="p-3"><div className="text-[11px] text-muted-foreground">Daily Collection</div><div className="text-lg font-extrabold">{naira(dailyCollection)}</div><div className="text-[11px] text-blue-600">▲ {pending.length} pending from reception</div></CardContent></Card>
          <Card><CardContent className="p-3"><div className="text-[11px] font-bold">Revenue by Service Type</div><div className="flex items-center gap-2 mt-1"><div className="w-12 h-12 rounded-full shrink-0" style={{ background: donutStyle }} /><div className="text-[10px] leading-tight">{donut.map((d) => <div key={d.k} className="flex items-center gap-1"><span className="w-2 h-2 rounded-full inline-block" style={{ background: d.color }} />{d.k} • {Math.round(d.v / totalRev * 100)}%</div>)}</div></div></CardContent></Card>
        </div>

        <div className="grid lg:grid-cols-12 gap-3">
          <Card className="lg:col-span-8"><CardContent className="p-3">
            <div className="font-bold">Patient Search & Active Claim</div>
            <div className="flex gap-2 mt-2"><div className="relative flex-1"><Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by MRN, Name, NHIS ID..." className="pl-8" /></div><Button variant="outline" onClick={() => void load()}><RefreshCw className="h-4 w-4" /></Button></div>
            {selectedPatient ? (
              <div className="flex flex-wrap gap-2 items-center mt-2 bg-blue-50 border border-blue-50 rounded-lg p-2">
                <div className="w-8 h-8 rounded-full bg-[#0e7a7a] text-white flex items-center justify-center font-bold">{selectedPatient.full_name.slice(0, 1)}</div>
                <div><div className="font-bold">{selectedPatient.full_name}</div><div className="text-[11px] text-muted-foreground">MRN: {selectedPatient.hospital_file_number || selectedPatient.mrn || "-"} • NHIS: {selectedPatient.nhis_id || selectedPatient.hmo_enrollee_id || "-"}</div></div>
                <Badge className="bg-[#0e7a7a]">Patient Selected</Badge>
                <Badge variant="outline">{selectedPatient.payer_type || "private"}</Badge>
                <Badge variant="outline">{selectedPatient.hmo_name || "Private"}</Badge>
              </div>
            ) : <p className="text-sm text-muted-foreground mt-2">{loading ? "Loading..." : "No pending patient. Unpaid invoices will appear here."}</p>}
            <div className="flex gap-2 overflow-x-auto mt-2 pb-1">{filteredPending.map((e) => { const p = patientOf(e.hospital_patient_id); return <button key={e.id} onClick={() => setSelectedEncId(e.id)} className={`shrink-0 text-left border rounded-lg px-2 py-1 text-[11px] ${selectedEnc?.id === e.id ? "border-[#0e7a7a] bg-blue-50" : "bg-white"}`}><div className="font-bold">{p?.full_name || `Enc ${e.id.slice(0,8)}`}</div><div>{p?.hospital_file_number || p?.mrn || ""} • {naira(invoiceOf(e.id)?.total_kobo ?? 0)}</div></button>; })}</div>

            <div className="font-bold mt-4">Clinical Billing Cart (itemized)</div>
            <div className="border rounded-lg overflow-hidden mt-2">
              <table className="w-full text-[12px]"><thead className="bg-[#0e7a7a] text-white"><tr><th className="text-left p-2">Item</th><th className="text-left p-2">Dept.</th><th className="text-right p-2">Unit Price</th><th className="text-right p-2">HMO Copay</th><th className="text-right p-2">Total</th><th className="text-right p-2">Action</th></tr></thead>
                <tbody>{selectedLines.map((l) => { const amt = l.amount_kobo ?? l.unit_price_kobo ?? 0; return <tr key={l.id} className="border-t"><td className="p-2 font-medium">{l.name || l.service_name || l.description}</td><td className="p-2">{l.department || "GOPD"}</td><td className="p-2 text-right">{naira(l.unit_price_kobo ?? amt)}</td><td className="p-2 text-right">{naira(Math.round(amt * 0.2))}</td><td className="p-2 text-right font-bold">{naira(amt)}</td><td className="p-2 text-right"><Badge variant="outline">Billed</Badge></td></tr>; })}
                  {!selectedLines.length && <tr><td colSpan={6} className="p-3 text-center text-muted-foreground">No items for selected patient</td></tr>}
                </tbody></table>
              <div className="flex justify-end p-2 bg-gray-50 text-[12px]"><div className="w-[260px] space-y-1"><div className="flex justify-between"><span>Cart Total</span><b>{naira(selectedInvoice?.total_kobo ?? 0)}</b></div><div className="flex justify-between"><span>Patient Copay Due</span><b className="text-red-600">{naira(selBalance)}</b></div></div></div>
            </div>
          </CardContent></Card>

          <Card className="lg:col-span-4"><CardContent className="p-3 space-y-3">
            <div className="font-bold">Daily Collection Trend</div>
            <div className="flex items-end gap-1 h-[80px]">{trend.map((t) => <div key={t.label} className="flex-1 flex flex-col items-center gap-1"><div className="w-full bg-[#0e7a7a] rounded-t" style={{ height: `${Math.max(6, (t.val / maxTrend) * 70)}px` }} title={naira(t.val)} /><span className="text-[10px]">{t.label}</span></div>)}</div>
            <div className="font-bold">Process Payment & Actions</div>
            <div className="grid grid-cols-2 gap-2">
              <Button className="bg-[#0e7a7a]" onClick={() => setShowAddService(true)}>ADD SERVICE</Button>
              <Button className="bg-[#00A69C] hover:bg-[#00857D]" onClick={() => navigate({ to: "/hospital-billing" })}>APPLY TO NHIS</Button>
              <Button variant="outline" onClick={() => navigate({ to: "/hospital-billing" })}>CLAIM SERVICES</Button>
              <Button variant="outline" onClick={() => { if (selectedPatient) toast.success(`Claim copy for ${selectedPatient.full_name} - NHIS: ${selectedPatient.nhis_id || selectedPatient.hmo_enrollee_id || "-"}`); else toast.error("Select a patient first"); }}>CLAIM COPY / ID</Button>
            </div>
            <div className="text-[11px] font-bold">Payment Modes</div>
            <div className="grid grid-cols-2 gap-2">
              {(["cash", "transfer", "pos", "wallet"] as const).map((m) => (
                <button key={m} onClick={() => setMethod(m)} className={`border rounded-lg px-2 py-2 flex items-center gap-2 capitalize text-left ${method === m ? "border-[#0e7a7a] bg-blue-50 font-bold" : ""}`}>
                  {m === "cash" && <Banknote className="h-4 w-4" />} {m === "transfer" && <Smartphone className="h-4 w-4" />} {m === "pos" && <CreditCard className="h-4 w-4" />} {m === "wallet" && <Wallet className="h-4 w-4" />} {m === "pos" ? "POS Terminal" : m}
                </button>
              ))}
            </div>
            <div className="text-[12px] flex justify-between"><span>Copay Due</span><b>{naira(selBalance)}</b></div>
            <Button disabled={!selectedEnc || busyId === selectedEnc.id || selBalance <= 0} onClick={() => selectedEnc && void collect(selectedEnc, method)} className="w-full bg-[#0e7a7a] hover:bg-[#0a5c5c] h-11 text-[15px] font-bold">{busyId ? "Processing..." : `Process Payment • ${naira(selBalance)}`}</Button>
            <Button variant="outline" className="w-full" onClick={() => { if (selectedInvoice && selectedEnc) setReceipt(buildReceipt(selectedEnc, selectedInvoice, method, selectedInvoice.amount_paid_kobo || selectedInvoice.total_kobo)); else toast.error("Select a patient with invoice first"); }}><Printer className="h-4 w-4 mr-1" /> Print Receipt — {getPrinter() === "XP-Q200-80MM" ? "XP-Q200 80mm" : getPrinter()}</Button>
            <div className="bg-blue-50 border rounded-lg p-2 text-[11px]"><b>Analytical Insights (Daily)</b><div className="mt-1">• {pending.length} pending • {claimPaid} paid • Collection rate {invoices.length ? Math.round((claimPaid / invoices.length) * 100) : 0}%</div><div>Copay History: {naira(cashInHand)} collected today</div></div>
          </CardContent></Card>
        </div>

        <div className="grid lg:grid-cols-12 gap-3">
          <Card className="lg:col-span-8"><CardContent className="p-3">
            <div className="flex flex-wrap items-center gap-2 justify-between">
              <div className="font-bold">Recent Transactions (Abuja / Med-1)</div>
              <div className="flex items-center gap-2 text-[11px]">
                <span>From:</span><Input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="w-[135px] h-8" />
                <span>To:</span><Input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className="w-[135px] h-8" />
                <Button size="sm" variant="outline" onClick={() => { setFromDate(""); setToDate(""); }}>Clear</Button>
              </div>
            </div>
            {showAddService && (
              <div className="mt-2 border rounded-lg p-3 bg-gray-50 flex flex-wrap gap-2 items-end">
                <div><label className="text-[11px]">Service Name</label><Input value={addServiceName} onChange={(e) => setAddServiceName(e.target.value)} placeholder="e.g. Consultation" className="w-[200px]" /></div>
                <div><label className="text-[11px]">Price (₦)</label><Input type="number" value={addServicePrice} onChange={(e) => setAddServicePrice(e.target.value)} placeholder="5000" className="w-[120px]" /></div>
                <Button className="bg-[#0e7a7a]" onClick={async () => {
                  if (!selectedInvoice || !addServiceName || !addServicePrice) { toast.error("Select patient + enter service + price"); return; }
                  const { error } = await (supabase as any).from("hospital_invoice_items").insert({ invoice_id: selectedInvoice.id, service_name: addServiceName, name: addServiceName, unit_price_kobo: Number(addServicePrice) * 100, amount_kobo: Number(addServicePrice) * 100, quantity: 1 });
                  if (error) {
                    const { error: e2 } = await supabase.from("hospital_invoices").update({ total_kobo: selectedInvoice.total_kobo + Number(addServicePrice) * 100 }).eq("id", selectedInvoice.id);
                    if (e2) { toast.error(e2.message); return; }
                  }
                  toast.success(`Added ${addServiceName}`); setShowAddService(false); setAddServiceName(""); setAddServicePrice(""); await load();
                }}>Add to Cart</Button>
                <Button variant="outline" onClick={() => setShowAddService(false)}>Cancel</Button>
              </div>
            )}
            <table className="w-full text-[12px] mt-2"><thead className="bg-gray-100"><tr><th className="text-left p-2">Tx ID</th><th className="text-left p-2">Date / Time</th><th className="text-left p-2">Patient</th><th className="text-right p-2">Total Amount</th><th className="text-left p-2">HMO Code</th><th className="text-left p-2">Payment Mode</th><th className="text-left p-2">Status</th><th className="text-right p-2">Receipt</th></tr></thead>
              <tbody>{invoices.filter((x) => (!fromDate || new Date(x.created_at) >= new Date(fromDate)) && (!toDate || new Date(x.created_at) <= new Date(toDate + 'T23:59:59'))).slice(0, 20).map((inv) => { const e = encounters.find((x) => x.id === inv.encounter_id); const p = e ? patientOf(e.hospital_patient_id) : undefined; return <tr key={inv.id} className="border-t"><td className="p-2">{inv.id.slice(0, 8)}</td><td className="p-2">{new Date(inv.created_at).toLocaleString()}</td><td className="p-2">{p?.full_name ?? "-"}</td><td className="p-2 text-right font-bold">{naira(inv.total_kobo)}</td><td className="p-2">{p?.hmo_enrollee_id || "-"}</td><td className="p-2">Cash</td><td className="p-2"><Badge className={inv.status === "paid" ? "bg-blue-600" : "bg-amber-500"}>{inv.status === "paid" ? "Paid" : "Pending"}</Badge></td><td className="p-2 text-right"><button onClick={() => reprint(inv)} className="text-[11px] border rounded px-2 py-1 bg-white hover:bg-blue-50">🖨️ Reprint</button></td></tr>; })}
                {!invoices.length && <tr><td colSpan={8} className="p-3 text-center text-muted-foreground">No transactions yet</td></tr>}
              </tbody></table>
          </CardContent></Card>
          <Card className="lg:col-span-4"><CardContent className="p-3">
            <div className="font-bold">Claim Status Breakdown</div>
            <div className="flex gap-3 mt-2 text-center"><div className="flex-1 border rounded-lg p-2"><div className="text-lg font-extrabold text-blue-600">{claimPaid}</div><div className="text-[11px]">Paid</div></div><div className="flex-1 border rounded-lg p-2"><div className="text-lg font-extrabold text-amber-600">{claimPending}</div><div className="text-[11px]">Pending / Vetting</div></div><div className="flex-1 border rounded-lg p-2"><div className="text-lg font-extrabold">{invoices.length}</div><div className="text-[11px]">Total</div></div></div>
            <div onClick={() => navigate({ to: "/hospital-billing" })} className="mt-3 bg-amber-50 border border-amber-200 rounded-lg p-2 text-[12px] cursor-pointer hover:bg-amber-100"><b>⚠️ NHIS Vetting Required - Click to Open →</b><div>{claimPending} claims need vetting before NHIS payment. Open Billing → Vetting Queue.</div></div>
            <div className="mt-2 text-[11px] text-muted-foreground">Nigerian currency maintained: Naira (₦) • NHIS Data Protection Act Nigeria</div>
          </CardContent></Card>
        </div>
      </div>
      {receipt && <PrintReceipt data={receipt} onClose={() => setReceipt(null)} />}
    </HospitalPortalShell>
  );
}
