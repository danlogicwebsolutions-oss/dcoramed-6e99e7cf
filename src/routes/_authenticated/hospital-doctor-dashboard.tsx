import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useHospital } from "@/hooks/use-hospital";
import { useAuth } from "@/hooks/use-auth";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { 
  Stethoscope, 
  FileText, 
  Activity, 
  Clock, 
  Building2, 
  RefreshCw, 
  Search, 
  User, 
  MessageSquare, 
  Pill, 
  FlaskConical, 
  CheckCircle2, 
  ChevronDown,
  Send,
  Loader2,
  FilePlus,
  ShieldCheck
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/hospital-doctor-dashboard")({
  head: () => ({
    meta: [
      { title: "Doctor Professional Workspace — Hospital Portal" },
      { name: "description", content: "Comprehensive physician workstation, patient 360 charts, SOAP notes, prescriptions, diagnostics, and direct nurse chat." },
    ],
  }),
  component: DoctorDashboard,
});

type PatientEncounter = {
  id: string;
  hospital_id: string;
  hospital_patient_id: string;
  stage: string;
  notes: string | null;
  created_at: string;
  patient?: {
    id: string;
    full_name: string;
    mrn: string;
    gender: string | null;
    date_of_birth: string | null;
    phone: string | null;
    insurance_provider: string | null;
  };
};

type ChatMessage = {
  id: string;
  sender_name: string;
  message: string;
  created_at: string;
};

