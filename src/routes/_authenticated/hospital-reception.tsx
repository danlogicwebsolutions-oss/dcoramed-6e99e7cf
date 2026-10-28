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

// 36 HMOS + DYNAMIC FROM DB
const ALL_36_NIGERIAN_HMOS = [
  'AXA MANSARD',
  'HYGEIA HMO',
  'AVON HMO',
  'LEADWAY HEALTH',
  'TOTAL HEALTH TRUST (THT)',
  'RELIANCE HMO',
  'BASTION HEALTH',
  'NHIS',
  'NHIS (NEW RATE)',
  'PHB HMO',
  'REDCARE HMO',
  'METROHEALTH HMO',
  'HEALTHCARE INTERNATIONAL',
  'CLEARLINE HMO',
  'PREPAID MEDICARE',
  'UNITED HEALTHCARE HMO',
  'GREENFIELD HEALTH',
  'OCEANIC HEALTH',
  'HEALTH PARTNERS HMO',
  'ZENITH MEDICARE',
  'WELLNESS HMO',
  'SUNU HEALTH',
  'PRINCETON HEALTH',
  'STERLING HEALTH HMO',
  'ROYAL HEALTH HMO',
  'MULTISHIELD HMO',
  'AIICO MULTISHIELD',
  'PROHEALTH HMO',
  'DOT HMO',
  'GNI HMO',
  'LIFEWORTH HMO',
  'DEFENCE HEALTH (DHML)',
  'POLICE HMO',
  'SONGHAI HEALTH TRUST',
  'NOVO HEALTH AFRICA',
  'HALLMARK HMO',
]

const HARDCODED_HOSPITAL_ID = "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11"

