import pathlib

# --- 1. PREMIUM PATIENT PROFILE ---
pathlib.Path("src/components/hospital/patient-profile-premium.tsx").write_text(r'''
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
''')

# --- 2. MEDICAL REPORT COMPOSER (printable) ---
pathlib.Path("src/components/hospital/medical-report-composer.tsx").write_text(r'''
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Printer, X } from "lucide-react";
export function MedicalReportComposer({ patient, hospitalName, doctorName, onClose }: any) {
  const [f, setF] = useState({ diagnosis: "", findings: "", treatment: "", advice: "", followUp: "" });
  const [done, setDone] = useState(false);
  if (done) return (
    <div className="fixed inset-0 bg-white z-50 overflow-auto p-6 print:p-0">
      <div className="max-w-[210mm] mx-auto bg-white p-8 border print:border-0">
        <div className="text-center border-b-4 border-[#0f3d2e] pb-3"><h1 className="text-2xl font-black text-[#0f3d2e]">{hospitalName || "DCORAMED HOSPITAL"}</h1><p className="text-xs text-slate-500">Medical Report • Confidential</p></div>
        <div className="grid grid-cols-2 gap-2 text-sm mt-4"><p><b>Patient:</b> {patient?.full_name}</p><p><b>Hospital No:</b> {patient?.hospital_number || patient?.id?.slice(0,8)}</p><p><b>Age / Sex:</b> {patient?.age} / {patient?.sex||patient?.gender}</p><p><b>Date:</b> {new Date().toLocaleDateString()}</p></div>
        <div className="mt-5 space-y-4 text-sm"><div><b>DIAGNOSIS</b><p className="whitespace-pre-wrap">{f.diagnosis}</p></div><div><b>CLINICAL FINDINGS</b><p className="whitespace-pre-wrap">{f.findings}</p></div><div><b>TREATMENT GIVEN</b><p className="whitespace-pre-wrap">{f.treatment}</p></div><div><b>DOCTOR ADVICE</b><p className="whitespace-pre-wrap">{f.advice}</p></div><div><b>FOLLOW-UP:</b> {f.followUp}</div></div>
        <div className="mt-16 flex justify-between text-sm"><div><p className="border-t pt-1">Doctor: {doctorName}</p><p className="text-xs text-slate-500">Signature & Stamp</p></div><div className="text-right"><p className="border-t pt-1">Patient Signature</p></div></div>
        <div className="flex gap-2 mt-8 print:hidden"><Button onClick={()=>window.print()} className="bg-[#0f3d2e]"><Printer className="h-4 w-4 mr-1"/> Print Report</Button><Button variant="outline" onClick={onClose}>Close</Button></div>
      </div>
    </div>
  );
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"><div className="bg-white rounded-2xl w-full max-w-2xl p-5 space-y-3 max-h-[90vh] overflow-auto">
      <div className="flex justify-between"><h3 className="font-black text-lg">Compose Medical Report — {patient?.full_name}</h3><button onClick={onClose}><X/></button></div>
      <Input placeholder="Diagnosis e.g. Malaria, Hypertension" value={f.diagnosis} onChange={e=>setF({...f,diagnosis:e.target.value})}/>
      <Textarea placeholder="Clinical findings / examination" value={f.findings} onChange={e=>setF({...f,findings:e.target.value})}/>
      <Textarea placeholder="Treatment given / prescribed" value={f.treatment} onChange={e=>setF({...f,treatment:e.target.value})}/>
      <Textarea placeholder="Advice to patient" value={f.advice} onChange={e=>setF({...f,advice:e.target.value})}/>
      <Input placeholder="Follow-up date e.g. 16 Nov 2026" value={f.followUp} onChange={e=>setF({...f,followUp:e.target.value})}/>
      <Button className="w-full bg-[#0f3d2e]" onClick={()=>setDone(true)}>Preview & Print Report</Button>
    </div></div>
  );
}
''')

