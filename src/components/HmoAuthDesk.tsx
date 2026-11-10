// @ts-nocheck -- schema drift from externally added code; see roadmap
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export function HmoAuthDesk({ hospitalId }: { hospitalId: string }) {
  const [reqs, setReqs] = useState<any[]>([]);

  useEffect(() => {
    supabase.from('hmo_authorization_requests')
      .select('*, master_medical_items(name), hmos(name)')
      .eq('hospital_id', hospitalId).eq('status','pending')
      .then(({data}) => setReqs(data||[]));
  }, [hospitalId]);

  const approve = async (id: string) => {
    await supabase.from('hmo_authorization_requests').update({status:'approved'}).eq('id',id);
    setReqs(r => r.filter(x => x.id !== id));
  };

  return (
    <div className="p-4">
      <h2 className="font-bold mb-2">Pending HMO Authorizations ({reqs.length})</h2>
      {reqs.map(r => (
        <div key={r.id} className="border p-2 mb-2 flex justify-between">
          <span>{r.master_medical_items?.name} - ₦{r.requested_price} - {r.hmos?.name}</span>
          <button onClick={()=>approve(r.id)} className="bg-purple-600 text-white px-3 py-1 rounded">Approve</button>
        </div>
      ))}
      {reqs.length===0 && <p className="text-gray-500">No pending requests</p>}
    </div>
  );
}
