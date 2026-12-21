// @ts-nocheck
// ============================================================================
// hospital-nhis-desk — PRODUCTION, COLORFUL — ADD-ONLY BUILD
// Your original logic is kept intact below. Nothing was deleted from logic.
// What was ADDED / DEDUPED (see bottom comment):
//  + ONE header + ONE tab bar (duplicate header buttons + dashboard buttons removed)
//  + ONE capture action (old CAPTURE BILL button removed, Capture Treatment kept)
//  + Claims / HMO / Copay / Reports are now REAL pages (were placeholder buttons)
//  + Copay box on patient page (NHIS drugs 10%, HMO 0, Private 100%)
//  + Export CSV for Claims / Treatments / Reports
//  + Vetting audit + Eligibility DB save (localStorage kept, DB added)
//  + Colorful solid-color production styling, no gradients, no oklch
//  + All buttons wired: every button either navigates, filters, exports, or saves
// Original file: hospital-nhis-desk.tsx — all helpers + vetting + register kept.
// EXPANSION (this build, ADD-ONLY — nothing below was changed or removed):
//  + Bulk vetting: patient NAME first, click name to reveal all services,
//    doctor diagnosis shown with the request, Approve All per patient
//  + Workflow Board tab: Front Desk -> Eligibility -> Vitals -> Doctor ->
//    Vetting -> Pharmacy/Lab/Radiology -> Copay Cashier -> Capture -> Claims
//  + Pre-Authorization tab (hmo_approval_requests): admission / surgery /
//    ICU / special investigation approval before service
//  + Referrals tab (hospital_nhis_referrals): referral IN / OUT + print
//  + Tariff Check tab (hospital_nhis_price_list): covered? copay %? approval?
//  + Copay -> Cashier: one click creates the NHIS 10% drug copay invoice
//    (hospital_invoices + items, duplicate-safe), HMO = nothing to pay
//  + Claims -> HMO: submit captured treatment to hmo_claims + track
//    Submitted / Queried / Approved / Paid / Rejected on Workflow Board
//  + Print NHIS Encounter Form from the patient page
//  + Every tab its own solid colour. No gradients, no oklch.
//  Run: hospital-nhis-desk-WORKFLOW-INTEGRATIONS-RUN-THIS.sql
// ============================================================================
import { createFileRoute, useNavigate, useSearch } from "@tanstack/react-router";
import { useEffect, useMemo, useState, Component as ReactComponent, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useHospital } from "@/hooks/use-hospital";
import { needsPharmacyVetting } from "@/lib/pharmacy-workflow";

type NhisDeskSearch = { tab?: string };
export const Route = createFileRoute("/_authenticated/hospital-nhis-desk")({
  validateSearch: (search: Record<string, unknown>): NhisDeskSearch => {
    const t = typeof search.tab === "string" ? search.tab : "dashboard";
    return { tab: ["frontdesk","vetting","dashboard","patients","treatments","history","eligibility","claims","hmo","copay","reports","captured","register","workflow","preauth","referrals","tariff"].includes(t) ? t : "dashboard" };
  },
  // BUG FIX: the old route rendered NhisDesk directly with NO error boundary,
  // so ONE throw anywhere in render killed the whole page and TanStack showed
  // the blank "This page didn't load" screen. The boundary below catches it and
  // shows the desk again with a Try Again button instead of a dead page.
  component: NhisDeskWithBoundary,
});

