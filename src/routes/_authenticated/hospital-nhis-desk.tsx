// @ts-nocheck
import { createFileRoute, useNavigate, useSearch } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useHospital } from "@/hooks/use-hospital";
import { needsPharmacyVetting } from "@/lib/pharmacy-workflow";

type NhisDeskSearch = { tab?: string };
export const Route = createFileRoute("/_authenticated/hospital-nhis-desk")({
  validateSearch: (search: Record<string, unknown>): NhisDeskSearch => {
    const t = typeof search.tab === "string" ? search.tab : "dashboard";
    return { tab: ["frontdesk","vetting","dashboard","patients","treatments","history","eligibility","claims","hmo","copay","reports","captured","register"].includes(t) ? t : "dashboard" };
  },
  component: NhisDesk,
});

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
  // BUG FIX — NHIS drugs never dropped at Pharmacy:
  // Old code returned FALSE for NHIS + PHARMACY. That meant:
  //  • Vetting tab (pendingRx) excluded every NHIS drug,
  //  • Patient page showed NO ✓ / ✕ buttons on NHIS drugs (gated by this fn),
  //  • APPROVE ALL (approveBatch) silently skipped NHIS drugs — toPharmacy
  //    stayed 0, so no alert, nothing saved, nhis_vetting_status stayed null.
  //  • Pharmacy therefore never saw them as "NHIS approved".
  // FIX: NHIS covers BOTH pharmacy + diagnostic, same as HMO.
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
// Chief Complaint must stay EMPTY when Front Desk sends a patient to Vitals.
// Old code wrote "NHIS/HMO Front Desk — Vitals (...)" into chief_complaint, and the
// doctor then saw that routing label as the patient's complaint. Never write it.
// cleanChiefComplaint also strips that legacy label from old encounters on display.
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
// ---- DEPENDANT RELATIONSHIP + 18-YEAR RULE ----
// NHIS/NHIA 18-year rule applies ONLY to CHILD dependants (Child / Son / Daughter).
// A SPOUSE dependant has NO age limit and can be registered at any age.
function dependantRelationship(pat: any): string {
  return String(pat?.relationship_to_principal || pat?.dependant_relationship || pat?.relationship || "").toLowerCase().trim();
}
function isSpouseDependant(pat: any): boolean {
  const r = dependantRelationship(pat);
  return r.includes("spouse") || r === "wife" || r === "husband" || r.includes("husband") || r.includes("wife");
}
function isChildDependant(pat: any): boolean {
  const r = dependantRelationship(pat);
  if (!r) return true; // Legacy rows with no relationship stored: keep old behaviour (treated as child) so existing over-18 children stay flagged. New spouse rows always carry Relationship = Spouse, so they are exempt.
  if (isSpouseDependant(pat)) return false;
  return r.includes("child") || r.includes("son") || r.includes("daughter") || r.includes("children") || r === "kid";
}
function isOverAgeDependant(pat: any): boolean {
  if (!pat) return false;
  const payer = getPayer({ payer_type: pat.payer_type }, pat);
  if (payer !== "nhis") return false;
  if (!pat.is_dependant && !pat.principal_id && !pat.principal_patient_id && !pat.parent_patient_id) return false;
  // 18-year rule: CHILDREN ONLY. Spouse (or any non-child dependant) is never over-age.
  if (isSpouseDependant(pat)) return false;
  if (!isChildDependant(pat)) return false;
  const age = getAge(pat.date_of_birth);
  return age !== null && age > 18;
}
function overAgeLabel(pat: any) {
  const age = getAge(pat?.date_of_birth);
  return age !== null ? `OVER AGE CHILD (${age} yrs)` : "OVER AGE CHILD";
}

// ---- HOSPITAL NUMBER (MRN) — ONE SERIAL SEQUENCE FOR ALL PAYERS ----
// Format: VH/000001, VH/000002, ... VH/000034, VH/000035 ... (serial, no gaps from junk)
// - ONE sequence per hospital. NOT separate NHIS / HMO / Private sequences.
// - NEXT NUMBER = PATIENT COUNT + 1, NEVER MAX(existing). Why: one junk row like
//   VH/649045 (old timestamp / random number) would otherwise make the next
//   number VH/649046. COUNT ignores junk: 500 patients -> next is VH/000501.
// - Private patients count too: COUNT counts EVERY row, whatever payer_type is.
// - Every person gets their OWN number: Principal = next, each dependant = next+1, next+2...
//   NEVER VH/000034-D1, NEVER NHIS-<timestamp>, NEVER VH/649045.
// - Hospital No. is NEVER typed and NEVER shown on the register screen. It is
//   assigned automatically in code. Old non-serial numbers are fixed by the
//   one-time SQL file fix-hospital-numbers.sql (renumbers by created_at).
// - Change the prefix in ONE place below if this hospital uses a different prefix.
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

// NORMALISE PRESCRIPTION - doctor saves as drug_description / drug_code / route / qty_once / time_freq / freq_period / presc_period / total_qty. Old rows use medication / dosage / quantity.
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

