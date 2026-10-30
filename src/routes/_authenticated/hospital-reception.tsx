import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useHospital, type Stage } from "@/hooks/use-hospital";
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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { validateHospitalRegistration } from "@/lib/nhis-billing";
import { PaymentMethodSelector } from "@/components/registration/PaymentMethodSelector";
import { toast } from "sonner";
import { Loader2, UserPlus, Receipt, Search, Users, CalendarDays, ClipboardList } from "lucide-react";
import { createPatientLogin } from "@/lib/patient-account.functions";
import { mergeHmoDirectory } from "@/lib/hospital-display";
import { canSeeHospitalPayer, isInsuranceDesk } from "@/lib/hospital-payer-access";
import { DepartmentDashboard } from "@/components/hospital/department-dashboard";

export const Route = createFileRoute("/_authenticated/hospital-reception")({
  component: Reception,
});

type Patient = { id: string; full_name: string; email: string | null; phone: string | null; gender: string | null; date_of_birth: string | null; blood_group?: string | null; allergies?: string | null; next_of_kin_name?: string | null; next_of_kin_phone?: string | null; notes?: string | null; payer_type?: string; hospital_file_number: string; mrn?: string };
type Encounter = { id: string; hospital_patient_id: string; stage: Stage; status: string; chief_complaint: string | null; visit_type: string; created_at: string; payer_type?: string };
type Invoice = { id: string; encounter_id: string; status: string; total_kobo: number; amount_paid_kobo: number; paystack_reference?: string | null; invoice_kind?: string };

