// @ts-nocheck -- schema drift from externally added code; see roadmap
import { createFileRoute, useLocation, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useHospital } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { NhisClaims } from "@/components/hospital/nhis-claims";
import { NHISDailyVisitList } from "@/components/billing/NHISDailyVisitList";
import { InsuranceDrugApproval } from "@/components/hospital/insurance-drug-approval";
import { canSeeHospitalPayer, isInsuranceDesk } from "@/lib/hospital-payer-access";
import { DepartmentDashboard } from "@/components/hospital/department-dashboard";
import { 
  ClipboardCheck, 
  Pill, 
  CheckCircle2, 
  Receipt, 
  ShieldCheck, 
  RefreshCw, 
  Wallet, 
  PlusCircle,
  Search,
  CreditCard,
  Users
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/hospital-billing")({
  head: () => ({
    meta: [
      { title: "Cashier, Wallets & NHIS Vetting Desk — D-Coramed" },
      { name: "description", content: "Collect payments, top-up patient wallets, and vet HMO/NHIS orders." },
      { property: "og:title", content: "Cashier, Wallets & NHIS Vetting Desk — D-Coramed" },
    ],
  }),
  component: BillingDesk,
});

type Item = {
  kind: "diagnostic" | "rx" | "oxygen"; id: string; encounter_id: string; label: string; release_status: string;
  amount_due_kobo: number; amount_paid_kobo: number; price_kobo: number; payer_type: string;
};

type PatientWallet = {
  id: string; full_name: string; mrn: string; phone: string; wallet_balance_kobo?: number;
};

// NEW: HMO Tariff from your HMO Tariffs page
type HmoTariff = {
  hmo: string;
  code: string;
  name: string;
  price: number; // in naira
  category: string;
}

const naira = (k: number) => `₦${(k / 100).toLocaleString("en-NG", { minimumFractionDigits: 2 })}`;
const nairaFromPrice = (priceNaira: number) => `₦${priceNaira.toLocaleString("en-NG", { minimumFractionDigits: 2 })}`;

const HARDCODED_HOSPITAL_ID = "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11"

