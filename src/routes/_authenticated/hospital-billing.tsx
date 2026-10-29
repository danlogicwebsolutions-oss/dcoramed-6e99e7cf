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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { UserPlus, Users, FileClock, Wallet, Receipt, CheckCircle2, AlertTriangle, Search, Stethoscope, XCircle, Plus, DollarSign, ShieldCheck, Baby, Heart, User } from "lucide-react";

export const Route = createFileRoute("/_authenticated/hospital-reception")({
  component: ReceptionDesk,
});

type Patient = {
  id: string; full_name: string; mrn: string; phone: string; 
  payer_type: string; hmo_name: string | null; hmo_enrollee_id: string | null; hmo_provider: string | null;
  wallet_balance_kobo: number; owing_balance_kobo: number; created_at: string;
  is_principal: boolean; principal_id: string | null;
};

type Dependant = {
  id: string; principal_patient_id: string; hospital_id: string;
  name: string; hmo_id: string; phone: string; relationship: string; dob: string | null;
  is_off_age: boolean; visitation_blocked: boolean; blocked_reason: string | null;
  created_at: string; principal?: Patient;
};

type Visit = {
  id: string; patient_id: string; status: string; 
  payer_type: string; consultation_type: string; amount_due_kobo: number;
  amount_paid_kobo: number; created_at: string; closed_at: string | null;
  patient?: Patient;
};

type PriceItem = { id: string; name: string; price_kobo: number; category: string; };

const naira = (k: number) => `₦${(k/100).toLocaleString("en-NG", {minimumFractionDigits:2})}`;
const toKobo = (n: string) => Math.round(Number(n||0)*100);

function calcAge(dobStr: string): number {
  if (!dobStr) return 0;
  const dob = new Date(dobStr);
  const diff = Date.now() - dob.getTime();
  return Math.floor(diff / (1000*60*60*24*365.25));
}

