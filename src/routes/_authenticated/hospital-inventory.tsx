// @ts-nocheck
import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useHospital } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import {
  Boxes,
  Plus,
  ArrowDownToLine,
  ArrowUpFromLine,
  AlertTriangle,
  Lock,
  Building2,
  RefreshCw,
  Search,
  PackageCheck,
  TrendingUp,
  ShieldAlert,
  Store,
  StoreOff,
  Power,
  Info
} from "lucide-react";
import { CodeLookupField } from "@/components/clinical-coding-selector";
export const Route = createFileRoute("/_authenticated/hospital-inventory")({
  head: () => ({
    meta: [
      { title: "Hospital Drug Store & Inventory — D-Coramed" },
      { name: "description", content: "Hospital drug store: administrators add medicines and set prices, staff record incoming and outgoing stock, and every movement is tracked for accurate accounting." },
      { property: "og:title", content: "Hospital Drug Store & Inventory — D-Coramed" },
      { property: "og:description", content: "Drug records, prices, stock in and stock out in one place." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: HospitalInventory,
});
export type Drug = {
  id: string; name: string; code: string | null; form: string | null; strength: string | null;
  pack_unit: string; unit_price_kobo: number; cost_price_kobo: number; stock_on_hand: number;
  reorder_level: number; batch_number: string | null; expiry_date: string | null; is_active: boolean;
};
type Movement = {
  id: string; drug_id: string; direction: "in" | "out"; quantity: number; unit_value_kobo: number;
  reason: string; reference: string | null; note: string | null; created_at: string;
};
export const naira = (kobo: number) =>
  `₦${(kobo / 100).toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const REASONS_IN = ["purchase", "return", "donation", "opening_balance", "adjustment"];
const REASONS_OUT = ["dispensed", "ward_issue", "damaged", "expired", "theft_loss", "adjustment"];
const STORE_SETTING_KEY = "use_store_for_drugs";
const STORE_SETTING_LOCAL_KEY = "dcoramed_use_store_for_drugs";
const emptyDrug = {
  name: "", code: "", form: "", strength: "", pack_unit: "unit",
  price: "", cost: "", reorder: "", batch: "", expiry: "",
};
function HospitalInventory() {
  const ctx = useHospital();
  const { user } = useAuth();
  const hospitalId = ctx.hospital?.id ?? null;
  const hospitalName = ctx.hospital?.name ?? "D-CoRaMed Hospital";
  const isAdmin = ctx.jobRole === "hospital_admin" || ctx.isOwner;
  const [drugs, setDrugs] = useState<Drug[]>([]);
  const [moves, setMoves] = useState<Movement[]>([]);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ ...emptyDrug });
  const [editing, setEditing] = useState<Record<string, { price: string; cost: string }>>({});
  const [movement, setMovement] = useState<Record<string, { qty: string; reason: string; ref: string }>>({});
  const [who, setWho] = useState<{ code: string; name: string } | null>(null);
  const [useStoreForDrugs, setUseStoreForDrugs] = useState(true);
  const [storeSettingLoading, setStoreSettingLoading] = useState(true);
  const [storeSettingSaving, setStoreSettingSaving] = useState(false);
  const loadStoreSetting = useCallback(async () => {
    setStoreSettingLoading(true);
    try {
      const local = typeof window !== "undefined" ? window.localStorage.getItem(STORE_SETTING_LOCAL_KEY) : null;
      if (local !== null) {
        setUseStoreForDrugs(local === "true");
      }
      if (!hospitalId) { setStoreSettingLoading(false); return; }
      try {
        const { data } = await supabase.from("hospital_settings").select("setting_value").eq("hospital_id", hospitalId).eq("setting_key", STORE_SETTING_KEY).maybeSingle();
        if (data && data.setting_value !== null && data.setting_value !== undefined) {
          const val = String(data.setting_value).toLowerCase() === "true" || data.setting_value === true || data.setting_value === 1;
          setUseStoreForDrugs(val);
          try { window.localStorage.setItem(STORE_SETTING_LOCAL_KEY, val ? "true" : "false"); } catch {}
        }
      } catch {}
      try {
        const { data } = await supabase.from("hospital_inventory_settings").select("use_store_for_drugs").eq("hospital_id", hospitalId).maybeSingle();
        if (data && data.use_store_for_drugs !== null && data.use_store_for_drugs !== undefined) {
          setUseStoreForDrugs(Boolean(data.use_store_for_drugs));
          try { window.localStorage.setItem(STORE_SETTING_LOCAL_KEY, data.use_store_for_drugs ? "true" : "false"); } catch {}
        }
      } catch {}
    } finally {
      setStoreSettingLoading(false);
    }
  }, [hospitalId]);
  const saveStoreSetting = useCallback(async (next: boolean) => {
    setUseStoreForDrugs(next);
    setStoreSettingSaving(true);
    try { window.localStorage.setItem(STORE_SETTING_LOCAL_KEY, next ? "true" : "false"); } catch {}
    if (hospitalId) {
      try {
        const { error } = await supabase.from("hospital_settings").upsert({ hospital_id: hospitalId, setting_key: STORE_SETTING_KEY, setting_value: next ? "true" : "false", updated_by: user?.id ?? null, updated_at: new Date().toISOString() } as never, { onConflict: "hospital_id,setting_key" });
        if (error) { throw error; }
      } catch {}
      try {
        const { data: existing } = await supabase.from("hospital_inventory_settings").select("id").eq("hospital_id", hospitalId).maybeSingle();
        if (existing && existing.id) {
          await supabase.from("hospital_inventory_settings").update({ use_store_for_drugs: next, updated_at: new Date().toISOString(), updated_by: user?.id ?? null } as never).eq("hospital_id", hospitalId);
        } else {
          await supabase.from("hospital_inventory_settings").insert({ hospital_id: hospitalId, use_store_for_drugs: next, created_by: user?.id ?? null } as never);
        }
      } catch {}
    }
    setStoreSettingSaving(false);
    toast.success(next ? "Store turned ON — Pharmacy vetting will now record and deduct from store stock." : "Store turned OFF — Pharmacy vetting will NOT record or deduct from store stock.");
  }, [hospitalId, user?.id]);
  const load = useCallback(async () => {
    if (!hospitalId) return;
    setLoading(true);
    const [{ data: d }, { data: m }] = await Promise.all([
      supabase.from("hospital_drugs")
        .select("id, name, code, form, strength, pack_unit, unit_price_kobo, cost_price_kobo, stock_on_hand, reorder_level, batch_number, expiry_date, is_active")
        .eq("hospital_id", hospitalId).order("name"),
      supabase.from("hospital_stock_movements")
        .select("id, drug_id, direction, quantity, unit_value_kobo, reason, reference, note, created_at")
        .eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(200),
    ]);
    setDrugs((d ?? []) as Drug[]);
    setMoves((m ?? []) as Movement[]);
    setLoading(false);
  }, [hospitalId]);
  useEffect(() => { void load(); }, [load]);
  useEffect(() => { void loadStoreSetting(); }, [loadStoreSetting]);
  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return drugs;
    return drugs.filter((d) => `${d.name} ${d.code ?? ""} ${d.strength ?? ""} ${d.batch_number ?? ""}`.toLowerCase().includes(t));
  }, [drugs, q]);
  const lowStock = drugs.filter((d) => d.stock_on_hand <= d.reorder_level);
  const expiring = drugs.filter((d) => d.expiry_date && new Date(d.expiry_date).getTime() - Date.now() < 90 * 86400000);
  const stockValueCost = drugs.reduce((s, d) => s + d.stock_on_hand * d.cost_price_kobo, 0);
  const stockValueSale = drugs.reduce((s, d) => s + d.stock_on_hand * d.unit_price_kobo, 0);
  async function addDrug() {
    if (!hospitalId) return;
    if (!form.name.trim()) { toast.error("Enter the medicine name"); return; }
    setBusy(true);
    const { error } = await supabase.from("hospital_drugs").insert({
      hospital_id: hospitalId,
      name: form.name.trim(),
      code: form.code.trim() || null,
      form: form.form.trim() || null,
      strength: form.strength.trim() || null,
      pack_unit: form.pack_unit.trim() || "unit",
      unit_price_kobo: Math.max(0, Math.round(Number(form.price || 0) * 100)),
      cost_price_kobo: Math.max(0, Math.round(Number(form.cost || 0) * 100)),
      reorder_level: Math.max(0, Number(form.reorder || 0)),
      batch_number: form.batch.trim() || null,
      expiry_date: form.expiry || null,
      who_code: who?.code ?? null,
      who_code_label: who?.name ?? null,
      created_by: user?.id ?? null,
    } as never);
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    setForm({ ...emptyDrug });
    setWho(null);
    toast.success("Medicine added to store successfully");
    await load();
  }
  async function savePrices(d: Drug) {
    if (!hospitalId) return;
    const edit = editing[d.id];
    if (!edit) return;
    const price = edit.price === "" ? d.unit_price_kobo : Math.round(Number(edit.price) * 100);
    const cost = edit.cost === "" ? d.cost_price_kobo : Math.round(Number(edit.cost) * 100);
    if (!Number.isFinite(price) || !Number.isFinite(cost) || price < 0 || cost < 0) { toast.error("Enter a valid amount"); return; }
    const { error } = await supabase.from("hospital_drugs")
      .update({ unit_price_kobo: price, cost_price_kobo: cost }).eq("id", d.id).eq("hospital_id", hospitalId);
    if (error) { toast.error(error.message); return; }
    setEditing((p) => { const n = { ...p }; delete n[d.id]; return n; });
    toast.success("Price updated successfully");
    await load();
  }
  async function toggleActive(d: Drug) {
    if (!hospitalId) return;
    const { error } = await supabase.from("hospital_drugs").update({ is_active: !d.is_active }).eq("id", d.id).eq("hospital_id", hospitalId);
    if (error) { toast.error(error.message); return; }
    toast.success(d.is_active ? "Medicine deactivated" : "Medicine reactivated");
    await load();
  }
  async function record(d: Drug, direction: "in" | "out") {
    if (!hospitalId) return;
    const entry = movement[d.id] ?? { qty: "", reason: "", ref: "" };
    const qty = Number(entry.qty);
    if (!Number.isFinite(qty) || qty <= 0) { toast.error("Enter how many units"); return; }
    const reason = entry.reason || (direction === "in" ? "purchase" : "dispensed");
    if (direction === "out" && !useStoreForDrugs) {
      toast.error("Store is OFF — stock movements for dispensing are paused. Turn ON Use Store for Drugs to record stock out.");
      return;
    }
    const { error } = await supabase.from("hospital_stock_movements").insert({
      hospital_id: hospitalId,
      drug_id: d.id,
      direction,
      quantity: Math.round(qty),
      unit_value_kobo: direction === "in" ? d.cost_price_kobo : d.unit_price_kobo,
      reason,
      reference: entry.ref.trim() || null,
      recorded_by: user?.id ?? null,
    });
    if (error) { toast.error(error.message); return; }
    setMovement((p) => ({ ...p, [d.id]: { qty: "", reason: "", ref: "" } }));
    toast.success(direction === "in" ? "Stock received recorded" : "Stock issued out recorded");
    await load();
  }
  const drugName = (id: string) => drugs.find((d) => d.id === id)?.name ?? "Item";
  return (
    <HospitalPortalShell
      ctx={ctx}
      title="Drug Store & Inventory Matrix"
      description="Hospital formulary management, pricing controls, stock tracking, and inventory movement audit logs."
      allowed={["pharmacist", "accountant", "cashier", "records_officer", "nurse", "doctor", "hospital_admin"]}
    >
      <div className="space-y-6">
        <div className="bg-[#0056D2] text-white rounded-3xl p-6 shadow-sm border border-[#0056D2] flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-blue-100 text-xs font-bold uppercase tracking-wider mb-1">
              <Building2 className="w-4 h-4" /> {hospitalName} • Pharmacy & Inventory Store
            </div>
            <h1 className="text-2xl font-black tracking-tight">Pharmaceutical Store & Stock Logistics</h1>
            <p className="text-blue-50 text-xs mt-1">
              Track medicine inventory, manage formulary pricing, audit stock movements, and monitor low-stock thresholds.
            </p>
          </div>
          <Button onClick={load} variant="outline" className="bg-[#0056D2] hover:bg-[#0056D2] text-white border-blue-600 text-xs font-bold gap-2">
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh Inventory
          </Button>
        </div>
        <Card className={`rounded-3xl border-2 shadow-sm ${useStoreForDrugs ? "border-emerald-300 bg-emerald-50/60" : "border-amber-300 bg-amber-50"}`}>
          <CardContent className="p-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-white ${useStoreForDrugs ? "bg-emerald-600" : "bg-amber-600"}`}>
                  {useStoreForDrugs ? <Store className="h-6 w-6" /> : <StoreOff className="h-6 w-6" />}
                </div>
                <div>
                  <p className="font-black text-slate-900 text- flex flex-wrap items-center gap-2">
                    Use Store for Drugs
                    {useStoreForDrugs ? <Badge className="bg-emerald-600 text-white text- font-black">STORE ON</Badge> : <Badge className="bg-amber-600 text-white text- font-black">STORE OFF</Badge>}
                    {storeSettingSaving && <span className="text- font-bold text-slate-500">Saving...</span>}
                  </p>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed max-w-2xl">
                    {useStoreForDrugs
                      ? "ON — Pharmacy vetting WILL record and use store stock. When pharmacy accepts / dispenses a prescription, stock will be deducted and a Stock Out movement will be created."
                      : "OFF — Pharmacy vetting will NOT record or use store stock. Pharmacy can still vet / accept / cancel prescriptions, but no stock will be deducted and no automatic Stock Out movement will be created."}
                  </p>
                  <p className="text- text-slate-500 mt-1 flex items-start gap-1"><Info className="w-3.5 h-3.5 mt-0.5 shrink-0" /> This setting is optional and hospital-wide. Manual Stock In / Stock Out below still works when you record it yourself. Only automatic vetting deduction follows this switch.</p>
                </div>
              </div>
              <div className="flex flex-col items-stretch md:items-end gap-2 shrink-0">
                <div className="flex items-center gap-2">
                  <span className={`text- font-black ${useStoreForDrugs ? "text-slate-400" : "text-amber-700"}`}>OFF</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={useStoreForDrugs}
                    aria-label="Use store for drugs"
                    disabled={!isAdmin || storeSettingLoading || storeSettingSaving}
                    onClick={() => { if (isAdmin) { void saveStoreSetting(!useStoreForDrugs); } }}
                    className={`relative h-9 w- rounded-full transition-colors shrink-0 ${useStoreForDrugs ? "bg-emerald-600" : "bg-slate-300"} ${!isAdmin ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
                  >
                    <span className={`absolute top-1 h-7 w-7 rounded-full bg-white shadow flex items-center justify-center transition-all ${useStoreForDrugs ? "left-" : "left-1"}`}>
                      <Power className={`w-4 h-4 ${useStoreForDrugs ? "text-emerald-600" : "text-slate-500"}`} />
                    </span>
                  </button>
                  <span className={`text- font-black ${useStoreForDrugs ? "text-emerald-700" : "text-slate-400"}`}>ON</span>
                </div>
                <Button
                  size="sm"
                  disabled={!isAdmin || storeSettingSaving}
                  onClick={() => { void saveStoreSetting(!useStoreForDrugs); }}
                  className={`rounded-full h-9 px-4 text-xs font-black ${useStoreForDrugs ? "bg-amber-600 hover:bg-amber-700 text-white" : "bg-emerald-600 hover:bg-emerald-700 text-white"}`}
                >
                  {storeSettingSaving ? "Saving..." : useStoreForDrugs ? "Turn Store OFF" : "Turn Store ON"}
                </Button>
                {!isAdmin && <p className="text- text-slate-500 text-right max-w-">Only hospital admin / owner can change this setting.</p>}
                {storeSettingLoading && <p className="text- text-slate-500">Loading setting...</p>}
              </div>
            </div>
          </CardContent>
        </Card>
        {!useStoreForDrugs && (
          <Card className="rounded-2xl border-amber-300 bg-amber-50 shadow-sm">
            <CardContent className="flex gap-3 p-4 text-xs text-amber-900">
              <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600 mt-0.5" />
              <p><span className="font-extrabold">Store is OFF.</span> Pharmacy vetting will NOT deduct stock or create automatic Stock Out movements. Prescriptions can still be vetted, accepted and cancelled. Turn the switch above ON when you want vetting to use the store again.</p>
            </CardContent>
          </Card>
        )}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Stat label="Medicines on File" value={String(drugs.length)} icon={Boxes} color="text-[#0056D2]" bg="bg-blue-50 border-blue-100" />
          <Stat label="Stock Value (Cost Price)" value={naira(stockValueCost)} icon={PackageCheck} color="text-blue-700" bg="bg-blue-50 border-blue-200" />
          <Stat label="Stock Value (Selling Price)" value={naira(stockValueSale)} icon={TrendingUp} color="text-[#0056D2]" bg="bg-blue-50 border-blue-100" />
          <Stat label="Need Restocking" value={String(lowStock.length)} icon={ShieldAlert} tone={lowStock.length ? "warn" : undefined} color="text-amber-700" bg="bg-amber-50 border-amber-200" />
        </div>
        {(lowStock.length > 0 || expiring.length > 0) && (
          <Card className="rounded-2xl border-amber-200 bg-amber-50/60 shadow-sm">
            <CardContent className="flex gap-3 p-5 text-xs text-amber-900">
              <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600 mt-0.5" />
              <div className="space-y-1">
                {lowStock.length > 0 && (
                  <p><span className="font-extrabold">{lowStock.length} medicine(s) at or below reorder level:</span>{" "}
                    {lowStock.slice(0, 6).map((d) => d.name).join(", ")}</p>
                )}
                {expiring.length > 0 && (
                  <p><span className="font-extrabold">{expiring.length} batch(es) expiring within 90 days:</span>{" "}
                    {expiring.slice(0, 6).map((d) => `${d.name}${d.batch_number ? ` (${d.batch_number})` : ""}`).join(", ")}</p>
                )}
              </div>
            </CardContent>
          </Card>
        )}
        <Tabs defaultValue="stock" className="space-y-6">
          <TabsList className="bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm flex gap-1 h-auto">
            <TabsTrigger value="stock" className="rounded-xl text-xs font-bold data-[state=active]:bg-[#0056D2] data-[state=active]:text-white">Medicines & Stock</TabsTrigger>
            <TabsTrigger value="movements" className="rounded-xl text-xs font-bold data-[state=active]:bg-[#0056D2] data-[state=active]:text-white">Stock Movement Audit Log</TabsTrigger>
          </TabsList>
          <TabsContent value="stock" className="space-y-6 pt-2">
            {isAdmin ? (
              <Card className="rounded-2xl border-slate-200 shadow-sm">
                <CardHeader className="border-b border-slate-100 pb-3">
                  <CardTitle className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                    <Plus className="h-4 w-4 text-[#0056D2]" /> Add New Medicine to Formulary
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="grid gap-4 md:grid-cols-4 text-xs">
                    <div className="md:col-span-2 space-y-1.5">
                      <Label className="font-bold">Medicine Name *</Label>
                      <Input placeholder="e.g. Paracetamol" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="bg-slate-50" />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="font-bold">Code / NAFDAC No.</Label>
                      <Input placeholder="e.g. A4-1234" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} className="bg-slate-50 font-mono" />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="font-bold">Form</Label>
                      <Input placeholder="Tablet, Syrup, Injection..." value={form.form} onChange={(e) => setForm({ ...form, form: e.target.value })} className="bg-slate-50" />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="font-bold">Strength</Label>
                      <Input placeholder="500mg, 50ml..." value={form.strength} onChange={(e) => setForm({ ...form, strength: e.target.value })} className="bg-slate-50 font-mono" />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="font-bold">Pack Unit</Label>
                      <Input placeholder="Tablet, Bottle, Vial..." value={form.pack_unit} onChange={(e) => setForm({ ...form, pack_unit: e.target.value })} className="bg-slate-50" />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="font-bold">Selling Price (₦)</Label>
                      <Input inputMode="decimal" placeholder="0.00" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="bg-slate-50 font-mono" />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="font-bold">Cost Price (₦)</Label>
                      <Input inputMode="decimal" placeholder="0.00" value={form.cost} onChange={(e) => setForm({ ...form, cost: e.target.value })} className="bg-slate-50 font-mono" />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="font-bold">Reorder Level</Label>
                      <Input type="number" placeholder="10" value={form.reorder} onChange={(e) => setForm({ ...form, reorder: e.target.value })} className="bg-slate-50 font-mono" />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="font-bold">Batch Number</Label>
                      <Input placeholder="BATCH-001" value={form.batch} onChange={(e) => setForm({ ...form, batch: e.target.value })} className="bg-slate-50 font-mono" />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="font-bold">Expiry Date</Label>
                      <Input type="date" value={form.expiry} onChange={(e) => setForm({ ...form, expiry: e.target.value })} className="bg-slate-50 font-mono" />
                    </div>
                    <div className="md:col-span-2 space-y-1.5">
                      <CodeLookupField
                        label="Official Medicine Code (Optional)"
                        kind="medication"
                        value={who}
                        onPick={setWho}
                      />
                    </div>
                    <div className="md:col-span-2 flex items-end">
                      <Button onClick={addDrug} disabled={busy} className="w-full bg-[#0056D2] hover:bg-[#0056D2] text-white font-bold h-10 rounded-xl shadow-md">
                        Add Medicine to Inventory
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card className="rounded-2xl border-slate-200 shadow-sm bg-slate-50">
                <CardContent className="flex items-center gap-3 p-4 text-xs text-slate-600">
                  <Lock className="h-4 w-4 text-[#0056D2]" />
                  Only hospital administrators can add medicines or change prices. You can record incoming and outgoing stock movements below.
                </CardContent>
              </Card>
            )}
            <div className="flex items-center gap-3">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <Input placeholder="Search medicines by name, code, strength, or batch..." value={q} onChange={(e) => setQ(e.target.value)} className="pl-9 text-xs bg-white" />
              </div>
            </div>
            {filtered.length === 0 ? (
              <Card className="rounded-2xl border-slate-200 shadow-sm"><CardContent className="p-12 text-center text-xs text-slate-400">No medicines found in inventory.</CardContent></Card>
            ) : null}
            <div className="space-y-3">
              {filtered.map((d) => {
                const edit = editing[d.id];
                const mv = movement[d.id] ?? { qty: "", reason: "", ref: "" };
                const isLow = d.stock_on_hand <= d.reorder_level;
                return (
                  <Card key={d.id} className={`rounded-2xl border transition shadow-sm bg-white ${isLow ? 'border-amber-300 bg-amber-50/20' : 'border-slate-200'}`}>
                    <CardContent className="space-y-4 p-5 text-xs">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1">
                          <p className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
                            {d.name} {d.strength ?? ""} <span className="font-normal text-slate-500">{d.form ?? ""}</span>
                            {!d.is_active ? <Badge variant="outline" className="text- bg-slate-100 text-slate-600">Inactive</Badge> : null}
                            {isLow ? <Badge className="text- bg-amber-100 text-amber-800 border-amber-200 font-bold">Low Stock</Badge> : null}
                          </p>
                          <p className="text- text-slate-500 font-mono">
                            {[d.code, d.batch_number ? `Batch: ${d.batch_number}` : null, d.expiry_date ? `Expires: ${new Date(d.expiry_date).toLocaleDateString()}` : null]
                              .filter(Boolean).join(" · ") || "—"}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-xl font-black text-slate-900">{d.stock_on_hand} <span className="text-xs font-bold text-slate-500">{d.pack_unit}(s)</span></p>
                          <p className="text- text-slate-500">Selling: <span className="font-bold text-slate-800">{naira(d.unit_price_kobo)}</span> · Cost: <span className="font-bold text-slate-800">{naira(d.cost_price_kobo)}</span></p>
                        </div>
                      </div>
                      {isAdmin ? (
                        <div className="flex flex-wrap items-center gap-2 rounded-xl bg-slate-50 p-3 border border-slate-200">
                          <Input className="w-32 bg-white font-mono" inputMode="decimal" placeholder={`Price ₦${(d.unit_price_kobo / 100).toFixed(2)}`}
                            value={edit?.price ?? ""} onChange={(e) => setEditing({ ...editing, [d.id]: { price: e.target.value, cost: edit?.cost ?? "" } })} />
                          <Input className="w-32 bg-white font-mono" inputMode="decimal" placeholder={`Cost ₦${(d.cost_price_kobo / 100).toFixed(2)}`}
                            value={edit?.cost ?? ""} onChange={(e) => setEditing({ ...editing, [d.id]: { price: edit?.price ?? "", cost: e.target.value } })} />
                          <Button size="sm" variant="outline" className="rounded-xl border-slate-200 font-bold h-9" disabled={!edit} onClick={() => savePrices(d)}>Save Price</Button>
                          <Button size="sm" variant="ghost" className="rounded-xl font-bold text-slate-600 h-9 ml-auto" onClick={() => toggleActive(d)}>{d.is_active ? "Deactivate" : "Reactivate"}</Button>
                        </div>
                      ) : null}
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <Input className="w-24 bg-slate-50 font-mono" type="number" placeholder="Qty" value={mv.qty}
                          onChange={(e) => setMovement({ ...movement, [d.id]: { ...mv, qty: e.target.value } })} />
                        <select
                          className="h-9 rounded-xl border border-slate-200 bg-slate-50 px-3 font-bold"
                          value={mv.reason}
                          onChange={(e) => setMovement({ ...movement, [d.id]: { ...mv, reason: e.target.value } })}
                        >
                          <option value="">Reason…</option>
                          {[...REASONS_IN, ...REASONS_OUT].filter((r, i, a) => a.indexOf(r) === i).map((r) => (
                            <option key={r} value={r}>{r.replace(/_/g, " ")}</option>
                          ))}
                        </select>
                        <Input className="w-44 bg-slate-50" placeholder="Supplier / Patient Ref" value={mv.ref}
                          onChange={(e) => setMovement({ ...movement, [d.id]: { ...mv, ref: e.target.value } })} />
                        <Button size="sm" variant="outline" className="rounded-xl border-slate-200 font-bold h-9 ml-auto" onClick={() => record(d, "in")}>
                          <ArrowDownToLine className="h-3.5 w-3.5 mr-1 text-[#0056D2]" /> Stock In
                        </Button>
                        <Button size="sm" variant="outline" className="rounded-xl border-slate-200 font-bold h-9" disabled={!useStoreForDrugs} title={useStoreForDrugs ? "Record stock out" : "Store is OFF — turn ON Use Store for Drugs to record stock out"} onClick={() => record(d, "out")}>
                          <ArrowUpFromLine className="h-3.5 w-3.5 mr-1 text-amber-700" /> Stock Out
                        </Button>
                      </div>
                      {!useStoreForDrugs && <p className="text- text-amber-700 font-bold">Store is OFF — automatic vetting deduction is paused. Manual Stock Out is also paused while OFF.</p>}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>
          <TabsContent value="movements" className="pt-2">
            <Card className="rounded-2xl border-slate-200 shadow-sm bg-white">
              <CardHeader className="border-b border-slate-100 pb-3">
                <CardTitle className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                  <Boxes className="h-4 w-4 text-[#0056D2]" /> Last 200 Stock Movements Audit Trail
                </CardTitle>
              </CardHeader>
              <CardContent className="overflow-x-auto p-0">
                <table className="w-full min-w- text-xs">
                  <thead className="bg-slate-50 text- uppercase tracking-wider font-extrabold text-slate-500 border-b border-slate-100">
                    <tr>
                      <th className="px-4 py-3 text-left">Date</th>
                      <th className="px-4 py-3 text-left">Medicine</th>
                      <th className="px-4 py-3 text-left">Direction</th>
                      <th className="px-4 py-3 text-right">Quantity</th>
                      <th className="px-4 py-3 text-right">Total Value</th>
                      <th className="px-4 py-3 text-left">Reason</th>
                      <th className="px-4 py-3 text-left">Reference</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {moves.length === 0 ? (
                      <tr><td colSpan={7} className="px-4 py-12 text-center text-slate-400">No stock movements recorded yet.</td></tr>
                    ) : moves.map((m) => (
                      <tr key={m.id} className="hover:bg-slate-50/50">
                        <td className="px-4 py-3 text-slate-500 font-mono">{new Date(m.created_at).toLocaleString()}</td>
                        <td className="px-4 py-3 font-bold text-slate-900">{drugName(m.drug_id)}</td>
                        <td className="px-4 py-3">
                          <Badge variant={m.direction === "in" ? "secondary" : "outline"} className={m.direction === "in" ? "bg-blue-50 text-[#0056D2] font-bold" : "bg-slate-100 text-slate-700 font-bold"}>
                            {m.direction === "in" ? "Incoming" : "Outgoing"}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-bold text-slate-900">{m.quantity}</td>
                        <td className="px-4 py-3 text-right font-mono font-bold text-slate-900">{naira(m.quantity * m.unit_value_kobo)}</td>
                        <td className="px-4 py-3 capitalize text-slate-600">{m.reason.replace(/_/g, " ")}</td>
                        <td className="px-4 py-3 text-slate-500 font-mono">{m.reference ?? "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </HospitalPortalShell>
  );
}
function Stat({ label, value, tone, icon: Icon, color, bg }: { label: string; value: string; tone?: "warn"; icon: any; color: string; bg: string }) {
  return (
    <Card className={`rounded-2xl border shadow-sm bg-white ${tone === "warn" ? "border-amber-300 bg-amber-50/20" : "border-slate-200"}`}>
      <CardContent className="p-5 flex items-center justify-between">
        <div>
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wide">{label}</p>
          <p className="mt-1 text-2xl font-black text-slate-900">{value}</p>
        </div>
        <div className={`grid h-12 w-12 place-items-center rounded-2xl border ${bg}`}>
          <Icon className={`h-6 w-6 ${color}`} />
        </div>
      </CardContent>
    </Card>
  );
}
