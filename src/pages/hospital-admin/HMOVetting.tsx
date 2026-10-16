
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
export default function HMOVetting(){
  const [a,setA]=useState<any[]>([]);
  useEffect(()=>{supabase.from("hmo_authorizations").select("*, patients(name), hmos(name)").then(r=>setA(r.data||[]))},[]);
  return (<div className="p-6"><h1 className="text-2xl font-bold">HMO Vetting</h1><table className="w-full text-sm mt-4 border"><thead className="bg-gray-50"><tr><th className="p-2">Patient</th><th>HMO</th><th>Status</th></tr></thead><tbody>{a.map((x:any)=><tr key={x.id} className="border-t"><td className="p-2">{x.patients?.name}</td><td className="p-2">{x.hmos?.name}</td><td className="p-2">{x.status}</td></tr>)}</tbody></table></div>)
}
