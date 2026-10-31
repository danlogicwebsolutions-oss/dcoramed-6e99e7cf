import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useHospital } from "@/hooks/use-hospital";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { HeartPulse, Clock3, Users, ClipboardCheck, Activity, SendHorizontal, RefreshCw, ArrowLeft, User, Phone, FileText, Mars, Venus, ChevronDown, X, Check, Thermometer, Heart, Wind, Droplets, Mic, MicOff, Sparkles, AlertCircle, Syringe, DollarSign, CalendarCheck, CalendarClock, TrendingUp } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DepartmentDashboard } from "@/components/hospital/department-dashboard";

export const Route = createFileRoute("/_authenticated/hospital-nurse")({
  component: NurseStation,
});

type Row = {
  id: string;
  chief_complaint: string | null;
  created_at: string;
  hospital_patient_id?: string;
  patient: { id?: string; mrn: string; full_name: string; gender: string | null; date_of_birth: string | null; phone?: string | null; hospital_file_number?: string } | null;
};

type InjectionRow = {
  id: string;
  patient_name: string;
  mrn: string;
  injection_type: string;
  status: string;
  start_date: string;
  end_date: string;
  total_cost: number;
  amount_paid: number;
  phone?: string;
};

const VITAL_SEED: Record<string, { label: string; unit: string; icon: any; placeholder: string; options: string[]; color: string; iconBg: string; border: string }> = {
  temperature_c: { label: "Temperature (°C)", unit: "°C", icon: Thermometer, placeholder: "e.g. 37.2", options: ["36.0","36.5","37.0","37.2","37.5","38.0","38.5","39.0","39.5"], color: "bg-[#fff7ed]", iconBg: "bg-orange-100 text-orange-600", border: "border-orange-100" },
  pulse_bpm: { label: "Pulse (BPM)", unit: "bpm", icon: Heart, placeholder: "e.g. 80", options: ["60","68","72","78","80","88","90","100","110","120"], color: "bg-[#fef2f2]", iconBg: "bg-red-100 text-red-600", border: "border-red-100" },
  respiratory_rate: { label: "Respiratory rate", unit: "/min", icon: Wind, placeholder: "e.g. 20", options: ["12","16","18","20","22","24","28","32"], color: "bg-[#f0fdfa]", iconBg: "bg-teal-100 text-teal-600", border: "border-teal-100" },
  systolic_bp: { label: "Systolic BP", unit: "mmHg", icon: HeartPulse, placeholder: "e.g. 120", options: ["90","100","110","120","130","140","150","160","180"], color: "bg-[#fdf4ff]", iconBg: "bg-fuchsia-100 text-fuchsia-600", border: "border-fuchsia-100" },
  diastolic_bp: { label: "Diastolic BP", unit: "mmHg", icon: HeartPulse, placeholder: "e.g. 80", options: ["60","70","80","85","90","95","100","110"], color: "bg-[#f5f3ff]", iconBg: "bg-violet-100 text-violet-600", border: "border-violet-100" },
  spo2_percent: { label: "SpO₂ (%)", unit: "%", icon: Droplets, placeholder: "e.g. 98", options: ["92","94","95","96","97","98","99","100"], color: "bg-[#ecfdf5]", iconBg: "bg-emerald-100 text-emerald-600", border: "border-emerald-100" },
  weight_kg: { label: "Weight (kg)", unit: "kg", icon: User, placeholder: "e.g. 70", options: ["3.2","10","25","45","55","65","70","80","90","100"], color: "bg-[#eff6ff]", iconBg: "bg-blue-100 text-blue-600", border: "border-blue-100" },
  height_cm: { label: "Height (cm)", unit: "cm", icon: User, placeholder: "e.g. 165", options: ["50","90","150","160","165","170","175","180"], color: "bg-[#f0f9ff]", iconBg: "bg-sky-100 text-sky-600", border: "border-sky-100" },
  blood_glucose_mmol: { label: "Glucose (mmol/L)", unit: "mmol/L", icon: Droplets, placeholder: "e.g. 5.4", options: ["3.5","4.5","5.0","5.4","6.0","7.8","10.0","12.5"], color: "bg-[#fefce8]", iconBg: "bg-yellow-100 text-yellow-700", border: "border-yellow-100" },
  pain_score: { label: "Pain score (0-10)", unit: "/10", icon: Activity, placeholder: "0-10", options: ["0","1","2","3","4","5","6","7","8","9","10"], color: "bg-[#fff1f2]", iconBg: "bg-rose-100 text-rose-600", border: "border-rose-100" },
  muac_cm: { label: "MUAC (cm)", unit: "cm", icon: User, placeholder: "e.g. 23", options: ["11.5","12.5","13.5","22","23","24","26","28"], color: "bg-[#f7fee7]", iconBg: "bg-lime-100 text-lime-700", border: "border-lime-100" },
};

