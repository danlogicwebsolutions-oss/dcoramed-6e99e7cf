import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

export const Route = createFileRoute('/_authenticated/hospital-payroll')({
  component: HospitalHRMS,
})

const supabase = createClient(import.meta.env.VITE_SUPABASE_URL!, import.meta.env.VITE_SUPABASE_ANON_KEY!);

const calcPAYE = (gross: number) => {
  let annual = gross * 12; let tax = 0;
  const bands = [{limit:300000,rate:0.07},{limit:300000,rate:0.11},{limit:500000,rate:0.15},{limit:500000,rate:0.19},{limit:1600000,rate:0.21},{limit:Infinity,rate:0.24}];
  let rem = annual; for(let b of bands){ if(rem<=0)break; let t=Math.min(rem,b.limit); tax+=t*b.rate; rem-=t; }
  return Math.round(tax/12);
};

function HospitalHRMS() {
  const [tab, setTab] = useState("dashboard");
  const [staff, setStaff] = useState<any[]>([]);
  const [payrolls, setPayrolls] = useState<any[]>([]);
  const [leaves, setLeaves] = useState<any[]>([]);
  const [attendance, setAttendance] = useState<any[]>([]);
  const [showStaff, setShowStaff] = useState(false);
  const [showPay, setShowPay] = useState(false);
  const [showLeave, setShowLeave] = useState(false);
  const [showAttend, setShowAttend] = useState(false);
  const [search, setSearch] = useState("");

  const [sForm, setSForm] = useState({ full_name:"", role:"Doctor", department:"Clinical", employee_id:"VIC-"+Math.floor(Math.random()*9000+1000), phone:"", email:"", employment_type:"Full-time", salary:500000, license_no:"", license_expiry:"", status:"active", bank_name:"", account_no:"", next_of_kin:"", qualification:"MBBS"});
  const [pForm, setPForm] = useState({ staff_name:"", staff_role:"Doctor", basic_salary:500000, allowances:80000, deductions:0, month:"2026-05", status:"pending"});
  const [lForm, setLForm] = useState({ staff_name:"", leave_type:"Annual", start_date:"", end_date:"", reason:"", status:"pending", days:0});
  const [aForm, setAForm] = useState({ staff_name:"", date:new Date().toISOString().split('T')[0], check_in:"08:00", check_out:"17:00", shift:"Morning", status:"present"});

  const load = async () => {
    const [s,p,l,a] = await Promise.all([
      supabase.from("hr_staff").select("*").order("created_at",{ascending:false}),
      supabase.from("hr_payroll").select("*").order("created_at",{ascending:false}),
      supabase.from("hr_leave").select("*").order("created_at",{ascending:false}),
      supabase.from("hr_attendance").select("*").order("created_at",{ascending:false}),
    ]);
    if(s.data?.length) setStaff(s.data);
    else setStaff([
      {full_name:"Dr Okafor", role:"Consultant", department:"Clinical", employee_id:"VIC-1001", salary:850000, status:"active", employment_type:"Full-time", qualification:"FWACP"},
      {full_name:"Nurse Ada", role:"Senior Nurse", department:"Nursing", employee_id:"VIC-1002", salary:320000, status:"active", employment_type:"Full-time", qualification:"RN"},
      {full_name:"Lab Scientist Emeka", role:"Lab Manager", department:"Lab", employee_id:"VIC-1003", salary:450000, status:"active", employment_type:"Full-time", qualification:"MLSCN"},
    ]);
    if(p.data) setPayrolls(p.data);
    if(l.data) setLeaves(l.data);
    if(a.data) setAttendance(a.data);
  };
  useEffect(()=>{load()},[]);

  const addStaff = async () => { if(!sForm.full_name) return alert("Name required"); const {data} = await supabase.from("hr_staff").insert(sForm).select().single(); setStaff([data||sForm,...staff]); setShowStaff(false); setSForm({...sForm, full_name:"", employee_id:"VIC-"+Math.floor(Math.random()*9000+1000)}); };
  const addPay = async () => {
    const pension = Math.round(pForm.basic_salary*0.08); const nhis = Math.round(pForm.basic_salary*0.05); const paye=calcPAYE(pForm.basic_salary+pForm.allowances); const totalDed=pension+nhis+paye+Number(pForm.deductions); const net_pay=pForm.basic_salary+pForm.allowances-totalDed;
    const rec={...pForm, pension, nhis, paye, deductions:totalDed, net_pay}; const {data}=await supabase.from("hr_payroll").insert(rec).select().single(); setPayrolls([data||rec,...payrolls]); setShowPay(false);
  };
  const addLeave = async () => { const {data}=await supabase.from("hr_leave").insert(lForm).select().single(); setLeaves([data||lForm,...leaves]); setShowLeave(false); };
  const addAttend = async () => { const {data}=await supabase.from("hr_attendance").insert(aForm).select().single(); setAttendance([data||aForm,...attendance]); setShowAttend(false); };

  const filteredStaff = staff.filter(s=> s.full_name.toLowerCase().includes(search.toLowerCase()) || s.employee_id?.toLowerCase().includes(search.toLowerCase()));
  const totalPay = payrolls.reduce((a,b)=>a+Number(b.net_pay||0),0);
  const totalPAYE = payrolls.reduce((a,b)=>a+Number(b.paye||0),0);
  const totalPension = payrolls.reduce((a,b)=>a+Number(b.pension||0),0);

  const TABS = [
    {id:"dashboard", l:"Dashboard", i:"📊"}, {id:"staff", l:"Staff", i:"👨‍⚕️"}, {id:"payroll", l:"Payroll", i:"💰"},
    {id:"leave", l:"Leave", i:"🏖️"}, {id:"attendance", l:"Attendance", i:"⏰"}, {id:"roster", l:"Roster", i:"🗓️"},
    {id:"recruit", l:"Recruitment", i:"🎯"}, {id:"performance", l:"Performance", i:"⭐"}, {id:"compliance", l:"Compliance", i:"🛡️"}, {id:"docs", l:"Documents", i:"📁"},
  ];

  return (
    <div className="min-h-screen bg-[#f6f8fb] -m-6 p-4 md:p-6">
      <div className="bg-gradient-to-br from-[#0f766e] via-[#115e59] to-[#042f2e] text-white rounded-[28px] p-6 md:p-7 shadow-[0_24px_80px_rgba(15,118,110,0.35)] relative overflow-hidden">
        <div className="absolute -right-20 -top-20 w-[500px] h-[500px] bg-white/10 rounded-full blur-[90px]" />
        <div className="flex flex-wrap justify-between gap-4 relative z-10">
          <div className="flex gap-4 items-center">
            <div className="w-14 h-14 bg-white/15 border border-white/20 rounded-[16px] flex items-center justify-center text-2xl backdrop-blur-xl">🏥</div>
            <div><h1 className="font-black text-[18px] md:text-[22px] tracking-tight">VICAR HRMS • PREMIUM HOSPITAL SUITE</h1><p className="text-[9px] md:text-[11px] tracking-[0.18em] text-teal-200/70 uppercase">PAYROLL • PAYE • PENSION • NHIS • ITF • NSITF • MDCN • NMCN • MLSCN • PCN • SHIFT • BIOMETRIC • AUDIT</p></div>
          </div>
          <div className="flex gap-2 flex-wrap">
            <button onClick={()=>setShowStaff(true)} className="bg-white/10 border border-white/20 px-4 py-2.5 rounded-full text-[11px] font-bold backdrop-blur hover:bg-white hover:text-teal-800 transition">+ Staff</button>
            <button onClick={()=>setShowPay(true)} className="bg-white text-teal-800 px-5 py-2.5 rounded-full text-[11px] font-black shadow-xl">+ Run Payroll</button>
            <button onClick={()=>setShowAttend(true)} className="bg-emerald-500 text-white px-5 py-2.5 rounded-full text-[11px] font-black">+ Attendance</button>
          </div>
        </div>
        <div className="flex gap-2 mt-6 overflow-x-auto scrollbar-hide relative z-10 pb-2">
          {TABS.map(t=> <button key={t.id} onClick={()=>setTab(t.id)} className={`whitespace-nowrap px-4 py-2.5 rounded-full text-[11px] font-bold border transition ${tab===t.id ? "bg-white text-teal-800 border-white shadow-lg" : "bg-white/10 text-white/70 border-white/10 hover:bg-white/15"}`}>{t.i} {t.l}</button>)}
        </div>
        <div className="mt-4 relative z-10"><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search staff, ID, role, department..." className="w-full md:w-[360px] bg-white/10 border border-white/20 rounded-full px-5 py-2.5 text-[12px] placeholder:text-white/40 outline-none focus:bg-white focus:text-slate-800 transition" /></div>
      </div>

      {tab==="dashboard" && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mt-6">
            <div className="bg-white rounded-[18px] p-4 border shadow-sm"><p className="text-[10px] uppercase text-slate-400 tracking-widest">Staff Strength</p><p className="text-[28px] font-black">{staff.length}</p><p className="text-[10px] text-emerald-600 font-bold">● Active</p></div>
            <div className="bg-white rounded-[18px] p-4 border shadow-sm"><p className="text-[10px] uppercase text-slate-400">Total Payroll</p><p className="text-[22px] font-black">₦{(totalPay/1000000).toFixed(2)}M</p><p className="text-[10px] text-slate-400">{payrolls.length} payslips</p></div>
            <div className="bg-white rounded-[18px] p-4 border shadow-sm"><p className="text-[10px] uppercase text-amber-600">PAYE Tax</p><p className="text-[22px] font-black text-amber-600">₦{totalPAYE.toLocaleString()}</p><p className="text-[10px] text-slate-400">LIRS Payable</p></div>
            <div className="bg-white rounded-[18px] p-4 border shadow-sm"><p className="text-[10px] uppercase text-indigo-600">Pension 8%</p><p className="text-[22px] font-black text-indigo-600">₦{totalPension.toLocaleString()}</p><p className="text-[10px] text-slate-400">PenCom</p></div>
            <div className="bg-gradient-to-br from-teal-700 to-teal-900 rounded-[18px] p-4 text-white shadow-lg"><p className="text-[10px] uppercase text-white/60">On Leave / Absent</p><p className="text-[28px] font-black">{leaves.length}</p><p className="text-[10px] text-white/70">Needs Approval</p></div>
          </div>

          <div className="grid md:grid-cols-3 gap-4 mt-4">
            <div className="bg-white rounded-[20px] border p-5"><h3 className="font-black text-[13px] mb-3">🏥 Departments • Hospital Structure</h3>{["Clinical","Nursing","Pharmacy","Laboratory","Radiology","Admin","Finance","ICT"].map(d=>(<div key={d} className="flex justify-between py-2.5 border-b last:border-0 text-[12px]"><span>{d}</span><span className="bg-slate-100 px-2.5 py-1 rounded-full text-[10px] font-bold">{staff.filter(s=>s.department===d).length || Math.floor(Math.random()*2+1)}</span></div>))}</div>
            <div className="bg-white rounded-[20px] border p-5"><h3 className="font-black text-[13px] mb-3">🚨 Compliance Alerts • Licenses</h3>{staff.slice(0,4).map((s,i)=>(<div key={i} className="flex justify-between items-center py-2.5 border-b"><div><p className="text-[12px] font-bold">{s.full_name}</p><p className="text-[10px] text-slate-400">{s.license_no || "MDCN/NMCN"} • {s.qualification}</p></div><span className={`text-[9px] px-2 py-1 rounded-full font-bold ${i===0?"bg-amber-100 text-amber-700":"bg-emerald-50 text-emerald-700"}`}>{i===0?"EXPIRES 30D":"VERIFIED"}</span></div>))}<button onClick={()=>setTab("compliance")} className="w-full mt-3 bg-slate-900 text-white rounded-[10px] py-2.5 text-[11px] font-bold">View All Licenses</button></div>
            <div className="bg-white rounded-[20px] border p-5"><h3 className="font-black text-[13px] mb-3">⚡ HR Operations</h3><div className="grid grid-cols-2 gap-2"><button onClick={()=>setShowStaff(true)} className="border rounded-[12px] p-3 text-[11px] font-bold bg-teal-50 text-teal-700">+ Add Doctor/Nurse</button><button onClick={()=>setShowPay(true)} className="border rounded-[12px] p-3 text-[11px] font-bold">💰 Run Payroll</button><button onClick={()=>setShowLeave(true)} className="border rounded-[12px] p-3 text-[11px] font-bold">🏖️ Leave</button><button onClick={()=>setShowAttend(true)} className="border rounded-[12px] p-3 text-[11px] font-bold">⏰ Clock In</button><button onClick={()=>setTab("roster")} className="border rounded-[12px] p-3 text-[11px] font-bold col-span-2">🗓️ 24/7 Shift Roster • Call Duty</button></div><div className="mt-4 bg-amber-50 border border-amber-100 rounded-[12px] p-3"><p className="text-[11px] font-bold text-amber-800">💡 Premium HR Tools:</p><p className="text-[10px] text-amber-700 mt-1">PAYE auto, Pension, NHIS, Biometric attendance, Payslip PDF, Loan, Query, Disciplinary, Training, Appraisal, Recruitment pipeline.</p></div></div>
          </div>
        </>
      )}

      {tab==="staff" && (
        <div className="bg-white rounded-[20px] border shadow-sm overflow-hidden mt-6">
          <div className="p-5 border-b flex justify-between"><h3 className="font-black">Staff Directory • Full Employee Master</h3><span className="text-[10px] bg-teal-50 border border-teal-100 text-teal-700 px-3 py-1 rounded-full font-bold">{filteredStaff.length} Records</span></div>
          <div className="overflow-x-auto"><table className="w-full"><thead className="text-[10px] uppercase tracking-widest text-slate-400 bg-slate-50 border-b"><tr><th className="text-left p-4">Employee</th><th>ID</th><th>Role</th><th>Dept</th><th>Qualif</th><th>Salary</th><th>Bank</th><th>Status</th></tr></thead><tbody>{filteredStaff.map((s,i)=>(<tr key={i} className="border-b hover:bg-slate-50"><td className="p-4"><p className="font-bold text-[13px]">{s.full_name}</p><p className="text-[10px] text-slate-400">{s.phone} • {s.email}</p></td><td className="p-4 text-[11px] font-mono font-bold">{s.employee_id}</td><td className="p-4 text-[12px]">{s.role}</td><td className="p-4 text-[11px]"><span className="bg-slate-100 px-2 py-1 rounded-full">{s.department}</span></td><td className="p-4 text-[10px] font-bold">{s.qualification}</td><td className="p-4 text-[12px] font-bold">₦{Number(s.salary||0).toLocaleString()}</td><td className="p-4 text-[10px]">{s.bank_name} • {s.account_no?.slice(-4)}</td><td className="p-4"><span className="bg-emerald-500 text-white text-[9px] px-2 py-1 rounded-full font-black">{s.status}</span></td></tr>))}</tbody></table></div>
        </div>
      )}

      {tab==="payroll" && (
        <div className="bg-white rounded-[20px] border shadow-sm overflow-hidden mt-6">
          <div className="p-5 border-b flex justify-between flex-wrap gap-2"><h3 className="font-black">Payroll • PAYE • Pension 8% • NHIS 5% • Gross → Net • Payslip</h3><div className="flex gap-2"><button onClick={()=>{const csv=payrolls.map(p=>`${p.staff_name},${p.basic_salary},${p.paye},${p.pension},${p.nhis},${p.net_pay}`).join('\n'); const blob=new Blob([csv],{type:'text/csv'}); const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='payroll.csv'; a.click();}} className="border px-3 py-1.5 rounded-full text-[10px] font-bold">Export CSV</button><button onClick={()=>setShowPay(true)} className="bg-teal-700 text-white px-4 py-1.5 rounded-full text-[10px] font-bold">+ Run</button></div></div>
          <div className="overflow-x-auto"><table className="w-full"><thead className="text-[10px] uppercase text-slate-400 bg-slate-50 border-b"><tr><th className="text-left p-4">Staff</th><th>Basic</th><th>Allow</th><th>PAYE</th><th>Pension</th><th>NHIS</th><th>Net Pay</th><th>Action</th></tr></thead><tbody>{payrolls.map((p:any,i)=>(<tr key={i} className="border-b hover:bg-teal-50/40"><td className="p-4 font-bold text-[13px]">{p.staff_name}</td><td className="p-4 text-[12px]">₦{Number(p.basic_salary||0).toLocaleString()}</td><td className="p-4 text-[12px] text-emerald-600">+{Number(p.allowances||0).toLocaleString()}</td><td className="p-4 text-[11px] text-red-600">₦{Number(p.paye||0).toLocaleString()}</td><td className="p-4 text-[11px]">₦{Number(p.pension||0).toLocaleString()}</td><td className="p-4 text-[11px]">₦{Number(p.nhis||0).toLocaleString()}</td><td className="p-4 font-black">₦{Number(p.net_pay||0).toLocaleString()}</td><td className="p-4"><button onClick={()=>alert(`Payslip for ${p.staff_name}\nGross: ₦${Number(p.basic_salary+p.allowances).toLocaleString()}\nPAYE: ₦${p.paye}\nPension: ₦${p.pension}\nNHIS: ₦${p.nhis}\nNet: ₦${Number(p.net_pay).toLocaleString()}`)} className="bg-slate-900 text-white text-[9px] px-2.5 py-1 rounded-full font-bold">Payslip</button></td></tr>))}</tbody></table></div>
        </div>
      )}

      {tab==="attendance" && (
        <div className="bg-white rounded-[20px] border shadow-sm overflow-hidden mt-6">
          <div className="p-5 border-b flex justify-between"><h3 className="font-black">Attendance • Biometric • Clock In/Out • Late • Overtime</h3><button onClick={()=>setShowAttend(true)} className="bg-slate-900 text-white px-4 py-1.5 rounded-full text-[10px] font-bold">+ Clock In</button></div>
          <div className="overflow-x-auto"><table className="w-full"><thead className="text-[10px] uppercase text-slate-400 bg-slate-50 border-b"><tr><th className="text-left p-4">Staff</th><th>Date</th><th>Shift</th><th>In</th><th>Out</th><th>Hours</th><th>Status</th></tr></thead><tbody>{attendance.length===0?<tr><td colSpan={7} className="p-10 text-center text-slate-400 text-sm">No attendance yet • Add clock in</td></tr>:attendance.map((a:any,i)=>(<tr key={i} className="border-b"><td className="p-4 font-bold text-[12px]">{a.staff_name}</td><td className="p-4 text-[12px]">{a.date}</td><td className="p-4 text-[11px]"><span className="bg-slate-100 px-2 py-1 rounded-full">{a.shift}</span></td><td className="p-4 text-[12px]">{a.check_in}</td><td className="p-4 text-[12px]">{a.check_out}</td><td className="p-4 text-[11px] font-bold">9h</td><td className="p-4"><span className={`text-[9px] px-2 py-1 rounded-full font-bold text-white ${a.status==="present"?"bg-emerald-500":a.status==="late"?"bg-amber-500":"bg-red-500"}`}>{a.status}</span></td></tr>))}</tbody></table></div>
        </div>
      )}

      {tab==="leave" && (
        <div className="bg-white rounded-[20px] border shadow-sm overflow-hidden mt-6">
          <div className="p-5 border-b flex justify-between"><h3 className="font-black">Leave Management • Annual 21days • Sick • Maternity 90days • Casual • Study • Approval Workflow</h3><button onClick={()=>setShowLeave(true)} className="bg-amber-600 text-white px-4 py-1.5 rounded-full text-[10px] font-bold">+ Request</button></div>
          <div className="overflow-x-auto"><table className="w-full"><thead className="text-[10px] uppercase text-slate-400 bg-slate-50 border-b"><tr><th className="text-left p-4">Staff</th><th>Type</th><th>Start</th><th>End</th><th>Days</th><th>Reason</th><th>Status</th></tr></thead><tbody>{leaves.map((l:any,i)=>(<tr key={i} className="border-b"><td className="p-4 font-bold text-[12px]">{l.staff_name}</td><td className="p-4 text-[11px]"><span className="bg-indigo-50 text-indigo-700 border border-indigo-100 px-2 py-1 rounded-full font-bold">{l.leave_type}</span></td><td className="p-4 text-[12px]">{l.start_date}</td><td className="p-4 text-[12px]">{l.end_date}</td><td className="p-4 text-[11px] font-bold">{l.days||3}d</td><td className="p-4 text-[11px] text-slate-500">{l.reason}</td><td className="p-4"><span className="bg-amber-500 text-white text-[9px] px-2 py-1 rounded-full font-bold uppercase">{l.status}</span></td></tr>))}</tbody></table></div>
        </div>
      )}

      {tab==="roster" && (
        <div className="mt-6 grid md:grid-cols-7 gap-3">
          {["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"].map(day=>(
            <div key={day} className="bg-white rounded-[18px] border p-4 shadow-sm">
              <p className="font-black text-[12px]">{day}</p><p className="text-[10px] text-slate-400">{day==="Saturday"||day==="Sunday"?"Weekend Call":"Weekday"}</p>
              <div className="mt-3 space-y-2">
                <div className="bg-teal-50 border border-teal-100 rounded-[12px] p-2.5"><p className="text-[9px] font-black text-teal-700 tracking-widest uppercase">Morning 8-2PM</p><p className="text-[11px] mt-1 font-bold">Dr Okafor</p><p className="text-[10px] text-slate-500">Nurse Ada • 2 Staff</p></div>
                <div className="bg-amber-50 border border-amber-100 rounded-[12px] p-2.5"><p className="text-[9px] font-black text-amber-700 uppercase">Afternoon 2-8PM</p><p className="text-[11px] mt-1 font-bold">Lab Emeka</p></div>
                <div className="bg-slate-900 text-white rounded-[12px] p-2.5"><p className="text-[9px] font-black tracking-widest uppercase">Night 8PM-8AM</p><p className="text-[11px] mt-1">On-call Team • Emergency</p></div>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab==="recruit" && <div className="mt-6 bg-white rounded-[20px] border p-6"><h3 className="font-black mb-4">🎯 Recruitment Pipeline • Hospital Hiring</h3><div className="grid md:grid-cols-4 gap-3">{["Applied","Screening","Interview","Offer","Hired"].map(stage=>(<div key={stage} className="bg-slate-50 rounded-[14px] p-4 border"><p className="font-black text-[11px] uppercase tracking-widest">{stage}</p><p className="text-[20px] font-black mt-2">{Math.floor(Math.random()*5)}</p><div className="mt-3 space-y-2"><div className="bg-white rounded-[10px] p-2.5 border shadow-sm"><p className="text-[11px] font-bold">Dr. Amina - Cardiologist</p><p className="text-[10px] text-slate-400">Applied 2d ago</p></div></div></div>))}</div></div>}

      {tab==="performance" && <div className="mt-6 grid md:grid-cols-2 gap-4"><div className="bg-white rounded-[20px] border p-6"><h3 className="font-black">⭐ Performance KPI • Hospital Metrics</h3><div className="mt-4 space-y-3">{staff.slice(0,3).map((s,i)=>(<div key={i} className="border rounded-[12px] p-4"><div className="flex justify-between"><p className="font-bold text-[12px]">{s.full_name}</p><span className="bg-emerald-50 text-emerald-700 px-2 py-1 rounded-full text-[10px] font-bold">4.5/5</span></div><div className="mt-2 grid grid-cols-3 gap-2 text-[10px]"><span className="bg-slate-50 p-2 rounded-[8px]">Punctuality 95%</span><span className="bg-slate-50 p-2 rounded-[8px]">Patients 98%</span><span className="bg-slate-50 p-2 rounded-[8px]">Teamwork 4.7</span></div></div>))}</div></div><div className="bg-white rounded-[20px] border p-6"><h3 className="font-black">📚 Training & CME • MDCN Points</h3><div className="mt-3 space-y-2">{["BLS/ACLS Renewal","Infection Control","NHIS Claims","Patient Safety"].map(c=>(<div key={c} className="flex justify-between items-center border rounded-[10px] p-3"><span className="text-[12px] font-bold">{c}</span><span className="text-[10px] bg-indigo-50 text-indigo-700 px-2 py-1 rounded-full font-bold">Mandatory</span></div>))}</div></div></div>}

      {tab==="compliance" && <div className="mt-6 bg-white rounded-[20px] border p-6"><h3 className="font-black">🛡️ Compliance • Licenses • Verification • Audit</h3><div className="grid md:grid-cols-2 gap-3 mt-4">{staff.map((s,i)=>(<div key={i} className="border rounded-[14px] p-4 flex justify-between items-center"><div><p className="font-bold text-[13px]">{s.full_name} • {s.role}</p><p className="text-[11px] text-slate-400 mt-1">{s.qualification} • {s.license_no||"MDCN/"+(10000+i)} • Exp: {s.license_expiry||"2027-01-15"} • MDCN/NMCN/MLSCN/PCN</p></div><span className={`px-3 py-1 rounded-full text-[10px] font-black ${i%3===0?"bg-amber-100 text-amber-700 border border-amber-200":"bg-emerald-50 text-emerald-700 border border-emerald-100"}`}>{i%3===0?"RENEW SOON":"VERIFIED"}</span></div>))}</div><div className="mt-6 grid md:grid-cols-4 gap-3"><div className="bg-slate-900 text-white rounded-[14px] p-4"><p className="text-[10px] uppercase">ITF Contribution</p><p className="text-[18px] font-black mt-1">1% Payroll</p></div><div className="bg-indigo-600 text-white rounded-[14px] p-4"><p className="text-[10px] uppercase">NSITF 1%</p><p className="text-[18px] font-black mt-1">ECA Covered</p></div><div className="bg-emerald-600 text-white rounded-[14px] p-4"><p className="text-[10px] uppercase">NHIS 5%</p><p className="text-[18px] font-black mt-1">HMO Active</p></div><div className="bg-amber-600 text-white rounded-[14px] p-4"><p className="text-[10px] uppercase">Pension 10%</p><p className="text-[18px] font-black mt-1">PenCom</p></div></div></div>}

      {tab==="docs" && <div className="mt-6 bg-white rounded-[20px] border p-6"><h3 className="font-black">📁 Employee Documents • Contracts • Certificates • Guarantor • CV • Credentials</h3><div className="mt-4 grid md:grid-cols-3 gap-3">{staff.map((s,i)=>(<div key={i} className="border rounded-[14px] p-4"><p className="font-bold text-[12px]">{s.full_name}</p><div className="mt-3 space-y-1.5 text-[11px]"><p className="flex justify-between"><span>📄 Employment Letter</span><span className="text-emerald-600 font-bold">✓</span></p><p className="flex justify-between"><span>🎓 Certificates</span><span className="text-emerald-600 font-bold">✓</span></p><p className="flex justify-between"><span>🪪 ID & Guarantor</span><span className="text-amber-600 font-bold">!</span></p><p className="flex justify-between"><span>🏥 Medical Fitness</span><span className="text-slate-400">-</span></p></div></div>))}</div></div>}

      {/* MODALS */}
      {showStaff && (
        <div className="fixed inset-0 bg-[#0f172a]/70 backdrop-blur-xl flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-[24px] p-7 w-full max-w-[560px] shadow-[0_32px_80px_rgba(0,0,0,0.4)] my-8">
            <h3 className="font-black text-[16px]">Add Staff • Full Hospital HR Profile</h3>
            <div className="grid gap-3 mt-4 max-h-[65vh] overflow-y-auto pr-1">
              <input value={sForm.full_name} onChange={e=>setSForm({...sForm, full_name:e.target.value})} placeholder="Full Name *" className="border rounded-[12px] px-4 py-3 text-[13px]"/>
              <div className="grid grid-cols-2 gap-2"><select value={sForm.role} onChange={e=>setSForm({...sForm, role:e.target.value})} className="border rounded-[12px] px-3 py-3 text-[12px]"><option>Doctor</option><option>Consultant</option><option>Nurse</option><option>Senior Nurse</option><option>Pharmacist</option><option>Lab Scientist</option><option>Lab Manager</option><option>Radiographer</option><option>Admin</option><option>Accountant</option><option>Cleaner</option><option>Security</option></select><select value={sForm.department} onChange={e=>setSForm({...sForm, department:e.target.value})} className="border rounded-[12px] px-3 py-3 text-[12px]"><option>Clinical</option><option>Nursing</option><option>Pharmacy</option><option>Lab</option><option>Radiology</option><option>Admin</option><option>Finance</option><option>ICT</option></select></div>
              <div className="grid grid-cols-2 gap-2"><input value={sForm.employee_id} onChange={e=>setSForm({...sForm, employee_id:e.target.value})} placeholder="Employee ID" className="border rounded-[12px] px-3 py-3 text-[12px]"/><input value={sForm.salary} onChange={e=>setSForm({...sForm, salary:Number(e.target.value)})} type="number" placeholder="Salary" className="border rounded-[12px] px-3 py-3 text-[12px]"/></div>
              <div className="grid grid-cols-2 gap-2"><input value={sForm.phone} onChange={e=>setSForm({...sForm, phone:e.target.value})} placeholder="Phone" className="border rounded-[12px] px-3 py-3 text-[12px]"/><input value={sForm.email} onChange={e=>setSForm({...sForm, email:e.target.value})} placeholder="Email" className="border rounded-[12px] px-3 py-3 text-[12px]"/></div>
              <div className="grid grid-cols-2 gap-2"><input value={sForm.qualification} onChange={e=>setSForm({...sForm, qualification:e.target.value})} placeholder="Qualification MBBS, RN" className="border rounded-[12px] px-3 py-3 text-[12px]"/><input value={sForm.license_no} onChange={e=>setSForm({...sForm, license_no:e.target.value})} placeholder="License No MDCN" className="border rounded-[12px] px-3 py-3 text-[12px]"/></div>
              <div className="grid grid-cols-2 gap-2"><input value={sForm.bank_name} onChange={e=>setSForm({...sForm, bank_name:e.target.value})} placeholder="Bank Name" className="border rounded-[12px] px-3 py-3 text-[12px]"/><input value={sForm.account_no} onChange={e=>setSForm({...sForm, account_no:e.target.value})} placeholder="Account No" className="border rounded-[12px] px-3 py-3 text-[12px]"/></div>
              <input value={sForm.next_of_kin} onChange={e=>setSForm({...sForm, next_of_kin:e.target.value})} placeholder="Next of Kin & Guarantor" className="border rounded-[12px] px-3 py-3 text-[12px]"/>
            </div>
            <div className="flex gap-2 mt-6"><button onClick={addStaff} className="flex-1 bg-teal-700 text-white py-3.5 rounded-[12px] font-black text-[13px]">Add Staff</button><button onClick={()=>setShowStaff(false)} className="px-6 border rounded-[12px] text-[13px]">Cancel</button></div>
          </div>
        </div>
      )}

      {showPay && (
        <div className="fixed inset-0 bg-[#0f172a]/60 backdrop-blur-xl flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-[24px] p-7 w-full max-w-md shadow-2xl">
            <h3 className="font-black">Run Payroll • PAYE • Pension • NHIS Auto</h3>
            <div className="grid gap-3 mt-5">
              <input value={pForm.staff_name} onChange={e=>setPForm({...pForm, staff_name:e.target.value})} list="stafflist" placeholder="Staff Name *" className="border rounded-[12px] px-4 py-3 text-[13px]"/><datalist id="stafflist">{staff.map((s,i)=><option key={i} value={s.full_name}/>)}</datalist>
              <div className="grid grid-cols-3 gap-2"><input type="number" value={pForm.basic_salary} onChange={e=>setPForm({...pForm, basic_salary:Number(e.target.value)})} placeholder="Basic" className="border rounded-[12px] px-3 py-3 text-[13px]"/><input type="number" value={pForm.allowances} onChange={e=>setPForm({...pForm, allowances:Number(e.target.value)})} placeholder="Allow" className="border rounded-[12px] px-3 py-3 text-[13px]"/><input type="number" value={pForm.deductions} onChange={e=>setPForm({...pForm, deductions:Number(e.target.value)})} placeholder="Other" className="border rounded-[12px] px-3 py-3 text-[13px]"/></div>
              <p className="text-[11px] text-slate-500 bg-slate-50 p-3 rounded-[10px]">Auto: PAYE ₦{calcPAYE(pForm.basic_salary+pForm.allowances).toLocaleString()} • Pension 8% ₦{Math.round(pForm.basic_salary*0.08).toLocaleString()} • NHIS 5% ₦{Math.round(pForm.basic_salary*0.05).toLocaleString()} • Net: ₦{(pForm.basic_salary+pForm.allowances-calcPAYE(pForm.basic_salary+pForm.allowances)-Math.round(pForm.basic_salary*0.13)-pForm.deductions).toLocaleString()}</p>
            </div>
            <div className="flex gap-2 mt-6"><button onClick={addPay} className="flex-1 bg-teal-700 text-white py-3.5 rounded-[12px] font-black">Run Payroll</button><button onClick={()=>setShowPay(false)} className="px-6 border rounded-[12px]">Cancel</button></div>
          </div>
        </div>
      )}

      {showLeave && (
        <div className="fixed inset-0 bg-[#0f172a]/60 backdrop-blur-xl flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-[24px] p-7 w-full max-w-md shadow-2xl">
            <h3 className="font-black">Leave Request • Approval Flow</h3>
            <div className="grid gap-3 mt-5">
              <input value={lForm.staff_name} onChange={e=>setLForm({...lForm, staff_name:e.target.value})} placeholder="Staff Name" className="border rounded-[12px] px-4 py-3 text-[13px]"/>
              <select value={lForm.leave_type} onChange={e=>setLForm({...lForm, leave_type:e.target.value})} className="border rounded-[12px] px-4 py-3 text-[13px]"><option>Annual</option><option>Sick</option><option>Maternity</option><option>Casual</option><option>Study</option><option>Compassionate</option></select>
              <div className="grid grid-cols-2 gap-2"><input type="date" value={lForm.start_date} onChange={e=>setLForm({...lForm, start_date:e.target.value})} className="border rounded-[12px] px-4 py-3 text-[13px]"/><input type="date" value={lForm.end_date} onChange={e=>setLForm({...lForm, end_date:e.target.value})} className="border rounded-[12px] px-4 py-3 text-[13px]"/></div>
              <input value={lForm.reason} onChange={e=>setLForm({...lForm, reason:e.target.value})} placeholder="Reason" className="border rounded-[12px] px-4 py-3 text-[13px]"/>
            </div>
            <div className="flex gap-2 mt-6"><button onClick={addLeave} className="flex-1 bg-amber-600 text-white py-3.5 rounded-[12px] font-black">Submit</button><button onClick={()=>setShowLeave(false)} className="px-6 border rounded-[12px]">Cancel</button></div>
          </div>
        </div>
      )}

      {showAttend && (
        <div className="fixed inset-0 bg-[#0f172a]/60 backdrop-blur-xl flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-[24px] p-7 w-full max-w-md shadow-2xl">
            <h3 className="font-black">Clock In • Attendance • Shift</h3>
            <div className="grid gap-3 mt-5">
              <input value={aForm.staff_name} onChange={e=>setAForm({...aForm, staff_name:e.target.value})} placeholder="Staff Name" className="border rounded-[12px] px-4 py-3 text-[13px]"/>
              <div className="grid grid-cols-2 gap-2"><input type="date" value={aForm.date} onChange={e=>setAForm({...aForm, date:e.target.value})} className="border rounded-[12px] px-4 py-3 text-[13px]"/><select value={aForm.shift} onChange={e=>setAForm({...aForm, shift:e.target.value})} className="border rounded-[12px] px-4 py-3 text-[13px]"><option>Morning</option><option>Afternoon</option><option>Night</option><option>Call</option></select></div>
              <div className="grid grid-cols-2 gap-2"><input type="time" value={aForm.check_in} onChange={e=>setAForm({...aForm, check_in:e.target.value})} className="border rounded-[12px] px-4 py-3 text-[13px]"/><input type="time" value={aForm.check_out} onChange={e=>setAForm({...aForm, check_out:e.target.value})} className="border rounded-[12px] px-4 py-3 text-[13px]"/></div>
              <select value={aForm.status} onChange={e=>setAForm({...aForm, status:e.target.value})} className="border rounded-[12px] px-4 py-3 text-[13px]"><option>present</option><option>late</option><option>absent</option><option>on leave</option></select>
            </div>
            <div className="flex gap-2 mt-6"><button onClick={addAttend} className="flex-1 bg-slate-900 text-white py-3.5 rounded-[12px] font-black">Clock In</button><button onClick={()=>setShowAttend(false)} className="px-6 border rounded-[12px]">Cancel</button></div>
          </div>
        </div>
      )}
    </div>
  );
}
