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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { PatientChart, ageSex, type ChartPatient } from "@/components/hospital/patient-chart";
import { HospitalPatientWallet } from "@/components/hospital/patient-wallet";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { validateHospitalRegistration } from "@/lib/nhis-billing";
import { PaymentMethodSelector } from "@/components/registration/PaymentMethodSelector";
import { toast } from "sonner";
import { 
  Loader2, 
  UserPlus, 
  Receipt, 
  Search, 
  Users, 
  CalendarDays, 
  ClipboardList, 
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
    ],
  }),
  component: Reception,
});

type Patient = ChartPatient & { email: string | null; payer_type?: string; phone?: string; hmo_provider?: string; hmo_name?: string; hmo_enrollee_id?: string };
type Encounter = {
  id: string; hospital_patient_id: string; stage: Stage; status: string;
  chief_complaint: string | null; visit_type: string; created_at: string; payer_type?: string;
};
type Invoice = {
  id: string; encounter_id: string; status: string; total_kobo: number; amount_paid_kobo: number;
  paystack_reference?: string | null; invoice_kind?: string;
};

function Reception() {
  const ctx = useHospital();
  const { user } = useAuth();
  const hospitalId = ctx.hospital?.id ?? null;
  const hospitalName = ctx.hospital?.name ?? "D-CoRaMed Hospital";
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

  // Dialog States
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
    let patientQuery = supabase.from("hospital_patients").select("id, mrn, full_name, email, phone, gender, date_of_birth, blood_group, allergies, next_of_kin_name, next_of_kin_phone, notes, payer_type, hmo_provider, hmo_name, hmo_enrollee_id").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(200);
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

  const patientOf = (id: string) => patients.find((p) => p.id === id);

  const [hmoNames, setHmoNames] = useState<string[]>([]);
  useEffect(() => {
    if (!hospitalId) return;
    void Promise.all([
      supabase.from("hmos").select("name, is_active").eq("is_active", true).order("name"),
      supabase.from("hospital_hmos").select("name, is_active").eq("hospital_id", hospitalId).eq("is_active", true).order("name"),
    ]).then(([global, local]) => {
      setHmoNames(mergeHmoDirectory(global.data ?? [], local.data ?? []));
    });
  }, [hospitalId]);

  async function registerPatient(ev: React.FormEvent) {
    ev.preventDefault();
    if (!hospitalId) return;
    setBusy(true);
    const { data, error } = await supabase.from("hospital_patients").insert({
      hospital_id: hospitalId,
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
      dependant_hmo_id: form.dependant_hmo_id.trim() || null,
      dependant_authorization_code: form.dependant_auth.trim() || null,
      created_by: user?.id ?? null,
    }).select("id, mrn").maybeSingle();

    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success(`Patient registered with Hospital ID ${data?.mrn ?? ''}`);
    await load();
  }

  async function openVisit(ev: React.FormEvent) {
    ev.preventDefault();
    if (!hospitalId || !visitPatient) return;
    setBusy(true);
    const { error } = await supabase.from("hospital_encounters").insert({
      hospital_id: hospitalId,
      hospital_patient_id: visitPatient,
      chief_complaint: complaint.trim() || null,
      visit_type: visitType,
      opened_by: user?.id ?? null,
    });
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Visit opened successfully at reception.");
    setComplaint("");
    await load();
  }

  const filtered = patients.filter((p) =>
    !query.trim() || `${p.full_name} ${p.mrn} ${p.phone ?? ""}`.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <HospitalPortalShell
      module="private_emr"
      ctx={ctx}
      title="Reception & Front Desk"
      description="Manage patient intake, registration, dependant HMO linkages, and clinic visits."
      allowed={["receptionist", "records_officer", "cashier", "nhis_front_desk"]}
    >
      <div className="space-y-6">
        <div className="bg-[#0f766e] text-white rounded-3xl p-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-teal-200 text-xs font-bold uppercase mb-1">
              <Building2 className="w-4 h-4" /> {hospitalName} • Front Desk
            </div>
            <h1 className="text-2xl font-black">Patient Reception & Dependant Management</h1>
          </div>
          <Button onClick={load} variant="outline" className="bg-teal-800 text-white border-teal-600 text-xs font-bold gap-2">
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </Button>
        </div>

        <Tabs value={tab} onValueChange={setTab} className="space-y-6">
          <TabsList className="bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm flex gap-1">
            <TabsTrigger value="dashboard" className="rounded-xl text-xs font-bold data-[state=active]:bg-[#0f766e] data-[state=active]:text-white">Dashboard</TabsTrigger>
            <TabsTrigger value="register" className="rounded-xl text-xs font-bold data-[state=active]:bg-[#0f766e] data-[state=active]:text-white">Register Patient</TabsTrigger>
            <TabsTrigger value="visits" className="rounded-xl text-xs font-bold data-[state=active]:bg-[#0f766e] data-[state=active]:text-white">Open Visit</TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="mt-5">
            <DepartmentDashboard 
              title="Reception Dashboard" 
              loading={loading} 
              error={loadError} 
              onRetry={() => void load()} 
              metrics={[
                { label: "Patient Directory", count: patients.length, detail: "Registered patients", icon: Users, onOpen: () => setTab("register") },
                { label: "Open Visits Today", count: encounters.length, detail: "Visits active today", icon: CalendarDays, onOpen: () => setTab("visits") },
              ]} 
              tasks={encounters.slice(0, 6).map((e) => ({ 
                id: e.id, 
                title: `${patientOf(e.hospital_patient_id)?.full_name ?? "Patient"} · ${patientOf(e.hospital_patient_id)?.mrn ?? ""}`, 
                detail: e.chief_complaint ?? "Visit open", 
                onOpen: () => { setVisitPatient(e.hospital_patient_id); setTab("visits"); } 
              }))} 
            />
          </TabsContent>

          <TabsContent value="register" className="mt-6 grid gap-6 lg:grid-cols-2">
            <Card className="rounded-2xl border-slate-200 shadow-sm">
              <CardHeader className="border-b border-slate-100 pb-3">
                <CardTitle className="text-sm font-extrabold flex items-center gap-2 text-slate-900">
                  <UserPlus className="h-4 w-4 text-[#0f766e]" /> New Patient Registration
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <form className="space-y-4 text-xs" onSubmit={registerPatient}>
                  <div className="space-y-1.5">
                    <Label className="font-bold">Full Name *</Label>
                    <Input required value={form.full_name} onChange={(e) => setForm({...form, full_name: e.target.value})} className="bg-slate-50" />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label className="font-bold">Phone Number *</Label>
                      <Input required type="tel" value={form.phone} onChange={(e) => setForm({...form, phone: e.target.value})} className="bg-slate-50 font-mono" />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="font-bold">Email Address</Label>
                      <Input type="email" value={form.email} onChange={(e) => setForm({...form, email: e.target.value})} className="bg-slate-50" />
                    </div>
                  </div>

                  <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/50 p-4">
                    <Label className="text-xs font-bold text-slate-900">Payer Type *</Label>
                    <RadioGroup value={form.payer} onValueChange={(payer) => setForm({ ...form, payer })} className="flex gap-4">
                      <div className="flex items-center gap-2"><RadioGroupItem id="p-priv" value="private" /><Label htmlFor="p-priv">Private</Label></div>
                      <div className="flex items-center gap-2"><RadioGroupItem id="p-nhis" value="nhis" /><Label htmlFor="p-nhis">NHIS</Label></div>
                      <div className="flex items-center gap-2"><RadioGroupItem id="p-hmo" value="hmo" /><Label htmlFor="p-hmo">HMO</Label></div>
                    </RadioGroup>
                  </div>

                  {form.payer !== "private" && (
                    <div className="space-y-3 rounded-2xl border border-slate-200 p-4 bg-white">
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div className="space-y-1.5">
                          <Label className="font-bold">HMO Provider</Label>
                          <Select value={form.hmo} onValueChange={(hmo) => setForm({ ...form, hmo })}>
                            <SelectTrigger className="bg-slate-50"><SelectValue placeholder="Select HMO" /></SelectTrigger>
                            <SelectContent>{hmoNames.map((h) => <SelectItem key={h} value={h}>{h}</SelectItem>)}</SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-1.5">
                          <Label className="font-bold">Principal HMO Enrollee ID *</Label>
                          <Input required value={form.enrollee} onChange={(e) => setForm({...form, enrollee: e.target.value})} className="bg-slate-50 font-mono" />
                        </div>
                        <div className="space-y-1.5 sm:col-span-2">
                          <Label className="font-bold text-teal-800">Dependant HMO ID (If registering dependant)</Label>
                          <Input placeholder="e.g. HMO/DEP/00123" value={form.dependant_hmo_id} onChange={(e) => setForm({...form, dependant_hmo_id: e.target.value})} className="bg-teal-50/50 border-teal-200 font-mono" />
                        </div>
                      </div>
                    </div>
                  )}

                  <Button className="w-full bg-[#0f766e] text-white font-bold h-10 rounded-xl" type="submit" disabled={busy}>
                    {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Register Patient"}
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-slate-200 shadow-sm">
              <CardHeader className="border-b border-slate-100 pb-3">
                <CardTitle className="text-sm font-extrabold flex items-center gap-2 text-slate-900">
                  <ClipboardList className="h-4 w-4 text-[#0f766e]" /> Registered Patients ({patients.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-3">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <Input className="pl-9 text-xs" placeholder="Search by name, MRN, or phone..." value={query} onChange={(e) => setQuery(e.target.value)} />
                </div>
                <ul className="max-h-[36rem] divide-y divide-slate-100 overflow-y-auto">
                  {filtered.map((p) => (
                    <li key={p.id} className="py-3 flex items-center justify-between text-xs">
                      <div>
                        <p className="font-extrabold text-slate-900 flex items-center gap-2">
                          {p.full_name}
                          <Badge className="bg-teal-50 text-teal-800 border-teal-200 font-bold">{p.mrn || "VS/000000"}</Badge>
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          HMO: <span className="font-bold text-slate-800">{p.hmo_provider || p.hmo_name || "Private"}</span> · {p.phone || 'No phone'}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Button size="sm" variant="outline" className="h-8 px-2 text-[11px] font-bold" onClick={() => setSelectedPatientForChart(p)}>
                          <FileText className="w-3 h-3 text-[#0f766e] mr-1" /> Chart
                        </Button>
                        <Button size="sm" variant="outline" className="h-8 px-2 text-[11px] font-bold" onClick={() => setSelectedPatientForWallet(p)}>
                          <Wallet className="w-3 h-3 text-teal-700 mr-1" /> Wallet
                        </Button>
                        <Button size="sm" variant="outline" className="h-8 px-2 text-[11px] font-bold" onClick={() => setSelectedPatientForFamily(p)}>
                          <Users2 className="w-3 h-3 text-emerald-700 mr-1" /> Family
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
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
                {selectedPatientForChart?.full_name} ({selectedPatientForChart?.mrn})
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
                {selectedPatientForWallet?.full_name} ({selectedPatientForWallet?.mrn})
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
