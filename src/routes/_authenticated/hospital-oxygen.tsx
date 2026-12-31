// @ts-nocheck
import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useHospital, type JobRole } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";
import { Wind, Search, RefreshCw, AlertTriangle, Clock, DollarSign, Gauge, Droplets, CheckCircle2, Plus, Eye } from "lucide-react";

export const Route = createFileRoute("/_authenticated/hospital-oxygen")({
  head: () => ({
    meta: [
      { title: "Oxygen Therapy & Cylinders — D-Coramed" },
      { name: "description", content: "Prescribe oxygen, run the nurse oxygen queue, track cylinders and refills, and bill oxygen to the cashier or NHIA desk." },
      { property: "og:title", content: "Oxygen Therapy & Cylinders — D-Coramed" },
      { property: "og:description", content: "End-to-end medical oxygen management for hospitals." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: OxygenDesk,
});

type Order = {
  id: string; hospital_patient_id: string; encounter_id: string | null; delivery_mode: string; target_lpm: number;
  target_hours: number | null; priority: string; notes: string | null; status: string; started_at: string | null;
  stopped_at: string | null; current_lpm: number | null; current_source: string | null; lpm_hours: number; hours: number;
  total_kobo: number; amount_due_kobo: number; billing_status: string; created_at: string;
  preauth_code?: string | null; copay_percent?: number | null; payment_method?: string | null; paid_at?: string | null;
};
type Cyl = { id: string; serial: string; size: string; kind: string; pressure_bar: number | null; location: string | null; status: string; last_checked_at?: string | null };
type Refill = { id: string; vendor: string | null; cost_kobo: number; status: string; created_at: string; cylinder_id: string | null };
type Pat = { id: string; full_name: string; mrn: string | null; hospital_number?: string | null; folder?: string | null; phone?: string | null; payer_type: string | null; hmo_provider: string | null };
type Rates = { mode: string; perHourKobo: number; perLpmHourKobo: number };

const naira = (k: number) => `₦${(Math.round(Number(k || 0) / 100)).toLocaleString("en-NG")}`;
const nairaFromNaira = (n: number) => `₦${Number(n || 0).toLocaleString("en-NG")}`;
const MODES: Record<string, { label: string; hint: string }> = {
  nasal_cannula: { label: "Nasal cannula", hint: "1–6 L/min • ward / stable" },
  simple_mask: { label: "Simple face mask", hint: "5–10 L/min" },
  non_rebreather: { label: "Non-rebreather mask", hint: "10–15 L/min • emergency" },
  venturi: { label: "Venturi mask", hint: "Precise FiO2 • COPD" },
  ventilator: { label: "Mechanical ventilator", hint: "ICU • doctor only" },
};
const PRIO_STYLE: Record<string, { bg: string; fg: string; label: string }> = {
  stat: { bg: "#FEE2E2", fg: "#991B1B", label: "STAT" },
  urgent: { bg: "#FEF3C7", fg: "#92400E", label: "URGENT" },
  routine: { bg: "#EFF6FF", fg: "#1E40AF", label: "ROUTINE" },
};
const STATUS_STYLE: Record<string, { bg: string; fg: string }> = {
  pending: { bg: "#FEF3C7", fg: "#92400E" },
  running: { bg: "#DCFCE7", fg: "#166534" },
  stopped: { bg: "#F1F5F9", fg: "#475569" },
  awaiting_vetting: { bg: "#F5F3FF", fg: "#5B21B6" },
  awaiting_payment: { bg: "#FEF3C7", fg: "#92400E" },
  paid: { bg: "#DCFCE7", fg: "#166534" },
};
const sel = "h-9 rounded-md border px-2 text-sm";
const selStyle = { background: "#FFFFFF", borderColor: "#E2E8F0", color: "#0F172A" };
const fmtMins = (mins: number) => `${Math.floor(mins / 60)}h ${mins % 60}m`;
const displayMRN = (p?: Pat) => p?.hospital_number || p?.mrn || p?.folder || "";
const payerLabel = (p?: Pat) => {
  if (!p) return "Private";
  const t = String(p.payer_type || "private").toLowerCase();
  if (t === "private" || t === "") return "Private";
  if (t.includes("nhia") || t.includes("nhia")) return `NHIA ${p.hmo_provider || ""}`.trim();
  if (t.includes("hmo")) return `HMO ${p.hmo_provider || ""}`.trim();
  return `${p.payer_type}${p.hmo_provider ? ` ${p.hmo_provider}` : ""}`;
};

function OxygenDesk() {
  const ctx = useHospital();
  const hid = ctx.hospital?.id ?? null;
  const role = ctx.jobRole;
  const has = (...r: JobRole[]) => role === "hospital_admin" || (role !== null && r.includes(role));
  const [orders, setOrders] = useState<Order[]>([]);
  const [cyls, setCyls] = useState<Cyl[]>([]);
  const [refills, setRefills] = useState<Refill[]>([]);
  const [pats, setPats] = useState<Record<string, Pat>>({});
  const [rates, setRates] = useState<Rates>({ mode: "hourly", perHourKobo: 150000, perLpmHourKobo: 20000 });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [q, setQ] = useState("");
  const [tab, setTab] = useState<string>("queue");
  const [now, setNow] = useState(Date.now());

  const load = useCallback(async (silent = false) => {
    if (!hid) return;
    if (!silent) setLoading(true); else setRefreshing(true);
    try {
      const [o, c, r, hosp] = await Promise.all([
        supabase.from("hospital_oxygen_orders").select("*").eq("hospital_id", hid).order("created_at", { ascending: false }).limit(200),
        supabase.from("hospital_oxygen_cylinders").select("id, serial, size, kind, pressure_bar, location, status, last_checked_at").eq("hospital_id", hid).order("serial"),
        supabase.from("hospital_oxygen_refills").select("id, vendor, cost_kobo, status, created_at, cylinder_id").eq("hospital_id", hid).order("created_at", { ascending: false }).limit(50),
        supabase.from("hospitals").select("oxygen_billing_mode, oxygen_rate_per_hour_kobo, oxygen_rate_per_lpm_hour_kobo").eq("id", hid).maybeSingle(),
      ]);
      if (o.error) throw o.error;
      const os = (o.data ?? []) as Order[];
      setOrders(os); setCyls((c.data ?? []) as Cyl[]); setRefills((r.data ?? []) as Refill[]);
      if (hosp.data) setRates({ mode: hosp.data.oxygen_billing_mode || "hourly", perHourKobo: Number(hosp.data.oxygen_rate_per_hour_kobo || 150000), perLpmHourKobo: Number(hosp.data.oxygen_rate_per_lpm_hour_kobo || 20000) });
      const ids = [...new Set(os.map((x) => x.hospital_patient_id))];
      if (ids.length) {
        const { data } = await supabase.from("hospital_patients").select("id, full_name, mrn, hospital_number, folder, phone, payer_type, hmo_provider").eq("hospital_id", hid).in("id", ids);
        setPats(Object.fromEntries((data ?? []).map((p) => [p.id, p as Pat])));
      }
    } catch (e: any) {
      if (!silent) toast.error(e?.message || "Could not load oxygen desk. Run the oxygen SQL first.");
    } finally { setLoading(false); setRefreshing(false); }
  }, [hid]);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30000);
    const r = setInterval(() => { void load(true); }, 30000);
    return () => { clearInterval(t); clearInterval(r); };
  }, [load]);

  const defaultTab = has("doctor") && role === "doctor" ? "prescribe" : has("cashier", "reception_cashier", "billing_officer", "nhis_billing_officer", "receptionist") && role !== "hospital_admin" ? "billing" : role === "pharmacist" ? "stock" : "queue";
  useEffect(() => { setTab(defaultTab); }, [role]);

  const stats = useMemo(() => {
    const active = orders.filter((o) => o.status === "pending" || o.status === "running");
    const running = orders.filter((o) => o.status === "running");
    const stat = active.filter((o) => o.priority === "stat");
    const available = cyls.filter((c) => c.status === "available").length;
    const empty = cyls.filter((c) => c.status === "empty").length;
    const awaitingVet = orders.filter((o) => o.billing_status === "awaiting_vetting").length;
    const awaitingPay = orders.filter((o) => o.billing_status === "awaiting_payment").length;
    const billedToday = orders.filter((o) => o.created_at?.slice(0, 10) === new Date().toISOString().slice(0, 10)).reduce((s, x) => s + Number(x.total_kobo || 0), 0);
    const dueNow = orders.filter((o) => o.billing_status === "awaiting_payment").reduce((s, x) => s + Number(x.amount_due_kobo || 0), 0);
    return { active: active.length, running: running.length, stat: stat.length, available, empty, totalCyl: cyls.length, awaitingVet, awaitingPay, billedToday, dueNow };
  }, [orders, cyls]);

  const filteredOrders = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return orders;
    return orders.filter((o) => {
      const p = pats[o.hospital_patient_id];
      return [p?.full_name, displayMRN(p), p?.phone, o.delivery_mode, o.priority, o.status, o.billing_status, o.current_source].join(" ").toLowerCase().includes(s);
    });
  }, [orders, pats, q]);

  return (
    <HospitalPortalShell ctx={ctx} title="Oxygen therapy & cylinders" description="Doctors prescribe oxygen, nurses start, adjust and stop it, the store tracks cylinders, and billing collects payment." allowed={["doctor", "nurse", "pharmacist", "cashier", "reception_cashier", "billing_officer", "nhis_billing_officer", "receptionist", "accountant"]} module="oxygen_management">
      {!hid ? (
        <Card><CardContent className="p-6 text-sm" style={{ color: "#475569" }}>No hospital selected. Open this page from inside a hospital (login as hospital team first).</CardContent></Card>
      ) : (
        <div className="space-y-4">
          {/* TOP STATS — colorful */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <Card className="overflow-hidden" style={{ borderLeft: "4px solid #0056D2" }}><CardContent className="p-4"><p className="text-[11px] font-black" style={{ color: "#64748B" }}>💨 ON OXYGEN NOW</p><p className="text-[24px] font-black">{stats.active} <span className="text-[12px] font-normal" style={{ color: "#64748B" }}>active • {stats.running} running</span></p><p className="text-[11px]" style={{ color: "#991B1B" }}>{stats.stat ? `⚠️ ${stats.stat} STAT waiting` : "No STAT waiting"}</p></CardContent></Card>
            <Card className="overflow-hidden" style={{ borderLeft: "4px solid #00A69C" }}><CardContent className="p-4"><p className="text-[11px] font-black" style={{ color: "#64748B" }}>🛢️ CYLINDERS</p><p className="text-[24px] font-black">{stats.available} <span className="text-[12px] font-normal" style={{ color: "#64748B" }}>available / {stats.totalCyl}</span></p><p className="text-[11px]" style={{ color: stats.empty ? "#991B1B" : "#166534" }}>{stats.empty ? `⚠️ ${stats.empty} empty — refill now` : "Stock OK"}</p></CardContent></Card>
            <Card className="overflow-hidden" style={{ borderLeft: "4px solid #7C3AED" }}><CardContent className="p-4"><p className="text-[11px] font-black" style={{ color: "#64748B" }}>🛡️ HMO / NHIA VETTING</p><p className="text-[24px] font-black">{stats.awaitingVet}</p><p className="text-[11px]" style={{ color: "#64748B" }}>Awaiting NHIA / HMO approval</p></CardContent></Card>
            <Card className="overflow-hidden" style={{ borderLeft: "4px solid #059669" }}><CardContent className="p-4"><p className="text-[11px] font-black" style={{ color: "#64748B" }}>💳 TO COLLECT + TODAY</p><p className="text-[20px] font-black">{naira(stats.dueNow)}</p><p className="text-[11px]" style={{ color: "#64748B" }}>Billed today: {naira(stats.billedToday)} • Awaiting pay: {stats.awaitingPay}</p></CardContent></Card>
          </div>

          {stats.empty > 0 && <div className="rounded-2xl p-3 flex gap-2 items-center text-[13px] font-bold" style={{ background: "#FEF3C7", border: "1px solid #FDE68A", color: "#92400E" }}><AlertTriangle className="w-5 h-5 shrink-0" /> {stats.empty} cylinder(s) empty. Go to Cylinders &amp; Refills → Record refill, or call your supplier now.</div>}
          {stats.stat > 0 && <div className="rounded-2xl p-3 flex gap-2 items-center text-[13px] font-bold" style={{ background: "#FEE2E2", border: "1px solid #FECACA", color: "#991B1B" }}><AlertTriangle className="w-5 h-5 shrink-0" /> {stats.stat} STAT oxygen order(s) waiting. Start the highest-priority patient first.</div>}

          <div className="flex flex-wrap gap-2 items-center">
            <div className="relative flex-1 min-w-[220px]"><Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "#94A3B8" }} /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search patient, MRN, phone, cylinder, status…" className="pl-9 rounded-xl h-10" /></div>
            <Button variant="outline" className="rounded-full h-10" onClick={() => void load(true)} disabled={refreshing}><RefreshCw className={`w-4 h-4 mr-1 ${refreshing ? "animate-spin" : ""}`} /> Refresh</Button>
            {has("doctor") && <Button className="rounded-full h-10 text-white" style={{ background: "#0056D2" }} onClick={() => setTab("prescribe")}><Plus className="w-4 h-4 mr-1" /> Prescribe oxygen</Button>}
          </div>

          <Tabs value={tab} onValueChange={setTab}>
            <TabsList className="flex-wrap h-auto gap-1 p-1" style={{ background: "#F1F5F9" }}>
              <TabsTrigger value="queue" className="rounded-full">💨 Active queue ({stats.active})</TabsTrigger>
              {has("doctor") ? <TabsTrigger value="prescribe" className="rounded-full">🩺 Prescribe</TabsTrigger> : null}
              <TabsTrigger value="stock" className="rounded-full">🛢️ Cylinders &amp; refills</TabsTrigger>
              <TabsTrigger value="billing" className="rounded-full">💳 Billing {stats.awaitingVet + stats.awaitingPay ? `(${stats.awaitingVet + stats.awaitingPay})` : ""}</TabsTrigger>
              <TabsTrigger value="history" className="rounded-full">📋 History</TabsTrigger>
              {role === "hospital_admin" ? <TabsTrigger value="settings" className="rounded-full">⚙️ Rates</TabsTrigger> : null}
            </TabsList>
            <TabsContent value="queue"><Queue orders={filteredOrders} pats={pats} cyls={cyls} canAct={has("nurse", "doctor")} onDone={() => load(true)} now={now} loading={loading} /></TabsContent>
            <TabsContent value="prescribe"><Prescribe hid={hid} rates={rates} onDone={() => { void load(true); setTab("queue"); }} /></TabsContent>
            <TabsContent value="stock"><Stock hid={hid} cyls={cyls} refills={refills} orders={orders} canEdit={has("pharmacist", "nurse")} canRefill={has("pharmacist", "accountant")} onDone={() => load(true)} /></TabsContent>
            <TabsContent value="billing"><Billing orders={filteredOrders} pats={pats} canPay={has("cashier", "reception_cashier", "billing_officer", "nhis_billing_officer", "receptionist")} canVet={has("nhis_billing_officer")} onDone={() => load(true)} /></TabsContent>
            <TabsContent value="history"><History orders={orders} pats={pats} /></TabsContent>
            <TabsContent value="settings"><Rates hid={hid} rates={rates} onSaved={() => load(true)} /></TabsContent>
          </Tabs>
        </div>
      )}
    </HospitalPortalShell>
  );
}

