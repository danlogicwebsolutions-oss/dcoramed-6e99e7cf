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
import { 
  Loader2, 
  UserPlus, 
  Receipt, 
  CreditCard, 
  Search, 
  Users, 
  CalendarDays, 
  ClipboardList, 
  MessageSquare, 
  ShieldCheck, 
  Stethoscope, 
  Building2, 
  RefreshCw, 
  SendHorizontal,
  Wallet,
  Users2,
  FileText
} from "lucide-react";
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

type Patient = ChartPatient & { 
  email: string | null; 
  payer_type?: string; 
  phone?: string; 
  hmo_provider?: string; 
  hmo_name?: string; 
  hmo_enrollee_id?: string;
  dependant_hmo_id?: string | null;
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

function Reception() {
  const ctx = useHospital();
  const { user } = useAuth();
  const hospitalId = ctx.hospital?.id ?? null;
  const hospitalName = ctx.hospital?.name ?? "D-CoRaMed Hospital";
  const isNhisDesk = ctx.jobRole === "nhis_front_desk";
  const insuranceOnly = isInsuranceDesk(ctx.jobRole);
  const createLogin = useServerFn(createPatientLogin);
  
  useEffect(() => { 
    if (isNhisDesk) { 
      setForm((f) => ({ ...f, payer: "nhis" })); 
      setPayMethod("hmo"); 
    } 
  }, [isNhisDesk]);

  const [patients, setPatients] = useState<Patient[]>([]);
  const [encounters, setEncounters] = useState<Encounter[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState("dashboard");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Modal / Interactive States
  const [selectedPatientForChart, setSelectedPatientForChart] = useState<Patient | null>(null);
  const [selectedPatientForWallet, setSelectedPatientForWallet] = useState<Patient | null>(null);
  const [selectedPatientForFamily, setSelectedPatientForFamily] = useState<Patient | null>(null);

  const [form, setForm] = useState({ 
    full_name: "", phone: "", email: "", gender: "", dob: "", address: "", nok: "", nokPhone: "", 
    history: "", payer: isNhisDesk ? "nhis" : "private", hmo: "", enrollee: "", plan: "", 
    employer: "", principal: "", relationship: "", authorization: "", dependant_hmo_id: "", dependant_auth: "" 
  });
  const [payMethod, setPayMethod] = useState(isNhisDesk ? "hmo" : "counter");
  const [lookup, setLookup] = useState("");
  const [visitPatient, setVisitPatient] = useState<string>("");
  const [complaint, setComplaint] = useState("");
  const [visitType, setVisitType] = useState("walk_in");

  const load = useCallback(async () => {
    if (!hospitalId) return;
    setLoading(true);
    let patientQuery = supabase.from("hospital_patients").select("id, mrn, full_name, email, phone, gender, date_of_birth, blood_group, allergies, next_of_kin_name, next_of_kin_phone, notes, payer_type, hmo_provider, hmo_name, hmo_enrollee_id, dependant_hmo_id").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(200);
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
      payer: p.payer_type || (isNhisDesk ? "nhis" : "private"), hmo: "", enrollee: "", plan: "", employer: "", principal: "", relationship: "", authorization: "", dependant_hmo_id: "", dependant_auth: "",
      full_name: p.full_name ?? "",
      phone: p.phone ?? "",
      email: p.email ?? "",
      gender: p.gender ?? "",
      dob: p.date_of_birth ?? "",
      address: "",
      nok: p.next_of_kin_name ?? "",
      nokPhone: p.next_of_kin_phone ?? "",
      history: [p.allergies ? `Allergies: ${p.allergies}` : "", p.notes ?? ""].filter(Boolean).join("\n"),
    });
    setVisitPatient(p.id);
    setLookup("");
    toast.success(`Loaded ${p.full_name} (${p.mrn || 'VS/000000'})`);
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
      hmo_provider: form.payer !== "private" ? form.hmo.trim() || null : null,
      hmo_enrollee_id: form.payer !== "private" ? form.enrollee.trim() || null : null,
      dependant_hmo_id: form.payer !== "private" ? form.dependant_hmo_id.trim() || null : null,
      dependant_authorization_code: form.payer !== "private" ? form.dependant_auth.trim() || null : null,
      hmo_plan_type: form.payer !== "private" ? form.plan || null : null,
      hmo_employer: form.payer !== "private" ? form.employer.trim() || null : null,
      hmo_principal_name: form.payer !== "private" ? form.principal.trim() || null : null,
      hmo_principal_relationship: form.payer !== "private" ? form.relationship || null : null,
      created_by: user?.id ?? null,
    }).select("id, mrn").maybeSingle();
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success(`Patient registered [${payMethod.toUpperCase()}] with Hospital ID ${data?.mrn ?? 'VS/000001'}`);
    
    if (data?.id) {
      void createLogin({ data: { hospitalPatientId: data.id } })
       .then((r) => {
          if (r.created) {
            const via = [r.texted ? "SMS" : null, r.emailed ? "email" : null].filter(Boolean).join(" and ");
            toast.success(via ? `Patient login sent by ${via}` : "Patient login created — delivery pending");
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
      referenceId: data?.id ?? null,
      payload: { ...form, payment_method: payMethod, mrn: data?.mrn ?? null },
    });
    if (!res.synced) toast.message("Saved here — queued for the hospital server", { description: "It will sync when the local server is reachable." });
    
    setForm({ 
      full_name: "", phone: "", email: "", gender: "", dob: "", address: "", nok: "", nokPhone: "", 
      history: "", payer: isNhisDesk ? "nhis" : "private", hmo: "", enrollee: "", plan: "", 
      employer: "", principal: "", relationship: "", authorization: "", dependant_hmo_id: "", dependant_auth: "" 
    });
    setPayMethod(isNhisDesk ? "hmo" : "counter");
    await load();
  }

  async function startVisit(patientId: string, chiefComplaint: string, type: string) {
    if (!hospitalId || !patientId) return false;
    if (insuranceOnly && !canSeeHospitalPayer(ctx.jobRole, patientOf(patientId)?.payer_type)) {
      toast.error("NHIS desk can open NHIS/HMO visits only."); return false;
    }
    setBusy(true);
    const { error } = await supabase.from("hospital_encounters").insert({
      hospital_id: hospitalId,
      hospital_patient_id: patientId,
      chief_complaint: chiefComplaint.trim() || null,
      visit_type: type,
      opened_by: user?.id ?? null,
    });
    setBusy(false);
    if (error) { toast.error(error.message); return false; }
    toast.success("Visit opened at reception");
    
    // Trigger WhatsApp Dispatch
    const patientObj = patientOf(patientId);
    if (patientObj?.phone) {
      const cleanPhone = patientObj.phone.replace(/\D/g, "");
      const waText = `🏥 *${hospitalName.toUpperCase()} RECEPTION*\n\nHello ${patientObj.full_name},\nYour hospital visit has been opened successfully.\n\n📍 *Visit Type:* ${type}\n🩺 *Chief Complaint:* ${chiefComplaint || 'Routine Check'}\n\nPlease proceed to Triage or the designated clinic station.`;
      window.open(`https://wa.me/234${cleanPhone.slice(-10)}?text=${encodeURIComponent(waText)}`, "_blank");
    }

    await load();
    return true;
  }

  async function openVisit(ev: React.FormEvent) {
    ev.preventDefault();
    if (await startVisit(visitPatient, complaint, visitType)) setComplaint("");
  }

  const lq = lookup.trim().toLowerCase();
  const matches = lq.length >= 2
   ? patients.filter((p) => `${p.full_name} ${p.mrn} ${p.phone ?? ""}`.toLowerCase().includes(lq)).slice(0, 8)
    : [];

  const filtered = patients.filter((p) =>
   !query.trim() || `${p.full_name} ${p.mrn} ${p.phone ?? ""}`.toLowerCase().includes(query.toLowerCase()),
  );
  const billing = encounters.filter((e) => e.stage === "billing");
  const atReception = encounters.filter((e) => e.stage === "reception");

  return (
    <HospitalPortalShell
      module="private_emr"
      ctx={ctx}
      title={insuranceOnly ? "NHIS / HMO Front Desk" : "Reception & Front Desk"}
      referenceLayout="reception"
      description="Manage patient registrations, visits, dependant profiles, and front-desk workflows in one place."
      allowed={["receptionist", "records_officer", "cashier", "nhis_front_desk", "billing_officer", "nhis_billing_officer"]}
    >
      <div className="space-y-6">
        {/* Banner Card */}
        <div className="bg-[#0f766e] text-white rounded-3xl p-6 shadow-sm border border-teal-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-teal-200 text-xs font-bold uppercase tracking-wider mb-1">
              <Building2 className="w-4 h-4" /> {hospitalName} • Front Desk Operations
            </div>
            <h1 className="text-2xl font-black tracking-tight">
              {insuranceOnly ? "NHIS & HMO Front Desk Intake" : "Patient Reception & Registration Matrix"}
            </h1>
            <p className="text-teal-100 text-xs mt-1">
              Register walk-in patients, issue MRNs, manage dependant HMO profiles, open clinical visits, and manage front-desk queues.
            </p>
          </div>

          <Button onClick={load} variant="outline" className="bg-teal-800 hover:bg-teal-900 text-white border-teal-600 text-xs font-bold gap-2">
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh Portal
          </Button>
        </div>

        <Tabs value={tab} onValueChange={setTab} className="space-y-6">
          <TabsList className="bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap gap-1 h-auto">
            <TabsTrigger value="dashboard" className="rounded-xl text-xs font-bold data-[state=active]:bg-[#0f766e] data-[state=active]:text-white">Dashboard</TabsTrigger>
            <TabsTrigger value="register" className="rounded-xl text-xs font-bold data-[state=active]:bg-[#0f766e] data-[state=active]:text-white">Register Patient</TabsTrigger>
            <TabsTrigger value="visits" className="rounded-xl text-xs font-bold data-[state=active]:bg-[#0f766e] data-[state=active]:text-white">Open Visit ({atReception.length})</TabsTrigger>
            <TabsTrigger value="billing" className="rounded-xl text-xs font-bold data-[state=active]:bg-[#0f766e] data-[state=active]:text-white">Billing ({billing.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="mt-5">
            <DepartmentDashboard 
              title={insuranceOnly ? "NHIS / HMO Front Desk Dashboard" : "Front Desk Dashboard"} 
              loading={loading} 
              error={loadError} 
              onRetry={() => void load()} 
              metrics={[
                { label: "Patient Register", count: patients.length, detail: "Loaded patient records", icon: Users, onOpen: () => setTab("register") },
                { label: "Waiting at Reception", count: atReception.length, detail: "Visits awaiting intake and triage", icon: ClipboardList, onOpen: () => setTab("visits") },
                { label: "Today's Open Visits", count: encounters.filter((e) => new Date(e.created_at).toDateString() === new Date().toDateString()).length, detail: "Currently open visits registered today", icon: CalendarDays, onOpen: () => setTab("visits") },
                { label: "Pending Bills", count: invoices.filter((i) => i.status !== "paid" && i.status !== "cancelled").length, detail: "Invoices awaiting settlement", icon: Receipt, onOpen: () => setTab("billing") },
              ]} 
              tasks={[...atReception, ...billing].slice(0, 6).map((e) => ({ 
                id: e.id, 
                title: `${patientOf(e.hospital_patient_id)?.full_name ?? "Patient"} · ${patientOf(e.hospital_patient_id)?.mrn ?? "VS/000000"}`, 
                detail: e.stage === "reception" ? "Reception intake pending" : "Billing pending", 
                onOpen: () => { setVisitPatient(e.hospital_patient_id); setTab(e.stage === "billing" ? "billing" : "visits"); } 
              }))} 
            />
          </TabsContent>

          <TabsContent value="register" className="mt-6 grid gap-6 lg:grid-cols-2">
            <Card className="rounded-2xl border-slate-200 shadow-sm">
              <CardHeader className="border-b border-slate-100 pb-3">
                <CardTitle className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                  <UserPlus className="h-4 w-4 text-[#0f766e]" /> New Patient Registration
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <form className="space-y-4 text-xs" onSubmit={registerPatient}>
                  <details className="rounded-xl border border-teal-200 bg-teal-50/50 p-3">
                    <summary className="cursor-pointer text-xs font-bold text-[#0f766e]">Returning patient lookup</summary>
                    <div className="mt-3 space-y-2">
                      <Label htmlFor="p-lookup" className="flex items-center gap-1.5 font-bold">
                        <Search className="h-3.5 w-3.5 text-teal-700" /> Search name or file number
                      </Label>
                      <Input
                        id="p-lookup"
                        autoComplete="off"
                        placeholder="e.g. Amaka or VS/000123"
                        value={lookup}
                        onChange={(e) => setLookup(e.target.value)}
                        className="bg-white"
                      />
                      {lookup.trim().length >= 2 ? (
                        <ul className="max-h-48 divide-y divide-slate-100 overflow-y-auto rounded-xl border bg-white shadow-sm">
                          {matches.length === 0 ? (
                            <li className="p-3 text-xs text-slate-400">No existing record matches — continue below to register a new patient.</li>
                          ) : null}
                          {matches.map((p) => (
                            <li key={p.id}>
                              <button
                                type="button"
                                className="flex w-full items-center justify-between gap-2 p-3 text-left text-xs hover:bg-slate-50 transition"
                                onClick={() => applyReturningPatient(p)}
                              >
                                <span>
                                  <span className="font-bold text-slate-900">{p.full_name}</span>
                                  <span className="block text-[11px] text-slate-500 font-mono">{p.mrn || "VS/000000"}{p.phone ? ` · ${p.phone}` : ""}</span>
                                </span>
                                <Badge variant="secondary" className="bg-teal-50 text-teal-800 font-bold">Use record</Badge>
                              </button>
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </div>
                  </details>

                  <div className="space-y-1.5">
                    <Label htmlFor="p-name" className="font-bold">Full Name *</Label>
                    <Input id="p-name" required value={form.full_name} onChange={(e) => setForm({...form, full_name: e.target.value })} className="bg-slate-50" />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="p-phone" className="font-bold">Phone Number *</Label>
                      <Input id="p-phone" required type="tel" value={form.phone} onChange={(e) => setForm({...form, phone: e.target.value })} className="bg-slate-50 font-mono" />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="p-email" className="font-bold">Email Address</Label>
                      <Input id="p-email" type="email" value={form.email} onChange={(e) => setForm({...form, email: e.target.value })} className="bg-slate-50" />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label className="font-bold">Gender</Label>
                      <Select value={form.gender} onValueChange={(v) => setForm({...form, gender: v })}>
                        <SelectTrigger className="bg-slate-50"><SelectValue placeholder="Select gender" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="female">Female</SelectItem>
                          <SelectItem value="male">Male</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="p-dob" className="font-bold">Date of Birth</Label>
                      <Input id="p-dob" type="date" value={form.dob} onChange={(e) => setForm({...form, dob: e.target.value })} className="bg-slate-50 font-mono" />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="p-addr" className="font-bold">Residential Address</Label>
                    <Input id="p-addr" value={form.address} onChange={(e) => setForm({...form, address: e.target.value })} className="bg-slate-50" />
                  </div>

                  <details className="rounded-xl border border-slate-200 p-3">
                    <summary className="cursor-pointer text-xs font-bold text-slate-700">Next of kin & medical history</summary>
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <Label htmlFor="p-nok" className="font-bold">Next of Kin Name</Label>
                        <Input id="p-nok" value={form.nok} onChange={(e) => setForm({...form, nok: e.target.value })} className="bg-slate-50" />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="p-nokp" className="font-bold">Next of Kin Phone</Label>
                        <Input id="p-nokp" value={form.nokPhone} onChange={(e) => setForm({...form, nokPhone: e.target.value })} className="bg-slate-50 font-mono" />
                      </div>
                    </div>
                    <div className="space-y-1.5 mt-3">
                      <Label htmlFor="p-history" className="font-bold">Medical History & Allergies</Label>
                      <Textarea id="p-history" rows={2} value={form.history} onChange={(e) => setForm({...form, history: e.target.value })} className="bg-slate-50" />
                    </div>
                  </details>

                  <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/50 p-4">
                    <Label className="text-xs font-bold text-slate-900">Payer Type *</Label>
                    <RadioGroup aria-label="Payer Type" value={form.payer} onValueChange={(payer) => { setForm({ ...form, payer }); setPayMethod(payer === "private" ? "counter" : "hmo"); }} className="flex flex-wrap gap-4">
                      {(insuranceOnly ? ["nhis", "hmo"] : ["private", "nhis", "hmo"]).map((payer) => (
                        <div key={payer} className="flex items-center gap-2">
                          <RadioGroupItem id={`payer-${payer}`} value={payer} />
                          <Label htmlFor={`payer-${payer}`} className="font-bold capitalize">{payer}</Label>
                        </div>
                      ))}
                    </RadioGroup>
                    <Badge variant="secondary" className="bg-teal-50 text-teal-800 font-bold">{form.payer.toUpperCase()}</Badge>
                    <Label className="block text-xs font-bold text-slate-900 mt-2">Payment Method *</Label>
                    {form.payer === "private" ? <PaymentMethodSelector value={payMethod} onChange={(v) => { if (v !== "hmo") setPayMethod(v); }} /> : <p className="text-xs text-slate-600 font-medium">Covered via Insurance / HMO plan</p>}
                  </div>

                  {form.payer !== "private" ? (
                    <div className="space-y-3 rounded-2xl border border-slate-200 p-4 bg-white">
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div className="space-y-1.5">
                          <Label htmlFor="h-prov" className="font-bold">HMO Provider</Label>
                          <Select value={form.hmo} onValueChange={(hmo) => setForm({ ...form, hmo })}>
                            <SelectTrigger id="h-prov" className="bg-slate-50"><SelectValue placeholder="Select HMO provider" /></SelectTrigger>
                            <SelectContent>{hmoNames.map((h) => <SelectItem key={h} value={h}>{h}</SelectItem>)}</SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-1.5">
                          <Label htmlFor="h-id" className="font-bold">{form.payer === "nhis" ? "NHIS ID *" : "Principal / Policy Enrollee ID *"}</Label>
                          <Input id="h-id" required value={form.enrollee} onChange={(e) => setForm({...form, enrollee: e.target.value })} className="bg-slate-50 font-mono" />
                        </div>
                        <div className="space-y-1.5 sm:col-span-2 rounded-xl border border-teal-200 bg-teal-50/40 p-3">
                          <Label htmlFor="dep-hmo-id" className="font-bold text-teal-900">Dependant HMO ID (If registering a dependant family member)</Label>
                          <Input id="dep-hmo-id" placeholder="e.g. HMO/DEP/00123" value={form.dependant_hmo_id} onChange={(e) => setForm({...form, dependant_hmo_id: e.target.value })} className="bg-white font-mono mt-1" />
                        </div>
                        {form.payer === "nhis" ? (
                          <div className="space-y-1.5 sm:col-span-2">
                            <Label htmlFor="nhis-authorization" className="font-bold">Authorization Code *</Label>
                            <Input id="nhis-authorization" required value={form.authorization} onChange={(e) => setForm({ ...form, authorization: e.target.value })} className="bg-slate-50 font-mono" />
                          </div>
                        ) : null}
                        <div className="space-y-1.5">
                          <Label htmlFor="h-plan" className="font-bold">Plan Type</Label>
                          <select id="h-plan" className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-bold" value={form.plan} onChange={(e) => setForm({...form, plan: e.target.value })}>
                            <option value="">Choose plan…</option><option value="primary">Primary</option><option value="secondary">Secondary</option><option value="tertiary">Tertiary</option>
                          </select>
                        </div>
                        <div className="space-y-1.5">
                          <Label htmlFor="h-emp" className="font-bold">Company / Employer</Label>
                          <Input id="h-emp" value={form.employer} onChange={(e) => setForm({...form, employer: e.target.value })} className="bg-slate-50" />
                        </div>
                      </div>
                    </div>
                  ) : null}

                  <Button className="w-full rounded-xl bg-[#0f766e] hover:bg-teal-800 text-white font-bold h-10 shadow-md" type="submit" disabled={busy || !form.full_name.trim() || !form.phone.trim()}>
                    {busy ? <Loader2 className="h-4 w-4 animate-spin mr-1.5" /> : null} Register Patient [{form.payer.toUpperCase()}]
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-slate-200 shadow-sm">
              <CardHeader className="border-b border-slate-100 pb-3">
                <CardTitle className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                  <ClipboardList className="h-4 w-4 text-[#0f766e]" /> Patient Register Directory ({patients.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-3">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <Input className="pl-9 text-xs" placeholder="Search patients by name or phone…" value={query} onChange={(e) => setQuery(e.target.value)} />
                </div>
                <ul className="max-h-[38rem] divide-y divide-slate-100 overflow-y-auto pr-1">
                  {filtered.length === 0 ? <li className="p-6 text-center text-xs text-slate-400">No patients found.</li> : null}
                  {filtered.map((p) => (
                    <li key={p.id} className="flex items-center justify-between py-3.5 text-xs">
                      <div>
                        <p className="font-extrabold text-slate-900 flex items-center gap-2">
                          {p.full_name}
                          <Badge className="bg-teal-50 text-teal-800 border-teal-200 font-bold">{p.mrn || "VS/000001"}</Badge>
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          HMO: <span className="font-bold text-slate-800">{p.hmo_provider || p.hmo_name || "Private"}</span> · {p.phone || 'No phone'}
                          {p.dependant_hmo_id ? <span className="ml-2 text-teal-700 font-mono">(Dep ID: {p.dependant_hmo_id})</span> : null}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Button size="sm" variant="outline" className="h-8 px-2 text-[11px] font-bold rounded-xl" onClick={() => setSelectedPatientForChart(p)}>
                          <FileText className="w-3 h-3 text-[#0f766e] mr-1" /> Chart
                        </Button>
                        <Button size="sm" variant="outline" className="h-8 px-2 text-[11px] font-bold rounded-xl" onClick={() => setSelectedPatientForWallet(p)}>
                          <Wallet className="w-3 h-3 text-teal-700 mr-1" /> Wallet
                        </Button>
                        <Button size="sm" variant="outline" className="h-8 px-2 text-[11px] font-bold rounded-xl" onClick={() => setSelectedPatientForFamily(p)}>
                          <Users2 className="w-3 h-3 text-emerald-700 mr-1" /> Family
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="visits" className="mt-6">
            <Card className="rounded-2xl border-slate-200 shadow-sm max-w-2xl mx-auto">
              <CardHeader className="border-b border-slate-100 pb-3">
                <CardTitle className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                  <Stethoscope className="h-4 w-4 text-[#0f766e]" /> Open Clinical Visit at Reception
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <form className="space-y-4 text-xs" onSubmit={openVisit}>
                  <div className="space-y-1.5">
                    <Label className="font-bold">Select Patient *</Label>
                    <Select value={visitPatient} onValueChange={setVisitPatient}>
                      <SelectTrigger className="bg-slate-50"><SelectValue placeholder="Choose registered patient..." /></SelectTrigger>
                      <SelectContent>
                        {patients.map((p) => (
                          <SelectItem key={p.id} value={p.id}>
                            {p.full_name} ({p.mrn || "VS/000001"} - {p.phone || 'No phone'})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label className="font-bold">Visit Type</Label>
                      <Select value={visitType} onValueChange={setVisitType}>
                        <SelectTrigger className="bg-slate-50"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="walk_in">Walk-in Consultation</SelectItem>
                          <SelectItem value="follow_up">Follow-up Visit</SelectItem>
                          <SelectItem value="emergency">Emergency / Urgent Care</SelectItem>
                          <SelectItem value="antenatal">Antenatal Care</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="font-bold">Chief Complaint / Notes</Label>
                    <Textarea rows={3} placeholder="Describe presenting symptoms or visit reason..." value={complaint} onChange={(e) => setComplaint(e.target.value)} className="bg-slate-50" />
                  </div>

                  <Button className="w-full rounded-xl bg-[#0f766e] hover:bg-teal-800 text-white font-bold h-10 shadow-md" type="submit" disabled={busy || !visitPatient}>
                    {busy ? <Loader2 className="h-4 w-4 animate-spin mr-1.5" /> : null} Open Visit & Send WhatsApp Pass
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="billing" className="mt-6">
            <Card className="rounded-2xl border-slate-200 shadow-sm">
              <CardHeader className="border-b border-slate-100 pb-3">
                <CardTitle className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                  <Receipt className="h-4 w-4 text-[#0f766e]" /> Front Desk Billing & Invoices
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-4">
                  {billing.length === 0 ? (
                    <p className="text-center text-xs text-slate-400 py-8">No pending billing encounters at the moment.</p>
                  ) : (
                    billing.map((e) => {
                      const pat = patientOf(e.hospital_patient_id);
                      const inv = invoices.find((inv) => inv.encounter_id === e.id);
                      return (
                        <div key={e.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-2xl border border-slate-200 bg-slate-50/50 text-xs">
                          <div>
                            <p className="font-extrabold text-slate-900 text-sm">{pat?.full_name ?? "Patient"} <span className="font-mono text-teal-800">({pat?.mrn || "VS/000001"})</span></p>
                            <p className="text-slate-500 mt-0.5">Complaint: <span className="font-medium text-slate-800">{e.chief_complaint || "General Consultation"}</span></p>
                            <p className="text-slate-500 mt-0.5">Bill Amount: <span className="font-bold text-slate-900">{inv ? naira(inv.total_kobo) : "₦0.00"}</span></p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge className="bg-amber-100 text-amber-800 border-amber-200 font-bold">Billing Stage</Badge>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Modal: Patient Medical Chart */}
        <Dialog open={Boolean(selectedPatientForChart)} onOpenChange={(open) => !open && setSelectedPatientForChart(null)}>
          <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto rounded-3xl">
            <DialogHeader>
              <DialogTitle className="text-base font-extrabold">Patient Medical Chart</DialogTitle>
              <DialogDescription className="text-xs">
                {selectedPatientForChart?.full_name} ({selectedPatientForChart?.mrn || "VS/000001"})
              </DialogDescription>
            </DialogHeader>
            {selectedPatientForChart && hospitalId ? (
              <PatientChart patientId={selectedPatientForChart.id} hospitalId={hospitalId} />
            ) : null}
          </DialogContent>
        </Dialog>

        {/* Modal: Patient Wallet */}
        <Dialog open={Boolean(selectedPatientForWallet)} onOpenChange={(open) => !open && setSelectedPatientForWallet(null)}>
          <DialogContent className="max-w-lg rounded-3xl">
            <DialogHeader>
              <DialogTitle className="text-base font-extrabold">Patient Wallet</DialogTitle>
              <DialogDescription className="text-xs">
                {selectedPatientForWallet?.full_name} ({selectedPatientForWallet?.mrn || "VS/000001"})
              </DialogDescription>
            </DialogHeader>
            {selectedPatientForWallet && hospitalId ? (
              <HospitalPatientWallet patientId={selectedPatientForWallet.id} hospitalId={hospitalId} />
            ) : null}
          </DialogContent>
        </Dialog>

        {/* Modal: Family & Dependants Manager */}
        <Dialog open={Boolean(selectedPatientForFamily)} onOpenChange={(open) => !open && setSelectedPatientForFamily(null)}>
          <DialogContent className="max-w-xl rounded-3xl">
            <DialogHeader>
              <DialogTitle className="text-base font-extrabold">Family & Dependant Profiles</DialogTitle>
              <DialogDescription className="text-xs">
                Manage linked household dependants and HMO numbers for {selectedPatientForFamily?.full_name}
              </DialogDescription>
            </DialogHeader>
            {selectedPatientForFamily && hospitalId ? (
              <FamilyManager patientId={selectedPatientForFamily.id} hospitalId={hospitalId} />
            ) : null}
          </DialogContent>
        </Dialog>
      </div>
    </HospitalPortalShell>
  );
}
