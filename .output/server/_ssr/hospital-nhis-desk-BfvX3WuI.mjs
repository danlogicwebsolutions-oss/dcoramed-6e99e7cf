import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { T as useSearch, w as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { a as useHospital } from "./use-hospital-D5MGPrJt.mjs";
import { n as needsPharmacyVetting } from "./pharmacy-workflow-CRLPc-XB.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-nhis-desk-BfvX3WuI.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var NhisDeskErrorBoundary = class extends import_react.Component {
	state = { error: null };
	static getDerivedStateFromError(error) {
		return { error };
	}
	componentDidCatch() {}
	render() {
		if (this.state.error) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "nhis-premium w-full min-h-screen bg-[#F0FDF9] p-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("style", { children: NHIS_PREMIUM_CSS }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "max-w-2xl mx-auto bg-white rounded-xl border border-[#E2E8F0] p-5 mt-10 text-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "font-black text-[#0F2A44] text-lg",
						children: "NHIS Desk had a problem loading"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-gray-500 mt-2",
						children: "The page did not crash. Tap Try Again to reload the desk."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-[#DC2626] mt-2 break-words",
						children: String(this.state.error?.message || this.state.error || "Unknown error")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => {
							this.setState({ error: null });
							window.location.reload();
						},
						className: "bg-[#0056D2] text-white px-6 py-2.5 rounded-full text-sm font-bold mt-4",
						children: "Try Again"
					})
				]
			})]
		});
		return this.props.children;
	}
};
function NhisDeskWithBoundary() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NhisDeskErrorBoundary, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NhisDesk, {}) });
}
function getPayer(r, pat) {
	const rp = String(r?.payer_type || "").toLowerCase().trim();
	if (rp === "hmo" || rp === "insurance" || rp === "claim") return "hmo";
	if (rp === "nhis" || rp === "nhia") return "nhis";
	if (rp === "private" || rp === "cash" || rp === "self") return "private";
	if (rp.includes("nhis") || rp.includes("nhia")) return "nhis";
	if (rp.includes("hmo")) return "hmo";
	const pp = String(pat?.payer_type || "").toLowerCase().trim();
	if (pp === "hmo" || pp === "insurance" || pp === "claim") return "hmo";
	if (pp === "nhis" || pp === "nhia" || pp.includes("nhis") || pp.includes("nhia")) return "nhis";
	if (pp === "private" || pp === "cash" || pp === "self") return "private";
	const h = String(pat?.hmo_name || pat?.hmo_provider || "").toLowerCase();
	const hmoEnrollee = String(pat?.hmo_enrollee_id || "").trim();
	if (hmoEnrollee && hmoEnrollee !== "-" && h && !h.includes("nhis") && !h.includes("nhia")) return "hmo";
	if (h.includes("nhis") || h.includes("nhia")) return "nhis";
	if (h && h !== "private" && h !== "-" && h !== "") return "hmo";
	if (hmoEnrollee) return "hmo";
	if (pat?.nhis_id) return "nhis";
	return "private";
}
function isInNhisDesk(r, pat, kind) {
	const payer = getPayer(r, pat);
	if (payer === "hmo") return true;
	if (payer === "nhis") return true;
	return false;
}
function deptForDiag(d) {
	const kind = String(d?.order_kind || d?.category || d?.service_type || d?.department || "").toLowerCase();
	const name = String(d?.test_name || d?.service || "").toLowerCase();
	const testsText = Array.isArray(d?.tests) ? d.tests.join(" ").toLowerCase() : String(d?.tests || "").toLowerCase();
	const all = kind + " " + name + " " + testsText;
	if (kind.includes("scan") || kind.includes("radio") || kind.includes("imaging") || kind.includes("xray") || kind.includes("x-ray") || kind.includes("ultrasound") || kind.includes("mri") || kind.includes("mammogram") || kind.includes("ct")) return "RADIOLOGY";
	if (all.includes("scan") || all.includes("x-ray") || all.includes("xray") || all.includes("ultrasound") || all.includes("mri") || all.includes("ct scan") || all.includes("radiology") || all.includes("mammogram") || all.includes("imaging")) return "RADIOLOGY";
	return "LAB";
}
var naira = (k) => `\u20A6${(k / 100).toLocaleString()}`;
var cleanMed = (s) => String(s || "").replace(/\s{2,}/g, " ").trim();
var cleanChiefComplaint = (v) => {
	const s = String(v || "").trim();
	if (!s) return "";
	if (/NHIS\/HMO Front Desk/i.test(s)) return "";
	return s;
};
function getAge(dob) {
	if (!dob) return null;
	const d = new Date(dob);
	if (isNaN(d.getTime())) return null;
	const now = /* @__PURE__ */ new Date();
	let age = now.getFullYear() - d.getFullYear();
	const m = now.getMonth() - d.getMonth();
	if (m < 0 || m === 0 && now.getDate() < d.getDate()) age--;
	return age;
}
function dependantRelationship(pat) {
	return String(pat?.relationship_to_principal || pat?.dependant_relationship || pat?.relationship || "").toLowerCase().trim();
}
function isSpouseDependant(pat) {
	const r = dependantRelationship(pat);
	return r.includes("spouse") || r === "wife" || r === "husband" || r.includes("husband") || r.includes("wife");
}
function isChildDependant(pat) {
	const r = dependantRelationship(pat);
	if (!r) return true;
	if (isSpouseDependant(pat)) return false;
	return r.includes("child") || r.includes("son") || r.includes("daughter") || r.includes("children") || r === "kid";
}
function isOverAgeDependant(pat) {
	if (!pat) return false;
	if (getPayer({ payer_type: pat.payer_type }, pat) !== "nhis") return false;
	if (!pat.is_dependant && !pat.principal_id && !pat.principal_patient_id && !pat.parent_patient_id) return false;
	if (isSpouseDependant(pat)) return false;
	if (!isChildDependant(pat)) return false;
	const age = getAge(pat.date_of_birth);
	return age !== null && age > 18;
}
function overAgeLabel(pat) {
	const age = getAge(pat?.date_of_birth);
	return age !== null ? `OVER AGE CHILD (${age} yrs)` : "OVER AGE CHILD";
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
function hospitalNoOf(pat) {
	return String(pat?.hospital_file_number || pat?.hospital_number || pat?.mrn || "").trim();
}
var EMPTY_DEPENDANT = {
	full_name: "",
	gender: "Female",
	date_of_birth: "",
	relationship: "Child",
	phone: "",
	id_number: ""
};
function normRx(r) {
	return {
		...r,
		drug_description: r.drug_description || r.medication || r.drug_name || r.name || "—",
		drug_code: r.drug_code || r.code || String(r.medication || "").slice(0, 6).toUpperCase() || "—",
		type: r.route || r.type || r.route_of_admin || r.administration_route || r.dosage_form || "oral",
		qty_once: r.qty_once ?? r.qty_per_dose ?? r.dose_qty ?? r.dosage ?? r.dose ?? "—",
		time_freq: r.time_freq ?? r.frequency ?? r.freq ?? "—",
		freq_period: r.freq_period ?? r.frequency_period ?? r.period ?? "Day",
		presc_period: r.presc_period ?? r.prescription_period ?? r.duration ?? r.days ?? "—",
		total_qty: r.total_qty ?? r.quantity ?? r.qty ?? 1,
		price_kobo: Number(r.unit_price_kobo || r.price_kobo || r.amount_due_kobo || 0),
		dispensed: String(r.status || "").toLowerCase() === "dispensed" || String(r.release_status || "").toLowerCase() === "dispensed" || !!r.dispensed_at || !!r.pharmacy_dispensed_at,
		dispensed_at: r.dispensed_at || r.pharmacy_dispensed_at || r.pharmacy_vetted_at || r.updated_at || r.created_at
	};
}
function normDiag(d) {
	return {
		...d,
		label: Array.isArray(d.tests) ? d.tests.join(", ") : d.tests || d.test_name || d.service || d.service_name || "Diagnostic",
		dept: deptForDiag(d)
	};
}
function fmtDateOnly(iso) {
	if (!iso) return "—";
	return String(iso).slice(0, 10);
}
function exportCsv(filename, rows, headers) {
	try {
		const esc = (v) => `"${String(v ?? "").replace(/"/g, "\"\"")}"`;
		const lines = [headers.map(esc).join(","), ...rows.map((r) => r.map(esc).join(","))];
		const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = filename;
		a.click();
		setTimeout(() => URL.revokeObjectURL(url), 1e3);
	} catch (e) {
		alert("Could not export CSV");
	}
}
function copayForBatch(b) {
	if (!b) return {
		drugTotal: 0,
		copay: 0,
		hmoPays: 0,
		label: "—"
	};
	const drugTotal = (b.itemsRx || []).reduce((t, r) => t + Number(r.price_kobo || 0) * (Number(r.total_qty) || 1), 0);
	if (b.payer === "nhis") return {
		drugTotal,
		copay: Math.round(drugTotal * .1),
		hmoPays: Math.round(drugTotal * .9),
		label: "NHIS 10% on drugs only"
	};
	if (b.payer === "hmo") return {
		drugTotal,
		copay: 0,
		hmoPays: drugTotal,
		label: "HMO 0% — patient pays ₦0"
	};
	return {
		drugTotal,
		copay: drugTotal,
		hmoPays: 0,
		label: "Private 100%"
	};
}
var TAB_COLORS = {
	frontdesk: "#0F766E",
	vetting: "#D97706",
	dashboard: "#0F2A44",
	patients: "#0056D2",
	treatments: "#059669",
	history: "#475569",
	captured: "#0E7490",
	register: "#16A34A",
	eligibility: "#CA8A04",
	claims: "#7C3AED",
	hmo: "#DB2777",
	copay: "#EA580C",
	reports: "#2563EB",
	workflow: "#9333EA",
	preauth: "#DC2626",
	referrals: "#0891B2",
	tariff: "#65A30D"
};
var NHIS_PREMIUM_CSS = `.nhis-premium.nhis-premium.nhis-premium{background-color:#E6F4EE !important;background-image:radial-gradient(rgba(15,118,110,.16) 1.2px,transparent 1.3px);background-size:22px 22px;color:#0F2A44}
.nhis-premium.nhis-premium.nhis-premium .nhis-header{background-color:#0F2A44 !important;border-bottom:6px solid #F59E0B;border-radius:22px !important;padding:18px 20px !important;box-shadow:0 14px 34px rgba(15,42,68,.35)}
.nhis-premium.nhis-premium.nhis-premium .nhis-title{font-size:28px !important;letter-spacing:.2px;color:#FFFFFF}
.nhis-premium.nhis-premium.nhis-premium .nhis-subtitle{color:#FDE68A !important;font-weight:700;font-size:12px !important}
.nhis-premium.nhis-premium.nhis-premium .nhis-tabbar{background-color:#FFFFFF;border:2px solid #99F6E4;border-radius:999px;padding:8px;box-shadow:0 8px 24px rgba(15,42,68,.14)}
.nhis-premium.nhis-premium.nhis-premium .nhis-dyn{background-color:var(--nhis-bg) !important;color:var(--nhis-fg,#FFFFFF) !important;border-color:var(--nhis-bd,var(--nhis-bg)) !important}
.nhis-premium.nhis-premium.nhis-premium .nhis-stat{border-radius:20px !important;padding:18px !important;border-bottom:6px solid #F59E0B !important;box-shadow:0 12px 26px rgba(15,42,68,.24)}
.nhis-premium.nhis-premium.nhis-premium .nhis-stat-label{font-size:13px !important;font-weight:900 !important;color:#FFFFFF !important}
.nhis-premium.nhis-premium.nhis-premium .nhis-stat-value{font-size:32px !important;line-height:1.05;color:#FFFFFF !important}
.nhis-premium.nhis-premium.nhis-premium .nhis-content{background-color:#FFFFFF !important;border:2px solid #99F6E4 !important;border-top:8px solid #0F766E !important;border-radius:22px !important;box-shadow:0 16px 38px rgba(15,42,68,.16);padding:20px !important}
.nhis-premium.nhis-premium.nhis-premium select{appearance:none;-webkit-appearance:none;background-repeat:no-repeat !important;background-position:right 14px center !important;background-size:15px !important;padding-right:42px !important;border-width:2px !important;border-style:solid !important;border-radius:14px !important;font-weight:800 !important;color:#0F2A44 !important;box-shadow:0 3px 10px rgba(15,42,68,.12);cursor:pointer}
.nhis-premium.nhis-premium.nhis-premium select:focus{outline:none;box-shadow:0 0 0 4px rgba(245,158,11,.35)}
.nhis-premium.nhis-premium.nhis-premium select option{background-color:#FFFFFF;color:#0F2A44;font-weight:700;padding:10px}
.nhis-premium.nhis-premium.nhis-premium select option:checked{background-color:#0F766E;color:#FFFFFF}
.nhis-premium.nhis-premium.nhis-premium input:not([type=checkbox]):not([type=radio]){border-width:2px !important;border-style:solid !important;border-radius:14px !important;font-weight:700;color:#0F2A44 !important;box-shadow:inset 0 2px 5px rgba(15,42,68,.07)}
.nhis-premium.nhis-premium.nhis-premium input:focus{outline:none;box-shadow:0 0 0 4px rgba(15,118,110,.25)}
.nhis-premium.nhis-premium.nhis-premium input::placeholder{color:#64748B;font-weight:600}
.nhis-premium.nhis-premium.nhis-premium input[type=checkbox],.nhis-premium.nhis-premium.nhis-premium input[type=radio]{accent-color:#0F766E;width:18px;height:18px}
.nhis-premium.nhis-premium.nhis-premium textarea{border:2px solid #0F766E !important;border-radius:14px !important;background-color:#FFFBEB !important;font-weight:700;color:#0F2A44 !important}
.nhis-premium.nhis-premium.nhis-premium label{color:#0F2A44;font-weight:800}
.nhis-premium.nhis-premium.nhis-premium table{border-collapse:separate;border-spacing:0}
.nhis-premium.nhis-premium.nhis-premium table thead th{background-color:#0F2A44 !important;color:#FDE68A !important;font-weight:900;padding:11px !important}
.nhis-premium.nhis-premium.nhis-premium table tbody tr:nth-child(odd){background-color:#FFFFFF}
.nhis-premium.nhis-premium.nhis-premium table tbody tr:nth-child(even){background-color:#ECFDF5}
.nhis-premium.nhis-premium.nhis-premium table tbody tr:hover{background-color:#FFFBEB}
.nhis-premium.nhis-premium.nhis-premium table td{border-color:#CCFBF1 !important;padding:10px !important}
.nhis-premium.nhis-premium.nhis-premium .space-y-2>div,.nhis-premium.nhis-premium.nhis-premium .space-y-3>div{border-left:7px solid #0F766E;box-shadow:0 4px 14px rgba(15,42,68,.09)}
.nhis-premium.nhis-premium.nhis-premium .space-y-2>div:nth-child(6n+2),.nhis-premium.nhis-premium.nhis-premium .space-y-3>div:nth-child(6n+2){border-left-color:#EA580C}
.nhis-premium.nhis-premium.nhis-premium .space-y-2>div:nth-child(6n+3),.nhis-premium.nhis-premium.nhis-premium .space-y-3>div:nth-child(6n+3){border-left-color:#7C3AED}
.nhis-premium.nhis-premium.nhis-premium .space-y-2>div:nth-child(6n+4),.nhis-premium.nhis-premium.nhis-premium .space-y-3>div:nth-child(6n+4){border-left-color:#DB2777}
.nhis-premium.nhis-premium.nhis-premium .space-y-2>div:nth-child(6n+5),.nhis-premium.nhis-premium.nhis-premium .space-y-3>div:nth-child(6n+5){border-left-color:#0056D2}
.nhis-premium.nhis-premium.nhis-premium .space-y-2>div:nth-child(6n+6),.nhis-premium.nhis-premium.nhis-premium .space-y-3>div:nth-child(6n+6){border-left-color:#65A30D}
.nhis-premium.nhis-premium.nhis-premium .nhis-content .grid>button{border-top:7px solid #F59E0B !important;border-radius:18px !important}
.nhis-premium.nhis-premium.nhis-premium .nhis-content .grid>button:nth-child(3n+2){border-top-color:#0F766E !important}
.nhis-premium.nhis-premium.nhis-premium .nhis-content .grid>button:nth-child(3n+3){border-top-color:#DB2777 !important}
.nhis-premium.nhis-premium.nhis-premium .nhis-content .grid>div{box-shadow:0 6px 18px rgba(15,42,68,.10)}

.nhis-premium.nhis-premium.nhis-premium select.nhis-sel-1{background-color:#EFF6FF !important;border-color:#0056D2 !important;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='15' height='15' viewBox='0 0 24 24' fill='none' stroke='%230F2A44' stroke-width='3.4' stroke-linecap='round'><path d='M6 9l6 6 6-6'/></svg>") !important;}
.nhis-premium.nhis-premium.nhis-premium input.nhis-in-1{background-color:#EFF6FF !important;border-color:#0056D2 !important}
.nhis-premium.nhis-premium.nhis-premium select.nhis-sel-2{background-color:#ECFDF5 !important;border-color:#059669 !important;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='15' height='15' viewBox='0 0 24 24' fill='none' stroke='%230F2A44' stroke-width='3.4' stroke-linecap='round'><path d='M6 9l6 6 6-6'/></svg>") !important;}
.nhis-premium.nhis-premium.nhis-premium input.nhis-in-2{background-color:#ECFDF5 !important;border-color:#059669 !important}
.nhis-premium.nhis-premium.nhis-premium select.nhis-sel-3{background-color:#FFFBEB !important;border-color:#D97706 !important;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='15' height='15' viewBox='0 0 24 24' fill='none' stroke='%230F2A44' stroke-width='3.4' stroke-linecap='round'><path d='M6 9l6 6 6-6'/></svg>") !important;}
.nhis-premium.nhis-premium.nhis-premium input.nhis-in-3{background-color:#FFFBEB !important;border-color:#D97706 !important}
.nhis-premium.nhis-premium.nhis-premium select.nhis-sel-4{background-color:#F5F3FF !important;border-color:#7C3AED !important;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='15' height='15' viewBox='0 0 24 24' fill='none' stroke='%230F2A44' stroke-width='3.4' stroke-linecap='round'><path d='M6 9l6 6 6-6'/></svg>") !important;}
.nhis-premium.nhis-premium.nhis-premium input.nhis-in-4{background-color:#F5F3FF !important;border-color:#7C3AED !important}
.nhis-premium.nhis-premium.nhis-premium select.nhis-sel-5{background-color:#FDF2F8 !important;border-color:#DB2777 !important;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='15' height='15' viewBox='0 0 24 24' fill='none' stroke='%230F2A44' stroke-width='3.4' stroke-linecap='round'><path d='M6 9l6 6 6-6'/></svg>") !important;}
.nhis-premium.nhis-premium.nhis-premium input.nhis-in-5{background-color:#FDF2F8 !important;border-color:#DB2777 !important}
.nhis-premium.nhis-premium.nhis-premium select.nhis-sel-6{background-color:#ECFEFF !important;border-color:#0891B2 !important;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='15' height='15' viewBox='0 0 24 24' fill='none' stroke='%230F2A44' stroke-width='3.4' stroke-linecap='round'><path d='M6 9l6 6 6-6'/></svg>") !important;}
.nhis-premium.nhis-premium.nhis-premium input.nhis-in-6{background-color:#ECFEFF !important;border-color:#0891B2 !important}
.nhis-premium.nhis-premium.nhis-premium button{background-color:#FFFFFF !important;color:#0F2A44 !important;box-shadow:0 2px 8px rgba(15,42,68,.16);transition:all .15s ease;cursor:pointer}
.nhis-premium.nhis-premium.nhis-premium button:hover{filter:brightness(1.07);transform:translateY(-1px);box-shadow:0 6px 16px rgba(15,42,68,.22)}
.nhis-premium.nhis-premium.nhis-premium button:disabled{opacity:.55;transform:none}
.nhis-premium.nhis-premium.nhis-premium button.bg-\\[\\#0056D2\\]{background-color:#0056D2 !important;color:#FFFFFF !important}
.nhis-premium.nhis-premium.nhis-premium button.bg-\\[\\#059669\\]{background-color:#059669 !important;color:#FFFFFF !important}
.nhis-premium.nhis-premium.nhis-premium button.bg-\\[\\#0891B2\\]{background-color:#0891B2 !important;color:#FFFFFF !important}
.nhis-premium.nhis-premium.nhis-premium button.bg-\\[\\#0F2A44\\]{background-color:#0F2A44 !important;color:#FFFFFF !important}
.nhis-premium.nhis-premium.nhis-premium button.bg-\\[\\#0F766E\\]{background-color:#0F766E !important;color:#FFFFFF !important}
.nhis-premium.nhis-premium.nhis-premium button.bg-\\[\\#65A30D\\]{background-color:#65A30D !important;color:#FFFFFF !important}
.nhis-premium.nhis-premium.nhis-premium button.bg-\\[\\#7C3AED\\]{background-color:#7C3AED !important;color:#FFFFFF !important}
.nhis-premium.nhis-premium.nhis-premium button.bg-\\[\\#D1FAE5\\]{background-color:#D1FAE5 !important;color:#0F2A44 !important}
.nhis-premium.nhis-premium.nhis-premium button.bg-\\[\\#D97706\\]{background-color:#D97706 !important;color:#FFFFFF !important}
.nhis-premium.nhis-premium.nhis-premium button.bg-\\[\\#DB2777\\]{background-color:#DB2777 !important;color:#FFFFFF !important}
.nhis-premium.nhis-premium.nhis-premium button.bg-\\[\\#DC2626\\]{background-color:#DC2626 !important;color:#FFFFFF !important}
.nhis-premium.nhis-premium.nhis-premium button.bg-\\[\\#E0F2FE\\]{background-color:#E0F2FE !important;color:#0F2A44 !important}
.nhis-premium.nhis-premium.nhis-premium button.bg-\\[\\#EA580C\\]{background-color:#EA580C !important;color:#FFFFFF !important}
.nhis-premium.nhis-premium.nhis-premium button.bg-\\[\\#ECFDF5\\]{background-color:#ECFDF5 !important;color:#0F2A44 !important}
.nhis-premium.nhis-premium.nhis-premium button.bg-\\[\\#ECFEFF\\]{background-color:#ECFEFF !important;color:#0F2A44 !important}
.nhis-premium.nhis-premium.nhis-premium button.bg-\\[\\#EDE9FE\\]{background-color:#EDE9FE !important;color:#0F2A44 !important}
.nhis-premium.nhis-premium.nhis-premium button.bg-\\[\\#EFF6FF\\]{background-color:#EFF6FF !important;color:#0F2A44 !important}
.nhis-premium.nhis-premium.nhis-premium button.bg-\\[\\#F0FDF9\\]{background-color:#F0FDF9 !important;color:#0F2A44 !important}
.nhis-premium.nhis-premium.nhis-premium button.bg-\\[\\#F1F5F9\\]{background-color:#F1F5F9 !important;color:#0F2A44 !important}
.nhis-premium.nhis-premium.nhis-premium button.bg-\\[\\#F3E8FF\\]{background-color:#F3E8FF !important;color:#0F2A44 !important}
.nhis-premium.nhis-premium.nhis-premium button.bg-\\[\\#F5F3FF\\]{background-color:#F5F3FF !important;color:#0F2A44 !important}
.nhis-premium.nhis-premium.nhis-premium button.bg-\\[\\#F7FEE7\\]{background-color:#F7FEE7 !important;color:#0F2A44 !important}
.nhis-premium.nhis-premium.nhis-premium button.bg-\\[\\#F8FAFC\\]{background-color:#F8FAFC !important;color:#0F2A44 !important}
.nhis-premium.nhis-premium.nhis-premium button.bg-\\[\\#FEE2E2\\]{background-color:#FEE2E2 !important;color:#0F2A44 !important}
.nhis-premium.nhis-premium.nhis-premium button.bg-\\[\\#FEF2F2\\]{background-color:#FEF2F2 !important;color:#0F2A44 !important}
.nhis-premium.nhis-premium.nhis-premium button.bg-\\[\\#FEF3C7\\]{background-color:#FEF3C7 !important;color:#0F2A44 !important}
.nhis-premium.nhis-premium.nhis-premium button.bg-\\[\\#FFFBEB\\]{background-color:#FFFBEB !important;color:#0F2A44 !important}
.nhis-premium.nhis-premium.nhis-premium button.bg-white{background-color:#FFFFFF !important;color:#0F2A44 !important}
.nhis-premium.nhis-premium.nhis-premium button.text-\\[\\#0056D2\\]{color:#0056D2 !important}
.nhis-premium.nhis-premium.nhis-premium button.text-\\[\\#065F46\\]{color:#065F46 !important}
.nhis-premium.nhis-premium.nhis-premium button.text-\\[\\#075985\\]{color:#075985 !important}
.nhis-premium.nhis-premium.nhis-premium button.text-\\[\\#0891B2\\]{color:#0891B2 !important}
.nhis-premium.nhis-premium.nhis-premium button.text-\\[\\#0F2A44\\]{color:#0F2A44 !important}
.nhis-premium.nhis-premium.nhis-premium button.text-\\[\\#0F766E\\]{color:#0F766E !important}
.nhis-premium.nhis-premium.nhis-premium button.text-\\[\\#1E40AF\\]{color:#1E40AF !important}
.nhis-premium.nhis-premium.nhis-premium button.text-\\[\\#5B21B6\\]{color:#5B21B6 !important}
.nhis-premium.nhis-premium.nhis-premium button.text-\\[\\#65A30D\\]{color:#65A30D !important}
.nhis-premium.nhis-premium.nhis-premium button.text-\\[\\#6D28D9\\]{color:#6D28D9 !important}
.nhis-premium.nhis-premium.nhis-premium button.text-\\[\\#92400E\\]{color:#92400E !important}
.nhis-premium.nhis-premium.nhis-premium button.text-\\[\\#9333EA\\]{color:#9333EA !important}
.nhis-premium.nhis-premium.nhis-premium button.text-\\[\\#991B1B\\]{color:#991B1B !important}
.nhis-premium.nhis-premium.nhis-premium button.text-\\[\\#DC2626\\]{color:#DC2626 !important}
.nhis-premium.nhis-premium.nhis-premium button.text-white{color:#FFFFFF !important}
.nhis-premium.nhis-premium.nhis-premium .border-\\[\\#0056D2\\]{border-color:#0056D2 !important}
.nhis-premium.nhis-premium.nhis-premium .border-\\[\\#A5F3FC\\]{border-color:#A5F3FC !important}
.nhis-premium.nhis-premium.nhis-premium .border-\\[\\#A7F3D0\\]{border-color:#A7F3D0 !important}
.nhis-premium.nhis-premium.nhis-premium .border-\\[\\#BEF264\\]{border-color:#BEF264 !important}
.nhis-premium.nhis-premium.nhis-premium .border-\\[\\#BFDBFE\\]{border-color:#BFDBFE !important}
.nhis-premium.nhis-premium.nhis-premium .border-\\[\\#C4B5FD\\]{border-color:#C4B5FD !important}
.nhis-premium.nhis-premium.nhis-premium .border-\\[\\#D9F99D\\]{border-color:#D9F99D !important}
.nhis-premium.nhis-premium.nhis-premium .border-\\[\\#DDD6FE\\]{border-color:#DDD6FE !important}
.nhis-premium.nhis-premium.nhis-premium .border-\\[\\#E2E8F0\\]{border-color:#E2E8F0 !important}
.nhis-premium.nhis-premium.nhis-premium .border-\\[\\#F59E0B\\]{border-color:#F59E0B !important}
.nhis-premium.nhis-premium.nhis-premium .border-\\[\\#FDE68A\\]{border-color:#FDE68A !important}
.nhis-premium.nhis-premium.nhis-premium .border-\\[\\#FECACA\\]{border-color:#FECACA !important}`;
var escHtml = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
function printNhisEncounter(b, staffName) {
	if (!b) return;
	const cp = copayForBatch(b);
	const pat = b.pat || {};
	const drugRows = (b.itemsRx || []).map((r, i) => "<tr><td>" + (i + 1) + "</td><td>" + escHtml(cleanMed(r.drug_description)) + "</td><td>" + escHtml(r.type) + "</td><td>" + escHtml(r.qty_once) + "</td><td>" + escHtml(r.time_freq) + "</td><td>" + escHtml(r.presc_period) + "</td><td>" + escHtml(r.total_qty) + "</td><td>" + naira(Number(r.price_kobo || 0) * Number(r.total_qty || 1)) + "</td></tr>").join("");
	const diagRows = (b.itemsDiag || []).map((d, i) => "<tr><td>" + (i + 1) + "</td><td>" + escHtml(d.label) + "</td><td>" + escHtml(d.dept) + "</td><td>" + escHtml(d.status || "") + "</td></tr>").join("");
	const w = window.open("", "_blank");
	if (!w) {
		alert("Allow pop-ups to print the encounter form.");
		return;
	}
	w.document.write("<html><head><title>NHIS Encounter Form</title><style>body{font-family:Arial,sans-serif;padding:24px;color:#0F2A44}h1{font-size:20px}table{width:100%;border-collapse:collapse;margin:10px 0;font-size:12px}td,th{border:1px solid #CBD5E1;padding:6px;text-align:left}th{background:#EFF6FF}.box{border:2px solid #0F766E;border-radius:10px;padding:12px;margin:10px 0}</style></head><body><h1>NHIS / HMO Encounter Form</h1><div class='box'><b>Patient:</b> " + escHtml(pat.full_name || "") + " &nbsp; <b>MRN:</b> " + escHtml(pat.mrn || "") + " &nbsp; <b>Payer:</b> " + escHtml(String(b.payer || "").toUpperCase()) + "<br><b>NHIS / Enrollee ID:</b> " + escHtml(pat.nhis_id || pat.hmo_enrollee_id || "") + " &nbsp; <b>HMO:</b> " + escHtml(pat.hmo_name || pat.hmo_provider || "") + "<br><b>Date:</b> " + escHtml(b.created_at ? new Date(b.created_at).toLocaleString() : "") + "<br><b>Diagnosis:</b> " + escHtml(b.enc?.diagnosis || cleanChiefComplaint(b.enc?.chief_complaint) || "") + "</div><h3>Drugs</h3><table><tr><th>#</th><th>Drug</th><th>Type</th><th>Qty Once</th><th>Freq</th><th>Days</th><th>Total Qty</th><th>Amount</th></tr>" + (drugRows || "<tr><td colspan='8'>No drugs</td></tr>") + "</table><h3>Lab / Radiology / Procedures</h3><table><tr><th>#</th><th>Service</th><th>Dept</th><th>Status</th></tr>" + (diagRows || "<tr><td colspan='4'>No lab / scan</td></tr>") + "</table><div class='box'><b>Drug total:</b> " + naira(cp.drugTotal) + " &nbsp; <b>Patient copay:</b> " + naira(cp.copay) + " (" + escHtml(cp.label) + ") &nbsp; <b>HMO / NHIS pays:</b> " + naira(cp.hmoPays) + "</div><p style='font-size:12px'>Vetted / captured by: " + escHtml(staffName) + " &nbsp;&nbsp; Signature: ______________________ &nbsp;&nbsp; Date: ______________</p></body></html>");
	w.document.close();
	w.focus();
	setTimeout(() => w.print(), 300);
}
function printNhisReferral(r, staffName) {
	const w = window.open("", "_blank");
	if (!w) {
		alert("Allow pop-ups to print the referral.");
		return;
	}
	w.document.write("<html><head><title>NHIS Referral</title><style>body{font-family:Arial,sans-serif;padding:24px;color:#0F2A44}.box{border:2px solid #0891B2;border-radius:10px;padding:14px}</style></head><body><h1>NHIS / HMO Referral " + escHtml(r.direction || "") + "</h1><div class='box'><p><b>Patient:</b> " + escHtml(r.patient_name || "") + " &nbsp; <b>MRN:</b> " + escHtml(r.mrn || "") + " &nbsp; <b>ID:</b> " + escHtml(r.enrollee_id || "") + "</p><p><b>HMO / NHIS:</b> " + escHtml(r.hmo_name || "") + " &nbsp; <b>Facility:</b> " + escHtml(r.to_facility || "") + "</p><p><b>Diagnosis:</b> " + escHtml(r.diagnosis || "") + "</p><p><b>Reason for referral:</b> " + escHtml(r.reason || "") + "</p><p><b>Status:</b> " + escHtml(r.status || "") + " &nbsp; <b>Date:</b> " + escHtml(r.created_at ? new Date(r.created_at).toLocaleString() : "") + "</p></div><p>Referred by: " + escHtml(staffName) + " &nbsp;&nbsp; Signature: ______________________</p></body></html>");
	w.document.close();
	w.focus();
	setTimeout(() => w.print(), 300);
}
function NhisDesk() {
	const navigate = useNavigate();
	const ctx = useHospital() || {};
	const hospitalId = ctx.hospital?.id ?? null;
	const urlTab = useSearch({ from: "/_authenticated/hospital-nhis-desk" })?.tab || "dashboard";
	const [tab, setTabState] = (0, import_react.useState)(urlTab);
	(0, import_react.useEffect)(() => {
		setTabState(urlTab);
	}, [urlTab]);
	const [selectedEncounterId, setSelectedEncounterId] = (0, import_react.useState)(null);
	const [regMsg, setRegMsg] = (0, import_react.useState)("");
	const setTab = (next) => {
		setSelectedEncounterId(null);
		setTabState(next);
		try {
			navigate({
				to: "/hospital-nhis-desk",
				search: { tab: next }
			});
		} catch {}
		try {
			window.scrollTo({
				top: 0,
				behavior: "smooth"
			});
		} catch {}
	};
	const goFrontDesk = () => {
		setRegMsg("");
		setTab("frontdesk");
	};
	const [rx, setRx] = (0, import_react.useState)([]);
	const [encMap, setEncMap] = (0, import_react.useState)({});
	const [diag, setDiag] = (0, import_react.useState)([]);
	const [patMap, setPatMap] = (0, import_react.useState)({});
	const [diagDetail, setDiagDetail] = (0, import_react.useState)([]);
	const [clinicalNotes, setClinicalNotes] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [busy, setBusy] = (0, import_react.useState)(null);
	const [filterDept, setFilterDept] = (0, import_react.useState)("ALL");
	const [searchText, setSearchText] = (0, import_react.useState)("");
	const [payerFilter, setPayerFilter] = (0, import_react.useState)("ALL");
	const [statusFilter, setStatusFilter] = (0, import_react.useState)("ALL");
	const [invoices, setInvoices] = (0, import_react.useState)([]);
	const todayStr = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	const [dateFrom, setDateFrom] = (0, import_react.useState)(todayStr);
	const [dateTo, setDateTo] = (0, import_react.useState)(todayStr);
	const [dateFilterOn, setDateFilterOn] = (0, import_react.useState)(true);
	const inDateRange = (iso) => {
		if (!dateFilterOn) return true;
		if (!iso) return true;
		const d = String(iso).slice(0, 10);
		if (dateFrom && d < dateFrom) return false;
		if (dateTo && d > dateTo) return false;
		return true;
	};
	const [frontDeskSearch, setFrontDeskSearch] = (0, import_react.useState)("");
	const [frontDeskSelectedPatId, setFrontDeskSelectedPatId] = (0, import_react.useState)(null);
	const [frontDeskView, setFrontDeskView] = (0, import_react.useState)("principals");
	const [sentVitalsIds, setSentVitalsIds] = (0, import_react.useState)([]);
	const sentVitalsKey = `nhis_sent_vitals_${hospitalId || "no-hospital"}_${todayStr}`;
	(0, import_react.useEffect)(() => {
		try {
			const raw = localStorage.getItem(sentVitalsKey);
			if (raw) setSentVitalsIds(JSON.parse(raw));
		} catch {}
	}, [sentVitalsKey]);
	const markSentToVitals = (id) => {
		if (!id || sentVitalsIds.includes(id)) return;
		const next = [...sentVitalsIds, id];
		setSentVitalsIds(next);
		try {
			localStorage.setItem(sentVitalsKey, JSON.stringify(next));
		} catch {}
	};
	const isSentToVitals = (id) => !!id && sentVitalsIds.includes(id);
	const [capturedTreatments, setCapturedTreatments] = (0, import_react.useState)([]);
	const capturedTreatKey = `nhis_captured_treatments_${hospitalId || "no-hospital"}`;
	(0, import_react.useEffect)(() => {
		try {
			const raw = localStorage.getItem(capturedTreatKey);
			if (raw) setCapturedTreatments(JSON.parse(raw));
		} catch {}
	}, [capturedTreatKey]);
	const isTreatmentCaptured = (encId) => capturedTreatments.some((c) => c.encId === encId);
	const getCapturedTreatment = (encId) => capturedTreatments.find((c) => c.encId === encId) || null;
	const [treatSearch, setTreatSearch] = (0, import_react.useState)("");
	const [treatPayer, setTreatPayer] = (0, import_react.useState)("ALL");
	const [treatCapture, setTreatCapture] = (0, import_react.useState)("ALL");
	const [treatPage, setTreatPage] = (0, import_react.useState)(1);
	const TREAT_PAGE_SIZE = 20;
	const [treatHmo, setTreatHmo] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		setTreatPage(1);
	}, [
		treatSearch,
		treatPayer,
		treatCapture,
		dateFrom,
		dateTo,
		dateFilterOn,
		treatHmo
	]);
	const [eligSearch, setEligSearch] = (0, import_react.useState)("");
	const [eligSelectedPatId, setEligSelectedPatId] = (0, import_react.useState)(null);
	const [eligApiUrl, setEligApiUrl] = (0, import_react.useState)(() => {
		try {
			if (typeof window === "undefined") return "";
			return localStorage.getItem("nhis_elig_api_url") || "";
		} catch {
			return "";
		}
	});
	const [eligApiKey, setEligApiKey] = (0, import_react.useState)(() => {
		try {
			if (typeof window === "undefined") return "";
			return localStorage.getItem("nhis_elig_api_key") || "";
		} catch {
			return "";
		}
	});
	const [eligPayer, setEligPayer] = (0, import_react.useState)("NHIS");
	const [eligChecking, setEligChecking] = (0, import_react.useState)(false);
	const [eligResult, setEligResult] = (0, import_react.useState)(null);
	const [eligHistory, setEligHistory] = (0, import_react.useState)(() => {
		try {
			if (typeof window === "undefined") return [];
			return JSON.parse(localStorage.getItem("nhis_elig_history") || "[]");
		} catch {
			return [];
		}
	});
	const [capturedList, setCapturedList] = (0, import_react.useState)([]);
	const [expandedHistoryId, setExpandedHistoryId] = (0, import_react.useState)(null);
	const staffName = ctx?.staff?.full_name || ctx?.staff?.name || ctx?.profile?.full_name || ctx?.user?.email || ctx?.staff?.email || "NHIS Desk Staff";
	const capturedKey = `nhis_captured_${hospitalId || "no-hospital"}`;
	(0, import_react.useEffect)(() => {
		try {
			const raw = localStorage.getItem(capturedKey);
			if (raw) setCapturedList(JSON.parse(raw));
		} catch {}
	}, [capturedKey]);
	const isCaptured = (encId) => capturedList.some((c) => c.encId === encId);
	const [claimsSearch, setClaimsSearch] = (0, import_react.useState)("");
	const [claimsPayer, setClaimsPayer] = (0, import_react.useState)("ALL");
	const [hmoSearch, setHmoSearch] = (0, import_react.useState)("");
	const [hmoFilter, setHmoFilter] = (0, import_react.useState)("ALL");
	const [copaySearch, setCopaySearch] = (0, import_react.useState)("");
	const [reportPayer, setReportPayer] = (0, import_react.useState)("ALL");
	const [regForm, setRegForm] = (0, import_react.useState)({
		full_name: "",
		mrn: "",
		nhis_id: "",
		hmo_name: "",
		hmo_provider: "",
		hmo_enrollee_id: "",
		phone: "",
		gender: "Female",
		date_of_birth: "",
		payer_type: "nhis",
		address: "",
		next_of_kin_name: "",
		next_of_kin_phone: "",
		next_of_kin_relationship: "Spouse",
		next_of_kin_address: ""
	});
	const [dependants, setDependants] = (0, import_react.useState)([]);
	const [regBusy, setRegBusy] = (0, import_react.useState)(false);
	const [lastRegisteredId, setLastRegisteredId] = (0, import_react.useState)(null);
	const resetRegForm = () => {
		setRegForm({
			full_name: "",
			mrn: "",
			nhis_id: "",
			hmo_name: "",
			hmo_provider: "",
			hmo_enrollee_id: "",
			phone: "",
			gender: "Female",
			date_of_birth: "",
			payer_type: "nhis",
			address: "",
			next_of_kin_name: "",
			next_of_kin_phone: "",
			next_of_kin_relationship: "Spouse",
			next_of_kin_address: ""
		});
		setDependants([]);
	};
	const [vitalsBusy, setVitalsBusy] = (0, import_react.useState)(null);
	const sendToVitals = async (patient, opts) => {
		if (!hospitalId || !patient?.id) {
			if (!opts?.silent) alert("Select a patient first");
			return null;
		}
		if (isOverAgeDependant(patient)) {
			if (!opts?.silent) alert(`⛔ ${patient.full_name} is ${overAgeLabel(patient)} — NHIS/NHIA CHILD dependant over 18 is NOT eligible. Spouse has no age limit.`);
			return null;
		}
		setVitalsBusy(patient.id);
		try {
			const { data: existing } = await supabase.from("hospital_encounters").select("id").eq("hospital_id", hospitalId).eq("hospital_patient_id", patient.id).gte("created_at", `${todayStr}T00:00:00`).in("stage", [
				"triage",
				"vitals",
				"waiting_vitals",
				"waiting_triage"
			]).limit(1).maybeSingle();
			if (existing?.id) {
				markSentToVitals(patient.id);
				if (!opts?.silent) alert(`✓ ${patient.full_name} is already in Vitals queue today.`);
				return existing.id;
			}
			const payer = getPayer({ payer_type: patient.payer_type }, patient);
			const { data, error } = await supabase.from("hospital_encounters").insert({
				hospital_id: hospitalId,
				hospital_patient_id: patient.id,
				stage: "triage",
				status: "waiting_vitals",
				chief_complaint: null,
				payer_type: payer,
				created_by: staffName
			}).select("id").single();
			if (error) throw error;
			markSentToVitals(patient.id);
			if (!opts?.silent) alert(`✓ ${patient.full_name} sent to Vitals / Triage.`);
			await load();
			return data?.id ?? null;
		} catch (e) {
			try {
				const { data, error } = await supabase.from("hospital_encounters").insert({
					hospital_id: hospitalId,
					hospital_patient_id: patient.id,
					stage: "triage",
					chief_complaint: null
				}).select("id").single();
				if (error) throw error;
				markSentToVitals(patient.id);
				if (!opts?.silent) alert(`✓ ${patient.full_name} sent to Vitals / Triage.`);
				await load();
				return data?.id ?? null;
			} catch (e2) {
				if (!opts?.silent) alert(`❌ Could not send to Vitals: ${e2.message || e.message}`);
				return null;
			}
		} finally {
			setVitalsBusy(null);
		}
	};
	const getNextHospitalNos = async (dependantCount) => {
		const used = /* @__PURE__ */ new Set();
		const add = (v) => {
			const n = parseHospitalNo(v);
			if (n !== null && n < 1e5) used.add(n);
		};
		Object.values(patMap || {}).forEach((p) => {
			add(hospitalNoOf(p));
			add(p?.mrn);
		});
		if (hospitalId) try {
			let rows = null;
			const first = await supabase.from("hospital_patients").select("mrn,hospital_file_number").eq("hospital_id", hospitalId).limit(5e3);
			if (first?.error && String(first.error.message || "").toLowerCase().includes("column")) rows = (await supabase.from("hospital_patients").select("mrn").eq("hospital_id", hospitalId).limit(5e3))?.data || null;
			else rows = first?.data || null;
			(rows || []).forEach((r) => {
				add(r?.mrn);
				add(r?.hospital_file_number);
				add(r?.hospital_number);
			});
		} catch {}
		let cursor = 1;
		const take = () => {
			while (used.has(cursor)) cursor += 1;
			const n = cursor;
			used.add(n);
			cursor += 1;
			return formatHospitalNo(n);
		};
		const principalNo = take();
		const dependantNos = [];
		for (let i = 0; i < dependantCount; i++) dependantNos.push(take());
		return {
			principalNo,
			dependantNos
		};
	};
	const registerPatient = async () => {
		if (!hospitalId) {
			alert("No hospital selected");
			return;
		}
		if (!regForm.full_name.trim()) {
			alert("Enter patient full name");
			return;
		}
		const isNhisPayer = String(regForm.payer_type || "").toLowerCase() === "nhis";
		const myId = (isNhisPayer ? regForm.nhis_id : regForm.hmo_enrollee_id).trim();
		if (myId) try {
			const q = supabase.from("hospital_patients").select("id,full_name,mrn,nhis_id,hmo_enrollee_id,payer_type").eq("hospital_id", hospitalId);
			const dup = isNhisPayer ? await q.eq("nhis_id", myId).limit(1).maybeSingle() : await q.eq("hmo_enrollee_id", myId).limit(1).maybeSingle();
			if (!dup?.error && dup?.data?.id) {
				setRegBusy(false);
				setLastRegisteredId(dup.data.id);
				setRegMsg(`✓ ${dup.data.full_name} is already registered (${isNhisPayer ? "NHIS ID" : "HMO Enrollee ID"} ${myId} — no duplicate created). Send them to Vitals or go back to Front Desk below.`);
				await load();
				return;
			}
		} catch {}
		const validDeps = dependants.filter((d) => d.full_name.trim());
		for (const d of validDeps) if (!d.date_of_birth) {
			alert(`Enter date of birth for dependant ${d.full_name}`);
			return;
		}
		const overAgeDeps = regForm.payer_type === "nhis" ? validDeps.filter((d) => isChildDependant({ relationship: d.relationship }) && (getAge(d.date_of_birth) ?? 0) > 18) : [];
		if (overAgeDeps.length > 0) {
			if (!confirm(`⚠ ${overAgeDeps.map((d) => `${d.full_name} (${getAge(d.date_of_birth)} yrs)`).join(", ")} is a CHILD dependant over 18. NHIS CHILD dependants over 18 will be flagged OVER AGE. Spouse dependants have NO age limit. Save anyway?`)) return;
		}
		setRegBusy(true);
		setRegMsg("");
		let hospitalNos;
		try {
			hospitalNos = await getNextHospitalNos(validDeps.length);
		} catch {
			const fallbackBase = Object.keys(patMap || {}).length + 1;
			hospitalNos = {
				principalNo: formatHospitalNo(fallbackBase),
				dependantNos: validDeps.map((_, i) => formatHospitalNo(fallbackBase + i + 1))
			};
		}
		const payload = {
			hospital_id: hospitalId,
			full_name: regForm.full_name.trim(),
			mrn: hospitalNos.principalNo,
			hospital_file_number: hospitalNos.principalNo,
			nhis_id: isNhisPayer ? regForm.nhis_id.trim() || null : null,
			hmo_name: regForm.hmo_name.trim() || null,
			hmo_provider: regForm.hmo_name.trim() || null,
			hmo_enrollee_id: !isNhisPayer ? regForm.hmo_enrollee_id.trim() || null : null,
			phone: regForm.phone.trim() || null,
			gender: regForm.gender || null,
			date_of_birth: regForm.date_of_birth || null,
			payer_type: regForm.payer_type,
			address: regForm.address.trim() || null,
			next_of_kin_name: regForm.next_of_kin_name.trim() || null,
			next_of_kin_phone: regForm.next_of_kin_phone.trim() || null,
			next_of_kin_relationship: regForm.next_of_kin_relationship || null,
			next_of_kin_address: regForm.next_of_kin_address.trim() || regForm.address.trim() || null,
			is_principal: true,
			is_dependant: false
		};
		const { data: principal, error } = await supabase.from("hospital_patients").insert(payload).select("*").single();
		if (error) {
			if (String(error.message).toLowerCase().includes("column") || String(error.message).toLowerCase().includes("schema")) {
				const { next_of_kin_name, next_of_kin_phone, next_of_kin_relationship, next_of_kin_address, is_principal, is_dependant, hospital_file_number, ...base } = payload;
				const retry = await supabase.from("hospital_patients").insert(base).select("*").single();
				if (retry.error) {
					setRegBusy(false);
					setRegMsg(`❌ ${String(retry.error.message)}`);
					alert(`Database blocked this registration: ${String(retry.error.message)} — Run hospital-nhis-desk-INTEGRATIONS.sql in Supabase to remove the database block, then try again.`);
					return;
				}
				await afterPrincipalRegistered(retry.data, validDeps, hospitalNos);
				return;
			}
			setRegBusy(false);
			setRegMsg(`❌ ${String(error.message)}`);
			alert(`Database blocked this registration: ${String(error.message)} — Run hospital-nhis-desk-INTEGRATIONS.sql in Supabase to remove the database block, then try again.`);
			return;
		}
		await afterPrincipalRegistered(principal, validDeps, hospitalNos);
	};
	const afterPrincipalRegistered = async (principal, validDeps, hospitalNos) => {
		let depCount = 0;
		let insertedDeps = [];
		if (validDeps.length > 0 && principal?.id) {
			const depRows = validDeps.map((d, i) => {
				const depId = String(d.id_number || "").trim();
				const isNhisPayer = String(principal.payer_type || "").toLowerCase() === "nhis";
				const depNhisId = isNhisPayer ? depId || principal.nhis_id : null;
				const depHmoId = !isNhisPayer ? depId || principal.hmo_enrollee_id : null;
				const depNo = hospitalNos?.dependantNos?.[i] || formatHospitalNo((parseHospitalNo(principal.mrn) ?? 0) + i + 1);
				return {
					hospital_id: hospitalId,
					full_name: d.full_name.trim(),
					mrn: depNo,
					hospital_file_number: depNo,
					payer_type: principal.payer_type,
					nhis_id: depNhisId,
					hmo_name: principal.hmo_name,
					hmo_provider: principal.hmo_provider,
					hmo_enrollee_id: depHmoId,
					phone: d.phone.trim() || principal.phone || null,
					gender: d.gender || null,
					date_of_birth: d.date_of_birth || null,
					address: principal.address || null,
					next_of_kin_name: principal.next_of_kin_name || regForm.next_of_kin_name.trim() || null,
					next_of_kin_phone: principal.next_of_kin_phone || regForm.next_of_kin_phone.trim() || null,
					next_of_kin_relationship: principal.next_of_kin_relationship || regForm.next_of_kin_relationship || null,
					next_of_kin_address: principal.next_of_kin_address || regForm.next_of_kin_address.trim() || null,
					principal_id: principal.id,
					principal_patient_id: principal.id,
					parent_patient_id: principal.id,
					is_principal: false,
					is_dependant: true,
					relationship_to_principal: d.relationship,
					dependant_relationship: d.relationship
				};
			});
			const { data, error: depErr } = await supabase.from("hospital_patients").insert(depRows).select("*");
			if (depErr) {
				const baseRows = depRows.map(({ principal_id, principal_patient_id, parent_patient_id, is_principal, is_dependant, relationship_to_principal, dependant_relationship, next_of_kin_name, next_of_kin_phone, next_of_kin_relationship, next_of_kin_address, hospital_file_number, ...rest }) => rest);
				const retry = await supabase.from("hospital_patients").insert(baseRows).select("*");
				if (retry.error) setRegMsg(`⚠ Principal registered, but dependants failed: ${retry.error.message}`);
				else {
					depCount = retry.data?.length || 0;
					insertedDeps = retry.data || [];
				}
			} else {
				depCount = data?.length || 0;
				insertedDeps = data || [];
			}
		}
		setRegBusy(false);
		setLastRegisteredId(principal?.id || null);
		const depNosText = insertedDeps.length > 0 ? ` — Dependants: ${insertedDeps.map((d) => `${d.full_name}`).join(", ")}` : "";
		setRegMsg(`✓ ${principal.full_name} registered (${String(principal.payer_type || regForm.payer_type).toUpperCase()})${depCount ? ` + ${depCount} dependant(s) — Next of Kin inherited.` : ""}${depNosText} — NOT sent. Patient stays in Front Desk list. Send to Vitals only when you click "Send to Vitals".`);
		setDependants([]);
		await load();
		alert(`Patient has been registered successfully: ${principal.full_name}${depCount ? ` + ${depCount} dependant(s)` : ""}`);
		goFrontDesk();
		resetRegForm();
		setLastRegisteredId(null);
		setRegMsg("");
	};
	const load = async () => {
		if (!hospitalId) return;
		setLoading(true);
		try {
			const { data: pres } = await supabase.from("hospital_prescriptions").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(1e3);
			if (pres) setRx(pres);
			const { data: encs } = await supabase.from("hospital_encounters").select("id,stage,created_at,diagnosis,diagnosis_code,chief_complaint,hospital_patient_id,patient:hospital_patients(id,mrn,full_name,nhis_id,hmo_name,hmo_provider,phone,gender,date_of_birth,address,hmo_enrollee_id,payer_type,next_of_kin_name,next_of_kin_phone,next_of_kin_relationship,principal_id,is_dependant,relationship_to_principal)").eq("hospital_id", hospitalId).limit(1e3);
			const m = {};
			const pm = {};
			(encs || []).forEach((e) => {
				m[e.id] = e;
				if (e.patient?.id) pm[e.patient.id] = e.patient;
			});
			setEncMap(m);
			let pats = null;
			try {
				const r1 = await supabase.from("hospital_patients").select("id,mrn,hospital_file_number,full_name,nhis_id,hmo_name,hmo_provider,phone,gender,date_of_birth,address,hmo_enrollee_id,payer_type,next_of_kin_name,next_of_kin_phone,next_of_kin_relationship,next_of_kin_address,principal_id,principal_patient_id,is_principal,is_dependant,relationship_to_principal").eq("hospital_id", hospitalId).limit(2e3);
				if (r1?.error && String(r1.error.message || "").toLowerCase().includes("column")) pats = (await supabase.from("hospital_patients").select("id,mrn,full_name,nhis_id,hmo_name,hmo_provider,phone,gender,date_of_birth,address,hmo_enrollee_id,payer_type,next_of_kin_name,next_of_kin_phone,next_of_kin_relationship,next_of_kin_address,principal_id,principal_patient_id,is_principal,is_dependant,relationship_to_principal").eq("hospital_id", hospitalId).limit(2e3))?.data || null;
				else pats = r1?.data || null;
			} catch {
				pats = (await supabase.from("hospital_patients").select("id,mrn,full_name,nhis_id,hmo_name,hmo_provider,phone,gender,date_of_birth,address,hmo_enrollee_id,payer_type,next_of_kin_name,next_of_kin_phone,next_of_kin_relationship,next_of_kin_address,principal_id,principal_patient_id,is_principal,is_dependant,relationship_to_principal").eq("hospital_id", hospitalId).limit(2e3))?.data || null;
			}
			(pats || []).forEach((p) => {
				if (!pm[p.id]) pm[p.id] = p;
				else pm[p.id] = {
					...pm[p.id],
					...p
				};
			});
			setPatMap(pm);
			const { data: d } = await supabase.from("hospital_diagnostic_orders").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(1e3);
			setDiag(d || []);
			const { data: inv } = await supabase.from("hospital_invoices").select("id,encounter_id,total_kobo,amount_paid_kobo,status,created_at").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(500);
			setInvoices(inv || []);
			try {
				const { data: dd } = await supabase.from("hospital_diagnoses").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(1e3);
				if (dd) setDiagDetail(dd);
			} catch {}
			try {
				const { data: cn } = await supabase.from("hospital_clinical_notes").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(500);
				if (cn) setClinicalNotes(cn);
			} catch {}
			try {
				const { data: cap } = await supabase.from("hospital_nhis_captured_treatments").select("*").eq("hospital_id", hospitalId).order("captured_at", { ascending: false }).limit(500);
				if (cap && cap.length) {
					const mapped = cap.map((r) => ({
						encId: r.encounter_id,
						capturedBy: r.captured_by_name || r.captured_by || staffName,
						capturedAt: r.captured_at || r.created_at,
						notifiedToHmo: !!r.notified_to_hmo || !!r.notified_at,
						notifiedAt: r.notified_at || r.captured_at || "",
						hmoName: r.hmo_name || "",
						patientName: r.patient_name || "",
						payer: r.payer || "",
						mrn: r.mrn || "",
						enrolleeId: r.enrollee_id || "",
						total: Number(r.total_kobo || 0),
						count: Number(r.item_count || 0)
					}));
					setCapturedTreatments((prev) => {
						const merged = [...mapped, ...prev.filter((x) => !mapped.some((y) => y.encId === x.encId))];
						try {
							localStorage.setItem(capturedTreatKey, JSON.stringify(merged));
						} catch {}
						return merged;
					});
				}
			} catch {}
		} catch (e) {
			console.error(e);
		}
		setLoading(false);
	};
	(0, import_react.useEffect)(() => {
		load();
	}, [hospitalId]);
	(0, import_react.useEffect)(() => {
		if (!hospitalId) return;
		const ch = supabase.channel("nhis-vetting").on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "hospital_prescriptions"
		}, () => load()).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "hospital_diagnostic_orders"
		}, () => load()).subscribe();
		return () => {
			supabase.removeChannel(ch);
		};
	}, [hospitalId]);
	const logVettingAudit = async (kind, itemId, action, note, batch) => {
		try {
			await supabase.from("hospital_nhis_vetting_audit").insert({
				hospital_id: hospitalId,
				encounter_id: batch?.encId || null,
				patient_id: batch?.pat?.id || null,
				patient_name: batch?.pat?.full_name || "",
				item_kind: kind,
				item_id: itemId,
				action,
				note,
				vetted_by: staffName
			});
		} catch {}
	};
	const captureTreatment = async (batch) => {
		if (!batch) return;
		if (isTreatmentCaptured(batch.encId)) {
			alert(`Already captured — see Captured Treatments.`);
			return;
		}
		const hmoName = batch.pat?.hmo_name || batch.pat?.hmo_provider || (batch.payer === "nhis" ? "NHIS / NHIA" : "HMO");
		const rec = {
			encId: batch.encId,
			capturedBy: staffName,
			capturedAt: (/* @__PURE__ */ new Date()).toISOString(),
			notifiedToHmo: true,
			notifiedAt: (/* @__PURE__ */ new Date()).toISOString(),
			hmoName,
			patientName: batch.pat?.full_name || "Patient",
			payer: batch.payer,
			mrn: batch.pat?.mrn || "—",
			enrolleeId: batch.payer === "nhis" ? batch.pat?.nhis_id || "—" : batch.pat?.hmo_enrollee_id || batch.pat?.nhis_id || "—",
			total: batch.total,
			count: batch.count
		};
		const next = [rec, ...capturedTreatments];
		setCapturedTreatments(next);
		try {
			localStorage.setItem(capturedTreatKey, JSON.stringify(next));
		} catch {}
		try {
			await supabase.from("hospital_nhis_captured_treatments").insert({
				hospital_id: hospitalId,
				encounter_id: batch.encId,
				patient_id: batch.pat?.id || null,
				patient_name: rec.patientName,
				mrn: rec.mrn,
				enrollee_id: rec.enrolleeId,
				payer: rec.payer,
				hmo_name: hmoName,
				captured_by_name: staffName,
				captured_at: rec.capturedAt,
				notified_to_hmo: true,
				notified_at: rec.notifiedAt,
				total_kobo: rec.total,
				item_count: rec.count
			});
		} catch {}
		try {
			const oldRec = {
				encId: batch.encId,
				capturedBy: staffName,
				capturedAt: rec.capturedAt,
				total: rec.total,
				count: rec.count,
				patientName: rec.patientName,
				payer: rec.payer,
				mrn: rec.mrn
			};
			if (!isCaptured(batch.encId)) {
				const nl = [oldRec, ...capturedList];
				setCapturedList(nl);
				try {
					localStorage.setItem(capturedKey, JSON.stringify(nl));
				} catch {}
			}
		} catch {}
		alert(`✓ Treatment CAPTURED and NOTIFIED to ${hmoName} for ${rec.patientName}.`);
		await load();
	};
	const unCaptureTreatment = (encId) => {
		if (!confirm("Remove captured status for this treatment? It will go back to UNCATURED.")) return;
		const next = capturedTreatments.filter((c) => c.encId !== encId);
		setCapturedTreatments(next);
		try {
			localStorage.setItem(capturedTreatKey, JSON.stringify(next));
		} catch {}
		try {
			supabase.from("hospital_nhis_captured_treatments").delete().eq("hospital_id", hospitalId).eq("encounter_id", encId).then(() => {});
		} catch {}
	};
	const saveEligConfig = () => {
		try {
			localStorage.setItem("nhis_elig_api_url", eligApiUrl);
			localStorage.setItem("nhis_elig_api_key", eligApiKey);
		} catch {}
		alert("Eligibility API settings saved. When HMO/NHIS gives you the live URL + Key, paste them here and Check will use the live API.");
	};
	const checkEligibility = async () => {
		const pat = eligSelectedPat;
		if (!pat) {
			alert("Select a patient by Patient ID first.");
			return;
		}
		setEligChecking(true);
		const memberId = pat.nhis_id || pat.hmo_enrollee_id || pat.mrn || "";
		const payerName = pat.hmo_name || pat.hmo_provider || (getPayer({ payer_type: pat.payer_type }, pat) === "nhis" ? "NHIS / NHIA" : "HMO");
		let result = null;
		if (eligApiUrl.trim()) try {
			const res = await fetch(eligApiUrl.trim(), {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					...eligApiKey.trim() ? { Authorization: `Bearer ${eligApiKey.trim()}` } : {}
				},
				body: JSON.stringify({
					hospital_id: hospitalId,
					patient_id: pat.id,
					mrn: pat.mrn,
					member_id: memberId,
					nhis_id: pat.nhis_id,
					hmo_enrollee_id: pat.hmo_enrollee_id,
					payer: eligPayer,
					hmo_name: payerName,
					checked_by: staffName
				})
			});
			const j = await res.json().catch(() => ({}));
			if (res.ok) result = {
				source: "HMO/NHIS API (LIVE)",
				status: String(j.status || j.eligibility || j.eligible || "ELIGIBLE").toUpperCase(),
				apiRaw: j,
				memberId,
				payerName,
				checkedAt: (/* @__PURE__ */ new Date()).toISOString(),
				checkedBy: staffName,
				message: j.message || j.reason || "Verified via live HMO/NHIS API."
			};
		} catch (e) {
			result = {
				source: "HMO/NHIS API - FAILED, fallback to local check",
				status: "API ERROR",
				message: `Live API call failed: ${e.message}. Showing local check below. Connect the correct API URL / Key and try again.`,
				memberId,
				payerName,
				checkedAt: (/* @__PURE__ */ new Date()).toISOString(),
				checkedBy: staffName
			};
		}
		if (!result || result.status === "API ERROR") {
			const over = isOverAgeDependant(pat);
			const hasId = !!(pat.nhis_id || pat.hmo_enrollee_id || pat.hmo_name);
			const localStatus = over ? "NOT ELIGIBLE" : hasId ? "ELIGIBLE (LOCAL CHECK)" : "NOT ELIGIBLE - NO ID";
			const localMsg = over ? `${overAgeLabel(pat)} — NHIS CHILD dependant over 18 is NOT eligible. Spouse has no age limit.` : hasId ? `${pat.full_name} has a valid ${getPayer({ payer_type: pat.payer_type }, pat).toUpperCase()} ID on file. When the live API is connected, this page will re-verify against the HMO/NHIS system.` : "No NHIS ID / HMO Enrollee ID on file. Register the patient first.";
			const base = {
				source: result ? result.source : "LOCAL CHECK (API not connected yet)",
				status: localStatus,
				message: localMsg,
				memberId,
				payerName,
				checkedAt: (/* @__PURE__ */ new Date()).toISOString(),
				checkedBy: staffName,
				apiReady: !eligApiUrl.trim() ? "API NOT CONNECTED YET - Page is ready. Paste HMO/NHIS API URL + Key above to go live." : void 0
			};
			result = result ? {
				...result,
				fallback: base
			} : base;
		}
		setEligResult(result);
		const hist = [{
			...result,
			patientName: pat.full_name,
			patientId: pat.id,
			mrn: pat.mrn
		}, ...eligHistory].slice(0, 50);
		setEligHistory(hist);
		try {
			localStorage.setItem("nhis_elig_history", JSON.stringify(hist));
		} catch {}
		try {
			await supabase.from("hospital_nhis_eligibility_checks").insert({
				hospital_id: hospitalId,
				patient_id: pat.id,
				patient_name: pat.full_name,
				mrn: pat.mrn,
				member_id: memberId,
				payer: eligPayer,
				hmo_name: payerName,
				status: result.status,
				source: result.source,
				message: result.message,
				checked_by: staffName
			});
		} catch {}
		setEligChecking(false);
	};
	const isVetted = (r) => ["approved", "rejected"].includes(String(r.nhis_vetting_status || "").toLowerCase());
	const pendingRx = (0, import_react.useMemo)(() => rx.filter((r) => {
		const enc = encMap[r.encounter_id];
		if (!isInNhisDesk(r, enc?.patient || patMap[enc?.hospital_patient_id], "PHARMACY")) return false;
		let needsVet = false;
		try {
			needsVet = !!needsPharmacyVetting(r);
		} catch {
			needsVet = false;
		}
		return !isVetted(r) && (needsVet || r.release_status === "awaiting_vetting" || r.status === "pending_nhis_approval");
	}), [
		rx,
		encMap,
		patMap
	]);
	const pendingDiag = (0, import_react.useMemo)(() => diag.filter((d) => {
		if (!isInNhisDesk(d, patMap[d.hospital_patient_id] || patMap[d.patient_id] || encMap[d.encounter_id]?.patient, "DIAGNOSTIC")) return false;
		return !isVetted(d) && [
			"requested",
			"pending_vetting",
			"pending",
			"pending_nhis_approval",
			"awaiting_vetting"
		].includes(String(d.status || "").toLowerCase());
	}), [
		diag,
		patMap,
		encMap
	]);
	const pendingAll = (0, import_react.useMemo)(() => [...pendingRx.map((r) => ({
		...r,
		_kind: "PHARMACY",
		_dept: "PHARMACY",
		_service: r.medication || r.drug_description
	})), ...pendingDiag.map((d) => {
		const pat = patMap[d.hospital_patient_id] || patMap[d.patient_id] || encMap[d.encounter_id]?.patient;
		return {
			...d,
			_kind: "DIAGNOSTIC",
			_dept: deptForDiag(d),
			_service: Array.isArray(d.tests) ? d.tests.join(", ") : d.tests || d.test_name || d.service || "Diagnostic",
			_patient: pat
		};
	})], [
		pendingRx,
		pendingDiag,
		patMap,
		encMap
	]);
	const filtered = filterDept === "ALL" ? pendingAll : pendingAll.filter((r) => r._dept === filterDept);
	const batches = (0, import_react.useMemo)(() => {
		return [.../* @__PURE__ */ new Set([...rx.map((r) => r.encounter_id), ...diag.map((d) => d.encounter_id)])].filter(Boolean).map((encId) => {
			const enc = encMap[encId];
			const pat = enc?.patient || patMap[enc?.hospital_patient_id];
			const itemsRx = rx.filter((r) => r.encounter_id === encId).map(normRx);
			const itemsDiag = diag.filter((d) => d.encounter_id === encId).map(normDiag);
			let payer = "private";
			for (const r of [...rx, ...diag.filter((d) => d.encounter_id === encId)]) {
				const pp = getPayer(r, pat);
				if (pp === "hmo" || pp === "nhis") {
					payer = pp;
					break;
				}
			}
			if (payer === "private" && pat && !String(pat.payer_type || "").trim()) {
				const h = String(pat.hmo_name || pat.hmo_provider || "").toLowerCase();
				if (h.includes("nhis") || h.includes("nhia")) payer = "nhis";
				else if (h && h !== "private") payer = "hmo";
				else if (pat.hmo_enrollee_id) payer = "hmo";
				else if (pat.nhis_id) payer = "nhis";
			}
			if (payer !== "nhis" && payer !== "hmo") return null;
			const total = itemsRx.reduce((tt, r) => tt + Number(r.price_kobo || 0) * (Number(r.total_qty) || 1), 0);
			const due = itemsRx.reduce((tt, r) => tt + (r.amount_due_kobo || 0), 0);
			const approved = [...itemsRx, ...itemsDiag].filter((r) => String(r.nhis_vetting_status || "").toLowerCase() === "approved" || r.status === "dispensed").length;
			const pending = [...itemsRx, ...itemsDiag].filter((r) => !isVetted(r) && [
				"pending_vetting",
				"pending_nhis_approval",
				"requested",
				"pending",
				"awaiting_vetting"
			].includes(String(r.status || ""))).length;
			const rejected = [...itemsRx, ...itemsDiag].filter((r) => String(r.nhis_vetting_status || "").toLowerCase() === "rejected").length;
			const dispensed = itemsRx.filter((r) => r.dispensed).length;
			const diagnosesForEnc = diagDetail.filter((x) => x.encounter_id === encId || x.hospital_encounter_id === encId);
			const notesForEnc = clinicalNotes.filter((x) => x.encounter_id === encId);
			return {
				encId,
				enc,
				pat,
				itemsRx,
				itemsDiag,
				payer,
				total,
				due,
				approved,
				pending,
				rejected,
				dispensed,
				count: itemsRx.length + itemsDiag.length,
				created_at: enc?.created_at || itemsRx[0]?.created_at || itemsDiag[0]?.created_at || "",
				diagnosesForEnc,
				notesForEnc,
				dispensedRx: itemsRx.filter((r) => r.dispensed)
			};
		}).filter(Boolean).filter((b) => {
			if (payerFilter !== "ALL" && b.payer.toUpperCase() !== payerFilter) return false;
			if (statusFilter === "APPROVED" && b.approved === 0) return false;
			if (statusFilter === "PENDING" && b.pending === 0) return false;
			if (statusFilter === "REJECTED" && b.rejected === 0) return false;
			if (!inDateRange(b.created_at)) return false;
			if (!searchText) return true;
			return `${b.pat?.full_name || ""} ${b.pat?.mrn || ""} ${b.pat?.nhis_id || ""}`.toLowerCase().includes(searchText.toLowerCase());
		}).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
	}, [
		rx,
		diag,
		encMap,
		patMap,
		payerFilter,
		statusFilter,
		searchText,
		dateFrom,
		dateTo,
		dateFilterOn,
		diagDetail,
		clinicalNotes
	]);
	const selectedBatch = (0, import_react.useMemo)(() => batches.find((b) => b.encId === selectedEncounterId) || null, [batches, selectedEncounterId]);
	const selectedInvoices = (0, import_react.useMemo)(() => selectedEncounterId ? invoices.filter((i) => i.encounter_id === selectedEncounterId) : [], [invoices, selectedEncounterId]);
	const treatmentsAll = (0, import_react.useMemo)(() => {
		const seenEncIds = /* @__PURE__ */ new Set();
		Object.values(encMap).forEach((e) => {
			const pat = e?.patient || patMap[e?.hospital_patient_id];
			const payer = pat ? getPayer({ payer_type: pat.payer_type }, pat) : "private";
			if ((payer === "nhis" || payer === "hmo") && (e?.diagnosis || e?.chief_complaint || e?.stage)) seenEncIds.add(e.id);
		});
		rx.forEach((r) => {
			if (r.encounter_id) seenEncIds.add(r.encounter_id);
		});
		diag.forEach((d) => {
			if (d.encounter_id) seenEncIds.add(d.encounter_id);
		});
		return [...seenEncIds].map((encId) => {
			const base = batches.find((b) => b.encId === encId);
			if (base) return base;
			const enc = encMap[encId];
			const pat = enc?.patient || patMap[enc?.hospital_patient_id];
			if (!pat) return null;
			const payer = getPayer({ payer_type: pat.payer_type }, pat);
			if (payer !== "nhis" && payer !== "hmo") return null;
			return {
				encId,
				enc,
				pat,
				itemsRx: [],
				itemsDiag: [],
				payer,
				total: 0,
				due: 0,
				approved: 0,
				pending: 0,
				rejected: 0,
				dispensed: 0,
				count: 0,
				created_at: enc?.created_at || "",
				diagnosesForEnc: diagDetail.filter((x) => x.encounter_id === encId),
				notesForEnc: clinicalNotes.filter((x) => x.encounter_id === encId),
				dispensedRx: []
			};
		}).filter(Boolean).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
	}, [
		encMap,
		patMap,
		rx,
		diag,
		batches,
		diagDetail,
		clinicalNotes
	]);
	const treatmentsFiltered = (0, import_react.useMemo)(() => {
		return treatmentsAll.filter((b) => {
			if (treatHmo) {
				if (treatHmo === "NHIS / NHIA") {
					if (b.payer !== "nhis") return false;
				} else if (String(b.pat?.hmo_name || b.pat?.hmo_provider || "") !== treatHmo) return false;
			}
			if (treatPayer !== "ALL" && b.payer.toUpperCase() !== treatPayer) return false;
			const cap = isTreatmentCaptured(b.encId);
			if (treatCapture === "CAPTURED" && !cap) return false;
			if (treatCapture === "UNCAPTURED" && cap) return false;
			if (!inDateRange(b.created_at)) return false;
			if (!treatSearch) return true;
			const q = treatSearch.toLowerCase();
			return `${b.pat?.full_name || ""} ${b.pat?.mrn || ""} ${b.pat?.nhis_id || ""} ${b.pat?.hmo_enrollee_id || ""} ${b.pat?.hmo_name || ""} ${b.enc?.diagnosis || ""}`.toLowerCase().includes(q);
		});
	}, [
		treatmentsAll,
		treatPayer,
		treatCapture,
		treatSearch,
		dateFrom,
		dateTo,
		dateFilterOn,
		capturedTreatments,
		treatHmo
	]);
	const treatTotalPages = Math.max(1, Math.ceil(treatmentsFiltered.length / TREAT_PAGE_SIZE));
	const treatPageSafe = Math.min(treatPage, treatTotalPages);
	const treatPageRows = treatmentsFiltered.slice((treatPageSafe - 1) * TREAT_PAGE_SIZE, treatPageSafe * TREAT_PAGE_SIZE);
	const treatCapturedCount = treatmentsAll.filter((b) => isTreatmentCaptured(b.encId)).length;
	const treatUncapturedCount = treatmentsAll.length - treatCapturedCount;
	const history = (0, import_react.useMemo)(() => {
		return [...rx.map((r) => {
			const enc = encMap[r.encounter_id];
			const pat = enc?.patient || patMap[enc?.hospital_patient_id];
			return {
				id: "rx-" + r.id,
				kind: "PHARMACY",
				rx: r,
				diag: null,
				enc,
				pat,
				payer: getPayer(r, pat),
				created_at: r.created_at,
				label: r.medication || r.drug_description,
				status: r.status === "dispensed" ? "DISPENSED" : String(r.nhis_vetting_status || "").toLowerCase() === "approved" ? "APPROVED" : String(r.nhis_vetting_status || "").toLowerCase() === "rejected" ? "REJECTED" : "PENDING"
			};
		}), ...diag.map((d) => {
			const pat = patMap[d.hospital_patient_id] || patMap[d.patient_id] || encMap[d.encounter_id]?.patient;
			return {
				id: "diag-" + d.id,
				kind: "DIAGNOSTIC",
				rx: null,
				diag: d,
				enc: encMap[d.encounter_id],
				pat,
				payer: getPayer(d, pat),
				created_at: d.created_at,
				label: Array.isArray(d.tests) ? d.tests.join(", ") : d.tests || d.test_name || d.service || "Diagnostic",
				status: String(d.nhis_vetting_status || "").toLowerCase() === "approved" ? "APPROVED" : String(d.nhis_vetting_status || "").toLowerCase() === "rejected" ? "REJECTED" : "PENDING"
			};
		})].filter((h) => h.payer === "nhis" || h.payer === "hmo").filter((h) => h.status === "APPROVED" || h.status === "REJECTED" || h.status === "DISPENSED").sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
	}, [
		rx,
		diag,
		encMap,
		patMap
	]);
	const historyGrouped = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		for (const h of history) {
			const encId = h.enc?.id || h.rx?.encounter_id || h.diag?.encounter_id || "unknown";
			if (!map.has(encId)) {
				const batch = batches.find((b) => b.encId === encId);
				map.set(encId, {
					encId,
					pat: h.pat,
					payer: h.payer,
					created_at: h.created_at,
					enc: h.enc,
					items: [],
					batch
				});
			}
			map.get(encId).items.push(h);
		}
		return [...map.values()].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
	}, [history, batches]);
	const capturedFiltered = (0, import_react.useMemo)(() => capturedList.filter((c) => {
		if (!inDateRange(c.capturedAt)) return false;
		if (payerFilter !== "ALL" && c.payer.toUpperCase() !== payerFilter) return false;
		if (!searchText) return true;
		return `${c.patientName} ${c.mrn}`.toLowerCase().includes(searchText.toLowerCase());
	}), [
		capturedList,
		dateFrom,
		dateTo,
		dateFilterOn,
		payerFilter,
		searchText
	]);
	const getDepCount = (principalId) => {
		if (!principalId) return 0;
		return Object.values(patMap).filter((x) => x?.id && x.id !== principalId && (x.principal_id === principalId || x.principal_patient_id === principalId || x.parent_patient_id === principalId)).length;
	};
	const frontDeskPatients = (0, import_react.useMemo)(() => {
		const nhisHmo = Object.values(patMap).filter((p) => {
			if (!p?.id) return false;
			if (isSentToVitals(p.id)) return false;
			const h = String(p.hmo_name || p.hmo_provider || "").toLowerCase();
			return p.nhis_id || p.hmo_enrollee_id || h.includes("nhis") || h.includes("nhia") || h && h !== "private";
		});
		const isDep = (p) => p.is_dependant === true || !!p.principal_id || !!p.principal_patient_id || !!p.parent_patient_id;
		let base = nhisHmo;
		if (frontDeskView === "principals") base = nhisHmo.filter((p) => !isDep(p));
		if (frontDeskView === "dependants") base = nhisHmo.filter((p) => isDep(p));
		if (!frontDeskSearch) return base.slice(0, 20);
		const q = frontDeskSearch.toLowerCase();
		return base.filter((p) => `${p.full_name || ""} ${p.mrn || ""} ${p.nhis_id || ""} ${p.hmo_enrollee_id || ""} ${p.hmo_name || ""} ${p.phone || ""}`.toLowerCase().includes(q)).slice(0, 30);
	}, [
		patMap,
		frontDeskSearch,
		frontDeskView,
		sentVitalsIds
	]);
	const frontDeskSelectedPat = (0, import_react.useMemo)(() => frontDeskSelectedPatId ? patMap[frontDeskSelectedPatId] || Object.values(patMap).find((p) => p.id === frontDeskSelectedPatId || p.mrn === frontDeskSelectedPatId) : null, [patMap, frontDeskSelectedPatId]);
	const frontDeskSelectedPayer = frontDeskSelectedPat ? getPayer({ payer_type: frontDeskSelectedPat.payer_type }, frontDeskSelectedPat) : "private";
	const frontDeskDependants = (0, import_react.useMemo)(() => {
		if (!frontDeskSelectedPat) return [];
		const principalId = frontDeskSelectedPat.is_dependant ? frontDeskSelectedPat.principal_id || frontDeskSelectedPat.principal_patient_id || frontDeskSelectedPat.parent_patient_id : frontDeskSelectedPat.id;
		if (!principalId) return [];
		return Object.values(patMap).filter((p) => p?.id && !isSentToVitals(p.id) && (p.principal_id === principalId || p.principal_patient_id === principalId || p.parent_patient_id === principalId));
	}, [
		patMap,
		frontDeskSelectedPat,
		sentVitalsIds
	]);
	const frontDeskPrincipal = (0, import_react.useMemo)(() => {
		if (!frontDeskSelectedPat) return null;
		if (!frontDeskSelectedPat.is_dependant && !frontDeskSelectedPat.principal_id) return frontDeskSelectedPat;
		const pid = frontDeskSelectedPat.principal_id || frontDeskSelectedPat.principal_patient_id || frontDeskSelectedPat.parent_patient_id;
		return patMap[pid] || frontDeskSelectedPat;
	}, [patMap, frontDeskSelectedPat]);
	const todaysArrivals = (0, import_react.useMemo)(() => batches.filter((b) => String(b.created_at || "").slice(0, 10) === todayStr), [batches, todayStr]);
	const eligPatients = (0, import_react.useMemo)(() => {
		const nhisHmo = Object.values(patMap).filter((p) => p?.id && (p.nhis_id || p.hmo_enrollee_id || String(p.hmo_name || p.hmo_provider || "").toLowerCase().includes("nhis") || String(p.hmo_name || p.hmo_provider || "").toLowerCase().includes("nhia") || p.hmo_name && p.hmo_name !== "private"));
		if (!eligSearch) return nhisHmo.slice(0, 30);
		const q = eligSearch.toLowerCase();
		return nhisHmo.filter((p) => `${p.full_name || ""} ${p.mrn || ""} ${p.nhis_id || ""} ${p.hmo_enrollee_id || ""} ${p.hmo_name || ""} ${p.phone || ""}`.toLowerCase().includes(q)).slice(0, 50);
	}, [patMap, eligSearch]);
	const eligSelectedPat = (0, import_react.useMemo)(() => eligSelectedPatId ? patMap[eligSelectedPatId] || Object.values(patMap).find((p) => p.id === eligSelectedPatId || p.mrn === eligSelectedPatId || p.nhis_id === eligSelectedPatId || p.hmo_enrollee_id === eligSelectedPatId) : null, [patMap, eligSelectedPatId]);
	const hmoStats = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		Object.values(patMap).forEach((p) => {
			if (!p?.id) return;
			const payer = getPayer({ payer_type: p.payer_type }, p);
			if (payer !== "nhis" && payer !== "hmo") return;
			const name = payer === "nhis" ? "NHIS / NHIA" : String(p.hmo_name || p.hmo_provider || "HMO").trim() || "HMO";
			const cur = map.get(name) || {
				name,
				patients: 0,
				visits: 0,
				captured: 0
			};
			cur.patients += 1;
			map.set(name, cur);
		});
		treatmentsAll.forEach((b) => {
			const name = b.payer === "nhis" ? "NHIS / NHIA" : String(b.pat?.hmo_name || b.pat?.hmo_provider || "HMO").trim() || "HMO";
			const cur = map.get(name) || {
				name,
				patients: 0,
				visits: 0,
				captured: 0
			};
			cur.visits += 1;
			if (isTreatmentCaptured(b.encId)) cur.captured += 1;
			map.set(name, cur);
		});
		return [...map.values()].sort((a, b) => b.patients - a.patients);
	}, [
		patMap,
		treatmentsAll,
		capturedTreatments
	]);
	const hmoStatsFiltered = (0, import_react.useMemo)(() => hmoStats.filter((h) => !hmoSearch || h.name.toLowerCase().includes(hmoSearch.toLowerCase())), [hmoStats, hmoSearch]);
	const claimsUnified = (0, import_react.useMemo)(() => {
		const fromTreat = capturedTreatments.map((c) => ({
			encId: c.encId,
			patientName: c.patientName,
			mrn: c.mrn,
			payer: c.payer,
			hmoName: c.hmoName,
			total: c.total,
			count: c.count,
			capturedAt: c.capturedAt,
			capturedBy: c.capturedBy,
			source: "Treatment"
		}));
		const fromBills = capturedList.filter((x) => !capturedTreatments.some((y) => y.encId === x.encId)).map((c) => ({
			encId: c.encId,
			patientName: c.patientName,
			mrn: c.mrn,
			payer: c.payer,
			hmoName: "",
			total: c.total,
			count: c.count,
			capturedAt: c.capturedAt,
			capturedBy: c.capturedBy,
			source: "Bill"
		}));
		return [...fromTreat, ...fromBills].filter((c) => {
			if (claimsPayer !== "ALL" && c.payer.toUpperCase() !== claimsPayer) return false;
			if (!inDateRange(c.capturedAt)) return false;
			if (!claimsSearch) return true;
			return `${c.patientName} ${c.mrn} ${c.hmoName}`.toLowerCase().includes(claimsSearch.toLowerCase());
		}).sort((a, b) => new Date(b.capturedAt).getTime() - new Date(a.capturedAt).getTime());
	}, [
		capturedTreatments,
		capturedList,
		claimsPayer,
		claimsSearch,
		dateFrom,
		dateTo,
		dateFilterOn
	]);
	const claimsTotal = claimsUnified.reduce((t, c) => t + Number(c.total || 0), 0);
	const copayRows = (0, import_react.useMemo)(() => {
		return batches.filter((b) => {
			if (reportPayer !== "ALL" && b.payer.toUpperCase() !== reportPayer) return false;
			if (!inDateRange(b.created_at)) return false;
			if (!copaySearch) return true;
			return `${b.pat?.full_name || ""} ${b.pat?.mrn || ""}`.toLowerCase().includes(copaySearch.toLowerCase());
		}).map((b) => ({
			batch: b,
			copay: copayForBatch(b)
		}));
	}, [
		batches,
		reportPayer,
		copaySearch,
		dateFrom,
		dateTo,
		dateFilterOn
	]);
	const copayTotals = copayRows.reduce((acc, r) => {
		acc.drugTotal += r.copay.drugTotal;
		acc.copay += r.copay.copay;
		acc.hmoPays += r.copay.hmoPays;
		return acc;
	}, {
		drugTotal: 0,
		copay: 0,
		hmoPays: 0
	});
	const reportTotals = (0, import_react.useMemo)(() => ({
		visits: batches.length,
		pending: pendingAll.length,
		approved: history.filter((h) => h.status === "APPROVED" || h.status === "DISPENSED").length,
		rejected: history.filter((h) => h.status === "REJECTED").length,
		captured: treatCapturedCount,
		capturedValue: capturedTreatments.reduce((t, c) => t + Number(c.total || 0), 0),
		copayDue: copayTotals.copay,
		drugTotal: copayTotals.drugTotal
	}), [
		batches,
		pendingAll,
		history,
		treatCapturedCount,
		capturedTreatments,
		copayTotals
	]);
	const [expandedBulkId, setExpandedBulkId] = (0, import_react.useState)(null);
	const [bulkSearch, setBulkSearch] = (0, import_react.useState)("");
	const [preauthRows, setPreauthRows] = (0, import_react.useState)([]);
	const [referralRows, setReferralRows] = (0, import_react.useState)([]);
	const [claimRows, setClaimRows] = (0, import_react.useState)([]);
	const [tariffRows, setTariffRows] = (0, import_react.useState)([]);
	const [tariffSearch, setTariffSearch] = (0, import_react.useState)("");
	const [tariffNote, setTariffNote] = (0, import_react.useState)("");
	const [extraBusy, setExtraBusy] = (0, import_react.useState)(null);
	const [preauthForm, setPreauthForm] = (0, import_react.useState)({
		patient_id: "",
		service_name: "",
		category: "Admission",
		total_price: "",
		reason: ""
	});
	const [referralForm, setReferralForm] = (0, import_react.useState)({
		patient_id: "",
		direction: "OUT",
		to_facility: "",
		reason: "",
		diagnosis: ""
	});
	const bulkGroups = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		for (const r of filtered) {
			const encId = r.encounter_id || "no-encounter";
			if (!map.has(encId)) {
				const enc = encMap[encId];
				const pat = r._patient || enc?.patient || patMap[enc?.hospital_patient_id];
				map.set(encId, {
					encId,
					enc,
					pat,
					payer: getPayer(r, pat),
					items: [],
					created_at: r.created_at || enc?.created_at || ""
				});
			}
			map.get(encId).items.push(r);
		}
		let groups = [...map.values()];
		if (bulkSearch) {
			const q = bulkSearch.toLowerCase();
			groups = groups.filter((g) => ((g.pat?.full_name || "") + " " + (g.pat?.mrn || "") + " " + (g.enc?.diagnosis || "")).toLowerCase().includes(q));
		}
		return groups.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
	}, [
		filtered,
		encMap,
		patMap,
		bulkSearch
	]);
	const loadNhisExtras = async () => {
		if (!hospitalId) return;
		try {
			const r = await supabase.from("hmo_approval_requests").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(300);
			if (!r.error) setPreauthRows(r.data || []);
		} catch {}
		try {
			const r = await supabase.from("hospital_nhis_referrals").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(300);
			if (!r.error) setReferralRows(r.data || []);
		} catch {}
		try {
			const r = await supabase.from("hmo_claims").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(300);
			if (!r.error) setClaimRows(r.data || []);
		} catch {}
	};
	(0, import_react.useEffect)(() => {
		loadNhisExtras();
	}, [hospitalId]);
	const approveBulkGroup = async (g) => {
		if (!g?.items?.length) return;
		setExtraBusy("bulk-" + g.encId);
		let pharmacy = 0, lab = 0, radio = 0, failed = 0;
		for (const r of g.items) if (r._kind === "PHARMACY" ? await vetRx(r.id, "approve", "Approved by NHIS Desk - bulk per patient") : await vetDiag(r.id, "approve", "Approved by NHIS Desk - bulk per patient")) failed++;
		else {
			if (r._dept === "PHARMACY") pharmacy++;
			else if (r._dept === "RADIOLOGY") radio++;
			else lab++;
			await logVettingAudit(r._kind, r.id, "approve", "Approved by NHIS Desk - bulk per patient", {
				encId: g.encId,
				pat: g.pat
			});
		}
		setExtraBusy(null);
		await load();
		const parts = [];
		if (pharmacy) parts.push(pharmacy + " -> Pharmacy");
		if (lab) parts.push(lab + " -> Lab");
		if (radio) parts.push(radio + " -> Radiology");
		alert(parts.length ? "Approved for " + (g.pat?.full_name || "patient") + " — sent to departments, NOT back to Doctor: " + parts.join(", ") + (failed ? " (" + failed + " failed)" : "") : "Nothing was approved. Check the items below.");
	};
	const sendCopayToCashier = async (b) => {
		if (!b) return;
		const cp = copayForBatch(b);
		if (cp.copay <= 0) {
			alert(b.payer === "hmo" ? "HMO patient pays N0 — no copay invoice needed." : "No drug copay due for this visit (NHIS copay is 10% of drugs only; labs/scans are N0).");
			return;
		}
		setExtraBusy("copay-" + b.encId);
		try {
			const existing = await supabase.from("hospital_invoices").select("id,total_kobo,status").eq("hospital_id", hospitalId).eq("encounter_id", b.encId).eq("invoice_kind", "nhis_copay").limit(1).maybeSingle();
			if (!existing.error && existing.data?.id) {
				setExtraBusy(null);
				alert("Copay invoice already sent to Cashier for " + (b.pat?.full_name || "patient") + ": " + naira(existing.data.total_kobo) + " (" + existing.data.status + "). No duplicate created.");
				return;
			}
			let inv = await supabase.from("hospital_invoices").insert({
				hospital_id: hospitalId,
				encounter_id: b.encId,
				status: "pending",
				total_kobo: cp.copay,
				amount_paid_kobo: 0,
				payer_type: b.payer,
				nhis_covered_kobo: cp.hmoPays,
				invoice_kind: "nhis_copay"
			}).select("id").single();
			if (inv.error) inv = await supabase.from("hospital_invoices").insert({
				hospital_id: hospitalId,
				encounter_id: b.encId,
				status: "pending",
				total_kobo: cp.copay,
				amount_paid_kobo: 0
			}).select("id").single();
			if (inv.error) throw inv.error;
			try {
				await supabase.from("hospital_invoice_items").insert({
					hospital_id: hospitalId,
					invoice_id: inv.data.id,
					description: "NHIS 10% drug copay — " + (b.pat?.full_name || "Patient") + " (" + (b.pat?.mrn || "") + ")",
					category: "nhis_copay",
					quantity: 1,
					unit_price_kobo: cp.copay
				});
			} catch {}
			await load();
			if (confirm("Copay invoice sent to Cashier: " + naira(cp.copay) + " for " + (b.pat?.full_name || "patient") + ". Open Cashier now?")) navigate({ to: "/hospital-cashier" });
		} catch (e) {
			alert("Could not send copay to Cashier: " + (e.message || e));
		}
		setExtraBusy(null);
	};
	const submitClaimToHmo = async (b) => {
		if (!b) return;
		setExtraBusy("claim-" + b.encId);
		try {
			const existing = await supabase.from("hmo_claims").select("id,status").eq("hospital_id", hospitalId).ilike("notes", "%" + b.encId + "%").limit(1).maybeSingle();
			if (!existing.error && existing.data?.id) {
				setExtraBusy(null);
				alert("Claim already submitted for " + (b.pat?.full_name || "patient") + " — status: " + existing.data.status + ". Track it on the Workflow Board.");
				return;
			}
			const payload = {
				hospital_id: hospitalId,
				encounter_id: b.encId,
				patient_name: b.pat?.full_name || "",
				payer: b.payer,
				hmo_provider: b.pat?.hmo_name || b.pat?.hmo_provider || (b.payer === "nhis" ? "NHIS / NHIA" : "HMO"),
				member_number: b.payer === "nhis" ? b.pat?.nhis_id || b.pat?.mrn || "" : b.pat?.hmo_enrollee_id || b.pat?.mrn || "",
				amount_ngn: Math.round(Number(b.total || 0)) / 100,
				status: "submitted",
				diagnosis_code: b.enc?.diagnosis_code || "",
				notes: "NHIS Desk claim | encounter " + b.encId + " | " + (b.pat?.full_name || "") + " | " + (b.enc?.diagnosis || "") + " | submitted by " + staffName
			};
			let r = await supabase.from("hmo_claims").insert(payload).select("id").single();
			if (r.error) {
				const { encounter_id, patient_name, payer, ...minimal } = payload;
				r = await supabase.from("hmo_claims").insert(minimal).select("id").single();
			}
			if (r.error) throw r.error;
			await loadNhisExtras();
			alert("Claim SUBMITTED to " + payload.hmo_provider + " for " + (b.pat?.full_name || "patient") + ": " + naira(b.total) + ". Track Queried / Approved / Paid on the Workflow Board.");
		} catch (e) {
			alert("Could not submit claim: " + (e.message || e) + " — run hospital-nhis-desk-WORKFLOW-INTEGRATIONS-RUN-THIS.sql, then try again.");
		}
		setExtraBusy(null);
	};
	const updateClaimStatus = async (row, status) => {
		let note = row.notes || "";
		if (status === "queried" || status === "rejected") {
			const q = prompt("Reason / query from HMO?", "");
			if (q === null) return;
			note = note + " | " + status.toUpperCase() + ": " + q;
		}
		const r = await supabase.from("hmo_claims").update({
			status,
			notes: note
		}).eq("id", row.id);
		if (r.error) {
			alert(r.error.message);
			return;
		}
		await loadNhisExtras();
	};
	const createPreauth = async () => {
		const pat = patMap[preauthForm.patient_id];
		if (!pat) {
			alert("Select a patient first.");
			return;
		}
		if (!preauthForm.service_name.trim()) {
			alert("Enter the service needing approval (e.g. Admission, Caesarean Section, CT Scan).");
			return;
		}
		const payer = getPayer({ payer_type: pat.payer_type }, pat);
		const total = Number(preauthForm.total_price || 0);
		const patientToPay = payer === "nhis" && ["Pharmacy", "Drugs"].includes(preauthForm.category) ? Math.round(total * .1) : 0;
		setExtraBusy("preauth-create");
		const payload = {
			hospital_id: hospitalId,
			patient_id: pat.id,
			patient_name: pat.full_name,
			payer,
			hmo_id: pat.nhis_id || pat.hmo_enrollee_id || "",
			hmo_name: pat.hmo_name || pat.hmo_provider || (payer === "nhis" ? "NHIS / NHIA" : "HMO"),
			service_name: preauthForm.service_name.trim(),
			category: preauthForm.category,
			total_price: total,
			patient_to_pay: patientToPay,
			status: "pending",
			reason: preauthForm.reason.trim()
		};
		let r = await supabase.from("hmo_approval_requests").insert(payload).select("id").single();
		if (r.error) {
			const { payer: _p, ...minimal } = payload;
			r = await supabase.from("hmo_approval_requests").insert(minimal).select("id").single();
		}
		setExtraBusy(null);
		if (r.error) {
			alert("Could not save pre-authorization: " + r.error.message + " — run hospital-nhis-desk-WORKFLOW-INTEGRATIONS-RUN-THIS.sql");
			return;
		}
		setPreauthForm({
			patient_id: "",
			service_name: "",
			category: "Admission",
			total_price: "",
			reason: ""
		});
		await loadNhisExtras();
		alert("Pre-authorization request saved for " + pat.full_name + " — " + payload.service_name + ". Mark it Approved when " + payload.hmo_name + " approves, before the service is done.");
	};
	const decidePreauth = async (row, status) => {
		let reason = row.reason || "";
		if (status !== "approved") {
			const q = prompt("Reason?", reason);
			if (q === null) return;
			reason = q;
		}
		let r = await supabase.from("hmo_approval_requests").update({
			status,
			reason,
			decided_by: staffName,
			decided_at: (/* @__PURE__ */ new Date()).toISOString()
		}).eq("id", row.id);
		if (r.error) r = await supabase.from("hmo_approval_requests").update({
			status,
			reason
		}).eq("id", row.id);
		if (r.error) {
			alert(r.error.message);
			return;
		}
		await loadNhisExtras();
	};
	const createReferral = async () => {
		const pat = patMap[referralForm.patient_id];
		if (!pat) {
			alert("Select a patient first.");
			return;
		}
		if (!referralForm.to_facility.trim() || !referralForm.reason.trim()) {
			alert("Enter facility and reason for referral.");
			return;
		}
		const payer = getPayer({ payer_type: pat.payer_type }, pat);
		setExtraBusy("referral-create");
		const r = await supabase.from("hospital_nhis_referrals").insert({
			hospital_id: hospitalId,
			patient_id: pat.id,
			patient_name: pat.full_name,
			mrn: pat.mrn || "",
			enrollee_id: pat.nhis_id || pat.hmo_enrollee_id || "",
			payer,
			hmo_name: pat.hmo_name || pat.hmo_provider || (payer === "nhis" ? "NHIS / NHIA" : "HMO"),
			direction: referralForm.direction,
			to_facility: referralForm.to_facility.trim(),
			reason: referralForm.reason.trim(),
			diagnosis: referralForm.diagnosis.trim(),
			status: "pending",
			created_by: staffName
		}).select("id").single();
		setExtraBusy(null);
		if (r.error) {
			alert("Could not save referral: " + r.error.message + " — run hospital-nhis-desk-WORKFLOW-INTEGRATIONS-RUN-THIS.sql first.");
			return;
		}
		setReferralForm({
			patient_id: "",
			direction: "OUT",
			to_facility: "",
			reason: "",
			diagnosis: ""
		});
		await loadNhisExtras();
		alert("Referral saved for " + pat.full_name + ". Print it from the list below.");
	};
	const updateReferralStatus = async (row, status) => {
		const r = await supabase.from("hospital_nhis_referrals").update({ status }).eq("id", row.id);
		if (r.error) {
			alert(r.error.message);
			return;
		}
		await loadNhisExtras();
	};
	const searchTariff = async () => {
		const q = tariffSearch.trim();
		if (q.length < 3) {
			alert("Type at least 3 letters, e.g. amo, par, full, ultra.");
			return;
		}
		setExtraBusy("tariff");
		setTariffNote("");
		const cols = "id,service_name,code,category,nhis_price,private_price,copay_percent,is_nhis_covered,requires_approval";
		let r = await supabase.from("hospital_nhis_price_list").select(cols).eq("hospital_id", hospitalId).ilike("service_name", "%" + q + "%").limit(50);
		if (r.error || !(r.data || []).length) {
			const r2 = await supabase.from("hospital_nhis_price_list").select(cols).ilike("service_name", "%" + q + "%").limit(50);
			if (!r2.error && (r2.data || []).length) {
				r = r2;
				setTariffNote("Showing tariff rows from the uploaded price list (none were tagged to this hospital id).");
			}
		}
		setExtraBusy(null);
		if (r.error) {
			alert("Tariff check failed: " + r.error.message);
			return;
		}
		setTariffRows(r.data || []);
		if (!(r.data || []).length) setTariffNote("Not found in the NHIS price list — treat as NOT covered until NHIS/HMO confirms. Do not approve it as covered.");
	};
	const isMissingFn = (msg) => msg.toLowerCase().includes("function") || msg.toLowerCase().includes("does not exist") || msg.toLowerCase().includes("could not find");
	async function tryRpcs(calls) {
		let lastErr = null;
		for (const c of calls) {
			const { error } = await supabase.rpc(c.fn, c.params);
			if (!error) return null;
			lastErr = error;
			if (!isMissingFn(String(error?.message || ""))) return error;
		}
		return lastErr;
	}
	async function vetRx(id, action, note) {
		const rpcErr = await tryRpcs([{
			fn: "hms_vet_prescription",
			params: {
				_prescription_id: id,
				_hospital_id: hospitalId,
				_action: action,
				_note: note,
				_reason: note
			}
		}]);
		if (rpcErr && !isMissingFn(String(rpcErr?.message || ""))) return rpcErr;
		const row = rx.find((x) => x.id === id) || null;
		const enc = row ? encMap[row.encounter_id] : null;
		const pat = enc?.patient || (row ? patMap[row.hospital_patient_id || enc?.hospital_patient_id] : null);
		const isHmo = getPayer(row || {}, pat) === "hmo";
		if (action === "approve") {
			const upd = {
				nhis_vetting_status: "approved",
				vetting_note: note,
				vetted_at: (/* @__PURE__ */ new Date()).toISOString(),
				status: "active",
				release_status: "vetted"
			};
			if (isHmo) upd.hmo_approval_status = "approved";
			else upd.nhis_approval_status = "approved";
			return (await supabase.from("hospital_prescriptions").update(upd).eq("id", id)).error;
		}
		const upd2 = {
			nhis_vetting_status: "rejected",
			vetting_note: note,
			vetted_at: (/* @__PURE__ */ new Date()).toISOString(),
			status: "requires_doctor_review",
			release_status: "awaiting_vetting"
		};
		if (isHmo) upd2.hmo_approval_status = "rejected";
		else upd2.nhis_approval_status = "rejected";
		return (await supabase.from("hospital_prescriptions").update(upd2).eq("id", id)).error;
	}
	async function vetDiag(id, action, note) {
		const rpcErr = await tryRpcs([{
			fn: "hms_vet_diagnostic_order",
			params: {
				_order_id: id,
				_hospital_id: hospitalId,
				_action: action,
				_note: note,
				_reason: note
			}
		}]);
		if (rpcErr && !isMissingFn(String(rpcErr?.message || ""))) return rpcErr;
		const row = diag.find((x) => x.id === id) || null;
		const pat = row ? patMap[row.hospital_patient_id || row.patient_id] || encMap[row.encounter_id]?.patient : null;
		const isHmo = getPayer(row || {}, pat) === "hmo";
		if (action === "approve") {
			const upd = {
				nhis_vetting_status: "approved",
				vetting_note: note,
				vetted_at: (/* @__PURE__ */ new Date()).toISOString(),
				status: "approved"
			};
			if (isHmo) upd.hmo_approval_status = "approved";
			else upd.nhis_approval_status = "approved";
			return (await supabase.from("hospital_diagnostic_orders").update(upd).eq("id", id)).error;
		}
		const upd2 = {
			nhis_vetting_status: "rejected",
			vetting_note: note,
			vetted_at: (/* @__PURE__ */ new Date()).toISOString(),
			status: "rejected"
		};
		if (isHmo) upd2.hmo_approval_status = "rejected";
		else upd2.nhis_approval_status = "rejected";
		return (await supabase.from("hospital_diagnostic_orders").update(upd2).eq("id", id)).error;
	}
	const approveRx = async (r) => {
		setBusy(r.id);
		const error = await vetRx(r.id, "approve", "Approved by NHIS Desk");
		if (error) alert(error.message);
		else {
			const b = batches.find((x) => x.encId === r.encounter_id);
			await logVettingAudit("PHARMACY", r.id, "approve", "Approved by NHIS Desk", b);
			await load();
			alert(`✓ Approved → PHARMACY — Sent to Pharmacy, not back to Doctor.`);
		}
		setBusy(null);
	};
	const rejectRx = async (r) => {
		const reason = prompt("Reject reason?", "Not covered by HMO");
		if (!reason) return;
		setBusy(r.id);
		const error = await vetRx(r.id, "reject", reason);
		if (error) alert(error.message);
		else {
			const b = batches.find((x) => x.encId === r.encounter_id);
			await logVettingAudit("PHARMACY", r.id, "reject", reason, b);
			await load();
		}
		setBusy(null);
	};
	const approveDiag = async (r) => {
		const dept = deptForDiag(r);
		setBusy(r.id);
		const error = await vetDiag(r.id, "approve", "Approved by NHIS Desk");
		if (error) alert(error.message);
		else {
			const b = batches.find((x) => x.encId === r.encounter_id);
			await logVettingAudit("DIAGNOSTIC", r.id, "approve", "Approved by NHIS Desk", b);
			await load();
			alert(`✓ Approved → ${dept} — Sent to ${dept === "RADIOLOGY" ? "Radiology" : "Lab"}, not back to Doctor.`);
		}
		setBusy(null);
	};
	const rejectDiag = async (r) => {
		const reason = prompt("Reject reason?", "Not covered");
		if (!reason) return;
		setBusy(r.id);
		const error = await vetDiag(r.id, "reject", reason);
		if (error) alert(error.message);
		else {
			const b = batches.find((x) => x.encId === r.encounter_id);
			await logVettingAudit("DIAGNOSTIC", r.id, "reject", reason, b);
			await load();
		}
		setBusy(null);
	};
	const approveBatch = async (batch) => {
		if (!batch) return;
		setBusy(batch.encId);
		let toPharmacy = 0;
		let toLab = 0;
		let toRadio = 0;
		for (const r of batch.itemsRx) {
			if (!isInNhisDesk(r, batch.pat, "PHARMACY")) continue;
			if (isVetted(r)) continue;
			if (!await vetRx(r.id, "approve", "Approved by NHIS Desk - batch")) {
				toPharmacy++;
				await logVettingAudit("PHARMACY", r.id, "approve", "Approved by NHIS Desk - batch", batch);
			}
		}
		for (const d of batch.itemsDiag) {
			if (!isInNhisDesk(d, batch.pat, "DIAGNOSTIC")) continue;
			if (isVetted(d)) continue;
			const dept = deptForDiag(d);
			if (!await vetDiag(d.id, "approve", "Approved by NHIS Desk - batch")) {
				if (dept === "RADIOLOGY") toRadio++;
				else toLab++;
				await logVettingAudit("DIAGNOSTIC", d.id, "approve", "Approved by NHIS Desk - batch", batch);
			}
		}
		setBusy(null);
		await load();
		const parts = [];
		if (toPharmacy) parts.push(`${toPharmacy} → Pharmacy`);
		if (toLab) parts.push(`${toLab} → Lab`);
		if (toRadio) parts.push(`${toRadio} → Radiology`);
		if (parts.length) alert(`✓ Approved — Sent to departments, NOT back to Doctor: ${parts.join(", ")}`);
		else alert("Nothing was approved — all items in this visit were already vetted, rejected, or had no pending items. Check the drug table for their status.");
	};
	const tabs = [
		["frontdesk", "🏥 Front Desk"],
		["vetting", "🔍 Vetting"],
		["dashboard", "📊 Dashboard"],
		["patients", "👥 Patients"],
		["treatments", "📋 Captured Treatments"],
		["history", "📜 History"],
		["captured", "🧾 Captured Bills"],
		["register", "➕ Register"],
		["eligibility", "✅ Eligibility"],
		["claims", "📋 Claims"],
		["hmo", "🏥 HMO List"],
		["copay", "💳 Copay"],
		["reports", "📈 Reports"],
		["workflow", "🌈 Workflow Board"],
		["preauth", "🛂 Pre-Authorization"],
		["referrals", "↔️ Referrals"],
		["tariff", "🏷️ Tariff Check"]
	];
	const counts = {
		PHARMACY: pendingAll.filter((r) => r._dept === "PHARMACY").length,
		LAB: pendingAll.filter((r) => r._dept === "LAB").length,
		RADIOLOGY: pendingAll.filter((r) => r._dept === "RADIOLOGY").length
	};
	const DateFilterBar = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-wrap gap-2 items-center bg-[#EFF6FF] border border-[#BFDBFE] rounded-xl px-3 py-2 text-xs mt-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "font-bold text-[#0F2A44]",
				children: "📅 Filter by Date:"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["From ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				type: "date",
				value: dateFrom,
				onChange: (e) => setDateFrom(e.target.value),
				className: "nhis-in-1 border rounded-lg px-2 py-1 bg-white"
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["To ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				type: "date",
				value: dateTo,
				onChange: (e) => setDateTo(e.target.value),
				className: "nhis-in-2 border rounded-lg px-2 py-1 bg-white"
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				onClick: () => {
					setDateFrom(todayStr);
					setDateTo(todayStr);
					setDateFilterOn(true);
				},
				className: "bg-white border px-3 py-1.5 rounded-full font-bold",
				children: "Today"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				onClick: () => setDateFilterOn((v) => !v),
				className: `px-3 py-1.5 rounded-full font-bold border ${dateFilterOn ? "bg-[#0056D2] text-white" : "bg-white"}`,
				children: dateFilterOn ? "✓ Date Filter ON" : "Date Filter OFF"
			})
		]
	});
	if (selectedBatch) {
		const b = selectedBatch;
		const pat = b.pat;
		const enc = b.enc;
		isCaptured(b.encId);
		const treatCap = getCapturedTreatment(b.encId);
		const isTreatCaptured = !!treatCap;
		const diagList = b.diagnosesForEnc && b.diagnosesForEnc.length ? b.diagnosesForEnc : [{
			description: enc?.diagnosis || cleanChiefComplaint(enc?.chief_complaint) || "—",
			code: enc?.diagnosis_code || "—"
		}];
		const procList = [...b.itemsDiag];
		const cp = copayForBatch(b);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "nhis-premium w-full min-h-screen bg-[#F0FDF9] p-2 sm:p-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("style", { children: NHIS_PREMIUM_CSS }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap justify-between gap-2 bg-white rounded-xl px-4 py-3 border border-[#E2E8F0] shadow-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => setSelectedEncounterId(null),
						className: "text-xs font-bold border-2 rounded-full px-4 py-2 bg-white",
						children: "← BACK TO PATIENTS"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2 flex-wrap",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-xs font-bold bg-[#0056D2] text-white px-3 py-1.5 rounded-full",
							children: [
								b.payer.toUpperCase(),
								" • Visit ",
								String(b.encId).slice(0, 8)
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `text-xs font-bold px-3 py-1.5 rounded-full ${isTreatCaptured ? "bg-[#059669] text-white" : "bg-[#FEF3C7] text-[#92400E]"}`,
							children: isTreatCaptured ? "✓ TREATMENT CAPTURED" : "● UNCATURED"
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-white rounded-xl p-4 border border-[#E2E8F0] mt-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between gap-2 flex-wrap",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "font-bold text-[#0F2A44]",
								children: "👤 Patient Information — Full"
							}), isOverAgeDependant(pat) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "bg-[#DC2626] text-white px-3 py-1 rounded-full text-xs font-bold",
								children: [
									"⛔ ",
									overAgeLabel(pat),
									" — NHIS CHILD Dependant Over 18 — NOT ELIGIBLE"
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid md:grid-cols-2 gap-3 text-xs mt-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "border rounded-xl p-3 bg-[#F8FAFC]",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: pat?.full_name || "—" }),
										" ",
										pat?.is_dependant ? "(Dependant)" : "(Principal)",
										" • MRN: ",
										pat?.mrn || "—",
										" • Age: ",
										getAge(pat?.date_of_birth) ?? "—",
										" yrs • Gender: ",
										pat?.gender || "—"
									] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-1",
										children: [
											"DOB: ",
											pat?.date_of_birth || "—",
											" • Phone: ",
											pat?.phone || "—"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-1",
										children: ["Address: ", pat?.address || "—"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-1",
										children: [
											b.payer === "nhis" ? "NHIS ID:" : "HMO Enrollee ID:",
											" ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: b.payer === "nhis" ? pat?.nhis_id || "—" : pat?.hmo_enrollee_id || pat?.nhis_id || "—" }),
											" • HMO: ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: pat?.hmo_name || pat?.hmo_provider || "—" }),
											" • Payer: ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: b.payer.toUpperCase() })
										]
									}),
									pat?.is_dependant ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-2 bg-[#F3E8FF] border-2 border-[#C4B5FD] rounded-lg px-2 py-1.5",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "👶 Dependant's OWN NHIS / HMO ID:" }),
											" ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
												className: "text-[#6D28D9]",
												children: b.payer === "nhis" ? pat?.nhis_id || "—" : pat?.hmo_enrollee_id || pat?.nhis_id || "—"
											}),
											" ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-gray-600",
												children: "— This is the dependant's own ID box value, not the Principal's."
											})
										]
									}) : null
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "border rounded-xl p-3 bg-[#EFF6FF]",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-bold",
										children: "Visit"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-1",
										children: ["Date: ", b.created_at ? new Date(b.created_at).toLocaleString() : "—"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-1",
										children: ["Chief Complaint: ", cleanChiefComplaint(enc?.chief_complaint) || "—"]
									}),
									pat?.next_of_kin_name && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-1",
										children: [
											"Next of Kin: ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: pat.next_of_kin_name }),
											" (",
											pat.next_of_kin_relationship || "—",
											") • ",
											pat.next_of_kin_phone || "—"
										]
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid md:grid-cols-3 gap-3 mt-3 text-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-[#ECFDF5] border border-[#A7F3D0] rounded-xl p-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-bold text-[#065F46]",
											children: "💊 Drug Total"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-black text-lg mt-1",
											children: naira(cp.drugTotal)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-gray-600",
											children: cp.label
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-[#FFFBEB] border border-[#FDE68A] rounded-xl p-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-bold text-[#92400E]",
											children: "💳 Patient Copay (Cashier)"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-black text-lg mt-1",
											children: naira(cp.copay)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-gray-600",
											children: b.payer === "nhis" ? "10% of drugs only. Labs / scans ₦0." : b.payer === "hmo" ? "HMO pays all. Patient ₦0." : "Private pays all."
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-[#EFF6FF] border border-[#BFDBFE] rounded-xl p-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-bold text-[#1E40AF]",
											children: "🏥 HMO / NHIS Pays"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-black text-lg mt-1",
											children: naira(cp.hmoPays)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-gray-600",
											children: ["Claimable from ", b.pat?.hmo_name || b.pat?.hmo_provider || "HMO / NHIS"]
										})
									]
								})
							]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-[#7C3AED] rounded-xl p-3 mt-3 text-white flex flex-wrap gap-2 items-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-black text-xs mr-1",
							children: "NHIS WORKFLOW:"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => printNhisEncounter(b, staffName),
							className: "bg-white text-[#5B21B6] px-4 py-2 rounded-full text-xs font-black",
							children: "🖨️ Print Encounter Form"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							disabled: extraBusy === "copay-" + b.encId,
							onClick: () => sendCopayToCashier(b),
							className: "bg-[#EA580C] text-white px-4 py-2 rounded-full text-xs font-black",
							children: [
								"💳 Send Copay ",
								naira(cp.copay),
								" to Cashier"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							disabled: extraBusy === "claim-" + b.encId,
							onClick: () => submitClaimToHmo(b),
							className: "bg-[#059669] text-white px-4 py-2 rounded-full text-xs font-black",
							children: "📤 Submit Claim to HMO / NHIS"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => {
								setSelectedEncounterId(null);
								setTab("preauth");
							},
							className: "bg-[#DC2626] text-white px-4 py-2 rounded-full text-xs font-black",
							children: "🛂 Pre-Authorization"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => {
								setSelectedEncounterId(null);
								setTab("referrals");
							},
							className: "bg-[#0891B2] text-white px-4 py-2 rounded-full text-xs font-black",
							children: "↔️ Referral"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-white rounded-xl p-4 border border-[#E2E8F0] mt-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "font-bold text-[#0F2A44]",
							children: "🩺 Full Diagnosis"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-2 mt-2",
							children: diagList.map((d, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "border rounded-xl p-3 text-xs bg-[#ECFDF5] flex justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [
									i + 1,
									". ",
									d.description || d.diagnosis || d.diagnosis_text || "—"
								] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-gray-600 mt-0.5",
									children: [
										"Code: ",
										d.code || d.diagnosis_code || "—",
										" ",
										d.severity ? ` • Severity: ${d.severity}` : "",
										" ",
										d.notes ? ` • Notes: ${d.notes}` : ""
									]
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-gray-500",
									children: d.created_at ? new Date(d.created_at).toLocaleDateString() : ""
								})]
							}, i))
						}),
						b.notesForEnc && b.notesForEnc.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "font-bold text-xs",
								children: "Clinical Notes"
							}), b.notesForEnc.map((n, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-xs border rounded-lg p-2 mt-1 bg-[#F8FAFC]",
								children: n.note || n.notes || n.content || JSON.stringify(n).slice(0, 200)
							}, i))]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-white rounded-xl p-4 border border-[#E2E8F0] mt-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-between items-center flex-wrap gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "font-bold",
							children: [
								"💊 Drug Prescriptions — Full Table (",
								b.itemsRx.length,
								")"
							]
						}), b.pending > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							disabled: busy === b.encId,
							onClick: () => approveBatch(b),
							className: "bg-[#059669] text-white px-4 py-2 rounded-lg text-xs font-bold",
							children: busy === b.encId ? "APPROVING..." : `✓ APPROVE ALL ${b.pending} PENDING → DEPARTMENTS`
						})]
					}), b.itemsRx.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-gray-500 mt-2",
						children: "No drug prescription for this visit."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "overflow-x-auto mt-3 border rounded-xl",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
							className: "w-full text-[11px] min-w-[900px]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
								className: "bg-[#F1F5F9]",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "text-left p-2",
										children: "#"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "text-left p-2",
										children: "Drug Description"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "text-left p-2",
										children: "Type"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "text-left p-2",
										children: "Qty Once"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "text-left p-2",
										children: "Time Freq"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "text-left p-2",
										children: "Freq Period"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "text-left p-2",
										children: "Presc Period (days)"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "text-left p-2",
										children: "Total Qty"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "text-left p-2",
										children: "Price"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "text-left p-2",
										children: "Status"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { className: "text-left p-2" })
								] })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: b.itemsRx.map((it, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								className: "border-t align-top",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "p-2",
										children: idx + 1
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
										className: "p-2 font-bold",
										children: [cleanMed(it.drug_description), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "font-normal text-gray-500 text-[10px]",
											children: [
												"Code: ",
												it.drug_code,
												" • ",
												it.remarks || it.instructions || ""
											]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "p-2",
										children: it.type
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "p-2",
										children: it.qty_once
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "p-2",
										children: it.time_freq
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "p-2",
										children: it.freq_period
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "p-2",
										children: it.presc_period
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "p-2 font-black",
										children: it.total_qty
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "p-2",
										children: naira(Number(it.price_kobo || 0) * Number(it.total_qty || 1))
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "p-2",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: `px-2 py-0.5 rounded-full font-bold text-[10px] ${it.dispensed ? "bg-[#059669] text-white" : String(it.nhis_vetting_status || "").toLowerCase() === "approved" ? "bg-[#D1FAE5] text-[#065F46]" : String(it.nhis_vetting_status || "").toLowerCase() === "rejected" ? "bg-[#FEE2E2] text-[#991B1B]" : "bg-[#FEF3C7] text-[#92400E]"}`,
											children: it.dispensed ? "DISPENSED" : String(it.nhis_vetting_status || "PENDING").toUpperCase()
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "p-2",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex gap-1",
											children: [!isVetted(it) && isInNhisDesk(it, pat, "PHARMACY") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												disabled: busy === it.id,
												onClick: () => approveRx(it),
												className: "bg-[#059669] text-white px-2 py-1 rounded-lg font-bold",
												children: "✓"
											}), !isVetted(it) && isInNhisDesk(it, pat, "PHARMACY") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												disabled: busy === it.id,
												onClick: () => rejectRx(it),
												className: "bg-[#DC2626] text-white px-2 py-1 rounded-lg font-bold",
												children: "✕"
											})]
										})
									})
								]
							}, it.id)) })]
						})
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-white rounded-xl p-4 border border-[#E2E8F0] mt-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "font-bold",
						children: [
							"🧪 Procedures & More — Lab / Radiology / Other Services (",
							procList.length,
							")"
						]
					}), procList.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-gray-500 mt-2",
						children: "No procedure / lab / scan ordered for this visit."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-2 mt-3",
						children: procList.map((it, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between gap-3 border rounded-xl p-3 bg-[#F5F3FF] text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "font-black",
									children: [
										idx + 1,
										". ",
										it.label,
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "ml-1 bg-white border px-2 py-0.5 rounded-full",
											children: it.dept
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-gray-600 mt-0.5",
									children: [
										"Status: ",
										it.status || "—",
										" ",
										it.nhis_vetting_status ? ` • Vetting: ${it.nhis_vetting_status}` : "",
										" ",
										it.result_notes ? ` • Result: ${String(it.result_notes).slice(0, 120)}` : ""
									]
								}),
								isVetted(it) && String(it.nhis_vetting_status || "").toLowerCase() === "approved" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-1",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "bg-[#D1FAE5] text-[#065F46] px-2 py-0.5 rounded-full font-bold text-[10px]",
										children: ["✓ APPROVED → ", it.dept === "RADIOLOGY" ? "Radiology" : "Lab"]
									})
								})
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-1 items-start",
								children: [!isVetted(it) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									disabled: busy === it.id,
									onClick: () => approveDiag(it),
									className: "bg-[#059669] text-white px-2 py-1 rounded-lg font-bold",
									children: ["✓ APPROVE → ", it.dept === "RADIOLOGY" ? "Radiology" : "Lab"]
								}), !isVetted(it) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									disabled: busy === it.id,
									onClick: () => rejectDiag(it),
									className: "bg-[#DC2626] text-white px-2 py-1 rounded-lg font-bold",
									children: "✕ REJECT"
								})]
							})]
						}, it.id))
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-white rounded-xl p-4 border border-[#E2E8F0] mt-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "font-bold",
							children: [
								"💊 Drugs Given / Dispensed at Pharmacy (",
								b.dispensedRx.length,
								")"
							]
						}),
						b.dispensedRx.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-gray-500 mt-2",
							children: "No drug has been dispensed at pharmacy yet. Dispensed drugs will appear here automatically when pharmacy dispenses."
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "overflow-x-auto mt-3 border rounded-xl",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
								className: "w-full text-[11px] min-w-[700px]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
									className: "bg-[#ECFDF5]",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "text-left p-2",
											children: "Drug"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "text-left p-2",
											children: "Type"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "text-left p-2",
											children: "Total Qty Given"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "text-left p-2",
											children: "Dispensed At"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "text-left p-2",
											children: "Status"
										})
									] })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: b.dispensedRx.map((it) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
									className: "border-t",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-2 font-bold",
											children: cleanMed(it.drug_description)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-2",
											children: it.type
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-2 font-black",
											children: it.total_qty
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-2",
											children: it.dispensed_at ? new Date(it.dispensed_at).toLocaleString() : "—"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-2",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "bg-[#059669] text-white px-2 py-0.5 rounded-full font-bold text-[10px]",
												children: "✓ DISPENSED"
											})
										})
									]
								}, it.id)) })]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-2 text-xs text-gray-500",
							children: [
								"Not dispensed yet: ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: b.itemsRx.length - b.dispensedRx.length }),
								" drug(s) still pending at pharmacy."
							]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-white rounded-xl p-4 border border-[#E2E8F0] mt-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "font-bold",
							children: "🧾 Invoices"
						}),
						selectedInvoices.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-gray-500 mt-2",
							children: "No invoice yet."
						}),
						selectedInvoices.map((inv) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between border rounded-xl p-3 text-xs bg-[#F8FAFC] mt-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Invoice ", String(inv.id).slice(0, 8)] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: naira(inv.total_kobo) }),
								" • Paid ",
								naira(inv.amount_paid_kobo),
								" • ",
								inv.status
							] })]
						}, inv.id))
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-[#0F766E] rounded-xl p-4 mt-3 text-white",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "font-bold",
						children: "📣 Notify Treatment Captured to HMO — ONE button (duplicate removed)"
					}), isTreatCaptured ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-2 bg-white text-slate-800 rounded-xl p-3 text-xs",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								"✓ ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Treatment CAPTURED" }),
								" on ",
								new Date(treatCap?.capturedAt || "").toLocaleString()
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-1",
								children: [
									"Notified to HMO: ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: treatCap?.hmoName }),
									" ",
									treatCap?.notifiedAt ? `on ${new Date(treatCap.notifiedAt).toLocaleString()}` : ""
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-1",
								children: [
									"Patient: ",
									treatCap?.patientName,
									" • ",
									b.payer.toUpperCase(),
									" ID: ",
									treatCap?.enrolleeId
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-2 mt-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => setTab("treatments"),
									className: "bg-[#0056D2] text-white px-4 py-2 rounded-full font-bold",
									children: "View in Captured Treatments →"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => unCaptureTreatment(b.encId),
									className: "bg-white border px-4 py-2 rounded-full font-bold",
									children: "Undo Capture"
								})]
							})
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs opacity-90",
								children: "Click below to mark this full treatment as captured and notify the patient HMO. This also syncs to Captured Bills, so Claims sees it."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-wrap gap-2 mt-3",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									disabled: busy === "cap-" + b.encId,
									onClick: () => captureTreatment(b),
									className: "bg-white text-[#0F766E] px-5 py-2.5 rounded-full text-xs font-black",
									children: ["✓ NOTIFY TREATMENT CAPTURED TO ", String(b.pat?.hmo_name || b.pat?.hmo_provider || b.payer).toUpperCase()]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-[11px] mt-2 opacity-80",
								children: ["HMO to notify: ", b.pat?.hmo_name || b.pat?.hmo_provider || (b.payer === "nhis" ? "NHIS / NHIA" : "HMO")]
							})
						]
					})]
				})
			]
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "nhis-premium w-full min-h-screen bg-[#F0FDF9] p-2 sm:p-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("style", { children: NHIS_PREMIUM_CSS }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "nhis-header flex flex-wrap justify-between gap-2 items-center bg-[#0F2A44] text-white rounded-xl px-4 py-3 shadow-md",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "nhis-title font-black text-lg leading-none",
					children: "🏥 NHIS Desk"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "nhis-subtitle text-[11px] text-white/80 mt-1",
					children: "Front Desk • Vetting • Eligibility • Claims • Copay — one desk, one flow"
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2 flex-wrap",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setTab("register"),
							className: "text-xs bg-[#059669] text-white rounded-full px-4 py-2 font-black",
							children: "➕ Register Patient"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => navigate({ to: "/hospital-billing" }),
							className: "text-xs bg-[#7C3AED] text-white rounded-full px-4 py-2 font-black",
							children: "→ Billing Dashboard"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: load,
							className: "text-xs bg-[#EA580C] text-white rounded-full px-4 py-2 font-black",
							children: "↻ Refresh"
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "nhis-tabbar flex gap-2 mt-3 overflow-x-auto pb-1",
				children: tabs.map(([id, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: () => setTab(id),
					style: {
						backgroundColor: tab === id ? TAB_COLORS[id] || "#0056D2" : "#FFFFFF",
						color: tab === id ? "#FFFFFF" : TAB_COLORS[id] || "#0F2A44",
						borderColor: TAB_COLORS[id] || "#E2E8F0",
						borderWidth: 2,
						["--nhis-bg"]: tab === id ? TAB_COLORS[id] || "#0056D2" : "#FFFFFF",
						["--nhis-fg"]: tab === id ? "#FFFFFF" : TAB_COLORS[id] || "#0F2A44",
						["--nhis-bd"]: TAB_COLORS[id] || "#E2E8F0"
					},
					className: "nhis-dyn shrink-0 px-4 py-2 rounded-full text-xs font-black border",
					children: label
				}, id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-2 xl:grid-cols-5 gap-3 mt-3",
				children: [
					[
						"⏳ Pending Vetting",
						`${pendingAll.length}`,
						"#D97706"
					],
					[
						"💊 Pharmacy",
						`${counts.PHARMACY}`,
						"#EA580C"
					],
					[
						"🧪 Lab",
						`${counts.LAB}`,
						"#7C3AED"
					],
					[
						"📻 Radiology",
						`${counts.RADIOLOGY}`,
						"#0F766E"
					],
					[
						"📋 Treatments Captured",
						`${treatCapturedCount} / ${treatmentsAll.length}`,
						"#059669"
					]
				].map(([l, v, c]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => setTab(l.includes("Pharmacy") || l.includes("Lab") || l.includes("Radiology") || l.includes("Pending") ? "vetting" : "treatments"),
					className: "nhis-dyn nhis-stat text-left rounded-xl p-4 shadow-sm text-white",
					style: {
						backgroundColor: c,
						["--nhis-bg"]: c,
						["--nhis-fg"]: "#FFFFFF"
					},
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "nhis-stat-label text-xs text-white/85 font-bold",
							children: l
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "nhis-stat-value font-black text-xl mt-1",
							children: v
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-[11px] text-white/80 mt-1",
							children: "Tap to open →"
						})
					]
				}, l))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex gap-1.5 mt-3 overflow-x-auto pb-1 text-[11px] font-black",
				children: [
					[
						"1 Front Desk",
						"frontdesk",
						"#0F766E"
					],
					[
						"2 Eligibility",
						"eligibility",
						"#CA8A04"
					],
					[
						"3 Vitals",
						"",
						"#0891B2"
					],
					[
						"4 Doctor",
						"",
						"#0056D2"
					],
					[
						"5 Vetting (bulk)",
						"vetting",
						"#D97706"
					],
					[
						"6 Pharmacy / Lab / Scan",
						"",
						"#7C3AED"
					],
					[
						"7 Copay Cashier",
						"copay",
						"#EA580C"
					],
					[
						"8 Capture",
						"treatments",
						"#059669"
					],
					[
						"9 Claims",
						"workflow",
						"#DB2777"
					]
				].map(([label, target, color]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => {
						if (label.startsWith("3")) navigate({ to: "/hospital-nurse-dashboard" });
						else if (label.startsWith("4")) navigate({ to: "/hospital-doctor-dashboard" });
						else if (label.startsWith("6")) setTab("workflow");
						else setTab(target);
					},
					style: {
						backgroundColor: color,
						["--nhis-bg"]: color,
						["--nhis-fg"]: "#FFFFFF"
					},
					className: "nhis-dyn shrink-0 text-white px-3 py-2.5 rounded-full",
					children: [label, " →"]
				}, label))
			}),
			loading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "bg-white rounded-xl p-3 border border-[#E2E8F0] mt-3 text-xs font-bold",
				children: "Loading NHIS Desk…"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "nhis-content bg-white rounded-xl p-4 border border-[#E2E8F0] mt-3",
				children: [
					tab === "frontdesk" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "font-bold text-[#0F2A44]",
							children: "🏥 NHIS Front Desk"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2 mt-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: frontDeskSearch,
									onChange: (e) => {
										setFrontDeskSearch(e.target.value);
										setFrontDeskSelectedPatId(null);
									},
									placeholder: "Search by Name / MRN / NHIS ID / HMO Enrollee / Phone...",
									className: "nhis-in-3 flex-1 min-w-[200px] border rounded-full px-4 py-2.5 text-xs"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => setTab("register"),
									className: "bg-[#059669] text-white px-5 py-2.5 rounded-full text-xs font-bold",
									children: "➕ Register New Patient"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => setTab("vetting"),
									className: "bg-[#0056D2] text-white px-5 py-2.5 rounded-full text-xs font-bold",
									children: [
										"🔍 Vetting Queue (",
										pendingAll.length,
										")"
									]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex gap-1 mt-2 flex-wrap text-xs",
							children: [
								"principals",
								"dependants",
								"all"
							].map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setFrontDeskView(v),
								className: `px-3 py-1.5 rounded-full font-bold border ${frontDeskView === v ? "bg-[#0056D2] text-white" : "bg-white"}`,
								children: v === "principals" ? "👤 Principals Only" : v === "dependants" ? "👶 Dependants Only" : "👥 All"
							}, v))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid md:grid-cols-2 gap-3 mt-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "border rounded-xl p-3 bg-[#F8FAFC]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "font-bold text-xs",
									children: [
										"👥 ",
										frontDeskView === "principals" ? "Principals" : frontDeskView === "dependants" ? "Dependants" : "All",
										" (",
										frontDeskPatients.length,
										")"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1 mt-2 max-h-[400px] overflow-y-auto",
									children: [frontDeskPatients.map((p) => {
										const over = isOverAgeDependant(p);
										const depCount = getDepCount(p.id);
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: `flex gap-1 items-center border rounded-lg p-1 bg-white ${frontDeskSelectedPatId === (p.id || p.mrn) ? "border-[#0056D2] ring-2 ring-blue-200" : ""} ${over ? "border-red-300 bg-red-50" : ""}`,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												onClick: () => setFrontDeskSelectedPatId(p.id || p.mrn),
												className: "flex-1 text-left p-1 text-xs hover:bg-blue-50",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: p.full_name }),
													" ",
													p.is_dependant ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-[10px] bg-amber-100 px-1 rounded font-bold",
														children: "DEPENDANT"
													}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-[10px] bg-blue-100 px-1 rounded font-bold",
														children: "PRINCIPAL"
													}),
													" ",
													over ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "text-[10px] bg-red-600 text-white px-1 rounded font-bold",
														children: ["⛔ ", overAgeLabel(p)]
													}) : null,
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "text-gray-500",
														children: [
															" • MRN ",
															p.mrn,
															" • ",
															p.nhis_id ? `NHIS ${p.nhis_id}` : `HMO ${p.hmo_name || p.hmo_provider || ""}`
														]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "text-gray-500",
														children: [
															p.phone || "No phone",
															p.next_of_kin_name ? ` • NOK: ${p.next_of_kin_name}` : "",
															!p.is_dependant && depCount > 0 ? ` • ${depCount} dependant(s)` : "",
															getAge(p.date_of_birth) !== null ? ` • ${getAge(p.date_of_birth)} yrs` : ""
														]
													})
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												onClick: () => setFrontDeskSelectedPatId(p.id || p.mrn),
												className: "shrink-0 bg-[#0056D2] text-white px-3 py-1.5 rounded-lg text-[11px] font-bold",
												children: "Select →"
											})]
										}, p.id || p.mrn);
									}), frontDeskPatients.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-gray-500 bg-white border rounded-lg p-2",
										children: "No patient waiting. All selected patients have been sent to Vitals."
									})]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "border rounded-xl p-3 bg-[#EFF6FF]",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "font-bold text-xs",
										children: ["✅ Eligibility — ", frontDeskSelectedPat ? frontDeskSelectedPat.full_name : "Select a patient on the left"]
									}),
									!frontDeskSelectedPat && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-gray-500 mt-2 bg-white border rounded-lg p-2",
										children: "Click Select on a patient to see them + their dependants. For full verification, use the standalone ✅ Eligibility page."
									}),
									frontDeskSelectedPat && frontDeskPrincipal && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-xs mt-2 space-y-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "bg-white border rounded-lg p-3",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "font-bold",
													children: "👤 Principal"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex justify-between gap-2 items-center mt-1",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: frontDeskPrincipal.full_name }),
														" ",
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-[10px] bg-blue-100 px-1 rounded font-bold",
															children: "PRINCIPAL"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "text-gray-500",
															children: [
																"MRN ",
																frontDeskPrincipal.mrn,
																" • ",
																getAge(frontDeskPrincipal.date_of_birth) ?? "—",
																" yrs • ",
																frontDeskPrincipal.nhis_id ? `NHIS ${frontDeskPrincipal.nhis_id}` : `HMO ${frontDeskPrincipal.hmo_name || ""} • ${frontDeskPrincipal.hmo_enrollee_id || ""}`
															]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "text-gray-500",
															children: ["NOK: ", frontDeskPrincipal.next_of_kin_name || "—"]
														})
													] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														disabled: vitalsBusy === frontDeskPrincipal.id || isSentToVitals(frontDeskPrincipal.id),
														onClick: () => sendToVitals(frontDeskPrincipal),
														className: "shrink-0 bg-[#0F766E] text-white px-3 py-2 rounded-lg font-bold",
														children: ["🩺 ", vitalsBusy === frontDeskPrincipal.id ? "Sending..." : "Send to Vitals"]
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "mt-1",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: `px-2 py-0.5 rounded-full font-bold text-[10px] ${frontDeskSelectedPayer === "nhis" ? "bg-[#059669] text-white" : "bg-[#7C3AED] text-white"}`,
															children: frontDeskSelectedPayer.toUpperCase()
														}),
														" ",
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-emerald-700 font-bold",
															children: "✓ ELIGIBLE"
														}),
														" ",
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															onClick: () => {
																setEligSelectedPatId(frontDeskPrincipal.id);
																setTab("eligibility");
															},
															className: "ml-2 bg-[#D97706] text-white px-2 py-1 rounded-full font-bold",
															children: "Verify in Eligibility →"
														})
													]
												})
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "bg-white border rounded-lg p-3",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "font-bold",
													children: [
														"👶 Dependants (",
														frontDeskDependants.length,
														")"
													]
												}),
												frontDeskDependants.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-gray-500 mt-1",
													children: "No dependants remaining. All dependants have been sent to Vitals or none registered."
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "space-y-2 mt-2",
													children: frontDeskDependants.map((person) => {
														const over = isOverAgeDependant(person);
														return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: `flex justify-between gap-2 items-center border rounded-lg p-2 ${over ? "border-red-300 bg-red-50" : ""}`,
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: person.full_name }),
																" ",
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: "text-[10px] bg-amber-100 px-1 rounded font-bold",
																	children: person.relationship_to_principal || "Dependant"
																}),
																" ",
																over ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																	className: "text-[10px] bg-red-600 text-white px-1 rounded font-bold",
																	children: ["⛔ ", overAgeLabel(person)]
																}) : null,
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																	className: "text-gray-500",
																	children: [
																		"MRN ",
																		person.mrn,
																		" • ",
																		getAge(person.date_of_birth) ?? "—",
																		" yrs • DOB ",
																		person.date_of_birth || "—"
																	]
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																	className: "font-bold text-purple-700",
																	children: ["NHIS / HMO ID (this dependant): ", person.nhis_id || person.hmo_enrollee_id || "— (uses Principal's)"]
																})
															] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
																disabled: vitalsBusy === person.id || over,
																onClick: () => sendToVitals(person),
																className: `shrink-0 px-3 py-2 rounded-lg font-bold text-white ${over ? "bg-gray-400" : "bg-[#0F766E]"}`,
																children: ["🩺 ", over ? "BLOCKED" : vitalsBusy === person.id ? "Sending..." : "Send to Vitals"]
															})]
														}, person.id);
													})
												})
											]
										})]
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 border rounded-xl p-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "font-bold text-xs",
									children: [
										"📅 Today's Arrivals — ",
										todayStr,
										" (",
										todaysArrivals.length,
										")"
									]
								}),
								todaysArrivals.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-gray-500 mt-2",
									children: "No arrivals yet today."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid md:grid-cols-2 gap-2 mt-2",
									children: todaysArrivals.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										onClick: () => setSelectedEncounterId(b.encId),
										className: "text-left border rounded-lg p-2 bg-white text-xs hover:bg-blue-50",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: b.pat?.full_name }),
											" ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-gray-500",
												children: [
													"• ",
													b.payer.toUpperCase(),
													" • ",
													b.count,
													" order(s)"
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-blue-700 font-bold",
												children: ["🩺 ", b.enc?.diagnosis || b.enc?.chief_complaint || "No diagnosis"]
											})
										]
									}, b.encId))
								})
							]
						})
					] }),
					tab === "vetting" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between items-center flex-wrap gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "font-bold text-[#0F2A44]",
								children: "🔍 Vetting — Approve Before Service"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex gap-1",
								children: [
									"ALL",
									"PHARMACY",
									"LAB",
									"RADIOLOGY"
								].map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => setFilterDept(d),
									className: `px-3 py-1.5 rounded-full text-xs font-bold border ${filterDept === d ? "bg-[#0056D2] text-white" : "bg-white"}`,
									children: d
								}, d))
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-[#FFFBEB] border-2 border-[#F59E0B] rounded-xl p-3 mt-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between gap-2 flex-wrap items-center",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "font-black text-[#92400E] text-sm",
										children: [
											"👥 BULK VETTING — Patient name first, click name to reveal services (",
											bulkGroups.length,
											" patient(s))"
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: bulkSearch,
										onChange: (e) => setBulkSearch(e.target.value),
										placeholder: "Search name / MRN / diagnosis...",
										className: "nhis-in-4 border rounded-full px-3 py-1.5 text-xs bg-white min-w-[200px]"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] text-gray-600 mt-1",
									children: "Doctor sends the patient here first. Diagnosis comes with the request. Approve sends drugs to Pharmacy, tests to Lab, scans to Radiology — never back to Doctor. NHIS copay is 10% of drugs only."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2 mt-2",
									children: [bulkGroups.map((g) => {
										const open = expandedBulkId === g.encId;
										const nPharm = g.items.filter((r) => r._dept === "PHARMACY").length;
										const nLab = g.items.filter((r) => r._dept === "LAB").length;
										const nRadio = g.items.filter((r) => r._dept === "RADIOLOGY").length;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "bg-white border-2 border-[#FDE68A] rounded-xl overflow-hidden",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												onClick: () => setExpandedBulkId(open ? null : g.encId),
												className: "w-full text-left p-3 flex justify-between gap-2 flex-wrap items-center hover:bg-[#FFFBEB]",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "font-black text-[#0F2A44] text-sm",
														children: g.pat?.full_name || "Patient"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: `ml-2 px-2 py-0.5 rounded-full text-[10px] font-black text-white ${g.payer === "nhis" ? "bg-[#059669]" : "bg-[#7C3AED]"}`,
														children: String(g.payer).toUpperCase()
													}),
													isOverAgeDependant(g.pat) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "ml-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-[#DC2626] text-white",
														children: ["⛔ ", overAgeLabel(g.pat)]
													}) : null,
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "block text-[11px] text-gray-500 mt-0.5",
														children: [
															"MRN ",
															g.pat?.mrn || "—",
															" • ",
															g.payer === "nhis" ? "NHIS ID " + (g.pat?.nhis_id || "—") : "Enrollee " + (g.pat?.hmo_enrollee_id || "—"),
															" • ",
															g.pat?.hmo_name || g.pat?.hmo_provider || ""
														]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "block text-[11px] font-bold text-[#0056D2] mt-0.5",
														children: ["🩺 Diagnosis: ", g.enc?.diagnosis || cleanChiefComplaint(g.enc?.chief_complaint) || "— (doctor diagnosis not saved on this visit)"]
													})
												] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "flex gap-1 text-[10px] font-black",
													children: [
														nPharm > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "bg-[#EA580C] text-white px-2 py-1 rounded-full",
															children: [
																"💊 ",
																nPharm,
																" Pharmacy"
															]
														}),
														nLab > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "bg-[#7C3AED] text-white px-2 py-1 rounded-full",
															children: [
																"🧪 ",
																nLab,
																" Lab"
															]
														}),
														nRadio > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "bg-[#0F766E] text-white px-2 py-1 rounded-full",
															children: [
																"📻 ",
																nRadio,
																" Radiology"
															]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "bg-[#0F2A44] text-white px-2 py-1 rounded-full",
															children: open ? "▲ Hide" : "▼ Show services"
														})
													]
												})]
											}), open && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "border-t bg-[#F8FAFC] p-3 space-y-2",
												children: [g.items.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex justify-between gap-2 bg-white border rounded-lg p-2 text-xs items-center",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: `px-2 py-0.5 rounded-full text-[10px] font-black text-white ${r._dept === "PHARMACY" ? "bg-[#EA580C]" : r._dept === "RADIOLOGY" ? "bg-[#0F766E]" : "bg-[#7C3AED]"}`,
															children: r._dept
														}),
														" ",
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
															className: "ml-1",
															children: cleanMed(r._service || "")
														})
													] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "flex gap-1 shrink-0",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															disabled: busy === r.id,
															onClick: () => r._kind === "PHARMACY" ? approveRx(r) : approveDiag(r),
															className: "bg-[#059669] text-white px-3 py-1.5 rounded-lg font-black",
															children: "✓ Approve"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															disabled: busy === r.id,
															onClick: () => r._kind === "PHARMACY" ? rejectRx(r) : rejectDiag(r),
															className: "bg-[#DC2626] text-white px-3 py-1.5 rounded-lg font-black",
															children: "✕ Reject"
														})]
													})]
												}, r._kind + r.id)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex gap-2 flex-wrap",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															disabled: extraBusy === "bulk-" + g.encId,
															onClick: () => approveBulkGroup(g),
															className: "bg-[#059669] text-white px-5 py-2.5 rounded-full text-xs font-black",
															children: extraBusy === "bulk-" + g.encId ? "APPROVING..." : "✓ APPROVE ALL " + g.items.length + " → DEPARTMENTS"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															onClick: () => setSelectedEncounterId(g.encId),
															className: "bg-[#0056D2] text-white px-5 py-2.5 rounded-full text-xs font-black",
															children: "Open Full Patient Page →"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															onClick: () => setTab("tariff"),
															className: "bg-[#65A30D] text-white px-5 py-2.5 rounded-full text-xs font-black",
															children: "🏷️ Check Tariff First"
														})
													]
												})]
											})]
										}, g.encId);
									}), bulkGroups.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-gray-500 bg-white border rounded-lg p-2",
										children: "No patient waiting for vetting in this filter."
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "font-black text-[#0F2A44] text-xs mt-4",
							children: "All pending items — original list, kept:"
						}),
						filtered.length === 0 && !loading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-gray-500 mt-3 bg-[#EFF6FF] border rounded-xl p-3",
							children: "✓ Nothing pending."
						}),
						filtered.map((r) => {
							const enc = encMap[r.encounter_id];
							const pat = r._patient || enc?.patient;
							const payer = getPayer(r, pat);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between gap-2 border rounded-xl p-3 mt-2 text-xs bg-[#FFFBEB]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-bold bg-white border px-2 py-0.5 rounded-full",
										children: r._dept
									}),
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: pat?.full_name || "Patient" }),
									" — ",
									pat?.mrn || "",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `ml-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${payer === "nhis" ? "bg-[#D1FAE5] text-[#065F46]" : "bg-[#EDE9FE] text-[#5B21B6]"}`,
										children: payer === "nhis" ? "NHIS" : "HMO"
									}),
									isOverAgeDependant(pat) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "ml-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-600 text-white",
										children: ["⛔ ", overAgeLabel(pat)]
									}) : null,
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: r._service })
								] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-2 items-start",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										disabled: busy === r.id,
										onClick: () => r._kind === "PHARMACY" ? approveRx(r) : approveDiag(r),
										className: "bg-[#0F766E] text-white px-3 py-1.5 rounded-lg font-bold",
										children: ["✓ Approve → ", r._dept === "PHARMACY" ? "Pharmacy" : r._dept === "RADIOLOGY" ? "Radiology" : "Lab"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										disabled: busy === r.id,
										onClick: () => r._kind === "PHARMACY" ? rejectRx(r) : rejectDiag(r),
										className: "bg-[#DC2626] text-white px-3 py-1.5 rounded-lg font-bold",
										children: "✕ Reject"
									})]
								})]
							}, r._kind + r.id);
						})
					] }),
					tab === "dashboard" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "font-bold text-[#0F2A44]",
							children: "NHIS Desk Dashboard"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-gray-500 mt-1",
							children: [
								"Pending: ",
								pendingAll.length,
								" • Pharmacy: ",
								counts.PHARMACY,
								" • Lab: ",
								counts.LAB,
								" • Radiology: ",
								counts.RADIOLOGY,
								" • Batches: ",
								batches.length,
								" • Captured Treatments: ",
								treatCapturedCount,
								" / ",
								treatmentsAll.length,
								" • Uncaptured: ",
								treatUncapturedCount
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid md:grid-cols-3 gap-3 mt-3 text-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => setTab("vetting"),
									className: "text-left bg-[#D97706] text-white border border-[#FDE68A] rounded-xl p-4",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-black",
											children: "⏳ Needs Your Action"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-1",
											children: [pendingAll.length, " item(s) waiting for vetting. Approve to send to Pharmacy / Lab / Radiology."]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-bold text-[#0056D2] mt-2",
											children: "Open Vetting →"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => setTab("treatments"),
									className: "text-left bg-[#059669] text-white border border-[#A7F3D0] rounded-xl p-4",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-black",
											children: "📋 Capture Treatments"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-1",
											children: [treatUncapturedCount, " uncaptured. Capture + notify HMO so Claims can bill."]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-bold text-[#0056D2] mt-2",
											children: "Open Treatments →"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => setTab("copay"),
									className: "text-left bg-[#0056D2] text-white border border-[#BFDBFE] rounded-xl p-4",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-black",
											children: "💳 Copay Today"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-1",
											children: ["Patient copay due (NHIS 10% drugs): ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: naira(copayTotals.copay) })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-bold text-[#0056D2] mt-2",
											children: "Open Copay →"
										})
									]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2 mt-3 flex-wrap",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => setTab("frontdesk"),
									className: "bg-[#0056D2] text-white px-4 py-2 rounded-lg text-xs font-bold",
									children: "🏥 Front Desk →"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => setTab("eligibility"),
									className: "bg-[#D97706] text-white px-4 py-2 rounded-lg text-xs font-bold",
									children: "✅ Eligibility →"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => setTab("patients"),
									className: "bg-white border px-4 py-2 rounded-lg text-xs font-bold",
									children: "👥 Patients →"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => setTab("register"),
									className: "bg-white border px-4 py-2 rounded-lg text-xs font-bold",
									children: "➕ Register →"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => setTab("reports"),
									className: "bg-white border px-4 py-2 rounded-lg text-xs font-bold",
									children: "📈 Reports →"
								})
							]
						})
					] }),
					tab === "patients" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "font-bold text-[#0F2A44]",
							children: "👥 NHIS / HMO Patients — One Batch Per Visit"
						}),
						DateFilterBar,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2 mt-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								value: searchText,
								onChange: (e) => setSearchText(e.target.value),
								placeholder: "Search patient, MRN, NHIS ID...",
								className: "nhis-in-5 flex-1 min-w-[200px] border rounded-full px-4 py-2 text-xs"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex gap-1",
								children: [
									"ALL",
									"NHIS",
									"HMO"
								].map((pp) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => setPayerFilter(pp),
									className: `px-3 py-2 rounded-full text-xs font-bold border ${payerFilter === pp ? "bg-[#0056D2] text-white" : "bg-white"}`,
									children: pp
								}, pp))
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs text-gray-500 mt-2",
							children: [
								"Showing ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: batches.length }),
								" visits"
							]
						}),
						batches.length === 0 && !loading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-gray-500 mt-3 bg-[#EFF6FF] border rounded-xl p-3",
							children: "No NHIS/HMO patients found."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid md:grid-cols-2 gap-3 mt-3",
							children: batches.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => setSelectedEncounterId(b.encId),
								className: "text-left bg-white rounded-2xl border-2 p-4 hover:border-[#0056D2] flex justify-between gap-3 items-center",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "font-black",
										children: [b.pat?.full_name || "Patient", isOverAgeDependant(b.pat) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "ml-2 text-[10px] bg-red-600 text-white px-2 py-0.5 rounded-full",
											children: ["⛔ ", overAgeLabel(b.pat)]
										}) : null]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-xs text-gray-500",
										children: [
											"MRN: ",
											b.pat?.mrn || "—",
											" • ",
											b.payer.toUpperCase(),
											" • ",
											b.count,
											" order(s) • Full ",
											naira(b.total),
											" • Copay ",
											naira(b.due)
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-xs text-blue-700 font-bold mt-0.5",
										children: ["🩺 ", b.enc?.diagnosis || b.enc?.chief_complaint || "No diagnosis"]
									})
								] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-black text-white bg-[#0056D2] px-3 py-1.5 rounded-full",
									children: "OPEN →"
								})]
							}, b.encId))
						})
					] }),
					tab === "treatments" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between items-center flex-wrap gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "font-bold text-[#0F2A44]",
								children: "📋 Captured Treatments — All NHIS / HMO Patients Seen by Doctor"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-xs bg-[#D1FAE5] text-[#065F46] px-3 py-1 rounded-full font-bold",
								children: [
									treatCapturedCount,
									" CAPTURED • ",
									treatUncapturedCount,
									" UNCATURED • Total ",
									treatmentsAll.length
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-gray-500 mt-1",
							children: "Every NHIS/HMO patient seen by doctor drops here with full diagnosis, full drug table, procedures and pharmacy dispensed drugs. Click a patient name to open the full page. Then click Notify Treatment Captured."
						}),
						DateFilterBar,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2 mt-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: treatSearch,
									onChange: (e) => setTreatSearch(e.target.value),
									placeholder: "Filter by patient name, MRN, NHIS / HMO ID, diagnosis...",
									className: "nhis-in-6 flex-1 min-w-[200px] border rounded-full px-4 py-2 text-xs"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex gap-1",
									children: [
										"ALL",
										"NHIS",
										"HMO"
									].map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => setTreatPayer(x),
										className: `px-3 py-2 rounded-full text-xs font-bold border ${treatPayer === x ? "bg-[#0056D2] text-white" : "bg-white"}`,
										children: x === "ALL" ? "Fetch All" : `Fetch ${x} Only`
									}, x))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex gap-1",
									children: [
										"ALL",
										"CAPTURED",
										"UNCAPTURED"
									].map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => setTreatCapture(x),
										className: `px-3 py-2 rounded-full text-xs font-bold border ${treatCapture === x ? x === "CAPTURED" ? "bg-[#059669] text-white" : x === "UNCAPTURED" ? "bg-[#D97706] text-white" : "bg-[#0056D2] text-white" : "bg-white"}`,
										children: x === "ALL" ? "All" : x === "CAPTURED" ? "✓ Captured" : "● Uncaptured"
									}, x))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => exportCsv(`nhis-treatments-${todayStr}.csv`, treatmentsFiltered.map((b) => [
										b.pat?.full_name || "",
										b.pat?.mrn || "",
										b.payer,
										b.pat?.hmo_name || "",
										b.enc?.diagnosis || "",
										b.itemsRx.length,
										b.itemsDiag.length,
										b.dispensed,
										isTreatmentCaptured(b.encId) ? "CAPTURED" : "UNCAPTURED",
										fmtDateOnly(b.created_at)
									]), [
										"Patient",
										"MRN",
										"Payer",
										"HMO",
										"Diagnosis",
										"Drugs",
										"Procedures",
										"Dispensed",
										"Status",
										"Date"
									]),
									className: "bg-[#0F2A44] text-white px-4 py-2 rounded-full text-xs font-bold",
									children: "⬇ Export CSV"
								})
							]
						}),
						treatHmo && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 bg-[#FFFBEB] border border-[#FDE68A] rounded-xl p-2 text-xs flex justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Filtering Treatments by ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: treatHmo })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setTreatHmo(""),
								className: "bg-white border px-3 py-1 rounded-full font-bold",
								children: "✕ Clear HMO Filter"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex justify-between items-center mt-3 text-xs text-gray-500",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								"Showing ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: treatmentsFiltered.length }),
								" patient(s) • Page ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [
									treatPageSafe,
									" / ",
									treatTotalPages
								] }),
								" • 20 per page"
							] })
						}),
						treatPageRows.length === 0 && !loading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-gray-500 mt-3 bg-[#EFF6FF] border rounded-xl p-3",
							children: "No treatments found for this filter / date. Try Date Filter OFF or Fetch All."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "overflow-x-auto border rounded-xl mt-3",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
								className: "w-full text-xs min-w-[900px]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
									className: "bg-[#F1F5F9]",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "text-left p-2",
											children: "#"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "text-left p-2",
											children: "Patient Name"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "text-left p-2",
											children: "HMO / NHIS + ID"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "text-left p-2",
											children: "Diagnosis"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "text-left p-2",
											children: "Drugs"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "text-left p-2",
											children: "Procedures"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "text-left p-2",
											children: "Dispensed"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "text-left p-2",
											children: "Status"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "text-left p-2",
											children: "Date"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { className: "text-left p-2" })
									] })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: treatPageRows.map((b, idx) => {
									const cap = getCapturedTreatment(b.encId);
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
										className: "border-t hover:bg-blue-50",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
												className: "p-2",
												children: (treatPageSafe - 1) * TREAT_PAGE_SIZE + idx + 1
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
												className: "p-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													onClick: () => setSelectedEncounterId(b.encId),
													className: "font-black text-[#0056D2] text-left hover:underline",
													children: b.pat?.full_name || "Patient"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "text-gray-500",
													children: [
														"MRN: ",
														b.pat?.mrn || "—",
														" ",
														b.pat?.is_dependant ? "• Dependant" : "• Principal"
													]
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
												className: "p-2",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: `px-2 py-0.5 rounded-full font-bold text-[10px] ${b.payer === "nhis" ? "bg-[#D1FAE5] text-[#065F46]" : "bg-[#EDE9FE] text-[#5B21B6]"}`,
														children: b.payer.toUpperCase()
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "mt-1 font-bold",
														children: b.payer === "nhis" ? b.pat?.nhis_id || "—" : b.pat?.hmo_enrollee_id || b.pat?.nhis_id || "—"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "text-gray-500",
														children: b.pat?.hmo_name || b.pat?.hmo_provider || "—"
													})
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
												className: "p-2 max-w-[220px]",
												children: b.enc?.diagnosis || b.enc?.chief_complaint || "—"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
												className: "p-2",
												children: [b.itemsRx.length, " drug(s)"]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
												className: "p-2",
												children: [b.itemsDiag.length, " procedure(s)"]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
												className: "p-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "font-bold text-emerald-700",
													children: [
														b.dispensed,
														" / ",
														b.itemsRx.length
													]
												}), " dispensed"]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
												className: "p-2",
												children: cap ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "bg-[#059669] text-white px-2 py-0.5 rounded-full font-bold text-[10px]",
													children: "✓ CAPTURED"
												}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "bg-[#FEF3C7] text-[#92400E] px-2 py-0.5 rounded-full font-bold text-[10px]",
													children: "● UNCATURED"
												})
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
												className: "p-2",
												children: b.created_at ? new Date(b.created_at).toLocaleDateString() : "—"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
												className: "p-2",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex gap-1",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														onClick: () => setSelectedEncounterId(b.encId),
														className: "bg-[#0056D2] text-white px-3 py-1.5 rounded-lg font-bold",
														children: "Open Full →"
													}), !cap && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														onClick: () => captureTreatment(b),
														className: "bg-[#059669] text-white px-3 py-1.5 rounded-lg font-bold",
														children: "✓ Capture & Notify"
													})]
												})
											})
										]
									}, b.encId);
								}) })]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between items-center mt-3 flex-wrap gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									disabled: treatPageSafe <= 1,
									onClick: () => setTreatPage(treatPageSafe - 1),
									className: "bg-white border px-4 py-2 rounded-full text-xs font-bold disabled:opacity-50",
									children: "← Prev"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex gap-1 flex-wrap",
									children: Array.from({ length: treatTotalPages }, (_, i) => i + 1).slice(Math.max(0, treatPageSafe - 3), Math.min(treatTotalPages, treatPageSafe + 2)).map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => setTreatPage(n),
										className: `px-3 py-1.5 rounded-full text-xs font-bold border ${n === treatPageSafe ? "bg-[#0056D2] text-white" : "bg-white"}`,
										children: n
									}, n))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									disabled: treatPageSafe >= treatTotalPages,
									onClick: () => setTreatPage(treatPageSafe + 1),
									className: "bg-white border px-4 py-2 rounded-full text-xs font-bold disabled:opacity-50",
									children: "Next →"
								})
							]
						})
					] }),
					tab === "history" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "font-bold text-[#0F2A44]",
							children: "📜 Approval History — Bulk Per Patient"
						}),
						DateFilterBar,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs text-gray-500 mt-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: historyGrouped.length }),
								" patients • ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: history.length }),
								" services"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-2 mt-3",
							children: historyGrouped.map((g) => {
								const expanded = expandedHistoryId === g.encId;
								const captured = isCaptured(g.encId);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "border rounded-xl bg-white overflow-hidden",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										onClick: () => setExpandedHistoryId(expanded ? null : g.encId),
										className: "w-full text-left flex justify-between gap-3 p-3 text-xs items-center",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "font-black",
											children: [
												g.pat?.full_name || "—",
												" ",
												isOverAgeDependant(g.pat) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-[10px] bg-red-600 text-white px-1 rounded",
													children: ["⛔ ", overAgeLabel(g.pat)]
												}) : null
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-gray-500",
											children: [
												"MRN: ",
												g.pat?.mrn || "—",
												" • ",
												g.payer.toUpperCase(),
												" • ",
												new Date(g.created_at).toLocaleDateString()
											]
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-[10px] font-black bg-blue-100 text-blue-800 px-2 py-1 rounded-full",
											children: [g.items.length, " service(s)"]
										})]
									}), expanded && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "border-t bg-[#F8FAFC] p-3 text-xs space-y-2",
										children: [g.items.map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex justify-between gap-2 bg-white border rounded-lg p-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
												h.kind === "PHARMACY" ? "💊" : "🧪",
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: cleanMed(h.label) }),
												h.status === "APPROVED" || h.status === "DISPENSED" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "ml-2 text-[10px] bg-[#D1FAE5] text-[#065F46] px-2 py-0.5 rounded-full font-bold",
													children: ["→ ", h.kind === "PHARMACY" ? "Pharmacy" : h.diag ? deptForDiag(h.diag) === "RADIOLOGY" ? "Radiology" : "Lab" : "Lab"]
												}) : null
											] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: `px-2 py-0.5 rounded-full text-[10px] font-bold ${h.status === "APPROVED" || h.status === "DISPENSED" ? "bg-[#059669] text-white" : "bg-[#DC2626] text-white"}`,
												children: h.status
											})]
										}, h.id)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex gap-2 flex-wrap",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												onClick: () => setSelectedEncounterId(g.encId),
												className: "bg-white border px-3 py-2 rounded-full font-bold",
												children: "Open Full Patient Page →"
											}), captured ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												onClick: () => setTab("captured"),
												className: "bg-[#059669] text-white px-4 py-2 rounded-full font-bold",
												children: "✓ CAPTURED →"
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												onClick: () => {
													const batch = g.batch || batches.find((x) => x.encId === g.encId);
													if (batch) captureTreatment(batch);
												},
												className: "bg-[#0056D2] text-white px-4 py-2 rounded-full font-bold",
												children: "🧾 CAPTURE TREATMENT"
											})]
										})]
									})]
								}, g.encId);
							})
						})
					] }),
					tab === "captured" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "font-bold text-[#0F2A44]",
							children: "🧾 Captured Bills"
						}),
						DateFilterBar,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs text-gray-500 mt-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: capturedFiltered.length }),
								" captured • Total: ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: naira(capturedFiltered.reduce((t, c) => t + c.total, 0)) }),
								" • For full treatment captures, see ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => setTab("treatments"),
									className: "text-[#0056D2] font-bold underline",
									children: "Captured Treatments →"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-2 mt-3",
							children: capturedFiltered.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between gap-3 border-2 border-[#A7F3D0] bg-[#ECFDF5] rounded-xl p-3 text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "font-black",
										children: [
											"🧾 ",
											c.patientName,
											" ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[10px] bg-[#059669] text-white px-2 py-0.5 rounded-full",
												children: "✓ CAPTURED"
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-gray-600",
										children: [
											"MRN: ",
											c.mrn,
											" • ",
											c.payer.toUpperCase(),
											" • Total ",
											naira(c.total)
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mt-1",
										children: new Date(c.capturedAt).toLocaleString()
									})
								] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => setSelectedEncounterId(c.encId),
									className: "bg-[#0056D2] text-white px-3 py-2 rounded-lg font-bold h-fit",
									children: "Open Patient →"
								})]
							}, c.encId))
						})
					] }),
					tab === "register" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between items-center flex-wrap gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "font-bold text-[#0F2A44]",
								children: "➕ Register Patient — NHIS / HMO (Principal + Dependants)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: goFrontDesk,
								className: "bg-[#0056D2] text-white px-5 py-2.5 rounded-full text-xs font-bold",
								children: "🏥 ← Back to Front Desk"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs mt-2 bg-[#ECFDF5] border border-[#A7F3D0] rounded-xl p-3",
							children: [
								"👶 ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "18-year rule = CHILD dependants only" }),
								" (Child / Son / Daughter). ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Spouse dependant has NO age limit" }),
								" and can be registered at any age. \xA0•\xA0 No authorization code is ever needed."
							]
						}),
						regMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs mt-2 bg-[#ECFDF5] border border-[#A7F3D0] rounded-xl p-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: regMsg }), lastRegisteredId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-2 mt-2 flex-wrap",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										disabled: vitalsBusy === lastRegisteredId,
										onClick: async () => {
											const pat = patMap[lastRegisteredId] || {
												id: lastRegisteredId,
												full_name: regForm.full_name,
												payer_type: regForm.payer_type
											};
											await sendToVitals(pat);
										},
										className: "bg-[#0F766E] text-white px-4 py-2 rounded-full font-bold",
										children: "🩺 Send Principal to Vitals →"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => {
											resetRegForm();
											setRegMsg("");
											setLastRegisteredId(null);
										},
										className: "bg-white border px-4 py-2 rounded-full font-bold",
										children: "➕ Register Another"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: goFrontDesk,
										className: "bg-[#0056D2] text-white px-4 py-2 rounded-full font-bold",
										children: "🏥 ← Back to Front Desk"
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 bg-[#EFF6FF] border border-[#BFDBFE] rounded-xl p-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-bold text-xs",
									children: "👤 PRINCIPAL — Main Enrollee"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid md:grid-cols-3 gap-3 mt-3 text-xs",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Full Name *", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											value: regForm.full_name,
											onChange: (e) => setRegForm({
												...regForm,
												full_name: e.target.value
											}),
											placeholder: "e.g. Amina Musa",
											className: "nhis-in-1 w-full mt-1 border rounded-lg px-3 py-2 bg-white"
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Payer *", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											value: regForm.payer_type,
											onChange: (e) => setRegForm({
												...regForm,
												payer_type: e.target.value,
												nhis_id: e.target.value === "nhis" ? regForm.nhis_id : "",
												hmo_enrollee_id: e.target.value === "hmo" ? regForm.hmo_enrollee_id : ""
											}),
											className: "nhis-sel-1 w-full mt-1 border rounded-lg px-3 py-2 bg-white",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "nhis",
												children: "NHIS / NHIA"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "hmo",
												children: "HMO"
											})]
										})] }),
										regForm.payer_type === "nhis" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["NHIS ID", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											value: regForm.nhis_id,
											onChange: (e) => setRegForm({
												...regForm,
												nhis_id: e.target.value
											}),
											placeholder: "e.g. 7464563-1",
											className: "nhis-in-2 w-full mt-1 border rounded-lg px-3 py-2 bg-white"
										})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["HMO Enrollee ID", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											value: regForm.hmo_enrollee_id,
											onChange: (e) => setRegForm({
												...regForm,
												hmo_enrollee_id: e.target.value
											}),
											placeholder: "e.g. HMO-789",
											className: "nhis-in-3 w-full mt-1 border rounded-lg px-3 py-2 bg-white"
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Name of HMO", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											value: regForm.hmo_name,
											onChange: (e) => setRegForm({
												...regForm,
												hmo_name: e.target.value
											}),
											placeholder: "e.g. MARINA HMO",
											className: "nhis-in-4 w-full mt-1 border rounded-lg px-3 py-2 bg-white"
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Phone", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											value: regForm.phone,
											onChange: (e) => setRegForm({
												...regForm,
												phone: e.target.value
											}),
											className: "nhis-in-5 w-full mt-1 border rounded-lg px-3 py-2 bg-white"
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Gender", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											value: regForm.gender,
											onChange: (e) => setRegForm({
												...regForm,
												gender: e.target.value
											}),
											className: "nhis-sel-2 w-full mt-1 border rounded-lg px-3 py-2 bg-white",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Female" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Male" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Other" })
											]
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Date of Birth", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "date",
											value: regForm.date_of_birth,
											onChange: (e) => setRegForm({
												...regForm,
												date_of_birth: e.target.value
											}),
											className: "nhis-in-6 w-full mt-1 border rounded-lg px-3 py-2 bg-white"
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "md:col-span-3",
											children: ["Address", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												value: regForm.address,
												onChange: (e) => setRegForm({
													...regForm,
													address: e.target.value
												}),
												className: "nhis-in-1 w-full mt-1 border rounded-lg px-3 py-2 bg-white"
											})]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] text-gray-600 mt-2",
									children: regForm.payer_type === "nhis" ? "NHIS / NHIA — fill only: Name, NHIS ID, Name of HMO, Phone, Gender, Address, Date of Birth." : "HMO — fill only: Name, HMO Enrollee ID, Name of HMO, Phone, Gender, Address, Date of Birth. No NHIS ID for HMO."
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 bg-[#FFFBEB] border border-[#FDE68A] rounded-xl p-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-bold text-xs",
									children: "👨👩👧 NEXT OF KIN — Optional"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] text-gray-600 mt-1",
									children: "Optional — leave blank if not available. Only Name, Phone and Address."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid md:grid-cols-3 gap-3 mt-3 text-xs",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Next of Kin Name (Optional)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											value: regForm.next_of_kin_name,
											onChange: (e) => setRegForm({
												...regForm,
												next_of_kin_name: e.target.value
											}),
											placeholder: "e.g. Musa Ahmed",
											className: "nhis-in-2 w-full mt-1 border rounded-lg px-3 py-2 bg-white"
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Next of Kin Phone (Optional)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											value: regForm.next_of_kin_phone,
											onChange: (e) => setRegForm({
												...regForm,
												next_of_kin_phone: e.target.value
											}),
											placeholder: "e.g. 0803...",
											className: "nhis-in-3 w-full mt-1 border rounded-lg px-3 py-2 bg-white"
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Next of Kin Address (Optional)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											value: regForm.next_of_kin_address,
											onChange: (e) => setRegForm({
												...regForm,
												next_of_kin_address: e.target.value
											}),
											placeholder: "Same as patient or other address",
											className: "nhis-in-4 w-full mt-1 border rounded-lg px-3 py-2 bg-white"
										})] })
									]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 bg-[#F5F3FF] border border-[#DDD6FE] rounded-xl p-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between items-center",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "font-bold text-xs",
										children: [
											"👶 DEPENDANTS — ",
											dependants.length,
											" added"
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setDependants([...dependants, { ...EMPTY_DEPENDANT }]),
										className: "bg-[#7C3AED] text-white px-4 py-2 rounded-full text-xs font-bold",
										children: "+ Add Dependant"
									})]
								}),
								dependants.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-gray-500 mt-2",
									children: "No dependants yet. Click + Add Dependant if Principal came with family."
								}),
								dependants.map((d, idx) => {
									const age = getAge(d.date_of_birth);
									const isSpouseRow = String(d.relationship || "").toLowerCase().includes("spouse");
									const isChildRow = isChildDependant({ relationship: d.relationship });
									const over = regForm.payer_type === "nhis" && isChildRow && age !== null && age > 18;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: `grid md:grid-cols-5 gap-2 mt-3 text-xs bg-white border rounded-xl p-3 ${over ? "border-red-400 bg-red-50" : ""}`,
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
												className: "md:col-span-2",
												children: [
													"Dependant ",
													idx + 1,
													" Full Name *",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
														value: d.full_name,
														onChange: (e) => {
															const n = [...dependants];
															n[idx] = {
																...n[idx],
																full_name: e.target.value
															};
															setDependants(n);
														},
														className: "nhis-in-5 w-full mt-1 border rounded-lg px-3 py-2"
													})
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Relationship", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
												value: d.relationship,
												onChange: (e) => {
													const n = [...dependants];
													n[idx] = {
														...n[idx],
														relationship: e.target.value
													};
													setDependants(n);
												},
												className: "nhis-sel-3 w-full mt-1 border rounded-lg px-3 py-2",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Child" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Spouse" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Son" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Daughter" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Father" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Mother" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Other" })
												]
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Gender", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
												value: d.gender,
												onChange: (e) => {
													const n = [...dependants];
													n[idx] = {
														...n[idx],
														gender: e.target.value
													};
													setDependants(n);
												},
												className: "nhis-sel-4 w-full mt-1 border rounded-lg px-3 py-2",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Female" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Male" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Other" })
												]
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["DOB *", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "date",
												value: d.date_of_birth,
												onChange: (e) => {
													const n = [...dependants];
													n[idx] = {
														...n[idx],
														date_of_birth: e.target.value
													};
													setDependants(n);
												},
												className: "nhis-in-6 w-full mt-1 border rounded-lg px-3 py-2"
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Phone (optional)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												value: d.phone,
												onChange: (e) => {
													const n = [...dependants];
													n[idx] = {
														...n[idx],
														phone: e.target.value
													};
													setDependants(n);
												},
												className: "nhis-in-1 w-full mt-1 border rounded-lg px-3 py-2"
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
												className: "md:col-span-5",
												children: [
													regForm.payer_type === "nhis" ? "NHIS ID — for THIS dependant" : "HMO Enrollee ID — for THIS dependant",
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "block text-[10px] font-normal text-gray-500 mt-0.5",
														children: [
															"Each dependant has their OWN ID. ",
															regForm.payer_type === "nhis" ? "e.g. NHIS-123456." : "e.g. HMO-789.",
															" Leave empty to use Principal's ID."
														]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
														value: d.id_number,
														onChange: (e) => {
															const n = [...dependants];
															n[idx] = {
																...n[idx],
																id_number: e.target.value
															};
															setDependants(n);
														},
														placeholder: regForm.payer_type === "nhis" ? "e.g. NHIS-123456 — leave empty = use Principal's ID" : "e.g. HMO-789 — leave empty = use Principal's ID",
														className: "nhis-in-2 w-full mt-1 border-2 border-[#C4B5FD] rounded-lg px-3 py-2.5 bg-[#F5F3FF] font-bold placeholder:font-normal"
													})
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "md:col-span-5 flex justify-between items-center flex-wrap gap-2",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "text-gray-500",
														children: [
															"Inherits: ",
															regForm.payer_type.toUpperCase(),
															age !== null ? ` • Age: ${age} yrs` : "",
															" • ID: ",
															d.id_number ? d.id_number : `Uses Principal's ID (${regForm.payer_type === "nhis" ? regForm.nhis_id || "—" : regForm.hmo_enrollee_id || "—"})`
														]
													}),
													over ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "bg-red-600 text-white px-2 py-1 rounded-full font-bold",
														children: "⛔ OVER AGE CHILD (NHIS) — Will be flagged"
													}) : isSpouseRow && age !== null && age > 18 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "bg-[#D1FAE5] text-[#065F46] px-2 py-1 rounded-full font-bold",
														children: "✓ Spouse — No age limit, OK"
													}) : regForm.payer_type === "hmo" && age !== null && age > 18 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "bg-[#D1FAE5] text-[#065F46] px-2 py-1 rounded-full font-bold",
														children: "✓ HMO — No age limit, OK"
													}) : null,
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														onClick: () => setDependants(dependants.filter((_, i) => i !== idx)),
														className: "text-red-600 font-bold",
														children: "✕ Remove"
													})
												]
											})
										]
									}, idx);
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2 mt-4 flex-wrap",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								disabled: regBusy,
								onClick: registerPatient,
								className: "bg-[#059669] text-white px-6 py-3 rounded-full text-xs font-bold disabled:opacity-50",
								children: regBusy ? "REGISTERING..." : `✓ REGISTER PRINCIPAL${dependants.filter((d) => d.full_name.trim()).length ? ` + ${dependants.filter((d) => d.full_name.trim()).length} DEPENDANT(S)` : ""}`
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: goFrontDesk,
								className: "bg-[#0056D2] text-white px-6 py-3 rounded-full text-xs font-bold",
								children: "🏥 ← Back to Front Desk"
							})]
						})
					] }),
					tab === "eligibility" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between items-center flex-wrap gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "font-bold text-[#0F2A44]",
								children: "✅ Eligibility — Verify Patient by Patient ID (Standalone Page)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: `text-xs px-3 py-1 rounded-full font-bold ${eligApiUrl.trim() ? "bg-[#059669] text-white" : "bg-[#FEF3C7] text-[#92400E]"}`,
								children: eligApiUrl.trim() ? "● LIVE API CONNECTED" : "● API NOT CONNECTED YET — READY"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-gray-500 mt-1",
							children: "Select a patient by Patient ID (MRN / NHIS ID / HMO Enrollee ID) below, then click Check Eligibility. When you connect the HMO or NHIS API, this page will call that API automatically. Until then it uses a local check (ID on file + over-age rule) so you can work today."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid md:grid-cols-2 gap-3 mt-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "border rounded-xl p-3 bg-[#F8FAFC]",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-bold text-xs",
										children: "🔍 1. Select Patient by Patient ID"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: eligSearch,
										onChange: (e) => {
											setEligSearch(e.target.value);
										},
										placeholder: "Search by Name / MRN / NHIS ID / HMO Enrollee ID / Phone...",
										className: "nhis-in-3 w-full mt-2 border rounded-full px-4 py-2.5 text-xs bg-white"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "block text-xs font-bold mt-3",
										children: ["Or pick from list — Patient ID *", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											value: eligSelectedPatId || "",
											onChange: (e) => setEligSelectedPatId(e.target.value || null),
											className: "nhis-sel-5 w-full mt-1 border rounded-lg px-3 py-2 bg-white text-xs",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "",
												children: "— Select Patient ID —"
											}), eligPatients.map((pp) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
												value: pp.id,
												children: [
													pp.full_name,
													" — MRN ",
													pp.mrn,
													" — ",
													pp.nhis_id ? `NHIS ${pp.nhis_id}` : `HMO ${pp.hmo_enrollee_id || ""}`,
													" — ",
													pp.hmo_name || ""
												]
											}, pp.id))]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1 mt-2 max-h-[320px] overflow-y-auto",
										children: [eligPatients.map((pp) => {
											const over = isOverAgeDependant(pp);
											return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												onClick: () => setEligSelectedPatId(pp.id),
												className: `w-full text-left border rounded-lg p-2 bg-white text-xs hover:bg-blue-50 ${eligSelectedPatId === pp.id ? "border-[#0056D2] ring-2 ring-blue-200" : ""}`,
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: pp.full_name }),
													" ",
													pp.is_dependant ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-[10px] bg-amber-100 px-1 rounded font-bold",
														children: "DEPENDANT"
													}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-[10px] bg-blue-100 px-1 rounded font-bold",
														children: "PRINCIPAL"
													}),
													" ",
													over ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "text-[10px] bg-red-600 text-white px-1 rounded font-bold",
														children: ["⛔ ", overAgeLabel(pp)]
													}) : null,
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "text-gray-500",
														children: [
															"Patient ID: MRN ",
															pp.mrn,
															" • NHIS ",
															pp.nhis_id || "—",
															" • HMO Enrollee ",
															pp.hmo_enrollee_id || "—",
															" • HMO ",
															pp.hmo_name || pp.hmo_provider || "—"
														]
													})
												]
											}, pp.id);
										}), eligPatients.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-gray-500 bg-white border rounded-lg p-2",
											children: "No NHIS/HMO patient found. Register the patient first."
										})]
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "border rounded-xl p-3 bg-[#EFF6FF]",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "font-bold text-xs",
										children: ["✅ 2. Verify — ", eligSelectedPat ? eligSelectedPat.full_name : "Select a patient on the left"]
									}),
									!eligSelectedPat && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-gray-500 mt-2 bg-white border rounded-lg p-2",
										children: "Pick a patient by ID to verify. You will see their full ID, HMO/NHIS, age, and eligibility result."
									}),
									eligSelectedPat && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-xs mt-2 space-y-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "bg-white border rounded-lg p-3",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "font-bold",
														children: "👤 Patient"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "mt-1",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: eligSelectedPat.full_name }),
															" • ",
															eligSelectedPat.is_dependant ? "Dependant" : "Principal",
															" • ",
															getAge(eligSelectedPat.date_of_birth) ?? "—",
															" yrs • ",
															eligSelectedPat.gender || "—"
														]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "text-gray-600 mt-1",
														children: [
															"MRN: ",
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: eligSelectedPat.mrn }),
															" • NHIS ID: ",
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: eligSelectedPat.nhis_id || "—" }),
															" • HMO Enrollee ID: ",
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: eligSelectedPat.hmo_enrollee_id || "—" })
														]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "text-gray-600",
														children: [
															"HMO: ",
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: eligSelectedPat.hmo_name || eligSelectedPat.hmo_provider || "—" }),
															" • Payer: ",
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: getPayer({ payer_type: eligSelectedPat.payer_type }, eligSelectedPat).toUpperCase() }),
															" • Phone: ",
															eligSelectedPat.phone || "—"
														]
													}),
													isOverAgeDependant(eligSelectedPat) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "mt-1 bg-red-50 border border-red-200 rounded-lg p-2 text-red-700 font-bold",
														children: [
															"⛔ ",
															overAgeLabel(eligSelectedPat),
															" — NHIS CHILD dependant over 18 is NOT eligible. Spouse has no age limit."
														]
													})
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "bg-white border rounded-lg p-3",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "font-bold",
														children: "⚙ Eligibility Check Settings"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "grid grid-cols-2 gap-2 mt-2",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Payer to check", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
															value: eligPayer,
															onChange: (e) => setEligPayer(e.target.value),
															className: "nhis-sel-6 w-full mt-1 border rounded-lg px-2 py-1.5 bg-white",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "NHIS" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "HMO" })]
														})] })
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
														className: "block mt-2",
														children: ["HMO / NHIS API URL (paste when connected)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
															value: eligApiUrl,
															onChange: (e) => setEligApiUrl(e.target.value),
															placeholder: "https://api.hmo.com/eligibility",
															className: "nhis-in-4 w-full mt-1 border rounded-lg px-3 py-2 bg-white"
														})]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
														className: "block mt-2",
														children: ["API Key / Token (paste when connected)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
															value: eligApiKey,
															onChange: (e) => setEligApiKey(e.target.value),
															placeholder: "Paste API key here - kept on this device",
															className: "nhis-in-5 w-full mt-1 border rounded-lg px-3 py-2 bg-white"
														})]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														onClick: saveEligConfig,
														className: "mt-2 bg-white border px-4 py-2 rounded-full font-bold",
														children: "💾 Save API Settings"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-[11px] text-gray-500 mt-1",
														children: "This page is READY for the live API: when URL is set, Check will POST patient_id + member_id + payer to that URL. Until then it uses local check."
													})
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												disabled: eligChecking,
												onClick: checkEligibility,
												className: "w-full bg-[#0056D2] text-white px-4 py-3 rounded-full font-bold",
												children: eligChecking ? "CHECKING..." : "✅ CHECK ELIGIBILITY NOW"
											}),
											eligResult && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: `border rounded-xl p-3 ${String(eligResult.status || "").includes("NOT") ? "bg-red-50 border-red-200" : "bg-[#ECFDF5] border-[#A7F3D0]"}`,
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "font-black",
														children: eligResult.status
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "mt-1",
														children: eligResult.message
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "text-gray-500 mt-1",
														children: [
															"Source: ",
															eligResult.source,
															" • Member ID: ",
															eligResult.memberId,
															" • HMO: ",
															eligResult.payerName,
															" • ",
															new Date(eligResult.checkedAt).toLocaleString()
														]
													}),
													eligResult.apiReady && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "mt-1 bg-amber-100 text-amber-800 px-2 py-1 rounded-lg font-bold",
														children: eligResult.apiReady
													}),
													eligResult.fallback && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "mt-2 bg-white border rounded-lg p-2",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
															className: "font-bold",
															children: "Fallback — Local Check:"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
															eligResult.fallback.status,
															" — ",
															eligResult.fallback.message
														] })]
													}),
													eligResult.apiRaw && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
														className: "mt-2 bg-white border rounded-lg p-2 text-[10px] overflow-x-auto",
														children: JSON.stringify(eligResult.apiRaw, null, 2)
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex gap-2 mt-2",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															onClick: () => {
																if (eligSelectedPat) sendToVitals(eligSelectedPat);
															},
															className: "bg-[#0F766E] text-white px-3 py-2 rounded-full font-bold",
															children: "🩺 Send to Vitals →"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															onClick: goFrontDesk,
															className: "bg-[#0056D2] text-white px-3 py-2 rounded-full font-bold",
															children: "🏥 ← Back to Front Desk"
														})]
													})
												]
											})
										]
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 border rounded-xl p-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "font-bold text-xs",
								children: [
									"🕘 Eligibility Check History (",
									eligHistory.length,
									")"
								]
							}), eligHistory.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-gray-500 mt-1",
								children: "No checks yet. Check a patient above and it will be logged here."
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "space-y-1 mt-2",
								children: eligHistory.slice(0, 10).map((h, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between gap-2 border rounded-lg p-2 text-xs bg-white",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: h.patientName }),
										" • MRN ",
										h.mrn,
										" • ",
										h.status
									] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-gray-500",
										children: new Date(h.checkedAt).toLocaleString()
									})]
								}, i))
							})]
						})
					] }),
					tab === "claims" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between items-center flex-wrap gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "font-bold text-[#0F2A44]",
								children: "📋 Claims — Everything Captured, Ready to Bill HMO / NHIS"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-xs bg-[#D1FAE5] text-[#065F46] px-3 py-1 rounded-full font-bold",
								children: [
									claimsUnified.length,
									" claims • ",
									naira(claimsTotal)
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-gray-500 mt-1",
							children: "ONE list now — Treatments + Bills merged, duplicates removed. A treatment captured on the patient page appears here once, not twice."
						}),
						DateFilterBar,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2 mt-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: claimsSearch,
									onChange: (e) => setClaimsSearch(e.target.value),
									placeholder: "Search patient, MRN, HMO...",
									className: "nhis-in-6 flex-1 min-w-[200px] border rounded-full px-4 py-2 text-xs"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex gap-1",
									children: [
										"ALL",
										"NHIS",
										"HMO"
									].map((pp) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => setClaimsPayer(pp),
										className: `px-3 py-2 rounded-full text-xs font-bold border ${claimsPayer === pp ? "bg-[#0056D2] text-white" : "bg-white"}`,
										children: pp
									}, pp))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => exportCsv(`nhis-claims-${todayStr}.csv`, claimsUnified.map((c) => [
										c.patientName,
										c.mrn,
										c.payer,
										c.hmoName,
										naira(c.total),
										c.count,
										c.source,
										fmtDateOnly(c.capturedAt),
										c.capturedBy
									]), [
										"Patient",
										"MRN",
										"Payer",
										"HMO",
										"Total (₦)",
										"Items",
										"Source",
										"Captured",
										"Captured By"
									]),
									className: "bg-[#0F2A44] text-white px-4 py-2 rounded-full text-xs font-bold",
									children: "⬇ Export Claims CSV"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => navigate({ to: "/hospital-billing" }),
									className: "bg-[#0056D2] text-white px-4 py-2 rounded-full text-xs font-bold",
									children: "→ Open Billing"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid md:grid-cols-3 gap-3 mt-3 text-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-[#ECFDF5] border border-[#A7F3D0] rounded-xl p-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-bold",
										children: "Total Claimable"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-black text-lg mt-1",
										children: naira(claimsTotal)
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-[#EFF6FF] border border-[#BFDBFE] rounded-xl p-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-bold",
										children: "NHIS Claims"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "font-black text-lg mt-1",
										children: [
											naira(claimsUnified.filter((c) => c.payer === "nhis").reduce((t, c) => t + Number(c.total || 0), 0)),
											" • ",
											claimsUnified.filter((c) => c.payer === "nhis").length,
											" claims"
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-[#F5F3FF] border border-[#DDD6FE] rounded-xl p-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-bold",
										children: "HMO Claims"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "font-black text-lg mt-1",
										children: [
											naira(claimsUnified.filter((c) => c.payer === "hmo").reduce((t, c) => t + Number(c.total || 0), 0)),
											" • ",
											claimsUnified.filter((c) => c.payer === "hmo").length,
											" claims"
										]
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2 mt-3",
							children: [claimsUnified.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-gray-500 bg-[#EFF6FF] border rounded-xl p-3",
								children: "No captured claims yet. Capture a treatment first — it will appear here automatically."
							}), claimsUnified.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between gap-3 border rounded-xl p-3 text-xs bg-white",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "font-black",
									children: [
										c.patientName,
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "ml-1 bg-[#D1FAE5] text-[#065F46] px-2 py-0.5 rounded-full text-[10px]",
											children: ["✓ ", c.source.toUpperCase()]
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-gray-500",
									children: [
										"MRN ",
										c.mrn,
										" • ",
										c.payer.toUpperCase(),
										" • ",
										c.hmoName || "—",
										" • ",
										c.count,
										" item(s) • Captured ",
										fmtDateOnly(c.capturedAt),
										" by ",
										c.capturedBy
									]
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-right",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-black",
										children: naira(c.total)
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => setSelectedEncounterId(c.encId),
										className: "mt-1 bg-[#0056D2] text-white px-3 py-1.5 rounded-lg font-bold",
										children: "Open →"
									})]
								})]
							}, c.encId))]
						})
					] }),
					tab === "hmo" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between items-center flex-wrap gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "font-bold text-[#0F2A44]",
								children: "🏥 HMO List — Live From Your Patients"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-xs bg-[#D1FAE5] text-[#065F46] px-3 py-1 rounded-full font-bold",
								children: [
									hmoStats.length,
									" HMO / NHIS • ",
									hmoStats.reduce((t, h) => t + h.patients, 0),
									" patients"
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-gray-500 mt-1",
							children: "Built from real registered patients + visits, not a hardcoded list. Tap an HMO to filter Treatments to that HMO."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							value: hmoSearch,
							onChange: (e) => setHmoSearch(e.target.value),
							placeholder: "Search HMO / NHIS...",
							className: "nhis-in-1 w-full mt-3 border rounded-full px-4 py-2 text-xs"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid md:grid-cols-2 gap-2 mt-3 text-xs",
							children: [hmoStatsFiltered.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-gray-500 bg-[#EFF6FF] border rounded-xl p-3 md:col-span-2",
								children: "No HMO / NHIS patients yet. Register a patient and it will appear here."
							}), hmoStatsFiltered.map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => {
									setTreatSearch("");
									setTreatPayer("ALL");
									setTreatCapture("ALL");
									setTreatHmo(h.name);
									setTab("treatments");
								},
								className: "text-left border rounded-xl p-3 bg-white hover:border-[#0056D2]",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-black",
										children: h.name
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-gray-500 mt-1",
										children: [
											h.patients,
											" patient(s) • ",
											h.visits,
											" visit(s) • ",
											h.captured,
											" captured"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[#0056D2] font-bold mt-1",
										children: "View treatments →"
									})
								]
							}, h.name))]
						}),
						treatHmo && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 bg-[#FFFBEB] border border-[#FDE68A] rounded-xl p-3 text-xs",
							children: [
								"Filtering Treatments by ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: treatHmo }),
								" — clear it on the Treatments tab to see all."
							]
						})
					] }),
					tab === "copay" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between items-center flex-wrap gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "font-bold text-[#0F2A44]",
								children: "💳 Copay — NHIS Drugs ONLY (10%)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-xs bg-[#FEF3C7] text-[#92400E] px-3 py-1 rounded-full font-bold",
								children: ["Due: ", naira(copayTotals.copay)]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-gray-500 mt-1",
							children: "NHIS: patient pays 10% of drugs only at Cashier. Labs / scans / radiology = ₦0. HMO: patient pays ₦0 on everything. This is calculated from the real drug prices on each visit."
						}),
						DateFilterBar,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2 mt-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: copaySearch,
									onChange: (e) => setCopaySearch(e.target.value),
									placeholder: "Search patient, MRN...",
									className: "nhis-in-2 flex-1 min-w-[200px] border rounded-full px-4 py-2 text-xs"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex gap-1",
									children: [
										"ALL",
										"NHIS",
										"HMO"
									].map((pp) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => setReportPayer(pp),
										className: `px-3 py-2 rounded-full text-xs font-bold border ${reportPayer === pp ? "bg-[#0056D2] text-white" : "bg-white"}`,
										children: pp
									}, pp))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => exportCsv(`nhis-copay-${todayStr}.csv`, copayRows.map((r) => [
										r.batch.pat?.full_name || "",
										r.batch.pat?.mrn || "",
										r.batch.payer,
										naira(r.copay.drugTotal),
										naira(r.copay.copay),
										naira(r.copay.hmoPays),
										r.copay.label
									]), [
										"Patient",
										"MRN",
										"Payer",
										"Drug Total (₦)",
										"Copay Due (₦)",
										"HMO/NHIS Pays (₦)",
										"Rule"
									]),
									className: "bg-[#0F2A44] text-white px-4 py-2 rounded-full text-xs font-bold",
									children: "⬇ Export Copay CSV"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => navigate({ to: "/hospital-billing" }),
									className: "bg-[#0056D2] text-white px-4 py-2 rounded-full text-xs font-bold",
									children: "Open Billing →"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid md:grid-cols-3 gap-3 mt-3 text-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-[#ECFDF5] border border-[#A7F3D0] rounded-xl p-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-bold",
										children: "Drug Total (all visits)"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-black text-lg mt-1",
										children: naira(copayTotals.drugTotal)
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-[#FFFBEB] border border-[#FDE68A] rounded-xl p-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-bold",
											children: "Patient Copay Due"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-black text-lg mt-1",
											children: naira(copayTotals.copay)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-gray-500",
											children: "NHIS 10% drugs only"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-[#EFF6FF] border border-[#BFDBFE] rounded-xl p-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-bold",
										children: "HMO / NHIS Pays"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-black text-lg mt-1",
										children: naira(copayTotals.hmoPays)
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "overflow-x-auto border rounded-xl mt-3",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
								className: "w-full text-xs min-w-[700px]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
									className: "bg-[#F1F5F9]",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "text-left p-2",
											children: "Patient"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "text-left p-2",
											children: "Payer"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "text-left p-2",
											children: "Drug Total"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "text-left p-2",
											children: "Copay Due"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "text-left p-2",
											children: "HMO / NHIS Pays"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "text-left p-2",
											children: "Rule"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { className: "text-left p-2" })
									] })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: copayRows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
									className: "border-t",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
											className: "p-2 font-bold",
											children: [r.batch.pat?.full_name || "—", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "font-normal text-gray-500",
												children: ["MRN ", r.batch.pat?.mrn || "—"]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-2",
											children: r.batch.payer.toUpperCase()
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-2",
											children: naira(r.copay.drugTotal)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-2 font-black",
											children: naira(r.copay.copay)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-2",
											children: naira(r.copay.hmoPays)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-2 text-gray-500",
											children: r.copay.label
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-2",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												onClick: () => setSelectedEncounterId(r.batch.encId),
												className: "bg-[#0056D2] text-white px-3 py-1.5 rounded-lg font-bold",
												children: "Open →"
											})
										})
									]
								}, r.batch.encId)) })]
							})
						}),
						copayRows.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-gray-500 mt-3 bg-[#EFF6FF] border rounded-xl p-3",
							children: "No visits in this filter / date. Try Date Filter OFF."
						})
					] }),
					tab === "reports" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "font-bold text-[#0F2A44]",
							children: "📈 Reports — Live Totals"
						}),
						DateFilterBar,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2 mt-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex gap-1",
								children: [
									"ALL",
									"NHIS",
									"HMO"
								].map((pp) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => setReportPayer(pp),
									className: `px-3 py-2 rounded-full text-xs font-bold border ${reportPayer === pp ? "bg-[#0056D2] text-white" : "bg-white"}`,
									children: pp
								}, pp))
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => exportCsv(`nhis-report-${todayStr}.csv`, [
									["Visits", reportTotals.visits],
									["Pending vetting", reportTotals.pending],
									["Approved / Dispensed", reportTotals.approved],
									["Rejected", reportTotals.rejected],
									["Treatments captured", reportTotals.captured],
									["Captured value (₦)", naira(reportTotals.capturedValue)],
									["Drug total (₦)", naira(reportTotals.drugTotal)],
									["Copay due (₦)", naira(reportTotals.copayDue)]
								], ["Metric", "Value"]),
								className: "bg-[#0F2A44] text-white px-4 py-2 rounded-full text-xs font-bold",
								children: "⬇ Export Report CSV"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid md:grid-cols-3 gap-3 mt-3 text-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-[#EFF6FF] border border-[#BFDBFE] rounded-xl p-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-bold",
										children: "Visits"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-black text-lg mt-1",
										children: reportTotals.visits
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-[#FFFBEB] border border-[#FDE68A] rounded-xl p-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-bold",
										children: "Pending Vetting"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-black text-lg mt-1",
										children: reportTotals.pending
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-[#ECFDF5] border border-[#A7F3D0] rounded-xl p-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-bold",
										children: "Approved / Dispensed"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-black text-lg mt-1",
										children: reportTotals.approved
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-[#FEE2E2] border border-[#FECACA] rounded-xl p-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-bold",
										children: "Rejected"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-black text-lg mt-1",
										children: reportTotals.rejected
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-[#ECFDF5] border border-[#A7F3D0] rounded-xl p-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-bold",
										children: "Treatments Captured"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "font-black text-lg mt-1",
										children: [
											reportTotals.captured,
											" / ",
											treatmentsAll.length
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-[#F5F3FF] border border-[#DDD6FE] rounded-xl p-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-bold",
										children: "Captured Value"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-black text-lg mt-1",
										children: naira(reportTotals.capturedValue)
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-[#FFFBEB] border border-[#FDE68A] rounded-xl p-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-bold",
										children: "Copay Due (NHIS 10% drugs)"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-black text-lg mt-1",
										children: naira(reportTotals.copayDue)
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-[#EFF6FF] border border-[#BFDBFE] rounded-xl p-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-bold",
										children: "Drug Total"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-black text-lg mt-1",
										children: naira(reportTotals.drugTotal)
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-[#ECFDF5] border border-[#A7F3D0] rounded-xl p-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-bold",
										children: "Captured Bills (old)"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "font-black text-lg mt-1",
										children: [
											capturedList.length,
											" • ",
											naira(capturedList.reduce((t, c) => t + c.total, 0))
										]
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 border rounded-xl p-3 text-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-bold",
									children: "By HMO / NHIS"
								}),
								hmoStats.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-gray-500 mt-1",
									children: "No HMO data yet."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "space-y-1 mt-2",
									children: hmoStats.map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between border rounded-lg p-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-bold",
											children: h.name
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-gray-500",
											children: [
												h.patients,
												" patients • ",
												h.visits,
												" visits • ",
												h.captured,
												" captured"
											]
										})]
									}, h.name))
								})
							]
						})
					] }),
					tab === "workflow" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "font-black text-[#9333EA]",
							children: "🌈 NHIS Workflow Board — Whole Hospital Flow"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-gray-500 mt-1",
							children: "Front Desk → Eligibility → Vitals → Doctor (diagnosis + orders) → NHIS Desk vetting in bulk → Pharmacy / Lab / Radiology → Copay at Cashier (NHIS 10% drugs only, HMO N0) → Capture treatment → Submit claim → HMO Queried / Approved / Paid."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid md:grid-cols-3 gap-3 mt-3 text-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => navigate({ to: "/hospital-pharmacy" }),
									className: "text-left bg-[#EA580C] text-white rounded-xl p-4",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-black",
										children: "💊 Pharmacy Queue"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mt-1 text-white/90",
										children: "Approved drugs drop here. Dispensed drugs show back on the patient page."
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => navigate({ to: "/hospital-lab" }),
									className: "text-left bg-[#7C3AED] text-white rounded-xl p-4",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-black",
										children: "🧪 Lab Queue"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mt-1 text-white/90",
										children: "Approved lab tests drop here. Per-test READY WITH RESULT goes back to Doctor."
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => navigate({ to: "/hospital-radiology" }),
									className: "text-left bg-[#0F766E] text-white rounded-xl p-4",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-black",
										children: "📻 Radiology Queue"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mt-1 text-white/90",
										children: "Approved scans / X-ray drop here."
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => navigate({ to: "/hospital-cashier" }),
									className: "text-left bg-[#DB2777] text-white rounded-xl p-4",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-black",
										children: "💳 Cashier — Copay"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mt-1 text-white/90",
										children: "NHIS 10% drug copay invoices sent from Copay / patient page land here."
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => navigate({ to: "/hospital-admissions" }),
									className: "text-left bg-[#DC2626] text-white rounded-xl p-4",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-black",
										children: "🛏️ Admissions"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mt-1 text-white/90",
										children: "Get Pre-Authorization first, then admit."
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => navigate({ to: "/hospital-surgical-ot" }),
									className: "text-left bg-[#0891B2] text-white rounded-xl p-4",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-black",
										children: "🔪 Surgical OT"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mt-1 text-white/90",
										children: "Surgery needs Pre-Authorization approval before theatre."
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 border-2 border-[#DDD6FE] rounded-xl p-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between gap-2 flex-wrap items-center",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "font-black text-[#5B21B6] text-sm",
										children: [
											"📤 Claims Submitted to HMO / NHIS — Status Tracker (",
											claimRows.length,
											")"
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: loadNhisExtras,
										className: "bg-[#7C3AED] text-white px-4 py-1.5 rounded-full text-xs font-black",
										children: "↻ Refresh Claims"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid grid-cols-2 md:grid-cols-5 gap-2 mt-3 text-xs text-center",
									children: [
										["submitted", "#0056D2"],
										["queried", "#D97706"],
										["approved", "#059669"],
										["paid", "#0F766E"],
										["rejected", "#DC2626"]
									].map(([s, c]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										style: {
											backgroundColor: c,
											["--nhis-bg"]: c,
											["--nhis-fg"]: "#FFFFFF"
										},
										className: "nhis-dyn text-white rounded-xl p-3",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "font-black uppercase",
												children: s
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "font-black text-lg",
												children: claimRows.filter((r) => String(r.status || "").toLowerCase() === s).length
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-[11px] text-white/90",
												children: ["₦", claimRows.filter((r) => String(r.status || "").toLowerCase() === s).reduce((t, r) => t + Number(r.amount_ngn || 0), 0).toLocaleString()]
											})
										]
									}, s))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2 mt-3",
									children: [claimRows.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-gray-500 bg-[#F5F3FF] border rounded-xl p-3",
										children: "No claim submitted yet. Capture a treatment, open the patient, click Submit Claim to HMO / NHIS — it will be tracked here."
									}), claimRows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "border rounded-xl p-3 text-xs bg-white flex justify-between gap-3 flex-wrap",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "font-black",
												children: [
													r.patient_name || r.member_number || "Patient",
													" ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "ml-1 bg-[#EDE9FE] text-[#5B21B6] px-2 py-0.5 rounded-full text-[10px] font-black uppercase",
														children: r.status
													})
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-gray-500 mt-0.5",
												children: [
													r.hmo_provider || "—",
													" • Member ",
													r.member_number || "—",
													" • ₦",
													Number(r.amount_ngn || 0).toLocaleString(),
													" • ",
													fmtDateOnly(r.created_at)
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-gray-500",
												children: String(r.notes || "").slice(0, 160)
											})
										] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "flex gap-1 flex-wrap items-start",
											children: [
												"submitted",
												"queried",
												"approved",
												"paid",
												"rejected"
											].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												onClick: () => updateClaimStatus(r, s),
												className: `px-2.5 py-1.5 rounded-full font-black capitalize ${String(r.status || "").toLowerCase() === s ? "bg-[#0F2A44] text-white" : "bg-white border"}`,
												children: s
											}, s))
										})]
									}, r.id))]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 border-2 border-[#A7F3D0] rounded-xl p-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "font-black text-[#065F46] text-sm",
								children: [
									"✓ Captured — Ready to Submit Claim (",
									capturedTreatments.length,
									")"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2 mt-2",
								children: [capturedTreatments.slice(0, 20).map((c) => {
									const b = treatmentsAll.find((x) => x.encId === c.encId);
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between gap-2 border rounded-lg p-2 text-xs bg-white flex-wrap items-center",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: c.patientName }),
											" ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-gray-500",
												children: [
													"• ",
													String(c.payer || "").toUpperCase(),
													" • ",
													c.hmoName,
													" • ",
													naira(c.total)
												]
											})
										] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "flex gap-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												onClick: () => setSelectedEncounterId(c.encId),
												className: "bg-white border px-3 py-1.5 rounded-full font-black",
												children: "Open →"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												disabled: !b || extraBusy === "claim-" + c.encId,
												onClick: () => b && submitClaimToHmo(b),
												className: "bg-[#059669] text-white px-3 py-1.5 rounded-full font-black disabled:opacity-50",
												children: "📤 Submit Claim"
											})]
										})]
									}, c.encId);
								}), capturedTreatments.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-gray-500",
									children: "Nothing captured yet — capture from Captured Treatments first."
								})]
							})]
						})
					] }),
					tab === "preauth" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "font-black text-[#DC2626]",
							children: "🛂 Pre-Authorization — Approval BEFORE Service"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-gray-500 mt-1",
							children: "Admission, surgery, ICU, special scan/investigation and other high-cost care: request here first, mark Approved when NHIS/HMO approves, then the department proceeds. Routine drugs/lab/scan still go through Vetting."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-[#FEF2F2] border-2 border-[#FECACA] rounded-xl p-3 mt-3 grid md:grid-cols-3 gap-3 text-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "font-bold",
									children: ["Patient *", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										value: preauthForm.patient_id,
										onChange: (e) => setPreauthForm({
											...preauthForm,
											patient_id: e.target.value
										}),
										className: "nhis-sel-1 w-full mt-1 border rounded-lg px-3 py-2 bg-white",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "",
											children: "— Select NHIS / HMO patient —"
										}), eligPatients.map((pp) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
											value: pp.id,
											children: [
												pp.full_name,
												" — MRN ",
												pp.mrn,
												" — ",
												pp.hmo_name || pp.hmo_provider || ""
											]
										}, pp.id))]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "font-bold",
									children: ["Service Needing Approval *", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: preauthForm.service_name,
										onChange: (e) => setPreauthForm({
											...preauthForm,
											service_name: e.target.value
										}),
										placeholder: "e.g. Admission 3 days, Caesarean Section, CT Scan Brain",
										className: "nhis-in-3 w-full mt-1 border rounded-lg px-3 py-2 bg-white"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "font-bold",
									children: ["Category", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
										value: preauthForm.category,
										onChange: (e) => setPreauthForm({
											...preauthForm,
											category: e.target.value
										}),
										className: "nhis-sel-2 w-full mt-1 border rounded-lg px-3 py-2 bg-white",
										children: [
											"Admission",
											"Surgery",
											"ICU",
											"Special Investigation",
											"Radiology",
											"Lab",
											"Pharmacy",
											"Other"
										].map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: c }, c))
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "font-bold",
									children: ["Estimated Cost (₦)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "number",
										value: preauthForm.total_price,
										onChange: (e) => setPreauthForm({
											...preauthForm,
											total_price: e.target.value
										}),
										placeholder: "e.g. 150000",
										className: "nhis-in-4 w-full mt-1 border rounded-lg px-3 py-2 bg-white"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "font-bold md:col-span-2",
									children: ["Reason / Diagnosis", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: preauthForm.reason,
										onChange: (e) => setPreauthForm({
											...preauthForm,
											reason: e.target.value
										}),
										placeholder: "Diagnosis + why this service is needed",
										className: "nhis-in-5 w-full mt-1 border rounded-lg px-3 py-2 bg-white"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "md:col-span-3",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										disabled: extraBusy === "preauth-create",
										onClick: createPreauth,
										className: "bg-[#DC2626] text-white px-6 py-2.5 rounded-full font-black",
										children: extraBusy === "preauth-create" ? "SAVING..." : "🛂 REQUEST PRE-AUTHORIZATION"
									})
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2 mt-3",
							children: [preauthRows.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-gray-500 bg-[#FEF2F2] border rounded-xl p-3",
								children: "No pre-authorization request yet."
							}), preauthRows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "border-2 rounded-xl p-3 text-xs bg-white flex justify-between gap-3 flex-wrap",
								style: { borderColor: r.status === "approved" ? "#A7F3D0" : r.status === "rejected" ? "#FECACA" : "#FDE68A" },
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "font-black",
										children: [
											r.patient_name || "Patient",
											" — ",
											r.service_name,
											" ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: `ml-1 px-2 py-0.5 rounded-full text-[10px] font-black text-white uppercase ${r.status === "approved" ? "bg-[#059669]" : r.status === "rejected" ? "bg-[#DC2626]" : "bg-[#D97706]"}`,
												children: r.status
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-gray-500 mt-0.5",
										children: [
											r.category,
											" • ",
											r.hmo_name || "—",
											" • ID ",
											r.hmo_id || "—",
											" • ₦",
											Number(r.total_price || 0).toLocaleString(),
											" • Patient pays ₦",
											Number(r.patient_to_pay || 0).toLocaleString(),
											" • ",
											fmtDateOnly(r.created_at)
										]
									}),
									r.reason && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-gray-600",
										children: r.reason
									})
								] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-1 items-start flex-wrap",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											onClick: () => decidePreauth(r, "approved"),
											className: "bg-[#059669] text-white px-3 py-1.5 rounded-full font-black",
											children: "✓ Approved"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											onClick: () => decidePreauth(r, "queried"),
											className: "bg-[#D97706] text-white px-3 py-1.5 rounded-full font-black",
											children: "? Queried"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											onClick: () => decidePreauth(r, "rejected"),
											className: "bg-[#DC2626] text-white px-3 py-1.5 rounded-full font-black",
											children: "✕ Rejected"
										})
									]
								})]
							}, r.id))]
						})
					] }),
					tab === "referrals" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "font-black text-[#0891B2]",
							children: "↔️ Referrals — In / Out"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-gray-500 mt-1",
							children: "Referral OUT to another facility, or referral IN received here. Save it, print it for the patient, track Accepted / Completed."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-[#ECFEFF] border-2 border-[#A5F3FC] rounded-xl p-3 mt-3 grid md:grid-cols-3 gap-3 text-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "font-bold",
									children: ["Patient *", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										value: referralForm.patient_id,
										onChange: (e) => setReferralForm({
											...referralForm,
											patient_id: e.target.value
										}),
										className: "nhis-sel-3 w-full mt-1 border rounded-lg px-3 py-2 bg-white",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "",
											children: "— Select NHIS / HMO patient —"
										}), eligPatients.map((pp) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
											value: pp.id,
											children: [
												pp.full_name,
												" — MRN ",
												pp.mrn
											]
										}, pp.id))]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "font-bold",
									children: ["Direction", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										value: referralForm.direction,
										onChange: (e) => setReferralForm({
											...referralForm,
											direction: e.target.value
										}),
										className: "nhis-sel-4 w-full mt-1 border rounded-lg px-3 py-2 bg-white",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "OUT",
											children: "OUT — we refer out"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "IN",
											children: "IN — referred to us"
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "font-bold",
									children: ["Facility *", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: referralForm.to_facility,
										onChange: (e) => setReferralForm({
											...referralForm,
											to_facility: e.target.value
										}),
										placeholder: "e.g. FMC Asaba",
										className: "nhis-in-6 w-full mt-1 border rounded-lg px-3 py-2 bg-white"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "font-bold",
									children: ["Diagnosis", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: referralForm.diagnosis,
										onChange: (e) => setReferralForm({
											...referralForm,
											diagnosis: e.target.value
										}),
										className: "nhis-in-1 w-full mt-1 border rounded-lg px-3 py-2 bg-white"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "font-bold md:col-span-2",
									children: ["Reason for Referral *", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: referralForm.reason,
										onChange: (e) => setReferralForm({
											...referralForm,
											reason: e.target.value
										}),
										placeholder: "e.g. Needs dialysis / specialist review",
										className: "nhis-in-2 w-full mt-1 border rounded-lg px-3 py-2 bg-white"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "md:col-span-3",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										disabled: extraBusy === "referral-create",
										onClick: createReferral,
										className: "bg-[#0891B2] text-white px-6 py-2.5 rounded-full font-black",
										children: extraBusy === "referral-create" ? "SAVING..." : "↔️ SAVE REFERRAL"
									})
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2 mt-3",
							children: [referralRows.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-gray-500 bg-[#ECFEFF] border rounded-xl p-3",
								children: "No referral yet. If saving fails, run the SQL file first — it creates hospital_nhis_referrals."
							}), referralRows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "border-2 border-[#A5F3FC] rounded-xl p-3 text-xs bg-white flex justify-between gap-3 flex-wrap",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "font-black",
										children: [
											r.patient_name,
											" ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "ml-1 bg-[#0891B2] text-white px-2 py-0.5 rounded-full text-[10px] font-black",
												children: r.direction
											}),
											" ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "ml-1 bg-[#E0F2FE] text-[#075985] px-2 py-0.5 rounded-full text-[10px] font-black uppercase",
												children: r.status
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-gray-500 mt-0.5",
										children: [
											"MRN ",
											r.mrn || "—",
											" • ID ",
											r.enrollee_id || "—",
											" • ",
											r.hmo_name || "—",
											" • Facility: ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: r.to_facility }),
											" • ",
											fmtDateOnly(r.created_at)
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-gray-600",
										children: [r.diagnosis ? "Diagnosis: " + r.diagnosis + " • " : "", r.reason]
									})
								] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-1 items-start flex-wrap",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => printNhisReferral(r, staffName),
										className: "bg-[#0F2A44] text-white px-3 py-1.5 rounded-full font-black",
										children: "🖨️ Print"
									}), [
										"accepted",
										"completed",
										"rejected"
									].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => updateReferralStatus(r, s),
										className: "bg-white border px-3 py-1.5 rounded-full font-black capitalize",
										children: s
									}, s))]
								})]
							}, r.id))]
						})
					] }),
					tab === "tariff" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "font-black text-[#65A30D]",
							children: "🏷️ Tariff Check — Is It Covered?"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-gray-500 mt-1",
							children: "Check before you approve: covered by NHIS, copay %, and whether it needs approval. This price view is for NHIS Desk only — doctors do not see price. NHIS patient pays 10% of drugs only; lab/scan N0; HMO N0."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2 mt-3 flex-wrap",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: tariffSearch,
									onChange: (e) => setTariffSearch(e.target.value),
									onKeyDown: (e) => {
										if (e.key === "Enter") searchTariff();
									},
									placeholder: "Type 3+ letters: amo, par, full blood, ultra, x-ray...",
									className: "nhis-in-3 flex-1 min-w-[220px] border-2 border-[#BEF264] rounded-full px-4 py-2.5 text-xs"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									disabled: extraBusy === "tariff",
									onClick: searchTariff,
									className: "bg-[#65A30D] text-white px-6 py-2.5 rounded-full text-xs font-black",
									children: extraBusy === "tariff" ? "CHECKING..." : "🏷️ CHECK TARIFF"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => setTab("vetting"),
									className: "bg-[#D97706] text-white px-5 py-2.5 rounded-full text-xs font-black",
									children: "← Back to Vetting"
								})
							]
						}),
						tariffNote && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs mt-2 bg-[#FFFBEB] border border-[#FDE68A] rounded-xl p-3 font-bold",
							children: tariffNote
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "overflow-x-auto border-2 border-[#D9F99D] rounded-xl mt-3",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
								className: "w-full text-xs min-w-[760px]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
									className: "bg-[#F7FEE7]",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "text-left p-2",
											children: "Service / Drug"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "text-left p-2",
											children: "Code"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "text-left p-2",
											children: "Category"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "text-left p-2",
											children: "NHIS Price"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "text-left p-2",
											children: "Covered?"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "text-left p-2",
											children: "Copay"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "text-left p-2",
											children: "Needs Approval?"
										})
									] })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: tariffRows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
									className: "border-t",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-2 font-black",
											children: r.service_name
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-2",
											children: r.code || "—"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-2 capitalize",
											children: r.category || "—"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
											className: "p-2 font-bold",
											children: ["₦", Number(r.nhis_price || r.private_price || 0).toLocaleString()]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-2",
											children: r.is_nhis_covered === false ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "bg-[#DC2626] text-white px-2 py-0.5 rounded-full text-[10px] font-black",
												children: "NOT COVERED"
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "bg-[#059669] text-white px-2 py-0.5 rounded-full text-[10px] font-black",
												children: "✓ COVERED"
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
											className: "p-2",
											children: [r.copay_percent ?? 10, "%"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-2",
											children: r.requires_approval ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "bg-[#D97706] text-white px-2 py-0.5 rounded-full text-[10px] font-black",
												children: "YES — PREAUTH"
											}) : "No"
										})
									]
								}, r.id)) })]
							})
						}),
						tariffRows.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-gray-500 mt-2",
							children: "Search a drug, lab test or scan above. If it is not found, do not approve it as covered until NHIS/HMO confirms."
						})
					] })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "text-center text-[11px] text-gray-500 mt-3 pb-2",
				children: "NHIS Desk • NHIS pays 10% of drugs only • HMO pays all • Labs / scans ₦0 for patient • Spouse has no age limit • Child dependant over 18 is NOT eligible"
			})
		]
	});
}
//#endregion
export { NhisDeskWithBoundary as component };