const naira = (kobo: number) => `₦${(kobo / 100).toLocaleString("en-NG", { minimumFractionDigits: 2 })}`;
function calcAge(dob: string) { if (!dob) return null; const b = new Date(dob); const n = new Date(); let a = n.getFullYear() - b.getFullYear(); const m = n.getMonth() - b.getMonth(); if (m < 0 || (m === 0 && n.getDate() < b.getDate())) a--; return a; }
function ageSex(p: Patient) { const a = p.date_of_birth ? calcAge(p.date_of_birth) : null; return `${a !== null ? `${a}y` : ""}${a !== null && p.gender ? " · " : ""}${p.gender ?? ""}`; }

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
  const [query, setQuery] = useState(""); const [busy, setBusy] = useState(false); const [tab, setTab] = useState("dashboard"); const [loading, setLoading] = useState(true); const [loadError, setLoadError] = useState<string | null>(null);
  const [form, setForm] = useState({ full_name: "", phone: "", email: "", gender: "", dob: "", address: "", nok: "", nokPhone: "", history: "", payer: isNhisDesk ? "nhis" : "private", hmo: "", enrollee: "", plan: "", employer: "", principal: "", relationship: "", authorization: "", dependantDob: "", principalPatientId: "" });
  const age = useMemo(() => calcAge(form.dob), [form.dob]); const dependantAge = useMemo(() => calcAge(form.dependantDob), [form.dependantDob]); const isMinor = age !== null && age < 18;
  const [payMethod, setPayMethod] = useState(isNhisDesk ? "hmo" : "counter"); const [lookup, setLookup] = useState(""); const [visitPatient, setVisitPatient] = useState<string>(""); const [complaint, setComplaint] = useState(""); const [visitType, setVisitType] = useState("walk_in");

  const load = useCallback(async () => {
    if (!hospitalId) return;
    let patientQuery = supabase.from("hospital_patients").select("id, hospital_file_number, mrn, full_name, email, phone, gender, date_of_birth, blood_group, allergies, next_of_kin_name, next_of_kin_phone, notes, payer_type, hmo_provider").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(200);
    let encounterQuery = supabase.from("hospital_encounters").select("id, hospital_patient_id, stage, status, chief_complaint, visit_type, created_at, payer_type").eq("hospital_id", hospitalId).eq("status", "open").order("created_at", { ascending: false });
    let invoiceQuery = supabase.from("hospital_invoices").select("id, encounter_id, status, total_kobo, amount_paid_kobo, paystack_reference, invoice_kind").eq("hospital_id", hospitalId).order("created_at", { ascending: false });
    if (insuranceOnly) { patientQuery = patientQuery.in("payer_type", ["nhis", "hmo"]); encounterQuery = encounterQuery.in("payer_type", ["nhis", "hmo"]); invoiceQuery = invoiceQuery.in("payer_type", ["nhis", "hmo"]); }
    const [p, e, i] = await Promise.all([patientQuery, encounterQuery, invoiceQuery]);
    setLoading(false);
    if (p.error || e.error || i.error) { setLoadError("Could not load reception records."); return; }
    setLoadError(null); setPatients((p.data ?? []).filter((p) => canSeeHospitalPayer(ctx.jobRole, p.payer_type)) as Patient[]); setEncounters((e.data ?? []).filter((e) => canSeeHospitalPayer(ctx.jobRole, e.payer_type)) as Encounter[]); setInvoices((i.data ?? []) as Invoice[]);
  }, [hospitalId, insuranceOnly, ctx.jobRole]);
  useEffect(() => { void load(); }, [load]);
  const patientOf = (id: string) => patients.find((p) => p.id === id);
  function applyReturningPatient(p: Patient) { setForm({ payer: p.payer_type || (isNhisDesk ? "nhis" : "private"), hmo: "", enrollee: "", plan: "", employer: "", principal: "", relationship: "", authorization: "", dependantDob: "", principalPatientId: "", full_name: p.full_name ?? "", phone: p.phone ?? "", email: p.email ?? "", gender: p.gender ?? "", dob: p.date_of_birth ?? "", address: "", nok: p.next_of_kin_name ?? "", nokPhone: p.next_of_kin_phone ?? "", history: "" }); setVisitPatient(p.id); setLookup(""); toast.success(`Loaded ${p.full_name} (${p.hospital_file_number})`); }
  const [hmoNames, setHmoNames] = useState<string[]>([]);
  useEffect(() => { if (!hospitalId) return; void Promise.all([supabase.from("hmos").select("name, is_active").eq("is_active", true).order("name"), supabase.from("hospital_hmos").select("name, is_active").eq("hospital_id", hospitalId).eq("is_active", true).order("name")]).then(([g, l]) => { setHmoNames(mergeHmoDirectory(g.data ?? [], l.data ?? [])); }); }, [hospitalId]);

  async function registerPatient(ev: React.FormEvent) {
    ev.preventDefault(); if (!hospitalId) return;
    if (isMinor && !form.principalPatientId && form.payer !== "private") { toast.error("Minor (<18) must be linked to a Principal."); return; }
    const validation = validateHospitalRegistration({ payer: form.payer, phone: form.phone, nhisId: form.enrollee, authorization: form.authorization, nhisDesk: isNhisDesk }); if (validation) { toast.error(validation); return; }
    setBusy(true);
    const { data, error } = await supabase.from("hospital_patients").insert({ hospital_id: hospitalId, mrn: "", full_name: form.full_name.trim(), phone: form.phone.trim() || null, email: form.email.trim() || null, gender: form.gender || null, date_of_birth: form.dob || form.dependantDob || null, address: form.address.trim() || null, next_of_kin_name: form.nok.trim() || null, next_of_kin_phone: form.nokPhone.trim() || null, notes: form.history.trim() || null, payer_type: form.payer, payment_method: form.payer === "private" ? (payMethod === "wallet" ? "wallet" : "counter") : "hmo", nhis_id: form.payer === "nhis" ? form.enrollee.trim() : null, authorization_code: form.payer === "nhis" ? form.authorization.trim() : null, hmo_name: form.payer !== "private" ? form.hmo.trim() || null : null, hmo_provider: form.payer !== "private" ? form.hmo.trim() || null : null, hmo_enrollee_id: form.payer !== "private" ? form.enrollee.trim() || null : null, hmo_plan_type: form.payer !== "private" ? form.plan || null : null, hmo_employer: form.payer !== "private" ? form.employer.trim() || null : null, hmo_principal_name: form.payer !== "private" ? form.principal.trim() || null : null, hmo_principal_relationship: form.payer !== "private" ? form.relationship || null : null, created_by: user?.id ?? null }).select("id, hospital_file_number, mrn").maybeSingle();
    setBusy(false); if (error) { toast.error(error.message); return; }
    if (data?.id && form.principalPatientId) { await supabase.from("hospital_hmo_dependants").insert({ hospital_id: hospitalId, principal_patient_id: form.principalPatientId, full_name: form.full_name.trim(), date_of_birth: form.dependantDob || form.dob || null, gender: form.gender || null, relationship: form.relationship || "Child", enrollee_id: form.enrollee.trim() || null, hmo_name: form.hmo.trim() || null }); }
    toast.success(`Registered ${data?.hospital_file_number}`); if (data?.id) { void createLogin({ data: { hospitalPatientId: data.id } }).catch(() => {}); }
    setForm({ full_name: "", phone: "", email: "", gender: "", dob: "", address: "", nok: "", nokPhone: "", history: "", payer: isNhisDesk ? "nhis" : "private", hmo: "", enrollee: "", plan: "", employer: "", principal: "", relationship: "", authorization: "", dependantDob: "", principalPatientId: "" }); await load();
  }
  async function startVisit(patientId: string, chiefComplaint: string, type: string) { if (!hospitalId || !patientId) return false; setBusy(true); const { error } = await supabase.from("hospital_encounters").insert({ hospital_id: hospitalId, hospital_patient_id: patientId, chief_complaint: chiefComplaint.trim() || null, visit_type: type, opened_by: user?.id ?? null }); setBusy(false); if (error) { toast.error(error.message); return false; } toast.success("Visit opened"); await load(); return true; }
  async function openVisit(ev: React.FormEvent) { ev.preventDefault(); if (await startVisit(visitPatient, complaint, visitType)) setComplaint(""); }
  async function sendToTriage(id: string) { const { error } = await supabase.from("hospital_encounters").update({ stage: "triage" }).eq("id", id).eq("hospital_id", hospitalId ?? ""); if (error) { toast.error(error.message); return; } toast.success("Sent to triage"); await load(); }
  async function createInvoice(encounterId: string) { if (!hospitalId) return; const { error } = await supabase.from("hospital_invoices").insert({ hospital_id: hospitalId, encounter_id: encounterId, issued_by: user?.id ?? null }); if (error) { toast.error(error.message); return; } toast.success("Invoice opened"); await load(); }
  async function addItem(invoiceId: string, description: string, amountNaira: string, quantity: string) { if (!hospitalId) return; const unit = Math.round(Number(amountNaira) * 100); const qty = Math.max(1, Number(quantity) || 1); if (!description.trim() || !Number.isFinite(unit) || unit <= 0) { toast.error("Enter description and amount"); return; } await supabase.from("hospital_invoice_items").insert({ hospital_id: hospitalId, invoice_id: invoiceId, description: description.trim(), quantity: qty, unit_price_kobo: unit }); const inv = invoices.find((i) => i.id === invoiceId); await supabase.from("hospital_invoices").update({ total_kobo: (inv?.total_kobo ?? 0) + unit * qty }).eq("id", invoiceId).eq("hospital_id", hospitalId); toast.success("Charge added"); await load(); }
  async function markPaid(invoice: Invoice, method: string) { if (!hospitalId) return; const { error } = await supabase.rpc("hms_record_invoice_collection", { _hospital_id: hospitalId, _invoice_id: invoice.id, _amount_kobo: invoice.total_kobo - invoice.amount_paid_kobo, _method: method }); if (error) { toast.error(error.message); return; } toast.success("Collection recorded"); await load(); }
  const startOnlinePayment = useServerFn(startHospitalInvoicePayment); const confirmOnlinePayment = useServerFn(confirmHospitalInvoicePayment);
  async function payOnline(invoice: Invoice, email: string) { try { const res = await startOnlinePayment({ data: { invoiceId: invoice.id, email, callbackUrl: `${window.location.origin}/hospital-reception` } }); window.open(res.authorizationUrl, "_blank", "noopener"); await load(); } catch (err) { toast.error(err instanceof Error ? err.message : "Could not start payment"); } }
  async function confirmOnline(invoice: Invoice) { if (!invoice.paystack_reference) return; try { const res = await confirmOnlinePayment({ data: { reference: invoice.paystack_reference } }); toast[res.paid ? "success" : "error"](res.paid ? "Payment received" : "No payment yet"); await load(); } catch (err) { toast.error(err instanceof Error ? err.message : "Could not confirm"); } }

  const lq = lookup.trim().toLowerCase();
  const matches = lq.length >= 2 ? patients.filter((p) => `${p.full_name} ${p.hospital_file_number} ${p.phone ?? ""}`.toLowerCase().includes(lq)).slice(0, 8) : [];
  const filtered = patients.filter((p) => !query.trim() || `${p.full_name} ${p.hospital_file_number} ${p.phone ?? ""}`.toLowerCase().includes(query.toLowerCase()));
  const billing = encounters.filter((e) => e.stage === "billing"); const atReception = encounters.filter((e) => e.stage === "reception");

  return (
    <HospitalPortalShell module="private_emr" ctx={ctx} title={insuranceOnly ? "NHIS / HMO front desk" : "Reception & billing"} referenceLayout="reception" description="Manage patient registrations, visits, and billing." allowed={["receptionist", "records_officer", "cashier", "nhis_front_desk", "billing_officer", "nhis_billing_officer"]}>
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="mx-auto grid w-full max-w-lg grid-cols-4"><TabsTrigger value="dashboard">Dashboard</TabsTrigger><TabsTrigger value="register">Register</TabsTrigger><TabsTrigger value="visits">Visits ({atReception.length})</TabsTrigger><TabsTrigger value="billing">Billing ({billing.length})</TabsTrigger></TabsList>
        <TabsContent value="dashboard" className="mt-5"><DepartmentDashboard title={insuranceOnly ? "NHIS / HMO front desk dashboard" : "Front desk dashboard"} loading={loading} error={loadError} onRetry={() => void load()} metrics={[{ label: "Patient register", count: patients.length, detail: "Loaded patient records", icon: Users, onOpen: () => setTab("register") }, { label: "Waiting at reception", count: atReception.length, detail: "Visits awaiting intake", icon: ClipboardList, onOpen: () => setTab("visits") }, { label: "Today's open visits", count: encounters.filter((e) => new Date(e.created_at).toDateString() === new Date().toDateString()).length, detail: "Today", icon: CalendarDays, onOpen: () => setTab("visits") }, { label: "Pending bills", count: invoices.filter((i) => i.status !== "paid" && i.status !== "cancelled").length, detail: "Awaiting settlement", icon: Receipt, onOpen: () => setTab("billing") },]} tasks={[...atReception, ...billing].slice(0, 6).map((e) => ({ id: e.id, title: `${patientOf(e.hospital_patient_id)?.full_name ?? "Patient"} · ${patientOf(e.hospital_patient_id)?.hospital_file_number ?? ""}`, detail: e.stage === "reception" ? "Reception intake pending" : "Billing pending", onOpen: () => { setVisitPatient(e.hospital_patient_id); setTab(e.stage === "billing" ? "billing" : "visits"); } }))} /></TabsContent>

        <TabsContent value="register" className="mt-6 grid gap-6 lg:grid-cols-2">
          <Card><CardHeader><CardTitle className="flex items-center gap-2"><UserPlus className="h-5 w-5" /> New Patient Registration</CardTitle></CardHeader>
            <CardContent><form className="space-y-4" onSubmit={registerPatient}>
              <div className="space-y-2"><Label className="flex items-center gap-1.5 text-xs font-medium"><Search className="h-3.5 w-3.5" /> Returning patient? Search name or file number</Label><Input autoComplete="off" placeholder="e.g. Daniel or VH00001" value={lookup} onChange={(e) => setLookup(e.target.value)} />{lookup.trim().length >= 2 && (<ul className="max-h-48 divide-y overflow-y-auto rounded-lg border bg-card">{matches.map((p) => (<li key={p.id}><button type="button" className="flex w-full justify-between p-3 text-left hover:bg-muted" onClick={() => applyReturningPatient(p)}><span><span className="font-medium">{p.full_name}</span><span className="block text-xs text-muted-foreground">{p.hospital_file_number}{p.phone ? ` · ${p.phone}` : ""}</span></span><Badge variant="secondary">Use</Badge></button></li>))}</ul>)}</div>
              <div className="grid gap-3 sm:grid-cols-2"><div className="space-y-1"><Label>Full name *</Label><Input required value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} /></div><div className="space-y-1"><Label>Phone *</Label><Input required type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div></div>
              <div className="grid gap-3 sm:grid-cols-2"><div className="space-y-1"><Label>Gender</Label><Select value={form.gender} onValueChange={(v) => setForm({ ...form, gender: v })}><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger><SelectContent><SelectItem value="female">Female</SelectItem><SelectItem value="male">Male</SelectItem><SelectItem value="other">Other</SelectItem></SelectContent></Select></div><div className="space-y-1"><Label>Date of birth {isMinor && <Badge variant="destructive">{age}y Minor</Badge>}</Label><Input type="date" value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} /></div></div>
              <div className="space-y-3 rounded-xl border bg-muted/20 p-4"><Label className="text-sm font-bold">Payer Type *</Label><RadioGroup value={form.payer} onValueChange={(payer) => { setForm({ ...form, payer }); setPayMethod(payer === "private" ? "counter" : "hmo"); }} className="flex flex-wrap gap-4">{(insuranceOnly ? ["nhis", "hmo"] : ["private", "nhis", "hmo"]).map((payer) => <div key={payer} className="flex items-center gap-2"><RadioGroupItem id={`payer-${payer}`} value={payer} /><Label htmlFor={`payer-${payer}`}>{payer === "private" ? "Private" : payer.toUpperCase()}</Label></div>)}</RadioGroup>{form.payer === "private" && <><Label className="block text-sm font-bold">How will patient pay? *</Label><PaymentMethodSelector value={payMethod} onChange={(v) => { if (v !== "hmo") setPayMethod(v); }} /></>}</div>

              {form.payer !== "private" && (
                <div className="space-y-3 rounded-xl border p-4">
                  <h4 className="text-sm font-bold">HMO provider</h4>
                  <div className="space-y-3">
                    <div className="space-y-1"><Label>Select HMO provider</Label><Select value={form.hmo} onValueChange={(hmo) => setForm({ ...form, hmo })}><SelectTrigger><SelectValue placeholder="Select HMO provider" /></SelectTrigger><SelectContent>{hmoNames.map((h) => <SelectItem key={h} value={h}>{h}</SelectItem>)}</SelectContent></Select></div>
                    <div className="grid gap-3 sm:grid-cols-2"><div className="space-y-1"><Label>NHIS ID *</Label><Input required={form.payer === "nhis"} value={form.enrollee} onChange={(e) => setForm({ ...form, enrollee: e.target.value })} placeholder="e.g. 1234567890" /></div><div className="space-y-1"><Label>Authorization code *</Label><Input required={form.payer === "nhis"} value={form.authorization} onChange={(e) => setForm({ ...form, authorization: e.target.value })} placeholder="Auth code" /></div></div>
                    <div className="grid gap-3 sm:grid-cols-2"><div className="space-y-1"><Label>Plan type</Label><Select value={form.plan} onValueChange={(v) => setForm({ ...form, plan: v })}><SelectTrigger><SelectValue placeholder="Choose…" /></SelectTrigger><SelectContent><SelectItem value="primary">Primary</SelectItem><SelectItem value="secondary">Secondary</SelectItem><SelectItem value="tertiary">Tertiary</SelectItem></SelectContent></Select></div><div className="space-y-1"><Label>Company / Employer</Label><Input value={form.employer} onChange={(e) => setForm({ ...form, employer: e.target.value })} placeholder="Employer name" /></div></div>
                    <div className="space-y-1"><Label>Principal name</Label><Input value={form.principal} onChange={(e) => setForm({ ...form, principal: e.target.value })} placeholder="Principal full name" /></div>
                    <div className="grid gap-3 sm:grid-cols-2"><div className="space-y-1"><Label>Relationship to principal</Label><Select value={form.relationship} onValueChange={(v) => setForm({ ...form, relationship: v })}><SelectTrigger><SelectValue placeholder="Choose…" /></SelectTrigger><SelectContent><SelectItem value="Self">Self (Principal)</SelectItem><SelectItem value="Spouse">Spouse</SelectItem><SelectItem value="Child">Child</SelectItem><SelectItem value="Parent">Parent</SelectItem><SelectItem value="Other dependant">Other dependant</SelectItem></SelectContent></Select></div><div className="space-y-1"><Label>Date of birth for dependant {dependantAge !== null && <Badge variant="outline">{dependantAge}y</Badge>}</Label><Input type="date" value={form.dependantDob} onChange={(e) => setForm({ ...form, dependantDob: e.target.value })} />{dependantAge !== null && dependantAge < 18 && <p className="text-[11px] text-amber-600">Minor - saved under principal</p>}</div></div>
                    <div className="space-y-1"><Label>Link to Principal Patient (for dependants)</Label><Select value={form.principalPatientId} onValueChange={(v) => setForm({ ...form, principalPatientId: v })}><SelectTrigger><SelectValue placeholder="Select principal VH file" /></SelectTrigger><SelectContent>{patients.filter(p => { const a = calcAge(p.date_of_birth || ""); return a === null || a >= 18; }).map((p) => <SelectItem key={p.id} value={p.id}>{p.hospital_file_number} — {p.full_name}</SelectItem>)}</SelectContent></Select><p className="text-[11px] text-muted-foreground">If dependant is under 18, select principal. Dependant will be saved under principal.</p></div>
                  </div>
                </div>
              )}
              <Button className="w-full rounded-xl" type="submit" disabled={busy || !form.full_name.trim()}>{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Register [{form.payer.toUpperCase()}] {isMinor ? `Minor ${age}y` : ""}</Button>
            </form></CardContent></Card>
          <Card><CardHeader><CardTitle className="flex items-center gap-3"><ClipboardList className="h-5 w-5" /> Patient Register</CardTitle></CardHeader><CardContent className="space-y-3"><div className="relative"><Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" /><Input className="pl-9" placeholder="Search VH00001, name, phone..." value={query} onChange={(e) => setQuery(e.target.value)} /></div><ul className="max-h-[32rem] divide-y overflow-y-auto">{filtered.map((p) => (<li key={p.id} className="flex items-center justify-between gap-3 py-4 text-sm"><div className="min-w-0"><p className="font-medium truncate">{p.full_name} <Badge variant="outline">{p.hospital_file_number}</Badge></p><p className="text-xs text-muted-foreground">{p.phone ?? ""} · {ageSex(p)}</p></div><Button size="sm" className="rounded-lg" onClick={() => { setVisitPatient(p.id); }}>Select</Button></li>))}</ul></CardContent></Card>
        </TabsContent>

        <TabsContent value="visits" className="mt-6 grid gap-6 lg:grid-cols-2"><Card><CardHeader><CardTitle>Open a visit</CardTitle></CardHeader><CardContent><form className="space-y-3" onSubmit={openVisit}><div className="space-y-2"><Label>Patient</Label><Select value={visitPatient} onValueChange={setVisitPatient}><SelectTrigger><SelectValue placeholder="Choose patient" /></SelectTrigger><SelectContent>{patients.map((p) => <SelectItem key={p.id} value={p.id}>{p.hospital_file_number} — {p.full_name}</SelectItem>)}</SelectContent></Select></div><div className="space-y-2"><Label>Chief complaint</Label><Textarea value={complaint} onChange={(e) => setComplaint(e.target.value)} rows={3} /></div><Button type="submit" disabled={busy || !visitPatient}>Open visit</Button></form></CardContent></Card><Card><CardHeader><CardTitle>Waiting at reception</CardTitle></CardHeader><CardContent><ul className="divide-y rounded-lg border">{atReception.map((e) => { const p = patientOf(e.hospital_patient_id); return <li key={e.id} className="p-3 text-sm"><p className="font-medium">{p?.full_name} <span className="text-primary">{p?.hospital_file_number}</span></p><p className="text-xs text-muted-foreground">{e.chief_complaint ?? "No complaint"} · {p?.phone}</p><Button size="sm" className="mt-2" onClick={() => sendToTriage(e.id)}>Send to triage</Button></li>; })}</ul></CardContent></Card></TabsContent>
        <TabsContent value="billing" className="mt-6 space-y-4">{billing.map((e) => { const invoice = invoices.find((i) => i.encounter_id === e.id && i.invoice_kind !== "intake"); return <Card key={e.id}><CardHeader><CardTitle className="flex gap-2 text-base"><Receipt className="h-4 w-4" /> {patientOf(e.hospital_patient_id)?.full_name} · {patientOf(e.hospital_patient_id)?.hospital_file_number} {invoice ? <Badge>{invoice.status}</Badge> : null}</CardTitle></CardHeader><CardContent className="space-y-3">{!invoice ? <Button size="sm" onClick={() => createInvoice(e.id)}>Open invoice</Button> : <><p className="text-sm">Total: <span className="font-semibold">{naira(invoice.total_kobo)}</span></p><Button size="sm" onClick={() => markPaid(invoice, "cash")}>Mark Paid</Button></>}</CardContent></Card>; })}</TabsContent>
      </Tabs>
    </HospitalPortalShell>
  );
}
