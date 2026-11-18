import { createFileRoute, useNavigate, useSearch } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useHospital } from "@/hooks/use-hospital";
import { needsPharmacyVetting } from "@/lib/pharmacy-workflow";

type NhisDeskSearch = { tab?: string };
export const Route = createFileRoute("/_authenticated/hospital-nhis-desk")({
  validateSearch: (search: Record<string, unknown>): NhisDeskSearch => {
    const t = typeof search.tab === "string" ? search.tab : "dashboard";
    return { tab: ["frontdesk","vetting","dashboard","patients","history","eligibility","preauth","claims","hmo","copay","reports","captured","register"].includes(t) ? t : "dashboard" };
  },
  component: NhisDesk,
});

function getPayer(r: any, pat: any) {
  const rp = String(r?.payer_type || "").toLowerCase().trim();
  if (rp === "hmo" || rp === "insurance" || rp === "claim") return "hmo";
  if (rp === "nhis" || rp === "nhia" || rp.includes("nhis") || rp.includes("nhia")) return "nhis";
  const h = String(pat?.hmo_name || pat?.hmo_provider || "").toLowerCase();
  if (h.includes("nhis") || h.includes("nhia") || pat?.nhis_id) return "nhis";
  if (h && h !== "private" && h !== "-" && h !== "") return "hmo";
  if (pat?.hmo_enrollee_id) return "hmo";
  return "private";
}

function isInNhisDesk(r: any, pat: any, kind: "PHARMACY" | "DIAGNOSTIC") {
  const payer = getPayer(r, pat);
  if (payer === "hmo") return true;
  if (payer === "nhis" && kind === "DIAGNOSTIC") return true;
  if (payer === "nhis" && kind === "PHARMACY") return false;
  return false;
}

const naira = (k: number) => `₦${(k / 100).toLocaleString()}`;
const cleanMed = (s: string) => String(s || "").replace(/\s{2,}/g, " ").trim();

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

function isOverAgeDependant(pat: any): boolean {
  if (!pat) return false;
  const payer = getPayer({ payer_type: pat.payer_type }, pat);
  if (payer !== "nhis") return false;
  if (!pat.is_dependant && !pat.principal_id && !pat.principal_patient_id && !pat.parent_patient_id) return false;
  const age = getAge(pat.date_of_birth);
  return age !== null && age > 18;
}

function overAgeLabel(pat: any) {
  const age = getAge(pat?.date_of_birth);
  return age !== null ? `OVER AGE (${age} yrs)` : "OVER AGE";
}

type DependantDraft = { full_name: string; gender: string; date_of_birth: string; relationship: string; phone: string };
const EMPTY_DEPENDANT: DependantDraft = { full_name: "", gender: "Female", date_of_birth: "", relationship: "Child", phone: "" };

