
import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Printer, FileText, Activity, FlaskConical, Pill, HeartPulse, ShieldCheck, Receipt, CalendarDays } from "lucide-react";
import { MedicalReportComposer } from "./medical-report-composer";
import { FitnessCertificate } from "./fitness-certificate";

function isUUID(v:any){ return typeof v === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v.trim()); }
function cleanId(v:any, fallback="—"){ if(!v) return fallback; const s=String(v).trim(); if(isUUID(s)) return fallback; return s; }
function fmtDate(d:any){ try{ return d ? new Date(d).toLocaleDateString("en-GB",{day:"2-digit",month:"short",year:"numeric"}) : "—"; }catch{ return String(d||"—"); } }
function fmtDT(d:any){ try{ return d ? new Date(d).toLocaleString("en-GB",{day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit"}) : "—"; }catch{ return String(d||"—"); } }

export function PatientProfilePremium({ patient, hospitalName, doctorName, onClose }: any) {
  // UNWRAP nested - doctor page passes {patient:{...}, vitals, labs, prescriptions}, patients page passes flat {...}
  const _raw = patient || {};
  const _pat = _raw.patient || _raw;
  const patientFlat: any = { ..._pat, ..._raw, full_name: _pat?.full_name || _pat?.name || _raw?.full_name, hospital_number: _pat?.mrn || _pat?.hospital_mrn || _pat?.hospital_file_number || _pat?.hospital_number || _pat?.folder || _raw?.mrn || _raw?.hospital_number, phone: _pat?.phone || _raw?.phone, age: _pat?.age ?? _raw?.age, sex: _pat?.sex || _pat?.gender || _raw?.sex, blood_group: _pat?.blood_group || _pat?.blood_type || _raw?.blood_group, genotype: _pat?.genotype || _raw?.genotype, allergies: _pat?.allergies ?? _raw?.allergies, medical_history: _pat?.medical_history || _raw?.medical_history, vitals: _raw?.vitals ?? _pat?.vitals, labs: _raw?.labs || _raw?.labResults || _pat?.labs, prescriptions: _raw?.prescriptions || _pat?.prescriptions, visits: _raw?.visits || _raw?.encounters || _pat?.visits, created_at: _pat?.created_at || _raw?.created_at, payer_type: _pat?.payer_type || _raw?.payer_type, hmo_name: _pat?.hmo_name || _raw?.hmo_name };
  patient = patientFlat;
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
  const allergies = patient?.allergies || "";
  const isAllergic = allergies && !/no known|none/i.test(allergies);
  // REAL SHAPES: vitals can be array or object, labs = results[], rx = drugs[]
  const vitalsList = Array.isArray(patient?.vitals) ? patient.vitals : (patient?.vitals ? [patient.vitals] : []);
  const latestVital = vitalsList[vitalsList.length-1] || vitalsList[0] || {};
  const labs = Array.isArray(patient?.labs) ? patient.labs : (Array.isArray(patient?.results) ? patient.results : []);
  const rxs = Array.isArray(patient?.prescriptions) ? patient.prescriptions : (Array.isArray(patient?.drugs) ? patient.drugs : []);
  const visits = Array.isArray(patient?.visits) ? patient.visits : [];
  const name = patient?.full_name || patient?.name || "Patient";
  const hmoNo = cleanId(patient?.hmo_enrollee_id || patient?.enrollee_id || patient?.hmo_number || patient?.hmo_no || patient?.enrollee_no || patient?.nhis_id || patient?.nhis_no || patient?.hmo_id || patient?.policy_number, "—");
  const hmoPlan = patient?.hmo_plan_type || patient?.plan_type || patient?.hmo_plan || patient?.plan || patient?.plan_name || patient?.hmo_plan_name || "—";
  const hmoPrincipal = patient?.hmo_principal_name || patient?.principal_name || patient?.principal || patient?.sponsor_name || "—";
  const payerType = patient?.payer_type || patient?.payer || patient?.payment_type || "—";
  const folder = cleanId(patient?.mrn || patient?.hospital_mrn || patient?.hospital_file_number || patient?.hospital_number || patient?.hospital_no || patient?.folder_no || patient?.folder_number || patient?.file_number || patient?.patient_code || patient?.folder, "—");
  return (
    <div className="space-y-4">
      <div className="rounded-2xl overflow-hidden border shadow-sm bg-white">
        <div className="bg-[#0f3d2e] text-white px-5 py-4 flex flex-wrap justify-between gap-3">
          <div className="flex gap-4 items-center min-w-0">
            <div className="h-16 w-16 shrink-0 rounded-full bg-white text-[#0f3d2e] font-black text-2xl flex items-center justify-center border-4 border-emerald-400">{name.slice(0,1).toUpperCase()}</div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2"><h2 className="text-xl font-black truncate">{name}</h2><Badge className="bg-emerald-400 text-[#0f3d2e]">ACTIVE</Badge><Badge className="bg-white/20 text-white">{patient?.payer_type || patient?.payment || "—"}</Badge></div>
              <p className="text-emerald-200 text-sm truncate">Folder / Hosp. No: <b className="text-white">{folder}</b> &nbsp;•&nbsp; {patient?.phone || "—"} &nbsp;•&nbsp; {patient?.sex || patient?.gender || "—"} • {patient?.age ? `${patient.age} yrs` : "—"}</p>
              <p className="text-xs text-emerald-200 truncate">Blood: <b className="text-white">{patient?.blood_group || patient?.blood_type || "—"}</b> &nbsp;•&nbsp; Genotype: <b className="text-white">{patient?.genotype || "—"}</b> &nbsp;•&nbsp; HMO: <b className="text-white">{patient?.hmo_name || patient?.hmo || "—"}</b> &nbsp;•&nbsp; HMO No: <b className="text-white">{hmoNo}</b> &nbsp;•&nbsp; Plan: <b className="text-white">{hmoPlan}</b> &nbsp;•&nbsp; Principal: <b className="text-white">{hmoPrincipal}</b> &nbsp;•&nbsp; Payer: <b className="text-white">{payerType}</b> &nbsp;•&nbsp; Registered: {fmtDate(patient?.created_at)}</p>
            </div>
          </div>
          <div className="flex gap-2 items-start shrink-0"><Button size="sm" className="bg-white text-[#0f3d2e] font-bold" onClick={()=>window.print()}><Printer className="h-4 w-4 mr-1"/> Print File</Button><Button size="sm" variant="outline" className="text-white border-white/40 bg-transparent" onClick={onClose}>Close</Button></div>
        </div>
        {isAllergic ? <div className="bg-red-50 border-t border-red-100 px-5 py-2 text-sm font-bold text-red-700">⚠️ ALLERGY ALERT: {allergies}</div> : <div className="bg-emerald-50 px-5 py-2 text-sm text-emerald-800">✅ No known allergies &nbsp;•&nbsp; Next of Kin: {patient?.next_of_kin || patient?.nok || "—"} &nbsp;•&nbsp; NOK Phone: {patient?.nok_phone || "—"}</div>}
        <div className="flex overflow-x-auto gap-1 px-3 py-2 bg-slate-50 border-t print:hidden">
          {tabs.map(t=>{ const Icon=t.icon; const active=tab===t.id; return <button key={t.id} onClick={()=>setTab(t.id)} className={`flex items-center gap-1.5 whitespace-nowrap px-3 py-2 rounded-full text-[13px] font-bold ${active?"bg-[#0f3d2e] text-white shadow":"bg-white text-slate-700 border"}`}><Icon className="h-4 w-4"/>{t.label} {t.id==="labs"&&labs.length>0&&<span className="bg-amber-400 text-black text-[10px] px-1.5 rounded-full">{labs.length}</span>}{t.id==="rx"&&rxs.length>0&&<span className="bg-amber-400 text-black text-[10px] px-1.5 rounded-full">{rxs.length}</span>}</button>})}
        </div>
      </div>

      {tab==="overview" && (
        <div className="grid md:grid-cols-3 gap-4">
          <Card><CardContent className="p-4"><p className="text-xs font-bold text-slate-500 flex items-center gap-1"><CalendarDays className="h-3 w-3"/> LAST VISIT</p><p className="font-black text-lg">{visits[0] ? fmtDate(visits[0].created_at || visits[0].visit_date) : (patient?.last_visit ? fmtDate(patient.last_visit) : "No visit yet")}</p><p className="text-sm text-slate-600 truncate">{visits[0]?.chief_complaint || patient?.last_diagnosis || "—"}</p></CardContent></Card>
          <Card><CardContent className="p-4"><p className="text-xs font-bold text-slate-500">VITALS (LATEST)</p><p className="font-black text-lg">{latestVital?.bp || latestVital?.blood_pressure || "BP —"} &nbsp;•&nbsp; {latestVital?.temp || latestVital?.temperature ? `${latestVital.temp || latestVital.temperature}°C` : "Temp —"}</p><p className="text-sm text-slate-600">Pulse {latestVital?.pulse || latestVital?.hr || "—"} • SpO2 {latestVital?.spo2 || latestVital?.oxygen || "—"}% • Wt {latestVital?.weight || latestVital?.wt || "—"}kg</p></CardContent></Card>
          <Card className="border-emerald-200 bg-emerald-50"><CardContent className="p-4"><p className="text-xs font-bold text-emerald-700">QUICK ACTIONS</p><div className="flex flex-wrap gap-2 mt-2"><Button size="sm" className="bg-[#0f3d2e]" onClick={()=>setShowReport(true)}>+ Medical Report</Button><Button size="sm" className="bg-emerald-600" onClick={()=>setShowFitness(true)}>+ Fitness Cert.</Button></div><p className="text-xs text-emerald-700 mt-2">Visits: {visits.length} • Labs: {labs.length} • Drugs: {rxs.length}</p></CardContent></Card>
          <Card className="md:col-span-3"><CardContent className="p-4"><p className="font-bold mb-2">Clinical Notes / History</p><p className="text-sm whitespace-pre-wrap text-slate-700">{patient?.medical_history || patient?.history || patient?.notes || "No history recorded yet."}</p></CardContent></Card>
          <Card className="md:col-span-3"><CardContent className="p-4"><p className="font-bold mb-3">Recent Visits</p>{visits.length===0?<p className="text-sm text-slate-500">No visits yet.</p>:<div className="space-y-2">{visits.slice(0,5).map((v:any,i:number)=><div key={i} className="flex flex-wrap justify-between gap-2 border rounded-xl p-3 bg-slate-50"><div><p className="font-bold text-sm">{fmtDT(v.created_at || v.visit_date)} — {v.chief_complaint || v.reason || "Visit"}</p><p className="text-xs text-slate-500">{v.diagnosis || v.doctor || ""}</p></div><Badge variant="outline">{v.status || "—"}</Badge></div>)}</div>}</CardContent></Card>
        </div>
      )}
      {tab==="vitals" && <Card><CardContent className="p-4"><p className="font-bold mb-3">All Vitals</p>{vitalsList.length===0?<p className="text-sm text-slate-500">No vitals recorded yet.</p>:<div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-left border-b"><th className="py-2">Date</th><th>Temp</th><th>BP</th><th>Pulse</th><th>SpO2</th><th>Weight</th></tr></thead><tbody>{vitalsList.map((v:any,i:number)=><tr key={i} className="border-b"><td className="py-2">{fmtDT(v.created_at || v.date)}</td><td>{v.temp || v.temperature || "—"}</td><td>{v.bp || v.blood_pressure || "—"}</td><td>{v.pulse || v.hr || "—"}</td><td>{v.spo2 || v.oxygen || "—"}</td><td>{v.weight || v.wt || "—"}</td></tr>)}</tbody></table></div>}</CardContent></Card>}
      {tab==="labs" && <Card><CardContent className="p-4"><p className="font-bold mb-3">Lab & Scan Results ({labs.length})</p>{labs.length===0?<p className="text-sm text-slate-500">No lab / scan requests yet.</p>:<div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-left border-b"><th className="py-2">Date</th><th>Test</th><th>Status</th><th>Result</th></tr></thead><tbody>{labs.map((l:any,i:number)=><tr key={i} className="border-b align-top"><td className="py-2 whitespace-nowrap">{fmtDT(l.created_at)}</td><td className="py-2 font-medium">{l.test_name || l.test || l.name || (Array.isArray(l.tests)?l.tests.join(", "):"Test")}</td><td className="py-2"><Badge variant="outline">{l.status || "—"}</Badge></td><td className="py-2 max-w-[300px]"><span className="break-words">{typeof l.result==="string"?l.result: l.result ? JSON.stringify(l.result).slice(0,200) : "—"}</span></td></tr>)}</tbody></table></div>}</CardContent></Card>}
      {tab==="rx" && <Card><CardContent className="p-4"><p className="font-bold mb-3">Drugs — All Statuses ({rxs.length})</p>{rxs.length===0?<p className="text-sm text-slate-500">No drugs ordered yet.</p>:<div className="space-y-2">{rxs.map((r:any,i:number)=><div key={i} className="flex flex-wrap justify-between gap-2 border rounded-xl p-3"><div className="min-w-0"><p className="font-bold text-sm break-words">{r.drug_name || r.name || r.medication || "Drug"}</p><p className="text-xs text-slate-500">{r.dosage || r.dose || ""} {r.frequency || r.freq || ""} • {r.duration || ""}</p></div><div className="text-right shrink-0"><Badge variant="outline">{r.status || "—"}</Badge><p className="text-xs font-bold mt-1">₦{r.price ?? r.amount ?? "—"}</p></div></div>)}</div>}</CardContent></Card>}
      {tab==="reports" && <div className="space-y-3"><Button onClick={()=>setShowReport(true)} className="bg-[#0f3d2e]">+ Compose Medical Report</Button><p className="text-sm text-slate-500">Reports are saved to the patient file and printed on Vicar letterhead.</p></div>}
      {tab==="fitness" && <div className="space-y-3"><Button onClick={()=>setShowFitness(true)} className="bg-emerald-600">+ New Fitness Certificate</Button><p className="text-sm text-slate-500">For Work, School, Visa, Sports, Driving. Doctor signs, patient prints.</p></div>}
      {tab==="billing" && <Card><CardContent className="p-4 text-sm">Wallet: <b>₦{patient?.wallet_balance ?? 0}</b> — Outstanding: <b>₦{patient?.outstanding ?? 0}</b> — Payer: <b>{patient?.payer_type || "—"} {patient?.hmo_name || ""}</b></CardContent></Card>}

      {showReport && <MedicalReportComposer patient={{...patient, full_name: name, hospital_number: folder}} hospitalName={hospitalName} doctorName={doctorName} onClose={()=>setShowReport(false)} />}
      {showFitness && <FitnessCertificate patient={{...patient, full_name: name, hospital_number: folder}} hospitalName={hospitalName} doctorName={doctorName} onClose={()=>setShowFitness(false)} />}
    </div>
  );
}