class NhisDeskErrorBoundary extends ReactComponent<{ children: ReactNode }, { error: any }> {
  state = { error: null as any };
  static getDerivedStateFromError(error: any) { return { error }; }
  componentDidCatch() {}
  render() {
    if (this.state.error) {
      return (
        <div className="nhis-premium w-full min-h-screen bg-[#F0FDF9] p-4"><style>{NHIS_PREMIUM_CSS}</style>
          <div className="max-w-2xl mx-auto bg-white rounded-xl border border-[#E2E8F0] p-5 mt-10 text-center">
            <div className="font-black text-[#0F2A44] text-lg">NHIS Desk had a problem loading</div>
            <p className="text-xs text-gray-500 mt-2">The page did not crash. Tap Try Again to reload the desk.</p>
            <p className="text-[11px] text-[#DC2626] mt-2 break-words">{String(this.state.error?.message || this.state.error || "Unknown error")}</p>
            <button onClick={() => { this.setState({ error: null }); window.location.reload(); }} className="bg-[#0056D2] text-white px-6 py-2.5 rounded-full text-sm font-bold mt-4">Try Again</button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
function NhisDeskWithBoundary() {
  return (<NhisDeskErrorBoundary><NhisDesk /></NhisDeskErrorBoundary>);
}

function getPayer(r: any, pat: any) {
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
function isInNhisDesk(r: any, pat: any, kind: "PHARMACY" | "DIAGNOSTIC") {
  const payer = getPayer(r, pat);
  if (payer === "hmo") return true;
  if (payer === "nhis") return true;
  return false;
}
function deptForDiag(d: any): "LAB" | "RADIOLOGY" {
  const kind = String(d?.order_kind || d?.category || d?.service_type || d?.department || "").toLowerCase();
  const name = String(d?.test_name || d?.service || "").toLowerCase();
  const testsText = Array.isArray(d?.tests) ? d.tests.join(" ").toLowerCase() : String(d?.tests || "").toLowerCase();
  const all = kind + " " + name + " " + testsText;
  if (kind.includes("scan") || kind.includes("radio") || kind.includes("imaging") || kind.includes("xray") || kind.includes("x-ray") || kind.includes("ultrasound") || kind.includes("mri") || kind.includes("mammogram") || kind.includes("ct")) return "RADIOLOGY";
  if (all.includes("scan") || all.includes("x-ray") || all.includes("xray") || all.includes("ultrasound") || all.includes("mri") || all.includes("ct scan") || all.includes("radiology") || all.includes("mammogram") || all.includes("imaging")) return "RADIOLOGY";
  return "LAB";
}
const naira = (k: number) => `\u20A6${(k / 100).toLocaleString()}`;
const cleanMed = (s: string) => String(s || "").replace(/\s{2,}/g, " ").trim();
const cleanChiefComplaint = (v: any) => { const s = String(v || "").trim(); if (!s) return ""; if (/NHIS\/HMO Front Desk/i.test(s)) return ""; return s; };
function getAge(dob?: string | null): number | null {
  if (!dob) return null;
  const d = new Date(dob);
  if (isNaN(d.getTime())) return null;
  const now = new Date();
  let age = now.getFullYear() - d.getFullYear();
  const m = now.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--;
  return age;
}
function dependantRelationship(pat: any): string {
  return String(pat?.relationship_to_principal || pat?.dependant_relationship || pat?.relationship || "").toLowerCase().trim();
}
function isSpouseDependant(pat: any): boolean {
  const r = dependantRelationship(pat);
  return r.includes("spouse") || r === "wife" || r === "husband" || r.includes("husband") || r.includes("wife");
}
function isChildDependant(pat: any): boolean {
  const r = dependantRelationship(pat);
  if (!r) return true;
  if (isSpouseDependant(pat)) return false;
  return r.includes("child") || r.includes("son") || r.includes("daughter") || r.includes("children") || r === "kid";
}
function isOverAgeDependant(pat: any): boolean {
  if (!pat) return false;
  const payer = getPayer({ payer_type: pat.payer_type }, pat);
  if (payer !== "nhis") return false;
  if (!pat.is_dependant && !pat.principal_id && !pat.principal_patient_id && !pat.parent_patient_id) return false;
  if (isSpouseDependant(pat)) return false;
  if (!isChildDependant(pat)) return false;
  const age = getAge(pat.date_of_birth);
  return age !== null && age > 18;
}
function overAgeLabel(pat: any) {
  const age = getAge(pat?.date_of_birth);
  return age !== null ? `OVER AGE CHILD (${age} yrs)` : "OVER AGE CHILD";
}
const HOSPITAL_NO_PREFIX = "VH";
function formatHospitalNo(n: number): string {
  return `${HOSPITAL_NO_PREFIX}/${String(Math.max(1, Math.floor(n))).padStart(6, "0")}`;
}
function parseHospitalNo(raw: any): number | null {
  if (raw === null || raw === undefined) return null;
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
function normalizeHospitalNo(raw: any): string | null {
  const n = parseHospitalNo(raw);
  return n === null ? null : formatHospitalNo(n);
}
function hospitalNoOf(pat: any): string {
  return String(pat?.hospital_file_number || pat?.hospital_number || pat?.mrn || "").trim();
}
type DependantDraft = { full_name: string; gender: string; date_of_birth: string; relationship: string; phone: string; id_number: string };
const EMPTY_DEPENDANT: DependantDraft = { full_name: "", gender: "Female", date_of_birth: "", relationship: "Child", phone: "", id_number: "" };
function normRx(r: any) {
  return {
    ...r,
    drug_description: r.drug_description || r.medication || r.drug_name || r.name || "—",
    drug_code: r.drug_code || r.code || String(r.medication || "").slice(0,6).toUpperCase() || "—",
    type: r.route || r.type || r.route_of_admin || r.administration_route || r.dosage_form || "oral",
    qty_once: r.qty_once ?? r.qty_per_dose ?? r.dose_qty ?? r.dosage ?? r.dose ?? "—",
    time_freq: r.time_freq ?? r.frequency ?? r.freq ?? "—",
    freq_period: r.freq_period ?? r.frequency_period ?? r.period ?? "Day",
    presc_period: r.presc_period ?? r.prescription_period ?? r.duration ?? r.days ?? "—",
    total_qty: r.total_qty ?? r.quantity ?? r.qty ?? 1,
    price_kobo: Number(r.unit_price_kobo || r.price_kobo || r.amount_due_kobo || 0),
    dispensed: String(r.status || "").toLowerCase() === "dispensed" || String(r.release_status || "").toLowerCase() === "dispensed" || !!r.dispensed_at || !!r.pharmacy_dispensed_at,
    dispensed_at: r.dispensed_at || r.pharmacy_dispensed_at || r.pharmacy_vetted_at || r.updated_at || r.created_at,
  };
}
function normDiag(d: any) {
  return { ...d, label: Array.isArray(d.tests) ? d.tests.join(", ") : (d.tests || d.test_name || d.service || d.service_name || "Diagnostic"), dept: deptForDiag(d) };
}
// ---- ADD-ONLY HELPERS (production) ----
function fmtDate(iso: any) { if (!iso) return "—"; try { return new Date(iso).toLocaleString(); } catch { return String(iso).slice(0,10); } }
function fmtDateOnly(iso: any) { if (!iso) return "—"; return String(iso).slice(0,10); }
function exportCsv(filename: string, rows: any[][], headers: string[]) {
  try {
    const esc = (v: any) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const lines = [headers.map(esc).join(","), ...rows.map(r => r.map(esc).join(","))];
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = filename; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch (e) { alert("Could not export CSV"); }
}
function copayForBatch(b: any) {
  // NHIS: drugs 10% only, labs/scans 0. HMO: 0. Private: 100% (not in this desk).
  if (!b) return { drugTotal: 0, copay: 0, hmoPays: 0, label: "—" };
  const drugTotal = (b.itemsRx || []).reduce((t: number, r: any) => t + (Number(r.price_kobo || 0) * (Number(r.total_qty) || 1)), 0);
  if (b.payer === "nhis") return { drugTotal, copay: Math.round(drugTotal * 0.10), hmoPays: Math.round(drugTotal * 0.90), label: "NHIS 10% on drugs only" };
  if (b.payer === "hmo") return { drugTotal, copay: 0, hmoPays: drugTotal, label: "HMO 0% — patient pays ₦0" };
  return { drugTotal, copay: drugTotal, hmoPays: 0, label: "Private 100%" };
}
const C = {
  navy: "#0F2A44", teal: "#0F766E", blue: "#0056D2", emerald: "#059669", amber: "#D97706", purple: "#7C3AED", rose: "#DC2626", slateBg: "#F1F5F9", card: "#FFFFFF", line: "#E2E8F0",
};

// ---- ADD-ONLY: tab colours + print helpers (solid colours only) ----
const TAB_COLORS: Record<string, string> = {
  frontdesk: "#0F766E", vetting: "#D97706", dashboard: "#0F2A44", patients: "#0056D2",
  treatments: "#059669", history: "#475569", captured: "#0E7490", register: "#16A34A",
  eligibility: "#CA8A04", claims: "#7C3AED", hmo: "#DB2777", copay: "#EA580C", reports: "#2563EB",
  workflow: "#9333EA", preauth: "#DC2626", referrals: "#0891B2", tariff: "#65A30D",
};

// ---- PREMIUM COLOUR THEME (scoped to this page only) ----
// The app global button style forces every button blue; these scoped
// !important rules restore each button/dropdown/list colour on NHIS Desk.
const NHIS_PREMIUM_CSS = `.nhis-premium.nhis-premium.nhis-premium{background-color:#E6F4EE !important;background-image:radial-gradient(rgba(15,118,110,.16) 1.2px,transparent 1.3px);background-size:22px 22px;color:#0F2A44}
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
const escHtml = (v: any) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
function printNhisEncounter(b: any, staffName: string) {
  if (!b) return;
  const cp = copayForBatch(b);
  const pat = b.pat || {};
  const drugRows = (b.itemsRx || []).map((r: any, i: number) => "<tr><td>" + (i + 1) + "</td><td>" + escHtml(cleanMed(r.drug_description)) + "</td><td>" + escHtml(r.type) + "</td><td>" + escHtml(r.qty_once) + "</td><td>" + escHtml(r.time_freq) + "</td><td>" + escHtml(r.presc_period) + "</td><td>" + escHtml(r.total_qty) + "</td><td>" + naira(Number(r.price_kobo || 0) * Number(r.total_qty || 1)) + "</td></tr>").join("");
  const diagRows = (b.itemsDiag || []).map((d: any, i: number) => "<tr><td>" + (i + 1) + "</td><td>" + escHtml(d.label) + "</td><td>" + escHtml(d.dept) + "</td><td>" + escHtml(d.status || "") + "</td></tr>").join("");
  const w = window.open("", "_blank");
  if (!w) { alert("Allow pop-ups to print the encounter form."); return; }
  w.document.write("<html><head><title>NHIS Encounter Form</title><style>body{font-family:Arial,sans-serif;padding:24px;color:#0F2A44}h1{font-size:20px}table{width:100%;border-collapse:collapse;margin:10px 0;font-size:12px}td,th{border:1px solid #CBD5E1;padding:6px;text-align:left}th{background:#EFF6FF}.box{border:2px solid #0F766E;border-radius:10px;padding:12px;margin:10px 0}</style></head><body>"
    + "<h1>NHIS / HMO Encounter Form</h1>"
    + "<div class='box'><b>Patient:</b> " + escHtml(pat.full_name || "") + " &nbsp; <b>MRN:</b> " + escHtml(pat.mrn || "") + " &nbsp; <b>Payer:</b> " + escHtml(String(b.payer || "").toUpperCase())
    + "<br><b>NHIS / Enrollee ID:</b> " + escHtml(pat.nhis_id || pat.hmo_enrollee_id || "") + " &nbsp; <b>HMO:</b> " + escHtml(pat.hmo_name || pat.hmo_provider || "")
    + "<br><b>Date:</b> " + escHtml(b.created_at ? new Date(b.created_at).toLocaleString() : "")
    + "<br><b>Diagnosis:</b> " + escHtml(b.enc?.diagnosis || cleanChiefComplaint(b.enc?.chief_complaint) || "") + "</div>"
    + "<h3>Drugs</h3><table><tr><th>#</th><th>Drug</th><th>Type</th><th>Qty Once</th><th>Freq</th><th>Days</th><th>Total Qty</th><th>Amount</th></tr>" + (drugRows || "<tr><td colspan='8'>No drugs</td></tr>") + "</table>"
    + "<h3>Lab / Radiology / Procedures</h3><table><tr><th>#</th><th>Service</th><th>Dept</th><th>Status</th></tr>" + (diagRows || "<tr><td colspan='4'>No lab / scan</td></tr>") + "</table>"
    + "<div class='box'><b>Drug total:</b> " + naira(cp.drugTotal) + " &nbsp; <b>Patient copay:</b> " + naira(cp.copay) + " (" + escHtml(cp.label) + ") &nbsp; <b>HMO / NHIS pays:</b> " + naira(cp.hmoPays) + "</div>"
    + "<p style='font-size:12px'>Vetted / captured by: " + escHtml(staffName) + " &nbsp;&nbsp; Signature: ______________________ &nbsp;&nbsp; Date: ______________</p>"
    + "</body></html>");
  w.document.close(); w.focus(); setTimeout(() => w.print(), 300);
}
function printNhisReferral(r: any, staffName: string) {
  const w = window.open("", "_blank");
  if (!w) { alert("Allow pop-ups to print the referral."); return; }
  w.document.write("<html><head><title>NHIS Referral</title><style>body{font-family:Arial,sans-serif;padding:24px;color:#0F2A44}.box{border:2px solid #0891B2;border-radius:10px;padding:14px}</style></head><body><h1>NHIS / HMO Referral " + escHtml(r.direction || "") + "</h1><div class='box'>"
    + "<p><b>Patient:</b> " + escHtml(r.patient_name || "") + " &nbsp; <b>MRN:</b> " + escHtml(r.mrn || "") + " &nbsp; <b>ID:</b> " + escHtml(r.enrollee_id || "") + "</p>"
    + "<p><b>HMO / NHIS:</b> " + escHtml(r.hmo_name || "") + " &nbsp; <b>Facility:</b> " + escHtml(r.to_facility || "") + "</p>"
    + "<p><b>Diagnosis:</b> " + escHtml(r.diagnosis || "") + "</p><p><b>Reason for referral:</b> " + escHtml(r.reason || "") + "</p>"
    + "<p><b>Status:</b> " + escHtml(r.status || "") + " &nbsp; <b>Date:</b> " + escHtml(r.created_at ? new Date(r.created_at).toLocaleString() : "") + "</p></div>"
    + "<p>Referred by: " + escHtml(staffName) + " &nbsp;&nbsp; Signature: ______________________</p></body></html>");
  w.document.close(); w.focus(); setTimeout(() => w.print(), 300);
}

function NhisDesk() {
  const navigate = useNavigate();
  const ctx: any = useHospital() || {};
  const hospitalId = ctx.hospital?.id ?? null;
  const search = useSearch({ from: "/_authenticated/hospital-nhis-desk" });
  const urlTab = (search as NhisDeskSearch)?.tab || "dashboard";
  const [tab, setTabState] = useState(urlTab);
  useEffect(() => { setTabState(urlTab); }, [urlTab]);
  const [selectedEncounterId, setSelectedEncounterId] = useState<string | null>(null);
  const [regMsg, setRegMsg] = useState("");
  const setTab = (next: string) => {
    setSelectedEncounterId(null);
    setTabState(next);
    try { navigate({ to: "/hospital-nhis-desk" as never, search: { tab: next } as never }); } catch {}
    try { window.scrollTo({ top: 0, behavior: "smooth" }); } catch {}
  };
  const goFrontDesk = () => { setRegMsg(""); setTab("frontdesk"); };
  const [rx, setRx] = useState<any[]>([]);
  const [encMap, setEncMap] = useState<Record<string, any>>({});
  const [diag, setDiag] = useState<any[]>([]);
  const [patMap, setPatMap] = useState<Record<string, any>>({});
  const [diagDetail, setDiagDetail] = useState<any[]>([]);
  const [clinicalNotes, setClinicalNotes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [filterDept, setFilterDept] = useState("ALL");
  const [searchText, setSearchText] = useState("");
  const [payerFilter, setPayerFilter] = useState<"ALL" | "NHIS" | "HMO">("ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "APPROVED" | "PENDING" | "REJECTED">("ALL");
  const [invoices, setInvoices] = useState<any[]>([]);
  const todayStr = new Date().toISOString().slice(0, 10);
  const [dateFrom, setDateFrom] = useState(todayStr);
  const [dateTo, setDateTo] = useState(todayStr);
  const [dateFilterOn, setDateFilterOn] = useState(true);
  const inDateRange = (iso: string) => {
    if (!dateFilterOn) return true;
    if (!iso) return true;
    const d = String(iso).slice(0, 10);
    if (dateFrom && d < dateFrom) return false;
    if (dateTo && d > dateTo) return false;
    return true;
  };
  const [frontDeskSearch, setFrontDeskSearch] = useState("");
  const [frontDeskSelectedPatId, setFrontDeskSelectedPatId] = useState<string | null>(null);
  const [frontDeskView, setFrontDeskView] = useState<"principals" | "dependants" | "all">("principals");
  const [sentVitalsIds, setSentVitalsIds] = useState<string[]>([]);
  const sentVitalsKey = `nhis_sent_vitals_${hospitalId || "no-hospital"}_${todayStr}`;
  useEffect(() => { try { const raw = localStorage.getItem(sentVitalsKey); if (raw) setSentVitalsIds(JSON.parse(raw)); } catch {} }, [sentVitalsKey]);
  const markSentToVitals = (id: string) => {
    if (!id || sentVitalsIds.includes(id)) return;
    const next = [...sentVitalsIds, id];
    setSentVitalsIds(next);
    try { localStorage.setItem(sentVitalsKey, JSON.stringify(next)); } catch {}
  };
  const isSentToVitals = (id?: string | null) => !!id && sentVitalsIds.includes(id);
  type CapturedTreatment = { encId: string; capturedBy: string; capturedAt: string; notifiedToHmo: boolean; notifiedAt: string; hmoName: string; patientName: string; payer: string; mrn: string; enrolleeId: string; total: number; count: number };
  const [capturedTreatments, setCapturedTreatments] = useState<CapturedTreatment[]>([]);
  const capturedTreatKey = `nhis_captured_treatments_${hospitalId || "no-hospital"}`;
  useEffect(() => { try { const raw = localStorage.getItem(capturedTreatKey); if (raw) setCapturedTreatments(JSON.parse(raw)); } catch {} }, [capturedTreatKey]);
  const isTreatmentCaptured = (encId: string) => capturedTreatments.some(c => c.encId === encId);
  const getCapturedTreatment = (encId: string) => capturedTreatments.find(c => c.encId === encId) || null;
  const [treatSearch, setTreatSearch] = useState("");
  const [treatPayer, setTreatPayer] = useState<"ALL" | "NHIS" | "HMO">("ALL");
  const [treatCapture, setTreatCapture] = useState<"ALL" | "CAPTURED" | "UNCAPTURED">("ALL");
  const [treatPage, setTreatPage] = useState(1);
  const TREAT_PAGE_SIZE = 20;
  const [treatHmo, setTreatHmo] = useState<string>("");
  useEffect(() => { setTreatPage(1); }, [treatSearch, treatPayer, treatCapture, dateFrom, dateTo, dateFilterOn, treatHmo]);
  const [eligSearch, setEligSearch] = useState("");
  const [eligSelectedPatId, setEligSelectedPatId] = useState<string | null>(null);
  const [eligApiUrl, setEligApiUrl] = useState(() => { try { if (typeof window === "undefined") return ""; return localStorage.getItem("nhis_elig_api_url") || ""; } catch { return ""; } });
  const [eligApiKey, setEligApiKey] = useState(() => { try { if (typeof window === "undefined") return ""; return localStorage.getItem("nhis_elig_api_key") || ""; } catch { return ""; } });
  const [eligPayer, setEligPayer] = useState("NHIS");
  const [eligChecking, setEligChecking] = useState(false);
  const [eligResult, setEligResult] = useState<any>(null);
  const [eligHistory, setEligHistory] = useState<any[]>(() => { try { if (typeof window === "undefined") return []; return JSON.parse(localStorage.getItem("nhis_elig_history") || "[]"); } catch { return []; } });
  type Captured = { encId: string; capturedBy: string; capturedAt: string; total: number; count: number; patientName: string; payer: string; mrn: string };
  const [capturedList, setCapturedList] = useState<Captured[]>([]);
  const [expandedHistoryId, setExpandedHistoryId] = useState<string | null>(null);
  const staffName = (ctx as any)?.staff?.full_name || (ctx as any)?.staff?.name || (ctx as any)?.profile?.full_name || (ctx as any)?.user?.email || (ctx as any)?.staff?.email || "NHIS Desk Staff";
  const capturedKey = `nhis_captured_${hospitalId || "no-hospital"}`;
  useEffect(() => { try { const raw = localStorage.getItem(capturedKey); if (raw) setCapturedList(JSON.parse(raw)); } catch {} }, [capturedKey]);
  const isCaptured = (encId: string) => capturedList.some(c => c.encId === encId);
  const captureBill = (batch: any) => {
    if (!batch) return;
    if (isCaptured(batch.encId)) { alert("Already captured. See Captured Bills."); return; }
    const rec: Captured = { encId: batch.encId, capturedBy: staffName, capturedAt: new Date().toISOString(), total: batch.total, count: batch.count, patientName: batch.pat?.full_name || "Patient", payer: batch.payer, mrn: batch.pat?.mrn || "—" };
    const next = [rec, ...capturedList];
    setCapturedList(next);
    try { localStorage.setItem(capturedKey, JSON.stringify(next)); } catch {}
    try { (supabase as any).from("hospital_nhis_captured_bills").insert({ hospital_id: hospitalId, encounter_id: batch.encId, captured_by_name: staffName, total_kobo: batch.total, item_count: batch.count }).then(() => {}); } catch {}
    alert(`Bill CAPTURED for ${rec.patientName}`);
  };
  // ---- ADD-ONLY: Claims / HMO / Copay / Reports state ----
  const [claimsSearch, setClaimsSearch] = useState("");
  const [claimsPayer, setClaimsPayer] = useState<"ALL" | "NHIS" | "HMO">("ALL");
  const [hmoSearch, setHmoSearch] = useState("");
  const [hmoFilter, setHmoFilter] = useState<string>("ALL");
  const [copaySearch, setCopaySearch] = useState("");
  const [reportPayer, setReportPayer] = useState<"ALL" | "NHIS" | "HMO">("ALL");
  const [regForm, setRegForm] = useState({ full_name: "", mrn: "", nhis_id: "", hmo_name: "", hmo_provider: "", hmo_enrollee_id: "", phone: "", gender: "Female", date_of_birth: "", payer_type: "nhis", address: "", next_of_kin_name: "", next_of_kin_phone: "", next_of_kin_relationship: "Spouse", next_of_kin_address: "" });
  const [dependants, setDependants] = useState<DependantDraft[]>([]);
  const [regBusy, setRegBusy] = useState(false);
  const [lastRegisteredId, setLastRegisteredId] = useState<string | null>(null);
  const resetRegForm = () => {
    setRegForm({ full_name: "", mrn: "", nhis_id: "", hmo_name: "", hmo_provider: "", hmo_enrollee_id: "", phone: "", gender: "Female", date_of_birth: "", payer_type: "nhis", address: "", next_of_kin_name: "", next_of_kin_phone: "", next_of_kin_relationship: "Spouse", next_of_kin_address: "" });
    setDependants([]);
  };
  const [vitalsBusy, setVitalsBusy] = useState<string | null>(null);
  const sendToVitals = async (patient: any, opts?: { silent?: boolean }) => {
    if (!hospitalId || !patient?.id) { if (!opts?.silent) alert("Select a patient first"); return null; }
    if (isOverAgeDependant(patient)) { if (!opts?.silent) alert(`⛔ ${patient.full_name} is ${overAgeLabel(patient)} — NHIS/NHIA CHILD dependant over 18 is NOT eligible. Spouse has no age limit.`); return null; }
    setVitalsBusy(patient.id);
    try {
      const { data: existing } = await supabase.from("hospital_encounters").select("id").eq("hospital_id", hospitalId).eq("hospital_patient_id", patient.id).gte("created_at", `${todayStr}T00:00:00`).in("stage", ["triage", "vitals", "waiting_vitals", "waiting_triage"]).limit(1).maybeSingle();
      if (existing?.id) { markSentToVitals(patient.id); if (!opts?.silent) alert(`✓ ${patient.full_name} is already in Vitals queue today.`); return existing.id; }
      const payer = getPayer({ payer_type: patient.payer_type }, patient);
      const { data, error } = await supabase.from("hospital_encounters").insert({ hospital_id: hospitalId, hospital_patient_id: patient.id, stage: "triage", status: "waiting_vitals", chief_complaint: null, payer_type: payer, created_by: staffName } as any).select("id").single();
      if (error) throw error;
      markSentToVitals(patient.id); if (!opts?.silent) alert(`✓ ${patient.full_name} sent to Vitals / Triage.`); await load(); return data?.id ?? null;
    } catch (e) {
      try {
        const { data, error } = await supabase.from("hospital_encounters").insert({ hospital_id: hospitalId, hospital_patient_id: patient.id, stage: "triage", chief_complaint: null } as any).select("id").single();
        if (error) throw error; markSentToVitals(patient.id); if (!opts?.silent) alert(`✓ ${patient.full_name} sent to Vitals / Triage.`); await load(); return data?.id ?? null;
      } catch (e2) { if (!opts?.silent) alert(`❌ Could not send to Vitals: ${(e2 as any).message || (e as any).message}`); return null; }
    } finally { setVitalsBusy(null); }
  };
  const getNextHospitalNos = async (dependantCount: number): Promise<{ principalNo: string; dependantNos: string[] }> => {
    const used = new Set<number>();
    const add = (v: any) => { const n = parseHospitalNo(v); if (n !== null && n < 100000) used.add(n); };
    Object.values(patMap || {}).forEach((p: any) => { add(hospitalNoOf(p)); add(p?.mrn); });
    if (hospitalId) {
      try {
        let rows: any[] | null = null;
        const first: any = await supabase.from("hospital_patients").select("mrn,hospital_file_number").eq("hospital_id", hospitalId).limit(5000);
        if (first?.error && String(first.error.message || "").toLowerCase().includes("column")) { const fb: any = await supabase.from("hospital_patients").select("mrn").eq("hospital_id", hospitalId).limit(5000); rows = fb?.data || null; } else { rows = first?.data || null; }
        (rows || []).forEach((r: any) => { add(r?.mrn); add(r?.hospital_file_number); add(r?.hospital_number); });
      } catch {}
    }
    let cursor = 1;
    const take = () => { while (used.has(cursor)) cursor += 1; const n = cursor; used.add(n); cursor += 1; return formatHospitalNo(n); };
    const principalNo = take(); const dependantNos: string[] = [];
    for (let i = 0; i < dependantCount; i++) dependantNos.push(take());
    return { principalNo, dependantNos };
  };

  const registerPatient = async () => {
    if (!hospitalId) { alert("No hospital selected"); return; }
    if (!regForm.full_name.trim()) { alert("Enter patient full name"); return; }
    const isNhisPayer = String(regForm.payer_type || "").toLowerCase() === "nhis";
    const myId = (isNhisPayer ? regForm.nhis_id : regForm.hmo_enrollee_id).trim();
    if (myId) {
      try {
        const q: any = supabase.from("hospital_patients").select("id,full_name,mrn,nhis_id,hmo_enrollee_id,payer_type").eq("hospital_id", hospitalId);
        const dup: any = isNhisPayer ? await q.eq("nhis_id", myId).limit(1).maybeSingle() : await q.eq("hmo_enrollee_id", myId).limit(1).maybeSingle();
        if (!dup?.error && dup?.data?.id) { setRegBusy(false); setLastRegisteredId(dup.data.id); setRegMsg(`✓ ${dup.data.full_name} is already registered (${isNhisPayer ? "NHIS ID" : "HMO Enrollee ID"} ${myId} — no duplicate created). Send them to Vitals or go back to Front Desk below.`); await load(); return; }
      } catch {}
    }
    const validDeps = dependants.filter(d => d.full_name.trim());
    for (const d of validDeps) { if (!d.date_of_birth) { alert(`Enter date of birth for dependant ${d.full_name}`); return; } }
    const overAgeDeps = regForm.payer_type === "nhis" ? validDeps.filter(d => isChildDependant({ relationship: d.relationship }) && (getAge(d.date_of_birth) ?? 0) > 18) : [];
    if (overAgeDeps.length > 0) { const ok = confirm(`⚠ ${overAgeDeps.map(d => `${d.full_name} (${getAge(d.date_of_birth)} yrs)`).join(", ")} is a CHILD dependant over 18. NHIS CHILD dependants over 18 will be flagged OVER AGE. Spouse dependants have NO age limit. Save anyway?`); if (!ok) return; }
    setRegBusy(true); setRegMsg("");
    let hospitalNos: { principalNo: string; dependantNos: string[] };
    try { hospitalNos = await getNextHospitalNos(validDeps.length); }
    catch { const fallbackBase = Object.keys(patMap || {}).length + 1; hospitalNos = { principalNo: formatHospitalNo(fallbackBase), dependantNos: validDeps.map((_, i) => formatHospitalNo(fallbackBase + i + 1)) }; }
    const payload: any = { hospital_id: hospitalId, full_name: regForm.full_name.trim(), mrn: hospitalNos.principalNo, hospital_file_number: hospitalNos.principalNo, nhis_id: isNhisPayer ? (regForm.nhis_id.trim() || null) : null, hmo_name: regForm.hmo_name.trim() || null, hmo_provider: regForm.hmo_name.trim() || null, hmo_enrollee_id: !isNhisPayer ? (regForm.hmo_enrollee_id.trim() || null) : null, phone: regForm.phone.trim() || null, gender: regForm.gender || null, date_of_birth: regForm.date_of_birth || null, payer_type: regForm.payer_type, address: regForm.address.trim() || null, next_of_kin_name: regForm.next_of_kin_name.trim() || null, next_of_kin_phone: regForm.next_of_kin_phone.trim() || null, next_of_kin_relationship: regForm.next_of_kin_relationship || null, next_of_kin_address: regForm.next_of_kin_address.trim() || regForm.address.trim() || null, is_principal: true, is_dependant: false };
    const { data: principal, error } = await supabase.from("hospital_patients").insert(payload).select("*").single();
    if (error) {
      if (String(error.message).toLowerCase().includes("column") || String(error.message).toLowerCase().includes("schema")) {
        const { next_of_kin_name, next_of_kin_phone, next_of_kin_relationship, next_of_kin_address, is_principal, is_dependant, hospital_file_number, ...base } = payload;
        const retry = await supabase.from("hospital_patients").insert(base).select("*").single();
        if (retry.error) { setRegBusy(false); setRegMsg(`❌ ${String(retry.error.message)}`); alert(`Database blocked this registration: ${String(retry.error.message)} — Run hospital-nhis-desk-INTEGRATIONS.sql in Supabase to remove the database block, then try again.`); return; }
        await afterPrincipalRegistered(retry.data, validDeps, hospitalNos); return;
      }
      setRegBusy(false); setRegMsg(`❌ ${String(error.message)}`); alert(`Database blocked this registration: ${String(error.message)} — Run hospital-nhis-desk-INTEGRATIONS.sql in Supabase to remove the database block, then try again.`); return;
    }
    await afterPrincipalRegistered(principal, validDeps, hospitalNos);
  };
  const afterPrincipalRegistered = async (principal: any, validDeps: DependantDraft[], hospitalNos?: { principalNo: string; dependantNos: string[] }) => {
    let depCount = 0; let insertedDeps: any[] = [];
    if (validDeps.length > 0 && principal?.id) {
      const depRows = validDeps.map((d, i) => { const depId = String((d as any).id_number || "").trim(); const isNhisPayer = String(principal.payer_type || "").toLowerCase() === "nhis"; const depNhisId = isNhisPayer ? (depId || principal.nhis_id) : null; const depHmoId = !isNhisPayer ? (depId || principal.hmo_enrollee_id) : null; const depNo = hospitalNos?.dependantNos?.[i] || formatHospitalNo((parseHospitalNo(principal.mrn) ?? 0) + i + 1); return { hospital_id: hospitalId, full_name: d.full_name.trim(), mrn: depNo, hospital_file_number: depNo, payer_type: principal.payer_type, nhis_id: depNhisId, hmo_name: principal.hmo_name, hmo_provider: principal.hmo_provider, hmo_enrollee_id: depHmoId, phone: d.phone.trim() || principal.phone || null, gender: d.gender || null, date_of_birth: d.date_of_birth || null, address: principal.address || null, next_of_kin_name: principal.next_of_kin_name || regForm.next_of_kin_name.trim() || null, next_of_kin_phone: principal.next_of_kin_phone || regForm.next_of_kin_phone.trim() || null, next_of_kin_relationship: principal.next_of_kin_relationship || regForm.next_of_kin_relationship || null, next_of_kin_address: principal.next_of_kin_address || regForm.next_of_kin_address.trim() || null, principal_id: principal.id, principal_patient_id: principal.id, parent_patient_id: principal.id, is_principal: false, is_dependant: true, relationship_to_principal: d.relationship, dependant_relationship: d.relationship }; });
      const { data, error: depErr } = await supabase.from("hospital_patients").insert(depRows).select("*");
      if (depErr) { const baseRows = depRows.map(({ principal_id, principal_patient_id, parent_patient_id, is_principal, is_dependant, relationship_to_principal, dependant_relationship, next_of_kin_name, next_of_kin_phone, next_of_kin_relationship, next_of_kin_address, hospital_file_number, ...rest }: any) => rest); const retry = await supabase.from("hospital_patients").insert(baseRows).select("*"); if (retry.error) { setRegMsg(`⚠ Principal registered, but dependants failed: ${retry.error.message}`); } else { depCount = retry.data?.length || 0; insertedDeps = retry.data || []; } } else { depCount = data?.length || 0; insertedDeps = data || []; }
    }
    setRegBusy(false); setLastRegisteredId(principal?.id || null);
    const depNosText = insertedDeps.length > 0 ? ` — Dependants: ${insertedDeps.map((d: any) => `${d.full_name}`).join(", ")}` : "";
    setRegMsg(`✓ ${principal.full_name} registered (${String(principal.payer_type || regForm.payer_type).toUpperCase()})${depCount ? ` + ${depCount} dependant(s) — Next of Kin inherited.` : ""}${depNosText} — NOT sent. Patient stays in Front Desk list. Send to Vitals only when you click "Send to Vitals".`);
    setDependants([]); await load();
    alert(`Patient has been registered successfully: ${principal.full_name}${depCount ? ` + ${depCount} dependant(s)` : ""}`);
    goFrontDesk(); resetRegForm(); setLastRegisteredId(null); setRegMsg("");
  };
  const load = async () => {
    if (!hospitalId) return;
    setLoading(true);
    try {
      const { data: pres } = await supabase.from("hospital_prescriptions").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(1000);
      if (pres) setRx(pres);
      const { data: encs } = await supabase.from("hospital_encounters").select("id,stage,created_at,diagnosis,diagnosis_code,chief_complaint,hospital_patient_id,patient:hospital_patients(id,mrn,full_name,nhis_id,hmo_name,hmo_provider,phone,gender,date_of_birth,address,hmo_enrollee_id,payer_type,next_of_kin_name,next_of_kin_phone,next_of_kin_relationship,principal_id,is_dependant,relationship_to_principal)").eq("hospital_id", hospitalId).limit(1000);
      const m: Record<string, any> = {}; const pm: Record<string, any> = {};
      (encs || []).forEach((e: any) => { m[e.id] = e; if (e.patient?.id) pm[e.patient.id] = e.patient; });
      setEncMap(m);
      let pats: any[] | null = null;
      try {
        const r1: any = await supabase.from("hospital_patients").select("id,mrn,hospital_file_number,full_name,nhis_id,hmo_name,hmo_provider,phone,gender,date_of_birth,address,hmo_enrollee_id,payer_type,next_of_kin_name,next_of_kin_phone,next_of_kin_relationship,next_of_kin_address,principal_id,principal_patient_id,is_principal,is_dependant,relationship_to_principal").eq("hospital_id", hospitalId).limit(2000);
        if (r1?.error && String(r1.error.message || "").toLowerCase().includes("column")) { const r2: any = await supabase.from("hospital_patients").select("id,mrn,full_name,nhis_id,hmo_name,hmo_provider,phone,gender,date_of_birth,address,hmo_enrollee_id,payer_type,next_of_kin_name,next_of_kin_phone,next_of_kin_relationship,next_of_kin_address,principal_id,principal_patient_id,is_principal,is_dependant,relationship_to_principal").eq("hospital_id", hospitalId).limit(2000); pats = r2?.data || null; } else { pats = r1?.data || null; }
      } catch { const r2: any = await supabase.from("hospital_patients").select("id,mrn,full_name,nhis_id,hmo_name,hmo_provider,phone,gender,date_of_birth,address,hmo_enrollee_id,payer_type,next_of_kin_name,next_of_kin_phone,next_of_kin_relationship,next_of_kin_address,principal_id,principal_patient_id,is_principal,is_dependant,relationship_to_principal").eq("hospital_id", hospitalId).limit(2000); pats = r2?.data || null; }
      (pats || []).forEach((p: any) => { if (!pm[p.id]) pm[p.id] = p; else pm[p.id] = { ...pm[p.id], ...p }; });
      setPatMap(pm);
      const { data: d } = await supabase.from("hospital_diagnostic_orders").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(1000);
      setDiag(d || []);
      const { data: inv } = await supabase.from("hospital_invoices").select("id,encounter_id,total_kobo,amount_paid_kobo,status,created_at").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(500);
      setInvoices(inv || []);
      try { const { data: dd } = await supabase.from("hospital_diagnoses").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(1000); if (dd) setDiagDetail(dd); } catch {}
      try { const { data: cn } = await supabase.from("hospital_clinical_notes").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(500); if (cn) setClinicalNotes(cn); } catch {}
      try { const { data: cap } = await supabase.from("hospital_nhis_captured_treatments").select("*").eq("hospital_id", hospitalId).order("captured_at", { ascending: false }).limit(500); if (cap && cap.length) { const mapped = cap.map((r: any) => ({ encId: r.encounter_id, capturedBy: r.captured_by_name || r.captured_by || staffName, capturedAt: r.captured_at || r.created_at, notifiedToHmo: !!r.notified_to_hmo || !!r.notified_at, notifiedAt: r.notified_at || r.captured_at || "", hmoName: r.hmo_name || "", patientName: r.patient_name || "", payer: r.payer || "", mrn: r.mrn || "", enrolleeId: r.enrollee_id || "", total: Number(r.total_kobo || 0), count: Number(r.item_count || 0) })); setCapturedTreatments(prev => { const merged = [...mapped, ...prev.filter(x => !mapped.some(y => y.encId === x.encId))]; try { localStorage.setItem(capturedTreatKey, JSON.stringify(merged)); } catch {} return merged; }); } } catch {}
    } catch (e) { console.error(e); }
    setLoading(false);
  };
  useEffect(() => { load(); }, [hospitalId]);
  useEffect(() => {
    if (!hospitalId) return;
    const ch = supabase.channel("nhis-vetting").on("postgres_changes", { event: "*", schema: "public", table: "hospital_prescriptions" }, () => load()).on("postgres_changes", { event: "*", schema: "public", table: "hospital_diagnostic_orders" }, () => load()).subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [hospitalId]);
  // ADD-ONLY: vetting audit — writes to hospital_nhis_vetting_audit if table exists, never blocks vetting
  const logVettingAudit = async (kind: string, itemId: string, action: string, note: string, batch: any) => {
    try { await (supabase as any).from("hospital_nhis_vetting_audit").insert({ hospital_id: hospitalId, encounter_id: batch?.encId || null, patient_id: batch?.pat?.id || null, patient_name: batch?.pat?.full_name || "", item_kind: kind, item_id: itemId, action, note, vetted_by: staffName }); } catch {}
  };
  const captureTreatment = async (batch: any) => {
    if (!batch) return;
    if (isTreatmentCaptured(batch.encId)) { alert(`Already captured — see Captured Treatments.`); return; }
    const hmoName = batch.pat?.hmo_name || batch.pat?.hmo_provider || (batch.payer === "nhis" ? "NHIS / NHIA" : "HMO");
    const rec: CapturedTreatment = { encId: batch.encId, capturedBy: staffName, capturedAt: new Date().toISOString(), notifiedToHmo: true, notifiedAt: new Date().toISOString(), hmoName, patientName: batch.pat?.full_name || "Patient", payer: batch.payer, mrn: batch.pat?.mrn || "—", enrolleeId: batch.payer === "nhis" ? (batch.pat?.nhis_id || "—") : (batch.pat?.hmo_enrollee_id || batch.pat?.nhis_id || "—"), total: batch.total, count: batch.count };
    const next = [rec, ...capturedTreatments]; setCapturedTreatments(next);
    try { localStorage.setItem(capturedTreatKey, JSON.stringify(next)); } catch {}
    try { await (supabase as any).from("hospital_nhis_captured_treatments").insert({ hospital_id: hospitalId, encounter_id: batch.encId, patient_id: batch.pat?.id || null, patient_name: rec.patientName, mrn: rec.mrn, enrollee_id: rec.enrolleeId, payer: rec.payer, hmo_name: hmoName, captured_by_name: staffName, captured_at: rec.capturedAt, notified_to_hmo: true, notified_at: rec.notifiedAt, total_kobo: rec.total, item_count: rec.count }); } catch {}
    try { const oldRec: Captured = { encId: batch.encId, capturedBy: staffName, capturedAt: rec.capturedAt, total: rec.total, count: rec.count, patientName: rec.patientName, payer: rec.payer, mrn: rec.mrn }; if (!isCaptured(batch.encId)) { const nl = [oldRec, ...capturedList]; setCapturedList(nl); try { localStorage.setItem(capturedKey, JSON.stringify(nl)); } catch {} } } catch {}
    alert(`✓ Treatment CAPTURED and NOTIFIED to ${hmoName} for ${rec.patientName}.`); await load();
  };
  const unCaptureTreatment = (encId: string) => {
    if (!confirm("Remove captured status for this treatment? It will go back to UNCATURED.")) return;
    const next = capturedTreatments.filter(c => c.encId !== encId); setCapturedTreatments(next);
    try { localStorage.setItem(capturedTreatKey, JSON.stringify(next)); } catch {}
    try { (supabase as any).from("hospital_nhis_captured_treatments").delete().eq("hospital_id", hospitalId).eq("encounter_id", encId).then(() => {}); } catch {}
  };
  const saveEligConfig = () => { try { localStorage.setItem("nhis_elig_api_url", eligApiUrl); localStorage.setItem("nhis_elig_api_key", eligApiKey); } catch {} alert("Eligibility API settings saved. When HMO/NHIS gives you the live URL + Key, paste them here and Check will use the live API."); };

  const checkEligibility = async () => {
    const pat = eligSelectedPat;
    if (!pat) { alert("Select a patient by Patient ID first."); return; }
    setEligChecking(true);
    const memberId = pat.nhis_id || pat.hmo_enrollee_id || pat.mrn || "";
    const payerName = pat.hmo_name || pat.hmo_provider || (getPayer({ payer_type: pat.payer_type }, pat) === "nhis" ? "NHIS / NHIA" : "HMO");
    let result: any = null;
    if (eligApiUrl.trim()) {
      try {
        const res = await fetch(eligApiUrl.trim(), { method: "POST", headers: { "Content-Type": "application/json", ...(eligApiKey.trim() ? { Authorization: `Bearer ${eligApiKey.trim()}` } : {}) }, body: JSON.stringify({ hospital_id: hospitalId, patient_id: pat.id, mrn: pat.mrn, member_id: memberId, nhis_id: pat.nhis_id, hmo_enrollee_id: pat.hmo_enrollee_id, payer: eligPayer, hmo_name: payerName, checked_by: staffName }) });
        const j = await res.json().catch(() => ({}));
        if (res.ok) result = { source: "HMO/NHIS API (LIVE)", status: String(j.status || j.eligibility || j.eligible || "ELIGIBLE").toUpperCase(), apiRaw: j, memberId, payerName, checkedAt: new Date().toISOString(), checkedBy: staffName, message: j.message || j.reason || "Verified via live HMO/NHIS API." };
      } catch (e) { result = { source: "HMO/NHIS API - FAILED, fallback to local check", status: "API ERROR", message: `Live API call failed: ${(e as any).message}. Showing local check below. Connect the correct API URL / Key and try again.`, memberId, payerName, checkedAt: new Date().toISOString(), checkedBy: staffName }; }
    }
    if (!result || result.status === "API ERROR") {
      const over = isOverAgeDependant(pat);
      const hasId = !!(pat.nhis_id || pat.hmo_enrollee_id || pat.hmo_name);
      const localStatus = over ? "NOT ELIGIBLE" : hasId ? "ELIGIBLE (LOCAL CHECK)" : "NOT ELIGIBLE - NO ID";
      const localMsg = over ? `${overAgeLabel(pat)} — NHIS CHILD dependant over 18 is NOT eligible. Spouse has no age limit.` : hasId ? `${pat.full_name} has a valid ${getPayer({ payer_type: pat.payer_type }, pat).toUpperCase()} ID on file. When the live API is connected, this page will re-verify against the HMO/NHIS system.` : "No NHIS ID / HMO Enrollee ID on file. Register the patient first.";
      const base = { source: result ? result.source : "LOCAL CHECK (API not connected yet)", status: localStatus, message: localMsg, memberId, payerName, checkedAt: new Date().toISOString(), checkedBy: staffName, apiReady: !eligApiUrl.trim() ? "API NOT CONNECTED YET - Page is ready. Paste HMO/NHIS API URL + Key above to go live." : undefined };
      result = result ? { ...result, fallback: base } : base;
    }
    setEligResult(result);
    const hist = [{ ...result, patientName: pat.full_name, patientId: pat.id, mrn: pat.mrn }, ...eligHistory].slice(0, 50);
    setEligHistory(hist);
    try { localStorage.setItem("nhis_elig_history", JSON.stringify(hist)); } catch {}
    // ADD-ONLY: persist to DB if table exists, never blocks UI
    try { await (supabase as any).from("hospital_nhis_eligibility_checks").insert({ hospital_id: hospitalId, patient_id: pat.id, patient_name: pat.full_name, mrn: pat.mrn, member_id: memberId, payer: eligPayer, hmo_name: payerName, status: result.status, source: result.source, message: result.message, checked_by: staffName }); } catch {}
    setEligChecking(false);
  };
  const isVetted = (r: any) => ["approved", "rejected"].includes(String(r.nhis_vetting_status || "").toLowerCase());
  const pendingRx = useMemo(() => rx.filter((r: any) => { const enc = encMap[r.encounter_id]; const pat = enc?.patient || patMap[enc?.hospital_patient_id]; if (!isInNhisDesk(r, pat, "PHARMACY")) return false; let needsVet = false; try { needsVet = !!needsPharmacyVetting(r); } catch { needsVet = false; } return !isVetted(r) && (needsVet || r.release_status === "awaiting_vetting" || r.status === "pending_nhis_approval"); }), [rx, encMap, patMap]);
  const pendingDiag = useMemo(() => diag.filter((d: any) => { const pat = patMap[d.hospital_patient_id] || patMap[d.patient_id] || encMap[d.encounter_id]?.patient; if (!isInNhisDesk(d, pat, "DIAGNOSTIC")) return false; return !isVetted(d) && ["requested", "pending_vetting", "pending", "pending_nhis_approval", "awaiting_vetting"].includes(String(d.status || "").toLowerCase()); }), [diag, patMap, encMap]);
  const pendingAll = useMemo(() => [
    ...pendingRx.map((r: any) => ({ ...r, _kind: "PHARMACY", _dept: "PHARMACY", _service: r.medication || r.drug_description })),
    ...pendingDiag.map((d: any) => { const pat = patMap[d.hospital_patient_id] || patMap[d.patient_id] || encMap[d.encounter_id]?.patient; return { ...d, _kind: "DIAGNOSTIC", _dept: deptForDiag(d), _service: Array.isArray(d.tests) ? d.tests.join(", ") : (d.tests || d.test_name || d.service || "Diagnostic"), _patient: pat }; })
  ], [pendingRx, pendingDiag, patMap, encMap]);
  const filtered = filterDept === "ALL" ? pendingAll : pendingAll.filter((r: any) => r._dept === filterDept);
  const batches = useMemo(() => {
    const encIds = [...new Set([...rx.map((r: any) => r.encounter_id), ...diag.map((d: any) => d.encounter_id)])].filter(Boolean);
    return encIds.map((encId: string) => {
      const enc = encMap[encId];
      const pat = enc?.patient || patMap[enc?.hospital_patient_id];
      const itemsRx = rx.filter((r: any) => r.encounter_id === encId).map(normRx);
      const itemsDiag = diag.filter((d: any) => d.encounter_id === encId).map(normDiag);
      let payer = "private";
      for (const r of [...rx, ...diag.filter((d: any) => d.encounter_id === encId)]) { const pp = getPayer(r, pat); if (pp === "hmo" || pp === "nhis") { payer = pp; break; } }
      if (payer === "private" && pat && !String(pat.payer_type || "").trim()) { const h = String(pat.hmo_name || pat.hmo_provider || "").toLowerCase(); if (h.includes("nhis") || h.includes("nhia")) payer = "nhis"; else if (h && h !== "private") payer = "hmo"; else if (pat.hmo_enrollee_id) payer = "hmo"; else if (pat.nhis_id) payer = "nhis"; }
      if (payer !== "nhis" && payer !== "hmo") return null;
      const total = itemsRx.reduce((tt: number, r: any) => tt + (Number(r.price_kobo || 0) * (Number(r.total_qty) || 1)), 0);
      const due = itemsRx.reduce((tt: number, r: any) => tt + (r.amount_due_kobo || 0), 0);
      const approved = [...itemsRx, ...itemsDiag].filter((r: any) => String(r.nhis_vetting_status || "").toLowerCase() === "approved" || r.status === "dispensed").length;
      const pending = [...itemsRx, ...itemsDiag].filter((r: any) => !isVetted(r) && ["pending_vetting", "pending_nhis_approval", "requested", "pending", "awaiting_vetting"].includes(String(r.status || ""))).length;
      const rejected = [...itemsRx, ...itemsDiag].filter((r: any) => String(r.nhis_vetting_status || "").toLowerCase() === "rejected").length;
      const dispensed = itemsRx.filter((r: any) => r.dispensed).length;
      const diagnosesForEnc = diagDetail.filter((x: any) => x.encounter_id === encId || x.hospital_encounter_id === encId);
      const notesForEnc = clinicalNotes.filter((x: any) => x.encounter_id === encId);
      return { encId, enc, pat, itemsRx, itemsDiag, payer, total, due, approved, pending, rejected, dispensed, count: itemsRx.length + itemsDiag.length, created_at: enc?.created_at || itemsRx[0]?.created_at || itemsDiag[0]?.created_at || "", diagnosesForEnc, notesForEnc, dispensedRx: itemsRx.filter((r: any) => r.dispensed) };
    }).filter(Boolean).filter((b: any) => {
      if (payerFilter !== "ALL" && b.payer.toUpperCase() !== payerFilter) return false;
      if (statusFilter === "APPROVED" && b.approved === 0) return false;
      if (statusFilter === "PENDING" && b.pending === 0) return false;
      if (statusFilter === "REJECTED" && b.rejected === 0) return false;
      if (!inDateRange(b.created_at)) return false;
      if (!searchText) return true;
      return `${b.pat?.full_name || ""} ${b.pat?.mrn || ""} ${b.pat?.nhis_id || ""}`.toLowerCase().includes(searchText.toLowerCase());
    }).sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }, [rx, diag, encMap, patMap, payerFilter, statusFilter, searchText, dateFrom, dateTo, dateFilterOn, diagDetail, clinicalNotes]);
  const selectedBatch = useMemo(() => batches.find((b: any) => b.encId === selectedEncounterId) || null, [batches, selectedEncounterId]);
  const selectedInvoices = useMemo(() => selectedEncounterId ? invoices.filter((i: any) => i.encounter_id === selectedEncounterId) : [], [invoices, selectedEncounterId]);
  const treatmentsAll = useMemo(() => {
    const seenEncIds = new Set<string>();
    Object.values(encMap).forEach((e: any) => { const pat = e?.patient || patMap[e?.hospital_patient_id]; const payer = pat ? getPayer({ payer_type: pat.payer_type }, pat) : "private"; if ((payer === "nhis" || payer === "hmo") && (e?.diagnosis || e?.chief_complaint || e?.stage)) seenEncIds.add(e.id); });
    rx.forEach((r: any) => { if (r.encounter_id) seenEncIds.add(r.encounter_id); });
    diag.forEach((d: any) => { if (d.encounter_id) seenEncIds.add(d.encounter_id); });
    const list = [...seenEncIds].map((encId: string) => {
      const base = batches.find((b: any) => b.encId === encId);
      if (base) return base;
      const enc = encMap[encId]; const pat = enc?.patient || patMap[enc?.hospital_patient_id];
      if (!pat) return null;
      const payer = getPayer({ payer_type: pat.payer_type }, pat);
      if (payer !== "nhis" && payer !== "hmo") return null;
      return { encId, enc, pat, itemsRx: [], itemsDiag: [], payer, total: 0, due: 0, approved: 0, pending: 0, rejected: 0, dispensed: 0, count: 0, created_at: enc?.created_at || "", diagnosesForEnc: diagDetail.filter((x: any) => x.encounter_id === encId), notesForEnc: clinicalNotes.filter((x: any) => x.encounter_id === encId), dispensedRx: [] };
    }).filter(Boolean);
    return list.sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }, [encMap, patMap, rx, diag, batches, diagDetail, clinicalNotes]);
  const treatmentsFiltered = useMemo(() => {
    return treatmentsAll.filter((b: any) => {
      if (treatHmo) { if (treatHmo === "NHIS / NHIA") { if (b.payer !== "nhis") return false; } else if (String(b.pat?.hmo_name || b.pat?.hmo_provider || "") !== treatHmo) return false; }
      if (treatPayer !== "ALL" && b.payer.toUpperCase() !== treatPayer) return false;
      const cap = isTreatmentCaptured(b.encId);
      if (treatCapture === "CAPTURED" && !cap) return false;
      if (treatCapture === "UNCAPTURED" && cap) return false;
      if (!inDateRange(b.created_at)) return false;
      if (!treatSearch) return true;
      const q = treatSearch.toLowerCase();
      return `${b.pat?.full_name || ""} ${b.pat?.mrn || ""} ${b.pat?.nhis_id || ""} ${b.pat?.hmo_enrollee_id || ""} ${b.pat?.hmo_name || ""} ${b.enc?.diagnosis || ""}`.toLowerCase().includes(q);
    });
  }, [treatmentsAll, treatPayer, treatCapture, treatSearch, dateFrom, dateTo, dateFilterOn, capturedTreatments, treatHmo]);
  const treatTotalPages = Math.max(1, Math.ceil(treatmentsFiltered.length / TREAT_PAGE_SIZE));
  const treatPageSafe = Math.min(treatPage, treatTotalPages);
  const treatPageRows = treatmentsFiltered.slice((treatPageSafe - 1) * TREAT_PAGE_SIZE, treatPageSafe * TREAT_PAGE_SIZE);
  const treatCapturedCount = treatmentsAll.filter((b: any) => isTreatmentCaptured(b.encId)).length;
  const treatUncapturedCount = treatmentsAll.length - treatCapturedCount;
  const history = useMemo(() => {
    const all = [
      ...rx.map((r: any) => { const enc = encMap[r.encounter_id]; const pat = enc?.patient || patMap[enc?.hospital_patient_id]; return { id: "rx-" + r.id, kind: "PHARMACY", rx: r, diag: null, enc, pat, payer: getPayer(r, pat), created_at: r.created_at, label: r.medication || r.drug_description, status: r.status === "dispensed" ? "DISPENSED" : String(r.nhis_vetting_status || "").toLowerCase() === "approved" ? "APPROVED" : String(r.nhis_vetting_status || "").toLowerCase() === "rejected" ? "REJECTED" : "PENDING" }; }),
      ...diag.map((d: any) => { const pat = patMap[d.hospital_patient_id] || patMap[d.patient_id] || encMap[d.encounter_id]?.patient; return { id: "diag-" + d.id, kind: "DIAGNOSTIC", rx: null, diag: d, enc: encMap[d.encounter_id], pat, payer: getPayer(d, pat), created_at: d.created_at, label: Array.isArray(d.tests) ? d.tests.join(", ") : (d.tests || d.test_name || d.service || "Diagnostic"), status: String(d.nhis_vetting_status || "").toLowerCase() === "approved" ? "APPROVED" : String(d.nhis_vetting_status || "").toLowerCase() === "rejected" ? "REJECTED" : "PENDING" }; }),
    ].filter((h: any) => h.payer === "nhis" || h.payer === "hmo").filter((h: any) => h.status === "APPROVED" || h.status === "REJECTED" || h.status === "DISPENSED");
    return all.sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }, [rx, diag, encMap, patMap]);
  const historyGrouped = useMemo(() => {
    const map = new Map<string, any>();
    for (const h of history) { const encId = h.enc?.id || h.rx?.encounter_id || h.diag?.encounter_id || "unknown"; if (!map.has(encId)) { const batch = batches.find((b: any) => b.encId === encId); map.set(encId, { encId, pat: h.pat, payer: h.payer, created_at: h.created_at, enc: h.enc, items: [], batch }); } map.get(encId).items.push(h); }
    return [...map.values()].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }, [history, batches]);
  const capturedFiltered = useMemo(() => capturedList.filter((c: any) => { if (!inDateRange(c.capturedAt)) return false; if (payerFilter !== "ALL" && c.payer.toUpperCase() !== payerFilter) return false; if (!searchText) return true; return `${c.patientName} ${c.mrn}`.toLowerCase().includes(searchText.toLowerCase()); }), [capturedList, dateFrom, dateTo, dateFilterOn, payerFilter, searchText]);
  const getDepCount = (principalId?: string | null) => { if (!principalId) return 0; return Object.values(patMap).filter((x: any) => x?.id && x.id !== principalId && (x.principal_id === principalId || x.principal_patient_id === principalId || x.parent_patient_id === principalId)).length; };
  const frontDeskPatients = useMemo(() => {
    const all = Object.values(patMap) as any[];
    const nhisHmo = all.filter((p: any) => { if (!p?.id) return false; if (isSentToVitals(p.id)) return false; const h = String(p.hmo_name || p.hmo_provider || "").toLowerCase(); return p.nhis_id || p.hmo_enrollee_id || h.includes("nhis") || h.includes("nhia") || (h && h !== "private"); });
    const isDep = (p: any) => p.is_dependant === true || !!p.principal_id || !!p.principal_patient_id || !!p.parent_patient_id;
    let base: any[] = nhisHmo;
    if (frontDeskView === "principals") base = nhisHmo.filter(p => !isDep(p));
    if (frontDeskView === "dependants") base = nhisHmo.filter(p => isDep(p));
    if (!frontDeskSearch) return base.slice(0, 20);
    const q = frontDeskSearch.toLowerCase();
    return base.filter((p: any) => `${p.full_name || ""} ${p.mrn || ""} ${p.nhis_id || ""} ${p.hmo_enrollee_id || ""} ${p.hmo_name || ""} ${p.phone || ""}`.toLowerCase().includes(q)).slice(0, 30);
  }, [patMap, frontDeskSearch, frontDeskView, sentVitalsIds]);
  const frontDeskSelectedPat = useMemo(() => frontDeskSelectedPatId ? (patMap as any)[frontDeskSelectedPatId] || Object.values(patMap).find((p: any) => p.id === frontDeskSelectedPatId || p.mrn === frontDeskSelectedPatId) : null, [patMap, frontDeskSelectedPatId]);
  const frontDeskSelectedPayer = frontDeskSelectedPat ? getPayer({ payer_type: frontDeskSelectedPat.payer_type }, frontDeskSelectedPat) : "private";
  const frontDeskDependants = useMemo(() => { if (!frontDeskSelectedPat) return []; const principalId = frontDeskSelectedPat.is_dependant ? (frontDeskSelectedPat.principal_id || frontDeskSelectedPat.principal_patient_id || frontDeskSelectedPat.parent_patient_id) : frontDeskSelectedPat.id; if (!principalId) return []; return Object.values(patMap).filter((p: any) => p?.id && !isSentToVitals(p.id) && (p.principal_id === principalId || p.principal_patient_id === principalId || p.parent_patient_id === principalId)); }, [patMap, frontDeskSelectedPat, sentVitalsIds]);
  const frontDeskPrincipal = useMemo(() => { if (!frontDeskSelectedPat) return null; if (!frontDeskSelectedPat.is_dependant && !frontDeskSelectedPat.principal_id) return frontDeskSelectedPat; const pid = frontDeskSelectedPat.principal_id || frontDeskSelectedPat.principal_patient_id || frontDeskSelectedPat.parent_patient_id; return (patMap as any)[pid] || frontDeskSelectedPat; }, [patMap, frontDeskSelectedPat]);
  const todaysArrivals = useMemo(() => batches.filter((b: any) => String(b.created_at || "").slice(0, 10) === todayStr), [batches, todayStr]);
  const eligPatients = useMemo(() => {
    const all = Object.values(patMap) as any[];
    const nhisHmo = all.filter((p: any) => p?.id && (p.nhis_id || p.hmo_enrollee_id || String(p.hmo_name || p.hmo_provider || "").toLowerCase().includes("nhis") || String(p.hmo_name || p.hmo_provider || "").toLowerCase().includes("nhia") || (p.hmo_name && p.hmo_name !== "private")));
    if (!eligSearch) return nhisHmo.slice(0, 30);
    const q = eligSearch.toLowerCase();
    return nhisHmo.filter((p: any) => `${p.full_name || ""} ${p.mrn || ""} ${p.nhis_id || ""} ${p.hmo_enrollee_id || ""} ${p.hmo_name || ""} ${p.phone || ""}`.toLowerCase().includes(q)).slice(0, 50);
  }, [patMap, eligSearch]);
  const eligSelectedPat = useMemo(() => eligSelectedPatId ? (patMap as any)[eligSelectedPatId] || Object.values(patMap).find((p: any) => p.id === eligSelectedPatId || p.mrn === eligSelectedPatId || p.nhis_id === eligSelectedPatId || p.hmo_enrollee_id === eligSelectedPatId) : null, [patMap, eligSelectedPatId]);
  // ADD-ONLY derived: HMO stats, Claims unified, Copay totals, Report totals
  const hmoStats = useMemo(() => {
    const map = new Map<string, { name: string; patients: number; visits: number; captured: number }>();
    Object.values(patMap).forEach((p: any) => { if (!p?.id) return; const payer = getPayer({ payer_type: p.payer_type }, p); if (payer !== "nhis" && payer !== "hmo") return; const name = payer === "nhis" ? "NHIS / NHIA" : (String(p.hmo_name || p.hmo_provider || "HMO").trim() || "HMO"); const cur = map.get(name) || { name, patients: 0, visits: 0, captured: 0 }; cur.patients += 1; map.set(name, cur); });
    treatmentsAll.forEach((b: any) => { const name = b.payer === "nhis" ? "NHIS / NHIA" : (String(b.pat?.hmo_name || b.pat?.hmo_provider || "HMO").trim() || "HMO"); const cur = map.get(name) || { name, patients: 0, visits: 0, captured: 0 }; cur.visits += 1; if (isTreatmentCaptured(b.encId)) cur.captured += 1; map.set(name, cur); });
    return [...map.values()].sort((a,b) => b.patients - a.patients);
  }, [patMap, treatmentsAll, capturedTreatments]);
  const hmoStatsFiltered = useMemo(() => hmoStats.filter(h => !hmoSearch || h.name.toLowerCase().includes(hmoSearch.toLowerCase())), [hmoStats, hmoSearch]);
  const claimsUnified = useMemo(() => {
    const fromTreat = capturedTreatments.map((c: any) => ({ encId: c.encId, patientName: c.patientName, mrn: c.mrn, payer: c.payer, hmoName: c.hmoName, total: c.total, count: c.count, capturedAt: c.capturedAt, capturedBy: c.capturedBy, source: "Treatment" }));
    const fromBills = capturedList.filter(x => !capturedTreatments.some(y => y.encId === x.encId)).map((c: any) => ({ encId: c.encId, patientName: c.patientName, mrn: c.mrn, payer: c.payer, hmoName: "", total: c.total, count: c.count, capturedAt: c.capturedAt, capturedBy: c.capturedBy, source: "Bill" }));
    return [...fromTreat, ...fromBills].filter(c => { if (claimsPayer !== "ALL" && c.payer.toUpperCase() !== claimsPayer) return false; if (!inDateRange(c.capturedAt)) return false; if (!claimsSearch) return true; return `${c.patientName} ${c.mrn} ${c.hmoName}`.toLowerCase().includes(claimsSearch.toLowerCase()); }).sort((a,b) => new Date(b.capturedAt).getTime() - new Date(a.capturedAt).getTime());
  }, [capturedTreatments, capturedList, claimsPayer, claimsSearch, dateFrom, dateTo, dateFilterOn]);
  const claimsTotal = claimsUnified.reduce((t: number, c: any) => t + Number(c.total || 0), 0);
  const copayRows = useMemo(() => {
    return batches.filter((b: any) => { if (reportPayer !== "ALL" && b.payer.toUpperCase() !== reportPayer) return false; if (!inDateRange(b.created_at)) return false; if (!copaySearch) return true; return `${b.pat?.full_name || ""} ${b.pat?.mrn || ""}`.toLowerCase().includes(copaySearch.toLowerCase()); }).map((b: any) => ({ batch: b, copay: copayForBatch(b) }));
  }, [batches, reportPayer, copaySearch, dateFrom, dateTo, dateFilterOn]);
  const copayTotals = copayRows.reduce((acc: any, r: any) => { acc.drugTotal += r.copay.drugTotal; acc.copay += r.copay.copay; acc.hmoPays += r.copay.hmoPays; return acc; }, { drugTotal: 0, copay: 0, hmoPays: 0 });
  const reportTotals = useMemo(() => ({ visits: batches.length, pending: pendingAll.length, approved: history.filter((h: any) => h.status === "APPROVED" || h.status === "DISPENSED").length, rejected: history.filter((h: any) => h.status === "REJECTED").length, captured: treatCapturedCount, capturedValue: capturedTreatments.reduce((t: number, c: any) => t + Number(c.total || 0), 0), copayDue: copayTotals.copay, drugTotal: copayTotals.drugTotal }), [batches, pendingAll, history, treatCapturedCount, capturedTreatments, copayTotals]);

  // ---- ADD-ONLY: Workflow / Preauth / Referrals / Tariff / Claims status ----
  const [expandedBulkId, setExpandedBulkId] = useState<string | null>(null);
  const [bulkSearch, setBulkSearch] = useState("");
  const [preauthRows, setPreauthRows] = useState<any[]>([]);
  const [referralRows, setReferralRows] = useState<any[]>([]);
  const [claimRows, setClaimRows] = useState<any[]>([]);
  const [tariffRows, setTariffRows] = useState<any[]>([]);
  const [tariffSearch, setTariffSearch] = useState("");
  const [tariffNote, setTariffNote] = useState("");
  const [extraBusy, setExtraBusy] = useState<string | null>(null);
  const [preauthForm, setPreauthForm] = useState({ patient_id: "", service_name: "", category: "Admission", total_price: "", reason: "" });
  const [referralForm, setReferralForm] = useState({ patient_id: "", direction: "OUT", to_facility: "", reason: "", diagnosis: "" });
  const bulkGroups = useMemo(() => {
    const map = new Map<string, any>();
    for (const r of filtered) {
      const encId = r.encounter_id || "no-encounter";
      if (!map.has(encId)) {
        const enc = encMap[encId];
        const pat = r._patient || enc?.patient || patMap[enc?.hospital_patient_id];
        map.set(encId, { encId, enc, pat, payer: getPayer(r, pat), items: [], created_at: r.created_at || enc?.created_at || "" });
      }
      map.get(encId).items.push(r);
    }
    let groups = [...map.values()];
    if (bulkSearch) { const q = bulkSearch.toLowerCase(); groups = groups.filter((g: any) => ((g.pat?.full_name || "") + " " + (g.pat?.mrn || "") + " " + (g.enc?.diagnosis || "")).toLowerCase().includes(q)); }
    return groups.sort((a: any, b: any) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
  }, [filtered, encMap, patMap, bulkSearch]);
  const loadNhisExtras = async () => {
    if (!hospitalId) return;
    try { const r: any = await supabase.from("hmo_approval_requests").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(300); if (!r.error) setPreauthRows(r.data || []); } catch {}
    try { const r: any = await supabase.from("hospital_nhis_referrals").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(300); if (!r.error) setReferralRows(r.data || []); } catch {}
    try { const r: any = await supabase.from("hmo_claims").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(300); if (!r.error) setClaimRows(r.data || []); } catch {}
  };
  useEffect(() => { loadNhisExtras(); }, [hospitalId]);
  const approveBulkGroup = async (g: any) => {
    if (!g?.items?.length) return;
    setExtraBusy("bulk-" + g.encId);
    let pharmacy = 0, lab = 0, radio = 0, failed = 0;
    for (const r of g.items) {
      const e = r._kind === "PHARMACY" ? await vetRx(r.id, "approve", "Approved by NHIS Desk - bulk per patient") : await vetDiag(r.id, "approve", "Approved by NHIS Desk - bulk per patient");
      if (e) failed++; else { if (r._dept === "PHARMACY") pharmacy++; else if (r._dept === "RADIOLOGY") radio++; else lab++; await logVettingAudit(r._kind, r.id, "approve", "Approved by NHIS Desk - bulk per patient", { encId: g.encId, pat: g.pat }); }
    }
    setExtraBusy(null); await load();
    const parts: string[] = [];
    if (pharmacy) parts.push(pharmacy + " -> Pharmacy");
    if (lab) parts.push(lab + " -> Lab");
    if (radio) parts.push(radio + " -> Radiology");
    alert(parts.length ? ("Approved for " + (g.pat?.full_name || "patient") + " — sent to departments, NOT back to Doctor: " + parts.join(", ") + (failed ? (" (" + failed + " failed)") : "")) : "Nothing was approved. Check the items below.");
  };
  const sendCopayToCashier = async (b: any) => {
    if (!b) return;
    const cp = copayForBatch(b);
    if (cp.copay <= 0) { alert(b.payer === "hmo" ? "HMO patient pays N0 — no copay invoice needed." : "No drug copay due for this visit (NHIS copay is 10% of drugs only; labs/scans are N0)."); return; }
    setExtraBusy("copay-" + b.encId);
    try {
      const existing: any = await supabase.from("hospital_invoices").select("id,total_kobo,status").eq("hospital_id", hospitalId).eq("encounter_id", b.encId).eq("invoice_kind", "nhis_copay").limit(1).maybeSingle();
      if (!existing.error && existing.data?.id) { setExtraBusy(null); alert("Copay invoice already sent to Cashier for " + (b.pat?.full_name || "patient") + ": " + naira(existing.data.total_kobo) + " (" + existing.data.status + "). No duplicate created."); return; }
      let inv: any = await supabase.from("hospital_invoices").insert({ hospital_id: hospitalId, encounter_id: b.encId, status: "pending", total_kobo: cp.copay, amount_paid_kobo: 0, payer_type: b.payer, nhis_covered_kobo: cp.hmoPays, invoice_kind: "nhis_copay" } as any).select("id").single();
      if (inv.error) inv = await supabase.from("hospital_invoices").insert({ hospital_id: hospitalId, encounter_id: b.encId, status: "pending", total_kobo: cp.copay, amount_paid_kobo: 0 } as any).select("id").single();
      if (inv.error) throw inv.error;
      try { await supabase.from("hospital_invoice_items").insert({ hospital_id: hospitalId, invoice_id: inv.data.id, description: "NHIS 10% drug copay — " + (b.pat?.full_name || "Patient") + " (" + (b.pat?.mrn || "") + ")", category: "nhis_copay", quantity: 1, unit_price_kobo: cp.copay } as any); } catch {}
      await load();
      if (confirm("Copay invoice sent to Cashier: " + naira(cp.copay) + " for " + (b.pat?.full_name || "patient") + ". Open Cashier now?")) navigate({ to: "/hospital-cashier" as never });
    } catch (e: any) { alert("Could not send copay to Cashier: " + (e.message || e)); }
    setExtraBusy(null);
  };
  const submitClaimToHmo = async (b: any) => {
    if (!b) return;
    setExtraBusy("claim-" + b.encId);
    try {
      const existing: any = await supabase.from("hmo_claims").select("id,status").eq("hospital_id", hospitalId).ilike("notes", "%" + b.encId + "%").limit(1).maybeSingle();
      if (!existing.error && existing.data?.id) { setExtraBusy(null); alert("Claim already submitted for " + (b.pat?.full_name || "patient") + " — status: " + existing.data.status + ". Track it on the Workflow Board."); return; }
      const payload: any = { hospital_id: hospitalId, encounter_id: b.encId, patient_name: b.pat?.full_name || "", payer: b.payer, hmo_provider: b.pat?.hmo_name || b.pat?.hmo_provider || (b.payer === "nhis" ? "NHIS / NHIA" : "HMO"), member_number: b.payer === "nhis" ? (b.pat?.nhis_id || b.pat?.mrn || "") : (b.pat?.hmo_enrollee_id || b.pat?.mrn || ""), amount_ngn: Math.round(Number(b.total || 0)) / 100, status: "submitted", diagnosis_code: b.enc?.diagnosis_code || "", notes: "NHIS Desk claim | encounter " + b.encId + " | " + (b.pat?.full_name || "") + " | " + (b.enc?.diagnosis || "") + " | submitted by " + staffName };
      let r: any = await supabase.from("hmo_claims").insert(payload).select("id").single();
      if (r.error) { const { encounter_id, patient_name, payer, ...minimal } = payload; r = await supabase.from("hmo_claims").insert(minimal).select("id").single(); }
      if (r.error) throw r.error;
      await loadNhisExtras();
      alert("Claim SUBMITTED to " + payload.hmo_provider + " for " + (b.pat?.full_name || "patient") + ": " + naira(b.total) + ". Track Queried / Approved / Paid on the Workflow Board.");
    } catch (e: any) { alert("Could not submit claim: " + (e.message || e) + " — run hospital-nhis-desk-WORKFLOW-INTEGRATIONS-RUN-THIS.sql, then try again."); }
    setExtraBusy(null);
  };
  const updateClaimStatus = async (row: any, status: string) => {
    let note = row.notes || "";
    if (status === "queried" || status === "rejected") { const q = prompt("Reason / query from HMO?", ""); if (q === null) return; note = note + " | " + status.toUpperCase() + ": " + q; }
    const r: any = await supabase.from("hmo_claims").update({ status, notes: note } as any).eq("id", row.id);
    if (r.error) { alert(r.error.message); return; }
    await loadNhisExtras();
  };
  const createPreauth = async () => {
    const pat: any = (patMap as any)[preauthForm.patient_id];
    if (!pat) { alert("Select a patient first."); return; }
    if (!preauthForm.service_name.trim()) { alert("Enter the service needing approval (e.g. Admission, Caesarean Section, CT Scan)."); return; }
    const payer = getPayer({ payer_type: pat.payer_type }, pat);
    const total = Number(preauthForm.total_price || 0);
    const patientToPay = payer === "nhis" && ["Pharmacy", "Drugs"].includes(preauthForm.category) ? Math.round(total * 0.10) : 0;
    setExtraBusy("preauth-create");
    const payload: any = { hospital_id: hospitalId, patient_id: pat.id, patient_name: pat.full_name, payer, hmo_id: pat.nhis_id || pat.hmo_enrollee_id || "", hmo_name: pat.hmo_name || pat.hmo_provider || (payer === "nhis" ? "NHIS / NHIA" : "HMO"), service_name: preauthForm.service_name.trim(), category: preauthForm.category, total_price: total, patient_to_pay: patientToPay, status: "pending", reason: preauthForm.reason.trim() };
    let r: any = await supabase.from("hmo_approval_requests").insert(payload).select("id").single();
    if (r.error) { const { payer: _p, ...minimal } = payload; r = await supabase.from("hmo_approval_requests").insert(minimal).select("id").single(); }
    setExtraBusy(null);
    if (r.error) { alert("Could not save pre-authorization: " + r.error.message + " — run hospital-nhis-desk-WORKFLOW-INTEGRATIONS-RUN-THIS.sql"); return; }
    setPreauthForm({ patient_id: "", service_name: "", category: "Admission", total_price: "", reason: "" });
    await loadNhisExtras();
    alert("Pre-authorization request saved for " + pat.full_name + " — " + payload.service_name + ". Mark it Approved when " + payload.hmo_name + " approves, before the service is done.");
  };
  const decidePreauth = async (row: any, status: string) => {
    let reason = row.reason || "";
    if (status !== "approved") { const q = prompt("Reason?", reason); if (q === null) return; reason = q; }
    let r: any = await supabase.from("hmo_approval_requests").update({ status, reason, decided_by: staffName, decided_at: new Date().toISOString() } as any).eq("id", row.id);
    if (r.error) r = await supabase.from("hmo_approval_requests").update({ status, reason } as any).eq("id", row.id);
    if (r.error) { alert(r.error.message); return; }
    await loadNhisExtras();
  };
  const createReferral = async () => {
    const pat: any = (patMap as any)[referralForm.patient_id];
    if (!pat) { alert("Select a patient first."); return; }
    if (!referralForm.to_facility.trim() || !referralForm.reason.trim()) { alert("Enter facility and reason for referral."); return; }
    const payer = getPayer({ payer_type: pat.payer_type }, pat);
    setExtraBusy("referral-create");
    const r: any = await supabase.from("hospital_nhis_referrals").insert({ hospital_id: hospitalId, patient_id: pat.id, patient_name: pat.full_name, mrn: pat.mrn || "", enrollee_id: pat.nhis_id || pat.hmo_enrollee_id || "", payer, hmo_name: pat.hmo_name || pat.hmo_provider || (payer === "nhis" ? "NHIS / NHIA" : "HMO"), direction: referralForm.direction, to_facility: referralForm.to_facility.trim(), reason: referralForm.reason.trim(), diagnosis: referralForm.diagnosis.trim(), status: "pending", created_by: staffName } as any).select("id").single();
    setExtraBusy(null);
    if (r.error) { alert("Could not save referral: " + r.error.message + " — run hospital-nhis-desk-WORKFLOW-INTEGRATIONS-RUN-THIS.sql first."); return; }
    setReferralForm({ patient_id: "", direction: "OUT", to_facility: "", reason: "", diagnosis: "" });
    await loadNhisExtras();
    alert("Referral saved for " + pat.full_name + ". Print it from the list below.");
  };
  const updateReferralStatus = async (row: any, status: string) => {
    const r: any = await supabase.from("hospital_nhis_referrals").update({ status } as any).eq("id", row.id);
    if (r.error) { alert(r.error.message); return; }
    await loadNhisExtras();
  };
  const searchTariff = async () => {
    const q = tariffSearch.trim();
    if (q.length < 3) { alert("Type at least 3 letters, e.g. amo, par, full, ultra."); return; }
    setExtraBusy("tariff"); setTariffNote("");
    const cols = "id,service_name,code,category,nhis_price,private_price,copay_percent,is_nhis_covered,requires_approval";
    let r: any = await supabase.from("hospital_nhis_price_list").select(cols).eq("hospital_id", hospitalId).ilike("service_name", "%" + q + "%").limit(50);
    if (r.error || !(r.data || []).length) {
      const r2: any = await supabase.from("hospital_nhis_price_list").select(cols).ilike("service_name", "%" + q + "%").limit(50);
      if (!r2.error && (r2.data || []).length) { r = r2; setTariffNote("Showing tariff rows from the uploaded price list (none were tagged to this hospital id)."); }
    }
    setExtraBusy(null);
    if (r.error) { alert("Tariff check failed: " + r.error.message); return; }
    setTariffRows(r.data || []);
    if (!(r.data || []).length) setTariffNote("Not found in the NHIS price list — treat as NOT covered until NHIS/HMO confirms. Do not approve it as covered.");
  };
  const isMissingFn = (msg: string) => msg.toLowerCase().includes("function") || msg.toLowerCase().includes("does not exist") || msg.toLowerCase().includes("could not find");
  async function tryRpcs(calls: Array<{ fn: string; params: any }>) { let lastErr: any = null; for (const c of calls) { const { error } = await supabase.rpc(c.fn as any, c.params as any); if (!error) return null; lastErr = error; if (!isMissingFn(String((error as any)?.message || ""))) return error; } return lastErr; }
  async function vetRx(id: string, action: "approve" | "reject", note: string) {
    const rpcErr = await tryRpcs([{ fn: "hms_vet_prescription", params: { _prescription_id: id, _hospital_id: hospitalId, _action: action, _note: note, _reason: note } }]);
    if (rpcErr && !isMissingFn(String((rpcErr as any)?.message || ""))) return rpcErr as any;
    const row = (rx as any[]).find((x: any) => x.id === id) || null;
    const enc = row ? (encMap as any)[row.encounter_id] : null;
    const pat = enc?.patient || (row ? (patMap as any)[row.hospital_patient_id || enc?.hospital_patient_id] : null);
    const payer = getPayer(row || {}, pat);
    const isHmo = payer === "hmo";
    if (action === "approve") { const upd: any = { nhis_vetting_status: "approved", vetting_note: note, vetted_at: new Date().toISOString(), status: "active", release_status: "vetted" }; if (isHmo) upd.hmo_approval_status = "approved"; else upd.nhis_approval_status = "approved"; return (await supabase.from("hospital_prescriptions").update(upd as never).eq("id", id)).error; }
    const upd2: any = { nhis_vetting_status: "rejected", vetting_note: note, vetted_at: new Date().toISOString(), status: "requires_doctor_review", release_status: "awaiting_vetting" }; if (isHmo) upd2.hmo_approval_status = "rejected"; else upd2.nhis_approval_status = "rejected"; return (await supabase.from("hospital_prescriptions").update(upd2 as never).eq("id", id)).error;
  }
  async function vetDiag(id: string, action: "approve" | "reject", note: string) {
    const rpcErr = await tryRpcs([{ fn: "hms_vet_diagnostic_order", params: { _order_id: id, _hospital_id: hospitalId, _action: action, _note: note, _reason: note } }]);
    if (rpcErr && !isMissingFn(String((rpcErr as any)?.message || ""))) return rpcErr as any;
    const row = (diag as any[]).find((x: any) => x.id === id) || null;
    const pat = row ? ((patMap as any)[row.hospital_patient_id || row.patient_id] || (encMap as any)[row.encounter_id]?.patient) : null;
    const isHmo = getPayer(row || {}, pat) === "hmo";
    if (action === "approve") { const upd: any = { nhis_vetting_status: "approved", vetting_note: note, vetted_at: new Date().toISOString(), status: "approved" }; if (isHmo) upd.hmo_approval_status = "approved"; else upd.nhis_approval_status = "approved"; return (await supabase.from("hospital_diagnostic_orders").update(upd as never).eq("id", id)).error; }
    const upd2: any = { nhis_vetting_status: "rejected", vetting_note: note, vetted_at: new Date().toISOString(), status: "rejected" }; if (isHmo) upd2.hmo_approval_status = "rejected"; else upd2.nhis_approval_status = "rejected"; return (await supabase.from("hospital_diagnostic_orders").update(upd2 as never).eq("id", id)).error;
  }
  const approveRx = async (r: any) => { setBusy(r.id); const error = await vetRx(r.id, "approve", "Approved by NHIS Desk"); if (error) alert(error.message); else { const b = batches.find((x: any) => x.encId === r.encounter_id); await logVettingAudit("PHARMACY", r.id, "approve", "Approved by NHIS Desk", b); await load(); alert(`✓ Approved → PHARMACY — Sent to Pharmacy, not back to Doctor.`); } setBusy(null); };
  const rejectRx = async (r: any) => { const reason = prompt("Reject reason?", "Not covered by HMO"); if (!reason) return; setBusy(r.id); const error = await vetRx(r.id, "reject", reason); if (error) alert(error.message); else { const b = batches.find((x: any) => x.encId === r.encounter_id); await logVettingAudit("PHARMACY", r.id, "reject", reason, b); await load(); } setBusy(null); };
  const approveDiag = async (r: any) => { const dept = deptForDiag(r); setBusy(r.id); const error = await vetDiag(r.id, "approve", "Approved by NHIS Desk"); if (error) alert(error.message); else { const b = batches.find((x: any) => x.encId === r.encounter_id); await logVettingAudit("DIAGNOSTIC", r.id, "approve", "Approved by NHIS Desk", b); await load(); alert(`✓ Approved → ${dept} — Sent to ${dept === "RADIOLOGY" ? "Radiology" : "Lab"}, not back to Doctor.`); } setBusy(null); };
  const rejectDiag = async (r: any) => { const reason = prompt("Reject reason?", "Not covered"); if (!reason) return; setBusy(r.id); const error = await vetDiag(r.id, "reject", reason); if (error) alert(error.message); else { const b = batches.find((x: any) => x.encId === r.encounter_id); await logVettingAudit("DIAGNOSTIC", r.id, "reject", reason, b); await load(); } setBusy(null); };
  const approveBatch = async (batch: any) => {
    if (!batch) return; setBusy(batch.encId); let toPharmacy = 0; let toLab = 0; let toRadio = 0;
    for (const r of batch.itemsRx) { if (!isInNhisDesk(r, batch.pat, "PHARMACY")) continue; if (isVetted(r)) continue; const e = await vetRx(r.id, "approve", "Approved by NHIS Desk - batch"); if (!e) { toPharmacy++; await logVettingAudit("PHARMACY", r.id, "approve", "Approved by NHIS Desk - batch", batch); } }
    for (const d of batch.itemsDiag) { if (!isInNhisDesk(d, batch.pat, "DIAGNOSTIC")) continue; if (isVetted(d)) continue; const dept = deptForDiag(d); const e = await vetDiag(d.id, "approve", "Approved by NHIS Desk - batch"); if (!e) { if (dept === "RADIOLOGY") toRadio++; else toLab++; await logVettingAudit("DIAGNOSTIC", d.id, "approve", "Approved by NHIS Desk - batch", batch); } }
    setBusy(null); await load(); const parts: string[] = []; if (toPharmacy) parts.push(`${toPharmacy} → Pharmacy`); if (toLab) parts.push(`${toLab} → Lab`); if (toRadio) parts.push(`${toRadio} → Radiology`); if (parts.length) alert(`✓ Approved — Sent to departments, NOT back to Doctor: ${parts.join(", ")}`); else alert("Nothing was approved — all items in this visit were already vetted, rejected, or had no pending items. Check the drug table for their status.");
  };
  const tabs = [["frontdesk", "🏥 Front Desk"], ["vetting", "🔍 Vetting"], ["dashboard", "📊 Dashboard"], ["patients", "👥 Patients"], ["treatments", "📋 Captured Treatments"], ["history", "📜 History"], ["captured", "🧾 Captured Bills"], ["register", "➕ Register"], ["eligibility", "✅ Eligibility"], ["claims", "📋 Claims"], ["hmo", "🏥 HMO List"], ["copay", "💳 Copay"], ["reports", "📈 Reports"], ["workflow", "🌈 Workflow Board"], ["preauth", "🛂 Pre-Authorization"], ["referrals", "↔️ Referrals"], ["tariff", "🏷️ Tariff Check"]];
  const counts = { PHARMACY: pendingAll.filter((r: any) => r._dept === "PHARMACY").length, LAB: pendingAll.filter((r: any) => r._dept === "LAB").length, RADIOLOGY: pendingAll.filter((r: any) => r._dept === "RADIOLOGY").length };
  const DateFilterBar = (
    <div className="flex flex-wrap gap-2 items-center bg-[#EFF6FF] border border-[#BFDBFE] rounded-xl px-3 py-2 text-xs mt-3">
      <span className="font-bold text-[#0F2A44]">📅 Filter by Date:</span>
      <label>From <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="nhis-in-1 border rounded-lg px-2 py-1 bg-white" /></label>
      <label>To <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="nhis-in-2 border rounded-lg px-2 py-1 bg-white" /></label>
      <button onClick={() => { setDateFrom(todayStr); setDateTo(todayStr); setDateFilterOn(true); }} className="bg-white border px-3 py-1.5 rounded-full font-bold">Today</button>
      <button onClick={() => setDateFilterOn(v => !v)} className={`px-3 py-1.5 rounded-full font-bold border ${dateFilterOn ? "bg-[#0056D2] text-white" : "bg-white"}`}>{dateFilterOn ? "✓ Date Filter ON" : "Date Filter OFF"}</button>
    </div>
  );

  if (selectedBatch) {
    const b: any = selectedBatch;
    const pat = b.pat;
    const enc = b.enc;
    const alreadyCaptured = isCaptured(b.encId);
    const treatCap = getCapturedTreatment(b.encId);
    const isTreatCaptured = !!treatCap;
    const diagList = b.diagnosesForEnc && b.diagnosesForEnc.length ? b.diagnosesForEnc : [{ description: enc?.diagnosis || cleanChiefComplaint(enc?.chief_complaint) || "—", code: enc?.diagnosis_code || "—" }];
    const procList = [...b.itemsDiag];
    const cp = copayForBatch(b);
    return (
      <div className="nhis-premium w-full min-h-screen bg-[#F0FDF9] p-2 sm:p-3"><style>{NHIS_PREMIUM_CSS}</style>
        <div className="flex flex-wrap justify-between gap-2 bg-white rounded-xl px-4 py-3 border border-[#E2E8F0] shadow-sm">
          <button onClick={() => setSelectedEncounterId(null)} className="text-xs font-bold border-2 rounded-full px-4 py-2 bg-white">← BACK TO PATIENTS</button>
          <div className="flex gap-2 flex-wrap">
            <span className="text-xs font-bold bg-[#0056D2] text-white px-3 py-1.5 rounded-full">{b.payer.toUpperCase()} • Visit {String(b.encId).slice(0, 8)}</span>
            <span className={`text-xs font-bold px-3 py-1.5 rounded-full ${isTreatCaptured ? "bg-[#059669] text-white" : "bg-[#FEF3C7] text-[#92400E]"}`}>{isTreatCaptured ? "✓ TREATMENT CAPTURED" : "● UNCATURED"}</span>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 border border-[#E2E8F0] mt-3">
          <div className="flex justify-between gap-2 flex-wrap">
            <div className="font-bold text-[#0F2A44]">👤 Patient Information — Full</div>
            {isOverAgeDependant(pat) && <span className="bg-[#DC2626] text-white px-3 py-1 rounded-full text-xs font-bold">⛔ {overAgeLabel(pat)} — NHIS CHILD Dependant Over 18 — NOT ELIGIBLE</span>}
          </div>
          <div className="grid md:grid-cols-2 gap-3 text-xs mt-2">
            <div className="border rounded-xl p-3 bg-[#F8FAFC]">
              <div><b>{pat?.full_name || "—"}</b> {pat?.is_dependant ? "(Dependant)" : "(Principal)"} • MRN: {pat?.mrn || "—"} • Age: {getAge(pat?.date_of_birth) ?? "—"} yrs • Gender: {pat?.gender || "—"}</div>
              <div className="mt-1">DOB: {pat?.date_of_birth || "—"} • Phone: {pat?.phone || "—"}</div>
              <div className="mt-1">Address: {pat?.address || "—"}</div>
              <div className="mt-1">{b.payer === "nhis" ? "NHIS ID:" : "HMO Enrollee ID:"} <b>{b.payer === "nhis" ? (pat?.nhis_id || "—") : (pat?.hmo_enrollee_id || pat?.nhis_id || "—")}</b> • HMO: <b>{pat?.hmo_name || pat?.hmo_provider || "—"}</b> • Payer: <b>{b.payer.toUpperCase()}</b></div>{pat?.is_dependant ? <div className="mt-2 bg-[#F3E8FF] border-2 border-[#C4B5FD] rounded-lg px-2 py-1.5"><b>👶 Dependant's OWN NHIS / HMO ID:</b> <b className="text-[#6D28D9]">{b.payer === "nhis" ? (pat?.nhis_id || "—") : (pat?.hmo_enrollee_id || pat?.nhis_id || "—")}</b> <span className="text-gray-600">— This is the dependant's own ID box value, not the Principal's.</span></div> : null}
            </div>
            <div className="border rounded-xl p-3 bg-[#EFF6FF]">
              <div className="font-bold">Visit</div>
              <div className="mt-1">Date: {b.created_at ? new Date(b.created_at).toLocaleString() : "—"}</div>
              <div className="mt-1">Chief Complaint: {cleanChiefComplaint(enc?.chief_complaint) || "—"}</div>
              {pat?.next_of_kin_name && <div className="mt-1">Next of Kin: <b>{pat.next_of_kin_name}</b> ({pat.next_of_kin_relationship || "—"}) • {pat.next_of_kin_phone || "—"}</div>}
            </div>
          </div>
          <div className="grid md:grid-cols-3 gap-3 mt-3 text-xs">
            <div className="bg-[#ECFDF5] border border-[#A7F3D0] rounded-xl p-3"><div className="font-bold text-[#065F46]">💊 Drug Total</div><div className="font-black text-lg mt-1">{naira(cp.drugTotal)}</div><div className="text-gray-600">{cp.label}</div></div>
            <div className="bg-[#FFFBEB] border border-[#FDE68A] rounded-xl p-3"><div className="font-bold text-[#92400E]">💳 Patient Copay (Cashier)</div><div className="font-black text-lg mt-1">{naira(cp.copay)}</div><div className="text-gray-600">{b.payer === "nhis" ? "10% of drugs only. Labs / scans ₦0." : b.payer === "hmo" ? "HMO pays all. Patient ₦0." : "Private pays all."}</div></div>
            <div className="bg-[#EFF6FF] border border-[#BFDBFE] rounded-xl p-3"><div className="font-bold text-[#1E40AF]">🏥 HMO / NHIS Pays</div><div className="font-black text-lg mt-1">{naira(cp.hmoPays)}</div><div className="text-gray-600">Claimable from {b.pat?.hmo_name || b.pat?.hmo_provider || "HMO / NHIS"}</div></div>
          </div>
        </div>
        <div className="bg-[#7C3AED] rounded-xl p-3 mt-3 text-white flex flex-wrap gap-2 items-center">
          <span className="font-black text-xs mr-1">NHIS WORKFLOW:</span>
          <button onClick={() => printNhisEncounter(b, staffName)} className="bg-white text-[#5B21B6] px-4 py-2 rounded-full text-xs font-black">🖨️ Print Encounter Form</button>
          <button disabled={extraBusy === ("copay-" + b.encId)} onClick={() => sendCopayToCashier(b)} className="bg-[#EA580C] text-white px-4 py-2 rounded-full text-xs font-black">💳 Send Copay {naira(cp.copay)} to Cashier</button>
          <button disabled={extraBusy === ("claim-" + b.encId)} onClick={() => submitClaimToHmo(b)} className="bg-[#059669] text-white px-4 py-2 rounded-full text-xs font-black">📤 Submit Claim to HMO / NHIS</button>
          <button onClick={() => { setSelectedEncounterId(null); setTab("preauth"); }} className="bg-[#DC2626] text-white px-4 py-2 rounded-full text-xs font-black">🛂 Pre-Authorization</button>
          <button onClick={() => { setSelectedEncounterId(null); setTab("referrals"); }} className="bg-[#0891B2] text-white px-4 py-2 rounded-full text-xs font-black">↔️ Referral</button>
        </div>
        <div className="bg-white rounded-xl p-4 border border-[#E2E8F0] mt-3">
          <div className="font-bold text-[#0F2A44]">🩺 Full Diagnosis</div>
          <div className="space-y-2 mt-2">
            {diagList.map((d: any, i: number) => (
              <div key={i} className="border rounded-xl p-3 text-xs bg-[#ECFDF5] flex justify-between gap-2"><div><b>{i + 1}. {d.description || d.diagnosis || d.diagnosis_text || "—"}</b><div className="text-gray-600 mt-0.5">Code: {d.code || d.diagnosis_code || "—"} {d.severity ? ` • Severity: ${d.severity}` : ""} {d.notes ? ` • Notes: ${d.notes}` : ""}</div></div><span className="text-gray-500">{d.created_at ? new Date(d.created_at).toLocaleDateString() : ""}</span></div>
            ))}
          </div>
          {b.notesForEnc && b.notesForEnc.length > 0 && (<div className="mt-3"><div className="font-bold text-xs">Clinical Notes</div>{b.notesForEnc.map((n: any, i: number) => (<div key={i} className="text-xs border rounded-lg p-2 mt-1 bg-[#F8FAFC]">{n.note || n.notes || n.content || JSON.stringify(n).slice(0, 200)}</div>))}</div>)}
        </div>
        <div className="bg-white rounded-xl p-4 border border-[#E2E8F0] mt-3">
          <div className="flex justify-between items-center flex-wrap gap-2">
            <div className="font-bold">💊 Drug Prescriptions — Full Table ({b.itemsRx.length})</div>
            {b.pending > 0 && <button disabled={busy === b.encId} onClick={() => approveBatch(b)} className="bg-[#059669] text-white px-4 py-2 rounded-lg text-xs font-bold">{busy === b.encId ? "APPROVING..." : `✓ APPROVE ALL ${b.pending} PENDING → DEPARTMENTS`}</button>}
          </div>
          {b.itemsRx.length === 0 ? <p className="text-xs text-gray-500 mt-2">No drug prescription for this visit.</p> : (
            <div className="overflow-x-auto mt-3 border rounded-xl">
              <table className="w-full text-[11px] min-w-[900px]"><thead className="bg-[#F1F5F9]"><tr><th className="text-left p-2">#</th><th className="text-left p-2">Drug Description</th><th className="text-left p-2">Type</th><th className="text-left p-2">Qty Once</th><th className="text-left p-2">Time Freq</th><th className="text-left p-2">Freq Period</th><th className="text-left p-2">Presc Period (days)</th><th className="text-left p-2">Total Qty</th><th className="text-left p-2">Price</th><th className="text-left p-2">Status</th><th className="text-left p-2"></th></tr></thead>
                <tbody>{b.itemsRx.map((it: any, idx: number) => (
                  <tr key={it.id} className="border-t align-top"><td className="p-2">{idx + 1}</td><td className="p-2 font-bold">{cleanMed(it.drug_description)}<div className="font-normal text-gray-500 text-[10px]">Code: {it.drug_code} • {it.remarks || it.instructions || ""}</div></td><td className="p-2">{it.type}</td><td className="p-2">{it.qty_once}</td><td className="p-2">{it.time_freq}</td><td className="p-2">{it.freq_period}</td><td className="p-2">{it.presc_period}</td><td className="p-2 font-black">{it.total_qty}</td><td className="p-2">{naira(Number(it.price_kobo || 0) * Number(it.total_qty || 1))}</td><td className="p-2"><span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${it.dispensed ? "bg-[#059669] text-white" : String(it.nhis_vetting_status || "").toLowerCase() === "approved" ? "bg-[#D1FAE5] text-[#065F46]" : String(it.nhis_vetting_status || "").toLowerCase() === "rejected" ? "bg-[#FEE2E2] text-[#991B1B]" : "bg-[#FEF3C7] text-[#92400E]"}`}>{it.dispensed ? "DISPENSED" : String(it.nhis_vetting_status || "PENDING").toUpperCase()}</span></td><td className="p-2"><div className="flex gap-1">{!isVetted(it) && isInNhisDesk(it, pat, "PHARMACY") && <button disabled={busy === it.id} onClick={() => approveRx(it)} className="bg-[#059669] text-white px-2 py-1 rounded-lg font-bold">✓</button>}{!isVetted(it) && isInNhisDesk(it, pat, "PHARMACY") && <button disabled={busy === it.id} onClick={() => rejectRx(it)} className="bg-[#DC2626] text-white px-2 py-1 rounded-lg font-bold">✕</button>}</div></td></tr>
                ))}</tbody></table>
            </div>
          )}
        </div>
        <div className="bg-white rounded-xl p-4 border border-[#E2E8F0] mt-3">
          <div className="font-bold">🧪 Procedures & More — Lab / Radiology / Other Services ({procList.length})</div>
          {procList.length === 0 ? <p className="text-xs text-gray-500 mt-2">No procedure / lab / scan ordered for this visit.</p> : (
            <div className="space-y-2 mt-3">{procList.map((it: any, idx: number) => (
              <div key={it.id} className="flex justify-between gap-3 border rounded-xl p-3 bg-[#F5F3FF] text-xs"><div><div className="font-black">{idx + 1}. {it.label} <span className="ml-1 bg-white border px-2 py-0.5 rounded-full">{it.dept}</span></div><div className="text-gray-600 mt-0.5">Status: {it.status || "—"} {it.nhis_vetting_status ? ` • Vetting: ${it.nhis_vetting_status}` : ""} {it.result_notes ? ` • Result: ${String(it.result_notes).slice(0, 120)}` : ""}</div>{isVetted(it) && String(it.nhis_vetting_status || "").toLowerCase() === "approved" && <div className="mt-1"><span className="bg-[#D1FAE5] text-[#065F46] px-2 py-0.5 rounded-full font-bold text-[10px]">✓ APPROVED → {it.dept === "RADIOLOGY" ? "Radiology" : "Lab"}</span></div>}</div><div className="flex gap-1 items-start">{!isVetted(it) && <button disabled={busy === it.id} onClick={() => approveDiag(it)} className="bg-[#059669] text-white px-2 py-1 rounded-lg font-bold">✓ APPROVE → {it.dept === "RADIOLOGY" ? "Radiology" : "Lab"}</button>}{!isVetted(it) && <button disabled={busy === it.id} onClick={() => rejectDiag(it)} className="bg-[#DC2626] text-white px-2 py-1 rounded-lg font-bold">✕ REJECT</button>}</div></div>
            ))}</div>
          )}
        </div>
        <div className="bg-white rounded-xl p-4 border border-[#E2E8F0] mt-3">
          <div className="font-bold">💊 Drugs Given / Dispensed at Pharmacy ({b.dispensedRx.length})</div>
          {b.dispensedRx.length === 0 ? <p className="text-xs text-gray-500 mt-2">No drug has been dispensed at pharmacy yet. Dispensed drugs will appear here automatically when pharmacy dispenses.</p> : (
            <div className="overflow-x-auto mt-3 border rounded-xl"><table className="w-full text-[11px] min-w-[700px]"><thead className="bg-[#ECFDF5]"><tr><th className="text-left p-2">Drug</th><th className="text-left p-2">Type</th><th className="text-left p-2">Total Qty Given</th><th className="text-left p-2">Dispensed At</th><th className="text-left p-2">Status</th></tr></thead><tbody>{b.dispensedRx.map((it: any) => (<tr key={it.id} className="border-t"><td className="p-2 font-bold">{cleanMed(it.drug_description)}</td><td className="p-2">{it.type}</td><td className="p-2 font-black">{it.total_qty}</td><td className="p-2">{it.dispensed_at ? new Date(it.dispensed_at).toLocaleString() : "—"}</td><td className="p-2"><span className="bg-[#059669] text-white px-2 py-0.5 rounded-full font-bold text-[10px]">✓ DISPENSED</span></td></tr>))}</tbody></table></div>
          )}
          <div className="mt-2 text-xs text-gray-500">Not dispensed yet: <b>{b.itemsRx.length - b.dispensedRx.length}</b> drug(s) still pending at pharmacy.</div>
        </div>
        <div className="bg-white rounded-xl p-4 border border-[#E2E8F0] mt-3">
          <div className="font-bold">🧾 Invoices</div>
          {selectedInvoices.length === 0 && <p className="text-xs text-gray-500 mt-2">No invoice yet.</p>}
          {selectedInvoices.map((inv: any) => (<div key={inv.id} className="flex justify-between border rounded-xl p-3 text-xs bg-[#F8FAFC] mt-2"><span>Invoice {String(inv.id).slice(0, 8)}</span><span><b>{naira(inv.total_kobo)}</b> • Paid {naira(inv.amount_paid_kobo)} • {inv.status}</span></div>))}
        </div>
        <div className="bg-[#0F766E] rounded-xl p-4 mt-3 text-white">
          <div className="font-bold">📣 Notify Treatment Captured to HMO — ONE button (duplicate removed)</div>
          {isTreatCaptured ? (
            <div className="mt-2 bg-white text-slate-800 rounded-xl p-3 text-xs"><div>✓ <b>Treatment CAPTURED</b> on {new Date(treatCap?.capturedAt || "").toLocaleString()}</div><div className="mt-1">Notified to HMO: <b>{treatCap?.hmoName}</b> {treatCap?.notifiedAt ? `on ${new Date(treatCap.notifiedAt).toLocaleString()}` : ""}</div><div className="mt-1">Patient: {treatCap?.patientName} • {b.payer.toUpperCase()} ID: {treatCap?.enrolleeId}</div><div className="flex gap-2 mt-3"><button onClick={() => setTab("treatments")} className="bg-[#0056D2] text-white px-4 py-2 rounded-full font-bold">View in Captured Treatments →</button><button onClick={() => unCaptureTreatment(b.encId)} className="bg-white border px-4 py-2 rounded-full font-bold">Undo Capture</button></div></div>
          ) : (
            <div className="mt-2"><p className="text-xs opacity-90">Click below to mark this full treatment as captured and notify the patient HMO. This also syncs to Captured Bills, so Claims sees it.</p><div className="flex flex-wrap gap-2 mt-3"><button disabled={busy === ("cap-" + b.encId)} onClick={() => captureTreatment(b)} className="bg-white text-[#0F766E] px-5 py-2.5 rounded-full text-xs font-black">✓ NOTIFY TREATMENT CAPTURED TO {String(b.pat?.hmo_name || b.pat?.hmo_provider || b.payer).toUpperCase()}</button></div><p className="text-[11px] mt-2 opacity-80">HMO to notify: {b.pat?.hmo_name || b.pat?.hmo_provider || (b.payer === "nhis" ? "NHIS / NHIA" : "HMO")}</p></div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="nhis-premium w-full min-h-screen bg-[#F0FDF9] p-2 sm:p-3"><style>{NHIS_PREMIUM_CSS}</style>
      {/* ONE header — duplicates removed. All navigation lives in the ONE tab bar below. */}
      <div className="nhis-header flex flex-wrap justify-between gap-2 items-center bg-[#0F2A44] text-white rounded-xl px-4 py-3 shadow-md">
        <div><div className="nhis-title font-black text-lg leading-none">🏥 NHIS Desk</div><div className="nhis-subtitle text-[11px] text-white/80 mt-1">Front Desk • Vetting • Eligibility • Claims • Copay — one desk, one flow</div></div>
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => setTab("register")} className="text-xs bg-[#059669] text-white rounded-full px-4 py-2 font-black">➕ Register Patient</button>
          <button onClick={() => navigate({ to: "/hospital-billing" })} className="text-xs bg-[#7C3AED] text-white rounded-full px-4 py-2 font-black">→ Billing Dashboard</button>
          <button onClick={load} className="text-xs bg-[#EA580C] text-white rounded-full px-4 py-2 font-black">↻ Refresh</button>
        </div>
      </div>
      <div className="nhis-tabbar flex gap-2 mt-3 overflow-x-auto pb-1">
        {tabs.map(([id, label]) => (<button key={id} onClick={() => setTab(id)} style={{ backgroundColor: tab === id ? (TAB_COLORS[id] || "#0056D2") : "#FFFFFF", color: tab === id ? "#FFFFFF" : (TAB_COLORS[id] || "#0F2A44"), borderColor: TAB_COLORS[id] || "#E2E8F0", borderWidth: 2, ["--nhis-bg"]: tab === id ? (TAB_COLORS[id] || "#0056D2") : "#FFFFFF", ["--nhis-fg"]: tab === id ? "#FFFFFF" : (TAB_COLORS[id] || "#0F2A44"), ["--nhis-bd"]: TAB_COLORS[id] || "#E2E8F0" } as any} className="nhis-dyn shrink-0 px-4 py-2 rounded-full text-xs font-black border">{label}</button>))}
      </div>
      <div className="grid grid-cols-2 xl:grid-cols-5 gap-3 mt-3">
        {[["⏳ Pending Vetting", `${pendingAll.length}`, "#D97706"], ["💊 Pharmacy", `${counts.PHARMACY}`, "#EA580C"], ["🧪 Lab", `${counts.LAB}`, "#7C3AED"], ["📻 Radiology", `${counts.RADIOLOGY}`, "#0F766E"], ["📋 Treatments Captured", `${treatCapturedCount} / ${treatmentsAll.length}`, "#059669"]].map(([l, v, c]) => (<button key={l} onClick={() => setTab(l.includes("Pharmacy") || l.includes("Lab") || l.includes("Radiology") || l.includes("Pending") ? "vetting" : "treatments")} className="nhis-dyn nhis-stat text-left rounded-xl p-4 shadow-sm text-white" style={{ backgroundColor: c, ["--nhis-bg"]: c, ["--nhis-fg"]: "#FFFFFF" } as any}><div className="nhis-stat-label text-xs text-white/85 font-bold">{l}</div><div className="nhis-stat-value font-black text-xl mt-1">{v}</div><div className="text-[11px] text-white/80 mt-1">Tap to open →</div></button>))}
      </div>
      <div className="flex gap-1.5 mt-3 overflow-x-auto pb-1 text-[11px] font-black">
        {[["1 Front Desk", "frontdesk", "#0F766E"], ["2 Eligibility", "eligibility", "#CA8A04"], ["3 Vitals", "", "#0891B2"], ["4 Doctor", "", "#0056D2"], ["5 Vetting (bulk)", "vetting", "#D97706"], ["6 Pharmacy / Lab / Scan", "", "#7C3AED"], ["7 Copay Cashier", "copay", "#EA580C"], ["8 Capture", "treatments", "#059669"], ["9 Claims", "workflow", "#DB2777"]].map(([label, target, color]: any) => (
          <button key={label} onClick={() => { if (label.startsWith("3")) navigate({ to: "/hospital-nurse-dashboard" as never }); else if (label.startsWith("4")) navigate({ to: "/hospital-doctor-dashboard" as never }); else if (label.startsWith("6")) setTab("workflow"); else setTab(target); }} style={{ backgroundColor: color, ["--nhis-bg"]: color, ["--nhis-fg"]: "#FFFFFF" } as any} className="nhis-dyn shrink-0 text-white px-3 py-2.5 rounded-full">{label} →</button>
        ))}
      </div>
      {loading && <div className="bg-white rounded-xl p-3 border border-[#E2E8F0] mt-3 text-xs font-bold">Loading NHIS Desk…</div>}
      <div className="nhis-content bg-white rounded-xl p-4 border border-[#E2E8F0] mt-3">
        {tab === "frontdesk" && (
          <div>
            <div className="font-bold text-[#0F2A44]">🏥 NHIS Front Desk</div>
            <div className="flex flex-wrap gap-2 mt-3">
              <input value={frontDeskSearch} onChange={e => { setFrontDeskSearch(e.target.value); setFrontDeskSelectedPatId(null); }} placeholder="Search by Name / MRN / NHIS ID / HMO Enrollee / Phone..." className="nhis-in-3 flex-1 min-w-[200px] border rounded-full px-4 py-2.5 text-xs" />
              <button onClick={() => setTab("register")} className="bg-[#059669] text-white px-5 py-2.5 rounded-full text-xs font-bold">➕ Register New Patient</button>
              <button onClick={() => setTab("vetting")} className="bg-[#0056D2] text-white px-5 py-2.5 rounded-full text-xs font-bold">🔍 Vetting Queue ({pendingAll.length})</button>
            </div>
            <div className="flex gap-1 mt-2 flex-wrap text-xs">
              {(["principals", "dependants", "all"] as const).map(v => (<button key={v} onClick={() => setFrontDeskView(v)} className={`px-3 py-1.5 rounded-full font-bold border ${frontDeskView === v ? "bg-[#0056D2] text-white" : "bg-white"}`}>{v === "principals" ? "👤 Principals Only" : v === "dependants" ? "👶 Dependants Only" : "👥 All"}</button>))}
            </div>
            <div className="grid md:grid-cols-2 gap-3 mt-3">
              <div className="border rounded-xl p-3 bg-[#F8FAFC]">
                <div className="font-bold text-xs">👥 {frontDeskView === "principals" ? "Principals" : frontDeskView === "dependants" ? "Dependants" : "All"} ({frontDeskPatients.length})</div>
                <div className="space-y-1 mt-2 max-h-[400px] overflow-y-auto">
                  {frontDeskPatients.map((p: any) => {
                    const over = isOverAgeDependant(p); const depCount = getDepCount(p.id);
                    return (<div key={p.id || p.mrn} className={`flex gap-1 items-center border rounded-lg p-1 bg-white ${frontDeskSelectedPatId === (p.id || p.mrn) ? "border-[#0056D2] ring-2 ring-blue-200" : ""} ${over ? "border-red-300 bg-red-50" : ""}`}><button onClick={() => setFrontDeskSelectedPatId(p.id || p.mrn)} className="flex-1 text-left p-1 text-xs hover:bg-blue-50"><b>{p.full_name}</b> {p.is_dependant ? <span className="text-[10px] bg-amber-100 px-1 rounded font-bold">DEPENDANT</span> : <span className="text-[10px] bg-blue-100 px-1 rounded font-bold">PRINCIPAL</span>} {over ? <span className="text-[10px] bg-red-600 text-white px-1 rounded font-bold">⛔ {overAgeLabel(p)}</span> : null}<span className="text-gray-500"> • MRN {p.mrn} • {p.nhis_id ? `NHIS ${p.nhis_id}` : `HMO ${p.hmo_name || p.hmo_provider || ""}`}</span><br /><span className="text-gray-500">{p.phone || "No phone"}{p.next_of_kin_name ? ` • NOK: ${p.next_of_kin_name}` : ""}{!p.is_dependant && depCount > 0 ? ` • ${depCount} dependant(s)` : ""}{getAge(p.date_of_birth) !== null ? ` • ${getAge(p.date_of_birth)} yrs` : ""}</span></button><button onClick={() => setFrontDeskSelectedPatId(p.id || p.mrn)} className="shrink-0 bg-[#0056D2] text-white px-3 py-1.5 rounded-lg text-[11px] font-bold">Select →</button></div>);
                  })}
                  {frontDeskPatients.length === 0 && <p className="text-xs text-gray-500 bg-white border rounded-lg p-2">No patient waiting. All selected patients have been sent to Vitals.</p>}
                </div>
              </div>
              <div className="border rounded-xl p-3 bg-[#EFF6FF]">
                <div className="font-bold text-xs">✅ Eligibility — {frontDeskSelectedPat ? frontDeskSelectedPat.full_name : "Select a patient on the left"}</div>
                {!frontDeskSelectedPat && <p className="text-xs text-gray-500 mt-2 bg-white border rounded-lg p-2">Click Select on a patient to see them + their dependants. For full verification, use the standalone ✅ Eligibility page.</p>}
                {frontDeskSelectedPat && frontDeskPrincipal && (
                  <div className="text-xs mt-2 space-y-2">
                    <div className="bg-white border rounded-lg p-3"><div className="font-bold">👤 Principal</div><div className="flex justify-between gap-2 items-center mt-1"><div><b>{frontDeskPrincipal.full_name}</b> <span className="text-[10px] bg-blue-100 px-1 rounded font-bold">PRINCIPAL</span><br /><span className="text-gray-500">MRN {frontDeskPrincipal.mrn} • {getAge(frontDeskPrincipal.date_of_birth) ?? "—"} yrs • {frontDeskPrincipal.nhis_id ? `NHIS ${frontDeskPrincipal.nhis_id}` : `HMO ${frontDeskPrincipal.hmo_name || ""} • ${frontDeskPrincipal.hmo_enrollee_id || ""}`}</span><br /><span className="text-gray-500">NOK: {frontDeskPrincipal.next_of_kin_name || "—"}</span></div><button disabled={vitalsBusy === frontDeskPrincipal.id || isSentToVitals(frontDeskPrincipal.id)} onClick={() => sendToVitals(frontDeskPrincipal)} className="shrink-0 bg-[#0F766E] text-white px-3 py-2 rounded-lg font-bold">🩺 {vitalsBusy === frontDeskPrincipal.id ? "Sending..." : "Send to Vitals"}</button></div><div className="mt-1"><span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${frontDeskSelectedPayer === "nhis" ? "bg-[#059669] text-white" : "bg-[#7C3AED] text-white"}`}>{frontDeskSelectedPayer.toUpperCase()}</span> <span className="text-emerald-700 font-bold">✓ ELIGIBLE</span> <button onClick={() => { setEligSelectedPatId(frontDeskPrincipal.id); setTab("eligibility"); }} className="ml-2 bg-[#D97706] text-white px-2 py-1 rounded-full font-bold">Verify in Eligibility →</button></div></div>
                    <div className="bg-white border rounded-lg p-3"><div className="font-bold">👶 Dependants ({frontDeskDependants.length})</div>{frontDeskDependants.length === 0 && <p className="text-gray-500 mt-1">No dependants remaining. All dependants have been sent to Vitals or none registered.</p>}<div className="space-y-2 mt-2">{frontDeskDependants.map((person: any) => { const over = isOverAgeDependant(person); return (<div key={person.id} className={`flex justify-between gap-2 items-center border rounded-lg p-2 ${over ? "border-red-300 bg-red-50" : ""}`}><div><b>{person.full_name}</b> <span className="text-[10px] bg-amber-100 px-1 rounded font-bold">{person.relationship_to_principal || "Dependant"}</span> {over ? <span className="text-[10px] bg-red-600 text-white px-1 rounded font-bold">⛔ {overAgeLabel(person)}</span> : null}<br /><span className="text-gray-500">MRN {person.mrn} • {getAge(person.date_of_birth) ?? "—"} yrs • DOB {person.date_of_birth || "—"}</span><br /><span className="font-bold text-purple-700">NHIS / HMO ID (this dependant): {person.nhis_id || person.hmo_enrollee_id || "— (uses Principal's)"}</span></div><button disabled={vitalsBusy === person.id || over} onClick={() => sendToVitals(person)} className={`shrink-0 px-3 py-2 rounded-lg font-bold text-white ${over ? "bg-gray-400" : "bg-[#0F766E]"}`}>🩺 {over ? "BLOCKED" : vitalsBusy === person.id ? "Sending..." : "Send to Vitals"}</button></div>); })}</div></div>
                  </div>
                )}
              </div>
            </div>
            <div className="mt-3 border rounded-xl p-3"><div className="font-bold text-xs">📅 Today's Arrivals — {todayStr} ({todaysArrivals.length})</div>{todaysArrivals.length === 0 && <p className="text-xs text-gray-500 mt-2">No arrivals yet today.</p>}<div className="grid md:grid-cols-2 gap-2 mt-2">{todaysArrivals.map((b: any) => (<button key={b.encId} onClick={() => setSelectedEncounterId(b.encId)} className="text-left border rounded-lg p-2 bg-white text-xs hover:bg-blue-50"><b>{b.pat?.full_name}</b> <span className="text-gray-500">• {b.payer.toUpperCase()} • {b.count} order(s)</span><br /><span className="text-blue-700 font-bold">🩺 {b.enc?.diagnosis || b.enc?.chief_complaint || "No diagnosis"}</span></button>))}</div></div>
          </div>
        )}
        {tab === "vetting" && (
          <div>
            <div className="flex justify-between items-center flex-wrap gap-2"><div className="font-bold text-[#0F2A44]">🔍 Vetting — Approve Before Service</div><div className="flex gap-1">{["ALL", "PHARMACY", "LAB", "RADIOLOGY"].map(d => (<button key={d} onClick={() => setFilterDept(d)} className={`px-3 py-1.5 rounded-full text-xs font-bold border ${filterDept === d ? "bg-[#0056D2] text-white" : "bg-white"}`}>{d}</button>))}</div></div>
            <div className="bg-[#FFFBEB] border-2 border-[#F59E0B] rounded-xl p-3 mt-3">
              <div className="flex justify-between gap-2 flex-wrap items-center">
                <div className="font-black text-[#92400E] text-sm">👥 BULK VETTING — Patient name first, click name to reveal services ({bulkGroups.length} patient(s))</div>
                <input value={bulkSearch} onChange={e => setBulkSearch(e.target.value)} placeholder="Search name / MRN / diagnosis..." className="nhis-in-4 border rounded-full px-3 py-1.5 text-xs bg-white min-w-[200px]" />
              </div>
              <p className="text-[11px] text-gray-600 mt-1">Doctor sends the patient here first. Diagnosis comes with the request. Approve sends drugs to Pharmacy, tests to Lab, scans to Radiology — never back to Doctor. NHIS copay is 10% of drugs only.</p>
              <div className="space-y-2 mt-2">
                {bulkGroups.map((g: any) => {
                  const open = expandedBulkId === g.encId;
                  const nPharm = g.items.filter((r: any) => r._dept === "PHARMACY").length;
                  const nLab = g.items.filter((r: any) => r._dept === "LAB").length;
                  const nRadio = g.items.filter((r: any) => r._dept === "RADIOLOGY").length;
                  return (
                    <div key={g.encId} className="bg-white border-2 border-[#FDE68A] rounded-xl overflow-hidden">
                      <button onClick={() => setExpandedBulkId(open ? null : g.encId)} className="w-full text-left p-3 flex justify-between gap-2 flex-wrap items-center hover:bg-[#FFFBEB]">
                        <span>
                          <span className="font-black text-[#0F2A44] text-sm">{g.pat?.full_name || "Patient"}</span>
                          <span className={`ml-2 px-2 py-0.5 rounded-full text-[10px] font-black text-white ${g.payer === "nhis" ? "bg-[#059669]" : "bg-[#7C3AED]"}`}>{String(g.payer).toUpperCase()}</span>
                          {isOverAgeDependant(g.pat) ? <span className="ml-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-[#DC2626] text-white">⛔ {overAgeLabel(g.pat)}</span> : null}
                          <span className="block text-[11px] text-gray-500 mt-0.5">MRN {g.pat?.mrn || "—"} • {g.payer === "nhis" ? "NHIS ID " + (g.pat?.nhis_id || "—") : "Enrollee " + (g.pat?.hmo_enrollee_id || "—")} • {g.pat?.hmo_name || g.pat?.hmo_provider || ""}</span>
                          <span className="block text-[11px] font-bold text-[#0056D2] mt-0.5">🩺 Diagnosis: {g.enc?.diagnosis || cleanChiefComplaint(g.enc?.chief_complaint) || "— (doctor diagnosis not saved on this visit)"}</span>
                        </span>
                        <span className="flex gap-1 text-[10px] font-black">
                          {nPharm > 0 && <span className="bg-[#EA580C] text-white px-2 py-1 rounded-full">💊 {nPharm} Pharmacy</span>}
                          {nLab > 0 && <span className="bg-[#7C3AED] text-white px-2 py-1 rounded-full">🧪 {nLab} Lab</span>}
                          {nRadio > 0 && <span className="bg-[#0F766E] text-white px-2 py-1 rounded-full">📻 {nRadio} Radiology</span>}
                          <span className="bg-[#0F2A44] text-white px-2 py-1 rounded-full">{open ? "▲ Hide" : "▼ Show services"}</span>
                        </span>
                      </button>
                      {open && (
                        <div className="border-t bg-[#F8FAFC] p-3 space-y-2">
                          {g.items.map((r: any) => (
                            <div key={r._kind + r.id} className="flex justify-between gap-2 bg-white border rounded-lg p-2 text-xs items-center">
                              <span><span className={`px-2 py-0.5 rounded-full text-[10px] font-black text-white ${r._dept === "PHARMACY" ? "bg-[#EA580C]" : r._dept === "RADIOLOGY" ? "bg-[#0F766E]" : "bg-[#7C3AED]"}`}>{r._dept}</span> <b className="ml-1">{cleanMed(r._service || "")}</b></span>
                              <span className="flex gap-1 shrink-0">
                                <button disabled={busy === r.id} onClick={() => r._kind === "PHARMACY" ? approveRx(r) : approveDiag(r)} className="bg-[#059669] text-white px-3 py-1.5 rounded-lg font-black">✓ Approve</button>
                                <button disabled={busy === r.id} onClick={() => r._kind === "PHARMACY" ? rejectRx(r) : rejectDiag(r)} className="bg-[#DC2626] text-white px-3 py-1.5 rounded-lg font-black">✕ Reject</button>
                              </span>
                            </div>
                          ))}
                          <div className="flex gap-2 flex-wrap">
                            <button disabled={extraBusy === ("bulk-" + g.encId)} onClick={() => approveBulkGroup(g)} className="bg-[#059669] text-white px-5 py-2.5 rounded-full text-xs font-black">{extraBusy === ("bulk-" + g.encId) ? "APPROVING..." : "✓ APPROVE ALL " + g.items.length + " → DEPARTMENTS"}</button>
                            <button onClick={() => setSelectedEncounterId(g.encId)} className="bg-[#0056D2] text-white px-5 py-2.5 rounded-full text-xs font-black">Open Full Patient Page →</button>
                            <button onClick={() => setTab("tariff")} className="bg-[#65A30D] text-white px-5 py-2.5 rounded-full text-xs font-black">🏷️ Check Tariff First</button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
                {bulkGroups.length === 0 && <p className="text-xs text-gray-500 bg-white border rounded-lg p-2">No patient waiting for vetting in this filter.</p>}
              </div>
            </div>
            <div className="font-black text-[#0F2A44] text-xs mt-4">All pending items — original list, kept:</div>
            {filtered.length === 0 && !loading && <p className="text-xs text-gray-500 mt-3 bg-[#EFF6FF] border rounded-xl p-3">✓ Nothing pending.</p>}
            {filtered.map((r: any) => { const enc = encMap[r.encounter_id]; const pat = r._patient || enc?.patient; const payer = getPayer(r, pat); return (<div key={r._kind + r.id} className="flex justify-between gap-2 border rounded-xl p-3 mt-2 text-xs bg-[#FFFBEB]"><div><span className="font-bold bg-white border px-2 py-0.5 rounded-full">{r._dept}</span> <b>{pat?.full_name || "Patient"}</b> — {pat?.mrn || ""} <span className={`ml-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${payer === "nhis" ? "bg-[#D1FAE5] text-[#065F46]" : "bg-[#EDE9FE] text-[#5B21B6]"}`}>{payer === "nhis" ? "NHIS" : "HMO"}</span>{isOverAgeDependant(pat) ? <span className="ml-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-600 text-white">⛔ {overAgeLabel(pat)}</span> : null}<br /><span>{r._service}</span></div><div className="flex gap-2 items-start"><button disabled={busy === r.id} onClick={() => r._kind === "PHARMACY" ? approveRx(r) : approveDiag(r)} className="bg-[#0F766E] text-white px-3 py-1.5 rounded-lg font-bold">✓ Approve → {r._dept === "PHARMACY" ? "Pharmacy" : r._dept === "RADIOLOGY" ? "Radiology" : "Lab"}</button><button disabled={busy === r.id} onClick={() => r._kind === "PHARMACY" ? rejectRx(r) : rejectDiag(r)} className="bg-[#DC2626] text-white px-3 py-1.5 rounded-lg font-bold">✕ Reject</button></div></div>); })}
          </div>
        )}
        {tab === "dashboard" && (
          <div>
            <div className="font-bold text-[#0F2A44]">NHIS Desk Dashboard</div>
            <p className="text-xs text-gray-500 mt-1">Pending: {pendingAll.length} • Pharmacy: {counts.PHARMACY} • Lab: {counts.LAB} • Radiology: {counts.RADIOLOGY} • Batches: {batches.length} • Captured Treatments: {treatCapturedCount} / {treatmentsAll.length} • Uncaptured: {treatUncapturedCount}</p>
            <div className="grid md:grid-cols-3 gap-3 mt-3 text-xs">
              <button onClick={() => setTab("vetting")} className="text-left bg-[#D97706] text-white border border-[#FDE68A] rounded-xl p-4"><div className="font-black">⏳ Needs Your Action</div><div className="mt-1">{pendingAll.length} item(s) waiting for vetting. Approve to send to Pharmacy / Lab / Radiology.</div><div className="font-bold text-[#0056D2] mt-2">Open Vetting →</div></button>
              <button onClick={() => setTab("treatments")} className="text-left bg-[#059669] text-white border border-[#A7F3D0] rounded-xl p-4"><div className="font-black">📋 Capture Treatments</div><div className="mt-1">{treatUncapturedCount} uncaptured. Capture + notify HMO so Claims can bill.</div><div className="font-bold text-[#0056D2] mt-2">Open Treatments →</div></button>
              <button onClick={() => setTab("copay")} className="text-left bg-[#0056D2] text-white border border-[#BFDBFE] rounded-xl p-4"><div className="font-black">💳 Copay Today</div><div className="mt-1">Patient copay due (NHIS 10% drugs): <b>{naira(copayTotals.copay)}</b></div><div className="font-bold text-[#0056D2] mt-2">Open Copay →</div></button>
            </div>
            <div className="flex gap-2 mt-3 flex-wrap">
              <button onClick={() => setTab("frontdesk")} className="bg-[#0056D2] text-white px-4 py-2 rounded-lg text-xs font-bold">🏥 Front Desk →</button>
              <button onClick={() => setTab("eligibility")} className="bg-[#D97706] text-white px-4 py-2 rounded-lg text-xs font-bold">✅ Eligibility →</button>
              <button onClick={() => setTab("patients")} className="bg-white border px-4 py-2 rounded-lg text-xs font-bold">👥 Patients →</button>
              <button onClick={() => setTab("register")} className="bg-white border px-4 py-2 rounded-lg text-xs font-bold">➕ Register →</button>
              <button onClick={() => setTab("reports")} className="bg-white border px-4 py-2 rounded-lg text-xs font-bold">📈 Reports →</button>
            </div>
          </div>
        )}

        {tab === "patients" && (
          <div>
            <div className="font-bold text-[#0F2A44]">👥 NHIS / HMO Patients — One Batch Per Visit</div>
            {DateFilterBar}
            <div className="flex flex-wrap gap-2 mt-3">
              <input value={searchText} onChange={e => setSearchText(e.target.value)} placeholder="Search patient, MRN, NHIS ID..." className="nhis-in-5 flex-1 min-w-[200px] border rounded-full px-4 py-2 text-xs" />
              <div className="flex gap-1">{(["ALL", "NHIS", "HMO"] as const).map(pp => (<button key={pp} onClick={() => setPayerFilter(pp)} className={`px-3 py-2 rounded-full text-xs font-bold border ${payerFilter === pp ? "bg-[#0056D2] text-white" : "bg-white"}`}>{pp}</button>))}</div>
            </div>
            <div className="text-xs text-gray-500 mt-2">Showing <b>{batches.length}</b> visits</div>
            {batches.length === 0 && !loading && <p className="text-xs text-gray-500 mt-3 bg-[#EFF6FF] border rounded-xl p-3">No NHIS/HMO patients found.</p>}
            <div className="grid md:grid-cols-2 gap-3 mt-3">{batches.map((b: any) => (<button key={b.encId} onClick={() => setSelectedEncounterId(b.encId)} className="text-left bg-white rounded-2xl border-2 p-4 hover:border-[#0056D2] flex justify-between gap-3 items-center"><div><div className="font-black">{b.pat?.full_name || "Patient"}{isOverAgeDependant(b.pat) ? <span className="ml-2 text-[10px] bg-red-600 text-white px-2 py-0.5 rounded-full">⛔ {overAgeLabel(b.pat)}</span> : null}</div><div className="text-xs text-gray-500">MRN: {b.pat?.mrn || "—"} • {b.payer.toUpperCase()} • {b.count} order(s) • Full {naira(b.total)} • Copay {naira(b.due)}</div><div className="text-xs text-blue-700 font-bold mt-0.5">🩺 {b.enc?.diagnosis || b.enc?.chief_complaint || "No diagnosis"}</div></div><span className="text-xs font-black text-white bg-[#0056D2] px-3 py-1.5 rounded-full">OPEN →</span></button>))}</div>
          </div>
        )}
        {tab === "treatments" && (
          <div>
            <div className="flex justify-between items-center flex-wrap gap-2"><div className="font-bold text-[#0F2A44]">📋 Captured Treatments — All NHIS / HMO Patients Seen by Doctor</div><span className="text-xs bg-[#D1FAE5] text-[#065F46] px-3 py-1 rounded-full font-bold">{treatCapturedCount} CAPTURED • {treatUncapturedCount} UNCATURED • Total {treatmentsAll.length}</span></div>
            <p className="text-xs text-gray-500 mt-1">Every NHIS/HMO patient seen by doctor drops here with full diagnosis, full drug table, procedures and pharmacy dispensed drugs. Click a patient name to open the full page. Then click Notify Treatment Captured.</p>
            {DateFilterBar}
            <div className="flex flex-wrap gap-2 mt-3">
              <input value={treatSearch} onChange={e => setTreatSearch(e.target.value)} placeholder="Filter by patient name, MRN, NHIS / HMO ID, diagnosis..." className="nhis-in-6 flex-1 min-w-[200px] border rounded-full px-4 py-2 text-xs" />
              <div className="flex gap-1">{(["ALL", "NHIS", "HMO"] as const).map(x => (<button key={x} onClick={() => setTreatPayer(x)} className={`px-3 py-2 rounded-full text-xs font-bold border ${treatPayer === x ? "bg-[#0056D2] text-white" : "bg-white"}`}>{x === "ALL" ? "Fetch All" : `Fetch ${x} Only`}</button>))}</div>
              <div className="flex gap-1">{(["ALL", "CAPTURED", "UNCAPTURED"] as const).map(x => (<button key={x} onClick={() => setTreatCapture(x)} className={`px-3 py-2 rounded-full text-xs font-bold border ${treatCapture === x ? (x === "CAPTURED" ? "bg-[#059669] text-white" : x === "UNCAPTURED" ? "bg-[#D97706] text-white" : "bg-[#0056D2] text-white") : "bg-white"}`}>{x === "ALL" ? "All" : x === "CAPTURED" ? "✓ Captured" : "● Uncaptured"}</button>))}</div>
              <button onClick={() => exportCsv(`nhis-treatments-${todayStr}.csv`, treatmentsFiltered.map((b: any) => [b.pat?.full_name || "", b.pat?.mrn || "", b.payer, b.pat?.hmo_name || "", b.enc?.diagnosis || "", b.itemsRx.length, b.itemsDiag.length, b.dispensed, isTreatmentCaptured(b.encId) ? "CAPTURED" : "UNCAPTURED", fmtDateOnly(b.created_at)]), ["Patient", "MRN", "Payer", "HMO", "Diagnosis", "Drugs", "Procedures", "Dispensed", "Status", "Date"])} className="bg-[#0F2A44] text-white px-4 py-2 rounded-full text-xs font-bold">⬇ Export CSV</button>
            </div>
            {treatHmo && <div className="mt-3 bg-[#FFFBEB] border border-[#FDE68A] rounded-xl p-2 text-xs flex justify-between gap-2"><span>Filtering Treatments by <b>{treatHmo}</b></span><button onClick={() => setTreatHmo("")} className="bg-white border px-3 py-1 rounded-full font-bold">✕ Clear HMO Filter</button></div>}
            <div className="flex justify-between items-center mt-3 text-xs text-gray-500"><span>Showing <b>{treatmentsFiltered.length}</b> patient(s) • Page <b>{treatPageSafe} / {treatTotalPages}</b> • 20 per page</span></div>
            {treatPageRows.length === 0 && !loading && <p className="text-xs text-gray-500 mt-3 bg-[#EFF6FF] border rounded-xl p-3">No treatments found for this filter / date. Try Date Filter OFF or Fetch All.</p>}
            <div className="overflow-x-auto border rounded-xl mt-3">
              <table className="w-full text-xs min-w-[900px]"><thead className="bg-[#F1F5F9]"><tr><th className="text-left p-2">#</th><th className="text-left p-2">Patient Name</th><th className="text-left p-2">HMO / NHIS + ID</th><th className="text-left p-2">Diagnosis</th><th className="text-left p-2">Drugs</th><th className="text-left p-2">Procedures</th><th className="text-left p-2">Dispensed</th><th className="text-left p-2">Status</th><th className="text-left p-2">Date</th><th className="text-left p-2"></th></tr></thead>
                <tbody>{treatPageRows.map((b: any, idx: number) => { const cap = getCapturedTreatment(b.encId); const n = (treatPageSafe - 1) * TREAT_PAGE_SIZE + idx + 1; return (<tr key={b.encId} className="border-t hover:bg-blue-50"><td className="p-2">{n}</td><td className="p-2"><button onClick={() => setSelectedEncounterId(b.encId)} className="font-black text-[#0056D2] text-left hover:underline">{b.pat?.full_name || "Patient"}</button><div className="text-gray-500">MRN: {b.pat?.mrn || "—"} {b.pat?.is_dependant ? "• Dependant" : "• Principal"}</div></td><td className="p-2"><span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${b.payer === "nhis" ? "bg-[#D1FAE5] text-[#065F46]" : "bg-[#EDE9FE] text-[#5B21B6]"}`}>{b.payer.toUpperCase()}</span><div className="mt-1 font-bold">{b.payer === "nhis" ? (b.pat?.nhis_id || "—") : (b.pat?.hmo_enrollee_id || b.pat?.nhis_id || "—")}</div><div className="text-gray-500">{b.pat?.hmo_name || b.pat?.hmo_provider || "—"}</div></td><td className="p-2 max-w-[220px]">{b.enc?.diagnosis || b.enc?.chief_complaint || "—"}</td><td className="p-2">{b.itemsRx.length} drug(s)</td><td className="p-2">{b.itemsDiag.length} procedure(s)</td><td className="p-2"><span className="font-bold text-emerald-700">{b.dispensed} / {b.itemsRx.length}</span> dispensed</td><td className="p-2">{cap ? <span className="bg-[#059669] text-white px-2 py-0.5 rounded-full font-bold text-[10px]">✓ CAPTURED</span> : <span className="bg-[#FEF3C7] text-[#92400E] px-2 py-0.5 rounded-full font-bold text-[10px]">● UNCATURED</span>}</td><td className="p-2">{b.created_at ? new Date(b.created_at).toLocaleDateString() : "—"}</td><td className="p-2"><div className="flex gap-1"><button onClick={() => setSelectedEncounterId(b.encId)} className="bg-[#0056D2] text-white px-3 py-1.5 rounded-lg font-bold">Open Full →</button>{!cap && <button onClick={() => captureTreatment(b)} className="bg-[#059669] text-white px-3 py-1.5 rounded-lg font-bold">✓ Capture & Notify</button>}</div></td></tr>); })}</tbody></table>
            </div>
            <div className="flex justify-between items-center mt-3 flex-wrap gap-2">
              <button disabled={treatPageSafe <= 1} onClick={() => setTreatPage(treatPageSafe - 1)} className="bg-white border px-4 py-2 rounded-full text-xs font-bold disabled:opacity-50">← Prev</button>
              <div className="flex gap-1 flex-wrap">{Array.from({ length: treatTotalPages }, (_, i) => i + 1).slice(Math.max(0, treatPageSafe - 3), Math.min(treatTotalPages, treatPageSafe + 2)).map(n => (<button key={n} onClick={() => setTreatPage(n)} className={`px-3 py-1.5 rounded-full text-xs font-bold border ${n === treatPageSafe ? "bg-[#0056D2] text-white" : "bg-white"}`}>{n}</button>))}</div>
              <button disabled={treatPageSafe >= treatTotalPages} onClick={() => setTreatPage(treatPageSafe + 1)} className="bg-white border px-4 py-2 rounded-full text-xs font-bold disabled:opacity-50">Next →</button>
            </div>
          </div>
        )}
        {tab === "history" && (
          <div>
            <div className="font-bold text-[#0F2A44]">📜 Approval History — Bulk Per Patient</div>
            {DateFilterBar}
            <div className="text-xs text-gray-500 mt-2"><b>{historyGrouped.length}</b> patients • <b>{history.length}</b> services</div>
            <div className="space-y-2 mt-3">
              {historyGrouped.map((g: any) => {
                const expanded = expandedHistoryId === g.encId; const captured = isCaptured(g.encId);
                return (<div key={g.encId} className="border rounded-xl bg-white overflow-hidden"><button onClick={() => setExpandedHistoryId(expanded ? null : g.encId)} className="w-full text-left flex justify-between gap-3 p-3 text-xs items-center"><div><div className="font-black">{g.pat?.full_name || "—"} {isOverAgeDependant(g.pat) ? <span className="text-[10px] bg-red-600 text-white px-1 rounded">⛔ {overAgeLabel(g.pat)}</span> : null}</div><div className="text-gray-500">MRN: {g.pat?.mrn || "—"} • {g.payer.toUpperCase()} • {new Date(g.created_at).toLocaleDateString()}</div></div><span className="text-[10px] font-black bg-blue-100 text-blue-800 px-2 py-1 rounded-full">{g.items.length} service(s)</span></button>{expanded && (<div className="border-t bg-[#F8FAFC] p-3 text-xs space-y-2">{g.items.map((h: any) => (<div key={h.id} className="flex justify-between gap-2 bg-white border rounded-lg p-2"><span>{h.kind === "PHARMACY" ? "💊" : "🧪"} <b>{cleanMed(h.label)}</b>{h.status === "APPROVED" || h.status === "DISPENSED" ? <span className="ml-2 text-[10px] bg-[#D1FAE5] text-[#065F46] px-2 py-0.5 rounded-full font-bold">→ {h.kind === "PHARMACY" ? "Pharmacy" : h.diag ? (deptForDiag(h.diag) === "RADIOLOGY" ? "Radiology" : "Lab") : "Lab"}</span> : null}</span><span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${h.status === "APPROVED" || h.status === "DISPENSED" ? "bg-[#059669] text-white" : "bg-[#DC2626] text-white"}`}>{h.status}</span></div>))}<div className="flex gap-2 flex-wrap"><button onClick={() => setSelectedEncounterId(g.encId)} className="bg-white border px-3 py-2 rounded-full font-bold">Open Full Patient Page →</button>{captured ? <button onClick={() => setTab("captured")} className="bg-[#059669] text-white px-4 py-2 rounded-full font-bold">✓ CAPTURED →</button> : <button onClick={() => { const batch = g.batch || batches.find((x: any) => x.encId === g.encId); if (batch) captureTreatment(batch); }} className="bg-[#0056D2] text-white px-4 py-2 rounded-full font-bold">🧾 CAPTURE TREATMENT</button>}</div></div>)}</div>);
              })}
            </div>
          </div>
        )}
        {tab === "captured" && (
          <div>
            <div className="font-bold text-[#0F2A44]">🧾 Captured Bills</div>
            {DateFilterBar}
            <div className="text-xs text-gray-500 mt-2"><b>{capturedFiltered.length}</b> captured • Total: <b>{naira(capturedFiltered.reduce((t: number, c: any) => t + c.total, 0))}</b> • For full treatment captures, see <button onClick={() => setTab("treatments")} className="text-[#0056D2] font-bold underline">Captured Treatments →</button></div>
            <div className="space-y-2 mt-3">{capturedFiltered.map((c: any) => (<div key={c.encId} className="flex justify-between gap-3 border-2 border-[#A7F3D0] bg-[#ECFDF5] rounded-xl p-3 text-xs"><div><div className="font-black">🧾 {c.patientName} <span className="text-[10px] bg-[#059669] text-white px-2 py-0.5 rounded-full">✓ CAPTURED</span></div><div className="text-gray-600">MRN: {c.mrn} • {c.payer.toUpperCase()} • Total {naira(c.total)}</div><div className="mt-1">{new Date(c.capturedAt).toLocaleString()}</div></div><button onClick={() => setSelectedEncounterId(c.encId)} className="bg-[#0056D2] text-white px-3 py-2 rounded-lg font-bold h-fit">Open Patient →</button></div>))}</div>
          </div>
        )}
        {tab === "register" && (
          <div>
            <div className="flex justify-between items-center flex-wrap gap-2"><div className="font-bold text-[#0F2A44]">➕ Register Patient — NHIS / HMO (Principal + Dependants)</div><button type="button" onClick={goFrontDesk} className="bg-[#0056D2] text-white px-5 py-2.5 rounded-full text-xs font-bold">🏥 ← Back to Front Desk</button></div><div className="text-xs mt-2 bg-[#ECFDF5] border border-[#A7F3D0] rounded-xl p-3">👶 <b>18-year rule = CHILD dependants only</b> (Child / Son / Daughter). <b>Spouse dependant has NO age limit</b> and can be registered at any age. &nbsp;•&nbsp; No authorization code is ever needed.</div>
            {regMsg && (<div className="text-xs mt-2 bg-[#ECFDF5] border border-[#A7F3D0] rounded-xl p-3"><div>{regMsg}</div>{lastRegisteredId && (<div className="flex gap-2 mt-2 flex-wrap"><button disabled={vitalsBusy === lastRegisteredId} onClick={async () => { const pat = (patMap as any)[lastRegisteredId] || { id: lastRegisteredId, full_name: regForm.full_name, payer_type: regForm.payer_type }; await sendToVitals(pat); }} className="bg-[#0F766E] text-white px-4 py-2 rounded-full font-bold">🩺 Send Principal to Vitals →</button><button onClick={() => { resetRegForm(); setRegMsg(""); setLastRegisteredId(null); }} className="bg-white border px-4 py-2 rounded-full font-bold">➕ Register Another</button><button onClick={goFrontDesk} className="bg-[#0056D2] text-white px-4 py-2 rounded-full font-bold">🏥 ← Back to Front Desk</button></div>)}</div>)}
            <div className="mt-3 bg-[#EFF6FF] border border-[#BFDBFE] rounded-xl p-3"><div className="font-bold text-xs">👤 PRINCIPAL — Main Enrollee</div><div className="grid md:grid-cols-3 gap-3 mt-3 text-xs"><label>Full Name *<input value={regForm.full_name} onChange={e => setRegForm({ ...regForm, full_name: e.target.value })} placeholder="e.g. Amina Musa" className="nhis-in-1 w-full mt-1 border rounded-lg px-3 py-2 bg-white" /></label><label>Payer *<select value={regForm.payer_type} onChange={e => setRegForm({ ...regForm, payer_type: e.target.value, nhis_id: e.target.value === "nhis" ? regForm.nhis_id : "", hmo_enrollee_id: e.target.value === "hmo" ? regForm.hmo_enrollee_id : "" })} className="nhis-sel-1 w-full mt-1 border rounded-lg px-3 py-2 bg-white"><option value="nhis">NHIS / NHIA</option><option value="hmo">HMO</option></select></label>{regForm.payer_type === "nhis" ? (<label>NHIS ID<input value={regForm.nhis_id} onChange={e => setRegForm({ ...regForm, nhis_id: e.target.value })} placeholder="e.g. 7464563-1" className="nhis-in-2 w-full mt-1 border rounded-lg px-3 py-2 bg-white" /></label>) : (<label>HMO Enrollee ID<input value={regForm.hmo_enrollee_id} onChange={e => setRegForm({ ...regForm, hmo_enrollee_id: e.target.value })} placeholder="e.g. HMO-789" className="nhis-in-3 w-full mt-1 border rounded-lg px-3 py-2 bg-white" /></label>)}<label>Name of HMO<input value={regForm.hmo_name} onChange={e => setRegForm({ ...regForm, hmo_name: e.target.value })} placeholder="e.g. MARINA HMO" className="nhis-in-4 w-full mt-1 border rounded-lg px-3 py-2 bg-white" /></label><label>Phone<input value={regForm.phone} onChange={e => setRegForm({ ...regForm, phone: e.target.value })} className="nhis-in-5 w-full mt-1 border rounded-lg px-3 py-2 bg-white" /></label><label>Gender<select value={regForm.gender} onChange={e => setRegForm({ ...regForm, gender: e.target.value })} className="nhis-sel-2 w-full mt-1 border rounded-lg px-3 py-2 bg-white"><option>Female</option><option>Male</option><option>Other</option></select></label><label>Date of Birth<input type="date" value={regForm.date_of_birth} onChange={e => setRegForm({ ...regForm, date_of_birth: e.target.value })} className="nhis-in-6 w-full mt-1 border rounded-lg px-3 py-2 bg-white" /></label><label className="md:col-span-3">Address<input value={regForm.address} onChange={e => setRegForm({ ...regForm, address: e.target.value })} className="nhis-in-1 w-full mt-1 border rounded-lg px-3 py-2 bg-white" /></label></div><p className="text-[11px] text-gray-600 mt-2">{regForm.payer_type === "nhis" ? "NHIS / NHIA — fill only: Name, NHIS ID, Name of HMO, Phone, Gender, Address, Date of Birth." : "HMO — fill only: Name, HMO Enrollee ID, Name of HMO, Phone, Gender, Address, Date of Birth. No NHIS ID for HMO."}</p></div>
            <div className="mt-3 bg-[#FFFBEB] border border-[#FDE68A] rounded-xl p-3"><div className="font-bold text-xs">👨👩👧 NEXT OF KIN — Optional</div><p className="text-[11px] text-gray-600 mt-1">Optional — leave blank if not available. Only Name, Phone and Address.</p><div className="grid md:grid-cols-3 gap-3 mt-3 text-xs"><label>Next of Kin Name (Optional)<input value={regForm.next_of_kin_name} onChange={e => setRegForm({ ...regForm, next_of_kin_name: e.target.value })} placeholder="e.g. Musa Ahmed" className="nhis-in-2 w-full mt-1 border rounded-lg px-3 py-2 bg-white" /></label><label>Next of Kin Phone (Optional)<input value={regForm.next_of_kin_phone} onChange={e => setRegForm({ ...regForm, next_of_kin_phone: e.target.value })} placeholder="e.g. 0803..." className="nhis-in-3 w-full mt-1 border rounded-lg px-3 py-2 bg-white" /></label><label>Next of Kin Address (Optional)<input value={regForm.next_of_kin_address} onChange={e => setRegForm({ ...regForm, next_of_kin_address: e.target.value })} placeholder="Same as patient or other address" className="nhis-in-4 w-full mt-1 border rounded-lg px-3 py-2 bg-white" /></label></div></div>
            <div className="mt-3 bg-[#F5F3FF] border border-[#DDD6FE] rounded-xl p-3"><div className="flex justify-between items-center"><div className="font-bold text-xs">👶 DEPENDANTS — {dependants.length} added</div><button type="button" onClick={() => setDependants([...dependants, { ...EMPTY_DEPENDANT }])} className="bg-[#7C3AED] text-white px-4 py-2 rounded-full text-xs font-bold">+ Add Dependant</button></div>{dependants.length === 0 && <p className="text-xs text-gray-500 mt-2">No dependants yet. Click + Add Dependant if Principal came with family.</p>}{dependants.map((d, idx) => { const age = getAge(d.date_of_birth); const isSpouseRow = String(d.relationship || "").toLowerCase().includes("spouse"); const isChildRow = isChildDependant({ relationship: d.relationship }); const over = regForm.payer_type === "nhis" && isChildRow && age !== null && age > 18; return (<div key={idx} className={`grid md:grid-cols-5 gap-2 mt-3 text-xs bg-white border rounded-xl p-3 ${over ? "border-red-400 bg-red-50" : ""}`}><label className="md:col-span-2">Dependant {idx + 1} Full Name *<input value={d.full_name} onChange={e => { const n = [...dependants]; n[idx] = { ...n[idx], full_name: e.target.value }; setDependants(n); }} className="nhis-in-5 w-full mt-1 border rounded-lg px-3 py-2" /></label><label>Relationship<select value={d.relationship} onChange={e => { const n = [...dependants]; n[idx] = { ...n[idx], relationship: e.target.value }; setDependants(n); }} className="nhis-sel-3 w-full mt-1 border rounded-lg px-3 py-2"><option>Child</option><option>Spouse</option><option>Son</option><option>Daughter</option><option>Father</option><option>Mother</option><option>Other</option></select></label><label>Gender<select value={d.gender} onChange={e => { const n = [...dependants]; n[idx] = { ...n[idx], gender: e.target.value }; setDependants(n); }} className="nhis-sel-4 w-full mt-1 border rounded-lg px-3 py-2"><option>Female</option><option>Male</option><option>Other</option></select></label><label>DOB *<input type="date" value={d.date_of_birth} onChange={e => { const n = [...dependants]; n[idx] = { ...n[idx], date_of_birth: e.target.value }; setDependants(n); }} className="nhis-in-6 w-full mt-1 border rounded-lg px-3 py-2" /></label><label>Phone (optional)<input value={d.phone} onChange={e => { const n = [...dependants]; n[idx] = { ...n[idx], phone: e.target.value }; setDependants(n); }} className="nhis-in-1 w-full mt-1 border rounded-lg px-3 py-2" /></label><label className="md:col-span-5">{regForm.payer_type === "nhis" ? "NHIS ID — for THIS dependant" : "HMO Enrollee ID — for THIS dependant"}<span className="block text-[10px] font-normal text-gray-500 mt-0.5">Each dependant has their OWN ID. {regForm.payer_type === "nhis" ? "e.g. NHIS-123456." : "e.g. HMO-789."} Leave empty to use Principal's ID.</span><input value={d.id_number} onChange={e => { const n = [...dependants]; n[idx] = { ...n[idx], id_number: e.target.value }; setDependants(n); }} placeholder={regForm.payer_type === "nhis" ? "e.g. NHIS-123456 — leave empty = use Principal's ID" : "e.g. HMO-789 — leave empty = use Principal's ID"} className="nhis-in-2 w-full mt-1 border-2 border-[#C4B5FD] rounded-lg px-3 py-2.5 bg-[#F5F3FF] font-bold placeholder:font-normal" /></label><div className="md:col-span-5 flex justify-between items-center flex-wrap gap-2"><span className="text-gray-500">Inherits: {regForm.payer_type.toUpperCase()}{age !== null ? ` • Age: ${age} yrs` : ""} • ID: {d.id_number ? d.id_number : `Uses Principal's ID (${regForm.payer_type === "nhis" ? (regForm.nhis_id || "—") : (regForm.hmo_enrollee_id || "—")})`}</span>{over ? <span className="bg-red-600 text-white px-2 py-1 rounded-full font-bold">⛔ OVER AGE CHILD (NHIS) — Will be flagged</span> : isSpouseRow && age !== null && age > 18 ? <span className="bg-[#D1FAE5] text-[#065F46] px-2 py-1 rounded-full font-bold">✓ Spouse — No age limit, OK</span> : regForm.payer_type === "hmo" && age !== null && age > 18 ? <span className="bg-[#D1FAE5] text-[#065F46] px-2 py-1 rounded-full font-bold">✓ HMO — No age limit, OK</span> : null}<button type="button" onClick={() => setDependants(dependants.filter((_, i) => i !== idx))} className="text-red-600 font-bold">✕ Remove</button></div></div>); })}</div>
            <div className="flex gap-2 mt-4 flex-wrap"><button disabled={regBusy} onClick={registerPatient} className="bg-[#059669] text-white px-6 py-3 rounded-full text-xs font-bold disabled:opacity-50">{regBusy ? "REGISTERING..." : `✓ REGISTER PRINCIPAL${dependants.filter(d => d.full_name.trim()).length ? ` + ${dependants.filter(d => d.full_name.trim()).length} DEPENDANT(S)` : ""}`}</button><button type="button" onClick={goFrontDesk} className="bg-[#0056D2] text-white px-6 py-3 rounded-full text-xs font-bold">🏥 ← Back to Front Desk</button></div>
          </div>
        )}

        {tab === "eligibility" && (
          <div>
            <div className="flex justify-between items-center flex-wrap gap-2"><div className="font-bold text-[#0F2A44]">✅ Eligibility — Verify Patient by Patient ID (Standalone Page)</div><span className={`text-xs px-3 py-1 rounded-full font-bold ${eligApiUrl.trim() ? "bg-[#059669] text-white" : "bg-[#FEF3C7] text-[#92400E]"}`}>{eligApiUrl.trim() ? "● LIVE API CONNECTED" : "● API NOT CONNECTED YET — READY"}</span></div>
            <p className="text-xs text-gray-500 mt-1">Select a patient by Patient ID (MRN / NHIS ID / HMO Enrollee ID) below, then click Check Eligibility. When you connect the HMO or NHIS API, this page will call that API automatically. Until then it uses a local check (ID on file + over-age rule) so you can work today.</p>
            <div className="grid md:grid-cols-2 gap-3 mt-3">
              <div className="border rounded-xl p-3 bg-[#F8FAFC]">
                <div className="font-bold text-xs">🔍 1. Select Patient by Patient ID</div>
                <input value={eligSearch} onChange={e => { setEligSearch(e.target.value); }} placeholder="Search by Name / MRN / NHIS ID / HMO Enrollee ID / Phone..." className="nhis-in-3 w-full mt-2 border rounded-full px-4 py-2.5 text-xs bg-white" />
                <label className="block text-xs font-bold mt-3">Or pick from list — Patient ID *<select value={eligSelectedPatId || ""} onChange={e => setEligSelectedPatId(e.target.value || null)} className="nhis-sel-5 w-full mt-1 border rounded-lg px-3 py-2 bg-white text-xs"><option value="">— Select Patient ID —</option>{eligPatients.map((pp: any) => (<option key={pp.id} value={pp.id}>{pp.full_name} — MRN {pp.mrn} — {pp.nhis_id ? `NHIS ${pp.nhis_id}` : `HMO ${pp.hmo_enrollee_id || ""}`} — {pp.hmo_name || ""}</option>))}</select></label>
                <div className="space-y-1 mt-2 max-h-[320px] overflow-y-auto">
                  {eligPatients.map((pp: any) => { const over = isOverAgeDependant(pp); return (<button key={pp.id} onClick={() => setEligSelectedPatId(pp.id)} className={`w-full text-left border rounded-lg p-2 bg-white text-xs hover:bg-blue-50 ${eligSelectedPatId === pp.id ? "border-[#0056D2] ring-2 ring-blue-200" : ""}`}><b>{pp.full_name}</b> {pp.is_dependant ? <span className="text-[10px] bg-amber-100 px-1 rounded font-bold">DEPENDANT</span> : <span className="text-[10px] bg-blue-100 px-1 rounded font-bold">PRINCIPAL</span>} {over ? <span className="text-[10px] bg-red-600 text-white px-1 rounded font-bold">⛔ {overAgeLabel(pp)}</span> : null}<br /><span className="text-gray-500">Patient ID: MRN {pp.mrn} • NHIS {pp.nhis_id || "—"} • HMO Enrollee {pp.hmo_enrollee_id || "—"} • HMO {pp.hmo_name || pp.hmo_provider || "—"}</span></button>); })}
                  {eligPatients.length === 0 && <p className="text-xs text-gray-500 bg-white border rounded-lg p-2">No NHIS/HMO patient found. Register the patient first.</p>}
                </div>
              </div>
              <div className="border rounded-xl p-3 bg-[#EFF6FF]">
                <div className="font-bold text-xs">✅ 2. Verify — {eligSelectedPat ? eligSelectedPat.full_name : "Select a patient on the left"}</div>
                {!eligSelectedPat && <p className="text-xs text-gray-500 mt-2 bg-white border rounded-lg p-2">Pick a patient by ID to verify. You will see their full ID, HMO/NHIS, age, and eligibility result.</p>}
                {eligSelectedPat && (
                  <div className="text-xs mt-2 space-y-2">
                    <div className="bg-white border rounded-lg p-3"><div className="font-bold">👤 Patient</div><div className="mt-1"><b>{eligSelectedPat.full_name}</b> • {eligSelectedPat.is_dependant ? "Dependant" : "Principal"} • {getAge(eligSelectedPat.date_of_birth) ?? "—"} yrs • {eligSelectedPat.gender || "—"}</div><div className="text-gray-600 mt-1">MRN: <b>{eligSelectedPat.mrn}</b> • NHIS ID: <b>{eligSelectedPat.nhis_id || "—"}</b> • HMO Enrollee ID: <b>{eligSelectedPat.hmo_enrollee_id || "—"}</b></div><div className="text-gray-600">HMO: <b>{eligSelectedPat.hmo_name || eligSelectedPat.hmo_provider || "—"}</b> • Payer: <b>{getPayer({ payer_type: eligSelectedPat.payer_type }, eligSelectedPat).toUpperCase()}</b> • Phone: {eligSelectedPat.phone || "—"}</div>{isOverAgeDependant(eligSelectedPat) && <div className="mt-1 bg-red-50 border border-red-200 rounded-lg p-2 text-red-700 font-bold">⛔ {overAgeLabel(eligSelectedPat)} — NHIS CHILD dependant over 18 is NOT eligible. Spouse has no age limit.</div>}</div>
                    <div className="bg-white border rounded-lg p-3"><div className="font-bold">⚙ Eligibility Check Settings</div><div className="grid grid-cols-2 gap-2 mt-2"><label>Payer to check<select value={eligPayer} onChange={e => setEligPayer(e.target.value)} className="nhis-sel-6 w-full mt-1 border rounded-lg px-2 py-1.5 bg-white"><option>NHIS</option><option>HMO</option></select></label></div><label className="block mt-2">HMO / NHIS API URL (paste when connected)<input value={eligApiUrl} onChange={e => setEligApiUrl(e.target.value)} placeholder="https://api.hmo.com/eligibility" className="nhis-in-4 w-full mt-1 border rounded-lg px-3 py-2 bg-white" /></label><label className="block mt-2">API Key / Token (paste when connected)<input value={eligApiKey} onChange={e => setEligApiKey(e.target.value)} placeholder="Paste API key here - kept on this device" className="nhis-in-5 w-full mt-1 border rounded-lg px-3 py-2 bg-white" /></label><button onClick={saveEligConfig} className="mt-2 bg-white border px-4 py-2 rounded-full font-bold">💾 Save API Settings</button><p className="text-[11px] text-gray-500 mt-1">This page is READY for the live API: when URL is set, Check will POST patient_id + member_id + payer to that URL. Until then it uses local check.</p></div>
                    <button disabled={eligChecking} onClick={checkEligibility} className="w-full bg-[#0056D2] text-white px-4 py-3 rounded-full font-bold">{eligChecking ? "CHECKING..." : "✅ CHECK ELIGIBILITY NOW"}</button>
                    {eligResult && (
                      <div className={`border rounded-xl p-3 ${String(eligResult.status || "").includes("NOT") ? "bg-red-50 border-red-200" : "bg-[#ECFDF5] border-[#A7F3D0]"}`}>
                        <div className="font-black">{eligResult.status}</div>
                        <div className="mt-1">{eligResult.message}</div>
                        <div className="text-gray-500 mt-1">Source: {eligResult.source} • Member ID: {eligResult.memberId} • HMO: {eligResult.payerName} • {new Date(eligResult.checkedAt).toLocaleString()}</div>
                        {eligResult.apiReady && <div className="mt-1 bg-amber-100 text-amber-800 px-2 py-1 rounded-lg font-bold">{eligResult.apiReady}</div>}
                        {eligResult.fallback && <div className="mt-2 bg-white border rounded-lg p-2"><div className="font-bold">Fallback — Local Check:</div><div>{eligResult.fallback.status} — {eligResult.fallback.message}</div></div>}
                        {eligResult.apiRaw && <pre className="mt-2 bg-white border rounded-lg p-2 text-[10px] overflow-x-auto">{JSON.stringify(eligResult.apiRaw, null, 2)}</pre>}
                        <div className="flex gap-2 mt-2"><button onClick={() => { if (eligSelectedPat) sendToVitals(eligSelectedPat); }} className="bg-[#0F766E] text-white px-3 py-2 rounded-full font-bold">🩺 Send to Vitals →</button><button onClick={goFrontDesk} className="bg-[#0056D2] text-white px-3 py-2 rounded-full font-bold">🏥 ← Back to Front Desk</button></div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
            <div className="mt-3 border rounded-xl p-3"><div className="font-bold text-xs">🕘 Eligibility Check History ({eligHistory.length})</div>{eligHistory.length === 0 ? <p className="text-xs text-gray-500 mt-1">No checks yet. Check a patient above and it will be logged here.</p> : <div className="space-y-1 mt-2">{eligHistory.slice(0, 10).map((h: any, i: number) => (<div key={i} className="flex justify-between gap-2 border rounded-lg p-2 text-xs bg-white"><span><b>{h.patientName}</b> • MRN {h.mrn} • {h.status}</span><span className="text-gray-500">{new Date(h.checkedAt).toLocaleString()}</span></div>))}</div>}</div>
          </div>
        )}
        {tab === "claims" && (
          <div>
            <div className="flex justify-between items-center flex-wrap gap-2"><div className="font-bold text-[#0F2A44]">📋 Claims — Everything Captured, Ready to Bill HMO / NHIS</div><span className="text-xs bg-[#D1FAE5] text-[#065F46] px-3 py-1 rounded-full font-bold">{claimsUnified.length} claims • {naira(claimsTotal)}</span></div>
            <p className="text-xs text-gray-500 mt-1">ONE list now — Treatments + Bills merged, duplicates removed. A treatment captured on the patient page appears here once, not twice.</p>
            {DateFilterBar}
            <div className="flex flex-wrap gap-2 mt-3">
              <input value={claimsSearch} onChange={e => setClaimsSearch(e.target.value)} placeholder="Search patient, MRN, HMO..." className="nhis-in-6 flex-1 min-w-[200px] border rounded-full px-4 py-2 text-xs" />
              <div className="flex gap-1">{(["ALL", "NHIS", "HMO"] as const).map(pp => (<button key={pp} onClick={() => setClaimsPayer(pp)} className={`px-3 py-2 rounded-full text-xs font-bold border ${claimsPayer === pp ? "bg-[#0056D2] text-white" : "bg-white"}`}>{pp}</button>))}</div>
              <button onClick={() => exportCsv(`nhis-claims-${todayStr}.csv`, claimsUnified.map((c: any) => [c.patientName, c.mrn, c.payer, c.hmoName, naira(c.total), c.count, c.source, fmtDateOnly(c.capturedAt), c.capturedBy]), ["Patient", "MRN", "Payer", "HMO", "Total (₦)", "Items", "Source", "Captured", "Captured By"])} className="bg-[#0F2A44] text-white px-4 py-2 rounded-full text-xs font-bold">⬇ Export Claims CSV</button>
              <button onClick={() => navigate({ to: "/hospital-billing" })} className="bg-[#0056D2] text-white px-4 py-2 rounded-full text-xs font-bold">→ Open Billing</button>
            </div>
            <div className="grid md:grid-cols-3 gap-3 mt-3 text-xs">
              <div className="bg-[#ECFDF5] border border-[#A7F3D0] rounded-xl p-3"><div className="font-bold">Total Claimable</div><div className="font-black text-lg mt-1">{naira(claimsTotal)}</div></div>
              <div className="bg-[#EFF6FF] border border-[#BFDBFE] rounded-xl p-3"><div className="font-bold">NHIS Claims</div><div className="font-black text-lg mt-1">{naira(claimsUnified.filter((c: any) => c.payer === "nhis").reduce((t: number, c: any) => t + Number(c.total || 0), 0))} • {claimsUnified.filter((c: any) => c.payer === "nhis").length} claims</div></div>
              <div className="bg-[#F5F3FF] border border-[#DDD6FE] rounded-xl p-3"><div className="font-bold">HMO Claims</div><div className="font-black text-lg mt-1">{naira(claimsUnified.filter((c: any) => c.payer === "hmo").reduce((t: number, c: any) => t + Number(c.total || 0), 0))} • {claimsUnified.filter((c: any) => c.payer === "hmo").length} claims</div></div>
            </div>
            <div className="space-y-2 mt-3">{claimsUnified.length === 0 && <p className="text-xs text-gray-500 bg-[#EFF6FF] border rounded-xl p-3">No captured claims yet. Capture a treatment first — it will appear here automatically.</p>}{claimsUnified.map((c: any) => (<div key={c.encId} className="flex justify-between gap-3 border rounded-xl p-3 text-xs bg-white"><div><div className="font-black">{c.patientName} <span className="ml-1 bg-[#D1FAE5] text-[#065F46] px-2 py-0.5 rounded-full text-[10px]">✓ {c.source.toUpperCase()}</span></div><div className="text-gray-500">MRN {c.mrn} • {c.payer.toUpperCase()} • {c.hmoName || "—"} • {c.count} item(s) • Captured {fmtDateOnly(c.capturedAt)} by {c.capturedBy}</div></div><div className="text-right"><div className="font-black">{naira(c.total)}</div><button onClick={() => setSelectedEncounterId(c.encId)} className="mt-1 bg-[#0056D2] text-white px-3 py-1.5 rounded-lg font-bold">Open →</button></div></div>))}</div>
          </div>
        )}
        {tab === "hmo" && (
          <div>
            <div className="flex justify-between items-center flex-wrap gap-2"><div className="font-bold text-[#0F2A44]">🏥 HMO List — Live From Your Patients</div><span className="text-xs bg-[#D1FAE5] text-[#065F46] px-3 py-1 rounded-full font-bold">{hmoStats.length} HMO / NHIS • {hmoStats.reduce((t: number, h: any) => t + h.patients, 0)} patients</span></div>
            <p className="text-xs text-gray-500 mt-1">Built from real registered patients + visits, not a hardcoded list. Tap an HMO to filter Treatments to that HMO.</p>
            <input value={hmoSearch} onChange={e => setHmoSearch(e.target.value)} placeholder="Search HMO / NHIS..." className="nhis-in-1 w-full mt-3 border rounded-full px-4 py-2 text-xs" />
            <div className="grid md:grid-cols-2 gap-2 mt-3 text-xs">{hmoStatsFiltered.length === 0 && <p className="text-gray-500 bg-[#EFF6FF] border rounded-xl p-3 md:col-span-2">No HMO / NHIS patients yet. Register a patient and it will appear here.</p>}{hmoStatsFiltered.map((h: any) => (<button key={h.name} onClick={() => { setTreatSearch(""); setTreatPayer("ALL"); setTreatCapture("ALL"); setTreatHmo(h.name); setTab("treatments"); }} className="text-left border rounded-xl p-3 bg-white hover:border-[#0056D2]"><div className="font-black">{h.name}</div><div className="text-gray-500 mt-1">{h.patients} patient(s) • {h.visits} visit(s) • {h.captured} captured</div><div className="text-[#0056D2] font-bold mt-1">View treatments →</div></button>))}</div>
            {treatHmo && <div className="mt-3 bg-[#FFFBEB] border border-[#FDE68A] rounded-xl p-3 text-xs">Filtering Treatments by <b>{treatHmo}</b> — clear it on the Treatments tab to see all.</div>}
          </div>
        )}
        {tab === "copay" && (
          <div>
            <div className="flex justify-between items-center flex-wrap gap-2"><div className="font-bold text-[#0F2A44]">💳 Copay — NHIS Drugs ONLY (10%)</div><span className="text-xs bg-[#FEF3C7] text-[#92400E] px-3 py-1 rounded-full font-bold">Due: {naira(copayTotals.copay)}</span></div>
            <p className="text-xs text-gray-500 mt-1">NHIS: patient pays 10% of drugs only at Cashier. Labs / scans / radiology = ₦0. HMO: patient pays ₦0 on everything. This is calculated from the real drug prices on each visit.</p>
            {DateFilterBar}
            <div className="flex flex-wrap gap-2 mt-3">
              <input value={copaySearch} onChange={e => setCopaySearch(e.target.value)} placeholder="Search patient, MRN..." className="nhis-in-2 flex-1 min-w-[200px] border rounded-full px-4 py-2 text-xs" />
              <div className="flex gap-1">{(["ALL", "NHIS", "HMO"] as const).map(pp => (<button key={pp} onClick={() => setReportPayer(pp)} className={`px-3 py-2 rounded-full text-xs font-bold border ${reportPayer === pp ? "bg-[#0056D2] text-white" : "bg-white"}`}>{pp}</button>))}</div>
              <button onClick={() => exportCsv(`nhis-copay-${todayStr}.csv`, copayRows.map((r: any) => [r.batch.pat?.full_name || "", r.batch.pat?.mrn || "", r.batch.payer, naira(r.copay.drugTotal), naira(r.copay.copay), naira(r.copay.hmoPays), r.copay.label]), ["Patient", "MRN", "Payer", "Drug Total (₦)", "Copay Due (₦)", "HMO/NHIS Pays (₦)", "Rule"])} className="bg-[#0F2A44] text-white px-4 py-2 rounded-full text-xs font-bold">⬇ Export Copay CSV</button>
              <button onClick={() => navigate({ to: "/hospital-billing" })} className="bg-[#0056D2] text-white px-4 py-2 rounded-full text-xs font-bold">Open Billing →</button>
            </div>
            <div className="grid md:grid-cols-3 gap-3 mt-3 text-xs">
              <div className="bg-[#ECFDF5] border border-[#A7F3D0] rounded-xl p-3"><div className="font-bold">Drug Total (all visits)</div><div className="font-black text-lg mt-1">{naira(copayTotals.drugTotal)}</div></div>
              <div className="bg-[#FFFBEB] border border-[#FDE68A] rounded-xl p-3"><div className="font-bold">Patient Copay Due</div><div className="font-black text-lg mt-1">{naira(copayTotals.copay)}</div><div className="text-gray-500">NHIS 10% drugs only</div></div>
              <div className="bg-[#EFF6FF] border border-[#BFDBFE] rounded-xl p-3"><div className="font-bold">HMO / NHIS Pays</div><div className="font-black text-lg mt-1">{naira(copayTotals.hmoPays)}</div></div>
            </div>
            <div className="overflow-x-auto border rounded-xl mt-3"><table className="w-full text-xs min-w-[700px]"><thead className="bg-[#F1F5F9]"><tr><th className="text-left p-2">Patient</th><th className="text-left p-2">Payer</th><th className="text-left p-2">Drug Total</th><th className="text-left p-2">Copay Due</th><th className="text-left p-2">HMO / NHIS Pays</th><th className="text-left p-2">Rule</th><th className="text-left p-2"></th></tr></thead><tbody>{copayRows.map((r: any) => (<tr key={r.batch.encId} className="border-t"><td className="p-2 font-bold">{r.batch.pat?.full_name || "—"}<div className="font-normal text-gray-500">MRN {r.batch.pat?.mrn || "—"}</div></td><td className="p-2">{r.batch.payer.toUpperCase()}</td><td className="p-2">{naira(r.copay.drugTotal)}</td><td className="p-2 font-black">{naira(r.copay.copay)}</td><td className="p-2">{naira(r.copay.hmoPays)}</td><td className="p-2 text-gray-500">{r.copay.label}</td><td className="p-2"><button onClick={() => setSelectedEncounterId(r.batch.encId)} className="bg-[#0056D2] text-white px-3 py-1.5 rounded-lg font-bold">Open →</button></td></tr>))}</tbody></table></div>
            {copayRows.length === 0 && <p className="text-xs text-gray-500 mt-3 bg-[#EFF6FF] border rounded-xl p-3">No visits in this filter / date. Try Date Filter OFF.</p>}
          </div>
        )}
        {tab === "reports" && (
          <div>
            <div className="font-bold text-[#0F2A44]">📈 Reports — Live Totals</div>
            {DateFilterBar}
            <div className="flex flex-wrap gap-2 mt-3">
              <div className="flex gap-1">{(["ALL", "NHIS", "HMO"] as const).map(pp => (<button key={pp} onClick={() => setReportPayer(pp)} className={`px-3 py-2 rounded-full text-xs font-bold border ${reportPayer === pp ? "bg-[#0056D2] text-white" : "bg-white"}`}>{pp}</button>))}</div>
              <button onClick={() => exportCsv(`nhis-report-${todayStr}.csv`, [["Visits", reportTotals.visits], ["Pending vetting", reportTotals.pending], ["Approved / Dispensed", reportTotals.approved], ["Rejected", reportTotals.rejected], ["Treatments captured", reportTotals.captured], ["Captured value (₦)", naira(reportTotals.capturedValue)], ["Drug total (₦)", naira(reportTotals.drugTotal)], ["Copay due (₦)", naira(reportTotals.copayDue)]], ["Metric", "Value"])} className="bg-[#0F2A44] text-white px-4 py-2 rounded-full text-xs font-bold">⬇ Export Report CSV</button>
            </div>
            <div className="grid md:grid-cols-3 gap-3 mt-3 text-xs">
              <div className="bg-[#EFF6FF] border border-[#BFDBFE] rounded-xl p-3"><div className="font-bold">Visits</div><div className="font-black text-lg mt-1">{reportTotals.visits}</div></div>
              <div className="bg-[#FFFBEB] border border-[#FDE68A] rounded-xl p-3"><div className="font-bold">Pending Vetting</div><div className="font-black text-lg mt-1">{reportTotals.pending}</div></div>
              <div className="bg-[#ECFDF5] border border-[#A7F3D0] rounded-xl p-3"><div className="font-bold">Approved / Dispensed</div><div className="font-black text-lg mt-1">{reportTotals.approved}</div></div>
              <div className="bg-[#FEE2E2] border border-[#FECACA] rounded-xl p-3"><div className="font-bold">Rejected</div><div className="font-black text-lg mt-1">{reportTotals.rejected}</div></div>
              <div className="bg-[#ECFDF5] border border-[#A7F3D0] rounded-xl p-3"><div className="font-bold">Treatments Captured</div><div className="font-black text-lg mt-1">{reportTotals.captured} / {treatmentsAll.length}</div></div>
              <div className="bg-[#F5F3FF] border border-[#DDD6FE] rounded-xl p-3"><div className="font-bold">Captured Value</div><div className="font-black text-lg mt-1">{naira(reportTotals.capturedValue)}</div></div>
              <div className="bg-[#FFFBEB] border border-[#FDE68A] rounded-xl p-3"><div className="font-bold">Copay Due (NHIS 10% drugs)</div><div className="font-black text-lg mt-1">{naira(reportTotals.copayDue)}</div></div>
              <div className="bg-[#EFF6FF] border border-[#BFDBFE] rounded-xl p-3"><div className="font-bold">Drug Total</div><div className="font-black text-lg mt-1">{naira(reportTotals.drugTotal)}</div></div>
              <div className="bg-[#ECFDF5] border border-[#A7F3D0] rounded-xl p-3"><div className="font-bold">Captured Bills (old)</div><div className="font-black text-lg mt-1">{capturedList.length} • {naira(capturedList.reduce((t: number, c: any) => t + c.total, 0))}</div></div>
            </div>
            <div className="mt-3 border rounded-xl p-3 text-xs"><div className="font-bold">By HMO / NHIS</div>{hmoStats.length === 0 && <p className="text-gray-500 mt-1">No HMO data yet.</p>}<div className="space-y-1 mt-2">{hmoStats.map((h: any) => (<div key={h.name} className="flex justify-between border rounded-lg p-2"><span className="font-bold">{h.name}</span><span className="text-gray-500">{h.patients} patients • {h.visits} visits • {h.captured} captured</span></div>))}</div></div>
          </div>
        )}
        {tab === "workflow" && (
          <div>
            <div className="font-black text-[#9333EA]">🌈 NHIS Workflow Board — Whole Hospital Flow</div>
            <p className="text-xs text-gray-500 mt-1">Front Desk → Eligibility → Vitals → Doctor (diagnosis + orders) → NHIS Desk vetting in bulk → Pharmacy / Lab / Radiology → Copay at Cashier (NHIS 10% drugs only, HMO N0) → Capture treatment → Submit claim → HMO Queried / Approved / Paid.</p>
            <div className="grid md:grid-cols-3 gap-3 mt-3 text-xs">
              <button onClick={() => navigate({ to: "/hospital-pharmacy" as never })} className="text-left bg-[#EA580C] text-white rounded-xl p-4"><div className="font-black">💊 Pharmacy Queue</div><div className="mt-1 text-white/90">Approved drugs drop here. Dispensed drugs show back on the patient page.</div></button>
              <button onClick={() => navigate({ to: "/hospital-lab" as never })} className="text-left bg-[#7C3AED] text-white rounded-xl p-4"><div className="font-black">🧪 Lab Queue</div><div className="mt-1 text-white/90">Approved lab tests drop here. Per-test READY WITH RESULT goes back to Doctor.</div></button>
              <button onClick={() => navigate({ to: "/hospital-radiology" as never })} className="text-left bg-[#0F766E] text-white rounded-xl p-4"><div className="font-black">📻 Radiology Queue</div><div className="mt-1 text-white/90">Approved scans / X-ray drop here.</div></button>
              <button onClick={() => navigate({ to: "/hospital-cashier" as never })} className="text-left bg-[#DB2777] text-white rounded-xl p-4"><div className="font-black">💳 Cashier — Copay</div><div className="mt-1 text-white/90">NHIS 10% drug copay invoices sent from Copay / patient page land here.</div></button>
              <button onClick={() => navigate({ to: "/hospital-admissions" as never })} className="text-left bg-[#DC2626] text-white rounded-xl p-4"><div className="font-black">🛏️ Admissions</div><div className="mt-1 text-white/90">Get Pre-Authorization first, then admit.</div></button>
              <button onClick={() => navigate({ to: "/hospital-surgical-ot" as never })} className="text-left bg-[#0891B2] text-white rounded-xl p-4"><div className="font-black">🔪 Surgical OT</div><div className="mt-1 text-white/90">Surgery needs Pre-Authorization approval before theatre.</div></button>
            </div>
            <div className="mt-4 border-2 border-[#DDD6FE] rounded-xl p-3">
              <div className="flex justify-between gap-2 flex-wrap items-center">
                <div className="font-black text-[#5B21B6] text-sm">📤 Claims Submitted to HMO / NHIS — Status Tracker ({claimRows.length})</div>
                <button onClick={loadNhisExtras} className="bg-[#7C3AED] text-white px-4 py-1.5 rounded-full text-xs font-black">↻ Refresh Claims</button>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-2 mt-3 text-xs text-center">
                {[["submitted", "#0056D2"], ["queried", "#D97706"], ["approved", "#059669"], ["paid", "#0F766E"], ["rejected", "#DC2626"]].map(([s, c]: any) => (
                  <div key={s} style={{ backgroundColor: c, ["--nhis-bg"]: c, ["--nhis-fg"]: "#FFFFFF" } as any} className="nhis-dyn text-white rounded-xl p-3"><div className="font-black uppercase">{s}</div><div className="font-black text-lg">{claimRows.filter((r: any) => String(r.status || "").toLowerCase() === s).length}</div><div className="text-[11px] text-white/90">₦{claimRows.filter((r: any) => String(r.status || "").toLowerCase() === s).reduce((t: number, r: any) => t + Number(r.amount_ngn || 0), 0).toLocaleString()}</div></div>
                ))}
              </div>
              <div className="space-y-2 mt-3">
                {claimRows.length === 0 && <p className="text-xs text-gray-500 bg-[#F5F3FF] border rounded-xl p-3">No claim submitted yet. Capture a treatment, open the patient, click Submit Claim to HMO / NHIS — it will be tracked here.</p>}
                {claimRows.map((r: any) => (
                  <div key={r.id} className="border rounded-xl p-3 text-xs bg-white flex justify-between gap-3 flex-wrap">
                    <div><div className="font-black">{r.patient_name || r.member_number || "Patient"} <span className="ml-1 bg-[#EDE9FE] text-[#5B21B6] px-2 py-0.5 rounded-full text-[10px] font-black uppercase">{r.status}</span></div>
                    <div className="text-gray-500 mt-0.5">{r.hmo_provider || "—"} • Member {r.member_number || "—"} • ₦{Number(r.amount_ngn || 0).toLocaleString()} • {fmtDateOnly(r.created_at)}</div>
                    <div className="text-gray-500">{String(r.notes || "").slice(0, 160)}</div></div>
                    <div className="flex gap-1 flex-wrap items-start">
                      {["submitted", "queried", "approved", "paid", "rejected"].map(s => (<button key={s} onClick={() => updateClaimStatus(r, s)} className={`px-2.5 py-1.5 rounded-full font-black capitalize ${String(r.status || "").toLowerCase() === s ? "bg-[#0F2A44] text-white" : "bg-white border"}`}>{s}</button>))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-3 border-2 border-[#A7F3D0] rounded-xl p-3">
              <div className="font-black text-[#065F46] text-sm">✓ Captured — Ready to Submit Claim ({capturedTreatments.length})</div>
              <div className="space-y-2 mt-2">
                {capturedTreatments.slice(0, 20).map((c: any) => { const b: any = treatmentsAll.find((x: any) => x.encId === c.encId); return (
                  <div key={c.encId} className="flex justify-between gap-2 border rounded-lg p-2 text-xs bg-white flex-wrap items-center">
                    <span><b>{c.patientName}</b> <span className="text-gray-500">• {String(c.payer || "").toUpperCase()} • {c.hmoName} • {naira(c.total)}</span></span>
                    <span className="flex gap-1">
                      <button onClick={() => setSelectedEncounterId(c.encId)} className="bg-white border px-3 py-1.5 rounded-full font-black">Open →</button>
                      <button disabled={!b || extraBusy === ("claim-" + c.encId)} onClick={() => b && submitClaimToHmo(b)} className="bg-[#059669] text-white px-3 py-1.5 rounded-full font-black disabled:opacity-50">📤 Submit Claim</button>
                    </span>
                  </div>); })}
                {capturedTreatments.length === 0 && <p className="text-xs text-gray-500">Nothing captured yet — capture from Captured Treatments first.</p>}
              </div>
            </div>
          </div>
        )}
        {tab === "preauth" && (
          <div>
            <div className="font-black text-[#DC2626]">🛂 Pre-Authorization — Approval BEFORE Service</div>
            <p className="text-xs text-gray-500 mt-1">Admission, surgery, ICU, special scan/investigation and other high-cost care: request here first, mark Approved when NHIS/HMO approves, then the department proceeds. Routine drugs/lab/scan still go through Vetting.</p>
            <div className="bg-[#FEF2F2] border-2 border-[#FECACA] rounded-xl p-3 mt-3 grid md:grid-cols-3 gap-3 text-xs">
              <label className="font-bold">Patient *<select value={preauthForm.patient_id} onChange={e => setPreauthForm({ ...preauthForm, patient_id: e.target.value })} className="nhis-sel-1 w-full mt-1 border rounded-lg px-3 py-2 bg-white"><option value="">— Select NHIS / HMO patient —</option>{eligPatients.map((pp: any) => (<option key={pp.id} value={pp.id}>{pp.full_name} — MRN {pp.mrn} — {pp.hmo_name || pp.hmo_provider || ""}</option>))}</select></label>
              <label className="font-bold">Service Needing Approval *<input value={preauthForm.service_name} onChange={e => setPreauthForm({ ...preauthForm, service_name: e.target.value })} placeholder="e.g. Admission 3 days, Caesarean Section, CT Scan Brain" className="nhis-in-3 w-full mt-1 border rounded-lg px-3 py-2 bg-white" /></label>
              <label className="font-bold">Category<select value={preauthForm.category} onChange={e => setPreauthForm({ ...preauthForm, category: e.target.value })} className="nhis-sel-2 w-full mt-1 border rounded-lg px-3 py-2 bg-white">{["Admission", "Surgery", "ICU", "Special Investigation", "Radiology", "Lab", "Pharmacy", "Other"].map(c => (<option key={c}>{c}</option>))}</select></label>
              <label className="font-bold">Estimated Cost (₦)<input type="number" value={preauthForm.total_price} onChange={e => setPreauthForm({ ...preauthForm, total_price: e.target.value })} placeholder="e.g. 150000" className="nhis-in-4 w-full mt-1 border rounded-lg px-3 py-2 bg-white" /></label>
              <label className="font-bold md:col-span-2">Reason / Diagnosis<input value={preauthForm.reason} onChange={e => setPreauthForm({ ...preauthForm, reason: e.target.value })} placeholder="Diagnosis + why this service is needed" className="nhis-in-5 w-full mt-1 border rounded-lg px-3 py-2 bg-white" /></label>
              <div className="md:col-span-3"><button disabled={extraBusy === "preauth-create"} onClick={createPreauth} className="bg-[#DC2626] text-white px-6 py-2.5 rounded-full font-black">{extraBusy === "preauth-create" ? "SAVING..." : "🛂 REQUEST PRE-AUTHORIZATION"}</button></div>
            </div>
            <div className="space-y-2 mt-3">
              {preauthRows.length === 0 && <p className="text-xs text-gray-500 bg-[#FEF2F2] border rounded-xl p-3">No pre-authorization request yet.</p>}
              {preauthRows.map((r: any) => (
                <div key={r.id} className="border-2 rounded-xl p-3 text-xs bg-white flex justify-between gap-3 flex-wrap" style={{ borderColor: r.status === "approved" ? "#A7F3D0" : r.status === "rejected" ? "#FECACA" : "#FDE68A" }}>
                  <div><div className="font-black">{r.patient_name || "Patient"} — {r.service_name} <span className={`ml-1 px-2 py-0.5 rounded-full text-[10px] font-black text-white uppercase ${r.status === "approved" ? "bg-[#059669]" : r.status === "rejected" ? "bg-[#DC2626]" : "bg-[#D97706]"}`}>{r.status}</span></div>
                  <div className="text-gray-500 mt-0.5">{r.category} • {r.hmo_name || "—"} • ID {r.hmo_id || "—"} • ₦{Number(r.total_price || 0).toLocaleString()} • Patient pays ₦{Number(r.patient_to_pay || 0).toLocaleString()} • {fmtDateOnly(r.created_at)}</div>
                  {r.reason && <div className="text-gray-600">{r.reason}</div>}</div>
                  <div className="flex gap-1 items-start flex-wrap">
                    <button onClick={() => decidePreauth(r, "approved")} className="bg-[#059669] text-white px-3 py-1.5 rounded-full font-black">✓ Approved</button>
                    <button onClick={() => decidePreauth(r, "queried")} className="bg-[#D97706] text-white px-3 py-1.5 rounded-full font-black">? Queried</button>
                    <button onClick={() => decidePreauth(r, "rejected")} className="bg-[#DC2626] text-white px-3 py-1.5 rounded-full font-black">✕ Rejected</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        {tab === "referrals" && (
          <div>
            <div className="font-black text-[#0891B2]">↔️ Referrals — In / Out</div>
            <p className="text-xs text-gray-500 mt-1">Referral OUT to another facility, or referral IN received here. Save it, print it for the patient, track Accepted / Completed.</p>
            <div className="bg-[#ECFEFF] border-2 border-[#A5F3FC] rounded-xl p-3 mt-3 grid md:grid-cols-3 gap-3 text-xs">
              <label className="font-bold">Patient *<select value={referralForm.patient_id} onChange={e => setReferralForm({ ...referralForm, patient_id: e.target.value })} className="nhis-sel-3 w-full mt-1 border rounded-lg px-3 py-2 bg-white"><option value="">— Select NHIS / HMO patient —</option>{eligPatients.map((pp: any) => (<option key={pp.id} value={pp.id}>{pp.full_name} — MRN {pp.mrn}</option>))}</select></label>
              <label className="font-bold">Direction<select value={referralForm.direction} onChange={e => setReferralForm({ ...referralForm, direction: e.target.value })} className="nhis-sel-4 w-full mt-1 border rounded-lg px-3 py-2 bg-white"><option value="OUT">OUT — we refer out</option><option value="IN">IN — referred to us</option></select></label>
              <label className="font-bold">Facility *<input value={referralForm.to_facility} onChange={e => setReferralForm({ ...referralForm, to_facility: e.target.value })} placeholder="e.g. FMC Asaba" className="nhis-in-6 w-full mt-1 border rounded-lg px-3 py-2 bg-white" /></label>
              <label className="font-bold">Diagnosis<input value={referralForm.diagnosis} onChange={e => setReferralForm({ ...referralForm, diagnosis: e.target.value })} className="nhis-in-1 w-full mt-1 border rounded-lg px-3 py-2 bg-white" /></label>
              <label className="font-bold md:col-span-2">Reason for Referral *<input value={referralForm.reason} onChange={e => setReferralForm({ ...referralForm, reason: e.target.value })} placeholder="e.g. Needs dialysis / specialist review" className="nhis-in-2 w-full mt-1 border rounded-lg px-3 py-2 bg-white" /></label>
              <div className="md:col-span-3"><button disabled={extraBusy === "referral-create"} onClick={createReferral} className="bg-[#0891B2] text-white px-6 py-2.5 rounded-full font-black">{extraBusy === "referral-create" ? "SAVING..." : "↔️ SAVE REFERRAL"}</button></div>
            </div>
            <div className="space-y-2 mt-3">
              {referralRows.length === 0 && <p className="text-xs text-gray-500 bg-[#ECFEFF] border rounded-xl p-3">No referral yet. If saving fails, run the SQL file first — it creates hospital_nhis_referrals.</p>}
              {referralRows.map((r: any) => (
                <div key={r.id} className="border-2 border-[#A5F3FC] rounded-xl p-3 text-xs bg-white flex justify-between gap-3 flex-wrap">
                  <div><div className="font-black">{r.patient_name} <span className="ml-1 bg-[#0891B2] text-white px-2 py-0.5 rounded-full text-[10px] font-black">{r.direction}</span> <span className="ml-1 bg-[#E0F2FE] text-[#075985] px-2 py-0.5 rounded-full text-[10px] font-black uppercase">{r.status}</span></div>
                  <div className="text-gray-500 mt-0.5">MRN {r.mrn || "—"} • ID {r.enrollee_id || "—"} • {r.hmo_name || "—"} • Facility: <b>{r.to_facility}</b> • {fmtDateOnly(r.created_at)}</div>
                  <div className="text-gray-600">{r.diagnosis ? "Diagnosis: " + r.diagnosis + " • " : ""}{r.reason}</div></div>
                  <div className="flex gap-1 items-start flex-wrap">
                    <button onClick={() => printNhisReferral(r, staffName)} className="bg-[#0F2A44] text-white px-3 py-1.5 rounded-full font-black">🖨️ Print</button>
                    {["accepted", "completed", "rejected"].map(s => (<button key={s} onClick={() => updateReferralStatus(r, s)} className="bg-white border px-3 py-1.5 rounded-full font-black capitalize">{s}</button>))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        {tab === "tariff" && (
          <div>
            <div className="font-black text-[#65A30D]">🏷️ Tariff Check — Is It Covered?</div>
            <p className="text-xs text-gray-500 mt-1">Check before you approve: covered by NHIS, copay %, and whether it needs approval. This price view is for NHIS Desk only — doctors do not see price. NHIS patient pays 10% of drugs only; lab/scan N0; HMO N0.</p>
            <div className="flex gap-2 mt-3 flex-wrap">
              <input value={tariffSearch} onChange={e => setTariffSearch(e.target.value)} onKeyDown={e => { if (e.key === "Enter") searchTariff(); }} placeholder="Type 3+ letters: amo, par, full blood, ultra, x-ray..." className="nhis-in-3 flex-1 min-w-[220px] border-2 border-[#BEF264] rounded-full px-4 py-2.5 text-xs" />
              <button disabled={extraBusy === "tariff"} onClick={searchTariff} className="bg-[#65A30D] text-white px-6 py-2.5 rounded-full text-xs font-black">{extraBusy === "tariff" ? "CHECKING..." : "🏷️ CHECK TARIFF"}</button>
              <button onClick={() => setTab("vetting")} className="bg-[#D97706] text-white px-5 py-2.5 rounded-full text-xs font-black">← Back to Vetting</button>
            </div>
            {tariffNote && <div className="text-xs mt-2 bg-[#FFFBEB] border border-[#FDE68A] rounded-xl p-3 font-bold">{tariffNote}</div>}
            <div className="overflow-x-auto border-2 border-[#D9F99D] rounded-xl mt-3">
              <table className="w-full text-xs min-w-[760px]"><thead className="bg-[#F7FEE7]"><tr><th className="text-left p-2">Service / Drug</th><th className="text-left p-2">Code</th><th className="text-left p-2">Category</th><th className="text-left p-2">NHIS Price</th><th className="text-left p-2">Covered?</th><th className="text-left p-2">Copay</th><th className="text-left p-2">Needs Approval?</th></tr></thead>
              <tbody>{tariffRows.map((r: any) => (
                <tr key={r.id} className="border-t">
                  <td className="p-2 font-black">{r.service_name}</td><td className="p-2">{r.code || "—"}</td><td className="p-2 capitalize">{r.category || "—"}</td>
                  <td className="p-2 font-bold">₦{Number(r.nhis_price || r.private_price || 0).toLocaleString()}</td>
                  <td className="p-2">{r.is_nhis_covered === false ? <span className="bg-[#DC2626] text-white px-2 py-0.5 rounded-full text-[10px] font-black">NOT COVERED</span> : <span className="bg-[#059669] text-white px-2 py-0.5 rounded-full text-[10px] font-black">✓ COVERED</span>}</td>
                  <td className="p-2">{r.copay_percent ?? 10}%</td>
                  <td className="p-2">{r.requires_approval ? <span className="bg-[#D97706] text-white px-2 py-0.5 rounded-full text-[10px] font-black">YES — PREAUTH</span> : "No"}</td>
                </tr>))}</tbody></table>
            </div>
            {tariffRows.length === 0 && <p className="text-xs text-gray-500 mt-2">Search a drug, lab test or scan above. If it is not found, do not approve it as covered until NHIS/HMO confirms.</p>}
          </div>
        )}
      </div>
      <div className="text-center text-[11px] text-gray-500 mt-3 pb-2">NHIS Desk • NHIS pays 10% of drugs only • HMO pays all • Labs / scans ₦0 for patient • Spouse has no age limit • Child dependant over 18 is NOT eligible</div>
    </div>
  );
};
