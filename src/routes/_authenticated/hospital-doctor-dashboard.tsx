import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useHospital } from "@/hooks/use-hospital";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Pill, Syringe, Activity, Bed, Wind, Stethoscope, SendHorizontal, RefreshCw, User, Plus, Edit3, Save, Clock, HeartPulse, Users, ChevronDown, X, Search, Check } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const Route = createFileRoute("/_authenticated/hospital-doctor")({
  component: DoctorStation,
});

type EncounterRow = {
  id: string;
  chief_complaint: string | null;
  created_at: string;
  patient: { full_name: string; mrn: string; hospital_file_number?: string; gender: string | null; date_of_birth: string | null; phone?: string | null } | null;
};

const MEDICATION_TYPES = [
  { value: "iv", label: "IV - Intravenous", icon: "💉", color: "bg-blue-100 text-blue-700 border-blue-200", dept: "injection" },
  { value: "im", label: "IM - Intramuscular", icon: "💉", color: "bg-purple-100 text-purple-700 border-purple-200", dept: "injection" },
  { value: "infusion", label: "Infusion / Drip", icon: "🩸", color: "bg-red-100 text-red-700 border-red-200", dept: "injection" },
  { value: "sc", label: "SC - Subcutaneous", icon: "💉", color: "bg-amber-100 text-amber-700 border-amber-200", dept: "injection" },
  { value: "oral", label: "Oral - Tablets/Syrup", icon: "💊", color: "bg-green-100 text-green-700 border-green-200", dept: "pharmacy" },
  { value: "nebulization", label: "Nebulization", icon: "🌬️", color: "bg-teal-100 text-teal-700 border-teal-200", dept: "oxygen" },
  { value: "topical", label: "Topical / Cream", icon: "🧴", color: "bg-orange-100 text-orange-700 border-orange-200", dept: "pharmacy" },
  { value: "iv_bolus", label: "IV Bolus", icon: "💧", color: "bg-sky-100 text-sky-700 border-sky-200", dept: "injection" },
  { value: "eye_drop", label: "Eye/Ear Drops", icon: "👁️", color: "bg-indigo-100 text-indigo-700 border-indigo-200", dept: "pharmacy" },
];

const OXYGEN_MODES = [
  { value: "nasal_cannula", label: "Nasal Cannula" },
  { value: "face_mask", label: "Simple Face Mask" },
  { value: "non_rebreather", label: "Non-Rebreather" },
  { value: "venturi", label: "Venturi Mask" },
  { value: "high_flow", label: "High Flow Nasal" },
  { value: "cpap", label: "CPAP" },
];

const WARDS = ["Male Ward", "Female Ward", "Children Ward", "Maternity", "ICU", "Emergency", "Private Ward"];

