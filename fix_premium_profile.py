import pathlib
p = pathlib.Path("src/components/hospital/patient-profile-premium.tsx")
t = p.read_text()

# --- 1. Parser + state (after fmt helpers) ---
if "parseLabReportPremium" not in t:
    t = t.replace(
        'export function PatientProfilePremium',
        '''function parseLabReportPremium(result_notes?: string|null){
  if(!result_notes) return [];
  const out:any[]=[];
  for(const part of String(result_notes).split(/=== TEST:\\s*/)){
    if(!part.trim()) continue;
    const end = part.indexOf(" ===");
    if(end===-1) continue;
    const test = part.slice(0,end).trim();
    const body = part.slice(end+4);
    const [paramPart, ...rest] = body.split(/REMARKS/i);
    const params = paramPart.split("\\n").map((l:string)=>l.trim()).filter((l:string)=>l && l.includes(":") && !/PARAMETER/i.test(l)).map((l:string)=>{ const i=l.indexOf(":"); return { name:l.slice(0,i).trim(), value:l.slice(i+1).trim() }; });
    out.push({ test, params, remarks: rest.join("REMARKS").replace(/^[:\\s]+/,"").trim() });
  }
  return out;
}
export function PatientProfilePremium'''
    )
    print("✅ parser added")

# --- 2. State for visits filter + modal ---
if "selectedVisit" not in t:
    t = t.replace(
        '  const [showFitness, setShowFitness] = useState(false);',
        '  const [showFitness, setShowFitness] = useState(false);\n  const [visitDate, setVisitDate] = useState("");\n  const [visitSearch, setVisitSearch] = useState("");\n  const [selectedVisit, setSelectedVisit] = useState<any>(null);'
    )
    print("✅ visit state added")

# --- 3. Labs tab: full parsed params, not l.result ---
old_labs = """      {tab==="labs" && <Card><CardContent className="p-4"><p className="font-bold mb-3">Lab & Scan Results ({labs.length})</p>{labs.length===0?<p className="text-sm text-slate-500">No lab / scan requests yet.</p>:<div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-left border-b"><th className="py-2">Date</th><th>Test</th><th>Status</th><th>Result</th></tr></thead><tbody>{labs.map((l:any,i:number)=><tr key={i} className="border-b align-top"><td className="py-2 whitespace-nowrap">{fmtDT(l.created_at)}</td><td className="py-2 font-medium">{l.test_name || l.test || l.name || (Array.isArray(l.tests)?l.tests.join(", "):"Test")}</td><td className="py-2"><Badge variant="outline">{l.status || "—"}</Badge></td><td className="py-2 max-w-[300px]"><span className="break-words">{typeof l.result==="string"?l.result: l.result ? JSON.stringify(l.result).slice(0,200) : "—"}</span></td></tr>)}</tbody></table></div>}</CardContent></Card>}"""
new_labs = """      {tab==="labs" && <Card><CardContent className="p-4"><p className="font-bold mb-3">Lab & Scan Results ({labs.length})</p>{labs.length===0?<p className="text-sm text-slate-500">No lab / scan requests yet.</p>:<div className="space-y-3">{labs.map((l:any,i:number)=>{ const parsed = l.parsed?.length ? l.parsed : parseLabReportPremium(l.result_notes); const has = parsed.length>0; return (<div key={i} className="border rounded-xl p-3"><div className="flex justify-between gap-2"><p className="font-bold text-sm">{l.test_name || l.test || l.name || (Array.isArray(l.tests)?l.tests.join(", "):"Test")}</p><Badge variant="outline">{l.status || "—"}</Badge></div><p className="text-xs text-slate-500">{fmtDT(l.created_at)}</p>{has ? parsed.map((sec:any,si:number)=>(<div key={si} className="mt-2"><p className="text-xs font-black text-teal-800">🧪 {sec.test}</p><table className="w-full text-xs mt-1"><tbody>{sec.params.map((pr:any,pi:number)=>(<tr key={pi} className="border-b"><td className="py-1 pr-2 text-slate-600">{pr.name}</td><td className="py-1 font-bold">{pr.value}</td></tr>))}</tbody></table>{sec.remarks && <p className="text-xs italic text-slate-600 mt-1">Remarks: {sec.remarks}</p>}</div>)) : <p className="text-xs text-slate-500 mt-1">{l.result_notes ? l.result_notes.slice(0,300) : "Result pending / not yet sent by Lab."}</p>}{l.result_path && <a href={l.result_path} target="_blank" className="text-xs font-bold text-teal-700 underline">📎 Open attached report</a>}</div>); })}</div>}</CardContent></Card>}"""
if old_labs in t:
    t = t.replace(old_labs, new_labs)
    print("✅ labs tab fixed")
