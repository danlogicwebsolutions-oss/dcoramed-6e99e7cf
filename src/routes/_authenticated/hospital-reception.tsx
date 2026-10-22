import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useHospital, STAGE_LABEL, type Stage } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { FamilyManager } from "@/components/hospital/family-manager";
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
      { property: "og:title", content: "Hospital Reception — D-Coramed" },
      { property: "og:description", content: "Register patients, open visits and handle billing at the hospital front desk." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Reception,
});

type Patient = ChartPatient & { email: string | null; payer_type?: string };
type Encounter = {
  id: string; hospital_patient_id: string; stage: Stage; status: string;
  chief_complaint: string | null; visit_type: string; created_at: string;
};
type Invoice = {
  id: string; encounter_id: string; status: string; total_kobo: number; amount_paid_kobo: number;
  paystack_reference?: string | null; invoice_kind?: string;
};

const naira = (kobo: number) => `₦${(kobo / 100).toLocaleString("en-NG", { minimumFractionDigits: 2 })}`;

function Reception() {
  const ctx = useHospital();
  const { user } = useAuth();
  const hospitalId = ctx.hospital?.id?? null;
  const isNhisDesk = ctx.jobRole === "nhis_front_desk";
  const insuranceOnly = isInsuranceDesk(ctx.jobRole);
  const createLogin = useServerFn(createPatientLogin);
  useEffect(() => { if (isNhisDesk) { setForm((f) => ({ ...f, payer: "nhis" })); setPayMethod("hmo"); } }, [isNhisDesk]);

  const [patients, setPatients] = useState<Patient[]>([]);
  const [encounters, setEncounters] = useState<Encounter[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState("dashboard");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [form, setForm] = useState({ full_name: "", phone: "", email: "", gender: "", dob: "", address: "", nok: "", nokPhone: "", history: "", payer: isNhisDesk? "nhis" : "private", hmo: "", enrollee: "", plan: "", employer: "", principal: "", relationship: "", authorization: "" });
  const [payMethod, setPayMethod] = useState(isNhisDesk? "hmo" : "counter");
  const [lookup, setLookup] = useState("");
  const [visitPatient, setVisitPatient] = useState<string>("");
  const [complaint, setComplaint] = useState("");
  const [visitType, setVisitType] = useState("walk_in");
  const [profileId, setProfileId] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!hospitalId) return;
    let patientQuery = supabase.from("hospital_patients").select("id, mrn, full_name, email, phone, gender, date_of_birth, blood_group, allergies, next_of_kin_name, next_of_kin_phone, notes, payer_type, hmo_provider").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(200);
    let encounterQuery = supabase.from("hospital_encounters").select("id, hospital_patient_id, stage, status, chief_complaint, visit_type, created_at, payer_type").eq("hospital_id", hospitalId).eq("status", "open").order("created_at", { ascending: false });
    let invoiceQuery = supabase.from("hospital_invoices").select("id, encounter_id, status, total_kobo, amount_paid_kobo, paystack_reference, invoice_kind").eq("hospital_id", hospitalId).order("created_at", { ascending: false });
    if (insuranceOnly) {
      patientQuery = patientQuery.in("payer_type", ["nhis", "hmo"]);
      encounterQuery = encounterQuery.in("payer_type", ["nhis", "hmo"]);
      invoiceQuery = invoiceQuery.in("payer_type", ["nhis", "hmo"]);
    }
    const [p, e, i] = await Promise.all([patientQuery, encounterQuery, invoiceQuery]);
    setLoading(false);
    if (p.error || e.error || i.error) { setLoadError("Could not load reception records."); toast.error("Could not load reception records. Please retry."); return; }
    setLoadError(null);
    setPatients((p.data ?? []).filter((p) => canSeeHospitalPayer(ctx.jobRole, p.payer_type)) as Patient[]);
    setEncounters((e.data ?? []).filter((e) => canSeeHospitalPayer(ctx.jobRole, e.payer_type)) as Encounter[]);
    setInvoices((i.data?? []) as Invoice[]);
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
      payer: p.payer_type || (isNhisDesk ? "nhis" : "private"), hmo: "", enrollee: "", plan: "", employer: "", principal: "", relationship: "", authorization: "",
      full_name: p.full_name?? "",
      phone: p.phone?? "",
      email: p.email?? "",
      gender: p.gender?? "",
      dob: p.date_of_birth?? "",
      address: "",
      nok: p.next_of_kin_name?? "",
      nokPhone: p.next_of_kin_phone?? "",
      history: [p.allergies? `Allergies: ${p.allergies}` : "", p.notes?? ""].filter(Boolean).join("\n"),
    });
    setVisitPatient(p.id);
    setLookup("");
    toast.success(`Loaded ${p.full_name} (${p.mrn})`);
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
      if (global.error || local.error) toast.error("Could not load HMO providers. Please retry.");
      setHmoNames(mergeHmoDirectory(global.data ?? [], local.data ?? []));
    });
    return () => { cancelled = true; };
  }, [hospitalId]);

  async function registerPatient(ev: React.FormEvent) {
    ev.preventDefault();
    if (!hospitalId) return;
    const validation = validateHospitalRegistration({ payer: form.payer, phone: form.phone, nhisId: form.enrollee, authorization: form.authorization, nhisDesk: isNhisDesk });
    if (validation) { toast.error(validation); return; }
    if (!canSeeHospitalPayer(ctx.jobRole, form.payer)) {
      toast.error("NHIS front desk can register NHIS / HMO patients only.");
      return;
    }
    setBusy(true);
    const { data, error } = await supabase.from("hospital_patients").insert({
      hospital_id: hospitalId,
      mrn: "",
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
      hmo_provider: form.payer !== "private"? form.hmo.trim() || null : null,
      hmo_enrollee_id: form.payer !== "private"? form.enrollee.trim() || null : null,
      hmo_plan_type: form.payer !== "private"? form.plan || null : null,
      hmo_employer: form.payer !== "private"? form.employer.trim() || null : null,
      hmo_principal_name: form.payer !== "private"? form.principal.trim() || null : null,
      hmo_principal_relationship: form.payer !== "private"? form.relationship || null : null,
      created_by: user?.id?? null,
    }).select("id, mrn").maybeSingle();
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success(`Patient registered [${payMethod.toUpperCase()}] with MRN ${data?.mrn?? ''}`);
    if (data?.id) {
      void createLogin({ data: { hospitalPatientId: data.id } })
       .then((r) => {
          if (r.created) {
            const via = [r.texted? "SMS" : null, r.emailed? "email" : null].filter(Boolean).join(" and ");
            toast.success(via? `Patient login sent by ${via}` : "Patient login created — delivery pending");
          } else if (r.reason === "no_contact") {
            toast.message("No phone or email on file — patient login not created");
          } else if (r.reason === "login_already_in_use") {
            toast.message("That phone/email already has a D-CORAMED account");
          }
        })
       .catch((e: Error) => toast.error(`Patient login not created: ${e.message}`));
    }
    const res = await syncToLocalServer({
      kind: "patient",
      hospitalId,
      referenceId: data?.id?? null,
      payload: {...form, payment_method: payMethod, mrn: data?.mrn?? null },
    });
    if (!res.synced) toast.message("Saved here — queued for the hospital server", { description: "It will sync when the local server is reachable." });
    setForm({ full_name: "", phone: "", email: "", gender: "", dob: "", address: "", nok: "", nokPhone: "", history: "", payer: isNhisDesk? "nhis" : "private", hmo: "", enrollee: "", plan: "", employer: "", principal: "", relationship: "", authorization: "" });
    setPayMethod(isNhisDesk? "hmo" : "counter");
    await load();
  }

  async function startVisit(patientId: string, chiefComplaint: string, type: string) {
    if (!hospitalId ||!patientId) return false;
    if (insuranceOnly && !canSeeHospitalPayer(ctx.jobRole, patientOf(patientId)?.payer_type)) {
      toast.error("NHIS desk can open NHIS/HMO visits only."); return false;
    }
    setBusy(true);
    const { error } = await supabase.from("hospital_encounters").insert({
      hospital_id: hospitalId,
      hospital_patient_id: patientId,
      chief_complaint: chiefComplaint.trim() || null,
      visit_type: type,
      opened_by: user?.id?? null,
    });
    setBusy(false);
    if (error) { toast.error(error.message); return false; }
    toast.success("Visit opened at reception");
    await load();
    return true;
  }

  async function openVisit(ev: React.FormEvent) {
    ev.preventDefault();
    if (await startVisit(visitPatient, complaint, visitType)) setComplaint("");
  }

  async function sendToTriage(id: string) {
    const { error } = await supabase.from("hospital_encounters").update({ stage: "triage" }).eq("id", id).eq("hospital_id", hospitalId ?? "");
    if (error) { toast.error(error.message); return; }
    toast.success("Patient sent to triage");
    await load();
  }

  async function createInvoice(encounterId: string) {
    if (!hospitalId) return;
    const { error } = await supabase.from("hospital_invoices").insert({
      hospital_id: hospitalId,
      encounter_id: encounterId,
      issued_by: user?.id?? null,
    });
    if (error) { toast.error(error.message); return; }
    toast.success("Invoice opened");
    await load();
  }

  async function addItem(invoiceId: string, description: string, amountNaira: string, quantity: string) {
    if (!hospitalId) return;
    const unit = Math.round(Number(amountNaira) * 100);
    const qty = Math.max(1, Number(quantity) || 1);
    if (!description.trim() ||!Number.isFinite(unit) || unit <= 0) { toast.error("Enter a description and amount"); return; }
    const { error } = await supabase.from("hospital_invoice_items").insert({
      hospital_id: hospitalId, invoice_id: invoiceId, description: description.trim(), quantity: qty, unit_price_kobo: unit,
    });
    if (error) { toast.error(error.message); return; }
    const inv = invoices.find((i) => i.id === invoiceId);
    const { error: upErr } = await supabase.from("hospital_invoices")
     .update({ total_kobo: (inv?.total_kobo?? 0) + unit * qty })
     .eq("id", invoiceId).eq("hospital_id", hospitalId);
    if (upErr) { toast.error(upErr.message); return; }
    toast.success("Charge added");
    await load();
  }

  async function markPaid(invoice: Invoice, method: string) {
    if (!hospitalId) return;
    const { error } = await supabase.rpc("hms_record_invoice_collection", { _hospital_id: hospitalId, _invoice_id: invoice.id, _amount_kobo: invoice.total_kobo - invoice.amount_paid_kobo, _method: method });
    if (error) { toast.error(error.message); return; }
    toast.success("Collection recorded; visit advances only when clinical work is complete");
    await load();
  }

  const startOnlinePayment = useServerFn(startHospitalInvoicePayment);
  const confirmOnlinePayment = useServerFn(confirmHospitalInvoicePayment);

  async function payOnline(invoice: Invoice, email: string) {
    try {
      const res = await startOnlinePayment({
        data: { invoiceId: invoice.id, email, callbackUrl: `${window.location.origin}/hospital-reception` },
      });
      window.open(res.authorizationUrl, "_blank", "noopener");
      toast.success("Payment page opened — confirm once the patient has paid.");
      await load();
    } catch (err) {
      toast.error(err instanceof Error? err.message : "Could not start the payment");
    }
  }

  async function confirmOnline(invoice: Invoice) {
    if (!invoice.paystack_reference) return;
    try {
      const res = await confirmOnlinePayment({ data: { reference: invoice.paystack_reference } });
      toast[res.paid? "success" : "error"](
        res.paid? "Payment received — visit closed." : "No payment received for this invoice yet.",
      );
      await load();
    } catch (err) {
      toast.error(err instanceof Error? err.message : "Could not confirm the payment");
    }
  }

  const lq = lookup.trim().toLowerCase();
  const matches = lq.length >= 2
   ? patients.filter((p) => `${p.full_name} ${p.mrn} ${p.phone?? ""}`.toLowerCase().includes(lq)).slice(0, 8)
    : [];

  const filtered = patients.filter((p) =>
   !query.trim() || `${p.full_name} ${p.mrn} ${p.phone?? ""}`.toLowerCase().includes(query.toLowerCase()),
  );
  const billing = encounters.filter((e) => e.stage === "billing");
  const atReception = encounters.filter((e) => e.stage === "reception");

  return (
    <HospitalPortalShell
      module="private_emr"
      ctx={ctx}
      title={insuranceOnly ? "NHIS / HMO front desk" : "Reception & billing"}
      referenceLayout="reception"
      description="Manage patient registrations, visits, and billing in one place."
      allowed={["receptionist", "records_officer", "cashier", "nhis_front_desk", "billing_officer", "nhis_billing_officer"]}
    >
      <Tabs value={tab} onValueChange={setTab} className="reception-tabs">
        <TabsList className="mx-auto grid w-full max-w-lg grid-cols-4">
          <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
          <TabsTrigger value="register">Register</TabsTrigger>
          <TabsTrigger value="visits">Open visit ({atReception.length})</TabsTrigger>
          <TabsTrigger value="billing">Billing ({billing.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="dashboard" className="mt-5"><DepartmentDashboard title={insuranceOnly ? "NHIS / HMO front desk dashboard" : "Front desk dashboard"} loading={loading} error={loadError} onRetry={() => void load()} metrics={[
          { label: "Patient register", count: patients.length, detail: "Loaded patient records", icon: Users, onOpen: () => setTab("register") },
          { label: "Waiting at reception", count: atReception.length, detail: "Visits awaiting intake and triage", icon: ClipboardList, onOpen: () => setTab("visits") },
          { label: "Today's open visits", count: encounters.filter((e) => new Date(e.created_at).toDateString() === new Date().toDateString()).length, detail: "Currently open visits registered today", icon: CalendarDays, onOpen: () => setTab("visits") },
          { label: "Pending bills", count: invoices.filter((i) => i.status !== "paid" && i.status !== "cancelled").length, detail: "Invoices awaiting settlement", icon: Receipt, onOpen: () => setTab("billing") },
        ]} tasks={[...atReception, ...billing].slice(0, 6).map((e) => ({ id: e.id, title: `${patientOf(e.hospital_patient_id)?.full_name ?? "Patient"} · ${patientOf(e.hospital_patient_id)?.mrn ?? ""}`, detail: e.stage === "reception" ? "Reception intake pending" : "Billing pending", onOpen: () => { setVisitPatient(e.hospital_patient_id); setTab(e.stage === "billing" ? "billing" : "visits"); } }))} /></TabsContent>

        <TabsContent value="register" className="mt-6 grid gap-6 lg:grid-cols-2">
          <Card className="reception-form-card">
            <CardHeader><CardTitle className="flex items-center gap-2"><UserPlus className="h-5 w-5" /> New patient</CardTitle></CardHeader>
            <CardContent>
              <form className="reception-patient-form space-y-3" onSubmit={registerPatient}>
                <details className="reception-returning-patient">
                  <summary className="cursor-pointer text-xs font-medium text-primary">Returning patient lookup</summary>
                <div className="mt-2 space-y-2">
                  <Label htmlFor="p-lookup" className="flex items-center gap-1.5">
                    <Search className="h-3.5 w-3.5" /> Returning patient? Search name or file number
                  </Label>
                  <Input
                    id="p-lookup"
                    autoComplete="off"
                    placeholder="e.g. Amaka or VIC-000123"
                    value={lookup}
                    onChange={(e) => setLookup(e.target.value)}
                  />
                  {lookup.trim().length >= 2? (
                    <ul className="max-h-48 divide-y overflow-y-auto rounded-lg border bg-card">
                      {matches.length === 0? (
                        <li className="p-3 text-xs text-muted-foreground">No existing record matches — continue below to register a new patient.</li>
                      ) : null}
                      {matches.map((p) => (
                        <li key={p.id}>
                          <button
                            type="button"
                            className="flex w-full items-center justify-between gap-2 p-3 text-left text-sm hover:bg-muted"
                            onClick={() => applyReturningPatient(p)}
                          >
                            <span>
                              <span className="font-medium">{p.full_name}</span>
                              <span className="block text-xs text-muted-foreground">{p.mrn}{p.phone? ` · ${p.phone}` : ""}</span>
                            </span>
                            <Badge variant="secondary">Use record</Badge>
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
                </details>
                <div className="space-y-2">
                  <Label htmlFor="p-name">Full name</Label>
                  <Input id="p-name" required value={form.full_name} onChange={(e) => setForm({...form, full_name: e.target.value })} />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="p-phone">Phone</Label>
                    <Input id="p-phone" required type="tel" value={form.phone} onChange={(e) => setForm({...form, phone: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="p-email">Email</Label>
                    <Input id="p-email" type="email" value={form.email} onChange={(e) => setForm({...form, email: e.target.value })} />
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Gender</Label>
                    <Select value={form.gender} onValueChange={(v) => setForm({...form, gender: v })}>
                      <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="female">Female</SelectItem>
                        <SelectItem value="male">Male</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="p-dob">Date of birth</Label>
                    <Input id="p-dob" type="date" value={form.dob} onChange={(e) => setForm({...form, dob: e.target.value })} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="p-addr">Address</Label>
                  <Input id="p-addr" value={form.address} onChange={(e) => setForm({...form, address: e.target.value })} />
                </div>
                <details className="reception-additional-details rounded-xl border p-3">
                  <summary className="cursor-pointer text-xs font-semibold text-primary">Next of kin & medical history</summary>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="p-nok">Next of kin</Label>
                    <Input id="p-nok" value={form.nok} onChange={(e) => setForm({...form, nok: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="p-nokp">Next of kin phone</Label>
                    <Input id="p-nokp" value={form.nokPhone} onChange={(e) => setForm({...form, nokPhone: e.target.value })} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="p-history">Medical history</Label>
                  <Textarea id="p-history" rows={3} value={form.history} onChange={(e) => setForm({...form, history: e.target.value })} />
                </div>
                </details>
                <div className="space-y-3 rounded-xl border bg-muted p-4">
                  <Label className="text-sm font-bold">Payer Type *</Label>
                  <RadioGroup aria-label="Payer Type" value={form.payer} onValueChange={(payer) => { setForm({ ...form, payer }); setPayMethod(payer === "private" ? "counter" : "hmo"); }} className="flex flex-wrap gap-4">
                    {(insuranceOnly ? ["nhis", "hmo"] : ["private", "nhis", "hmo"]).map((payer) => <div key={payer} className="flex items-center gap-2"><RadioGroupItem id={`payer-${payer}`} value={payer} /><Label htmlFor={`payer-${payer}`}>{payer === "private" ? "Private" : payer.toUpperCase()}</Label></div>)}
                  </RadioGroup>
                  <Badge variant="secondary">{form.payer.toUpperCase()}</Badge>
                  <Label className="block text-sm font-bold">How will patient pay? *</Label>
                  {form.payer === "private" ? <PaymentMethodSelector value={payMethod} onChange={(v) => { if (v !== "hmo") setPayMethod(v); }} /> : <p className="text-sm">Insurance billing</p>}
                  <p className="text-[11px] text-muted-foreground">Selected: <span className="font-semibold uppercase">{payMethod}</span> — will be saved to patient record and used for billing.</p>
                </div>
                {form.payer !== "private"? (
                  <div className="space-y-2 rounded-md border p-3">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="space-y-1"><Label htmlFor="h-prov">HMO provider</Label>
                        <Select value={form.hmo} onValueChange={(hmo) => setForm({ ...form, hmo })}>
                          <SelectTrigger id="h-prov"><SelectValue placeholder="Select HMO provider" /></SelectTrigger>
                          <SelectContent>{hmoNames.map((h) => <SelectItem key={h} value={h}>{h}</SelectItem>)}</SelectContent>
                        </Select>
                        {hmoNames.length === 0 ? <p className="text-xs text-muted-foreground">No providers loaded.</p> : null}
                      </div>
                      <div className="space-y-1"><Label htmlFor="h-id">{form.payer === "nhis" ? "NHIS ID *" : "Policy / Enrollee ID"}</Label>
                        <Input id="h-id" required value={form.enrollee} onChange={(e) => setForm({...form, enrollee: e.target.value })} /></div>
                      {form.payer === "nhis" ? <div className="space-y-1"><Label htmlFor="nhis-authorization">Authorization code *</Label><Input id="nhis-authorization" required value={form.authorization} onChange={(e) => setForm({ ...form, authorization: e.target.value })} /></div> : null}
                      <div className="space-y-1"><Label htmlFor="h-plan">Plan type</Label>
                        <select id="h-plan" className="h-9 w-full rounded-md border bg-background px-2 text-sm" value={form.plan} onChange={(e) => setForm({...form, plan: e.target.value })}>
                          <option value="">Choose…</option><option value="primary">Primary</option><option value="secondary">Secondary</option><option value="tertiary">Tertiary</option>
                        </select></div>
                      <div className="space-y-1"><Label htmlFor="h-emp">Company / Employer</Label>
                        <Input id="h-emp" value={form.employer} onChange={(e) => setForm({...form, employer: e.target.value })} /></div>
                      <div className="space-y-1"><Label htmlFor="h-pri">Principal name</Label>
                        <Input id="h-pri" value={form.principal} onChange={(e) => setForm({...form, principal: e.target.value })} /></div>
                      <div className="space-y-1"><Label htmlFor="h-rel">Relationship to principal</Label>
                        <select id="h-rel" className="h-9 w-full rounded-md border bg-background px-2 text-sm" value={form.relationship} onChange={(e) => setForm({...form, relationship: e.target.value })}>
                          <option value="">Choose…</option>{["Self", "Spouse", "Child", "Parent", "Other dependant"].map((r) => <option key={r} value={r}>{r}</option>)}
                        </select></div>
                    </div>
                  </div>
                ) : null}
                <Button className="w-full rounded-xl" type="submit" disabled={busy || !form.full_name.trim() || !form.phone.trim()}>
                  {busy? <Loader2 className="h-4 w-4 animate-spin" /> : null} Register patient [{form.payer.toUpperCase()}]
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="flex items-center gap-3"><span className="doctor-heading-icon"><ClipboardList className="h-5 w-5" /></span>Patient register</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="relative"><Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" /><Input className="pl-9" placeholder="Search patients by name or phone…" value={query} onChange={(e) => setQuery(e.target.value)} /></div>
              <ul className="max-h-[32rem] divide-y overflow-y-auto">
                {filtered.length === 0? <li className="p-4 text-sm text-muted-foreground">No patients found.</li> : null}
                {filtered.map((p) => (
                  <li key={p.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-4 text-sm">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">{p.full_name.split(/\s+/).slice(0, 2).map((n) => n[0]).join("")}</span>
                    <div className="min-w-0">
                      <p className="font-medium">{p.full_name} <Badge variant="outline">{p.payer_type?.toUpperCase() ?? "PRIVATE"}</Badge></p>
                      <p className="break-words text-xs text-muted-foreground">{p.phone ?? p.mrn} · {ageSex(p)}</p>
                    </div>
                    </div>
                    <Button size="sm" className="rounded-lg bg-accent px-5 text-accent-foreground hover:bg-accent/80" onClick={() => { setVisitPatient(p.id); setProfileId(p.id); }}>Select</Button>
                  </li>
                ))}
              </ul>
              <p className="border-t pt-3 text-xs text-muted-foreground">Showing {filtered.length} of {patients.length} loaded patients</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="visits" className="mt-6 grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader><CardTitle>Open a visit</CardTitle></CardHeader>
            <CardContent>
              <form className="space-y-3" onSubmit={openVisit}>
                <div className="space-y-2">
                  <Label>Patient</Label>
                  <Select value={visitPatient} onValueChange={setVisitPatient}>
                    <SelectTrigger><SelectValue placeholder="Choose a registered patient" /></SelectTrigger>
                    <SelectContent>
                      {patients.map((p) => <SelectItem key={p.id} value={p.id}>{p.mrn} — {p.full_name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Visit type</Label>
                  <Select value={visitType} onValueChange={setVisitType}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="walk_in">Walk-in</SelectItem>
                      <SelectItem value="appointment">Appointment</SelectItem>
                      <SelectItem value="emergency">Emergency</SelectItem>
                      <SelectItem value="follow_up">Follow-up</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="v-complaint">Chief complaint</Label>
                  <Textarea id="v-complaint" value={complaint} onChange={(e) => setComplaint(e.target.value)} rows={3} />
                </div>
                <Button type="submit" disabled={busy ||!visitPatient}>Open visit</Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Waiting at reception</CardTitle></CardHeader>
            <CardContent>
              <ul className="divide-y rounded-lg border">
                {atReception.length === 0? <li className="p-4 text-sm text-muted-foreground">Nobody waiting.</li> : null}
                {atReception.map((e) => {
                  const intake = invoices.find((i) => i.encounter_id === e.id && i.invoice_kind === "intake");
                  const emergency = e.visit_type === "emergency";
                  const hmo = (patientOf(e.hospital_patient_id) as { payer_type?: string } | undefined)?.payer_type === "hmo" || patientOf(e.hospital_patient_id)?.payer_type === "nhis";
                  const cleared = emergency || hmo || intake?.status === "paid";
                  const priorVisits = encounters.filter((x) => x.hospital_patient_id === e.hospital_patient_id).length;
                  return (
                    <li key={e.id} className="space-y-2 p-3 text-sm">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="font-medium">{patientOf(e.hospital_patient_id)?.full_name?? "Patient"}</p>
                          <p className="text-xs text-muted-foreground">
                            {patientOf(e.hospital_patient_id)?.mrn} · {e.chief_complaint?? "No complaint noted"}
                            {emergency? " · Emergency — payment can follow" : ""}
                          </p>
                        </div>
                        <Button size="sm" disabled={!cleared} title={cleared? undefined : "Collect registration/consultation payment first"} onClick={() => sendToTriage(e.id)}>
                          Send to triage
                        </Button>
                      </div>
                      {hmo? <Badge variant="outline">NHIS / HMO — no upfront payment</Badge> : null}
                      {hospitalId &&!emergency &&!hmo? (
                        <IntakeBill
                          hospitalId={hospitalId}
                          encounterId={e.id}
                          patientId={e.hospital_patient_id}
                          userId={user?.id?? null}
                          invoice={intake}
                          isNewPatient={priorVisits <= 1}
                          onChange={() => void load()}
                        />
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="billing" className="mt-6 space-y-4">
          {billing.length === 0? (
            <Card><CardContent className="p-6 text-sm text-muted-foreground">No visits waiting for billing.</CardContent></Card>
          ) : null}
          {billing.map((e) => {
            const invoice = invoices.find((i) => i.encounter_id === e.id && i.invoice_kind!== "intake");
            return (
              <BillingCard
                key={e.id}
                title={`${patientOf(e.hospital_patient_id)?.full_name?? "Patient"} · ${patientOf(e.hospital_patient_id)?.mrn?? ""}`}
                invoice={invoice}
                onCreate={() => createInvoice(e.id)}
                onAddItem={addItem}
                onPay={markPaid}
                defaultEmail={patientOf(e.hospital_patient_id)?.email?? ""}
                onPayOnline={payOnline}
                onConfirmOnline={confirmOnline}
              />
            );
          })}
        </TabsContent>
      </Tabs>

      <PatientProfileDialog
        patient={patients.find((p) => p.id === profileId)?? null}
        openVisits={encounters.filter((e) => e.hospital_patient_id === profileId)}
        busy={busy}
        onClose={() => setProfileId(null)}
        onStartVisit={startVisit}
      />
    </HospitalPortalShell>
  );
}

function PatientProfileDialog({
  patient, openVisits, busy, onClose, onStartVisit,
}: {
  patient: Patient | null;
  openVisits: Encounter[];
  busy: boolean;
  onClose: () => void;
  onStartVisit: (patientId: string, complaint: string, type: string) => Promise<boolean>;
}) {
  const ctx = useHospital();
  const [complaint, setComplaint] = useState("");
  const [type, setType] = useState("walk_in");
  return (
    <Dialog open={!!patient} onOpenChange={(o) => { if (!o) { onClose(); setComplaint(""); } }}>
      <DialogContent className="max-h-[85vh] max-w-3xl overflow-y-auto">
        {patient? (
          <>
            <DialogHeader>
              <DialogTitle>{patient.full_name}</DialogTitle>
              <DialogDescription>
                {patient.mrn} · {ageSex(patient)}{patient.phone? ` · ${patient.phone}` : ""}{patient.email? ` · ${patient.email}` : ""}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-3 rounded-lg border p-3">
              <p className="text-sm font-medium">Start a new visit</p>
              {openVisits.length? (
                <p className="text-xs text-muted-foreground">
                  Already in the hospital today at {STAGE_LABEL[openVisits[0].stage]}. Opening another visit will queue a second record.
                </p>
              ) : null}
              <div className="flex flex-wrap items-end gap-2">
                <div className="w-40 space-y-1">
                  <Label className="text-xs">Visit type</Label>
                  <Select value={type} onValueChange={setType}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="walk_in">Walk-in</SelectItem>
                      <SelectItem value="appointment">Appointment</SelectItem>
                      <SelectItem value="emergency">Emergency</SelectItem>
                      <SelectItem value="follow_up">Follow-up</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="min-w-[12rem] flex-1 space-y-1">
                  <Label className="text-xs">Chief complaint</Label>
                  <Input value={complaint} onChange={(e) => setComplaint(e.target.value)} placeholder="Fever for three days" />
                </div>
                <Button
                  size="sm"
                  disabled={busy}
                  onClick={async () => { if (await onStartVisit(patient.id, complaint, type)) { setComplaint(""); onClose(); } }}
                >
                  {busy? <Loader2 className="h-4 w-4 animate-spin" /> : null} Start new visit
                </Button>
              </div>
            </div>
            <PatientChart patient={patient} />
            {ctx.hospital && <HospitalPatientWallet hospitalId={ctx.hospital.id} patientId={patient.id} patientEmail={patient.email} />}
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

function BillingCard({
  title, invoice, onCreate, onAddItem, onPay, defaultEmail, onPayOnline, onConfirmOnline,
}: {
  title: string;
  invoice: Invoice | undefined;
  onCreate: () => void;
  onAddItem: (invoiceId: string, description: string, amount: string, qty: string) => void;
  onPay: (invoice: Invoice, method: string) => void;
  defaultEmail: string;
  onPayOnline: (invoice: Invoice, email: string) => void;
  onConfirmOnline: (invoice: Invoice) => void;
}) {
  const [desc, setDesc] = useState("");
  const [amount, setAmount] = useState("");
  const [qty, setQty] = useState("1");
  const [method, setMethod] = useState("cash");
  const [payerEmail, setPayerEmail] = useState(defaultEmail);
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex flex-wrap items-center gap-2 text-base">
          <Receipt className="h-4 w-4" /> {title}
          {invoice? <Badge variant={invoice.status === "paid"? "secondary" : "outline"}>{invoice.status}</Badge> : null}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {!invoice? (
          <Button size="sm" onClick={onCreate}>Open invoice</Button>
        ) : (
          <>
            <p className="text-sm">Total due: <span className="font-semibold">{naira(invoice.total_kobo)}</span></p>
            {invoice.status!== "paid"? (
              <>
                <div className="flex flex-wrap items-end gap-2">
                  <div className="min-w-[10rem] flex-1 space-y-1">
                    <Label className="text-xs">Charge description</Label>
                    <Input value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Consultation fee" />
                  </div>
                  <div className="w-24 space-y-1">
                    <Label className="text-xs">Amount ₦</Label>
                    <Input value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="decimal" />
                  </div>
                  <div className="w-16 space-y-1">
                    <Label className="text-xs">Qty</Label>
                    <Input value={qty} onChange={(e) => setQty(e.target.value)} inputMode="numeric" />
                  </div>
                  <Button size="sm" variant="outline" onClick={() => { onAddItem(invoice.id, desc, amount, qty); setDesc(""); setAmount(""); setQty("1"); }}>
                    Add charge
                  </Button>
                </div>
                <div className="flex flex-wrap items-end gap-2">
                  <div className="w-40 space-y-1">
                    <Label className="text-xs">Payment method</Label>
                    <Select value={method} onValueChange={setMethod}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="cash">Cash</SelectItem>
                        <SelectItem value="pos">POS / card</SelectItem>
                        <SelectItem value="transfer">Bank transfer</SelectItem>
                        
                      </SelectContent>
                    </Select>
                  </div>
                  <Button size="sm" disabled={invoice.total_kobo <= 0} onClick={() => onPay(invoice, method)}>
                    Record received payment
                  </Button>
                </div>
                <div className="flex flex-wrap items-end gap-2 rounded-lg border border-dashed p-3">
                  <div className="min-w-[12rem] flex-1 space-y-1">
                    <Label className="text-xs">Card / transfer — patient email for the receipt</Label>
                    <Input value={payerEmail} onChange={(e) => setPayerEmail(e.target.value)} type="email" placeholder="patient@email.com" />
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={invoice.total_kobo <= 0 ||!payerEmail.trim()}
                    onClick={() => onPayOnline(invoice, payerEmail.trim())}
                  >
                    <CreditCard className="h-3.5 w-3.5" /> Pay into hospital account
                  </Button>
                  {invoice.paystack_reference? (
                    <Button size="sm" variant="ghost" onClick={() => onConfirmOnline(invoice)}>Confirm payment</Button>
                  ) : null}
                </div>
              </>
            ) : null}
          </>
        )}
      </CardContent>
    </Card>
  );
}