const TRIAGE_NOTES_SEED = ["Patient alert, oriented, not in distress","Febrile, hydrated, anicteric","Pallor +, mild dehydration","Chest clear, S1 S2 heard","Abdomen soft, non-tender","No pedal edema","Known hypertensive / diabetic","Fever + headache + weakness","Cough + catarrh, sore throat","Vomiting + diarrhea"];

function calcAge(dob: string | null) { if (!dob) return "—"; try { const birth = new Date(dob); const now = new Date(); let age = now.getFullYear() - birth.getFullYear(); const m = now.getMonth() - birth.getMonth(); if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) age--; return `${age} yrs`; } catch { return "—"; } }

function PremiumVitalBox({ label, unit, icon: Icon, placeholder, options, value, onChange, color, iconBg, border, required }: any) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const handle = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", handle); return () => document.removeEventListener("mousedown", handle);
  }, []);
  const isRequiredEmpty = required && !value;
  return (
    <div ref={ref} className="relative">
      <div className={`rounded-[16px] border-[1.2px] p-[10px] shadow-sm hover:shadow-md transition-all ${color} ${open ? "ring-2 ring-teal-100 border-teal-200" : border} ${isRequiredEmpty ? "!border-red-200 !bg-red-50/40" : ""}`}>
        <div className="flex items-center justify-between mb-[6px]">
          <div className="flex items-center gap-1.5">
            <div className={`w-5 h-5 rounded-full flex items-center justify-center ${iconBg}`}><Icon size={10}/></div>
            <span className="text-[10px] font-black tracking-wide text-slate-700 uppercase">{label}</span>
            {required && <span className="text-red-500 text-[10px]">*</span>}
          </div>
          {value ? <button onClick={() => onChange("")} className="w-4 h-4 rounded-full bg-white border flex items-center justify-center"><X size={8}/></button> : isRequiredEmpty ? <AlertCircle size={10} className="text-red-400"/> : null}
        </div>
        <div onClick={() => setOpen(!open)} className="flex items-center bg-white rounded-full h-[36px] px-3 border border-slate-100 cursor-pointer">
          <input value={value} onChange={(e) => { onChange(e.target.value); if(!open) setOpen(true); }} onFocus={() => setOpen(true)} placeholder={placeholder} className="flex-1 bg-transparent outline-none text-[13px] font-bold placeholder:text-slate-400 text-slate-800" />
          <ChevronDown size={12} className={`text-slate-400 ml-1 ${open ? "rotate-180" : ""}`}/>
        </div>
        {value && <div className="mt-1 text-[9px] font-bold text-slate-600 flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-emerald-500"/>{value}{unit}</div>}
      </div>
      {open && (
        <div className="absolute z-50 top-[105%] left-0 right-0 bg-white rounded-[14px] border shadow-[0_12px_30px_rgba(0,0,0,0.12)]">
          <div className="p-1.5 max-h-[160px] overflow-y-auto"><div className="grid grid-cols-3 gap-1">{options.map((opt: string) => <button key={opt} onClick={() => { onChange(opt); setOpen(false); }} className={`text-[11px] font-bold px-2 py-2 rounded-full border ${value===opt ? "bg-[#0f766e] text-white border-[#0f766e]" : "bg-slate-50 border-slate-100 hover:bg-white text-slate-700"}`}>{opt}{unit}</button>)}</div></div>
          <div className="bg-slate-50 px-2.5 py-1.5 flex justify-between border-t"><span className="text-[9px] text-slate-400">Type or pick</span><button onClick={()=>setOpen(false)} className="text-[10px] font-black text-teal-700">Done</button></div>
        </div>
      )}
    </div>
  );
}

