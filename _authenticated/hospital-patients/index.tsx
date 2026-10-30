// @ts-nocheck
import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useHospital } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Users, Search, Plus, Eye, User, Phone, FileText, Activity, Pill, FlaskConical, Scan, CreditCard, Clock, Building2, RefreshCw, X, Edit, Trash2, Filter, Calendar } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export const Route = createFileRoute("/_authenticated/hospital-patients/")({
  component: PatientPage,
});

type Patient = {
  id: string;
  full_name: string;
  mrn: string;
  hospital_file_number: string;
  phone: string;
  gender: string;
  date_of_birth: string;
  hmo_name: string;
  patient_type: string;
  insurance_type: string;
  address: string;
  created_at: string;
};

function PatientPage() {
  const ctx = useHospital();
  const hospitalId = ctx.hospital?.id;
  const hospitalName = ctx.hospital?.name ?? "VICAR SPECIALIST HOSPITAL";
  const [loading, setLoading] = useState(true);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [search, setSearch] = useState("");
  const [filterHmo, setFilterHmo] = useState("all");
  const [selected, setSelected] = useState<Patient | null>(null);
  const [encounters, setEncounters] = useState<any[]>([]);
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [labs, setLabs] = useState<any[]>([]);
  const [hmoList, setHmoList] = useState<string[]>([]);
  const [stats, setStats] = useState({total:0, today:0, hmo:0, private:0});

  // CREATE PATIENT
  const [openNew, setOpenNew] = useState(false);
  const [newPatient, setNewPatient] = useState({full_name:"", phone:"", gender:"male", hmo_name:"", patient_type:"private", date_of_birth:"", address:""});

  const load = useCallback(async () => {
    if (!hospitalId) { setLoading(false); return; }
    setLoading(true);
    try {
      const { data } = await supabase.from("hospital_patients").select("*").eq("hospital_id", hospitalId).order("created_at", {ascending:false}).limit(200);
      const list = (data || []) as Patient[];
      setPatients(list);
      const today = new Date().toDateString();
      setStats({
        total: list.length,
        today: list.filter(p=>new Date(p.created_at).toDateString()===today).length,
        hmo: list.filter(p=>p.hmo_name && p.hmo_name.toLowerCase()!=="private").length,
        private: list.filter(p=>!p.hmo_name || p.hmo_name.toLowerCase()==="private").length,
      });
      const hmos = [...new Set(list.map(p=>p.hmo_name).filter(Boolean))] as string[];
      setHmoList(hmos);
      // also get from tariffs
      const { data: tariffs } = await supabase.from("hmo_tariffs").select("hmo").eq("hospital_id", hospitalId).limit(100);
      if(tariffs?.length){
        const tariffHmos = [...new Set(tariffs.map((t:any)=>t.hmo))];
        setHmoList(prev => [...new Set([...prev, ...tariffHmos])]);
      }
    } catch(e:any){ toast.error(e.message); } finally { setLoading(false); }
  }, [hospitalId]);

  useEffect(()=>{ void load(); }, [load]);

  const openPatient = async (p: Patient) => {
    setSelected(p);
    try {
      const [encRes, presRes, labRes] = await Promise.all([
        supabase.from("hospital_encounters").select("*").eq("hospital_patient_id", p.id).order("created_at", {ascending:false}).limit(20),
        supabase.from("hospital_prescriptions").select("*").eq("hospital_patient_id", p.id).order("created_at", {ascending:false}).limit(20),
        supabase.from("hospital_diagnostic_orders").select("*").eq("hospital_patient_id", p.id).order("created_at", {ascending:false}).limit(20),
      ]);
      setEncounters(encRes.data||[]);
      setPrescriptions(presRes.data||[]);
      setLabs(labRes.data||[]);
      setTimeout(()=>document.getElementById("patient-down")?.scrollIntoView({behavior:"smooth"}),100);
    } catch{}
  };

  const createPatient = async () => {
    if(!newPatient.full_name.trim()){ toast.error("Enter full name"); return; }
    try {
      const mrn = `DCM-${String(patients.length+1).padStart(6,"0")}`;
      const payload:any = {
        hospital_id: hospitalId,
        full_name: newPatient.full_name,
        phone: newPatient.phone,
        gender: newPatient.gender,
        hmo_name: newPatient.hmo_name || "Private",
        patient_type: newPatient.hmo_name ? "hmo" : "private",
        insurance_type: newPatient.hmo_name ? "hmo" : "private",
        date_of_birth: newPatient.date_of_birth || null,
        address: newPatient.address,
        mrn,
        hospital_file_number: mrn,
      };
      const { data, error } = await supabase.from("hospital_patients").insert(payload).select().single();
      if(error) throw error;
      toast.success(`Patient ${data.full_name} created - ${mrn} - ${data.hmo_name||"Private"} → ${data.hmo_name ? "Tariff CSV" : "Hospital Catalog"}`);
      setOpenNew(false);
      setNewPatient({full_name:"", phone:"", gender:"male", hmo_name:"", patient_type:"private", date_of_birth:"", address:""});
      await load();
    } catch(e:any){ toast.error(e.message); }
  };

  const filtered = patients.filter(p=>{
    const matchSearch = !search || p.full_name.toLowerCase().includes(search.toLowerCase()) || p.mrn?.toLowerCase().includes(search.toLowerCase()) || p.hospital_file_number?.toLowerCase().includes(search.toLowerCase()) || p.phone?.includes(search);
    const matchHmo = filterHmo==="all" || (filterHmo==="private" && (!p.hmo_name || p.hmo_name.toLowerCase()==="private")) || (p.hmo_name===filterHmo);
    return matchSearch && matchHmo;
  });

  if(loading) return (<HospitalPortalShell ctx={ctx} title="Patients" allowed={["hospital_admin","receptionist","doctor","nurse","hospital_nurse"]}><div className="flex min-h-[50vh] items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-teal-600"/></div></HospitalPortalShell>);

  return (
    <HospitalPortalShell ctx={ctx} title="Patient Management" description="Patient registry - NHIS/HMO tariff vs Private" allowed={["hospital_admin","receptionist","hospital_receptionist","doctor","nurse","hospital_nurse","hospital_doctor"]}>
      <div className="space-y-5">
        <div className="rounded-[22px] p-[1.5px] bg-gradient-to-r from-teal-600 via-emerald-500 to-teal-600 shadow-xl">
          <div className="rounded-[20px] bg-gradient-to-br from-[#0f766e] to-[#115e59] p-5 text-white flex flex-col md:flex-row justify-between gap-3">
            <div><div className="text-teal-200 text-[11px] font-black uppercase flex items-center gap-2"><Building2 className="w-4 h-4"/> {hospitalName} • {patients.length} Patients • {hmoList.length} HMOs</div><h1 className="text-[22px] font-black mt-1 flex items-center gap-2"><Users className="w-5 h-5 text-yellow-300"/> Patient Page - Registry + Single Patient View Down</h1><p className="text-teal-100 text-[11px] mt-1">HMO/NHIS → Tariff CSV uploaded • Private → Hospital Catalog Price • Click patient → Details open DOWN</p></div>
            <div className="flex gap-2">
              <Button onClick={load} size="sm" className="rounded-full bg-white text-teal-800 font-black h-9 text-xs"><RefreshCw className="w-3 h-3 mr-1"/> Refresh</Button>
              <Dialog open={openNew} onOpenChange={setOpenNew}>
                <DialogTrigger asChild><Button size="sm" className="rounded-full bg-yellow-400 text-teal-900 font-black h-9 text-xs"><Plus className="w-4 h-4 mr-1"/> New Patient</Button></DialogTrigger>
                <DialogContent className="rounded-2xl max-w-md">
                  <DialogHeader><DialogTitle className="text-sm font-black">Create New Patient - Choose Tariff Type</DialogTitle></DialogHeader>
                  <div className="space-y-3 mt-2">
                    <div><Label className="text-xs font-bold">Full Name *</Label><Input value={newPatient.full_name} onChange={e=>setNewPatient({...newPatient, full_name:e.target.value})} placeholder="e.g. Anthony Ayanwu" className="h-9 text-sm"/></div>
                    <div className="grid grid-cols-2 gap-2">
                      <div><Label className="text-xs font-bold">Phone</Label><Input value={newPatient.phone} onChange={e=>setNewPatient({...newPatient, phone:e.target.value})} placeholder="080..." className="h-9 text-sm"/></div>
                      <div><Label className="text-xs font-bold">Gender</Label><Select value={newPatient.gender} onValueChange={v=>setNewPatient({...newPatient, gender:v})}><SelectTrigger className="h-9 text-xs"><SelectValue/></SelectTrigger><SelectContent><SelectItem value="male">Male</SelectItem><SelectItem value="female">Female</SelectItem></SelectContent></Select></div>
                    </div>
                    <div><Label className="text-xs font-bold">DOB</Label><Input type="date" value={newPatient.date_of_birth} onChange={e=>setNewPatient({...newPatient, date_of_birth:e.target.value})} className="h-9 text-sm"/></div>
                    <div><Label className="text-xs font-bold">HMO / NHIS - Select for Tariff CSV (Leave empty for Private → Hospital Catalog)</Label>
                      <Select value={newPatient.hmo_name} onValueChange={v=>setNewPatient({...newPatient, hmo_name: v==="private" ? "" : v})}>
                        <SelectTrigger className="h-9 text-xs"><SelectValue placeholder="Select HMO - Empty = Private Patient"/></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="private">Private Patient - Hospital Catalog Price</SelectItem>
                          {hmoList.map(h=><SelectItem key={h} value={h}>{h} - Tariff CSV</SelectItem>)}
                          <SelectItem value="NHIS">NHIS - Tariff CSV</SelectItem>
                          <SelectItem value="AVON">AVON HMO</SelectItem>
                          <SelectItem value="HYGEIA">HYGEIA HMO</SelectItem>
                        </SelectContent>
                      </Select>
                      <p className="text-[10px] text-slate-500 mt-1">{newPatient.hmo_name ? `→ Will use ${newPatient.hmo_name} Tariff CSV for drugs/labs/scans` : "→ Will use Hospital Catalog Price for drugs/labs/scans"}</p>
                    </div>
                    <div><Label className="text-xs font-bold">Address</Label><Textarea value={newPatient.address} onChange={e=>setNewPatient({...newPatient, address:e.target.value})} placeholder="Address..." className="text-xs min-h-[60px]"/></div>
                    <Button onClick={createPatient} className="w-full bg-[#0f766e] hover:bg-teal-800 rounded-xl h-10 font-black">Create Patient - {newPatient.hmo_name ? `${newPatient.hmo_name} Tariff` : "Private Catalog"}</Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-4">
          <Card className="rounded-2xl border-0 shadow"><div className="h-1 bg-teal-500"/><CardHeader className="flex flex-row justify-between pb-2"><CardTitle className="text-[11px] uppercase text-slate-500 font-black">Total Patients</CardTitle><Users className="h-4 w-4 text-teal-700"/></CardHeader><CardContent><p className="text-[26px] font-black">{stats.total}</p><p className="text-[11px] text-slate-500">{stats.today} today</p></CardContent></Card>
          <Card className="rounded-2xl border-0 shadow"><div className="h-1 bg-purple-500"/><CardHeader className="flex flex-row justify-between pb-2"><CardTitle className="text-[11px] uppercase text-slate-500 font-black">HMO / NHIS</CardTitle><FileText className="h-4 w-4 text-purple-700"/></CardHeader><CardContent><p className="text-[26px] font-black">{stats.hmo}</p><p className="text-[11px] text-slate-500">→ Tariff CSV</p></CardContent></Card>
          <Card className="rounded-2xl border-0 shadow"><div className="h-1 bg-amber-500"/><CardHeader className="flex flex-row justify-between pb-2"><CardTitle className="text-[11px] uppercase text-slate-500 font-black">Private</CardTitle><CreditCard className="h-4 w-4 text-amber-700"/></CardHeader><CardContent><p className="text-[26px] font-black">{stats.private}</p><p className="text-[11px] text-slate-500">→ Hospital Catalog</p></CardContent></Card>
          <Card className="rounded-2xl border-0 shadow"><div className="h-1 bg-emerald-500"/><CardHeader className="flex flex-row justify-between pb-2"><CardTitle className="text-[11px] uppercase text-slate-500 font-black">HMOs</CardTitle><Activity className="h-4 w-4 text-emerald-700"/></CardHeader><CardContent><p className="text-[26px] font-black">{hmoList.length}</p><p className="text-[11px] text-slate-500">Tariff types</p></CardContent></Card>
        </div>

        <Card className="rounded-[20px] border-slate-200 shadow-xl">
          <CardHeader className="bg-slate-50 border-b flex flex-col md:flex-row justify-between gap-3 py-3">
            <CardTitle className="text-sm font-black flex items-center gap-2"><Search className="w-4 h-4"/> Patient Registry - {filtered.length} - Click to open DOWN</CardTitle>
            <div className="flex gap-2">
              <div className="relative"><Search className="w-3 h-3 absolute left-2 top-1/2 -translate-y-1/2 text-slate-400"/><Input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search name, MRN, file no, phone..." className="h-8 w-[220px] rounded-full pl-7 text-xs"/></div>
              <Select value={filterHmo} onValueChange={setFilterHmo}><SelectTrigger className="h-8 w-[160px] rounded-full text-xs"><SelectValue/></SelectTrigger><SelectContent><SelectItem value="all">All Patients</SelectItem><SelectItem value="private">Private Only</SelectItem>{hmoList.map(h=><SelectItem key={h} value={h}>{h}</SelectItem>)}</SelectContent></Select>
            </div>
          </CardHeader>
          <CardContent className="p-0 max-h-[500px] overflow-auto">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-slate-100 sticky top-0"><tr><th className="p-2 text-left">File No / MRN</th><th className="p-2 text-left">Full Name</th><th className="p-2 text-left">Phone</th><th className="p-2 text-left">HMO / Type</th><th className="p-2 text-left">Gender / DOB</th><th className="p-2 text-left">Created</th><th className="p-2 text-center">Action</th></tr></thead>
                <tbody>
                  {filtered.map(p=>{
                    const isPrivate = !p.hmo_name || p.hmo_name.toLowerCase()==="private";
                    return (
                      <tr key={p.id} className={`border-b hover:bg-teal-50/50 ${selected?.id===p.id ? "bg-teal-50 border-l-4 border-l-teal-600" : ""}`}>
                        <td className="p-2 font-mono font-bold">{p.hospital_file_number||p.mrn}</td>
                        <td className="p-2 font-black flex items-center gap-2"><div className="h-7 w-7 rounded-full bg-teal-600 text-white grid place-items-center text-[10px]">{p.full_name.charAt(0)}</div>{p.full_name}</td>
                        <td className="p-2">{p.phone||"—"}</td>
                        <td className="p-2"><Badge className={isPrivate ? "bg-slate-700" : "bg-purple-600"}>{p.hmo_name||"Private"} <span className="ml-1 text-[9px] opacity-80">{isPrivate ? "→ Catalog" : "→ Tariff"}</span></Badge></td>
                        <td className="p-2">{p.gender||"—"} {p.date_of_birth ? new Date(p.date_of_birth).getFullYear() : ""}</td>
                        <td className="p-2 text-[11px] text-slate-500">{new Date(p.created_at).toLocaleDateString()}</td>
                        <td className="p-2 text-center"><Button size="sm" className="rounded-full bg-[#0f766e] h-7 text-[11px]" onClick={()=>openPatient(p)}><Eye className="w-3 h-3 mr-1"/> OPEN DOWN</Button></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {filtered.length===0 && <div className="p-10 text-center text-sm text-slate-400">No patients found - Create new patient</div>}
            </div>
          </CardContent>
        </Card>

        {selected && (
          <Card id="patient-down" className="rounded-[20px] border-teal-300 shadow-2xl bg-white border-2 overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-teal-50 to-emerald-50 border-b py-3 flex flex-row justify-between">
              <div className="flex gap-3 items-center"><div className="h-12 w-12 rounded-2xl bg-teal-600 text-white grid place-items-center font-black text-lg">{selected.full_name.charAt(0)}</div><div><CardTitle className="text-base font-black">{selected.full_name} • {selected.hospital_file_number||selected.mrn} • {selected.hmo_name||"Private"}</CardTitle><p className="text-xs text-slate-600 mt-1">{selected.phone} • {selected.gender} • {selected.date_of_birth||"DOB not set"} • <Badge className={selected.hmo_name && selected.hmo_name.toLowerCase()!=="private" ? "bg-purple-600" : "bg-slate-700"}>{selected.hmo_name ? `${selected.hmo_name} → Tariff CSV` : "Private → Hospital Catalog"}</Badge> • Address: {selected.address||"—"}</p></div></div>
              <Button size="icon" variant="ghost" className="rounded-full" onClick={()=>setSelected(null)}><X className="w-4 h-4"/></Button>
            </CardHeader>
            <CardContent className="p-4 space-y-4">
              <div className="grid md:grid-cols-3 gap-4">
                <Card className="rounded-xl border"><CardHeader className="py-2"><CardTitle className="text-xs font-black flex items-center gap-1"><Clock className="w-3 h-3"/> Encounters ({encounters.length})</CardTitle></CardHeader><CardContent className="space-y-2 max-h-[300px] overflow-auto">{encounters.length===0 ? <p className="text-[11px] text-slate-400">No encounters</p> : encounters.map((e:any)=><div key={e.id} className="p-2 rounded-lg border bg-slate-50 text-[11px]"><p className="font-bold">{e.stage} • {e.status}</p><p className="text-slate-600">{e.chief_complaint||"No complaint"}</p><p className="text-[10px] text-slate-400">{new Date(e.created_at).toLocaleString()}</p><p className="text-[10px]">{e.doctor_notes||""}</p></div>)}</CardContent></Card>
                <Card className="rounded-xl border"><CardHeader className="py-2"><CardTitle className="text-xs font-black flex items-center gap-1"><Pill className="w-3 h-3"/> Prescriptions ({prescriptions.length}) - Bulk with Patient Info</CardTitle></CardHeader><CardContent className="space-y-2 max-h-[300px] overflow-auto">{prescriptions.length===0 ? <p className="text-[11px] text-slate-400">No prescriptions</p> : prescriptions.map((pr:any)=><div key={pr.id} className="p-2 rounded-lg border bg-emerald-50 text-[11px]"><p className="font-bold">{pr.drug_name} • {pr.dosage} {pr.frequency} x {pr.duration} Qty {pr.quantity}</p><p className="text-[10px] text-slate-600">{pr.source} • ₦{pr.price} • {pr.status} • {pr.hmo_name}</p><p className="text-[10px]">Qty Once: {pr.qty_taken_once||pr.dosage} • Time Freq: {pr.time_freq||pr.frequency} • Presc Period: {pr.presc_period||pr.duration} • Total: {pr.total_quantity||pr.quantity}</p></div>)}</CardContent></Card>
                <Card className="rounded-xl border"><CardHeader className="py-2"><CardTitle className="text-xs font-black flex items-center gap-1"><FlaskConical className="w-3 h-3"/> Labs / Scans ({labs.length})</CardTitle></CardHeader><CardContent className="space-y-2 max-h-[300px] overflow-auto">{labs.length===0 ? <p className="text-[11px] text-slate-400">No orders</p> : labs.map((l:any)=><div key={l.id} className="p-2 rounded-lg border bg-amber-50 text-[11px]"><p className="font-bold">{l.test_name} • {l.order_type}</p><p className="text-[10px] text-slate-600">₦{l.price} • {l.source} • {l.status} • {l.hmo_name}</p></div>)}</CardContent></Card>
              </div>

              <div className="flex gap-2 pt-2">
                <Button size="sm" className="rounded-full bg-[#0f766e] text-xs" onClick={async()=>{
                  const { data } = await supabase.from("hospital_encounters").insert({ hospital_id: hospitalId, hospital_patient_id: selected.id, chief_complaint: "Follow-up", stage: "triage", status: "open" } as any).select().single();
                  if(data) toast.success(`New encounter for ${selected.full_name} → Triage`);
                }}><Activity className="w-3 h-3 mr-1"/> New Encounter → Triage</Button>
                <Button size="sm" variant="outline" className="rounded-full text-xs" onClick={()=>setSelected(null)}>Back to List</Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </HospitalPortalShell>
  );
}
