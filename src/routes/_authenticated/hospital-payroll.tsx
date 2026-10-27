import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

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

const payslipPDF = (p: any, staffInfo: any) => {
  const win = window.open('', '_blank');
  if (!win) return;
  win.document.write(`
  <html><head><title>Payslip - ${p.staff_name}</title>
  <style>body{font-family:Inter,Arial;padding:24px;color:#0f172a} .card{max-width:720px;margin:auto;border:1px solid #e2e8f0;border-radius:20px;overflow:hidden} .header{background:linear-gradient(135deg,#0f766e,#115e59);color:white;padding:24px;display:flex;justify-content:space-between} .row{display:flex;justify-content:space-between;padding:12px 24px;border-bottom:1px solid #f1f5f9;font-size:13px} .row b{font-weight:900} .net{background:#0f766e;color:white;padding:18px 24px;display:flex;justify-content:space-between;font-weight:900;font-size:18px} @media print{.no-print{display:none}}</style></head>
  <body><div class="card">
    <div class="header"><div><h2 style="margin:0">VICAR HOSPITAL</h2><p style="margin:4px 0 0;font-size:11px;letter-spacing:0.2em;opacity:0.8">PAYSLIP • ${p.month || '2026-05'}</p></div><div style="text-align:right"><p style="margin:0;font-weight:900">${p.staff_name}</p><p style="margin:4px 0 0;font-size:11px">${p.staff_role} • ${staffInfo?.employee_id || ''}</p></div></div>
    <div class="row"><span>Employee ID</span><b>${staffInfo?.employee_id || 'VIC-xxx'}</b></div>
    <div class="row"><span>Department</span><b>${staffInfo?.department || 'Clinical'}</b></div>
    <div class="row"><span>Bank</span><b>${staffInfo?.bank_name || ''} • ${staffInfo?.account_no || ''}</b></div>
    <div style="padding:16px 24px 8px;font-weight:900;font-size:11px;letter-spacing:0.15em;color:#64748b">EARNINGS</div>
    <div class="row"><span>Basic Salary</span><b>₦${Number(p.basic_salary || 0).toLocaleString()}</b></div>
    <div class="row"><span>Allowances (Housing, Transport, Hazard)</span><b style="color:#059669">+₦${Number(p.allowances || 0).toLocaleString()}</b></div>
    <div class="row"><span>Gross Pay</span><b>₦${Number((p.basic_salary || 0) + (p.allowances || 0)).toLocaleString()}</b></div>
    <div style="padding:16px 24px 8px;font-weight:900;font-size:11px;letter-spacing:0.15em;color:#64748b">DEDUCTIONS</div>
    <div class="row"><span>PAYE Tax (LIRS)</span><b style="color:#dc2626">-₦${Number(p.paye || 0).toLocaleString()}</b></div>
    <div class="row"><span>Pension 8% (PenCom)</span><b style="color:#dc2626">-₦${Number(p.pension || 0).toLocaleString()}</b></div>
    <div class="row"><span>NHIS 5% (HMO)</span><b style="color:#dc2626">-₦${Number(p.nhis || 0).toLocaleString()}</b></div>
    <div class="row"><span>Other Deductions</span><b style="color:#dc2626">-₦${Number((p.deductions || 0) - (p.pension || 0) - (p.nhis || 0) - (p.paye || 0)).toLocaleString()}</b></div>
    <div class="net"><span>NET PAY</span><span>₦${Number(p.net_pay || 0).toLocaleString()}</span></div>
    <div style="padding:16px 24px;font-size:10px;color:#94a3b8">This is a computer generated payslip. Pension: ${staffInfo?.bank_name || 'PFA'} • NHIS HMO Active • For queries contact HR: hr@vicarhospital.com</div>
    <div class="no-print" style="padding:16px 24px;display:flex;gap:8px"><button onclick="window.print()" style="flex:1;background:#0f766e;color:white;border:0;padding:12px;border-radius:10px;font-weight:900;cursor:pointer">Download PDF / Print</button><button onclick="window.close()" style="padding:12px 20px;border:1px solid #e2e8f0;border-radius:10px;cursor:pointer">Close</button></div>
  </div></body></html>`);
  win.document.close();
};