async function rpcEvent(id: string, event: string, lpm: number | null, source: string | null, notes = "") {
  const { error } = await supabase.rpc("hms_oxygen_event", { _order_id: id, _event: event, _lpm: lpm as number, _source: source as string, _notes: notes });
  if (error) { toast.error(error.message); return false; }
  return true;
}

function Queue({ orders, pats, cyls, canAct, onDone, now, loading }: { orders: Order[]; pats: Record<string, Pat>; cyls: Cyl[]; canAct: boolean; onDone: () => Promise<void>; now: number; loading: boolean }) {
  const active = orders.filter((o) => o.status === "pending" || o.status === "running");
  const prioRank: Record<string, number> = { stat: 0, urgent: 1, routine: 2 };
  const sorted = [...active].sort((a, b) => (prioRank[a.priority] ?? 3) - (prioRank[b.priority] ?? 3) || new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
  if (loading && !sorted.length) return <Card><CardContent className="p-6 text-sm" style={{ color: "#64748B" }}>Loading oxygen queue…</CardContent></Card>;
  if (!sorted.length) return <Card><CardContent className="p-8 text-center"><p className="text-[32px]">💨</p><p className="font-black">No patients on oxygen or waiting</p><p className="text-sm" style={{ color: "#64748B" }}>Doctors prescribe from the Prescribe tab. It will appear here for nurses instantly.</p></CardContent></Card>;
  return <div className="grid gap-3 md:grid-cols-2">{sorted.map((o) => <QueueCard key={o.id} o={o} p={pats[o.hospital_patient_id]} cyls={cyls} canAct={canAct} onDone={onDone} now={now} />)}</div>;
}

function QueueCard({ o, p, cyls, canAct, onDone, now }: { o: Order; p?: Pat; cyls: Cyl[]; canAct: boolean; onDone: () => Promise<void>; now: number }) {
  const [lpm, setLpm] = useState(String(o.current_lpm ?? o.target_lpm));
  const [src, setSrc] = useState("");
  useEffect(() => { setLpm(String(o.current_lpm ?? o.target_lpm)); }, [o.current_lpm, o.target_lpm]);
  const avail = cyls.filter((c) => c.status === "available");
  const run = async (ev: string, l: number | null, s: string | null) => {
    if (ev === "stop" && !confirm(`Stop oxygen for ${p?.full_name || "this patient"}? This will calculate the bill and send it to billing.`)) return;
    if ((ev === "start" || ev === "flow_change") && !(Number(l) > 0 && Number(l) <= 60)) { toast.error("Flow rate must be 1–60 L/min"); return; }
    if (await rpcEvent(o.id, ev, l, s)) { toast.success(ev === "stop" ? "Oxygen stopped and bill sent" : "Saved"); await onDone(); }
  };
  const mins = o.started_at ? Math.max(0, Math.round((now - new Date(o.started_at).getTime()) / 60000)) : 0;
  const prio = PRIO_STYLE[o.priority] || PRIO_STYLE.routine;
  const st = STATUS_STYLE[o.status] || STATUS_STYLE.pending;
  const mode = MODES[o.delivery_mode]?.label || o.delivery_mode;
  return (
    <Card className="overflow-hidden" style={{ borderTop: `4px solid ${o.priority === "stat" ? "#DC2626" : o.priority === "urgent" ? "#D97706" : "#0056D2"}` }}>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center justify-between gap-2 text-base">
          <span className="flex items-center gap-2"><span className="h-8 w-8 rounded-full grid place-items-center text-white text-[12px] font-black" style={{ background: "#0056D2" }}><Wind className="h-4 w-4" /></span>{p?.full_name ?? "Patient"}</span>
          <span className="flex gap-1"><span className="rounded-full px-2 py-0.5 text-[11px] font-black" style={{ background: prio.bg, color: prio.fg }}>{prio.label}</span><span className="rounded-full px-2 py-0.5 text-[11px] font-black" style={{ background: st.bg, color: st.fg }}>{o.status.toUpperCase()}</span></span>
        </CardTitle>
        <p className="text-xs" style={{ color: "#64748B" }}>{displayMRN(p) ? `MRN: ${displayMRN(p)} · ` : ""}{payerLabel(p)} • Ordered {new Date(o.created_at).toLocaleString("en-NG")}</p>
      </CardHeader>
      <CardContent className="space-y-2 text-sm">
        <p><b>{mode}</b> · target <b>{o.target_lpm} L/min</b> · {o.target_hours ? `${o.target_hours} h` : "continuous"}</p>
        {o.notes ? <p className="text-xs rounded-lg p-2" style={{ background: "#FFFBEB", border: "1px solid #FDE68A" }}>📝 {o.notes}</p> : null}
        {o.status === "running" ? (
          <p className="font-bold rounded-lg p-2" style={{ background: "#ECFDF5", color: "#065F46" }}>● Running {fmtMins(mins)} · {o.current_lpm} L/min · source {o.current_source ?? "—"}</p>
        ) : <Badge variant="outline">⏳ Waiting to start</Badge>}
        <p className="text-[12px]" style={{ color: "#64748B" }}>So far: {Number(o.hours || 0).toFixed(1)} h • {Number(o.lpm_hours || 0).toFixed(1)} L/min-hours {o.total_kobo ? `• Bill so far: ${naira(o.total_kobo)}` : ""}</p>
        {canAct ? (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <label className="flex items-center gap-1 text-[12px] font-bold">L/min <Input className="w-20 h-9 rounded-lg" inputMode="decimal" aria-label="Flow rate L/min" value={lpm} onChange={(e) => setLpm(e.target.value)} /></label>
            <select aria-label="Cylinder or wall point" className={sel} style={selStyle} value={src} onChange={(e) => setSrc(e.target.value)}>
              <option value="">Cylinder / wall point…</option>
              {avail.map((c) => <option key={c.id} value={c.serial}>{c.serial} ({c.kind === "cylinder" ? `size ${c.size}` : c.kind.replace("_", " ")}{c.location ? `, ${c.location}` : ""}{c.pressure_bar != null ? `, ${c.pressure_bar} bar` : ""})</option>)}
              <option value="wall_oxygen">Wall oxygen outlet</option>
            </select>
            {o.status === "pending" ? (
              <Button size="sm" className="rounded-full text-white" style={{ background: "#059669" }} onClick={() => { if (!src) { toast.error("Pick a cylinder or wall point"); return; } void run("start", Number(lpm), src); }}>▶ Start oxygen</Button>
            ) : (
              <>
                <Button size="sm" variant="outline" className="rounded-full" onClick={() => void run("flow_change", Number(lpm), null)}>Change flow</Button>
                <Button size="sm" variant="outline" className="rounded-full" onClick={() => { if (!src) { toast.error("Pick the new cylinder"); return; } void run("cylinder_change", null, src); }}>Change cylinder</Button>
                <Button size="sm" className="rounded-full text-white" style={{ background: "#DC2626" }} onClick={() => void run("stop", null, null)}>■ Stop oxygen</Button>
              </>
            )}
          </div>
        ) : <p className="text-[12px]" style={{ color: "#64748B" }}>Nurse / Doctor can start, adjust and stop oxygen.</p>}
      </CardContent>
    </Card>
  );
}

function Prescribe({ hid, rates, onDone }: { hid: string; rates: Rates; onDone: () => void }) {
  const [q, setQ] = useState("");
  const [res, setRes] = useState<Pat[]>([]);
  const [pat, setPat] = useState<Pat | null>(null);
  const [saving, setSaving] = useState(false);
  const [f, setF] = useState({ mode: "nasal_cannula", lpm: "2", hours: "", priority: "routine", notes: "" });
  useEffect(() => {
    if (q.trim().length < 2) { setRes([]); return; }
    const t = setTimeout(async () => {
      const s = q.trim().replace(/[%,()]/g, "");
      const { data, error } = await supabase.from("hospital_patients").select("id, full_name, mrn, hospital_number, folder, phone, payer_type, hmo_provider").eq("hospital_id", hid).or(`full_name.ilike.%${s}%,mrn.ilike.%${s}%,hospital_number.ilike.%${s}%,folder.ilike.%${s}%,phone.ilike.%${s}%`).limit(8);
      if (!error) setRes((data ?? []) as Pat[]);
    }, 300);
    return () => clearTimeout(t);
  }, [q, hid]);
  const estKobo = useMemo(() => {
    const h = Number(f.hours || 0); const l = Number(f.lpm || 0);
    if (!h || !l) return 0;
    return rates.mode === "lpm" ? Math.round(l * h * rates.perLpmHourKobo) : Math.round(h * rates.perHourKobo);
  }, [f.hours, f.lpm, rates]);
  async function submit() {
    if (!pat) { toast.error("Choose a patient"); return; }
    const lpm = Number(f.lpm);
    if (!(lpm > 0 && lpm <= 60)) { toast.error("Flow rate must be 1–60 L/min"); return; }
    if (f.hours && !(Number(f.hours) > 0 && Number(f.hours) <= 720)) { toast.error("Duration must be 1–720 hours"); return; }
    setSaving(true);
    try {
      const { data: enc } = await supabase.from("hospital_encounters").select("id").eq("hospital_id", hid).eq("hospital_patient_id", pat.id).is("closed_at", null).order("created_at", { ascending: false }).limit(1).maybeSingle();
      const { error } = await supabase.from("hospital_oxygen_orders").insert({
        hospital_id: hid, hospital_patient_id: pat.id, encounter_id: enc?.id ?? null, delivery_mode: f.mode, target_lpm: lpm,
        target_hours: f.hours ? Number(f.hours) : null, priority: f.priority, notes: f.notes.trim() || null,
      });
      if (error) throw error;
      toast.success("Oxygen order sent to the nurses' oxygen queue");
      setPat(null); setQ(""); setF({ mode: "nasal_cannula", lpm: "2", hours: "", priority: "routine", notes: "" });
      onDone();
    } catch (e: any) { toast.error(e?.message || "Could not save oxygen order. Run the oxygen SQL first."); }
    setSaving(false);
  }
  return (
    <Card className="overflow-hidden"><div className="h-1.5 w-full" style={{ background: "linear-gradient(90deg,#0056D2,#00A69C)" }} /><CardHeader><CardTitle className="text-base">🩺 Prescribe oxygen therapy</CardTitle><p className="text-[12px] font-normal" style={{ color: "#64748B" }}>Rate now: {rates.mode === "lpm" ? `${naira(rates.perLpmHourKobo)} per L/min-hour` : `${naira(rates.perHourKobo)} per hour`} • Admin sets this in Rates.</p></CardHeader>
      <CardContent className="space-y-3 text-sm">
        {pat ? (
          <div className="flex flex-wrap justify-between gap-2 rounded-2xl p-3" style={{ background: "#EFF6FF", border: "1px solid #BFDBFE" }}><p>Patient: <strong>{pat.full_name}</strong> {displayMRN(pat) ? `(${displayMRN(pat)})` : ""} • {payerLabel(pat)}</p><Button size="sm" variant="ghost" onClick={() => setPat(null)}>Change</Button></div>
        ) : (
          <div>
            <Input placeholder="Search patient name, file / hospital number, or phone… (type 2+ letters)" value={q} onChange={(e) => setQ(e.target.value)} className="rounded-xl h-11" />
            <ul className="mt-1 divide-y rounded-xl border empty:hidden" style={{ background: "#FFFFFF" }}>{res.map((p) => <li key={p.id}><button type="button" className="w-full px-3 py-2 text-left hover:bg-slate-50 rounded-xl" onClick={() => setPat(p)}>{p.full_name} <span className="text-xs" style={{ color: "#64748B" }}>{displayMRN(p)} • {payerLabel(p)}</span></button></li>)}</ul>
          </div>
        )}
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          <label className="space-y-1 block"><span className="text-xs font-bold" style={{ color: "#64748B" }}>Delivery mode</span>
            <select className={`${sel} w-full rounded-lg`} style={selStyle} value={f.mode} onChange={(e) => setF({ ...f, mode: e.target.value })}>{Object.entries(MODES).map(([k, v]) => <option key={k} value={k}>{v.label} — {v.hint}</option>)}</select></label>
          <label className="space-y-1 block"><span className="text-xs font-bold" style={{ color: "#64748B" }}>Flow rate (L/min) *</span><Input inputMode="decimal" value={f.lpm} onChange={(e) => setF({ ...f, lpm: e.target.value })} className="rounded-lg" /></label>
          <label className="space-y-1 block"><span className="text-xs font-bold" style={{ color: "#64748B" }}>Duration hours (blank = continuous)</span><Input inputMode="decimal" value={f.hours} onChange={(e) => setF({ ...f, hours: e.target.value })} className="rounded-lg" /></label>
          <label className="space-y-1 block"><span className="text-xs font-bold" style={{ color: "#64748B" }}>Priority</span>
            <select className={`${sel} w-full rounded-lg`} style={selStyle} value={f.priority} onChange={(e) => setF({ ...f, priority: e.target.value })}><option value="stat">🔴 STAT — now</option><option value="urgent">🟠 Urgent</option><option value="routine">🔵 Routine</option></select></label>
        </div>
        <Input placeholder="Notes (e.g. target SpO₂ ≥ 94%, keep head up 30°)" value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} className="rounded-xl" />
        {estKobo > 0 && <div className="rounded-2xl p-3 text-[13px] font-bold" style={{ background: "#ECFDF5", border: "1px solid #BBF7D0", color: "#065F46" }}>Estimated bill for this order: {naira(estKobo)} — final bill is calculated when nurse stops oxygen (actual hours used).</div>}
        <Button disabled={saving} onClick={submit} className="rounded-full text-white h-11 px-6 font-black" style={{ background: "#0056D2" }}>{saving ? "Saving…" : "Send to oxygen queue →"}</Button>
        <p className="text-[11px]" style={{ color: "#64748B" }}>Nurse will pick a cylinder / wall point and start it. HMO / NHIA orders go to vetting after stopping. Private orders go straight to cashier.</p>
      </CardContent>
    </Card>
  );
}

