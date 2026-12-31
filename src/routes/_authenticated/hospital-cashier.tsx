// @ts-nocheck
// FIX V3 COLOR-SAFE + BUILD FIX 318:216 - removed stray quote after style — Same logic as V2 (no top banner, Recent Transactions = 10 rows + search + pages + separate page) + SOLID colours for OLD + NEW systems
// OLD-SYSTEM FIX: Tailwind colour classes (bg-blue-50, text-muted-foreground, bg-amber-50, etc.) use oklch / CSS variables and render white / washed-out on old phones / old browsers.
// Every coloured block now uses SOLID hex via inline style: backgroundColor = solid hex + backgroundImage linear-gradient fallback + solid text colour.
// conic-gradient donut replaced with SOLID bars (old browsers cannot draw conic-gradient). Inline style beats Tailwind, so old + new show SAME colours.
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
import { Search, RefreshCw, Wallet, CreditCard, Banknote, Smartphone, Printer, CheckCircle2, Clock, ArrowRight, ShieldCheck, User, ReceiptText, Home } from "lucide-react";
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
type Invoice = { id: string; encounter_id: string; status: string; total_kobo: number; amount_paid_kobo: number; invoice_kind?: string; created_at: string; hospital_patient_id?: string; description?: string | null };
type Line = { id: string; invoice_id: string; description?: string; name?: string; service_name?: string; qty?: number; quantity?: number; unit_price_kobo?: number; price_kobo?: number; amount_kobo?: number; department?: string; category?: string };
const naira = (k: number) => `₦${(k / 100).toLocaleString("en-NG", { minimumFractionDigits: 2 })}`;
const BLUE = "#0056D2";
const TEAL = "#00A69C";
const TEAL_DARK = "#0A5C5C";
const INK = "#0F172A";
const MUTED = "#475569";
const WHITE = "#FFFFFF";
const EMERALD = "#059669";
const EMERALD_DARK = "#047857";
const AMBER = "#D97706";
const RED = "#DC2626";
const BORDER = "#CBD5E1";
const BLUE_LIGHT = "#EFF6FF";
const EMERALD_LIGHT = "#ECFDF5";
function solid(hex: string): any { return { backgroundColor: hex }; }
function grad(from: string, to: string): any { return { backgroundColor: from, backgroundImage: "linear-gradient(90deg," + from + "," + to + ")", WebkitBackgroundImage: "-webkit-linear-gradient(90deg," + from + "," + to + ")", color: "#FFFFFF", border: "0px solid " + from }; }
const BLUE_SOLID: any = grad(BLUE, "#2563EB");
const TEAL_SOLID: any = grad(TEAL, "#059669");
const EMERALD_SOLID: any = grad(EMERALD, "#059669");
const AMBER_SOLID: any = grad(AMBER, "#F59E0B");
const PAGE_BG: any = { backgroundColor: "#EEF4FF", backgroundImage: "linear-gradient(135deg,#EEF4FF,#FDF4FF,#E6FFFB)", WebkitBackgroundImage: "-webkit-linear-gradient(135deg,#EEF4FF,#FDF4FF,#E6FFFB)" };
const CARD_WHITE: any = { backgroundColor: "#FFFFFF", color: INK, borderColor: BORDER };