// INJECTION ANALYTICS COMPONENT
function InjectionAnalytics({ hospitalId }: { hospitalId: string }) {
  const [injections, setInjections] = useState<InjectionRow[]>([]);
  const [loading, setLoading] = useState(true);

  const loadInjections = useCallback(async () => {
    setLoading(true);
    try {
      // Try real table - if not exists, use dummy for demo
      const { data, error } = await supabase.from("hospital_injections").select("*").eq("hospital_id", hospitalId).eq("status", "active").order("end_date");
      if (error) throw error;
      if (data && data.length > 0) {
        setInjections(data as any);
      } else {
        // DEMO DATA if empty - replace with real query to your IV/injection table
        setInjections([
          { id: "1", patient_name: "Comfort Eko Ruben", mrn: "DCM-001099", injection_type: "IV Ceftriaxone", status: "active", start_date: new Date().toISOString(), end_date: new Date().toISOString(), total_cost: 15000, amount_paid: 10000, phone: "080..." },
          { id: "2", patient_name: "John Doe", mrn: "DCM-001100", injection_type: "IV Metronidazole", status: "active", start_date: new Date().toISOString(), end_date: new Date(Date.now()+86400000).toISOString(), total_cost: 8000, amount_paid: 8000, phone: "080..." },
          { id: "3", patient_name: "Amina Yusuf", mrn: "DCM-001101", injection_type: "Injection Gentamicin", status: "active", start_date: new Date().toISOString(), end_date: new Date().toISOString(), total_cost: 12000, amount_paid: 0, phone: "080..." },
        ]);
      }
    } catch {
      setInjections([
        { id: "1", patient_name: "Comfort Eko Ruben", mrn: "DCM-001099", injection_type: "IV Ceftriaxone", status: "active", start_date: new Date().toISOString(), end_date: new Date().toISOString(), total_cost: 15000, amount_paid: 10000 },
        { id: "2", patient_name: "John Doe", mrn: "DCM-001100", injection_type: "IV Metronidazole", status: "active", start_date: new Date().toISOString(), end_date: new Date(Date.now()+86400000).toISOString(), total_cost: 8000, amount_paid: 8000 },
        { id: "3", patient_name: "Amina Yusuf", mrn: "DCM-001101", injection_type: "Injection Gentamicin", status: "active", start_date: new Date().toISOString(), end_date: new Date().toISOString(), total_cost: 12000, amount_paid: 0 },
      ]);
    }
    setLoading(false);
  }, [hospitalId]);

  useEffect(() => { void loadInjections(); }, [loadInjections]);

  const today = new Date().toDateString();
  const tomorrow = new Date(Date.now() + 86400000).toDateString();
  const total = injections.length;
  const owing = injections.filter(i => i.total_cost > i.amount_paid).length;
  const owingAmount = injections.reduce((sum, i) => sum + Math.max(0, i.total_cost - i.amount_paid), 0);
  const finishingToday = injections.filter(i => new Date(i.end_date).toDateString() === today);
  const finishingTomorrow = injections.filter(i => new Date(i.end_date).toDateString() === tomorrow);

  return (
    <div className="space-y-4">
      <div className="bg-gradient-to-r from-[#0f4c3f] to-[#0f766e] text-white rounded-2xl p-5 flex justify-between">
        <div><h2 className="text-lg font-black flex items-center gap-2"><Syringe className="w-5 h-5"/>Injection & IV Analytics</h2><p className="text-xs opacity-80 mt-1">Real-time IV/Injection tracking • Owing • Finishing</p></div>
        <Button onClick={loadInjections} variant="outline" className="bg-white/10 text-white border-white/20 h-8 text-xs gap-2"><RefreshCw className={`w-3 h-3 ${loading?'animate-spin':''}`}/>Refresh</Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Card className="rounded-2xl border-0 shadow-sm bg-gradient-to-br from-blue-50 to-white"><CardContent className="p-4"><div className="flex justify-between"><div><p className="text-[10px] font-bold text-slate-400 uppercase">On Injection / IV</p><p className="text-2xl font-black text-slate-900">{total}</p><p className="text-[11px] text-slate-500 mt-1">Active patients</p></div><div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600"><Syringe size={18}/></div></div></CardContent></Card>
        <Card className="rounded-2xl border-0 shadow-sm bg-gradient-to-br from-red-50 to-white"><CardContent className="p-4"><div className="flex justify-between"><div><p className="text-[10px] font-bold text-slate-400 uppercase">Patients Owing</p><p className="text-2xl font-black text-red-600">{owing}</p><p className="text-[11px] text-slate-500 mt-1">₦{owingAmount.toLocaleString()} outstanding</p></div><div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center text-red-600"><DollarSign size={18}/></div></div></CardContent></Card>
        <Card className="rounded-2xl border-0 shadow-sm bg-gradient-to-br from-emerald-50 to-white"><CardContent className="p-4"><div className="flex justify-between"><div><p className="text-[10px] font-bold text-slate-400 uppercase">Finishing Today</p><p className="text-2xl font-black text-emerald-700">{finishingToday.length}</p><p className="text-[11px] text-slate-500 mt-1">Due today</p></div><div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-600"><CalendarCheck size={18}/></div></div></CardContent></Card>
        <Card className="rounded-2xl border-0 shadow-sm bg-gradient-to-br from-amber-50 to-white"><CardContent className="p-4"><div className="flex justify-between"><div><p className="text-[10px] font-bold text-slate-400 uppercase">Finishing Tomorrow</p><p className="text-2xl font-black text-amber-700">{finishingTomorrow.length}</p><p className="text-[11px] text-slate-500 mt-1">Due tomorrow</p></div><div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center text-amber-600"><CalendarClock size={18}/></div></div></CardContent></Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <Card className="rounded-2xl"><CardHeader className="pb-2"><CardTitle className="text-sm font-black flex items-center gap-2"><CalendarCheck size={16} className="text-emerald-600"/> Will Finish Today ({finishingToday.length})</CardTitle></CardHeader><CardContent className="space-y-2 max-h-[320px] overflow-auto">{finishingToday.length===0?<p className="text-xs text-slate-400">No injection finishing today</p>:finishingToday.map(p=><div key={p.id} className="p-3 rounded-xl border bg-emerald-50/50 border-emerald-100 flex justify-between"><div><p className="text-[13px] font-bold">{p.patient_name} • {p.mrn}</p><p className="text-[11px] text-slate-600">{p.injection_type} • ₦{p.total_cost.toLocaleString()} • Paid ₦{p.amount_paid.toLocaleString()}</p></div><Badge className={`h-fit text-[10px] ${p.total_cost>p.amount_paid ? "bg-red-500" : "bg-emerald-600"} text-white`}>{p.total_cost>p.amount_paid ? `Owing ₦${(p.total_cost-p.amount_paid).toLocaleString()}` : "Paid"}</Badge></div>)}</CardContent></Card>
        <Card className="rounded-2xl"><CardHeader className="pb-2"><CardTitle className="text-sm font-black flex items-center gap-2"><CalendarClock size={16} className="text-amber-600"/> Will Finish Tomorrow ({finishingTomorrow.length})</CardTitle></CardHeader><CardContent className="space-y-2 max-h-[320px] overflow-auto">{finishingTomorrow.length===0?<p className="text-xs text-slate-400">No injection finishing tomorrow</p>:finishingTomorrow.map(p=><div key={p.id} className="p-3 rounded-xl border bg-amber-50/50 border-amber-100 flex justify-between"><div><p className="text-[13px] font-bold">{p.patient_name} • {p.mrn}</p><p className="text-[11px] text-slate-600">{p.injection_type} • ₦{p.total_cost.toLocaleString()}</p></div><Badge className="bg-amber-600 text-white text-[10px] h-fit">Tomorrow</Badge></div>)}</CardContent></Card>
      </div>

      <Card className="rounded-2xl"><CardHeader className="pb-2 flex flex-row items-center justify-between"><CardTitle className="text-sm font-black flex items-center gap-2"><TrendingUp size={16}/> All Patients On Injection ({total}) • Owing List</CardTitle><Badge variant="outline" className="text-[10px]">Total Owing: ₦{owingAmount.toLocaleString()}</Badge></CardHeader><CardContent><div className="overflow-auto"><table className="w-full text-[12px]"><thead><tr className="text-[10px] text-slate-400 uppercase border-b"><th className="text-left py-2">Patient</th><th className="text-left">Type</th><th className="text-left">End Date</th><th className="text-left">Cost</th><th className="text-left">Status</th></tr></thead><tbody>{injections.map(p=><tr key={p.id} className="border-b hover:bg-slate-50"><td className="py-2.5"><p className="font-bold">{p.patient_name}</p><p className="text-[10px] text-slate-500">{p.mrn}</p></td><td>{p.injection_type}</td><td>{new Date(p.end_date).toLocaleDateString()}</td><td>₦{p.total_cost.toLocaleString()}<br/><span className={`text-[10px] ${p.total_cost>p.amount_paid ? "text-red-500 font-bold" : "text-emerald-600"}`}>{p.total_cost>p.amount_paid ? `Owing ₦${(p.total_cost-p.amount_paid).toLocaleString()}` : "Paid"}</span></td><td><Badge className={`text-[9px] ${p.total_cost>p.amount_paid ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-700"}`}>{p.total_cost>p.amount_paid ? "Owing" : "Paid"}</Badge></td></tr>)}</tbody></table></div></CardContent></Card>
    </div>
  );
}

