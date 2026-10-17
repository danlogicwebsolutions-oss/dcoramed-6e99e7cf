import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { smsPatientAboutOrder } from "@/lib/hospital-order-sms.functions";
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
import { Wind } from "lucide-react";

export const Route = createFileRoute("/_authenticated/hospital-oxygen")({
  head: () => ({
    meta: [
      { title: "Oxygen Therapy & Cylinders — D-Coramed" },
      { name: "description", content: "Prescribe oxygen, run the nurse oxygen queue, track cylinders and refills, and bill oxygen to the cashier or NHIS desk." },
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
};
type Cyl = { id: string; serial: string; size: string; kind: string; pressure_bar: number | null; location: string | null; status: string };
type Refill = { id: string; vendor: string | null; cost_kobo: number; status: string; created_at: string; cylinder_id: string | null };
type Pat = { id: string; full_name: string; mrn: string | null; payer_type: string | null; hmo_provider: string | null };

const naira = (k: number) => `₦${(k / 100).toLocaleString("en-NG")}`;
const MODES: Record<string, string> = { nasal_cannula: "Nasal cannula", simple_mask: "Simple face mask", non_rebreather: "Non-rebreather mask", venturi: "Venturi mask", ventilator: "Mechanical ventilator" };
const PRIO: Record<string, string> = { stat: "bg-destructive text-destructive-foreground", urgent: "bg-amber-500 text-white", routine: "bg-muted text-foreground" };
const sel = "h-9 rounded-md border bg-background px-2 text-sm";

function OxygenDesk() {
  const ctx = useHospital();
  const hid = ctx.hospital?.id ?? null;
  const role = ctx.jobRole;
  const has = (...r: JobRole[]) => role === "hospital_admin" || (role !== null && r.includes(role));
  const [orders, setOrders] = useState<Order[]>([]);
  const [cyls, setCyls] = useState<Cyl[]>([]);
  const [refills, setRefills] = useState<Refill[]>([]);
  const [pats, setPats] = useState<Record<string, Pat>>({});

  const load = useCallback(async () => {
    if (!hid) return;
    const [o, c, r] = await Promise.all([
      supabase.from("hospital_oxygen_orders").select("*").eq("hospital_id", hid).order("created_at", { ascending: false }).limit(200),
      supabase.from("hospital_oxygen_cylinders").select("id, serial, size, kind, pressure_bar, location, status").eq("hospital_id", hid).order("serial"),
      supabase.from("hospital_oxygen_refills").select("id, vendor, cost_kobo, status, created_at, cylinder_id").eq("hospital_id", hid).order("created_at", { ascending: false }).limit(50),
    ]);
    const os = (o.data ?? []) as Order[];
    setOrders(os); setCyls((c.data ?? []) as Cyl[]); setRefills((r.data ?? []) as Refill[]);
    const ids = [...new Set(os.map((x) => x.hospital_patient_id))];
    if (ids.length) {
      const { data } = await supabase.from("hospital_patients").select("id, full_name, mrn, payer_type, hmo_provider").eq("hospital_id", hid).in("id", ids);
      setPats(Object.fromEntries((data ?? []).map((p) => [p.id, p as Pat])));
    }
  }, [hid]);
  useEffect(() => { void load(); }, [load]);

  const defaultTab = has("doctor") && role === "doctor" ? "prescribe" : has("cashier", "billing_officer", "nhis_billing_officer", "receptionist") && role !== "hospital_admin" ? "billing" : role === "pharmacist" ? "stock" : "queue";

  return (
    <HospitalPortalShell ctx={ctx} title="Oxygen therapy & cylinders" description="Doctors prescribe oxygen, nurses start, adjust and stop it, the store tracks cylinders, and billing collects payment." allowed={["doctor", "nurse", "pharmacist", "cashier", "billing_officer", "nhis_billing_officer", "receptionist", "accountant"]} module="oxygen_management">
      {hid ? (
        <Tabs defaultValue={defaultTab}>
          <TabsList className="flex-wrap">
            <TabsTrigger value="queue">Active oxygen queue</TabsTrigger>
            {has("doctor") ? <TabsTrigger value="prescribe">Prescribe</TabsTrigger> : null}
            <TabsTrigger value="stock">Cylinders & refills</TabsTrigger>
            <TabsTrigger value="billing">Billing</TabsTrigger>
            {role === "hospital_admin" ? <TabsTrigger value="settings">Rates</TabsTrigger> : null}
          </TabsList>
          <TabsContent value="queue"><Queue orders={orders} pats={pats} cyls={cyls} canAct={has("nurse", "doctor")} onDone={load} /></TabsContent>
          <TabsContent value="prescribe"><Prescribe hid={hid} onDone={load} /></TabsContent>
          <TabsContent value="stock"><Stock hid={hid} cyls={cyls} refills={refills} orders={orders} canEdit={has("pharmacist", "nurse")} canRefill={has("pharmacist", "accountant")} onDone={load} /></TabsContent>
          <TabsContent value="billing"><Billing orders={orders} pats={pats} canPay={has("cashier", "billing_officer", "nhis_billing_officer", "receptionist")} canVet={has("nhis_billing_officer")} onDone={load} /></TabsContent>
          <TabsContent value="settings"><Rates hid={hid} /></TabsContent>
        </Tabs>
      ) : null}
    </HospitalPortalShell>
  );
}

async function rpcEvent(id: string, event: string, lpm: number | null, source: string | null, notes = "") {
  const { error } = await supabase.rpc("hms_oxygen_event", { _order_id: id, _event: event, _lpm: lpm as number, _source: source as string, _notes: notes });
  if (error) { toast.error(error.message); return false; }
  return true;
}

function Queue({ orders, pats, cyls, canAct, onDone }: { orders: Order[]; pats: Record<string, Pat>; cyls: Cyl[]; canAct: boolean; onDone: () => Promise<void> }) {
  const active = orders.filter((o) => o.status === "pending" || o.status === "running");
  const prioRank: Record<string, number> = { stat: 0, urgent: 1, routine: 2 };
  active.sort((a, b) => (prioRank[a.priority] ?? 3) - (prioRank[b.priority] ?? 3));
  if (!active.length) return <Card><CardContent className="p-6 text-sm text-muted-foreground">No patients on oxygen or waiting for oxygen.</CardContent></Card>;
  return <div className="grid gap-3 md:grid-cols-2">{active.map((o) => <QueueCard key={o.id} o={o} p={pats[o.hospital_patient_id]} cyls={cyls} canAct={canAct} onDone={onDone} />)}</div>;
}

function QueueCard({ o, p, cyls, canAct, onDone }: { o: Order; p?: Pat; cyls: Cyl[]; canAct: boolean; onDone: () => Promise<void> }) {
  const [lpm, setLpm] = useState(String(o.current_lpm ?? o.target_lpm));
  const [src, setSrc] = useState("");
  const avail = cyls.filter((c) => c.status === "available");
  const run = async (ev: string, l: number | null, s: string | null) => { if (await rpcEvent(o.id, ev, l, s)) { toast.success(ev === "stop" ? "Oxygen stopped and bill sent" : "Saved"); await onDone(); } };
  const mins = o.started_at ? Math.round((Date.now() - new Date(o.started_at).getTime()) / 60000) : 0;
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center justify-between gap-2 text-base">
          <span className="flex items-center gap-2"><Wind className="h-4 w-4 text-primary" />{p?.full_name ?? "Patient"}</span>
          <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold uppercase ${PRIO[o.priority]}`}>{o.priority}</span>
        </CardTitle>
        <p className="text-xs text-muted-foreground">{p?.mrn ?? ""} · {p?.payer_type && p.payer_type !== "private" ? `HMO ${p.hmo_provider ?? ""}` : "Private"}</p>
      </CardHeader>
      <CardContent className="space-y-2 text-sm">
        <p>{MODES[o.delivery_mode]} · target {o.target_lpm} L/min · {o.target_hours ? `${o.target_hours} h` : "continuous"}</p>
        {o.notes ? <p className="text-xs text-muted-foreground">{o.notes}</p> : null}
        {o.status === "running" ? (
          <p className="font-medium text-primary">Running {Math.floor(mins / 60)}h {mins % 60}m · {o.current_lpm} L/min · source {o.current_source ?? "—"}</p>
        ) : <Badge variant="outline">Waiting to start</Badge>}
        {canAct ? (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Input className="w-20" inputMode="decimal" aria-label="Flow rate L/min" value={lpm} onChange={(e) => setLpm(e.target.value)} />
            <select aria-label="Cylinder or wall point" className={sel} value={src} onChange={(e) => setSrc(e.target.value)}>
              <option value="">Cylinder / wall point…</option>
              {avail.map((c) => <option key={c.id} value={c.serial}>{c.serial} ({c.kind === "cylinder" ? `size ${c.size}` : c.kind.replace("_", " ")}{c.location ? `, ${c.location}` : ""})</option>)}
            </select>
            {o.status === "pending" ? (
              <Button size="sm" onClick={() => { if (!src) { toast.error("Pick a cylinder or wall point"); return; } void run("start", Number(lpm), src); }}>Start oxygen</Button>
            ) : (
              <>
                <Button size="sm" variant="outline" onClick={() => void run("flow_change", Number(lpm), null)}>Change flow</Button>
                <Button size="sm" variant="outline" onClick={() => { if (!src) { toast.error("Pick the new cylinder"); return; } void run("cylinder_change", null, src); }}>Change cylinder</Button>
                <Button size="sm" variant="destructive" onClick={() => void run("stop", null, null)}>Stop oxygen</Button>
              </>
            )}
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}

function Prescribe({ hid, onDone }: { hid: string; onDone: () => Promise<void> }) {
  const [q, setQ] = useState("");
  const [res, setRes] = useState<Pat[]>([]);
  const [pat, setPat] = useState<Pat | null>(null);
  const [f, setF] = useState({ mode: "nasal_cannula", lpm: "2", hours: "", priority: "routine", notes: "" });
  useEffect(() => {
    if (q.trim().length < 2) { setRes([]); return; }
    const t = setTimeout(async () => {
      const s = q.trim().replace(/[%,()]/g, "");
      const { data } = await supabase.from("hospital_patients").select("id, full_name, mrn, payer_type, hmo_provider").eq("hospital_id", hid).or(`full_name.ilike.%${s}%,mrn.ilike.%${s}%`).limit(8);
      setRes((data ?? []) as Pat[]);
    }, 300);
    return () => clearTimeout(t);
  }, [q, hid]);
  async function submit() {
    if (!pat) { toast.error("Choose a patient"); return; }
    const lpm = Number(f.lpm);
    if (!(lpm > 0 && lpm <= 60)) { toast.error("Flow rate must be 1–60 L/min"); return; }
    const { data: enc } = await supabase.from("hospital_encounters").select("id").eq("hospital_id", hid).eq("hospital_patient_id", pat.id).is("closed_at", null).order("created_at", { ascending: false }).limit(1).maybeSingle();
    const { error } = await supabase.from("hospital_oxygen_orders").insert({
      hospital_id: hid, hospital_patient_id: pat.id, encounter_id: enc?.id ?? null, delivery_mode: f.mode, target_lpm: lpm,
      target_hours: f.hours ? Number(f.hours) : null, priority: f.priority, notes: f.notes.trim() || null,
    });
    if (error) { toast.error(error.message); return; }
    if (enc?.id) void smsPatientAboutOrder({ data: { encounterId: enc.id, kind: "oxygen" } }).catch(() => {});
    toast.success("Oxygen order sent to the nurses' oxygen queue");
    setPat(null); setQ(""); setF({ mode: "nasal_cannula", lpm: "2", hours: "", priority: "routine", notes: "" });
    await onDone();
  }
  return (
    <Card>
      <CardHeader><CardTitle className="text-base">Prescribe oxygen therapy</CardTitle></CardHeader>
      <CardContent className="space-y-3 text-sm">
        {pat ? (
          <p>Patient: <strong>{pat.full_name}</strong> {pat.mrn ? `(${pat.mrn})` : ""} <Button size="sm" variant="ghost" onClick={() => setPat(null)}>Change</Button></p>
        ) : (
          <div>
            <Input placeholder="Search patient name or file number…" value={q} onChange={(e) => setQ(e.target.value)} />
            <ul className="mt-1 divide-y rounded-md border empty:hidden">{res.map((p) => <li key={p.id}><button type="button" className="w-full px-3 py-2 text-left hover:bg-muted" onClick={() => setPat(p)}>{p.full_name} <span className="text-xs text-muted-foreground">{p.mrn}</span></button></li>)}</ul>
          </div>
        )}
        <div className="grid gap-2 sm:grid-cols-4">
          <label className="space-y-1"><span className="text-xs text-muted-foreground">Delivery mode</span>
            <select className={`${sel} w-full`} value={f.mode} onChange={(e) => setF({ ...f, mode: e.target.value })}>{Object.entries(MODES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
          <label className="space-y-1"><span className="text-xs text-muted-foreground">Flow rate (L/min)</span><Input inputMode="decimal" value={f.lpm} onChange={(e) => setF({ ...f, lpm: e.target.value })} /></label>
          <label className="space-y-1"><span className="text-xs text-muted-foreground">Duration hours (blank = continuous)</span><Input inputMode="decimal" value={f.hours} onChange={(e) => setF({ ...f, hours: e.target.value })} /></label>
          <label className="space-y-1"><span className="text-xs text-muted-foreground">Priority</span>
            <select className={`${sel} w-full`} value={f.priority} onChange={(e) => setF({ ...f, priority: e.target.value })}><option value="stat">Stat</option><option value="urgent">Urgent</option><option value="routine">Routine</option></select></label>
        </div>
        <Input placeholder="Notes (e.g. target SpO₂ ≥ 94%)" value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} />
        <Button onClick={submit}>Send to oxygen queue</Button>
      </CardContent>
    </Card>
  );
}

function Stock({ hid, cyls, refills, orders, canEdit, canRefill, onDone }: { hid: string; cyls: Cyl[]; refills: Refill[]; orders: Order[]; canEdit: boolean; canRefill: boolean; onDone: () => Promise<void> }) {
  const [c, setC] = useState({ serial: "", size: "E", kind: "cylinder", pressure: "", location: "" });
  const [r, setR] = useState({ cylinder: "", vendor: "", cost: "" });
  const counts = { available: 0, in_use: 0, empty: 0 } as Record<string, number>;
  cyls.forEach((x) => { counts[x.status] = (counts[x.status] ?? 0) + 1; });
  const spent = refills.reduce((s, x) => s + x.cost_kobo, 0);
  const earned = orders.reduce((s, x) => s + x.total_kobo, 0);
  async function addCyl() {
    if (!c.serial.trim()) { toast.error("Enter a serial or wall point ID"); return; }
    const { error } = await supabase.from("hospital_oxygen_cylinders").insert({ hospital_id: hid, serial: c.serial.trim(), size: c.size, kind: c.kind, pressure_bar: c.pressure ? Number(c.pressure) : null, location: c.location.trim() || null, last_checked_at: new Date().toISOString() });
    if (error) { toast.error(error.message); return; }
    setC({ ...c, serial: "", pressure: "" }); await onDone();
  }
  async function setStatus(id: string, status: string) {
    const { error } = await supabase.from("hospital_oxygen_cylinders").update({ status, updated_at: new Date().toISOString() }).eq("id", id).eq("hospital_id", hid);
    if (error) toast.error(error.message); else await onDone();
  }
  async function addRefill() {
    const cost = Math.round(Number(r.cost || 0) * 100);
    const { error } = await supabase.from("hospital_oxygen_refills").insert({ hospital_id: hid, cylinder_id: r.cylinder || null, vendor: r.vendor.trim() || null, cost_kobo: cost, status: "received" });
    if (error) { toast.error(error.message); return; }
    if (r.cylinder) await supabase.from("hospital_oxygen_cylinders").update({ status: "available", last_checked_at: new Date().toISOString() }).eq("id", r.cylinder).eq("hospital_id", hid);
    setR({ cylinder: "", vendor: "", cost: "" }); toast.success("Refill recorded"); await onDone();
  }
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-5">
        {[["Available", counts["available"]], ["In use", counts["in_use"]], ["Empty / refill", counts["empty"]], ["Refill spend", naira(spent)], ["Oxygen billed", naira(earned)]].map(([l, v]) => (
          <Card key={String(l)}><CardContent className="p-3"><p className="text-xs text-muted-foreground">{l}</p><p className="text-lg font-bold">{v ?? 0}</p></CardContent></Card>
        ))}
      </div>
      <Card>
        <CardHeader><CardTitle className="text-base">Cylinders, manifolds & wall points</CardTitle></CardHeader>
        <CardContent className="space-y-3 overflow-x-auto text-sm">
          {canEdit ? (
            <div className="flex flex-wrap gap-2">
              <Input className="w-36" placeholder="Serial / point ID" value={c.serial} onChange={(e) => setC({ ...c, serial: e.target.value })} />
              <select aria-label="Type" className={sel} value={c.kind} onChange={(e) => setC({ ...c, kind: e.target.value })}><option value="cylinder">Cylinder</option><option value="manifold">Central manifold</option><option value="wall_point">Wall point</option><option value="liquid_tank">Liquid O₂ tank</option></select>
              <select aria-label="Size" className={sel} value={c.size} onChange={(e) => setC({ ...c, size: e.target.value })}>{["D", "E", "F", "G", "H", "J", "Bulk"].map((s) => <option key={s} value={s}>Size {s}</option>)}</select>
              <Input className="w-28" placeholder="Pressure (bar)" inputMode="decimal" value={c.pressure} onChange={(e) => setC({ ...c, pressure: e.target.value })} />
              <Input className="w-40" placeholder="Location (ICU, Theatre…)" value={c.location} onChange={(e) => setC({ ...c, location: e.target.value })} />
              <Button size="sm" onClick={addCyl}>Add</Button>
            </div>
          ) : null}
          <Table>
            <TableHeader><TableRow><TableHead>Serial</TableHead><TableHead>Type</TableHead><TableHead>Pressure</TableHead><TableHead>Location</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
            <TableBody>
              {cyls.map((x) => (
                <TableRow key={x.id}>
                  <TableCell className="font-medium">{x.serial}</TableCell>
                  <TableCell>{x.kind.replace("_", " ")} {x.kind === "cylinder" ? `· ${x.size}` : ""}</TableCell>
                  <TableCell>{x.pressure_bar != null ? `${x.pressure_bar} bar` : "—"}</TableCell>
                  <TableCell>{x.location ?? "—"}</TableCell>
                  <TableCell>{canEdit ? (
                    <select aria-label="Status" className={sel} value={x.status} onChange={(e) => void setStatus(x.id, e.target.value)}><option value="available">Available</option><option value="in_use">In use</option><option value="empty">Empty / refill needed</option></select>
                  ) : <Badge variant={x.status === "empty" ? "destructive" : "outline"}>{x.status.replace("_", " ")}</Badge>}</TableCell>
                </TableRow>
              ))}
              {!cyls.length ? <TableRow><TableCell colSpan={5} className="text-muted-foreground">No cylinders recorded yet.</TableCell></TableRow> : null}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle className="text-base">Refills & suppliers</CardTitle></CardHeader>
        <CardContent className="space-y-3 text-sm">
          {canRefill ? (
            <div className="flex flex-wrap gap-2">
              <select aria-label="Cylinder" className={sel} value={r.cylinder} onChange={(e) => setR({ ...r, cylinder: e.target.value })}><option value="">Cylinder (optional)</option>{cyls.map((x) => <option key={x.id} value={x.id}>{x.serial}</option>)}</select>
              <Input className="w-44" placeholder="Supplier" value={r.vendor} onChange={(e) => setR({ ...r, vendor: e.target.value })} />
              <Input className="w-32" placeholder="Cost ₦" inputMode="decimal" value={r.cost} onChange={(e) => setR({ ...r, cost: e.target.value })} />
              <Button size="sm" onClick={addRefill}>Record refill</Button>
            </div>
          ) : null}
          <ul className="divide-y">{refills.map((x) => <li key={x.id} className="flex justify-between py-1.5"><span>{new Date(x.created_at).toLocaleDateString("en-NG")} · {x.vendor ?? "Supplier"} {x.cylinder_id ? `· ${cyls.find((y) => y.id === x.cylinder_id)?.serial ?? ""}` : ""}</span><span>{naira(x.cost_kobo)}</span></li>)}</ul>
        </CardContent>
      </Card>
    </div>
  );
}

function Billing({ orders, pats, canPay, canVet, onDone }: { orders: Order[]; pats: Record<string, Pat>; canPay: boolean; canVet: boolean; onDone: () => Promise<void> }) {
  const vet = orders.filter((o) => o.billing_status === "awaiting_vetting");
  const pay = orders.filter((o) => o.billing_status === "awaiting_payment");
  const done = orders.filter((o) => o.status === "stopped" && o.billing_status === "paid").slice(0, 20);
  const usage = (o: Order) => `${o.hours} h · ${o.lpm_hours} L/min-hours`;
  return (
    <div className="space-y-4">
      <Card><CardHeader><CardTitle className="text-base">HMO / NHIS — awaiting vetting ({vet.length})</CardTitle></CardHeader>
        <CardContent className="space-y-2 text-sm">{vet.length ? vet.map((o) => <VetRow key={o.id} o={o} p={pats[o.hospital_patient_id]} usage={usage(o)} canVet={canVet} onDone={onDone} />) : <p className="text-muted-foreground">Nothing to vet.</p>}</CardContent></Card>
      <Card><CardHeader><CardTitle className="text-base">Awaiting payment at cashier ({pay.length})</CardTitle></CardHeader>
        <CardContent className="space-y-2 text-sm">{pay.length ? pay.map((o) => <PayRow key={o.id} o={o} p={pats[o.hospital_patient_id]} usage={usage(o)} canPay={canPay} onDone={onDone} />) : <p className="text-muted-foreground">No oxygen bills waiting.</p>}</CardContent></Card>
      <Card><CardHeader><CardTitle className="text-base">Settled oxygen bills</CardTitle></CardHeader>
        <CardContent className="text-sm"><ul className="divide-y">{done.map((o) => <li key={o.id} className="flex justify-between py-1.5"><span>{pats[o.hospital_patient_id]?.full_name ?? "Patient"} · {usage(o)}</span><span>{naira(o.total_kobo)}</span></li>)}</ul></CardContent></Card>
    </div>
  );
}

function VetRow({ o, p, usage, canVet, onDone }: { o: Order; p?: Pat; usage: string; canVet: boolean; onDone: () => Promise<void> }) {
  const [pre, setPre] = useState(""); const [cp, setCp] = useState("10");
  async function go() {
    const { error } = await supabase.rpc("hms_oxygen_vet", { _order_id: o.id, _preauth: pre, _copay_percent: Number(cp) });
    if (error) toast.error(error.message); else { toast.success("Vetted"); await onDone(); }
  }
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-2">
      <span>{p?.full_name} · {p?.hmo_provider ?? "HMO"} · {usage} · tariff {naira(o.total_kobo)}</span>
      {canVet ? <span className="flex gap-2"><Input className="w-32" placeholder="Pre-auth code" value={pre} onChange={(e) => setPre(e.target.value)} /><Input className="w-20" aria-label="Co-pay %" value={cp} onChange={(e) => setCp(e.target.value)} /><Button size="sm" onClick={go}>Approve</Button></span> : null}
    </div>
  );
}

function PayRow({ o, p, usage, canPay, onDone }: { o: Order; p?: Pat; usage: string; canPay: boolean; onDone: () => Promise<void> }) {
  const [m, setM] = useState("cash");
  async function go() {
    const { error } = await supabase.rpc("hms_oxygen_pay", { _order_id: o.id, _method: m });
    if (error) toast.error(error.message); else { toast.success("Payment recorded"); await onDone(); }
  }
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-2">
      <span>{p?.full_name} · {usage} · <strong>{naira(o.amount_due_kobo)}</strong></span>
      {canPay ? <span className="flex gap-2"><select aria-label="Method" className={sel} value={m} onChange={(e) => setM(e.target.value)}><option value="cash">Cash</option><option value="transfer">Transfer</option><option value="pos">POS</option></select><Button size="sm" onClick={go}>Mark paid</Button></span> : null}
    </div>
  );
}

function Rates({ hid }: { hid: string }) {
  const [mode, setMode] = useState("hourly"); const [hr, setHr] = useState(""); const [lpm, setLpm] = useState("");
  useEffect(() => {
    void supabase.from("hospitals").select("oxygen_billing_mode, oxygen_rate_per_hour_kobo, oxygen_rate_per_lpm_hour_kobo").eq("id", hid).maybeSingle().then(({ data }) => {
      if (!data) return;
      setMode(data.oxygen_billing_mode); setHr(String(data.oxygen_rate_per_hour_kobo / 100)); setLpm(String(data.oxygen_rate_per_lpm_hour_kobo / 100));
    });
  }, [hid]);
  async function save() {
    const { error } = await supabase.from("hospitals").update({ oxygen_billing_mode: mode, oxygen_rate_per_hour_kobo: Math.round(Number(hr) * 100), oxygen_rate_per_lpm_hour_kobo: Math.round(Number(lpm) * 100) }).eq("id", hid);
    if (error) toast.error(error.message); else toast.success("Oxygen rates saved");
  }
  return (
    <Card><CardHeader><CardTitle className="text-base">Oxygen billing rates</CardTitle></CardHeader>
      <CardContent className="space-y-3 text-sm">
        <select aria-label="Billing rule" className={sel} value={mode} onChange={(e) => setMode(e.target.value)}><option value="hourly">Fixed rate per hour (part hours round up)</option><option value="lpm">By volume (per L/min per hour)</option></select>
        <div className="flex flex-wrap gap-3">
          <label className="space-y-1"><span className="text-xs text-muted-foreground">₦ per hour</span><Input className="w-32" inputMode="decimal" value={hr} onChange={(e) => setHr(e.target.value)} /></label>
          <label className="space-y-1"><span className="text-xs text-muted-foreground">₦ per L/min-hour</span><Input className="w-32" inputMode="decimal" value={lpm} onChange={(e) => setLpm(e.target.value)} /></label>
        </div>
        <Button onClick={save}>Save rates</Button>
      </CardContent></Card>
  );
}
