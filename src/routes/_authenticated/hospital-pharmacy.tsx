import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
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

const BLUE = "#0056D2";
const TEAL = "#00A69C";
const naira = (k: number) => `₦${(k / 100).toLocaleString()}`;

function getPayer(rx: Rx, pat: any) {
  const nhisId = String(pat?.nhis_id || pat?.hmo_enrollee_id || "").trim();
  if (nhisId && nhisId !== "-" && nhisId.length >= 3) return "nhis";
  const hmo = String(pat?.hmo_name || pat?.hmo_provider || "").toLowerCase();
  if (hmo.includes("nhis") || hmo.includes("nhia") || hmo.includes("police")) return "nhis";
  const p = String(rx.payer_type || pat?.payer_type || "").toLowerCase();
  if (p === "nhis" || p === "nhia" || p.includes("nhis")) return "nhis";
  if (p === "hmo") return "hmo";
  if (hmo && hmo !== "private" && hmo !== "-") return "hmo";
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
// Clean drug name: "Aceclofenac + ... Tablet 100mg+... Tablet 100mg+... Tablet" -> "Aceclofenac + Paracetamol + Serratiopeptidase"
function cleanMed(s: string) {
  let t = String(s || "").trim();
  // If "Tablet" appears twice, keep only up to first strength block + drug names
  const parts = t.split(/Tablet/i);
  if (parts.length > 2) {
    // Keep drug names (before first Tablet) + first strength, drop duplicated tail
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
  const [tab, setTab] = useState("dashboard");
  const [selectedEncounterId, setSelectedEncounterId] = useState<string | null>(null);
  const [vetModal, setVetModal] = useState<{ rx: Rx; items: Rx[]; priced: { it: Rx; unit: number; qty: number }[]; payer: string; fullKobo: number; patientPays: number; pat: any } | null>(null);
  const [vetBusy, setVetBusy] = useState(false);

  useEffect(() => {
    if (!hospitalId) return;
    void (async () => {
      const m = new Map<string, number>();
      const { data: dr } = await supabase.from("hospital_drugs").select("name, unit_price_kobo").eq("hospital_id", hospitalId).eq("is_active", true);
      for (const d of dr ?? []) if ((d as any).unit_price_kobo != null) m.set(`drug:${String((d as any).name || "").trim().toLowerCase()}`, (d as any).unit_price_kobo);
      const { data: hp } = await supabase.from("hospital_price_list").select("name, price_kobo, category").eq("hospital_id", hospitalId);
      for (const p of (hp ?? []) as any[]) m.set(`service:${String(p.name || "").trim().toLowerCase()}`, Number(p.price_kobo) || 0);
      const { data: sp } = await supabase.from("hospital_service_prices").select("name, amount_kobo").eq("hospital_id", hospitalId).eq("is_active", true);
      for (const p of (sp ?? []) as any[]) m.set(`service:${String(p.name || "").trim().toLowerCase()}`, p.amount_kobo);
      const { data: hnp } = await supabase.from("hospital_nhis_price_list").select("service_name, nhis_price, private_price, category").eq("hospital_id", hospitalId);
      for (const n of (hnp ?? []) as any[]) {
        const price = Number(n.nhis_price ?? n.private_price ?? 0) * 100;
        m.set(`service:${String(n.service_name || "").trim().toLowerCase()}`, Math.round(price));
      }
      const { data: nhis } = await supabase.from("nhis_tariffs").select("drug, price").eq("hospital_id", hospitalId);
      for (const n of (nhis ?? []) as any[]) m.set(`drug:${String(n.drug || "").trim().toLowerCase()}`, Math.round(Number(n.price || 0) * 100));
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
      .select("id, encounter_id, medication, dosage, frequency, duration, quantity, instructions, status, unit_price_kobo, release_status, amount_due_kobo, amount_paid_kobo, payer_type, copay_percent, preauth_code, batch_number, pharmacy_vetted_at, pharmacy_note, route, created_at, nhis_vetting_status")
      .eq("hospital_id", hospitalId)
      .order("created_at", { ascending: false });
    if (error) { setLoading(false); setLoadError("Could not load prescriptions."); toast.error("Could not load prescriptions. Please retry."); return; }
    const prescriptions = (data ?? []) as Rx[];
    const { data: drugRows } = await supabase.from("hospital_drugs").select("*").eq("hospital_id", hospitalId).order("name", { ascending: true }).limit(300);
    setDrugs((drugRows ?? []) as Drug[]);
    const ids = [...new Set(prescriptions.map((p) => p.encounter_id))];
    if (!ids.length) { setRows([]); setScripts([]); setLoading(false); setLoadError(null); return; }
    const { data: enc, error: encounterError } = await supabase.from("hospital_encounters")
      .select("id, stage, hospital_patient_id, patient:hospital_patients(mrn, full_name, nhis_id, hmo_name, hmo_provider, payer_type, hmo_enrollee_id)").eq("hospital_id", hospitalId)
      .in("id", ids).order("created_at", { ascending: false });
    if (encounterError) { setLoading(false); setLoadError("Could not load prescription visits."); toast.error("Could not load prescription visits. Please retry."); return; }
    setRows((enc ?? []) as unknown as Encounter[]);
    setScripts(prescriptions);
    setLoading(false); setLoadError(null);
  }, [hospitalId]);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    if (!hospitalId) return;
    const channel = supabase.channel(`pharmacy-display-${hospitalId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "hospital_prescriptions", filter: `hospital_id=eq.${hospitalId}` }, () => void load())
      .on("postgres_changes", { event: "*", schema: "public", table: "hospital_drugs", filter: `hospital_id=eq.${hospitalId}` }, () => void load())
      .subscribe();
    const timer = setInterval(() => void load(), 30000);
    return () => { clearInterval(timer); void supabase.removeChannel(channel); };
  }, [hospitalId, load]);

  // PROFESSIONAL MODAL - no window.confirm()
  const checkStore = async (rx: Rx) => {
    if (!hospitalId || busy) return;
    const encounter = rows.find((row) => row.id === rx.encounter_id);
    if (!encounter) return;
    const batch = rx.batch_number || `RX-${rx.encounter_id}`;
    const items = scripts.filter((item) => item.encounter_id === rx.encounter_id && (item.batch_number || `RX-${item.encounter_id}`) === batch && needsPharmacyVetting(item));
    const toVet = items.length ? items : [rx];
    const pat = encounter.patient;
    const payer = getPayer(toVet[0], pat);
    const priced = toVet.map((it) => ({ it, unit: priceOf(it), qty: it.quantity ?? 1 }));
    const missingPrice = priced.filter((x) => x.unit <= 0);
    if (missingPrice.length) { toast.error(`No price for: ${missingPrice.map(x=>cleanMed(x.it.medication)).join(", ")} - Check spelling in drug store / tariff.`); return; }
    const fullKobo = priced.reduce((s, x) => s + x.unit * x.qty, 0);
    const patientPays = payer === "nhis" ? Math.round(fullKobo * 0.10) : payer === "hmo" ? 0 : fullKobo;
    setVetModal({ rx, items: toVet, priced, payer, fullKobo, patientPays, pat });
  };

  const confirmVet = async () => {
    if (!vetModal || !hospitalId) return;
    const { rx, priced, payer, fullKobo, patientPays } = vetModal;
    setVetBusy(true);
    try {
      const batch = rx.batch_number || `RX-${rx.encounter_id}`;
      // Use authorized RPC - direct UPDATE is blocked by DB trigger "Use the pharmacy vetting desk"
      const values = priced.map(({ it, unit, qty }) => ({ id: it.id, quantity: qty, unit_price_kobo: unit, stock_status: "available", substitute: "" }));
      const { error: rpcErr } = await supabase.rpc("hms_vet_pharmacy_batch", {
        _hospital_id: hospitalId, _encounter_id: rx.encounter_id,
        _batch_number: batch, _items: values, _notes: payer === "nhis" ? `Pharmacy checked - NHIS 10% co-pay ₦${(patientPays/100).toLocaleString()} at Cashier` : payer === "hmo" ? `Pharmacy checked - Send to NHIS Desk for HMO approval, ₦0` : `Pharmacy checked - Private 100% ₦${(patientPays/100).toLocaleString()} at Cashier`,
      });
      if (rpcErr) throw new Error(rpcErr.message);
      if (payer !== "hmo") {
        const { data: existing } = await supabase.from("hospital_invoices").select("id").eq("hospital_id", hospitalId).eq("encounter_id", rx.encounter_id).neq("status", "paid").limit(1);
        if (!existing || existing.length === 0) {
          const { data: inv, error: invErr } = await supabase.from("hospital_invoices").insert({ hospital_id: hospitalId, encounter_id: rx.encounter_id, total_kobo: patientPays, amount_paid_kobo: 0, status: "unpaid" }).select("id").single();
          if (invErr) throw new Error(`Vetted BUT invoice NOT created: ${invErr.message}`);
          const lines = priced.map(({ it, unit, qty }) => ({ invoice_id: inv.id, service_name: cleanMed(it.medication), name: cleanMed(it.medication), unit_price_kobo: unit, amount_kobo: unit * qty, quantity: qty }));
          await (supabase as any).from("hospital_invoice_items").insert(lines);
          toast.success(`✓ CHECK STORE done. Invoice #${inv.id.slice(0,8)} created for Cashier — Patient pays ${payer==="nhis" ? "10% ₦"+(patientPays/100).toLocaleString() : "₦"+(patientPays/100).toLocaleString()}.`);
        } else {
          toast.success(`✓ CHECK STORE done. Invoice already exists for Cashier.`);
        }
      } else {
        toast.success(`✓ CHECK STORE done. Sent to NHIS Desk for HMO approval — Patient pays ₦0.`);
      }
      setVetModal(null);
      await load();
    } catch (e: any) {
      toast.error(e.message);
    } finally { setVetBusy(false); }
  };

  const vetModalJSX = vetModal ? (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => !vetBusy && setVetModal(null)}>
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="bg-[#0056D2] text-white px-5 py-4">
          <div className="font-black text-base">Pharmacy Check — Confirm & Send to Cashier</div>
          <div className="text-xs opacity-90 mt-0.5">{vetModal.pat?.full_name} • {vetModal.payer.toUpperCase()} {(vetModal.pat as any)?.nhis_id ? `• NHIS ID: ${(vetModal.pat as any).nhis_id}` : ""} {vetModal.pat?.hmo_name ? `• ${vetModal.pat.hmo_name}` : ""}</div>
        </div>
        <div className="p-5">
          <div className="border rounded-xl overflow-hidden">
            <table className="w-full text-[13px]">
              <thead className="bg-gray-50"><tr><th className="text-left p-2.5">Medication</th><th className="text-center p-2.5">Qty</th><th className="text-right p-2.5">Unit Price</th><th className="text-right p-2.5">Total</th></tr></thead>
              <tbody>
                {vetModal.priced.map(({ it, unit, qty }) => (
                  <tr key={it.id} className="border-t">
                    <td className="p-2.5"><div className="font-bold">{cleanMed(it.medication)}</div><div className="text-[11px] text-gray-500">{[it.dosage, it.frequency, it.duration].filter(Boolean).join(" • ")}</div></td>
                    <td className="p-2.5 text-center font-bold">{qty}</td>
                    <td className="p-2.5 text-right">{naira(unit)}</td>
                    <td className="p-2.5 text-right font-bold">{naira(unit * qty)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="grid grid-cols-3 gap-2 mt-3 text-center">
            <div className="bg-gray-50 rounded-xl p-3"><div className="text-[11px] text-gray-500">Full Total</div><div className="font-black">{naira(vetModal.fullKobo)}</div></div>
            <div className="bg-emerald-50 rounded-xl p-3"><div className="text-[11px] text-gray-500">{vetModal.payer === "nhis" ? "NHIS Covers 90%" : vetModal.payer === "hmo" ? "HMO Covers 100%" : "Patient Pays"}</div><div className="font-black text-emerald-700">{naira(vetModal.payer === "nhis" ? vetModal.fullKobo - vetModal.patientPays : vetModal.fullKobo)}</div></div>
            <div className="bg-blue-50 rounded-xl p-3 border border-blue-200"><div className="text-[11px] text-gray-500">{vetModal.payer === "nhis" ? "Patient Pays 10% at Cashier" : vetModal.payer === "hmo" ? "Patient Pays" : "Patient Pays 100% at Cashier"}</div><div className="font-black text-[#0056D2] text-base">{naira(vetModal.patientPays)}</div></div>
          </div>
          {vetModal.payer === "nhis" && <p className="text-[11px] text-gray-500 mt-2 text-center">NHIS covers 90%. Patient pays only 10% co-pay at Cashier. After payment, Pharmacy will dispense.</p>}
          {vetModal.payer === "hmo" && <p className="text-[11px] text-gray-500 mt-2 text-center">HMO covers 100%. No payment. Will go to NHIS Desk for approval.</p>}
          <div className="flex gap-2 mt-4">
            <button disabled={vetBusy} onClick={() => setVetModal(null)} className="flex-1 border rounded-full py-2.5 text-sm font-bold">Cancel</button>
            <button disabled={vetBusy} onClick={confirmVet} className="flex-1 bg-[#0056D2] text-white rounded-full py-2.5 text-sm font-bold">{vetBusy ? "Sending..." : vetModal.payer === "hmo" ? "✓ Confirm & Send to NHIS Desk →" : `✓ Confirm & Send to Cashier — ${naira(vetModal.patientPays)} →`}</button>
          </div>
        </div>
      </div>
    </div>
  ) : null;

  const todayStr = new Date().toISOString().slice(0, 10);
  const todayRx = useMemo(() => scripts.filter((s) => String(s.created_at || "").slice(0, 10) === todayStr), [scripts, todayStr]);
  const needsVetting = useMemo(() => scripts.filter(needsPharmacyVetting), [scripts]);
  const pendingDispense = useMemo(() => scripts.filter((rx) => !needsPharmacyVetting(rx) && !isPaidPrescription(rx)), [scripts]);
  const paidDispensed = useMemo(() => scripts.filter(isPaidPrescription), [scripts]);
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
    for (const s of scripts) { const k = ["nhis", "hmo", "nhia"].includes(String(s.payer_type || "").toLowerCase()) ? "NHIS / HMO" : "Private"; billed[k] = (billed[k] || 0) + Number(s.amount_due_kobo || 0); }
    return billed;
  }, [scripts]);
  const totalBilled = Object.values(revenueByPayer).reduce((a, b) => a + b, 0);
  const tabScripts = scripts.filter((rx) => tab === "new" ? needsPharmacyVetting(rx) : tab === "paid" ? isPaidPrescription(rx) : tab === "pending" ? (!needsPharmacyVetting(rx) && !isPaidPrescription(rx)) : true);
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
  const selectedAllDone = selectedItems.length > 0 && selectedItems.every((i) => i.status === "dispensed");

  async function dispense(item: Rx) {
    if (!hospitalId || busy) return;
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
    const pending = scripts.filter((s) => s.encounter_id === encounterId && s.release_status === "awaiting_bill" && !needsPharmacyVetting(s) && !["dispensed", "requires_doctor_review", "rejected_nhis"].includes(s.status));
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
            <button onClick={backToList} className="flex items-center gap-1 text-xs font-bold border rounded-full px-3 py-2 bg-white"><ArrowLeft className="w-3 h-3" /> Back to Patients</button>
            <div>
              <div className="font-black text-lg" style={{ color: BLUE }}>{pat?.full_name || "Patient"}</div>
              <div className="text-xs text-gray-500">MRN: {pat?.mrn || "—"} • {getPayer(selectedItems[0] as Rx, pat).toUpperCase()} {pat?.hmo_name ? `• ${pat.hmo_name}` : ""} {(pat as any)?.nhis_id ? `• NHIS: ${(pat as any).nhis_id}` : ""} • Visit {selectedEncounter.id.slice(0, 8)} • {selectedItems.length} medicine(s)</div>
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={() => go("/hospital-nhis-vetting")} className="text-xs font-bold px-3 py-2 rounded-full text-white" style={{ background: BLUE }}>NHIS Vetting →</button>
            <button onClick={() => go("/hospital-billing")} className="text-xs font-bold px-3 py-2 rounded-full text-white" style={{ background: TEAL }}>Billing →</button>
          </div>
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
              return (
                <div key={i.id} className="grid md:grid-cols-12 gap-2 items-stretch">
                  <div className="md:col-span-3 rounded-xl border bg-[#eef2f2] p-3">
                    <div className="font-bold text-sm">{cleanMed(i.medication)} {i.dosage || ""} {i.route && i.route !== "oral" ? <Badge variant="outline" className="ml-1 uppercase text-[10px]">{i.route}</Badge> : null}</div>
                    <div className="text-[11px] text-gray-500 mt-1">{[i.frequency, i.duration, i.instructions].filter(Boolean).join(" • ") || "—"}</div>
                    {i.pharmacy_note ? <div className="text-[11px] text-amber-700 mt-1">Note: {i.pharmacy_note}</div> : null}
                  </div>
                  <div className="md:col-span-1 rounded-xl border bg-white p-3 text-center flex flex-col justify-center"><span className="text-[10px] text-gray-400 font-bold uppercase">Quantity</span><span className="font-black text-lg">{qty}</span><span className="text-[10px] text-gray-500">units</span></div>
                  <div className="md:col-span-2 rounded-xl border bg-white p-3 text-center flex flex-col justify-center"><span className="text-[10px] text-gray-400 font-bold uppercase">Unit Price</span><span className="font-black">{naira(unit)}</span><span className="text-[10px] text-gray-500">{unit <= 0 ? "Not in tariff - check spelling" : "From tariff / drug store"}</span></div>
                  <div className="md:col-span-2 rounded-xl border bg-white p-3 text-center flex flex-col justify-center"><span className="text-[10px] text-gray-400 font-bold uppercase">Total Amount</span><span className="font-black" style={{ color: BLUE }}>{naira(total)}</span><span className="text-[10px] text-gray-500">Qty × Unit</span></div>
                  <div className="md:col-span-2 rounded-xl border bg-white p-3 text-center flex flex-col justify-center"><span className="text-[10px] text-gray-400 font-bold uppercase">{payer === "nhis" ? "Copay 10% Due" : payer === "hmo" ? "HMO - Pays ₦0" : "Amount to Pay"}</span><span className="font-black">{naira(copay)}</span><span className="text-[10px] text-gray-500">{payer.toUpperCase()} • Paid {naira(i.amount_paid_kobo || 0)}</span></div>
                  <div className="md:col-span-2 rounded-xl border bg-white p-3 flex flex-col gap-1.5 justify-center items-center text-center">
                    {needsPharmacyVetting(i) ? (<><Badge variant="outline">Needs Check</Badge><button disabled={busy===i.id} onClick={() => checkStore(i)} className="w-full text-white px-2 py-1.5 rounded-lg text-xs font-bold" style={{ background: BLUE }}>{busy===i.id ? "Creating Invoice..." : "✓ CHECK STORE →"}</button></>) : ["requires_doctor_review", "rejected_nhis"].includes(i.status) ? <Badge variant="destructive">{i.pharmacy_note || i.status.replaceAll("_", " ")}</Badge> : i.status === "dispensed" ? <Badge variant="secondary">✓ Dispensed</Badge> : i.release_status === "awaiting_vetting" ? (<><Badge className="bg-amber-100 text-amber-800">⏳ Awaiting Check</Badge><button disabled={busy===i.id} onClick={() => checkStore(i)} className="w-full text-white px-2 py-1.5 rounded-lg text-xs font-bold" style={{ background: BLUE }}>✓ CHECK STORE →</button></>) : i.release_status === "vetted" ? <Badge variant="outline">✓ NHIS Approved</Badge> : i.release_status === "awaiting_payment" ? <Badge variant="outline">At Cashier • {naira(i.amount_due_kobo)}</Badge> : i.release_status === "awaiting_bill" ? (<><Badge variant="outline">Awaiting Bill</Badge><Button size="sm" className="w-full rounded-full font-bold" style={{ background: TEAL, color: "white" }} disabled={busy === i.id} onClick={() => billRx(i)}>Prepare Bill</Button></>) : (<><Badge className="bg-blue-600 text-white">{i.release_status === "partial" ? "PARTIALLY PAID" : i.release_status === "released" ? "CLEARED" : "PAID"}</Badge><Button size="sm" className="w-full rounded-full font-bold" disabled={busy !== null || !canDispensePrescription(i, selectedEncounter.stage)} onClick={() => dispense(i)}>Dispense</Button></>)}
                  </div>
                </div>
              );
            })}
            <div className="flex flex-wrap justify-between gap-2 items-center rounded-xl bg-[#eef2f2] p-3 text-sm">
              <span><b>{selectedItems.length}</b> drug(s) • Total: <b>{naira(selectedItems.reduce((t, i) => t + priceOf(i) * (i.quantity ?? 1), 0))}</b></span>
              <div className="flex gap-2">
                {selectedItems.some((i) => i.release_status === "awaiting_bill" && !needsPharmacyVetting(i)) && <Button size="sm" className="rounded-full font-bold text-white" style={{ background: TEAL }} disabled={busy === selectedEncounter.id} onClick={() => billAll(selectedEncounter.id)}>Bill All Drugs</Button>}
                <Button size="sm" className="rounded-full font-bold" disabled={busy !== null || !selectedAllDone || selectedEncounter.stage !== "pharmacy"} variant={selectedAllDone ? "default" : "outline"} onClick={() => finishVisit(selectedEncounter.id, selectedEncounter.hospital_patient_id)}>Finish Visit</Button>
              </div>
            </div>
          </CardContent>
        </Card>
        {vetModalJSX}
      </HospitalPortalShell>
    );
  }

  return (
    <HospitalPortalShell ctx={ctx} title="Pharmacy" description="Check availability: NHIS drugs go to Cashier 10%, HMO go to NHIS Desk, Private go to Cashier 100%, then dispense." allowed={["pharmacist"]}>
      <StaffSessionBanner />
      <div className="bg-white rounded-2xl border shadow-sm p-4 flex flex-wrap justify-between gap-3 items-center">
        <div>
          <div className="font-black text-lg" style={{ color: BLUE }}>{hospitalName} <span className="font-normal text-gray-500 text-sm">| HOSPITAL PHARMACY COMMAND CENTER</span></div>
          <div className="text-xs text-gray-500">Doctor → Pharmacy (Store + Cost) → NHIS Drugs: Cashier 10% | HMO: NHIS Desk | Private: Cashier 100% → Dispense. NHIS Drugs NEVER go to NHIS Desk.</div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => go("/hospital-nhis-vetting")} className="text-xs font-bold px-3 py-2 rounded-full text-white" style={{ background: BLUE }}>NHIS Vetting →</button>
          <button onClick={() => go("/hospital-billing")} className="text-xs font-bold px-3 py-2 rounded-full text-white" style={{ background: TEAL }}>Billing →</button>
          <button onClick={() => go("/hospital-nhis-desk")} className="text-xs font-bold px-3 py-2 rounded-full border bg-white">NHIS Desk</button>
          <button onClick={() => void load()} className="text-xs font-bold px-3 py-2 rounded-full border bg-white">↻ Refresh</button>
        </div>
      </div>
      <div className="text-xs text-gray-500 mt-2 flex gap-2 items-center">📅 {new Date().toLocaleDateString("en-NG", { weekday: "long", day: "numeric", month: "long", year: "numeric" })} • {new Date().toLocaleTimeString("en-NG", { hour: "2-digit", minute: "2-digit" })} WAT • {loading ? "Loading real data..." : `${scripts.length} prescriptions in system`} {loadError ? `• ${loadError}` : ""}</div>
      <Tabs value={tab} onValueChange={(v) => { setTab(v); setSelectedEncounterId(null); }}>
        <TabsList className="mt-3 bg-white border rounded-full p-1 flex flex-wrap h-auto">
          <TabsTrigger value="dashboard" className="rounded-full text-xs font-bold data-[state=active]:bg-[#0056D2] data-[state=active]:text-white">📊 Dashboard</TabsTrigger>
          <TabsTrigger value="new" className="rounded-full text-xs font-bold data-[state=active]:bg-[#0056D2] data-[state=active]:text-white">🆕 New — Need Vetting ({needsVetting.length})</TabsTrigger>
          <TabsTrigger value="pending" className="rounded-full text-xs font-bold data-[state=active]:bg-[#0056D2] data-[state=active]:text-white">⏳ Pending Dispensing ({pendingDispense.length})</TabsTrigger>
          <TabsTrigger value="paid" className="rounded-full text-xs font-bold data-[state=active]:bg-[#0056D2] data-[state=active]:text-white">✅ Paid / Dispensed ({paidDispensed.length})</TabsTrigger>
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
                  <Button size="sm" className="flex-1 text-white font-bold rounded-full" style={{ background: BLUE }} onClick={() => setTab("new")}>Check Store & Vet →</Button>
                  <Button size="sm" variant="outline" className="flex-1 font-bold rounded-full" onClick={() => setTab("pending")}>Dispense Queue →</Button>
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
                    <button key={rx.id} onClick={() => { setTab("new"); openPatient(rx.encounter_id); }} className="w-full text-left flex justify-between gap-2 border rounded-xl p-2 text-xs bg-amber-50 hover:bg-amber-100">
                      <div><b>{enc?.patient?.full_name || "Patient"}</b><br /><span className="text-gray-500">{enc?.patient?.mrn || ""} • Tap to open →</span></div>
                      <ChevronRight className="w-4 h-4 shrink-0 mt-1" />
                    </button>
                  );
                })}
                <button onClick={() => setTab("new")} className="w-full text-xs font-bold text-[#0056D2]">View all {needsVetting.length} →</button>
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
                      <div className="h-2.5 bg-[#eef2f2] rounded-full overflow-hidden mt-1"><div className="h-full rounded-full" style={{ width: `${pct}%`, background: k.includes("NHIS") ? BLUE : TEAL }} /></div>
                    </div>
                  );
                })}
                <div className="flex justify-between text-xs font-bold border-t pt-2"><span>Total Billed</span><span>{naira(totalBilled)}</span></div>
              </CardContent>
            </Card>
            <Card className="rounded-2xl border shadow-sm bg-white">
              <CardHeader className="pb-2"><CardTitle className="text-sm font-black flex gap-1 items-center"><AlertTriangle className="w-4 h-4 text-amber-600" /> Critical Alerts & Vetting Queue</CardTitle></CardHeader>
              <CardContent className="space-y-2 text-xs">
                <div className="flex justify-between border rounded-xl p-2 bg-amber-50"><span>⏳ Pending NHIS / HMO Vetting</span><b>{scripts.filter((s) => String(s.nhis_vetting_status || "").toLowerCase() === "pending" || needsPharmacyVetting(s)).length} claims</b></div>
                <div className="flex justify-between border rounded-xl p-2 bg-red-50"><span>⛔ Out of Stock</span><b>{outOfStock.length} items</b></div>
                <div className="flex justify-between border rounded-xl p-2 bg-amber-50"><span>📅 Expiring Soon</span><b>{expiring.length} items</b></div>
                <div className="flex justify-between border rounded-xl p-2 bg-blue-50"><span>💊 High-alert: IV / IM doses in queue</span><b>{statOrders}</b></div>
                <button onClick={() => go("/hospital-nhis-vetting")} className="w-full text-white font-bold rounded-full py-2 text-xs" style={{ background: BLUE }}>Open NHIS Vetting →</button>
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
          {visibleRows.length === 0 ? <Card className="mt-3"><CardContent className="p-6 text-sm text-muted-foreground">No patients waiting in this list.</CardContent></Card> : null}
          <div className="grid md:grid-cols-2 gap-3 mt-3">
            {visibleRows.map((e) => {
              const items = visibleScripts.filter((s) => s.encounter_id === e.id);
              const allItems = scripts.filter((s) => s.encounter_id === e.id);
              const total = allItems.reduce((t, rx) => t + priceOf(rx) * (rx.quantity ?? 1), 0);
              const doneCount = allItems.filter((i) => i.status === "dispensed").length;
              return (
                <button key={e.id} onClick={() => openPatient(e.id)} className="text-left bg-white rounded-2xl border shadow-sm p-4 hover:border-[#0056D2] hover:shadow-md transition flex justify-between gap-3 items-center">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 shrink-0 rounded-full flex items-center justify-center text-white font-black text-lg" style={{ background: tab === "new" ? BLUE : tab === "pending" ? "#D97706" : TEAL }}>{(e.patient?.full_name || "P").slice(0, 1).toUpperCase()}</div>
                    <div className="min-w-0">
                      <div className="font-black text-base truncate">{e.patient?.full_name || "Patient"}</div>
                      <div className="text-xs text-gray-500">MRN: {e.patient?.mrn || "—"} • {getPayer(items[0] as Rx, e.patient).toUpperCase()} {e.patient?.hmo_name ? `• ${e.patient.hmo_name}` : ""}</div>
                      <div className="text-xs text-gray-500 mt-0.5">{allItems.length} medicine(s) • {doneCount}/{allItems.length} dispensed • {naira(total)}</div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <Badge variant={tab === "paid" ? "secondary" : "outline"}>{tab === "new" ? "Needs Check" : tab === "pending" ? "Pending" : tab === "paid" ? "Paid / Dispensed" : "Open"}</Badge>
                    <span className="text-xs font-bold text-[#0056D2] flex items-center gap-0.5">Open <ChevronRight className="w-3 h-3" /></span>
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
        return (<div role="alert" className="fixed bottom-4 right-4 z-30 max-w-xs rounded-2xl border border-amber-400 bg-amber-50 p-3 text-sm text-amber-900 shadow-lg"><p className="font-semibold">Outstanding balance {naira(bal)}</p><ul className="mt-1 text-xs">{owing.map((s) => <li key={s.id}>{s.medication}: {naira(s.amount_due_kobo - s.amount_paid_kobo)} owed</li>)}</ul></div>);
      })()}
      {vetModalJSX}
    </HospitalPortalShell>
  );
}
