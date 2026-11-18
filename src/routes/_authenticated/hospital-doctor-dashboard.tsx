// @ts-nocheck
import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useHospital } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Stethoscope, FileText, Activity, Search, Eye, X, ArrowLeft, Printer, Video, Users, CheckCircle, Bell, ClipboardList, TrendingUp, BarChart3, PieChart, CalendarDays, Clock } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/hospital-doctor-dashboard")({ component: DoctorDashboard });

function calcAge(p: any) {
  if (p?.age) return Number(p.age);
  if (p?.date_of_birth) {
    const dob = new Date(p.date_of_birth);
    if (!isNaN(dob.getTime())) return Math.floor((Date.now() - dob.getTime()) / (365.25 * 24 * 3600 * 1000));
  }
  return null;
}
function dayKey(iso?: string) { return String(iso || "").slice(0, 10); }
function lastNDays(n: number) {
  const out: string[] = [];
  for (let i = n - 1; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); out.push(d.toISOString().slice(0, 10)); }
  return out;
}

// ---------- PROFESSIONAL DOCUMENT COMPONENTS - HOSPITAL ONLY ----------
function HospitalDocHeader({ hospital, title }: any) {
  const h = hospital || {};
  return (
    <div className="flex items-start gap-4 border-b-[3px] border-[#0B2A5B] pb-4">
      {h.logo_url || h.logo ? (
        <img src={h.logo_url || h.logo} alt={h.name || "Hospital"} className="w-[76px] h-[76px] object-contain shrink-0" />
      ) : (
        <div className="w-[76px] h-[76px] bg-[#0B2A5B] text-white flex items-center justify-center font-black text-3xl rounded shrink-0">{String(h.name || "H").charAt(0)}</div>
      )}
      <div className="flex-1 text-center">
        <h1 className="text-[26px] leading-tight font-black tracking-wide text-[#0B2A5B] uppercase">{h.name || "Hospital Name"}</h1>
        <p className="text-[13px] text-slate-600">{h.address || h.location || "Hospital Address"}{h.city ? `, ${h.city}` : ""}{h.state ? `, ${h.state}` : ""}</p>
        <p className="text-[13px] text-slate-600">Tel: {h.phone || h.phone_number || "-"} {h.email ? `• Email: ${h.email}` : ""}</p>
        <p className="text-[11px] tracking-[0.18em] text-slate-500 mt-1 uppercase">{title} • Confidential</p>
      </div>
      <div className="w-[76px] hidden md:block" />
    </div>
  );
}
function PatientDetailsBox({ patient, reportNo, date }: any) {
  const p = patient || {};
  return (
    <div className="border border-slate-300 rounded p-4 my-5">
      <p className="font-black text-sm mb-2 bg-slate-100 px-2 py-1 -mx-2 -mt-2">PATIENT DETAILS</p>
      <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 text-[13.5px]">
        <span><b>Full Name:</b> {p.full_name || "-"}</span>
        <span><b>Hospital No / MRN:</b> {p.mrn || p.patient_code || p.file_number || p.id?.slice(0, 8) || "-"}</span>
        <span><b>Age / Sex:</b> {calcAge(p) ? `${calcAge(p)} years` : "-"} / {p.gender || p.sex || "-"}</span>
        <span><b>Date of Birth:</b> {p.date_of_birth || p.dob || "-"}</span>
        <span><b>Phone:</b> {p.phone || p.phone_number || "-"}</span>
        <span><b>Email:</b> {p.email || "-"}</span>
        <span className="col-span-2"><b>Address:</b> {p.address || "-"}</span>
        <span><b>Blood Group:</b> {p.blood_group || "-"}</span>
        <span><b>Genotype:</b> {p.genotype || "-"}</span>
        <span className="col-span-2"><b>Allergies:</b> {p.allergies || "None recorded"}</span>
        <span><b>HMO / Payer:</b> {p.hmo_name || "Private"}</span>
        <span><b>Date:</b> {date}</span>
        <span className="col-span-2"><b>Report No:</b> {reportNo}</span>
      </div>
    </div>
  );
}
function DoctorSignOff({ hospital, doctor, patient, date }: any) {
  const d = doctor || {};
  return (
    <div className="mt-14 pt-4 border-t border-slate-200">
      <div className="flex justify-between items-end gap-8">
        <div className="text-[13.5px]">
          <p className="text-slate-500 text-xs mb-8">Doctor&apos;s Signature &amp; Stamp</p>
          <div className="border-t border-slate-800 w-60 pt-1">
            {d.signature_url && <img src={d.signature_url} alt="signature" className="h-12 object-contain mb-1" />}
            <p className="font-bold text-[15px]">Dr. {d.full_name || d.name || "Doctor Name"}</p>
            <p className="text-slate-600">{d.qualification || "MBBS"}{d.specialty ? ` • ${d.specialty}` : ""}</p>
            <p className="text-slate-600">MDCN No: {d.mdcn_number || d.license_number || "-"}</p>
            <p className="text-slate-600">Date: {date}</p>
          </div>
        </div>
        <div className="text-[13.5px] text-right">
          <p className="text-slate-500 text-xs mb-8">Patient Signature</p>
          <div className="border-t border-slate-800 w-48 pt-1"><p className="font-medium">{patient?.full_name || "-"}</p><p className="text-slate-600">Date: {date}</p></div>
        </div>
      </div>
      <p className="text-center text-[11px] text-slate-500 mt-8 border-t pt-2">{hospital?.name} • {hospital?.address} • Tel: {hospital?.phone || hospital?.phone_number} — Official document from {hospital?.name}.</p>
    </div>
  );
}
function DocSection({ title, value }: any) {
  return (
    <div>
      <p className="font-bold uppercase text-[13px] tracking-wide">{title}</p>
      <p className="whitespace-pre-wrap border-b border-dotted border-slate-300 pb-2 min-h-[28px] text-[14px] leading-relaxed">{value || "—"}</p>
    </div>
  );
}

// ---------- SMALL ANALYTICS PIECES ----------
function BarRow({ label, value, max, color = "#0056D2", sub }: any) {
  const pct = max > 0 ? Math.max(4, Math.round((value / max) * 100)) : 0;
  return (
    <div className="flex items-center gap-2 text-xs">
      <span className="w-36 truncate font-bold">{label}</span>
      <div className="flex-1 h-4 bg-slate-100 rounded-full overflow-hidden"><div className="h-full rounded-full" style={{ width: `${pct}%`, background: color }} /></div>
      <span className="w-10 text-right font-black">{value}</span>
      {sub ? <span className="w-16 text-right text-slate-500">{sub}</span> : null}
    </div>
  );
}
function StatCard({ label, value, sub, color, icon }: any) {
  return (
    <div className="rounded-2xl p-4 text-white" style={{ background: color }}>
      <div className="flex justify-between items-start"><p className="text-[11px] font-bold uppercase opacity-90">{label}</p><span className="text-lg">{icon}</span></div>
      <p className="text-[32px] leading-none font-black mt-1">{value}</p>
      {sub ? <p className="text-[11px] mt-1 opacity-90">{sub}</p> : null}
    </div>
  );
}

