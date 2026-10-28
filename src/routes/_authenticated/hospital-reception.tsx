// @ts-nocheck -- schema drift from externally added code; see roadmap
import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { 
  Building2, 
  RefreshCw, 
  Search, 
  UserPlus, 
  Users, 
  ClipboardPlus, 
  CheckCircle2, 
  Clock, 
  Activity, 
  ShieldCheck,
  Phone,
  Loader2,
  Send
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/hospital-reception")({
  head: () => ({
    meta: [
      { title: "Reception & Front Desk — D-Coramed" },
      { name: "description", content: "Hospital reception desk: patient registration, visit check-in, triage dispatch, and front-desk billing." },
      { property: "og:title", content: "Reception & Front Desk — D-Coramed" },
      { property: "og:type", content: "website" },
    ],
  }),
  component: HospitalReception,
});

type Patient = {
  id: string;
  full_name: string;
  mrn: string;
  gender: string | null;
  date_of_birth: string | null;
  phone: string | null;
  hmo_provider: string | null;
  created_at: string;
};

type Encounter = {
  id: string;
  hospital_patient_id: string;
  stage: string;
  status: string;
  visit_type: string;
  chief_complaint: string | null;
  created_at: string;
  patient?: {
    full_name: string;
    mrn: string;
    phone: string | null;
  };
};