function Stock({ hid, cyls, refills, orders, canEdit, canRefill, onDone }: { hid: string; cyls: Cyl[]; refills: Refill[]; orders: Order[]; canEdit: boolean; canRefill: boolean; onDone: () => Promise<void> }) {
  const [c, setC] = useState({ serial: "", size: "E", kind: "cylinder", pressure: "", location: "" });
  const [r, setR] = useState({ cylinder: "", vendor: "", cost: "" });
  const [saving, setSaving] = useState(false);
  const counts = { available: 0, in_use: 0, empty: 0 } as Record<string, number>;
  cyls.forEach((x) => { counts[x.status] = (counts[x.status] ?? 0) + 1; });
  const spent = refills.reduce((s, x) => s + Number(x.cost_kobo || 0), 0);
  const earned = orders.reduce((s, x) => s + Number(x.total_kobo || 0), 0);
  const lowPressure = cyls.filter((x) => x.pressure_bar != null && Number(x.pressure_bar) < 50 && x.status !== "empty");
  async function addCyl() {
    if (!c.serial.trim()) { toast.error("Enter a serial or wall point ID"); return; }
    if (c.pressure && !(Number(c.pressure) >= 0 && Number(c.pressure) <= 300)) { toast.error("Pressure must be 0–300 bar"); return; }
    setSaving(true);
    const { error } = await supabase.from("hospital_oxygen_cylinders").insert({ hospital_id: hid, serial: c.serial.trim(), size: c.size, kind: c.kind, pressure_bar: c.pressure ? Number(c.pressure) : null, location: c.location.trim() || null, status: "available", last_checked_at: new Date().toISOString() });
    if (error) toast.error(error.message); else { toast.success("Cylinder / point added"); setC({ ...c, serial: "", pressure: "" }); await onDone(); }
    setSaving(false);
  }
  async function setStatus(id: string, status: string) {
    const { error } = await supabase.from("hospital_oxygen_cylinders").update({ status, updated_at: new Date().toISOString() }).eq("id", id).eq("hospital_id", hid);
    if (error) toast.error(error.message); else await onDone();
  }
  async function addRefill() {
    const cost = Math.round(Number(r.cost || 0) * 100);
    if (!(cost >= 0)) { toast.error("Enter a valid cost"); return; }
    const { error } = await supabase.from("hospital_oxygen_refills").insert({ hospital_id: hid, cylinder_id: r.cylinder || null, vendor: r.vendor.trim() || null, cost_kobo: cost, status: "received" });
    if (error) { toast.error(error.message); return; }
    if (r.cylinder) await supabase.from("hospital_oxygen_cylinders").update({ status: "available", pressure_bar: 200, last_checked_at: new Date().toISOString() }).eq("id", r.cylinder).eq("hospital_id", hid);
    setR({ cylinder: "", vendor: "", cost: "" }); toast.success("Refill recorded — cylinder is available again"); await onDone();
  }
  const pressurePct = (bar: number | null) => Math.max(0, Math.min(100, (Number(bar || 0) / 200) * 100));
  const pressureColor = (bar: number | null) => Number(bar || 0) < 50 ? "#DC2626" : Number(bar || 0) < 120 ? "#D97706" : "#059669";
  return (
    <div className="space-y-4">
      <div className="grid gap-3 grid-cols-2 lg:grid-cols-5">
        {[["Available", counts["available"], "#059669", "🟢"], ["In use", counts["in_use"], "#0056D2", "🔵"], ["Empty / refill", counts["empty"], "#DC2626", "🔴"], ["Refill spend", naira(spent), "#7C3AED", "💸"], ["Oxygen billed", naira(earned), "#059669", "💰"]].map(([l, v, col, emoji]) => (
          <Card key={String(l)} className="overflow-hidden" style={{ borderTop: `4px solid ${col}` }}><CardContent className="p-3"><p className="text-xs font-bold" style={{ color: "#64748B" }}>{emoji} {l}</p><p className="text-lg font-black">{v ?? 0}</p></CardContent></Card>
        ))}
      </div>
      {lowPressure.length > 0 && <div className="rounded-2xl p-3 text-[13px] font-bold" style={{ background: "#FEF3C7", border: "1px solid #FDE68A", color: "#92400E" }}>⚠️ {lowPressure.length} cylinder(s) below 50 bar: {lowPressure.map((x) => x.serial).join(", ")} — swap before they run out.</div>}
      <Card className="overflow-hidden"><div className="h-1 w-full" style={{ background: "linear-gradient(90deg,#00A69C,#0056D2)" }} /><CardHeader><CardTitle className="text-base">🛢️ Cylinders, manifolds &amp; wall points</CardTitle></CardHeader>
        <CardContent className="space-y-3 overflow-x-auto text-sm">
          {canEdit ? (
            <div className="flex flex-wrap gap-2 rounded-2xl p-3" style={{ background: "#F8FAFC" }}>
              <Input className="w-36 rounded-lg" placeholder="Serial / point ID *" value={c.serial} onChange={(e) => setC({ ...c, serial: e.target.value })} />
              <select aria-label="Type" className={sel} style={selStyle} value={c.kind} onChange={(e) => setC({ ...c, kind: e.target.value })}><option value="cylinder">Cylinder</option><option value="manifold">Central manifold</option><option value="wall_point">Wall point</option><option value="liquid_tank">Liquid O₂ tank</option></select>
              <select aria-label="Size" className={sel} style={selStyle} value={c.size} onChange={(e) => setC({ ...c, size: e.target.value })}>{["D", "E", "F", "G", "H", "J", "Bulk"].map((s) => <option key={s} value={s}>Size {s}</option>)}</select>
              <Input className="w-28 rounded-lg" placeholder="Pressure (bar)" inputMode="decimal" value={c.pressure} onChange={(e) => setC({ ...c, pressure: e.target.value })} />
              <Input className="w-40 rounded-lg" placeholder="Location (ICU, Theatre…)" value={c.location} onChange={(e) => setC({ ...c, location: e.target.value })} />
              <Button size="sm" disabled={saving} onClick={addCyl} className="rounded-full text-white" style={{ background: "#059669" }}>+ Add</Button>
            </div>
          ) : null}
          <Table>
            <TableHeader><TableRow style={{ background: "#0F4C5C" }}><TableHead className="text-white">Serial</TableHead><TableHead className="text-white">Type</TableHead><TableHead className="text-white">Pressure</TableHead><TableHead className="text-white">Location</TableHead><TableHead className="text-white">Status</TableHead></TableRow></TableHeader>
            <TableBody>
              {cyls.map((x) => (
                <TableRow key={x.id} style={{ background: x.status === "empty" ? "#FEF2F2" : "#FFFFFF" }}>
                  <TableCell className="font-bold">{x.serial}</TableCell>
                  <TableCell>{x.kind.replace("_", " ")} {x.kind === "cylinder" ? `· ${x.size}` : ""}</TableCell>
                  <TableCell>{x.pressure_bar != null ? <span><b style={{ color: pressureColor(x.pressure_bar) }}>{x.pressure_bar} bar</b><span className="block h-1.5 w-20 rounded-full mt-1" style={{ background: "#E2E8F0" }}><span className="block h-1.5 rounded-full" style={{ width: `${pressurePct(x.pressure_bar)}%`, background: pressureColor(x.pressure_bar) }} /></span></span> : "—"}</TableCell>
                  <TableCell>{x.location ?? "—"}</TableCell>
                  <TableCell>{canEdit ? (
                    <select aria-label="Status" className={sel} style={selStyle} value={x.status} onChange={(e) => void setStatus(x.id, e.target.value)}><option value="available">Available</option><option value="in_use">In use</option><option value="empty">Empty / refill needed</option></select>
                  ) : <Badge variant={x.status === "empty" ? "destructive" : "outline"}>{x.status.replace("_", " ")}</Badge>}</TableCell>
                </TableRow>
              ))}
              {!cyls.length ? <TableRow><TableCell colSpan={5} style={{ color: "#64748B" }}>No cylinders recorded yet. Add your first cylinder / wall point above.</TableCell></TableRow> : null}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <Card className="overflow-hidden"><div className="h-1 w-full" style={{ background: "#7C3AED" }} /><CardHeader><CardTitle className="text-base">💸 Refills &amp; suppliers</CardTitle></CardHeader>
        <CardContent className="space-y-3 text-sm">
          {canRefill ? (
            <div className="flex flex-wrap gap-2 rounded-2xl p-3" style={{ background: "#F8FAFC" }}>
              <select aria-label="Cylinder" className={sel} style={selStyle} value={r.cylinder} onChange={(e) => setR({ ...r, cylinder: e.target.value })}><option value="">Cylinder (optional)</option>{cyls.map((x) => <option key={x.id} value={x.id}>{x.serial}</option>)}</select>
              <Input className="w-44 rounded-lg" placeholder="Supplier" value={r.vendor} onChange={(e) => setR({ ...r, vendor: e.target.value })} />
              <Input className="w-32 rounded-lg" placeholder="Cost ₦" inputMode="decimal" value={r.cost} onChange={(e) => setR({ ...r, cost: e.target.value })} />
              <Button size="sm" onClick={addRefill} className="rounded-full text-white" style={{ background: "#7C3AED" }}>Record refill</Button>
            </div>
          ) : null}
          {refills.length === 0 ? <p style={{ color: "#64748B" }}>No refills yet.</p> : <ul className="divide-y">{refills.map((x) => <li key={x.id} className="flex justify-between py-1.5"><span>{new Date(x.created_at).toLocaleDateString("en-NG")} · {x.vendor ?? "Supplier"} {x.cylinder_id ? `· ${cyls.find((y) => y.id === x.cylinder_id)?.serial ?? ""}` : ""}</span><b>{naira(x.cost_kobo)}</b></li>)}</ul>}
        </CardContent>
      </Card>
    </div>
  );
}

