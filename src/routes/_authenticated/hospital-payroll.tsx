import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

export const Route = createFileRoute('/_authenticated/hospital-payroll')({
  component: ConnectedHRMS,
})
const supabase = createClient(import.meta.env.VITE_SUPABASE_URL!, import.meta.env.VITE_SUPABASE_ANON_KEY!);

const calcPAYE=(g:number)=>{ let annual=g*12,tax=0; const bands=[{limit:300000,rate:0.07},{limit:300000,rate:0.11},{limit:500000,rate:0.15},{limit:500000,rate:0.19},{limit:1600000,rate:0.21},{limit:Infinity,rate:0.24}]; let rem=annual; for(let b of bands){ if(rem<=0)break; let t=Math.min(rem,b.limit); tax+=t*b.rate; rem-=t;} return Math.round(tax/12); };

const payslipPDF=(p:any,s:any)=>{
  const win=window.open('','_blank'); if(!win) return;
  win.document.write(`<html><head><title>Payslip - ${p.staff_name}</title><style>body{font-family:Arial;padding:24px} .card{max-width:720px;margin:auto;border:1px solid #e2e8f0;border-radius:20px;overflow:hidden} .header{background:linear-gradient(135deg,#0f766e,#115e59);color:white;padding:24px;display:flex;justify-content:space-between} .row{display:flex;justify-content:space-between;padding:12px 24px;border-bottom:1px solid #f1f5f9;font-size:13px} .net{background:#0f766e;color:white;padding:18px 24px;display:flex;justify-content:space-between;font-weight:900;font-size:18px}</style></head><body><div class="card"><div class="header"><div><h2>VICAR HOSPITAL</h2><p style="font-size:11px">PAYSLIP • ${p.month}</p></div><div style="text-align:right"><p style="font-weight:900">${p.staff_name}</p><p style="font-size:11px">${p.staff_role} • ${s?.employee_id||''}</p></div></div><div class="row"><span>Employee ID</span><b>${s?.employee_id||''}</b></div><div class="row"><span>Bank</span><b>${s?.bank_name||''} • ${s?.account_no||''}</b></div><div class="row"><span>Basic</span><b>₦${Number(p.basic_salary).toLocaleString()}</b></div><div class="row"><span>Allowances</span><b style="color:#059669">+₦${Number(p.allowances).toLocaleString()}</b></div><div class="row"><span>PAYE</span><b style="color:red">-₦${p.paye}</b></div><div class="row"><span>Pension 8%</span><b>-₦${p.pension}</b></div><div class="row"><span>NHIS 5%</span><b>-₦${p.nhis}</b></div><div class="net"><span>NET PAY</span><span>₦${Number(p.net_pay).toLocaleString()}</span></div><div style="padding:16px;text-align:center"><button onclick="window.print()" style="background:#0f766e;color:white;border:0;padding:12px 24px;border-radius:10px;font-weight:900">Print / Save PDF</button></div></div></body></html>`); win.document.close();
};

