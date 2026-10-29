import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, useCallback, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useHospital } from "@/hooks/use-hospital";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Building2, Wallet, UserPlus, CreditCard, Heart, Search, Sparkles, ShieldCheck, Banknote, LayoutDashboard, Users, FileClock, ClipboardCheck, Receipt, Stethoscope, Menu, X, UserCircle, Phone, MapPin, Activity, Send, LogOut, Home } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/hospital-reception")({
  component: ReceptionPage,
});

function ReceptionPage() {
  const ctx = useHospital();
  const hospitalId = ctx?.hospital?.id || "efbdcd21-ff60-4364-ac4f-2a38b2e49ada";
  const hospitalName = ctx?.hospital?.name ?? "VICAR SPECIALIST HOSPITAL";
  const [loading, setLoading] = useState(false);
  const [patients, setPatients] = useState<any[]>([]);
  const [visits, setVisits] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [payer, setPayer] = useState<"private" | "nhis" | "hmo">("private");
  const [filterPayer, setFilterPayer] = useState<"all" | "private" | "nhis" | "hmo">("all");
  const [activeTab, setActiveTab] = useState<"dashboard" | "register" | "patients" | "visits">("dashboard");
  const [showSidebar, setShowSidebar] = useState(false);
  const [hmoList, setHmoList] = useState<string[]>([]);
  const [hmoIdMap, setHmoIdMap] = useState<Record<string, string>>({});
  const [selectedHmo, setSelectedHmo] = useState("");
  const [wallets, setWallets] = useState({ private: 0, nhis: 0, hmo: 0, total: 0 });
  const patientListRef = useRef<HTMLDivElement>(null);
  const [form, setForm] = useState({ full_name: "", phone: "", age: "", gender: "male", nhisId: "", hmo_card_no: "", address: "", nok_name: "", nok_phone: "", nok_relationship: "spouse", nok_address: "" });

  const load = useCallback(async () => {
    if (!hospitalId) return;
    try {
      const { data: pts } = await supabase.from("patients").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(100);
      setPatients(pts || []);
      const { data: hmos } = await supabase.from("hospital_hmos").select("id, name").eq("hospital_id", hospitalId).eq("is_active", true);
      const names = (hmos || []).map((h: any) => h.name).filter(Boolean);
      const map: Record<string, string> = {};
      (hmos || []).forEach((h: any) => { if (h.name) map[h.name] = h.id; });
      if (names.length === 0) {
        const { data: master } = await supabase.from("hmos").select("id, name").eq("is_active", true).limit(30);
        setHmoList((master || []).map((m: any) => m.name));
        const mMap: Record<string, string> = {};
        (master || []).forEach((m:any)=>{ mMap[m.name]=m.id; });
        setHmoIdMap(mMap);
      } else { setHmoList(names); setHmoIdMap(map); }
      const { data: bills } = await supabase.from("hospital_bills").select("amount, payer, payment_type, amount_kobo").eq("hospital_id", hospitalId);
      const w = { private: 0, nhis: 0, hmo: 0, total: 0 };
      (bills || []).forEach((b: any) => {
        const amt = Number(b.amount ?? b.amount_kobo ?? 0);
        const t = (b.payer || b.payment_type || "private").toLowerCase();
        if (t === "private") w.private += amt; else if (t === "nhis") w.nhis += amt; else if (t === "hmo") w.hmo += amt; w.total += amt;
      });
      setWallets(w);
      const { data: enc } = await supabase.from("hospital_encounters").select("*, patients!inner(full_name, payment_type, phone)").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(50);
      setVisits(enc || []);
    } catch (e) { console.error(e); }
  }, [hospitalId]);

  useEffect(() => { void load(); }, [load]);
  const handleFilter = (type: "all" | "private" | "nhis" | "hmo") => { setFilterPayer(type); setActiveTab("patients"); setTimeout(() => patientListRef.current?.scrollIntoView({ behavior: "smooth" }), 100); };

  const handleRegister = async () => {
    if (!hospitalId || !form.full_name || !form.phone) { toast.error("Name & Phone required"); return; }
    if ((payer === "nhis" || payer === "hmo") && !selectedHmo) { toast.error("Select HMO"); return; }
    if (!form.nok_name || !form.nok_phone) { toast.error("Next of Kin required"); return; }
    setLoading(true);
    try {
      const { data: patient, error } = await supabase.from("patients").insert({
        hospital_id: hospitalId, primary_hospital_id: hospitalId, full_name: form.full_name, phone: form.phone, phone_number: form.phone, payment_type: payer, insurance_type: payer, hmo_name: payer !== "private" ? selectedHmo : null, hmo_id: payer !== "private" ? (hmoIdMap[selectedHmo] || null) : null, enrolee_id: form.nhisId || null, nhis_number: form.nhisId || null, address: form.address, current_clinical_status: "outpatient",
        previous_medical_history: [{ type: "next_of_kin", name: form.nok_name, phone: form.nok_phone, relationship: form.nok_relationship, address: form.nok_address }],
        medical_history: `NOK: ${form.nok_name} (${form.nok_relationship}) - ${form.nok_phone}`,
      }).select().single();
      if (error) throw error;
      const nextStage = payer === "private" ? "billing" : "nhis_desk";
      await supabase.from("hospital_encounters").insert({ hospital_id: hospitalId, patient_id: patient.id, stage: nextStage, status: "waiting", payment_type: payer });
      toast.success(`${payer.toUpperCase()} → ${nextStage.toUpperCase()}`);
      setForm({ full_name: "", phone: "", age: "", gender: "male", nhisId: "", hmo_card_no: "", address: "", nok_name: "", nok_phone: "", nok_relationship: "spouse", nok_address: "" }); setSelectedHmo(""); setActiveTab("patients"); void load();
    } catch (e: any) { toast.error(e.message); } finally { setLoading(false); }
  };

  const openVisit = async (p: any) => {
    const type = (p.payment_type || p.insurance_type || "private").toLowerCase();
    const nextStage = type === "private" ? "billing" : "nhis_desk";
    try { await supabase.from("hospital_encounters").insert({ hospital_id: hospitalId, patient_id: p.id, stage: nextStage, status: "waiting", payment_type: type }); toast.success(`${p.full_name} → ${nextStage.toUpperCase()}`); void load(); } catch (e: any) { toast.error(e.message); }
  };
  const sendTo = async (p: any, stage: "nhis_desk" | "billing" | "doctor") => {
    try { await supabase.from("hospital_encounters").insert({ hospital_id: hospitalId, patient_id: p.id, stage, status: "waiting" }); toast.success(`${p.full_name} → ${stage.toUpperCase()}`); void load(); } catch (e: any) { toast.error(e.message); }
  };

  const filteredPatients = patients.filter((p: any) => {
    const name = (p.full_name || "").toLowerCase(); const phone = (p.phone || p.phone_number || "").toLowerCase(); const s = search.toLowerCase();
    const matchesSearch = name.includes(s) || phone.includes(s); const pType = (p.payment_type || p.insurance_type || "private").toLowerCase();
    return matchesSearch && (filterPayer === "all" ? true : pType === filterPayer);
  });
  const countByType = (type: string) => patients.filter((p:any)=>(p.payment_type||p.insurance_type||"private").toLowerCase()===type).length;

  // --- RECEPTION ONLY SIDEBAR - NO OTHER DEPARTMENTS ---
  const Sidebar = () => (
    <div className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-slate-900 text-white flex flex-col transition-transform ${showSidebar ? "translate-x-0" : "-translate-x-full lg:translate-x-0"} shadow-2xl`}>
      <div className="p-5 border-b border-slate-800 flex justify-between items-center">
        <div><p className="text-[10px] tracking-widest text-teal-400 font-black">VICAR RECEPTION ONLY</p><p className="font-black text-sm flex items-center gap-2"><Building2 className="w-4 h-4"/> RECEPTIONIST</p><p className="text-[11px] text-slate-400 truncate max-w-[150px]">{hospitalName}</p></div>
        <button onClick={()=>setShowSidebar(false)} className="lg:hidden"><X className="w-5 h-5"/></button>
      </div>
      <div className="flex-1 p-3 space-y-1 overflow-auto">
        <p className="text-[10px] font-black text-slate-500 px-4 mt-2 mb-2 uppercase tracking-widest">Reception Tools Only</p>
        {[
          { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
          { id: "register", label: "New Registration", icon: UserPlus, badge: "NOK" },
          { id: "patients", label: `Patients (${patients.length})`, icon: Users },
          { id: "visits", label: `Today Queue (${visits.length})`, icon: FileClock },
        ].map(item=>(
          <button key={item.id} onClick={()=>{ setActiveTab(item.id as any); setShowSidebar(false); }} className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-bold transition-all ${activeTab===item.id ? "bg-teal-600 text-white shadow-lg" : "text-slate-400 hover:bg-slate-800 hover:text-white"}`}>
            <span className="flex items-center gap-3"><item.icon className="w-4 h-4"/> {item.label}</span>{(item as any).badge && <span className="text-[9px] bg-white text-teal-700 px-1.5 py-0.5 rounded-full">{(item as any).badge}</span>}
          </button>
        ))}
        <div className="pt-4 mt-4 border-t border-slate-800">
          <p className="text-[10px] font-black text-slate-500 px-4 mb-2 uppercase tracking-widest">Filter Patients</p>
          <button onClick={()=>handleFilter("private")} className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold ${filterPayer==="private" ? "bg-emerald-600 text-white" : "text-slate-400 hover:bg-slate-800"}`}><Banknote className="w-4 h-4"/> PRIVATE ({countByType("private")})</button>
          <button onClick={()=>handleFilter("nhis")} className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold ${filterPayer==="nhis" ? "bg-amber-500 text-white" : "text-slate-400 hover:bg-slate-800"}`}><ShieldCheck className="w-4 h-4"/> NHIS ({countByType("nhis")})</button>
          <button onClick={()=>handleFilter("hmo")} className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold ${filterPayer==="hmo" ? "bg-purple-600 text-white" : "text-slate-400 hover:bg-slate-800"}`}><Heart className="w-4 h-4"/> HMO ({countByType("hmo")})</button>
          <button onClick={()=>handleFilter("all")} className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold mt-1 ${filterPayer==="all" ? "bg-slate-700 text-white" : "text-slate-500 hover:bg-slate-800"}`}><Wallet className="w-4 h-4"/> SHOW ALL</button>
        </div>
        <div className="pt-4 mt-4 border-t border-slate-800">
          <div className="rounded-xl bg-slate-800 p-3 space-y-2">
            <p className="text-[10px] text-slate-400 font-black">RECEPTION FLOW</p>
            <div className="text-[11px] leading-relaxed"><div className="flex items-center gap-2"><span className="w-2 h-2 bg-emerald-400 rounded-full"/> Private → <span className="text-emerald-400 font-black">BILLING</span></div><div className="flex items-center gap-2"><span className="w-2 h-2 bg-amber-400 rounded-full"/> NHIS/HMO → <span className="text-amber-400 font-black">NHIS DESK</span></div><div className="flex items-center gap-2"><span className="w-2 h-2 bg-blue-400 rounded-full"/> Then → Doctor</div></div>
          </div>
          <div className="mt-3 rounded-xl bg-teal-900/30 p-3 border border-teal-800"><p className="text-[10px] text-teal-300 font-black">RECEPTIONIST ONLY</p><p className="text-[11px] text-teal-100 mt-1">You CANNOT see Lab, Blood Bank, Radiology, Wards, ICU, Pharmacy, NHIS Vetting. Only reception tasks.</p></div>
        </div>
      </div>
      <div className="p-3 border-t border-slate-800"><Button variant="ghost" className="w-full justify-start text-slate-400 hover:text-white hover:bg-slate-800 text-xs"><Home className="w-4 h-4 mr-2"/> Back to Hospital</Button></div>
    </div>
  );

  // NO HospitalPortalShell - this is pure reception
  return (
    <div className="min-h-screen bg-slate-100 flex">
      <Sidebar />
      {showSidebar && <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={()=>setShowSidebar(false)} />}
      <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
        <div className="lg:hidden bg-white border-b p-3 flex items-center gap-3 sticky top-0 z-30"><Button variant="outline" size="icon" onClick={()=>setShowSidebar(true)}><Menu className="w-4 h-4"/></Button><span className="font-black text-sm">VICAR Reception - {hospitalName.split(" ")[0]}</span><Badge className="ml-auto bg-teal-600 text-white text-[10px]">RECEPTION ONLY</Badge></div>
        <div className="flex-1 overflow-auto p-4 lg:p-6 space-y-6">
          {activeTab==="dashboard" && (
            <>
              <div className="rounded-3xl p-[1px] bg-gradient-to-r from-teal-600 via-emerald-500 to-teal-600 shadow-lg"><div className="rounded-3xl bg-[#0f766e] p-6 text-white flex justify-between items-center"><div><div className="flex items-center gap-2 text-teal-200 text-xs font-black uppercase tracking-widest"><Building2 className="w-4 h-4"/> {hospitalName} • RECEPTIONIST ONLY</div><h1 className="text-2xl font-black mt-1 flex items-center gap-2"><Sparkles className="w-5 h-5 text-yellow-300"/> Reception Dashboard</h1><p className="text-teal-100 text-xs mt-1">{patients.length} Patients • {visits.length} Queue • No access to Lab, Pharmacy, Wards, etc.</p></div><Button onClick={()=>setActiveTab("register")} className="hidden md:flex bg-white text-teal-800 hover:bg-teal-50 font-black rounded-xl"><UserPlus className="w-4 h-4 mr-2"/> New Patient</Button></div></div>
              <div className="grid gap-4 sm:grid-cols-4">
                <Card onClick={()=>handleFilter("all")} className="rounded-2xl border-0 shadow-lg bg-slate-900 text-white cursor-pointer"><CardHeader className="pb-2 flex flex-row justify-between"><CardTitle className="text-[11px] uppercase text-slate-400">TOTAL PATIENTS</CardTitle><Wallet className="w-4 h-4 text-emerald-400"/></CardHeader><CardContent><p className="text-2xl font-black">{patients.length}</p><p className="text-[11px] text-slate-400">All registered</p></CardContent></Card>
                <Card onClick={()=>handleFilter("private")} className="rounded-2xl border-0 shadow-lg bg-emerald-600 text-white cursor-pointer"><CardHeader className="pb-2 flex flex-row justify-between"><CardTitle className="text-[11px] uppercase">PRIVATE → BILLING</CardTitle><Banknote className="w-4 h-4"/></CardHeader><CardContent><p className="text-2xl font-black">{countByType("private")}</p><p className="text-[11px] text-emerald-100">Pay at billing</p></CardContent></Card>
                <Card onClick={()=>handleFilter("hmo")} className="rounded-2xl border-0 shadow-lg bg-purple-600 text-white cursor-pointer"><CardHeader className="pb-2 flex flex-row justify-between"><CardTitle className="text-[11px] uppercase">HMO/NHIS → NHIS DESK</CardTitle><ShieldCheck className="w-4 h-4"/></CardHeader><CardContent><p className="text-2xl font-black">{countByType("nhis")+countByType("hmo")}</p><p className="text-[11px] text-purple-100">Need approval</p></CardContent></Card>
                <Card className="rounded-2xl border-0 shadow-lg bg-indigo-600 text-white"><CardHeader className="pb-2 flex flex-row justify-between"><CardTitle className="text-[11px] uppercase">TODAY QUEUE</CardTitle><Activity className="w-4 h-4"/></CardHeader><CardContent><p className="text-2xl font-black">{visits.length}</p><p className="text-[11px] text-indigo-100">Waiting</p></CardContent></Card>
              </div>
            </>
          )}
          {activeTab==="register" && (
            <Card className="rounded-3xl border-slate-200 shadow-xl overflow-hidden max-w-3xl mx-auto"><div className={`h-2 w-full ${payer === "private" ? "bg-emerald-500" : payer === "nhis" ? "bg-amber-500" : "bg-purple-600"}`} /><CardHeader className="bg-gradient-to-r from-slate-50 to-white border-b"><CardTitle className="flex items-center gap-2 text-base font-black"><UserPlus className="w-5 h-5 text-teal-700"/> New Patient + Next of Kin - VICAR Reception Only</CardTitle></CardHeader><CardContent className="p-6 space-y-5">
              <div className="grid grid-cols-3 gap-2 p-1.5 rounded-2xl bg-slate-100"><button onClick={() => setPayer("private")} className={`rounded-xl py-3 text-xs font-black ${payer === "private" ? "bg-emerald-600 text-white shadow-lg" : "text-slate-600 hover:bg-white"}`}><Banknote className="w-4 h-4 mx-auto mb-1"/> PRIVATE → BILLING</button><button onClick={() => setPayer("nhis")} className={`rounded-xl py-3 text-xs font-black ${payer === "nhis" ? "bg-amber-500 text-white shadow-lg" : "text-slate-600 hover:bg-white"}`}><ShieldCheck className="w-4 h-4 mx-auto mb-1"/> NHIS → NHIS DESK</button><button onClick={() => setPayer("hmo")} className={`rounded-xl py-3 text-xs font-black ${payer === "hmo" ? "bg-purple-600 text-white shadow-lg" : "text-slate-600 hover:bg-white"}`}><Heart className="w-4 h-4 mx-auto mb-1"/> HMO → NHIS DESK</button></div>
              <div className="space-y-4"><div className="flex items-center gap-2 text-xs font-black text-slate-700"><UserCircle className="w-4 h-4"/> PATIENT</div><div className="grid grid-cols-2 gap-3"><div className="space-y-1.5"><Label className="text-xs font-bold">Full Name *</Label><Input value={form.full_name} onChange={e=>setForm({...form, full_name: e.target.value})} placeholder="John Doe" className="rounded-xl h-11"/></div><div className="space-y-1.5"><Label className="text-xs font-bold">Phone *</Label><Input value={form.phone} onChange={e=>setForm({...form, phone: e.target.value})} placeholder="080..." className="rounded-xl h-11"/></div></div><div className="grid grid-cols-3 gap-3"><div className="space-y-1.5"><Label className="text-xs font-bold">Age</Label><Input type="number" value={form.age} onChange={e=>setForm({...form, age: e.target.value})} placeholder="30" className="rounded-xl h-11"/></div><div className="space-y-1.5"><Label className="text-xs font-bold">Gender</Label><Select value={form.gender} onValueChange={v=>setForm({...form, gender: v})}><SelectTrigger className="rounded-xl h-11"><SelectValue/></SelectTrigger><SelectContent><SelectItem value="male">♂ Male</SelectItem><SelectItem value="female">♀ Female</SelectItem><SelectItem value="other">Other</SelectItem></SelectContent></Select></div><div className="space-y-1.5"><Label className="text-xs font-bold">Address</Label><Input value={form.address} onChange={e=>setForm({...form, address: e.target.value})} placeholder="No 12..." className="rounded-xl h-11"/></div></div>
                {(payer === "nhis" || payer === "hmo") && (<div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-3"><div className="flex items-center gap-2 text-xs font-black text-purple-800"><Sparkles className="w-4 h-4"/> HMO / NHIS → NHIS Desk Approval</div><div className="space-y-1.5"><Label className="text-xs font-bold">Select HMO * ({hmoList.length})</Label><Select value={selectedHmo} onValueChange={setSelectedHmo}><SelectTrigger className="rounded-xl h-11 bg-white border-purple-300"><SelectValue placeholder="Choose HMO..." /></SelectTrigger><SelectContent className="max-h-[200px]">{hmoList.map(hmo=><SelectItem key={hmo} value={hmo} className="font-bold">{hmo}</SelectItem>)}</SelectContent></Select></div><div className="grid grid-cols-2 gap-3"><div className="space-y-1.5"><Label className="text-xs font-bold">{payer.toUpperCase()} ID</Label><Input value={form.nhisId} onChange={e=>setForm({...form, nhisId: e.target.value})} placeholder="Enrolee ID" className="rounded-xl h-11 bg-white"/></div><div className="space-y-1.5"><Label className="text-xs font-bold">Card No</Label><Input value={form.hmo_card_no} onChange={e=>setForm({...form, hmo_card_no: e.target.value})} placeholder="Auth" className="rounded-xl h-11 bg-white"/></div></div></div>)}
                <div className="pt-4 border-t"><div className="flex items-center gap-2 text-xs font-black text-slate-700 mb-3"><Heart className="w-4 h-4 text-rose-500"/> NEXT OF KIN *</div><div className="grid grid-cols-2 gap-3"><div className="space-y-1.5"><Label className="text-xs font-bold">NOK Name *</Label><Input value={form.nok_name} onChange={e=>setForm({...form, nok_name: e.target.value})} placeholder="Mrs Jane Doe" className="rounded-xl h-11"/></div><div className="space-y-1.5"><Label className="text-xs font-bold">NOK Phone *</Label><Input value={form.nok_phone} onChange={e=>setForm({...form, nok_phone: e.target.value})} placeholder="080..." className="rounded-xl h-11"/></div></div><div className="grid grid-cols-2 gap-3 mt-3"><div className="space-y-1.5"><Label className="text-xs font-bold">Relationship</Label><Select value={form.nok_relationship} onValueChange={v=>setForm({...form, nok_relationship: v})}><SelectTrigger className="rounded-xl h-11"><SelectValue/></SelectTrigger><SelectContent><SelectItem value="spouse">Spouse</SelectItem><SelectItem value="father">Father</SelectItem><SelectItem value="mother">Mother</SelectItem><SelectItem value="brother">Brother</SelectItem><SelectItem value="sister">Sister</SelectItem><SelectItem value="child">Child</SelectItem><SelectItem value="friend">Friend</SelectItem></SelectContent></Select></div><div className="space-y-1.5"><Label className="text-xs font-bold">NOK Address</Label><Input value={form.nok_address} onChange={e=>setForm({...form, nok_address: e.target.value})} placeholder="Same or..." className="rounded-xl h-11"/></div></div></div></div>
              <Button onClick={handleRegister} disabled={loading} className={`w-full h-12 rounded-xl font-black text-sm shadow-lg ${payer==="private" ? "bg-emerald-600" : payer==="nhis" ? "bg-amber-500" : "bg-purple-600"} text-white`}>{loading ? <Loader2 className="w-4 h-4 animate-spin mr-2"/> : <UserPlus className="w-4 h-4 mr-2"/>} Register {payer.toUpperCase()} → {payer==="private" ? "BILLING" : "NHIS DESK"}</Button>
            </CardContent></Card>
          )}
          {activeTab==="patients" && (
            <Card ref={patientListRef} className="rounded-3xl border-slate-200 shadow-xl overflow-hidden"><CardHeader className="bg-teal-50 border-b flex flex-row items-center justify-between"><CardTitle className="text-sm font-black flex items-center gap-2"><Users className="w-4 h-4"/> {filterPayer==="all" ? `VICAR Patients (${filteredPatients.length})` : `${filterPayer.toUpperCase()} - VICAR (${filteredPatients.length})`} - Reception Only</CardTitle><div className="relative"><Input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search..." className="h-8 w-40 rounded-full text-xs pl-8"/><Search className="w-3 h-3 absolute left-2.5 top-2.5 text-slate-400"/></div></CardHeader><CardContent className="p-0 max-h-[700px] overflow-auto">{filteredPatients.map((p:any)=>{ const nok = p.previous_medical_history?.[0]; return (<div key={p.id} className="p-4 border-b hover:bg-slate-50"><div className="flex justify-between items-start"><div className="flex-1"><p className="text-sm font-bold flex items-center gap-2">{p.full_name} <Badge className={`text-[9px] ${(p.payment_type||"private")==="private" ? "bg-emerald-600" : (p.payment_type||"")==="nhis" ? "bg-amber-500" : "bg-purple-600"} text-white`}>{(p.payment_type||"private").toUpperCase()}</Badge></p><p className="text-[11px] text-slate-500 flex items-center gap-2 mt-1"><Phone className="w-3 h-3"/> {p.phone || p.phone_number} {p.hmo_name && `• ${p.hmo_name}`}</p>{nok && <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-1"><Heart className="w-3 h-3 text-rose-400"/> NOK: {nok.name} ({nok.relationship}) - {nok.phone}</p>}</div><div className="flex flex-col gap-1 ml-2"><Button size="sm" className="h-7 text-[10px] font-black bg-teal-600" onClick={()=>openVisit(p)}><Activity className="w-3 h-3 mr-1"/> OPEN VISIT</Button><div className="flex gap-1"><Button size="sm" variant="outline" className="h-6 text-[9px] px-2" onClick={()=>sendTo(p, "nhis_desk")}><ClipboardCheck className="w-3 h-3"/> NHIS</Button><Button size="sm" variant="outline" className="h-6 text-[9px] px-2" onClick={()=>sendTo(p, "billing")}><Receipt className="w-3 h-3"/> BILL</Button></div></div></div></div>);})}{filteredPatients.length===0 && <p className="p-10 text-center text-sm text-slate-400">No patients</p>}</CardContent></Card>
          )}
          {activeTab==="visits" && (
            <Card className="rounded-3xl border-slate-200 shadow-xl overflow-hidden"><CardHeader className="bg-purple-50 border-b"><CardTitle className="text-sm font-black flex items-center gap-2"><FileClock className="w-4 h-4"/> Today's Queue - VICAR ({visits.length})</CardTitle></CardHeader><CardContent className="p-0 max-h-[700px] overflow-auto">{visits.map((v:any)=>(<div key={v.id} className="p-4 border-b hover:bg-slate-50 flex justify-between items-center"><div><p className="text-sm font-bold">{v.patients?.full_name}</p><p className="text-[11px] text-slate-500">{v.patients?.payment_type?.toUpperCase()} • {new Date(v.created_at).toLocaleTimeString()}</p></div><Badge className={`${v.stage==="billing" ? "bg-emerald-600" : v.stage==="nhis_desk" ? "bg-amber-500" : "bg-slate-800"} text-white text-[10px] font-black`}>{v.stage?.toUpperCase()}</Badge></div>))}{visits.length===0 && <p className="p-10 text-center text-sm text-slate-400">No visits</p>}</CardContent></Card>
          )}
        </div>
      </div>
    </div>
  );
}