function Billing({ orders, pats, canPay, canVet, onDone }: { orders: Order[]; pats: Record<string, Pat>; canPay: boolean; canVet: boolean; onDone: () => Promise<void> }) {
  const vet = orders.filter((o) => o.billing_status === "awaiting_vetting");
  const pay = orders.filter((o) => o.billing_status === "awaiting_payment");
  const done = orders.filter((o) => o.status === "stopped" && o.billing_status === "paid").slice(0, 20);
  const usage = (o: Order) => `${Number(o.hours || 0).toFixed(1)} h · ${Number(o.lpm_hours || 0).toFixed(1)} L/min-hours`;
  const vetTotal = vet.reduce((s, x) => s + Number(x.total_kobo || 0), 0);
  const payTotal = pay.reduce((s, x) => s + Number(x.amount_due_kobo || 0), 0);
  return (
    <div className="space-y-4">
      <Card className="overflow-hidden" style={{ borderTop: "4px solid #7C3AED" }}><CardHeader><CardTitle className="text-base">🛡️ HMO / NHIA — awaiting vetting ({vet.length}) • {naira(vetTotal)}</CardTitle><p className="text-[12px] font-normal" style={{ color: "#64748B" }}>NHIA / HMO desk: enter pre-auth code + co-pay %. Patient pays only the co-pay.</p></CardHeader>
        <CardContent className="space-y-2 text-sm">{vet.length ? vet.map((o) => <VetRow key={o.id} o={o} p={pats[o.hospital_patient_id]} usage={usage(o)} canVet={canVet} onDone={onDone} />) : <p style={{ color: "#64748B" }}>Nothing to vet. 🎉</p>}</CardContent></Card>
      <Card className="overflow-hidden" style={{ borderTop: "4px solid #059669" }}><CardHeader><CardTitle className="text-base">💳 Awaiting payment at cashier ({pay.length}) • {naira(payTotal)} to collect</CardTitle></CardHeader>
        <CardContent className="space-y-2 text-sm">{pay.length ? pay.map((o) => <PayRow key={o.id} o={o} p={pats[o.hospital_patient_id]} usage={usage(o)} canPay={canPay} onDone={onDone} />) : <p style={{ color: "#64748B" }}>No oxygen bills waiting.</p>}</CardContent></Card>
      <Card className="overflow-hidden" style={{ borderTop: "4px solid #0056D2" }}><CardHeader><CardTitle className="text-base">✅ Settled oxygen bills</CardTitle></CardHeader>
        <CardContent className="text-sm">{done.length === 0 ? <p style={{ color: "#64748B" }}>No settled bills yet.</p> : <ul className="divide-y">{done.map((o) => <li key={o.id} className="flex justify-between py-1.5"><span>{pats[o.hospital_patient_id]?.full_name ?? "Patient"} · {usage(o)} {o.payment_method ? `• ${o.payment_method}` : ""}</span><b>{naira(o.total_kobo)}</b></li>)}</ul>}</CardContent></Card>
    </div>
  );
}

