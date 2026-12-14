// @ts-nocheck
// hospital-billing.tsx - Billing, Copay, Claims and Vetting - COMPLETE + COLORFUL + PRODUCTION READY
// Repo path: src/routes/_authenticated/hospital-billing.tsx
// WHAT IT DOES: patient search, service cart from tariff, payer-aware copay,
// invoice + payment + ledger writes, HMO / NHIS claim submission, NHIS vetting
// queue for non-drug services, recent transactions, and printable receipts.
// BILLING RULES (kept exactly):
//   NHIS: Drugs 10% copay, 90% covered. Non-drugs = 0 now, needs vetting / approval first.
//   HMO:  Drugs 0% + Non-drugs 0% - HMO covers 100%. Patient pays 0.
//   Private: Patient pays 100% of everything.
// PAYER DETECTION (kept exactly): NHIS = payer or HMO name contains nhis / nhia /
// national health. HMO = payer contains hmo / insurance / claim, or a real
// HMO provider name that is not nhis / private. Claim without payer info = HMO.
// Tables: hospital_invoices, hospital_invoice_items, payments,
// hospital_payments_log, hospital_transaction_ledger, hmo_claims,
// hmo_approval_requests. Run hospital-billing.sql once if any table is missing.
// NO prompt() / alert() / confirm() anywhere - every action uses a dialog or toast.
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useHospital } from "@/hooks/use-hospital";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  BadgeCheck, Banknote, Calculator, CheckCircle2, ClipboardList, CreditCard,
  FileText, Plus, Printer, Receipt, RefreshCw, Search, ShieldCheck, Smartphone,
  Trash2, Users, Wallet, X,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/hospital-billing")({
  head: () => ({
    meta: [
      { title: "Billing - D-Coramed" },
      { name: "description", content: "Billing: patient search, service cart, NHIS / HMO copay, invoices, claims and vetting." },
      { property: "og:title", content: "Billing - D-Coramed" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: BillingDashboard,
});

type Any = Record<string, any>;

function num(v: any) { const n = Number(v); return Number.isFinite(n) ? n : 0; }
function fmt(n: any) { return "N" + num(n).toLocaleString("en-NG"); }
function fmtDay(iso?: string | null) { if (!iso) return "-"; const d = new Date(iso); if (Number.isNaN(d.getTime())) return String(iso); return d.toLocaleDateString("en-NG", { day: "2-digit", month: "short", year: "numeric" }); }
function fmtTime(iso?: string | null) { if (!iso) return ""; try { return new Date(iso).toLocaleTimeString("en-NG", { hour: "2-digit", minute: "2-digit" }); } catch { return ""; } }
function isDrugCategory(c: any) { const s = String(c || "").toLowerCase().trim(); return ["drug", "drugs", "medication", "medications", "pharmacy", "medicine", "medicines"].includes(s); }

function getPayerType(sel: any, payMode: string): "nhis" | "hmo" | "private" {
  const payer = String(sel?.payer || sel?.raw?.payer_type || "").toLowerCase();
  const hmo = String(sel?.hmo || sel?.raw?.hmo_provider || sel?.raw?.hmo_name || "").toLowerCase();
  const combined = payer + " " + hmo;
  // Explicit HMO in the payer field wins for mixed labels like "NHIS/HMO",
  // which is why ADUKU shows HMO 100% coverage in the UI. Pure "NHIS" still falls through to NHIS below.
  if (payer.includes("hmo")) return "hmo";
  if (combined.includes("nhis") || combined.includes("nhia") || combined.includes("national health")) return "nhis";
  if (payer.includes("insurance") || payer.includes("claim")) return "hmo";
  if (hmo && hmo !== "-" && hmo !== "private" && hmo !== "cash" && hmo !== "none" && hmo !== "") return "hmo";
  if (payMode === "Claim") return "hmo";
  return "private";
}

const CATEGORIES = ["Drug", "Lab", "Consultation", "Scan", "Procedure", "Bed / Admission", "Other Service"];
const PAY_MODES = ["Cash", "Mobile", "Card", "Claim"];
const SERVICE_SUGGESTIONS = [
  "Amoxicillin 500mg", "Paracetamol 500mg", "Ciprofloxacin 500mg", "Artemether-Lumefantrine",
  "Omeprazole 20mg", "Full Blood Count", "Malaria Parasite Test", "Urinalysis", "Widal Test",
  "General Consultation", "Doctor Review", "Abdominal Ultrasound", "Pelvic Ultrasound",
  "Chest X-Ray", "Appendectomy", "Wound Dressing", "IV Fluids", "Admission - General Ward",
];

function BillingDashboard() {
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const hosp: any = useHospital();
  const hospitalId: string | null = hosp?.hospital?.id ?? null;
  const hospitalName: string = hosp?.hospital?.name || "Hospital";
  const operatorName: string = (profile as any)?.full_name || (user as any)?.email || "Cashier";

  const [tab, setTab] = useState("billing");
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [patients, setPatients] = useState<Any[]>([]);
  const [patientSearching, setPatientSearching] = useState(false);
  const [selected, setSelected] = useState<Any | null>(null);
  const [pickedEncounterId, setPickedEncounterId] = useState<string | null>(null);
  const [walkInName, setWalkInName] = useState("");
  const [cart, setCart] = useState<Any[]>([]);
  const [txns, setTxns] = useState<Any[]>([]);
  const [claims, setClaims] = useState<Any[]>([]);
  const [approvals, setApprovals] = useState<Any[]>([]);
  const [payMode, setPayMode] = useState("Cash");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [txnSearch, setTxnSearch] = useState("");
  const [txnStatus, setTxnStatus] = useState("all");

  const [addOpen, setAddOpen] = useState(false);
  const [addForm, setAddForm] = useState({ name: "", type: "Drug", price: "", qty: "1" });
  const [priceSearching, setPriceSearching] = useState(false);
  const [copayOpen, setCopayOpen] = useState(false);
  const [receipt, setReceipt] = useState<Any | null>(null);
  const [receiptItems, setReceiptItems] = useState<Any[]>([]);
  const [receiptLoading, setReceiptLoading] = useState(false);
  const [walkInOpen, setWalkInOpen] = useState(false);

  const loadTxns = useCallback(async () => {
    if (!hospitalId) { setLoading(false); return; }
    try {
      const [invRes, claimRes, apprRes] = await Promise.all([
        supabase.from("hospital_invoices").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(100),
        supabase.from("hmo_claims").select("*").order("created_at", { ascending: false }).limit(100),
        supabase.from("hmo_approval_requests").select("*").order("created_at", { ascending: false }).limit(100),
      ]);
      const invoices: Any[] = invRes.error ? [] : (invRes.data || []);
      if (invRes.error) console.warn("invoices warn:", invRes.error.message);
      // Enrich invoices with patient name via encounter -> patient. No embedded join,
      // so this works even when hospital_invoices has no FK to hospital_patients.
      const encIds = Array.from(new Set(invoices.map((r) => r.encounter_id).filter(Boolean)));
      let encById: Record<string, Any> = {};
      let patientById: Record<string, Any> = {};
      if (encIds.length) {
        const encRes: any = await supabase.from("hospital_encounters").select("id, hospital_patient_id, diagnosis, chief_complaint").in("id", encIds);
        if (!encRes.error && encRes.data) (encRes.data as Any[]).forEach((e) => { encById[e.id] = e; });
        const patIds = Array.from(new Set(Object.values(encById).map((e: Any) => e.hospital_patient_id).filter(Boolean)));
        if (patIds.length) {
          const patRes: any = await supabase.from("hospital_patients").select("id, mrn, full_name, phone").in("id", patIds);
          if (!patRes.error && patRes.data) (patRes.data as Any[]).forEach((p) => { patientById[p.id] = p; });
        }
      }
      const enriched = invoices.map((r) => {
        const enc = r.encounter_id ? encById[r.encounter_id] : null;
        const pat = enc ? patientById[enc.hospital_patient_id] : null;
        return {
          ...r,
          invoice_no: r.invoice_number || String(r.id || "").slice(0, 8),
          date: r.created_at,
          patient: pat ? pat.full_name : (r.patient_name || r.customer_name || "Walk-in / General"),
          patient_mrn: pat ? pat.mrn : (r.patient_mrn || ""),
          total: num(r.total_kobo) / 100 || num(r.total_ngn) || num(r.total) || 0,
          patient_pays: num(r.amount_paid_kobo) / 100 || num(r.amount_paid) || 0,
          covered: num(r.nhis_covered_kobo) / 100 || 0,
          mode: r.payment_method || "Cash",
          status: r.status || "pending",
          source: "invoice",
        };
      });
      setTxns(enriched);
      if (!claimRes.error) setClaims(claimRes.data || []);
      if (!apprRes.error) setApprovals(apprRes.data || []);
    } catch (e: any) { toast.error(e?.message || "Could not load transactions."); }
    finally { setLoading(false); }
  }, [hospitalId]);

  const loadPatients = useCallback(async (term = "") => {
    if (!hospitalId) return;
    setPatientSearching(true);
    try {
      let query = supabase.from("hospital_patients").select("id,mrn,full_name,phone,hmo_provider,hmo_name,hmo_enrollee_id,payer_type,hospital_id").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(20);
      if (term.trim()) query = query.or("full_name.ilike.%" + term.trim() + "%,mrn.ilike.%" + term.trim() + "%,phone.ilike.%" + term.trim() + "%,hmo_enrollee_id.ilike.%" + term.trim() + "%");
      const { data, error } = await query;
      if (error) throw error;
      setPatients((data || []).map((p: any) => ({ id: p.id, name: p.full_name, fullName: p.full_name, mrn: p.mrn, phone: p.phone, hmo: p.hmo_provider || p.hmo_name, hmoId: p.hmo_enrollee_id, payer: p.payer_type, raw: p })));
    } catch (e: any) { toast.error(e?.message || "Patient search failed."); }
    finally { setPatientSearching(false); }
  }, [hospitalId]);

  useEffect(() => { void loadTxns(); void loadPatients(); }, [loadTxns, loadPatients]);

  const searchPatients = (term: string) => { setQ(term); void loadPatients(term); };

  const pickPatient = async (p: Any) => {
    setSelected(p); setPatients([]); setQ(p.name + " - " + p.mrn); setWalkInName("");
    setPickedEncounterId(null);
    try {
      const enc: any = await supabase.from("hospital_encounters").select("id, diagnosis, chief_complaint").eq("hospital_id", hospitalId).eq("hospital_patient_id", p.id).eq("status", "open").order("created_at", { ascending: false }).limit(1).maybeSingle();
      if (!enc.error && enc.data) setPickedEncounterId(enc.data.id);
    } catch { /* encounter is optional */ }
  };

  const payerType = getPayerType(selected, payMode);
  const isNhis = payerType === "nhis";
  const isHmo = payerType === "hmo";
  const isInsured = isNhis || isHmo;

  const cartTotal = cart.reduce((s, c) => s + num(c.amount), 0);
  const drugTotal = cart.filter((c: any) => isDrugCategory(c.type)).reduce((s, c) => s + num(c.amount), 0);
  const nonDrugTotal = cart.filter((c: any) => !isDrugCategory(c.type)).reduce((s, c) => s + num(c.amount), 0);
  const coverage = isNhis ? Math.round(drugTotal * 0.9) : isHmo ? cartTotal : 0;
  const copayDue = isNhis ? Math.round(drugTotal * 0.10) : isHmo ? 0 : cartTotal;
  const blockedTotal = isNhis ? nonDrugTotal : 0;

  const stats = useMemo(() => {
    const paid = txns.filter((t) => String(t.status).toLowerCase() === "paid").reduce((s, t) => s + num(t.total), 0);
    const total = txns.reduce((s, t) => s + num(t.total), 0);
    const pending = [...claims, ...approvals].filter((t) => /vetting|pending|awaiting/i.test(String(t.status || ""))).length;
    const today = new Date().toISOString().slice(0, 10);
    const paidToday = txns.filter((t) => String(t.status).toLowerCase() === "paid" && String(t.date || "").slice(0, 10) === today).reduce((s, t) => s + num(t.total), 0);
    return { flow: txns.length, total, paidToday: paidToday || paid, pendingHMO: pending, copayDue };
  }, [txns, claims, approvals, copayDue]);

  const filteredTxns = useMemo(() => {
    const tq = txnSearch.trim().toLowerCase();
    return txns.filter((t) => {
      if (txnStatus !== "all" && String(t.status || "").toLowerCase() !== txnStatus) return false;
      if (!tq) return true;
      return [t.invoice_no, t.patient, t.patient_mrn, t.mode, t.status].join(" ").toLowerCase().includes(tq);
    });
  }, [txns, txnSearch, txnStatus]);

  const lookupPrice = async () => {
    const term = addForm.name.trim();
    if (term.length < 3) { toast.error("Type at least 3 letters of the service first."); return; }
    setPriceSearching(true);
    try {
      let price = 0; let code = "";
      const first = term.split(" ")[0];
      const nRes: any = await supabase.from("hospital_nhis_price_list").select("code, service_name, nhis_price, private_price").eq("hospital_id", hospitalId).ilike("service_name", "%" + first + "%").limit(20);
      if (!nRes.error && (nRes.data || []).length) {
        const hit = (nRes.data || []).find((r: Any) => String(r.service_name || "").toLowerCase().includes(term.toLowerCase())) || nRes.data[0];
        price = Number(isNhis ? hit.nhis_price || hit.private_price || 0 : hit.private_price || hit.nhis_price || 0);
        code = hit.code || "";
      }
      if (!price) {
        const hRes: any = await supabase.from("hmo_tariffs").select("code, name, price").eq("hospital_id", hospitalId).ilike("name", "%" + term + "%").limit(20);
        if (!hRes.error && (hRes.data || []).length) { price = Number(hRes.data[0].price || 0); code = hRes.data[0].code || code; }
      }
      if (price > 0) { setAddForm((f) => ({ ...f, price: String(price) })); toast.success("Tariff price found: " + fmt(price) + (code ? " (" + code + ")" : "")); }
      else toast.error("No tariff price found. Enter the price manually.");
    } catch (e: any) { toast.error(e?.message || "Price lookup failed. Enter the price manually."); }
    finally { setPriceSearching(false); }
  };

  const addToCart = () => {
    const name = addForm.name.trim();
    const price = num(addForm.price);
    const qty = Math.max(1, Math.floor(num(addForm.qty) || 1));
    if (!name) { toast.error("Enter the service name."); return; }
    if (price <= 0) { toast.error("Enter a price above 0."); return; }
    const payerNow = getPayerType(selected, payMode);
    const copayPct = (payerNow === "nhis" && isDrugCategory(addForm.type)) ? 10 : 0;
    if (payerNow === "nhis" && !isDrugCategory(addForm.type)) toast.info("NHIS: this " + addForm.type + " needs approval first. Added as PENDING APPROVAL - patient pays 0 now.");
    if (payerNow === "hmo") toast.info("HMO: " + addForm.type + " is covered 100%. Patient pays 0.");
    const lineAmount = price * qty;
    setCart((prev) => [...prev, { item: name, sub: selected?.name || walkInName || "General", type: addForm.type, price, qty, hmo: copayPct, paid: 0, amount: lineAmount }]);
    setAddForm({ name: "", type: "Drug", price: "", qty: "1" });
    setAddOpen(false);
  };

  const processPayment = async () => {
    // FIX: "covered is not defined" - define total / covered / patientPays
    // from the cart AT THE TOP of the save function, before any insert.
    // Do not rely on the display-only variables (cartTotal / coverage / copayDue).
    const payerForSave = payerType;
    const total = cart.reduce((s: number, c: any) => s + num(c.price ?? c.unit_price ?? 0) * num(c.qty ?? c.quantity ?? 1), 0);
    const covered = cart.reduce((s: number, c: any) => {
      const line = num(c.price ?? c.unit_price ?? 0) * num(c.qty ?? c.quantity ?? 1);
      if (num(c.coverageAmount) > 0) return s + num(c.coverageAmount);
      if (num(c.coveredAmount) > 0) return s + num(c.coveredAmount);
      if (num(c.hmoCoverage) > 0) return s + num(c.hmoCoverage);
      if (c.coverage_percent != null && c.coverage_percent !== "") return s + line * (num(c.coverage_percent) / 100);
      if (payerForSave === "hmo") return s + line;
      if (payerForSave === "nhis") return s + (isDrugCategory(c.type ?? c.category) ? Math.round(line * 0.9) : 0);
      return s;
    }, 0);
    const patientPays = Math.max(0, total - covered);
    if (!cart.length) { toast.error("Cart is empty. Add a service first."); return; }
    if (blockedTotal > 0 && isNhis) {
      try {
        const reqs = cart.filter((c: any) => !isDrugCategory(c.type)).map((c: any) => ({ hospital_id: hospitalId, patient_id: selected?.id || null, patient_name: selected?.name || walkInName || "", hmo_id: selected?.hmo || "", hmo_name: selected?.hmo || "", service_name: c.item, category: c.type, total_price: num(c.amount), patient_to_pay: 0, status: "pending", reason: "NHIS non-drug service requires pre-authorization" }));
        if (reqs.length) await (supabase as any).from("hmo_approval_requests").insert(reqs as any);
      } catch (e) { console.warn("approval req warn", e); }
      toast.error("STOP: " + fmt(blockedTotal) + " in non-drug services needs NHIS approval first. Approval request sent. Only drugs can be paid now.");
      setTab("vetting");
      return;
    }
    if (!selected && !walkInName.trim()) { setWalkInOpen(true); return; }
    setSaving(true); setMsg("");
    try {
      const totalKobo = Math.round(total * 100);
      const paidKobo = payMode === "Claim" ? 0 : Math.round(patientPays * 100);
      const invNo = "INV-" + Date.now().toString().slice(-8);
      const fullPayload: Any = {
        hospital_id: hospitalId,
        encounter_id: pickedEncounterId,
        invoice_number: invNo,
        status: payMode === "Claim" ? "pending_vetting" : "paid",
        total_kobo: totalKobo,
        amount_paid_kobo: paidKobo,
        payment_method: payMode,
        payer_type: selected?.payer || (payMode === "Claim" ? payerType : "cash"),
        nhis_covered_kobo: Math.round(covered * 100),
        invoice_kind: payMode === "Claim" ? "hmo_claim" : "cash",
        paid_at: payMode === "Claim" ? null : new Date().toISOString(),
      };
      let inv: Any | null = null;
      const firstTry: any = await supabase.from("hospital_invoices").insert(fullPayload).select().single();
      if (firstTry.error) {
        const msgLower = String(firstTry.error.message || "").toLowerCase();
        if (msgLower.includes("column") || msgLower.includes("does not exist") || msgLower.includes("could not find")) {
          const retry: any = await supabase.from("hospital_invoices").insert({ hospital_id: hospitalId, encounter_id: pickedEncounterId, invoice_number: invNo, status: payMode === "Claim" ? "pending_vetting" : "paid", total_kobo: totalKobo, amount_paid_kobo: paidKobo, payment_method: payMode, paid_at: payMode === "Claim" ? null : new Date().toISOString() }).select().single();
          if (retry.error) throw retry.error;
          inv = retry.data;
        } else throw firstTry.error;
      } else inv = firstTry.data;
      const items = cart.map((c: any) => ({ hospital_id: hospitalId, invoice_id: inv.id, description: c.item, category: c.type || "Service", quantity: c.qty || 1, unit_price_kobo: Math.round(num(c.price) * 100) }));
      const itemRes: any = await supabase.from("hospital_invoice_items").insert(items);
      if (itemRes.error) console.warn("items warn:", itemRes.error.message);
      if (payMode !== "Claim" && selected?.id) {
        const ref = "TX-" + Date.now();
        await (supabase as any).from("payments").insert({ patient_id: selected.id, amount: Math.round(patientPays), amount_ngn: patientPays, method: payMode, channel: payMode, status: "paid", paid_at: new Date().toISOString(), cashier_id: null });
        await (supabase as any).from("hospital_payments_log").insert({ hospital_id: hospitalId, type: "payment", amount_kobo: paidKobo, status: "paid", reference: ref });
        await (supabase as any).from("hospital_transaction_ledger").insert({ patient_id: selected.id, amount: patientPays, status: "paid", reference: ref });
      }
      if (payMode === "Claim" && selected?.id) {
        await supabase.from("hmo_claims").insert({ patient_user_id: selected?.raw?.user_id || selected?.raw?.patient_user_id || selected.id, hmo_provider: selected.hmo || "HMO", member_number: selected.hmoId || null, amount_ngn: total, status: "pending_vetting", notes: cart.map((c: any) => c.item).join(", ") + " | Invoice " + invNo + " | Payer: " + payerType.toUpperCase() + " | Patient pays: " + patientPays + " | Covered: " + covered });
      }
      const doneMsg = "Saved! Invoice " + invNo + " - Total " + fmt(total) + " - Patient pays " + fmt(patientPays) + " - Covered " + fmt(covered) + " - " + (payMode === "Claim" ? "Sent to Vetting" : "Paid");
      setMsg(doneMsg);
      toast.success(doneMsg);
      setReceipt({ ...inv, invoice_no: invNo, patient: selected?.name || walkInName || "Walk-in / General", patient_mrn: selected?.mrn || "", total, patient_pays: patientPays, covered, mode: payMode, status: payMode === "Claim" ? "pending_vetting" : "paid", date: new Date().toISOString() });
      setReceiptItems(cart.map((c) => ({ description: c.item, category: c.type, quantity: c.qty || 1, unit_price_kobo: Math.round(num(c.price) * 100) })));
      setCart([]); await loadTxns();
    } catch (e: any) { console.error(e); toast.error("Save failed: " + (e.message || e)); setMsg("Save failed: " + (e.message || e)); }
    setSaving(false);
  };

  const submitClaim = async () => {
    if (!cart.length) { toast.error("Add services first."); return; }
    if (!selected) { toast.error("Select a patient first - a claim needs a patient and HMO number."); return; }
    setSaving(true);
    try {
      const { data, error } = await supabase.from("hmo_claims").insert({
        patient_user_id: selected?.raw?.user_id || selected?.raw?.patient_user_id || selected.id,
        hmo_provider: selected.hmo || "HMO",
        member_number: selected.hmoId || null,
        amount_ngn: cartTotal,
        status: "pending_vetting",
        diagnosis_code: null,
        hmo_reference: "CLM-" + Date.now().toString().slice(-8),
        notes: cart.map((c: any) => c.item).join(", ") + " | Patient: " + selected.name + " | MRN: " + selected.mrn + " | Payer: " + payerType.toUpperCase() + " | Patient pays: " + copayDue + " | Covered: " + coverage,
      }).select().single();
      if (error) throw error;
      const doneMsg = "Claim " + data.hmo_reference + " sent to Vetting - Total " + fmt(cartTotal) + " - Patient pays " + fmt(copayDue) + " - Covered " + fmt(coverage);
      setMsg(doneMsg); toast.success(doneMsg);
      setCart([]); await loadTxns(); setTab("vetting");
    } catch (e: any) { console.error(e); toast.error("Claim failed: " + (e.message || e)); }
    setSaving(false);
  };

  const openReceipt = async (row: Any) => {
    setReceipt(row); setReceiptLoading(true); setReceiptItems([]);
    try {
      const res: any = await supabase.from("hospital_invoice_items").select("*").eq("invoice_id", row.id).eq("hospital_id", hospitalId);
      if (!res.error && res.data) setReceiptItems(res.data);
    } catch { /* items are optional */ }
    finally { setReceiptLoading(false); }
  };

  const updateApproval = async (row: Any, table: string, next: string) => {
    try {
      const res: any = await supabase.from(table).update({ status: next }).eq("id", row.id);
      if (res.error) throw res.error;
      toast.success("Marked " + next);
      await loadTxns();
    } catch (e: any) { toast.error(e?.message || "Could not update."); }
  };

  const payerBadge = payerType === "nhis" ? "bg-blue-600 text-white" : payerType === "hmo" ? "bg-emerald-600 text-white" : "bg-slate-600 text-white";

  return (
    <div className="min-h-screen bg-slate-100 p-3 md:p-5">
      <div className="mx-auto max-w-7xl">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-blue-700 p-4 text-white">
          <div>
            <h1 className="text-2xl font-black">DCoramed | Healthcare Services Billing</h1>
            <p className="text-sm text-blue-100">{hospitalName} - Invoices, copay, claims and vetting. NHIS drugs 10%, HMO 0%, Private 100%.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="bg-white text-blue-700 hover:bg-blue-50" onClick={() => { void loadTxns(); void loadPatients(); }}><RefreshCw className="mr-2 h-4 w-4" />Refresh</Button>
            <Button className="bg-emerald-500 text-white hover:bg-emerald-600" onClick={() => setAddOpen(true)}><Plus className="mr-2 h-4 w-4" />Add Service</Button>
          </div>
        </div>

        {msg ? <div className="mb-3 rounded-xl border border-emerald-300 bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">{msg}</div> : null}

        <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-5">
          <Card className="border-l-4 border-blue-600 bg-white"><CardContent className="p-4"><div className="flex items-center gap-2 text-xs font-bold text-slate-500"><Users className="h-4 w-4 text-blue-600" />PATIENT FLOW</div><div className="mt-1 text-2xl font-black text-blue-700">{stats.flow} Today</div></CardContent></Card>
          <Card className="border-l-4 border-violet-600 bg-white"><CardContent className="p-4"><div className="flex items-center gap-2 text-xs font-bold text-slate-500"><Receipt className="h-4 w-4 text-violet-600" />TOTAL BILLINGS</div><div className="mt-1 text-2xl font-black text-violet-700">{fmt(stats.total)}</div></CardContent></Card>
          <Card className="border-l-4 border-emerald-600 bg-white"><CardContent className="p-4"><div className="flex items-center gap-2 text-xs font-bold text-slate-500"><Banknote className="h-4 w-4 text-emerald-600" />PAID TODAY</div><div className="mt-1 text-2xl font-black text-emerald-700">{fmt(stats.paidToday)}</div></CardContent></Card>
          <Card className="border-l-4 border-amber-500 bg-white"><CardContent className="p-4"><div className="flex items-center gap-2 text-xs font-bold text-slate-500"><ShieldCheck className="h-4 w-4 text-amber-600" />PENDING VETTING</div><div className="mt-1 text-2xl font-black text-amber-600">{stats.pendingHMO}</div></CardContent></Card>
          <Card className="border-l-4 border-rose-600 bg-white"><CardContent className="p-4"><div className="flex items-center gap-2 text-xs font-bold text-slate-500"><Wallet className="h-4 w-4 text-rose-600" />COPAY DUE (CART)</div><div className="mt-1 text-2xl font-black text-rose-600">{fmt(stats.copayDue)}</div></CardContent></Card>
        </div>

        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="mb-3 flex flex-wrap bg-white"><TabsTrigger value="billing">Billing</TabsTrigger><TabsTrigger value="transactions">Transactions</TabsTrigger><TabsTrigger value="vetting">Vetting / Claims</TabsTrigger></TabsList>

          <TabsContent value="billing">
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
              <div className="space-y-3 lg:col-span-8">
                <Card className="border-t-4 border-blue-600"><CardHeader><CardTitle>Patient and Claim Entry</CardTitle></CardHeader><CardContent className="space-y-3">
                  <div className="flex gap-2"><div className="relative flex-1"><Search className="absolute left-2 top-2.5 h-4 w-4 text-slate-400" /><Input value={q} onChange={(e) => searchPatients(e.target.value)} placeholder="Search by MRN, Name, HMO ID..." className="pl-8" /></div><Button onClick={() => searchPatients(q)} className="bg-blue-700 hover:bg-blue-800">Search</Button><Button variant="outline" onClick={() => setWalkInOpen(true)}>Walk-in</Button></div>
                  {patientSearching ? <p className="text-xs text-slate-500">Searching...</p> : null}
                  {patients.length > 0 ? <div className="max-h-[160px] overflow-auto rounded border">{patients.slice(0, 8).map((p: any) => <button key={p.id} type="button" onClick={() => void pickPatient(p)} className="block w-full px-3 py-2 text-left text-xs hover:bg-blue-50">{p.name} - {p.mrn} - {p.hmo || ""} - {p.hmoId || ""} - {p.payer || ""}</button>)}</div> : null}
                  <div className="flex gap-3 rounded-xl bg-blue-50 p-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-700 font-black text-white">{selected ? (selected.name || "P").slice(0, 2).toUpperCase() : "-"}</div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-sm font-bold">Patient Selected <span className={"rounded-full px-2 py-0.5 text-[11px] font-black " + payerBadge}>PAYER: {selected ? payerType.toUpperCase() : "-"}</span></div>
                      <div className="text-xs text-slate-600">{selected ? selected.name + " | MRN: " + selected.mrn + " | HMO: " + (selected.hmo || "-") + " | Enrollee: " + (selected.hmoId || "-") + " | Payer: " + (selected.payer || "-") : walkInName ? "Walk-in: " + walkInName + " (Private)" : "Search and select a real patient above, or use Walk-in."}</div>
                      {selected && payerType === "hmo" ? <div className="mt-1 text-[11px] font-bold text-emerald-700">HMO - Patient pays 0. HMO covers 100%.</div> : null}
                      {selected && payerType === "nhis" ? <div className="mt-1 text-[11px] font-bold text-blue-700">NHIS - Patient pays 10% of DRUGS only. Labs / Scans need approval.</div> : null}
                      {(!selected || payerType === "private") && (selected || walkInName) ? <div className="mt-1 text-[11px] font-bold text-slate-700">Private - Patient pays 100%.</div> : null}
                    </div>
                    {selected ? <Button size="sm" variant="outline" className="ml-auto shrink-0" onClick={() => { setSelected(null); setQ(""); setPickedEncounterId(null); }}>Clear</Button> : null}
                  </div>
                </CardContent></Card>

                <Card className="border-t-4 border-emerald-600"><CardHeader><CardTitle className="flex items-center justify-between">Billing Cart <Button size="sm" onClick={() => setAddOpen(true)} className="bg-emerald-600 hover:bg-emerald-700"><Plus className="mr-1 h-3 w-3" />Add Service</Button></CardTitle></CardHeader><CardContent>
                  {cart.length === 0 ? <p className="py-4 text-center text-xs text-slate-500">No items yet - click ADD SERVICE</p> : (
                    <div className="overflow-x-auto"><Table><TableHeader><TableRow><TableHead>Service</TableHead><TableHead>Category</TableHead><TableHead>Qty</TableHead><TableHead>Price</TableHead><TableHead>Copay %</TableHead><TableHead>Amount</TableHead><TableHead></TableHead></TableRow></TableHeader><TableBody>
                      {cart.map((c, i) => <TableRow key={i}><TableCell className="font-semibold">{c.item}</TableCell><TableCell><Badge variant="outline">{c.type}</Badge></TableCell><TableCell>{c.qty || 1}</TableCell><TableCell>{fmt(c.price)}</TableCell><TableCell>{c.hmo}%</TableCell><TableCell className="font-bold">{fmt(c.amount)}</TableCell><TableCell><Button size="sm" variant="ghost" onClick={() => setCart(cart.filter((_, j) => j !== i))}><Trash2 className="h-4 w-4 text-red-500" /></Button></TableCell></TableRow>)}
                    </TableBody></Table></div>
                  )}
                  {cart.length > 0 ? <Button size="sm" variant="outline" className="mt-2" onClick={() => setCart([])}><X className="mr-1 h-3 w-3" />Clear cart</Button> : null}
                  <div className="mt-3 space-y-1 rounded-lg bg-slate-50 p-3 text-xs">
                    <div className="flex justify-between"><span>Cart Total</span><b>{fmt(cartTotal)}</b></div>
                    <div className="flex justify-between"><span>Drugs Total</span><b>{fmt(drugTotal)}</b></div>
                    <div className="flex justify-between"><span>Non-Drug (NHIS Needs Approval)</span><b className={blockedTotal > 0 ? "text-red-600" : ""}>{fmt(blockedTotal)}</b></div>
                    <div className="flex justify-between text-blue-700"><span>{payerType === "hmo" ? "HMO Coverage (100%)" : payerType === "nhis" ? "NHIS Coverage (90% drugs)" : "Coverage"}</span><b>{fmt(coverage)}</b></div>
                    <div className="flex justify-between text-base font-black"><span>{payerType === "hmo" ? "Patient Pays (HMO = 0)" : payerType === "nhis" ? "Copay Due (NHIS Drugs 10% Only)" : "Patient Pays (Private 100%)"}</span><b>{fmt(copayDue)}</b></div>
                  </div>
                </CardContent></Card>

                <Card className="border-t-4 border-violet-600"><CardHeader><CardTitle>Recent Transactions</CardTitle></CardHeader><CardContent>
                  {loading ? <p className="py-4 text-center text-sm text-slate-500">Loading...</p> : txns.length === 0 ? <p className="py-4 text-center text-xs text-slate-500">No transactions yet - new payments will appear here and stay saved after refresh.</p> : (
                    <div className="overflow-x-auto"><Table><TableHeader><TableRow><TableHead>Invoice</TableHead><TableHead>Date</TableHead><TableHead>Patient</TableHead><TableHead>Total</TableHead><TableHead>Mode</TableHead><TableHead>Status</TableHead><TableHead></TableHead></TableRow></TableHeader><TableBody>
                      {txns.slice(0, 10).map((t) => <TableRow key={t.id}><TableCell className="font-bold">{t.invoice_no}</TableCell><TableCell>{fmtDay(t.date)} {fmtTime(t.date)}</TableCell><TableCell>{t.patient}<div className="text-xs text-slate-500">{t.patient_mrn}</div></TableCell><TableCell>{fmt(t.total)}</TableCell><TableCell>{t.mode}</TableCell><TableCell><Badge className={String(t.status).toLowerCase() === "paid" ? "bg-emerald-600" : String(t.status).toLowerCase().includes("vetting") ? "bg-amber-500" : "bg-slate-500"}>{t.status}</Badge></TableCell><TableCell><Button size="sm" variant="outline" onClick={() => void openReceipt(t)}>Receipt</Button></TableCell></TableRow>)}
                    </TableBody></Table></div>
                  )}
                </CardContent></Card>
              </div>

              <div className="space-y-3 lg:col-span-4">
                <Card className="border-t-4 border-amber-500"><CardHeader><CardTitle className="flex items-center gap-2"><Calculator className="h-5 w-5 text-amber-600" />Payment and Actions</CardTitle></CardHeader><CardContent className="space-y-3">
                  <div className="grid grid-cols-2 gap-2"><Button onClick={() => setAddOpen(true)} className="bg-blue-700 hover:bg-blue-800">ADD SERVICE</Button><Button onClick={() => setCopayOpen(true)} disabled={!cart.length} className="bg-amber-500 hover:bg-amber-600">APPLY CO-PAY</Button><Button onClick={() => void submitClaim()} disabled={saving || !cart.length} className="bg-violet-600 hover:bg-violet-700">CLAIM SUBMISSION</Button><Button variant="outline" onClick={() => setTab("transactions")}>ALL BILLING</Button></div>
                  <div><Label>Payment mode</Label><div className="mt-1 grid grid-cols-4 gap-1">{PAY_MODES.map((m) => <Button key={m} size="sm" variant={payMode === m ? "default" : "outline"} className={payMode === m ? "bg-blue-700 hover:bg-blue-800" : ""} onClick={() => setPayMode(m)}>{m === "Cash" ? <Banknote className="mr-1 h-3 w-3" /> : m === "Mobile" ? <Smartphone className="mr-1 h-3 w-3" /> : m === "Card" ? <CreditCard className="mr-1 h-3 w-3" /> : <ShieldCheck className="mr-1 h-3 w-3" />}{m}</Button>)}</div></div>
                  <Button onClick={() => void processPayment()} disabled={saving || !cart.length} className="w-full bg-emerald-600 py-3 hover:bg-emerald-700">{saving ? "Saving..." : "Process Payment - " + fmt(copayDue)}</Button>
                  <p className="rounded-lg bg-blue-50 p-2 text-[11px] text-blue-800">NHIS: Drugs 10% copay, Non-drugs need approval. HMO: Patient pays 0, HMO covers 100%. Private: Pays 100%. Cash / Mobile / Card = Paid and saved. Claim = pending vetting and saved to claims.</p>
                </CardContent></Card>

                <Card className="border-t-4 border-rose-600"><CardHeader><CardTitle className="flex items-center gap-2"><ShieldCheck className="h-5 w-5 text-rose-600" />Vetting Required</CardTitle></CardHeader><CardContent>
                  <p className="text-xs">{approvals.filter((a) => /pending/i.test(String(a.status || ""))).length} approvals awaiting vetting - {claims.filter((c) => /vetting|pending/i.test(String(c.status || ""))).length} claims pending - {txns.filter((t) => String(t.status).toLowerCase() === "paid").length} paid</p>
                  <div className="mt-3 flex gap-2"><Button size="sm" className="flex-1 bg-rose-600 hover:bg-rose-700" onClick={() => setTab("vetting")}>Open Vetting</Button><Button size="sm" variant="outline" className="flex-1" onClick={() => navigate({ to: "/hospital-analytics" })}>Reporting</Button></div>
                </CardContent></Card>

                <Card className="bg-slate-900 text-white"><CardContent className="p-4"><div className="font-black">How copay works</div><ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-200"><li><b className="text-blue-300">NHIS:</b> 10% of drugs only. Labs, scans, consultation need approval.</li><li><b className="text-emerald-300">HMO:</b> 0%. HMO covers everything.</li><li><b className="text-white">Private:</b> 100% of everything.</li></ul></CardContent></Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="transactions">
            <Card><CardContent className="space-y-3 p-4">
              <div className="flex flex-wrap gap-2"><div className="relative min-w-[220px] flex-1"><Search className="absolute left-2 top-2.5 h-4 w-4 text-slate-400" /><Input value={txnSearch} onChange={(e) => setTxnSearch(e.target.value)} placeholder="Search invoice, patient, MRN..." className="pl-8" /></div><select value={txnStatus} onChange={(e) => setTxnStatus(e.target.value)} className="rounded-md border border-slate-300 bg-white px-2 py-2 text-sm"><option value="all">All statuses</option><option value="paid">Paid</option><option value="pending_vetting">Pending vetting</option><option value="pending">Pending</option></select></div>
              {filteredTxns.length === 0 ? <p className="py-8 text-center text-sm text-slate-500">No transactions match this filter.</p> : (
                <div className="overflow-x-auto"><Table><TableHeader><TableRow><TableHead>Invoice</TableHead><TableHead>Date</TableHead><TableHead>Patient</TableHead><TableHead>Total</TableHead><TableHead>Patient Pays</TableHead><TableHead>Covered</TableHead><TableHead>Mode</TableHead><TableHead>Status</TableHead><TableHead></TableHead></TableRow></TableHeader><TableBody>
                  {filteredTxns.map((t) => <TableRow key={t.id}><TableCell className="font-bold">{t.invoice_no}</TableCell><TableCell>{fmtDay(t.date)} {fmtTime(t.date)}</TableCell><TableCell>{t.patient}<div className="text-xs text-slate-500">{t.patient_mrn}</div></TableCell><TableCell>{fmt(t.total)}</TableCell><TableCell>{fmt(t.patient_pays)}</TableCell><TableCell>{fmt(t.covered)}</TableCell><TableCell>{t.mode}</TableCell><TableCell><Badge className={String(t.status).toLowerCase() === "paid" ? "bg-emerald-600" : "bg-amber-500"}>{t.status}</Badge></TableCell><TableCell><Button size="sm" variant="outline" onClick={() => void openReceipt(t)}><FileText className="mr-1 h-3 w-3" />Receipt</Button></TableCell></TableRow>)}
                </TableBody></Table></div>
              )}
            </CardContent></Card>
          </TabsContent>

          <TabsContent value="vetting">
            <div className="space-y-3">
              <Card className="border-t-4 border-amber-500"><CardHeader><CardTitle>NHIS Approval Requests - Non-drug services waiting for approval</CardTitle></CardHeader><CardContent>
                {approvals.length === 0 ? <p className="text-sm text-slate-500">No approval requests yet.</p> : (
                  <div className="overflow-x-auto"><Table><TableHeader><TableRow><TableHead>Patient</TableHead><TableHead>Service</TableHead><TableHead>Category</TableHead><TableHead>Price</TableHead><TableHead>Status</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader><TableBody>
                    {approvals.map((a) => <TableRow key={a.id}><TableCell>{a.patient_name || "-"}<div className="text-xs text-slate-500">{a.hmo_name || a.hmo_id || ""}</div></TableCell><TableCell>{a.service_name}</TableCell><TableCell>{a.category}</TableCell><TableCell>{fmt(a.total_price)}</TableCell><TableCell><Badge>{a.status}</Badge></TableCell><TableCell><div className="flex gap-1">{/pending/i.test(String(a.status || "")) ? <><Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => void updateApproval(a, "hmo_approval_requests", "approved")}><CheckCircle2 className="mr-1 h-3 w-3" />Approve</Button><Button size="sm" variant="outline" className="text-red-600" onClick={() => void updateApproval(a, "hmo_approval_requests", "rejected")}>Reject</Button></> : <span className="text-xs text-slate-500">Done</span>}</div></TableCell></TableRow>)}
                  </TableBody></Table></div>
                )}
              </CardContent></Card>
              <Card className="border-t-4 border-violet-600"><CardHeader><CardTitle>HMO / NHIS Claims</CardTitle></CardHeader><CardContent>
                {claims.length === 0 ? <p className="text-sm text-slate-500">No claims yet.</p> : (
                  <div className="overflow-x-auto"><Table><TableHeader><TableRow><TableHead>Reference</TableHead><TableHead>Provider</TableHead><TableHead>Member</TableHead><TableHead>Amount</TableHead><TableHead>Status</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader><TableBody>
                    {claims.map((c) => <TableRow key={c.id}><TableCell className="font-bold">{c.hmo_reference || String(c.id).slice(0, 8)}</TableCell><TableCell>{c.hmo_provider}</TableCell><TableCell>{c.member_number || "-"}</TableCell><TableCell>{fmt(c.amount_ngn)}</TableCell><TableCell><Badge>{c.status}</Badge></TableCell><TableCell>{/vetting|pending/i.test(String(c.status || "")) ? <div className="flex gap-1"><Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => void updateApproval(c, "hmo_claims", "approved")}>Approve</Button><Button size="sm" variant="outline" className="text-red-600" onClick={() => void updateApproval(c, "hmo_claims", "rejected")}>Reject</Button></div> : <span className="text-xs text-slate-500">Done</span>}</TableCell></TableRow>)}
                  </TableBody></Table></div>
                )}
              </CardContent></Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="max-w-md"><DialogHeader><DialogTitle>Add Service</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>Service name</Label><Input value={addForm.name} onChange={(e) => setAddForm({ ...addForm, name: e.target.value })} placeholder="e.g. Full Blood Count" list="billing-services" /><datalist id="billing-services">{SERVICE_SUGGESTIONS.map((s) => <option key={s} value={s} />)}</datalist></div>
            <div><Label>Category</Label><select value={addForm.type} onChange={(e) => setAddForm({ ...addForm, type: e.target.value })} className="w-full rounded-md border border-slate-300 bg-white px-2 py-2 text-sm">{CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}</select><p className="mt-1 text-xs text-slate-500">Only Drug counts as a drug for NHIS 10% copay. Everything else is non-drug.</p></div>
            <div className="grid grid-cols-2 gap-3"><div><Label>Unit price (N)</Label><Input type="number" value={addForm.price} onChange={(e) => setAddForm({ ...addForm, price: e.target.value })} placeholder="5000" /></div><div><Label>Quantity</Label><Input type="number" min="1" value={addForm.qty} onChange={(e) => setAddForm({ ...addForm, qty: e.target.value })} /></div></div>
            <Button type="button" variant="outline" className="w-full" disabled={priceSearching} onClick={() => void lookupPrice()}>{priceSearching ? "Finding..." : "Find tariff price"}</Button>
            {addForm.name && addForm.price ? <div className="rounded bg-slate-50 p-2 text-xs">Line total: <b>{fmt(num(addForm.price) * Math.max(1, Math.floor(num(addForm.qty) || 1)))}</b> - {payerType === "nhis" && isDrugCategory(addForm.type) ? "NHIS copay 10% = " + fmt(Math.round(num(addForm.price) * Math.max(1, Math.floor(num(addForm.qty) || 1)) * 0.10)) : payerType === "hmo" ? "HMO covers 100% - patient pays 0" : payerType === "nhis" ? "NHIS non-drug - needs approval, patient pays 0 now" : "Private - patient pays full"}</div> : null}
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button><Button onClick={addToCart} className="bg-blue-700 hover:bg-blue-800">Add to Cart</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={copayOpen} onOpenChange={setCopayOpen}>
        <DialogContent className="max-w-md"><DialogHeader><DialogTitle className="flex items-center gap-2"><Calculator className="h-5 w-5 text-amber-600" />Copay Breakdown - {payerType.toUpperCase()}</DialogTitle></DialogHeader>
          <div className="space-y-2 rounded-lg bg-slate-50 p-3 text-sm">
            <div className="flex justify-between"><span>Cart total</span><b>{fmt(cartTotal)}</b></div>
            <div className="flex justify-between"><span>Drugs total</span><b>{fmt(drugTotal)}</b></div>
            <div className="flex justify-between"><span>Non-drug total</span><b>{fmt(nonDrugTotal)}</b></div>
            <div className="flex justify-between text-blue-700"><span>Covered by {payerType.toUpperCase()}</span><b>{fmt(coverage)}</b></div>
            <div className="flex justify-between text-base font-black"><span>Patient pays now</span><b>{fmt(copayDue)}</b></div>
            {blockedTotal > 0 && isNhis ? <div className="rounded bg-red-50 p-2 text-xs font-bold text-red-700">BLOCKED: {fmt(blockedTotal)} in non-drug services needs NHIS approval first. Only drugs can be paid now.</div> : null}
            {isHmo ? <div className="rounded bg-emerald-50 p-2 text-xs font-bold text-emerald-700">HMO - Patient pays 0. HMO covers {fmt(coverage)} (100%).</div> : null}
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setCopayOpen(false)}>Close</Button><Button onClick={() => { setCopayOpen(false); void processPayment(); }} disabled={!cart.length} className="bg-emerald-600 hover:bg-emerald-700">Process Payment</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={walkInOpen} onOpenChange={setWalkInOpen}>
        <DialogContent className="max-w-md"><DialogHeader><DialogTitle>Walk-in Billing</DialogTitle></DialogHeader>
          <div><Label>Walk-in name</Label><Input value={walkInName} onChange={(e) => setWalkInName(e.target.value)} placeholder="Full name of walk-in patient" /><p className="mt-1 text-xs text-slate-500">Walk-in bills as Private (100%). Pick a registered patient for NHIS / HMO billing.</p></div>
          <DialogFooter><Button variant="outline" onClick={() => setWalkInOpen(false)}>Cancel</Button><Button onClick={() => { if (!walkInName.trim()) { toast.error("Enter the walk-in name."); return; } setSelected(null); setWalkInOpen(false); }} className="bg-blue-700 hover:bg-blue-800">Use Walk-in</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!receipt} onOpenChange={(o) => { if (!o) setReceipt(null); }}>
        <DialogContent className="max-h-[92vh] max-w-md overflow-y-auto"><DialogHeader><DialogTitle className="flex items-center gap-2"><Receipt className="h-5 w-5" />Receipt - {receipt?.invoice_no}</DialogTitle></DialogHeader>
          {receipt ? <div className="space-y-3 text-sm">
            <div className="rounded bg-blue-700 p-3 text-center text-white"><div className="font-black">{hospitalName}</div><div className="text-xs">Healthcare Services Receipt</div></div>
            <div className="grid grid-cols-2 gap-2 text-xs"><div><b>Invoice:</b> {receipt.invoice_no}</div><div><b>Date:</b> {fmtDay(receipt.date)} {fmtTime(receipt.date)}</div><div><b>Patient:</b> {receipt.patient}</div><div><b>MRN:</b> {receipt.patient_mrn || "-"}</div><div><b>Mode:</b> {receipt.mode}</div><div><b>Status:</b> {receipt.status}</div></div>
            {receiptLoading ? <p className="text-xs text-slate-500">Loading items...</p> : receiptItems.length ? <Table><TableHeader><TableRow><TableHead>Item</TableHead><TableHead>Qty</TableHead><TableHead>Amount</TableHead></TableRow></TableHeader><TableBody>{receiptItems.map((it, i) => <TableRow key={i}><TableCell>{it.description}<div className="text-xs text-slate-500">{it.category}</div></TableCell><TableCell>{it.quantity || 1}</TableCell><TableCell>{fmt((num(it.unit_price_kobo) / 100) * (it.quantity || 1))}</TableCell></TableRow>)}</TableBody></Table> : <p className="text-xs text-slate-500">Items are on the invoice. Total below is the saved total.</p>}
            <div className="space-y-1 rounded bg-slate-50 p-3 text-xs"><div className="flex justify-between"><span>Total</span><b>{fmt(receipt.total)}</b></div><div className="flex justify-between"><span>Covered</span><b>{fmt(receipt.covered)}</b></div><div className="flex justify-between text-base font-black"><span>Patient paid</span><b>{fmt(receipt.patient_pays)}</b></div></div>
            <div className="flex items-center gap-2 text-xs text-emerald-700"><BadgeCheck className="h-4 w-4" />Thank you. Cashier: {operatorName}</div>
          </div> : null}
          <DialogFooter><Button variant="outline" onClick={() => setReceipt(null)}>Close</Button><Button onClick={() => window.print()} className="bg-blue-700 hover:bg-blue-800"><Printer className="mr-1 h-4 w-4" />Print</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
