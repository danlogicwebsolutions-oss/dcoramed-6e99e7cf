// @ts-nocheck
import { createFileRoute, useNavigate } from "@tanstack/react-router";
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
import { 
  UserPlus, Users, FileClock, Wallet, CreditCard, Receipt, 
  CheckCircle2, AlertTriangle, Search, Building2, 
  Stethoscope, XCircle, Plus, DollarSign, Clock
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/hospital-reception")({
  component: ReceptionDesk,
});

type Patient = {
  id: string; full_name: string; mrn: string; phone: string; 
  payer_type: string; hmo_name: string | null; wallet_balance_kobo: number;
  owing_balance_kobo: number; created_at: string;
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

function ReceptionDesk() {
  const ctx = useHospital();
  const hospitalId = ctx.hospital?.id;
  const jobRole = String(ctx.jobRole || (ctx as any).rawRole || "").toLowerCase();
  const isNhisDesk = ["nhis_front_desk","nhis_officer"].includes(jobRole);
  const navigate = useNavigate();

  const [patients, setPatients] = useState<Patient[]>([]);
  const [visits, setVisits] = useState<Visit[]>([]);
  const [owingPatients, setOwingPatients] = useState<Patient[]>([]);
  const [prices, setPrices] = useState<PriceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  // Registration form
  const [form, setForm] = useState({
    full_name: "", phone: "", age: "", gender: "male",
    payer_type: "private", hmo_name: "", hmo_id: "",
    consultation_type: "general_consultation",
    registration_price_id: "", payment_method: "cash",
    use_wallet: false, owing_amount: ""
  });

  const [consultationTypes] = useState([
    { value: "general_consultation", label: "General Consultation", price_kobo: 500000 },
    { value: "specialist_consultation", label: "Specialist Consultation", price_kobo: 1000000 },
    { value: "emergency_consultation", label: "Emergency Consultation", price_kobo: 1500000 },
    { value: "follow_up", label: "Follow-up Visit", price_kobo: 300000 },
    { value: "anc", label: "ANC Visit", price_kobo: 400000 },
  ]);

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

  const loadAll = useCallback(async () => {
    if (!hospitalId) return;
    setLoading(true);
    try {
      const [{ data: pat }, { data: vis }, { data: priceList }] = await Promise.all([
        supabase.from("hospital_patients").select("*").eq("hospital_id", hospitalId).order("created_at", {ascending:false}).limit(200),
        supabase.from("hospital_encounters").select("*, patient:hospital_patients(*)").eq("hospital_id", hospitalId).gte("created_at", new Date().toISOString().split("T")[0]).order("created_at", {ascending:false}),
        supabase.from("hospital_price_list").select("*").eq("hospital_id", hospitalId).eq("is_active", true).limit(100).then(r => r as any).catch(() => ({data: []})),
      ]);
      setPatients(pat || []);
      setVisits((vis as any) || []);
      setOwingPatients((pat || []).filter((p:any) => (p.owing_balance_kobo||0) > 0));
      if (priceList && priceList.length > 0) {
        setPrices(priceList.map((p:any) => ({id:p.id, name:p.name, price_kobo: p.price_kobo || Math.round(p.price*100), category:p.category||"consultation"})));
      } else {
        // Fallback fixed prices for hospital if no price_list table
        setPrices([
          {id:"reg_1", name:"Registration Fee - Private", price_kobo:200000, category:"registration"},
          {id:"reg_2", name:"Registration Fee - HMO", price_kobo:0, category:"registration"},
          {id:"card_1", name:"Hospital Card", price_kobo:100000, category:"registration"},
          ...consultationTypes.map(c => ({id:c.value, name:c.label, price_kobo:c.price_kobo, category:"consultation"})),
        ]);
      }
    } catch(e:any){ toast.error(e.message) }
    setLoading(false);
  }, [hospitalId]);

  useEffect(()=>{ void loadAll(); }, [loadAll]);

  // Real-time for visits
  useEffect(()=>{
    if (!hospitalId) return;
    const ch = supabase.channel(`reception-${hospitalId}`)
      .on("postgres_changes", {event:"*", schema:"public", table:"hospital_encounters", filter:`hospital_id=eq.${hospitalId}`}, ()=>void loadAll())
      .on("postgres_changes", {event:"*", schema:"public", table:"hospital_patients", filter:`hospital_id=eq.${hospitalId}`}, ()=>void loadAll())
      .subscribe();
    return ()=>{ void supabase.removeChannel(ch); };
  }, [hospitalId, loadAll]);

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    if (!hospitalId || !form.full_name) { toast.error("Enter full name"); return; }
    const selectedConsult = consultationTypes.find(c=>c.value===form.consultation_type);
    const selectedPrice = prices.find(p=>p.id===form.registration_price_id);
    const totalKobo = (selectedConsult?.price_kobo||0) + (selectedPrice?.price_kobo||0);

    try {
      toast.loading("Registering patient...");
      // 1. Create patient if not exists
      let patientId = patients.find(p=>p.phone===form.phone && form.phone)?.id;
      if (!patientId) {
        const { data: newPat, error: patErr } = await supabase.from("hospital_patients").insert({
          hospital_id: hospitalId,
          full_name: form.full_name,
          phone: form.phone,
          gender: form.gender,
          payer_type: form.payer_type,
          hmo_name: form.hmo_name || null,
          mrn: `MRN-${Date.now().toString().slice(-6)}`,
          wallet_balance_kobo: 0,
          owing_balance_kobo: form.payment_method==="owing" ? totalKobo : 0,
        } as any).select("id").single();
        if (patErr) throw patErr;
        patientId = newPat.id;
      }

      // 2. Handle wallet payment
      if (form.payment_method==="wallet" || form.payment_method==="wallet_cash") {
        const patWallet = patients.find(p=>p.id===patientId);
        if ((patWallet?.wallet_balance_kobo||0) < totalKobo && form.payment_method==="wallet") {
          toast.dismiss(); toast.error(`Insufficient wallet balance ${naira(patWallet?.wallet_balance_kobo||0)} < ${naira(totalKobo)} - Use owing or cash`);
          return;
        }
      }

      // 3. Open visit / encounter
      const { data: enc, error: encErr } = await supabase.from("hospital_encounters").insert({
        hospital_id: hospitalId,
        patient_id: patientId,
        payer_type: form.payer_type,
        status: form.payer_type==="private" ? "awaiting_payment" : "opened",
        consultation_type: form.consultation_type,
        amount_due_kobo: totalKobo,
        amount_paid_kobo: form.payment_method==="owing" ? 0 : form.payment_method==="wallet" || form.payment_method==="cash" ? totalKobo : 0,
        payment_method: form.payment_method,
        opened_by: jobRole,
        visit_opened_at: new Date().toISOString(),
      } as any).select("id").single();
      if (encErr) throw encErr;

      // 4. If owing, attach to profile
      if (form.payment_method==="owing") {
        await supabase.from("hospital_patients").update({ owing_balance_kobo: totalKobo } as any).eq("id", patientId);
      }

      toast.dismiss();
      toast.success(`${form.full_name} registered - ${form.payer_type==="private" ? `Charged ${naira(totalKobo)} before vitals` : `Visit opened - ${isNhisDesk ? "Send to vitals" : "NHIS desk will send to vitals"}`}`);
      setForm({full_name:"", phone:"", age:"", gender:"male", payer_type:"private", hmo_name:"", hmo_id:"", consultation_type:"general_consultation", registration_price_id:"", payment_method:"cash", use_wallet:false, owing_amount:""});
      void loadAll();
    } catch(err:any){ toast.dismiss(); toast.error(err.message); }
  }

  async function sendToVitals(visitId: string, payerType: string) {
    if (payerType!=="private" && !isNhisDesk) {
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

  async function payOwing(patientId: string, amountStr: string, method: string) {
    const kobo = toKobo(amountStr);
    if (!kobo) { toast.error("Enter amount"); return; }
    const pat = patients.find(p=>p.id===patientId);
    const current = pat?.owing_balance_kobo||0;
    if (kobo > current) { toast.error(`Cannot pay more than owing ${naira(current)}`); return; }
    const newOwing = current - kobo;
    const { error } = await supabase.from("hospital_patients").update({ owing_balance_kobo: newOwing } as any).eq("id", patientId);
    if (error) toast.error(error.message); 
    else { 
      await supabase.from("hospital_payments" as any).insert({ hospital_id: hospitalId, patient_id: patientId, amount_kobo:kobo, payment_method:method, payment_type:"owing_settlement", description:`Owing payment - Remaining ${naira(newOwing)}` } as any).then(()=>{}).catch(()=>{});
      toast.success(`Paid ${naira(kobo)} - Remaining owing ${naira(newOwing)}`); 
      void loadAll(); 
    }
  }

  const filteredPatients = patients.filter(p=> p.full_name.toLowerCase().includes(search.toLowerCase()) || p.mrn.toLowerCase().includes(search.toLowerCase()) || p.phone.includes(search));
  const todayVisits = visits;

  return (
    <HospitalPortalShell ctx={ctx} title="Reception - Registration & Visits" description={`Register patients - All payment options including Wallet & Owing. ${visits.length} visits today.`} allowed={["hospital_receptionist","receptionist","front_desk","hospital_staff","records_officer","nhis_front_desk","cashier","billing_officer","hospital_admin","hospital_it"]}>
      <Tabs defaultValue="registration" className="space-y-4">
        <TabsList className="bg-white p-1.5 rounded-2xl border flex flex-wrap gap-1 h-auto">
          <TabsTrigger value="registration" className="rounded-xl text-xs font-bold data-[state=active]:bg-[#0f766e] data-[state=active]:text-white flex gap-1.5"><UserPlus className="w-3.5 h-3.5"/>New Registration</TabsTrigger>
          <TabsTrigger value="patients" className="rounded-xl text-xs font-bold data-[state=active]:bg-[#0f766e] data-[state=active]:text-white"><Users className="w-3.5 h-3.5 mr-1"/>Patients ({patients.length})</TabsTrigger>
          <TabsTrigger value="today" className="rounded-xl text-xs font-bold data-[state=active]:bg-[#0f766e] data-[state=active]:text-white"><FileClock className="w-3.5 h-3.5 mr-1"/>Today Queue ({todayVisits.length})</TabsTrigger>
          <TabsTrigger value="owing" className="rounded-xl text-xs font-bold data-[state=active]:bg-amber-600 data-[state=active]:text-white"><Receipt className="w-3.5 h-3.5 mr-1"/>Patient Owing ({owingPatients.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="registration" className="space-y-4">
          <Card className="rounded-2xl border-slate-200 shadow-sm"><CardHeader className="border-b"><CardTitle className="text-sm font-black flex gap-2"><UserPlus className="w-4 h-4 text-[#0f766e]"/> Register Patient - All Payment Options (Wallet System)</CardTitle></CardHeader>
            <CardContent className="p-5">
              <form onSubmit={handleRegister} className="grid md:grid-cols-2 gap-4 text-xs">
                <div className="space-y-1.5"><Label className="font-bold">Full Name *</Label><Input required value={form.full_name} onChange={e=>setForm({...form, full_name:e.target.value})} placeholder="John Doe" className="h-10 font-bold bg-slate-50"/></div>
                <div className="space-y-1.5"><Label className="font-bold">Phone</Label><Input value={form.phone} onChange={e=>setForm({...form, phone:e.target.value})} placeholder="080..." className="h-10 bg-slate-50"/></div>
                <div className="space-y-1.5"><Label className="font-bold">Gender</Label>
                  <Select value={form.gender} onValueChange={v=>setForm({...form, gender:v})}><SelectTrigger className="h-10 bg-white border-2 font-bold"><SelectValue/></SelectTrigger><SelectContent><SelectItem value="male">Male</SelectItem><SelectItem value="female">Female</SelectItem></SelectContent></Select>
                </div>
                <div className="space-y-1.5"><Label className="font-bold">Payer Type * Click to select</Label>
                  <Select value={form.payer_type} onValueChange={v=>setForm({...form, payer_type:v})}><SelectTrigger className="h-10 bg-white border-2 border-black font-black"><SelectValue/></SelectTrigger><SelectContent>{payerOptions.map(o=><SelectItem key={o.value} value={o.value} className="font-bold">{o.label}</SelectItem>)}</SelectContent></Select>
                </div>
                {(form.payer_type==="hmo"||form.payer_type==="nhis") && (
                  <div className="space-y-1.5"><Label className="font-bold">HMO / NHIS Name *</Label><Input value={form.hmo_name} onChange={e=>setForm({...form, hmo_name:e.target.value})} placeholder="e.g. AVON, NHIS, HYGEA" className="h-10 bg-purple-50 border-purple-200 font-bold"/></div>
                )}
                <div className="space-y-1.5"><Label className="font-bold">Consultation Type - Click to select (Private will be charged before vitals)</Label>
                  <Select value={form.consultation_type} onValueChange={v=>setForm({...form, consultation_type:v})}><SelectTrigger className="h-10 bg-white border-2 border-black font-black"><SelectValue/></SelectTrigger><SelectContent>{consultationTypes.map(c=><SelectItem key={c.value} value={c.value} className="font-bold">{c.label} - {naira(c.price_kobo)}</SelectItem>)}</SelectContent></Select>
                </div>
                <div className="space-y-1.5"><Label className="font-bold">Registration / Other Fixed Prices - Hospital Price List - Click to select</Label>
                  <Select value={form.registration_price_id} onValueChange={v=>setForm({...form, registration_price_id:v})}><SelectTrigger className="h-10 bg-white border-2 font-bold"><SelectValue placeholder="Select Registration Fee, Card, etc"/></SelectTrigger><SelectContent>{prices.filter(p=>p.category==="registration"||p.category==="consultation").map(p=><SelectItem key={p.id} value={p.id} className="font-bold">{p.name} - {naira(p.price_kobo)} ({p.category})</SelectItem>)}</SelectContent></Select>
                </div>
                <div className="space-y-1.5"><Label className="font-bold">Payment Method * All Options - Wallet System - Click to select</Label>
                  <Select value={form.payment_method} onValueChange={v=>setForm({...form, payment_method:v})}><SelectTrigger className="h-10 bg-white border-2 border-black font-black"><SelectValue/></SelectTrigger><SelectContent>{paymentOptions.map(o=><SelectItem key={o.value} value={o.value} className="font-bold">{o.label}</SelectItem>)}</SelectContent></Select>
                </div>
                {form.payment_method==="owing" && <div className="md:col-span-2 p-3 rounded-xl bg-amber-50 border border-amber-200 flex gap-2"><AlertTriangle className="w-4 h-4 text-amber-600"/><p className="font-bold text-amber-800">Owing selected - Amount will be attached to patient profile and show in Patient Owing menu. Patient can pay later and it will be deducted.</p></div>}
                <div className="md:col-span-2 flex gap-3 pt-2"><Button type="submit" className="flex-1 bg-[#0f766e] hover:bg-teal-800 text-white font-black h-11 rounded-xl"><Plus className="w-4 h-4 mr-1"/> Register & {form.payer_type==="private" ? "Charge Before Vitals" : "Open Visit - Show Opened Sign"}</Button><Button type="button" variant="outline" onClick={()=>setForm({full_name:"", phone:"", age:"", gender:"male", payer_type:"private", hmo_name:"", hmo_id:"", consultation_type:"general_consultation", registration_price_id:"", payment_method:"cash", use_wallet:false, owing_amount:""})} className="h-11 rounded-xl">Reset</Button></div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="patients" className="space-y-3">
          <div className="flex gap-2"><div className="relative flex-1"><Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400"/><Input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search name, MRN, phone" className="pl-9 h-10 bg-white rounded-xl"/></div></div>
          <div className="grid md:grid-cols-2 gap-3">{filteredPatients.slice(0,50).map(p=>(
            <Card key={p.id} className="rounded-2xl border-slate-200"><CardContent className="p-4 flex justify-between items-center"><div><p className="font-black text-sm">{p.full_name} <Badge className="ml-2 text-[10px] bg-slate-900 text-white">{p.mrn}</Badge></p><p className="text-xs text-slate-500">{p.phone} • {p.payer_type.toUpperCase()} {p.hmo_name?`• ${p.hmo_name}`:""} • Wallet {naira(p.wallet_balance_kobo||0)} { (p.owing_balance_kobo||0)>0 && <span className="text-red-600 font-black">• Owing {naira(p.owing_balance_kobo)}</span>}</p></div><Button size="sm" className="bg-[#0f766e] text-white rounded-xl text-xs font-bold" onClick={()=>{ setForm({...form, full_name:p.full_name, phone:p.phone, payer_type:p.payer_type, hmo_name:p.hmo_name||""}); toast.success(`Loaded ${p.full_name} for new visit`); }}>Open Visit</Button></CardContent></Card>
          ))}</div>
        </TabsContent>

        <TabsContent value="today" className="space-y-3">
          {todayVisits.length===0 ? <Card className="rounded-2xl"><CardContent className="p-8 text-center text-xs text-slate-400">No visits today - Open visit from registration</CardContent></Card> : todayVisits.map(v=>(
            <Card key={v.id} className="rounded-2xl border-slate-200 shadow-sm"><CardContent className="p-4 space-y-3">
              <div className="flex justify-between items-start">
                <div><p className="font-black text-sm flex items-center gap-2">{v.patient?.full_name||"Patient"} {v.status==="opened"||v.status==="awaiting_payment"||v.status==="awaiting_vitals" ? <Badge className="bg-emerald-600 text-white font-black text-[10px] animate-pulse"><CheckCircle2 className="w-3 h-3 mr-1"/>VISIT OPENED</Badge> : v.status==="closed" ? <Badge variant="outline" className="bg-slate-100">CLOSED</Badge> : <Badge className="bg-amber-500 text-white">{v.status.toUpperCase()}</Badge>}</p>
                  <p className="text-xs text-slate-500">{v.patient?.mrn} • {v.payer_type.toUpperCase()} {v.consultation_type} • Due {naira(v.amount_due_kobo)} Paid {naira(v.amount_paid_kobo)} {v.payer_type==="private" && v.status==="awaiting_payment" && <span className="text-red-600 font-bold">- CHARGE BEFORE VITALS</span>} {v.payer_type!=="private" && <span className="text-purple-600 font-bold">- {isNhisDesk ? "You can send to vitals" : "NHIS desk will send to vitals"}</span>}</p>
                </div>
                <p className="text-[11px] text-slate-400">{new Date(v.created_at).toLocaleTimeString()}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" disabled={v.status==="closed"||v.status==="awaiting_vitals"||(v.payer_type!=="private" && !isNhisDesk)} onClick={()=>sendToVitals(v.id, v.payer_type)} className="bg-[#0f766e] text-white rounded-xl text-xs font-bold gap-1 disabled:opacity-40"><Stethoscope className="w-3.5 h-3.5"/> {v.payer_type==="private" ? "Charge & Send to Vitals" : isNhisDesk ? "Send HMO/NHIS to Vitals" : "NHIS Desk Only"}</Button>
                <Button size="sm" variant="outline" disabled={v.status==="closed"} onClick={()=>closeVisit(v.id)} className="rounded-xl text-xs font-bold gap-1 border-red-200 text-red-600"><XCircle className="w-3.5 h-3.5"/>Close Visit</Button>
                <div className="flex gap-1 items-center ml-auto"><Input placeholder="Owing ₦ e.g 5000" id={`owing-${v.id}`} className="h-8 w-28 text-xs rounded-xl"/><Button size="sm" variant="outline" onClick={()=>{ const el=document.getElementById(`owing-${v.id}`) as HTMLInputElement; if(el?.value) addOwing(v.patient_id, el.value); }} className="h-8 rounded-xl text-xs bg-amber-50 border-amber-200">Add Owing to Profile</Button></div>
              </div>
            </CardContent></Card>
          ))}
        </TabsContent>

        <TabsContent value="owing" className="space-y-3">
          {owingPatients.length===0 ? <Card className="rounded-2xl"><CardContent className="p-8 text-center"><CheckCircle2 className="w-8 h-8 mx-auto text-emerald-500"/><p className="text-xs font-bold mt-2">No patient owing - All clear</p></CardContent></Card> : owingPatients.map(p=>(
            <Card key={p.id} className="rounded-2xl border-amber-200 bg-amber-50/30"><CardContent className="p-4 flex flex-col md:flex-row justify-between gap-3">
              <div><p className="font-black text-sm">{p.full_name} <Badge className="bg-red-600 text-white font-black">{naira(p.owing_balance_kobo)} OWING</Badge></p><p className="text-xs text-slate-600">{p.mrn} • {p.phone} • Wallet {naira(p.wallet_balance_kobo||0)}</p></div>
              <div className="flex gap-2 items-center"><Input placeholder="Pay amount ₦" id={`pay-${p.id}`} className="h-9 w-32 text-xs bg-white rounded-xl"/><Select defaultValue="cash"><SelectTrigger className="h-9 w-28 bg-white text-xs font-bold rounded-xl"><SelectValue/></SelectTrigger><SelectContent><SelectItem value="cash">Cash</SelectItem><SelectItem value="transfer">Transfer</SelectItem><SelectItem value="pos">POS</SelectItem><SelectItem value="wallet">Wallet</SelectItem></SelectContent></Select><Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs gap-1" onClick={()=>{ const el=document.getElementById(`pay-${p.id}`) as HTMLInputElement; const sel=el?.parentElement?.querySelector("button")?.textContent; payOwing(p.id, el?.value||"0", "cash"); if(el) el.value=""; }}><DollarSign className="w-3.5 h-3.5"/>Pay & Deduct</Button></div>
            </CardContent></Card>
          ))}
        </TabsContent>
      </Tabs>
    </HospitalPortalShell>
  );
}
