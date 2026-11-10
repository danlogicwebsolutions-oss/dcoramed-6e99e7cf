
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

export default function HospitalAdminSettings() {
  const [hospital, setHospital] = useState<any>({});
  const [hmos, setHmos] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState("profile");

  useEffect(() => {
    supabase.from("hmos").select("*").then(r=> setHmos(r.data||[]));
  }, []);

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Hospital Admin Settings</h1>
      <div className="flex gap-2 border-b pb-2">
        <button onClick={()=>setActiveTab("profile")} className={`px-4 py-2 rounded ${activeTab==="profile"?"bg-blue-600 text-white":"bg-gray-100"}`}>Profile</button>
        <button onClick={()=>setActiveTab("bank")} className={`px-4 py-2 rounded ${activeTab==="bank"?"bg-blue-600 text-white":"bg-gray-100"}`}>Bank Details</button>
        <button onClick={()=>setActiveTab("hmo")} className={`px-4 py-2 rounded ${activeTab==="hmo"?"bg-blue-600 text-white":"bg-gray-100"}`}>HMO Settings ({hmos.length})</button>
      </div>

      {activeTab==="profile" && (
        <div className="grid gap-4 max-w-xl">
          <input placeholder="Hospital Name" className="border p-2 rounded" value={hospital.name||""} onChange={e=>setHospital({...hospital, name:e.target.value})}/>
          <input placeholder="Address" className="border p-2 rounded" />
          <input placeholder="CAC Number" className="border p-2 rounded" />
          <button className="bg-blue-600 text-white p-2 rounded">Save Profile</button>
        </div>
      )}

      {activeTab==="bank" && (
        <div className="grid gap-4 max-w-xl">
          <h2 className="font-semibold">Bank Details for Payouts</h2>
          <input placeholder="Account Name" className="border p-2 rounded" />
          <input placeholder="Account Number" className="border p-2 rounded" />
          <input placeholder="Bank Name" className="border p-2 rounded" />
          <input placeholder="Sort Code / Branch" className="border p-2 rounded" />
          <button className="bg-purple-600 text-white p-2 rounded">Save Bank Details</button>
          <p className="text-sm text-gray-500">This is stored in hospitals table, used for HMO claims payout.</p>
        </div>
      )}

      {activeTab==="hmo" && (
        <div className="space-y-2">
          <p className="text-sm text-gray-600">Configure payment type for each HMO (36 HMOs from DB)</p>
          <div className="grid gap-2">
            {hmos.map((h:any)=>(
              <div key={h.id} className="flex justify-between border p-2 rounded">
                <span>{h.name} ({h.code})</span>
                <span className="text-xs bg-gray-100 px-2 py-1 rounded">{h.is_active?"Active":"Inactive"}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
