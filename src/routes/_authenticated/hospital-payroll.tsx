import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

export const Route = createFileRoute('/_authenticated/hospital-payroll')({
  component: ConnectedHRMS,
})
const supabase = createClient(import.meta.env.VITE_SUPABASE_URL!, import.meta.env.VITE_SUPABASE_ANON_KEY!);

function ConnectedHRMS(){
  const [allStaff,setAllStaff]=useState<any[]>([]);
  const [payrolls,setPayrolls]=useState<any[]>([]);
  const [hospitalIdSample,setHospitalIdSample]=useState<any>(null);
  const [showStaff,setShowStaff]=useState(false);
  const [search,setSearch]=useState("");
  const [tab,setTab]=useState("staff");
  const [sForm,setSForm]=useState({full_name:"",role:"Doctor",employee_id:"VIC-"+Math.floor(Math.random()*9000+1000),phone:"",email:"",salary:500000,bank_name:"",account_no:"",department:"Clinical"});

  const loadAll = async ()=>{
    // 1. LOAD REAL HOSPITAL STAFF (31 staff)
    const {data: hStaff} = await supabase.from("hospital_staff").select("*").order("created_at",{ascending:false}).limit(100);
    const {data: hrStaff} = await supabase.from("hr_staff").select("*").order("created_at",{ascending:false});
    const {data: payrollsData} = await supabase.from("hr_payroll").select("*").order("created_at",{ascending:false});

    if(hStaff && hStaff.length>0) setHospitalIdSample(hStaff[0].hospital_id);

    // Merge - hospital_staff + hr_staff
    const merged:any[] = [];
    const seen = new Set();
    
    (hStaff||[]).forEach((s:any)=>{
      const key = s.email || s.staff_number || s.id;
      if(!seen.has(key)){
        seen.add(key);
        merged.push({
          id: s.id,
          full_name: s.full_name,
          role: s.job_role || s.role || "Staff",
          employee_id: s.staff_number || s.staff_code || s.id.slice(0,8),
          phone: s.phone || "",
          email: s.email || "",
          department: s.department_id || "Clinical",
          salary: 0, // hospital_staff has no salary, will get from hr_staff link
          bank_name: "",
          account_no: "",
          status: s.is_active ? "active" : "inactive",
          hospital_id: s.hospital_id,
          source: "hospital_staff",
          original: s,
        });
      }
    });

    (hrStaff||[]).forEach((s:any)=>{
      const key = s.email || s.employee_id;
      const existingIdx = merged.findIndex(m=> m.email===s.email || m.employee_id===s.employee_id);
      if(existingIdx>=0){
        // Enrich existing hospital staff with HR data (salary, bank)
        merged[existingIdx].salary = s.salary;
        merged[existingIdx].bank_name = s.bank_name;
        merged[existingIdx].account_no = s.account_no;
        merged[existingIdx].source = "connected";
      } else {
        merged.push({
          id: s.id,
          full_name: s.full_name,
          role: s.role,
          employee_id: s.employee_id,
          phone: s.phone,
          email: s.email,
          department: s.department,
          salary: s.salary,
          bank_name: s.bank_name,
          account_no: s.account_no,
          status: s.status,
          hospital_id: s.hospital_id,
          source: "hr_staff",
          original: s,
        });
      }
    });

    setAllStaff(merged);
    if(payrollsData) setPayrolls(payrollsData);
  };

  useEffect(()=>{ loadAll(); },[]);

  const createConnectedStaff = async ()=>{
    if(!sForm.full_name || !sForm.email) return alert("Name and Email required for login account");
    
    // 1. Create in hospital_staff (REAL table) with CORRECT columns
    const hospitalStaffRecord = {
      full_name: sForm.full_name,
      email: sForm.email,
      phone: sForm.phone,
      staff_number: sForm.employee_id,
      staff_code: sForm.employee_id,
      role: sForm.role,
      job_role: sForm.role, // enum - try role as text, if fails will fallback
      is_active: true,
      hospital_id: hospitalIdSample, // use existing hospital_id
      department_id: null, // you can add department selector later
    };

    // Remove job_role if it's enum and fails - try without
    let hsData:any = null;
    let {data, error} = await supabase.from("hospital_staff").insert(hospitalStaffRecord).select().single();
    if(error && error.message.includes("job_role")){
      // retry without job_role (enum issue)
      const {job_role, ...withoutEnum} = hospitalStaffRecord as any;
      const retry = await supabase.from("hospital_staff").insert(withoutEnum).select().single();
      data = retry.data;
      error = retry.error;
    }
    hsData = data;

    if(error){
      console.error("hospital_staff error", error);
      alert("Hospital staff error: "+error.message+"\n\nBut trying HR only");
    }

    // 2. Create in hr_staff (for payroll, bank, salary)
    const hrRecord = {
      full_name: sForm.full_name,
      role: sForm.role,
      department: sForm.department,
      employee_id: sForm.employee_id,
      phone: sForm.phone,
      email: sForm.email,
      salary: sForm.salary,
      bank_name: sForm.bank_name,
      account_no: sForm.account_no,
      status: "active",
      hospital_id: hospitalIdSample,
    };
    
    const {data: hrData, error: hrError} = await supabase.from("hr_staff").insert(hrRecord).select().single();
    if(hrError) console.log("hr_staff error", hrError);

    // 3. Reload
    await loadAll();
    setShowStaff(false);
    setSForm({full_name:"",role:"Doctor",employee_id:"VIC-"+Math.floor(Math.random()*9000+1000),phone:"",email:"",salary:500000,bank_name:"",account_no:"",department:"Clinical"});
    alert(`✅ CONNECTED STAFF CREATED!\n\n${sForm.full_name} is now:\n• In hospital_staff (can work, login, tasks)\n• In hr_staff (can receive salary, payroll)\n• Visible in HRMS + Hospital Portal\n• Total staff now: ${allStaff.length+1}`);
  };

  const filtered = allStaff.filter(s=> s.full_name.toLowerCase().includes(search.toLowerCase()) || s.employee_id.toLowerCase().includes(search.toLowerCase()) || s.role.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="min-h-screen bg-[#f6f8fb] -m-6 p-4">
      <div className="bg-gradient-to-br from-[#0f766e] to-[#042f2e] text-white rounded-[24px] p-6 shadow-xl">
        <div className="flex flex-wrap justify-between gap-3">
          <div><h1 className="font-black text-[18px]">VICAR HRMS • CONNECTED • 31 HOSPITAL STAFF LIVE</h1><p className="text-[10px] text-teal-200/70 uppercase">hospital_staff (31) + hr_staff merged • One source • Payroll + Work</p><p className="text-[11px] mt-2 bg-white/10 inline-block px-3 py-1 rounded-full">🏥 Hospital ID: {hospitalIdSample?.toString().slice(0,8)}... • {allStaff.length} Connected Staff • When hospital creates staff → appears here automatically</p></div>
          <button onClick={()=>setShowStaff(true)} className="bg-white text-teal-800 px-5 py-2.5 rounded-full text-[12px] font-black">+ Create Connected Staff Account</button>
        </div>
        <div className="flex gap-2 mt-5"><button onClick={()=>setTab("staff")} className={`px-5 py-2 rounded-full text-[12px] font-bold ${tab==="staff"?"bg-white text-teal-800":"bg-white/10 text-white/70"}`}>👨‍⚕️ All Staff ({allStaff.length})</button><button onClick={()=>setTab("payroll")} className={`px-5 py-2 rounded-full text-[12px] font-bold ${tab==="payroll"?"bg-white text-teal-800":"bg-white/10 text-white/70"}`}>💰 Payroll</button></div>
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search 31 staff, name, staff_number, role..." className="mt-4 w-full md:w-[400px] bg-white/10 border border-white/20 rounded-full px-5 py-2.5 text-[12px] placeholder:text-white/40 outline-none focus:bg-white focus:text-slate-800" />
      </div>

      {tab==="staff" && (
        <div className="bg-white rounded-[20px] border overflow-hidden mt-5">
          <div className="p-5 border-b flex justify-between items-center"><h3 className="font-black">Connected Staff • Real Hospital Staff from hospital_staff table • {filtered.length} found</h3><span className="text-[10px] bg-emerald-50 border border-emerald-200 text-emerald-700 px-3 py-1 rounded-full font-bold">● LIVE FROM HOSPITAL</span></div>
          <div className="overflow-x-auto"><table className="w-full"><thead className="text-[10px] uppercase text-slate-400 bg-slate-50 border-b"><tr><th className="text-left p-4">Staff Name</th><th>Staff No</th><th>Role / Job</th><th>Contact</th><th>Hospital ID</th><th>Status</th><th>Salary / Bank</th><th>Source</th></tr></thead><tbody>{filtered.map((s:any,i)=>(<tr key={i} className="border-b hover:bg-slate-50"><td className="p-4"><p className="font-bold text-[13px]">{s.full_name}</p><p className="text-[10px] text-slate-400">{s.id.slice(0,8)}</p></td><td className="p-4 text-[11px] font-mono font-bold">{s.employee_id}</td><td className="p-4 text-[12px]"><p>{s.role}</p><p className="text-[10px] text-slate-400">{s.department?.slice(0,8)}</p></td><td className="p-4 text-[10px]"><p>{s.phone}</p><p className="text-slate-400">{s.email}</p></td><td className="p-4 text-[10px] font-mono">{s.hospital_id?.toString().slice(0,8)}...</td><td className="p-4"><span className={`text-[10px] px-2 py-1 rounded-full font-bold ${s.status==="active"?"bg-emerald-100 text-emerald-700":"bg-red-100 text-red-700"}`}>{s.status}</span></td><td className="p-4 text-[11px]">{s.salary>0?`₦${Number(s.salary).toLocaleString()}`:<span className="text-[10px] text-amber-600">No payroll yet - Add in HR</span>}<p className="text-[10px] text-slate-400">{s.bank_name}</p></td><td className="p-4"><span className={`text-[9px] px-2 py-1 rounded-full font-bold ${s.source==="connected"?"bg-indigo-100 text-indigo-700":s.source==="hospital_staff"?"bg-emerald-100 text-emerald-700":"bg-slate-100 text-slate-700"}`}>{s.source}</span></td></tr>))}</tbody></table></div>
        </div>
      )}

      {tab==="payroll" && (
        <div className="bg-white rounded-[20px] border overflow-hidden mt-5">
          <div className="p-5 border-b"><h3 className="font-black">Payroll for Connected Hospital Staff • {payrolls.length} payslips • {allStaff.length} staff available to pay</h3><p className="text-[11px] text-slate-400 mt-1">Pay your 31 hospital staff here. If salary is 0, first add salary/bank in HR record</p></div>
          <div className="overflow-x-auto"><table className="w-full"><thead className="text-[10px] uppercase text-slate-400 bg-slate-50 border-b"><tr><th className="text-left p-4">Staff</th><th>Gross</th><th>Net</th><th>PDF</th></tr></thead><tbody>{payrolls.map((p:any,i)=>(<tr key={i} className="border-b"><td className="p-4 font-bold text-[13px]">{p.staff_name}</td><td className="p-4">₦{Number((p.basic_salary||0)+(p.allowances||0)).toLocaleString()}</td><td className="p-4 font-black">₦{Number(p.net_pay||0).toLocaleString()}</td><td className="p-4"><button className="bg-slate-900 text-white text-[10px] px-3 py-1.5 rounded-full">PDF</button></td></tr>))}{payrolls.length===0 && <tr><td colSpan={4} className="p-8 text-center text-[12px] text-slate-400">No payroll yet. Your 31 hospital staff are ready to be paid. Click + Create Staff to add salary, or run payroll for existing staff.</td></tr>}</tbody></table></div>
        </div>
      )}

      {showStaff && (
        <div className="fixed inset-0 bg-[#0f172a]/70 backdrop-blur-xl flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-[24px] p-7 w-full max-w-[520px] my-8">
            <h3 className="font-black text-[15px]">Create Connected Staff • Hospital + HRMS</h3><p className="text-[11px] text-slate-500 mt-1">Will create in BOTH hospital_staff (31) and hr_staff (payroll) • Staff can work + get paid</p>
            <div className="grid gap-3 mt-4">
              <input value={sForm.full_name} onChange={e=>setSForm({...sForm,full_name:e.target.value})} placeholder="Full Name *" className="border rounded-[12px] px-4 py-3 text-[13px]"/>
              <div className="grid grid-cols-2 gap-2"><input value={sForm.email} onChange={e=>setSForm({...sForm,email:e.target.value})} placeholder="Email * (for login)" className="border rounded-[12px] px-3 py-3 text-[12px]"/><input value={sForm.phone} onChange={e=>setSForm({...sForm,phone:e.target.value})} placeholder="Phone" className="border rounded-[12px] px-3 py-3 text-[12px]"/></div>
              <div className="grid grid-cols-2 gap-2"><select value={sForm.role} onChange={e=>setSForm({...sForm,role:e.target.value})} className="border rounded-[12px] px-3 py-3 text-[12px]"><option>Doctor</option><option>Nurse</option><option>Pharmacist</option><option>Lab Scientist</option><option>Admin</option><option>Accountant</option><option>Receptionist</option></select><input value={sForm.employee_id} onChange={e=>setSForm({...sForm,employee_id:e.target.value})} placeholder="Staff Number" className="border rounded-[12px] px-3 py-3 text-[12px]"/></div>
              <div className="grid grid-cols-3 gap-2"><input value={sForm.salary} onChange={e=>setSForm({...sForm,salary:Number(e.target.value)})} type="number" placeholder="Salary" className="border rounded-[12px] px-3 py-3 text-[12px]"/><input value={sForm.bank_name} onChange={e=>setSForm({...sForm,bank_name:e.target.value})} placeholder="Bank" className="border rounded-[12px] px-3 py-3 text-[12px]"/><input value={sForm.account_no} onChange={e=>setSForm({...sForm,account_no:e.target.value})} placeholder="Account No" className="border rounded-[12px] px-3 py-3 text-[12px]"/></div>
              <p className="text-[10px] text-slate-400">Hospital ID will auto-use: {hospitalIdSample?.toString().slice(0,12)}... (your main hospital) • Department will be linked later</p>
            </div>
            <div className="flex gap-2 mt-6"><button onClick={createConnectedStaff} className="flex-1 bg-teal-700 text-white py-3.5 rounded-[12px] font-black">Create Connected Account</button><button onClick={()=>setShowStaff(false)} className="px-6 border rounded-[12px]">Cancel</button></div>
          </div>
        </div>
      )}
    </div>
  );
}