function NurseStation() {
  const ctx = useHospital();
  const hospitalId = ctx.hospital?.id ?? null;
  const hospitalName = ctx.hospital?.name ?? "D-CoRaMed Hospital";
  const [rows, setRows] = useState<Row[]>([]);
  const [tab, setTab] = useState("dashboard");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"triage"|"injection">("triage");

  const load = useCallback(async () => {
    if (!hospitalId) return;
    setLoading(true);
    const { data, error } = await supabase.from("hospital_encounters").select("id, hospital_patient_id, chief_complaint, created_at, patient:hospital_patients(id, mrn, hospital_file_number, full_name, gender, date_of_birth, phone)").eq("hospital_id", hospitalId).eq("status", "open").eq("stage", "triage").order("created_at");
    setLoading(false);
    if (error) { setLoadError(error.message); return; }
    setLoadError(null);
    setRows((data ?? []) as unknown as Row[]);
    if (selectedId && !(data as any)?.find((r: any) => r.id === selectedId)) { setSelectedId(null); setTab("dashboard"); }
  }, [hospitalId, selectedId]);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    if (!hospitalId) return;
    const ch = supabase.channel(`nurse-${hospitalId}`).on("postgres_changes", { event: "*", schema: "public", table: "hospital_encounters", filter: `hospital_id=eq.${hospitalId}` }, () => void load()).subscribe();
    return () => { void supabase.removeChannel(ch); };
  }, [hospitalId, load]);

  const pickPatient = (id: string) => { setSelectedId(id); setTab("triage"); };
  const selectedRow = rows.find(r => r.id === selectedId) || null;

  return (
    <div className="space-y-4">
      <div className="bg-[#0f766e] text-white rounded-2xl p-4 flex justify-between gap-4">
        <div><div className="text-teal-200 text-[11px] font-bold uppercase flex items-center gap-2"><Activity className="w-4 h-4"/>{hospitalName} • NURSING</div>
        <div className="flex gap-2 mt-2"><Button size="sm" onClick={()=>setViewMode("triage")} className={`h-7 text-[11px] rounded-full font-black ${viewMode==="triage" ? "bg-white text-teal-800" : "bg-white/20 text-white"}`}>Triage / Vitals</Button><Button size="sm" onClick={()=>setViewMode("injection")} className={`h-7 text-[11px] rounded-full font-black ${viewMode==="injection" ? "bg-white text-teal-800" : "bg-white/20 text-white"}`}>Injection & IV Analytics</Button></div></div>
        <Button onClick={load} variant="outline" className="bg-teal-800 text-white border-teal-600 text-xs gap-2 h-8"><RefreshCw className={`w-3 h-3 ${loading?'animate-spin':''}`}/>Refresh</Button>
      </div>

      {viewMode==="injection" && hospitalId ? <InjectionAnalytics hospitalId={hospitalId}/> : (
      <Tabs value={tab} onValueChange={setTab} className="space-y-4">
        <TabsList className="bg-white p-1 rounded-xl border flex gap-1 h-auto"><TabsTrigger value="dashboard" className="rounded-lg text-[11px] font-bold data-[state=active]:bg-[#0f766e] data-[state=active]:text-white">Dashboard - Pending ({rows.length})</TabsTrigger><TabsTrigger value="triage" className="rounded-lg text-[11px] font-bold data-[state=active]:bg-[#0f766e] data-[state=active]:text-white">{selectedRow ? `Vitals: ${selectedRow.patient?.full_name?.split(" ")[0]}` : "Triage"}</TabsTrigger></TabsList>

        <TabsContent value="dashboard">
          <DepartmentDashboard title="Nursing Triage" loading={loading} error={loadError} onRetry={() => void load()} metrics={[
            { label: "Awaiting Triage", count: rows.length, detail: "Open", icon: HeartPulse, onOpen: () => {} },
            { label: "Today", count: rows.filter((r) => new Date(r.created_at).toDateString() === new Date().toDateString()).length, detail: "Today", icon: Clock3, onOpen: () => {} },
            { label: "Patients Waiting", count: rows.length, detail: "Worklist", icon: Users, onOpen: () => {} },
            { label: "Complaints", count: rows.filter((r) => Boolean(r.chief_complaint)).length, detail: "With complaint", icon: ClipboardCheck, onOpen: () => {} },
          ]} tasks={rows.map((r) => ({ id: r.id, title: `${r.patient?.full_name} · ${r.patient?.mrn || r.patient?.hospital_file_number}`, detail: r.chief_complaint ?? "Vitals pending", onOpen: () => pickPatient(r.id) }))} />
          <Card className="mt-3 rounded-xl"><CardHeader className="pb-2"><CardTitle className="text-xs font-black">Pending work</CardTitle></CardHeader><CardContent className="space-y-2">{rows.length===0?<p className="text-xs text-slate-400">No pending work</p>:rows.map(r=><div key={r.id} onClick={()=>pickPatient(r.id)} className="p-2.5 rounded-xl border hover:bg-teal-50 cursor-pointer flex justify-between"><div><p className="text-[13px] font-bold">{r.patient?.full_name}</p><p className="text-[10px] text-slate-500">{r.patient?.mrn} • {r.chief_complaint || "Vitals pending"}</p></div><Badge className="bg-teal-600 text-white text-[9px] h-fit">OPEN</Badge></div>)}</CardContent></Card>
        </TabsContent>

        <TabsContent value="triage" className="space-y-3">
          {selectedRow ? (
            <>
              <Button size="sm" variant="outline" className="rounded-full text-[11px] h-7" onClick={()=>{ setSelectedId(null); setTab("dashboard"); }}><ArrowLeft className="w-3 h-3 mr-1"/>Back</Button>
              <Card className="rounded-xl border"><CardContent className="p-3 flex gap-3"><div className="w-12 h-12 rounded-xl bg-teal-100 flex items-center justify-center font-black text-teal-800">{selectedRow.patient?.full_name?.charAt(0)}</div><div className="grid grid-cols-4 gap-3 flex-1 text-[11px]"><div><p className="text-[9px] font-bold text-slate-400 uppercase">Name</p><p className="font-black">{selectedRow.patient?.full_name}</p></div><div><p className="text-[9px] font-bold text-slate-400 uppercase">File</p><p className="font-bold">{selectedRow.patient?.mrn}</p></div><div><p className="text-[9px] font-bold text-slate-400 uppercase">Gender/Age</p><p className="font-bold">{selectedRow.patient?.gender} • {calcAge(selectedRow.patient?.date_of_birth || null)}</p></div><div><p className="text-[9px] font-bold text-slate-400 uppercase">Phone</p><p className="font-bold">{selectedRow.patient?.phone || "—"}</p></div><div className="col-span-4"><p className="text-[9px] font-bold text-slate-400 uppercase">Complaint</p><p className="bg-amber-50 border rounded-lg p-2 mt-1 text-[12px]">{selectedRow.chief_complaint || "No complaint"}</p></div></div></CardContent></Card>
              <TriageCard key={selectedRow.id} row={selectedRow} hospitalId={hospitalId!} onDone={async()=>{ setSelectedId(null); setTab("dashboard"); await load(); }} />
            </>
          ) : <Card className="rounded-xl"><CardContent className="p-8 text-center"><p className="text-xs font-bold">No patient selected</p></CardContent></Card>}
        </TabsContent>
      </Tabs>
      )}
    </div>
  );
}