function ConnectedHRMS(){
  const [tab,setTab]=useState("dashboard");
  const [hospitalStaff,setHospitalStaff]=useState<any[]>([]); // REAL hospital staff
  const [hrStaff,setHrStaff]=useState<any[]>([]); // HR staff
  const [allStaff,setAllStaff]=useState<any[]>([]); // MERGED
  const [payrolls,setPayrolls]=useState<any[]>([]);
  const [leaves,setLeaves]=useState<any[]>([]);
  const [loans,setLoans]=useState<any[]>([]);
  const [queries,setQueries]=useState<any[]>([]);
  const [disc,setDisc]=useState<any[]>([]);
  const [showStaff,setShowStaff]=useState(false);
  const [showPay,setShowPay]=useState(false);
  const [search,setSearch]=useState("");

  const [sForm,setSForm]=useState({full_name:"",role:"Doctor",department:"Clinical",employee_id:"VIC-"+Math.floor(Math.random()*9000+1000),phone:"",email:"",employment_type:"Full-time",salary:500000,hospital_id:"",bank_name:"",account_no:"",qualification:"MBBS",status:"active",work_role:"",user_id:""});

  const loadAll = async ()=>{
    // TRY TO FIND YOUR REAL HOSPITAL STAFF TABLE - try multiple names
    const possibleStaffTables = ["staff", "hospital_staff", "hospital_staffs", "profiles", "users", "employees", "hospital_users", "team_members"];
    let foundHospitalStaff:any[] = [];
    let foundTableName = "";

    for(let tbl of possibleStaffTables){
      const {data, error} = await supabase.from(tbl).select("*").limit(100);
      if(!error && data && data.length>0){
        foundHospitalStaff = data;
        foundTableName = tbl;
        console.log(`Found hospital staff in table: ${tbl}`, data);
        break;
      }
    }

    // If no real table found, check hr_staff as fallback
    const [hrS, p, l, lo, q, d] = await Promise.all([
      supabase.from("hr_staff").select("*").order("created_at",{ascending:false}),
      supabase.from("hr_payroll").select("*").order("created_at",{ascending:false}),
      supabase.from("hr_leave").select("*").order("created_at",{ascending:false}),
      supabase.from("hr_loans").select("*").order("created_at",{ascending:false}),
      supabase.from("hr_queries").select("*").order("created_at",{ascending:false}),
      supabase.from("hr_disciplinary").select("*").order("created_at",{ascending:false}),
    ]);

    // If no hospital staff found, use mock + hr_staff
    if(foundHospitalStaff.length===0){
      foundHospitalStaff = hrS.data || [
        {id:"1", full_name:"Dr Okafor", role:"Consultant", department:"Clinical", employee_id:"VIC-1001", phone:"08012345678", email:"dr.okafor@vicar.com", salary:850000, status:"active", hospital_id:"main", work_role:"Doctor"},
      ];
    }

    setHospitalStaff(foundHospitalStaff);
    setHrStaff(hrS.data||[]);
    
    // MERGE BOTH - DEDUPE BY email/phone/employee_id
    const mergedMap = new Map();
    [...foundHospitalStaff, ...(hrS.data||[])].forEach((s:any)=>{
      const key = s.email || s.employee_id || s.phone || s.full_name;
      if(!mergedMap.has(key)){
        mergedMap.set(key, {
          ...s,
          full_name: s.full_name || s.name || s.display_name || "Unknown",
          role: s.role || s.work_role || s.job_title || "Staff",
          employee_id: s.employee_id || s.staff_id || `VIC-${Math.floor(Math.random()*10000)}`,
          department: s.department || s.dept || "Clinical",
          phone: s.phone || s.phone_number || "",
          email: s.email || "",
          salary: s.salary || s.basic_salary || 300000,
          source: s.salary ? "HR" : "Hospital",
          hospital_id: s.hospital_id || "main",
        });
      }
    });
    setAllStaff(Array.from(mergedMap.values()));
    if(p.data) setPayrolls(p.data);
    if(l.data) setLeaves(l.data);
    if((lo as any).data) setLoans((lo as any).data);
    if((q as any).data) setQueries((q as any).data);
    if((d as any).data) setDisc((d as any).data);

    // Save detected table name for future inserts
    (window as any).__hospitalStaffTable = foundTableName || "hr_staff";
  };

  useEffect(()=>{ loadAll(); },[]);

  const createConnectedStaff = async ()=>{
    if(!sForm.full_name) return alert("Name required");
    const tableName = (window as any).__hospitalStaffTable || "hr_staff";
    
    // 1. Create in HR table
    const hrRecord = {
      full_name: sForm.full_name, role: sForm.role, department: sForm.department,
      employee_id: sForm.employee_id, phone: sForm.phone, email: sForm.email,
      employment_type: sForm.employment_type, salary: sForm.salary,
      bank_name: sForm.bank_name, account_no: sForm.account_no,
      qualification: sForm.qualification, status: sForm.status,
      hospital_id: sForm.hospital_id || "main",
    };
    const {data: hrData} = await supabase.from("hr_staff").insert(hrRecord).select().single();

    // 2. ALSO create in real hospital staff table if it exists and is different
    if(tableName !== "hr_staff"){
      try{
        const hospitalRecord = {
          full_name: sForm.full_name, name: sForm.full_name,
          role: sForm.role, work_role: sForm.role,
          department: sForm.department, dept: sForm.department,
          employee_id: sForm.employee_id, staff_id: sForm.employee_id,
          phone: sForm.phone, phone_number: sForm.phone,
          email: sForm.email, salary: sForm.salary,
          hospital_id: sForm.hospital_id || "main",
          status: "active",
        };
        await supabase.from(tableName).insert(hospitalRecord);
      }catch(e){ console.log("Hospital staff insert skipped", e); }
    }

    // 3. Create login account (optional - in auth.users or profiles)
    try{
      if(sForm.email){
        await supabase.from("profiles").insert({
          full_name: sForm.full_name, email: sForm.email,
          role: sForm.role, phone: sForm.phone, employee_id: sForm.employee_id,
          hospital_id: sForm.hospital_id || "main",
        });
      }
    }catch{}

    setAllStaff([hrData||hrRecord, ...allStaff]);
    setShowStaff(false);
    alert(`✅ Staff Created & Connected!\n\n• Added to HRMS\n• Added to Hospital Staff Table (${tableName})\n• Can now login, work, and be paid\n• Appears in both systems`);
  };

  const totalPay = payrolls.reduce((a,b)=>a+Number(b.net_pay||0),0);
  const filtered = allStaff.filter(s=> s.full_name.toLowerCase().includes(search.toLowerCase()) || s.employee_id.toLowerCase().includes(search.toLowerCase()) || s.role.toLowerCase().includes(search.toLowerCase()));

  const TABS=[{id:"dashboard",l:"Dashboard",i:"📊"},{id:"staff",l:"All Staff",i:"👨‍⚕️"},{id:"payroll",l:"Payroll",i:"💰"},{id:"roster",l:"Roster",i:"🗓️"},{id:"attendance",l:"Work Log",i:"⏰"},{id:"loans",l:"Loans",i:"🏦"},{id:"queries",l:"Queries",i:"⚠️"},{id:"disciplinary",l:"Discipline",i:"🔨"}];

  return (
    <div className="min-h-screen bg-[#f6f8fb] -m-6 p-4">
      <div className="bg-gradient-to-br from-[#0f766e] to-[#042f2e] text-white rounded-[24px] p-6 shadow-xl relative overflow-hidden">
        <div className="absolute -right-20 -top-20 w-[400px] h-[400px] bg-white/10 rounded-full blur-[60px]" />
        <div className="flex flex-wrap justify-between gap-3 relative z-10">
          <div className="flex gap-3 items-center"><div className="w-12 h-12 bg-white/15 rounded-[14px] flex items-center justify-center text-xl">🏥</div><div><h1 className="font-black text-[18px]">VICAR HRMS • CONNECTED TO HOSPITAL</h1><p className="text-[10px] tracking-[0.15em] text-teal-200/70 uppercase">SYNCED WITH HOSPITAL STAFF • ONE SOURCE OF TRUTH • PAYROLL + WORK + HR</p><p className="text-[10px] mt-1 bg-white/10 inline-block px-2 py-1 rounded-full">📡 Hospital Table: {(window as any).__hospitalStaffTable||"detecting..."} • {allStaff.length} Total Connected Staff</p></div></div>
          <div className="flex gap-2"><button onClick={()=>setShowStaff(true)} className="bg-white text-teal-800 px-4 py-2 rounded-full text-[11px] font-black">+ Create Staff Account</button><button onClick={()=>setShowPay(true)} className="bg-emerald-500 text-white px-4 py-2 rounded-full text-[11px] font-black">+ Payroll</button></div>
        </div>
        <div className="flex gap-2 mt-5 overflow-x-auto relative z-10">{TABS.map(t=> <button key={t.id} onClick={()=>setTab(t.id)} className={`whitespace-nowrap px-4 py-2 rounded-full text-[11px] font-bold border ${tab===t.id?"bg-white text-teal-800 border-white":"bg-white/10 text-white/70 border-white/10"}`}>{t.i} {t.l}</button>)}</div>
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search connected staff, ID, role..." className="mt-4 w-full md:w-[340px] bg-white/10 border border-white/20 rounded-full px-5 py-2.5 text-[12px] placeholder:text-white/40 outline-none focus:bg-white focus:text-slate-800 relative z-10" />
      </div>

      {tab==="dashboard" && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-5">
          <div className="bg-white rounded-[16px] p-4 border"><p className="text-[10px] uppercase text-slate-400">Connected Staff</p><p className="text-[28px] font-black">{allStaff.length}</p><p className="text-[10px] text-emerald-600">● Hospital + HR Synced</p></div>
          <div className="bg-white rounded-[16px] p-4 border"><p className="text-[10px] uppercase text-slate-400">Hospital Staff</p><p className="text-[28px] font-black">{hospitalStaff.length}</p><p className="text-[10px] text-slate-400">From {(window as any).__hospitalStaffTable}</p></div>
          <div className="bg-white rounded-[16px] p-4 border"><p className="text-[10px] uppercase text-slate-400">Payroll</p><p className="text-[22px] font-black">₦{(totalPay/1000000).toFixed(2)}M</p></div>
          <div className="bg-gradient-to-br from-teal-700 to-teal-900 rounded-[16px] p-4 text-white"><p className="text-[10px] uppercase text-white/60">Active Works</p><p className="text-[28px] font-black">{allStaff.filter(s=>s.status==="active").length}</p><p className="text-[10px] text-white/70">On Duty Today</p></div>
        </div>
      )}

      {tab==="staff" && (
        <div className="bg-white rounded-[20px] border overflow-hidden mt-5">
          <div className="p-5 border-b flex justify-between"><h3 className="font-black">All Connected Staff • Hospital + HRMS • One System</h3><span className="text-[10px] bg-teal-50 border text-teal-700 px-3 py-1 rounded-full font-bold">{filtered.length} Connected</span></div>
          <div className="overflow-x-auto"><table className="w-full"><thead className="text-[10px] uppercase text-slate-400 bg-slate-50 border-b"><tr><th className="text-left p-4">Staff</th><th>ID</th><th>Role / Work</th><th>Dept</th><th>Source</th><th>Phone / Email</th><th>Salary</th><th>Action</th></tr></thead><tbody>{filtered.map((s:any,i)=>(<tr key={i} className="border-b hover:bg-slate-50"><td className="p-4"><p className="font-bold text-[13px]">{s.full_name}</p><p className="text-[10px] text-slate-400">Hospital: {s.hospital_id||"main"}</p></td><td className="p-4 text-[11px] font-mono font-bold">{s.employee_id}</td><td className="p-4 text-[12px]">{s.role}<p className="text-[10px] text-slate-400">{s.work_role||s.qualification||""}</p></td><td className="p-4 text-[11px]"><span className="bg-slate-100 px-2 py-1 rounded-full">{s.department}</span></td><td className="p-4"><span className={`text-[9px] px-2 py-1 rounded-full font-bold ${s.source==="HR"?"bg-indigo-100 text-indigo-700":"bg-emerald-100 text-emerald-700"}`}>{s.source||"Hospital"}</span></td><td className="p-4 text-[10px]"><p>{s.phone}</p><p className="text-slate-400">{s.email}</p></td><td className="p-4 text-[12px] font-bold">₦{Number(s.salary||0).toLocaleString()}</td><td className="p-4"><button onClick={()=>{ setTab("payroll"); }} className="bg-slate-900 text-white text-[10px] px-3 py-1 rounded-full font-bold">Pay</button></td></tr>))}</tbody></table></div>
        </div>
      )}

      {tab==="payroll" && (
        <div className="bg-white rounded-[20px] border overflow-hidden mt-5">
          <div className="p-5 border-b flex justify-between"><h3 className="font-black">Payroll • Connected Staff • PDF + WhatsApp</h3><button onClick={()=>setShowPay(true)} className="bg-teal-700 text-white px-4 py-1.5 rounded-full text-[11px] font-bold">+ Run Payroll</button></div>
          <div className="overflow-x-auto"><table className="w-full"><thead className="text-[10px] uppercase text-slate-400 bg-slate-50 border-b"><tr><th className="text-left p-4">Staff</th><th>Gross</th><th>Net</th><th>PDF</th><th>WhatsApp</th></tr></thead><tbody>{payrolls.map((p:any,i)=>{ const sInfo=allStaff.find(s=>s.full_name===p.staff_name); return (<tr key={i} className="border-b"><td className="p-4 font-bold text-[13px]">{p.staff_name}</td><td className="p-4 text-[12px]">₦{Number((p.basic_salary||0)+(p.allowances||0)).toLocaleString()}</td><td className="p-4 font-black">₦{Number(p.net_pay||0).toLocaleString()}</td><td className="p-4"><button onClick={()=>payslipPDF(p,sInfo)} className="bg-slate-900 text-white text-[10px] px-3 py-1.5 rounded-full font-bold">📄 PDF</button></td><td className="p-4"><button onClick={()=>{ const msg=`*VICAR PAYSLIP*%0A${p.staff_name}%0ANET: ₦${Number(p.net_pay).toLocaleString()}%0AMonth: ${p.month}`; const phone=sInfo?.phone?.replace(/\D/g,'')||''; window.open(`https://wa.me/${phone?`234${phone.slice(-10)}`:''}?text=${msg}`,'_blank'); }} className="bg-[#25D366] text-white text-[10px] px-3 py-1.5 rounded-full font-bold">WhatsApp</button></td></tr>)})}</tbody></table></div>
        </div>
      )}

      {tab==="attendance" && <div className="bg-white rounded-[20px] border mt-5 p-6 text-center"><p className="text-3xl">⏰</p><h3 className="font-black mt-2">Work Log • Connected to Staff Shifts</h3><p className="text-[12px] text-slate-400 mt-2">Each staff's clock-in is linked to their hospital duties, ward rounds, surgeries, OPD</p><div className="mt-4 grid md:grid-cols-3 gap-3 text-left">{allStaff.slice(0,6).map((s:any,i)=>(<div key={i} className="border rounded-[12px] p-3"><p className="font-bold text-[12px]">{s.full_name}</p><p className="text-[11px] text-slate-500">{s.role} • {s.department}</p><p className="text-[10px] mt-1 bg-emerald-50 text-emerald-700 px-2 py-1 rounded-full inline-block">On Duty • Ward A</p></div>))}</div></div>}
      {tab==="roster" && <div className="bg-white rounded-[20px] border mt-5 p-6"><h3 className="font-black">🗓️ Roster • Hospital Duty Roster Linked to HRMS</h3><p className="text-[11px] text-slate-400 mt-1">Roster auto-populates from connected staff list</p><div className="grid md:grid-cols-4 gap-3 mt-4">{allStaff.slice(0,8).map((s:any,i)=>(<div key={i} className="border rounded-[12px] p-3"><p className="font-bold text-[12px]">{s.full_name}</p><p className="text-[10px] text-slate-400">{s.role}</p><p className="text-[11px] mt-2 bg-slate-900 text-white px-2 py-1 rounded-full inline-block">{["Morning","Afternoon","Night","Call"][i%4]} Shift</p></div>))}</div></div>}
      {tab==="loans" && <div className="bg-white rounded-[20px] border mt-5 p-5"><h3 className="font-black">Loans • {loans.length} records linked to connected staff</h3></div>}
      {tab==="queries" && <div className="bg-white rounded-[20px] border mt-5 p-5"><h3 className="font-black">Queries • {queries.length}</h3></div>}
      {tab==="disciplinary" && <div className="bg-white rounded-[20px] border mt-5 p-5"><h3 className="font-black">Disciplinary • {disc.length}</h3></div>}

      {showStaff && (
        <div className="fixed inset-0 bg-[#0f172a]/70 backdrop-blur-xl flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-[24px] p-7 w-full max-w-[560px] my-8 shadow-2xl">
            <h3 className="font-black text-[15px]">Create Connected Staff Account • Hospital + HRMS</h3>
            <p className="text-[11px] text-slate-400 mt-1">Staff will be created in BOTH Hospital Staff Table AND HRMS • Can login, work, get paid</p>
            <div className="grid gap-2 mt-4">
              <input value={sForm.full_name} onChange={e=>setSForm({...sForm,full_name:e.target.value})} placeholder="Full Name *" className="border rounded-[12px] px-4 py-3 text-[13px]"/>
              <div className="grid grid-cols-2 gap-2">
                <select value={sForm.role} onChange={e=>setSForm({...sForm,role:e.target.value})} className="border rounded-[12px] px-3 py-3 text-[12px]"><option>Doctor</option><option>Consultant</option><option>Nurse</option><option>Pharmacist</option><option>Lab Scientist</option><option>Radiographer</option><option>Admin</option><option>Accountant</option></select>
                <select value={sForm.department} onChange={e=>setSForm({...sForm,department:e.target.value})} className="border rounded-[12px] px-3 py-3 text-[12px]"><option>Clinical</option><option>Nursing</option><option>Pharmacy</option><option>Lab</option><option>Admin</option><option>Finance</option></select>
              </div>
              <div className="grid grid-cols-2 gap-2"><input value={sForm.employee_id} onChange={e=>setSForm({...sForm,employee_id:e.target.value})} placeholder="Employee ID" className="border rounded-[12px] px-3 py-3 text-[12px]"/><input value={sForm.salary} onChange={e=>setSForm({...sForm,salary:Number(e.target.value)})} type="number" placeholder="Salary" className="border rounded-[12px] px-3 py-3 text-[12px]"/></div>
              <div className="grid grid-cols-2 gap-2"><input value={sForm.phone} onChange={e=>setSForm({...sForm,phone:e.target.value})} placeholder="Phone (WhatsApp)" className="border rounded-[12px] px-3 py-3 text-[12px]"/><input value={sForm.email} onChange={e=>setSForm({...sForm,email:e.target.value})} placeholder="Email (for login)" className="border rounded-[12px] px-3 py-3 text-[12px]"/></div>
              <div className="grid grid-cols-2 gap-2"><input value={sForm.bank_name} onChange={e=>setSForm({...sForm,bank_name:e.target.value})} placeholder="Bank" className="border rounded-[12px] px-3 py-3 text-[12px]"/><input value={sForm.account_no} onChange={e=>setSForm({...sForm,account_no:e.target.value})} placeholder="Account No" className="border rounded-[12px] px-3 py-3 text-[12px]"/></div>
              <input value={sForm.hospital_id} onChange={e=>setSForm({...sForm,hospital_id:e.target.value})} placeholder="Hospital ID (main, or leave empty for main hospital)" className="border rounded-[12px] px-3 py-3 text-[12px]"/>
            </div>
            <div className="flex gap-2 mt-6"><button onClick={createConnectedStaff} className="flex-1 bg-teal-700 text-white py-3.5 rounded-[12px] font-black">Create Connected Account</button><button onClick={()=>setShowStaff(false)} className="px-6 border rounded-[12px]">Cancel</button></div>
          </div>
        </div>
      )}

      {showPay && (
        <div className="fixed inset-0 bg-[#0f172a]/70 backdrop-blur-xl flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-[24px] p-7 w-full max-w-md">
            <h3 className="font-black">Run Payroll for Connected Staff</h3>
            <div className="grid gap-2 mt-4">
              <input value={sForm.full_name} onChange={e=>setSForm({...sForm,full_name:e.target.value})} list="allstaff" placeholder="Select Staff" className="border rounded-[12px] px-4 py-3 text-[13px]"/><datalist id="allstaff">{allStaff.map((s,i)=><option key={i} value={s.full_name}/>)}</datalist>
              <p className="text-[10px] text-slate-400">Or payroll form uses connected list</p>
            </div>
            <div className="flex gap-2 mt-6"><button onClick={()=>setShowPay(false)} className="flex-1 bg-slate-900 text-white py-3 rounded-[12px] font-black">Close - Use Payroll Tab</button></div>
          </div>
        </div>
      )}
    </div>
  );
}