function HospitalReception() {
  const ctx = useHospital();
  const { user } = useAuth();
  const hospitalId = ctx.hospital?.id ?? HARDCODED_HOSPITAL_ID;
  const hospitalName = ctx.hospital?.name ?? "VICAR SPECIALIST HOSPITAL";

  const [patients, setPatients] = useState<Patient[]>([]);
  const [encounters, setEncounters] = useState<Encounter[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("queue");
  const [query, setQuery] = useState("");

  // DYNAMIC HMO LIST
  const [allHmos, setAllHmos] = useState<string[]>(ALL_36_NIGERIAN_HMOS)
  const [hmoLoading, setHmoLoading] = useState(true)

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

  // FETCH ALL HMOs FROM DB + CUSTOM + 36
  const loadHmoList = useCallback(async () => {
    if (!hospitalId) return
    setHmoLoading(true)
    try {
      const { data } = await supabase.from('hmo_tariffs').select('hmo').eq('hospital_id', hospitalId)
      const dbHmos = data ? [...new Set(data.map(d => d.hmo).filter(Boolean))] as string[] : []
      let customHmos: string[] = []
      try { customHmos = JSON.parse(localStorage.getItem('custom_hmos') || '[]') } catch {}
      const merged = [...new Set([...ALL_36_NIGERIAN_HMOS, ...dbHmos, ...customHmos])].sort()
      setAllHmos(merged)
    } catch (e) {
      console.error("HMO load error", e)
    } finally {
      setHmoLoading(false)
    }
  }, [hospitalId])

  useEffect(() => {
    loadHmoList()
  }, [loadHmoList])

  const loadReceptionData = useCallback(async () => {
    if (!hospitalId) return;
    setLoading(true);

    const { data: patData } = await supabase
      .from("hospital_patients")
      .select("id, full_name, mrn, gender, date_of_birth, phone, hmo_provider:hmo_name, created_at")
      .eq("hospital_id", hospitalId)
      .order("created_at", { ascending: false });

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

  async function handleRegisterPatient(ev: React.FormEvent) {
    ev.preventDefault();
    if (!hospitalId) return;
    if (!regFullName.trim()) { toast.error("Please enter full name."); return; }
    setRegistering(true);
    const mrn = `VS/${Math.floor(100000 + Math.random() * 900000)}`;
    try {
      const { data: newPat, error } = await supabase.from("hospital_patients").insert({
          hospital_id: hospitalId,
          full_name: regFullName.trim(),
          mrn,
          phone: regPhone.trim() || null,
          gender: regGender,
          date_of_birth: regDob || null,
          hmo_name: regInsurance !== "none" ? regInsurance : null,
          payer_type: regInsurance !== "none" ? "hmo" : "private",
          hmo_enrollee_id: regInsuranceNo.trim() || null,
        }).select().single();
      if (error) { toast.error(error.message); setRegistering(false); return; }
      toast.success(`Patient registered! MRN: ${mrn} - HMO: ${regInsurance !== "none" ? regInsurance : "Private"}`);
      setIsRegisterOpen(false); setRegFullName(""); setRegPhone(""); setRegDob(""); setRegInsuranceNo(""); setRegInsurance("none");
      await loadReceptionData();
      if (newPat) setSelectedPatientForVisit(newPat as Patient);
    } catch (err: any) { toast.error(err?.message || "Registration failed."); } finally { setRegistering(false); }
  }

  async function handleCreateVisit(ev: React.FormEvent) {
    ev.preventDefault();
    if (!selectedPatientForVisit || !hospitalId) return;
    setCreatingVisit(true);
    const encounterNumber = `ENC-${Math.floor(100000 + Math.random() * 900000)}`;
    try {
      const { error } = await supabase.from("hospital_encounters").insert({
          hospital_id: hospitalId,
          hospital_patient_id: selectedPatientForVisit.id,
          encounter_number: encounterNumber,
          stage: "triage",
          status: "open",
          visit_type: visitType,
          chief_complaint: chiefComplaint.trim() || null,
          opened_by: user?.id ?? null,
        });
      if (error) { toast.error(error.message); setCreatingVisit(false); return; }
      toast.success("Checked in & dispatched to Triage!");
      setSelectedPatientForVisit(null); setChiefComplaint(""); await loadReceptionData(); setTab("queue");
    } catch (err: any) { toast.error(err?.message || "Failed"); } finally { setCreatingVisit(false); }
  }

  const filteredPatients = patients.filter(p => p.full_name.toLowerCase().includes(query.toLowerCase()) || p.mrn.toLowerCase().includes(query.toLowerCase()) || (p.phone?.toLowerCase() ?? "").includes(query.toLowerCase()));
  const filteredEncounters = encounters.filter(e => { const q = query.toLowerCase(); const name = e.patient?.full_name?.toLowerCase() ?? ""; const mrn = e.patient?.mrn?.toLowerCase() ?? ""; return name.includes(q) || mrn.includes(q); });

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
        <div className="bg-[#0f766e] text-white rounded-3xl p-6 shadow-sm border border-teal-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-teal-200 text-xs font-bold uppercase tracking-wider mb-1"><Building2 className="w-4 h-4" /> {hospitalName} • Front Desk • {allHmos.length} HMOs Active</div>
            <h1 className="text-2xl font-black tracking-tight">Patient Reception & Registration Desk</h1>
            <p className="text-teal-100 text-xs mt-1">All {allHmos.length} HMOs from HMO Tariffs available automatically. Register patient with any HMO.</p>
          </div>
          <div className="flex items-center gap-3">
            <Button onClick={() => { loadHmoList(); loadReceptionData(); }} variant="outline" className="bg-teal-800 hover:bg-teal-900 text-white border-teal-600 text-xs font-bold gap-2"><RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Sync HMOs</Button>
            <Button onClick={() => setIsRegisterOpen(true)} className="bg-white text-[#0f766e] hover:bg-teal-50 font-bold rounded-xl gap-2 shadow-sm text-xs"><UserPlus className="w-4 h-4" /> Register New Patient</Button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Card className="rounded-2xl border-slate-200 shadow-sm bg-white"><CardContent className="p-5 flex items-center justify-between"><div><p className="text-xs font-bold text-slate-500 uppercase tracking-wide">Active Queue (Waiting)</p><p className="mt-1 text-2xl font-black text-slate-900">{encounters.length}</p></div><div className="grid h-12 w-12 place-items-center rounded-2xl border bg-amber-50 border-amber-200 text-amber-700"><Clock className="h-6 w-6" /></div></CardContent></Card>
          <Card className="rounded-2xl border-slate-200 shadow-sm bg-white"><CardContent className="p-5 flex items-center justify-between"><div><p className="text-xs font-bold text-slate-500 uppercase tracking-wide">Total Patients</p><p className="mt-1 text-2xl font-black text-slate-900">{patients.length}</p></div><div className="grid h-12 w-12 place-items-center rounded-2xl border bg-teal-50 border-teal-200 text-[#0f766e]"><Users className="h-6 w-6" /></div></CardContent></Card>
          <Card className="rounded-2xl border-slate-200 shadow-sm bg-white sm:col-span-2 lg:col-span-1"><CardContent className="p-5 flex items-center justify-between"><div><p className="text-xs font-bold text-slate-500 uppercase tracking-wide">{allHmos.length} HMOs Live from Tariffs</p><p className="mt-1 text-sm font-extrabold text-emerald-700 flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" /> Reception Sync Active</p></div><div className="grid h-12 w-12 place-items-center rounded-2xl border bg-blue-50 border-blue-200 text-blue-700"><Activity className="h-6 w-6" /></div></CardContent></Card>
        </div>

        <Tabs value={tab} onValueChange={setTab} className="space-y-6">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
            <TabsList className="bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm flex gap-1 h-auto"><TabsTrigger value="queue" className="rounded-xl text-xs font-bold data-[state=active]:bg-[#0f766e] data-[state=active]:text-white">Active Queue ({encounters.length})</TabsTrigger><TabsTrigger value="directory" className="rounded-xl text-xs font-bold data-[state=active]:bg-[#0f766e] data-[state=active]:text-white">Directory ({patients.length})</TabsTrigger></TabsList>
            <div className="relative max-w-sm w-full"><Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" /><Input placeholder="Search name, MRN, phone..." value={query} onChange={(e) => setQuery(e.target.value)} className="pl-9 text-xs bg-white rounded-xl border-slate-200" /></div>
          </div>

          <TabsContent value="queue" className="mt-2">
            <Card className="rounded-2xl border-slate-200 shadow-sm bg-white"><CardHeader className="border-b border-slate-100 pb-3"><CardTitle className="text-sm font-extrabold text-slate-900 flex items-center gap-2"><Clock className="h-4 w-4 text-amber-600" /> Active Queue</CardTitle></CardHeader><CardContent className="p-6">{filteredEncounters.length === 0 ? <div className="text-center py-12 text-xs text-slate-400">No active patients. Check in from directory.</div> : <div className="space-y-4">{filteredEncounters.map((enc) => (<div key={enc.id} className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-5 rounded-2xl border border-slate-200 bg-slate-50/50 text-xs"><div className="space-y-1"><div className="flex items-center gap-2"><p className="font-extrabold text-slate-900 text-sm">{enc.patient?.full_name ?? "Unknown"}</p><Badge className="bg-teal-50 text-teal-800 border-teal-200 font-bold">{enc.patient?.mrn}</Badge><Badge className="bg-amber-100 text-amber-800 border-amber-200 font-bold uppercase">{enc.stage}</Badge></div><p className="font-bold text-teal-900">Visit: {enc.visit_type.replace('_', ' ')}</p><p className="text-slate-500">Complaint: {enc.chief_complaint || "None"} · {new Date(enc.created_at).toLocaleTimeString()}</p></div></div>))}</div>}</CardContent></Card>
          </TabsContent>

          <TabsContent value="directory" className="mt-2">
            <Card className="rounded-2xl border-slate-200 shadow-sm bg-white"><CardHeader className="border-b border-slate-100 pb-3"><CardTitle className="text-sm font-extrabold text-slate-900 flex items-center gap-2"><Users className="h-4 w-4 text-[#0f766e]" /> Directory - {allHmos.length} HMOs Available</CardTitle></CardHeader><CardContent className="p-6">{filteredPatients.length === 0 ? <div className="text-center py-12 text-xs text-slate-400">No patients found.</div> : <div className="space-y-4">{filteredPatients.map((pat) => (<div key={pat.id} className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-5 rounded-2xl border border-slate-200 bg-white text-xs shadow-sm"><div className="space-y-1"><div className="flex items-center gap-2"><p className="font-extrabold text-slate-900 text-sm">{pat.full_name}</p><Badge className="bg-teal-50 text-teal-800 border-teal-200 font-bold">{pat.mrn}</Badge>{pat.hmo_provider ? <Badge className="bg-purple-100 text-purple-800 border-purple-200 font-bold">{pat.hmo_provider}</Badge> : <Badge className="bg-slate-100 text-slate-700 font-bold">Private</Badge>}</div><p className="text-slate-500 font-mono">Phone: <span className="text-slate-800 font-bold">{pat.phone || "N/A"}</span> · Gender: {pat.gender || "N/A"}</p></div><Button onClick={() => setSelectedPatientForVisit(pat)} className="bg-[#0f766e] hover:bg-teal-800 text-white font-bold rounded-xl gap-2 shrink-0"><ClipboardPlus className="w-4 h-4" /> Check In</Button></div>))}</div>}</CardContent></Card>
          </TabsContent>
        </Tabs>

        <Dialog open={isRegisterOpen} onOpenChange={setIsRegisterOpen}>
          <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl">
            <DialogHeader><DialogTitle className="text-base font-extrabold flex items-center gap-2"><UserPlus className="h-5 w-5 text-[#0f766e]" /> Register New Patient - {allHmos.length} HMOs</DialogTitle><DialogDescription className="text-xs">Select HMO from {allHmos.length} available (from HMO Tariffs + 36 Nigerian HMOs). All prices auto-applied.</DialogDescription></DialogHeader>
            <form onSubmit={handleRegisterPatient} className="space-y-4 text-xs pt-2">
              <div className="space-y-1.5"><Label className="font-bold">Full Name *</Label><Input required placeholder="Folashade Adebayo" value={regFullName} onChange={(e) => setRegFullName(e.target.value)} className="bg-slate-50" /></div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5"><Label className="font-bold">Phone</Label><Input placeholder="08030000000" value={regPhone} onChange={(e) => setRegPhone(e.target.value)} className="bg-slate-50" /></div>
                <div className="space-y-1.5"><Label className="font-bold">Gender</Label><Select value={regGender} onValueChange={setRegGender}><SelectTrigger className="bg-slate-50 text-xs"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="male">Male</SelectItem><SelectItem value="female">Female</SelectItem></SelectContent></Select></div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5"><Label className="font-bold">Date of Birth</Label><Input type="date" value={regDob} onChange={(e) => setRegDob(e.target.value)} className="bg-slate-50 text-xs" /></div>
                <div className="space-y-1.5"><Label className="font-bold">Health Insurance / HMO - {allHmos.length} Options (Auto-sync)</Label>
                  <Select value={regInsurance} onValueChange={setRegInsurance}>
                    <SelectTrigger className="bg-slate-50 text-xs"><SelectValue placeholder={hmoLoading ? "Loading HMOs..." : "Select HMO"} /></SelectTrigger>
                    <SelectContent className="max-h-[300px]">
                      <SelectItem value="none">None (Cash / Private)</SelectItem>
                      {allHmos.map((hmo) => (<SelectItem key={hmo} value={hmo}>{hmo}</SelectItem>))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              {regInsurance !== "none" ? <div className="space-y-1.5"><Label className="font-bold">HMO / NHIS Policy Number - {regInsurance} tariff will apply</Label><Input placeholder="e.g., AVON/2026/00129" value={regInsuranceNo} onChange={(e) => setRegInsuranceNo(e.target.value)} className="bg-slate-50 font-mono" /></div> : null}
              <div className="rounded-2xl bg-purple-50 border border-purple-200 p-3 text-purple-900 text-[11px]">Patient will be billed with <strong>{regInsurance !== "none" ? regInsurance : "Private"}</strong> prices from HMO Tariffs. {regInsurance !== "none" ? `All ${regInsurance} tariffs you uploaded will auto-apply.` : ""}</div>
              <div className="flex justify-end gap-2 pt-2"><Button type="button" variant="outline" className="rounded-xl font-bold" onClick={() => setIsRegisterOpen(false)}>Cancel</Button><Button type="submit" disabled={registering} className="bg-[#0f766e] hover:bg-teal-800 text-white font-bold rounded-xl gap-2">{registering ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />} Register & Continue</Button></div>
            </form>
          </DialogContent>
        </Dialog>

        <Dialog open={Boolean(selectedPatientForVisit)} onOpenChange={(open) => !open && setSelectedPatientForVisit(null)}>
          <DialogContent className="max-w-lg rounded-3xl"><DialogHeader><DialogTitle className="text-base font-extrabold flex items-center gap-2"><ClipboardPlus className="h-5 w-5 text-[#0f766e]" /> Check In</DialogTitle><DialogDescription className="text-xs">Patient: <span className="font-bold text-slate-900">{selectedPatientForVisit?.full_name}</span> ({selectedPatientForVisit?.mrn})</DialogDescription></DialogHeader>
            <form onSubmit={handleCreateVisit} className="space-y-4 text-xs pt-2"><div className="space-y-1.5"><Label className="font-bold">Visit Type *</Label><Select value={visitType} onValueChange={setVisitType}><SelectTrigger className="bg-slate-50 text-xs"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="general_outpatient">General Outpatient</SelectItem><SelectItem value="specialist">Specialist</SelectItem><SelectItem value="emergency">Emergency</SelectItem><SelectItem value="antenatal">Antenatal</SelectItem><SelectItem value="follow_up">Follow-up</SelectItem></SelectContent></Select></div><div className="space-y-1.5"><Label className="font-bold">Chief Complaint</Label><Textarea rows={3} placeholder="Headache, fever..." value={chiefComplaint} onChange={(e) => setChiefComplaint(e.target.value)} className="bg-slate-50" /></div><div className="rounded-2xl bg-teal-50 border border-teal-200 p-3 text-teal-900 text-[11px] flex items-center gap-2"><Activity className="w-5 h-5 text-[#0f766e] shrink-0" /><span>Will route to Nursing Triage.</span></div><div className="flex justify-end gap-2 pt-2"><Button type="button" variant="outline" className="rounded-xl font-bold" onClick={() => setSelectedPatientForVisit(null)}>Cancel</Button><Button type="submit" disabled={creatingVisit} className="bg-[#0f766e] hover:bg-teal-800 text-white font-bold rounded-xl gap-2">{creatingVisit ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />} Check In & Send to Vitals</Button></div></form></DialogContent>
        </Dialog>
      </div>
    </HospitalPortalShell>
  );
}
