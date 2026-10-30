import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useHospital, STAGE_LABEL, type Stage } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useServerFn } from "@tanstack/react-start";
import { startHospitalInvoicePayment, confirmHospitalInvoicePayment } from "@/lib/hospital-wallet.functions";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { PatientChart, ageSex, type ChartPatient } from "@/components/hospital/patient-chart";
import { IntakeBill } from "@/components/hospital/intake-bill";
import { HospitalPatientWallet } from "@/components/hospital/patient-wallet";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { validateHospitalRegistration } from "@/lib/nhis-billing";
import { PaymentMethodSelector } from "@/components/registration/PaymentMethodSelector";
import { toast } from "sonner";
import { Loader2, UserPlus, Receipt, CreditCard, Search, Users, CalendarDays, ClipboardList } from "lucide-react";
import { syncToLocalServer } from "@/services/hospitalSync";
import { createPatientLogin } from "@/lib/patient-account.functions";
import { mergeHmoDirectory } from "@/lib/hospital-display";
import { canSeeHospitalPayer, isInsuranceDesk } from "@/lib/hospital-payer-access";
import { DepartmentDashboard } from "@/components/hospital/department-dashboard";

export const Route = createFileRoute("/_authenticated/hospital-reception")({
  head: () => ({
    meta: [
      { title: "Hospital Reception — D-Coramed" },
      { name: "description", content: "Register walk-in patients, issue medical record numbers, open visits and raise hospital invoices from the reception desk." },
    ],
  }),
  component: Reception,
});

type Patient = ChartPatient & { email: string | null; payer_type?: string; hospital_file_number: string; mrn?: string };
type Encounter = { id: string; hospital_patient_id: string; stage: Stage; status: string; chief_complaint: string | null; visit_type: string; created_at: string; payer_type?: string };
type Invoice = { id: string; encounter_id: string; status: string; total_kobo: number; amount_paid_kobo: number; paystack_reference?: string | null; invoice_kind?: string };

const naira = (kobo: number) => `₦${(kobo / 100).toLocaleString("en-NG", { minimumFractionDigits: 2 })}`;

function calcAge(dob: string): number | null {
  if (!dob) return null;
  const birth = new Date(dob);
  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  const m = now.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) age--;
  return age;
}

