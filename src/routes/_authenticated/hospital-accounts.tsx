// @ts-nocheck
// hospital-accounts.tsx - Hospital Accountant Desk - COMPLETE + COLORFUL + 100% READY
// Repo path: src/routes/_authenticated/hospital-accounts.tsx
// WHAT IT DOES: one desk for the accountant - billed vs collected vs outstanding,
// cash vs online vs card vs claim, NHIA / HMO / Private breakdown, profit and loss,
// debtors with record-payment, income by service, pharmacy stock valuation,
// expenses, HMO / NHIA claims and vetting, cash book, and CSV exports.
// TABLES: hospital_invoices, hospital_invoice_items, hospital_drugs,
// hospital_stock_movements, hospital_expenses, hmo_claims, hmo_approval_requests,
// hospital_payments_log, payments. Run hospital-accountant.sql once.
// RULES: NHIA drugs 10% copay / 90% covered, HMO 0% / 100% covered, Private 100%.
// No prompt() / alert() / confirm() anywhere - dialogs + toast only.
import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useHospital } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import {
  AlertTriangle, Banknote, Calculator, CheckCircle2, CreditCard, Download,
  Landmark, PiggyBank, Plus, Printer, Receipt, RefreshCw, Search,
  ShieldCheck, Smartphone, Trash2, TrendingDown, TrendingUp, Users, Wallet, X,
} from "lucide-react";
import StaffSessionBanner from "@/components/StaffSessionBanner";

