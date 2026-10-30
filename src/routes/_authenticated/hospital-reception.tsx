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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { validateHospitalRegistration } from "@/lib/nhis-billing";
import { PaymentMethodSelector } from "@/components/registration/PaymentMethodSelector";
import { toast } from "sonner";
import { Loader2, UserPlus, Receipt, Search, Users, CalendarDays, ClipboardList, Plus, Trash2 } from "lucide-react";
import { createPatientLogin } from "@/lib/patient-account.functions";
import { mergeHmoDirectory } from "@/lib/hospital-display";
import { canSeeHospitalPayer, isInsuranceDesk } from "@/lib/hospital-payer-access";
import { DepartmentDashboard } from "@/components/hospital/department-dashboard";
import { Checkbox } from "@/components/ui/checkbox";

export const Route = createFileRoute("/_authenticated/hospital-reception")({
  component: Reception,
});

type Patient = { id: string; full_name: string; email: string | null; phone: string | null; gender: string | null; date_of_birth: string | null; payer_type?: string; hospital_file_number: string; mrn?: string; hmo_provider?: string | null };
type Encounter = { id: string; hospital_patient_id: string; stage: Stage; status: string; chief_complaint: string | null; visit_type: string; created_at: string; payer_type?: string };
type Invoice = { id: string; encounter_id: string; status: string; total_kobo: number; amount_paid_kobo: number; paystack_reference?: string | null; invoice_kind?: string };
type Dependant = { full_name: string; dob: string; gender: string; relationship: string; enrollee_id: string };
type ServicePrice = { id: string; name: string; price_kobo: number; category: string | null };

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
  const [servicePrices, setServicePrices] = useState<ServicePrice[]>([]);
  const [selectedFees, setSelectedFees] = useState<Record<string, boolean>>({});
  const [query, setQuery] = useState(""); const [busy, setBusy] = useState(false); const [tab, setTab] = useState("dashboard"); const [loading, setLoading] = useState(true); const [loadError, setLoadError] = useState<string | null>(null);

  const [form, setForm] = useState({ full_name: "", phone: "", email: "", gender: "", dob: "", address: "", nok: "", nokPhone: "", history: "", payer: isNhisDesk ? "nhis" : "private", hmo: "", enrollee: "", plan: "", employer: "", principal: "", authorization: "" });
  const [payMethod, setPayMethod] = useState(isNhisDesk ? "hmo" : "counter"); const [lookup, setLookup] = useState(""); const [visitPatient, setVisitPatient] = useState<string>(""); const [complaint, setComplaint] = useState(""); const [visitType, setVisitType] = useState("walk_in");
  const [dependants, setDependants] = useState<Dependant[]>([]);
  const [depForm, setDepForm] = useState<Dependant>({ full_name: "", dob: "", gender: "", relationship: "Child", enrollee_id: "" });
  const [principalPatientId, setPrincipalPatientId] = useState<string>("");
  const [isPrincipalMode, setIsPrincipalMode] = useState(false);

  const age = useMemo(() => calcAge(form.dob), [form.dob]);
  const isNhisMinor = form.payer === "nhis" && age !== null && age < 18;

  const load = useCallback(async () => {
    if (!hospitalId) return;
    setLoading(true);
    const patientQuery = supabase.from("hospital_patients").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(200);
    const encounterQuery = supabase.from("hospital_encounters").select("*").eq("hospital_id", hospitalId).eq("status", "open").order("created_at", { ascending: false });
    const invoiceQuery = supabase.from("hospital_invoices").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false });
    const priceQuery1 = supabase.from("hospital_service_prices").select("*").eq("hospital_id", hospitalId);
    const priceQuery2 = supabase.from("hospital_services").select("*").eq("hospital_id", hospitalId);

    const [p, e, i, sp1, sp2] = await Promise.all([patientQuery, encounterQuery, invoiceQuery, priceQuery1, priceQuery2]);

    setLoading(false);
    if (p.error) { setLoadError(`Patients: ${p.error.message}`); return; }
    if (e.error) { setLoadError(`Encounters: ${e.error.message}`); return; }
    if (i.error) { setLoadError(`Invoices: ${i.error.message}`); return; }

    setLoadError(null);
    let filteredPatients = (p.data ?? []) as Patient[];
    let filteredEncounters = (e.data ?? []) as Encounter[];

    if (insuranceOnly) {
      filteredPatients = filteredPatients.filter(p => ["nhis","hmo"].includes((p.payer_type || "").toLowerCase()));
      filteredEncounters = filteredEncounters.filter(e => ["nhis","hmo"].includes(((e as any).payer_type || "").toLowerCase()));
    } else {
      filteredPatients = filteredPatients.filter((p) => canSeeHospitalPayer(ctx.jobRole, p.payer_type));
      filteredEncounters = filteredEncounters.filter((e) => canSeeHospitalPayer(ctx.jobRole, (e as any).payer_type));
    }

    setPatients(filteredPatients);
    setEncounters(filteredEncounters);
    setInvoices((i.data ?? []) as Invoice[]);

    // Load admin-set fees
    let allPrices: ServicePrice[] = [];
    if (!sp1.error && sp1.data) allPrices = [...allPrices, ...sp1.data.map((r: any) => ({ id: r.id, name: r.service_name || r.name || r.title, price_kobo: r.price_kobo || r.amount_kobo || (r.price ? r.price*100 : 0) || 0, category: r.category || r.service_category || "" }))];
    if (!sp2.error && sp2.data) allPrices = [...allPrices, ...sp2.data.map((r: any) => ({ id: r.id, name: r.name, price_kobo: r.price_kobo || r.default_price_kobo || 0, category: r.category || "" }))];
    
    // Prefer registration/consultation but fallback to all if admin named differently
    const filteredPrices = allPrices.filter(pr => {
      const n = (pr.name + " " + (pr.category || "")).toLowerCase();
      return n.includes("regist") || n.includes("consult") || n.includes("card") || n.includes("gopd") || n.includes("general");
    });
    const finalPrices = filteredPrices.length > 0 ? filteredPrices : allPrices.slice(0, 8);
    const unique = Array.from(new Map(finalPrices.map(p => [p.name.toLowerCase(), p])).values());
    setServicePrices(unique);
    if (unique.length > 0) {
      const auto: Record<string, boolean> = {};
      unique.forEach(p => auto[p.id] = true);
      setSelectedFees(auto);
    }
  }, [hospitalId, insuranceOnly, ctx.jobRole]);

  useEffect(() => { void load(); }, [load]);
  
  useEffect(() => {
    if (!hospitalId) return;
    const channel = supabase.channel(`reception-${hospitalId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "hospital_patients", filter: `hospital_id=eq.${hospitalId}` }, () => void load())
      .on("postgres_changes", { event: "*", schema: "public", table: "hospital_encounters", filter: `hospital_id=eq.${hospitalId}` }, () => void load())
      .on("postgres_changes", { event: "*", schema: "public", table: "hospital_invoices", filter: `hospital_id=eq.${hospitalId}` }, () => void load())
      .on("postgres_changes", { event: "*", schema: "public", table: "hospital_service_prices", filter: `hospital_id=eq.${hospitalId}` }, () => void load())
      .subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [hospitalId, load]);

  const patientOf = (id: string) => patients.find((p) => p.id === id);
  const selectedPatientObj = patientOf(visitPatient);
  const isPrivateSelected = (selectedPatientObj?.payer_type || "").toLowerCase() === "private";
  const totalSelectedKobo = useMemo(() => {
    if (!isPrivateSelected) return 0;
    return servicePrices.filter(sp => selectedFees[sp.id]).reduce((sum, sp) => sum + (sp.price_kobo || 0), 0);
  }, [servicePrices, selectedFees, isPrivateSelected]);
  
  function applyReturningPatient(p: Patient) {
    setPrincipalPatientId(p.id);
    setIsPrincipalMode(true);
    setForm(f => ({ ...f, payer: p.payer_type || f.payer }));
    setLookup("");
    toast.success(`Principal selected ${p.full_name} (${p.hospital_file_number || p.mrn})`);
  }

  const [hmoNames, setHmoNames] = useState<string[]>([]);
  useEffect(() => {
    if (!hospitalId) return;
    void Promise.all([
      supabase.from("hmos").select("*").eq("is_active", true).order("name"),
      supabase.from("hospital_hmos").select("*").eq("hospital_id", hospitalId).eq("is_active", true).order("name")
    ]).then(([g, l]) => {
      if (!g.error && !l.error) setHmoNames(mergeHmoDirectory(g.data ?? [], l.data ?? []));
    });
  }, [hospitalId]);

  function addDependant() {
    if (!depForm.full_name.trim() || !depForm.dob) { toast.error("Enter dependant name and DOB"); return; }
    setDependants([...dependants, depForm]);
    setDepForm({ full_name: "", dob: "", gender: "", relationship: "Child", enrollee_id: "" });
    toast.success("Dependant added");
  }
  function removeDependant(idx: number) { setDependants(dependants.filter((_, i) => i !== idx)); }

  async function registerPatient(ev: React.FormEvent) {
    ev.preventDefault(); if (!hospitalId) return;
    if (form.payer === "nhis" && isNhisMinor && !principalPatientId) { toast.error("NHIS minor (<18) must be dependant - select principal from register"); return; }
    const validation = validateHospitalRegistration({ payer: form.payer, phone: form.phone, nhisId: form.enrollee, authorization: form.authorization, nhisDesk: isNhisDesk }); if (validation) { toast.error(validation); return; }
    setBusy(true);
    let principalId = principalPatientId;
    if (!principalId) {
      const { data, error } = await supabase.from("hospital_patients").insert({
        hospital_id: hospitalId, mrn: "",
        full_name: form.full_name.trim(),
        phone: form.phone.trim() || null,
        email: form.email.trim() || null,
        gender: form.gender || null,
        date_of_birth: form.dob || null,
        payer_type: form.payer,
        payment_method: form.payer === "private" ? (payMethod === "wallet" ? "wallet" : "counter") : "hmo",
        nhis_id: form.payer === "nhis" ? form.enrollee.trim() : null,
        authorization_code: form.payer === "nhis" ? form.authorization.trim() : null,
        hmo_name: form.payer !== "private" ? form.hmo.trim() || null : null,
        hmo_provider: form.payer !== "private" ? form.hmo.trim() || null : null,
        hmo_enrollee_id: form.payer !== "private" ? form.enrollee.trim() || null : null,
        hmo_plan_type: form.payer !== "private" ? form.plan || null : null,
        hmo_employer: form.payer !== "private" ? form.employer.trim() || null : null,
        hmo_principal_name: form.payer !== "private" ? form.full_name.trim() : null,
        created_by: user?.id ?? null
      }).select("id, hospital_file_number, mrn").maybeSingle();
      if (error) { setBusy(false); toast.error(error.message); return; }
      principalId = data?.id ?? "";
      if (data?.id) toast.success(`Principal ${data?.hospital_file_number || data?.mrn} registered`);
    }
    if (principalId && dependants.length > 0) {
      for (const dep of dependants) {
        try {
          const { data: depPatient } = await supabase.from("hospital_patients").insert({
            hospital_id: hospitalId, mrn: "",
            full_name: dep.full_name.trim(),
            gender: dep.gender || null,
            date_of_birth: dep.dob || null,
            payer_type: form.payer,
            payment_method: "hmo",
            hmo_name: form.hmo.trim() || null,
            hmo_provider: form.hmo.trim() || null,
            hmo_enrollee_id: dep.enrollee_id.trim() || form.enrollee.trim() || null,
            hmo_principal_name: form.full_name.trim() || patientOf(principalId)?.full_name || null,
            hmo_principal_relationship: dep.relationship,
            created_by: user?.id ?? null
          }).select("id").maybeSingle();
          try {
            await supabase.from("hospital_hmo_dependants").insert({
              hospital_id: hospitalId,
              principal_patient_id: principalId,
              full_name: dep.full_name.trim(),
              date_of_birth: dep.dob || null,
              gender: dep.gender || null,
              relationship: dep.relationship,
              enrollee_id: dep.enrollee_id.trim() || null,
              hmo_name: form.hmo.trim() || null
            });
          } catch {}
          if (depPatient?.id) void createLogin({ data: { hospitalPatientId: depPatient.id } }).catch(() => {});
        } catch (err) { console.error("Dependant error", err); }
      }
      toast.success(`${dependants.length} dependant(s) saved under principal`);
    }
    if (principalId) void createLogin({ data: { hospitalPatientId: principalId } }).catch(() => {});
    setBusy(false);
    setForm({ full_name: "", phone: "", email: "", gender: "", dob: "", address: "", nok: "", nokPhone: "", history: "", payer: isNhisDesk ? "nhis" : "private", hmo: "", enrollee: "", plan: "", employer: "", principal: "", authorization: "" });
    setDependants([]); setPrincipalPatientId(""); setIsPrincipalMode(false);
    await load();
  }

  async function startVisit(patientId: string, chiefComplaint: string, type: string) { 
    if (!hospitalId || !patientId) return false; 
    setBusy(true); 
    const selectedPatient = patientOf(patientId);
    const isPrivate = (selectedPatient?.payer_type || "").toLowerCase() === "private";
    
    const { data: encData, error } = await supabase.from("hospital_encounters").insert({ 
      hospital_id: hospitalId, 
      hospital_patient_id: patientId, 
      chief_complaint: chiefComplaint.trim() || null, 
      visit_type: type, 
      stage: "reception",
      payer_type: selectedPatient?.payer_type || null,
      opened_by: user?.id ?? null 
    }).select("id").single();
    
    if (error) { setBusy(false); toast.error(error.message); return false; }
    
    if (isPrivate && encData?.id) {
      const total = totalSelectedKobo > 0 ? totalSelectedKobo : servicePrices.reduce((s,p)=>s+(p.price_kobo||0),0);
      if (total > 0) {
        const { error: invError } = await supabase.from("hospital_invoices").insert({ 
          hospital_id: hospitalId, 
          encounter_id: encData.id, 
          total_kobo: total,
          amount_paid_kobo: 0,
          status: "pending",
          invoice_kind: "registration_consultation",
          issued_by: user?.id ?? null 
        });
        if (invError) console.error("Invoice error", invError);
      }
    }
    
    setBusy(false); 
    toast.success("Visit opened" + (isPrivate ? ` - Invoice ${naira(totalSelectedKobo)} created, cashier must mark Paid` : "")); 
    await load(); 
    return true; 
  }

  async function openVisit(ev: React.FormEvent) { ev.preventDefault(); if (await startVisit(visitPatient, complaint, visitType)) { setComplaint(""); setVisitPatient(""); setTab("visits"); } }
  
  async function sendToTriage(id: string) { 
    const enc = encounters.find(e => e.id === id);
    const p = enc ? patientOf(enc.hospital_patient_id) : null;
    const isPrivate = (p?.payer_type || "").toLowerCase() === "private";
    if (isPrivate) {
      const inv = invoices.find(i => i.encounter_id === id);
      const isPaid = inv?.status === "paid" || (inv && inv.amount_paid_kobo >= inv.total_kobo && inv.total_kobo > 0);
      if (!isPaid) { toast.error("Private patient must pay registration + consultation before triage. Cashier must click Paid."); return; }
    }
    const { error } = await supabase.from("hospital_encounters").update({ stage: "triage" }).eq("id", id).eq("hospital_id", hospitalId ?? ""); 
    if (error) { toast.error(error.message); return; } 
    toast.success("Sent to triage for vitals"); 
    await load(); 
  }

  async function createInvoice(encounterId: string) { if (!hospitalId) return; const { error } = await supabase.from("hospital_invoices").insert({ hospital_id: hospitalId, encounter_id: encounterId, issued_by: user?.id ?? null }); if (error) { toast.error(error.message); return; } toast.success("Invoice opened"); await load(); }
  async function markPaid(invoice: Invoice, method: string) { if (!hospitalId) return; const { error } = await supabase.rpc("hms_record_invoice_collection", { _hospital_id: hospitalId, _invoice_id: invoice.id, _amount_kobo: invoice.total_kobo - invoice.amount_paid_kobo, _method: method }); if (error) { toast.error(error.message); return; } toast.success("Collection recorded - Send to triage now green"); await load(); }

  const lq = lookup.trim().toLowerCase();
  const matches = lq.length >= 2 ? patients.filter((p) => `${p.full_name} ${p.hospital_file_number || ""} ${p.phone ?? ""}`.toLowerCase().includes(lq)).slice(0, 8) : [];
  const filtered = patients.filter((p) => !query.trim() || `${p.full_name} ${p.hospital_file_number || ""} ${p.phone ?? ""}`.toLowerCase().includes(query.toLowerCase()));
  const billing = encounters.filter((e) => e.stage === "billing"); const atReception = encounters.filter((e) => e.stage === "reception");

  return (
    <HospitalPortalShell module="private_emr" ctx={ctx} title={insuranceOnly ? "NHIS / HMO front desk" : "Reception & billing"} referenceLayout="reception" description="Manage patient registrations, visits, and billing." allowed={["receptionist", "records_officer", "cashier", "nhis_front_desk", "billing_officer", "nhis_billing_officer"]}>
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="mx-auto grid w-full max-w-lg grid-cols-4"><TabsTrigger value="dashboard">Dashboard</TabsTrigger><TabsTrigger value="register">Register</TabsTrigger><TabsTrigger value="visits">Visits ({atReception.length})</TabsTrigger><TabsTrigger value="billing">Billing ({billing.length})</TabsTrigger></TabsList>
        <TabsContent value="dashboard" className="mt-5"><DepartmentDashboard title={insuranceOnly ? "NHIS / HMO front desk dashboard" : "Front desk dashboard"} loading={loading} error={loadError} onRetry={() => void load()} metrics={[{ label: "Patient register", count: patients.length, detail: "Loaded patient records", icon: Users, onOpen: () => setTab("register") }, { label: "Waiting at reception", count: atReception.length, detail: "Visits awaiting intake", icon: ClipboardList, onOpen: () => setTab("visits") }, { label: "Today's open visits", count: encounters.filter((e) => new Date(e.created_at).toDateString() === new Date().toDateString()).length, detail: "Today", icon: CalendarDays, onOpen: () => setTab("visits") }, { label: "Pending bills", count: invoices.filter((i) => i.status !== "paid" && i.status !== "cancelled").length, detail: "Awaiting settlement", icon: Receipt, onOpen: () => setTab("billing") },]} tasks={[...atReception, ...billing].slice(0, 6).map((e) => ({ id: e.id, title: `${patientOf(e.hospital_patient_id)?.full_name ?? "Patient"} · ${patientOf(e.hospital_patient_id)?.hospital_file_number ?? ""}`, detail: e.stage === "reception" ? "Reception intake pending" : "Billing pending", onOpen: () => { setVisitPatient(e.hospital_patient_id); setTab(e.stage === "billing" ? "billing" : "visits"); } }))} /></TabsContent>

        <TabsContent value="register" className="mt-6 grid gap-6 lg:grid-cols-2">
          <Card><CardHeader><CardTitle className="flex items-center gap-2"><UserPlus className="h-5 w-5" /> New Patient Registration - Principal</CardTitle></CardHeader>
            <CardContent><form className="space-y-4" onSubmit={registerPatient}>
              <div className="space-y-2"><Label className="flex items-center gap-1.5 text-xs font-medium"><Search className="h-3.5 w-3.5" /> Principal from register? Search name or VH number</Label><Input autoComplete="off" placeholder="e.g. Daniel or VH00001" value={lookup} onChange={(e) => setLookup(e.target.value)} />{lookup.trim().length >= 2 && (<ul className="max-h-48 divide-y overflow-y-auto rounded-lg border bg-card">{matches.map((p) => (<li key={p.id}><button type="button" className="flex w-full justify-between p-3 text-left hover:bg-muted" onClick={() => applyReturningPatient(p)}><span><span className="font-medium">{p.full_name}</span><span className="block text-xs text-muted-foreground">{p.hospital_file_number || p.mrn}{p.phone ? ` · ${p.phone}` : ""}</span></span><Badge variant="secondary">Use as Principal</Badge></button></li>))}</ul>)}</div>
              {isPrincipalMode && principalPatientId && <div className="rounded-lg bg-green-50 border border-green-200 p-3 text-sm"><p className="font-semibold text-green-800">Principal: {patientOf(principalPatientId)?.full_name} ({patientOf(principalPatientId)?.hospital_file_number || patientOf(principalPatientId)?.mrn})</p><Button variant="ghost" size="sm" type="button" onClick={() => { setPrincipalPatientId(""); setIsPrincipalMode(false); }}>Clear - Register new principal</Button></div>}
              {!isPrincipalMode && <>
                <div className="grid gap-3 sm:grid-cols-2"><div className="space-y-1"><Label>Principal Full name *</Label><Input required={!principalPatientId} value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} /></div><div className="space-y-1"><Label>Phone *</Label><Input required={!principalPatientId} type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div></div>
                <div className="grid gap-3 sm:grid-cols-2"><div className="space-y-1"><Label>Gender</Label><Select value={form.gender} onValueChange={(v) => setForm({ ...form, gender: v })}><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger><SelectContent><SelectItem value="female">Female</SelectItem><SelectItem value="male">Male</SelectItem><SelectItem value="other">Other</SelectItem></SelectContent></Select></div><div className="space-y-1"><Label>Date of birth</Label><Input type="date" value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} /></div></div>
              </>}
              <div className="space-y-3 rounded-xl border bg-muted/20 p-4"><Label className="text-sm font-bold">Payer Type *</Label><RadioGroup value={form.payer} onValueChange={(payer) => { setForm({ ...form, payer }); setPayMethod(payer === "private" ? "counter" : "hmo"); }} className="flex flex-wrap gap-4">{(insuranceOnly ? ["nhis", "hmo"] : ["private", "nhis", "hmo"]).map((payer) => <div key={payer} className="flex items-center gap-2"><RadioGroupItem id={`payer-${payer}`} value={payer} /><Label htmlFor={`payer-${payer}`}>{payer === "private" ? "Private" : payer.toUpperCase()}</Label></div>)}</RadioGroup>{form.payer === "private" && <><Label className="block text-sm font-bold">How will patient pay? *</Label><PaymentMethodSelector value={payMethod} onChange={(v) => { if (v !== "hmo") setPayMethod(v); }} /></>}</div>
              <Button className="w-full rounded-xl" type="submit" disabled={busy || (!principalPatientId && !form.full_name.trim())}>{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Register {dependants.length > 0 ? `+ ${dependants.length} Dependant(s)` : ""} [{form.payer.toUpperCase()}]</Button>
            </form></CardContent></Card>
          <Card><CardHeader><CardTitle className="flex items-center gap-3"><ClipboardList className="h-5 w-5" /> Patient Register ({filtered.length})</CardTitle></CardHeader><CardContent className="space-y-3"><div className="relative"><Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" /><Input className="pl-9" placeholder="Search VH00001, name, phone..." value={query} onChange={(e) => setQuery(e.target.value)} /></div><ul className="max-h-[40rem] divide-y overflow-y-auto">{filtered.map((p) => (
            <li key={p.id} className="flex items-center justify-between gap-3 py-4 text-sm">
              <div className="min-w-0">
                <p className="font-medium truncate">{p.full_name} <Badge variant="outline">{p.hospital_file_number || p.mrn}</Badge></p>
                <p className="text-xs text-muted-foreground">{p.phone ?? ""} · {ageSex(p)} · {p.payer_type?.toUpperCase()}</p>
              </div>
              <Button size="sm" type="button" className="rounded-full bg-[#0e5a6a] hover:bg-[#0a4551] text-white px-4" onClick={() => { setVisitPatient(p.id); setTab("visits"); toast.success(`Selected ${p.full_name}`); }}>Select</Button>
            </li>
          ))}</ul></CardContent></Card>
        </TabsContent>

        <TabsContent value="visits" className="mt-6 grid gap-6 lg:grid-cols-2">
          <Card data-visit-form>
            <CardHeader><CardTitle>Open a visit</CardTitle></CardHeader>
            <CardContent>
              <form className="space-y-4" onSubmit={openVisit}>
                <div className="space-y-2"><Label>Patient</Label><Select value={visitPatient} onValueChange={setVisitPatient}><SelectTrigger><SelectValue placeholder="Choose patient" /></SelectTrigger><SelectContent>{patients.map((p) => <SelectItem key={p.id} value={p.id}>{(p.hospital_file_number || p.mrn) + " — " + p.full_name} ({p.payer_type?.toUpperCase()})</SelectItem>)}</SelectContent></Select></div>

                {visitPatient && isPrivateSelected && (
                  <div className="rounded-xl border-2 border-amber-200 bg-amber-50/50 p-4 space-y-3">
                    <h4 className="text-sm font-bold flex items-center gap-2"><Receipt className="h-4 w-4"/> Registration & Consultation Fees (Admin Set) - PRIVATE ONLY</h4>
                    {servicePrices.length === 0 ? <p className="text-xs text-muted-foreground">No fees set. Ask Hospital Admin to set in Admin → Private & Registration Price.</p> : (
                      <div className="space-y-2">
                        {servicePrices.map(sp => (
                          <label key={sp.id} className="flex items-center justify-between gap-2 rounded-lg border bg-white p-2.5 cursor-pointer">
                            <div className="flex items-center gap-2"><Checkbox checked={!!selectedFees[sp.id]} onCheckedChange={(c) => setSelectedFees(s => ({ ...s, [sp.id]: !!c }))} /><span className="text-sm font-medium">{sp.name}</span></div>
                            <span className="text-sm font-bold">{naira(sp.price_kobo)}</span>
                          </label>
                        ))}
                        <div className="flex justify-between pt-2 border-t font-bold"><span>Total:</span><span>{naira(totalSelectedKobo)}</span></div>
                      </div>
                    )}
                  </div>
                )}

                <div className="space-y-2"><Label>Chief complaint</Label><Textarea value={complaint} onChange={(e) => setComplaint(e.target.value)} rows={3} placeholder="e.g. Fever, headache..." /></div>
                <Button type="submit" disabled={busy || !visitPatient} className="w-full">{busy ? <Loader2 className="h-4 w-4 animate-spin"/> : null} Open visit {isPrivateSelected && totalSelectedKobo>0 ? `(${naira(totalSelectedKobo)})` : ""}</Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Waiting at reception ({atReception.length})</CardTitle></CardHeader>
            <CardContent>
              <ul className="divide-y rounded-lg border">
                {atReception.length === 0 && <li className="p-4 text-sm text-muted-foreground">No patients waiting.</li>}
                {atReception.map((e) => { 
                  const p = patientOf(e.hospital_patient_id); 
                  const isPrivate = (p?.payer_type || "").toLowerCase() === "private";
                  const inv = invoices.find(inv => inv.encounter_id === e.id);
                  const isPaid = inv?.status === "paid" || (inv && inv.amount_paid_kobo >= inv.total_kobo && inv.total_kobo > 0);
                  const needsPayment = isPrivate && !isPaid;
                  return (
                    <li key={e.id} className="p-3 text-sm space-y-2">
                      <p className="font-medium">{p?.full_name} <span className="text-primary">{p?.hospital_file_number || p?.mrn}</span> <Badge variant={isPrivate ? "default" : "secondary"}>{p?.payer_type?.toUpperCase()}</Badge></p>
                      <p className="text-xs text-muted-foreground">{e.chief_complaint ?? "No complaint"} · {p?.phone}</p>
                      {isPrivate && inv && <div className={`rounded-lg p-2 text-xs ${isPaid ? "bg-green-50 border-green-200 text-green-800" : "bg-amber-50 border-amber-200 text-amber-800"} border`}>{isPaid ? `✅ Paid ${naira(inv.total_kobo)} - Ready` : `⏳ Awaiting Payment ${naira(inv.total_kobo)} - Cashier must mark Paid`}</div>}
                      <Button size="sm" type="button" disabled={!!needsPayment} className={`mt-2 w-full ${needsPayment ? "bg-slate-300 text-slate-500" : "bg-green-600 hover:bg-green-700 text-white"}`} onClick={() => sendToTriage(e.id)}>{needsPayment ? "Awaiting Payment" : "Send to triage"}</Button>
                    </li>
                  ); 
                })}
              </ul>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="billing" className="mt-6 space-y-4">{billing.map((e) => { const invoice = invoices.find((i) => i.encounter_id === e.id && i.invoice_kind !== "intake"); const allInv = invoices.filter(i=>i.encounter_id===e.id); return <Card key={e.id}><CardHeader><CardTitle className="flex gap-2 text-base"><Receipt className="h-4 w-4" /> {patientOf(e.hospital_patient_id)?.full_name} · {patientOf(e.hospital_patient_id)?.hospital_file_number || patientOf(e.hospital_patient_id)?.mrn} {invoice ? <Badge>{invoice.status}</Badge> : null} {allInv.map(a=><Badge key={a.id} variant={a.status==="paid"?"default":"outline"}>{a.invoice_kind}: {naira(a.total_kobo)} {a.status}</Badge>)}</CardTitle></CardHeader><CardContent className="space-y-3">{allInv.length===0 ? <Button size="sm" type="button" onClick={() => createInvoice(e.id)}>Open invoice</Button> : allInv.map(inv=><div key={inv.id} className="flex justify-between items-center border p-2 rounded-lg"><p className="text-sm">Total: <span className="font-semibold">{naira(inv.total_kobo)}</span> ({inv.status})</p><Button size="sm" type="button" disabled={inv.status==="paid"} className={inv.status==="paid" ? "bg-green-600" : ""} onClick={() => markPaid(inv, "cash")}>{inv.status==="paid" ? "Paid" : "Mark Paid"}</Button></div>)}</CardContent></Card>; })}{invoices.filter(i=>atReception.some(e=>e.id===i.encounter_id)).map(inv=>{ const enc = encounters.find(e=>e.id===inv.encounter_id); return <Card key={inv.id} className="border-amber-300"><CardHeader><CardTitle className="text-sm">Reception Invoice: {patientOf(enc?.hospital_patient_id || "")?.full_name} - {naira(inv.total_kobo)} - {inv.status}</CardTitle></CardHeader><CardContent><Button size="sm" type="button" disabled={inv.status==="paid"} onClick={()=>markPaid(inv,"cash")}>{inv.status==="paid" ? "✅ Paid - Triage now green" : `Mark Paid ${naira(inv.total_kobo)} - Makes triage green`}</Button></CardContent></Card>})}</TabsContent>
      </Tabs>
    </HospitalPortalShell>
  );
}