else:
    print("⚠️ labs line not matched - check line 77")

# --- 4. Recent Visits: date + search + clickable + modal ---
old_visits = """          <Card className="md:col-span-3"><CardContent className="p-4"><p className="font-bold mb-3">Recent Visits</p>{visits.length===0?<p className="text-sm text-slate-500">No visits yet.</p>:<div className="space-y-2">{visits.slice(0,5).map((v:any,i:number)=><div key={i} className="flex flex-wrap justify-between gap-2 border rounded-xl p-3 bg-slate-50"><div><p className="font-bold text-sm">{fmtDT(v.created_at || v.visit_date)} — {v.chief_complaint || v.reason || "Visit"}</p><p className="text-xs text-slate-500">{v.diagnosis || v.doctor || ""}</p></div><Badge variant="outline">{v.status || "—"}</Badge></div>)}</div>}</CardContent></Card>"""
new_visits = """          <Card className="md:col-span-3"><CardContent className="p-4"><div className="flex flex-wrap gap-2 items-center justify-between mb-3"><p className="font-bold">Recent Visits ({visits.length}) — click any visit</p><div className="flex gap-2"><input type="date" value={visitDate} onChange={e=>setVisitDate(e.target.value)} className="h-8 text-xs border rounded-lg px-2"/><input value={visitSearch} onChange={e=>setVisitSearch(e.target.value)} placeholder="Search complaint / diagnosis" className="h-8 text-xs border rounded-lg px-2 w-48"/>{(visitDate||visitSearch) && <button onClick={()=>{setVisitDate("");setVisitSearch("");}} className="h-8 text-xs font-bold px-2 border rounded-lg">Clear</button>}</div></div>{visits.length===0?<p className="text-sm text-slate-500">No visits yet.</p>:<div className="space-y-2">{visits.filter((v:any)=>{ const d=(v.created_at||v.visit_date||v.visit_opened_at||"").slice(0,10); const okDate = !visitDate || d===visitDate; const hay=((v.chief_complaint||"")+" "+(v.diagnosis||"")+" "+(v.status||"")).toLowerCase(); const okSearch = !visitSearch || hay.includes(visitSearch.toLowerCase()); return okDate && okSearch; }).map((v:any,i:number)=>(<button key={v.id||i} onClick={()=>setSelectedVisit(v)} className="w-full text-left flex flex-wrap justify-between gap-2 border rounded-xl p-3 bg-slate-50 hover:bg-teal-50 hover:border-teal-400 cursor-pointer"><div><p className="font-bold text-sm">{fmtDT(v.created_at || v.visit_date)} — {v.chief_complaint || v.reason || "Visit"}</p><p className="text-xs text-slate-500">{v.diagnosis || v.doctor || ""} • Click to view full visit →</p></div><Badge variant="outline">{v.status || v.stage || "—"}</Badge></button>))}</div>}</CardContent></Card>"""
if old_visits in t:
    t = t.replace(old_visits, new_visits)
    print("✅ visits clickable + date/search")