export const Route = createFileRoute("/_authenticated/hospital-accounts")({
  head: () => ({
    meta: [
      { title: "Hospital Accounts & Finance Desk - D-Coramed" },
      { name: "description", content: "Hospital accountant desk: income, collections, outstanding bills, cash versus online takings, pharmacy cost of goods, stock valuation and exportable ledgers." },
      { property: "og:title", content: "Hospital Accounts & Finance Desk - D-Coramed" },
      { property: "og:description", content: "Income, collections, outstanding bills and pharmacy stock accounting in one desk." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: HospitalAccounts,
});

type Any = Record<string, any>;
function num(v: any) { const n = Number(v); return Number.isFinite(n) ? n : 0; }
function naira(kobo: any) { return "N" + (num(kobo) / 100).toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
function nairaN(n: any) { return "N" + num(n).toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
function fmtDay(iso?: string | null) { if (!iso) return "-"; const d = new Date(iso); if (Number.isNaN(d.getTime())) return String(iso); return d.toLocaleDateString("en-NG", { day: "2-digit", month: "short", year: "numeric" }); }
function fmtTime(iso?: string | null) { if (!iso) return ""; try { return new Date(iso).toLocaleTimeString("en-NG", { hour: "2-digit", minute: "2-digit" }); } catch { return ""; } }
function isoDaysAgo(days: number) { const d = new Date(); d.setDate(d.getDate() - days); return d.toISOString().slice(0, 10); }
function csvSafe(v: any) { const s = String(v ?? ""); if (/[",\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"'; return s; }
function downloadCsv(filename: string, rows: any[][]) {
  const csv = rows.map((r) => r.map((c) => csvSafe(c)).join(",")).join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a"); a.href = url; a.download = filename; a.click(); URL.revokeObjectURL(url);
}

const EXPENSE_CATEGORIES = ["Salary", "Rent", "Utilities", "Medical Supplies", "Drugs Purchase", "Equipment", "Maintenance", "Transport", "Food", "Cleaning", "Marketing", "Tax / Levy", "Other"];
const PAY_METHODS = ["Cash", "Mobile", "Card", "Transfer", "Claim"];

function HospitalAccounts() {
  const ctx = useHospital();
  const hospitalId = ctx.hospital?.id ?? null;
  const hospitalName = ctx.hospital?.name || "Hospital";
  const [from, setFrom] = useState(isoDaysAgo(30));
  const [to, setTo] = useState(new Date().toISOString().slice(0, 10));
  const [preset, setPreset] = useState("30");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [invoices, setInvoices] = useState<Any[]>([]);
  const [items, setItems] = useState<Any[]>([]);
  const [drugs, setDrugs] = useState<Any[]>([]);
  const [moves, setMoves] = useState<Any[]>([]);
  const [expenses, setExpenses] = useState<Any[]>([]);
  const [claims, setClaims] = useState<Any[]>([]);
  const [approvals, setApprovals] = useState<Any[]>([]);
  const [payLogs, setPayLogs] = useState<Any[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [methodFilter, setMethodFilter] = useState("all");
  const [payerFilter, setPayerFilter] = useState("all");
  const [payOpen, setPayOpen] = useState(false);
  const [payInvoice, setPayInvoice] = useState<Any | null>(null);
  const [payForm, setPayForm] = useState({ amount: "", method: "Cash", note: "" });
  const [expenseOpen, setExpenseOpen] = useState(false);
  const [expenseForm, setExpenseForm] = useState({ title: "", category: "Other", amount: "", vendor: "", method: "Cash", date: new Date().toISOString().slice(0, 10), note: "" });
  const [detail, setDetail] = useState<Any | null>(null);
  const [detailItems, setDetailItems] = useState<Any[]>([]);

  const applyPreset = (p: string) => {
    setPreset(p);
    const today = new Date().toISOString().slice(0, 10);
    if (p === "today") { setFrom(today); setTo(today); }
    if (p === "7") { setFrom(isoDaysAgo(6)); setTo(today); }
    if (p === "30") { setFrom(isoDaysAgo(29)); setTo(today); }
    if (p === "month") { const d = new Date(); setFrom(d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-01"); setTo(today); }
  };

  const load = useCallback(async () => {
    if (!hospitalId) { setLoading(false); return; }
    setLoading(true);
    const start = new Date(from + "T00:00:00").toISOString();
    const end = new Date(to + "T23:59:59").toISOString();
    try {
      const invRes: any = await supabase.from("hospital_invoices").select("*").eq("hospital_id", hospitalId).gte("created_at", start).lte("created_at", end).order("created_at", { ascending: false }).limit(1000);
      const invRows: Any[] = invRes.error ? [] : (invRes.data || []);
      if (invRes.error) console.warn("invoices warn:", invRes.error.message);
      // Patient names via encounter -> patient. No embedded join, so it works even without an FK.
      const encIds = Array.from(new Set(invRows.map((r) => r.encounter_id).filter(Boolean)));
      let encById: Record<string, Any> = {}; let patById: Record<string, Any> = {};
      if (encIds.length) {
        const encRes: any = await supabase.from("hospital_encounters").select("id, hospital_patient_id, diagnosis").in("id", encIds);
        if (!encRes.error && encRes.data) (encRes.data as Any[]).forEach((e) => { encById[e.id] = e; });
        const patIds = Array.from(new Set(Object.values(encById).map((e: Any) => e.hospital_patient_id).filter(Boolean)));
        if (patIds.length) {
          const patRes: any = await supabase.from("hospital_patients").select("id, mrn, full_name, phone, payer_type, hmo_provider, hmo_name").in("id", patIds);
          if (!patRes.error && patRes.data) (patRes.data as Any[]).forEach((p) => { patById[p.id] = p; });
        }
      }
      const enriched = invRows.map((r) => {
        const enc = r.encounter_id ? encById[r.encounter_id] : null;
        const pat = enc ? patById[enc.hospital_patient_id] : null;
        const payerRaw = String(r.payer_type || pat?.payer_type || "").toLowerCase();
        const payer = payerRaw.includes("nhia") || payerRaw.includes("nhia") ? "NHIA" : payerRaw.includes("hmo") || payerRaw.includes("insurance") || payerRaw.includes("claim") ? "HMO" : "Private";
        return { ...r, invoice_no: r.invoice_number || String(r.id || "").slice(0, 8), patient: pat ? pat.full_name : (r.patient_name || r.customer_name || "Walk-in / General"), patient_mrn: pat ? pat.mrn : (r.patient_mrn || ""), patient_phone: pat ? pat.phone : "", payer_label: payer, total: num(r.total_kobo) / 100 || num(r.total_ngn) || num(r.total) || 0, paid: num(r.amount_paid_kobo) / 100 || num(r.amount_paid) || 0, covered: num(r.nhis_covered_kobo) / 100 || 0, balance: Math.max(0, (num(r.total_kobo) / 100 || num(r.total_ngn) || 0) - (num(r.amount_paid_kobo) / 100 || num(r.amount_paid) || 0)) };
      });
      setInvoices(enriched);
      const ids = invRows.map((i) => i.id);
      if (ids.length) {
        const itRes: any = await supabase.from("hospital_invoice_items").select("*").in("invoice_id", ids);
        if (!itRes.error) setItems(itRes.data || []);
      } else setItems([]);
      const drRes: any = await supabase.from("hospital_drugs").select("*").eq("hospital_id", hospitalId).order("name");
      if (!drRes.error) setDrugs(drRes.data || []);
      const mvRes: any = await supabase.from("hospital_stock_movements").select("*").eq("hospital_id", hospitalId).gte("created_at", start).lte("created_at", end).order("created_at", { ascending: false }).limit(2000);
      if (!mvRes.error) setMoves(mvRes.data || []);
      const exRes: any = await supabase.from("hospital_expenses").select("*").eq("hospital_id", hospitalId).gte("expense_date", from).lte("expense_date", to).order("expense_date", { ascending: false }).limit(1000);
      if (!exRes.error) setExpenses(exRes.data || []); else { if (String(exRes.error.message || "").includes("does not exist") || String(exRes.error.message || "").includes("could not find")) toast.error("Run hospital-accountant.sql once to create the expenses table."); setExpenses([]); }
      const clRes: any = await supabase.from("hmo_claims").select("*").order("created_at", { ascending: false }).limit(500);
      if (!clRes.error) setClaims(clRes.data || []);
      const apRes: any = await supabase.from("hmo_approval_requests").select("*").order("created_at", { ascending: false }).limit(500);
      if (!apRes.error) setApprovals(apRes.data || []);
      const plRes: any = await supabase.from("hospital_payments_log").select("*").eq("hospital_id", hospitalId).gte("created_at", start).lte("created_at", end).order("created_at", { ascending: false }).limit(500);
      if (!plRes.error) setPayLogs(plRes.data || []);
    } catch (e: any) { toast.error(e?.message || "Could not load accountant data."); }
    finally { setLoading(false); }
  }, [hospitalId, from, to]);

  useEffect(() => { void load(); }, [load]);

  const totals = useMemo(() => {
    const billed = invoices.reduce((s, i) => s + num(i.total), 0);
    const collected = invoices.reduce((s, i) => s + num(i.paid), 0);
    const outstanding = invoices.reduce((s, i) => s + num(i.balance), 0);
    const covered = invoices.reduce((s, i) => s + num(i.covered), 0);
    const online = invoices.filter((i) => i.paid_online).reduce((s, i) => s + num(i.paid), 0);
    const cash = invoices.filter((i) => !i.paid_online && String(i.payment_method || "").toLowerCase() === "cash").reduce((s, i) => s + num(i.paid), 0);
    const card = invoices.filter((i) => String(i.payment_method || "").toLowerCase() === "card").reduce((s, i) => s + num(i.paid), 0);
    const mobile = invoices.filter((i) => String(i.payment_method || "").toLowerCase() === "mobile").reduce((s, i) => s + num(i.paid), 0);
    const claimValue = invoices.filter((i) => String(i.status || "").toLowerCase() === "pending_vetting" || String(i.payment_method || "").toLowerCase() === "claim").reduce((s, i) => s + num(i.total), 0);
    const purchases = moves.filter((m) => m.direction === "in").reduce((s, m) => s + num(m.quantity) * (num(m.unit_value_kobo) / 100), 0);
    const issuedValue = moves.filter((m) => m.direction === "out").reduce((s, m) => s + num(m.quantity) * (num(m.unit_value_kobo) / 100), 0);
    const wastage = moves.filter((m) => m.direction === "out" && ["damaged", "expired", "theft_loss", "wastage", "expired"].includes(String(m.reason || ""))).reduce((s, m) => s + num(m.quantity) * (num(m.unit_value_kobo) / 100), 0);
    const stockCost = drugs.reduce((s, d) => s + num(d.stock_on_hand) * (num(d.cost_price_kobo) / 100), 0);
    const stockSale = drugs.reduce((s, d) => s + num(d.stock_on_hand) * (num(d.unit_price_kobo) / 100), 0);
    const expensesTotal = expenses.reduce((s, e) => s + num(e.amount_ngn ?? e.amount), 0);
    const cogs = issuedValue;
    const gross = billed - cogs - wastage;
    const net = billed - cogs - wastage - expensesTotal;
    const netCollected = collected - expensesTotal - purchases;
    const claimsPending = claims.filter((c) => /vetting|pending/i.test(String(c.status || ""))).reduce((s, c) => s + num(c.amount_ngn), 0);
    const claimsApproved = claims.filter((c) => /approved/i.test(String(c.status || ""))).reduce((s, c) => s + num(c.amount_ngn), 0);
    return { billed, collected, outstanding, covered, online, cash, card, mobile, claimValue, purchases, issuedValue, wastage, stockCost, stockSale, expensesTotal, cogs, gross, net, netCollected, claimsPending, claimsApproved };
  }, [invoices, moves, drugs, expenses, claims]);

  const byCategory = useMemo(() => {
    const map = new Map<string, number>();
    for (const i of items) map.set(String(i.category || "Service"), (map.get(String(i.category || "Service")) || 0) + num(i.quantity) * (num(i.unit_price_kobo) / 100));
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  }, [items]);

  const byPayer = useMemo(() => {
    const map = new Map<string, { billed: number; collected: number; covered: number; count: number }>();
    for (const i of invoices) { const k = i.payer_label || "Private"; const cur = map.get(k) || { billed: 0, collected: 0, covered: 0, count: 0 }; cur.billed += num(i.total); cur.collected += num(i.paid); cur.covered += num(i.covered); cur.count += 1; map.set(k, cur); }
    return [...map.entries()];
  }, [invoices]);

  const byMethod = useMemo(() => {
    const map = new Map<string, number>();
    for (const i of invoices) { const k = i.paid_online ? "Online" : (i.payment_method || "Cash"); map.set(k, (map.get(k) || 0) + num(i.paid)); }
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  }, [invoices]);

  const byExpenseCat = useMemo(() => {
    const map = new Map<string, number>();
    for (const e of expenses) map.set(String(e.category || "Other"), (map.get(String(e.category || "Other")) || 0) + num(e.amount_ngn ?? e.amount));
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  }, [expenses]);

  const daily = useMemo(() => {
    const map = new Map<string, { billed: number; collected: number }>();
    for (const i of invoices) { const d = String(i.created_at || "").slice(0, 10); const cur = map.get(d) || { billed: 0, collected: 0 }; cur.billed += num(i.total); cur.collected += num(i.paid); map.set(d, cur); }
    return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0])).slice(-14);
  }, [invoices]);
  const maxDaily = Math.max(1, ...daily.map(([, v]) => v.billed));

  const filteredInvoices = useMemo(() => {
    const q = search.trim().toLowerCase();
    return invoices.filter((t) => {
      if (statusFilter !== "all" && String(t.status || "").toLowerCase() !== statusFilter) return false;
      if (methodFilter !== "all" && String(t.payment_method || "").toLowerCase() !== methodFilter.toLowerCase() && !(methodFilter === "Online" && t.paid_online)) return false;
      if (payerFilter !== "all" && t.payer_label !== payerFilter) return false;
      if (!q) return true;
      return [t.invoice_no, t.patient, t.patient_mrn, t.patient_phone, t.status, t.payment_method].join(" ").toLowerCase().includes(q);
    });
  }, [invoices, search, statusFilter, methodFilter, payerFilter]);

  const unpaid = invoices.filter((i) => num(i.balance) > 0);
  const lowStock = drugs.filter((d) => num(d.stock_on_hand) <= num(d.reorder_level));
  const expiring = drugs.filter((d) => d.expiry_date && new Date(d.expiry_date).getTime() - Date.now() < 90 * 86400000);
  const cashBook = useMemo(() => {
    const rows: Any[] = [];
    invoices.forEach((i) => { if (num(i.paid) > 0) rows.push({ date: i.paid_at || i.created_at, type: "IN - Invoice payment", ref: i.invoice_no, desc: "Payment from " + i.patient + " (" + i.payer_label + ")", inflow: num(i.paid), outflow: 0 }); });
    expenses.forEach((e) => rows.push({ date: (e.expense_date || e.created_at || "") + "T00:00:00", type: "OUT - Expense", ref: e.receipt_ref || String(e.id || "").slice(0, 8), desc: (e.title || "") + " - " + (e.vendor || "") + " (" + (e.category || "") + ")", inflow: 0, outflow: num(e.amount_ngn ?? e.amount) }));
    moves.filter((m) => m.direction === "in").forEach((m) => rows.push({ date: m.created_at, type: "OUT - Stock purchase", ref: m.reference || String(m.id || "").slice(0, 8), desc: "Stock in: " + (drugs.find((d) => d.id === m.drug_id)?.name || "Item") + " x " + m.quantity, inflow: 0, outflow: num(m.quantity) * (num(m.unit_value_kobo) / 100) }));
    rows.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    let bal = 0; const withBal = rows.map((r) => { bal += num(r.inflow) - num(r.outflow); return { ...r, balance: bal }; });
    return { rows: withBal, inflow: rows.reduce((s, r) => s + num(r.inflow), 0), outflow: rows.reduce((s, r) => s + num(r.outflow), 0) };
  }, [invoices, expenses, moves, drugs]);

  const openPay = (inv: Any) => { setPayInvoice(inv); setPayForm({ amount: String(num(inv.balance)), method: "Cash", note: "" }); setPayOpen(true); };
  const savePayment = async () => {
    if (!payInvoice) return;
    const amt = num(payForm.amount);
    if (amt <= 0) { toast.error("Enter an amount above 0."); return; }
    if (amt > num(payInvoice.balance) + 0.01) { toast.error("Amount is more than the balance of " + nairaN(payInvoice.balance)); return; }
    setSaving(true);
    try {
      const newPaidKobo = Math.round((num(payInvoice.paid) + amt) * 100);
      const newStatus = (num(payInvoice.paid) + amt) >= num(payInvoice.total) - 0.01 ? "paid" : "partial";
      const res: any = await supabase.from("hospital_invoices").update({ amount_paid_kobo: newPaidKobo, status: newStatus, paid_at: new Date().toISOString(), payment_method: payForm.method }).eq("id", payInvoice.id);
      if (res.error) throw res.error;
      await (supabase as any).from("hospital_payments_log").insert({ hospital_id: hospitalId, type: "payment", amount_kobo: Math.round(amt * 100), status: "paid", reference: "PAY-" + Date.now().toString().slice(-8) });
      if (payInvoice.patient) { try { const patRes: any = await supabase.from("hospital_patients").select("id").eq("mrn", payInvoice.patient_mrn).limit(1).maybeSingle(); if (patRes.data) await (supabase as any).from("payments").insert({ patient_id: patRes.data.id, amount: Math.round(amt), amount_ngn: amt, method: payForm.method, channel: payForm.method, status: "paid", paid_at: new Date().toISOString(), cashier_id: null }); } catch { /* payments log is optional */ } }
      toast.success("Payment of " + nairaN(amt) + " recorded for " + payInvoice.invoice_no);
      setPayOpen(false); await load();
    } catch (e: any) { toast.error(e?.message || "Could not record payment."); }
    finally { setSaving(false); }
  };

  const saveExpense = async () => {
    const amt = num(expenseForm.amount);
    if (!expenseForm.title.trim()) { toast.error("Enter what the expense is for."); return; }
    if (amt <= 0) { toast.error("Enter an amount above 0."); return; }
    setSaving(true);
    try {
      const res: any = await supabase.from("hospital_expenses").insert({ hospital_id: hospitalId, title: expenseForm.title.trim(), category: expenseForm.category, amount_ngn: amt, vendor: expenseForm.vendor.trim() || null, payment_method: expenseForm.method, expense_date: expenseForm.date, note: expenseForm.note.trim() || null, status: "approved", created_by: null });
      if (res.error) throw res.error;
      toast.success("Expense saved: " + expenseForm.title + " - " + nairaN(amt));
      setExpenseOpen(false); setExpenseForm({ title: "", category: "Other", amount: "", vendor: "", method: "Cash", date: new Date().toISOString().slice(0, 10), note: "" }); await load();
    } catch (e: any) { toast.error(e?.message || "Could not save expense. Run hospital-accountant.sql once."); }
    finally { setSaving(false); }
  };

  const deleteExpense = async (id: string) => {
    try { const res: any = await supabase.from("hospital_expenses").delete().eq("id", id); if (res.error) throw res.error; toast.success("Expense deleted."); await load(); } catch (e: any) { toast.error(e?.message || "Could not delete."); }
  };

  const updateClaim = async (row: Any, table: string, next: string) => {
    try { const res: any = await supabase.from(table).update({ status: next }).eq("id", row.id); if (res.error) throw res.error; toast.success("Marked " + next); await load(); } catch (e: any) { toast.error(e?.message || "Could not update."); }
  };

  const openDetail = async (row: Any) => {
    setDetail(row); setDetailItems([]);
    try { const res: any = await supabase.from("hospital_invoice_items").select("*").eq("invoice_id", row.id); if (!res.error) setDetailItems(res.data || []); } catch { /* optional */ }
  };

  const exportBills = () => downloadCsv("hospital-bills-" + from + "-to-" + to + ".csv", [["Invoice", "Date", "Patient", "MRN", "Payer", "Status", "Method", "Total (NGN)", "Paid (NGN)", "Balance (NGN)", "Covered (NGN)"], ...filteredInvoices.map((i) => [i.invoice_no, fmtDay(i.created_at) + " " + fmtTime(i.created_at), i.patient, i.patient_mrn, i.payer_label, i.status, i.paid_online ? "Online" : (i.payment_method || ""), num(i.total).toFixed(2), num(i.paid).toFixed(2), num(i.balance).toFixed(2), num(i.covered).toFixed(2)])]);
  const exportExpenses = () => downloadCsv("hospital-expenses-" + from + "-to-" + to + ".csv", [["Date", "Title", "Category", "Vendor", "Method", "Amount (NGN)", "Note"], ...expenses.map((e) => [e.expense_date, e.title, e.category, e.vendor || "", e.payment_method || "", num(e.amount_ngn ?? e.amount).toFixed(2), e.note || ""])]);
  const exportPL = () => downloadCsv("hospital-pl-" + from + "-to-" + to + ".csv", [["Profit and Loss", "Amount (NGN)"], ["Billed income", totals.billed.toFixed(2)], ["Less: Cost of drugs issued (COGS)", totals.cogs.toFixed(2)], ["Less: Wastage / losses", totals.wastage.toFixed(2)], ["Gross profit", totals.gross.toFixed(2)], ["Less: Operating expenses", totals.expensesTotal.toFixed(2)], ["Net profit (on billed income)", totals.net.toFixed(2)], ["Collected in period", totals.collected.toFixed(2)], ["Outstanding (receivables)", totals.outstanding.toFixed(2)], ["Stock on hand at cost", totals.stockCost.toFixed(2)]]);
  const exportCashBook = () => downloadCsv("hospital-cashbook-" + from + "-to-" + to + ".csv", [["Date", "Type", "Ref", "Description", "Inflow (NGN)", "Outflow (NGN)", "Balance (NGN)"], ...cashBook.rows.map((r) => [fmtDay(r.date), r.type, r.ref, r.desc, num(r.inflow).toFixed(2), num(r.outflow).toFixed(2), num(r.balance).toFixed(2)])]);

  const drugName = (id: string) => drugs.find((d) => d.id === id)?.name ?? "Item";

  return (
    <HospitalPortalShell ctx={ctx} title="Accounts & finance desk" description="Money billed, money collected, what patients still owe, and how pharmacy stock affects the books - for any date range you choose." allowed={["accountant", "cashier", "reception_cashier", "billing_officer", "nhis_billing_officer", "admin", "super_admin"]} module="accounting_suite">
      <StaffSessionBanner />
      <div className="space-y-3 bg-slate-100 p-1">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-emerald-700 p-4 text-white">
          <div><h1 className="text-2xl font-black">Hospital Accounts - {hospitalName}</h1><p className="text-sm text-emerald-100">Billed, collected, owing, expenses, pharmacy and claims - one desk, {from} to {to}.</p></div>
          <div className="flex flex-wrap gap-2"><Button className="bg-white text-emerald-700 hover:bg-emerald-50" onClick={() => void load()}><RefreshCw className="mr-2 h-4 w-4" />Refresh</Button><Button className="bg-amber-400 text-slate-900 hover:bg-amber-300" onClick={() => setExpenseOpen(true)}><Plus className="mr-2 h-4 w-4" />Add Expense</Button><Button className="bg-blue-600 text-white hover:bg-blue-700" onClick={exportBills}><Download className="mr-2 h-4 w-4" />Export Bills</Button></div>
        </div>

        <div className="flex flex-wrap items-end gap-2 rounded-xl bg-white p-3">
          <div className="flex gap-1">{["today", "7", "30", "month"].map((p) => <Button key={p} size="sm" variant={preset === p ? "default" : "outline"} className={preset === p ? "bg-emerald-700 hover:bg-emerald-800" : ""} onClick={() => applyPreset(p)}>{p === "today" ? "Today" : p === "7" ? "7 days" : p === "30" ? "30 days" : "This month"}</Button>)}</div>
          <div><Label>From</Label><Input type="date" value={from} onChange={(e) => { setFrom(e.target.value); setPreset("custom"); }} className="w-40" /></div>
          <div><Label>To</Label><Input type="date" value={to} onChange={(e) => { setTo(e.target.value); setPreset("custom"); }} className="w-40" /></div>
          <div className="relative min-w-[220px] flex-1"><Search className="absolute left-2 top-2.5 h-4 w-4 text-slate-400" /><Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search invoice, patient, MRN..." className="pl-8" /></div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-md border border-slate-300 bg-white px-2 py-2 text-sm"><option value="all">All statuses</option><option value="paid">Paid</option><option value="partial">Partial</option><option value="pending_vetting">Pending vetting</option><option value="pending">Pending</option></select>
          <select value={payerFilter} onChange={(e) => setPayerFilter(e.target.value)} className="rounded-md border border-slate-300 bg-white px-2 py-2 text-sm"><option value="all">All payers</option><option value="NHIA">NHIA</option><option value="HMO">HMO</option><option value="Private">Private</option></select>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="border-l-4 border-blue-600 bg-white"><CardContent className="p-4"><div className="flex items-center gap-2 text-xs font-bold text-slate-500"><TrendingUp className="h-4 w-4 text-blue-600" />BILLED IN PERIOD</div><div className="mt-1 text-2xl font-black text-blue-700">{nairaN(totals.billed)}</div><div className="text-xs text-slate-500">{invoices.length} invoices</div></CardContent></Card>
          <Card className="border-l-4 border-emerald-600 bg-white"><CardContent className="p-4"><div className="flex items-center gap-2 text-xs font-bold text-slate-500"><Wallet className="h-4 w-4 text-emerald-600" />COLLECTED</div><div className="mt-1 text-2xl font-black text-emerald-700">{nairaN(totals.collected)}</div><div className="text-xs text-slate-500">Cash {nairaN(totals.cash)} - Online {nairaN(totals.online)}</div></CardContent></Card>
          <Card className="border-l-4 border-rose-600 bg-white"><CardContent className="p-4"><div className="flex items-center gap-2 text-xs font-bold text-slate-500"><Users className="h-4 w-4 text-rose-600" />OUTSTANDING (DEBTORS)</div><div className="mt-1 text-2xl font-black text-rose-600">{nairaN(totals.outstanding)}</div><div className="text-xs text-slate-500">{unpaid.length} bills still owing</div></CardContent></Card>
          <Card className="border-l-4 border-violet-600 bg-white"><CardContent className="p-4"><div className="flex items-center gap-2 text-xs font-bold text-slate-500"><ShieldCheck className="h-4 w-4 text-violet-600" />INSURANCE COVERED / CLAIMS PENDING</div><div className="mt-1 text-2xl font-black text-violet-700">{nairaN(totals.covered)}</div><div className="text-xs text-slate-500">Claims pending {nairaN(totals.claimsPending)} - Vetting {nairaN(totals.claimValue)}</div></CardContent></Card>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="border-l-4 border-amber-500 bg-white"><CardContent className="p-4"><div className="flex items-center gap-2 text-xs font-bold text-slate-500"><TrendingDown className="h-4 w-4 text-amber-600" />EXPENSES</div><div className="mt-1 text-2xl font-black text-amber-600">{nairaN(totals.expensesTotal)}</div><div className="text-xs text-slate-500">{expenses.length} expense lines</div></CardContent></Card>
          <Card className="border-l-4 border-teal-600 bg-white"><CardContent className="p-4"><div className="flex items-center gap-2 text-xs font-bold text-slate-500"><PiggyBank className="h-4 w-4 text-teal-600" />NET PROFIT (BILLED)</div><div className="mt-1 text-2xl font-black text-teal-700">{nairaN(totals.net)}</div><div className="text-xs text-slate-500">Gross {nairaN(totals.gross)} - Expenses {nairaN(totals.expensesTotal)}</div></CardContent></Card>
          <Card className="border-l-4 border-slate-600 bg-white"><CardContent className="p-4"><div className="flex items-center gap-2 text-xs font-bold text-slate-500"><Calculator className="h-4 w-4 text-slate-600" />STOCK ON HAND</div><div className="mt-1 text-2xl font-black text-slate-700">{nairaN(totals.stockCost)}</div><div className="text-xs text-slate-500">Sale value {nairaN(totals.stockSale)} - COGS {nairaN(totals.cogs)}</div></CardContent></Card>
          <Card className="border-l-4 border-red-600 bg-white"><CardContent className="p-4"><div className="flex items-center gap-2 text-xs font-bold text-slate-500"><AlertTriangle className="h-4 w-4 text-red-600" />WASTAGE / LOSSES</div><div className="mt-1 text-2xl font-black text-red-600">{nairaN(totals.wastage)}</div><div className="text-xs text-slate-500">Purchases {nairaN(totals.purchases)} - Issued {nairaN(totals.issuedValue)}</div></CardContent></Card>
        </div>

        {(lowStock.length > 0 || expiring.length > 0) && <Card className="border border-red-300 bg-red-50"><CardContent className="flex gap-3 p-4 text-sm"><AlertTriangle className="h-5 w-5 shrink-0 text-red-600" /><div>{lowStock.length > 0 && <p><b>{lowStock.length} medicine(s) need restocking:</b> {lowStock.slice(0, 6).map((d) => d.name).join(", ")}</p>}{expiring.length > 0 && <p className="mt-1"><b>{expiring.length} expiring within 90 days:</b> {expiring.slice(0, 6).map((d) => d.name).join(", ")}</p>}</div></CardContent></Card>}

        <Tabs defaultValue="overview">
          <TabsList className="flex flex-wrap bg-white"><TabsTrigger value="overview">Overview / P and L</TabsTrigger><TabsTrigger value="bills">Bills</TabsTrigger><TabsTrigger value="debtors">Debtors</TabsTrigger><TabsTrigger value="income">Income by Service</TabsTrigger><TabsTrigger value="pharmacy">Pharmacy</TabsTrigger><TabsTrigger value="expenses">Expenses</TabsTrigger><TabsTrigger value="claims">Claims / Vetting</TabsTrigger><TabsTrigger value="cashbook">Cash Book</TabsTrigger></TabsList>

          <TabsContent value="overview" className="space-y-3 pt-3">
            <div className="grid gap-3 lg:grid-cols-2">
              <Card className="border-t-4 border-emerald-600"><CardHeader><CardTitle className="flex justify-between">Profit and Loss <Button size="sm" variant="outline" onClick={exportPL}><Download className="mr-1 h-3 w-3" />Export P and L</Button></CardTitle></CardHeader><CardContent className="space-y-2 text-sm">
                <div className="flex justify-between"><span>Billed income</span><b>{nairaN(totals.billed)}</b></div>
                <div className="flex justify-between text-red-600"><span>Less: Cost of drugs issued (COGS)</span><b>- {nairaN(totals.cogs)}</b></div>
                <div className="flex justify-between text-red-600"><span>Less: Wastage / losses</span><b>- {nairaN(totals.wastage)}</b></div>
                <div className="flex justify-between border-t pt-2 font-bold"><span>Gross profit</span><b>{nairaN(totals.gross)}</b></div>
                <div className="flex justify-between text-red-600"><span>Less: Operating expenses</span><b>- {nairaN(totals.expensesTotal)}</b></div>
                <div className="flex justify-between border-t pt-2 text-base font-black"><span>Net profit (on billed income)</span><b className={totals.net >= 0 ? "text-emerald-700" : "text-red-600"}>{nairaN(totals.net)}</b></div>
                <div className="flex justify-between"><span>Collected in period</span><b>{nairaN(totals.collected)}</b></div>
                <div className="flex justify-between"><span>Outstanding (receivables)</span><b>{nairaN(totals.outstanding)}</b></div>
                <div className="flex justify-between"><span>Cash left after expenses + stock purchases (collected basis)</span><b>{nairaN(totals.netCollected)}</b></div>
              </CardContent></Card>
              <Card className="border-t-4 border-blue-600"><CardHeader><CardTitle>Daily billed vs collected (last 14 days)</CardTitle></CardHeader><CardContent className="space-y-2">
                {daily.length === 0 ? <p className="text-sm text-slate-500">No bills in this period.</p> : daily.map(([d, v]) => <div key={d} className="flex items-center gap-2 text-xs"><span className="w-24 shrink-0">{fmtDay(d)}</span><div className="h-4 flex-1 overflow-hidden rounded bg-slate-100"><div className="h-4 bg-blue-600" style={{ width: Math.max(2, (v.billed / maxDaily) * 100) + "%" }} /></div><span className="w-28 text-right font-bold">{nairaN(v.billed)}</span><span className="w-28 text-right text-emerald-700">{nairaN(v.collected)}</span></div>)}
                <p className="text-xs text-slate-500">Blue = billed, green = collected.</p>
              </CardContent></Card>
            </div>
            <div className="grid gap-3 lg:grid-cols-3">
              <Card><CardHeader><CardTitle>By payer</CardTitle></CardHeader><CardContent className="space-y-2 text-sm">{byPayer.length === 0 ? <p className="text-slate-500">No bills.</p> : byPayer.map(([k, v]) => <div key={k} className="flex justify-between rounded bg-slate-50 p-2"><span className="font-bold">{k} <span className="font-normal text-slate-500">({v.count})</span></span><span>Billed {nairaN(v.billed)} - Collected {nairaN(v.collected)} - Covered {nairaN(v.covered)}</span></div>)}</CardContent></Card>
              <Card><CardHeader><CardTitle>By payment method</CardTitle></CardHeader><CardContent className="space-y-2 text-sm">{byMethod.length === 0 ? <p className="text-slate-500">No payments.</p> : byMethod.map(([k, v]) => <div key={k} className="flex justify-between rounded bg-slate-50 p-2"><span className="font-bold">{k}</span><b>{nairaN(v)}</b></div>)}</CardContent></Card>
              <Card><CardHeader><CardTitle>Top income lines</CardTitle></CardHeader><CardContent className="space-y-2 text-sm">{byCategory.slice(0, 6).map(([c, v]) => <div key={c} className="flex justify-between rounded bg-slate-50 p-2"><span className="capitalize">{String(c).replace(/_/g, " ")}</span><b>{nairaN(v)}</b></div>)}</CardContent></Card>
            </div>
          </TabsContent>

          <TabsContent value="bills" className="pt-3">
            <Card><CardHeader><CardTitle className="flex justify-between">All bills in this period ({filteredInvoices.length}) <Button size="sm" variant="outline" onClick={exportBills}><Download className="mr-1 h-3 w-3" />Export</Button></CardTitle></CardHeader><CardContent className="overflow-x-auto p-0">
              <Table className="min-w-[52rem]"><TableHeader><TableRow><TableHead>Bill</TableHead><TableHead>Date</TableHead><TableHead>Patient</TableHead><TableHead>Payer</TableHead><TableHead>Method</TableHead><TableHead>Total</TableHead><TableHead>Paid</TableHead><TableHead>Balance</TableHead><TableHead></TableHead></TableRow></TableHeader><TableBody>
                {loading ? <TableRow><TableCell colSpan={9} className="py-8 text-center">Loading...</TableCell></TableRow> : filteredInvoices.length === 0 ? <TableRow><TableCell colSpan={9} className="py-8 text-center text-slate-500">No bills in this period.</TableCell></TableRow> : filteredInvoices.map((i) => <TableRow key={i.id}><TableCell className="font-bold">{i.invoice_no}</TableCell><TableCell>{fmtDay(i.created_at)} {fmtTime(i.created_at)}</TableCell><TableCell>{i.patient}<div className="text-xs text-slate-500">{i.patient_mrn} - {i.patient_phone}</div></TableCell><TableCell><Badge className={i.payer_label === "NHIA" ? "bg-blue-600" : i.payer_label === "HMO" ? "bg-emerald-600" : "bg-slate-600"}>{i.payer_label}</Badge></TableCell><TableCell>{i.paid_online ? "Online" : (i.payment_method || "-")}</TableCell><TableCell>{nairaN(i.total)}</TableCell><TableCell>{nairaN(i.paid)}</TableCell><TableCell className="font-bold text-rose-600">{nairaN(i.balance)}</TableCell><TableCell><div className="flex gap-1"><Button size="sm" variant="outline" onClick={() => void openDetail(i)}>View</Button>{num(i.balance) > 0 ? <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => openPay(i)}>Record Payment</Button> : <Badge className="bg-emerald-600">Paid</Badge>}</div></TableCell></TableRow>)}
              </TableBody></Table>
            </CardContent></Card>
          </TabsContent>

          <TabsContent value="debtors" className="pt-3">
            <Card><CardHeader><CardTitle>Bills still owing ({unpaid.length}) - Total {nairaN(totals.outstanding)}</CardTitle></CardHeader><CardContent className="space-y-2">
              {unpaid.length === 0 ? <p className="text-sm text-slate-500">Everything billed in this period has been settled.</p> : unpaid.map((i) => <div key={i.id} className="flex flex-wrap items-center justify-between gap-2 rounded border p-3 text-sm"><div><p className="font-bold">{i.invoice_no} - {i.patient}</p><p className="text-xs text-slate-500">{fmtDay(i.created_at)} - {i.patient_mrn} - {i.patient_phone} - {i.payer_label} - {i.status}</p></div><div className="flex items-center gap-2"><p className="font-black text-rose-600">{nairaN(i.balance)} owing</p><Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => openPay(i)}>Record Payment</Button><Button size="sm" variant="outline" onClick={() => { navigator.clipboard?.writeText("Hello " + i.patient + ", this is " + hospitalName + ". Your outstanding bill " + i.invoice_no + " is " + nairaN(i.balance) + ". Please pay at the cashier. Thank you.").then(() => toast.success("Reminder copied.")); }}>Copy Reminder</Button></div></div>)}
            </CardContent></Card>
          </TabsContent>

          <TabsContent value="income" className="pt-3">
            <Card><CardHeader><CardTitle>Income by service line</CardTitle></CardHeader><CardContent className="space-y-2">{byCategory.length === 0 ? <p className="text-sm text-slate-500">No billed items in this period.</p> : byCategory.map(([cat, value]) => <div key={cat} className="flex items-center justify-between rounded border p-3 text-sm"><span className="capitalize">{String(cat).replace(/_/g, " ")}</span><span className="font-bold">{nairaN(value)}</span></div>)}</CardContent></Card>
          </TabsContent>

          <TabsContent value="pharmacy" className="space-y-3 pt-3">
            <div className="grid gap-3 sm:grid-cols-3"><Card><CardContent className="p-4"><div className="text-xs font-bold text-slate-500">PURCHASES (IN)</div><div className="text-xl font-black">{nairaN(totals.purchases)}</div></CardContent></Card><Card><CardContent className="p-4"><div className="text-xs font-bold text-slate-500">ISSUED OUT (COGS)</div><div className="text-xl font-black">{nairaN(totals.issuedValue)}</div></CardContent></Card><Card><CardContent className="p-4"><div className="text-xs font-bold text-slate-500">STOCK COST / SALE</div><div className="text-xl font-black">{nairaN(totals.stockCost)} / {nairaN(totals.stockSale)}</div></CardContent></Card></div>
            <Card><CardHeader><CardTitle>Drug movements in this period</CardTitle></CardHeader><CardContent className="overflow-x-auto p-0"><Table className="min-w-[38rem]"><TableHeader><TableRow><TableHead>Date</TableHead><TableHead>Medicine</TableHead><TableHead>Direction</TableHead><TableHead>Qty</TableHead><TableHead>Value</TableHead><TableHead>Reason</TableHead></TableRow></TableHeader><TableBody>{moves.length === 0 ? <TableRow><TableCell colSpan={6} className="py-8 text-center text-slate-500">No stock movements in this period.</TableCell></TableRow> : moves.map((m) => <TableRow key={m.id}><TableCell>{fmtDay(m.created_at)}</TableCell><TableCell className="font-semibold">{drugName(m.drug_id)}</TableCell><TableCell><Badge variant={m.direction === "in" ? "secondary" : "outline"}>{m.direction === "in" ? "Incoming" : "Outgoing"}</Badge></TableCell><TableCell>{m.quantity}</TableCell><TableCell>{nairaN(num(m.quantity) * (num(m.unit_value_kobo) / 100))}</TableCell><TableCell className="capitalize">{String(m.reason || "").replace(/_/g, " ")}</TableCell></TableRow>)}</TableBody></Table></CardContent></Card>
            <Card><CardHeader><CardTitle>Stock on hand</CardTitle></CardHeader><CardContent className="overflow-x-auto p-0"><Table className="min-w-[38rem]"><TableHeader><TableRow><TableHead>Medicine</TableHead><TableHead>Stock</TableHead><TableHead>Reorder</TableHead><TableHead>Cost</TableHead><TableHead>Sale Price</TableHead><TableHead>Stock Value (Cost)</TableHead><TableHead>Expiry</TableHead></TableRow></TableHeader><TableBody>{drugs.length === 0 ? <TableRow><TableCell colSpan={7} className="py-8 text-center text-slate-500">No drugs found.</TableCell></TableRow> : drugs.map((d) => <TableRow key={d.id}><TableCell className="font-semibold">{d.name}</TableCell><TableCell className={num(d.stock_on_hand) <= num(d.reorder_level) ? "font-bold text-red-600" : ""}>{d.stock_on_hand}</TableCell><TableCell>{d.reorder_level}</TableCell><TableCell>{naira(d.cost_price_kobo)}</TableCell><TableCell>{naira(d.unit_price_kobo)}</TableCell><TableCell>{nairaN(num(d.stock_on_hand) * (num(d.cost_price_kobo) / 100))}</TableCell><TableCell>{d.expiry_date ? fmtDay(d.expiry_date) : "-"}</TableCell></TableRow>)}</TableBody></Table></CardContent></Card>
          </TabsContent>

          <TabsContent value="expenses" className="pt-3">
            <Card><CardHeader><CardTitle className="flex justify-between">Expenses - Total {nairaN(totals.expensesTotal)} <div className="flex gap-2"><Button size="sm" variant="outline" onClick={exportExpenses}><Download className="mr-1 h-3 w-3" />Export</Button><Button size="sm" className="bg-amber-500 text-slate-900 hover:bg-amber-400" onClick={() => setExpenseOpen(true)}><Plus className="mr-1 h-3 w-3" />Add Expense</Button></div></CardTitle></CardHeader><CardContent className="space-y-3">
              <div className="grid gap-2 sm:grid-cols-3">{byExpenseCat.map(([c, v]) => <div key={c} className="flex justify-between rounded bg-slate-50 p-2 text-sm"><span className="font-bold">{c}</span><b>{nairaN(v)}</b></div>)}</div>
              {expenses.length === 0 ? <p className="text-sm text-slate-500">No expenses in this period. Add one above.</p> : <div className="overflow-x-auto"><Table className="min-w-[40rem]"><TableHeader><TableRow><TableHead>Date</TableHead><TableHead>Title</TableHead><TableHead>Category</TableHead><TableHead>Vendor</TableHead><TableHead>Method</TableHead><TableHead>Amount</TableHead><TableHead></TableHead></TableRow></TableHeader><TableBody>{expenses.map((e) => <TableRow key={e.id}><TableCell>{fmtDay(e.expense_date)}</TableCell><TableCell className="font-semibold">{e.title}<div className="text-xs text-slate-500">{e.note || ""}</div></TableCell><TableCell><Badge variant="outline">{e.category}</Badge></TableCell><TableCell>{e.vendor || "-"}</TableCell><TableCell>{e.payment_method || "-"}</TableCell><TableCell className="font-bold">{nairaN(e.amount_ngn ?? e.amount)}</TableCell><TableCell><Button size="sm" variant="ghost" onClick={() => void deleteExpense(e.id)}><Trash2 className="h-4 w-4 text-red-500" /></Button></TableCell></TableRow>)}</TableBody></Table></div>}
            </CardContent></Card>
          </TabsContent>

          <TabsContent value="claims" className="space-y-3 pt-3">
            <div className="grid gap-3 sm:grid-cols-3"><Card className="border-l-4 border-amber-500"><CardContent className="p-4"><div className="text-xs font-bold text-slate-500">CLAIMS PENDING</div><div className="text-xl font-black text-amber-600">{nairaN(totals.claimsPending)}</div></CardContent></Card><Card className="border-l-4 border-emerald-600"><CardContent className="p-4"><div className="text-xs font-bold text-slate-500">CLAIMS APPROVED</div><div className="text-xl font-black text-emerald-600">{nairaN(totals.claimsApproved)}</div></CardContent></Card><Card className="border-l-4 border-violet-600"><CardContent className="p-4"><div className="text-xs font-bold text-slate-500">APPROVAL REQUESTS</div><div className="text-xl font-black text-violet-700">{approvals.length}</div></CardContent></Card></div>
            <Card className="border-t-4 border-amber-500"><CardHeader><CardTitle>NHIA Approval Requests</CardTitle></CardHeader><CardContent className="overflow-x-auto p-0"><Table className="min-w-[40rem]"><TableHeader><TableRow><TableHead>Patient</TableHead><TableHead>Service</TableHead><TableHead>Category</TableHead><TableHead>Price</TableHead><TableHead>Status</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader><TableBody>{approvals.length === 0 ? <TableRow><TableCell colSpan={6} className="py-8 text-center text-slate-500">No approval requests.</TableCell></TableRow> : approvals.map((a) => <TableRow key={a.id}><TableCell>{a.patient_name || "-"}<div className="text-xs text-slate-500">{a.hmo_name || a.hmo_id || ""}</div></TableCell><TableCell>{a.service_name}</TableCell><TableCell>{a.category}</TableCell><TableCell>{nairaN(a.total_price)}</TableCell><TableCell><Badge>{a.status}</Badge></TableCell><TableCell>{/pending/i.test(String(a.status || "")) ? <div className="flex gap-1"><Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => void updateClaim(a, "hmo_approval_requests", "approved")}><CheckCircle2 className="mr-1 h-3 w-3" />Approve</Button><Button size="sm" variant="outline" className="text-red-600" onClick={() => void updateClaim(a, "hmo_approval_requests", "rejected")}>Reject</Button></div> : <span className="text-xs text-slate-500">Done</span>}</TableCell></TableRow>)}</TableBody></Table></CardContent></Card>
            <Card className="border-t-4 border-violet-600"><CardHeader><CardTitle>HMO / NHIA Claims</CardTitle></CardHeader><CardContent className="overflow-x-auto p-0"><Table className="min-w-[40rem]"><TableHeader><TableRow><TableHead>Reference</TableHead><TableHead>Provider</TableHead><TableHead>Member</TableHead><TableHead>Amount</TableHead><TableHead>Status</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader><TableBody>{claims.length === 0 ? <TableRow><TableCell colSpan={6} className="py-8 text-center text-slate-500">No claims.</TableCell></TableRow> : claims.map((c) => <TableRow key={c.id}><TableCell className="font-bold">{c.hmo_reference || String(c.id).slice(0, 8)}</TableCell><TableCell>{c.hmo_provider}</TableCell><TableCell>{c.member_number || "-"}</TableCell><TableCell>{nairaN(c.amount_ngn)}</TableCell><TableCell><Badge>{c.status}</Badge></TableCell><TableCell>{/vetting|pending/i.test(String(c.status || "")) ? <div className="flex gap-1"><Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => void updateClaim(c, "hmo_claims", "approved")}>Approve</Button><Button size="sm" variant="outline" className="text-red-600" onClick={() => void updateClaim(c, "hmo_claims", "rejected")}>Reject</Button></div> : <span className="text-xs text-slate-500">Done</span>}</TableCell></TableRow>)}</TableBody></Table></CardContent></Card>
          </TabsContent>

          <TabsContent value="cashbook" className="pt-3">
            <Card><CardHeader><CardTitle className="flex justify-between">Cash Book - Inflow {nairaN(cashBook.inflow)} - Outflow {nairaN(cashBook.outflow)} - Net {nairaN(cashBook.inflow - cashBook.outflow)} <Button size="sm" variant="outline" onClick={exportCashBook}><Download className="mr-1 h-3 w-3" />Export</Button></CardTitle></CardHeader><CardContent className="overflow-x-auto p-0"><Table className="min-w-[46rem]"><TableHeader><TableRow><TableHead>Date</TableHead><TableHead>Type</TableHead><TableHead>Ref</TableHead><TableHead>Description</TableHead><TableHead>Inflow</TableHead><TableHead>Outflow</TableHead><TableHead>Balance</TableHead></TableRow></TableHeader><TableBody>{cashBook.rows.length === 0 ? <TableRow><TableCell colSpan={7} className="py-8 text-center text-slate-500">No cash book entries in this period.</TableCell></TableRow> : cashBook.rows.map((r, i) => <TableRow key={i}><TableCell>{fmtDay(r.date)} {fmtTime(r.date)}</TableCell><TableCell><Badge className={String(r.type).startsWith("IN") ? "bg-emerald-600" : "bg-rose-600"}>{r.type}</Badge></TableCell><TableCell>{r.ref}</TableCell><TableCell>{r.desc}</TableCell><TableCell className="text-emerald-700">{num(r.inflow) ? nairaN(r.inflow) : "-"}</TableCell><TableCell className="text-rose-600">{num(r.outflow) ? nairaN(r.outflow) : "-"}</TableCell><TableCell className="font-bold">{nairaN(r.balance)}</TableCell></TableRow>)}</TableBody></Table></CardContent></Card>
          </TabsContent>
        </Tabs>
      </div>

      <Dialog open={payOpen} onOpenChange={setPayOpen}><DialogContent className="max-w-md"><DialogHeader><DialogTitle>Record Payment - {payInvoice?.invoice_no}</DialogTitle></DialogHeader>
        {payInvoice ? <div className="space-y-3"><div className="rounded bg-slate-50 p-3 text-sm"><div>Patient: <b>{payInvoice.patient}</b></div><div>Total: <b>{nairaN(payInvoice.total)}</b> - Paid: <b>{nairaN(payInvoice.paid)}</b> - Balance: <b className="text-rose-600">{nairaN(payInvoice.balance)}</b></div></div>
        <div><Label>Amount (N)</Label><Input type="number" value={payForm.amount} onChange={(e) => setPayForm({ ...payForm, amount: e.target.value })} /></div>
        <div><Label>Payment method</Label><select value={payForm.method} onChange={(e) => setPayForm({ ...payForm, method: e.target.value })} className="w-full rounded-md border border-slate-300 bg-white px-2 py-2 text-sm">{PAY_METHODS.map((m) => <option key={m} value={m}>{m}</option>)}</select></div>
        <div><Label>Note (optional)</Label><Input value={payForm.note} onChange={(e) => setPayForm({ ...payForm, note: e.target.value })} placeholder="Receipt ref, bank, etc." /></div></div> : null}
        <DialogFooter><Button variant="outline" onClick={() => setPayOpen(false)}>Cancel</Button><Button onClick={() => void savePayment()} disabled={saving} className="bg-emerald-600 hover:bg-emerald-700">{saving ? "Saving..." : "Record Payment"}</Button></DialogFooter>
      </DialogContent></Dialog>

      <Dialog open={expenseOpen} onOpenChange={setExpenseOpen}><DialogContent className="max-w-md"><DialogHeader><DialogTitle>Add Expense</DialogTitle></DialogHeader>
        <div className="space-y-3"><div><Label>What is it for?</Label><Input value={expenseForm.title} onChange={(e) => setExpenseForm({ ...expenseForm, title: e.target.value })} placeholder="e.g. Diesel for generator" /></div>
        <div className="grid grid-cols-2 gap-3"><div><Label>Category</Label><select value={expenseForm.category} onChange={(e) => setExpenseForm({ ...expenseForm, category: e.target.value })} className="w-full rounded-md border border-slate-300 bg-white px-2 py-2 text-sm">{EXPENSE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}</select></div><div><Label>Amount (N)</Label><Input type="number" value={expenseForm.amount} onChange={(e) => setExpenseForm({ ...expenseForm, amount: e.target.value })} placeholder="50000" /></div></div>
        <div className="grid grid-cols-2 gap-3"><div><Label>Vendor / Payee</Label><Input value={expenseForm.vendor} onChange={(e) => setExpenseForm({ ...expenseForm, vendor: e.target.value })} placeholder="Vendor name" /></div><div><Label>Date</Label><Input type="date" value={expenseForm.date} onChange={(e) => setExpenseForm({ ...expenseForm, date: e.target.value })} /></div></div>
        <div><Label>Payment method</Label><select value={expenseForm.method} onChange={(e) => setExpenseForm({ ...expenseForm, method: e.target.value })} className="w-full rounded-md border border-slate-300 bg-white px-2 py-2 text-sm">{PAY_METHODS.map((m) => <option key={m} value={m}>{m}</option>)}</select></div>
        <div><Label>Note</Label><Input value={expenseForm.note} onChange={(e) => setExpenseForm({ ...expenseForm, note: e.target.value })} placeholder="Receipt ref, invoice no, etc." /></div></div>
        <DialogFooter><Button variant="outline" onClick={() => setExpenseOpen(false)}>Cancel</Button><Button onClick={() => void saveExpense()} disabled={saving} className="bg-amber-500 text-slate-900 hover:bg-amber-400">{saving ? "Saving..." : "Save Expense"}</Button></DialogFooter>
      </DialogContent></Dialog>

      <Dialog open={!!detail} onOpenChange={(o) => { if (!o) setDetail(null); }}><DialogContent className="max-h-[92vh] max-w-md overflow-y-auto"><DialogHeader><DialogTitle className="flex items-center gap-2"><Receipt className="h-5 w-5" />Invoice - {detail?.invoice_no}</DialogTitle></DialogHeader>
        {detail ? <div className="space-y-3 text-sm"><div className="rounded bg-emerald-700 p-3 text-center text-white"><div className="font-black">{hospitalName}</div><div className="text-xs">Invoice Detail</div></div>
        <div className="grid grid-cols-2 gap-2 text-xs"><div><b>Patient:</b> {detail.patient}</div><div><b>MRN:</b> {detail.patient_mrn || "-"}</div><div><b>Date:</b> {fmtDay(detail.created_at)} {fmtTime(detail.created_at)}</div><div><b>Status:</b> {detail.status}</div><div><b>Payer:</b> {detail.payer_label}</div><div><b>Method:</b> {detail.payment_method || "-"}</div></div>
        {detailItems.length ? <Table><TableHeader><TableRow><TableHead>Item</TableHead><TableHead>Qty</TableHead><TableHead>Amount</TableHead></TableRow></TableHeader><TableBody>{detailItems.map((it, i) => <TableRow key={i}><TableCell>{it.description}<div className="text-xs text-slate-500">{it.category}</div></TableCell><TableCell>{it.quantity || 1}</TableCell><TableCell>{nairaN((num(it.unit_price_kobo) / 100) * (it.quantity || 1))}</TableCell></TableRow>)}</TableBody></Table> : <p className="text-xs text-slate-500">No line items found for this invoice.</p>}
        <div className="space-y-1 rounded bg-slate-50 p-3 text-xs"><div className="flex justify-between"><span>Total</span><b>{nairaN(detail.total)}</b></div><div className="flex justify-between"><span>Paid</span><b>{nairaN(detail.paid)}</b></div><div className="flex justify-between"><span>Covered</span><b>{nairaN(detail.covered)}</b></div><div className="flex justify-between text-base font-black"><span>Balance</span><b className="text-rose-600">{nairaN(detail.balance)}</b></div></div></div> : null}
        <DialogFooter><Button variant="outline" onClick={() => setDetail(null)}>Close</Button>{detail && num(detail.balance) > 0 ? <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => { const d = detail; setDetail(null); openPay(d); }}>Record Payment</Button> : null}<Button onClick={() => window.print()}><Printer className="mr-1 h-4 w-4" />Print</Button></DialogFooter>
      </DialogContent></Dialog>
    </HospitalPortalShell>
  );
}