function VetRow({ o, p, usage, canVet, onDone }: { o: Order; p?: Pat; usage: string; canVet: boolean; onDone: () => Promise<void> }) {
  const [pre, setPre] = useState(""); const [cp, setCp] = useState("10");
  async function go() {
    const n = Number(cp);
    if (!(n >= 0 && n <= 100)) { toast.error("Co-pay % must be 0–100"); return; }
    if (!pre.trim()) { toast.error("Enter pre-auth code from HMO / NHIA"); return; }
    if (!confirm(`Approve ${p?.full_name} for ${naira(o.total_kobo)}? Patient will pay ${n}% = ${naira(Math.round(Number(o.total_kobo) * n / 100))}.`)) return;
    const { error } = await supabase.rpc("hms_oxygen_vet", { _order_id: o.id, _preauth: pre.trim(), _copay_percent: n });
    if (error) toast.error(error.message); else { toast.success(n === 0 ? "Vetted — fully covered, marked paid" : "Vetted — sent to cashier for co-pay"); await onDone(); }
  }
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3" style={{ background: "#F8FAFC" }}>
      <span><b>{p?.full_name}</b> · {payerLabel(p)} • {usage} • tariff <b>{naira(o.total_kobo)}</b></span>
      {canVet ? <span className="flex gap-2 flex-wrap"><Input className="w-36 rounded-lg" placeholder="Pre-auth code *" value={pre} onChange={(e) => setPre(e.target.value)} /><label className="flex items-center gap-1 text-[12px] font-bold">Co-pay % <Input className="w-20 rounded-lg" aria-label="Co-pay %" inputMode="decimal" value={cp} onChange={(e) => setCp(e.target.value)} /></label><Button size="sm" className="rounded-full text-white" style={{ background: "#7C3AED" }} onClick={go}>Approve</Button></span> : <span className="text-[12px]" style={{ color: "#64748B" }}>NHIA / HMO desk only</span>}
    </div>
  );
}

