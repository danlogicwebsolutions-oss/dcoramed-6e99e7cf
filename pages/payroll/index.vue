"use client";
import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import Link from "next/link";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function HospitalPayrollPremium() {
  const [payrolls, setPayrolls] = useState<any[]>([]);
  const [showNew, setShowNew] = useState(false);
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
    const { data } = await supabase.from("hr_payroll").select("*").order("created_at", { ascending: false });
    if (data) setPayrolls(data);
  };

  const create = async () => {
    const net_pay = Number(newP.basic_salary) + Number(newP.allowances) - Number(newP.deductions);
    const { data } = await supabase.from("hr_payroll").insert({ ...newP, net_pay }).select().single();
    if (data) {
      setPayrolls([data, ...payrolls]);
      setShowNew(false);
      setNewP({ staff_name: "", staff_role: "Doctor", month: "2026-05", basic_salary: 500000, allowances: 50000, deductions: 20000, status: "pending" });
    }
  };

  useEffect(() => { load(); }, []);

  const totalPayroll = payrolls.reduce((a, b) => a + Number(b.net_pay || 0), 0);
  const approved = payrolls.filter((p) => p.status === "approved").length;
  const pending = payrolls.filter((p) => p.status === "pending").length;

  return (
    <div className="min-h-screen bg-[#f5f3ff]">
      {/* PREMIUM HEADER - Your exact gradient */}
      <div className="bg-gradient-to-br from-[#1e1b4b] via-[#4338ca] to-[#6366f1] text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,rgba(255,255,255,0.15),transparent_50%)]"></div>
        <div className="max-w-[1800px] mx-auto px-8 py-7 flex justify-between items-center relative">
          <div className="flex items-center gap-5">
            <div className="w-14 h-14 bg-white/15 backdrop-blur-xl rounded-[18px] flex items-center justify-center text-2xl">💰</div>
            <div>
              <h1 className="font-black text-[22px] tracking-tight">HR Payroll • Enterprise</h1>
              <p className="text-[11px] tracking-[0.2em] text-white/60 uppercase">VICAR HOSPITAL • Salary • Allowances • Deductions • PAYE • Pension • Audit</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setShowNew(true)} className="bg-white text-indigo-700 px-6 py-3 rounded-full text-sm font-black shadow-lg hover:scale-105 transition">+ Payroll</button>
            <Link href="/hospital-it-dashboard" className="text-xs bg-white/10 backdrop-blur px-4 py-3 rounded-full border border-white/10">IT Command</Link>
          </div>
        </div>
      </div>

      <div className="max-w-[1800px] mx-auto px-8 py-7">
        {/* STATS */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white/70 backdrop-blur-xl rounded-[20px] p-5 border border-white shadow-[0_8px_32px_rgba(0,0,0,0.06)]">
            <p className="text-[10px] uppercase tracking-widest text-slate-400">Total Payroll</p>
            <p className="text-[28px] font-black mt-1">₦{(totalPayroll / 1000000).toFixed(1)}M</p>
          </div>
          <div className="bg-white/70 backdrop-blur-xl rounded-[20px] p-5 border border-white shadow-[0_8px_32px_rgba(0,0,0,0.06)]">
            <p className="text-[10px] uppercase tracking-widest text-emerald-600">Approved</p>
            <p className="text-[28px] font-black mt-1 text-emerald-600">{approved}</p>
          </div>
          <div className="bg-white/70 backdrop-blur-xl rounded-[20px] p-5 border border-white shadow-[0_8px_32px_rgba(0,0,0,0.06)]">
            <p className="text-[10px] uppercase tracking-widest text-amber-600">Pending</p>
            <p className="text-[28px] font-black mt-1 text-amber-600">{pending}</p>
          </div>
          <div className="bg-gradient-to-br from-[#1e1b4b] to-[#4338ca] rounded-[20px] p-5 text-white shadow-[0_20px_60px_rgba(67,56,202,0.3)]">
            <p className="text-[10px] uppercase tracking-widest text-white/50">Staff Count</p>
            <p className="text-[28px] font-black mt-1">{payrolls.length}</p>
            <p className="text-[11px] text-white/60">Month: {payrolls[0]?.month || "2026-05"}</p>
          </div>
        </div>

        {/* TABLE */}
        <div className="bg-white/70 backdrop-blur-xl rounded-[28px] border border-white shadow-[0_8px_32px_rgba(0,0,0,0.06)] overflow-hidden mt-6">
          <div className="p-6 border-b border-slate-100/50 flex justify-between">
            <h3 className="font-black text-[15px]">Payroll • Premium Enterprise Dashboard</h3>
            <span className="text-[11px] bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full font-bold">PAYE • Pension • NHIS • ITF</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="text-[10px] uppercase tracking-widest text-slate-400 border-b border-slate-50">
                <tr><th className="text-left p-4">Staff</th><th className="text-left">Role</th><th className="text-left">Basic</th><th className="text-left">Allowances</th><th className="text-left">Deductions</th><th className="text-left">Net Pay</th><th className="text-left">Status</th></tr>
              </thead>
              <tbody>
                {payrolls.map((p) => (
                  <tr key={p.id} className="border-b border-slate-50/80 hover:bg-violet-50/30 transition">
                    <td className="p-4 font-bold text-[13px]">{p.staff_name}</td>
                    <td className="p-4 text-[12px] text-slate-500">{p.staff_role}</td>
                    <td className="p-4 text-[12px]">₦{Number(p.basic_salary).toLocaleString()}</td>
                    <td className="p-4 text-[12px] text-emerald-600">+₦{Number(p.allowances).toLocaleString()}</td>
                    <td className="p-4 text-[12px] text-red-600">-₦{Number(p.deductions).toLocaleString()}</td>
                    <td className="p-4 font-black text-[14px]">₦{Number(p.net_pay).toLocaleString()}</td>
                    <td className="p-4"><span className={`text-[10px] px-3 py-1 rounded-full font-black uppercase ${p.status === "paid" ? "bg-emerald-500 text-white" : p.status === "approved" ? "bg-indigo-500 text-white" : "bg-amber-100 text-amber-700"}`}>{p.status}</span></td>
                  </tr>
                ))}
                {payrolls.length === 0 && <tr><td colSpan={7} className="p-10 text-center text-slate-400 text-sm">No payroll yet - Click + Payroll</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* NEW MODAL */}
      {showNew && (
        <div className="fixed inset-0 bg-[#0f172a]/60 backdrop-blur-xl flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-[28px] p-8 w-full max-w-md shadow-[0_32px_80px_rgba(0,0,0,0.3)]">
            <h3 className="font-black text-[18px]">New Payroll Entry</h3>
            <div className="grid gap-3 mt-6">
              <input value={newP.staff_name} onChange={(e) => setNewP({ ...newP, staff_name: e.target.value })} placeholder="Staff Name" className="border rounded-[14px] px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
              <input value={newP.staff_role} onChange={(e) => setNewP({ ...newP, staff_role: e.target.value })} placeholder="Role" className="border rounded-[14px] px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
              <input value={newP.basic_salary} onChange={(e) => setNewP({ ...newP, basic_salary: Number(e.target.value) })} type="number" placeholder="Basic Salary" className="border rounded-[14px] px-4 py-3 text-sm" />
              <input value={newP.allowances} onChange={(e) => setNewP({ ...newP, allowances: Number(e.target.value) })} type="number" placeholder="Allowances" className="border rounded-[14px] px-4 py-3 text-sm" />
              <input value={newP.deductions} onChange={(e) => setNewP({ ...newP, deductions: Number(e.target.value) })} type="number" placeholder="Deductions" className="border rounded-[14px] px-4 py-3 text-sm" />
            </div>
            <div className="flex gap-2 mt-6">
              <button onClick={create} className="flex-1 bg-gradient-to-r from-indigo-600 to-violet-600 text-white py-3.5 rounded-[14px] font-black text-sm">Add Payroll</button>
              <button onClick={() => setShowNew(false)} className="px-6 border rounded-[14px] text-sm">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
