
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
