import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { w as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { n as requireSupabaseAuth } from "./auth-middleware-0kJJPO4s.mjs";
import { t as createSsrRpc } from "./createSsrRpc-ibRs72SG.mjs";
import { c as stringType, o as objectType } from "../_libs/zod.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth } from "./use-auth-oI6wqyqc.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { Fr as Activity, J as Search, Kt as ListOrdered, Mn as CreditCard, Vn as Circle, Wt as LoaderCircle, ar as CalendarDays, c as Video, g as UserPlus, gr as Bell, it as Receipt, n as X, sn as Hourglass, ut as Plus, v as UserCheck, w as Trash2, zn as ClipboardList } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { t as Checkbox } from "./checkbox-kt6FvQcE.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-Dg1urBTx.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-C-lmQ_lA.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { n as RadioGroupIndicator, r as RadioGroupItem$1, t as RadioGroup$1 } from "../_libs/@radix-ui/react-radio-group+[...].mjs";
import { i as TabsTrigger, n as TabsContent, r as TabsList, t as Tabs } from "./tabs-17BonmaC.mjs";
import { a as useHospital } from "./use-hospital-D5MGPrJt.mjs";
import { t as StaffSessionBanner } from "./StaffSessionBanner-DieqB3ZQ.mjs";
import { n as isInsuranceDesk, t as canSeeHospitalPayer } from "./hospital-payer-access-uXe0JnuA.mjs";
import { t as HospitalPortalShell } from "./portal-shell-CyNoSeEL.mjs";
import { n as mergeHmoDirectory } from "./hospital-display-2HaPRRY2.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-reception-BqxA4ysJ.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var RadioGroup = import_react.forwardRef(({ className, ...props }, ref) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RadioGroup$1, {
		className: cn("grid gap-2", className),
		...props,
		ref
	});
});
RadioGroup.displayName = RadioGroup$1.displayName;
var RadioGroupItem = import_react.forwardRef(({ className, ...props }, ref) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RadioGroupItem$1, {
		ref,
		className: cn("aspect-square h-4 w-4 rounded-full border border-primary text-primary shadow cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50", className),
		...props,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RadioGroupIndicator, {
			className: "flex items-center justify-center",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Circle, { className: "h-3.5 w-3.5 fill-primary" })
		})
	});
});
RadioGroupItem.displayName = RadioGroupItem$1.displayName;
function PaymentMethodSelector({ value, onChange }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "grid md:grid-cols-4 gap-4",
		children: [
			{
				id: "wallet",
				title: "Wallet Payment",
				desc: "Top up & auto-deduct instantly",
				color: "from-violet-600 to-indigo-600",
				icon: "💳",
				badge: "Recommended"
			},
			{
				id: "counter",
				title: "Pay at Counter",
				desc: "Pay cash at billing after service",
				color: "from-blue-600 to-blue-600",
				icon: "🏦",
				badge: "Cash"
			},
			{
				id: "transfer",
				title: "Bank Transfer",
				desc: "Transfer to hospital account",
				color: "from-slate-600 to-slate-800",
				icon: "💸",
				badge: "Transfer"
			},
			{
				id: "hmo",
				title: "HMO / Insurance",
				desc: "Use NHIS or private HMO",
				color: "from-[#00A69C] to-pink-600",
				icon: "🛡️",
				badge: "Insurance"
			}
		].map((opt) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			onClick: () => onChange(opt.id),
			className: `relative text-left p-5 rounded-[1.25rem] border-2 transition-all bg-white ${value === opt.id ? "border-indigo-600 ring-4 ring-indigo-100 shadow-xl scale-[1.02]" : "border-slate-200 hover:border-slate-300 hover:shadow-md"}`,
			children: [
				value === opt.id && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "absolute top-3 right-3 bg-indigo-600 text-white text-[10px] px-2 py-1 rounded-full",
					children: "✓ Selected"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: `w-12 h-12 rounded-xl bg-gradient-to-br ${opt.color} text-white flex items-center justify-center text-xl shadow-lg`,
					children: opt.icon
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
					className: "font-bold mt-4",
					children: opt.title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-slate-500 mt-1",
					children: opt.desc
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "inline-block mt-3 text-[10px] bg-slate-100 px-2 py-1 rounded-full",
					children: opt.badge
				})
			]
		}, opt.id))
	});
}
/**
* Creates a patient login for someone registered at a hospital reception and
* sends the credentials by SMS and email. Caller must be able to read the
* hospital_patients row through RLS (i.e. staff of that hospital).
*/
var createPatientLogin = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ hospitalPatientId: stringType().uuid() }).parse(d)).handler(createSsrRpc("2973a5e7c175854fda09652db360042880d0b342bbd2156805fb01e87c5a2564"));
var naira$1 = (k) => `₦${(k / 100).toLocaleString("en-NG", { minimumFractionDigits: 2 })}`;
function waitMins(iso) {
	const d = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 6e4));
	if (d < 1) return "Just now";
	if (d < 60) return `${d} mins`;
	return `${Math.floor(d / 60)}h ${d % 60}m`;
}
function initials(name) {
	return name.split(" ").map((s) => s[0]).slice(0, 2).join("").toUpperCase();
}
function ReceptionDashboard({ patients, encounters, invoices, hospitalName, onRegister, onViewQueue, onViewSchedule, onStartVisit }) {
	const today = (/* @__PURE__ */ new Date()).toDateString();
	const todayEncounters = encounters.filter((e) => new Date(e.created_at).toDateString() === today);
	const waiting = encounters.filter((e) => [
		"waiting",
		"triage",
		"reception",
		"queued"
	].includes((e.stage || "").toLowerCase()) || (e.status || "") === "waiting" || (e.status || "") === "open");
	const checkedIn = todayEncounters.length;
	const patientOf = (id) => patients.find((p) => p.id === id);
	const invoiceFor = (encId) => invoices.find((i) => i.encounter_id === encId);
	const avgWait = waiting.length ? Math.round(waiting.reduce((s, e) => s + Math.max(0, (Date.now() - new Date(e.created_at).getTime()) / 6e4), 0) / waiting.length) : 0;
	const upcoming = [...todayEncounters].sort((a, b) => +new Date(a.created_at) - +new Date(b.created_at)).slice(0, 3);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col space-y-5 animate-in fade-in",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-white rounded-2xl p-4 shadow-sm border border-slate-200/80 flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-semibold text-slate-500 uppercase tracking-wider",
							children: "Checked In Today"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-2xl font-bold mt-1",
							children: checkedIn
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[11px] text-emerald-600 font-medium",
							children: hospitalName
						})
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-12 h-12 rounded-xl bg-[#E6F6F5] text-[#00A69C] flex items-center justify-center",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserCheck, { className: "w-6 h-6" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-white rounded-2xl p-4 shadow-sm border border-slate-200/80 flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-semibold text-slate-500 uppercase tracking-wider",
							children: "In Waiting Queue"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-2xl font-bold mt-1",
							children: waiting.length
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-[11px] text-amber-600 font-medium",
							children: [
								"Avg wait: ",
								avgWait,
								" mins"
							]
						})
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hourglass, { className: "w-6 h-6" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-white rounded-2xl p-4 shadow-sm border border-slate-200/80 flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-semibold text-slate-500 uppercase tracking-wider",
							children: "Total Patients"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-2xl font-bold mt-1",
							children: patients.length
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[11px] text-[#0056D2] font-medium",
							children: "Registered in this hospital"
						})
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-12 h-12 rounded-xl bg-[#EBF2FE] text-[#0056D2] flex items-center justify-center",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Activity, { className: "w-6 h-6" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-white rounded-2xl p-4 shadow-sm border border-slate-200/80 flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-semibold text-slate-500 uppercase tracking-wider",
							children: "Unpaid Invoices"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-2xl font-bold mt-1",
							children: invoices.filter((i) => i.status !== "paid").length
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[11px] text-indigo-600 font-medium",
							children: "Open bills today"
						})
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, { className: "w-6 h-6" })
					})]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid grid-cols-1 lg:grid-cols-3 gap-5 flex-1",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "lg:col-span-2 flex flex-col space-y-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-white rounded-2xl p-4 md:p-5 shadow-sm border border-slate-200/80 flex-1 flex flex-col",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "text-base font-bold flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListOrdered, { className: "w-5 h-5 text-[#00A69C]" }), " Live Waiting Room & Queue"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-slate-500",
							children: "Real-time status from DcoRamed encounters"
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								className: "bg-[#0056D2]",
								onClick: onRegister,
								children: "+ Walk-in Patient"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: "outline",
								onClick: onViewQueue,
								children: "View Queue"
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "overflow-x-auto flex-1",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
							className: "w-full text-left text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								className: "border-b bg-[#F4F7F9]/50 text-slate-500 uppercase tracking-wider",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-3 px-3",
										children: "Patient / MRN"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-3 px-3",
										children: "Type & Payer"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-3 px-3",
										children: "Complaint"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-3 px-3",
										children: "Wait"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-3 px-3",
										children: "Billing"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-3 px-3 text-right",
										children: "Action"
									})
								]
							}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", {
								className: "divide-y divide-slate-100",
								children: [encounters.slice(0, 10).map((e) => {
									const p = patientOf(e.hospital_patient_id);
									const inv = invoiceFor(e.id);
									const billing = !inv ? "No Bill" : inv.status === "paid" ? "Paid" : inv.status === "cancelled" ? "Cancelled" : inv.amount_paid_kobo > 0 ? `Part Paid ${naira$1(inv.amount_paid_kobo)} / ${naira$1(inv.total_kobo)}` : `Unpaid ${naira$1(inv.total_kobo)}`;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
										className: "hover:bg-slate-50/80",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
												className: "py-3 px-3",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center gap-2.5",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "w-7 h-7 rounded-full bg-[#EBF2FE] text-[#0056D2] font-bold flex items-center justify-center text-[11px]",
														children: initials(p?.full_name || "?")
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "font-bold block",
														children: p?.full_name || "Unknown"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-[10px] text-slate-500 font-mono",
														children: p?.mrn || p?.hospital_file_number || e.id.slice(0, 8)
													})] })]
												})
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
												className: "py-3 px-3",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
													variant: "outline",
													children: e.visit_type
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "text-[11px] text-slate-500 mt-1",
													children: [
														(e.payer_type || p?.payer_type || "private").toUpperCase(),
														" ",
														p?.hmo_name ? `· ${p.hmo_name}` : ""
													]
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
												className: "py-3 px-3 max-w-[160px] truncate",
												children: e.chief_complaint || "—"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
												className: "py-3 px-3",
												children: waitMins(e.created_at)
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
												className: "py-3 px-3",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
													className: inv?.status === "paid" ? "bg-blue-50 text-[#0056D2]" : "bg-red-50 text-red-600",
													children: billing
												})
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
												className: "py-3 px-3 text-right",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													className: "bg-[#0056D2]",
													onClick: () => onStartVisit(e.id),
													children: "Open"
												})
											})
										]
									}, e.id);
								}), encounters.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									colSpan: 6,
									className: "text-center py-6 text-slate-500",
									children: "No patients in queue. Register a walk-in to start."
								}) })]
							})]
						})
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-white rounded-2xl p-4 md:p-5 shadow-sm border border-slate-200/80",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between mb-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
							className: "text-sm font-bold flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarDays, { className: "w-4 h-4 text-[#0056D2]" }), " Today's Encounters"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: onViewSchedule,
							className: "text-xs text-[#0056D2] font-semibold",
							children: "View All →"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 sm:grid-cols-3 gap-3",
						children: [upcoming.map((e) => {
							const p = patientOf(e.hospital_patient_id);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 rounded-xl border bg-[#F4F7F9]/40",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between text-xs mb-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-bold text-[#0056D2]",
											children: new Date(e.created_at).toLocaleTimeString([], {
												hour: "2-digit",
												minute: "2-digit"
											})
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] bg-white border px-1.5 py-0.5 rounded",
											children: e.visit_type
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-bold",
										children: p?.full_name || "—"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-slate-500",
										children: e.chief_complaint || e.stage
									})
								]
							}, e.id);
						}), upcoming.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-slate-500 col-span-3",
							children: "No encounters yet today."
						})]
					})]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col space-y-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-white rounded-2xl p-4 md:p-5 shadow-sm border border-slate-200/80",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between mb-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "text-base font-bold flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserCheck, { className: "w-5 h-5 text-[#00A69C]" }), " Today's Activity"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-xs bg-[#E6F6F5] text-[#00A69C] font-bold px-2 py-0.5 rounded-full",
							children: [checkedIn, " Today"]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 rounded-xl bg-[#F4F7F9]/60 flex justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-bold",
									children: "Waiting"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs",
									children: waiting.length
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 rounded-xl bg-[#F4F7F9]/60 flex justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-bold",
									children: "Total Patients"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs",
									children: patients.length
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 rounded-xl bg-[#F4F7F9]/60 flex justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-bold",
									children: "Open Bills"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs",
									children: invoices.filter((i) => i.status !== "paid").length
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-slate-500",
								children: "Doctor roster comes from your existing DcoRamed staff / department data — no fake doctors added."
							})
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-gradient-to-br from-[#00837B] to-[#00A69C] text-white rounded-2xl p-4 shadow-md space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs uppercase font-semibold text-white/80",
								children: "Reception Notice"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, { className: "w-4 h-4" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-white/90 leading-relaxed",
							children: [hospitalName, " — Reception Desk. Use Walk-in to register, Queue to triage, and Cashier & Billing for payments. All data is live from DcoRamed."]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							className: "w-full bg-white/20 hover:bg-white/30 text-white border border-white/20",
							onClick: onViewQueue,
							children: "Go to Patient Queue"
						})
					]
				})]
			})]
		})]
	});
}
var naira = (kobo) => `₦${(kobo / 100).toLocaleString("en-NG", { minimumFractionDigits: 2 })}`;
function calcAge(dob) {
	if (!dob) return null;
	const b = new Date(dob);
	const n = /* @__PURE__ */ new Date();
	let a = n.getFullYear() - b.getFullYear();
	const m = n.getMonth() - b.getMonth();
	if (m < 0 || m === 0 && n.getDate() < b.getDate()) a--;
	return a;
}
var HOSPITAL_NO_PREFIX = "VH";
function formatHospitalNo(n) {
	return `${HOSPITAL_NO_PREFIX}/${String(Math.max(1, Math.floor(n))).padStart(6, "0")}`;
}
function parseHospitalNo(raw) {
	if (raw === null || raw === void 0) return null;
	let v = String(raw).trim().toUpperCase();
	if (!v) return null;
	v = v.replace(/-D\d+$/, "");
	if (v.startsWith("NHIS") || v.startsWith("HMO")) return null;
	v = v.replace(/^VH[\/\-\s]*/, "");
	v = v.replace(/^\/+/, "");
	if (!/^\d+$/.test(v)) return null;
	const n = parseInt(v, 10);
	return Number.isFinite(n) && n > 0 ? n : null;
}
function ageSex(p) {
	const a = p.date_of_birth ? calcAge(p.date_of_birth) : null;
	return `${a !== null ? `${a}y` : ""}${a !== null && p.gender ? " · " : ""}${p.gender ?? ""}`;
}
function Reception() {
	const ctx = useHospital();
	const { user } = useAuth();
	const navigate = useNavigate();
	const hospitalId = ctx.hospital?.id ?? null;
	const isNhisDesk = ctx.jobRole === "nhis_front_desk";
	const insuranceOnly = isInsuranceDesk(ctx.jobRole);
	const createLogin = useServerFn(createPatientLogin);
	const [patients, setPatients] = (0, import_react.useState)([]);
	const [encounters, setEncounters] = (0, import_react.useState)([]);
	const [invoices, setInvoices] = (0, import_react.useState)([]);
	const [servicePrices, setServicePrices] = (0, import_react.useState)([]);
	const [selectedFees, setSelectedFees] = (0, import_react.useState)({});
	const [query, setQuery] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [tab, setTab] = (0, import_react.useState)("dashboard");
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [loadError, setLoadError] = (0, import_react.useState)(null);
	const [visitSearch, setVisitSearch] = (0, import_react.useState)("");
	const [showOwingOnly, setShowOwingOnly] = (0, import_react.useState)(false);
	const [form, setForm] = (0, import_react.useState)({
		full_name: "",
		phone: "",
		email: "",
		gender: "",
		dob: "",
		address: "",
		nok: "",
		nokPhone: "",
		nokRelationship: "",
		nokAddress: "",
		history: "",
		payer: isNhisDesk ? "nhis" : "private",
		hmo: "",
		enrollee: "",
		plan: "",
		employer: "",
		principal: "",
		principalId: "",
		enrolleeType: "Principal",
		relationshipToPrincipal: ""
	});
	const [payMethod, setPayMethod] = (0, import_react.useState)(isNhisDesk ? "hmo" : "counter");
	const [lookup, setLookup] = (0, import_react.useState)("");
	const [visitPatient, setVisitPatient] = (0, import_react.useState)("");
	const [complaint, setComplaint] = (0, import_react.useState)("");
	const [visitType, setVisitType] = (0, import_react.useState)("walk_in");
	const [encounterCode, setEncounterCode] = (0, import_react.useState)("");
	const [dependants, setDependants] = (0, import_react.useState)([]);
	const [depForm, setDepForm] = (0, import_react.useState)({
		full_name: "",
		dob: "",
		gender: "",
		relationship: "Child",
		enrollee_id: ""
	});
	const [principalPatientId, setPrincipalPatientId] = (0, import_react.useState)("");
	const [isPrincipalMode, setIsPrincipalMode] = (0, import_react.useState)(false);
	const load = (0, import_react.useCallback)(async () => {
		if (!hospitalId) return;
		setLoading(true);
		const patientQuery = supabase.from("hospital_patients").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(300);
		const encounterQuery = supabase.from("hospital_encounters").select("*").eq("hospital_id", hospitalId).eq("status", "open").order("created_at", { ascending: false });
		const invoiceQuery = supabase.from("hospital_invoices").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false });
		const priceQuery1 = supabase.from("hospital_service_prices").select("*").eq("hospital_id", hospitalId);
		const priceQuery2 = supabase.from("hospital_services").select("*").eq("hospital_id", hospitalId);
		const [p, e, i, sp1, sp2] = await Promise.all([
			patientQuery,
			encounterQuery,
			invoiceQuery,
			priceQuery1,
			priceQuery2
		]);
		setLoading(false);
		if (p.error) {
			setLoadError(`Patients: ${p.error.message}`);
			return;
		}
		if (e.error) {
			setLoadError(`Encounters: ${e.error.message}`);
			return;
		}
		if (i.error) {
			setLoadError(`Invoices: ${i.error.message}`);
			return;
		}
		setLoadError(null);
		let filteredPatients = p.data ?? [];
		let filteredEncounters = e.data ?? [];
		if (insuranceOnly) {
			filteredPatients = filteredPatients.filter((p) => ["nhis", "hmo"].includes((p.payer_type || "").toLowerCase()));
			filteredEncounters = filteredEncounters.filter((e) => ["nhis", "hmo"].includes((e.payer_type || "").toLowerCase()));
		} else {
			filteredPatients = filteredPatients.filter((p) => canSeeHospitalPayer(ctx.jobRole, p.payer_type));
			filteredEncounters = filteredEncounters.filter((e) => canSeeHospitalPayer(ctx.jobRole, e.payer_type));
		}
		setPatients(filteredPatients);
		setEncounters(filteredEncounters);
		setInvoices(i.data ?? []);
		let allPrices = [];
		if (!sp1.error && sp1.data) allPrices = [...allPrices, ...sp1.data.map((r) => ({
			id: r.id,
			name: r.service_name || r.name || r.title,
			price_kobo: r.price_kobo || r.amount_kobo || (r.price ? r.price * 100 : 0) || 0,
			category: r.category || r.service_category || ""
		}))];
		if (!sp2.error && sp2.data) allPrices = [...allPrices, ...sp2.data.map((r) => ({
			id: r.id,
			name: r.name,
			price_kobo: r.price_kobo || r.default_price_kobo || 0,
			category: r.category || ""
		}))];
		const filteredPrices = allPrices.filter((pr) => {
			const n = (pr.name + " " + (pr.category || "")).toLowerCase();
			return n.includes("regist") || n.includes("consult") || n.includes("card") || n.includes("gopd") || n.includes("general") || n.includes("clinic");
		});
		const finalPrices = filteredPrices.length > 0 ? filteredPrices : allPrices.slice(0, 10);
		const unique = Array.from(new Map(finalPrices.map((p) => [p.name.toLowerCase(), p])).values());
		setServicePrices(unique);
		if (unique.length > 0) {
			const auto = {};
			unique.forEach((p) => auto[p.id] = true);
			setSelectedFees(auto);
		}
	}, [
		hospitalId,
		insuranceOnly,
		ctx.jobRole
	]);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	(0, import_react.useEffect)(() => {
		if (!hospitalId) return;
		const channel = supabase.channel(`reception-${hospitalId}`).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "hospital_patients",
			filter: `hospital_id=eq.${hospitalId}`
		}, () => void load()).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "hospital_encounters",
			filter: `hospital_id=eq.${hospitalId}`
		}, () => void load()).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "hospital_invoices",
			filter: `hospital_id=eq.${hospitalId}`
		}, () => void load()).subscribe();
		return () => {
			supabase.removeChannel(channel);
		};
	}, [hospitalId, load]);
	const patientOf = (id) => patients.find((p) => p.id === id);
	const selectedPatientObj = patientOf(visitPatient);
	const isPrivateSelected = (selectedPatientObj?.payer_type || "").toLowerCase() === "private";
	const isNhisHmoSelected = selectedPatientObj && ["nhis", "hmo"].includes((selectedPatientObj.payer_type || "").toLowerCase());
	const totalSelectedKobo = (0, import_react.useMemo)(() => {
		if (!isPrivateSelected) return 0;
		return servicePrices.filter((sp) => selectedFees[sp.id]).reduce((sum, sp) => sum + (sp.price_kobo || 0), 0);
	}, [
		servicePrices,
		selectedFees,
		isPrivateSelected
	]);
	const owingByPatient = (0, import_react.useMemo)(() => {
		const encPatient = /* @__PURE__ */ new Map();
		encounters.forEach((e) => {
			if (e?.id && e?.hospital_patient_id) encPatient.set(e.id, e.hospital_patient_id);
		});
		const map = /* @__PURE__ */ new Map();
		invoices.forEach((inv) => {
			const total = Number(inv?.total_kobo || 0);
			const paid = Number(inv?.amount_paid_kobo || 0);
			const balance = String(inv?.status || "").toLowerCase() === "paid" ? 0 : Math.max(0, total - paid);
			const pid = String(inv?.hospital_patient_id || encPatient.get(inv?.encounter_id) || "");
			if (!pid) return;
			const prev = map.get(pid) || {
				owingKobo: 0,
				unpaidCount: 0,
				unpaidInvoices: [],
				totalKobo: 0,
				paidKobo: 0
			};
			prev.totalKobo += total;
			prev.paidKobo += paid;
			if (balance > 0) {
				prev.owingKobo += balance;
				prev.unpaidCount += 1;
				prev.unpaidInvoices.push(inv);
			}
			map.set(pid, prev);
		});
		return map;
	}, [invoices, encounters]);
	const owingFor = (patientId) => {
		if (!patientId) return {
			owingKobo: 0,
			unpaidCount: 0,
			unpaidInvoices: []
		};
		const v = owingByPatient.get(patientId);
		if (!v) return {
			owingKobo: 0,
			unpaidCount: 0,
			unpaidInvoices: []
		};
		return v;
	};
	const totalOwingAll = (0, import_react.useMemo)(() => {
		let s = 0;
		owingByPatient.forEach((v) => {
			s += v.owingKobo;
		});
		return s;
	}, [owingByPatient]);
	const owingPatientCount = (0, import_react.useMemo)(() => {
		let c = 0;
		owingByPatient.forEach((v) => {
			if (v.owingKobo > 0) c += 1;
		});
		return c;
	}, [owingByPatient]);
	const goToCashier = (patientId, patientName) => {
		const o = owingFor(patientId);
		try {
			sessionStorage.setItem("dcoramed_cashier_patient", patientId);
		} catch {}
		try {
			sessionStorage.setItem("dcoramed_cashier_patient_name", patientName || "");
		} catch {}
		if (o.owingKobo > 0) toast.success(`Opening Cashier for ${patientName || "patient"} — OWING ${naira(o.owingKobo)} — collect at Cashier`);
		else toast.success(`Opening Cashier for ${patientName || "patient"}`);
		navigate({ to: "/hospital-cashier" });
	};
	const openVisitForSelected = (0, import_react.useMemo)(() => {
		if (!visitPatient) return null;
		return encounters.find((e) => e.hospital_patient_id === visitPatient) ?? null;
	}, [encounters, visitPatient]);
	const openVisitFor = (0, import_react.useCallback)((patientId) => encounters.find((e) => e.hospital_patient_id === patientId) ?? null, [encounters]);
	function applyReturningPatient(p) {
		setPrincipalPatientId(p.id);
		setIsPrincipalMode(true);
		setForm((f) => ({
			...f,
			payer: p.payer_type || f.payer,
			principal: p.full_name,
			principalId: p.hmo_enrollee_id || p.nhis_id || "",
			hmo: p.hmo_name || p.hmo_provider || f.hmo,
			enrollee: p.hmo_enrollee_id || p.nhis_id || f.enrollee,
			plan: p.hmo_plan_type || f.plan,
			employer: p.hmo_employer || f.employer
		}));
		setLookup("");
		toast.success(`Principal selected ${p.full_name}`);
	}
	const [hmoNames, setHmoNames] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		if (!hospitalId) return;
		Promise.all([supabase.from("hmos").select("*").eq("is_active", true).order("name"), supabase.from("hospital_hmos").select("*").eq("hospital_id", hospitalId).eq("is_active", true).order("name")]).then(([g, l]) => {
			if (!g.error && !l.error) setHmoNames(mergeHmoDirectory(g.data ?? [], l.data ?? []));
		});
	}, [hospitalId]);
	function addDependant() {
		if (!depForm.full_name.trim() || !depForm.dob) {
			toast.error("Enter dependant name and DOB");
			return;
		}
		setDependants([...dependants, depForm]);
		setDepForm({
			full_name: "",
			dob: "",
			gender: "",
			relationship: "Child",
			enrollee_id: ""
		});
		toast.success("Dependant added");
	}
	function removeDependant(idx) {
		setDependants(dependants.filter((_, i) => i !== idx));
	}
	async function registerPatient(ev) {
		ev.preventDefault();
		if (!hospitalId) return;
		const principalObj = principalPatientId ? patientOf(principalPatientId) : null;
		const effectivePayer = principalObj?.payer_type || form.payer;
		const effectiveHmo = principalObj?.hmo_name || principalObj?.hmo_provider || form.hmo;
		const effectiveEnrollee = principalObj?.hmo_enrollee_id || principalObj?.nhis_id || form.enrollee;
		const effectivePhone = form.phone.trim() || principalObj?.phone || (form.enrolleeType === "Dependant" ? patients.find((p) => p.full_name.trim().toLowerCase() === form.principal.trim().toLowerCase())?.phone || "" : "");
		if (!principalPatientId && !form.full_name.trim()) {
			toast.error("Enter patient full name");
			return;
		}
		setBusy(true);
		const getNextHospitalNos = async (count) => {
			const used = /* @__PURE__ */ new Set();
			const add = (v) => {
				const n = parseHospitalNo(v);
				if (n !== null && n < 1e5) used.add(n);
			};
			patients.forEach((pp) => {
				add(pp?.hospital_file_number);
				add(pp?.mrn);
			});
			if (hospitalId) try {
				((await supabase.from("hospital_patients").select("mrn,hospital_file_number").eq("hospital_id", hospitalId).limit(5e3))?.data || []).forEach((r) => {
					add(r?.mrn);
					add(r?.hospital_file_number);
				});
			} catch {}
			let cursor = 1;
			const out = [];
			for (let i = 0; i < count; i++) {
				while (used.has(cursor)) cursor += 1;
				used.add(cursor);
				out.push(formatHospitalNo(cursor));
				cursor += 1;
			}
			return out;
		};
		let principalId = principalPatientId;
		const dependantsToSaveEarlyEarly = [...dependants];
		if (depForm.full_name.trim() && depForm.dob) dependantsToSaveEarlyEarly.push(depForm);
		const serialNos = await getNextHospitalNos(1 + dependantsToSaveEarlyEarly.length);
		const principalSerialNo = serialNos[0];
		let dependantSerialIdx = 1;
		if (!principalId) {
			const { data, error } = await supabase.from("hospital_patients").insert({
				hospital_id: hospitalId,
				mrn: principalSerialNo,
				hospital_file_number: principalSerialNo,
				full_name: form.full_name.trim(),
				phone: effectivePhone || null,
				email: form.email.trim() || null,
				gender: form.gender || null,
				date_of_birth: form.dob || null,
				payer_type: form.payer,
				payment_method: form.payer === "private" ? payMethod === "wallet" ? "wallet" : "counter" : "hmo",
				nhis_id: form.payer === "nhis" ? form.enrollee.trim() || null : null,
				hmo_name: form.payer !== "private" ? form.hmo.trim() || null : null,
				hmo_provider: form.payer !== "private" ? form.hmo.trim() || null : null,
				hmo_enrollee_id: form.payer !== "private" ? form.enrollee.trim() || null : null,
				hmo_plan_type: form.payer !== "private" ? form.plan || null : null,
				hmo_employer: form.payer !== "private" ? form.employer.trim() || null : null,
				hmo_principal_name: form.enrolleeType === "Dependant" ? form.principal.trim() || null : form.full_name.trim(),
				hmo_principal_relationship: form.enrolleeType === "Dependant" ? form.relationshipToPrincipal || null : "Self",
				next_of_kin_name: form.nok.trim() || null,
				next_of_kin_phone: form.nokPhone.trim() || null,
				address: form.address.trim() || null,
				notes: [
					form.history.trim(),
					form.nokRelationship && `Next of kin relationship: ${form.nokRelationship}`,
					form.nokAddress.trim() && `Next of kin address: ${form.nokAddress.trim()}`,
					form.principalId.trim() && `Principal enrollee ID: ${form.principalId.trim()}`
				].filter(Boolean).join("\n") || null,
				created_by: user?.id ?? null
			}).select("id, mrn").maybeSingle();
			if (error) {
				setBusy(false);
				toast.error(error.message);
				return;
			}
			principalId = data?.id ?? "";
			if (data?.id) toast.success(`Principal ${data?.mrn} registered`);
		}
		if (dependantsToSaveEarly.length === 0 && form.enrolleeType === "Dependant" && form.full_name.trim() && principalId) dependantsToSaveEarly.push({
			full_name: form.full_name.trim(),
			dob: form.dob,
			gender: form.gender,
			relationship: form.relationshipToPrincipal || depForm.relationship || "Child",
			enrollee_id: form.enrollee.trim()
		});
		if (principalId && dependantsToSaveEarly.length > 0) {
			const principalForDep = patientOf(principalId) || principalObj;
			for (const dep of dependantsToSaveEarly) try {
				const { data: depPatient, error: depError } = await supabase.from("hospital_patients").insert({
					hospital_id: hospitalId,
					mrn: serialNos[dependantSerialIdx++] || formatHospitalNo(patients.length + dependantSerialIdx + 1),
					hospital_file_number: serialNos[dependantSerialIdx - 1] || formatHospitalNo(patients.length + dependantSerialIdx + 1),
					full_name: dep.full_name.trim(),
					phone: effectivePhone || null,
					gender: dep.gender || null,
					date_of_birth: dep.dob || null,
					payer_type: effectivePayer,
					payment_method: effectivePayer === "private" ? payMethod === "wallet" ? "wallet" : "counter" : "hmo",
					hmo_name: effectiveHmo?.trim() || null,
					hmo_provider: effectiveHmo?.trim() || null,
					hmo_enrollee_id: dep.enrollee_id.trim() || effectiveEnrollee || null,
					hmo_principal_name: principalForDep?.full_name || form.principal.trim() || null,
					hmo_principal_relationship: dep.relationship,
					hmo_plan_type: principalForDep?.hmo_plan_type || (effectivePayer !== "private" ? form.plan || null : null),
					hmo_employer: principalForDep?.hmo_employer || (effectivePayer !== "private" ? form.employer.trim() || null : null),
					nhis_id: effectivePayer === "nhis" ? dep.enrollee_id.trim() || effectiveEnrollee : null,
					notes: `Dependant of hospital patient ${principalId}`,
					next_of_kin_name: principalForDep ? principalForDep.full_name : form.nok.trim() || null,
					next_of_kin_phone: effectivePhone || form.nokPhone.trim() || null,
					created_by: user?.id ?? null
				}).select("id").maybeSingle();
				if (depError) throw depError;
				if (depPatient?.id) createLogin({ data: { hospitalPatientId: depPatient.id } }).catch(() => {});
			} catch (error) {
				setBusy(false);
				toast.error(error instanceof Error ? error.message : "Could not register dependant. Check the patient register before retrying.");
				await load();
				return;
			}
		}
		if (principalId) createLogin({ data: { hospitalPatientId: principalId } }).catch(() => {});
		setBusy(false);
		setForm({
			full_name: "",
			phone: "",
			email: "",
			gender: "",
			dob: "",
			address: "",
			nok: "",
			nokPhone: "",
			nokRelationship: "",
			nokAddress: "",
			history: "",
			payer: isNhisDesk ? "nhis" : "private",
			hmo: "",
			enrollee: "",
			plan: "",
			employer: "",
			principal: "",
			principalId: "",
			enrolleeType: "Principal",
			relationshipToPrincipal: ""
		});
		setDependants([]);
		setDepForm({
			full_name: "",
			dob: "",
			gender: "",
			relationship: "Child",
			enrollee_id: ""
		});
		setPrincipalPatientId("");
		setIsPrincipalMode(false);
		await load();
	}
	async function startVisitAndSendToCashier() {
		if (!hospitalId || !visitPatient) return;
		const selectedPatient = patientOf(visitPatient);
		if (!selectedPatient) return;
		const localOpen = openVisitFor(visitPatient);
		if (localOpen) {
			toast.error(`⛔ ${selectedPatient.full_name} already has an open visit in ${localOpen.stage.toUpperCase()}. Finish / discharge it first — cannot open another.`);
			setTab("visits");
			return;
		}
		const isPrivate = (selectedPatient.payer_type || "").toLowerCase() === "private";
		if ((selectedPatient.payer_type || "").toLowerCase() === "hmo" && !encounterCode.trim()) {
			toast.error("Encounter Code is required for HMO patients");
			return;
		}
		if (isPrivate && totalSelectedKobo === 0 && servicePrices.length > 0) {
			toast.error("Select at least one fee - Registration / Consultation");
			return;
		}
		setBusy(true);
		const { data: freshOpen } = await supabase.from("hospital_encounters").select("id, stage, status").eq("hospital_id", hospitalId).eq("hospital_patient_id", visitPatient).eq("status", "open").neq("stage", "completed").order("created_at", { ascending: false }).limit(1).maybeSingle();
		if (freshOpen) {
			setBusy(false);
			toast.error(`⛔ ${selectedPatient.full_name} already has an open visit in ${freshOpen.stage.toUpperCase()}. Finish / discharge it first.`);
			await load();
			return;
		}
		const { data: encData, error } = await supabase.from("hospital_encounters").insert({
			hospital_id: hospitalId,
			hospital_patient_id: visitPatient,
			chief_complaint: complaint.trim() || null,
			visit_type: visitType,
			stage: "reception",
			status: "open",
			payer_type: selectedPatient.payer_type || null,
			opened_by: user?.id ?? null
		}).select("id").single();
		if (error) {
			setBusy(false);
			if (error.code === "23505" || String(error.message).includes("one_open_visit_per_patient")) {
				toast.error(`⛔ ${selectedPatient.full_name} already has an open visit. Refreshing queue…`);
				await load();
				return;
			}
			toast.error(error.message);
			return;
		}
		if (encData?.id) if (isPrivate) {
			const total = totalSelectedKobo;
			if (total > 0) await supabase.from("hospital_invoices").insert({
				hospital_id: hospitalId,
				encounter_id: encData.id,
				total_kobo: total,
				amount_paid_kobo: 0,
				status: "pending",
				invoice_kind: "registration_consultation",
				issued_by: user?.id ?? null
			});
			toast.success(`Sent to Cashier for Payment - ${naira(total)} - Cashier will open visit after payment`);
		} else {
			await supabase.from("hospital_invoices").insert({
				hospital_id: hospitalId,
				encounter_id: encData.id,
				total_kobo: 0,
				amount_paid_kobo: 0,
				status: "paid",
				invoice_kind: "nhis_hmo",
				issued_by: user?.id ?? null
			});
			toast.success(`${selectedPatient.payer_type?.toUpperCase()} patient sent - ID ${selectedPatient.hmo_enrollee_id || selectedPatient.nhis_id || ""} verified`);
		}
		setBusy(false);
		setComplaint("");
		setEncounterCode("");
		setVisitPatient("");
		setVisitSearch("");
		setTab("visits");
		await load();
	}
	async function sendToTriage(id) {
		const enc = encounters.find((e) => e.id === id);
		let currentStage = enc?.stage;
		if (!currentStage) {
			const { data } = await supabase.from("hospital_encounters").select("stage, hospital_patient_id").eq("id", id).maybeSingle();
			currentStage = data?.stage;
			if (!currentStage) {
				toast.error("Visit not found — refresh.");
				await load();
				return;
			}
		}
		if (currentStage !== "reception") {
			toast.error(`⛔ Cannot send to Triage — patient is already being attended to in ${currentStage.toUpperCase()}.`);
			await load();
			return;
		}
		if (((enc ? patientOf(enc.hospital_patient_id) : null)?.payer_type || "").toLowerCase() === "private") {
			const inv = invoices.find((i) => i.encounter_id === id);
			if (!(inv?.status === "paid" || inv && inv.amount_paid_kobo >= inv.total_kobo && inv.total_kobo > 0)) {
				toast.error("Cashier must mark Paid first. Private must pay before triage.");
				return;
			}
		}
		const { data: moved, error } = await supabase.from("hospital_encounters").update({ stage: "triage" }).eq("id", id).eq("hospital_id", hospitalId ?? "").eq("stage", "reception").select("id").maybeSingle();
		if (error) {
			toast.error(error.message);
			return;
		}
		if (!moved) {
			toast.error("⛔ Already moved — patient is already being attended to. Refreshing…");
			await load();
			return;
		}
		toast.success("Sent to triage for vitals");
		await load();
	}
	async function createInvoice(encounterId) {
		if (!hospitalId) return;
		const { error } = await supabase.from("hospital_invoices").insert({
			hospital_id: hospitalId,
			encounter_id: encounterId,
			issued_by: user?.id ?? null
		});
		if (error) {
			toast.error(error.message);
			return;
		}
		toast.success("Invoice opened");
		await load();
	}
	async function markPaid(invoice, method) {
		if (!hospitalId) return;
		const { error } = await supabase.rpc("hms_record_invoice_collection", {
			_hospital_id: hospitalId,
			_invoice_id: invoice.id,
			_amount_kobo: invoice.total_kobo - invoice.amount_paid_kobo,
			_method: method
		});
		if (error) {
			toast.error(error.message);
			return;
		}
		toast.success("Paid - Triage now green. Cashier opened visit.");
		await load();
	}
	const lq = lookup.trim().toLowerCase();
	const matches = lq.length >= 2 ? patients.filter((p) => `${p.full_name} ${p.mrn || ""} ${p.phone ?? ""}`.toLowerCase().includes(lq)).slice(0, 8) : [];
	const filteredBase = patients.filter((p) => !query.trim() || `${p.full_name} ${p.mrn || ""} ${p.phone ?? ""} ${p.hmo_enrollee_id || ""} ${p.nhis_id || ""} ${p.hmo_principal_name || ""}`.toLowerCase().includes(query.toLowerCase()));
	const filtered = showOwingOnly ? filteredBase.filter((p) => owingFor(p.id).owingKobo > 0) : filteredBase;
	const billing = encounters.filter((e) => e.stage === "billing");
	const atReception = encounters.filter((e) => e.stage === "reception");
	const visitFiltered = visitSearch.trim().length >= 1 ? patients.filter((p) => `${p.full_name} ${p.mrn || ""} ${p.phone || ""} ${p.hmo_enrollee_id || ""} ${p.nhis_id || ""}`.toLowerCase().includes(visitSearch.toLowerCase())).slice(0, 10) : [];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(HospitalPortalShell, {
		module: "private_emr",
		ctx,
		title: insuranceOnly ? "NHIS / HMO front desk" : "Reception & billing",
		referenceLayout: "reception",
		description: "Manage patient registrations, visits, and billing.",
		allowed: [
			"receptionist",
			"records_officer",
			"cashier",
			"nhis_front_desk",
			"billing_officer",
			"nhis_billing_officer"
		],
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StaffSessionBanner, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tabs, {
			value: tab,
			onValueChange: setTab,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsList, {
					className: "mx-auto grid w-full max-w-lg grid-cols-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
							value: "dashboard",
							children: "Dashboard"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
							value: "register",
							children: "Register"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
							value: "visits",
							children: [
								"Visits (",
								atReception.length,
								")"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
							value: "billing",
							children: [
								"Billing (",
								billing.length,
								")"
							]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
					value: "dashboard",
					className: "mt-5",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReceptionDashboard, {
						patients,
						encounters,
						invoices,
						hospitalName: ctx.hospital?.name ?? "DcoRamed Hospital",
						onRegister: () => setTab("register"),
						onViewQueue: () => setTab("visits"),
						onViewSchedule: () => setTab("visits"),
						onStartVisit: (encounterId) => {
							const enc = encounters.find((e) => e.id === encounterId);
							if (enc) {
								setVisitPatient(enc.hospital_patient_id);
								setTab("visits");
							}
						}
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
					value: "register",
					className: "mt-6 grid gap-6 lg:grid-cols-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserPlus, { className: "h-5 w-5" }), " New Patient Registration - Principal"]
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "space-y-4",
						onSubmit: registerPatient,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
										className: "flex items-center gap-1.5 text-xs font-medium",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "h-3.5 w-3.5" }), " Principal from register? Search name or VH number"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										autoComplete: "off",
										placeholder: "e.g. Daniel or VH00001",
										value: lookup,
										onChange: (e) => setLookup(e.target.value)
									}),
									lookup.trim().length >= 2 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
										className: "max-h-48 divide-y overflow-y-auto rounded-lg border bg-card",
										children: matches.map((p) => {
											const o = owingFor(p.id);
											return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												className: "flex w-full justify-between p-3 text-left hover:bg-muted",
												onClick: () => applyReturningPatient(p),
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "font-medium",
														children: [
															p.full_name,
															o.owingKobo > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																className: "ml-1 bg-red-600 text-white text-[11px] font-bold px-2 py-0.5 rounded-full",
																children: ["● OWING ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: "text-white",
																	children: naira(o.owingKobo)
																})]
															}),
															" "
														]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "block text-xs text-muted-foreground",
														children: [
															p.hospital_file_number || p.mrn,
															" ",
															p.hmo_enrollee_id ? `· HMO ${p.hmo_enrollee_id}` : "",
															" ",
															p.nhis_id ? `· NHIS ${p.nhis_id}` : "",
															p.phone ? ` · ${p.phone}` : ""
														]
													}),
													o.owingKobo > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "block text-xs font-black text-red-600 mt-1",
														children: [
															"● OWING ",
															naira(o.owingKobo),
															" — Pay at Cashier"
														]
													})
												] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "flex flex-col gap-1 items-end shrink-0",
													children: [o.owingKobo > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														onClick: (e) => {
															e.stopPropagation();
															goToCashier(p.id, p.full_name);
														},
														className: "bg-red-600 hover:bg-red-700 text-white text-[11px] font-bold px-3 py-1.5 rounded-full cursor-pointer whitespace-nowrap",
														children: [
															"💳 Pay ",
															naira(o.owingKobo),
															" → Cashier"
														]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
														variant: "secondary",
														children: "Use as Principal"
													})]
												})]
											}) }, p.id);
										})
									})
								]
							}),
							isPrincipalMode && principalPatientId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-lg bg-blue-50 border border-blue-100 p-3 text-sm",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "font-semibold text-[#0056D2]",
										children: [
											"Principal: ",
											patientOf(principalPatientId)?.full_name,
											" (",
											patientOf(principalPatientId)?.hospital_file_number || patientOf(principalPatientId)?.mrn,
											")"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-muted-foreground",
										children: [
											patientOf(principalPatientId)?.payer_type?.toUpperCase(),
											" ",
											patientOf(principalPatientId)?.hmo_name ? `· ${patientOf(principalPatientId)?.hmo_name}` : "",
											" ",
											patientOf(principalPatientId)?.hmo_enrollee_id || patientOf(principalPatientId)?.nhis_id ? `· ID: ${patientOf(principalPatientId)?.hmo_enrollee_id || patientOf(principalPatientId)?.nhis_id}` : "",
											" ",
											patientOf(principalPatientId)?.phone ? `· ${patientOf(principalPatientId)?.phone}` : ""
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										variant: "ghost",
										size: "sm",
										type: "button",
										onClick: () => {
											setPrincipalPatientId("");
											setIsPrincipalMode(false);
										},
										children: "Clear"
									})
								]
							}),
							!isPrincipalMode && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid gap-3 sm:grid-cols-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Principal Full name *" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										required: !principalPatientId,
										value: form.full_name,
										onChange: (e) => setForm({
											...form,
											full_name: e.target.value
										})
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Phone (optional)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										type: "tel",
										value: form.phone,
										onChange: (e) => setForm({
											...form,
											phone: e.target.value
										})
									})]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid gap-3 sm:grid-cols-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Gender" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
										value: form.gender,
										onValueChange: (v) => setForm({
											...form,
											gender: v
										}),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Select" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
												value: "female",
												children: "Female"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
												value: "male",
												children: "Male"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
												value: "other",
												children: "Other"
											})
										] })]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Date of birth" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										type: "date",
										value: form.dob,
										onChange: (e) => setForm({
											...form,
											dob: e.target.value
										})
									})]
								})]
							})] }),
							!isPrincipalMode && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-3 rounded-xl border bg-muted/20 p-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										className: "text-sm font-bold",
										children: "Payer Type *"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RadioGroup, {
										value: form.payer,
										onValueChange: (payer) => {
											setForm({
												...form,
												payer
											});
											setPayMethod(payer === "private" ? "counter" : "hmo");
										},
										className: "flex flex-wrap gap-4",
										children: (insuranceOnly ? ["nhis", "hmo"] : [
											"private",
											"nhis",
											"hmo"
										]).map((payer) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RadioGroupItem, {
												id: `payer-${payer}`,
												value: payer
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
												htmlFor: `payer-${payer}`,
												children: payer === "private" ? "Private" : payer.toUpperCase()
											})]
										}, payer))
									}),
									form.payer === "private" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										className: "block text-sm font-bold",
										children: "How will patient pay? *"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PaymentMethodSelector, {
										value: payMethod,
										onChange: (v) => {
											if (v !== "hmo") setPayMethod(v);
										}
									})] })
								]
							}),
							!isPrincipalMode && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-3 rounded-xl border bg-muted/20 p-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										className: "text-sm font-bold",
										children: "Enrollee Type *"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(RadioGroup, {
										value: form.enrolleeType || "Principal",
										onValueChange: (v) => setForm({
											...form,
											enrolleeType: v
										}),
										className: "flex flex-wrap gap-4",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RadioGroupItem, {
												id: "enr-principal",
												value: "Principal"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
												htmlFor: "enr-principal",
												children: "Principal (Self / Card owner)"
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RadioGroupItem, {
												id: "enr-dependant",
												value: "Dependant"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
												htmlFor: "enr-dependant",
												children: "Dependant"
											})]
										})]
									}),
									form.enrolleeType === "Dependant" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid grid-cols-1 md:grid-cols-2 gap-3 pt-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
												className: "text-sm",
												children: "Principal / Sponsor Full Name *"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												value: form.principal || "",
												onChange: (e) => setForm({
													...form,
													principal: e.target.value
												}),
												placeholder: "e.g. Igomu Onyilokwu Robert"
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
												className: "text-sm",
												children: "Principal NHIS / HMO ID (if any)"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												value: form.principalId || "",
												onChange: (e) => setForm({
													...form,
													principalId: e.target.value
												}),
												placeholder: "e.g. 661553068"
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
												className: "text-sm",
												children: "Relationship to Principal *"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
												value: form.relationshipToPrincipal || "",
												onChange: (e) => setForm({
													...form,
													relationshipToPrincipal: e.target.value
												}),
												className: "w-full border rounded px-3 py-2",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "",
														children: "Choose..."
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Spouse" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Child / Son" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Child / Daughter" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Parent" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Sibling" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Other" })
												]
											})] })
										]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-3 rounded-xl border bg-muted/20 p-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										className: "text-sm font-bold",
										children: "Dependant(s) — Add to this Principal"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground",
										children: "If you picked a Principal above, add their dependant(s) here. They will appear in the Patient Register list after registration."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid grid-cols-1 md:grid-cols-2 gap-3",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
												className: "text-sm",
												children: "Dependant Full Name"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												value: depForm.full_name,
												onChange: (e) => setDepForm({
													...depForm,
													full_name: e.target.value
												}),
												placeholder: "Dependant full name"
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
												className: "text-sm",
												children: "Dependant DOB"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												type: "date",
												value: depForm.dob,
												onChange: (e) => setDepForm({
													...depForm,
													dob: e.target.value
												})
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
												className: "text-sm",
												children: "Gender"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
												value: depForm.gender,
												onValueChange: (v) => setDepForm({
													...depForm,
													gender: v
												}),
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Select" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
														value: "female",
														children: "Female"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
														value: "male",
														children: "Male"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
														value: "other",
														children: "Other"
													})
												] })]
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
												className: "text-sm",
												children: "Relationship"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
												value: depForm.relationship,
												onChange: (e) => setDepForm({
													...depForm,
													relationship: e.target.value
												}),
												className: "w-full border rounded px-3 py-2",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Child" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Spouse" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Child / Son" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Child / Daughter" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Parent" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Sibling" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Other" })
												]
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
												className: "text-sm",
												children: "Dependant Enrollee ID (if any)"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												value: depForm.enrollee_id,
												onChange: (e) => setDepForm({
													...depForm,
													enrollee_id: e.target.value
												}),
												placeholder: "Enrollee ID"
											})] })
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										type: "button",
										variant: "outline",
										size: "sm",
										onClick: addDependant,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4" }), " Add Dependant"]
									}),
									dependants.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
										className: "divide-y rounded-lg border bg-card",
										children: dependants.map((d, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
											className: "flex justify-between items-center p-3 text-sm",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
												d.full_name,
												" · ",
												d.relationship,
												" · ",
												d.dob
											] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												type: "button",
												variant: "ghost",
												size: "sm",
												onClick: () => removeDependant(idx),
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4" })
											})]
										}, idx))
									})
								]
							}),
							!isPrincipalMode && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-3 rounded-xl border bg-muted/20 p-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									className: "text-sm font-bold",
									children: "Next of Kin Information"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-1 md:grid-cols-2 gap-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
											className: "text-sm",
											children: "Next of Kin Full Name *"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											value: form.nok || "",
											onChange: (e) => setForm({
												...form,
												nok: e.target.value
											}),
											placeholder: "Full name"
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
											className: "text-sm",
											children: "Relationship *"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											value: form.nokRelationship || "",
											onChange: (e) => setForm({
												...form,
												nokRelationship: e.target.value
											}),
											className: "w-full border rounded px-3 py-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "",
													children: "Choose..."
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Spouse" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Parent" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Sibling" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Child" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Friend" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Other" })
											]
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
											className: "text-sm",
											children: "Next of Kin Phone *"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											value: form.nokPhone || "",
											onChange: (e) => setForm({
												...form,
												nokPhone: e.target.value
											}),
											placeholder: "0803..."
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
											className: "text-sm",
											children: "Next of Kin Address"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											value: form.nokAddress || "",
											onChange: (e) => setForm({
												...form,
												nokAddress: e.target.value
											}),
											placeholder: "Address"
										})] })
									]
								})]
							}),
							!isPrincipalMode && form.payer !== "private" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-3 rounded-xl border p-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
									className: "text-sm font-bold",
									children: "HMO / NHIS Details - ID will show on profile"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Select HMO provider" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
												value: form.hmo,
												onValueChange: (hmo) => setForm({
													...form,
													hmo
												}),
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Select HMO provider" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: hmoNames.map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
													value: h,
													children: h
												}, h)) })]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "grid gap-3 sm:grid-cols-2",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: form.payer === "nhis" ? "NHIS ID (optional) - will appear on profile" : "HMO Enrollee ID (optional) - will appear on profile" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
													value: form.enrollee,
													onChange: (e) => setForm({
														...form,
														enrollee: e.target.value
													}),
													placeholder: form.payer === "nhis" ? "NHIS ID e.g. 123456 (optional)" : "Enrollee ID (optional)"
												})]
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "grid gap-3 sm:grid-cols-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Plan type" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
													value: form.plan,
													onValueChange: (v) => setForm({
														...form,
														plan: v
													}),
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Choose…" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
															value: "primary",
															children: "Primary"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
															value: "secondary",
															children: "Secondary"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
															value: "tertiary",
															children: "Tertiary"
														})
													] })]
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Company / Employer" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
													value: form.employer,
													onChange: (e) => setForm({
														...form,
														employer: e.target.value
													})
												})]
											})]
										})
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								className: "w-full rounded-xl",
								type: "submit",
								disabled: busy || !principalPatientId && !form.full_name.trim(),
								children: [
									busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : null,
									" Register ",
									dependants.length > 0 ? `+ ${dependants.length} Dependant(s)` : "",
									" [",
									isPrincipalMode ? (patientOf(principalPatientId)?.payer_type || form.payer).toUpperCase() : form.payer.toUpperCase(),
									"]"
								]
							})
						]
					}) })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
						className: "flex items-center gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClipboardList, { className: "h-5 w-5" }),
							" Patient Register (",
							filtered.length,
							")"
						]
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "space-y-3",
						children: [
							owingPatientCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border-2 border-red-300 bg-red-50 p-3 flex flex-wrap justify-between gap-2 items-center",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-sm",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "font-black text-red-600",
											children: [
												"● ",
												owingPatientCount,
												" patient",
												owingPatientCount > 1 ? "s" : "",
												" OWING"
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-red-700",
											children: " — Total owing: "
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-black text-red-600",
											children: naira(totalOwingAll)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs text-red-500 block",
											children: "Red amount = still to pay at Cashier. Tap Pay to open Cashier."
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									type: "button",
									onClick: () => setShowOwingOnly((v) => !v),
									className: `rounded-full font-bold ${showOwingOnly ? "bg-red-600 text-white" : "bg-white text-red-600 border border-red-300"}`,
									children: showOwingOnly ? "✓ Showing OWING only — Tap to show all" : "Show OWING only"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3 top-3 h-4 w-4 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									className: "pl-9",
									placeholder: "Search VH00001, name, phone, NHIS/HMO ID...",
									value: query,
									onChange: (e) => setQuery(e.target.value)
								})]
							}),
							showOwingOnly && filtered.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground bg-red-50 border border-red-200 rounded-lg p-3",
								children: "No patient is owing in this search. Turn off OWING only to see all patients."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "max-h-[40rem] divide-y overflow-y-auto",
								children: filtered.map((p) => {
									const ov = openVisitFor(p.id);
									const o = owingFor(p.id);
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
										className: `flex items-center justify-between gap-3 py-4 text-sm ${o.owingKobo > 0 ? "bg-red-50/60 rounded-lg px-2 border-l-4 border-red-600" : ""}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "min-w-0",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "font-medium truncate",
													children: [
														p.full_name,
														" ",
														o.owingKobo > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "ml-1 bg-red-600 text-white text-[11px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap",
															children: ["● OWING ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "text-white",
																children: naira(o.owingKobo)
															})]
														}),
														" ",
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
															variant: "outline",
															children: p.hospital_file_number || p.mrn
														}),
														" ",
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
															variant: p.payer_type === "private" ? "secondary" : "default",
															children: p.payer_type?.toUpperCase()
														}),
														p.hmo_principal_relationship && p.hmo_principal_relationship !== "Self" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
															variant: "outline",
															children: ["Dependant · ", p.hmo_principal_relationship]
														})
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-xs text-muted-foreground truncate",
													children: [
														p.phone ?? "",
														" · ",
														ageSex(p)
													]
												}),
												p.hmo_principal_relationship && p.hmo_principal_relationship !== "Self" && p.hmo_principal_name && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-xs text-muted-foreground truncate",
													children: ["Principal: ", p.hmo_principal_name]
												}),
												(p.hmo_enrollee_id || p.nhis_id || p.hmo_name) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-xs font-semibold text-blue-700 truncate",
													children: [
														"🏥 ",
														p.hmo_name || "",
														" ",
														p.hmo_enrollee_id ? `· HMO ID: ${p.hmo_enrollee_id}` : "",
														" ",
														p.nhis_id ? `· NHIS ID: ${p.nhis_id}` : ""
													]
												}),
												o.owingKobo > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-xs mt-1",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "font-black text-red-600",
														children: ["● OWING ", naira(o.owingKobo)]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "text-red-500",
														children: [
															" — ",
															o.unpaidCount,
															" unpaid invoice",
															o.unpaidCount > 1 ? "s" : "",
															" — Pay at Cashier"
														]
													})]
												}),
												ov && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-xs font-bold text-amber-700 mt-1",
													children: [
														"⛔ Already in ",
														ov.stage.toUpperCase(),
														" — cannot open new visit"
													]
												})
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-col gap-1.5 items-end shrink-0",
											children: [o.owingKobo > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
												size: "sm",
												type: "button",
												onClick: () => goToCashier(p.id, p.full_name),
												className: "rounded-full px-4 font-bold bg-red-600 hover:bg-red-700 text-white whitespace-nowrap",
												children: [
													"💳 Pay ",
													naira(o.owingKobo),
													" → Cashier"
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												size: "sm",
												type: "button",
												className: `rounded-full px-4 ${ov ? "bg-slate-300 text-slate-600" : "bg-[#0e5a6a] hover:bg-[#0a4551] text-white"}`,
												onClick: () => {
													if (ov) {
														toast.error(`${p.full_name} already has an open visit in ${ov.stage.toUpperCase()}. Finish it first.`);
														return;
													}
													setVisitPatient(p.id);
													setTab("visits");
													setVisitSearch("");
													toast.success(`Selected ${p.full_name}`);
												},
												children: ov ? `In ${ov.stage}` : "Select"
											})]
										})]
									}, p.id);
								})
							})
						]
					})] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
					value: "visits",
					className: "mt-6 grid gap-6 lg:grid-cols-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
						"data-visit-form": true,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
							className: "flex justify-between items-center",
							children: ["Open a visit ", visitPatient && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: "ghost",
								size: "sm",
								type: "button",
								onClick: () => {
									setVisitPatient("");
									setVisitSearch("");
								},
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" }), " Clear"]
							})]
						}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
							className: "space-y-4",
							children: !visitPatient ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
											className: "flex gap-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "h-3 w-3" }), " Search Patient - Name, VH, Phone, NHIS/HMO ID"]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												placeholder: "Type name, VH00001, phone or HMO/NHIS ID...",
												value: visitSearch,
												onChange: (e) => setVisitSearch(e.target.value),
												className: "flex-1"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
												type: "button",
												variant: "outline",
												onClick: () => setVisitSearch(visitSearch),
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "h-4 w-4" }), " Search"]
											})]
										})]
									}),
									visitSearch.trim().length >= 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
										className: "divide-y border rounded-lg max-h-64 overflow-y-auto",
										children: [visitFiltered.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
											className: "p-3 text-xs text-muted-foreground",
											children: "No patient found"
										}), visitFiltered.map((p) => {
											const ov = openVisitFor(p.id);
											const o = owingFor(p.id);
											return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
												className: `p-3 flex justify-between items-center hover:bg-muted ${o.owingKobo > 0 ? "bg-red-50 border-l-4 border-red-600" : ""}`,
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "min-w-0",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
															className: "font-medium text-sm truncate",
															children: [
																p.full_name,
																" ",
																o.owingKobo > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																	className: "ml-1 bg-red-600 text-white text-[11px] font-bold px-2 py-0.5 rounded-full",
																	children: ["● OWING ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																		className: "text-white",
																		children: naira(o.owingKobo)
																	})]
																}),
																" ",
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
																	variant: "outline",
																	children: p.hospital_file_number || p.mrn
																}),
																" ",
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, { children: p.payer_type?.toUpperCase() })
															]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
															className: "text-xs text-muted-foreground",
															children: [
																p.phone,
																" · ",
																p.hmo_enrollee_id ? `HMO ID: ${p.hmo_enrollee_id}` : "",
																" ",
																p.nhis_id ? `NHIS ID: ${p.nhis_id}` : ""
															]
														}),
														o.owingKobo > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
															className: "text-xs font-black text-red-600 mt-1",
															children: [
																"● OWING ",
																naira(o.owingKobo),
																" — ",
																o.unpaidCount,
																" unpaid invoice",
																o.unpaidCount > 1 ? "s" : ""
															]
														}),
														ov && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
															className: "text-xs font-bold text-amber-700",
															children: ["⛔ Already in ", ov.stage.toUpperCase()]
														})
													]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex flex-col gap-1 items-end shrink-0",
													children: [o.owingKobo > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
														size: "sm",
														type: "button",
														onClick: () => goToCashier(p.id, p.full_name),
														className: "rounded-full px-3 font-bold bg-red-600 hover:bg-red-700 text-white text-[11px] whitespace-nowrap",
														children: [
															"💳 Pay ",
															naira(o.owingKobo),
															" → Cashier"
														]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
														size: "sm",
														type: "button",
														disabled: !!ov,
														onClick: () => {
															setVisitPatient(p.id);
															toast.success(`Selected ${p.full_name}`);
														},
														children: ov ? `In ${ov.stage}` : "Select"
													})]
												})]
											}, p.id);
										})]
									}),
									!visitSearch && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground",
										children: "Or select from Patient Register tab - then come here to open visit"
									})
								]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								selectedPatientObj && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border-2 border-slate-800 bg-slate-50 p-4 space-y-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex justify-between items-start",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
												className: "font-bold flex items-center gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserCheck, { className: "h-4 w-4" }), " Selected Patient"]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
												variant: isPrivateSelected ? "secondary" : "default",
												children: selectedPatientObj.payer_type?.toUpperCase()
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-1 text-sm bg-white rounded-lg p-3 border",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "font-bold text-base",
													children: [
														selectedPatientObj.full_name,
														" ",
														owingFor(selectedPatientObj.id).owingKobo > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "ml-1 bg-red-600 text-white text-[11px] font-bold px-2 py-0.5 rounded-full",
															children: ["● OWING ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "text-white",
																children: naira(owingFor(selectedPatientObj.id).owingKobo)
															})]
														}),
														" ",
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "font-mono text-primary",
															children: selectedPatientObj.hospital_file_number || selectedPatientObj.mrn
														})
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-xs text-muted-foreground",
													children: [
														selectedPatientObj.phone || "",
														" · ",
														ageSex(selectedPatientObj),
														" · ",
														selectedPatientObj.gender || ""
													]
												}),
												owingFor(selectedPatientObj.id).owingKobo > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "mt-2 rounded-lg border-2 border-red-300 bg-red-50 p-3 flex flex-wrap justify-between gap-2 items-center",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "text-sm font-black text-red-600",
														children: ["● OWING ", naira(owingFor(selectedPatientObj.id).owingKobo)]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "text-xs text-red-500",
														children: [
															owingFor(selectedPatientObj.id).unpaidCount,
															" unpaid invoice",
															owingFor(selectedPatientObj.id).unpaidCount > 1 ? "s" : "",
															" — Patient must pay at Cashier"
														]
													})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
														size: "sm",
														type: "button",
														onClick: () => goToCashier(selectedPatientObj.id, selectedPatientObj.full_name),
														className: "rounded-full font-bold bg-red-600 hover:bg-red-700 text-white",
														children: [
															"💳 Pay ",
															naira(owingFor(selectedPatientObj.id).owingKobo),
															" → Cashier"
														]
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "mt-2 p-2 bg-blue-50 border border-blue-200 rounded-lg space-y-1",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-xs font-bold text-blue-900",
														children: "NHIS / HMO Profile - ID Always Visible:"
													}), isNhisHmoSelected ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
															className: "text-sm",
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: "font-semibold",
																	children: "HMO/Plan:"
																}),
																" ",
																selectedPatientObj.hmo_name || selectedPatientObj.hmo_provider || "—"
															]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
															className: "text-sm font-bold text-blue-800",
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: "font-semibold",
																	children: "Enrollee ID:"
																}),
																" ",
																selectedPatientObj.hmo_enrollee_id || "—",
																" ",
																selectedPatientObj.nhis_id && `· NHIS ID: ${selectedPatientObj.nhis_id}`
															]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
															className: "text-xs",
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: "font-semibold",
																	children: "Plan:"
																}),
																" ",
																selectedPatientObj.hmo_plan_type || "—",
																" · Employer: ",
																selectedPatientObj.hmo_employer || "—",
																" · Principal: ",
																selectedPatientObj.hmo_principal_name || "—"
															]
														})
													] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-sm text-muted-foreground",
														children: "Private patient - No HMO/NHIS ID - Will pay registration & consultation"
													})]
												})
											]
										}),
										openVisitForSelected && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-lg border-2 border-red-300 bg-red-50 p-3 text-sm",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "font-bold text-red-700",
													children: "⛔ Already has an open visit"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-xs text-red-600 mt-1",
													children: [
														"This patient is currently in ",
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: openVisitForSelected.stage.toUpperCase() }),
														" since ",
														new Date(openVisitForSelected.created_at).toLocaleString("en-NG"),
														". Finish / discharge that visit first — you cannot open another."
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													variant: "outline",
													className: "mt-2",
													type: "button",
													onClick: () => {
														setVisitPatient("");
														setVisitSearch("");
													},
													children: "Choose another patient"
												})
											]
										})
									]
								}),
								isPrivateSelected && !openVisitForSelected && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border-2 border-amber-300 bg-amber-50 p-4 space-y-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
										className: "text-sm font-bold flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CreditCard, { className: "h-4 w-4" }), " Select Registration / Consultation Type - Admin Set Fees"]
									}), servicePrices.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs",
										children: "No fees set by admin"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-2",
										children: [servicePrices.map((sp) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "flex items-center justify-between gap-2 rounded-lg border bg-white p-3 cursor-pointer hover:bg-amber-50",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-2",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
														checked: !!selectedFees[sp.id],
														onCheckedChange: (c) => setSelectedFees((s) => ({
															...s,
															[sp.id]: !!c
														}))
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-sm font-medium",
														children: sp.name
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
														variant: "outline",
														className: "text-[10px]",
														children: sp.category || "Fee"
													})
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-sm font-bold",
												children: naira(sp.price_kobo)
											})]
										}, sp.id)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex justify-between pt-2 border-t font-bold text-sm",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Total to Send to Cashier:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: naira(totalSelectedKobo) })]
										})]
									})]
								}),
								isNhisHmoSelected && !openVisitForSelected && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-lg border bg-blue-50 p-3 text-xs",
									children: [
										"✅ ",
										selectedPatientObj?.payer_type?.toUpperCase(),
										" patient verified - ID ",
										selectedPatientObj?.hmo_enrollee_id || selectedPatientObj?.nhis_id,
										" - Will be sent to cashier for record, then triage (no payment needed for covered services)"
									]
								}),
								!openVisitForSelected && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Chief complaint" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
											value: complaint,
											onChange: (e) => setComplaint(e.target.value),
											rows: 3,
											placeholder: "e.g. Fever, headache..."
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Visit type" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
											value: visitType,
											onValueChange: setVisitType,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
													value: "walk_in",
													children: "Walk-in"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
													value: "follow_up",
													children: "Follow-up"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
													value: "emergency",
													children: "Emergency"
												})
											] })]
										})]
									}),
									(selectedPatientObj?.payer_type || "").toLowerCase() === "hmo" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-2 rounded-xl border-2 border-blue-300 bg-blue-50 p-4",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, { children: ["Encounter Code * ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-xs font-normal",
												children: "(Required for HMO)"
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												value: encounterCode,
												onChange: (e) => setEncounterCode(e.target.value),
												placeholder: "ENC-2026-XXXXX",
												autoComplete: "off"
											}),
											!encounterCode.trim() && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-red-600",
												children: "Encounter Code is required for HMO patients — get it from HMO authorization"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-[11px] text-muted-foreground",
												children: [
													"HMO: ",
													selectedPatientObj?.hmo_name || selectedPatientObj?.hmo_provider || "",
													" · Enrollee: ",
													selectedPatientObj?.hmo_enrollee_id || ""
												]
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										type: "button",
										disabled: busy || !visitPatient,
										onClick: startVisitAndSendToCashier,
										className: "w-full bg-[#0e5a6a] hover:bg-[#0a4551] text-white rounded-xl h-12 font-bold",
										children: [
											busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CreditCard, { className: "h-4 w-4" }),
											" ",
											isPrivateSelected ? `Send to Cashier for Payment ${totalSelectedKobo > 0 ? `(${naira(totalSelectedKobo)})` : ""}` : `Send to Cashier - ${selectedPatientObj?.payer_type?.toUpperCase()} ${selectedPatientObj?.hmo_enrollee_id || selectedPatientObj?.nhis_id || ""}`
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-muted-foreground text-center",
										children: "Cashier will open patient visit after payment (private) or verification (NHIS/HMO)"
									})
								] })
							] })
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, { children: [
						"Waiting at reception - Sent to Cashier (",
						atReception.length,
						")"
					] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
						className: "divide-y rounded-lg border",
						children: [atReception.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
							className: "p-4 text-sm text-muted-foreground",
							children: "No patients waiting for cashier."
						}), atReception.map((e) => {
							const p = patientOf(e.hospital_patient_id);
							const isPrivate = (p?.payer_type || "").toLowerCase() === "private";
							const inv = invoices.find((inv) => inv.encounter_id === e.id);
							const isPaid = inv?.status === "paid" || inv && inv.amount_paid_kobo >= inv.total_kobo && inv.total_kobo > 0;
							const needsPayment = isPrivate && !isPaid;
							const o = p ? owingFor(p.id) : {
								owingKobo: 0,
								unpaidCount: 0,
								unpaidInvoices: []
							};
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: `p-3 text-sm space-y-2 ${o.owingKobo > 0 ? "bg-red-50 border-l-4 border-red-600" : ""}`,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "font-medium",
											children: [
												p?.full_name,
												" ",
												o.owingKobo > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "ml-1 bg-red-600 text-white text-[11px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap",
													children: ["● OWING ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-white",
														children: naira(o.owingKobo)
													})]
												}),
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-primary",
													children: p?.hospital_file_number || p?.mrn
												}),
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, { children: p?.payer_type?.toUpperCase() })
											]
										}), o.owingKobo > 0 && p && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											size: "sm",
											type: "button",
											onClick: () => goToCashier(p.id, p.full_name),
											className: "rounded-full px-3 font-bold bg-red-600 hover:bg-red-700 text-white text-[11px] whitespace-nowrap shrink-0",
											children: [
												"💳 Pay ",
												naira(o.owingKobo),
												" → Cashier"
											]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-muted-foreground",
										children: [
											e.chief_complaint ?? "No complaint",
											" · ",
											p?.phone
										]
									}),
									e.encounter_code && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs font-mono font-bold text-blue-700",
										children: ["Encounter Code: ", e.encounter_code]
									}),
									(p?.hmo_enrollee_id || p?.nhis_id) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs font-bold text-blue-700",
										children: [
											"ID: ",
											p.hmo_enrollee_id || p.nhis_id,
											" · HMO: ",
											p.hmo_name || p.hmo_provider || ""
										]
									}),
									o.owingKobo > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "font-black text-red-600",
											children: ["● OWING ", naira(o.owingKobo)]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-red-500",
											children: [
												" — ",
												o.unpaidCount,
												" unpaid invoice",
												o.unpaidCount > 1 ? "s" : "",
												" — Pay at Cashier"
											]
										})]
									}),
									isPrivate && inv && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: `rounded-lg p-2 text-xs border ${isPaid ? "bg-blue-50 border-blue-100 text-[#0056D2]" : "bg-amber-50 border-amber-200 text-amber-800"}`,
										children: isPaid ? `✅ Paid ${naira(inv.total_kobo)} - Cashier opened visit - Ready for triage` : `⏳ With Cashier - Awaiting ${naira(inv.total_kobo)}`
									}),
									!isPrivate && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-lg p-2 text-xs bg-blue-50 border text-blue-800",
										children: [
											"NHIS/HMO - ID ",
											p?.hmo_enrollee_id || p?.nhis_id,
											" - With Cashier for verification"
										]
									}),
									e.stage === "reception" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "sm",
										type: "button",
										disabled: !!needsPayment,
										className: `mt-2 w-full ${needsPayment ? "bg-slate-300 text-slate-500" : "bg-blue-600 hover:bg-[#0056D2] text-white"}`,
										onClick: () => sendToTriage(e.id),
										children: needsPayment ? "Cashier must mark Paid first" : "Send to triage - Vitals"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-2 rounded-lg bg-slate-100 p-2 text-xs text-center font-bold text-slate-600",
										children: [
											"Already in ",
											e.stage.toUpperCase(),
											" — Being attended to"
										]
									})
								]
							}, e.id);
						})]
					}) })] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
					value: "billing",
					className: "mt-6 space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
							className: "border-2 border-amber-300",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
								className: "text-sm",
								children: "Cashier - Can Open Patient Visit - Mark Paid to make Triage Green"
							}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
								className: "text-xs",
								children: ["Cashier sees all sent from reception here. Click Mark Paid for private. For NHIS/HMO verify ID then allow triage.", owingPatientCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "block mt-2 font-bold text-red-600",
									children: [
										"● ",
										owingPatientCount,
										" patient",
										owingPatientCount > 1 ? "s" : "",
										" OWING total ",
										naira(totalOwingAll),
										" — red amount = still to pay at Cashier."
									]
								})]
							})]
						}),
						invoices.filter((i) => atReception.some((e) => e.id === i.encounter_id)).map((inv) => {
							const enc = encounters.find((e) => e.id === inv.encounter_id);
							const p = enc ? patientOf(enc.hospital_patient_id) : null;
							const isPaid = inv.status === "paid" || inv.amount_paid_kobo >= inv.total_kobo;
							const bal = Math.max(0, inv.total_kobo - inv.amount_paid_kobo);
							const o = p ? owingFor(p.id) : {
								owingKobo: 0,
								unpaidCount: 0,
								unpaidInvoices: []
							};
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
								className: `${isPaid ? "border-blue-200" : "border-amber-300"} ${o.owingKobo > 0 ? "border-l-4 border-l-red-600" : ""}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
									className: "text-sm flex flex-col gap-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
											p?.full_name,
											" ",
											o.owingKobo > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "ml-1 bg-red-600 text-white text-[11px] font-bold px-2 py-0.5 rounded-full",
												children: ["● OWING ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-white",
													children: naira(o.owingKobo)
												})]
											}),
											" - ",
											p?.hospital_file_number || p?.mrn,
											" - ",
											p?.payer_type?.toUpperCase(),
											" - ",
											naira(inv.total_kobo),
											" - ",
											inv.status.toUpperCase()
										] }),
										(p?.hmo_enrollee_id || p?.nhis_id) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-xs font-bold text-blue-700",
											children: [
												"HMO/NHIS ID: ",
												p.hmo_enrollee_id || p.nhis_id,
												" · ",
												p.hmo_name || "",
												" ",
												p.hmo_plan_type ? `· ${p.hmo_plan_type}` : ""
											]
										}),
										!isPaid && bal > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-sm font-black text-red-600",
											children: [
												"● OWING ",
												naira(bal),
												" on this invoice ",
												o.owingKobo > bal ? `— Total owing for patient: ${naira(o.owingKobo)}` : ""
											]
										})
									]
								}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
									className: "flex justify-between items-center flex-wrap gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs",
										children: enc?.chief_complaint || "No complaint"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex gap-2",
										children: [o.owingKobo > 0 && p && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											size: "sm",
											type: "button",
											onClick: () => goToCashier(p.id, p.full_name),
											className: "rounded-full font-bold bg-red-600 hover:bg-red-700 text-white",
											children: [
												"💳 Pay ",
												naira(o.owingKobo),
												" → Cashier"
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "sm",
											type: "button",
											disabled: isPaid,
											className: isPaid ? "bg-blue-600" : "bg-amber-600",
											onClick: () => markPaid(inv, "cash"),
											children: isPaid ? "✅ Paid - Visit Opened by Cashier" : `Mark Paid ${naira(inv.total_kobo)} - Open Visit`
										})]
									})]
								})]
							}, inv.id);
						}),
						billing.map((e) => {
							const invoice = invoices.find((i) => i.encounter_id === e.id);
							const p = patientOf(e.hospital_patient_id);
							const o = p ? owingFor(p.id) : {
								owingKobo: 0,
								unpaidCount: 0,
								unpaidInvoices: []
							};
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
								className: o.owingKobo > 0 ? "border-l-4 border-l-red-600" : "",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
									className: "flex gap-2 text-base flex-wrap items-center",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Receipt, { className: "h-4 w-4" }),
										" ",
										p?.full_name,
										" ",
										o.owingKobo > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "ml-1 bg-red-600 text-white text-[11px] font-bold px-2 py-0.5 rounded-full",
											children: ["● OWING ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-white",
												children: naira(o.owingKobo)
											})]
										}),
										" · ",
										p?.hospital_file_number || p?.mrn,
										" ",
										p?.hmo_enrollee_id ? `· HMO ID: ${p.hmo_enrollee_id}` : "",
										" ",
										p?.nhis_id ? `· NHIS ID: ${p.nhis_id}` : "",
										" ",
										invoice ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, { children: invoice.status }) : null,
										o.owingKobo > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-sm font-black text-red-600",
											children: ["● OWING ", naira(o.owingKobo)]
										})
									]
								}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
									className: "space-y-3",
									children: !invoice ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "sm",
										type: "button",
										onClick: () => createInvoice(e.id),
										children: "Open invoice"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-sm",
										children: [
											"Total: ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-semibold",
												children: naira(invoice.total_kobo)
											}),
											" - ID: ",
											p?.hmo_enrollee_id || p?.nhis_id || "Private",
											invoice.status !== "paid" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "font-black text-red-600",
												children: [" — OWING ", naira(Math.max(0, invoice.total_kobo - invoice.amount_paid_kobo))]
											})
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex gap-2 flex-wrap",
										children: [o.owingKobo > 0 && p && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											size: "sm",
											type: "button",
											onClick: () => goToCashier(p.id, p.full_name),
											className: "rounded-full font-bold bg-red-600 hover:bg-red-700 text-white",
											children: [
												"💳 Pay ",
												naira(o.owingKobo),
												" → Cashier"
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "sm",
											type: "button",
											onClick: () => markPaid(invoice, "cash"),
											children: "Mark Paid"
										})]
									})] })
								})]
							}, e.id);
						})
					]
				})
			]
		})]
	});
}
//#endregion
export { Reception as component };