function PayRow({ o, p, usage, canPay, onDone }: { o: Order; p?: Pat; usage: string; canPay: boolean; onDone: () => Promise<void> }) {
  const [m, setM] = useState("cash");
  async function go() {
    if (!confirm(`Mark ${naira(o.amount_due_kobo)} as PAID by ${m} for ${p?.full_name}?`)) return;
    const { error } = await supabase.rpc("hms_oxygen_pay", { _order_id: o.id, _method: m });
    if (error) toast.error(error.message); else { toast.success("Payment recorded"); await onDone(); }
  }
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3" style={{ background: "#F8FAFC" }}>
      <span><b>{p?.full_name}</b> · {usage} · <strong>{naira(o.amount_due_kobo)}</strong> due {o.preauth_code ? `• Pre-auth: ${o.preauth_code}` : ""}</span>
      {canPay ? <span className="flex gap-2"><select aria-label="Method" className={sel} style={selStyle} value={m} onChange={(e) => setM(e.target.value)}><option value="cash">Cash</option><option value="transfer">Transfer</option><option value="pos">POS</option><option value="hmo">HMO / NHIA</option></select><Button size="sm" className="rounded-full text-white" style={{ background: "#059669" }} onClick={go}>Mark paid</Button></span> : <span className="text-[12px]" style={{ color: "#64748B" }}>Cashier only</span>}
    </div>
  );
}