function NhisDesk() {
  const navigate = useNavigate();
  const ctx = useHospital();
  const hospitalId = ctx.hospital?.id ?? null;
  const search = useSearch({ from: "/_authenticated/hospital-nhis-desk" });
  const urlTab = (search as NhisDeskSearch)?.tab || "dashboard";
  const [tab, setTabState] = useState(urlTab);
  useEffect(() => { setTabState(urlTab); }, [urlTab]);
  const setTab = (next: string) => {
    if (next === tab) return;
    setSelectedEncounterId(null);
    setTabState(next);
    navigate({ to: "/hospital-nhis-desk" as never, search: { tab: next } as never });
  };

  const [rx, setRx] = useState<any[]>([]);
  const [encMap, setEncMap] = useState<Record<string, any>>({});
  const [diag, setDiag] = useState<any[]>([]);
  const [patMap, setPatMap] = useState<Record<string, any>>({});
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
  const [selectedVisitorId, setSelectedVisitorId] = useState<string | null>(null);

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
    alert(`✓ Bill CAPTURED for ${rec.patientName}`);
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
    if (!hospitalId || !patient?.id) { if (!opts?.silent) alert("Select a patient first"); return null; }
    if (isOverAgeDependant(patient)) {
      if (!opts?.silent) alert(`⛔ ${patient.full_name} is ${overAgeLabel(patient)} — NHIS/NHIA dependant over 18 is NOT eligible.`);
      return null;
    }
    setVitalsBusy(patient.id);
    try {
      const { data: existing } = await supabase.from("hospital_encounters").select("id").eq("hospital_id", hospitalId).eq("hospital_patient_id", patient.id).gte("created_at", `${todayStr}T00:00:00`).in("stage", ["triage", "vitals", "waiting_vitals", "waiting_triage"]).limit(1).maybeSingle();
      if (existing?.id) { if (!opts?.silent) alert(`✓ ${patient.full_name} is already in Vitals queue today.`); return existing.id; }
      const payer = getPayer({ payer_type: patient.payer_type }, patient);
      const { data, error } = await supabase.from("hospital_encounters").insert({ hospital_id: hospitalId, hospital_patient_id: patient.id, stage: "triage", status: "waiting_vitals", chief_complaint: `NHIS/HMO Front Desk — Vitals (${payer.toUpperCase()})`, payer_type: payer, created_by: staffName } as any).select("id").single();
      if (error) throw error;
      if (!opts?.silent) alert(`✓ ${patient.full_name} sent to Vitals / Triage.`);
      await load();
      return data?.id ?? null;
    } catch (e: any) {
      try {
        const { data, error } = await supabase.from("hospital_encounters").insert({ hospital_id: hospitalId, hospital_patient_id: patient.id, stage: "triage", chief_complaint: "NHIS/HMO Front Desk — Vitals" } as any).select("id").single();
        if (error) throw error;
        if (!opts?.silent) alert(`✓ ${patient.full_name} sent to Vitals / Triage.`);
        await load();
        return data?.id ?? null;
      } catch (e2: any) { if (!opts?.silent) alert(`❌ Could not send to Vitals: ${e2.message || e.message}`); return null; }
    } finally { setVitalsBusy(null); }
  };

  const registerPatient = async () => {
    if (!hospitalId) { alert("No hospital selected"); return; }
    if (!regForm.full_name.trim()) { alert("Enter patient full name"); return; }
    if (!regForm.nhis_id.trim() && !regForm.hmo_enrollee_id.trim() && !regForm.hmo_name.trim()) { alert("Enter NHIS ID or HMO + Enrollee ID"); return; }
    const validDeps = dependants.filter(d => d.full_name.trim());
    for (const d of validDeps) { if (!d.date_of_birth) { alert(`Enter date of birth for dependant ${d.full_name}`); return; } }
    const overAgeDeps = regForm.payer_type === "nhis" ? validDeps.filter(d => (getAge(d.date_of_birth) ?? 0) > 18) : [];
    if (overAgeDeps.length > 0) {
      const ok = confirm(`⚠️ ${overAgeDeps.map(d => `${d.full_name} (${getAge(d.date_of_birth)} yrs)`).join(", ")} is over 18. NHIS dependants over 18 will be flagged OVER AGE. Save anyway?`);
      if (!ok) return;
    }
    setRegBusy(true); setRegMsg("");
    const payload: any = { hospital_id: hospitalId, full_name: regForm.full_name.trim(), mrn: regForm.mrn.trim() || `NHIS-${Date.now().toString().slice(-6)}`, nhis_id: regForm.nhis_id.trim() || null, hmo_name: regForm.hmo_name.trim() || null, hmo_provider: regForm.hmo_provider.trim() || regForm.hmo_name.trim() || null, hmo_enrollee_id: regForm.hmo_enrollee_id.trim() || null, phone: regForm.phone.trim() || null, gender: regForm.gender || null, date_of_birth: regForm.date_of_birth || null, payer_type: regForm.payer_type, address: regForm.address.trim() || null, next_of_kin_name: regForm.next_of_kin_name.trim() || null, next_of_kin_phone: regForm.next_of_kin_phone.trim() || null, next_of_kin_relationship: regForm.next_of_kin_relationship || null, next_of_kin_address: regForm.next_of_kin_address.trim() || regForm.address.trim() || null, is_principal: true, is_dependant: false };
    const { data: principal, error } = await supabase.from("hospital_patients").insert(payload).select("*").single();
    if (error) {
      if (String(error.message).toLowerCase().includes("column") || String(error.message).toLowerCase().includes("schema")) {
        const { next_of_kin_name, next_of_kin_phone, next_of_kin_relationship, next_of_kin_address, is_principal, is_dependant, ...base } = payload;
        const retry = await supabase.from("hospital_patients").insert(base).select("*").single();
        if (retry.error) { setRegBusy(false); setRegMsg(`❌ ${retry.error.message}`); alert(retry.error.message); return; }
        await afterPrincipalRegistered(retry.data, validDeps);
        return;
      }
      setRegBusy(false); setRegMsg(`❌ ${error.message}`); alert(error.message); return;
    }
    await afterPrincipalRegistered(principal, validDeps);
  };

  const afterPrincipalRegistered = async (principal: any, validDeps: DependantDraft[]) => {
    let depCount = 0;
    let insertedDeps: any[] = [];
    if (validDeps.length > 0 && principal?.id) {
      const depRows = validDeps.map((d, i) => ({
        hospital_id: hospitalId,
        full_name: d.full_name.trim(),
        mrn: `${principal.mrn || `NHIS-${Date.now().toString().slice(-6)}`}-D${i + 1}`,
        payer_type: principal.payer_type,
        nhis_id: principal.nhis_id,
        hmo_name: principal.hmo_name,
        hmo_provider: principal.hmo_provider,
        hmo_enrollee_id: principal.hmo_enrollee_id,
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
        dependant_relationship: d.relationship,
      }));
      const { data, error: depErr } = await supabase.from("hospital_patients").insert(depRows).select("*");
      if (depErr) {
        const baseRows = depRows.map(({ principal_id, principal_patient_id, parent_patient_id, is_principal, is_dependant, relationship_to_principal, dependant_relationship, next_of_kin_name, next_of_kin_phone, next_of_kin_relationship, next_of_kin_address, ...rest }: any) => rest);
        const retry = await supabase.from("hospital_patients").insert(baseRows).select("*");
        if (retry.error) { setRegMsg(`⚠️ Principal registered, but dependants failed: ${retry.error.message}`); }
        else { depCount = retry.data?.length || 0; insertedDeps = retry.data || []; }
      } else { depCount = data?.length || 0; insertedDeps = data || []; }
      const eligibleDeps = insertedDeps.filter((d: any) => !isOverAgeDependant(d));
      if (eligibleDeps.length > 0) {
        const sendDeps = confirm(`✓ Principal + ${depCount} dependant(s) registered. Send dependants to Vitals as well?`);
        if (sendDeps) { for (const dep of eligibleDeps) await sendToVitals(dep, { silent: true }); }
      }
    }
    setRegBusy(false);
    setLastRegisteredId(principal?.id || null);
    setRegMsg(`✓ ${principal.full_name} registered (${String(principal.payer_type || regForm.payer_type).toUpperCase()})${depCount ? ` + ${depCount} dependant(s) — Next of Kin inherited.` : ""} — Now send to Vitals below.`);
    setDependants([]);
    await load();
  };

  const load = async () => {
    if (!hospitalId) return;
    setLoading(true);
    const { data: pres } = await supabase.from("hospital_prescriptions").select("id,encounter_id,medication,dosage,quantity,unit_price_kobo,release_status,status,pharmacy_vetted_at,pharmacy_note,payer_type,copay_percent,preauth_code,batch_number,nhis_vetting_status,vetting_note,vetted_at,created_at,frequency,duration,instructions,amount_due_kobo,amount_paid_kobo").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(500);
    const { data: encs } = await supabase.from("hospital_encounters").select("id,stage,created_at,diagnosis,diagnosis_code,chief_complaint,hospital_patient_id,patient:hospital_patients(mrn,full_name,nhis_id,hmo_name,hmo_provider,phone,gender,date_of_birth,address,hmo_enrollee_id,payer_type,next_of_kin_name,next_of_kin_phone,next_of_kin_relationship,principal_id,is_dependant,relationship_to_principal)").eq("hospital_id", hospitalId).limit(500);
    const m: Record<string, any> = {};
    const pm: Record<string, any> = {};
    (encs || []).forEach((e: any) => { m[e.id] = e; if (e.patient) pm[e.hospital_patient_id] = e.patient; });
    setEncMap(m);
    const { data: pats } = await supabase.from("hospital_patients").select("id,mrn,full_name,nhis_id,hmo_name,hmo_provider,phone,gender,date_of_birth,address,hmo_enrollee_id,payer_type,next_of_kin_name,next_of_kin_phone,next_of_kin_relationship,next_of_kin_address,principal_id,principal_patient_id,is_principal,is_dependant,relationship_to_principal").eq("hospital_id", hospitalId).limit(1000);
    (pats || []).forEach((p: any) => { if (!pm[p.id]) pm[p.id] = p; });
    setPatMap(pm);
    setRx(pres || []);
    const { data: d } = await supabase.from("hospital_diagnostic_orders").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(500);
    setDiag(d || []);
    const { data: inv } = await supabase.from("hospital_invoices").select("id,encounter_id,total_kobo,amount_paid_kobo,status,created_at").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(500);
    setInvoices(inv || []);
    setLoading(false);
  };

  useEffect(() => { load(); }, [hospitalId]);
  useEffect(() => {
    if (!hospitalId) return;
    const ch = supabase.channel("nhis-vetting").on("postgres_changes", { event: "*", schema: "public", table: "hospital_prescriptions" }, () => load()).on("postgres_changes", { event: "*", schema: "public", table: "hospital_diagnostic_orders" }, () => load()).subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [hospitalId]);

  const isVetted = (r: any) => ["approved", "rejected"].includes(String(r.nhis_vetting_status || "").toLowerCase());
  const pendingRx = useMemo(() => rx.filter((r: any) => { const enc = encMap[r.encounter_id]; const pat = enc?.patient || patMap[enc?.hospital_patient_id]; if (!isInNhisDesk(r, pat, "PHARMACY")) return false; return !isVetted(r) && (needsPharmacyVetting(r) || r.release_status === "awaiting_vetting" || r.status === "pending_nhis_approval"); }), [rx, encMap, patMap]);
  const pendingDiag = useMemo(() => diag.filter((d: any) => { const pat = patMap[d.hospital_patient_id] || patMap[d.patient_id] || encMap[d.encounter_id]?.patient; if (!isInNhisDesk(d, pat, "DIAGNOSTIC")) return false; return !isVetted(d) && ["requested", "pending_vetting", "pending", "pending_nhis_approval", "awaiting_vetting"].includes(String(d.status || "").toLowerCase()); }), [diag, patMap, encMap]);
  const pendingAll = useMemo(() => [
    ...pendingRx.map((r: any) => ({ ...r, _kind: "PHARMACY", _dept: "PHARMACY", _service: r.medication })),
    ...pendingDiag.map((d: any) => { const pat = patMap[d.hospital_patient_id] || patMap[d.patient_id] || encMap[d.encounter_id]?.patient; return { ...d, _kind: "DIAGNOSTIC", _dept: String(d.order_kind || "").toLowerCase() === "scan" ? "RADIOLOGY" : "LAB", _service: Array.isArray(d.tests) ? d.tests.join(", ") : (d.tests || d.test_name || d.service || "Diagnostic"), _patient: pat }; })
  ], [pendingRx, pendingDiag, patMap, encMap]);
  const filtered = filterDept === "ALL" ? pendingAll : pendingAll.filter((r: any) => r._dept === filterDept);

  const batches = useMemo(() => {
    const encIds = [...new Set([...rx.map((r: any) => r.encounter_id), ...diag.map((d: any) => d.encounter_id)])].filter(Boolean);
    return encIds.map((encId: string) => {
      const enc = encMap[encId];
      const pat = enc?.patient || patMap[enc?.hospital_patient_id];
      const itemsRx = rx.filter((r: any) => r.encounter_id === encId);
      const itemsDiag = diag.filter((d: any) => d.encounter_id === encId);
      let payer = "private";
      for (const r of [...itemsRx, ...itemsDiag]) { const p = getPayer(r, pat); if (p === "hmo" || p === "nhis") { payer = p; break; } }
      if (payer === "private" && pat) { const h = String(pat.hmo_name || pat.hmo_provider || "").toLowerCase(); if (h.includes("nhis") || h.includes("nhia") || pat.nhis_id) payer = "nhis"; else if (h && h !== "private") payer = "hmo"; }
      if (payer !== "nhis" && payer !== "hmo") return null;
      const total = itemsRx.reduce((t: number, r: any) => t + (Number(r.unit_price_kobo || 0) * (r.quantity ?? 1)), 0);
      const due = itemsRx.reduce((t: number, r: any) => t + (r.amount_due_kobo || 0), 0);
      const approved = [...itemsRx, ...itemsDiag].filter((r: any) => String(r.nhis_vetting_status || "").toLowerCase() === "approved" || r.status === "dispensed" || r.release_status === "vetted").length;
      const pending = [...itemsRx, ...itemsDiag].filter((r: any) => !isVetted(r) && ["pending_vetting", "pending_nhis_approval", "requested", "pending", "awaiting_vetting"].includes(String(r.status || ""))).length;
      const rejected = [...itemsRx, ...itemsDiag].filter((r: any) => String(r.nhis_vetting_status || "").toLowerCase() === "rejected").length;
      const dispensed = itemsRx.filter((r: any) => r.status === "dispensed").length;
      return { encId, enc, pat, itemsRx, itemsDiag, payer, total, due, approved, pending, rejected, dispensed, count: itemsRx.length + itemsDiag.length, created_at: enc?.created_at || itemsRx[0]?.created_at || itemsDiag[0]?.created_at || "" };
    }).filter(Boolean).filter((b: any) => {
      if (payerFilter !== "ALL" && b.payer.toUpperCase() !== payerFilter) return false;
      if (statusFilter === "APPROVED" && b.approved === 0) return false;
      if (statusFilter === "PENDING" && b.pending === 0) return false;
      if (statusFilter === "REJECTED" && b.rejected === 0) return false;
      if (!inDateRange(b.created_at)) return false;
      if (!searchText) return true;
      const q = searchText.toLowerCase();
      return `${b.pat?.full_name || ""} ${b.pat?.mrn || ""} ${b.pat?.nhis_id || ""}`.toLowerCase().includes(q);
    }).sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }, [rx, diag, encMap, patMap, payerFilter, statusFilter, searchText, dateFrom, dateTo, dateFilterOn]);

  const selectedBatch = useMemo(() => batches.find((b: any) => b.encId === selectedEncounterId) || null, [batches, selectedEncounterId]);
  const selectedInvoices = useMemo(() => selectedEncounterId ? invoices.filter((i: any) => i.encounter_id === selectedEncounterId) : [], [invoices, selectedEncounterId]);

  const history = useMemo(() => {
    const all = [
      ...rx.map((r: any) => { const enc = encMap[r.encounter_id]; const pat = enc?.patient || patMap[enc?.hospital_patient_id]; return { id: "rx-" + r.id, kind: "PHARMACY", rx: r, diag: null, enc, pat, payer: getPayer(r, pat), created_at: r.created_at, label: r.medication, status: r.status === "dispensed" ? "DISPENSED" : String(r.nhis_vetting_status || "").toLowerCase() === "approved" ? "APPROVED" : String(r.nhis_vetting_status || "").toLowerCase() === "rejected" ? "REJECTED" : "PENDING" }; }),
      ...diag.map((d: any) => { const pat = patMap[d.hospital_patient_id] || patMap[d.patient_id] || encMap[d.encounter_id]?.patient; return { id: "diag-" + d.id, kind: "DIAGNOSTIC", rx: null, diag: d, enc: encMap[d.encounter_id], pat, payer: getPayer(d, pat), created_at: d.created_at, label: Array.isArray(d.tests) ? d.tests.join(", ") : (d.tests || d.test_name || d.service || "Diagnostic"), status: String(d.nhis_vetting_status || "").toLowerCase() === "approved" ? "APPROVED" : String(d.nhis_vetting_status || "").toLowerCase() === "rejected" ? "REJECTED" : "PENDING" }; }),
    ].filter((h: any) => h.payer === "nhis" || h.payer === "hmo").filter((h: any) => h.status === "APPROVED" || h.status === "REJECTED" || h.status === "DISPENSED");
    return all.sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }, [rx, diag, encMap, patMap]);

  const historyGrouped = useMemo(() => {
    const map = new Map<string, any>();
    for (const h of history) {
      const encId = h.enc?.id || h.rx?.encounter_id || h.diag?.encounter_id || "unknown";
      if (!map.has(encId)) { const batch = batches.find((b: any) => b.encId === encId); map.set(encId, { encId, pat: h.pat, payer: h.payer, created_at: h.created_at, enc: h.enc, items: [], batch }); }
      map.get(encId).items.push(h);
    }
    return [...map.values()].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }, [history, batches]);

  const capturedFiltered = useMemo(() => capturedList.filter((c: any) => { if (!inDateRange(c.capturedAt)) return false; if (payerFilter !== "ALL" && c.payer.toUpperCase() !== payerFilter) return false; if (!searchText) return true; return `${c.patientName} ${c.mrn}`.toLowerCase().includes(searchText.toLowerCase()); }), [capturedList, dateFrom, dateTo, dateFilterOn, payerFilter, searchText]);

  const frontDeskPatients = useMemo(() => {
    const all = Object.values(patMap) as any[];
    const nhisHmo = all.filter((p: any) => { const h = String(p.hmo_name || p.hmo_provider || "").toLowerCase(); return p.nhis_id || p.hmo_enrollee_id || h.includes("nhis") || h.includes("nhia") || (h && h !== "private"); });
    const isDep = (p: any) => p.is_dependant === true || !!p.principal_id || !!p.principal_patient_id || !!p.parent_patient_id;
    let base: any[] = nhisHmo;
    if (frontDeskView === "principals") base = nhisHmo.filter(p => !isDep(p));
    if (frontDeskView === "dependants") base = nhisHmo.filter(p => isDep(p));
    if (!frontDeskSearch) return base.slice(0, 20);
    const q = frontDeskSearch.toLowerCase();
    return base.filter((p: any) => `${p.full_name || ""} ${p.mrn || ""} ${p.nhis_id || ""} ${p.hmo_enrollee_id || ""} ${p.hmo_name || ""} ${p.phone || ""}`.toLowerCase().includes(q)).slice(0, 30);
  }, [patMap, frontDeskSearch, frontDeskView]);

  const frontDeskSelectedPat = useMemo(() => frontDeskSelectedPatId ? (patMap as any)[frontDeskSelectedPatId] || Object.values(patMap).find((p: any) => p.id === frontDeskSelectedPatId || p.mrn === frontDeskSelectedPatId) : null, [patMap, frontDeskSelectedPatId]);
  const frontDeskSelectedPayer = frontDeskSelectedPat ? getPayer({ payer_type: frontDeskSelectedPat.payer_type }, frontDeskSelectedPat) : "private";

  const frontDeskDependants = useMemo(() => {
    if (!frontDeskSelectedPat) return [];
    const principalId = frontDeskSelectedPat.is_dependant ? (frontDeskSelectedPat.principal_id || frontDeskSelectedPat.principal_patient_id || frontDeskSelectedPat.parent_patient_id) : frontDeskSelectedPat.id;
    if (!principalId) return [];
    return Object.values(patMap).filter((p: any) => p.principal_id === principalId || p.principal_patient_id === principalId || p.parent_patient_id === principalId);
  }, [patMap, frontDeskSelectedPat]);

  const frontDeskPrincipal = useMemo(() => {
    if (!frontDeskSelectedPat) return null;
    if (!frontDeskSelectedPat.is_dependant && !frontDeskSelectedPat.principal_id) return frontDeskSelectedPat;
    const pid = frontDeskSelectedPat.principal_id || frontDeskSelectedPat.principal_patient_id || frontDeskSelectedPat.parent_patient_id;
    return (patMap as any)[pid] || frontDeskSelectedPat;
  }, [patMap, frontDeskSelectedPat]);

  const selectedVisitor = useMemo(() => selectedVisitorId ? (patMap as any)[selectedVisitorId] : frontDeskSelectedPat, [selectedVisitorId, patMap, frontDeskSelectedPat]);
  const todaysArrivals = useMemo(() => batches.filter((b: any) => String(b.created_at || "").slice(0, 10) === todayStr), [batches, todayStr]);

  const isMissingFn = (msg: string) => msg.toLowerCase().includes("function") || msg.toLowerCase().includes("does not exist") || msg.toLowerCase().includes("could not find");
  async function tryRpcs(calls: Array<{ fn: string; params: any }>) {
    let lastErr: any = null;
    for (const c of calls) { const { error } = await supabase.rpc(c.fn as any, c.params as any); if (!error) return null; lastErr = error; if (!isMissingFn(String((error as any)?.message || ""))) return error; }
    return lastErr;
  }
  async function vetRx(id: string, action: "approve" | "reject", note: string) {
    const rpcErr = await tryRpcs([{ fn: "hms_vet_prescription", params: { _prescription_id: id, _hospital_id: hospitalId, _action: action, _note: note, _reason: note } }]);
    if (rpcErr && !isMissingFn(String((rpcErr as any)?.message || ""))) return rpcErr as any;
    if (!rpcErr) return null;
    return (await supabase.from("hospital_prescriptions").update({ nhis_vetting_status: action === "approve" ? "approved" : "rejected", vetting_note: note } as never).eq("id", id)).error;
  }
  async function vetDiag(id: string, action: "approve" | "reject", note: string) {
    const rpcErr = await tryRpcs([{ fn: "hms_vet_diagnostic_order", params: { _order_id: id, _hospital_id: hospitalId, _action: action, _note: note, _reason: note } }]);
    if (rpcErr && !isMissingFn(String((rpcErr as any)?.message || ""))) return rpcErr as any;
    if (!rpcErr) return null;
    return (await supabase.from("hospital_diagnostic_orders").update({ nhis_vetting_status: action === "approve" ? "approved" : "rejected", vetting_note: note } as never).eq("id", id)).error;
  }
  const approveRx = async (r: any) => { setBusy(r.id); const error = await vetRx(r.id, "approve", "Approved by NHIS Desk (HMO)"); if (error) alert(error.message); else await load(); setBusy(null); };
  const rejectRx = async (r: any) => { const reason = prompt("Reject reason?", "Not covered by HMO"); if (!reason) return; setBusy(r.id); const error = await vetRx(r.id, "reject", reason); if (error) alert(error.message); else await load(); setBusy(null); };
  const approveDiag = async (r: any) => { setBusy(r.id); const error = await vetDiag(r.id, "approve", "Approved by NHIS Desk"); if (error) alert(error.message); else await load(); setBusy(null); };
  const rejectDiag = async (r: any) => { const reason = prompt("Reject reason?", "Not covered"); if (!reason) return; setBusy(r.id); const error = await vetDiag(r.id, "reject", reason); if (error) alert(error.message); else await load(); setBusy(null); };
  const approveBatch = async (batch: any) => {
    if (!batch) return;
    setBusy(batch.encId);
    for (const r of batch.itemsRx) { if (!isInNhisDesk(r, batch.pat, "PHARMACY")) continue; if (isVetted(r)) continue; await vetRx(r.id, "approve", "Approved by NHIS Desk - batch"); }
    for (const d of batch.itemsDiag) { if (!isInNhisDesk(d, batch.pat, "DIAGNOSTIC")) continue; if (isVetted(d)) continue; await vetDiag(d.id, "approve", "Approved by NHIS Desk - batch"); }
    setBusy(null); await load();
  };

  const tabs = [["frontdesk", "🏥 NHIS Front Desk"], ["vetting", "🔍 Vetting"], ["dashboard", "📊 Dashboard"], ["patients", "👥 NHIS / HMO Patients"], ["history", "📜 Approval History"], ["captured", "🧾 Captured Bills"], ["register", "➕ Register Patient"], ["eligibility", "✅ Eligibility"], ["preauth", "📝 Pre-Auth"], ["claims", "📋 Claims"], ["hmo", "🏥 HMO List"], ["copay", "💳 Copay"], ["reports", "📈 Reports"]];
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
    return (
      <div className="w-full bg-[#eef2f2] p-2 sm:p-3 text-[13px]">
        <div className="flex justify-between bg-white rounded-xl px-4 py-3 border">
          <button onClick={() => setSelectedEncounterId(null)} className="text-xs font-bold border-2 rounded-full px-4 py-2 bg-white">← BACK TO PATIENTS</button>
          <span className="text-xs font-bold bg-[#0056D2] text-white px-3 py-1.5 rounded-full">{b.payer.toUpperCase()} • Visit {String(b.encId).slice(0, 8)}</span>
        </div>
        <div className="bg-white rounded-xl p-4 border mt-3">
          <div className="flex justify-between gap-2">
            <div className="font-bold text-[15px]">👤 Patient Information</div>
            {isOverAgeDependant(pat) && <span className="bg-red-600 text-white px-3 py-1 rounded-full text-xs font-bold">⛔ {overAgeLabel(pat)} — NHIS Dependant Over 18 — NOT ELIGIBLE</span>}
          </div>
          <div className="text-xs mt-2">
            <div><b>{pat?.full_name || "—"}</b> {pat?.is_dependant ? "(Dependant)" : "(Principal)"} • MRN: {pat?.mrn || "—"} • Age: {getAge(pat?.date_of_birth) ?? "—"} yrs</div>
            <div className="mt-1">{b.payer === "nhis" ? "NHIS ID:" : "HMO Enrollee:"} {b.payer === "nhis" ? (pat?.nhis_id || "—") : (pat?.hmo_enrollee_id || "—")} • HMO: {pat?.hmo_name || pat?.hmo_provider || "—"} • Phone: {pat?.phone || "—"}</div>
            <div className="mt-1">🩺 Diagnosis: {enc?.diagnosis || enc?.chief_complaint || "—"}</div>
            {pat?.next_of_kin_name && <div className="mt-1">Next of Kin: <b>{pat.next_of_kin_name}</b> ({pat.next_of_kin_relationship || "—"}) • {pat.next_of_kin_phone || "—"}</div>}
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 border mt-3">
          <div className="flex justify-between items-center">
            <div className="font-bold text-[15px]">💊 Full Treatment</div>
            {b.pending > 0 && <button disabled={busy === b.encId} onClick={() => approveBatch(b)} className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-xs font-bold">{busy === b.encId ? "APPROVING..." : `✓ APPROVE ALL ${b.pending} PENDING`}</button>}
          </div>
          <div className="space-y-2 mt-3">
            {b.itemsRx.map((it: any, idx: number) => (
              <div key={it.id} className="flex justify-between gap-3 border rounded-xl p-3 text-xs">
                <div><div className="font-black">{idx + 1}. 💊 {cleanMed(it.medication)}</div><div className="text-gray-600">{[it.dosage, it.frequency, it.duration].filter(Boolean).join(" • ") || "—"} • Qty {it.quantity ?? 1} • {naira(Number(it.unit_price_kobo || 0))}</div></div>
                <div className="flex gap-1 items-start">
                  {!isVetted(it) && isInNhisDesk(it, pat, "PHARMACY") && <button disabled={busy === it.id} onClick={() => approveRx(it)} className="bg-emerald-600 text-white px-2 py-1 rounded-lg font-bold">✓ APPROVE</button>}
                  {!isVetted(it) && isInNhisDesk(it, pat, "PHARMACY") && <button disabled={busy === it.id} onClick={() => rejectRx(it)} className="bg-red-600 text-white px-2 py-1 rounded-lg font-bold">✕ REJECT</button>}
                </div>
              </div>
            ))}
            {b.itemsDiag.map((it: any, idx: number) => (
              <div key={it.id} className="flex justify-between gap-3 border rounded-xl p-3 bg-purple-50 text-xs">
                <div><div className="font-black">{b.itemsRx.length + idx + 1}. 🧪 {Array.isArray(it.tests) ? it.tests.join(", ") : (it.tests || it.test_name || "Diagnostic")}</div><div className="text-gray-600">Status: {it.status}</div></div>
                <div className="flex gap-1 items-start">
                  {!isVetted(it) && <button disabled={busy === it.id} onClick={() => approveDiag(it)} className="bg-emerald-600 text-white px-2 py-1 rounded-lg font-bold">✓ APPROVE → Lab</button>}
                  {!isVetted(it) && <button disabled={busy === it.id} onClick={() => rejectDiag(it)} className="bg-red-600 text-white px-2 py-1 rounded-lg font-bold">✕ REJECT</button>}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 border-t pt-3 flex justify-between items-center">
            <span className="text-xs text-gray-500">{alreadyCaptured ? "✓ BILL CAPTURED" : "Click CAPTURE BILL when filed for claims."}</span>
            <button onClick={() => { if (alreadyCaptured) { setTab("captured"); return; } captureBill(b); setTab("captured"); }} className="px-5 py-2.5 rounded-full text-xs font-bold bg-[#0056D2] text-white">{alreadyCaptured ? "✓ CAPTURED — VIEW →" : "🧾 CAPTURE BILL"}</button>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 border mt-3">
          <div className="font-bold text-[15px]">🧾 Invoices</div>
          {selectedInvoices.length === 0 && <p className="text-xs text-gray-500 mt-2">No invoice yet.</p>}
          {selectedInvoices.map((inv: any) => (<div key={inv.id} className="flex justify-between border rounded-xl p-3 text-xs bg-gray-50 mt-2"><span>Invoice {String(inv.id).slice(0, 8)}</span><span><b>{naira(inv.total_kobo)}</b> • Paid {naira(inv.amount_paid_kobo)} • {inv.status}</span></div>))}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-[#eef2f2] p-2 sm:p-3 text-[13px]">
      <div className="flex flex-wrap justify-between gap-2 items-center bg-white rounded-xl px-4 py-3 border">
        <div>
          <div className="font-bold">NHIS Desk <span className="font-normal text-gray-500">| Vetting Gate + Front Desk + Billing</span></div>
          <div className="text-[11px] text-gray-500">Front Desk = Register + Eligibility + Send to Vitals.</div>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => setTab("frontdesk")} className="text-xs bg-[#0056D2] text-white rounded-lg px-3 py-1.5 font-bold">🏥 Front Desk</button>
          <button onClick={() => setTab("register")} className="text-xs bg-emerald-600 text-white rounded-lg px-3 py-1.5 font-bold">➕ Register Patient</button>
          <button onClick={() => navigate({ to: "/hospital-billing" })} className="text-xs bg-white border rounded-lg px-3 py-1.5">→ Billing Dashboard</button>
          <button onClick={load} className="text-xs border rounded-lg px-3 py-1.5">↻ Refresh</button>
        </div>
      </div>
      <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
        {tabs.map(([id, label]) => (<button key={id} onClick={() => setTab(id)} className={`shrink-0 px-4 py-2 rounded-full text-xs font-bold border ${tab === id ? "bg-[#0056D2] text-white" : "bg-white"}`}>{label}</button>))}
      </div>
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 mt-3">
        {[["⏳ Pending Vetting", `${pendingAll.length}`], ["💊 Pharmacy (HMO only)", `${counts.PHARMACY}`], ["🧪 Lab", `${counts.LAB}`], ["📻 Radiology", `${counts.RADIOLOGY}`]].map(([l, v]) => (<div key={l} className="bg-white rounded-xl p-4 border"><div className="text-[11px] text-gray-500">{l}</div><div className="font-black text-xl">{v}</div></div>))}
      </div>
      <div className="bg-white rounded-xl p-4 border mt-3">
        {tab === "frontdesk" && (
          <div>
            <div className="font-bold text-[15px]">🏥 NHIS Front Desk — Register • Search • Pick Visitor • Send to Vitals</div>
            <p className="text-xs text-gray-500 mt-1">List shows <b>Principals only</b>. Click a Principal → pick who is visiting today (Principal OR one Dependant) → Send that ONE person to Vitals.</p>
            <div className="flex flex-wrap gap-2 mt-3">
              <input value={frontDeskSearch} onChange={e => { setFrontDeskSearch(e.target.value); setFrontDeskSelectedPatId(null); setSelectedVisitorId(null); }} placeholder="Search by Name / MRN / NHIS ID / HMO Enrollee / Phone..." className="flex-1 min-w-[260px] border rounded-full px-4 py-2.5 text-xs" />
              <button onClick={() => setTab("register")} className="bg-emerald-600 text-white px-5 py-2.5 rounded-full text-xs font-bold">➕ Register New Patient</button>
              <button onClick={() => setTab("vetting")} className="bg-[#0056D2] text-white px-5 py-2.5 rounded-full text-xs font-bold">🔍 Vetting Queue ({pendingAll.length})</button>
            </div>
            <div className="flex gap-1 mt-2 flex-wrap text-xs">
              {(["principals", "dependants", "all"] as const).map(v => (<button key={v} onClick={() => setFrontDeskView(v)} className={`px-3 py-1.5 rounded-full font-bold border ${frontDeskView === v ? "bg-[#0056D2] text-white" : "bg-white"}`}>{v === "principals" ? "👤 Principals Only" : v === "dependants" ? "👶 Dependants Only" : "👥 All"}</button>))}
              <span className="text-gray-500 self-center ml-1">Showing {frontDeskPatients.length} • Dependants live under their Principal</span>
            </div>
            <div className="grid md:grid-cols-2 gap-3 mt-3">
              <div className="border rounded-xl p-3 bg-gray-50">
                <div className="font-bold text-xs">👥 {frontDeskView === "principals" ? "Principals" : frontDeskView === "dependants" ? "Dependants" : "All"} ({frontDeskPatients.length})</div>
                <div className="space-y-1 mt-2 max-h-[320px] overflow-y-auto">
                  {frontDeskPatients.map((p: any) => {
                    const over = isOverAgeDependant(p);
                    const depCount = Object.values(patMap).filter((x: any) => x.principal_id === p.id || x.principal_patient_id === p.id || x.parent_patient_id === p.id).length;
                    return (
                      <div key={p.id || p.mrn} className={`flex gap-1 items-center border rounded-lg p-1 bg-white ${frontDeskSelectedPatId === (p.id || p.mrn) ? "border-[#0056D2] ring-2 ring-blue-200" : ""} ${over ? "border-red-300 bg-red-50" : ""}`}>
                        <button onClick={() => { setFrontDeskSelectedPatId(p.id || p.mrn); setSelectedVisitorId(p.id); }} className="flex-1 text-left p-1 text-xs hover:bg-blue-50">
                          <b>{p.full_name}</b> {p.is_dependant ? <span className="text-[10px] bg-amber-100 px-1 rounded font-bold">DEPENDANT</span> : <span className="text-[10px] bg-blue-100 px-1 rounded font-bold">PRINCIPAL</span>} {over ? <span className="text-[10px] bg-red-600 text-white px-1 rounded font-bold">⛔ {overAgeLabel(p)}</span> : null}
                          <span className="text-gray-500"> • MRN {p.mrn} • {p.nhis_id ? `NHIS ${p.nhis_id}` : `HMO ${p.hmo_name || p.hmo_provider || ""}`}</span>
                          <br />
                          <span className="text-gray-500">{p.phone || "No phone"}{p.next_of_kin_name ? ` • NOK: ${p.next_of_kin_name}` : ""}{!p.is_dependant && depCount > 0 ? ` • ${depCount} dependant(s)` : ""}{getAge(p.date_of_birth) !== null ? ` • ${getAge(p.date_of_birth)} yrs` : ""}</span>
                        </button>
                        <button disabled={vitalsBusy === p.id || over} onClick={() => sendToVitals(p)} className={`shrink-0 px-2 py-1.5 rounded-lg text-[10px] font-bold text-white ${over ? "bg-gray-400" : "bg-teal-600"}`}>🩺 {over ? "BLOCKED" : vitalsBusy === p.id ? "Sending..." : "Send to Vitals"}</button>
                      </div>
                    );
                  })}
                  {frontDeskPatients.length === 0 && <p className="text-xs text-gray-500 bg-white border rounded-lg p-2">No patient found. Click <b>➕ Register New Patient</b>.</p>}
                </div>
              </div>
              <div className="border rounded-xl p-3 bg-blue-50">
                <div className="font-bold text-xs">✅ Eligibility — {frontDeskSelectedPat ? frontDeskSelectedPat.full_name : "Select a Principal on the left"}</div>
                {!frontDeskSelectedPat && <p className="text-xs text-gray-500 mt-2 bg-white border rounded-lg p-2">Click a Principal name to see them + their dependants.</p>}
                {frontDeskSelectedPat && (
                  <div className="text-xs mt-2 space-y-2">
                    <div className="bg-white border rounded-lg p-3">
                      <div className="font-bold">👤 Who is visiting today? — Pick ONE</div>
                      <div className="space-y-1 mt-2">
                        {[frontDeskPrincipal, ...frontDeskDependants].filter(Boolean).map((person: any) => {
                          const over = isOverAgeDependant(person);
                          const isPrincipal = person.id === frontDeskPrincipal?.id;
                          const selected = selectedVisitor?.id === person.id;
                          return (
                            <label key={person.id} className={`flex items-center gap-2 border rounded-lg p-2 cursor-pointer ${selected ? "border-[#0056D2] bg-blue-50" : "bg-white"} ${over ? "border-red-300 bg-red-50" : ""}`}>
                              <input type="radio" name="visitor" checked={selected} onChange={() => setSelectedVisitorId(person.id)} />
                              <span className="flex-1">
                                <b>{person.full_name}</b> <span className="text-[10px] px-1 rounded font-bold bg-gray-100">{isPrincipal ? "PRINCIPAL" : `DEPENDANT • ${person.relationship_to_principal || "Dependant"}`}</span> {over ? <span className="text-[10px] bg-red-600 text-white px-1 rounded font-bold">⛔ {overAgeLabel(person)} — NHIS BLOCKED</span> : null}
                                <br />
                                <span className="text-gray-500">MRN {person.mrn} • {getAge(person.date_of_birth) ?? "—"} yrs • DOB {person.date_of_birth || "—"}</span>
                              </span>
                            </label>
                          );
                        })}
                      </div>
                      <div className="flex gap-2 mt-2 flex-wrap">
                        <button disabled={!selectedVisitor || vitalsBusy === selectedVisitor?.id || isOverAgeDependant(selectedVisitor)} onClick={() => selectedVisitor && sendToVitals(selectedVisitor)} className={`px-4 py-2 rounded-full font-bold text-white ${selectedVisitor && isOverAgeDependant(selectedVisitor) ? "bg-gray-400" : "bg-teal-600"}`}>🩺 {selectedVisitor && isOverAgeDependant(selectedVisitor) ? "⛔ BLOCKED — Over Age" : vitalsBusy === selectedVisitor?.id ? "Sending..." : `Send ${selectedVisitor?.full_name?.split(" ")[0] || ""} to Vitals →`}</button>
                        <span className="text-gray-500 self-center">Only the selected person goes to Vitals — not the whole family.</span>
                      </div>
                    </div>
                    <div className="bg-white border rounded-lg p-3">
                      <div><b>Selected:</b> {selectedVisitor?.full_name} {selectedVisitor?.is_dependant ? "(Dependant)" : "(Principal)"} {selectedVisitor && isOverAgeDependant(selectedVisitor) ? <span className="bg-red-600 text-white px-2 py-0.5 rounded-full font-bold text-[10px]">⛔ {overAgeLabel(selectedVisitor)} — NOT ELIGIBLE</span> : <span className="text-emerald-700 font-bold">✓ ELIGIBLE</span>}</div>
                      <div><b>MRN:</b> {selectedVisitor?.mrn}</div>
                      <div><b>Payer:</b> <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${frontDeskSelectedPayer === "nhis" ? "bg-emerald-600 text-white" : "bg-purple-600 text-white"}`}>{frontDeskSelectedPayer.toUpperCase()}</span></div>
                      <div><b>{frontDeskSelectedPayer === "nhis" ? "NHIS ID:" : "HMO Enrollee:"}</b> {frontDeskSelectedPayer === "nhis" ? (selectedVisitor?.nhis_id || "—") : (selectedVisitor?.hmo_enrollee_id || "—")}</div>
                      <div><b>HMO:</b> {selectedVisitor?.hmo_name || selectedVisitor?.hmo_provider || "—"}</div>
                      <div><b>Phone:</b> {selectedVisitor?.phone || "—"} • <b>Age:</b> {getAge(selectedVisitor?.date_of_birth) ?? "—"} yrs</div>
                      <div><b>Next of Kin:</b> {selectedVisitor?.next_of_kin_name ? `${selectedVisitor.next_of_kin_name} (${selectedVisitor.next_of_kin_relationship || "—"}) • ${selectedVisitor.next_of_kin_phone || "—"}` : "— Not recorded"}</div>
                      {selectedVisitor && isOverAgeDependant(selectedVisitor) && <div className="mt-2 bg-red-50 border border-red-200 rounded-lg p-2 text-red-700 font-bold">⛔ NHIS/NHIA rule: Dependants over 18 are not covered. Ask patient to register as a new Principal, or switch to HMO / Private. HMO dependants have no age limit.</div>}
                      {selectedVisitor && !isOverAgeDependant(selectedVisitor) && <div className="mt-2 font-bold text-emerald-700">✓ ELIGIBLE — {frontDeskSelectedPayer === "nhis" ? "NHIS: Drugs → Cashier 10% | Labs/Radiology → This Desk ₦0" : "HMO: All → This Desk, Patient pays ₦0 (no age limit for HMO dependants)"}</div>}
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      <button onClick={() => { if (selectedVisitor) setSearchText(selectedVisitor.full_name); setTab("patients"); }} className="bg-[#0056D2] text-white px-4 py-2 rounded-full font-bold">👥 Open Patient Batches →</button>
                      <button onClick={() => { if (selectedVisitor) setSearchText(selectedVisitor.full_name); setTab("history"); }} className="bg-white border px-4 py-2 rounded-full font-bold">📜 History →</button>
                      <button onClick={() => setTab("vetting")} className="bg-white border px-4 py-2 rounded-full font-bold">🔍 Vetting →</button>
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div className="mt-3 border rounded-xl p-3">
              <div className="font-bold text-xs">📅 Today's Arrivals — {todayStr} ({todaysArrivals.length})</div>
              {todaysArrivals.length === 0 && <p className="text-xs text-gray-500 mt-2">No arrivals yet today.</p>}
              <div className="grid md:grid-cols-2 gap-2 mt-2">
                {todaysArrivals.map((b: any) => (<button key={b.encId} onClick={() => setSelectedEncounterId(b.encId)} className="text-left border rounded-lg p-2 bg-white text-xs hover:bg-blue-50"><b>{b.pat?.full_name}</b> <span className="text-gray-500">• {b.payer.toUpperCase()} • {b.count} order(s)</span><br /><span className="text-blue-700 font-bold">🩺 {b.enc?.diagnosis || b.enc?.chief_complaint || "No diagnosis"}</span></button>))}
              </div>
            </div>
          </div>
        )}
        {tab === "vetting" && (
          <div>
            <div className="flex justify-between items-center"><div className="font-bold text-[15px]">🔍 Vetting — Approve Before Service</div><div className="flex gap-1">{["ALL", "PHARMACY", "LAB", "RADIOLOGY"].map(d => (<button key={d} onClick={() => setFilterDept(d)} className={`px-3 py-1.5 rounded-full text-xs font-bold border ${filterDept === d ? "bg-[#0056D2] text-white" : "bg-white"}`}>{d}</button>))}</div></div>
            <p className="text-xs text-gray-500 mt-1">Approve = drops straight at the right department. {loading ? "Loading..." : ""}</p>
            {filtered.length === 0 && !loading && <p className="text-xs text-gray-500 mt-3 bg-blue-50 border rounded-xl p-3">✓ Nothing pending.</p>}
            {filtered.map((r: any) => {
              const enc = encMap[r.encounter_id];
              const pat = r._patient || enc?.patient;
              const payer = getPayer(r, pat);
              return (
                <div key={r._kind + r.id} className="flex justify-between gap-2 border rounded-xl p-3 mt-2 text-xs bg-amber-50">
                  <div><span className="font-bold bg-white border px-2 py-0.5 rounded-full">{r._dept}</span> <b>{pat?.full_name || "Patient"}</b> — {pat?.mrn || ""} <span className={`ml-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${payer === "nhis" ? "bg-emerald-100 text-emerald-800" : "bg-purple-100 text-purple-800"}`}>{payer === "nhis" ? "NHIS" : "HMO"}</span>{isOverAgeDependant(pat) ? <span className="ml-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-600 text-white">⛔ {overAgeLabel(pat)}</span> : null}<br /><span>{r._service}</span></div>
                  <div className="flex gap-2 items-start">
                    <button disabled={busy === r.id} onClick={() => r._kind === "PHARMACY" ? approveRx(r) : approveDiag(r)} className="bg-[#00A69C] text-white px-3 py-1.5 rounded-lg font-bold">✓ Approve</button>
                    <button disabled={busy === r.id} onClick={() => r._kind === "PHARMACY" ? rejectRx(r) : rejectDiag(r)} className="bg-red-600 text-white px-3 py-1.5 rounded-lg font-bold">✕ Reject</button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        {tab === "dashboard" && (
          <div>
            <div className="font-bold">NHIS Desk Dashboard</div>
            <p className="text-xs text-gray-500 mt-1">Pending: {pendingAll.length} • Pharmacy: {counts.PHARMACY} • Lab: {counts.LAB} • Radiology: {counts.RADIOLOGY} • Batches: {batches.length} • Captured: {capturedList.length}</p>
            <div className="flex gap-2 mt-3 flex-wrap">
              <button onClick={() => setTab("frontdesk")} className="bg-[#0056D2] text-white px-4 py-2 rounded-lg text-xs font-bold">🏥 Front Desk →</button>
              <button onClick={() => setTab("patients")} className="bg-white border px-4 py-2 rounded-lg text-xs font-bold">👥 Patients →</button>
              <button onClick={() => setTab("register")} className="bg-white border px-4 py-2 rounded-lg text-xs font-bold">➕ Register →</button>
            </div>
          </div>
        )}
        {tab === "patients" && (
          <div>
            <div className="font-bold text-[15px]">👥 NHIS / HMO Patients — One Batch Per Visit</div>
            {DateFilterBar}
            <div className="flex flex-wrap gap-2 mt-3">
              <input value={searchText} onChange={e => setSearchText(e.target.value)} placeholder="Search patient, MRN, NHIS ID..." className="flex-1 min-w-[220px] border rounded-full px-4 py-2 text-xs" />
              <div className="flex gap-1">{(["ALL", "NHIS", "HMO"] as const).map(p => (<button key={p} onClick={() => setPayerFilter(p)} className={`px-3 py-2 rounded-full text-xs font-bold border ${payerFilter === p ? "bg-[#0056D2] text-white" : "bg-white"}`}>{p}</button>))}</div>
            </div>
            <div className="text-xs text-gray-500 mt-2">Showing <b>{batches.length}</b> visits</div>
            {batches.length === 0 && !loading && <p className="text-xs text-gray-500 mt-3 bg-blue-50 border rounded-xl p-3">No NHIS/HMO patients found.</p>}
            <div className="grid md:grid-cols-2 gap-3 mt-3">
              {batches.map((b: any) => (
                <button key={b.encId} onClick={() => setSelectedEncounterId(b.encId)} className="text-left bg-white rounded-2xl border-2 p-4 hover:border-[#0056D2] flex justify-between gap-3 items-center">
                  <div>
                    <div className="font-black">{b.pat?.full_name || "Patient"}{isOverAgeDependant(b.pat) ? <span className="ml-2 text-[10px] bg-red-600 text-white px-2 py-0.5 rounded-full">⛔ {overAgeLabel(b.pat)}</span> : null}</div>
                    <div className="text-xs text-gray-500">MRN: {b.pat?.mrn || "—"} • {b.payer.toUpperCase()} • {b.count} order(s) • Full {naira(b.total)} • Copay {naira(b.due)}</div>
                    <div className="text-xs text-blue-700 font-bold mt-0.5">🩺 {b.enc?.diagnosis || b.enc?.chief_complaint || "No diagnosis"}</div>
                  </div>
                  <span className="text-xs font-black text-white bg-[#0056D2] px-3 py-1.5 rounded-full">OPEN →</span>
                </button>
              ))}
            </div>
          </div>
        )}
        {tab === "history" && (
          <div>
            <div className="font-bold text-[15px]">📜 Approval History — Bulk Per Patient</div>
            {DateFilterBar}
            <div className="text-xs text-gray-500 mt-2"><b>{historyGrouped.length}</b> patients • <b>{history.length}</b> services</div>
            <div className="space-y-2 mt-3">
              {historyGrouped.map((g: any) => {
                const expanded = expandedHistoryId === g.encId;
                const captured = isCaptured(g.encId);
                return (
                  <div key={g.encId} className="border rounded-xl bg-white overflow-hidden">
                    <button onClick={() => setExpandedHistoryId(expanded ? null : g.encId)} className="w-full text-left flex justify-between gap-3 p-3 text-xs items-center">
                      <div><div className="font-black">{g.pat?.full_name || "—"} {isOverAgeDependant(g.pat) ? <span className="text-[10px] bg-red-600 text-white px-1 rounded">⛔ {overAgeLabel(g.pat)}</span> : null}</div><div className="text-gray-500">MRN: {g.pat?.mrn || "—"} • {g.payer.toUpperCase()} • {new Date(g.created_at).toLocaleDateString()}</div></div>
                      <span className="text-[11px] font-black bg-blue-100 text-blue-800 px-2 py-1 rounded-full">{g.items.length} service(s)</span>
                    </button>
                    {expanded && (
                      <div className="border-t bg-gray-50 p-3 text-xs space-y-2">
                        {g.items.map((h: any) => (<div key={h.id} className="flex justify-between gap-2 bg-white border rounded-lg p-2"><span>{h.kind === "PHARMACY" ? "💊" : "🧪"} <b>{cleanMed(h.label)}</b></span><span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${h.status === "APPROVED" || h.status === "DISPENSED" ? "bg-emerald-600 text-white" : "bg-red-600 text-white"}`}>{h.status}</span></div>))}
                        <div className="flex gap-2"><button onClick={() => setSelectedEncounterId(g.encId)} className="bg-white border px-3 py-2 rounded-full font-bold">Open Full Patient Page →</button>{captured ? <button onClick={() => setTab("captured")} className="bg-emerald-600 text-white px-4 py-2 rounded-full font-bold">✓ CAPTURED →</button> : <button onClick={() => { const batch = g.batch || batches.find((x: any) => x.encId === g.encId); if (batch) captureBill(batch); }} className="bg-[#0056D2] text-white px-4 py-2 rounded-full font-bold">🧾 CAPTURE BILL</button>}</div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
        {tab === "captured" && (
          <div>
            <div className="font-bold text-[15px]">🧾 Captured Bills</div>
            {DateFilterBar}
            <div className="text-xs text-gray-500 mt-2"><b>{capturedFiltered.length}</b> captured • Total: <b>{naira(capturedFiltered.reduce((t: number, c: any) => t + c.total, 0))}</b></div>
            <div className="space-y-2 mt-3">
              {capturedFiltered.map((c: any) => (
                <div key={c.encId} className="flex justify-between gap-3 border-2 border-emerald-300 bg-emerald-50 rounded-xl p-3 text-xs">
                  <div><div className="font-black">🧾 {c.patientName} <span className="text-[10px] bg-emerald-600 text-white px-2 py-0.5 rounded-full">✓ CAPTURED</span></div><div className="text-gray-600">MRN: {c.mrn} • {c.payer.toUpperCase()} • Total {naira(c.total)}</div><div className="mt-1"><b>Captured by:</b> {c.capturedBy} • {new Date(c.capturedAt).toLocaleString()}</div></div>
                  <button onClick={() => setSelectedEncounterId(c.encId)} className="bg-[#0056D2] text-white px-3 py-2 rounded-lg font-bold h-fit">Open Patient →</button>
                </div>
              ))}
            </div>
          </div>
        )}
        {tab === "register" && (
          <div>
            <div className="font-bold text-[15px]">➕ Register Patient — NHIS / HMO (Principal + Dependants)</div>
            <p className="text-xs text-gray-500 mt-1">Register Principal → Add Dependants → Dependants inherit NHIS/HMO + Next of Kin. <b>NHIS dependants over 18 will be flagged OVER AGE.</b> HMO has no age limit. Logged in as: <b>{staffName}</b></p>
            {regMsg && (
              <div className="text-xs mt-2 bg-emerald-50 border border-emerald-200 rounded-xl p-3">
                <div>{regMsg}</div>
                {lastRegisteredId && (
                  <div className="flex gap-2 mt-2 flex-wrap">
                    <button disabled={vitalsBusy === lastRegisteredId} onClick={async () => { const pat = (patMap as any)[lastRegisteredId] || { id: lastRegisteredId, full_name: regForm.full_name, payer_type: regForm.payer_type }; await sendToVitals(pat); }} className="bg-teal-600 text-white px-4 py-2 rounded-full font-bold">🩺 Send Principal to Vitals →</button>
                    <button onClick={() => { resetRegForm(); setRegMsg(""); setLastRegisteredId(null); }} className="bg-white border px-4 py-2 rounded-full font-bold">➕ Register Another</button>
                    <button onClick={() => setTab("frontdesk")} className="bg-white border px-4 py-2 rounded-full font-bold">🏥 Back to Front Desk →</button>
                  </div>
                )}
              </div>
            )}
            <div className="mt-3 bg-blue-50 border border-blue-200 rounded-xl p-3">
              <div className="font-bold text-xs">👤 PRINCIPAL — Main Enrollee</div>
              <div className="grid md:grid-cols-3 gap-3 mt-3 text-xs">
                <label>Full Name *<input value={regForm.full_name} onChange={e => setRegForm({ ...regForm, full_name: e.target.value })} placeholder="e.g. Amina Musa" className="w-full mt-1 border rounded-lg px-3 py-2 bg-white" /></label>
                <label>MRN (optional)<input value={regForm.mrn} onChange={e => setRegForm({ ...regForm, mrn: e.target.value })} className="w-full mt-1 border rounded-lg px-3 py-2 bg-white" /></label>
                <label>Payer *<select value={regForm.payer_type} onChange={e => setRegForm({ ...regForm, payer_type: e.target.value })} className="w-full mt-1 border rounded-lg px-3 py-2 bg-white"><option value="nhis">NHIS / NHIA</option><option value="hmo">HMO</option></select></label>
                <label>NHIS ID<input value={regForm.nhis_id} onChange={e => setRegForm({ ...regForm, nhis_id: e.target.value })} className="w-full mt-1 border rounded-lg px-3 py-2 bg-white" /></label>
                <label>HMO Name<input value={regForm.hmo_name} onChange={e => setRegForm({ ...regForm, hmo_name: e.target.value })} className="w-full mt-1 border rounded-lg px-3 py-2 bg-white" /></label>
                <label>HMO Provider<input value={regForm.hmo_provider} onChange={e => setRegForm({ ...regForm, hmo_provider: e.target.value })} className="w-full mt-1 border rounded-lg px-3 py-2 bg-white" /></label>
                <label>HMO Enrollee ID<input value={regForm.hmo_enrollee_id} onChange={e => setRegForm({ ...regForm, hmo_enrollee_id: e.target.value })} className="w-full mt-1 border rounded-lg px-3 py-2 bg-white" /></label>
                <label>Phone<input value={regForm.phone} onChange={e => setRegForm({ ...regForm, phone: e.target.value })} className="w-full mt-1 border rounded-lg px-3 py-2 bg-white" /></label>
                <label>Gender<select value={regForm.gender} onChange={e => setRegForm({ ...regForm, gender: e.target.value })} className="w-full mt-1 border rounded-lg px-3 py-2 bg-white"><option>Female</option><option>Male</option><option>Other</option></select></label>
                <label>Date of Birth<input type="date" value={regForm.date_of_birth} onChange={e => setRegForm({ ...regForm, date_of_birth: e.target.value })} className="w-full mt-1 border rounded-lg px-3 py-2 bg-white" /></label>
                <label className="md:col-span-3">Address<input value={regForm.address} onChange={e => setRegForm({ ...regForm, address: e.target.value })} className="w-full mt-1 border rounded-lg px-3 py-2 bg-white" /></label>
              </div>
            </div>
            <div className="mt-3 bg-amber-50 border border-amber-200 rounded-xl p-3">
              <div className="font-bold text-xs">👨‍👩‍👧 NEXT OF KIN — Enter once. Dependants inherit this.</div>
              <div className="grid md:grid-cols-4 gap-3 mt-3 text-xs">
                <label>Next of Kin Name<input value={regForm.next_of_kin_name} onChange={e => setRegForm({ ...regForm, next_of_kin_name: e.target.value })} className="w-full mt-1 border rounded-lg px-3 py-2 bg-white" /></label>
                <label>Next of Kin Phone<input value={regForm.next_of_kin_phone} onChange={e => setRegForm({ ...regForm, next_of_kin_phone: e.target.value })} className="w-full mt-1 border rounded-lg px-3 py-2 bg-white" /></label>
                <label>Relationship<select value={regForm.next_of_kin_relationship} onChange={e => setRegForm({ ...regForm, next_of_kin_relationship: e.target.value })} className="w-full mt-1 border rounded-lg px-3 py-2 bg-white"><option>Spouse</option><option>Father</option><option>Mother</option><option>Brother</option><option>Sister</option><option>Son</option><option>Daughter</option><option>Friend</option><option>Other</option></select></label>
                <label>Next of Kin Address<input value={regForm.next_of_kin_address} onChange={e => setRegForm({ ...regForm, next_of_kin_address: e.target.value })} className="w-full mt-1 border rounded-lg px-3 py-2 bg-white" /></label>
              </div>
            </div>
            <div className="mt-3 bg-purple-50 border border-purple-200 rounded-xl p-3">
              <div className="flex justify-between items-center"><div className="font-bold text-xs">👶 DEPENDANTS — {dependants.length} added</div><button type="button" onClick={() => setDependants([...dependants, { ...EMPTY_DEPENDANT }])} className="bg-purple-600 text-white px-4 py-2 rounded-full text-xs font-bold">+ Add Dependant</button></div>
              {dependants.length === 0 && <p className="text-xs text-gray-500 mt-2">No dependants yet. Click + Add Dependant if Principal came with family.</p>}
              {dependants.map((d, idx) => {
                const age = getAge(d.date_of_birth);
                const over = regForm.payer_type === "nhis" && age !== null && age > 18;
                return (
                  <div key={idx} className={`grid md:grid-cols-5 gap-2 mt-3 text-xs bg-white border rounded-xl p-3 ${over ? "border-red-400 bg-red-50" : ""}`}>
                    <label className="md:col-span-2">Dependant {idx + 1} Full Name *<input value={d.full_name} onChange={e => { const n = [...dependants]; n[idx] = { ...n[idx], full_name: e.target.value }; setDependants(n); }} className="w-full mt-1 border rounded-lg px-3 py-2" /></label>
                    <label>Relationship<select value={d.relationship} onChange={e => { const n = [...dependants]; n[idx] = { ...n[idx], relationship: e.target.value }; setDependants(n); }} className="w-full mt-1 border rounded-lg px-3 py-2"><option>Child</option><option>Spouse</option><option>Son</option><option>Daughter</option><option>Father</option><option>Mother</option><option>Other</option></select></label>
                    <label>Gender<select value={d.gender} onChange={e => { const n = [...dependants]; n[idx] = { ...n[idx], gender: e.target.value }; setDependants(n); }} className="w-full mt-1 border rounded-lg px-3 py-2"><option>Female</option><option>Male</option><option>Other</option></select></label>
                    <label>DOB *<input type="date" value={d.date_of_birth} onChange={e => { const n = [...dependants]; n[idx] = { ...n[idx], date_of_birth: e.target.value }; setDependants(n); }} className="w-full mt-1 border rounded-lg px-3 py-2" /></label>
                    <label>Phone (optional)<input value={d.phone} onChange={e => { const n = [...dependants]; n[idx] = { ...n[idx], phone: e.target.value }; setDependants(n); }} className="w-full mt-1 border rounded-lg px-3 py-2" /></label>
                    <div className="md:col-span-5 flex justify-between items-center flex-wrap gap-2">
                      <span className="text-gray-500">Inherits: {regForm.payer_type.toUpperCase()} • NOK: {regForm.next_of_kin_name || "—"}{age !== null ? ` • Age: ${age} yrs` : ""}</span>
                      {over ? <span className="bg-red-600 text-white px-2 py-1 rounded-full font-bold">⛔ OVER AGE (NHIS) — Will be flagged</span> : regForm.payer_type === "hmo" && age !== null && age > 18 ? <span className="bg-emerald-100 text-emerald-800 px-2 py-1 rounded-full font-bold">✓ HMO — No age limit, OK</span> : null}
                      <button type="button" onClick={() => setDependants(dependants.filter((_, i) => i !== idx))} className="text-red-600 font-bold">✕ Remove</button>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="flex gap-2 mt-4 flex-wrap">
              <button disabled={regBusy} onClick={registerPatient} className="bg-emerald-600 text-white px-6 py-3 rounded-full text-xs font-bold disabled:opacity-50">{regBusy ? "REGISTERING..." : `✓ REGISTER PRINCIPAL${dependants.filter(d => d.full_name.trim()).length ? ` + ${dependants.filter(d => d.full_name.trim()).length} DEPENDANT(S)` : ""}`}</button>
              <button onClick={() => setTab("frontdesk")} className="bg-white border px-6 py-3 rounded-full text-xs font-bold">🏥 Back to Front Desk →</button>
            </div>
          </div>
        )}
        {tab === "eligibility" && (
          <div>
            <div className="font-bold">✅ Eligibility</div>
            <p className="text-xs text-gray-500 mt-1">Use 🏥 Front Desk to check eligibility.</p>
            <button onClick={() => setTab("frontdesk")} className="mt-2 bg-[#0056D2] text-white px-4 py-2 rounded-lg text-xs font-bold">🏥 Go to Front Desk →</button>
          </div>
        )}
        {tab === "preauth" && (
          <div>
            <div className="font-bold">📝 Pre-Authorization</div>
            <p className="text-xs text-gray-500 mt-1">Pre-auth is the same vetting gate, before service.</p>
            <button onClick={() => setTab("vetting")} className="mt-2 bg-[#0056D2] text-white px-4 py-2 rounded-lg text-xs font-bold">Go to Vetting →</button>
          </div>
        )}
        {tab === "claims" && (
          <div>
            <div className="font-bold">📋 Claims</div>
            <p className="text-xs text-gray-500 mt-1">Claims are built from approved + dispensed prescriptions & diagnostics. Captured Bills ({capturedList.length}) are ready for claims.</p>
            <button onClick={() => setTab("captured")} className="mt-2 bg-emerald-600 text-white px-4 py-2 rounded-lg text-xs font-bold">🧾 View Captured Bills →</button>
          </div>
        )}
        {tab === "hmo" && (
          <div>
            <div className="font-bold">🏥 HMO List</div>
            <div className="grid grid-cols-2 gap-2 mt-3 text-xs">
              {["NHIS / NHIA", "Hygeia", "Avon", "Reliance", "AXA Mansard", "Leadway", "Total Health Trust", "Clearline"].map(h => (<div key={h} className="border rounded-xl p-3"><div className="font-bold">{h}</div><div className="text-gray-500">{h.toLowerCase().includes("nhis") ? "NHIS: Drugs → Cashier 10% | Labs/Radiology → This Desk, ₦0" : "HMO: All → This Desk — Patient pays ₦0"}</div></div>))}
            </div>
          </div>
        )}
        {tab === "copay" && (
          <div>
            <div className="font-bold">💳 Copay — NHIS Drugs ONLY</div>
            <p className="text-xs text-gray-500 mt-1">Copay is ONLY 10% for NHIS DRUGS. NHIS Labs / Radiology have NO copay. HMO pays ₦0.</p>
            <button onClick={() => navigate({ to: "/hospital-billing" })} className="mt-3 bg-[#0056D2] text-white px-4 py-2 rounded-lg text-xs font-bold">Open Billing →</button>
          </div>
        )}
        {tab === "reports" && (
          <div>
            <div className="font-bold">📈 Reports</div>
            <p className="text-xs text-gray-500 mt-1">Pending: {pendingAll.length} • Total prescriptions: {rx.length} • Total diagnostics: {diag.length} • Batches: {batches.length} • Captured: {capturedList.length} • Captured value: {naira(capturedList.reduce((t: number, c: any) => t + c.total, 0))}</p>
          </div>
        )}
      </div>
    </div>
  );
}
