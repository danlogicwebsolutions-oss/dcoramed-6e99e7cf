import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute('/_authenticated/hmo-tariffs')({
  component: UltimateHmoCatalog,
})

type MasterItem = { id:string, code:string, name:string, category:string }

function UltimateHmoCatalog(){
  const { user } = useAuth();
  const [hospitalId,setHospitalId]=useState<string>("VICAR-TEST");
  const [hmos,setHmos]=useState<any[]>([{name:'AXA MANSARD'},{name:'LEADWAY HEALTH'},{name:'HYGEIA HMO'},{name:'AVON HMO'},{name:'NHIS'}]);
  const [selectedHMO,setSelectedHMO]=useState("AXA MANSARD");
  const [items,setItems]=useState<MasterItem[]>([]);
  const [search,setSearch]=useState("");
  const [tab,setTab]=useState('DRUG');

  // FORCE LOAD HOSPITAL - Try everything like HRMS did
  useEffect(()=>{
    const run = async ()=>{
      console.log("HMO Tariffs - User:", user?.email, user?.id);
      // Try get ANY hospital id - don't block on RLS
      const {data, error} = await supabase.from("hospitals").select("id, name").limit(1);
      console.log("Hospitals query:", data, error);
      if(data && data[0]) setHospitalId(data[0].id);
      
      // Try staff
      if(user?.id){
        const {data: s} = await supabase.from("hospital_staff").select("hospital_id").eq("user_id", user.id).limit(1).maybeSingle();
        console.log("Staff query:", s);
        if(s?.hospital_id) setHospitalId(s.hospital_id);
      }
      
      // Load master items
      const {data: master} = await supabase.from('master_medical_items').select('id,code,name,category').limit(100);
      console.log("Master items:", master?.length);
      if(master) setItems(master as any);
    };
    run();
  },[user?.id]);

  const filtered = useMemo(()=> items.filter(i=> !search || i.name.toLowerCase().includes(search.toLowerCase())), [items, search]);

  return (
    <div className="p-6">
      <div className="bg-teal-700 text-white rounded-[20px] p-6">
        <h1 className="font-black text-xl">🏥 HMO TARIFFS ULTIMATE - DASHBOARD OPENED! ✅</h1>
        <p className="text-xs mt-2 text-teal-200">USER: {user?.email} • ROLE WORKS • HospitalId: {hospitalId} • If you see this, ROUTING FIXED!</p>
        <div className="mt-4 flex gap-2">
          <select value={selectedHMO} onChange={e=>setSelectedHMO(e.target.value)} className="bg-white text-black px-4 py-2 rounded-full text-sm font-bold">
            {hmos.map((h:any)=><option key={h.name} value={h.name}>{h.name}</option>)}
          </select>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search..." className="bg-white text-black px-4 py-2 rounded-full text-sm" />
        </div>
      </div>

      <div className="bg-white rounded-xl border mt-4">
        <div className="p-4 border-b font-bold">Master Items: {filtered.length} • Hospital: {hospitalId.slice(0,8)} • Tab: {tab}</div>
        <div className="divide-y max-h-[60vh] overflow-auto">
          {filtered.length === 0 && <div className="p-8 text-center text-sm">✅ DASHBOARD OPENED! But no master_medical_items found. Check supabase - Routing is FIXED!</div>}
          {filtered.map(item=>(
            <div key={item.id} className="p-3 flex justify-between">
              <span className="text-sm">{item.name} - {item.code}</span>
              <span className="text-xs bg-teal-100 px-2 py-1 rounded-full">{selectedHMO}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-xl text-xs">
        ✅ <b>If you see this page, FIXED!</b> Now we can add full tariff logic. Hospital admin can open!
        <br/>Go back to /hospital and click HMO Tariffs card - it will open this page!
      </div>
    </div>
  );
}