function History({ orders, pats }: { orders: Order[]; pats: Record<string, Pat> }) {
  const done = orders.filter((o) => o.status === "stopped").slice(0, 50);
  if (!done.length) return <Card><CardContent className="p-6 text-sm" style={{ color: "#64748B" }}>No completed oxygen therapy yet.</CardContent></Card>;
  return (
    <Card className="overflow-hidden"><div className="h-1 w-full" style={{ background: "#0F4C5C" }} /><CardHeader><CardTitle className="text-base">📋 Completed oxygen therapy ({done.length})</CardTitle></CardHeader>
      <CardContent className="overflow-x-auto p-0">
        <Table><TableHeader><TableRow style={{ background: "#0F4C5C" }}><TableHead className="text-white">Patient</TableHead><TableHead className="text-white">Mode / Flow</TableHead><TableHead className="text-white">Usage</TableHead><TableHead className="text-white">Bill</TableHead><TableHead className="text-white">Billing</TableHead><TableHead className="text-white">Stopped</TableHead></TableRow></TableHeader>
          <TableBody>{done.map((o) => { const p = pats[o.hospital_patient_id]; const st = STATUS_STYLE[o.billing_status] || STATUS_STYLE.pending; return (
            <TableRow key={o.id}><TableCell><b>{p?.full_name || "Patient"}</b><br /><span className="text-[11px]" style={{ color: "#64748B" }}>{displayMRN(p)} • {payerLabel(p)}</span></TableCell><TableCell>{MODES[o.delivery_mode]?.label || o.delivery_mode}<br /><span className="text-[11px]" style={{ color: "#64748B" }}>{o.target_lpm} L/min • {o.priority}</span></TableCell><TableCell>{Number(o.hours || 0).toFixed(1)} h<br /><span className="text-[11px]" style={{ color: "#64748B" }}>{Number(o.lpm_hours || 0).toFixed(1)} L/min-h</span></TableCell><TableCell><b>{naira(o.total_kobo)}</b><br /><span className="text-[11px]" style={{ color: "#64748B" }}>Due: {naira(o.amount_due_kobo)}</span></TableCell><TableCell><span className="text-[11px] font-black px-2 py-0.5 rounded-full" style={{ background: st.bg, color: st.fg }}>{String(o.billing_status || "").replaceAll("_", " ").toUpperCase()}</span></TableCell><TableCell className="text-[12px]">{o.stopped_at ? new Date(o.stopped_at).toLocaleString("en-NG") : "—"}</TableCell></TableRow>
          ); })}</TableBody></Table>
      </CardContent></Card>
  );
}

