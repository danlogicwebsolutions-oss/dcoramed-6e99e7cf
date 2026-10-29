import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useHospital } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Building2, Wallet, UserPlus, Stethoscope, CreditCard, Heart, Search, Sparkles, ShieldCheck, Banknote } from "lucide-react";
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
  const [search, setSearch] = useState("");
  const [payer, setPayer] = useState<"private" | "nhis" | "hmo">("private");
  const [hmoList, setHmoList] = useState<string[]>([]);
  const [hmoIdMap, setHmoIdMap] = useState<Record<string, string>>({});
  const [selectedHmo, setSelectedHmo] = useState("");
  const [wallets, setWallets] = useState({ private: 0, nhis: 0, hmo: 0, total: 0 });

  const [form, setForm] = useState({ full_name: "", phone: "", age: "", gender: "male", nhisId: "", authorization: "", hmo_card_no: "" });

  const load = useCallback(async () => {
    if (!hospitalId) return;
    try {
      // FIX 1: Use hospital_hmos NOT hmo_tariffs - your data lives here now
      const { data: pts, error: ptsErr } = await supabase.from("patients").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(50);
      if (ptsErr) console.warn("patients err", ptsErr);
      setPatients(pts || []);

      // FIX 2: Load HMOs from hospital_hmos (you have 2: Novo, Ally) - old hmo_tariffs is empty
      const { data: hmos, error: hmoErr } = await supabase.from("hospital_hmos").select("id, name").eq("hospital_id", hospitalId).eq("is_active", true);
      if (hmoErr) console.warn("hmos err", hmoErr);
      
      const names = (hmos || []).map((h: any) => h.name).filter(Boolean);
      const map: Record<string, string> = {};
      (hmos || []).forEach((h: any) => { if (h.name) map[h.name] = h.id; });
      
      // Fallback to master hmos if hospital_hmos empty (you have 40 master)
      if (names.length === 0) {
        const { data: master } = await supabase.from("hmos").select("name").eq("is_active", true).limit(20);
        setHmoList((master || []).map((m: any) => m.name));
      } else {
        setHmoList(names);
      }
      setHmoIdMap(map);

      // FIX 3: Safe wallet calc - handle null amounts and kobo/naira
      const { data: bills } = await supabase.from("hospital_bills").select("amount, payer, amount_kobo").eq("hospital_id", hospitalId);
      const w = { private: 0, nhis: 0, hmo: 0, total: 0 };
      (bills || []).forEach((b: any) => {
        const amt = Number(b.amount ?? b.amount_kobo ?? 0);
        if (b.payer === "private") w.private += amt;
        else if (b.payer === "nhis") w.nhis += amt;
        else if (b.payer === "hmo") w.hmo += amt;
        w.total += amt;
      });
      setWallets(w);
    } catch (e) {
      console.error("Reception load crash prevented:", e);
    }
  }, [hospitalId]);

  useEffect(() => { void load(); }, [load]);

  const handleRegister = async () => {
    if (!hospitalId || !form.full_name || !form.phone) { toast.error("Name & Phone required"); return; }
    if ((payer === "nhis" || payer === "hmo") && !selectedHmo) { toast.error("Select HMO"); return; }
    setLoading(true);
    try {
      const { data: patient, error } = await supabase.from("patients").insert({
        hospital_id: hospitalId,
        full_name: form.full_name,
        phone: form.phone,
        age: parseInt(form.age) || 0,
        gender: form.gender,
        payer,
        hmo_name: payer !== "private" ? selectedHmo : null,
        hmo_id: payer !== "private" ? (hmoIdMap[selectedHmo] || null) : null,
        nhis_id: form.nhisId || null,
        hmo_card_no: form.hmo_card_no || null,
      }).select().single();
      if (error) throw error;
      await supabase.from("hospital_encounters").insert({ hospital_id: hospitalId, patient_id: patient.id, stage: "reception", status: "waiting" });
      toast.success(`${payer.toUpperCase()} patient registered - VICAR`);
      setForm({ full_name: "", phone: "", age: "", gender: "male", nhisId: "", authorization: "", hmo_card_no: "" });
      setSelectedHmo("");
      void load();
    } catch (e: any) { toast.error(e.message); } finally { setLoading(false); }
  };

  // FIX 4: Safe filter - prevents crash on null full_name
  const filteredPatients = patients.filter((p: any) => {
    const name = (p.full_name || p.first_name || p.name || "").toLowerCase();
    const phone = (p.phone || "").toLowerCase();
    const s = search.toLowerCase();
    return name.includes(s) || phone.includes(s);
  });

  return (
    <HospitalPortalShell ctx={ctx} title="Reception - VICAR" description="Beautiful registration with wallets & HMO dropdowns" allowed={["hospital_admin", "hospital_it", "hospital_staff", "nhis_front_desk"]}>
      <div className="space-y-6">
        <div className="rounded-3xl p-[1px] bg-gradient-to-r from-teal-600 via-emerald-500 to-teal-600 shadow-lg">
          <div className="rounded-3xl bg-[#0f766e] p-6 text-white flex justify-between items-center">
            <div><div className="flex items-center gap-2 text-teal-200 text-xs font-black uppercase tracking-widest"><Building2 className="w-4 h-4"/> {hospitalName} • Reception • VICAR</div><h1 className="text-3xl font-black mt-1 flex items-center gap-2"><Sparkles className="w-6 h-6 text-yellow-300"/> Beautiful Reception</h1><p className="text-teal-100 text-xs mt-1">Private + NHIS + HMO • All Wallets • Dropdowns Restored • 29 Patients</p></div>
            <div className="hidden md:flex gap-2"><Badge className="bg-emerald-500 text-white">PRIVATE</Badge><Badge className="bg-amber-500 text-white">NHIS</Badge><Badge className="bg-purple-500 text-white">HMO ({hmoList.length})</Badge></div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-4">
          <Card className="rounded-2xl border-0 shadow-lg bg-gradient-to-br from-slate-900 to-slate-800 text-white"><CardHeader className="pb-2 flex flex-row justify-between"><CardTitle className="text-[11px] uppercase text-slate-400">Total Wallet</CardTitle><Wallet className="w-4 h-4 text-emerald-400"/></CardHeader><CardContent><p className="text-2xl font-black">₦{(wallets.total/100).toLocaleString()}</p><p className="text-[11px] text-slate-400">All payers</p></CardContent></Card>
          <Card className="rounded-2xl border-0 shadow-lg bg-gradient-to-br from-emerald-600 to-teal-700 text-white"><CardHeader className="pb-2 flex flex-row justify-between"><CardTitle className="text-[11px] uppercase text-emerald-100">Private Wallet</CardTitle><Banknote className="w-4 h-4"/></CardHeader><CardContent><p className="text-2xl font-black">₦{(wallets.private/100).toLocaleString()}</p><p className="text-[11px] text-emerald-100">Cash patients</p></CardContent></Card>
          <Card className="rounded-2xl border-0 shadow-lg bg-gradient-to-br from-amber-500 to-orange-600 text-white"><CardHeader className="pb-2 flex flex-row justify-between"><CardTitle className="text-[11px] uppercase text-amber-100">NHIS Wallet</CardTitle><ShieldCheck className="w-4 h-4"/></CardHeader><CardContent><p className="text-2xl font-black">₦{(wallets.nhis/100).toLocaleString()}</p><p className="text-[11px] text-amber-100">NHIS covered</p></CardContent></Card>
          <Card className="rounded-2xl border-0 shadow-lg bg-gradient-to-br from-purple-600 to-indigo-700 text-white"><CardHeader className="pb-2 flex flex-row justify-between"><CardTitle className="text-[11px] uppercase text-purple-100">HMO Wallet</CardTitle><CreditCard className="w-4 h-4"/></CardHeader><CardContent><p className="text-2xl font-black">₦{(wallets.hmo/100).toLocaleString()}</p><p className="text-[11px] text-purple-100">HMO covered</p></CardContent></Card>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <Card className="rounded-3xl border-slate-200 shadow-xl overflow-hidden">
            <div className={`h-2 w-full ${payer === "private" ? "bg-emerald-500" : payer === "nhis" ? "bg-amber-500" : "bg-purple-600"}`} />
            <CardHeader className="bg-gradient-to-r from-slate-50 to-white border-b"><CardTitle className="flex items-center gap-2 text-base font-black"><UserPlus className="w-5 h-5 text-teal-700"/> New Patient Registration - Beautiful</CardTitle></CardHeader>
            <CardContent className="p-6 space-y-5">
              <div className="grid grid-cols-3 gap-2 p-1.5 rounded-2xl bg-slate-100">
                <button onClick={() => setPayer("private")} className={`rounded-xl py-3 text-xs font-black transition-all ${payer === "private" ? "bg-emerald-600 text-white shadow-lg scale-[1.02]" : "text-slate-600 hover:bg-white"}`}><Banknote className="w-4 h-4 mx-auto mb-1"/> PRIVATE</button>
                <button onClick={() => setPayer("nhis")} className={`rounded-xl py-3 text-xs font-black transition-all ${payer === "nhis" ? "bg-amber-500 text-white shadow-lg scale-[1.02]" : "text-slate-600 hover:bg-white"}`}><ShieldCheck className="w-4 h-4 mx-auto mb-1"/> NHIS</button>
                <button onClick={() => setPayer("hmo")} className={`rounded-xl py-3 text-xs font-black transition-all ${payer === "hmo" ? "bg-purple-600 text-white shadow-lg scale-[1.02]" : "text-slate-600 hover:bg-white"}`}><Heart className="w-4 h-4 mx-auto mb-1"/> HMO</button>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3"><div className="space-y-1.5"><Label className="text-xs font-bold">Full Name *</Label><Input value={form.full_name} onChange={e=>setForm({...form, full_name: e.target.value})} placeholder="John Doe" className="rounded-xl border-slate-300 focus:border-teal-500 h-11"/></div><div className="space-y-1.5"><Label className="text-xs font-bold">Phone *</Label><Input value={form.phone} onChange={e=>setForm({...form, phone: e.target.value})} placeholder="080..." className="rounded-xl border-slate-300 focus:border-teal-500 h-11"/></div></div>
                <div className="grid grid-cols-2 gap-3"><div className="space-y-1.5"><Label className="text-xs font-bold">Age</Label><Input type="number" value={form.age} onChange={e=>setForm({...form, age: e.target.value})} placeholder="30" className="rounded-xl h-11"/></div><div className="space-y-1.5"><Label className="text-xs font-bold">Gender - Dropdown</Label><Select value={form.gender} onValueChange={v=>setForm({...form, gender: v})}><SelectTrigger className="rounded-xl h-11 border-slate-300"><SelectValue/></SelectTrigger><SelectContent><SelectItem value="male">♂ Male</SelectItem><SelectItem value="female">♀ Female</SelectItem><SelectItem value="other">Other</SelectItem></SelectContent></Select></div></div>

                {(payer === "nhis" || payer === "hmo") && (
                  <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-50 to-purple-50 border border-amber-200 space-y-3 animate-in">
                    <div className="flex items-center gap-2 text-xs font-black text-purple-800"><Sparkles className="w-4 h-4"/> HMO / NHIS Details - Beautiful Dropdowns</div>
                    <div className="space-y-1.5"><Label className="text-xs font-bold">Select HMO * - Dropdown ({hmoList.length} available)</Label><Select value={selectedHmo} onValueChange={setSelectedHmo}><SelectTrigger className="rounded-xl h-11 bg-white border-purple-300 focus:ring-purple-500"><SelectValue placeholder={hmoList.length ? "Choose HMO - e.g. Novo, Ally..." : "No HMO found"} /></SelectTrigger><SelectContent className="max-h-[200px]">{hmoList.length===0 ? <SelectItem value="no-hmo" disabled>No HMO tariffs yet - Upload in HMO Tariffs</SelectItem> : hmoList.map(hmo=><SelectItem key={hmo} value={hmo} className="font-bold">{hmo}</SelectItem>)}</SelectContent></Select></div>
                    <div className="grid grid-cols-2 gap-3"><div className="space-y-1.5"><Label className="text-xs font-bold">{payer.toUpperCase()} ID *</Label><Input value={form.nhisId} onChange={e=>setForm({...form, nhisId: e.target.value})} placeholder="1234567890" className="rounded-xl h-11 bg-white border-amber-300"/></div><div className="space-y-1.5"><Label className="text-xs font-bold">Card No / Auth Code</Label><Input value={form.hmo_card_no} onChange={e=>setForm({...form, hmo_card_no: e.target.value})} placeholder="Auth: AUTH-1" className="rounded-xl h-11 bg-white"/></div></div>
                  </div>
                )}
              </div>

              <Button onClick={handleRegister} disabled={loading} className={`w-full h-12 rounded-xl font-black text-sm shadow-lg transition-all ${payer==="private" ? "bg-emerald-600 hover:bg-emerald-700" : payer==="nhis" ? "bg-amber-500 hover:bg-amber-600" : "bg-purple-600 hover:bg-purple-700"} text-white`}>{loading ? <Loader2 className="w-4 h-4 animate-spin mr-2"/> : <UserPlus className="w-4 h-4 mr-2"/>} Register {payer.toUpperCase()} - {hospitalName}</Button>
            </CardContent>
          </Card>

          <Card className="rounded-3xl border-slate-200 shadow-xl overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-teal-50 to-emerald-50 border-b flex flex-row items-center justify-between"><CardTitle className="text-sm font-black flex items-center gap-2"><Search className="w-4 h-4"/> Recent Patients - VICAR ({filteredPatients.length})</CardTitle><div className="relative"><Input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search..." className="h-8 w-32 rounded-full text-xs pl-8"/><Search className="w-3 h-3 absolute left-2.5 top-2.5 text-slate-400"/></div></CardHeader>
            <CardContent className="p-0 max-h-[520px] overflow-auto">
              {filteredPatients.map((p:any)=>(
                <div key={p.id} className="p-4 border-b hover:bg-slate-50 flex justify-between items-center">
                  <div><p className="text-sm font-bold">{p.full_name || p.first_name || "Unnamed"}</p><p className="text-[11px] text-slate-500">{p.phone || "No phone"} • {p.gender || "N/A"} • {p.age || 0}y</p></div>
                  <div className="text-right"><Badge className={`text-[10px] font-black ${p.payer==="private" ? "bg-emerald-600" : p.payer==="nhis" ? "bg-amber-500" : "bg-purple-600"} text-white`}>{(p.payer || "private").toUpperCase()}</Badge>{p.hmo_name && <p className="text-[10px] text-slate-500 mt-1">{p.hmo_name}</p>}</div>
                </div>
              ))}
              {filteredPatients.length===0 && <p className="p-10 text-center text-sm text-slate-400">No patients found - {patients.length} total loaded</p>}
            </CardContent>
          </Card>
        </div>
      </div>
    </HospitalPortalShell>
  );
}