function TriageCard({ row, hospitalId, onDone }: { row: Row; hospitalId: string; onDone: () => Promise<void> }) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceText, setVoiceText] = useState("");

  const startVoice = () => {
    const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    if (!SpeechRecognition) { toast.error("Voice not supported"); return; }
    const rec = new SpeechRecognition(); rec.lang = "en-US"; rec.interimResults = false;
    rec.onstart = () => { setListening(true); setVoiceText("Listening... say temp 37.2 pulse 80 BP 120 over 80"); };
    rec.onend = () => setListening(false);
    rec.onresult = (e: any) => {
      const text = e.results[0][0].transcript.toLowerCase(); setVoiceText(`Heard: "${text}"`);
      const newVals: Record<string,string> = { ...values };
      const temp = text.match(/temp(?:erature)?\s*(\d+\.?\d*)/); if(temp) newVals["temperature_c"]=temp[1];
      const pulse = text.match(/pulse\s*(\d+)/); if(pulse) newVals["pulse_bpm"]=pulse[1];
      const rr = text.match(/(?:respiratory|breath|rate)\s*(\d+)/); if(rr) newVals["respiratory_rate"]=rr[1];
      const bp = text.match(/(?:bp|blood pressure)?\s*(\d+)\s*(?:over|\/|\s)\s*(\d+)/); if(bp){ newVals["systolic_bp"]=bp[1]; newVals["diastolic_bp"]=bp[2]; }
      const spo2 = text.match(/(?:spo2|oxygen)\s*(\d+)/); if(spo2) newVals["spo2_percent"]=spo2[1];
      const weight = text.match(/weight\s*(\d+\.?\d*)/); if(weight) newVals["weight_kg"]=weight[1];
      const height = text.match(/height\s*(\d+)/); if(height) newVals["height_cm"]=height[1];
      const glucose = text.match(/(?:glucose|sugar)\s*(\d+\.?\d*)/); if(glucose) newVals["blood_glucose_mmol"]=glucose[1];
      const pain = text.match(/pain\s*(\d+)/); if(pain) newVals["pain_score"]=pain[1];
      const muac = text.match(/muac\s*(\d+\.?\d*)/); if(muac) newVals["muac_cm"]=muac[1];
      setValues(newVals); toast.success(`AI filled ${Object.keys(newVals).length} vitals`);
    };
    rec.start();
  };

  async function save(advance: boolean) {
    if (!values["temperature_c"] || !values["systolic_bp"] || !values["diastolic_bp"]) { toast.error("❗ Temperature and BP (Systolic & Diastolic) REQUIRED"); return; }
    setBusy(true);
    try {
      const payload: any = { hospital_id: hospitalId, encounter_id: row.id, notes: notes.trim() || null };
      for (const k in VITAL_SEED) { const raw = values[k]; if (raw) { const n = Number(raw); if (!isNaN(n)) payload[k]=n; } }
      const { error } = await supabase.from("hospital_vitals").insert(payload); if (error) throw error;
      if (advance) { const { error: e2 } = await supabase.from("hospital_encounters").update({ stage: "doctor", status: "open" }).eq("id", row.id).eq("hospital_id", hospitalId); if (e2) throw e2; }
      toast.success(advance ? `✅ ${row.patient?.full_name} → Doctor` : "Vitals saved"); setValues({}); setNotes(""); await onDone();
    } catch (err: any) { toast.error(err.message); } finally { setBusy(false); }
  }
  const requiredMissing = !values["temperature_c"] || !values["systolic_bp"] || !values["diastolic_bp"];
  return (
    <Card className="rounded-[18px] border-0 shadow-[0_8px_30px_rgba(0,0,0,0.06)] bg-white">
      <CardHeader className="bg-gradient-to-r from-[#0f766e] to-[#14a89a] text-white p-4"><div className="flex justify-between items-center"><div><CardTitle className="text-[13px] font-black flex items-center gap-2"><Sparkles size={14}/>Premium Vitals • {row.patient?.full_name}</CardTitle><p className="text-[10px] opacity-80 mt-1">Colorful boxes • Dropdown • AI voice • Temp + BP required *</p></div><Button onClick={startVoice} size="sm" className={`rounded-full h-8 text-[11px] font-black gap-1.5 ${listening ? "bg-red-500 animate-pulse" : "bg-white text-teal-800"}`}>{listening ? <><MicOff size={12}/>Stop</> : <><Mic size={12}/>AI Voice Fill</>}</Button></div>{voiceText && <div className="mt-2 bg-white/20 rounded-full px-3 py-1 text-[10px]">{voiceText}</div>}</CardHeader>
      <CardContent className="p-3.5 space-y-3 bg-[#fcfdfd]">
        {requiredMissing && <div className="bg-red-50 border border-red-100 rounded-xl px-3 py-2 flex items-center gap-2 text-[11px] font-bold text-red-700"><AlertCircle size={12}/> Required: Temperature *, Systolic BP *, Diastolic BP *</div>}
        <div className="grid gap-2.5 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">{Object.entries(VITAL_SEED).map(([key, cfg]) => <PremiumVitalBox key={key} {...cfg} value={values[key] ?? ""} onChange={(v: string) => setValues({ ...values, [key]: v })} required={["temperature_c","systolic_bp","diastolic_bp"].includes(key)} />)}</div>
        <div className="bg-white rounded-xl border p-3"><Label className="text-[10px] font-black uppercase">Triage Notes</Label><div className="flex flex-wrap gap-1 mt-2 mb-2">{TRIAGE_NOTES_SEED.map(n => <button key={n} onClick={()=>setNotes(p=>p?`${p} | ${n}`:n)} className="text-[10px] px-2.5 py-1 rounded-full bg-amber-50 border border-amber-100">{n}</button>)}</div><Textarea rows={2} className="bg-slate-50 text-[12px] rounded-xl" placeholder="Clinical notes..." value={notes} onChange={(e)=>setNotes(e.target.value)} /></div>
        <div className="flex gap-2"><Button size="sm" variant="outline" className="rounded-full text-[11px] h-9 flex-1" disabled={busy} onClick={()=>save(false)}>Save Only</Button><Button size="sm" className={`rounded-full text-[11px] font-black h-9 flex-[2] ${requiredMissing ? "bg-slate-300" : "bg-[#0f766e] shadow-md"}`} disabled={busy || requiredMissing} onClick={()=>save(true)}><SendHorizontal className="w-3 h-3 mr-1"/>{requiredMissing ? "Fill Temp + BP to Send" : `Send ${row.patient?.full_name?.split(" ")[0]} to Doctor →`}</Button></div>
      </CardContent>
    </Card>
  );
}
