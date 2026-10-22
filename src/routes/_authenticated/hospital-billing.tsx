import { createFileRoute, useLocation, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useHospital } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { NhisClaims } from "@/components/hospital/nhis-claims";
import { NHISDailyVisitList } from "@/components/billing/NHISDailyVisitList";
import { InsuranceDrugApproval } from "@/components/hospital/insurance-drug-approval";
import { canSeeHospitalPayer, isInsuranceDesk } from "@/lib/hospital-payer-access";
import { DepartmentDashboard } from "@/components/hospital/department-dashboard";
import { ClipboardCheck, Pill, CheckCircle2, Receipt } from "lucide-react";

export const Route = createFileRoute("/_authenticated/hospital-billing")({
  head: () => ({
    meta: [
      { title: "Cashier & NHIS Vetting Desk — D-Coramed" },
      { name: "description", content: "Collect payment for lab, scan and pharmacy orders, and vet HMO/NHIS orders with co-pay and pre-authorization codes before they reach departments." },
      { property: "og:title", content: "Cashier & NHIS Vetting Desk — D-Coramed" },
      { property: "og:description", content: "Pay-before-release cashier queue and NHIS billing vetting." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: BillingDesk,
});

type Item = {
  kind: "diagnostic" | "rx" | "oxygen"; id: string; encounter_id: string; label: string; release_status: string;
  amount_due_kobo: number; amount_paid_kobo: number; price_kobo: number; payer_type: string;
};
const naira = (k: number) => `₦${(k / 100).toLocaleString("en-NG", { minimumFractionDigits: 2 })}`;

function BillingDesk() {
  const ctx = useHospital();
  const hospitalId = ctx.hospital?.id ?? null;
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

  const searchTab = typeof location.search === "string"
    ? new URLSearchParams(location.search).get("tab")
    : (location.search as Record<string, string | undefined> | undefined)?.tab;

  const defaultTab = "dashboard";
  const activeTab = (insuranceOnly && searchTab === "cashier" ? defaultTab : searchTab ?? defaultTab) as "cashier" | "nhis" | "nhis-drugs" | "daily-visits" | "vetting" | "approved" | "pending" | "rejected";

  const load = useCallback(async () => {
    if (!hospitalId) return;
    const [{ data: dx, error: dxError }, { data: rx, error: rxError }, { data: ox, error: oxError }] = await Promise.all([
      supabase.from("hospital_diagnostic_orders").select("id, encounter_id, order_kind, tests, release_status, amount_due_kobo, amount_paid_kobo, price_kobo, payer_type")
        .eq("hospital_id", hospitalId).in("release_status", ["awaiting_vetting", "awaiting_payment"]).order("created_at"),
      supabase.from("hospital_prescriptions").select("id, encounter_id, medication, quantity, unit_price_kobo, release_status, amount_due_kobo, amount_paid_kobo, payer_type")
        .eq("hospital_id", hospitalId).in("release_status", ["awaiting_vetting", "vetted", "awaiting_payment", "partial"]).order("created_at"),
      supabase.from("hospital_oxygen_orders").select("id, encounter_id, hospital_patient_id, hours, amount_due_kobo, amount_paid_kobo, total_kobo, copay_percent")
        .eq("hospital_id", hospitalId).eq("billing_status", "awaiting_payment").order("created_at"),
    ]);
    setLoading(false);
    if (dxError || rxError || oxError) { setLoadError("Could not load billing requests."); return; }
    setLoadError(null);
    const list: Item[] = [
      ...(dx ?? []).map((d) => ({ kind: "diagnostic" as const, id: d.id, encounter_id: d.encounter_id,
        label: `${d.order_kind === "radiology" ? "Radiology" : "Lab"}: ${d.tests.join(", ")}`, release_status: d.release_status,
        amount_due_kobo: d.amount_due_kobo, amount_paid_kobo: d.amount_paid_kobo, price_kobo: d.price_kobo ?? 0, payer_type: d.payer_type })),
      ...(rx ?? []).map((r) => ({ kind: "rx" as const, id: r.id, encounter_id: r.encounter_id,
        label: `Pharmacy: ${r.medication}${r.quantity ? ` × ${r.quantity}` : ""}`, release_status: r.release_status,
        amount_due_kobo: r.amount_due_kobo, amount_paid_kobo: r.amount_paid_kobo, price_kobo: (r.unit_price_kobo ?? 0) * (r.quantity ?? 1), payer_type: r.payer_type })),
      ...((ox ?? []) as any[]).map((o) => ({ kind: "oxygen" as const, id: o.id, encounter_id: o.encounter_id ?? `pt-${o.hospital_patient_id}`,
        label: `Oxygen: ${o.hours ?? 0} h`, release_status: "awaiting_payment",
        amount_due_kobo: o.amount_due_kobo ?? 0, amount_paid_kobo: o.amount_paid_kobo ?? 0, price_kobo: o.total_kobo ?? 0, payer_type: Number(o.copay_percent) > 0 ? "hmo" : "private" })),
    ];
    const encIds = Array.from(new Set(list.map((i) => i.encounter_id).filter((x) => !x.startsWith("pt-"))));
    if (!encIds.length) { setItems(insuranceOnly ? [] : list); return; }
    const { data: encs } = await supabase.from("hospital_encounters").select("id, payer_type, patient:hospital_patients(full_name, mrn, hmo_provider, hmo_enrollee_id)").eq("hospital_id", hospitalId).in("id", encIds);
    const scoped = list.map((item) => item.kind === "oxygen" ? { ...item, payer_type: (encs ?? []).find((e) => e.id === item.encounter_id)?.payer_type ?? item.payer_type } : item);
    setItems(scoped.filter((item) => canSeeHospitalPayer(ctx.jobRole, item.payer_type) && (!insuranceOnly || (encs ?? []).some((e) => e.id === item.encounter_id && canSeeHospitalPayer(ctx.jobRole, e.payer_type)))));
    const map: Record<string, string> = {};
    const hm: Record<string, string> = {};
    for (const e of (encs ?? []) as unknown as { id: string; patient: { hmo_provider: string | null } | null }[]) if (e.patient?.hmo_provider) hm[e.id] = e.patient.hmo_provider;
    setHmoOf(hm);
    const [{ data: hl }, { data: tl }] = await Promise.all([
      supabase.from("hospital_hmos").select("id, name, default_copay_percent").eq("hospital_id", hospitalId),
      supabase.from("hospital_hmo_tariffs").select("hmo_id, item_name, amount_kobo").eq("hospital_id", hospitalId),
    ]);
    setHmoCfg(hl ?? []); setTariffs(tl ?? []);
    for (const e of (encs ?? []) as unknown as { id: string; patient: { full_name: string; mrn: string; hmo_provider: string | null; hmo_enrollee_id: string | null } | null }[]) {
      const p = e.patient;
      map[e.id] = p ? `${p.full_name} · ${p.mrn}${p.hmo_provider ? ` · ${p.hmo_provider} ${p.hmo_enrollee_id ?? ""}` : ""}` : "Patient";
    }
    setNames(map);
  }, [hospitalId, insuranceOnly, ctx.jobRole]);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    if (!hospitalId) return;
    const ch = supabase.channel(`billing-${hospitalId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "hospital_diagnostic_orders", filter: `hospital_id=eq.${hospitalId}` }, () => void load())
      .on("postgres_changes", { event: "*", schema: "public", table: "hospital_prescriptions", filter: `hospital_id=eq.${hospitalId}` }, () => void load())
      .on("postgres_changes", { event: "*", schema: "public", table: "hospital_oxygen_orders", filter: `hospital_id=eq.${hospitalId}` }, () => void load())
      .subscribe();
    return () => { void supabase.removeChannel(ch); };
  }, [hospitalId, load]);

  const set = (id: string, k: string, v: string) => setInput((s) => ({ ...s, [id]: { ...s[id], [k]: v } }));

  function suggest(i: Item) {
    const h = hmoCfg.find((x) => x.name.toLowerCase() === (hmoOf[i.encounter_id] ?? "").toLowerCase());
    const name = i.label.replace(/^[^:]+:\s*/, "").replace(/\s×.*$/, "").toLowerCase();
    const t = h ? tariffs.filter((x) => x.hmo_id === h.id && name.includes(x.item_name.toLowerCase())).reduce((s, x) => s + x.amount_kobo, 0) : 0;
    return { pct: h?.default_copay_percent ?? 0, tariff: t || i.price_kobo };
  }

  async function vet(i: Item) {
    const f = input[i.id] ?? {};
    const sg = suggest(i);
    const pct = Number(f.pct ?? String(sg.pct));
    const total = Math.round(Number(f.total ?? String(sg.tariff / 100)) * 100);
    if (!Number.isFinite(pct) || pct < 0 || pct > 100) return toast.error("Co-pay must be 0–100%");
    setBusy(i.id);
    const { error } = await supabase.rpc("hms_vet_order", {
      _kind: i.kind === "rx" ? "rx" : "diagnostic", _order_id: i.id, _preauth: f.pre ?? "", _copay_percent: pct, _total_kobo: Number.isFinite(total) ? total : 0,
    });
    setBusy(null);
    if (error) return toast.error(error.message);
    toast.success(i.kind === "rx" ? "Approved — billing officer / front desk will send it on" : pct > 0 ? "Vetted — co-pay sent to cashier" : "Vetted — released to department");
    void load();
  }

  async function collect(i: Item, full: boolean) {
    const f = input[i.id] ?? {};
    const owed = i.amount_due_kobo - i.amount_paid_kobo;
    const amt = full ? owed : Math.round(Number(f.amt ?? "0") * 100);
    if (!Number.isFinite(amt) || amt <= 0) return toast.error("Enter the amount received");
    setBusy(i.id);
    const { error } = await supabase.rpc("hms_collect_payment", {
      _kind: i.kind === "rx" ? "rx" : "diagnostic", _order_id: i.id, _amount_kobo: amt, _method: f.method ?? "cash",
    });
    setBusy(null);
    if (error) return toast.error(error.message);
    toast.success(i.kind === "rx" ? "Payment recorded — pharmacy notified" : "Paid — request released to its department");
    void load();
  }

  async function collectGroup(enc: string, list: Item[], amount: number | null) {
    const key = `g-${enc}`;
    const method = input[key]?.method ?? "cash";
    const payable = list.filter((i) => i.amount_due_kobo - i.amount_paid_kobo > 0);
    if (amount !== null && (!Number.isFinite(amount) || amount <= 0)) return toast.error("Enter the amount received");
    let left = amount ?? Infinity;
    setBusy(key);
    let paid = 0;
    for (const i of payable) {
      if (left <= 0) break;
      const owed = i.amount_due_kobo - i.amount_paid_kobo;
      if (i.kind === "oxygen") {
        if (left < owed) continue;
        const { error } = await supabase.rpc("hms_oxygen_pay", { _order_id: i.id, _method: method });
        if (error) { toast.error(`${i.label}: ${error.message}`); continue; }
        left -= owed; paid += owed; continue;
      }
      const amt = Math.min(owed, left);
      if (amt < owed && i.kind !== "rx") continue;
      const { error } = await supabase.rpc("hms_collect_payment", { _kind: i.kind, _order_id: i.id, _amount_kobo: amt, _method: method });
      if (error) { toast.error(`${i.label}: ${error.message}`); continue; }
      left -= amt; paid += amt;
    }
    setBusy(null);
    if (paid > 0) toast.success(`Collected ${naira(paid)} — departments notified`);
    else toast.error("Nothing could be paid with that amount");
    setInput((s) => ({ ...s, [key]: { ...s[key], amt: "" } }));
    void load();
  }

  async function release(i: Item) {
    setBusy(i.id);
    const { data, error } = await supabase.rpc("hms_release_vetted_rx", { _rx_id: i.id });
    setBusy(null);
    if (error) return toast.error(error.message);
    toast.success(data === "released" ? "Sent to pharmacy for dispensing" : "Co-pay sent to hospital billing for payment");
    void load();
  }

  const vetting = items.filter((i) => i.kind !== "rx" && i.release_status === "awaiting_vetting");
  const approved = items.filter((i) => i.release_status === "vetted");
  const cashier = items.filter((i) => i.release_status === "awaiting_payment" || i.release_status === "partial");
  const groups = Object.entries(cashier.reduce<Record<string, Item[]>>((m, i) => { (m[i.encounter_id] ??= []).push(i); return m; }, {}));

  const row = (i: Item, body: React.ReactNode) => (
    <li key={i.id} className="space-y-2 rounded-md border p-3 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-medium">{i.label}</p>
          <p className="text-xs text-muted-foreground">{names[i.encounter_id] ?? "…"}</p>
        </div>
        <Badge variant="outline">{i.payer_type.toUpperCase()}</Badge>
      </div>
      {body}
    </li>
  );

  return (
    <HospitalPortalShell
      ctx={ctx}
      title={insuranceOnly ? "NHIS / HMO requests" : "Cashier & NHIS vetting desk"}
      description="Lab, scan and pharmacy requests wait here until they're paid for or vetted, then go only to their own department."
      allowed={["cashier", "billing_officer", "nhis_billing_officer", "receptionist", "nhis_front_desk"]}
    >
      <Tabs
        value={activeTab}
        onValueChange={(next) => navigate({ to: "/hospital-billing", search: { tab: next } })}
      >
        <TabsList>
          <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
          {!insuranceOnly && <TabsTrigger value="cashier">Private / co-pay ({cashier.length})</TabsTrigger>}
          <TabsTrigger value="nhis">NHIS Pending</TabsTrigger>
          <TabsTrigger value="nhis-drugs">NHIS / HMO drugs</TabsTrigger>
          <TabsTrigger value="daily-visits">NHIS/HMO Daily Visits</TabsTrigger>
          <TabsTrigger value="vetting">HMO / NHIS vetting ({vetting.length})</TabsTrigger>
          <TabsTrigger value="approved">Approved — send on ({approved.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="dashboard" className="mt-5"><DepartmentDashboard title={insuranceOnly ? "NHIS / HMO billing dashboard" : "Billing dashboard"} loading={loading} error={loadError} onRetry={() => void load()} metrics={[
          { label: "Investigations to vet", count: vetting.length, detail: "Lab and imaging approvals pending", icon: ClipboardCheck, onOpen: () => void navigate({ to: "/hospital-billing", search: { tab: "vetting" } }) },
          { label: "Drugs to approve", count: items.filter((i) => i.kind === "rx" && i.release_status === "awaiting_vetting").length, detail: "NHIS / HMO prescriptions", icon: Pill, onOpen: () => void navigate({ to: "/hospital-billing", search: { tab: "nhis-drugs" } }) },
          { label: "Approved to send on", count: approved.length, detail: "Awaiting front desk handoff", icon: CheckCircle2, onOpen: () => void navigate({ to: "/hospital-billing", search: { tab: "approved" } }) },
          { label: insuranceOnly ? "Insurance payment pending" : "Payment pending", count: cashier.length, detail: insuranceOnly ? "NHIS / HMO requests awaiting collection" : "Requests awaiting collection", icon: Receipt, onOpen: () => void navigate({ to: "/hospital-billing", search: { tab: insuranceOnly ? "daily-visits" : "cashier" } }) },
        ]} tasks={items.slice(0, 6).map((i) => ({ id: `${i.kind}-${i.id}`, title: `${names[i.encounter_id] ?? "Patient"} · ${i.label}`, detail: `${i.payer_type.toUpperCase()} · ${i.release_status.replaceAll("_", " ")}`, onOpen: () => void navigate({ to: "/hospital-billing", search: { tab: i.release_status === "vetted" ? "approved" : i.release_status === "awaiting_vetting" ? i.kind === "rx" ? "nhis-drugs" : "vetting" : insuranceOnly ? "daily-visits" : "cashier" } }) }))} /></TabsContent>
        {!insuranceOnly && <TabsContent value="cashier" className="mt-4">
          {cashier.length === 0 ? <Card><CardContent className="p-6 text-sm text-muted-foreground">Nothing waiting for payment.</CardContent></Card> : (
            <ul className="space-y-4">{groups.map(([enc, list]) => {
              const total = list.reduce((s, i) => s + i.amount_due_kobo - i.amount_paid_kobo, 0);
              const key = `g-${enc}`;
              const unpriced = list.some((i) => i.kind === "diagnostic" && i.amount_due_kobo === 0);
              return (
                <li key={enc} className="space-y-2 rounded-lg border p-4 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold">{names[enc] ?? "Patient"}</p>
                    <Badge className="text-sm">Total owed {naira(total)}</Badge>
                  </div>
                  <ul className="divide-y rounded border">
                    {list.map((i) => (
                      <li key={i.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
                        <span>{i.label}</span>
                        <span className="flex items-center gap-2">
                          {i.amount_paid_kobo > 0 ? <Badge variant="outline" className="border-amber-500 text-amber-700">Part-paid {naira(i.amount_paid_kobo)}</Badge> : null}
                          {i.kind === "diagnostic" && i.amount_due_kobo === 0 ? (
                            <>
                              <Input className="h-8 w-28" inputMode="decimal" placeholder="Price ₦" value={input[i.id]?.amt ?? ""} onChange={(e) => set(i.id, "amt", e.target.value)} />
                              <Button size="sm" variant="outline" disabled={busy === i.id} onClick={() => collect(i, false)}>Collect</Button>
                            </>
                          ) : <strong>{naira(i.amount_due_kobo - i.amount_paid_kobo)}</strong>}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <div className="flex flex-wrap items-center gap-2">
                    <select aria-label="Payment method" className="h-8 rounded-md border bg-background px-2" value={input[key]?.method ?? "cash"} onChange={(e) => set(key, "method", e.target.value)}>
                      <option value="cash">Cash</option><option value="transfer">Transfer</option><option value="pos">POS</option>
                    </select>
                    <Button size="sm" disabled={busy === key || total <= 0} onClick={() => collectGroup(enc, list, null)}>Collect all {naira(total)}</Button>
                    <Input className="h-8 w-28" inputMode="decimal" placeholder="Part ₦" value={input[key]?.amt ?? ""} onChange={(e) => set(key, "amt", e.target.value)} />
                    <Button size="sm" variant="outline" disabled={busy === key} onClick={() => collectGroup(enc, list, Math.round(Number(input[key]?.amt ?? "0") * 100))}>Collect part</Button>
                    {unpriced ? <span className="text-xs text-muted-foreground">Price unpriced tests above first.</span> : null}
                  </div>
                </li>
              );
            })}</ul>
          )}
        </TabsContent>}
        <TabsContent value="nhis" className="mt-4">{hospitalId && <NhisClaims hospitalId={hospitalId} jobRole={ctx.jobRole} />}</TabsContent>
        <TabsContent value="nhis-drugs" className="mt-4">{hospitalId && <InsuranceDrugApproval hospitalId={hospitalId} jobRole={ctx.jobRole} onChanged={load} />}</TabsContent>
        <TabsContent value="daily-visits" className="mt-4">{hospitalId && <NHISDailyVisitList hospitalId={hospitalId} jobRole={ctx.jobRole} />}</TabsContent>
        <TabsContent value="vetting" className="mt-4">
          {vetting.length === 0 ? <Card><CardContent className="p-6 text-sm text-muted-foreground">No HMO orders waiting for vetting.</CardContent></Card> : (
            <ul className="space-y-3">{vetting.map((i) => row(i, (
              <div className="flex flex-wrap items-center gap-2">
                {i.payer_type === "nhis" ? <Badge variant="secondary">Covered 10% · approved NHIS tariff</Badge> : <><Input className="h-8 w-40" placeholder="Pre-auth code" value={input[i.id]?.pre ?? ""} onChange={(e) => set(i.id, "pre", e.target.value)} /><Input className="h-8 w-24" inputMode="decimal" placeholder={`Co-pay ${suggest(i).pct}%`} value={input[i.id]?.pct ?? ""} onChange={(e) => set(i.id, "pct", e.target.value)} /><Input className="h-8 w-32" inputMode="decimal" placeholder={`Tariff ₦${suggest(i).tariff / 100}`} value={input[i.id]?.total ?? ""} onChange={(e) => set(i.id, "total", e.target.value)} /></>}
                <Button size="sm" disabled={busy === i.id || (ctx.jobRole !== "nhis_billing_officer" && ctx.jobRole !== "hospital_admin")} onClick={() => vet(i)}>Approve & route</Button>
              </div>
            )))}</ul>
          )}
        </TabsContent>
        <TabsContent value="approved" className="mt-4">
          {approved.length === 0 ? <Card><CardContent className="p-6 text-sm text-muted-foreground">No approved HMO prescriptions waiting.</CardContent></Card> : (
            <ul className="space-y-3">{approved.map((i) => row(i, (
              <div className="flex flex-wrap items-center gap-2">
                {i.amount_due_kobo > 0
                  ? <Badge variant="outline" className="border-amber-500 text-amber-700">Co-pay {naira(i.amount_due_kobo)}</Badge>
                  : <Badge variant="outline">Fully covered by HMO</Badge>}
                <Button size="sm" disabled={busy === i.id} onClick={() => release(i)}>
                  {i.amount_due_kobo > 0 ? "Send to hospital billing for co-pay" : "Send to pharmacy"}
                </Button>
              </div>
            )))}</ul>
          )}
        </TabsContent>
      </Tabs>
    </HospitalPortalShell>
  );
}
