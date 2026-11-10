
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
        <div className="text-center border-b-4 border-[#3D1E6B] pb-3"><h1 className="text-2xl font-black text-[#3D1E6B]">{hospitalName || "DCORAMED HOSPITAL"}</h1><p className="text-xs text-slate-500">Medical Report • Confidential</p></div>
        <div className="grid grid-cols-2 gap-2 text-sm mt-4"><p><b>Patient:</b> {patient?.full_name}</p><p><b>Hospital No:</b> {patient?.hospital_number || patient?.id?.slice(0,8)}</p><p><b>Age / Sex:</b> {patient?.age} / {patient?.sex||patient?.gender}</p><p><b>Date:</b> {new Date().toLocaleDateString()}</p></div>
        <div className="mt-5 space-y-4 text-sm"><div><b>DIAGNOSIS</b><p className="whitespace-pre-wrap">{f.diagnosis}</p></div><div><b>CLINICAL FINDINGS</b><p className="whitespace-pre-wrap">{f.findings}</p></div><div><b>TREATMENT GIVEN</b><p className="whitespace-pre-wrap">{f.treatment}</p></div><div><b>DOCTOR ADVICE</b><p className="whitespace-pre-wrap">{f.advice}</p></div><div><b>FOLLOW-UP:</b> {f.followUp}</div></div>
        <div className="mt-16 flex justify-between text-sm"><div><p className="border-t pt-1">Doctor: {doctorName}</p><p className="text-xs text-slate-500">Signature & Stamp</p></div><div className="text-right"><p className="border-t pt-1">Patient Signature</p></div></div>
        <div className="flex gap-2 mt-8 print:hidden"><Button onClick={()=>window.print()} className="bg-[#3D1E6B]"><Printer className="h-4 w-4 mr-1"/> Print Report</Button><Button variant="outline" onClick={onClose}>Close</Button></div>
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
      <Button className="w-full bg-[#3D1E6B]" onClick={()=>setDone(true)}>Preview & Print Report</Button>
    </div></div>
  );
}
