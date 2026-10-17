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
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";
import { AlertTriangle, Syringe } from "lucide-react";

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

function InjectionDesk() {
  const ctx = useHospital();
  const hospitalId = ctx.hospital?.id ?? null;
  const { rows, doses, names, load } = useInjections(hospitalId);
  const pending = rows.filter((r) => r.injection_status === "pending");
  const done = rows.filter((r) => r.injection_status === "completed");
  const owingRows = pending.filter((r) => owing(r) > 0);
  const totalOwing = owingRows.reduce((s, r) => s + owing(r), 0);

  return (
    <HospitalPortalShell ctx={ctx} title="Injection & IV administration" description="Every injection a doctor prescribes lands here. Check payment, give the dose, and log it." allowed={["nurse", "doctor"]} module="injection_portal">
      {owingRows.length ? (
        <div role="alert" className="mb-4 flex items-start gap-3 rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-sm">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
          <div><p className="font-semibold text-destructive">{owingRows.length} patient(s) owing — {naira(totalOwing)} outstanding</p>
          <p className="text-muted-foreground">Confirm payment with the cashier before giving these doses.</p></div>
        </div>
      ) : null}
      <Tabs defaultValue="pending">
        <TabsList>
          <TabsTrigger value="pending">Pending ({pending.length})</TabsTrigger>
          <TabsTrigger value="owing">Patients owing ({owingRows.length})</TabsTrigger>
          <TabsTrigger value="history">Administered / completed ({done.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="pending" className="space-y-3">
          {pending.length === 0 ? <Card><CardContent className="p-6 text-sm text-muted-foreground">No injections waiting.</CardContent></Card> : null}
          {pending.map((r) => (
            <PendingCard key={r.id} row={r} doctor={r.prescribed_by ? names[r.prescribed_by] ?? "Doctor" : "—"} hospitalId={hospitalId!} given={doses.filter((d) => d.prescription_id === r.id)} onDone={load} />
          ))}
        </TabsContent>
        <TabsContent value="owing">
          <Card><CardContent className="p-0">
            <Table>
              <TableHeader><TableRow><TableHead>Patient</TableHead><TableHead>Folder #</TableHead><TableHead>Injection</TableHead><TableHead>Billed</TableHead><TableHead>Paid</TableHead><TableHead>Owing</TableHead></TableRow></TableHeader>
              <TableBody>
                {owingRows.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell>{r.encounter?.patient?.full_name}</TableCell><TableCell>{r.encounter?.patient?.mrn}</TableCell>
                    <TableCell>{r.medication}</TableCell><TableCell>{naira(r.amount_due_kobo)}</TableCell><TableCell>{naira(r.amount_paid_kobo)}</TableCell>
                    <TableCell className="font-semibold text-destructive">{naira(owing(r))}</TableCell>
                  </TableRow>
                ))}
                {owingRows.length === 0 ? <TableRow><TableCell colSpan={6} className="text-muted-foreground">Nobody owing.</TableCell></TableRow> : null}
              </TableBody>
            </Table>
          </CardContent></Card>
        </TabsContent>
        <TabsContent value="history">
          <Card><CardContent className="p-0">
            <Table>
              <TableHeader><TableRow><TableHead>Date & time</TableHead><TableHead>Patient</TableHead><TableHead>Injection</TableHead><TableHead>Dose</TableHead><TableHead>Nurse</TableHead><TableHead>Doctor</TableHead><TableHead>Notes</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
              <TableBody>
                {doses.map((d) => {
                  const r = rows.find((x) => x.id === d.prescription_id);
                  return (
                    <TableRow key={d.id}>
                      <TableCell className="whitespace-nowrap">{new Date(d.administered_at).toLocaleString("en-NG")}</TableCell>
                      <TableCell>{r?.encounter?.patient?.full_name} <span className="text-xs text-muted-foreground">{r?.encounter?.patient?.mrn}</span></TableCell>
                      <TableCell>{r?.medication} <span className="text-xs text-muted-foreground">{ROUTE_LABEL[r?.route ?? ""]}</span></TableCell>
                      <TableCell>{d.dose}</TableCell><TableCell>{d.nurse_name}</TableCell><TableCell>{d.prescriber_name}</TableCell>
                      <TableCell className="max-w-[16rem] text-xs">{d.notes}</TableCell>
                      <TableCell><Badge variant={r?.injection_status === "completed" ? "default" : "outline"}>{r?.injection_status === "completed" ? "Completed" : "In progress"}</Badge></TableCell>
                    </TableRow>
                  );
                })}
                {doses.length === 0 ? <TableRow><TableCell colSpan={8} className="text-muted-foreground">No doses logged yet.</TableCell></TableRow> : null}
              </TableBody>
            </Table>
          </CardContent></Card>
        </TabsContent>
      </Tabs>
    </HospitalPortalShell>
  );
}

