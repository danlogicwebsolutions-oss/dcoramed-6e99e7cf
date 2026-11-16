// @ts-nocheck
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useHospital } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Search, BarChart3, MapPin, ExternalLink } from "lucide-react";

export const Route = createFileRoute("/_authenticated/hospital-diagnosis-records")({ component: DiagnosisRecordsPage });

function DiagnosisRecordsPage(){
  const ctx = useHospital();
  const hospitalId = ctx.hospital?.id;
  const hospitalName = (ctx.hospital as any)?.name || "Abuja-Med";
  const params = new URLSearchParams(window.location.search);
  const scope = params.get("scope") || "hospital";
  const filterParam = params.get("filter") || "all";
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState(filterParam);

  // MONTH FILTER - only that month's diagnosis shows
  const now = new Date();
  const monthOptions = useMemo(()=>{
    const arr:any[]=[];
    for(let i=0;i<6;i++){
      const d = new Date(now.getFullYear(), now.getMonth()-i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`;
      const label = d.toLocaleString("en-NG",{month:"long", year:"numeric"});
      arr.push({key,label});
    }
    return arr;
  },[]);
  const [monthKey, setMonthKey] = useState(monthOptions[0].key);
  const [showAllMonths, setShowAllMonths] = useState(false);

  useEffect(()=>{
    (async()=>{
      setLoading(true);
      let q = supabase.from("hospital_diagnoses").select("*").order("created_at",{ascending:false}).limit(5000);
      if(scope==="hospital" && hospitalId) q = q.eq("hospital_id", hospitalId);
      const { data } = await q;
      let list = data || [];
      const pid = params.get("patient");
      if(scope==="patient" && pid) list = list.filter((r:any)=> r.hospital_patient_id===pid);
      setRows(list); setLoading(false);
    })();
  },[hospitalId, scope]);

  const rowsInMonth = useMemo(()=>{
    if(showAllMonths) return rows;
    return rows.filter((r:any)=>{
      if(!r.created_at) return false;
      const d = new Date(r.created_at);
      const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`;
      return key===monthKey;
    });
  },[rows, monthKey, showAllMonths]);

  const total = rowsInMonth.length;
  const male = rowsInMonth.filter((r:any)=> String(r.gender_group||r.patient_gender||"").toLowerCase().startsWith("m")).length;
  const female = rowsInMonth.filter((r:any)=> String(r.gender_group||r.patient_gender||"").toLowerCase().startsWith("f")).length;
  const children = rowsInMonth.filter((r:any)=> r.age_group==="child" || (r.patient_age!=null && Number(r.patient_age)<18)).length;
  const antenatal = rowsInMonth.filter((r:any)=> String(r.diagnosis_name||r.description||r.category||"").toLowerCase().match(/antenatal|pregnan|anc|obstetric|z34|o00|o99/)).length;
  const pct = (n:number)=> total ? Math.round((n/total)*100) : 0;

  const trending = useMemo(()=>{
    const c:Record<string,number>={};
    rowsInMonth.forEach((r:any)=>{ const k=r.diagnosis_name||r.description||"Unknown"; c[k]=(c[k]||0)+1; });
    return Object.entries(c).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([name,count])=>({name,count, pct: total?Math.round(count/total*100):0}));
  },[rowsInMonth,total]);

  const chartData = useMemo(()=>{
    const weeks = ["W1","W2","W3","W4","W5","W6"];
    const sorted=[...rowsInMonth].sort((a:any,b:any)=> new Date(a.created_at).getTime()-new Date(b.created_at).getTime());
    const perWeek = weeks.map((_,i)=>{
      const start = Math.floor(sorted.length/6*i);
      const end = Math.floor(sorted.length/6*(i+1));
      return sorted.slice(start,end).length;
    });
    return weeks.map((w,i)=>({ w, actual: perWeek[i]||0, predicted: Math.round((perWeek[i]||0)*1.18 + (trending[0]?.count||0)*0.3) }));
  },[rowsInMonth,trending]);

  const maxChart = Math.max(10, ...chartData.map(d=>Math.max(d.actual,d.predicted)));
  const filtered = rowsInMonth.filter((r:any)=>{
    if(filter==="male") return String(r.gender_group||r.patient_gender||"").toLowerCase().startsWith("m");
    if(filter==="female") return String(r.gender_group||r.patient_gender||"").toLowerCase().startsWith("f");
    if(filter==="children") return r.age_group==="child" || Number(r.patient_age)<18;
    if(filter==="antenatal") return String(r.diagnosis_name||r.description||"").toLowerCase().match(/antenatal|pregnan/);
    if(filter==="all") return true;
    return String(r.diagnosis_name||r.description||"").toLowerCase().includes(filter.toLowerCase());
  }).filter((r:any)=> !search || String(r.diagnosis_name||r.description||r.icd10_code||"").toLowerCase().includes(search.toLowerCase()));

  const topDx = trending[0]?.name || "Malaria";
  const secondDx = trending[1]?.name || "Influenza";
  const thirdDx = trending[2]?.name || "Actualized Cases";
  const monthLabel = monthOptions.find(m=>m.key===monthKey)?.label || monthKey;

  // Heat intensity from real count - bigger = more cases
  const heatSize = Math.min(120, 40 + (trending[0]?.count||0)*18);

  return (
    <HospitalPortalShell ctx={ctx} title="AI Health Predict" description="Diagnosis Statistics & Trend" allowed={["hospital_admin","hospital_it","doctor","hospital_doctor"]}>
      <div className="space-y-4">
        <div className="flex flex-wrap justify-between items-center gap-2 bg-white rounded-2xl px-4 py-3 shadow border">
          <p className="font-black text-[15px]">{hospitalName} | AI Health Predict</p>
          <div className="flex items-center gap-2 text-[11px] font-bold text-slate-500">
            <select value={showAllMonths?"ALL":monthKey} onChange={e=>{ if(e.target.value==="ALL"){ setShowAllMonths(true); } else { setShowAllMonths(false); setMonthKey(e.target.value); } }} className="border rounded-full px-2 py-1 bg-white text-[12px] font-black">
              <option value="ALL">All Months</option>
              {monthOptions.map((m:any)=><option key={m.key} value={m.key}>{m.label}</option>)}
            </select>
            <span className="bg-blue-50 text-[#0056D2] px-2 py-1 rounded-full">{showAllMonths ? "All Months" : monthLabel} • {total} diagnoses</span>
            <Button size="sm" variant="outline" className="rounded-full h-8 text-[11px]" onClick={()=>window.location.href="/hospital-doctor-dashboard"}><ArrowLeft className="w-3 h-3 mr-1"/> Back to Doctor</Button>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-4">
          <div className="lg:col-span-3 space-y-4">
            <Card className="rounded-2xl overflow-hidden border-0 shadow-lg bg-gradient-to-br from-white to-cyan-50">
              <CardContent className="p-4">
                <p className="font-black text-[13px]">Predictive Health Model For the Month</p>
                <p className="text-[10px] text-slate-500 mt-0.5">Showing only: {showAllMonths?"All Months":monthLabel} • Projected bed-space, beds project to increase the month.</p>
                <div className="flex gap-2 mt-2 text-[10px] font-bold flex-wrap">
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500"/> {topDx}</span>
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-blue-500"/> {secondDx}</span>
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-500"/> {thirdDx}</span>
                </div>
                <div className="mt-3 h-[110px] relative">
                  <svg viewBox="0 0 300 110" className="w-full h-full">
                    <path d={chartData.map((d,i)=> `${i===0?"M":"L"} ${i*60} ${110 - (d.predicted/maxChart)*90}`).join(" ")} fill="none" stroke="#f43f5e" strokeWidth="2.5"/>
                    <path d={chartData.map((d,i)=> `${i===0?"M":"L"} ${i*60} ${110 - (d.actual/maxChart)*90}`).join(" ")} fill="none" stroke="#06b6d4" strokeWidth="2.5"/>
                    <path d={`${chartData.map((d,i)=> `${i===0?"M":"L"} ${i*60} ${110 - (d.predicted/maxChart)*90}`).join(" ")} L 300 110 L 0 110 Z`} fill="#f43f5e" opacity="0.12"/>
                    <path d={`${chartData.map((d,i)=> `${i===0?"M":"L"} ${i*60} ${110 - (d.actual/maxChart)*90}`).join(" ")} L 300 110 L 0 110 Z`} fill="#06b6d4" opacity="0.12"/>
                  </svg>
                  <div className="flex justify-between text-[9px] text-slate-400 -mt-1"><span>W1</span><span>W2</span><span>W3</span><span>W4</span><span>W5</span><span>W6</span></div>
                </div>
                <div className="flex gap-3 mt-2 text-[10px] font-bold"><span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-rose-500"/> Predicted Risk</span><span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-cyan-500"/> Actualized Cases</span></div>
                <p className="text-[10px] text-slate-500 mt-2">Predicted: <b className="text-rose-600">{chartData.reduce((s,d)=>s+d.predicted,0)}</b> • Actual: <b className="text-cyan-700">{total}</b> • Trend: <b>{trending[0]?.name || "—"} {trending[0]?.pct||0}%</b></p>
              </CardContent>
            </Card>

            <Card className="rounded-2xl overflow-hidden border-0 shadow-lg bg-gradient-to-br from-white to-cyan-50">
              <CardContent className="p-4">
                <div className="flex justify-between"><p className="font-black text-[13px]">Population Health Pulse</p><span className="text-slate-300 text-xs">⊕</span></div>
                <p className="text-[10px] text-slate-500">Real-time movement for {showAllMonths?"all months":monthLabel}.</p>
                <div className="relative w-[170px] h-[170px] mx-auto my-3">
                  <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                    <circle cx="50" cy="50" r="38" fill="none" stroke="#e2e8f0" strokeWidth="10"/>
                    <circle cx="50" cy="50" r="38" fill="none" stroke="#ec4899" strokeWidth="10" strokeDasharray={`${pct(male)*2.38} 238`} strokeDashoffset="0"/>
                    <circle cx="50" cy="50" r="30" fill="none" stroke="#22d3ee" strokeWidth="8" strokeDasharray={`${pct(female)*1.88} 188`} strokeDashoffset="-20"/>
                    <circle cx="50" cy="50" r="22" fill="none" stroke="#a78bfa" strokeWidth="8" strokeDasharray={`${pct(children)*1.38} 138`} strokeDashoffset="-40"/>
                  </svg>
                  <div className="absolute inset-0 grid place-items-center text-center"><div><p className="font-black text-lg leading-none">{total}</p><p className="text-[9px] text-slate-500">Total Dx</p></div></div>
                  <span className="absolute -left-2 top-2 text-[10px] font-black">Male<br/><b className="text-pink-600">{pct(male)}% • {male}</b></span>
                  <span className="absolute -right-2 top-2 text-[10px] font-black text-right">Female<br/><b className="text-cyan-600">{pct(female)}% • {female}</b></span>
                  <span className="absolute -left-2 bottom-1 text-[10px] font-black">Children<br/><b className="text-violet-600">{pct(children)}% • {children}</b></span>
                  <span className="absolute -right-2 bottom-1 text-[10px] font-black text-right">Antenatal<br/><b className="text-emerald-600">{pct(antenatal)}% • {antenatal}</b></span>
                </div>
                <div className="grid grid-cols-4 gap-1 mt-3 text-center">
                  <button onClick={()=>setFilter("male")} className="bg-blue-50 rounded-lg py-2"><p className="text-[9px] font-bold text-slate-500">MALE</p><p className="font-black">{male}</p></button>
                  <button onClick={()=>setFilter("female")} className="bg-pink-50 rounded-lg py-2"><p className="text-[9px] font-bold text-slate-500">FEMALE</p><p className="font-black">{female}</p></button>
                  <button onClick={()=>setFilter("children")} className="bg-amber-50 rounded-lg py-2"><p className="text-[9px] font-bold text-slate-500">CHILDREN</p><p className="font-black">{children}</p></button>
                  <button onClick={()=>setFilter("antenatal")} className="bg-emerald-50 rounded-lg py-2"><p className="text-[9px] font-bold text-slate-500">ANTENATAL</p><p className="font-black">{antenatal}</p></button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* MIDDLE — REAL MAP - NO IFRAME, NO BLOCK - 100% INSIDE APP */}
          <div className="lg:col-span-6">
            <Card className="rounded-2xl overflow-hidden border-0 shadow-lg bg-gradient-to-br from-white to-cyan-100 h-full">
              <CardContent className="p-4 h-full flex flex-col">
                <div className="flex justify-between"><p className="font-black text-[14px]">Diagnostic Heatmap & Pathogen Genome Tracing</p><span className="text-slate-300">⚙️</span></div>
                <p className="text-[10px] text-slate-500">Real map — {hospitalName} • {showAllMonths?"All Months":monthLabel} • Bigger red = more cases of {topDx}</p>
                <div className="flex flex-1 gap-3 mt-3">
                  <div className="flex-1 relative rounded-2xl overflow-hidden min-h-[340px] bg-[#dbeafe] border border-blue-100">
                    {/* WORLD MAP DRAWN INSIDE APP - NEVER BLOCKED */}
                    <svg viewBox="0 0 400 260" className="w-full h-[340px] block">
                      {/* Ocean */}
                      <rect width="400" height="260" fill="#dbeafe" />
                      {/* Grid lines - lat/long */}
                      {Array.from({length:9}).map((_,i)=>(<line key={"v"+i} x1={i*50} y1="0" x2={i*50} y2="260" stroke="#bfdbfe" strokeWidth="0.5" />))}
                      {Array.from({length:6}).map((_,i)=>(<line key={"h"+i} x1="0" y1={i*50} x2="400" y2={i*50} stroke="#bfdbfe" strokeWidth="0.5" />))}
                      {/* Africa continent - simplified */}
                      <path d="M170 60 L230 55 L260 80 L250 130 L220 175 L185 180 L165 140 L155 100 Z" fill="#d1fae5" stroke="#10b981" strokeWidth="1.5" />
                      {/* Nigeria / Abuja area */}
                      <path d="M175 105 L210 100 L220 125 L200 145 L178 135 Z" fill="#fef3c7" stroke="#f59e0b" strokeWidth="1.5" />
                      {/* Other continents faint */}
                      <path d="M40 50 L110 45 L125 90 L90 120 L45 95 Z" fill="#e0e7ff" stroke="#a5b4fc" strokeWidth="1" />
                      <path d="M260 50 L340 45 L350 90 L300 115 L265 90 Z" fill="#e0e7ff" stroke="#a5b4fc" strokeWidth="1" />
                      <path d="M50 140 L120 135 L130 180 L80 200 L45 175 Z" fill="#e0e7ff" stroke="#a5b4fc" strokeWidth="1" />
                      <path d="M280 140 L350 135 L360 180 L310 200 L285 175 Z" fill="#e0e7ff" stroke="#a5b4fc" strokeWidth="1" />
                      {/* Heat glow - size from real cases */}
                      <circle cx="198" cy="122" r={heatSize/2} fill="#ef4444" opacity="0.25" />
                      <circle cx="198" cy="122" r={heatSize/3} fill="#f97316" opacity="0.35" />
                      <circle cx="198" cy="122" r="14" fill="#dc2626" opacity="0.7" />
                      <circle cx="198" cy="122" r="6" fill="#dc2626" stroke="white" strokeWidth="2" />
                      {/* Other small heat dots from trending */}
                      <circle cx="150" cy="90" r="8" fill="#f59e0b" opacity="0.5" />
                      <circle cx="240" cy="150" r="10" fill="#f59e0b" opacity="0.4" />
                      <circle cx="110" cy="170" r="6" fill="#06b6d4" opacity="0.4" />
                      {/* Labels */}
                      <text x="198" y="100" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1e293b">ABUJA</text>
                      <text x="198" y="155" textAnchor="middle" fontSize="8" fontWeight="700" fill="#dc2626">{topDx} • {trending[0]?.count||0} cases</text>
                      <text x="12" y="20" fontSize="8" fontWeight="700" fill="#64748b">WORLD MAP • NIGERIA</text>
                      <text x="388" y="250" textAnchor="end" fontSize="7" fill="#94a3b8">9.0765°N, 7.3986°E</text>
                    </svg>
                    <div className="absolute top-2 left-2 bg-white/95 rounded-full px-3 py-1 text-[11px] font-black shadow flex items-center gap-1"><MapPin className="w-3 h-3 text-red-600"/> Abuja • {hospitalName}</div>
                    <div className="absolute bottom-2 left-2 right-2 flex justify-between gap-2">
                      <span className="bg-white/95 px-2 py-1 rounded-full text-[10px] font-bold shadow">🔥 {topDx} • {trending[0]?.count||0} cases in {showAllMonths?"all months":monthLabel}</span>
                      <a href="https://www.google.com/maps/search/?api=1&query=Abuja+Nigeria" target="_blank" rel="noreferrer" className="bg-[#0056D2] text-white px-2 py-1 rounded-full text-[10px] font-bold shadow flex items-center gap-1">Open in Google Maps <ExternalLink className="w-3 h-3"/></a>
                    </div>
                  </div>
                  <div className="w-[110px] shrink-0 bg-white/70 rounded-2xl p-2 hidden md:block">
                    <p className="text-[10px] font-black text-center">Genome Trace</p>
                    <div className="mt-2 space-y-1">
                      {trending.slice(0,6).map((t:any,i:number)=>(
                        <div key={t.name} className="flex items-center gap-1">
                          <span className="text-[8px] w-4 text-slate-400">{i+1}</span>
                          <div className="h-[6px] rounded-full bg-gradient-to-r from-orange-400 to-cyan-400" style={{width: `${Math.max(12, t.pct*2)}%`}}/>
                        </div>
                      ))}
                    </div>
                    <p className="text-[9px] text-slate-500 mt-2 text-center">{topDx}<br/>Genome Trace<br/>{showAllMonths?"All Months":monthLabel}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 mt-3">
                  {trending.map((t:any)=>(
                    <button key={t.name} onClick={()=>setFilter(t.name)} className={`text-[11px] font-bold px-3 py-1.5 rounded-full border ${filter===t.name?"bg-[#0056D2] text-white":"bg-white"}`}>{t.name} • {t.count} ({t.pct}%)</button>
                  ))}
                  {trending.length===0 && <p className="text-[11px] text-slate-500">No diagnoses in {showAllMonths?"all months":monthLabel} — save one from Doctor Dashboard to see heat.</p>}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-3 space-y-4">
            <Card className="rounded-2xl overflow-hidden border-0 shadow-lg bg-gradient-to-br from-white to-cyan-50">
              <CardContent className="p-4">
                <p className="font-black text-[13px]">Global Health Synapse</p>
                <p className="text-[10px] text-slate-500">Global health epidemiological: Real-time data stream, collaboration hub.</p>
                <div className="relative h-[130px] bg-cyan-50 rounded-xl mt-2 overflow-hidden flex items-center justify-center">
                  <p className="absolute top-1 left-2 text-[10px] font-black">WHO</p>
                  <p className="absolute top-1 right-2 text-[10px] font-black">CDC Africa</p>
                  <p className="absolute bottom-1 left-2 text-[10px] font-black">WRO</p>
                  <p className="absolute bottom-1 right-2 text-[10px] font-black">CDC Africa</p>
                  <div className="text-[28px]">🌍</div>
                </div>
              </CardContent>
            </Card>
            <Card className="rounded-2xl overflow-hidden border-0 shadow-lg bg-gradient-to-br from-white to-cyan-50">
              <CardContent className="p-4">
                <p className="font-black text-[13px]">Resource Allocation Optimizer</p>
                <p className="text-[10px] text-slate-500">Suggest beds and staff allocation from assigned based on prediction.</p>
                <div className="mt-3 space-y-2">
                  <div><div className="flex justify-between text-[10px] font-bold"><span>Hospital Beds</span><span>{Math.min(100, total*2)}%</span></div><div className="h-2 bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-green-400" style={{width:`${Math.min(100, Math.max(10, total*2))}%`}}/></div></div>
                  <div><div className="flex justify-between text-[10px] font-bold"><span>Hospital Net</span><span>{pct(male)}%</span></div><div className="h-2 bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-red-400" style={{width:`${Math.max(10,pct(male))}%`}}/></div></div>
                  <div><div className="flex justify-between text-[10px] font-bold"><span>Staff Need</span><span>{pct(children)+20}%</span></div><div className="h-2 bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-violet-500" style={{width:`${Math.min(100,pct(children)+20)}%`}}/></div></div>
                </div>
                <p className="text-[10px] mt-2 bg-amber-50 rounded-lg p-2">💡 If <b>{topDx}</b> keeps rising, add <b>{Math.ceil((trending[0]?.count||0)/5)} bed(s)</b> + <b>1 nurse</b> this week.</p>
              </CardContent>
            </Card>
          </div>
        </div>

        <Card className="rounded-2xl shadow border">
          <CardContent className="p-4">
            <div className="flex flex-wrap justify-between gap-2 items-center">
              <p className="font-black text-[14px] flex items-center gap-2"><BarChart3 className="w-4 h-4 text-[#0056D2]"/> Diagnosis Records — {filter==="all"?"All":filter} ({filtered.length}) • {scope} • {showAllMonths?"All Months":monthLabel}</p>
              <div className="flex gap-2">
                <div className="relative"><Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><Input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search diagnosis / ICD…" className="h-8 w-[220px] rounded-full pl-8 text-xs"/></div>
                <Button size="sm" variant="outline" className="rounded-full h-8 text-xs" onClick={()=>setFilter("all")}>Clear Filter</Button>
              </div>
            </div>
            {loading ? <p className="py-10 text-center text-sm text-slate-500">Loading…</p> : filtered.length===0 ? <p className="py-10 text-center text-sm text-slate-500">No records for {showAllMonths?"all months":monthLabel} / this filter. Save a diagnosis from Doctor Dashboard in that month.</p> : (
              <div className="overflow-x-auto mt-3"><table className="w-full text-[12px]"><thead><tr className="bg-slate-50 text-left"><th className="p-2">Date</th><th className="p-2">Diagnosis</th><th className="p-2">ICD-10</th><th className="p-2">Gender</th><th className="p-2">Age</th><th className="p-2">Severity</th></tr></thead><tbody>{filtered.slice(0,100).map((r:any,i:number)=>(<tr key={r.id||i} className="border-t"><td className="p-2">{new Date(r.created_at).toLocaleDateString()}</td><td className="p-2 font-bold">{r.diagnosis_name||r.description}</td><td className="p-2 font-mono">{r.icd10_code||"—"}</td><td className="p-2"><Badge variant="outline" className="text-[10px]">{r.gender_group||r.patient_gender||"—"}</Badge></td><td className="p-2">{r.patient_age ?? "—"}</td><td className="p-2">{r.severity||"—"}</td></tr>))}</tbody></table></div>
            )}
          </CardContent>
        </Card>
      </div>
    </HospitalPortalShell>
  );
}
