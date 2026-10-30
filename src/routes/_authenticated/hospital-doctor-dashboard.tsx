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
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Loader2, Stethoscope, FileText, Activity, Clock, Building2, RefreshCw, CheckCircle2, AlertTriangle, Search, User, Heart, Thermometer, Play, Eye, Pill, FlaskConical, Scan, Plus, Trash2, Sparkles, X } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/hospital-doctor-dashboard")({
  component: DoctorBeautifulDashboard,
});

function DoctorBeautifulDashboard() {
  const ctx = useHospital();
  const hospitalId = ctx.hospital?.id;
  const hospitalName = ctx.hospital?.name ?? "VICAR SPECIALIST HOSPITAL";
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ today:0, month:0, pres:0, labs:0, avg:0 });
  const [hmoCounts, setHmoCounts] = useState<Record<string, number>>({});
  const [alerts, setAlerts] = useState<any[]>([]);
  const [queue, setQueue] = useState<any[]>([]);
  const [search, setSearch] = useState("");

  // CONSULTATION - NOW DOWN
  const [selected, setSelected] = useState<any>(null);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [icdSearch, setIcdSearch] = useState("");
  const [icdResults, setIcdResults] = useState<any[]>([]);
  const [diagnoses, setDiagnoses] = useState<any[]>([]);
  const [drugSearch, setDrugSearch] = useState("");
  const [drugResults, setDrugResults] = useState<any[]>([]);
  const [drugs, setDrugs] = useState<any[]>([]);
  const [labSearch, setLabSearch] = useState("");
  const [labResults, setLabResults] = useState<any[]>([]);
  const [labs, setLabs] = useState<any[]>([]);
  const [scanSearch, setScanSearch] = useState("");
  const [scanResults, setScanResults] = useState<any[]>([]);
  const [scans, setScans] = useState<any[]>([]);

  const load = useCallback(async () => {
    if (!hospitalId) { setLoading(false); return; }
    setLoading(true);
    try {
      const thirty = new Date(); thirty.setDate(thirty.getDate()-30);
      const { data: encounters } = await supabase.from("hospital_encounters").select("id, hospital_patient_id, stage, status, chief_complaint, created_at, updated_at").eq("hospital_id", hospitalId).eq("stage", "doctor").neq("status", "completed").order("created_at", {ascending:true}).limit(100);
      let enriched: any[] = [];
      if (encounters && encounters.length > 0) {
        const patientIds = [...new Set(encounters.map((e:any) => e.hospital_patient_id))].filter(Boolean);
        const encIds = encounters.map((e:any) => e.id);
        const [patientsRes, vitalsRes] = await Promise.all([
          supabase.from("hospital_patients").select("id, full_name, mrn, hospital_file_number, phone, gender, date_of_birth, hmo_name, insurance_type, patient_type").in("id", patientIds),
          supabase.from("hospital_vitals").select("*").in("encounter_id", encIds).order("created_at", {ascending:false}),
        ]);
        const byPatient = new Map((patientsRes.data || []).map((p:any) => [p.id, p]));
        const byEnc = new Map(); (vitalsRes.data || []).forEach((v:any) => { if (!byEnc.has(v.encounter_id)) byEnc.set(v.encounter_id, []); byEnc.get(v.encounter_id).push(v); });
        enriched = encounters.map((e:any) => ({ ...e, patient: byPatient.get(e.hospital_patient_id), vital: (byEnc.get(e.id) || [])[0] || null, vitals: byEnc.get(e.id) || [] }));
      }
      const { data: monthEnc } = await supabase.from("hospital_encounters").select("id, created_at, updated_at").eq("hospital_id", hospitalId).gte("created_at", thirty.toISOString());
      const { data: pres } = await supabase.from("hospital_prescriptions").select("id").eq("hospital_id", hospitalId).gte("created_at", thirty.toISOString());
      const { data: tariffs } = await supabase.from("hmo_tariffs").select("hmo").eq("hospital_id", hospitalId);
      const { data: alertData } = await supabase.from("hmo_unavailable_service_requests").select("*").eq("hospital_id", hospitalId).order("created_at", {ascending:false}).limit(10);
      const counts: Record<string,number> = {}; (tariffs||[]).forEach((t:any)=> counts[t.hmo]=(counts[t.hmo]||0)+1);
      let totalTime=0, valid=0; (monthEnc||[]).forEach((e:any)=> { if (e.updated_at && e.created_at) { const diff = (new Date(e.updated_at).getTime()-new Date(e.created_at).getTime())/60000; if (diff > 0 && diff < 1440) { totalTime+=diff; valid++; } } });
      setQueue(enriched); setHmoCounts(counts); setAlerts(alertData||[]); setStats({ today: enriched.length, month: monthEnc?.length||0, pres: pres?.length||0, labs: 0, avg: valid ? Math.round(totalTime/valid) : 0 });
    } catch(e:any){ toast.error(e.message); } finally { setLoading(false); }
  }, [hospitalId]);

  useEffect(()=>{ void load(); }, [load]);
  useEffect(() => {
    if (!hospitalId) return;
    const ch = supabase.channel(`doctor-dashboard-${hospitalId}`).on("postgres_changes", { event: "*", schema: "public", table: "hospital_encounters", filter: `hospital_id=eq.${hospitalId}` }, () => void load()).on("postgres_changes", { event: "*", schema: "public", table: "hospital_vitals", filter: `hospital_id=eq.${hospitalId}` }, () => void load()).subscribe();
    return () => { void supabase.removeChannel(ch); };
  }, [hospitalId, load]);

  const searchICD = async (q: string) => {
    setIcdSearch(q);
    if (q.length < 2) { setIcdResults([]); return; }
    try {
      const { data } = await supabase.from("icd10_codes").select("code, description").or(`code.ilike.%${q}%,description.ilike.%${q}%`).limit(20);
      if (data && data.length > 0) { setIcdResults(data); return; }
    } catch {}
    const common = [
      {code:"B54", description:"Malaria, unspecified"}, {code:"I10", description:"Essential hypertension"}, {code:"E11.9", description:"Type 2 diabetes without complications"},
      {code:"J06.9", description:"Acute upper respiratory infection"}, {code:"N39.0", description:"Urinary tract infection"}, {code:"A09", description:"Diarrhea and gastroenteritis"},
      {code:"J02.9", description:"Acute pharyngitis"}, {code:"K29.7", description:"Gastritis"}, {code:"R50.9", description:"Fever, unspecified"}, {code:"M54.5", description:"Low back pain"},
    ].filter(x => x.code.toLowerCase().includes(q.toLowerCase()) || x.description.toLowerCase().includes(q.toLowerCase()));
    setIcdResults(common);
  };

  const searchDrugs = async (q: string) => {
    setDrugSearch(q);
    if (q.length < 2 || !selected) { setDrugResults([]); return; }
    const patient = selected.patient; const hmo = patient?.hmo_name; const isPrivate = !hmo || patient?.patient_type === "private" || hmo?.toLowerCase() === "private";
    try {
      if (!isPrivate && hmo) {
        const { data } = await supabase.from("hmo_tariffs").select("service_name, price, hmo").eq("hospital_id", hospitalId).eq("hmo", hmo).ilike("service_name", `%${q}%`).limit(20);
        if (data?.length) { setDrugResults(data.map((d:any) => ({ name: d.service_name, price: d.price, source: `HMO:${d.hmo}`, hmo: d.hmo, type: "drug" }))); return; }
      }
      const { data: cat } = await supabase.from("hospital_drug_catalog").select("name, selling_price, price").eq("hospital_id", hospitalId).ilike("name", `%${q}%`).limit(20);
      if (cat?.length) { setDrugResults(cat.map((d:any) => ({ name: d.name, price: d.selling_price || d.price, source: "Private Catalog", type: "drug" }))); return; }
      const { data: stock } = await supabase.from("hospital_pharmacy_stock").select("drug_name, selling_price, price").eq("hospital_id", hospitalId).ilike("drug_name", `%${q}%`).limit(20);
      if (stock?.length) { setDrugResults(stock.map((d:any) => ({ name: d.drug_name, price: d.selling_price || d.price, source: "Pharmacy", type: "drug" }))); return; }
      setDrugResults([{ name: q, price: isPrivate ? 500 : 0, source: isPrivate ? "Private" : hmo, type: "drug" }]);
    } catch {}
  };

  const searchLabs = async (q: string) => {
    setLabSearch(q);
    if (q.length < 1 || !selected) { setLabResults([]); return; }
    const hmo = selected.patient?.hmo_name; const isPrivate = !hmo;
    try {
      if (!isPrivate) {
        const { data } = await supabase.from("hmo_tariffs").select("service_name, price, hmo").eq("hospital_id", hospitalId).eq("hmo", hmo).ilike("service_name", `%${q}%`).limit(20);
        if (data?.length) { setLabResults(data.map((d:any) => ({ name: d.service_name, price: d.price, source: `HMO:${d.hmo}`, type: "lab" }))); return; }
      }
      const { data } = await supabase.from("hospital_lab_catalog").select("name, price").eq("hospital_id", hospitalId).ilike("name", `%${q}%`).limit(20);
      if (data?.length) setLabResults(data.map((d:any) => ({ name: d.name, price: d.price, source: "Private Lab", type: "lab" })));
      else setLabResults([{ name: q, price: isPrivate ? 3000 : 0, source: isPrivate ? "Private Lab" : hmo, type: "lab" }]);
    } catch {}
  };

  const searchScans = async (q: string) => {
    setScanSearch(q);
    if (q.length < 1 || !selected) { setScanResults([]); return; }
    const hmo = selected.patient?.hmo_name; const isPrivate = !hmo;
    try {
      if (!isPrivate) {
        const { data } = await supabase.from("hmo_tariffs").select("service_name, price, hmo").eq("hospital_id", hospitalId).eq("hmo", hmo).ilike("service_name", `%${q}%`).limit(20);
        if (data?.length) { setScanResults(data.map((d:any) => ({ name: d.service_name, price: d.price, source: `HMO:${d.hmo}`, type: "scan" }))); return; }
      }
      const { data } = await supabase.from("hospital_scan_catalog").select("name, price").eq("hospital_id", hospitalId).ilike("name", `%${q}%`).limit(20);
      if (data?.length) setScanResults(data.map((d:any) => ({ name: d.name, price: d.price, source: "Private Scan", type: "scan" })));
      else setScanResults([{ name: q, price: isPrivate ? 10000 : 0, source: isPrivate ? "Private Scan" : hmo, type: "scan" }]);
    } catch {}
  };

  const openChart = (item:any) => {
    setSelected(item); setNote(""); setDiagnoses([]); setDrugs([]); setLabs([]); setScans([]);
    setIcdSearch(""); setDrugSearch(""); setLabSearch(""); setScanSearch("");
    setTimeout(() => { document.getElementById("consultation-down")?.scrollIntoView({ behavior: "smooth", block: "start" }); }, 150);
  };

  const saveAll = async () => {
    if (!selected) return;
    if (diagnoses.length === 0 && !note.trim()) { toast.error("Add ICD-10 diagnosis or notes"); return; }
    setSaving(true);
    try {
      const hmo = selected.patient?.hmo_name || "Private";
      await supabase.from("hospital_encounters").update({ stage: "pharmacy", status: "open", doctor_notes: note, updated_at: new Date().toISOString() }).eq("id", selected.id);
      for (const d of diagnoses) {
        await supabase.from("hospital_diagnoses").insert({ encounter_id: selected.id, hospital_id: hospitalId, hospital_patient_id: selected.hospital_patient_id, icd10_code: d.code, description: d.description, is_primary: diagnoses[0].code === d.code } as any).catch(()=>{});
      }
      for (const drug of drugs) {
        await supabase.from("hospital_prescriptions").insert({ encounter_id: selected.id, hospital_id: hospitalId, hospital_patient_id: selected.hospital_patient_id, drug_name: drug.name, dosage: drug.dosage, frequency: drug.frequency, duration: drug.duration, quantity: drug.quantity, price: drug.price, hmo_name: hmo, source: drug.source, status: "pending" } as any).catch(()=>{});
      }
      for (const lab of labs) {
        await supabase.from("hospital_diagnostic_orders").insert({ encounter_id: selected.id, hospital_id: hospitalId, hospital_patient_id: selected.hospital_patient_id, test_name: lab.name, order_type: "lab", price: lab.price, hmo_name: hmo, source: lab.source, status: "pending" } as any).catch(()=>{});
      }
      for (const scan of scans) {
        await supabase.from("hospital_diagnostic_orders").insert({ encounter_id: selected.id, hospital_id: hospitalId, hospital_patient_id: selected.hospital_patient_id, test_name: scan.name, order_type: "scan", price: scan.price, hmo_name: hmo, source: scan.source, status: "pending" } as any).catch(()=>{});
      }
      toast.success(`${selected.patient?.full_name} → Pharmacy/Lab: ${drugs.length} drugs, ${labs.length} labs, ${scans.length} scans`);
      setQueue(q => q.filter(x => x.id !== selected.id)); setSelected(null);
    } catch(e:any){ toast.error(e.message); } finally { setSaving(false); }
  };

  if (loading) return (<HospitalPortalShell ctx={ctx} title="Doctor Work Station" allowed={["hospital_admin","doctor"]}><div className="flex min-h-[50vh] items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-teal-600"/></div></HospitalPortalShell>);

  const filteredQueue = queue.filter((q:any)=> (q.patient?.full_name||"").toLowerCase().includes(search.toLowerCase()) || (q.patient?.mrn||q.patient?.hospital_file_number||"").toLowerCase().includes(search.toLowerCase()));

  return (
    <HospitalPortalShell ctx={ctx} title="Doctor Work Station" description="VICAR - Doctor" allowed={["hospital_admin","hospital_it","doctor","hospital_doctor"]}>
      <div className="space-y-5">
        <div className="rounded-[28px] p-[1.5px] bg-gradient-to-r from-teal-600 via-emerald-500 to-teal-600 shadow-xl">
          <div className="rounded-[26px] bg-gradient-to-br from-[#0f766e] to-[#115e59] p-6 text-white flex justify-between"><div><div className="text-teal-200 text-[11px] font-black uppercase"><Building2 className="w-4 h-4 inline"/> {hospitalName} • {Object.keys(hmoCounts).length} HMOS • Live {queue.length}</div><h1 className="text-[26px] font-black mt-1 flex items-center gap-2"><Stethoscope className="w-6 h-6 text-yellow-300"/> Doctor Work Station + Analytics</h1><p className="text-teal-100 text-xs mt-1 flex items-center gap-1.5"><Sparkles className="w-3.5 h-3.5"/> Click OPEN → form opens DOWN below</p></div><Button onClick={load} size="sm" className="rounded-full bg-white text-teal-800 font-black h-9"><RefreshCw className="w-3.5 h-3.5 mr-1"/> Refresh ({queue.length})</Button></div>
        </div>

        <div className="grid gap-4 sm:grid-cols-4">
          <Card className="rounded-[20px] border-0 shadow"><div className="h-1 bg-teal-500"/><CardHeader className="flex flex-row justify-between pb-2"><CardTitle className="text-[11px] uppercase text-slate-500 font-black">Today Active</CardTitle><Clock className="h-5 w-5 text-teal-700"/></CardHeader><CardContent><p className="text-[30px] font-black">{stats.today}</p></CardContent></Card>
          <Card className="rounded-[20px] border-0 shadow"><div className="h-1 bg-emerald-500"/><CardHeader className="flex flex-row justify-between pb-2"><CardTitle className="text-[11px] uppercase text-slate-500 font-black">30D Consults</CardTitle><Stethoscope className="h-5 w-5 text-emerald-700"/></CardHeader><CardContent><p className="text-[30px] font-black">{stats.month}</p><p className="text-[11px] text-slate-500">{stats.avg}m avg</p></CardContent></Card>
          <Card className="rounded-[20px] border-0 shadow"><div className="h-1 bg-amber-500"/><CardHeader className="flex flex-row justify-between pb-2"><CardTitle className="text-[11px] uppercase text-slate-500 font-black">Prescriptions</CardTitle><FileText className="h-5 w-5 text-amber-700"/></CardHeader><CardContent><p className="text-[30px] font-black">{stats.pres}</p></CardContent></Card>
          <Card className="rounded-[20px] border-0 shadow"><div className="h-1 bg-purple-500"/><CardHeader className="flex flex-row justify-between pb-2"><CardTitle className="text-[11px] uppercase text-slate-500 font-black">Avg Time</CardTitle><Activity className="h-5 w-5 text-purple-700"/></CardHeader><CardContent><p className="text-[30px] font-black">{stats.avg}m</p></CardContent></Card>
        </div>

        {/* QUEUE - ON TOP */}
        <Card className="rounded-[22px] border-slate-200 shadow-xl">
          <CardHeader className="bg-gradient-to-r from-slate-50 to-white border-b flex flex-row justify-between py-4"><CardTitle className="text-sm font-black flex items-center gap-2"><Play className="w-4 h-4 fill-teal-600"/> Open Work Station - Live Queue ({filteredQueue.length})</CardTitle><div className="relative"><Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><Input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search..." className="h-8 w-40 rounded-full pl-8 text-xs"/></div></CardHeader>
          <CardContent className="p-0 max-h-[520px] overflow-auto">
            {filteredQueue.length===0 ? <div className="p-12 text-center text-sm text-slate-400">No patients in queue</div> :
              <div className="divide-y">{filteredQueue.map((item:any)=>{ const v=item.vital; const name=item.patient?.full_name||"Patient"; const hmo=item.patient?.hmo_name||"Private"; return (
                <div key={item.id} className={`p-4 flex justify-between items-center hover:bg-teal-50/50 ${selected?.id===item.id ? "bg-teal-50 border-l-4 border-l-teal-600" : ""}`}>
                  <div className="flex gap-3 items-center"><div className="h-11 w-11 rounded-2xl bg-teal-600 text-white grid place-items-center font-black text-sm">{name.charAt(0)}</div><div><p className="text-sm font-black">{name} <Badge variant="outline" className="text-[10px] ml-1">{item.patient?.mrn||item.patient?.hospital_file_number} • {hmo}</Badge></p><p className="text-[11px] text-slate-500 mt-0.5">{item.chief_complaint||"Consult"} {v ? `• ${v.temperature_c||v.temperature||""}°C BP ${v.systolic_bp||v.systolic||""}/${v.diastolic_bp||v.diastolic||""}` : ""}</p></div></div>
                  <Button size="sm" className="rounded-full bg-[#0f766e] text-[11px]" onClick={()=>openChart(item)}><Eye className="w-3 h-3 mr-1"/> OPEN</Button>
                </div>
              )})}</div>
            }
          </CardContent>
        </Card>

        {/* CONSULTATION - MOVED DOWN */}
        {selected && (
          <Card id="consultation-down" className="rounded-[22px] border-teal-300 shadow-2xl bg-white border-2">
            <CardHeader className="bg-gradient-to-r from-teal-50 to-emerald-50 border-b flex flex-row justify-between py-4">
              <div className="flex gap-3 items-center"><div className="h-12 w-12 rounded-2xl bg-teal-600 text-white grid place-items-center font-black text-lg">{selected.patient?.full_name?.charAt(0)}</div><div><CardTitle className="text-base font-black">{selected.patient?.full_name} • {selected.patient?.mrn||selected.patient?.hospital_file_number} • {selected.patient?.hmo_name || "Private Patient"}</CardTitle><p className="text-xs text-slate-600 mt-1">Complaint: {selected.chief_complaint||"General"} • {selected.patient?.phone} • <Badge className={selected.patient?.hmo_name ? "bg-purple-600" : "bg-slate-700"}>{selected.patient?.hmo_name ? `${selected.patient?.hmo_name} Tariff` : "Private Catalog Price"}</Badge></p></div></div>
              <Button size="icon" variant="ghost" className="rounded-full" onClick={()=>setSelected(null)}><X className="w-4 h-4"/></Button>
            </CardHeader>
            <CardContent className="p-5 space-y-6">
              {/* VITALS */}
              <div className="grid grid-cols-5 gap-2">
                {(() => { const v=selected.vital; if(!v) return <div className="col-span-5 p-3 rounded-xl bg-amber-50 border text-xs">⚠️ No vitals yet</div>; return (<>
                  <div className="p-3 rounded-xl bg-blue-50 border border-blue-200"><p className="text-[10px] font-bold text-blue-700">TEMP</p><p className="font-black text-sm">{v.temperature_c||v.temperature||"—"}°C</p></div>
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200"><p className="text-[10px] font-bold text-red-700">BP</p><p className="font-black text-sm">{v.systolic_bp||v.systolic||"—"}/{v.diastolic_bp||v.diastolic||"—"}</p></div>
                  <div className="p-3 rounded-xl bg-orange-50 border border-orange-200"><p className="text-[10px] font-bold text-orange-700">PULSE</p><p className="font-black text-sm">{v.pulse_bpm||v.pulse||"—"}</p></div>
                  <div className="p-3 rounded-xl bg-cyan-50 border border-cyan-200"><p className="text-[10px] font-bold text-cyan-700">SPO2</p><p className="font-black text-sm">{v.spo2_percent||v.spo2||"—"}%</p></div>
                  <div className="p-3 rounded-xl bg-slate-50 border"><p className="text-[10px] font-bold">WT/PAIN</p><p className="font-black text-sm">{v.weight_kg?`${v.weight_kg}kg`:"—"} {v.pain_score?`P${v.pain_score}`:""}</p></div>
                </> )})()}
              </div>

              {/* ICD10 DIAGNOSIS */}
              <div className="space-y-3">
                <Label className="text-xs font-black flex items-center gap-2"><FileText className="w-3.5 h-3.5"/> Diagnosis - ICD-10 (search code or description)</Label>
                <div className="relative"><Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><Input value={icdSearch} onChange={e=>searchICD(e.target.value)} placeholder="Search ICD-10 e.g. B54 malaria, I10 hypertension, J06.9..." className="pl-8 h-10 text-sm rounded-xl" /></div>
                {icdResults.length>0 && <div className="border rounded-xl max-h-[160px] overflow-auto bg-white shadow">{icdResults.map((icd:any)=><div key={icd.code} className="p-3 hover:bg-teal-50 flex justify-between items-center border-b cursor-pointer" onClick={()=>{ if(!diagnoses.find(d=>d.code===icd.code)) setDiagnoses([...diagnoses, icd]); setIcdSearch(""); setIcdResults([]); }}><div><p className="text-xs font-black">{icd.code}</p><p className="text-[11px] text-slate-600">{icd.description}</p></div><Plus className="w-4 h-4 text-teal-600"/></div>)}</div>}
                <div className="flex flex-wrap gap-2">{diagnoses.map((d,i)=><Badge key={i} className="rounded-full bg-teal-600 text-white gap-1.5 pr-1 py-1 text-xs">{d.code} - {d.description} <Button size="icon" variant="ghost" className="h-5 w-5 rounded-full hover:bg-white/20" onClick={()=>setDiagnoses(diagnoses.filter((_,idx)=>idx!==i))}><X className="w-3 h-3"/></Button></Badge>)}{diagnoses.length===0 && <p className="text-[11px] text-slate-400">No ICD-10 selected</p>}</div>
              </div>

              {/* DRUGS - HMO TARIFF OR PRIVATE */}
              <div className="space-y-3 border-t pt-4">
                <Label className="text-xs font-black flex items-center gap-2"><Pill className="w-3.5 h-3.5"/> Drugs - Prescribe from {selected.patient?.hmo_name ? `${selected.patient?.hmo_name} HMO Tariff` : "Private Hospital Catalog"}</Label>
                <div className="relative"><Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><Input value={drugSearch} onChange={e=>searchDrugs(e.target.value)} placeholder={`Search drugs in ${selected.patient?.hmo_name || "private catalog"}...`} className="pl-8 h-9 text-xs rounded-xl"/></div>
                {drugResults.length>0 && <div className="border rounded-xl max-h-[180px] overflow-auto bg-white shadow">{drugResults.map((d:any,i)=><div key={i} className="p-2.5 hover:bg-emerald-50 flex justify-between border-b cursor-pointer" onClick={()=>{ if(!drugs.find(x=>x.name===d.name)){ setDrugs([...drugs, {...d, dosage:"1 tab", frequency:"BD", duration:"5 days", quantity:10}]); } setDrugSearch(""); setDrugResults([]); }}><div><p className="text-xs font-bold">{d.name}</p><p className="text-[10px] text-slate-500">{d.source} • ₦{d.price}</p></div><Plus className="w-4 h-4 text-emerald-600"/></div>)}</div>}
                <div className="space-y-2">{drugs.map((d,i)=><div key={i} className="p-3 rounded-xl border bg-emerald-50/50 flex gap-2 items-center"><div className="flex-1"><p className="text-xs font-black">{d.name} <span className="font-normal text-[10px]">• {d.source} • ₦{d.price}</span></p><div className="flex gap-1 mt-1"><Input value={d.dosage} onChange={e=>{ const c=[...drugs]; c[i].dosage=e.target.value; setDrugs(c); }} className="h-7 text-[11px] w-20" placeholder="Dosage"/><Input value={d.frequency} onChange={e=>{ const c=[...drugs]; c[i].frequency=e.target.value; setDrugs(c); }} className="h-7 text-[11px] w-16" placeholder="Freq"/><Input value={d.duration} onChange={e=>{ const c=[...drugs]; c[i].duration=e.target.value; setDrugs(c); }} className="h-7 text-[11px] w-20" placeholder="Duration"/></div></div><Button size="icon" variant="ghost" onClick={()=>setDrugs(drugs.filter((_,idx)=>idx!==i))}><Trash2 className="w-4 h-4 text-red-500"/></Button></div>)}</div>
              </div>

              {/* LABS */}
              <div className="space-y-3 border-t pt-4">
                <Label className="text-xs font-black flex items-center gap-2"><FlaskConical className="w-3.5 h-3.5"/> Laboratory - {selected.patient?.hmo_name ? `From ${selected.patient?.hmo_name} tariff` : "From private price"}</Label>
                <div className="relative"><Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><Input value={labSearch} onChange={e=>searchLabs(e.target.value)} placeholder={`Search labs...`} className="pl-8 h-9 text-xs rounded-xl"/></div>
                {labResults.length>0 && <div className="border rounded-xl max-h-[150px] overflow-auto bg-white shadow">{labResults.map((l:any,i)=><div key={i} className="p-2 hover:bg-amber-50 flex justify-between border-b cursor-pointer" onClick={()=>{ if(!labs.find(x=>x.name===l.name)){ setLabs([...labs, l]); } setLabSearch(""); setLabResults([]); }}><p className="text-xs font-bold">{l.name} • ₦{l.price} <span className="text-[10px] font-normal">• {l.source}</span></p><Plus className="w-4 h-4"/></div>)}</div>}
                <div className="flex flex-wrap gap-2">{labs.map((l,i)=><Badge key={i} variant="outline" className="gap-1 pr-1 bg-amber-50 text-xs">{l.name} ₦{l.price} <Button size="icon" variant="ghost" className="h-4 w-4" onClick={()=>setLabs(labs.filter((_,idx)=>idx!==i))}><X className="w-3 h-3"/></Button></Badge>)}</div>
              </div>

              {/* SCANS */}
              <div className="space-y-3 border-t pt-4">
                <Label className="text-xs font-black flex items-center gap-2"><Scan className="w-3.5 h-3.5"/> Scans / Radiology - {selected.patient?.hmo_name ? `HMO tariff` : `Private price`}</Label>
                <div className="relative"><Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><Input value={scanSearch} onChange={e=>searchScans(e.target.value)} placeholder={`Search scans...`} className="pl-8 h-9 text-xs rounded-xl"/></div>
                {scanResults.length>0 && <div className="border rounded-xl max-h-[150px] overflow-auto bg-white shadow">{scanResults.map((s:any,i)=><div key={i} className="p-2 hover:bg-purple-50 flex justify-between border-b cursor-pointer" onClick={()=>{ if(!scans.find(x=>x.name===s.name)){ setScans([...scans, s]); } setScanSearch(""); setScanResults([]); }}><p className="text-xs font-bold">{s.name} • ₦{s.price} • {s.source}</p><Plus className="w-4 h-4"/></div>)}</div>}
                <div className="flex flex-wrap gap-2">{scans.map((s,i)=><Badge key={i} variant="outline" className="gap-1 pr-1 bg-purple-50 text-xs">{s.name} ₦{s.price} <Button size="icon" variant="ghost" className="h-4 w-4" onClick={()=>setScans(scans.filter((_,idx)=>idx!==i))}><X className="w-3 h-3"/></Button></Badge>)}</div>
              </div>

              <div className="space-y-2 border-t pt-4"><Label className="text-xs font-black">Clinical Notes / History / O/E / Plan</Label><Textarea value={note} onChange={e=>setNote(e.target.value)} placeholder="History, Examination, Plan..." className="min-h-[100px] text-sm"/></div>

              <div className="flex gap-3 pt-2"><Button className="flex-1 bg-[#0f766e] hover:bg-teal-800 h-12 font-black rounded-xl" disabled={saving} onClick={saveAll}><FileText className="w-4 h-4 mr-2"/>{saving ? "Saving..." : `Save • ${diagnoses.length} Dx • ${drugs.length} drugs • ${labs.length} labs • ${scans.length} scans → Pharmacy`}</Button><Button variant="outline" className="h-12 rounded-xl" onClick={()=>setSelected(null)}>Cancel</Button></div>
            </CardContent>
          </Card>
        )}

        <div className="grid lg:grid-cols-3 gap-5">
          <Card className="lg:col-span-2 rounded-[22px] border-slate-200"><CardHeader className="pb-3"><CardTitle className="text-xs font-black">Info • Queue {filteredQueue.length} • Consultation form now DOWN below queue</CardTitle></CardHeader><CardContent className="text-[11px] text-slate-500">HMO patients: drugs/labs/scans from hmo_tariffs where hmo = patient.hmo_name • Private patients: from hospital_drug_catalog / lab_catalog / scan_catalog • Selected: {selected?.patient?.full_name || "None"}</CardContent></Card>
          <div className="space-y-5"><Card className="rounded-[22px] border-purple-200 shadow"><div className="h-1 bg-purple-600"/><CardHeader className="pb-3"><CardTitle className="text-xs font-black flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-purple-600"/> HMO Coverage</CardTitle></CardHeader><CardContent className="space-y-2 max-h-[240px] overflow-auto">{Object.entries(hmoCounts).length===0 ? <p className="text-xs text-slate-400 text-center py-4">No tariffs</p> : Object.entries(hmoCounts).sort((a,b)=>b[1]-a[1]).map(([hmo,c])=> <div key={hmo} className="p-2.5 rounded-xl border bg-purple-50 flex justify-between"><div><p className="text-xs font-black text-purple-900">{hmo}</p><p className="text-[10px] text-slate-500">{c} services</p></div><Badge className="bg-emerald-600 text-white text-[10px]">COVERED</Badge></div>)}</CardContent></Card></div>
        </div>
      </div>
    </HospitalPortalShell>
  );
}