function PendingCard({ row, doctor, hospitalId, given, onDone }: { row: InjectionRx; doctor: string; hospitalId: string; given: InjectionDose[]; onDone: () => Promise<void> }) {
  const { user, profile } = useAuth();
  const [open, setOpen] = useState(false);
  const [dose, setDose] = useState(row.dosage);
  const [notes, setNotes] = useState("");
  const [finish, setFinish] = useState(false);
  const [busy, setBusy] = useState(false);
  const pay = payLabel(row);
  const nurseName = useMemo(() => profile?.full_name ?? user?.email ?? "Nurse", [profile, user]);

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
    setBusy(false); setOpen(false); setNotes(""); setFinish(false);
    toast.success(finish ? "Dose logged — regimen completed" : "Dose logged");
    await onDone();
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="flex flex-wrap items-center gap-2 text-base">
          <Syringe className="h-4 w-4 text-primary" />
          {row.encounter?.patient?.full_name ?? "Patient"} <span className="text-sm font-normal text-muted-foreground">· {row.encounter?.patient?.mrn}</span>
          <Badge variant={pay.tone}>{pay.text}</Badge>
          {owing(row) > 0 ? <span className="text-sm text-destructive">Owing {naira(owing(row))}</span> : null}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        <div className="grid gap-x-6 gap-y-1 sm:grid-cols-2 lg:grid-cols-4">
          <p><span className="text-muted-foreground">Drug:</span> {row.medication}</p>
          <p><span className="text-muted-foreground">Dosage:</span> {row.dosage}</p>
          <p><span className="text-muted-foreground">Route:</span> {ROUTE_LABEL[row.route] ?? row.route}</p>
          <p><span className="text-muted-foreground">Frequency:</span> {row.frequency}</p>
          <p><span className="text-muted-foreground">Doctor:</span> {doctor}</p>
          <p><span className="text-muted-foreground">Start:</span> {row.start_date ?? "—"}</p>
          <p><span className="text-muted-foreground">Scheduled end:</span> {row.end_date ?? "—"}</p>
          <p><span className="text-muted-foreground">Doses given:</span> {given.length}</p>
        </div>
        {open ? (
          <div className="space-y-2 rounded-lg border p-3">
            <p className="text-xs text-muted-foreground">Nurse: <b>{nurseName}</b> · Time: now</p>
            <div className="grid gap-2 sm:grid-cols-2">
              <div className="space-y-1"><Label htmlFor={`d-${row.id}`}>Dose given</Label><Input id={`d-${row.id}`} value={dose} onChange={(e) => setDose(e.target.value)} /></div>
            </div>
            <div className="space-y-1"><Label htmlFor={`n-${row.id}`}>Notes</Label><Textarea id={`n-${row.id}`} rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} /></div>
            <label className="flex items-center gap-2"><input type="checkbox" checked={finish} onChange={(e) => setFinish(e.target.checked)} /> This is the last dose — mark regimen completed</label>
            <div className="flex gap-2"><Button size="sm" disabled={busy} onClick={administer}>Save dose</Button><Button size="sm" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button></div>
          </div>
        ) : <Button size="sm" onClick={() => setOpen(true)}>Administer dose</Button>}
      </CardContent>
    </Card>
  );
}