function payerOfPatient(p?: Patient | null, enc?: Encounter | null) {
  const raw = String(p?.payer_type || (enc as any)?.payer_type || "").toLowerCase().trim();
  if (raw === "nhia" || raw === "nhia") return "NHIA";
  if (raw === "hmo" || raw === "insurance" || raw === "claim") return "HMO";
  if (raw === "private" || raw === "cash" || raw === "self") return "Private";
  if (raw.includes("nhia") || raw.includes("nhia")) return "NHIA";
  if (raw.includes("hmo")) return "HMO";
  const h = String(p?.hmo_name || "").toLowerCase().trim();
  const hmoEnrollee = String(p?.hmo_enrollee_id || "").trim();
  if (hmoEnrollee && hmoEnrollee !== "-" && h && !h.includes("nhia") && !h.includes("nhia")) return "HMO";
  if (h.includes("nhia") || h.includes("nhia")) return "NHIA";
  if (h && h !== "private" && h !== "-" && h !== "") return "HMO";
  if (hmoEnrollee && hmoEnrollee !== "-") return "HMO";
  return "Private";
}
function initials(n?: string | null) { return (n ?? "P").split(new RegExp("\\s+", "g")).filter(Boolean).slice(0, 2).map((x) => x[0]?.toUpperCase()).join(""); }
function Cashier() {
  const ctx = useHospital();
  const hospitalId = ctx.hospital?.id ?? null;
  const hospitalName = (ctx as any).hospital?.name || "VICAR SPECIALIST HOSPITAL";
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
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);
  const [debugOpen, setDebugOpen] = useState(false);
  const [payerFilter, setPayerFilter] = useState("all");
  const [queueTab, setQueueTab] = useState("queue");
  const [queuePage, setQueuePage] = useState(1);
  const PAGE_SIZE = 12;
  // ===== RECENT TRANSACTIONS — 10 rows + search + pages =====
  const [txQuery, setTxQuery] = useState("");
  const [txPage, setTxPage] = useState(1);
  const TX_PAGE_SIZE = 10;
  const [showTxPage, setShowTxPage] = useState(false);
  const load = useCallback(async () => {
    if (!hospitalId) return;
    setLoading(true);
    const [p, e, i] = await Promise.all([
      supabase.from("hospital_patients").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(400),
      supabase.from("hospital_encounters").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(400),
      supabase.from("hospital_invoices").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(300),
    ]);
    setLoading(false);
    if (p.error || e.error || i.error) { toast.error(p.error?.message || e.error?.message || i.error?.message); return; }
    setPatients((p.data ?? []) as unknown as Patient[]);
    setEncounters((e.data ?? []) as Encounter[]);
    setInvoices((i.data ?? []) as Invoice[]);
    const invIds = (i.data ?? []).slice(0, 80).map((x: any) => x.id);
    if (invIds.length) { const { data: l } = await (supabase as any).from("hospital_invoice_items").select("*").in("invoice_id", invIds); if (l) setLines(l as Line[]); }
  }, [hospitalId]);
  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    if (!hospitalId) return;
    const ch = supabase.channel(`cashier-v2-${hospitalId}`).on("postgres_changes", { event: "*", schema: "public", table: "hospital_encounters", filter: `hospital_id=eq.${hospitalId}` }, () => void load()).on("postgres_changes", { event: "*", schema: "public", table: "hospital_invoices", filter: `hospital_id=eq.${hospitalId}` }, () => void load()).on("postgres_changes", { event: "*", schema: "public", table: "hospital_patients", filter: `hospital_id=eq.${hospitalId}` }, () => void load()).subscribe();
    return () => { void supabase.removeChannel(ch); };
  }, [hospitalId, load]);
  const patientOf = (id: string) => patients.find((p) => p.id === id);
  const invoiceOf = (encId: string) => invoices.find((x) => x.encounter_id === encId);
  // CASHIER RULE — ONLY 2 TYPES COME HERE:
  // 1) NHIA — AFTER NHIA Vetting/Approval → pays ONLY 10% co-pay here → then Pharmacy dispenses
  // 2) Private — pays 100% here → then Pharmacy dispenses
  // HMO NEVER comes to Cashier — HMO goes straight to Pharmacy, dispense only, ₦0, no invoice.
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
        const payer = payerOfPatient(p, enc);
        if (payer === "HMO") continue;
        out.push(enc);
      } else {
        const orphanPat = (inv as any).hospital_patient_id ? patientOf((inv as any).hospital_patient_id) : undefined; out.push({ id: inv.encounter_id, hospital_patient_id: (inv as any).hospital_patient_id || "", stage: "reception" as Stage, status: "open", chief_complaint: "", visit_type: "", created_at: inv.created_at, payer_type: orphanPat?.payer_type || "private" } as Encounter);
      }
    }
    for (const e of encounters) {
      if (seen.has(e.id)) continue;
      if (e.status !== "open" || e.stage !== "reception") continue;
      const p = patientOf(e.hospital_patient_id);
      const payer = payerOfPatient(p, e);
      if (payer === "Private") { out.push(e); seen.add(e.id); }
    }
    return out;
  }, [invoices, encounters, patients]);
  const pendingNhis = useMemo(() => pending.filter((e) => payerOfPatient(patientOf(e.hospital_patient_id), e) === "NHIA"), [pending, patients]);
  const pendingPrivate = useMemo(() => pending.filter((e) => payerOfPatient(patientOf(e.hospital_patient_id), e) === "Private"), [pending, patients]);
  const filteredPending = useMemo(() => {
    let list = pending;
    if (payerFilter === "NHIA") list = pendingNhis;
    if (payerFilter === "Private") list = pendingPrivate;
    const q = query.trim().toLowerCase();
    if (!q) return list;
    return list.filter((e) => { const p = patientOf(e.hospital_patient_id); const inv = invoiceOf(e.id); return `${p?.full_name ?? ""} ${p?.hospital_file_number ?? ""} ${p?.mrn ?? ""} ${p?.phone ?? ""} ${inv?.id ?? ""} ${p?.nhis_id ?? ""}`.toLowerCase().includes(q); });
  }, [pending, payerFilter, pendingNhis, pendingPrivate, query, patients, invoices]);
  useEffect(() => { setQueuePage(1); }, [query, payerFilter, queueTab]);
  const totalPages = Math.max(1, Math.ceil(filteredPending.length / PAGE_SIZE));
  const safePage = Math.min(queuePage, totalPages);
  const pageItems = filteredPending.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const selectedEnc = encounters.find((e) => e.id === selectedEncId) || pending.find((e) => e.id === selectedEncId) || filteredPending[0] || pending[0];
  const selectedPatient = selectedEnc ? patientOf(selectedEnc.hospital_patient_id) : undefined;
  const selectedInvoice = selectedEnc ? invoiceOf(selectedEnc.id) : undefined;
  const selectedPayer = selectedPatient ? payerOfPatient(selectedPatient, selectedEnc) : "Private";
  const selectedLines = useMemo(() => {
    if (!selectedInvoice) return [];
    const ls = lines.filter((l) => l.invoice_id === selectedInvoice.id);
    if (ls.length) return ls;
    return [{ id: selectedInvoice.id, invoice_id: selectedInvoice.id, name: selectedEnc?.chief_complaint || (selectedPayer === "NHIA" ? "NHIA Drug Co-pay 10%" : "Private Drug / Service — 100%"), department: "Pharmacy", qty: 1, unit_price_kobo: selectedInvoice.total_kobo, amount_kobo: selectedInvoice.total_kobo } as Line];
  }, [selectedInvoice, lines, selectedEnc, selectedPayer]);
  const todayStr = new Date().toDateString();
  const invoicesToday = invoices.filter((x) => new Date(x.created_at).toDateString() === todayStr);
  const totalSales = invoicesToday.reduce((s, x) => s + (x.total_kobo ?? 0), 0);
  const cashInHand = invoicesToday.reduce((s, x) => s + (x.amount_paid_kobo ?? 0), 0);
  const cardPayments = 0;
  const pendingAmount = invoices.filter((x) => x.status !== "paid").reduce((s, x) => s + ((x.total_kobo - (x.amount_paid_kobo ?? 0))), 0);
  const dailyCollection = cashInHand;
  const revenueByService = useMemo(() => {
    const map: Record<string, number> = {};
    selectedLines.forEach((l) => { const k = l.department || "Pharmacy"; map[k] = (map[k] || 0) + (l.amount_kobo ?? l.unit_price_kobo ?? 0); });
    if (Object.keys(map).length === 0) map["Pharmacy"] = totalSales || 1;
    return Object.entries(map);
  }, [selectedLines, totalSales]);
  const totalRev = revenueByService.reduce((s, [, v]) => s + v, 0) || 1;
  const donutColors = ["#0056D2", "#00A69C", "#F59E0B", "#EF4444", "#8B5CF6", "#06B6D4"];
  // OLD-SYSTEM FIX: conic-gradient NOT supported on old browsers -> donut would be blank white. Replaced with SOLID bars.
  const donut = revenueByService.map(([k, v], idx) => { return { k, v, color: donutColors[idx % donutColors.length], pct: Math.round((v / totalRev) * 100) }; });
  const trend = useMemo(() => {
    const days: { label: string; val: number }[] = [];
    for (let d = 6; d >= 0; d--) { const dt = new Date(); dt.setDate(dt.getDate() - d); const sum = invoices.filter((x) => new Date(x.created_at).toDateString() === dt.toDateString()).reduce((s, x) => s + (x.amount_paid_kobo ?? 0), 0); days.push({ label: dt.toLocaleDateString("en-NG", { weekday: "short" }), val: sum }); }
    return days;
  }, [invoices]);
  const maxTrend = Math.max(...trend.map((t) => t.val), 1);
  const claimPaid = invoices.filter((x) => x.status === "paid").length;
  const claimPending = invoices.filter((x) => x.status !== "paid").length;
  // ===== RECENT TRANSACTIONS — filtered + paged (10 per page) =====
  const filteredTx = useMemo(() => {
    const q = txQuery.trim().toLowerCase();
    return invoices.filter((x) => {
      if (fromDate && new Date(x.created_at) < new Date(fromDate)) return false;
      if (toDate && new Date(x.created_at) > new Date(toDate + "T23:59:59")) return false;
      if (!q) return true;
      const e = encounters.find((xx) => xx.id === x.encounter_id);
      const p = e ? patientOf(e.hospital_patient_id) : undefined;
      return `${p?.full_name ?? ""} ${p?.hospital_file_number ?? ""} ${p?.mrn ?? ""} ${p?.phone ?? ""} ${x.id}`.toLowerCase().includes(q);
    });
  }, [invoices, txQuery, fromDate, toDate, encounters, patients]);
  useEffect(() => { setTxPage(1); }, [txQuery, fromDate, toDate]);
  const totalTxPages = Math.max(1, Math.ceil(filteredTx.length / TX_PAGE_SIZE));
  const safeTxPage = Math.min(txPage, totalTxPages);
  const txPageItems = filteredTx.slice((safeTxPage - 1) * TX_PAGE_SIZE, safeTxPage * TX_PAGE_SIZE);
  function buildReceipt(enc: Encounter, inv: Invoice, payMethod: string, paidAmount: number): ReceiptData {
    const pat = patientOf(enc.hospital_patient_id);
    const payer = payerOfPatient(pat, enc);
    const isNhia = payer === "NHIA";
    const invLines = lines.filter((l) => l.invoice_id === inv.id);
    const items: ReceiptItem[] = invLines.length ? invLines.map((l) => ({ name: l.name || l.service_name || l.description || "Item", qty: l.qty ?? l.quantity ?? 1, unit_kobo: l.unit_price_kobo ?? l.price_kobo ?? l.amount_kobo ?? 0, total_kobo: l.amount_kobo ?? (l.qty ?? l.quantity ?? 1) * (l.unit_price_kobo ?? l.price_kobo ?? 0) })) : [{ name: enc.chief_complaint || (isNhia ? "NHIA Drug Co-pay 10%" : "Private Payment 100%"), qty: 1, unit_kobo: inv.total_kobo, total_kobo: inv.total_kobo }];
    const patientPays = inv.total_kobo;
    const fullTotal = isNhia ? Math.round(patientPays / 0.10) : patientPays;
    const nhisCovers = isNhia ? fullTotal - patientPays : 0;
    return { hospitalName, receiptNo: `RCP-${inv.id.slice(0, 8).toUpperCase()}`, date: new Date().toLocaleString("en-NG"), patientName: pat?.full_name || "Patient", mrn: pat?.hospital_file_number || pat?.mrn || "-", payer: isNhia ? "NHIA" : "PRIVATE", hmoName: pat?.hmo_name || undefined, items, fullTotalKobo: fullTotal, patientPaysKobo: patientPays, nhisCoversKobo: nhisCovers, amountPaidKobo: paidAmount, paymentMethod: payMethod === "pos" ? "POS Terminal" : payMethod.charAt(0).toUpperCase() + payMethod.slice(1), cashierName: "Cashier", note: isNhia ? "NHIA Drug Co-pay 10% — NHIA covers 90% of drug cost. Patient paid 10% at Cashier AFTER NHIA vetting. Now go to Pharmacy to collect drugs." : "Private — Patient paid 100% at Cashier. Now go to Pharmacy to collect drugs." };
  }
  function reprint(inv: Invoice) {
    const enc = encounters.find((x) => x.id === inv.encounter_id) || pending.find((x) => x.id === inv.encounter_id);
    if (!enc) { toast.error("Encounter not found for receipt"); return; }
    setReceipt(buildReceipt(enc, inv, "Cash", inv.amount_paid_kobo || inv.total_kobo));
  }
  async function collect(enc: Encounter, payMethod: string) {
    if (!hospitalId) return;
    const inv = invoiceOf(enc.id);
    if (!inv) { toast.error("No invoice — ask Pharmacy / Reception to create invoice first"); return; }
    const balance = inv.total_kobo - (inv.amount_paid_kobo ?? 0);
    if (balance <= 0) { toast.error("Already paid"); return; }
    setBusyId(enc.id);
    const { error } = await recordCashierPayment(hospitalId, inv.id, balance, payMethod);
    if (error) { setBusyId(""); toast.error(error.message); return; }
    setBusyId("");
    toast.success(`✓ Paid ${naira(balance)} (${payMethod}) — ${payerOfPatient(patientOf(enc.hospital_patient_id), enc) === "NHIA" ? "NHIA 10% done. Send patient to Pharmacy." : "Private 100% done. Send patient to Pharmacy."}`);
    setReceipt(buildReceipt(enc, inv, payMethod, balance));
    await load();
  }
  const selBalance = selectedInvoice ? selectedInvoice.total_kobo - (selectedInvoice.amount_paid_kobo ?? 0) : 0;
  const selFull = selectedPayer === "NHIA" && selectedInvoice ? Math.round((selectedInvoice.total_kobo ?? 0) / 0.10) : (selectedInvoice?.total_kobo ?? 0);
  const selNhisCovers = selectedPayer === "NHIA" && selectedInvoice ? selFull - (selectedInvoice.total_kobo ?? 0) : 0;
  const MENU = [
    { label: "🏠 Dashboard", to: "/hospital-doctor" },
    { label: "💊 Pharmacy", to: "/hospital-pharmacy" },
    { label: "🧪 Lab", to: "/hospital-lab" },
    { label: "🩻 Radiology", to: "/hospital-radiology" },
    { label: "🛡 NHIA Desk", to: "/hospital-nhis-desk" },
    { label: "🧾 Billing", to: "/hospital-billing" },
    { label: "💰 Cashier", to: "/hospital-cashier" },
    { label: "🛏 Admissions", to: "/hospital-admissions" },
  ];

  // ===== RECENT TRANSACTIONS - NEW PAGE (hidden from dashboard) - COLOR-SAFE =====
  if (showTxPage) {
    return (
      <HospitalPortalShell module="private_emr" ctx={ctx} title="Recent Transactions" referenceLayout="reception" description="Recent Transactions - full page." allowed={["cashier", "reception_cashier", "billing_officer", "receptionist", "records_officer", "hospital_admin"]}>
        <div className="space-y-4 text-[13px]" style={{ ...PAGE_BG, color: INK, padding: "12px", borderRadius: "16px" }}>
        <style>{`/* COLOR-SAFE: solid hex overrides - old browsers ignore oklch / color-mix, so force solid colours here. New browsers also use these exact hexes, so old + new look identical. */ .text-muted-foreground{color:#475569 !important} .text-slate-500{color:#64748B !important} .text-blue-600{color:#0056D2 !important} .text-teal-700{color:#0F766E !important} .text-amber-600{color:#D97706 !important} .text-emerald-700{color:#047857 !important} .text-red-600{color:#DC2626 !important} .text-white{color:#FFFFFF !important} .bg-white{background-color:#FFFFFF !important} .bg-blue-50{background-color:#EFF6FF !important} .bg-amber-50{background-color:#FFFBEB !important} .bg-emerald-50{background-color:#ECFDF5 !important} .bg-gray-50{background-color:#F8FAFC !important} .bg-gray-100{background-color:#F1F5F9 !important} .bg-blue-600{background-color:#0056D2 !important} .bg-amber-500{background-color:#F59E0B !important} .border-blue-100{border-color:#BFDBFE !important} .border-teal-100{border-color:#99F6E4 !important} .border-amber-200{border-color:#FDE68A !important} .border-blue-600{border-color:#0056D2 !important} .border-blue-200{border-color:#BFDBFE !important} .border-t-blue-600{border-top-color:#0056D2 !important} .border-t-teal-500{border-top-color:#00A69C !important} .border-t-amber-500{border-top-color:#D97706 !important} .border-t-blue-500{border-top-color:#0056D2 !important} .border-t-emerald-500{border-top-color:#059669 !important} input,select,textarea{background-color:#FFFFFF !important;color:#0F172A !important;border-color:#CBD5E1 !important} table thead{background-color:#0056D2 !important;color:#FFFFFF !important} table thead th{color:#FFFFFF !important}`}</style>
          <div className="flex flex-wrap justify-between gap-2 items-center">
            <div className="font-black text-base" style={{ color: INK }}>Recent Transactions</div>
            <Button onClick={() => setShowTxPage(false)} className="rounded-full font-bold cursor-pointer" style={BLUE_SOLID}>Back to Cashier</Button>
          </div>
          <Card className="rounded-2xl border-2" style={CARD_WHITE}><CardContent className="p-4">
            <div className="flex flex-wrap items-center gap-2 justify-between"><div className="font-black">Recent Transactions</div><div className="flex items-center gap-2 text-[11px]"><span>From:</span><Input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="w-[135px] h-8 rounded-lg" /><span>To:</span><Input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className="w-[135px] h-8 rounded-lg" /><Button size="sm" variant="outline" className="rounded-full" onClick={() => { setFromDate(""); setToDate(""); }}>Clear</Button></div></div>
            {/* ===== RECENT TRANSACTIONS — SEARCH BY NAME + 10 ROWS + PAGES ===== */}
            <div className="flex gap-2 mt-3"><div className="relative flex-1"><Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><Input value={txQuery} onChange={(e) => setTxQuery(e.target.value)} placeholder="Search by patient name, MRN, phone, Tx ID..." className="pl-8 rounded-xl" /></div>{txQuery && <Button size="sm" variant="outline" className="rounded-xl" onClick={() => setTxQuery("")}>Clear search</Button>}</div>
            {showAddService && (<div className="mt-2 border rounded-xl p-3 flex flex-wrap gap-2 items-end" style={{ backgroundColor: "#F8FAFC", color: INK, borderColor: BORDER }}><div><label className="text-[11px] font-bold">Service Name</label><Input value={addServiceName} onChange={(e) => setAddServiceName(e.target.value)} placeholder="e.g. Consultation" className="w-[200px] rounded-lg" /></div><div><label className="text-[11px] font-bold">Price (₦)</label><Input type="number" value={addServicePrice} onChange={(e) => setAddServicePrice(e.target.value)} placeholder="5000" className="w-[120px] rounded-lg" /></div><Button className="text-white rounded-xl" style={TEAL_SOLID} onClick={async () => { if (!selectedInvoice || !addServiceName || !addServicePrice) { toast.error("Select patient + enter service + price"); return; } const { error } = await (supabase as any).from("hospital_invoice_items").insert({ invoice_id: selectedInvoice.id, service_name: addServiceName, name: addServiceName, unit_price_kobo: Number(addServicePrice) * 100, amount_kobo: Number(addServicePrice) * 100, quantity: 1 }); if (error) { const { error: e2 } = await supabase.from("hospital_invoices").update({ total_kobo: selectedInvoice.total_kobo + Number(addServicePrice) * 100 }).eq("id", selectedInvoice.id); if (e2) { toast.error(e2.message); return; } } toast.success(`Added ${addServiceName}`); setShowAddService(false); setAddServiceName(""); setAddServicePrice(""); await load(); }}>Add to Cart</Button><Button variant="outline" className="rounded-xl" onClick={() => setShowAddService(false)}>Cancel</Button></div>)}
            <div className="overflow-x-auto"><table className="w-full text-[12px] mt-2"><thead style={{ backgroundColor: "#F1F5F9", color: INK }}><tr><th className="text-left p-2">Tx ID</th><th className="text-left p-2">Date / Time</th><th className="text-left p-2">Patient</th><th className="text-left p-2">Type</th><th className="text-right p-2">Amount</th><th className="text-left p-2">Status</th><th className="text-right p-2">Receipt</th></tr></thead><tbody>{txPageItems.map((inv) => { const e = encounters.find((x) => x.id === inv.encounter_id); const p = e ? patientOf(e.hospital_patient_id) : undefined; const payer = payerOfPatient(p, e); return <tr key={inv.id} className="border-t"><td className="p-2">{inv.id.slice(0, 8)}</td><td className="p-2">{new Date(inv.created_at).toLocaleString()}</td><td className="p-2 font-medium">{p?.full_name ?? "-"}</td><td className="p-2"><Badge className="rounded-full text-white" style={{ backgroundColor: payer === "NHIA" ? EMERALD : BLUE, color: "#FFFFFF" }}>{payer === "NHIA" ? "NHIA 10%" : "Private 100%"}</Badge></td><td className="p-2 text-right font-bold">{naira(inv.total_kobo)}</td><td className="p-2"><Badge className={inv.status === "paid" ? "" : ""} style={{ backgroundColor: inv.status === "paid" ? BLUE : "#F59E0B", color: "#FFFFFF" }}>{inv.status === "paid" ? "Paid → Pharmacy" : "Pending"}</Badge></td><td className="p-2 text-right"><button onClick={() => reprint(inv)} className="text-[11px] border rounded px-2 py-1 cursor-pointer" style={{ backgroundColor: "#FFFFFF", color: INK, borderColor: BORDER }}>🖨 Reprint</button></td></tr>; })}{!txPageItems.length && <tr><td colSpan={7} className="p-3 text-center text-muted-foreground">{txQuery ? `No transactions found for "${txQuery}"` : "No transactions yet"}</td></tr>}</tbody></table></div>
            <div className="flex justify-between items-center mt-3 flex-wrap gap-2"><span className="text-xs font-bold">Page {safeTxPage} of {totalTxPages} • {filteredTx.length} transactions • 10 per page</span><div className="flex gap-1"><Button size="sm" variant="outline" className="rounded-full cursor-pointer" disabled={safeTxPage <= 1} onClick={() => setTxPage((p) => Math.max(1, p - 1))}>← Prev</Button><Button size="sm" variant="outline" className="rounded-full cursor-pointer" disabled={safeTxPage >= totalTxPages} onClick={() => setTxPage((p) => Math.min(totalTxPages, p + 1))}>Next →</Button></div></div>
          </CardContent></Card>
        </div>
        {receipt && <PrintReceipt data={receipt} onClose={() => setReceipt(null)} />}
      </HospitalPortalShell>
    );
  }
  return (
    <HospitalPortalShell module="private_emr" ctx={ctx} title="Cashier" referenceLayout="reception" description="Cashier - collect payments and print receipts." allowed={["cashier", "reception_cashier", "billing_officer", "receptionist", "records_officer", "hospital_admin"]}>
      <div className="space-y-4 text-[13px]" style={{ ...PAGE_BG, color: INK, padding: "12px", borderRadius: "16px" }}>
        <style>{`/* COLOR-SAFE: solid hex overrides - old browsers ignore oklch / color-mix, so force solid colours here. New browsers also use these exact hexes, so old + new look identical. */ .text-muted-foreground{color:#475569 !important} .text-slate-500{color:#64748B !important} .text-blue-600{color:#0056D2 !important} .text-teal-700{color:#0F766E !important} .text-amber-600{color:#D97706 !important} .text-emerald-700{color:#047857 !important} .text-red-600{color:#DC2626 !important} .text-white{color:#FFFFFF !important} .bg-white{background-color:#FFFFFF !important} .bg-blue-50{background-color:#EFF6FF !important} .bg-amber-50{background-color:#FFFBEB !important} .bg-emerald-50{background-color:#ECFDF5 !important} .bg-gray-50{background-color:#F8FAFC !important} .bg-gray-100{background-color:#F1F5F9 !important} .bg-blue-600{background-color:#0056D2 !important} .bg-amber-500{background-color:#F59E0B !important} .border-blue-100{border-color:#BFDBFE !important} .border-teal-100{border-color:#99F6E4 !important} .border-amber-200{border-color:#FDE68A !important} .border-blue-600{border-color:#0056D2 !important} .border-blue-200{border-color:#BFDBFE !important} .border-t-blue-600{border-top-color:#0056D2 !important} .border-t-teal-500{border-top-color:#00A69C !important} .border-t-amber-500{border-top-color:#D97706 !important} .border-t-blue-500{border-top-color:#0056D2 !important} .border-t-emerald-500{border-top-color:#059669 !important} input,select,textarea{background-color:#FFFFFF !important;color:#0F172A !important;border-color:#CBD5E1 !important} table thead{background-color:#0056D2 !important;color:#FFFFFF !important} table thead th{color:#FFFFFF !important}`}</style>
        {/* TOP BANNER REMOVED — Hospital Cashier / NHIA 10% / PRIVATE 100% / HMO warning deleted as requested */}
        
        <div className="border rounded-xl px-3 py-2 flex flex-wrap items-center justify-between gap-2" style={{ backgroundColor: "#FFFFFF", color: INK, borderColor: BORDER }}><div className="flex items-center gap-2 text-xs"><Printer className="h-4 w-4" style={{ color: TEAL }} /><span className="font-bold">Receipt Printer:</span><span className="text-slate-500">Select once — saved for this computer</span></div><PrinterSelector /></div>
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
          <Card className="rounded-2xl border-t-4 shadow-sm" style={{ backgroundColor: "#FFFFFF", color: INK, borderTopColor: BLUE, borderColor: BORDER }}><CardContent className="p-3"><div className="text-[11px] text-muted-foreground font-bold">Total Sales Today</div><div className="text-lg font-black" style={{ color: BLUE }}>{naira(totalSales)}</div><div className="text-[11px] text-blue-600">▲ Today • {invoicesToday.length} invoices</div></CardContent></Card>
          <Card className="rounded-2xl border-t-4 shadow-sm" style={{ backgroundColor: "#FFFFFF", color: INK, borderTopColor: TEAL, borderColor: BORDER }}><CardContent className="p-3"><div className="text-[11px] text-muted-foreground font-bold">Cash in Hand</div><div className="text-lg font-black text-teal-700">{naira(cashInHand)}</div><div className="text-[11px] text-muted-foreground">Collected today</div></CardContent></Card>
          <Card className="rounded-2xl border-t-4 shadow-sm" style={{ backgroundColor: "#FFFFFF", color: INK, borderTopColor: AMBER, borderColor: BORDER }}><CardContent className="p-3"><div className="text-[11px] text-muted-foreground font-bold">NHIA Queue — Pay 10%</div><div className="text-lg font-black text-amber-600">{pendingNhis.length} waiting</div><div className="text-[11px] text-muted-foreground">After vetting</div></CardContent></Card>
          <Card className="rounded-2xl border-t-4 shadow-sm" style={{ backgroundColor: "#FFFFFF", color: INK, borderTopColor: BLUE, borderColor: BORDER }}><CardContent className="p-3"><div className="text-[11px] text-muted-foreground font-bold">Private Queue — Pay 100%</div><div className="text-lg font-black" style={{ color: BLUE }}>{pendingPrivate.length} waiting</div><div className="text-[11px] text-muted-foreground">Full payment</div></CardContent></Card>
          <Card className="rounded-2xl border-t-4 shadow-sm" style={{ backgroundColor: "#FFFFFF", color: INK, borderTopColor: EMERALD, borderColor: BORDER }}><CardContent className="p-3"><div className="text-[11px] text-muted-foreground font-bold">Pending Amount</div><div className="text-lg font-black text-emerald-700">{naira(pendingAmount)}</div><div className="text-[11px] text-muted-foreground">{claimPending} claims pending</div></CardContent></Card>
          <Card className="rounded-2xl shadow-sm" style={CARD_WHITE}><CardContent className="p-3"><div className="text-[11px] font-bold" style={{ color: INK }}>Revenue by Service</div><div className="mt-2 space-y-2">{donut.map((d) => <div key={d.k}><div className="flex items-center gap-1 text-[11px]" style={{ color: INK }}><span className="w-2 h-2 rounded-full inline-block shrink-0" style={{ backgroundColor: d.color }} />{d.k} • {d.pct}% • {naira(d.v)}</div><div className="h-2 rounded-full mt-1" style={{ backgroundColor: "#E2E8F0" }}><div className="h-2 rounded-full" style={{ backgroundColor: d.color, width: Math.max(4, d.pct) + "%" }} /></div></div>)}</div></CardContent></Card>
        </div>
        <div className="grid lg:grid-cols-12 gap-3">
          <Card className="lg:col-span-8 rounded-2xl border-2" style={{ backgroundColor: "#FFFFFF", color: INK, borderColor: "#BFDBFE" }}><CardContent className="p-4">
            <div className="flex flex-wrap justify-between gap-2 items-center"><div className="font-black text-base">💰 Cashier Queue — Who Pays Here? <span className="text-xs font-normal text-muted-foreground">NHIA 10% + Private 100% only • HMO excluded</span></div><div className="flex gap-1 flex-wrap"><Button size="sm" variant={payerFilter === "all" ? "default" : "outline"} className="rounded-full cursor-pointer" style={payerFilter === "all" ? BLUE_SOLID : { backgroundColor: "#FFFFFF", color: INK, borderColor: BORDER }} onClick={() => setPayerFilter("all")}>All ({pending.length})</Button><Button size="sm" variant={payerFilter === "NHIA" ? "default" : "outline"} className="rounded-full cursor-pointer" style={payerFilter === "NHIA" ? EMERALD_SOLID : { backgroundColor: "#FFFFFF", color: INK, borderColor: BORDER }} onClick={() => setPayerFilter("NHIA")}>🛡 NHIA 10% ({pendingNhis.length})</Button><Button size="sm" variant={payerFilter === "Private" ? "default" : "outline"} className="rounded-full cursor-pointer" style={payerFilter === "Private" ? BLUE_SOLID : { backgroundColor: "#FFFFFF", color: INK, borderColor: BORDER }} onClick={() => setPayerFilter("Private")}>👤 Private 100% ({pendingPrivate.length})</Button></div></div>
            <div className="flex gap-2 mt-3"><div className="relative flex-1"><Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by MRN, Name, NHIA ID..." className="pl-8 rounded-xl" /></div><Button variant="outline" className="rounded-xl" onClick={() => void load()}><RefreshCw className="h-4 w-4" /></Button></div>
            {selectedPatient ? (
              <div className="flex flex-wrap gap-2 items-center mt-3 rounded-xl p-3 border-2" style={{ backgroundColor: selectedPayer === "NHIA" ? "#ECFDF5" : "#EFF6FF", color: INK, borderColor: selectedPayer === "NHIA" ? "#6EE7B7" : "#BFDBFE" }}>
                <div className="w-10 h-10 rounded-full text-white flex items-center justify-center font-black" style={{ backgroundColor: selectedPayer === "NHIA" ? EMERALD : BLUE, color: "#FFFFFF" }}>{initials(selectedPatient.full_name)}</div>
                <div className="flex-1 min-w-0"><div className="font-black">{selectedPatient.full_name}</div><div className="text-[11px] text-muted-foreground">MRN: {selectedPatient.hospital_file_number || selectedPatient.mrn || "-"} • NHIA: {selectedPatient.nhis_id || selectedPatient.hmo_enrollee_id || "-"} • Phone: {selectedPatient.phone || "-"}</div></div>
                <Badge className="rounded-full text-white" style={{ backgroundColor: selectedPayer === "NHIA" ? EMERALD : BLUE, color: "#FFFFFF" }}>{selectedPayer === "NHIA" ? "🛡 NHIA — Pays 10% Only" : "👤 PRIVATE — Pays 100%"}</Badge>
                <Badge variant="outline" className="rounded-full">{selectedPayer}</Badge>
              </div>
            ) : <p className="text-sm text-muted-foreground mt-3">{loading ? "Loading..." : "No pending patient. Unpaid NHIA 10% / Private 100% invoices will appear here."}</p>}
            <div className="grid sm:grid-cols-2 gap-2 mt-3">{pageItems.map((e) => { const p = patientOf(e.hospital_patient_id); const inv = invoiceOf(e.id); const payer = payerOfPatient(p, e); const bal = inv ? inv.total_kobo - (inv.amount_paid_kobo ?? 0) : 0; const full = payer === "NHIA" ? Math.round((inv?.total_kobo ?? 0) / 0.10) : (inv?.total_kobo ?? 0); return <button key={e.id} onClick={() => setSelectedEncId(e.id)} className={`text-left border-2 rounded-2xl px-3 py-2 cursor-pointer hover:shadow ${selectedEnc?.id === e.id ? "" : ""}`} style={{ backgroundColor: selectedEnc?.id === e.id ? "#EFF6FF" : "#FFFFFF", color: INK, borderColor: selectedEnc?.id === e.id ? BLUE : BORDER }}><div className="flex justify-between gap-2"><span className="font-black truncate">{p?.full_name || `Enc ${e.id.slice(0, 8)}`}</span><Badge className="rounded-full text-white shrink-0" style={{ backgroundColor: payer === "NHIA" ? EMERALD : BLUE, color: "#FFFFFF" }}>{payer === "NHIA" ? "NHIA 10%" : "Private 100%"}</Badge></div><div className="text-[11px] text-muted-foreground">{p?.hospital_file_number || p?.mrn || ""} • {p?.phone || ""}</div><div className="text-xs mt-1">{payer === "NHIA" ? <>Full: {naira(full)} • NHIA covers {naira(full - bal)} • <b className="text-emerald-700">You pay {naira(bal)} (10%)</b></> : <>Total: <b style={{ color: BLUE }}>{naira(bal)} (100%)</b></>}</div><div className="text-[11px] font-bold mt-0.5">{selectedEnc?.id === e.id ? "✓ Selected" : "Tap to select →"}</div></button>; })}</div>
            {filteredPending.length === 0 ? <p className="text-sm text-muted-foreground text-center py-4 rounded-xl mt-3" style={{ backgroundColor: "#ECFDF5", color: INK, borderColor: "#6EE7B7", borderWidth: "1px" }}>✓ No one waiting in this queue. NHIA patients appear here only AFTER NHIA vetting. Private patients appear after Doctor prescribes.</p> : null}
            <div className="flex justify-between items-center mt-3 flex-wrap gap-2"><span className="text-xs font-bold">Page {safePage} of {totalPages} • {filteredPending.length} in queue • 12 per page</span><div className="flex gap-1"><Button size="sm" variant="outline" className="rounded-full cursor-pointer" disabled={safePage <= 1} onClick={() => setQueuePage((p) => Math.max(1, p - 1))}>← Prev</Button><Button size="sm" variant="outline" className="rounded-full cursor-pointer" disabled={safePage >= totalPages} onClick={() => setQueuePage((p) => Math.min(totalPages, p + 1))}>Next →</Button></div></div>
            <div className="font-black mt-5 text-base">🧾 Clinical Billing Cart (itemized)</div>
            <div className="border-2 rounded-2xl overflow-hidden mt-2">
              <table className="w-full text-[12px]"><thead className="text-white" style={BLUE_SOLID}><tr><th className="text-left p-2">Item</th><th className="text-left p-2">Dept.</th><th className="text-right p-2">Unit Price</th><th className="text-right p-2">Patient Pays</th><th className="text-right p-2">Total</th></tr></thead><tbody>{selectedLines.map((l) => { const amt = l.amount_kobo ?? l.unit_price_kobo ?? 0; return <tr key={l.id} className="border-t"><td className="p-2 font-medium">{l.name || l.service_name || l.description}</td><td className="p-2">{l.department || "Pharmacy"}</td><td className="p-2 text-right">{naira(l.unit_price_kobo ?? amt)}</td><td className="p-2 text-right font-bold">{naira(amt)}</td><td className="p-2 text-right font-black">{naira(amt)}</td></tr>; })}{!selectedLines.length && <tr><td colSpan={5} className="p-3 text-center text-muted-foreground">No items for selected patient</td></tr>}</tbody></table>
              <div className="flex justify-end p-3" style={{ backgroundColor: "#EFF6FF", color: INK, fontSize: "12px" }}><div className="w-[300px] space-y-1">{selectedPayer === "NHIA" ? <><div className="flex justify-between"><span>Full Drug Cost (100%)</span><b>{naira(selFull)}</b></div><div className="flex justify-between text-emerald-700"><span>NHIA Covers (90%)</span><b>− {naira(selNhisCovers)}</b></div><div className="flex justify-between border-t pt-1"><span className="font-black">Patient Pays at Cashier (10%)</span><b className="text-red-600 text-base">{naira(selBalance)}</b></div></> : <><div className="flex justify-between"><span>Full Cost (100%)</span><b>{naira(selFull)}</b></div><div className="flex justify-between border-t pt-1"><span className="font-black">Patient Pays at Cashier (100%)</span><b className="text-red-600 text-base">{naira(selBalance)}</b></div></>}<div className="text-[11px] text-muted-foreground">{selectedPayer === "NHIA" ? "After payment, Pharmacy dispenses. NHIA covers the rest." : "After payment, Pharmacy dispenses."}</div></div></div>
            </div>
          </CardContent></Card>
          <Card className="lg:col-span-4 rounded-2xl border-2" style={{ backgroundColor: "#FFFFFF", color: INK, borderColor: "#99F6E4" }}><CardContent className="p-4 space-y-3">
            <div className="font-black text-base">📈 Daily Collection Trend</div>
            <div className="flex items-end gap-1 h-[80px]">{trend.map((t) => <div key={t.label} className="flex-1 flex flex-col items-center gap-1"><div className="w-full rounded-t" style={{ backgroundColor: TEAL, height: `${Math.max(6, (t.val / maxTrend) * 70)}px` }} title={naira(t.val)} /><span className="text-[10px]">{t.label}</span></div>)}</div>
            <div className="font-black">💳 Process Payment & Actions</div>
            <div className="grid grid-cols-2 gap-2">
              <Button className="rounded-xl font-bold text-white" style={TEAL_SOLID} onClick={() => setShowAddService(true)}>+ ADD SERVICE</Button>
              <Button className="rounded-xl font-bold text-white" style={BLUE_SOLID} onClick={() => navigate({ to: "/hospital-billing" })}>APPLY TO NHIA</Button>
              <Button variant="outline" className="rounded-xl font-bold" onClick={() => navigate({ to: "/hospital-billing" })}>CLAIM SERVICES</Button>
              <Button variant="outline" className="rounded-xl font-bold" onClick={() => { if (selectedPatient) toast.success(`Claim copy for ${selectedPatient.full_name} — NHIA: ${selectedPatient.nhis_id || selectedPatient.hmo_enrollee_id || "-"}`); else toast.error("Select a patient first"); }}>CLAIM COPY / ID</Button>
            </div>
            <div className="text-[11px] font-black">Payment Modes</div>
            <div className="grid grid-cols-2 gap-2">
              {(["cash", "transfer", "pos", "wallet"] as const).map((m) => (<button key={m} onClick={() => setMethod(m)} className={`border-2 rounded-xl px-2 py-2 flex items-center gap-2 capitalize text-left cursor-pointer font-bold ${method === m ? "" : ""}`} style={{ backgroundColor: method === m ? "#EFF6FF" : "#FFFFFF", color: INK, borderColor: method === m ? BLUE : BORDER }}>{m === "cash" && <Banknote className="h-4 w-4" />} {m === "transfer" && <Smartphone className="h-4 w-4" />} {m === "pos" && <CreditCard className="h-4 w-4" />} {m === "wallet" && <Wallet className="h-4 w-4" />} {m === "pos" ? "POS Terminal" : m}</button>))}
            </div>
            <div className="rounded-xl border-2 p-3" style={{ backgroundColor: "#FFFBEB", color: INK, borderColor: "#FDE68A", fontSize: "12px" }}><div className="flex justify-between"><span className="font-black">{selectedPayer === "NHIA" ? "NHIA Co-pay Due (10%)" : "Private Amount Due (100%)"}</span><b className="text-red-600 text-base">{naira(selBalance)}</b></div><p className="text-[11px] text-muted-foreground mt-1">{selectedPayer === "NHIA" ? "Patient pays only 10% here. Pharmacy dispenses after this payment." : "Patient pays 100% here. Pharmacy dispenses after this payment."}</p></div>
            <Button disabled={!selectedEnc || busyId === selectedEnc.id || selBalance <= 0} onClick={() => selectedEnc && void collect(selectedEnc, method)} className="w-full h-12 text-[15px] font-black rounded-xl text-white cursor-pointer disabled:opacity-50" style={BLUE_SOLID}>{busyId ? "Processing..." : `✓ Collect ${naira(selBalance)} • ${selectedPayer === "NHIA" ? "NHIA 10%" : "Private 100%"} → Pharmacy`}</Button>
            <Button variant="outline" className="w-full rounded-xl font-bold" onClick={() => { if (selectedInvoice && selectedEnc) setReceipt(buildReceipt(selectedEnc, selectedInvoice, method, selectedInvoice.amount_paid_kobo || selectedInvoice.total_kobo)); else toast.error("Select a patient with invoice first"); }}><Printer className="h-4 w-4 mr-1" /> Print Receipt — {getPrinter() === "XP-Q200-80MM" ? "XP-Q200 80mm" : getPrinter()}</Button>
            <div className="border rounded-xl p-2" style={{ backgroundColor: "#EFF6FF", color: INK, borderColor: BORDER, fontSize: "11px" }}><b>Analytical Insights (Daily)</b><div className="mt-1">• {pending.length} pending • {claimPaid} paid • Collection rate {invoices.length ? Math.round((claimPaid / invoices.length) * 100) : 0}%</div><div>Collected today: {naira(cashInHand)}</div><div className="mt-1 font-bold text-emerald-700">✓ HMO = 0 here — HMO goes straight to Pharmacy</div></div>
          </CardContent></Card>
        </div>
        <div className="grid lg:grid-cols-12 gap-3">
          <Card className="lg:col-span-8 rounded-2xl border-2" style={CARD_WHITE}><CardContent className="p-4">
            <div className="flex flex-wrap items-center gap-2 justify-between"><div className="font-black" style={{ color: INK }}>Recent Transactions</div><Button size="sm" className="rounded-full font-bold cursor-pointer" style={BLUE_SOLID} onClick={() => setShowTxPage(true)}>Open in New Page</Button></div>
            <p className="text-sm mt-2" style={{ color: MUTED }}>Recent Transactions is hidden from the dashboard. Click Open to view it in a new page.</p>
            {showAddService && (<div className="mt-2 border rounded-xl p-3 flex flex-wrap gap-2 items-end" style={{ backgroundColor: "#F8FAFC", color: INK, borderColor: BORDER }}><div><label className="text-[11px] font-bold">Service Name</label><Input value={addServiceName} onChange={(e) => setAddServiceName(e.target.value)} placeholder="e.g. Consultation" className="w-[200px] rounded-lg" /></div><div><label className="text-[11px] font-bold">Price (₦)</label><Input type="number" value={addServicePrice} onChange={(e) => setAddServicePrice(e.target.value)} placeholder="5000" className="w-[120px] rounded-lg" /></div><Button className="text-white rounded-xl" style={TEAL_SOLID} onClick={async () => { if (!selectedInvoice || !addServiceName || !addServicePrice) { toast.error("Select patient + enter service + price"); return; } const { error } = await (supabase as any).from("hospital_invoice_items").insert({ invoice_id: selectedInvoice.id, service_name: addServiceName, name: addServiceName, unit_price_kobo: Number(addServicePrice) * 100, amount_kobo: Number(addServicePrice) * 100, quantity: 1 }); if (error) { const { error: e2 } = await supabase.from("hospital_invoices").update({ total_kobo: selectedInvoice.total_kobo + Number(addServicePrice) * 100 }).eq("id", selectedInvoice.id); if (e2) { toast.error(e2.message); return; } } toast.success(`Added ${addServiceName}`); setShowAddService(false); setAddServiceName(""); setAddServicePrice(""); await load(); }}>Add to Cart</Button><Button variant="outline" className="rounded-xl" onClick={() => setShowAddService(false)}>Cancel</Button></div>)}
          </CardContent></Card>
          <Card className="lg:col-span-4 rounded-2xl border-2"><CardContent className="p-4"><div className="font-black">Claim Status Breakdown</div><div className="flex gap-3 mt-2 text-center"><div className="flex-1 border rounded-xl p-2"><div className="text-lg font-black text-blue-600">{claimPaid}</div><div className="text-[11px]">Paid → Pharmacy</div></div><div className="flex-1 border rounded-xl p-2"><div className="text-lg font-black text-amber-600">{claimPending}</div><div className="text-[11px]">Pending at Cashier</div></div><div className="flex-1 border rounded-xl p-2"><div className="text-lg font-black">{invoices.length}</div><div className="text-[11px]">Total</div></div></div><div className="mt-2 text-[11px] text-muted-foreground">Nigerian currency: Naira (₦) • NHIA Data Protection Act Nigeria</div></CardContent></Card>
        </div>
        <div className="border rounded-xl px-3 py-2" style={{ backgroundColor: "#FFFBEB", color: INK, borderColor: "#FDE68A", fontSize: "11px" }}><button onClick={() => setDebugOpen(!debugOpen)} className="font-bold cursor-pointer">🔍 Debug: {invoices.filter(x=>x.status!=="paid").length} unpaid invoices • {pending.length} in Cashier queue • {debugOpen ? "Hide" : "Show"}</button>{debugOpen && <div className="mt-1 space-y-1">{invoices.filter(x=>x.status!=="paid").slice(0,10).map(inv => { const enc = encounters.find(e=>e.id===inv.encounter_id); const pat = enc ? patientOf(enc.hospital_patient_id) : undefined; return <div key={inv.id} className="border rounded px-2 py-1" style={{ backgroundColor: "#FFFFFF", color: INK, borderColor: BORDER }}>Invoice {inv.id.slice(0,8)} • Patient: {pat?.full_name || "NOT FOUND"} • Amount: {naira(inv.total_kobo)} • Status: {inv.status} • In queue: {pending.some(p=>p.id===inv.encounter_id) ? "YES ✅" : "NO ❌"} • <button className="underline font-bold cursor-pointer" onClick={() => { if(enc) setSelectedEncId(enc.id); }}>Select</button></div>; })}{invoices.filter(x=>x.status!=="paid").length===0 && <div>No unpaid invoices — Pharmacy did NOT create one yet. Go back to Pharmacy and check the toast.</div>}</div>}</div>
      </div>
      {receipt && <PrintReceipt data={receipt} onClose={() => setReceipt(null)} />}
    </HospitalPortalShell>
  );
}
