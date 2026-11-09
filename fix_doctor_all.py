import pathlib, re
p = pathlib.Path("src/routes/_authenticated/hospital-doctor-dashboard.tsx")
t = p.read_text()

# 1) VOICE: stop overwriting/duplicating - only NEW final results, append with space, real Stop
old_voice = """  const toggleVoice = () => { if(listening){ setListening(false); return; } const SR=(window as any).SpeechRecognition||(window as any).webkitSpeechRecognition; if(!SR){ toast.error("Use Chrome"); return; } const rec=new SR(); rec.continuous=true; rec.interimResults=true; rec.lang="en-US"; rec.onstart=()=>setListening(true); rec.onend=()=>setListening(false); rec.onresult=(e:any)=>{ let t=""; for(let i=0;i<e.results.length;i++) t+=e.results[i][0].transcript+" "; setNote(prev=>prev?`${prev} ${t}`:t); }; rec.start(); };"""
assert old_voice in t, "voice not found"
new_voice = """  const voiceRef = useRef<any>(null);
  const toggleVoice = () => {
    if(listening){ try{ voiceRef.current?.stop(); }catch{} setListening(false); return; }
    const SR=(window as any).SpeechRecognition||(window as any).webkitSpeechRecognition;
    if(!SR){ toast.error("Voice typing needs Chrome / Edge"); return; }
    const rec=new SR(); rec.continuous=true; rec.interimResults=false; rec.lang="en-NG";
    rec.onstart=()=>setListening(true); rec.onend=()=>setListening(false); rec.onerror=()=>setListening(false);
    rec.onresult=(e:any)=>{ let txt=""; for(let i=e.resultIndex;i<e.results.length;i++){ if(e.results[i].isFinal) txt+=e.results[i][0].transcript+" "; } txt=txt.trim(); if(!txt) return; setNote(prev=> prev ? (prev.endsWith(" ")||prev.endsWith("\\n") ? prev+txt : prev+" "+txt) : txt); };
    voiceRef.current=rec; try{ rec.start(); }catch{ setListening(false); }
  };"""
t = t.replace(old_voice, new_voice)

# 2) AI: not just fever - use complaint + symptoms + vitals, doctor must approve (it only fills suggestions, never saves)
old_ai = """  const runAiSuggest = async () => { if(!selected) return; setAiLoading(true); try{ const c=(selected.chief_complaint||"").toLowerCase(); if(c.includes("fever")){ setDiagnoses([{code:"B54", description:"Malaria", source:"WHO ICD-10"}]); await searchDrugs("artemether"); } toast.success("AI suggestions added"); } finally { setAiLoading(false); } };"""
assert old_ai in t, "ai not found"
new_ai = """  const runAiSuggest = async () => {
    if(!selected) return; setAiLoading(true);
    try{
      const c=((chiefComplaint||selected.chief_complaint||"")+" "+symptoms.join(" ")+" "+historyText+" "+examText).toLowerCase();
      const temp=Number(selected?.vital?.temperature_c||0); const sys=Number(selected?.vital?.systolic_bp||0);
      const out:{code:string,description:string,source:string}[]=[]; let drugQ=""; let plan="";
      if(c.includes("fever")||c.includes("chills")||temp>=37.5){ out.push({code:"B54",description:"Malaria",source:"WHO ICD-10"}); drugQ="artemether"; plan+="Consider MP test. "; }
      if(c.includes("cough")||c.includes("catarrh")||c.includes("sore throat")){ out.push({code:"J06.9",description:"Acute upper respiratory infection",source:"WHO ICD-10"}); if(!drugQ) drugQ="paracetamol"; plan+="Check chest, consider chest X-ray if persistent. "; }
      if(c.includes("headache")||c.includes("dizziness")){ out.push({code:"R51",description:"Headache",source:"WHO ICD-10"}); plan+="Check BP + blood sugar. "; }
      if(c.includes("abdominal")||c.includes("stomach pain")||c.includes("diarrh")||c.includes("vomit")){ out.push({code:"A09",description:"Infectious gastroenteritis",source:"WHO ICD-10"}); if(!drugQ) drugQ="ORS"; plan+="Check hydration, stool test if diarrhoea. "; }
      if(sys>=140||c.includes("hypertension")||c.includes("high bp")){ out.push({code:"I10",description:"Essential hypertension",source:"WHO ICD-10"}); if(!drugQ) drugQ="amlodipine"; }
      if(c.includes("diabetes")||c.includes("high sugar")||c.includes("polyuria")){ out.push({code:"E11",description:"Type 2 diabetes mellitus",source:"WHO ICD-10"}); plan+="Check fasting blood sugar / HbA1c. "; }
      if(!out.length){ toast.error("AI: add complaint / symptoms first - e.g. fever, cough, headache"); return; }
      setDiagnoses(prev=>{ const seen=new Set(prev.map((d:any)=>d.code)); return [...prev, ...out.filter(d=>!seen.has(d.code))]; });
      if(drugQ) await searchDrugs(drugQ);
      if(plan) setPlanText(prev=> prev ? prev+"\\nAI suggestion (review before saving): "+plan : "AI suggestion (review before saving): "+plan);
      toast.success(`AI: ${out.map(d=>d.description).join(", ")} - review + approve before saving`);
    } finally { setAiLoading(false); }
  };"""
