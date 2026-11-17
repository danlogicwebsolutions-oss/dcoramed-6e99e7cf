import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useHospital } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Pill, Search, ChevronRight, ArrowLeft } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { isPaidPrescription } from "@/lib/hospital-display";
import { needsPharmacyVetting, canDispensePrescription } from "@/lib/pharmacy-workflow";
import { ClipboardCheck, Clock3, CheckCircle2, Users, AlertTriangle, Package, TrendingUp, Wallet, ArrowRight } from "lucide-react";
import StaffSessionBanner from "@/components/StaffSessionBanner";

export const Route = createFileRoute("/_authenticated/hospital-pharmacy")({
  head: () => ({ meta: [
    { title: "Hospital Pharmacy — D-Coramed" },
    { name: "description", content: "Hospital pharmacy station: view doctor prescriptions per visit, dispense medication and send the patient to billing." },
    { property: "og:title", content: "Hospital Pharmacy — D-Coramed" },
    { property: "og:description", content: "Dispense prescriptions and close out the patient visit." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: PharmacyStation,
});

type Encounter = {
  id: string;
  stage: string;
  hospital_patient_id?: string | null;
  diagnosis?: string | null;
  diagnosis_code?: string | null;
  chief_complaint?: string | null;
  patient: { mrn: string; full_name: string; nhis_id: string | null; hmo_name: string | null; hmo_provider: string | null; payer_type?: string | null; hmo_enrollee_id?: string | null } | null;
};
type Rx = {
  batch_number: string | null; pharmacy_vetted_at: string | null; pharmacy_note: string | null;
  id: string; encounter_id: string; medication: string; dosage: string | null; frequency: string | null;
  duration: string | null; quantity: number | null; instructions: string | null; status: string; unit_price_kobo: number | null;
  release_status: string; amount_due_kobo: number; amount_paid_kobo: number; payer_type: string; copay_percent: number; preauth_code: string | null; route?: string | null;
  created_at?: string; nhis_vetting_status?: string | null;
};
type Drug = { id: string; name: string; quantity?: number | null; stock_quantity?: number | null; stock?: number | null; unit_price_kobo?: number | null; expiry_date?: string | null; expires_at?: string | null; batch_number?: string | null; category?: string | null; is_active?: boolean | null };
type VetEdit = { stock_status: "available" | "low_stock" | "out_of_stock" | "substitute"; substitute: string; quantity: number; unit: number };

const BLUE = "#0056D2";
const TEAL = "#00A69C";
const naira = (k: number) => `₦${(k / 100).toLocaleString()}`;

function isVettedLocal(rx: Rx) { return !!rx.pharmacy_vetted_at; }
function needsVetLocal(rx: Rx) {
  if (rx.pharmacy_vetted_at) return false;
  if (["dispensed", "requires_doctor_review", "rejected_nhis"].includes(rx.status)) return false;
  if (["released", "awaiting_payment", "paid", "partial", "vetted"].includes(rx.release_status)) return false;
  return rx.status === "pending_vetting" || (["pending", "pharmacy_pending"].includes(rx.status) && ["awaiting_bill", "awaiting_vetting"].includes(rx.release_status));
}
function isPaidLocal(rx: Rx) {
  if (rx.status === "dispensed") return true;
  if (["paid", "released"].includes(rx.release_status)) {
    if ((rx.amount_due_kobo || 0) <= 0) return true;
    return (rx.amount_paid_kobo || 0) >= (rx.amount_due_kobo || 0);
  }
  try { return isPaidPrescription(rx as any); } catch { return false; }
}
function canDispenseLocal(rx: Rx) {
  if (["pending_vetting", "pending_nhis_approval", "rejected_nhis", "dispensed", "requires_doctor_review"].includes(rx.status)) return false;
  if (needsVetLocal(rx)) return false;
  if (isPaidLocal(rx)) return true;
  try { if (canDispensePrescription(rx as any, "pharmacy")) return true; } catch {}
  return ["paid", "partial", "released", "awaiting_payment", "vetted"].includes(rx.release_status) && isPaidLocal(rx);
}
function isPendingLocal(rx: Rx) {
  if (needsVetLocal(rx)) return false;
  if (rx.status === "dispensed") return false;
  if (rx.status === "requires_doctor_review" || rx.status === "rejected_nhis") return false;
  if (isPaidLocal(rx)) return false;
  return true;
}

// ===== FIXED: NHIS != HMO =====
function getPayer(rx: Rx, pat: any) {
  const p = String(rx?.payer_type || pat?.payer_type || "").toLowerCase().trim();
  if (p === "nhis" || p === "nhia" || p.includes("nhis") || p.includes("nhia")) return "nhis";
  if (p === "hmo" || p === "insurance" || p === "claim") return "hmo";
  if (p === "private" || p === "cash" || p === "self") return "private";
  const hmo = String(pat?.hmo_name || pat?.hmo_provider || "").toLowerCase().trim();
  if (hmo.includes("nhis") || hmo.includes("nhia") || hmo.includes("national health") || hmo.includes("police nhis")) return "nhis";
  if (hmo && hmo !== "private" && hmo !== "-" && hmo !== "cash" && hmo !== "none" && hmo !== "") return "hmo";
  const nhisId = String(pat?.nhis_id || "").trim();
  if (nhisId && nhisId !== "-" && nhisId.length >= 3) return "nhis";
  const hmoEnrollee = String(pat?.hmo_enrollee_id || "").trim();
  if (hmoEnrollee && hmoEnrollee !== "-" && hmoEnrollee.length >= 3) return "hmo";
  if (Number(rx?.copay_percent) === 10) return "nhis";
  return "private";
}
function copayFor(rx: Rx, pat: any, total: number) {
  const payer = getPayer(rx, pat);
  if (payer === "nhis") return Math.round(total * 0.10);
  if (payer === "hmo") return 0;
  return total;
}
function normName(s: string) {
  return String(s || "").toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\b\d+(\.\d+)?\s*(mg|ml|g|mcg|iu|tabs?|caps?|tablet|syrup|inj|amp|vial)\b/g, " ").replace(/\s+/g, " ").trim();
}
function firstWord(s: string) { return normName(s).split(" ")[0] || ""; }
function cleanMed(s: string) {
  let t = String(s || "").trim();
  const parts = t.split(/Tablet/i);
  if (parts.length > 2) {
    const before = parts[0].trim();
    const strength = (parts[1] || "").trim().split(/\s+/).slice(0, 2).join(" ");
    t = `${before} ${strength}`.trim();
  }
  t = t.replace(/\s+Tablet\s+Tablet\s*/i, " Tablet ");
  t = t.replace(/\s{2,}/g, " ").trim();
  return t;
}

function PharmacyStation() {
  const ctx = useHospital();
  const navigate = useNavigate();
  const hospitalId = ctx.hospital?.id ?? null;
  const hospitalName = (ctx.hospital as any)?.name || "Hospital Pharmacy";
  const [rows, setRows] = useState<Encounter[]>([]);
  const [scripts, setScripts] = useState<Rx[]>([]);
  const [drugs, setDrugs] = useState<Drug[]>([]);
  const [tariff, setTariff] = useState<Map<string, number>>(new Map());
  const [search, setSearch] = useState("");
  const [filterDept, setFilterDept] = useState<"ALL" | "NEW" | "PENDING" | "PAID">("ALL");
  // ===== FIX ONLY: Read ?tab= from sidebar (dashboard / new / pending / paid) =====
  const getTabFromUrl = () => {
    try {
      const t = new URLSearchParams(window.location.search).get("tab");
      if (t && ["dashboard", "new", "pending", "paid"].includes(t)) return t;
    } catch {}
    return "dashboard";
  };
  const [tab, setTab] = useState(getTabFromUrl());
  // Sync when sidebar is clicked while already on Pharmacy page (no full reload)
  useEffect(() => {
    const syncTab = () => {
      const t = getTabFromUrl();
      setTab((prev) => (prev === t ? prev : t));
      // If a patient detail is open, go back to list so the new tab shows
      if (t && ["dashboard", "new", "pending", "paid"].includes(t)) setSelectedEncounterId(null);
    };
    window.addEventListener("popstate", syncTab);
    const id = setInterval(syncTab, 300);
    return () => { window.removeEventListener("popstate", syncTab); clearInterval(id); };
  }, []);
  const [selectedEncounterId, setSelectedEncounterId] = useState<string | null>(null);
  const [vetModal, setVetModal] = useState<{ rx: Rx; items: Rx[]; priced: { it: Rx; unit: number; qty: number; stock: number }[]; payer: string; pat: any } | null>(null);
  const [vetEdits, setVetEdits] = useState<Record<string, VetEdit>>({});
  const [vetNotes, setVetNotes] = useState("");
  const [vetBusy, setVetBusy] = useState(false);
  const vetModalRef = useRef(false);
  useEffect(() => { vetModalRef.current = !!vetModal; }, [vetModal]);

  useEffect(() => {
    const role = String((ctx as any)?.staff?.role || (ctx as any)?.role || (ctx as any)?.userRole || "").toLowerCase();
    if (role === "cashier" || role === "billing" || role === "accountant") {
      navigate({ to: "/hospital-billing" as never });
    }
  }, [ctx, navigate]);

  useEffect(() => {
    if (!hospitalId) return;
    void (async () => {
      const m = new Map<string, number>();
      const { data: dr } = await supabase.from("hospital_drugs").select("name, unit_price_kobo").eq("hospital_id", hospitalId).eq("is_active", true);
      for (const d of dr ?? []) if ((d as any).unit_price_kobo != null) m.set(`drug:${String((d as any).name || "").trim().toLowerCase()}`, (d as any).unit_price_kobo);
      const { data: sp } = await supabase.from("hospital_service_prices").select("name, amount_kobo").eq("hospital_id", hospitalId).eq("is_active", true);
      for (const p of (sp ?? []) as any[]) m.set(`service:${String(p.name || "").trim().toLowerCase()}`, p.amount_kobo);
      const { data: hnp } = await supabase.from("hospital_nhis_price_list").select("service_name, nhis_price, private_price, category").eq("hospital_id", hospitalId);
      for (const n of (hnp ?? []) as any[]) {
        const price = Number(n.nhis_price ?? n.private_price ?? 0) * 100;
        m.set(`service:${String(n.service_name || "").trim().toLowerCase()}`, Math.round(price));
      }
      const { data: hmo } = await supabase.from("hmo_tariffs").select("name, price, category").eq("hospital_id", hospitalId);
      for (const h of (hmo ?? []) as any[]) {
        const cat = String(h.category || "").toLowerCase();
        const isSvc = cat.includes("lab") || cat.includes("radiology") || cat.includes("consult") || cat.includes("scan") || cat.includes("ultrasound");
        m.set(`${isSvc ? "service" : "drug"}:${String(h.name || "").trim().toLowerCase()}`, Math.round(Number(h.price || 0) * 100));
      }
      const extra = new Map<string, number>();
      for (const [k, v] of m.entries()) {
        const name = k.replace(/^(drug|service):/, "");
        const n = normName(name);
        if (n && !extra.has(`drug:${n}`)) extra.set(`drug:${n}`, v);
        const fw = firstWord(name);
        if (fw && !extra.has(`drug:${fw}`)) extra.set(`drug:${fw}`, v);
      }
      for (const [k, v] of extra.entries()) if (!m.has(k)) m.set(k, v);
      setTariff(m);
    })();
  }, [hospitalId]);

  const tariffOf = (rx: { medication: string }) => {
    const raw = String(rx.medication || "").trim().toLowerCase();
    if (tariff.get(`drug:${raw}`) != null) return tariff.get(`drug:${raw}`)!;
    if (tariff.get(`service:${raw}`) != null) return tariff.get(`service:${raw}`)!;
    const n = normName(rx.medication);
    if (n && tariff.get(`drug:${n}`) != null) return tariff.get(`drug:${n}`)!;
    const fw = firstWord(rx.medication);
    if (fw && tariff.get(`drug:${fw}`) != null) return tariff.get(`drug:${fw}`)!;
    for (const [k, v] of tariff.entries()) {
      if (!k.startsWith("drug:")) continue;
      const tn = k.replace("drug:", "");
      if (tn && (n.includes(tn) || tn.includes(n))) return v;
    }
    return null;
  };
  // ===== FIXED STOCK MATCHING: Lonart / Artemether / Paracetamol now match even with long names =====
  const stockOfDrug = (med: string) => {
    const target = normName(med);
    const targetWords = target.split(" ").filter(w => w.length > 3 && !["tablet","capsule","syrup","and"].includes(w));
    let best = 0;
    for (const x of drugs) {
      const n = normName(x.name);
      const stock = Number((x as any).quantity ?? (x as any).stock_quantity ?? (x as any).stock ?? 0);
      if (n === target || n.includes(target) || target.includes(n) || firstWord(x.name) === firstWord(med)) { best = Math.max(best, stock); continue; }
      const overlap = targetWords.filter(w => n.includes(w)).length;
      if (targetWords.length > 0 && overlap >= Math.min(2, targetWords.length)) best = Math.max(best, stock);
    }
    return best;
  };
  const priceOf = (rx: Rx) => {
    if (Number(rx.unit_price_kobo) > 0) return Number(rx.unit_price_kobo);
    const t = tariffOf(rx);
    if (t != null && t > 0) return t;
    const d = drugs.find((x) => normName(x.name) === normName(rx.medication) || firstWord(x.name) === firstWord(rx.medication));
    if (d && Number(d.unit_price_kobo) > 0) return Number(d.unit_price_kobo);
    return 0;
  };
  const [busy, setBusy] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!hospitalId) return;
    const { data, error } = await supabase
      .from("hospital_prescriptions")
      .select("id, encounter_id, medication, dosage, frequency, duration, quantity, instructions, status, unit_price_kobo, release_status, amount_due_kobo, amount_paid_kobo, payer_type, copay_percent, preauth_code, batch_number, pharmacy_vetted_at, pharmacy_note, route, created_at, nhis_approval_status")
      .eq("hospital_id", hospitalId)
      .order("created_at", { ascending: false });
    if (error) { setLoading(false); setLoadError("Could not load prescriptions."); toast.error("Could not load prescriptions. Please retry."); return; }
    let prescriptions = (data ?? []) as Rx[];
    try {
      const { data: invs } = await supabase.from("hospital_invoices").select("id, encounter_id, status, total_kobo, amount_paid_kobo").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(200);
      const invIds = (invs ?? []).map((x: any) => x.id);
      let itemNamesByInvoice = new Map<string, string[]>();
      if (invIds.length) {
        const { data: items } = await supabase.from("hospital_invoice_items").select("invoice_id, service_name, name").in("invoice_id", invIds).limit(1000);
        for (const it of (items ?? []) as any[]) {
          const arr = itemNamesByInvoice.get(it.invoice_id) || [];
          arr.push(String(it.service_name || it.name || ""));
          itemNamesByInvoice.set(it.invoice_id, arr);
        }
      }
      const paidDrugEncs = new Set<string>();
      const paidDrugRxIds = new Set<string>();
      const unpaidDrugEncs = new Set<string>();
      for (const inv of (invs ?? []) as any[]) {
        const names = itemNamesByInvoice.get(inv.id) || [];
        const normNames = names.map((n: string) => normName(n));
        for (const p of prescriptions) {
          if (p.encounter_id !== inv.encounter_id) continue;
          const medNorm = normName(p.medication);
          const first = firstWord(p.medication);
          const matches = normNames.some((n: string) => n === medNorm || n.includes(medNorm) || medNorm.includes(n) || firstWord(n) === first);
          const fallback = names.length === 0;
          if (!matches && !fallback) continue;
          if (inv.status === "paid") { paidDrugEncs.add(inv.encounter_id); paidDrugRxIds.add(p.id); }
          else if ((inv.total_kobo ?? 0) > 0) { unpaidDrugEncs.add(inv.encounter_id); }
        }
      }
      if (paidDrugRxIds.size || unpaidDrugEncs.size) {
        prescriptions = prescriptions.map((p) => {
          if (p.pharmacy_vetted_at && paidDrugRxIds.has(p.id) && p.status !== "dispensed" && p.status !== "requires_doctor_review") {
            return { ...p, release_status: "released", amount_paid_kobo: Math.max(p.amount_paid_kobo || 0, p.amount_due_kobo || 0) };
          }
          if (p.pharmacy_vetted_at && unpaidDrugEncs.has(p.encounter_id) && p.release_status === "awaiting_vetting" && p.status !== "requires_doctor_review") {
            return { ...p, release_status: "awaiting_payment" };
          }
          return p;
        });
      }
    } catch {}
    const { data: drugRows } = await supabase.from("hospital_drugs").select("*").eq("hospital_id", hospitalId).order("name", { ascending: true }).limit(300);
    setDrugs((drugRows ?? []) as Drug[]);
    const ids = [...new Set(prescriptions.map((p) => p.encounter_id))];
    if (!ids.length) { setRows([]); setScripts([]); setLoading(false); setLoadError(null); return; }
    // ===== FIXED: Fetch diagnosis with encounter so Pharmacy shows it =====
    const { data: enc, error: encounterError } = await supabase.from("hospital_encounters")
      .select("id, stage, hospital_patient_id, diagnosis, diagnosis_code, chief_complaint, patient:hospital_patients(mrn, full_name, nhis_id, hmo_name, hmo_provider, payer_type, hmo_enrollee_id)").eq("hospital_id", hospitalId)
      .in("id", ids).order("created_at", { ascending: false });
    if (encounterError) { setLoading(false); setLoadError("Could not load prescription visits."); toast.error("Could not load prescription visits. Please retry."); return; }
    setRows((enc ?? []) as unknown as Encounter[]);
    setScripts(prescriptions);
    setLoading(false); setLoadError(null);
  }, [hospitalId]);

  useEffect(() => { void load(); }, [load]);

  useEffect(() => {
    if (!hospitalId) return;
    let timer: any = null;
    const reloadSoon = () => {
      if (vetModalRef.current) return;
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => { if (!vetModalRef.current) void load(); }, 300);
    };
    const channel = supabase.channel(`pharmacy-live-${hospitalId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "hospital_prescriptions", filter: `hospital_id=eq.${hospitalId}` }, reloadSoon)
      .on("postgres_changes", { event: "*", schema: "public", table: "hospital_drugs", filter: `hospital_id=eq.${hospitalId}` }, reloadSoon)
      .on("postgres_changes", { event: "*", schema: "public", table: "hospital_invoices", filter: `hospital_id=eq.${hospitalId}` }, reloadSoon)
      .on("postgres_changes", { event: "*", schema: "public", table: "hospital_invoice_items", filter: `hospital_id=eq.${hospitalId}` }, reloadSoon)
      .on("postgres_changes", { event: "*", schema: "public", table: "hospital_encounters", filter: `hospital_id=eq.${hospitalId}` }, reloadSoon)
      .subscribe();
    const onFocus = () => { if (!vetModalRef.current) void load(); };
    const onVisible = () => { if (document.visibilityState === "visible" && !vetModalRef.current) void load(); };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      if (timer) clearTimeout(timer);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisible);
      void supabase.removeChannel(channel);
    };
  }, [hospitalId, load]);

  const checkStore = async (rx: Rx) => {
    if (!hospitalId || busy) return;
    const encounter = rows.find((row) => row.id === rx.encounter_id);
    if (!encounter) return;
    const batch = rx.batch_number || `RX-${rx.encounter_id}`;
    const items = scripts.filter((item) => item.encounter_id === rx.encounter_id && (item.batch_number || `RX-${item.encounter_id}`) === batch && needsVetLocal(item));
    const toVet = items.length ? items : [rx];
    const pat = encounter.patient;
    const payer = getPayer(toVet[0], pat);
    const priced = toVet.map((it) => ({ it, unit: priceOf(it), qty: it.quantity ?? 1, stock: stockOfDrug(it.medication) }));
    const missingPrice = priced.filter((x) => x.unit <= 0);
    if (missingPrice.length) { toast.error(`No price for: ${missingPrice.map(x=>cleanMed(x.it.medication)).join(", ")} - Check spelling in drug store / tariff.`); return; }
    const edits: Record<string, VetEdit> = {};
    for (const p of priced) {
      // FIXED: Always default to AVAILABLE - pharmacist can change to Out of Stock.
      // Never force Out of Stock just because name matching returned 0.
      const s: VetEdit["stock_status"] = p.stock <= 0 ? "available" : p.stock < p.qty ? "low_stock" : "available";
      edits[p.it.id] = { stock_status: s, substitute: "", quantity: p.qty, unit: p.unit };
    }
    setVetEdits(edits);
    setVetNotes("");
    setVetModal({ rx, items: toVet, priced, payer, pat });
  };

  const setVetEdit = (id: string, field: keyof VetEdit, value: any) => setVetEdits((s) => ({ ...s, [id]: { ...s[id], [field]: value } }));

  const vetTotals = useMemo(() => {
    if (!vetModal) return { full: 0, sent: 0, back: 0, patientPays: 0 };
    let full = 0, sent = 0, back = 0;
    for (const p of vetModal.priced) {
      const e = vetEdits[p.it.id];
      if (!e) continue;
      const line = e.quantity * e.unit;
      full += line;
      if (e.stock_status === "available" || e.stock_status === "low_stock") sent += line;
      else back += line;
    }
    const patientPays = vetModal.payer === "nhis" ? Math.round(sent * 0.10) : vetModal.payer === "hmo" ? 0 : sent;
    return { full, sent, back, patientPays };
  }, [vetModal, vetEdits]);

  const confirmVet = async () => {
    if (!vetModal || !hospitalId) return;
    const { rx, priced, payer } = vetModal;
    for (const p of priced) {
      const e = vetEdits[p.it.id];
      if (!e) continue;
      // FIXED: Don't block Available when system stock shows 0. Ask to confirm, then allow.
      if (p.stock <= 0 && (e.stock_status === "available" || e.stock_status === "low_stock")) {
        const ok = confirm(`${cleanMed(p.it.medication)} shows 0 in system stock.\n\nAre you SURE it is physically available in store?\n\nOK = Send to Cashier anyway\nCancel = Change it to Out of Stock`);
        if (!ok) return;
      }
      if (e.stock_status === "substitute" && !e.substitute.trim()) { toast.error(`Enter substitute drug for: ${cleanMed(p.it.medication)}`); return; }
      if (!Number.isInteger(e.quantity) || e.quantity < 1) { toast.error(`Enter valid quantity for: ${cleanMed(p.it.medication)}`); return; }
      if (!Number.isFinite(e.unit) || e.unit < 0) { toast.error(`Enter valid price for: ${cleanMed(p.it.medication)}`); return; }
    }
    const sentCount = priced.filter((p) => ["available", "low_stock"].includes(vetEdits[p.it.id]?.stock_status)).length;
    const backCount = priced.length - sentCount;
    setVetBusy(true);
    try {
      const { data: fresh, error: freshErr } = await supabase
        .from("hospital_prescriptions")
        .select("id, medication, batch_number")
        .eq("hospital_id", hospitalId)
        .eq("encounter_id", rx.encounter_id);
      if (freshErr) throw new Error("Could not reload prescriptions. Close and click CHECK STORE again.");
      const freshBatch = (fresh?.find((f: any) => f.id === rx.id)?.batch_number) || rx.batch_number || `RX-${rx.encounter_id}`;
      const values = priced.map(({ it }) => {
        const e = vetEdits[it.id];
        const freshMatch = (fresh as any[])?.find((f: any) => cleanMed(f.medication) === cleanMed(it.medication)) || (fresh as any[])?.find((f: any) => f.id === it.id);
        return { id: freshMatch?.id || it.id, quantity: e.quantity, unit_price_kobo: e.unit, stock_status: e.stock_status, substitute: e.substitute };
      });
      const { error: rpcErr } = await supabase.rpc("hms_vet_pharmacy_batch", {
        _hospital_id: hospitalId, _encounter_id: rx.encounter_id,
        _batch_number: freshBatch, _items: values, _notes: vetNotes,
      });
      if (rpcErr) {
        if (String(rpcErr.message || "").toLowerCase().includes("batch changed")) {
          setVetModal(null);
          await load();
          throw new Error("Batch changed — reloaded fresh. Please click CHECK STORE again (this should not repeat).");
        }
        if (!String(rpcErr.message || "").toLowerCase().includes("already")) throw new Error(rpcErr.message);
      }
      for (const v of values) {
        const isBack = v.stock_status === "out_of_stock" || v.stock_status === "substitute";
        const isSent = v.stock_status === "available" || v.stock_status === "low_stock";
        const due = !isSent ? 0 : payer === "nhis" ? Math.round(v.unit_price_kobo * v.quantity * 0.10) : payer === "hmo" ? 0 : Math.round(v.unit_price_kobo * v.quantity);
        const copayPct = payer === "nhis" ? 10 : 0;
        await supabase.from("hospital_prescriptions").update({
          pharmacy_vetted_at: new Date().toISOString(),
          pharmacy_note: vetNotes || (v.stock_status === "substitute" ? `Substitute suggested: ${v.substitute}` : v.stock_status === "out_of_stock" ? "Out of stock — back to Doctor" : null),
          status: isBack ? "requires_doctor_review" : "active",
          release_status: isBack ? "requires_doctor_review" : payer === "hmo" ? "vetted" : "awaiting_payment",
          unit_price_kobo: v.unit_price_kobo,
          quantity: v.quantity,
          amount_due_kobo: due,
          payer_type: payer,
          copay_percent: copayPct,
        } as never).eq("id", v.id).eq("hospital_id", hospitalId);
      }
      const { full, sent, patientPays } = vetTotals;
      if (payer !== "hmo" && sentCount > 0 && sent > 0) {
        const { data: existing } = await supabase.from("hospital_invoices").select("id").eq("hospital_id", hospitalId).eq("encounter_id", rx.encounter_id).neq("status", "paid").limit(1);
        if (!existing || existing.length === 0) {
          const { data: inv, error: invErr } = await supabase.from("hospital_invoices").insert({ hospital_id: hospitalId, encounter_id: rx.encounter_id, total_kobo: patientPays, amount_paid_kobo: 0, status: "unpaid" }).select("id").single();
          if (invErr) throw new Error(`Vetted BUT invoice NOT created: ${invErr.message}`);
          const lines = priced.filter((p) => ["available", "low_stock"].includes(vetEdits[p.it.id]?.stock_status)).map((p) => {
            const e = vetEdits[p.it.id];
            return { invoice_id: inv.id, service_name: cleanMed(p.it.medication), name: cleanMed(p.it.medication), unit_price_kobo: e.unit, amount_kobo: e.unit * e.quantity, quantity: e.quantity };
          });
          if (lines.length) await (supabase as any).from("hospital_invoice_items").insert(lines);
          toast.success(`✓ Vetting done. ${sentCount} sent to Cashier — Patient pays ${payer==="nhis" ? "10% ₦"+(patientPays/100).toLocaleString() : "₦"+(patientPays/100).toLocaleString()}${backCount ? ` • ${backCount} back to Doctor` : ""}.`);
        } else {
          toast.success(`✓ Vetting done. Invoice already exists. ${backCount ? `${backCount} back to Doctor.` : ""}`);
        }
      } else if (payer === "hmo") {
        toast.success(`✓ Vetting done. ${sentCount} sent to NHIS Desk for HMO approval — Patient pays ₦0${backCount ? ` • ${backCount} back to Doctor` : ""}.`);
      } else if (sentCount === 0) {
        toast.success(`✓ Vetting done. All ${backCount} drug(s) sent back to Doctor — nothing to bill. Doctor will prescribe alternatives.`);
      } else {
        toast.success(`✓ Vetting done. ${sentCount} sent to Cashier. ${backCount} back to Doctor.`);
      }
      setVetModal(null);
      await load();
    } catch (e: any) {
      toast.error(e.message);
    } finally { setVetBusy(false); }
  };

  const vetModalJSX = vetModal ? (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => !vetBusy && setVetModal(null)}>
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="bg-[#0056D2] text-white px-5 py-4 shrink-0">
          <div className="flex justify-between items-start gap-3">
            <div>
              <div className="font-black text-base">Pharmacy Vetting Desk — Check Store, Price & Availability</div>
              <div className="text-sm font-bold mt-1">{vetModal.pat?.full_name} • MRN: {vetModal.pat?.mrn || "—"} • {vetModal.payer.toUpperCase()} {(vetModal.pat as any)?.nhis_id ? `• NHIS ID: ${(vetModal.pat as any).nhis_id}` : ""} {vetModal.pat?.hmo_name ? `• ${vetModal.pat.hmo_name}` : ""}</div>
              {/* ===== DIAGNOSIS IN VET MODAL ===== */}
              <div className="mt-2 bg-white text-black rounded-lg px-3 py-2 text-sm">
                <span className="font-bold">🩺 Diagnosis: </span>
                <span className="font-black">{(rows.find(r=>r.id===vetModal.rx.encounter_id) as any)?.diagnosis || (rows.find(r=>r.id===vetModal.rx.encounter_id) as any)?.chief_complaint || "— Not recorded by Doctor"}</span>
                {(rows.find(r=>r.id===vetModal.rx.encounter_id) as any)?.diagnosis_code ? <span className="ml-2 text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full font-bold">{(rows.find(r=>r.id===vetModal.rx.encounter_id) as any).diagnosis_code}</span> : null}
              </div>
            </div>
            <button type="button" onClick={() => !vetBusy && setVetModal(null)} className="bg-white text-black font-black text-xl leading-none px-3 py-1 rounded-lg shrink-0">✕ CLOSE</button>
          </div>
          <div className="flex flex-wrap gap-2 mt-3 text-[12px] font-bold">
            <span className="bg-white text-[#0056D2] rounded-full px-3 py-1">Step 1: Check each drug below</span>
            <span className="bg-white text-[#0056D2] rounded-full px-3 py-1">Step 2: Mark Available / Out of Stock / Substitute</span>
            <span className="bg-white text-[#0056D2] rounded-full px-3 py-1">Step 3: Confirm — Available goes to Cashier, others go back to Doctor</span>
          </div>
        </div>
        <div className="p-5 overflow-y-auto">
          <div className="space-y-3">
            {vetModal.priced.map(({ it, stock }) => {
              const e = vetEdits[it.id];
              if (!e) return null;
              const isBack = e.stock_status === "out_of_stock" || e.stock_status === "substitute";
              return (
                <div key={it.id} className={`rounded-2xl border-2 p-4 ${isBack ? "border-amber-400 bg-amber-50" : "border-blue-200 bg-white"}`}>
                  <div className="flex flex-wrap justify-between gap-2 items-start">
                    <div className="min-w-[220px] flex-1">
                      <div className="font-black text-base">{cleanMed(it.medication)}</div>
                      <div className="text-[12px] text-gray-600 font-medium">{[it.dosage, it.frequency, it.duration, it.instructions].filter(Boolean).join(" • ") || "—"}</div>
                      <div className="text-[12px] mt-1">Store stock: <b className={stock <= 0 ? "text-amber-700" : stock < e.quantity ? "text-amber-600" : "text-emerald-600"}>{stock <= 0 ? `System shows 0 — check physically` : `${stock} in store`}</b> • Doctor ordered: <b>{it.quantity ?? 1}</b></div>
                    </div>
                    <span className={`text-xs font-black px-3 py-1.5 rounded-full ${e.stock_status === "available" ? "bg-emerald-600 text-white" : e.stock_status === "low_stock" ? "bg-amber-500 text-white" : "bg-red-600 text-white"}`}>{e.stock_status === "available" ? "✓ WILL GO TO CASHIER" : e.stock_status === "low_stock" ? "⚠️ LOW STOCK — WILL GO TO CASHIER" : e.stock_status === "out_of_stock" ? "↩ BACK TO DOCTOR" : "🔄 SUBSTITUTE — BACK TO DOCTOR"}</span>
                  </div>
                  <div className="grid md:grid-cols-4 gap-3 mt-4">
                    <div>
                      <label className="text-[12px] font-black text-gray-700 uppercase">Availability *</label>
                      {/* ===== AVAILABLE ALWAYS VISIBLE ===== */}
                      <select value={e.stock_status} onChange={(ev) => setVetEdit(it.id, "stock_status", ev.target.value)} className="w-full mt-1 rounded-lg border-2 border-blue-300 bg-white p-3 text-sm font-black">
                        <option value="available">✅ Available — Send to Cashier</option>
                        <option value="low_stock">⚠️ Low Stock — Still Dispense</option>
                        <option value="out_of_stock">❌ Out of Stock — Back to Doctor</option>
                        <option value="substitute">🔄 Substitute — Back to Doctor</option>
                      </select>
                      {stock <= 0 && (e.stock_status === "available" || e.stock_status === "low_stock") && (
                        <p className="text-[12px] text-amber-700 font-bold mt-1">⚠️ System shows 0 — if drug is physically in store, you can still send it. Confirm on next step.</p>
                      )}
                    </div>
                    <div>
                      <label className="text-[12px] font-black text-gray-700 uppercase">Qty to Dispense</label>
                      <Input type="number" min={1} value={e.quantity} onChange={(ev) => setVetEdit(it.id, "quantity", Number(ev.target.value))} className="mt-1 rounded-lg border-2 p-3 font-black text-center" />
                    </div>
                    <div>
                      <label className="text-[12px] font-black text-gray-700 uppercase">Unit Price ₦</label>
                      <Input type="number" min={0} value={e.unit / 100} onChange={(ev) => setVetEdit(it.id, "unit", Math.round(Number(ev.target.value) * 100))} className="mt-1 rounded-lg border-2 p-3 font-black text-center" />
                    </div>
                    <div>
                      <label className="text-[12px] font-black text-gray-700 uppercase">Line Total</label>
                      <div className="mt-1 rounded-lg border-2 bg-gray-50 p-3 text-sm font-black text-center">{naira(e.quantity * e.unit)} {isBack && <span className="block text-[11px] font-bold text-amber-700">Not billed — back to Doctor</span>}</div>
                    </div>
                  </div>
                  {e.stock_status === "substitute" && (
                    <div className="mt-3">
                      <label className="text-[12px] font-black text-amber-800 uppercase">Suggest Alternative Drug for Doctor *</label>
                      <Input placeholder="e.g. Paracetamol 500mg instead — type alternative drug name" value={e.substitute} onChange={(ev) => setVetEdit(it.id, "substitute", ev.target.value)} className="mt-1 rounded-lg border-2 border-amber-400 bg-white p-3" />
                      <p className="text-[12px] text-amber-700 mt-1 font-medium">Doctor will see this suggestion and prescribe the alternative. This drug will NOT be billed.</p>
                    </div>
                  )}
                  {e.stock_status === "out_of_stock" && (
                    <p className="text-[12px] text-amber-700 mt-2 font-bold">This drug will be sent back to Doctor. Doctor will prescribe an alternative. Patient will NOT be charged for it.</p>
                  )}
                </div>
              );
            })}
          </div>
          <div className="mt-4">
            <label className="text-[12px] font-black text-gray-700 uppercase">Pharmacy Notes to Doctor / Cashier (optional)</label>
            <textarea value={vetNotes} onChange={(e) => setVetNotes(e.target.value)} placeholder="e.g. Ciprofloxacin out of stock — suggested Amoxicillin. Aceclofenac available." className="w-full mt-1 rounded-xl border-2 p-3 text-sm min-h-[64px]" />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-3 text-center">
            <div className="bg-gray-100 rounded-xl p-3 border-2"><div className="text-[11px] text-gray-600 font-bold">Full (All Drugs)</div><div className="font-black text-base">{naira(vetTotals.full)}</div></div>
            <div className="bg-emerald-50 rounded-xl p-3 border-2 border-emerald-300"><div className="text-[11px] text-gray-600 font-bold">To Cashier ({vetModal.priced.filter((p) => ["available","low_stock"].includes(vetEdits[p.it.id]?.stock_status)).length} drugs)</div><div className="font-black text-emerald-700 text-base">{naira(vetTotals.sent)}</div></div>
            <div className="bg-amber-50 rounded-xl p-3 border-2 border-amber-300"><div className="text-[11px] text-gray-600 font-bold">Back to Doctor ({vetModal.priced.filter((p) => ["out_of_stock","substitute"].includes(vetEdits[p.it.id]?.stock_status)).length} drugs)</div><div className="font-black text-amber-700 text-base">{naira(vetTotals.back)} — Not Billed</div></div>
            <div className="bg-blue-50 rounded-xl p-3 border-2 border-blue-400"><div className="text-[11px] text-gray-600 font-bold">{vetModal.payer === "nhis" ? "Patient Pays 10% at Cashier" : vetModal.payer === "hmo" ? "Patient Pays (HMO = ₦0)" : "Patient Pays 100%"}</div><div className="font-black text-[#0056D2] text-lg">{naira(vetTotals.patientPays)}</div>{vetModal.payer === "nhis" && <div className="text-[11px] text-gray-600">NHIS covers {naira(vetTotals.sent - vetTotals.patientPays)}</div>}{vetModal.payer === "hmo" && <div className="text-[11px] text-gray-600">HMO covers {naira(vetTotals.sent)}</div>}</div>
          </div>
          <div className="flex gap-3 mt-5">
            <button type="button" disabled={vetBusy} onClick={() => setVetModal(null)} className="flex-1 bg-white border-2 border-gray-400 text-black rounded-full py-4 text-sm font-black disabled:opacity-50">CANCEL</button>
            <button type="button" disabled={vetBusy} onClick={confirmVet} className="flex-[2] bg-[#0056D2] text-white rounded-full py-4 text-sm font-black shadow-lg disabled:opacity-50">{vetBusy ? "VETTING..." : `✓ CONFIRM VETTING — ${vetModal.priced.filter((p) => ["available","low_stock"].includes(vetEdits[p.it.id]?.stock_status)).length} TO CASHIER ${naira(vetTotals.patientPays)} • ${vetModal.priced.filter((p) => ["out_of_stock","substitute"].includes(vetEdits[p.it.id]?.stock_status)).length} BACK TO DOCTOR →`}</button>
          </div>
          <p className="text-[12px] text-gray-600 text-center mt-3 font-medium">Available / Low Stock → Cashier for payment → Dispense after paid. Out of Stock / Substitute → Doctor will prescribe alternative. Patient is never charged for drugs sent back.</p>
        </div>
      </div>
    </div>
  ) : null;

  const todayStr = new Date().toISOString().slice(0, 10);
  const todayRx = useMemo(() => scripts.filter((s) => String(s.created_at || "").slice(0, 10) === todayStr), [scripts, todayStr]);
  const needsVetting = useMemo(() => scripts.filter(needsVetLocal), [scripts]);
  const pendingDispense = useMemo(() => scripts.filter(isPendingLocal), [scripts]);
  const paidDispensed = useMemo(() => scripts.filter(isPaidLocal), [scripts]);
  const dispensedToday = useMemo(() => scripts.filter((s) => s.status === "dispensed" && String(s.created_at || "").slice(0, 10) === todayStr).length, [scripts, todayStr]);
  const statOrders = scripts.filter((s) => String(s.route || "").toLowerCase() === "iv" || String(s.route || "").toLowerCase() === "im").length;
  const stockOf = (d: Drug) => Number(d.quantity ?? d.stock_quantity ?? d.stock ?? 0);
  const lowStock = useMemo(() => drugs.filter((d) => stockOf(d) > 0 && stockOf(d) <= 10), [drugs]);
  const outOfStock = useMemo(() => drugs.filter((d) => stockOf(d) <= 0), [drugs]);
  const expiring = useMemo(() => {
    const in60 = new Date(); in60.setDate(in60.getDate() + 60);
    return drugs.filter((d) => { const e = d.expiry_date || d.expires_at; if (!e) return false; const dt = new Date(e); return dt <= in60 && dt >= new Date(); });
  }, [drugs]);
  const stockValue = useMemo(() => drugs.reduce((t, d) => t + stockOf(d) * Number(d.unit_price_kobo || 0), 0), [drugs]);
  const trend = useMemo(() => {
    const out: { label: string; count: number; total: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const day = scripts.filter((s) => String(s.created_at || "").slice(0, 10) === key);
      out.push({ label: d.toLocaleDateString("en-NG", { weekday: "short" }), count: day.filter((s) => s.status === "dispensed").length, total: day.length });
    }
    return out;
  }, [scripts]);
  const maxTrend = Math.max(1, ...trend.map((t) => t.total));
  const revenueByPayer = useMemo(() => {
    const billed: Record<string, number> = {};
    for (const s of scripts) {
      const payer = getPayer(s, rows.find((e) => e.id === s.encounter_id)?.patient);
      const k = payer === "nhis" ? "NHIS" : payer === "hmo" ? "HMO" : "Private";
      billed[k] = (billed[k] || 0) + Number(s.amount_due_kobo || 0);
    }
    return billed;
  }, [scripts, rows]);
  const totalBilled = Object.values(revenueByPayer).reduce((a, b) => a + b, 0);
  const tabScripts = scripts.filter((rx) => tab === "new" ? needsVetLocal(rx) : tab === "paid" ? isPaidLocal(rx) : tab === "pending" ? isPendingLocal(rx) : true);
  const visibleScripts = tabScripts.filter((rx) => {
    if (!search) return true;
    const pat = rows.find((e) => e.id === rx.encounter_id)?.patient;
    return `${rx.medication} ${pat?.full_name || ""} ${pat?.mrn || ""}`.toLowerCase().includes(search.toLowerCase());
  });
  const visibleRows = rows.filter((row) => visibleScripts.some((rx) => rx.encounter_id === row.id))
    .filter((row) => {
      if (!search) return true;
      return `${row.patient?.full_name || ""} ${row.patient?.mrn || ""}`.toLowerCase().includes(search.toLowerCase());
    });
  const selectedEncounter = rows.find((r) => r.id === selectedEncounterId) || null;
  const selectedItems = selectedEncounter ? scripts.filter((s) => s.encounter_id === selectedEncounter.id) : [];
  const selectedAllDone = selectedItems.length > 0 && selectedItems.every((i) => i.status === "dispensed" || i.status === "requires_doctor_review");

  async function dispense(item: Rx) {
    if (!hospitalId) return;
    if (busy) return;
    setBusy(item.id);
    try {
      const { data, error } = await supabase.rpc("hms_dispense_prescription", { _rx_id: item.id, _hospital_id: hospitalId });
      if (error) { toast.error(error.message); return; }
      const result = data as { already_dispensed?: boolean; stock_deducted?: boolean; quantity?: number } | null;
      if (result?.already_dispensed) toast.info("This medication was already dispensed");
      else if (result?.stock_deducted) toast.success(`Medication dispensed · ${result.quantity} deducted from the drug store`);
      else toast.success("Medication dispensed (not found in the drug store, so stock was unchanged)");
      await load();
    } catch { toast.error("Could not confirm dispensing. Check the prescription before retrying."); }
    finally { setBusy(null); }
  }
  async function billRx(item: Rx) {
    if (!hospitalId) return;
    const unit = priceOf(item);
    if (unit <= 0) { toast.error(`No price for ${item.medication} in the hospital tariff. Ask the hospital admin to add it.`); return; }
    setBusy(item.id);
    const { error } = await supabase.rpc("hms_bill_prescription", { _rx_id: item.id, _unit_price_kobo: unit });
    setBusy(null);
    if (error) { toast.error(error.message); return; }
    toast.success("Bill sent to the cashier");
    await load();
  }
  async function billAll(encounterId: string) {
    if (!hospitalId) return;
    const pending = scripts.filter((s) => s.encounter_id === encounterId && s.release_status === "awaiting_bill" && !needsVetLocal(s) && !["dispensed", "requires_doctor_review", "rejected_nhis"].includes(s.status));
    if (!pending.length) return;
    const priced: { rx: Rx; kobo: number }[] = [];
    const missing: string[] = [];
    for (const rx of pending) { const k = priceOf(rx); if (k <= 0) missing.push(rx.medication); else priced.push({ rx, kobo: k }); }
    if (missing.length) { toast.error(`Not in the hospital tariff (ask admin to add): ${missing.join(", ")}`); return; }
    setBusy(encounterId);
    let total = 0;
    for (const { rx, kobo } of priced) {
      const { error } = await supabase.rpc("hms_bill_prescription", { _rx_id: rx.id, _unit_price_kobo: kobo });
      if (error) { setBusy(null); toast.error(`${rx.medication}: ${error.message}`); await load(); return; }
      total += kobo * (rx.quantity && rx.quantity > 0 ? rx.quantity : 1);
    }
    setBusy(null);
    toast.success(`${priced.length} drugs billed together · ₦${(total / 100).toLocaleString()} sent to the cashier`);
    await load();
  }
  async function finishVisit(encounterId: string, patientId: string | null | undefined) {
    if (!hospitalId) return;
    const encRx = scripts.filter((s) => s.encounter_id === encounterId);
    const hasInjection = encRx.some((s) => ["iv", "im", "sc", "infusion"].includes(String(s.route ?? "").toLowerCase()));
    let admitted = false;
    if (patientId) {
      const { data } = await supabase.from("hospital_admissions").select("id").eq("hospital_id", hospitalId).eq("hospital_patient_id", patientId).in("status", ["admitted", "observation"]).limit(1);
      admitted = (data?.length ?? 0) > 0;
    }
    const { error } = await supabase.from("hospital_encounters").update({ stage: "completed", status: "completed" } as never).eq("id", encounterId).eq("hospital_id", hospitalId);
    if (error) { toast.error(error.message); return; }
    if (hasInjection) toast.success("Drugs dispensed · IV/infusion doses sent to Injection & IV");
    else if (admitted) toast.success("Drugs dispensed · patient stays on the admission list for further care");
    else toast.success("Drugs dispensed · visit ended");
    await load();
  }
  const go = (to: string) => navigate({ to: to as never });
  const openPatient = (encounterId: string) => setSelectedEncounterId(encounterId);
  const backToList = () => setSelectedEncounterId(null);

  if (selectedEncounter) {
    const pat = selectedEncounter.patient;
    return (
      <HospitalPortalShell ctx={ctx} title="Pharmacy" description="Patient prescription detail." allowed={["pharmacist"]}>
        <StaffSessionBanner />
        <div className="bg-white rounded-2xl border shadow-sm p-4 flex flex-wrap justify-between gap-3 items-center">
          <div className="flex items-center gap-3">
            <button type="button" onClick={backToList} className="flex items-center gap-1 text-sm font-black border-2 border-black rounded-full px-4 py-2.5 bg-white text-black"><ArrowLeft className="w-4 h-4" /> BACK TO PATIENTS</button>
            <div>
              <div className="font-black text-lg" style={{ color: BLUE }}>{pat?.full_name || "Patient"}</div>
              <div className="text-xs text-gray-600 font-medium">MRN: {pat?.mrn || "—"} • {getPayer(selectedItems[0] as Rx, pat).toUpperCase()} {pat?.hmo_name ? `• ${pat.hmo_name}` : ""} {(pat as any)?.nhis_id ? `• NHIS: ${(pat as any).nhis_id}` : ""} • Visit {selectedEncounter.id.slice(0, 8)} • {selectedItems.length} medicine(s)</div>
              {/* ===== DIAGNOSIS ON PATIENT PAGE ===== */}
              <div className="mt-2 bg-blue-50 border-2 border-blue-200 rounded-lg px-3 py-2 text-sm"><span className="font-black">🩺 Diagnosis: </span><span className="font-bold">{(selectedEncounter as any)?.diagnosis || (selectedEncounter as any)?.chief_complaint || "— Not recorded by Doctor"}</span>{(selectedEncounter as any)?.diagnosis_code ? <span className="ml-2 text-xs bg-blue-600 text-white px-2 py-0.5 rounded-full font-black">{(selectedEncounter as any).diagnosis_code}</span> : null}</div>
            </div>
          </div>
          {/* REMOVED: NHIS Vetting → / Billing → buttons — Pharmacy does not do billing */}
        </div>
        <Card className="rounded-2xl border shadow-sm bg-white mt-3">
          <CardHeader className="pb-2"><CardTitle className="text-sm font-black">💊 Prescriptions — {pat?.full_name}</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="hidden md:grid grid-cols-12 gap-2 text-[11px] font-bold text-gray-500 uppercase px-1">
              <div className="col-span-3">Medication</div><div className="col-span-1 text-center">Quantity</div><div className="col-span-2 text-center">Unit Price</div><div className="col-span-2 text-center">Total</div><div className="col-span-2 text-center">Copay / Pay</div><div className="col-span-2 text-center">Status / Action</div>
            </div>
            {selectedItems.map((i) => {
              const unit = priceOf(i);
              const qty = i.quantity ?? 1;
              const total = unit * qty;
              const copay = copayFor(i, pat, total);
              const payer = getPayer(i, pat);
              const paid = isPaidLocal(i);
              const canDisp = canDispenseLocal(i);
              const isPending = isPendingLocal(i);
              return (
                <div key={i.id} className="grid md:grid-cols-12 gap-2 items-stretch">
                  <div className="md:col-span-3 rounded-xl border-2 bg-[#eef2f2] p-3">
                    <div className="font-bold text-sm">{cleanMed(i.medication)} {i.dosage || ""} {i.route && i.route !== "oral" ? <Badge variant="outline" className="ml-1 uppercase text-[10px]">{i.route}</Badge> : null}</div>
                    <div className="text-[11px] text-gray-500 mt-1">{[i.frequency, i.duration, i.instructions].filter(Boolean).join(" • ") || "—"}</div>
                    {i.pharmacy_note ? <div className="text-[11px] text-amber-700 mt-1">Note: {i.pharmacy_note}</div> : null}
                  </div>
                  <div className="md:col-span-1 rounded-xl border bg-white p-3 text-center flex flex-col justify-center"><span className="text-[10px] text-gray-400 font-bold uppercase">Quantity</span><span className="font-black text-lg">{qty}</span><span className="text-[10px] text-gray-500">units</span></div>
                  <div className="md:col-span-2 rounded-xl border bg-white p-3 text-center flex flex-col justify-center"><span className="text-[10px] text-gray-400 font-bold uppercase">Unit Price</span><span className="font-black">{naira(unit)}</span><span className="text-[10px] text-gray-500">{unit <= 0 ? "Not in tariff - check spelling" : "From tariff / drug store"}</span></div>
                  <div className="md:col-span-2 rounded-xl border bg-white p-3 text-center flex flex-col justify-center"><span className="text-[10px] text-gray-400 font-bold uppercase">Total Amount</span><span className="font-black" style={{ color: BLUE }}>{naira(total)}</span><span className="text-[10px] text-gray-500">Qty × Unit</span></div>
                  <div className="md:col-span-2 rounded-xl border bg-white p-3 text-center flex flex-col justify-center"><span className="text-[10px] text-gray-400 font-bold uppercase">{payer === "nhis" ? "Copay 10% Due" : payer === "hmo" ? "HMO - Pays ₦0" : "Amount to Pay"}</span><span className="font-black">{naira(copay)}</span><span className="text-[10px] text-gray-500">{payer.toUpperCase()} • {paid ? "Paid ✓" : `Paid ${naira(i.amount_paid_kobo || 0)}`}</span></div>
                  <div className="md:col-span-2 rounded-xl border bg-white p-3 flex flex-col gap-2 justify-center items-center text-center">
                    {needsVetLocal(i) ? (<><Badge variant="outline">Needs Check</Badge><button type="button" disabled={busy===i.id} onClick={() => checkStore(i)} className="w-full bg-[#0056D2] text-white px-3 py-3 rounded-lg text-sm font-black cursor-pointer disabled:opacity-50 shadow">{busy===i.id ? "OPENING..." : "✓ CHECK STORE →"}</button></>) : ["requires_doctor_review", "rejected_nhis"].includes(i.status) ? <Badge variant="destructive">{i.pharmacy_note || i.status.replaceAll("_", " ")}</Badge> : i.status === "dispensed" ? <Badge variant="secondary">✓ Dispensed</Badge> : i.release_status === "awaiting_vetting" && !isVettedLocal(i) ? (<><Badge className="bg-amber-100 text-amber-800">⏳ Awaiting Check</Badge><button type="button" disabled={busy===i.id} onClick={() => checkStore(i)} className="w-full bg-[#0056D2] text-white px-3 py-3 rounded-lg text-sm font-black cursor-pointer disabled:opacity-50 shadow">✓ CHECK STORE →</button></>) : i.release_status === "vetted" ? (<><Badge variant="outline">✓ NHIS Approved</Badge>{paid ? <Button type="button" size="sm" className="w-full rounded-full font-black bg-emerald-600 text-white py-3 cursor-pointer" disabled={busy === i.id} onClick={() => dispense(i)}>DISPENSE</Button> : <span className="text-[11px] text-gray-500">Waiting for HMO approval</span>}</>) : i.release_status === "awaiting_payment" ? (<><Badge variant="outline">At Cashier • {naira(i.amount_due_kobo)}</Badge>{paid || canDisp ? <Button type="button" size="sm" className="w-full rounded-full font-black cursor-pointer bg-blue-600 text-white py-3" disabled={busy === i.id} onClick={() => dispense(i)}>{busy===i.id ? "DISPENSING..." : "DISPENSE"}</Button> : <button type="button" onClick={() => void load()} className="w-full bg-white border-2 border-black text-black rounded-full py-2.5 text-xs font-black cursor-pointer">↻ RECHECK PAYMENT</button>}</>) : i.release_status === "awaiting_bill" ? (<><Badge variant="outline">Awaiting Bill</Badge><Button type="button" size="sm" className="w-full rounded-full font-black cursor-pointer bg-[#00A69C] text-white py-3" disabled={busy === i.id} onClick={() => billRx(i)}>PREPARE BILL</Button></>) : (<><Badge className="bg-blue-600 text-white">{i.release_status === "partial" ? "PARTIALLY PAID" : i.release_status === "released" ? "CLEARED — Ready to Dispense" : "PAID"}</Badge><Button type="button" size="sm" className="w-full rounded-full font-black cursor-pointer bg-emerald-600 text-white py-3" disabled={busy === i.id || !canDisp} onClick={() => dispense(i)}>{busy===i.id ? "DISPENSING..." : "DISPENSE"}</Button></>)}
                    {isPending && !paid && <span className="text-[10px] text-amber-700 font-bold">⏳ Pending — waiting for Cashier</span>}
                  </div>
                </div>
              );
            })}
            <div className="flex flex-wrap justify-between gap-2 items-center rounded-xl bg-[#eef2f2] p-3 text-sm">
              <span><b>{selectedItems.length}</b> drug(s) • Total: <b>{naira(selectedItems.reduce((t, i) => t + priceOf(i) * (i.quantity ?? 1), 0))}</b></span>
              <div className="flex gap-2">
                {selectedItems.some((i) => i.release_status === "awaiting_bill" && !needsVetLocal(i)) && <Button type="button" size="sm" className="rounded-full font-black text-white cursor-pointer bg-[#00A69C] px-5 py-3" disabled={busy === selectedEncounter.id} onClick={() => billAll(selectedEncounter.id)}>BILL ALL DRUGS</Button>}
                <Button type="button" size="sm" className="rounded-full font-black cursor-pointer px-5 py-3 bg-[#0056D2] text-white" disabled={busy !== null || !selectedAllDone} onClick={() => finishVisit(selectedEncounter.id, selectedEncounter.hospital_patient_id)}>FINISH VISIT</Button>
              </div>
            </div>
          </CardContent>
        </Card>
        {vetModalJSX}
      </HospitalPortalShell>
    );
  }

  return (
    <HospitalPortalShell ctx={ctx} title="Pharmacy" description="Check availability and dispense. Pharmacy does NOT handle cashier / billing." allowed={["pharmacist"]}>
      <StaffSessionBanner />
      <div className="bg-white rounded-2xl border shadow-sm p-4 flex flex-wrap justify-between gap-3 items-center">
        <div>
          <div className="font-black text-lg" style={{ color: BLUE }}>{hospitalName} <span className="font-normal text-gray-500 text-sm">| HOSPITAL PHARMACY COMMAND CENTER</span></div>
          <div className="text-xs text-gray-600 font-medium">Doctor → Pharmacy (Store + Cost) → NHIS Drugs: Cashier 10% | HMO: NHIS Desk | Private: Cashier 100% → Dispense. NHIS Drugs NEVER go to NHIS Desk.</div>
        </div>
        <div className="flex flex-wrap gap-2">
          {/* REMOVED: NHIS Vetting → / Billing → / NHIS Desk — Pharmacy page has no billing buttons */}
          <button type="button" onClick={() => void load()} className="text-sm font-black px-5 py-3 rounded-full border-2 border-black bg-white text-black cursor-pointer">↻ REFRESH</button>
        </div>
      </div>
      <div className="text-xs text-gray-500 mt-2 flex gap-2 items-center">📅 {new Date().toLocaleDateString("en-NG", { weekday: "long", day: "numeric", month: "long", year: "numeric" })} • {new Date().toLocaleTimeString("en-NG", { hour: "2-digit", minute: "2-digit" })} WAT • {loading ? "Loading real data..." : `${scripts.length} prescriptions in system`} {loadError ? `• ${loadError}` : ""}</div>
      <Tabs value={tab} onValueChange={(v) => { setTab(v); setSelectedEncounterId(null); }}>
        <TabsList className="mt-3 bg-white border rounded-full p-1 flex flex-wrap h-auto">
          <TabsTrigger value="dashboard" className="rounded-full text-xs font-bold data-[state=active]:bg-[#0056D2] data-[state=active]:text-white cursor-pointer">📊 Dashboard</TabsTrigger>
          <TabsTrigger value="new" className="rounded-full text-xs font-bold data-[state=active]:bg-[#0056D2] data-[state=active]:text-white cursor-pointer">🆕 New — Need Vetting ({needsVetting.length})</TabsTrigger>
          <TabsTrigger value="pending" className="rounded-full text-xs font-bold data-[state=active]:bg-[#0056D2] data-[state=active]:text-white cursor-pointer">⏳ Pending Dispensing ({pendingDispense.length})</TabsTrigger>
          <TabsTrigger value="paid" className="rounded-full text-xs font-bold data-[state=active]:bg-[#0056D2] data-[state=active]:text-white cursor-pointer">✅ Paid / Dispensed ({paidDispensed.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="dashboard" className="mt-3 space-y-3">
          <div className="grid lg:grid-cols-3 gap-3">
            <Card className="rounded-2xl border shadow-sm bg-white">
              <CardHeader className="pb-2"><CardTitle className="text-sm font-black">💊 Pharmacy Operations Overview</CardTitle></CardHeader>
              <CardContent className="grid grid-cols-2 gap-3">
                {[
                  { l: "Total Orders Today", v: String(todayRx.length), c: BLUE },
                  { l: "Prescriptions Pending", v: String(needsVetting.length), c: "#D97706" },
                  { l: "STAT Orders (IV/IM)", v: String(statOrders), c: "#DC2626" },
                  { l: "Dispensed Today", v: String(dispensedToday), c: TEAL },
                  { l: "Pending Dispensing", v: String(pendingDispense.length), c: "#7C3AED" },
                  { l: "Paid / Dispensed Total", v: String(paidDispensed.length), c: "#059669" },
                ].map((x) => (
                  <div key={x.l} className="rounded-xl bg-[#eef2f2] p-3"><div className="text-[11px] text-gray-500">{x.l}</div><div className="font-black text-xl" style={{ color: x.c }}>{x.v}</div></div>
                ))}
                <div className="col-span-2 flex gap-2">
                  <Button type="button" size="sm" className="flex-1 text-white font-black rounded-full cursor-pointer bg-[#0056D2] py-3" onClick={() => setTab("new")}>CHECK STORE & VET →</Button>
                  <Button type="button" size="sm" className="flex-1 font-black rounded-full cursor-pointer bg-white border-2 border-black text-black py-3" onClick={() => setTab("pending")}>DISPENSE QUEUE →</Button>
                </div>
              </CardContent>
            </Card>
            <Card className="rounded-2xl border shadow-sm bg-white">
              <CardHeader className="pb-2"><CardTitle className="text-sm font-black">🔍 Dispensing / Vetting Queue <span className="text-xs font-normal text-gray-500">— Tap name to open</span></CardTitle></CardHeader>
              <CardContent className="space-y-2 max-h-[300px] overflow-y-auto">
                {needsVetting.slice(0, 7).length === 0 && <p className="text-xs text-gray-500 bg-emerald-50 border border-emerald-100 rounded-xl p-3">✓ Nothing waiting for vetting. All checked.</p>}
                {needsVetting.slice(0, 7).map((rx) => {
                  const enc = rows.find((e) => e.id === rx.encounter_id);
                  return (
                    <button type="button" key={rx.id} onClick={() => { setTab("new"); openPatient(rx.encounter_id); }} className="w-full text-left flex justify-between gap-2 border-2 rounded-xl p-3 text-xs bg-amber-50 hover:bg-amber-100 cursor-pointer">
                      <div><b>{enc?.patient?.full_name || "Patient"}</b><br /><span className="text-gray-500">{enc?.patient?.mrn || ""} • Tap to open →</span><br /><span className="font-bold text-blue-700">🩺 {(enc as any)?.diagnosis || (enc as any)?.chief_complaint || "No diagnosis"}</span></div>
                      <ChevronRight className="w-4 h-4 shrink-0 mt-1" />
                    </button>
                  );
                })}
                <button type="button" onClick={() => setTab("new")} className="w-full text-sm font-black text-white bg-[#0056D2] rounded-full py-3 cursor-pointer">VIEW ALL {needsVetting.length} →</button>
              </CardContent>
            </Card>
            <Card className="rounded-2xl border shadow-sm bg-white">
              <CardHeader className="pb-2"><CardTitle className="text-sm font-black">📦 Inventory Status <span className="text-xs font-normal text-gray-500">— Real drug store</span></CardTitle></CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between text-xs"><span>Total drug lines</span><b>{drugs.length}</b></div>
                <div className="flex justify-between text-xs"><span>Stock value</span><b>{naira(stockValue)}</b></div>
                <div className="flex justify-between text-xs text-red-600"><span>⚠️ Low stock (≤10)</span><b>{lowStock.length} items</b></div>
                <div className="flex justify-between text-xs text-red-600"><span>⛔ Out of stock</span><b>{outOfStock.length} items</b></div>
                <div className="flex justify-between text-xs text-amber-600"><span>📅 Expiring in 60 days</span><b>{expiring.length} items</b></div>
                <div className="max-h-[130px] overflow-y-auto space-y-1 mt-1">
                  {[...lowStock, ...outOfStock].slice(0, 6).map((d) => (
                    <div key={d.id} className="flex justify-between text-xs border rounded-lg px-2 py-1.5 bg-red-50"><span>{d.name}</span><b>{stockOf(d) <= 0 ? "OUT" : `${stockOf(d)} left`}</b></div>
                  ))}
                  {lowStock.length === 0 && outOfStock.length === 0 && <p className="text-xs text-emerald-600 bg-emerald-50 rounded-lg p-2">✓ No low stock alerts. Store is healthy.</p>}
                </div>
              </CardContent>
            </Card>
          </div>
          <div className="grid lg:grid-cols-3 gap-3">
            <Card className="rounded-2xl border shadow-sm bg-white">
              <CardHeader className="pb-2"><CardTitle className="text-sm font-black flex gap-1 items-center"><TrendingUp className="w-4 h-4" style={{ color: BLUE }} /> Medication Dispensing Trend (Daily — Last 7 Days)</CardTitle></CardHeader>
              <CardContent>
                <div className="flex items-end gap-2 h-[120px]">
                  {trend.map((t) => (
                    <div key={t.label} className="flex-1 flex flex-col items-center gap-1">
                      <span className="text-[10px] font-bold">{t.count}/{t.total}</span>
                      <div className="w-full rounded-t-lg" style={{ height: `${Math.max(8, (t.total / maxTrend) * 90)}px`, background: t.count === t.total && t.total > 0 ? TEAL : BLUE, opacity: t.total === 0 ? 0.25 : 1 }} />
                      <span className="text-[10px] text-gray-500">{t.label}</span>
                    </div>
                  ))}
                </div>
                <p className="text-[11px] text-gray-500 mt-2">Blue bar = total prescriptions that day. Teal = all dispensed. Numbers = dispensed / total.</p>
              </CardContent>
            </Card>
            <Card className="rounded-2xl border shadow-sm bg-white">
              <CardHeader className="pb-2"><CardTitle className="text-sm font-black flex gap-1 items-center"><Wallet className="w-4 h-4" style={{ color: TEAL }} /> Billed by Service Type</CardTitle></CardHeader>
              <CardContent className="space-y-2">
                {Object.entries(revenueByPayer).length === 0 && <p className="text-xs text-gray-500">No billed prescriptions yet.</p>}
                {Object.entries(revenueByPayer).map(([k, v]) => {
                  const pct = totalBilled > 0 ? Math.round((v / totalBilled) * 100) : 0;
                  return (
                    <div key={k}>
                      <div className="flex justify-between text-xs"><span>{k}</span><b>{naira(v)} • {pct}%</b></div>
                      <div className="h-2.5 bg-[#eef2f2] rounded-full overflow-hidden mt-1"><div className="h-full rounded-full" style={{ width: `${pct}%`, background: k.includes("NHIS") ? BLUE : k === "HMO" ? "#059669" : TEAL }} /></div>
                    </div>
                  );
                })}
                <div className="flex justify-between text-xs font-bold border-t pt-2"><span>Total Billed</span><span>{naira(totalBilled)}</span></div>
              </CardContent>
            </Card>
            <Card className="rounded-2xl border shadow-sm bg-white">
              <CardHeader className="pb-2"><CardTitle className="text-sm font-black flex gap-1 items-center"><AlertTriangle className="w-4 h-4 text-amber-600" /> Critical Alerts & Vetting Queue</CardTitle></CardHeader>
              <CardContent className="space-y-2 text-xs">
                <div className="flex justify-between border rounded-xl p-2 bg-amber-50"><span>⏳ Pending NHIS / HMO Vetting</span><b>{scripts.filter((s) => String(s.nhis_vetting_status || "").toLowerCase() === "pending" || needsVetLocal(s)).length} claims</b></div>
                <div className="flex justify-between border rounded-xl p-2 bg-red-50"><span>⛔ Out of stock</span><b>{outOfStock.length} items</b></div>
                <div className="flex justify-between border rounded-xl p-2 bg-amber-50"><span>📅 Expiring Soon</span><b>{expiring.length} items</b></div>
                <div className="flex justify-between border rounded-xl p-2 bg-blue-50"><span>💊 High-alert: IV / IM doses in queue</span><b>{statOrders}</b></div>
                {/* REMOVED: Open NHIS Vetting → button */}
              </CardContent>
            </Card>
          </div>
          <div className="bg-white rounded-2xl border shadow-sm p-3 flex flex-wrap gap-2 items-center justify-between text-xs">
            <span className="font-bold">Workflow:</span>
            <span className="bg-[#eef2f2] rounded-full px-2 py-1">1. Doctor prescribes</span><ArrowRight className="w-3 h-3" />
            <span className="bg-blue-100 text-blue-800 rounded-full px-2 py-1 font-bold">2. Pharmacy checks store + cost</span><ArrowRight className="w-3 h-3" />
            <span className="bg-amber-100 rounded-full px-2 py-1 font-bold">3. NHIS Drugs: Cashier 10% | HMO: NHIS Desk</span><ArrowRight className="w-3 h-3" />
            <span className="bg-teal-100 rounded-full px-2 py-1 font-bold">4. Billing collects</span><ArrowRight className="w-3 h-3" />
            <span className="bg-emerald-100 rounded-full px-2 py-1 font-bold">5. Pharmacy dispenses</span>
            <span className="ml-auto text-gray-500">Patients waiting: <b className="text-black">{new Set(needsVetting.map((r) => r.encounter_id)).size}</b> • Outstanding partial: <b className="text-black">{naira(scripts.filter((s) => s.release_status === "partial").reduce((t, s) => t + (s.amount_due_kobo - s.amount_paid_kobo), 0))}</b></span>
          </div>
        </TabsContent>
        <TabsContent value={tab === "dashboard" ? "worklist" : tab} className="mt-3">
          <div className="bg-white rounded-2xl border shadow-sm p-3 flex flex-wrap gap-2 items-center">
            <div className="relative flex-1 min-w-[220px]"><Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" /><Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search patient name / MRN..." className="pl-9 rounded-full" /></div>
            <span className="text-xs text-gray-500">Tap a patient name to open their page →</span>
          </div>
          {visibleRows.length === 0 ? <Card className="mt-3"><CardContent className="p-6 text-sm text-muted-foreground">No patients waiting in this list. {tab === "pending" ? "Pending means vetted but not yet paid at Cashier — vet a patient first and they will appear here." : ""}</CardContent></Card> : null}
          <div className="grid md:grid-cols-2 gap-3 mt-3">
            {visibleRows.map((e) => {
              const items = visibleScripts.filter((s) => s.encounter_id === e.id);
              const allItems = scripts.filter((s) => s.encounter_id === e.id);
              const total = allItems.reduce((t, rx) => t + priceOf(rx) * (rx.quantity ?? 1), 0);
              const doneCount = allItems.filter((i) => i.status === "dispensed").length;
              const pendingCount = allItems.filter(isPendingLocal).length;
              return (
                <button type="button" key={e.id} onClick={() => openPatient(e.id)} className="text-left bg-white rounded-2xl border-2 shadow-sm p-4 hover:border-[#0056D2] hover:shadow-md transition flex justify-between gap-3 items-center cursor-pointer">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 shrink-0 rounded-full flex items-center justify-center text-white font-black text-lg" style={{ background: tab === "new" ? BLUE : tab === "pending" ? "#D97706" : TEAL }}>{(e.patient?.full_name || "P").slice(0, 1).toUpperCase()}</div>
                    <div className="min-w-0">
                      <div className="font-black text-base truncate">{e.patient?.full_name || "Patient"}</div>
                      <div className="text-xs text-gray-500">MRN: {e.patient?.mrn || "—"} • {getPayer(items[0] as Rx, e.patient).toUpperCase()} {e.patient?.hmo_name ? `• ${e.patient.hmo_name}` : ""}</div>
                      <div className="text-xs text-blue-700 font-bold mt-0.5">🩺 {(e as any)?.diagnosis || (e as any)?.chief_complaint || "No diagnosis"}</div>
                      <div className="text-xs text-gray-500 mt-0.5">{allItems.length} medicine(s) • {doneCount}/{allItems.length} dispensed • {pendingCount > 0 ? `${pendingCount} pending • ` : ""}{naira(total)}</div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <Badge variant={tab === "paid" ? "secondary" : "outline"}>{tab === "new" ? "Needs Check" : tab === "pending" ? "Pending" : tab === "paid" ? "Paid / Dispensed" : "Open"}</Badge>
                    <span className="text-xs font-black text-white bg-[#0056D2] px-3 py-1.5 rounded-full flex items-center gap-0.5">OPEN <ChevronRight className="w-3 h-3" /></span>
                  </div>
                </button>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>
      {(() => {
        const owing = scripts.filter((s) => s.release_status === "partial" && s.status !== "dispensed" || (s.release_status === "partial" && s.amount_paid_kobo < s.amount_due_kobo));
        if (!owing.length) return null;
        const bal = owing.reduce((t, s) => t + (s.amount_due_kobo - s.amount_paid_kobo), 0);
        return (<div role="alert" className="fixed bottom-4 right-4 z-30 max-w-xs rounded-2xl border-2 border-amber-400 bg-amber-50 p-3 text-sm text-amber-900 shadow-lg"><p className="font-bold">Outstanding balance {naira(bal)}</p><ul className="mt-1 text-xs">{owing.map((s) => <li key={s.id}>{s.medication}: {naira(s.amount_due_kobo - s.amount_paid_kobo)} owed</li>)}</ul></div>);
      })()}
      {vetModalJSX}
    </HospitalPortalShell>
  );
}