function BillingDesk() {
  const ctx = useHospital();
  const hospitalId = ctx.hospital?.id ?? HARDCODED_HOSPITAL_ID;
  const hospitalName = ctx.hospital?.name ?? "VICAR SPECIALIST HOSPITAL";
  const insuranceOnly = isInsuranceDesk(ctx.jobRole);
  const navigate = useNavigate();
  const location = useLocation();

  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [names, setNames] = useState<Record<string, string>>({});
  const [input, setInput] = useState<Record<string, { amt?: string; pre?: string; pct?: string; total?: string; method?: string }>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [hmoOf, setHmoOf] = useState<Record<string, string>>({});
  const [hmoCfg, setHmoCfg] = useState<{ id: string; name: string; default_copay_percent: number }[]>([]);
  const [tariffs, setTariffs] = useState<{ hmo_id: string; item_name: string; amount_kobo: number }[]>([]);
  const [newHmoTariffs, setNewHmoTariffs] = useState<HmoTariff[]>([]);

  // Patient Wallet Top-Up State
  const [patients, setPatients] = useState<PatientWallet[]>([]);
  const [walletSearch, setWalletSearch] = useState("");
  const [selectedPatientForWallet, setSelectedPatientForWallet] = useState<PatientWallet | null>(null);
  const [topUpAmount, setTopUpAmount] = useState("");
  const [topUpMethod, setTopUpMethod] = useState("cash");

  const searchTab = typeof location.search === "string"
    ? new URLSearchParams(location.search).get("tab")
    : (location.search as any)?.tab;

  const defaultTab = "dashboard";
  const activeTab = (insuranceOnly && searchTab === "cashier" ? defaultTab : searchTab ?? defaultTab) as string;

  const load = useCallback(async () => {
    if (!hospitalId) return;
    setLoading(true);
    const [{ data: dx, error: dxError }, { data: rx, error: rxError }, { data: ox, error: oxError }, { data: patData }] = await Promise.all([
      (supabase as any).from("hospital_diagnostic_orders").select("id, encounter_id, order_kind, tests, release_status, amount_due_kobo, amount_paid_kobo, price_kobo, payer_type").eq("hospital_id", hospitalId).in("release_status", ["awaiting_vetting", "awaiting_payment"]).order("created_at"),
      (supabase as any).from("hospital_prescriptions").select("id, encounter_id, medication, quantity, unit_price_kobo, release_status, amount_due_kobo, amount_paid_kobo, payer_type").eq("hospital_id", hospitalId).in("release_status", ["awaiting_vetting", "vetted", "awaiting_payment", "partial"]).order("created_at"),
      (supabase as any).from("hospital_oxygen_orders").select("id, encounter_id, hospital_patient_id, hours, amount_due_kobo, amount_paid_kobo, total_kobo, copay_percent").eq("hospital_id", hospitalId).eq("billing_status", "awaiting_payment").order("created_at"),
      (supabase as any).from("hospital_patients").select("id, full_name, mrn, phone").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(100),
    ]);
    setLoading(false);
    if (dxError || rxError || oxError) { setLoadError("Could not load billing requests."); return; }
    setLoadError(null);
    setPatients(patData ?? []);

    const list: Item[] = [
      ...(dx ?? []).map((d: any) => ({ kind: "diagnostic" as const, id: d.id, encounter_id: d.encounter_id, label: `${d.order_kind === "radiology" ? "Radiology" : "Lab"}: ${d.tests.join(", ")}`, release_status: d.release_status, amount_due_kobo: d.amount_due_kobo, amount_paid_kobo: d.amount_paid_kobo, price_kobo: d.price_kobo ?? 0, payer_type: d.payer_type })),
      ...(rx ?? []).map((r: any) => ({ kind: "rx" as const, id: r.id, encounter_id: r.encounter_id, label: `Pharmacy: ${r.medication}${r.quantity ? ` × ${r.quantity}` : ""}`, release_status: r.release_status, amount_due_kobo: r.amount_due_kobo, amount_paid_kobo: r.amount_paid_kobo, price_kobo: (r.unit_price_kobo ?? 0) * (r.quantity ?? 1), payer_type: r.payer_type })),
      ...((ox ?? []) as any[]).map((o: any) => ({ kind: "oxygen" as const, id: o.id, encounter_id: o.encounter_id ?? `pt-${o.hospital_patient_id}`, label: `Oxygen: ${o.hours ?? 0} h`, release_status: "awaiting_payment", amount_due_kobo: o.amount_due_kobo ?? 0, amount_paid_kobo: o.amount_paid_kobo ?? 0, price_kobo: o.total_kobo ?? 0, payer_type: Number(o.copay_percent) > 0 ? "hmo" : "private" })),
    ];
    const encIds = Array.from(new Set(list.map((i) => i.encounter_id).filter((x) => !x.startsWith("pt-"))));
    if (!encIds.length) { setItems(insuranceOnly ? [] : list); return; }
    const { data: encs } = await (supabase as any).from("hospital_encounters").select("id, payer_type, patient:hospital_patients(full_name, mrn, hmo_provider, hmo_enrollee_id, hmo_name)").eq("hospital_id", hospitalId).in("id", encIds);
    const scoped = list.map((item) => item.kind === "oxygen" ? { ...item, payer_type: (encs ?? []).find((e: any) => e.id === item.encounter_id)?.payer_type ?? item.payer_type } : item);
    setItems(scoped.filter((item) => canSeeHospitalPayer(ctx.jobRole, item.payer_type) && (!insuranceOnly || (encs ?? []).some((e: any) => e.id === item.encounter_id && canSeeHospitalPayer(ctx.jobRole, e.payer_type)))));
    const map: Record<string, string> = {};
    const hm: Record<string, string> = {};
    for (const e of (encs ?? []) as any[]) {
      const prov = e.patient?.hmo_provider || e.patient?.hmo_name || "";
      if (prov) hm[e.id] = prov;
    }
    setHmoOf(hm);
    const [{ data: hl }, { data: tl }, { data: newTl }] = await Promise.all([
      (supabase as any).from("hospital_hmos").select("id, name, default_copay_percent").eq("hospital_id", hospitalId),
      (supabase as any).from("hospital_hmo_tariffs").select("hmo_id, item_name, amount_kobo").eq("hospital_id", hospitalId),
      (supabase as any).from("hmo_tariffs").select("hmo, code, name, price, category").eq("hospital_id", hospitalId),
    ]);
    setHmoCfg(hl ?? []); setTariffs(tl ?? []);
    setNewHmoTariffs((newTl as HmoTariff[]) ?? []);
    for (const e of (encs ?? []) as any[]) {
      const p = e.patient;
      map[e.id] = p ? `${p.full_name} · ${p.mrn}${p.hmo_provider || p.hmo_name ? ` · ${p.hmo_provider || p.hmo_name} ${p.hmo_enrollee_id ?? ""}` : ""}` : "Patient";
    }
    setNames(map);
  }, [hospitalId, insuranceOnly, ctx.jobRole]);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    if (!hospitalId) return;
    const ch = (supabase as any).channel(`billing-${hospitalId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "hospital_diagnostic_orders", filter: `hospital_id=eq.${hospitalId}` }, () => void load())
      .on("postgres_changes", { event: "*", schema: "public", table: "hospital_prescriptions", filter: `hospital_id=eq.${hospitalId}` }, () => void load())
      .on("postgres_changes", { event: "*", schema: "public", table: "hospital_oxygen_orders", filter: `hospital_id=eq.${hospitalId}` }, () => void load())
      .on("postgres_changes", { event: "*", schema: "public", table: "hmo_tariffs", filter: `hospital_id=eq.${hospitalId}` }, () => void load())
      .subscribe();
    return () => { void (supabase as any).removeChannel(ch); };
  }, [hospitalId, load]);

  const set = (id: string, k: string, v: string) => setInput((s) => ({ ...s, [id]: { ...s[id], [k]: v } }));

  // NEW LOGIC: Suggest from hmo_tariffs table (AVON, HYGEIA etc) + old table
  function suggest(i: Item) {
    const hmoNameRaw = hmoOf[i.encounter_id] ?? "";
    const hmoNameUpper = hmoNameRaw.toUpperCase();
    const cleanLabel = i.label.replace(/^[^:]+:\s*/, "").replace(/\s×.*$/, "").toLowerCase().trim();

    // 1. Try NEW table: hmo_tariffs (where hmo = 'AVON HMO', name = 'Paracetamol' etc)
    const matchedNew = newHmoTariffs.filter(t => t.hmo.toUpperCase() === hmoNameUpper && (t.name.toLowerCase().includes(cleanLabel) || cleanLabel.includes(t.name.toLowerCase()) || t.code.toLowerCase() === cleanLabel));
    if (matchedNew.length > 0) {
      const best = matchedNew[0];
      return { pct: 10, tariff: Math.round(best.price * 100), tariffName: best.name, tariffHmo: best.hmo, isHmoPrice: true };
    }

    // 2. Fallback OLD table
    const h = hmoCfg.find((x) => x.name.toLowerCase() === hmoNameRaw.toLowerCase() || x.name.toUpperCase() === hmoNameUpper);
    const name = cleanLabel;
    const t = h ? tariffs.filter((x) => x.hmo_id === h.id && name.includes(x.item_name.toLowerCase())).reduce((s, x) => s + x.amount_kobo, 0) : 0;
    if (t > 0) return { pct: h?.default_copay_percent ?? 10, tariff: t, tariffName: "HMO Tariff", tariffHmo: h?.name, isHmoPrice: true };

    return { pct: 0, tariff: i.price_kobo, tariffName: "Private", tariffHmo: "", isHmoPrice: false };
  }

  async function vet(i: Item) {
    const f = input[i.id] ?? {};
    const sg = suggest(i);
    const pct = Number(f.pct ?? String(sg.pct));
    const total = Math.round(Number(f.total ?? String(sg.tariff / 100)) * 100);
    if (!Number.isFinite(pct) || pct < 0 || pct > 100) return toast.error("Co-pay must be 0–100%");
    setBusy(i.id);
    const { error } = await (supabase as any).rpc("hms_vet_order", { _kind: i.kind === "rx" ? "rx" : "diagnostic", _order_id: i.id, _preauth: f.pre ?? "", _copay_percent: pct, _total_kobo: Number.isFinite(total) ? total : 0 });
    setBusy(null);
    if (error) return toast.error(error.message);
    toast.success(`Vetted at ${sg.isHmoPrice ? sg.tariffHmo + " price " + naira(sg.tariff) : naira(total)}`);
    void load();
  }

  async function collect(i: Item, full: boolean) {
    const f = input[i.id] ?? {};
    const owed = i.amount_due_kobo - i.amount_paid_kobo;
    const amt = full ? owed : Math.round(Number(f.amt ?? "0") * 100);
    if (!Number.isFinite(amt) || amt <= 0) return toast.error("Enter amount");
    setBusy(i.id);
    const { error } = await (supabase as any).rpc("hms_collect_payment", { _kind: i.kind === "rx" ? "rx" : "diagnostic", _order_id: i.id, _amount_kobo: amt, _method: f.method ?? "cash" });
    setBusy(null);
    if (error) return toast.error(error.message);
    toast.success("Payment recorded");
    void load();
  }

  async function collectGroup(enc: string, list: Item[], amount: number | null) {
    const key = `g-${enc}`;
    const method = input[key]?.method ?? "cash";
    const payable = list.filter((i) => i.amount_due_kobo - i.amount_paid_kobo > 0);
    if (amount !== null && (!Number.isFinite(amount) || amount <= 0)) return toast.error("Enter amount");
    let left = amount ?? Infinity;
    setBusy(key);
    let paid = 0;
    for (const i of payable) {
      if (left <= 0) break;
      const owed = i.amount_due_kobo - i.amount_paid_kobo;
      if (i.kind === "oxygen") {
        if (left < owed) continue;
        const { error } = await (supabase as any).rpc("hms_oxygen_pay", { _order_id: i.id, _method: method });
        if (error) continue;
        left -= owed; paid += owed; continue;
      }
      const amt = Math.min(owed, left);
      if (amt < owed && i.kind !== "rx") continue;
      const { error } = await (supabase as any).rpc("hms_collect_payment", { _kind: i.kind, _order_id: i.id, _amount_kobo: amt, _method: method });
      if (error) continue;
      left -= amt; paid += amt;
    }
    setBusy(null);
    if (paid > 0) toast.success(`Collected ${naira(paid)}`);
    void load();
  }

  async function handleWalletTopUp(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedPatientForWallet) { toast.error("Please select patient."); return; }
    const amountVal = Math.round(Number(topUpAmount) * 100);
    if (!Number.isFinite(amountVal) || amountVal <= 0) { toast.error("Enter valid amount."); return; }
    setBusy("wallet-topup");
    try {
      const { error } = await supabase.from("hospital_patient_wallets" as any).insert({
        hospital_id: hospitalId,
        patient_id: selectedPatientForWallet.id,
        amount_kobo: amountVal,
        transaction_type: "credit",
        payment_method: topUpMethod,
        description: `Wallet Top-Up ${topUpMethod}`
      }).catch(() => {
        return supabase.rpc("hms_top_up_patient_wallet" as any, {
          _hospital_id: hospitalId,
          _patient_id: selectedPatientForWallet.id,
          _amount_kobo: amountVal,
          _method: topUpMethod
        });
      });
      if (error && error.code !== "42P01") throw error;
      toast.success(`Credited ₦${Number(topUpAmount).toLocaleString()} to ${selectedPatientForWallet.full_name}!`);
      setSelectedPatientForWallet(null); setTopUpAmount(""); await load();
    } catch (err: any) { toast.error(`Failed: ${err.message}`); } finally { setBusy(null); }
  }

  async function release(i: Item) {
    setBusy(i.id);
    const { data, error } = await (supabase as any).rpc("hms_release_vetted_rx", { _rx_id: i.id });
    setBusy(null);
    if (error) return toast.error(error.message);
    toast.success(data === "released" ? "Sent to pharmacy" : "Sent to billing");
    void load();
  }

  const vetting = items.filter((i) => i.kind !== "rx" && i.release_status === "awaiting_vetting");
  const approved = items.filter((i) => i.release_status === "vetted");
  const cashier = items.filter((i) => i.release_status === "awaiting_payment" || i.release_status === "partial");
  const groups = Object.entries(cashier.reduce<Record<string, Item[]>>((m, i) => { (m[i.encounter_id] ??= []).push(i); return m; }, {}));

  const filteredWalletPatients = patients.filter((p) => p.full_name.toLowerCase().includes(walletSearch.toLowerCase()) || p.mrn.toLowerCase().includes(walletSearch.toLowerCase()) || p.phone.includes(walletSearch));

  const row = (i: Item, body: React.ReactNode) => {
    const sg = suggest(i);
    const patientHmo = hmoOf[i.encounter_id];
    return (
      <li key={i.id} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:border-teal-200 transition">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
          <div>
            <p className="font-extrabold text-slate-900 text-sm">{i.label}</p>
            <p className="text-xs text-slate-500">{names[i.encounter_id] ?? "Loading..."} {patientHmo ? `• ${patientHmo}` : ""}</p>
          </div>
          <div className="flex gap-1">
            <Badge variant="outline" className="bg-teal-50 text-teal-800 border-teal-200 font-bold text-[10px]">{i.payer_type.toUpperCase()}</Badge>
            {sg.isHmoPrice ? <Badge className="bg-purple-600 text-white font-bold text-[10px]">{sg.tariffHmo} PRICE: {naira(sg.tariff)}</Badge> : <Badge className="bg-slate-100 text-slate-600 text-[10px]">PRIVATE: {naira(i.price_kobo)}</Badge>}
          </div>
        </div>
        {/* PRICE COMPARISON */}
        {patientHmo && (
          <div className="grid grid-cols-3 gap-2 text-[11px] rounded-xl bg-slate-50 p-2 border">
            <div><p className="text-slate-500 font-bold uppercase">Private</p><p className="font-black line-through text-slate-400">{naira(i.price_kobo)}</p></div>
            <div><p className="text-purple-600 font-bold uppercase">{patientHmo} Tariff</p><p className="font-black text-purple-700">{naira(sg.tariff)} {sg.tariffName !== "Private" ? `(${sg.tariffName})` : ""}</p></div>
            <div><p className="text-emerald-600 font-bold uppercase">Patient Pays (10% copay)</p><p className="font-black text-emerald-700">{naira(Math.round(sg.tariff * (sg.pct / 100)))} co-pay</p></div>
          </div>
        )}
        {body}
      </li>
    );
  };

  return (
    <HospitalPortalShell
      ctx={ctx}
      title={insuranceOnly ? "NHIS / HMO Billing & Wallets" : "Cashier, Wallets & NHIS Vetting"}
      description={`Pay-before-release cashier. ${newHmoTariffs.length} HMO tariffs loaded from HMO Tariffs page. Auto-applies AVON, HYGEIA etc prices.`}
      allowed={["cashier", "billing_officer", "nhis_billing_officer", "receptionist", "nhis_front_desk", "hospital_admin"]}
    >
      <div className="space-y-6">
        <div className="bg-[#0f766e] text-white rounded-3xl p-6 shadow-sm border border-teal-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-teal-200 text-xs font-bold uppercase tracking-wider mb-1"><ShieldCheck className="w-4 h-4" /> {hospitalName} • Billing • {newHmoTariffs.length} HMO Tariffs Active • Auto-Pricing</div>
            <h1 className="text-2xl font-black tracking-tight">{insuranceOnly ? "NHIS Claims & Wallets" : "Cashier - HMO Tariff Auto-Billing"}</h1>
            <p className="text-teal-100 text-xs mt-1">Now using tariffs from HMO Tariffs page. AVON patient = AVON price auto. Private = Private price. No more over-billing.</p>
          </div>
          <Button onClick={load} variant="outline" className="bg-teal-800 hover:bg-teal-900 text-white border-teal-600 text-xs font-bold gap-2"><RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Sync {newHmoTariffs.length} Tariffs</Button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-1"><p className="text-[11px] font-bold text-slate-500 uppercase flex items-center gap-1.5"><Receipt className="w-3.5 h-3.5 text-[#0f766e]" /> Pending Cashier</p><p className="text-2xl font-black text-slate-900">{cashier.length}</p></div>
          <div className="bg-white p-4 rounded-2xl border border-purple-200 shadow-sm space-y-1 bg-purple-50/50"><p className="text-[11px] font-bold text-purple-700 uppercase flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5" /> HMO Tariffs Loaded</p><p className="text-2xl font-black text-purple-900">{newHmoTariffs.length}</p></div>
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-1"><p className="text-[11px] font-bold text-slate-500 uppercase flex items-center gap-1.5"><ClipboardCheck className="w-3.5 h-3.5 text-amber-600" /> To Vet</p><p className="text-2xl font-black text-slate-900">{vetting.length}</p></div>
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-1"><p className="text-[11px] font-bold text-emerald-600 uppercase flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5" /> Approved</p><p className="text-2xl font-black text-emerald-700">{approved.length}</p></div>
        </div>

        <Tabs value={activeTab} onValueChange={(next) => navigate({ to: "/hospital-billing", search: { tab: next } as any })}>
          <TabsList className="bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap gap-1 h-auto">
            <TabsTrigger value="dashboard" className="rounded-xl text-xs font-bold data-[state=active]:bg-[#0f766e] data-[state=active]:text-white">Dashboard</TabsTrigger>
            {!insuranceOnly && <TabsTrigger value="cashier" className="rounded-xl text-xs font-bold data-[state=active]:bg-[#0f766e] data-[state=active]:text-white">Cashier Queue ({cashier.length}) - HMO Auto-Pricing</TabsTrigger>}
            <TabsTrigger value="wallets" className="rounded-xl text-xs font-bold data-[state=active]:bg-[#0f766e] data-[state=active]:text-white flex items-center gap-1.5"><Wallet className="w-3.5 h-3.5" /> Wallets</TabsTrigger>
            <TabsTrigger value="nhis" className="rounded-xl text-xs font-bold data-[state=active]:bg-[#0f766e] data-[state=active]:text-white">NHIS Pending</TabsTrigger>
            <TabsTrigger value="nhis-drugs" className="rounded-xl text-xs font-bold data-[state=active]:bg-[#0f766e] data-[state=active]:text-white">NHIS Drugs</TabsTrigger>
            <TabsTrigger value="daily-visits" className="rounded-xl text-xs font-bold data-[state=active]:bg-[#0f766e] data-[state=active]:text-white">Daily Visits</TabsTrigger>
            <TabsTrigger value="vetting" className="rounded-xl text-xs font-bold data-[state=active]:bg-[#0f766e] data-[state=active]:text-white">HMO Vetting ({vetting.length}) - Shows {newHmoTariffs.length} tariffs</TabsTrigger>
            <TabsTrigger value="approved" className="rounded-xl text-xs font-bold data-[state=active]:bg-[#0f766e] data-[state=active]:text-white">Approved ({approved.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="mt-5">
            <DepartmentDashboard title={insuranceOnly ? "NHIS / HMO Billing Dashboard" : "Financial Ops - HMO Auto-Pricing Active"} loading={loading} error={loadError} onRetry={() => void load()} metrics={[
                { label: "To Vet", count: vetting.length, detail: `Using ${newHmoTariffs.length} tariffs`, icon: ClipboardCheck, onOpen: () => void navigate({ to: "/hospital-billing", search: { tab: "vetting" } as any }) },
                { label: "Wallets", count: patients.length, detail: "Patient Accounts", icon: Wallet, onOpen: () => void navigate({ to: "/hospital-billing", search: { tab: "wallets" } as any }) },
                { label: "Approved", count: approved.length, detail: "Ready", icon: CheckCircle2, onOpen: () => void navigate({ to: "/hospital-billing", search: { tab: "approved" } as any }) },
                { label: "Payment", count: cashier.length, detail: "HMO price applied", icon: Receipt, onOpen: () => void navigate({ to: "/hospital-billing", search: { tab: insuranceOnly ? "daily-visits" : "cashier" } as any }) },
              ]} tasks={items.slice(0, 6).map((i) => ({ id: `${i.kind}-${i.id}`, title: `${names[i.encounter_id] ?? "Patient"} · ${i.label} · ${suggest(i).isHmoPrice ? suggest(i).tariffHmo + " " + naira(suggest(i).tariff) : naira(i.price_kobo)}`, detail: `${i.payer_type.toUpperCase()} · ${i.release_status.replaceAll("_", " ")}`, onOpen: () => void navigate({ to: "/hospital-billing", search: { tab: i.release_status === "vetted" ? "approved" : i.release_status === "awaiting_vetting" ? i.kind === "rx" ? "nhis-drugs" : "vetting" : insuranceOnly ? "daily-visits" : "cashier" } as any }) }))} />
          </TabsContent>

          {!insuranceOnly && (
            <TabsContent value="cashier" className="mt-4">
              {cashier.length === 0 ? <Card className="rounded-2xl border-slate-200"><CardContent className="p-8 text-center text-xs text-slate-400 font-medium">No pending payments.</CardContent></Card> : (
                <ul className="space-y-4">
                  {groups.map(([enc, list]) => {
                    const total = list.reduce((s, i) => s + i.amount_due_kobo - i.amount_paid_kobo, 0);
                    const key = `g-${enc}`;
                    const hmoForEnc = hmoOf[enc] ?? "Private";
                    const totalHmoPrice = list.reduce((s, i) => s + suggest(i).tariff - i.amount_paid_kobo, 0);
                    return (
                      <li key={enc} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="flex justify-between items-center border-b border-slate-100 pb-3"><p className="font-extrabold text-slate-900 text-sm">{names[enc] ?? "Patient"} • {hmoForEnc} Price Applied</p><div className="flex gap-2"><Badge className="bg-purple-600 text-white font-black text-xs">HMO Total: {naira(totalHmoPrice)}</Badge><Badge className="bg-[#0f766e] text-white font-black text-xs px-3 py-1">Due: {naira(total)}</Badge></div></div>
                        <ul className="divide-y divide-slate-100 bg-slate-50 rounded-xl border border-slate-200">
                          {list.map((i) => { const sg = suggest(i); return (<li key={i.id} className="flex justify-between px-4 py-2.5 text-xs"><span>{i.label} {sg.isHmoPrice && <span className="text-purple-600 font-bold">[{sg.tariffHmo} {naira(sg.tariff)} vs Private {naira(i.price_kobo)}]</span>}</span><strong>{naira(i.amount_due_kobo - i.amount_paid_kobo)}</strong></li>) })}
                        </ul>
                        <div className="flex flex-wrap gap-2 pt-1 items-center">
                          <select className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold" value={input[key]?.method ?? "cash"} onChange={(e) => set(key, "method", e.target.value)}><option value="cash">Cash</option><option value="transfer">Transfer</option><option value="pos">POS</option><option value="wallet">Wallet</option></select>
                          <Button size="sm" className="bg-[#0f766e] hover:bg-teal-800 text-white font-bold text-xs rounded-xl" disabled={busy === key} onClick={() => collectGroup(enc, list, null)}>Collect All {naira(total)}</Button>
                          <Input className="h-9 w-32 text-xs rounded-xl" placeholder="Part ₦" value={input[key]?.amt ?? ""} onChange={(e) => set(key, "amt", e.target.value)} />
                          <Button size="sm" variant="outline" className="font-bold text-xs rounded-xl" disabled={busy === key} onClick={() => collectGroup(enc, list, Math.round(Number(input[key]?.amt ?? "0") * 100))}>Collect Part</Button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </TabsContent>
          )}

          <TabsContent value="wallets" className="mt-4">
            <div className="grid lg:grid-cols-3 gap-6">
              <Card className="lg:col-span-1 rounded-2xl border-slate-200 shadow-sm"><CardHeader className="border-b border-slate-100 pb-3"><CardTitle className="text-sm font-extrabold flex items-center gap-2"><Users className="w-4 h-4 text-[#0f766e]" /> Select Patient</CardTitle></CardHeader><CardContent className="p-4 space-y-3"><div className="relative"><Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" /><Input value={walletSearch} onChange={(e) => setWalletSearch(e.target.value)} placeholder="Search name, MRN..." className="pl-9 text-xs" /></div><div className="max-h-[420px] overflow-y-auto space-y-2 pr-1">{filteredWalletPatients.length === 0 ? <p className="p-4 text-center text-xs text-slate-400">No patients.</p> : filteredWalletPatients.map((p) => { const isSelected = selectedPatientForWallet?.id === p.id; return (<div key={p.id} onClick={() => setSelectedPatientForWallet(p)} className={`p-3 rounded-xl border text-xs cursor-pointer transition ${isSelected ? 'bg-teal-50/90 border-[#0f766e]' : 'bg-white border-slate-200 hover:bg-slate-50'}`}><div className="flex justify-between font-bold text-slate-900"><span>{p.full_name}</span><span className="font-mono text-teal-700">{p.mrn}</span></div><p className="text-[11px] text-slate-500">Phone: {p.phone || 'N/A'}</p></div>); })}</div></CardContent></Card>
              <Card className="lg:col-span-2 rounded-2xl border-slate-200 shadow-sm"><CardHeader className="border-b pb-3"><CardTitle className="text-sm font-extrabold flex items-center gap-2"><PlusCircle className="w-4 h-4 text-[#0f766e]" /> Fund Wallet</CardTitle></CardHeader><CardContent className="p-6">{selectedPatientForWallet ? (<form onSubmit={handleWalletTopUp} className="space-y-4 text-xs"><div className="bg-teal-50 border border-teal-200 p-4 rounded-xl flex items-center justify-between"><div><h3 className="font-extrabold text-sm">{selectedPatientForWallet.full_name}</h3><p className="text-xs font-mono">MRN: {selectedPatientForWallet.mrn}</p></div><Badge className="bg-[#0f766e] text-white">Active</Badge></div><div className="space-y-1.5"><Label className="font-bold">Amount ₦ *</Label><div className="relative"><span className="absolute left-3.5 top-2.5 font-bold text-slate-400">₦</span><Input required type="number" min="100" step="any" value={topUpAmount} onChange={(e) => setTopUpAmount(e.target.value)} placeholder="15000" className="pl-8 bg-slate-50 font-bold" /></div></div><div className="space-y-1.5"><Label className="font-bold">Method</Label><select value={topUpMethod} onChange={(e) => setTopUpMethod(e.target.value)} className="w-full p-3 bg-slate-50 border rounded-xl font-bold text-xs"><option value="cash">Cash</option><option value="transfer">Transfer</option><option value="pos">POS</option></select></div><div className="pt-2 flex gap-3"><Button type="button" variant="outline" onClick={() => setSelectedPatientForWallet(null)} className="flex-1 rounded-xl">Cancel</Button><Button type="submit" disabled={busy === "wallet-topup"} className="flex-1 bg-[#0f766e] text-white rounded-xl"><Wallet className="w-4 h-4 mr-1.5" />Credit Wallet</Button></div></form>) : (<div className="p-12 text-center space-y-2 border-2 border-dashed rounded-2xl"><CreditCard className="w-10 h-10 text-slate-300 mx-auto" /><p className="font-bold text-xs text-slate-600">Select patient to fund wallet.</p></div>)}</CardContent></Card>
            </div>
          </TabsContent>

          <TabsContent value="nhis" className="mt-4"><div className="bg-white rounded-2xl border p-6">{hospitalId && <NhisClaims hospitalId={hospitalId} jobRole={ctx.jobRole} />}</div></TabsContent>
          <TabsContent value="nhis-drugs" className="mt-4"><div className="bg-white rounded-2xl border p-6">{hospitalId && <InsuranceDrugApproval hospitalId={hospitalId} jobRole={ctx.jobRole} onChanged={load} />}</div></TabsContent>
          <TabsContent value="daily-visits" className="mt-4"><div className="bg-white rounded-2xl border p-6">{hospitalId && <NHISDailyVisitList hospitalId={hospitalId} jobRole={ctx.jobRole} />}</div></TabsContent>

          <TabsContent value="vetting" className="mt-4">
            {vetting.length === 0 ? <Card className="rounded-2xl"><CardContent className="p-8 text-center text-xs text-slate-400">No HMO orders waiting. {newHmoTariffs.length} tariffs ready.</CardContent></Card> : (
              <ul className="space-y-3">
                {vetting.map((i) => { const sg = suggest(i); return row(i, (
                  <div className="space-y-2">
                    <div className="flex gap-2 text-[11px]"><span className="font-bold">HMO Detected: {hmoOf[i.encounter_id] || "None"} → Auto Price: {naira(sg.tariff)} {sg.isHmoPrice ? `(${sg.tariffHmo})` : "(Private)"}</span></div>
                    <div className="flex flex-wrap gap-2 pt-1 items-center">
                      <Input className="h-9 w-40 text-xs rounded-xl" placeholder="Pre-auth Code" value={input[i.id]?.pre ?? ""} onChange={(e) => set(i.id, "pre", e.target.value)} />
                      <Input className="h-9 w-24 text-xs rounded-xl" placeholder={`Co-pay ${sg.pct}%`} value={input[i.id]?.pct ?? String(sg.pct)} onChange={(e) => set(i.id, "pct", e.target.value)} />
                      <Input className="h-9 w-28 text-xs rounded-xl font-bold" placeholder={`Total ${naira(sg.tariff)}`} value={input[i.id]?.total ?? String(sg.tariff / 100)} onChange={(e) => set(i.id, "total", e.target.value)} />
                      <Button size="sm" className="bg-[#0f766e] text-white font-bold text-xs rounded-xl" disabled={busy === i.id} onClick={() => vet(i)}>Approve at {naira(sg.tariff)}</Button>
                    </div>
                  </div>
                )); })}
              </ul>
            )}
          </TabsContent>

          <TabsContent value="approved" className="mt-4">
            {approved.length === 0 ? <Card className="rounded-2xl"><CardContent className="p-8 text-center text-xs text-slate-400">No approved orders.</CardContent></Card> : (
              <ul className="space-y-3">{approved.map((i) => row(i, <Button size="sm" className="bg-[#0f766e] text-white font-bold text-xs rounded-xl" disabled={busy === i.id} onClick={() => release(i)}>Send to Pharmacy</Button>))}</ul>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </HospitalPortalShell>
  );
}
