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
import { Pill, Search } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { isPaidPrescription } from "@/lib/hospital-display";
import { needsPharmacyVetting, canDispensePrescription } from "@/lib/pharmacy-workflow";
import { PharmacyVettingDialog } from "@/components/hospital/pharmacy-vetting-dialog";
import { ClipboardCheck, Clock3, CheckCircle2, Users, AlertTriangle, Package, TrendingUp, Wallet, ArrowRight } from "lucide-react";
import StaffSessionBanner from "@/components/StaffSessionBanner";

export const Route = createFileRoute("/_authenticated/hospital-pharmacy")({
  head: () => ({
    meta: [
      { title: "Hospital Pharmacy — D-Coramed" },
      { name: "description", content: "Hospital pharmacy station: view doctor prescriptions per visit, dispense medication and send the patient to billing." },
      { property: "og:title", content: "Hospital Pharmacy — D-Coramed" },
      { property: "og:description", content: "Dispense prescriptions and close out the patient visit." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PharmacyStation,
});

type Encounter = {
  id: string;
  stage: string;
  hospital_patient_id?: string | null;
  patient: { mrn: string; full_name: string; nhis_id: string | null; hmo_name: string | null; hmo_provider: string | null } | null;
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

  useEffect(() => {
    if (!hospitalId) return;
    void Promise.all([
      supabase.from("hospital_service_prices").select("name, amount_kobo").eq("hospital_id", hospitalId).eq("is_active", true),
      supabase.from("hospital_drugs").select("name, unit_price_kobo").eq("hospital_id", hospitalId).eq("is_active", true),
    ]).then(([sp, dr]) => {
      const m = new Map<string, number>();
      for (const d of dr.data ?? []) if (d.unit_price_kobo != null) m.set(d.name.trim().toLowerCase(), d.unit_price_kobo);
      for (const p of sp.data ?? []) m.set(p.name.trim().toLowerCase(), p.amount_kobo);
      setTariff(m);
    });
  }, [hospitalId]);
  const tariffOf = (rx: { medication: string }) => tariff.get(rx.medication.trim().toLowerCase()) ?? null;
  const [busy, setBusy] = useState<string | null>(null);
  const [tab, setTab] = useState("dashboard");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [vetBatch, setVetBatch] = useState<{ encounter: Encounter; batch: string; items: Rx[] } | null>(null);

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
      .select("id, stage, hospital_patient_id, patient:hospital_patients(mrn, full_name, nhis_id, hmo_name, hmo_provider)").eq("hospital_id", hospitalId)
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

  const sendToNhis = (rx: Rx) => {
    const encounter = rows.find((row) => row.id === rx.encounter_id);
    if (!encounter) return;
    const batch = rx.batch_number || `RX-${rx.encounter_id}`;
    const items = scripts.filter((item) => item.encounter_id === rx.encounter_id && (item.batch_number || `RX-${item.encounter_id}`) === batch && needsPharmacyVetting(item));
    setVetBatch({ encounter, batch, items });
  };

  // ===== REAL HOSPITAL DATA - DASHBOARD NUMBERS =====
  const todayStr = new Date().toISOString().slice(0, 10);
  const todayRx = useMemo(() => scripts.filter((s) => String(s.created_at || "").slice(0, 10) === todayStr), [scripts, todayStr]);
  const needsVetting = useMemo(() => scripts.filter(needsPharmacyVetting), [scripts]);
  const pendingDispense = useMemo(() => scripts.filter((rx) => !needsPharmacyVetting(rx) && !isPaidPrescription(rx)), [scripts]);
  const paidDispensed = useMemo(() => scripts.filter(isPaidPrescription), [scripts]);
  const dispensedToday = useMemo(() => scripts.filter((s) => s.status === "dispensed" && String(s.created_at || "").slice(0, 10) === todayStr).length, [scripts, todayStr]);
  const statOrders = scripts.filter((s) => String(s.route || "").toLowerCase() === "iv" || String(s.route || "").toLowerCase() === "im").length;

  // Inventory - from hospital_drugs (real stock)
  const stockOf = (d: Drug) => Number(d.quantity ?? d.stock_quantity ?? d.stock ?? 0);
  const lowStock = useMemo(() => drugs.filter((d) => stockOf(d) > 0 && stockOf(d) <= 10), [drugs]);
  const outOfStock = useMemo(() => drugs.filter((d) => stockOf(d) <= 0), [drugs]);
  const expiring = useMemo(() => {
    const in60 = new Date(); in60.setDate(in60.getDate() + 60);
    return drugs.filter((d) => { const e = d.expiry_date || d.expires_at; if (!e) return false; const dt = new Date(e); return dt <= in60 && dt >= new Date(); });
  }, [drugs]);
  const stockValue = useMemo(() => drugs.reduce((t, d) => t + stockOf(d) * Number(d.unit_price_kobo || 0), 0), [drugs]);

  // Trend - last 7 days dispensed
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

  // Revenue / Service mix - by payer_type
  const revenueByPayer = useMemo(() => {
    const map: Record<string, number> = {};
    for (const s of scripts) { const k = ["nhis", "hmo", "nhia"].includes(String(s.payer_type || "").toLowerCase()) ? "NHIS / HMO" : "Private"; map[k] = (map[k] || 0) + (Number(s.amount_paid_kobo || 0) + Number(s.amount_due_kobo || 0) * 0); }
    // Use amount_due as billed value for chart - real billed total
    const billed: Record<string, number> = {};
    for (const s of scripts) { const k = ["nhis", "hmo", "nhia"].includes(String(s.payer_type || "").toLowerCase()) ? "NHIS / HMO" : "Private"; billed[k] = (billed[k] || 0) + Number(s.amount_due_kobo || 0); }
    return billed;
  }, [scripts]);
  const totalBilled = Object.values(revenueByPayer).reduce((a, b) => a + b, 0);

  const visibleScripts = scripts.filter((rx) => tab === "new" ? needsPharmacyVetting(rx) : tab === "paid" ? isPaidPrescription(rx) : tab === "pending" ? (!needsPharmacyVetting(rx) && !isPaidPrescription(rx)) : true)
    .filter((rx) => {
      if (!search) return true;
      const pat = rows.find((e) => e.id === rx.encounter_id)?.patient;
      return `${rx.medication} ${pat?.full_name || ""} ${pat?.mrn || ""}`.toLowerCase().includes(search.toLowerCase());
    });
  const visibleRows = rows.filter((row) => visibleScripts.some((rx) => rx.encounter_id === row.id));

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
    if (tariffOf(item) == null) { toast.error(`No price for ${item.medication} in the hospital tariff. Ask the hospital admin to add it.`); return; }
    setBusy(item.id);
    const { error } = await supabase.rpc("hms_bill_prescription", { _rx_id: item.id, _unit_price_kobo: 0 });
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
    for (const rx of pending) { const k = tariffOf(rx); if (k == null) missing.push(rx.medication); else priced.push({ rx, kobo: k }); }
    if (missing.length) { toast.error(`Not in the hospital tariff (ask admin to add): ${missing.join(", ")}`); return; }
    setBusy(encounterId);
    let total = 0;
    for (const { rx, kobo } of priced) {
      const { error } = await supabase.rpc("hms_bill_prescription", { _rx_id: rx.id, _unit_price_kobo: 0 });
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

  return (
    <HospitalPortalShell ctx={ctx} title="Pharmacy" description="Check availability: private patients go to Cashier, NHIS/HMO patients go to NHIS Desk, then dispense and finish the visit." allowed={["pharmacist"]}>
      <StaffSessionBanner />
      {/* ===== D-CORAMED LIGHT HEADER ===== */}
      <div className="bg-white rounded-2xl border shadow-sm p-4 flex flex-wrap justify-between gap-3 items-center">
        <div>
          <div className="font-black text-lg" style={{ color: BLUE }}>{hospitalName} <span className="font-normal text-gray-500 text-sm">| HOSPITAL PHARMACY COMMAND CENTER</span></div>
          <div className="text-xs text-gray-500">Doctor → Pharmacy (Store + Cost) → NHIS Vetting → Billing → Dispense → Visit Complete. Nothing skips vetting.</div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => go("/hospital-nhis-vetting")} className="text-xs font-bold px-3 py-2 rounded-full text-white" style={{ background: BLUE }}>NHIS Vetting →</button>
          <button onClick={() => go("/hospital-billing")} className="text-xs font-bold px-3 py-2 rounded-full text-white" style={{ background: TEAL }}>Billing →</button>
          <button onClick={() => go("/hospital-nhis-desk")} className="text-xs font-bold px-3 py-2 rounded-full border bg-white">NHIS Desk</button>
          <button onClick={() => void load()} className="text-xs font-bold px-3 py-2 rounded-full border bg-white">↻ Refresh</button>
        </div>
      </div>
      <div className="text-xs text-gray-500 mt-2 flex gap-2 items-center">📅 {new Date().toLocaleDateString("en-NG", { weekday: "long", day: "numeric", month: "long", year: "numeric" })} • {new Date().toLocaleTimeString("en-NG", { hour: "2-digit", minute: "2-digit" })} WAT • {loading ? "Loading real data..." : `${scripts.length} prescriptions in system`} {loadError ? `• ${loadError}` : ""}</div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="mt-3 bg-white border rounded-full p-1 flex flex-wrap h-auto">
          <TabsTrigger value="dashboard" className="rounded-full text-xs font-bold data-[state=active]:bg-[#0056D2] data-[state=active]:text-white">📊 Dashboard</TabsTrigger>
          <TabsTrigger value="new" className="rounded-full text-xs font-bold data-[state=active]:bg-[#0056D2] data-[state=active]:text-white">🆕 New — Need Vetting ({needsVetting.length})</TabsTrigger>
          <TabsTrigger value="pending" className="rounded-full text-xs font-bold data-[state=active]:bg-[#0056D2] data-[state=active]:text-white">⏳ Pending Dispensing ({pendingDispense.length})</TabsTrigger>
          <TabsTrigger value="paid" className="rounded-full text-xs font-bold data-[state=active]:bg-[#0056D2] data-[state=active]:text-white">✅ Paid / Dispensed ({paidDispensed.length})</TabsTrigger>
        </TabsList>

        {/* ================= DASHBOARD ================= */}
        <TabsContent value="dashboard" className="mt-3 space-y-3">
          {/* Row 1: Operations Overview + Vetting Queue + Inventory */}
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
              <CardHeader className="pb-2"><CardTitle className="text-sm font-black">🔍 Dispensing / Vetting Queue <span className="text-xs font-normal text-gray-500">— Next to check</span></CardTitle></CardHeader>
              <CardContent className="space-y-2 max-h-[300px] overflow-y-auto">
                {needsVetting.slice(0, 7).length === 0 && <p className="text-xs text-gray-500 bg-emerald-50 border border-emerald-100 rounded-xl p-3">✓ Nothing waiting for vetting. All checked.</p>}
                {needsVetting.slice(0, 7).map((rx) => {
                  const pat = rows.find((e) => e.id === rx.encounter_id)?.patient;
                  return (
                    <div key={rx.id} className="flex justify-between gap-2 border rounded-xl p-2 text-xs bg-amber-50">
                      <div><b>{pat?.full_name || "Patient"}</b> • {rx.medication} {rx.dosage || ""}<br /><span className="text-gray-500">{rx.payer_type?.toUpperCase()} • Qty {rx.quantity || 1} • {rx.nhis_vetting_status ? `Vetting: ${rx.nhis_vetting_status}` : "Awaiting Pharmacy Check"}</span></div>
                      <button onClick={() => sendToNhis(rx)} className="shrink-0 text-white px-2 py-1.5 rounded-lg font-bold" style={{ background: BLUE }}>Check →</button>
                    </div>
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

          {/* Row 2: Trend + Revenue + Alerts */}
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

          {/* Staffing / Workflow strip */}
          <div className="bg-white rounded-2xl border shadow-sm p-3 flex flex-wrap gap-2 items-center justify-between text-xs">
            <span className="font-bold">Workflow:</span>
            <span className="bg-[#eef2f2] rounded-full px-2 py-1">1. Doctor prescribes</span><ArrowRight className="w-3 h-3" />
            <span className="bg-blue-100 text-blue-800 rounded-full px-2 py-1 font-bold">2. Pharmacy checks store + cost</span><ArrowRight className="w-3 h-3" />
            <span className="bg-amber-100 rounded-full px-2 py-1 font-bold">3. NHIS Desk approves</span><ArrowRight className="w-3 h-3" />
            <span className="bg-teal-100 rounded-full px-2 py-1 font-bold">4. Billing collects</span><ArrowRight className="w-3 h-3" />
            <span className="bg-emerald-100 rounded-full px-2 py-1 font-bold">5. Pharmacy dispenses</span>
            <span className="ml-auto text-gray-500">Patients waiting: <b className="text-black">{new Set(needsVetting.map((r) => r.encounter_id)).size}</b> • Outstanding partial: <b className="text-black">{naira(scripts.filter((s) => s.release_status === "partial").reduce((t, s) => t + (s.amount_due_kobo - s.amount_paid_kobo), 0))}</b></span>
          </div>
        </TabsContent>

        {/* ================= WORKLIST TABS ================= */}
        <TabsContent value={tab === "dashboard" ? "worklist" : tab} className="mt-3">
          <div className="bg-white rounded-2xl border shadow-sm p-3 flex flex-wrap gap-2 items-center">
            <div className="relative flex-1 min-w-[220px]"><Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" /><Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search patient / MRN / drug..." className="pl-9 rounded-full" /></div>
            {(["ALL", "NEW", "PENDING", "PAID"] as const).map((f) => (
              <button key={f} onClick={() => { setFilterDept(f); setTab(f === "ALL" ? "dashboard" : f === "NEW" ? "new" : f === "PENDING" ? "pending" : "paid"); }} className={`px-3 py-1.5 rounded-full text-xs font-bold border ${filterDept === f ? "bg-[#0056D2] text-white" : "bg-white"}`}>{f === "ALL" ? "All" : f === "NEW" ? "New" : f === "PENDING" ? "Pending" : "Paid"}</button>
            ))}
          </div>
          {visibleRows.length === 0 ? <Card className="mt-3"><CardContent className="p-6 text-sm text-muted-foreground">No prescriptions waiting.</CardContent></Card> : null}
          <div className="space-y-3 mt-3">
            {visibleRows.map((e) => {
              const items = visibleScripts.filter((s) => s.encounter_id === e.id);
              const allDone = scripts.filter((s) => s.encounter_id === e.id).every((i) => i.status === "dispensed");
              return (
                <Card key={e.id} className="rounded-2xl border shadow-sm bg-white">
                  <CardHeader className="pb-2"><CardTitle className="flex items-center gap-2 text-base"><Pill className="h-4 w-4" style={{ color: BLUE }} />{e.patient?.full_name ?? "Patient"} · {e.patient?.mrn ?? ""}</CardTitle></CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2 text-sm"><Badge variant="outline">Visit {e.id.slice(0, 8)}</Badge><Badge variant="secondary">{items[0]?.payer_type.toUpperCase()}</Badge><span>{items.length} medicines · {naira(items.reduce((total, rx) => total + (rx.unit_price_kobo ?? 0) * (rx.quantity ?? 1), 0))}</span></div>
                    {tab === "new" && [...new Set(items.map((rx) => rx.batch_number || `RX-${rx.encounter_id}`))].map((batch) => <Button key={batch} size="sm" disabled={busy !== null} onClick={() => setVetBatch({ encounter: e, batch, items: items.filter((rx) => (rx.batch_number || `RX-${rx.encounter_id}`) === batch) })} className="text-white font-bold rounded-full" style={{ background: BLUE }}>Vet batch · {batch.slice(0, 20)}</Button>)}
                    <ul className="space-y-2">
                      {items.length === 0 ? <li className="text-sm text-muted-foreground">No medication on this visit.</li> : null}
                      {items.map((i) => (
                        <li key={i.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3 text-sm bg-[#eef2f2]/50">
                          <div>
                            <p className="font-medium">{i.medication} {i.dosage ?? ""} {i.route && i.route !== "oral" ? <Badge variant="outline" className="ml-1 uppercase">{i.route}</Badge> : null}</p>
                            <p className="text-xs text-muted-foreground">{[i.frequency, i.duration, i.quantity ? `Qty ${i.quantity}` : null, i.instructions].filter(Boolean).join(" · ")}</p>
                            <p className="text-xs text-muted-foreground">Unit {naira(i.unit_price_kobo ?? tariffOf(i) ?? 0)} · Full {naira((i.unit_price_kobo ?? tariffOf(i) ?? 0) * (i.quantity ?? 1))} · {["nhis", "hmo", "nhia"].includes(String(i.payer_type || "").toLowerCase()) ? `Copay 10% Due: ${naira(((i.unit_price_kobo ?? tariffOf(i) ?? 0) * (i.quantity ?? 1) * 0.10))}` : `Pay: ${naira((i.unit_price_kobo ?? tariffOf(i) ?? 0) * (i.quantity ?? 1))}`}</p>
                          </div>
                          {needsPharmacyVetting(i) ? (<div className="flex flex-col gap-1"><Badge variant="outline">Needs pharmacy availability check</Badge><button onClick={() => sendToNhis(i)} className="text-white px-3 py-1.5 rounded-lg text-xs font-bold" style={{ background: BLUE }}>✓ CHECK STORE & SEND ON →</button><span className="text-[10px] text-gray-500">{i.payer_type === "private" ? "Set available + cost, then Cashier collects payment" : "Set available + cost, then NHIS Desk approves"}</span></div>) : ["requires_doctor_review", "rejected_nhis"].includes(i.status) ? <Badge variant="destructive">{i.pharmacy_note || i.status.replaceAll("_", " ")}</Badge> : i.status === "dispensed" ? <Badge variant="secondary">Dispensed</Badge> : i.release_status === "awaiting_vetting" ? (<div className="flex flex-col gap-1"><Badge className="bg-amber-100 text-amber-800">⏳ Awaiting Pharmacy Check - Check store first</Badge><button onClick={() => sendToNhis(i)} className="text-white px-3 py-1.5 rounded-lg text-xs font-bold" style={{ background: BLUE }}>✓ CHECK STORE & SEND ON →</button><span className="text-[10px] text-gray-500">Pharmacy sets available + cost, then NHIS can approve</span></div>) : i.release_status === "vetted" ? <Badge variant="outline">✓ Approved by NHIS · Ready to DISPENSE</Badge> : i.release_status === "awaiting_payment" ? <Badge variant="outline">At cashier · {naira(i.amount_due_kobo)}</Badge> : i.release_status === "awaiting_bill" ? (
                            <div className="flex items-center gap-2">
                              {i.payer_type === "hmo" ? <Badge variant="outline">HMO co-pay {i.copay_percent}%{i.preauth_code ? ` · ${i.preauth_code}` : ""}</Badge> : null}
                              <Badge variant="outline">{tariffOf(i) == null ? "Not in tariff" : `Tariff ${naira(tariffOf(i) ?? 0)}`}</Badge>
                              <Button size="sm" variant="secondary" disabled={busy === i.id} onClick={() => billRx(i)}>Prepare bill</Button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              <Badge className={i.release_status === "partial" ? "bg-amber-500 text-white hover:bg-amber-500" : "bg-blue-600 text-white hover:bg-blue-600"}>{i.release_status === "partial" ? "PARTIALLY PAID" : i.release_status === "released" ? (i.payer_type === "hmo" ? "HMO APPROVED" : "CLEARED") : "PAID"}</Badge>
                              <Button size="sm" disabled={busy !== null || !canDispensePrescription(i, e.stage)} onClick={() => dispense(i)}>Dispense</Button>
                            </div>
                          )}
                        </li>
                      ))}
                    </ul>
                    {(() => {
                      const toBill = items.filter((i) => i.release_status === "awaiting_bill" && !needsPharmacyVetting(i) && !["dispensed", "requires_doctor_review", "rejected_nhis"].includes(i.status));
                      if (!toBill.length) return null;
                      const est = toBill.reduce((t, i) => { const typed = tariffOf(i) ?? 0; return t + (Number.isFinite(typed) ? typed : 0) * (i.quantity && i.quantity > 0 ? i.quantity : 1); }, 0);
                      return (<div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#eef2f2] p-3 text-sm"><span>{toBill.length} drug{toBill.length > 1 ? "s" : ""} to bill{est > 0 ? ` · est. ${naira(est)}` : ""}</span><Button size="sm" disabled={busy === e.id} onClick={() => billAll(e.id)} className="text-white font-bold rounded-full" style={{ background: TEAL }}>Bill all drugs</Button></div>);
                    })()}
                    <Button size="sm" disabled={busy !== null || !allDone || e.stage !== "pharmacy"} variant={allDone ? "default" : "outline"} onClick={() => finishVisit(e.id, e.hospital_patient_id)} className="rounded-full font-bold">Finish visit</Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>
      {vetBatch && hospitalId && <PharmacyVettingDialog key={vetBatch.batch} hospitalId={hospitalId} encounterId={vetBatch.encounter.id} batch={vetBatch.batch} patient={vetBatch.encounter.patient} items={vetBatch.items} onClose={() => setVetBatch(null)} onSaved={load} />}
      {(() => {
        const owing = scripts.filter((s) => s.release_status === "partial" && s.status !== "dispensed" || (s.release_status === "partial" && s.amount_paid_kobo < s.amount_due_kobo));
        if (!owing.length) return null;
        const bal = owing.reduce((t, s) => t + (s.amount_due_kobo - s.amount_paid_kobo), 0);
        return (<div role="alert" className="fixed bottom-4 right-4 z-30 max-w-xs rounded-2xl border border-amber-400 bg-amber-50 p-3 text-sm text-amber-900 shadow-lg"><p className="font-semibold">Outstanding balance {naira(bal)}</p><ul className="mt-1 text-xs">{owing.map((s) => <li key={s.id}>{s.medication}: {naira(s.amount_due_kobo - s.amount_paid_kobo)} owed</li>)}</ul></div>);
      })()}
    </HospitalPortalShell>
  );
}
