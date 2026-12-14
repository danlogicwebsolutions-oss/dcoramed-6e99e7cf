// @ts-nocheck
// hospital-surgical-ot.tsx - Surgical OT + WHO Surgical Safety Checklist - FULL MODULE
// Repo path: src/routes/_authenticated/hospital-surgical-ot.tsx
// WHAT IT DOES: OT list and booking, team and room assignment, status flow from
// Scheduled to Completed, WHO Sign In / Time Out / Sign Out checklist per case,
// operation notes, blood loss, specimen, complications, and payer / vetting status.
// Tables (see hospital-surgical-ot.sql): hospital_surgical_ot_cases,
// hospital_surgical_ot_who_checks.
// Routing: sidebar already links to /hospital-surgical-ot. Add
// "/hospital-surgical-ot" to ROLE_ALLOW in _authenticated.tsx for the roles that
// should open it, same as /hospital-admissions and /hospital-cssd.
// No backend changes needed beyond running hospital-surgical-ot.sql once.
// Billing rule kept: Private pays 100 percent, HMO needs vetting, NHIS copay
// defaults to 10 percent. Payment never blocks the OT team from working.
import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useHospital } from "@/hooks/use-hospital";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  Activity, AlertTriangle, CalendarDays, CheckCircle2, ChevronRight, Clock,
  Eye, Plus, RefreshCw, Scissors, Search, ShieldCheck, Stethoscope, Users, X, XCircle,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/hospital-surgical-ot")({
  head: () => ({
    meta: [
      { title: "Surgical OT WHO - D-Coramed" },
      { name: "description", content: "Surgical OT: bookings, theatre list, WHO safety checklist, operation notes and recovery." },
      { property: "og:title", content: "Surgical OT WHO - D-Coramed" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: HospitalSurgicalOt,
});

type Any = Record<string, any>;

const OT_ROOMS = ["OT 1", "OT 2", "OT 3", "Minor OT", "Labour Theatre"];
const URGENCIES = ["Elective", "Urgent", "Emergency"];
const ANAESTHESIA_TYPES = ["General", "Spinal", "Local", "Sedation", "Epidural", "Regional", "None"];
const PAYER_TYPES = ["Private", "HMO", "NHIS"];
const PROCEDURE_SUGGESTIONS = [
  "Appendectomy", "Herniorrhaphy (Hernia Repair)", "Caesarean Section", "Myomectomy",
  "Hysterectomy", "Exploratory Laparotomy", "Wound Debridement and Suturing",
  "Incision and Drainage", "Circumcision", "Hydrocelectomy", "Thyroidectomy",
  "Cholecystectomy", "Mastectomy", "Lumpectomy", "Prostatectomy",
  "Fracture Fixation (ORIF)", "Amputation", "Skin Grafting", "Episiotomy Repair",
  "Ectopic Pregnancy Surgery", "Ovarian Cystectomy", "Tonsillectomy",
];

const WHO_ITEMS: Record<string, { key: string; label: string }[]> = {
  sign_in: [
    { key: "identity", label: "Patient identity, site, procedure and consent confirmed" },
    { key: "site_marked", label: "Site marked (where applicable)" },
    { key: "anaesthesia_check", label: "Anaesthesia machine and medication check complete" },
    { key: "pulse_oximeter", label: "Pulse oximeter on patient and functioning" },
    { key: "allergy", label: "Known allergy checked" },
    { key: "airway", label: "Difficult airway / aspiration risk assessed" },
    { key: "blood_loss_risk", label: "Risk of blood loss over 500ml assessed, IV access and fluids planned" },
  ],
  time_out: [
    { key: "introductions", label: "All team members introduced by name and role" },
    { key: "confirm_patient", label: "Patient, site and procedure confirmed aloud" },
    { key: "antibiotic", label: "Antibiotic prophylaxis given within last 60 minutes (or not indicated)" },
    { key: "critical_events", label: "Anticipated critical events discussed (surgeon, anaesthetist, nursing)" },
    { key: "imaging", label: "Essential imaging displayed (where applicable)" },
  ],
  sign_out: [
    { key: "procedure_recorded", label: "Name of procedure recorded" },
    { key: "counts", label: "Instrument, sponge and needle counts correct" },
    { key: "specimen", label: "Specimen labelled (patient name, specimen, site)" },
    { key: "equipment", label: "Any equipment problems addressed" },
    { key: "recovery_concerns", label: "Key concerns for recovery and management stated" },
  ],
};

const PHASE_LABEL: Record<string, string> = { sign_in: "SIGN IN - Before induction", time_out: "TIME OUT - Before incision", sign_out: "SIGN OUT - Before patient leaves OT" };

const STATUS_FLOW: Record<string, { next: string; label: string }> = {
  scheduled: { next: "checked_in", label: "Check In Patient" },
  checked_in: { next: "in_ot", label: "Move to OT" },
  in_ot: { next: "anaesthesia", label: "Start Anaesthesia" },
  anaesthesia: { next: "surgery_started", label: "Start Surgery" },
  surgery_started: { next: "surgery_done", label: "Finish Surgery" },
  surgery_done: { next: "recovery", label: "Move to Recovery" },
  recovery: { next: "completed", label: "Complete Case" },
};

const STATUS_COLOR: Record<string, string> = {
  scheduled: "bg-blue-600 text-white",
  checked_in: "bg-cyan-600 text-white",
  in_ot: "bg-violet-600 text-white",
  anaesthesia: "bg-amber-500 text-white",
  surgery_started: "bg-red-600 text-white",
  surgery_done: "bg-orange-500 text-white",
  recovery: "bg-teal-600 text-white",
  completed: "bg-emerald-600 text-white",
  cancelled: "bg-slate-400 text-white",
  postponed: "bg-slate-500 text-white",
};

function todayKey(d?: Date) { const x = d || new Date(); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); }
function fmtDay(iso?: string | null) { if (!iso) return "-"; const d = new Date(iso); if (Number.isNaN(d.getTime())) return String(iso); return d.toLocaleDateString("en-NG", { day: "2-digit", month: "short", year: "numeric" }); }
function fmtTime(iso?: string | null) { if (!iso) return ""; try { return new Date(iso).toLocaleTimeString("en-NG", { hour: "2-digit", minute: "2-digit" }); } catch { return ""; } }
function fmtMoney(n: any) { const v = Number(n || 0); return "N" + v.toLocaleString("en-NG"); }
function calcAge(dob?: string | null) { if (!dob) return "-"; try { const d = new Date(dob); const now = new Date(); let a = now.getFullYear() - d.getFullYear(); const m = now.getMonth() - d.getMonth(); if (m < 0 || (m === 0 && now.getDate() < d.getDate())) a--; return String(a); } catch { return "-"; } }
function payerOf(r: Any) { const p = String(r?.payer_type || r?.patient?.payer_type || "").toLowerCase(); if (p.includes("nhis")) return "NHIS"; if (p.includes("hmo")) return "HMO"; if (p) return p.toUpperCase(); if (r?.patient?.hmo_name) return "HMO"; if (r?.patient?.nhis_id) return "NHIS"; return "Private"; }
function nameOf(r: Any) { return r?.patient_name || r?.patient?.full_name || "-"; }
function mrnOf(r: Any) { return r?.mrn || r?.patient?.mrn || "-"; }
function whoProgress(checks: Any[], caseId: string, phase?: string) {
  const rows = checks.filter((c) => c.case_id === caseId && (!phase || c.phase === phase));
  if (!rows.length) return { done: 0, total: WHO_ITEMS[phase || "sign_in"] ? WHO_ITEMS[phase || "sign_in"].length : 0 };
  return { done: rows.filter((c) => c.is_checked).length, total: rows.length };
}
function whoPhaseDone(checks: Any[], caseId: string, phase: string) {
  const p = whoProgress(checks, caseId, phase);
  return p.total > 0 && p.done >= p.total;
}

function HospitalSurgicalOt() {
  const { user, profile } = useAuth();
  const hosp: any = useHospital();
  const hospitalId: string | null = hosp?.hospital?.id ?? null;
  const hospitalName: string = hosp?.hospital?.name || "Hospital";
  const operatorName: string = (profile as any)?.full_name || (user as any)?.email || "OT Officer";

  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("list");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [roomFilter, setRoomFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState(todayKey());
  const [showAllDates, setShowAllDates] = useState(false);

  const [cases, setCases] = useState<Any[]>([]);
  const [checks, setChecks] = useState<Any[]>([]);

  const [bookOpen, setBookOpen] = useState(false);
  const [patientSearch, setPatientSearch] = useState("");
  const [patientResults, setPatientResults] = useState<Any[]>([]);
  const [patientSearching, setPatientSearching] = useState(false);
  const [pickedPatient, setPickedPatient] = useState<Any | null>(null);
  const [pickedEncounterId, setPickedEncounterId] = useState<string | null>(null);
  const [priceSearching, setPriceSearching] = useState(false);
  const [bookBusy, setBookBusy] = useState(false);
  const [bookForm, setBookForm] = useState({
    procedure_name: "", procedure_code: "", diagnosis: "", urgency: "Elective",
    ot_room: "OT 1", surgeon_name: "", anaesthetist_name: "", assistant_surgeon: "",
    scrub_nurse: "", circulating_nurse: "", anaesthesia_type: "General",
    scheduled_date: todayKey(), scheduled_time: "09:00", estimated_duration_min: "60",
    payer_type: "Private", hmo_name: "", price: "", notes: "",
  });

  const [detail, setDetail] = useState<Any | null>(null);
  const [whoCase, setWhoCase] = useState<Any | null>(null);
  const [notesCase, setNotesCase] = useState<Any | null>(null);
  const [notesForm, setNotesForm] = useState({ operation_notes: "", blood_loss_ml: "", specimen_sent: false, specimen_details: "", complications: "", postop_instructions: "" });
  const [notesBusy, setNotesBusy] = useState(false);
  const [cancelCase, setCancelCase] = useState<Any | null>(null);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelBusy, setCancelBusy] = useState(false);
  const [actionBusy, setActionBusy] = useState("");

  // FIX - 14 Dec 2026 - Could not find a relationship between
  // hospital_surgical_ot_cases and hospital_patients in the schema cache.
  // Cause: loadAll used an embedded patient join - PostgREST can only
  // resolve that when a real FK exists. The OT table had none,
  // so the whole list query failed. Fix: NO embedded join in this file.
  // Fetch cases plain, fetch patients in a second query, join in JS.
  // Run fix-surgical-ot-relationship.sql too so the FK exists in the DB.
  const loadAll = useCallback(async () => {
    if (!hospitalId) { setLoading(false); return; }
    setLoading(true);
    try {
      const [cRes, wRes] = await Promise.all([
        supabase.from("hospital_surgical_ot_cases").select("*").eq("hospital_id", hospitalId).order("scheduled_date", { ascending: true }).order("scheduled_time", { ascending: true }).limit(500),
        supabase.from("hospital_surgical_ot_who_checks").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: true }).limit(2000),
      ]);
      if (cRes.error) throw cRes.error;
      const rawCases: Any[] = cRes.data || [];
      const ids = Array.from(new Set(rawCases.map((c) => c.hospital_patient_id || c.patient_id).filter(Boolean)));
      let patientById: Record<string, Any> = {};
      if (ids.length) {
        const pRes: any = await supabase.from("hospital_patients").select("id, mrn, full_name, phone, date_of_birth, gender, payer_type, hmo_name, nhis_id").in("id", ids);
        if (!pRes.error && pRes.data) { (pRes.data as Any[]).forEach((p) => { patientById[p.id] = p; }); }
      }
      setCases(rawCases.map((c) => ({ ...c, patient: patientById[c.hospital_patient_id] || patientById[c.patient_id] || null })));
      if (!wRes.error) setChecks(wRes.data || []);
      else setChecks([]);
    } catch (e: any) {
      toast.error(e?.message || "Could not load OT cases. Run hospital-surgical-ot.sql first.");
    } finally { setLoading(false); }
  }, [hospitalId]);
  useEffect(() => { void loadAll(); }, [loadAll]);

  const q = search.trim().toLowerCase();
  const filtered = useMemo(() => {
    return cases.filter((r) => {
      if (!showAllDates && r.scheduled_date && String(r.scheduled_date).slice(0, 10) !== dateFilter) return false;
      if (statusFilter !== "all" && String(r.status || "") !== statusFilter) return false;
      if (roomFilter !== "All" && String(r.ot_room || "") !== roomFilter) return false;
      if (!q) return true;
      const hay = [r.ot_no, nameOf(r), mrnOf(r), r.procedure_name, r.procedure_code, r.diagnosis, r.surgeon_name, r.anaesthetist_name, r.ot_room, r.urgency].join(" ").toLowerCase();
      return hay.includes(q);
    });
  }, [cases, q, statusFilter, roomFilter, dateFilter, showAllDates]);

  const todayCases = useMemo(() => cases.filter((r) => String(r.scheduled_date || "").slice(0, 10) === todayKey()), [cases]);
  const stats = useMemo(() => ({
    scheduledToday: todayCases.filter((r) => r.status === "scheduled").length,
    inOtNow: cases.filter((r) => ["checked_in", "in_ot", "anaesthesia", "surgery_started", "surgery_done"].includes(String(r.status || ""))).length,
    recovery: cases.filter((r) => r.status === "recovery").length,
    completedToday: cases.filter((r) => r.status === "completed" && String(r.updated_at || "").slice(0, 10) === todayKey()).length,
    emergency: todayCases.filter((r) => r.urgency === "Emergency").length,
    whoIncomplete: cases.filter((r) => ["checked_in", "in_ot", "anaesthesia", "surgery_started", "surgery_done", "recovery"].includes(String(r.status || "")) && !(whoPhaseDone(checks, r.id, "sign_in") && whoPhaseDone(checks, r.id, "time_out") && whoPhaseDone(checks, r.id, "sign_out"))).length,
  }), [cases, todayCases, checks]);

  const searchPatients = async (term: string) => {
    setPatientSearch(term);
    if (term.trim().length < 2) { setPatientResults([]); return; }
    if (!hospitalId) return;
    setPatientSearching(true);
    try {
      const t = term.trim();
      const res: any = await supabase.from("hospital_patients").select("id, mrn, full_name, phone, date_of_birth, gender, payer_type, hmo_name, nhis_id").eq("hospital_id", hospitalId).or("mrn.ilike.%" + t + "%,full_name.ilike.%" + t + "%,phone.ilike.%" + t + "%").order("full_name").limit(20);
      if (res.error) throw res.error;
      setPatientResults(res.data || []);
    } catch (e: any) { toast.error(e?.message || "Patient search failed."); setPatientResults([]); }
    finally { setPatientSearching(false); }
  };

  const pickPatient = async (p: Any) => {
    setPickedPatient(p);
    setPatientResults([]);
    setPatientSearch(p.full_name + " (" + p.mrn + ")");
    const payer = String(p.payer_type || "").toLowerCase().includes("nhis") ? "NHIS" : String(p.payer_type || "").toLowerCase().includes("hmo") ? "HMO" : "Private";
    setBookForm((f) => ({ ...f, payer_type: payer, hmo_name: p.hmo_name || "" }));
    try {
      const enc: any = await supabase.from("hospital_encounters").select("id, diagnosis, diagnosis_code, chief_complaint").eq("hospital_id", hospitalId).eq("hospital_patient_id", p.id).eq("status", "open").order("created_at", { ascending: false }).limit(1).maybeSingle();
      if (!enc.error && enc.data) {
        setPickedEncounterId(enc.data.id);
        setBookForm((f) => ({ ...f, diagnosis: enc.data.diagnosis || enc.data.chief_complaint || f.diagnosis }));
      }
    } catch { /* encounter is optional */ }
  };

  const lookupPrice = async () => {
    const term = bookForm.procedure_name.trim();
    if (term.length < 3) { toast.error("Type at least 3 letters of the procedure first."); return; }
    setPriceSearching(true);
    try {
      const first = term.split(" ")[0];
      let price = 0; let code = "";
      const nRes: any = await supabase.from("hospital_nhis_price_list").select("code, service_name, nhis_price, private_price").eq("hospital_id", hospitalId).ilike("service_name", "%" + first + "%").limit(20);
      if (!nRes.error && (nRes.data || []).length) {
        const hit = (nRes.data || []).find((r: Any) => String(r.service_name || "").toLowerCase().includes(term.toLowerCase())) || nRes.data[0];
        price = Number(bookForm.payer_type === "NHIS" ? hit.nhis_price || hit.private_price || 0 : hit.private_price || hit.nhis_price || 0);
        code = hit.code || "";
      }
      if (!price) {
        const hRes: any = await supabase.from("hmo_tariffs").select("code, name, price").eq("hospital_id", hospitalId).ilike("name", "%" + term + "%").limit(20);
        if (!hRes.error && (hRes.data || []).length) { price = Number(hRes.data[0].price || 0); code = hRes.data[0].code || code; }
      }
      if (price > 0) { setBookForm((f) => ({ ...f, price: String(price), procedure_code: f.procedure_code || code })); toast.success("Tariff price found: " + fmtMoney(price)); }
      else toast.error("No tariff price found. Enter the price manually.");
    } catch (e: any) { toast.error(e?.message || "Price lookup failed. Enter the price manually."); }
    finally { setPriceSearching(false); }
  };

  const nextOtNo = () => {
    const nums = cases.map((c) => Number(String(c.ot_no || "").replace(/[^0-9]/g, ""))).filter((n) => !Number.isNaN(n));
    const next = (nums.length ? Math.max(...nums) : 0) + 1;
    return "OT-" + String(next).padStart(3, "0");
  };

  const createCase = async () => {
    if (!hospitalId) return;
    if (!pickedPatient) { toast.error("Pick a patient first."); return; }
    if (!bookForm.procedure_name.trim()) { toast.error("Enter the procedure name."); return; }
    if (!bookForm.surgeon_name.trim()) { toast.error("Enter the surgeon name."); return; }
    setBookBusy(true);
    try {
      const price = Number(bookForm.price || 0);
      const copayPct = bookForm.payer_type === "NHIS" ? 10 : bookForm.payer_type === "HMO" ? 0 : 100;
      const otNo = nextOtNo();
      const payload: Any = {
        hospital_id: hospitalId, ot_no: otNo,
        hospital_patient_id: pickedPatient.id, patient_id: pickedPatient.id,
        patient_name: pickedPatient.full_name, mrn: pickedPatient.mrn, phone: pickedPatient.phone || null,
        gender: pickedPatient.gender || null, date_of_birth: pickedPatient.date_of_birth || null,
        payer_type: bookForm.payer_type, hmo_name: bookForm.hmo_name || null,
        encounter_id: pickedEncounterId,
        procedure_name: bookForm.procedure_name.trim(), procedure_code: bookForm.procedure_code.trim() || null,
        diagnosis: bookForm.diagnosis.trim() || null, urgency: bookForm.urgency,
        ot_room: bookForm.ot_room, surgeon_name: bookForm.surgeon_name.trim(),
        anaesthetist_name: bookForm.anaesthetist_name.trim() || null,
        assistant_surgeon: bookForm.assistant_surgeon.trim() || null,
        scrub_nurse: bookForm.scrub_nurse.trim() || null,
        circulating_nurse: bookForm.circulating_nurse.trim() || null,
        anaesthesia_type: bookForm.anaesthesia_type,
        scheduled_date: bookForm.scheduled_date, scheduled_time: bookForm.scheduled_time,
        estimated_duration_min: Number(bookForm.estimated_duration_min || 60),
        price, copay_percent: copayPct, copay_amount: Math.round((price * copayPct) / 100),
        payment_status: bookForm.payer_type === "Private" ? "unpaid" : "vetting_required",
        nhis_vetting_status: bookForm.payer_type === "Private" ? "not_required" : "pending",
        status: "scheduled", notes: bookForm.notes.trim() || null,
        created_by: operatorName, created_by_name: operatorName,
      };
      const ins: any = await supabase.from("hospital_surgical_ot_cases").insert(payload).select("id").single();
      if (ins.error) throw ins.error;
      const caseId = ins.data.id;
      const rows: Any[] = [];
      (Object.keys(WHO_ITEMS) as string[]).forEach((phase) => {
        WHO_ITEMS[phase].forEach((it) => rows.push({ hospital_id: hospitalId, case_id: caseId, phase, item_key: it.key, item_label: it.label, is_checked: false }));
      });
      const chk: any = await supabase.from("hospital_surgical_ot_who_checks").insert(rows);
      if (chk.error) throw chk.error;
      toast.success(otNo + " booked for " + pickedPatient.full_name);
      setBookOpen(false); setPickedPatient(null); setPickedEncounterId(null); setPatientSearch(""); setPatientResults([]);
      setBookForm({ procedure_name: "", procedure_code: "", diagnosis: "", urgency: "Elective", ot_room: "OT 1", surgeon_name: "", anaesthetist_name: "", assistant_surgeon: "", scrub_nurse: "", circulating_nurse: "", anaesthesia_type: "General", scheduled_date: todayKey(), scheduled_time: "09:00", estimated_duration_min: "60", payer_type: "Private", hmo_name: "", price: "", notes: "" });
      await loadAll();
    } catch (e: any) { toast.error(e?.message || "Could not book surgery."); }
    finally { setBookBusy(false); }
  };

  const advanceStatus = async (row: Any) => {
    const flow = STATUS_FLOW[String(row.status || "")];
    if (!flow) return;
    if (flow.next === "surgery_started" && !whoPhaseDone(checks, row.id, "sign_in")) { toast.error("Complete WHO SIGN IN before starting surgery."); return; }
    if (flow.next === "surgery_started" && !whoPhaseDone(checks, row.id, "time_out")) { toast.error("Complete WHO TIME OUT before starting surgery."); return; }
    if (flow.next === "completed" && !whoPhaseDone(checks, row.id, "sign_out")) { toast.error("Complete WHO SIGN OUT before completing the case."); return; }
    setActionBusy(row.id + ":" + flow.next);
    try {
      const patch: Any = { status: flow.next, updated_at: new Date().toISOString() };
      const now = new Date().toISOString();
      if (flow.next === "anaesthesia") patch.anaesthesia_started_at = now;
      if (flow.next === "surgery_started") patch.surgery_started_at = now;
      if (flow.next === "surgery_done") patch.surgery_ended_at = now;
      if (flow.next === "completed") patch.completed_at = now;
      const res: any = await supabase.from("hospital_surgical_ot_cases").update(patch).eq("id", row.id).eq("hospital_id", hospitalId);
      if (res.error) throw res.error;
      toast.success(row.ot_no + " - " + flow.label);
      await loadAll();
      if (detail && detail.id === row.id) setDetail({ ...detail, ...patch });
    } catch (e: any) { toast.error(e?.message || "Could not update status."); }
    finally { setActionBusy(""); }
  };

  const toggleCheck = async (checkRow: Any) => {
    const nextVal = !checkRow.is_checked;
    const phase = checkRow.phase;
    const caseId = checkRow.case_id;
    if (nextVal) {
      if (phase === "time_out" && !whoPhaseDone(checks, caseId, "sign_in")) { toast.error("Complete SIGN IN first."); return; }
      if (phase === "sign_out" && !whoPhaseDone(checks, caseId, "time_out")) { toast.error("Complete TIME OUT first."); return; }
    }
    try {
      const res: any = await supabase.from("hospital_surgical_ot_who_checks").update({ is_checked: nextVal, checked_by: nextVal ? operatorName : null, checked_at: nextVal ? new Date().toISOString() : null }).eq("id", checkRow.id).eq("hospital_id", hospitalId);
      if (res.error) throw res.error;
      const nextChecks = checks.map((c) => c.id === checkRow.id ? { ...c, is_checked: nextVal, checked_by: nextVal ? operatorName : null } : c);
      setChecks(nextChecks);
      const patch: Any = {};
      if (whoPhaseDone(nextChecks, caseId, "sign_in")) patch.who_sign_in_done = true;
      if (whoPhaseDone(nextChecks, caseId, "time_out")) patch.who_time_out_done = true;
      if (whoPhaseDone(nextChecks, caseId, "sign_out")) patch.who_sign_out_done = true;
      if (Object.keys(patch).length) {
        await supabase.from("hospital_surgical_ot_cases").update(patch).eq("id", caseId).eq("hospital_id", hospitalId);
        await loadAll();
      }
    } catch (e: any) { toast.error(e?.message || "Could not update checklist."); }
  };

  const openNotes = (row: Any) => {
    setNotesCase(row);
    setNotesForm({ operation_notes: row.operation_notes || "", blood_loss_ml: row.blood_loss_ml != null ? String(row.blood_loss_ml) : "", specimen_sent: !!row.specimen_sent, specimen_details: row.specimen_details || "", complications: row.complications || "", postop_instructions: row.postop_instructions || "" });
  };

  const saveNotes = async () => {
    if (!notesCase) return;
    setNotesBusy(true);
    try {
      const patch: Any = {
        operation_notes: notesForm.operation_notes.trim() || null,
        blood_loss_ml: notesForm.blood_loss_ml ? Number(notesForm.blood_loss_ml) : null,
        specimen_sent: notesForm.specimen_sent, specimen_details: notesForm.specimen_details.trim() || null,
        complications: notesForm.complications.trim() || null,
        postop_instructions: notesForm.postop_instructions.trim() || null,
        updated_at: new Date().toISOString(),
      };
      const res: any = await supabase.from("hospital_surgical_ot_cases").update(patch).eq("id", notesCase.id).eq("hospital_id", hospitalId);
      if (res.error) throw res.error;
      toast.success("Operation notes saved.");
      setNotesCase(null);
      await loadAll();
    } catch (e: any) { toast.error(e?.message || "Could not save notes."); }
    finally { setNotesBusy(false); }
  };

  const doCancel = async (toStatus: string) => {
    if (!cancelCase) return;
    setCancelBusy(true);
    try {
      const patch: Any = { status: toStatus, cancel_reason: cancelReason.trim() || null, updated_at: new Date().toISOString() };
      const res: any = await supabase.from("hospital_surgical_ot_cases").update(patch).eq("id", cancelCase.id).eq("hospital_id", hospitalId);
      if (res.error) throw res.error;
      toast.success(cancelCase.ot_no + " " + toStatus);
      setCancelCase(null); setCancelReason("");
      await loadAll();
    } catch (e: any) { toast.error(e?.message || "Could not update case."); }
    finally { setCancelBusy(false); }
  };

  const markVetting = async (row: Any, next: string) => {
    try {
      const patch: Any = { nhis_vetting_status: next, payment_status: next === "approved" ? "approved" : "vetting_required", updated_at: new Date().toISOString() };
      const res: any = await supabase.from("hospital_surgical_ot_cases").update(patch).eq("id", row.id).eq("hospital_id", hospitalId);
      if (res.error) throw res.error;
      toast.success(row.ot_no + " vetting " + next);
      await loadAll();
    } catch (e: any) { toast.error(e?.message || "Could not update vetting."); }
  };

  const whoFor = (caseId: string) => checks.filter((c) => c.case_id === caseId);

  return (
    <div className="min-h-screen bg-slate-100 p-3 md:p-5">
      <div className="mx-auto max-w-7xl">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-black text-slate-900">Surgical OT - WHO Safety Checklist</h1>
            <p className="text-sm text-slate-600">{hospitalName} - Theatre list, WHO Sign In / Time Out / Sign Out, operation notes and recovery.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => void loadAll()} disabled={loading}><RefreshCw className="mr-2 h-4 w-4" />Refresh</Button>
            <Button onClick={() => setBookOpen(true)} className="bg-blue-700 hover:bg-blue-800"><Plus className="mr-2 h-4 w-4" />Book Surgery</Button>
          </div>
        </div>

        <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-6">
          <Card className="border-l-4 border-blue-600"><CardContent className="p-3"><div className="text-xs font-bold text-slate-500">SCHEDULED TODAY</div><div className="text-2xl font-black text-blue-700">{stats.scheduledToday}</div></CardContent></Card>
          <Card className="border-l-4 border-red-600"><CardContent className="p-3"><div className="text-xs font-bold text-slate-500">IN OT NOW</div><div className="text-2xl font-black text-red-600">{stats.inOtNow}</div></CardContent></Card>
          <Card className="border-l-4 border-teal-600"><CardContent className="p-3"><div className="text-xs font-bold text-slate-500">RECOVERY</div><div className="text-2xl font-black text-teal-700">{stats.recovery}</div></CardContent></Card>
          <Card className="border-l-4 border-emerald-600"><CardContent className="p-3"><div className="text-xs font-bold text-slate-500">COMPLETED TODAY</div><div className="text-2xl font-black text-emerald-700">{stats.completedToday}</div></CardContent></Card>
          <Card className="border-l-4 border-amber-500"><CardContent className="p-3"><div className="text-xs font-bold text-slate-500">EMERGENCY TODAY</div><div className="text-2xl font-black text-amber-600">{stats.emergency}</div></CardContent></Card>
          <Card className="border-l-4 border-rose-600"><CardContent className="p-3"><div className="text-xs font-bold text-slate-500">WHO INCOMPLETE</div><div className="text-2xl font-black text-rose-600">{stats.whoIncomplete}</div></CardContent></Card>
        </div>

        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="mb-3 flex flex-wrap">
            <TabsTrigger value="list">OT List</TabsTrigger>
            <TabsTrigger value="who">WHO Checklist</TabsTrigger>
            <TabsTrigger value="completed">Completed / History</TabsTrigger>
          </TabsList>

          <TabsContent value="list">
            <Card>
              <CardContent className="space-y-3 p-4">
                <div className="flex flex-wrap gap-2">
                  <div className="relative min-w-[220px] flex-1"><Search className="absolute left-2 top-2.5 h-4 w-4 text-slate-400" /><Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search patient, OT no, procedure, surgeon..." className="pl-8" /></div>
                  <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-md border border-slate-300 bg-white px-2 py-2 text-sm">
                    <option value="all">All statuses</option>
                    {Object.keys(STATUS_FLOW).concat(["completed", "cancelled", "postponed"]).map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <select value={roomFilter} onChange={(e) => setRoomFilter(e.target.value)} className="rounded-md border border-slate-300 bg-white px-2 py-2 text-sm">
                    <option value="All">All rooms</option>
                    {OT_ROOMS.map((r) => <option key={r} value={r}>{r}</option>)}
                  </select>
                  <Input type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} className="w-[170px]" disabled={showAllDates} />
                  <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={showAllDates} onChange={(e) => setShowAllDates(e.target.checked)} /> All dates</label>
                </div>
                {loading ? <p className="py-8 text-center text-sm text-slate-500">Loading OT list...</p> : filtered.length === 0 ? (
                  <div className="py-8 text-center"><Scissors className="mx-auto mb-2 h-8 w-8 text-slate-300" /><p className="text-sm text-slate-500">No OT cases for this filter. Book a surgery to start the list.</p></div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader><TableRow><TableHead>OT No</TableHead><TableHead>Patient</TableHead><TableHead>Procedure</TableHead><TableHead>Date / Room</TableHead><TableHead>Team</TableHead><TableHead>Payer</TableHead><TableHead>WHO</TableHead><TableHead>Status</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader>
                      <TableBody>
                        {filtered.map((r) => {
                          const si = whoProgress(checks, r.id, "sign_in"); const to = whoProgress(checks, r.id, "time_out"); const so = whoProgress(checks, r.id, "sign_out");
                          const flow = STATUS_FLOW[String(r.status || "")];
                          return (
                            <TableRow key={r.id}>
                              <TableCell className="font-black">{r.ot_no}<div className="text-xs font-normal text-slate-500">{r.urgency}</div></TableCell>
                              <TableCell><div className="font-bold">{nameOf(r)}</div><div className="text-xs text-slate-500">{mrnOf(r)} - Age {calcAge(r.date_of_birth || r.patient?.date_of_birth)}</div><div className="text-xs text-slate-500">{r.phone || r.patient?.phone || ""}</div></TableCell>
                              <TableCell><div className="font-semibold">{r.procedure_name}</div><div className="text-xs text-slate-500">{r.diagnosis || ""}</div><div className="text-xs font-bold">{fmtMoney(r.price)} {r.payer_type === "NHIS" ? "(Copay " + fmtMoney(r.copay_amount) + ")" : ""}</div></TableCell>
                              <TableCell><div>{fmtDay(r.scheduled_date)} {String(r.scheduled_time || "").slice(0, 5)}</div><div className="text-xs text-slate-500">{r.ot_room} - {r.estimated_duration_min || 60} min</div></TableCell>
                              <TableCell><div className="text-sm">{r.surgeon_name}</div><div className="text-xs text-slate-500">Anaes: {r.anaesthetist_name || "-"}</div></TableCell>
                              <TableCell><Badge>{payerOf(r)}</Badge><div className="mt-1 text-xs text-slate-500">{r.nhis_vetting_status || ""}</div></TableCell>
                              <TableCell><div className="text-xs">IN {si.done}/{si.total} - OUT {to.done}/{to.total} - SIGN {so.done}/{so.total}</div></TableCell>
                              <TableCell><span className={"inline-flex rounded-full px-2 py-0.5 text-[11px] font-black " + (STATUS_COLOR[String(r.status || "")] || "bg-slate-200 text-slate-700")}>{String(r.status || "").replace(/_/g, " ")}</span></TableCell>
                              <TableCell>
                                <div className="flex flex-wrap gap-1">
                                  <Button size="sm" variant="outline" onClick={() => setDetail(r)}><Eye className="mr-1 h-3 w-3" />View</Button>
                                  <Button size="sm" variant="outline" onClick={() => { setWhoCase(r); setTab("who"); }}><ShieldCheck className="mr-1 h-3 w-3" />WHO</Button>
                                  {flow ? <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" disabled={actionBusy === r.id + ":" + flow.next} onClick={() => void advanceStatus(r)}>{flow.label}<ChevronRight className="ml-1 h-3 w-3" /></Button> : null}
                                  <Button size="sm" variant="outline" onClick={() => openNotes(r)}>Notes</Button>
                                  {["scheduled", "checked_in"].includes(String(r.status || "")) ? <Button size="sm" variant="outline" className="text-red-600" onClick={() => setCancelCase(r)}><X className="mr-1 h-3 w-3" />Cancel</Button> : null}
                                </div>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="who">
            <Card>
              <CardHeader><CardTitle className="flex items-center gap-2"><ShieldCheck className="h-5 w-5 text-emerald-600" />WHO Surgical Safety Checklist</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  <select value={whoCase ? whoCase.id : ""} onChange={(e) => setWhoCase(cases.find((c) => c.id === e.target.value) || null)} className="rounded-md border border-slate-300 bg-white px-2 py-2 text-sm min-w-[280px]">
                    <option value="">Pick a case...</option>
                    {cases.filter((c) => !["completed", "cancelled"].includes(String(c.status || ""))).map((c) => <option key={c.id} value={c.id}>{c.ot_no} - {nameOf(c)} - {c.procedure_name}</option>)}
                  </select>
                  {whoCase ? <Button variant="outline" onClick={() => setDetail(whoCase)}>View case</Button> : null}
                </div>
                {!whoCase ? <p className="text-sm text-slate-500">Pick a case above, or tap WHO on any row in the OT List. Complete SIGN IN, then TIME OUT, then SIGN OUT. Surgery cannot start until SIGN IN and TIME OUT are complete.</p> : (
                  <div className="space-y-4">
                    <div className="rounded-md bg-blue-50 p-3 text-sm"><b>{whoCase.ot_no}</b> - {nameOf(whoCase)} - {whoCase.procedure_name} - {whoCase.ot_room} - Surgeon: {whoCase.surgeon_name}</div>
                    {(Object.keys(WHO_ITEMS) as string[]).map((phase) => {
                      const rows = whoFor(whoCase.id).filter((c) => c.phase === phase);
                      const done = rows.filter((c) => c.is_checked).length;
                      return (
                        <div key={phase} className="rounded-md border p-3">
                          <div className="mb-2 flex items-center justify-between"><h3 className="font-black">{PHASE_LABEL[phase]}</h3><Badge className={done >= rows.length ? "bg-emerald-600" : "bg-amber-500"}>{done}/{rows.length} done</Badge></div>
                          <div className="space-y-2">
                            {rows.map((it) => (
                              <label key={it.id} className="flex items-start gap-2 rounded bg-slate-50 p-2 text-sm">
                                <input type="checkbox" checked={!!it.is_checked} onChange={() => void toggleCheck(it)} className="mt-0.5 h-4 w-4" />
                                <span className={it.is_checked ? "line-through text-slate-500" : ""}>{it.item_label}</span>
                                {it.checked_by ? <span className="ml-auto text-xs text-slate-400">by {it.checked_by}</span> : null}
                              </label>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="completed">
            <Card>
              <CardHeader><CardTitle>Completed / History</CardTitle></CardHeader>
              <CardContent>
                {cases.filter((r) => ["completed", "cancelled", "postponed"].includes(String(r.status || ""))).length === 0 ? <p className="text-sm text-slate-500">No completed, cancelled or postponed cases yet.</p> : (
                  <div className="overflow-x-auto"><Table><TableHeader><TableRow><TableHead>OT No</TableHead><TableHead>Patient</TableHead><TableHead>Procedure</TableHead><TableHead>Date</TableHead><TableHead>Surgeon</TableHead><TableHead>Status</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader><TableBody>
                    {cases.filter((r) => ["completed", "cancelled", "postponed"].includes(String(r.status || ""))).slice(0, 200).map((r) => (
                      <TableRow key={r.id}><TableCell className="font-black">{r.ot_no}</TableCell><TableCell>{nameOf(r)}<div className="text-xs text-slate-500">{mrnOf(r)}</div></TableCell><TableCell>{r.procedure_name}</TableCell><TableCell>{fmtDay(r.scheduled_date)}</TableCell><TableCell>{r.surgeon_name}</TableCell><TableCell><Badge>{String(r.status || "")}</Badge>{r.cancel_reason ? <div className="text-xs text-red-500">{r.cancel_reason}</div> : null}</TableCell><TableCell><Button size="sm" variant="outline" onClick={() => setDetail(r)}>View</Button></TableCell></TableRow>
                    ))}
                  </TableBody></Table></div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      <Dialog open={bookOpen} onOpenChange={setBookOpen}>
        <DialogContent className="max-h-[92vh] max-w-2xl overflow-y-auto">
          <DialogHeader><DialogTitle>Book Surgery - OT</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>Search patient (name, MRN, phone) - type 2+ letters</Label>
              <Input value={patientSearch} onChange={(e) => void searchPatients(e.target.value)} placeholder="Type patient name or MRN..." />
              {patientSearching ? <p className="text-xs text-slate-500">Searching...</p> : null}
              {patientResults.length > 0 ? <div className="mt-1 max-h-44 overflow-y-auto rounded border">{patientResults.map((p) => <button key={p.id} type="button" className="block w-full px-2 py-2 text-left text-sm hover:bg-blue-50" onClick={() => void pickPatient(p)}>{p.full_name} - {p.mrn} - {p.phone || ""} - {payerOf({ patient: p })}</button>)}</div> : null}
              {pickedPatient ? <p className="mt-1 text-sm font-bold text-emerald-700">Picked: {pickedPatient.full_name} ({pickedPatient.mrn}) - {payerOf({ patient: pickedPatient })}</p> : null}
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div><Label>Procedure *</Label><Input value={bookForm.procedure_name} onChange={(e) => setBookForm({ ...bookForm, procedure_name: e.target.value })} placeholder="e.g. Appendectomy" list="ot-procedures" /><datalist id="ot-procedures">{PROCEDURE_SUGGESTIONS.map((s) => <option key={s} value={s} />)}</datalist></div>
              <div><Label>Procedure code</Label><Input value={bookForm.procedure_code} onChange={(e) => setBookForm({ ...bookForm, procedure_code: e.target.value })} placeholder="Optional" /></div>
              <div><Label>Diagnosis</Label><Input value={bookForm.diagnosis} onChange={(e) => setBookForm({ ...bookForm, diagnosis: e.target.value })} placeholder="Diagnosis / indication" /></div>
              <div><Label>Urgency</Label><select value={bookForm.urgency} onChange={(e) => setBookForm({ ...bookForm, urgency: e.target.value })} className="w-full rounded-md border border-slate-300 bg-white px-2 py-2 text-sm">{URGENCIES.map((u) => <option key={u} value={u}>{u}</option>)}</select></div>
              <div><Label>OT Room</Label><select value={bookForm.ot_room} onChange={(e) => setBookForm({ ...bookForm, ot_room: e.target.value })} className="w-full rounded-md border border-slate-300 bg-white px-2 py-2 text-sm">{OT_ROOMS.map((r) => <option key={r} value={r}>{r}</option>)}</select></div>
              <div><Label>Anaesthesia type</Label><select value={bookForm.anaesthesia_type} onChange={(e) => setBookForm({ ...bookForm, anaesthesia_type: e.target.value })} className="w-full rounded-md border border-slate-300 bg-white px-2 py-2 text-sm">{ANAESTHESIA_TYPES.map((a) => <option key={a} value={a}>{a}</option>)}</select></div>
              <div><Label>Surgeon *</Label><Input value={bookForm.surgeon_name} onChange={(e) => setBookForm({ ...bookForm, surgeon_name: e.target.value })} placeholder="Surgeon name" /></div>
              <div><Label>Anaesthetist</Label><Input value={bookForm.anaesthetist_name} onChange={(e) => setBookForm({ ...bookForm, anaesthetist_name: e.target.value })} placeholder="Anaesthetist name" /></div>
              <div><Label>Assistant surgeon</Label><Input value={bookForm.assistant_surgeon} onChange={(e) => setBookForm({ ...bookForm, assistant_surgeon: e.target.value })} /></div>
              <div><Label>Scrub nurse</Label><Input value={bookForm.scrub_nurse} onChange={(e) => setBookForm({ ...bookForm, scrub_nurse: e.target.value })} /></div>
              <div><Label>Circulating nurse</Label><Input value={bookForm.circulating_nurse} onChange={(e) => setBookForm({ ...bookForm, circulating_nurse: e.target.value })} /></div>
              <div><Label>Payer</Label><select value={bookForm.payer_type} onChange={(e) => setBookForm({ ...bookForm, payer_type: e.target.value })} className="w-full rounded-md border border-slate-300 bg-white px-2 py-2 text-sm">{PAYER_TYPES.map((p) => <option key={p} value={p}>{p}</option>)}</select></div>
              <div><Label>Scheduled date</Label><Input type="date" value={bookForm.scheduled_date} onChange={(e) => setBookForm({ ...bookForm, scheduled_date: e.target.value })} /></div>
              <div><Label>Scheduled time</Label><Input type="time" value={bookForm.scheduled_time} onChange={(e) => setBookForm({ ...bookForm, scheduled_time: e.target.value })} /></div>
              <div><Label>Est. duration (min)</Label><Input type="number" value={bookForm.estimated_duration_min} onChange={(e) => setBookForm({ ...bookForm, estimated_duration_min: e.target.value })} /></div>
              <div><Label>HMO name (if HMO / NHIS)</Label><Input value={bookForm.hmo_name} onChange={(e) => setBookForm({ ...bookForm, hmo_name: e.target.value })} placeholder="e.g. NHIS, AXA Mansard" /></div>
            </div>
            <div><Label>Price (N)</Label><div className="flex gap-2"><Input type="number" value={bookForm.price} onChange={(e) => setBookForm({ ...bookForm, price: e.target.value })} placeholder="0" /><Button type="button" variant="outline" disabled={priceSearching} onClick={() => void lookupPrice()}>{priceSearching ? "Finding..." : "Find tariff price"}</Button></div><p className="text-xs text-slate-500">NHIS copay defaults to 10 percent. HMO needs vetting. Private pays full price.</p></div>
            <div><Label>Notes</Label><Textarea value={bookForm.notes} onChange={(e) => setBookForm({ ...bookForm, notes: e.target.value })} placeholder="Pre-op notes, allergies, special instructions..." /></div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setBookOpen(false)}>Close</Button><Button disabled={bookBusy} onClick={() => void createCase()} className="bg-blue-700 hover:bg-blue-800">{bookBusy ? "Booking..." : "Book Surgery"}</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!detail} onOpenChange={(o) => { if (!o) setDetail(null); }}>
        <DialogContent className="max-h-[92vh] max-w-2xl overflow-y-auto">
          <DialogHeader><DialogTitle>{detail?.ot_no} - {detail ? nameOf(detail) : ""}</DialogTitle></DialogHeader>
          {detail ? (
            <div className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-2"><div><b>Patient:</b> {nameOf(detail)} ({mrnOf(detail)})</div><div><b>Age / Gender:</b> {calcAge(detail.date_of_birth || detail.patient?.date_of_birth)} / {detail.gender || detail.patient?.gender || "-"}</div><div><b>Phone:</b> {detail.phone || detail.patient?.phone || "-"}</div><div><b>Payer:</b> {payerOf(detail)} {detail.hmo_name ? "(" + detail.hmo_name + ")" : ""}</div><div><b>Procedure:</b> {detail.procedure_name} {detail.procedure_code ? "(" + detail.procedure_code + ")" : ""}</div><div><b>Diagnosis:</b> {detail.diagnosis || "-"}</div><div><b>Date / Room:</b> {fmtDay(detail.scheduled_date)} {String(detail.scheduled_time || "").slice(0, 5)} - {detail.ot_room}</div><div><b>Urgency:</b> {detail.urgency}</div><div><b>Surgeon:</b> {detail.surgeon_name}</div><div><b>Anaesthetist:</b> {detail.anaesthetist_name || "-"}</div><div><b>Anaesthesia:</b> {detail.anaesthesia_type}</div><div><b>Team:</b> Asst {detail.assistant_surgeon || "-"} / Scrub {detail.scrub_nurse || "-"} / Circulating {detail.circulating_nurse || "-"}</div><div><b>Price:</b> {fmtMoney(detail.price)} {detail.payer_type === "NHIS" ? "- Copay " + fmtMoney(detail.copay_amount) : ""}</div><div><b>Payment:</b> {detail.payment_status || "-"}</div><div><b>Vetting:</b> {detail.nhis_vetting_status || "-"}</div><div><b>Status:</b> {String(detail.status || "").replace(/_/g, " ")}</div></div>
              <div><b>WHO:</b> SIGN IN {whoProgress(checks, detail.id, "sign_in").done}/{whoProgress(checks, detail.id, "sign_in").total} - TIME OUT {whoProgress(checks, detail.id, "time_out").done}/{whoProgress(checks, detail.id, "time_out").total} - SIGN OUT {whoProgress(checks, detail.id, "sign_out").done}/{whoProgress(checks, detail.id, "sign_out").total}</div>
              <div><b>Timeline:</b> Anaesthesia {detail.anaesthesia_started_at ? fmtDay(detail.anaesthesia_started_at) + " " + fmtTime(detail.anaesthesia_started_at) : "-"} / Surgery {detail.surgery_started_at ? fmtTime(detail.surgery_started_at) : "-"} to {detail.surgery_ended_at ? fmtTime(detail.surgery_ended_at) : "-"}</div>
              <div><b>Operation notes:</b> {detail.operation_notes || "-"}</div>
              <div><b>Blood loss:</b> {detail.blood_loss_ml != null ? detail.blood_loss_ml + " ml" : "-"}</div>
              <div><b>Specimen:</b> {detail.specimen_sent ? "Yes - " + (detail.specimen_details || "") : "No"}</div>
              <div><b>Complications:</b> {detail.complications || "-"}</div>
              <div><b>Post-op:</b> {detail.postop_instructions || "-"}</div>
              {detail.cancel_reason ? <div className="text-red-600"><b>Cancel reason:</b> {detail.cancel_reason}</div> : null}
              <div className="flex flex-wrap gap-2">
                {STATUS_FLOW[String(detail.status || "")] ? <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => void advanceStatus(detail)}>{STATUS_FLOW[String(detail.status || "")].label}</Button> : null}
                <Button variant="outline" onClick={() => { setWhoCase(detail); setDetail(null); setTab("who"); }}><ShieldCheck className="mr-1 h-4 w-4" />Open WHO</Button>
                <Button variant="outline" onClick={() => { openNotes(detail); setDetail(null); }}>Edit notes</Button>
                {detail.payer_type && detail.payer_type !== "Private" && detail.nhis_vetting_status !== "approved" ? <Button variant="outline" onClick={() => void markVetting(detail, "approved")}>Mark vetting approved</Button> : null}
                {detail.payer_type && detail.payer_type !== "Private" && detail.nhis_vetting_status !== "pending" ? <Button variant="outline" onClick={() => void markVetting(detail, "pending")}>Back to vetting</Button> : null}
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      <Dialog open={!!notesCase} onOpenChange={(o) => { if (!o) setNotesCase(null); }}>
        <DialogContent className="max-h-[92vh] max-w-lg overflow-y-auto">
          <DialogHeader><DialogTitle>Operation Notes - {notesCase?.ot_no}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>Operation notes</Label><Textarea value={notesForm.operation_notes} onChange={(e) => setNotesForm({ ...notesForm, operation_notes: e.target.value })} rows={4} placeholder="What was done, findings..." /></div>
            <div><Label>Blood loss (ml)</Label><Input type="number" value={notesForm.blood_loss_ml} onChange={(e) => setNotesForm({ ...notesForm, blood_loss_ml: e.target.value })} /></div>
            <div><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={notesForm.specimen_sent} onChange={(e) => setNotesForm({ ...notesForm, specimen_sent: e.target.checked })} /> Specimen sent</label></div>
            <div><Label>Specimen details</Label><Input value={notesForm.specimen_details} onChange={(e) => setNotesForm({ ...notesForm, specimen_details: e.target.value })} placeholder="e.g. Appendix, labelled" /></div>
            <div><Label>Complications</Label><Textarea value={notesForm.complications} onChange={(e) => setNotesForm({ ...notesForm, complications: e.target.value })} rows={2} /></div>
            <div><Label>Post-op instructions</Label><Textarea value={notesForm.postop_instructions} onChange={(e) => setNotesForm({ ...notesForm, postop_instructions: e.target.value })} rows={3} /></div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setNotesCase(null)}>Close</Button><Button disabled={notesBusy} onClick={() => void saveNotes()} className="bg-blue-700 hover:bg-blue-800">{notesBusy ? "Saving..." : "Save notes"}</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!cancelCase} onOpenChange={(o) => { if (!o) setCancelCase(null); }}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Cancel / Postpone - {cancelCase?.ot_no}</DialogTitle></DialogHeader>
          <div><Label>Reason</Label><Textarea value={cancelReason} onChange={(e) => setCancelReason(e.target.value)} placeholder="Why is this case cancelled or postponed?" /></div>
          <DialogFooter><Button variant="outline" onClick={() => setCancelCase(null)}>Keep case</Button><Button variant="outline" disabled={cancelBusy} onClick={() => void doCancel("postponed")}>Postpone</Button><Button disabled={cancelBusy} onClick={() => void doCancel("cancelled")} className="bg-red-600 hover:bg-red-700">{cancelBusy ? "Saving..." : "Cancel case"}</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="mt-4 flex items-start gap-2 rounded-md border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
        <span>If this page shows "Could not load OT cases", run hospital-surgical-ot.sql, then fix-surgical-ot-relationship.sql, once in Supabase SQL Editor, then refresh. Add "/hospital-surgical-ot" to ROLE_ALLOW in _authenticated.tsx for the roles that should open it.</span>
      </div>
    </div>
  );
}
