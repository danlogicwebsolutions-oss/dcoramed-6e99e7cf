import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute('/_authenticated/hmo-tariffs')({
  component: UltimateHmoCatalog,
})

type MasterItem = { id:string, code:string, name:string, category:'DIAGNOSIS'|'PROCEDURE'|'IMAGING'|'LAB'|'DRUG', dose_form:string|null, strength:string|null }

function UltimateHmoCatalog(){
  const { user } = useAuth();
  const [hospitalId,setHospitalId]=useState<string>("");
  const [hmos,setHmos]=useState<any[]>([]);
  const [selectedHMO,setSelectedHMO]=useState("AXA MANSARD");
  const [items,setItems]=useState<MasterItem[]>([]);
  const [basePrices,setBasePrices]=useState<Record<string,any>>({});
  const [hmoPrices,setHmoPrices]=useState<Record<string,any>>({});
  const [search,setSearch]=useState("");
  const [tab,setTab]=useState<'DIAGNOSIS'|'PROCEDURE'|'IMAGING'|'LAB'|'DRUG'>('DRUG');

  // HRMS FIX: Get hospital_id WITHOUT using useHospital() hook - directly from DB like HRMS
  useEffect(()=>{
    const getHospital = async ()=>{
      if(!user?.id) return;
      
      // 1. Try hospitals table where owner is user (hospital_admin owns hospital)
      let {data: owned} = await supabase.from("hospitals").select("id").eq("owner_user_id", user.id).limit(1).maybeSingle();
      if(owned?.id){ setHospitalId(owned.id); return; }
      
      // 2. Try hospital_staff where user_id = user.id
      let {data: staff} = await supabase.from("hospital_staff").select("hospital_id").eq("user_id", user.id).limit(1).maybeSingle();
      if(staff?.hospital_id){ setHospitalId(staff.hospital_id); return; }
      
      // 3. Fallback: first hospital in DB (for platform_admin)
      let {data: anyHosp} = await supabase.from("hospitals").select("id").limit(1).maybeSingle();
      if(anyHosp?.id) setHospitalId(anyHosp.id);
    };
    
    const getHmos = async ()=>{
      const {data} = await supabase.from("hmos").select("*").order("name");
      if(data && data.length > 0) setHmos(data);
      else setHmos([{id:'1', name:'AXA MANSARD'},{id:'2', name:'LEADWAY HEALTH'},{id:'3', name:'HYGEIA HMO'},{id:'4', name:'AVON HMO'},{id:'5', name:'NHIS'}]);
    };
    
    getHospital();
    getHmos();
  },[user?.id]);

  const load = async ()=>{
    if(!hospitalId) return;
    const {data: master} = await supabase.from('master_medical_items').select('id,code,name,category,dose_form,strength').eq('category',tab).order('name').limit(2000);
    const {data: base} = await supabase.from('hospital_catalog_items').select('master_item_id,price').eq('hospital_id', hospitalId);
    const {data: hmoTariff} = await supabase.from('hospital_hmo_catalog_items').select('master_item_id,price,hmo_name').eq('hospital_id', hospitalId).eq('hmo_name', selectedHMO);
    if(master) setItems(master as any);
    if(base){ const m:any={}; base.forEach((b:any)=>m[b.master_item_id]=b); setBasePrices(m); }
    if(hmoTariff){ const m:any={}; hmoTariff.forEach((h:any)=>m[h.master_item_id]=h); setHmoPrices(m); } else setHmoPrices({});
  };

  useEffect(()=>{ load(); },[hospitalId, tab, selectedHMO]);

  const filtered = useMemo(()=> items.filter(i=>{
    const q=search.toLowerCase();
    return !q || i.name.toLowerCase().includes(q) || i.code.toLowerCase().includes(q);
  }),[items,search]);

  const upsertHmoPrice = async (masterId:string, price:number)=>{
    if(!hospitalId || !price) return;
    const hmo = hmos.find(h=>h.name===selectedHMO);
    const base = basePrices[masterId]?.price || 0;
    await supabase.from('hospital_hmo_catalog_items').upsert({
      hospital_id: hospitalId,
      master_item_id: masterId,
      hmo_id: hmo?.id || null,
      hmo_name: selectedHMO,
      category: tab,
      price,
      base_price: base,
      is_active: true
    }, {onConflict:'hospital_id,master_item_id,hmo_name'});
    setHmoPrices(prev=>({...prev, [masterId]:{master_item_id:masterId, price, hmo_name:selectedHMO}}));
  };

  // NO ROLE CHECK - Like HRMS - ANY hospital_admin can open!
  return (
    <div className="min-h-screen bg-[#f6f8fb] -m-6 p-4">
      <div className="bg-gradient-to-br from-[#0f766e] via-[#115e59] to-[#042f2e] text-white rounded-[24px] p-6 shadow-2xl">
        <h1 className="font-black text-[20px]">🏥 ULTIMATE HMO TARIFF • {selectedHMO}</h1>
        <p className="text-[11px] text-teal-200/80 uppercase mt-1">Hospital {hospitalId ? hospitalId.slice(0,8) : 'loading...'} • User: {user?.email} • Fixed for hospital_admin</p>
        <div className="grid md:grid-cols-4 gap-3 mt-6">
          <select value={selectedHMO} onChange={e=>setSelectedHMO(e.target.value)} className="bg-white text-slate-900 px-4 py-3.5 rounded-full text-[13px] font-black">{hmos.map((h:any)=><option key={h.id} value={h.name}>{h.name}</option>)}</select>
          <div className="flex gap-2 col-span-2">{['DIAGNOSIS','PROCEDURE','IMAGING','LAB','DRUG'].map((c:any)=>(<button key={c} onClick={()=>setTab(c as any)} className={`px-3 py-2.5 rounded-full text-[11px] font-black ${tab===c?"bg-white text-teal-800":"bg-white/10 text-white/70 border border-white/20"}`}>{c}</button>))}</div>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search..." className="bg-white/10 border border-white/20 rounded-full px-5 py-3.5 text-[12px] placeholder:text-white/40 outline-none focus:bg-white focus:text-slate-800"/>
        </div>
      </div>

      <div className="bg-white rounded-[20px] border overflow-hidden mt-5">
        <div className="p-4 border-b bg-slate-50/50 flex justify-between"><h3 className="font-black text-[13px]">{selectedHMO} • {tab} • {filtered.length} items • Hospital: {hospitalId.slice(0,8)}</h3><span className="text-[10px] bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full font-bold">● {Object.keys(hmoPrices).length} priced</span></div>
        <div className="divide-y max-h-[70vh] overflow-auto">
          {filtered.length === 0 && <div className="p-10 text-center text-sm">Loading {tab}... or no data. HospitalId: {hospitalId || 'Not found yet - check hospitals table'}</div>}
          {filtered.map(item=>{
            const base = basePrices[item.id];
            const hmo = hmoPrices[item.id];
            return (
              <div key={item.id} className="flex items-center justify-between p-3 hover:bg-slate-50">
                <div><div className="flex items-center gap-2"><span className="font-medium text-sm">{item.name}</span></div><span className="text-[11px] text-muted-foreground">{item.code} • Base: {base?`₦${base.price.toLocaleString()}`:"Not set"}</span></div>
                <div className="flex items-center gap-2"><span className="text-[10px] font-black text-teal-700">{selectedHMO.split(" ")[0]}</span><input type="number" className={`w-28 h-9 text-sm font-black rounded-full border-2 px-3 ${hmo?"border-emerald-500 bg-emerald-50":"border-slate-200"}`} placeholder="Price" defaultValue={hmo?.price||''} onBlur={e=>upsertHmoPrice(item.id, parseFloat(e.target.value)||0)}/></div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
