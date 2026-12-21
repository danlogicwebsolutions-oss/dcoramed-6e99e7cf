import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-OIWeQEun.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { Ct as MessageSquare, F as Shield, Gt as Key, In as CircleAlert, Qn as Briefcase, Un as Check, W as Search, at as Plus, bn as DollarSign, d as Users, wn as Copy } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { a as useHospital } from "./use-hospital-BZOZAwVE.mjs";
import { n as createHospitalStaffAccount } from "./hospital-staff.functions-DxYRMEAK.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-payroll-IX-KOEDR.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var calcPAYE = (gross) => {
	let annual = gross * 12, tax = 0;
	const bands = [
		{
			limit: 3e5,
			rate: .07
		},
		{
			limit: 3e5,
			rate: .11
		},
		{
			limit: 5e5,
			rate: .15
		},
		{
			limit: 5e5,
			rate: .19
		},
		{
			limit: 16e5,
			rate: .21
		},
		{
			limit: Infinity,
			rate: .24
		}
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
	const { hospital } = useHospital();
	const hospitalName = hospital?.name || "Hospital Portal";
	const hospitalId = hospital?.id;
	const [tab, setTab] = (0, import_react.useState)("dashboard");
	const [staff, setStaff] = (0, import_react.useState)([]);
	const [payrolls, setPayrolls] = (0, import_react.useState)([]);
	const [leaves, setLeaves] = (0, import_react.useState)([]);
	const [att, setAtt] = (0, import_react.useState)([]);
	const [loans, setLoans] = (0, import_react.useState)([]);
	const [queries, setQueries] = (0, import_react.useState)([]);
	const [disc, setDisc] = (0, import_react.useState)([]);
	const [showStaff, setShowStaff] = (0, import_react.useState)(false);
	const [showPay, setShowPay] = (0, import_react.useState)(false);
	const [showLoan, setShowLoan] = (0, import_react.useState)(false);
	const [showQuery, setShowQuery] = (0, import_react.useState)(false);
	const [search, setSearch] = (0, import_react.useState)("");
	const [loadingAction, setLoadingAction] = (0, import_react.useState)(false);
	const [createdStaffCreds, setCreatedStaffCreds] = (0, import_react.useState)(null);
	const [copied, setCopied] = (0, import_react.useState)(false);
	const createStaffAccount = useServerFn(createHospitalStaffAccount);
	const [sForm, setSForm] = (0, import_react.useState)({
		full_name: "",
		role: "Doctor",
		department: "Clinical",
		employee_id: "EMP-" + Math.floor(Math.random() * 9e3 + 1e3),
		phone: "",
		email: "",
		employment_type: "Full-time",
		salary: 5e5,
		bank_name: "First Bank",
		account_no: ""
	});
	const [pForm, setPForm] = (0, import_react.useState)({
		staff_name: "",
		staff_role: "Doctor",
		basic_salary: 5e5,
		allowances: 8e4,
		deductions: 0,
		month: "2026-05",
		status: "approved"
	});
	const [loanForm, setLoanForm] = (0, import_react.useState)({
		staff_name: "",
		type: "Salary Advance",
		amount: 1e5,
		repayment_months: 3,
		reason: "",
		status: "pending"
	});
	const [qForm, setQForm] = (0, import_react.useState)({
		staff_name: "",
		type: "Query",
		subject: "",
		description: "",
		issued_by: "HR Management",
		date: (/* @__PURE__ */ new Date()).toISOString().split("T")[0],
		status: "issued"
	});
	const load = async () => {
		if (!hospitalId) return;
		try {
			const [s, p] = await Promise.all([supabase.from("hospital_staff").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }), supabase.from("hr_payroll").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false })]);
			if (s.error) throw s.error;
			if (p.error) throw p.error;
			setStaff((s.data ?? []).map((s) => ({
				...s,
				role: s.job_role,
				employee_id: s.staff_number || s.staff_code
			})));
			if (p.data) setPayrolls(p.data);
		} catch (err) {
			console.error("Error loading HRMS workforce data:", err);
		}
	};
	(0, import_react.useEffect)(() => {
		load();
	}, [hospitalId]);
	const addStaff = async () => {
		if (!hospitalId) return;
		if (!sForm.full_name || !sForm.email) return alert("Staff full name and email are required.");
		setLoadingAction(true);
		try {
			const jobRole = {
				Doctor: "doctor",
				Nurse: "nurse",
				Pharmacist: "pharmacist",
				"Lab Scientist": "lab_scientist",
				Radiographer: "radiographer",
				Receptionist: "receptionist",
				Cashier: "cashier",
				"Records Officer": "records_officer",
				Accountant: "accountant",
				"NHIS Front Desk": "nhis_front_desk",
				"Billing Officer": "billing_officer",
				"NHIS Billing Officer": "nhis_billing_officer",
				"IT Staff": "it_staff",
				"HMO Officer": "hmo_officer",
				Consultant: "doctor"
			}[sForm.role] ?? "receptionist";
			const tempPass = (await createStaffAccount({ data: {
				hospitalId,
				email: sForm.email.trim().toLowerCase(),
				fullName: sForm.full_name,
				phone: sForm.phone || "0000000000",
				jobRole,
				departmentId: null
			} })).password;
			({ ...sForm }), sForm.department;
			await load();
			setShowStaff(false);
			setCreatedStaffCreds({
				full_name: sForm.full_name,
				email: sForm.email,
				tempPass,
				phone: sForm.phone || "",
				role: sForm.role
			});
			setSForm({
				full_name: "",
				role: "Doctor",
				department: "Clinical",
				employee_id: "EMP-" + Math.floor(Math.random() * 9e3 + 1e3),
				phone: "",
				email: "",
				employment_type: "Full-time",
				salary: 5e5,
				bank_name: "First Bank",
				account_no: ""
			});
		} catch (err) {
			console.error("Staff creation error:", err);
			alert(`Failed to add staff: ${err.message || "Database error."}`);
		} finally {
			setLoadingAction(false);
		}
	};
	const addPay = async () => {
		if (!hospitalId) return;
		const pension = Math.round(pForm.basic_salary * .08);
		const nhis = Math.round(pForm.basic_salary * .05);
		const paye = calcPAYE(pForm.basic_salary + pForm.allowances);
		const totalDed = pension + nhis + paye + Number(pForm.deductions);
		const net_pay = pForm.basic_salary + pForm.allowances - totalDed;
		const rec = {
			...pForm,
			hospital_id: hospitalId,
			deductions: totalDed,
			net_pay
		};
		const { data, error } = await supabase.from("hr_payroll").insert(rec).select().single();
		if (error) return alert(`Payroll was not saved: ${error.message}`);
		if (data) setPayrolls([data, ...payrolls]);
		setShowPay(false);
	};
	const addLoan = async () => {
		alert("Loan records are not available for this hospital yet. Nothing was saved.");
	};
	const addQuery = async () => {
		alert("Staff query records are not available for this hospital yet. Nothing was saved.");
	};
	const payslipPDF = (p, staffInfo) => {
		const win = window.open("", "_blank");
		if (!win) return;
		win.document.write(`
    <html><head><title>Payslip - ${p.staff_name}</title>
    <style>body{font-family:Inter,Arial;padding:32px;color:#0f172a;background:#f8fafc} .card{max-width:720px;margin:auto;background:white;border:1px solid #e2e8f0;border-radius:24px;overflow:hidden;box-shadow:0 4px 6px -1px rgba(0,0,0,0.05)} .header{background:#0056D2;color:white;padding:28px;display:flex;justify-content:space-between;align-items:center} .row{display:flex;justify-content:space-between;padding:14px 28px;border-bottom:1px solid #f1f5f9;font-size:13px} .row b{font-weight:700;color:#0f172a} .net{background:#f0fdf4;color:#0041A8;padding:20px 28px;display:flex;justify-content:space-between;font-weight:800;font-size:18px;border-top:2px solid #bbf7d0} @media print{.no-print{display:none}}</style></head>
    <body><div class="card">
      <div class="header"><div><h2 style="margin:0;font-size:20px;letter-spacing:-0.025em">${hospitalName.toUpperCase()}</h2><p style="margin:4px 0 0;font-size:11px;letter-spacing:0.15em;opacity:0.9">OFFICIAL PAYSLIP • ${p.month || "2026-05"}</p></div><div style="text-align:right"><p style="margin:0;font-weight:700;font-size:15px">${p.staff_name}</p><p style="margin:4px 0 0;font-size:11px;opacity:0.9">${p.staff_role} • ${staffInfo?.employee_id || ""}</p></div></div>
      <div class="row"><span>Employee ID</span><b>${staffInfo?.employee_id || "EMP-xxx"}</b></div>
      <div class="row"><span>Department</span><b>${staffInfo?.department || "Clinical"}</b></div>
      <div class="row"><span>Bank Details</span><b>${staffInfo?.bank_name || "Bank"} • ${staffInfo?.account_no || "********"}</b></div>
      <div style="padding:16px 28px 8px;font-weight:700;font-size:11px;letter-spacing:0.1em;color:#64748b;background:#f8fafc">EARNINGS</div>
      <div class="row"><span>Basic Salary</span><b>₦${Number(p.basic_salary || 0).toLocaleString()}</b></div>
      <div class="row"><span>Allowances (Housing, Transport, Hazard)</span><b style="color:#00A69C">+₦${Number(p.allowances || 0).toLocaleString()}</b></div>
      <div class="row"><span>Gross Pay</span><b>₦${Number((p.basic_salary || 0) + (p.allowances || 0)).toLocaleString()}</b></div>
      <div style="padding:16px 28px 8px;font-weight:700;font-size:11px;letter-spacing:0.1em;color:#64748b;background:#f8fafc">STATUTORY DEDUCTIONS</div>
      <div class="row"><span>PAYE Tax (LIRS)</span><b style="color:#dc2626">-₦${Number(p.paye || 0).toLocaleString()}</b></div>
      <div class="row"><span>Pension 8% (PenCom)</span><b style="color:#dc2626">-₦${Number(p.pension || 0).toLocaleString()}</b></div>
      <div class="row"><span>NHIS 5% (HMO)</span><b style="color:#dc2626">-₦${Number(p.nhis || 0).toLocaleString()}</b></div>
      <div class="row"><span>Other Deductions</span><b style="color:#dc2626">-₦${Number((p.deductions || 0) - (p.pension || 0) - (p.nhis || 0) - (p.paye || 0)).toLocaleString()}</b></div>
      <div class="net"><span>NET PAYABLE</span><span>₦${Number(p.net_pay || 0).toLocaleString()}</span></div>
      <div style="padding:20px 28px;font-size:11px;color:#64748b;background:#f8fafc">Computer generated document for ${hospitalName}. Validated by HRMS Engine.</div>
      <div class="no-print" style="padding:20px 28px;display:flex;gap:12px;background:#fff"><button onclick="window.print()" style="flex:1;background:#0056D2;color:white;border:0;padding:12px;border-radius:12px;font-weight:700;cursor:pointer">Download PDF / Print</button><button onclick="window.close()" style="padding:12px 24px;border:1px solid #cbd5e1;background:#fff;border-radius:12px;font-weight:600;cursor:pointer">Close</button></div>
    </div></body></html>`);
		win.document.close();
	};
	const totalPay = payrolls.reduce((a, b) => a + Number(b.net_pay || 0), 0);
	const filtered = staff.filter((s) => s.full_name.toLowerCase().includes(search.toLowerCase()));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "p-6 max-w-7xl mx-auto space-y-6 bg-[#f6f8fb] min-h-screen -m-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-[#0056D2] text-white rounded-2xl p-6 shadow-sm border border-[#0056D2] flex flex-col md:flex-row md:items-center justify-between gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 text-blue-100 text-xs font-semibold uppercase tracking-wider mb-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shield, { className: "w-4 h-4" }),
							" ",
							hospitalName,
							" • Human Resources & Payroll"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-2xl font-bold tracking-tight",
						children: "Hospital HRMS Ultimate"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-blue-50 text-xs mt-1",
						children: [
							"Managing all personnel records, automated statutory deductions (PAYE, Pension, NHIS) for ",
							hospitalName,
							"."
						]
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 flex-wrap",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => setShowStaff(true),
						className: "bg-[#0056D2] hover:bg-[#0056D2] text-white px-3.5 py-2 rounded-xl font-medium text-xs flex items-center gap-1.5 transition border border-blue-600",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3.5 h-3.5" }), " Add Staff & Login"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => setShowPay(true),
						className: "bg-white hover:bg-blue-50 text-[#0056D2] px-3.5 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 transition shadow-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DollarSign, { className: "w-3.5 h-3.5" }), " Run Payroll"]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "bg-white p-2 rounded-2xl border border-slate-200 shadow-sm flex gap-2 overflow-x-auto scrollbar-hide",
				children: [
					{
						id: "dashboard",
						l: "Dashboard",
						i: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Briefcase, { className: "w-3.5 h-3.5 inline mr-1.5" })
					},
					{
						id: "staff",
						l: "Staff Directory",
						i: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "w-3.5 h-3.5 inline mr-1.5" })
					},
					{
						id: "payroll",
						l: "Payroll & Tax",
						i: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DollarSign, { className: "w-3.5 h-3.5 inline mr-1.5" })
					},
					{
						id: "loans",
						l: "Loans & Advance",
						i: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shield, { className: "w-3.5 h-3.5 inline mr-1.5" })
					},
					{
						id: "queries",
						l: "Queries",
						i: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-3.5 h-3.5 inline mr-1.5" })
					}
				].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => setTab(t.id),
					className: `whitespace-nowrap px-4 py-2 rounded-xl text-xs font-semibold transition ${tab === t.id ? "bg-[#0056D2] text-white shadow-sm" : "text-slate-600 hover:bg-slate-100"}`,
					children: [t.i, t.l]
				}, t.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative w-full md:w-80",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3.5 top-3 w-4 h-4 text-slate-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						value: search,
						onChange: (e) => setSearch(e.target.value),
						placeholder: `Search ${hospitalName} staff...`,
						className: "w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-[#0056D2]"
					})]
				})
			}),
			tab === "dashboard" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-6",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-2 md:grid-cols-4 gap-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-semibold text-slate-500 uppercase",
								children: "Active Staff"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-2xl font-black text-slate-900",
								children: staff.length
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-semibold text-slate-500 uppercase",
								children: "Monthly Payroll"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-2xl font-black text-slate-900",
								children: [
									"₦",
									(totalPay / 1e6).toFixed(2),
									"M"
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-semibold text-amber-600 uppercase",
								children: "Loans"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-2xl font-black text-slate-900",
								children: loans.length
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-semibold text-rose-600 uppercase",
								children: "Queries"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-2xl font-black text-slate-900",
								children: queries.length
							})]
						})
					]
				})
			}),
			tab === "staff" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex justify-between items-center border-b border-slate-100 pb-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "text-sm font-bold text-slate-900",
						children: [
							hospitalName,
							" Personnel Directory (",
							filtered.length,
							")"
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => setShowStaff(true),
						className: "bg-[#0056D2] text-white px-3.5 py-2 rounded-xl text-xs font-bold",
						children: "+ Add Staff & Login"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid md:grid-cols-3 gap-4",
					children: filtered.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "border border-slate-200 rounded-2xl p-4 space-y-2 shadow-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-bold text-slate-900 text-sm",
									children: s.full_name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-[#0056D2] font-semibold",
									children: [
										s.role,
										" • ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-mono",
											children: s.employee_id
										})
									]
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "px-2 py-0.5 bg-blue-50 text-[#0056D2] rounded-full text-[10px] font-bold",
									children: "Active"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-slate-600",
								children: ["📧 ", s.email || "No email registered"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-slate-600",
								children: ["📞 ", s.phone || "No phone"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "pt-2 border-t border-slate-100 flex justify-between text-[11px] text-slate-500",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Bank: ", s.bank_name || "N/A"] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-mono",
									children: s.account_no || "---"
								})]
							})
						]
					}, i))
				})]
			}),
			tab === "payroll" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-5 border-b border-slate-100 flex justify-between items-center",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "text-sm font-bold text-slate-900",
						children: [hospitalName, " Payroll & Statutory Deductions"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => setShowPay(true),
						className: "bg-[#0056D2] text-white px-3.5 py-2 rounded-xl text-xs font-bold",
						children: "+ Run Payroll"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "overflow-x-auto",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "w-full text-left border-collapse",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "bg-slate-50 border-b border-slate-100 text-slate-600 text-[11px] font-semibold uppercase",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "p-4",
									children: "Staff Member"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Gross Pay" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "PAYE Tax" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Net Payable" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "text-center",
									children: "Payslip PDF"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "text-center",
									children: "WhatsApp"
								})
							]
						}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
							className: "divide-y divide-slate-100 text-xs text-slate-700",
							children: payrolls.map((p, i) => {
								const sInfo = staff.find((s) => s.full_name === p.staff_name);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
									className: "hover:bg-slate-50",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
											className: "p-4 font-bold text-slate-900",
											children: [p.staff_name, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "block font-normal text-[11px] text-slate-500",
												children: p.staff_role
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
											className: "p-4",
											children: ["₦", Number((p.basic_salary || 0) + (p.allowances || 0)).toLocaleString()]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
											className: "p-4 text-rose-600 font-semibold",
											children: ["-₦", Number(p.paye || 0).toLocaleString()]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
											className: "p-4 font-black text-slate-900",
											children: ["₦", Number(p.net_pay || 0).toLocaleString()]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-4 text-center",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												onClick: () => payslipPDF(p, sInfo),
												className: "bg-slate-900 text-white text-[11px] px-3 py-1.5 rounded-xl font-medium shadow-sm",
												children: "📄 Download PDF"
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-4 text-center",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												onClick: () => {
													const msg = `*${hospitalName.toUpperCase()} PAYSLIP*%0A%0AStaff: ${p.staff_name}%0AMonth: ${p.month}%0AGross: ₦${Number((p.basic_salary || 0) + (p.allowances || 0)).toLocaleString()}%0APAYE: ₦${p.paye}%0APension: ₦${p.pension}%0ANHIS: ₦${p.nhis}%0A*NET: ₦${Number(p.net_pay).toLocaleString()}*%0A%0A_Generated via ${hospitalName}_`;
													const phone = sInfo?.phone?.replace(/\D/g, "") || "";
													window.open(`https://wa.me/${phone ? `234${phone.slice(-10)}` : ""}?text=${msg}`, "_blank");
												},
												className: "bg-blue-600 text-white text-[11px] px-3 py-1.5 rounded-xl font-medium shadow-sm",
												children: "WhatsApp"
											})
										})
									]
								}, i);
							})
						})]
					})
				})]
			}),
			tab === "loans" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex justify-between items-center border-b border-slate-100 pb-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "text-sm font-bold text-slate-900",
						children: [hospitalName, " Staff Loans & Advances"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => setShowLoan(true),
						className: "bg-blue-600 text-white px-3.5 py-2 rounded-xl text-xs font-bold",
						children: "+ New Loan"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full text-left text-xs",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "bg-slate-50 border-b text-slate-600",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "p-3",
								children: "Staff"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "p-3",
								children: "Type"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "p-3",
								children: "Amount"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "p-3",
								children: "Monthly Deduction"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "p-3",
								children: "Status"
							})
						]
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
						className: "divide-y",
						children: loans.map((l, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "p-3 font-bold",
								children: l.staff_name
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "p-3",
								children: l.type
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
								className: "p-3 font-bold",
								children: ["₦", Number(l.amount).toLocaleString()]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
								className: "p-3 text-rose-600 font-bold",
								children: [
									"₦",
									Math.round(Number(l.amount) / Number(l.repayment_months || 1)).toLocaleString(),
									"/mo"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "p-3",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full font-bold",
									children: l.status
								})
							})
						] }, i))
					})]
				})]
			}),
			tab === "queries" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex justify-between items-center border-b border-slate-100 pb-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "text-sm font-bold text-slate-900",
						children: [hospitalName, " Query & Warning Records"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => setShowQuery(true),
						className: "bg-amber-600 text-white px-3.5 py-2 rounded-xl text-xs font-bold",
						children: "+ Issue Query"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full text-left text-xs",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "bg-slate-50 border-b text-slate-600",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "p-3",
								children: "Staff"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "p-3",
								children: "Type"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "p-3",
								children: "Subject"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "p-3",
								children: "Date"
							})
						]
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
						className: "divide-y",
						children: queries.map((q, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "p-3 font-bold",
								children: q.staff_name
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "p-3",
								children: q.type
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "p-3",
								children: q.subject
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "p-3",
								children: q.date
							})
						] }, i))
					})]
				})]
			}),
			showStaff && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
							className: "text-base font-bold flex items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Key, { className: "w-4 h-4 text-[#0056D2]" }),
								" Add Staff & Generate Access for ",
								hospitalName
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3 text-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block font-bold text-slate-600 mb-1",
									children: "Full Name *"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: sForm.full_name,
									onChange: (e) => setSForm({
										...sForm,
										full_name: e.target.value
									}),
									placeholder: "Dr. Jane Doe",
									className: "w-full p-2.5 border border-slate-200 rounded-xl"
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block font-bold text-slate-600 mb-1",
										children: "Email (For Login) *"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "email",
										value: sForm.email,
										onChange: (e) => setSForm({
											...sForm,
											email: e.target.value
										}),
										placeholder: "staff@hospital.com",
										className: "w-full p-2.5 border border-slate-200 rounded-xl"
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block font-bold text-slate-600 mb-1",
										children: "Phone (For WhatsApp)"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: sForm.phone,
										onChange: (e) => setSForm({
											...sForm,
											phone: e.target.value
										}),
										placeholder: "08012345678",
										className: "w-full p-2.5 border border-slate-200 rounded-xl"
									})] })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block font-bold text-slate-600 mb-1",
										children: "Role"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										value: sForm.role,
										onChange: (e) => setSForm({
											...sForm,
											role: e.target.value
										}),
										className: "w-full p-2.5 border border-slate-200 rounded-xl bg-white",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Doctor" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Nurse" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Pharmacist" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Lab Scientist" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Admin" })
										]
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block font-bold text-slate-600 mb-1",
										children: "Department"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										value: sForm.department,
										onChange: (e) => setSForm({
											...sForm,
											department: e.target.value
										}),
										className: "w-full p-2.5 border border-slate-200 rounded-xl bg-white",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Clinical" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Pharmacy" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Laboratory" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Administration" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Nursing" })
										]
									})] })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block font-bold text-slate-600 mb-1",
									children: "Monthly Basic Salary (₦)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "number",
									value: sForm.salary,
									onChange: (e) => setSForm({
										...sForm,
										salary: Number(e.target.value)
									}),
									placeholder: "Salary",
									className: "w-full p-2.5 border border-slate-200 rounded-xl"
								})] })
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-end gap-2 pt-2 border-t border-slate-100",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setShowStaff(false),
								className: "px-4 py-2 border rounded-xl text-slate-600",
								children: "Cancel"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: addStaff,
								disabled: loadingAction,
								className: "px-4 py-2 bg-[#0056D2] text-white rounded-xl font-bold hover:bg-[#0056D2] disabled:opacity-50",
								children: loadingAction ? "Provisioning..." : "Create Staff & Credentials"
							})]
						})
					]
				})
			}),
			createdStaffCreds && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-blue-50 space-y-5 animate-in fade-in zoom-in duration-200",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between border-b border-slate-100 pb-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 text-[#0056D2]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Key, { className: "w-5 h-5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-extrabold text-base text-slate-900",
									children: "Staff Account Created!"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "bg-blue-50 text-[#0056D2] text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider",
								children: "Ready for Access"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-slate-600 leading-relaxed",
							children: [
								"Temporary login credentials generated successfully for ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: "text-slate-900",
									children: createdStaffCreds.full_name
								}),
								" (",
								createdStaffCreds.role,
								"). Share these details instantly via Email or WhatsApp."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2.5 text-xs font-mono",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between items-center",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-slate-500 text-[11px]",
										children: "Portal URL:"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-bold text-[#0056D2] select-all",
										children: [window.location.origin, "/auth"]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between items-center",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-slate-500 text-[11px]",
										children: "Email / Username:"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-bold text-slate-900 select-all",
										children: createdStaffCreds.email
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between items-center",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-slate-500 text-[11px]",
										children: "Temporary Password:"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "bg-blue-50 text-[#0056D2] font-bold px-2 py-0.5 rounded border border-blue-100 select-all",
										children: createdStaffCreds.tempPass
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col gap-2 pt-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => {
									const text = `🏥 *${hospitalName.toUpperCase()} STAFF PORTAL ACCESS*\n\nHello ${createdStaffCreds.full_name},\nYour staff portal account has been created.\n\n🔗 *Portal Link:* ${window.location.origin}/auth\n📧 *Email:* ${createdStaffCreds.email}\n🔑 *Temp Password:* ${createdStaffCreds.tempPass}\n\nPlease login and change your password immediately.`;
									const cleanPhone = createdStaffCreds.phone.replace(/\D/g, "");
									const waNumber = cleanPhone ? `234${cleanPhone.slice(-10)}` : "";
									window.open(`https://wa.me/${waNumber}?text=${encodeURIComponent(text)}`, "_blank");
								},
								className: "w-full bg-blue-600 hover:bg-[#0056D2] text-white py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition shadow-sm",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, { className: "w-4 h-4" }),
									" Send Access via WhatsApp (",
									createdStaffCreds.phone || "No Phone",
									")"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => {
										const clipboardText = `Portal: ${window.location.origin}/auth\nEmail: ${createdStaffCreds.email}\nPassword: ${createdStaffCreds.tempPass}`;
										navigator.clipboard.writeText(clipboardText);
										setCopied(true);
										setTimeout(() => setCopied(false), 2e3);
									},
									className: "flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition",
									children: [copied ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3.5 h-3.5 text-blue-600" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "w-3.5 h-3.5" }), copied ? "Copied Details!" : "Copy Credentials"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => setCreatedStaffCreds(null),
									className: "flex-1 bg-[#0056D2] hover:bg-[#0056D2] text-white py-2.5 rounded-xl font-bold text-xs transition shadow-sm",
									children: "Done / Close"
								})]
							})]
						})
					]
				})
			}),
			showPay && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
							className: "text-base font-bold",
							children: ["Run Payroll for ", hospitalName]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3 text-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: pForm.staff_name,
									onChange: (e) => setPForm({
										...pForm,
										staff_name: e.target.value
									}),
									placeholder: "Staff Name",
									list: "slist",
									className: "w-full p-2.5 border rounded-xl"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("datalist", {
									id: "slist",
									children: staff.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: s.full_name }, i))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "number",
										value: pForm.basic_salary,
										onChange: (e) => setPForm({
											...pForm,
											basic_salary: Number(e.target.value)
										}),
										placeholder: "Basic Salary",
										className: "p-2.5 border rounded-xl"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "number",
										value: pForm.allowances,
										onChange: (e) => setPForm({
											...pForm,
											allowances: Number(e.target.value)
										}),
										placeholder: "Allowances",
										className: "p-2.5 border rounded-xl"
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-end gap-2 pt-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setShowPay(false),
								className: "px-4 py-2 border rounded-xl",
								children: "Cancel"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: addPay,
								className: "px-4 py-2 bg-[#0056D2] text-white rounded-xl font-bold",
								children: "Process"
							})]
						})
					]
				})
			}),
			showLoan && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-base font-bold",
							children: "Approve Loan"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3 text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								value: loanForm.staff_name,
								onChange: (e) => setLoanForm({
									...loanForm,
									staff_name: e.target.value
								}),
								placeholder: "Staff Name",
								className: "w-full p-2.5 border rounded-xl"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "number",
								value: loanForm.amount,
								onChange: (e) => setLoanForm({
									...loanForm,
									amount: Number(e.target.value)
								}),
								placeholder: "Amount (₦)",
								className: "w-full p-2.5 border rounded-xl"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-end gap-2 pt-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setShowLoan(false),
								className: "px-4 py-2 border rounded-xl",
								children: "Cancel"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: addLoan,
								className: "px-4 py-2 bg-blue-600 text-white rounded-xl font-bold",
								children: "Save"
							})]
						})
					]
				})
			}),
			showQuery && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-base font-bold",
							children: "Issue Query"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3 text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								value: qForm.staff_name,
								onChange: (e) => setQForm({
									...qForm,
									staff_name: e.target.value
								}),
								placeholder: "Staff Name",
								className: "w-full p-2.5 border rounded-xl"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								value: qForm.subject,
								onChange: (e) => setQForm({
									...qForm,
									subject: e.target.value
								}),
								placeholder: "Subject",
								className: "w-full p-2.5 border rounded-xl"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-end gap-2 pt-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setShowQuery(false),
								className: "px-4 py-2 border rounded-xl",
								children: "Cancel"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: addQuery,
								className: "px-4 py-2 bg-amber-600 text-white rounded-xl font-bold",
								children: "Issue"
							})]
						})
					]
				})
			})
		]
	});
}
//#endregion
export { HospitalHRMSPremium as component };
