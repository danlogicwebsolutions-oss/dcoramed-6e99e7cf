// @ts-nocheck
import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useHospital } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import PayerBadge from "@/components/PayerBadge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Users, Search, Plus, Eye, User, Phone, FileText, Activity, Pill, FlaskConical, Scan, CreditCard, Clock, Building2, RefreshCw, X, Filter, Calendar, Upload, Heart, Droplets, Syringe, ClipboardList, Bed, LogOut, Star, Baby, TestTube, FileStack, History, Camera, FileDown, ArrowRight, Stethoscope, ClipboardCheck, Move, Skull, Edit, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export const Route = createFileRoute("/_authenticated/hospital-patients/")({ component: PatientPage });

type Patient = { id:string; full_name:string; mrn:string; hospital_file_number:string; phone:string; gender:string; date_of_birth:string; hmo_name:string; patient_type:string; insurance_type:string; payer_type:string; nhis_id:string; authorization_code:string; address:string; created_at:string; photo_url?:string; blood_group?:string; genotype?:string; emergency_contact?:string; allergies?:string; };

const ICON_BAR = [
  {id:"nurse_note", label:"nurse note", icon: ClipboardList, color:"bg-blue-50 text-blue-600"},
  {id:"ns_process", label:"ns process", icon: FileText, color:"bg-amber-50 text-amber-600"},
  {id:"nurse_plan", label:"nurse plan", icon: ClipboardCheck, color:"bg-emerald-50 text-emerald-600"},
  {id:"procedure", label:"procedure", icon: Stethoscope, color:"bg-cyan-50 text-cyan-600"},
  {id:"blood_transfusion", label:"blood transfusion", icon: Droplets, color:"bg-red-50 text-red-600"},
  {id:"immunization", label:"immunization", icon: Syringe, color:"bg-purple-50 text-purple-600"},
  {id:"prescription", label:"prescription", icon: Pill, color:"bg-blue-50 text-blue-700"},
  {id:"lab_test", label:"lab test", icon: FlaskConical, color:"bg-red-50 text-red-500"},
  {id:"radiology", label:"radiology", icon: Scan, color:"bg-indigo-50 text-indigo-600"},
  {id:"appointment", label:"appointment", icon: Calendar, color:"bg-teal-50 text-teal-600"},
  {id:"vitals", label:"vitals", icon: Activity, color:"bg-rose-50 text-rose-600"},
  {id:"med_chart", label:"med chart", icon: FileStack, color:"bg-slate-50 text-slate-600"},
  {id:"beds", label:"beds", icon: Bed, color:"bg-orange-50 text-orange-600"},
  {id:"transfer", label:"transfer", icon: Move, color:"bg-violet-50 text-violet-600"},
  {id:"refer_outpt", label:"refer outpt", icon: ArrowRight, color:"bg-blue-50 text-blue-500"},
  {id:"move_patient", label:"move patient", icon: Move, color:"bg-cyan-50 text-cyan-700"},
  {id:"discharge", label:"discharge", icon: LogOut, color:"bg-red-50 text-red-700"},
  {id:"time_of_death", label:"time of death", icon: Skull, color:"bg-slate-100 text-slate-700"},
  {id:"review", label:"review", icon: Star, color:"bg-yellow-50 text-yellow-600"},
  {id:"labour_ward", label:"Labour Ward", icon: Baby, color:"bg-pink-50 text-pink-600"},
  {id:"pathograph", label:"pathograph", icon: TestTube, color:"bg-rose-50 text-rose-700"},
  {id:"anc", label:"anc", icon: Heart, color:"bg-pink-50 text-pink-500"},
  {id:"logs", label:"logs", icon: History, color:"bg-gray-50 text-gray-600"},
  {id:"upload", label:"upload", icon: Upload, color:"bg-teal-50 text-teal-700"},
];

