import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useHospital } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";
import { Activity, AlertTriangle, CheckCircle2, ClipboardCheck, Clock, RefreshCw, Search, Syringe, UserRound, Wallet } from "lucide-react";

export const Route = createFileRoute("/_authenticated/hospital-injections")({
  head: () => ({
    meta: [
      { title: "Injection & IV Administration — D-Coramed" },
      { name: "description", content: "Nurse injection queue: pending IV, IM, subcutaneous and infusion doses, unpaid balances and administration history." },
      { property: "og:title", content: "Injection & IV Administration — D-Coramed" },
      { property: "og:description", content: "Give and log prescribed injections with a full audit trail." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: InjectionDesk,
});

export interface InjectionRx {
  id: string;
  medication: string;
  dosage: string;
  frequency: string;
  route: string;
  start_date: string | null;
  end_date: string | null;
  injection_status: string | null;
  amount_due_kobo: number;
  amount_paid_kobo: number;
  release_status: string;
  payer_type: string;
  prescribed_by: string | null;
  encounter: { patient: { full_name: string; mrn: string } | null } | null;
}
export interface InjectionDose {
  id: string; prescription_id: string; administered_at: string; dose: string;
  nurse_name: string | null; prescriber_name: string | null; notes: string | null;
}

const ROUTE_LABEL: Record<string, string> = { iv: "IV", im: "IM", sc: "Subcutaneous", infusion: "Infusion" };
const naira = (k: number) => `₦${(k / 100).toLocaleString("en-NG")}`;
const owing = (r: InjectionRx) => Math.max(0, r.amount_due_kobo - r.amount_paid_kobo);

function payLabel(r: InjectionRx) {
  if (r.payer_type === "hmo" && r.release_status === "released") return { text: "HMO approved", tone: "secondary" as const };
  if (r.amount_due_kobo === 0) return { text: "Not billed yet", tone: "outline" as const };
  if (owing(r) === 0) return { text: "Paid", tone: "default" as const };
  return { text: r.amount_paid_kobo > 0 ? "Part paid" : "Unpaid", tone: "destructive" as const };
}

/** State hook: loads injection prescriptions, doses and prescriber names for the hospital. */
function useInjections(hospitalId: string | null) {
  const [rows, setRows] = useState<InjectionRx[]>([]);
  const [doses, setDoses] = useState<InjectionDose[]>([]);
  const [names, setNames] = useState<Record<string, string>>({});
  const load = useCallback(async () => {
    if (!hospitalId) return;
    const { data } = await supabase
      .from("hospital_prescriptions")
      .select("id, medication, dosage, frequency, route, start_date, end_date, injection_status, amount_due_kobo, amount_paid_kobo, release_status, payer_type, prescribed_by, encounter:hospital_encounters(patient:hospital_patients(full_name, mrn))")
      .eq("hospital_id", hospitalId)
      .not("injection_status", "is", null)
      .order("created_at", { ascending: false })
      .limit(300);
    const list = (data ?? []) as unknown as InjectionRx[];
    setRows(list);
    const ids = list.map((r) => r.id);
    if (ids.length) {
      const { data: d } = await supabase.from("hospital_injection_doses").select("id, prescription_id, administered_at, dose, nurse_name, prescriber_name, notes").eq("hospital_id", hospitalId).in("prescription_id", ids).order("administered_at", { ascending: false });
      setDoses((d ?? []) as InjectionDose[]);
    } else setDoses([]);
    const docIds = [...new Set(list.map((r) => r.prescribed_by).filter(Boolean))] as string[];
    if (docIds.length) {
      const { data: p } = await supabase.from("profiles").select("id, full_name").in("id", docIds);
      setNames(Object.fromEntries((p ?? []).map((x) => [x.id, x.full_name ?? "Doctor"])));
    }
  }, [hospitalId]);
  useEffect(() => { void load(); }, [load]);
  return { rows, doses, names, load };
}

const fmtDate = (s: string) => new Date(s).toLocaleDateString("en-NG", { day: "2-digit", month: "short", year: "numeric" });
const fmtTime = (s: string) => new Date(s).toLocaleTimeString("en-NG", { hour: "2-digit", minute: "2-digit" });
const initials = (n?: string | null) => (n ?? "P").split(/\s+/).filter(Boolean).slice(0, 2).map((x) => x[0]?.toUpperCase()).join("");

function Kpi({ icon: Icon, label, value, sub, tone }: { icon: typeof Syringe; label: string; value: string | number; sub: string; tone: "primary" | "destructive" | "accent" | "success" }) {
  const ring = { primary: "bg-primary/10 text-primary", destructive: "bg-destructive/10 text-destructive", accent: "bg-accent/30 text-accent-foreground", success: "bg-primary/15 text-primary" }[tone];
  return (
    <div className="group relative overflow-hidden rounded-2xl border bg-card p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-primary/5 transition group-hover:scale-125" />
      <div className={`mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl ${ring}`}><Icon className="h-5 w-5" /></div>
      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="mt-1 text-3xl font-bold tracking-tight text-foreground">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{sub}</p>
    </div>
  );
}

function PatientCell({ name, mrn }: { name?: string | null; mrn?: string | null }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary/70 text-xs font-bold text-primary-foreground">{initials(name)}</div>
      <div className="min-w-0"><p className="truncate font-semibold text-foreground">{name ?? "Patient"}</p><p className="text-xs text-muted-foreground">{mrn ?? "—"}</p></div>
    </div>
  );
}

function InjectionDesk() {
  const ctx = useHospital();
  const hospitalId = ctx.hospital?.id ?? null;
  const { rows, doses, names, load } = useInjections(hospitalId);
  const [q, setQ] = useState("");
  const [active, setActive] = useState<InjectionRx | null>(null);
  const match = (r?: InjectionRx) => !q.trim() || `${r?.encounter?.patient?.full_name} ${r?.encounter?.patient?.mrn} ${r?.medication}`.toLowerCase().includes(q.toLowerCase());
  const doctorOf = (r?: InjectionRx) => (r?.prescribed_by ? names[r.prescribed_by] ?? "Doctor" : "—");
  const pending = rows.filter((r) => r.injection_status === "pending");
  const done = rows.filter((r) => r.injection_status === "completed");
  const owingRows = rows.filter((r) => owing(r) > 0);
  const totalOwing = owingRows.reduce((s, r) => s + owing(r), 0);
  const today = new Date().toDateString();
  const givenToday = doses.filter((d) => new Date(d.administered_at).toDateString() === today).length;
  const routeMix = useMemo(() => {
    const m: Record<string, number> = {};
    pending.forEach((r) => { const k = ROUTE_LABEL[r.route] ?? r.route ?? "Other"; m[k] = (m[k] ?? 0) + 1; });
    return Object.entries(m);
  }, [pending]);

  return (
    <HospitalPortalShell ctx={ctx} title="Injection & IV administration" description="Every injection a doctor prescribes lands here. Check payment, give the dose, and log it." allowed={["nurse", "doctor"]} module="injection_portal">
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Kpi icon={Syringe} label="Pending doses" value={pending.length} sub="Waiting to be given" tone="primary" />
          <Kpi icon={CheckCircle2} label="Given today" value={givenToday} sub={`${doses.length} doses logged in total`} tone="success" />
          <Kpi icon={Wallet} label="Patients owing" value={owingRows.length} sub={`${naira(totalOwing)} outstanding`} tone="destructive" />
          <Kpi icon={ClipboardCheck} label="Completed regimens" value={done.length} sub="Courses fully given" tone="accent" />
        </div>

        {routeMix.length ? (
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border bg-card px-4 py-3 text-sm shadow-sm">
            <Activity className="h-4 w-4 text-primary" /><span className="font-medium text-foreground">Pending by route:</span>
            {routeMix.map(([k, v]) => <Badge key={k} variant="secondary" className="rounded-full">{k} · {v}</Badge>)}
          </div>
        ) : null}

        {owingRows.length ? (
          <div role="alert" className="flex items-start gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
            <div><p className="font-semibold text-destructive">{owingRows.length} patient(s) owing — {naira(totalOwing)} outstanding</p>
              <p className="text-muted-foreground">Confirm payment with the cashier before giving these doses.</p></div>
          </div>
        ) : null}

        <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
          <Tabs defaultValue="pending">
            <div className="flex flex-col gap-3 border-b bg-muted/30 p-4 md:flex-row md:items-center md:justify-between">
              <TabsList className="h-auto flex-wrap rounded-xl">
                <TabsTrigger value="pending" className="rounded-lg">Pending ({pending.length})</TabsTrigger>
                <TabsTrigger value="owing" className="rounded-lg">Patients owing ({owingRows.length})</TabsTrigger>
                <TabsTrigger value="history" className="rounded-lg">Administration log ({doses.length})</TabsTrigger>
              </TabsList>
              <div className="flex gap-2">
                <div className="relative"><Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search patient, folder, drug" className="w-64 rounded-xl pl-9" /></div>
                <Button variant="outline" size="icon" className="rounded-xl" onClick={() => void load()} aria-label="Refresh"><RefreshCw className="h-4 w-4" /></Button>
              </div>
            </div>

            <TabsContent value="pending" className="m-0">
              <Table>
                <TableHeader><TableRow className="bg-muted/20"><TableHead>Patient</TableHead><TableHead>Injection</TableHead><TableHead>Dose & route</TableHead><TableHead>Start date</TableHead><TableHead>Last given</TableHead><TableHead>Prescribed by</TableHead><TableHead>Payment</TableHead><TableHead className="text-right">Action</TableHead></TableRow></TableHeader>
                <TableBody>
                  {Object.values(pending.filter(match).reduce<Record<string, InjectionRx[]>>((g, r) => {
                    const k = r.encounter?.patient?.mrn ?? r.encounter?.patient?.full_name ?? r.id;
                    (g[k] ??= []).push(r); return g;
                  }, {})).map((group) => {
                    const p = group[0].encounter?.patient;
                    const due = group.reduce((s, r) => s + owing(r), 0);
                    return (
                      <TableRow key={group[0].id} className="align-top hover:bg-primary/5">
                        <TableCell><PatientCell name={p?.full_name} mrn={p?.mrn} /><Badge variant="secondary" className="mt-2 rounded-full">{group.length} prescription(s)</Badge></TableCell>
                        <TableCell colSpan={5} className="p-0">
                          <div className="divide-y">
                            {group.map((r) => {
                              const given = doses.filter((d) => d.prescription_id === r.id);
                              return (
                                <div key={r.id} className="grid grid-cols-5 items-center gap-3 px-4 py-2 text-sm">
                                  <div><p className="font-medium text-foreground">{r.medication}</p><p className="text-xs text-muted-foreground">{r.frequency}</p></div>
                                  <div><p>{r.dosage}</p><Badge variant="outline" className="mt-1 rounded-full text-[10px]">{ROUTE_LABEL[r.route] ?? r.route}</Badge></div>
                                  <div className="whitespace-nowrap">{r.start_date ? fmtDate(r.start_date) : "—"}</div>
                                  <div className="whitespace-nowrap">{given[0] ? <>{fmtDate(given[0].administered_at)} <span className="text-xs text-muted-foreground">{fmtTime(given[0].administered_at)} · {given.length}</span></> : <span className="text-muted-foreground">Not yet</span>}</div>
                                  <div className="flex items-center justify-between gap-2"><span>Dr. {doctorOf(r)}</span><Button size="sm" variant="outline" className="rounded-xl" onClick={() => setActive(r)}><Syringe className="mr-1 h-4 w-4" />Give</Button></div>
                                </div>
                              );
                            })}
                          </div>
                        </TableCell>
                        <TableCell>{due > 0 ? <><Badge variant="destructive" className="rounded-full">Owing</Badge><p className="mt-1 text-xs font-semibold text-destructive">{naira(due)}</p></> : <Badge className="rounded-full">Cleared</Badge>}</TableCell>
                        <TableCell className="text-right text-xs text-muted-foreground">{group.length} drug(s)</TableCell>
                      </TableRow>
                    );
                  })}
                  {pending.filter(match).length === 0 ? <EmptyRow cols={8} text="No injections waiting." /> : null}
                </TableBody>
              </Table>
            </TabsContent>

            <TabsContent value="owing" className="m-0">
              <Table>
                <TableHeader><TableRow className="bg-muted/20"><TableHead>Patient</TableHead><TableHead>Injection</TableHead><TableHead>Prescribed by</TableHead><TableHead>Billed</TableHead><TableHead>Paid</TableHead><TableHead>Owing</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
                <TableBody>
                  {owingRows.filter(match).map((r) => (
                    <TableRow key={r.id} className="hover:bg-destructive/5">
                      <TableCell><PatientCell name={r.encounter?.patient?.full_name} mrn={r.encounter?.patient?.mrn} /></TableCell>
                      <TableCell>{r.medication}</TableCell><TableCell>Dr. {doctorOf(r)}</TableCell>
                      <TableCell>{naira(r.amount_due_kobo)}</TableCell><TableCell>{naira(r.amount_paid_kobo)}</TableCell>
                      <TableCell className="font-bold text-destructive">{naira(owing(r))}</TableCell>
                      <TableCell><Badge variant="destructive" className="rounded-full">{payLabel(r).text}</Badge></TableCell>
                    </TableRow>
                  ))}
                  {owingRows.filter(match).length === 0 ? <EmptyRow cols={7} text="Nobody owing." /> : null}
                </TableBody>
              </Table>
            </TabsContent>

            <TabsContent value="history" className="m-0">
              <Table>
                <TableHeader><TableRow className="bg-muted/20"><TableHead>Date</TableHead><TableHead>Time</TableHead><TableHead>Patient</TableHead><TableHead>Injection</TableHead><TableHead>Dose</TableHead><TableHead>Administered by</TableHead><TableHead>Prescribed by</TableHead><TableHead>Payment</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
                <TableBody>
                  {doses.filter((d) => match(rows.find((x) => x.id === d.prescription_id))).map((d) => {
                    const r = rows.find((x) => x.id === d.prescription_id);
                    return (
                      <TableRow key={d.id} className="hover:bg-primary/5">
                        <TableCell className="whitespace-nowrap">{fmtDate(d.administered_at)}</TableCell>
                        <TableCell className="whitespace-nowrap"><span className="inline-flex items-center gap-1"><Clock className="h-3 w-3 text-muted-foreground" />{fmtTime(d.administered_at)}</span></TableCell>
                        <TableCell><PatientCell name={r?.encounter?.patient?.full_name} mrn={r?.encounter?.patient?.mrn} /></TableCell>
                        <TableCell>{r?.medication} <span className="text-xs text-muted-foreground">{ROUTE_LABEL[r?.route ?? ""]}</span></TableCell>
                        <TableCell>{d.dose}</TableCell>
                        <TableCell><span className="inline-flex items-center gap-1 font-medium"><UserRound className="h-3 w-3 text-primary" />{d.nurse_name ?? "—"}</span></TableCell>
                        <TableCell>{d.prescriber_name ? `Dr. ${d.prescriber_name}` : "—"}</TableCell>
                        <TableCell>{r ? (owing(r) > 0 ? <span className="text-xs font-semibold text-destructive">Owes {naira(owing(r))}</span> : <Badge variant="secondary" className="rounded-full">{payLabel(r).text}</Badge>) : "—"}</TableCell>
                        <TableCell><Badge variant={r?.injection_status === "completed" ? "default" : "outline"} className="rounded-full">{r?.injection_status === "completed" ? "Completed" : "In progress"}</Badge></TableCell>
                      </TableRow>
                    );
                  })}
                  {doses.length === 0 ? <EmptyRow cols={9} text="No doses logged yet." /> : null}
                </TableBody>
              </Table>
            </TabsContent>
          </Tabs>
        </div>
      </div>
      {active && hospitalId ? <AdministerDialog row={active} doctor={doctorOf(active)} hospitalId={hospitalId} given={doses.filter((d) => d.prescription_id === active.id)} onClose={() => setActive(null)} onDone={load} /> : null}
    </HospitalPortalShell>
  );
}

function EmptyRow({ cols, text }: { cols: number; text: string }) {
  return <TableRow><TableCell colSpan={cols} className="py-12 text-center text-muted-foreground"><Syringe className="mx-auto mb-2 h-8 w-8 opacity-30" />{text}</TableCell></TableRow>;
}

function AdministerDialog({ row, doctor, hospitalId, given, onClose, onDone }: { row: InjectionRx; doctor: string; hospitalId: string; given: InjectionDose[]; onClose: () => void; onDone: () => Promise<void> }) {
  const { user, profile } = useAuth();
  const [dose, setDose] = useState(row.dosage);
  const [notes, setNotes] = useState("");
  const [finish, setFinish] = useState(false);
  const [busy, setBusy] = useState(false);
  const pay = payLabel(row);
  const nurseName = profile?.full_name ?? user?.email ?? "Nurse";

  async function administer() {
    if (!dose.trim()) { toast.error("Enter the dose given"); return; }
    if (owing(row) > 0 && !confirm(`This patient still owes ${naira(owing(row))}. Give the dose anyway?`)) return;
    setBusy(true);
    const { error } = await supabase.from("hospital_injection_doses").insert({
      hospital_id: hospitalId, prescription_id: row.id, dose: dose.trim(), administered_by: user!.id,
      nurse_name: nurseName, prescriber_name: doctor, notes: notes.trim() || null,
    });
    if (error) { setBusy(false); toast.error(error.message); return; }
    if (finish) {
      const { error: e2 } = await supabase.rpc("hms_complete_injection", { _rx_id: row.id });
      if (e2) { setBusy(false); toast.error(e2.message); return; }
    }
    setBusy(false);
    toast.success(finish ? "Dose logged — regimen completed" : "Dose logged");
    onClose();
    await onDone();
  }

  return (
    <Dialog open onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="max-w-lg rounded-2xl">
        <DialogHeader><DialogTitle className="flex items-center gap-2"><Syringe className="h-5 w-5 text-primary" />Administer {row.medication}</DialogTitle></DialogHeader>
        <div className="space-y-4 text-sm">
          <div className="rounded-xl bg-muted/40 p-3"><PatientCell name={row.encounter?.patient?.full_name} mrn={row.encounter?.patient?.mrn} /></div>
          <div className="grid grid-cols-2 gap-2">
            <p><span className="text-muted-foreground">Prescribed:</span> {row.dosage}</p>
            <p><span className="text-muted-foreground">Route:</span> {ROUTE_LABEL[row.route] ?? row.route}</p>
            <p><span className="text-muted-foreground">Frequency:</span> {row.frequency}</p>
            <p><span className="text-muted-foreground">Doctor:</span> Dr. {doctor}</p>
            <p><span className="text-muted-foreground">Doses given:</span> {given.length}</p>
            <p><span className="text-muted-foreground">Payment:</span> <Badge variant={pay.tone} className="rounded-full">{pay.text}</Badge></p>
          </div>
          {owing(row) > 0 ? <p className="rounded-lg bg-destructive/10 p-2 text-destructive">Patient owes {naira(owing(row))}</p> : null}
          <p className="text-xs text-muted-foreground">Administered by <b>{nurseName}</b> · {new Date().toLocaleString("en-NG")}</p>
          <div className="space-y-1"><Label htmlFor="dose-given">Dose given</Label><Input id="dose-given" value={dose} onChange={(e) => setDose(e.target.value)} /></div>
          <div className="space-y-1"><Label htmlFor="dose-notes">Notes</Label><Textarea id="dose-notes" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Site, reaction, observations…" /></div>
          <label className="flex items-center gap-2"><input type="checkbox" checked={finish} onChange={(e) => setFinish(e.target.checked)} /> Last dose — mark regimen completed</label>
        </div>
        <DialogFooter><Button variant="ghost" onClick={onClose}>Cancel</Button><Button disabled={busy} onClick={administer}>{busy ? "Saving…" : "Save dose"}</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