function ReceptionDesk() {
  const ctx = useHospital();
  const hospitalId = ctx.hospital?.id;
  const jobRole = String(ctx.jobRole || (ctx as any).rawRole || "").toLowerCase();
  const isNhisDesk = ["nhis_front_desk","nhis_officer"].includes(jobRole);
  const isAdmin = ["hospital_admin","hospital_it"].includes(jobRole);

  const [patients, setPatients] = useState<Patient[]>([]);
  const [principals, setPrincipals] = useState<Patient[]>([]);
  const [dependants, setDependants] = useState<Dependant[]>([]);
  const [visits, setVisits] = useState<Visit[]>([]);
  const [owingPatients, setOwingPatients] = useState<Patient[]>([]);
  const [prices, setPrices] = useState<PriceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const [form, setForm] = useState({
    full_name: "", phone: "", age: "", gender: "male",
    payer_type: "private", hmo_name: "", hmo_enrollee_id: "",
    consultation_type: "general_consultation",
    registration_price_id: "", payment_method: "cash",
    // Principal / Dependant
    registration_mode: "principal", // principal | dependant
    principal_patient_id: "",
    dependant_name: "", dependant_hmo_id: "", dependant_phone: "",
    dependant_relationship: "child", dependant_dob: "",
  });

  const consultationTypes = [
    { value: "general_consultation", label: "General Consultation", price_kobo: 500000 },
    { value: "specialist_consultation", label: "Specialist Consultation", price_kobo: 1000000 },
    { value: "emergency_consultation", label: "Emergency Consultation", price_kobo: 1500000 },
    { value: "follow_up", label: "Follow-up Visit", price_kobo: 300000 },
    { value: "anc", label: "ANC Visit", price_kobo: 400000 },
  ];

  const paymentOptions = [
    { value: "cash", label: "Cash Payment" },
    { value: "transfer", label: "Bank Transfer" },
    { value: "pos", label: "POS" },
    { value: "wallet", label: "Patient Wallet" },
    { value: "owing", label: "Owing / Credit - Add to Profile" },
    { value: "wallet_cash", label: "Wallet + Cash Mix" },
  ];

  const payerOptions = [
    { value: "private", label: "Private Patient" },
    { value: "hmo", label: "HMO Patient" },
    { value: "nhis", label: "NHIS Patient" },
    { value: "retainer", label: "Retainer / Company" },
  ];

  const relationshipOptions = [
    { value: "spouse", label: "Spouse - No 18 years rule - Allowed as Principal" },
    { value: "child", label: "Child - Must be < 18 years" },
    { value: "dependant", label: "Other Dependant - Must be < 18 years" },
  ];

  const loadAll = useCallback(async () => {
    if (!hospitalId) return;
    setLoading(true);
    try {
      const [{ data: pat }, { data: vis }, { data: priceList }, { data: dep }] = await Promise.all([
        supabase.from("hospital_patients").select("*").eq("hospital_id", hospitalId).order("created_at", {ascending:false}).limit(300),
        supabase.from("hospital_encounters").select("*, patient:hospital_patients(*)").eq("hospital_id", hospitalId).gte("created_at", new Date().toISOString().split("T")[0]).order("created_at", {ascending:false}),
        supabase.from("hospital_price_list").select("*").eq("hospital_id", hospitalId).eq("is_active", true).limit(100).then(r => r as any).catch(() => ({data: []})),
        supabase.from("hospital_dependants").select("*, principal:hospital_patients!principal_patient_id(*)").eq("hospital_id", hospitalId).order("created_at", {ascending:false}).limit(200).then(r => r as any).catch(() => ({data: []})),
      ]);
      const allPats = (pat || []) as Patient[];
      setPatients(allPats);
      setPrincipals(allPats.filter(p=> p.payer_type!=="private" && (p.is_principal!==false)));
      setVisits((vis as any) || []);
      setOwingPatients(allPats.filter((p:any) => (p.owing_balance_kobo||0) > 0));
      setDependants((dep || []) as Dependant[]);
      if (priceList && priceList.length > 0) {
        setPrices(priceList.map((p:any) => ({id:p.id, name:p.name, price_kobo: p.price_kobo || Math.round((p.price||0)*100), category:p.category||"consultation"})));
      } else {
        setPrices([
          {id:"reg_1", name:"Registration Fee - Private", price_kobo:200000, category:"registration"},
          {id:"reg_2", name:"Registration Fee - HMO", price_kobo:0, category:"registration"},
          {id:"card_1", name:"Hospital Card", price_kobo:100000, category:"registration"},
          ...consultationTypes.map(c => ({id:c.value, name:c.label, price_kobo:c.price_kobo, category:"consultation"})),
        ]);
      }
    } catch(e:any){ console.error(e); }
    setLoading(false);
  }, [hospitalId]);

  useEffect(()=>{ void loadAll(); }, [loadAll]);

  useEffect(()=>{
    if (!hospitalId) return;
    const ch = supabase.channel(`reception-v2-${hospitalId}`)
      .on("postgres_changes", {event:"*", schema:"public", table:"hospital_encounters", filter:`hospital_id=eq.${hospitalId}`}, ()=>void loadAll())
      .on("postgres_changes", {event:"*", schema:"public", table:"hospital_patients", filter:`hospital_id=eq.${hospitalId}`}, ()=>void loadAll())
      .on("postgres_changes", {event:"*", schema:"public", table:"hospital_dependants", filter:`hospital_id=eq.${hospitalId}`}, ()=>void loadAll())
      .subscribe();
    return ()=>{ void supabase.removeChannel(ch); };
  }, [hospitalId, loadAll]);

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    if (!hospitalId) return;

    const isDependantMode = form.registration_mode==="dependant";
    const selectedConsult = consultationTypes.find(c=>c.value===form.consultation_type);
    const selectedPrice = prices.find(p=>p.id===form.registration_price_id);
    const totalKobo = (selectedConsult?.price_kobo||0) + (selectedPrice?.price_kobo||0);

    // Age check for dependant
    if (isDependantMode) {
      if (!form.principal_patient_id) { toast.error("Select principal person for dependant"); return; }
      if (!form.dependant_name || !form.dependant_hmo_id) { toast.error("Enter dependant name and HMO ID"); return; }
      const age = calcAge(form.dependant_dob);
      const isSpouse = form.dependant_relationship==="spouse";
      const isOffAge = !isSpouse && age >= 18;
      
      try {
        toast.loading("Registering dependant...");
        const { error } = await supabase.from("hospital_dependants").insert({
          hospital_id: hospitalId,
          principal_patient_id: form.principal_patient_id,
          name: form.dependant_name,
          hmo_id: form.dependant_hmo_id,
          phone: form.dependant_phone,
          relationship: form.dependant_relationship,
          dob: form.dependant_dob || null,
          is_off_age: isOffAge,
          visitation_blocked: isOffAge,
          blocked_reason: isOffAge ? `Dependant is ${age} years old - Above 18 years limit. Only spouse exempt. Admin must open visitation.` : null,
        } as any);
        if (error) throw error;
        
        // Also create patient record for dependant with HMO ID showing on profile
        const principal = patients.find(p=>p.id===form.principal_patient_id);
        await supabase.from("hospital_patients").insert({
          hospital_id: hospitalId,
          full_name: form.dependant_name,
          phone: form.dependant_phone,
          payer_type: principal?.payer_type || form.payer_type,
          hmo_name: principal?.hmo_name || form.hmo_name,
          hmo_enrollee_id: form.dependant_hmo_id,
          mrn: `DEP-${Date.now().toString().slice(-6)}`,
          is_principal: false,
          principal_id: form.principal_patient_id,
          wallet_balance_kobo: 0,
          owing_balance_kobo: 0,
        } as any);

        toast.dismiss();
        if (isOffAge) {
          toast.error(`Dependant ${form.dependant_name} is ${age} years old - FLAGGED OFF AGE - Visitation CLOSED until admin opens it. Spouse exempt, but child/dependant monitored.`);
        } else {
          toast.success(`Dependant ${form.dependant_name} registered under principal ${principal?.full_name} - HMO ID ${form.dependant_hmo_id} attached to profile`);
        }
        setForm({...form, dependant_name:"", dependant_hmo_id:"", dependant_phone:"", dependant_dob:""});
        void loadAll();
        return;
      } catch(err:any){ toast.dismiss(); toast.error(err.message); return; }
    }

    // Principal registration
    if (!form.full_name) { toast.error("Enter full name"); return; }
    try {
      toast.loading("Registering principal...");
      let patientId = patients.find(p=>p.phone===form.phone && form.phone && p.full_name===form.full_name)?.id;
      if (!patientId) {
        const { data: newPat, error: patErr } = await supabase.from("hospital_patients").insert({
          hospital_id: hospitalId,
          full_name: form.full_name,
          phone: form.phone,
          gender: form.gender,
          payer_type: form.payer_type,
          hmo_name: form.hmo_name || null,
          hmo_enrollee_id: form.hmo_enrollee_id || null,
          hmo_provider: form.hmo_name || null,
          mrn: `MRN-${Date.now().toString().slice(-6)}`,
          is_principal: true,
          wallet_balance_kobo: 0,
          owing_balance_kobo: form.payment_method==="owing" ? totalKobo : 0,
        } as any).select("id").single();
        if (patErr) throw patErr;
        patientId = newPat.id;
      }

      const { data: enc, error: encErr } = await supabase.from("hospital_encounters").insert({
        hospital_id: hospitalId,
        patient_id: patientId,
        payer_type: form.payer_type,
        status: form.payer_type==="private" ? "awaiting_payment" : "opened",
        consultation_type: form.consultation_type,
        amount_due_kobo: totalKobo,
        amount_paid_kobo: form.payment_method==="owing" ? 0 : totalKobo,
        payment_method: form.payment_method,
        opened_by: jobRole,
        visit_opened_at: new Date().toISOString(),
      } as any).select("id").single();
      if (encErr) throw encErr;

      if (form.payment_method==="owing") {
        await supabase.from("hospital_patients").update({ owing_balance_kobo: totalKobo } as any).eq("id", patientId);
      }

      toast.dismiss();
      toast.success(`${form.full_name} - HMO ID ${form.hmo_enrollee_id||"N/A"} attached to profile - ${form.payer_type==="private" ? `Charged ${naira(totalKobo)} before vitals` : `Visit opened`}`);
      setForm({full_name:"", phone:"", age:"", gender:"male", payer_type:"private", hmo_name:"", hmo_enrollee_id:"", consultation_type:"general_consultation", registration_price_id:"", payment_method:"cash", registration_mode:"principal", principal_patient_id:"", dependant_name:"", dependant_hmo_id:"", dependant_phone:"", dependant_relationship:"child", dependant_dob:""});
      void loadAll();
    } catch(err:any){ toast.dismiss(); toast.error(err.message); }
  }

  async function sendToVitals(visitId: string, payerType: string) {
    if (payerType!=="private" && !isNhisDesk && !isAdmin) {
      toast.error("Only NHIS Front Desk can send HMO/NHIS patients to vitals");
      return;
    }
    const { error } = await supabase.from("hospital_encounters").update({ status:"awaiting_vitals", sent_to_vitals_at: new Date().toISOString() } as any).eq("id", visitId);
    if (error) toast.error(error.message); else { toast.success("Sent to vitals"); void loadAll(); }
  }

  async function closeVisit(visitId: string) {
    const { error } = await supabase.from("hospital_encounters").update({ status:"closed", closed_at: new Date().toISOString() } as any).eq("id", visitId);
    if (error) toast.error(error.message); else { toast.success("Visit closed"); void loadAll(); }
  }

  async function addOwing(patientId: string, amountStr: string) {
    const kobo = toKobo(amountStr);
    if (!kobo) return;
    const pat = patients.find(p=>p.id===patientId);
    const newOwing = (pat?.owing_balance_kobo||0) + kobo;
    const { error } = await supabase.from("hospital_patients").update({ owing_balance_kobo: newOwing } as any).eq("id", patientId);
    if (error) toast.error(error.message); else { toast.success(`Added ${naira(kobo)} to owing - Total ${naira(newOwing)}`); void loadAll(); }
  }

  async function payOwing(patientId: string, amountStr: string) {
    const kobo = toKobo(amountStr);
    if (!kobo) { toast.error("Enter amount"); return; }
    const pat = patients.find(p=>p.id===patientId);
    const current = pat?.owing_balance_kobo||0;
    if (kobo > current) { toast.error(`Cannot pay more than owing ${naira(current)}`); return; }
    const newOwing = current - kobo;
    const { error } = await supabase.from("hospital_patients").update({ owing_balance_kobo: newOwing } as any).eq("id", patientId);
    if (error) toast.error(error.message); 
    else { 
      toast.success(`Paid ${naira(kobo)} - Remaining owing ${naira(newOwing)}`); 
      void loadAll(); 
    }
  }

  async function unblockDependant(depId: string) {
    if (!isAdmin) { toast.error("Only admin can open blocked visitation"); return; }
    const { error } = await supabase.from("hospital_dependants").update({ visitation_blocked:false, blocked_reason:null, is_off_age:false } as any).eq("id", depId);
    if (error) toast.error(error.message); else { toast.success("Visitation opened by admin - Dependant can now have visit"); void loadAll(); }
  }

  const filteredPatients = patients.filter(p=> p.full_name.toLowerCase().includes(search.toLowerCase()) || p.mrn.toLowerCase().includes(search.toLowerCase()) || p.phone.includes(search) || (p.hmo_enrollee_id||"").toLowerCase().includes(search.toLowerCase()));
  const todayVisits = visits;

  return (
    <HospitalPortalShell ctx={ctx} title="Reception - HMO/NHIS ID + Dependants" description={`HMO ID shows on profile. ${dependants.length} dependants, ${principals.length} principals, ${visits.length} visits today.`} allowed={["hospital_receptionist","receptionist","front_desk","hospital_staff","records_officer","nhis_front_desk","cashier","billing_officer","hospital_admin","hospital_it"]}>
      <Tabs defaultValue="registration" className="space-y-4">
        <TabsList className="bg-white p-1.5 rounded-2xl border flex flex-wrap gap-1 h-auto">
          <TabsTrigger value="registration" className="rounded-xl text-xs font-bold data-[state=active]:bg-[#0f766e] data-[state=active]:text-white flex gap-1.5"><UserPlus className="w-3.5 h-3.5"/>New Registration + Dependant</TabsTrigger>
          <TabsTrigger value="patients" className="rounded-xl text-xs font-bold data-[state=active]:bg-[#0f766e] data-[state=active]:text-white"><Users className="w-3.5 h-3.5 mr-1"/>Patients HMO ID ({patients.length})</TabsTrigger>
          <TabsTrigger value="dependants" className="rounded-xl text-xs font-bold data-[state=active]:bg-purple-600 data-[state=active]:text-white"><Baby className="w-3.5 h-3.5 mr-1"/>Dependants ({dependants.length})</TabsTrigger>
          <TabsTrigger value="today" className="rounded-xl text-xs font-bold data-[state=active]:bg-[#0f766e] data-[state=active]:text-white"><FileClock className="w-3.5 h-3.5 mr-1"/>Today Queue ({todayVisits.length})</TabsTrigger>
          <TabsTrigger value="owing" className="rounded-xl text-xs font-bold data-[state=active]:bg-amber-600 data-[state=active]:text-white"><Receipt className="w-3.5 h-3.5 mr-1"/>Owing ({owingPatients.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="registration" className="space-y-4">
          <Card className="rounded-2xl border-slate-200 shadow-sm"><CardHeader className="border-b"><CardTitle className="text-sm font-black flex gap-2"><ShieldCheck className="w-4 h-4 text-[#0f766e]"/> Register Patient - HMO/NHIS ID Shows on Profile Name</CardTitle></CardHeader>
            <CardContent className="p-5">
              <form onSubmit={handleRegister} className="grid md:grid-cols-2 gap-4 text-xs">
                {/* MODE SELECTOR */}
                <div className="md:col-span-2 grid grid-cols-2 gap-3 p-3 rounded-xl bg-slate-900">
                  <Button type="button" onClick={()=>setForm({...form, registration_mode:"principal"})} className={`h-12 rounded-xl font-black text-xs ${form.registration_mode==="principal" ? "bg-[#0f766e] text-white" : "bg-white text-black"}`}><User className="w-4 h-4 mr-1"/>Principal Person Registration</Button>
                  <Button type="button" onClick={()=>setForm({...form, registration_mode:"dependant"})} className={`h-12 rounded-xl font-black text-xs ${form.registration_mode==="dependant" ? "bg-purple-600 text-white" : "bg-white text-black"}`}><Baby className="w-4 h-4 mr-1"/>Dependant Under Principal</Button>
                </div>

                {form.registration_mode==="principal" ? (
                  <>
                    <div className="space-y-1.5"><Label className="font-bold">Full Name * Principal</Label><Input required value={form.full_name} onChange={e=>setForm({...form, full_name:e.target.value})} placeholder="Principal Full Name" className="h-10 font-bold bg-slate-50 border-2"/></div>
                    <div className="space-y-1.5"><Label className="font-bold">Phone</Label><Input value={form.phone} onChange={e=>setForm({...form, phone:e.target.value})} placeholder="080..." className="h-10 bg-slate-50"/></div>
                    <div className="space-y-1.5"><Label className="font-bold">Gender</Label>
                      <Select value={form.gender} onValueChange={v=>setForm({...form, gender:v})}><SelectTrigger className="h-10 bg-white border-2 font-bold"><SelectValue/></SelectTrigger><SelectContent><SelectItem value="male">Male</SelectItem><SelectItem value="female">Female</SelectItem></SelectContent></Select>
                    </div>
                    <div className="space-y-1.5"><Label className="font-bold">Payer Type * Clickable</Label>
                      <Select value={form.payer_type} onValueChange={v=>setForm({...form, payer_type:v})}><SelectTrigger className="h-10 bg-white border-2 border-black font-black"><SelectValue/></SelectTrigger><SelectContent>{payerOptions.map(o=><SelectItem key={o.value} value={o.value} className="font-bold">{o.label}</SelectItem>)}</SelectContent></Select>
                    </div>
                    {(form.payer_type==="hmo"||form.payer_type==="nhis") && (
                      <>
                        <div className="space-y-1.5"><Label className="font-bold">HMO / NHIS Name *</Label><Input value={form.hmo_name} onChange={e=>setForm({...form, hmo_name:e.target.value})} placeholder="e.g. AVON, NHIS, HYGEA" className="h-10 bg-purple-50 border-purple-200 font-bold"/></div>
                        <div className="space-y-1.5"><Label className="font-bold">HMO / NHIS Patient ID * Shows on profile third line attached to info</Label><Input required={form.payer_type!=="private"} value={form.hmo_enrollee_id} onChange={e=>setForm({...form, hmo_enrollee_id:e.target.value})} placeholder="Enrollee ID e.g. AVON-123456" className="h-10 bg-purple-50 border-2 border-purple-600 font-black"/></div>
                      </>
                    )}
                    <div className="space-y-1.5"><Label className="font-bold">Consultation Type - Clickable - Private charged before vitals</Label>
                      <Select value={form.consultation_type} onValueChange={v=>setForm({...form, consultation_type:v})}><SelectTrigger className="h-10 bg-white border-2 border-black font-black"><SelectValue/></SelectTrigger><SelectContent>{consultationTypes.map(c=><SelectItem key={c.value} value={c.value} className="font-bold">{c.label} - {naira(c.price_kobo)}</SelectItem>)}</SelectContent></Select>
                    </div>
                    <div className="space-y-1.5"><Label className="font-bold">Registration / Fixed Price - Clickable dropdown</Label>
                      <Select value={form.registration_price_id} onValueChange={v=>setForm({...form, registration_price_id:v})}><SelectTrigger className="h-10 bg-white border-2 font-bold"><SelectValue placeholder="Select Registration Fee, Card, etc"/></SelectTrigger><SelectContent>{prices.map(p=><SelectItem key={p.id} value={p.id} className="font-bold">{p.name} - {naira(p.price_kobo)}</SelectItem>)}</SelectContent></Select>
                    </div>
                    <div className="space-y-1.5"><Label className="font-bold">Payment Method * All options including Wallet - Clickable</Label>
                      <Select value={form.payment_method} onValueChange={v=>setForm({...form, payment_method:v})}><SelectTrigger className="h-10 bg-white border-2 border-black font-black"><SelectValue/></SelectTrigger><SelectContent>{paymentOptions.map(o=><SelectItem key={o.value} value={o.value} className="font-bold">{o.label}</SelectItem>)}</SelectContent></Select>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="md:col-span-2 p-3 rounded-xl bg-purple-50 border-2 border-purple-200">
                      <p className="font-black text-purple-900 text-xs flex gap-2"><Baby className="w-4 h-4"/> DEPENDANT REGISTRATION UNDER PRINCIPAL - Fields: HMO ID, Name, Phone, Relationship, DOB - Age monitoring</p>
                    </div>
                    <div className="space-y-1.5"><Label className="font-bold">Select Principal Person * Clickable dropdown</Label>
                      <Select value={form.principal_patient_id} onValueChange={v=>setForm({...form, principal_patient_id:v})}><SelectTrigger className="h-11 bg-white border-2 border-purple-600 font-black"><SelectValue placeholder="Search principal - HMO ID shows"/></SelectTrigger><SelectContent>{principals.map(p=><SelectItem key={p.id} value={p.id} className="font-bold">{p.full_name} - {p.mrn} - HMO ID: {p.hmo_enrollee_id||"No ID"} - {p.hmo_name||p.payer_type}</SelectItem>)}</SelectContent></Select>
                    </div>
                    <div className="space-y-1.5"><Label className="font-bold">Relationship * Clickable - Spouse exempt from 18yrs rule</Label>
                      <Select value={form.dependant_relationship} onValueChange={v=>setForm({...form, dependant_relationship:v})}><SelectTrigger className="h-10 bg-white border-2 border-black font-black"><SelectValue/></SelectTrigger><SelectContent>{relationshipOptions.map(o=><SelectItem key={o.value} value={o.value} className="font-bold">{o.label}</SelectItem>)}</SelectContent></Select>
                    </div>
                    <div className="space-y-1.5"><Label className="font-bold">Dependant Full Name *</Label><Input required value={form.dependant_name} onChange={e=>setForm({...form, dependant_name:e.target.value})} placeholder="Dependant Name" className="h-10 font-bold bg-white border-2"/></div>
                    <div className="space-y-1.5"><Label className="font-bold">Dependant HMO / NHIS ID * Shows on profile</Label><Input required value={form.dependant_hmo_id} onChange={e=>setForm({...form, dependant_hmo_id:e.target.value})} placeholder="e.g. DEP-AVON-789" className="h-10 font-black bg-purple-50 border-2 border-purple-600"/></div>
                    <div className="space-y-1.5"><Label className="font-bold">Dependant Phone</Label><Input value={form.dependant_phone} onChange={e=>setForm({...form, dependant_phone:e.target.value})} placeholder="Phone" className="h-10 bg-slate-50"/></div>
                    <div className="space-y-1.5"><Label className="font-bold">Date of Birth * For NHIS age check - If >18 and not spouse, flagged off age</Label><Input type="date" value={form.dependant_dob} onChange={e=>setForm({...form, dependant_dob:e.target.value})} className="h-10 bg-white border-2 font-bold"/></div>
                    {form.dependant_dob && (
                      <div className="md:col-span-2 p-3 rounded-xl border-2 font-black text-xs flex gap-2" style={{backgroundColor: (calcAge(form.dependant_dob)>=18 && form.dependant_relationship!=="spouse") ? "#fee2e2" : "#dcfce7", borderColor: (calcAge(form.dependant_dob)>=18 && form.dependant_relationship!=="spouse") ? "#dc2626" : "#16a34a", color: (calcAge(form.dependant_dob)>=18 && form.dependant_relationship!=="spouse") ? "#991b1b" : "#166534"}}>
                        {calcAge(form.dependant_dob)>=18 && form.dependant_relationship!=="spouse" ? <><AlertTriangle className="w-4 h-4"/> FLAGGED: Dependant is {calcAge(form.dependant_dob)} years old - OFF AGE - Visitation will be CLOSED until admin opens. Spouse exempt, children/dependant monitored.</> : <><CheckCircle2 className="w-4 h-4"/> OK: Dependant is {calcAge(form.dependant_dob)} years - {form.dependant_relationship==="spouse" ? "Spouse exempt from 18yrs rule - Allowed as principal" : "Within NHIS limit (<18)"}</>}
                      </div>
                    )}
                  </>
                )}
                <div className="md:col-span-2 flex gap-3 pt-2"><Button type="submit" className="flex-1 bg-[#0f766e] hover:bg-teal-800 text-white font-black h-12 rounded-xl text-sm"><Plus className="w-4 h-4 mr-1"/>{form.registration_mode==="principal" ? "Register Principal - HMO ID Attached to Profile" : "Register Dependant Under Principal"}</Button><Button type="button" variant="outline" onClick={()=>setForm({full_name:"", phone:"", age:"", gender:"male", payer_type:"private", hmo_name:"", hmo_enrollee_id:"", consultation_type:"general_consultation", registration_price_id:"", payment_method:"cash", registration_mode:"principal", principal_patient_id:"", dependant_name:"", dependant_hmo_id:"", dependant_phone:"", dependant_relationship:"child", dependant_dob:""})} className="h-12 rounded-xl">Reset</Button></div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="patients" className="space-y-3">
          <div className="flex gap-2"><div className="relative flex-1"><Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400"/><Input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search name, MRN, HMO ID, phone - HMO ID shows on profile" className="pl-9 h-10 bg-white rounded-xl border-2 font-bold"/></div></div>
          <div className="grid md:grid-cols-2 gap-3">{filteredPatients.slice(0,60).map(p=>(
            <Card key={p.id} className="rounded-2xl border-slate-200 shadow-sm hover:border-teal-200"><CardContent className="p-4 flex justify-between items-center">
              <div className="flex-1">
                <p className="font-black text-sm flex items-center gap-2">{p.full_name} <Badge className="text-[10px] bg-slate-900 text-white font-black">{p.mrn}</Badge> {p.hmo_enrollee_id && <Badge className="bg-purple-600 text-white font-black text-[10px]"><ShieldCheck className="w-3 h-3 mr-1"/>HMO ID: {p.hmo_enrollee_id}</Badge>}</p>
                <p className="text-xs text-slate-700 font-bold mt-1">Third Profile Line: {p.full_name} | MRN: {p.mrn} | HMO ID: {p.hmo_enrollee_id||"No ID"} | HMO: {p.hmo_name||p.hmo_provider||p.payer_type.toUpperCase()} | Phone: {p.phone||"N/A"}</p>
                <p className="text-[11px] text-slate-500">Wallet {naira(p.wallet_balance_kobo||0)} {(p.owing_balance_kobo||0)>0 && <span className="text-red-600 font-black">• Owing {naira(p.owing_balance_kobo)}</span>} {p.is_principal===false && <span className="text-purple-600 font-bold">• Dependant of {patients.find(pr=>pr.id===p.principal_id)?.full_name||p.principal_id}</span>}</p>
              </div>
              <Button size="sm" className="bg-[#0f766e] text-white rounded-xl text-xs font-bold" onClick={()=>{ setForm({...form, registration_mode:"principal", full_name:p.full_name, phone:p.phone, payer_type:p.payer_type, hmo_name:p.hmo_name||"", hmo_enrollee_id:p.hmo_enrollee_id||""}); toast.success(`Loaded ${p.full_name} - HMO ID ${p.hmo_enrollee_id||"N/A"} - For new visit`); }}>Open Visit</Button>
            </CardContent></Card>
          ))}</div>
        </TabsContent>

        <TabsContent value="dependants" className="space-y-3">
          {dependants.length===0 ? <Card className="rounded-2xl"><CardContent className="p-8 text-center text-xs text-slate-400">No dependants yet - Register dependant under principal</CardContent></Card> : dependants.map(d=> {
            const age = d.dob ? calcAge(d.dob) : 0;
            const isOffAge = d.is_off_age || d.visitation_blocked;
            return (
              <Card key={d.id} className={`rounded-2xl shadow-sm ${isOffAge ? "border-red-300 bg-red-50/40" : "border-slate-200"}`}><CardContent className="p-4 space-y-2">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-black text-sm flex gap-2 items-center"><Baby className="w-4 h-4 text-purple-600"/>{d.name} <Badge className="bg-purple-600 text-white text-[10px] font-black">HMO ID: {d.hmo_id}</Badge> <Badge variant="outline" className="text-[10px] font-bold bg-white">{d.relationship.toUpperCase()}</Badge> {d.relationship==="spouse" ? <Badge className="bg-emerald-600 text-white text-[10px]"><Heart className="w-3 h-3 mr-1"/>Spouse - No age rule - Allowed as principal</Badge> : isOffAge ? <Badge className="bg-red-600 text-white text-[10px] animate-pulse"><AlertTriangle className="w-3 h-3 mr-1"/>OFF AGE {age}Y - Visitation CLOSED - Admin must open</Badge> : <Badge className="bg-emerald-100 text-emerald-700 text-[10px]">{age} years - Within limit</Badge>}</p>
                    <p className="text-xs font-bold text-slate-700 mt-1">Principal: { (d.principal as any)?.full_name || patients.find(p=>p.id===d.principal_patient_id)?.full_name || d.principal_patient_id} | Principal HMO ID: {(d.principal as any)?.hmo_enrollee_id || patients.find(p=>p.id===d.principal_patient_id)?.hmo_enrollee_id || "N/A"} | Dependant Phone: {d.phone||"N/A"} | DOB: {d.dob||"No DOB"} ({age} years)</p>
                    {d.blocked_reason && <p className="text-[11px] text-red-600 font-bold bg-white p-2 rounded-lg border border-red-200 mt-2">{d.blocked_reason}</p>}
                  </div>
                  <div className="flex gap-2">
                    {isOffAge && isAdmin && <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black" onClick={()=>unblockDependant(d.id)}><CheckCircle2 className="w-3.5 h-3.5 mr-1"/>Admin Open Visitation</Button>}
                    {isOffAge && !isAdmin && <Badge variant="outline" className="bg-white border-red-300 text-red-600 font-black text-[10px]">Blocked - Wait Admin</Badge>}
                    {!isOffAge && <Badge className="bg-emerald-600 text-white font-black text-[10px]"><CheckCircle2 className="w-3 h-3 mr-1"/>Visitation Open</Badge>}
                  </div>
                </div>
              </CardContent></Card>
            );
          })}
        </TabsContent>

        <TabsContent value="today" className="space-y-3">
          {todayVisits.length===0 ? <Card className="rounded-2xl"><CardContent className="p-8 text-center text-xs text-slate-400">No visits today</CardContent></Card> : todayVisits.map(v=>(
            <Card key={v.id} className="rounded-2xl border-slate-200 shadow-sm"><CardContent className="p-4 space-y-3">
              <div className="flex justify-between items-start">
                <div><p className="font-black text-sm flex items-center gap-2">{v.patient?.full_name||"Patient"} {v.status!=="closed" && <Badge className="bg-emerald-600 text-white font-black text-[10px] animate-pulse"><CheckCircle2 className="w-3 h-3 mr-1"/>VISIT OPENED</Badge>} {v.patient?.hmo_enrollee_id && <Badge className="bg-purple-600 text-white text-[10px]">HMO ID: {v.patient?.hmo_enrollee_id}</Badge>}</p>
                  <p className="text-xs text-slate-700 font-bold">Third Line Profile: {v.patient?.full_name} | {v.patient?.mrn} | HMO ID: {v.patient?.hmo_enrollee_id||"No ID"} | {v.patient?.hmo_name||v.payer_type} | Wallet {naira(v.patient?.wallet_balance_kobo||0)}</p>
                  <p className="text-[11px] text-slate-500">Status {v.status} • Due {naira(v.amount_due_kobo)} Paid {naira(v.amount_paid_kobo)} • {v.consultation_type}</p>
                </div>
                <p className="text-[11px] text-slate-400">{new Date(v.created_at).toLocaleTimeString()}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" disabled={v.status==="closed"||v.status==="awaiting_vitals"||(v.payer_type!=="private" && !isNhisDesk && !isAdmin)} onClick={()=>sendToVitals(v.id, v.payer_type)} className="bg-[#0f766e] text-white rounded-xl text-xs font-bold gap-1"><Stethoscope className="w-3.5 h-3.5"/> {v.payer_type==="private" ? "Charge & Send to Vitals" : isNhisDesk ? "NHIS Send to Vitals" : isAdmin ? "Admin Send to Vitals" : "NHIS Desk Only"}</Button>
                <Button size="sm" variant="outline" disabled={v.status==="closed"} onClick={()=>closeVisit(v.id)} className="rounded-xl text-xs font-bold gap-1 border-red-200 text-red-600"><XCircle className="w-3.5 h-3.5"/>Close Visit</Button>
                <div className="flex gap-1 items-center ml-auto"><Input placeholder="Owing ₦" id={`owing-${v.id}`} className="h-8 w-28 text-xs rounded-xl"/><Button size="sm" variant="outline" onClick={()=>{ const el=document.getElementById(`owing-${v.id}`) as HTMLInputElement; if(el?.value) addOwing(v.patient_id, el.value); }} className="h-8 rounded-xl text-xs bg-amber-50 border-amber-200">Add Owing to Profile</Button></div>
              </div>
            </CardContent></Card>
          ))}
        </TabsContent>

        <TabsContent value="owing" className="space-y-3">
          {owingPatients.length===0 ? <Card className="rounded-2xl"><CardContent className="p-8 text-center"><CheckCircle2 className="w-8 h-8 mx-auto text-emerald-500"/><p className="text-xs font-bold mt-2">No patient owing</p></CardContent></Card> : owingPatients.map(p=>(
            <Card key={p.id} className="rounded-2xl border-amber-200 bg-amber-50/30"><CardContent className="p-4 flex flex-col md:flex-row justify-between gap-3">
              <div><p className="font-black text-sm">{p.full_name} <Badge className="bg-purple-600 text-white text-[10px] ml-2">HMO ID: {p.hmo_enrollee_id||"No ID"}</Badge> <Badge className="bg-red-600 text-white font-black ml-1">{naira(p.owing_balance_kobo)} OWING</Badge></p><p className="text-xs text-slate-600 font-bold">Third Line: {p.full_name} | {p.mrn} | HMO ID: {p.hmo_enrollee_id||"No ID"} | Phone {p.phone}</p><p className="text-xs text-slate-500">Wallet {naira(p.wallet_balance_kobo||0)}</p></div>
              <div className="flex gap-2 items-center"><Input placeholder="Pay ₦" id={`pay-${p.id}`} className="h-9 w-32 text-xs bg-white rounded-xl border-2"/><Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs gap-1" onClick={()=>{ const el=document.getElementById(`pay-${p.id}`) as HTMLInputElement; payOwing(p.id, el?.value||"0"); if(el) el.value=""; }}><DollarSign className="w-3.5 h-3.5"/>Pay & Deduct</Button></div>
            </CardContent></Card>
          ))}
        </TabsContent>
      </Tabs>
    </HospitalPortalShell>
  );
}