function Reception() {
  const ctx = useHospital();
  const { user } = useAuth();
  const hospitalId = ctx.hospital?.id ?? null;
  const isNhisDesk = ctx.jobRole === "nhis_front_desk";
  const insuranceOnly = isInsuranceDesk(ctx.jobRole);
  const createLogin = useServerFn(createPatientLogin);

  const [patients, setPatients] = useState<Patient[]>([]);
  const [encounters, setEncounters] = useState<Encounter[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState("dashboard");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // FORM - WITH DEPENDANT DOB
  const [form, setForm] = useState({
    full_name: "", phone: "", email: "", gender: "", dob: "", address: "", nok: "", nokPhone: "", history: "",
    payer: isNhisDesk ? "nhis" : "private",
    hmo: "", enrollee: "", plan: "", employer: "", principal: "", relationship: "", authorization: "",
    dependantDob: "", // NEW: Date of birth for dependant
    principalPatientId: "",
  });

  const age = useMemo(() => calcAge(form.dob), [form.dob]);
  const dependantAge = useMemo(() => calcAge(form.dependantDob), [form.dependantDob]);
  const isMinor = age !== null && age < 18;

  const [payMethod, setPayMethod] = useState(isNhisDesk ? "hmo" : "counter");
  const [lookup, setLookup] = useState("");
  const [visitPatient, setVisitPatient] = useState<string>("");
  const [complaint, setComplaint] = useState("");
  const [visitType, setVisitType] = useState("walk_in");
  const [profileId, setProfileId] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!hospitalId) return;
    let patientQuery = supabase.from("hospital_patients").select("id, hospital_file_number, mrn, full_name, email, phone, gender, date_of_birth, blood_group, allergies, next_of_kin_name, next_of_kin_phone, notes, payer_type, hmo_provider").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(200);
    let encounterQuery = supabase.from("hospital_encounters").select("id, hospital_patient_id, stage, status, chief_complaint, visit_type, created_at, payer_type").eq("hospital_id", hospitalId).eq("status", "open").order("created_at", { ascending: false });
    let invoiceQuery = supabase.from("hospital_invoices").select("id, encounter_id, status, total_kobo, amount_paid_kobo, paystack_reference, invoice_kind").eq("hospital_id", hospitalId).order("created_at", { ascending: false });
    if (insuranceOnly) {
      patientQuery = patientQuery.in("payer_type", ["nhis", "hmo"]);
      encounterQuery = encounterQuery.in("payer_type", ["nhis", "hmo"]);
      invoiceQuery = invoiceQuery.in("payer_type", ["nhis", "hmo"]);
    }
    const [p, e, i] = await Promise.all([patientQuery, encounterQuery, invoiceQuery]);
    setLoading(false);
    if (p.error || e.error || i.error) { setLoadError("Could not load reception records."); toast.error("Could not load reception records."); return; }
    setLoadError(null);
    setPatients((p.data ?? []).filter((p) => canSeeHospitalPayer(ctx.jobRole, p.payer_type)) as Patient[]);
    setEncounters((e.data ?? []).filter((e) => canSeeHospitalPayer(ctx.jobRole, e.payer_type)) as Encounter[]);
    setInvoices((i.data ?? []) as Invoice[]);
  }, [hospitalId, insuranceOnly, ctx.jobRole]);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    if (!hospitalId) return;
    const channel = supabase.channel(`reception-dashboard-${hospitalId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "hospital_patients", filter: `hospital_id=eq.${hospitalId}` }, () => void load())
      .on("postgres_changes", { event: "*", schema: "public", table: "hospital_encounters", filter: `hospital_id=eq.${hospitalId}` }, () => void load())
      .on("postgres_changes", { event: "*", schema: "public", table: "hospital_invoices", filter: `hospital_id=eq.${hospitalId}` }, () => void load()).subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [hospitalId, load]);

  const patientOf = (id: string) => patients.find((p) => p.id === id);

  function applyReturningPatient(p: Patient) {
    setForm({
      payer: p.payer_type || (isNhisDesk ? "nhis" : "private"), hmo: "", enrollee: "", plan: "", employer: "", principal: "", relationship: "", authorization: "", dependantDob: "", principalPatientId: "",
      full_name: p.full_name ?? "", phone: p.phone ?? "", email: p.email ?? "", gender: p.gender ?? "", dob: p.date_of_birth ?? "", address: "", nok: p.next_of_kin_name ?? "", nokPhone: p.next_of_kin_phone ?? "", history: [p.allergies ? `Allergies: ${p.allergies}` : "", p.notes ?? ""].filter(Boolean).join("\n"),
    });
    setVisitPatient(p.id);
    setLookup("");
    toast.success(`Loaded ${p.full_name} (${p.hospital_file_number})`);
  }

  const [hmoNames, setHmoNames] = useState<string[]>([]);
  useEffect(() => {
    if (!hospitalId) return;
    let cancelled = false;
    void Promise.all([
      supabase.from("hmos").select("name, is_active").eq("is_active", true).order("name"),
      supabase.from("hospital_hmos").select("name, is_active").eq("hospital_id", hospitalId).eq("is_active", true).order("name"),
    ]).then(([global, local]) => {
      if (cancelled) return;
      setHmoNames(mergeHmoDirectory(global.data ?? [], local.data ?? []));
    });
    return () => { cancelled = true; };
  }, [hospitalId]);

  async function registerPatient(ev: React.FormEvent) {
    ev.preventDefault();
    if (!hospitalId) return;
    if (isMinor && !form.principalPatientId && form.payer !== "private") {
      toast.error("Patient is minor (<18) - Select Principal");
      return;
    }
    const validation = validateHospitalRegistration({ payer: form.payer, phone: form.phone, nhisId: form.enrollee, authorization: form.authorization, nhisDesk: isNhisDesk });
    if (validation) { toast.error(validation); return; }
    setBusy(true);
    const { data, error } = await supabase.from("hospital_patients").insert({
      hospital_id: hospitalId,
      mrn: "",
      full_name: form.full_name.trim(),
      phone: form.phone.trim() || null,
      email: form.email.trim() || null,
      gender: form.gender || null,
      date_of_birth: form.dob || form.dependantDob || null,
      address: form.address.trim() || null,
      next_of_kin_name: form.nok.trim() || null,
      next_of_kin_phone: form.nokPhone.trim() || null,
      notes: form.history.trim() || null,
      payer_type: form.payer,
      payment_method: form.payer === "private" ? (payMethod === "wallet" ? "wallet" : "counter") : "hmo",
      nhis_id: form.payer === "nhis" ? form.enrollee.trim() : null,
      authorization_code: form.payer === "nhis" ? form.authorization.trim() : null,
      hmo_name: form.payer !== "private" ? form.hmo.trim() || null : null,
      hmo_provider: form.payer !== "private" ? form.hmo.trim() || null : null,
      hmo_enrollee_id: form.payer !== "private" ? form.enrollee.trim() || null : null,
      hmo_plan_type: form.payer !== "private" ? form.plan || null : null,
      hmo_employer: form.payer !== "private" ? form.employer.trim() || null : null,
      hmo_principal_name: form.payer !== "private" ? form.principal.trim() || null : null,
      hmo_principal_relationship: form.payer !== "private" ? form.relationship || null : null,
      created_by: user?.id ?? null,
    }).select("id, hospital_file_number, mrn").maybeSingle();
    setBusy(false);
    if (error) { toast.error(error.message); return; }

    // Save dependant under principal
    if (data?.id && form.principalPatientId) {
      await supabase.from("hospital_hmo_dependants").insert({
        hospital_id: hospitalId,
        principal_patient_id: form.principalPatientId,
        full_name: form.full_name.trim(),
        date_of_birth: form.dependantDob || form.dob || null,
        gender: form.gender || null,
        relationship: form.relationship || "Child",
        enrollee_id: form.enrollee.trim() || null,
        hmo_name: form.hmo.trim() || null,
      });
    }

    toast.success(`Patient registered with File No ${data?.hospital_file_number ?? ''}`);
    if (data?.id) {
      void createLogin({ data: { hospitalPatientId: data.id } }).then((r) => { if (r.created) toast.success(`Login sent`); }).catch(() => {});
    }
    setForm({ full_name: "", phone: "", email: "", gender: "", dob: "", address: "", nok: "", nokPhone: "", history: "", payer: isNhisDesk ? "nhis" : "private", hmo: "", enrollee: "", plan: "", employer: "", principal: "", relationship: "", authorization: "", dependantDob: "", principalPatientId: "" });
    setPayMethod(isNhisDesk ? "hmo" : "counter");
    await load();
  }

  async function startVisit(patientId: string, chiefComplaint: string, type: string) {
    if (!hospitalId || !patientId) return false;
    setBusy(true);
    const { error } = await supabase.from("hospital_encounters").insert({ hospital_id: hospitalId, hospital_patient_id: patientId, chief_complaint: chiefComplaint.trim() || null, visit_type: type, opened_by: user?.id ?? null });
    setBusy(false);
    if (error) { toast.error(error.message); return false; }
    toast.success("Visit opened"); await load(); return true;
  }
  async function openVisit(ev: React.FormEvent) { ev.preventDefault(); if (await startVisit(visitPatient, complaint, visitType)) setComplaint(""); }
  async function sendToTriage(id: string) { const { error } = await supabase.from("hospital_encounters").update({ stage: "triage" }).eq("id", id).eq("hospital_id", hospitalId ?? ""); if (error) { toast.error(error.message); return; } toast.success("Sent to triage"); await load(); }
  async function createInvoice(encounterId: string) { if (!hospitalId) return; const { error } = await supabase.from("hospital_invoices").insert({ hospital_id: hospitalId, encounter_id: encounterId, issued_by: user?.id ?? null }); if (error) { toast.error(error.message); return; } toast.success("Invoice opened"); await load(); }
  async function addItem(invoiceId: string, description: string, amountNaira: string, quantity: string) { if (!hospitalId) return; const unit = Math.round(Number(amountNaira) * 100); const qty = Math.max(1, Number(quantity) || 1); if (!description.trim() || !Number.isFinite(unit) || unit <= 0) { toast.error("Enter description and amount"); return; } const { error } = await supabase.from("hospital_invoice_items").insert({ hospital_id: hospitalId, invoice_id: invoiceId, description: description.trim(), quantity: qty, unit_price_kobo: unit }); if (error) { toast.error(error.message); return; } const inv = invoices.find((i) => i.id === invoiceId); await supabase.from("hospital_invoices").update({ total_kobo: (inv?.total_kobo ?? 0) + unit * qty }).eq("id", invoiceId).eq("hospital_id", hospitalId); toast.success("Charge added"); await load(); }
  async function markPaid(invoice: Invoice, method: string) { if (!hospitalId) return; const { error } = await supabase.rpc("hms_record_invoice_collection", { _hospital_id: hospitalId, _invoice_id: invoice.id, _amount_kobo: invoice.total_kobo - invoice.amount_paid_kobo, _method: method }); if (error) { toast.error(error.message); return; } toast.success("Collection recorded"); await load(); }
  const startOnlinePayment = useServerFn(startHospitalInvoicePayment); const confirmOnlinePayment = useServerFn(confirmHospitalInvoicePayment);
  async function payOnline(invoice: Invoice, email: string) { try { const res = await startOnlinePayment({ data: { invoiceId: invoice.id, email, callbackUrl: `${window.location.origin}/hospital-reception` } }); window.open(res.authorizationUrl, "_blank", "noopener"); toast.success("Payment page opened"); await load(); } catch (err) { toast.error(err instanceof Error ? err.message : "Could not start payment"); } }
  async function confirmOnline(invoice: Invoice) { if (!invoice.paystack_reference) return; try { const res = await confirmOnlinePayment({ data: { reference: invoice.paystack_reference } }); toast[res.paid ? "success" : "error"](res.paid ? "Payment received" : "No payment yet"); await load(); } catch (err) { toast.error(err instanceof Error ? err.message : "Could not confirm"); } }

  const lq = lookup.trim().toLowerCase();
  const matches = lq.length >= 2 ? patients.filter((p) => `${p.full_name} ${p.hospital_file_number} ${p.mrn} ${p.phone ?? ""}`.toLowerCase().includes(lq)).slice(0, 8) : [];
  const filtered = patients.filter((p) => !query.trim() || `${p.full_name} ${p.hospital_file_number} ${p.phone ?? ""}`.toLowerCase().includes(query.toLowerCase()));
  const billing = encounters.filter((e) => e.stage === "billing");
  const atReception = encounters.filter((e) => e.stage === "reception");

  return (
    <HospitalPortalShell module="private_emr" ctx={ctx} title={insuranceOnly ? "NHIS / HMO front desk" : "Reception & billing"} referenceLayout="reception" description="Manage patient registrations, visits, and billing." allowed={["receptionist", "records_officer", "cashier", "nhis_front_desk", "billing_officer", "nhis_billing_officer"]}>
      <Tabs value={tab} onValueChange={setTab} className="reception-tabs">
        <TabsList className="mx-auto grid w-full max-w-lg grid-cols-4"><TabsTrigger value="dashboard">Dashboard</TabsTrigger><TabsTrigger value="register">Register</TabsTrigger><TabsTrigger value="visits">Visits ({atReception.length})</TabsTrigger><TabsTrigger value="billing">Billing ({billing.length})</TabsTrigger></TabsList>
        <TabsContent value="dashboard" className="mt-5"><DepartmentDashboard title={insuranceOnly ? "NHIS / HMO front desk dashboard" : "Front desk dashboard"} loading={loading} error={loadError} onRetry={() => void load()} metrics={[{ label: "Patient register", count: patients.length, detail: "Loaded patient records", icon: Users, onOpen: () => setTab("register") }, { label: "Waiting at reception", count: atReception.length, detail: "Visits awaiting intake", icon: ClipboardList, onOpen: () => setTab("visits") }, { label: "Today's open visits", count: encounters.filter((e) => new Date(e.created_at).toDateString() === new Date().toDateString()).length, detail: "Today", icon: CalendarDays, onOpen: () => setTab("visits") }, { label: "Pending bills", count: invoices.filter((i) => i.status !== "paid" && i.status !== "cancelled").length, detail: "Awaiting settlement", icon: Receipt, onOpen: () => setTab("billing") },]} tasks={[...atReception, ...billing].slice(0, 6).map((e) => ({ id: e.id, title: `${patientOf(e.hospital_patient_id)?.full_name ?? "Patient"} · ${patientOf(e.hospital_patient_id)?.hospital_file_number ?? ""}`, detail: e.stage === "reception" ? "Reception intake pending" : "Billing pending", onOpen: () => { setVisitPatient(e.hospital_patient_id); setTab(e.stage === "billing" ? "billing" : "visits"); } }))} /></TabsContent>

        <TabsContent value="register" className="mt-6 grid gap-6 lg:grid-cols-2">
          <Card className="reception-form-card">
            <CardHeader><CardTitle className="flex items-center gap-2"><UserPlus className="h-5 w-5" /> New Patient Registration</CardTitle></CardHeader>
            <CardContent>
              <form className="space-y-4" onSubmit={registerPatient}>
                <div className="space-y-2">
                  <Label className="flex items-center gap-1.5 text-xs font-medium"><Search className="h-3.5 w-3.5" /> Returning patient? Search name or file number</Label>
                  <Input autoComplete="off" placeholder="e.g. Daniel or VH00001" value={lookup} onChange={(e) => setLookup(e.target.value)} />
                  {lookup.trim().length >= 2 && (<ul className="max-h-48 divide-y overflow-y-auto rounded-lg border bg-card">{matches.map((p) => (<li key={p.id}><button type="button" className="flex w-full items-center justify-between gap-2 p-3 text-left text-sm hover:bg-muted" onClick={() => applyReturningPatient(p)}><span><span className="font-medium">{p.full_name}</span><span className="block text-xs text-muted-foreground">{p.hospital_file_number}{p.phone ? ` · ${p.phone}` : ""}</span></span><Badge variant="secondary">Use record</Badge></button></li>))}</ul>)}
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1"><Label>Full name *</Label><Input required value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} /></div>
                  <div className="space-y-1"><Label>Phone *</Label><Input required type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1"><Label>Gender</Label><Select value={form.gender} onValueChange={(v) => setForm({ ...form, gender: v })}><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger><SelectContent><SelectItem value="female">Female</SelectItem><SelectItem value="male">Male</SelectItem><SelectItem value="other">Other</SelectItem></SelectContent></Select></div>
                  <div className="space-y-1"><Label>Date of birth {isMinor && <Badge variant="destructive">{age}y Minor</Badge>}</Label><Input type="date" value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} /></div>
                </div>

                <div className="space-y-3 rounded-xl border bg-muted/20 p-4">
                  <Label className="text-sm font-bold">Payer Type *</Label>
                  <RadioGroup aria-label="Payer Type" value={form.payer} onValueChange={(payer) => { setForm({ ...form, payer }); setPayMethod(payer === "private" ? "counter" : "hmo"); }} className="flex flex-wrap gap-4">
                    {(insuranceOnly ? ["nhis", "hmo"] : ["private", "nhis", "hmo"]).map((payer) => <div key={payer} className="flex items-center gap-2"><RadioGroupItem id={`payer-${payer}`} value={payer} /><Label htmlFor={`payer-${payer}`}>{payer === "private" ? "Private" : payer.toUpperCase()}</Label></div>)}
                  </RadioGroup>
                  {form.payer === "private" && <><Label className="block text-sm font-bold">How will patient pay? *</Label><PaymentMethodSelector value={payMethod} onChange={(v) => { if (v !== "hmo") setPayMethod(v); }} /></>}
                </div>

                {/* HMO PROVIDER SECTION - EXACTLY AS YOU REQUESTED */}
                {form.payer !== "private" && (
                  <div className="space-y-3 rounded-xl border p-4">
                    <h4 className="text-sm font-bold">HMO provider</h4>
                    <div className="space-y-3">
                      <div className="space-y-1">
                        <Label>Select HMO provider</Label>
                        <Select value={form.hmo} onValueChange={(hmo) => setForm({ ...form, hmo })}>
                          <SelectTrigger><SelectValue placeholder="Select HMO provider" /></SelectTrigger>
                          <SelectContent>{hmoNames.map((h) => <SelectItem key={h} value={h}>{h}</SelectItem>)}</SelectContent>
                        </Select>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <div className="space-y-1"><Label>NHIS ID *</Label><Input required={form.payer === "nhis"} value={form.enrollee} onChange={(e) => setForm({ ...form, enrollee: e.target.value })} placeholder="e.g. 1234567890" /></div>
                        <div className="space-y-1"><Label>Authorization code *</Label><Input required={form.payer === "nhis"} value={form.authorization} onChange={(e) => setForm({ ...form, authorization: e.target.value })} placeholder="Auth code" /></div>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <div className="space-y-1"><Label>Plan type</Label>
                          <Select value={form.plan} onValueChange={(v) => setForm({ ...form, plan: v })}>
                            <SelectTrigger><SelectValue placeholder="Choose…" /></SelectTrigger>
                            <SelectContent><SelectItem value="primary">Primary</SelectItem><SelectItem value="secondary">Secondary</SelectItem><SelectItem value="tertiary">Tertiary</SelectItem></SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-1"><Label>Company / Employer</Label><Input value={form.employer} onChange={(e) => setForm({ ...form, employer: e.target.value })} placeholder="Employer name" /></div>
                      </div>

                      <div className="space-y-1"><Label>Principal name</Label><Input value={form.principal} onChange={(e) => setForm({ ...form, principal: e.target.value })} placeholder="Principal full name" /></div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <div className="space-y-1"><Label>Relationship to principal</Label>
                          <Select value={form.relationship} onValueChange={(v) => setForm({ ...form, relationship: v })}>
                            <SelectTrigger><SelectValue placeholder="Choose…" /></SelectTrigger>
                            <SelectContent><SelectItem value="Self">Self (Principal)</SelectItem><SelectItem value="Spouse">Spouse</SelectItem><SelectItem value="Child">Child</SelectItem><SelectItem value="Parent">Parent</SelectItem><SelectItem value="Other dependant">Other dependant</SelectItem></SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-1">
                          <Label>Date of birth for dependant {dependantAge !== null && <Badge variant="outline">{dependantAge}y</Badge>}</Label>
                          <Input type="date" value={form.dependantDob} onChange={(e) => setForm({ ...form, dependantDob: e.target.value })} />
                          {dependantAge !== null && dependantAge < 18 && <p className="text-[11px] text-amber-600">Minor - will be saved under principal</p>}
                        </div>
                      </div>

                      <div className="space-y-1"><Label>Link to Principal Patient (for dependants)</Label>
                        <Select value={form.principalPatientId} onValueChange={(v) => setForm({ ...form, principalPatientId: v })}>
                          <SelectTrigger><SelectValue placeholder="Select principal VH file" /></SelectTrigger>
                          <SelectContent>{patients.filter(p => { const a = calcAge(p.date_of_birth || ""); return a === null || a >= 18; }).map((p) => <SelectItem key={p.id} value={p.id}>{p.hospital_file_number} — {p.full_name}</SelectItem>)}</SelectContent>
                        </Select>
                        <p className="text-[11px] text-muted-foreground">If dependant is under 18, select principal. Dependant name & ID will be saved under principal.</p>
                      </div>
                    </div>
                  </div>
                )}

                <Button className="w-full rounded-xl" type="submit" disabled={busy || !form.full_name.trim() || !form.phone.trim()}>
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Register [{form.payer.toUpperCase()}] {isMinor ? `Minor ${age}y` : ""}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card><CardHeader><CardTitle className="flex items-center gap-3"><ClipboardList className="h-5 w-5" /> Patient Register</CardTitle></CardHeader><CardContent className="space-y-3"><div className="relative"><Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" /><Input className="pl-9" placeholder="Search VH00001, name, phone..." value={query} onChange={(e) => setQuery(e.target.value)} /></div><ul className="max-h-[32rem] divide-y overflow-y-auto">{filtered.map((p) => (<li key={p.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-4 text-sm"><div className="min-w-0"><p className="font-medium truncate">{p.full_name} <Badge variant="outline">{p.hospital_file_number}</Badge></p><p className="break-words text-xs text-muted-foreground">{p.phone ?? p.hospital_file_number} · {ageSex(p)}</p></div><Button size="sm" className="rounded-lg bg-accent px-5 text-accent-foreground" onClick={() => { setVisitPatient(p.id); setProfileId(p.id); }}>Select</Button></li>))}</ul></CardContent></Card>
        </TabsContent>

        <TabsContent value="visits" className="mt-6 grid gap-6 lg:grid-cols-2"><Card><CardHeader><CardTitle>Open a visit</CardTitle></CardHeader><CardContent><form className="space-y-3" onSubmit={openVisit}><div className="space-y-2"><Label>Patient</Label><Select value={visitPatient} onValueChange={setVisitPatient}><SelectTrigger><SelectValue placeholder="Choose a registered patient" /></SelectTrigger><SelectContent>{patients.map((p) => <SelectItem key={p.id} value={p.id}>{p.hospital_file_number} — {p.full_name}</SelectItem>)}</SelectContent></Select></div><div className="space-y-2"><Label>Visit type</Label><Select value={visitType} onValueChange={setVisitType}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="walk_in">Walk-in</SelectItem><SelectItem value="appointment">Appointment</SelectItem><SelectItem value="emergency">Emergency</SelectItem><SelectItem value="follow_up">Follow-up</SelectItem></SelectContent></Select></div><div className="space-y-2"><Label htmlFor="v-complaint">Chief complaint</Label><Textarea id="v-complaint" value={complaint} onChange={(e) => setComplaint(e.target.value)} rows={3} /></div><Button type="submit" disabled={busy || !visitPatient}>Open visit</Button></form></CardContent></Card><Card><CardHeader><CardTitle>Waiting at reception</CardTitle></CardHeader><CardContent><ul className="divide-y rounded-lg border">{atReception.length === 0 ? <li className="p-4 text-sm text-muted-foreground">Nobody waiting.</li> : null}{atReception.map((e) => { const p = patientOf(e.hospital_patient_id); return <li key={e.id} className="space-y-2 p-3 text-sm"><div className="flex flex-wrap items-center justify-between gap-2"><div><p className="font-medium">{p?.full_name}</p><p className="text-xs text-muted-foreground">{p?.hospital_file_number} · {e.chief_complaint ?? "No complaint noted"}</p></div><Button size="sm" onClick={() => sendToTriage(e.id)}>Send to triage</Button></div></li>; })}</ul></CardContent></Card></TabsContent>
        <TabsContent value="billing" className="mt-6 space-y-4">{billing.map((e) => { const invoice = invoices.find((i) => i.encounter_id === e.id && i.invoice_kind !== "intake"); return <BillingCard key={e.id} title={`${patientOf(e.hospital_patient_id)?.full_name ?? "Patient"} · ${patientOf(e.hospital_patient_id)?.hospital_file_number ?? ""}`} invoice={invoice} onCreate={() => createInvoice(e.id)} onAddItem={addItem} onPay={markPaid} defaultEmail={patientOf(e.hospital_patient_id)?.email ?? ""} onPayOnline={payOnline} onConfirmOnline={confirmOnline} />; })}</TabsContent>
      </Tabs>
    </HospitalPortalShell>
  );
}

function BillingCard({ title, invoice, onCreate, onAddItem, onPay, defaultEmail, onPayOnline, onConfirmOnline }: any) {
  const [desc, setDesc] = useState(""); const [amount, setAmount] = useState(""); const [qty, setQty] = useState("1"); const [method, setMethod] = useState("cash"); const [payerEmail, setPayerEmail] = useState(defaultEmail);
  return <Card><CardHeader><CardTitle className="flex flex-wrap items-center gap-2 text-base"><Receipt className="h-4 w-4" /> {title}{invoice ? <Badge variant={invoice.status === "paid" ? "secondary" : "outline"}>{invoice.status}</Badge> : null}</CardTitle></CardHeader><CardContent className="space-y-3">{!invoice ? <Button size="sm" onClick={onCreate}>Open invoice</Button> : <><p className="text-sm">Total due: <span className="font-semibold">{naira(invoice.total_kobo)}</span></p><div className="flex flex-wrap items-end gap-2"><div className="min-w-[10rem] flex-1 space-y-1"><Label className="text-xs">Charge description</Label><Input value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Consultation fee" /></div><div className="w-24 space-y-1"><Label className="text-xs">Amount ₦</Label><Input value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="decimal" /></div><div className="w-16 space-y-1"><Label className="text-xs">Qty</Label><Input value={qty} onChange={(e) => setQty(e.target.value)} inputMode="numeric" /></div><Button size="sm" variant="outline" onClick={() => { onAddItem(invoice.id, desc, amount, qty); setDesc(""); setAmount(""); setQty("1"); }}>Add charge</Button></div><div className="flex flex-wrap items-end gap-2"><div className="w-40 space-y-1"><Label className="text-xs">Payment method</Label><Select value={method} onValueChange={setMethod}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="cash">Cash</SelectItem><SelectItem value="pos">POS / card</SelectItem><SelectItem value="transfer">Bank transfer</SelectItem></SelectContent></Select></div><Button size="sm" disabled={invoice.total_kobo <= 0} onClick={() => onPay(invoice, method)}>Record payment</Button></div></>}</CardContent></Card>;
}import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useHospital, STAGE_LABEL, type Stage } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useServerFn } from "@tanstack/react-start";
import { startHospitalInvoicePayment, confirmHospitalInvoicePayment } from "@/lib/hospital-wallet.functions";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { PatientChart, ageSex, type ChartPatient } from "@/components/hospital/patient-chart";
import { IntakeBill } from "@/components/hospital/intake-bill";
import { HospitalPatientWallet } from "@/components/hospital/patient-wallet";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { validateHospitalRegistration } from "@/lib/nhis-billing";
import { PaymentMethodSelector } from "@/components/registration/PaymentMethodSelector";
import { toast } from "sonner";
import { Loader2, UserPlus, Receipt, CreditCard, Search, Users, CalendarDays, ClipboardList, Baby, User } from "lucide-react";
import { syncToLocalServer } from "@/services/hospitalSync";
import { createPatientLogin } from "@/lib/patient-account.functions";
import { mergeHmoDirectory } from "@/lib/hospital-display";
import { canSeeHospitalPayer, isInsuranceDesk } from "@/lib/hospital-payer-access";
import { DepartmentDashboard } from "@/components/hospital/department-dashboard";

export const Route = createFileRoute("/_authenticated/hospital-reception")({
  head: () => ({
    meta: [
      { title: "Hospital Reception — D-Coramed" },
      { name: "description", content: "Register walk-in patients, issue medical record numbers, open visits and raise hospital invoices from the reception desk." },
    ],
  }),
  component: Reception,
});

// FIXED: Use hospital_file_number not mrn
type Patient = ChartPatient & { 
  email: string | null; 
  payer_type?: string;
  hospital_file_number: string; // VH00001
  mrn?: string; 
};
type Encounter = {
  id: string; hospital_patient_id: string; stage: Stage; status: string;
  chief_complaint: string | null; visit_type: string; created_at: string; payer_type?: string;
};
type Invoice = {
  id: string; encounter_id: string; status: string; total_kobo: number; amount_paid_kobo: number;
  paystack_reference?: string | null; invoice_kind?: string;
};

const naira = (kobo: number) => `₦${(kobo / 100).toLocaleString("en-NG", { minimumFractionDigits: 2 })}`;

// 18 YEARS LOGIC
function calcAge(dob: string): number | null {
  if (!dob) return null;
  const birth = new Date(dob);
  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  const m = now.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) age--;
  return age;
}

function Reception() {
  const ctx = useHospital();
  const { user } = useAuth();
  const hospitalId = ctx.hospital?.id ?? null;
  const isNhisDesk = ctx.jobRole === "nhis_front_desk";
  const insuranceOnly = isInsuranceDesk(ctx.jobRole);
  const createLogin = useServerFn(createPatientLogin);

  const [patients, setPatients] = useState<Patient[]>([]);
  const [encounters, setEncounters] = useState<Encounter[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState("dashboard");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // FIXED FORM - Readable grouping
  const [form, setForm] = useState({ 
    full_name: "", phone: "", email: "", gender: "", dob: "", address: "", 
    nok: "", nokPhone: "", history: "", 
    payer: isNhisDesk ? "nhis" : "private", 
    hmo: "", enrollee: "", plan: "", employer: "", principal: "", relationship: "", authorization: "",
    isDependant: false,
    principalPatientId: "" // link to principal
  });
  
  const age = useMemo(() => calcAge(form.dob), [form.dob]);
  const isMinor = age !== null && age < 18;

  const [payMethod, setPayMethod] = useState(isNhisDesk ? "hmo" : "counter");
  const [lookup, setLookup] = useState("");
  const [visitPatient, setVisitPatient] = useState<string>("");
  const [complaint, setComplaint] = useState("");
  const [visitType, setVisitType] = useState("walk_in");
  const [profileId, setProfileId] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!hospitalId) return;
    // FIXED: Select hospital_file_number
    let patientQuery = supabase.from("hospital_patients")
      .select("id, hospital_file_number, mrn, full_name, email, phone, gender, date_of_birth, blood_group, allergies, next_of_kin_name, next_of_kin_phone, notes, payer_type, hmo_provider")
      .eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(200);
    
    let encounterQuery = supabase.from("hospital_encounters")
      .select("id, hospital_patient_id, stage, status, chief_complaint, visit_type, created_at, payer_type")
      .eq("hospital_id", hospitalId).eq("status", "open").order("created_at", { ascending: false });
    
    let invoiceQuery = supabase.from("hospital_invoices")
      .select("id, encounter_id, status, total_kobo, amount_paid_kobo, paystack_reference, invoice_kind")
      .eq("hospital_id", hospitalId).order("created_at", { ascending: false });

    if (insuranceOnly) {
      patientQuery = patientQuery.in("payer_type", ["nhis", "hmo"]);
      encounterQuery = encounterQuery.in("payer_type", ["nhis", "hmo"]);
      invoiceQuery = invoiceQuery.in("payer_type", ["nhis", "hmo"]);
    }
    const [p, e, i] = await Promise.all([patientQuery, encounterQuery, invoiceQuery]);
    setLoading(false);
    if (p.error || e.error || i.error) { setLoadError("Could not load reception records."); toast.error("Could not load reception records."); return; }
    setLoadError(null);
    setPatients((p.data ?? []).filter((p) => canSeeHospitalPayer(ctx.jobRole, p.payer_type)) as Patient[]);
    setEncounters((e.data ?? []).filter((e) => canSeeHospitalPayer(ctx.jobRole, e.payer_type)) as Encounter[]);
    setInvoices((i.data ?? []) as Invoice[]);
  }, [hospitalId, insuranceOnly, ctx.jobRole]);

  useEffect(() => { void load(); }, [load]);
  
  useEffect(() => {
    if (!hospitalId) return;
    const channel = supabase.channel(`reception-dashboard-${hospitalId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "hospital_patients", filter: `hospital_id=eq.${hospitalId}` }, () => void load())
      .on("postgres_changes", { event: "*", schema: "public", table: "hospital_encounters", filter: `hospital_id=eq.${hospitalId}` }, () => void load())
      .on("postgres_changes", { event: "*", schema: "public", table: "hospital_invoices", filter: `hospital_id=eq.${hospitalId}` }, () => void load()).subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [hospitalId, load]);

  // Auto-set dependant if minor
  useEffect(() => {
    if (isMinor && form.relationship === "") {
      setForm(f => ({ ...f, isDependant: true, relationship: "Child" }));
    }
  }, [isMinor, form.relationship]);

  const patientOf = (id: string) => patients.find((p) => p.id === id);

  function applyReturningPatient(p: Patient) {
    setForm({
      payer: p.payer_type || (isNhisDesk ? "nhis" : "private"), hmo: "", enrollee: "", plan: "", employer: "", principal: "", relationship: "", authorization: "",
      full_name: p.full_name ?? "", phone: p.phone ?? "", email: p.email ?? "", gender: p.gender ?? "", dob: p.date_of_birth ?? "", address: "",
      nok: p.next_of_kin_name ?? "", nokPhone: p.next_of_kin_phone ?? "", history: [p.allergies ? `Allergies: ${p.allergies}` : "", p.notes ?? ""].filter(Boolean).join("\n"),
      isDependant: false, principalPatientId: ""
    });
    setVisitPatient(p.id);
    setLookup("");
    toast.success(`Loaded ${p.full_name} (${p.hospital_file_number || p.mrn})`);
  }

  const [hmoNames, setHmoNames] = useState<string[]>([]);
  useEffect(() => {
    if (!hospitalId) return;
    let cancelled = false;
    void Promise.all([
      supabase.from("hmos").select("name, is_active").eq("is_active", true).order("name"),
      supabase.from("hospital_hmos").select("name, is_active").eq("hospital_id", hospitalId).eq("is_active", true).order("name"),
    ]).then(([global, local]) => {
      if (cancelled) return;
      setHmoNames(mergeHmoDirectory(global.data ?? [], local.data ?? []));
    });
    return () => { cancelled = true; };
  }, [hospitalId]);

  async function registerPatient(ev: React.FormEvent) {
    ev.preventDefault();
    if (!hospitalId) return;
    if (isMinor && !form.principalPatientId && form.payer !== "private") {
      toast.error("Minor (<18) must be linked to a Principal. Select Principal patient.");
      return;
    }
    const validation = validateHospitalRegistration({ payer: form.payer, phone: form.phone, nhisId: form.enrollee, authorization: form.authorization, nhisDesk: isNhisDesk });
    if (validation) { toast.error(validation); return; }
    setBusy(true);
    
    const { data, error } = await supabase.from("hospital_patients").insert({
      hospital_id: hospitalId,
      mrn: "", // trigger will fill hospital_file_number as VH00001
      full_name: form.full_name.trim(),
      phone: form.phone.trim() || null,
      email: form.email.trim() || null,
      gender: form.gender || null,
      date_of_birth: form.dob || null,
      address: form.address.trim() || null,
      next_of_kin_name: form.nok.trim() || null,
      next_of_kin_phone: form.nokPhone.trim() || null,
      notes: form.history.trim() || null,
      payer_type: form.payer,
      payment_method: form.payer === "private" ? (payMethod === "wallet" ? "wallet" : "counter") : "hmo",
      nhis_id: form.payer === "nhis" ? form.enrollee.trim() : null,
      authorization_code: form.payer === "nhis" ? form.authorization.trim() : null,
      hmo_name: form.payer !== "private" ? form.hmo.trim() || null : null,
      hmo_provider: form.payer !== "private" ? form.hmo.trim() || null : null,
      hmo_enrollee_id: form.payer !== "private" ? form.enrollee.trim() || null : null,
      hmo_plan_type: form.payer !== "private" ? form.plan || null : null,
      hmo_employer: form.payer !== "private" ? form.employer.trim() || null : null,
      hmo_principal_name: form.payer !== "private" ? form.principal.trim() || null : null,
      hmo_principal_relationship: form.payer !== "private" ? form.relationship || null : null,
      created_by: user?.id ?? null,
    }).select("id, hospital_file_number, mrn").maybeSingle();
    
    setBusy(false);
    if (error) { toast.error(error.message); return; }

    // FIXED: Save dependant under principal if minor or marked as dependant
    if (data?.id && (form.isDependant || isMinor) && form.principalPatientId) {
      await supabase.from("hospital_hmo_dependants").insert({
        hospital_id: hospitalId,
        principal_patient_id: form.principalPatientId,
        full_name: form.full_name.trim(),
        date_of_birth: form.dob || null,
        gender: form.gender || null,
        relationship: form.relationship || (isMinor ? "Child" : "Other dependant"),
        enrollee_id: form.enrollee.trim() || null,
        hmo_name: form.hmo.trim() || null,
      });
      toast.success(`Dependant linked to Principal ${patientOf(form.principalPatientId)?.hospital_file_number}`);
    }

    toast.success(`Patient registered [${payMethod.toUpperCase()}] with File No ${data?.hospital_file_number ?? data?.mrn ?? ''}`);
    
    if (data?.id) {
      void createPatientLogin({ data: { hospitalPatientId: data.id } })
        .then((r) => {
          if (r.created) toast.success(`Patient login sent`);
        }).catch(() => {});
    }
    setForm({ full_name: "", phone: "", email: "", gender: "", dob: "", address: "", nok: "", nokPhone: "", history: "", payer: isNhisDesk ? "nhis" : "private", hmo: "", enrollee: "", plan: "", employer: "", principal: "", relationship: "", authorization: "", isDependant: false, principalPatientId: "" });
    setPayMethod(isNhisDesk ? "hmo" : "counter");
    await load();
  }

  // ... rest of functions same (startVisit, openVisit, sendToTriage, createInvoice, addItem, markPaid, payOnline, confirmOnline)
  async function startVisit(patientId: string, chiefComplaint: string, type: string) {
    if (!hospitalId || !patientId) return false;
    setBusy(true);
    const { error } = await supabase.from("hospital_encounters").insert({
      hospital_id: hospitalId, hospital_patient_id: patientId,
      chief_complaint: chiefComplaint.trim() || null, visit_type: type, opened_by: user?.id ?? null,
    });
    setBusy(false);
    if (error) { toast.error(error.message); return false; }
    toast.success("Visit opened at reception");
    await load();
    return true;
  }
  async function openVisit(ev: React.FormEvent) { ev.preventDefault(); if (await startVisit(visitPatient, complaint, visitType)) setComplaint(""); }
  async function sendToTriage(id: string) {
    const { error } = await supabase.from("hospital_encounters").update({ stage: "triage" }).eq("id", id).eq("hospital_id", hospitalId ?? "");
    if (error) { toast.error(error.message); return; }
    toast.success("Patient sent to triage"); await load();
  }
  async function createInvoice(encounterId: string) {
    if (!hospitalId) return;
    const { error } = await supabase.from("hospital_invoices").insert({ hospital_id: hospitalId, encounter_id: encounterId, issued_by: user?.id ?? null });
    if (error) { toast.error(error.message); return; }
    toast.success("Invoice opened"); await load();
  }
  async function addItem(invoiceId: string, description: string, amountNaira: string, quantity: string) {
    if (!hospitalId) return;
    const unit = Math.round(Number(amountNaira) * 100);
    const qty = Math.max(1, Number(quantity) || 1);
    if (!description.trim() || !Number.isFinite(unit) || unit <= 0) { toast.error("Enter a description and amount"); return; }
    const { error } = await supabase.from("hospital_invoice_items").insert({ hospital_id: hospitalId, invoice_id: invoiceId, description: description.trim(), quantity: qty, unit_price_kobo: unit });
    if (error) { toast.error(error.message); return; }
    const inv = invoices.find((i) => i.id === invoiceId);
    await supabase.from("hospital_invoices").update({ total_kobo: (inv?.total_kobo ?? 0) + unit * qty }).eq("id", invoiceId).eq("hospital_id", hospitalId);
    toast.success("Charge added"); await load();
  }
  async function markPaid(invoice: Invoice, method: string) {
    if (!hospitalId) return;
    const { error } = await supabase.rpc("hms_record_invoice_collection", { _hospital_id: hospitalId, _invoice_id: invoice.id, _amount_kobo: invoice.total_kobo - invoice.amount_paid_kobo, _method: method });
    if (error) { toast.error(error.message); return; }
    toast.success("Collection recorded"); await load();
  }
  const startOnlinePayment = useServerFn(startHospitalInvoicePayment);
  const confirmOnlinePayment = useServerFn(confirmHospitalInvoicePayment);
  async function payOnline(invoice: Invoice, email: string) {
    try {
      const res = await startOnlinePayment({ data: { invoiceId: invoice.id, email, callbackUrl: `${window.location.origin}/hospital-reception` } });
      window.open(res.authorizationUrl, "_blank", "noopener"); toast.success("Payment page opened"); await load();
    } catch (err) { toast.error(err instanceof Error ? err.message : "Could not start payment"); }
  }
  async function confirmOnline(invoice: Invoice) {
    if (!invoice.paystack_reference) return;
    try {
      const res = await confirmOnlinePayment({ data: { reference: invoice.paystack_reference } });
      toast[res.paid ? "success" : "error"](res.paid ? "Payment received" : "No payment yet"); await load();
    } catch (err) { toast.error(err instanceof Error ? err.message : "Could not confirm"); }
  }

  const lq = lookup.trim().toLowerCase();
  const matches = lq.length >= 2 ? patients.filter((p) => `${p.full_name} ${p.hospital_file_number} ${p.mrn} ${p.phone ?? ""}`.toLowerCase().includes(lq)).slice(0, 8) : [];
  const filtered = patients.filter((p) => !query.trim() || `${p.full_name} ${p.hospital_file_number} ${p.phone ?? ""}`.toLowerCase().includes(query.toLowerCase()));
  const billing = encounters.filter((e) => e.stage === "billing");
  const atReception = encounters.filter((e) => e.stage === "reception");

  return (
    <HospitalPortalShell module="private_emr" ctx={ctx} title={insuranceOnly ? "NHIS / HMO front desk" : "Reception & billing"} referenceLayout="reception" description="Manage patient registrations, visits, and billing." allowed={["receptionist", "records_officer", "cashier", "nhis_front_desk", "billing_officer", "nhis_billing_officer"]}>
      <Tabs value={tab} onValueChange={setTab} className="reception-tabs">
        <TabsList className="mx-auto grid w-full max-w-lg grid-cols-4">
          <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
          <TabsTrigger value="register">Register</TabsTrigger>
          <TabsTrigger value="visits">Visits ({atReception.length})</TabsTrigger>
          <TabsTrigger value="billing">Billing ({billing.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard" className="mt-5">
          <DepartmentDashboard title={insuranceOnly ? "NHIS / HMO front desk dashboard" : "Front desk dashboard"} loading={loading} error={loadError} onRetry={() => void load()} metrics={[
            { label: "Patient register", count: patients.length, detail: "Loaded patient records", icon: Users, onOpen: () => setTab("register") },
            { label: "Waiting at reception", count: atReception.length, detail: "Visits awaiting intake", icon: ClipboardList, onOpen: () => setTab("visits") },
            { label: "Today's open visits", count: encounters.filter((e) => new Date(e.created_at).toDateString() === new Date().toDateString()).length, detail: "Today", icon: CalendarDays, onOpen: () => setTab("visits") },
            { label: "Pending bills", count: invoices.filter((i) => i.status !== "paid" && i.status !== "cancelled").length, detail: "Awaiting settlement", icon: Receipt, onOpen: () => setTab("billing") },
          ]} tasks={[...atReception, ...billing].slice(0, 6).map((e) => ({ id: e.id, title: `${patientOf(e.hospital_patient_id)?.full_name ?? "Patient"} · ${patientOf(e.hospital_patient_id)?.hospital_file_number ?? ""}`, detail: e.stage === "reception" ? "Reception intake pending" : "Billing pending", onOpen: () => { setVisitPatient(e.hospital_patient_id); setTab(e.stage === "billing" ? "billing" : "visits"); } }))} />
        </TabsContent>

        {/* FIXED REGISTER TAB - READABLE */}
        <TabsContent value="register" className="mt-6 grid gap-6 lg:grid-cols-2">
          <Card className="reception-form-card">
            <CardHeader><CardTitle className="flex items-center gap-2"><UserPlus className="h-5 w-5" /> New Patient Registration</CardTitle></CardHeader>
            <CardContent>
              <form className="space-y-5" onSubmit={registerPatient}>
                {/* Returning Patient */}
                <div className="rounded-xl border bg-muted/30 p-3">
                  <Label className="flex items-center gap-1.5 text-xs font-semibold"><Search className="h-3.5 w-3.5" /> Returning Patient Lookup</Label>
                  <Input className="mt-2" placeholder="e.g. Daniel or VH00001" value={lookup} onChange={(e) => setLookup(e.target.value)} />
                  {lookup.trim().length >= 2 && (
                    <ul className="mt-2 max-h-48 divide-y overflow-y-auto rounded-lg border bg-card">
                      {matches.map((p) => (
                        <li key={p.id}><button type="button" className="flex w-full justify-between p-3 text-left hover:bg-muted" onClick={() => applyReturningPatient(p)}><span><span className="font-medium">{p.full_name}</span><span className="block text-xs text-muted-foreground">{p.hospital_file_number} {p.phone ? `· ${p.phone}` : ""}</span></span><Badge>Use</Badge></button></li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Personal Info - READABLE */}
                <div className="rounded-xl border p-4 space-y-3">
                  <h4 className="font-semibold flex items-center gap-2"><User className="h-4 w-4" /> Personal Information</h4>
                  <div className="space-y-2"><Label>Full name *</Label><Input required value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} /></div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-2"><Label>Phone *</Label><Input required type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
                    <div className="space-y-2"><Label>Email</Label><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="space-y-2"><Label>Gender</Label>
                      <Select value={form.gender} onValueChange={(v) => setForm({ ...form, gender: v })}><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger><SelectContent><SelectItem value="female">Female</SelectItem><SelectItem value="male">Male</SelectItem><SelectItem value="other">Other</SelectItem></SelectContent></Select>
                    </div>
                    <div className="space-y-2"><Label>Date of birth {isMinor && <Badge variant="destructive" className="ml-1">{age}y - Minor</Badge>}</Label><Input type="date" value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} /></div>
                    <div className="space-y-2"><Label>Address</Label><Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
                  </div>
                </div>

                {/* 18 YEARS + DEPENDANT LOGIC */}
                {(isMinor || form.isDependant) && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 space-y-3">
                    <h4 className="font-semibold flex items-center gap-2 text-amber-800"><Baby className="h-4 w-4" /> {isMinor ? "Minor Detected (<18) - Requires Principal" : "Dependant Registration"}</h4>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="space-y-2"><Label>Link to Principal Patient *</Label>
                        <Select value={form.principalPatientId} onValueChange={(v) => setForm({ ...form, principalPatientId: v })}>
                          <SelectTrigger><SelectValue placeholder="Select Principal" /></SelectTrigger>
                          <SelectContent>{patients.filter(p => calcAge(p.date_of_birth || "") === null || (calcAge(p.date_of_birth || "") || 0) >= 18).map((p) => <SelectItem key={p.id} value={p.id}>{p.hospital_file_number} — {p.full_name}</SelectItem>)}</SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2"><Label>Relationship to Principal *</Label>
                        <Select value={form.relationship} onValueChange={(v) => setForm({ ...form, relationship: v })}>
                          <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                          <SelectContent><SelectItem value="Child">Child</SelectItem><SelectItem value="Spouse">Spouse</SelectItem><SelectItem value="Ward">Ward</SelectItem><SelectItem value="Other dependant">Other</SelectItem></SelectContent>
                        </Select>
                      </div>
                    </div>
                    {isMinor && <p className="text-xs text-amber-700">Patient is {age} years old. Must be registered under a principal (parent/guardian). File will be saved as dependant.</p>}
                  </div>
                )}

                {/* Next of Kin - READABLE */}
                <div className="rounded-xl border p-4 space-y-3">
                  <h4 className="font-semibold">Next of Kin & Medical History</h4>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-2"><Label>Next of kin name</Label><Input value={form.nok} onChange={(e) => setForm({ ...form, nok: e.target.value })} /></div>
                    <div className="space-y-2"><Label>Next of kin phone</Label><Input value={form.nokPhone} onChange={(e) => setForm({ ...form, nokPhone: e.target.value })} /></div>
                  </div>
                  <div className="space-y-2"><Label>Medical history / Allergies</Label><Textarea rows={3} value={form.history} onChange={(e) => setForm({ ...form, history: e.target.value })} /></div>
                </div>

                {/* Payer Type - READABLE */}
                <div className="rounded-xl border bg-muted p-4 space-y-3">
                  <Label className="font-bold">Payer Type *</Label>
                  <RadioGroup value={form.payer} onValueChange={(payer) => { setForm({ ...form, payer }); setPayMethod(payer === "private" ? "counter" : "hmo"); }} className="flex flex-wrap gap-4">
                    {(insuranceOnly ? ["nhis", "hmo"] : ["private", "nhis", "hmo"]).map((payer) => <div key={payer} className="flex items-center gap-2"><RadioGroupItem id={`payer-${payer}`} value={payer} /><Label htmlFor={`payer-${payer}`}>{payer === "private" ? "Private" : payer.toUpperCase()}</Label></div>)}
                  </RadioGroup>
                  <Label className="font-bold">Payment Method *</Label>
                  {form.payer === "private" ? <PaymentMethodSelector value={payMethod} onChange={(v) => { if (v !== "hmo") setPayMethod(v); }} /> : <p className="text-sm">Insurance billing</p>}
                </div>

                {/* HMO Details */}
                {form.payer !== "private" && (
                  <div className="rounded-xl border p-4 space-y-3">
                    <h4 className="font-semibold">HMO / NHIS Details</h4>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="space-y-1"><Label>HMO provider</Label><Select value={form.hmo} onValueChange={(hmo) => setForm({ ...form, hmo })}><SelectTrigger><SelectValue placeholder="Select HMO" /></SelectTrigger><SelectContent>{hmoNames.map((h) => <SelectItem key={h} value={h}>{h}</SelectItem>)}</SelectContent></Select></div>
                      <div className="space-y-1"><Label>{form.payer === "nhis" ? "NHIS ID *" : "Enrollee ID"}</Label><Input required={form.payer === "nhis"} value={form.enrollee} onChange={(e) => setForm({ ...form, enrollee: e.target.value })} /></div>
                      {form.payer === "nhis" && <div className="space-y-1"><Label>Authorization code *</Label><Input required value={form.authorization} onChange={(e) => setForm({ ...form, authorization: e.target.value })} /></div>}
                      <div className="space-y-1"><Label>Principal name (if dependant)</Label><Input value={form.principal} onChange={(e) => setForm({ ...form, principal: e.target.value })} placeholder="Leave empty if principal is selected above" /></div>
                    </div>
                  </div>
                )}

                <Button className="w-full rounded-xl" type="submit" disabled={busy || !form.full_name.trim()}>
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />} Register as {form.hospital_file_number ? form.hospital_file_number : "VH..."} [{form.payer.toUpperCase()}] {isMinor ? ` - Minor (${age}y)` : ""}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="flex items-center gap-3"><ClipboardList className="h-5 w-5" /> Patient Register ({filtered.length})</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="relative"><Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" /><Input className="pl-9" placeholder="Search VH00001, name, phone..." value={query} onChange={(e) => setQuery(e.target.value)} /></div>
              <ul className="max-h-[40rem] divide-y overflow-y-auto">
                {filtered.map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                    <div className="min-w-0"><p className="font-medium truncate">{p.full_name} <Badge variant="outline" className="ml-1">{p.hospital_file_number}</Badge></p><p className="text-xs text-muted-foreground">{p.phone ?? ""} · {ageSex(p)}</p></div>
                    <Button size="sm" className="rounded-lg" onClick={() => { setVisitPatient(p.id); setProfileId(p.id); }}>Select</Button>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="visits" className="mt-6 grid gap-6 lg:grid-cols-2">
          <Card><CardHeader><CardTitle>Open a visit</CardTitle></CardHeader><CardContent><form className="space-y-3" onSubmit={openVisit}><div className="space-y-2"><Label>Patient</Label><Select value={visitPatient} onValueChange={setVisitPatient}><SelectTrigger><SelectValue placeholder="Choose patient" /></SelectTrigger><SelectContent>{patients.map((p) => <SelectItem key={p.id} value={p.id}>{p.hospital_file_number} — {p.full_name}</SelectItem>)}</SelectContent></Select></div><div className="space-y-2"><Label>Chief complaint</Label><Textarea value={complaint} onChange={(e) => setComplaint(e.target.value)} rows={3} /></div><Button type="submit" disabled={busy || !visitPatient}>Open visit</Button></form></CardContent></Card>
          <Card><CardHeader><CardTitle>Waiting at reception ({atReception.length})</CardTitle></CardHeader><CardContent><ul className="divide-y rounded-lg border">{atReception.map((e) => { const p = patientOf(e.hospital_patient_id); return <li key={e.id} className="p-3 text-sm"><p className="font-medium">{p?.full_name} <span className="text-primary">{p?.hospital_file_number}</span></p><p className="text-xs text-muted-foreground">{e.chief_complaint ?? "No complaint"} · {p?.phone}</p><Button size="sm" className="mt-2" onClick={() => sendToTriage(e.id)}>Send to triage</Button></li>; })}</ul></CardContent></Card>
        </TabsContent>

        <TabsContent value="billing" className="mt-6 space-y-4">
          {billing.map((e) => {
            const invoice = invoices.find((i) => i.encounter_id === e.id && i.invoice_kind !== "intake");
            const p = patientOf(e.hospital_patient_id);
            return <BillingCard key={e.id} title={`${p?.full_name ?? "Patient"} · ${p?.hospital_file_number ?? ""}`} invoice={invoice} onCreate={() => createInvoice(e.id)} onAddItem={addItem} onPay={markPaid} defaultEmail={p?.email ?? ""} onPayOnline={payOnline} onConfirmOnline={confirmOnline} />;
          })}
        </TabsContent>
      </Tabs>
    </HospitalPortalShell>
  );
}

// ... BillingCard and PatientProfileDialog same but with hospital_file_number
function BillingCard({ title, invoice, onCreate, onAddItem, onPay, defaultEmail, onPayOnline, onConfirmOnline }: any) {
  const [desc, setDesc] = useState(""); const [amount, setAmount] = useState(""); const [qty, setQty] = useState("1"); const [method, setMethod] = useState("cash"); const [payerEmail, setPayerEmail] = useState(defaultEmail);
  return <Card><CardHeader><CardTitle className="flex gap-2 text-base"><Receipt className="h-4 w-4" /> {title} {invoice ? <Badge>{invoice.status}</Badge> : null}</CardTitle></CardHeader><CardContent className="space-y-3">{!invoice ? <Button size="sm" onClick={onCreate}>Open invoice</Button> : <><p className="text-sm">Total: <span className="font-semibold">{naira(invoice.total_kobo)}</span></p><div className="flex gap-2"><Input placeholder="Description" value={desc} onChange={(e) => setDesc(e.target.value)} /><Input className="w-24" placeholder="₦" value={amount} onChange={(e) => setAmount(e.target.value)} /><Button size="sm" onClick={() => { onAddItem(invoice.id, desc, amount, qty); setDesc(""); setAmount(""); }}>Add</Button></div><Button size="sm" onClick={() => onPay(invoice, method)}>Mark Paid</Button></>}</CardContent></Card>;
}
