import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-OIWeQEun.mjs";
import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DXJhUVBW.mjs";
import { t as createSsrRpc } from "./createSsrRpc-hw3ZfnqM.mjs";
import { c as stringType, o as objectType } from "../_libs/zod.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth } from "./use-auth-Bhzgy-hn.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { It as ListOrdered, Pt as LoaderCircle, Qt as Hourglass, Sn as CreditCard, W as Search, _ as UserCheck, c as Video, h as UserPlus, ir as Bell, jn as Circle, kn as ClipboardList, n as X, qn as CalendarDays, tt as Receipt, xr as Activity } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as Checkbox } from "./checkbox-kt6FvQcE.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-Dg1urBTx.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-C-lmQ_lA.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { a as useHospital } from "./use-hospital-BZOZAwVE.mjs";
import { n as RadioGroupIndicator, r as RadioGroupItem$1, t as RadioGroup$1 } from "../_libs/@radix-ui/react-radio-group+[...].mjs";
import { i as TabsTrigger, n as TabsContent, r as TabsList, t as Tabs } from "./tabs-17BonmaC.mjs";
import { t as StaffSessionBanner } from "./StaffSessionBanner-DieqB3ZQ.mjs";
import { n as isInsuranceDesk, t as canSeeHospitalPayer } from "./hospital-payer-access-tiTiPsp2.mjs";
import { t as HospitalPortalShell } from "./portal-shell-DjLgO9yC.mjs";
import { n as mergeHmoDirectory } from "./hospital-display-BxTAEjtW.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-reception-cBSVZMF1.js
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
function validateHospitalRegistration(input) {
	if (!input.phone.trim()) return "Phone number is required";
	if (![
		"nhis",
		"hmo",
		"private"
	].includes(input.payer)) return "Choose a payer type";
	if (input.nhisDesk && !["nhis", "hmo"].includes(input.payer)) return "NHIS front desk registers NHIS/HMO patients only";
	if (input.payer === "nhis" && !input.nhisId.trim()) return "NHIS ID is required";
	if (input.payer === "nhis" && !input.authorization.trim()) return "Authorization code is required";
	return null;
}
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
function ageSex(p) {
	const a = p.date_of_birth ? calcAge(p.date_of_birth) : null;
	return `${a !== null ? `${a}y` : ""}${a !== null && p.gender ? " · " : ""}${p.gender ?? ""}`;
}
function Reception() {
	const ctx = useHospital();
	const { user } = useAuth();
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
		relationshipToPrincipal: "",
		authorization: ""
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
	function applyReturningPatient(p) {
		setPrincipalPatientId(p.id);
		setIsPrincipalMode(true);
		setForm((f) => ({
			...f,
			payer: p.payer_type || f.payer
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
	async function registerPatient(ev) {
		ev.preventDefault();
		if (!hospitalId) return;
		const validation = validateHospitalRegistration({
			payer: form.payer,
			phone: form.phone,
			nhisId: form.enrollee,
			authorization: form.authorization,
			nhisDesk: isNhisDesk
		});
		if (validation) {
			toast.error(validation);
			return;
		}
		setBusy(true);
		let principalId = principalPatientId;
		if (!principalId) {
			const { data, error } = await supabase.from("hospital_patients").insert({
				hospital_id: hospitalId,
				mrn: "",
				full_name: form.full_name.trim(),
				phone: form.phone.trim() || null,
				email: form.email.trim() || null,
				gender: form.gender || null,
				date_of_birth: form.dob || null,
				payer_type: form.payer,
				payment_method: form.payer === "private" ? payMethod === "wallet" ? "wallet" : "counter" : "hmo",
				nhis_id: form.payer === "nhis" ? form.enrollee.trim() : null,
				authorization_code: form.payer === "nhis" ? form.authorization.trim() : null,
				hmo_name: form.payer !== "private" ? form.hmo.trim() || null : null,
				hmo_provider: form.payer !== "private" ? form.hmo.trim() || null : null,
				hmo_enrollee_id: form.payer !== "private" ? form.enrollee.trim() || null : null,
				hmo_plan_type: form.payer !== "private" ? form.plan || null : null,
				hmo_employer: form.payer !== "private" ? form.employer.trim() || null : null,
				hmo_principal_name: form.enrolleeType === "Dependant" ? form.principal.trim() || null : form.full_name.trim(),
				hmo_principal_relationship: form.enrolleeType === "Dependant" ? form.relationshipToPrincipal || null : "Self",
				hmo_principal_id: form.enrolleeType === "Dependant" ? form.principalId.trim() || null : null,
				enrollee_type: form.enrolleeType || "Principal",
				next_of_kin_name: form.nok.trim() || null,
				next_of_kin_phone: form.nokPhone.trim() || null,
				next_of_kin_relationship: form.nokRelationship || null,
				next_of_kin_address: form.nokAddress.trim() || null,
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
		if (principalId && dependants.length > 0) for (const dep of dependants) try {
			const { data: depPatient } = await supabase.from("hospital_patients").insert({
				hospital_id: hospitalId,
				mrn: "",
				full_name: dep.full_name.trim(),
				gender: dep.gender || null,
				date_of_birth: dep.dob || null,
				payer_type: form.payer,
				payment_method: "hmo",
				hmo_name: form.hmo.trim() || null,
				hmo_provider: form.hmo.trim() || null,
				hmo_enrollee_id: dep.enrollee_id.trim() || form.enrollee.trim() || null,
				hmo_principal_name: form.full_name.trim() || patientOf(principalId)?.full_name || null,
				hmo_principal_relationship: dep.relationship,
				hmo_principal_id: form.payer !== "private" ? form.enrollee.trim() || null : null,
				enrollee_type: "Dependant",
				next_of_kin_name: form.nok.trim() || null,
				next_of_kin_phone: form.nokPhone.trim() || null,
				created_by: user?.id ?? null
			}).select("id").maybeSingle();
			if (depPatient?.id) createLogin({ data: { hospitalPatientId: depPatient.id } }).catch(() => {});
		} catch {}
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
			relationshipToPrincipal: "",
			authorization: ""
		});
		setDependants([]);
		setPrincipalPatientId("");
		setIsPrincipalMode(false);
		await load();
	}
	async function startVisitAndSendToCashier() {
		if (!hospitalId || !visitPatient) return;
		const selectedPatient = patientOf(visitPatient);
		if (!selectedPatient) return;
		const isPrivate = (selectedPatient.payer_type || "").toLowerCase() === "private";
		const isHmo = (selectedPatient.payer_type || "").toLowerCase() === "hmo";
		if (isHmo && !encounterCode.trim()) {
			toast.error("Encounter Code is required for HMO patients");
			return;
		}
		if (isPrivate && totalSelectedKobo === 0 && servicePrices.length > 0) {
			toast.error("Select at least one fee - Registration / Consultation");
			return;
		}
		setBusy(true);
		const { data: encData, error } = await supabase.from("hospital_encounters").insert({
			hospital_id: hospitalId,
			hospital_patient_id: visitPatient,
			chief_complaint: complaint.trim() || null,
			visit_type: visitType,
			stage: "reception",
			payer_type: selectedPatient.payer_type || null,
			opened_by: user?.id ?? null,
			encounter_code: isHmo ? encounterCode.trim() : null,
			checked_in_at: (/* @__PURE__ */ new Date()).toISOString(),
			checked_in_by: user?.id ?? null
		}).select("id").single();
		if (error) {
			setBusy(false);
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
		if (((enc ? patientOf(enc.hospital_patient_id) : null)?.payer_type || "").toLowerCase() === "private") {
			const inv = invoices.find((i) => i.encounter_id === id);
			if (!(inv?.status === "paid" || inv && inv.amount_paid_kobo >= inv.total_kobo && inv.total_kobo > 0)) {
				toast.error("Cashier must mark Paid first. Private must pay before triage.");
				return;
			}
		}
		const { error } = await supabase.from("hospital_encounters").update({ stage: "triage" }).eq("id", id).eq("hospital_id", hospitalId ?? "");
		if (error) {
			toast.error(error.message);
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
	const matches = lq.length >= 2 ? patients.filter((p) => `${p.full_name} ${p.hospital_file_number || ""} ${p.phone ?? ""}`.toLowerCase().includes(lq)).slice(0, 8) : [];
	const filtered = patients.filter((p) => !query.trim() || `${p.full_name} ${p.hospital_file_number || ""} ${p.phone ?? ""} ${p.hmo_enrollee_id || ""} ${p.nhis_id || ""}`.toLowerCase().includes(query.toLowerCase()));
	const billing = encounters.filter((e) => e.stage === "billing");
	const atReception = encounters.filter((e) => e.stage === "reception");
	const visitFiltered = visitSearch.trim().length >= 1 ? patients.filter((p) => `${p.full_name} ${p.hospital_file_number || ""} ${p.phone || ""} ${p.hmo_enrollee_id || ""} ${p.nhis_id || ""}`.toLowerCase().includes(visitSearch.toLowerCase())).slice(0, 10) : [];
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
										children: matches.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											className: "flex w-full justify-between p-3 text-left hover:bg-muted",
											onClick: () => applyReturningPatient(p),
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-medium",
												children: p.full_name
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "block text-xs text-muted-foreground",
												children: [
													p.hospital_file_number || p.mrn,
													" ",
													p.hmo_enrollee_id ? `· HMO ${p.hmo_enrollee_id}` : "",
													" ",
													p.nhis_id ? `· NHIS ${p.nhis_id}` : "",
													p.phone ? ` · ${p.phone}` : ""
												]
											})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
												variant: "secondary",
												children: "Use as Principal"
											})]
										}) }, p.id))
									})
								]
							}),
							isPrincipalMode && principalPatientId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-lg bg-blue-50 border border-blue-100 p-3 text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "font-semibold text-[#0056D2]",
									children: [
										"Principal: ",
										patientOf(principalPatientId)?.full_name,
										" (",
										patientOf(principalPatientId)?.hospital_file_number || patientOf(principalPatientId)?.mrn,
										")"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "ghost",
									size: "sm",
									type: "button",
									onClick: () => {
										setPrincipalPatientId("");
										setIsPrincipalMode(false);
									},
									children: "Clear"
								})]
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
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Phone *" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										required: !principalPatientId,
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
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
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
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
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
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
												className: "text-sm",
												children: ["Principal NHIS / HMO ID ", form.payer !== "private" ? "*" : "(if any)"]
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
							form.payer !== "private" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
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
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "grid gap-3 sm:grid-cols-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: form.payer === "nhis" ? "NHIS ID * - will appear on profile" : "HMO Enrollee ID - will appear on profile" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
													required: form.payer === "nhis",
													value: form.enrollee,
													onChange: (e) => setForm({
														...form,
														enrollee: e.target.value
													}),
													placeholder: form.payer === "nhis" ? "NHIS ID e.g. 123456" : "Enrollee ID"
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Authorization code" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
													value: form.authorization,
													onChange: (e) => setForm({
														...form,
														authorization: e.target.value
													}),
													placeholder: "Auth code"
												})]
											})]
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
									form.payer.toUpperCase(),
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
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3 top-3 h-4 w-4 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								className: "pl-9",
								placeholder: "Search VH00001, name, phone, NHIS/HMO ID...",
								value: query,
								onChange: (e) => setQuery(e.target.value)
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "max-h-[40rem] divide-y overflow-y-auto",
							children: filtered.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex items-center justify-between gap-3 py-4 text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "font-medium truncate",
											children: [
												p.full_name,
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
													variant: "outline",
													children: p.hospital_file_number || p.mrn
												}),
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
													variant: p.payer_type === "private" ? "secondary" : "default",
													children: p.payer_type?.toUpperCase()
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
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									type: "button",
									className: "rounded-full bg-[#0e5a6a] hover:bg-[#0a4551] text-white px-4",
									onClick: () => {
										setVisitPatient(p.id);
										setTab("visits");
										setVisitSearch("");
										toast.success(`Selected ${p.full_name}`);
									},
									children: "Select"
								})]
							}, p.id))
						})]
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
										}), visitFiltered.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
											className: "p-3 flex justify-between items-center hover:bg-muted",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "min-w-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "font-medium text-sm truncate",
													children: [
														p.full_name,
														" ",
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
															variant: "outline",
															children: p.hospital_file_number || p.mrn
														}),
														" ",
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, { children: p.payer_type?.toUpperCase() })
													]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-xs text-muted-foreground",
													children: [
														p.phone,
														" · ",
														p.hmo_enrollee_id ? `HMO ID: ${p.hmo_enrollee_id}` : "",
														" ",
														p.nhis_id ? `NHIS ID: ${p.nhis_id}` : ""
													]
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												size: "sm",
												type: "button",
												onClick: () => {
													setVisitPatient(p.id);
													toast.success(`Selected ${p.full_name}`);
												},
												children: "Select"
											})]
										}, p.id))]
									}),
									!visitSearch && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground",
										children: "Or select from Patient Register tab - then come here to open visit"
									})
								]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								selectedPatientObj && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border-2 border-slate-800 bg-slate-50 p-4 space-y-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between items-start",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
											className: "font-bold flex items-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserCheck, { className: "h-4 w-4" }), " Selected Patient"]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
											variant: isPrivateSelected ? "secondary" : "default",
											children: selectedPatientObj.payer_type?.toUpperCase()
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1 text-sm bg-white rounded-lg p-3 border",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "font-bold text-base",
												children: [
													selectedPatientObj.full_name,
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
													}),
													selectedPatientObj.authorization_code && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "text-xs",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "font-semibold",
																children: "Auth Code:"
															}),
															" ",
															selectedPatientObj.authorization_code
														]
													})
												] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-sm text-muted-foreground",
													children: "Private patient - No HMO/NHIS ID - Will pay registration & consultation"
												})]
											})
										]
									})]
								}),
								isPrivateSelected && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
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
								isNhisHmoSelected && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-lg border bg-blue-50 p-3 text-xs",
									children: [
										"✅ ",
										selectedPatientObj?.payer_type?.toUpperCase(),
										" patient verified - ID ",
										selectedPatientObj?.hmo_enrollee_id || selectedPatientObj?.nhis_id,
										" - Will be sent to cashier for record, then triage (no payment needed for covered services)"
									]
								}),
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
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "p-3 text-sm space-y-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex justify-between",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "font-medium",
											children: [
												p?.full_name,
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-primary",
													children: p?.hospital_file_number || p?.mrn
												}),
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, { children: p?.payer_type?.toUpperCase() })
											]
										})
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
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "sm",
										type: "button",
										disabled: !!needsPayment,
										className: `mt-2 w-full ${needsPayment ? "bg-slate-300 text-slate-500" : "bg-blue-600 hover:bg-[#0056D2] text-white"}`,
										onClick: () => sendToTriage(e.id),
										children: needsPayment ? "Cashier must mark Paid first" : "Send to triage - Vitals"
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
							}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
								className: "text-xs",
								children: "Cashier sees all sent from reception here. Click Mark Paid for private. For NHIS/HMO verify ID then allow triage."
							})]
						}),
						invoices.filter((i) => atReception.some((e) => e.id === i.encounter_id)).map((inv) => {
							const enc = encounters.find((e) => e.id === inv.encounter_id);
							const p = enc ? patientOf(enc.hospital_patient_id) : null;
							const isPaid = inv.status === "paid" || inv.amount_paid_kobo >= inv.total_kobo;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
								className: `${isPaid ? "border-blue-200" : "border-amber-300"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
									className: "text-sm flex flex-col gap-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
										p?.full_name,
										" - ",
										p?.hospital_file_number || p?.mrn,
										" - ",
										p?.payer_type?.toUpperCase(),
										" - ",
										naira(inv.total_kobo),
										" - ",
										inv.status.toUpperCase()
									] }), (p?.hmo_enrollee_id || p?.nhis_id) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-xs font-bold text-blue-700",
										children: [
											"HMO/NHIS ID: ",
											p.hmo_enrollee_id || p.nhis_id,
											" · ",
											p.hmo_name || "",
											" ",
											p.hmo_plan_type ? `· ${p.hmo_plan_type}` : ""
										]
									})]
								}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
									className: "flex justify-between items-center",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs",
										children: enc?.chief_complaint || "No complaint"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "sm",
										type: "button",
										disabled: isPaid,
										className: isPaid ? "bg-blue-600" : "bg-amber-600",
										onClick: () => markPaid(inv, "cash"),
										children: isPaid ? "✅ Paid - Visit Opened by Cashier" : `Mark Paid ${naira(inv.total_kobo)} - Open Visit`
									})]
								})]
							}, inv.id);
						}),
						billing.map((e) => {
							const invoice = invoices.find((i) => i.encounter_id === e.id);
							const p = patientOf(e.hospital_patient_id);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
								className: "flex gap-2 text-base",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Receipt, { className: "h-4 w-4" }),
									" ",
									p?.full_name,
									" · ",
									p?.hospital_file_number || p?.mrn,
									" ",
									p?.hmo_enrollee_id ? `· HMO ID: ${p.hmo_enrollee_id}` : "",
									" ",
									p?.nhis_id ? `· NHIS ID: ${p.nhis_id}` : "",
									" ",
									invoice ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, { children: invoice.status }) : null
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
										p?.hmo_enrollee_id || p?.nhis_id || "Private"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									type: "button",
									onClick: () => markPaid(invoice, "cash"),
									children: "Mark Paid"
								})] })
							})] }, e.id);
						})
					]
				})
			]
		})]
	});
}
//#endregion
export { Reception as component };