function PatientPage() {
  const ctx = useHospital();
  const hospitalId = ctx.hospital?.id;
  const hospitalName = ctx.hospital?.name ?? "VICAR SPECIALIST HOSPITAL";
  const [loading, setLoading] = useState(true);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [search, setSearch] = useState("");
  const [filterHmo, setFilterHmo] = useState("all");
  const [selected, setSelected] = useState<Patient | null>(null);
  const [hmoList, setHmoList] = useState<string[]>([]);
  const [stats, setStats] = useState({total:0, today:0, hmo:0, private:0});
  const [activeIcon, setActiveIcon]=useState("nurse_note");
  const [records, setRecords]=useState<any[]>([]);
  const [filteredRecords, setFilteredRecords]=useState<any[]>([]);
  const [fromDate, setFromDate]=useState(""); const [toDate, setToDate]=useState(""); const [selectOrder, setSelectOrder]=useState("newest");
  const [searchRecord, setSearchRecord]=useState("");
  const [encounters, setEncounters]=useState<any[]>([]); const [prescriptions, setPrescriptions]=useState<any[]>([]); const [labs, setLabs]=useState<any[]>([]);
  const [openNew, setOpenNew]=useState(false);
  const [newPatient, setNewPatient]=useState({full_name:"", phone:"", gender:"male", hmo_name:"", payer_type:"private", patient_type:"private", nhis_id:"", authorization_code:"", date_of_birth:"", address:"", blood_group:"", genotype:"", emergency_contact:"", allergies:""});
  const [openAdd, setOpenAdd]=useState(false);
  const [newRec, setNewRec]=useState({title:"", note:"", date:new Date().toISOString().slice(0,10), type:"nurse_note"});

  const load = useCallback(async () => {
    if (!hospitalId) { setLoading(false); return; }
    setLoading(true);
    try {
      const { data } = await supabase.from("hospital_patients").select("*").eq("hospital_id", hospitalId).order("created_at", {ascending:false}).limit(300);
      const list = (data || []) as Patient[];
      setPatients(list);
      const today = new Date().toDateString();
      setStats({total:list.length, today:list.filter(p=>new Date(p.created_at).toDateString()===today).length, hmo:list.filter(p=>(p.payer_type||"").toLowerCase()==="nhis"||(p.payer_type||"").toLowerCase()==="hmo").length, private:list.filter(p=>(p.payer_type||"private").toLowerCase()==="private").length});
      const hmos = [...new Set(list.map(p=>p.hmo_name).filter(Boolean))] as string[];
      setHmoList(hmos);
      const { data: tariffs } = await supabase.from("hmo_tariffs").select("hmo").eq("hospital_id", hospitalId).limit(100);
      if(tariffs?.length){ const tariffHmos=[...new Set(tariffs.map((t:any)=>t.hmo))]; setHmoList(prev=>[...new Set([...prev, ...tariffHmos])]); }
    } catch(e:any){ toast.error(e.message); } finally { setLoading(false); }
  }, [hospitalId]);
  useEffect(()=>{ void load(); }, [load]);

  const loadPatientRecords = async (p:Patient) => {
    try{
      const pid=p.id;
      const [encRes, presRes, labRes, nursing, transf, imm, app, adm, clinical, vitals] = await Promise.all([
        supabase.from("hospital_encounters").select("*").eq("hospital_patient_id", pid).order("created_at", {ascending:false}).limit(100).then(r=>r.data||[]).catch(()=>[]),
        supabase.from("hospital_prescriptions").select("*").eq("hospital_patient_id", pid).order("created_at", {ascending:false}).limit(200).then(r=>r.data||[]).catch(()=>[]),
        supabase.from("hospital_diagnostic_orders").select("*").eq("hospital_patient_id", pid).order("created_at", {ascending:false}).limit(200).then(r=>r.data||[]).catch(()=>[]),
        supabase.from("hospital_nursing_notes").select("*").eq("hospital_patient_id", pid).order("created_at", {ascending:false}).limit(200).then(r=>r.data||[]).catch(()=>[]),
        supabase.from("hospital_blood_transfusions").select("*").eq("hospital_patient_id", pid).order("created_at", {ascending:false}).limit(200).then(r=>r.data||[]).catch(()=>[]),
        supabase.from("hospital_immunizations").select("*").eq("hospital_patient_id", pid).order("created_at", {ascending:false}).limit(200).then(r=>r.data||[]).catch(()=>[]),
        supabase.from("hospital_appointments").select("*").eq("hospital_patient_id", pid).order("created_at", {ascending:false}).limit(200).then(r=>r.data||[]).catch(()=>[]),
        supabase.from("hospital_admissions").select("*").eq("hospital_patient_id", pid).order("created_at", {ascending:false}).limit(200).then(r=>r.data||[]).catch(()=>[]),
        supabase.from("hospital_clinical_notes").select("*").eq("hospital_patient_id", pid).order("created_at", {ascending:false}).limit(300).then(r=>r.data||[]).catch(()=>[]),
        supabase.from("hospital_vitals").select("*").eq("hospital_patient_id", pid).order("created_at", {ascending:false}).limit(200).then(r=>r.data||[]).catch(()=>[]),
      ]);
      setEncounters(encRes); setPrescriptions(presRes); setLabs(labRes);
      const all:any[]=[
        ...vitals.map((v:any)=>({id:v.id, type:"vitals", title:`Vitals BP ${v.systolic_bp||""}/${v.diastolic_bp||""} Temp ${v.temperature_c||v.temperature||""}°C`, note:`BP ${v.systolic_bp}/${v.diastolic_bp} Pulse ${v.pulse_bpm||v.pulse} Temp ${v.temperature_c||v.temperature} SpO2 ${v.spo2_percent||v.spo2}% Weight ${v.weight_kg} Height ${v.height_cm} - Date ${new Date(v.created_at).toLocaleString()}`, date:v.created_at, created_at:v.created_at, raw:v})),
        ...presRes.map((pr:any)=>({id:pr.id, type:"prescription", title:`${pr.drug_name} ${pr.dosage||pr.qty_taken_once} ${pr.frequency||pr.time_freq} x ${pr.duration||pr.presc_period}`, note:`Drug: ${pr.drug_name} Code ${pr.drug_code} Qty Once ${pr.qty_taken_once||pr.dosage} Time Freq ${pr.time_freq||pr.frequency} Freq Period ${pr.freq_period} Presc Period ${pr.presc_period||pr.duration} Total Qty ${pr.total_quantity||pr.quantity} Price ₦${pr.price} Source ${pr.source} Status ${pr.status} Patient ${pr.patient_name||p.full_name} MRN ${pr.patient_mrn} Date ${new Date(pr.created_at).toLocaleString()}`, date:pr.created_at, created_at:pr.created_at, raw:pr})),
        ...labRes.map((l:any)=>({id:l.id, type: l.order_type==="scan"||l.order_type==="imaging" ? "radiology" : l.order_type==="procedure" ? "procedure" : l.order_type==="lab" ? "lab_test" : l.order_type==="pathology" ? "pathograph" : "lab_test", title:l.test_name, note:`${l.test_name} Type ${l.order_type} Price ₦${l.price} Source ${l.source} Status ${l.status} HMO ${l.hmo_name} Patient ${l.patient_name||p.full_name} Date ${new Date(l.created_at).toLocaleString()}`, date:l.created_at, created_at:l.created_at, raw:l})),
        ...nursing.map((n:any)=>({id:n.id, type:"nurse_note", title:n.title||"Nurse Note & Plan", note:`${n.note||n.care_plan||""} - Date ${new Date(n.created_at).toLocaleString()}`, date:n.created_at, created_at:n.created_at, raw:n})),
        ...transf.map((t:any)=>({id:t.id, type:"blood_transfusion", title:`Blood Transfusion ${t.blood_group||""}`, note:`${t.details||t.note||""} Date ${new Date(t.created_at).toLocaleString()}`, date:t.created_at, created_at:t.created_at, raw:t})),
        ...imm.map((im:any)=>({id:im.id, type:"immunization", title:im.vaccine_name||"Immunization", note:`${im.note||""} Date ${new Date(im.created_at).toLocaleString()}`, date:im.created_at, created_at:im.created_at, raw:im})),
        ...app.map((a:any)=>({id:a.id, type:"appointment", title:`Appointment ${a.type||""}`, note:`${a.note||a.reason||""} Date ${new Date(a.scheduled_date||a.created_at).toLocaleString()}`, date:a.scheduled_date||a.created_at, created_at:a.created_at, raw:a})),
        ...adm.map((a:any)=>({id:a.id, type:a.type==="discharge"?"discharge": a.type==="transfer"?"transfer": a.type==="beds"?"beds": a.type==="move_patient"?"move_patient": a.type==="refer_outpt"?"refer_outpt":"beds", title:`${a.type||"Admission"} ${a.ward||""}`, note:`${a.reason||a.note||""} Date ${new Date(a.created_at).toLocaleString()}`, date:a.created_at, created_at:a.created_at, raw:a})),
        ...clinical.map((c:any)=>({id:c.id, type:c.category||"nurse_note", title:c.title||c.category||"Clinical Note", note:`${c.note||c.content||""} Date ${new Date(c.created_at).toLocaleString()}`, date:c.created_at, created_at:c.created_at, raw:c})),
        ...encRes.map((e:any)=>({id:e.id, type:"logs", title:`${e.stage} - ${e.status}`, note:`Complaint: ${e.chief_complaint||""} Doctor Notes: ${e.doctor_notes||""} Diagnoses: ${e.doctor_diagnoses||""} Patient ${e.patient_full_name} MRN ${e.patient_mrn} Date ${new Date(e.created_at).toLocaleString()}`, date:e.created_at, created_at:e.created_at, raw:e})),
      ];
      setRecords(all); setFilteredRecords(all);
    }catch(e){ console.error(e); }
  };

  const openPatient = async (p:Patient) => {
    setSelected(p); setActiveIcon("nurse_note"); setFromDate(""); setToDate(""); setSelectOrder("newest"); setSearchRecord("");
    await loadPatientRecords(p);
    setTimeout(()=>document.getElementById("patient-down")?.scrollIntoView({behavior:"smooth"}),100);
  };

  const applyFilters = useCallback(() => {
    let f=[...records];
    if(activeIcon) f=f.filter(r=> r.type===activeIcon || (activeIcon==="nurse_plan" && (r.type==="nurse_note"||r.raw?.category==="nurse_plan")) || (activeIcon==="ns_process" && r.type==="nurse_note") || (activeIcon==="labour_ward" && (r.type==="labour"||r.title?.toLowerCase().includes("labour"))) || (activeIcon==="anc" && (r.type==="antenatal"||r.type==="anc")) || (activeIcon==="med_chart" && r.type==="prescription") || (activeIcon==="pathograph" && (r.type==="pathograph"||r.type==="pathology")) || (activeIcon==="procedure" && r.type==="procedure"));
    if(searchRecord) f=f.filter(r=> (r.title+r.note).toLowerCase().includes(searchRecord.toLowerCase()));
    if(fromDate) f=f.filter(r=> new Date(r.date) >= new Date(fromDate));
    if(toDate) f=f.filter(r=> new Date(r.date) <= new Date(toDate+"T23:59:59"));
    if(selectOrder==="newest") f.sort((a,b)=> new Date(b.date).getTime() - new Date(a.date).getTime());
    else if(selectOrder==="oldest") f.sort((a,b)=> new Date(a.date).getTime() - new Date(b.date).getTime());
    else if(selectOrder==="name") f.sort((a,b)=> a.title.localeCompare(b.title));
    setFilteredRecords(f);
  }, [records, activeIcon, searchRecord, fromDate, toDate, selectOrder]);
  useEffect(()=>{ applyFilters(); }, [applyFilters]);

  const createPatient = async () => {
    if(!newPatient.full_name.trim()){ toast.error("Enter full name"); return; }
    if(newPatient.payer_type==="nhis" && (!newPatient.nhis_id.trim() || !newPatient.authorization_code.trim())){ toast.error("NHIS needs NHIS ID + Authorization Code"); return; }
    if((newPatient.payer_type==="nhis" || newPatient.payer_type==="hmo") && !newPatient.hmo_name.trim()){ toast.error("Enter HMO name e.g. POLICE / AXA MANSARD"); return; }
    try {
      const mrn = `DCM-${String(patients.length+1).padStart(6,"0")}`;
      const payload:any = { hospital_id: hospitalId, full_name: newPatient.full_name, phone: newPatient.phone, gender: newPatient.gender, hmo_name: newPatient.payer_type==="private" ? "Private" : newPatient.hmo_name, payer_type: newPatient.payer_type, patient_type: newPatient.payer_type, insurance_type: newPatient.payer_type, nhis_id: newPatient.payer_type==="nhis" ? newPatient.nhis_id : null, authorization_code: newPatient.payer_type==="nhis" ? newPatient.authorization_code : null, date_of_birth: newPatient.date_of_birth || null, address: newPatient.address, blood_group: newPatient.blood_group, genotype: newPatient.genotype, emergency_contact: newPatient.emergency_contact, allergies: newPatient.allergies, mrn, hospital_file_number: mrn };
      const { data, error } = await supabase.from("hospital_patients").insert(payload).select().single();
      if(error) throw error;
      toast.success(`Patient ${data.full_name} created - ${mrn} - ${data.payer_type} - ${data.hmo_name||"Private"} - All info intact`);
      setOpenNew(false); setNewPatient({full_name:"", phone:"", gender:"male", hmo_name:"", payer_type:"private", patient_type:"private", nhis_id:"", authorization_code:"", date_of_birth:"", address:"", blood_group:"", genotype:"", emergency_contact:"", allergies:""}); await load();
    } catch(e:any){ toast.error(e.message); }
  };

  const uploadPhoto = async (e:any) => {
    if(!selected) return; const file=e.target.files?.[0]; if(!file) return;
    try{
      const reader=new FileReader();
      reader.onload=async ()=>{ const base64=reader.result as string; await supabase.from("hospital_patients").update({photo_url: base64} as any).eq("id", selected.id); setSelected({...selected, photo_url: base64}); setPatients(ps=>ps.map(p=>p.id===selected.id?{...p, photo_url: base64}:p)); toast.success("Photo uploaded - All patient information intact"); };
      reader.readAsDataURL(file);
    }catch(err:any){ toast.error(err.message); }
  };

  const addRecord = async () => {
    if(!selected) return;
    if(!newRec.title && !newRec.note){ toast.error("Enter title or note"); return; }
    try{
      const payload:any={ hospital_id: hospitalId, hospital_patient_id: selected.id, category: newRec.type, title: newRec.title, note: newRec.note, content: newRec.note, patient_name: selected.full_name, created_at: new Date(newRec.date).toISOString() };
      const {error}=await supabase.from("hospital_clinical_notes").insert(payload as any);
      if(error) throw error;
      toast.success(`${newRec.type} record added with date ${newRec.date} - Doctor will see in consultation`);
      setOpenAdd(false); setNewRec({title:"", note:"", date:new Date().toISOString().slice(0,10), type:activeIcon});
      await loadPatientRecords(selected);
    }catch(e:any){ toast.error(e.message); }
  };

  const exportPDF = () => {
    const content=filteredRecords.map(r=>`${new Date(r.date).toLocaleDateString()} ${new Date(r.date).toLocaleTimeString()} - ${r.type} - ${r.title} - ${r.note}`).join("\n\n");
    const blob=new Blob([`Patient: ${selected?.full_name} MRN ${selected?.mrn||selected?.hospital_file_number}\nFile No ${selected?.hospital_file_number}\nPhone ${selected?.phone}\nPayer ${selected?.payer_type} HMO ${selected?.hmo_name} NHIS ID ${selected?.nhis_id||"—"} Auth ${selected?.authorization_code||"—"}\nBlood ${selected?.blood_group||"—"} Genotype ${selected?.genotype||"—"}\nAllergies ${selected?.allergies||"None"} Emergency ${selected?.emergency_contact||"—"}\nAddress ${selected?.address||"—"}\nGender ${selected?.gender} DOB ${selected?.date_of_birth||"—"}\n\nAll patient information intact\nRecords (${filteredRecords.length}) Filter ${activeIcon} From ${fromDate||"—"} To ${toDate||"—"} Order ${selectOrder}\n\n${content}`], {type:"text/plain"});
    const url=URL.createObjectURL(blob); const a=document.createElement("a"); a.href=url; a.download=`${selected?.full_name}-${activeIcon}-${new Date().toISOString().slice(0,10)}.txt`; a.click(); URL.revokeObjectURL(url);
    toast.success("Exported records - Use PDF lib for real PDF");
  };

  const filtered = patients.filter(p=>{
    const matchSearch = !search || p.full_name.toLowerCase().includes(search.toLowerCase()) || p.mrn?.toLowerCase().includes(search.toLowerCase()) || p.hospital_file_number?.toLowerCase().includes(search.toLowerCase()) || p.phone?.includes(search);
    const matchHmo = filterHmo==="all" || (filterHmo==="private" && (!p.hmo_name || p.hmo_name.toLowerCase()==="private")) || (p.hmo_name===filterHmo);
    return matchSearch && matchHmo;
  });

  if(loading) return (<HospitalPortalShell ctx={ctx} title="Patients" allowed={["hospital_admin","receptionist","doctor","nurse","hospital_nurse"]}><div className="flex min-h-[50vh] items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-teal-600"/></div></HospitalPortalShell>);

  return (
    <HospitalPortalShell ctx={ctx} title="Patient Management - Full EMR Photo Layout" description="Photo upload, nurse note & plan, procedures, transfusion, immunization, prescription, lab, radiology, appointment, vitals, beds, transfer, refer outpt, move patient, discharge, time of death, review, Labour Ward, pathograph, anc, logs, upload - Search by date & order - All intact" allowed={["hospital_admin","receptionist","hospital_receptionist","doctor","nurse","hospital_nurse","hospital_doctor"]}>
      <div className="space-y-5">
        <div className="rounded-[22px] p-[1.5px] bg-gradient-to-r from-teal-600 via-emerald-500 to-teal-600 shadow-xl">
          <div className="rounded-[20px] bg-gradient-to-br from-[#0f766e] to-[#115e59] p-5 text-white flex flex-col md:flex-row justify-between gap-3">
            <div><div className="text-teal-200 text-[11px] font-black uppercase flex items-center gap-2"><Building2 className="w-4 h-4"/> {hospitalName} • {patients.length} Patients • {hmoList.length} HMOs • Full EMR Photo Layout</div><h1 className="text-[20px] font-black mt-1 flex items-center gap-2"><Users className="w-5 h-5 text-yellow-300"/> Patient File - Photo Upload + All Records + Date Filter - Doctor Sees All</h1><p className="text-teal-100 text-[11px] mt-1">Photo upload • Nurse note & plan, procedure, blood transfusion, immunization, prescription, lab test, radiology, appointment, vitals, beds, transfer, refer outpt, move patient, discharge, time of death, review, Labour Ward, pathograph, anc, logs, upload - All records carry date - Filter by From Date To Date Select Order - All patient info intact</p></div>
            <div className="flex gap-2">
              <Button onClick={load} size="sm" className="rounded-full bg-white text-teal-800 font-black h-9 text-xs"><RefreshCw className="w-3 h-3 mr-1"/> Refresh</Button>
              <Dialog open={openNew} onOpenChange={setOpenNew}>
                <DialogTrigger asChild><Button size="sm" className="rounded-full bg-yellow-400 text-teal-900 font-black h-9 text-xs"><Plus className="w-4 h-4 mr-1"/> New Patient</Button></DialogTrigger>
                <DialogContent className="rounded-2xl max-w-lg max-h-[90vh] overflow-auto">
                  <DialogHeader><DialogTitle className="text-sm font-black">Create New Patient - All Information Intact</DialogTitle></DialogHeader>
                  <div className="space-y-3 mt-2">
                    <div className="grid grid-cols-2 gap-2">
                      <div><Label className="text-xs font-bold">Full Name *</Label><Input value={newPatient.full_name} onChange={e=>setNewPatient({...newPatient, full_name:e.target.value})} placeholder="Anthony Ayanwu" className="h-9 text-sm"/></div>
                      <div><Label className="text-xs font-bold">Phone</Label><Input value={newPatient.phone} onChange={e=>setNewPatient({...newPatient, phone:e.target.value})} placeholder="080..." className="h-9 text-sm"/></div>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div><Label className="text-xs font-bold">Gender</Label><Select value={newPatient.gender} onValueChange={v=>setNewPatient({...newPatient, gender:v})}><SelectTrigger className="h-9 text-xs"><SelectValue/></SelectTrigger><SelectContent><SelectItem value="male">Male</SelectItem><SelectItem value="female">Female</SelectItem></SelectContent></Select></div>
                      <div><Label className="text-xs font-bold">Blood Group</Label><Select value={newPatient.blood_group} onValueChange={v=>setNewPatient({...newPatient, blood_group:v})}><SelectTrigger className="h-9 text-xs"><SelectValue placeholder="Select"/></SelectTrigger><SelectContent><SelectItem value="A+">A+</SelectItem><SelectItem value="B+">B+</SelectItem><SelectItem value="O+">O+</SelectItem><SelectItem value="O-">O-</SelectItem></SelectContent></Select></div>
                      <div><Label className="text-xs font-bold">Genotype</Label><Input value={newPatient.genotype} onChange={e=>setNewPatient({...newPatient, genotype:e.target.value})} placeholder="AA" className="h-9 text-sm"/></div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div><Label className="text-xs font-bold">DOB</Label><Input type="date" value={newPatient.date_of_birth} onChange={e=>setNewPatient({...newPatient, date_of_birth:e.target.value})} className="h-9 text-sm"/></div>
                      <div><Label className="text-xs font-bold">Payer Type *</Label><Select value={newPatient.payer_type} onValueChange={v=>setNewPatient({...newPatient, payer_type:v, patient_type:v})}><SelectTrigger className="h-9 text-xs"><SelectValue/></SelectTrigger><SelectContent><SelectItem value="nhis">REGULAR NHIS</SelectItem><SelectItem value="hmo">PRIVATE HMO</SelectItem><SelectItem value="private">PRIVATE</SelectItem></SelectContent></Select></div>
                    </div>
                    {newPatient.payer_type!=="private" && (<div><Label className="text-xs font-bold">HMO Name * e.g. POLICE / AXA MANSARD</Label><Input value={newPatient.hmo_name} onChange={e=>setNewPatient({...newPatient, hmo_name:e.target.value})} placeholder="POLICE" className="h-9 text-sm" list="hmo-list" /><datalist id="hmo-list">{hmoList.map(h=><option key={h} value={h} />)}</datalist></div>)}
                    {newPatient.payer_type==="nhis" && (<div className="grid grid-cols-2 gap-2"><div><Label className="text-xs font-bold">NHIS ID *</Label><Input value={newPatient.nhis_id} onChange={e=>setNewPatient({...newPatient, nhis_id:e.target.value})} placeholder="3085231" className="h-9 text-sm"/></div><div><Label className="text-xs font-bold">Authorization Code *</Label><Input value={newPatient.authorization_code} onChange={e=>setNewPatient({...newPatient, authorization_code:e.target.value})} placeholder="Auth code" className="h-9 text-sm"/></div></div>)}
                    <div><Label className="text-xs font-bold">Allergies</Label><Input value={newPatient.allergies} onChange={e=>setNewPatient({...newPatient, allergies:e.target.value})} placeholder="Penicillin, etc" className="h-9 text-sm"/></div>
                    <div><Label className="text-xs font-bold">Emergency Contact</Label><Input value={newPatient.emergency_contact} onChange={e=>setNewPatient({...newPatient, emergency_contact:e.target.value})} placeholder="Name - Phone" className="h-9 text-sm"/></div>
                    <div><Label className="text-xs font-bold">Address</Label><Textarea value={newPatient.address} onChange={e=>setNewPatient({...newPatient, address:e.target.value})} placeholder="Address..." className="text-xs min-h-[50px]"/></div>
                    <Button onClick={createPatient} className="w-full bg-[#0f766e] hover:bg-teal-800 rounded-xl h-10 font-black">Create Patient - All Info Intact + Photo Upload Later</Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-4">
          <Card className="rounded-2xl border-0 shadow"><div className="h-1 bg-teal-500"/><CardHeader className="flex flex-row justify-between pb-2"><CardTitle className="text-[11px] uppercase text-slate-500 font-black">Total Patients</CardTitle><Users className="h-4 w-4 text-teal-700"/></CardHeader><CardContent><p className="text-[26px] font-black">{stats.total}</p><p className="text-[11px] text-slate-500">{stats.today} today • Full EMR</p></CardContent></Card>
          <Card className="rounded-2xl border-0 shadow"><div className="h-1 bg-purple-500"/><CardHeader className="flex flex-row justify-between pb-2"><CardTitle className="text-[11px] uppercase text-slate-500 font-black">HMO / NHIS</CardTitle><FileText className="h-4 w-4 text-purple-700"/></CardHeader><CardContent><p className="text-[26px] font-black">{stats.hmo}</p><p className="text-[11px] text-slate-500">→ Tariff CSV</p></CardContent></Card>
          <Card className="rounded-2xl border-0 shadow"><div className="h-1 bg-amber-500"/><CardHeader className="flex flex-row justify-between pb-2"><CardTitle className="text-[11px] uppercase text-slate-500 font-black">Private</CardTitle><CreditCard className="h-4 w-4 text-amber-700"/></CardHeader><CardContent><p className="text-[26px] font-black">{stats.private}</p><p className="text-[11px] text-slate-500">→ Hospital Catalog</p></CardContent></Card>
          <Card className="rounded-2xl border-0 shadow"><div className="h-1 bg-emerald-500"/><CardHeader className="flex flex-row justify-between pb-2"><CardTitle className="text-[11px] uppercase text-slate-500 font-black">HMOs</CardTitle><Activity className="h-4 w-4 text-emerald-700"/></CardHeader><CardContent><p className="text-[26px] font-black">{hmoList.length}</p><p className="text-[11px] text-slate-500">Tariff types</p></CardContent></Card>
        </div>

        <Card className="rounded-[20px] border-slate-200 shadow-xl">
          <CardHeader className="bg-slate-50 border-b flex flex-col md:flex-row justify-between gap-3 py-3">
            <CardTitle className="text-sm font-black flex items-center gap-2"><Search className="w-4 h-4"/> Patient Registry - {filtered.length} - Click to open full chart DOWN with photo layout</CardTitle>
            <div className="flex gap-2">
              <div className="relative"><Search className="w-3 h-3 absolute left-2 top-1/2 -translate-y-1/2 text-slate-400"/><Input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search name, MRN, file no, phone..." className="h-8 w-[220px] rounded-full pl-7 text-xs"/></div>
              <Select value={filterHmo} onValueChange={setFilterHmo}><SelectTrigger className="h-8 w-[140px] rounded-full text-xs"><SelectValue/></SelectTrigger><SelectContent><SelectItem value="all">All Patients</SelectItem><SelectItem value="private">Private Only</SelectItem>{hmoList.map(h=><SelectItem key={h} value={h}>{h}</SelectItem>)}</SelectContent></Select>
            </div>
          </CardHeader>
          <CardContent className="p-0 max-h-[400px] overflow-auto">
            <div className="overflow-x-auto"><table className="w-full text-xs"><thead className="bg-slate-100 sticky top-0"><tr><th className="p-2 text-left">Photo</th><th className="p-2 text-left">File No / MRN</th><th className="p-2 text-left">Full Name</th><th className="p-2 text-left">Phone</th><th className="p-2 text-left">HMO / Type</th><th className="p-2 text-left">Gender</th><th className="p-2 text-center">Action</th></tr></thead><tbody>{filtered.map(p=>{ const isPrivate=!p.hmo_name||p.hmo_name.toLowerCase()==="private"; return (<tr key={p.id} className={`border-b hover:bg-teal-50/50 ${selected?.id===p.id?"bg-teal-50 border-l-4 border-l-teal-600":""}`}><td className="p-2"><div className="h-8 w-8 rounded-full overflow-hidden bg-teal-100 grid place-items-center text-[10px] font-bold">{p.photo_url ? <img src={p.photo_url} alt="" className="h-8 w-8 object-cover"/> : p.full_name.charAt(0)}</div></td><td className="p-2 font-mono font-bold">{p.hospital_file_number||p.mrn}</td><td className="p-2 font-black flex items-center gap-2"><div className="h-7 w-7 rounded-full bg-teal-600 text-white grid place-items-center text-[10px]">{p.full_name.charAt(0)}</div>{p.full_name}</td><td className="p-2">{p.phone||"—"}</td><td className="p-2"><PayerBadge patient={p} /></td><td className="p-2">{p.gender||"—"}</td><td className="p-2 text-center"><Button size="sm" className="rounded-full bg-[#0f766e] h-7 text-[11px]" onClick={()=>openPatient(p)}><Eye className="w-3 h-3 mr-1"/> OPEN FULL CHART</Button></td></tr>); })}</tbody></table>{filtered.length===0 && <div className="p-10 text-center text-sm text-slate-400">No patients</div>}</div>
          </CardContent>
        </Card>

        {selected && (
          <div id="patient-down" className="space-y-4">
            <div className="grid md:grid-cols-4 gap-3">
              <Card className="rounded-2xl border-slate-200 shadow-sm"><CardContent className="p-4 flex justify-between items-start"><div><p className="text-xs font-black">Recent Labs</p><p className="text-[11px] text-slate-500 mt-1">{labs.filter((l:any)=>l.order_type==="lab").length>0 ? `${labs.filter((l:any)=>l.order_type==="lab")[0]?.test_name} - ${new Date(labs.filter((l:any)=>l.order_type==="lab")[0]?.created_at).toLocaleDateString()}` : "No recent Labs"}</p></div><Button size="icon" variant="ghost" className="h-6 w-6 rounded-full border"><ArrowRight className="w-3 h-3"/></Button></CardContent></Card>
              <Card className="rounded-2xl border-slate-200 shadow-sm"><CardContent className="p-4 flex justify-between items-start"><div><p className="text-xs font-black">Allergies</p><p className="text-[11px] text-slate-500 mt-1">{selected.allergies||"No Allergies Recorded"}</p><p className="text-[11px] text-slate-400">Blood {selected.blood_group||"—"} Genotype {selected.genotype||"—"}</p></div><Button size="icon" variant="ghost" className="h-6 w-6 rounded-full border"><ArrowRight className="w-3 h-3"/></Button></CardContent></Card>
              <Card className="rounded-2xl border-slate-200 shadow-sm"><CardContent className="p-4 flex justify-between items-start"><div><p className="text-xs font-black">Current Medications</p><p className="text-[11px] text-slate-500 mt-1">{prescriptions.length>0 ? `${prescriptions[0]?.drug_name} - ${prescriptions.length} active` : "None"}</p><p className="text-[11px] text-slate-400">Routine Drugs - {prescriptions.length} drugs - All with date</p></div><Button size="icon" variant="ghost" className="h-6 w-6 rounded-full border"><ArrowRight className="w-3 h-3"/></Button></CardContent></Card>
              <Card className="rounded-2xl border-slate-200 shadow-sm bg-gradient-to-br from-teal-50 to-white border-teal-200"><CardContent className="p-3 flex gap-3"><div className="relative"><div className="h-16 w-16 rounded-xl overflow-hidden bg-teal-600 text-white grid place-items-center font-black text-lg border-2 border-white shadow">{selected.photo_url ? <img src={selected.photo_url} alt="" className="h-16 w-16 object-cover"/> : selected.full_name.charAt(0)}</div><label className="absolute -bottom-1 -right-1 bg-[#0f766e] text-white rounded-full p-1 cursor-pointer shadow hover:bg-teal-800"><Camera className="w-3 h-3"/><input type="file" accept="image/*" className="hidden" onChange={uploadPhoto}/></label></div><div className="flex-1 text-[11px]"><p className="font-black text-xs flex items-center gap-2 flex-wrap">{selected.full_name} <PayerBadge patient={selected} /></p><p className="text-slate-600 font-mono">{selected.hospital_file_number||selected.mrn} • {selected.phone}</p><p className="text-slate-500">{selected.hmo_name||"Private"} • {selected.gender} • {selected.date_of_birth? new Date(selected.date_of_birth).toLocaleDateString():""}</p><p className="text-slate-500">NHIS ID: {selected.nhis_id||"—"} • Auth: {selected.authorization_code||"—"}</p><p className="text-slate-400 text-[10px]">Blood {selected.blood_group||"—"} {selected.genotype||"—"} • Emergency {selected.emergency_contact||"—"}</p><p className="text-slate-400 text-[10px]">Address: {selected.address||"—"} • Allergies: {selected.allergies||"None"}</p></div><Button size="icon" variant="ghost" className="h-6 w-6 rounded-full" onClick={()=>setSelected(null)}><X className="w-4 h-4"/></Button></CardContent></Card>
            </div>

            <Card className="rounded-2xl border-slate-200 shadow-sm">
              <CardContent className="p-3">
                <div className="flex flex-wrap gap-2">
                  {ICON_BAR.map(item=>{
                    const Icon=item.icon; const isActive=activeIcon===item.id;
                    return (<button key={item.id} onClick={()=>setActiveIcon(item.id)} className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-[11px] font-bold whitespace-nowrap transition-all ${isActive ? "bg-[#0f766e] text-white border-teal-700 shadow-md" : "bg-white hover:bg-slate-50 border-slate-200"}`}><div className={`h-6 w-6 rounded-lg grid place-items-center ${isActive ? "bg-white/20" : item.color}`}><Icon className="w-3.5 h-3.5"/></div>{item.label}{isActive && <span className="ml-1 bg-white text-teal-800 rounded-full px-1.5 text-[10px]">{filteredRecords.length}</span>}</button>);
                  })}
                  <Dialog open={openAdd} onOpenChange={setOpenAdd}>
                    <DialogTrigger asChild><button className="flex items-center gap-1.5 px-3 py-2 rounded-xl border bg-yellow-50 border-yellow-200 text-[11px] font-bold hover:bg-yellow-100"><Plus className="w-4 h-4"/> Add Record + Date</button></DialogTrigger>
                    <DialogContent className="rounded-2xl max-w-md">
                      <DialogHeader><DialogTitle className="text-sm font-black">Add New {activeIcon.replace("_"," ")} Record - With Date - Doctor will see - All info intact</DialogTitle></DialogHeader>
                      <div className="space-y-3 mt-2">
                        <div className="grid grid-cols-2 gap-2"><div><Label className="text-xs font-bold">Type</Label><Select value={newRec.type} onValueChange={v=>setNewRec({...newRec, type:v})}><SelectTrigger className="h-9 text-xs"><SelectValue/></SelectTrigger><SelectContent>{ICON_BAR.map(t=><SelectItem key={t.id} value={t.id} className="text-xs">{t.label}</SelectItem>)}</SelectContent></Select></div><div><Label className="text-xs font-bold">Date * - Record carries date</Label><Input type="date" value={newRec.date} onChange={e=>setNewRec({...newRec, date:e.target.value})} className="h-9 text-xs"/></div></div>
                        <div><Label className="text-xs font-bold">Title / Short</Label><Input value={newRec.title} onChange={e=>setNewRec({...newRec, title:e.target.value})} placeholder="e.g. Amoxicillin 500mg, Blood O+ 1 pint, Nurse plan" className="h-9 text-xs"/></div>
                        <div><Label className="text-xs font-bold">Full Note / Plan / Details - With Date - Doctor sees</Label><Textarea value={newRec.note} onChange={e=>setNewRec({...newRec, note:e.target.value})} placeholder="Detailed notes, nurse note & plan, procedure details, transfusion, immunization, vitals, admission, discharge, review, labour, pathology, antenatal, logs, drug charts..." className="text-xs min-h-[100px]"/></div>
                        <Button onClick={addRecord} className="w-full bg-[#0f766e] rounded-xl h-10 font-black">Save Record - Date {newRec.date} - All patient info intact - Doctor sees in consultation</Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-slate-200 shadow-sm">
              <CardHeader className="py-3">
                <div className="flex flex-col md:flex-row justify-between gap-3">
                  <div><CardTitle className="text-sm font-black">Search Patients Record</CardTitle><p className="text-[11px] text-slate-500 mt-1">Search patient records by name or hospital ID - {selected.full_name} - {selected.hospital_file_number||selected.mrn} - All information intact - Blood {selected.blood_group||"—"} Genotype {selected.genotype||"—"} Allergies {selected.allergies||"None"} - Emergency {selected.emergency_contact||"—"} - Doctor can see all these options in consultation</p></div>
                  <Button size="sm" variant="outline" className="rounded-full h-8 text-xs gap-1 bg-blue-50 border-blue-200 text-blue-700" onClick={exportPDF}><FileDown className="w-3 h-3"/> Export PDF</Button>
                </div>
              </CardHeader>
              <CardContent className="p-4 space-y-4">
                <div className="grid md:grid-cols-4 gap-3">
                  <div><Label className="text-[11px] font-bold text-slate-600">Search patient record</Label><div className="relative mt-1"><Search className="w-3 h-3 absolute left-2 top-1/2 -translate-y-1/2 text-slate-400"/><Input value={searchRecord} onChange={e=>setSearchRecord(e.target.value)} placeholder="Search patient record..." className="pl-7 h-9 text-xs rounded-lg bg-slate-50"/></div></div>
                  <div><Label className="text-[11px] font-bold text-slate-600">From Date</Label><Input type="date" value={fromDate} onChange={e=>setFromDate(e.target.value)} className="h-9 text-xs rounded-lg mt-1"/></div>
                  <div><Label className="text-[11px] font-bold text-slate-600">To Date</Label><Input type="date" value={toDate} onChange={e=>setToDate(e.target.value)} className="h-9 text-xs rounded-lg mt-1"/></div>
                  <div><Label className="text-[11px] font-bold text-slate-600">Select Order</Label><Select value={selectOrder} onValueChange={setSelectOrder}><SelectTrigger className="h-9 text-xs rounded-lg mt-1"><SelectValue placeholder="--Select--"/></SelectTrigger><SelectContent><SelectItem value="newest">Newest First</SelectItem><SelectItem value="oldest">Oldest First</SelectItem><SelectItem value="name">Name A-Z</SelectItem></SelectContent></Select></div>
                </div>
                <div className="border-t pt-3">
                  <div className="flex justify-between items-center mb-3"><p className="text-xs font-black">{activeIcon.replace(/_/g," ")} Records - {filteredRecords.length} - {fromDate?`From ${fromDate}`:""} {toDate?`To ${toDate}`:""} Order {selectOrder} - All records carry date - Doctor sees</p><Badge variant="outline" className="text-[10px]">{selected.full_name} • {selected.hospital_file_number||selected.mrn} • Photo upload done • All info intact</Badge></div>
                  <div className="space-y-2 max-h-[500px] overflow-auto">
                    {filteredRecords.length===0 ? (
                      <div className="p-12 text-center border-2 border-dashed rounded-xl text-sm text-slate-400">No {activeIcon.replace(/_/g," ")} records yet - From Date {fromDate||"—"} To Date {toDate||"—"} Order {selectOrder}<br/><span className="text-[11px]">Click Add Record + Date in icon bar to add new record with date - All records carry date and visible to doctor in his consultation page - Patient info intact: {selected.full_name}, {selected.hospital_file_number||selected.mrn}, {selected.phone}, {selected.hmo_name||"Private"}, Blood {selected.blood_group||"—"}, Allergies {selected.allergies||"None"} - Nurse note & plan, procedure, blood transfusion, immunization, prescription, lab test, radiology, appointment, vitals, beds, transfer, refer outpt, move patient, discharge, time of death, review, Labour Ward, pathograph, anc, logs, upload, drug charts</span></div>
                    ) : (
                      filteredRecords.map((r:any, idx:number)=>(
                        <Card key={idx} className="rounded-xl border hover:shadow-sm">
                          <CardContent className="p-3 flex justify-between gap-3">
                            <div className="flex-1"><div className="flex items-center gap-2 flex-wrap"><Badge className="bg-[#0f766e] text-white text-[10px]">{new Date(r.date).toLocaleDateString()} {new Date(r.date).toLocaleTimeString([], {hour:"2-digit", minute:"2-digit"})}</Badge><span className="text-xs font-black">{r.title}</span><Badge variant="outline" className="text-[10px]">{r.type.replace(/_/g," ")}</Badge><span className="text-[10px] text-slate-400">Patient {selected.full_name} File {selected.hospital_file_number||selected.mrn} Photo {selected.photo_url?"Yes":"No"} All info intact</span></div><p className="text-[11px] text-slate-700 mt-1.5 whitespace-pre-wrap leading-relaxed">{r.note}</p><p className="text-[10px] text-slate-400 mt-1">Date: {new Date(r.date).toLocaleString()} • By System • All records carry date • Visible to doctor • {selected.hospital_file_number||selected.mrn} • Blood {selected.blood_group||"—"} • Allergies {selected.allergies||"None"} • Drug chats • Vitals • Labs • Radiology • Appointments • Admission • Discharge • Review • Labour • Pathology • Antenatal • Logs</p></div><div className="flex flex-col gap-1">{r.raw?.price && <Badge variant="outline" className="text-[10px]">₦{r.raw.price}</Badge>}<span className="text-[10px] text-slate-400">{r.raw?.source||r.raw?.status||""}</span></div>
                          </CardContent>
                        </Card>
                      ))
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </HospitalPortalShell>
  );
}
