
import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Printer, FileText, Activity, FlaskConical, Pill, HeartPulse, ShieldCheck, Receipt } from "lucide-react";
import { MedicalReportComposer } from "./medical-report-composer";
import { FitnessCertificate } from "./fitness-certificate";

export function PatientProfilePremium({ patient, hospitalName, doctorName, onClose }: any) {
  const [tab, setTab] = useState("overview");
  const [showReport, setShowReport] = useState(false);
  const [showFitness, setShowFitness] = useState(false);
  const tabs = [
    { id: "overview", label: "Overview", icon: Activity },
    { id: "vitals", label: "Vitals & History", icon: HeartPulse },
    { id: "labs", label: "Labs & Scans", icon: FlaskConical },
    { id: "rx", label: "Prescriptions", icon: Pill },
    { id: "reports", label: "Reports", icon: FileText },
    { id: "fitness", label: "Fitness", icon: ShieldCheck },
    { id: "billing", label: "Billing", icon: Receipt },
  ];
  const allergies = patient?.allergies || "No known allergies";
  const isAllergic = allergies && !/no known/i.test(allergies);
  return (
    <div className="space-y-4 print:p-0">
      {/* HEADER - Hospital Letterhead style */}
      <div className="rounded-2xl overflow-hidden border shadow-sm bg-white">
        <div className="bg-[#0f3d2e] text-white px-5 py-4 flex flex-wrap justify-between gap-3">
          <div className="flex gap-4 items-center">
            <div className="h-16 w-16 rounded-full bg-white text-[#0f3d2e] font-black text-2xl flex items-center justify-center border-4 border-emerald-400">
              {(patient?.full_name || "P").slice(0,1).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2"><h2 className="text-xl font-black">{patient?.full_name}</h2><Badge className="bg-emerald-400 text-[#0f3d2e]">ACTIVE</Badge></div>
              <p className="text-emerald-200 text-sm">Hospital No: <b className="text-white">{patient?.hospital_number || patient?.hospital_no || patient?.id?.slice(0,8)}</b> &nbsp;•&nbsp; {patient?.phone} &nbsp;•&nbsp; {patient?.sex || patient?.gender} • {patient?.age} yrs</p>
              <p className="text-xs text-emerald-200">Blood: <b className="text-white">{patient?.blood_group || patient?.blood_type || "—"}</b> &nbsp;•&nbsp; Genotype: <b className="text-white">{patient?.genotype || "—"}</b> &nbsp;•&nbsp; Registered: {patient?.created_at ? new Date(patient.created_at).toLocaleDateString() : "—"}</p>
            </div>
          </div>
          <div className="flex gap-2 items-start">
            <Button size="sm" className="bg-white text-[#0f3d2e] font-bold" onClick={()=>window.print()}><Printer className="h-4 w-4 mr-1"/> Print File</Button>
            <Button size="sm" variant="outline" className="text-white border-white/40 bg-transparent" onClick={onClose}>Close</Button>
          </div>
        </div>
        {isAllergic && <div className="bg-red-50 border-t border-red-100 px-5 py-2 text-sm font-bold text-red-700">⚠️ ALLERGY ALERT: {allergies}</div>}
        {!isAllergic && <div className="bg-emerald-50 px-5 py-2 text-sm text-emerald-800">✅ {allergies} &nbsp;•&nbsp; Chronic: {patient?.chronic_conditions || "None recorded"}</div>}
        {/* TABS */}
        <div className="flex overflow-x-auto gap-1 px-3 py-2 bg-slate-50 border-t print:hidden">
          {tabs.map(t=>{ const Icon=t.icon; const active=tab===t.id; return <button key={t.id} onClick={()=>setTab(t.id)} className={`flex items-center gap-1.5 whitespace-nowrap px-3 py-2 rounded-full text-[13px] font-bold ${active?"bg-[#0f3d2e] text-white shadow":"bg-white text-slate-700 border"}`}><Icon className="h-4 w-4"/>{t.label}</button>})}
        </div>
      </div>

      {tab==="overview" && (
        <div className="grid md:grid-cols-3 gap-4">
          <Card><CardContent className="p-4"><p className="text-xs font-bold text-slate-500">LAST VISIT</p><p className="font-black text-lg">{patient?.last_visit ? new Date(patient.last_visit).toLocaleDateString() : "No visit yet"}</p><p className="text-sm text-slate-600">{patient?.last_diagnosis || "—"}</p></CardContent></Card>
          <Card><CardContent className="p-4"><p className="text-xs font-bold text-slate-500">VITALS (LATEST)</p><p className="font-black text-lg">{patient?.vitals?.bp || "BP —"} &nbsp;•&nbsp; {patient?.vitals?.temp || "Temp —"}</p><p className="text-sm text-slate-600">Pulse {patient?.vitals?.pulse || "—"} • SpO2 {patient?.vitals?.spo2 || "—"}%</p></CardContent></Card>
          <Card className="border-emerald-200 bg-emerald-50"><CardContent className="p-4"><p className="text-xs font-bold text-emerald-700">QUICK ACTIONS</p><div className="flex flex-wrap gap-2 mt-2"><Button size="sm" className="bg-[#0f3d2e]" onClick={()=>setShowReport(true)}>+ Medical Report</Button><Button size="sm" className="bg-emerald-600" onClick={()=>setShowFitness(true)}>+ Fitness Cert.</Button></div></CardContent></Card>
          <Card className="md:col-span-3"><CardContent className="p-4"><p className="font-bold mb-2">Clinical Notes / History</p><p className="text-sm whitespace-pre-wrap text-slate-700">{patient?.medical_history || patient?.notes || "No history recorded yet. Doctor to update on next consultation."}</p></CardContent></Card>
        </div>
      )}
      {tab==="vitals" && <Card><CardContent className="p-4 text-sm"><p className="font-bold mb-2">Vitals & History</p><pre className="whitespace-pre-wrap font-sans">{JSON.stringify(patient?.vitals || {}, null, 2) || "No vitals"}{"\n\n"}{patient?.medical_history || ""}</pre></CardContent></Card>}
      {tab==="labs" && <Card><CardContent className="p-4 text-sm">{(patient?.labs?.length||0)===0 ? "No labs yet." : patient.labs.map((l:any,i:number)=><div key={i} className="flex justify-between border-b py-2"><span>{l.name||l.test}</span><b>{l.status||l.result||""}</b></div>)}</CardContent></Card>}
      {tab==="rx" && <Card><CardContent className="p-4 text-sm">{(patient?.prescriptions?.length||0)===0 ? "No prescriptions yet." : patient.prescriptions.map((r:any,i:number)=><div key={i} className="border-b py-2">{r.medication||r.name} — {r.dosage||""}</div>)}</CardContent></Card>}
      {tab==="reports" && <div className="space-y-3"><Button onClick={()=>setShowReport(true)} className="bg-[#0f3d2e]">+ Compose Medical Report</Button><p className="text-sm text-slate-500">Reports you compose here are saved to the patient file and can be printed on Dcoramed letterhead.</p></div>}
      {tab==="fitness" && <div className="space-y-3"><Button onClick={()=>setShowFitness(true)} className="bg-emerald-600">+ New Fitness Certificate</Button><p className="text-sm text-slate-500">For Work, School, Visa, Sports, Driving. Doctor signs, patient prints.</p></div>}
      {tab==="billing" && <Card><CardContent className="p-4 text-sm">Billing / Wallet: <b>₦{patient?.wallet_balance || 0}</b> — Outstanding: <b>₦{patient?.outstanding || 0}</b></CardContent></Card>}

      {showReport && <MedicalReportComposer patient={patient} hospitalName={hospitalName} doctorName={doctorName} onClose={()=>setShowReport(false)} />}
      {showFitness && <FitnessCertificate patient={patient} hospitalName={hospitalName} doctorName={doctorName} onClose={()=>setShowFitness(false)} />}
    </div>
  );
}