function HospitalReception() {
  const ctx = useHospital();
  const { user } = useAuth();
  const hospitalId = ctx.hospital?.id ?? null;
  const hospitalName = ctx.hospital?.name ?? "D-CoRaMed Hospital";

  const [patients, setPatients] = useState<Patient[]>([]);
  const [encounters, setEncounters] = useState<Encounter[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("queue");
  const [query, setQuery] = useState("");

  // New Patient Modal
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [regFullName, setRegFullName] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regGender, setRegGender] = useState("male");
  const [regDob, setRegDob] = useState("");
  const [regInsurance, setRegInsurance] = useState("none");
  const [regInsuranceNo, setRegInsuranceNo] = useState("");
  const [registering, setRegistering] = useState(false);

  // New Visit / Encounter Modal
  const [selectedPatientForVisit, setSelectedPatientForVisit] = useState<Patient | null>(null);
  const [visitType, setVisitType] = useState("general_outpatient");
  const [chiefComplaint, setChiefComplaint] = useState("");
  const [creatingVisit, setCreatingVisit] = useState(false);

  const loadReceptionData = useCallback(async () => {
    if (!hospitalId) return;
    setLoading(true);

    // 1. Load Patients
    const { data: patData } = await supabase
      .from("hospital_patients")
      .select("id, full_name, mrn, gender, date_of_birth, phone, hmo_provider:hmo_name, created_at")
      .eq("hospital_id", hospitalId)
      .order("created_at", { ascending: false });

    // 2. Load Active Encounters (Queue)
    const { data: encData } = await supabase
      .from("hospital_encounters")
      .select(`
        id,
        hospital_patient_id,
        stage,
        status,
        visit_type,
        chief_complaint,
        created_at,
        patient:hospital_patients(full_name, mrn, phone)
      `)
      .eq("hospital_id", hospitalId)
      .eq("status", "open")
      .order("created_at", { ascending: false });

    setLoading(false);
    if (patData) setPatients(patData as Patient[]);
    if (encData) setEncounters(encData as Encounter[]);
  }, [hospitalId]);

  useEffect(() => {
    void loadReceptionData();
  }, [loadReceptionData]);

  // Register New Patient
  async function handleRegisterPatient(ev: React.FormEvent) {
    ev.preventDefault();
    if (!hospitalId) return;

    if (!regFullName.trim()) {
      toast.error("Please enter the patient's full name.");
      return;
    }

    setRegistering(true);
    const mrn = `VS/${Math.floor(100000 + Math.random() * 900000)}`;

    try {
      const { data: newPat, error } = await supabase
        .from("hospital_patients")
        .insert({
          hospital_id: hospitalId,
          full_name: regFullName.trim(),
          mrn,
          phone: regPhone.trim() || null,
          gender: regGender,
          date_of_birth: regDob || null,
          hmo_name: regInsurance !== "none" ? regInsurance : null,
          payer_type: regInsurance !== "none" ? "hmo" : "private",
          hmo_enrollee_id: regInsuranceNo.trim() || null,
        })
        .select()
        .single();

      if (error) {
        toast.error(error.message);
        setRegistering(false);
        return;
      }

      toast.success(`Patient registered successfully! MRN: ${mrn}`);
      setIsRegisterOpen(false);
      setRegFullName("");
      setRegPhone("");
      setRegDob("");
      setRegInsuranceNo("");
      await loadReceptionData();

      // Automatically open check-in modal for this newly registered patient
      if (newPat) {
        setSelectedPatientForVisit(newPat as Patient);
      }
    } catch (err: any) {
      toast.error(err?.message || "Registration failed.");
    } finally {
      setRegistering(false);
    }
  }

  // Create Visit & Dispatch to Triage (Vitals)
  async function handleCreateVisit(ev: React.FormEvent) {
    ev.preventDefault();
    if (!selectedPatientForVisit || !hospitalId) return;

    setCreatingVisit(true);
    const encounterNumber = `ENC-${Math.floor(100000 + Math.random() * 900000)}`;

    try {
      const { error } = await supabase
        .from("hospital_encounters")
        .insert({
          hospital_id: hospitalId,
          hospital_patient_id: selectedPatientForVisit.id,
          encounter_number: encounterNumber,
          stage: "triage", // Sent directly to Nursing Triage Vitals station
          status: "open",
          visit_type: visitType,
          chief_complaint: chiefComplaint.trim() || null,
          opened_by: user?.id ?? null,
        });

      if (error) {
        toast.error(error.message);
        setCreatingVisit(false);
        return;
      }

      toast.success("Patient checked in and dispatched to Triage (Vitals) successfully!");
      setSelectedPatientForVisit(null);
      setChiefComplaint("");
      await loadReceptionData();
      setTab("queue");
    } catch (err: any) {
      toast.error(err?.message || "Failed to check in patient.");
    } finally {
      setCreatingVisit(false);
    }
  }

  const filteredPatients = patients.filter(p => 
    p.full_name.toLowerCase().includes(query.toLowerCase()) || 
    p.mrn.toLowerCase().includes(query.toLowerCase()) ||
    (p.phone?.toLowerCase() ?? "").includes(query.toLowerCase())
  );

  const filteredEncounters = encounters.filter(e => {
    const q = query.toLowerCase();
    const name = e.patient?.full_name?.toLowerCase() ?? "";
    const mrn = e.patient?.mrn?.toLowerCase() ?? "";
    return name.includes(q) || mrn.includes(q);
  });

  return (
    <HospitalPortalShell
      module="private_emr"
      ctx={ctx}
      title="Reception & Front Desk"
      referenceLayout="reception"
      description="Manage patient check-ins, register walk-ins, dispatch patients to vitals, and handle front desk operations."
      allowed={["receptionist", "hospital_admin", "hospital_it", "nurse"]}
    >
      <div className="space-y-6">
        {/* Banner Card */}
        <div className="bg-[#0f766e] text-white rounded-3xl p-6 shadow-sm border border-teal-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-teal-200 text-xs font-bold uppercase tracking-wider mb-1">
              <Building2 className="w-4 h-4" /> {hospitalName} • Front Desk & Reception
            </div>
            <h1 className="text-2xl font-black tracking-tight">Patient Reception & Registration Desk</h1>
            <p className="text-teal-100 text-xs mt-1">
              Register new patients, initiate hospital encounters, and route patients seamlessly to nursing triage.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button onClick={() => setIsRegisterOpen(true)} className="bg-white text-[#0f766e] hover:bg-teal-50 font-bold rounded-xl gap-2 shadow-sm text-xs">
              <UserPlus className="w-4 h-4" /> Register New Patient
            </Button>
            <Button onClick={loadReceptionData} variant="outline" className="bg-teal-800 hover:bg-teal-900 text-white border-teal-600 text-xs font-bold gap-2">
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
            </Button>
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Card className="rounded-2xl border-slate-200 shadow-sm bg-white">
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wide">Active Queue (Waiting)</p>
                <p className="mt-1 text-2xl font-black text-slate-900">{encounters.length}</p>
              </div>
              <div className="grid h-12 w-12 place-items-center rounded-2xl border bg-amber-50 border-amber-200 text-amber-700">
                <Clock className="h-6 w-6" />
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-slate-200 shadow-sm bg-white">
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wide">Total Hospital Patients</p>
                <p className="mt-1 text-2xl font-black text-slate-900">{patients.length}</p>
              </div>
              <div className="grid h-12 w-12 place-items-center rounded-2xl border bg-teal-50 border-teal-200 text-[#0f766e]">
                <Users className="h-6 w-6" />
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-slate-200 shadow-sm bg-white sm:col-span-2 lg:col-span-1">
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wide">Station Status</p>
                <p className="mt-1 text-sm font-extrabold text-emerald-700 flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" /> Fully Operational
                </p>
              </div>
              <div className="grid h-12 w-12 place-items-center rounded-2xl border bg-blue-50 border-blue-200 text-blue-700">
                <Activity className="h-6 w-6" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs & Search */}
        <Tabs value={tab} onValueChange={setTab} className="space-y-6">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
            <TabsList className="bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm flex gap-1 h-auto">
              <TabsTrigger value="queue" className="rounded-xl text-xs font-bold data-[state=active]:bg-[#0f766e] data-[state=active]:text-white">
                Active Queue / Check-ins ({encounters.length})
              </TabsTrigger>
              <TabsTrigger value="directory" className="rounded-xl text-xs font-bold data-[state=active]:bg-[#0f766e] data-[state=active]:text-white">
                Patient Directory ({patients.length})
              </TabsTrigger>
            </TabsList>

            <div className="relative max-w-sm w-full">
              <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <Input 
                placeholder="Search patient name, MRN, or phone..." 
                value={query} 
                onChange={(e) => setQuery(e.target.value)} 
                className="pl-9 text-xs bg-white rounded-xl border-slate-200" 
              />
            </div>
          </div>

          <TabsContent value="queue" className="mt-2">
            <Card className="rounded-2xl border-slate-200 shadow-sm bg-white">
              <CardHeader className="border-b border-slate-100 pb-3">
                <CardTitle className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                  <Clock className="h-4 w-4 text-amber-600" /> Active Encounters & Triage Queue
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                {filteredEncounters.length === 0 ? (
                  <div className="text-center py-12 text-xs text-slate-400">
                    No active patients in the queue. Search patient directory and click "Check In" to start a visit.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredEncounters.map((enc) => (
                      <div key={enc.id} className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-5 rounded-2xl border border-slate-200 bg-slate-50/50 text-xs">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <p className="font-extrabold text-slate-900 text-sm">{enc.patient?.full_name ?? "Unknown Patient"}</p>
                            <Badge className="bg-teal-50 text-teal-800 border-teal-200 font-bold">{enc.patient?.mrn || "VS/000001"}</Badge>
                            <Badge className="bg-amber-100 text-amber-800 border-amber-200 font-bold uppercase">{enc.stage} Stage</Badge>
                          </div>
                          <p className="font-bold text-teal-900 text-xs mt-0.5">Visit Type: {enc.visit_type.replace('_', ' ')}</p>
                          <p className="text-slate-500">
                            Complaint: <span className="text-slate-700">{enc.chief_complaint || "None recorded"}</span> · Checked in: <span className="font-mono">{new Date(enc.created_at).toLocaleTimeString()}</span>
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="directory" className="mt-2">
            <Card className="rounded-2xl border-slate-200 shadow-sm bg-white">
              <CardHeader className="border-b border-slate-100 pb-3">
                <CardTitle className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                  <Users className="h-4 w-4 text-[#0f766e]" /> Hospital Patient Directory
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                {filteredPatients.length === 0 ? (
                  <div className="text-center py-12 text-xs text-slate-400">
                    No patients found. Click "Register New Patient" above to add one.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredPatients.map((pat) => (
                      <div key={pat.id} className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-5 rounded-2xl border border-slate-200 bg-white text-xs shadow-sm">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <p className="font-extrabold text-slate-900 text-sm">{pat.full_name}</p>
                            <Badge className="bg-teal-50 text-teal-800 border-teal-200 font-bold">{pat.mrn}</Badge>
                            {pat.hmo_provider ? (
                              <Badge className="bg-purple-100 text-purple-800 border-purple-200 font-bold">{pat.hmo_provider}</Badge>
                            ) : (
                              <Badge className="bg-slate-100 text-slate-700 font-bold">Cash / Private</Badge>
                            )}
                          </div>
                          <p className="text-slate-500 font-mono">
                            Phone: <span className="text-slate-800 font-bold">{pat.phone || "N/A"}</span> · Gender: <span className="capitalize">{pat.gender || "N/A"}</span>
                          </p>
                        </div>

                        <Button 
                          onClick={() => setSelectedPatientForVisit(pat)}
                          className="bg-[#0f766e] hover:bg-teal-800 text-white font-bold rounded-xl gap-2 shrink-0"
                        >
                          <ClipboardPlus className="w-4 h-4" /> Check In & Dispatch to Vitals
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Modal: Register New Patient */}
        <Dialog open={isRegisterOpen} onOpenChange={setIsRegisterOpen}>
          <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl">
            <DialogHeader>
              <DialogTitle className="text-base font-extrabold flex items-center gap-2">
                <UserPlus className="h-5 w-5 text-[#0f766e]" /> Register New Hospital Patient
              </DialogTitle>
              <DialogDescription className="text-xs">
                Enter the patient's demographic information to generate a Medical Record Number (MRN).
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleRegisterPatient} className="space-y-4 text-xs pt-2">
              <div className="space-y-1.5">
                <Label className="font-bold">Full Name *</Label>
                <Input 
                  required 
                  placeholder="e.g., Folashade Adebayo" 
                  value={regFullName} 
                  onChange={(e) => setRegFullName(e.target.value)} 
                  className="bg-slate-50" 
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="font-bold">Phone Number</Label>
                  <Input 
                    placeholder="08030000000" 
                    value={regPhone} 
                    onChange={(e) => setRegPhone(e.target.value)} 
                    className="bg-slate-50" 
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="font-bold">Gender</Label>
                  <Select value={regGender} onValueChange={setRegGender}>
                    <SelectTrigger className="bg-slate-50 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="font-bold">Date of Birth</Label>
                  <Input 
                    type="date" 
                    value={regDob} 
                    onChange={(e) => setRegDob(e.target.value)} 
                    className="bg-slate-50 text-xs" 
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="font-bold">Health Insurance / HMO</Label>
                  <Select value={regInsurance} onValueChange={setRegInsurance}>
                    <SelectTrigger className="bg-slate-50 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None (Cash / Private)</SelectItem>
                      <SelectItem value="NHIS">NHIS (National Health Insurance)</SelectItem>
                      <SelectItem value="Hygeia HMO">Hygeia HMO</SelectItem>
                      <SelectItem value="Reliance HMO">Reliance HMO</SelectItem>
                      <SelectItem value="Total Health Trust">Total Health Trust (THT)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {regInsurance !== "none" ? (
                <div className="space-y-1.5">
                  <Label className="font-bold">HMO / NHIS Policy Number</Label>
                  <Input 
                    placeholder="e.g., NHIS/ABJ/2026/00129" 
                    value={regInsuranceNo} 
                    onChange={(e) => setRegInsuranceNo(e.target.value)} 
                    className="bg-slate-50 font-mono" 
                  />
                </div>
              ) : null}

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" className="rounded-xl font-bold" onClick={() => setIsRegisterOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={registering} className="bg-[#0f766e] hover:bg-teal-800 text-white font-bold rounded-xl gap-2">
                  {registering ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                  Register & Continue
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        {/* Modal: Check In & Dispatch to Vitals */}
        <Dialog open={Boolean(selectedPatientForVisit)} onOpenChange={(open) => !open && setSelectedPatientForVisit(null)}>
          <DialogContent className="max-w-lg rounded-3xl">
            <DialogHeader>
              <DialogTitle className="text-base font-extrabold flex items-center gap-2">
                <ClipboardPlus className="h-5 w-5 text-[#0f766e]" /> Check In Patient & Dispatch to Vitals
              </DialogTitle>
              <DialogDescription className="text-xs">
                Patient: <span className="font-bold text-slate-900">{selectedPatientForVisit?.full_name}</span> ({selectedPatientForVisit?.mrn})
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleCreateVisit} className="space-y-4 text-xs pt-2">
              <div className="space-y-1.5">
                <Label className="font-bold">Visit Type *</Label>
                <Select value={visitType} onValueChange={setVisitType}>
                  <SelectTrigger className="bg-slate-50 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="general_outpatient">General Outpatient (GOPD)</SelectItem>
                    <SelectItem value="specialist">Specialist Consultation</SelectItem>
                    <SelectItem value="emergency">Emergency / Trauma</SelectItem>
                    <SelectItem value="antenatal">Antenatal Care (ANC)</SelectItem>
                    <SelectItem value="follow_up">Follow-up Review</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className="font-bold">Chief Complaint / Reason for Visit</Label>
                <Textarea 
                  rows={3} 
                  placeholder="e.g., Severe headache and fever for 3 days..." 
                  value={chiefComplaint} 
                  onChange={(e) => setChiefComplaint(e.target.value)} 
                  className="bg-slate-50" 
                />
              </div>

              <div className="rounded-2xl bg-teal-50 border border-teal-200 p-3 text-teal-900 text-[11px] flex items-center gap-2">
                <Activity className="w-5 h-5 text-[#0f766e] shrink-0" />
                <span>Submitting this check-in will immediately route the patient to the <strong>Nursing Triage & Vitals</strong> station.</span>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" className="rounded-xl font-bold" onClick={() => setSelectedPatientForVisit(null)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={creatingVisit} className="bg-[#0f766e] hover:bg-teal-800 text-white font-bold rounded-xl gap-2">
                  {creatingVisit ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  Check In & Send to Vitals
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </HospitalPortalShell>
  );
}