# --- 3. FITNESS CERTIFICATE (printable) ---
pathlib.Path("src/components/hospital/fitness-certificate.tsx").write_text(r'''
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Printer, X } from "lucide-react";
export function FitnessCertificate({ patient, hospitalName, doctorName, onClose }: any) {
  const [f, setF] = useState({ purpose: "Work", verdict: "FIT", restriction: "", validFrom: new Date().toISOString().slice(0,10), validTo: "", remarks: "" });
  const [done, setDone] = useState(false);
  if (done) return (
    <div className="fixed inset-0 bg-white z-50 overflow-auto p-6"><div className="max-w-[210mm] mx-auto border-4 border-double border-[#0f3d2e] p-8 text-center">
      <h1 className="text-3xl font-black text-[#0f3d2e]">{hospitalName || "DCORAMED HOSPITAL"}</h1><p className="tracking-widest text-xs">MEDICAL FITNESS CERTIFICATE</p>
      <p className="mt-6 text-left text-sm leading-7">This is to certify that <b>{patient?.full_name}</b> (Hospital No: <b>{patient?.hospital_number || patient?.id?.slice(0,8)}</b>, Age: {patient?.age}, Sex: {patient?.sex||patient?.gender}) was examined on <b>{new Date().toLocaleDateString()}</b> for <b>{f.purpose}</b> purpose and found to be:</p>
      <p className="text-4xl font-black my-6 text-emerald-700">{f.verdict === "FIT" ? "✅ MEDICALLY FIT" : f.verdict === "UNFIT" ? "❌ MEDICALLY UNFIT" : "⚠️ FIT WITH RESTRICTION"}</p>
      {f.restriction && <p className="text-sm"><b>Restriction:</b> {f.restriction}</p>}
      <p className="text-sm mt-3"><b>Valid:</b> {f.validFrom} to {f.validTo || "—"} &nbsp;•&nbsp; <b>Remarks:</b> {f.remarks || "None"}</p>
      <div className="mt-16 flex justify-between text-sm text-left"><div><p className="border-t pt-1">Doctor: {doctorName}</p><p className="text-xs text-slate-500">Signature, Stamp & MDCN No</p></div><div><p className="border-t pt-1">Hospital Seal</p></div></div>
      <div className="flex gap-2 justify-center mt-8 print:hidden"><Button onClick={()=>window.print()} className="bg-[#0f3d2e]"><Printer className="h-4 w-4 mr-1"/> Print Certificate</Button><Button variant="outline" onClick={onClose}>Close</Button></div>
    </div></div>
  );
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"><div className="bg-white rounded-2xl w-full max-w-lg p-5 space-y-3">
      <div className="flex justify-between"><h3 className="font-black text-lg">Fitness Certificate — {patient?.full_name}</h3><button onClick={onClose}><X/></button></div>
      <label className="text-xs font-bold">Purpose</label><select className="w-full h-10 border rounded px-2" value={f.purpose} onChange={e=>setF({...f,purpose:e.target.value})}><option>Work</option><option>School</option><option>Visa / Travel</option><option>Sports</option><option>Driving</option><option>Admission</option></select>
      <label className="text-xs font-bold">Verdict</label><select className="w-full h-10 border rounded px-2" value={f.verdict} onChange={e=>setF({...f,verdict:e.target.value})}><option>FIT</option><option>UNFIT</option><option>FIT WITH RESTRICTION</option></select>
      <Input placeholder="Restriction if any e.g. No heavy lifting" value={f.restriction} onChange={e=>setF({...f,restriction:e.target.value})}/>
      <div className="flex gap-2"><Input type="date" value={f.validFrom} onChange={e=>setF({...f,validFrom:e.target.value})}/><Input type="date" value={f.validTo} onChange={e=>setF({...f,validTo:e.target.value})}/></div>
      <Textarea placeholder="Remarks" value={f.remarks} onChange={e=>setF({...f,remarks:e.target.value})}/>
      <Button className="w-full bg-emerald-600" onClick={()=>setDone(true)}>Preview & Print Certificate</Button>
    </div></div>
  );
}
''')
print("premium profile files created")
