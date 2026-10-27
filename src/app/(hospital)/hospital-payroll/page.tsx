"use client";
import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function HospitalPayrollPremium() {
  const [payrolls, setPayrolls] = useState<any[]>([]);
  const [showNew, setShowNew] = useState(false);
  const [loading, setLoading] = useState(true);
  const [newP, setNewP] = useState({
    staff_name: "",
    staff_role: "Doctor",
    month: "2026-05",
    basic_salary: 500000,
    allowances: 50000,
    deductions: 20000,
    status: "pending",
  });

  const load = async () => {
    setLoading(true);
    const { data } = await supabase.from("hr_payroll").select("*").order("created_at", { ascending: false });
    if (data) setPayrolls(data);
    setLoading(false);
  };

  const create = async () => {
    if(!newP.staff_name) return alert("Enter Staff Name");
    const net_pay = Number(newP.basic_salary) + Number(newP.allowances) - Number(newP.deductions);
    const { data, error } = await supabase.from("hr_payroll").insert({ ...newP, net_pay }).select().single();
    if(error) alert(error.message);
    if (data) {
      setPayrolls([data, ...payrolls]);
      setShowNew(false);
      setNewP({...newP, staff_name:""});
    }
  };

  useEffect(() => { load(); }, []);
  const totalPayroll = payrolls.reduce((a, b) => a + Number(b.net_pay || 0), 0);

  return (
    <div className="p-0">
      {/* PREMIUM HEADER - Inside Content */}
      <div className="bg-gradient-to-br from-[#0f766e] via-[#115e59] to-[#134e4a] text-white rounded-[24px] p-6 mb-6 relative overflow-hidden shadow-[0_20px_60px_rgba(15,118,110,0.25)]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(255,255,255,0.15),transparent_50%)]"></div>
        <div className="relative flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white/15 backdrop-blur rounded-[14px] flex items-center justify-center text-xl">💰</div>
            <div>
              <h1 className="font-black text-[20px] tracking-tight">PAYROLL PREMIUM • Enterprise</h1>
              <p className="text-[10px] tracking-[0.2em] text-white/60 uppercase mt-1">VICAR • PAYE • Pension • NHIS • ITF • Audit Trail • Real-time</p>
            </div>
          </div>
          <button onClick={() => setShowNew(true)} className="bg-white text-teal-800 px-6 py-3 rounded-full text-[13px] font-black shadow-lg hover:scale-105 transition">+ New Payroll</button>
        </div>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-[20px] p-5 border shadow-sm"><p className="text-[10px] uppercase tracking-widest text-slate-400">Total Payroll</p><p className="text-[26px] font-black mt-1">₦{(totalPayroll/1000000).toFixed(2)}M</p><p className="text-[11px] text-slate-400 mt-1">{payrolls.length} records</p></div>
        <div className="bg-white rounded-[20px] p-5 border shadow-sm"><p className="text-[10px] uppercase tracking-widest text-emerald-600">Approved</p><p className="text-[26px] font-black mt-1 text-emerald-600">{payrolls.filter(p=>p.status==='approved').length}</p></div>
        <div className="bg-white rounded-[20px] p-5 border shadow-sm"><p className="text-[10px] uppercase tracking-widest text-amber-600">Pending</p><p className="text-[26px] font-black mt-1 text-amber-600">{payrolls.filter(p=>p.status==='pending').length}</p></div>
        <div className="bg-gradient-to-br from-[#0f766e] to-[#115e59] rounded-[20px] p-5 text-white shadow-lg"><p className="text-[10px] uppercase tracking-widest text-white/60">Net Average</p><p className="text-[26px] font-black mt-1">₦{payrolls.length ? (totalPayroll/payrolls.length/1000).toFixed(0) : 0}K</p></div>
      </div>

      {/* TABLE */}
      <div className="bg-white rounded-[20px] border shadow-sm overflow-hidden">
        <div className="p-5 border-b flex justify-between items-center"><h3 className="font-black text-[14px]">Payroll Register • Premium</h3><span className="text-[10px] bg-teal-50 text-teal-700 px-3 py-1 rounded-full font-bold border border-teal-100">LIVE • SUPABASE • hr_payroll</span></div>
        {loading ? <div className="p-10 text-center text-sm text-slate-400">Loading payroll...</div> : (
        <div className="overflow-x-auto"><table className="w-full"><thead className="text-[10px] uppercase tracking-widest text-slate-400 border-b bg-slate-50/50"><tr><th className="text-left p-4">Staff</th><th className="text-left">Role</th><th className="text-left">Basic</th><th className="text-left">Allow</th><th className="text-left">Deduct</th><th className="text-left">Net Pay</th><th className="text-left">Status</th></tr></thead><tbody>{payrolls.length===0 ? <tr><td colSpan={7} className="p-10 text-center text-slate-400 text-sm">No payroll yet. Click + New Payroll</td></tr> : payrolls.map((p:any)=>(<tr key={p.id} className="border-b border-slate-50 hover:bg-teal-50/30 transition"><td className="p-4 font-bold text-[13px]">{p.staff_name}</td><td className="p-4 text-[12px] text-slate-500">{p.staff_role}</td><td className="p-4 text-[12px]">₦{Number(p.basic_salary).toLocaleString()}</td><td className="p-4 text-[12px] text-emerald-600">+₦{Number(p.allowances).toLocaleString()}</td><td className="p-4 text-[12px] text-red-600">-₦{Number(p.deductions).toLocaleString()}</td><td className="p-4 font-black text-[13px]">₦{Number(p.net_pay).toLocaleString()}</td><td className="p-4"><span className={`text-[10px] px-2.5 py-1 rounded-full font-black uppercase ${p.status==='approved'?'bg-emerald-500 text-white':'bg-amber-400 text-white'}`}>{p.status}</span></td></tr>))}</tbody></table></div>
        )}
      </div>

      {showNew && (
        <div className="fixed inset-0 bg-[#0f172a]/60 backdrop-blur-xl flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-[24px] p-7 w-full max-w-md shadow-[0_32px_80px_rgba(0,0,0,0.3)]">
            <h3 className="font-black text-[17px]">New Payroll Entry</h3>
            <p className="text-[11px] text-slate-400 mt-1">Creates in Supabase hr_payroll</p>
            <div className="grid gap-3 mt-5">
              <input value={newP.staff_name} onChange={(e)=>setNewP({...newP,staff_name:e.target.value})} placeholder="Staff Name *" className="border rounded-[12px] px-4 py-3 text-[13px] focus:ring-2 focus:ring-teal-500 outline-none"/>
              <select value={newP.staff_role} onChange={(e)=>setNewP({...newP,staff_role:e.target.value})} className="border rounded-[12px] px-4 py-3 text-[13px]"><option>Doctor</option><option>Nurse</option><option>Pharmacist</option><option>Lab Scientist</option><option>Admin</option><option>Accountant</option><option>Cleaner</option><option>Security</option></select>
              <div className="grid grid-cols-3 gap-2">
                <input value={newP.basic_salary} onChange={(e)=>setNewP({...newP,basic_salary:Number(e.target.value)})} type="number" placeholder="Basic" className="border rounded-[12px] px-3 py-3 text-[13px]"/>
                <input value={newP.allowances} onChange={(e)=>setNewP({...newP,allowances:Number(e.target.value)})} type="number" placeholder="Allow" className="border rounded-[12px] px-3 py-3 text-[13px]"/>
                <input value={newP.deductions} onChange={(e)=>setNewP({...newP,deductions:Number(e.target.value)})} type="number" placeholder="Deduct" className="border rounded-[12px] px-3 py-3 text-[13px]"/>
              </div>
            </div>
            <div className="flex gap-2 mt-6">
              <button onClick={create} className="flex-1 bg-gradient-to-r from-teal-600 to-teal-700 text-white py-3.5 rounded-[12px] font-black text-[13px]">Add Payroll</button>
              <button onClick={()=>setShowNew(false)} className="px-6 border rounded-[12px] text-[13px]">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