function HospitalHRMSPremium() {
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
  const [showLeave, setShowLeave] = useState(false); 
  const [showAtt, setShowAtt] = useState(false); 
  const [showLoan, setShowLoan] = useState(false); 
  const [showQuery, setShowQuery] = useState(false); 
  const [showDisc, setShowDisc] = useState(false);
  const [search, setSearch] = useState("");

  const [sForm, setSForm] = useState({full_name: "", role: "Doctor", department: "Clinical", employee_id: "VIC-" + Math.floor(Math.random() * 9000 + 1000), phone: "", email: "", employment_type: "Full-time", salary: 500000, license_no: "", license_expiry: "", bank_name: "First Bank", account_no: "", next_of_kin: "", qualification: "MBBS", status: "active"});
  const [pForm, setPForm] = useState({staff_name: "", staff_role: "Doctor", basic_salary: 500000, allowances: 80000, deductions: 0, month: "2026-05", status: "approved"});
  const [lForm, setLForm] = useState({staff_name: "", leave_type: "Annual", start_date: "", end_date: "", reason: "", status: "pending"});
  const [aForm, setAForm] = useState({staff_name: "", date: new Date().toISOString().split('T')[0], check_in: "08:00", check_out: "17:00", shift: "Morning", status: "present"});
  const [loanForm, setLoanForm] = useState({staff_name: "", type: "Salary Advance", amount: 100000, repayment_months: 3, reason: "", status: "pending"});
  const [qForm, setQForm] = useState({staff_name: "", type: "Query", subject: "", description: "", issued_by: "HR Manager", date: new Date().toISOString().split('T')[0], status: "issued"});
  const [dForm, setDForm] = useState({staff_name: "", type: "Warning", offense: "Late Coming", action: "Verbal Warning", description: "", date: new Date().toISOString().split('T')[0], status: "active"});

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
    else setStaff([{full_name: "Dr Okafor", role: "Consultant", department: "Clinical", employee_id: "VIC-1001", salary: 850000, status: "active", bank_name: "GTB", account_no: "0123456789", phone: "08012345678", qualification: "FWACP"}]);
    
    if (p.data) setPayrolls(p.data);
    if (l.data) setLeaves(l.data);
    if (a.data) setAtt(a.data);
    if ((lo as any).data) setLoans((lo as any).data);
    if ((q as any).data) setQueries((q as any).data);
    if ((d as any).data) setDisc((d as any).data);
  };

  useEffect(() => { load() }, []);

  const addStaff = async () => { 
    if (!sForm.full_name) return alert("Name required"); 
    const { data } = await supabase.from("hr_staff").insert(sForm).select().single(); 
    setStaff([data || sForm, ...staff]); 
    setShowStaff(false); 
  };

  const addPay = async () => { 
    const pension = Math.round(pForm.basic_salary * 0.08); 
    const nhis = Math.round(pForm.basic_salary * 0.05); 
    const paye = calcPAYE(pForm.basic_salary + pForm.allowances); 
    const totalDed = pension + nhis + paye + Number(pForm.deductions); 
    const net_pay = pForm.basic_salary + pForm.allowances - totalDed; 
    const rec = { ...pForm, pension, nhis, paye, deductions: totalDed, net_pay }; 
    const { data } = await supabase.from("hr_payroll").insert(rec).select().single(); 
    setPayrolls([data || rec, ...payrolls]); 
    setShowPay(false); 
  };

  const addLeave = async () => { 
    const { data } = await supabase.from("hr_leave").insert(lForm).select().single(); 
    setLeaves([data || lForm, ...leaves]); 
    setShowLeave(false); 
  };

  const addAtt = async () => { 
    const { data } = await supabase.from("hr_attendance").insert(aForm).select().single(); 
    setAtt([data || aForm, ...att]); 
    setShowAtt(false); 
  };

  const addLoan = async () => { 
    const { data } = await supabase.from("hr_loans").insert(loanForm).select().single().catch(() => ({ data: loanForm } as any)); 
    setLoans([data || loanForm, ...loans]); 
    setShowLoan(false); 
  };

  const addQuery = async () => { 
    const { data } = await supabase.from("hr_queries").insert(qForm).select().single().catch(() => ({ data: qForm } as any)); 
    setQueries([data || qForm, ...queries]); 
    setShowQuery(false); 
  };

  const addDisc = async () => { 
    const { data } = await supabase.from("hr_disciplinary").insert(dForm).select().single().catch(() => ({ data: dForm } as any)); 
    setDisc([data || dForm, ...disc]); 
    setShowDisc(false); 
  };

  const totalPay = payrolls.reduce((a, b) => a + Number(b.net_pay || 0), 0);
  const filtered = staff.filter(s => s.full_name.toLowerCase().includes(search.toLowerCase()));

  const TABS = [
    { id: "dashboard", l: "Dashboard", i: "📊" },
    { id: "staff", l: "Staff", i: "👨‍⚕️" },
    { id: "payroll", l: "Payroll", i: "💰" },
    { id: "loans", l: "Loans", i: "🏦" },
    { id: "leave", l: "Leave", i: "🏖️" },
    { id: "attendance", l: "Attendance", i: "⏰" },
    { id: "queries", l: "Queries", i: "⚠️" },
    { id: "disciplinary", l: "Disciplinary", i: "🔨" },
    { id: "roster", l: "Roster", i: "🗓️" },
    { id: "compliance", l: "Compliance", i: "🛡️" }
  ];

  return (
    <div className="min-h-screen bg-[#f6f8fb] -m-6 p-4 md:p-6">
      <div className="bg-gradient-to-br from-[#0f766e] via-[#115e59] to-[#042f2e] text-white rounded-[28px] p-6 md:p-7 shadow-[0_24px_80px_rgba(15,118,110,0.35)] relative overflow-hidden">
        <div className="absolute -right-20 -top-20 w-[500px] h-[500px] bg-white/10 rounded-full blur-[90px]" />
        <div className="flex flex-wrap justify-between gap-4 relative z-10">
          <div className="flex gap-4 items-center">
            <div className="w-14 h-14 bg-white/15 border border-white/20 rounded-[16px] flex items-center justify-center text-2xl">🏥</div>
            <div>
              <h1 className="font-black text-[17px] md:text-[21px]">VICAR HRMS • ULTIMATE PREMIUM</h1>
              <p className="text-[9px] tracking-[0.15em] text-teal-200/70 uppercase">PAYSLIP PDF • LOAN • QUERY • DISCIPLINARY • GRIEVANCE • WHATSAPP • PAYE • PENSION • NHIS • ITF • AUDIT</p>
            </div>
          </div>
          <div className="flex gap-2 flex-wrap">
            <button onClick={() => setShowStaff(true)} className="bg-white/10 border border-white/20 px-4 py-2 rounded-full text-[11px] font-bold">+ Staff</button>
            <button onClick={() => setShowPay(true)} className="bg-white text-teal-800 px-4 py-2 rounded-full text-[11px] font-black">+ Payroll</button>
            <button onClick={() => setShowLoan(true)} className="bg-emerald-500 text-white px-4 py-2 rounded-full text-[11px] font-black">+ Loan</button>
            <button onClick={() => setShowQuery(true)} className="bg-amber-500 text-white px-4 py-2 rounded-full text-[11px] font-black">+ Query</button>
          </div>
        </div>
        <div className="flex gap-2 mt-5 overflow-x-auto scrollbar-hide relative z-10 pb-1">
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} className={`whitespace-nowrap px-4 py-2.5 rounded-full text-[11px] font-bold border ${tab === t.id ? "bg-white text-teal-800 border-white" : "bg-white/10 text-white/70 border-white/10"}`}>{t.i} {t.l}</button>
          ))}
        </div>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search staff..." className="mt-4 w-full md:w-[320px] bg-white/10 border border-white/20 rounded-full px-5 py-2.5 text-[12px] placeholder:text-white/40 outline-none focus:bg-white focus:text-slate-800 relative z-10" />
      </div>

      {tab === "dashboard" && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mt-6">
            <div className="bg-white rounded-[18px] p-4 border"><p className="text-[10px] uppercase text-slate-400">Staff</p><p className="text-[26px] font-black">{staff.length}</p></div>
            <div className="bg-white rounded-[18px] p-4 border"><p className="text-[10px] uppercase text-slate-400">Payroll</p><p className="text-[20px] font-black">₦{(totalPay / 1000000).toFixed(2)}M</p></div>
            <div className="bg-white rounded-[18px] p-4 border"><p className="text-[10px] uppercase text-amber-600">Loans</p><p className="text-[20px] font-black">{loans.length}</p></div>
            <div className="bg-white rounded-[18px] p-4 border"><p className="text-[10px] uppercase text-red-600">Queries</p><p className="text-[20px] font-black">{queries.length}</p></div>
            <div className="bg-gradient-to-br from-teal-700 to-teal-900 rounded-[18px] p-4 text-white"><p className="text-[10px] uppercase text-white/60">Disciplinary</p><p className="text-[26px] font-black">{disc.length}</p></div>
          </div>
          <div className="mt-4 bg-white rounded-[20px] border p-5">
            <h3 className="font-black text-[13px]">⚡ Ultimate HR Actions</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-3">
              <button onClick={() => setTab("payroll")} className="bg-teal-50 border border-teal-100 rounded-[12px] p-3 text-[11px] font-bold text-teal-700">💰 Payslip PDF + WhatsApp</button>
              <button onClick={() => setTab("loans")} className="bg-emerald-50 border rounded-[12px] p-3 text-[11px] font-bold">🏦 Loan & Advance</button>
              <button onClick={() => setTab("queries")} className="bg-amber-50 border rounded-[12px] p-3 text-[11px] font-bold">⚠️ Query Letter</button>
              <button onClick={() => setTab("disciplinary")} className="bg-red-50 border rounded-[12px] p-3 text-[11px] font-bold">🔨 Disciplinary & Grievance</button>
            </div>
          </div>
        </>
      )}

      {tab === "payroll" && (
        <div className="bg-white rounded-[20px] border overflow-hidden mt-6">
          <div className="p-5 border-b flex justify-between"><h3 className="font-black">Payroll • Payslip PDF • WhatsApp Send • PAYE/Pension/NHIS</h3><button onClick={() => setShowPay(true)} className="bg-teal-700 text-white px-4 py-1.5 rounded-full text-[11px] font-bold">+ Run</button></div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="text-[10px] uppercase text-slate-400 bg-slate-50 border-b">
                <tr><th className="text-left p-4">Staff</th><th>Gross</th><th>PAYE</th><th>Net Pay</th><th>PDF</th><th>WhatsApp</th></tr>
              </thead>
              <tbody>
                {payrolls.map((p: any, i) => { 
                  const sInfo = staff.find(s => s.full_name === p.staff_name); 
                  return (
                    <tr key={i} className="border-b hover:bg-slate-50">
                      <td className="p-4 font-bold text-[13px]">{p.staff_name}<p className="text-[10px] text-slate-400 font-normal">{p.staff_role}</p></td>
                      <td className="p-4 text-[12px]">₦{Number((p.basic_salary || 0) + (p.allowances || 0)).toLocaleString()}</td>
                      <td className="p-4 text-[11px] text-red-600">₦{Number(p.paye || 0).toLocaleString()}</td>
                      <td className="p-4 font-black">₦{Number(p.net_pay || 0).toLocaleString()}</td>
                      <td className="p-4"><button onClick={() => payslipPDF(p, sInfo)} className="bg-slate-900 text-white text-[10px] px-3 py-1.5 rounded-full font-bold">📄 PDF</button></td>
                      <td className="p-4">
                        <button onClick={() => { 
                          const msg = `*VICAR HOSPITAL PAYSLIP*%0A%0AStaff: ${p.staff_name}%0AMonth: ${p.month}%0AGross: ₦${Number((p.basic_salary || 0) + (p.allowances || 0)).toLocaleString()}%0APAYE: ₦${p.paye}%0APension: ₦${p.pension}%0ANHIS: ₦${p.nhis}%0A*NET: ₦${Number(p.net_pay).toLocaleString()}*%0A%0A_Payslip attached as PDF - Contact HR_`; 
                          const phone = sInfo?.phone?.replace(/\D/g, '') || ''; 
                          window.open(`https://wa.me/${phone ? `234${phone.slice(-10)}` : ''}?text=${msg}`, '_blank'); 
                        }} className="bg-[#25D366] text-white text-[10px] px-3 py-1.5 rounded-full font-bold">WhatsApp</button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "loans" && (
        <div className="bg-white rounded-[20px] border overflow-hidden mt-6">
          <div className="p-5 border-b flex justify-between"><h3 className="font-black">Loans & Salary Advance • Repayment • Deduction Auto</h3><button onClick={() => setShowLoan(true)} className="bg-emerald-600 text-white px-4 py-1.5 rounded-full text-[11px] font-bold">+ Loan/Advance</button></div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="text-[10px] uppercase text-slate-400 bg-slate-50 border-b">
                <tr><th className="text-left p-4">Staff</th><th>Type</th><th>Amount</th><th>Months</th><th>Monthly Deduct</th><th>Reason</th><th>Status</th></tr>
              </thead>
              <tbody>
                {loans.length === 0 ? <tr><td colSpan={7} className="p-10 text-center text-slate-400 text-sm">No loans yet</td></tr> : loans.map((l: any, i) => (
                  <tr key={i} className="border-b">
                    <td className="p-4 font-bold text-[12px]">{l.staff_name}</td>
                    <td className="p-4 text-[11px]"><span className="bg-emerald-50 text-emerald-700 border px-2 py-1 rounded-full font-bold">{l.type}</span></td>
                    <td className="p-4 font-black">₦{Number(l.amount).toLocaleString()}</td>
                    <td className="p-4 text-[12px]">{l.repayment_months}m</td>
                    <td className="p-4 text-[11px] font-bold text-red-600">₦{Math.round(Number(l.amount) / Number(l.repayment_months || 1)).toLocaleString()}/mo</td>
                    <td className="p-4 text-[11px]">{l.reason}</td>
                    <td className="p-4"><span className="bg-amber-500 text-white text-[9px] px-2 py-1 rounded-full font-bold">{l.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "queries" && (
        <div className="bg-white rounded-[20px] border overflow-hidden mt-6">
          <div className="p-5 border-b flex justify-between"><h3 className="font-black">Query / Warning Letters • HR Sanctions • Employee Response</h3><button onClick={() => setShowQuery(true)} className="bg-amber-600 text-white px-4 py-1.5 rounded-full text-[11px] font-bold">+ Issue Query</button></div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="text-[10px] uppercase text-slate-400 bg-slate-50 border-b">
                <tr><th className="text-left p-4">Staff</th><th>Type</th><th>Subject</th><th>Date</th><th>Issued By</th><th>Status</th><th>Print</th></tr>
              </thead>
              <tbody>
                {queries.length === 0 ? <tr><td colSpan={7} className="p-10 text-center text-slate-400 text-sm">No queries</td></tr> : queries.map((q: any, i) => (
                  <tr key={i} className="border-b">
                    <td className="p-4 font-bold text-[12px]">{q.staff_name}</td>
                    <td className="p-4 text-[11px]"><span className="bg-amber-100 text-amber-800 px-2 py-1 rounded-full font-bold">{q.type}</span></td>
                    <td className="p-4 text-[12px]">{q.subject}</td>
                    <td className="p-4 text-[11px]">{q.date}</td>
                    <td className="p-4 text-[11px]">{q.issued_by}</td>
                    <td className="p-4"><span className="bg-slate-900 text-white text-[9px] px-2 py-1 rounded-full">{q.status}</span></td>
                    <td className="p-4"><button onClick={() => { const w = window.open('', '_blank'); w?.document.write(`<html><body style="font-family:Arial;padding:40px;max-width:700px;margin:auto"><h2>VICAR HOSPITAL - ${q.type.toUpperCase()}</h2><p>Date: ${q.date}</p><p>To: ${q.staff_name}</p><p>Subject: ${q.subject}</p><hr/><p>${q.description}</p><br/><p>Issued By: ${q.issued_by}</p><p style="margin-top:60px">_____________________<br/>HR Manager Signature</p><script>window.print()</script></body></html>`); }} className="border px-3 py-1 rounded-full text-[10px] font-bold">Print</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "disciplinary" && (
        <div className="bg-white rounded-[20px] border overflow-hidden mt-6">
          <div className="p-5 border-b flex justify-between"><h3 className="font-black">Disciplinary & Grievance • Warnings • Suspension • Panel</h3><button onClick={() => setShowDisc(true)} className="bg-red-600 text-white px-4 py-1.5 rounded-full text-[11px] font-bold">+ Disciplinary Action</button></div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="text-[10px] uppercase text-slate-400 bg-slate-50 border-b">
                <tr><th className="text-left p-4">Staff</th><th>Type</th><th>Offense</th><th>Action</th><th>Date</th><th>Status</th></tr>
              </thead>
              <tbody>
                {disc.length === 0 ? <tr><td colSpan={6} className="p-10 text-center text-slate-400 text-sm">No disciplinary records - Clean workforce!</td></tr> : disc.map((d: any, i) => (
                  <tr key={i} className="border-b">
                    <td className="p-4 font-bold text-[12px]">{d.staff_name}</td>
                    <td className="p-4 text-[11px]"><span className={`px-2 py-1 rounded-full font-bold text-white ${d.type === 'Warning' ? 'bg-amber-500' : d.type === 'Suspension' ? 'bg-red-600' : 'bg-slate-800'}`}>{d.type}</span></td>
                    <td className="p-4 text-[11px]">{d.offense}</td>
                    <td className="p-4 text-[11px] font-bold">{d.action}</td>
                    <td className="p-4 text-[11px]">{d.date}</td>
                    <td className="p-4"><span className="bg-slate-100 px-2 py-1 rounded-full text-[10px] font-bold">{d.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "staff" && <div className="bg-white rounded-[20px] border mt-6 p-5"><h3 className="font-black">Staff Directory • {filtered.length} Staff</h3><div className="grid md:grid-cols-3 gap-3 mt-4">{filtered.map((s: any, i) => (<div key={i} className="border rounded-[14px] p-4"><p className="font-bold text-[13px]">{s.full_name}</p><p className="text-[11px] text-slate-500">{s.role} • {s.employee_id} • {s.phone}</p><p className="text-[10px] mt-2 bg-slate-50 p-2 rounded-[8px]">Bank: {s.bank_name} {s.account_no}</p></div>))}</div></div>}

      {tab === "attendance" && <div className="bg-white rounded-[20px] border mt-6 p-5"><h3 className="font-black">Attendance</h3><p className="text-[12px] text-slate-400 mt-2">{att.length} records</p></div>}
      {tab === "roster" && <div className="bg-white rounded-[20px] border mt-6 p-5 text-center"><p className="text-2xl">🗓️</p><p className="font-black mt-2">24/7 Shift Roster • Morning/Afternoon/Night/Call Duty</p><p className="text-[11px] text-slate-400 mt-1">Hospital never closes - roster board active</p></div>}
      {tab === "leave" && <div className="bg-white rounded-[20px] border mt-6 p-5"><h3 className="font-black">Leave • {leaves.length} Requests</h3></div>}
      {tab === "compliance" && <div className="bg-white rounded-[20px] border mt-6 p-5"><h3 className="font-black">Compliance • MDCN/NMCN/MLSCN/PCN/ITF/NSITF</h3></div>}

      {/* MODALS */}
      {showStaff && <div className="fixed inset-0 bg-[#0f172a]/70 backdrop-blur-xl flex items-center justify-center p-4 z-50"><div className="bg-white rounded-[24px] p-7 w-full max-w-lg"><h3 className="font-black">Add Staff</h3><div className="grid gap-2 mt-4"><input value={sForm.full_name} onChange={e => setSForm({ ...sForm, full_name: e.target.value })} placeholder="Full Name *" className="border rounded-[12px] px-4 py-3 text-[13px]" /><input value={sForm.phone} onChange={e => setSForm({ ...sForm, phone: e.target.value })} placeholder="Phone for WhatsApp 080..." className="border rounded-[12px] px-4 py-3 text-[13px]" /><div className="grid grid-cols-2 gap-2"><input value={sForm.employee_id} onChange={e => setSForm({ ...sForm, employee_id: e.target.value })} placeholder="ID" className="border rounded-[12px] px-3 py-3 text-[12px]" /><input value={sForm.salary} onChange={e => setSForm({ ...sForm, salary: Number(e.target.value) })} type="number" className="border rounded-[12px] px-3 py-3 text-[12px]" /></div></div><div className="flex gap-2 mt-6"><button onClick={addStaff} className="flex-1 bg-teal-700 text-white py-3 rounded-[12px] font-black">Add</button><button onClick={() => setShowStaff(false)} className="px-6 border rounded-[12px]">Cancel</button></div></div></div>}
      {showPay && <div className="fixed inset-0 bg-[#0f172a]/70 backdrop-blur-xl flex items-center justify-center p-4 z-50"><div className="bg-white rounded-[24px] p-7 w-full max-w-md"><h3 className="font-black">Run Payroll • Auto PAYE/Pension/NHIS</h3><div className="grid gap-2 mt-4"><input value={pForm.staff_name} onChange={e => setPForm({ ...pForm, staff_name: e.target.value })} list="slist" placeholder="Staff Name" className="border rounded-[12px] px-4 py-3 text-[13px]" /><datalist id="slist">{staff.map((s, i) => <option key={i} value={s.full_name} />)}</datalist><div className="grid grid-cols-3 gap-2"><input type="number" value={pForm.basic_salary} onChange={e => setPForm({ ...pForm, basic_salary: Number(e.target.value) })} className="border rounded-[12px] px-3 py-3 text-[12px]" /><input type="number" value={pForm.allowances} onChange={e => setPForm({ ...pForm, allowances: Number(e.target.value) })} className="border rounded-[12px] px-3 py-3 text-[12px]" /><input type="number" value={pForm.deductions} onChange={e => setPForm({ ...pForm, deductions: Number(e.target.value) })} className="border rounded-[12px] px-3 py-3 text-[12px]" /></div></div><div className="flex gap-2 mt-6"><button onClick={addPay} className="flex-1 bg-teal-700 text-white py-3 rounded-[12px] font-black">Run</button><button onClick={() => setShowPay(false)} className="px-6 border rounded-[12px]">Cancel</button></div></div></div>}
      {showLoan && <div className="fixed inset-0 bg-[#0f172a]/70 backdrop-blur-xl flex items-center justify-center p-4 z-50"><div className="bg-white rounded-[24px] p-7 w-full max-w-md"><h3 className="font-black">Loan / Salary Advance • Deduction Auto</h3><div className="grid gap-2 mt-4"><input value={loanForm.staff_name} onChange={e => setLoanForm({ ...loanForm, staff_name: e.target.value })} placeholder="Staff Name" className="border rounded-[12px] px-4 py-3 text-[13px]" /><select value={loanForm.type} onChange={e => setLoanForm({ ...loanForm, type: e.target.value })} className="border rounded-[12px] px-4 py-3 text-[13px]"><option>Salary Advance</option><option>Emergency Loan</option><option>Equipment Loan</option><option>School Fees Advance</option></select><div className="grid grid-cols-2 gap-2"><input type="number" value={loanForm.amount} onChange={e => setLoanForm({ ...loanForm, amount: Number(e.target.value) })} placeholder="Amount" className="border rounded-[12px] px-4 py-3 text-[13px]" /><input type="number" value={loanForm.repayment_months} onChange={e => setLoanForm({ ...loanForm, repayment_months: Number(e.target.value) })} placeholder="Months" className="border rounded-[12px] px-4 py-3 text-[13px]" /></div><input value={loanForm.reason} onChange={e => setLoanForm({ ...loanForm, reason: e.target.value })} placeholder="Reason" className="border rounded-[12px] px-4 py-3 text-[13px]" /><p className="text-[11px] bg-emerald-50 p-3 rounded-[10px]">Monthly deduction: ₦{Math.round(loanForm.amount / (loanForm.repayment_months || 1)).toLocaleString()} for {loanForm.repayment_months} months</p></div><div className="flex gap-2 mt-6"><button onClick={addLoan} className="flex-1 bg-emerald-600 text-white py-3 rounded-[12px] font-black">Approve Loan</button><button onClick={() => setShowLoan(false)} className="px-6 border rounded-[12px]">Cancel</button></div></div></div>}
      {showQuery && <div className="fixed inset-0 bg-[#0f172a]/70 backdrop-blur-xl flex items-center justify-center p-4 z-50"><div className="bg-white rounded-[24px] p-7 w-full max-w-md"><h3 className="font-black">Issue Query / Warning Letter</h3><div className="grid gap-2 mt-4"><input value={qForm.staff_name} onChange={e => setQForm({ ...qForm, staff_name: e.target.value })} placeholder="Staff Name" className="border rounded-[12px] px-4 py-3 text-[13px]" /><select value={qForm.type} onChange={e => setQForm({ ...qForm, type: e.target.value })} className="border rounded-[12px] px-4 py-3 text-[13px]"><option>Query</option><option>Warning Letter</option><option>Final Warning</option><option>Show Cause</option></select><input value={qForm.subject} onChange={e => setQForm({ ...qForm, subject: e.target.value })} placeholder="Subject - e.g. Late Coming" className="border rounded-[12px] px-4 py-3 text-[13px]" /><textarea value={qForm.description} onChange={e => setQForm({ ...qForm, description: e.target.value })} placeholder="Detailed description..." className="border rounded-[12px] px-4 py-3 text-[13px] h-24"></textarea></div><div className="flex gap-2 mt-6"><button onClick={addQuery} className="flex-1 bg-amber-600 text-white py-3 rounded-[12px] font-black">Issue Letter</button><button onClick={() => setShowQuery(false)} className="px-6 border rounded-[12px]">Cancel</button></div></div></div>}
      {showDisc && <div className="fixed inset-0 bg-[#0f172a]/70 backdrop-blur-xl flex items-center justify-center p-4 z-50"><div className="bg-white rounded-[24px] p-7 w-full max-w-md"><h3 className="font-black">Disciplinary & Grievance Action</h3><div className="grid gap-2 mt-4"><input value={dForm.staff_name} onChange={e => setDForm({ ...dForm, staff_name: e.target.value })} placeholder="Staff Name" className="border rounded-[12px] px-4 py-3 text-[13px]" /><select value={dForm.type} onChange={e => setDForm({ ...dForm, type: e.target.value })} className="border rounded-[12px] px-4 py-3 text-[13px]"><option>Warning</option><option>Written Warning</option><option>Suspension</option><option>Salary Deduction</option><option>Dismissal</option><option>Grievance - Staff Complaint</option></select><input value={dForm.offense} onChange={e => setDForm({ ...dForm, offense: e.target.value })} placeholder="Offense - e.g. Absent without permission" className="border rounded-[12px] px-4 py-3 text-[13px]" /><input value={dForm.action} onChange={e => setDForm({ ...dForm, action: e.target.value })} placeholder="Action Taken" className="border rounded-[12px] px-4 py-3 text-[13px]" /><textarea value={dForm.description} onChange={e => setDForm({ ...dForm, description: e.target.value })} placeholder="Full details..." className="border rounded-[12px] px-4 py-3 text-[13px] h-20"></textarea></div><div className="flex gap-2 mt-6"><button onClick={addDisc} className="flex-1 bg-red-600 text-white py-3 rounded-[12px] font-black">Record Action</button><button onClick={() => setShowDisc(false)} className="px-6 border rounded-[12px]">Cancel</button></div></div></div>}
    </div>
  );
}