function Rates({ hid, rates, onSaved }: { hid: string; rates: Rates; onSaved: () => void }) {
  const [mode, setMode] = useState(rates.mode); const [hr, setHr] = useState(String(rates.perHourKobo / 100)); const [lpm, setLpm] = useState(String(rates.perLpmHourKobo / 100));
  useEffect(() => { setMode(rates.mode); setHr(String(rates.perHourKobo / 100)); setLpm(String(rates.perLpmHourKobo / 100)); }, [rates]);
  async function save() {
    const h = Number(hr); const l = Number(lpm);
    if (!(h >= 0 && l >= 0)) { toast.error("Rates must be 0 or more"); return; }
    const { error } = await supabase.from("hospitals").update({ oxygen_billing_mode: mode, oxygen_rate_per_hour_kobo: Math.round(h * 100), oxygen_rate_per_lpm_hour_kobo: Math.round(l * 100) }).eq("id", hid);
    if (error) toast.error(error.message); else { toast.success("Oxygen rates saved"); onSaved(); }
  }
  const exampleHourly = Math.round(Number(hr || 0) * 3);
  const exampleLpm = Math.round(Number(lpm || 0) * 2 * 3);
  return (
    <Card className="overflow-hidden"><div className="h-1 w-full" style={{ background: "linear-gradient(90deg,#0056D2,#00A69C)" }} /><CardHeader><CardTitle className="text-base">⚙️ Oxygen billing rates — Admin only</CardTitle><p className="text-[12px] font-normal" style={{ color: "#64748B" }}>Changing rates affects NEW bills only. Old bills keep their old total.</p></CardHeader>
      <CardContent className="space-y-3 text-sm">
        <label className="block"><span className="text-xs font-bold" style={{ color: "#64748B" }}>Billing rule</span>
          <select aria-label="Billing rule" className={`${sel} w-full max-w-[420px] rounded-lg mt-1`} style={selStyle} value={mode} onChange={(e) => setMode(e.target.value)}><option value="hourly">Fixed rate per hour (part hours round up)</option><option value="lpm">By volume (per L/min per hour)</option></select></label>
        <div className="flex flex-wrap gap-3">
          <label className="space-y-1 block"><span className="text-xs font-bold" style={{ color: "#64748B" }}>₦ per hour</span><Input className="w-36 rounded-lg" inputMode="decimal" value={hr} onChange={(e) => setHr(e.target.value)} /></label>
          <label className="space-y-1 block"><span className="text-xs font-bold" style={{ color: "#64748B" }}>₦ per L/min-hour</span><Input className="w-36 rounded-lg" inputMode="decimal" value={lpm} onChange={(e) => setLpm(e.target.value)} /></label>
        </div>
        <div className="rounded-2xl p-3 text-[13px]" style={{ background: "#EFF6FF", border: "1px solid #BFDBFE" }}>Example: 3 hours at 2 L/min = <b>{mode === "lpm" ? nairaFromNaira(exampleLpm) : nairaFromNaira(exampleHourly)}</b> with the {mode === "lpm" ? "volume" : "hourly"} rule.</div>
        <Button onClick={save} className="rounded-full text-white h-10 px-6 font-black" style={{ background: "#0056D2" }}>Save rates</Button>
      </CardContent></Card>
  );
}