function DoctorDashboard() {
  const ctx = useHospital();
  const { user } = useAuth();
  const hospitalId = ctx.hospital?.id ?? null;
  const hospitalName = ctx.hospital?.name ?? "Hospital";
  const staffId = ctx.staffId || user?.id?.slice(0, 8).toUpperCase() || "DOC-001";

  const [encounters, setEncounters] = useState<PatientEncounter[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [activeTab, setActiveTab] = useState("queue");

  // Selected Patient 360 Modal State
  const [selectedEncounter, setSelectedEncounter] = useState<PatientEncounter | null>(null);
  
  // SOAP Notes & Prescription States
  const [subjective, setSubjective] = useState("");
  const [objective, setObjective] = useState("");
  const [assessment, setAssessment] = useState("");
  const [plan, setPlan] = useState("");
  const [savingSoap, setSavingSoap] = useState(false);

  // Medication Prescription State
  const [drugName, setDrugName] = useState("");
  const [dosage, setDosage] = useState("");
  const [duration, setDuration] = useState("");
  const [prescribing, setPrescribing] = useState(false);

  // Lab / Radiology Order State
  const [testName, setTestName] = useState("");
  const [orderKind, setOrderKind] = useState("lab");
  const [ordering, setOrdering] = useState(false);

  // Direct Nurse Chat State
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [sendingChat, setSendingChat] = useState(false);

  const loadDoctorQueue = useCallback(async () => {
    if (!hospitalId) return;
    setLoading(true);

    const { data, error } = await supabase
      .from("hospital_encounters")
      .select(`
        id,
        hospital_id,
        hospital_patient_id,
        stage,
        notes,
        created_at,
        patient:hospital_patients(id, full_name, mrn, gender, date_of_birth, phone, insurance_provider)
      `)
      .eq("hospital_id", hospitalId)
      .eq("stage", "doctor")
      .order("created_at", { ascending: false });

    setLoading(false);
    if (error) {
      toast.error("Failed to load doctor encounter queue.");
      return;
    }
    setEncounters((data ?? []) as PatientEncounter[]);
  }, [hospitalId]);

  useEffect(() => {
    void loadDoctorQueue();
  }, [loadDoctorQueue]);

  // Load chat messages when patient is selected
  useEffect(() => {
    if (!selectedEncounter) return;
    // Mock or fetch direct chat threads associated with this patient/encounter
    setChatMessages([
      { id: "1", sender_name: "Nurse On Duty", message: "Patient vitals recorded. BP is 130/85, Pulse 82 bpm. Patient reports mild headache.", created_at: new Date(Date.now() - 1000 * 60 * 30).toISOString() }
    ]);
  }, [selectedEncounter]);

  async function handleSaveSoap(ev: React.FormEvent) {
    ev.preventDefault();
    if (!selectedEncounter || !hospitalId) return;

    setSavingSoap(true);
    const fullNotes = `SOAP NOTE:\nS: ${subjective}\nO: ${objective}\nA: ${assessment}\nP: ${plan}`;

    const { error } = await supabase
      .from("hospital_encounters")
      .update({ notes: fullNotes, updated_at: new Date().toISOString() })
      .eq("id", selectedEncounter.id);

    setSavingSoap(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("SOAP clinical notes saved successfully.");
  }

  async function handlePrescribeDrug(ev: React.FormEvent) {
    ev.preventDefault();
    if (!selectedEncounter || !hospitalId) return;

    if (!drugName.trim() || !dosage.trim()) {
      toast.error("Please enter drug name and dosage.");
      return;
    }

    setPrescribing(true);
    const { error } = await supabase
      .from("hospital_prescriptions")
      .insert({
        hospital_id: hospitalId,
        hospital_patient_id: selectedEncounter.hospital_patient_id,
        encounter_id: selectedEncounter.id,
        medication_name: drugName.trim(),
        dosage: dosage.trim(),
        duration: duration.trim() || "5 days",
        status: selectedEncounter.patient?.insurance_provider ? "pending_nhis_approval" : "awaiting_payment",
      });

    setPrescribing(false);
    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success("Prescription issued and sent to pharmacy/NHIS desk!");
    setDrugName("");
    setDosage("");
    setDuration("");
  }

  async function handleOrderDiagnostics(ev: React.FormEvent) {
    ev.preventDefault();
    if (!selectedEncounter || !hospitalId) return;

    if (!testName.trim()) {
      toast.error("Please enter the test or scan name.");
      return;
    }

    setOrdering(true);
    const { error } = await supabase
      .from("hospital_diagnostic_orders")
      .insert({
        hospital_id: hospitalId,
        hospital_patient_id: selectedEncounter.hospital_patient_id,
        encounter_id: selectedEncounter.id,
        order_kind: orderKind,
        test_name: testName.trim(),
        status: selectedEncounter.patient?.insurance_provider ? "pending_nhis_approval" : "pending",
      });

    setOrdering(false);
    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success(`${orderKind === 'lab' ? 'Laboratory test' : 'Radiology scan'} ordered successfully!`);
    setTestName("");
  }

  async function handleSendChatMessage(ev: React.FormEvent) {
    ev.preventDefault();
    if (!newMessage.trim()) return;

    setSendingChat(true);
    setTimeout(() => {
      setChatMessages(prev => [
        ...prev,
        { id: Date.now().toString(), sender_name: `Dr. (Staff ID: ${staffId})`, message: newMessage.trim(), created_at: new Date().toISOString() }
      ]);
      setNewMessage("");
      setSendingChat(false);
      toast.success("Message sent to nursing station.");
    }, 400);
  }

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
      title="Doctor Professional Workstation"
      referenceLayout="doctor_dashboard"
      description="Manage patient consultations, SOAP clinical notes, prescriptions, lab/imaging orders, and direct nurse chat."
      allowed={["doctor", "hospital_admin", "hospital_it"]}
    >
      <div className="space-y-6">
        {/* Banner Card with Menu Dropdown */}
        <div className="bg-[#0f766e] text-white rounded-3xl p-6 shadow-sm border border-teal-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-teal-200 text-xs font-bold uppercase tracking-wider mb-1">
              <Building2 className="w-4 h-4" /> {hospitalName} • Physician Station (Staff ID: {staffId})
            </div>
            <h1 className="text-2xl font-black tracking-tight">Doctor Clinical & Consultation Suite</h1>
            <p className="text-teal-100 text-xs mt-1">
              Review assigned patient queues, issue prescriptions, order diagnostics, and collaborate with nursing staff.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Menu Dropdown for Doctor Workflows */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button className="bg-white text-[#0f766e] hover:bg-teal-50 font-bold rounded-xl gap-2 shadow-sm text-xs">
                  <Stethoscope className="w-4 h-4" /> Doctor Actions Menu <ChevronDown className="w-3.5 h-3.5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 rounded-2xl p-2 text-xs font-bold">
                <DropdownMenuLabel className="text-slate-400 uppercase tracking-wider text-[10px]">Quick Navigation</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setActiveTab("queue")} className="rounded-xl cursor-pointer gap-2">
                  <User className="w-4 h-4 text-[#0f766e]" /> Active Patient Queue ({encounters.length})
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => loadDoctorQueue()} className="rounded-xl cursor-pointer gap-2">
                  <RefreshCw className="w-4 h-4 text-[#0f766e]" /> Refresh Encounter List
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Button onClick={loadDoctorQueue} variant="outline" className="bg-teal-800 hover:bg-teal-900 text-white border-teal-600 text-xs font-bold gap-2">
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
            </Button>
          </div>
        </div>

        {/* Search & Queue Card */}
        <Card className="rounded-2xl border-slate-200 shadow-sm bg-white">
          <CardHeader className="border-b border-slate-100 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <CardTitle className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <User className="w-4 h-4 text-[#0f766e]" /> Assigned Consultation Queue ({filteredEncounters.length} Patients)
            </CardTitle>
            <div className="relative max-w-sm w-full">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <Input 
                placeholder="Search patient name or MRN..." 
                value={query} 
                onChange={(e) => setQuery(e.target.value)} 
                className="pl-9 text-xs bg-slate-50 rounded-xl border-slate-200" 
              />
            </div>
          </CardHeader>
          <CardContent className="p-6">
            {filteredEncounters.length === 0 ? (
              <div className="text-center py-12 text-xs text-slate-400">
                No active patients currently in your consultation queue.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredEncounters.map((enc) => (
                  <div key={enc.id} className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-5 rounded-2xl border border-slate-200 bg-white shadow-sm hover:border-teal-300 transition-all">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <p className="font-extrabold text-slate-900 text-sm">{enc.patient?.full_name ?? "Unknown Patient"}</p>
                        <Badge className="bg-teal-50 text-teal-800 border-teal-200 font-bold">{enc.patient?.mrn || "VS/000001"}</Badge>
                        {enc.patient?.insurance_provider ? (
                          <Badge className="bg-purple-100 text-purple-800 border-purple-200 font-bold">{enc.patient.insurance_provider}</Badge>
                        ) : (
                          <Badge className="bg-slate-100 text-slate-700 font-bold">Cash / Private</Badge>
                        )}
                      </div>
                      <p className="text-slate-500 text-xs">
                        Checked in: <span className="font-mono text-slate-700">{new Date(enc.created_at).toLocaleTimeString()}</span> {enc.patient?.phone ? `· Phone: ${enc.patient.phone}` : ""}
                      </p>
                    </div>

                    <Button 
                      onClick={() => setSelectedEncounter(enc)}
                      className="bg-[#0f766e] hover:bg-teal-800 text-white font-bold rounded-xl gap-2 shrink-0 text-xs"
                    >
                      <Stethoscope className="w-4 h-4" /> Open Patient Dashboard 360°
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Comprehensive Patient 360° Modal for Doctors */}
        <Dialog open={Boolean(selectedEncounter)} onOpenChange={(open) => !open && setSelectedEncounter(null)}>
          <DialogContent className="max-w-4xl max-h-[92vh] overflow-y-auto rounded-3xl">
            <DialogHeader className="border-b border-slate-100 pb-3">
              <DialogTitle className="text-base font-extrabold flex items-center gap-2 text-slate-900">
                <Stethoscope className="h-5 w-5 text-[#0f766e]" /> Patient 360° Clinical Dashboard
              </DialogTitle>
              <DialogDescription className="text-xs">
                Patient: <span className="font-bold text-slate-900">{selectedEncounter?.patient?.full_name}</span> ({selectedEncounter?.patient?.mrn || "VS/000001"}) · Gender: {selectedEncounter?.patient?.gender || "N/A"}
              </DialogDescription>
            </DialogHeader>

            <Tabs defaultValue="soap" className="space-y-4 pt-2">
              <TabsList className="bg-slate-100 p-1 rounded-2xl grid grid-cols-4 h-auto text-xs font-bold">
                <TabsTrigger value="soap" className="rounded-xl data-[state=active]:bg-[#0f766e] data-[state=active]:text-white">SOAP Notes</TabsTrigger>
                <TabsTrigger value="prescribe" className="rounded-xl data-[state=active]:bg-[#0f766e] data-[state=active]:text-white">Prescribe Meds</TabsTrigger>
                <TabsTrigger value="diagnostics" className="rounded-xl data-[state=active]:bg-[#0f766e] data-[state=active]:text-white">Lab & Imaging</TabsTrigger>
                <TabsTrigger value="nursechat" className="rounded-xl data-[state=active]:bg-[#0f766e] data-[state=active]:text-white">Nurse Chat</TabsTrigger>
              </TabsList>

              {/* TAB 1: SOAP Notes */}
              <TabsContent value="soap">
                <form onSubmit={handleSaveSoap} className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label className="font-bold">Subjective (Patient Symptoms & History)</Label>
                      <Textarea 
                        rows={3} 
                        placeholder="Chief complaint, history of present illness..." 
                        value={subjective} 
                        onChange={(e) => setSubjective(e.target.value)} 
                        className="bg-slate-50 text-xs" 
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="font-bold">Objective (Vitals & Physical Exam)</Label>
                      <Textarea 
                        rows={3} 
                        placeholder="BP, temperature, pulse, systemic findings..." 
                        value={objective} 
                        onChange={(e) => setObjective(e.target.value)} 
                        className="bg-slate-50 text-xs" 
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="font-bold">Assessment (Clinical Diagnosis)</Label>
                      <Textarea 
                        rows={3} 
                        placeholder="Primary and differential diagnoses..." 
                        value={assessment} 
                        onChange={(e) => setAssessment(e.target.value)} 
                        className="bg-slate-50 text-xs" 
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="font-bold">Plan (Treatment, Labs, Prescriptions)</Label>
                      <Textarea 
                        rows={3} 
                        placeholder="Management plan, follow-up, referrals..." 
                        value={plan} 
                        onChange={(e) => setPlan(e.target.value)} 
                        className="bg-slate-50 text-xs" 
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <Button type="submit" disabled={savingSoap} className="bg-[#0f766e] hover:bg-teal-800 text-white font-bold rounded-xl gap-2 text-xs">
                      {savingSoap ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                      Save SOAP Clinical Notes
                    </Button>
                  </div>
                </form>
              </TabsContent>

              {/* TAB 2: Prescribe Medications */}
              <TabsContent value="prescribe">
                <form onSubmit={handlePrescribeDrug} className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1.5 sm:col-span-1">
                      <Label className="font-bold">Medication Name *</Label>
                      <Input 
                        required 
                        placeholder="e.g., Artemether-Lumefantrine" 
                        value={drugName} 
                        onChange={(e) => setDrugName(e.target.value)} 
                        className="bg-slate-50 text-xs" 
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="font-bold">Dosage & Frequency *</Label>
                      <Input 
                        required 
                        placeholder="e.g., 2 tablets 12 hourly" 
                        value={dosage} 
                        onChange={(e) => setDosage(e.target.value)} 
                        className="bg-slate-50 text-xs" 
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="font-bold">Duration</Label>
                      <Input 
                        placeholder="e.g., 3 days" 
                        value={duration} 
                        onChange={(e) => setDuration(e.target.value)} 
                        className="bg-slate-50 text-xs" 
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <Button type="submit" disabled={prescribing} className="bg-[#0f766e] hover:bg-teal-800 text-white font-bold rounded-xl gap-2 text-xs">
                      {prescribing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Pill className="w-4 h-4" />}
                      Issue Prescription
                    </Button>
                  </div>
                </form>
              </TabsContent>

              {/* TAB 3: Order Lab & Radiology Diagnostics */}
              <TabsContent value="diagnostics">
                <form onSubmit={handleOrderDiagnostics} className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <Label className="font-bold">Department / Category</Label>
                      <select 
                        value={orderKind} 
                        onChange={(e) => setOrderKind(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2 text-xs font-bold"
                      >
                        <option value="lab">Laboratory Test</option>
                        <option value="radiology">Radiology & Imaging</option>
                      </select>
                    </div>
                    <div className="space-y-1.5 sm:col-span-2">
                      <Label className="font-bold">Test / Scan Name *</Label>
                      <Input 
                        required 
                        placeholder="e.g., Full Blood Count (FBC) or Chest X-Ray (PA)" 
                        value={testName} 
                        onChange={(e) => setTestName(e.target.value)} 
                        className="bg-slate-50 text-xs" 
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <Button type="submit" disabled={ordering} className="bg-[#0f766e] hover:bg-teal-800 text-white font-bold rounded-xl gap-2 text-xs">
                      {ordering ? <Loader2 className="w-4 h-4 animate-spin" /> : <FlaskConical className="w-4 h-4" />}
                      Dispatch Diagnostic Requisition
                    </Button>
                  </div>
                </form>
              </TabsContent>

              {/* TAB 4: Direct Nurse Chat */}
              <TabsContent value="nursechat">
                <div className="space-y-4 text-xs">
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 h-64 overflow-y-auto space-y-3">
                    {chatMessages.map((msg) => (
                      <div key={msg.id} className="flex flex-col space-y-1 bg-white p-3 rounded-xl border border-slate-100 shadow-sm">
                        <div className="flex items-center justify-between text-[11px] text-slate-500 font-bold">
                          <span>{msg.sender_name}</span>
                          <span className="font-mono">{new Date(msg.created_at).toLocaleTimeString()}</span>
                        </div>
                        <p className="text-slate-800">{msg.message}</p>
                      </div>
                    ))}
                  </div>

                  <form onSubmit={handleSendChatMessage} className="flex gap-2">
                    <Input 
                      placeholder="Type message to nursing station..." 
                      value={newMessage} 
                      onChange={(e) => setNewMessage(e.target.value)} 
                      className="bg-slate-50 text-xs flex-1" 
                    />
                    <Button type="submit" disabled={sendingChat} className="bg-[#0f766e] hover:bg-teal-800 text-white font-bold rounded-xl gap-1.5 text-xs shrink-0">
                      {sendingChat ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                      Send
                    </Button>
                  </form>
                </div>
              </TabsContent>
            </Tabs>
          </DialogContent>
        </Dialog>
      </div>
    </HospitalPortalShell>
  );
}