else:
    print("⚠️ visits line not matched - check line 73")

# --- 5. Visit modal before closing div ---
if "Visit Detail" not in t:
    modal = """
      {selectedVisit && (()=>{ const vid=selectedVisit.id; const vLabs=labs.filter((l:any)=>l.encounter_id===vid); const vRx=rxs.filter((r:any)=>r.encounter_id===vid); const vVitals=vitalsList.filter((x:any)=>x.encounter_id===vid); const vNotes=(patient?.notes||[]).filter((n:any)=>n.encounter_id===vid); return (<div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={()=>setSelectedVisit(null)}><div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-auto p-5 space-y-4" onClick={e=>e.stopPropagation()}><div className="flex justify-between"><div><p className="font-black text-lg">{fmtDT(selectedVisit.created_at)} — Visit Detail</p><p className="text-sm text-slate-600">{selectedVisit.chief_complaint || "Visit"} • Status: {selectedVisit.status || selectedVisit.stage || "—"}</p></div><button onClick={()=>setSelectedVisit(null)} className="font-black text-xl px-2">✕</button></div><div><p className="font-bold text-sm mb-1">Vitals ({vVitals.length})</p>{vVitals.length? vVitals.map((x:any,i:number)=>(<p key={i} className="text-sm">BP {x.bp||x.blood_pressure||x.systolic_bp||"—"} • Temp {x.temp||x.temperature||x.temperature_c||"—"} • Pulse {x.pulse||x.pulse_bpm||"—"} • SpO2 {x.spo2||"—"}</p>)) : <p className="text-sm text-slate-500">No vitals linked to this visit.</p>}</div><div><p className="font-bold text-sm mb-1">Notes / Diagnosis</p>{vNotes.length? vNotes.map((n:any,i:number)=>(<p key={i} className="text-sm whitespace-pre-wrap">{n.diagnosis||n.assessment||n.presenting_complaint||""} {n.history||""} {n.examination_findings||""}</p>)) : <p className="text-sm text-slate-500">{selectedVisit.diagnosis || "No note linked to this visit."}</p>}</div><div><p className="font-bold text-sm mb-1">Labs for this visit ({vLabs.length})</p>{vLabs.length? vLabs.map((l:any,i:number)=>{ const parsed=l.parsed?.length?l.parsed:parseLabReportPremium(l.result_notes); return (<div key={i} className="border rounded-lg p-2 mt-1"><p className="text-sm font-bold">{Array.isArray(l.tests)?l.tests.join(", "):l.test_name||"Test"} — {l.status}</p>{parsed.length? parsed.map((s:any,si:number)=>(<div key={si}><p className="text-xs font-bold">{s.test}</p>{s.params.map((pr:any,pi:number)=>(<p key={pi} className="text-xs">{pr.name}: <b>{pr.value}</b></p>))}{s.remarks && <p className="text-xs italic">Remarks: {s.remarks}</p>}</div>)) : <p className="text-xs text-slate-500">{l.result_notes||"Pending"}</p>}</div>); }) : <p className="text-sm text-slate-500">No labs for this visit.</p>}</div><div><p className="font-bold text-sm mb-1">Prescriptions ({vRx.length})</p>{vRx.length? vRx.map((r:any,i:number)=>(<p key={i} className="text-sm">{r.drug_name||r.medication||r.name} — {r.dosage||r.dose||""} {r.frequency||""} • {r.status||""}</p>)) : <p className="text-sm text-slate-500">No prescriptions for this visit.</p>}</div></div></div>); })()}
"""
    # insert before final closing of component: last "</div>" before end - use last occurrence of "    </div>\n  );"
    idx = t.rfind("    </div>\n  );")
    if idx!=-1:
        t = t[:idx] + modal + t[idx:]
        print("✅ visit modal added")
    else:
        print("⚠️ modal insert point not found")
p.write_text(t)
print("Done")