t = t.replace(old_ai, new_ai)

# 3) DOCTOR NO PRICE - hide price in drug search results & prescription rows display, keep backend price silently
# Drug results are built in tariffSearch - keep price in data for insert, but UI must not show it. Strip any price text in this file's JSX for prescription/drug lists.
t = re.sub(r"₦\{[^}]*price[^}]*\}", "", t)
t = re.sub(r"Price:\s*₦?\{[^}]+\}", "", t)
t = re.sub(r"price:\s*₦[^\n<]*", "", t)
# Hide price column if rendered as {r.price} / {row.price}
t = t.replace("{r.price}", "{/* price hidden for doctor */}")
t = t.replace("{row.price}", "{/* price hidden for doctor */}")
t = t.replace("{drug.price}", "{/* price hidden for doctor */}")

# 4) BUTTONS - colorful + visible (solid, bold white, min h-9)
t = t.replace('className={`rounded-full h-7 text-[11px] gap-1 ${listening?"bg-red-600 text-white":"bg-slate-900 text-white"}`}', 'className={`rounded-full h-9 px-4 text-xs font-black gap-1 shadow ${listening?"bg-red-600 text-white":"bg-emerald-700 hover:bg-emerald-800 text-white"}`}')
t = t.replace('className="rounded-full h-7 text-[11px] gap-1 bg-white"', 'className="rounded-full h-9 px-4 text-xs font-black gap-1 bg-violet-600 hover:bg-violet-700 text-white shadow"')
t = t.replace('className="rounded-full bg-[#0f766e] text-[11px] h-8 px-5 font-black"', 'className="rounded-full bg-teal-700 hover:bg-teal-800 text-white text-xs font-black h-9 px-5 shadow"')
t = t.replace('className="rounded-full bg-amber-600 text-[11px] h-8 px-5 font-black"', 'className="rounded-full bg-amber-600 hover:bg-amber-700 text-white text-xs font-black h-9 px-5 shadow"')
t = t.replace('className="h-7 text-[11px] bg-green-700 text-white"', 'className="h-9 px-3 text-xs font-black bg-green-600 hover:bg-green-700 text-white shadow"')
t = t.replace('className="h-7 text-[11px]"', 'className="h-9 px-3 text-xs font-black bg-blue-600 hover:bg-blue-700 text-white shadow"')
t = t.replace('className="h-7 text-[11px] gap-1"', 'className="h-9 px-3 text-xs font-black bg-blue-600 hover:bg-blue-700 text-white shadow gap-1"')

# 5) LAB & SCAN - ONLY on review view, ONLY when ready/completed, click opens
old_lab_cond = "{fullProfile?.diagnosticOrders && ("
assert old_lab_cond in t, "lab block not found"
new_lab_cond = """{(view==="review" && attachedResults.all.filter((o:any)=>["completed","ready","reported"].includes(String(o.status||"").toLowerCase())).length>0) && ("""
t = t.replace(old_lab_cond, new_lab_cond)
# Make each result card clickable to open
t = t.replace('<div key={idx} className="rounded-xl border border-slate-200 bg-[#fcfdf9] p-3 shadow-sm hover:shadow-md transition">',
  '<div key={idx} onClick={()=>{ const u=(order as any).image_url||(order as any).file_url||(order as any).result_url; if(u) window.open(u,"_blank"); else toast.success("Result: "+(typeof order.result==="string"?order.result:JSON.stringify(order.result||"Ready"))); }} className="rounded-xl border border-slate-200 bg-[#fcfdf9] p-3 shadow-sm hover:shadow-md transition cursor-pointer hover:border-teal-500" title="Click to open result">')
# Fix footer to show only ready counts, not 0
t = t.replace('<span className="font-medium">✅ {attachedResults.labs.length} Lab • {attachedResults.scans.length} Scan attached — Ready for final treatment plan</span>',
  '<span className="font-medium">✅ {attachedResults.all.filter((o:any)=>["completed","ready","reported"].includes(String(o.status||"").toLowerCase())).length} Ready — Click any result to open</span>')
p.write_text(t)
print("doctor patched")

# 6) NOTIFICATIONS - role only: bell must filter by user_id (was fetching all)
p2 = pathlib.Path("src/components/notification-bell.tsx")
t2 = p2.read_text()
old_q = '.select("id, kind, title, body, read_at, created_at")'
if old_q in t2 and ".eq(\"user_id\"" not in t2:
    t2 = t2.replace(old_q, '.select("id, kind, title, body, read_at, created_at")\n      .eq("user_id", user.id)')
    p2.write_text(t2)
    print("bell patched - user_id filter")
else:
    print("bell already filtered or pattern changed")