function MedicationTypeDropdown({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", h); return () => document.removeEventListener("mousedown", h);
  }, []);
  const selected = MEDICATION_TYPES.find(t => t.value === value);
  return (
    <div ref={ref} className="relative">
      <div onClick={() => setOpen(!open)} className={`flex items-center justify-between h-[46px] px-4 rounded-2xl border-2 cursor-pointer bg-white hover:border-teal-200 transition ${open ? "border-teal-300 ring-4 ring-teal-50" : "border-slate-200"} ${selected ? selected.color : ""}`}>
        <span className="text-[13px] font-bold flex items-center gap-2">{selected ? <>{selected.icon} {selected.label} <span className="text-[10px] opacity-70">→ {selected.dept.toUpperCase()}</span></> : "Select medication type..."}</span>
        <ChevronDown size={14} className={`${open ? "rotate-180" : ""} transition`} />
      </div>
      {open && (
        <div className="absolute z-50 top-[105%] left-0 right-0 bg-white rounded-2xl border shadow-[0_16px_40px_rgba(0,0,0,0.12)] overflow-hidden max-h-[320px] overflow-y-auto">
          {MEDICATION_TYPES.map(t => (
            <button key={t.value} onClick={() => { onChange(t.value); setOpen(false); }} className={`w-full text-left px-4 py-3 flex items-center justify-between hover:bg-slate-50 border-b last:border-0 ${value === t.value ? "bg-teal-50" : ""}`}>
              <span className="text-[13px] font-bold flex items-center gap-2">{t.icon} {t.label}</span>
              <span className={`text-[9px] px-2 py-1 rounded-full font-black border ${t.color}`}>{t.dept.toUpperCase()}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function DoctorStation() {
  const { hospital } = useHospital();
  const hospitalId = hospital?.id ?? null;
  const hospitalName = hospital?.name ?? "VICAR SPECIALIST HOSPITAL";
  const [encounters, setEncounters] = useState<EncounterRow[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [tab, setTab] = useState("dashboard");
  const [loading, setLoading] = useState(true);
  const [admittedPatients, setAdmittedPatients] = useState<any[]>([]);

  // Prescription state
  const [medType, setMedType] = useState("");
  const [drugName, setDrugName] = useState("");
  const [dosage, setDosage] = useState("");
  const [frequency, setFrequency] = useState("");
  const [duration, setDuration] = useState("");
  const [instructions, setInstructions] = useState("");
  const [busy, setBusy] = useState(false);

  // Admission state
  const [admitWard, setAdmitWard] = useState("");
  const [admitReason, setAdmitReason] = useState("");
  const [admitBed, setAdmitBed] = useState("");

  // Oxygen state
  const [o2Mode, setO2Mode] = useState("");
  const [o2Flow, setO2Flow] = useState("");
  const [o2Duration, setO2Duration] = useState("");
  const [o2Reason, setO2Reason] = useState("");

  const load = useCallback(async () => {
    if (!hospitalId) return;
    setLoading(true);
    const { data } = await supabase.from("hospital_encounters").select("id, chief_complaint, created_at, patient:hospital_patients(full_name, mrn, hospital_file_number, gender, date_of_birth, phone)").eq("hospital_id", hospitalId).eq("status", "open").eq("stage", "doctor").order("created_at");
    setEncounters((data ?? []) as any);
    
    const { data: admitted } = await supabase.from("hospital_admissions").select("*, patient:hospital_patients(full_name, mrn, hospital_file_number, gender, phone)").eq("hospital_id", hospitalId).eq("status", "admitted").order("created_at", { ascending: false });
    setAdmittedPatients(admitted ?? []);
    setLoading(false);
  }, [hospitalId]);

  useEffect(() => { void load(); }, [load]);

  const selected = encounters.find(e => e.id === selectedId) || null;

  const handlePrescribe = async () => {
    if (!selectedId || !hospitalId || !drugName || !medType) { toast.error("Select patient, drug name and medication type"); return; }
    setBusy(true);
    try {
      const medInfo = MEDICATION_TYPES.find(t => t.value === medType);
      const payload = {
        hospital_id: hospitalId,
        encounter_id: selectedId,
        medication_type: medType,
        drug_name: drugName,
        dosage,
        frequency,
        duration,
        instructions,
        department: medInfo?.dept || "injection",
        status: "pending",
      };
      
      const { error } = await supabase.from("hospital_medication_orders").insert(payload as any);
      if (error) {
        const { error: err2 } = await supabase.from("hospital_injections").insert({
          hospital_id: hospitalId,
          encounter_id: selectedId,
          patient_name: selected?.patient?.full_name,
          mrn: selected?.patient?.mrn,
          injection_type: `${medInfo?.label}: ${drugName}`,
          dosage: `${dosage} ${frequency} x ${duration}`,
          status: "active",
          start_date: new Date().toISOString(),
          end_date: new Date(Date.now() + 5*86400000).toISOString(),
          total_cost: 10000,
          amount_paid: 0,
        } as any);
        if (err2) throw err2;
      }

      toast.success(`✅ ${drugName} (${medInfo?.label}) → ${medInfo?.dept.toUpperCase()} department`);
      setDrugName(""); setDosage(""); setFrequency(""); setDuration(""); setInstructions(""); setMedType("");
    } catch (e: any) { toast.error(e.message); }
    setBusy(false);
  };

  const handleAdmit = async () => {
    if (!selectedId || !hospitalId || !admitWard || !admitReason) { toast.error("Select ward and reason"); return; }
    setBusy(true);
    try {
      const { error } = await supabase.from("hospital_admissions").insert({
        hospital_id: hospitalId,
        encounter_id: selectedId,
        ward: admitWard,
        bed_number: admitBed,
        reason: admitReason,
        status: "admitted",
        admitted_at: new Date().toISOString(),
      } as any);
      if (error) throw error;
      toast.success(`🏥 Patient admitted to ${admitWard} → Admission List`);
      setAdmitWard(""); setAdmitReason(""); setAdmitBed("");
      void load();
    } catch (e: any) { toast.error(e.message); }
    setBusy(false);
  };

  const handleOxygen = async () => {
    if (!selectedId || !hospitalId || !o2Mode || !o2Flow) { toast.error("Select O2 mode and flow"); return; }
    setBusy(true);
    try {
      const { error } = await supabase.from("hospital_oxygen_orders").insert({
        hospital_id: hospitalId,
        encounter_id: selectedId,
        mode: o2Mode,
        flow_rate: o2Flow,
        duration: o2Duration,
        reason: o2Reason,
        status: "active",
      } as any);
      if (error) {
        await supabase.from("hospital_injections").insert({
          hospital_id: hospitalId,
          encounter_id: selectedId,
          patient_name: selected?.patient?.full_name,
          mrn: selected?.patient?.mrn,
          injection_type: `Oxygen: ${o2Mode} ${o2Flow}L/min`,
          status: "active",
          start_date: new Date().toISOString(),
          end_date: new Date().toISOString(),
          total_cost: 5000,
          amount_paid: 0,
        } as any);
      }
      toast.success(`💨 Oxygen ${o2Mode} ${o2Flow}L/min → OXYGEN department`);
      setO2Mode(""); setO2Flow(""); setO2Duration(""); setO2Reason("");
    } catch (e: any) { toast.error(e.message); }
    setBusy(false);
  };

  return (
    <div className="space-y-4">
      <div className="bg-gradient-to-r from-[#0f4c3f] to-[#0f766e] text-white rounded-2xl p-5">
        <div className="flex justify-between"><div><p className="text-[11px] font-bold tracking-widest opacity-70">{hospitalName} • DOCTOR</p><h1 className="text-xl font-black mt-1">Doctor Workstation</h1><p className="text-xs opacity-80 mt-1">Prescribe with type → Admit → Oxygen → Ward Round</p></div><Button onClick={load} variant="outline" className="bg-white/10 border-white/20 text-white h-8 text-xs"><RefreshCw className={`w-3 h-3 mr-1 ${loading?'animate-spin':''}`}/>Refresh</Button></div>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="bg-white border p-1 rounded-xl h-auto flex gap-1 overflow-x-auto"><TabsTrigger value="dashboard" className="text-[11px] rounded-lg data-[state=active]:bg-[#0f766e] data-[state=active]:text-white whitespace-nowrap">Dashboard ({encounters.length})</TabsTrigger><TabsTrigger value="prescribe" className="text-[11px] rounded-lg data-[state=active]:bg-[#0f766e] data-[state=active]:text-white">Prescribe Drugs + Type</TabsTrigger><TabsTrigger value="admit" className="text-[11px] rounded-lg data-[state=active]:bg-[#0f766e] data-[state=active]:text-white">Admit Patient</TabsTrigger><TabsTrigger value="oxygen" className="text-[11px] rounded-lg data-[state=active]:bg-[#0f766e] data-[state=active]:text-white">Oxygen Rx</TabsTrigger><TabsTrigger value="ward" className="text-[11px] rounded-lg data-[state=active]:bg-[#0f766e] data-[state=active]:text-white">Ward Round - Admitted ({admittedPatients.length})</TabsTrigger></TabsList>

        <TabsContent value="dashboard" className="space-y-3 mt-4">
          <div className="grid grid-cols-3 gap-3"><Card className="rounded-xl"><CardContent className="p-3"><p className="text-[10px] text-slate-400 font-bold uppercase">Waiting Doctor</p><p className="text-xl font-black">{encounters.length}</p></CardContent></Card><Card className="rounded-xl"><CardContent className="p-3"><p className="text-[10px] text-slate-400 font-bold uppercase">Admitted</p><p className="text-xl font-black">{admittedPatients.length}</p></CardContent></Card><Card className="rounded-xl"><CardContent className="p-3"><p className="text-[10px] text-slate-400 font-bold uppercase">Today</p><p className="text-xl font-black">{encounters.filter(e=>new Date(e.created_at).toDateString()===new Date().toDateString()).length}</p></CardContent></Card></div>
          <Card className="rounded-xl"><CardHeader className="pb-2"><CardTitle className="text-xs font-black">Patients waiting for doctor • Click to select</CardTitle></CardHeader><CardContent className="space-y-2">{encounters.length===0?<p className="text-xs text-slate-400">No patients</p>:encounters.map(e=><div key={e.id} onClick={()=>{ setSelectedId(e.id); setTab("prescribe"); }} className={`p-3 rounded-xl border cursor-pointer flex justify-between ${selectedId===e.id ? "bg-teal-50 border-teal-200" : "hover:bg-slate-50"}`}><div><p className="text-[13px] font-bold">{e.patient?.full_name} • {e.patient?.mrn}</p><p className="text-[11px] text-slate-500">{e.chief_complaint || "—"}</p></div><Badge className="bg-amber-500 text-white text-[10px] h-fit">DOCTOR</Badge></div>)}</CardContent></Card>
        </TabsContent>

        <TabsContent value="prescribe" className="space-y-4 mt-4">
          <Card className="rounded-2xl border-2 border-teal-100 shadow-sm"><CardHeader className="bg-gradient-to-r from-teal-50 to-white rounded-t-2xl"><CardTitle className="text-sm font-black flex items-center gap-2"><Pill size={16} className="text-teal-600"/>Prescribe Medication with Type • Drops to correct department</CardTitle><p className="text-[11px] text-slate-500 mt-1">Select type: IV/IM/Infusion → Injection & IV, Oral → Pharmacy, Nebulization → Oxygen</p></CardHeader><CardContent className="p-5 space-y-4">
            <div className="bg-amber-50 border border-amber-100 rounded-xl p-3 flex items-center gap-2"><User size={14}/><p className="text-[12px] font-bold">{selected ? `${selected.patient?.full_name} • ${selected.patient?.mrn} • ${selected.chief_complaint}` : "No patient selected - Go to Dashboard and select"}</p></div>
            <div><Label className="text-[11px] font-black uppercase">Medication Type * (Dropdown to select dept)</Label><div className="mt-2"><MedicationTypeDropdown value={medType} onChange={setMedType}/></div>{medType && <p className="text-[10px] text-slate-500 mt-2">Will drop in: <span className="font-black text-teal-700">{MEDICATION_TYPES.find(t=>t.value===medType)?.dept.toUpperCase()}</span> department</p>}</div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3"><div><Label className="text-[11px] font-black uppercase">Drug Name *</Label><Input value={drugName} onChange={e=>setDrugName(e.target.value)} placeholder="e.g. Ceftriaxone, Paracetamol" className="mt-1 h-11 rounded-xl"/></div><div><Label className="text-[11px] font-black uppercase">Dosage</Label><Input value={dosage} onChange={e=>setDosage(e.target.value)} placeholder="e.g. 1g, 500mg" className="mt-1 h-11 rounded-xl"/></div></div>
            <div className="grid grid-cols-3 gap-3"><div><Label className="text-[11px] font-black uppercase">Frequency</Label><Input value={frequency} onChange={e=>setFrequency(e.target.value)} placeholder="BD, TDS, QDS" className="mt-1 h-11 rounded-xl"/></div><div><Label className="text-[11px] font-black uppercase">Duration</Label><Input value={duration} onChange={e=>setDuration(e.target.value)} placeholder="5 days, 3/7" className="mt-1 h-11 rounded-xl"/></div><div><Label className="text-[11px] font-black uppercase">Instructions</Label><Input value={instructions} onChange={e=>setInstructions(e.target.value)} placeholder="After food" className="mt-1 h-11 rounded-xl"/></div></div>
            <Button onClick={handlePrescribe} disabled={busy || !selectedId} className="w-full h-12 rounded-xl bg-[#0f766e] font-black text-sm"><SendHorizontal className="w-4 h-4 mr-2"/>{busy ? "Prescribing..." : medType ? `Prescribe → ${MEDICATION_TYPES.find(t=>t.value===medType)?.dept.toUpperCase()}` : "Prescribe Drug"}</Button>
          </CardContent></Card>
        </TabsContent>

        <TabsContent value="admit" className="space-y-4 mt-4">
          <Card className="rounded-2xl border-2 border-blue-100"><CardHeader className="bg-blue-50/50"><CardTitle className="text-sm font-black flex items-center gap-2"><Bed size={16} className="text-blue-600"/>Admit Patient • Will drop in Admission List</CardTitle></CardHeader><CardContent className="p-5 space-y-4">
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-3"><p className="text-[12px] font-bold">{selected ? `${selected.patient?.full_name} • ${selected.patient?.mrn}` : "Select patient from Dashboard"}</p></div>
            <div className="grid grid-cols-2 gap-3"><div><Label className="text-[11px] font-black uppercase">Ward *</Label><div className="grid grid-cols-2 gap-2 mt-2">{WARDS.map(w=><button key={w} onClick={()=>setAdmitWard(w)} className={`text-[11px] font-bold p-2.5 rounded-xl border ${admitWard===w ? "bg-blue-600 text-white border-blue-600" : "bg-white border-slate-200"}`}>{w}</button>)}</div></div><div><Label className="text-[11px] font-black uppercase">Bed No</Label><Input value={admitBed} onChange={e=>setAdmitBed(e.target.value)} placeholder="Bed 12" className="mt-2 h-11 rounded-xl"/><Label className="text-[11px] font-black uppercase mt-3 block">Reason for Admission *</Label><Textarea value={admitReason} onChange={e=>setAdmitReason(e.target.value)} placeholder="Severe malaria, for observation..." rows={4} className="mt-2 rounded-xl"/></div></div>
            <Button onClick={handleAdmit} disabled={busy || !selectedId} className="w-full h-12 rounded-xl bg-blue-600 font-black"><Bed className="w-4 h-4 mr-2"/>Admit to {admitWard || "Ward"} → Admission List</Button>
          </CardContent></Card>
        </TabsContent>

        <TabsContent value="oxygen" className="space-y-4 mt-4">
          <Card className="rounded-2xl border-2 border-sky-100"><CardHeader className="bg-sky-50/50"><CardTitle className="text-sm font-black flex items-center gap-2"><Wind size={16} className="text-sky-600"/>Full Oxygen Prescription</CardTitle><p className="text-[11px] text-slate-500">Prescribe O2 → Drops in Oxygen department</p></CardHeader><CardContent className="p-5 space-y-4">
            <div className="bg-sky-50 border border-sky-100 rounded-xl p-3"><p className="text-[12px] font-bold">{selected ? `${selected.patient?.full_name} • ${selected.patient?.mrn}` : "Select patient"}</p></div>
            <div><Label className="text-[11px] font-black uppercase">Oxygen Mode *</Label><div className="grid grid-cols-3 gap-2 mt-2">{OXYGEN_MODES.map(m=><button key={m.value} onClick={()=>setO2Mode(m.value)} className={`text-[11px] font-bold p-2.5 rounded-xl border ${o2Mode===m.value ? "bg-sky-600 text-white border-sky-600" : "bg-white border-slate-200"}`}>{m.label}</button>)}</div></div>
            <div className="grid grid-cols-3 gap-3"><div><Label className="text-[11px] font-black uppercase">Flow Rate (L/min) *</Label><Input value={o2Flow} onChange={e=>setO2Flow(e.target.value)} placeholder="2, 4, 6, 15" className="mt-1 h-11 rounded-xl"/></div><div><Label className="text-[11px] font-black uppercase">Duration</Label><Input value={o2Duration} onChange={e=>setO2Duration(e.target.value)} placeholder="24hrs, continuous" className="mt-1 h-11 rounded-xl"/></div><div><Label className="text-[11px] font-black uppercase">Reason</Label><Input value={o2Reason} onChange={e=>setO2Reason(e.target.value)} placeholder="Hypoxia, SOB" className="mt-1 h-11 rounded-xl"/></div></div>
            <Button onClick={handleOxygen} disabled={busy || !selectedId} className="w-full h-12 rounded-xl bg-sky-600 font-black"><Wind className="w-4 h-4 mr-2"/>Prescribe Oxygen {o2Flow && `${o2Flow}L/min`} → Oxygen Dept</Button>
          </CardContent></Card>
        </TabsContent>

        <TabsContent value="ward" className="space-y-4 mt-4">
          <Card className="rounded-2xl"><CardHeader className="flex flex-row justify-between"><div><CardTitle className="text-sm font-black flex items-center gap-2"><Stethoscope size={16}/>Ward Round - Admitted Patients ({admittedPatients.length})</CardTitle><p className="text-[11px] text-slate-500">Editable • Add to Injection / Admission list • Patient profile</p></div><Button size="sm" variant="outline" className="h-8 text-[11px] rounded-full" onClick={load}><RefreshCw size={12} className="mr-1"/>Refresh</Button></CardHeader><CardContent className="space-y-3">
            {admittedPatients.length===0 ? <div className="py-12 text-center"><Bed className="w-10 h-10 text-slate-200 mx-auto mb-2"/><p className="text-xs text-slate-400">No admitted patients. Admit from Admit tab.</p></div> : admittedPatients.map((ad:any) => (
              <Card key={ad.id} className="rounded-xl border bg-gradient-to-r from-white to-slate-50">
                <CardContent className="p-4">
                  <div className="flex justify-between gap-4">
                    <div className="flex gap-3">
                      <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center font-black text-blue-700">{ad.patient?.full_name?.charAt(0) || "P"}</div>
                      <div>
                        <p className="text-[13px] font-black">{ad.patient?.full_name} • {ad.patient?.mrn || ad.patient?.hospital_file_number}</p>
                        <p className="text-[11px] text-slate-600">{ad.ward} {ad.bed_number ? `• ${ad.bed_number}` : ""} • {ad.reason}</p>
                        <p className="text-[10px] text-slate-400 mt-1">Admitted: {new Date(ad.admitted_at || ad.created_at).toLocaleDateString()} • {ad.patient?.gender} • {ad.patient?.phone || ""}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" className="h-8 text-[11px] rounded-full bg-[#0f766e]" onClick={() => { setSelectedId(ad.encounter_id); setTab("prescribe"); toast.info(`Editing ${ad.patient?.full_name} - Add injection`); }}><Syringe size={12} className="mr-1"/>Add Injection</Button>
                      <Button size="sm" variant="outline" className="h-8 text-[11px] rounded-full" onClick={() => { setSelectedId(ad.encounter_id); setTab("oxygen"); }}><Wind size={12} className="mr-1"/>Oxygen</Button>
                    </div>
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    <div className="bg-white border rounded-xl p-2.5"><p className="text-[9px] font-bold text-slate-400 uppercase">Ward</p><Input defaultValue={ad.ward} className="h-7 text-[11px] mt-1" onBlur={async (e) => { await supabase.from("hospital_admissions").update({ ward: e.target.value } as any).eq("id", ad.id); toast.success("Ward updated"); void load(); }}/></div>
                    <div className="bg-white border rounded-xl p-2.5"><p className="text-[9px] font-bold text-slate-400 uppercase">Bed</p><Input defaultValue={ad.bed_number} className="h-7 text-[11px] mt-1" onBlur={async (e) => { await supabase.from("hospital_admissions").update({ bed_number: e.target.value } as any).eq("id", ad.id); toast.success("Bed updated"); }}/></div>
                    <div className="bg-white border rounded-xl p-2.5"><p className="text-[9px] font-bold text-slate-400 uppercase">Status</p><div className="flex gap-1 mt-1"><Badge className="bg-green-100 text-green-700 text-[10px]">Admitted</Badge><Button size="sm" variant="outline" className="h-6 text-[9px] ml-auto" onClick={async () => { await supabase.from("hospital_admissions").update({ status: "discharged" } as any).eq("id", ad.id); toast.success("Discharged"); void load(); }}>Discharge</Button></div></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </CardContent></Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
