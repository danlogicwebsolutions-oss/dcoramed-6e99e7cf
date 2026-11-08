import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useHospital, type Stage } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Search, Receipt, RefreshCw, CheckCircle2, Banknote } from "lucide-react";

export const Route = createFileRoute("/_authenticated/hospital-cashier")({ component: Cashier });

type Patient = { id: string; full_name: string; phone: string | null; hospital_file_number?: string | null; mrn?: string; payer_type?: string };
type Encounter = { id: string; hospital_patient_id: string; stage: Stage; status: string; chief_complaint: string | null; visit_type: string; created_at: string; payer_type?: string };
type Invoice = { id: string; encounter_id: string; status: string; total_kobo: number; amount_paid_kobo: number; invoice_kind?: string };

const naira = (k: number) => `₦${(k / 100).toLocaleString("en-NG", { minimumFractionDigits: 2 })}`;

function Cashier() {
  const ctx = useHospital();
  const { user } = useAuth();
  const hospitalId = ctx.hospital?.id ?? null;
  const [patients, setPatients] = useState<Patient[]>([]);
  const [encounters, setEncounters] = useState<Encounter[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [query, setQuery] = useState("");
  const [method, setMethod] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    if (!hospitalId) return;
    setLoading(true);
    const [p, e, i] = await Promise.all([
      supabase.from("hospital_patients").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(300),
      supabase.from("hospital_encounters").select("*").eq("hospital_id", hospitalId).eq("status", "open").order("created_at", { ascending: false }),
      supabase.from("hospital_invoices").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }),
    ]);
    setLoading(false);
    if (p.error || e.error || i.error) { toast.error(p.error?.message || e.error?.message || i.error?.message); return; }
    setPatients((p.data ?? []) as unknown as Patient[]);
    setEncounters((e.data ?? []) as Encounter[]);
    setInvoices((i.data ?? []) as Invoice[]);
  }, [hospitalId]);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    if (!hospitalId) return;
    const ch = supabase.channel(`cashier-${hospitalId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "hospital_encounters", filter: `hospital_id=eq.${hospitalId}` }, () => void load())
      .on("postgres_changes", { event: "*", schema: "public", table: "hospital_invoices", filter: `hospital_id=eq.${hospitalId}` }, () => void load())
      .on("postgres_changes", { event: "*", schema: "public", table: "hospital_patients", filter: `hospital_id=eq.${hospitalId}` }, () => void load())
      .subscribe();
    return () => { void supabase.removeChannel(ch); };
  }, [hospitalId, load]);

  const patientOf = (id: string) => patients.find((p) => p.id === id);
  const invoiceOf = (encId: string) => invoices.find((x) => x.encounter_id === encId);

  // PENDING = open + stage reception + private + invoice not fully paid
  const pending = useMemo(() => encounters.filter((e) => {
    if (e.stage !== "reception" || e.status !== "open") return false;
    const p = patientOf(e.hospital_patient_id);
    if ((p?.payer_type || e.payer_type || "").toLowerCase() !== "private") return false;
    const inv = invoiceOf(e.id);
    if (!inv) return true;
    if (inv.status === "paid") return false;
    return (inv.amount_paid_kobo ?? 0) < (inv.total_kobo ?? 0);
  }), [encounters, patients, invoices]);

  const paidToday = useMemo(() => invoices.filter((x) => {
    const e = encounters.find((en) => en.id === x.encounter_id);
    return x.status === "paid" && e && new Date(e.created_at).toDateString() === new Date().toDateString();
  }), [invoices, encounters]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return pending;
    return pending.filter((e) => {
      const p = patientOf(e.hospital_patient_id);
      return `${p?.full_name ?? ""} ${p?.hospital_file_number ?? ""} ${p?.mrn ?? ""} ${p?.phone ?? ""}`.toLowerCase().includes(q);
    });
  }, [pending, query, patients]);

  const totalPendingKobo = filtered.reduce((s, e) => s + (invoiceOf(e.id)?.total_kobo ?? 0), 0);
  const totalPaidTodayKobo = paidToday.reduce((s, x) => s + (x.amount_paid_kobo ?? x.total_kobo ?? 0), 0);

  async function collectAndSendToTriage(enc: Encounter) {
    if (!hospitalId) return;
    const inv = invoiceOf(enc.id);
    if (!inv) { toast.error("No invoice for this visit - ask reception to resend"); return; }
    const balance = inv.total_kobo - (inv.amount_paid_kobo ?? 0);
    if (balance <= 0) { toast.error("Already paid"); return; }
    const m = method[enc.id] || "cash";
    setBusyId(enc.id);
    const { error } = await supabase.rpc("hms_record_invoice_collection", { _hospital_id: hospitalId, _invoice_id: inv.id, _amount_kobo: balance, _method: m });
    if (error) { setBusyId(""); toast.error(error.message); return; }
    const { error: e2 } = await supabase.from("hospital_encounters").update({ stage: "triage" }).eq("id", enc.id).eq("hospital_id", hospitalId);
    setBusyId("");
    if (e2) { toast.error(e2.message); return; }
    toast.success(`Paid ${naira(balance)} (${m}) - Sent to Triage`);
    await load();
  }

  return (
    <HospitalPortalShell module="private_emr" ctx={ctx} title="Cashier" referenceLayout="reception" description="Collect private patient payments sent from reception." allowed={["cashier", "billing_officer", "receptionist", "records_officer", "hospital_admin"]}>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]"><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name, file no, MRN, phone..." className="pl-9" /></div>
          <Button variant="outline" onClick={() => void load()}><RefreshCw className="h-4 w-4 mr-2" /> Refresh</Button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          <Card><CardContent className="pt-4"><div className="text-xs text-muted-foreground">Pending from Reception</div><div className="text-2xl font-bold">{pending.length}</div><div className="text-xs">{naira(totalPendingKobo)} outstanding</div></CardContent></Card>
          <Card><CardContent className="pt-4"><div className="text-xs text-muted-foreground">Paid Today</div><div className="text-2xl font-bold">{paidToday.length}</div><div className="text-xs">{naira(totalPaidTodayKobo)} collected</div></CardContent></Card>
          <Card><CardContent className="pt-4"><div className="text-xs text-muted-foreground">Showing</div><div className="text-2xl font-bold">{filtered.length}</div><div className="text-xs">after search</div></CardContent></Card>
        </div>
        <Card><CardHeader><CardTitle className="flex items-center gap-2"><Receipt className="h-5 w-5" /> Pending Payments - Sent from Reception ({filtered.length})</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {loading && <p className="text-sm text-muted-foreground">Loading pending patients...</p>}
            {!loading && filtered.length === 0 && <p className="text-sm text-muted-foreground">No pending patients. When reception sends a private patient, they appear here instantly.</p>}
            {filtered.map((e) => {
              const p = patientOf(e.hospital_patient_id);
              const inv = invoiceOf(e.id);
              const balance = inv ? inv.total_kobo - (inv.amount_paid_kobo ?? 0) : 0;
              return (
                <div key={e.id} className="flex flex-col md:flex-row md:items-center gap-3 rounded-xl border p-3">
                  <div className="flex-1 min-w-0">
                    <div className="font-bold truncate">{p?.full_name ?? "Patient"} <Badge variant="secondary" className="ml-1">{p?.hospital_file_number || p?.mrn || ""}</Badge></div>
                    <div className="text-xs text-muted-foreground">{p?.phone ?? ""} · {e.chief_complaint || e.visit_type} · {new Date(e.created_at).toLocaleString()}</div>
                    <div className="text-sm mt-1">Total <b>{naira(inv?.total_kobo ?? 0)}</b> · Paid <b>{naira(inv?.amount_paid_kobo ?? 0)}</b> · Balance <b className="text-red-600">{naira(balance)}</b></div>
                  </div>
                  <Select value={method[e.id] || "cash"} onValueChange={(v) => setMethod((s) => ({ ...s, [e.id]: v }))}>
                    <SelectTrigger className="w-[140px]"><SelectValue /></SelectTrigger>
                    <SelectContent><SelectItem value="cash">Cash</SelectItem><SelectItem value="transfer">Transfer</SelectItem><SelectItem value="pos">POS</SelectItem><SelectItem value="wallet">Wallet</SelectItem></SelectContent>
                  </Select>
                  <Button disabled={busyId === e.id || balance <= 0} onClick={() => void collectAndSendToTriage(e)} className="bg-[#0e5a6a] hover:bg-[#0a4551]"><Banknote className="h-4 w-4 mr-2" />{busyId === e.id ? "Processing..." : `Collect ${naira(balance)} → Triage`}</Button>
                </div>
              );
            })}
          </CardContent>
        </Card>
        <Card><CardHeader><CardTitle className="flex items-center gap-2"><CheckCircle2 className="h-5 w-5" /> Paid Today ({paidToday.length})</CardTitle></CardHeader>
          <CardContent>{paidToday.length === 0 ? <p className="text-sm text-muted-foreground">Nothing paid yet today.</p> : paidToday.slice(0, 20).map((inv) => { const e = encounters.find((x) => x.id === inv.encounter_id); const p = e ? patientOf(e.hospital_patient_id) : undefined; return <div key={inv.id} className="flex justify-between py-2 border-b text-sm"><span>{p?.full_name ?? "Patient"} · {p?.hospital_file_number || p?.mrn || ""}</span><span className="font-bold">{naira(inv.amount_paid_kobo || inv.total_kobo)}</span></div>; })}</CardContent>
        </Card>
      </div>
    </HospitalPortalShell>
  );
}
