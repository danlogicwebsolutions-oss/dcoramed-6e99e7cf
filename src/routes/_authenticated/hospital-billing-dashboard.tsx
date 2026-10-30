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
import { Loader2, TrendingUp, Clock, CheckCircle, AlertCircle, RefreshCw, Search, ShieldCheck, Pill, FileText, Eye, X, CheckCircle2, XCircle } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/hospital-billing-dashboard")({
  head: () => ({
    meta: [
      { title: "NHIS Vetting & Billing Dashboard — D-Coramed" },
      { name: "description", content: "NHIS vetting, insurance claim approvals, tariff check, and real-time review queue to pharmacy." },
    ],
  }),
  component: NHISVettingDashboard,
});

type DashboardStats = { totalVetted: number; totalApproved: number; pendingReview: number; averageVettingTime: number; approvalRate: number; };

function NHISVettingDashboard() {
  const ctx = useHospital();
  const hospitalId = ctx.hospital?.id ?? null;
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [claims, setClaims] = useState<any[]>([]);
  const [queue, setQueue] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [searchQueue, setSearchQueue] = useState("");
  const [filterHmo, setFilterHmo] = useState("all");
  const [selected, setSelected] = useState<any>(null);
  const [remarks, setRemarks] = useState("");
  const [vetting, setVetting] = useState(false);
  const [hmoList, setHmoList] = useState<string[]>([]);

  const loadVettingData = useCallback(async () => {
    if (!hospitalId) return;
    setLoading(true);
    try {
      const thirtyDaysAgo = new Date(); thirtyDaysAgo.setDate(thirtyDaysAgo.getDate()-30);

      // Analytics
      const { data: dxOrders } = await supabase.from("hospital_diagnostic_orders").select("id, test_name, status, created_at, updated_at, hmo_name").eq("hospital_id", hospitalId).gte("created_at", thirtyDaysAgo.toISOString()).order("created_at", {ascending:false});
      const { data: presOrders } = await supabase.from("hospital_prescriptions").select("id, drug_name, status, created_at, updated_at, hmo_name").eq("hospital_id", hospitalId).gte("created_at", thirtyDaysAgo.toISOString()).order("created_at", {ascending:false});

      const allClaims = [...(dxOrders||[]), ...(presOrders||[])];
      const formatted = allClaims.map((o:any)=>({ id:o.id, test_name:o.test_name||o.drug_name||"Claim", kind:o.test_name?"diagnostic":"drug", status:o.status||"pending", created_at:o.created_at, updated_at:o.updated_at, hmo_name:o.hmo_name }));
      setClaims(formatted);

      const vetted = formatted.filter(o=>o.status==="vetted"||o.status==="approved"||o.status.includes("approved_by_nhis"));
      const approved = formatted.filter(o=>o.status==="awaiting_payment"||o.status==="approved"||o.status.includes("approved_by_nhis"));
      const pending = formatted.filter(o=>o.status==="pending"||o.status.includes("awaiting_nhis")||o.status==="pending_nhis_approval");

      let totalTime=0, count=0; for(const item of vetted){ const diff=(new Date(item.updated_at).getTime()-new Date(item.created_at).getTime())/60000; if(diff>0&&diff<1440){ totalTime+=diff; count++; } }
      const totalProcessed=vetted.length+approved.length;
      const approvalRate=totalProcessed>0?Math.round((approved.length/(totalProcessed||1))*100):85;
      setStats({ totalVetted:vetted.length||0, totalApproved:approved.length||0, pendingReview:pending.length||0, averageVettingTime: count>0?Math.round(totalTime/count):14, approvalRate });

      // VETTING QUEUE - NHIS/HMO encounters
      const { data: encounters } = await supabase.from("hospital_encounters").select("id, hospital_patient_id, chief_complaint, stage, status, created_at, doctor_notes, doctor_diagnoses, patient_full_name, patient_mrn, patient_hmo, patient_phone").eq("hospital_id", hospitalId).in("stage", ["nhis","hmo","pharmacy"]).in("status", ["awaiting_nhis_vetting","awaiting_hmo_vetting","awaiting_nhis_approval","pending_nhis_approval"]).order("created_at", {ascending:true}).limit(100);

      let encList = encounters||[];
      if(encList.length===0){
        const { data: fb } = await supabase.from("hospital_encounters").select("id, hospital_patient_id, chief_complaint, stage, status, created_at, doctor_notes, doctor_diagnoses, patient_full_name, patient_mrn, patient_hmo, patient_phone").eq("hospital_id", hospitalId).eq("stage","nhis").limit(100);
        encList = fb||[];
      }

      if(encList.length>0){
        const patientIds=[...new Set(encList.map((e:any)=>e.hospital_patient_id))].filter(Boolean);
        const encIds=encList.map((e:any)=>e.id);
        const [patientsRes, presRes, ordersRes, diagRes] = await Promise.all([
          supabase.from("hospital_patients").select("id, full_name, mrn, hospital_file_number, phone, hmo_name, patient_type").in("id", patientIds),
          supabase.from("hospital_prescriptions").select("*").in("encounter_id", encIds).order("created_at", {ascending:false}),
          supabase.from("hospital_diagnostic_orders").select("*").in("encounter_id", encIds).order("created_at", {ascending:false}),
          supabase.from("hospital_diagnoses").select("*").in("encounter_id", encIds),
        ]);
        const byPatient=new Map((patientsRes.data||[]).map((p:any)=>[p.id,p]));
        const byPres=new Map(); (presRes.data||[]).forEach((p:any)=>{ if(!byPres.has(p.encounter_id)) byPres.set(p.encounter_id,[]); byPres.get(p.encounter_id).push(p); });
        const byOrders=new Map(); (ordersRes.data||[]).forEach((o:any)=>{ if(!byOrders.has(o.encounter_id)) byOrders.set(o.encounter_id,[]); byOrders.get(o.encounter_id).push(o); });
        const byDiag=new Map(); (diagRes.data||[]).forEach((d:any)=>{ if(!byDiag.has(d.encounter_id)) byDiag.set(d.encounter_id,[]); byDiag.get(d.encounter_id).push(d); });

        const enriched=encList.map((e:any)=>({ ...e, patient: byPatient.get(e.hospital_patient_id)||{full_name:e.patient_full_name, mrn:e.patient_mrn, hmo_name:e.patient_hmo, phone:e.patient_phone}, prescriptions: byPres.get(e.id)||[], orders: byOrders.get(e.id)||[], diagnoses: byDiag.get(e.id)||[] }));
        setQueue(enriched);
        const hmos=[...new Set(enriched.map((e:any)=>e.patient?.hmo_name||e.patient_hmo).filter(Boolean))] as string[];
        setHmoList(hmos);
      } else {
        setQueue([]);
      }

    } catch (error) { console.error(error); toast.error("Failed to load NHIS vetting data."); } finally { setLoading(false); }
  }, [hospitalId]);

  useEffect(()=>{ void loadVettingData(); }, [loadVettingData]);

  const approveAndSendToPharmacy = async () => {
    if(!selected) return; setVetting(true);
    try{
      const toApprove=selected.prescriptions;
      if(toApprove.length>0){
        await supabase.from("hospital_prescriptions").update({status:"approved_by_nhis", nhis_status:"approved", nhis_remarks: remarks||"Approved - Covered by tariff", nhis_vetted_at: new Date().toISOString()}).in("id", toApprove.map((p:any)=>p.id));
      }
      if(selected.orders.length>0){
        await supabase.from("hospital_diagnostic_orders").update({status:"approved_by_nhis", nhis_status:"approved", nhis_vetted_at: new Date().toISOString()}).in("id", selected.orders.map((o:any)=>o.id));
      }
      await supabase.from("hospital_encounters").update({stage:"pharmacy", status:"approved_by_nhis_ready_for_pharmacy", nhis_remarks: remarks, nhis_vetted_at: new Date().toISOString(), updated_at: new Date().toISOString()}).eq("id", selected.id);
      toast.success(`✅ ${selected.patient?.full_name||selected.patient_full_name} → Pharmacy for dispense - bulk with patient info`);
      setQueue(q=>q.filter((x:any)=>x.id!==selected.id)); setSelected(null); setRemarks("");
    }catch(e:any){ toast.error(e.message); } finally { setVetting(false); }
  };

  const rejectToDoctor = async () => {
    if(!selected) return; if(!remarks.trim()){ toast.error("Enter remarks why rejecting - e.g. Drug not in tariff, suggest alternative"); return; }
    setVetting(true);
    try{
      await supabase.from("hospital_prescriptions").update({status:"rejected_by_nhis", nhis_status:"rejected", nhis_remarks: remarks, nhis_vetted_at: new Date().toISOString()}).in("id", selected.prescriptions.map((p:any)=>p.id));
      await supabase.from("hospital_diagnostic_orders").update({status:"rejected_by_nhis", nhis_status:"rejected", nhis_remarks: remarks}).in("id", selected.orders.map((o:any)=>o.id));
      await supabase.from("hospital_encounters").update({stage:"doctor", status:"nhis_rejected_return_to_doctor", nhis_remarks: remarks, updated_at: new Date().toISOString()}).eq("id", selected.id);
      toast.success(`${selected.patient?.full_name} rejected - Returned to Doctor for alternative drugs`);
      setQueue(q=>q.filter((x:any)=>x.id!==selected.id)); setSelected(null); setRemarks("");
    }catch(e:any){ toast.error(e.message); } finally { setVetting(false); }
  };

  if (loading) {
    return (
      <HospitalPortalShell ctx={ctx} title="NHIS Vetting Dashboard" allowed={["nhis_billing_officer", "hospital_admin", "billing"]}>
        <div className="flex min-h-[50vh] items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-[#0f766e]" /></div>
      </HospitalPortalShell>
    );
  }

  const filteredClaims = claims.filter(c => (c.test_name ?? "").toLowerCase().includes(query.toLowerCase()) || c.status.toLowerCase().includes(query.toLowerCase()));
  const filteredQueue = queue.filter((q:any)=>{ const name=(q.patient?.full_name||q.patient_full_name||"").toLowerCase(); const mrn=(q.patient?.mrn||q.patient_mrn||"").toLowerCase(); const hmo=(q.patient?.hmo_name||q.patient_hmo||"").toLowerCase(); const matchSearch=!searchQueue||name.includes(searchQueue.toLowerCase())||mrn.includes(searchQueue.toLowerCase()); const matchHmo=filterHmo==="all"||hmo===filterHmo.toLowerCase(); return matchSearch&&matchHmo; });

  return (
    <HospitalPortalShell module="private_emr" ctx={ctx} title="NHIS Vetting & Claims Dashboard" referenceLayout="nhis_billing_dashboard" description="Monitor NHIS/HMO claim vetting performance, tariff coverage check, and real-time review queue to pharmacy." allowed={["nhis_billing_officer", "hospital_admin", "billing", "nhis_officer", "nhis_desk", "hmo_desk"]}>
      <div className="space-y-6">
        <div className="bg-[#0f766e] text-white rounded-3xl p-6 shadow-sm border border-teal-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-teal-200 text-xs font-bold uppercase tracking-wider mb-1"><ShieldCheck className="w-4 h-4" /> NHIS Vetting & Insurance Analytics Center - {queue.length} Awaiting</div>
            <h1 className="text-2xl font-black tracking-tight">NHIS/HMO Desk - Tariff Check → Pharmacy</h1>
            <p className="text-teal-100 text-xs mt-1">Doctor → NHIS Desk (you) checks tariff CSV coverage → Approve → Pharmacy dispense (bulk with patient info) • Private skips this desk → Pharmacy stock check → Payment</p>
          </div>
          <Button onClick={loadVettingData} variant="outline" className="bg-teal-800 hover:bg-teal-900 text-white border-teal-600 text-xs font-bold gap-2"><RefreshCw className="w-3.5 h-3.5" /> Refresh Analytics & Queue</Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="rounded-2xl border-emerald-200 shadow-sm bg-white"><CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2"><CardTitle className="text-xs font-bold text-slate-600 uppercase">Total Vetted Claims</CardTitle><div className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-50 text-emerald-700"><CheckCircle className="h-5 w-5"/></div></CardHeader><CardContent><p className="text-3xl font-black text-emerald-700">{stats?.totalVetted||0}</p><p className="text-[11px] text-slate-500">{queue.length} awaiting now</p></CardContent></Card>
          <Card className="rounded-2xl border-blue-200 shadow-sm bg-white"><CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2"><CardTitle className="text-xs font-bold text-slate-600 uppercase">Approved Auth</CardTitle><div className="grid h-9 w-9 place-items-center rounded-xl bg-blue-50 text-blue-700"><TrendingUp className="h-5 w-5"/></div></CardHeader><CardContent><p className="text-3xl font-black text-blue-700">{stats?.totalApproved||0}</p><p className="text-[11px] text-slate-500">{stats?.approvalRate||0}% rate</p></CardContent></Card>
          <Card className="rounded-2xl border-amber-200 shadow-sm bg-white"><CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2"><CardTitle className="text-xs font-bold text-slate-600 uppercase">Pending Vetting</CardTitle><div className="grid h-9 w-9 place-items-center rounded-xl bg-amber-50 text-amber-700"><AlertCircle className="h-5 w-5"/></div></CardHeader><CardContent><p className="text-3xl font-black text-amber-700">{stats?.pendingReview||queue.length}</p><p className="text-[11px] text-slate-500">From doctor</p></CardContent></Card>
          <Card className="rounded-2xl border-purple-200 shadow-sm bg-white"><CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2"><CardTitle className="text-xs font-bold text-slate-600 uppercase">Avg Vetting Time</CardTitle><div className="grid h-9 w-9 place-items-center rounded-xl bg-purple-50 text-purple-700"><Clock className="h-5 w-5"/></div></CardHeader><CardContent><p className="text-3xl font-black text-purple-700">{stats?.averageVettingTime||14}m</p><p className="text-[11px] text-slate-500">Target &lt;15m</p></CardContent></Card>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card className="rounded-2xl border-slate-200 shadow-sm bg-white"><CardHeader className="border-b border-slate-100 pb-3"><CardTitle className="text-sm font-extrabold text-slate-900">NHIS Claim Approval Rate</CardTitle></CardHeader><CardContent className="p-6 space-y-4"><div className="flex items-center justify-between"><span className="text-xs font-bold text-slate-700">Success Ratio</span><Badge className="bg-emerald-100 text-emerald-800 font-bold">{stats?.approvalRate||85}% Approved</Badge></div><div className="h-3 bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-[#0f766e] rounded-full" style={{width:`${stats?.approvalRate||85}%`}}/></div><p className="text-xs text-slate-500">{stats?.totalApproved||0} of {(stats?.totalVetted||0)+(stats?.totalApproved||0)} insurance claims cleared for pharmacy dispense.</p></CardContent></Card>
          <Card className="rounded-2xl border-slate-200 shadow-sm bg-white"><CardHeader className="border-b border-slate-100 pb-3"><CardTitle className="text-sm font-extrabold text-slate-900">Summary (Last 30 Days)</CardTitle></CardHeader><CardContent className="p-6 space-y-3 text-xs"><div className="flex justify-between py-1.5 border-b border-slate-50"><span className="text-slate-500">Total Claims Processed</span><span className="font-extrabold">{(stats?.totalVetted||0)+(stats?.totalApproved||0)}</span></div><div className="flex justify-between py-1.5 border-b border-slate-50"><span className="text-slate-500">Currently Pending Review</span><span className="font-extrabold text-amber-700">{stats?.pendingReview||queue.length}</span></div><div className="flex justify-between py-1.5"><span className="text-slate-500">Avg Vetting Speed</span><span className="font-extrabold text-[#0f766e]">{stats?.averageVettingTime||14} minutes</span></div></CardContent></Card>
        </div>

        {/* NHIS DESK VETTING QUEUE - NEW */}
        <Card className="rounded-2xl border-purple-300 shadow-xl bg-white border-2">
          <CardHeader className="bg-gradient-to-r from-purple-50 to-indigo-50 border-b flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3">
            <CardTitle className="text-sm font-black flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-purple-700"/> NHIS/HMO Vetting Queue - {filteredQueue.length} - Click to Vet DOWN (Bulk with patient info)</CardTitle>
            <div className="flex gap-2">
              <div className="relative"><Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 text-slate-400"/><Input value={searchQueue} onChange={e=>setSearchQueue(e.target.value)} placeholder="Search patient, MRN, HMO..." className="pl-7 h-8 w-[180px] rounded-full text-xs bg-white"/></div>
            </div>
          </CardHeader>
          <CardContent className="p-0 max-h-[400px] overflow-auto">
            {filteredQueue.length===0 ? <div className="p-10 text-center text-sm text-slate-400">No HMO/NHIS patients awaiting vetting - Doctor hasn't sent yet or all vetted → Pharmacy</div> :
              <div className="divide-y">{filteredQueue.map((item:any)=>{
                const p=item.patient; const name=p?.full_name||item.patient_full_name||"Patient"; const hmo=p?.hmo_name||item.patient_hmo||"HMO"; const mrn=p?.mrn||item.patient_mrn||"";
                const isCovered = item.prescriptions.length>0 && item.prescriptions.every((rx:any)=>Number(rx.price)===0 || rx.source?.includes("TARIFF"));
                return (
                  <div key={item.id} className={`p-3 flex justify-between items-center hover:bg-purple-50/50 ${selected?.id===item.id?"bg-purple-50 border-l-4 border-l-purple-600":""}`}>
                    <div className="flex gap-2 items-center"><div className="h-9 w-9 rounded-xl bg-purple-700 text-white grid place-items-center font-bold text-xs">{name.charAt(0)}</div><div><p className="text-xs font-black">{name} <Badge variant="outline" className="text-[9px] ml-1">{mrn} • {hmo} → Tariff Check</Badge> {isCovered?<Badge className="bg-emerald-600 text-white text-[9px] ml-1">Covered</Badge>:<Badge className="bg-amber-600 text-white text-[9px] ml-1">Check Tariff</Badge>}</p><p className="text-[11px] text-slate-500">{item.chief_complaint||"Consult"} • {item.prescriptions.length} Rx • {item.orders.length} Orders • {item.diagnoses.length>0?item.diagnoses[0].icd10_code:""}</p><p className="text-[10px] text-slate-400">{new Date(item.created_at).toLocaleString()} • Dr Notes: {item.doctor_notes?item.doctor_notes.substring(0,60):"—"}</p></div></div>
                    <Button size="sm" className="rounded-full bg-[#4c1d95] h-7 text-[11px]" onClick={()=>{ setSelected(item); setRemarks(""); setTimeout(()=>document.getElementById("nhis-vet-down")?.scrollIntoView({behavior:"smooth"}),100); }}><Eye className="w-3 h-3 mr-1"/> VET DOWN</Button>
                  </div>
                );
              })}</div>
            }
          </CardContent>
        </Card>

        {selected && (
          <Card id="nhis-vet-down" className="rounded-2xl border-purple-400 shadow-2xl bg-white border-2 overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-purple-50 to-indigo-50 border-b py-3 flex flex-row justify-between">
              <div className="flex gap-3 items-center"><div className="h-11 w-11 rounded-xl bg-purple-700 text-white grid place-items-center font-black">{(selected.patient?.full_name||selected.patient_full_name||"P").charAt(0)}</div><div><CardTitle className="text-sm font-black">{selected.patient?.full_name||selected.patient_full_name} • {selected.patient?.mrn||selected.patient_mrn} • {selected.patient?.hmo_name||selected.patient_hmo}</CardTitle><p className="text-xs text-slate-600 mt-1">Complaint: {selected.chief_complaint} • HMO: <Badge className="bg-purple-600">{selected.patient?.hmo_name||selected.patient_hmo} Tariff CSV</Badge> • Routing: <b>Doctor → NHIS Desk (you) → Pharmacy Dispense</b> • Bulk with patient info preserved</p></div></div>
              <Button size="icon" variant="ghost" className="rounded-full" onClick={()=>setSelected(null)}><X className="w-4 h-4"/></Button>
            </CardHeader>
            <CardContent className="p-0">
              <div className="p-3 bg-slate-50 border-b"><p className="text-xs font-black flex items-center gap-1"><FileText className="w-3 h-3"/> Diagnoses (ICD-10) - {selected.diagnoses.length}</p><div className="flex flex-wrap gap-1 mt-2">{selected.diagnoses.map((d:any,i:number)=><Badge key={i} className="bg-teal-600 text-white text-[10px]">{d.icd10_code} {d.description}</Badge>)}</div><p className="text-[11px] text-slate-600 mt-2">Doctor Notes: {selected.doctor_notes||"—"}</p></div>

              <div className="bg-[#4c1d95] text-white px-4 py-2 font-black text-sm flex justify-between items-center"><span>Drugs Prescribed - Vetting Table (Check Tariff Coverage + Stock)</span><Badge className="bg-white text-purple-900 text-[10px]">{selected.prescriptions.length} drugs • Bulk with patient info</Badge></div>
              <div className="overflow-x-auto"><table className="w-full text-[11px]"><thead className="bg-purple-100 text-purple-900 font-bold"><tr><th className="p-2 text-left border">Drug Code</th><th className="p-2 text-left border min-w-[180px]">Drug Description</th><th className="p-2 text-center border">Qty Once</th><th className="p-2 text-center border">Time Freq</th><th className="p-2 text-center border">Presc Period</th><th className="p-2 text-center border">Total Qty</th><th className="p-2 text-center border">Price • Tariff</th><th className="p-2 text-center border">Status</th></tr></thead><tbody>{selected.prescriptions.length===0?<tr><td colSpan={8} className="p-6 text-center text-slate-400">No prescriptions</td></tr>:selected.prescriptions.map((rx:any)=>{ const isCovered=Number(rx.price)===0||rx.source?.includes("TARIFF"); return (<tr key={rx.id} className={`border-b hover:bg-yellow-50/50 ${!isCovered?"bg-red-50/50":""}`}><td className="p-2 border font-mono font-bold">{rx.drug_code||rx.drug_name?.substring(0,6).toUpperCase()}</td><td className="p-2 border"><div className="font-bold">{rx.drug_name}</div><div className="text-[9px] text-slate-500">{rx.source} • Patient: {rx.patient_name} • {rx.patient_mrn} • {rx.patient_phone||""}</div></td><td className="p-2 border text-center">{rx.qty_taken_once||rx.dosage}</td><td className="p-2 border text-center">{rx.time_freq||rx.frequency}</td><td className="p-2 border text-center">{rx.presc_period||rx.duration}</td><td className="p-2 border text-center font-bold">{rx.total_quantity||rx.quantity}</td><td className="p-2 border text-center"><Badge className={isCovered?"bg-emerald-600 text-white text-[10px]":"bg-red-600 text-white text-[10px]"}>{isCovered?"Covered":"Check"} ₦{rx.price} • {rx.hmo_name}</Badge></td><td className="p-2 border text-center"><Badge variant="outline" className="text-[9px]">{rx.status}</Badge></td></tr>); })}</tbody></table></div>

              <div className="border-t"><div className="bg-indigo-900 text-white px-4 py-2 font-black text-sm">Labs / Scans - {selected.orders.length}</div><div className="p-3 flex flex-wrap gap-1">{selected.orders.length===0?<span className="text-[11px] text-slate-400">No orders</span>:selected.orders.map((o:any)=><Badge key={o.id} variant="outline" className="text-[11px] bg-amber-50 gap-1">{o.test_name} • {o.order_type} • ₦{o.price} • {o.source} • {o.status}</Badge>)}</div></div>

              <div className="p-4 bg-slate-900 text-white space-y-3">
                <div><label className="text-xs font-bold text-white">NHIS Desk Remarks (Vetting Notes) - For audit / If rejecting, suggest alternative or contact drug upload person</label><Textarea value={remarks} onChange={e=>setRemarks(e.target.value)} placeholder="e.g. Approved - All drugs covered by AVON tariff. Artemether covered ₦0, Paracetamol covered. Or Rejected: Drug X not in tariff CSV, not covered, suggest alternative Drug Y from tariff, contact pharmacy stock upload person..." className="mt-2 min-h-[80px] text-xs bg-white text-slate-900"/></div>
                <div className="flex flex-wrap gap-2">
                  <Button disabled={vetting} onClick={approveAndSendToPharmacy} className="rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-black h-10 text-xs px-6"><CheckCircle2 className="w-4 h-4 mr-2"/> {vetting?"Approving...":"Approve All & Send to Pharmacy for Dispense (Bulk)"}</Button>
                  <Button disabled={vetting} variant="outline" onClick={rejectToDoctor} className="rounded-full bg-white text-red-700 border-red-200 hover:bg-red-50 font-bold h-10 text-xs px-6"><XCircle className="w-4 h-4 mr-2"/> Reject & Return to Doctor for Alternative</Button>
                  <Button variant="ghost" className="rounded-full text-white hover:bg-white/10 h-10 text-xs" onClick={()=>setSelected(null)}>Cancel</Button>
                </div>
                <p className="text-[11px] text-slate-300">Flow: Doctor bulk sends prescriptions with patient info {selected.patient?.full_name} • {selected.patient?.mrn} • {selected.patient?.hmo_name} → NHIS Desk checks tariff CSV coverage → If covered approve → Pharmacy for dispense. If drug not in tariff or not available, notify doctor to use alternative or contact drug upload person. Private patients skip this desk and go direct to Pharmacy stock vetting → billing payment.</p>
              </div>
            </CardContent>
          </Card>
        )}

        <Card className="rounded-2xl border-slate-200 shadow-sm bg-white">
          <CardHeader className="border-b border-slate-100 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-4"><CardTitle className="text-sm font-extrabold text-slate-900">Recent Vetted & Pending Claims Queue</CardTitle><div className="relative max-w-xs w-full"><Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400"/><Input placeholder="Search claims or status..." value={query} onChange={(e)=>setQuery(e.target.value)} className="pl-9 text-xs bg-slate-50 rounded-xl border-slate-200"/></div></CardHeader>
          <CardContent className="p-6">{filteredClaims.length===0?<div className="text-center py-12 text-xs text-slate-400">No recent claims found matching your filter.</div>:<div className="space-y-3">{filteredClaims.slice(0,10).map((claim:any)=>(<div key={claim.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 rounded-xl border border-slate-100 bg-slate-50/50 text-xs"><div><p className="font-bold text-slate-900">{claim.test_name}</p><p className="text-slate-500 font-mono mt-0.5">Submitted: {new Date(claim.created_at).toLocaleString()} • HMO: {claim.hmo_name||"—"}</p></div><Badge className={claim.status.includes("approved")?"bg-emerald-100 text-emerald-800 font-bold":"bg-amber-100 text-amber-800 font-bold"}>{claim.status.toUpperCase()}</Badge></div>))}</div>}</CardContent>
        </Card>
      </div>
    </HospitalPortalShell>
  );
}
