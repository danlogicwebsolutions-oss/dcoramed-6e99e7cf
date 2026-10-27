import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState, useMemo } from "react";
import { createClient } from "@supabase/supabase-js";

export const Route = createFileRoute('/_authenticated/hmo-tariffs')({
  component: UltimateHmoCatalog,
})

const supabase = createClient(import.meta.env.VITE_SUPABASE_URL!, import.meta.env.VITE_SUPABASE_ANON_KEY!);

type MasterItem = { id:string, code:string, name:string, category:'DIAGNOSIS'|'PROCEDURE'|'IMAGING'|'LAB'|'DRUG', dose_form:string|null, strength:string|null }
type HospitalItem = { master_item_id:string, price:number }
type HmoPrice = { master_item_id:string, price:number, hmo_name:string }

function UltimateHmoCatalog(){
  const [hospitalId,setHospitalId]=useState<string>("");
  const [hmos,setHmos]=useState<any[]>([]);
  const [selectedHMO,setSelectedHMO]=useState("AXA MANSARD");
  const [items,setItems]=useState<MasterItem[]>([]);
  const [basePrices,setBasePrices]=useState<Record<string,HospitalItem>>({});
  const [hmoPrices,setHmoPrices]=useState<Record<string,HmoPrice>>({});
  const [search,setSearch]=useState("");
  const [tab,setTab]=useState<'DIAGNOSIS'|'PROCEDURE'|'IMAGING'|'LAB'|'DRUG'>('DRUG');
  const [showUpload,setShowUpload]=useState(false);
  const [bulkPercent,setBulkPercent]=useState(15);
  const [patients,setPatients]=useState<any[]>([]);

  // Get hospital_id from hospital_staff (first)
  useEffect(()=>{
    const init = async ()=>{
      const {data: staff} = await supabase.from("hospital_staff").select("hospital_id").limit(1).single();
      if(staff?.hospital_id) setHospitalId(staff.hospital_id);
      const {data: hmoList} = await supabase.from("hmos").select("*").order("name");
      if(hmoList) setHmos(hmoList);
    };
    init();
  },[]);

  const load = async ()=>{
    if(!hospitalId) return;
    const {data: master} = await supabase.from('master_medical_items').select('id,code,name,category,dose_form,strength').eq('category',tab).order('name').limit(2000);
    const {data: base} = await supabase.from('hospital_catalog_items').select('master_item_id,price').eq('hospital_id', hospitalId);
    const {data: hmoTariff} = await supabase.from('hospital_hmo_catalog_items').select('master_item_id,price,hmo_name').eq('hospital_id', hospitalId).eq('hmo_name', selectedHMO);
    const {data: hmoPatients} = await supabase.from('patients').select('id,full_name,hmo_name,enrolee_id').eq('hmo_name', selectedHMO).eq('hospital_id', hospitalId).limit(10);
    
    if(master) setItems(master as any);
    if(base){ const m:any={}; base.forEach((b:any)=>m[b.master_item_id]=b); setBasePrices(m); }
    if(hmoTariff){ const m:any={}; hmoTariff.forEach((h:any)=>m[h.master_item_id]=h); setHmoPrices(m); } else setHmoPrices({});
    if(hmoPatients) setPatients(hmoPatients);
  };

  useEffect(()=>{ load(); },[hospitalId, tab, selectedHMO]);

  const filtered = useMemo(()=> items.filter(i=>{
    const q=search.toLowerCase();
    return !q || i.name.toLowerCase().includes(q) || i.code.toLowerCase().includes(q) || (i.dose_form&&i.dose_form.toLowerCase().includes(q)) || (i.strength&&i.strength.toLowerCase().includes(q));
  }),[items,search]);

  const upsertHmoPrice = async (masterId:string, price:number)=>{
    if(!hospitalId) return;
    const hmo = hmos.find(h=>h.name===selectedHMO);
    const base = basePrices[masterId]?.price || 0;
    await supabase.from('hospital_hmo_catalog_items').upsert({
      hospital_id: hospitalId,
      master_item_id: masterId,
      hmo_id: hmo?.id,
      hmo_name: selectedHMO,
      category: tab,
      price,
      base_price: base,
      is_active: true,
      effective_date: new Date().toISOString().split('T')[0]
    }, {onConflict:'hospital_id,master_item_id,hmo_name'});
    setHmoPrices(prev=>({...prev, [masterId]:{master_item_id:masterId, price, hmo_name:selectedHMO}}));
  };

  const bulkIncrease = async ()=>{
    for(const item of filtered){
      const current = hmoPrices[item.id]?.price || basePrices[item.id]?.price || 0;
      if(current>0){
        const newPrice = Math.round(current * (1+bulkPercent/100));
        await upsertHmoPrice(item.id, newPrice);
      }
    }
    alert(`✅ ${filtered.length} ${tab} items for ${selectedHMO} increased by +${bulkPercent}%`);
    load();
  };

  const handleCSVUpload = (e:any)=>{
    const file = e.target.files[0];
    if(!file) return;
    const reader = new FileReader();
    reader.onload = async (ev)=>{
      const text = ev.target?.result as string;
      const lines = text.split("\n").slice(1);
      let count=0;
      for(const line of lines){
        if(!line.trim()) continue;
        const parts = line.split(",").map(s=>s.replace(/"/g,"").trim());
        const [code, priceStr] = parts;
        if(!code || !priceStr) continue;
        const price = Number(priceStr);
        const master = items.find(i=> i.code.toLowerCase()===code.toLowerCase()) || filtered.find(i=> i.name.toLowerCase().includes(code.toLowerCase()));
        if(master && price>0){ await upsertHmoPrice(master.id, price); count++; }
      }
      alert(`✅ Imported ${count} prices for ${selectedHMO} from CSV`);
      load();
    };
    reader.readAsText(file);
  };

  const hmoCount = hmos.length;
  const pricedCount = Object.keys(hmoPrices).length;
  const baseAvg = filtered.length? Math.round(filtered.reduce((a,i)=> a + (basePrices[i.id]?.price||0),0)/filtered.length):0;
  const hmoAvg = filtered.length? Math.round(filtered.reduce((a,i)=> a + (hmoPrices[i.id]?.price||0),0)/filtered.length):0;

  return (
    <div className="min-h-screen bg-[#f6f8fb] -m-6 p-4">
      <div className="bg-gradient-to-br from-[#0f766e] via-[#115e59] to-[#042f2e] text-white rounded-[24px] p-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-white/5 rounded-full blur-3xl -mr-20 -mt-20"></div>
        <div className="relative">
          <div className="flex flex-wrap justify-between gap-4">
            <div><h1 className="font-black text-[20px]">🏥 ULTIMATE HMO TARIFF • {selectedHMO}</h1><p className="text-[11px] text-teal-200/80 uppercase">Built on master_medical_items + hospital_catalog_items + NEW HMO layer • Leadway ≠ AXA</p><div className="mt-3 flex flex-wrap gap-2"><span className="bg-white/10 border border-white/20 px-3 py-1.5 rounded-full text-[10px]">🏥 Hospital {hospitalId.slice(0,8)} • Base Avg ₦{baseAvg.toLocaleString()}</span><span className="bg-emerald-400 text-slate-900 px-3 py-1.5 rounded-full text-[10px] font-black">● {selectedHMO} • {pricedCount}/{filtered.length} priced • Avg ₦{hmoAvg.toLocaleString()}</span><span className="bg-white/10 border border-white/20 px-3 py-1.5 rounded-full text-[10px]">👥 {patients.length} {selectedHMO} patients use this tariff</span></div></div>
            <div className="flex gap-2"><button onClick={()=>setShowUpload(!showUpload)} className="bg-white/10 border border-white/20 px-4 py-2.5 rounded-full text-[11px] font-bold">📤 Upload {selectedHMO} CSV</button><button onClick={bulkIncrease} className="bg-white text-teal-800 px-5 py-2.5 rounded-full text-[12px] font-black">+{bulkPercent}% to {tab}</button></div>
          </div>
          <div className="grid md:grid-cols-5 gap-3 mt-6">
            <select value={selectedHMO} onChange={e=>setSelectedHMO(e.target.value)} className="bg-white text-slate-900 px-4 py-3.5 rounded-full text-[13px] font-black outline-none shadow-lg">{hmos.map(h=><option key={h.id} value={h.name}>{h.name}</option>)}</select>
            <div className="flex gap-2 col-span-2">{['DIAGNOSIS','PROCEDURE','IMAGING','LAB','DRUG'].map((c:any)=>(<button key={c} onClick={()=>setTab(c)} className={`px-3 py-2.5 rounded-full text-[11px] font-black ${tab===c?"bg-white text-teal-800":"bg-white/10 text-white/70 border border-white/20"}`}>{c}</button>))}</div>
            <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Filter list... name, code, 500mg, Tablet..." className="bg-white/10 border border-white/20 rounded-full px-5 py-3.5 text-[12px] placeholder:text-white/40 outline-none focus:bg-white focus:text-slate-800"/>
            <div className="bg-white/10 border border-white/20 rounded-full px-3 py-2 flex items-center gap-2"><span className="text-[10px]">Bulk</span><input type="range" min="1" max="50" value={bulkPercent} onChange={e=>setBulkPercent(Number(e.target.value))} className="flex-1"/><span className="text-[11px] font-black">+{bulkPercent}%</span></div>
          </div>
          {showUpload && (<div className="mt-4 bg-white/10 border border-white/20 rounded-[16px] p-4"><p className="text-[11px] font-bold">Upload Agreed Tariff for {selectedHMO} - CSV format: Code, Price (e.g. AMOX-500, 2500)</p><input type="file" accept=".csv" onChange={handleCSVUpload} className="mt-2 block w-full text-[11px] file:bg-white file:text-teal-800 file:border-0 file:px-4 file:py-2 file:rounded-full file:font-black"/><p className="text-[10px] text-white/50 mt-2">System matches Code to master_medical_items and saves price for {selectedHMO} only. Leadway file will NOT affect AXA.</p></div>)}
        </div>
      </div>

      <div className="bg-white rounded-[20px] border overflow-hidden mt-5 shadow-sm">
        <div className="p-4 border-b flex justify-between items-center bg-slate-50/50"><h3 className="font-black text-[13px]">{selectedHMO} Tariff • {tab} • {filtered.length} items • Base vs HMO Price</h3><div className="flex gap-2 text-[10px]"><span className="bg-slate-100 border px-2 py-1 rounded-full">Base = hospital_catalog_items</span><span className="bg-emerald-100 border border-emerald-200 text-emerald-700 px-2 py-1 rounded-full font-bold">HMO Price = hospital_hmo_catalog_items</span></div></div>
        <div className="border rounded-lg divide-y max-h-[70vh] overflow-auto">
          {filtered.map(item=>{
            const base = basePrices[item.id];
            const hmo = hmoPrices[item.id];
            const isDiff = hmo && base && hmo.price !== base.price;
            return (
              <div key={item.id} className="flex items-center justify-between p-3 hover:bg-muted/50 group">
                <div className="flex flex-col gap-1 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm">{item.name}</span>
                    {item.dose_form && <span className="text-[10px] border px-1.5 py-0.5 rounded bg-slate-50">{item.dose_form}</span>}
                    {item.strength && <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">{item.strength}</span>}
                    {isDiff && <span className="text-[9px] bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded-full font-black">HMO DIFF</span>}
                  </div>
                  <span className="text-[11px] text-muted-foreground">{item.code} • {item.category} • Base: {base?`₦${base.price.toLocaleString()}`:"Not set"}</span>
                  {patients.length>0 && <span className="text-[10px] text-indigo-600">→ {patients.length} {selectedHMO} patients will be billed with this HMO price</span>}
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right"><p className="text-[10px] text-slate-400">Base</p><p className="text-[12px] font-bold">₦{base?.price?.toLocaleString()||"—"}</p></div>
                  <div className="h-8 w-px bg-slate-200"></div>
                  <div className="flex items-center gap-2"><span className="text-[11px] font-black text-teal-700">{selectedHMO.split(" ")[0]}</span><span className="text-xs">₦</span><input type="number" className={`w-24 h-8 text-sm font-black rounded-full border-2 px-3 ${hmo?"border-emerald-500 bg-emerald-50":"border-slate-200"}`} placeholder="HMO Price" defaultValue={hmo?.price||''} onBlur={e=>upsertHmoPrice(item.id, parseFloat(e.target.value)||0)}/></div>
                </div>
              </div>
            );
          })}
          {filtered.length===0 && <div className="p-8 text-center text-sm text-muted-foreground">No items in {tab} • Search: {search}</div>}
        </div>
        <div className="p-3 bg-slate-50 border-t text-[11px] flex justify-between"><span>{filtered.length} items • {tab} • {pricedCount} have {selectedHMO} price</span><span className="font-bold">Hospital: {hospitalId.slice(0,8)} • HMO: {selectedHMO} • Leadway patient will use Leadway price, AXA uses AXA price - NEVER mixed!</span></div>
      </div>

      <div className="bg-indigo-50 border border-indigo-200 rounded-[20px] p-5 mt-5">
        <h4 className="font-black text-[13px] text-indigo-900">🔗 CONNECTED TO PATIENT & BILLING - How Reception → Billing Uses This</h4>
        <div className="grid md:grid-cols-3 gap-4 mt-4">
          <div className="bg-white rounded-[12px] p-4 border shadow-sm"><p className="text-[11px] font-black">1. Reception Creates HMO Patient</p><pre className="text-[10px] bg-slate-900 text-white p-2 rounded mt-2 overflow-x-auto">{`await supabase.from('patients').insert({
  full_name: "John Doe",
  hospital_id: "${hospitalId.slice(0,8)}",
  hmo_name: "${selectedHMO}",
  hmo_id: "${hmos.find(h=>h.name===selectedHMO)?.id||''}",
  enrolee_id: "ENR-12345",
  insurance_type: "HMO"
})`}</pre></div>
          <div className="bg-white rounded-[12px] p-4 border shadow-sm"><p className="text-[11px] font-black">2. Billing Fetches HMO-Specific Price</p><pre className="text-[10px] bg-slate-900 text-emerald-300 p-2 rounded mt-2 overflow-x-auto">{`// Leadway patient = Leadway price!
// AXA patient = AXA price!
const {data} = await supabase
  .from('hospital_hmo_catalog_items')
  .select('price')
  .eq('hospital_id', patient.hospital_id)
  .eq('hmo_name', patient.hmo_name) // LEADWAY HEALTH
  .eq('master_item_id', itemId)
  .single();

const price = data?.price || basePrice;`}</pre></div>
          <div className="bg-white rounded-[12px] p-4 border shadow-sm"><p className="text-[11px] font-black">3. Result - Same Drug, Different Price</p><div className="text-[11px] mt-2 space-y-1"><p>💊 Amoxicillin 500mg:</p><p>Base: ₦2,500</p><p className="font-black text-emerald-700">AXA MANSARD: ₦2,000 (from this page)</p><p className="font-black text-indigo-700">LEADWAY: ₦2,800 (from this page)</p><p className="font-black text-amber-700">NHIS: ₦1,200 (from this page)</p><p className="text-[10px] text-slate-500 mt-2">Each HMO patient auto billed with their HMO's agreed tariff!</p></div></div>
        </div>
      </div>
    </div>
  );
}