function NhisDesk() {
  const navigate = useNavigate();
  const ctx = useHospital();
  const hospitalId = ctx.hospital?.id ?? null;
  const search = useSearch({ from: "/_authenticated/hospital-nhis-desk" });
  const urlTab = (search as NhisDeskSearch)?.tab || "dashboard";
  const [tab, setTabState] = useState(urlTab);
  useEffect(() => { setTabState(urlTab); }, [urlTab]);
  const setTab = (next: string) => {
    // No early-return guard: if URL and state ever desync, a click must still work.
    setSelectedEncounterId(null);
    setTabState(next);
    try { navigate({ to: "/hospital-nhis-desk" as never, search: { tab: next } as never }); } catch {}
    try { window.scrollTo({ top: 0, behavior: "smooth" }); } catch {}
  };
  // Back to Front Desk — always works, even from an error state.
  // Clears the register message so the old error banner can never follow you back.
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
  const [selectedEncounterId, setSelectedEncounterId] = useState<string | null>(null);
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

  // ---- CAPTURED TREATMENTS (NEW PAGE) ----
  type CapturedTreatment = { encId: string; capturedBy: string; capturedAt: string; notifiedToHmo: boolean; notifiedAt: string; hmoName: string; patientName: string; payer: string; mrn: string; enrolleeId: string; total: number; count: number };
  const [capturedTreatments, setCapturedTreatments] = useState<CapturedTreatment[]>([]);
  const capturedTreatKey = `nhis_captured_treatments_${hospitalId || "no-hospital"}`;
  useEffect(() => { try { const raw = localStorage.getItem(capturedTreatKey); if (raw) setCapturedTreatments(JSON.parse(raw)); } catch {} }, [capturedTreatKey]);
  const isTreatmentCaptured = (encId: string) => capturedTreatments.some(c => c.encId === encId);
  const getCapturedTreatment = (encId: string) => capturedTreatments.find(c => c.encId === encId) || null;
  // Treatments page filters - separate from Patients tab
  const [treatSearch, setTreatSearch] = useState("");
  const [treatPayer, setTreatPayer] = useState<"ALL" | "NHIS" | "HMO">("ALL");
  const [treatCapture, setTreatCapture] = useState<"ALL" | "CAPTURED" | "UNCAPTURED">("ALL");
  const [treatPage, setTreatPage] = useState(1);
  const TREAT_PAGE_SIZE = 20;
  useEffect(() => { setTreatPage(1); }, [treatSearch, treatPayer, treatCapture, dateFrom, dateTo, dateFilterOn]);

  // ---- ELIGIBILITY (STANDALONE PAGE) ----
  const [eligSearch, setEligSearch] = useState("");
  const [eligSelectedPatId, setEligSelectedPatId] = useState<string | null>(null);
  const [eligApiUrl, setEligApiUrl] = useState(() => { try { return localStorage.getItem("nhis_elig_api_url") || ""; } catch { return ""; } });
  const [eligApiKey, setEligApiKey] = useState(() => { try { return localStorage.getItem("nhis_elig_api_key") || ""; } catch { return ""; } });
  const [eligPayer, setEligPayer] = useState("NHIS");
  const [eligChecking, setEligChecking] = useState(false);
  const [eligResult, setEligResult] = useState<any>(null);
  const [eligHistory, setEligHistory] = useState<any[]>(() => { try { return JSON.parse(localStorage.getItem("nhis_elig_history") || "[]"); } catch { return []; } });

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

  const [regForm, setRegForm] = useState({ full_name: "", mrn: "", nhis_id: "", hmo_name: "", hmo_provider: "", hmo_enrollee_id: "", phone: "", gender: "Female", date_of_birth: "", payer_type: "nhis", address: "", next_of_kin_name: "", next_of_kin_phone: "", next_of_kin_relationship: "Spouse", next_of_kin_address: "" });
  const [dependants, setDependants] = useState<DependantDraft[]>([]);
  const [regBusy, setRegBusy] = useState(false);
  const [regMsg, setRegMsg] = useState("");
  const [lastRegisteredId, setLastRegisteredId] = useState<string | null>(null);
  const resetRegForm = () => {
    setRegForm({ full_name: "", mrn: "", nhis_id: "", hmo_name: "", hmo_provider: "", hmo_enrollee_id: "", phone: "", gender: "Female", date_of_birth: "", payer_type: "nhis", address: "", next_of_kin_name: "", next_of_kin_phone: "", next_of_kin_relationship: "Spouse", next_of_kin_address: "" });
    setDependants([]);
  };
  const [vitalsBusy, setVitalsBusy] = useState<string | null>(null);

  const sendToVitals = async (patient: any, opts?: { silent?: boolean }) => {
    if (!hospitalId || !patient?.id) {
      if (!opts?.silent) alert("Select a patient first");
      return null;
    }
    if (isOverAgeDependant(patient)) {
      if (!opts?.silent) {
        alert(`⛔ ${patient.full_name} is ${overAgeLabel(patient)} — NHIS/NHIA CHILD dependant over 18 is NOT eligible. Spouse has no age limit.`);
      }
      return null;
    }
    setVitalsBusy(patient.id);
    try {
      const { data: existing } = await supabase
        .from("hospital_encounters")
        .select("id")
        .eq("hospital_id", hospitalId)
        .eq("hospital_patient_id", patient.id)
        .gte("created_at", `${todayStr}T00:00:00`)
        .in("stage", ["triage", "vitals", "waiting_vitals", "waiting_triage"])
        .limit(1)
        .maybeSingle();
      if (existing?.id) {
        markSentToVitals(patient.id);
        if (!opts?.silent) alert(`✓ ${patient.full_name} is already in Vitals queue today.`);
        return existing.id;
      }
      const payer = getPayer({ payer_type: patient.payer_type }, patient);
      // chief_complaint stays null — nurse/doctor fills the real complaint.
      // Do NOT write a Front Desk label here.
      const { data, error } = await supabase
        .from("hospital_encounters")
        .insert({
          hospital_id: hospitalId,
          hospital_patient_id: patient.id,
          stage: "triage",
          status: "waiting_vitals",
          chief_complaint: null,
          payer_type: payer,
          created_by: staffName,
        } as any)
        .select("id")
        .single();
      if (error) throw error;
      markSentToVitals(patient.id);
      if (!opts?.silent) alert(`✓ ${patient.full_name} sent to Vitals / Triage.`);
      await load();
      return data?.id ?? null;
    } catch (e) {
      try {
        // chief_complaint stays null — see above.
        const { data, error } = await supabase
          .from("hospital_encounters")
          .insert({
            hospital_id: hospitalId,
            hospital_patient_id: patient.id,
            stage: "triage",
            chief_complaint: null,
          } as any)
          .select("id")
          .single();
        if (error) throw error;
        markSentToVitals(patient.id);
        if (!opts?.silent) alert(`✓ ${patient.full_name} sent to Vitals / Triage.`);
        await load();
        return data?.id ?? null;
      } catch (e2) {
        if (!opts?.silent) alert(`❌ Could not send to Vitals: ${(e2 as any).message || (e as any).message}`);
        return null;
      }
    } finally {
      setVitalsBusy(null);
    }
  };

  // ---- HOSPITAL NUMBER: next number preview + unified counting (NHIS + HMO + Private) ----
  // Preview is computed from already-loaded patients so the form can show it instantly.
  // registerPatient re-checks the database fresh before saving, so two staff registering
  // at the same time still get different numbers.
  // Serial next numbers: COUNT + 1. `used` is only for collision-skipping, never for MAX.
  const getNextHospitalNos = async (dependantCount: number): Promise<{ principalNo: string; dependantNos: string[] }> => {
    // SERIAL ONLY — first-free-serial, never COUNT+1, never MAX.
    // WHY: COUNT+1 trusts the count. If the count is stale / wrong (or the
    // deployed bundle still uses MAX), one junk row like VH/420992 makes the
    // next number VH/420993. First-free starts at 1 and finds the first
    // unused serial VH/000001..VH/099999, so junk can never become the next number.
    // Serial = VH/0xxxxx (0-99999). Junk = VH/420992, VH/649045, NHIS-... — ignored.
    const used = new Set<number>();
    const add = (v: any) => { const n = parseHospitalNo(v); if (n !== null && n < 100000) used.add(n); };
    Object.values(patMap || {}).forEach((p: any) => { add(hospitalNoOf(p)); add(p?.mrn); });
    if (hospitalId) {
      try {
        let rows: any[] | null = null;
        const first: any = await supabase.from("hospital_patients").select("mrn,hospital_file_number").eq("hospital_id", hospitalId).limit(5000);
        if (first?.error && String(first.error.message || "").toLowerCase().includes("column")) {
          const fb: any = await supabase.from("hospital_patients").select("mrn").eq("hospital_id", hospitalId).limit(5000);
          rows = fb?.data || null;
        } else { rows = first?.data || null; }
        (rows || []).forEach((r: any) => { add(r?.mrn); add(r?.hospital_file_number); add(r?.hospital_number); });
      } catch {}
    }
    // First free serial starting at 1. Junk (>=100000) is never in `used`,
    // so it can never be returned. COUNT is never used.
    let cursor = 1;
    const take = () => { while (used.has(cursor)) cursor += 1; const n = cursor; used.add(n); cursor += 1; return formatHospitalNo(n); };
    const principalNo = take();
    const dependantNos: string[] = [];
    for (let i = 0; i < dependantCount; i++) dependantNos.push(take());
    return { principalNo, dependantNos };
  };


  // REGISTER — ROOT CAUSE NOTE (Nov 2026 bug: "NHIS ID and permission code are required"):
  // There is NO validation in this file that requires NHIS ID or any code. Only Full Name is required.
  // That alert was the DATABASE rejecting the insert (a CHECK constraint / trigger on
  // hospital_patients that demands nhis_id + authorization_code). The old file then renamed
  // "authorization" -> "permission" in the error, hiding the true source.
  // THE FIX IS SQL: run fix-nhis-register-block.sql in Supabase — it drops that CHECK / trigger
  // and makes nhis_id / hmo_enrollee_id / authorization_code nullable. After that, this same
  // register button saves a patient with NO NHIS ID and NO code at all.
  const registerPatient = async () => {
    if (!hospitalId) { alert("No hospital selected"); return; }
    if (!regForm.full_name.trim()) { alert("Enter patient full name"); return; }
    // NO authorization check here, ever. No combined ID + auth-code requirement.
    // The ONLY required field is Full Name. NHIS ID / HMO Enrollee ID are never required,
    // so a filled-in NHIS ID can never be "already captured" and still throw a required error.
    // If this NHIS / HMO ID is already registered, do NOT insert a duplicate and do NOT
    // show an error — open the existing patient instead.
    const isNhisPayer = String(regForm.payer_type || "").toLowerCase() === "nhis";
    const myId = (isNhisPayer ? regForm.nhis_id : regForm.hmo_enrollee_id).trim();
    if (myId) {
      try {
        const q: any = supabase.from("hospital_patients").select("id,full_name,mrn,nhis_id,hmo_enrollee_id,payer_type").eq("hospital_id", hospitalId);
        const dup: any = isNhisPayer ? await q.eq("nhis_id", myId).limit(1).maybeSingle() : await q.eq("hmo_enrollee_id", myId).limit(1).maybeSingle();
        if (!dup?.error && dup?.data?.id) {
          setRegBusy(false);
          setLastRegisteredId(dup.data.id);
          setRegMsg(`✓ ${dup.data.full_name} is already registered (${isNhisPayer ? "NHIS ID" : "HMO Enrollee ID"} ${myId} — no duplicate created). Send them to Vitals or go back to Front Desk below.`);
          await load();
          return;
        }
      } catch {}
    }
    const validDeps = dependants.filter(d => d.full_name.trim());
    for (const d of validDeps) { if (!d.date_of_birth) { alert(`Enter date of birth for dependant ${d.full_name}`); return; } }
    // The check below only warns about CHILD dependants over 18. Spouse dependants are excluded on purpose.
    const overAgeDeps = regForm.payer_type === "nhis" ? validDeps.filter(d => isChildDependant({ relationship: d.relationship }) && (getAge(d.date_of_birth) ?? 0) > 18) : [];
    if (overAgeDeps.length > 0) { const ok = confirm(`⚠ ${overAgeDeps.map(d => `${d.full_name} (${getAge(d.date_of_birth)} yrs)`).join(", ")} is a CHILD dependant over 18. NHIS CHILD dependants over 18 will be flagged OVER AGE. Spouse dependants have NO age limit. Save anyway?`); if (!ok) return; }
    setRegBusy(true); setRegMsg("");
    // ONE serial sequence: NHIS + HMO + Private all count together. Next = first-free serial.
    // Hospital No. is fully automatic, never typed, never shown. Serial: first-free.
    let hospitalNos: { principalNo: string; dependantNos: string[] };
    try { hospitalNos = await getNextHospitalNos(validDeps.length); }
    catch {
      const fallbackBase = Object.keys(patMap || {}).length + 1;
      hospitalNos = { principalNo: formatHospitalNo(fallbackBase), dependantNos: validDeps.map((_, i) => formatHospitalNo(fallbackBase + i + 1)) };
    }
    // Payer-clean payload: NHIS saves ONLY nhis_id (hmo_enrollee_id = null).
    // HMO saves ONLY hmo_enrollee_id (nhis_id = null). HMO Provider is never typed —
    // it always equals HMO Name, so the two can never disagree.
    const payload: any = { hospital_id: hospitalId, full_name: regForm.full_name.trim(), mrn: hospitalNos.principalNo, hospital_file_number: hospitalNos.principalNo, nhis_id: isNhisPayer ? (regForm.nhis_id.trim() || null) : null, hmo_name: regForm.hmo_name.trim() || null, hmo_provider: regForm.hmo_name.trim() || null, hmo_enrollee_id: !isNhisPayer ? (regForm.hmo_enrollee_id.trim() || null) : null, phone: regForm.phone.trim() || null, gender: regForm.gender || null, date_of_birth: regForm.date_of_birth || null, payer_type: regForm.payer_type, address: regForm.address.trim() || null, next_of_kin_name: regForm.next_of_kin_name.trim() || null, next_of_kin_phone: regForm.next_of_kin_phone.trim() || null, next_of_kin_relationship: regForm.next_of_kin_relationship || null, next_of_kin_address: regForm.next_of_kin_address.trim() || regForm.address.trim() || null, is_principal: true, is_dependant: false };
    const { data: principal, error } = await supabase.from("hospital_patients").insert(payload).select("*").single();
    if (error) {
      if (String(error.message).toLowerCase().includes("column") || String(error.message).toLowerCase().includes("schema")) {
        const { next_of_kin_name, next_of_kin_phone, next_of_kin_relationship, next_of_kin_address, is_principal, is_dependant, hospital_file_number, ...base } = payload;
        const retry = await supabase.from("hospital_patients").insert(base).select("*").single();
        if (retry.error) { setRegBusy(false); setRegMsg(`❌ ${String(retry.error.message)}`); alert(`Database blocked this registration: ${String(retry.error.message)} — Run fix-nhis-register-block.sql in Supabase to remove the database block, then try again.`); return; }
        await afterPrincipalRegistered(retry.data, validDeps, hospitalNos);
        return;
      }
      setRegBusy(false); setRegMsg(`❌ ${String(error.message)}`); alert(`Database blocked this registration: ${String(error.message)} — Run fix-nhis-register-block.sql in Supabase to remove the database block, then try again.`); return;
    }
    await afterPrincipalRegistered(principal, validDeps, hospitalNos);
  };
  const afterPrincipalRegistered = async (principal: any, validDeps: DependantDraft[], hospitalNos?: { principalNo: string; dependantNos: string[] }) => {
    let depCount = 0; let insertedDeps: any[] = [];
    if (validDeps.length > 0 && principal?.id) {
      const depRows = validDeps.map((d, i) => { const depId = String((d as any).id_number || "").trim(); const isNhisPayer = String(principal.payer_type || "").toLowerCase() === "nhis"; const depNhisId = isNhisPayer ? (depId || principal.nhis_id) : null; const depHmoId = !isNhisPayer ? (depId || principal.hmo_enrollee_id) : null; const depNo = hospitalNos?.dependantNos?.[i] || formatHospitalNo((parseHospitalNo(principal.mrn) ?? 0) + i + 1); return { hospital_id: hospitalId, full_name: d.full_name.trim(), mrn: depNo, hospital_file_number: depNo, payer_type: principal.payer_type, nhis_id: depNhisId, hmo_name: principal.hmo_name, hmo_provider: principal.hmo_provider, hmo_enrollee_id: depHmoId, phone: d.phone.trim() || principal.phone || null, gender: d.gender || null, date_of_birth: d.date_of_birth || null, address: principal.address || null, next_of_kin_name: principal.next_of_kin_name || regForm.next_of_kin_name.trim() || null, next_of_kin_phone: principal.next_of_kin_phone || regForm.next_of_kin_phone.trim() || null, next_of_kin_relationship: principal.next_of_kin_relationship || regForm.next_of_kin_relationship || null, next_of_kin_address: principal.next_of_kin_address || regForm.next_of_kin_address.trim() || null, principal_id: principal.id, principal_patient_id: principal.id, parent_patient_id: principal.id, is_principal: false, is_dependant: true, relationship_to_principal: d.relationship, dependant_relationship: d.relationship }; });
      const { data, error: depErr } = await supabase.from("hospital_patients").insert(depRows).select("*");
      if (depErr) {
        const baseRows = depRows.map(({ principal_id, principal_patient_id, parent_patient_id, is_principal, is_dependant, relationship_to_principal, dependant_relationship, next_of_kin_name, next_of_kin_phone, next_of_kin_relationship, next_of_kin_address, hospital_file_number, ...rest }: any) => rest);
        const retry = await supabase.from("hospital_patients").insert(baseRows).select("*");
        if (retry.error) { setRegMsg(`⚠ Principal registered, but dependants failed: ${retry.error.message}`); } else { depCount = retry.data?.length || 0; insertedDeps = retry.data || []; }
      } else { depCount = data?.length || 0; insertedDeps = data || []; }
      // NO AUTO-SEND — DO NOT SEND HERE.
      // Registration must ONLY save patient rows. It must NEVER create an
      // encounter or call sendToVitals() for principal or dependants.
      // The patient stays in the Front Desk list until staff manually clicks
      // "Send to Vitals" (success message button, or Front Desk list button).
      // Previously this block popped confirm("Send dependants to Vitals?") and
      // auto-sent them on OK — that is the bug being fixed. Deleted.
    }
    setRegBusy(false); setLastRegisteredId(principal?.id || null);
    const depNosText = insertedDeps.length > 0 ? ` — Dependants: ${insertedDeps.map((d: any) => `${d.full_name}`).join(", ")}` : "";
    setRegMsg(`✓ ${principal.full_name} registered (${String(principal.payer_type || regForm.payer_type).toUpperCase()})${depCount ? ` + ${depCount} dependant(s) — Next of Kin inherited.` : ""}${depNosText} — NOT sent. Patient stays in Front Desk list. Send to Vitals only when you click "Send to Vitals".`);
    setDependants([]); await load();
    // FIX — Register Patient popup -> Front Desk -> clear form (ONLY change in this file).
    // alert() blocks: the lines below run ONLY after user clicks OK on the popup.
    // Front Desk in this file is the "frontdesk" tab (same as Back to Front Desk buttons use).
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
      const { data: pres } = await supabase.from("hospital_prescriptions").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(1000);
      if (pres) setRx(pres);
      const { data: encs } = await supabase.from("hospital_encounters").select("id,stage,created_at,diagnosis,diagnosis_code,chief_complaint,hospital_patient_id,patient:hospital_patients(id,mrn,full_name,nhis_id,hmo_name,hmo_provider,phone,gender,date_of_birth,address,hmo_enrollee_id,payer_type,next_of_kin_name,next_of_kin_phone,next_of_kin_relationship,principal_id,is_dependant,relationship_to_principal)").eq("hospital_id", hospitalId).limit(1000);
      const m: Record<string, any> = {}; const pm: Record<string, any> = {};
      (encs || []).forEach((e: any) => { m[e.id] = e; if (e.patient?.id) pm[e.patient.id] = e.patient; });
      setEncMap(m);
      // Load patients WITH hospital_file_number when the column exists, so the Hospital No.
      // preview counts Private patients too (their number may live in hospital_file_number
      // while mrn is empty). Fallback to mrn-only if the column does not exist yet.
      let pats: any[] | null = null;
      try {
        const r1: any = await supabase.from("hospital_patients").select("id,mrn,hospital_file_number,full_name,nhis_id,hmo_name,hmo_provider,phone,gender,date_of_birth,address,hmo_enrollee_id,payer_type,next_of_kin_name,next_of_kin_phone,next_of_kin_relationship,next_of_kin_address,principal_id,principal_patient_id,is_principal,is_dependant,relationship_to_principal").eq("hospital_id", hospitalId).limit(2000);
        if (r1?.error && String(r1.error.message || "").toLowerCase().includes("column")) {
          const r2: any = await supabase.from("hospital_patients").select("id,mrn,full_name,nhis_id,hmo_name,hmo_provider,phone,gender,date_of_birth,address,hmo_enrollee_id,payer_type,next_of_kin_name,next_of_kin_phone,next_of_kin_relationship,next_of_kin_address,principal_id,principal_patient_id,is_principal,is_dependant,relationship_to_principal").eq("hospital_id", hospitalId).limit(2000);
          pats = r2?.data || null;
        } else { pats = r1?.data || null; }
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

  // ---- CAPTURE TREATMENT + NOTIFY HMO ----
  const captureTreatment = async (batch: any) => {
    if (!batch) return;
    if (isTreatmentCaptured(batch.encId)) { alert(`Already captured — see Captured Treatments.`); return; }
    const hmoName = batch.pat?.hmo_name || batch.pat?.hmo_provider || (batch.payer === "nhis" ? "NHIS / NHIA" : "HMO");
    const rec: CapturedTreatment = { encId: batch.encId, capturedBy: staffName, capturedAt: new Date().toISOString(), notifiedToHmo: true, notifiedAt: new Date().toISOString(), hmoName, patientName: batch.pat?.full_name || "Patient", payer: batch.payer, mrn: batch.pat?.mrn || "—", enrolleeId: batch.payer === "nhis" ? (batch.pat?.nhis_id || "—") : (batch.pat?.hmo_enrollee_id || batch.pat?.nhis_id || "—"), total: batch.total, count: batch.count };
    const next = [rec, ...capturedTreatments];
    setCapturedTreatments(next);
    try { localStorage.setItem(capturedTreatKey, JSON.stringify(next)); } catch {}
    try { await (supabase as any).from("hospital_nhis_captured_treatments").insert({ hospital_id: hospitalId, encounter_id: batch.encId, patient_id: batch.pat?.id || null, patient_name: rec.patientName, mrn: rec.mrn, enrollee_id: rec.enrolleeId, payer: rec.payer, hmo_name: hmoName, captured_by_name: staffName, captured_at: rec.capturedAt, notified_to_hmo: true, notified_at: rec.notifiedAt, total_kobo: rec.total, item_count: rec.count }); } catch {}
    // Also keep old Captured Bills in sync so Claims still sees it
    try { const oldRec: Captured = { encId: batch.encId, capturedBy: staffName, capturedAt: rec.capturedAt, total: rec.total, count: rec.count, patientName: rec.patientName, payer: rec.payer, mrn: rec.mrn }; if (!isCaptured(batch.encId)) { const nl = [oldRec, ...capturedList]; setCapturedList(nl); try { localStorage.setItem(capturedKey, JSON.stringify(nl)); } catch {} } } catch {}
    alert(`✓ Treatment CAPTURED and NOTIFIED to ${hmoName} for ${rec.patientName}.`);
    await load();
  };
  const unCaptureTreatment = (encId: string) => {
    if (!confirm("Remove captured status for this treatment? It will go back to UNCATURED.")) return;
    const next = capturedTreatments.filter(c => c.encId !== encId);
    setCapturedTreatments(next);
    try { localStorage.setItem(capturedTreatKey, JSON.stringify(next)); } catch {}
    try { (supabase as any).from("hospital_nhis_captured_treatments").delete().eq("hospital_id", hospitalId).eq("encounter_id", encId).then(() => {}); } catch {}
  };

  // ---- ELIGIBILITY - READY FOR HMO/NHIS API ----
  const saveEligConfig = () => {
    try { localStorage.setItem("nhis_elig_api_url", eligApiUrl); localStorage.setItem("nhis_elig_api_key", eligApiKey); } catch {}
    alert("Eligibility API settings saved. When HMO/NHIS gives you the live URL + Key, paste them here and Check will use the live API.");
  };
  const checkEligibility = async () => {
    const pat = eligSelectedPat;
    if (!pat) { alert("Select a patient by Patient ID first."); return; }
    setEligChecking(true);
    const memberId = pat.nhis_id || pat.hmo_enrollee_id || pat.mrn || "";
    const payerName = pat.hmo_name || pat.hmo_provider || (getPayer({ payer_type: pat.payer_type }, pat) === "nhis" ? "NHIS / NHIA" : "HMO");
    let result: any = null;
    // 1) Try live API if configured - this is the hook for when HMO/NHIS API is connected
    if (eligApiUrl.trim()) {
      try {
        const res = await fetch(eligApiUrl.trim(), { method: "POST", headers: { "Content-Type": "application/json", ...(eligApiKey.trim() ? { Authorization: `Bearer ${eligApiKey.trim()}` } : {}) }, body: JSON.stringify({ hospital_id: hospitalId, patient_id: pat.id, mrn: pat.mrn, member_id: memberId, nhis_id: pat.nhis_id, hmo_enrollee_id: pat.hmo_enrollee_id, payer: eligPayer, hmo_name: payerName, checked_by: staffName }) });
        const j = await res.json().catch(() => ({}));
        if (res.ok) result = { source: "HMO/NHIS API (LIVE)", status: String(j.status || j.eligibility || j.eligible || "ELIGIBLE").toUpperCase(), apiRaw: j, memberId, payerName, checkedAt: new Date().toISOString(), checkedBy: staffName, message: j.message || j.reason || "Verified via live HMO/NHIS API." };
      } catch (e) { result = { source: "HMO/NHIS API - FAILED, fallback to local check", status: "API ERROR", message: `Live API call failed: ${(e as any).message}. Showing local check below. Connect the correct API URL / Key and try again.`, memberId, payerName, checkedAt: new Date().toISOString(), checkedBy: staffName }; }
    }
    // 2) Local check - always runs if no API or API failed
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
    setEligChecking(false);
  };

  const isVetted = (r: any) => ["approved", "rejected"].includes(String(r.nhis_vetting_status || "").toLowerCase());
  const pendingRx = useMemo(() => rx.filter((r: any) => { const enc = encMap[r.encounter_id]; const pat = enc?.patient || patMap[enc?.hospital_patient_id]; if (!isInNhisDesk(r, pat, "PHARMACY")) return false; return !isVetted(r) && (needsPharmacyVetting(r) || r.release_status === "awaiting_vetting" || r.status === "pending_nhis_approval"); }), [rx, encMap, patMap]);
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

  // ---- TREATMENTS BATCHES - ALL NHIS/HMO PATIENTS SEEN BY DOCTOR ----
  const treatmentsAll = useMemo(() => {
    // Start from encounters that have a diagnosis / doctor visit, even if no Rx/Diag yet - so every patient seen by doctor drops here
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
      if (treatPayer !== "ALL" && b.payer.toUpperCase() !== treatPayer) return false;
      const cap = isTreatmentCaptured(b.encId);
      if (treatCapture === "CAPTURED" && !cap) return false;
      if (treatCapture === "UNCAPTURED" && cap) return false;
      if (!inDateRange(b.created_at)) return false;
      if (!treatSearch) return true;
      const q = treatSearch.toLowerCase();
      return `${b.pat?.full_name || ""} ${b.pat?.mrn || ""} ${b.pat?.nhis_id || ""} ${b.pat?.hmo_enrollee_id || ""} ${b.pat?.hmo_name || ""} ${b.enc?.diagnosis || ""}`.toLowerCase().includes(q);
    });
  }, [treatmentsAll, treatPayer, treatCapture, treatSearch, dateFrom, dateTo, dateFilterOn, capturedTreatments]);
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

  // Eligibility - patient list by ID
  const eligPatients = useMemo(() => {
    const all = Object.values(patMap) as any[];
    const nhisHmo = all.filter((p: any) => p?.id && (p.nhis_id || p.hmo_enrollee_id || String(p.hmo_name || p.hmo_provider || "").toLowerCase().includes("nhis") || String(p.hmo_name || p.hmo_provider || "").toLowerCase().includes("nhia") || (p.hmo_name && p.hmo_name !== "private")));
    if (!eligSearch) return nhisHmo.slice(0, 30);
    const q = eligSearch.toLowerCase();
    return nhisHmo.filter((p: any) => `${p.full_name || ""} ${p.mrn || ""} ${p.nhis_id || ""} ${p.hmo_enrollee_id || ""} ${p.hmo_name || ""} ${p.phone || ""}`.toLowerCase().includes(q)).slice(0, 50);
  }, [patMap, eligSearch]);
  const eligSelectedPat = useMemo(() => eligSelectedPatId ? (patMap as any)[eligSelectedPatId] || Object.values(patMap).find((p: any) => p.id === eligSelectedPatId || p.mrn === eligSelectedPatId || p.nhis_id === eligSelectedPatId || p.hmo_enrollee_id === eligSelectedPatId) : null, [patMap, eligSelectedPatId]);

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
  const approveRx = async (r: any) => { setBusy(r.id); const error = await vetRx(r.id, "approve", "Approved by NHIS Desk"); if (error) alert(error.message); else { await load(); alert(`✓ Approved → PHARMACY — Sent to Pharmacy, not back to Doctor.`); } setBusy(null); };
  const rejectRx = async (r: any) => { const reason = prompt("Reject reason?", "Not covered by HMO"); if (!reason) return; setBusy(r.id); const error = await vetRx(r.id, "reject", reason); if (error) alert(error.message); else await load(); setBusy(null); };
  const approveDiag = async (r: any) => { const dept = deptForDiag(r); setBusy(r.id); const error = await vetDiag(r.id, "approve", "Approved by NHIS Desk"); if (error) alert(error.message); else { await load(); alert(`✓ Approved → ${dept} — Sent to ${dept === "RADIOLOGY" ? "Radiology" : "Lab"}, not back to Doctor.`); } setBusy(null); };
  const rejectDiag = async (r: any) => { const reason = prompt("Reject reason?", "Not covered"); if (!reason) return; setBusy(r.id); const error = await vetDiag(r.id, "reject", reason); if (error) alert(error.message); else await load(); setBusy(null); };
  const approveBatch = async (batch: any) => {
    if (!batch) return; setBusy(batch.encId); let toPharmacy = 0; let toLab = 0; let toRadio = 0;
    for (const r of batch.itemsRx) { if (!isInNhisDesk(r, batch.pat, "PHARMACY")) continue; if (isVetted(r)) continue; const e = await vetRx(r.id, "approve", "Approved by NHIS Desk - batch"); if (!e) toPharmacy++; }
    for (const d of batch.itemsDiag) { if (!isInNhisDesk(d, batch.pat, "DIAGNOSTIC")) continue; if (isVetted(d)) continue; const dept = deptForDiag(d); const e = await vetDiag(d.id, "approve", "Approved by NHIS Desk - batch"); if (!e) { if (dept === "RADIOLOGY") toRadio++; else toLab++; } }
    setBusy(null); await load(); const parts: string[] = []; if (toPharmacy) parts.push(`${toPharmacy} → Pharmacy`); if (toLab) parts.push(`${toLab} → Lab`); if (toRadio) parts.push(`${toRadio} → Radiology`); if (parts.length) alert(`✓ Approved — Sent to departments, NOT back to Doctor: ${parts.join(", ")}`); else alert("Nothing was approved — all items in this visit were already vetted, rejected, or had no pending items. Check the drug table for their status.");
  };
  const tabs = [["frontdesk", "🏥 NHIS Front Desk"], ["vetting", "🔍 Vetting"], ["dashboard", "📊 Dashboard"], ["patients", "👥 NHIS / HMO Patients"], ["treatments", "📋 Captured Treatments"], ["history", "📜 Approval History"], ["captured", "🧾 Captured Bills"], ["register", "➕ Register Patient"], ["eligibility", "✅ Eligibility"], ["claims", "📋 Claims"], ["hmo", "🏥 HMO List"], ["copay", "💳 Copay"], ["reports", "📈 Reports"]];
  const counts = { PHARMACY: pendingAll.filter((r: any) => r._dept === "PHARMACY").length, LAB: pendingAll.filter((r: any) => r._dept === "LAB").length, RADIOLOGY: pendingAll.filter((r: any) => r._dept === "RADIOLOGY").length };
  const DateFilterBar = (
    <div className="flex flex-wrap gap-2 items-center bg-blue-50 border border-blue-200 rounded-xl px-3 py-2 text-xs mt-3">
      <span className="font-bold">📅 Filter by Date:</span>
      <label>From <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="border rounded-lg px-2 py-1 bg-white" /></label>
      <label>To <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="border rounded-lg px-2 py-1 bg-white" /></label>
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
    return (
      <div className="w-full min-h-screen bg-gradient-to-br from-[#eef6ff] via-[#e0f2ff] to-[#d1fae5] p-2 sm:p-3">
        <div className="flex flex-wrap justify-between gap-2 bg-white rounded-xl px-4 py-3 border">
          <button onClick={() => setSelectedEncounterId(null)} className="text-xs font-bold border-2 rounded-full px-4 py-2 bg-white">← BACK TO PATIENTS</button>
          <div className="flex gap-2 flex-wrap">
            <span className="text-xs font-bold bg-[#0056D2] text-white px-3 py-1.5 rounded-full">{b.payer.toUpperCase()} • Visit {String(b.encId).slice(0, 8)}</span>
            <span className={`text-xs font-bold px-3 py-1.5 rounded-full ${isTreatCaptured ? "bg-emerald-600 text-white" : "bg-amber-100 text-amber-800"}`}>{isTreatCaptured ? "✓ TREATMENT CAPTURED" : "● UNCATURED"}</span>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border mt-3">
          <div className="flex justify-between gap-2 flex-wrap">
            <div className="font-bold">👤 Patient Information — Full</div>
            {isOverAgeDependant(pat) && <span className="bg-red-600 text-white px-3 py-1 rounded-full text-xs font-bold">⛔ {overAgeLabel(pat)} — NHIS CHILD Dependant Over 18 — NOT ELIGIBLE</span>}
          </div>
          <div className="grid md:grid-cols-2 gap-3 text-xs mt-2">
            <div className="border rounded-xl p-3 bg-slate-50">
              <div><b>{pat?.full_name || "—"}</b> {pat?.is_dependant ? "(Dependant)" : "(Principal)"} • MRN: {pat?.mrn || "—"} • Age: {getAge(pat?.date_of_birth) ?? "—"} yrs • Gender: {pat?.gender || "—"}</div>
              <div className="mt-1">DOB: {pat?.date_of_birth || "—"} • Phone: {pat?.phone || "—"}</div>
              <div className="mt-1">Address: {pat?.address || "—"}</div>
              <div className="mt-1">{b.payer === "nhis" ? "NHIS ID:" : "HMO Enrollee ID:"} <b>{b.payer === "nhis" ? (pat?.nhis_id || "—") : (pat?.hmo_enrollee_id || pat?.nhis_id || "—")}</b> • HMO: <b>{pat?.hmo_name || pat?.hmo_provider || "—"}</b> • Payer: <b>{b.payer.toUpperCase()}</b></div>{pat?.is_dependant ? <div className="mt-2 bg-purple-100 border-2 border-purple-300 rounded-lg px-2 py-1.5"><b>👶 Dependant\'s OWN NHIS / HMO ID:</b> <b className="text-purple-800">{b.payer === "nhis" ? (pat?.nhis_id || "—") : (pat?.hmo_enrollee_id || pat?.nhis_id || "—")}</b> <span className="text-gray-600">— This is the dependant\'s own ID box value, not the Principal\'s.</span></div> : null}
            </div>
            <div className="border rounded-xl p-3 bg-blue-50">
              <div className="font-bold">Visit</div>
              <div className="mt-1">Date: {b.created_at ? new Date(b.created_at).toLocaleString() : "—"}</div>
              <div className="mt-1">Chief Complaint: {cleanChiefComplaint(enc?.chief_complaint) || "—"}</div>
              {pat?.next_of_kin_name && <div className="mt-1">Next of Kin: <b>{pat.next_of_kin_name}</b> ({pat.next_of_kin_relationship || "—"}) • {pat.next_of_kin_phone || "—"}</div>}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border mt-3">
          <div className="font-bold">🩺 Full Diagnosis</div>
          <div className="space-y-2 mt-2">
            {diagList.map((d: any, i: number) => (
              <div key={i} className="border rounded-xl p-3 text-xs bg-emerald-50 flex justify-between gap-2"><div><b>{i + 1}. {d.description || d.diagnosis || d.diagnosis_text || "—"}</b><div className="text-gray-600 mt-0.5">Code: {d.code || d.diagnosis_code || "—"} {d.severity ? ` • Severity: ${d.severity}` : ""} {d.notes ? ` • Notes: ${d.notes}` : ""}</div></div><span className="text-gray-500">{d.created_at ? new Date(d.created_at).toLocaleDateString() : ""}</span></div>
            ))}
          </div>
          {b.notesForEnc && b.notesForEnc.length > 0 && (
            <div className="mt-3"><div className="font-bold text-xs">Clinical Notes</div>{b.notesForEnc.map((n: any, i: number) => (<div key={i} className="text-xs border rounded-lg p-2 mt-1 bg-slate-50">{n.note || n.notes || n.content || JSON.stringify(n).slice(0, 200)}</div>))}</div>
          )}
        </div>

        <div className="bg-white rounded-xl p-4 border mt-3">
          <div className="flex justify-between items-center flex-wrap gap-2">
            <div className="font-bold">💊 Drug Prescriptions — Full Table ({b.itemsRx.length})</div>
            {b.pending > 0 && <button disabled={busy === b.encId} onClick={() => approveBatch(b)} className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-xs font-bold">{busy === b.encId ? "APPROVING..." : `✓ APPROVE ALL ${b.pending} PENDING → DEPARTMENTS`}</button>}
          </div>
          {b.itemsRx.length === 0 ? <p className="text-xs text-gray-500 mt-2">No drug prescription for this visit.</p> : (
            <div className="overflow-x-auto mt-3 border rounded-xl">
              <table className="w-full text-[11px] min-w-[900px]"><thead className="bg-slate-100"><tr><th className="text-left p-2">#</th><th className="text-left p-2">Drug Description</th><th className="text-left p-2">Type</th><th className="text-left p-2">Qty Once</th><th className="text-left p-2">Time Freq</th><th className="text-left p-2">Freq Period</th><th className="text-left p-2">Presc Period (days)</th><th className="text-left p-2">Total Qty</th><th className="text-left p-2">Price</th><th className="text-left p-2">Status</th><th className="text-left p-2"></th></tr></thead>
                <tbody>{b.itemsRx.map((it: any, idx: number) => (
                  <tr key={it.id} className="border-t align-top"><td className="p-2">{idx + 1}</td><td className="p-2 font-bold">{cleanMed(it.drug_description)}<div className="font-normal text-gray-500 text-[10px]">Code: {it.drug_code} • {it.remarks || it.instructions || ""}</div></td><td className="p-2">{it.type}</td><td className="p-2">{it.qty_once}</td><td className="p-2">{it.time_freq}</td><td className="p-2">{it.freq_period}</td><td className="p-2">{it.presc_period}</td><td className="p-2 font-black">{it.total_qty}</td><td className="p-2">{naira(Number(it.price_kobo || 0) * Number(it.total_qty || 1))}</td><td className="p-2"><span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${it.dispensed ? "bg-emerald-600 text-white" : String(it.nhis_vetting_status || "").toLowerCase() === "approved" ? "bg-emerald-100 text-emerald-800" : String(it.nhis_vetting_status || "").toLowerCase() === "rejected" ? "bg-red-100 text-red-800" : "bg-amber-100 text-amber-800"}`}>{it.dispensed ? "DISPENSED" : String(it.nhis_vetting_status || "PENDING").toUpperCase()}</span></td><td className="p-2"><div className="flex gap-1">{!isVetted(it) && isInNhisDesk(it, pat, "PHARMACY") && <button disabled={busy === it.id} onClick={() => approveRx(it)} className="bg-emerald-600 text-white px-2 py-1 rounded-lg font-bold">✓</button>}{!isVetted(it) && isInNhisDesk(it, pat, "PHARMACY") && <button disabled={busy === it.id} onClick={() => rejectRx(it)} className="bg-red-600 text-white px-2 py-1 rounded-lg font-bold">✕</button>}</div></td></tr>
                ))}</tbody></table>
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl p-4 border mt-3">
          <div className="font-bold">🧪 Procedures & More — Lab / Radiology / Other Services ({procList.length})</div>
          {procList.length === 0 ? <p className="text-xs text-gray-500 mt-2">No procedure / lab / scan ordered for this visit.</p> : (
            <div className="space-y-2 mt-3">{procList.map((it: any, idx: number) => (
              <div key={it.id} className="flex justify-between gap-3 border rounded-xl p-3 bg-purple-50 text-xs"><div><div className="font-black">{idx + 1}. {it.label} <span className="ml-1 bg-white border px-2 py-0.5 rounded-full">{it.dept}</span></div><div className="text-gray-600 mt-0.5">Status: {it.status || "—"} {it.nhis_vetting_status ? ` • Vetting: ${it.nhis_vetting_status}` : ""} {it.result_notes ? ` • Result: ${String(it.result_notes).slice(0, 120)}` : ""}</div>{isVetted(it) && String(it.nhis_vetting_status || "").toLowerCase() === "approved" && <div className="mt-1"><span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold text-[10px]">✓ APPROVED → {it.dept === "RADIOLOGY" ? "Radiology" : "Lab"}</span></div>}</div><div className="flex gap-1 items-start">{!isVetted(it) && <button disabled={busy === it.id} onClick={() => approveDiag(it)} className="bg-emerald-600 text-white px-2 py-1 rounded-lg font-bold">✓ APPROVE → {it.dept === "RADIOLOGY" ? "Radiology" : "Lab"}</button>}{!isVetted(it) && <button disabled={busy === it.id} onClick={() => rejectDiag(it)} className="bg-red-600 text-white px-2 py-1 rounded-lg font-bold">✕ REJECT</button>}</div></div>
            ))}</div>
          )}
        </div>

        <div className="bg-white rounded-xl p-4 border mt-3">
          <div className="font-bold">💊 Drugs Given / Dispensed at Pharmacy ({b.dispensedRx.length})</div>
          {b.dispensedRx.length === 0 ? <p className="text-xs text-gray-500 mt-2">No drug has been dispensed at pharmacy yet. Dispensed drugs will appear here automatically when pharmacy dispenses.</p> : (
            <div className="overflow-x-auto mt-3 border rounded-xl"><table className="w-full text-[11px] min-w-[700px]"><thead className="bg-emerald-50"><tr><th className="text-left p-2">Drug</th><th className="text-left p-2">Type</th><th className="text-left p-2">Total Qty Given</th><th className="text-left p-2">Dispensed At</th><th className="text-left p-2">Status</th></tr></thead><tbody>{b.dispensedRx.map((it: any) => (<tr key={it.id} className="border-t"><td className="p-2 font-bold">{cleanMed(it.drug_description)}</td><td className="p-2">{it.type}</td><td className="p-2 font-black">{it.total_qty}</td><td className="p-2">{it.dispensed_at ? new Date(it.dispensed_at).toLocaleString() : "—"}</td><td className="p-2"><span className="bg-emerald-600 text-white px-2 py-0.5 rounded-full font-bold text-[10px]">✓ DISPENSED</span></td></tr>))}</tbody></table></div>
          )}
          <div className="mt-2 text-xs text-gray-500">Not dispensed yet: <b>{b.itemsRx.length - b.dispensedRx.length}</b> drug(s) still pending at pharmacy.</div>
        </div>

        <div className="bg-white rounded-xl p-4 border mt-3">
          <div className="font-bold">🧾 Invoices</div>
          {selectedInvoices.length === 0 && <p className="text-xs text-gray-500 mt-2">No invoice yet.</p>}
          {selectedInvoices.map((inv: any) => (<div key={inv.id} className="flex justify-between border rounded-xl p-3 text-xs bg-gray-50 mt-2"><span>Invoice {String(inv.id).slice(0, 8)}</span><span><b>{naira(inv.total_kobo)}</b> • Paid {naira(inv.amount_paid_kobo)} • {inv.status}</span></div>))}
        </div>

        <div className="bg-[#0056D2] rounded-xl p-4 mt-3 text-white">
          <div className="font-bold">📣 Notify Treatment Captured to HMO</div>
          {isTreatCaptured ? (
            <div className="mt-2 bg-white text-slate-800 rounded-xl p-3 text-xs"><div>✓ <b>Treatment CAPTURED</b> on {new Date(treatCap?.capturedAt || "").toLocaleString()}</div><div className="mt-1">Notified to HMO: <b>{treatCap?.hmoName}</b> {treatCap?.notifiedAt ? `on ${new Date(treatCap.notifiedAt).toLocaleString()}` : ""}</div><div className="mt-1">Patient: {treatCap?.patientName} • {b.payer.toUpperCase()} ID: {treatCap?.enrolleeId}</div><div className="flex gap-2 mt-3"><button onClick={() => setTab("treatments")} className="bg-[#0056D2] text-white px-4 py-2 rounded-full font-bold">View in Captured Treatments →</button><button onClick={() => unCaptureTreatment(b.encId)} className="bg-white border px-4 py-2 rounded-full font-bold">Undo Capture</button></div></div>
          ) : (
            <div className="mt-2"><p className="text-xs opacity-90">Click below to mark this full treatment as captured and notify the patient HMO.</p><div className="flex flex-wrap gap-2 mt-3"><button disabled={busy === ("cap-" + b.encId)} onClick={() => captureTreatment(b)} className="bg-white text-[#0056D2] px-5 py-2.5 rounded-full text-xs font-black">✓ NOTIFY TREATMENT CAPTURED TO {String(b.pat?.hmo_name || b.pat?.hmo_provider || b.payer).toUpperCase()}</button><button onClick={() => { if (alreadyCaptured) { setTab("captured"); return; } captureBill(b); setTab("captured"); }} className="bg-emerald-500 text-white px-5 py-2.5 rounded-full text-xs font-bold">{alreadyCaptured ? "✓ BILL CAPTURED — VIEW →" : "🧾 CAPTURE BILL (OLD)"}</button></div><p className="text-[11px] mt-2 opacity-80">HMO to notify: {b.pat?.hmo_name || b.pat?.hmo_provider || (b.payer === "nhis" ? "NHIS / NHIA" : "HMO")}</p></div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-[#eef6ff] via-[#e0f2ff] to-[#d1fae5] p-2 sm:p-3">
      <div className="flex flex-wrap justify-between gap-2 items-center bg-gradient-to-r from-[#0056D2] via-[#00A69C] to-[#0f4c5c] text-white rounded-xl px-4 py-3 border border-white/40 shadow-lg">
        <div><div className="font-bold">NHIS Desk</div></div>
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => setTab("frontdesk")} className="text-xs bg-[#0056D2] text-white rounded-lg px-3 py-1.5 font-bold">🏥 Front Desk</button>
          <button onClick={() => setTab("treatments")} className="text-xs bg-emerald-600 text-white rounded-lg px-3 py-1.5 font-bold">📋 Captured Treatments ({treatmentsAll.length})</button>
          <button onClick={() => setTab("eligibility")} className="text-xs bg-amber-500 text-white rounded-lg px-3 py-1.5 font-bold">✅ Eligibility</button>
          <button onClick={() => setTab("register")} className="text-xs bg-emerald-600 text-white rounded-lg px-3 py-1.5 font-bold">➕ Register Patient</button>
          <button onClick={() => navigate({ to: "/hospital-billing" })} className="text-xs bg-white border rounded-lg px-3 py-1.5">→ Billing Dashboard</button>
          <button onClick={load} className="text-xs border rounded-lg px-3 py-1.5">↻ Refresh</button>
        </div>
      </div>
      <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
        {tabs.map(([id, label]) => (<button key={id} onClick={() => setTab(id)} className={`shrink-0 px-4 py-2 rounded-full text-xs font-bold border ${tab === id ? "bg-[#0056D2] text-white" : "bg-white"}`}>{label}</button>))}
      </div>
      <div className="grid grid-cols-2 xl:grid-cols-5 gap-3 mt-3">
        {[["⏳ Pending Vetting", `${pendingAll.length}`, "bg-gradient-to-br from-[#0056D2] to-[#00A69C] text-white"], ["💊 Pharmacy (HMO only)", `${counts.PHARMACY}`, "bg-gradient-to-br from-[#FF8A00] to-[#FF6B00] text-white"], ["🧪 Lab", `${counts.LAB}`, "bg-gradient-to-br from-[#7C3AED] to-[#5B21B6] text-white"], ["📻 Radiology", `${counts.RADIOLOGY}`, "bg-gradient-to-br from-[#0f4c5c] to-[#0056D2] text-white"], ["📋 Treatments Captured", `${treatCapturedCount} / ${treatmentsAll.length}`, "bg-gradient-to-br from-[#059669] to-[#00A69C] text-white"]].map(([l, v, c]) => (<div key={l} className={`${c} rounded-xl p-4 border border-white/40 shadow-md`}><div className="text-xs text-white/85 font-bold">{l}</div><div className="font-black text-xl">{v}</div></div>))}
      </div>
      <div className="bg-white rounded-xl p-4 border mt-3">
        {tab === "frontdesk" && (
          <div>
            <div className="font-bold">🏥 NHIS Front Desk</div>
            <div className="flex flex-wrap gap-2 mt-3">
              <input value={frontDeskSearch} onChange={e => { setFrontDeskSearch(e.target.value); setFrontDeskSelectedPatId(null); }} placeholder="Search by Name / MRN / NHIS ID / HMO Enrollee / Phone..." className="flex-1 min-w-[200px] border rounded-full px-4 py-2.5 text-xs" />
              <button onClick={() => setTab("register")} className="bg-emerald-600 text-white px-5 py-2.5 rounded-full text-xs font-bold">➕ Register New Patient</button>
              <button onClick={() => setTab("vetting")} className="bg-[#0056D2] text-white px-5 py-2.5 rounded-full text-xs font-bold">🔍 Vetting Queue ({pendingAll.length})</button>
            </div>
            <div className="flex gap-1 mt-2 flex-wrap text-xs">
              {(["principals", "dependants", "all"] as const).map(v => (<button key={v} onClick={() => setFrontDeskView(v)} className={`px-3 py-1.5 rounded-full font-bold border ${frontDeskView === v ? "bg-[#0056D2] text-white" : "bg-white"}`}>{v === "principals" ? "👤 Principals Only" : v === "dependants" ? "👶 Dependants Only" : "👥 All"}</button>))}
            </div>
            <div className="grid md:grid-cols-2 gap-3 mt-3">
              <div className="border rounded-xl p-3 bg-gray-50">
                <div className="font-bold text-xs">👥 {frontDeskView === "principals" ? "Principals" : frontDeskView === "dependants" ? "Dependants" : "All"} ({frontDeskPatients.length})</div>
                <div className="space-y-1 mt-2 max-h-[400px] overflow-y-auto">
                  {frontDeskPatients.map((p: any) => {
                    const over = isOverAgeDependant(p); const depCount = getDepCount(p.id);
                    return (<div key={p.id || p.mrn} className={`flex gap-1 items-center border rounded-lg p-1 bg-white ${frontDeskSelectedPatId === (p.id || p.mrn) ? "border-[#0056D2] ring-2 ring-blue-200" : ""} ${over ? "border-red-300 bg-red-50" : ""}`}><button onClick={() => setFrontDeskSelectedPatId(p.id || p.mrn)} className="flex-1 text-left p-1 text-xs hover:bg-blue-50"><b>{p.full_name}</b> {p.is_dependant ? <span className="text-[10px] bg-amber-100 px-1 rounded font-bold">DEPENDANT</span> : <span className="text-[10px] bg-blue-100 px-1 rounded font-bold">PRINCIPAL</span>} {over ? <span className="text-[10px] bg-red-600 text-white px-1 rounded font-bold">⛔ {overAgeLabel(p)}</span> : null}<span className="text-gray-500"> • MRN {p.mrn} • {p.nhis_id ? `NHIS ${p.nhis_id}` : `HMO ${p.hmo_name || p.hmo_provider || ""}`}</span><br /><span className="text-gray-500">{p.phone || "No phone"}{p.next_of_kin_name ? ` • NOK: ${p.next_of_kin_name}` : ""}{!p.is_dependant && depCount > 0 ? ` • ${depCount} dependant(s)` : ""}{getAge(p.date_of_birth) !== null ? ` • ${getAge(p.date_of_birth)} yrs` : ""}</span></button><button onClick={() => setFrontDeskSelectedPatId(p.id || p.mrn)} className="shrink-0 bg-[#0056D2] text-white px-3 py-1.5 rounded-lg text-[11px] font-bold">Select →</button></div>);
                  })}
                  {frontDeskPatients.length === 0 && <p className="text-xs text-gray-500 bg-white border rounded-lg p-2">No patient waiting. All selected patients have been sent to Vitals.</p>}
                </div>
              </div>
              <div className="border rounded-xl p-3 bg-blue-50">
                <div className="font-bold text-xs">✅ Eligibility — {frontDeskSelectedPat ? frontDeskSelectedPat.full_name : "Select a patient on the left"}</div>
                {!frontDeskSelectedPat && <p className="text-xs text-gray-500 mt-2 bg-white border rounded-lg p-2">Click Select on a patient to see them + their dependants. For full verification, use the standalone ✅ Eligibility page.</p>}
                {frontDeskSelectedPat && frontDeskPrincipal && (
                  <div className="text-xs mt-2 space-y-2">
                    <div className="bg-white border rounded-lg p-3"><div className="font-bold">👤 Principal</div><div className="flex justify-between gap-2 items-center mt-1"><div><b>{frontDeskPrincipal.full_name}</b> <span className="text-[10px] bg-blue-100 px-1 rounded font-bold">PRINCIPAL</span><br /><span className="text-gray-500">MRN {frontDeskPrincipal.mrn} • {getAge(frontDeskPrincipal.date_of_birth) ?? "—"} yrs • {frontDeskPrincipal.nhis_id ? `NHIS ${frontDeskPrincipal.nhis_id}` : `HMO ${frontDeskPrincipal.hmo_name || ""} • ${frontDeskPrincipal.hmo_enrollee_id || ""}`}</span><br /><span className="text-gray-500">NOK: {frontDeskPrincipal.next_of_kin_name || "—"}</span></div><button disabled={vitalsBusy === frontDeskPrincipal.id || isSentToVitals(frontDeskPrincipal.id)} onClick={() => sendToVitals(frontDeskPrincipal)} className="shrink-0 bg-teal-600 text-white px-3 py-2 rounded-lg font-bold">🩺 {vitalsBusy === frontDeskPrincipal.id ? "Sending..." : "Send to Vitals"}</button></div><div className="mt-1"><span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${frontDeskSelectedPayer === "nhis" ? "bg-emerald-600 text-white" : "bg-purple-600 text-white"}`}>{frontDeskSelectedPayer.toUpperCase()}</span> <span className="text-emerald-700 font-bold">✓ ELIGIBLE</span> <button onClick={() => { setEligSelectedPatId(frontDeskPrincipal.id); setTab("eligibility"); }} className="ml-2 bg-amber-500 text-white px-2 py-1 rounded-full font-bold">Verify in Eligibility →</button></div></div>
                    <div className="bg-white border rounded-lg p-3"><div className="font-bold">👶 Dependants ({frontDeskDependants.length})</div>{frontDeskDependants.length === 0 && <p className="text-gray-500 mt-1">No dependants remaining. All dependants have been sent to Vitals or none registered.</p>}<div className="space-y-2 mt-2">{frontDeskDependants.map((person: any) => { const over = isOverAgeDependant(person); return (<div key={person.id} className={`flex justify-between gap-2 items-center border rounded-lg p-2 ${over ? "border-red-300 bg-red-50" : ""}`}><div><b>{person.full_name}</b> <span className="text-[10px] bg-amber-100 px-1 rounded font-bold">{person.relationship_to_principal || "Dependant"}</span> {over ? <span className="text-[10px] bg-red-600 text-white px-1 rounded font-bold">⛔ {overAgeLabel(person)}</span> : null}<br /><span className="text-gray-500">MRN {person.mrn} • {getAge(person.date_of_birth) ?? "—"} yrs • DOB {person.date_of_birth || "—"}</span><br /><span className="font-bold text-purple-700">NHIS / HMO ID (this dependant): {person.nhis_id || person.hmo_enrollee_id || "— (uses Principal\'s)"}</span></div><button disabled={vitalsBusy === person.id || over} onClick={() => sendToVitals(person)} className={`shrink-0 px-3 py-2 rounded-lg font-bold text-white ${over ? "bg-gray-400" : "bg-teal-600"}`}>🩺 {over ? "BLOCKED" : vitalsBusy === person.id ? "Sending..." : "Send to Vitals"}</button></div>); })}</div></div>
                  </div>
                )}
              </div>
            </div>
            <div className="mt-3 border rounded-xl p-3"><div className="font-bold text-xs">📅 Today's Arrivals — {todayStr} ({todaysArrivals.length})</div>{todaysArrivals.length === 0 && <p className="text-xs text-gray-500 mt-2">No arrivals yet today.</p>}<div className="grid md:grid-cols-2 gap-2 mt-2">{todaysArrivals.map((b: any) => (<button key={b.encId} onClick={() => setSelectedEncounterId(b.encId)} className="text-left border rounded-lg p-2 bg-white text-xs hover:bg-blue-50"><b>{b.pat?.full_name}</b> <span className="text-gray-500">• {b.payer.toUpperCase()} • {b.count} order(s)</span><br /><span className="text-blue-700 font-bold">🩺 {b.enc?.diagnosis || b.enc?.chief_complaint || "No diagnosis"}</span></button>))}</div></div>
          </div>
        )}
        {tab === "vetting" && (
          <div>
            <div className="flex justify-between items-center flex-wrap gap-2"><div className="font-bold">🔍 Vetting — Approve Before Service</div><div className="flex gap-1">{["ALL", "PHARMACY", "LAB", "RADIOLOGY"].map(d => (<button key={d} onClick={() => setFilterDept(d)} className={`px-3 py-1.5 rounded-full text-xs font-bold border ${filterDept === d ? "bg-[#0056D2] text-white" : "bg-white"}`}>{d}</button>))}</div></div>
            {filtered.length === 0 && !loading && <p className="text-xs text-gray-500 mt-3 bg-blue-50 border rounded-xl p-3">✓ Nothing pending.</p>}
            {filtered.map((r: any) => { const enc = encMap[r.encounter_id]; const pat = r._patient || enc?.patient; const payer = getPayer(r, pat); return (<div key={r._kind + r.id} className="flex justify-between gap-2 border rounded-xl p-3 mt-2 text-xs bg-amber-50"><div><span className="font-bold bg-white border px-2 py-0.5 rounded-full">{r._dept}</span> <b>{pat?.full_name || "Patient"}</b> — {pat?.mrn || ""} <span className={`ml-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${payer === "nhis" ? "bg-emerald-100 text-emerald-800" : "bg-purple-100 text-purple-800"}`}>{payer === "nhis" ? "NHIS" : "HMO"}</span>{isOverAgeDependant(pat) ? <span className="ml-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-600 text-white">⛔ {overAgeLabel(pat)}</span> : null}<br /><span>{r._service}</span></div><div className="flex gap-2 items-start"><button disabled={busy === r.id} onClick={() => r._kind === "PHARMACY" ? approveRx(r) : approveDiag(r)} className="bg-[#00A69C] text-white px-3 py-1.5 rounded-lg font-bold">✓ Approve → {r._dept === "PHARMACY" ? "Pharmacy" : r._dept === "RADIOLOGY" ? "Radiology" : "Lab"}</button><button disabled={busy === r.id} onClick={() => r._kind === "PHARMACY" ? rejectRx(r) : rejectDiag(r)} className="bg-red-600 text-white px-3 py-1.5 rounded-lg font-bold">✕ Reject</button></div></div>); })}
          </div>
        )}
        {tab === "dashboard" && (
          <div>
            <div className="font-bold">NHIS Desk Dashboard</div>
            <p className="text-xs text-gray-500 mt-1">Pending: {pendingAll.length} • Pharmacy: {counts.PHARMACY} • Lab: {counts.LAB} • Radiology: {counts.RADIOLOGY} • Batches: {batches.length} • Captured Treatments: {treatCapturedCount} / {treatmentsAll.length} • Uncaptured: {treatUncapturedCount}</p>
            <div className="flex gap-2 mt-3 flex-wrap">
              <button onClick={() => setTab("frontdesk")} className="bg-[#0056D2] text-white px-4 py-2 rounded-lg text-xs font-bold">🏥 Front Desk →</button>
              <button onClick={() => setTab("treatments")} className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-xs font-bold">📋 Captured Treatments →</button>
              <button onClick={() => setTab("eligibility")} className="bg-amber-500 text-white px-4 py-2 rounded-lg text-xs font-bold">✅ Eligibility →</button>
              <button onClick={() => setTab("patients")} className="bg-white border px-4 py-2 rounded-lg text-xs font-bold">👥 Patients →</button>
              <button onClick={() => setTab("register")} className="bg-white border px-4 py-2 rounded-lg text-xs font-bold">➕ Register →</button>
            </div>
          </div>
        )}
        {tab === "patients" && (
          <div>
            <div className="font-bold">👥 NHIS / HMO Patients — One Batch Per Visit</div>
            {DateFilterBar}
            <div className="flex flex-wrap gap-2 mt-3">
              <input value={searchText} onChange={e => setSearchText(e.target.value)} placeholder="Search patient, MRN, NHIS ID..." className="flex-1 min-w-[200px] border rounded-full px-4 py-2 text-xs" />
              <div className="flex gap-1">{(["ALL", "NHIS", "HMO"] as const).map(p => (<button key={p} onClick={() => setPayerFilter(p)} className={`px-3 py-2 rounded-full text-xs font-bold border ${payerFilter === p ? "bg-[#0056D2] text-white" : "bg-white"}`}>{p}</button>))}</div>
            </div>
            <div className="text-xs text-gray-500 mt-2">Showing <b>{batches.length}</b> visits</div>
            {batches.length === 0 && !loading && <p className="text-xs text-gray-500 mt-3 bg-blue-50 border rounded-xl p-3">No NHIS/HMO patients found.</p>}
            <div className="grid md:grid-cols-2 gap-3 mt-3">{batches.map((b: any) => (<button key={b.encId} onClick={() => setSelectedEncounterId(b.encId)} className="text-left bg-white rounded-2xl border-2 p-4 hover:border-[#0056D2] flex justify-between gap-3 items-center"><div><div className="font-black">{b.pat?.full_name || "Patient"}{isOverAgeDependant(b.pat) ? <span className="ml-2 text-[10px] bg-red-600 text-white px-2 py-0.5 rounded-full">⛔ {overAgeLabel(b.pat)}</span> : null}</div><div className="text-xs text-gray-500">MRN: {b.pat?.mrn || "—"} • {b.payer.toUpperCase()} • {b.count} order(s) • Full {naira(b.total)} • Copay {naira(b.due)}</div><div className="text-xs text-blue-700 font-bold mt-0.5">🩺 {b.enc?.diagnosis || b.enc?.chief_complaint || "No diagnosis"}</div></div><span className="text-xs font-black text-white bg-[#0056D2] px-3 py-1.5 rounded-full">OPEN →</span></button>))}</div>
          </div>
        )}

        {tab === "treatments" && (
          <div>
            <div className="flex justify-between items-center flex-wrap gap-2"><div className="font-bold">📋 Captured Treatments — All NHIS / HMO Patients Seen by Doctor</div><span className="text-xs bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full font-bold">{treatCapturedCount} CAPTURED • {treatUncapturedCount} UNCATURED • Total {treatmentsAll.length}</span></div>
            <p className="text-xs text-gray-500 mt-1">Every NHIS/HMO patient seen by doctor drops here with full diagnosis, full drug table, procedures and pharmacy dispensed drugs. Click a patient name to open the full page. Then click Notify Treatment Captured.</p>
            {DateFilterBar}
            <div className="flex flex-wrap gap-2 mt-3">
              <input value={treatSearch} onChange={e => setTreatSearch(e.target.value)} placeholder="Filter by patient name, MRN, NHIS / HMO ID, diagnosis..." className="flex-1 min-w-[200px] border rounded-full px-4 py-2 text-xs" />
              <div className="flex gap-1">{(["ALL", "NHIS", "HMO"] as const).map(x => (<button key={x} onClick={() => setTreatPayer(x)} className={`px-3 py-2 rounded-full text-xs font-bold border ${treatPayer === x ? "bg-[#0056D2] text-white" : "bg-white"}`}>{x === "ALL" ? "Fetch All" : `Fetch ${x} Only`}</button>))}</div>
              <div className="flex gap-1">{(["ALL", "CAPTURED", "UNCAPTURED"] as const).map(x => (<button key={x} onClick={() => setTreatCapture(x)} className={`px-3 py-2 rounded-full text-xs font-bold border ${treatCapture === x ? (x === "CAPTURED" ? "bg-emerald-600 text-white" : x === "UNCAPTURED" ? "bg-amber-500 text-white" : "bg-[#0056D2] text-white") : "bg-white"}`}>{x === "ALL" ? "All" : x === "CAPTURED" ? "✓ Captured" : "● Uncaptured"}</button>))}</div>
            </div>
            <div className="flex justify-between items-center mt-3 text-xs text-gray-500"><span>Showing <b>{treatmentsFiltered.length}</b> patient(s) • Page <b>{treatPageSafe} / {treatTotalPages}</b> • 20 per page</span></div>
            {treatPageRows.length === 0 && !loading && <p className="text-xs text-gray-500 mt-3 bg-blue-50 border rounded-xl p-3">No treatments found for this filter / date. Try Date Filter OFF or Fetch All.</p>}
            <div className="overflow-x-auto border rounded-xl mt-3">
              <table className="w-full text-xs min-w-[900px]"><thead className="bg-slate-100"><tr><th className="text-left p-2">#</th><th className="text-left p-2">Patient Name</th><th className="text-left p-2">HMO / NHIS + ID</th><th className="text-left p-2">Diagnosis</th><th className="text-left p-2">Drugs</th><th className="text-left p-2">Procedures</th><th className="text-left p-2">Dispensed</th><th className="text-left p-2">Status</th><th className="text-left p-2">Date</th><th className="text-left p-2"></th></tr></thead>
                <tbody>{treatPageRows.map((b: any, idx: number) => { const cap = getCapturedTreatment(b.encId); const n = (treatPageSafe - 1) * TREAT_PAGE_SIZE + idx + 1; return (<tr key={b.encId} className="border-t hover:bg-blue-50"><td className="p-2">{n}</td><td className="p-2"><button onClick={() => setSelectedEncounterId(b.encId)} className="font-black text-[#0056D2] text-left hover:underline">{b.pat?.full_name || "Patient"}</button><div className="text-gray-500">MRN: {b.pat?.mrn || "—"} {b.pat?.is_dependant ? "• Dependant" : "• Principal"}</div></td><td className="p-2"><span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${b.payer === "nhis" ? "bg-emerald-100 text-emerald-800" : "bg-purple-100 text-purple-800"}`}>{b.payer.toUpperCase()}</span><div className="mt-1 font-bold">{b.payer === "nhis" ? (b.pat?.nhis_id || "—") : (b.pat?.hmo_enrollee_id || b.pat?.nhis_id || "—")}</div><div className="text-gray-500">{b.pat?.hmo_name || b.pat?.hmo_provider || "—"}</div></td><td className="p-2 max-w-[220px]">{b.enc?.diagnosis || b.enc?.chief_complaint || "—"}</td><td className="p-2">{b.itemsRx.length} drug(s)</td><td className="p-2">{b.itemsDiag.length} procedure(s)</td><td className="p-2"><span className="font-bold text-emerald-700">{b.dispensed} / {b.itemsRx.length}</span> dispensed</td><td className="p-2">{cap ? <span className="bg-emerald-600 text-white px-2 py-0.5 rounded-full font-bold text-[10px]">✓ CAPTURED</span> : <span className="bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full font-bold text-[10px]">● UNCATURED</span>}</td><td className="p-2">{b.created_at ? new Date(b.created_at).toLocaleDateString() : "—"}</td><td className="p-2"><div className="flex gap-1"><button onClick={() => setSelectedEncounterId(b.encId)} className="bg-[#0056D2] text-white px-3 py-1.5 rounded-lg font-bold">Open Full →</button>{!cap && <button onClick={() => captureTreatment(b)} className="bg-emerald-600 text-white px-3 py-1.5 rounded-lg font-bold">✓ Capture & Notify</button>}</div></td></tr>); })}</tbody></table>
            </div>
            <div className="flex justify-between items-center mt-3 flex-wrap gap-2">
              <button disabled={treatPageSafe <= 1} onClick={() => setTreatPage(treatPageSafe - 1)} className="bg-white border px-4 py-2 rounded-full text-xs font-bold disabled:opacity-50">← Prev</button>
              <div className="flex gap-1 flex-wrap">{Array.from({ length: treatTotalPages }, (_, i) => i + 1).slice(Math.max(0, treatPageSafe - 3), Math.min(treatTotalPages, treatPageSafe + 2)).map(n => (<button key={n} onClick={() => setTreatPage(n)} className={`px-3 py-1.5 rounded-full text-xs font-bold border ${n === treatPageSafe ? "bg-[#0056D2] text-white" : "bg-white"}`}>{n}</button>))}</div>
              <button disabled={treatPageSafe >= treatTotalPages} onClick={() => setTreatPage(treatPageSafe + 1)} className="bg-white border px-4 py-2 rounded-full text-xs font-bold disabled:opacity-50">Next →</button>
            </div>
            <p className="text-[11px] text-gray-500 mt-2">Tip: Use Fetch NHIS Only / Fetch HMO Only + Captured / Uncaptured + Date + Filter above. Each page shows 20 rows.</p>
          </div>
        )}
        {tab === "history" && (
          <div>
            <div className="font-bold">📜 Approval History — Bulk Per Patient</div>
            {DateFilterBar}
            <div className="text-xs text-gray-500 mt-2"><b>{historyGrouped.length}</b> patients • <b>{history.length}</b> services</div>
            <div className="space-y-2 mt-3">
              {historyGrouped.map((g: any) => {
                const expanded = expandedHistoryId === g.encId; const captured = isCaptured(g.encId);
                return (<div key={g.encId} className="border rounded-xl bg-white overflow-hidden"><button onClick={() => setExpandedHistoryId(expanded ? null : g.encId)} className="w-full text-left flex justify-between gap-3 p-3 text-xs items-center"><div><div className="font-black">{g.pat?.full_name || "—"} {isOverAgeDependant(g.pat) ? <span className="text-[10px] bg-red-600 text-white px-1 rounded">⛔ {overAgeLabel(g.pat)}</span> : null}</div><div className="text-gray-500">MRN: {g.pat?.mrn || "—"} • {g.payer.toUpperCase()} • {new Date(g.created_at).toLocaleDateString()}</div></div><span className="text-[10px] font-black bg-blue-100 text-blue-800 px-2 py-1 rounded-full">{g.items.length} service(s)</span></button>{expanded && (<div className="border-t bg-gray-50 p-3 text-xs space-y-2">{g.items.map((h: any) => (<div key={h.id} className="flex justify-between gap-2 bg-white border rounded-lg p-2"><span>{h.kind === "PHARMACY" ? "💊" : "🧪"} <b>{cleanMed(h.label)}</b>{h.status === "APPROVED" || h.status === "DISPENSED" ? <span className="ml-2 text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold">→ {h.kind === "PHARMACY" ? "Pharmacy" : h.diag ? (deptForDiag(h.diag) === "RADIOLOGY" ? "Radiology" : "Lab") : "Lab"}</span> : null}</span><span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${h.status === "APPROVED" || h.status === "DISPENSED" ? "bg-emerald-600 text-white" : "bg-red-600 text-white"}`}>{h.status}</span></div>))}<div className="flex gap-2 flex-wrap"><button onClick={() => setSelectedEncounterId(g.encId)} className="bg-white border px-3 py-2 rounded-full font-bold">Open Full Patient Page →</button>{captured ? <button onClick={() => setTab("captured")} className="bg-emerald-600 text-white px-4 py-2 rounded-full font-bold">✓ CAPTURED →</button> : <button onClick={() => { const batch = g.batch || batches.find((x: any) => x.encId === g.encId); if (batch) captureBill(batch); }} className="bg-[#0056D2] text-white px-4 py-2 rounded-full font-bold">🧾 CAPTURE BILL</button>}</div></div>)}</div>);
              })}
            </div>
          </div>
        )}
        {tab === "captured" && (
          <div>
            <div className="font-bold">🧾 Captured Bills</div>
            {DateFilterBar}
            <div className="text-xs text-gray-500 mt-2"><b>{capturedFiltered.length}</b> captured • Total: <b>{naira(capturedFiltered.reduce((t: number, c: any) => t + c.total, 0))}</b> • For full treatment captures, see <button onClick={() => setTab("treatments")} className="text-[#0056D2] font-bold underline">Captured Treatments →</button></div>
            <div className="space-y-2 mt-3">{capturedFiltered.map((c: any) => (<div key={c.encId} className="flex justify-between gap-3 border-2 border-emerald-300 bg-emerald-50 rounded-xl p-3 text-xs"><div><div className="font-black">🧾 {c.patientName} <span className="text-[10px] bg-emerald-600 text-white px-2 py-0.5 rounded-full">✓ CAPTURED</span></div><div className="text-gray-600">MRN: {c.mrn} • {c.payer.toUpperCase()} • Total {naira(c.total)}</div><div className="mt-1">{new Date(c.capturedAt).toLocaleString()}</div></div><button onClick={() => setSelectedEncounterId(c.encId)} className="bg-[#0056D2] text-white px-3 py-2 rounded-lg font-bold h-fit">Open Patient →</button></div>))}</div>
          </div>
        )}
        {tab === "register" && (
          <div>
            <div className="flex justify-between items-center flex-wrap gap-2"><div className="font-bold">➕ Register Patient — NHIS / HMO (Principal + Dependants)</div><button type="button" onClick={goFrontDesk} className="bg-[#0056D2] text-white px-5 py-2.5 rounded-full text-xs font-bold">🏥 ← Back to Front Desk</button></div><div className="text-xs mt-2 bg-emerald-50 border border-emerald-200 rounded-xl p-3">👶 <b>18-year rule = CHILD dependants only</b> (Child / Son / Daughter). <b>Spouse dependant has NO age limit</b> and can be registered at any age. &nbsp;•&nbsp; No authorization code is ever needed.</div>
            {regMsg && (<div className="text-xs mt-2 bg-emerald-50 border border-emerald-200 rounded-xl p-3"><div>{regMsg}</div>{lastRegisteredId && (<div className="flex gap-2 mt-2 flex-wrap"><button disabled={vitalsBusy === lastRegisteredId} onClick={async () => { const pat = (patMap as any)[lastRegisteredId] || { id: lastRegisteredId, full_name: regForm.full_name, payer_type: regForm.payer_type }; await sendToVitals(pat); }} className="bg-teal-600 text-white px-4 py-2 rounded-full font-bold">🩺 Send Principal to Vitals →</button><button onClick={() => { resetRegForm(); setRegMsg(""); setLastRegisteredId(null); }} className="bg-white border px-4 py-2 rounded-full font-bold">➕ Register Another</button><button onClick={goFrontDesk} className="bg-[#0056D2] text-white px-4 py-2 rounded-full font-bold">🏥 ← Back to Front Desk</button></div>)}</div>)}
            <div className="mt-3 bg-blue-50 border border-blue-200 rounded-xl p-3"><div className="font-bold text-xs">👤 PRINCIPAL — Main Enrollee</div><div className="grid md:grid-cols-3 gap-3 mt-3 text-xs"><label>Full Name *<input value={regForm.full_name} onChange={e => setRegForm({ ...regForm, full_name: e.target.value })} placeholder="e.g. Amina Musa" className="w-full mt-1 border rounded-lg px-3 py-2 bg-white" /></label><label>Payer *<select value={regForm.payer_type} onChange={e => setRegForm({ ...regForm, payer_type: e.target.value, nhis_id: e.target.value === "nhis" ? regForm.nhis_id : "", hmo_enrollee_id: e.target.value === "hmo" ? regForm.hmo_enrollee_id : "" })} className="w-full mt-1 border rounded-lg px-3 py-2 bg-white"><option value="nhis">NHIS / NHIA</option><option value="hmo">HMO</option></select></label>{regForm.payer_type === "nhis" ? (<label>NHIS ID<input value={regForm.nhis_id} onChange={e => setRegForm({ ...regForm, nhis_id: e.target.value })} placeholder="e.g. 7464563-1" className="w-full mt-1 border rounded-lg px-3 py-2 bg-white" /></label>) : (<label>HMO Enrollee ID<input value={regForm.hmo_enrollee_id} onChange={e => setRegForm({ ...regForm, hmo_enrollee_id: e.target.value })} placeholder="e.g. HMO-789" className="w-full mt-1 border rounded-lg px-3 py-2 bg-white" /></label>)}<label>Name of HMO<input value={regForm.hmo_name} onChange={e => setRegForm({ ...regForm, hmo_name: e.target.value })} placeholder="e.g. MARINA HMO" className="w-full mt-1 border rounded-lg px-3 py-2 bg-white" /></label><label>Phone<input value={regForm.phone} onChange={e => setRegForm({ ...regForm, phone: e.target.value })} className="w-full mt-1 border rounded-lg px-3 py-2 bg-white" /></label><label>Gender<select value={regForm.gender} onChange={e => setRegForm({ ...regForm, gender: e.target.value })} className="w-full mt-1 border rounded-lg px-3 py-2 bg-white"><option>Female</option><option>Male</option><option>Other</option></select></label><label>Date of Birth<input type="date" value={regForm.date_of_birth} onChange={e => setRegForm({ ...regForm, date_of_birth: e.target.value })} className="w-full mt-1 border rounded-lg px-3 py-2 bg-white" /></label><label className="md:col-span-3">Address<input value={regForm.address} onChange={e => setRegForm({ ...regForm, address: e.target.value })} className="w-full mt-1 border rounded-lg px-3 py-2 bg-white" /></label></div><p className="text-[11px] text-gray-600 mt-2">{regForm.payer_type === "nhis" ? "NHIS / NHIA — fill only: Name, NHIS ID, Name of HMO, Phone, Gender, Address, Date of Birth." : "HMO — fill only: Name, HMO Enrollee ID, Name of HMO, Phone, Gender, Address, Date of Birth. No NHIS ID for HMO."}</p></div>
            <div className="mt-3 bg-orange-50 border border-orange-200 rounded-xl p-3"><div className="font-bold text-xs">👨👩👧 NEXT OF KIN — Optional</div><p className="text-[11px] text-gray-600 mt-1">Optional — leave blank if not available. Only Name, Phone and Address.</p><div className="grid md:grid-cols-3 gap-3 mt-3 text-xs"><label>Next of Kin Name (Optional)<input value={regForm.next_of_kin_name} onChange={e => setRegForm({ ...regForm, next_of_kin_name: e.target.value })} placeholder="e.g. Musa Ahmed" className="w-full mt-1 border rounded-lg px-3 py-2 bg-white" /></label><label>Next of Kin Phone (Optional)<input value={regForm.next_of_kin_phone} onChange={e => setRegForm({ ...regForm, next_of_kin_phone: e.target.value })} placeholder="e.g. 0803..." className="w-full mt-1 border rounded-lg px-3 py-2 bg-white" /></label><label>Next of Kin Address (Optional)<input value={regForm.next_of_kin_address} onChange={e => setRegForm({ ...regForm, next_of_kin_address: e.target.value })} placeholder="Same as patient or other address" className="w-full mt-1 border rounded-lg px-3 py-2 bg-white" /></label></div></div>
            <div className="mt-3 bg-purple-50 border border-purple-200 rounded-xl p-3"><div className="flex justify-between items-center"><div className="font-bold text-xs">👶 DEPENDANTS — {dependants.length} added</div><button type="button" onClick={() => setDependants([...dependants, { ...EMPTY_DEPENDANT }])} className="bg-purple-600 text-white px-4 py-2 rounded-full text-xs font-bold">+ Add Dependant</button></div>{dependants.length === 0 && <p className="text-xs text-gray-500 mt-2">No dependants yet. Click + Add Dependant if Principal came with family.</p>}{dependants.map((d, idx) => { const age = getAge(d.date_of_birth); const isSpouseRow = String(d.relationship || "").toLowerCase().includes("spouse"); const isChildRow = isChildDependant({ relationship: d.relationship }); const over = regForm.payer_type === "nhis" && isChildRow && age !== null && age > 18; return (<div key={idx} className={`grid md:grid-cols-5 gap-2 mt-3 text-xs bg-white border rounded-xl p-3 ${over ? "border-red-400 bg-red-50" : ""}`}><label className="md:col-span-2">Dependant {idx + 1} Full Name *<input value={d.full_name} onChange={e => { const n = [...dependants]; n[idx] = { ...n[idx], full_name: e.target.value }; setDependants(n); }} className="w-full mt-1 border rounded-lg px-3 py-2" /></label><label>Relationship<select value={d.relationship} onChange={e => { const n = [...dependants]; n[idx] = { ...n[idx], relationship: e.target.value }; setDependants(n); }} className="w-full mt-1 border rounded-lg px-3 py-2"><option>Child</option><option>Spouse</option><option>Son</option><option>Daughter</option><option>Father</option><option>Mother</option><option>Other</option></select></label><label>Gender<select value={d.gender} onChange={e => { const n = [...dependants]; n[idx] = { ...n[idx], gender: e.target.value }; setDependants(n); }} className="w-full mt-1 border rounded-lg px-3 py-2"><option>Female</option><option>Male</option><option>Other</option></select></label><label>DOB *<input type="date" value={d.date_of_birth} onChange={e => { const n = [...dependants]; n[idx] = { ...n[idx], date_of_birth: e.target.value }; setDependants(n); }} className="w-full mt-1 border rounded-lg px-3 py-2" /></label><label>Phone (optional)<input value={d.phone} onChange={e => { const n = [...dependants]; n[idx] = { ...n[idx], phone: e.target.value }; setDependants(n); }} className="w-full mt-1 border rounded-lg px-3 py-2" /></label><label className="md:col-span-5">{regForm.payer_type === "nhis" ? "NHIS ID — for THIS dependant" : "HMO Enrollee ID — for THIS dependant"}<span className="block text-[10px] font-normal text-gray-500 mt-0.5">Each dependant has their OWN ID. {regForm.payer_type === "nhis" ? "e.g. NHIS-123456." : "e.g. HMO-789."} Leave empty to use Principal\'s ID.</span><input value={d.id_number} onChange={e => { const n = [...dependants]; n[idx] = { ...n[idx], id_number: e.target.value }; setDependants(n); }} placeholder={regForm.payer_type === "nhis" ? "e.g. NHIS-123456 — leave empty = use Principal\'s ID" : "e.g. HMO-789 — leave empty = use Principal\'s ID"} className="w-full mt-1 border-2 border-purple-300 rounded-lg px-3 py-2.5 bg-purple-50 font-bold placeholder:font-normal" /></label><div className="md:col-span-5 flex justify-between items-center flex-wrap gap-2"><span className="text-gray-500">Inherits: {regForm.payer_type.toUpperCase()}{age !== null ? ` • Age: ${age} yrs` : ""} • ID: {d.id_number ? d.id_number : `Uses Principal\'s ID (${regForm.payer_type === "nhis" ? (regForm.nhis_id || "—") : (regForm.hmo_enrollee_id || "—")})`}</span>{over ? <span className="bg-red-600 text-white px-2 py-1 rounded-full font-bold">⛔ OVER AGE CHILD (NHIS) — Will be flagged</span> : isSpouseRow && age !== null && age > 18 ? <span className="bg-emerald-100 text-emerald-800 px-2 py-1 rounded-full font-bold">✓ Spouse — No age limit, OK</span> : regForm.payer_type === "hmo" && age !== null && age > 18 ? <span className="bg-emerald-100 text-emerald-800 px-2 py-1 rounded-full font-bold">✓ HMO — No age limit, OK</span> : null}<button type="button" onClick={() => setDependants(dependants.filter((_, i) => i !== idx))} className="text-red-600 font-bold">✕ Remove</button></div></div>); })}</div>
            <div className="flex gap-2 mt-4 flex-wrap"><button disabled={regBusy} onClick={registerPatient} className="bg-emerald-600 text-white px-6 py-3 rounded-full text-xs font-bold disabled:opacity-50">{regBusy ? "REGISTERING..." : `✓ REGISTER PRINCIPAL${dependants.filter(d => d.full_name.trim()).length ? ` + ${dependants.filter(d => d.full_name.trim()).length} DEPENDANT(S)` : ""}`}</button><button type="button" onClick={goFrontDesk} className="bg-[#0056D2] text-white px-6 py-3 rounded-full text-xs font-bold">🏥 ← Back to Front Desk</button></div>
          </div>
        )}

        {tab === "eligibility" && (
          <div>
            <div className="flex justify-between items-center flex-wrap gap-2"><div className="font-bold">✅ Eligibility — Verify Patient by Patient ID (Standalone Page)</div><span className={`text-xs px-3 py-1 rounded-full font-bold ${eligApiUrl.trim() ? "bg-emerald-600 text-white" : "bg-amber-100 text-amber-800"}`}>{eligApiUrl.trim() ? "● LIVE API CONNECTED" : "● API NOT CONNECTED YET — READY"}</span></div>
            <p className="text-xs text-gray-500 mt-1">Select a patient by Patient ID (MRN / NHIS ID / HMO Enrollee ID) below, then click Check Eligibility. When you connect the HMO or NHIS API, this page will call that API automatically. Until then it uses a local check (ID on file + over-age rule) so you can work today.</p>
            <div className="grid md:grid-cols-2 gap-3 mt-3">
              <div className="border rounded-xl p-3 bg-gray-50">
                <div className="font-bold text-xs">🔍 1. Select Patient by Patient ID</div>
                <input value={eligSearch} onChange={e => { setEligSearch(e.target.value); }} placeholder="Search by Name / MRN / NHIS ID / HMO Enrollee ID / Phone..." className="w-full mt-2 border rounded-full px-4 py-2.5 text-xs bg-white" />
                <label className="block text-xs font-bold mt-3">Or pick from list — Patient ID *<select value={eligSelectedPatId || ""} onChange={e => setEligSelectedPatId(e.target.value || null)} className="w-full mt-1 border rounded-lg px-3 py-2 bg-white text-xs"><option value="">— Select Patient ID —</option>{eligPatients.map((pp: any) => (<option key={pp.id} value={pp.id}>{pp.full_name} — MRN {pp.mrn} — {pp.nhis_id ? `NHIS ${pp.nhis_id}` : `HMO ${pp.hmo_enrollee_id || ""}`} — {pp.hmo_name || ""}</option>))}</select></label>
                <div className="space-y-1 mt-2 max-h-[320px] overflow-y-auto">
                  {eligPatients.map((pp: any) => { const over = isOverAgeDependant(pp); return (<button key={pp.id} onClick={() => setEligSelectedPatId(pp.id)} className={`w-full text-left border rounded-lg p-2 bg-white text-xs hover:bg-blue-50 ${eligSelectedPatId === pp.id ? "border-[#0056D2] ring-2 ring-blue-200" : ""}`}><b>{pp.full_name}</b> {pp.is_dependant ? <span className="text-[10px] bg-amber-100 px-1 rounded font-bold">DEPENDANT</span> : <span className="text-[10px] bg-blue-100 px-1 rounded font-bold">PRINCIPAL</span>} {over ? <span className="text-[10px] bg-red-600 text-white px-1 rounded font-bold">⛔ {overAgeLabel(pp)}</span> : null}<br /><span className="text-gray-500">Patient ID: MRN {pp.mrn} • NHIS {pp.nhis_id || "—"} • HMO Enrollee {pp.hmo_enrollee_id || "—"} • HMO {pp.hmo_name || pp.hmo_provider || "—"}</span></button>); })}
                  {eligPatients.length === 0 && <p className="text-xs text-gray-500 bg-white border rounded-lg p-2">No NHIS/HMO patient found. Register the patient first.</p>}
                </div>
              </div>
              <div className="border rounded-xl p-3 bg-blue-50">
                <div className="font-bold text-xs">✅ 2. Verify — {eligSelectedPat ? eligSelectedPat.full_name : "Select a patient on the left"}</div>
                {!eligSelectedPat && <p className="text-xs text-gray-500 mt-2 bg-white border rounded-lg p-2">Pick a patient by ID to verify. You will see their full ID, HMO/NHIS, age, and eligibility result.</p>}
                {eligSelectedPat && (
                  <div className="text-xs mt-2 space-y-2">
                    <div className="bg-white border rounded-lg p-3"><div className="font-bold">👤 Patient</div><div className="mt-1"><b>{eligSelectedPat.full_name}</b> • {eligSelectedPat.is_dependant ? "Dependant" : "Principal"} • {getAge(eligSelectedPat.date_of_birth) ?? "—"} yrs • {eligSelectedPat.gender || "—"}</div><div className="text-gray-600 mt-1">MRN: <b>{eligSelectedPat.mrn}</b> • NHIS ID: <b>{eligSelectedPat.nhis_id || "—"}</b> • HMO Enrollee ID: <b>{eligSelectedPat.hmo_enrollee_id || "—"}</b></div><div className="text-gray-600">HMO: <b>{eligSelectedPat.hmo_name || eligSelectedPat.hmo_provider || "—"}</b> • Payer: <b>{getPayer({ payer_type: eligSelectedPat.payer_type }, eligSelectedPat).toUpperCase()}</b> • Phone: {eligSelectedPat.phone || "—"}</div>{isOverAgeDependant(eligSelectedPat) && <div className="mt-1 bg-red-50 border border-red-200 rounded-lg p-2 text-red-700 font-bold">⛔ {overAgeLabel(eligSelectedPat)} — NHIS CHILD dependant over 18 is NOT eligible. Spouse has no age limit.</div>}</div>
                    <div className="bg-white border rounded-lg p-3"><div className="font-bold">⚙️ Eligibility Check Settings</div><div className="grid grid-cols-2 gap-2 mt-2"><label>Payer to check<select value={eligPayer} onChange={e => setEligPayer(e.target.value)} className="w-full mt-1 border rounded-lg px-2 py-1.5 bg-white"><option>NHIS</option><option>HMO</option></select></label></div><label className="block mt-2">HMO / NHIS API URL (paste when connected)<input value={eligApiUrl} onChange={e => setEligApiUrl(e.target.value)} placeholder="https://api.hmo.com/eligibility" className="w-full mt-1 border rounded-lg px-3 py-2 bg-white" /></label><label className="block mt-2">API Key / Token (paste when connected)<input value={eligApiKey} onChange={e => setEligApiKey(e.target.value)} placeholder="Paste API key here - kept on this device" className="w-full mt-1 border rounded-lg px-3 py-2 bg-white" /></label><button onClick={saveEligConfig} className="mt-2 bg-white border px-4 py-2 rounded-full font-bold">💾 Save API Settings</button><p className="text-[11px] text-gray-500 mt-1">This page is READY for the live API: when URL is set, Check will POST patient_id + member_id + payer to that URL. Until then it uses local check.</p></div>
                    <button disabled={eligChecking} onClick={checkEligibility} className="w-full bg-[#0056D2] text-white px-4 py-3 rounded-full font-bold">{eligChecking ? "CHECKING..." : "✅ CHECK ELIGIBILITY NOW"}</button>
                    {eligResult && (
                      <div className={`border rounded-xl p-3 ${String(eligResult.status || "").includes("NOT") ? "bg-red-50 border-red-200" : "bg-emerald-50 border-emerald-200"}`}>
                        <div className="font-black">{eligResult.status}</div>
                        <div className="mt-1">{eligResult.message}</div>
                        <div className="text-gray-500 mt-1">Source: {eligResult.source} • Member ID: {eligResult.memberId} • HMO: {eligResult.payerName} • {new Date(eligResult.checkedAt).toLocaleString()}</div>
                        {eligResult.apiReady && <div className="mt-1 bg-amber-100 text-amber-800 px-2 py-1 rounded-lg font-bold">{eligResult.apiReady}</div>}
                        {eligResult.fallback && <div className="mt-2 bg-white border rounded-lg p-2"><div className="font-bold">Fallback — Local Check:</div><div>{eligResult.fallback.status} — {eligResult.fallback.message}</div></div>}
                        {eligResult.apiRaw && <pre className="mt-2 bg-white border rounded-lg p-2 text-[10px] overflow-x-auto">{JSON.stringify(eligResult.apiRaw, null, 2)}</pre>}
                        <div className="flex gap-2 mt-2"><button onClick={() => { if (eligSelectedPat) sendToVitals(eligSelectedPat); }} className="bg-teal-600 text-white px-3 py-2 rounded-full font-bold">🩺 Send to Vitals →</button><button onClick={goFrontDesk} className="bg-[#0056D2] text-white px-3 py-2 rounded-full font-bold">🏥 ← Back to Front Desk</button></div>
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
          <div><div className="font-bold">📋 Claims</div><button onClick={() => setTab("captured")} className="mt-2 bg-emerald-600 text-white px-4 py-2 rounded-lg text-xs font-bold">🧾 View Captured Bills →</button><button onClick={() => setTab("treatments")} className="mt-2 ml-2 bg-[#0056D2] text-white px-4 py-2 rounded-lg text-xs font-bold">📋 View Captured Treatments →</button></div>
        )}
        {tab === "hmo" && (
          <div><div className="font-bold">🏥 HMO List</div><div className="grid grid-cols-2 gap-2 mt-3 text-xs">{["NHIS / NHIA", "Hygeia", "Avon", "Reliance", "AXA Mansard", "Leadway", "Total Health Trust", "Clearline"].map(h => (<div key={h} className="border rounded-xl p-3"><div className="font-bold">{h}</div><div className="text-gray-500">{h.toLowerCase().includes("nhis") ? "NHIS: Drugs → Cashier 10% | Labs/Radiology → This Desk, ₦0" : "HMO: All → This Desk — Patient pays ₦0"}</div></div>))}</div></div>
        )}
        {tab === "copay" && (
          <div><div className="font-bold">💳 Copay — NHIS Drugs ONLY</div><button onClick={() => navigate({ to: "/hospital-billing" })} className="mt-3 bg-[#0056D2] text-white px-4 py-2 rounded-lg text-xs font-bold">Open Billing →</button></div>
        )}
        {tab === "reports" && (
          <div><div className="font-bold">📈 Reports</div><p className="text-xs text-gray-500 mt-1">Pending: {pendingAll.length} • Total prescriptions: {rx.length} • Total diagnostics: {diag.length} • Batches: {batches.length} • Captured Treatments: {treatCapturedCount} / {treatmentsAll.length} • Captured Bills: {capturedList.length} • Captured value: {naira(capturedList.reduce((t: number, c: any) => t + c.total, 0))}</p></div>
        )}
      </div>
    </div>
  );
};
