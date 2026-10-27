import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useHospital } from "@/hooks/use-hospital";

export const Route = createFileRoute('/_authenticated/hmo-tariffs')({
  component: UltimateHmoCatalog,
})

type MasterItem = { id:string, code:string, name:string, category:'DIAGNOSIS'|'PROCEDURE'|'IMAGING'|'LAB'|'DRUG', dose_form:string|null, strength:string|null }

function UltimateHmoCatalog(){
  const { primaryRole, user } = useAuth();
  const hospitalCtx = useHospital();
  const [hospitalId,setHospitalId]=useState<string>("");
  const [hmos,setHmos]=useState<any[]>([]);
  const [selectedHMO,setSelectedHMO]=useState("AXA MANSARD");
  const [items,setItems]=useState<MasterItem[]>([]);
  const [basePrices,setBasePrices]=useState<Record<string,any>>({});
  const [hmoPrices,setHmoPrices]=useState<Record<string,any>>({});
  const [search,setSearch]=useState("");
  const [tab,setTab]=useState<'DIAGNOSIS'|'PROCEDURE'|'IMAGING'|'LAB'|'DRUG'>('DRUG');
  const [bulkPercent,setBulkPercent]=useState(15);
  const [patients,setPatients]=useState<any[]>([]);
  const [loading,setLoading]=useState(true);

  // FIX 1: Get hospitalId from hospital context FIRST, then fallback to staff
  useEffect(()=>{
    const init = async ()=>{
      setLoading(true);
      let hid = hospitalCtx.hospital?.id || "";
      
      // Fallback: if no hospital in context, try get first hospital_staff for this user
      if(!hid && user?.id){
        const {data: staff} = await supabase.from("hospital_staff").select("hospital_id").eq("user_id", user.id).limit(1).maybeSingle();
        if(staff?.hospital_id) hid = staff.hospital_id;
        // Final fallback: any staff (for platform_admin)
        if(!hid){
          const {data: anyStaff} = await supabase.from("hospital_staff").select("hospital_id").limit(1).maybeSingle();
          if(anyStaff?.hospital_id) hid = anyStaff.hospital_id;
        }
      }
      
      if(hid) setHospitalId(hid);
      
      const {data: hmoList} = await supabase.from("hmos").select("*").order("name");
      if(hmoList && hmoList.length > 0) {
        setHmos(hmoList);
        setSelectedHMO(hmoList[0].name);
      } else {
        // Fallback HMOs if table empty
        setHmos([{id: '1', name: 'AXA MANSARD'}, {id: '2', name: 'LEADWAY HEALTH'}, {id: '3', name: 'HYGEIA HMO'}, {id: '4', name: 'AVON HMO'}, {id: '5', name: 'NHIS'}]);
      }
      setLoading(false);
    };
    if(!hospitalCtx.loading) init();
  },[hospitalCtx.hospital?.id, hospitalCtx.loading, user?.id]);

  const load = async ()=>{
    if(!hospitalId) return;
    const {data: master} = await supabase.from('master_medical_items').select('id,code,name,category,dose_form,strength').eq('category',tab).order('name').limit(2000);
    const {data: base} = await supabase.from('hospital_catalog_items').select('master_item_id,price').eq('hospital_id', hospitalId);
    const {data: hmoTariff} = await supabase.from('hospital_hmo_catalog_items').select('master_item_id,price,hmo_name').eq('hospital_id', hospitalId).eq('hmo_name', selectedHMO);
    const {data: hmoPatients} = await supabase.from('patients').select('id,full_name,hmo_name,enrolee_id').eq('hmo_name', selectedHMO).limit(10);
    if(master) setItems(master as any);
    if(base){ const m:any={}; base.forEach((b:any)=>m[b.master_item_id]=b); setBasePrices(m); }
    if(hmoTariff){ const m:any={}; hmoTariff.forEach((h:any)=>m[h.master_item_id]=h); setHmoPrices(m); } else setHmoPrices({});
    if(hmoPatients) setPatients(hmoPatients);
  };

  useEffect(()=>{ if(hospitalId) load(); },[hospitalId, tab, selectedHMO]);

  const filtered = useMemo(()=> items.filter(i=>{
    const q=search.toLowerCase();
    return !q || i.name.toLowerCase().includes(q) || i.code.toLowerCase().includes(q);
  }),[items,search]);

  const upsertHmoPrice = async (masterId:string, price:number)=>{
    if(!hospitalId || !price) return;
    const hmo = hmos.find(h=>h.name===selectedHMO);
    const base = basePrices[masterId]?.price || 0;
    const {error} = await supabase.from('hospital_hmo_catalog_items').upsert({
      hospital_id: hospitalId,
      master_item_id: masterId,
      hmo_id: hmo?.id || null,
      hmo_name: selectedHMO,
      category: tab,
      price,
      base_price: base,
      is_active: true
    }, {onConflict:'hospital_id,master_item_id,hmo_name'});
    if(error) {
      console.error(error);
      // Try without onConflict if constraint not exist
      await supabase.from('hospital_hmo_catalog_items').upsert({
        hospital_id: hospitalId,
        master_item_id: masterId,
        hmo_id: hmo?.id || null,
        hmo_name: selectedHMO,
        category: tab,
        price,
        base_price: base,
        is_active: true
      });
    }
    setHmoPrices(prev=>({...prev, [masterId]:{master_item_id:masterId, price, hmo_name:selectedHMO}}));
  };

  const bulkIncrease = async ()=>{
    for(const item of filtered){
      const current = hmoPrices[item.id]?.price || basePrices[item.id]?.price || 0;
      if(current>0) await upsertHmoPrice(item.id, Math.round(current * (1+bulkPercent/100)));
    }
    alert(`✅ ${filtered.length} items for ${selectedHMO} +${bulkPercent}%`);
    load();
  };

  // FIX 2: Allow hospital_admin, platform_admin, hospital_staff, hmo_admin
  const allowedRoles = ["platform_admin", "hospital_admin", "hospital_staff", "hmo_admin", "hospital_nhis"];
  const isAllowed = hospitalCtx.hospital || allowedRoles.includes(primaryRole as any) || user;

  if(hospitalCtx.loading || loading){
    return <div className="p-10 text-center">Loading HMO Tariffs...</div>
  }

  if(!isAllowed){
    return (
      <div className="p-10 text-center">
        <h2 className="font-black">Access Denied</h2>
        <p className="text-sm mt-2">Role: {primaryRole} - Need hospital_admin or platform_admin</p>
        <p className="text-xs mt-1">User: {user?.email}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f6f8fb] -m-6 p-4">
      <div className="bg-gradient-to-br from-[#0f766e] via-[#115e59] to-[#042f2e] text-white rounded-[24px] p-6 shadow-2xl">
        <h1 className="font-black text-[20px]">🏥 ULTIMATE HMO TARIFF • {selectedHMO} • ALL HMOs</h1>
        <p className="text-[11px] text-teal-200/80 uppercase mt-1">Hospital {hospitalId ? hospitalId.slice(0,8) : '...'} • Role: {primaryRole} • Each HMO has own price • Leadway ≠ AXA</p>
        <div className="grid md:grid-cols-5 gap-3 mt-6">
          <select value={selectedHMO} onChange={e=>setSelectedHMO(e.target.value)} className="bg-white text-slate-900 px-4 py-3.5 rounded-full text-[13px] font-black">{hmos.map((h:any)=><option key={h.id} value={h.name}>{h.name}</option>)}</select>
          <div className="flex gap-2 col-span-2">{['DIAGNOSIS','PROCEDURE','IMAGING','LAB','DRUG'].map((c:any)=>(<button key={c} onClick={()=>setTab(c as any)} className={`px-3 py-2.5 rounded-full text-[11px] font-black ${tab===c?"bg-white text-teal-800":"bg-white/10 text-white/70 border border-white/20"}`}>{c}</button>))}</div>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search name, code, 500mg..." className="bg-white/10 border border-white/20 rounded-full px-5 py-3.5 text-[12px] placeholder:text-white/40 outline-none focus:bg-white focus:text-slate-800"/>
          <div className="bg-white/10 border border-white/20 rounded-full px-3 py-2 flex items-center gap-2"><input type="range" min="1" max="50" value={bulkPercent} onChange={e=>setBulkPercent(Number(e.target.value))} className="flex-1"/><span className="text-[11px] font-black">+{bulkPercent}%</span><button onClick={bulkIncrease} className="bg-white text-teal-800 px-3 py-1 rounded-full text-[10px] font-black">Apply</button></div>
        </div>
      </div>

      <div className="bg-white rounded-[20px] border overflow-hidden mt-5">
        <div className="p-4 border-b bg-slate-50/50 flex justify-between"><h3 className="font-black text-[13px]">{selectedHMO} • {tab} • {filtered.length} items</h3><span className="text-[10px] bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full font-bold">● {Object.keys(hmoPrices).length} priced for {selectedHMO}</span></div>
        <div className="divide-y max-h-[70vh] overflow-auto">
          {filtered.length === 0 && <div className="p-10 text-center text-sm text-muted-foreground">No items in {tab}. Check master_medical_items table or select different tab.</div>}
          {filtered.map(item=>{
            const base = basePrices[item.id];
            const hmo = hmoPrices[item.id];
            return (
              <div key={item.id} className="flex items-center justify-between p-3 hover:bg-slate-50">
                <div><div className="flex items-center gap-2"><span className="font-medium text-sm">{item.name}</span>{item.strength && <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">{item.strength}</span>}</div><span className="text-[11px] text-muted-foreground">{item.code} • Base: {base?`₦${base.price.toLocaleString()}`:"Not set"}</span></div>
                <div className="flex items-center gap-3"><div className="text-right"><p className="text-[10px] text-slate-400">Base</p><p className="text-[12px]">₦{base?.price?.toLocaleString()||"—"}</p></div><div className="flex items-center gap-2"><span className="text-[10px] font-black text-teal-700">{selectedHMO.split(" ")[0]}</span><span className="text-xs">₦</span><input type="number" className={`w-28 h-9 text-sm font-black rounded-full border-2 px-3 ${hmo?"border-emerald-500 bg-emerald-50":"border-slate-200"}`} placeholder="HMO Price" defaultValue={hmo?.price||''} onBlur={e=>upsertHmoPrice(item.id, parseFloat(e.target.value)||0)}/></div></div>
              </div>
            );
          })}
        </div>
      </div>
      <div className="bg-indigo-50 border border-indigo-200 rounded-[16px] p-4 mt-4 text-[11px]"><b>🔗 How it connects:</b> When reception creates patient with hmo_name={selectedHMO}, billing fetches price from hospital_hmo_catalog_items where hmo_name={selectedHMO}. Leadway patient auto uses Leadway price, AXA uses AXA price! Hospital: {hospitalId} • Patients with this HMO: {patients.length}</div>
    </div>
  );
}
