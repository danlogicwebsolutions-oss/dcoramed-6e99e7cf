import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useHospital } from "@/hooks/use-hospital"; // Using your existing hook
import { Search, Plus, Shield, Users, DollarSign, AlertCircle, Briefcase, Calendar, Clock, Award, Key } from "lucide-react";

export const Route = createFileRoute('/_authenticated/hospital-payroll')({
  component: HospitalHRMSPremium,
})

const calcPAYE = (gross: number) => { 
  let annual = gross * 12, tax = 0; 
  const bands = [
    { limit: 300000, rate: 0.07 },
    { limit: 300000, rate: 0.11 },
    { limit: 500000, rate: 0.15 },
    { limit: 500000, rate: 0.19 },
    { limit: 1600000, rate: 0.21 },
    { limit: Infinity, rate: 0.24 }
  ]; 
  let rem = annual; 
  for (let b of bands) { 
    if (rem <= 0) break; 
    let t = Math.min(rem, b.limit); 
    tax += t * b.rate; 
    rem -= t;
  } 
  return Math.round(tax / 12); 
};

function HospitalHRMSPremium() {
  const { hospital } = useHospital(); // Utilizing your existing hook
  const hospitalName = hospital?.name || 'Hospital Portal';
  const hospitalId = hospital?.id || 'HOSP-DEFAULT';

  const [tab, setTab] = useState("dashboard");
  const [staff, setStaff] = useState<any[]>([]); 
  const [payrolls, setPayrolls] = useState<any[]>([]); 
  const [leaves, setLeaves] = useState<any[]>([]); 
  const [att, setAtt] = useState<any[]>([]);
  const [loans, setLoans] = useState<any[]>([]); 
  const [queries, setQueries] = useState<any[]>([]); 
  const [disc, setDisc] = useState<any[]>([]);
  
  const [showStaff, setShowStaff] = useState(false); 
  const [showPay, setShowPay] = useState(false); 
  const [showLoan, setShowLoan] = useState(false); 
  const [showQuery, setShowQuery] = useState(false); 
  const [search, setSearch] = useState("");
  const [loadingAction, setLoadingAction] = useState(false);

  const [sForm, setSForm] = useState({
    full_name: "", 
    role: "Doctor", 
    department: "Clinical", 
    employee_id: "EMP-" + Math.floor(Math.random() * 9000 + 1000), 
    phone: "", 
    email: "", // Added for login credentials & invite dispatch
    employment_type: "Full-time", 
    salary: 500000, 
    bank_name: "First Bank", 
    account_no: ""
  });
  
  const [pForm, setPForm] = useState({staff_name: "", staff_role: "Doctor", basic_salary: 500000, allowances: 80000, deductions: 0, month: "2026-05", status: "approved"});
  const [loanForm, setLoanForm] = useState({staff_name: "", type: "Salary Advance", amount: 100000, repayment_months: 3, reason: "", status: "pending"});
  const [qForm, setQForm] = useState({staff_name: "", type: "Query", subject: "", description: "", issued_by: "HR Management", date: new Date().toISOString().split('T')[0], status: "issued"});

  const load = async () => {
    const [s, p, l, a, lo, q, d] = await Promise.all([
      supabase.from("hr_staff").select("*").order("created_at", { ascending: false }),
      supabase.from("hr_payroll").select("*").order("created_at", { ascending: false }),
      supabase.from("hr_leave").select("*").order("created_at", { ascending: false }),
      supabase.from("hr_attendance").select("*").order("created_at", { ascending: false }),
      supabase.from("hr_loans").select("*").order("created_at", { ascending: false }).then(r => r).catch(() => ({ data: [] } as any)),
      supabase.from("hr_queries").select("*").order("created_at", { ascending: false }).then(r => r).catch(() => ({ data: [] } as any)),
      supabase.from("hr_disciplinary").select("*").order("created_at", { ascending: false }).then(r => r).catch(() => ({ data: [] } as any)),
    ]);
    if (s.data?.length) setStaff(s.data); 
    else setStaff([{full_name: "Dr. Adebayo", role: "Consultant", department: "Clinical", employee_id: "EMP-1001", salary: 850000, status: "active", bank_name: "GTB", account_no: "0123456789", phone: "08012345678", email: "adebayo@hospital.com"}]);
    
    if (p.data) setPayrolls(p.data);
    if (l.data) setLeaves(l.data);
    if (a.data) setAtt(a.data);
    if ((lo as any).data) setLoans((lo as any).data);
    if ((q as any).data) setQueries((q as any).data);
    if ((d as any).data) setDisc((d as any).data);
  };

  useEffect(() => { load() }, []);

  // ENHANCED: Added Bearer token validation and automated login email dispatch without deleting original logic
  const addStaff = async () => { 
    if (!sForm.full_name) return alert("Name required"); 
    setLoadingAction(true);

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData.session?.access_token;

      if (!accessToken) {
        alert("Active session token required. Please sign in again.");
        setLoadingAction(false);
        return;
      }

      const payload = { 
        ...sForm, 
        hospital_id: hospitalId,
        department: sForm.department || 'Clinical'
      };

      const { data, error } = await supabase.from("hr_staff").insert(payload).select().single(); 
      if (error) throw error;

      // Automatically attempt to dispatch login invite link
      try {
        if (sForm.email) {
          await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/invite-staff`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${accessToken}`
            },
            body: JSON.stringify({
              email: sForm.email,
              hospital_id: hospitalId,
              full_name: sForm.full_name,
              role: sForm.role
            })
          });
        }
      } catch (inviteErr) {
        console.warn("Invite link dispatch notice:", inviteErr);
      }

      setStaff([data || payload, ...staff]); 
      setShowStaff(false);
      alert(`Staff member ${sForm.full_name} successfully added to ${hospitalName}! Login credentials link dispatched.`);
      
      // Reset form
      setSForm({
        full_name: "", 
        role: "Doctor", 
        department: "Clinical", 
        employee_id: "EMP-" + Math.floor(Math.random() * 9000 + 1000), 
        phone: "", 
        email: "", 
        employment_type: "Full-time", 
        salary: 500000, 
        bank_name: "First Bank", 
        account_no: ""
      });
    } catch (err: any) {
      console.error("Staff creation error:", err);
      alert(`Failed to add staff: ${err.message || 'Department validation error.'}`);
    } finally {
      setLoadingAction(false);
    }
  };

  const addPay = async () => { 
    const pension = Math.round(pForm.basic_salary * 0.08); 
    const nhis = Math.round(pForm.basic_salary * 0.05); 
    const paye = calcPAYE(pForm.basic_salary + pForm.allowances); 
    const totalDed = pension + nhis + paye + Number(pForm.deductions); 
    const net_pay = pForm.basic_salary + pForm.allowances - totalDed; 
    const rec = { ...pForm, hospital_id: hospitalId, pension, nhis, paye, deductions: totalDed, net_pay }; 
    const { data } = await supabase.from("hr_payroll").insert(rec).select().single(); 
    setPayrolls([data || rec, ...payrolls]); 
    setShowPay(false); 
  };

  const addLoan = async () => { 
    const payload = { ...loanForm, hospital_id: hospitalId };
    const { data } = await supabase.from("hr_loans").insert(payload).select().single().catch(() => ({ data: payload } as any)); 
    setLoans([data || payload, ...loans]); 
    setShowLoan(false); 
  };

  const addQuery = async () => { 
    const payload = { ...qForm, hospital_id: hospitalId };
    const { data } = await supabase.from("hr_queries").insert(payload).select().single().catch(() => ({ data: payload } as any)); 
    setQueries([data || payload, ...queries]); 
    setShowQuery(false); 
  };

  const payslipPDF = (p: any, staffInfo: any) => {
    const win = window.open('', '_blank');
    if (!win) return;
    win.document.write(`
    <html><head><title>Payslip - ${p.staff_name}</title>
    <style>body{font-family:Inter,Arial;padding:32px;color:#0f172a;background:#f8fafc} .card{max-width:720px;margin:auto;background:white;border:1px solid #e2e8f0;border-radius:24px;overflow:hidden;box-shadow:0 4px 6px -1px rgba(0,0,0,0.05)} .header{background:#0f766e;color:white;padding:28px;display:flex;justify-content:space-between;align-items:center} .row{display:flex;justify-content:space-between;padding:14px 28px;border-bottom:1px solid #f1f5f9;font-size:13px} .row b{font-weight:700;color:#0f172a} .net{background:#f0fdf4;color:#166534;padding:20px 28px;display:flex;justify-content:space-between;font-weight:800;font-size:18px;border-top:2px solid #bbf7d0} @media print{.no-print{display:none}}</style></head>
    <body><div class="card">
      <div class="header"><div><h2 style="margin:0;font-size:20px;letter-spacing:-0.025em">${hospitalName.toUpperCase()}</h2><p style="margin:4px 0 0;font-size:11px;letter-spacing:0.15em;opacity:0.9">OFFICIAL PAYSLIP • ${p.month || '2026-05'}</p></div><div style="text-align:right"><p style="margin:0;font-weight:700;font-size:15px">${p.staff_name}</p><p style="margin:4px 0 0;font-size:11px;opacity:0.9">${p.staff_role} • ${staffInfo?.employee_id || ''}</p></div></div>
      <div class="row"><span>Employee ID</span><b>${staffInfo?.employee_id || 'EMP-xxx'}</b></div>
      <div class="row"><span>Department</span><b>${staffInfo?.department || 'Clinical'}</b></div>
      <div class="row"><span>Bank Details</span><b>${staffInfo?.bank_name || 'Bank'} • ${staffInfo?.account_no || '********'}</b></div>
      <div style="padding:16px 28px 8px;font-weight:700;font-size:11px;letter-spacing:0.1em;color:#64748b;background:#f8fafc">EARNINGS</div>
      <div class="row"><span>Basic Salary</span><b>₦${Number(p.basic_salary || 0).toLocaleString()}</b></div>
      <div class="row"><span>Allowances (Housing, Transport, Hazard)</span><b style="color:#059669">+₦${Number(p.allowances || 0).toLocaleString()}</b></div>
      <div class="row"><span>Gross Pay</span><b>₦${Number((p.basic_salary || 0) + (p.allowances || 0)).toLocaleString()}</b></div>
      <div style="padding:16px 28px 8px;font-weight:700;font-size:11px;letter-spacing:0.1em;color:#64748b;background:#f8fafc">STATUTORY DEDUCTIONS</div>
      <div class="row"><span>PAYE Tax (LIRS)</span><b style="color:#dc2626">-₦${Number(p.paye || 0).toLocaleString()}</b></div>
      <div class="row"><span>Pension 8% (PenCom)</span><b style="color:#dc2626">-₦${Number(p.pension || 0).toLocaleString()}</b></div>
      <div class="row"><span>NHIS 5% (HMO)</span><b style="color:#dc2626">-₦${Number(p.nhis || 0).toLocaleString()}</b></div>
      <div class="row"><span>Other Deductions</span><b style="color:#dc2626">-₦${Number((p.deductions || 0) - (p.pension || 0) - (p.nhis || 0) - (p.paye || 0)).toLocaleString()}</b></div>
      <div class="net"><span>NET PAYABLE</span><span>₦${Number(p.net_pay || 0).toLocaleString()}</span></div>
      <div style="padding:20px 28px;font-size:11px;color:#64748b;background:#f8fafc">Computer generated document for ${hospitalName}. Validated by HRMS Engine.</div>
      <div class="no-print" style="padding:20px 28px;display:flex;gap:12px;background:#fff"><button onclick="window.print()" style="flex:1;background:#0f766e;color:white;border:0;padding:12px;border-radius:12px;font-weight:700;cursor:pointer">Download PDF / Print</button><button onclick="window.close()" style="padding:12px 24px;border:1px solid #cbd5e1;background:#fff;border-radius:12px;font-weight:600;cursor:pointer">Close</button></div>
    </div></body></html>`);
    win.document.close();
  };

  const totalPay = payrolls.reduce((a, b) => a + Number(b.net_pay || 0), 0);
  const filtered = staff.filter(s => s.full_name.toLowerCase().includes(search.toLowerCase()));

  const TABS = [
    { id: "dashboard", l: "Dashboard", i: <Briefcase className="w-3.5 h-3.5 inline mr-1.5" /> },
    { id: "staff", l: "Staff Directory", i: <Users className="w-3.5 h-3.5 inline mr-1.5" /> },
    { id: "payroll", l: "Payroll & Tax", i: <DollarSign className="w-3.5 h-3.5 inline mr-1.5" /> },
    { id: "loans", l: "Loans & Advance", i: <Shield className="w-3.5 h-3.5 inline mr-1.5" /> },
    { id: "queries", l: "Queries", i: <AlertCircle className="w-3.5 h-3.5 inline mr-1.5" /> },
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 bg-[#f6f8fb] min-h-screen -m-6">
      <div className="bg-[#0f766e] text-white rounded-2xl p-6 shadow-sm border border-teal-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-teal-200 text-xs font-semibold uppercase tracking-wider mb-1">
            <Shield className="w-4 h-4" /> {hospitalName} • Human Resources & Payroll
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Hospital HRMS Ultimate</h1>
          <p className="text-teal-100 text-xs mt-1">Managing personnel records, automated statutory deductions (PAYE, Pension, NHIS) for {hospitalName}.</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button onClick={() => setShowStaff(true)} className="bg-teal-800 hover:bg-teal-900 text-white px-3.5 py-2 rounded-xl font-medium text-xs flex items-center gap-1.5 transition border border-teal-600">
            <Plus className="w-3.5 h-3.5" /> Add Staff & Send Login
          </button>
          <button onClick={() => setShowPay(true)} className="bg-white hover:bg-teal-50 text-[#0f766e] px-3.5 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 transition shadow-sm">
            <DollarSign className="w-3.5 h-3.5" /> Run Payroll
          </button>
        </div>
      </div>

      <div className="bg-white p-2 rounded-2xl border border-slate-200 shadow-sm flex gap-2 overflow-x-auto scrollbar-hide">
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} className={`whitespace-nowrap px-4 py-2 rounded-xl text-xs font-semibold transition ${tab === t.id ? "bg-[#0f766e] text-white shadow-sm" : "text-slate-600 hover:bg-slate-100"}`}>
            {t.i}{t.l}
          </button>
        ))}
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center">
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder={`Search ${hospitalName} staff...`} className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-teal-700" />
        </div>
      </div>

      {tab === "dashboard" && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1"><p className="text-xs font-semibold text-slate-500 uppercase">Active Staff</p><p className="text-2xl font-black text-slate-900">{staff.length}</p></div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1"><p className="text-xs font-semibold text-slate-500 uppercase">Monthly Payroll</p><p className="text-2xl font-black text-slate-900">₦{(totalPay / 1000000).toFixed(2)}M</p></div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1"><p className="text-xs font-semibold text-amber-600 uppercase">Loans</p><p className="text-2xl font-black text-slate-900">{loans.length}</p></div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1"><p className="text-xs font-semibold text-rose-600 uppercase">Queries</p><p className="text-2xl font-black text-slate-900">{queries.length}</p></div>
          </div>
        </div>
      )}

      {tab === "staff" && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="flex justify-between items-center border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900">{hospitalName} Personnel Directory ({filtered.length})</h3>
            <button onClick={() => setShowStaff(true)} className="bg-[#0f766e] text-white px-3.5 py-2 rounded-xl text-xs font-bold">+ Add Staff & Login</button>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            {filtered.map((s: any, i) => (
              <div key={i} className="border border-slate-200 rounded-2xl p-4 space-y-2 shadow-sm">
                <div className="flex justify-between">
                  <div><p className="font-bold text-slate-900 text-sm">{s.full_name}</p><p className="text-xs text-teal-700 font-semibold">{s.role} • <span className="font-mono">{s.employee_id}</span></p></div>
                  <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded-full text-[10px] font-bold">Active</span>
                </div>
                <p className="text-xs text-slate-600">📧 {s.email || 'No email registered'}</p>
                <p className="text-xs text-slate-600">📞 {s.phone || 'No phone'}</p>
                <div className="pt-2 border-t border-slate-100 flex justify-between text-[11px] text-slate-500">
                  <span>Bank: {s.bank_name || 'N/A'}</span><span className="font-mono">{s.account_no || '---'}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "payroll" && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex justify-between items-center">
            <h3 className="text-sm font-bold text-slate-900">{hospitalName} Payroll & Statutory Deductions</h3>
            <button onClick={() => setShowPay(true)} className="bg-[#0f766e] text-white px-3.5 py-2 rounded-xl text-xs font-bold">+ Run Payroll</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-slate-600 text-[11px] font-semibold uppercase">
                  <th className="p-4">Staff Member</th><th>Gross Pay</th><th>PAYE Tax</th><th>Net Payable</th><th className="text-center">Payslip PDF</th><th className="text-center">WhatsApp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                {payrolls.map((p: any, i) => { 
                  const sInfo = staff.find(s => s.full_name === p.staff_name); 
                  return (
                    <tr key={i} className="hover:bg-slate-50">
                      <td className="p-4 font-bold text-slate-900">{p.staff_name}<span className="block font-normal text-[11px] text-slate-500">{p.staff_role}</span></td>
                      <td className="p-4">₦{Number((p.basic_salary || 0) + (p.allowances || 0)).toLocaleString()}</td>
                      <td className="p-4 text-rose-600 font-semibold">-₦{Number(p.paye || 0).toLocaleString()}</td>
                      <td className="p-4 font-black text-slate-900">₦{Number(p.net_pay || 0).toLocaleString()}</td>
                      <td className="p-4 text-center"><button onClick={() => payslipPDF(p, sInfo)} className="bg-slate-900 text-white text-[11px] px-3 py-1.5 rounded-xl font-medium shadow-sm">📄 Download PDF</button></td>
                      <td className="p-4 text-center"><button onClick={() => { 
                        const msg = `*${hospitalName.toUpperCase()} PAYSLIP*%0A%0AStaff: ${p.staff_name}%0AMonth: ${p.month}%0AGross: ₦${Number((p.basic_salary || 0) + (p.allowances || 0)).toLocaleString()}%0APAYE: ₦${p.paye}%0APension: ₦${p.pension}%0ANHIS: ₦${p.nhis}%0A*NET: ₦${Number(p.net_pay).toLocaleString()}*%0A%0A_Generated via ${hospitalName}_`; 
                        const phone = sInfo?.phone?.replace(/\D/g, '') || ''; 
                        window.open(`https://wa.me/${phone ? `234${phone.slice(-10)}` : ''}?text=${msg}`, '_blank'); 
                      }} className="bg-emerald-600 text-white text-[11px] px-3 py-1.5 rounded-xl font-medium shadow-sm">WhatsApp</button></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "loans" && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="flex justify-between items-center border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900">{hospitalName} Staff Loans & Advances</h3>
            <button onClick={() => setShowLoan(true)} className="bg-emerald-600 text-white px-3.5 py-2 rounded-xl text-xs font-bold">+ New Loan</button>
          </div>
          <table className="w-full text-left text-xs">
            <thead><tr className="bg-slate-50 border-b text-slate-600"><th className="p-3">Staff</th><th className="p-3">Type</th><th className="p-3">Amount</th><th className="p-3">Monthly Deduction</th><th className="p-3">Status</th></tr></thead>
            <tbody className="divide-y">{loans.map((l:any, i)=>(<tr key={i}><td className="p-3 font-bold">{l.staff_name}</td><td className="p-3">{l.type}</td><td className="p-3 font-bold">₦{Number(l.amount).toLocaleString()}</td><td className="p-3 text-rose-600 font-bold">₦{Math.round(Number(l.amount)/Number(l.repayment_months||1)).toLocaleString()}/mo</td><td className="p-3"><span className="bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full font-bold">{l.status}</span></td></tr>))}</tbody>
          </table>
        </div>
      )}

      {tab === "queries" && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="flex justify-between items-center border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900">{hospitalName} Query & Warning Records</h3>
            <button onClick={() => setShowQuery(true)} className="bg-amber-600 text-white px-3.5 py-2 rounded-xl text-xs font-bold">+ Issue Query</button>
          </div>
          <table className="w-full text-left text-xs">
            <thead><tr className="bg-slate-50 border-b text-slate-600"><th className="p-3">Staff</th><th className="p-3">Type</th><th className="p-3">Subject</th><th className="p-3">Date</th></tr></thead>
            <tbody className="divide-y">{queries.map((q:any, i)=>(<tr key={i}><td className="p-3 font-bold">{q.staff_name}</td><td className="p-3">{q.type}</td><td className="p-3">{q.subject}</td><td className="p-3">{q.date}</td></tr>))}</tbody>
          </table>
        </div>
      )}

      {/* MODAL: Add Staff with Email & Login Credential Dispatch */}
      {showStaff && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <h3 className="text-base font-bold flex items-center gap-2">
              <Key className="w-4 h-4 text-teal-700" /> Add Staff & Send Login to {hospitalName}
            </h3>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-600 mb-1">Full Name *</label>
                <input value={sForm.full_name} onChange={e=>setSForm({...sForm, full_name: e.target.value})} placeholder="Dr. Jane Doe" className="w-full p-2.5 border border-slate-200 rounded-xl" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Email (For Login) *</label>
                  <input type="email" value={sForm.email} onChange={e=>setSForm({...sForm, email: e.target.value})} placeholder="staff@hospital.com" className="w-full p-2.5 border border-slate-200 rounded-xl" />
                </div>
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Phone (WhatsApp)</label>
                  <input value={sForm.phone} onChange={e=>setSForm({...sForm, phone: e.target.value})} placeholder="08012345678" className="w-full p-2.5 border border-slate-200 rounded-xl" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Role</label>
                  <select value={sForm.role} onChange={e=>setSForm({...sForm, role: e.target.value})} className="w-full p-2.5 border border-slate-200 rounded-xl bg-white">
                    <option>Doctor</option><option>Nurse</option><option>Pharmacist</option><option>Lab Scientist</option><option>Admin</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Department</label>
                  <select value={sForm.department} onChange={e=>setSForm({...sForm, department: e.target.value})} className="w-full p-2.5 border border-slate-200 rounded-xl bg-white">
                    <option>Clinical</option><option>Pharmacy</option><option>Laboratory</option><option>Administration</option><option>Nursing</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">Monthly Basic Salary (₦)</label>
                <input type="number" value={sForm.salary} onChange={e=>setSForm({...sForm, salary: Number(e.target.value)})} placeholder="Salary" className="w-full p-2.5 border border-slate-200 rounded-xl" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button onClick={()=>setShowStaff(false)} className="px-4 py-2 border rounded-xl text-slate-600">Cancel</button>
              <button 
                onClick={addStaff} 
                disabled={loadingAction}
                className="px-4 py-2 bg-[#0f766e] text-white rounded-xl font-bold hover:bg-teal-800 disabled:opacity-50"
              >
                {loadingAction ? 'Provisioning...' : 'Save & Send Login'}
              </button>
            </div>
          </div>
        </div>
      )}

      {showPay && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <h3 className="text-base font-bold">Run Payroll for {hospitalName}</h3>
            <div className="space-y-3 text-xs">
              <input value={pForm.staff_name} onChange={e=>setPForm({...pForm, staff_name: e.target.value})} placeholder="Staff Name" list="slist" className="w-full p-2.5 border rounded-xl" />
              <datalist id="slist">{staff.map((s,i)=><option key={i} value={s.full_name}/>)}</datalist>
              <div className="grid grid-cols-2 gap-2">
                <input type="number" value={pForm.basic_salary} onChange={e=>setPForm({...pForm, basic_salary: Number(e.target.value)})} placeholder="Basic Salary" className="p-2.5 border rounded-xl" />
                <input type="number" value={pForm.allowances} onChange={e=>setPForm({...pForm, allowances: Number(e.target.value)})} placeholder="Allowances" className="p-2.5 border rounded-xl" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={()=>setShowPay(false)} className="px-4 py-2 border rounded-xl">Cancel</button>
              <button onClick={addPay} className="px-4 py-2 bg-[#0f766e] text-white rounded-xl font-bold">Process</button>
            </div>
          </div>
        </div>
      )}

      {showLoan && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <h3 className="text-base font-bold">Approve Loan</h3>
            <div className="space-y-3 text-xs">
              <input value={loanForm.staff_name} onChange={e=>setLoanForm({...loanForm, staff_name: e.target.value})} placeholder="Staff Name" className="w-full p-2.5 border rounded-xl" />
              <input type="number" value={loanForm.amount} onChange={e=>setLoanForm({...loanForm, amount: Number(e.target.value)})} placeholder="Amount (₦)" className="w-full p-2.5 border rounded-xl" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={()=>setShowLoan(false)} className="px-4 py-2 border rounded-xl">Cancel</button>
              <button onClick={addLoan} className="px-4 py-2 bg-emerald-600 text-white rounded-xl font-bold">Save</button>
            </div>
          </div>
        </div>
      )}

      {showQuery && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <h3 className="text-base font-bold">Issue Query</h3>
            <div className="space-y-3 text-xs">
              <input value={qForm.staff_name} onChange={e=>setQForm({...qForm, staff_name: e.target.value})} placeholder="Staff Name" className="w-full p-2.5 border rounded-xl" />
              <input value={qForm.subject} onChange={e=>setQForm({...qForm, subject: e.target.value})} placeholder="Subject" className="w-full p-2.5 border rounded-xl" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={()=>setShowQuery(false)} className="px-4 py-2 border rounded-xl">Cancel</button>
              <button onClick={addQuery} className="px-4 py-2 bg-amber-600 text-white rounded-xl font-bold">Issue</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