function DoctorDashboard() {
  const ctx = useHospital();
  const hospitalId = ctx.hospital?.id;
  const myStaffId = (ctx as any).staffId || null;
  const [loading, setLoading] = useState(true);
  const [queue, setQueue] = useState<any[]>([]);
  const [reviewQueue, setReviewQueue] = useState<any[]>([]);
  const [onlineQueue, setOnlineQueue] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<any>(null);
  const [view, setView] = useState<"queue" | "consult" | "review" | "analytics">("queue");
  const [showProfile, setShowProfile] = useState(false);
  const [reportDoc, setReportDoc] = useState<"medical" | "fitness" | null>(null);
  const [doctorInfo, setDoctorInfo] = useState<any>(null);
  const [fullProfile, setFullProfile] = useState<any>(null);
  const [diagnoses, setDiagnoses] = useState<any[]>([]);
  const [chiefComplaint, setChiefComplaint] = useState("");
  const [historyText, setHistoryText] = useState("");
  const [examText, setExamText] = useState("");
  const [planText, setPlanText] = useState("");
  const [followupText, setFollowupText] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [reportForm, setReportForm] = useState({ diagnosis: "", clinical_findings: "", treatment_given: "", doctor_advice: "", follow_up: "", fitness_status: "FIT", fitness_remarks: "", valid_until: "", date: new Date().toLocaleDateString("en-GB") });

  // ===== ANALYTICS STATE =====
  const [analyticsRange, setAnalyticsRange] = useState<7 | 14 | 30>(30);
  const [allEncounters, setAllEncounters] = useState<any[]>([]);
  const [allDiagnoses, setAllDiagnoses] = useState<any[]>([]);
  const [allPatients, setAllPatients] = useState<any[]>([]);
  const [allVitals, setAllVitals] = useState<any[]>([]);
  const [allPrescriptions, setAllPrescriptions] = useState<any[]>([]);
  const [allLabOrders, setAllLabOrders] = useState<any[]>([]);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        const { data: staff } = await supabase.from("hospital_staff").select("*").eq("user_id", user.id).eq("hospital_id", hospitalId).maybeSingle();
        if (staff) setDoctorInfo(staff);
        else {
          const { data: prov } = await supabase.from("providers").select("*").eq("user_id", user.id).maybeSingle();
          if (prov) setDoctorInfo(prov);
          else setDoctorInfo({ full_name: user.email || "Doctor", email: user.email });
        }
      } catch {}
    })();
  }, [hospitalId]);

  const load = useCallback(async () => {
    if (!hospitalId) { setLoading(false); return; }
    setLoading(true);
    try {
      const { data: encounters } = await supabase.from("hospital_encounters").select("id, hospital_patient_id, stage, status, chief_complaint, created_at").eq("hospital_id", hospitalId).eq("stage", "doctor").neq("status", "completed").order("created_at", { ascending: true }).limit(100);
      let enriched: any[] = [];
      if (encounters?.length) {
        const pIds = [...new Set(encounters.map((e: any) => e.hospital_patient_id))].filter(Boolean);
        const encIds = encounters.map((e: any) => e.id);
        const [patientsRes, vitalsRes] = await Promise.all([
          supabase.from("hospital_patients").select("*").in("id", pIds),
          supabase.from("hospital_vitals").select("*").in("encounter_id", encIds).order("created_at", { ascending: false }),
        ]);
        const byP = new Map((patientsRes.data || []).map((p: any) => [p.id, p]));
        const byEnc = new Map();
        (vitalsRes.data || []).forEach((v: any) => { if (!byEnc.has(v.encounter_id)) byEnc.set(v.encounter_id, []); byEnc.get(v.encounter_id).push(v); });
        enriched = encounters.map((e: any) => ({ ...e, patient: byP.get(e.hospital_patient_id), vital: (byEnc.get(e.id) || [])[0] || null }));
      }
      setQueue(enriched);
      const { data: reviewEnc } = await supabase.from("hospital_encounters").select("id, hospital_patient_id, stage, status, chief_complaint, created_at").eq("hospital_id", hospitalId).or("stage.eq.review,status.eq.waiting_for_review,status.eq.awaiting_lab_result,status.eq.awaiting_scan_result,status.eq.pending_review").order("created_at", { ascending: false }).limit(100);
      let reviewEnriched: any[] = [];
      if (reviewEnc?.length) {
        const pIds = [...new Set(reviewEnc.map((e: any) => e.hospital_patient_id))].filter(Boolean);
        const { data: rp } = await supabase.from("hospital_patients").select("*").in("id", pIds);
        const byP = new Map((rp || []).map((p: any) => [p.id, p]));
        reviewEnriched = reviewEnc.map((e: any) => ({ ...e, patient: byP.get(e.hospital_patient_id) }));
      }
      setReviewQueue(reviewEnriched);
      const { data: appts } = await supabase.from("hospital_appointments").select("*").eq("hospital_id", hospitalId).eq("payment_status", "paid").in("status", ["booked", "waiting_vitals", "waiting_doctor", "confirmed"]).order("created_at", { ascending: true }).limit(100);
      let online: any[] = appts || [];
      if (online.length) {
        const patIds = [...new Set(online.map((d: any) => d.hospital_patient_id || d.patient_id).filter(Boolean))];
        const { data: pats } = await supabase.from("hospital_patients").select("*").in("id", patIds);
        const byP = new Map((pats || []).map((p: any) => [p.id, p]));
        online = online.map((d: any) => {
          const pid = d.hospital_patient_id || d.patient_id;
          const pat = byP.get(pid) || { full_name: d.patient_name || "Online Patient", phone: d.patient_phone || "" };
          const isConsult = d.booking_type === "online_consult" || d.consultation_type === "online" || d.is_online === true;
          const isVisit = d.booking_type === "hospital_visit" || d.visit_type === "hospital";
          return { ...d, patient: pat, hospital_patient_id: pid, chief_complaint: d.reason || d.chief_complaint || "Online Consultation", is_online_booking: true, is_online_consult: isConsult, is_hospital_visit: isVisit, payment_ref: d.payment_reference || d.reference || "", amount_paid: d.amount_paid || d.amount || 0 };
        });
      }
      setOnlineQueue(online);
    } catch (e: any) { toast.error(e.message); } finally { setLoading(false); }
  }, [hospitalId]);

  const loadAnalytics = useCallback(async () => {
    if (!hospitalId) return;
    setAnalyticsLoading(true);
    try {
      const since = new Date(); since.setDate(since.getDate() - analyticsRange);
      const sinceISO = since.toISOString();
      const [encRes, diagRes, patRes, vitRes, rxRes, labRes] = await Promise.all([
        supabase.from("hospital_encounters").select("id, hospital_patient_id, stage, status, chief_complaint, created_at, closed_at, consultation_type, is_online").eq("hospital_id", hospitalId).gte("created_at", sinceISO).order("created_at", { ascending: false }).limit(1000),
        supabase.from("hospital_diagnoses").select("id, diagnosis_name, description, icd10_code, category, patient_age, patient_gender, created_at, encounter_id, hospital_patient_id").eq("hospital_id", hospitalId).gte("created_at", sinceISO).order("created_at", { ascending: false }).limit(1000),
        supabase.from("hospital_patients").select("id, gender, date_of_birth, hmo_name, hmo_provider, nhis_id, payer_type, created_at").eq("hospital_id", hospitalId).limit(1000),
        supabase.from("hospital_vitals").select("id, encounter_id, systolic_bp, diastolic_bp, temperature_c, heart_rate, spo2, created_at").eq("hospital_id", hospitalId).gte("created_at", sinceISO).limit(500),
        supabase.from("hospital_prescriptions").select("id, encounter_id, status, created_at").eq("hospital_id", hospitalId).gte("created_at", sinceISO).limit(500),
        supabase.from("hospital_diagnostic_orders").select("id, encounter_id, status, created_at").eq("hospital_id", hospitalId).gte("created_at", sinceISO).limit(500),
      ]);
      setAllEncounters(encRes.data || []);
      setAllDiagnoses(diagRes.data || []);
      setAllPatients(patRes.data || []);
      setAllVitals(vitRes.data || []);
      setAllPrescriptions(rxRes.data || []);
      setAllLabOrders(labRes.data || []);
    } catch (e: any) { toast.error(e.message); } finally { setAnalyticsLoading(false); }
  }, [hospitalId, analyticsRange]);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => { if (view === "analytics") void loadAnalytics(); }, [view, loadAnalytics]);

  // ===== ANALYTICS COMPUTED =====
  const analytics = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    const days = lastNDays(analyticsRange);
    const byDay: Record<string, number> = {}; days.forEach(d => byDay[d] = 0);
    allEncounters.forEach((e: any) => { const k = dayKey(e.created_at); if (byDay[k] !== undefined) byDay[k]++; });
    const daily = days.map(d => ({ date: d, label: d.slice(5), count: byDay[d] || 0 }));
    const maxDaily = Math.max(1, ...daily.map(d => d.count));
    const todayCount = allEncounters.filter((e: any) => dayKey(e.created_at) === today).length;
    const completed = allEncounters.filter((e: any) => e.status === "completed" || e.stage === "completed").length;
    const inProgress = allEncounters.filter((e: any) => e.stage === "doctor" && e.status !== "completed").length;
    const onlineCount = allEncounters.filter((e: any) => e.is_online || e.consultation_type === "online").length;
    const walkinCount = allEncounters.length - onlineCount;
    const completionRate = allEncounters.length ? Math.round((completed / allEncounters.length) * 100) : 0;

    // ConsultStation counts — every station / stage in the hospital flow
    const stationDefs = [
      { key: "triage", label: "Triage / Vitals", match: (e: any) => ["triage", "vitals", "waiting_vitals", "waiting_triage"].includes(String(e.stage || "").toLowerCase()) },
      { key: "doctor", label: "Doctor / ConsultStation", match: (e: any) => String(e.stage || "").toLowerCase() === "doctor" },
      { key: "review", label: "Review / Follow-up", match: (e: any) => ["review", "waiting_for_review", "pending_review"].includes(String(e.stage || "").toLowerCase()) || ["waiting_for_review", "awaiting_lab_result", "awaiting_scan_result", "pending_review"].includes(String(e.status || "").toLowerCase()) },
      { key: "lab", label: "Lab / Radiology", match: (e: any) => ["lab", "radiology", "scan", "diagnostic"].includes(String(e.stage || "").toLowerCase()) || ["awaiting_lab_result", "awaiting_scan_result"].includes(String(e.status || "").toLowerCase()) },
      { key: "pharmacy", label: "Pharmacy", match: (e: any) => String(e.stage || "").toLowerCase() === "pharmacy" },
      { key: "billing", label: "Billing / Cashier", match: (e: any) => ["billing", "cashier", "payment"].includes(String(e.stage || "").toLowerCase()) },
      { key: "completed", label: "Completed / Discharged", match: (e: any) => e.stage === "completed" || e.status === "completed" },
    ];
    const stations = stationDefs.map(s => ({ ...s, count: allEncounters.filter(s.match).length }));
    const maxStation = Math.max(1, ...stations.map(s => s.count));

    // Diagnosis trends — top 10 + trend by day for top 3
    const diagCount: Record<string, { name: string; code: string; count: number }> = {};
    allDiagnoses.forEach((d: any) => {
      const name = d.diagnosis_name || d.description || d.category || "Unknown";
      const key = (d.icd10_code ? `${d.icd10_code} ${name}` : name).trim();
      if (!diagCount[key]) diagCount[key] = { name, code: d.icd10_code || "", count: 0 };
      diagCount[key].count++;
    });
    const topDiagnoses = Object.entries(diagCount).map(([label, v]) => ({ label, ...v })).sort((a, b) => b.count - a.count).slice(0, 10);
    const maxDiag = Math.max(1, ...topDiagnoses.map(d => d.count));
    const top3 = topDiagnoses.slice(0, 3);
    const trendByDiag: Record<string, Record<string, number>> = {};
    top3.forEach(t => { trendByDiag[t.label] = {}; days.forEach(d => trendByDiag[t.label][d] = 0); });
    allDiagnoses.forEach((d: any) => {
      const name = d.diagnosis_name || d.description || d.category || "Unknown";
      const label = (d.icd10_code ? `${d.icd10_code} ${name}` : name).trim();
      if (trendByDiag[label]) { const k = dayKey(d.created_at); if (trendByDiag[label][k] !== undefined) trendByDiag[label][k]++; }
    });

    // Payer breakdown
    const payerCount = { NHIS: 0, HMO: 0, Private: 0 };
    allPatients.forEach((p: any) => {
      const h = String(p.hmo_name || p.hmo_provider || "").toLowerCase();
      if (p.nhis_id || h.includes("nhis") || h.includes("nhia") || p.payer_type === "nhis") payerCount.NHIS++;
      else if (h && h !== "private" || p.payer_type === "hmo") payerCount.HMO++;
      else payerCount.Private++;
    });
    const totalPayer = Math.max(1, payerCount.NHIS + payerCount.HMO + payerCount.Private);

    // Age groups + Gender
    const ageGroups: Record<string, number> = { "0-5": 0, "6-17": 0, "18-35": 0, "36-55": 0, "56+": 0, Unknown: 0 };
    const genderCount: Record<string, number> = { Male: 0, Female: 0, Other: 0 };
    allPatients.forEach((p: any) => {
      const g = String(p.gender || "").toLowerCase();
      if (g.startsWith("m")) genderCount.Male++; else if (g.startsWith("f")) genderCount.Female++; else genderCount.Other++;
      const a = calcAge(p);
      if (a === null) ageGroups.Unknown++;
      else if (a <= 5) ageGroups["0-5"]++;
      else if (a <= 17) ageGroups["6-17"]++;
      else if (a <= 35) ageGroups["18-35"]++;
      else if (a <= 55) ageGroups["36-55"]++;
      else ageGroups["56+"]++;
    });

    // Vitals averages
    const avg = (arr: number[]) => arr.length ? (arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(1) : "—";
    const sys = allVitals.map((v: any) => Number(v.systolic_bp)).filter(Boolean);
    const dia = allVitals.map((v: any) => Number(v.diastolic_bp)).filter(Boolean);
    const temp = allVitals.map((v: any) => Number(v.temperature_c)).filter(Boolean);
    const hr = allVitals.map((v: any) => Number(v.heart_rate)).filter(Boolean);
    const highBP = allVitals.filter((v: any) => Number(v.systolic_bp) >= 140 || Number(v.diastolic_bp) >= 90).length;
    const fever = allVitals.filter((v: any) => Number(v.temperature_c) >= 37.5).length;

    return { daily, maxDaily, todayCount, completed, inProgress, onlineCount, walkinCount, completionRate, stations, maxStation, topDiagnoses, maxDiag, top3, trendByDiag, days, payerCount, totalPayer, ageGroups, genderCount, avgSys: avg(sys), avgDia: avg(dia), avgTemp: avg(temp), avgHR: avg(hr), highBP, fever, totalVitals: allVitals.length, totalRx: allPrescriptions.length, totalLab: allLabOrders.length };
  }, [allEncounters, allDiagnoses, allPatients, allVitals, allPrescriptions, allLabOrders, analyticsRange]);

  const loadFullProfile = async (patient: any) => {
    try { const { data } = await supabase.from("hospital_patients").select("*").eq("id", patient.id).single(); setFullProfile({ patient: data || patient }); } catch { setFullProfile({ patient }); }
  };
  const handleOpenPatient = async (item: any) => {
    if (myStaffId && !item.assigned_doctor_staff_id && item.id && !item.is_online_booking) {
      await supabase.from("hospital_encounters").update({ assigned_doctor_staff_id: myStaffId } as never).eq("id", item.id);
      item = { ...item, assigned_doctor_staff_id: myStaffId };
    }
    setSelected(item); setShowProfile(false); setReportDoc(null); setView("consult");
    setDiagnoses([]); setNote(""); setChiefComplaint(item.chief_complaint || "");
    setHistoryText(""); setExamText(""); setPlanText(""); setFollowupText("");
    await loadFullProfile(item.patient);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const handleOpenOnlinePatient = async (booking: any) => {
    if (booking.is_hospital_visit && booking.status === "waiting_vitals") { toast.error("Hospital Visit — Nurse must take Vitals first."); return; }
    try {
      let encounter: any = null;
      const { data: found } = await supabase.from("hospital_encounters").select("*").eq("hospital_id", hospitalId).eq("hospital_patient_id", booking.hospital_patient_id).eq("stage", "doctor").neq("status", "completed").order("created_at", { ascending: false }).limit(1);
      if (found?.length) encounter = found[0];
      if (!encounter) {
        const { data: created, error } = await supabase.from("hospital_encounters").insert({ hospital_id: hospitalId, hospital_patient_id: booking.hospital_patient_id, stage: "doctor", status: "in_progress", chief_complaint: booking.chief_complaint || "Online Consultation", assigned_doctor_staff_id: myStaffId || null, booking_id: booking.id, is_online: true, consultation_type: booking.is_online_consult ? "online" : "hospital_visit", payment_status: "paid", payment_reference: booking.payment_ref || "" } as never).select().single();
        if (error) throw error;
        encounter = created;
      }
      const item = { ...encounter, patient: booking.patient, chief_complaint: booking.chief_complaint, is_online_booking: true, is_online_consult: booking.is_online_consult, is_hospital_visit: booking.is_hospital_visit, booking_id: booking.id, payment_ref: booking.payment_ref, amount_paid: booking.amount_paid };
      setSelected(item); setShowProfile(false); setReportDoc(null); setView("consult");
      setDiagnoses([]); setNote(""); setChiefComplaint(booking.chief_complaint || "");
      await loadFullProfile(booking.patient);
      toast.success(`Online opened — ${booking.patient?.full_name}`);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e: any) { toast.error(e.message); }
  };
  const handleBackToQueue = () => { setShowProfile(false); setReportDoc(null); setSelected(null); setView("queue"); load(); };
  const finishConsultation = async () => {
    if (!selected) return;
    if (diagnoses.length === 0 && !note.trim() && !chiefComplaint.trim()) { toast.error("Add diagnosis or notes"); return; }
    setSaving(true);
    try {
      const { data: authData } = await supabase.auth.getUser();
      const diagText = diagnoses.map((d: any) => `${d.code} ${d.description}`).join(", ");
      await supabase.from("hospital_clinical_notes").insert({ encounter_id: selected.id, hospital_id: hospitalId, author_user_id: authData.user?.id ?? null, presenting_complaint: chiefComplaint || null, history: historyText || null, examination_findings: examText || null, assessment: note || chiefComplaint, diagnosis: diagText || null, plan: planText || null, diagnoses, finalized_at: new Date().toISOString() } as any);
      if (diagnoses.length) {
        const age = calcAge(selected.patient);
        const gender = selected.patient?.gender || selected.patient?.sex || "unknown";
        const rows = diagnoses.map((d: any) => ({ hospital_id: hospitalId, hospital_patient_id: selected.patient?.id, encounter_id: selected.id, diagnosis_name: d.description, description: d.description, icd10_code: d.code, category: d.description, patient_age: age, patient_gender: String(gender).toLowerCase(), diagnosed_by: authData.user?.id ?? null }));
        await supabase.from("hospital_diagnoses").insert(rows as any);
      }
      await supabase.from("hospital_encounters").update({ stage: "completed", status: "completed", closed_at: new Date().toISOString(), updated_at: new Date().toISOString() } as never).eq("id", selected.id).eq("hospital_id", hospitalId);
      if (selected.is_online_booking && selected.booking_id) { await supabase.from("hospital_appointments").update({ status: "completed" } as never).eq("id", selected.booking_id).catch(() => {}); }
      toast.success(`Consultation completed: ${selected.patient?.full_name}`);
      setSelected(null); setView("queue"); setFullProfile(null); setDiagnoses([]); setNote("");
      await load();
    } catch (e: any) { toast.error(e.message); } finally { setSaving(false); }
  };

  if (loading) return (<HospitalPortalShell ctx={ctx} title="Doctor Work Station" allowed={["hospital_admin", "doctor"]}><div className="flex min-h-[50vh] items-center justify-center"><Loader2 className="h-6 w-6 animate-spin" /></div></HospitalPortalShell>);

  // ===== FULL-PAGE PATIENT PROFILE + REPORTS =====
  if (showProfile && selected) {
    const p = selected.patient || {};
    const hospital: any = (ctx as any).hospital || {};
    const reportNo = `${reportDoc === "fitness" ? "FIT" : "MR"}/${p.mrn || p.patient_code || p.id?.slice(0, 8) || "-"}/${new Date().getFullYear()}`;
    const openReport = (kind: "medical" | "fitness") => {
      setReportDoc(kind);
      setReportForm((prev) => ({ ...prev, diagnosis: diagnoses.map((d: any) => `${d.code} ${d.description}`).join(", "), clinical_findings: examText || prev.clinical_findings, treatment_given: planText || prev.treatment_given, follow_up: followupText || prev.follow_up }));
    };
    if (reportDoc) {
      const isFitness = reportDoc === "fitness";
      return (
        <HospitalPortalShell ctx={ctx} title={isFitness ? "Fitness Certificate" : "Medical Report"} description={hospital?.name} allowed={["hospital_admin", "hospital_it", "doctor", "hospital_doctor"]}>
          <div className="max-w-[860px] mx-auto space-y-4">
            <div className="flex justify-between print:hidden">
              <Button variant="outline" onClick={() => setReportDoc(null)}><ArrowLeft className="w-4 h-4 mr-2" /> Go Back to Patient Profile</Button>
              <Button onClick={() => window.print()}><Printer className="w-4 h-4 mr-2" /> Print {isFitness ? "Certificate" : "Report"}</Button>
            </div>
            <Card className="print:hidden"><CardContent className="pt-6 space-y-3">
              {!isFitness ? (
                <>
                  <div><Label>Diagnosis</Label><Input value={reportForm.diagnosis} onChange={(e) => setReportForm({ ...reportForm, diagnosis: e.target.value })} /></div>
                  <div><Label>Clinical Findings</Label><Textarea value={reportForm.clinical_findings} onChange={(e) => setReportForm({ ...reportForm, clinical_findings: e.target.value })} /></div>
                  <div><Label>Treatment Given</Label><Textarea value={reportForm.treatment_given} onChange={(e) => setReportForm({ ...reportForm, treatment_given: e.target.value })} /></div>
                  <div><Label>Doctor Advice</Label><Textarea value={reportForm.doctor_advice} onChange={(e) => setReportForm({ ...reportForm, doctor_advice: e.target.value })} /></div>
                  <div><Label>Follow-Up</Label><Input value={reportForm.follow_up} onChange={(e) => setReportForm({ ...reportForm, follow_up: e.target.value })} /></div>
                </>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div><Label>Fitness Status</Label><Select value={reportForm.fitness_status} onValueChange={(v) => setReportForm({ ...reportForm, fitness_status: v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="FIT">FIT</SelectItem><SelectItem value="FIT WITH RESTRICTIONS">FIT WITH RESTRICTIONS</SelectItem><SelectItem value="UNFIT">UNFIT</SelectItem><SelectItem value="REQUIRES FURTHER EVALUATION">REQUIRES FURTHER EVALUATION</SelectItem></SelectContent></Select></div>
                    <div><Label>Valid Until</Label><Input type="date" value={reportForm.valid_until} onChange={(e) => setReportForm({ ...reportForm, valid_until: e.target.value })} /></div>
                  </div>
                  <div><Label>Clinical Findings</Label><Textarea value={reportForm.clinical_findings} onChange={(e) => setReportForm({ ...reportForm, clinical_findings: e.target.value })} /></div>
                  <div><Label>Remarks / Restrictions</Label><Textarea value={reportForm.fitness_remarks} onChange={(e) => setReportForm({ ...reportForm, fitness_remarks: e.target.value })} /></div>
                </>
              )}
            </CardContent></Card>
            <div className="bg-white shadow-lg p-8 md:p-10 print:shadow-none print:p-0" id="print-area">
              <HospitalDocHeader hospital={hospital} title={isFitness ? "Medical Fitness Certificate" : "Medical Report"} />
              <h2 className="text-center font-bold text-lg underline my-4 uppercase tracking-wide">{isFitness ? "Certificate of Medical Fitness" : "Medical Report"}</h2>
              <PatientDetailsBox patient={p} reportNo={reportNo} date={reportForm.date} />
              {!isFitness ? (
                <div className="space-y-4"><DocSection title="Diagnosis" value={reportForm.diagnosis} /><DocSection title="Clinical Findings" value={reportForm.clinical_findings} /><DocSection title="Treatment Given" value={reportForm.treatment_given} /><DocSection title="Doctor Advice" value={reportForm.doctor_advice} /><DocSection title="Follow-Up" value={reportForm.follow_up || "As advised / if symptoms worsen, return immediately."} /></div>
              ) : (
                <div className="space-y-4 text-[14px] leading-relaxed">
                  <p>This is to certify that <b>{p.full_name}</b> (Hospital No: {p.mrn || p.patient_code || p.id?.slice(0, 8)}, Age/Sex: {calcAge(p) || "-"} / {p.gender || p.sex || "-"}) was examined at <b>{hospital?.name}</b> on <b>{reportForm.date}</b> and was found to be:</p>
                  <p className="text-center font-black text-xl border-2 border-[#0B2A5B] py-3 uppercase">{reportForm.fitness_status}</p>
                  <DocSection title="Clinical Findings" value={reportForm.clinical_findings} />
                  <DocSection title="Remarks / Restrictions" value={reportForm.fitness_remarks || "No restrictions."} />
                  {reportForm.valid_until && <p><b>Valid Until:</b> {reportForm.valid_until}</p>}
                </div>
              )}
              <DoctorSignOff hospital={hospital} doctor={doctorInfo} patient={p} date={reportForm.date} />
            </div>
            <style>{`@media print { body * { visibility: hidden; } #print-area, #print-area * { visibility: visible; } #print-area { position: absolute; left: 0; top: 0; width: 100%; } }`}</style>
          </div>
        </HospitalPortalShell>
      );
    }
    return (
      <HospitalPortalShell ctx={ctx} title="Patient Profile" description={hospital?.name} allowed={["hospital_admin", "hospital_it", "doctor", "hospital_doctor"]}>
        <div className="max-w-5xl mx-auto space-y-4">
          <Button variant="outline" onClick={() => { setShowProfile(false); setReportDoc(null); }}><ArrowLeft className="w-4 h-4 mr-2" /> Go Back</Button>
          <Card>
            <CardHeader className="flex flex-row items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-blue-600 text-white flex items-center justify-center text-2xl font-bold">{String(p.full_name || "P").charAt(0)}</div>
              <div><CardTitle className="text-2xl">{p.full_name}</CardTitle><p className="text-slate-500">Hospital No: {p.mrn || p.patient_code || p.id?.slice(0, 8)} • {p.gender || p.sex || "-"} • {calcAge(p) ? `${calcAge(p)} years` : "-"}</p></div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                <div><p className="text-slate-500 text-xs">Full Name</p><p className="font-medium">{p.full_name}</p></div>
                <div><p className="text-slate-500 text-xs">Hospital No</p><p className="font-medium">{p.mrn || p.patient_code || p.id?.slice(0, 8)}</p></div>
                <div><p className="text-slate-500 text-xs">Date of Birth</p><p className="font-medium">{p.date_of_birth || p.dob || "-"}</p></div>
                <div><p className="text-slate-500 text-xs">Age</p><p className="font-medium">{calcAge(p) ? `${calcAge(p)} years` : "-"}</p></div>
                <div><p className="text-slate-500 text-xs">Sex</p><p className="font-medium">{p.gender || p.sex || "-"}</p></div>
                <div><p className="text-slate-500 text-xs">Phone</p><p className="font-medium">{p.phone || p.phone_number || "-"}</p></div>
                <div><p className="text-slate-500 text-xs">Email</p><p className="font-medium">{p.email || "-"}</p></div>
                <div><p className="text-slate-500 text-xs">Blood Group</p><p className="font-medium">{p.blood_group || "-"}</p></div>
                <div><p className="text-slate-500 text-xs">Genotype</p><p className="font-medium">{p.genotype || "-"}</p></div>
                <div><p className="text-slate-500 text-xs">Allergies</p><p className="font-medium">{p.allergies || "None recorded"}</p></div>
                <div><p className="text-slate-500 text-xs">Address</p><p className="font-medium">{p.address || "-"}</p></div>
                <div><p className="text-slate-500 text-xs">HMO</p><p className="font-medium">{p.hmo_name || "Private"}</p></div>
              </div>
              <div className="flex flex-wrap gap-3 mt-8">
                <Button onClick={() => openReport("medical")}><FileText className="w-4 h-4 mr-2" /> + Medical Report</Button>
                <Button variant="secondary" onClick={() => openReport("fitness")}><Activity className="w-4 h-4 mr-2" /> + Fitness Cert.</Button>
                <Button variant="outline" onClick={() => { setShowProfile(false); setView("consult"); }}>Back to Consultation →</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </HospitalPortalShell>
    );
  }

  const filteredQueue = queue.filter((q: any) => (q.patient?.full_name || "").toLowerCase().includes(search.toLowerCase()));
  const filteredReview = reviewQueue.filter((q: any) => (q.patient?.full_name || "").toLowerCase().includes(search.toLowerCase()));
  const filteredOnline = onlineQueue.filter((o: any) => (o.patient?.full_name || "").toLowerCase().includes(search.toLowerCase()));
  const pat = selected?.patient || {};

  return (
    <HospitalPortalShell ctx={ctx} title="Doctor Dashboard" description="Clinical consultations and patient care" allowed={["hospital_admin", "hospital_it", "doctor", "hospital_doctor"]}>
      <div className="min-h-[70vh]"><div className="bg-[#FFFFFF] min-w-0 rounded-[26px]"><div className="p-4 lg:p-5 space-y-5">
        {/* ===== TOP TABS + FULL STATISTICS BAR ===== */}
        <div className="flex flex-wrap gap-2 items-center justify-between">
          <div className="flex gap-2 flex-wrap">
            <Button size="sm" onClick={() => setView("queue")} className={`rounded-full h-9 px-4 text-xs font-black ${view === "queue" ? "bg-[#0056D2] text-white" : "bg-white text-slate-700 border"}`}>Queue</Button>
            <Button size="sm" onClick={() => setView("review")} className={`rounded-full h-9 px-4 text-xs font-black ${view === "review" ? "bg-amber-600 text-white" : "bg-white text-slate-700 border"}`}>Review ({reviewQueue.length})</Button>
            <Button size="sm" onClick={() => setView("analytics")} className={`rounded-full h-9 px-4 text-xs font-black ${view === "analytics" ? "bg-emerald-600 text-white" : "bg-white text-slate-700 border"}`}><BarChart3 className="w-3.5 h-3.5 mr-1" /> Analytics & Trends</Button>
            {view === "analytics" && (
              <div className="flex gap-1">
                {([7, 14, 30] as const).map(n => (<Button key={n} size="sm" onClick={() => setAnalyticsRange(n)} className={`rounded-full h-9 px-3 text-xs font-bold ${analyticsRange === n ? "bg-slate-900 text-white" : "bg-white text-slate-700 border"}`}>Last {n} days</Button>))}
              </div>
            )}
          </div>
          <div className="text-[11px] text-slate-500 font-bold">Dr. {doctorInfo?.full_name || doctorInfo?.name || "Doctor"} • {(ctx as any).hospital?.name}</div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="rounded-2xl bg-[#0056D2] text-white p-4"><p className="text-[11px] font-bold uppercase">Live Queue</p><p className="text-[32px] font-black">{queue.length}</p></div>
          <div className="rounded-2xl bg-green-600 text-white p-4"><p className="text-[11px] font-bold uppercase">Online Booked</p><p className="text-[32px] font-black">{onlineQueue.length}</p></div>
          <div className="rounded-2xl bg-amber-500 text-white p-4"><p className="text-[11px] font-bold uppercase">Waiting Review</p><p className="text-[32px] font-black">{reviewQueue.length}</p></div>
          <div className="rounded-2xl bg-slate-900 text-white p-4"><p className="text-[11px] font-bold uppercase">Today&apos;s Consults</p><p className="text-[32px] font-black">{view === "analytics" ? analytics.todayCount : queue.length + reviewQueue.length}</p><p className="text-[11px] opacity-80">Completed in range: {view === "analytics" ? analytics.completed : "—"}</p></div>
        </div>

        {/* ===== ANALYTICS VIEW — DIAGNOSIS TRENDS + FULL STATS + CONSULTSTATION ===== */}
        {view === "analytics" && (
          <div className="space-y-4">
            {analyticsLoading ? <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin" /></div> : (
              <>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <StatCard label="Total Encounters" value={allEncounters.length} sub={`Last ${analyticsRange} days`} color="#0B2A5B" icon={<Users className="w-5 h-5" />} />
                  <StatCard label="Completed" value={analytics.completed} sub={`${analytics.completionRate}% completion rate`} color="#059669" icon={<CheckCircle className="w-5 h-5" />} />
                  <StatCard label="Online Consults" value={analytics.onlineCount} sub={`${analytics.walkinCount} walk-in`} color="#0891b2" icon={<Video className="w-5 h-5" />} />
                  <StatCard label="Diagnoses Recorded" value={allDiagnoses.length} sub={`${analytics.totalRx} prescriptions • ${analytics.totalLab} lab orders`} color="#7c3aed" icon={<FileText className="w-5 h-5" />} />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <Card className="rounded-[22px]"><CardHeader><CardTitle className="text-sm font-black flex items-center gap-2"><BarChart3 className="w-4 h-4" /> ConsultStation Counts — Where Patients Are</CardTitle></CardHeader><CardContent className="space-y-2">
                    {analytics.stations.map((s: any) => (<BarRow key={s.key} label={s.label} value={s.count} max={analytics.maxStation} color="#0056D2" sub={`${allEncounters.length ? Math.round((s.count / Math.max(1, allEncounters.length)) * 100) : 0}%`} />))}
                    <p className="text-[11px] text-slate-500 pt-1">ConsultStation = Doctor stage. Triage, Lab, Pharmacy, Billing, Review and Completed are the full patient flow.</p>
                  </CardContent></Card>
                  <Card className="rounded-[22px]"><CardHeader><CardTitle className="text-sm font-black flex items-center gap-2"><TrendingUp className="w-4 h-4" /> Consultations Per Day — Last {analyticsRange} Days</CardTitle></CardHeader><CardContent>
                    <div className="flex items-end gap-1 h-[140px]">
                      {analytics.daily.map((d: any) => (<div key={d.date} className="flex-1 flex flex-col items-center gap-1"><div className="w-full bg-[#0056D2] rounded-t" style={{ height: `${Math.max(4, (d.count / analytics.maxDaily) * 110)}px` }} title={`${d.date}: ${d.count}`} /><span className="text-[9px] text-slate-500">{d.label}</span><span className="text-[10px] font-black">{d.count}</span></div>))}
                    </div>
                  </CardContent></Card>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <Card className="rounded-[22px]"><CardHeader><CardTitle className="text-sm font-black flex items-center gap-2"><TrendingUp className="w-4 h-4" /> Diagnosis Trends — Top 10</CardTitle></CardHeader><CardContent className="space-y-2">
                    {analytics.topDiagnoses.length === 0 ? <p className="text-xs text-slate-500">No diagnoses recorded in this range yet. Finish a consultation with a diagnosis to see trends.</p> : analytics.topDiagnoses.map((d: any) => (<BarRow key={d.label} label={d.label} value={d.count} max={analytics.maxDiag} color="#059669" />))}
                  </CardContent></Card>
                  <Card className="rounded-[22px]"><CardHeader><CardTitle className="text-sm font-black flex items-center gap-2"><CalendarDays className="w-4 h-4" /> Top 3 Diagnoses — Trend Over Time</CardTitle></CardHeader><CardContent className="space-y-3">
                    {analytics.top3.length === 0 ? <p className="text-xs text-slate-500">No trend data yet.</p> : analytics.top3.map((t: any, ti: number) => (
                      <div key={t.label}>
                        <p className="text-xs font-bold">{t.label} <span className="text-slate-500">• {t.count} total</span></p>
                        <div className="flex items-end gap-[2px] h-[48px] mt-1">{analytics.days.map((d: string) => { const v = analytics.trendByDiag[t.label]?.[d] || 0; const mx = Math.max(1, ...Object.values(analytics.trendByDiag[t.label] || {}).map(Number)); return (<div key={d} className="flex-1 rounded-t" style={{ height: `${Math.max(3, (v / mx) * 44)}px`, background: ["#0056D2", "#059669", "#f59e0b"][ti % 3] }} title={`${d}: ${v}`} />); })}</div>
                      </div>
                    ))}
                    <p className="text-[11px] text-slate-500">Each bar = 1 day, left to right = oldest → today.</p>
                  </CardContent></Card>
                </div>

                <div className="grid md:grid-cols-3 gap-4">
                  <Card className="rounded-[22px]"><CardHeader><CardTitle className="text-sm font-black flex items-center gap-2"><PieChart className="w-4 h-4" /> Payer Breakdown</CardTitle></CardHeader><CardContent className="space-y-2">
                    <BarRow label="NHIS / NHIA" value={analytics.payerCount.NHIS} max={analytics.totalPayer} color="#059669" sub={`${Math.round((analytics.payerCount.NHIS / analytics.totalPayer) * 100)}%`} />
                    <BarRow label="HMO" value={analytics.payerCount.HMO} max={analytics.totalPayer} color="#7c3aed" sub={`${Math.round((analytics.payerCount.HMO / analytics.totalPayer) * 100)}%`} />
                    <BarRow label="Private" value={analytics.payerCount.Private} max={analytics.totalPayer} color="#f59e0b" sub={`${Math.round((analytics.payerCount.Private / analytics.totalPayer) * 100)}%`} />
                  </CardContent></Card>
                  <Card className="rounded-[22px]"><CardHeader><CardTitle className="text-sm font-black">Age Groups</CardTitle></CardHeader><CardContent className="space-y-2">
                    {Object.entries(analytics.ageGroups).map(([k, v]: any) => (<BarRow key={k} label={k} value={v} max={Math.max(1, ...Object.values(analytics.ageGroups).map(Number))} color="#0891b2" />))}
                  </CardContent></Card>
                  <Card className="rounded-[22px]"><CardHeader><CardTitle className="text-sm font-black">Gender + Vitals</CardTitle></CardHeader><CardContent className="space-y-2 text-xs">
                    <div className="flex gap-2"><span className="bg-blue-100 px-2 py-1 rounded-full font-bold">Male: {analytics.genderCount.Male}</span><span className="bg-pink-100 px-2 py-1 rounded-full font-bold">Female: {analytics.genderCount.Female}</span><span className="bg-slate-100 px-2 py-1 rounded-full font-bold">Other: {analytics.genderCount.Other}</span></div>
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <div className="bg-slate-50 rounded-lg p-2"><p className="text-slate-500">Avg BP</p><p className="font-black">{analytics.avgSys}/{analytics.avgDia}</p></div>
                      <div className="bg-slate-50 rounded-lg p-2"><p className="text-slate-500">Avg Temp</p><p className="font-black">{analytics.avgTemp}°C</p></div>
                      <div className="bg-slate-50 rounded-lg p-2"><p className="text-slate-500">Avg Heart Rate</p><p className="font-black">{analytics.avgHR}</p></div>
                      <div className="bg-slate-50 rounded-lg p-2"><p className="text-slate-500">Vitals Taken</p><p className="font-black">{analytics.totalVitals}</p></div>
                    </div>
                    <p>🔴 High BP (≥140/90): <b>{analytics.highBP}</b> • 🌡️ Fever (≥37.5°C): <b>{analytics.fever}</b></p>
                    <p className="text-slate-500">In progress at Doctor: <b>{analytics.inProgress}</b> • Today: <b>{analytics.todayCount}</b></p>
                  </CardContent></Card>
                </div>
              </>
            )}
          </div>
        )}

        {view === "queue" && !selected && (
          <>
            <Card className="rounded-[22px] border-green-200 shadow-xl overflow-hidden">
              <CardHeader className="bg-green-50 border-b flex flex-row justify-between py-3">
                <CardTitle className="text-sm font-black flex items-center gap-2"><Video className="w-4 h-4 text-green-600" /> Online / Virtual — Paid ({filteredOnline.length})</CardTitle>
                <div className="relative"><Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search..." className="h-8 w-36 rounded-full pl-8 text-xs" /></div>
              </CardHeader>
              <CardContent className="p-0 max-h-[420px] overflow-auto">
                {filteredOnline.length === 0 ? <div className="p-10 text-center"><p className="text-sm text-slate-500 font-bold">No online booked consultation yet</p></div> : (
                  <div className="divide-y">{filteredOnline.map((item: any) => {
                    const name = item.patient?.full_name || "Online Patient";
                    const waitingVitals = item.is_hospital_visit && item.status === "waiting_vitals";
                    return (
                      <div key={item.id} className="p-4 flex justify-between items-center hover:bg-green-50/50">
                        <div className="flex gap-3 items-center">
                          <div className="h-11 w-11 rounded-xl grid place-items-center font-bold text-xs text-white bg-green-600">{name.charAt(0)}</div>
                          <div>
                            <p className="text-sm font-black">{name} {item.is_hospital_visit ? <Badge className="bg-blue-600 text-white text-[9px]">HOSPITAL VISIT • PAID</Badge> : <Badge className="bg-green-600 text-white text-[9px]">ONLINE / VIRTUAL • PAID</Badge>} {waitingVitals && <Badge className="bg-amber-500 text-white text-[9px]">AT NURSE — VITALS</Badge>}</p>
                            <p className="text-[11px] text-slate-500">{item.chief_complaint} • Paid: ₦{Number(item.amount_paid || 0).toLocaleString()} {item.payment_ref ? `• Ref: ${String(item.payment_ref).slice(0, 12)}` : ""}</p>
                          </div>
                        </div>
                        {waitingVitals ? <Button size="sm" disabled className="rounded-full bg-slate-200 text-slate-500 text-xs font-black h-9 px-4">At Nurse</Button> : <Button size="sm" className="rounded-full bg-green-600 text-white text-xs font-black h-9 px-5" onClick={() => handleOpenOnlinePatient(item)}><Video className="w-3.5 h-3.5 mr-1.5" /> START</Button>}
                      </div>
                    );
                  })}</div>
                )}
              </CardContent>
            </Card>
            <Card className="rounded-[22px] border-slate-200 shadow-xl"><CardHeader className="bg-slate-50 border-b flex flex-row justify-between py-3"><CardTitle className="text-sm font-black flex items-center gap-2"><Users className="w-4 h-4" /> Live Queue — Walk-in ({filteredQueue.length})</CardTitle><Button size="sm" variant="outline" className="rounded-full h-8 text-xs" onClick={() => setView("review")}>Go to Review →</Button></CardHeader><CardContent className="p-0 max-h-[600px] overflow-auto">{filteredQueue.length === 0 ? <div className="p-16 text-center"><Stethoscope className="w-10 h-10 mx-auto text-slate-300 mb-3" /><p className="text-sm text-slate-500 font-bold">No walk-in patients in queue</p></div> : <div className="divide-y">{filteredQueue.map((item: any) => { const name = item.patient?.full_name || "Patient"; return (<div key={item.id} className="p-4 flex justify-between items-center hover:bg-slate-50"><div className="flex gap-3 items-center"><div className="h-10 w-10 rounded-xl bg-teal-500 text-white grid place-items-center font-bold text-xs">{name.charAt(0)}</div><div><p className="text-sm font-black">{name} <Badge variant="outline" className="text-[9px]">WALK-IN • {item.patient?.hmo_name || "Private"}</Badge></p><p className="text-[11px] text-slate-500">{item.chief_complaint || "Consult"}</p></div></div><Button size="sm" className="rounded-full bg-teal-500 text-white text-xs font-black h-9 px-5" onClick={() => handleOpenPatient(item)}><Eye className="w-3.5 h-3.5 mr-1.5" /> OPEN</Button></div>); })}</div>}</CardContent></Card>
          </>
        )}

        {view === "review" && !selected && (
          <Card className="rounded-[22px] border-amber-200 shadow-xl"><CardHeader className="bg-amber-50 border-b flex flex-row justify-between py-3"><CardTitle className="text-sm font-black flex items-center gap-2"><Bell className="w-4 h-4 text-amber-600" /> Waiting for Review ({filteredReview.length})</CardTitle><Button size="sm" variant="outline" className="rounded-full h-8 text-xs" onClick={() => setView("queue")}>Back to Queue</Button></CardHeader><CardContent className="p-0 max-h-[600px] overflow-auto">{filteredReview.length === 0 ? <div className="p-16 text-center"><ClipboardList className="w-10 h-10 mx-auto text-amber-300 mb-3" /><p className="text-sm text-slate-600 font-bold">No patients waiting for review</p></div> : <div className="divide-y">{filteredReview.map((item: any) => { const name = item.patient?.full_name || "Patient"; return (<div key={item.id} className="p-4 flex justify-between items-center hover:bg-amber-50/50"><div className="flex gap-3 items-center"><div className="h-10 w-10 rounded-xl bg-amber-500 text-white grid place-items-center font-bold text-xs">{name.charAt(0)}</div><div><p className="text-sm font-black">{name}</p><p className="text-[11px] text-slate-500">{item.chief_complaint || "Review"}</p></div></div><div className="flex gap-1.5"><Button size="sm" className="rounded-full bg-amber-600 text-white text-xs font-black h-9 px-5" onClick={() => handleOpenPatient(item)}>REVIEW</Button><Button size="sm" variant="outline" className="rounded-full text-[11px] h-8 px-4 font-bold" onClick={() => { setSelected({ patient: item.patient, id: item.id }); setShowProfile(true); }}>View Patient Profile</Button></div></div>); })}</div>}</CardContent></Card>
        )}

        {view === "consult" && selected && (
          <Card className="rounded-[22px] border-blue-200 shadow-2xl bg-white border-2 overflow-hidden">
            <CardHeader className="bg-blue-50 border-b py-3 flex flex-row justify-between">
              <div className="flex gap-3 items-center">
                <Button size="sm" variant="outline" className="rounded-full h-8 px-3 text-xs font-bold" onClick={handleBackToQueue}>← Go Back</Button>
                <div className="h-14 w-14 rounded-2xl bg-blue-600 text-white grid place-items-center font-black text-lg">{selected.patient?.full_name?.charAt(0)}</div>
                <div><CardTitle className="text-[15px] font-black">{pat.full_name} • {pat.hmo_name || "Private"}</CardTitle><p className="text-[11px] text-slate-600">MRN: {pat.mrn || pat.patient_code || pat.id?.slice(0, 8)} • Age: {calcAge(pat) ?? "—"} • Gender: {pat.gender || pat.sex || "—"} • Phone: {pat.phone || "—"}</p><p className="text-[11px] text-slate-600">Complaint: {chiefComplaint || selected.chief_complaint || "General"} {selected?.vital ? `• BP: ${selected.vital.systolic_bp || "—"}/${selected.vital.diastolic_bp || "—"} • Temp: ${selected.vital.temperature_c || "—"}°C` : ""}</p></div>
              </div>
              <div className="flex gap-2 items-center"><Button size="sm" variant="outline" className="rounded-full h-8 px-3 text-xs font-bold border-blue-300" onClick={() => setShowProfile(true)}>View Patient Profile</Button><Button size="icon" variant="ghost" className="rounded-full" onClick={handleBackToQueue}><X className="w-4 h-4" /></Button></div>
            </CardHeader>
            <CardContent className="p-4 space-y-4">
              {selected.is_online_booking && (<div className="p-4 bg-green-50 border border-green-200 rounded-xl"><p className="font-black text-[13px] text-green-800">Online • PAID • {selected.patient?.full_name}</p><p className="text-[11px] text-green-700">Ref: {selected.payment_ref || "—"} • Amount: ₦{Number(selected.amount_paid || 0).toLocaleString()}</p></div>)}
              <div><Label>Chief Complaint</Label><Textarea value={chiefComplaint} onChange={(e) => setChiefComplaint(e.target.value)} placeholder="e.g. Fever, headache..." className="min-h-[70px] mt-1" /></div>
              <div className="grid md:grid-cols-3 gap-3">
                <div><Label>History</Label><Textarea value={historyText} onChange={(e) => setHistoryText(e.target.value)} placeholder="HPI, PMH, Allergies..." className="min-h-[100px] mt-1" /></div>
                <div><Label>Examination</Label><Textarea value={examText} onChange={(e) => setExamText(e.target.value)} placeholder="O/E: Chest clear..." className="min-h-[100px] mt-1" /></div>
                <div><Label>Plan / Follow-up</Label><Textarea value={planText} onChange={(e) => setPlanText(e.target.value)} placeholder="Plan..." className="min-h-[50px] mt-1" /><Textarea value={followupText} onChange={(e) => setFollowupText(e.target.value)} placeholder="Follow-up..." className="min-h-[40px] mt-1" /></div>
              </div>
              <div><Label>Diagnosis (type and press Enter to add — e.g. B54 Malaria)</Label><Input placeholder="Type diagnosis e.g. B54 Malaria and press Enter" onKeyDown={(e) => { if (e.key === "Enter") { const v = (e.target as HTMLInputElement).value.trim(); if (v) { setDiagnoses([...diagnoses, { code: v.split(" ")[0], description: v }]); (e.target as HTMLInputElement).value = ""; } } }} className="mt-1" /><div className="flex flex-wrap gap-2 mt-2">{diagnoses.map((d: any, i: number) => (<Badge key={i} className="bg-[#0056D2] text-white gap-1">{d.code} {d.description} <X className="w-3 h-3 cursor-pointer" onClick={() => setDiagnoses(diagnoses.filter((_: any, idx: number) => idx !== i))} /></Badge>))}</div></div>
              <div><Label>Doctor Note</Label><Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Assessment / notes..." className="min-h-[80px] mt-1" /></div>
              <div className="flex flex-wrap gap-2">
                <Button onClick={() => setShowProfile(true)} variant="outline"><FileText className="w-4 h-4 mr-2" /> + Medical Report / Fitness Cert.</Button>
                <Button className="rounded-full bg-[#0056D2] text-white h-11 px-6 text-sm font-black ml-auto" disabled={saving} onClick={finishConsultation}>{saving ? "Saving..." : "✓ Finish Consultation"}</Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div></div></div>
    </HospitalPortalShell>
  );
}
